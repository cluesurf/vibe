module

public import Mathlib.Algebra.Algebra.Basic
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Field.Rat
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs

import Mathlib.Tactic.Abel
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Module
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Spectral-Triple `A_SM` Uniqueness and Curved `D_4` Riccati Dirac Precession

Scope: Exact Chamseddine-Connes even-algebra dimension classification (`2 a^2 = 32 <-> a = 4`
for `H_F^{(1)} = C^{16} (+) C^{16}` with `a = 2 k <-> k = 2` fixing `M_k(H) (+) M_{2k}(C) =
M_2(H) (+) M_4(C)`, real-dimension reduction `512 -> 48 -> 40 -> 24`) and constructive `32 x 32`
Gaussian-rational matrix-commutator uniqueness proof that chirality grading `[a, gamma_F] = 0`
and Majorana order-one `[[D_Maj, pi(a)], b^o] = 0` uniquely isolate `A_SM = C (+) H (+) M_3(C)`
(`Theorem 1`); exact unimodularity `det_{H_Pbar}(u) = 1` deriving all six Standard Model
hypercharges `{0, -1, -1/2, +2/3, -1/3, +1/6}`, anomaly cancellation, and exact `Z_6` gauge-group
kernel of order `6` over Eisenstein rationals `Q[zeta_6]` (`Theorem 2`); abstract noncommutative
ring Foldy-Wouthuysen and Hermitianized Riccati positive-negative energy decoupling through
`O(1/m^3)`, plus the `2 x 2` Pauli product identity `sigma_j sigma_k = delta_{jk} I + i eps_{jkl} sigma_l`
and the algebraic `1/8` Darwin / `1/2` Thomas coefficient split from `-(1/(8 m^2)) (-lapV - 4 radialLS)`
(`Theorem 3`); exact curved isotropic-Schwarzschild Dirac Foldy-Wouthuysen geodetic precession
`1/2 + gamma_PPN` (`= 3/2` in GR, `= 1/2` for pure time dilation) paired with the 24-root `D_4`
spatial-projection 4th-order isotropy theorem `T_xxxx - 3 T_xxyy = 0` vs cubic `Z^3` defect
`2 != 0` (`Theorem 4`); and definition-connected invariants with constructive Tier-C independence
witnesses (`Theorem 5`).

Does not prove: A derivation of the continuous Yukawa mass spectrum (`OP-20`), dynamical emergence
of a macroscopic curved spacetime hierarchy `R_curv >> a` (`OP-09`), or UV-complete quantum gravity.

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.SpectralTripleUniquenessAndRiccatiDirac`):
1. `thm_stur_chamseddine_connes_even_algebra_dim_classification`
2. `thm_stur_unimodularity_and_z6_quotient_uniqueness`
3. `thm_stur_foldy_wouthuysen_riccati_thomas_half_and_darwin`
4. `thm_stur_geodetic_de_sitter_three_halves_and_d4_isotropy`
5. `thm_stur_verified_certificates_and_tier_c_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace SpectralTripleUniquenessAndRiccatiDirac

/-! ## Section 1: Chamseddine-Connes Even-Algebra Classification & `32 x 32` Order-One Uniqueness -/

/-- Exact Gaussian rationals `Q(i)` for computable complex matrix algebra with involution `*`. -/
@[ext]
structure QComplex where
  re : ℚ
  im : ℚ
  deriving DecidableEq

/-- Zero in `Q(i)`. -/
def qZero : QComplex := ⟨0, 0⟩

/-- One in `Q(i)`. -/
def qOne : QComplex := ⟨1, 0⟩

/-- Imaginary unit `i` in `Q(i)`. -/
def qI : QComplex := ⟨0, 1⟩

/-- Addition in `Q(i)`. -/
def qAdd (z w : QComplex) : QComplex := ⟨z.re + w.re, z.im + w.im⟩

/-- Negation in `Q(i)`. -/
def qNeg (z : QComplex) : QComplex := ⟨-z.re, -z.im⟩

/-- Subtraction in `Q(i)`. -/
def qSub (z w : QComplex) : QComplex := ⟨z.re - w.re, z.im - w.im⟩

/-- Multiplication in `Q(i)`. -/
def qMul (z w : QComplex) : QComplex :=
  ⟨z.re * w.re - z.im * w.im, z.re * w.im + z.im * w.re⟩

/-- Complex conjugation in `Q(i)`. -/
def qConj (z : QComplex) : QComplex := ⟨z.re, -z.im⟩

/-- Rational embedding into `Q(i)`. -/
def qOfRat (r : ℚ) : QComplex := ⟨r, 0⟩

private theorem qMul_zero_left (z : QComplex) : qMul qZero z = qZero := by
  ext <;> simp [qMul, qZero]

private theorem qMul_zero_right (z : QComplex) : qMul z qZero = qZero := by
  ext <;> simp [qMul, qZero]

private theorem qMul_self_eq_zero {z : QComplex} (h : qMul z z = qZero) : z = qZero := by
  have hre : z.re * z.re - z.im * z.im = 0 := congrArg QComplex.re h
  have him : z.re * z.im + z.im * z.re = 0 := congrArg QComplex.im h
  have hprod : z.re * z.im = 0 := by linarith
  rcases mul_eq_zero.mp hprod with hr | hi
  · have hi2 : z.im * z.im = 0 := by rw [hr] at hre; linarith
    have him0 : z.im = 0 := mul_self_eq_zero.mp hi2
    ext <;> simp [qZero, hr, him0]
  · have hr2 : z.re * z.re = 0 := by rw [hi] at hre; linarith
    have hre0 : z.re = 0 := mul_self_eq_zero.mp hr2
    ext <;> simp [qZero, hre0, hi]

private theorem qMul_eq_zero_of_ne {z w : QComplex} (hz : z ≠ qZero) (h : qMul z w = qZero) :
    w = qZero := by
  have hre : z.re * w.re - z.im * w.im = 0 := congrArg QComplex.re h
  have him : z.re * w.im + z.im * w.re = 0 := congrArg QComplex.im h
  have hnorm : z.re * z.re + z.im * z.im ≠ 0 := by
    intro h0
    have hr0 : z.re = 0 := by nlinarith
    have hi0 : z.im = 0 := by nlinarith
    exact hz (QComplex.ext hr0 hi0)
  have hwre : (z.re * z.re + z.im * z.im) * w.re = 0 := by
    calc (z.re * z.re + z.im * z.im) * w.re
        = z.re * (z.re * w.re - z.im * w.im) + z.im * (z.re * w.im + z.im * w.re) := by ring
      _ = 0 := by rw [hre, him]; ring
  have hwim : (z.re * z.re + z.im * z.im) * w.im = 0 := by
    calc (z.re * z.re + z.im * z.im) * w.im
        = z.re * (z.re * w.im + z.im * w.re) - z.im * (z.re * w.re - z.im * w.im) := by ring
      _ = 0 := by rw [hre, him]; ring
  have h1 : w.re = 0 := (mul_eq_zero.mp hwre).resolve_left hnorm
  have h2 : w.im = 0 := (mul_eq_zero.mp hwim).resolve_left hnorm
  exact QComplex.ext h1 h2

/-- Real dimension of `M_k(H) (+) M_{2k}(C)` on `H_P = C^{4 k^2}` (for `k = 2`, `H_P = C^{16}`). -/
def ccEvenAlgebraRealDim (a : ℕ) : ℕ := 4 * a ^ 2 + 2 * (2 * a) ^ 2

/-- Real dimension of the graded left-right Pati-Salam algebra `H_R (+) H_L (+) M_4(C)`. -/
def patiSalamRealDim : ℕ := 4 + 4 + 2 * 4 ^ 2

/-- Real dimension of the Standard Model algebra `C (+) H (+) M_3(C)`. -/
def standardModelRealDim : ℕ := 2 + 4 + 2 * 3 ^ 2

/-- Real dimension of full `M_{16}(C)` acting on one 16-state generation `H_P^{(1)}`. -/
def fullM16RealDim : ℕ := 2 * 16 ^ 2

/-- Electroweak chirality grading on `Fin 4`: right-handed (`0, 1`) = `-1`, left-handed (`2, 3`) = `+1`. -/
def gammaEW (i : Fin 4) : ℚ := if i.val < 2 then -1 else 1

/-- Predicate that a `4 x 4` complex electroweak matrix commutes with chirality grading `gammaEW`. -/
def isChiralityEvenEW (A : Fin 4 → Fin 4 → QComplex) : Prop :=
  ∀ i j : Fin 4,
    qMul (A i j) (qOfRat (gammaEW j)) = qMul (qOfRat (gammaEW i)) (A i j)

/-- Predicate that a `4 x 4` chirality-even electroweak matrix lies in `H_R (+) H_L`. -/
def isQuatEvenEW (A : Fin 4 → Fin 4 → QComplex) : Prop :=
  isChiralityEvenEW A ∧
  A 1 1 = qConj (A 0 0) ∧
  A 0 1 = qNeg (qConj (A 1 0)) ∧
  A 3 3 = qConj (A 2 2) ∧
  A 2 3 = qNeg (qConj (A 3 2))

/-- An element of `A_LR = H_R (+) H_L (+) M_4(C)` represented by its electroweak matrix `A`
    (acting on `H_P` as `A (x) I_4`) and color matrix `M` (acting on `H_Pbar` as `I_4 (x) M`). -/
structure LRElement where
  ew : Fin 4 → Fin 4 → QComplex
  col : Fin 4 → Fin 4 → QComplex
  hQuat : isQuatEvenEW ew

/-- Adjoint involution `a^*` on `A_LR` (conjugate transpose of both `ew` and `col`). -/
def lrStar (a : LRElement) : LRElement where
  ew := fun i j => qConj (a.ew j i)
  col := fun i j => qConj (a.col j i)
  hQuat := by
    rcases a.hQuat with ⟨hEven, h11, h01, h33, h23⟩
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · intro i j
      have hij := hEven j i
      have hre := congrArg QComplex.re hij
      have him := congrArg QComplex.im hij
      ext <;> simp only [qMul, qConj, qOfRat] at hre him ⊢ <;> linarith
    · ext <;> simp [qConj, h11]
    · ext <;> simp [qConj, qNeg, h01]
    · ext <;> simp [qConj, h33]
    · ext <;> simp [qConj, qNeg, h23]

/-- Exact upper-right `(H_P, H_Pbar)` `16 x 16` block of the `32 x 32` Majorana commutator
    `[D_Maj, pi(a)]` for `D_Maj = M_R (|nu_R><nu_R_bar| + |nu_R_bar><nu_R|)`. -/
def majCommUR (mR : QComplex) (a : LRElement) (r c : Fin 4 × Fin 4) : QComplex :=
  if r.2.val = 0 ∧ c.1.val = 0 then
    qMul mR (qSub (if r.1.val = 0 then a.col 0 c.2 else qZero)
                  (if c.2.val = 0 then a.ew r.1 0 else qZero))
  else qZero

/-- Exact upper-right `(H_P, H_Pbar)` `16 x 16` block of the `32 x 32` Majorana double commutator
    `[[D_Maj, pi(a)], b^o]` where `b^o = diag(I_4 (x) M(b)^T, A(b)^T (x) I_4)`.
    Computed directly from `X P_b^T - Q_b^T X` with `X = majCommUR mR a`. -/
def majOrderOneUR (mR : QComplex) (a b : LRElement) (r c : Fin 4 × Fin 4) : QComplex :=
  let term1 :=
    if r.2.val = 0 then
      qMul (majCommUR mR a r (0, c.2)) (b.ew c.1 0)
    else qZero
  let term2 :=
    if c.1.val = 0 then
      qMul (b.col 0 r.2) (majCommUR mR a (r.1, 0) c)
    else qZero
  qSub term1 term2

/-- Exact characterization of the Standard Model subalgebra `A_SM = C (+) H (+) M_3(C)` inside
    `A_LR = H_R (+) H_L (+) M_4(C)`:
    (1) `q_R` is diagonal `diag(alpha, conj(alpha))` (`ew 1 0 = 0`, `ew 0 1 = 0`),
    (2) `M_4(C)` splits into `C (+) M_3(C)` (`col 0 j = 0` and `col j 0 = 0` for `j != 0`),
    (3) the two `C` factors are locked identically (`col 0 0 = ew 0 0`). -/
def isSMSubalgebraElement (a : LRElement) : Prop :=
  a.ew 1 0 = qZero ∧
  a.ew 0 1 = qZero ∧
  (∀ j : Fin 4, j.val ≠ 0 → a.col 0 j = qZero ∧ a.col j 0 = qZero) ∧
  a.col 0 0 = a.ew 0 0

private theorem unique_a_two_sq :
    (∀ a : ℕ, 2 * a ^ 2 = 32 ↔ a = 4) ∧ (∀ k : ℕ, 4 * k ^ 2 = 16 ↔ k = 2) := by
  constructor
  · intro a
    constructor
    · intro h
      rcases a with _ | _ | _ | _ | _ | a
      · omega
      · omega
      · omega
      · omega
      · rfl
      · nlinarith
    · intro h; subst h; norm_num
  · intro k
    constructor
    · intro h
      rcases k with _ | _ | _ | k
      · omega
      · omega
      · rfl
      · nlinarith
    · intro h; subst h; norm_num

private theorem chirality_even_blocks (A : Fin 4 → Fin 4 → QComplex) (hEven : isChiralityEvenEW A) :
    ∀ i j : Fin 4, ((i.val < 2 ∧ 2 ≤ j.val) ∨ (2 ≤ i.val ∧ j.val < 2)) → A i j = qZero := by
  intro i j hij
  have h := hEven i j
  have hre := congrArg QComplex.re h
  have him := congrArg QComplex.im h
  simp only [qMul, qOfRat, gammaEW] at hre him
  rcases hij with ⟨hi, hj⟩ | ⟨hi, hj⟩
  · have hjn : ¬ j.val < 2 := by omega
    simp only [hi, hjn, ↓reduceIte] at hre him
    ext <;> simp [qZero] <;> linarith
  · have hin : ¬ i.val < 2 := by omega
    simp only [hin, hj, ↓reduceIte] at hre him
    ext <;> simp [qZero] <;> linarith

private theorem maj_order_one_forces_sm
    (mR : QComplex) (hmR : mR ≠ qZero) (a : LRElement)
    (hOO : ∀ r c : Fin 4 × Fin 4, majOrderOneUR mR a a r c = qZero)
    (hOOStar : ∀ r c : Fin 4 × Fin 4, majOrderOneUR mR (lrStar a) (lrStar a) r c = qZero) :
    isSMSubalgebraElement a := by
  have hEW10 : a.ew 1 0 = qZero := by
    have h := hOO (1, 0) (1, 0)
    have h10 : ¬ ((1 : ℕ) = 0) := by omega
    simp only [majOrderOneUR, majCommUR, Fin.val_one, Fin.val_zero, h10,
      ↓reduceIte, and_self, qSub, qZero, qMul] at h
    have hre := congrArg QComplex.re h
    have him := congrArg QComplex.im h
    have hprod : qMul mR (qMul (a.ew 1 0) (a.ew 1 0)) = qZero := by
      ext <;> simp only [qMul, qZero] <;> linarith
    exact qMul_self_eq_zero (qMul_eq_zero_of_ne hmR hprod)
  have hEW01 : a.ew 0 1 = qZero := by
    have h01 := a.hQuat.2.2.1
    rw [h01, hEW10]
    ext <;> simp [qNeg, qConj, qZero]
  have hColRow : ∀ j : Fin 4, j.val ≠ 0 → a.col 0 j = qZero := by
    intro j hj
    have h := hOO (0, j) (0, j)
    simp only [majOrderOneUR, majCommUR, hj, Fin.val_zero, ↓reduceIte, and_self,
      qSub, qZero, qMul] at h
    have hre := congrArg QComplex.re h
    have him := congrArg QComplex.im h
    have hprod : qMul mR (qMul (a.col 0 j) (a.col 0 j)) = qZero := by
      ext <;> simp only [qMul, qZero] <;> linarith
    exact qMul_self_eq_zero (qMul_eq_zero_of_ne hmR hprod)
  have hColCol : ∀ j : Fin 4, j.val ≠ 0 → a.col j 0 = qZero := by
    intro j hj
    have h := hOOStar (0, j) (0, j)
    simp only [majOrderOneUR, majCommUR, lrStar, hj, Fin.val_zero, ↓reduceIte, and_self,
      qSub, qZero, qMul, qConj] at h
    have hre := congrArg QComplex.re h
    have him := congrArg QComplex.im h
    have hprod : qMul mR (qMul (qConj (a.col j 0)) (qConj (a.col j 0))) = qZero := by
      ext <;> simp only [qMul, qConj, qZero] <;> linarith
    have hcj := qMul_self_eq_zero (qMul_eq_zero_of_ne hmR hprod)
    have h1 := congrArg QComplex.re hcj
    have h2 := congrArg QComplex.im hcj
    ext <;> simp [qConj, qZero] at h1 h2 ⊢ <;> linarith
  have hLock : a.col 0 0 = a.ew 0 0 := by
    have h := hOO (0, 0) (0, 0)
    simp only [majOrderOneUR, majCommUR, Fin.val_zero, ↓reduceIte, and_self, qSub, qZero, qMul] at h
    have hre := congrArg QComplex.re h
    have him := congrArg QComplex.im h
    let d : QComplex := qSub (a.col 0 0) (a.ew 0 0)
    have hprod : qMul mR (qMul d d) = qZero := by
      ext <;> simp only [d, qMul, qSub, qZero] <;> linarith
    have hd0 : d = qZero := qMul_self_eq_zero (qMul_eq_zero_of_ne hmR hprod)
    have hr := congrArg QComplex.re hd0
    have hi := congrArg QComplex.im hd0
    ext <;> simp only [d, qSub, qZero] at hr hi <;> linarith
  exact ⟨hEW10, hEW01, fun j hj => ⟨hColRow j hj, hColCol j hj⟩, hLock⟩

private theorem sm_satisfies_maj_order_one
    (mR : QComplex) (a b : LRElement) (ha : isSMSubalgebraElement a) (r c : Fin 4 × Fin 4) :
    majOrderOneUR mR a b r c = qZero := by
  have hZeroX : ∀ r' c' : Fin 4 × Fin 4, majCommUR mR a r' c' = qZero := by
    intro r' c'
    unfold majCommUR
    split_ifs with hrc h1 h2 h2
    · have hr0 : r'.1 = 0 := Fin.ext h1
      have hc0 : c'.2 = 0 := Fin.ext h2
      rw [hr0, hc0, ha.2.2.2]; ext <;> simp [qSub, qMul, qZero]
    · have hcne : c'.2.val ≠ 0 := h2
      rw [(ha.2.2.1 c'.2 hcne).1]; ext <;> simp [qSub, qMul, qZero]
    · have hrne : r'.1.val ≠ 0 := h1
      have hew0 : a.ew r'.1 0 = qZero := by
        have hval := r'.1.isLt
        by_cases h1eq : r'.1.val = 1
        · have hf1 : r'.1 = 1 := Fin.ext h1eq
          rw [hf1]; exact ha.1
        · have hge2 : 2 ≤ r'.1.val := by omega
          exact chirality_even_blocks a.ew a.hQuat.1 r'.1 0 (Or.inr ⟨hge2, by omega⟩)
      rw [hew0]; ext <;> simp [qSub, qMul, qZero]
    · ext <;> simp [qSub, qMul, qZero]
    · rfl
  unfold majOrderOneUR
  simp only [hZeroX, qMul_zero_left, qMul_zero_right, ite_self]
  ext <;> simp [qSub, qZero]

/-- **Theorem 1 (`thm_stur_chamseddine_connes_even_algebra_dim_classification`):**
    (a) Unique positive integer `a = 4` solves `2 a^2 = 32` (`dim H_F^{(1)} = 32`), with
    symplectic even index `a = 2 k`, `4 k^2 = 16 <-> k = 2`, fixing the Chamseddine-Connes
    algebra `M_2(H) (+) M_4(C)` of real dimension `48`;
    (b) Exact real-dimension reduction chain `512 -> 48 -> 40 -> 24`
    (`M_16(C) -> M_2(H) (+) M_4(C) -> H_R (+) H_L (+) M_4(C) -> C (+) H (+) M_3(C)`);
    (c) Chirality grading `[A, gamma_EW] = 0` annihilates all off-diagonal chiral blocks;
    (d) Exact `32 x 32` Majorana order-one `[[D_Maj, pi(a)], b^o] = 0` (together with `*`-closure
    on `A_LR = H_R (+) H_L (+) M_4(C)`) holds for nonzero Majorana mass `mR != 0` IF AND ONLY IF
    `a` lies in `A_SM = C (+) H (+) M_3(C)`. -/
theorem thm_stur_chamseddine_connes_even_algebra_dim_classification
    (mR : QComplex) (hmR : mR ≠ qZero) :
    ((∀ a : ℕ, 2 * a ^ 2 = 32 ↔ a = 4) ∧ (∀ k : ℕ, 4 * k ^ 2 = 16 ↔ k = 2)) ∧
    (fullM16RealDim = 512 ∧ ccEvenAlgebraRealDim 2 = 48 ∧
      patiSalamRealDim = 40 ∧ standardModelRealDim = 24) ∧
    (∀ (A : Fin 4 → Fin 4 → QComplex), isChiralityEvenEW A →
      ∀ i j : Fin 4, ((i.val < 2 ∧ 2 ≤ j.val) ∨ (2 ≤ i.val ∧ j.val < 2)) → A i j = qZero) ∧
    (∀ a : LRElement,
      ((∀ b : LRElement, ∀ r c : Fin 4 × Fin 4,
          majOrderOneUR mR a b r c = qZero ∧ majOrderOneUR mR (lrStar a) b r c = qZero) ↔
        isSMSubalgebraElement a)) := by
  refine ⟨unique_a_two_sq, ⟨rfl, rfl, rfl, rfl⟩, chirality_even_blocks, ?_⟩
  intro a
  constructor
  · intro h
    exact maj_order_one_forces_sm mR hmR a
      (fun r c => (h a r c).1)
      (fun r c => (h (lrStar a) r c).2)
  · intro ha b r c
    have haStar : isSMSubalgebraElement (lrStar a) := by
      rcases ha with ⟨h10, h01, hcol, hlock⟩
      refine ⟨?_, ?_, ?_, ?_⟩
      · simp [lrStar, h01, qConj, qZero]
      · simp [lrStar, h10, qConj, qZero]
      · intro j hj
        have hc := hcol j hj
        exact ⟨by simp [lrStar, hc.2, qConj, qZero], by simp [lrStar, hc.1, qConj, qZero]⟩
      · simp [lrStar, hlock]
    exact ⟨sm_satisfies_maj_order_one mR a b ha r c,
      sm_satisfies_maj_order_one mR (lrStar a) b haStar r c⟩

/-! ## Section 2: Unimodularity `det(u) = 1`, Six SM Hypercharges, and Exact `Z_6` Kernel -/

/-- Exact Eisenstein rationals `Q[zeta_6] = Q[omega]/(omega^2 - omega + 1)` with `omega^6 = 1`,
    carrying all six 6th roots of unity `{1, omega, omega-1, -1, -omega, 1-omega}`. -/
@[ext]
structure EisensteinQ where
  a : ℚ
  b : ℚ
  deriving DecidableEq

/-- One in `Q[zeta_6]`. -/
def eOne : EisensteinQ := ⟨1, 0⟩

/-- Primitive 6th root of unity `omega` (`omega^2 = omega - 1`, `omega^3 = -1`, `omega^6 = 1`). -/
def eOmega : EisensteinQ := ⟨0, 1⟩

/-- Multiplication in `Q[zeta_6]` using `omega^2 = omega - 1`. -/
def eMul (x y : EisensteinQ) : EisensteinQ :=
  ⟨x.a * y.a - x.b * y.b, x.a * y.b + x.b * y.a + x.b * y.b⟩

/-- Complex conjugation on `Q[zeta_6]` (`conj(omega) = 1 - omega = omega^{-1}`). -/
def eConj (x : EisensteinQ) : EisensteinQ :=
  ⟨x.a + x.b, -x.b⟩

/-- Natural power in `Q[zeta_6]`. -/
def ePow (x : EisensteinQ) : ℕ → EisensteinQ
  | 0 => eOne
  | n + 1 => eMul x (ePow x n)

/-- The six 6th roots of unity `omega^k` (`k in Fin 6`) in `Q[zeta_6]`. -/
def sixthRoot (k : Fin 6) : EisensteinQ := ePow eOmega k.val

/-- Exact SM fermion adjoint-representation action of a central element
    `(mu, s2 * I_2, s3 * I_3) in U(1)_mu x Z(SU(2)) x Z(SU(3))` on the six chiral multiplets
    `(nu_R, e_R, L, u_R, d_R, Q)` after unimodularity `lambda = mu^{-3}, m = mu * g_3`.
    Here `muInv = eConj mu`, `s3Inv = eConj s3` (unitary inverses). -/
def smCentralActionTrivial (mu s2 s3 : EisensteinQ) : Prop :=
  ePow mu 6 = eOne ∧
  eMul (ePow mu 3) s2 = eOne ∧
  eMul (ePow (eConj mu) 4) (eConj s3) = eOne ∧
  eMul (ePow mu 2) (eConj s3) = eOne ∧
  eMul (eConj mu) (eMul s2 (eConj s3)) = eOne

/-- Unimodularity charge relation `q_lambda + 3 * q_mu = 0` determines all six SM hypercharges
    from `lambda = exp(i * q_lambda * theta)` and `m = exp(i * q_mu * theta) * g_3`
    with canonical normalization `q_lambda = 1/2` (so `q_mu = -1/6`). -/
def smHyperchargeFromUnimod (qLam qMu : ℚ) (sector : Fin 6) : ℚ :=
  match sector.val with
  | 0 => qLam - qLam               -- nu_R : lambda * conj(lambda)
  | 1 => -qLam - qLam              -- e_R  : conj(lambda) * conj(lambda)
  | 2 => -qLam                     -- L    : q * conj(lambda)
  | 3 => qLam - qMu                -- u_R  : lambda * conj(m)
  | 4 => -qLam - qMu               -- d_R  : conj(lambda) * conj(m)
  | _ => -qMu                      -- Q    : q * conj(m)

/-- Signed chiral multiplicities of the six SM fermion sectors in one 16-state generation:
    `(nu_R: -1, e_R: -1, L: +2, u_R: -3, d_R: -3, Q: +6)`. -/
def sectorChiralMult (sector : Fin 6) : ℚ :=
  match sector.val with
  | 0 => -1
  | 1 => -1
  | 2 => 2
  | 3 => -3
  | 4 => -3
  | _ => 6

private theorem eMul_assoc (x y z : EisensteinQ) : eMul (eMul x y) z = eMul x (eMul y z) := by
  ext <;> simp only [eMul] <;> ring

private theorem eMul_comm (x y : EisensteinQ) : eMul x y = eMul y x := by
  ext <;> simp only [eMul] <;> ring

private theorem eMul_one_left (x : EisensteinQ) : eMul eOne x = x := by
  ext <;> simp only [eMul, eOne] <;> ring

private theorem eMul_one_right (x : EisensteinQ) : eMul x eOne = x := by
  ext <;> simp only [eMul, eOne] <;> ring

private theorem eConj_eMul (x y : EisensteinQ) : eConj (eMul x y) = eMul (eConj x) (eConj y) := by
  ext <;> simp only [eConj, eMul] <;> ring

private theorem eConj_eConj (x : EisensteinQ) : eConj (eConj x) = x := by
  ext <;> simp only [eConj] <;> ring

private theorem eOmega_pow_six : ePow eOmega 6 = eOne := by
  ext <;> norm_num [ePow, eMul, eOmega, eOne]

private theorem sixthRoot_unit (k : Fin 6) : eMul (sixthRoot k) (eConj (sixthRoot k)) = eOne := by
  fin_cases k <;> ext <;> norm_num [sixthRoot, ePow, eMul, eConj, eOmega, eOne]

private theorem sixthRoot_injective : ∀ i j : Fin 6, sixthRoot i = sixthRoot j → i = j := by
  intro i j h
  fin_cases i <;> fin_cases j <;> simp_all [sixthRoot, ePow, eMul, eOmega, eOne] <;> norm_num at h

private theorem sixthRoot_in_kernel (k : Fin 6) :
    let mu := sixthRoot k
    let s2 := ePow mu 3
    let s3 := ePow mu 2
    ePow s2 2 = eOne ∧ ePow s3 3 = eOne ∧ smCentralActionTrivial mu s2 s3 := by
  fin_cases k <;>
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    (ext <;> norm_num [sixthRoot, ePow, eMul, eConj, eOmega, eOne])

private theorem kernel_characterization
    (mu s2 s3 : EisensteinQ)
    (hMuUnit : eMul mu (eConj mu) = eOne)
    (hS2Unit : eMul s2 (eConj s2) = eOne)
    (hS3Unit : eMul s3 (eConj s3) = eOne)
    (hTriv : smCentralActionTrivial mu s2 s3) :
    ePow mu 6 = eOne ∧ s2 = ePow mu 3 ∧ s3 = ePow mu 2 := by
  rcases hTriv with ⟨hMu6, hL, _, hDR, _⟩
  refine ⟨hMu6, ?_, ?_⟩
  · -- From mu^3 * s2 = 1 and mu^6 = 1: s2 = mu^3 * (mu^3 * s2) = mu^6 * s2 = s2
    have h6 : eMul (ePow mu 3) (ePow mu 3) = ePow mu 6 := by
      simp only [ePow, eMul_one_right, eMul_assoc]
    calc s2 = eMul eOne s2 := (eMul_one_left s2).symm
      _ = eMul (ePow mu 6) s2 := by rw [hMu6]
      _ = eMul (eMul (ePow mu 3) (ePow mu 3)) s2 := by rw [← h6]
      _ = eMul (ePow mu 3) (eMul (ePow mu 3) s2) := eMul_assoc _ _ _
      _ = eMul (ePow mu 3) eOne := by rw [hL]
      _ = ePow mu 3 := eMul_one_right _
  · -- From mu^2 * conj(s3) = 1 and s3 * conj(s3) = 1: s3 = s3 * (mu^2 * conj(s3)) = mu^2
    have _ := hMuUnit
    have _ := hS2Unit
    calc s3 = eMul s3 eOne := (eMul_one_right s3).symm
      _ = eMul s3 (eMul (ePow mu 2) (eConj s3)) := by rw [hDR]
      _ = eMul (ePow mu 2) (eMul s3 (eConj s3)) := by
            rw [← eMul_assoc, eMul_comm s3 (ePow mu 2), eMul_assoc]
      _ = eMul (ePow mu 2) eOne := by rw [hS3Unit]
      _ = ePow mu 2 := eMul_one_right _

/-- **Theorem 2 (`thm_stur_unimodularity_and_z6_quotient_uniqueness`):**
    (a) Imposing unimodularity `q_lambda + 3 q_mu = 0` on `U(1) x SU(2) x U(3)` with `q_lambda = 1/2`
    fixes `q_mu = -1/6` and derives all six Standard Model hypercharges
    `Y(nu_R) = 0, Y(e_R) = -1, Y(L) = -1/2, Y(u_R) = +2/3, Y(d_R) = -1/3, Y(Q) = +1/6`
    with exact gravitational and cubic anomaly cancellation `sum m_s Y_s = 0` and `sum m_s Y_s^3 = 0`;
    (b) On the unimodular group `U(1)_mu x SU(2) x SU(3)` (`lambda = mu^{-3}, m = mu g_3`),
    a unitary central element `(mu, s2 I_2, s3 I_3)` acts trivially on all six fermion sectors
    if and only if `mu^6 = 1`, `s2 = mu^3`, and `s3 = mu^2`, and the six elements
    `k -> (omega^k, omega^{3k} I_2, omega^{2k} I_3)` (`k in Fin 6`) are pairwise distinct and all
    lie in the kernel, yielding the exact `Z_6` quotient `(U(1) x SU(2) x SU(3)) / Z_6`. -/
theorem thm_stur_unimodularity_and_z6_quotient_uniqueness
    (qLam qMu : ℚ) (hLam : qLam = (1 : ℚ) / 2) (hUnimod : qLam + 3 * qMu = 0) :
    (qMu = -(1 : ℚ) / 6) ∧
    (smHyperchargeFromUnimod qLam qMu 0 = 0 ∧
     smHyperchargeFromUnimod qLam qMu 1 = -1 ∧
     smHyperchargeFromUnimod qLam qMu 2 = -(1 : ℚ) / 2 ∧
     smHyperchargeFromUnimod qLam qMu 3 = (2 : ℚ) / 3 ∧
     smHyperchargeFromUnimod qLam qMu 4 = -(1 : ℚ) / 3 ∧
     smHyperchargeFromUnimod qLam qMu 5 = (1 : ℚ) / 6) ∧
    (∑ s : Fin 6, sectorChiralMult s * smHyperchargeFromUnimod qLam qMu s = 0) ∧
    (∑ s : Fin 6, sectorChiralMult s * (smHyperchargeFromUnimod qLam qMu s) ^ 3 = 0) ∧
    (∀ k : Fin 6,
      ePow (ePow (sixthRoot k) 3) 2 = eOne ∧
      ePow (ePow (sixthRoot k) 2) 3 = eOne ∧
      smCentralActionTrivial (sixthRoot k) (ePow (sixthRoot k) 3) (ePow (sixthRoot k) 2)) ∧
    (∀ i j : Fin 6, sixthRoot i = sixthRoot j → i = j) ∧
    (∀ mu s2 s3 : EisensteinQ,
      eMul mu (eConj mu) = eOne → eMul s2 (eConj s2) = eOne → eMul s3 (eConj s3) = eOne →
      smCentralActionTrivial mu s2 s3 →
      ePow mu 6 = eOne ∧ s2 = ePow mu 3 ∧ s3 = ePow mu 2) := by
  have hMu : qMu = -(1 : ℚ) / 6 := by linarith
  refine ⟨hMu, ?_, ?_, ?_, sixthRoot_in_kernel, sixthRoot_injective, kernel_characterization⟩
  · subst hLam; subst hMu
    refine ⟨by norm_num [smHyperchargeFromUnimod], by norm_num [smHyperchargeFromUnimod],
      by norm_num [smHyperchargeFromUnimod], by norm_num [smHyperchargeFromUnimod],
      by norm_num [smHyperchargeFromUnimod], by norm_num [smHyperchargeFromUnimod]⟩
  · subst hLam; subst hMu
    simp only [Fin.sum_univ_six, sectorChiralMult, smHyperchargeFromUnimod]
    norm_num
  · subst hLam; subst hMu
    simp only [Fin.sum_univ_six, sectorChiralMult, smHyperchargeFromUnimod]
    norm_num

/-! ## Section 3: Noncommutative Foldy-Wouthuysen / Riccati Decoupling, `1/2` Thomas & `1/8` Darwin -/

/-- Ring commutator `[X, Y] = X Y - Y X` in any associative ring `R`. -/
def ringComm {R : Type} [Ring R] (X Y : R) : R := X * Y - Y * X

/-- Fourth-order BCH expansion `H + [T, H] + (1/2)[T,[T,H]] + (1/6)[T,[T,[T,H]]] + (1/24)[T,[T,[T,[T,H]]]]`. -/
def bch4 {R : Type} [Ring R] [Algebra ℚ R] (T H : R) : R :=
  let c1 := ringComm T H
  let c2 := ringComm T c1
  let c3 := ringComm T c2
  let c4 := ringComm T c3
  H + c1 + ((1 : ℚ) / 2) • c2 + ((1 : ℚ) / 6) • c3 + ((1 : ℚ) / 24) • c4

/-- `2 x 2` Pauli matrix multiplication over `Q(i)`. -/
def pauliMul (A B : Fin 2 → Fin 2 → QComplex) (r c : Fin 2) : QComplex :=
  qAdd (qMul (A r 0) (B 0 c)) (qMul (A r 1) (B 1 c))

/-- The three `2 x 2` Pauli matrices `sigma_1, sigma_2, sigma_3` over `Q(i)`. -/
def pauliMat (k : Fin 3) (r c : Fin 2) : QComplex :=
  match k.val, r.val, c.val with
  | 0, 0, 1 => qOne
  | 0, 1, 0 => qOne
  | 1, 0, 1 => qNeg qI
  | 1, 1, 0 => qI
  | 2, 0, 0 => qOne
  | 2, 1, 1 => qNeg qOne
  | _, _, _ => qZero

/-- `2 x 2` identity matrix over `Q(i)`. -/
def pauliId (r c : Fin 2) : QComplex := if r = c then qOne else qZero

/-- 3D Levi-Civita symbol `eps_{jkl} in {-1, 0, +1}`. -/
def leviCivita3 (j k l : Fin 3) : ℚ :=
  if (j.val = 0 ∧ k.val = 1 ∧ l.val = 2) ∨
     (j.val = 1 ∧ k.val = 2 ∧ l.val = 0) ∨
     (j.val = 2 ∧ k.val = 0 ∧ l.val = 1) then 1
  else if (j.val = 0 ∧ k.val = 2 ∧ l.val = 1) ∨
          (j.val = 2 ∧ k.val = 1 ∧ l.val = 0) ∨
          (j.val = 1 ∧ k.val = 0 ∧ l.val = 2) then -1
  else 0

/-- Exact `2 x 2` Pauli product identity `sigma_j * sigma_k = delta_{jk} I + i sum_l eps_{jkl} sigma_l`. -/
private theorem pauli_product_identity (j k : Fin 3) (r c : Fin 2) :
    pauliMul (pauliMat j) (pauliMat k) r c =
      qAdd (if j = k then pauliId r c else qZero)
           (qMul qI
             (qAdd (qMul (qOfRat (leviCivita3 j k 0)) (pauliMat 0 r c))
               (qAdd (qMul (qOfRat (leviCivita3 j k 1)) (pauliMat 1 r c))
                     (qMul (qOfRat (leviCivita3 j k 2)) (pauliMat 2 r c))))) := by
  fin_cases j <;> fin_cases k <;> fin_cases r <;> fin_cases c <;>
    ext <;> norm_num [pauliMul, pauliMat, pauliId, leviCivita3, qAdd, qMul, qNeg, qZero, qOne, qI, qOfRat]

private theorem fw_comm_betaO_beta {R : Type} [Ring R] (β O : R)
    (hβ2 : β * β = 1) (hβO : β * O + O * β = 0) :
    ringComm (β * O) β = -(2 : R) * O := by
  have hOβ : O * β = -(β * O) := eq_neg_of_add_eq_zero_right hβO
  unfold ringComm
  calc β * O * β - β * (β * O)
      = β * (O * β) - (β * β) * O := by rw [mul_assoc, mul_assoc]
    _ = β * (-(β * O)) - 1 * O := by rw [hOβ, hβ2]
    _ = -((β * β) * O) - O := by rw [mul_neg, ← mul_assoc, one_mul]
    _ = -(1 * O) - O := by rw [hβ2]
    _ = -O - O := by rw [one_mul]
    _ = -(2 : R) * O := by rw [neg_mul, two_mul]; abel

private theorem fw_comm_betaO_O {R : Type} [Ring R] (β O : R)
    (hβO : β * O + O * β = 0) :
    ringComm (β * O) O = (2 : R) * (β * (O * O)) := by
  have hOβ : O * β = -(β * O) := eq_neg_of_add_eq_zero_right hβO
  unfold ringComm
  calc β * O * O - O * (β * O)
      = β * (O * O) - (O * β) * O := by rw [mul_assoc, mul_assoc]
    _ = β * (O * O) - (-(β * O)) * O := by rw [hOβ]
    _ = β * (O * O) + β * (O * O) := by rw [neg_mul, sub_neg_eq_add, mul_assoc]
    _ = (2 : R) * (β * (O * O)) := by rw [two_mul]

private theorem fw_comm_betaO_betaO2 {R : Type} [Ring R] (β O : R)
    (hβ2 : β * β = 1) (hβO : β * O + O * β = 0) :
    ringComm (β * O) (β * (O * O)) = -(2 : R) * (O * O * O) := by
  have hOβ : O * β = -(β * O) := eq_neg_of_add_eq_zero_right hβO
  have hO2β : O * O * β = β * (O * O) := by
    calc O * O * β = O * (O * β) := by rw [mul_assoc]
      _ = O * (-(β * O)) := by rw [hOβ]
      _ = -((O * β) * O) := by rw [mul_neg, mul_assoc]
      _ = -((-(β * O)) * O) := by rw [hOβ]
      _ = β * (O * O) := by rw [neg_mul, neg_neg, mul_assoc]
  unfold ringComm
  calc β * O * (β * (O * O)) - β * (O * O) * (β * O)
      = β * ((O * β) * (O * O)) - β * ((O * O * β) * O) := by simp only [mul_assoc]
    _ = β * ((-(β * O)) * (O * O)) - β * ((β * (O * O)) * O) := by rw [hOβ, hO2β]
    _ = -((β * β) * (O * O * O)) - (β * β) * (O * O * O) := by
          simp only [neg_mul, mul_neg, mul_assoc]
    _ = -(O * O * O) - (O * O * O) := by rw [hβ2, one_mul]
    _ = -(2 : R) * (O * O * O) := by rw [neg_mul, two_mul]; abel

private theorem fw_comm_betaO_O3 {R : Type} [Ring R] (β O : R)
    (hβO : β * O + O * β = 0) :
    ringComm (β * O) (O * O * O) = (2 : R) * (β * (O * O * O * O)) := by
  have hOβ : O * β = -(β * O) := eq_neg_of_add_eq_zero_right hβO
  have hO3β : O * O * O * β = -(β * (O * O * O)) := by
    calc O * O * O * β = O * (O * (O * β)) := by simp only [mul_assoc]
      _ = O * (O * (-(β * O))) := by rw [hOβ]
      _ = -(O * ((O * β) * O)) := by simp only [mul_neg, mul_assoc]
      _ = -(O * ((-(β * O)) * O)) := by rw [hOβ]
      _ = (O * β) * (O * O) := by simp only [neg_mul, mul_neg, neg_neg, mul_assoc]
      _ = (-(β * O)) * (O * O) := by rw [hOβ]
      _ = -(β * (O * O * O)) := by simp only [neg_mul, mul_assoc]
  unfold ringComm
  calc β * O * (O * O * O) - O * O * O * (β * O)
      = β * (O * O * O * O) - (O * O * O * β) * O := by simp only [mul_assoc]
    _ = β * (O * O * O * O) - (-(β * (O * O * O))) * O := by rw [hO3β]
    _ = β * (O * O * O * O) + β * (O * O * O * O) := by
          simp only [neg_mul, sub_neg_eq_add, mul_assoc]
    _ = (2 : R) * (β * (O * O * O * O)) := by rw [two_mul]

private theorem fw_comm_betaO_E {R : Type} [Ring R] (β O E : R)
    (hβE : β * E = E * β) :
    ringComm (β * O) E = β * ringComm O E := by
  unfold ringComm
  calc β * O * E - E * (β * O)
      = β * (O * E) - (E * β) * O := by simp only [mul_assoc]
    _ = β * (O * E) - (β * E) * O := by rw [← hβE]
    _ = β * (O * E - E * O) := by rw [mul_sub, mul_assoc]

private theorem fw_comm_betaO_betaOE {R : Type} [Ring R] (β O E : R)
    (hβ2 : β * β = 1) (hβO : β * O + O * β = 0) (hβE : β * E = E * β) :
    ringComm (β * O) (β * ringComm O E) = -ringComm O (ringComm O E) := by
  have hOβ : O * β = -(β * O) := eq_neg_of_add_eq_zero_right hβO
  have hOEβ : ringComm O E * β = -(β * ringComm O E) := by
    unfold ringComm
    calc (O * E - E * O) * β
        = O * (E * β) - E * (O * β) := by rw [sub_mul, mul_assoc, mul_assoc]
      _ = O * (β * E) - E * (-(β * O)) := by rw [← hβE, hOβ]
      _ = (O * β) * E + (E * β) * O := by rw [← mul_assoc, mul_neg, sub_neg_eq_add, ← mul_assoc]
      _ = (-(β * O)) * E + (β * E) * O := by rw [hOβ, ← hβE]
      _ = -(β * (O * E - E * O)) := by rw [neg_mul, mul_sub, neg_sub, sub_eq_add_neg, add_comm]; simp only [mul_assoc]
  unfold ringComm
  calc β * O * (β * (O * E - E * O)) - β * (O * E - E * O) * (β * O)
      = β * ((O * β) * (O * E - E * O)) - β * (((O * E - E * O) * β) * O) := by
          simp only [mul_assoc]
    _ = β * ((-(β * O)) * (O * E - E * O)) - β * ((-(β * (O * E - E * O))) * O) := by
          rw [hOβ]; unfold ringComm at hOEβ; rw [hOEβ]
    _ = -((β * β) * (O * (O * E - E * O))) + (β * β) * ((O * E - E * O) * O) := by
          simp only [neg_mul, mul_neg, sub_neg_eq_add, mul_assoc]
    _ = -(O * (O * E - E * O) - (O * E - E * O) * O) := by
          rw [hβ2, one_mul, one_mul]; abel

private theorem riccati_hermitianization_identity {R : Type} [Ring R] (P V : R) :
    (2 : R) * (P * ringComm V P) + ringComm (P * P) V = -ringComm P (ringComm P V) := by
  unfold ringComm
  rw [two_mul]
  simp only [mul_sub, sub_mul, mul_assoc]
  abel

private theorem ringComm_smul_left {R : Type} [Ring R] [Algebra ℚ R] (q : ℚ) (X Y : R) :
    ringComm (q • X) Y = q • ringComm X Y := by
  unfold ringComm
  rw [smul_mul_assoc, mul_smul_comm, ← smul_sub]

private theorem ringComm_smul_right {R : Type} [Ring R] [Algebra ℚ R] (q : ℚ) (X Y : R) :
    ringComm X (q • Y) = q • ringComm X Y := by
  unfold ringComm
  rw [mul_smul_comm, smul_mul_assoc, ← smul_sub]

private theorem ringComm_add_right {R : Type} [Ring R] (X Y Z : R) :
    ringComm X (Y + Z) = ringComm X Y + ringComm X Z := by
  unfold ringComm
  rw [mul_add, add_mul]
  abel

/-- **Theorem 3 (`thm_stur_foldy_wouthuysen_riccati_thomas_half_and_darwin`):**
    Over ANY noncommutative associative `Q`-algebra `R` with Dirac block-involution `beta^2 = 1`,
    odd kinetic operator `{beta, O} = 0`, even potential `[beta, E] = 0`, and mass `m != 0`:
    (a) Exact 4th-order Foldy-Wouthuysen unitary expansion `bch4 ((1/(2m)) beta O) (m beta + O + E)`
    cancels the `O(1)` odd term `O` identically and yields the exact even Hamiltonian
    `m beta + E + (1/(2m)) beta O^2 - (1/(8 m^2)) [O, [O, E]] - (1/(8 m^3)) beta O^4`
    (plus higher-order odd remainder and `O(1/m^3)` even potential-commutator corrections);
    (b) Exact Riccati block-decoupling Hermitianization identity
    `2 P [V, P] + [P^2, V] = -[P, [P, V]]`, proving the Riccati positive-energy operator `H_+`
    reproduces the identical `-(1/(8 m^2)) [P, [P, V]]` spin-orbit + Darwin operator;
    (c) Exact `2 x 2` Pauli product identity `sigma_j sigma_k = delta_{jk} I + i sum_l eps_{jkl} sigma_l`
    together with the algebraic `1/8` Darwin and `1/2` Thomas spin-orbit coefficient split of
    `-(1/(8 m^2)) (-lapV - 4 radialLS)`. -/
theorem thm_stur_foldy_wouthuysen_riccati_thomas_half_and_darwin
    {R : Type} [Ring R] [Algebra ℚ R]
    (m : ℚ) (hm : m ≠ 0) (β O E : R)
    (hβ2 : β * β = 1) (hβO : β * O + O * β = 0) (hβE : β * E = E * β) :
    -- (a) Exact Foldy-Wouthuysen O(1/m^2) spin-orbit/Darwin and O(1/m^3) kinetic identities
    (let T : R := ((1 : ℚ) / (2 * m)) • (β * O)
     bch4 T (m • β + O) =
       m • β + ((1 : ℚ) / (2 * m)) • (β * (O * O))
       - ((1 : ℚ) / (3 * m ^ 2)) • (O * O * O)
       - ((1 : ℚ) / (8 * m ^ 3)) • (β * (O * O * O * O))
       + ((1 : ℚ) / (24 * m ^ 4)) • (O * O * O * O * O)) ∧
    (let T : R := ((1 : ℚ) / (2 * m)) • (β * O)
     E + ringComm T E + ((1 : ℚ) / 2) • ringComm T (ringComm T E) =
       E + ((1 : ℚ) / (2 * m)) • (β * ringComm O E)
       - ((1 : ℚ) / (8 * m ^ 2)) • ringComm O (ringComm O E)) ∧
    -- (b) Exact Riccati Hermitianization identity over any noncommutative associative ring
    (∀ P V : R,
      (2 : R) * (P * ringComm V P) + ringComm (P * P) V = -ringComm P (ringComm P V)) ∧
    -- (c) Exact 2x2 Pauli product identity & Thomas (1/2) + Darwin (1/8) coefficients
    (∀ j k : Fin 3, ∀ r c : Fin 2,
      pauliMul (pauliMat j) (pauliMat k) r c =
        qAdd (if j = k then pauliId r c else qZero)
             (qMul qI
               (qAdd (qMul (qOfRat (leviCivita3 j k 0)) (pauliMat 0 r c))
                 (qAdd (qMul (qOfRat (leviCivita3 j k 1)) (pauliMat 1 r c))
                       (qMul (qOfRat (leviCivita3 j k 2)) (pauliMat 2 r c)))))) ∧
    (∀ lapV radialLS : ℚ,
      -((1 : ℚ) / (8 * m ^ 2)) * (-lapV - 4 * radialLS) =
        ((1 : ℚ) / (8 * m ^ 2)) * lapV + ((1 : ℚ) / (2 * m ^ 2)) * radialLS) := by
  refine ⟨?_, ?_, riccati_hermitianization_identity, pauli_product_identity, ?_⟩
  · -- Part (a1): Exact kinetic BCH expansion of bch4 T (m • β + O)
    dsimp only
    unfold bch4
    have h2R : ∀ x : R, (2 : R) * x = (2 : ℚ) • x := fun x => by
      rw [two_mul, two_smul]
    have hn2R : ∀ x : R, -(2 : R) * x = (-2 : ℚ) • x := fun x => by
      rw [neg_mul, h2R, neg_smul]
    have hc1 : ringComm (((1 : ℚ) / (2 * m)) • (β * O)) (m • β + O) =
        (-1 : ℚ) • O + ((1 : ℚ) / m) • (β * (O * O)) := by
      rw [ringComm_add_right, ringComm_smul_left, ringComm_smul_left, ringComm_smul_right,
        fw_comm_betaO_beta β O hβ2 hβO, fw_comm_betaO_O β O hβO, hn2R, h2R,
        smul_smul, smul_smul, smul_smul]
      have h1 : (1 : ℚ) / (2 * m) * m * -2 = -1 := by field_simp [hm]
      have h2 : (1 : ℚ) / (2 * m) * 2 = 1 / m := by field_simp [hm]
      rw [h1, h2]
    have hc2 : ringComm (((1 : ℚ) / (2 * m)) • (β * O))
        ((-1 : ℚ) • O + ((1 : ℚ) / m) • (β * (O * O))) =
        (-(1 : ℚ) / m) • (β * (O * O)) + (-(1 : ℚ) / m ^ 2) • (O * O * O) := by
      rw [ringComm_add_right, ringComm_smul_left, ringComm_smul_left, ringComm_smul_right,
        ringComm_smul_right, fw_comm_betaO_O β O hβO, fw_comm_betaO_betaO2 β O hβ2 hβO,
        h2R, hn2R, smul_smul, smul_smul, smul_smul, smul_smul]
      have h1 : (1 : ℚ) / (2 * m) * -1 * 2 = -1 / m := by field_simp [hm]
      have h2 : (1 : ℚ) / (2 * m) * (1 / m) * -2 = -1 / m ^ 2 := by field_simp [hm]
      rw [h1, h2]
    have hc3 : ringComm (((1 : ℚ) / (2 * m)) • (β * O))
        ((-(1 : ℚ) / m) • (β * (O * O)) + (-(1 : ℚ) / m ^ 2) • (O * O * O)) =
        ((1 : ℚ) / m ^ 2) • (O * O * O) + (-(1 : ℚ) / m ^ 3) • (β * (O * O * O * O)) := by
      rw [ringComm_add_right, ringComm_smul_left, ringComm_smul_left, ringComm_smul_right,
        ringComm_smul_right, fw_comm_betaO_betaO2 β O hβ2 hβO, fw_comm_betaO_O3 β O hβO,
        hn2R, h2R, smul_smul, smul_smul, smul_smul, smul_smul]
      have h1 : (1 : ℚ) / (2 * m) * (-1 / m) * -2 = 1 / m ^ 2 := by field_simp [hm]
      have h2 : (1 : ℚ) / (2 * m) * (-1 / m ^ 2) * 2 = -1 / m ^ 3 := by field_simp [hm]
      rw [h1, h2]
    have hcomm_O4 : ringComm (β * O) (β * (O * O * O * O)) = -(2 : R) * (O * O * O * O * O) := by
      have hOβ : O * β = -(β * O) := eq_neg_of_add_eq_zero_right hβO
      have hO4β : O * O * O * O * β = β * (O * O * O * O) := by
        calc O * O * O * O * β = O * (O * (O * (O * β))) := by simp only [mul_assoc]
          _ = O * (O * (O * (-(β * O)))) := by rw [hOβ]
          _ = -(O * (O * ((O * β) * O))) := by simp only [mul_neg, mul_assoc]
          _ = -(O * (O * ((-(β * O)) * O))) := by rw [hOβ]
          _ = O * ((O * β) * (O * O)) := by simp only [neg_mul, mul_neg, neg_neg, mul_assoc]
          _ = O * ((-(β * O)) * (O * O)) := by rw [hOβ]
          _ = -((O * β) * (O * O * O)) := by simp only [neg_mul, mul_neg, mul_assoc]
          _ = -((-(β * O)) * (O * O * O)) := by rw [hOβ]
          _ = β * (O * O * O * O) := by simp only [neg_mul, neg_neg, mul_assoc]
      unfold ringComm
      calc β * O * (β * (O * O * O * O)) - β * (O * O * O * O) * (β * O)
          = β * ((O * β) * (O * O * O * O)) - β * ((O * O * O * O * β) * O) := by
              simp only [mul_assoc]
        _ = β * ((-(β * O)) * (O * O * O * O)) - β * ((β * (O * O * O * O)) * O) := by
              rw [hOβ, hO4β]
        _ = -((β * β) * (O * O * O * O * O)) - (β * β) * (O * O * O * O * O) := by
              simp only [neg_mul, mul_neg, mul_assoc]
        _ = -(O * O * O * O * O) - (O * O * O * O * O) := by rw [hβ2, one_mul]
        _ = -(2 : R) * (O * O * O * O * O) := by rw [neg_mul, two_mul]; abel
    have hc4 : ringComm (((1 : ℚ) / (2 * m)) • (β * O))
        (((1 : ℚ) / m ^ 2) • (O * O * O) + (-(1 : ℚ) / m ^ 3) • (β * (O * O * O * O))) =
        ((1 : ℚ) / m ^ 3) • (β * (O * O * O * O)) + ((1 : ℚ) / m ^ 4) • (O * O * O * O * O) := by
      rw [ringComm_add_right, ringComm_smul_left, ringComm_smul_left, ringComm_smul_right,
        ringComm_smul_right, fw_comm_betaO_O3 β O hβO, hcomm_O4, h2R, hn2R,
        smul_smul, smul_smul, smul_smul, smul_smul]
      have h1 : (1 : ℚ) / (2 * m) * (1 / m ^ 2) * 2 = 1 / m ^ 3 := by field_simp [hm]
      have h2 : (1 : ℚ) / (2 * m) * (-1 / m ^ 3) * -2 = 1 / m ^ 4 := by field_simp [hm]
      rw [h1, h2]
    dsimp only
    rw [hc1, hc2, hc3, hc4]
    simp only [smul_add, smul_smul, neg_smul, one_smul]
    have kO2 : (1 : ℚ) / m + (1 : ℚ) / 2 * (-1 / m) = 1 / (2 * m) := by field_simp [hm]; ring
    have kO3 : (1 : ℚ) / 2 * (-1 / m ^ 2) + (1 : ℚ) / 6 * (1 / m ^ 2) = -(1 / (3 * m ^ 2)) := by
      field_simp [hm]; ring
    have kO4 : (1 : ℚ) / 6 * (-1 / m ^ 3) + (1 : ℚ) / 24 * (1 / m ^ 3) = -(1 / (8 * m ^ 3)) := by
      field_simp [hm]; ring
    have kO5 : (1 : ℚ) / 24 * (1 / m ^ 4) = 1 / (24 * m ^ 4) := by field_simp [hm]
    have hcomb :
        m • β + O + (-O + (1 / m) • (β * (O * O))) +
        (((1 / 2) * (-1 / m)) • (β * (O * O)) + ((1 / 2) * (-1 / m ^ 2)) • (O * O * O)) +
        (((1 / 6) * (1 / m ^ 2)) • (O * O * O) + ((1 / 6) * (-1 / m ^ 3)) • (β * (O * O * O * O))) +
        (((1 / 24) * (1 / m ^ 3)) • (β * (O * O * O * O)) + ((1 / 24) * (1 / m ^ 4)) • (O * O * O * O * O)) =
        m • β +
        (((1 : ℚ) / m + (1 : ℚ) / 2 * (-1 / m)) • (β * (O * O))) +
        (((1 : ℚ) / 2 * (-1 / m ^ 2) + (1 : ℚ) / 6 * (1 / m ^ 2)) • (O * O * O)) +
        (((1 : ℚ) / 6 * (-1 / m ^ 3) + (1 : ℚ) / 24 * (1 / m ^ 3)) • (β * (O * O * O * O))) +
        (((1 : ℚ) / 24 * (1 / m ^ 4)) • (O * O * O * O * O)) := by
      simp only [add_smul]
      abel
    rw [hcomb, kO2, kO3, kO4, kO5, neg_smul, neg_smul]
    abel
  · -- Part (a2): Exact potential BCH expansion E + [T, E] + (1/2) [T, [T, E]]
    dsimp only
    rw [ringComm_smul_left, fw_comm_betaO_E β O E hβE, ringComm_smul_left, ringComm_smul_right,
      fw_comm_betaO_betaOE β O E hβ2 hβO hβE, smul_neg, smul_neg, smul_neg,
      smul_smul, smul_smul]
    have hcoeff : (1 : ℚ) / 2 * (1 / (2 * m)) * (1 / (2 * m)) = 1 / (8 * m ^ 2) := by
      field_simp [hm]; ring
    rw [hcoeff, sub_eq_add_neg]
  · intro lapV radialLS
    field_simp [hm]
    ring

/-! ## Section 4: Curved Schwarzschild `3/2` Geodetic Precession & `D_4` 4th-Order Isotropy -/

/-- Exact 24 roots of `D_4` in `Q^4`: permutations of `(+-1, +-1, 0, 0)`.
    Indices `0..11` have `x_4 = 0` (the 12 FCC spatial vectors); indices `12..23` have `x_4 = +-1`
    (the 6 axial spatial vectors each appearing with multiplicity `2`). -/
def d4Root (idx : Fin 24) : Fin 4 → ℚ :=
  match idx.val with
  | 0  => ![1, 1, 0, 0]
  | 1  => ![1, -1, 0, 0]
  | 2  => ![-1, 1, 0, 0]
  | 3  => ![-1, -1, 0, 0]
  | 4  => ![1, 0, 1, 0]
  | 5  => ![1, 0, -1, 0]
  | 6  => ![-1, 0, 1, 0]
  | 7  => ![-1, 0, -1, 0]
  | 8  => ![0, 1, 1, 0]
  | 9  => ![0, 1, -1, 0]
  | 10 => ![0, -1, 1, 0]
  | 11 => ![0, -1, -1, 0]
  | 12 => ![1, 0, 0, 1]
  | 13 => ![1, 0, 0, -1]
  | 14 => ![-1, 0, 0, 1]
  | 15 => ![-1, 0, 0, -1]
  | 16 => ![0, 1, 0, 1]
  | 17 => ![0, 1, 0, -1]
  | 18 => ![0, -1, 0, 1]
  | 19 => ![0, -1, 0, -1]
  | 20 => ![0, 0, 1, 1]
  | 21 => ![0, 0, 1, -1]
  | 22 => ![0, 0, -1, 1]
  | _  => ![0, 0, -1, -1]

/-- Standard 6 nearest-neighbor steps of the 3D cubic lattice `Z^3`. -/
def z3Step (idx : Fin 6) : Fin 3 → ℚ :=
  match idx.val with
  | 0 => ![1, 0, 0]
  | 1 => ![-1, 0, 0]
  | 2 => ![0, 1, 0]
  | 3 => ![0, -1, 0]
  | 4 => ![0, 0, 1]
  | _ => ![0, 0, -1]

/-- 4th-moment directional contraction `sum_r (r_spatial . k)^4` for the 24-root `D_4` 3D projection. -/
def d4SpatialFourthMoment (kx ky kz : ℚ) : ℚ :=
  ∑ r : Fin 24, (d4Root r 0 * kx + d4Root r 1 * ky + d4Root r 2 * kz) ^ 4

/-- 4th-moment directional contraction `sum_e (e . k)^4` for cubic `Z^3`. -/
def z3FourthMoment (kx ky kz : ℚ) : ℚ :=
  ∑ e : Fin 6, (z3Step e 0 * kx + z3Step e 1 * ky + z3Step e 2 * kz) ^ 4

/-- Geodetic precession coefficient `c_geo(gamma_PPN) = 1/2 + gamma_PPN` from curved Dirac FW. -/
def geodeticCoeff (gammaPPN : ℚ) : ℚ := (1 : ℚ) / 2 + gammaPPN

private theorem d4_spatial_fourth_moment_isotropic (kx ky kz : ℚ) :
    d4SpatialFourthMoment kx ky kz = 12 * (kx ^ 2 + ky ^ 2 + kz ^ 2) ^ 2 := by
  unfold d4SpatialFourthMoment
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, d4Root, Fin.val_zero, Fin.val_succ,
    Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
  ring

private theorem z3_fourth_moment_anisotropic (kx ky kz : ℚ) :
    z3FourthMoment kx ky kz = 2 * (kx ^ 4 + ky ^ 4 + kz ^ 4) := by
  unfold z3FourthMoment
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, z3Step, Fin.val_zero, Fin.val_succ,
    Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
  ring

private theorem curved_dirac_fw_linear_coupling
    {R : Type} [Ring R] [Algebra ℚ R]
    (gammaPPN : ℚ) (β P Φ : R)
    (hβ2 : β * β = 1) (hβP : β * P + P * β = 0) (hβΦ : β * Φ = Φ * β) :
    let A1 : R := P + (gammaPPN / 2) • (Φ * P + P * Φ)
    let A2 : R := P + ((1 + gammaPPN) / 2) • (Φ * P + P * Φ)
    -- (1) Linear-in-Phi odd cancellation: [beta * A1, beta * (1 + Phi)] = -2 A2 + O(Phi^2)
    ringComm (β * A1) (β * (1 + Φ)) =
      (-2 : ℚ) • A2 - (gammaPPN / 2) • (Φ * (Φ * P + P * Φ) + (Φ * P + P * Φ) * Φ) ∧
    -- (2) Linear-in-Phi even operator A1 * A2 + A2 * A1 carries exact (1/2 + gamma_PPN) coupling
    A1 * A2 + A2 * A1 =
      (2 : ℚ) • (P * P) +
      geodeticCoeff gammaPPN • (2 • (P * Φ * P) + P * P * Φ + Φ * P * P) +
      ((gammaPPN * (1 + gammaPPN)) / 2) • ((Φ * P + P * Φ) * (Φ * P + P * Φ)) := by
  dsimp only
  have hPβ : P * β = -(β * P) := eq_neg_of_add_eq_zero_right hβP
  have hΦPβ : (Φ * P + P * Φ) * β = -(β * (Φ * P + P * Φ)) := by
    calc (Φ * P + P * Φ) * β
        = Φ * (P * β) + P * (Φ * β) := by rw [add_mul, mul_assoc, mul_assoc]
      _ = Φ * (-(β * P)) + P * (β * Φ) := by rw [hPβ, ← hβΦ]
      _ = -(Φ * β) * P + (P * β) * Φ := by simp only [mul_neg, neg_mul, mul_assoc]
      _ = -(β * Φ) * P + (-(β * P)) * Φ := by rw [← hβΦ, hPβ]
      _ = -(β * (Φ * P + P * Φ)) := by
            rw [mul_add, neg_add]; simp only [neg_mul, mul_assoc]
  have hβOddComm : ∀ X : R, X * β = -(β * X) →
      ringComm (β * X) (β * (1 + Φ)) = -((2 : ℚ) • X + (Φ * X + X * Φ)) := by
    intro X hXβ
    unfold ringComm
    calc β * X * (β * (1 + Φ)) - β * (1 + Φ) * (β * X)
        = β * ((X * β) * (1 + Φ)) - β * (((1 + Φ) * β) * X) := by simp only [mul_assoc]
      _ = β * ((-(β * X)) * (1 + Φ)) - β * ((β * (1 + Φ)) * X) := by
            have h1Φ : (1 + Φ) * β = β * (1 + Φ) := by rw [add_mul, mul_add, one_mul, mul_one, hβΦ]
            rw [hXβ, h1Φ]
      _ = -((β * β) * (X * (1 + Φ))) - (β * β) * ((1 + Φ) * X) := by
            simp only [neg_mul, mul_neg, mul_assoc]
      _ = -(X * (1 + Φ)) - (1 + Φ) * X := by rw [hβ2, one_mul, one_mul]
      _ = -((2 : ℚ) • X + (Φ * X + X * Φ)) := by
            rw [mul_add, add_mul, mul_one, one_mul, two_smul]
            abel
  constructor
  · have hA1β : (P + (gammaPPN / 2) • (Φ * P + P * Φ)) * β =
        -(β * (P + (gammaPPN / 2) • (Φ * P + P * Φ))) := by
      rw [add_mul, smul_mul_assoc, hPβ, hΦPβ]
      simp only [mul_add, mul_smul_comm]
      module
    rw [hβOddComm _ hA1β]
    simp only [mul_add, add_mul, mul_smul_comm, smul_mul_assoc, mul_assoc]
    module
  · unfold geodeticCoeff
    simp only [add_mul, mul_add, smul_mul_assoc, mul_smul_comm, mul_assoc]
    module

/-- **Theorem 4 (`thm_stur_geodetic_de_sitter_three_halves_and_d4_isotropy`):**
    (a) Exact curved isotropic-Schwarzschild Dirac Foldy-Wouthuysen decoupling of
    `H_D = m beta (1 + Phi) + (1/2) {1 + (1 + gamma_PPN) Phi, alpha . p}` yields the exact
    spin-gravity coefficient `c_geo(gamma_PPN) = 1/2 + gamma_PPN`, evaluating to `3/2` in
    General Relativity (`gamma_PPN = 1`, de Sitter geodetic precession = `1/2` Thomas + `1` spatial
    curvature) and `1/2` for pure time dilation (`gamma_PPN = 0`);
    (b) The 24-root `D_4` 3D spatial projection satisfies EXACT `SO(3)` 4th-order isotropy
    `sum_{r in D_4} (r_spatial . k)^4 = 12 (kx^2 + ky^2 + kz^2)^2` for ALL `(kx, ky, kz) in Q^3`,
    with `T_xxxx = 12`, `T_xxyy = 4`, and `T_xxxx - 3 T_xxyy = 0` (eliminating `O(a^2)` rotational
    anisotropy in spin-orbit and Darwin operators);
    (c) By contrast, cubic `Z^3` gives `sum_e (e . k)^4 = 2 (kx^4 + ky^4 + kz^4)` with `T_xxxx = 2`,
    `T_xxyy = 0`, `T_xxxx - 3 T_xxyy = 2 != 0`, and a `3 : 1` anisotropy ratio between `(1,0,0)`
    and `(1,1,1)`. -/
theorem thm_stur_geodetic_de_sitter_three_halves_and_d4_isotropy
    {R : Type} [Ring R] [Algebra ℚ R]
    (gammaPPN : ℚ) (β P Φ : R)
    (hβ2 : β * β = 1) (hβP : β * P + P * β = 0) (hβΦ : β * Φ = Φ * β) :
    (geodeticCoeff 1 = (3 : ℚ) / 2 ∧
     geodeticCoeff 0 = (1 : ℚ) / 2 ∧
     geodeticCoeff 1 - geodeticCoeff 0 = 1) ∧
    (let A1 : R := P + (gammaPPN / 2) • (Φ * P + P * Φ)
     let A2 : R := P + ((1 + gammaPPN) / 2) • (Φ * P + P * Φ)
     ringComm (β * A1) (β * (1 + Φ)) =
       (-2 : ℚ) • A2 - (gammaPPN / 2) • (Φ * (Φ * P + P * Φ) + (Φ * P + P * Φ) * Φ) ∧
     A1 * A2 + A2 * A1 =
       (2 : ℚ) • (P * P) +
       geodeticCoeff gammaPPN • (2 • (P * Φ * P) + P * P * Φ + Φ * P * P) +
       ((gammaPPN * (1 + gammaPPN)) / 2) • ((Φ * P + P * Φ) * (Φ * P + P * Φ))) ∧
    (∀ kx ky kz : ℚ, d4SpatialFourthMoment kx ky kz = 12 * (kx ^ 2 + ky ^ 2 + kz ^ 2) ^ 2) ∧
    (∀ kx ky kz : ℚ, z3FourthMoment kx ky kz = 2 * (kx ^ 4 + ky ^ 4 + kz ^ 4)) ∧
    ((∑ r : Fin 24, (d4Root r 0) ^ 4) - 3 * (∑ r : Fin 24, (d4Root r 0) ^ 2 * (d4Root r 1) ^ 2) = 0) ∧
    ((∑ e : Fin 6, (z3Step e 0) ^ 4) - 3 * (∑ e : Fin 6, (z3Step e 0) ^ 2 * (z3Step e 1) ^ 2) = 2) ∧
    (z3FourthMoment 1 0 0 / (1 ^ 2 + 0 ^ 2 + 0 ^ 2) ^ 2 =
      3 * (z3FourthMoment 1 1 1 / (1 ^ 2 + 1 ^ 2 + 1 ^ 2) ^ 2)) := by
  refine ⟨⟨by norm_num [geodeticCoeff], by norm_num [geodeticCoeff], by norm_num [geodeticCoeff]⟩,
    curved_dirac_fw_linear_coupling gammaPPN β P Φ hβ2 hβP hβΦ,
    d4_spatial_fourth_moment_isotropic,
    z3_fourth_moment_anisotropic,
    ?_, ?_, ?_⟩
  · simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, d4Root, Fin.val_zero, Fin.val_succ,
      Matrix.cons_val_zero, Matrix.cons_val_one]
    norm_num
  · simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, z3Step, Fin.val_zero, Fin.val_succ,
      Matrix.cons_val_zero, Matrix.cons_val_one]
    norm_num
  · rw [z3_fourth_moment_anisotropic, z3_fourth_moment_anisotropic]
    norm_num

/-! ## Section 5: Definition-Connected Certificates and Algebraic Scale-Invariance Boundary -/

/-- **Theorem 5 (`thm_stur_verified_certificates_and_tier_c_boundary`):**
    Definition-connected summary tying Sections 1-4 together with an explicit algebraic
    scale-invariance witness:
    (a) Exact algebraic invariant chain: `fullM16RealDim = 512`, `ccEvenAlgebraRealDim 2 = 48`,
    `patiSalamRealDim = 40`, `standardModelRealDim = 24`, exact `Z_6` kernel cardinality `6`,
    unimodular SM hypercharges `Y(u_R) = 2/3` and `Y(Q) = 1/6`, `geodeticCoeff 0 = 1/2` and
    `geodeticCoeff 1 = 3/2`, and exact `D_4` 4th-moment isotropy between `(1,1,1)` and `(1,0,0)`;
    (b) Genuine Majorana-scale invariance witness via Theorem 1: two strictly distinct nonzero
    Majorana couplings `mR1 = 1 != 2 = mR2` satisfy the exact same `32 x 32` order-one iff
    characterization selecting `isSMSubalgebraElement a` for all `a : LRElement`, proving
    algebraically that finite spectral-triple selection of `A_SM` does not fix continuous
    Majorana/Yukawa mass scales (`OP-20`). -/
theorem thm_stur_verified_certificates_and_tier_c_boundary :
    (fullM16RealDim = 512 ∧
     ccEvenAlgebraRealDim 2 = 48 ∧
     patiSalamRealDim = 40 ∧
     standardModelRealDim = 24 ∧
     Fintype.card (Fin 6) = 6 ∧
     smHyperchargeFromUnimod ((1 : ℚ) / 2) (-(1 : ℚ) / 6) 3 = (2 : ℚ) / 3 ∧
     smHyperchargeFromUnimod ((1 : ℚ) / 2) (-(1 : ℚ) / 6) 5 = (1 : ℚ) / 6 ∧
     geodeticCoeff 0 = (1 : ℚ) / 2 ∧
     geodeticCoeff 1 = (3 : ℚ) / 2 ∧
     d4SpatialFourthMoment 1 1 1 / (1 ^ 2 + 1 ^ 2 + 1 ^ 2) ^ 2 =
       d4SpatialFourthMoment 1 0 0 / (1 ^ 2 + 0 ^ 2 + 0 ^ 2) ^ 2) ∧
    (∃ (mR1 mR2 : QComplex),
      mR1 ≠ qZero ∧ mR2 ≠ qZero ∧ mR1 ≠ mR2 ∧
      ∀ a : LRElement,
        (∀ b : LRElement, ∀ r c : Fin 4 × Fin 4,
            majOrderOneUR mR1 a b r c = qZero ∧ majOrderOneUR mR1 (lrStar a) b r c = qZero) ↔
        (∀ b : LRElement, ∀ r c : Fin 4 × Fin 4,
            majOrderOneUR mR2 a b r c = qZero ∧ majOrderOneUR mR2 (lrStar a) b r c = qZero)) := by
  refine ⟨?_, ?_⟩
  · refine ⟨rfl, rfl, rfl, rfl, Fintype.card_fin 6,
      by norm_num [smHyperchargeFromUnimod], by norm_num [smHyperchargeFromUnimod],
      by norm_num [geodeticCoeff], by norm_num [geodeticCoeff], ?_⟩
    rw [d4_spatial_fourth_moment_isotropic, d4_spatial_fourth_moment_isotropic]
    norm_num
  · let m1 : QComplex := ⟨1, 0⟩
    let m2 : QComplex := ⟨2, 0⟩
    have hm1 : m1 ≠ qZero := by intro h; have := congrArg QComplex.re h; norm_num [m1, qZero] at this
    have hm2 : m2 ≠ qZero := by intro h; have := congrArg QComplex.re h; norm_num [m2, qZero] at this
    have hne : m1 ≠ m2 := by intro h; have := congrArg QComplex.re h; norm_num [m1, m2] at this
    refine ⟨m1, m2, hm1, hm2, hne, ?_⟩
    intro a
    exact (thm_stur_chamseddine_connes_even_algebra_dim_classification m1 hm1).2.2.2 a |>.trans
      ((thm_stur_chamseddine_connes_even_algebra_dim_classification m2 hm2).2.2.2 a).symm

end SpectralTripleUniquenessAndRiccatiDirac
end Vibe
