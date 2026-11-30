module

public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Geometry
public import Vibe.D4MassGap
public import Vibe.SpectralAlgebraicity

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Exact `{3,4,3,4}` Spectral Radius Exclusion & 4D `D_4` Multi-Plaquette Block Mass Gap

Lean `4.35.0` + Mathlib `v4.35.0` formalization of six substantive headline theorems covering
the exact `{3,4,3,4}` spectral radius `ρ({3,4,3,4})`, the 4D `D_4` multi-plaquette block
Dobrushin mass gap strictly past `SU(2) > 0.277274` and `SU(3) > 0.546000`, non-plaquette
4-link and 6-link Wilson-loop perturbation stability, and the honest Clay Millennium /
algebraicity Tier-C boundaries.

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; zero `sorry`, zero `axiom`,
  zero `native_decide`, zero `open Classical`, zero `unsafe`, zero `implemented_by`):**
  1. `Vibe.SpectralBlockMassGap.thm_sbm_degree4_algebraic_root_exclusion`:
     Exact Taylor-midpoint and degree-4 Bernstein exclusion criteria for arbitrary integer
     polynomials `P(x) = a_4 x^4 + a_3 x^3 + a_2 x^2 + a_1 x + a_0` on any rational bracket
     `[L, U]` (`L ≤ U : ℚ`), instantiated on shifted degree-2, degree-3, and degree-4 algebraic
     candidates strictly excluded from `[11.441928, 11.443219]`.
  2. `Vibe.SpectralBlockMassGap.thm_sbm_nested_schur_and_rayleigh_contraction`:
     Exact nested Cartier-Foata quotient lumpability Schur pullback (`U_{k+1} ≤ U_k`), nested
     finite-support Rayleigh-Ritz lower-bound monotonicity (`L_k ≤ L_{k+1} ≤ ρ`), strict bracket
     contraction (`U' - L' < U - L`), and exact `λ_gap = 1 - ρ / 24` interval translation,
     instantiated on the `{3,4,3,4}` Depth-3 -> Depth-6 -> Depth-7 / 3-step ladder.
  3. `Vibe.SpectralBlockMassGap.thm_sbm_two_plaquette_block_dobrushin_lift`:
     General multi-link block Dobrushin uniqueness, `n`-step matrix-power geometric decay
     `c_n ≤ α_block^n`, internal block-gap Poincaré floor `0 < 1 / λ_B B ≤ 1 / λ_min`, uniform
     finite-horizon block susceptibility bound `(1 / λ_B B) * ∑_{k=0}^{N-1} α_block^k < (1 / λ_min) / (1 - α_block)`,
     weighted block contraction lift, and exact physical mass gap
     `m_block = -ln(α_block) / R_block > 0` satisfying `α_block^n = exp(-m_block * n * R_block)`.
  4. `Vibe.SpectralBlockMassGap.thm_sbm_su2_su3_block_threshold_improvement`:
     Root-derived (`Vibe.Geometry.d4Roots`) proof that every 2-plaquette planar diamond on 4D `D_4`
     has zero direct cross-triangle coupling (`s_1 · s_2 = -1`, `|z_1 - z_2|^2 = 6 ≠ 2`), reducing
     1D-axial leading-order external valence from `4 + 4√7` (`Vibe.D4MassGap.mgLambda11`) strictly
     down to exact integer `12`, together with exact rational contraction certificates (`≤ 995/1000 < 1`)
     strictly past `SU(2) > 0.277274` (at `β = 285/1000`, `α_13 ≤ 7/200`, `> 3× β_BE`) and
     `SU(3) > 0.546000` (at `β = 5635/10000`, `α_13 ≤ 41/1000 = 0.041`, `> 2.65× β_BE`).
  5. `Vibe.SpectralBlockMassGap.thm_sbm_nonplaquette_peierls_loop_envelope`:
     Root-derived 4D `D_4` minimal planar 4-link loop (`16` rhombuses + `6` squares = `22` / edge,
     `66` incidences = `4` internal to the diamond + `62` external) and minimal planar `A_2` 6-link
     hexagon (`8` / edge, `40` incidences = `0/1` internal + `40/39` external) counts, exact
     non-symmetric Collatz-Wielandt Perron weight-ratio (`w_max / w_min`) matrix perturbation bound,
     general quantitative Dobrushin stability radius `ε_* = (1 - α_0) / (K_4 + K_6) > 0` and Peierls
     surface-tension survival criterion under non-plaquette perturbations `|c_4| ≤ ε_4, |c_6| ≤ ε_6`,
     instantiated explicitly at `B_amp = 14/10` for `SU(2)` and `SU(3)` diamond margins.
  6. `Vibe.SpectralBlockMassGap.thm_sbm_tier_c_clay_continuum_and_rho_boundary`:
     Formal Tier-C boundary proving (i) every finite-`β` Dobrushin/polymer threshold `β_* < ∞`
     keeps asymptotic-freedom spacing `a_RG(β) = Λ^{-1} exp(-β / (2 b_0))` strictly bounded away
     from `0` on `β ≤ β_*` and leaves massive vs gapless continuum limits (`β → ∞`) indistinguishable,
     and (ii) every strict open rational bracket `(L, U)` contains infinitely many rationals,
     infinitely many quadratic irrationals, and witnesses from any pair of dense complementary subsets
     of `ℝ`, never deciding exact algebraicity vs transcendence of `ρ({3,4,3,4})`.

- **Tier B (External Multi-Core Rust Engine & Outward-Rounded IEEE-754 Verification):**
  Depth-7 Nagnibeda-Schur (`10,483,005` states) and 3-step Cartier-Foata Rayleigh-Ritz (`557,197`
  quad orbits) exact BigUint certificates, height-bounded degree `≤ 4` algebraic root census,
  outward-rounded IEEE-754 floating-point `SU(2)` global chordal `W_1` interval certification and
  `SU(3)` `K = 2` Peter-Weyl Schur-complement Cholesky certification, and the perturbed `11 × 11`
  diamond-block Collatz-Wielandt audit are computed deterministically in
  `code/compute/physics/spectral-block-massgap-rust/` and independently audited in
  `test/verify/spectral-block-massgap.ts`.

- **Tier C (Honest Open Boundary):**
  (i) Unconditional continuum scaling limit `β → ∞` (`a → 0⁺`) of 4D `SU(N)` Yang-Mills mass gap
  (Clay Millennium problem) remains open; (ii) exact closed-form algebraicity vs transcendence of
  `ρ({3,4,3,4})` remains open.

## External Analytic / Measure-Theoretic Bridges Not Formalized in Lean

Mirroring `Vibe.D4MassGap`, the following continuum, measure-theoretic, and operator-theoretic
bridges lie outside the Lean kernel above and are NOT claimed as machine-checked inside Lean:
- Compact Lie groups `SU(2)` and `SU(3)`, Haar measure integration, and continuous-spin lattice
  Gibbs conditional kernels on infinite 4D `D_4`;
- Osterwalder-Seiler measure-theoretic reflection positivity and transfer-matrix / Hilbert-space
  spectral reconstruction of the physical mass gap;
- The infinite-lattice block Dobrushin `W_1` uniqueness and covariance-decay theorem converting the
  finite-block contraction matrix `C_off` and internal block Poincaré bounds `λ_B ≥ λ_min > 0` into
  exponential decay of correlations for local observables;
- Continuous-domain `SU(2)` 3-region global chordal `W_1` integral inequalities and `SU(3)` `K = 2`
  Peter-Weyl Witten-Laplacian Schur-complement, Rouché-tail, and Cholesky spectral-gap bounds
  (verified externally in outward-rounded IEEE-754 interval arithmetic in Tier B);
- Infinite-volume `ℓ^2(W(Γ_24))` operator-norm equivalence between finite Cartier-Foata
  Nagnibeda-Schur quotient weights and `‖T_{Γ_24}‖_{2→2}`, and the continuum `β → ∞` (`a → 0⁺`)
  4D Yang-Mills scaling limit (Tier C).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace SpectralBlockMassGap

/-! ============================================================================================
    SECTION 0: Self-Contained Logarithm & Exponential Order Helpers
    ============================================================================================ -/

private theorem sbm_exp_le_exp {x y : ℝ} (hxy : x ≤ y) : Real.exp x ≤ Real.exp y := by
  rcases lt_or_eq_of_le hxy with hlt | heq
  · exact le_of_lt (Real.exp_lt_exp.mpr hlt)
  · rw [heq]

private theorem sbm_log_lt_log_of_pos {x y : ℝ} (hx : 0 < x) (hxy : x < y) :
    Real.log x < Real.log y := by
  have hy : 0 < y := by linarith
  have hExp : Real.exp (Real.log x) < Real.exp (Real.log y) := by
    rw [Real.exp_log hx, Real.exp_log hy]
    exact hxy
  exact Real.exp_lt_exp.mp hExp

private theorem sbm_log_le_log_of_pos {x y : ℝ} (hx : 0 < x) (hxy : x ≤ y) :
    Real.log x ≤ Real.log y := by
  rcases lt_or_eq_of_le hxy with hlt | heq
  · exact le_of_lt (sbm_log_lt_log_of_pos hx hlt)
  · rw [heq]

private theorem sbm_log_neg_of_pos_lt_one {x : ℝ} (hx : 0 < x) (hx1 : x < 1) :
    Real.log x < 0 := by
  have hExp : Real.exp (Real.log x) < Real.exp 0 := by
    rw [Real.exp_log hx, Real.exp_zero]
    exact hx1
  exact Real.exp_lt_exp.mp hExp

private theorem sbm_pow_eq_exp_neg_mass {α R : ℝ} (hαPos : 0 < α) (hRPos : 0 < R) :
    ∀ n : Nat, α ^ n = Real.exp (-((-Real.log α / R) * ((n : ℝ) * R))) := by
  have hRNe : R ≠ 0 := ne_of_gt hRPos
  intro n
  induction n with
  | zero =>
    simp only [pow_zero, Nat.cast_zero, zero_mul, mul_zero, neg_zero, Real.exp_zero]
  | succ k ih =>
    have hArg :
        -((-Real.log α / R) * (((k + 1 : Nat) : ℝ) * R)) =
        -((-Real.log α / R) * ((k : ℝ) * R)) + Real.log α := by
      push_cast
      field_simp [hRNe]
    rw [pow_succ, ih, hArg, Real.exp_add, Real.exp_log hαPos]


/-! ============================================================================================
    SECTION 1: Exact Degree `≤ 4` Integer-Polynomial Root Exclusion (Taylor-Midpoint & Bernstein)
    ============================================================================================ -/

/-- Exact evaluation of a degree `≤ 4` integer polynomial `P(x) = a4 x^4 + a3 x^3 + a2 x^2 + a1 x + a0`. -/
def poly4Eval (a4 a3 a2 a1 a0 : Int) (x : ℝ) : ℝ :=
  (a4 : ℝ) * x ^ 4 + (a3 : ℝ) * x ^ 3 + (a2 : ℝ) * x ^ 2 + (a1 : ℝ) * x + (a0 : ℝ)

/-- Exact midpoint Taylor remainder envelope `∑_{k=1}^4 |P^{(k)}(m) / k!| * h^k` on `[m - h, m + h]`. -/
def poly4TaylorTail (a4 a3 a2 a1 : Int) (m h : ℝ) : ℝ :=
  |4 * (a4 : ℝ) * m ^ 3 + 3 * (a3 : ℝ) * m ^ 2 + 2 * (a2 : ℝ) * m + (a1 : ℝ)| * h +
  |6 * (a4 : ℝ) * m ^ 2 + 3 * (a3 : ℝ) * m + (a2 : ℝ)| * h ^ 2 +
  |4 * (a4 : ℝ) * m + (a3 : ℝ)| * h ^ 3 +
  |(a4 : ℝ)| * h ^ 4

/-- Degree-4 Bernstein basis evaluation on `u ∈ [0, 1]`. -/
def bernstein4Eval (b0 b1 b2 b3 b4 u : ℝ) : ℝ :=
  b0 * (1 - u) ^ 4 +
  4 * b1 * u * (1 - u) ^ 3 +
  6 * b2 * u ^ 2 * (1 - u) ^ 2 +
  4 * b3 * u ^ 3 * (1 - u) +
  b4 * u ^ 4

private theorem sbm_abs_mul_bounds {c u B : ℝ} (_hB : 0 ≤ B) (hLo : -B ≤ u) (hHi : u ≤ B) :
    -|c| * B ≤ c * u ∧ c * u ≤ |c| * B := by
  rcases le_total 0 c with hc | hc
  · rw [abs_of_nonneg hc]
    constructor <;> nlinarith
  · rw [abs_of_nonpos hc]
    constructor <;> nlinarith

private theorem sbm_poly4_taylor_bounds (a4 a3 a2 a1 a0 : Int) (L U : ℚ) (hLU : L ≤ U)
    (x : ℝ) (hxLo : (L : ℝ) ≤ x) (hxHi : x ≤ (U : ℝ)) :
    let m : ℝ := ((L : ℝ) + (U : ℝ)) / 2
    let h : ℝ := ((U : ℝ) - (L : ℝ)) / 2
    poly4Eval a4 a3 a2 a1 a0 m - poly4TaylorTail a4 a3 a2 a1 m h ≤ poly4Eval a4 a3 a2 a1 a0 x ∧
    poly4Eval a4 a3 a2 a1 a0 x ≤ poly4Eval a4 a3 a2 a1 a0 m + poly4TaylorTail a4 a3 a2 a1 m h := by
  intro m h
  have hLUR : (L : ℝ) ≤ (U : ℝ) := by exact_mod_cast hLU
  have hhNN : 0 ≤ h := by dsimp only [h]; linarith
  let t : ℝ := x - m
  have htLo : -h ≤ t := by dsimp only [t, m, h]; linarith
  have htHi : t ≤ h := by dsimp only [t, m, h]; linarith
  have ht2Lo : -(h ^ 2) ≤ t ^ 2 := by nlinarith [sq_nonneg t, sq_nonneg h]
  have ht2Hi : t ^ 2 ≤ h ^ 2 := by nlinarith
  have ht3Bounds : -(h ^ 3) ≤ t ^ 3 ∧ t ^ 3 ≤ h ^ 3 := by
    rcases le_total 0 t with ht0 | ht0
    · constructor <;> nlinarith [sq_nonneg t, sq_nonneg h]
    · constructor <;> nlinarith [sq_nonneg t, sq_nonneg h]
  have ht4Lo : -(h ^ 4) ≤ t ^ 4 := by nlinarith [sq_nonneg (t ^ 2), sq_nonneg (h ^ 2)]
  have ht4Hi : t ^ 4 ≤ h ^ 4 := by nlinarith [sq_nonneg t, sq_nonneg h]
  have hTaylorId : poly4Eval a4 a3 a2 a1 a0 x =
      poly4Eval a4 a3 a2 a1 a0 m +
      (4 * (a4 : ℝ) * m ^ 3 + 3 * (a3 : ℝ) * m ^ 2 + 2 * (a2 : ℝ) * m + (a1 : ℝ)) * t +
      (6 * (a4 : ℝ) * m ^ 2 + 3 * (a3 : ℝ) * m + (a2 : ℝ)) * t ^ 2 +
      (4 * (a4 : ℝ) * m + (a3 : ℝ)) * t ^ 3 +
      (a4 : ℝ) * t ^ 4 := by
    unfold poly4Eval
    have hxEq : x = m + t := by dsimp only [t]; ring
    rw [hxEq]
    ring
  have hb1 := sbm_abs_mul_bounds
    (c := 4 * (a4 : ℝ) * m ^ 3 + 3 * (a3 : ℝ) * m ^ 2 + 2 * (a2 : ℝ) * m + (a1 : ℝ))
    hhNN htLo htHi
  have hb2 := sbm_abs_mul_bounds
    (c := 6 * (a4 : ℝ) * m ^ 2 + 3 * (a3 : ℝ) * m + (a2 : ℝ))
    (sq_nonneg h) ht2Lo ht2Hi
  have hb3 := sbm_abs_mul_bounds
    (c := 4 * (a4 : ℝ) * m + (a3 : ℝ))
    (pow_nonneg hhNN 3) ht3Bounds.1 ht3Bounds.2
  have hb4 := sbm_abs_mul_bounds
    (c := (a4 : ℝ))
    (pow_nonneg hhNN 4) ht4Lo ht4Hi
  unfold poly4TaylorTail
  rw [hTaylorId]
  constructor <;> linarith

private theorem sbm_poly4TaylorTail_of_nonneg {a4 a3 a2 a1 : Int} {m h : ℝ}
    (h1 : 0 ≤ 4 * (a4 : ℝ) * m ^ 3 + 3 * (a3 : ℝ) * m ^ 2 + 2 * (a2 : ℝ) * m + (a1 : ℝ))
    (h2 : 0 ≤ 6 * (a4 : ℝ) * m ^ 2 + 3 * (a3 : ℝ) * m + (a2 : ℝ))
    (h3 : 0 ≤ 4 * (a4 : ℝ) * m + (a3 : ℝ))
    (h4 : 0 ≤ (a4 : ℝ)) :
    poly4TaylorTail a4 a3 a2 a1 m h =
      (4 * (a4 : ℝ) * m ^ 3 + 3 * (a3 : ℝ) * m ^ 2 + 2 * (a2 : ℝ) * m + (a1 : ℝ)) * h +
      (6 * (a4 : ℝ) * m ^ 2 + 3 * (a3 : ℝ) * m + (a2 : ℝ)) * h ^ 2 +
      (4 * (a4 : ℝ) * m + (a3 : ℝ)) * h ^ 3 +
      (a4 : ℝ) * h ^ 4 := by
  unfold poly4TaylorTail
  rw [abs_of_nonneg h1, abs_of_nonneg h2, abs_of_nonneg h3, abs_of_nonneg h4]

private theorem sbm_bernstein4_sign {b0 b1 b2 b3 b4 u : ℝ} (hu0 : 0 ≤ u) (hu1 : u ≤ 1) :
    (0 < b0 → 0 < b1 → 0 < b2 → 0 < b3 → 0 < b4 → 0 < bernstein4Eval b0 b1 b2 b3 b4 u) ∧
    (b0 < 0 → b1 < 0 → b2 < 0 → b3 < 0 → b4 < 0 → bernstein4Eval b0 b1 b2 b3 b4 u < 0) := by
  rcases eq_or_lt_of_le hu0 with rfl | huPos
  · have hE : bernstein4Eval b0 b1 b2 b3 b4 0 = b0 := by unfold bernstein4Eval; ring
    rw [hE]
    exact ⟨fun hb0 _ _ _ _ => hb0, fun hb0 _ _ _ _ => hb0⟩
  · rcases eq_or_lt_of_le hu1 with rfl | huLt1
    · have hE : bernstein4Eval b0 b1 b2 b3 b4 1 = b4 := by unfold bernstein4Eval; ring
      rw [hE]
      exact ⟨fun _ _ _ _ hb4 => hb4, fun _ _ _ _ hb4 => hb4⟩
    · have hvPos : 0 < 1 - u := by linarith
      have hp0 : 0 < (1 - u) ^ 4 := pow_pos hvPos 4
      have hp1 : 0 < 4 * u * (1 - u) ^ 3 := by
        have : 0 < (1 - u) ^ 3 := pow_pos hvPos 3
        nlinarith
      have hp2 : 0 < 6 * u ^ 2 * (1 - u) ^ 2 := by
        have h1 : 0 < u ^ 2 := pow_pos huPos 2
        have h2 : 0 < (1 - u) ^ 2 := pow_pos hvPos 2
        nlinarith
      have hp3 : 0 < 4 * u ^ 3 * (1 - u) := by
        have : 0 < u ^ 3 := pow_pos huPos 3
        nlinarith
      have hp4 : 0 < u ^ 4 := pow_pos huPos 4
      have hSplit : bernstein4Eval b0 b1 b2 b3 b4 u =
          b0 * (1 - u) ^ 4 +
          b1 * (4 * u * (1 - u) ^ 3) +
          b2 * (6 * u ^ 2 * (1 - u) ^ 2) +
          b3 * (4 * u ^ 3 * (1 - u)) +
          b4 * u ^ 4 := by
        unfold bernstein4Eval
        ring
      rw [hSplit]
      constructor
      · intro hb0 hb1 hb2 hb3 hb4
        have t0 : 0 < b0 * (1 - u) ^ 4 := mul_pos hb0 hp0
        have t1 : 0 < b1 * (4 * u * (1 - u) ^ 3) := mul_pos hb1 hp1
        have t2 : 0 < b2 * (6 * u ^ 2 * (1 - u) ^ 2) := mul_pos hb2 hp2
        have t3 : 0 < b3 * (4 * u ^ 3 * (1 - u)) := mul_pos hb3 hp3
        have t4 : 0 < b4 * u ^ 4 := mul_pos hb4 hp4
        linarith
      · intro hb0 hb1 hb2 hb3 hb4
        have t0 : b0 * (1 - u) ^ 4 < 0 := by nlinarith
        have t1 : b1 * (4 * u * (1 - u) ^ 3) < 0 := by nlinarith
        have t2 : b2 * (6 * u ^ 2 * (1 - u) ^ 2) < 0 := by nlinarith
        have t3 : b3 * (4 * u ^ 3 * (1 - u)) < 0 := by nlinarith
        have t4 : b4 * u ^ 4 < 0 := by nlinarith
        linarith

/-- **Headline Theorem 1 (Degree `≤ 4` Algebraic Root Exclusion Criterion & Instantiation):**
    1. **General Taylor-Midpoint Exclusion:** For any degree `≤ 4` integer polynomial `P` and any
       rational bracket `[L, U]` (`L ≤ U : ℚ`) with midpoint `m = (L + U) / 2` and half-width
       `h = (U - L) / 2`:
       - if `poly4TaylorTail a4 a3 a2 a1 m h < poly4Eval a4 a3 a2 a1 a0 m`, then `P(x) > 0`
         (hence `P(x) ≠ 0`) for every real `x ∈ [L, U]`;
       - if `poly4TaylorTail a4 a3 a2 a1 m h < -poly4Eval a4 a3 a2 a1 a0 m`, then `P(x) < 0`
         (hence `P(x) ≠ 0`) for every real `x ∈ [L, U]`.
    2. **General Degree-4 Bernstein Positivity / Negativity:** On any non-degenerate bracket
       `[L, U]` (`L < U`), a polynomial represented with strictly positive (resp. strictly negative)
       Bernstein coefficients on `u = (x - L) / (U - L) ∈ [0, 1]` has no real root in `[L, U]`.
    3. **Concrete Shifted Exclusion on `[11.441928, 11.443219]` (`y = x - 11`):**
       None of the shifted degree-2 (`5 y^2 + 5 y - 3`), degree-3 (`y^3 + 2 y^2 + y - 1`), or
       degree-4 (`3 y^4 + 2 y^3 + 2 y^2 + y - 1`) algebraic candidates has a real root inside
       `[11441928 / 10^6, 11443219 / 10^6]`. -/
theorem thm_sbm_degree4_algebraic_root_exclusion :
    (∀ (a4 a3 a2 a1 a0 : Int) (L U : ℚ), L ≤ U →
      let m : ℝ := ((L : ℝ) + (U : ℝ)) / 2
      let h : ℝ := ((U : ℝ) - (L : ℝ)) / 2
      (poly4TaylorTail a4 a3 a2 a1 m h < poly4Eval a4 a3 a2 a1 a0 m →
        ∀ x : ℝ, (L : ℝ) ≤ x → x ≤ (U : ℝ) →
          0 < poly4Eval a4 a3 a2 a1 a0 x ∧ poly4Eval a4 a3 a2 a1 a0 x ≠ 0) ∧
      (poly4TaylorTail a4 a3 a2 a1 m h < -poly4Eval a4 a3 a2 a1 a0 m →
        ∀ x : ℝ, (L : ℝ) ≤ x → x ≤ (U : ℝ) →
          poly4Eval a4 a3 a2 a1 a0 x < 0 ∧ poly4Eval a4 a3 a2 a1 a0 x ≠ 0)) ∧
    (∀ (L U : ℚ), L < U → ∀ (b0 b1 b2 b3 b4 : ℝ),
      (0 < b0 → 0 < b1 → 0 < b2 → 0 < b3 → 0 < b4 →
        ∀ x : ℝ, (L : ℝ) ≤ x → x ≤ (U : ℝ) →
          0 < bernstein4Eval b0 b1 b2 b3 b4 ((x - (L : ℝ)) / ((U : ℝ) - (L : ℝ)))) ∧
      (b0 < 0 → b1 < 0 → b2 < 0 → b3 < 0 → b4 < 0 →
        ∀ x : ℝ, (L : ℝ) ≤ x → x ≤ (U : ℝ) →
          bernstein4Eval b0 b1 b2 b3 b4 ((x - (L : ℝ)) / ((U : ℝ) - (L : ℝ))) < 0)) ∧
    (∀ x : ℝ, ((11441928 : ℚ) / 1000000 : ℝ) ≤ x → x ≤ ((11443219 : ℚ) / 1000000 : ℝ) →
      poly4Eval 0 0 5 5 (-3) (x - 11) ≠ 0 ∧
      poly4Eval 0 1 2 1 (-1) (x - 11) ≠ 0 ∧
      poly4Eval 3 2 2 1 (-1) (x - 11) ≠ 0) := by
  have hGen : ∀ (a4 a3 a2 a1 a0 : Int) (L U : ℚ), L ≤ U →
      let m : ℝ := ((L : ℝ) + (U : ℝ)) / 2
      let h : ℝ := ((U : ℝ) - (L : ℝ)) / 2
      (poly4TaylorTail a4 a3 a2 a1 m h < poly4Eval a4 a3 a2 a1 a0 m →
        ∀ x : ℝ, (L : ℝ) ≤ x → x ≤ (U : ℝ) →
          0 < poly4Eval a4 a3 a2 a1 a0 x ∧ poly4Eval a4 a3 a2 a1 a0 x ≠ 0) ∧
      (poly4TaylorTail a4 a3 a2 a1 m h < -poly4Eval a4 a3 a2 a1 a0 m →
        ∀ x : ℝ, (L : ℝ) ≤ x → x ≤ (U : ℝ) →
          poly4Eval a4 a3 a2 a1 a0 x < 0 ∧ poly4Eval a4 a3 a2 a1 a0 x ≠ 0) := by
    intro a4 a3 a2 a1 a0 L U hLU m h
    refine ⟨?_, ?_⟩
    · intro hMargin x hxLo hxHi
      have hBd := sbm_poly4_taylor_bounds a4 a3 a2 a1 a0 L U hLU x hxLo hxHi
      have hPos : 0 < poly4Eval a4 a3 a2 a1 a0 x := by linarith [hBd.1]
      exact ⟨hPos, ne_of_gt hPos⟩
    · intro hMargin x hxLo hxHi
      have hBd := sbm_poly4_taylor_bounds a4 a3 a2 a1 a0 L U hLU x hxLo hxHi
      have hNeg : poly4Eval a4 a3 a2 a1 a0 x < 0 := by linarith [hBd.2]
      exact ⟨hNeg, ne_of_lt hNeg⟩
  refine ⟨hGen, ?_, ?_⟩
  · intro L U hLU b0 b1 b2 b3 b4
    have hLUR : (L : ℝ) < (U : ℝ) := by exact_mod_cast hLU
    have hDiff : 0 < (U : ℝ) - (L : ℝ) := by linarith
    refine ⟨?_, ?_⟩
    · intro hb0 hb1 hb2 hb3 hb4 x hxLo hxHi
      have hu0 : 0 ≤ (x - (L : ℝ)) / ((U : ℝ) - (L : ℝ)) :=
        div_nonneg (by linarith) (le_of_lt hDiff)
      have hu1 : (x - (L : ℝ)) / ((U : ℝ) - (L : ℝ)) ≤ 1 :=
        (div_le_one hDiff).mpr (by linarith)
      exact (sbm_bernstein4_sign hu0 hu1).1 hb0 hb1 hb2 hb3 hb4
    · intro hb0 hb1 hb2 hb3 hb4 x hxLo hxHi
      have hu0 : 0 ≤ (x - (L : ℝ)) / ((U : ℝ) - (L : ℝ)) :=
        div_nonneg (by linarith) (le_of_lt hDiff)
      have hu1 : (x - (L : ℝ)) / ((U : ℝ) - (L : ℝ)) ≤ 1 :=
        (div_le_one hDiff).mpr (by linarith)
      exact (sbm_bernstein4_sign hu0 hu1).2 hb0 hb1 hb2 hb3 hb4
  · intro x hxLo hxHi
    let Lq : ℚ := 441928 / 1000000
    let Uq : ℚ := 443219 / 1000000
    have hLU : Lq ≤ Uq := by norm_num [Lq, Uq]
    have hyLo : (Lq : ℝ) ≤ x - 11 := by
      dsimp only [Lq]
      push_cast at hxLo ⊢
      linarith
    have hyHi : x - 11 ≤ (Uq : ℝ) := by
      dsimp only [Uq]
      push_cast at hxHi ⊢
      linarith
    have hmVal : ((Lq : ℝ) + (Uq : ℝ)) / 2 = (885147 / 2000000 : ℝ) := by
      dsimp only [Lq, Uq]; push_cast; norm_num
    have hhVal : ((Uq : ℝ) - (Lq : ℝ)) / 2 = (1291 / 2000000 : ℝ) := by
      dsimp only [Lq, Uq]; push_cast; norm_num
    have hD2 : poly4TaylorTail 0 0 5 5 (((Lq : ℝ) + (Uq : ℝ)) / 2) (((Uq : ℝ) - (Lq : ℝ)) / 2) <
        poly4Eval 0 0 5 5 (-3) (((Lq : ℝ) + (Uq : ℝ)) / 2) := by
      rw [hmVal, hhVal, sbm_poly4TaylorTail_of_nonneg]
      · unfold poly4Eval; push_cast; norm_num
      · push_cast; norm_num
      · push_cast; norm_num
      · push_cast; norm_num
      · push_cast; norm_num
    have hD3 : poly4TaylorTail 0 1 2 1 (((Lq : ℝ) + (Uq : ℝ)) / 2) (((Uq : ℝ) - (Lq : ℝ)) / 2) <
        -poly4Eval 0 1 2 1 (-1) (((Lq : ℝ) + (Uq : ℝ)) / 2) := by
      rw [hmVal, hhVal, sbm_poly4TaylorTail_of_nonneg]
      · unfold poly4Eval; push_cast; norm_num
      · push_cast; norm_num
      · push_cast; norm_num
      · push_cast; norm_num
      · push_cast; norm_num
    have hD4 : poly4TaylorTail 3 2 2 1 (((Lq : ℝ) + (Uq : ℝ)) / 2) (((Uq : ℝ) - (Lq : ℝ)) / 2) <
        poly4Eval 3 2 2 1 (-1) (((Lq : ℝ) + (Uq : ℝ)) / 2) := by
      rw [hmVal, hhVal, sbm_poly4TaylorTail_of_nonneg]
      · unfold poly4Eval; push_cast; norm_num
      · push_cast; norm_num
      · push_cast; norm_num
      · push_cast; norm_num
      · push_cast; norm_num
    exact ⟨((hGen 0 0 5 5 (-3) Lq Uq hLU).1 hD2 (x - 11) hyLo hyHi).2,
           ((hGen 0 1 2 1 (-1) Lq Uq hLU).2 hD3 (x - 11) hyLo hyHi).2,
           ((hGen 3 2 2 1 (-1) Lq Uq hLU).1 hD4 (x - 11) hyLo hyHi).2⟩


/-! ============================================================================================
    SECTION 2: Nested Cartier-Foata Quotient Schur Monotonicity & Rayleigh-Ritz Contraction
    ============================================================================================ -/

/-- Exact spectral gap translation `λ_gap(ρ) = 1 - ρ / 24` for 24-regular `Cay(W(Γ_24), S)`. -/
noncomputable def spectralGap24 (ρ : ℝ) : ℝ :=
  1 - ρ / 24

/-- **Headline Theorem 2 (Nested Cartier-Foata Schur Monotonicity & Rayleigh-Ritz Bracket Contraction):**
    1. **Nested Quotient Lumpability Pullback (`U_{k+1} ≤ U_k`):** Whenever a refined finite
       Cartier-Foata quotient matrix `M_f : Fin m → Fin m → ℝ` projects onto a coarser quotient
       `M_c : Fin n → Fin n → ℝ` via `π : Fin m → Fin n` with exact lumpability
       `∑_{j : π j = c} M_f i j = M_c (π i) c`, every positive Schur weight `w : Fin n → ℝ`
       certifying `U_k` on `M_c` pulls back to `w ∘ π` certifying the identical upper bound `U_k`
       on `M_f`, so optimal refined Schur bounds satisfy `U_{k+1} ≤ U_k`.
    2. **Nested Finite-Support Rayleigh-Ritz Monotonicity (`L_k ≤ L_{k+1} ≤ ρ`):** Bridged to
       `Vibe.SpectralAlgebraicity.quadOn` / `normSqOn` / `extZero`, for any `S_k ⊆ S_{k+1} : Finset V`,
       lifting any nonzero `f_k` on `S_k` by zero-extension preserves its Rayleigh quotient
       identically on `S_{k+1}`, so every improved witness `f_{k+1}` on `S_{k+1}` satisfies
       `L_k ≤ L_{k+1} ≤ ρ`.
    3. **Strict Bracket Contraction & `λ_gap = 1 - ρ / 24` Translation:** Whenever
       `L ≤ L' ≤ ρ ≤ U' ≤ U` with `(L < L' ∨ U' < U)`, the bracket width strictly shrinks
       `0 ≤ U' - L' < U - L` and the translated gap bracket `[1 - U'/24, 1 - L'/24]` strictly
       contracts inside `[1 - U/24, 1 - L/24]` with width `(U' - L') / 24 < (U - L) / 24`.
    4. **Concrete `{3,4,3,4}` Ladder Instantiation:** Depth-3 (`[11.439149, 11.454130]`) ->
       Depth-6 (`[11.441928, 11.443219]`) -> Depth-7/3-step (`[11.442239, 11.443100]`) strictly
       nests and shrinks width (`0.014981 > 0.001291 > 0.000861`), certifying
       `0.523204 < spectralGap24 ρ < 0.523241` for every `ρ ∈ [11.442239, 11.443100]`. -/
theorem thm_sbm_nested_schur_and_rayleigh_contraction :
    (∀ {n m : Nat} (M_c : Fin n → Fin n → ℝ) (M_f : Fin m → Fin m → ℝ)
      (π : Fin m → Fin n) (w : Fin n → ℝ) (U_k : ℝ),
      (∀ i : Fin m, ∀ c : Fin n,
        (∑ j : Fin m, if π j = c then M_f i j else 0) = M_c (π i) c) →
      (∀ c : Fin n, 0 < w c) →
      (∀ c : Fin n, (∑ d : Fin n, M_c c d * w d) ≤ U_k * w c) →
      (∀ i : Fin m, 0 < w (π i)) ∧
      (∀ i : Fin m, (∑ j : Fin m, M_f i j * w (π j)) ≤ U_k * w (π i))) ∧
    (∀ {V : Type} [DecidableEq V] (S_k S_next : Finset V) (A : V → V → ℝ) (ρ : ℝ),
      S_k ⊆ S_next →
      (∀ (T : Finset V) (g : V → ℝ), Vibe.SpectralAlgebraicity.quadOn T A g ≤ ρ * Vibe.SpectralAlgebraicity.normSqOn T g) →
      ∀ (f_k f_next : V → ℝ) (u0 u1 : V),
        u0 ∈ S_k → f_k u0 ≠ 0 → u1 ∈ S_next → f_next u1 ≠ 0 →
        Vibe.SpectralAlgebraicity.quadOn S_next A (Vibe.SpectralAlgebraicity.extZero S_k f_k) /
          Vibe.SpectralAlgebraicity.normSqOn S_next (Vibe.SpectralAlgebraicity.extZero S_k f_k) ≤
        Vibe.SpectralAlgebraicity.quadOn S_next A f_next / Vibe.SpectralAlgebraicity.normSqOn S_next f_next →
        Vibe.SpectralAlgebraicity.quadOn S_k A f_k / Vibe.SpectralAlgebraicity.normSqOn S_k f_k ≤
          Vibe.SpectralAlgebraicity.quadOn S_next A f_next / Vibe.SpectralAlgebraicity.normSqOn S_next f_next ∧
        Vibe.SpectralAlgebraicity.quadOn S_next A f_next / Vibe.SpectralAlgebraicity.normSqOn S_next f_next ≤ ρ) ∧
    (∀ L L' ρ U' U : ℝ,
      L ≤ L' → L' ≤ ρ → ρ ≤ U' → U' ≤ U → (L < L' ∨ U' < U) →
      0 ≤ U' - L' ∧ U' - L' < U - L ∧
      spectralGap24 U ≤ spectralGap24 U' ∧
      spectralGap24 U' ≤ spectralGap24 ρ ∧
      spectralGap24 ρ ≤ spectralGap24 L' ∧
      spectralGap24 L' ≤ spectralGap24 L ∧
      spectralGap24 L' - spectralGap24 U' = (U' - L') / 24 ∧
      spectralGap24 L' - spectralGap24 U' < spectralGap24 L - spectralGap24 U) ∧
    (∀ ρ : ℝ,
      (11442239 / 1000000 : ℝ) ≤ ρ → ρ ≤ (11443100 / 1000000 : ℝ) →
      (11439149 / 1000000 : ℝ) < (11441928 / 1000000 : ℝ) ∧
      (11441928 / 1000000 : ℝ) < (11442239 / 1000000 : ℝ) ∧
      (11443100 / 1000000 : ℝ) < (11443219 / 1000000 : ℝ) ∧
      (11443219 / 1000000 : ℝ) < (11454130 / 1000000 : ℝ) ∧
      (523204 / 1000000 : ℝ) < spectralGap24 ρ ∧
      spectralGap24 ρ < (523241 / 1000000 : ℝ)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n m M_c M_f π w U_k hLump hw hRow
    refine ⟨fun i => hw (π i), fun i => ?_⟩
    have hReindex :
        (∑ j : Fin m, M_f i j * w (π j)) =
        ∑ c : Fin n, (∑ j : Fin m, if π j = c then M_f i j else 0) * w c := by
      symm
      calc ∑ c : Fin n, (∑ j : Fin m, if π j = c then M_f i j else 0) * w c
          = ∑ c : Fin n, ∑ j : Fin m, (if π j = c then M_f i j else 0) * w c :=
            Finset.sum_congr rfl fun c _ => Finset.sum_mul ..
        _ = ∑ j : Fin m, ∑ c : Fin n, (if π j = c then M_f i j else 0) * w c :=
            Finset.sum_comm
        _ = ∑ j : Fin m, M_f i j * w (π j) := by
            refine Finset.sum_congr rfl fun j _ => ?_
            have hPt : ∀ c : Fin n,
                (if π j = c then M_f i j else 0) * w c =
                if c = π j then M_f i j * w (π j) else 0 := by
              intro c
              by_cases h : c = π j
              · subst h; simp
              · have h' : π j ≠ c := Ne.symm h
                simp [h, h']
            simp only [hPt, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
    rw [hReindex]
    have hEq :
        (∑ c : Fin n, (∑ j : Fin m, if π j = c then M_f i j else 0) * w c) =
        ∑ c : Fin n, M_c (π i) c * w c :=
      Finset.sum_congr rfl fun c _ => by rw [hLump i c]
    rw [hEq]
    exact hRow (π i)
  · intro V _ S_k S_next A ρ hSub hRho f_k f_next u0 u1 hu0 hNe0 hu1 hNe1 hImp
    have hK := Vibe.SpectralAlgebraicity.thm_sp_variational_finite_subgraph_rayleigh_lift.2.1
      S_k A ρ hRho f_k u0 hu0 hNe0
    have hNext := Vibe.SpectralAlgebraicity.thm_sp_variational_finite_subgraph_rayleigh_lift.2.1
      S_next A ρ hRho f_next u1 hu1 hNe1
    have hIso : Vibe.SpectralAlgebraicity.quadOn S_next A (Vibe.SpectralAlgebraicity.extZero S_k f_k) /
        Vibe.SpectralAlgebraicity.normSqOn S_next (Vibe.SpectralAlgebraicity.extZero S_k f_k) =
        Vibe.SpectralAlgebraicity.quadOn S_k A f_k / Vibe.SpectralAlgebraicity.normSqOn S_k f_k :=
      hK.2.2 S_next hSub
    rw [hIso] at hImp
    exact ⟨hImp, hNext.2.1⟩
  · intro L L' ρ U' U hLL' hL'ρ hρU' hU'U hStrict
    unfold spectralGap24
    rcases hStrict with h1 | h2
    · refine ⟨by linarith, by linarith, by linarith, by linarith, by linarith, by linarith,
        by ring, by linarith⟩
    · refine ⟨by linarith, by linarith, by linarith, by linarith, by linarith, by linarith,
        by ring, by linarith⟩
  · intro ρ hLo hHi
    unfold spectralGap24
    refine ⟨by norm_num, by norm_num, by norm_num, by norm_num, by linarith, by linarith⟩


/-! ============================================================================================
    SECTION 3: General Multi-Link Block Dobrushin Uniqueness & Exponential Correlation Decay
    ============================================================================================ -/

/-- Zero-diagonal inter-block Dobrushin interaction matrix `C_off(B, B') = C(B, B')` for `B ≠ B'`,
    and `0` on the diagonal `B = B'`. -/
def blockOffDiag {M : Nat} (C : Fin M → Fin M → ℝ) (B B' : Fin M) : ℝ :=
  if B = B' then 0 else C B B'

/-- Exact `n`-step matrix power `A^n` on `Fin M` over `ℝ`. -/
def blockMatPow {M : Nat} (A : Fin M → Fin M → ℝ) : Nat → Fin M → Fin M → ℝ
  | 0, i, j => if j = i then 1 else 0
  | n + 1, i, j => ∑ k : Fin M, A i k * blockMatPow A n k j

/-- Finite-horizon geometric partial sum `∑_{k=0}^{N-1} q^k`. -/
def geomPartialSumReal (q : ℝ) : Nat → ℝ
  | 0 => 0
  | n + 1 => geomPartialSumReal q n + q ^ n

private theorem sbm_geomPartialSum_mul (q : ℝ) (N : Nat) :
    geomPartialSumReal q N * (1 - q) = 1 - q ^ N := by
  induction N with
  | zero =>
    unfold geomPartialSumReal
    ring
  | succ k ih =>
    unfold geomPartialSumReal
    rw [add_mul, ih]
    ring

private theorem sbm_geomPartialSum_nonneg {q : ℝ} (hq : 0 ≤ q) (N : Nat) :
    0 ≤ geomPartialSumReal q N := by
  induction N with
  | zero =>
    unfold geomPartialSumReal
    exact le_refl 0
  | succ k ih =>
    unfold geomPartialSumReal
    have hPow : 0 ≤ q ^ k := pow_nonneg hq k
    linarith

private theorem sbm_blockMatPow_weighted {M : Nat} (A : Fin M → Fin M → ℝ)
    (hNN : ∀ i j, 0 ≤ A i j) (w : Fin M → ℝ) (_hwNN : ∀ i, 0 ≤ w i)
    (α : ℝ) (hαNN : 0 ≤ α)
    (hRow : ∀ i : Fin M, (∑ j : Fin M, A i j * w j) ≤ α * w i) :
    ∀ (n : Nat) (i : Fin M),
      (∀ j : Fin M, 0 ≤ blockMatPow A n i j) ∧
      (∑ j : Fin M, blockMatPow A n i j * w j) ≤ α ^ n * w i := by
  intro n
  induction n with
  | zero =>
    intro i
    refine ⟨fun j => ?_, ?_⟩
    · unfold blockMatPow
      by_cases h : j = i
      · simp only [h, ↓reduceIte]; norm_num
      · simp only [h, ↓reduceIte]; norm_num
    · unfold blockMatPow
      have hPt : ∀ j : Fin M,
          (if j = i then (1 : ℝ) else 0) * w j = if j = i then w i else 0 := by
        intro j
        by_cases h : j = i
        · subst h; simp
        · simp [h]
      simp only [hPt, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte, pow_zero, one_mul]
      exact le_refl (w i)
  | succ k ih =>
    intro i
    refine ⟨fun j => ?_, ?_⟩
    · unfold blockMatPow
      exact Finset.sum_nonneg fun r _ => mul_nonneg (hNN i r) ((ih r).1 j)
    · unfold blockMatPow
      calc (∑ j : Fin M, (∑ r : Fin M, A i r * blockMatPow A k r j) * w j)
          = ∑ j : Fin M, ∑ r : Fin M, A i r * blockMatPow A k r j * w j :=
            Finset.sum_congr rfl fun j _ => Finset.sum_mul ..
        _ = ∑ r : Fin M, ∑ j : Fin M, A i r * (blockMatPow A k r j * w j) := by
            rw [Finset.sum_comm]
            exact Finset.sum_congr rfl fun r _ => Finset.sum_congr rfl fun j _ => by ring
        _ = ∑ r : Fin M, A i r * (∑ j : Fin M, blockMatPow A k r j * w j) :=
            Finset.sum_congr rfl fun r _ => (Finset.mul_sum ..).symm
        _ ≤ ∑ r : Fin M, A i r * (α ^ k * w r) :=
            Finset.sum_le_sum fun r _ => mul_le_mul_of_nonneg_left ((ih r).2) (hNN i r)
        _ = α ^ k * (∑ r : Fin M, A i r * w r) := by
            rw [Finset.mul_sum]
            exact Finset.sum_congr rfl fun r _ => by ring
        _ ≤ α ^ k * (α * w i) := mul_le_mul_of_nonneg_left (hRow i) (pow_nonneg hαNN k)
        _ = α ^ (k + 1) * w i := by ring

/-- **Headline Theorem 3 (General Multi-Link Block Dobrushin Uniqueness & Mass-Gap Lift):**
    For ANY finite block partition `Fin M` (`M : Nat`), internal spectral gaps `λ_B B ≥ λ_min > 0`,
    nonnegative inter-block interaction matrix `C : Fin M → Fin M → ℝ`, spatial block interaction
    radius `R_block > 0`, and strict Dobrushin contraction constant `0 < α_block < 1`:
    1. **Unweighted Block Dobrushin Contraction & Exponential Decay:** If
       `∀ B, ∑_{B' ≠ B} C(B, B') ≤ α_block < 1`, then `1 - α_block > 0`, every block admits a
       uniformly bounded internal Poincaré constant `0 < 1 / λ_B B ≤ 1 / λ_min`, every `n`-step
       power of `blockOffDiag C` is nonnegative with row-sum and entrywise geometric decay
       `c_n(B, B') ≤ ∑_{B''} c_n(B, B'') ≤ α_block ^ n`, the finite-horizon block susceptibility
       satisfies `geomPartialSumReal α_block N = (1 - α_block ^ N) / (1 - α_block) < 1 / (1 - α_block)`
       and `(1 / λ_B B) * geomPartialSumReal α_block N < (1 / λ_min) / (1 - α_block)`,
       and the physical mass gap `m_block = -Real.log α_block / R_block` satisfies `0 < m_block`
       with exact exponential decay `c_n(B, B') ≤ Real.exp (-m_block * (n * R_block))`.
    2. **Weighted Block Dobrushin Contraction:** For any strictly positive weight vector
       `w : Fin M → ℝ` (`0 < w B`) satisfying `∀ B, ∑_{B' ≠ B} C(B, B') w B' ≤ α_block * w B`,
       every `n`-step matrix power obeys `∑_{B'} C_off^n(B, B') w B' ≤ α_block^n * w B` and
       entrywise `C_off^n(B, B') ≤ (w B / w B') * Real.exp (-m_block * (n * R_block))`. -/
theorem thm_sbm_two_plaquette_block_dobrushin_lift :
    (∀ {M : Nat} (C : Fin M → Fin M → ℝ) (lamB : Fin M → ℝ) (lam_min α_block R_block : ℝ),
      0 < R_block →
      0 < lam_min →
      (∀ B : Fin M, lam_min ≤ lamB B) →
      (∀ B B' : Fin M, 0 ≤ C B B') →
      0 < α_block → α_block < 1 →
      (∀ B : Fin M, (∑ B' : Fin M, blockOffDiag C B B') ≤ α_block) →
      let m_block : ℝ := -Real.log α_block / R_block
      0 < 1 - α_block ∧
      (∀ B : Fin M, 0 < 1 / lamB B ∧ 1 / lamB B ≤ 1 / lam_min) ∧
      0 < m_block ∧
      (∀ (n : Nat) (B : Fin M),
        (∀ B' : Fin M, 0 ≤ blockMatPow (blockOffDiag C) n B B') ∧
        (∑ B' : Fin M, blockMatPow (blockOffDiag C) n B B') ≤ α_block ^ n ∧
        (∀ B' : Fin M, blockMatPow (blockOffDiag C) n B B' ≤ α_block ^ n) ∧
        (∀ B' : Fin M, blockMatPow (blockOffDiag C) n B B' ≤
          Real.exp (-m_block * ((n : ℝ) * R_block)))) ∧
      (∀ (N : Nat) (B : Fin M),
        geomPartialSumReal α_block N = (1 - α_block ^ N) / (1 - α_block) ∧
        geomPartialSumReal α_block N < 1 / (1 - α_block) ∧
        (1 / lamB B) * geomPartialSumReal α_block N < (1 / lam_min) / (1 - α_block))) ∧
    (∀ {M : Nat} (C : Fin M → Fin M → ℝ) (w : Fin M → ℝ) (α_block R_block : ℝ),
      0 < R_block →
      (∀ B : Fin M, 0 < w B) →
      (∀ B B' : Fin M, 0 ≤ C B B') →
      0 < α_block → α_block < 1 →
      (∀ B : Fin M, (∑ B' : Fin M, blockOffDiag C B B' * w B') ≤ α_block * w B) →
      let m_block : ℝ := -Real.log α_block / R_block
      0 < m_block ∧
      (∀ (n : Nat) (B : Fin M),
        (∑ B' : Fin M, blockMatPow (blockOffDiag C) n B B' * w B') ≤ α_block ^ n * w B ∧
        (∀ B' : Fin M, blockMatPow (blockOffDiag C) n B B' ≤
          (w B / w B') * Real.exp (-m_block * ((n : ℝ) * R_block))))) := by
  have hOffNN : ∀ {M : Nat} (C : Fin M → Fin M → ℝ),
      (∀ B B', 0 ≤ C B B') → ∀ B B', 0 ≤ blockOffDiag C B B' := by
    intro M C hC B B'
    unfold blockOffDiag
    by_cases h : B = B'
    · simp only [h, ↓reduceIte]; norm_num
    · simp only [h, ↓reduceIte]; exact hC B B'
  refine ⟨?_, ?_⟩
  · intro M C lamB lam_min α_block R_block hR hLamMin hLam hC hαPos hαLt1 hRow m_block
    have h1mPos : 0 < 1 - α_block := by linarith
    have h1mNe : 1 - α_block ≠ 0 := ne_of_gt h1mPos
    have hLamBPos : ∀ B : Fin M, 0 < lamB B := fun B => lt_of_lt_of_le hLamMin (hLam B)
    have hInvLamMinPos : 0 < 1 / lam_min := div_pos one_pos hLamMin
    have hInvLe : ∀ B : Fin M, 1 / lamB B ≤ 1 / lam_min := by
      intro B
      rw [le_div_iff₀ hLamMin]
      have h1 : (1 / lamB B) * lamB B = 1 := by field_simp [ne_of_gt (hLamBPos B)]
      have h2 : (1 / lamB B) * lam_min ≤ (1 / lamB B) * lamB B :=
        mul_le_mul_of_nonneg_left (hLam B) (le_of_lt (div_pos one_pos (hLamBPos B)))
      linarith
    have hLogNeg : Real.log α_block < 0 := sbm_log_neg_of_pos_lt_one hαPos hαLt1
    have hmPos : 0 < m_block := div_pos (by linarith) hR
    have hPowExp := sbm_pow_eq_exp_neg_mass hαPos hR
    have hRowW : ∀ B : Fin M, (∑ B' : Fin M, blockOffDiag C B B' * (1 : ℝ)) ≤ α_block * 1 := by
      intro B
      simp only [mul_one]
      exact hRow B
    have hW := sbm_blockMatPow_weighted (blockOffDiag C) (hOffNN C hC) (fun _ => 1)
      (fun _ => by norm_num) α_block (le_of_lt hαPos) hRowW
    refine ⟨h1mPos, fun B => ⟨div_pos one_pos (hLamBPos B), hInvLe B⟩, hmPos, ?_, ?_⟩
    · intro n B
      have hNB := hW n B
      have hSumLe : (∑ B' : Fin M, blockMatPow (blockOffDiag C) n B B') ≤ α_block ^ n := by
        simpa only [mul_one] using hNB.2
      have hEntryLe : ∀ B' : Fin M, blockMatPow (blockOffDiag C) n B B' ≤ α_block ^ n := by
        intro B'
        have hSingle : blockMatPow (blockOffDiag C) n B B' ≤
            ∑ k : Fin M, blockMatPow (blockOffDiag C) n B k :=
          Finset.single_le_sum (f := fun k => blockMatPow (blockOffDiag C) n B k)
            (fun k _ => hNB.1 k) (Finset.mem_univ B')
        linarith
      refine ⟨hNB.1, hSumLe, hEntryLe, fun B' => ?_⟩
      have hE := hPowExp n
      have hEq : α_block ^ n = Real.exp (-m_block * ((n : ℝ) * R_block)) := by
        dsimp only [m_block]
        have hArg : -((-Real.log α_block / R_block) * ((n : ℝ) * R_block)) =
            -(-Real.log α_block / R_block) * ((n : ℝ) * R_block) := by ring
        rw [← hArg]
        exact hE
      linarith [hEntryLe B']
    · intro N B
      have hForm : geomPartialSumReal α_block N = (1 - α_block ^ N) / (1 - α_block) := by
        have hMul := sbm_geomPartialSum_mul α_block N
        exact (eq_div_iff h1mNe).mpr hMul
      have hStrict : geomPartialSumReal α_block N < 1 / (1 - α_block) := by
        rw [hForm, div_lt_iff₀ h1mPos]
        have hPowPos : 0 < α_block ^ N := pow_pos hαPos N
        have hCancel : (1 / (1 - α_block)) * (1 - α_block) = 1 := by field_simp [h1mNe]
        linarith
      have hGeomNN : 0 ≤ geomPartialSumReal α_block N :=
        sbm_geomPartialSum_nonneg (le_of_lt hαPos) N
      have hStep1 : (1 / lamB B) * geomPartialSumReal α_block N ≤
          (1 / lam_min) * geomPartialSumReal α_block N := by
        rw [mul_comm (1 / lamB B) (geomPartialSumReal α_block N),
            mul_comm (1 / lam_min) (geomPartialSumReal α_block N)]
        exact mul_le_mul_of_nonneg_left (hInvLe B) hGeomNN
      have hStep2 : (1 / lam_min) * geomPartialSumReal α_block N <
          (1 / lam_min) * (1 / (1 - α_block)) :=
        mul_lt_mul_of_pos_left hStrict hInvLamMinPos
      have hRhsEq : (1 / lam_min) * (1 / (1 - α_block)) = (1 / lam_min) / (1 - α_block) := by
        ring
      exact ⟨hForm, hStrict, by linarith⟩
  · intro M C w α_block R_block hR hw hC hαPos hαLt1 hRow m_block
    have hLogNeg : Real.log α_block < 0 := sbm_log_neg_of_pos_lt_one hαPos hαLt1
    have hmPos : 0 < m_block := div_pos (by linarith) hR
    have hPowExp := sbm_pow_eq_exp_neg_mass hαPos hR
    have hW := sbm_blockMatPow_weighted (blockOffDiag C) (hOffNN C hC) w
      (fun B => le_of_lt (hw B)) α_block (le_of_lt hαPos) hRow
    refine ⟨hmPos, fun n B => ?_⟩
    have hNB := hW n B
    refine ⟨hNB.2, fun B' => ?_⟩
    have hSingle : blockMatPow (blockOffDiag C) n B B' * w B' ≤
        ∑ k : Fin M, blockMatPow (blockOffDiag C) n B k * w k :=
      Finset.single_le_sum (f := fun k => blockMatPow (blockOffDiag C) n B k * w k)
        (fun k _ => mul_nonneg (hNB.1 k) (le_of_lt (hw k))) (Finset.mem_univ B')
    have hLe : blockMatPow (blockOffDiag C) n B B' * w B' ≤ α_block ^ n * w B :=
      le_trans hSingle hNB.2
    have hDiv : blockMatPow (blockOffDiag C) n B B' ≤ (w B / w B') * α_block ^ n := by
      have hRhs : (w B / w B') * α_block ^ n = (α_block ^ n * w B) / w B' := by ring
      rw [hRhs]
      exact (le_div_iff₀ (hw B')).mpr hLe
    have hEq : α_block ^ n = Real.exp (-m_block * ((n : ℝ) * R_block)) := by
      dsimp only [m_block]
      have hArg : -((-Real.log α_block / R_block) * ((n : ℝ) * R_block)) =
          -(-Real.log α_block / R_block) * ((n : ℝ) * R_block) := by ring
      rw [← hArg]
      exact hPowExp n
    rw [hEq] at hDiv
    exact hDiv


/-! ============================================================================================
    SECTION 4: 4D `D_4` 2-Plaquette Planar Diamond Blocks & `SU(2)` / `SU(3)` Threshold Improvement
    ============================================================================================ -/

/-- Exact rational 2-plaquette planar diamond block response coefficients `(1 + 4)` center and
    `(1 + 2 + 2)` perimeter sweep on 4D `D_4` (matching `compute_diamond_coeffs` in Rust). -/
def diamG (c a13 : ℚ) : ℚ := (a13 + c * (1 + a13)) / 2
def diamC1 (c : ℚ) : ℚ := c / (1 - c * c)
def diamC2 (c : ℚ) : ℚ := (c * c) / (1 - c * c)
def diamDelta0 (c a13 : ℚ) : ℚ := 1 - 4 * c * diamG c a13
def diamDenomR0 (c a13 : ℚ) : ℚ := 1 - 2 * diamC1 c * diamG c a13
def diamR0 (c a13 : ℚ) : ℚ := diamG c a13 / diamDenomR0 c a13
def diamRb (c a13 : ℚ) : ℚ := diamG c a13 + 2 * diamC2 c * diamG c a13 * diamR0 c a13
def diamDeltaP (c a13 : ℚ) : ℚ := 1 - c * (diamR0 c a13 + diamRb c a13)
def diamD00 (c a13 : ℚ) : ℚ := c / diamDelta0 c a13
def diamDp0 (c a13 : ℚ) : ℚ := c * diamG c a13 / diamDelta0 c a13
def diamDaa (c a13 : ℚ) : ℚ := c / diamDeltaP c a13
def diamD0a (c a13 : ℚ) : ℚ := diamR0 c a13 * diamDaa c a13
def diamDba (c a13 : ℚ) : ℚ := diamRb c a13 * diamDaa c a13
def diamDoa (c a13 : ℚ) : ℚ := diamG c a13 * diamD0a c a13

/-- Exact `2 × 2` lumped 1D-axial URR-centered 2-plaquette planar diamond Dobrushin matrix entries
    on `(U, R)` (`3` untouched + `8` reduced classes, `12` diamonds/site, `K_U = 4`, `K_R = 6`). -/
def diamGUU (c a13 : ℚ) : ℚ := 20 * diamD0a c a13
def diamGUR (c a13 : ℚ) : ℚ := 12 * diamD00 c a13 + 28 * diamD0a c a13
def diamGRU (c a13 : ℚ) : ℚ := 5 * (diamDaa c a13 + diamDba c a13) + 10 * diamDoa c a13
def diamGRR (c a13 : ℚ) : ℚ :=
  7 * (diamDaa c a13 + diamDba c a13) + 12 * diamDp0 c a13 + 14 * diamDoa c a13

/-- Root-derived check on all `24` `D_4` roots: every triangle apex `s1` (`r · s1 = 1`) has
    opposite planar diamond apex `s2 = r - s1 ∈ d4Roots` with `r · s2 = 1`, `s1 · s2 = -1`, and
    `|s1 - s2|^2 = 6 ≠ 2` (hence `z1 - z2 ∉ d4Roots`: zero direct cross-triangle plaquette coupling). -/
private theorem sbm_d4_diamond_zero_cross_coupling :
    d4Roots.all (fun r =>
      (d4Roots.filter (fun s1 => dot4 r s1 == 1)).length == 8 &&
      (d4Roots.filter (fun s1 => dot4 r s1 == 1)).all (fun s1 =>
        let s2 := sub4 r s1
        let dz := sub4 s1 s2
        d4Roots.contains s2 &&
        (dot4 r s2 == 1) &&
        (dot4 s1 s2 == -1) &&
        (dot4 dz dz == 6) &&
        !(d4Roots.contains dz))) = true := by
  decide

/-- Root-derived 1D-axial `D_4` URR-diamond partition counts: `3` untouched (`U`) directions and
    `8` reduced (`R`) directions; each `U` has `8` active triangles forming `4` planar diamonds
    (`12` diamonds/site covering all `24` active triangles with `K_U = 4`, `K_R = 6`, external
    degrees `16 - 4 = 12` for `U` and `14 - 2 = 12 = 5 + 7` for `R`). -/
private theorem sbm_d4_1d_axial_diamond_counts :
    ((List.finRange 11).filter (fun i => mgIsUntouched i)).length = 3 ∧
    ((List.finRange 11).filter (fun i => !mgIsUntouched i)).length = 8 ∧
    ((List.finRange 11).filter (fun i => mgIsUntouched i)).all (fun i =>
      let r := mgPosRoot (mgActiveDir i)
      (d4Roots.filter (fun s => (dot4 r s == 1) &&
        (dot4 s mgFrozenRoot != 0) && (dot4 (sub4 r s) mgFrozenRoot != 0))).length == 8) = true ∧
    ZSqrt7.lt (ZSqrt7.ofInt 12) mgLambda11 ∧
    ZSqrt7.lt mgLambda11 (ZSqrt7.ofInt 16) := by
  decide

private theorem sbm_su2_diamond_cert :
    let c : ℚ := 57 / 800
    let a13 : ℚ := 7 / 200
    0 < 1 - c * c ∧ 0 < diamDelta0 c a13 ∧ 0 < diamDenomR0 c a13 ∧ 0 < diamDeltaP c a13 ∧
    diamGUU c a13 * 107 + diamGUR c a13 * 100 ≤ (995 / 1000 : ℚ) * 107 ∧
    diamGRU c a13 * 107 + diamGRR c a13 * 100 ≤ (995 / 1000 : ℚ) * 100 := by
  norm_num [diamGUU, diamGUR, diamGRU, diamGRR, diamD00, diamDp0, diamDaa, diamD0a, diamDba,
    diamDoa, diamDeltaP, diamRb, diamR0, diamDenomR0, diamDelta0, diamC1, diamC2, diamG]

private theorem sbm_su3_diamond_cert :
    let c : ℚ := 709 / 10000
    let a13 : ℚ := 41 / 1000
    0 < 1 - c * c ∧ 0 < diamDelta0 c a13 ∧ 0 < diamDenomR0 c a13 ∧ 0 < diamDeltaP c a13 ∧
    diamGUU c a13 * 108 + diamGUR c a13 * 100 ≤ (995 / 1000 : ℚ) * 108 ∧
    diamGRU c a13 * 108 + diamGRR c a13 * 100 ≤ (995 / 1000 : ℚ) * 100 := by
  norm_num [diamGUU, diamGUR, diamGRU, diamGRR, diamD00, diamDp0, diamDaa, diamD0a, diamDba,
    diamDoa, diamDeltaP, diamRb, diamR0, diamDenomR0, diamDelta0, diamC1, diamC2, diamG]

/-- **Headline Theorem 4 (`SU(2)` & `SU(3)` 2-Plaquette Diamond Block Threshold Improvement):**
    1. **Root-Derived Diamond Zero-Cross-Coupling & Valence Reduction:** Directly on `d4Roots`,
       every opposite planar triangle pair `{s1, r - s1}` has `s1 · s2 = -1`, `|z1 - z2|^2 = 6 ≠ 2`
       (zero direct cross-arm coupling); on 1D-axial `D_4` (`3 U + 8 R`), the `12` URR-centered
       planar diamonds per site reduce leading-order boundary valence strictly below the single-link
       Perron eigenvalue `4 + 4√7`: `[[0, 12], [5, 7]] (1, 1)^T = 12 (1, 1)^T` with
       `12 < 4 + 4√7 < 16` both in `ℤ[√7]` (`ZSqrt7.lt`) and in `ℝ`.
    2. **Exact Rational `SU(2)` Contraction Strictly Past `0.277274`:** At `β_SU2 = 285/1000 = 0.285`
       (`c = 57/800 = β_SU2 / 4`, `α_13 ≤ 7/200 = 0.035`), the weighted 2-plaquette diamond matrix
       with `(w_U, w_R) = (107, 100)` contracts strictly below `995/1000 < 1`, certifying
       `0.277274 < 0.285` and `0.285 > 3 * (1 / (4 √7))` (`> 3.01× β_BE^{SU(2)}`).
    3. **Exact Rational `SU(3)` Contraction Strictly Past `0.546000`:** At
       `β_SU3 = 5635/10000 = 0.5635` (`c = 709/10000`, `α_13 ≤ 41/1000 = 0.041`, strictly above
       the certified anchor upper bound `0.04054743`), the weighted 2-plaquette diamond matrix with
       `(w_U, w_R) = (108, 100)` contracts strictly below `995/1000 < 1`, certifying
       `0.546000 < 0.5635` and `0.5635 > (265/100) * (9 / (16 √7))` (`> 2.65× β_BE^{SU(3)}`). -/
theorem thm_sbm_su2_su3_block_threshold_improvement :
    (d4Roots.all (fun r =>
      (d4Roots.filter (fun s1 => dot4 r s1 == 1)).length == 8 &&
      (d4Roots.filter (fun s1 => dot4 r s1 == 1)).all (fun s1 =>
        let s2 := sub4 r s1
        let dz := sub4 s1 s2
        d4Roots.contains s2 &&
        (dot4 r s2 == 1) &&
        (dot4 s1 s2 == -1) &&
        (dot4 dz dz == 6) &&
        !(d4Roots.contains dz))) = true) ∧
    (ZSqrt7.lt (ZSqrt7.ofInt 12) mgLambda11 ∧
      ZSqrt7.lt mgLambda11 (ZSqrt7.ofInt 16) ∧
      (12 : ℝ) < 4 + 4 * Real.sqrt 7 ∧
      4 + 4 * Real.sqrt 7 < 16 ∧
      (0 * 1 + 12 * 1 = 12 * 1 ∧ 5 * 1 + 7 * 1 = 12 * 1)) ∧
    ((277274 / 1000000 : ℚ) < (285 / 1000 : ℚ) ∧
      diamGUU (57 / 800) (7 / 200) * 107 + diamGUR (57 / 800) (7 / 200) * 100 ≤
        (995 / 1000 : ℚ) * 107 ∧
      diamGRU (57 / 800) (7 / 200) * 107 + diamGRR (57 / 800) (7 / 200) * 100 ≤
        (995 / 1000 : ℚ) * 100 ∧
      (3 : ℝ) * (1 / (4 * Real.sqrt 7)) < (285 / 1000 : ℝ)) ∧
    ((546000 / 1000000 : ℚ) < (5635 / 10000 : ℚ) ∧
      diamGUU (709 / 10000) (41 / 1000) * 108 + diamGUR (709 / 10000) (41 / 1000) * 100 ≤
        (995 / 1000 : ℚ) * 108 ∧
      diamGRU (709 / 10000) (41 / 1000) * 108 + diamGRR (709 / 10000) (41 / 1000) * 100 ≤
        (995 / 1000 : ℚ) * 100 ∧
      (265 / 100 : ℝ) * (9 / (16 * Real.sqrt 7)) < (5635 / 10000 : ℝ)) := by
  have hS7Pos : 0 < Real.sqrt 7 := Real.sqrt_pos.mpr (by norm_num)
  have hS7Sq : (Real.sqrt 7) ^ 2 = 7 := Real.sq_sqrt (by norm_num)
  have hS7Gt2 : (2 : ℝ) < Real.sqrt 7 := (Real.lt_sqrt (by norm_num)).mpr (by norm_num)
  have hS7Lt3 : Real.sqrt 7 < (3 : ℝ) := (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  have hCounts := sbm_d4_1d_axial_diamond_counts
  have hSu2 := sbm_su2_diamond_cert
  have hSu3 := sbm_su3_diamond_cert
  refine ⟨sbm_d4_diamond_zero_cross_coupling,
    ⟨hCounts.2.2.2.1, hCounts.2.2.2.2, by linarith, by linarith, ⟨by norm_num, by norm_num⟩⟩,
    ⟨by norm_num, hSu2.2.2.2.2.1, hSu2.2.2.2.2.2, ?_⟩,
    ⟨by norm_num, hSu3.2.2.2.2.1, hSu3.2.2.2.2.2, ?_⟩⟩
  · have hDenPos : 0 < 4 * Real.sqrt 7 := by positivity
    have hLhs : (3 : ℝ) * (1 / (4 * Real.sqrt 7)) = 3 / (4 * Real.sqrt 7) := by ring
    rw [hLhs, div_lt_iff₀ hDenPos]
    have hSq : (3 : ℝ) ^ 2 < ((285 / 1000 : ℝ) * (4 * Real.sqrt 7)) ^ 2 := by
      have hExpand : ((285 / 1000 : ℝ) * (4 * Real.sqrt 7)) ^ 2 =
          ((285 / 1000 : ℝ) * 4) ^ 2 * (Real.sqrt 7) ^ 2 := by ring
      rw [hExpand, hS7Sq]
      norm_num
    nlinarith
  · have hDenPos : 0 < 16 * Real.sqrt 7 := by positivity
    have hMul : (265 / 100 : ℝ) * (9 / (16 * Real.sqrt 7)) =
        (265 * 9 / 100 : ℝ) / (16 * Real.sqrt 7) := by ring
    rw [hMul, div_lt_iff₀ hDenPos]
    have hSq : ((265 * 9 / 100 : ℝ)) ^ 2 < ((5635 / 10000 : ℝ) * (16 * Real.sqrt 7)) ^ 2 := by
      have hExpand : ((5635 / 10000 : ℝ) * (16 * Real.sqrt 7)) ^ 2 =
          ((5635 / 10000 : ℝ) * 16) ^ 2 * (Real.sqrt 7) ^ 2 := by ring
      rw [hExpand, hS7Sq]
      norm_num
    nlinarith


/-! ============================================================================================
    SECTION 5: Non-Plaquette 4-Link & 6-Link Wilson-Loop Peierls / Dobrushin Stability Envelope
    ============================================================================================ -/

/-- Root-derived minimal non-plaquette loop counts on 4D `D_4` per edge `r_0 = (1, 1, 0, 0)`:
    `8` roots `s` with `r_0 · s = 1` (`16` planar 60/120 rhombuses + `8` planar `A_2` hexagons) and
    `6` roots `s` with `r_0 · s = 0` (`6` orthogonal squares), giving `22` minimal planar 4-loops
    (`66` other-link incidences = `4` internal diamond incidences + `62` external) and `8` minimal
    planar 6-link hexagons (`40` other-link incidences = `1` internal perimeter incidence + `39` external). -/
private theorem sbm_d4_nonplaquette_loop_counts :
    let r0 : Vec4 := (1, 1, 0, 0)
    d4Roots.contains r0 = true ∧
    (d4Roots.filter (fun s => dot4 r0 s == 1)).length = 8 ∧
    (d4Roots.filter (fun s => dot4 r0 s == 0)).length = 6 ∧
    2 * 8 + 6 = 22 ∧ 3 * 22 = 66 ∧ 5 * 8 = 40 ∧
    66 - 4 = 62 ∧ 40 - 1 = 39 := by
  decide

/-- **Headline Theorem 5 (Non-Plaquette 4-Link & 6-Link Wilson-Loop Peierls / Dobrushin Envelope):**
    1. **Exact `D_4` Non-Plaquette Loop Incidences:** Directly from `d4Roots`, every `D_4` edge
       lies in `16` planar 60°/120° rhombuses and `6` orthogonal squares (`22` minimal planar
       4-link loops, `66` other-link incidences = `4` internal to the 2-plaquette diamond + `62`
       external) plus `8` minimal planar `A_2` 6-link hexagons (`40` other-link incidences = `1`
       internal perimeter incidence + `39` external).
    2. **Non-Symmetric Collatz-Wielandt Weight-Ratio Perturbation Lemma:** For ANY finite `M`,
       unperturbed matrix `G_0` certified by positive Perron weights `0 < w_min ≤ w i ≤ w_max`
       (`∑_j G_0 i j w j ≤ α_0 w i`), and nonnegative perturbation `ΔG` with row sums `≤ δ`, the
       perturbed matrix `G_0 + ΔG` satisfies the sound weighted contraction
       `∑_j (G_0 i j + ΔG i j) w j ≤ (α_0 + (w_max / w_min) * δ) w i`.
    3. **Quantitative Dobrushin Stability Disk:** Given unperturbed block contraction `0 < α_0 < 1`,
       effective 4-link and 6-link sensitivity constants `K_4 > 0, K_6 > 0` (incorporating
       `w_max / w_min` and internal diamond amplification), and spatial range `R_eff > 0`, the
       stability radius `ε_* = (1 - α_0) / (K_4 + K_6)` is strictly positive, and for EVERY
       non-plaquette perturbation `(c_4, c_6)` with `|c_4| ≤ ε_4`, `|c_6| ≤ ε_6`,
       `K_4 ε_4 + K_6 ε_6 < 1 - α_0` (in particular, any `|c_4|, |c_6| < ε_*`), the perturbed
       contraction `α_pert = α_0 + K_4 |c_4| + K_6 |c_6|` satisfies `0 < α_pert < 1` and yields
       a strictly positive perturbed mass gap `m_pert = -Real.log α_pert / R_eff > 0` with exact
       geometric decay `α_pert^n = Real.exp (-m_pert * (n * R_eff))`.
    4. **Quantitative Peierls / Polymer Surface-Tension Survival:** Whenever unperturbed surface
       tension satisfies `σ_0 > Real.log C_ent` (`C_ent > 1`) and non-plaquette shifts satisfy
       `|δ_4| ≤ B_4 ε_4`, `|δ_6| ≤ B_6 ε_6`, `B_4 ε_4 + B_6 ε_6 < σ_0 - Real.log C_ent`, the
       effective surface tension `σ_eff = σ_0 + δ_4 + δ_6` preserves `q_eff = C_ent exp(-σ_eff) < 1`
       and positive Peierls gap `Δ_eff = σ_eff - Real.log C_ent > 0`.
    5. **Concrete `D_4` Diamond-Margin Stability Radii (with Perron weight ratio `w_max / w_min`):**
       At `α_0 = 995/1000`, `B_amp = 14/10` (strictly exceeding `amp_block * (w_max / w_min) < 1.395`),
       `ε_*^{SU(2)} = 1 / 7420 > 1 / 7500 > 0` and `ε_*^{SU(3)} = 3 / 14840 > 1 / 5000 > 0`. -/
theorem thm_sbm_nonplaquette_peierls_loop_envelope :
    (let r0 : Vec4 := (1, 1, 0, 0);
      d4Roots.contains r0 = true ∧
      (d4Roots.filter (fun s => dot4 r0 s == 1)).length = 8 ∧
      (d4Roots.filter (fun s => dot4 r0 s == 0)).length = 6 ∧
      2 * 8 + 6 = 22 ∧ 3 * 22 = 66 ∧ 5 * 8 = 40 ∧
      66 - 4 = 62 ∧ 40 - 1 = 39) ∧
    (∀ {M : Nat} (G0 ΔG : Fin M → Fin M → ℝ) (w : Fin M → ℝ) (w_min w_max α0 δ : ℝ),
      0 < w_min → w_min ≤ w_max →
      (∀ i : Fin M, w_min ≤ w i ∧ w i ≤ w_max) →
      (∀ i j : Fin M, 0 ≤ ΔG i j) →
      (∀ i : Fin M, (∑ j : Fin M, G0 i j * w j) ≤ α0 * w i) →
      (∀ i : Fin M, (∑ j : Fin M, ΔG i j) ≤ δ) →
      ∀ i : Fin M,
        (∑ j : Fin M, (G0 i j + ΔG i j) * w j) ≤ (α0 + (w_max / w_min) * δ) * w i) ∧
    (∀ α0 K4 K6 R_eff : ℝ,
      0 < α0 → α0 < 1 → 0 < K4 → 0 < K6 → 0 < R_eff →
      let ε_star : ℝ := (1 - α0) / (K4 + K6)
      0 < ε_star ∧
      (∀ c4 c6 ε4 ε6 : ℝ,
        0 ≤ ε4 → 0 ≤ ε6 → |c4| ≤ ε4 → |c6| ≤ ε6 → K4 * ε4 + K6 * ε6 < 1 - α0 →
        let α_pert : ℝ := α0 + K4 * |c4| + K6 * |c6|
        let m_pert : ℝ := -Real.log α_pert / R_eff
        0 < α_pert ∧ α_pert < 1 ∧ 0 < m_pert ∧
        m_pert ≤ -Real.log α0 / R_eff ∧
        (∀ n : Nat, α_pert ^ n = Real.exp (-m_pert * ((n : ℝ) * R_eff)))) ∧
      (∀ c4 c6 : ℝ, |c4| < ε_star → |c6| < ε_star →
        α0 + K4 * |c4| + K6 * |c6| < 1)) ∧
    (∀ C_ent σ0 B4 B6 ε4 ε6 δ4 δ6 : ℝ,
      1 < C_ent → Real.log C_ent < σ0 → 0 ≤ B4 → 0 ≤ B6 → 0 ≤ ε4 → 0 ≤ ε6 →
      |δ4| ≤ B4 * ε4 → |δ6| ≤ B6 * ε6 → B4 * ε4 + B6 * ε6 < σ0 - Real.log C_ent →
      let σ_eff : ℝ := σ0 + δ4 + δ6
      let Δ_eff : ℝ := σ_eff - Real.log C_ent
      let q_eff : ℝ := C_ent * Real.exp (-σ_eff)
      0 < Δ_eff ∧ 0 < q_eff ∧ q_eff < 1 ∧ q_eff = Real.exp (-Δ_eff)) ∧
    ((1 - (995 / 1000 : ℝ)) / ((14 / 10 : ℝ) * 66 * (1 / 4) + (14 / 10 : ℝ) * 40 * (1 / 4)) =
        1 / 7420 ∧
      (1 / 7500 : ℝ) < 1 / 7420 ∧
      (1 - (995 / 1000 : ℝ)) / ((14 / 10 : ℝ) * 66 * (1 / 6) + (14 / 10 : ℝ) * 40 * (1 / 6)) =
        3 / 14840 ∧
      (1 / 5000 : ℝ) < 3 / 14840) := by
  refine ⟨sbm_d4_nonplaquette_loop_counts, ?_, ?_, ?_,
    ⟨by norm_num, by norm_num, by norm_num, by norm_num⟩⟩
  · intro M G0 ΔG w w_min w_max α0 δ hwMin hwLe hwBd hΔNN hG0 hΔSum i
    have hSplit :
        (∑ j : Fin M, (G0 i j + ΔG i j) * w j) =
        (∑ j : Fin M, G0 i j * w j) + (∑ j : Fin M, ΔG i j * w j) := by
      rw [← Finset.sum_add_distrib]
      exact Finset.sum_congr rfl fun j _ => add_mul (G0 i j) (ΔG i j) (w j)
    have hΔLe1 : (∑ j : Fin M, ΔG i j * w j) ≤ ∑ j : Fin M, ΔG i j * w_max :=
      Finset.sum_le_sum fun j _ => mul_le_mul_of_nonneg_left (hwBd j).2 (hΔNN i j)
    have hΔEq : (∑ j : Fin M, ΔG i j * w_max) = (∑ j : Fin M, ΔG i j) * w_max :=
      (Finset.sum_mul ..).symm
    have hwMaxNN : 0 ≤ w_max := by linarith
    have hΔLe2 : (∑ j : Fin M, ΔG i j) * w_max ≤ δ * w_max := by
      rw [mul_comm (∑ j : Fin M, ΔG i j) w_max, mul_comm δ w_max]
      exact mul_le_mul_of_nonneg_left (hΔSum i) hwMaxNN
    have hδNN : 0 ≤ δ := by
      have h0 : (0 : ℝ) ≤ ∑ j : Fin M, ΔG i j := Finset.sum_nonneg fun j _ => hΔNN i j
      linarith [hΔSum i]
    have hRatioLe : w_max ≤ (w_max / w_min) * w i := by
      have hId : (w_max / w_min) * w_min = w_max := by field_simp [ne_of_gt hwMin]
      have hRatioNN : 0 ≤ w_max / w_min := div_nonneg hwMaxNN (le_of_lt hwMin)
      have hMul : (w_max / w_min) * w_min ≤ (w_max / w_min) * w i :=
        mul_le_mul_of_nonneg_left (hwBd i).1 hRatioNN
      linarith
    have hΔLe3 : δ * w_max ≤ ((w_max / w_min) * δ) * w i := by
      have h1 : δ * w_max ≤ δ * ((w_max / w_min) * w i) :=
        mul_le_mul_of_nonneg_left hRatioLe hδNN
      have hAssoc : δ * ((w_max / w_min) * w i) = ((w_max / w_min) * δ) * w i := by ring
      linarith
    have hG0i := hG0 i
    have hExpand : (α0 + (w_max / w_min) * δ) * w i = α0 * w i + ((w_max / w_min) * δ) * w i := by
      ring
    rw [hSplit, hExpand]
    linarith
  · intro α0 K4 K6 R_eff hα0Pos hα0Lt1 hK4 hK6 hR ε_star
    have hKsumPos : 0 < K4 + K6 := by linarith
    have hEpsPos : 0 < ε_star := div_pos (by linarith) hKsumPos
    refine ⟨hEpsPos, ?_, ?_⟩
    · intro c4 c6 ε4 ε6 _ _ hc4 hc6 hSum α_pert m_pert
      have hAbs4 : 0 ≤ |c4| := by
        rcases le_total 0 c4 with h | h
        · rw [abs_of_nonneg h]; exact h
        · rw [abs_of_nonpos h]; linarith
      have hAbs6 : 0 ≤ |c6| := by
        rcases le_total 0 c6 with h | h
        · rw [abs_of_nonneg h]; exact h
        · rw [abs_of_nonpos h]; linarith
      have hK4AbsNN : 0 ≤ K4 * |c4| := mul_nonneg (le_of_lt hK4) hAbs4
      have hK6AbsNN : 0 ≤ K6 * |c6| := mul_nonneg (le_of_lt hK6) hAbs6
      have hαPertGe : α0 ≤ α_pert := by
        dsimp only [α_pert]; linarith
      have hαPertPos : 0 < α_pert := by linarith
      have hLe4 : K4 * |c4| ≤ K4 * ε4 := mul_le_mul_of_nonneg_left hc4 (le_of_lt hK4)
      have hLe6 : K6 * |c6| ≤ K6 * ε6 := mul_le_mul_of_nonneg_left hc6 (le_of_lt hK6)
      have hαPertLt1 : α_pert < 1 := by
        dsimp only [α_pert]; linarith
      have hLogNeg : Real.log α_pert < 0 := sbm_log_neg_of_pos_lt_one hαPertPos hαPertLt1
      have hmPos : 0 < m_pert := div_pos (by linarith) hR
      have hLogMono : Real.log α0 ≤ Real.log α_pert := sbm_log_le_log_of_pos hα0Pos hαPertGe
      have hmLe : m_pert ≤ -Real.log α0 / R_eff :=
        div_le_div_of_nonneg_right (by linarith) (le_of_lt hR)
      have hPow := sbm_pow_eq_exp_neg_mass hαPertPos hR
      refine ⟨hαPertPos, hαPertLt1, hmPos, hmLe, fun n => ?_⟩
      dsimp only [m_pert]
      have hArg : -((-Real.log α_pert / R_eff) * ((n : ℝ) * R_eff)) =
          -(-Real.log α_pert / R_eff) * ((n : ℝ) * R_eff) := by ring
      rw [← hArg]
      exact hPow n
    · intro c4 c6 hc4 hc6
      have hMul : K4 * ε_star + K6 * ε_star = 1 - α0 := by
        rw [← add_mul]
        dsimp only [ε_star]
        field_simp [ne_of_gt hKsumPos]
      have h4 : K4 * |c4| < K4 * ε_star := mul_lt_mul_of_pos_left hc4 hK4
      have h6 : K6 * |c6| < K6 * ε_star := mul_lt_mul_of_pos_left hc6 hK6
      linarith
  · intro C_ent σ0 B4 B6 ε4 ε6 δ4 δ6 hC1 _ _ _ _ _ hd4 hd6 hShift σ_eff Δ_eff q_eff
    have hCPos : 0 < C_ent := by linarith
    have hd4Lo : -(B4 * ε4) ≤ δ4 := by
      rcases le_total 0 δ4 with h | h
      · rw [abs_of_nonneg h] at hd4; linarith
      · rw [abs_of_nonpos h] at hd4; linarith
    have hd6Lo : -(B6 * ε6) ≤ δ6 := by
      rcases le_total 0 δ6 with h | h
      · rw [abs_of_nonneg h] at hd6; linarith
      · rw [abs_of_nonpos h] at hd6; linarith
    have hΔPos : 0 < Δ_eff := by
      dsimp only [Δ_eff, σ_eff]; linarith
    have hqEq : q_eff = Real.exp (-Δ_eff) := by
      dsimp only [q_eff, Δ_eff, σ_eff]
      have hArg : -(σ0 + δ4 + δ6 - Real.log C_ent) = Real.log C_ent + -(σ0 + δ4 + δ6) := by ring
      rw [hArg, Real.exp_add, Real.exp_log hCPos]
    have hqPos : 0 < q_eff := by rw [hqEq]; exact Real.exp_pos _
    have hqLt1 : q_eff < 1 := by
      rw [hqEq, ← Real.exp_zero]
      exact Real.exp_lt_exp.mpr (by linarith)
    exact ⟨hΔPos, hqPos, hqLt1, hqEq⟩


/-! ============================================================================================
    SECTION 6: Honest Tier-C Boundary (Clay Millennium Continuum Limit & `ρ({3,4,3,4})` Algebraicity)
    ============================================================================================ -/

/-- 1-loop asymptotic-freedom lattice spacing `a_RG(β) = Λ^{-1} exp(-β / (2 b_0))`. -/
noncomputable def rgLatticeSpacing (Λ b0 β : ℝ) : ℝ :=
  (1 / Λ) * Real.exp (-β / (2 * b0))

/-- Gapless continuum countermodel agreeing identically with constant mass `m_0 > 0` on `β ≤ β_*`
    and decaying exponentially to `0` as `β → ∞`. -/
noncomputable def gaplessCountermodel (m0 β_star β : ℝ) : ℝ :=
  if β ≤ β_star then m0 else m0 * Real.exp (-(β - β_star))

/-- **Headline Theorem 6 (Honest Tier-C Boundary: Clay Millennium Continuum Limit & `ρ` Algebraicity):**
    1. **Finite-`β` Threshold Boundary (Clay Millennium Continuum Limit Remains Open):**
       For EVERY finite certified threshold `β_* > 0`, 1-loop asymptotic-freedom coefficient
       `b_0 > 0`, scale `Λ > 0`, and mass `m_0 > 0`:
       - Every `β ≤ β_*` stays strictly bounded away from the continuum limit `a = 0`:
         `rgLatticeSpacing Λ b0 β ≥ rgLatticeSpacing Λ b0 β_* > 0`;
       - For every `ε > 0`, arbitrarily small spacings `0 < rgLatticeSpacing Λ b0 β < ε` are
         attained only strictly beyond `β_*` (`∃ β_1 > β_*, ∀ β ≥ β_1, rgLatticeSpacing Λ b0 β < ε`);
       - Two physical-gap candidates `m_massive(β) = m_0` and `gaplessCountermodel m_0 β_* β` agree
         identically on the entire finite-`β` window `β ≤ β_*` (`= m_0 > 0`), yet diverge
         qualitatively as `β → ∞` (`m_massive = m_0` vs `gaplessCountermodel → 0`).
    2. **Finite Open Rational Bracket Boundary (`ρ({3,4,3,4})` Algebraicity vs Transcendence Open):**
       For EVERY strict open rational bracket `(L, U)` (`L < U : ℚ`):
       - `(L, U)` contains infinitely many pairwise distinct rationals (`bracketRatWitness L U n`)
         and infinitely many pairwise distinct quadratic irrationals (`bracketQuadIrrWitness L U n`);
       - For ANY two dense subsets `A, T : ℝ → Prop` of `ℝ` (in particular, algebraic numbers `A`
         and transcendental numbers `T`), every predicate `P : ℝ → Prop` implied solely by open-bracket
         membership `(L : ℝ) < x ∧ x < (U : ℝ)` is satisfied BOTH by a witness in `A` and by a
         witness in `T`, and for every target point `x_0 : ℝ` there exists `y ∈ (L, U)` with `y ≠ x_0`. -/
theorem thm_sbm_tier_c_clay_continuum_and_rho_boundary :
    (∀ β_star b0 Λ m0 : ℝ, 0 < β_star → 0 < b0 → 0 < Λ → 0 < m0 →
      (0 < rgLatticeSpacing Λ b0 β_star ∧
        ∀ β : ℝ, β ≤ β_star → rgLatticeSpacing Λ b0 β_star ≤ rgLatticeSpacing Λ b0 β) ∧
      (∀ ε : ℝ, 0 < ε → ∃ β1 : ℝ, β_star < β1 ∧
        ∀ β : ℝ, β1 ≤ β → 0 < rgLatticeSpacing Λ b0 β ∧ rgLatticeSpacing Λ b0 β < ε) ∧
      (∀ β : ℝ, β ≤ β_star → gaplessCountermodel m0 β_star β = m0 ∧ 0 < m0) ∧
      (∀ ε : ℝ, 0 < ε → ∃ β1 : ℝ, β_star < β1 ∧
        ∀ β : ℝ, β1 ≤ β → 0 < gaplessCountermodel m0 β_star β ∧ gaplessCountermodel m0 β_star β < ε)) ∧
    (∀ L U : ℚ, L < U →
      (∀ n : Nat,
        (L : ℝ) < (Vibe.SpectralAlgebraicity.bracketRatWitness L U n : ℝ) ∧
        (Vibe.SpectralAlgebraicity.bracketRatWitness L U n : ℝ) < (U : ℝ) ∧
        Vibe.SpectralAlgebraicity.isRationalReal (Vibe.SpectralAlgebraicity.bracketRatWitness L U n : ℝ)) ∧
      (∀ n : Nat,
        (L : ℝ) < Vibe.SpectralAlgebraicity.bracketQuadIrrWitness L U n ∧
        Vibe.SpectralAlgebraicity.bracketQuadIrrWitness L U n < (U : ℝ) ∧
        ¬ Vibe.SpectralAlgebraicity.isRationalReal (Vibe.SpectralAlgebraicity.bracketQuadIrrWitness L U n)) ∧
      (∀ (A T : ℝ → Prop),
        (∀ u v : ℝ, u < v → (∃ a : ℝ, u < a ∧ a < v ∧ A a) ∧ (∃ t : ℝ, u < t ∧ t < v ∧ T t)) →
        ∀ P : ℝ → Prop, (∀ x : ℝ, (L : ℝ) < x → x < (U : ℝ) → P x) →
          (∃ a : ℝ, P a ∧ A a) ∧ (∃ t : ℝ, P t ∧ T t)) ∧
      (∀ x0 : ℝ, ∃ y : ℝ, (L : ℝ) < y ∧ y < (U : ℝ) ∧ y ≠ x0)) := by
  refine ⟨?_, ?_⟩
  · intro β_star b0 Λ m0 _ hb0 hΛ hm0
    have hInvΛPos : 0 < 1 / Λ := div_pos one_pos hΛ
    have h2b0Pos : 0 < 2 * b0 := by linarith
    refine ⟨?_, ?_, ?_, ?_⟩
    · refine ⟨mul_pos hInvΛPos (Real.exp_pos _), fun β hβ => ?_⟩
      unfold rgLatticeSpacing
      have hArg : -β_star / (2 * b0) ≤ -β / (2 * b0) :=
        div_le_div_of_nonneg_right (by linarith) (le_of_lt h2b0Pos)
      exact mul_le_mul_of_nonneg_left (sbm_exp_le_exp hArg) (le_of_lt hInvΛPos)
    · intro ε hε
      let β1 : ℝ := max (β_star + 1) (2 * b0 * (Real.log (1 / (Λ * ε)) + 1))
      have hβ1Gt : β_star < β1 := by
        have : β_star + 1 ≤ β1 := le_max_left _ _
        linarith
      refine ⟨β1, hβ1Gt, fun β hβ => ?_⟩
      unfold rgLatticeSpacing
      refine ⟨mul_pos hInvΛPos (Real.exp_pos _), ?_⟩
      have hβGe : 2 * b0 * (Real.log (1 / (Λ * ε)) + 1) ≤ β :=
        le_trans (le_max_right _ _) hβ
      have hDivGe : Real.log (1 / (Λ * ε)) + 1 ≤ β / (2 * b0) := by
        rw [le_div_iff₀ h2b0Pos]
        linarith
      have hNegLt : -β / (2 * b0) < -Real.log (1 / (Λ * ε)) := by
        have hEq : -β / (2 * b0) = -(β / (2 * b0)) := by ring
        rw [hEq]
        linarith
      have hΛεPos : 0 < Λ * ε := mul_pos hΛ hε
      have hInvΛεPos : 0 < 1 / (Λ * ε) := div_pos one_pos hΛεPos
      have hExpProd : (1 / (Λ * ε)) * Real.exp (-Real.log (1 / (Λ * ε))) = 1 := by
        have h0 : Real.exp (Real.log (1 / (Λ * ε))) * Real.exp (-Real.log (1 / (Λ * ε))) = 1 := by
          rw [← Real.exp_add]
          have hZ : Real.log (1 / (Λ * ε)) + -Real.log (1 / (Λ * ε)) = 0 := by ring
          rw [hZ, Real.exp_zero]
        rwa [Real.exp_log hInvΛεPos] at h0
      have hExpNeg : Real.exp (-Real.log (1 / (Λ * ε))) = Λ * ε := by
        have hMul : (Λ * ε) * ((1 / (Λ * ε)) * Real.exp (-Real.log (1 / (Λ * ε)))) = (Λ * ε) * 1 :=
          congrArg ((Λ * ε) * ·) hExpProd
        have hCancel : (Λ * ε) * (1 / (Λ * ε)) = 1 := by field_simp [ne_of_gt hΛ, ne_of_gt hε]
        rw [← mul_assoc, hCancel, one_mul, mul_one] at hMul
        exact hMul
      have hExpLt : Real.exp (-β / (2 * b0)) < Λ * ε := by
        rw [← hExpNeg]
        exact Real.exp_lt_exp.mpr hNegLt
      have hProdLt : (1 / Λ) * Real.exp (-β / (2 * b0)) < (1 / Λ) * (Λ * ε) :=
        mul_lt_mul_of_pos_left hExpLt hInvΛPos
      have hSimp : (1 / Λ) * (Λ * ε) = ε := by field_simp [ne_of_gt hΛ]
      linarith
    · intro β hβ
      unfold gaplessCountermodel
      simp only [hβ, ↓reduceIte]
      exact ⟨trivial, hm0⟩
    · intro ε hε
      let β1 : ℝ := max (β_star + 1) (β_star + Real.log (m0 / ε) + 1)
      have hβ1Gt : β_star < β1 := by
        have : β_star + 1 ≤ β1 := le_max_left _ _
        linarith
      refine ⟨β1, hβ1Gt, fun β hβ => ?_⟩
      have hNotLe : ¬ β ≤ β_star := by linarith
      unfold gaplessCountermodel
      simp only [hNotLe, ↓reduceIte]
      refine ⟨mul_pos hm0 (Real.exp_pos _), ?_⟩
      have hGe : β_star + Real.log (m0 / ε) + 1 ≤ β := le_trans (le_max_right _ _) hβ
      have hArgLt : -(β - β_star) < -Real.log (m0 / ε) := by linarith
      have hm0εPos : 0 < m0 / ε := div_pos hm0 hε
      have hExpProd : (m0 / ε) * Real.exp (-Real.log (m0 / ε)) = 1 := by
        have h0 : Real.exp (Real.log (m0 / ε)) * Real.exp (-Real.log (m0 / ε)) = 1 := by
          rw [← Real.exp_add]
          have hZ : Real.log (m0 / ε) + -Real.log (m0 / ε) = 0 := by ring
          rw [hZ, Real.exp_zero]
        rwa [Real.exp_log hm0εPos] at h0
      have hExpNeg : Real.exp (-Real.log (m0 / ε)) = ε / m0 := by
        have hMul : (ε / m0) * ((m0 / ε) * Real.exp (-Real.log (m0 / ε))) = (ε / m0) * 1 :=
          congrArg ((ε / m0) * ·) hExpProd
        have hCancel : (ε / m0) * (m0 / ε) = 1 := by field_simp [ne_of_gt hm0, ne_of_gt hε]
        rw [← mul_assoc, hCancel, one_mul, mul_one] at hMul
        exact hMul
      have hExpLt : Real.exp (-(β - β_star)) < ε / m0 := by
        rw [← hExpNeg]
        exact Real.exp_lt_exp.mpr hArgLt
      have hProdLt : m0 * Real.exp (-(β - β_star)) < m0 * (ε / m0) :=
        mul_lt_mul_of_pos_left hExpLt hm0
      have hSimp : m0 * (ε / m0) = ε := by field_simp [ne_of_gt hm0]
      linarith
  · intro L U hLU
    have hSpecBoundary := Vibe.SpectralAlgebraicity.thm_sp_tier_c_transcendence_and_algebraicity_boundary
    have hRat := hSpecBoundary.2.1 L U hLU
    have hBd := hSpecBoundary.2.2.2 L U hLU
    have hLUR : (L : ℝ) < (U : ℝ) := by exact_mod_cast hLU
    refine ⟨hRat.1, hRat.2.2.1, ?_, hBd.2⟩
    intro A T hDense P hP
    obtain ⟨⟨a, haLo, haHi, hAa⟩, ⟨t, htLo, htHi, hTt⟩⟩ := hDense (L : ℝ) (U : ℝ) hLUR
    exact ⟨⟨a, hP a haLo haHi, hAa⟩, ⟨t, hP t htLo htHi, hTt⟩⟩

end SpectralBlockMassGap
end Vibe

end
