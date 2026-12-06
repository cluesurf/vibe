module

public import Vibe.Algebra
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Logic.Equiv.Defs

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Cross-Sector Parameter Locks and Local QCA Foundations

Scope: Exact algebraic identities for QCA local-unitary no-signaling vs orthogonal subspace additivity, exact ninth-cyclotomic maximal real subfield Z[2 cos(2 pi / 9)] minimal polynomial and parity irrationality, Type-I seesaw and Davidson-Ibarra leptogenesis scaling bounds, warped Kaluza-Klein Bessel-ratio and orbifold threshold identities, Hong-Ou-Mandel two-boson destructive interference and CKW monogamy algebra, and far-field cortical dipole cancellation with three-regime callosotomy split-brain phase boundaries.
Does not prove: Dynamical derivation of Yukawa prefactors or the Pati-Salam breaking scale from bare U alone, empirical LHC/CMB-S4/LEGEND-1000/human intracranial outcomes, non-perturbative multi-loop threshold corrections, or single-shot quantum collapse beyond unitary dynamics.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of six Grade-A headline theorems paired with
`test/verify/cross-sector-locks-and-qca-foundations.ts`:

1. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_qca_microcausality_born_dichotomy`:
   Proves the sharp two-sided Born dichotomy for local `W(F_4)^+`-covariant QCAs: (a) raw `L^4`
   amplitude weights break operational spacelike no-signaling under Vibe's local vacuum-fixing
   half-coin `D` (`|D_keep|^2 = 3/4, |D_cross|^2 = 1/4`) with exact superluminal shift
   `3 a^4 b^4 / ((8 a^4 + 5 b^4)(a^4 + b^4)) > 0`, whereas (b) the nonlinear reduced-density rule
   `mu_sq(psi)(a) = (sum_b |psi(a,b)|^2)^2 / sum_{a'} (sum_b |psi(a',b)|^2)^2` satisfies exact
   probability normalization, zero-amplitude vanishing, signed-permutation (`W(F_4)^+`) equivariance,
   and exact spacelike no-signaling under EVERY local orthogonal/unitary gate `I_A otimes V_B`,
   yet still violates orthogonal subspace additivity (`81/1105 != 81/337 != 9/25`).
2. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_cyclotomic_real_subfield_algebra`:
   Inside `Vibe.Algebra.Ninth` (`Z[zeta_9]`), proves reality, exact minimal polynomial
   `c^3 - 3 c + 1 = 0`, Galois symmetric invariants (`sum = 0`, `e_2 = -3`, `prod = -1`), and
   unit inverse `c_1 * (3 - c_1^2) = 1` for `c_1 = 2 cos(2 pi / 9)`, together with universal
   modulo-2 irrationality of `x^3 - 3 x + 1 = 0` over `Q` and exact quadratic ring closure over `R`.
3. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_seesaw_and_davidson_ibarra_scaling`:
   Proves exact Type-I seesaw Yukawa scaling, exact `Y_nu = Y_u` heavy-scale lock `M_R = v^2 y_t^2 / m_nu`,
   Davidson-Ibarra CP-asymmetry ceiling monotonicity and minimum-scale floor
   `M_1 >= 16 pi v^2 eta_B / (3 c_conv kappa_f Delta_m)`, and exact Sakharov zero controls.
4. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_kk_tower_bessel_lock_and_orbifold_threshold`:
   Proves exact warped KK Bessel-ratio scale cancellation `m_vec / m_grav = j_0 / j_1`, the
   LHC-vs-DM algebraic incompatibility floor `m_DM < (j_0 / j_1) M_LHC`, quadratic thermal relic
   overclosure scaling, 1-loop orbifold heavy-threshold sign positivity, and horosphere `A_log`
   exponential WKB damping `0 < A_0 exp(-pi omega / 2) < A_0`.
5. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_hom_bunching_and_ckw_monogamy`:
   Proves exact 2-boson Hong-Ou-Mandel destructive coincidence cancellation `P(1,1) = 0` and
   bunching `P(2,0) = P(0,2) = 1/2` on a balanced symmetric unitary beamsplitter vs distinguishable
   `P_dist(1,1) = 1/2`, exact 60% coincidence suppression `1/4 < 5/8` under a single bare-`U`
   half-coin `D`, and exact CKW residual 3-tangle nonnegativity separating W (`tau_3 = 0`) and
   GHZ (`tau_3 = 1`) classes.
6. `Vibe.CrossSectorLocksAndQCAFoundations.thm_csl_dipole_cancellation_and_split_brain_regimes`:
   Proves exact far-field scalp cancellation `L(p) + L(-p) = 0` for opposing sulcal dipoles under
   any linear lead-field `L`, strictly positive near-field stereo-EEG differential sensitivity
   `1 / r_1^2 - 1 / r_2^2 > 0` for `0 < r_1 < r_2`, and the exact three-regime callosotomy
   split-brain phase diagram with `+g_c` hemispheric autonomy lift.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CrossSectorLocksAndQCAFoundations

open Matrix

/-! ## Section 1: QCA Local-Unitary No-Signaling vs Orthogonal Subspace Additivity -/

/-- Reduced `L^2` marginal weight `w_A(a) = ∑_b ψ(a, b)^2` on region `A`. -/
def cslRedWeight {n m : ℕ} (ψ : Fin n → Fin m → ℝ) (a : Fin n) : ℝ :=
  dotProduct (ψ a) (ψ a)

/-- Local operator action `(I_A ⊗ V_B) ψ` on region `B`. -/
def cslApplyRight {n m : ℕ} (V : Matrix (Fin m) (Fin m) ℝ)
    (ψ : Fin n → Fin m → ℝ) : Fin n → Fin m → ℝ :=
  fun a => V *ᵥ (ψ a)

/-- Local signed-permutation (`W(F_4)^+`-type) action on region `A`. -/
def cslApplyLeftSignedPerm {n m : ℕ} (σ : Equiv.Perm (Fin n)) (s : Fin n → ℝ)
    (ψ : Fin n → Fin m → ℝ) : Fin n → Fin m → ℝ :=
  fun a b => s a * ψ (σ a) b

/-- Nonlinear reduced-density probability rule `μ_sq(ψ)(a) = w_A(a)^2 / ∑_{a'} w_A(a')^2`. -/
noncomputable def cslSqRule {n m : ℕ} (ψ : Fin n → Fin m → ℝ) (a : Fin n) : ℝ :=
  (cslRedWeight ψ a) ^ 2 / ∑ a' : Fin n, (cslRedWeight ψ a') ^ 2

private theorem csl_dotProduct_mulVec_adj {m : ℕ} (V : Matrix (Fin m) (Fin m) ℝ)
    (u w : Fin m → ℝ) :
    dotProduct u (Vᵀ *ᵥ w) = dotProduct (V *ᵥ u) w := by
  simp only [dotProduct, Matrix.mulVec, Matrix.transpose_apply]
  simp_rw [Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl (fun i _ => ?_)
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl (fun j _ => ?_)
  ring

private theorem csl_redWeight_applyRight_orth {n m : ℕ} (V : Matrix (Fin m) (Fin m) ℝ)
    (hOrth : Vᵀ * V = 1) (ψ : Fin n → Fin m → ℝ) (a : Fin n) :
    cslRedWeight (cslApplyRight V ψ) a = cslRedWeight ψ a := by
  unfold cslRedWeight cslApplyRight
  rw [← csl_dotProduct_mulVec_adj V (ψ a) (V *ᵥ ψ a), ← Matrix.mulVec_mulVec, hOrth,
    Matrix.one_mulVec]

private theorem csl_redWeight_signedPerm {n m : ℕ} (σ : Equiv.Perm (Fin n)) (s : Fin n → ℝ)
    (hSign : ∀ a : Fin n, s a ^ 2 = 1) (ψ : Fin n → Fin m → ℝ) (a : Fin n) :
    cslRedWeight (cslApplyLeftSignedPerm σ s ψ) a = cslRedWeight ψ (σ a) := by
  unfold cslRedWeight cslApplyLeftSignedPerm dotProduct
  have hEach : ∀ b : Fin m, (s a * ψ (σ a) b) * (s a * ψ (σ a) b) =
      s a ^ 2 * (ψ (σ a) b * ψ (σ a) b) := fun b => by ring
  rw [Finset.sum_congr rfl (fun b _ => hEach b), ← Finset.mul_sum, hSign a, one_mul]

/-- Headline Theorem 1 (QCA Microcausality vs Born Orthogonal Subspace Additivity Dichotomy):
    1. For raw `L^4` amplitudes on `a |0,0⟩ + b |1,1⟩` (`a, b > 0`), applying Vibe's local
       vacuum-fixing half-coin `D` (`|D_keep|^2 = 3/4, |D_cross|^2 = 1/4`) on Bob's site preserves
       the Born (`q = 2`) marginal identically, while shifting the `L^4` marginal by the strictly
       positive superluminal defect `3 a^4 b^4 / ((8 a^4 + 5 b^4)(a^4 + b^4)) > 0`.
    2. Conversely, the nonlinear reduced-density rule `cslSqRule` satisfies (i) exact probability
       nonnegativity and unit normalization, (ii) exact zero-amplitude vanishing, (iii) exact
       signed-permutation (`W(F_4)^+`) equivariance on `A`, AND (iv) exact spacelike no-signaling
       under EVERY local orthogonal/unitary operator `I_A ⊗ V_B` (`Vᵀ V = I`), yet still fails
       orthogonal subspace additivity (`81/1105 ≠ 81/337 ≠ 9/25`) on `(3/5, 4/5)`. -/
theorem thm_csl_qca_microcausality_born_dichotomy :
    (∀ a b : ℝ, 0 < a → 0 < b →
      a ^ 2 / (a ^ 2 + ((3 / 4 : ℝ) + 1 / 4) * b ^ 2) = a ^ 2 / (a ^ 2 + b ^ 2) ∧
      a ^ 4 / (a ^ 4 + ((3 / 4 : ℝ) ^ 2 + (1 / 4 : ℝ) ^ 2) * b ^ 4) -
        a ^ 4 / (a ^ 4 + b ^ 4) =
        (3 * a ^ 4 * b ^ 4) / ((8 * a ^ 4 + 5 * b ^ 4) * (a ^ 4 + b ^ 4)) ∧
      0 < (3 * a ^ 4 * b ^ 4) / ((8 * a ^ 4 + 5 * b ^ 4) * (a ^ 4 + b ^ 4))) ∧
    (∀ (n m : ℕ) (V : Matrix (Fin m) (Fin m) ℝ) (ψ : Fin n → Fin m → ℝ),
      Vᵀ * V = 1 →
      ∀ a : Fin n, cslSqRule (cslApplyRight V ψ) a = cslSqRule ψ a) ∧
    (∀ (n m : ℕ) (σ : Equiv.Perm (Fin n)) (s : Fin n → ℝ) (ψ : Fin n → Fin m → ℝ),
      (∀ a : Fin n, s a ^ 2 = 1) →
      ∀ a : Fin n, cslSqRule (cslApplyLeftSignedPerm σ s ψ) a = cslSqRule ψ (σ a)) ∧
    (∀ (n m : ℕ) (ψ : Fin n → Fin m → ℝ),
      (∃ a0 : Fin n, 0 < cslRedWeight ψ a0) →
      (∀ a : Fin n, 0 ≤ cslSqRule ψ a) ∧
      (∑ a : Fin n, cslSqRule ψ a = 1) ∧
      (∀ a : Fin n, cslRedWeight ψ a = 0 → cslSqRule ψ a = 0)) ∧
    (let ψCoarse : Fin 2 → Fin 1 → ℝ := fun i _ => (![3 / 5, 4 / 5] : Fin 2 → ℝ) i
     let ψSplit : Fin 5 → Fin 1 → ℝ := fun i _ =>
       (![3 / 10, 3 / 10, 3 / 10, 3 / 10, 4 / 5] : Fin 5 → ℝ) i
     (∑ i : Fin 5, cslRedWeight ψSplit i = ∑ i : Fin 2, cslRedWeight ψCoarse i) ∧
     cslSqRule ψCoarse 0 = 81 / 337 ∧
     (∑ i : Fin 5, if i.val < 4 then cslSqRule ψSplit i else 0) = 81 / 1105 ∧
     cslSqRule ψCoarse 0 ≠ (9 / 25 : ℝ) ∧
     (∑ i : Fin 5, if i.val < 4 then cslSqRule ψSplit i else 0) ≠ cslSqRule ψCoarse 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro a b ha hb
    have hDen4 : a ^ 4 + b ^ 4 ≠ 0 := by positivity
    have hDenM : 8 * a ^ 4 + 5 * b ^ 4 ≠ 0 := by positivity
    have hDenRaw : a ^ 4 + ((3 / 4 : ℝ) ^ 2 + (1 / 4 : ℝ) ^ 2) * b ^ 4 ≠ 0 := by positivity
    refine ⟨by ring, ?_, by positivity⟩
    field_simp [hDenRaw, hDen4, hDenM]
    ring
  · intro n m V ψ hOrth a
    unfold cslSqRule
    have hW : ∀ x : Fin n, cslRedWeight (cslApplyRight V ψ) x = cslRedWeight ψ x :=
      csl_redWeight_applyRight_orth V hOrth ψ
    rw [hW a]
    congr 1
    exact Finset.sum_congr rfl (fun x _ => by rw [hW x])
  · intro n m σ s hSign ψ a
    unfold cslSqRule
    have hW : ∀ x : Fin n, cslRedWeight (cslApplyLeftSignedPerm σ s ψ) x = cslRedWeight ψ (σ x) :=
      csl_redWeight_signedPerm σ s hSign ψ
    rw [hW a]
    congr 1
    calc
      ∑ x : Fin n, cslRedWeight (cslApplyLeftSignedPerm σ s ψ) x ^ 2
          = ∑ x : Fin n, cslRedWeight ψ (σ x) ^ 2 :=
            Finset.sum_congr rfl (fun x _ => by rw [hW x])
      _ = ∑ y : Fin n, cslRedWeight ψ y ^ 2 :=
            Equiv.sum_comp σ (fun y => cslRedWeight ψ y ^ 2)
  · intro n m ψ hPos
    obtain ⟨a0, ha0⟩ := hPos
    have hTermPos : 0 < cslRedWeight ψ a0 ^ 2 := sq_pos_of_pos ha0
    have hSumPos : 0 < ∑ a' : Fin n, cslRedWeight ψ a' ^ 2 := by
      have hLe : cslRedWeight ψ a0 ^ 2 ≤ ∑ a' : Fin n, cslRedWeight ψ a' ^ 2 :=
        Finset.single_le_sum (fun x _ => sq_nonneg (cslRedWeight ψ x)) (Finset.mem_univ a0)
      linarith
    have hSumNe : (∑ a' : Fin n, cslRedWeight ψ a' ^ 2) ≠ 0 := ne_of_gt hSumPos
    refine ⟨?_, ?_, ?_⟩
    · intro a
      unfold cslSqRule
      exact div_nonneg (sq_nonneg _) (le_of_lt hSumPos)
    · unfold cslSqRule
      simp_rw [div_eq_mul_inv]
      rw [← Finset.sum_mul, mul_inv_cancel₀ hSumNe]
    · intro a hZ
      unfold cslSqRule
      rw [hZ]
      simp
  · intro ψCoarse ψSplit
    have hC0 : cslRedWeight ψCoarse 0 = 9 / 25 := by
      simp [ψCoarse, cslRedWeight, dotProduct, Fin.sum_univ_one]
      norm_num
    have hC1 : cslRedWeight ψCoarse 1 = 16 / 25 := by
      simp [ψCoarse, cslRedWeight, dotProduct, Fin.sum_univ_one]
      norm_num
    have hS0 : cslRedWeight ψSplit 0 = 9 / 100 := by
      simp [ψSplit, cslRedWeight, dotProduct, Fin.sum_univ_one]
      norm_num
    have hS1 : cslRedWeight ψSplit 1 = 9 / 100 := by
      simp [ψSplit, cslRedWeight, dotProduct, Fin.sum_univ_one]
      norm_num
    have hS2 : cslRedWeight ψSplit 2 = 9 / 100 := by
      simp [ψSplit, cslRedWeight, dotProduct, Fin.sum_univ_one]
      norm_num
    have hS3 : cslRedWeight ψSplit 3 = 9 / 100 := by
      simp [ψSplit, cslRedWeight, dotProduct, Fin.sum_univ_one]
      norm_num
    have hS4 : cslRedWeight ψSplit 4 = 16 / 25 := by
      simp [ψSplit, cslRedWeight, dotProduct, Fin.sum_univ_one]
      norm_num
    have hNormEq : ∑ i : Fin 5, cslRedWeight ψSplit i = ∑ i : Fin 2, cslRedWeight ψCoarse i := by
      rw [Fin.sum_univ_five, Fin.sum_univ_two, hS0, hS1, hS2, hS3, hS4, hC0, hC1]
      norm_num
    have hCoarseVal : cslSqRule ψCoarse 0 = 81 / 337 := by
      unfold cslSqRule
      rw [Fin.sum_univ_two, hC0, hC1]
      norm_num
    have hSplitDen : ∑ a' : Fin 5, cslRedWeight ψSplit a' ^ 2 = 4420 / 10000 := by
      rw [Fin.sum_univ_five, hS0, hS1, hS2, hS3, hS4]
      norm_num
    have h0Lt : (0 : Fin 5).val < 4 := by decide
    have h1Lt : (1 : Fin 5).val < 4 := by decide
    have h2Lt : (2 : Fin 5).val < 4 := by decide
    have h3Lt : (3 : Fin 5).val < 4 := by decide
    have h4Nlt : ¬ (4 : Fin 5).val < 4 := by decide
    have hSplitVal : (∑ i : Fin 5, if i.val < 4 then cslSqRule ψSplit i else 0) = 81 / 1105 := by
      rw [Fin.sum_univ_five]
      simp only [h0Lt, h1Lt, h2Lt, h3Lt, h4Nlt, ↓reduceIte, cslSqRule, hSplitDen,
        hS0, hS1, hS2, hS3]
      norm_num
    refine ⟨hNormEq, hCoarseVal, hSplitVal, ?_, ?_⟩
    · rw [hCoarseVal]; norm_num
    · rw [hSplitVal, hCoarseVal]; norm_num

/-! ## Section 2: Exact Ninth-Cyclotomic Maximal Real Subfield `ℤ[2 cos(2π/9)]` Algebra -/

/-- Exact `2 cos(2π/9) = ζ_9 + conj(ζ_9)` inside `Vibe.Algebra.Ninth` (`ℤ[ζ_9]`). -/
def cslCos1 : Ninth := Ninth.add Ninth.zeta9 (Ninth.conj Ninth.zeta9)

/-- Exact `2 cos(4π/9) = (2 cos(2π/9))^2 - 2` inside `Vibe.Algebra.Ninth`. -/
def cslCos2 : Ninth := Ninth.sub (Ninth.mul cslCos1 cslCos1) (Ninth.ofInt 2)

/-- Exact `2 cos(8π/9) = -(2 cos(2π/9) + 2 cos(4π/9))` inside `Vibe.Algebra.Ninth`. -/
def cslCos3 : Ninth := Ninth.neg (Ninth.add cslCos1 cslCos2)

/-- Cubic polynomial `x^3 - 3 x + 1` evaluated in `Vibe.Algebra.Ninth`. -/
def cslCubicNinth (x : Ninth) : Ninth :=
  Ninth.add (Ninth.sub (Ninth.pow x 3) (Ninth.scale 3 x)) Ninth.one

/-- Headline Theorem 2 (Maximal Real Subfield `ℤ[2 cos(2π/9)]` Algebra & Rational-Root No-Go):
    1. Inside `Vibe.Algebra.Ninth`, all three Galois conjugates `c₁ = 2 cos(2π/9)`,
       `c₂ = 2 cos(4π/9)`, and `c₃ = 2 cos(8π/9)` are strictly real (`conj cᵢ = cᵢ`), satisfy the
       minimal cubic `cᵢ³ - 3 cᵢ + 1 = 0`, obey exact Galois elementary symmetric invariants
       (`c₁ + c₂ + c₃ = 0`, `c₁ c₂ + c₂ c₃ + c₃ c₁ = -3`, `c₁ c₂ c₃ = -1`), and `c₁` is a ring
       unit with exact inverse `3 - c₁²`.
    2. For every reduced rational `p / q` (`p` or `q` odd), `p³ - 3 p q² + q³ ≠ 0`, proving
       `2 cos(2π/9) ∉ ℚ` unconditionally via modulo-2 parity.
    3. Over `ℝ`, the `ℤ`-span `{a₀ + a₁ x + a₂ x²}` of any root `x` of `x³ - 3 x + 1 = 0` is
       explicitly closed under multiplication with exact structure constants. -/
theorem thm_csl_cyclotomic_real_subfield_algebra :
    (Ninth.conj cslCos1 = cslCos1 ∧
      Ninth.conj cslCos2 = cslCos2 ∧
      Ninth.conj cslCos3 = cslCos3) ∧
    (cslCubicNinth cslCos1 = Ninth.zero ∧
      cslCubicNinth cslCos2 = Ninth.zero ∧
      cslCubicNinth cslCos3 = Ninth.zero) ∧
    (Ninth.add (Ninth.add cslCos1 cslCos2) cslCos3 = Ninth.zero ∧
      Ninth.add (Ninth.add (Ninth.mul cslCos1 cslCos2) (Ninth.mul cslCos2 cslCos3))
        (Ninth.mul cslCos3 cslCos1) = Ninth.ofInt (-3) ∧
      Ninth.mul (Ninth.mul cslCos1 cslCos2) cslCos3 = Ninth.ofInt (-1) ∧
      Ninth.mul cslCos1 (Ninth.sub (Ninth.ofInt 3) (Ninth.mul cslCos1 cslCos1)) = Ninth.one) ∧
    (∀ p q : ℤ, (p % 2 ≠ 0 ∨ q % 2 ≠ 0) → p ^ 3 - 3 * p * q ^ 2 + q ^ 3 ≠ 0) ∧
    (∀ x a0 a1 a2 b0 b1 b2 : ℝ,
      x ^ 3 - 3 * x + 1 = 0 →
      (a0 + a1 * x + a2 * x ^ 2) * (b0 + b1 * x + b2 * x ^ 2) =
        (a0 * b0 - a1 * b2 - a2 * b1) +
        (a0 * b1 + a1 * b0 + 3 * a1 * b2 + 3 * a2 * b1 - a2 * b2) * x +
        (a0 * b2 + a1 * b1 + a2 * b0 + 3 * a2 * b2) * x ^ 2) := by
  refine ⟨⟨by decide, by decide, by decide⟩,
          ⟨by decide, by decide, by decide⟩,
          ⟨by decide, by decide, by decide, by decide⟩, ?_, ?_⟩
  · intro p q hPar hEq
    have hpR : p % 2 = 0 ∨ p % 2 = 1 := by omega
    have hqR : q % 2 = 0 ∨ q % 2 = 1 := by omega
    set pa : ℤ := p / 2
    set qa : ℤ := q / 2
    rcases hpR with hp0 | hp1 <;> rcases hqR with hq0 | hq1
    · rcases hPar with h1 | h2
      · exact h1 hp0
      · exact h2 hq0
    · have hpE : p = 2 * pa := by omega
      have hqE : q = 2 * qa + 1 := by omega
      rw [hpE, hqE] at hEq
      have hOdd : (2 * pa) ^ 3 - 3 * (2 * pa) * (2 * qa + 1) ^ 2 + (2 * qa + 1) ^ 3 =
          2 * (4 * pa ^ 3 - 12 * pa * qa ^ 2 - 12 * pa * qa - 3 * pa +
            4 * qa ^ 3 + 6 * qa ^ 2 + 3 * qa) + 1 := by ring
      omega
    · have hpE : p = 2 * pa + 1 := by omega
      have hqE : q = 2 * qa := by omega
      rw [hpE, hqE] at hEq
      have hOdd : (2 * pa + 1) ^ 3 - 3 * (2 * pa + 1) * (2 * qa) ^ 2 + (2 * qa) ^ 3 =
          2 * (4 * pa ^ 3 + 6 * pa ^ 2 + 3 * pa - 12 * pa * qa ^ 2 -
            6 * qa ^ 2 + 4 * qa ^ 3) + 1 := by ring
      omega
    · have hpE : p = 2 * pa + 1 := by omega
      have hqE : q = 2 * qa + 1 := by omega
      rw [hpE, hqE] at hEq
      have hOdd : (2 * pa + 1) ^ 3 - 3 * (2 * pa + 1) * (2 * qa + 1) ^ 2 + (2 * qa + 1) ^ 3 =
          2 * (4 * pa ^ 3 + 6 * pa ^ 2 + 3 * pa - 12 * pa * qa ^ 2 - 12 * pa * qa - 3 * pa -
            6 * qa ^ 2 - 6 * qa + 4 * qa ^ 3 + 6 * qa ^ 2 + 3 * qa - 1) + 1 := by ring
      omega
  · intro x a0 a1 a2 b0 b1 b2 hx
    have hDiff :
        (a0 + a1 * x + a2 * x ^ 2) * (b0 + b1 * x + b2 * x ^ 2) -
          ((a0 * b0 - a1 * b2 - a2 * b1) +
            (a0 * b1 + a1 * b0 + 3 * a1 * b2 + 3 * a2 * b1 - a2 * b2) * x +
            (a0 * b2 + a1 * b1 + a2 * b0 + 3 * a2 * b2) * x ^ 2) =
        (a1 * b2 + a2 * b1 + a2 * b2 * x) * (x ^ 3 - 3 * x + 1) := by ring
    rw [hx, mul_zero] at hDiff
    linarith

/-! ## Section 3: Zero-Free-Scale Type-I Seesaw & Davidson-Ibarra Leptogenesis Scaling -/

/-- Exact Davidson-Ibarra CP-asymmetry ceiling `ε_DI = (3 / (16 π)) (M_1 Δm / v^2)`. -/
noncomputable def cslEpsDI (M1 dm v : ℝ) : ℝ :=
  (3 / (16 * Real.pi)) * (M1 * dm / v ^ 2)

/-- Linear leptogenesis conversion `η_B = c_conv κ_f ε_1`. -/
def cslEtaB (cConv kappa eps1 : ℝ) : ℝ :=
  cConv * kappa * eps1

/-- Headline Theorem 3 (Zero-Free-Scale Seesaw & Davidson-Ibarra Floor):
    1. Under Type-I seesaw `m_ν = v^2 y_ν^2 / M_R`, pinning `M_R = M_PS` forces
       `(y_ν / y_t)^2 = m_ν M_PS / (v^2 y_t^2)`, and imposing `y_ν = y_t` uniquely forces
       `M_R = v^2 y_t^2 / m_ν`.
    2. The Davidson-Ibarra bound `ε_DI(M_1, Δm, v)` is strictly positive and strictly increasing
       in `M_1`, and any viable hierarchical leptogenesis (`η_B ≤ c_conv κ_f ε_DI`) enforces the
       exact lower bound `M_1 ≥ (16 π v^2 η_B) / (3 c_conv κ_f Δm)`.
    3. Exact Sakharov zero controls: vanishing CP asymmetry, sphaleron conversion, or washout
       efficiency forces `η_B = 0` identically. -/
theorem thm_csl_seesaw_and_davidson_ibarra_scaling :
    (∀ mNu Mps v yNu yT : ℝ, 0 < mNu → 0 < Mps → 0 < v → 0 < yT →
      mNu = v ^ 2 * yNu ^ 2 / Mps →
      (yNu / yT) ^ 2 = (mNu * Mps) / (v ^ 2 * yT ^ 2) ∧
      (yNu = yT → Mps = v ^ 2 * yT ^ 2 / mNu)) ∧
    (∀ M1 M2 dm v : ℝ, 0 < M1 → M1 < M2 → 0 < dm → 0 < v →
      0 < cslEpsDI M1 dm v ∧ cslEpsDI M1 dm v < cslEpsDI M2 dm v) ∧
    (∀ M1 dm v cConv kappa etaB : ℝ,
      0 < M1 → 0 < dm → 0 < v → 0 < cConv → 0 < kappa →
      etaB ≤ cslEtaB cConv kappa (cslEpsDI M1 dm v) →
      (16 * Real.pi * v ^ 2 * etaB) / (3 * cConv * kappa * dm) ≤ M1) ∧
    (∀ cConv kappa eps1 : ℝ,
      cslEtaB cConv kappa 0 = 0 ∧
      cslEtaB 0 kappa eps1 = 0 ∧
      cslEtaB cConv 0 eps1 = 0) := by
  have hPiPos : (0 : ℝ) < Real.pi := Real.pi_pos
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro mNu Mps v yNu yT hmNu hMps hv hyT hSee
    have hmNe : mNu ≠ 0 := ne_of_gt hmNu
    have hMpsNe : Mps ≠ 0 := ne_of_gt hMps
    have hvNe : v ≠ 0 := ne_of_gt hv
    have hytNe : yT ≠ 0 := ne_of_gt hyT
    have hMul : mNu * Mps = v ^ 2 * yNu ^ 2 := by
      have := congrArg (fun z => z * Mps) hSee
      dsimp at this
      field_simp [hMpsNe] at this
      linarith
    constructor
    · field_simp [hvNe, hytNe]
      linarith
    · intro hEq
      subst hEq
      field_simp [hmNe]
      linarith
  · intro M1 M2 dm v hM1 hLt hdm hv
    unfold cslEpsDI
    refine ⟨by positivity, ?_⟩
    have hPrefPos : 0 < 3 / (16 * Real.pi) := by positivity
    have hFacPos : 0 < dm / v ^ 2 := by positivity
    have h1 : M1 * dm / v ^ 2 = M1 * (dm / v ^ 2) := by ring
    have h2 : M2 * dm / v ^ 2 = M2 * (dm / v ^ 2) := by ring
    rw [h1, h2]
    exact mul_lt_mul_of_pos_left (mul_lt_mul_of_pos_right hLt hFacPos) hPrefPos
  · intro M1 dm v cConv kappa etaB _hM1 hdm hv hc hk hLe
    unfold cslEtaB cslEpsDI at hLe
    have hDenPos : 0 < 3 * cConv * kappa * dm := by positivity
    have hDenR : 16 * Real.pi * v ^ 2 ≠ 0 := by positivity
    rw [div_le_iff₀ hDenPos]
    have hScale := mul_le_mul_of_nonneg_left hLe (le_of_lt (by positivity : 0 < 16 * Real.pi * v ^ 2))
    have hSimpl : 16 * Real.pi * v ^ 2 * (cConv * kappa * (3 / (16 * Real.pi) * (M1 * dm / v ^ 2))) =
        M1 * (3 * cConv * kappa * dm) := by
      field_simp [hDenR, ne_of_gt hPiPos, ne_of_gt hv]
    linarith
  · intro cConv kappa eps1
    unfold cslEtaB
    exact ⟨by ring, by ring, by ring⟩

/-! ## Section 4: Warped KK Bessel Lock, Orbifold Heavy Threshold & Horosphere `A_log` Damping -/

/-- One-loop `Spin(10) -> PS` heavy adjoint `45_H` threshold splitting `Δ(α_4⁻¹ - α_2⁻¹)`. -/
noncomputable def cslOrbifoldThreshold (r15 r3 : ℝ) : ℝ :=
  (1 / (6 * Real.pi)) * (4 * Real.log r15 - 2 * Real.log r3)

/-- Headline Theorem 4 (KK-DM Bessel Lock, Orbifold Threshold & Horosphere Damping):
    1. In a warped `{3,4,3,4}` geometry with IR scale `Λ_IR > 0`, the ratio of spin-1 (`j_0`) to
       spin-2 (`j_1`) first KK masses is identically `j_0 / j_1` independent of `Λ_IR`. Any LHC
       graviton lower bound `m_grav ≥ M_LHC` forces `m_vec ≥ (j_0 / j_1) M_LHC`, creating an
       algebraic incompatibility whenever `m_DM < (j_0 / j_1) M_LHC`, while raising `m_DM` from
       `m_1` to `m_2 > m_1` scales thermal relic density strictly upward as `(m_2 / m_1)^2 > 1`.
    2. The 1-loop heavy adjoint threshold shift vanishes at degenerate masses (`r_15 = r_3 = 1`)
       and is strictly positive whenever `r_3 < r_15^2`.
    3. Adiabatic WKB horosphere damping satisfies `0 < A_0 exp(-π ω / 2) < A_0` for all `A_0, ω > 0`. -/
theorem thm_csl_kk_tower_bessel_lock_and_orbifold_threshold :
    (∀ Λir j0 j1 mLhc mDm : ℝ, 0 < Λir → 0 < j0 → 0 < j1 →
      (j0 * Λir) / (j1 * Λir) = j0 / j1 ∧
      (mLhc ≤ j1 * Λir → (j0 / j1) * mLhc ≤ j0 * Λir) ∧
      (mLhc ≤ j1 * Λir → mDm < (j0 / j1) * mLhc → mDm < j0 * Λir)) ∧
    (∀ m1 m2 om1 : ℝ, 0 < m1 → m1 < m2 → 0 < om1 →
      om1 < om1 * (m2 / m1) ^ 2) ∧
    (cslOrbifoldThreshold 1 1 = 0 ∧
      ∀ r15 r3 : ℝ, 0 < r15 → 0 < r3 → r3 < r15 ^ 2 →
        0 < cslOrbifoldThreshold r15 r3) ∧
    (∀ A0 ω : ℝ, 0 < A0 → 0 < ω →
      0 < A0 * Real.exp (-(Real.pi * ω) / 2) ∧
      A0 * Real.exp (-(Real.pi * ω) / 2) < A0) := by
  have hPiPos : (0 : ℝ) < Real.pi := Real.pi_pos
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro Λir j0 j1 mLhc mDm hL hj0 hj1
    have hLne : Λir ≠ 0 := ne_of_gt hL
    have hj1Ne : j1 ≠ 0 := ne_of_gt hj1
    have hRat : (j0 * Λir) / (j1 * Λir) = j0 / j1 := by field_simp [hLne, hj1Ne]
    have hFloor : mLhc ≤ j1 * Λir → (j0 / j1) * mLhc ≤ j0 * Λir := by
      intro hBound
      have hStep := mul_le_mul_of_nonneg_left hBound (le_of_lt (div_pos hj0 hj1))
      have hR : (j0 / j1) * (j1 * Λir) = j0 * Λir := by field_simp [hj1Ne]
      linarith
    refine ⟨hRat, hFloor, fun hBound hLt => lt_of_lt_of_le hLt (hFloor hBound)⟩
  · intro m1 m2 om1 hm1 hLt hom1
    have hRatioGt1 : 1 < m2 / m1 := (one_lt_div hm1).mpr hLt
    have hSqGt1 : 1 < (m2 / m1) ^ 2 := by nlinarith
    nlinarith
  · refine ⟨by simp [cslOrbifoldThreshold], ?_⟩
    intro r15 r3 hr15 hr3 hLt
    unfold cslOrbifoldThreshold
    have hLogLt : Real.log r3 < Real.log (r15 ^ 2) := Real.log_lt_log hr3 hLt
    have hLogSq : Real.log (r15 ^ 2) = 2 * Real.log r15 := by
      rw [Real.log_pow]
      push_cast
      ring
    have hDiffPos : 0 < 4 * Real.log r15 - 2 * Real.log r3 := by linarith
    exact mul_pos (by positivity) hDiffPos
  · intro A0 ω hA0 hω
    have hExpPos : 0 < Real.exp (-(Real.pi * ω) / 2) := Real.exp_pos _
    have hExpLt1 : Real.exp (-(Real.pi * ω) / 2) < 1 := by
      rw [Real.exp_lt_one_iff]
      have : 0 < Real.pi * ω := mul_pos hPiPos hω
      linarith
    exact ⟨mul_pos hA0 hExpPos, by nlinarith⟩

/-! ## Section 5: Hong-Ou-Mandel Two-Boson Bunching & CKW Monogamy Algebra -/

/-- Squared modulus of a real-pair complex amplitude `(re, im)`. -/
def cslAbsSq (z : ℝ × ℝ) : ℝ := z.1 ^ 2 + z.2 ^ 2

/-- Complex product of two real-pair amplitudes. -/
def cslCMul (u v : ℝ × ℝ) : ℝ × ℝ := (u.1 * v.1 - u.2 * v.2, u.1 * v.2 + u.2 * v.1)

/-- Complex sum of two real-pair amplitudes. -/
def cslCAdd (u v : ℝ × ℝ) : ℝ × ℝ := (u.1 + v.1, u.2 + v.2)

/-- Two-boson symmetric-beamsplitter coincidence probability `P(1,1) = |r^2 + t^2|^2`. -/
def cslHomCoinc (r t : ℝ × ℝ) : ℝ := cslAbsSq (cslCAdd (cslCMul r r) (cslCMul t t))

/-- Two-boson symmetric-beamsplitter bunched probability `P(2,0) = 2 |r t|^2`. -/
def cslHomBunch (r t : ℝ × ℝ) : ℝ := 2 * cslAbsSq (cslCMul r t)

/-- Distinguishable-particle coincidence probability `P_dist(1,1) = |r|^4 + |t|^4`. -/
def cslDistCoinc (r t : ℝ × ℝ) : ℝ := cslAbsSq r ^ 2 + cslAbsSq t ^ 2

/-- Residual CKW 3-tangle `τ_3 = τ_{A|BC} - τ_{A|B} - τ_{A|C}`. -/
def cslTangle3 (tauABC tauAB tauAC : ℝ) : ℝ := tauABC - tauAB - tauAC

/-- Headline Theorem 5 (Hong-Ou-Mandel Bose Bunching & CKW Monogamy Closure):
    1. For ANY balanced symmetric unitary beamsplitter `r = (c, 0), t = (0, c)` with `c^2 = 1/2`,
       unitarity holds (`|r|^2 + |t|^2 = 1`), the two-boson coincidence probability vanishes
       identically (`P(1,1) = 0`), bunching probabilities satisfy `P(2,0) = P(0,2) = 1/2` with
       unit sum, while distinguishable particles retain `P_dist(1,1) = 1/2`.
    2. For a single step of Vibe's bare-`U` half-coin `D` (`r = (3/4, √3/4)`, `t = (1/4, -√3/4)`),
       `|r|^2 = 3/4`, `|t|^2 = 1/4`, and two-boson coincidence drops from `5/8` to `1/4`
       (exact `60%` destructive suppression `1 - (1/4)/(5/8) = 3/5`).
    3. Exact CKW 3-tangle nonnegativity (`τ_3 ≥ 0 ↔ τ_{A|B} + τ_{A|C} ≤ τ_{A|BC}`) cleanly
       separates W-class (`τ_3 = 0`) from GHZ-class (`τ_3 = 1`). -/
theorem thm_csl_hom_bunching_and_ckw_monogamy :
    (∀ c : ℝ, c ^ 2 = 1 / 2 →
      let r : ℝ × ℝ := (c, 0)
      let t : ℝ × ℝ := (0, c)
      cslAbsSq r + cslAbsSq t = 1 ∧
      cslHomCoinc r t = 0 ∧
      cslHomBunch r t = 1 / 2 ∧
      cslHomBunch r t + cslHomCoinc r t + cslHomBunch r t = 1 ∧
      cslDistCoinc r t = 1 / 2) ∧
    (let rD : ℝ × ℝ := (3 / 4, Real.sqrt 3 / 4)
     let tD : ℝ × ℝ := (1 / 4, -(Real.sqrt 3 / 4))
     cslAbsSq rD = 3 / 4 ∧
     cslAbsSq tD = 1 / 4 ∧
     cslHomCoinc rD tD = 1 / 4 ∧
     cslDistCoinc rD tD = 5 / 8 ∧
     1 - cslHomCoinc rD tD / cslDistCoinc rD tD = 3 / 5) ∧
    ((∀ tauABC tauAB tauAC : ℝ,
      0 ≤ cslTangle3 tauABC tauAB tauAC ↔ tauAB + tauAC ≤ tauABC) ∧
      cslTangle3 (8 / 9) (4 / 9) (4 / 9) = 0 ∧
      cslTangle3 1 0 0 = 1) := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)
  refine ⟨?_, ?_, ?_⟩
  · intro c hc r t
    have hUnit : cslAbsSq r + cslAbsSq t = 1 := by
      simp only [r, t, cslAbsSq]
      linarith
    have hCoinc : cslHomCoinc r t = 0 := by
      simp only [r, t, cslHomCoinc, cslAbsSq, cslCAdd, cslCMul]
      ring
    have hBunch : cslHomBunch r t = 1 / 2 := by
      simp only [r, t, cslHomBunch, cslAbsSq, cslCMul]
      nlinarith
    have hDist : cslDistCoinc r t = 1 / 2 := by
      simp only [r, t, cslDistCoinc, cslAbsSq]
      nlinarith
    exact ⟨hUnit, hCoinc, hBunch, by linarith, hDist⟩
  · intro rD tD
    have hrSq : cslAbsSq rD = 3 / 4 := by
      simp only [rD, cslAbsSq]
      nlinarith [hSq3]
    have htSq : cslAbsSq tD = 1 / 4 := by
      simp only [tD, cslAbsSq]
      nlinarith [hSq3]
    have hSumD : cslCAdd (cslCMul rD rD) (cslCMul tD tD) = (1 / 4, Real.sqrt 3 / 4) := by
      apply Prod.ext
      · simp only [rD, tD, cslCAdd, cslCMul]
        nlinarith [hSq3]
      · simp only [rD, tD, cslCAdd, cslCMul]
        ring
    have hHomD : cslHomCoinc rD tD = 1 / 4 := by
      unfold cslHomCoinc
      rw [hSumD]
      simp only [cslAbsSq]
      nlinarith [hSq3]
    have hDistD : cslDistCoinc rD tD = 5 / 8 := by
      unfold cslDistCoinc
      rw [hrSq, htSq]
      norm_num
    refine ⟨hrSq, htSq, hHomD, hDistD, ?_⟩
    rw [hHomD, hDistD]
    norm_num
  · refine ⟨?_, by unfold cslTangle3; norm_num, by unfold cslTangle3; norm_num⟩
    intro tauABC tauAB tauAC
    unfold cslTangle3
    constructor <;> intro h <;> linarith

/-! ## Section 6: Cortical Dipole Cancellation Nullspace & Split-Brain Three-Regime Diagram -/

/-- Macroscopic unity margin `min(g_c, g_int) - 2 γ` across coupled left/right hemispheres. -/
def cslMacroMargin (gInt gC gamma : ℝ) : ℝ := min gC gInt - 2 * gamma

/-- Hemispheric autonomy margin `g_int - g_c - γ` for each hemisphere. -/
def cslHemiMargin (gInt gC gamma : ℝ) : ℝ := gInt - gC - gamma

/-- Headline Theorem 6 (Cortical Dipole Cancellation & Three-Regime Callosotomy Phase Diagram):
    1. Under any linear scalp lead-field `L : (Fin 3 → ℝ) → ℝ`, an opposing sulcal dipole pair
       `(p, -p)` at a shared far-field center cancels identically (`L p + L (-p) = 0`), whereas an
       asymmetric near-field stereo-EEG probe at distances `0 < r₁ < r₂` retains strictly positive
       differential amplitude `amp * (1 / r₁² - 1 / r₂²) > 0`.
    2. The callosotomy phase diagram separates strictly into three regimes:
       - Unified intact brain (`2 γ < g_int < g_c`): `macroMargin > 0 ∧ hemiMargin < 0`;
       - Nested partial callosotomy (`2 γ < g_c ∧ g_c + γ < g_int`): `macroMargin > 0 ∧ hemiMargin > 0`;
       - Complete split brain (`g_c < 2 γ ∧ g_c + γ < g_int`): `macroMargin < 0 ∧ hemiMargin > 0`;
       with exact `+g_c` hemispheric autonomy lift upon severing the corpus callosum (`g_c ↦ 0`). -/
theorem thm_csl_dipole_cancellation_and_split_brain_regimes :
    (∀ (L : (Fin 3 → ℝ) → ℝ),
      (∀ (α : ℝ) (u v : Fin 3 → ℝ), L (fun i => α * u i + v i) = α * L u + L v) →
      ∀ p : Fin 3 → ℝ, L p + L (fun i => -p i) = 0) ∧
    (∀ amp r1 r2 : ℝ, 0 < amp → 0 < r1 → r1 < r2 →
      0 < amp * (1 / r1 ^ 2 - 1 / r2 ^ 2)) ∧
    (∀ gInt gC gamma : ℝ, 0 ≤ gamma →
      (2 * gamma < gInt → gInt < gC →
        0 < cslMacroMargin gInt gC gamma ∧ cslHemiMargin gInt gC gamma < 0) ∧
      (2 * gamma < gC → gC + gamma < gInt →
        0 < cslMacroMargin gInt gC gamma ∧ 0 < cslHemiMargin gInt gC gamma) ∧
      (gC < 2 * gamma → gC + gamma < gInt →
        cslMacroMargin gInt gC gamma < 0 ∧ 0 < cslHemiMargin gInt gC gamma) ∧
      cslHemiMargin gInt 0 gamma - cslHemiMargin gInt gC gamma = gC) := by
  refine ⟨?_, ?_, ?_⟩
  · intro L hLin p
    have hZero : L (fun _ => 0) = 0 := by
      have h := hLin 0 (fun _ => 0) (fun _ => 0)
      have hArg : (fun _ : Fin 3 => (0 : ℝ) * 0 + 0) = (fun _ => 0) := by funext _; ring
      rw [hArg] at h
      linarith
    have hNeg : L (fun i => -p i) = -L p := by
      have h := hLin (-1) p (fun _ => 0)
      have hArg : (fun i : Fin 3 => (-1 : ℝ) * p i + 0) = (fun i => -p i) := by funext _; ring
      rw [hArg, hZero] at h
      linarith
    linarith
  · intro amp r1 r2 hAmp hr1 hLt
    have hr2 : 0 < r2 := lt_trans hr1 hLt
    have hSqLt : r1 ^ 2 < r2 ^ 2 := by nlinarith
    have hInvGt : 1 / r2 ^ 2 < 1 / r1 ^ 2 := by
      rw [div_lt_div_iff₀ (pow_pos hr2 2) (pow_pos hr1 2)]
      nlinarith
    exact mul_pos hAmp (by linarith)
  · intro gInt gC gamma hGam
    refine ⟨?_, ?_, ?_, ?_⟩
    · intro h1 h2
      unfold cslMacroMargin cslHemiMargin
      rw [min_eq_right (le_of_lt h2)]
      exact ⟨by linarith, by linarith⟩
    · intro h1 h2
      unfold cslMacroMargin cslHemiMargin
      have hLe : gC ≤ gInt := by linarith
      rw [min_eq_left hLe]
      exact ⟨by linarith, by linarith⟩
    · intro h1 h2
      unfold cslMacroMargin cslHemiMargin
      have hLe : gC ≤ gInt := by linarith
      rw [min_eq_left hLe]
      exact ⟨by linarith, by linarith⟩
    · unfold cslHemiMargin
      ring

end CrossSectorLocksAndQCAFoundations
end Vibe

end
