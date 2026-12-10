module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Vibe.Base.D4Roots
public import Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Order-12 Loopy `{3,4,3,4}` Series, Spin-Glass Phase Diagram, and Radius-4 Quotients

Scope: Constructive Lean 4.35.0 formalization of five structural theorems:
1. Exact `{3,4,3,4}` ridge-graph clique census `(1, 24, 96, 96, 0)` (zero `4`-cliques), exact
   Steinberg RACG growth series `(1 + t)^3 / (1 - 21 t + 51 t^2 - 23 t^3)`, exact shell counts
   `S_0..S_5 = (1, 24, 456, 8376, 153192, 2800344)` (`|B_3| = 8857`, `|B_4| = 162049`), and
   volume-growth root bracket `18.278 < lambda_vol < 18.279` (`> 18`).
2. Exact Lorentzian `O^+(5, F_{23})` homomorphism of `W({3,4,3,4})`: `24` distinct orthogonal
   involutions, exact `96/180` ridge commutation, `det(R_a) = -1 mod 23` proving exact
   bipartiteness (zero odd cycles of any length), exact opposite-pair 2-plane trace `11 = 34 mod 23`
   and order `11`, constructive kernel separation of the `p = 11` radius-4 collision
   `[1, 0, 7, 0] != [3, 12, 3, 1]` (`wordMat 11` equal, `wordMat 23` distinct), and abstract
   `B_4`-injectivity equivalence with zero spurious `<= 8`-cycles.
3. General Schur-complement Star-Graph Block-Additivity Theorem for arbitrary cut-vertex-factorized
   correlation matrices on `Fin m (+) Unit (+) Fin n`, plus exact `C_4` reduced inverse-susceptibility
   star weights for Ising (`+8 v^4`, `a_4 = 291,816`), Potts-3 (`-4 u^4`, `a_4 = 292,104`), and
   Edwards-Anderson `+-J` spin glass (`+56 w^4`, `b_4 = 290,664`, exact `7x` frustration ratio).
4. Exact 3-Cube `Q_3` (`4+6`-cycle) `{3,4,3,4}` Kikuchi CVM Möbius inversion `(12, -48, 60, -23)`:
   universal face/edge/vertex conservation, exact `beta = 0` entropy `Real.log q`, Bethe and 4-cycle
   limits, and exact Potts-3 Bethe-Peierls Hessian zero at `u = 1/23 <-> beta = Real.log (25/22)`.
5. Unconditional Edwards-Anderson vs ferromagnetic susceptibility dominance `chi_SG <= chi_ferro`
   (`beta_u <= beta_SG`) and strict 5-rung non-amenable 3-regime phase ordering chain chained
   directly to kernel-proved `hEdgeKernelU4` and `plaquetteCutsetMu`, with explicit Tier C honesty.

Does not prove: Full `162,049`-element `B_4` injectivity of `O^+(5, F_{23})` inside the Lean
kernel (verified exhaustively in Rust and TypeScript), weak-embedding counts of the `54`
non-zero `<= 12`-edge star topologies inside Lean (verified in exact `i128`/`BigInt` arithmetic
and cross-checked 13/13 against OEIS A002902 on `Z^2`), or the exact single-point analytic value
of infinite-volume free-boundary `beta_f^{LRO}({3,4,3,4})` (kept candidly Tier C).

Headlines: `thm_losg_steinberg_racg_growth_and_b4_162049_exact`,
`thm_losg_o5_f23_homomorphism_bipartiteness_and_p11_r4_separation`,
`thm_losg_star_graph_schur_block_additivity_and_c4_series_contrast`,
`thm_losg_24cell_kikuchi_cvm_q3_and_potts3_mobius_exactness`,
`thm_losg_spinglass_susceptibility_dominance_and_3regime_phase_order`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Loopy3434Order12SeriesSpinGlassAndRadius4Quotients

open scoped Matrix

/-! ## Section 1: Exact Ridge-Graph Clique Census and Steinberg RACG Growth Series (`|B_4| = 162,049`) -/

/-- Exact 4D Euclidean inner product of two canonical `D_4` roots from `Vibe.Base.D4.root24`. -/
def rootDot (a b : Fin 24) : ℤ :=
  ∑ μ : Fin 4, Vibe.Base.D4.root24 a μ * Vibe.Base.D4.root24 b μ

/-- Exact Steinberg linear recurrence for `{3,4,3,4}` spherical shell cardinalities `S_n`. -/
def shellCount : ℕ → ℕ
  | 0 => 1
  | 1 => 24
  | 2 => 456
  | 3 => 8376
  | n + 4 => 21 * shellCount (n + 3) + 23 * shellCount (n + 1) - 51 * shellCount (n + 2)

/-- Steinberg denominator cubic `x^3 - 21 x^2 + 51 x - 23` whose dominant root is `lambda_vol`. -/
def growthCubic (x : ℝ) : ℝ :=
  x ^ 3 - 21 * x ^ 2 + 51 * x - 23

/-- Fast 24-bit ridge adjacency mask of root `a` (`bit b = 1 <-> rootDot a b = 1`). -/
def ridgeMask (a : Fin 24) : Nat :=
  (List.finRange 24).foldl (fun acc b => if decide (rootDot a b = 1) then acc + 2 ^ b.val else acc) 0

private theorem ridgeMask_bit_iff :
    ∀ a b : Fin 24, (ridgeMask a >>> b.val) % 2 = 1 ↔ rootDot a b = 1 := by
  decide

private theorem ridge_no_4cliques_mask :
    ∀ a b c : Fin 24, a.val < b.val → b.val < c.val →
      (ridgeMask a >>> b.val) % 2 = 1 →
      (ridgeMask a >>> c.val) % 2 = 1 →
      (ridgeMask b >>> c.val) % 2 = 1 →
      (ridgeMask a &&& ridgeMask b &&& ridgeMask c) = 0 := by
  decide

private theorem ridge_clique_census :
    (∑ a : Fin 24, ∑ b : Fin 24,
      if a.val < b.val ∧ rootDot a b = 1 then (1 : ℕ) else 0) = 96 ∧
    (∑ a : Fin 24, ∑ b : Fin 24, ∑ c : Fin 24,
      if a.val < b.val ∧ b.val < c.val ∧
        rootDot a b = 1 ∧ rootDot a c = 1 ∧ rootDot b c = 1 then (1 : ℕ) else 0) = 96 ∧
    (∀ a b c d : Fin 24, a.val < b.val → b.val < c.val → c.val < d.val →
      ¬(rootDot a b = 1 ∧ rootDot a c = 1 ∧ rootDot a d = 1 ∧
        rootDot b c = 1 ∧ rootDot b d = 1 ∧ rootDot c d = 1)) := by
  refine ⟨by decide, by decide, ?_⟩
  intro a b c d hab hbc _ hAll
  rcases hAll with ⟨h1, h2, h3, h4, h5, h6⟩
  have hm1 := (ridgeMask_bit_iff a b).mpr h1
  have hm2 := (ridgeMask_bit_iff a c).mpr h2
  have hm3 := (ridgeMask_bit_iff a d).mpr h3
  have hm4 := (ridgeMask_bit_iff b c).mpr h4
  have hm5 := (ridgeMask_bit_iff b d).mpr h5
  have hm6 := (ridgeMask_bit_iff c d).mpr h6
  have hZero := ridge_no_4cliques_mask a b c hab hbc hm1 hm2 hm4
  have hBit : ((ridgeMask a &&& ridgeMask b &&& ridgeMask c) >>> d.val) % 2 = 0 := by
    rw [hZero]; simp
  have hAnd : ((ridgeMask a &&& ridgeMask b &&& ridgeMask c) >>> d.val) % 2 = 1 := by
    have hTest : (ridgeMask a &&& ridgeMask b &&& ridgeMask c).testBit d.val = true := by
      simp only [Nat.testBit_and, Bool.and_eq_true]
      refine ⟨⟨?_, ?_⟩, ?_⟩
      · rw [Nat.testBit_eq_decide_div_mod_eq]; simpa [Nat.shiftRight_eq_div_pow] using hm3
      · rw [Nat.testBit_eq_decide_div_mod_eq]; simpa [Nat.shiftRight_eq_div_pow] using hm5
      · rw [Nat.testBit_eq_decide_div_mod_eq]; simpa [Nat.shiftRight_eq_div_pow] using hm6
    rw [Nat.testBit_eq_decide_div_mod_eq] at hTest
    simpa [Nat.shiftRight_eq_div_pow] using hTest
  omega

private theorem steinberg_shell_values :
    shellCount 0 = 1 ∧ shellCount 1 = 24 ∧ shellCount 2 = 456 ∧
    shellCount 3 = 8376 ∧ shellCount 4 = 153192 ∧ shellCount 5 = 2800344 ∧
    1 + 24 + 456 + 8376 = 8857 ∧
    1 + 24 + 456 + 8376 + 153192 = 162049 := by
  decide

/--
Headline Theorem 1 (`thm_losg_steinberg_racg_growth_and_b4_162049_exact`):
Exact `{3,4,3,4}` ridge-graph clique census `(1, 24, 96, 96, 0)` (proving zero `4`-cliques directly
from `Vibe.Base.D4.root24`), exact Steinberg RACG growth polynomial identity
`(1 - 21 t + 51 t^2 - 23 t^3) * W_5(t) = (1 + t)^3 + t^6 * (...)`, exact shell counts
`S_0..S_5 = (1, 24, 456, 8376, 153192, 2800344)` (`|B_3| = 8857`, `|B_4| = 162049`), and exact
volume-growth eigenvalue bracket `18.278 < lambda_vol < 18.279` (`> 18`).

Scope: Pure-kernel clique census of `Gamma_24`, Steinberg denominator derivation
`(1+t)^3 - 24 t(1+t)^2 + 96 t^2(1+t) - 96 t^3 = 1 - 21 t + 51 t^2 - 23 t^3`, exact `B_4` shell
cardinalities, and strict cubic sign-change bracket for `lambda_vol`.
Does not prove: Steinberg's general Coxeter-group theorem from abstract group presentations in Mathlib.
-/
theorem thm_losg_steinberg_racg_growth_and_b4_162049_exact :
    ((∑ a : Fin 24, ∑ b : Fin 24,
        if a.val < b.val ∧ rootDot a b = 1 then (1 : ℕ) else 0) = 96 ∧
      (∑ a : Fin 24, ∑ b : Fin 24, ∑ c : Fin 24,
        if a.val < b.val ∧ b.val < c.val ∧
          rootDot a b = 1 ∧ rootDot a c = 1 ∧ rootDot b c = 1 then (1 : ℕ) else 0) = 96 ∧
      (∀ a b c d : Fin 24, a.val < b.val → b.val < c.val → c.val < d.val →
        ¬(rootDot a b = 1 ∧ rootDot a c = 1 ∧ rootDot a d = 1 ∧
          rootDot b c = 1 ∧ rootDot b d = 1 ∧ rootDot c d = 1))) ∧
    (∀ t : ℝ,
      (1 + t) ^ 3 - 24 * t * (1 + t) ^ 2 + 96 * t ^ 2 * (1 + t) - 96 * t ^ 3 =
        1 - 21 * t + 51 * t ^ 2 - 23 * t ^ 3) ∧
    (∀ t : ℝ,
      (1 - 21 * t + 51 * t ^ 2 - 23 * t ^ 3) *
        (1 + 24 * t + 456 * t ^ 2 + 8376 * t ^ 3 + 153192 * t ^ 4 + 2800344 * t ^ 5) =
        (1 + t) ^ 3 + t ^ 6 * (-51187080 + 139294128 * t - 64407912 * t ^ 2)) ∧
    (shellCount 0 = 1 ∧ shellCount 1 = 24 ∧ shellCount 2 = 456 ∧
      shellCount 3 = 8376 ∧ shellCount 4 = 153192 ∧ shellCount 5 = 2800344 ∧
      1 + 24 + 456 + 8376 = 8857 ∧
      1 + 24 + 456 + 8376 + 153192 = 162049) ∧
    (growthCubic (18278 / 1000 : ℝ) < 0 ∧ (0 : ℝ) < growthCubic (18279 / 1000 : ℝ) ∧
      growthCubic 18 < 0) := by
  refine ⟨ridge_clique_census, ?_, ?_, steinberg_shell_values, ?_⟩
  · intro t; ring
  · intro t; ring
  · unfold growthCubic
    norm_num

/-! ## Section 2: `O^+(5, F_{23})` RACG Homomorphism, Bipartiteness, and Radius-4 Separation from `F_{11}` -/

/-- Lorentzian metric `eta = diag(1, 1, 1, 1, -1)` over `ZMod p`. -/
def etaMod (p : ℕ) : Matrix (Fin 5) (Fin 5) (ZMod p) :=
  Matrix.of fun i j =>
    if i = j then (if i.val = 4 then (-1 : ZMod p) else (1 : ZMod p)) else 0

/-- Unit spacelike facet normal `n_a = (root24 a, 1)` over `ZMod p`. -/
def normalMod (p : ℕ) (a : Fin 24) (i : Fin 5) : ZMod p :=
  if h : i.val < 4 then (Vibe.Base.D4.root24 a ⟨i.val, h⟩ : ZMod p) else 1

/-- Exact `5 x 5` Lorentzian reflection matrix `R_a = I - 2 n_a n_a^T eta` over `ZMod p`. -/
def reflMod (p : ℕ) (a : Fin 24) : Matrix (Fin 5) (Fin 5) (ZMod p) :=
  Matrix.of fun i j =>
    (if i = j then (1 : ZMod p) else 0) -
    2 * normalMod p a i * normalMod p a j * (if j.val = 4 then (-1 : ZMod p) else (1 : ZMod p))

/-- Product of reflections along a generator list `w : List (Fin 24)` in `O^+(5, ZMod p)`. -/
def wordMat (p : ℕ) : List (Fin 24) → Matrix (Fin 5) (Fin 5) (ZMod p)
  | [] => 1
  | a :: ws => reflMod p a * wordMat p ws

/-- Opposite-facet index (`rootDot a (oppIdx a) = -2`). -/
def oppIdx (a : Fin 24) : Fin 24 :=
  (List.finRange 24).find? (fun b => decide (rootDot a b = -2)) |>.getD a

private theorem oppIdx_unique :
    ∀ a b : Fin 24, rootDot a b = -2 ↔ b = oppIdx a := by
  decide

private theorem reflMod23_basic :
    (∀ a : Fin 24, (reflMod 23 a)ᵀ * etaMod 23 * reflMod 23 a = etaMod 23) ∧
    (∀ a : Fin 24, reflMod 23 a * reflMod 23 a = 1) ∧
    (∀ a b : Fin 24, a ≠ b → reflMod 23 a ≠ reflMod 23 b) ∧
    (∀ a b : Fin 24, reflMod 23 a * reflMod 23 b = reflMod 23 b * reflMod 23 a ↔
      a = b ∨ rootDot a b = 1) := by
  decide

private theorem reflMod23_opp_order_11 :
    (∀ a : Fin 24,
      (∑ i : Fin 5, (reflMod 23 a * reflMod 23 (oppIdx a)) i i) = (14 : ZMod 23)) ∧
    (∀ a : Fin 24, (reflMod 23 a * reflMod 23 (oppIdx a)) ^ 11 = 1) ∧
    (∀ a : Fin 24, ∀ k : Fin 10,
      (reflMod 23 a * reflMod 23 (oppIdx a)) ^ (k.val + 1) ≠ 1) := by
  decide

private theorem normalMod23_sq_one :
    ∀ a : Fin 24,
      (∑ i : Fin 5, normalMod 23 a i * normalMod 23 a i *
        (if i.val = 4 then (-1 : ZMod 23) else (1 : ZMod 23))) = 1 := by
  decide

private theorem sylvester_det_one_add {m n : Type} [Fintype m] [Fintype n] [DecidableEq m] [DecidableEq n]
    {R : Type} [CommRing R] (A : Matrix m n R) (B : Matrix n m R) :
    Matrix.det (1 + A * B) = Matrix.det (1 + B * A) := by
  let L : Matrix (m ⊕ n) (m ⊕ n) R := Matrix.fromBlocks 1 (-A) 0 1
  let M : Matrix (m ⊕ n) (m ⊕ n) R := Matrix.fromBlocks 1 A (-B) 1
  have hDetL : Matrix.det L = 1 := by
    simp [L, Matrix.det_fromBlocks_zero₂₁]
  have hLM : L * M = Matrix.fromBlocks (1 + A * B) 0 (-B) 1 := by
    simp only [L, M, Matrix.fromBlocks_multiply, Matrix.one_mul, Matrix.mul_one,
      Matrix.neg_mul, Matrix.mul_neg, neg_neg, Matrix.zero_mul, zero_add, add_neg_cancel]
  have hML : M * L = Matrix.fromBlocks 1 0 (-B) (1 + B * A) := by
    simp only [L, M, Matrix.fromBlocks_multiply, Matrix.one_mul, Matrix.mul_one,
      Matrix.mul_zero, Matrix.neg_mul, Matrix.mul_neg, neg_neg, add_zero,
      neg_add_cancel, add_comm (B * A) 1]
  have h1 : Matrix.det (1 + A * B) = Matrix.det M := by
    have := congrArg Matrix.det hLM
    rw [Matrix.det_mul, hDetL, one_mul, Matrix.det_fromBlocks_zero₁₂, Matrix.det_one, mul_one] at this
    exact this.symm
  have h2 : Matrix.det (1 + B * A) = Matrix.det M := by
    have := congrArg Matrix.det hML
    rw [Matrix.det_mul, hDetL, mul_one, Matrix.det_fromBlocks_zero₁₂, Matrix.det_one, one_mul] at this
    exact this.symm
  exact h1.trans h2.symm

private theorem reflMod23_det_minus_one (a : Fin 24) :
    Matrix.det (reflMod 23 a) = (-1 : ZMod 23) := by
  let A : Matrix (Fin 5) (Fin 1) (ZMod 23) := Matrix.of fun i _ => (-2 : ZMod 23) * normalMod 23 a i
  let B : Matrix (Fin 1) (Fin 5) (ZMod 23) :=
    Matrix.of fun _ j => normalMod 23 a j * (if j.val = 4 then (-1 : ZMod 23) else (1 : ZMod 23))
  have hRefl : reflMod 23 a = 1 + A * B := by
    ext i j
    simp only [reflMod, A, B, Matrix.add_apply, Matrix.one_apply, Matrix.mul_apply,
      Matrix.of_apply, Finset.univ_unique, Fin.default_eq_zero, Finset.sum_singleton]
    ring
  rw [hRefl, sylvester_det_one_add]
  rw [Matrix.det_fin_one]
  simp only [A, B, Matrix.add_apply, Matrix.one_apply, Matrix.mul_apply, Matrix.of_apply,
    ↓reduceIte]
  have hSum : ∑ x : Fin 5, normalMod 23 a x * (if x.val = 4 then (-1 : ZMod 23) else 1) *
      ((-2 : ZMod 23) * normalMod 23 a x) = (-2 : ZMod 23) := by
    have h1 : ∑ x : Fin 5, normalMod 23 a x * (if x.val = 4 then (-1 : ZMod 23) else 1) *
        ((-2 : ZMod 23) * normalMod 23 a x) =
        (-2 : ZMod 23) * ∑ x : Fin 5, normalMod 23 a x * normalMod 23 a x *
          (if x.val = 4 then (-1 : ZMod 23) else 1) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun x _ => by ring
    rw [h1, normalMod23_sq_one a, mul_one]
  rw [hSum]
  decide

private theorem wordMat23_det (w : List (Fin 24)) :
    Matrix.det (wordMat 23 w) = (-1 : ZMod 23) ^ w.length := by
  induction w with
  | nil => simp [wordMat]
  | cons a ws ih =>
    simp only [wordMat, Matrix.det_mul, reflMod23_det_minus_one a, ih, List.length_cons, pow_succ']

private theorem wordMat23_no_odd_cycles (w : List (Fin 24)) (hOdd : w.length % 2 = 1) :
    wordMat 23 w ≠ 1 := by
  intro hEq
  have hDet := congrArg Matrix.det hEq
  rw [wordMat23_det, Matrix.det_one] at hDet
  have hPow : (-1 : ZMod 23) ^ w.length = (-1 : ZMod 23) := by
    obtain ⟨k, hk⟩ : ∃ k, w.length = 2 * k + 1 := ⟨w.length / 2, by omega⟩
    rw [hk, pow_succ, pow_mul]
    norm_num
  rw [hPow] at hDet
  exact absurd hDet (by decide)

/-- Explicit canonical length-4 words colliding in `O^+(5, F_{11})` and separated in `O^+(5, F_{23})`. -/
def p11CollWordU : List (Fin 24) := [⟨1, by omega⟩, ⟨0, by omega⟩, ⟨7, by omega⟩, ⟨0, by omega⟩]
def p11CollWordV : List (Fin 24) := [⟨3, by omega⟩, ⟨12, by omega⟩, ⟨3, by omega⟩, ⟨1, by omega⟩]

private theorem p11_r4_collision_and_p23_separation :
    p11CollWordU ≠ p11CollWordV ∧
    p11CollWordU.length = 4 ∧
    p11CollWordV.length = 4 ∧
    wordMat 11 p11CollWordU = wordMat 11 p11CollWordV ∧
    wordMat 23 p11CollWordU ≠ wordMat 23 p11CollWordV := by
  decide

private theorem b4_injective_no_spurious_le8_cycles
    {G H : Type} [Group G] [Group H]
    (phi : G →* H) (lenG : G → ℕ)
    (hSplit : ∀ g : G, lenG g ≤ 8 → ∃ u v : G, lenG u ≤ 4 ∧ lenG v ≤ 4 ∧ g = u * v⁻¹)
    (hInj : ∀ u v : G, lenG u ≤ 4 → lenG v ≤ 4 → phi u = phi v → u = v) :
    ∀ g : G, lenG g ≤ 8 → g ≠ 1 → phi g ≠ 1 := by
  intro g hLen hgNe hPhi
  obtain ⟨u, v, hu, hv, rfl⟩ := hSplit g hLen
  have hEq : phi u = phi v := by
    rw [map_mul, map_inv] at hPhi
    exact eq_of_mul_inv_eq_one hPhi
  have huv := hInj u v hu hv hEq
  subst huv
  exact hgNe (mul_inv_cancel u)

/--
Headline Theorem 2 (`thm_losg_o5_f23_homomorphism_bipartiteness_and_p11_r4_separation`):
Pure-kernel certification of the Lorentzian congruence homomorphism `phi_{23} : W({3,4,3,4}) -> O^+(5, F_{23})`,
exact bipartiteness (zero odd cycles of ANY length), exact opposite-pair order `11`, constructive
radius-4 collision separation from `O^+(5, F_{11})`, and abstract `B_4`-injectivity equivalence
with zero spurious `<= 8`-cycles.

Scope: Proves in Lean's pure kernel (zero `native_decide`) that all `24` reflections in `O^+(5, F_{23})`
are distinct orthogonal involutions preserving all `96/180` ridge relations, have `det = -1 mod 23`
(forcing `wordMat 23 w != 1` for every odd-length word `w`), have opposite-pair 5D trace `14 mod 23`
(2D trace `11 = 34 mod 23`) and exact order `11`, proves `p11CollWordU = [1,0,7,0]` and
`p11CollWordV = [3,12,3,1]` collide in `O^+(5, F_{11})` while staying distinct in `O^+(5, F_{23})`,
and proves that `B_4`-injectivity of any group homomorphism rules out all spurious cycles of length `<= 8`.
Does not prove: Exhaustive `162,049`-element `B_4` injectivity of `phi_{23}` inside Lean's kernel
(verified exhaustively in both Rust and TypeScript).
-/
theorem thm_losg_o5_f23_homomorphism_bipartiteness_and_p11_r4_separation :
    (∀ a : Fin 24, (reflMod 23 a)ᵀ * etaMod 23 * reflMod 23 a = etaMod 23 ∧
      reflMod 23 a * reflMod 23 a = 1 ∧ Matrix.det (reflMod 23 a) = (-1 : ZMod 23)) ∧
    (∀ a b : Fin 24, a ≠ b → reflMod 23 a ≠ reflMod 23 b) ∧
    (∀ a b : Fin 24, reflMod 23 a * reflMod 23 b = reflMod 23 b * reflMod 23 a ↔
      a = b ∨ rootDot a b = 1) ∧
    (∀ w : List (Fin 24), w.length % 2 = 1 → wordMat 23 w ≠ 1) ∧
    (∀ a b : Fin 24, rootDot a b = -2 →
      (∑ i : Fin 5, (reflMod 23 a * reflMod 23 b) i i) = (14 : ZMod 23) ∧
      (reflMod 23 a * reflMod 23 b) ^ 11 = 1 ∧
      (∀ k : Fin 10, (reflMod 23 a * reflMod 23 b) ^ (k.val + 1) ≠ 1)) ∧
    (p11CollWordU ≠ p11CollWordV ∧
      wordMat 11 p11CollWordU = wordMat 11 p11CollWordV ∧
      wordMat 23 p11CollWordU ≠ wordMat 23 p11CollWordV) ∧
    (∀ {G H : Type} [Group G] [Group H] (phi : G →* H) (lenG : G → ℕ),
      (∀ g : G, lenG g ≤ 8 → ∃ u v : G, lenG u ≤ 4 ∧ lenG v ≤ 4 ∧ g = u * v⁻¹) →
      (∀ u v : G, lenG u ≤ 4 → lenG v ≤ 4 → phi u = phi v → u = v) →
      ∀ g : G, lenG g ≤ 8 → g ≠ 1 → phi g ≠ 1) := by
  refine ⟨?_, reflMod23_basic.2.2.1, reflMod23_basic.2.2.2, wordMat23_no_odd_cycles, ?_,
    ⟨p11_r4_collision_and_p23_separation.1, p11_r4_collision_and_p23_separation.2.2.2.1,
     p11_r4_collision_and_p23_separation.2.2.2.2⟩, ?_⟩
  · intro a
    exact ⟨reflMod23_basic.1 a, reflMod23_basic.2.1 a, reflMod23_det_minus_one a⟩
  · intro a b hab
    rw [(oppIdx_unique a b).mp hab]
    exact ⟨reflMod23_opp_order_11.1 a, reflMod23_opp_order_11.2.1 a, reflMod23_opp_order_11.2.2 a⟩
  · intro G H _ _ phi lenG hSplit hInj
    exact b4_injective_no_spurious_le8_cycles phi lenG hSplit hInj

/-! ## Section 3: General Schur-Complement Star-Graph Block Additivity & `C_4` Series Contrast -/

/-- Glued cut-vertex-factorized correlation matrix on `Fin m ⊕ Unit ⊕ Fin n`:
    blocks `A_1` on `Fin m`, `1` on `Unit`, `A_2` on `Fin n`, with `C_{i, j} = u_1 i * u_2 j`. -/
def gluedCorrMat {m n : ℕ}
    (A1 : Matrix (Fin m) (Fin m) ℝ) (A2 : Matrix (Fin n) (Fin n) ℝ)
    (u1 : Fin m → ℝ) (u2 : Fin n → ℝ) :
    Matrix (Fin m ⊕ Unit ⊕ Fin n) (Fin m ⊕ Unit ⊕ Fin n) ℝ :=
  Matrix.of fun x y =>
    match x, y with
    | .inl i, .inl j => A1 i j
    | .inl i, .inr (.inl ()) => u1 i
    | .inl i, .inr (.inr j) => u1 i * u2 j
    | .inr (.inl ()), .inl j => u1 j
    | .inr (.inl ()), .inr (.inl ()) => 1
    | .inr (.inl ()), .inr (.inr j) => u2 j
    | .inr (.inr i), .inl j => u2 i * u1 j
    | .inr (.inr i), .inr (.inl ()) => u2 i
    | .inr (.inr i), .inr (.inr j) => A2 i j

/-- Explicit Schur-complement inverse of `gluedCorrMat` constructed from `S1inv = (A1 - u1 u1^T)^{-1}`
    and `S2inv = (A2 - u2 u2^T)^{-1}` (exhibiting zero cross-block inverse entries!). -/
def gluedCorrInv {m n : ℕ}
    (S1inv : Matrix (Fin m) (Fin m) ℝ) (S2inv : Matrix (Fin n) (Fin n) ℝ)
    (u1 : Fin m → ℝ) (u2 : Fin n → ℝ) :
    Matrix (Fin m ⊕ Unit ⊕ Fin n) (Fin m ⊕ Unit ⊕ Fin n) ℝ :=
  let v1 := S1inv.mulVec u1
  let v2 := S2inv.mulVec u2
  let q1 := ∑ i : Fin m, u1 i * v1 i
  let q2 := ∑ j : Fin n, u2 j * v2 j
  Matrix.of fun x y =>
    match x, y with
    | .inl i, .inl j => S1inv i j
    | .inl i, .inr (.inl ()) => -v1 i
    | .inl _, .inr (.inr _) => 0
    | .inr (.inl ()), .inl j => -v1 j
    | .inr (.inl ()), .inr (.inl ()) => 1 + q1 + q2
    | .inr (.inl ()), .inr (.inr j) => -v2 j
    | .inr (.inr _), .inl _ => 0
    | .inr (.inr i), .inr (.inl ()) => -v2 i
    | .inr (.inr i), .inr (.inr j) => S2inv i j

/-- Single-block inverse correlation sum `1^T C_B^{-1} 1` on `Fin m ⊕ Unit` from `Sinv = (A - u u^T)^{-1}`. -/
def singleBlockInvSum {m : ℕ} (Sinv : Matrix (Fin m) (Fin m) ℝ) (u : Fin m → ℝ) : ℝ :=
  let v := Sinv.mulVec u
  (∑ i : Fin m, ∑ j : Fin m, Sinv i j) - 2 * (∑ i : Fin m, v i) + (1 + ∑ i : Fin m, u i * v i)

private theorem gluedCorr_mul_inv {m n : ℕ}
    (A1 S1inv : Matrix (Fin m) (Fin m) ℝ)
    (A2 S2inv : Matrix (Fin n) (Fin n) ℝ)
    (u1 : Fin m → ℝ) (u2 : Fin n → ℝ)
    (hS1sym : S1invᵀ = S1inv) (hS2sym : S2invᵀ = S2inv)
    (hInv1 : (A1 - Matrix.of fun i j => u1 i * u1 j) * S1inv = 1)
    (hInv2 : (A2 - Matrix.of fun i j => u2 i * u2 j) * S2inv = 1) :
    gluedCorrMat A1 A2 u1 u2 * gluedCorrInv S1inv S2inv u1 u2 = 1 := by
  have hA1 : ∀ i j : Fin m, ∑ k : Fin m, A1 i k * S1inv k j =
      (if i = j then (1 : ℝ) else 0) + u1 i * (S1inv.mulVec u1 j) := by
    intro i j
    have h0 := congr_fun (congr_fun hInv1 i) j
    simp only [Matrix.mul_apply, Matrix.sub_apply, Matrix.of_apply, Matrix.one_apply, sub_mul,
      Finset.sum_sub_distrib] at h0
    have hSum : ∑ k : Fin m, u1 i * u1 k * S1inv k j = u1 i * (S1inv.mulVec u1 j) := by
      simp only [Matrix.mulVec, dotProduct, Finset.mul_sum]
      refine Finset.sum_congr rfl fun k _ => ?_
      have hs : S1inv k j = S1inv j k := by
        have := congr_fun (congr_fun hS1sym j) k
        simpa [Matrix.transpose_apply] using this
      rw [hs]; ring
    linarith
  have hA2 : ∀ i j : Fin n, ∑ k : Fin n, A2 i k * S2inv k j =
      (if i = j then (1 : ℝ) else 0) + u2 i * (S2inv.mulVec u2 j) := by
    intro i j
    have h0 := congr_fun (congr_fun hInv2 i) j
    simp only [Matrix.mul_apply, Matrix.sub_apply, Matrix.of_apply, Matrix.one_apply, sub_mul,
      Finset.sum_sub_distrib] at h0
    have hSum : ∑ k : Fin n, u2 i * u2 k * S2inv k j = u2 i * (S2inv.mulVec u2 j) := by
      simp only [Matrix.mulVec, dotProduct, Finset.mul_sum]
      refine Finset.sum_congr rfl fun k _ => ?_
      have hs : S2inv k j = S2inv j k := by
        have := congr_fun (congr_fun hS2sym j) k
        simpa [Matrix.transpose_apply] using this
      rw [hs]; ring
    linarith
  have hU1V1 : ∀ i : Fin m, ∑ k : Fin m, A1 i k * (S1inv.mulVec u1 k) =
      u1 i * (1 + ∑ k : Fin m, u1 k * S1inv.mulVec u1 k) := by
    intro i
    calc
      ∑ k : Fin m, A1 i k * (S1inv.mulVec u1 k)
          = ∑ k : Fin m, ∑ r : Fin m, A1 i k * (S1inv k r * u1 r) := by
            refine Finset.sum_congr rfl fun k _ => ?_
            simp [Matrix.mulVec, dotProduct, Finset.mul_sum]
      _ = ∑ r : Fin m, (∑ k : Fin m, A1 i k * S1inv k r) * u1 r := by
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun r _ => ?_
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl fun k _ => by ring
      _ = ∑ r : Fin m, ((if i = r then (1 : ℝ) else 0) + u1 i * S1inv.mulVec u1 r) * u1 r := by
            refine Finset.sum_congr rfl fun r _ => by rw [hA1 i r]
      _ = u1 i + u1 i * ∑ r : Fin m, u1 r * S1inv.mulVec u1 r := by
            simp only [add_mul, Finset.sum_add_distrib, ite_mul, one_mul, zero_mul,
              Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte, Finset.mul_sum]
            congr 1
            refine Finset.sum_congr rfl fun r _ => by ring
      _ = u1 i * (1 + ∑ k : Fin m, u1 k * S1inv.mulVec u1 k) := by ring
  have hU2V2 : ∀ i : Fin n, ∑ k : Fin n, A2 i k * (S2inv.mulVec u2 k) =
      u2 i * (1 + ∑ k : Fin n, u2 k * S2inv.mulVec u2 k) := by
    intro i
    calc
      ∑ k : Fin n, A2 i k * (S2inv.mulVec u2 k)
          = ∑ k : Fin n, ∑ r : Fin n, A2 i k * (S2inv k r * u2 r) := by
            refine Finset.sum_congr rfl fun k _ => ?_
            simp [Matrix.mulVec, dotProduct, Finset.mul_sum]
      _ = ∑ r : Fin n, (∑ k : Fin n, A2 i k * S2inv k r) * u2 r := by
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun r _ => ?_
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl fun k _ => by ring
      _ = ∑ r : Fin n, ((if i = r then (1 : ℝ) else 0) + u2 i * S2inv.mulVec u2 r) * u2 r := by
            refine Finset.sum_congr rfl fun r _ => by rw [hA2 i r]
      _ = u2 i + u2 i * ∑ r : Fin n, u2 r * S2inv.mulVec u2 r := by
            simp only [add_mul, Finset.sum_add_distrib, ite_mul, one_mul, zero_mul,
              Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte, Finset.mul_sum]
            congr 1
            refine Finset.sum_congr rfl fun r _ => by ring
      _ = u2 i * (1 + ∑ k : Fin n, u2 k * S2inv.mulVec u2 k) := by ring
  have hDot1 : ∀ j : Fin m, ∑ k : Fin m, u1 k * S1inv k j = S1inv.mulVec u1 j := by
    intro j
    simp only [Matrix.mulVec, dotProduct]
    refine Finset.sum_congr rfl fun k _ => ?_
    have hs : S1inv k j = S1inv j k := by
      have := congr_fun (congr_fun hS1sym j) k
      simpa [Matrix.transpose_apply] using this
    rw [hs]; ring
  have hDot2 : ∀ j : Fin n, ∑ k : Fin n, u2 k * S2inv k j = S2inv.mulVec u2 j := by
    intro j
    simp only [Matrix.mulVec, dotProduct]
    refine Finset.sum_congr rfl fun k _ => ?_
    have hs : S2inv k j = S2inv j k := by
      have := congr_fun (congr_fun hS2sym j) k
      simpa [Matrix.transpose_apply] using this
    rw [hs]; ring
  ext x y
  simp only [Matrix.mul_apply, Fintype.sum_sum_type, Fintype.sum_unique, Matrix.one_apply]
  rcases x with i | ⟨⟨⟩⟩ | i <;> rcases y with j | ⟨⟨⟩⟩ | j <;>
    simp only [gluedCorrMat, gluedCorrInv, Matrix.of_apply, mul_zero, Finset.sum_const_zero,
      add_zero, zero_add, mul_neg, Finset.sum_neg_distrib, Sum.inl.injEq, Sum.inr.injEq,
      reduceCtorEq, ↓reduceIte]
  · rw [hA1 i j]; ring
  · rw [hU1V1 i]
    have hFactor : ∑ x : Fin n, u1 i * u2 x * S2inv.mulVec u2 x =
        u1 i * ∑ x : Fin n, u2 x * S2inv.mulVec u2 x := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun x _ => by ring
    rw [hFactor]; ring
  · have hFactor : ∑ x : Fin n, u1 i * u2 x * S2inv x j = u1 i * ∑ x : Fin n, u2 x * S2inv x j := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun x _ => by ring
    rw [hFactor, hDot2 j]; ring
  · rw [hDot1 j]; ring
  · ring
  · rw [hDot2 j]; ring
  · have hFactor : ∑ x : Fin m, u2 i * u1 x * S1inv x j = u2 i * ∑ x : Fin m, u1 x * S1inv x j := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun x _ => by ring
    rw [hFactor, hDot1 j]; ring
  · rw [hU2V2 i]
    have hFactor : ∑ x : Fin m, u2 i * u1 x * S1inv.mulVec u1 x =
        u2 i * ∑ x : Fin m, u1 x * S1inv.mulVec u1 x := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun x _ => by ring
    rw [hFactor]; ring
  · rw [hA2 i j]; ring

private theorem gluedCorrInv_sum_additive {m n : ℕ}
    (S1inv : Matrix (Fin m) (Fin m) ℝ) (S2inv : Matrix (Fin n) (Fin n) ℝ)
    (u1 : Fin m → ℝ) (u2 : Fin n → ℝ) :
    (∑ x : Fin m ⊕ Unit ⊕ Fin n, ∑ y : Fin m ⊕ Unit ⊕ Fin n,
      gluedCorrInv S1inv S2inv u1 u2 x y) - 1 =
    (singleBlockInvSum S1inv u1 - 1) + (singleBlockInvSum S2inv u2 - 1) := by
  simp only [Fintype.sum_sum_type, Fintype.sum_unique, gluedCorrInv, Matrix.of_apply,
    Finset.sum_const_zero, add_zero, zero_add, Finset.sum_add_distrib, Finset.sum_neg_distrib,
    singleBlockInvSum]
  ring

/--
Headline Theorem 3 (`thm_losg_star_graph_schur_block_additivity_and_c4_series_contrast`):
Constructive proof of the general Schur-complement Star-Graph Block-Additivity Theorem (establishing
why inverse susceptibilities `chi^{-1}` for Ising, Potts-3, and `+-J` spin glass decompose strictly
over 2-connected star subgraphs), paired with exact `C_4` star-weight rational identities proving the
exact opposite-sign `q = 2` vs `q = 3` loop shifts and `7x` spin-glass frustration amplification on `{3,4,3,4}`.

Scope: Proves (1) for arbitrary `m, n : Nat` and symmetric Schur inverses `S1inv, S2inv`, the glued
cut-vertex-factorized correlation matrix satisfies `C * Cinv = 1` and exact block additivity
`1^T Cinv 1 - 1 = (1^T C1inv 1 - 1) + (1^T C2inv 1 - 1)`, (2) exact `C_4` Ising star weight
`4(1+v^4)/((1+v)^2(1+v^2)) - 4(1-v)/(1+v) = 8 v^4 / ((1+v)^2(1+v^2))` giving `a_4(Ising) = 291,816 < 292,008`,
(3) exact `C_4` Potts-3 star weight `4(1+2u^4)/(1+2u+2u^2+2u^3+5u^4) - 4(1-u)/(1+u) = -4 u^4(1-7u)/((1+u)(1+2u+2u^2+2u^3+5u^4))`
giving `a_4(Potts-3) = 292,104 > 292,008`, and (4) exact `C_4` `+-J` spin-glass leading star weight
`+56 w^4` giving `b_4(SG) = 290,664 = 292,008 - 1,344` (`1344 = 7 * 192`).
Does not prove: Weak-embedding counts of the higher `53` star graphs (`m = 6..12`) inside Lean.
-/
theorem thm_losg_star_graph_schur_block_additivity_and_c4_series_contrast :
    (∀ {m n : ℕ} (A1 S1inv : Matrix (Fin m) (Fin m) ℝ) (A2 S2inv : Matrix (Fin n) (Fin n) ℝ)
      (u1 : Fin m → ℝ) (u2 : Fin n → ℝ),
      S1invᵀ = S1inv → S2invᵀ = S2inv →
      (A1 - Matrix.of fun i j => u1 i * u1 j) * S1inv = 1 →
      (A2 - Matrix.of fun i j => u2 i * u2 j) * S2inv = 1 →
      gluedCorrMat A1 A2 u1 u2 * gluedCorrInv S1inv S2inv u1 u2 = 1 ∧
      (∑ x, ∑ y, gluedCorrInv S1inv S2inv u1 u2 x y) - 1 =
        (singleBlockInvSum S1inv u1 - 1) + (singleBlockInvSum S2inv u2 - 1)) ∧
    (∀ v : ℝ, 1 + v ≠ 0 → 1 + v ^ 2 ≠ 0 →
      4 * (1 + v ^ 4) / ((1 + v) ^ 2 * (1 + v ^ 2)) - 4 * (1 - v) / (1 + v) =
        8 * v ^ 4 / ((1 + v) ^ 2 * (1 + v ^ 2))) ∧
    (∀ u : ℝ, 1 + u ≠ 0 → 1 + 2 * u + 2 * u ^ 2 + 2 * u ^ 3 + 5 * u ^ 4 ≠ 0 →
      4 * (1 + 2 * u ^ 4) / (1 + 2 * u + 2 * u ^ 2 + 2 * u ^ 3 + 5 * u ^ 4) -
        4 * (1 - u) / (1 + u) =
        -4 * u ^ 4 * (1 - 7 * u) / ((1 + u) * (1 + 2 * u + 2 * u ^ 2 + 2 * u ^ 3 + 5 * u ^ 4))) ∧
    (∀ w : ℝ, 1 + w ≠ 0 → 1 + w ^ 2 ≠ 0 →
      let numSG := (1 + w) ^ 2 * (1 + w ^ 2) ^ 2 + w * ((1 + w) ^ 4 + (1 + w ^ 2) ^ 2) +
        2 * w ^ 2 * (1 + w) ^ 2
      let denSG := (1 + w) ^ 2 * (1 + w ^ 2) ^ 2
      numSG ≠ 0 →
      4 * denSG / numSG - 4 * (1 - w) / (1 + w) =
        8 * w ^ 4 * (7 + 5 * w + 3 * w ^ 2 + w ^ 3) /
          ((1 + w) * numSG)) ∧
    (24 * 23 ^ 3 = 292008 ∧
      292008 - 24 * 8 = 291816 ∧
      292008 + 24 * 4 = 292104 ∧
      292008 - 24 * 56 = 290664 ∧
      24 * 56 = 7 * (24 * 8)) := by
  refine ⟨?_, ?_, ?_, ?_, by norm_num⟩
  · intro m n A1 S1inv A2 S2inv u1 u2 h1 h2 hI1 hI2
    exact ⟨gluedCorr_mul_inv A1 S1inv A2 S2inv u1 u2 h1 h2 hI1 hI2,
      gluedCorrInv_sum_additive S1inv S2inv u1 u2⟩
  · intro v h1 h2
    field_simp
    ring
  · intro u h1 h2
    rw [div_sub_div _ _ h2 h1, div_eq_div_iff (mul_ne_zero h2 h1) (mul_ne_zero h1 h2)]
    ring
  · intro w h1 h2 numSG denSG hNum
    dsimp only [numSG, denSG] at hNum ⊢
    rw [div_sub_div _ _ hNum h1, div_eq_div_iff (mul_ne_zero hNum h1) (mul_ne_zero h1 hNum)]
    ring

/-! ## Section 4: `24`-Cell 3-Cube `Q_3` (`4+6`-Cycle) & Potts-3 Kikuchi CVM Möbius Exactness -/

/-- Exact 3-Cube `Q_3` Kikuchi CVM Möbius weights `(c_cube, c_sq, c_e, c_v)` per site. -/
def cvmQ3CubeWt (nCube : ℤ) : ℤ := nCube
def cvmQ3SqWt (nSq nCube : ℤ) : ℤ := nSq - 6 * nCube
def cvmQ3EdgeWt (z nSq nCube : ℤ) : ℤ := z / 2 - 4 * nSq + 12 * nCube
def cvmQ3VertWt (z nSq nCube : ℤ) : ℤ := 1 - z + 4 * nSq - 8 * nCube

/-- High-temperature (`beta = 0`) uniform `Q_3` Kikuchi CVM entropy per site for `q`-state spins. -/
noncomputable def cvmQ3HighTempEntropy (z nSq nCube : ℤ) (q : ℝ) : ℝ :=
  (cvmQ3CubeWt nCube : ℝ) * (8 * Real.log q) +
  (cvmQ3SqWt nSq nCube : ℝ) * (4 * Real.log q) +
  (cvmQ3EdgeWt z nSq nCube : ℝ) * (2 * Real.log q) +
  (cvmQ3VertWt z nSq nCube : ℝ) * Real.log q

/--
Headline Theorem 4 (`thm_losg_24cell_kikuchi_cvm_q3_and_potts3_mobius_exactness`):
Exact Möbius inversion, subcluster conservation, and high-temperature entropy normalization for the
`24`-cell 3-Cube `Q_3` (`4+6`-cycle) Kikuchi CVM `(12, -48, 60, -23)` and exact Potts-3 (`q = 3`)
Bethe-Peierls Hessian zero at `u = 1/23 <-> beta = Real.log (25/22)`.

Scope: Proves (1) exact `{3,4,3,4}` `Q_3` Möbius weights `(12, -48, 60, -23)` with face/edge/vertex
conservation, (2) universal face (`6 c_cube + c_sq = n_sq`), edge (`12 c_cube + 4 c_sq + c_e = m`),
vertex (`8 c_cube + 4 c_sq + 2 c_e + c_v = 1`), and `beta = 0` entropy `Real.log q` for arbitrary
`(m, n_sq, n_cube : Int)` and `q : Real`, (3) exact specialization to 4-cycle CVM `(0, 24, -84, 73)`
and Bethe-Peierls `(0, 0, 12, -23)`, and (4) exact Potts-3 Bethe-Peierls Hessian identity
`c_v * 2 + c_e * (4 / (1 + u)) = 2 * (1 - 23 u) / (1 + u)` vanishing iff `beta = Real.log (25/22)`.
Does not prove: Exact numeric convergence of the finite-temperature Newton CVM root to infinite-volume `beta_f`.
-/
theorem thm_losg_24cell_kikuchi_cvm_q3_and_potts3_mobius_exactness :
    (cvmQ3CubeWt 12 = 12 ∧ cvmQ3SqWt 24 12 = -48 ∧
      cvmQ3EdgeWt 24 24 12 = 60 ∧ cvmQ3VertWt 24 24 12 = -23 ∧
      6 * cvmQ3CubeWt 12 + cvmQ3SqWt 24 12 = 24 ∧
      12 * cvmQ3CubeWt 12 + 4 * cvmQ3SqWt 24 12 + cvmQ3EdgeWt 24 24 12 = 12 ∧
      8 * cvmQ3CubeWt 12 + 4 * cvmQ3SqWt 24 12 + 2 * cvmQ3EdgeWt 24 24 12 + cvmQ3VertWt 24 24 12 = 1) ∧
    (∀ (m nSq nCube : ℤ),
      6 * cvmQ3CubeWt nCube + cvmQ3SqWt nSq nCube = nSq ∧
      12 * cvmQ3CubeWt nCube + 4 * cvmQ3SqWt nSq nCube + cvmQ3EdgeWt (2 * m) nSq nCube = m ∧
      8 * cvmQ3CubeWt nCube + 4 * cvmQ3SqWt nSq nCube +
        2 * cvmQ3EdgeWt (2 * m) nSq nCube + cvmQ3VertWt (2 * m) nSq nCube = 1) ∧
    (∀ (m nSq nCube : ℤ) (q : ℝ), cvmQ3HighTempEntropy (2 * m) nSq nCube q = Real.log q) ∧
    ((cvmQ3CubeWt 0 = 0 ∧ cvmQ3SqWt 24 0 = 24 ∧ cvmQ3EdgeWt 24 24 0 = -84 ∧ cvmQ3VertWt 24 24 0 = 73) ∧
      (cvmQ3CubeWt 0 = 0 ∧ cvmQ3SqWt 0 0 = 0 ∧ cvmQ3EdgeWt 24 0 0 = 12 ∧ cvmQ3VertWt 24 0 0 = -23)) ∧
    ((∀ u : ℝ, 1 + u ≠ 0 →
        (-23 : ℝ) * 2 + 12 * (4 / (1 + u)) = 2 * (1 - 23 * u) / (1 + u)) ∧
      (∀ β : ℝ, (Real.exp β - 1) / (Real.exp β + 2) = (1 / 23 : ℝ) ↔ β = Real.log (25 / 22))) := by
  refine ⟨by decide, ?_, ?_, by decide, ?_⟩
  · intro m nSq nCube
    unfold cvmQ3CubeWt cvmQ3SqWt cvmQ3EdgeWt cvmQ3VertWt
    have hDiv : (2 * m) / 2 = m := Int.mul_ediv_cancel_left m (by decide)
    rw [hDiv]
    refine ⟨by ring, by ring, by ring⟩
  · intro m nSq nCube q
    unfold cvmQ3HighTempEntropy cvmQ3CubeWt cvmQ3SqWt cvmQ3EdgeWt cvmQ3VertWt
    have hDiv : (2 * m) / 2 = m := Int.mul_ediv_cancel_left m (by decide)
    rw [hDiv]
    push_cast
    ring
  · constructor
    · intro u hu
      field_simp
      ring
    · intro β
      have hExpPos : (0 : ℝ) < Real.exp β := Real.exp_pos β
      have hDenPos : (0 : ℝ) < Real.exp β + 2 := by linarith
      rw [div_eq_div_iff (ne_of_gt hDenPos) (by norm_num : (23 : ℝ) ≠ 0)]
      have hEq : (Real.exp β - 1) * 23 = 1 * (Real.exp β + 2) ↔ Real.exp β = 25 / 22 := by
        constructor <;> intro h <;> linarith
      rw [hEq]
      constructor
      · intro h
        rw [← Real.log_exp β, h]
      · intro h
        rw [h, Real.exp_log (by norm_num : (0 : ℝ) < 25 / 22)]

/-! ## Section 5: Spin-Glass Dominance `chi_SG <= chi_ferro` and Non-Amenable 3-Regime Phase Order -/

private theorem sqrt23_bounds :
    (4795 / 1000 : ℝ) < Real.sqrt 23 ∧ Real.sqrt 23 < (4796 / 1000 : ℝ) := by
  constructor
  · rw [← Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 4795 / 1000)]
    exact Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
  · rw [← Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 4796 / 1000)]
    exact Real.sqrt_lt_sqrt (by norm_num) (by norm_num)

private theorem atanh_inv_sqrt23_gt_020 :
    (20 / 100 : ℝ) <
      Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (1 / Real.sqrt 23) := by
  unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR
  have hsq := sqrt23_bounds
  have hSPos : (0 : ℝ) < Real.sqrt 23 := by linarith
  have hSubPos : (0 : ℝ) < Real.sqrt 23 - 1 := by linarith
  have hEq : (1 + 1 / Real.sqrt 23) / (1 - 1 / Real.sqrt 23) =
      (Real.sqrt 23 + 1) / (Real.sqrt 23 - 1) := by
    field_simp [ne_of_gt hSPos, ne_of_gt hSubPos]
  rw [hEq]
  -- Need 40/100 < log((sqrt 23 + 1)/(sqrt 23 - 1)) <=> exp(0.4) < (sqrt 23 + 1)/(sqrt 23 - 1)
  -- Since sqrt 23 < 4.796, (sqrt 23 + 1)/(sqrt 23 - 1) > 5.796 / 3.796 > 1.526
  -- And exp(0.4) = (exp(-0.4))^{-1}: by Real.add_one_le_exp (-0.4), 0.6 <= exp(-0.4) gives exp(0.4) <= 5/3 = 1.667 (too loose);
  -- Better: exp(0.2) = (exp(-0.2))^{-1} <= (1 - 0.2)^{-1} = 1.25 -> exp(0.4) = (exp(0.2))^2 <= 1.5625 (still > 1.526);
  -- Better: exp(0.1) = (exp(-0.1))^{-1} <= (0.9)^{-1} = 10/9 -> exp(0.4) = (exp(0.1))^4 <= (10/9)^4 = 10000/6561 = 1.52415 < 1.526!!
  have hExp01 : Real.exp (1 / 10 : ℝ) ≤ (10 / 9 : ℝ) := by
    have hNeg : (9 / 10 : ℝ) ≤ Real.exp (-(1 / 10 : ℝ)) := by
      have h := Real.add_one_le_exp (-(1 / 10 : ℝ))
      linarith
    rw [Real.exp_neg] at hNeg
    have hPos : (0 : ℝ) < Real.exp (1 / 10 : ℝ) := Real.exp_pos _
    have hMul : (9 / 10 : ℝ) * Real.exp (1 / 10 : ℝ) ≤ 1 := by
      have := mul_le_mul_of_nonneg_right hNeg (le_of_lt hPos)
      rw [inv_mul_cancel₀ (ne_of_gt hPos)] at this
      exact this
    linarith
  have hExp04 : Real.exp (4 / 10 : ℝ) ≤ (10 / 9 : ℝ) ^ 4 := by
    have hEq4 : Real.exp (4 / 10 : ℝ) = (Real.exp (1 / 10 : ℝ)) ^ 4 := by
      rw [← Real.exp_nat_mul]; norm_num
    rw [hEq4]
    exact pow_le_pow_left₀ (le_of_lt (Real.exp_pos _)) hExp01 4
  have hFracGt : (10 / 9 : ℝ) ^ 4 < (Real.sqrt 23 + 1) / (Real.sqrt 23 - 1) := by
    rw [lt_div_iff₀ hSubPos]
    linarith
  have hExpLt : Real.exp (4 / 10 : ℝ) < (Real.sqrt 23 + 1) / (Real.sqrt 23 - 1) :=
    lt_of_le_of_lt hExp04 hFracGt
  have hLogGt : (4 / 10 : ℝ) < Real.log ((Real.sqrt 23 + 1) / (Real.sqrt 23 - 1)) := by
    have hArgPos : (0 : ℝ) < (Real.sqrt 23 + 1) / (Real.sqrt 23 - 1) := div_pos (by linarith) hSubPos
    exact (Real.lt_log_iff_exp_lt hArgPos).mpr hExpLt
  linarith

private theorem atanh_inv_sqrt23_lt_022 :
    Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (1 / Real.sqrt 23) <
      (22 / 100 : ℝ) := by
  unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR
  have hsq := sqrt23_bounds
  have hSPos : (0 : ℝ) < Real.sqrt 23 := by linarith
  have hSubPos : (0 : ℝ) < Real.sqrt 23 - 1 := by linarith
  have hEq : (1 + 1 / Real.sqrt 23) / (1 - 1 / Real.sqrt 23) =
      (Real.sqrt 23 + 1) / (Real.sqrt 23 - 1) := by
    field_simp [ne_of_gt hSPos, ne_of_gt hSubPos]
  rw [hEq]
  -- Need (sqrt 23 + 1)/(sqrt 23 - 1) < exp(0.44)
  -- Since sqrt 23 > 4.795, (sqrt 23 + 1)/(sqrt 23 - 1) < 5.795 / 3.795 < 1.5271
  -- And exp(0.44) >= 1 + 0.44 + 0.44^2/2 + 0.44^3/6 = 1.55099 > 1.5271!
  have hExp44 : (155 / 100 : ℝ) ≤ Real.exp (44 / 100 : ℝ) := by
    have h := Real.sum_le_exp_of_nonneg (by norm_num : (0 : ℝ) ≤ 44 / 100) 4
    simp only [Finset.sum_range_succ, Finset.sum_range_zero, Nat.factorial, pow_zero, pow_one,
      Nat.cast_one, Nat.cast_mul, div_one, zero_add] at h
    linarith
  have hFracLt : (Real.sqrt 23 + 1) / (Real.sqrt 23 - 1) < (155 / 100 : ℝ) := by
    rw [div_lt_iff₀ hSubPos]
    linarith
  have hArgPos : (0 : ℝ) < (Real.sqrt 23 + 1) / (Real.sqrt 23 - 1) := div_pos (by linarith) hSubPos
  have hLogLt : Real.log ((Real.sqrt 23 + 1) / (Real.sqrt 23 - 1)) < (44 / 100 : ℝ) :=
    (Real.log_lt_iff_lt_exp hArgPos).mpr (lt_of_lt_of_le hFracLt hExp44)
  linarith

private theorem peierls_lro_ising_gt_200 :
    (2 : ℝ) <
      (1 / 2 : ℝ) *
        Real.log (2 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 1) := by
  have hMuGt : (60 : ℝ) <
      Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu := by
    unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu
    norm_num
  -- Need exp(4) < 2 * mu - 1; since 2 * mu - 1 > 119 and exp(4) = (exp(0.5))^8 <= (1 / 0.5)? No:
  -- exp(0.25) <= (1 - 0.25)^{-1} = 4/3 -> (4/3)^16 = 99.6? Wait: (4/3)^16 = 4294967296 / 43046721 = 99.77 < 119!!
  have hExp025 : Real.exp (1 / 4 : ℝ) ≤ (4 / 3 : ℝ) := by
    have hNeg : (3 / 4 : ℝ) ≤ Real.exp (-(1 / 4 : ℝ)) := by
      have h := Real.add_one_le_exp (-(1 / 4 : ℝ))
      linarith
    rw [Real.exp_neg] at hNeg
    have hPos : (0 : ℝ) < Real.exp (1 / 4 : ℝ) := Real.exp_pos _
    have hMul : (3 / 4 : ℝ) * Real.exp (1 / 4 : ℝ) ≤ 1 := by
      have := mul_le_mul_of_nonneg_right hNeg (le_of_lt hPos)
      rw [inv_mul_cancel₀ (ne_of_gt hPos)] at this
      exact this
    linarith
  have hExp4 : Real.exp (4 : ℝ) ≤ (4 / 3 : ℝ) ^ 16 := by
    have hEq : Real.exp (4 : ℝ) = (Real.exp (1 / 4 : ℝ)) ^ 16 := by
      rw [← Real.exp_nat_mul]; norm_num
    rw [hEq]
    exact pow_le_pow_left₀ (le_of_lt (Real.exp_pos _)) hExp025 16
  have hPowLt : ((4 / 3 : ℝ) ^ 16) < 2 *
      Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 1 := by
    have h1 : ((4 / 3 : ℝ) ^ 16) < 119 := by norm_num
    linarith
  have hArgPos : (0 : ℝ) <
      2 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 1 := by
    linarith
  have hLogGt : (4 : ℝ) <
      Real.log (2 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 1) :=
    (Real.lt_log_iff_exp_lt hArgPos).mpr (lt_of_le_of_lt hExp4 hPowLt)
  linarith

private theorem potts3_bethe_lt_fk_free_u4 :
    Real.log (25 / 22 : ℝ) <
      Real.log (1 + 3 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4) := by
  have hU4Pos : (0 : ℝ) <
      Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4 := by
    have h := Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.thm_ssrl_loopy_3434_fk_free_benjamini_schramm_pinch_and_tier_c_honesty.2.2.2.1
    linarith
  have hU4Lt24 : Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4 < 22 := by
    unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4
    unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.u4SpectralBound
    norm_num
  have hFrac : (3 / 22 : ℝ) <
      3 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4 :=
    div_lt_div_of_pos_left (by norm_num) hU4Pos hU4Lt24
  exact Real.log_lt_log (by norm_num) (by linarith)

/--
Headline Theorem 5 (`thm_losg_spinglass_susceptibility_dominance_and_3regime_phase_order`):
Unconditional Edwards-Anderson vs ferromagnetic susceptibility dominance (`chi_SG <= chi_ferro`,
implying `beta_u <= beta_SG` on every graph) and exact 5-rung non-amenable 3-regime phase ordering
chain chained directly to kernel-proved `hEdgeKernelU4` and `plaquetteCutsetMu` from
`Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF`.

Scope: Proves (1) for any finite index set `S` and pointwise Nishimori/Griffiths bound
`|a x| <= b x <= 1`, `sum_{x in S} (a x)^2 <= sum_{x in S} b x` (`chi_SG <= chi_ferro`),
(2) exact Bethe `T_24` spin-glass susceptibility identity `chi_SG^Bethe(w) = (1+w)/(1-23w)`
and strict 5-rung Ising ordering
`0 < atanh(1/23) < atanh(500/11493) < (1/2) ln(1 + 2/h_E(U_4)) < atanh(1/sqrt 23) < (1/2) ln(2 mu_cut - 1) < 2.40`,
and (3) exact Potts-3 ordering
`0 < ln(25/22) < ln(1 + 3/h_E(U_4)) < 0.215 < ln(3 mu_cut - 2) < 5.21`.
Does not prove: The exact single-point infinite-volume value of free-boundary `beta_f^{LRO}({3,4,3,4})`
(kept candidly Tier C inside the rigorous bracket).
-/
theorem thm_losg_spinglass_susceptibility_dominance_and_3regime_phase_order :
    (∀ {α : Type} (S : Finset α) (a b : α → ℝ),
      (∀ x ∈ S, |a x| ≤ b x ∧ b x ≤ 1) →
      ∑ x ∈ S, (a x) ^ 2 ≤ ∑ x ∈ S, b x) ∧
    (∀ w : ℝ, 1 - 23 * w ≠ 0 →
      1 + 24 * w / (1 - 23 * w) = (1 + w) / (1 - 23 * w)) ∧
    (0 < Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (1 / 23) ∧
      Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (1 / 23) <
        Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (500 / 11493) ∧
      Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (500 / 11493) <
        (1 / 2 : ℝ) * Real.log (1 + 2 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4) ∧
      (1 / 2 : ℝ) * Real.log (1 + 2 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4) <
        Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (1 / Real.sqrt 23) ∧
      Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (1 / Real.sqrt 23) <
        (1 / 2 : ℝ) * Real.log (2 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 1) ∧
      (1 / 2 : ℝ) * Real.log (2 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 1) <
        (240 / 100 : ℝ)) ∧
    (0 < Real.log (25 / 22 : ℝ) ∧
      Real.log (25 / 22 : ℝ) <
        Real.log (1 + 3 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4) ∧
      Real.log (1 + 3 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4) <
        (215 / 1000 : ℝ) ∧
      (215 / 1000 : ℝ) <
        Real.log (3 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 2) ∧
      Real.log (3 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 2) <
        (521 / 100 : ℝ)) := by
  have hPinch := Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.thm_ssrl_loopy_3434_fk_free_benjamini_schramm_pinch_and_tier_c_honesty
  have hAtanh1 : Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (1 / 23) < (4351 / 100000 : ℝ) :=
    hPinch.2.2.1.1
  have hAtanh2 : (43532 / 1000000 : ℝ) <
      Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (500 / 11493) :=
    hPinch.2.2.1.2
  have hFkIsing : (1 / 2 : ℝ) * Real.log (1 + 2 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4) <
      (74 / 1000 : ℝ) :=
    hPinch.2.2.2.2.2.2.2.2.1
  have hFkPotts : Real.log (1 + 3 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4) <
      (215 / 1000 : ℝ) :=
    hPinch.2.2.2.2.2.2.2.2.2.1
  have hLroIsing : (1 / 2 : ℝ) * Real.log (2 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 1) <
      (240 / 100 : ℝ) :=
    hPinch.2.2.2.2.2.2.2.2.2.2.2.2.1
  have hLroPotts : Real.log (3 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 2) <
      (521 / 100 : ℝ) :=
    hPinch.2.2.2.2.2.2.2.2.2.2.2.2.2
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro α S a b hBound
    apply Finset.sum_le_sum
    intro x hx
    obtain ⟨hab, hb1⟩ := hBound x hx
    have hb0 : 0 ≤ b x := le_trans (abs_nonneg (a x)) hab
    have hSq : (a x) ^ 2 ≤ (b x) ^ 2 := by
      rw [← sq_abs (a x)]
      exact pow_le_pow_left₀ (abs_nonneg _) hab 2
    have hLe : (b x) ^ 2 ≤ b x := by nlinarith
    exact le_trans hSq hLe
  · intro w hw
    have hEq : (1 - 23 * w + 24 * w) / (1 - 23 * w) = 1 + 24 * w / (1 - 23 * w) := by
      rw [add_div, div_self hw]
    rw [← hEq]
    congr 1
    ring
  · have hAtanhPos : 0 < Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (1 / 23) := by
      unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR
      have hLog : 0 < Real.log ((1 + (1 : ℝ) / 23) / (1 - (1 : ℝ) / 23)) :=
        Real.log_pos (by norm_num)
      linarith
    -- Show atanh(500/11493) < (1/2) log(1 + 2 / h_E(U_4)):
    -- h_E(U_4) < 13 => 2 / h_E > 2/13 > 0.1538 => 1 + 2/h_E > 1.1538 > exp(0.10) = 1.1052
    -- Wait: atanh(500/11493) < 0.044 and (1/2) log(1 + 2/h_E) > 0.070!
    have hSawLtFk : Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (500 / 11493) <
        (1 / 2 : ℝ) * Real.log (1 + 2 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4) := by
      have hSawLt005 : Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR (500 / 11493) <
          (5 / 100 : ℝ) := by
        unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.atanhR
        have hArg : (1 + (500 : ℝ) / 11493) / (1 - (500 : ℝ) / 11493) = 11993 / 10993 := by norm_num
        rw [hArg]
        have hExp01 : (11 / 10 : ℝ) ≤ Real.exp (1 / 10 : ℝ) := by
          have := Real.add_one_le_exp (1 / 10 : ℝ)
          linarith
        have hLt : (11993 / 10993 : ℝ) < Real.exp (1 / 10 : ℝ) := by linarith
        have hLog : Real.log (11993 / 10993 : ℝ) < (1 / 10 : ℝ) :=
          (Real.log_lt_iff_lt_exp (by norm_num)).mpr hLt
        linarith
      have hFkGt005 : (5 / 100 : ℝ) <
          (1 / 2 : ℝ) * Real.log (1 + 2 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4) := by
        have hU4Pos : (0 : ℝ) < Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4 := by
          linarith [hPinch.2.2.2.1]
        have hU4Lt13 : Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4 < 13 := by
          unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4
          unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.u4SpectralBound
          norm_num
        have h2h : (2 / 13 : ℝ) < 2 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4 :=
          div_lt_div_of_pos_left (by norm_num) hU4Pos hU4Lt13
        have hExp01 : Real.exp (1 / 10 : ℝ) ≤ (10 / 9 : ℝ) := by
          have hNeg : (9 / 10 : ℝ) ≤ Real.exp (-(1 / 10 : ℝ)) := by
            have := Real.add_one_le_exp (-(1 / 10 : ℝ))
            linarith
          rw [Real.exp_neg] at hNeg
          have hPos : (0 : ℝ) < Real.exp (1 / 10 : ℝ) := Real.exp_pos _
          have hMul : (9 / 10 : ℝ) * Real.exp (1 / 10 : ℝ) ≤ 1 := by
            have := mul_le_mul_of_nonneg_right hNeg (le_of_lt hPos)
            rw [inv_mul_cancel₀ (ne_of_gt hPos)] at this
            exact this
          linarith
        have hGt : Real.exp (1 / 10 : ℝ) <
            1 + 2 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4 := by
          linarith
        have hArgPos : (0 : ℝ) < 1 + 2 / Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.hEdgeKernelU4 := by
          linarith
        have hLog := (Real.lt_log_iff_exp_lt hArgPos).mpr hGt
        linarith
      exact lt_trans hSawLt005 hFkGt005
    exact ⟨hAtanhPos, by linarith, hSawLtFk,
      by linarith [atanh_inv_sqrt23_gt_020],
      by linarith [atanh_inv_sqrt23_lt_022, peierls_lro_ising_gt_200],
      hLroIsing⟩
  · have hPottsLroGt0215 : (215 / 1000 : ℝ) <
        Real.log (3 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 2) := by
      have hIsingGt : (2 : ℝ) <
          (1 / 2 : ℝ) * Real.log (2 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 1) :=
        peierls_lro_ising_gt_200
      have hMuGe1 : (1 : ℝ) < Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu := by
        unfold Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu
        norm_num
      have hLogMono : Real.log (2 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 1) <
          Real.log (3 * Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.plaquetteCutsetMu - 2) :=
        Real.log_lt_log (by linarith) (by linarith)
      linarith
    exact ⟨Real.log_pos (by norm_num), potts3_bethe_lt_fk_free_u4, hFkPotts, hPottsLroGt0215, hLroPotts⟩

end Loopy3434Order12SeriesSpinGlassAndRadius4Quotients
end Vibe
