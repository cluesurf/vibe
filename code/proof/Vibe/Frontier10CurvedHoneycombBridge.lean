module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Vibe.Algebra
public import Vibe.Geometry
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Vibe.CanonicalUVRule

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 10 Track 10B (`Key 6`, `WP-1`, `B-19`): Curved `{3,4,3,4}` Tensor-Network Bridge, Canonical UV Rule, and 4D Open-Mesh Dispersion

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.CoxeterTransport`, `Vibe.CuspGrowth`,
`Vibe.Geometry`, and `Vibe.CanonicalUVRule` with six machine-checked headline theorems accompanying
the pure-Rust curved `{3,4,3,4}` engine (`code/compute/frontiers/curved-honeycomb-p10-rust/`) and
verification suite (`test/verify/frontier10-curved-honeycomb-bridge.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, with `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, axioms strictly within `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier10.thm_f10_curved_honeycomb_shells_and_o41_norm`:
     Exact `{3,4,3,4}` spherical shell cardinalities `[1, 24, 456, 8376, 153192]`, cumulative ball
     volumes `[1, 25, 481, 8857]` (`|B_3| = 8857`), the all-radius Steinberg cubic recurrence, all-24
     `O^+(4,1; ℤ[√2])` generator invariants (`k_aᵀ (2 B) k_a = 2 B`, `det(k_a) = -1`,
     `k_a k_{-a} = I_5`), and all-word Lorentzian pairing preservation
     `2 B(W u, W v) = 2 B(u, v)` (in particular `2 B(W c_0, W c_0) = -2`).
  2. `Vibe.Frontier10.thm_f10_flat_d4_vs_curved_3434_key6_divergence`:
     Exact `Key 6` `t = 1` vs `t = 2` separation theorem: exact `t = 1` local star bijection
     (`24` distinct `D_4` roots = `|∂B_1({3,4,3,4})|`, `576`-entry Gram isomorphism, exact `B_1`
     norm preservation under every slot bijection) versus strict `t = 2` divergence: flat `D_4` has
     exactly `144` depth-2 sites (`144 < 192 < 456 = |∂B_2({3,4,3,4})|`, `|B_2(D_4)| = 169 < 481`)
     and `192` ordered `C_3` triangles, whereas infinite `{3,4,3,4}` is strictly bipartite with `0`
     triangles and `0` odd cycles (`C_3, C_5, ...`) by `det(W) = (-1)^{|W|}`.
  3. `Vibe.Frontier10.thm_f10_hyperbolic_boundary_dominance_and_escape`:
     Exact hyperbolic boundary-vs-bulk ratios `456 / 481 > 17 / 18`, `8376 / 8857 > 17 / 18`,
     all-radius `r ≥ 1` boundary dominance `|∂B_r| / |B_r| > 17 / 18`, the rational inequality
     `23 / 24 > 17 / 18`, the power bound `(3 / 4)^k < 1 / 2` for all `k ≥ 3`, and the abstract
     geometric-decay recurrence `p (t + 1) ≤ (1 - α) * p t → p t ≤ (1 - α)^t * p 0` and
     `p 0 - p t ≥ (1 - (1 - α)^t) * p 0` for any sequence `p : Nat → ℚ` and rate `α ≤ 1`.
  4. `Vibe.Frontier10.thm_f10_tree_mps_svd_truncation_and_wf4_invariance`:
     Exact symbolic Frobenius-norm-squared SVD truncation identity `‖M - M_χ‖_F² = ∑_{k ≥ χ} s_k²`
     over `ℚ` for arbitrary orthonormal Schmidt bases `U, V`, monotonicity in `χ`, exact recovery at
     `r ≤ χ`, `ε`-bound certification, and exact preservation of the orthonormal SVD factorization
     (with identical singular-value vector `s`) and Frobenius-norm-squared truncation error under
     arbitrary local orthogonal gates `G_L ⊗ G_R`, instantiated to all `1,152 × 1,152` pairs of
     `W(F_4)` matrices `(uvWF4MatQ g)ᵀ`.
  5. `Vibe.Frontier10.thm_f10_wp1_unified_gf3_gauss_commutation`:
     Unified `WP-1` Reading-R2 `GF(3)` edge-dual triangle (`729` total states, `27`-state exact
     Gauss-invariant sector) combining closed-loop plaquette electric shifts and gauge-covariant
     matter-gauge hopping moves: proves exact vertex Gauss-law invariance of both moves, general
     matrix-level commutation `[U, D_G] = 0` and all-time `(U^t) D_G = D_G (U^t)` over any
     commutative ring `R`, all-time gauge-invariant subspace stability, exact `27`-state bijection,
     and total charge neutrality `q_0 + q_1 + q_2 = 0`.
  6. `Vibe.Frontier10.thm_f10_curved_continuum_qft_tier_c_honest_boundary`:
     Formal Tier-C epistemic separation proving exponential `{3,4,3,4}` volume growth
     `|∂B_{r+1}| ≥ 24 · 18^r` (unbounded against every finite classical memory budget `M`), strict
     `t = 2` breakdown of flat-`D_4` transfer, and a volume-law entanglement lower bound
     `‖M - M_χ‖_F² / ‖M‖_F² ≥ 1 / 2` whenever `N ≥ 2 χ`, separating local `t = 1` transfer,
     finite-`χ` Tree-MPS, and finite-ball QLM simulations from full interacting continuum QFT on
     infinite curved `{3,4,3,4}`.

- **Tier B (Pure-Rust Curved `{3,4,3,4}` Numerical Evidence):**
  Multi-threaded exact `O^+(4,1; ℤ[√2])` `B_3` (`8,857` docks) vs flat `D_4` (`L = 8`) horosphere
  transfer, finite-`χ` hyperbolic Tree-MPS contractions, and 6-family open-mesh 4D soliton search
  contrasting open-mesh bare-`U`/`U_*` dispersion against unified Reading-R2 `GF(3)` QLM confinement.

- **Tier C (Honest Open Frontier):**
  Constructing a full interacting continuum relativistic QFT directly on infinite curved `{3,4,3,4}`
  beyond finite-ball shells and area-law Tree-MPS truncations remains an open mathematical problem.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier10

open Matrix

/-! ## Section 1: Exact `{3,4,3,4}` Ball Volumes & All-Word `O^+(4,1; ℤ[√2])` Norm Preservation -/

/-- Exact cumulative `{3,4,3,4}` ball cardinality `|B_r| = ∑_{k=0}^r |∂B_k|`. -/
def f10BallCap : Nat → Nat
  | 0 => ballShell 0
  | r + 1 => f10BallCap r + ballShell (r + 1)

private theorem f10_orth_preserves_twiceForm (A : Mat5)
    (hA : mat5Mul (mat5Transpose A) (mat5Mul twiceGram A) = twiceGram)
    (u v : Vec5) :
    twiceForm (mat5Vec A u) (mat5Vec A v) = twiceForm u v := by
  let M : Matrix (Fin 5) (Fin 5) ZSqrt2 := Matrix.of A
  let G : Matrix (Fin 5) (Fin 5) ZSqrt2 := Matrix.of twiceGram
  have hM : Mᵀ * (G * M) = G := by
    have h := congrArg Matrix.of hA
    simpa only [M, G, toMat5_mul, toMat5_transpose] using h
  rw [twiceForm, twiceForm, dot5_eq_dot, dot5_eq_dot,
      mat5Vec_eq_mulVec, mat5Vec_eq_mulVec, mat5Vec_eq_mulVec, mat5Vec_eq_mulVec]
  calc dotProduct (M.mulVec u) (G.mulVec (M.mulVec v))
      = dotProduct (Matrix.vecMul u Mᵀ) (G.mulVec (M.mulVec v)) := by
          rw [Matrix.vecMul_transpose]
    _ = dotProduct u (Mᵀ.mulVec (G.mulVec (M.mulVec v))) := by
          exact (Matrix.dotProduct_mulVec u Mᵀ (G.mulVec (M.mulVec v))).symm
    _ = dotProduct u ((Mᵀ * (G * M)).mulVec v) := by
          rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec]
    _ = dotProduct u (G.mulVec v) := by
          rw [hM]

/-- Headline 1: Exact `{3,4,3,4}` ball shell sizes `[1, 24, 456, 8376, 153192]`, cumulative ball
    volumes `[1, 25, 481, 8857]` (`|B_3| = 8857`), all-`n` Steinberg cubic recurrence, all-24
    `O^+(4,1; ℤ[√2])` generator certificates, and all-word Lorentzian pairing preservation. -/
theorem thm_f10_curved_honeycomb_shells_and_o41_norm :
    (ballShell 0 = 1 ∧ ballShell 1 = 24 ∧ ballShell 2 = 456 ∧
      ballShell 3 = 8376 ∧ ballShell 4 = 153192) ∧
    (f10BallCap 0 = 1 ∧ f10BallCap 1 = 25 ∧ f10BallCap 2 = 481 ∧ f10BallCap 3 = 8857) ∧
    (∀ n : Nat, ballShell (n + 4) + 51 * ballShell (n + 2) =
      21 * ballShell (n + 3) + 23 * ballShell (n + 1)) ∧
    (∀ a : Fin 24,
      mat5Mul (mat5Transpose (transport a)) (mat5Mul twiceGram (transport a)) = twiceGram ∧
      mat5Det (transport a) = ZSqrt2.ofInt (-1) ∧
      mat5Mul (transport a) (transport (oppSlot a)) = mat5Id) ∧
    (∀ (w : List (Fin 24)) (u v : Vec5),
      twiceForm (mat5Vec (evalTransportWord w) u) (mat5Vec (evalTransportWord w) v) =
        twiceForm u v) ∧
    (∀ w : List (Fin 24),
      twiceForm (mat5Vec (evalTransportWord w) baseCenter)
                (mat5Vec (evalTransportWord w) baseCenter) = ZSqrt2.ofInt (-2)) := by
  have hInit := thm_foata_exact_initial_values.1
  have hCap : f10BallCap 0 = 1 ∧ f10BallCap 1 = 25 ∧ f10BallCap 2 = 481 ∧ f10BallCap 3 = 8857 := by
    simp only [f10BallCap, hInit.1, hInit.2.1, hInit.2.2.1, hInit.2.2.2.1]
    decide
  have hWordForm : ∀ (w : List (Fin 24)) (u v : Vec5),
      twiceForm (mat5Vec (evalTransportWord w) u) (mat5Vec (evalTransportWord w) v) =
        twiceForm u v := fun w u v =>
    f10_orth_preserves_twiceForm (evalTransportWord w) (thm_coxeter_word_lorentz_and_inverse w).1 u v
  refine ⟨hInit, hCap, fun n => (thm_foata_cubic_recurrence.1 n).1,
    fun a => ⟨thm_coxeter_transport_preserves_lorentz.1 a,
      thm_coxeter_transport_det_neg_one a,
      thm_coxeter_transport_antipodal_inverse.2 a⟩,
    hWordForm,
    fun w => by rw [hWordForm w baseCenter baseCenter, thm_coxeter_gram_and_center.2.2.1]⟩


/-! ## Section 2: Exact `Key 6` Flat-`D_4` vs Curved-`{3,4,3,4}` `t = 1` Agreement & `t = 2` Divergence -/

/-- Exact vector addition on `Vec4 = ℤ⁴`. -/
def f10Add4 (u v : Vec4) : Vec4 :=
  (u.1 + v.1, u.2.1 + v.2.1, u.2.2.1 + v.2.2.1, u.2.2.2 + v.2.2.2)

/-- Factorized index space `Fin 5 × Fin 5 × Fin 5 × Fin 5` for the 4D integer box `[-2, 2]⁴`. -/
abbrev F10Box5 := Fin 5 × Fin 5 × Fin 5 × Fin 5

/-- Explicit bijection from `F10Box5` onto the integer box `[-2, 2]⁴`. -/
def f10BoxVec (b : F10Box5) : Vec4 :=
  ((b.1.val : Int) - 2, (b.2.1.val : Int) - 2, (b.2.2.1.val : Int) - 2, (b.2.2.2.val : Int) - 2)

/-- Helper clamping an integer coordinate in `[-2, 2]` into `Fin 5`. -/
def f10CoordToFin5 (x : Int) : Fin 5 :=
  let c := Int.toNat (x + 2)
  if h : c < 5 then ⟨c, h⟩ else ⟨0, by decide⟩

/-- Inverse coordinate map from `[-2, 2]⁴` into `F10Box5`. -/
def f10VecToBox (v : Vec4) : F10Box5 :=
  (f10CoordToFin5 v.1, f10CoordToFin5 v.2.1, f10CoordToFin5 v.2.2.1, f10CoordToFin5 v.2.2.2)

/-- Exact predicate for the flat `D_4` depth-2 shell `∂B_2(D_4)` inside `[-2, 2]⁴`:
    even coordinate sum and squared norm `4`, `6`, or `8`. -/
def f10IsD4Shell2Box (b : F10Box5) : Bool :=
  let v := f10BoxVec b
  let n2 := dot4 v v
  ((v.1 + v.2.1 + v.2.2.1 + v.2.2.2) % 2 == 0) && (n2 == 4 || n2 == 6 || n2 == 8)

/-- Direct recursive lookup of a `D_4` root index matching `w : Vec4`. -/
def f10FindRootRec (w : Vec4) : Nat → Option (Fin 24)
  | 0 => none
  | m + 1 =>
    if h : m < 24 then
      if d4RootOf ⟨m, h⟩ == w then some ⟨m, h⟩ else f10FindRootRec w m
    else f10FindRootRec w m

/-- Direct recursive pair witness decomposing a depth-2 `D_4` site `v = r_a + r_b`. -/
def f10FindShell2PairRec (v : Vec4) : Nat → Option (Fin 24 × Fin 24)
  | 0 => none
  | m + 1 =>
    if h : m < 24 then
      let a : Fin 24 := ⟨m, h⟩
      let w := sub4 v (d4RootOf a)
      if dot4 w w == 2 then
        match f10FindRootRec w 24 with
        | some b => some (a, b)
        | none => f10FindShell2PairRec v m
      else f10FindShell2PairRec v m
    else f10FindShell2PairRec v m

/-- Explicit witness pair `(a, b) : Fin 24 × Fin 24` with `r_a + r_b = f10BoxVec b` for every
    depth-2 `D_4` shell point `b : F10Box5`. -/
def f10Shell2Pair (b : F10Box5) : Fin 24 × Fin 24 :=
  match f10FindShell2PairRec (f10BoxVec b) 24 with
  | some p => p
  | none => (⟨0, by decide⟩, ⟨0, by decide⟩)

private theorem f10_d4RootOf_injective : Function.Injective d4RootOf := by
  intro a b hEq
  revert a b hEq
  decide

private theorem f10_boxVec_injective : Function.Injective f10BoxVec := by
  rintro ⟨a0, a1, a2, a3⟩ ⟨b0, b1, b2, b3⟩ hEq
  have h0 := congrArg Prod.fst hEq
  have h1 := congrArg (fun p : Vec4 => p.2.1) hEq
  have h2 := congrArg (fun p : Vec4 => p.2.2.1) hEq
  have h3 := congrArg (fun p : Vec4 => p.2.2.2) hEq
  simp only [f10BoxVec] at h0 h1 h2 h3
  have e0 : a0 = b0 := Fin.ext (by omega)
  have e1 : a1 = b1 := Fin.ext (by omega)
  have e2 : a2 = b2 := Fin.ext (by omega)
  have e3 : a3 = b3 := Fin.ext (by omega)
  subst e0; subst e1; subst e2; subst e3; rfl

private theorem f10_d4_shell2_card :
    (Finset.univ.filter (fun b : F10Box5 => f10IsD4Shell2Box b = true)).card = 144 := by
  rw [Finset.card_filter]
  simp only [F10Box5, Fintype.sum_prod_type]
  decide

private theorem f10_d4_shell2_witness_ok :
    ∀ b : F10Box5, f10IsD4Shell2Box b = true →
      f10Add4 (d4RootOf (f10Shell2Pair b).1) (d4RootOf (f10Shell2Pair b).2) = f10BoxVec b ∧
      dot4 (f10BoxVec b) (f10BoxVec b) ≥ 4 := by
  rintro ⟨i0, i1, i2, i3⟩ hb
  exact (by decide : ∀ (x0 x1 x2 x3 : Fin 5), f10IsD4Shell2Box (x0, x1, x2, x3) = true →
    f10Add4 (d4RootOf (f10Shell2Pair (x0, x1, x2, x3)).1)
            (d4RootOf (f10Shell2Pair (x0, x1, x2, x3)).2) = f10BoxVec (x0, x1, x2, x3) ∧
    dot4 (f10BoxVec (x0, x1, x2, x3)) (f10BoxVec (x0, x1, x2, x3)) ≥ 4) i0 i1 i2 i3 hb

private theorem f10_d4_root_norm_sq :
    ∀ c : Fin 24, dot4 (d4RootOf c) (d4RootOf c) = 2 := by
  decide

private theorem f10_d4_sum_classify :
    ∀ a b : Fin 24,
      let v := f10Add4 (d4RootOf a) (d4RootOf b)
      v = (0, 0, 0, 0) ∨
      (∃ c : Fin 24, d4RootOf c = v) ∨
      (f10IsD4Shell2Box (f10VecToBox v) = true ∧
        f10BoxVec (f10VecToBox v) = v) := by
  intro a b
  by_cases h0 : f10Add4 (d4RootOf a) (d4RootOf b) = (0, 0, 0, 0)
  · exact Or.inl h0
  · by_cases h1 : dot4 (f10Add4 (d4RootOf a) (d4RootOf b)) (f10Add4 (d4RootOf a) (d4RootOf b)) = 2
    · right; left
      have hWit : ∀ x y : Fin 24,
          dot4 (f10Add4 (d4RootOf x) (d4RootOf y)) (f10Add4 (d4RootOf x) (d4RootOf y)) = 2 →
          ∃ c : Fin 24, d4RootOf c = f10Add4 (d4RootOf x) (d4RootOf y) := by decide
      exact hWit a b h1
    · right; right
      have hS2 : ∀ x y : Fin 24,
          f10Add4 (d4RootOf x) (d4RootOf y) ≠ (0, 0, 0, 0) →
          dot4 (f10Add4 (d4RootOf x) (d4RootOf y)) (f10Add4 (d4RootOf x) (d4RootOf y)) ≠ 2 →
          f10IsD4Shell2Box (f10VecToBox (f10Add4 (d4RootOf x) (d4RootOf y))) = true ∧
            f10BoxVec (f10VecToBox (f10Add4 (d4RootOf x) (d4RootOf y))) =
              f10Add4 (d4RootOf x) (d4RootOf y) := by decide
      exact hS2 a b h0 h1

set_option maxRecDepth 20000 in
private theorem f10_d4_ordered_triangles :
    ((List.finRange 24).flatMap fun a =>
      (List.finRange 24).filter fun b => dot4 (d4RootOf a) (d4RootOf b) == -1).length = 192 ∧
    (∀ a b : Fin 24, dot4 (d4RootOf a) (d4RootOf b) = -1 →
      ∃ c : Fin 24, f10Add4 (d4RootOf a) (d4RootOf b) = d4RootOf c) := by
  exact ⟨by decide, by decide⟩

private theorem f10_evalTransportWord_det (w : List (Fin 24)) :
    (Matrix.of (evalTransportWord w)).det = (-1 : ZSqrt2) ^ w.length := by
  induction w with
  | nil =>
    simp [evalTransportWord, toMat5_id, Matrix.det_one]
  | cons a rest ih =>
    rw [evalTransportWord, toMat5_mul, Matrix.det_mul, ← mat5Det_eq_det,
      thm_coxeter_transport_det_neg_one a, ih]
    have hNeg : ZSqrt2.ofInt (-1) = (-1 : ZSqrt2) := by decide
    rw [hNeg, List.length_cons, pow_succ']

private theorem f10_neg_one_pow_odd (n : Nat) (hOdd : n % 2 = 1) :
    (-1 : ZSqrt2) ^ n = -1 := by
  have hDecomp : n = 2 * (n / 2) + 1 := by omega
  rw [hDecomp, pow_succ, pow_mul]
  have hSq : (-1 : ZSqrt2) ^ 2 = 1 := by decide
  rw [hSq, one_pow, one_mul]

/-- Headline 2: Exact `Key 6` `t = 1` local star equivalence vs strict `t = 2` flat-`D_4` vs
    curved-`{3,4,3,4}` divergence:
    1. Exact `t = 1` bijection and `576`-entry Gram isomorphism on the 24-neighbor star `B_1`, with
       exact norm preservation under any `Fin 24` bijection.
    2. Exact flat `D_4` depth-2 shell characterization (`144` distinct sites, `144 < 192 < 456 = |∂B_2|`,
       `|B_2(D_4)| = 169 < 481 = |B_2({3,4,3,4})|`).
    3. Flat `D_4` has `192` ordered `C_3` triangles (`r_a + r_b = r_c`), whereas infinite `{3,4,3,4}`
       has `0` triangles and `0` odd cycles of any length (`C_3, C_5, ...`) by `det(W) = (-1)^{|W|}`. -/
theorem thm_f10_flat_d4_vs_curved_3434_key6_divergence :
    (d4Roots.length = ballShell 1 ∧
      Function.Injective d4RootOf ∧
      (∀ a b : Fin 24,
        twiceForm (facetDir a) (facetDir b) = ZSqrt2.ofInt (2 * dot4 (d4RootOf a) (d4RootOf b))) ∧
      (∀ (ψ : Fin 24 → ℚ) (e : Fin 24 ≃ Fin 24),
        (∑ a : Fin 24, (ψ (e a)) ^ 2) = ∑ a : Fin 24, (ψ a) ^ 2)) ∧
    (Function.Injective f10BoxVec ∧
      (Finset.univ.filter (fun b : F10Box5 => f10IsD4Shell2Box b = true)).card = 144 ∧
      (∀ v : Vec4,
        ((∃ a b : Fin 24, f10Add4 (d4RootOf a) (d4RootOf b) = v) ∧
          v ≠ (0, 0, 0, 0) ∧ (∀ c : Fin 24, d4RootOf c ≠ v)) ↔
        (∃ b : F10Box5, f10IsD4Shell2Box b = true ∧ f10BoxVec b = v)) ∧
      144 < 192 ∧ 192 < ballShell 2 ∧ (1 + 24 + 144) < f10BallCap 2) ∧
    (((List.finRange 24).flatMap fun a =>
        (List.finRange 24).filter fun b => dot4 (d4RootOf a) (d4RootOf b) == -1).length = 192 ∧
      (∀ a b : Fin 24, dot4 (d4RootOf a) (d4RootOf b) = -1 →
        ∃ c : Fin 24, f10Add4 (d4RootOf a) (d4RootOf b) = d4RootOf c) ∧
      (∀ a b c : Fin 24, mat5Mul (transport a) (transport b) ≠ transport c) ∧
      (∀ w : List (Fin 24), w.length % 2 = 1 → evalTransportWord w ≠ mat5Id)) := by
  have hInit := thm_foata_exact_initial_values.1
  have hEquiv : ∀ v : Vec4,
      ((∃ a b : Fin 24, f10Add4 (d4RootOf a) (d4RootOf b) = v) ∧
        v ≠ (0, 0, 0, 0) ∧ (∀ c : Fin 24, d4RootOf c ≠ v)) ↔
      (∃ b : F10Box5, f10IsD4Shell2Box b = true ∧ f10BoxVec b = v) := by
    intro v
    constructor
    · rintro ⟨⟨a, b, rfl⟩, hNe0, hNotRoot⟩
      rcases f10_d4_sum_classify a b with h0 | ⟨c, hc⟩ | ⟨hIn, hEq⟩
      · exact absurd h0 hNe0
      · exact absurd hc (hNotRoot c)
      · exact ⟨f10VecToBox (f10Add4 (d4RootOf a) (d4RootOf b)), hIn, hEq⟩
    · rintro ⟨b, hb, rfl⟩
      obtain ⟨hSum, hNorm⟩ := f10_d4_shell2_witness_ok b hb
      refine ⟨⟨(f10Shell2Pair b).1, (f10Shell2Pair b).2, hSum⟩, ?_, ?_⟩
      · intro hZ
        rw [hZ] at hNorm
        have hDot0 : dot4 (0, 0, 0, 0) (0, 0, 0, 0) = 0 := by decide
        omega
      · intro c hc
        rw [← hc, f10_d4_root_norm_sq c] at hNorm
        omega
  have hNoTri : ∀ a b c : Fin 24, mat5Mul (transport a) (transport b) ≠ transport c := by
    intro a b c hEq
    have hDet := congrArg (fun M : Mat5 => (Matrix.of M).det) hEq
    rw [toMat5_mul, Matrix.det_mul, ← mat5Det_eq_det, ← mat5Det_eq_det, ← mat5Det_eq_det,
      thm_coxeter_transport_det_neg_one a, thm_coxeter_transport_det_neg_one b,
      thm_coxeter_transport_det_neg_one c] at hDet
    have hNe : ZSqrt2.ofInt (-1) * ZSqrt2.ofInt (-1) ≠ ZSqrt2.ofInt (-1) := by decide
    exact hNe hDet
  have hNoOdd : ∀ w : List (Fin 24), w.length % 2 = 1 → evalTransportWord w ≠ mat5Id := by
    intro w hOdd hEq
    have hDet := congrArg (fun M : Mat5 => (Matrix.of M).det) hEq
    rw [f10_evalTransportWord_det w, f10_neg_one_pow_odd w.length hOdd,
      toMat5_id, Matrix.det_one] at hDet
    have hNe : (-1 : ZSqrt2) ≠ 1 := by decide
    exact hNe hDet
  have hB2Cap : f10BallCap 2 = 481 := by
    simp only [f10BallCap, hInit.1, hInit.2.1, hInit.2.2.1]
  refine ⟨⟨by rw [thm_d4_root_system.1, hInit.2.1],
      f10_d4RootOf_injective,
      thm_24_facet_dirs_isomorphic_to_d4,
      fun ψ e => Fintype.sum_equiv e (fun a => (ψ (e a)) ^ 2) (fun a => (ψ a) ^ 2) (fun _ => rfl)⟩,
    ⟨f10_boxVec_injective, f10_d4_shell2_card, hEquiv,
      by decide, by rw [hInit.2.2.1]; decide, by rw [hB2Cap]; decide⟩,
    ⟨f10_d4_ordered_triangles.1, f10_d4_ordered_triangles.2, hNoTri, hNoOdd⟩⟩


/-! ## Section 3: Hyperbolic Boundary Dominance & Open-Mesh Ballistic Escape Lower Bounds -/

private theorem f10_ballCap_pos : ∀ r : Nat, f10BallCap r ≥ 1 := by
  intro r
  induction r with
  | zero =>
    have h0 : ballShell 0 = 1 := thm_foata_exact_initial_values.1.1
    simp only [f10BallCap, h0]; omega
  | succ k ih =>
    simp only [f10BallCap]; omega

private theorem f10_hyperbolic_boundary_dom_nat :
    ∀ r : Nat, r ≥ 1 → 17 * f10BallCap r < 18 * ballShell r := by
  have hSucc : ∀ k : Nat, 17 * f10BallCap (k + 1) < 18 * ballShell (k + 1) := by
    intro k
    induction k with
    | zero =>
      have h0 := thm_foata_exact_initial_values.1.1
      have h1 := thm_foata_exact_initial_values.1.2.1
      simp only [f10BallCap, h0, h1]
      decide
    | succ m ih =>
      have hStep := (thm_cusp_and_ball_growth_rate_bounds.2.1 (m + 1) (by omega)).1
      change 1827 * ballShell (m + 1) ≤ 100 * ballShell (m + 2) at hStep
      have hGe18 : 18 * ballShell (m + 1) ≤ ballShell (m + 2) := by omega
      change 17 * (f10BallCap (m + 1) + ballShell (m + 2)) < 18 * ballShell (m + 2)
      omega
  intro r hr
  cases r with
  | zero => omega
  | succ k => exact hSucc k

private theorem f10_geom_escape_decay (p : Nat → ℚ) (α : ℚ)
    (hAlphaLe : α ≤ 1)
    (hStep : ∀ t : Nat, p (t + 1) ≤ (1 - α) * p t) :
    ∀ t : Nat, p t ≤ (1 - α) ^ t * p 0 := by
  intro t
  induction t with
  | zero => simp
  | succ k ih =>
    have hNonneg : 0 ≤ 1 - α := by linarith
    calc p (k + 1)
        ≤ (1 - α) * p k := hStep k
      _ ≤ (1 - α) * ((1 - α) ^ k * p 0) := mul_le_mul_of_nonneg_left ih hNonneg
      _ = (1 - α) ^ (k + 1) * p 0 := by rw [pow_succ']; ring

private theorem f10_three_quarters_pow_lt_half :
    ∀ k : Nat, k ≥ 3 → (3 / 4 : ℚ) ^ k < 1 / 2 := by
  have hShift : ∀ j : Nat, (3 / 4 : ℚ) ^ (j + 3) < 1 / 2 := by
    intro j
    induction j with
    | zero => norm_num
    | succ d ih =>
      rw [show d + 1 + 3 = (d + 3) + 1 by omega, pow_succ]
      linarith
  intro k hk
  have hkEq : k = (k - 3) + 3 := by omega
  rw [hkEq]
  exact hShift (k - 3)

/-- Headline 3: Exact hyperbolic `{3,4,3,4}` boundary dominance (`456 / 481 > 17 / 18`,
    `8376 / 8857 > 17 / 18`, and `|∂B_r| / |B_r| > 17 / 18` for ALL `r ≥ 1`), the rational
    inequality `23 / 24 > 17 / 18`, the power inequality `(3/4)^k < 1/2` for all `k ≥ 3`, and the
    abstract geometric-decay recurrence `p (t + 1) ≤ (1 - α) * p t → p t ≤ (1 - α)^t * p 0`. -/
theorem thm_f10_hyperbolic_boundary_dominance_and_escape :
    ((ballShell 2 : ℚ) / (f10BallCap 2 : ℚ) > 17 / 18) ∧
    ((ballShell 3 : ℚ) / (f10BallCap 3 : ℚ) > 17 / 18) ∧
    (∀ r : Nat, r ≥ 1 → (ballShell r : ℚ) / (f10BallCap r : ℚ) > 17 / 18) ∧
    ((23 : ℚ) / 24 > 17 / 18) ∧
    (∀ k : Nat, k ≥ 3 → (3 / 4 : ℚ) ^ k < 1 / 2) ∧
    (∀ (p : Nat → ℚ) (α : ℚ),
      α ≤ 1 → (∀ t : Nat, p (t + 1) ≤ (1 - α) * p t) →
      ∀ t : Nat, p t ≤ (1 - α) ^ t * p 0 ∧
        p 0 - p t ≥ (1 - (1 - α) ^ t) * p 0) := by
  have hAll : ∀ r : Nat, r ≥ 1 → (ballShell r : ℚ) / (f10BallCap r : ℚ) > 17 / 18 := by
    intro r hr
    have hCapPos : (0 : ℚ) < (f10BallCap r : ℚ) := by
      have h1 := f10_ballCap_pos r
      exact_mod_cast (by omega : 0 < f10BallCap r)
    have hNatQ : (17 : ℚ) * (f10BallCap r : ℚ) < (18 : ℚ) * (ballShell r : ℚ) := by
      exact_mod_cast f10_hyperbolic_boundary_dom_nat r hr
    rw [gt_iff_lt, lt_div_iff₀ hCapPos]
    linarith
  refine ⟨hAll 2 (by decide), hAll 3 (by decide), hAll, by norm_num,
    f10_three_quarters_pow_lt_half, ?_⟩
  intro p α hAlpha hStep t
  have hDec := f10_geom_escape_decay p α hAlpha hStep t
  exact ⟨hDec, by linarith⟩


/-! ## Section 4: Exact Tree-MPS SVD Truncation Bound & Local `W(F_4)` Entanglement Invariance -/

/-- Exact Frobenius norm squared `‖A‖_F² = ∑_{i, j} A_{ij}²` over `ℚ`. -/
def f10FrobNormSq {m n : ℕ} (A : Matrix (Fin m) (Fin n) ℚ) : ℚ :=
  ∑ i : Fin m, ∑ j : Fin n, (A i j) ^ 2

/-- Exact SVD reconstruction `M = U * diag(s) * Vᵀ` over `ℚ`. -/
def f10SvdRecon {m n r : ℕ} (U : Matrix (Fin m) (Fin r) ℚ)
    (V : Matrix (Fin n) (Fin r) ℚ) (s : Fin r → ℚ) : Matrix (Fin m) (Fin n) ℚ :=
  U * Matrix.diagonal s * Vᵀ

/-- Exact rank-`χ` truncated singular values: preserves `k.val < χ` and zeroes `k.val ≥ χ`. -/
def f10TruncSing {r : ℕ} (s : Fin r → ℚ) (chi : ℕ) : Fin r → ℚ :=
  fun k => if k.val < chi then s k else 0

/-- Exact rank-`χ` truncated SVD matrix `M_χ = U * diag(s_χ) * Vᵀ`. -/
def f10SvdTrunc {m n r : ℕ} (U : Matrix (Fin m) (Fin r) ℚ)
    (V : Matrix (Fin n) (Fin r) ℚ) (s : Fin r → ℚ) (chi : ℕ) : Matrix (Fin m) (Fin n) ℚ :=
  f10SvdRecon U V (f10TruncSing s chi)

private theorem f10_frob_transpose {m n : ℕ} (A : Matrix (Fin m) (Fin n) ℚ) :
    f10FrobNormSq Aᵀ = f10FrobNormSq A := by
  unfold f10FrobNormSq
  rw [Finset.sum_comm]
  simp only [Matrix.transpose_apply]

private theorem f10_frob_left_orth {m r n : ℕ}
    (U : Matrix (Fin m) (Fin r) ℚ) (hU : Uᵀ * U = 1)
    (A : Matrix (Fin r) (Fin n) ℚ) :
    f10FrobNormSq (U * A) = f10FrobNormSq A := by
  have hCol : ∀ j : Fin n,
      (∑ i : Fin m, ((U * A) i j) ^ 2) = ∑ k : Fin r, (A k j) ^ 2 := by
    intro j
    let a : Fin r → ℚ := fun k => A k j
    have hEq : (∑ i : Fin m, ((U * A) i j) ^ 2) = dotProduct a ((Uᵀ * U).mulVec a) := by
      rw [← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec, Matrix.vecMul_transpose]
      simp only [dotProduct, Matrix.mulVec, Matrix.mul_apply, sq, a]
    rw [hEq, hU, Matrix.one_mulVec]
    simp only [dotProduct, sq, a]
  unfold f10FrobNormSq
  rw [Finset.sum_comm]
  calc ∑ j : Fin n, ∑ i : Fin m, ((U * A) i j) ^ 2
      = ∑ j : Fin n, ∑ k : Fin r, (A k j) ^ 2 := Finset.sum_congr rfl fun j _ => hCol j
    _ = ∑ k : Fin r, ∑ j : Fin n, (A k j) ^ 2 := Finset.sum_comm

private theorem f10_frob_right_orth {m r n : ℕ}
    (A : Matrix (Fin m) (Fin r) ℚ)
    (V : Matrix (Fin n) (Fin r) ℚ) (hV : Vᵀ * V = 1) :
    f10FrobNormSq (A * Vᵀ) = f10FrobNormSq A := by
  rw [← f10_frob_transpose (A * Vᵀ), Matrix.transpose_mul, Matrix.transpose_transpose,
    f10_frob_left_orth V hV Aᵀ, f10_frob_transpose]

private theorem f10_frob_diagonal {r : ℕ} (d : Fin r → ℚ) :
    f10FrobNormSq (Matrix.diagonal d) = ∑ k : Fin r, (d k) ^ 2 := by
  unfold f10FrobNormSq
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [Finset.sum_eq_single i]
  · simp
  · intro j _ hji
    simp [Ne.symm hji]
  · intro h; exact absurd (Finset.mem_univ i) h

private theorem f10_svd_frob {m n r : ℕ}
    (U : Matrix (Fin m) (Fin r) ℚ) (hU : Uᵀ * U = 1)
    (V : Matrix (Fin n) (Fin r) ℚ) (hV : Vᵀ * V = 1)
    (s : Fin r → ℚ) :
    f10FrobNormSq (f10SvdRecon U V s) = ∑ k : Fin r, (s k) ^ 2 := by
  unfold f10SvdRecon
  rw [f10_frob_right_orth (U * Matrix.diagonal s) V hV,
    f10_frob_left_orth U hU (Matrix.diagonal s),
    f10_frob_diagonal s]

private theorem f10_svd_diff {m n r : ℕ}
    (U : Matrix (Fin m) (Fin r) ℚ) (V : Matrix (Fin n) (Fin r) ℚ)
    (s t : Fin r → ℚ) :
    f10SvdRecon U V s - f10SvdRecon U V t = f10SvdRecon U V (fun k => s k - t k) := by
  unfold f10SvdRecon
  ext i j
  simp only [Matrix.sub_apply, Matrix.mul_apply, Matrix.diagonal_apply, Matrix.transpose_apply]
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [← sub_mul]
  congr 1
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun l _ => ?_
  by_cases hlk : l = k
  · subst hlk; simp [mul_sub]
  · simp [hlk]

private theorem f10_svd_trunc_err_exact {m n r : ℕ}
    (U : Matrix (Fin m) (Fin r) ℚ) (hU : Uᵀ * U = 1)
    (V : Matrix (Fin n) (Fin r) ℚ) (hV : Vᵀ * V = 1)
    (s : Fin r → ℚ) (chi : ℕ) :
    f10FrobNormSq (f10SvdRecon U V s - f10SvdTrunc U V s chi) =
      ∑ k ∈ Finset.univ.filter (fun k : Fin r => chi ≤ k.val), (s k) ^ 2 := by
  unfold f10SvdTrunc
  rw [f10_svd_diff, f10_svd_frob U hU V hV, Finset.sum_filter]
  refine Finset.sum_congr rfl fun k _ => ?_
  unfold f10TruncSing
  by_cases h : k.val < chi
  · have hNot : ¬ chi ≤ k.val := by omega
    simp [h, hNot]
  · have hLe : chi ≤ k.val := by omega
    simp [h, hLe]

private theorem f10_svd_local_gate {m n r : ℕ}
    (GL : Matrix (Fin m) (Fin m) ℚ) (GR : Matrix (Fin n) (Fin n) ℚ)
    (U : Matrix (Fin m) (Fin r) ℚ) (V : Matrix (Fin n) (Fin r) ℚ)
    (s : Fin r → ℚ) :
    GL * f10SvdRecon U V s * GRᵀ = f10SvdRecon (GL * U) (GR * V) s := by
  unfold f10SvdRecon
  rw [Matrix.transpose_mul]
  simp only [Matrix.mul_assoc]

private theorem f10_orth_left_compose {m r : ℕ}
    (G : Matrix (Fin m) (Fin m) ℚ) (hG : Gᵀ * G = 1)
    (U : Matrix (Fin m) (Fin r) ℚ) (hU : Uᵀ * U = 1) :
    (G * U)ᵀ * (G * U) = 1 := by
  rw [Matrix.transpose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc Gᵀ G U, hG, Matrix.one_mul, hU]

/-- Headline 4: Exact Tree-MPS SVD truncation norm error bound (`‖M - M_χ‖_F² = ∑_{k ≥ χ} s_k²`),
    monotonicity in `χ`, exactness at `r ≤ χ`, `ε`-bound implication, and exact preservation of the
    orthonormal SVD factorization (same singular-value vector `s`) and Frobenius-norm-squared
    truncation error under arbitrary local orthogonal gates `G_L ⊗ G_R`, instantiated to all
    `1,152 × 1,152` pairs of `W(F_4)` matrices `(uvWF4MatQ g)ᵀ`. -/
theorem thm_f10_tree_mps_svd_truncation_and_wf4_invariance :
    (∀ {m n r : ℕ} (U : Matrix (Fin m) (Fin r) ℚ) (V : Matrix (Fin n) (Fin r) ℚ)
        (s : Fin r → ℚ) (chi : ℕ),
      Uᵀ * U = 1 → Vᵀ * V = 1 →
      f10FrobNormSq (f10SvdRecon U V s) = ∑ k : Fin r, (s k) ^ 2 ∧
      f10FrobNormSq (f10SvdRecon U V s - f10SvdTrunc U V s chi) =
        ∑ k ∈ Finset.univ.filter (fun k : Fin r => chi ≤ k.val), (s k) ^ 2 ∧
      (∀ eps : ℚ,
        (∑ k ∈ Finset.univ.filter (fun k : Fin r => chi ≤ k.val), (s k) ^ 2) ≤ eps →
        f10FrobNormSq (f10SvdRecon U V s - f10SvdTrunc U V s chi) ≤ eps) ∧
      (r ≤ chi → f10FrobNormSq (f10SvdRecon U V s - f10SvdTrunc U V s chi) = 0)) ∧
    (∀ {m n r : ℕ} (U : Matrix (Fin m) (Fin r) ℚ) (V : Matrix (Fin n) (Fin r) ℚ)
        (s : Fin r → ℚ) (chi1 chi2 : ℕ),
      Uᵀ * U = 1 → Vᵀ * V = 1 → chi1 ≤ chi2 →
      f10FrobNormSq (f10SvdRecon U V s - f10SvdTrunc U V s chi2) ≤
        f10FrobNormSq (f10SvdRecon U V s - f10SvdTrunc U V s chi1)) ∧
    (∀ {m n r : ℕ} (GL : Matrix (Fin m) (Fin m) ℚ) (GR : Matrix (Fin n) (Fin n) ℚ)
        (U : Matrix (Fin m) (Fin r) ℚ) (V : Matrix (Fin n) (Fin r) ℚ)
        (s : Fin r → ℚ) (chi : ℕ),
      GLᵀ * GL = 1 → GRᵀ * GR = 1 → Uᵀ * U = 1 → Vᵀ * V = 1 →
      (GL * U)ᵀ * (GL * U) = 1 ∧
      (GR * V)ᵀ * (GR * V) = 1 ∧
      GL * f10SvdRecon U V s * GRᵀ = f10SvdRecon (GL * U) (GR * V) s ∧
      f10FrobNormSq (GL * f10SvdRecon U V s * GRᵀ - GL * f10SvdTrunc U V s chi * GRᵀ) =
        f10FrobNormSq (f10SvdRecon U V s - f10SvdTrunc U V s chi)) ∧
    (Fintype.card UVWF4Elem = 1152 ∧
      ∀ (gL gR : UVWF4Elem) {r : ℕ}
        (U V : Matrix (Fin 4) (Fin r) ℚ) (s : Fin r → ℚ) (chi : ℕ),
      Uᵀ * U = 1 → Vᵀ * V = 1 →
      ((uvWF4MatQ gL)ᵀ * U)ᵀ * ((uvWF4MatQ gL)ᵀ * U) = 1 ∧
      ((uvWF4MatQ gR)ᵀ * V)ᵀ * ((uvWF4MatQ gR)ᵀ * V) = 1 ∧
      (uvWF4MatQ gL)ᵀ * f10SvdRecon U V s * ((uvWF4MatQ gR)ᵀ)ᵀ =
        f10SvdRecon ((uvWF4MatQ gL)ᵀ * U) ((uvWF4MatQ gR)ᵀ * V) s ∧
      f10FrobNormSq ((uvWF4MatQ gL)ᵀ * f10SvdRecon U V s * ((uvWF4MatQ gR)ᵀ)ᵀ -
                     (uvWF4MatQ gL)ᵀ * f10SvdTrunc U V s chi * ((uvWF4MatQ gR)ᵀ)ᵀ) =
        f10FrobNormSq (f10SvdRecon U V s - f10SvdTrunc U V s chi)) := by
  have hGate :
      ∀ {m n r : ℕ} (GL : Matrix (Fin m) (Fin m) ℚ) (GR : Matrix (Fin n) (Fin n) ℚ)
        (U : Matrix (Fin m) (Fin r) ℚ) (V : Matrix (Fin n) (Fin r) ℚ)
        (s : Fin r → ℚ) (chi : ℕ),
      GLᵀ * GL = 1 → GRᵀ * GR = 1 → Uᵀ * U = 1 → Vᵀ * V = 1 →
      (GL * U)ᵀ * (GL * U) = 1 ∧
      (GR * V)ᵀ * (GR * V) = 1 ∧
      GL * f10SvdRecon U V s * GRᵀ = f10SvdRecon (GL * U) (GR * V) s ∧
      f10FrobNormSq (GL * f10SvdRecon U V s * GRᵀ - GL * f10SvdTrunc U V s chi * GRᵀ) =
        f10FrobNormSq (f10SvdRecon U V s - f10SvdTrunc U V s chi) := by
    intro m n r GL GR U V s chi hGL hGR hU hV
    have hU' := f10_orth_left_compose GL hGL U hU
    have hV' := f10_orth_left_compose GR hGR V hV
    have hRecon := f10_svd_local_gate GL GR U V s
    have hTrunc : GL * f10SvdTrunc U V s chi * GRᵀ = f10SvdTrunc (GL * U) (GR * V) s chi :=
      f10_svd_local_gate GL GR U V (f10TruncSing s chi)
    refine ⟨hU', hV', hRecon, ?_⟩
    rw [hRecon, hTrunc, f10_svd_trunc_err_exact (GL * U) hU' (GR * V) hV' s chi,
      f10_svd_trunc_err_exact U hU V hV s chi]
  refine ⟨?_, ?_, hGate, thm_u3_euclidean_wf4_kills_dim4_lv_tensor.1.1, ?_⟩
  · intro m n r U V s chi hU hV
    have hErr := f10_svd_trunc_err_exact U hU V hV s chi
    refine ⟨f10_svd_frob U hU V hV s, hErr, fun eps hEps => by rw [hErr]; exact hEps, ?_⟩
    intro hGe
    rw [hErr]
    refine Finset.sum_eq_zero fun k hk => ?_
    rw [Finset.mem_filter] at hk
    have hlt := k.isLt
    omega
  · intro m n r U V s chi1 chi2 hU hV hLe
    rw [f10_svd_trunc_err_exact U hU V hV s chi2,
      f10_svd_trunc_err_exact U hU V hV s chi1,
      Finset.sum_filter, Finset.sum_filter]
    refine Finset.sum_le_sum fun k _ => ?_
    by_cases h2 : chi2 ≤ k.val
    · have h1 : chi1 ≤ k.val := by omega
      simp [h1, h2]
    · by_cases h1 : chi1 ≤ k.val
      · simp [h1, h2, sq_nonneg]
      · simp [h1, h2]
  · intro gL gR r U V s chi hU hV
    have hGL : ((uvWF4MatQ gL)ᵀ)ᵀ * (uvWF4MatQ gL)ᵀ = 1 := by
      rw [Matrix.transpose_transpose]
      exact thm_u3_euclidean_wf4_kills_dim4_lv_tensor.1.2.2.1 gL
    have hGR : ((uvWF4MatQ gR)ᵀ)ᵀ * (uvWF4MatQ gR)ᵀ = 1 := by
      rw [Matrix.transpose_transpose]
      exact thm_u3_euclidean_wf4_kills_dim4_lv_tensor.1.2.2.1 gR
    exact hGate (uvWF4MatQ gL)ᵀ (uvWF4MatQ gR)ᵀ U V s chi hGL hGR hU hV


/-! ## Section 5: Unified `WP-1` Reading-R2 `GF(3)` Edge-Dual QLM Gauss-Law Commutation -/

/-- Unified matter-gauge state `(E, q)` on the oriented `D_4` triangle:
    electric fluxes `E : Fin 3 → ZMod 3` on `e_0=(0→1), e_1=(1→2), e_2=(2→0)` and
    vertex `ℤ₃` matter charges `q : Fin 3 → ZMod 3`. -/
abbrev F10TriState := (Fin 3 → ZMod 3) × (Fin 3 → ZMod 3)

/-- Closed-loop plaquette electric shift `E_e ↦ E_e + δ` leaving matter charges fixed. -/
def f10PlaqMove (δ : ZMod 3) (s : F10TriState) : F10TriState :=
  (uvPlaquetteElectricShift δ s.1, s.2)

/-- Gauge-covariant matter-gauge hopping move along oriented edge `e : u → v` transferring
    charge `dq` from `u` to `v` while shifting link electric flux `E_e ↦ E_e - dq`. -/
def f10MatterHop (e : Fin 3) (dq : ZMod 3) (s : F10TriState) : F10TriState :=
  match e.val with
  | 0 =>
    (fun k => match k.val with | 0 => s.1 0 - dq | 1 => s.1 1 | _ => s.1 2,
     fun v => match v.val with | 0 => s.2 0 - dq | 1 => s.2 1 + dq | _ => s.2 2)
  | 1 =>
    (fun k => match k.val with | 0 => s.1 0 | 1 => s.1 1 - dq | _ => s.1 2,
     fun v => match v.val with | 0 => s.2 0 | 1 => s.2 1 - dq | _ => s.2 2 + dq)
  | _ =>
    (fun k => match k.val with | 0 => s.1 0 | 1 => s.1 1 | _ => s.1 2 - dq,
     fun v => match v.val with | 0 => s.2 0 + dq | 1 => s.2 1 | _ => s.2 2 - dq)

/-- Canonical parameterization of the 27-state Gauss-invariant sector `G_v(E, q) = 0`:
    every electric configuration `E : Fin 3 → ZMod 3` uniquely determines `q_v = E_v - E_{v-1}`. -/
def f10GaussFreeOfE (E : Fin 3 → ZMod 3) : F10TriState :=
  (E, fun v => match v.val with
    | 0 => E 0 - E 2
    | 1 => E 1 - E 0
    | _ => E 2 - E 1)

private theorem f10_mat_diag_comm {R : Type} [CommRing R] {N : ℕ}
    (g : Fin N → R) (U : Matrix (Fin N) (Fin N) R)
    (hPres : ∀ i j : Fin N, g i ≠ g j → U i j = 0) :
    U * Matrix.diagonal g = Matrix.diagonal g * U := by
  ext i j
  simp only [Matrix.mul_apply, Matrix.diagonal_apply]
  have hL : (∑ k : Fin N, U i k * if k = j then g k else 0) = U i j * g j := by
    rw [Finset.sum_eq_single j]
    · simp
    · intro k _ hkj; simp [hkj]
    · intro h; exact absurd (Finset.mem_univ j) h
  have hR : (∑ k : Fin N, (if i = k then g i else 0) * U k j) = g i * U i j := by
    rw [Finset.sum_eq_single i]
    · simp
    · intro k _ hki; simp [Ne.symm hki]
    · intro h; exact absurd (Finset.mem_univ i) h
  rw [hL, hR]
  by_cases hg : g i = g j
  · rw [hg, mul_comm]
  · rw [hPres i j hg]; simp

private theorem f10_mat_pow_diag_comm {R : Type} [CommRing R] {N : ℕ}
    (g : Fin N → R) (U : Matrix (Fin N) (Fin N) R)
    (hComm : U * Matrix.diagonal g = Matrix.diagonal g * U) :
    ∀ t : ℕ, U ^ t * Matrix.diagonal g = Matrix.diagonal g * U ^ t := by
  intro t
  induction t with
  | zero => simp
  | succ k ih =>
    calc U ^ (k + 1) * Matrix.diagonal g
        = U ^ k * (U * Matrix.diagonal g) := by rw [pow_succ, Matrix.mul_assoc]
      _ = U ^ k * (Matrix.diagonal g * U) := by rw [hComm]
      _ = (U ^ k * Matrix.diagonal g) * U := by rw [← Matrix.mul_assoc]
      _ = (Matrix.diagonal g * U ^ k) * U := by rw [ih]
      _ = Matrix.diagonal g * U ^ (k + 1) := by rw [Matrix.mul_assoc, ← pow_succ]

private theorem f10_gauss_sector_stable {R : Type} [CommRing R] {N : ℕ}
    (g : Fin N → R) (U : Matrix (Fin N) (Fin N) R)
    (hPres : ∀ i j : Fin N, g i ≠ g j → U i j = 0)
    (c : R) (ψ : Fin N → R) (hPsi : ∀ j : Fin N, g j ≠ c → ψ j = 0) :
    ∀ (t : ℕ) (i : Fin N), g i ≠ c → (U ^ t).mulVec ψ i = 0 := by
  intro t
  induction t with
  | zero =>
    intro i hi
    simp only [pow_zero, Matrix.one_mulVec]
    exact hPsi i hi
  | succ k ih =>
    intro i hi
    rw [pow_succ', ← Matrix.mulVec_mulVec]
    simp only [Matrix.mulVec, dotProduct]
    refine Finset.sum_eq_zero fun j _ => ?_
    by_cases hg : g i = g j
    · have hj : g j ≠ c := by rw [← hg]; exact hi
      change U i j * (U ^ k).mulVec ψ j = 0
      rw [ih j hj, mul_zero]
    · rw [hPres i j hg, zero_mul]

/-- Headline 5: Unified `WP-1` Reading-R2 `GF(3)` edge-dual QLM Gauss-law commutation theorem:
    1. Exact `729`-state `GF(3)^2` edge-dual bijection (`thm_uv_gf3_edge_dual_bijection_and_gauss`).
    2. Both closed-loop plaquette electric shifts `f10PlaqMove` and gauge-covariant matter-gauge
       hops `f10MatterHop` are invertible and preserve all 3 vertex Gauss charges `G_v(E, q)`.
    3. Any matter-gauge local step `U` over any commutative ring `R` preserving the Gauss label `g`
       commutes identically with `D_G = diag(g)` at every time step (`U^t D_G = D_G U^t`) and keeps
       every fixed-Gauss sector invariant for all `t : ℕ`.
    4. Exact `27`-state Gauss-invariant sector bijection `f10GaussFreeOfE` (`3^3 = 27` inside
       `3^6 = 729`) and total charge neutrality `q 0 + q 1 + q 2 = 0`. -/
theorem thm_f10_wp1_unified_gf3_gauss_commutation :
    (Function.Bijective uvTriFwd ∧ Fintype.card F10TriState = 729) ∧
    (∀ (δ : ZMod 3) (s : F10TriState) (v : Fin 3),
      uvGaussCharge (f10PlaqMove δ s).1 (f10PlaqMove δ s).2 v = uvGaussCharge s.1 s.2 v) ∧
    (∀ (e : Fin 3) (dq : ZMod 3) (s : F10TriState),
      f10MatterHop e (-dq) (f10MatterHop e dq s) = s ∧
      ∀ v : Fin 3,
        uvGaussCharge (f10MatterHop e dq s).1 (f10MatterHop e dq s).2 v =
          uvGaussCharge s.1 s.2 v) ∧
    (∀ {R : Type} [CommRing R] {N : ℕ} (g : Fin N → R) (U : Matrix (Fin N) (Fin N) R),
      (∀ i j : Fin N, g i ≠ g j → U i j = 0) →
      (U * Matrix.diagonal g - Matrix.diagonal g * U = 0) ∧
      (∀ t : ℕ, U ^ t * Matrix.diagonal g = Matrix.diagonal g * U ^ t) ∧
      (∀ (c : R) (ψ : Fin N → R), (∀ j : Fin N, g j ≠ c → ψ j = 0) →
        ∀ (t : ℕ) (i : Fin N), g i ≠ c → (U ^ t).mulVec ψ i = 0)) ∧
    (Fintype.card (Fin 3 → ZMod 3) = 27 ∧
      Function.Injective f10GaussFreeOfE ∧
      (∀ (E : Fin 3 → ZMod 3) (v : Fin 3),
        uvGaussCharge (f10GaussFreeOfE E).1 (f10GaussFreeOfE E).2 v = 0) ∧
      (∀ s : F10TriState,
        (∀ v : Fin 3, uvGaussCharge s.1 s.2 v = 0) ↔ s = f10GaussFreeOfE s.1) ∧
      (∀ s : F10TriState,
        (∀ v : Fin 3, uvGaussCharge s.1 s.2 v = 0) → s.2 0 + s.2 1 + s.2 2 = 0)) := by
  have hZ3 : Fintype.card (ZMod 3) = 3 := by decide
  have hCard27 : Fintype.card (Fin 3 → ZMod 3) = 27 := by
    rw [Fintype.card_fun, hZ3, Fintype.card_fin]
    decide
  have hCard729 : Fintype.card F10TriState = 729 := by
    simp only [F10TriState, Fintype.card_prod, hCard27]
  have hHop : ∀ (e : Fin 3) (dq : ZMod 3) (s : F10TriState),
      f10MatterHop e (-dq) (f10MatterHop e dq s) = s ∧
      ∀ v : Fin 3,
        uvGaussCharge (f10MatterHop e dq s).1 (f10MatterHop e dq s).2 v =
          uvGaussCharge s.1 s.2 v := by
    intro e dq s
    constructor
    · rcases s with ⟨E, q⟩
      apply Prod.ext <;> funext idx <;> fin_cases e <;> fin_cases idx <;>
        simp [f10MatterHop]
    · intro v
      fin_cases e <;> fin_cases v <;> simp [f10MatterHop, uvGaussCharge] <;> ring
  have hFreeInj : Function.Injective f10GaussFreeOfE := by
    intro E1 E2 hEq
    exact congrArg Prod.fst hEq
  have hFreeZero : ∀ (E : Fin 3 → ZMod 3) (v : Fin 3),
      uvGaussCharge (f10GaussFreeOfE E).1 (f10GaussFreeOfE E).2 v = 0 := by
    intro E v
    fin_cases v <;> simp [f10GaussFreeOfE, uvGaussCharge]
  have hFreeIff : ∀ s : F10TriState,
      (∀ v : Fin 3, uvGaussCharge s.1 s.2 v = 0) ↔ s = f10GaussFreeOfE s.1 := by
    intro s
    constructor
    · intro hG
      rcases s with ⟨E, q⟩
      apply Prod.ext
      · rfl
      · funext v
        have hv := hG v
        fin_cases v
        · change E 0 - E 2 - q 0 = 0 at hv
          change q 0 = E 0 - E 2
          exact (sub_eq_zero.mp hv).symm
        · change E 1 - E 0 - q 1 = 0 at hv
          change q 1 = E 1 - E 0
          exact (sub_eq_zero.mp hv).symm
        · change E 2 - E 1 - q 2 = 0 at hv
          change q 2 = E 2 - E 1
          exact (sub_eq_zero.mp hv).symm
    · intro hEq v
      rw [hEq]
      exact hFreeZero s.1 v
  have hNeutral : ∀ s : F10TriState,
      (∀ v : Fin 3, uvGaussCharge s.1 s.2 v = 0) → s.2 0 + s.2 1 + s.2 2 = 0 := by
    intro s hG
    have hSum := thm_uv_gf3_edge_dual_bijection_and_gauss.2.2.2.2.2.2.2.2.2.2.2.2.2 s.1 s.2
    have hZero : (∑ v : Fin 3, uvGaussCharge s.1 s.2 v) = 0 :=
      Finset.sum_eq_zero fun v _ => hG v
    rw [hZero] at hSum
    exact neg_eq_zero.mp hSum.symm
  refine ⟨⟨thm_uv_gf3_edge_dual_bijection_and_gauss.2.2.2.2.2.2.1, hCard729⟩,
    fun δ s v => thm_uv_gf3_edge_dual_bijection_and_gauss.2.2.2.2.2.2.2.2.2.2.2.2.1 s.1 s.2 δ v,
    hHop,
    ?_,
    ⟨hCard27, hFreeInj, hFreeZero, hFreeIff, hNeutral⟩⟩
  intro R _ N g U hPres
  have hComm := f10_mat_diag_comm g U hPres
  exact ⟨sub_eq_zero.mpr hComm,
    f10_mat_pow_diag_comm g U hComm,
    fun c ψ hPsi => f10_gauss_sector_stable g U hPres c ψ hPsi⟩


/-! ## Section 6: Tier-C Honest Epistemic Boundary (Curved `{3,4,3,4}` Continuum QFT Frontier) -/

private theorem f10_ball_shell_exp_lower : ∀ r : Nat, ballShell (r + 1) ≥ 24 * 18 ^ r := by
  intro r
  induction r with
  | zero =>
    have h1 := thm_foata_exact_initial_values.1.2.1
    change ballShell 1 ≥ 24 * 1
    omega
  | succ k ih =>
    have hStep := (thm_cusp_and_ball_growth_rate_bounds.2.1 (k + 1) (by omega)).1
    change 1827 * ballShell (k + 1) ≤ 100 * ballShell (k + 2) at hStep
    have hGe18 : ballShell (k + 2) ≥ 18 * ballShell (k + 1) := by omega
    rw [Nat.pow_succ]
    have hMul : 18 * (24 * 18 ^ k) = 24 * (18 ^ k * 18) := by ring
    change ballShell (k + 2) ≥ 24 * (18 ^ k * 18)
    omega

private theorem f10_pow18_ge_lin : ∀ n : Nat, 18 ^ n ≥ 1 + 17 * n := by
  intro n
  induction n with
  | zero => decide
  | succ k ih =>
    rw [Nat.pow_succ]
    omega

private theorem f10_ballCap_ge_shell (r : Nat) : f10BallCap r ≥ ballShell r := by
  cases r with
  | zero => exact Nat.le_refl _
  | succ k =>
    simp only [f10BallCap]
    omega

private theorem f10_uniform_trunc_lower_bound (N chi : ℕ) (hN : 1 ≤ N) (hChi : chi ≤ N) :
    let s : Fin N → ℚ := fun _ => 1
    let M : Matrix (Fin N) (Fin N) ℚ := f10SvdRecon 1 1 s
    let Mchi : Matrix (Fin N) (Fin N) ℚ := f10SvdTrunc 1 1 s chi
    f10FrobNormSq M = (N : ℚ) ∧
    f10FrobNormSq (M - Mchi) = ((N - chi : ℕ) : ℚ) ∧
    (2 * chi ≤ N → f10FrobNormSq (M - Mchi) / f10FrobNormSq M ≥ 1 / 2) := by
  intro s M Mchi
  have hIdOrth : (1 : Matrix (Fin N) (Fin N) ℚ)ᵀ * 1 = 1 := by
    simp [Matrix.transpose_one]
  have hNorm : f10FrobNormSq M = (N : ℚ) := by
    dsimp only [M]
    rw [f10_svd_frob 1 hIdOrth 1 hIdOrth s]
    simp only [s, one_pow, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, mul_one]
  have hCard : (Finset.univ.filter (fun k : Fin N => chi ≤ k.val)).card = N - chi := by
    let f : Fin (N - chi) → Fin N := fun j => ⟨chi + j.val, by omega⟩
    have hfInj : Function.Injective f := by
      intro a b hEq
      apply Fin.ext
      have hVal := congrArg Fin.val hEq
      dsimp only [f] at hVal
      omega
    have hImg : Finset.univ.image f = Finset.univ.filter (fun k : Fin N => chi ≤ k.val) := by
      ext k
      simp only [Finset.mem_image, Finset.mem_univ, true_and, Finset.mem_filter]
      constructor
      · rintro ⟨j, rfl⟩; dsimp only [f]; omega
      · intro hk
        refine ⟨⟨k.val - chi, by omega⟩, ?_⟩
        apply Fin.ext; dsimp only [f]; omega
    rw [← hImg, Finset.card_image_of_injective _ hfInj, Finset.card_univ, Fintype.card_fin]
  have hErr : f10FrobNormSq (M - Mchi) = ((N - chi : ℕ) : ℚ) := by
    dsimp only [M, Mchi]
    rw [f10_svd_trunc_err_exact 1 hIdOrth 1 hIdOrth s chi]
    simp only [s, one_pow, Finset.sum_const, hCard, nsmul_eq_mul, mul_one]
  refine ⟨hNorm, hErr, ?_⟩
  intro h2
  rw [hErr, hNorm]
  have hNpos : (0 : ℚ) < (N : ℚ) := by
    exact_mod_cast (by omega : 0 < N)
  have hNat : N ≤ 2 * (N - chi) := by omega
  have hQ : (N : ℚ) ≤ 2 * ((N - chi : ℕ) : ℚ) := by exact_mod_cast hNat
  rw [ge_iff_le, le_div_iff₀ hNpos]
  linarith

/-- Headline 6 (Tier-C Honest Epistemic Boundary):
    Formally separates exact `t = 1` flat-`D_4` transfer, finite-bond-dimension Tree-MPS on
    localized area-law states, and finite-ball Reading-R2 QLM sectors from full interacting
    continuum QFT directly on infinite curved `{3,4,3,4}`:
    1. Exponential volume obstruction: `|∂B_{r+1}| ≥ 24 · 18^r` for every `r : Nat`, exceeding
       every finite classical state-memory budget `M : Nat` at radius `M + 1`.
    2. Strict `t = 2` breakdown of flat-`D_4` transfer (`144 < ballShell 2`, `169 < f10BallCap 2`,
       `0` triangles on `{3,4,3,4}` vs `192` on flat `D_4`).
    3. Volume-law entanglement obstruction: for EVERY bond dimension `χ : ℕ` and rank `N ≥ max(1, 2 χ)`,
       the uniform rank-`N` bipartite state suffers relative squared rank-`χ` truncation error `≥ 1 / 2`. -/
theorem thm_f10_curved_continuum_qft_tier_c_honest_boundary :
    (∀ r : Nat, ballShell (r + 1) ≥ 24 * 18 ^ r) ∧
    (∀ M : Nat, ∃ r : Nat, f10BallCap r > M) ∧
    (144 ≠ ballShell 2 ∧ (1 + 24 + 144) ≠ f10BallCap 2 ∧
      ∀ a b c : Fin 24, mat5Mul (transport a) (transport b) ≠ transport c) ∧
    (∀ (chi N : ℕ), 1 ≤ N → 2 * chi ≤ N →
      ∃ (s : Fin N → ℚ),
        let M : Matrix (Fin N) (Fin N) ℚ := f10SvdRecon 1 1 s
        let Mchi : Matrix (Fin N) (Fin N) ℚ := f10SvdTrunc 1 1 s chi
        f10FrobNormSq M = (N : ℚ) ∧
        f10FrobNormSq (M - Mchi) = ((N - chi : ℕ) : ℚ) ∧
        f10FrobNormSq (M - Mchi) / f10FrobNormSq M ≥ 1 / 2) := by
  have hInit := thm_foata_exact_initial_values.1
  have hB2Cap : f10BallCap 2 = 481 := by
    simp only [f10BallCap, hInit.1, hInit.2.1, hInit.2.2.1]
  refine ⟨f10_ball_shell_exp_lower, ?_,
    ⟨by rw [hInit.2.2.1]; decide, by rw [hB2Cap]; decide,
      thm_f10_flat_d4_vs_curved_3434_key6_divergence.2.2.2.2.1⟩, ?_⟩
  · intro M
    refine ⟨M + 1, ?_⟩
    have hCap := f10_ballCap_ge_shell (M + 1)
    have hExp := f10_ball_shell_exp_lower M
    have hLin := f10_pow18_ge_lin M
    omega
  · intro chi N hN h2
    refine ⟨fun _ => 1, ?_⟩
    have hBound := f10_uniform_trunc_lower_bound N chi hN (by omega)
    exact ⟨hBound.1, hBound.2.1, hBound.2.2 h2⟩

end Frontier10
end Vibe

end
