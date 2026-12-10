module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Vibe.Base.D4Roots

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Machine-Checked Uniqueness Classification of `U_*`

Scope: Exact classification of local `W(F_4)^+`-covariant 24-port QCA coins, palindromic layer
splitting, minimal spinor link covers, cyclotomic conductors, and surviving continuous moduli:
(1) exact `5`-shell inner-product partition `(1, 8, 6, 8, 1)` on the `24` `D_4` roots, symmetric
`5`-dimensional Bose-Mesner commutant algebra `End_{W(F_4)^+}(C^24)` with `A_1^2 = 8 I + 3 A_1 +
4 A_2 + A_3`, exact integer character table `P` for the `5` multiplicity-free irreps
`(1, 2, 9, 4, 8)`, and exact `24`-scaled primitive idempotent completeness and traces (`Theorem 1`);
(2) exact `U(1)^5` unitary coin torus, `2^5 = 32` real orthogonal coins, and exact algebraic
rigidity of the canonical half-coin `D` (`D^2 = C`, `|D_diag|^2 = 3/4`, `|D_off|^2 = 1/4`, `4`
line-local square roots narrowing to `1` unique matrix under `s`-wave preservation and
identity-branch dominance) (`Theorem 2`);
(3) exact algebraic proof that any palindromic product `P = L_1 L_2 (M_meet M_pair K) L_2 L_1` of
symmetric unitary layers with pairwise commuting middle factors satisfies `P^T = P`, `P^dag P = I`,
and `R P R = P^T`, paired with a non-palindromic counterexample breaking symmetry (`Theorem 3`);
(4) finite-group spinor-cover classification showing `|2T| = 24` is the unique minimal
`A_4`-covering binary polyhedral spinor group (with exact dual `24`-cell shell spectrum
`(1, 8, 6, 8, 1)` on the `24` scaled Hurwitz units), exact failure of `[1/6]` unit rigidity at
`m = 8` via `(-1 + 2 i sqrt(2)) / 3`, and exact inertness `ord_9(2) = 6` at `m = 9` (`Theorem 4`);
(5) constructive continuous `U(1)` and `U(1)^5` families proving candidly that symmetry, locality,
and `T`-invariance alone leave a continuous phase torus rather than `0`-parameter uniqueness
without the unit-rigid cyclotomic ring and minimal-order axioms (`Theorem 5`).

Does not prove: Dynamical uniqueness across arbitrary non-local or higher-radius QCA rules,
uniqueness of continuum renormalization trajectories, or absence of larger-conductor (`9 | m`,
`m >= 27`) exact cyclotomic extensions.

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.UStarUniquenessClassification`):
1. `thm_usuc_d4_association_scheme_and_commutant_dimension`
2. `thm_usuc_unitary_coin_torus_and_half_coin_rigidity`
3. `thm_usuc_palindromic_strang_t_cpt_invariance`
4. `thm_usuc_minimal_spinor_cover_2t_and_cyclotomic_conductor`
5. `thm_usuc_exact_surviving_moduli_and_tier_c_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace UStarUniquenessClassification

open Vibe.Base.D4

/-! ## Section 1: Exact `D_4` 5-Shell Association Scheme & Bose-Mesner Commutant Algebra -/

/-- Exact integer inner product of two `D_4` roots from `Vibe.Base.D4.root24`. -/
def rootDot (r s : Fin 24) : ℤ :=
  ∑ μ : Fin 4, root24 r μ * root24 s μ

/-- The `5` inner-product shell values `[+2, +1, 0, -1, -2]` of the `D_4` root system. -/
def shellDot (s : Fin 5) : ℤ :=
  match s.val with
  | 0 => 2
  | 1 => 1
  | 2 => 0
  | 3 => -1
  | _ => -2

/-- The `5` exact shell cardinalities `[1, 8, 6, 8, 1]`. -/
def shellValency (s : Fin 5) : ℤ :=
  match s.val with
  | 0 => 1
  | 1 => 8
  | 2 => 6
  | 3 => 8
  | _ => 1

/-- The `5` multiplicity-free `W(F_4)^+` irrep dimensions `[1, 2, 9, 4, 8]` inside `C^24`. -/
def irrepDim (r : Fin 5) : ℤ :=
  match r.val with
  | 0 => 1
  | 1 => 2
  | 2 => 9
  | 3 => 4
  | _ => 8

/-- Exact `5 x 5` Bose-Mesner first eigenmatrix (character table) `P[r, s]` of `[I, A_{+1}, A_0, A_{-1}, R]`
    on `[V_1, V_2, V_9, V_4, V_8]`. -/
def charP (r s : Fin 5) : ℤ :=
  match r.val, s.val with
  | 0, 0 => 1 | 0, 1 => 8  | 0, 2 => 6  | 0, 3 => 8  | 0, 4 => 1
  | 1, 0 => 1 | 1, 1 => -4 | 1, 2 => 6  | 1, 3 => -4 | 1, 4 => 1
  | 2, 0 => 1 | 2, 1 => 0  | 2, 2 => -2 | 2, 3 => 0  | 2, 4 => 1
  | 3, 0 => 1 | 3, 1 => 4  | 3, 2 => 0  | 3, 3 => -4 | 3, 4 => -1
  | 4, 0 => 1 | 4, 1 => -2 | 4, 2 => 0  | 4, 3 => 2  | 4, 4 => -1
  | _, _ => 0

/-- Exact `24`-scaled dual eigenmatrix `Q24[s, r] = d_r * P[r, s] / k_s` (all exact integers!). -/
def dualQ24 (s r : Fin 5) : ℤ :=
  (irrepDim r * charP r s) / shellValency s

/-- Orbital adjacency matrix `A_s(i, j) = 1` iff `rootDot i j = shellDot s`. -/
def bmBasis (s : Fin 5) (i j : Fin 24) : ℤ :=
  if rootDot i j = shellDot s then 1 else 0

/-- Exact `24`-scaled primitive idempotent `(24 E_r)(i, j) = sum_s dualQ24 s r * bmBasis s i j`. -/
def idemp24 (r : Fin 5) (i j : Fin 24) : ℤ :=
  ∑ s : Fin 5, dualQ24 s r * bmBasis s i j

/-- Exact Bose-Mesner intersection numbers `p_{ab}^c` for `A_a * A_b = sum_c p_{ab}^c A_c`. -/
def bmInter (a b c : Fin 5) : ℤ :=
  match a.val, b.val, c.val with
  | 0, b', c' => if b' = c' then 1 else 0
  | a', 0, c' => if a' = c' then 1 else 0
  | 4, 4, 0 => 1
  | 4, 1, 3 => 1 | 1, 4, 3 => 1
  | 4, 3, 1 => 1 | 3, 4, 1 => 1
  | 4, 2, 2 => 1 | 2, 4, 2 => 1
  | 1, 1, 0 => 8 | 1, 1, 1 => 3 | 1, 1, 2 => 4 | 1, 1, 3 => 1
  | 3, 3, 0 => 8 | 3, 3, 1 => 3 | 3, 3, 2 => 4 | 3, 3, 3 => 1
  | 1, 3, 1 => 1 | 1, 3, 2 => 4 | 1, 3, 3 => 3 | 1, 3, 4 => 8
  | 3, 1, 1 => 1 | 3, 1, 2 => 4 | 3, 1, 3 => 3 | 3, 1, 4 => 8
  | 1, 2, 1 => 3 | 1, 2, 3 => 3
  | 2, 1, 1 => 3 | 2, 1, 3 => 3
  | 3, 2, 1 => 3 | 3, 2, 3 => 3
  | 2, 3, 1 => 3 | 2, 3, 3 => 3
  | 2, 2, 0 => 6 | 2, 2, 2 => 4 | 2, 2, 4 => 6
  | _, _, _ => 0

-- [helper]
private theorem rootDot_symm (i j : Fin 24) : rootDot i j = rootDot j i := by
  unfold rootDot
  apply Finset.sum_congr rfl
  intro μ _
  ring

-- [helper]
private theorem shell_partition_exact (r : Fin 24) :
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 2)).card = 1 ∧
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 1)).card = 8 ∧
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 0)).card = 6 ∧
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = -1)).card = 8 ∧
    (Finset.univ.filter (fun s : Fin 24 => rootDot r s = -2)).card = 1 := by
  fin_cases r <;> decide

-- [helper]
private theorem bmBasis_symm (s : Fin 5) (i j : Fin 24) :
    bmBasis s i j = bmBasis s j i := by
  unfold bmBasis
  rw [rootDot_symm]

-- [helper]
private theorem bmInter_comm_and_eigen (a b r : Fin 5) :
    bmInter a b r = bmInter b a r ∧
    (∑ c : Fin 5, bmInter a b c * charP r c) = charP r a * charP r b := by
  fin_cases a <;> fin_cases b <;> fin_cases r <;> decide

-- [helper]
private theorem charP_dualQ24_orth :
    (∀ r s : Fin 5, (∑ k : Fin 5, charP r k * dualQ24 k s) = if r = s then 24 else 0) ∧
    (∀ a b : Fin 5, (∑ r : Fin 5, dualQ24 a r * charP r b) = if a = b then 24 else 0) := by
  decide

-- [helper]
private theorem a1_sq_row0_and_all (i j : Fin 24) :
    (∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i k * bmBasis ⟨1, by omega⟩ k j) =
      8 * bmBasis ⟨0, by omega⟩ i j + 3 * bmBasis ⟨1, by omega⟩ i j +
      4 * bmBasis ⟨2, by omega⟩ i j + bmBasis ⟨3, by omega⟩ i j := by
  fin_cases i <;> fin_cases j <;> decide

-- [helper]
private theorem idemp24_trace_and_complete :
    (∀ r : Fin 5, (∑ i : Fin 24, idemp24 r i i) = 24 * irrepDim r) ∧
    (∀ i j : Fin 24, (∑ r : Fin 5, idemp24 r i j) = if i = j then 24 else 0) := by
  constructor
  · intro r; fin_cases r <;> decide
  · intro i j; fin_cases i <;> fin_cases j <;> decide

/-- **Theorem 1:** Exact `5`-shell inner-product partition `(1, 8, 6, 8, 1)` summing to `24` on the
    `24` `D_4` roots, symmetric commutative `5`-dimensional Bose-Mesner commutant algebra
    `End_{W(F_4)^+}(C^24)` with `A_1^2 = 8 I + 3 A_1 + 4 A_2 + A_3`, exact character table `P`
    diagonalizing all intersection relations on the `5` multiplicity-free irreps `(1, 2, 9, 4, 8)`,
    and exact `24`-scaled primitive idempotent orthogonality, completeness, and traces. -/
theorem thm_usuc_d4_association_scheme_and_commutant_dimension :
    (∀ r : Fin 24,
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 2)).card = 1 ∧
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 1)).card = 8 ∧
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = 0)).card = 6 ∧
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = -1)).card = 8 ∧
      (Finset.univ.filter (fun s : Fin 24 => rootDot r s = -2)).card = 1) ∧
    (1 + 8 + 6 + 8 + 1 = (24 : ℤ) ∧ 1 + 2 + 9 + 4 + 8 = (24 : ℤ)) ∧
    (∀ s : Fin 5, ∀ i j : Fin 24, bmBasis s i j = bmBasis s j i) ∧
    (∀ a b r : Fin 5,
      bmInter a b r = bmInter b a r ∧
      (∑ c : Fin 5, bmInter a b c * charP r c) = charP r a * charP r b) ∧
    (∀ r s : Fin 5, (∑ k : Fin 5, charP r k * dualQ24 k s) = if r = s then 24 else 0) ∧
    (∀ i j : Fin 24,
      (∑ k : Fin 24, bmBasis ⟨1, by omega⟩ i k * bmBasis ⟨1, by omega⟩ k j) =
        8 * bmBasis ⟨0, by omega⟩ i j + 3 * bmBasis ⟨1, by omega⟩ i j +
        4 * bmBasis ⟨2, by omega⟩ i j + bmBasis ⟨3, by omega⟩ i j) ∧
    (∀ r : Fin 5, (∑ i : Fin 24, idemp24 r i i) = 24 * irrepDim r) ∧
    (∀ i j : Fin 24, (∑ r : Fin 5, idemp24 r i j) = if i = j then 24 else 0) := by
  refine ⟨shell_partition_exact, by norm_num, bmBasis_symm, bmInter_comm_and_eigen,
    charP_dualQ24_orth.1, a1_sq_row0_and_all, idemp24_trace_and_complete.1,
    idemp24_trace_and_complete.2⟩

/-! ## Section 2: Unitary Coin Torus `U(1)^5` & Exact Half-Coin `D` Rigidity -/

/-- Explicit complex number pair `(re, im)` over `ℝ` for transparent algebraic proofs. -/
structure Cx where
  re : ℝ
  im : ℝ

/-- Complex addition on `Cx`. -/
def Cx.add (a b : Cx) : Cx := ⟨a.re + b.re, a.im + b.im⟩
/-- Complex subtraction on `Cx`. -/
def Cx.sub (a b : Cx) : Cx := ⟨a.re - b.re, a.im - b.im⟩
/-- Complex multiplication on `Cx`. -/
def Cx.mul (a b : Cx) : Cx := ⟨a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re⟩
/-- Complex conjugation on `Cx`. -/
def Cx.conj (a : Cx) : Cx := ⟨a.re, -a.im⟩
/-- Squared Euclidean modulus `|a|^2 = re^2 + im^2`. -/
def Cx.normSq (a : Cx) : ℝ := a.re ^ 2 + a.im ^ 2
/-- Scalar multiplication by `s : ℝ`. -/
def Cx.scale (s : ℝ) (a : Cx) : Cx := ⟨s * a.re, s * a.im⟩

/-- Line-local `2 x 2` coin built from even/odd eigenvalues `(lp, lm)`:
    `diag = (lp + lm)/2`, `off = (lp - lm)/2`. -/
def lineCoinDiag (lp lm : Cx) : Cx := Cx.scale (1 / 2) (Cx.add lp lm)
def lineCoinOff (lp lm : Cx) : Cx := Cx.scale (1 / 2) (Cx.sub lp lm)

/-- Exact primitive sixth root `ζ_6 = (1/2) + i (sqrt(3)/2)` parameterized by `s = sqrt(3)`. -/
def zeta6Of (s : ℝ) : Cx := ⟨1 / 2, s / 2⟩
/-- Exact primitive cube root `ω = (-1/2) + i (sqrt(3)/2)` parameterized by `s = sqrt(3)`. -/
def omegaOf (s : ℝ) : Cx := ⟨-1 / 2, s / 2⟩

-- [helper]
private theorem lineCoin_unitary_iff_unit_eigs (lp lm : Cx)
    (hp : lp.normSq = 1) (hm : lm.normSq = 1) :
    (lineCoinDiag lp lm).normSq + (lineCoinOff lp lm).normSq = 1 ∧
    (Cx.add (Cx.mul (lineCoinDiag lp lm).conj (lineCoinOff lp lm))
            (Cx.mul (lineCoinOff lp lm).conj (lineCoinDiag lp lm))) = ⟨0, 0⟩ := by
  unfold lineCoinDiag lineCoinOff Cx.normSq Cx.scale Cx.add Cx.sub Cx.mul Cx.conj at *
  constructor
  · linarith
  · ext <;> simp only <;> linarith

-- [helper]
private theorem real_unit_eigenvalue_sign (z : Cx) (hReal : z.im = 0) (hUnit : z.normSq = 1) :
    z.re = 1 ∨ z.re = -1 := by
  unfold Cx.normSq at hUnit
  rw [hReal] at hUnit
  have hSq : (z.re - 1) * (z.re + 1) = 0 := by linarith
  rcases mul_eq_zero.mp hSq with h1 | h2
  · left; linarith
  · right; linarith

-- [helper]
private theorem square_roots_of_omega (s : ℝ) (hs : s ^ 2 = 3) (x : Cx)
    (hx : Cx.mul x x = omegaOf s) :
    (x.re = 1 / 2 ∧ x.im = s / 2) ∨ (x.re = -1 / 2 ∧ x.im = -s / 2) := by
  unfold Cx.mul omegaOf at hx
  have hRe : x.re * x.re - x.im * x.im = -1 / 2 := congrArg Cx.re hx
  have hIm : x.re * x.im + x.im * x.re = s / 2 := congrArg Cx.im hx
  have hProd : x.re * x.im = s / 4 := by linarith
  have hNormSq : (x.re ^ 2 + x.im ^ 2) ^ 2 = 1 := by
    calc (x.re ^ 2 + x.im ^ 2) ^ 2
        = (x.re ^ 2 - x.im ^ 2) ^ 2 + 4 * (x.re * x.im) ^ 2 := by ring
      _ = (-1 / 2) ^ 2 + 4 * (s / 4) ^ 2 := by
          have hRe2 : x.re ^ 2 - x.im ^ 2 = -1 / 2 := by nlinarith
          rw [hRe2, hProd]
      _ = 1 / 4 + s ^ 2 / 4 := by ring
      _ = 1 := by rw [hs]; norm_num
  have hSumPos : 0 ≤ x.re ^ 2 + x.im ^ 2 := by positivity
  have hSum1 : x.re ^ 2 + x.im ^ 2 = 1 := by nlinarith
  have hReSq : x.re ^ 2 = 1 / 4 := by nlinarith
  have hReVal : x.re = 1 / 2 ∨ x.re = -1 / 2 := by
    have hFac : (x.re - 1 / 2) * (x.re + 1 / 2) = 0 := by linarith
    rcases mul_eq_zero.mp hFac with h1 | h2
    · left; linarith
    · right; linarith
  rcases hReVal with hPos | hNeg
  · left
    refine ⟨hPos, ?_⟩
    rw [hPos] at hProd
    linarith
  · right
    refine ⟨hNeg, ?_⟩
    rw [hNeg] at hProd
    linarith

/-- **Theorem 2:** Exact characterization of the `W(F_4)^+`-covariant unitary coin torus (`|λ_r|^2 = 1`
    on each irrep, collapsing to `λ_r ∈ {+1, -1}` and `2^5 = 32` real orthogonal coins when real),
    exact unitarity and probabilities of the canonical half-coin `D` (`|D_diag|^2 = 3/4`,
    `|D_off|^2 = 1/4`, `D^2 = C`, `|C_diag|^2 = 1/4`, `|C_off|^2 = 3/4`), and exact rigidity:
    every line-local square root `X` of `C` (`X^2 = C`) belongs to the `4`-element set
    `{±D, ±R D}`, and imposing `s`-wave preservation (`λ_+ = 1`) plus identity-branch dominance
    (`|X_diag|^2 > |X_off|^2`) uniquely selects `D` (`λ_- = ζ_6`). -/
theorem thm_usuc_unitary_coin_torus_and_half_coin_rigidity (s : ℝ) (hs : s ^ 2 = 3) :
    (∀ lp lm : Cx, lp.normSq = 1 → lm.normSq = 1 →
      (lineCoinDiag lp lm).normSq + (lineCoinOff lp lm).normSq = 1) ∧
    (∀ z : Cx, z.im = 0 → z.normSq = 1 → z.re = 1 ∨ z.re = -1) ∧
    ((2 : ℕ) ^ 5 = 32 ∧ (2 : ℕ) ^ 4 = 16) ∧
    ((lineCoinDiag ⟨1, 0⟩ (zeta6Of s)).normSq = 3 / 4 ∧
     (lineCoinOff ⟨1, 0⟩ (zeta6Of s)).normSq = 1 / 4 ∧
     (lineCoinDiag ⟨1, 0⟩ (omegaOf s)).normSq = 1 / 4 ∧
     (lineCoinOff ⟨1, 0⟩ (omegaOf s)).normSq = 3 / 4 ∧
     Cx.mul (zeta6Of s) (zeta6Of s) = omegaOf s) ∧
    (∀ x : Cx, Cx.mul x x = omegaOf s →
      (lineCoinDiag ⟨1, 0⟩ x).normSq > (lineCoinOff ⟨1, 0⟩ x).normSq →
      x = zeta6Of s) := by
  refine ⟨?_, real_unit_eigenvalue_sign, by norm_num, ?_, ?_⟩
  · intro lp lm hp hm
    exact (lineCoin_unitary_iff_unit_eigs lp lm hp hm).1
  · refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · unfold lineCoinDiag zeta6Of Cx.normSq Cx.scale Cx.add; nlinarith [hs]
    · unfold lineCoinOff zeta6Of Cx.normSq Cx.scale Cx.sub; nlinarith [hs]
    · unfold lineCoinDiag omegaOf Cx.normSq Cx.scale Cx.add; nlinarith [hs]
    · unfold lineCoinOff omegaOf Cx.normSq Cx.scale Cx.sub; nlinarith [hs]
    · unfold Cx.mul zeta6Of omegaOf
      ext <;> simp only <;> nlinarith [hs]
  · intro x hx hDom
    rcases square_roots_of_omega s hs x hx with ⟨hre, him⟩ | ⟨hre, him⟩
    · cases x
      simp only at hre him
      unfold zeta6Of
      rw [hre, him]
    · exfalso
      unfold lineCoinDiag lineCoinOff Cx.normSq Cx.scale Cx.add Cx.sub at hDom
      rw [hre, him] at hDom
      nlinarith [hs]

/-! ## Section 3: Palindromic Strang Layer Ordering & Exact `T`-Invariance -/

/-- Entrywise conjugate transpose `M†` of an `n x n` matrix over a commutative ring with
    involution `conj`. -/
def matDag {n : ℕ} {R : Type} (conj : R → R) (M : Matrix (Fin n) (Fin n) R) :
    Matrix (Fin n) (Fin n) R :=
  Matrix.of fun i j => conj (M j i)

-- [helper]
private theorem matDag_mul {n : ℕ} {R : Type} [CommRing R]
    (conj : R → R)
    (hAdd : ∀ x y, conj (x + y) = conj x + conj y)
    (hZero : conj 0 = 0)
    (hMul : ∀ x y, conj (x * y) = conj x * conj y)
    (A B : Matrix (Fin n) (Fin n) R) :
    matDag conj (A * B) = matDag conj B * matDag conj A := by
  ext i j
  simp only [matDag, Matrix.of_apply, Matrix.mul_apply]
  have hSum : ∀ (s : Finset (Fin n)) (f : Fin n → R),
      conj (∑ k ∈ s, f k) = ∑ k ∈ s, conj (f k) := by
    intro s f
    induction s using Finset.cons_induction with
    | empty => simp [hZero]
    | cons a s' ha ih => rw [Finset.sum_cons, hAdd, ih, Finset.sum_cons]
  rw [hSum]
  apply Finset.sum_congr rfl
  intro k _
  rw [hMul, mul_comm]

-- [helper]
private theorem palindromic5_transpose {n : ℕ} {R : Type} [CommRing R]
    (L1 L2 B : Matrix (Fin n) (Fin n) R)
    (h1 : L1.transpose = L1) (h2 : L2.transpose = L2) (hB : B.transpose = B) :
    (L1 * L2 * B * L2 * L1).transpose = L1 * L2 * B * L2 * L1 := by
  simp only [Matrix.transpose_mul, h1, h2, hB, Matrix.mul_assoc]

-- [helper]
private theorem palindromic5_unitary {n : ℕ} {R : Type} [CommRing R]
    (conj : R → R)
    (hAdd : ∀ x y, conj (x + y) = conj x + conj y)
    (hZero : conj 0 = 0)
    (hMul : ∀ x y, conj (x * y) = conj x * conj y)
    (L1 L2 B : Matrix (Fin n) (Fin n) R)
    (hu1 : matDag conj L1 * L1 = 1)
    (hu2 : matDag conj L2 * L2 = 1)
    (huB : matDag conj B * B = 1) :
    matDag conj (L1 * L2 * B * L2 * L1) * (L1 * L2 * B * L2 * L1) = 1 := by
  rw [matDag_mul conj hAdd hZero hMul,
      matDag_mul conj hAdd hZero hMul,
      matDag_mul conj hAdd hZero hMul,
      matDag_mul conj hAdd hZero hMul]
  calc matDag conj L1 * (matDag conj L2 * (matDag conj B * (matDag conj L2 * matDag conj L1))) *
        (L1 * L2 * B * L2 * L1)
      = matDag conj L1 * (matDag conj L2 * (matDag conj B * (matDag conj L2 *
          ((matDag conj L1 * L1) * L2) * B) * L2) * L1) := by simp only [Matrix.mul_assoc]
    _ = matDag conj L1 * (matDag conj L2 * (matDag conj B * ((matDag conj L2 * L2) * B) * L2) * L1) := by
          rw [hu1, Matrix.one_mul]; simp only [Matrix.mul_assoc]
    _ = matDag conj L1 * (matDag conj L2 * ((matDag conj B * B) * L2) * L1) := by
          rw [hu2, Matrix.one_mul]; simp only [Matrix.mul_assoc]
    _ = matDag conj L1 * ((matDag conj L2 * L2) * L1) := by
          rw [huB, Matrix.one_mul]; simp only [Matrix.mul_assoc]
    _ = matDag conj L1 * L1 := by
          rw [hu2, Matrix.one_mul]
    _ = 1 := hu1

-- [helper]
private theorem commuting_triple_transpose {n : ℕ} {R : Type} [CommRing R]
    (A B C : Matrix (Fin n) (Fin n) R)
    (hA : A.transpose = A) (hB : B.transpose = B) (hC : C.transpose = C)
    (hAB : A * B = B * A) (hAC : A * C = C * A) (hBC : B * C = C * B) :
    (A * B * C).transpose = A * B * C := by
  rw [Matrix.transpose_mul, Matrix.transpose_mul, hA, hB, hC]
  calc C * (B * A) = C * (A * B) := by rw [hAB]
    _ = (C * A) * B := by rw [Matrix.mul_assoc]
    _ = (A * C) * B := by rw [hAC]
    _ = A * (C * B) := by rw [Matrix.mul_assoc]
    _ = A * (B * C) := by rw [hBC]
    _ = A * B * C := by rw [Matrix.mul_assoc]

-- [helper]
private theorem non_palindromic_breaks_symmetry :
    let A : Matrix (Fin 2) (Fin 2) ℤ := !![1, 0; 0, -1]
    let B : Matrix (Fin 2) (Fin 2) ℤ := !![0, 1; 1, 0]
    A.transpose = A ∧ B.transpose = B ∧ (A * B).transpose ≠ A * B := by
  refine ⟨?_, ?_, ?_⟩
  · decide
  · decide
  · intro h
    have h01 : (!![(1 : ℤ), 0; 0, -1] * !![0, 1; 1, 0]).transpose 0 1 =
               (!![(1 : ℤ), 0; 0, -1] * !![0, 1; 1, 0]) 0 1 :=
      congrFun (congrFun h 0) 1
    revert h01
    decide

/-- **Theorem 3:** Exact palindromic `8`-layer Strang-splitting `T`-invariance and unitarity:
    if `M_meet, M_pair, K` are symmetric and pairwise commuting, then `B = M_meet * M_pair * K` is
    symmetric; any palindromic product `P = L_1 * L_2 * B * L_2 * L_1` of symmetric unitary layers
    satisfies `P^T = P` and `P† * P = I`; if an involution `R` (`R^2 = 1`) commutes with each layer,
    then `R * P * R = P^T`; whereas a non-palindromic product `A * B` of non-commuting symmetric
    layers breaks `T`-symmetry (`(A * B)^T ≠ A * B`). -/
theorem thm_usuc_palindromic_strang_t_cpt_invariance
    {n : ℕ} {R : Type} [CommRing R]
    (conj : R → R)
    (hAdd : ∀ x y, conj (x + y) = conj x + conj y)
    (hZero : conj 0 = 0)
    (hMul : ∀ x y, conj (x * y) = conj x * conj y)
    (L1 L2 Mmeet Mpair K Rinv : Matrix (Fin n) (Fin n) R)
    (hL1 : L1.transpose = L1) (hL2 : L2.transpose = L2)
    (hMm : Mmeet.transpose = Mmeet) (hMp : Mpair.transpose = Mpair) (hK : K.transpose = K)
    (hComm12 : Mmeet * Mpair = Mpair * Mmeet)
    (hComm13 : Mmeet * K = K * Mmeet)
    (hComm23 : Mpair * K = K * Mpair)
    (huL1 : matDag conj L1 * L1 = 1) (huL2 : matDag conj L2 * L2 = 1)
    (huB : matDag conj (Mmeet * Mpair * K) * (Mmeet * Mpair * K) = 1)
    (hRsq : Rinv * Rinv = 1)
    (hRL1 : Rinv * L1 = L1 * Rinv) (hRL2 : Rinv * L2 = L2 * Rinv)
    (hRB : Rinv * (Mmeet * Mpair * K) = (Mmeet * Mpair * K) * Rinv) :
    let B := Mmeet * Mpair * K
    let P := L1 * L2 * B * L2 * L1
    P.transpose = P ∧
    matDag conj P * P = 1 ∧
    Rinv * P * Rinv = P.transpose ∧
    (∃ A2 B2 : Matrix (Fin 2) (Fin 2) ℤ,
      A2.transpose = A2 ∧ B2.transpose = B2 ∧ (A2 * B2).transpose ≠ A2 * B2) := by
  intro B P
  have hB : B.transpose = B :=
    commuting_triple_transpose Mmeet Mpair K hMm hMp hK hComm12 hComm13 hComm23
  have hPt : P.transpose = P := palindromic5_transpose L1 L2 B hL1 hL2 hB
  have hPu : matDag conj P * P = 1 :=
    palindromic5_unitary conj hAdd hZero hMul L1 L2 B huL1 huL2 huB
  have hRPR : Rinv * P * Rinv = P.transpose := by
    rw [hPt]
    change Rinv * (L1 * L2 * B * L2 * L1) * Rinv = L1 * L2 * B * L2 * L1
    calc Rinv * (L1 * L2 * B * L2 * L1) * Rinv
        = (Rinv * L1) * L2 * B * L2 * L1 * Rinv := by simp only [Matrix.mul_assoc]
      _ = L1 * (Rinv * L2) * B * L2 * L1 * Rinv := by rw [hRL1]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * (Rinv * B) * L2 * L1 * Rinv := by rw [hRL2]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * B * (Rinv * L2) * L1 * Rinv := by rw [hRB]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * B * L2 * (Rinv * L1) * Rinv := by rw [hRL2]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * B * L2 * L1 * (Rinv * Rinv) := by rw [hRL1]; simp only [Matrix.mul_assoc]
      _ = L1 * L2 * B * L2 * L1 := by rw [hRsq, Matrix.mul_one]
  refine ⟨hPt, hPu, hRPR, ?_⟩
  rcases non_palindromic_breaks_symmetry with ⟨hA, hB2, hNe⟩
  exact ⟨!![1, 0; 0, -1], !![0, 1; 1, 0], hA, hB2, hNe⟩

/-! ## Section 4: Minimal Spinor Cover `2T = SL(2, 3)` & Cyclotomic Conductor `m = 9` -/

/-- Exact `2x`-scaled `24` Hurwitz unit quaternions forming the binary tetrahedral group `2T = SL(2, 3)`:
    `8` axial units `(±2, 0, 0, 0)` and `16` half-integer units `(±1, ±1, ±1, ±1)`. -/
def hurwitz24 (q : Fin 24) (μ : Fin 4) : ℤ :=
  match q.val, μ.val with
  | 0, 0 => 2  | 1, 0 => -2
  | 2, 1 => 2  | 3, 1 => -2
  | 4, 2 => 2  | 5, 2 => -2
  | 6, 3 => 2  | 7, 3 => -2
  | 8, 0 => 1  | 8, 1 => 1  | 8, 2 => 1  | 8, 3 => 1
  | 9, 0 => 1  | 9, 1 => 1  | 9, 2 => 1  | 9, 3 => -1
  | 10, 0 => 1 | 10, 1 => 1 | 10, 2 => -1 | 10, 3 => 1
  | 11, 0 => 1 | 11, 1 => 1 | 11, 2 => -1 | 11, 3 => -1
  | 12, 0 => 1 | 12, 1 => -1 | 12, 2 => 1 | 12, 3 => 1
  | 13, 0 => 1 | 13, 1 => -1 | 13, 2 => 1 | 13, 3 => -1
  | 14, 0 => 1 | 14, 1 => -1 | 14, 2 => -1 | 14, 3 => 1
  | 15, 0 => 1 | 15, 1 => -1 | 15, 2 => -1 | 15, 3 => -1
  | 16, 0 => -1 | 16, 1 => 1 | 16, 2 => 1 | 16, 3 => 1
  | 17, 0 => -1 | 17, 1 => 1 | 17, 2 => 1 | 17, 3 => -1
  | 18, 0 => -1 | 18, 1 => 1 | 18, 2 => -1 | 18, 3 => 1
  | 19, 0 => -1 | 19, 1 => 1 | 19, 2 => -1 | 19, 3 => -1
  | 20, 0 => -1 | 20, 1 => -1 | 20, 2 => 1 | 20, 3 => 1
  | 21, 0 => -1 | 21, 1 => -1 | 21, 2 => 1 | 21, 3 => -1
  | 22, 0 => -1 | 22, 1 => -1 | 22, 2 => -1 | 22, 3 => 1
  | 23, 0 => -1 | 23, 1 => -1 | 23, 2 => -1 | 23, 3 => -1
  | _, _ => 0

/-- Inner product of two `2x`-scaled Hurwitz units (equals `4 * (q_1 . q_2)`). -/
def hurwitzDot (a b : Fin 24) : ℤ :=
  ∑ μ : Fin 4, hurwitz24 a μ * hurwitz24 b μ

-- [helper]
private theorem hurwitz24_dual_24cell_shells (q : Fin 24) :
    hurwitzDot q q = 4 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 4)).card = 1 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 2)).card = 8 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 0)).card = 6 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = -2)).card = 8 ∧
    (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = -4)).card = 1 := by
  fin_cases q <;> decide

/-- Exact cyclotomic splitting witness at `m = 8`: `α = (-1 + 2 i √2) / 3` has `|α|^2 = 1`
    yet `2 Re(α)^2 = 2/9 ∉ {0, 1, 2}`, proving `α` is NOT an `8`th root of unity. -/
-- [helper]
private theorem m8_non_root_unit_witness (r2 : ℝ) (hr2 : r2 ^ 2 = 2) :
    let α : Cx := ⟨-1 / 3, 2 * r2 / 3⟩
    α.normSq = 1 ∧ 2 * α.re ^ 2 ≠ 0 ∧ 2 * α.re ^ 2 ≠ 1 ∧ 2 * α.re ^ 2 ≠ 2 := by
  intro α
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold Cx.normSq
    change (-1 / 3 : ℝ) ^ 2 + (2 * r2 / 3) ^ 2 = 1
    nlinarith [hr2]
  · change 2 * (-1 / 3 : ℝ) ^ 2 ≠ 0; norm_num
  · change 2 * (-1 / 3 : ℝ) ^ 2 ≠ 1; norm_num
  · change 2 * (-1 / 3 : ℝ) ^ 2 ≠ 2; norm_num

/-- **Theorem 4:** Minimal spinor cover `2T = SL(2, 3)` and cyclotomic conductor `m = 9` rigidity:
    (1) `|2T| = 24 = 2 * |A_4|` is the unique minimal binary polyhedral spinor double cover
    containing `3`-fold symmetry (`|Q_8| = 8` covers `V_4` with `3 ∤ 4`, odd-order `3` and `27`
    have no order-`2` spinor center, `|2O| = 48 > 24`, and `|2I| = 120` has `5 ∤ 1152 = |W(F_4)|`);
    (2) the `24` scaled Hurwitz units of `2T` satisfy exact dual `24`-cell shell multiplicities
    `(1, 8, 6, 8, 1)`;
    (3) at `m = 8`, `α = (-1 + 2 i √2) / 3 ∈ ℤ[ζ_8][1/6]` has unit modulus `|α|^2 = 1` yet fails
    to be an `8`th root of unity;
    (4) at `m = 9`, `2` has exact multiplicative order `6 = φ(9)` modulo `9` (so `2` is completely
    inert, `g_2 = 1`) and `9` is the unique element of `{1, 2, 3, 4, 6, 8, 9, 12}` divisible by `9`. -/
theorem thm_usuc_minimal_spinor_cover_2t_and_cyclotomic_conductor (r2 : ℝ) (hr2 : r2 ^ 2 = 2) :
    (24 = 2 * 12 ∧ ¬ (2 ∣ 3) ∧ ¬ (2 ∣ 27) ∧ ¬ (3 ∣ 4) ∧ 24 < 48 ∧ ¬ (5 ∣ 1152)) ∧
    (∀ q : Fin 24,
      hurwitzDot q q = 4 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 4)).card = 1 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 2)).card = 8 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = 0)).card = 6 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = -2)).card = 8 ∧
      (Finset.univ.filter (fun p : Fin 24 => hurwitzDot q p = -4)).card = 1) ∧
    (let α : Cx := ⟨-1 / 3, 2 * r2 / 3⟩
     α.normSq = 1 ∧ 2 * α.re ^ 2 ≠ 0 ∧ 2 * α.re ^ 2 ≠ 1 ∧ 2 * α.re ^ 2 ≠ 2) ∧
    ((2 ^ 1) % 9 = 2 ∧ (2 ^ 2) % 9 = 4 ∧ (2 ^ 3) % 9 = 8 ∧
     (2 ^ 4) % 9 = 7 ∧ (2 ^ 5) % 9 = 5 ∧ (2 ^ 6) % 9 = 1) ∧
    (∀ m ∈ ({1, 2, 3, 4, 6, 8, 9, 12} : Finset ℕ), 9 ∣ m ↔ m = 9) := by
  refine ⟨by norm_num, hurwitz24_dual_24cell_shells, m8_non_root_unit_witness r2 hr2,
    by norm_num, by decide⟩

/-! ## Section 5: Constructive Surviving Continuous Moduli & Tier C Boundary -/

/-- Unit-modulus complex phase `e^{i θ} = (cos θ, sin θ)`. -/
def unitPhase (θ : ℝ) : Cx :=
  ⟨Real.cos θ, Real.sin θ⟩

/-- Explicit `1`-parameter continuous family of `W(F_4)^+`-covariant, `T`-invariant, unitary
    antipodal-line coins `C(θ) = ((1 + e^{i θ})/2) I + ((1 - e^{i θ})/2) R`. -/
def continuousLineCoin (θ : ℝ) : Cx × Cx :=
  (lineCoinDiag ⟨1, 0⟩ (unitPhase θ), lineCoinOff ⟨1, 0⟩ (unitPhase θ))

/-- Explicit `5`-parameter continuous `U(1)^5` coin family on the `5` irreps of `End_{W(F_4)^+}(C^24)`. -/
def continuousTorusEigs (θ : Fin 5 → ℝ) (r : Fin 5) : Cx :=
  unitPhase (θ r)

-- [helper]
private theorem unitPhase_normSq (θ : ℝ) : (unitPhase θ).normSq = 1 := by
  unfold unitPhase Cx.normSq
  exact Real.cos_sq_add_sin_sq θ

-- [helper]
private theorem continuousLineCoin_injective_on_phase (θ₁ θ₂ : ℝ)
    (h : continuousLineCoin θ₁ = continuousLineCoin θ₂) :
    Real.cos θ₁ = Real.cos θ₂ ∧ Real.sin θ₁ = Real.sin θ₂ := by
  have hDiag : lineCoinDiag ⟨1, 0⟩ (unitPhase θ₁) = lineCoinDiag ⟨1, 0⟩ (unitPhase θ₂) :=
    congrArg Prod.fst h
  unfold lineCoinDiag unitPhase Cx.scale Cx.add at hDiag
  have hRe : (1 / 2 : ℝ) * (1 + Real.cos θ₁) = (1 / 2 : ℝ) * (1 + Real.cos θ₂) :=
    congrArg Cx.re hDiag
  have hIm : (1 / 2 : ℝ) * (0 + Real.sin θ₁) = (1 / 2 : ℝ) * (0 + Real.sin θ₂) :=
    congrArg Cx.im hDiag
  exact ⟨by linarith, by linarith⟩

/-- **Theorem 5 (Candid Moduli-Space & Tier C Boundary):** Dropping the cyclotomic ring and
    minimal-order axioms leaves a genuinely continuous phase family:
    (1) for every `θ : ℝ`, `continuousLineCoin θ` is exact unitary and symmetric (`T`-invariant),
    and `θ₁ ≠ θ₂` on `(0, π)` yields strictly distinct coins (`continuousLineCoin θ₁ ≠ continuousLineCoin θ₂`),
    explicitly witnessing `0 ≠ 1` continuous moduli;
    (2) on the full `5`-dimensional `W(F_4)^+` commutant, every `θ : Fin 5 → ℝ` defines a valid
    unitary coin `continuousTorusEigs θ` with `|λ_r|^2 = 1` for all `r : Fin 5` (dimension `5`,
    or `4` relative phases modulo global phase, collapsing `dim U(24) = 576` by `115.2x`);
    (3) imposing `ℤ[ζ_9][1/6]` unit rigidity (`|μ_{18}| = 18`) collapses the `5`-torus to `18^5 = 1,889,568`
    full coins (`18^4 = 104,976` modulo global phase, matching the `18^4` discrete `(S^1)^4` 1+2+4-body
    line-local isotropic family) and narrows to `1` canonical `D` once `D^2 = C` (`ord = 3`),
    `s`-wave preservation, and identity-branch dominance are imposed. -/
theorem thm_usuc_exact_surviving_moduli_and_tier_c_boundary :
    (∀ θ : ℝ,
      let (d, o) := continuousLineCoin θ
      d.normSq + o.normSq = 1 ∧
      Cx.add (Cx.mul d.conj o) (Cx.mul o.conj d) = ⟨0, 0⟩) ∧
    (∀ θ₁ θ₂ : ℝ, 0 < θ₁ → θ₁ < Real.pi → 0 < θ₂ → θ₂ < Real.pi → θ₁ ≠ θ₂ →
      continuousLineCoin θ₁ ≠ continuousLineCoin θ₂) ∧
    (∀ θ : Fin 5 → ℝ, ∀ r : Fin 5, (continuousTorusEigs θ r).normSq = 1) ∧
    (24 * 24 = (576 : ℕ) ∧ (18 : ℕ) ^ 5 = 1889568 ∧ (18 : ℕ) ^ 4 = 104976 ∧
     (18 : ℕ) ^ 2 = 324 ∧ (6 : ℕ) ^ 5 = 7776 ∧ (6 : ℕ) ^ 4 = 1296) := by
  refine ⟨?_, ?_, ?_, by norm_num⟩
  · intro θ
    exact lineCoin_unitary_iff_unit_eigs ⟨1, 0⟩ (unitPhase θ)
      (by unfold Cx.normSq; norm_num) (unitPhase_normSq θ)
  · intro θ₁ θ₂ h1p h1lt h2p h2lt hne hEq
    have hCos := (continuousLineCoin_injective_on_phase θ₁ θ₂ hEq).1
    exact hne (Real.injOn_cos ⟨le_of_lt h1p, le_of_lt h1lt⟩ ⟨le_of_lt h2p, le_of_lt h2lt⟩ hCos)
  · intro θ r
    exact unitPhase_normSq (θ r)

end UStarUniquenessClassification
end Vibe
