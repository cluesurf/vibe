import Vibe.CuspGrowth
import Mathlib.Algebra.BigOperators.Field
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Rat.Defs
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dynamical Cooling Landscapes, Spherical 5-Design Floor, Variational Selection, and Replicator Takeover Into `{3,4,3,4}`

Scope: Four constructive algebraic and finite-ensemble theorems formalizing the mathematical
landscapes governing dynamical pathways and conditional comparative selection into `{3,4,3,4}`.

Does not prove: Global convergence of continuous Riemannian gradient flows on `V_3(Im 𝕆)` or
`(S³)^M`, continuous-time ODE integration error bounds, physical or cosmological selection of
`{3,4,3,4}` in nature, substrate-to-substrate transitions in the static replicator model, why
physical reality must obey these five defect criteria rather than an unlisted non-regular
right-angled cusped (semi-ideal or ideal) 4-polytope (such as `P^4` or glued 24-cells), or
derivation of felt experience without `AxiomE`.

The four public headline theorems formalize:
1. **8D Octonion Associator-Cooling Landscape (`OctQ` over `ℚ`):**
   - Exact 8-square composition algebra law `‖x y‖² = ‖x‖² ‖y‖²` for all `x, y : OctQ` under the
     standard Fano orientation `(1,2,3), (1,4,5), (1,7,6), (2,4,6), (2,5,7), (3,4,7), (3,6,5)`.
   - Exact universal associator-calibration identity
     `‖(u v) w - u (v w)‖² = 4 (GramDet(u, v, w) - ⟨u v, w⟩²)`
     for all pure imaginary octonions `u, v, w : OctQ`.
   - Exact orthonormal characterization of associative quaternion subalgebras `ℍ ⊂ 𝕆`:
     `‖[u, v, w]‖² = 4 (1 - ⟨u v, w⟩²)` and `[u, v, w] = 0 ↔ w = ±(u v)`.
   - Paired negative control: unconstrained 1D/2D collapse `[u, v, a u + b v] = 0` for all
     pure imaginary `u, v` and scalars `a, b : ℚ`, establishing necessity of the rank-3 Stiefel
     maximality constraint.
   - Explicit non-associative witness `‖[e_1, e_2, e_4]‖² = 4`, proving non-vacuity of the
     associator potential on non-Fano triples.
2. **4D `S³` Spherical 5-Design Welch Floor (`1/8`) and `D_4` Minimality:**
   - Exact Frobenius tensor identity for all `N : ℕ` and all unit configurations `v : Fin N → Fin 4 → ℚ`:
     `∑_{a,b} ⟨v_a, v_b⟩⁴ - N² / 8 = ∑_{i,j,k,l} (∑_a v_{a,i} v_{a,j} v_{a,k} v_{a,l} - (N / 8) J_{ijkl})²`.
   - Unconditional Welch lower bound `N² ≤ 8 ∑_{a,b} ⟨v_a, v_b⟩⁴` and exact equality iff the
     fourth-moment tensor matches `(N / 8) J`.
   - Exact rational `D_4` global minimum witness via the 24 Hurwitz unit quaternions (`±e_i` and
     `(±1/2, ±1/2, ±1/2, ±1/2)`), certified injective, unit-norm, antipodal (forcing all odd
     moments of degrees 1, 3, 5 to vanish for a genuine spherical 5-design), and achieving exact
     equality `8 ∑_{a,b} ⟨v_a, v_b⟩⁴ = 24²`.
   - Paired negative controls: general antipodal lower bound `2 N ≤ ∑_{a,b} ⟨v_a, v_b⟩⁴` (proving
     no antipodal set with `0 < N < 16` can ever reach the Welch `1/8` floor) plus the explicit
     injective `N = 8` hypercube witness achieving `∑_{a,b} ⟨v_a, v_b⟩⁴ = 16 > 8`.
3. **Conditional 9-Substrate Comparative Ablation Ledger, Computed `SO(d)`-Invariant Welch Excess,
   Pareto Frontier, and Weight-Ablation Phase Diagram:**
   - Scale-free `SO(d)`-invariant normalized Welch rank-4 isotropy excess `welchNormExcessInt`
     computed directly over `ℚ` from each substrate's certified equal-norm injective cell/reflection
     stencil (`2/3` for `Z3_flat` and `Hyp3D_436`, `8/27` for `Hyp3D_344`, `16/75` for `Hyp5D_33343`,
     `0` for `D_4` / `hurwitz24Int`, with `8/27 < 2/3` and a `1` penalty for `Bethe24` because an
     abstract 24-regular tree has no ambient Euclidean tangent star).
   - Over the 9 representative benchmark substrates and 5 encoded structural defect axes, `.Hyp4D_3434`
     is the unique strict global minimizer (`F_w = 0`, all 8 rivals strictly positive) across the
     entire positive orthant `w ∈ ℚ_{>0}^5` and strictly Pareto-dominates all 8 rivals.
   - Complete 5-case weight-ablation negative-control phase diagram characterizing the exact
     zero-energy tie sets when dropping selected defect weights (`w_rel = w_iso = 0` admits
     `.Z3_flat`; `w_rel = w_pinch = 0` admits `.W24_mod3`; `w_iso = w_pinch = 0` admits
     `.Hyp3D_344`; `w_iso = w_wall = w_pinch = 0` admits `.Hyp3D_344` and `.Hyp5D_33343`;
     open release/volume only `w_bind = w_iso = w_wall = w_pinch = 0` admits `.Bethe24`,
     `.Hyp3D_344`, `.Hyp3D_436`, and `.Hyp5D_33343`).
   - Scope boundary: this theorem is a conditional comparative ablation ledger over 9 representative
     benchmarks; non-regular right-angled cusped (semi-ideal or ideal) 4-polytopes (such as `P^4`
     and glued 24-cells) are excluded by regularity and minimal volume rather than by the
     4-cycle + `90°` + flat-3D criteria alone.
4. **Static Replicator Lyapunov Takeover and `Vibe.CuspGrowth`-Bridged Volume Dominance:**
   - Static finite-catalog Boltzmann reweighting with zero substrate-to-substrate transitions under
     strict positivity `∀ i, 0 < p i` and `∑ p_i = 1`: exact simplex conservation, strict positivity,
     strict one-step and all-time Lyapunov monotonicity `p_t(i*) < p_{t+1}(i*)`, exact closed-form
     geometric takeover ratio `p_t(j) / p_t(i*) = (p_0(j) / p_0(i*)) (W_j / W_{i*})^t`, and explicit
     geometric error bound `1 - p_t(i*) ≤ ((1 - p_0(i*)) / p_0(i*)) r^t` for any finite positive
     fitness landscape with a unique strict fitness maximum `W_{i*}`.
   - Constrained exponential dominance `(r + 1)^4 < 18^r` bridged directly via
     `Vibe.CuspGrowth.thm_unconditional_cusp_shell_exp` to `(r + 1)^4 < Vibe.cuspShell r` for all
     `r ≥ 1`.
   - Paired unfiltered Bethe-tree negative control: asymptotic rate-level comparison `19^r < 23^r`
     (`r ≥ 1`) and `∀ M, ∃ r, M * 19^r < 23^r` (`λ_{3434} ≈ 18.2787 < 19 < 23`, whose exact
     shell-by-shell ratio through `r = 12` is audited in the companion TypeScript lab), bridged via
     `Vibe.CuspGrowth.thm_cusp_and_ball_growth_rate_bounds` directly to
     `Vibe.ballShell r < 24 * 23 ^ (r - 1)` (`r ≥ 2`) and
     `∀ M, ∃ r, 1 ≤ r ∧ M * Vibe.ballShell r < 24 * 23 ^ (r - 1)`.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero bare `import Mathlib`.
-/

set_option autoImplicit false

namespace Vibe
namespace PathwaysEvolutionAndSelection

/-! ## Section 1: 8D Octonion Algebra and Associator-Cooling Landscape -/

/-- Exact rational octonion `(c0, c1, c2, c3, c4, c5, c6, c7) ∈ ℚ^8`. -/
structure OctQ where
  c0 : ℚ
  c1 : ℚ
  c2 : ℚ
  c3 : ℚ
  c4 : ℚ
  c5 : ℚ
  c6 : ℚ
  c7 : ℚ
  deriving DecidableEq, Repr

/-- Zero octonion. -/
def octZero : OctQ := ⟨0, 0, 0, 0, 0, 0, 0, 0⟩

/-- Canonical pure imaginary octonion basis unit `e_1`. -/
def octE1 : OctQ := ⟨0, 1, 0, 0, 0, 0, 0, 0⟩

/-- Canonical pure imaginary octonion basis unit `e_2`. -/
def octE2 : OctQ := ⟨0, 0, 1, 0, 0, 0, 0, 0⟩

/-- Canonical pure imaginary octonion basis unit `e_4`. -/
def octE4 : OctQ := ⟨0, 0, 0, 0, 1, 0, 0, 0⟩

/-- Octonion addition. -/
def octAdd (x y : OctQ) : OctQ :=
  ⟨x.c0 + y.c0, x.c1 + y.c1, x.c2 + y.c2, x.c3 + y.c3,
   x.c4 + y.c4, x.c5 + y.c5, x.c6 + y.c6, x.c7 + y.c7⟩

/-- Octonion subtraction. -/
def octSub (x y : OctQ) : OctQ :=
  ⟨x.c0 - y.c0, x.c1 - y.c1, x.c2 - y.c2, x.c3 - y.c3,
   x.c4 - y.c4, x.c5 - y.c5, x.c6 - y.c6, x.c7 - y.c7⟩

/-- Octonion negation. -/
def octNeg (x : OctQ) : OctQ :=
  ⟨-x.c0, -x.c1, -x.c2, -x.c3, -x.c4, -x.c5, -x.c6, -x.c7⟩

/-- Rational scalar multiplication on `OctQ`. -/
def octScale (a : ℚ) (x : OctQ) : OctQ :=
  ⟨a * x.c0, a * x.c1, a * x.c2, a * x.c3, a * x.c4, a * x.c5, a * x.c6, a * x.c7⟩

/-- Standard Euclidean inner product on `OctQ`. -/
def octDot (x y : OctQ) : ℚ :=
  x.c0 * y.c0 + x.c1 * y.c1 + x.c2 * y.c2 + x.c3 * y.c3 +
  x.c4 * y.c4 + x.c5 * y.c5 + x.c6 * y.c6 + x.c7 * y.c7

/-- Squared Euclidean norm `‖x‖² = ⟨x, x⟩` on `OctQ`. -/
def octNormSq (x : OctQ) : ℚ :=
  octDot x x

/-- Pure imaginary predicate `Re(x) = 0`. -/
def isPureImag (x : OctQ) : Prop :=
  x.c0 = 0

/-- Exact octonion multiplication matching the Fano plane oriented triples
    `(1,2,3), (1,4,5), (1,7,6), (2,4,6), (2,5,7), (3,4,7), (3,6,5)`. -/
def octMul (x y : OctQ) : OctQ :=
  { c0 := x.c0 * y.c0 - x.c1 * y.c1 - x.c2 * y.c2 - x.c3 * y.c3 -
          x.c4 * y.c4 - x.c5 * y.c5 - x.c6 * y.c6 - x.c7 * y.c7
    c1 := x.c0 * y.c1 + x.c1 * y.c0 + x.c2 * y.c3 - x.c3 * y.c2 +
          x.c4 * y.c5 - x.c5 * y.c4 - x.c6 * y.c7 + x.c7 * y.c6
    c2 := x.c0 * y.c2 - x.c1 * y.c3 + x.c2 * y.c0 + x.c3 * y.c1 +
          x.c4 * y.c6 + x.c5 * y.c7 - x.c6 * y.c4 - x.c7 * y.c5
    c3 := x.c0 * y.c3 + x.c1 * y.c2 - x.c2 * y.c1 + x.c3 * y.c0 +
          x.c4 * y.c7 - x.c5 * y.c6 + x.c6 * y.c5 - x.c7 * y.c4
    c4 := x.c0 * y.c4 - x.c1 * y.c5 - x.c2 * y.c6 - x.c3 * y.c7 +
          x.c4 * y.c0 + x.c5 * y.c1 + x.c6 * y.c2 + x.c7 * y.c3
    c5 := x.c0 * y.c5 + x.c1 * y.c4 - x.c2 * y.c7 + x.c3 * y.c6 -
          x.c4 * y.c1 + x.c5 * y.c0 - x.c6 * y.c3 + x.c7 * y.c2
    c6 := x.c0 * y.c6 + x.c1 * y.c7 + x.c2 * y.c4 - x.c3 * y.c5 -
          x.c4 * y.c2 + x.c5 * y.c3 + x.c6 * y.c0 - x.c7 * y.c1
    c7 := x.c0 * y.c7 - x.c1 * y.c6 + x.c2 * y.c5 + x.c3 * y.c4 -
          x.c4 * y.c3 - x.c5 * y.c2 + x.c6 * y.c1 + x.c7 * y.c0 }

/-- Octonion associator `[u, v, w] = (u v) w - u (v w)`. -/
def octAssoc (u v w : OctQ) : OctQ :=
  octSub (octMul (octMul u v) w) (octMul u (octMul v w))

/-- Exact `3 × 3` Gram determinant of three octonions `(u, v, w)`. -/
def gramDet3 (u v w : OctQ) : ℚ :=
  let g00 := octDot u u
  let g01 := octDot u v
  let g02 := octDot u w
  let g11 := octDot v v
  let g12 := octDot v w
  let g22 := octDot w w
  g00 * (g11 * g22 - g12 * g12) -
  g01 * (g01 * g22 - g12 * g02) +
  g02 * (g01 * g12 - g11 * g02)

private theorem octNormSq_eq_zero_iff (x : OctQ) : octNormSq x = 0 ↔ x = octZero := by
  cases x with
  | mk x0 x1 x2 x3 x4 x5 x6 x7 =>
    constructor
    · intro h
      unfold octNormSq octDot at h
      have h0 : x0 = 0 := by nlinarith
      have h1 : x1 = 0 := by nlinarith
      have h2 : x2 = 0 := by nlinarith
      have h3 : x3 = 0 := by nlinarith
      have h4 : x4 = 0 := by nlinarith
      have h5 : x5 = 0 := by nlinarith
      have h6 : x6 = 0 := by nlinarith
      have h7 : x7 = 0 := by nlinarith
      simp [octZero, h0, h1, h2, h3, h4, h5, h6, h7]
    · intro h
      rw [h]
      norm_num [octNormSq, octDot, octZero]

private theorem octNormSq_mul (x y : OctQ) : octNormSq (octMul x y) = octNormSq x * octNormSq y := by
  cases x
  cases y
  unfold octNormSq octDot octMul
  dsimp only
  ring

private theorem octSub_eq_zero_iff (x y : OctQ) : octSub x y = octZero ↔ x = y := by
  cases x
  cases y
  simp only [octSub, octZero, OctQ.mk.injEq, sub_eq_zero]

private theorem octAdd_eq_zero_iff (x y : OctQ) : octAdd x y = octZero ↔ x = octNeg y := by
  cases x
  cases y
  simp only [octAdd, octZero, octNeg, OctQ.mk.injEq, add_eq_zero_iff_eq_neg]

private theorem octNormSq_sub (x y : OctQ) :
    octNormSq (octSub x y) = octNormSq x + octNormSq y - 2 * octDot x y := by
  cases x
  cases y
  unfold octNormSq octDot octSub
  dsimp only
  ring

private theorem octNormSq_add (x y : OctQ) :
    octNormSq (octAdd x y) = octNormSq x + octNormSq y + 2 * octDot x y := by
  cases x
  cases y
  unfold octNormSq octDot octAdd
  dsimp only
  ring

private theorem octNormSq_scale (a : ℚ) (x : OctQ) :
    octNormSq (octScale a x) = a ^ 2 * octNormSq x := by
  cases x
  unfold octNormSq octDot octScale
  dsimp only
  ring

private theorem octDot_comm (x y : OctQ) : octDot x y = octDot y x := by
  cases x
  cases y
  unfold octDot
  dsimp only
  ring

private theorem octAssoc_zero_left (v w : OctQ) : octAssoc octZero v w = octZero := by
  cases v
  cases w
  simp only [octAssoc, octSub, octMul, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_zero_mid (u w : OctQ) : octAssoc u octZero w = octZero := by
  cases u
  cases w
  simp only [octAssoc, octSub, octMul, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_zero_right (u v : OctQ) : octAssoc u v octZero = octZero := by
  cases u
  cases v
  simp only [octAssoc, octSub, octMul, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_self_left (u w : OctQ) : octAssoc u u w = octZero := by
  cases u
  cases w
  simp only [octAssoc, octSub, octMul, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_self_mid (u v : OctQ) : octAssoc u v u = octZero := by
  cases u
  cases v
  simp only [octAssoc, octSub, octMul, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_self_right (u v : OctQ) : octAssoc u v v = octZero := by
  cases u
  cases v
  simp only [octAssoc, octSub, octMul, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_mul_right (u v : OctQ) : octAssoc u v (octMul u v) = octZero := by
  cases u
  cases v
  simp only [octAssoc, octSub, octMul, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_sub_mid (u v1 v2 w : OctQ) :
    octAssoc u (octSub v1 v2) w = octSub (octAssoc u v1 w) (octAssoc u v2 w) := by
  cases u; cases v1; cases v2; cases w
  simp only [octAssoc, octSub, octMul, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_sub_right (u v w1 w2 : OctQ) :
    octAssoc u v (octSub w1 w2) = octSub (octAssoc u v w1) (octAssoc u v w2) := by
  cases u; cases v; cases w1; cases w2
  simp only [octAssoc, octSub, octMul, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_add_right (u v w1 w2 : OctQ) :
    octAssoc u v (octAdd w1 w2) = octAdd (octAssoc u v w1) (octAssoc u v w2) := by
  cases u; cases v; cases w1; cases w2
  simp only [octAssoc, octSub, octAdd, octMul, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_scale_mid (a : ℚ) (u v w : OctQ) :
    octAssoc u (octScale a v) w = octScale a (octAssoc u v w) := by
  cases u; cases v; cases w
  simp only [octAssoc, octSub, octScale, octMul, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAssoc_scale_right (a : ℚ) (u v w : OctQ) :
    octAssoc u v (octScale a w) = octScale a (octAssoc u v w) := by
  cases u; cases v; cases w
  simp only [octAssoc, octSub, octScale, octMul, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octSub_zero (x : OctQ) : octSub x octZero = x := by
  cases x
  simp only [octSub, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octAdd_zero (x : OctQ) : octAdd x octZero = x := by
  cases x
  simp only [octAdd, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octScale_zero_oct (a : ℚ) : octScale a octZero = octZero := by
  simp only [octScale, octZero, OctQ.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem octDot_mul_self_left (u w : OctQ) (hu : isPureImag u) (hw : isPureImag w) :
    octDot (octMul u u) w = 0 := by
  cases u; cases w
  unfold isPureImag at hu hw
  dsimp only at hu hw
  subst hu; subst hw
  unfold octDot octMul
  dsimp only
  ring

private theorem octDot_mul_self_right_u (u v : OctQ) (hu : isPureImag u) (hv : isPureImag v) :
    octDot (octMul u v) u = 0 := by
  cases u; cases v
  unfold isPureImag at hu hv
  dsimp only at hu hv
  subst hu; subst hv
  unfold octDot octMul
  dsimp only
  ring

private theorem octDot_mul_self_right_v (u v : OctQ) (hu : isPureImag u) (hv : isPureImag v) :
    octDot (octMul u v) v = 0 := by
  cases u; cases v
  unfold isPureImag at hu hv
  dsimp only at hu hv
  subst hu; subst hv
  unfold octDot octMul
  dsimp only
  ring

private theorem octDot_mul_sub_mid (u v1 v2 w : OctQ) :
    octDot (octMul u (octSub v1 v2)) w = octDot (octMul u v1) w - octDot (octMul u v2) w := by
  cases u; cases v1; cases v2; cases w
  unfold octDot octMul octSub
  dsimp only
  ring

private theorem octDot_mul_scale_mid (a : ℚ) (u v w : OctQ) :
    octDot (octMul u (octScale a v)) w = a * octDot (octMul u v) w := by
  cases u; cases v; cases w
  unfold octDot octMul octScale
  dsimp only
  ring

private theorem octDot_sub_right (x y z : OctQ) :
    octDot x (octSub y z) = octDot x y - octDot x z := by
  cases x; cases y; cases z
  unfold octDot octSub
  dsimp only
  ring

private theorem octDot_scale_right (a : ℚ) (x y : OctQ) :
    octDot x (octScale a y) = a * octDot x y := by
  cases x; cases y
  unfold octDot octScale
  dsimp only
  ring

private theorem octDot_sub_left (x y z : OctQ) :
    octDot (octSub x y) z = octDot x z - octDot y z := by
  cases x; cases y; cases z
  unfold octDot octSub
  dsimp only
  ring

private theorem octDot_scale_left (a : ℚ) (x y : OctQ) :
    octDot (octScale a x) y = a * octDot x y := by
  cases x; cases y
  unfold octDot octScale
  dsimp only
  ring

private theorem octMul_pure_orth_isPureImag (u v : OctQ)
    (hu : isPureImag u) (hv : isPureImag v) (huv : octDot u v = 0) :
    isPureImag (octMul u v) := by
  cases u; cases v
  unfold isPureImag at hu hv ⊢
  unfold octDot at huv
  unfold octMul
  dsimp only at hu hv huv ⊢
  subst hu; subst hv
  linarith

/-- Degree-3 exact octonion anti-associator identity for pure imaginary triples:
    `(u v) w + u (v w) = -2 ⟨u v, w⟩ · 1 - 2 ⟨u, v⟩ w - 2 ⟨v, w⟩ u + 2 ⟨u, w⟩ v`.
    In particular, when `u, v, w` are mutually orthogonal and `w ⊥ u v`,
    `(u v) w = -u (v w)`, so `[u, v, w] = 2 (u v) w`. -/
private theorem octAssoc_orth_perp (u v w : OctQ)
    (hu : isPureImag u) (hv : isPureImag v) (hw : isPureImag w)
    (huv : octDot u v = 0) (huw : octDot u w = 0) (hvw : octDot v w = 0)
    (huvw : octDot (octMul u v) w = 0) :
    octAssoc u v w = octScale 2 (octMul (octMul u v) w) := by
  cases u with
  | mk u0 u1 u2 u3 u4 u5 u6 u7 =>
    cases v with
    | mk v0 v1 v2 v3 v4 v5 v6 v7 =>
      cases w with
      | mk w0 w1 w2 w3 w4 w5 w6 w7 =>
        unfold isPureImag at hu hv hw
        dsimp only at hu hv hw
        subst hu; subst hv; subst hw
        unfold octDot at huv huw hvw huvw
        unfold octMul at huvw
        dsimp only at huv huw hvw huvw
        simp only [octAssoc, octSub, octScale, octMul, OctQ.mk.injEq]
        refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
        · have hpol :
              (0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * 0 -
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * w1 -
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * w2 -
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * w3 -
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * w4 -
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * w5 -
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * w6 -
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * w7 -
              (0 * (0 * 0 - v1 * w1 - v2 * w2 - v3 * w3 - v4 * w4 - v5 * w5 - v6 * w6 - v7 * w7) -
               u1 * (0 * w1 + v1 * 0 + v2 * w3 - v3 * w2 + v4 * w5 - v5 * w4 - v6 * w7 + v7 * w6) -
               u2 * (0 * w2 - v1 * w3 + v2 * 0 + v3 * w1 + v4 * w6 + v5 * w7 - v6 * w4 - v7 * w5) -
               u3 * (0 * w3 + v1 * w2 - v2 * w1 + v3 * 0 + v4 * w7 - v5 * w6 + v6 * w5 - v7 * w4) -
               u4 * (0 * w4 - v1 * w5 - v2 * w6 - v3 * w7 + v4 * 0 + v5 * w1 + v6 * w2 + v7 * w3) -
               u5 * (0 * w5 + v1 * w4 - v2 * w7 + v3 * w6 - v4 * w1 + v5 * 0 - v6 * w3 + v7 * w2) -
               u6 * (0 * w6 + v1 * w7 + v2 * w4 - v3 * w5 - v4 * w2 + v5 * w3 + v6 * 0 - v7 * w1) -
               u7 * (0 * w7 - v1 * w6 + v2 * w5 + v3 * w4 - v4 * w3 - v5 * w2 + v6 * w1 + v7 * 0)) -
              2 * ((0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * 0 -
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * w1 -
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * w2 -
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * w3 -
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * w4 -
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * w5 -
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * w6 -
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * w7) =
              2 * ((0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * 0 +
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * w1 +
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * w2 +
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * w3 +
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * w4 +
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * w5 +
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * w6 +
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * w7) := by
            ring
          rw [huvw] at hpol
          linarith
        · have hpol :
              (0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * w1 +
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * 0 +
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * w3 -
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * w2 +
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * w5 -
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * w4 -
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * w7 +
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * w6 +
              (0 * (0 * w1 + v1 * 0 + v2 * w3 - v3 * w2 + v4 * w5 - v5 * w4 - v6 * w7 + v7 * w6) +
               u1 * (0 * 0 - v1 * w1 - v2 * w2 - v3 * w3 - v4 * w4 - v5 * w5 - v6 * w6 - v7 * w7) +
               u2 * (0 * w3 + v1 * w2 - v2 * w1 + v3 * 0 + v4 * w7 - v5 * w6 + v6 * w5 - v7 * w4) -
               u3 * (0 * w2 - v1 * w3 + v2 * 0 + v3 * w1 + v4 * w6 + v5 * w7 - v6 * w4 - v7 * w5) +
               u4 * (0 * w5 + v1 * w4 - v2 * w7 + v3 * w6 - v4 * w1 + v5 * 0 - v6 * w3 + v7 * w2) -
               u5 * (0 * w4 - v1 * w5 - v2 * w6 - v3 * w7 + v4 * 0 + v5 * w1 + v6 * w2 + v7 * w3) -
               u6 * (0 * w7 - v1 * w6 + v2 * w5 + v3 * w4 - v4 * w3 - v5 * w2 + v6 * w1 + v7 * 0) +
               u7 * (0 * w6 + v1 * w7 + v2 * w4 - v3 * w5 - v4 * w2 + v5 * w3 + v6 * 0 - v7 * w1)) =
              -2 * w1 * (0 * 0 + u1 * v1 + u2 * v2 + u3 * v3 + u4 * v4 + u5 * v5 + u6 * v6 + u7 * v7) -
               2 * u1 * (0 * 0 + v1 * w1 + v2 * w2 + v3 * w3 + v4 * w4 + v5 * w5 + v6 * w6 + v7 * w7) +
               2 * v1 * (0 * 0 + u1 * w1 + u2 * w2 + u3 * w3 + u4 * w4 + u5 * w5 + u6 * w6 + u7 * w7) := by
            ring
          rw [huv, huw, hvw] at hpol
          linarith
        · have hpol :
              (0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * w2 -
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * w3 +
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * 0 +
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * w1 +
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * w6 +
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * w7 -
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * w4 -
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * w5 +
              (0 * (0 * w2 - v1 * w3 + v2 * 0 + v3 * w1 + v4 * w6 + v5 * w7 - v6 * w4 - v7 * w5) -
               u1 * (0 * w3 + v1 * w2 - v2 * w1 + v3 * 0 + v4 * w7 - v5 * w6 + v6 * w5 - v7 * w4) +
               u2 * (0 * 0 - v1 * w1 - v2 * w2 - v3 * w3 - v4 * w4 - v5 * w5 - v6 * w6 - v7 * w7) +
               u3 * (0 * w1 + v1 * 0 + v2 * w3 - v3 * w2 + v4 * w5 - v5 * w4 - v6 * w7 + v7 * w6) +
               u4 * (0 * w6 + v1 * w7 + v2 * w4 - v3 * w5 - v4 * w2 + v5 * w3 + v6 * 0 - v7 * w1) +
               u5 * (0 * w7 - v1 * w6 + v2 * w5 + v3 * w4 - v4 * w3 - v5 * w2 + v6 * w1 + v7 * 0) -
               u6 * (0 * w4 - v1 * w5 - v2 * w6 - v3 * w7 + v4 * 0 + v5 * w1 + v6 * w2 + v7 * w3) -
               u7 * (0 * w5 + v1 * w4 - v2 * w7 + v3 * w6 - v4 * w1 + v5 * 0 - v6 * w3 + v7 * w2)) =
              -2 * w2 * (0 * 0 + u1 * v1 + u2 * v2 + u3 * v3 + u4 * v4 + u5 * v5 + u6 * v6 + u7 * v7) -
               2 * u2 * (0 * 0 + v1 * w1 + v2 * w2 + v3 * w3 + v4 * w4 + v5 * w5 + v6 * w6 + v7 * w7) +
               2 * v2 * (0 * 0 + u1 * w1 + u2 * w2 + u3 * w3 + u4 * w4 + u5 * w5 + u6 * w6 + u7 * w7) := by
            ring
          rw [huv, huw, hvw] at hpol
          linarith
        · have hpol :
              (0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * w3 +
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * w2 -
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * w1 +
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * 0 +
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * w7 -
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * w6 +
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * w5 -
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * w4 +
              (0 * (0 * w3 + v1 * w2 - v2 * w1 + v3 * 0 + v4 * w7 - v5 * w6 + v6 * w5 - v7 * w4) +
               u1 * (0 * w2 - v1 * w3 + v2 * 0 + v3 * w1 + v4 * w6 + v5 * w7 - v6 * w4 - v7 * w5) -
               u2 * (0 * w1 + v1 * 0 + v2 * w3 - v3 * w2 + v4 * w5 - v5 * w4 - v6 * w7 + v7 * w6) +
               u3 * (0 * 0 - v1 * w1 - v2 * w2 - v3 * w3 - v4 * w4 - v5 * w5 - v6 * w6 - v7 * w7) +
               u4 * (0 * w7 - v1 * w6 + v2 * w5 + v3 * w4 - v4 * w3 - v5 * w2 + v6 * w1 + v7 * 0) -
               u5 * (0 * w6 + v1 * w7 + v2 * w4 - v3 * w5 - v4 * w2 + v5 * w3 + v6 * 0 - v7 * w1) +
               u6 * (0 * w5 + v1 * w4 - v2 * w7 + v3 * w6 - v4 * w1 + v5 * 0 - v6 * w3 + v7 * w2) -
               u7 * (0 * w4 - v1 * w5 - v2 * w6 - v3 * w7 + v4 * 0 + v5 * w1 + v6 * w2 + v7 * w3)) =
              -2 * w3 * (0 * 0 + u1 * v1 + u2 * v2 + u3 * v3 + u4 * v4 + u5 * v5 + u6 * v6 + u7 * v7) -
               2 * u3 * (0 * 0 + v1 * w1 + v2 * w2 + v3 * w3 + v4 * w4 + v5 * w5 + v6 * w6 + v7 * w7) +
               2 * v3 * (0 * 0 + u1 * w1 + u2 * w2 + u3 * w3 + u4 * w4 + u5 * w5 + u6 * w6 + u7 * w7) := by
            ring
          rw [huv, huw, hvw] at hpol
          linarith
        · have hpol :
              (0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * w4 -
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * w5 -
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * w6 -
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * w7 +
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * 0 +
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * w1 +
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * w2 +
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * w3 +
              (0 * (0 * w4 - v1 * w5 - v2 * w6 - v3 * w7 + v4 * 0 + v5 * w1 + v6 * w2 + v7 * w3) -
               u1 * (0 * w5 + v1 * w4 - v2 * w7 + v3 * w6 - v4 * w1 + v5 * 0 - v6 * w3 + v7 * w2) -
               u2 * (0 * w6 + v1 * w7 + v2 * w4 - v3 * w5 - v4 * w2 + v5 * w3 + v6 * 0 - v7 * w1) -
               u3 * (0 * w7 - v1 * w6 + v2 * w5 + v3 * w4 - v4 * w3 - v5 * w2 + v6 * w1 + v7 * 0) +
               u4 * (0 * 0 - v1 * w1 - v2 * w2 - v3 * w3 - v4 * w4 - v5 * w5 - v6 * w6 - v7 * w7) +
               u5 * (0 * w1 + v1 * 0 + v2 * w3 - v3 * w2 + v4 * w5 - v5 * w4 - v6 * w7 + v7 * w6) +
               u6 * (0 * w2 - v1 * w3 + v2 * 0 + v3 * w1 + v4 * w6 + v5 * w7 - v6 * w4 - v7 * w5) +
               u7 * (0 * w3 + v1 * w2 - v2 * w1 + v3 * 0 + v4 * w7 - v5 * w6 + v6 * w5 - v7 * w4)) =
              -2 * w4 * (0 * 0 + u1 * v1 + u2 * v2 + u3 * v3 + u4 * v4 + u5 * v5 + u6 * v6 + u7 * v7) -
               2 * u4 * (0 * 0 + v1 * w1 + v2 * w2 + v3 * w3 + v4 * w4 + v5 * w5 + v6 * w6 + v7 * w7) +
               2 * v4 * (0 * 0 + u1 * w1 + u2 * w2 + u3 * w3 + u4 * w4 + u5 * w5 + u6 * w6 + u7 * w7) := by
            ring
          rw [huv, huw, hvw] at hpol
          linarith
        · have hpol :
              (0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * w5 +
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * w4 -
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * w7 +
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * w6 -
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * w1 +
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * 0 -
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * w3 +
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * w2 +
              (0 * (0 * w5 + v1 * w4 - v2 * w7 + v3 * w6 - v4 * w1 + v5 * 0 - v6 * w3 + v7 * w2) +
               u1 * (0 * w4 - v1 * w5 - v2 * w6 - v3 * w7 + v4 * 0 + v5 * w1 + v6 * w2 + v7 * w3) -
               u2 * (0 * w7 - v1 * w6 + v2 * w5 + v3 * w4 - v4 * w3 - v5 * w2 + v6 * w1 + v7 * 0) +
               u3 * (0 * w6 + v1 * w7 + v2 * w4 - v3 * w5 - v4 * w2 + v5 * w3 + v6 * 0 - v7 * w1) -
               u4 * (0 * w1 + v1 * 0 + v2 * w3 - v3 * w2 + v4 * w5 - v5 * w4 - v6 * w7 + v7 * w6) +
               u5 * (0 * 0 - v1 * w1 - v2 * w2 - v3 * w3 - v4 * w4 - v5 * w5 - v6 * w6 - v7 * w7) -
               u6 * (0 * w3 + v1 * w2 - v2 * w1 + v3 * 0 + v4 * w7 - v5 * w6 + v6 * w5 - v7 * w4) +
               u7 * (0 * w2 - v1 * w3 + v2 * 0 + v3 * w1 + v4 * w6 + v5 * w7 - v6 * w4 - v7 * w5)) =
              -2 * w5 * (0 * 0 + u1 * v1 + u2 * v2 + u3 * v3 + u4 * v4 + u5 * v5 + u6 * v6 + u7 * v7) -
               2 * u5 * (0 * 0 + v1 * w1 + v2 * w2 + v3 * w3 + v4 * w4 + v5 * w5 + v6 * w6 + v7 * w7) +
               2 * v5 * (0 * 0 + u1 * w1 + u2 * w2 + u3 * w3 + u4 * w4 + u5 * w5 + u6 * w6 + u7 * w7) := by
            ring
          rw [huv, huw, hvw] at hpol
          linarith
        · have hpol :
              (0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * w6 +
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * w7 +
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * w4 -
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * w5 -
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * w2 +
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * w3 +
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * 0 -
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * w1 +
              (0 * (0 * w6 + v1 * w7 + v2 * w4 - v3 * w5 - v4 * w2 + v5 * w3 + v6 * 0 - v7 * w1) +
               u1 * (0 * w7 - v1 * w6 + v2 * w5 + v3 * w4 - v4 * w3 - v5 * w2 + v6 * w1 + v7 * 0) +
               u2 * (0 * w4 - v1 * w5 - v2 * w6 - v3 * w7 + v4 * 0 + v5 * w1 + v6 * w2 + v7 * w3) -
               u3 * (0 * w5 + v1 * w4 - v2 * w7 + v3 * w6 - v4 * w1 + v5 * 0 - v6 * w3 + v7 * w2) -
               u4 * (0 * w2 - v1 * w3 + v2 * 0 + v3 * w1 + v4 * w6 + v5 * w7 - v6 * w4 - v7 * w5) +
               u5 * (0 * w3 + v1 * w2 - v2 * w1 + v3 * 0 + v4 * w7 - v5 * w6 + v6 * w5 - v7 * w4) +
               u6 * (0 * 0 - v1 * w1 - v2 * w2 - v3 * w3 - v4 * w4 - v5 * w5 - v6 * w6 - v7 * w7) -
               u7 * (0 * w1 + v1 * 0 + v2 * w3 - v3 * w2 + v4 * w5 - v5 * w4 - v6 * w7 + v7 * w6)) =
              -2 * w6 * (0 * 0 + u1 * v1 + u2 * v2 + u3 * v3 + u4 * v4 + u5 * v5 + u6 * v6 + u7 * v7) -
               2 * u6 * (0 * 0 + v1 * w1 + v2 * w2 + v3 * w3 + v4 * w4 + v5 * w5 + v6 * w6 + v7 * w7) +
               2 * v6 * (0 * 0 + u1 * w1 + u2 * w2 + u3 * w3 + u4 * w4 + u5 * w5 + u6 * w6 + u7 * w7) := by
            ring
          rw [huv, huw, hvw] at hpol
          linarith
        · have hpol :
              (0 * 0 - u1 * v1 - u2 * v2 - u3 * v3 - u4 * v4 - u5 * v5 - u6 * v6 - u7 * v7) * w7 -
              (0 * v1 + u1 * 0 + u2 * v3 - u3 * v2 + u4 * v5 - u5 * v4 - u6 * v7 + u7 * v6) * w6 +
              (0 * v2 - u1 * v3 + u2 * 0 + u3 * v1 + u4 * v6 + u5 * v7 - u6 * v4 - u7 * v5) * w5 +
              (0 * v3 + u1 * v2 - u2 * v1 + u3 * 0 + u4 * v7 - u5 * v6 + u6 * v5 - u7 * v4) * w4 -
              (0 * v4 - u1 * v5 - u2 * v6 - u3 * v7 + u4 * 0 + u5 * v1 + u6 * v2 + u7 * v3) * w3 -
              (0 * v5 + u1 * v4 - u2 * v7 + u3 * v6 - u4 * v1 + u5 * 0 - u6 * v3 + u7 * v2) * w2 +
              (0 * v6 + u1 * v7 + u2 * v4 - u3 * v5 - u4 * v2 + u5 * v3 + u6 * 0 - u7 * v1) * w1 +
              (0 * v7 - u1 * v6 + u2 * v5 + u3 * v4 - u4 * v3 - u5 * v2 + u6 * v1 + u7 * 0) * 0 +
              (0 * (0 * w7 - v1 * w6 + v2 * w5 + v3 * w4 - v4 * w3 - v5 * w2 + v6 * w1 + v7 * 0) -
               u1 * (0 * w6 + v1 * w7 + v2 * w4 - v3 * w5 - v4 * w2 + v5 * w3 + v6 * 0 - v7 * w1) +
               u2 * (0 * w5 + v1 * w4 - v2 * w7 + v3 * w6 - v4 * w1 + v5 * 0 - v6 * w3 + v7 * w2) +
               u3 * (0 * w4 - v1 * w5 - v2 * w6 - v3 * w7 + v4 * 0 + v5 * w1 + v6 * w2 + v7 * w3) -
               u4 * (0 * w3 + v1 * w2 - v2 * w1 + v3 * 0 + v4 * w7 - v5 * w6 + v6 * w5 - v7 * w4) -
               u5 * (0 * w2 - v1 * w3 + v2 * 0 + v3 * w1 + v4 * w6 + v5 * w7 - v6 * w4 - v7 * w5) +
               u6 * (0 * w1 + v1 * 0 + v2 * w3 - v3 * w2 + v4 * w5 - v5 * w4 - v6 * w7 + v7 * w6) +
               u7 * (0 * 0 - v1 * w1 - v2 * w2 - v3 * w3 - v4 * w4 - v5 * w5 - v6 * w6 - v7 * w7)) =
              -2 * w7 * (0 * 0 + u1 * v1 + u2 * v2 + u3 * v3 + u4 * v4 + u5 * v5 + u6 * v6 + u7 * v7) -
               2 * u7 * (0 * 0 + v1 * w1 + v2 * w2 + v3 * w3 + v4 * w4 + v5 * w5 + v6 * w6 + v7 * w7) +
               2 * v7 * (0 * 0 + u1 * w1 + u2 * w2 + u3 * w3 + u4 * w4 + u5 * w5 + u6 * w6 + u7 * w7) := by
            ring
          rw [huv, huw, hvw] at hpol
          linarith

/-- Exact associator-calibration identity for mutually orthogonal pure imaginary triples. -/
private theorem octNormSq_assoc_orth (u v w : OctQ)
    (hu : isPureImag u) (hv : isPureImag v) (hw : isPureImag w)
    (huv : octDot u v = 0) (huw : octDot u w = 0) (hvw : octDot v w = 0) :
    octNormSq (octAssoc u v w) =
      4 * (octNormSq u * octNormSq v * octNormSq w - (octDot (octMul u v) w) ^ 2) := by
  by_cases hu0 : octNormSq u = 0
  · have hzero : u = octZero := (octNormSq_eq_zero_iff u).mp hu0
    subst hzero
    rw [octAssoc_zero_left]
    have hdot0 : octDot (octMul octZero v) w = 0 := by
      cases v; cases w; unfold octDot octMul octZero; dsimp only; ring
    rw [hdot0, hu0]
    norm_num [octNormSq, octDot, octZero]
  · by_cases hv0 : octNormSq v = 0
    · have hzero : v = octZero := (octNormSq_eq_zero_iff v).mp hv0
      subst hzero
      rw [octAssoc_zero_mid]
      have hdot0 : octDot (octMul u octZero) w = 0 := by
        cases u; cases w; unfold octDot octMul octZero; dsimp only; ring
      rw [hdot0, hv0]
      norm_num [octNormSq, octDot, octZero]
    · set p := octMul u v
      have hp_norm : octNormSq p = octNormSq u * octNormSq v := octNormSq_mul u v
      have hp_ne : octNormSq p ≠ 0 := by
        rw [hp_norm]
        exact mul_ne_zero hu0 hv0
      have hp_pure : isPureImag p := octMul_pure_orth_isPureImag u v hu hv huv
      have hpu : octDot p u = 0 := octDot_mul_self_right_u u v hu hv
      have hpv : octDot p v = 0 := octDot_mul_self_right_v u v hu hv
      set d := octDot p w / octNormSq p
      set wp := octSub w (octScale d p)
      have hwp_pure : isPureImag wp := by
        unfold isPureImag at hw hp_pure ⊢
        simp [wp, octSub, octScale, hw, hp_pure]
      have hwp_u : octDot u wp = 0 := by
        rw [octDot_sub_right, octDot_scale_right, huw, octDot_comm u p, hpu]
        ring
      have hwp_v : octDot v wp = 0 := by
        rw [octDot_sub_right, octDot_scale_right, hvw, octDot_comm v p, hpv]
        ring
      have hwp_p : octDot p wp = 0 := by
        rw [octDot_sub_right, octDot_scale_right]
        change octDot p w - d * octNormSq p = 0
        dsimp only [d]
        field_simp [hp_ne]
        ring
      have hassoc_eq : octAssoc u v w = octAssoc u v wp := by
        have h1 : octAssoc u v wp = octSub (octAssoc u v w) (octScale d (octAssoc u v p)) := by
          rw [octAssoc_sub_right, octAssoc_scale_right]
        rw [octAssoc_mul_right, octScale_zero_oct, octSub_zero] at h1
        exact h1.symm
      have hassoc_wp : octAssoc u v wp = octScale 2 (octMul p wp) :=
        octAssoc_orth_perp u v wp hu hv hwp_pure huv hwp_u hwp_v hwp_p
      have hwp_norm : octNormSq wp = octNormSq w - (octDot p w) ^ 2 / octNormSq p := by
        rw [octNormSq_sub, octNormSq_scale, octDot_scale_right, octDot_comm w p]
        dsimp only [d]
        field_simp [hp_ne]
        ring
      rw [hassoc_eq, hassoc_wp, octNormSq_scale, octNormSq_mul, hwp_norm, hp_norm]
      have hmul_ne : octNormSq u * octNormSq v ≠ 0 := mul_ne_zero hu0 hv0
      field_simp [hmul_ne]
      ring

private theorem gramDet3_sub_mid (u v w : OctQ) (a : ℚ) :
    gramDet3 u (octSub v (octScale a u)) w = gramDet3 u v w := by
  unfold gramDet3
  simp only [octDot_sub_left, octDot_sub_right, octDot_scale_left, octDot_scale_right]
  have h1 : octDot v u = octDot u v := octDot_comm v u
  have h2 : octDot w u = octDot u w := octDot_comm w u
  have h3 : octDot w v = octDot v w := octDot_comm w v
  rw [h1]
  ring

private theorem gramDet3_sub_right_u (u v w : OctQ) (a : ℚ) :
    gramDet3 u v (octSub w (octScale a u)) = gramDet3 u v w := by
  unfold gramDet3
  simp only [octDot_sub_left, octDot_sub_right, octDot_scale_left, octDot_scale_right]
  have h1 : octDot v u = octDot u v := octDot_comm v u
  have h2 : octDot w u = octDot u w := octDot_comm w u
  rw [h1, h2]
  ring

private theorem gramDet3_sub_right_v (u v w : OctQ) (a : ℚ) :
    gramDet3 u v (octSub w (octScale a v)) = gramDet3 u v w := by
  unfold gramDet3
  simp only [octDot_sub_left, octDot_sub_right, octDot_scale_left, octDot_scale_right]
  have h1 : octDot u v = octDot v u := octDot_comm u v
  have h2 : octDot w v = octDot v w := octDot_comm w v
  rw [h2]
  ring

/-- Universal exact associator-calibration identity for ALL pure imaginary octonions `u, v, w`. -/
private theorem octNormSq_assoc_general (u v w : OctQ)
    (hu : isPureImag u) (hv : isPureImag v) (hw : isPureImag w) :
    octNormSq (octAssoc u v w) = 4 * (gramDet3 u v w - (octDot (octMul u v) w) ^ 2) := by
  by_cases hu0 : octNormSq u = 0
  · have hzero : u = octZero := (octNormSq_eq_zero_iff u).mp hu0
    subst hzero
    rw [octAssoc_zero_left]
    have hdot0 : octDot (octMul octZero v) w = 0 := by
      cases v; cases w; unfold octDot octMul octZero; dsimp only; ring
    have hgd0 : gramDet3 octZero v w = 0 := by
      cases v; cases w; unfold gramDet3 octDot octZero; dsimp only; ring
    rw [hdot0, hgd0]
    norm_num [octNormSq, octDot, octZero]
  · set alpha := octDot u v / octNormSq u
    set v' := octSub v (octScale alpha u)
    have hv'_pure : isPureImag v' := by
      unfold isPureImag at hu hv ⊢
      simp [v', octSub, octScale, hu, hv]
    have huv' : octDot u v' = 0 := by
      rw [octDot_sub_right, octDot_scale_right]
      change octDot u v - alpha * octNormSq u = 0
      dsimp only [alpha]
      field_simp [hu0]
      ring
    have hassoc1 : octAssoc u v' w = octAssoc u v w := by
      rw [octAssoc_sub_mid, octAssoc_scale_mid, octAssoc_self_left, octScale_zero_oct, octSub_zero]
    have hdot1 : octDot (octMul u v') w = octDot (octMul u v) w := by
      rw [octDot_mul_sub_mid, octDot_mul_scale_mid, octDot_mul_self_left u w hu hw]
      ring
    have hgd1 : gramDet3 u v' w = gramDet3 u v w := gramDet3_sub_mid u v w alpha
    rw [← hassoc1, ← hdot1, ← hgd1]
    by_cases hv'0 : octNormSq v' = 0
    · have hzero : v' = octZero := (octNormSq_eq_zero_iff v').mp hv'0
      rw [hzero, octAssoc_zero_mid]
      have hdot0 : octDot (octMul u octZero) w = 0 := by
        cases u; cases w; unfold octDot octMul octZero; dsimp only; ring
      have hgd0 : gramDet3 u octZero w = 0 := by
        cases u; cases w; unfold gramDet3 octDot octZero; dsimp only; ring
      rw [hdot0, hgd0]
      norm_num [octNormSq, octDot, octZero]
    · set beta := octDot u w / octNormSq u
      set gamma := octDot v' w / octNormSq v'
      set w1 := octSub w (octScale beta u)
      set w' := octSub w1 (octScale gamma v')
      have hw'_pure : isPureImag w' := by
        unfold isPureImag at hu hv'_pure hw ⊢
        simp [w', w1, octSub, octScale, hu, hv'_pure, hw]
      have huw' : octDot u w' = 0 := by
        rw [octDot_sub_right, octDot_scale_right, octDot_sub_right, octDot_scale_right, huv']
        change octDot u w - beta * octNormSq u - gamma * 0 = 0
        dsimp only [beta]
        field_simp [hu0]
        ring
      have hv'w' : octDot v' w' = 0 := by
        rw [octDot_sub_right, octDot_scale_right, octDot_sub_right, octDot_scale_right,
          octDot_comm v' u, huv']
        change octDot v' w - beta * 0 - gamma * octNormSq v' = 0
        dsimp only [gamma]
        field_simp [hv'0]
        ring
      have hassoc2 : octAssoc u v' w' = octAssoc u v' w := by
        rw [octAssoc_sub_right, octAssoc_scale_right, octAssoc_self_right, octScale_zero_oct,
          octSub_zero, octAssoc_sub_right, octAssoc_scale_right, octAssoc_self_mid,
          octScale_zero_oct, octSub_zero]
      have hdot2 : octDot (octMul u v') w' = octDot (octMul u v') w := by
        rw [octDot_sub_right, octDot_scale_right, octDot_mul_self_right_v u v' hu hv'_pure,
          octDot_sub_right, octDot_scale_right, octDot_mul_self_right_u u v' hu hv'_pure]
        ring
      have hgd2 : gramDet3 u v' w' = gramDet3 u v' w := by
        rw [gramDet3_sub_right_v u v' w1 gamma, gramDet3_sub_right_u u v' w beta]
      have hgd_orth : gramDet3 u v' w' = octNormSq u * octNormSq v' * octNormSq w' := by
        unfold gramDet3 octNormSq
        rw [huv', huw', hv'w']
        ring
      rw [← hassoc2, ← hdot2, ← hgd2, hgd_orth]
      exact octNormSq_assoc_orth u v' w' hu hv'_pure hw'_pure huv' huw' hv'w'

/-- Headline Theorem 1 (8D Octonion Associator-Cooling Landscape):
    1. Universal 8-square composition algebra law `‖x y‖² = ‖x‖² ‖y‖²` for all `x, y : OctQ`.
    2. Exact unconditional associator-calibration identity
       `‖[u, v, w]‖² = 4 (GramDet(u, v, w) - ⟨u v, w⟩²)` for all pure imaginary `u, v, w : OctQ`.
    3. Exact orthonormal characterization of associative `ℍ ⊂ 𝕆`:
       `‖[u, v, w]‖² = 4 (1 - ⟨u v, w⟩²)` and `[u, v, w] = 0 ↔ w = u v ∨ w = -(u v)`.
    4. Paired negative control: without the rank-3 Stiefel maximality constraint, `E_assoc`
       vanishes identically on every 1D/2D linear combination `w = a u + b v`.
    5. Non-vacuity witness: `‖[e_1, e_2, e_4]‖² = 4` on the non-Fano basis triple `(e_1, e_2, e_4)`. -/
theorem thm_pes_octonion_associator_cooling_landscape :
    (∀ x y : OctQ, octNormSq (octMul x y) = octNormSq x * octNormSq y) ∧
    (∀ u v w : OctQ, isPureImag u → isPureImag v → isPureImag w →
      octNormSq (octAssoc u v w) = 4 * (gramDet3 u v w - (octDot (octMul u v) w) ^ 2)) ∧
    (∀ u v w : OctQ, isPureImag u → isPureImag v → isPureImag w →
      octNormSq u = 1 → octNormSq v = 1 → octNormSq w = 1 →
      octDot u v = 0 → octDot u w = 0 → octDot v w = 0 →
      octNormSq (octAssoc u v w) = 4 * (1 - (octDot (octMul u v) w) ^ 2) ∧
      (octAssoc u v w = octZero ↔ w = octMul u v ∨ w = octNeg (octMul u v))) ∧
    (∀ u v : OctQ, isPureImag u → isPureImag v → ∀ a b : ℚ,
      octAssoc u v (octAdd (octScale a u) (octScale b v)) = octZero) ∧
    octNormSq (octAssoc octE1 octE2 octE4) = 4 := by
  refine ⟨octNormSq_mul, octNormSq_assoc_general, ?_, ?_, ?_⟩
  · intro u v w hu hv hw hnu hnv hnw huv huw hvw
    have hmain : octNormSq (octAssoc u v w) = 4 * (1 - (octDot (octMul u v) w) ^ 2) := by
      have h1 := octNormSq_assoc_orth u v w hu hv hw huv huw hvw
      rw [hnu, hnv, hnw] at h1
      linarith
    refine ⟨hmain, ?_⟩
    have hp_norm : octNormSq (octMul u v) = 1 := by
      rw [octNormSq_mul, hnu, hnv]
      norm_num
    constructor
    · intro hzero
      have hn0 : octNormSq (octAssoc u v w) = 0 := (octNormSq_eq_zero_iff _).mpr hzero
      have hsq : (octDot (octMul u v) w) ^ 2 = 1 := by linarith
      have hpm : octDot (octMul u v) w = 1 ∨ octDot (octMul u v) w = -1 := by
        have hfac : (octDot (octMul u v) w - 1) * (octDot (octMul u v) w + 1) = 0 := by linarith
        rcases mul_eq_zero.mp hfac with h1 | h2
        · left; linarith
        · right; linarith
      rcases hpm with hpos | hneg
      · left
        have hsub0 : octNormSq (octSub w (octMul u v)) = 0 := by
          rw [octNormSq_sub, hnw, hp_norm, octDot_comm w (octMul u v), hpos]
          norm_num
        exact (octSub_eq_zero_iff w (octMul u v)).mp ((octNormSq_eq_zero_iff _).mp hsub0)
      · right
        have hadd0 : octNormSq (octAdd w (octMul u v)) = 0 := by
          rw [octNormSq_add, hnw, hp_norm, octDot_comm w (octMul u v), hneg]
          norm_num
        exact (octAdd_eq_zero_iff w (octMul u v)).mp ((octNormSq_eq_zero_iff _).mp hadd0)
    · intro hcases
      apply (octNormSq_eq_zero_iff _).mp
      rw [hmain]
      rcases hcases with rfl | rfl
      · change 4 * (1 - (octNormSq (octMul u v)) ^ 2) = 0
        rw [hp_norm]
        norm_num
      · have hdotneg : octDot (octMul u v) (octNeg (octMul u v)) = -octNormSq (octMul u v) := by
          cases octMul u v
          unfold octNormSq octDot octNeg
          dsimp only
          ring
        rw [hdotneg, hp_norm]
        norm_num
  · intro u v _ _ a b
    rw [octAssoc_add_right, octAssoc_scale_right, octAssoc_scale_right,
      octAssoc_self_mid, octAssoc_self_right, octScale_zero_oct, octScale_zero_oct, octAdd_zero]
  · norm_num [octNormSq, octDot, octAssoc, octSub, octMul, octE1, octE2, octE4]


/-! ## Section 2: 4D `S³` Spherical 5-Design Welch Floor and `D_4` Minimality -/

/-- Standard Euclidean inner product in `ℚ^4`. -/
def dot4Q (u v : Fin 4 → ℚ) : ℚ :=
  ∑ i : Fin 4, u i * v i

/-- Isotropic rank-4 symmetric tensor
    `J_{ijkl} = (δ_{ij} δ_{kl} + δ_{ik} δ_{jl} + δ_{il} δ_{jk}) / 3` on `ℚ^4`. -/
def isoJ4 (i j k l : Fin 4) : ℚ :=
  ((if i = j ∧ k = l then (1 : ℚ) else 0) +
   (if i = k ∧ j = l then (1 : ℚ) else 0) +
   (if i = l ∧ j = k then (1 : ℚ) else 0)) / 3

/-- Integer-scaled coordinates (`2 ×` exact rational coordinates) of the 24 Hurwitz unit
    quaternions (`8` axis units `±2 e_m` + `16` half-integer vertices `(±1, ±1, ±1, ±1)`),
    forming an exact isometric copy of `D_4 / √2` over `ℚ`. -/
def hurwitz24Int (a : Fin 24) : Fin 4 → Int :=
  match a.val with
  | 0  => ![ 2,  0,  0,  0]
  | 1  => ![-2,  0,  0,  0]
  | 2  => ![ 0,  2,  0,  0]
  | 3  => ![ 0, -2,  0,  0]
  | 4  => ![ 0,  0,  2,  0]
  | 5  => ![ 0,  0, -2,  0]
  | 6  => ![ 0,  0,  0,  2]
  | 7  => ![ 0,  0,  0, -2]
  | 8  => ![ 1,  1,  1,  1]
  | 9  => ![ 1,  1,  1, -1]
  | 10 => ![ 1,  1, -1,  1]
  | 11 => ![ 1,  1, -1, -1]
  | 12 => ![ 1, -1,  1,  1]
  | 13 => ![ 1, -1,  1, -1]
  | 14 => ![ 1, -1, -1,  1]
  | 15 => ![ 1, -1, -1, -1]
  | 16 => ![-1,  1,  1,  1]
  | 17 => ![-1,  1,  1, -1]
  | 18 => ![-1,  1, -1,  1]
  | 19 => ![-1,  1, -1, -1]
  | 20 => ![-1, -1,  1,  1]
  | 21 => ![-1, -1,  1, -1]
  | 22 => ![-1, -1, -1,  1]
  | _  => ![-1, -1, -1, -1]

/-- Exact unit-norm rational coordinates of the 24 Hurwitz unit quaternions (`D_4` 5-design). -/
def hurwitz24 (a : Fin 24) (i : Fin 4) : ℚ :=
  (hurwitz24Int a i : ℚ) / 2

/-- Integer coordinates of the 8-vector 4D hypercube star `±e_i` (negative control). -/
def hypercube8Int (a : Fin 8) : Fin 4 → Int :=
  match a.val with
  | 0 => ![ 1,  0,  0,  0]
  | 1 => ![-1,  0,  0,  0]
  | 2 => ![ 0,  1,  0,  0]
  | 3 => ![ 0, -1,  0,  0]
  | 4 => ![ 0,  0,  1,  0]
  | 5 => ![ 0,  0, -1,  0]
  | 6 => ![ 0,  0,  0,  1]
  | _ => ![ 0,  0,  0, -1]

/-- Exact unit-norm rational coordinates of the 8-vector 4D hypercube star `±e_i` (negative control). -/
def hypercube8 (a : Fin 8) (i : Fin 4) : ℚ :=
  (hypercube8Int a i : ℚ)

private theorem isoJ4_int_sum_sq :
    ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
      ((if i = j ∧ k = l then (1 : Int) else 0) +
       (if i = k ∧ j = l then (1 : Int) else 0) +
       (if i = l ∧ j = k then (1 : Int) else 0)) ^ 2 = 72 := by
  decide

private theorem isoJ4_sum_sq :
    ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4, (isoJ4 i j k l) ^ 2 = 8 := by
  have hterm : ∀ i j k l : Fin 4,
      (isoJ4 i j k l) ^ 2 =
        ((((if i = j ∧ k = l then (1 : Int) else 0) +
           (if i = k ∧ j = l then (1 : Int) else 0) +
           (if i = l ∧ j = k then (1 : Int) else 0)) ^ 2 : Int) : ℚ) / 9 := by
    intro i j k l
    unfold isoJ4
    split_ifs <;> norm_num
  simp_rw [hterm, ← Finset.sum_div, ← Int.cast_sum, isoJ4_int_sum_sq]
  norm_num

private theorem isoJ4_contract_single (u : Fin 4 → ℚ) :
    ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
      u i * u j * u k * u l * isoJ4 i j k l = (dot4Q u u) ^ 2 := by
  have hterm : ∀ i j k l : Fin 4,
      u i * u j * u k * u l * isoJ4 i j k l =
        ((if i = j ∧ k = l then u i * u j * u k * u l else 0) +
         (if i = k ∧ j = l then u i * u j * u k * u l else 0) +
         (if i = l ∧ j = k then u i * u j * u k * u l else 0)) / 3 := by
    intro i j k l
    unfold isoJ4
    split_ifs <;> ring
  simp_rw [hterm, ← Finset.sum_div, Finset.sum_add_distrib]
  have h1 : ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
      (if i = j ∧ k = l then u i * u j * u k * u l else 0) = (dot4Q u u) ^ 2 := by
    have hinner : ∀ i j k : Fin 4,
        ∑ l : Fin 4, (if i = j ∧ k = l then u i * u j * u k * u l else 0) =
          if i = j then u i * u j * u k * u k else 0 := by
      intro i j k
      by_cases hij : i = j
      · simp [hij]
      · simp [hij]
    simp_rw [hinner]
    have hinner2 : ∀ i j : Fin 4,
        ∑ k : Fin 4, (if i = j then u i * u j * u k * u k else 0) =
          if i = j then (u i * u i) * dot4Q u u else 0 := by
      intro i j
      by_cases hij : i = j
      · subst hij
        simp only [ite_true, dot4Q, Finset.mul_sum]
        refine Finset.sum_congr rfl ?_
        intro k _
        ring
      · simp [hij]
    simp_rw [hinner2]
    simp only [Finset.sum_ite_eq, Finset.mem_univ, ite_true, ← Finset.sum_mul, dot4Q]
    ring
  have h2 : ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
      (if i = k ∧ j = l then u i * u j * u k * u l else 0) = (dot4Q u u) ^ 2 := by
    have hinner : ∀ i j k : Fin 4,
        ∑ l : Fin 4, (if i = k ∧ j = l then u i * u j * u k * u l else 0) =
          if i = k then u i * u j * u k * u j else 0 := by
      intro i j k
      by_cases hik : i = k
      · simp [hik]
      · simp [hik]
    simp_rw [hinner]
    have hinner2 : ∀ i j : Fin 4,
        ∑ k : Fin 4, (if i = k then u i * u j * u k * u j else 0) =
          (u i * u i) * (u j * u j) := by
      intro i j
      simp only [Finset.sum_ite_eq, Finset.mem_univ, ite_true]
      ring
    simp_rw [hinner2, ← Finset.mul_sum, ← Finset.sum_mul, dot4Q]
    ring
  have h3 : ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
      (if i = l ∧ j = k then u i * u j * u k * u l else 0) = (dot4Q u u) ^ 2 := by
    have hinner : ∀ i j k : Fin 4,
        ∑ l : Fin 4, (if i = l ∧ j = k then u i * u j * u k * u l else 0) =
          if j = k then u i * u j * u k * u i else 0 := by
      intro i j k
      by_cases hjk : j = k
      · simp [hjk]
      · simp [hjk]
    simp_rw [hinner]
    have hinner2 : ∀ i j : Fin 4,
        ∑ k : Fin 4, (if j = k then u i * u j * u k * u i else 0) =
          (u i * u i) * (u j * u j) := by
      intro i j
      simp only [Finset.sum_ite_eq, Finset.mem_univ, ite_true]
      ring
    simp_rw [hinner2, ← Finset.mul_sum, ← Finset.sum_mul, dot4Q]
    ring
  rw [h1, h2, h3]
  ring

private theorem dot4Q_pow4_expand (u v : Fin 4 → ℚ) :
    (dot4Q u v) ^ 4 =
      ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
        (u i * u j * u k * u l) * (v i * v j * v k * v l) := by
  have hpow : (dot4Q u v) ^ 4 = dot4Q u v * dot4Q u v * dot4Q u v * dot4Q u v := by ring
  rw [hpow]
  unfold dot4Q
  simp only [Finset.sum_mul, Finset.mul_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  refine Finset.sum_congr rfl fun j _ => ?_
  refine Finset.sum_congr rfl fun k _ => ?_
  refine Finset.sum_congr rfl fun l _ => ?_
  ring

private theorem sum4_swap {N : ℕ} (f : Fin 4 → Fin 4 → Fin 4 → Fin 4 → Fin N → ℚ) :
    ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4, ∑ a : Fin N, f i j k l a =
      ∑ a : Fin N, ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4, f i j k l a := by
  have h1 : ∀ i j k : Fin 4,
      ∑ l : Fin 4, ∑ a : Fin N, f i j k l a = ∑ a : Fin N, ∑ l : Fin 4, f i j k l a :=
    fun i j k => Finset.sum_comm
  simp_rw [h1]
  have h2 : ∀ i j : Fin 4,
      ∑ k : Fin 4, ∑ a : Fin N, ∑ l : Fin 4, f i j k l a =
        ∑ a : Fin N, ∑ k : Fin 4, ∑ l : Fin 4, f i j k l a :=
    fun i j => Finset.sum_comm
  simp_rw [h2]
  have h3 : ∀ i : Fin 4,
      ∑ j : Fin 4, ∑ a : Fin N, ∑ k : Fin 4, ∑ l : Fin 4, f i j k l a =
        ∑ a : Fin N, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4, f i j k l a :=
    fun i => Finset.sum_comm
  simp_rw [h3]
  exact Finset.sum_comm

private theorem tensor_sq_sum_eq_dot4Q_pow4 {N : ℕ} (v : Fin N → Fin 4 → ℚ) :
    ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
      (∑ a : Fin N, v a i * v a j * v a k * v a l) ^ 2 =
    ∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4 := by
  have hsq : ∀ i j k l : Fin 4,
      (∑ a : Fin N, v a i * v a j * v a k * v a l) ^ 2 =
        ∑ a : Fin N, ∑ b : Fin N,
          (v a i * v a j * v a k * v a l) * (v b i * v b j * v b k * v b l) := by
    intro i j k l
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [Finset.mul_sum]
  simp_rw [hsq]
  rw [sum4_swap (fun i j k l a => ∑ b : Fin N, (v a i * v a j * v a k * v a l) * (v b i * v b j * v b k * v b l))]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [sum4_swap (fun i j k l b => (v a i * v a j * v a k * v a l) * (v b i * v b j * v b k * v b l))]
  refine Finset.sum_congr rfl fun b _ => ?_
  exact (dot4Q_pow4_expand (v a) (v b)).symm

private theorem tensor_isoJ4_cross {N : ℕ} (v : Fin N → Fin 4 → ℚ)
    (hunit : ∀ a : Fin N, dot4Q (v a) (v a) = 1) :
    ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
      (∑ a : Fin N, v a i * v a j * v a k * v a l) * isoJ4 i j k l = (N : ℚ) := by
  simp_rw [Finset.sum_mul]
  rw [sum4_swap (fun i j k l a => v a i * v a j * v a k * v a l * isoJ4 i j k l)]
  have h1 : ∀ a : Fin N,
      ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
        v a i * v a j * v a k * v a l * isoJ4 i j k l = 1 := by
    intro a
    rw [isoJ4_contract_single (v a), hunit a]
    norm_num
  simp_rw [h1]
  simp

private theorem welch_frobenius_identity {N : ℕ} (v : Fin N → Fin 4 → ℚ)
    (hunit : ∀ a : Fin N, dot4Q (v a) (v a) = 1) :
    (∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4) - (N : ℚ) ^ 2 / 8 =
      ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
        ((∑ a : Fin N, v a i * v a j * v a k * v a l) - (N : ℚ) / 8 * isoJ4 i j k l) ^ 2 := by
  have hexpand : ∀ i j k l : Fin 4,
      ((∑ a : Fin N, v a i * v a j * v a k * v a l) - (N : ℚ) / 8 * isoJ4 i j k l) ^ 2 =
        (∑ a : Fin N, v a i * v a j * v a k * v a l) ^ 2 -
          ((N : ℚ) / 4) * ((∑ a : Fin N, v a i * v a j * v a k * v a l) * isoJ4 i j k l) +
          ((N : ℚ) / 8) ^ 2 * (isoJ4 i j k l) ^ 2 := by
    intro i j k l
    ring
  simp_rw [hexpand, Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum]
  rw [tensor_sq_sum_eq_dot4Q_pow4 v, tensor_isoJ4_cross v hunit, isoJ4_sum_sq]
  ring

private theorem hurwitz24Int_normSq :
    ∀ a : Fin 24, ∑ i : Fin 4, hurwitz24Int a i * hurwitz24Int a i = 4 := by
  decide

private theorem hurwitz24Int_tensor4 :
    ∀ i j k l : Fin 4,
      ∑ a : Fin 24, hurwitz24Int a i * hurwitz24Int a j * hurwitz24Int a k * hurwitz24Int a l =
        16 * ((if i = j ∧ k = l then (1 : Int) else 0) +
              (if i = k ∧ j = l then (1 : Int) else 0) +
              (if i = l ∧ j = k then (1 : Int) else 0)) := by
  decide

private theorem hurwitz24Int_injective : Function.Injective hurwitz24Int := by
  decide

private theorem hurwitz24_unit (a : Fin 24) : dot4Q (hurwitz24 a) (hurwitz24 a) = 1 := by
  unfold dot4Q hurwitz24
  have h1 : ∑ i : Fin 4, ((hurwitz24Int a i : ℚ) / 2) * ((hurwitz24Int a i : ℚ) / 2) =
      (∑ i : Fin 4, ((hurwitz24Int a i * hurwitz24Int a i : Int) : ℚ)) / 4 := by
    rw [Finset.sum_div]
    refine Finset.sum_congr rfl fun i _ => ?_
    push_cast
    ring
  rw [h1, ← Int.cast_sum, hurwitz24Int_normSq a]
  norm_num

private theorem hurwitz24_tensor4 (i j k l : Fin 4) :
    ∑ a : Fin 24, hurwitz24 a i * hurwitz24 a j * hurwitz24 a k * hurwitz24 a l =
      (24 : ℚ) / 8 * isoJ4 i j k l := by
  unfold hurwitz24
  have h1 : ∑ a : Fin 24,
      ((hurwitz24Int a i : ℚ) / 2) * ((hurwitz24Int a j : ℚ) / 2) *
      ((hurwitz24Int a k : ℚ) / 2) * ((hurwitz24Int a l : ℚ) / 2) =
      (∑ a : Fin 24, ((hurwitz24Int a i * hurwitz24Int a j * hurwitz24Int a k * hurwitz24Int a l : Int) : ℚ)) / 16 := by
    rw [Finset.sum_div]
    refine Finset.sum_congr rfl fun a _ => ?_
    push_cast
    ring
  rw [h1, ← Int.cast_sum, hurwitz24Int_tensor4 i j k l]
  unfold isoJ4
  push_cast
  split_ifs <;> ring

private theorem hurwitz24Int_antipodal :
    ∀ a : Fin 24, ∃ b : Fin 24, b ≠ a ∧ ∀ i : Fin 4, hurwitz24Int b i = -hurwitz24Int a i := by
  decide

private theorem hurwitz24_antipodal :
    ∀ a : Fin 24, ∃ b : Fin 24, b ≠ a ∧ ∀ i : Fin 4, hurwitz24 b i = -hurwitz24 a i := by
  intro a
  rcases hurwitz24Int_antipodal a with ⟨b, hba, hneg⟩
  refine ⟨b, hba, fun i => ?_⟩
  unfold hurwitz24
  rw [hneg i]
  push_cast
  ring

private theorem hurwitz24_injective : Function.Injective hurwitz24 := by
  intro a b hab
  apply hurwitz24Int_injective
  funext i
  have hi : hurwitz24 a i = hurwitz24 b i := congrFun hab i
  unfold hurwitz24 at hi
  have hq : (hurwitz24Int a i : ℚ) = (hurwitz24Int b i : ℚ) := by linarith
  exact Int.cast_injective hq

private theorem antipodal_welch_lower_bound {N : ℕ} (v : Fin N → Fin 4 → ℚ)
    (hunit : ∀ a : Fin N, dot4Q (v a) (v a) = 1)
    (hantip : ∀ a : Fin N, ∃ b : Fin N, b ≠ a ∧ ∀ i : Fin 4, v b i = -v a i) :
    2 * (N : ℚ) ≤ ∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4 := by
  have hrow : ∀ a : Fin N, (2 : ℚ) ≤ ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4 := by
    intro a
    rcases hantip a with ⟨b, hba, hneg⟩
    have hnonneg : ∀ c : Fin N, 0 ≤ (dot4Q (v a) (v c)) ^ 4 := by
      intro c
      have hsq : (dot4Q (v a) (v c)) ^ 4 = ((dot4Q (v a) (v c)) ^ 2) ^ 2 := by ring
      rw [hsq]
      exact sq_nonneg _
    have hsub : ({a, b} : Finset (Fin N)) ⊆ Finset.univ := Finset.subset_univ _
    have hle := Finset.sum_le_sum_of_subset_of_nonneg hsub (fun c _ _ => hnonneg c)
    have hpair : ∑ c ∈ ({a, b} : Finset (Fin N)), (dot4Q (v a) (v c)) ^ 4 = 2 := by
      rw [Finset.sum_pair hba.symm, hunit a]
      have hdotneg : dot4Q (v a) (v b) = -dot4Q (v a) (v a) := by
        unfold dot4Q
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [hneg i]
        ring
      rw [hdotneg, hunit a]
      norm_num
    linarith
  have hsum := Finset.sum_le_sum (s := (Finset.univ : Finset (Fin N))) (fun a _ => hrow a)
  simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul] at hsum
  linarith

private theorem hypercube8Int_injective : Function.Injective hypercube8Int := by
  decide

private theorem hypercube8_injective : Function.Injective hypercube8 := by
  intro a b hab
  apply hypercube8Int_injective
  funext i
  have hi : hypercube8 a i = hypercube8 b i := congrFun hab i
  unfold hypercube8 at hi
  exact Int.cast_injective hi

private theorem hypercube8Int_unit :
    ∀ a : Fin 8, ∑ i : Fin 4, hypercube8Int a i * hypercube8Int a i = 1 := by
  decide

private theorem hypercube8Int_welch_sum :
    ∑ a : Fin 8, ∑ b : Fin 8, (∑ i : Fin 4, hypercube8Int a i * hypercube8Int b i) ^ 4 = 16 := by
  decide

private theorem hypercube8_unit : ∀ a : Fin 8, dot4Q (hypercube8 a) (hypercube8 a) = 1 := by
  intro a
  unfold dot4Q hypercube8
  have h1 : ∑ i : Fin 4, (hypercube8Int a i : ℚ) * (hypercube8Int a i : ℚ) =
      ((∑ i : Fin 4, hypercube8Int a i * hypercube8Int a i : Int) : ℚ) := by
    push_cast
    rfl
  rw [h1, hypercube8Int_unit a]
  norm_num

private theorem hypercube8_welch_sum :
    ∑ a : Fin 8, ∑ b : Fin 8, (dot4Q (hypercube8 a) (hypercube8 b)) ^ 4 = 16 := by
  unfold dot4Q hypercube8
  have h1 : ∑ a : Fin 8, ∑ b : Fin 8,
      (∑ i : Fin 4, (hypercube8Int a i : ℚ) * (hypercube8Int b i : ℚ)) ^ 4 =
      ((∑ a : Fin 8, ∑ b : Fin 8, (∑ i : Fin 4, hypercube8Int a i * hypercube8Int b i) ^ 4 : Int) : ℚ) := by
    push_cast
    rfl
  rw [h1, hypercube8Int_welch_sum]
  norm_num

/-- Headline Theorem 2 (4D `S³` Spherical 5-Design Welch Floor `1/8`, Exact `D_4` Minimality,
    and Antipodal `N < 16` Negative Controls):
    1. Universal Frobenius identity, Welch lower bound `N² ≤ 8 ∑_{a,b} ⟨v_a, v_b⟩⁴`, and exact
       equality iff the fourth-moment tensor equals `(N / 8) J` for ALL `N : ℕ` and ALL rational
       unit configurations `v : Fin N → Fin 4 → ℚ`.
    2. Exact rational `D_4` global minimum witness (`hurwitz24`: injective, unit-norm, antipodal so
       all odd moments of degrees 1, 3, 5 vanish identically for a spherical 5-design) attaining
       exact equality `8 ∑_{a,b} ⟨v_a, v_b⟩⁴ = 24²` (i.e. `Φ_4 = 1/8`).
    3. Paired negative controls: any unit antipodal configuration satisfies
       `2 N ≤ ∑_{a,b} ⟨v_a, v_b⟩⁴`, hence strictly exceeds the Welch `1/8` floor for every
       `0 < N < 16`; instantiated explicitly by the injective 8-vector hypercube star
       (`∑ ⟨v_a, v_b⟩⁴ = 16 > 8`). -/
theorem thm_pes_spherical_5design_welch_floor_and_d4_minimality :
    (∀ (N : ℕ) (v : Fin N → Fin 4 → ℚ), (∀ a, dot4Q (v a) (v a) = 1) →
      ((∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4) - (N : ℚ) ^ 2 / 8 =
        ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
          ((∑ a : Fin N, v a i * v a j * v a k * v a l) - (N : ℚ) / 8 * isoJ4 i j k l) ^ 2) ∧
      ((N : ℚ) ^ 2 ≤ 8 * ∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4) ∧
      (8 * ∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4 = (N : ℚ) ^ 2 ↔
        ∀ i j k l : Fin 4,
          ∑ a : Fin N, v a i * v a j * v a k * v a l = (N : ℚ) / 8 * isoJ4 i j k l)) ∧
    (Function.Injective hurwitz24 ∧
      (∀ a : Fin 24, dot4Q (hurwitz24 a) (hurwitz24 a) = 1) ∧
      (∀ a : Fin 24, ∃ b : Fin 24, b ≠ a ∧ ∀ i : Fin 4, hurwitz24 b i = -hurwitz24 a i) ∧
      8 * ∑ a : Fin 24, ∑ b : Fin 24, (dot4Q (hurwitz24 a) (hurwitz24 b)) ^ 4 = (24 : ℚ) ^ 2) ∧
    (∀ (N : ℕ) (v : Fin N → Fin 4 → ℚ),
      (∀ a, dot4Q (v a) (v a) = 1) →
      (∀ a, ∃ b, b ≠ a ∧ ∀ i, v b i = -v a i) →
      (2 * (N : ℚ) ≤ ∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4) ∧
      (0 < N → N < 16 → (N : ℚ) ^ 2 < 8 * ∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4)) ∧
    (Function.Injective hypercube8 ∧
      (∀ a : Fin 8, dot4Q (hypercube8 a) (hypercube8 a) = 1) ∧
      ∑ a : Fin 8, ∑ b : Fin 8, (dot4Q (hypercube8 a) (hypercube8 b)) ^ 4 = 16 ∧
      (8 : ℚ) ^ 2 < 8 * ∑ a : Fin 8, ∑ b : Fin 8, (dot4Q (hypercube8 a) (hypercube8 b)) ^ 4) := by
  have hgen : ∀ (N : ℕ) (v : Fin N → Fin 4 → ℚ), (∀ a, dot4Q (v a) (v a) = 1) →
      ((∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4) - (N : ℚ) ^ 2 / 8 =
        ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
          ((∑ a : Fin N, v a i * v a j * v a k * v a l) - (N : ℚ) / 8 * isoJ4 i j k l) ^ 2) ∧
      ((N : ℚ) ^ 2 ≤ 8 * ∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4) ∧
      (8 * ∑ a : Fin N, ∑ b : Fin N, (dot4Q (v a) (v b)) ^ 4 = (N : ℚ) ^ 2 ↔
        ∀ i j k l : Fin 4,
          ∑ a : Fin N, v a i * v a j * v a k * v a l = (N : ℚ) / 8 * isoJ4 i j k l) := by
    intro N v hunit
    have hid := welch_frobenius_identity v hunit
    have hrhs_nn : 0 ≤ ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
        ((∑ a : Fin N, v a i * v a j * v a k * v a l) - (N : ℚ) / 8 * isoJ4 i j k l) ^ 2 := by
      refine Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ =>
        Finset.sum_nonneg fun k _ => Finset.sum_nonneg fun l _ => sq_nonneg _
    refine ⟨hid, by linarith, ?_⟩
    constructor
    · intro heq
      have hzero : ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
          ((∑ a : Fin N, v a i * v a j * v a k * v a l) - (N : ℚ) / 8 * isoJ4 i j k l) ^ 2 = 0 := by
        linarith
      intro i j k l
      have hi := (Finset.sum_eq_zero_iff_of_nonneg (fun i' _ =>
        Finset.sum_nonneg fun j' _ => Finset.sum_nonneg fun k' _ =>
          Finset.sum_nonneg fun l' _ => sq_nonneg _)).mp hzero i (Finset.mem_univ i)
      have hj := (Finset.sum_eq_zero_iff_of_nonneg (fun j' _ =>
        Finset.sum_nonneg fun k' _ => Finset.sum_nonneg fun l' _ => sq_nonneg _)).mp
        hi j (Finset.mem_univ j)
      have hk := (Finset.sum_eq_zero_iff_of_nonneg (fun k' _ =>
        Finset.sum_nonneg fun l' _ => sq_nonneg _)).mp hj k (Finset.mem_univ k)
      have hl := (Finset.sum_eq_zero_iff_of_nonneg (fun l' _ => sq_nonneg _)).mp
        hk l (Finset.mem_univ l)
      exact sub_eq_zero.mp (sq_eq_zero_iff.mp hl)
    · intro hall
      have hzero : ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
          ((∑ a : Fin N, v a i * v a j * v a k * v a l) - (N : ℚ) / 8 * isoJ4 i j k l) ^ 2 = 0 := by
        refine Finset.sum_eq_zero fun i _ => Finset.sum_eq_zero fun j _ =>
          Finset.sum_eq_zero fun k _ => Finset.sum_eq_zero fun l _ => ?_
        rw [hall i j k l]
        ring
      linarith
  refine ⟨hgen, ?_, ?_, ?_⟩
  · refine ⟨hurwitz24_injective, hurwitz24_unit, hurwitz24_antipodal, ?_⟩
    exact ((hgen 24 hurwitz24 hurwitz24_unit).2.2).mpr hurwitz24_tensor4
  · intro N v hunit hantip
    have hlb := antipodal_welch_lower_bound v hunit hantip
    refine ⟨hlb, ?_⟩
    intro hpos hlt
    have hqpos : (0 : ℚ) < (N : ℚ) := Nat.cast_pos.mpr hpos
    have hqlt : (N : ℚ) < 16 := by exact_mod_cast hlt
    nlinarith
  · refine ⟨hypercube8_injective, hypercube8_unit, hypercube8_welch_sum, ?_⟩
    rw [hypercube8_welch_sum]
    norm_num


/-! ## Section 3: Conditional 9-Substrate Comparative Ablation Ledger and Computed `SO(d)`-Invariant Welch Excess -/

/-- Standard Euclidean inner product on `ℤ^d`. -/
def dotInt {d : ℕ} (u v : Fin d → ℤ) : ℤ :=
  ∑ i : Fin d, u i * v i

/-- Scale-free `SO(d)`-invariant normalized Welch rank-4 isotropy excess over `ℚ` for any
    equal-norm integer stencil `w : Fin N → Fin d → ℤ` with squared Euclidean norm `s > 0`:
    `E_iso(w) = ((d (d + 2)) / 3) * ((∑_{a,b} ⟨w_a, w_b⟩^4) / (N^2 s^4) - 3 / (d (d + 2)))`.
    Requires no square roots and vanishes iff `w / √s` attains the `SO(d)` Welch 4-design floor. -/
def welchNormExcessInt (d N : ℕ) (s : ℚ) (w : Fin N → Fin d → ℤ) : ℚ :=
  ((d * (d + 2) : ℚ) / 3) *
    ((∑ a : Fin N, ∑ b : Fin N, (dotInt (w a) (w b) : ℚ) ^ 4) / ((N : ℚ) ^ 2 * s ^ 4) -
      3 / (d * (d + 2) : ℚ))

/-- 6-vector 3D cubic face-normal stencil `±e_i` (squared norm `s = 1`, for `Z^3` and `{4,3,6}`). -/
def cubic3DInt (a : Fin 6) : Fin 3 → ℤ :=
  match a.val with
  | 0 => ![ 1,  0,  0]
  | 1 => ![-1,  0,  0]
  | 2 => ![ 0,  1,  0]
  | 3 => ![ 0, -1,  0]
  | 4 => ![ 0,  0,  1]
  | _ => ![ 0,  0, -1]

/-- 8-vector 3D octahedral face-normal stencil `(±1, ±1, ±1)` (squared norm `s = 3`, for `{3,4,4}`). -/
def octa3DInt (a : Fin 8) : Fin 3 → ℤ :=
  match a.val with
  | 0 => ![ 1,  1,  1]
  | 1 => ![ 1,  1, -1]
  | 2 => ![ 1, -1,  1]
  | 3 => ![ 1, -1, -1]
  | 4 => ![-1,  1,  1]
  | 5 => ![-1,  1, -1]
  | 6 => ![-1, -1,  1]
  | _ => ![-1, -1, -1]

private def boolSign (b : Bool) : ℤ :=
  if b then 1 else -1

private def fin32ToBool5 (a : Fin 32) : Bool × Bool × Bool × Bool × Bool :=
  (a.val % 2 == 0,
   (a.val / 2) % 2 == 0,
   (a.val / 4) % 2 == 0,
   (a.val / 8) % 2 == 0,
   (a.val / 16) % 2 == 0)

private def bool5ToFin32 (t : Bool × Bool × Bool × Bool × Bool) : Fin 32 :=
  ⟨(if t.1 then 0 else 1) +
   (if t.2.1 then 0 else 2) +
   (if t.2.2.1 then 0 else 4) +
   (if t.2.2.2.1 then 0 else 8) +
   (if t.2.2.2.2 then 0 else 16), by
    rcases t with ⟨b0, b1, b2, b3, b4⟩
    cases b0 <;> cases b1 <;> cases b2 <;> cases b3 <;> cases b4 <;> decide⟩

private def fin32EquivBool5 : Fin 32 ≃ Bool × Bool × Bool × Bool × Bool where
  toFun := fin32ToBool5
  invFun := bool5ToFin32
  left_inv := by decide
  right_inv := by decide

/-- 32-vector 5D orthoplex facet-normal stencil `(±1)^5` (squared norm `s = 5`, for `{3,3,3,4,3}`). -/
def orthoplex5DInt (a : Fin 32) : Fin 5 → ℤ :=
  let t := fin32ToBool5 a
  ![boolSign t.1, boolSign t.2.1, boolSign t.2.2.1, boolSign t.2.2.2.1, boolSign t.2.2.2.2]

private theorem cubic3DInt_injective : Function.Injective cubic3DInt := by
  decide

private theorem cubic3DInt_normSq :
    ∀ a : Fin 6, dotInt (cubic3DInt a) (cubic3DInt a) = 1 := by
  decide

private theorem cubic3DInt_pow4_sum :
    ∑ a : Fin 6, ∑ b : Fin 6, (dotInt (cubic3DInt a) (cubic3DInt b)) ^ 4 = 12 := by
  decide

private theorem cubic3DInt_welch_excess :
    welchNormExcessInt 3 6 1 cubic3DInt = 2 / 3 := by
  unfold welchNormExcessInt
  have hcast : ∑ a : Fin 6, ∑ b : Fin 6, (dotInt (cubic3DInt a) (cubic3DInt b) : ℚ) ^ 4 =
      ((∑ a : Fin 6, ∑ b : Fin 6, (dotInt (cubic3DInt a) (cubic3DInt b)) ^ 4 : ℤ) : ℚ) := by
    push_cast
    rfl
  rw [hcast, cubic3DInt_pow4_sum]
  norm_num

private theorem octa3DInt_injective : Function.Injective octa3DInt := by
  decide

private theorem octa3DInt_normSq :
    ∀ a : Fin 8, dotInt (octa3DInt a) (octa3DInt a) = 3 := by
  decide

private theorem octa3DInt_pow4_sum :
    ∑ a : Fin 8, ∑ b : Fin 8, (dotInt (octa3DInt a) (octa3DInt b)) ^ 4 = 1344 := by
  decide

private theorem octa3DInt_welch_excess :
    welchNormExcessInt 3 8 3 octa3DInt = 8 / 27 := by
  unfold welchNormExcessInt
  have hcast : ∑ a : Fin 8, ∑ b : Fin 8, (dotInt (octa3DInt a) (octa3DInt b) : ℚ) ^ 4 =
      ((∑ a : Fin 8, ∑ b : Fin 8, (dotInt (octa3DInt a) (octa3DInt b)) ^ 4 : ℤ) : ℚ) := by
    push_cast
    rfl
  rw [hcast, octa3DInt_pow4_sum]
  norm_num

private theorem orthoplex5DInt_injective : Function.Injective orthoplex5DInt := by
  intro a b hab
  have hcoord : ∀ i : Fin 5, orthoplex5DInt a i = orthoplex5DInt b i := fun i => congrFun hab i
  have hbool : ∀ p q : Bool, boolSign p = boolSign q → p = q := by decide
  apply fin32EquivBool5.injective
  have h0 := hbool _ _ (hcoord 0)
  have h1 := hbool _ _ (hcoord 1)
  have h2 := hbool _ _ (hcoord 2)
  have h3 := hbool _ _ (hcoord 3)
  have h4 := hbool _ _ (hcoord 4)
  exact Prod.ext h0 (Prod.ext h1 (Prod.ext h2 (Prod.ext h3 h4)))

private theorem orthoplex5DInt_normSq :
    ∀ a : Fin 32, dotInt (orthoplex5DInt a) (orthoplex5DInt a) = 5 := by
  decide

private theorem orthoplex5DInt_pm1 (a : Fin 32) (i : Fin 5) :
    orthoplex5DInt a i = 1 ∨ orthoplex5DInt a i = -1 := by
  revert a i
  decide

private theorem sum_pm1_invariant (s : ℤ) (hs : s = 1 ∨ s = -1) (f : ℤ → ℤ) :
    f (s * 1) + f (s * (-1)) = f 1 + f (-1) := by
  rcases hs with rfl | rfl
  · simp only [one_mul]
  · simp only [neg_one_mul, neg_neg]
    exact add_comm _ _

private theorem sum_bool_mul_sign (s : ℤ) (hs : s = 1 ∨ s = -1) (f : ℤ → ℤ) :
    (∑ b : Bool, f (s * boolSign b)) = ∑ b : Bool, f (boolSign b) := by
  rw [Fintype.sum_bool, Fintype.sum_bool]
  exact sum_pm1_invariant s hs f

private theorem orthoplex5D_base_sum :
    ∑ b0 : Bool, ∑ b1 : Bool, ∑ b2 : Bool, ∑ b3 : Bool, ∑ b4 : Bool,
      (boolSign b0 + boolSign b1 + boolSign b2 + boolSign b3 + boolSign b4) ^ 4 = 2080 := by
  decide

private theorem orthoplex5DInt_row_sum (a : Fin 32) :
    ∑ b : Fin 32, (dotInt (orthoplex5DInt a) (orthoplex5DInt b)) ^ 4 = 2080 := by
  let u0 := orthoplex5DInt a 0
  let u1 := orthoplex5DInt a 1
  let u2 := orthoplex5DInt a 2
  let u3 := orthoplex5DInt a 3
  let u4 := orthoplex5DInt a 4
  have hdot : ∀ b : Fin 32,
      dotInt (orthoplex5DInt a) (orthoplex5DInt b) =
        u0 * boolSign (fin32ToBool5 b).1 +
        u1 * boolSign (fin32ToBool5 b).2.1 +
        u2 * boolSign (fin32ToBool5 b).2.2.1 +
        u3 * boolSign (fin32ToBool5 b).2.2.2.1 +
        u4 * boolSign (fin32ToBool5 b).2.2.2.2 := by
    intro b
    unfold dotInt orthoplex5DInt
    simp only [Fin.sum_univ_five, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    rfl
  simp_rw [hdot]
  have heq := Fintype.sum_equiv fin32EquivBool5
    (fun b : Fin 32 =>
      (u0 * boolSign (fin32ToBool5 b).1 +
       u1 * boolSign (fin32ToBool5 b).2.1 +
       u2 * boolSign (fin32ToBool5 b).2.2.1 +
       u3 * boolSign (fin32ToBool5 b).2.2.2.1 +
       u4 * boolSign (fin32ToBool5 b).2.2.2.2) ^ 4)
    (fun t : Bool × Bool × Bool × Bool × Bool =>
      (u0 * boolSign t.1 +
       u1 * boolSign t.2.1 +
       u2 * boolSign t.2.2.1 +
       u3 * boolSign t.2.2.2.1 +
       u4 * boolSign t.2.2.2.2) ^ 4)
    (fun _ => rfl)
  rw [heq]
  simp only [Fintype.sum_prod_type]
  have hs0 : u0 = 1 ∨ u0 = -1 := orthoplex5DInt_pm1 a 0
  have hs1 : u1 = 1 ∨ u1 = -1 := orthoplex5DInt_pm1 a 1
  have hs2 : u2 = 1 ∨ u2 = -1 := orthoplex5DInt_pm1 a 2
  have hs3 : u3 = 1 ∨ u3 = -1 := orthoplex5DInt_pm1 a 3
  have hs4 : u4 = 1 ∨ u4 = -1 := orthoplex5DInt_pm1 a 4
  have h4 : ∀ b0 b1 b2 b3 : Bool,
      (∑ b4 : Bool, (u0 * boolSign b0 + u1 * boolSign b1 + u2 * boolSign b2 + u3 * boolSign b3 + u4 * boolSign b4) ^ 4) =
        ∑ b4 : Bool, (u0 * boolSign b0 + u1 * boolSign b1 + u2 * boolSign b2 + u3 * boolSign b3 + boolSign b4) ^ 4 :=
    fun b0 b1 b2 b3 => sum_bool_mul_sign u4 hs4 (fun x => (u0 * boolSign b0 + u1 * boolSign b1 + u2 * boolSign b2 + u3 * boolSign b3 + x) ^ 4)
  simp_rw [h4]
  have h3 : ∀ b0 b1 b2 : Bool,
      (∑ b3 : Bool, ∑ b4 : Bool, (u0 * boolSign b0 + u1 * boolSign b1 + u2 * boolSign b2 + u3 * boolSign b3 + boolSign b4) ^ 4) =
        ∑ b3 : Bool, ∑ b4 : Bool, (u0 * boolSign b0 + u1 * boolSign b1 + u2 * boolSign b2 + boolSign b3 + boolSign b4) ^ 4 :=
    fun b0 b1 b2 => sum_bool_mul_sign u3 hs3 (fun x => ∑ b4 : Bool, (u0 * boolSign b0 + u1 * boolSign b1 + u2 * boolSign b2 + x + boolSign b4) ^ 4)
  simp_rw [h3]
  have h2 : ∀ b0 b1 : Bool,
      (∑ b2 : Bool, ∑ b3 : Bool, ∑ b4 : Bool, (u0 * boolSign b0 + u1 * boolSign b1 + u2 * boolSign b2 + boolSign b3 + boolSign b4) ^ 4) =
        ∑ b2 : Bool, ∑ b3 : Bool, ∑ b4 : Bool, (u0 * boolSign b0 + u1 * boolSign b1 + boolSign b2 + boolSign b3 + boolSign b4) ^ 4 :=
    fun b0 b1 => sum_bool_mul_sign u2 hs2 (fun x => ∑ b3 : Bool, ∑ b4 : Bool, (u0 * boolSign b0 + u1 * boolSign b1 + x + boolSign b3 + boolSign b4) ^ 4)
  simp_rw [h2]
  have h1 : ∀ b0 : Bool,
      (∑ b1 : Bool, ∑ b2 : Bool, ∑ b3 : Bool, ∑ b4 : Bool, (u0 * boolSign b0 + u1 * boolSign b1 + boolSign b2 + boolSign b3 + boolSign b4) ^ 4) =
        ∑ b1 : Bool, ∑ b2 : Bool, ∑ b3 : Bool, ∑ b4 : Bool, (u0 * boolSign b0 + boolSign b1 + boolSign b2 + boolSign b3 + boolSign b4) ^ 4 :=
    fun b0 => sum_bool_mul_sign u1 hs1 (fun x => ∑ b2 : Bool, ∑ b3 : Bool, ∑ b4 : Bool, (u0 * boolSign b0 + x + boolSign b2 + boolSign b3 + boolSign b4) ^ 4)
  simp_rw [h1]
  have h0 :
      (∑ b0 : Bool, ∑ b1 : Bool, ∑ b2 : Bool, ∑ b3 : Bool, ∑ b4 : Bool, (u0 * boolSign b0 + boolSign b1 + boolSign b2 + boolSign b3 + boolSign b4) ^ 4) =
        ∑ b0 : Bool, ∑ b1 : Bool, ∑ b2 : Bool, ∑ b3 : Bool, ∑ b4 : Bool, (boolSign b0 + boolSign b1 + boolSign b2 + boolSign b3 + boolSign b4) ^ 4 :=
    sum_bool_mul_sign u0 hs0 (fun x => ∑ b1 : Bool, ∑ b2 : Bool, ∑ b3 : Bool, ∑ b4 : Bool, (x + boolSign b1 + boolSign b2 + boolSign b3 + boolSign b4) ^ 4)
  rw [h0]
  exact orthoplex5D_base_sum

private theorem orthoplex5DInt_welch_excess :
    welchNormExcessInt 5 32 5 orthoplex5DInt = 16 / 75 := by
  unfold welchNormExcessInt
  have hsum : ∑ a : Fin 32, ∑ b : Fin 32, (dotInt (orthoplex5DInt a) (orthoplex5DInt b)) ^ 4 = 66560 := by
    simp_rw [orthoplex5DInt_row_sum]
    norm_num
  have hcast : ∑ a : Fin 32, ∑ b : Fin 32, (dotInt (orthoplex5DInt a) (orthoplex5DInt b) : ℚ) ^ 4 =
      ((∑ a : Fin 32, ∑ b : Fin 32, (dotInt (orthoplex5DInt a) (orthoplex5DInt b)) ^ 4 : ℤ) : ℚ) := by
    push_cast
    rfl
  rw [hcast, hsum]
  norm_num

private theorem hurwitz24Int_welch_excess :
    welchNormExcessInt 4 24 4 hurwitz24Int = 0 := by
  have hdot : ∀ a b : Fin 24,
      (dotInt (hurwitz24Int a) (hurwitz24Int b) : ℚ) = 4 * dot4Q (hurwitz24 a) (hurwitz24 b) := by
    intro a b
    unfold dotInt dot4Q hurwitz24
    rw [Finset.mul_sum]
    push_cast
    refine Finset.sum_congr rfl fun i _ => ?_
    ring
  have hsum : ∑ a : Fin 24, ∑ b : Fin 24, (dotInt (hurwitz24Int a) (hurwitz24Int b) : ℚ) ^ 4 =
      256 * ∑ a : Fin 24, ∑ b : Fin 24, (dot4Q (hurwitz24 a) (hurwitz24 b)) ^ 4 := by
    simp_rw [hdot, mul_pow, ← Finset.mul_sum]
    norm_num
  have hwelch : 8 * ∑ a : Fin 24, ∑ b : Fin 24, (dot4Q (hurwitz24 a) (hurwitz24 b)) ^ 4 = (24 : ℚ) ^ 2 :=
    thm_pes_spherical_5design_welch_floor_and_d4_minimality.2.1.2.2.2
  have hval : ∑ a : Fin 24, ∑ b : Fin 24, (dot4Q (hurwitz24 a) (hurwitz24 b)) ^ 4 = 72 := by
    linarith
  unfold welchNormExcessInt
  rw [hsum, hval]
  norm_num

/-- Exact 9-substrate representative benchmark catalog across flat, tree, finite, quotient, 3D, 4D, and 5D rivals. -/
inductive Substrate where
  | Z3_flat
  | D4_flat
  | Bethe24
  | WD4_finite
  | W24_mod3
  | Hyp3D_344
  | Hyp3D_436
  | Hyp5D_33343
  | Hyp4D_3434
  deriving DecidableEq, Repr

/-- Exact 5-axis rational defect vector `(d_bind, d_rel, d_iso, d_wall, d_pinch)` over `ℚ`:
    - `d_bind`:  `0` iff closed 4-cycles exist per vertex (`1` for loopless `Bethe24` and
                 girth-6 `{4,3,6}` which has 0 four-cycles).
    - `d_rel`:   `0` iff non-amenable exponential bulk growth (`1` if polynomial flat or finite:
                 `Z3_flat`, `D4_flat`, `WD4_finite`, `W24_mod3`).
    - `d_iso`:   exact `SO(d)`-invariant normalized Welch rank-4 excess computed directly from the
                 geometric cell/reflection stencil (`2/3` for `Z3_flat` and `Hyp3D_436`, `8/27` for
                 `Hyp3D_344`, `16/75` for `Hyp5D_33343`, `0` for `D4_flat`, `WD4_finite`,
                 `W24_mod3`, `Hyp4D_3434`; and `1` penalty for `Bethe24` because an abstract
                 24-regular tree has no ambient Euclidean tangent star).
    - `d_wall`:  `0` iff locally right-angled `90°` commuting walls (`Z3_flat`, `W24_mod3`,
                 `Hyp3D_344`, `Hyp4D_3434`); `1` otherwise (`D4_flat` `120°`, `Bethe24` `m = ∞`
                 zero commuting pairs, `WD4_finite` `60°/120°`, `Hyp3D_436` `60°`, `Hyp5D_33343`
                 `120°`).
    - `d_pinch`: `0` iff non-compact flat `d = 3` Euclidean space/horosphere clearing Ehrenfest
                 `d ≤ 3`, graviton/`K_5` `d ≥ 3`, and unbounded `6/L → 0` (`Z3_flat`,
                 `Hyp4D_3434`); `1` otherwise (`D4_flat` `d = 4`, `Bethe24` 0D Cantor boundary,
                 `WD4_finite` finite, `W24_mod3` compact period-3 flat 3-torus cusp, `Hyp3D_344`
                 and `Hyp3D_436` `d = 2`, `Hyp5D_33343` `d = 4`). -/
def defectsQ : Substrate → ℚ × ℚ × ℚ × ℚ × ℚ
  | .Z3_flat     => (0, 1, welchNormExcessInt 3 6 1 cubic3DInt, 0, 0)
  | .D4_flat     => (0, 1, welchNormExcessInt 4 24 4 hurwitz24Int, 1, 1)
  | .Bethe24     => (1, 0, 1, 1, 1)
  | .WD4_finite  => (0, 1, welchNormExcessInt 4 24 4 hurwitz24Int, 1, 1)
  | .W24_mod3    => (0, 1, welchNormExcessInt 4 24 4 hurwitz24Int, 0, 1)
  | .Hyp3D_344   => (0, 0, welchNormExcessInt 3 8 3 octa3DInt, 0, 1)
  | .Hyp3D_436   => (1, 0, welchNormExcessInt 3 6 1 cubic3DInt, 1, 1)
  | .Hyp5D_33343 => (0, 0, welchNormExcessInt 5 32 5 orthoplex5DInt, 1, 1)
  | .Hyp4D_3434  => (0, 0, welchNormExcessInt 4 24 4 hurwitz24Int, 0, 0)

/-- Weighted variational free-energy functional `F_w(s) = ∑_{k=1}^5 w_k d_k(s)` over `ℚ`. -/
def freeEnergy (w : ℚ × ℚ × ℚ × ℚ × ℚ) (s : Substrate) : ℚ :=
  let d := defectsQ s
  w.1 * d.1 +
  w.2.1 * d.2.1 +
  w.2.2.1 * d.2.2.1 +
  w.2.2.2.1 * d.2.2.2.1 +
  w.2.2.2.2 * d.2.2.2.2

/-- Strict Pareto dominance `a ≺ b` across all 5 rational defect coordinates. -/
def paretoDominates (a b : Substrate) : Prop :=
  let da := defectsQ a
  let db := defectsQ b
  da.1 ≤ db.1 ∧ da.2.1 ≤ db.2.1 ∧ da.2.2.1 ≤ db.2.2.1 ∧
  da.2.2.2.1 ≤ db.2.2.2.1 ∧ da.2.2.2.2 ≤ db.2.2.2.2 ∧
  (da.1 < db.1 ∨ da.2.1 < db.2.1 ∨ da.2.2.1 < db.2.2.1 ∨
   da.2.2.2.1 < db.2.2.2.1 ∨ da.2.2.2.2 < db.2.2.2.2)

/-- Headline Theorem 3 (Conditional 9-Substrate Comparative Ablation Ledger, Computed
    `SO(d)`-Invariant Welch Isotropy Excess, Pareto Dominance, and 5-Case Weight-Ablation Phase
    Diagram):
    This theorem is a conditional comparative ablation ledger over 9 representative benchmark
    substrates whose 5 defect axes encode structural criteria (non-regular ideal right-angled
    4-polytopes such as `P^4` and glued 24-cells are excluded by regularity and minimal volume
    rather than by the 4-cycle + `90°` + flat-3D criteria alone):
    1. Exact geometric stencil certification (injectivity and constant squared norm) and exact
       computed `SO(d)`-invariant Welch excess evaluations: `2/3` (`cubic3DInt` for `Z^3`/`{4,3,6}`),
       `8/27` (`octa3DInt` for `{3,4,4}`), `16/75` (`orthoplex5DInt` for `{3,3,3,4,3}`), `0`
       (`hurwitz24Int` for `D_4`), with `8/27 < 2/3` showing `{3,4,4}` is strictly more isotropic
       than `Z^3`.
    2. Across the entire positive orthant `w ∈ ℚ_{>0}^5`, `.Hyp4D_3434` is the unique strict
       global minimizer (`F_w = 0`, all 8 rivals strictly positive), strictly Pareto-dominates
       every rival, and is dominated by none.
    3. Complete 5-case weight-ablation negative-control phase diagram characterizing the exact
       `F = 0` tie sets when dropping selected defect weights:
       - `w_rel = w_iso = 0`: `{.Hyp4D_3434, .Z3_flat}`.
       - `w_rel = w_pinch = 0`: `{.Hyp4D_3434, .W24_mod3}`.
       - `w_iso = w_pinch = 0`: `{.Hyp4D_3434, .Hyp3D_344}`.
       - `w_iso = w_wall = w_pinch = 0`: `{.Hyp4D_3434, .Hyp3D_344, .Hyp5D_33343}`.
       - `w_bind = w_iso = w_wall = w_pinch = 0` (open release/volume only):
         `{.Hyp4D_3434, .Bethe24, .Hyp3D_344, .Hyp3D_436, .Hyp5D_33343}`. -/
theorem thm_pes_variational_pareto_and_weight_ablation_phase_diagram :
    ((Function.Injective cubic3DInt ∧ ∀ a : Fin 6, dotInt (cubic3DInt a) (cubic3DInt a) = 1) ∧
     (Function.Injective octa3DInt ∧ ∀ a : Fin 8, dotInt (octa3DInt a) (octa3DInt a) = 3) ∧
     (Function.Injective orthoplex5DInt ∧ ∀ a : Fin 32, dotInt (orthoplex5DInt a) (orthoplex5DInt a) = 5) ∧
     (Function.Injective hurwitz24Int ∧ ∀ a : Fin 24, dotInt (hurwitz24Int a) (hurwitz24Int a) = 4) ∧
     welchNormExcessInt 3 6 1 cubic3DInt = 2 / 3 ∧
     welchNormExcessInt 3 8 3 octa3DInt = 8 / 27 ∧
     welchNormExcessInt 5 32 5 orthoplex5DInt = 16 / 75 ∧
     welchNormExcessInt 4 24 4 hurwitz24Int = 0 ∧
     welchNormExcessInt 3 8 3 octa3DInt < welchNormExcessInt 3 6 1 cubic3DInt) ∧
    (∀ w1 w2 w3 w4 w5 : ℚ, 0 < w1 → 0 < w2 → 0 < w3 → 0 < w4 → 0 < w5 →
      freeEnergy (w1, w2, w3, w4, w5) .Hyp4D_3434 = 0 ∧
      ∀ s : Substrate, s ≠ .Hyp4D_3434 → 0 < freeEnergy (w1, w2, w3, w4, w5) s) ∧
    ((∀ s : Substrate, s ≠ .Hyp4D_3434 → paretoDominates .Hyp4D_3434 s) ∧
     (∀ s : Substrate, ¬ paretoDominates s .Hyp4D_3434)) ∧
    ((∀ w1 w4 w5 : ℚ, 0 < w1 → 0 < w4 → 0 < w5 →
        ∀ s : Substrate, freeEnergy (w1, 0, 0, w4, w5) s = 0 ↔
          s = .Hyp4D_3434 ∨ s = .Z3_flat) ∧
     (∀ w1 w3 w4 : ℚ, 0 < w1 → 0 < w3 → 0 < w4 →
        ∀ s : Substrate, freeEnergy (w1, 0, w3, w4, 0) s = 0 ↔
          s = .Hyp4D_3434 ∨ s = .W24_mod3) ∧
     (∀ w1 w2 w4 : ℚ, 0 < w1 → 0 < w2 → 0 < w4 →
        ∀ s : Substrate, freeEnergy (w1, w2, 0, w4, 0) s = 0 ↔
          s = .Hyp4D_3434 ∨ s = .Hyp3D_344) ∧
     (∀ w1 w2 : ℚ, 0 < w1 → 0 < w2 →
        ∀ s : Substrate, freeEnergy (w1, w2, 0, 0, 0) s = 0 ↔
          s = .Hyp4D_3434 ∨ s = .Hyp3D_344 ∨ s = .Hyp5D_33343) ∧
     (∀ w2 : ℚ, 0 < w2 →
        ∀ s : Substrate, freeEnergy (0, w2, 0, 0, 0) s = 0 ↔
          s = .Hyp4D_3434 ∨ s = .Bethe24 ∨ s = .Hyp3D_344 ∨
          s = .Hyp3D_436 ∨ s = .Hyp5D_33343)) := by
  refine ⟨?_, ?_, ⟨?_, ?_⟩, ?_, ?_, ?_, ?_, ?_⟩
  · refine ⟨⟨cubic3DInt_injective, cubic3DInt_normSq⟩,
      ⟨octa3DInt_injective, octa3DInt_normSq⟩,
      ⟨orthoplex5DInt_injective, orthoplex5DInt_normSq⟩,
      ⟨hurwitz24Int_injective, hurwitz24Int_normSq⟩,
      cubic3DInt_welch_excess, octa3DInt_welch_excess,
      orthoplex5DInt_welch_excess, hurwitz24Int_welch_excess, ?_⟩
    rw [octa3DInt_welch_excess, cubic3DInt_welch_excess]
    norm_num
  · intro w1 w2 w3 w4 w5 hw1 hw2 hw3 hw4 hw5
    refine ⟨by simp [freeEnergy, defectsQ, hurwitz24Int_welch_excess], ?_⟩
    intro s hs
    cases s with
    | Hyp4D_3434 => exact absurd rfl hs
    | Z3_flat | D4_flat | Bethe24 | WD4_finite | W24_mod3 | Hyp3D_344 | Hyp3D_436 | Hyp5D_33343 =>
      simp only [freeEnergy, defectsQ, cubic3DInt_welch_excess, octa3DInt_welch_excess,
        orthoplex5DInt_welch_excess, hurwitz24Int_welch_excess]
      linarith
  · intro s hs
    cases s with
    | Hyp4D_3434 => exact absurd rfl hs
    | Z3_flat | D4_flat | Bethe24 | WD4_finite | W24_mod3 | Hyp3D_344 | Hyp3D_436 | Hyp5D_33343 =>
      simp only [paretoDominates, defectsQ, cubic3DInt_welch_excess, octa3DInt_welch_excess,
        orthoplex5DInt_welch_excess, hurwitz24Int_welch_excess]
      norm_num
  · intro s
    cases s <;>
      simp only [paretoDominates, defectsQ, cubic3DInt_welch_excess, octa3DInt_welch_excess,
        orthoplex5DInt_welch_excess, hurwitz24Int_welch_excess] <;>
      norm_num
  · intro w1 w4 w5 hw1 hw4 hw5 s
    cases s <;>
      simp only [freeEnergy, defectsQ, cubic3DInt_welch_excess, octa3DInt_welch_excess,
        orthoplex5DInt_welch_excess, hurwitz24Int_welch_excess,
        reduceCtorEq, or_false, or_true, iff_true, iff_false] <;>
      linarith
  · intro w1 w3 w4 hw1 hw3 hw4 s
    cases s <;>
      simp only [freeEnergy, defectsQ, cubic3DInt_welch_excess, octa3DInt_welch_excess,
        orthoplex5DInt_welch_excess, hurwitz24Int_welch_excess,
        reduceCtorEq, or_false, or_true, iff_true, iff_false] <;>
      linarith
  · intro w1 w2 w4 hw1 hw2 hw4 s
    cases s <;>
      simp only [freeEnergy, defectsQ, cubic3DInt_welch_excess, octa3DInt_welch_excess,
        orthoplex5DInt_welch_excess, hurwitz24Int_welch_excess,
        reduceCtorEq, or_false, or_true, iff_true, iff_false] <;>
      linarith
  · intro w1 w2 hw1 hw2 s
    cases s <;>
      simp only [freeEnergy, defectsQ, cubic3DInt_welch_excess, octa3DInt_welch_excess,
        orthoplex5DInt_welch_excess, hurwitz24Int_welch_excess,
        reduceCtorEq, or_false, or_true, iff_true, iff_false] <;>
      linarith
  · intro w2 hw2 s
    cases s <;>
      simp only [freeEnergy, defectsQ, cubic3DInt_welch_excess, octa3DInt_welch_excess,
        orthoplex5DInt_welch_excess, hurwitz24Int_welch_excess,
        reduceCtorEq, or_false, or_true, iff_true, iff_false] <;>
      linarith


/-! ## Section 4: Replicator Lyapunov Dynamics and Constrained Volume Dominance -/

/-- One discrete Boltzmann/fitness replicator step `p'_i = p_i W_i / ∑_j p_j W_j` over `ℚ`. -/
def replicatorStep {n : ℕ} (W p : Fin n → ℚ) : Fin n → ℚ :=
  fun i => p i * W i / (∑ j : Fin n, p j * W j)

/-- `t`-step iteration of the discrete replicator map. -/
def replicatorIter {n : ℕ} (W p : Fin n → ℚ) : ℕ → (Fin n → ℚ)
  | 0 => p
  | t + 1 => replicatorStep W (replicatorIter W p t)

private theorem replicatorStep_partition_pos {n : ℕ} (iStar : Fin n) (W p : Fin n → ℚ)
    (hWpos : ∀ i, 0 < W i) (hppos : ∀ i, 0 < p i) :
    0 < ∑ j : Fin n, p j * W j := by
  exact Finset.sum_pos (fun j _ => mul_pos (hppos j) (hWpos j)) ⟨iStar, Finset.mem_univ iStar⟩

private theorem replicatorIter_simplex {n : ℕ} (iStar : Fin n) (W p : Fin n → ℚ)
    (hWpos : ∀ i, 0 < W i) (hppos : ∀ i, 0 < p i) (hpsum : ∑ i : Fin n, p i = 1) :
    ∀ t : ℕ, (∑ i : Fin n, replicatorIter W p t i = 1) ∧ (∀ i : Fin n, 0 < replicatorIter W p t i) := by
  intro t
  induction t with
  | zero => exact ⟨hpsum, hppos⟩
  | succ m ih =>
    rcases ih with ⟨_, hqpos⟩
    have hZ : 0 < ∑ j : Fin n, replicatorIter W p m j * W j :=
      replicatorStep_partition_pos iStar W (replicatorIter W p m) hWpos hqpos
    constructor
    · unfold replicatorIter replicatorStep
      rw [← Finset.sum_div, div_self (ne_of_gt hZ)]
    · intro i
      unfold replicatorIter replicatorStep
      exact div_pos (mul_pos (hqpos i) (hWpos i)) hZ

private theorem replicatorStep_strict_lyapunov {n : ℕ} (iStar : Fin n) (W p : Fin n → ℚ)
    (hWpos : ∀ i, 0 < W i) (hWmax : ∀ j, j ≠ iStar → W j < W iStar)
    (hppos : ∀ i, 0 < p i) (hpsum : ∑ i : Fin n, p i = 1)
    (hother : ∃ j : Fin n, j ≠ iStar) :
    p iStar < replicatorStep W p iStar := by
  have hZpos : 0 < ∑ j : Fin n, p j * W j :=
    replicatorStep_partition_pos iStar W p hWpos hppos
  have hZlt : ∑ j : Fin n, p j * W j < W iStar := by
    have hle : ∀ j ∈ (Finset.univ : Finset (Fin n)), p j * W j ≤ p j * W iStar := by
      intro j _
      by_cases hji : j = iStar
      · subst hji; exact le_rfl
      · exact mul_le_mul_of_nonneg_left (le_of_lt (hWmax j hji)) (le_of_lt (hppos j))
    rcases hother with ⟨j0, hj0⟩
    have hex : ∃ j ∈ (Finset.univ : Finset (Fin n)), p j * W j < p j * W iStar :=
      ⟨j0, Finset.mem_univ j0, mul_lt_mul_of_pos_left (hWmax j0 hj0) (hppos j0)⟩
    have hlt := Finset.sum_lt_sum hle hex
    rw [← Finset.sum_mul, hpsum, one_mul] at hlt
    exact hlt
  unfold replicatorStep
  rw [lt_div_iff₀ hZpos]
  exact mul_lt_mul_of_pos_left hZlt (hppos iStar)

private theorem exists_ne_of_lt_one {n : ℕ} (iStar : Fin n) (p : Fin n → ℚ)
    (hpsum : ∑ i : Fin n, p i = 1) (hlt : p iStar < 1) :
    ∃ j : Fin n, j ≠ iStar := by
  by_contra hno
  have hall : ∀ j : Fin n, j = iStar := by
    intro j
    by_contra hne
    exact hno ⟨j, hne⟩
  have heq : ∑ i : Fin n, p i = p iStar := by
    rw [Finset.sum_eq_single iStar]
    · intro b _ hb; exact absurd (hall b) hb
    · intro hnot; exact absurd (Finset.mem_univ iStar) hnot
  linarith

private theorem replicatorIter_ratio {n : ℕ} (iStar : Fin n) (W p : Fin n → ℚ)
    (hWpos : ∀ i, 0 < W i) (hppos : ∀ i, 0 < p i) (hpsum : ∑ i : Fin n, p i = 1) :
    ∀ (t : ℕ) (j : Fin n),
      replicatorIter W p t j / replicatorIter W p t iStar = (p j / p iStar) * (W j / W iStar) ^ t := by
  intro t
  induction t with
  | zero =>
    intro j
    simp [replicatorIter]
  | succ m ih =>
    intro j
    have hsim := replicatorIter_simplex iStar W p hWpos hppos hpsum m
    have hZ : 0 < ∑ k : Fin n, replicatorIter W p m k * W k :=
      replicatorStep_partition_pos iStar W (replicatorIter W p m) hWpos hsim.2
    have hZne : (∑ k : Fin n, replicatorIter W p m k * W k) ≠ 0 := ne_of_gt hZ
    have hqne : replicatorIter W p m iStar ≠ 0 := ne_of_gt (hsim.2 iStar)
    have hWne : W iStar ≠ 0 := ne_of_gt (hWpos iStar)
    unfold replicatorIter replicatorStep
    rw [div_div_div_cancel_right₀ hZne]
    have hsplit : (replicatorIter W p m j * W j) / (replicatorIter W p m iStar * W iStar) =
        (replicatorIter W p m j / replicatorIter W p m iStar) * (W j / W iStar) := by
      field_simp [hqne, hWne]
    rw [hsplit, ih j, pow_succ]
    ring

private theorem replicatorIter_error_bound {n : ℕ} (iStar : Fin n) (W p : Fin n → ℚ) (r : ℚ)
    (hWpos : ∀ i, 0 < W i) (hppos : ∀ i, 0 < p i) (hpsum : ∑ i : Fin n, p i = 1)
    (hWr : ∀ j : Fin n, j ≠ iStar → W j ≤ r * W iStar) :
    ∀ t : ℕ, 1 - replicatorIter W p t iStar ≤ ((1 - p iStar) / p iStar) * r ^ t := by
  intro t
  have hsim := replicatorIter_simplex iStar W p hWpos hppos hpsum t
  have hqsum : ∑ i : Fin n, replicatorIter W p t i = 1 := hsim.1
  have hqpos : ∀ i : Fin n, 0 < replicatorIter W p t i := hsim.2
  have hq_sub : 1 - replicatorIter W p t iStar =
      ∑ j ∈ Finset.univ.erase iStar, replicatorIter W p t j := by
    have hsplit := Finset.add_sum_erase (Finset.univ : Finset (Fin n)) (replicatorIter W p t)
      (Finset.mem_univ iStar)
    linarith
  have hp_sub : 1 - p iStar = ∑ j ∈ Finset.univ.erase iStar, p j := by
    have hsplit := Finset.add_sum_erase (Finset.univ : Finset (Fin n)) p (Finset.mem_univ iStar)
    linarith
  have hq_le_one : replicatorIter W p t iStar ≤ 1 := by
    have hnn : 0 ≤ ∑ j ∈ Finset.univ.erase iStar, replicatorIter W p t j :=
      Finset.sum_nonneg fun j _ => le_of_lt (hqpos j)
    linarith
  have h1_le_div : 1 - replicatorIter W p t iStar ≤
      (1 - replicatorIter W p t iStar) / replicatorIter W p t iStar := by
    rw [le_div_iff₀ (hqpos iStar)]
    nlinarith [hqpos iStar]
  have hdiv_bound : (1 - replicatorIter W p t iStar) / replicatorIter W p t iStar ≤
      ((1 - p iStar) / p iStar) * r ^ t := by
    rw [hq_sub, hp_sub, Finset.sum_div, Finset.sum_div, Finset.sum_mul]
    refine Finset.sum_le_sum fun j hj => ?_
    have hjne : j ≠ iStar := Finset.ne_of_mem_erase hj
    rw [replicatorIter_ratio iStar W p hWpos hppos hpsum t j]
    have hWratio_le : W j / W iStar ≤ r := (div_le_iff₀ (hWpos iStar)).mpr (hWr j hjne)
    have hWratio_nn : 0 ≤ W j / W iStar := le_of_lt (div_pos (hWpos j) (hWpos iStar))
    have hpow_le : (W j / W iStar) ^ t ≤ r ^ t := pow_le_pow_left₀ hWratio_nn hWratio_le t
    have hpratio_nn : 0 ≤ p j / p iStar := le_of_lt (div_pos (hppos j) (hppos iStar))
    exact mul_le_mul_of_nonneg_left hpow_le hpratio_nn
  exact le_trans h1_le_div hdiv_bound

private theorem poly4_lt_pow18 (r : ℕ) (hr : 1 ≤ r) : (r + 1) ^ 4 < 18 ^ r := by
  induction r with
  | zero => omega
  | succ k ih =>
    cases k with
    | zero => norm_num
    | succ m =>
      have hm : 1 ≤ m + 1 := by omega
      have hih := ih hm
      have hstep : (m + 1 + 1 + 1) ^ 4 ≤ 16 * (m + 1 + 1) ^ 4 := by
        have hlin : m + 1 + 1 + 1 ≤ 2 * (m + 1 + 1) := by omega
        calc (m + 1 + 1 + 1) ^ 4 ≤ (2 * (m + 1 + 1)) ^ 4 := Nat.pow_le_pow_left hlin 4
          _ = 16 * (m + 1 + 1) ^ 4 := by ring
      calc (m + 1 + 1 + 1) ^ 4 ≤ 16 * (m + 1 + 1) ^ 4 := hstep
        _ ≤ 18 * (m + 1 + 1) ^ 4 := Nat.mul_le_mul_right _ (by omega)
        _ < 18 * 18 ^ (m + 1) := Nat.mul_lt_mul_of_pos_left hih (by omega)
        _ = 18 ^ (m + 1 + 1) := by ring

private theorem poly4_lt_cuspShell (r : ℕ) (hr : 1 ≤ r) : (r + 1) ^ 4 < Vibe.cuspShell r :=
  lt_of_lt_of_le (poly4_lt_pow18 r hr) (Vibe.thm_unconditional_cusp_shell_exp r)

private theorem ballShell_le_24_mul_pow19 (k : ℕ) : Vibe.ballShell (k + 1) ≤ 24 * 19 ^ k := by
  induction k with
  | zero =>
    change Vibe.ballShell 1 ≤ 24 * 19 ^ 0
    rw [Vibe.thm_foata_exact_initial_values.1.2.1]
    norm_num
  | succ m ih =>
    have hrate := (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 (m + 1) (by omega)).2
    have hstep : Vibe.ballShell (m + 1 + 1) ≤ 19 * Vibe.ballShell (m + 1) := by omega
    calc Vibe.ballShell (m + 1 + 1) ≤ 19 * Vibe.ballShell (m + 1) := hstep
      _ ≤ 19 * (24 * 19 ^ m) := Nat.mul_le_mul_left 19 ih
      _ = 24 * 19 ^ (m + 1) := by ring

private theorem two_pow_mul_19_le_23 (k : ℕ) : 2 ^ k * 19 ^ (5 * k) ≤ 23 ^ (5 * k) := by
  induction k with
  | zero => norm_num
  | succ m ih =>
    have hbase : 2 * 19 ^ 5 ≤ 23 ^ 5 := by norm_num
    calc 2 ^ (m + 1) * 19 ^ (5 * (m + 1))
        = (2 * 19 ^ 5) * (2 ^ m * 19 ^ (5 * m)) := by ring
      _ ≤ 23 ^ 5 * 23 ^ (5 * m) := Nat.mul_le_mul hbase ih
      _ = 23 ^ (5 * (m + 1)) := by ring

/-- Headline Theorem 4 (Static Finite-Catalog Replicator Lyapunov Takeover, Closed-Form Geometric
    Convergence, and `Vibe.CuspGrowth`-Bridged Constrained Volume Dominance with Bethe-Tree
    Negative Control):
    1. Static finite-catalog Boltzmann reweighting with zero substrate-to-substrate transitions:
       for ANY finite positive fitness landscape `(W, p)` on `Fin n` with unique strict maximum
       `W_{i*}`, strict initial positivity `∀ i, 0 < p i` (not merely `p iStar > 0`), and
       `∑ p_i = 1`:
       - Exact simplex conservation and strict positivity at every step `t : ℕ`.
       - Strict Lyapunov monotonicity `p_t(i*) < p_{t+1}(i*)` for all `t : ℕ` whenever `p_0(i*) < 1`.
       - Exact closed-form geometric takeover ratio
         `p_t(j) / p_t(i*) = (p_0(j) / p_0(i*)) (W_j / W_{i*})^t`.
       - Explicit geometric error bound `1 - p_t(i*) ≤ ((1 - p_0(i*)) / p_0(i*)) r^t` whenever
         `W_j ≤ r W_{i*}` for all `j ≠ i*`.
    2. Constrained volume dominance `(r + 1)^4 < 18^r` bridged directly via
       `Vibe.CuspGrowth.thm_unconditional_cusp_shell_exp` to `(r + 1)^4 < Vibe.cuspShell r` for all
       `r ≥ 1`.
    3. Unfiltered Bethe-tree negative control: asymptotic rate-level comparison `19^r < 23^r` for
       all `r ≥ 1` and `∀ M, ∃ r, M * 19^r < 23^r` (`λ_{3434} ≈ 18.2787 < 19 < 23`, whose exact
       shell-by-shell ratio through `r = 12` is audited in the companion TypeScript lab), plus
       direct `Vibe.CuspGrowth` discharge `Vibe.ballShell r < 24 * 23 ^ (r - 1)` (`r ≥ 2`) and
       `∀ M, ∃ r, 1 ≤ r ∧ M * Vibe.ballShell r < 24 * 23 ^ (r - 1)`, proving raw volume growth
       alone cannot select `{3,4,3,4}` without the local binding filter. -/
theorem thm_pes_replicator_lyapunov_and_constrained_volume_dominance :
    (∀ (n : ℕ) (iStar : Fin n) (W p : Fin n → ℚ),
      (∀ i, 0 < W i) → (∀ j, j ≠ iStar → W j < W iStar) →
      (∀ i, 0 < p i) → (∑ i : Fin n, p i = 1) →
      (∀ t : ℕ, (∑ i : Fin n, replicatorIter W p t i = 1) ∧
        (∀ i : Fin n, 0 < replicatorIter W p t i)) ∧
      (p iStar < 1 → ∀ t : ℕ, replicatorIter W p t iStar < replicatorIter W p (t + 1) iStar) ∧
      (∀ (t : ℕ) (j : Fin n),
        replicatorIter W p t j / replicatorIter W p t iStar = (p j / p iStar) * (W j / W iStar) ^ t) ∧
      (∀ r : ℚ, (∀ j : Fin n, j ≠ iStar → W j ≤ r * W iStar) →
        ∀ t : ℕ, 1 - replicatorIter W p t iStar ≤ ((1 - p iStar) / p iStar) * r ^ t)) ∧
    (∀ r : ℕ, 1 ≤ r → (r + 1) ^ 4 < 18 ^ r ∧ (r + 1) ^ 4 < Vibe.cuspShell r) ∧
    (∀ r : ℕ, 1 ≤ r → 19 ^ r < 23 ^ r) ∧
    (∀ M : ℕ, ∃ r : ℕ, M * 19 ^ r < 23 ^ r) ∧
    (∀ r : ℕ, 2 ≤ r → Vibe.ballShell r < 24 * 23 ^ (r - 1)) ∧
    (∀ M : ℕ, ∃ r : ℕ, 1 ≤ r ∧ M * Vibe.ballShell r < 24 * 23 ^ (r - 1)) := by
  refine ⟨?_, fun r hr => ⟨poly4_lt_pow18 r hr, poly4_lt_cuspShell r hr⟩, ?_, ?_, ?_, ?_⟩
  · intro n iStar W p hWpos hWmax hppos hpsum
    refine ⟨replicatorIter_simplex iStar W p hWpos hppos hpsum, ?_,
      replicatorIter_ratio iStar W p hWpos hppos hpsum, ?_⟩
    · intro hlt t
      have hother := exists_ne_of_lt_one iStar p hpsum hlt
      have hsim := replicatorIter_simplex iStar W p hWpos hppos hpsum t
      exact replicatorStep_strict_lyapunov iStar W (replicatorIter W p t)
        hWpos hWmax hsim.2 hsim.1 hother
    · intro r hWr
      exact replicatorIter_error_bound iStar W p r hWpos hppos hpsum hWr
  · intro r hr
    exact Nat.pow_lt_pow_left (by omega : 19 < 23) (by omega : r ≠ 0)
  · intro M
    refine ⟨5 * M, ?_⟩
    have hlt : M < 2 ^ M := Nat.lt_two_pow_self
    have hpow_pos : 0 < 19 ^ (5 * M) := Nat.pos_of_ne_zero (by positivity)
    exact lt_of_lt_of_le (Nat.mul_lt_mul_of_pos_right hlt hpow_pos) (two_pow_mul_19_le_23 M)
  · intro r hr
    cases r with
    | zero => omega
    | succ k =>
      have hk : k ≠ 0 := by omega
      have hle : Vibe.ballShell (k + 1) ≤ 24 * 19 ^ k := ballShell_le_24_mul_pow19 k
      have hlt : 19 ^ k < 23 ^ k := Nat.pow_lt_pow_left (by omega : 19 < 23) hk
      exact lt_of_le_of_lt hle (Nat.mul_lt_mul_of_pos_left hlt (by omega))
  · intro M
    refine ⟨5 * M + 1, by omega, ?_⟩
    have hle : Vibe.ballShell (5 * M + 1) ≤ 24 * 19 ^ (5 * M) := ballShell_le_24_mul_pow19 (5 * M)
    have hlt : M < 2 ^ M := Nat.lt_two_pow_self
    have hpow_pos : 0 < 19 ^ (5 * M) := Nat.pos_of_ne_zero (by positivity)
    have h1 : M * 19 ^ (5 * M) < 23 ^ (5 * M) :=
      lt_of_lt_of_le (Nat.mul_lt_mul_of_pos_right hlt hpow_pos) (two_pow_mul_19_le_23 M)
    calc M * Vibe.ballShell (5 * M + 1)
        ≤ M * (24 * 19 ^ (5 * M)) := Nat.mul_le_mul_left M hle
      _ = 24 * (M * 19 ^ (5 * M)) := by ring
      _ < 24 * 23 ^ (5 * M) := Nat.mul_lt_mul_of_pos_left h1 (by omega)

end PathwaysEvolutionAndSelection
end Vibe
