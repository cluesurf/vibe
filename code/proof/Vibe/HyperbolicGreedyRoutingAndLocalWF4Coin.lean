module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Rat.Defs
public import Mathlib.Topology.Order.IntermediateValue
public import Vibe.CoxeterTransport

import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Hyperbolic Greedy Routing, Horosphere Isometry, and Site-Local `W(F_4)` Coin

Machine-checked Lean `4.35.0` + Mathlib `v4.35.0` formalization proving three headline theorems:

1. `Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin.thm_hgrc_greedy_wall_pairing_and_horosphere_isometry`:
   Certifies right-angled Coxeter commutation on the 24-cell commutation graph `Gamma_24`, its
   exact Gram-pair distribution `(96, 72, 96, 12)` and clique counts `(24, 96, 96, 0)`, the
   symbolic separating-wall greedy descent identity
   `2 B(k_a c_0, y) - 2 B(c_0, y) = 4 B(n_a, y)` for all `y : Vec5` and `a : Fin 24`, the exact
   `Z^3 -> O^+(4,1)` parabolic horosphere translation group homomorphism over `Z[sqrt 2]`
   `T(x, y, z) = u_1^x u_2^y u_3^z` satisfying
   `-2 B(c_0, T(x, y, z) c_0) = 2 + 4 (x^2 + y^2 + z^2)` and `2 B(T(x, y, z) c_0, v) = -2` for
   all `x y z : Int`, and the exact Cartier-Foata / Charney-Davis growth generating series
   `(1 - 21 t + 51 t^2 - 23 t^3) W(t) = (1 + t)^3` (`s_0..s_4 = 1, 24, 456, 8376, 153192`).
2. `Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin.thm_hgrc_local_wf4_coin_3x3_reduction_and_isotropy`:
   Constructs the 5 exact rational `24 x 24` spectral projectors `Pi_1, Pi_2, Pi_9, Pi_4, Pi_8`
   of the `W(F_4)` association scheme on the 24 `D_4` roots, proves pairwise orthogonality,
   idempotence, exact traces `(1, 2, 9, 4, 8)`, completeness, and `W(F_4)`-equivariance under the
   4 simple reflections, proves the exact symbolic Clebsch-Gordan selection zeros and `O(4)`-isotropic
   matrix elements `||Pi_4 H_shift |1>||^2 = |k|^2 / 4` and `||Pi_9 H_shift |e_4>||^2 = |k|^2 / 4`,
   derives the exact closed-form `3 x 3` dispersion formulas `c_2 = (1/8) cot M`,
   `R_local(M) = tan M / M`, `rho_local(M, phi_9) = M cot M - (1/3) M tan M - M cot((M - phi_9)/2)`,
   proves the parameter-free `phi_9 = pi` bound (`0 < 1 - rho < M^2 / 5`, over `10x` tighter than
   the global cross-line mixer), proves existence of the exact finite-`M` relativistic phase
   `phi_9*(M)` achieving `rho_local(M, phi_9*(M)) = 1`, and proves the rank-1 negative control
   `rho_local(M, -M) = -(1/3) M tan M -> 0`.
3. `Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin.thm_hgrc_collins_perez_rapidity_divergence`:
   Formalizes the exact elementary hyperboloid antiderivative and exponential boost-breaking bound
   `(1/96) exp(4 eta) <= W_31(eta) <= (1/48) exp(4 eta)` for all `eta >= 1` showing why finite
   rapidity cutoffs on discrete Lorentzian hyperboloids break boost invariance exponentially,
   together with the exact fixed-spatial-cutoff `1 / (24 pi^2)` Collins-Perez surface-term identity.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicGreedyRoutingAndLocalWF4Coin

open Matrix

/-! ## Section 0: Local `ZSqrt2`, `Finset`, and Trigonometric/Hyperbolic Derivative Helpers -/

private theorem z2_a_zero : (0 : ZSqrt2).a = 0 := rfl
private theorem z2_b_zero : (0 : ZSqrt2).b = 0 := rfl
private theorem z2_a_add (x y : ZSqrt2) : (x + y).a = x.a + y.a := rfl
private theorem z2_b_add (x y : ZSqrt2) : (x + y).b = x.b + y.b := rfl
private theorem z2_a_sub (x y : ZSqrt2) : (x - y).a = x.a - y.a := rfl
private theorem z2_b_sub (x y : ZSqrt2) : (x - y).b = x.b - y.b := rfl
private theorem z2_a_neg (x : ZSqrt2) : (-x).a = -x.a := rfl
private theorem z2_b_neg (x : ZSqrt2) : (-x).b = -x.b := rfl
private theorem z2_a_mul (x y : ZSqrt2) : (x * y).a = x.a * y.a + 2 * x.b * y.b := rfl
private theorem z2_b_mul (x y : ZSqrt2) : (x * y).b = x.a * y.b + x.b * y.a := rfl

private theorem z2_scale_eq_mul (k : ℤ) (x : ZSqrt2) :
    ZSqrt2.scale k x = ZSqrt2.ofInt k * x := by
  ext <;> simp [ZSqrt2.scale, ZSqrt2.ofInt, z2_a_mul, z2_b_mul]

private theorem sum_div_eq {ι K : Type*} [DivisionRing K] (s : Finset ι) (f : ι → K) (c : K) :
    (∑ i ∈ s, f i / c) = (∑ i ∈ s, f i) / c := by
  simp_rw [div_eq_mul_inv]
  rw [Finset.sum_mul]

private theorem hasDerivAt_sinh_local (x : ℝ) : HasDerivAt Real.sinh (Real.cosh x) x := by
  have h1 : Real.sinh = fun t : ℝ => (Real.exp t - Real.exp (-t)) / 2 := by
    funext t; exact Real.sinh_eq t
  rw [h1, Real.cosh_eq]
  have hNeg : HasDerivAt (fun t : ℝ => Real.exp (-t)) (-Real.exp (-x)) x := by
    have h := (Real.hasDerivAt_exp (-x)).comp x (hasDerivAt_neg x)
    refine h.congr_deriv ?_; ring
  have hSub := ((Real.hasDerivAt_exp x).sub hNeg).div_const 2
  refine hSub.congr_deriv ?_; ring

private theorem hasDerivAt_cosh_local (x : ℝ) : HasDerivAt Real.cosh (Real.sinh x) x := by
  have h1 : Real.cosh = fun t : ℝ => (Real.exp t + Real.exp (-t)) / 2 := by
    funext t; exact Real.cosh_eq t
  rw [h1, Real.sinh_eq]
  have hNeg : HasDerivAt (fun t : ℝ => Real.exp (-t)) (-Real.exp (-x)) x := by
    have h := (Real.hasDerivAt_exp (-x)).comp x (hasDerivAt_neg x)
    refine h.congr_deriv ?_; ring
  have hAdd := ((Real.hasDerivAt_exp x).add hNeg).div_const 2
  refine hAdd.congr_deriv ?_; ring

private theorem hasDerivAt_sin_local (x : ℝ) : HasDerivAt Real.sin (Real.cos x) x := by
  have hOfR : HasDerivAt (fun t : ℝ => (t : ℂ)) (1 : ℂ) x := by
    have h := Complex.ofRealCLM.hasFDerivAt.comp_hasDerivAt x (hasDerivAt_id x)
    exact h
  have hC : HasDerivAt (fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I))
      (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) x := by
    have hLin : HasDerivAt (fun t : ℝ => (t : ℂ) * Complex.I) (1 * Complex.I) x :=
      hOfR.mul_const Complex.I
    have h := (Complex.hasDerivAt_exp ((x : ℂ) * Complex.I)).comp x hLin
    refine h.congr_deriv ?_; ring
  have hIm := Complex.imCLM.hasFDerivAt.comp_hasDerivAt x hC
  have hFn : (⇑Complex.imCLM ∘ fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I)) = Real.sin := by
    funext t
    change (Complex.exp ((t : ℂ) * Complex.I)).im = Real.sin t
    rw [Complex.exp_mul_I]
    simp [Real.sin]
  rw [hFn] at hIm
  refine hIm.congr_deriv ?_
  change (Complex.exp ((x : ℂ) * Complex.I) * Complex.I).im = Real.cos x
  rw [Complex.exp_mul_I]
  simp [Real.cos]

private theorem hasDerivAt_cos_local (x : ℝ) : HasDerivAt Real.cos (-Real.sin x) x := by
  have hOfR : HasDerivAt (fun t : ℝ => (t : ℂ)) (1 : ℂ) x := by
    have h := Complex.ofRealCLM.hasFDerivAt.comp_hasDerivAt x (hasDerivAt_id x)
    exact h
  have hC : HasDerivAt (fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I))
      (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) x := by
    have hLin : HasDerivAt (fun t : ℝ => (t : ℂ) * Complex.I) (1 * Complex.I) x :=
      hOfR.mul_const Complex.I
    have h := (Complex.hasDerivAt_exp ((x : ℂ) * Complex.I)).comp x hLin
    refine h.congr_deriv ?_; ring
  have hRe := Complex.reCLM.hasFDerivAt.comp_hasDerivAt x hC
  have hFn : (⇑Complex.reCLM ∘ fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I)) = Real.cos := by
    funext t
    change (Complex.exp ((t : ℂ) * Complex.I)).re = Real.cos t
    rw [Complex.exp_mul_I]
    simp [Real.cos]
  rw [hFn] at hRe
  refine hRe.congr_deriv ?_
  change (Complex.exp ((x : ℂ) * Complex.I) * Complex.I).re = -Real.sin x
  rw [Complex.exp_mul_I]
  simp [Real.sin]

/-! ## Section 1: Right-Angled Commutation, Separating-Wall Greedy Descent, Horosphere Isometry, and RACG Growth -/

/-- Exact fast evaluation of `2 B(u, v)` using `twiceGramVecFast`. -/
def twiceFormFast (u v : Vec5) : ZSqrt2 :=
  dot5 u (twiceGramVecFast v)

private theorem twiceFormFast_eq (u v : Vec5) : twiceFormFast u v = twiceForm u v := by
  unfold twiceFormFast twiceForm
  rw [mat5Vec_twiceGram_eq_fast]

/-- Exact symbolic commutation theorem for right-angled reflections in `O(4,1)` over `Z[sqrt 2]`:
    whenever `2 B(u, v) = 0`, `F_u F_v = F_v F_u`. -/
private theorem reflectionIn_comm_of_orth (u v : Vec5) (huv : twiceForm u v = ZSqrt2.zero) :
    mat5Mul (reflectionIn u) (reflectionIn v) = mat5Mul (reflectionIn v) (reflectionIn u) := by
  have hRefl : ∀ n : Vec5,
      Matrix.of (reflectionIn n) = 1 - Matrix.vecMulVec n ((Matrix.of twiceGram).mulVec n) := by
    intro n
    apply Matrix.ext
    intro i j
    simp only [Matrix.of_apply, reflectionIn, mat5Vec_eq_mulVec, Matrix.sub_apply,
      Matrix.vecMulVec_apply, Matrix.one_apply, mat5Id]
    split_ifs <;> rfl
  have hSym : (Matrix.of twiceGram)ᵀ = Matrix.of twiceGram := by
    rw [← toMat5_transpose]
    exact congrArg Matrix.of thm_coxeter_gram_and_center.1
  set G : Matrix (Fin 5) (Fin 5) ZSqrt2 := Matrix.of twiceGram
  set ru : Vec5 := G.mulVec u
  set rv : Vec5 := G.mulVec v
  have hDotUV : dotProduct u rv = 0 := by
    change dotProduct u ((Matrix.of twiceGram).mulVec v) = 0
    rw [← mat5Vec_eq_mulVec, ← dot5_eq_dot]
    exact huv
  have hDotRU : dotProduct ru v = 0 := by
    calc dotProduct (G.mulVec u) v
        = dotProduct u (Gᵀ.mulVec v) := by
            rw [dotProduct_comm, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, dotProduct_comm]
      _ = dotProduct u rv := by rw [hSym]
      _ = 0 := hDotUV
  have hDotRV : dotProduct rv u = 0 := by
    rw [dotProduct_comm]
    exact hDotUV
  have hZero1 : Matrix.vecMulVec u ru * Matrix.vecMulVec v rv = 0 := by
    apply Matrix.ext
    intro i j
    simp only [Matrix.mul_apply, Matrix.vecMulVec_apply, Matrix.zero_apply]
    have hFac : (∑ k : Fin 5, u i * ru k * (v k * rv j)) = u i * dotProduct ru v * rv j := by
      rw [dotProduct, Finset.mul_sum, Finset.sum_mul]
      exact Finset.sum_congr rfl fun k _ => by ring
    rw [hFac, hDotRU]
    ring
  have hZero2 : Matrix.vecMulVec v rv * Matrix.vecMulVec u ru = 0 := by
    apply Matrix.ext
    intro i j
    simp only [Matrix.mul_apply, Matrix.vecMulVec_apply, Matrix.zero_apply]
    have hFac : (∑ k : Fin 5, v i * rv k * (u k * ru j)) = v i * dotProduct rv u * ru j := by
      rw [dotProduct, Finset.mul_sum, Finset.sum_mul]
      exact Finset.sum_congr rfl fun k _ => by ring
    rw [hFac, hDotRV]
    ring
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_mul, hRefl u, hRefl v]
  change (1 - Matrix.vecMulVec u ru) * (1 - Matrix.vecMulVec v rv) =
    (1 - Matrix.vecMulVec v rv) * (1 - Matrix.vecMulVec u ru)
  rw [Matrix.sub_mul, Matrix.mul_sub, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_sub, Matrix.mul_sub]
  simp only [one_mul, mul_one, hZero1, hZero2, sub_zero]
  apply Matrix.ext
  intro i j
  simp only [Matrix.sub_apply]
  ring

/-- Boolean adjacency predicate on the 24-cell commutation graph `Gamma_24` (`2 B(n_a, n_b) = 0`). -/
def commAdj24 (a b : Fin 24) : Bool :=
  decide (dot4 (d4RootOf a) (d4RootOf b) = 1)

/-- Exact list of `Gamma_24` neighbors of vertex `a` (always of degree 8). -/
def commNeighbors24 (a : Fin 24) : List (Fin 24) :=
  (List.finRange 24).filter (fun b => commAdj24 a b)

/-- Count of unordered pairs `a < b` with `dot4 (d4RootOf a) (d4RootOf b) = target`. -/
def countGramPairs24 (target : Int) : Nat :=
  ((List.finRange 24).flatMap fun a =>
    (List.finRange 24).filter fun b =>
      decide (a.val < b.val ∧ dot4 (d4RootOf a) (d4RootOf b) = target)).length

/-- Exact unordered triangle count `f_2` on `Gamma_24` using the degree-8 neighbor lists. -/
def countTriangles24 : Nat :=
  ((List.finRange 24).flatMap fun a =>
    (commNeighbors24 a).flatMap fun b =>
      if a.val < b.val then
        (commNeighbors24 a).filter fun c => decide (b.val < c.val) && commAdj24 b c
      else []).length

/-- Exact unordered 4-clique count `f_3` on `Gamma_24` using the degree-8 neighbor lists. -/
def countFourCliques24 : Nat :=
  ((List.finRange 24).flatMap fun a =>
    (commNeighbors24 a).flatMap fun b =>
      if a.val < b.val then
        (commNeighbors24 a).flatMap fun c =>
          if b.val < c.val && commAdj24 b c then
            (commNeighbors24 a).filter fun d =>
              decide (c.val < d.val) && commAdj24 b d && commAdj24 c d
          else []
      else []).length

private theorem no_four_clique_24 :
    ∀ a b c d : Fin 24, a < b → b < c → c < d →
      ¬ (commAdj24 a b = true ∧ commAdj24 a c = true ∧ commAdj24 a d = true ∧
         commAdj24 b c = true ∧ commAdj24 b d = true ∧ commAdj24 c d = true) := by
  have hBool :
      (List.finRange 24).all (fun a =>
        (commNeighbors24 a).all (fun b =>
          if a.val < b.val then
            (commNeighbors24 a).all (fun c =>
              if b.val < c.val && commAdj24 b c then
                (commNeighbors24 a).all (fun d =>
                  if c.val < d.val && commAdj24 b d && commAdj24 c d then false else true)
              else true)
          else true)) = true := by decide
  intro a b c d hab hbc hcd ⟨h1, h2, h3, h4, h5, h6⟩
  have haMem : a ∈ List.finRange 24 := List.mem_finRange a
  have hbMem : b ∈ commNeighbors24 a := by
    unfold commNeighbors24
    exact List.mem_filter.mpr ⟨List.mem_finRange b, h1⟩
  have hcMem : c ∈ commNeighbors24 a := by
    unfold commNeighbors24
    exact List.mem_filter.mpr ⟨List.mem_finRange c, h2⟩
  have hdMem : d ∈ commNeighbors24 a := by
    unfold commNeighbors24
    exact List.mem_filter.mpr ⟨List.mem_finRange d, h3⟩
  have hA := List.all_eq_true.mp hBool a haMem
  have hB := List.all_eq_true.mp hA b hbMem
  have hlt1 : a.val < b.val := hab
  simp only [hlt1, ↓reduceIte] at hB
  have hC := List.all_eq_true.mp hB c hcMem
  have hlt2 : b.val < c.val := hbc
  simp only [hlt2, h4, decide_true, Bool.and_self, ↓reduceIte] at hC
  have hD := List.all_eq_true.mp hC d hdMem
  have hlt3 : c.val < d.val := hcd
  simp only [hlt3, h5, h6, decide_true, Bool.and_self, ↓reduceIte] at hD
  exact Bool.false_ne_true hD

/-- Exact neighbor center formula `k_a c_0 = c_0 + 2 n_a` for every facet `a : Fin 24`. -/
private theorem transport_baseCenter_eq (a : Fin 24) :
    mat5Vec (transport a) baseCenter =
      fun i => baseCenter i + ZSqrt2.scale 2 (facetNormal a i) := by
  have hRefl : Matrix.of (faceReflection a) =
      1 - Matrix.vecMulVec (facetNormal a) ((Matrix.of twiceGram).mulVec (facetNormal a)) := by
    apply Matrix.ext
    intro i j
    simp only [Matrix.of_apply, faceReflection, reflectionIn, mat5Vec_eq_mulVec,
      Matrix.sub_apply, Matrix.vecMulVec_apply, Matrix.one_apply, mat5Id]
    split_ifs <;> rfl
  have hSym : (Matrix.of twiceGram)ᵀ = Matrix.of twiceGram := by
    rw [← toMat5_transpose]
    exact congrArg Matrix.of thm_coxeter_gram_and_center.1
  have hDotC : dotProduct ((Matrix.of twiceGram).mulVec (facetNormal a)) baseCenter = ZSqrt2.ofInt (-2) := by
    calc dotProduct ((Matrix.of twiceGram).mulVec (facetNormal a)) baseCenter
        = dotProduct (facetNormal a) ((Matrix.of twiceGram)ᵀ.mulVec baseCenter) := by
            rw [dotProduct_comm, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, dotProduct_comm]
      _ = twiceForm (facetNormal a) baseCenter := by
            rw [hSym, twiceForm, dot5_eq_dot, mat5Vec_eq_mulVec]
      _ = ZSqrt2.ofInt (-2) := thm_24_facets_geometry.2.2.2.1 a
  unfold transport
  rw [mat5Vec_eq_mulVec, toMat5_mul, ← Matrix.mulVec_mulVec]
  have hZ : (Matrix.of centralInversion).mulVec baseCenter = baseCenter := by
    rw [← mat5Vec_eq_mulVec]
    exact thm_central_inversion_properties.2.2.2.1
  rw [hZ, hRefl, Matrix.sub_mulVec, Matrix.one_mulVec]
  funext i
  set r : Vec5 := (Matrix.of twiceGram).mulVec (facetNormal a)
  simp only [Pi.sub_apply, Matrix.mulVec, dotProduct, Matrix.vecMulVec_apply]
  have hMul : ∑ j : Fin 5, facetNormal a i * r j * baseCenter j =
      facetNormal a i * dotProduct r baseCenter := by
    rw [dotProduct, Finset.mul_sum]
    exact Finset.sum_congr rfl fun j _ => by ring
  rw [hMul, hDotC]
  ext <;> simp only [z2_a_sub, z2_b_sub, z2_a_add, z2_b_add, z2_a_mul, z2_b_mul,
    ZSqrt2.scale, ZSqrt2.ofInt] <;> ring

/-- Exact symbolic greedy Lorentzian step identity:
    `2 B(k_a c_0, y) - 2 B(c_0, y) = 2 * (2 B(n_a, y))` for EVERY `y : Vec5` and EVERY `a : Fin 24`. -/
private theorem greedy_step_wall_pairing (a : Fin 24) (y : Vec5) :
    twiceForm (mat5Vec (transport a) baseCenter) y - twiceForm baseCenter y =
      ZSqrt2.scale 2 (twiceForm (facetNormal a) y) := by
  rw [transport_baseCenter_eq a, z2_scale_eq_mul]
  unfold twiceForm
  rw [dot5_eq_dot, dot5_eq_dot, dot5_eq_dot]
  set w : Vec5 := mat5Vec twiceGram y
  have hLin : dotProduct (fun i => baseCenter i + ZSqrt2.scale 2 (facetNormal a i)) w =
      dotProduct baseCenter w + ZSqrt2.ofInt 2 * dotProduct (facetNormal a) w := by
    simp only [dotProduct, Finset.mul_sum, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [z2_scale_eq_mul]
    ring
  rw [hLin]
  ring

/-- Exact nilpotent generator `N_1 = u_1 - I` of the first `{4,3,4}` cusp axis. -/
def cuspN1 : Mat5
  | ⟨1, _⟩, ⟨0, _⟩ => ⟨1, 0⟩
  | ⟨1, _⟩, ⟨3, _⟩ => ⟨0, -1⟩
  | ⟨1, _⟩, ⟨4, _⟩ => ⟨2, 0⟩
  | ⟨2, _⟩, ⟨0, _⟩ => ⟨0, 1⟩
  | ⟨2, _⟩, ⟨3, _⟩ => ⟨-2, 0⟩
  | ⟨2, _⟩, ⟨4, _⟩ => ⟨0, 2⟩
  | ⟨3, _⟩, ⟨0, _⟩ => ⟨0, 1⟩
  | ⟨3, _⟩, ⟨3, _⟩ => ⟨-2, 0⟩
  | ⟨3, _⟩, ⟨4, _⟩ => ⟨0, 2⟩
  | ⟨4, _⟩, ⟨0, _⟩ => ⟨2, 0⟩
  | ⟨4, _⟩, ⟨3, _⟩ => ⟨0, -1⟩
  | ⟨4, _⟩, ⟨4, _⟩ => ⟨2, 0⟩
  | _, _ => ⟨0, 0⟩

/-- Exact nilpotent generator `N_2 = u_2 - I` of the second `{4,3,4}` cusp axis. -/
def cuspN2 : Mat5
  | ⟨1, _⟩, ⟨0, _⟩ => ⟨1, 0⟩
  | ⟨1, _⟩, ⟨2, _⟩ => ⟨0, -1⟩
  | ⟨1, _⟩, ⟨3, _⟩ => ⟨0, 1⟩
  | ⟨2, _⟩, ⟨0, _⟩ => ⟨0, 1⟩
  | ⟨2, _⟩, ⟨2, _⟩ => ⟨-2, 0⟩
  | ⟨2, _⟩, ⟨3, _⟩ => ⟨2, 0⟩
  | ⟨3, _⟩, ⟨0, _⟩ => ⟨0, 2⟩
  | ⟨3, _⟩, ⟨2, _⟩ => ⟨-2, 0⟩
  | ⟨3, _⟩, ⟨3, _⟩ => ⟨2, 0⟩
  | ⟨4, _⟩, ⟨0, _⟩ => ⟨2, 0⟩
  | ⟨4, _⟩, ⟨2, _⟩ => ⟨0, -1⟩
  | ⟨4, _⟩, ⟨3, _⟩ => ⟨0, 1⟩
  | _, _ => ⟨0, 0⟩

/-- Exact nilpotent generator `N_3 = u_3 - I` of the third `{4,3,4}` cusp axis. -/
def cuspN3 : Mat5
  | ⟨1, _⟩, ⟨0, _⟩ => ⟨1, 0⟩
  | ⟨1, _⟩, ⟨1, _⟩ => ⟨-2, 0⟩
  | ⟨1, _⟩, ⟨2, _⟩ => ⟨0, 1⟩
  | ⟨2, _⟩, ⟨0, _⟩ => ⟨0, 2⟩
  | ⟨2, _⟩, ⟨1, _⟩ => ⟨0, -2⟩
  | ⟨2, _⟩, ⟨2, _⟩ => ⟨2, 0⟩
  | ⟨3, _⟩, ⟨0, _⟩ => ⟨0, 2⟩
  | ⟨3, _⟩, ⟨1, _⟩ => ⟨0, -2⟩
  | ⟨3, _⟩, ⟨2, _⟩ => ⟨2, 0⟩
  | ⟨4, _⟩, ⟨0, _⟩ => ⟨2, 0⟩
  | ⟨4, _⟩, ⟨1, _⟩ => ⟨-2, 0⟩
  | ⟨4, _⟩, ⟨2, _⟩ => ⟨0, 1⟩
  | _, _ => ⟨0, 0⟩

/-- Exact rank-1 nilpotent square matrix `v e_0^T` shared by `N_1^2 = N_2^2 = N_3^2 = 2 v e_0^T`. -/
def cuspV0 : Mat5 :=
  fun i j => if j = ⟨0, by decide⟩ then cuspVertex i else ZSqrt2.zero

/-- Exact parabolic translation `T(x, y, z) = u_1^x u_2^y u_3^z` on the `{4,3,4}` horosphere cusp
    for all `(x, y, z) : Int^3`. -/
def cuspTranslation (x y z : ℤ) : Mat5 :=
  fun i j =>
    mat5Id i j +
    ZSqrt2.scale x (cuspN1 i j) +
    ZSqrt2.scale y (cuspN2 i j) +
    ZSqrt2.scale z (cuspN3 i j) +
    ZSqrt2.scale (x * (x - 1) + y * (y - 1) + z * (z - 1)) (cuspV0 i j)

private theorem toMat5_cuspTranslation (x y z : ℤ) :
    Matrix.of (cuspTranslation x y z) =
      (1 : Matrix (Fin 5) (Fin 5) ZSqrt2) +
      ZSqrt2.ofInt x • Matrix.of cuspN1 +
      ZSqrt2.ofInt y • Matrix.of cuspN2 +
      ZSqrt2.ofInt z • Matrix.of cuspN3 +
      ZSqrt2.ofInt (x * (x - 1) + y * (y - 1) + z * (z - 1)) • Matrix.of cuspV0 := by
  apply Matrix.ext
  intro i j
  simp only [Matrix.of_apply, cuspTranslation, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
    ← z2_scale_eq_mul, ← toMat5_id]

private theorem cuspN_algebra :
    Matrix.of cuspN1 * Matrix.of cuspN1 = ZSqrt2.ofInt 2 • Matrix.of cuspV0 ∧
    Matrix.of cuspN2 * Matrix.of cuspN2 = ZSqrt2.ofInt 2 • Matrix.of cuspV0 ∧
    Matrix.of cuspN3 * Matrix.of cuspN3 = ZSqrt2.ofInt 2 • Matrix.of cuspV0 ∧
    Matrix.of cuspN1 * Matrix.of cuspN2 = 0 ∧
    Matrix.of cuspN2 * Matrix.of cuspN1 = 0 ∧
    Matrix.of cuspN1 * Matrix.of cuspN3 = 0 ∧
    Matrix.of cuspN3 * Matrix.of cuspN1 = 0 ∧
    Matrix.of cuspN2 * Matrix.of cuspN3 = 0 ∧
    Matrix.of cuspN3 * Matrix.of cuspN2 = 0 ∧
    Matrix.of cuspN1 * Matrix.of cuspV0 = 0 ∧
    Matrix.of cuspN2 * Matrix.of cuspV0 = 0 ∧
    Matrix.of cuspN3 * Matrix.of cuspV0 = 0 ∧
    Matrix.of cuspV0 * Matrix.of cuspN1 = 0 ∧
    Matrix.of cuspV0 * Matrix.of cuspN2 = 0 ∧
    Matrix.of cuspV0 * Matrix.of cuspN3 = 0 ∧
    Matrix.of cuspV0 * Matrix.of cuspV0 = 0 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    (apply Matrix.ext; intro i j; fin_cases i <;> fin_cases j <;> decide)

private theorem cuspN_lorentz_lin_quad :
    let G := Matrix.of twiceGram
    let N1 := Matrix.of cuspN1
    let N2 := Matrix.of cuspN2
    let N3 := Matrix.of cuspN3
    let V0 := Matrix.of cuspV0
    (N1ᵀ * G + G * N1 = V0ᵀ * G + G * V0 ∧
     N2ᵀ * G + G * N2 = V0ᵀ * G + G * V0 ∧
     N3ᵀ * G + G * N3 = V0ᵀ * G + G * V0) ∧
    (N1ᵀ * G * N1 = -(V0ᵀ * G + G * V0) ∧
     N2ᵀ * G * N2 = -(V0ᵀ * G + G * V0) ∧
     N3ᵀ * G * N3 = -(V0ᵀ * G + G * V0)) := by
  have h1 : ∀ A B : Mat5,
      (∀ i j : Fin 5, mat5Mul (mat5Transpose A) twiceGram i j + mat5Mul twiceGram A i j =
        mat5Mul (mat5Transpose B) twiceGram i j + mat5Mul twiceGram B i j) →
      (Matrix.of A)ᵀ * Matrix.of twiceGram + Matrix.of twiceGram * Matrix.of A =
        (Matrix.of B)ᵀ * Matrix.of twiceGram + Matrix.of twiceGram * Matrix.of B := by
    intro A B h
    apply Matrix.ext
    intro i j
    have hij := h i j
    simp only [← toMat5_transpose, ← toMat5_mul, Matrix.add_apply, Matrix.of_apply]
    exact hij
  have h2 : ∀ A B : Mat5,
      (∀ i j : Fin 5, mat5Mul (mat5Mul (mat5Transpose A) twiceGram) A i j =
        -(mat5Mul (mat5Transpose B) twiceGram i j + mat5Mul twiceGram B i j)) →
      (Matrix.of A)ᵀ * Matrix.of twiceGram * Matrix.of A =
        -((Matrix.of B)ᵀ * Matrix.of twiceGram + Matrix.of twiceGram * Matrix.of B) := by
    intro A B h
    apply Matrix.ext
    intro i j
    have hij := h i j
    simp only [← toMat5_transpose, ← toMat5_mul, Matrix.neg_apply, Matrix.add_apply, Matrix.of_apply]
    exact hij
  refine ⟨⟨h1 _ _ (by decide), h1 _ _ (by decide), h1 _ _ (by decide)⟩,
    ⟨h2 _ _ (by decide), h2 _ _ (by decide), h2 _ _ (by decide)⟩⟩

private theorem cuspN_lorentz_cross :
    let G := Matrix.of twiceGram
    let N1 := Matrix.of cuspN1
    let N2 := Matrix.of cuspN2
    let N3 := Matrix.of cuspN3
    let V0 := Matrix.of cuspV0
    (N1ᵀ * G * N2 = 0 ∧ N2ᵀ * G * N1 = 0 ∧
     N1ᵀ * G * N3 = 0 ∧ N3ᵀ * G * N1 = 0 ∧
     N2ᵀ * G * N3 = 0 ∧ N3ᵀ * G * N2 = 0) ∧
    (V0ᵀ * G * N1 = 0 ∧ V0ᵀ * G * N2 = 0 ∧ V0ᵀ * G * N3 = 0 ∧
     N1ᵀ * G * V0 = 0 ∧ N2ᵀ * G * V0 = 0 ∧ N3ᵀ * G * V0 = 0 ∧
     V0ᵀ * G * V0 = 0) := by
  have hz : ∀ A B : Mat5,
      (∀ i j : Fin 5, mat5Mul (mat5Mul (mat5Transpose A) twiceGram) B i j = ZSqrt2.zero) →
      (Matrix.of A)ᵀ * Matrix.of twiceGram * Matrix.of B = 0 := by
    intro A B h
    apply Matrix.ext
    intro i j
    have hij := h i j
    simp only [← toMat5_transpose, ← toMat5_mul, Matrix.zero_apply, Matrix.of_apply]
    exact hij
  refine ⟨⟨hz _ _ (by decide), hz _ _ (by decide), hz _ _ (by decide),
      hz _ _ (by decide), hz _ _ (by decide), hz _ _ (by decide)⟩,
    ⟨hz _ _ (by decide), hz _ _ (by decide), hz _ _ (by decide),
      hz _ _ (by decide), hz _ _ (by decide), hz _ _ (by decide), hz _ _ (by decide)⟩⟩

private theorem cuspTranslation_zero : cuspTranslation 0 0 0 = mat5Id := by
  funext i j
  fin_cases i <;> fin_cases j <;> decide

private theorem cuspTranslation_mul (x1 y1 z1 x2 y2 z2 : ℤ) :
    mat5Mul (cuspTranslation x1 y1 z1) (cuspTranslation x2 y2 z2) =
      cuspTranslation (x1 + x2) (y1 + y2) (z1 + z2) := by
  obtain ⟨h11, h22, h33, h12, h21, h13, h31, h23, h32, h1v, h2v, h3v, hv1, hv2, hv3, hvv⟩ :=
    cuspN_algebra
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_cuspTranslation, toMat5_cuspTranslation, toMat5_cuspTranslation]
  set N1 := Matrix.of cuspN1
  set N2 := Matrix.of cuspN2
  set N3 := Matrix.of cuspN3
  set V0 := Matrix.of cuspV0
  set q1 : ZSqrt2 := ZSqrt2.ofInt (x1 * (x1 - 1) + y1 * (y1 - 1) + z1 * (z1 - 1))
  set q2 : ZSqrt2 := ZSqrt2.ofInt (x2 * (x2 - 1) + y2 * (y2 - 1) + z2 * (z2 - 1))
  set q12 : ZSqrt2 := ZSqrt2.ofInt
    ((x1 + x2) * (x1 + x2 - 1) + (y1 + y2) * (y1 + y2 - 1) + (z1 + z2) * (z1 + z2 - 1))
  set X1 : ZSqrt2 := ZSqrt2.ofInt x1
  set Y1 : ZSqrt2 := ZSqrt2.ofInt y1
  set Z1 : ZSqrt2 := ZSqrt2.ofInt z1
  set X2 : ZSqrt2 := ZSqrt2.ofInt x2
  set Y2 : ZSqrt2 := ZSqrt2.ofInt y2
  set Z2 : ZSqrt2 := ZSqrt2.ofInt z2
  simp only [Matrix.add_mul, Matrix.mul_add, one_mul, mul_one,
    Matrix.smul_mul, Matrix.mul_smul, smul_smul,
    h11, h22, h33, h12, h21, h13, h31, h23, h32, h1v, h2v, h3v, hv1, hv2, hv3, hvv,
    smul_zero, add_zero]
  have hSumX : X1 + X2 = ZSqrt2.ofInt (x1 + x2) := by ext <;> simp [X1, X2, ZSqrt2.ofInt, z2_a_add, z2_b_add]
  have hSumY : Y1 + Y2 = ZSqrt2.ofInt (y1 + y2) := by ext <;> simp [Y1, Y2, ZSqrt2.ofInt, z2_a_add, z2_b_add]
  have hSumZ : Z1 + Z2 = ZSqrt2.ofInt (z1 + z2) := by ext <;> simp [Z1, Z2, ZSqrt2.ofInt, z2_a_add, z2_b_add]
  have hSumQ : q1 + q2 + X1 * X2 * ZSqrt2.ofInt 2 + Y1 * Y2 * ZSqrt2.ofInt 2 + Z1 * Z2 * ZSqrt2.ofInt 2 = q12 := by
    ext <;> simp only [q1, q2, q12, X1, X2, Y1, Y2, Z1, Z2, ZSqrt2.ofInt,
      z2_a_add, z2_b_add, z2_a_mul, z2_b_mul] <;> ring
  apply Matrix.ext
  intro i j
  simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  rw [← hSumX, ← hSumY, ← hSumZ, ← hSumQ]
  ring

private theorem cuspTranslation_preserves_twiceGram (x y z : ℤ) :
    mat5Mul (mat5Transpose (cuspTranslation x y z))
      (mat5Mul twiceGram (cuspTranslation x y z)) = twiceGram := by
  obtain ⟨⟨hl1, hl2, hl3⟩, ⟨hq1, hq2, hq3⟩⟩ := cuspN_lorentz_lin_quad
  obtain ⟨⟨hc12, hc21, hc13, hc31, hc23, hc32⟩,
    ⟨hv1, hv2, hv3, h1v, h2v, h3v, hvv⟩⟩ := cuspN_lorentz_cross
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_mul, toMat5_transpose, toMat5_cuspTranslation]
  set G := Matrix.of twiceGram
  set N1 := Matrix.of cuspN1
  set N2 := Matrix.of cuspN2
  set N3 := Matrix.of cuspN3
  set V0 := Matrix.of cuspV0
  set X : ZSqrt2 := ZSqrt2.ofInt x
  set Y : ZSqrt2 := ZSqrt2.ofInt y
  set Z : ZSqrt2 := ZSqrt2.ofInt z
  set Q : ZSqrt2 := ZSqrt2.ofInt (x * (x - 1) + y * (y - 1) + z * (z - 1))
  simp only [Matrix.transpose_add, Matrix.transpose_one, Matrix.transpose_smul,
    Matrix.mul_add, Matrix.add_mul, one_mul, mul_one,
    Matrix.smul_mul, Matrix.mul_smul, ← Matrix.mul_assoc]
  rw [hq1, hq2, hq3, hc12, hc21, hc13, hc31, hc23, hc32,
    hv1, hv2, hv3, h1v, h2v, h3v, hvv]
  have hSumZero : X + Y + Z + Q - (X * X + Y * Y + Z * Z) = 0 := by
    ext <;> simp only [Q, X, Y, Z, ZSqrt2.ofInt, z2_a_zero, z2_b_zero,
      z2_a_add, z2_b_add, z2_a_sub, z2_b_sub, z2_a_mul, z2_b_mul] <;> ring
  apply Matrix.ext
  intro i j
  have h1ij := congrFun (congrFun hl1 i) j
  have h2ij := congrFun (congrFun hl2 i) j
  have h3ij := congrFun (congrFun hl3 i) j
  simp only [Matrix.add_apply, Matrix.neg_apply, Matrix.smul_apply, smul_eq_mul,
    smul_zero, add_zero] at h1ij h2ij h3ij ⊢
  linear_combination X * h1ij + Y * h2ij + Z * h3ij +
    ((V0ᵀ * G) i j + (G * V0) i j) * hSumZero

private theorem cuspN_on_cusp_and_center :
    (mat5Vec cuspN1 cuspVertex = fun _ => ZSqrt2.zero) ∧
    (mat5Vec cuspN2 cuspVertex = fun _ => ZSqrt2.zero) ∧
    (mat5Vec cuspN3 cuspVertex = fun _ => ZSqrt2.zero) ∧
    (mat5Vec cuspV0 cuspVertex = fun _ => ZSqrt2.zero) ∧
    twiceForm (mat5Vec cuspN1 baseCenter) cuspVertex = ZSqrt2.zero ∧
    twiceForm (mat5Vec cuspN2 baseCenter) cuspVertex = ZSqrt2.zero ∧
    twiceForm (mat5Vec cuspN3 baseCenter) cuspVertex = ZSqrt2.zero ∧
    twiceForm (mat5Vec cuspV0 baseCenter) cuspVertex = ZSqrt2.zero ∧
    twiceForm baseCenter (mat5Vec cuspN1 baseCenter) = ZSqrt2.ofInt (-4) ∧
    twiceForm baseCenter (mat5Vec cuspN2 baseCenter) = ZSqrt2.ofInt (-4) ∧
    twiceForm baseCenter (mat5Vec cuspN3 baseCenter) = ZSqrt2.ofInt (-4) ∧
    twiceForm baseCenter (mat5Vec cuspV0 baseCenter) = ZSqrt2.ofInt (-4) := by
  refine ⟨by funext i; fin_cases i <;> decide,
    by funext i; fin_cases i <;> decide,
    by funext i; fin_cases i <;> decide,
    by funext i; fin_cases i <;> decide,
    by decide, by decide, by decide, by decide,
    by decide, by decide, by decide, by decide⟩

private theorem cuspTranslation_vec_expand (x y z : ℤ) (w : Vec5) :
    mat5Vec (cuspTranslation x y z) w =
      fun i => w i +
        ZSqrt2.ofInt x * mat5Vec cuspN1 w i +
        ZSqrt2.ofInt y * mat5Vec cuspN2 w i +
        ZSqrt2.ofInt z * mat5Vec cuspN3 w i +
        ZSqrt2.ofInt (x * (x - 1) + y * (y - 1) + z * (z - 1)) * mat5Vec cuspV0 w i := by
  have hSmul : ∀ (c : ZSqrt2) (A : Mat5) (i : Fin 5),
      ((c • Matrix.of A).mulVec w) i = c * mat5Vec A w i := by
    intro c A i
    rw [mat5Vec_eq_mulVec]
    simp only [Matrix.mulVec, dotProduct, Matrix.smul_apply, smul_eq_mul, Finset.mul_sum]
    refine Finset.sum_congr rfl fun k _ => by ring
  rw [mat5Vec_eq_mulVec, toMat5_cuspTranslation]
  simp only [Matrix.add_mulVec, Matrix.one_mulVec]
  funext i
  simp only [Pi.add_apply, hSmul]

private theorem cuspTranslation_fixes_cusp (x y z : ℤ) :
    mat5Vec (cuspTranslation x y z) cuspVertex = cuspVertex := by
  obtain ⟨h1, h2, h3, hv, _⟩ := cuspN_on_cusp_and_center
  rw [cuspTranslation_vec_expand, h1, h2, h3, hv]
  funext i
  change cuspVertex i + _ * 0 + _ * 0 + _ * 0 + _ * 0 = cuspVertex i
  ring

private theorem twiceForm_left_linear (a b c d e : Vec5) (c1 c2 c3 c4 : ZSqrt2) (w : Vec5) :
    twiceForm (fun i => a i + c1 * b i + c2 * c i + c3 * d i + c4 * e i) w =
      twiceForm a w + c1 * twiceForm b w + c2 * twiceForm c w +
      c3 * twiceForm d w + c4 * twiceForm e w := by
  unfold twiceForm
  simp only [dot5_eq_dot, dotProduct, Finset.mul_sum, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun i _ => by ring

private theorem twiceForm_symm (u v : Vec5) : twiceForm u v = twiceForm v u := by
  unfold twiceForm
  rw [dot5_eq_dot, dot5_eq_dot, mat5Vec_eq_mulVec, mat5Vec_eq_mulVec]
  have hSym : (Matrix.of twiceGram)ᵀ = Matrix.of twiceGram := by
    rw [← toMat5_transpose]
    exact congrArg Matrix.of thm_coxeter_gram_and_center.1
  calc dotProduct u ((Matrix.of twiceGram).mulVec v)
      = dotProduct ((Matrix.of twiceGram)ᵀ.mulVec u) v := by
          rw [Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose]
    _ = dotProduct v ((Matrix.of twiceGram).mulVec u) := by
          rw [hSym, dotProduct_comm]

private theorem cuspTranslation_horosphere_height (x y z : ℤ) :
    twiceForm (mat5Vec (cuspTranslation x y z) baseCenter) cuspVertex = ZSqrt2.ofInt (-2) := by
  obtain ⟨_, _, _, _, h1, h2, h3, hv, _⟩ := cuspN_on_cusp_and_center
  rw [cuspTranslation_vec_expand, twiceForm_left_linear, h1, h2, h3, hv,
    thm_coxeter_gram_and_center.2.2.2.2]
  change ZSqrt2.ofInt (-2) + _ * 0 + _ * 0 + _ * 0 + _ * 0 = ZSqrt2.ofInt (-2)
  ring

private theorem cuspTranslation_isometry (x y z : ℤ) :
    -twiceForm baseCenter (mat5Vec (cuspTranslation x y z) baseCenter) =
      ZSqrt2.ofInt (2 + 4 * (x ^ 2 + y ^ 2 + z ^ 2)) := by
  obtain ⟨_, _, _, _, _, _, _, _, h1, h2, h3, hv⟩ := cuspN_on_cusp_and_center
  rw [twiceForm_symm baseCenter _, cuspTranslation_vec_expand, twiceForm_left_linear,
    twiceForm_symm (mat5Vec cuspN1 baseCenter) baseCenter,
    twiceForm_symm (mat5Vec cuspN2 baseCenter) baseCenter,
    twiceForm_symm (mat5Vec cuspN3 baseCenter) baseCenter,
    twiceForm_symm (mat5Vec cuspV0 baseCenter) baseCenter,
    thm_coxeter_gram_and_center.2.2.1, h1, h2, h3, hv]
  ext <;> simp only [ZSqrt2.ofInt, z2_a_neg, z2_b_neg, z2_a_add, z2_b_add,
    z2_a_mul, z2_b_mul] <;> ring

private theorem cuspTranslation_unit_steps_match_transports :
    mat5Vec (cuspTranslation 1 0 0) baseCenter = mat5Vec (transport ⟨0, by decide⟩) baseCenter ∧
    mat5Vec (cuspTranslation (-1) 0 0) baseCenter = mat5Vec (transport ⟨1, by decide⟩) baseCenter ∧
    mat5Vec (cuspTranslation 0 1 0) baseCenter = mat5Vec (transport ⟨4, by decide⟩) baseCenter ∧
    mat5Vec (cuspTranslation 0 (-1) 0) baseCenter = mat5Vec (transport ⟨5, by decide⟩) baseCenter ∧
    mat5Vec (cuspTranslation 0 0 1) baseCenter = mat5Vec (transport ⟨8, by decide⟩) baseCenter ∧
    mat5Vec (cuspTranslation 0 0 (-1)) baseCenter = mat5Vec (transport ⟨9, by decide⟩) baseCenter := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩ <;> (rw [transport_baseCenter_eq]; funext i; fin_cases i <;> decide)

/-- Exact `{3,4,3,4}` right-angled Coxeter spherical shell sequence `s_n`. -/
def racgShell : ℕ → ℤ
  | 0 => 1
  | 1 => 24
  | 2 => 456
  | 3 => 8376
  | n + 4 => 21 * racgShell (n + 3) - 51 * racgShell (n + 2) + 23 * racgShell (n + 1)

/-- Coefficient of `t^n` in `(1 - 21 t + 51 t^2 - 23 t^3) * sum_k s_k t^k`. -/
def racgGrowthProductCoeff : ℕ → ℤ
  | 0 => racgShell 0
  | 1 => racgShell 1 - 21 * racgShell 0
  | 2 => racgShell 2 - 21 * racgShell 1 + 51 * racgShell 0
  | n + 3 =>
      racgShell (n + 3) - 21 * racgShell (n + 2) + 51 * racgShell (n + 1) - 23 * racgShell n

/-- Exact cumulative ball size `B_R = sum_{k=0}^R s_k`. -/
def racgBall (R : ℕ) : ℤ :=
  ∑ k ∈ Finset.range (R + 1), racgShell k

/-- Headline Theorem 1 (Right-Angled Commutation, Separating-Wall Greedy Descent, IR Horosphere
    Isometric Embedding, and Exact RACG Growth Generating Series on `{3,4,3,4}`):
    Proves right-angled commutation on `Gamma_24`, certifies the exact Gram-pair distribution
    `(96, 72, 96, 12)` and clique counts `(24, 96, 96, 0)`, proves symbolically that every greedy
    Lorentzian descent step pairs with its separating Coxeter facet normal
    `2 B(k_a c_0, y) - 2 B(c_0, y) = 4 B(n_a, y)`, proves symbolically for all `x y z : Int` that
    the `{4,3,4}` cusp translations form an exact `Z^3 -> O^+(4,1)` parabolic subgroup over
    `Z[sqrt 2]` with `-2 B(c_0, T(x, y, z) c_0) = 2 + 4 (x^2 + y^2 + z^2)` and
    `2 B(T(x, y, z) c_0, v) = -2`, and proves the exact Cartier-Foata growth series identity
    `(1 - 21 t + 51 t^2 - 23 t^3) W(t) = (1 + t)^3` (`s_0..s_4 = 1, 24, 456, 8376, 153192`). -/
theorem thm_hgrc_greedy_wall_pairing_and_horosphere_isometry :
    (∀ a b : Fin 24,
      twiceForm (facetNormal a) (facetNormal b) = ZSqrt2.zero →
        mat5Mul (faceReflection a) (faceReflection b) =
          mat5Mul (faceReflection b) (faceReflection a)) ∧
    (countGramPairs24 1 = 96 ∧ countGramPairs24 0 = 72 ∧
     countGramPairs24 (-1) = 96 ∧ countGramPairs24 (-2) = 12) ∧
    (countTriangles24 = 96 ∧ countFourCliques24 = 0 ∧
     ∀ a b c d : Fin 24, a < b → b < c → c < d →
       ¬ (commAdj24 a b = true ∧ commAdj24 a c = true ∧ commAdj24 a d = true ∧
          commAdj24 b c = true ∧ commAdj24 b d = true ∧ commAdj24 c d = true)) ∧
    (∀ (a : Fin 24) (y : Vec5),
      twiceForm (mat5Vec (transport a) baseCenter) y - twiceForm baseCenter y =
        ZSqrt2.scale 2 (twiceForm (facetNormal a) y)) ∧
    (cuspTranslation 0 0 0 = mat5Id ∧
     (∀ x1 y1 z1 x2 y2 z2 : ℤ,
       mat5Mul (cuspTranslation x1 y1 z1) (cuspTranslation x2 y2 z2) =
         cuspTranslation (x1 + x2) (y1 + y2) (z1 + z2)) ∧
     (∀ x y z : ℤ,
       mat5Mul (mat5Transpose (cuspTranslation x y z))
         (mat5Mul twiceGram (cuspTranslation x y z)) = twiceGram) ∧
     (∀ x y z : ℤ, mat5Vec (cuspTranslation x y z) cuspVertex = cuspVertex) ∧
     (∀ x y z : ℤ,
       twiceForm (mat5Vec (cuspTranslation x y z) baseCenter) cuspVertex = ZSqrt2.ofInt (-2)) ∧
     (∀ x y z : ℤ,
       -twiceForm baseCenter (mat5Vec (cuspTranslation x y z) baseCenter) =
         ZSqrt2.ofInt (2 + 4 * (x ^ 2 + y ^ 2 + z ^ 2))) ∧
     (mat5Vec (cuspTranslation 1 0 0) baseCenter = mat5Vec (transport ⟨0, by decide⟩) baseCenter ∧
      mat5Vec (cuspTranslation (-1) 0 0) baseCenter = mat5Vec (transport ⟨1, by decide⟩) baseCenter ∧
      mat5Vec (cuspTranslation 0 1 0) baseCenter = mat5Vec (transport ⟨4, by decide⟩) baseCenter ∧
      mat5Vec (cuspTranslation 0 (-1) 0) baseCenter = mat5Vec (transport ⟨5, by decide⟩) baseCenter ∧
      mat5Vec (cuspTranslation 0 0 1) baseCenter = mat5Vec (transport ⟨8, by decide⟩) baseCenter ∧
      mat5Vec (cuspTranslation 0 0 (-1)) baseCenter = mat5Vec (transport ⟨9, by decide⟩) baseCenter)) ∧
    ((∀ t : ℤ, (1 + t) ^ 3 - 24 * t * (1 + t) ^ 2 + 96 * t ^ 2 * (1 + t) - 96 * t ^ 3 =
        1 - 21 * t + 51 * t ^ 2 - 23 * t ^ 3) ∧
     (racgShell 0 = 1 ∧ racgShell 1 = 24 ∧ racgShell 2 = 456 ∧
      racgShell 3 = 8376 ∧ racgShell 4 = 153192) ∧
     (racgBall 0 = 1 ∧ racgBall 1 = 25 ∧ racgBall 2 = 481 ∧
      racgBall 3 = 8857 ∧ racgBall 4 = 162049) ∧
     (∀ n : ℕ, racgGrowthProductCoeff n =
        match n with
        | 0 => 1
        | 1 => 3
        | 2 => 3
        | 3 => 1
        | _ => 0)) := by
  refine ⟨fun a b h => reflectionIn_comm_of_orth (facetNormal a) (facetNormal b) h,
    ⟨by decide, by decide, by decide, by decide⟩,
    ⟨by decide, by decide, no_four_clique_24⟩,
    greedy_step_wall_pairing,
    ⟨cuspTranslation_zero, cuspTranslation_mul, cuspTranslation_preserves_twiceGram,
     cuspTranslation_fixes_cusp, cuspTranslation_horosphere_height, cuspTranslation_isometry,
     cuspTranslation_unit_steps_match_transports⟩,
    ⟨fun t => by ring,
     ⟨rfl, rfl, rfl, rfl, by decide⟩,
     ⟨by decide, by decide, by decide, by decide, by decide⟩,
     ?_⟩⟩
  intro n
  match n with
  | 0 => rfl
  | 1 => decide
  | 2 => decide
  | 3 => decide
  | k + 4 =>
    simp only [racgGrowthProductCoeff, racgShell]
    ring

/-! ## Section 2: Strictly Site-Local, Parameter-Free `W(F_4)` 24-Port Relativistic Coin -/

/-- Exact coordinate extractor `root24Coord a mu` for the 24 `D_4` roots aligned with `d4RootOf`. -/
def root24Coord (a : Fin 24) (μ : Fin 4) : ℤ :=
  let v := d4RootOf a
  match μ.val with
  | 0 => v.1
  | 1 => v.2.1
  | 2 => v.2.2.1
  | _ => v.2.2.2

/-- Integer Kronecker delta on `Fin 4`. -/
def deltaZ4 (μ ν : Fin 4) : ℤ :=
  if μ = ν then 1 else 0

/-- Flat 24-term integer sum over `Fin 24` for fast kernel `decide`. -/
def sum24Z (f : Fin 24 → ℤ) : ℤ :=
  (List.finRange 24).foldl (fun acc m => acc + f m) 0

private theorem sum24Z_eq_sum (f : Fin 24 → ℤ) : sum24Z f = ∑ m : Fin 24, f m := by
  unfold sum24Z
  have hFold : ∀ (l : List (Fin 24)) (acc : ℤ),
      l.foldl (fun a m => a + f m) acc = acc + (l.map f).sum := by
    intro l
    induction l with
    | nil => intro acc; simp
    | cons x xs ih =>
      intro acc
      simp only [List.foldl_cons, List.map_cons, List.sum_cons, ih]
      ring
  rw [hFold, zero_add]
  have hUniv : (Finset.univ : Finset (Fin 24)) = (List.finRange 24).toFinset := by decide
  rw [hUniv, List.sum_toFinset _ (List.nodup_finRange 24)]

private theorem root24Coord_moment2 :
    ∀ μ ν : Fin 4, (∑ a : Fin 24, root24Coord a μ * root24Coord a ν) = 12 * deltaZ4 μ ν := by
  decide

private theorem root24Coord_moment4 :
    ∀ μ ν ρ σ : Fin 4,
      (∑ a : Fin 24, root24Coord a μ * root24Coord a ν * root24Coord a ρ * root24Coord a σ) =
        4 * (deltaZ4 μ ν * deltaZ4 ρ σ + deltaZ4 μ ρ * deltaZ4 ν σ + deltaZ4 μ σ * deltaZ4 ν ρ) := by
  intro μ
  fin_cases μ <;> decide

private theorem sum_delta_mul_real (f : Fin 4 → ℝ) (μ : Fin 4) :
    (∑ ν : Fin 4, (if μ = ν then (1 : ℝ) else 0) * f ν) = f μ := by
  rw [Finset.sum_eq_single μ]
  · simp
  · intro ν _ hνμ; simp [Ne.symm hνμ]
  · intro h; exact absurd (Finset.mem_univ μ) h

private theorem sum_delta_pair_sq_real (k : Fin 4 → ℝ) :
    (∑ μ : Fin 4, ∑ ν : Fin 4, (if μ = ν then (1 : ℝ) else 0) * (k μ * k ν)) =
      ∑ μ : Fin 4, k μ ^ 2 := by
  refine Finset.sum_congr rfl fun μ _ => ?_
  have hFac : (∑ ν : Fin 4, (if μ = ν then (1 : ℝ) else 0) * (k μ * k ν)) =
      k μ * ∑ ν : Fin 4, (if μ = ν then (1 : ℝ) else 0) * k ν := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  rw [hFac, sum_delta_mul_real]
  ring

private theorem root24Coord_sum_dot_sq (k : Fin 4 → ℝ) :
    (∑ a : Fin 24, (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2) =
      12 * ∑ μ : Fin 4, k μ ^ 2 := by
  have hExp : ∀ a : Fin 24,
      (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2 =
        ∑ μ : Fin 4, ∑ ν : Fin 4, ((root24Coord a μ : ℝ) * (root24Coord a ν : ℝ)) * (k μ * k ν) := by
    intro a
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  simp_rw [hExp]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ μ : Fin 4, ∑ a : Fin 24, ∑ ν : Fin 4,
          ((root24Coord a μ : ℝ) * (root24Coord a ν : ℝ)) * (k μ * k ν)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4,
        (∑ a : Fin 24, (root24Coord a μ : ℝ) * (root24Coord a ν : ℝ)) * (k μ * k ν) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => by rw [Finset.sum_mul]
  rw [hSwap]
  have hCast : ∀ μ ν : Fin 4,
      (∑ a : Fin 24, (root24Coord a μ : ℝ) * (root24Coord a ν : ℝ)) =
        12 * (if μ = ν then (1 : ℝ) else 0) := by
    intro μ ν
    have hz := congrArg (Int.cast : ℤ → ℝ) (root24Coord_moment2 μ ν)
    unfold deltaZ4 at hz
    by_cases h : μ = ν <;> simp only [h, ↓reduceIte, Int.cast_sum, Int.cast_mul,
      Int.cast_ofNat, Int.cast_one, Int.cast_zero] at hz ⊢ <;> exact hz
  simp_rw [hCast]
  calc (∑ μ : Fin 4, ∑ ν : Fin 4, (12 * (if μ = ν then (1 : ℝ) else 0)) * (k μ * k ν))
      = 12 * ∑ μ : Fin 4, ∑ ν : Fin 4, (if μ = ν then (1 : ℝ) else 0) * (k μ * k ν) := by
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun μ _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun ν _ => by ring
    _ = 12 * ∑ μ : Fin 4, k μ ^ 2 := by rw [sum_delta_pair_sq_real]

private theorem root24Coord_sum_dot_pow4 (k : Fin 4 → ℝ) :
    (∑ a : Fin 24, (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 4) =
      12 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  have hSq : ∀ f : Fin 4 → ℝ, (∑ μ : Fin 4, f μ) ^ 2 = ∑ μ : Fin 4, ∑ ν : Fin 4, f μ * f ν := by
    intro f; rw [sq, Finset.sum_mul]; refine Finset.sum_congr rfl fun μ _ => Finset.mul_sum _ _ _
  have hExp : ∀ a : Fin 24,
      (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 4 =
        ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          ((root24Coord a μ : ℝ) * (root24Coord a ν : ℝ) *
           (root24Coord a ρ : ℝ) * (root24Coord a σ : ℝ)) * (k μ * k ν * k ρ * k σ) := by
    intro a
    rw [show (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 4 =
        ((∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2) *
        ((∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2) by ring, hSq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun σ _ => by ring
  simp_rw [hExp]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ μ : Fin 4, ∑ a : Fin 24, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          ((root24Coord a μ : ℝ) * (root24Coord a ν : ℝ) *
           (root24Coord a ρ : ℝ) * (root24Coord a σ : ℝ)) * (k μ * k ν * k ρ * k σ)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        (∑ a : Fin 24, (root24Coord a μ : ℝ) * (root24Coord a ν : ℝ) *
          (root24Coord a ρ : ℝ) * (root24Coord a σ : ℝ)) * (k μ * k ν * k ρ * k σ) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun σ _ => by rw [Finset.sum_mul]
  rw [hSwap]
  let d : Fin 4 → Fin 4 → ℝ := fun x y => if x = y then 1 else 0
  have hCastD : ∀ x y : Fin 4, (deltaZ4 x y : ℝ) = d x y := by
    intro x y; unfold deltaZ4; by_cases h : x = y <;> simp [h, d]
  have hCast : ∀ μ ν ρ σ : Fin 4,
      (∑ a : Fin 24, (root24Coord a μ : ℝ) * (root24Coord a ν : ℝ) *
        (root24Coord a ρ : ℝ) * (root24Coord a σ : ℝ)) =
        4 * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ) := by
    intro μ ν ρ σ
    have hz := congrArg (Int.cast : ℤ → ℝ) (root24Coord_moment4 μ ν ρ σ)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat, hCastD] at hz
    exact hz
  simp_rw [hCast]
  have hPair :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (d μ ν * d ρ σ) * (k μ * k ν * k ρ * k σ)) = (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
    have hSep :
        (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            (d μ ν * d ρ σ) * (k μ * k ν * k ρ * k σ)) =
          (∑ μ : Fin 4, ∑ ν : Fin 4, d μ ν * (k μ * k ν)) *
          (∑ ρ : Fin 4, ∑ σ : Fin 4, d ρ σ * (k ρ * k σ)) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun μ _ => ?_
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun ν _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ρ _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun σ _ => by ring
    rw [hSep, sum_delta_pair_sq_real, sq]
  have hT2 :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (d μ ρ * d ν σ) * (k μ * k ν * k ρ * k σ)) = (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
    calc (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            (d μ ρ * d ν σ) * (k μ * k ν * k ρ * k σ))
        = ∑ μ : Fin 4, ∑ ρ : Fin 4, ∑ ν : Fin 4, ∑ σ : Fin 4,
            (d μ ρ * d ν σ) * (k μ * k ρ * k ν * k σ) := by
            refine Finset.sum_congr rfl fun μ _ => ?_
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun ρ _ => Finset.sum_congr rfl fun ν _ =>
              Finset.sum_congr rfl fun σ _ => by ring
      _ = (∑ μ : Fin 4, k μ ^ 2) ^ 2 := hPair
  have hT3 :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ)) = (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
    calc (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ))
        = ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ σ : Fin 4, ∑ ρ : Fin 4,
            (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ) :=
            Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => Finset.sum_comm
      _ = ∑ μ : Fin 4, ∑ σ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4,
            (d μ σ * d ν ρ) * (k μ * k σ * k ν * k ρ) := by
            refine Finset.sum_congr rfl fun μ _ => ?_
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun σ _ => Finset.sum_congr rfl fun ν _ =>
              Finset.sum_congr rfl fun ρ _ => by ring
      _ = (∑ μ : Fin 4, k μ ^ 2) ^ 2 := hPair
  have hSplit :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (4 * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ)) * (k μ * k ν * k ρ * k σ)) =
        4 * ((∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
                (d μ ν * d ρ σ) * (k μ * k ν * k ρ * k σ)) +
             (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
                (d μ ρ * d ν σ) * (k μ * k ν * k ρ * k σ)) +
             (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
                (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ))) := by
    have hStep : ∀ μ ν ρ σ : Fin 4,
        (4 * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ)) * (k μ * k ν * k ρ * k σ) =
        4 * ((d μ ν * d ρ σ) * (k μ * k ν * k ρ * k σ) +
             (d μ ρ * d ν σ) * (k μ * k ν * k ρ * k σ) +
             (d μ σ * d ν ρ) * (k μ * k ν * k ρ * k σ)) := by intro μ ν ρ σ; ring
    simp_rw [hStep, ← Finset.mul_sum, Finset.sum_add_distrib]
  rw [hSplit, hPair, hT2, hT3]
  ring

/-- Exact integer Euclidean inner product `r_a . r_b` of two `D_4` roots. -/
def d4Dot24 (a b : Fin 24) : ℤ :=
  dot4 (d4RootOf a) (d4RootOf b)

/-- Integer-scaled `24 * Pi_r` spectral projector entries (`r = 0..4` for `V_1, V_2, V_9, V_4, V_8`). -/
def wf4PiInt (r : Fin 5) (a b : Fin 24) : ℤ :=
  let d := d4Dot24 a b
  match r.val with
  | 0 => 1
  | 1 => if d = 2 ∨ d = 0 ∨ d = -2 then 2 else -1
  | 2 => if d = 2 ∨ d = -2 then 9 else if d = 0 then -3 else 0
  | 3 => 2 * d
  | _ => if d = 2 then 8 else if d = 1 then -2 else if d = -1 then 2 else if d = -2 then -8 else 0

/-- Exact rational `24 x 24` spectral projector `Pi_r` (`r = 0..4` for `V_1, V_2, V_9, V_4, V_8`). -/
def wf4Pi (r : Fin 5) (a b : Fin 24) : ℚ :=
  (wf4PiInt r a b : ℚ) / 24

/-- Named projectors `Pi_1, Pi_2, Pi_9, Pi_4, Pi_8` over `Q`. -/
def pi1 (a b : Fin 24) : ℚ := wf4Pi ⟨0, by decide⟩ a b
def pi2 (a b : Fin 24) : ℚ := wf4Pi ⟨1, by decide⟩ a b
def pi9 (a b : Fin 24) : ℚ := wf4Pi ⟨2, by decide⟩ a b
def pi4 (a b : Fin 24) : ℚ := wf4Pi ⟨3, by decide⟩ a b
def pi8 (a b : Fin 24) : ℚ := wf4Pi ⟨4, by decide⟩ a b

/-- Action of the 4 simple reflections of `W(F_4)` on a 4-vector in `Z^4`:
    `g = 0`: swap `(1, 2)`, `g = 1`: swap `(2, 3)`, `g = 2`: negate coord `3`,
    `g = 3`: Hadamard reflection in `(1, -1, -1, -1) / 2`. -/
def wf4ReflectVec (g : Fin 4) (v : Fin 4 → ℤ) : Fin 4 → ℤ :=
  match g.val with
  | 0 => fun μ => match μ.val with | 1 => v 2 | 2 => v 1 | _ => v μ
  | 1 => fun μ => match μ.val with | 2 => v 3 | 3 => v 2 | _ => v μ
  | 2 => fun μ => match μ.val with | 3 => -v 3 | _ => v μ
  | _ =>
      let s := (v 0 - v 1 - v 2 - v 3) / 2
      fun μ => match μ.val with
        | 0 => v 0 - s
        | 1 => v 1 + s
        | 2 => v 2 + s
        | _ => v 3 + s

/-- Explicit induced permutation `Fin 24 -> Fin 24` of each of the 4 simple reflections of `W(F_4)`
    on the 24 `D_4` roots. -/
def wf4Gen (g : Fin 4) (a : Fin 24) : Fin 24 :=
  let img := wf4ReflectVec g (root24Coord a)
  match (List.finRange 24).find? (fun b =>
    decide (∀ μ : Fin 4, root24Coord b μ = img μ)) with
  | some b => b
  | none => a

private theorem wf4Gen_exact_action :
    (∀ (g : Fin 4) (a : Fin 24) (μ : Fin 4),
      root24Coord (wf4Gen g a) μ = wf4ReflectVec g (root24Coord a) μ) ∧
    (∀ (g : Fin 4) (a : Fin 24), wf4Gen g (wf4Gen g a) = a) ∧
    (∀ (g : Fin 4) (a b : Fin 24), d4Dot24 (wf4Gen g a) (wf4Gen g b) = d4Dot24 a b) := by
  refine ⟨by decide, by decide, by decide⟩

private theorem wf4PiInt_ortho_row0 :
    ∀ (s : Fin 5) (a b : Fin 24),
      sum24Z (fun m => wf4PiInt 0 a m * wf4PiInt s m b) =
        if (0 : Fin 5) = s then 24 * wf4PiInt 0 a b else 0 := by
  intro s a b
  have h0 : ∀ m : Fin 24, wf4PiInt 0 a m = 1 := fun _ => rfl
  simp only [h0, one_mul]
  revert s b
  decide

private theorem wf4PiInt_ortho_row1 :
    ∀ (s : Fin 5) (a b : Fin 24),
      sum24Z (fun m => wf4PiInt 1 a m * wf4PiInt s m b) =
        if (1 : Fin 5) = s then 24 * wf4PiInt 1 a b else 0 := by
  intro s
  fin_cases s <;> decide

private theorem wf4PiInt_ortho_row2 :
    ∀ (s : Fin 5) (a b : Fin 24),
      sum24Z (fun m => wf4PiInt 2 a m * wf4PiInt s m b) =
        if (2 : Fin 5) = s then 24 * wf4PiInt 2 a b else 0 := by
  intro s
  fin_cases s <;> decide

private theorem wf4PiInt_ortho_row3 :
    ∀ (s : Fin 5) (a b : Fin 24),
      sum24Z (fun m => wf4PiInt 3 a m * wf4PiInt s m b) =
        if (3 : Fin 5) = s then 24 * wf4PiInt 3 a b else 0 := by
  intro s
  fin_cases s <;> decide

private theorem wf4PiInt_ortho_row4 :
    ∀ (s : Fin 5) (a b : Fin 24),
      sum24Z (fun m => wf4PiInt 4 a m * wf4PiInt s m b) =
        if (4 : Fin 5) = s then 24 * wf4PiInt 4 a b else 0 := by
  intro s
  fin_cases s <;> decide

private theorem wf4PiInt_ortho :
    ∀ (r s : Fin 5) (a b : Fin 24),
      (∑ m : Fin 24, wf4PiInt r a m * wf4PiInt s m b) =
        if r = s then 24 * wf4PiInt r a b else 0 := by
  intro r s a b
  rw [← sum24Z_eq_sum]
  fin_cases r
  · exact wf4PiInt_ortho_row0 s a b
  · exact wf4PiInt_ortho_row1 s a b
  · exact wf4PiInt_ortho_row2 s a b
  · exact wf4PiInt_ortho_row3 s a b
  · exact wf4PiInt_ortho_row4 s a b

private theorem wf4PiInt_complete :
    ∀ a b : Fin 24, (∑ r : Fin 5, wf4PiInt r a b) = if a = b then 24 else 0 := by
  decide

private theorem wf4PiInt_traces :
    (∑ a : Fin 24, wf4PiInt 0 a a) = 24 ∧
    (∑ a : Fin 24, wf4PiInt 1 a a) = 48 ∧
    (∑ a : Fin 24, wf4PiInt 2 a a) = 216 ∧
    (∑ a : Fin 24, wf4PiInt 3 a a) = 96 ∧
    (∑ a : Fin 24, wf4PiInt 4 a a) = 192 := by
  decide

private theorem wf4Pi_ortho (r s : Fin 5) (a b : Fin 24) :
    (∑ m : Fin 24, wf4Pi r a m * wf4Pi s m b) = if r = s then wf4Pi r a b else 0 := by
  unfold wf4Pi
  have hFac : (∑ m : Fin 24, ((wf4PiInt r a m : ℚ) / 24) * ((wf4PiInt s m b : ℚ) / 24)) =
      ((∑ m : Fin 24, wf4PiInt r a m * wf4PiInt s m b : ℤ) : ℚ) / 576 := by
    push_cast
    rw [← sum_div_eq]
    refine Finset.sum_congr rfl fun m _ => by ring
  rw [hFac, wf4PiInt_ortho r s a b]
  split_ifs
  · push_cast; ring
  · simp

private theorem wf4Pi_complete (a b : Fin 24) :
    (∑ r : Fin 5, wf4Pi r a b) = if a = b then 1 else 0 := by
  unfold wf4Pi
  have hFac : (∑ r : Fin 5, (wf4PiInt r a b : ℚ) / 24) =
      ((∑ r : Fin 5, wf4PiInt r a b : ℤ) : ℚ) / 24 := by
    push_cast
    rw [← sum_div_eq]
  rw [hFac, wf4PiInt_complete a b]
  split_ifs <;> norm_num

private theorem wf4Pi_traces :
    (∑ a : Fin 24, pi1 a a) = 1 ∧
    (∑ a : Fin 24, pi2 a a) = 2 ∧
    (∑ a : Fin 24, pi9 a a) = 9 ∧
    (∑ a : Fin 24, pi4 a a) = 4 ∧
    (∑ a : Fin 24, pi8 a a) = 8 := by
  obtain ⟨h0, h1, h2, h3, h4⟩ := wf4PiInt_traces
  have lift : ∀ (r : Fin 5) (c : ℤ), (∑ a : Fin 24, wf4PiInt r a a) = 24 * c →
      (∑ a : Fin 24, wf4Pi r a a) = (c : ℚ) := by
    intro r c hc
    unfold wf4Pi
    rw [sum_div_eq]
    have hq := congrArg (Int.cast : ℤ → ℚ) hc
    push_cast at hq ⊢
    rw [hq]
    ring
  exact ⟨lift 0 1 h0, lift 1 2 h1, lift 2 9 h2, lift 3 4 h3, lift 4 8 h4⟩

private theorem wf4Pi_equivariant (g : Fin 4) (r : Fin 5) (a b : Fin 24) :
    wf4Pi r (wf4Gen g a) (wf4Gen g b) = wf4Pi r a b := by
  unfold wf4Pi wf4PiInt
  rw [wf4Gen_exact_action.2.2 g a b]

/-- Diagonal shift generator `H_shift(k)_a = (r_a . k) / sqrt 2` on the 24 `D_4` ports. -/
noncomputable def hShift (k : Fin 4 → ℝ) (a : Fin 24) : ℝ :=
  (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) / Real.sqrt 2

/-- Normalized vector-sector state `|e_4(k)>_a = (r_a . k) / sqrt(12 |k|^2)`. -/
noncomputable def e4State (k : Fin 4 → ℝ) (a : Fin 24) : ℝ :=
  (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) /
    Real.sqrt (12 * ∑ μ : Fin 4, k μ ^ 2)

private theorem cg_int_zeros_1 :
    ∀ (b : Fin 5), b ≠ 3 → ∀ (i j : Fin 24) (μ : Fin 4),
      (∑ m : Fin 24, wf4PiInt 0 i m * root24Coord m μ * wf4PiInt b m j) = 0 := by
  intro b hb i j μ
  rw [← sum24Z_eq_sum]
  have h0 : ∀ m : Fin 24, wf4PiInt 0 i m = 1 := fun _ => rfl
  simp only [h0, one_mul]
  revert j μ
  fin_cases b
  · decide
  · decide
  · decide
  · exact absurd rfl hb
  · decide

private theorem cg_int_zeros_24 :
    ∀ (i j : Fin 24) (μ : Fin 4),
      (∑ m : Fin 24, wf4PiInt 1 i m * root24Coord m μ * wf4PiInt 3 m j) = 0 := by
  intro i j μ
  rw [← sum24Z_eq_sum]
  revert j μ
  fin_cases i <;> decide

private theorem cg_int_zeros_84 :
    ∀ (i j : Fin 24) (μ : Fin 4),
      (∑ m : Fin 24, wf4PiInt 4 i m * root24Coord m μ * wf4PiInt 3 m j) = 0 := by
  intro i j μ
  rw [← sum24Z_eq_sum]
  revert j μ
  fin_cases i <;> decide

private theorem cg_zero_of_int (r s : Fin 5)
    (hInt : ∀ (i j : Fin 24) (μ : Fin 4),
      (∑ m : Fin 24, wf4PiInt r i m * root24Coord m μ * wf4PiInt s m j) = 0)
    (k : Fin 4 → ℝ) (i j : Fin 24) :
    (∑ m : Fin 24, (wf4Pi r i m : ℝ) * hShift k m * (wf4Pi s m j : ℝ)) = 0 := by
  have hCast : ∀ m : Fin 24,
      (wf4Pi r i m : ℝ) * hShift k m * (wf4Pi s m j : ℝ) =
        ∑ μ : Fin 4,
          (((wf4PiInt r i m : ℝ) * (root24Coord m μ : ℝ) * (wf4PiInt s m j : ℝ)) *
            (k μ / (576 * Real.sqrt 2))) := by
    intro m
    unfold wf4Pi hShift
    push_cast
    rw [← sum_div_eq, Finset.mul_sum, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => by ring
  simp_rw [hCast]
  rw [Finset.sum_comm]
  refine Finset.sum_eq_zero fun μ _ => ?_
  rw [← Finset.sum_mul]
  have hz := congrArg (Int.cast : ℤ → ℝ) (hInt i j μ)
  simp only [Int.cast_sum, Int.cast_mul, Int.cast_zero] at hz
  rw [hz, zero_mul]

private theorem d4Dot24_eq_sum (a b : Fin 24) :
    d4Dot24 a b = ∑ ν : Fin 4, root24Coord a ν * root24Coord b ν := by
  revert a b
  decide

private theorem pi4_on_rootDot (k : Fin 4 → ℝ) (a : Fin 24) :
    (∑ b : Fin 24, (pi4 a b : ℝ) * (∑ μ : Fin 4, (root24Coord b μ : ℝ) * k μ)) =
      ∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ := by
  have hPi4Real : ∀ b : Fin 24,
      (pi4 a b : ℝ) = (∑ ν : Fin 4, (root24Coord a ν : ℝ) * (root24Coord b ν : ℝ)) / 12 := by
    intro b
    unfold pi4 wf4Pi wf4PiInt
    rw [d4Dot24_eq_sum]
    push_cast
    ring
  have hExp : ∀ b : Fin 24,
      (pi4 a b : ℝ) * (∑ μ : Fin 4, (root24Coord b μ : ℝ) * k μ) =
        ∑ μ : Fin 4, ∑ ν : Fin 4,
          ((root24Coord b ν : ℝ) * (root24Coord b μ : ℝ)) *
            ((root24Coord a ν : ℝ) * k μ / 12) := by
    intro b
    rw [hPi4Real b, Finset.mul_sum]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [← sum_div_eq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun ν _ => by ring
  simp_rw [hExp]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun μ _ => ?_
  rw [Finset.sum_comm]
  have hInner : ∀ ν : Fin 4,
      (∑ b : Fin 24,
        ((root24Coord b ν : ℝ) * (root24Coord b μ : ℝ)) *
          ((root24Coord a ν : ℝ) * k μ / 12)) =
        (if ν = μ then (1 : ℝ) else 0) * ((root24Coord a ν : ℝ) * k μ) := by
    intro ν
    rw [← Finset.sum_mul]
    have hz := congrArg (Int.cast : ℤ → ℝ) (root24Coord_moment2 ν μ)
    unfold deltaZ4 at hz
    by_cases h : ν = μ <;>
      simp only [h, ↓reduceIte, Int.cast_sum, Int.cast_mul, Int.cast_ofNat, Int.cast_one,
        Int.cast_zero] at hz ⊢ <;> rw [hz] <;> ring
  simp_rw [hInner]
  rw [Finset.sum_eq_single μ]
  · simp
  · intro ν _ hνμ; simp [hνμ]
  · intro h; exact absurd (Finset.mem_univ μ) h

private theorem pi9_on_rootDotSq (k : Fin 4 → ℝ) (a : Fin 24) :
    (∑ b : Fin 24, (pi9 a b : ℝ) * (∑ μ : Fin 4, (root24Coord b μ : ℝ) * k μ) ^ 2) =
      (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2 - (∑ μ : Fin 4, k μ ^ 2) / 2 := by
  have hSymInt : ∀ (a : Fin 24) (μ ν : Fin 4),
      (∑ b : Fin 24, wf4PiInt 2 a b * root24Coord b μ * root24Coord b ν) =
        24 * (root24Coord a μ * root24Coord a ν) - 12 * deltaZ4 μ ν := by
    intro a μ ν
    rw [← sum24Z_eq_sum]
    revert μ ν
    fin_cases a <;> decide
  have hSq : ∀ b : Fin 24,
      (pi9 a b : ℝ) * (∑ μ : Fin 4, (root24Coord b μ : ℝ) * k μ) ^ 2 =
        ∑ μ : Fin 4, ∑ ν : Fin 4,
          (((wf4PiInt 2 a b : ℝ) * (root24Coord b μ : ℝ) * (root24Coord b ν : ℝ)) *
            (k μ * k ν / 24)) := by
    intro b
    unfold pi9 wf4Pi
    push_cast
    rw [sq, Finset.sum_mul, Finset.mul_sum]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.mul_sum, Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  simp_rw [hSq]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ μ : Fin 4, ∑ b : Fin 24, ∑ ν : Fin 4,
        ((wf4PiInt 2 a b : ℝ) * (root24Coord b μ : ℝ) * (root24Coord b ν : ℝ)) *
          (k μ * k ν / 24)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4,
        (∑ b : Fin 24,
          (wf4PiInt 2 a b : ℝ) * (root24Coord b μ : ℝ) * (root24Coord b ν : ℝ)) *
          (k μ * k ν / 24) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => by rw [Finset.sum_mul]
  rw [hSwap]
  have hCast : ∀ μ ν : Fin 4,
      (∑ b : Fin 24,
        (wf4PiInt 2 a b : ℝ) * (root24Coord b μ : ℝ) * (root24Coord b ν : ℝ)) *
          (k μ * k ν / 24) =
        ((root24Coord a μ : ℝ) * k μ) * ((root24Coord a ν : ℝ) * k ν) -
        ((if μ = ν then (1 : ℝ) else 0) * (k μ * k ν)) / 2 := by
    intro μ ν
    have hz := congrArg (Int.cast : ℤ → ℝ) (hSymInt a μ ν)
    unfold deltaZ4 at hz
    by_cases h : μ = ν <;>
      simp only [h, ↓reduceIte, Int.cast_sum, Int.cast_mul, Int.cast_sub, Int.cast_ofNat,
        Int.cast_one, Int.cast_zero] at hz ⊢ <;> rw [hz] <;> ring
  simp_rw [hCast, Finset.sum_sub_distrib]
  have hFirst :
      (∑ μ : Fin 4, ∑ ν : Fin 4,
        ((root24Coord a μ : ℝ) * k μ) * ((root24Coord a ν : ℝ) * k ν)) =
      (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2 := by
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => (Finset.mul_sum _ _ _).symm
  have hSecond :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ((if μ = ν then (1 : ℝ) else 0) * (k μ * k ν)) / 2) =
      (∑ μ : Fin 4, k μ ^ 2) / 2 := by
    rw [← sum_div_eq]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_eq_single μ]
    · simp [sq]
    · intro ν _ hνμ; simp [Ne.symm hνμ]
    · intro h; exact absurd (Finset.mem_univ μ) h
  rw [hFirst, hSecond]

private theorem normSq_pi4_hShift_v1 (k : Fin 4 → ℝ) :
    (∑ a : Fin 24, (∑ b : Fin 24, (pi4 a b : ℝ) * hShift k b * (1 / Real.sqrt 24)) ^ 2) =
      (∑ μ : Fin 4, k μ ^ 2) / 4 := by
  have hStep : ∀ a : Fin 24,
      (∑ b : Fin 24, (pi4 a b : ℝ) * hShift k b * (1 / Real.sqrt 24)) =
        (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) / (Real.sqrt 2 * Real.sqrt 24) := by
    intro a
    have hPull :
        (∑ b : Fin 24, (pi4 a b : ℝ) * hShift k b * (1 / Real.sqrt 24)) =
          (∑ b : Fin 24, (pi4 a b : ℝ) * (∑ μ : Fin 4, (root24Coord b μ : ℝ) * k μ)) /
            (Real.sqrt 2 * Real.sqrt 24) := by
      rw [← sum_div_eq]
      refine Finset.sum_congr rfl fun b _ => ?_
      unfold hShift
      ring
    rw [hPull, pi4_on_rootDot]
  simp_rw [hStep]
  have hSqDen : (Real.sqrt 2 * Real.sqrt 24) ^ 2 = 48 := by
    rw [mul_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2),
      Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 24)]
    norm_num
  have hPow : ∀ a : Fin 24,
      ((∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) / (Real.sqrt 2 * Real.sqrt 24)) ^ 2 =
        (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2 / 48 := by
    intro a
    rw [div_pow, hSqDen]
  simp_rw [hPow]
  rw [sum_div_eq, root24Coord_sum_dot_sq]
  ring

private theorem normSq_pi9_hShift_e4 (k : Fin 4 → ℝ) (hk : 0 < ∑ μ : Fin 4, k μ ^ 2) :
    (∑ a : Fin 24, (e4State k a) ^ 2) = 1 ∧
    (∑ a : Fin 24, (∑ b : Fin 24, (pi9 a b : ℝ) * hShift k b * e4State k b) ^ 2) =
      (∑ μ : Fin 4, k μ ^ 2) / 4 := by
  set S : ℝ := ∑ μ : Fin 4, k μ ^ 2
  have hSpos : 0 < S := hk
  have hSne : S ≠ 0 := ne_of_gt hSpos
  have h12S : 0 ≤ 12 * S := by positivity
  have hNormE4 : (∑ a : Fin 24, (e4State k a) ^ 2) = 1 := by
    have hPow : ∀ a : Fin 24,
        (e4State k a) ^ 2 = (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2 / (12 * S) := by
      intro a
      unfold e4State
      rw [div_pow, Real.sq_sqrt h12S]
    simp_rw [hPow]
    rw [sum_div_eq, root24Coord_sum_dot_sq]
    change 12 * S / (12 * S) = 1
    field_simp [hSne]
  refine ⟨hNormE4, ?_⟩
  have hStep : ∀ a : Fin 24,
      (∑ b : Fin 24, (pi9 a b : ℝ) * hShift k b * e4State k b) =
        ((∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2 - S / 2) /
          (Real.sqrt 2 * Real.sqrt (12 * S)) := by
    intro a
    have hPull :
        (∑ b : Fin 24, (pi9 a b : ℝ) * hShift k b * e4State k b) =
          (∑ b : Fin 24, (pi9 a b : ℝ) * (∑ μ : Fin 4, (root24Coord b μ : ℝ) * k μ) ^ 2) /
            (Real.sqrt 2 * Real.sqrt (12 * S)) := by
      rw [← sum_div_eq]
      refine Finset.sum_congr rfl fun b _ => ?_
      unfold hShift e4State
      ring
    rw [hPull, pi9_on_rootDotSq]
  simp_rw [hStep]
  have hSqDen : (Real.sqrt 2 * Real.sqrt (12 * S)) ^ 2 = 24 * S := by
    rw [mul_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2), Real.sq_sqrt h12S]
    ring
  have hPow : ∀ a : Fin 24,
      (((∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2 - S / 2) /
          (Real.sqrt 2 * Real.sqrt (12 * S))) ^ 2 =
        ((∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 4 -
         S * (∑ μ : Fin 4, (root24Coord a μ : ℝ) * k μ) ^ 2 +
         S ^ 2 / 4) / (24 * S) := by
    intro a
    rw [div_pow, hSqDen]
    ring
  simp_rw [hPow]
  rw [sum_div_eq, Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum]
  rw [root24Coord_sum_dot_pow4, root24Coord_sum_dot_sq]
  have hConst : (∑ _a : Fin 24, S ^ 2 / 4) = 24 * (S ^ 2 / 4) := by
    simp [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
  rw [hConst]
  change (12 * S ^ 2 - S * (12 * S) + 24 * (S ^ 2 / 4)) / (24 * S) = S / 4
  field_simp [hSne]
  ring

/-- Exact closed-form quadratic dispersion coefficient `c_2(M) = (1/8) cot M` of the site-local
    `W(F_4)` 24-port coin. -/
noncomputable def localC2 (M : ℝ) : ℝ :=
  (1 / 8) * (Real.cos M / Real.sin M)

/-- Exact closed-form inertia ratio `R_local(M) = tan M / M` of the site-local `W(F_4)` coin. -/
noncomputable def localInertiaRatio (M : ℝ) : ℝ :=
  Real.tan M / M

/-- Exact closed-form quartic dispersion coefficient `c_4(M, phi_9)` of the `3 x 3` reduction. -/
noncomputable def localC4 (M phi9 : ℝ) : ℝ :=
  -(1 / 192) * (Real.cos M / Real.sin M) +
  (1 / 128) * (Real.cos M / Real.sin M) ^ 2 *
    (Real.cos ((M - phi9) / 2) / Real.sin ((M - phi9) / 2) +
     Real.tan M - Real.cos M / Real.sin M)

/-- Exact closed-form quartic kurtosis ratio
    `rho_local(M, phi_9) = M cot M - (1/3) M tan M - M cot((M - phi_9)/2)`. -/
noncomputable def localKurtosis (M phi9 : ℝ) : ℝ :=
  M * (Real.cos M / Real.sin M) -
  (1 / 3) * M * Real.tan M -
  M * (Real.cos ((M - phi9) / 2) / Real.sin ((M - phi9) / 2))

/-- Exact global `W(F_4)` cross-line mixer kurtosis `M cot M + (16/3) M tan(M / 2)` for direct
    defect comparison against the site-local `phi_9 = pi` coin. -/
noncomputable def globalMixerKurtosis (M : ℝ) : ℝ :=
  M * (Real.cos M / Real.sin M) + (16 / 3) * M * Real.tan (M / 2)

private theorem secular_3x3_trig_identities (E M phi9 : ℝ) :
    (Real.sin ((3 * E - phi9) / 2) - Real.sin ((E + 2 * M - phi9) / 2) -
      Real.sin ((E + phi9) / 2) - Real.sin ((E - 2 * M - phi9) / 2) =
      -4 * Real.sin ((E - M) / 2) * Real.sin ((E + M) / 2) * Real.sin ((E - phi9) / 2)) ∧
    ((1 / 2) * Real.sin ((3 * M - phi9) / 2) + (1 / 2) * Real.sin ((M + phi9) / 2) +
      Real.sin ((-M - phi9) / 2) =
      Real.cos M * Real.sin ((M - phi9) / 2)) ∧
    ((1 / 4) * Real.cos ((3 * M - phi9) / 2) + (1 / 4) * Real.cos ((M + phi9) / 2) +
      (1 / 2) * Real.cos ((-M - phi9) / 2) =
      Real.cos M * Real.cos ((M - phi9) / 2) + (1 / 2) * Real.sin M * Real.sin ((M - phi9) / 2)) := by
  refine ⟨?_, ?_, ?_⟩
  · have hA : (3 * E - phi9) / 2 = ((E - phi9) / 2) + E := by ring
    have hB : (E + 2 * M - phi9) / 2 = ((E - phi9) / 2) + M := by ring
    have hC : (E + phi9) / 2 = E - ((E - phi9) / 2) := by ring
    have hD : (E - 2 * M - phi9) / 2 = ((E - phi9) / 2) - M := by ring
    have hEM : (E - M) / 2 + (E + M) / 2 = E := by ring
    have hEsub : (E + M) / 2 - (E - M) / 2 = M := by ring
    rw [hA, hB, hC, hD, Real.sin_add, Real.sin_add, Real.sin_sub, Real.sin_sub]
    have hProd : 2 * Real.sin ((E - M) / 2) * Real.sin ((E + M) / 2) = Real.cos M - Real.cos E := by
      have hc1 := Real.cos_add ((E - M) / 2) ((E + M) / 2)
      have hc2 := Real.cos_sub ((E + M) / 2) ((E - M) / 2)
      rw [hEM] at hc1
      rw [hEsub] at hc2
      linarith
    linear_combination 2 * Real.sin ((E - phi9) / 2) * hProd
  · have h1 : (3 * M - phi9) / 2 = M + (M - phi9) / 2 := by ring
    have h2 : (M + phi9) / 2 = M - (M - phi9) / 2 := by ring
    have h3 : (-M - phi9) / 2 = -((M + phi9) / 2) := by ring
    rw [h3, Real.sin_neg, h1, h2, Real.sin_add, Real.sin_sub]
    ring
  · have h1 : (3 * M - phi9) / 2 = M + (M - phi9) / 2 := by ring
    have h2 : (M + phi9) / 2 = M - (M - phi9) / 2 := by ring
    have h3 : (-M - phi9) / 2 = -((M + phi9) / 2) := by ring
    rw [h3, Real.cos_neg, h1, h2, Real.cos_add, Real.cos_sub]
    ring

private theorem localKurtosis_eq_ratio (M phi9 : ℝ)
    (hSin : Real.sin M ≠ 0) (hCos : Real.cos M ≠ 0)
    (hAlpha : Real.sin ((M - phi9) / 2) ≠ 0) :
    -2 * M * localC4 M phi9 / (localC2 M) ^ 2 = localKurtosis M phi9 := by
  unfold localC4 localC2 localKurtosis
  rw [Real.tan_eq_sin_div_cos]
  field_simp [hSin, hCos, hAlpha]
  ring

private theorem localKurtosis_pi_eq (M : ℝ) (hCosHalf : Real.cos (M / 2) ≠ 0) :
    localKurtosis M Real.pi =
      M * (Real.cos M / Real.sin M) - (1 / 3) * M * Real.tan M + M * Real.tan (M / 2) := by
  unfold localKurtosis
  have hArg : (M - Real.pi) / 2 = M / 2 - Real.pi / 2 := by ring
  rw [hArg, Real.cos_sub_pi_div_two, Real.sin_sub_pi_div_two]
  simp only [Real.tan_eq_sin_div_cos]
  field_simp [hCosHalf]
  ring

private theorem localKurtosis_neg_M_eq (M : ℝ) :
    localKurtosis M (-M) = -(1 / 3) * M * Real.tan M := by
  unfold localKurtosis
  have hArg : (M - -M) / 2 = M := by ring
  rw [hArg]
  ring

private theorem nonneg_of_deriv_global (f f' : ℝ → ℝ) (hf0 : f 0 = 0)
    (hD : ∀ t : ℝ, HasDerivAt f (f' t) t) (hPos : ∀ t : ℝ, 0 ≤ t → 0 ≤ f' t) :
    ∀ x : ℝ, 0 ≤ x → 0 ≤ f x := by
  intro x hx
  exact image_le_of_deriv_right_le_deriv_boundary
    (f := fun _ : ℝ => (0 : ℝ)) (f' := fun _ : ℝ => (0 : ℝ))
    (B := f) (B' := f') (a := 0) (b := x)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).continuousAt.continuousWithinAt)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).hasDerivWithinAt)
    (by rw [hf0])
    (fun t _ => (hD t).continuousAt.continuousWithinAt)
    (fun t _ => (hD t).hasDerivWithinAt)
    (fun t ht => hPos t ht.1)
    ⟨hx, le_rfl⟩

private theorem hgrc_small_trig_bounds (u : ℝ) (hu0 : 0 < u) (hu1 : u ≤ 1 / 4) :
    0 < Real.sin u ∧ Real.sin u ≤ u ∧ u - u ^ 3 / 6 ≤ Real.sin u ∧
    Real.sin u ≤ u - u ^ 3 / 6 + u ^ 5 / 120 ∧
    0 < Real.cos u ∧ 1 - u ^ 2 / 2 ≤ Real.cos u ∧
    Real.cos u ≤ 1 - u ^ 2 / 2 + u ^ 4 / 24 ∧
    1 - u ^ 2 / 2 + u ^ 4 / 24 - u ^ 6 / 720 ≤ Real.cos u := by
  have hCosLe1 : ∀ t : ℝ, Real.cos t ≤ 1 := fun t => by
    have h := Real.sin_sq_add_cos_sq t
    nlinarith [sq_nonneg (Real.sin t)]
  have hg1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - Real.sin t :=
    nonneg_of_deriv_global (fun t => t - Real.sin t) (fun t => 1 - Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).sub (hasDerivAt_sin_local t))
      (fun t _ => by linarith [hCosLe1 t])
  have hg2 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 2 / 2 - (1 - Real.cos t) :=
    nonneg_of_deriv_global (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (fun t => t - Real.sin t) (by simp)
      (fun t => by
        have h := ((hasDerivAt_pow 2 t).div_const 2).sub
          ((hasDerivAt_const t (1 : ℝ)).sub (hasDerivAt_cos_local t))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg1
  have hg3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - t + t ^ 3 / 6 :=
    nonneg_of_deriv_global (fun t => Real.sin t - t + t ^ 3 / 6)
      (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (by simp)
      (fun t => by
        have h := ((hasDerivAt_sin_local t).sub (hasDerivAt_id t)).add
          ((hasDerivAt_pow 3 t).div_const 6)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      hg2
  have hg4 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24) :=
    nonneg_of_deriv_global (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24))
      (fun t => Real.sin t - t + t ^ 3 / 6) (by simp)
      (fun t => by
        have h := ((hasDerivAt_const t (1 : ℝ)).sub (hasDerivAt_cos_local t)).sub
          (((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg3
  have hg5 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t :=
    nonneg_of_deriv_global (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t)
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24)) (by simp)
      (fun t => by
        have h := (((hasDerivAt_id t).sub ((hasDerivAt_pow 3 t).div_const 6)).add
          ((hasDerivAt_pow 5 t).div_const 120)).sub (hasDerivAt_sin_local t)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      hg4
  have hg6 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t) :=
    nonneg_of_deriv_global (fun t => (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t))
      (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t) (by simp)
      (fun t => by
        have h := ((((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24)).add
          ((hasDerivAt_pow 6 t).div_const 720)).sub
          ((hasDerivAt_const t (1 : ℝ)).sub (hasDerivAt_cos_local t))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg5
  have huNn : 0 ≤ u := le_of_lt hu0
  have h1 := hg1 u huNn
  have h2 := hg2 u huNn
  have h3 := hg3 u huNn
  have h4 := hg4 u huNn
  have h5 := hg5 u huNn
  have h6 := hg6 u huNn
  have hSq : u ^ 2 ≤ 1 / 16 := by nlinarith
  have hU3 : u ^ 3 ≤ u / 16 := by nlinarith [show u ^ 3 = u * u ^ 2 by ring]
  exact ⟨by linarith, by linarith, by linarith, by linarith, by linarith, by linarith,
    by linarith, by linarith⟩

private theorem hgrc_tan_bracket (u : ℝ) (hu0 : 0 < u) (hu1 : u ≤ 1 / 4) :
    u + u ^ 3 / 3 < Real.tan u ∧ Real.tan u ≤ u + (1 / 3 + 1 / 40) * u ^ 3 := by
  obtain ⟨_, _, hSinGe, hSinUp5, hCosPos, hCosLo, hCosUp, _⟩ := hgrc_small_trig_bounds u hu0 hu1
  have hU2 : u ^ 2 ≤ 1 / 16 := by nlinarith
  have hU3pos : 0 < u ^ 3 := by positivity
  have hU5pos : 0 < u ^ 5 := by positivity
  have hU5 : u ^ 5 ≤ u ^ 3 / 16 := by nlinarith [show u ^ 5 = u ^ 3 * u ^ 2 by ring]
  have hU7 : u ^ 7 ≤ u ^ 5 / 16 := by nlinarith [show u ^ 7 = u ^ 5 * u ^ 2 by ring]
  rw [Real.tan_eq_sin_div_cos]
  constructor
  · rw [lt_div_iff₀ hCosPos]
    have hMul : (u + u ^ 3 / 3) * Real.cos u ≤ (u + u ^ 3 / 3) * (1 - u ^ 2 / 2 + u ^ 4 / 24) :=
      mul_le_mul_of_nonneg_left hCosUp (by positivity)
    have hPoly : (u + u ^ 3 / 3) * (1 - u ^ 2 / 2 + u ^ 4 / 24) =
        u - u ^ 3 / 6 - u ^ 5 / 8 + u ^ 7 / 72 := by ring
    linarith
  · rw [div_le_iff₀ hCosPos]
    have hMul : (u + (1 / 3 + 1 / 40) * u ^ 3) * (1 - u ^ 2 / 2) ≤
        (u + (1 / 3 + 1 / 40) * u ^ 3) * Real.cos u :=
      mul_le_mul_of_nonneg_left hCosLo (by positivity)
    have hPoly : (u + (1 / 3 + 1 / 40) * u ^ 3) * (1 - u ^ 2 / 2) =
        u - (1 / 6 - 1 / 40) * u ^ 3 - (1 / 6 + 1 / 80) * u ^ 5 := by ring
    linarith

private theorem hgrc_mcot_bracket (M : ℝ) (hM0 : 0 < M) (hM1 : M ≤ 1 / 4) :
    1 - M ^ 2 / 3 - M ^ 4 / 30 < M * (Real.cos M / Real.sin M) ∧
    M * (Real.cos M / Real.sin M) < 1 - M ^ 2 / 3 := by
  obtain ⟨hSinPos, _, hSinGe, hSinUp5, _, _, hCosUp, hCosLo4⟩ := hgrc_small_trig_bounds M hM0 hM1
  have hM2 : M ^ 2 ≤ 1 / 16 := by nlinarith
  have hM3pos : 0 < M ^ 3 := by positivity
  have hM5pos : 0 < M ^ 5 := by positivity
  have hM7pos : 0 < M ^ 7 := by positivity
  have hM9pos : 0 < M ^ 9 := by positivity
  have hM5 : M ^ 5 ≤ M ^ 3 / 16 := by nlinarith [show M ^ 5 = M ^ 3 * M ^ 2 by ring]
  have hM7 : M ^ 7 ≤ M ^ 5 / 16 := by nlinarith [show M ^ 7 = M ^ 5 * M ^ 2 by ring]
  have hM9 : M ^ 9 ≤ M ^ 7 / 16 := by nlinarith [show M ^ 9 = M ^ 7 * M ^ 2 by ring]
  have hRewrite : M * (Real.cos M / Real.sin M) = M * Real.cos M / Real.sin M := by ring
  rw [hRewrite]
  constructor
  · rw [lt_div_iff₀ hSinPos]
    have hPosCoef : 0 ≤ 1 - M ^ 2 / 3 - M ^ 4 / 30 := by
      have hM4 : M ^ 4 ≤ M ^ 2 / 16 := by nlinarith [show M ^ 4 = M ^ 2 * M ^ 2 by ring]
      linarith
    have hMul : (1 - M ^ 2 / 3 - M ^ 4 / 30) * Real.sin M ≤
        (1 - M ^ 2 / 3 - M ^ 4 / 30) * (M - M ^ 3 / 6 + M ^ 5 / 120) :=
      mul_le_mul_of_nonneg_left hSinUp5 hPosCoef
    have hCosM : M * (1 - M ^ 2 / 2 + M ^ 4 / 24 - M ^ 6 / 720) ≤ M * Real.cos M :=
      mul_le_mul_of_nonneg_left hCosLo4 (le_of_lt hM0)
    have hP1 : (1 - M ^ 2 / 3 - M ^ 4 / 30) * (M - M ^ 3 / 6 + M ^ 5 / 120) =
        M - M ^ 3 / 2 + (1 / 18 + 1 / 120 - 1 / 30) * M ^ 5 +
        (1 / 180 - 1 / 360) * M ^ 7 - (1 / 3600) * M ^ 9 := by ring
    have hP2 : M * (1 - M ^ 2 / 2 + M ^ 4 / 24 - M ^ 6 / 720) =
        M - M ^ 3 / 2 + M ^ 5 / 24 - M ^ 7 / 720 := by ring
    linarith
  · rw [div_lt_iff₀ hSinPos]
    have hPosCoef : 0 ≤ 1 - M ^ 2 / 3 := by linarith
    have hMul : (1 - M ^ 2 / 3) * (M - M ^ 3 / 6) ≤ (1 - M ^ 2 / 3) * Real.sin M :=
      mul_le_mul_of_nonneg_left hSinGe hPosCoef
    have hCosM : M * Real.cos M ≤ M * (1 - M ^ 2 / 2 + M ^ 4 / 24) :=
      mul_le_mul_of_nonneg_left hCosUp (le_of_lt hM0)
    have hP1 : (1 - M ^ 2 / 3) * (M - M ^ 3 / 6) = M - M ^ 3 / 2 + M ^ 5 / 18 := by ring
    have hP2 : M * (1 - M ^ 2 / 2 + M ^ 4 / 24) = M - M ^ 3 / 2 + M ^ 5 / 24 := by ring
    linarith

private theorem hgrc_local_kurtosis_pi_bounds (M : ℝ) (hM0 : 0 < M) (hM1 : M ≤ 1 / 4) :
    1 < localInertiaRatio M ∧ localInertiaRatio M ≤ 1 + M ^ 2 ∧
    0 < 1 - localKurtosis M Real.pi ∧
    1 - localKurtosis M Real.pi < (1 / 5) * M ^ 2 ∧
    10 * (1 - localKurtosis M Real.pi) < globalMixerKurtosis M - 1 := by
  obtain ⟨hTanLo, hTanHi⟩ := hgrc_tan_bracket M hM0 hM1
  obtain ⟨hTanHLo, hTanHHi⟩ := hgrc_tan_bracket (M / 2) (by linarith) (by linarith)
  obtain ⟨hMcotLo, hMcotHi⟩ := hgrc_mcot_bracket M hM0 hM1
  have hCosHPos : 0 < Real.cos (M / 2) := (hgrc_small_trig_bounds (M / 2) (by linarith) (by linarith)).2.2.2.2.1
  have hM2 : M ^ 2 ≤ 1 / 16 := by nlinarith
  have hM2pos : 0 < M ^ 2 := by positivity
  have hM3pos : 0 < M ^ 3 := by positivity
  have hM4 : M ^ 4 ≤ M ^ 2 / 16 := by nlinarith [show M ^ 4 = M ^ 2 * M ^ 2 by ring]
  have hRlo : 1 < localInertiaRatio M := by
    unfold localInertiaRatio
    rw [lt_div_iff₀ hM0]
    linarith
  have hRhi : localInertiaRatio M ≤ 1 + M ^ 2 := by
    unfold localInertiaRatio
    rw [div_le_iff₀ hM0]
    have h1 : (1 + M ^ 2) * M = M + M ^ 3 := by ring
    linarith
  rw [localKurtosis_pi_eq M (ne_of_gt hCosHPos)]
  have hT1Lo : (1 / 3) * M * (M + M ^ 3 / 3) < (1 / 3) * M * Real.tan M :=
    mul_lt_mul_of_pos_left hTanLo (by positivity)
  have hT1Hi : (1 / 3) * M * Real.tan M ≤ (1 / 3) * M * (M + (1 / 3 + 1 / 40) * M ^ 3) :=
    mul_le_mul_of_nonneg_left hTanHi (by positivity)
  have hT2Lo : M * (M / 2 + (M / 2) ^ 3 / 3) < M * Real.tan (M / 2) :=
    mul_lt_mul_of_pos_left hTanHLo hM0
  have hT2Hi : M * Real.tan (M / 2) ≤ M * (M / 2 + (1 / 3 + 1 / 40) * (M / 2) ^ 3) :=
    mul_le_mul_of_nonneg_left hTanHHi (le_of_lt hM0)
  have hP1 : (1 / 3) * M * (M + M ^ 3 / 3) = M ^ 2 / 3 + M ^ 4 / 9 := by ring
  have hP2 : (1 / 3) * M * (M + (1 / 3 + 1 / 40) * M ^ 3) = M ^ 2 / 3 + (43 / 360) * M ^ 4 := by ring
  have hP3 : M * (M / 2 + (M / 2) ^ 3 / 3) = M ^ 2 / 2 + M ^ 4 / 24 := by ring
  have hP4 : M * (M / 2 + (1 / 3 + 1 / 40) * (M / 2) ^ 3) = M ^ 2 / 2 + (43 / 960) * M ^ 4 := by ring
  have hKDefPos : 0 < 1 - (M * (Real.cos M / Real.sin M) - (1 / 3) * M * Real.tan M + M * Real.tan (M / 2)) := by
    linarith
  have hKDefHi : 1 - (M * (Real.cos M / Real.sin M) - (1 / 3) * M * Real.tan M + M * Real.tan (M / 2)) <
      (1 / 5) * M ^ 2 := by
    linarith
  have hMixDefLo : 2 * M ^ 2 < globalMixerKurtosis M - 1 := by
    unfold globalMixerKurtosis
    have hT3 : (16 / 3) * (M * (M / 2 + (M / 2) ^ 3 / 3)) < (16 / 3) * (M * Real.tan (M / 2)) :=
      mul_lt_mul_of_pos_left hT2Lo (by positivity)
    have hP5 : (16 / 3) * M * Real.tan (M / 2) = (16 / 3) * (M * Real.tan (M / 2)) := by ring
    linarith
  exact ⟨hRlo, hRhi, hKDefPos, hKDefHi, by linarith⟩

private theorem exists_exact_relativistic_phi9 (M : ℝ) (hM0 : 0 < M) (hM1 : M ≤ 1 / 4) :
    ∃ phi9 : ℝ, M < phi9 ∧ phi9 < M + Real.pi ∧
      Real.sin ((M - phi9) / 2) ≠ 0 ∧ localKurtosis M phi9 = 1 := by
  obtain ⟨hSinPos, hSinLe, _, _, hCosPos, _, hCosUp, _⟩ := hgrc_small_trig_bounds M hM0 hM1
  have hTanPos : 0 < Real.tan M := by
    rw [Real.tan_eq_sin_div_cos]
    exact div_pos hSinPos hCosPos
  have hCotLtInv : Real.cos M / Real.sin M < 1 / M := by
    rw [div_lt_div_iff₀ hSinPos hM0]
    have hM2pos : 0 < M ^ 2 := by positivity
    have hM4le : M ^ 4 ≤ M ^ 2 / 16 := by nlinarith
    have hCosLt1 : Real.cos M < 1 := by nlinarith
    nlinarith
  set D : ℝ := Real.cos M / Real.sin M - Real.tan M / 3 - 1 / M
  have hDneg : D < 0 := by
    change Real.cos M / Real.sin M - Real.tan M / 3 - 1 / M < 0
    linarith
  let f : ℝ → ℝ := fun α => Real.cos α - D * Real.sin α
  have hCont : ContinuousOn f (Set.Icc (-(Real.pi / 2)) 0) :=
    (Real.continuous_cos.sub (continuous_const.mul Real.continuous_sin)).continuousOn
  have hLeft : f (-(Real.pi / 2)) = D := by
    dsimp only [f]
    rw [Real.cos_neg, Real.sin_neg, Real.cos_pi_div_two, Real.sin_pi_div_two]
    ring
  have hRight : f 0 = 1 := by
    dsimp only [f]
    rw [Real.cos_zero, Real.sin_zero]
    ring
  have hLe : -(Real.pi / 2) ≤ (0 : ℝ) := by linarith [Real.pi_pos]
  have hZeroMem : (0 : ℝ) ∈ Set.Icc (f (-(Real.pi / 2))) (f 0) := by
    rw [hLeft, hRight]
    exact ⟨le_of_lt hDneg, by norm_num⟩
  obtain ⟨α, ⟨hαLo, hαHi⟩, hαEq⟩ := intermediate_value_Icc hLe hCont hZeroMem
  have hαNeLeft : α ≠ -(Real.pi / 2) := by
    intro h; rw [h, hLeft] at hαEq; linarith
  have hαNeRight : α ≠ 0 := by
    intro h; rw [h, hRight] at hαEq; norm_num at hαEq
  have hαGt : -(Real.pi / 2) < α := lt_of_le_of_ne hαLo (Ne.symm hαNeLeft)
  have hαLt : α < 0 := lt_of_le_of_ne hαHi hαNeRight
  have hSinNeg : Real.sin α < 0 := by
    have hNegPos : 0 < -α := by linarith
    have hNegLtPi : -α < Real.pi := by linarith [Real.pi_pos]
    have hPos := Real.sin_pos_of_pos_of_lt_pi hNegPos hNegLtPi
    rw [Real.sin_neg] at hPos
    linarith
  have hSinNe : Real.sin α ≠ 0 := ne_of_lt hSinNeg
  have hCotEq : Real.cos α / Real.sin α = D := by
    rw [div_eq_iff hSinNe]
    have hEq : Real.cos α - D * Real.sin α = 0 := hαEq
    linarith
  refine ⟨M - 2 * α, by linarith, by linarith, ?_, ?_⟩
  · have hArg : (M - (M - 2 * α)) / 2 = α := by ring
    rw [hArg]
    exact hSinNe
  · unfold localKurtosis
    have hArg : (M - (M - 2 * α)) / 2 = α := by ring
    rw [hArg, hCotEq]
    have hMne : M ≠ 0 := ne_of_gt hM0
    change M * (Real.cos M / Real.sin M) - (1 / 3) * M * Real.tan M -
      M * (Real.cos M / Real.sin M - Real.tan M / 3 - 1 / M) = 1
    field_simp [hMne]
    ring

private theorem localKurtosis_neg_control_bounds (M : ℝ) (hM0 : 0 < M) (hM1 : M ≤ 1 / 4) :
    localKurtosis M (-M) < 0 ∧ |localKurtosis M (-M)| ≤ (1 / 3) * M ^ 2 * (1 + M ^ 2) := by
  obtain ⟨hRlo, hRhi, _, _, _⟩ := hgrc_local_kurtosis_pi_bounds M hM0 hM1
  rw [localKurtosis_neg_M_eq]
  have hTanGt : M < Real.tan M := by
    unfold localInertiaRatio at hRlo
    simpa using (lt_div_iff₀ hM0).mp hRlo
  have hTanLe : Real.tan M ≤ M * (1 + M ^ 2) := by
    unfold localInertiaRatio at hRhi
    have h := (div_le_iff₀ hM0).mp hRhi
    linarith
  have hNeg : -(1 / 3) * M * Real.tan M < 0 := by nlinarith
  refine ⟨hNeg, ?_⟩
  rw [abs_of_neg hNeg]
  nlinarith

/-- Headline Theorem 2 (Strictly Site-Local `W(F_4)` 24-Port Relativistic Coin, Exact `3 x 3`
    Reduction, `O(4)` Isotropy, Parameter-Free `phi_9 = pi` Bound, Exact `phi_9*(M)`, and
    Non-Relativistic Negative Control):
    Certifies the 5 rational spectral projectors of the `W(F_4)` association scheme, their exact
    Clebsch-Gordan selection zeros and `O(4)`-isotropic norms `|k|^2 / 4`, the exact `3 x 3`
    secular identities and kurtosis formula `rho_local(M, phi_9)`, the parameter-free `phi_9 = pi`
    improvement over the global cross-line mixer (`> 10x` smaller kurtosis defect), existence of
    the exact finite-`M` relativistic phase `phi_9*(M)` with `rho_local(M, phi_9*(M)) = 1`, and
    the rank-1 negative control `rho_local(M, -M) = -(1/3) M tan M -> 0`. -/
theorem thm_hgrc_local_wf4_coin_3x3_reduction_and_isotropy :
    ((∀ (r s : Fin 5) (a b : Fin 24),
        (∑ m : Fin 24, wf4Pi r a m * wf4Pi s m b) = if r = s then wf4Pi r a b else 0) ∧
     ((∑ a : Fin 24, pi1 a a) = 1 ∧ (∑ a : Fin 24, pi2 a a) = 2 ∧
      (∑ a : Fin 24, pi9 a a) = 9 ∧ (∑ a : Fin 24, pi4 a a) = 4 ∧
      (∑ a : Fin 24, pi8 a a) = 8) ∧
     (∀ a b : Fin 24, (∑ r : Fin 5, wf4Pi r a b) = if a = b then 1 else 0) ∧
     (∀ (g : Fin 4) (r : Fin 5) (a b : Fin 24),
        wf4Pi r (wf4Gen g a) (wf4Gen g b) = wf4Pi r a b)) ∧
    ((∀ (b : Fin 5), b ≠ 3 → ∀ (k : Fin 4 → ℝ) (i j : Fin 24),
        (∑ m : Fin 24, (wf4Pi 0 i m : ℝ) * hShift k m * (wf4Pi b m j : ℝ)) = 0) ∧
     (∀ (k : Fin 4 → ℝ) (i j : Fin 24),
        (∑ m : Fin 24, (wf4Pi 1 i m : ℝ) * hShift k m * (wf4Pi 3 m j : ℝ)) = 0) ∧
     (∀ (k : Fin 4 → ℝ) (i j : Fin 24),
        (∑ m : Fin 24, (wf4Pi 4 i m : ℝ) * hShift k m * (wf4Pi 3 m j : ℝ)) = 0) ∧
     (∀ k : Fin 4 → ℝ,
        (∑ a : Fin 24, (∑ b : Fin 24, (pi4 a b : ℝ) * hShift k b * (1 / Real.sqrt 24)) ^ 2) =
          (∑ μ : Fin 4, k μ ^ 2) / 4) ∧
     (∀ k : Fin 4 → ℝ, 0 < ∑ μ : Fin 4, k μ ^ 2 →
        (∑ a : Fin 24, (e4State k a) ^ 2) = 1 ∧
        (∑ a : Fin 24, (∑ b : Fin 24, (pi9 a b : ℝ) * hShift k b * e4State k b) ^ 2) =
          (∑ μ : Fin 4, k μ ^ 2) / 4)) ∧
    ((∀ E M phi9 : ℝ,
        (Real.sin ((3 * E - phi9) / 2) - Real.sin ((E + 2 * M - phi9) / 2) -
          Real.sin ((E + phi9) / 2) - Real.sin ((E - 2 * M - phi9) / 2) =
          -4 * Real.sin ((E - M) / 2) * Real.sin ((E + M) / 2) * Real.sin ((E - phi9) / 2)) ∧
        ((1 / 2) * Real.sin ((3 * M - phi9) / 2) + (1 / 2) * Real.sin ((M + phi9) / 2) +
          Real.sin ((-M - phi9) / 2) =
          Real.cos M * Real.sin ((M - phi9) / 2)) ∧
        ((1 / 4) * Real.cos ((3 * M - phi9) / 2) + (1 / 4) * Real.cos ((M + phi9) / 2) +
          (1 / 2) * Real.cos ((-M - phi9) / 2) =
          Real.cos M * Real.cos ((M - phi9) / 2) + (1 / 2) * Real.sin M * Real.sin ((M - phi9) / 2))) ∧
     (∀ M phi9 : ℝ, Real.sin M ≠ 0 → Real.cos M ≠ 0 → Real.sin ((M - phi9) / 2) ≠ 0 →
        -2 * M * localC4 M phi9 / (localC2 M) ^ 2 = localKurtosis M phi9) ∧
     (∀ M : ℝ, 0 < M → M ≤ 1 / 4 →
        1 < localInertiaRatio M ∧ localInertiaRatio M ≤ 1 + M ^ 2 ∧
        0 < 1 - localKurtosis M Real.pi ∧
        1 - localKurtosis M Real.pi < (1 / 5) * M ^ 2 ∧
        10 * (1 - localKurtosis M Real.pi) < globalMixerKurtosis M - 1 ∧
        (∃ phi9 : ℝ, M < phi9 ∧ phi9 < M + Real.pi ∧
          Real.sin ((M - phi9) / 2) ≠ 0 ∧ localKurtosis M phi9 = 1) ∧
        localKurtosis M (-M) = -(1 / 3) * M * Real.tan M ∧
        localKurtosis M (-M) < 0 ∧
        |localKurtosis M (-M)| ≤ (1 / 3) * M ^ 2 * (1 + M ^ 2))) := by
  refine ⟨⟨wf4Pi_ortho, wf4Pi_traces, wf4Pi_complete, wf4Pi_equivariant⟩,
    ⟨fun b hb k i j => cg_zero_of_int 0 b (cg_int_zeros_1 b hb) k i j,
     fun k i j => cg_zero_of_int 1 3 cg_int_zeros_24 k i j,
     fun k i j => cg_zero_of_int 4 3 cg_int_zeros_84 k i j,
     normSq_pi4_hShift_v1,
     normSq_pi9_hShift_e4⟩,
    ⟨secular_3x3_trig_identities, localKurtosis_eq_ratio, ?_⟩⟩
  intro M hM0 hM1
  obtain ⟨hRlo, hRhi, hKpos, hKhi, hBetter⟩ := hgrc_local_kurtosis_pi_bounds M hM0 hM1
  obtain ⟨hNegLt, hNegAbs⟩ := localKurtosis_neg_control_bounds M hM0 hM1
  exact ⟨hRlo, hRhi, hKpos, hKhi, hBetter, exists_exact_relativistic_phi9 M hM0 hM1,
    localKurtosis_neg_M_eq M, hNegLt, hNegAbs⟩

/-! ## Section 3: Collins-Perez Discrete Rapidity Divergence Bound -/

/-- Exact closed-form antiderivative `W_31(eta) = (1/24) sinh(4 eta) - (1/12) sinh(2 eta)` of the
    `(3+1)D` Minkowski timelike rapidity integrand `cosh^2(eta) sinh^2(eta) + (1/3) sinh^4(eta)`. -/
noncomputable def cpRapidityIntegral31 (η : ℝ) : ℝ :=
  (1 / 24) * Real.sinh (4 * η) - (1 / 12) * Real.sinh (2 * η)

/-- Exact closed-form antiderivative `W_11(eta) = (1/2) sinh(2 eta)` of the `(1+1)D` hyperboloid
    boost-breaking integrand `cosh^2(eta) + sinh^2(eta)`. -/
noncomputable def cpRapidityIntegral11 (η : ℝ) : ℝ :=
  (1 / 2) * Real.sinh (2 * η)

/-- Exact hyperbolic-substitution antiderivative `-(1/6) (sinh theta / cosh theta)^3` of the
    Collins-Perez fixed-spatial-cutoff radial integrand `-(1/2) sinh^2(theta) / cosh^4(theta)`
    under `q = m sinh theta`. -/
noncomputable def cpSpatialTanhAntideriv (θ : ℝ) : ℝ :=
  -(1 / 6) * (Real.sinh θ / Real.cosh θ) ^ 3

private theorem cp_integrand31_eq (η : ℝ) :
    Real.cosh η ^ 2 * Real.sinh η ^ 2 + (1 / 3) * Real.sinh η ^ 4 =
      (1 / 6) * Real.cosh (4 * η) - (1 / 6) * Real.cosh (2 * η) := by
  rw [Real.cosh_eq, Real.sinh_eq, Real.cosh_eq, Real.cosh_eq]
  have h2 : Real.exp (2 * η) = Real.exp η ^ 2 := by
    rw [show 2 * η = η + η by ring, Real.exp_add, sq]
  have hm2 : Real.exp (-(2 * η)) = Real.exp (-η) ^ 2 := by
    rw [show -(2 * η) = -η + -η by ring, Real.exp_add, sq]
  have h4 : Real.exp (4 * η) = Real.exp η ^ 4 := by
    rw [show 4 * η = 2 * η + 2 * η by ring, Real.exp_add, h2]; ring
  have hm4 : Real.exp (-(4 * η)) = Real.exp (-η) ^ 4 := by
    rw [show -(4 * η) = -(2 * η) + -(2 * η) by ring, Real.exp_add, hm2]; ring
  have hProd : Real.exp η * Real.exp (-η) = 1 := by
    rw [← Real.exp_add, add_neg_cancel, Real.exp_zero]
  rw [h2, hm2, h4, hm4]
  linear_combination
    -(1 / 12) * (Real.exp η ^ 2 + Real.exp (-η) ^ 2) * hProd

private theorem cp_w31_deriv (η : ℝ) :
    HasDerivAt cpRapidityIntegral31
      (Real.cosh η ^ 2 * Real.sinh η ^ 2 + (1 / 3) * Real.sinh η ^ 4) η := by
  unfold cpRapidityIntegral31
  have h4 : HasDerivAt (fun t : ℝ => Real.sinh (4 * t)) (Real.cosh (4 * η) * 4) η := by
    have hLin : HasDerivAt (fun t : ℝ => 4 * t) 4 η := by
      simpa using (hasDerivAt_id η).const_mul (4 : ℝ)
    exact (hasDerivAt_sinh_local (4 * η)).comp η hLin
  have h2 : HasDerivAt (fun t : ℝ => Real.sinh (2 * t)) (Real.cosh (2 * η) * 2) η := by
    have hLin : HasDerivAt (fun t : ℝ => 2 * t) 2 η := by
      simpa using (hasDerivAt_id η).const_mul (2 : ℝ)
    exact (hasDerivAt_sinh_local (2 * η)).comp η hLin
  have hSub := (h4.const_mul (1 / 24 : ℝ)).sub (h2.const_mul (1 / 12 : ℝ))
  refine hSub.congr_deriv ?_
  rw [cp_integrand31_eq]
  ring

private theorem exp_le_exp_local {a b : ℝ} (h : a ≤ b) : Real.exp a ≤ Real.exp b := by
  rcases lt_or_eq_of_le h with hlt | rfl
  · exact le_of_lt (Real.exp_lt_exp.mpr hlt)
  · exact le_refl _

private theorem cp_w31_exp_bounds (η : ℝ) (hη : 1 ≤ η) :
    (1 / 96) * Real.exp (4 * η) ≤ cpRapidityIntegral31 η ∧
    cpRapidityIntegral31 η ≤ (1 / 48) * Real.exp (4 * η) := by
  unfold cpRapidityIntegral31
  rw [Real.sinh_eq, Real.sinh_eq]
  have hExp2Ge : 4 ≤ Real.exp (2 * η) := by
    have hExp1 : 2 ≤ Real.exp 1 := by linarith [Real.add_one_le_exp (1 : ℝ)]
    have hPow : Real.exp 1 ^ 2 ≤ Real.exp (2 * η) := by
      rw [sq, ← Real.exp_add, show (1 : ℝ) + 1 = 2 by norm_num]
      exact exp_le_exp_local (by linarith)
    nlinarith
  have hExp2Pos : 0 < Real.exp (2 * η) := Real.exp_pos (2 * η)
  have hExp4Eq : Real.exp (4 * η) = Real.exp (2 * η) ^ 2 := by
    rw [show 4 * η = 2 * η + 2 * η by ring, Real.exp_add, sq]
  have hNeg4LeNeg2 : Real.exp (-(4 * η)) ≤ Real.exp (-(2 * η)) :=
    exp_le_exp_local (by linarith)
  have hNeg4Pos : 0 < Real.exp (-(4 * η)) := Real.exp_pos (-(4 * η))
  have hNeg2Le1 : Real.exp (-(2 * η)) ≤ 1 := by
    rw [← Real.exp_zero]
    exact exp_le_exp_local (by linarith)
  have hExp2LeQuarter : Real.exp (2 * η) ≤ Real.exp (4 * η) / 4 := by
    rw [hExp4Eq]
    nlinarith
  exact ⟨by nlinarith, by nlinarith⟩

private theorem cp_w11_exp_bound (η : ℝ) (hη : 1 ≤ η) :
    (1 / 6) * Real.exp (2 * η) ≤ cpRapidityIntegral11 η := by
  unfold cpRapidityIntegral11
  rw [Real.sinh_eq]
  have hExp2Ge : 4 ≤ Real.exp (2 * η) := by
    have hExp1 : 2 ≤ Real.exp 1 := by linarith [Real.add_one_le_exp (1 : ℝ)]
    have hPow : Real.exp 1 ^ 2 ≤ Real.exp (2 * η) := by
      rw [sq, ← Real.exp_add, show (1 : ℝ) + 1 = 2 by norm_num]
      exact exp_le_exp_local (by linarith)
    nlinarith
  have hNeg2Le1 : Real.exp (-(2 * η)) ≤ 1 := by
    rw [← Real.exp_zero]
    exact exp_le_exp_local (by linarith)
  nlinarith

private theorem cp_spatial_tanh_deriv (θ : ℝ) :
    HasDerivAt cpSpatialTanhAntideriv (-(1 / 2) * Real.sinh θ ^ 2 / Real.cosh θ ^ 4) θ := by
  have hCoshPos : 0 < Real.cosh θ := Real.cosh_pos θ
  have hCoshNe : Real.cosh θ ≠ 0 := ne_of_gt hCoshPos
  have hQuot : HasDerivAt (fun t : ℝ => Real.sinh t / Real.cosh t)
      ((Real.cosh θ * Real.cosh θ - Real.sinh θ * Real.sinh θ) / Real.cosh θ ^ 2) θ :=
    (hasDerivAt_sinh_local θ).div (hasDerivAt_cosh_local θ) hCoshNe
  have hPow := (hasDerivAt_pow 3 (Real.sinh θ / Real.cosh θ)).comp θ hQuot
  have hMul := hPow.const_mul (-(1 / 6 : ℝ))
  refine hMul.congr_deriv ?_
  have hId := Real.cosh_sq_sub_sinh_sq θ
  have hId' : Real.cosh θ * Real.cosh θ - Real.sinh θ * Real.sinh θ = 1 := by nlinarith
  rw [hId']
  simp only [Nat.cast_ofNat, Nat.reduceSub]
  field_simp [hCoshNe]
  ring

/-- Headline Theorem 3 (Collins-Perez Real-Time Discrete Rapidity Divergence Bound and Exact
    Fixed-Spatial-Cutoff Surface Term):
    Proves that on any finite rapidity cutoff `|eta| <= eta_max` on `t^2 - r^2 = tau^2`, the
    `(3+1)D` Minkowski boost-breaking integral has exact antiderivative
    `W_31(eta) = (1/24) sinh(4 eta) - (1/12) sinh(2 eta)` growing exponentially as
    `(1/96) exp(4 eta) <= W_31(eta) <= (1/48) exp(4 eta)` for all `eta >= 1`, proves the exact
    `(1+1)D` `exp(2 eta)` divergence and discrete mass-shell anisotropy
    `(t^2 + r^2/3)/tau^2 = (4/3) cosh^2(eta) - 1/3 >= (1/3) exp(2 eta) - 1/3`, and certifies the
    exact fixed-spatial-cutoff Collins-Perez surface term `1/(24 pi^2) * (sinh theta / cosh theta)^3`. -/
theorem thm_hgrc_collins_perez_rapidity_divergence :
    (∀ η : ℝ,
      Real.cosh η ^ 2 - Real.sinh η ^ 2 = 1 ∧
      Real.cosh η ^ 2 * Real.sinh η ^ 2 + (1 / 3) * Real.sinh η ^ 4 =
        (1 / 6) * Real.cosh (4 * η) - (1 / 6) * Real.cosh (2 * η) ∧
      HasDerivAt cpRapidityIntegral31
        (Real.cosh η ^ 2 * Real.sinh η ^ 2 + (1 / 3) * Real.sinh η ^ 4) η) ∧
    cpRapidityIntegral31 0 = 0 ∧
    (∀ η : ℝ, 1 ≤ η →
      (1 / 96) * Real.exp (4 * η) ≤ cpRapidityIntegral31 η ∧
      cpRapidityIntegral31 η ≤ (1 / 48) * Real.exp (4 * η) ∧
      (1 / 6) * Real.exp (2 * η) ≤ cpRapidityIntegral11 η) ∧
    (∀ (τ η t x y z : ℝ), 0 < τ → 0 ≤ η →
      t = τ * Real.cosh η → t ^ 2 - (x ^ 2 + y ^ 2 + z ^ 2) = τ ^ 2 →
      (t ^ 2 + (x ^ 2 + y ^ 2 + z ^ 2) / 3) / τ ^ 2 = (4 / 3) * Real.cosh η ^ 2 - 1 / 3 ∧
      (1 / 3) * Real.exp (2 * η) - 1 / 3 ≤ (t ^ 2 + (x ^ 2 + y ^ 2 + z ^ 2) / 3) / τ ^ 2) ∧
    (∀ θ : ℝ,
      HasDerivAt cpSpatialTanhAntideriv (-(1 / 2) * Real.sinh θ ^ 2 / Real.cosh θ ^ 4) θ ∧
      cpSpatialTanhAntideriv 0 = 0 ∧
      -(1 / (4 * Real.pi ^ 2)) * cpSpatialTanhAntideriv θ =
        (1 / (24 * Real.pi ^ 2)) * (Real.sinh θ / Real.cosh θ) ^ 3) := by
  refine ⟨fun η => ⟨Real.cosh_sq_sub_sinh_sq η, cp_integrand31_eq η, cp_w31_deriv η⟩,
    by simp [cpRapidityIntegral31],
    fun η hη => ⟨(cp_w31_exp_bounds η hη).1, (cp_w31_exp_bounds η hη).2, cp_w11_exp_bound η hη⟩,
    ?_, ?_⟩
  · intro τ η t x y z hτ hη ht hShell
    have hτNe : τ ≠ 0 := ne_of_gt hτ
    have hR2 : x ^ 2 + y ^ 2 + z ^ 2 = τ ^ 2 * (Real.cosh η ^ 2 - 1) := by
      rw [ht] at hShell
      nlinarith
    have hEq : (t ^ 2 + (x ^ 2 + y ^ 2 + z ^ 2) / 3) / τ ^ 2 =
        (4 / 3) * Real.cosh η ^ 2 - 1 / 3 := by
      rw [ht, hR2]
      field_simp [hτNe]
      ring
    refine ⟨hEq, ?_⟩
    rw [hEq, Real.cosh_eq]
    have hExp2 : Real.exp (2 * η) = Real.exp η ^ 2 := by
      rw [show 2 * η = η + η by ring, Real.exp_add, sq]
    have hProd : Real.exp η * Real.exp (-η) = 1 := by
      rw [← Real.exp_add, add_neg_cancel, Real.exp_zero]
    have hPos : 0 < Real.exp (-η) ^ 2 := by positivity
    rw [hExp2]
    nlinarith
  · intro θ
    have hPiNe : Real.pi ≠ 0 := Real.pi_ne_zero
    refine ⟨cp_spatial_tanh_deriv θ, by simp [cpSpatialTanhAntideriv], ?_⟩
    unfold cpSpatialTanhAntideriv
    field_simp [hPiNe]
    ring

end HyperbolicGreedyRoutingAndLocalWF4Coin
end Vibe

end
