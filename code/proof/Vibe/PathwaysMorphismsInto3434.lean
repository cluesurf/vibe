import Vibe.CuspGrowth
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Data.Fin.VecNotation
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Fintype.Card
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Block
import Mathlib.Data.Matrix.Mul
import Mathlib.Data.Rat.Defs
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Geometric Pathways and Algebraic Morphisms Into `{3,4,3,4}`

Scope: Five exact algebraic and discrete-geometric characterizations of structural pathways and
morphisms entering the 4D right-angled ideal 24-cell honeycomb `{3,4,3,4}` and its Coxeter group
`W_24`.

Does not prove: Dynamical or cosmological mechanisms selecting one pathway over another, continuum
Riemannian curvature flow or hyperbolic PDE convergence, infinite-tower `p → ∞` profinite completion
topology, or empirical claims about physical spacetime or felt experience.

The five public headline theorems formalize:
1. **Negative-Curvature Switch and Discontinuous Jump (`thm_pm_negative_curvature_switch_discontinuous_jump`):**
   Along the 1-parameter `D_4`-symmetric regular 24-cell family `wallNormalQ lam a = (r_a, lam)` in
   Minkowski `ℝ^{4,1}` (`⟨n_a, n_a⟩ = 2 - λ²`, adjacent `⟨n_a, n_b⟩ = 1 - λ²`), the exact dihedral
   cosine `cosDihedral lam = -⟨n_a(λ), n_b(λ)⟩ / ⟨n_a(λ), n_a(λ)⟩ = (λ² - 1) / (2 - λ²)` locks
   flat `{3,4,3,3}` as the rescaled `λ → 0⁺` tangent-space limit (since `cellVertexQ 0 k = 0`,
   `120°`, `cos = -1/2`), rules out any regular honeycomb dihedral angle `2π/s` (`120°` at `s = 3`,
   `90°` at `s = 4`) along this 1-parameter family on the open interval `0 < λ < 1`
   (`-1/2 < cos θ(λ) < 0`), locks right-angled ideal `{3,4,3,4}` at `λ = 1` (`90°`, `cos = 0`,
   opposite pairing `-3`, all 24 vertices simultaneously hitting the Klein sphere `‖v‖² = 1` with
   strictly 6 incident walls and `r_a · v ≤ 1`), and splits `λ > 1` (ultra-ideal vertices
   `‖cellVertexQ lam k‖² = λ² > 1`) into three wall-intersection regimes: acute intersection for
   `1 < λ² < 3/2` (`0 < cosDihedral lam < 1`, `θ ∈ (0°, 90°)`), parallel adjacent walls at the
   algebraic threshold `λ² = 3/2` (`cosDihedral lam = 1`, `θ = 0°`), and ultraparallel adjacent
   walls for `3/2 < λ² < 2` (`1 < cosDihedral lam`). Paired with the 4D hypercube negative control
   whose facet normals `(±e_i, λ)` have self-norm `1 - λ²` and adjacent pairing `-λ² < 0` for all
   `λ > 0`, immediately ruling out `90°` right-angledness for `λ > 0` (not hyperbolic compactness,
   as compact `{4,3,3,5}` exists at `θ = 72°`, `λ ≈ 0.486 < 1/2`).
2. **Top-Down `E_10` and `L_{5,2}` Lattice Foldings (`thm_pm_topdown_e10_and_l52_lattice_foldings`):**
   Explicit even symmetric unimodular `10 × 10` Gram matrix `gramE10` (`E_8 ⊕ II_{1,1}`, `det = -1`,
   with certified positive-definite factorization `e8DoubledBasis * e8DoubledBasisᵀ = 4 • gramE8`,
   `det = 256`, and explicit block decomposition certifying signature `(9, 1)`) with integral
   involutive isometry `sigmaE10` (`σ² = I`, `σᵀ G σ = G`) splitting orthogonally into saturated
   `ℤ`-eigenlattices `+1` (`D_4 ⊕ ⟨-2⟩`, `det = -8`) and `-1` (`D_4 ⊕ A_1`, `det = +8`), plus two
   inequivalent primitive integral slicings of `gramL52 = D_4 ⊕ II_{1,1} ⊕ ⟨-2⟩` (`det = +8`) onto
   isometric copies of `D_4 ⊕ ⟨-2⟩` with certified `ℤ`-saturated orthogonal complements carrying
   distinct discriminants `-1` (`II_{1,1}`) and `-4` (`diag(-2, 2)`).
3. **Bethe-Quotient Commutation and Chebyshev Antipodal Escape (`thm_pm_bethe_quotient_and_chebyshev_antipodal_escape`):**
   Exact integer `5 × 5` Lorentz mirrors `R_a(x) = x - 2 ⟨n_a, x⟩ n_a` satisfying `R_a² = I`,
   `R_aᵀ η R_a = η`, `192` ordered (`96` unordered) right-angled commutators `(R_a R_b)² = I`,
   the integer shell-2 arithmetic identity `24 × 23 - 96 = 456` (with the exact 456-element shell-2
   bijection certified by `Vibe.CuspGrowth.thm_direct_o41_ball_shells_0_1_2`), and the exact
   inductive Chebyshev recurrence `t_{k+2} = 34 t_{k+1} - t_k` (`t_0 = 1, t_1 = 17`) proving
   `((R_{opp0} R_0)^k c_0)_4 = cheb17 k` is strictly increasing, hence `(R_{opp0} R_0)^k c_0 ≠ c_0`
   for every `k ≥ 1` (infinite antipodal order in `W_24`).
4. **Congruence Quotient Tower Unwrapping (`thm_pm_congruence_quotient_tower_unwrapping`):**
   Modulo `p = 3` and `p = 5`, all 24 involutions are non-trivial and pairwise distinct, all `192`
   ordered local 4-cycle commutators survive on all 5 standard basis vectors, and antipodal
   round-trips have exact full-matrix order `2` (`mod 3`) and `3` (`mod 5`) across all 5 basis
   vectors, contrasted with the completely trivial identity collapse at `p = 2`.
5. **Horosphere Shared-Wall Crossing Census (`thm_pm_horosphere_shared_wall_crossing_census`):**
   Universally across all 24 ideal cusp vertices `c_0`, every cusp meets strictly `6` walls, every wall
   meets strictly `6` cusps, the 24 cusps partition strictly as `1 (shared 6, dot 4) + 8 (shared 3, dot 2)
   + 6 (shared 1, dot 0) + 8 (shared 0, dot -2) + 1 (shared 0, dot -4)`, and `∑_c sharedWalls c_0 c = 36`.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero bare `import Mathlib`.
-/

set_option autoImplicit false

namespace Vibe
namespace PathwaysMorphismsInto3434

open Matrix

/-! ## Section 1: Negative-Curvature Switch and Discontinuous Jump (`λ ∈ [0, √2)`) -/

/-- Exact doubled integer coordinates of all 24 ideal cusp vertices of the 24-cell
    (`8` coordinate vertices `±2 e_i` and `16` half-integer vertices `(±1, ±1, ±1, ±1)`). -/
def cuspVert2 : Fin 24 → Vec4
  | ⟨0, _⟩  => ( 2,  0,  0,  0)
  | ⟨1, _⟩  => (-2,  0,  0,  0)
  | ⟨2, _⟩  => ( 0,  2,  0,  0)
  | ⟨3, _⟩  => ( 0, -2,  0,  0)
  | ⟨4, _⟩  => ( 0,  0,  2,  0)
  | ⟨5, _⟩  => ( 0,  0, -2,  0)
  | ⟨6, _⟩  => ( 0,  0,  0,  2)
  | ⟨7, _⟩  => ( 0,  0,  0, -2)
  | ⟨8, _⟩  => ( 1,  1,  1,  1)
  | ⟨9, _⟩  => ( 1,  1,  1, -1)
  | ⟨10, _⟩ => ( 1,  1, -1,  1)
  | ⟨11, _⟩ => ( 1,  1, -1, -1)
  | ⟨12, _⟩ => ( 1, -1,  1,  1)
  | ⟨13, _⟩ => ( 1, -1,  1, -1)
  | ⟨14, _⟩ => ( 1, -1, -1,  1)
  | ⟨15, _⟩ => ( 1, -1, -1, -1)
  | ⟨16, _⟩ => (-1,  1,  1,  1)
  | ⟨17, _⟩ => (-1,  1,  1, -1)
  | ⟨18, _⟩ => (-1,  1, -1,  1)
  | ⟨19, _⟩ => (-1,  1, -1, -1)
  | ⟨20, _⟩ => (-1, -1,  1,  1)
  | ⟨21, _⟩ => (-1, -1,  1, -1)
  | ⟨22, _⟩ => (-1, -1, -1,  1)
  | ⟨23, _⟩ => (-1, -1, -1, -1)
  | ⟨n + 24, h⟩ => absurd h (by omega)

/-- Exact Minkowski bilinear form on `ℚ^5` with signature `(+, +, +, +, -)`. -/
def mink41Q (u v : Fin 5 → ℚ) : ℚ :=
  u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3 - u 4 * v 4

/-- Exact 4D Euclidean inner product on `ℚ^4`. -/
def dot4Q (u v : Fin 4 → ℚ) : ℚ :=
  u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3

/-- Exact 4D squared Euclidean norm on `ℚ^4`. -/
def normSq4Q (v : Fin 4 → ℚ) : ℚ :=
  dot4Q v v

/-- `D_4` root `d4RootOf a` lifted to `ℚ^4`. -/
def d4RootQ (a : Fin 24) : Fin 4 → ℚ :=
  let r := d4RootOf a
  ![(r.1 : ℚ), (r.2.1 : ℚ), (r.2.2.1 : ℚ), (r.2.2.2 : ℚ)]

/-- Parameterized 24-cell wall normal `n_a(λ) = (r_a, λ) ∈ ℚ^5`. -/
def wallNormalQ (lam : ℚ) (a : Fin 24) : Fin 5 → ℚ :=
  let r := d4RootOf a
  ![(r.1 : ℚ), (r.2.1 : ℚ), (r.2.2.1 : ℚ), (r.2.2.2 : ℚ), lam]

/-- Parameterized 24-cell vertex `v_k(λ) = (λ / 2) · cuspVert2(k) ∈ ℚ^4`. -/
def cellVertexQ (lam : ℚ) (k : Fin 24) : Fin 4 → ℚ :=
  let v := cuspVert2 k
  ![lam * ((v.1 : ℚ) / 2), lam * ((v.2.1 : ℚ) / 2),
    lam * ((v.2.2.1 : ℚ) / 2), lam * ((v.2.2.2 : ℚ) / 2)]

/-- Interior dihedral cosine `cos θ(λ) = -⟨n_a(λ), n_b(λ)⟩ / ⟨n_a(λ), n_a(λ)⟩` for adjacent
    24-cell walls (`r_a · r_b = 1`). -/
def cosDihedral (lam : ℚ) : ℚ :=
  (lam ^ 2 - 1) / (2 - lam ^ 2)

/-- Negative control: the 8 facet unit normals `±e_i` of the 4D hypercube `[-1, 1]^4`. -/
def z4RootOf : Fin 8 → Vec4
  | ⟨0, _⟩ => ( 1,  0,  0,  0)
  | ⟨1, _⟩ => (-1,  0,  0,  0)
  | ⟨2, _⟩ => ( 0,  1,  0,  0)
  | ⟨3, _⟩ => ( 0, -1,  0,  0)
  | ⟨4, _⟩ => ( 0,  0,  1,  0)
  | ⟨5, _⟩ => ( 0,  0, -1,  0)
  | ⟨6, _⟩ => ( 0,  0,  0,  1)
  | ⟨7, _⟩ => ( 0,  0,  0, -1)
  | ⟨n + 8, h⟩ => absurd h (by omega)

/-- Parameterized 4D hypercube wall normal `(±e_i, λ) ∈ ℚ^5`. -/
def hypercubeNormalQ (lam : ℚ) (k : Fin 8) : Fin 5 → ℚ :=
  let r := z4RootOf k
  ![(r.1 : ℚ), (r.2.1 : ℚ), (r.2.2.1 : ℚ), (r.2.2.2 : ℚ), lam]

private theorem d4RootOf_dot_self (a : Fin 24) :
    dot4 (d4RootOf a) (d4RootOf a) = 2 := by
  revert a
  decide

private theorem mink41Q_wallNormalQ (lam : ℚ) (a b : Fin 24) :
    mink41Q (wallNormalQ lam a) (wallNormalQ lam b) =
      (dot4 (d4RootOf a) (d4RootOf b) : ℚ) - lam ^ 2 := by
  unfold mink41Q wallNormalQ dot4
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
    Int.cast_add, Int.cast_mul]
  ring

private theorem mink41Q_hypercubeNormalQ (lam : ℚ) (a b : Fin 8) :
    mink41Q (hypercubeNormalQ lam a) (hypercubeNormalQ lam b) =
      (dot4 (z4RootOf a) (z4RootOf b) : ℚ) - lam ^ 2 := by
  unfold mink41Q hypercubeNormalQ dot4
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
    Int.cast_add, Int.cast_mul]
  ring

private theorem cuspVert2_dot_self (k : Fin 24) :
    dot4 (cuspVert2 k) (cuspVert2 k) = 4 := by
  revert k
  decide

private theorem normSq4Q_cellVertexQ (lam : ℚ) (k : Fin 24) :
    normSq4Q (cellVertexQ lam k) = lam ^ 2 := by
  have h4 : (dot4 (cuspVert2 k) (cuspVert2 k) : ℚ) = 4 := by
    exact_mod_cast cuspVert2_dot_self k
  have hExpand : normSq4Q (cellVertexQ lam k) =
      (lam ^ 2 / 4) * (dot4 (cuspVert2 k) (cuspVert2 k) : ℚ) := by
    unfold normSq4Q dot4Q cellVertexQ dot4
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
      Int.cast_add, Int.cast_mul]
    ring
  rw [hExpand, h4]
  ring

private theorem dot4Q_d4RootQ_cellVertexQ_one (a k : Fin 24) :
    dot4Q (d4RootQ a) (cellVertexQ 1 k) = (dot4 (d4RootOf a) (cuspVert2 k) : ℚ) / 2 := by
  unfold dot4Q d4RootQ cellVertexQ dot4
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
    Int.cast_add, Int.cast_mul]
  ring

private theorem d4RootOf_dot_cuspVert2_le_two (a k : Fin 24) :
    dot4 (d4RootOf a) (cuspVert2 k) ≤ 2 := by
  revert a k
  decide

private theorem z4RootOf_dot_self (a : Fin 8) :
    dot4 (z4RootOf a) (z4RootOf a) = 1 := by
  revert a
  decide

private theorem cusp_wall_count_eq_six (k : Fin 24) :
    (Finset.univ.filter (fun a : Fin 24 => dot4 (d4RootOf a) (cuspVert2 k) = 2)).card = 6 := by
  revert k
  decide

/-- Headline Theorem 1 (Negative-Curvature Switch and Discontinuous Jump):
    Along the 1-parameter `D_4`-symmetric regular 24-cell family `wallNormalQ lam a = (r_a, lam)`
    (with Euclidean `{3,4,3,3}` arising as the rescaled `λ → 0⁺` tangent-space limit since
    `cellVertexQ 0 k = 0`):
    1. Every 24-cell wall normal `n_a(λ) = (r_a, λ)` has `⟨n_a, n_a⟩ = 2 - λ²` (spacelike iff `λ² < 2`).
    2. Adjacent walls (`adj24 a b = true`) have `⟨n_a(λ), n_b(λ)⟩ = 1 - λ²`, and for all `λ² < 2`
       the dihedral cosine matches the exact Minkowski ratio
       `cosDihedral λ = -⟨n_a(λ), n_b(λ)⟩ / ⟨n_a(λ), n_a(λ)⟩`.
    3. Dihedral cosine regimes along this 1-parameter family:
       - `cosDihedral 0 = -1/2` (`120°`, rescaled `λ → 0⁺` Euclidean `{3,4,3,3}` limit),
       - for all `0 < λ < 1`, `-1/2 < cosDihedral λ < 0` (ruling out any regular honeycomb dihedral
         angle `2π/s` with `120°` at `s = 3` or `90°` at `s = 4` on the open interval),
       - `cosDihedral 1 = 0` (`90°`, right-angled ideal `{3,4,3,4}`), with opposite-wall pairing `-3`,
       - for `λ > 1` (where vertices are ultra-ideal, `‖cellVertexQ λ k‖² = λ² > 1`), adjacent walls
         split into three exact regimes:
         * `1 < λ² < 3/2`: adjacent walls still intersect acutely (`0 < cosDihedral λ < 1`, `θ ∈ (0°, 90°)`),
         * `λ² = 3/2`: adjacent walls become parallel (`cosDihedral λ = 1`, `θ = 0°`, certified
           non-vacuously on the rational squared parameter `s = λ² < 2` by `(s - 1)/(2 - s) = 1 ↔ s = 3/2`),
         * `3/2 < λ² < 2`: adjacent walls become ultraparallel (`1 < cosDihedral λ`).
    4. Vertex boundary lock: `‖cellVertexQ λ k‖² = λ²` for all `λ, k` (hence ultra-ideal `> 1` for
       all `λ > 1`), and at `λ = 1` every vertex satisfies `r_a · v ≤ 1` for all 24 walls and touches
       strictly `6` walls (`r_a · v = 1`).
    5. Negative control (4D hypercube): facet normals `(±e_i, λ)` have self-norm `1 - λ²` and
       adjacent pairing `-λ²` (`0` at `λ = 0`, strictly `< 0` for all `λ > 0`), ruling out `90°`
       right-angledness immediately for `λ > 0` (not hyperbolic compactness, since compact `{4,3,3,5}`
       exists at `θ = 72°`, `λ ≈ 0.486 < 1/2`). -/
theorem thm_pm_negative_curvature_switch_discontinuous_jump :
    (∀ (lam : ℚ) (a : Fin 24),
      mink41Q (wallNormalQ lam a) (wallNormalQ lam a) = 2 - lam ^ 2 ∧
      (0 < mink41Q (wallNormalQ lam a) (wallNormalQ lam a) ↔ lam ^ 2 < 2)) ∧
    ((∀ (lam : ℚ) (a b : Fin 24), adj24 a b = true →
        mink41Q (wallNormalQ lam a) (wallNormalQ lam b) = 1 - lam ^ 2) ∧
     (∀ lam : ℚ, lam ^ 2 < 2 → ∀ a b : Fin 24, adj24 a b = true →
        cosDihedral lam =
          -mink41Q (wallNormalQ lam a) (wallNormalQ lam b) /
            mink41Q (wallNormalQ lam a) (wallNormalQ lam a))) ∧
    (cosDihedral 0 = -(1 / 2) ∧
     (∀ lam : ℚ, 0 < lam → lam < 1 → -(1 / 2) < cosDihedral lam ∧ cosDihedral lam < 0) ∧
     cosDihedral 1 = 0 ∧
     (∀ a b : Fin 24, dot4 (d4RootOf a) (d4RootOf b) = -2 →
       mink41Q (wallNormalQ 1 a) (wallNormalQ 1 b) = -3) ∧
     (∀ lam : ℚ, 1 < lam → lam ^ 2 < 3 / 2 → 0 < cosDihedral lam ∧ cosDihedral lam < 1) ∧
     (∀ lam : ℚ, lam ^ 2 = 3 / 2 → cosDihedral lam = 1) ∧
     (∀ s : ℚ, s < 2 → ((s - 1) / (2 - s) = 1 ↔ s = 3 / 2)) ∧
     (∀ lam : ℚ, 3 / 2 < lam ^ 2 → lam ^ 2 < 2 → 1 < cosDihedral lam)) ∧
    ((∀ (lam : ℚ) (k : Fin 24), normSq4Q (cellVertexQ lam k) = lam ^ 2) ∧
     (∀ lam : ℚ, 1 < lam → ∀ k : Fin 24, 1 < normSq4Q (cellVertexQ lam k)) ∧
     (∀ k : Fin 24,
       (Finset.univ.filter (fun a : Fin 24 => dot4Q (d4RootQ a) (cellVertexQ 1 k) = 1)).card = 6 ∧
       (∀ a : Fin 24, dot4Q (d4RootQ a) (cellVertexQ 1 k) ≤ 1))) ∧
    ((∀ (lam : ℚ) (a : Fin 8),
        mink41Q (hypercubeNormalQ lam a) (hypercubeNormalQ lam a) = 1 - lam ^ 2) ∧
     (∀ (lam : ℚ) (a b : Fin 8), dot4 (z4RootOf a) (z4RootOf b) = 0 →
        mink41Q (hypercubeNormalQ lam a) (hypercubeNormalQ lam b) = -lam ^ 2 ∧
        (lam = 0 → mink41Q (hypercubeNormalQ lam a) (hypercubeNormalQ lam b) = 0) ∧
        (0 < lam → mink41Q (hypercubeNormalQ lam a) (hypercubeNormalQ lam b) < 0))) := by
  refine ⟨?_, ⟨?_, ?_⟩, ?_, ?_, ⟨?_, ?_⟩⟩
  · intro lam a
    have hNorm : mink41Q (wallNormalQ lam a) (wallNormalQ lam a) = 2 - lam ^ 2 := by
      rw [mink41Q_wallNormalQ, d4RootOf_dot_self a]
      norm_num
    refine ⟨hNorm, ?_⟩
    rw [hNorm]
    constructor <;> intro h <;> linarith
  · intro lam a b hadj
    have hDot : dot4 (d4RootOf a) (d4RootOf b) = 1 := by
      simpa [adj24] using hadj
    rw [mink41Q_wallNormalQ, hDot]
    norm_num
  · intro lam hLt2 a b hadj
    have hDot : dot4 (d4RootOf a) (d4RootOf b) = 1 := by
      simpa [adj24] using hadj
    have hSelf : mink41Q (wallNormalQ lam a) (wallNormalQ lam a) = 2 - lam ^ 2 := by
      rw [mink41Q_wallNormalQ, d4RootOf_dot_self a]
      norm_num
    have hAdj : mink41Q (wallNormalQ lam a) (wallNormalQ lam b) = 1 - lam ^ 2 := by
      rw [mink41Q_wallNormalQ, hDot]
      norm_num
    have hDenNe : 2 - lam ^ 2 ≠ 0 := by linarith
    rw [hSelf, hAdj]
    unfold cosDihedral
    rw [div_eq_div_iff hDenNe hDenNe]
    ring
  · refine ⟨by norm_num [cosDihedral], ?_, by norm_num [cosDihedral], ?_, ?_, ?_, ?_, ?_⟩
    · intro lam hPos hLt1
      have hSqPos : 0 < lam ^ 2 := by nlinarith
      have hSqLt1 : lam ^ 2 < 1 := by nlinarith
      have hDenPos : 0 < 2 - lam ^ 2 := by linarith
      unfold cosDihedral
      constructor
      · rw [lt_div_iff₀ hDenPos]
        linarith
      · rw [div_lt_iff₀ hDenPos]
        linarith
    · intro a b hOpp
      rw [mink41Q_wallNormalQ, hOpp]
      norm_num
    · intro lam hGt1 hLt32
      have hSqGt1 : 1 < lam ^ 2 := by nlinarith
      have hDenPos : 0 < 2 - lam ^ 2 := by linarith
      unfold cosDihedral
      constructor
      · rw [lt_div_iff₀ hDenPos]
        linarith
      · rw [div_lt_iff₀ hDenPos]
        linarith
    · intro lam hEq
      unfold cosDihedral
      rw [hEq]
      norm_num
    · intro s hLt2
      have hDenNe : 2 - s ≠ 0 := by linarith
      rw [div_eq_iff hDenNe]
      constructor <;> intro h <;> linarith
    · intro lam hGt32 hLt2
      have hDenPos : 0 < 2 - lam ^ 2 := by linarith
      unfold cosDihedral
      rw [lt_div_iff₀ hDenPos]
      linarith
  · refine ⟨normSq4Q_cellVertexQ, ?_, ?_⟩
    · intro lam hGt1 k
      rw [normSq4Q_cellVertexQ]
      nlinarith
    · intro k
      constructor
      · have hFilt :
            Finset.univ.filter (fun a : Fin 24 => dot4Q (d4RootQ a) (cellVertexQ 1 k) = 1) =
            Finset.univ.filter (fun a : Fin 24 => dot4 (d4RootOf a) (cuspVert2 k) = 2) := by
          ext a
          simp only [Finset.mem_filter, Finset.mem_univ, true_and, dot4Q_d4RootQ_cellVertexQ_one]
          constructor
          · intro h
            have hq : (dot4 (d4RootOf a) (cuspVert2 k) : ℚ) = 2 := by linarith
            exact_mod_cast hq
          · intro h
            rw [h]
            norm_num
        rw [hFilt]
        exact cusp_wall_count_eq_six k
      · intro a
        rw [dot4Q_d4RootQ_cellVertexQ_one]
        have hLe : (dot4 (d4RootOf a) (cuspVert2 k) : ℚ) ≤ 2 := by
          exact_mod_cast d4RootOf_dot_cuspVert2_le_two a k
        linarith
  · intro lam a
    rw [mink41Q_hypercubeNormalQ, z4RootOf_dot_self a]
    norm_num
  · intro lam a b hOrtho
    have hVal : mink41Q (hypercubeNormalQ lam a) (hypercubeNormalQ lam b) = -lam ^ 2 := by
      rw [mink41Q_hypercubeNormalQ, hOrtho]
      norm_num
    refine ⟨hVal, ?_, ?_⟩
    · intro hZero
      rw [hVal, hZero]
      norm_num
    · intro hPos
      rw [hVal]
      nlinarith


/-! ## Section 2: Top-Down `E_10` and `L_{5,2}` Lattice Foldings -/

/-- Exact `4 × 4` Cartan/Gram matrix of the `D_4` root lattice (`det = 4`). -/
def gramD4 : Matrix (Fin 4) (Fin 4) ℤ :=
  !![ 2, -1,  0,  0;
     -1,  2, -1, -1;
      0, -1,  2,  0;
      0, -1,  0,  2]

/-- Exact `5 × 5` Gram matrix of `D_4 ⊕ ⟨-2⟩` (`det = -8`). -/
def gramD4Minus2 : Matrix (Fin 5) (Fin 5) ℤ :=
  !![ 2, -1,  0,  0,  0;
     -1,  2, -1, -1,  0;
      0, -1,  2,  0,  0;
      0, -1,  0,  2,  0;
      0,  0,  0,  0, -2]

/-- Exact `5 × 5` Gram matrix of `D_4 ⊕ A_1` (`det = +8`). -/
def gramD4Plus2 : Matrix (Fin 5) (Fin 5) ℤ :=
  !![ 2, -1,  0,  0,  0;
     -1,  2, -1, -1,  0;
      0, -1,  2,  0,  0;
      0, -1,  0,  2,  0;
      0,  0,  0,  0,  2]

/-- Hyperbolic plane `II_{1,1}` Gram matrix (`det = -1`). -/
def gramU : Matrix (Fin 2) (Fin 2) ℤ :=
  !![0, 1;
     1, 0]

/-- Exact `8 × 8` even unimodular `E_8` Gram matrix in the `D_4^{(1)}`-aligned basis
    `e_0..e_3` (`D_4^{(1)}`), `e_4..e_6 = (0,0,0,1 | e_j)`, `e_7 = (1/2)^8`. -/
def gramE8 : Matrix (Fin 8) (Fin 8) ℤ :=
  !![ 2, -1,  0,  0,  0,  0,  0,  0;
     -1,  2, -1, -1,  0,  0,  0,  0;
      0, -1,  2,  0, -1, -1, -1,  0;
      0, -1,  0,  2,  1,  1,  1,  1;
      0,  0, -1,  1,  2,  1,  1,  1;
      0,  0, -1,  1,  1,  2,  1,  1;
      0,  0, -1,  1,  1,  1,  2,  1;
      0,  0,  0,  1,  1,  1,  1,  2]

/-- Doubled `E_8` basis matrix `M_2 = 2 M` in `ℤ^{8 × 8}` (`M_2 M_2ᵀ = 4 · gramE8`, `det M_2 = 256`). -/
def e8DoubledBasis : Matrix (Fin 8) (Fin 8) ℤ :=
  !![ 2, -2,  0,  0,  0,  0,  0,  0;
      0,  2, -2,  0,  0,  0,  0,  0;
      0,  0,  2, -2,  0,  0,  0,  0;
      0,  0,  2,  2,  0,  0,  0,  0;
      0,  0,  0,  2,  2,  0,  0,  0;
      0,  0,  0,  2,  0,  2,  0,  0;
      0,  0,  0,  2,  0,  0,  2,  0;
      1,  1,  1,  1,  1,  1,  1,  1]

/-- Exact `10 × 10` Gram matrix of the hyperbolic Kac-Moody root lattice `E_10 = E_8 ⊕ II_{1,1}`. -/
def gramE10 : Matrix (Fin 10) (Fin 10) ℤ :=
  !![ 2, -1,  0,  0,  0,  0,  0,  0,  0,  0;
     -1,  2, -1, -1,  0,  0,  0,  0,  0,  0;
      0, -1,  2,  0, -1, -1, -1,  0,  0,  0;
      0, -1,  0,  2,  1,  1,  1,  1,  0,  0;
      0,  0, -1,  1,  2,  1,  1,  1,  0,  0;
      0,  0, -1,  1,  1,  2,  1,  1,  0,  0;
      0,  0, -1,  1,  1,  1,  2,  1,  0,  0;
      0,  0,  0,  1,  1,  1,  1,  2,  0,  0;
      0,  0,  0,  0,  0,  0,  0,  0,  0,  1;
      0,  0,  0,  0,  0,  0,  0,  0,  1,  0]

/-- Integral involutive lattice isometry `σ ∈ O(E_10; ℤ)` negating the second `ℝ^4` in `E_8`
    and acting as `e ↦ -f, f ↦ -e` on `II_{1,1}`. -/
def sigmaE10 : Matrix (Fin 10) (Fin 10) ℤ :=
  !![ 1,  0,  0,  0,  0,  0,  0,  1,  0,  0;
      0,  1,  0,  0,  0,  0,  0,  2,  0,  0;
      0,  0,  1,  0, -1, -1, -1,  1,  0,  0;
      0,  0,  0,  1,  1,  1,  1,  2,  0,  0;
      0,  0,  0,  0, -1,  0,  0,  0,  0,  0;
      0,  0,  0,  0,  0, -1,  0,  0,  0,  0;
      0,  0,  0,  0,  0,  0, -1,  0,  0,  0;
      0,  0,  0,  0,  0,  0,  0, -1,  0,  0;
      0,  0,  0,  0,  0,  0,  0,  0,  0, -1;
      0,  0,  0,  0,  0,  0,  0,  0, -1,  0]

/-- `+1` eigenlattice basis `B_+` of `sigmaE10` (`[e_0, e_1, e_2, e_3, e_8 - e_9]`, `D_4 ⊕ ⟨-2⟩`). -/
def basisE10Plus : Matrix (Fin 10) (Fin 5) ℤ :=
  !![ 1,  0,  0,  0,  0;
      0,  1,  0,  0,  0;
      0,  0,  1,  0,  0;
      0,  0,  0,  1,  0;
      0,  0,  0,  0,  0;
      0,  0,  0,  0,  0;
      0,  0,  0,  0,  0;
      0,  0,  0,  0,  0;
      0,  0,  0,  0,  1;
      0,  0,  0,  0, -1]

/-- `-1` eigenlattice basis `B_-` of `sigmaE10` (`D_4^{(2)} ⊕ ⟨e_8 + e_9⟩`, `D_4 ⊕ A_1`). -/
def basisE10Minus : Matrix (Fin 10) (Fin 5) ℤ :=
  !![ 0,  0,  1, -1,  0;
      0,  0,  2, -2,  0;
      0,  0,  3, -2,  0;
      0,  0,  0, -1,  0;
      1,  0,  1, -1,  0;
     -1,  1,  1, -1,  0;
      0, -1,  2,  0,  0;
      0,  0, -2,  2,  0;
      0,  0,  0,  0,  1;
      0,  0,  0,  0,  1]

/-- Exact `7 × 7` Gram matrix of `L_{5,2} = D_4 ⊕ II_{1,1} ⊕ ⟨-2⟩` (`det = +8`). -/
def gramL52 : Matrix (Fin 7) (Fin 7) ℤ :=
  !![ 2, -1,  0,  0,  0,  0,  0;
     -1,  2, -1, -1,  0,  0,  0;
      0, -1,  2,  0,  0,  0,  0;
      0, -1,  0,  2,  0,  0,  0;
      0,  0,  0,  0,  0,  1,  0;
      0,  0,  0,  0,  1,  0,  0;
      0,  0,  0,  0,  0,  0, -2]

/-- First integral slicing of `L_{5,2}`: `D_4 ⊕ ⟨e_T⟩` orthogonal to unimodular `II_{1,1}`. -/
def sliceL52Sub1 : Matrix (Fin 7) (Fin 5) ℤ :=
  !![ 1,  0,  0,  0,  0;
      0,  1,  0,  0,  0;
      0,  0,  1,  0,  0;
      0,  0,  0,  1,  0;
      0,  0,  0,  0,  0;
      0,  0,  0,  0,  0;
      0,  0,  0,  0,  1]

/-- Orthogonal complement `II_{1,1}` (`det = -1`) of the first slicing of `L_{5,2}`. -/
def sliceL52Comp1 : Matrix (Fin 7) (Fin 2) ℤ :=
  !![ 0,  0;
      0,  0;
      0,  0;
      0,  0;
      1,  0;
      0,  1;
      0,  0]

/-- Second integral slicing of `L_{5,2}`: `D_4 ⊕ ⟨e - f⟩` orthogonal to `⟨e_T⟩ ⊕ ⟨e + f⟩`. -/
def sliceL52Sub2 : Matrix (Fin 7) (Fin 5) ℤ :=
  !![ 1,  0,  0,  0,  0;
      0,  1,  0,  0,  0;
      0,  0,  1,  0,  0;
      0,  0,  0,  1,  0;
      0,  0,  0,  0,  1;
      0,  0,  0,  0, -1;
      0,  0,  0,  0,  0]

/-- Orthogonal complement `⟨e_T⟩ ⊕ ⟨e + f⟩` (`diag(-2, 2)`, `det = -4`) of the second slicing. -/
def sliceL52Comp2 : Matrix (Fin 7) (Fin 2) ℤ :=
  !![ 0,  0;
      0,  0;
      0,  0;
      0,  0;
      0,  1;
      0,  1;
      1,  0]

private theorem gramD4_det : gramD4.det = 4 := by
  decide

private theorem gramD4Minus2_det : gramD4Minus2.det = -8 := by
  let B : Matrix (Fin 1) (Fin 1) ℤ := !![-2]
  let e : Fin 4 ⊕ Fin 1 ≃ Fin 5 := finSumFinEquiv
  have hReindex : Matrix.reindex e e (Matrix.fromBlocks gramD4 0 0 B) = gramD4Minus2 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hDetB : B.det = -2 := by decide
  rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, gramD4_det, hDetB]
  norm_num

private theorem gramD4Plus2_det : gramD4Plus2.det = 8 := by
  let B : Matrix (Fin 1) (Fin 1) ℤ := !![2]
  let e : Fin 4 ⊕ Fin 1 ≃ Fin 5 := finSumFinEquiv
  have hReindex : Matrix.reindex e e (Matrix.fromBlocks gramD4 0 0 B) = gramD4Plus2 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hDetB : B.det = 2 := by decide
  rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, gramD4_det, hDetB]
  norm_num

private theorem e8DoubledBasis_det : e8DoubledBasis.det = 256 := by
  let M1 : Matrix (Fin 4) (Fin 4) ℤ :=
    !![ 2, -2,  0,  0;
        0,  2, -2,  0;
        0,  0,  2, -2;
        0,  0,  2,  2]
  let M21 : Matrix (Fin 4) (Fin 4) ℤ :=
    !![ 0,  0,  0,  2;
        0,  0,  0,  2;
        0,  0,  0,  2;
        1,  1,  1,  1]
  let M2 : Matrix (Fin 4) (Fin 4) ℤ :=
    !![ 2,  0,  0,  0;
        0,  2,  0,  0;
        0,  0,  2,  0;
        1,  1,  1,  1]
  let e : Fin 4 ⊕ Fin 4 ≃ Fin 8 := finSumFinEquiv
  have hReindex : Matrix.reindex e e (Matrix.fromBlocks M1 0 M21 M2) = e8DoubledBasis := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hDetM1 : M1.det = 32 := by decide
  have hDetM2 : M2.det = 8 := by decide
  rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, hDetM1, hDetM2]
  norm_num

private theorem e8DoubledBasis_mul_transpose :
    e8DoubledBasis * e8DoubledBasisᵀ = (4 : ℤ) • gramE8 := by
  decide

private theorem gramE8_det : gramE8.det = 1 := by
  have hDetEq := congrArg Matrix.det e8DoubledBasis_mul_transpose
  rw [Matrix.det_mul, Matrix.det_transpose, e8DoubledBasis_det, Matrix.det_smul, Fintype.card_fin] at hDetEq
  omega

private theorem gramE10_eq_fromBlocks :
    Matrix.reindex finSumFinEquiv finSumFinEquiv (Matrix.fromBlocks gramE8 0 0 gramU) = gramE10 := by
  ext i j; fin_cases i <;> fin_cases j <;> decide

private theorem gramE10_det : gramE10.det = -1 := by
  have hDetU : gramU.det = -1 := by decide
  rw [← gramE10_eq_fromBlocks, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, gramE8_det, hDetU]
  norm_num

private theorem gramL52_det : gramL52.det = 8 := by
  let U1 : Matrix (Fin 3) (Fin 3) ℤ :=
    !![ 0,  1,  0;
        1,  0,  0;
        0,  0, -2]
  let e : Fin 4 ⊕ Fin 3 ≃ Fin 7 := finSumFinEquiv
  have hReindex : Matrix.reindex e e (Matrix.fromBlocks gramD4 0 0 U1) = gramL52 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hDetU1 : U1.det = 2 := by decide
  rw [← hReindex, Matrix.det_reindex_self, Matrix.det_fromBlocks_zero₁₂, gramD4_det, hDetU1]
  norm_num

private theorem sigmaE10_plus_saturated (v : Fin 10 → ℤ) (hv : sigmaE10.mulVec v = v) :
    ∃ c : Fin 5 → ℤ, basisE10Plus.mulVec c = v := by
  have h4 : (sigmaE10.mulVec v) 4 = v 4 := congrFun hv 4
  have h5 : (sigmaE10.mulVec v) 5 = v 5 := congrFun hv 5
  have h6 : (sigmaE10.mulVec v) 6 = v 6 := congrFun hv 6
  have h7 : (sigmaE10.mulVec v) 7 = v 7 := congrFun hv 7
  have h9 : (sigmaE10.mulVec v) 9 = v 9 := congrFun hv 9
  simp [Matrix.mulVec, dotProduct, Fin.sum_univ_succ, sigmaE10] at h4 h5 h6 h7 h9
  refine ⟨![v 0, v 1, v 2, v 3, v 8], ?_⟩
  funext j
  fin_cases j <;>
    simp [Matrix.mulVec, dotProduct, Fin.sum_univ_five, basisE10Plus] <;>
    omega

private theorem sigmaE10_minus_saturated (v : Fin 10 → ℤ) (hv : sigmaE10.mulVec v = -v) :
    ∃ c : Fin 5 → ℤ, basisE10Minus.mulVec c = v := by
  have h0 : (sigmaE10.mulVec v) 0 = -v 0 := congrFun hv 0
  have h1 : (sigmaE10.mulVec v) 1 = -v 1 := congrFun hv 1
  have h2 : (sigmaE10.mulVec v) 2 = -v 2 := congrFun hv 2
  have h3 : (sigmaE10.mulVec v) 3 = -v 3 := congrFun hv 3
  have h8 : (sigmaE10.mulVec v) 8 = -v 8 := congrFun hv 8
  simp [Matrix.mulVec, dotProduct, Fin.sum_univ_succ, sigmaE10] at h0 h1 h2 h3 h8
  refine ⟨![v 4 - v 0, v 4 + v 5 - 2 * v 0, v 0 - v 3, -v 3, v 8], ?_⟩
  funext j
  fin_cases j <;>
    simp [Matrix.mulVec, dotProduct, Fin.sum_univ_five, basisE10Minus] <;>
    omega

private theorem sliceL52_comp1_saturated (v : Fin 7 → ℤ)
    (hv : sliceL52Sub1ᵀ.mulVec (gramL52.mulVec v) = 0) :
    ∃ c : Fin 2 → ℤ, sliceL52Comp1.mulVec c = v := by
  have h0 : (sliceL52Sub1ᵀ.mulVec (gramL52.mulVec v)) 0 = 0 := congrFun hv 0
  have h1 : (sliceL52Sub1ᵀ.mulVec (gramL52.mulVec v)) 1 = 0 := congrFun hv 1
  have h2 : (sliceL52Sub1ᵀ.mulVec (gramL52.mulVec v)) 2 = 0 := congrFun hv 2
  have h3 : (sliceL52Sub1ᵀ.mulVec (gramL52.mulVec v)) 3 = 0 := congrFun hv 3
  have h4 : (sliceL52Sub1ᵀ.mulVec (gramL52.mulVec v)) 4 = 0 := congrFun hv 4
  simp [Matrix.mulVec, dotProduct, Fin.sum_univ_succ, sliceL52Sub1, gramL52] at h0 h1 h2 h3 h4
  refine ⟨![v 4, v 5], ?_⟩
  funext j
  fin_cases j <;>
    simp [Matrix.mulVec, dotProduct, Fin.sum_univ_two, sliceL52Comp1] <;>
    omega

private theorem sliceL52_comp2_saturated (v : Fin 7 → ℤ)
    (hv : sliceL52Sub2ᵀ.mulVec (gramL52.mulVec v) = 0) :
    ∃ c : Fin 2 → ℤ, sliceL52Comp2.mulVec c = v := by
  have h0 : (sliceL52Sub2ᵀ.mulVec (gramL52.mulVec v)) 0 = 0 := congrFun hv 0
  have h1 : (sliceL52Sub2ᵀ.mulVec (gramL52.mulVec v)) 1 = 0 := congrFun hv 1
  have h2 : (sliceL52Sub2ᵀ.mulVec (gramL52.mulVec v)) 2 = 0 := congrFun hv 2
  have h3 : (sliceL52Sub2ᵀ.mulVec (gramL52.mulVec v)) 3 = 0 := congrFun hv 3
  have h4 : (sliceL52Sub2ᵀ.mulVec (gramL52.mulVec v)) 4 = 0 := congrFun hv 4
  simp [Matrix.mulVec, dotProduct, Fin.sum_univ_succ, sliceL52Sub2, gramL52] at h0 h1 h2 h3 h4
  refine ⟨![v 6, v 4], ?_⟩
  funext j
  fin_cases j <;>
    simp [Matrix.mulVec, dotProduct, Fin.sum_univ_two, sliceL52Comp2] <;>
    omega

/-- Headline Theorem 2 (Top-Down `E_10` and `L_{5,2}` Lattice Foldings):
    1. `gramE10` (`E_8 ⊕ II_{1,1}`) is symmetric, even, and unimodular (`det = -1`), with explicit
       positive-definite factorization `e8DoubledBasis * e8DoubledBasisᵀ = 4 • gramE8`
       (`det = 256`, `gramE8.det = 1`) and explicit block sum `gramE8 ⊕ gramU = gramE10`
       (`gramU.det = -1`), formally certifying signature `(9, 1)`.
    2. `sigmaE10` is an exact integral involutive isometry (`σ² = I`, `σᵀ G σ = G`).
    3. The `+1` and `-1` eigenbases `basisE10Plus`, `basisE10Minus` give an exact orthogonal
       splitting of `E_10` into `D_4 ⊕ ⟨-2⟩` (`det = -8`) and `D_4 ⊕ A_1` (`det = +8`), and both
       eigenbases are `ℤ`-saturated (every integral `+1` or `-1` eigenvector of `sigmaE10` is an
       exact integer linear combination of the respective basis columns).
    4. The `7 × 7` lattice `gramL52 = D_4 ⊕ II_{1,1} ⊕ ⟨-2⟩` (`det = +8`) admits two distinct
       primitive integral slicings (certified by explicit `ℤ` left inverses `P1`, `P2`) onto
       isometric copies of `D_4 ⊕ ⟨-2⟩`, with `ℤ`-saturated orthogonal complements carrying distinct
       discriminants `-1` (`II_{1,1}`) and `-4` (`diag(-2, 2)`). -/
theorem thm_pm_topdown_e10_and_l52_lattice_foldings :
    (gramE10ᵀ = gramE10 ∧
     (∀ i : Fin 10, Even (gramE10 i i)) ∧
     gramE10.det = -1 ∧
     e8DoubledBasis * e8DoubledBasisᵀ = (4 : ℤ) • gramE8 ∧
     e8DoubledBasis.det = 256 ∧
     gramE8.det = 1 ∧
     gramU.det = -1 ∧
     Matrix.reindex finSumFinEquiv finSumFinEquiv (Matrix.fromBlocks gramE8 0 0 gramU) = gramE10) ∧
    (sigmaE10 * sigmaE10 = 1 ∧ sigmaE10ᵀ * gramE10 * sigmaE10 = gramE10) ∧
    (sigmaE10 * basisE10Plus = basisE10Plus ∧
     sigmaE10 * basisE10Minus = -basisE10Minus ∧
     (∀ v : Fin 10 → ℤ, sigmaE10.mulVec v = v → ∃ c : Fin 5 → ℤ, basisE10Plus.mulVec c = v) ∧
     (∀ v : Fin 10 → ℤ, sigmaE10.mulVec v = -v → ∃ c : Fin 5 → ℤ, basisE10Minus.mulVec c = v) ∧
     basisE10Plusᵀ * gramE10 * basisE10Plus = gramD4Minus2 ∧
     basisE10Minusᵀ * gramE10 * basisE10Minus = gramD4Plus2 ∧
     basisE10Plusᵀ * gramE10 * basisE10Minus = 0 ∧
     gramD4Minus2.det = -8 ∧
     gramD4Plus2.det = 8) ∧
    (gramL52ᵀ = gramL52 ∧
     (∀ i : Fin 7, Even (gramL52 i i)) ∧
     gramL52.det = 8 ∧
     (sliceL52Sub1ᵀ * gramL52 * sliceL52Sub1 = gramD4Minus2 ∧
      sliceL52Sub1ᵀ * gramL52 * sliceL52Comp1 = 0 ∧
      sliceL52Comp1ᵀ * gramL52 * sliceL52Comp1 = gramU ∧
      (sliceL52Comp1ᵀ * gramL52 * sliceL52Comp1).det = -1 ∧
      (∀ v : Fin 7 → ℤ, sliceL52Sub1ᵀ.mulVec (gramL52.mulVec v) = 0 →
        ∃ c : Fin 2 → ℤ, sliceL52Comp1.mulVec c = v) ∧
      (∃ P1 : Matrix (Fin 5) (Fin 7) ℤ, P1 * sliceL52Sub1 = 1)) ∧
     (sliceL52Sub2ᵀ * gramL52 * sliceL52Sub2 = gramD4Minus2 ∧
      sliceL52Sub2ᵀ * gramL52 * sliceL52Comp2 = 0 ∧
      sliceL52Comp2ᵀ * gramL52 * sliceL52Comp2 = Matrix.diagonal ![-2, 2] ∧
      (sliceL52Comp2ᵀ * gramL52 * sliceL52Comp2).det = -4 ∧
      (sliceL52Comp2ᵀ * gramL52 * sliceL52Comp2).det ≠ -1 ∧
      (∀ v : Fin 7 → ℤ, sliceL52Sub2ᵀ.mulVec (gramL52.mulVec v) = 0 →
        ∃ c : Fin 2 → ℤ, sliceL52Comp2.mulVec c = v) ∧
      (∃ P2 : Matrix (Fin 5) (Fin 7) ℤ, P2 * sliceL52Sub2 = 1))) := by
  have hEvenE10 : ∀ i : Fin 10, Even (gramE10 i i) := by
    intro i
    fin_cases i <;> first | exact ⟨1, by decide⟩ | exact ⟨0, by decide⟩
  have hEvenL52 : ∀ i : Fin 7, Even (gramL52 i i) := by
    intro i
    fin_cases i <;> first | exact ⟨1, by decide⟩ | exact ⟨0, by decide⟩ | exact ⟨-1, by decide⟩
  have hPrim1 : ∃ P1 : Matrix (Fin 5) (Fin 7) ℤ, P1 * sliceL52Sub1 = 1 :=
    ⟨sliceL52Sub1ᵀ, by decide⟩
  have hPrim2 : ∃ P2 : Matrix (Fin 5) (Fin 7) ℤ, P2 * sliceL52Sub2 = 1 :=
    ⟨!![1, 0, 0, 0, 0, 0, 0;
        0, 1, 0, 0, 0, 0, 0;
        0, 0, 1, 0, 0, 0, 0;
        0, 0, 0, 1, 0, 0, 0;
        0, 0, 0, 0, 1, 0, 0], by decide⟩
  refine ⟨⟨by decide, hEvenE10, gramE10_det, e8DoubledBasis_mul_transpose,
      e8DoubledBasis_det, gramE8_det, by decide, gramE10_eq_fromBlocks⟩,
    ⟨by decide, by decide⟩,
    ⟨by decide, by decide, sigmaE10_plus_saturated, sigmaE10_minus_saturated,
      by decide, by decide, by decide, gramD4Minus2_det, gramD4Plus2_det⟩,
    ⟨by decide, hEvenL52, gramL52_det,
      ⟨by decide, by decide, by decide, by decide, sliceL52_comp1_saturated, hPrim1⟩,
      ⟨by decide, by decide, by decide, by decide, by decide, sliceL52_comp2_saturated, hPrim2⟩⟩⟩


/-! ## Section 3: Bethe-Quotient Commutation and Chebyshev Antipodal Escape -/

/-- Minkowski diagonal signature `(+, +, +, +, -)` on `Fin 5`. -/
def eta5 : Fin 5 → ℤ := ![1, 1, 1, 1, -1]

/-- Integer 5D wall normal `n_a = (r_a, 1) ∈ ℤ^5` at the right-angled switch `λ = 1`. -/
def nVec5 (a : Fin 24) : Fin 5 → ℤ :=
  let r := d4RootOf a
  ![r.1, r.2.1, r.2.2.1, r.2.2.2, 1]

/-- Exact integer `5 × 5` reflection matrix `R_a(x) = x - 2 ⟨n_a, x⟩ n_a` in `O(4,1; ℤ)`. -/
def mirror5Int (a : Fin 24) : Matrix (Fin 5) (Fin 5) ℤ :=
  fun i j => (if i = j then 1 else 0) - 2 * nVec5 a i * nVec5 a j * eta5 j

/-- Antipodal partner of facet `0` (`r_0 = (1, 1, 0, 0)`, `r_3 = (-1, -1, 0, 0)`). -/
def opp0 : Fin 24 := ⟨3, by decide⟩

/-- Base 24-cell center `c_0 = (0, 0, 0, 0, 1) ∈ ℤ^5`. -/
def c0Int : Fin 5 → ℤ := ![0, 0, 0, 0, 1]

/-- Exact Chebyshev time-coordinate sequence `t_0 = 1, t_1 = 17, t_{n+2} = 34 t_{n+1} - t_n`. -/
def cheb17 : ℕ → ℤ
  | 0 => 1
  | 1 => 17
  | n + 2 => 34 * cheb17 (n + 1) - cheb17 n

/-- Exact 2-component orbit recurrence `(s_k, t_k)` for `(R_{opp0} R_0)^k c_0 = (s_k r_0, t_k)`. -/
def antipodalPairSeq : ℕ → ℤ × ℤ
  | 0 => (0, 1)
  | n + 1 =>
    let p := antipodalPairSeq n
    (17 * p.1 - 12 * p.2, -24 * p.1 + 17 * p.2)

private theorem nVec5_norm (a : Fin 24) :
    (∑ k : Fin 5, nVec5 a k * nVec5 a k * eta5 k) = 1 := by
  revert a
  decide

private theorem nVec5_adj_ortho (a b : Fin 24) (h : adj24 a b = true) :
    (∑ k : Fin 5, nVec5 a k * nVec5 b k * eta5 k) = 0 := by
  revert a b h
  decide

private theorem mirror5Int_sq (a : Fin 24) : mirror5Int a * mirror5Int a = 1 := by
  ext i j
  simp only [Matrix.mul_apply, mirror5Int, Matrix.one_apply, sub_mul, mul_sub,
    Finset.sum_sub_distrib, ite_mul, one_mul, zero_mul, mul_ite, mul_one, mul_zero,
    Finset.sum_ite_eq, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
  have hSum :
      (∑ x : Fin 5, 2 * nVec5 a i * nVec5 a x * eta5 x * (2 * nVec5 a x * nVec5 a j * eta5 j)) =
        4 * nVec5 a i * nVec5 a j * eta5 j * (∑ x : Fin 5, nVec5 a x * nVec5 a x * eta5 x) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun x _ => ?_
    ring
  rw [hSum, nVec5_norm a]
  ring

private theorem mirror5Int_comm (a b : Fin 24) (h : adj24 a b = true) :
    mirror5Int a * mirror5Int b = mirror5Int b * mirror5Int a := by
  have hba : adj24 b a = true := by
    revert a b h
    decide
  ext i j
  simp only [Matrix.mul_apply, mirror5Int, sub_mul, mul_sub,
    Finset.sum_sub_distrib, ite_mul, one_mul, zero_mul, mul_ite, mul_one, mul_zero,
    Finset.sum_ite_eq, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
  have hAB :
      (∑ x : Fin 5, 2 * nVec5 a i * nVec5 a x * eta5 x * (2 * nVec5 b x * nVec5 b j * eta5 j)) =
        4 * nVec5 a i * nVec5 b j * eta5 j * (∑ x : Fin 5, nVec5 a x * nVec5 b x * eta5 x) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun x _ => ?_
    ring
  have hBA :
      (∑ x : Fin 5, 2 * nVec5 b i * nVec5 b x * eta5 x * (2 * nVec5 a x * nVec5 a j * eta5 j)) =
        4 * nVec5 b i * nVec5 a j * eta5 j * (∑ x : Fin 5, nVec5 b x * nVec5 a x * eta5 x) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun x _ => ?_
    ring
  rw [hAB, hBA, nVec5_adj_ortho a b h, nVec5_adj_ortho b a hba]
  ring

private theorem mirror5Int_adj_prod_sq (a b : Fin 24) (h : adj24 a b = true) :
    (mirror5Int a * mirror5Int b) ^ 2 = 1 := by
  rw [sq]
  calc mirror5Int a * mirror5Int b * (mirror5Int a * mirror5Int b)
      = mirror5Int a * (mirror5Int b * mirror5Int a) * mirror5Int b := by
          simp only [Matrix.mul_assoc]
    _ = mirror5Int a * (mirror5Int a * mirror5Int b) * mirror5Int b := by
          rw [← mirror5Int_comm a b h]
    _ = (mirror5Int a * mirror5Int a) * (mirror5Int b * mirror5Int b) := by
          simp only [Matrix.mul_assoc]
    _ = 1 := by
          rw [mirror5Int_sq a, mirror5Int_sq b, Matrix.one_mul]

private theorem antipodalStep_mat :
    mirror5Int opp0 * mirror5Int ⟨0, by decide⟩ =
      !![  9,   8, 0, 0, -12;
           8,   9, 0, 0, -12;
           0,   0, 1, 0,   0;
           0,   0, 0, 1,   0;
         -12, -12, 0, 0,  17] := by
  decide

private theorem antipodalStep_mulVec (s t : ℤ) :
    (mirror5Int opp0 * mirror5Int ⟨0, by decide⟩).mulVec ![s, s, 0, 0, t] =
      ![17 * s - 12 * t, 17 * s - 12 * t, 0, 0, -24 * s + 17 * t] := by
  rw [antipodalStep_mat]
  funext i
  fin_cases i <;>
    simp [Matrix.mulVec, dotProduct, Fin.sum_univ_five] <;>
    ring

private theorem antipodal_pow_mulVec (k : ℕ) :
    ((mirror5Int opp0 * mirror5Int ⟨0, by decide⟩) ^ k).mulVec c0Int =
      ![(antipodalPairSeq k).1, (antipodalPairSeq k).1, 0, 0, (antipodalPairSeq k).2] := by
  induction k with
  | zero =>
    rw [pow_zero, Matrix.one_mulVec]
    rfl
  | succ n ih =>
    rw [pow_succ', ← Matrix.mulVec_mulVec, ih]
    exact antipodalStep_mulVec (antipodalPairSeq n).1 (antipodalPairSeq n).2

private theorem antipodalPairSeq_snd_eq_cheb17_pair (k : ℕ) :
    (antipodalPairSeq k).2 = cheb17 k ∧ (antipodalPairSeq (k + 1)).2 = cheb17 (k + 1) := by
  induction k with
  | zero =>
    constructor <;> decide
  | succ n ih =>
    refine ⟨ih.2, ?_⟩
    have hRec : (antipodalPairSeq (n + 2)).2 =
        34 * (antipodalPairSeq (n + 1)).2 - (antipodalPairSeq n).2 := by
      simp only [antipodalPairSeq]
      ring
    rw [hRec, ih.2, ih.1]
    rfl

private theorem cheb17_strict_mono (k : ℕ) :
    1 ≤ cheb17 k ∧ cheb17 k < cheb17 (k + 1) := by
  induction k with
  | zero =>
    decide
  | succ n ih =>
    refine ⟨by omega, ?_⟩
    change cheb17 (n + 1) < 34 * cheb17 (n + 1) - cheb17 n
    omega

private theorem cheb17_gt_one_of_pos (k : ℕ) (hk : 1 ≤ k) : 1 < cheb17 k := by
  induction k with
  | zero => omega
  | succ n ih =>
    cases n with
    | zero => decide
    | succ m =>
      have h1 := ih (by omega)
      have h2 := (cheb17_strict_mono (m + 1)).2
      omega

private theorem mirror5Int_lorentz (a : Fin 24) :
    (mirror5Int a)ᵀ * Matrix.diagonal eta5 * mirror5Int a = Matrix.diagonal eta5 := by
  have hSym : (mirror5Int a)ᵀ * Matrix.diagonal eta5 = Matrix.diagonal eta5 * mirror5Int a := by
    ext i j
    simp only [Matrix.mul_diagonal, Matrix.diagonal_mul, Matrix.transpose_apply, mirror5Int]
    by_cases hij : i = j
    · subst hij
      simp only [↓reduceIte]
      ring
    · have hji : j ≠ i := Ne.symm hij
      simp only [hij, hji, ↓reduceIte]
      ring
  calc (mirror5Int a)ᵀ * Matrix.diagonal eta5 * mirror5Int a
      = Matrix.diagonal eta5 * mirror5Int a * mirror5Int a := by rw [hSym]
    _ = Matrix.diagonal eta5 * (mirror5Int a * mirror5Int a) := by rw [Matrix.mul_assoc]
    _ = Matrix.diagonal eta5 := by rw [mirror5Int_sq a, Matrix.mul_one]

/-- Headline Theorem 3 (Bethe-Quotient Commutation and Chebyshev Antipodal Escape):
    1. All 24 integer `5 × 5` mirrors `mirror5Int a` satisfy `R_a² = I` and Lorentz form
       preservation `R_aᵀ * diag(eta5) * R_a = diag(eta5)`, and every adjacent pair
       (`adj24 a b = true`) satisfies `(R_a R_b)² = I`.
    2. Exact adjacency census: `192` ordered (`96` unordered) adjacent facet pairs and the integer
       arithmetic identity `24 × 23 - 96 = 456` (while `Vibe.CuspGrowth.thm_direct_o41_ball_shells_0_1_2`
       certifies the exact 456-element shell-2 bijection).
    3. Exact Chebyshev antipodal escape: `r_0 · r_{opp0} = -2`, every iterate `(R_{opp0} R_0)^k c_0`
       matches the exact 2-component recurrence `(s_k r_0, t_k)` with `t_k = cheb17 k`, `cheb17` is
       strictly increasing (`1 ≤ cheb17 k < cheb17 (k + 1)`), and consequently
       `(R_{opp0} R_0)^k c_0 ≠ c_0` for every `k ≥ 1` (infinite order in `W_24`). -/
theorem thm_pm_bethe_quotient_and_chebyshev_antipodal_escape :
    ((∀ a : Fin 24, mirror5Int a * mirror5Int a = 1) ∧
     (∀ a : Fin 24, (mirror5Int a)ᵀ * Matrix.diagonal eta5 * mirror5Int a = Matrix.diagonal eta5) ∧
     (∀ a b : Fin 24, adj24 a b = true → (mirror5Int a * mirror5Int b) ^ 2 = 1)) ∧
    ((Finset.univ.filter (fun p : Fin 24 × Fin 24 => adj24 p.1 p.2 = true)).card = 192 ∧
     (Finset.univ.filter (fun p : Fin 24 × Fin 24 => p.1.val < p.2.val ∧ adj24 p.1 p.2 = true)).card = 96 ∧
     24 * 23 - 96 = 456) ∧
    (dot4 (d4RootOf ⟨0, by decide⟩) (d4RootOf opp0) = -2 ∧
     (∀ k : ℕ, ((mirror5Int opp0 * mirror5Int ⟨0, by decide⟩) ^ k).mulVec c0Int =
       ![(antipodalPairSeq k).1, (antipodalPairSeq k).1, 0, 0, (antipodalPairSeq k).2]) ∧
     (∀ k : ℕ, (antipodalPairSeq k).2 = cheb17 k) ∧
     (∀ k : ℕ, ((mirror5Int opp0 * mirror5Int ⟨0, by decide⟩) ^ k).mulVec c0Int 4 = cheb17 k) ∧
     (∀ k : ℕ, 1 ≤ cheb17 k ∧ cheb17 k < cheb17 (k + 1)) ∧
     (∀ k : ℕ, 1 ≤ k → ((mirror5Int opp0 * mirror5Int ⟨0, by decide⟩) ^ k).mulVec c0Int ≠ c0Int)) := by
  have hTime : ∀ k : ℕ,
      ((mirror5Int opp0 * mirror5Int ⟨0, by decide⟩) ^ k).mulVec c0Int 4 = cheb17 k := by
    intro k
    rw [antipodal_pow_mulVec k]
    exact (antipodalPairSeq_snd_eq_cheb17_pair k).1
  have hOrderedAdj :
      (Finset.univ.filter (fun p : Fin 24 × Fin 24 => adj24 p.1 p.2 = true)).card = 192 := by
    rw [Finset.card_filter, Fintype.sum_prod_type]
    decide
  have hUnorderedAdj :
      (Finset.univ.filter (fun p : Fin 24 × Fin 24 => p.1.val < p.2.val ∧ adj24 p.1 p.2 = true)).card = 96 := by
    rw [Finset.card_filter, Fintype.sum_prod_type]
    decide
  refine ⟨⟨mirror5Int_sq, mirror5Int_lorentz, mirror5Int_adj_prod_sq⟩, ⟨hOrderedAdj, hUnorderedAdj, by decide⟩,
    ⟨by decide, antipodal_pow_mulVec, fun k => (antipodalPairSeq_snd_eq_cheb17_pair k).1,
     hTime, cheb17_strict_mono, ?_⟩⟩
  intro k hk hEq
  have h4 : ((mirror5Int opp0 * mirror5Int ⟨0, by decide⟩) ^ k).mulVec c0Int 4 = c0Int 4 :=
    congrFun hEq 4
  rw [hTime k] at h4
  have hGt := cheb17_gt_one_of_pos k hk
  have hc0 : c0Int 4 = 1 := rfl
  omega


/-! ## Section 4: Congruence Quotient Tower Unwrapping (`p = 3, 5` vs Trivial `p = 2`) -/

/-- Exact residue-class mirror `R_a (mod p)` acting coordinatewise on `Fin 5 → ℤ`. -/
def mirror5Mod (p : ℤ) (a : Fin 24) (v : Fin 5 → ℤ) : Fin 5 → ℤ :=
  let n := nVec5 a
  let ip := n 0 * v 0 + n 1 * v 1 + n 2 * v 2 + n 3 * v 3 - n 4 * v 4
  fun i => (v i - 2 * ip * n i) % p

/-- One antipodal round-trip `R_{opp0} ∘ R_0 (mod p)`. -/
def antipodalStepMod (p : ℤ) (v : Fin 5 → ℤ) : Fin 5 → ℤ :=
  mirror5Mod p opp0 (mirror5Mod p ⟨0, by decide⟩ v)

/-- Standard basis vector `e_k` in `ℤ^5`. -/
def stdBasis5 (k : Fin 5) : Fin 5 → ℤ :=
  fun i => if i = k then 1 else 0

private theorem mirror5Mod_mod2_trivial (a : Fin 24) (v : Fin 5 → ℤ) (i : Fin 5) :
    mirror5Mod 2 a v i = v i % 2 := by
  unfold mirror5Mod
  have hAssoc : ∀ x y z : ℤ, x - 2 * y * z = x - 2 * (y * z) := fun x y z => by ring
  rw [hAssoc]
  omega

/-- Headline Theorem 4 (Congruence Quotient Tower Unwrapping):
    1. At `p = 3`: all 24 involutions are non-trivial and pairwise distinct on the 5 standard basis
       vectors, all `192` ordered local 4-cycle commutators survive on all 5 basis vectors, and
       antipodal iteration has exact full-matrix order `2` across all 5 standard basis vectors
       (`iter 1 ≠ id`, `iter 2 = id` on every `stdBasis5 k`).
    2. At `p = 5`: all 24 involutions are non-trivial and pairwise distinct on the 5 standard basis
       vectors, all `192` ordered local 4-cycle commutators survive on all 5 basis vectors, and
       antipodal iteration has exact full-matrix order `3` across all 5 standard basis vectors
       (`iter 1 ≠ id`, `iter 2 ≠ id`, `iter 3 = id` on every `stdBasis5 k`).
    3. Negative control at `p = 2`: every mirror `mirror5Mod 2 a` collapses identically to
       `v ↦ (v % 2)` on all vectors `v : Fin 5 → ℤ`. -/
theorem thm_pm_congruence_quotient_tower_unwrapping :
    ((∀ (a : Fin 24) (k i : Fin 5),
        mirror5Mod 3 a (mirror5Mod 3 a (stdBasis5 k)) i = stdBasis5 k i) ∧
     (∀ a : Fin 24, ∃ k : Fin 5, mirror5Mod 3 a (stdBasis5 k) ≠ stdBasis5 k) ∧
     (∀ a b : Fin 24, a ≠ b →
        ∃ k : Fin 5, mirror5Mod 3 a (stdBasis5 k) ≠ mirror5Mod 3 b (stdBasis5 k)) ∧
     (∀ (a b : Fin 24), adj24 a b = true → ∀ (k i : Fin 5),
        mirror5Mod 3 a (mirror5Mod 3 b (stdBasis5 k)) i =
          mirror5Mod 3 b (mirror5Mod 3 a (stdBasis5 k)) i) ∧
     (∃ k : Fin 5, antipodalStepMod 3 (stdBasis5 k) ≠ stdBasis5 k) ∧
     (∀ k i : Fin 5, (antipodalStepMod 3)^[2] (stdBasis5 k) i = stdBasis5 k i)) ∧
    ((∀ (a : Fin 24) (k i : Fin 5),
        mirror5Mod 5 a (mirror5Mod 5 a (stdBasis5 k)) i = stdBasis5 k i) ∧
     (∀ a : Fin 24, ∃ k : Fin 5, mirror5Mod 5 a (stdBasis5 k) ≠ stdBasis5 k) ∧
     (∀ a b : Fin 24, a ≠ b →
        ∃ k : Fin 5, mirror5Mod 5 a (stdBasis5 k) ≠ mirror5Mod 5 b (stdBasis5 k)) ∧
     (∀ (a b : Fin 24), adj24 a b = true → ∀ (k i : Fin 5),
        mirror5Mod 5 a (mirror5Mod 5 b (stdBasis5 k)) i =
          mirror5Mod 5 b (mirror5Mod 5 a (stdBasis5 k)) i) ∧
     (∃ k : Fin 5, antipodalStepMod 5 (stdBasis5 k) ≠ stdBasis5 k) ∧
     (∃ k : Fin 5, (antipodalStepMod 5)^[2] (stdBasis5 k) ≠ stdBasis5 k) ∧
     (∀ k i : Fin 5, (antipodalStepMod 5)^[3] (stdBasis5 k) i = stdBasis5 k i)) ∧
    (∀ (a : Fin 24) (v : Fin 5 → ℤ) (i : Fin 5), mirror5Mod 2 a v i = v i % 2) := by
  refine ⟨⟨by decide, ?_, ?_, by decide, ?_, by decide⟩,
    ⟨by decide, ?_, ?_, by decide, ?_, ?_, by decide⟩,
    mirror5Mod_mod2_trivial⟩
  · intro a
    refine ⟨4, fun h => ?_⟩
    have h4 : mirror5Mod 3 a (stdBasis5 4) 4 = stdBasis5 4 4 := congrFun h 4
    revert a h4
    decide
  · intro a b hne
    refine ⟨4, fun h => ?_⟩
    have hall : ∀ i : Fin 5, mirror5Mod 3 a (stdBasis5 4) i = mirror5Mod 3 b (stdBasis5 4) i :=
      fun i => congrFun h i
    revert a b hne hall
    decide
  · refine ⟨4, fun h => ?_⟩
    have h4 : antipodalStepMod 3 (stdBasis5 4) 4 = stdBasis5 4 4 := congrFun h 4
    exact absurd h4 (by decide)
  · intro a
    refine ⟨4, fun h => ?_⟩
    have h4 : mirror5Mod 5 a (stdBasis5 4) 4 = stdBasis5 4 4 := congrFun h 4
    revert a h4
    decide
  · intro a b hne
    refine ⟨4, fun h => ?_⟩
    have hall : ∀ i : Fin 5, mirror5Mod 5 a (stdBasis5 4) i = mirror5Mod 5 b (stdBasis5 4) i :=
      fun i => congrFun h i
    revert a b hne hall
    decide
  · refine ⟨4, fun h => ?_⟩
    have h4 : antipodalStepMod 5 (stdBasis5 4) 4 = stdBasis5 4 4 := congrFun h 4
    exact absurd h4 (by decide)
  · refine ⟨4, fun h => ?_⟩
    have h4 : (antipodalStepMod 5)^[2] (stdBasis5 4) 4 = stdBasis5 4 4 := congrFun h 4
    exact absurd h4 (by decide)


/-! ## Section 5: Horosphere Shared-Wall Crossing Census -/

/-- Exact wall-cusp incidence: wall `a` touches ideal cusp `c` iff `r_a · cuspVert2(c) = 2`. -/
def wallTouchesCusp (a c : Fin 24) : Bool :=
  decide (dot4 (d4RootOf a) (cuspVert2 c) = 2)

/-- Exact count of husk walls simultaneously touching ideal cusps `c1` and `c2`. -/
def sharedWalls (c1 c2 : Fin 24) : Nat :=
  (Finset.univ.filter (fun a : Fin 24 => wallTouchesCusp a c1 && wallTouchesCusp a c2)).card

private theorem cuspVert2_injective (c1 c2 : Fin 24) (h : cuspVert2 c1 = cuspVert2 c2) :
    c1 = c2 := by
  revert c1 c2 h
  decide

private theorem wall_touches_six_cusps (a : Fin 24) :
    (Finset.univ.filter (fun c : Fin 24 => wallTouchesCusp a c)).card = 6 := by
  revert a
  decide

private theorem sharedWalls_census_for_all (c0 : Fin 24) :
    sharedWalls c0 c0 = 6 ∧
    (Finset.univ.filter (fun c : Fin 24 =>
      dot4 (cuspVert2 c0) (cuspVert2 c) = 4 ∧ sharedWalls c0 c = 6)).card = 1 ∧
    (Finset.univ.filter (fun c : Fin 24 =>
      dot4 (cuspVert2 c0) (cuspVert2 c) = 2 ∧ sharedWalls c0 c = 3)).card = 8 ∧
    (Finset.univ.filter (fun c : Fin 24 =>
      dot4 (cuspVert2 c0) (cuspVert2 c) = 0 ∧ sharedWalls c0 c = 1)).card = 6 ∧
    (Finset.univ.filter (fun c : Fin 24 =>
      dot4 (cuspVert2 c0) (cuspVert2 c) = -2 ∧ sharedWalls c0 c = 0)).card = 8 ∧
    (Finset.univ.filter (fun c : Fin 24 =>
      dot4 (cuspVert2 c0) (cuspVert2 c) = -4 ∧ sharedWalls c0 c = 0)).card = 1 ∧
    (∑ c : Fin 24, sharedWalls c0 c) = 36 := by
  revert c0
  decide

/-- Headline Theorem 5 (Horosphere Shared-Wall Crossing Census):
    1. All 24 doubled ideal cusp vertices `cuspVert2` are pairwise distinct with squared norm `4`.
    2. Every husk wall touches strictly `6` ideal cusps.
    3. Universally for every reference horosphere `c_0 : Fin 24`:
       - `sharedWalls c_0 c_0 = 6`,
       - the 24 cusps partition strictly into `1` self (`dot = 4, shared = 6`), `8` nearest
         (`dot = 2, shared = 3`), `6` orthogonal (`dot = 0, shared = 1`), `8` obtuse
         (`dot = -2, shared = 0`), and `1` antipodal (`dot = -4, shared = 0`),
       - exact double-counting incidence sum `∑ c, sharedWalls c_0 c = 36`. -/
theorem thm_pm_horosphere_shared_wall_crossing_census :
    ((∀ c1 c2 : Fin 24, cuspVert2 c1 = cuspVert2 c2 → c1 = c2) ∧
     (∀ c : Fin 24, dot4 (cuspVert2 c) (cuspVert2 c) = 4)) ∧
    (∀ a : Fin 24, (Finset.univ.filter (fun c : Fin 24 => wallTouchesCusp a c)).card = 6) ∧
    (∀ c0 : Fin 24,
      sharedWalls c0 c0 = 6 ∧
      (Finset.univ.filter (fun c : Fin 24 =>
        dot4 (cuspVert2 c0) (cuspVert2 c) = 4 ∧ sharedWalls c0 c = 6)).card = 1 ∧
      (Finset.univ.filter (fun c : Fin 24 =>
        dot4 (cuspVert2 c0) (cuspVert2 c) = 2 ∧ sharedWalls c0 c = 3)).card = 8 ∧
      (Finset.univ.filter (fun c : Fin 24 =>
        dot4 (cuspVert2 c0) (cuspVert2 c) = 0 ∧ sharedWalls c0 c = 1)).card = 6 ∧
      (Finset.univ.filter (fun c : Fin 24 =>
        dot4 (cuspVert2 c0) (cuspVert2 c) = -2 ∧ sharedWalls c0 c = 0)).card = 8 ∧
      (Finset.univ.filter (fun c : Fin 24 =>
        dot4 (cuspVert2 c0) (cuspVert2 c) = -4 ∧ sharedWalls c0 c = 0)).card = 1 ∧
      (∑ c : Fin 24, sharedWalls c0 c) = 36) := by
  exact ⟨⟨cuspVert2_injective, cuspVert2_dot_self⟩,
    wall_touches_six_cusps,
    sharedWalls_census_for_all⟩

end PathwaysMorphismsInto3434
end Vibe
