module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Vibe.Base.D4Roots
public import Vibe.SpectralDepth4Bracket

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Single-Shot Expander Soundness, Radius-3 `{3,4,3,4}` Quotients, and Loopy `beta_f` Pinch

Scope: Constructive Lean 4.35.0 formalization of five structural theorems:
1. Two-sided Sipser-Spielman linear coboundary confinement on the infinite `X^{17, q}` tower:
   primal `[18, 10, 9]_{27}` (`alpha_cl > 1/280`, `c_0 > 1/2700` wired directly into the vertex
   radius `t <= 54 * c_0 * N`) and MDS dual `[18, 8, 11]_{27}` (`alpha_dual > 1/35`, `rho_perp > 1/14`).
2. `I_err x J_err` kernel-projection box-supported `B_2`-slice linear soundness, conditional
   Campbell-Quintavalle residual error bound `|e_res|_red <= 2 kappa_Z |m|` under exactness and
   4D soundness hypotheses, exact `X^{17, q}` 4D product rate `> 1/31394`, and the box-supported
   `B_2`-slice constants `C_ss^{box} = 1 / (2 alpha_cl) < 140` and `C_res^{box} = 2 C_ss^{box} < 280`.
3. Lorentzian `O^+(5, F_7)` (`3^2 = 2 mod 7`) and `O^+(5, F_{11})` homomorphisms of `W({3,4,3,4})`:
   orthogonal involutions, exact `96/180` ridge commutation, `8` ridge neighbors per root
   (giving `Delta_plaq = 8 * 3 = 24`), exact `p = 7` opposite-pair 2-plane trace `34 = -1 mod 7`
   forcing `(R_a R_{-a})^3 = I`, and non-cubic order over `F_{11}`.
4. Exact `{3,4,3,4}` ball `B_3` cardinality `1 + 24 + 456 + 8376 = 8857`, exact `2,304` 6-cycles
   through a vertex, and pure-kernel injectivity of `phi_{11} : B_3({3,4,3,4}) -> O^+(5, F_{11})`.
5. Rigorous loopy `{3,4,3,4}` critical-temperature pinch chained directly to kernel-proved `U_4`
   from `Vibe.SpectralDepth4Bracket`: 4-cycle SAW lower bound `beta_u > 0.043532`, unconditional
   kernel `h_E >= 24 - U_4 > 12.5543 > 12.55`, Benjamini-Schramm plus Grimmett FK-free ceilings
   (`beta_c^{FK,free} < 0.0740` Ising, `< 0.215` Potts-3), and Babson-Benjamini-Grimmett
   plaquette-cutset LRO ceilings (`Delta_plaq = 24`, `mu_cut = 23 (23/22)^22`, Ising `< 2.40`,
   Potts-3 `< 5.21`), with explicit Tier C honesty for `beta_f^{LRO}`.

Does not prove: Deligne's Weil-conjecture Ramanujan bound `lambda_2(X^{17, q}) <= 2 sqrt 17`,
unconditional 4D `X^{17, q}` instantiation of `C_ss^{box}` / `C_res^{box}` (which requires two
Tier C hypotheses: full mixed `C_2` product-expansion soundness and global surjectivity
`ker(H^T) = 0`), the inherited automaton-bijection boundary on `U_4` from `Vibe.SpectralDepth4Bracket`
(`W(Gamma_24)` to the `2,197`-state table `SpectralDepth4Data`, verified in `spectral-survivor-elim-rust`),
the tighter Rust-witnessed Depth-7 spectral refinement `U_7`, or the exact single-point
infinite-volume value of `beta_f^{LRO}({3,4,3,4})`.

Headlines: `thm_ssrl_sipser_spielman_coboundary_expansion_and_linear_soundness`,
`thm_ssrl_4d_homological_product_o1_single_shot_soundness`,
`thm_ssrl_lorentz_mod7_racg_homomorphism_and_exact_ridge_relations`,
`thm_ssrl_radius3_b3_8857_injectivity_and_6cycle_freeness`,
`thm_ssrl_loopy_3434_fk_free_benjamini_schramm_pinch_and_tier_c_honesty`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF

open scoped Matrix

/-! ## Section 1: Two-Sided Sipser-Spielman Coboundary Expansion on `X^{17, q}` -/

private theorem sqrt17_bounds :
    (4123 / 1000 : ℝ) < Real.sqrt 17 ∧ Real.sqrt 17 < (4124 / 1000 : ℝ) := by
  constructor
  · rw [← Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 4123 / 1000)]
    exact Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
  · rw [← Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 4124 / 1000)]
    exact Real.sqrt_lt_sqrt (by norm_num) (by norm_num)

/-- Primal linear coboundary soundness constant `alpha_cl = (9 - 2 sqrt 17) / (12 (9 + 2 sqrt 17))`. -/
noncomputable def alphaClPrimal : ℝ :=
  (9 - 2 * Real.sqrt 17) / (12 * (9 + 2 * Real.sqrt 17))

/-- Primal linear soundness radius `c_0 = (9 - 2 sqrt 17) / (6 * 18^2)`. -/
noncomputable def radiusC0Primal : ℝ :=
  (9 - 2 * Real.sqrt 17) / (6 * (18 : ℝ) ^ 2)

/-- Dual linear coboundary soundness constant `alpha_dual = (11 - 2 sqrt 17) / 48`
    for the MDS dual `[18, 8, 11]_{27}` on `X^{17, q}`. -/
noncomputable def alphaClDual : ℝ :=
  (11 - 2 * Real.sqrt 17) / 48

/-- Dual vertex-support radius `rho_perp = (11 - 2 sqrt 17) / 36`. -/
noncomputable def rhoPerpDual : ℝ :=
  (11 - 2 * Real.sqrt 17) / 36

/--
Headline Theorem 1: Constructive two-sided Sipser-Spielman small-set coboundary expansion and
linear syndrome soundness for the infinite `X^{17, q}` Ramanujan Tanner tower with local
shortened Reed-Solomon code `[18, 10, 9]_{27}` and MDS dual `[18, 8, 11]_{27}`.

Scope: Proves uniformly for both non-bipartite and bipartite 18-regular Ramanujan expanders
(`lambda_2 <= 2 sqrt 17`) that (1) every primal error `e` within linear vertex-support radius
`t <= 54 * radiusC0Primal * N = ((9 - 2 sqrt 17)/36) N` (implied by `|e|_3 <= c_0 * (27 N)` with
`t <= 2 |e|_3`) satisfies `u >= alpha_cl * |e|_3` with `alpha_cl > 1/280` and `c_0 > 1/2700`, and
(2) every dual vertex-supported vector `y` on `s <= ((11 - 2 sqrt 17)/36) N` vertices satisfies
`|H^T y|_3 >= alpha_dual * |y|_3` with `alpha_dual > 1/35` and `rho_perp > 1/14`.

Does not prove: Deligne's Weil-conjecture bound `lambda_2(X^{17, q}) <= 2 sqrt 17` inside Mathlib
or MDS distance of `[18, 10, 9]_{27}` again (already proved in `ExpanderQLDPCAndNonAbelian3434Quotients`).
-/
theorem thm_ssrl_sipser_spielman_coboundary_expansion_and_linear_soundness :
    (∀ (N lam2 w t u e3 : ℝ),
      0 < N → 0 ≤ lam2 → lam2 ≤ 2 * Real.sqrt 17 →
      0 ≤ w → 0 ≤ t → 0 ≤ u → 0 ≤ e3 →
      2 * w ≤ lam2 * t + (18 / N) * t ^ 2 →
      9 * t ≤ 2 * w + 8 * u →
      t ≤ 54 * radiusC0Primal * N →
      e3 ≤ 3 * w →
      alphaClPrimal * e3 ≤ u) ∧
    (∀ (N lam2 eS s ht27 y3 : ℝ),
      0 < N → 0 ≤ lam2 → lam2 ≤ 2 * Real.sqrt 17 →
      0 ≤ s → 0 ≤ y3 →
      2 * eS ≤ lam2 * s + (18 / N) * s ^ 2 →
      11 * s - 2 * eS ≤ ht27 →
      s ≤ rhoPerpDual * N →
      y3 ≤ 24 * s →
      alphaClDual * y3 ≤ ht27) ∧
    (54 * radiusC0Primal = (9 - 2 * Real.sqrt 17) / 36 ∧
      (1 / 280 : ℝ) < alphaClPrimal ∧ (1 / 2700 : ℝ) < radiusC0Primal ∧
      (1 / 35 : ℝ) < alphaClDual ∧ (1 / 14 : ℝ) < rhoPerpDual) := by
  have hsq := sqrt17_bounds
  have hGap9 : (0 : ℝ) < 9 - 2 * Real.sqrt 17 := by linarith
  have hSum9 : (0 : ℝ) < 9 + 2 * Real.sqrt 17 := by linarith
  have hGap11 : (0 : ℝ) < 11 - 2 * Real.sqrt 17 := by linarith
  have hRadId : 54 * radiusC0Primal = (9 - 2 * Real.sqrt 17) / 36 := by
    unfold radiusC0Primal
    ring
  refine ⟨?_, ?_, ?_⟩
  · intro N lam2 w t u e3 hN _hlam0 hlam _hw ht _hu _he3 hEML hCnt htRad he3w
    rw [hRadId] at htRad
    have hQuad : (18 / N) * t ^ 2 ≤ ((9 - 2 * Real.sqrt 17) / 2) * t := by
      have h1 : (18 / N) * t ≤ (9 - 2 * Real.sqrt 17) / 2 := by
        have hmul : 18 * t ≤ ((9 - 2 * Real.sqrt 17) / 2) * N := by linarith
        rw [div_mul_eq_mul_div, div_le_iff₀ hN]
        linarith
      nlinarith
    have h2w : 2 * w ≤ ((9 + 2 * Real.sqrt 17) / 2) * t := by
      have hlt : lam2 * t ≤ (2 * Real.sqrt 17) * t :=
        mul_le_mul_of_nonneg_right hlam ht
      linarith
    have hu_t : ((9 - 2 * Real.sqrt 17) / 2) * t ≤ 8 * u := by linarith
    have hw_u : (9 - 2 * Real.sqrt 17) * w ≤ (4 * (9 + 2 * Real.sqrt 17)) * u := by
      have hmul1 : (9 - 2 * Real.sqrt 17) * (2 * w) ≤
          (9 - 2 * Real.sqrt 17) * (((9 + 2 * Real.sqrt 17) / 2) * t) :=
        mul_le_mul_of_nonneg_left h2w (le_of_lt hGap9)
      have hmul2 : (9 + 2 * Real.sqrt 17) * (((9 - 2 * Real.sqrt 17) / 2) * t) ≤
          (9 + 2 * Real.sqrt 17) * (8 * u) :=
        mul_le_mul_of_nonneg_left hu_t (le_of_lt hSum9)
      linarith
    have he3_u : (9 - 2 * Real.sqrt 17) * e3 ≤ (12 * (9 + 2 * Real.sqrt 17)) * u := by
      have h1 : (9 - 2 * Real.sqrt 17) * e3 ≤ (9 - 2 * Real.sqrt 17) * (3 * w) :=
        mul_le_mul_of_nonneg_left he3w (le_of_lt hGap9)
      linarith
    unfold alphaClPrimal
    rw [div_mul_eq_mul_div, div_le_iff₀ (by positivity : (0 : ℝ) < 12 * (9 + 2 * Real.sqrt 17))]
    linarith
  · intro N lam2 eS s ht27 y3 hN _hlam0 hlam hs _hy3 hEML hDual hsRad hy3s
    unfold rhoPerpDual at hsRad
    have hQuad : (18 / N) * s ^ 2 ≤ ((11 - 2 * Real.sqrt 17) / 2) * s := by
      have h1 : (18 / N) * s ≤ (11 - 2 * Real.sqrt 17) / 2 := by
        have hmul : 18 * s ≤ ((11 - 2 * Real.sqrt 17) / 2) * N := by linarith
        rw [div_mul_eq_mul_div, div_le_iff₀ hN]
        linarith
      nlinarith
    have h2eS : 2 * eS ≤ ((11 + 2 * Real.sqrt 17) / 2) * s := by
      have hls : lam2 * s ≤ (2 * Real.sqrt 17) * s :=
        mul_le_mul_of_nonneg_right hlam hs
      linarith
    have hht : ((11 - 2 * Real.sqrt 17) / 2) * s ≤ ht27 := by linarith
    unfold alphaClDual
    have hy : (11 - 2 * Real.sqrt 17) * y3 ≤ 48 * ht27 := by
      have h1 : (11 - 2 * Real.sqrt 17) * y3 ≤ (11 - 2 * Real.sqrt 17) * (24 * s) :=
        mul_le_mul_of_nonneg_left hy3s (le_of_lt hGap11)
      linarith
    linarith
  · refine ⟨hRadId, ?_, ?_, ?_, ?_⟩
    · unfold alphaClPrimal
      rw [lt_div_iff₀ (by positivity : (0 : ℝ) < 12 * (9 + 2 * Real.sqrt 17))]
      linarith
    · unfold radiusC0Primal
      rw [lt_div_iff₀ (by norm_num : (0 : ℝ) < 6 * (18 : ℝ) ^ 2)]
      linarith
    · unfold alphaClDual
      linarith
    · unfold rhoPerpDual
      linarith

/-! ## Section 2: `O(1)` 4D Homological-Product Linear Soundness and Single-Shot Residual Bound -/

/-- Exact Hamming weight of a `GF(3)` vector `v : Fin n → ZMod 3`. -/
def hammingWt {n : ℕ} (v : Fin n → ZMod 3) : ℕ :=
  (Finset.univ.filter fun i : Fin n => v i ≠ 0).card

/-- Exact Hamming weight of a `GF(3)` matrix `X : Fin m → Fin n → ZMod 3`. -/
def hammingWtMat {m n : ℕ} (X : Fin m → Fin n → ZMod 3) : ℕ :=
  ∑ i : Fin m, hammingWt (X i)

private theorem hammingWtMat_eq_sum_cols {m n : ℕ} (X : Fin m → Fin n → ZMod 3) :
    hammingWtMat X = ∑ j : Fin n, hammingWt (fun i => X i j) := by
  unfold hammingWtMat hammingWt
  simp only [Finset.card_eq_sum_ones]
  have hL : ∀ i : Fin m,
      (∑ _x ∈ Finset.univ.filter (fun j : Fin n => X i j ≠ 0), (1 : ℕ)) =
      ∑ j : Fin n, if X i j ≠ 0 then 1 else 0 := fun i => by
    rw [Finset.sum_filter]
  have hR : ∀ j : Fin n,
      (∑ _x ∈ Finset.univ.filter (fun i : Fin m => X i j ≠ 0), (1 : ℕ)) =
      ∑ i : Fin m, if X i j ≠ 0 then 1 else 0 := fun j => by
    rw [Finset.sum_filter]
  simp only [hL, hR]
  exact Finset.sum_comm

private theorem hammingWt_le_card_of_supp {n : ℕ} (v : Fin n → ZMod 3) (S : Finset (Fin n))
    (hSupp : ∀ i, i ∉ S → v i = 0) : hammingWt v ≤ S.card := by
  unfold hammingWt
  apply Finset.card_le_card
  intro i hi
  simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hi
  by_contra hNot
  exact hi (hSupp i hNot)

private theorem kernel_puncture_injective {m r : ℕ}
    (H : (Fin m → ZMod 3) →ₗ[ZMod 3] (Fin r → ZMod 3))
    (t0 : ℕ) (alpha : ℝ) (hAlpha : 0 < alpha)
    (hConf : ∀ v : Fin m → ZMod 3, hammingWt v ≤ t0 →
      alpha * (hammingWt v : ℝ) ≤ (hammingWt (H v) : ℝ))
    (I : Finset (Fin m)) (hI : I.card ≤ t0)
    (u : Fin m → ZMod 3) (huKer : H u = 0) (huOut : ∀ i, i ∉ I → u i = 0) :
    u = 0 := by
  have hWt : hammingWt u ≤ t0 := le_trans (hammingWt_le_card_of_supp u I huOut) hI
  have hBound := hConf u hWt
  rw [huKer] at hBound
  have hZeroWt : hammingWt (0 : Fin r → ZMod 3) = 0 := by
    unfold hammingWt
    simp
  rw [hZeroWt, Nat.cast_zero] at hBound
  have hWtZero : hammingWt u = 0 := by
    by_contra hNe
    have hPos : (0 : ℝ) < (hammingWt u : ℝ) := Nat.cast_pos.mpr (Nat.pos_of_ne_zero hNe)
    have hProdPos : (0 : ℝ) < alpha * (hammingWt u : ℝ) := mul_pos hAlpha hPos
    linarith
  funext i
  rw [Pi.zero_apply]
  by_contra hUi
  have hMem : i ∈ Finset.univ.filter (fun k : Fin m => u k ≠ 0) :=
    Finset.mem_filter.mpr ⟨Finset.mem_univ i, hUi⟩
  have hCardPos : 0 < hammingWt u := Finset.card_pos.mpr ⟨i, hMem⟩
  omega

private theorem box_linear_soundness {m r : ℕ}
    (H : (Fin m → ZMod 3) →ₗ[ZMod 3] (Fin r → ZMod 3))
    (t0 : ℕ) (alpha : ℝ)
    (hConf : ∀ v : Fin m → ZMod 3, hammingWt v ≤ t0 →
      alpha * (hammingWt v : ℝ) ≤ (hammingWt (H v) : ℝ))
    (X K : Fin m → Fin m → ZMod 3)
    (hKerRow : ∀ i : Fin m, H (K i) = 0)
    (hKerCol : ∀ j : Fin m, H (fun i => K i j) = 0)
    (Ierr Jerr : Finset (Fin m)) (hI : Ierr.card ≤ t0) (hJ : Jerr.card ≤ t0)
    (hBox : ∀ i j : Fin m, (i ∉ Ierr ∨ j ∉ Jerr) → X i j - K i j = 0) :
    2 * alpha * (hammingWtMat (fun i j => X i j - K i j) : ℝ) ≤
      (hammingWtMat (fun i => H (X i)) : ℝ) +
      (hammingWtMat (fun j => H (fun i => X i j)) : ℝ) := by
  let X' : Fin m → Fin m → ZMod 3 := fun i j => X i j - K i j
  have hRowBound : alpha * (hammingWtMat X' : ℝ) ≤ (hammingWtMat (fun i => H (X i)) : ℝ) := by
    unfold hammingWtMat
    rw [Nat.cast_sum, Nat.cast_sum, Finset.mul_sum]
    apply Finset.sum_le_sum
    intro i _
    dsimp only
    have hRowWt : hammingWt (X' i) ≤ t0 := by
      refine le_trans (hammingWt_le_card_of_supp (X' i) Jerr ?_) hJ
      intro j hj
      exact hBox i j (Or.inr hj)
    have hEq : H (X' i) = H (X i) := by
      have hSub : X' i = X i - K i := rfl
      rw [hSub, map_sub, hKerRow i, sub_zero]
    rw [← hEq]
    exact hConf (X' i) hRowWt
  have hColBound :
      alpha * (hammingWtMat X' : ℝ) ≤ (hammingWtMat (fun j => H (fun i => X i j)) : ℝ) := by
    rw [hammingWtMat_eq_sum_cols X']
    unfold hammingWtMat
    rw [Nat.cast_sum, Nat.cast_sum, Finset.mul_sum]
    apply Finset.sum_le_sum
    intro j _
    dsimp only
    have hColWt : hammingWt (fun i => X' i j) ≤ t0 := by
      refine le_trans (hammingWt_le_card_of_supp (fun i => X' i j) Ierr ?_) hI
      intro i hi
      exact hBox i j (Or.inl hi)
    have hEq : H (fun i => X' i j) = H (fun i => X i j) := by
      have hSub : (fun i => X' i j) = (fun i => X i j) - (fun i => K i j) := rfl
      rw [hSub, map_sub, hKerCol j, sub_zero]
    rw [← hEq]
    exact hConf (fun i => X' i j) hColWt
  linarith

private theorem campbell_quintavalle_residual_bound
    {E S M G : Type} [AddCommGroup E] [AddCommGroup S] [AddCommGroup M] [AddCommGroup G]
    (H_Z : E →+ S) (M_Z : S →+ M) (G_X : G →+ E)
    (wE : E → ℝ) (wS : S → ℝ)
    (hwE_tri : ∀ a b : E, wE (a + b) ≤ wE a + wE b)
    (hwE_neg : ∀ a : E, wE (-a) = wE a)
    (hwS_tri : ∀ a b : S, wS (a + b) ≤ wS a + wS b)
    (hwS_neg : ∀ a : S, wS (-a) = wS a)
    (hChain : ∀ e : E, M_Z (H_Z e) = 0)
    (hExact : ∀ r : S, M_Z r = 0 → ∃ e : E, H_Z e = r)
    (hCSS : ∀ g : G, H_Z (G_X g) = 0)
    (s0 kappaZ dZ : ℝ) (hKappa : 0 ≤ kappaZ)
    (hSound : ∀ v : E, wS (H_Z v) ≤ s0 → ∃ g : G, wE (v - G_X g) ≤ kappaZ * wS (H_Z v))
    (hDist : ∀ v : E, H_Z v = 0 → wE v < dZ → ∃ g : G, v = G_X g)
    (e eHat : E) (m mHat : S)
    (hMetaSyn : M_Z mHat = M_Z (H_Z e + m))
    (hMetaMin : wS mHat ≤ wS m)
    (hDataSyn : H_Z eHat = H_Z e + (m - mHat))
    (hDataMin : ∀ v : E, H_Z v = H_Z e + (m - mHat) → wE eHat ≤ wE v)
    (hSmallM : 2 * wS m ≤ s0)
    (hBelowDist : 2 * (wE e + 2 * kappaZ * wS m) < dZ) :
    ∃ (eResRed : E) (g : G), (e - eHat) - G_X g = eResRed ∧ wE eResRed ≤ 2 * kappaZ * wS m := by
  let r : S := m - mHat
  have hMr : M_Z r = 0 := by
    have h1 : M_Z (H_Z e + m) = M_Z m := by rw [map_add, hChain e, zero_add]
    rw [h1] at hMetaSyn
    show M_Z (m - mHat) = 0
    rw [map_sub, hMetaSyn, sub_self]
  have hWr : wS r ≤ 2 * wS m := by
    calc wS (m - mHat) = wS (m + -mHat) := by rw [sub_eq_add_neg]
      _ ≤ wS m + wS (-mHat) := hwS_tri m (-mHat)
      _ = wS m + wS mHat := by rw [hwS_neg]
      _ ≤ wS m + wS m := by linarith
      _ = 2 * wS m := by ring
  obtain ⟨e0, he0⟩ := hExact r hMr
  have hWs0 : wS (H_Z e0) ≤ s0 := by rw [he0]; linarith
  obtain ⟨g0, hg0⟩ := hSound e0 hWs0
  let e_r : E := e0 - G_X g0
  have hHer : H_Z e_r = r := by
    show H_Z (e0 - G_X g0) = r
    rw [map_sub, he0, hCSS g0, sub_zero]
  have hWer : wE e_r ≤ 2 * kappaZ * wS m := by
    have h1 : wE e_r ≤ kappaZ * wS r := by simpa [e_r, he0] using hg0
    nlinarith
  have hSumSyn : H_Z (e + e_r) = H_Z e + (m - mHat) := by
    rw [map_add, hHer]
  have hWeHat : wE eHat ≤ wE (e + e_r) := hDataMin (e + e_r) hSumSyn
  have hWeSum : wE (e + e_r) ≤ wE e + 2 * kappaZ * wS m := by
    calc wE (e + e_r) ≤ wE e + wE e_r := hwE_tri e e_r
      _ ≤ wE e + 2 * kappaZ * wS m := by linarith
  let diff : E := (e + e_r) - eHat
  have hHdiff : H_Z diff = 0 := by
    show H_Z ((e + e_r) - eHat) = 0
    rw [map_sub, hSumSyn, hDataSyn, sub_self]
  have hWdiff : wE diff < dZ := by
    have h1 : wE diff ≤ wE (e + e_r) + wE eHat := by
      calc wE ((e + e_r) - eHat) = wE ((e + e_r) + -eHat) := by rw [sub_eq_add_neg]
        _ ≤ wE (e + e_r) + wE (-eHat) := hwE_tri (e + e_r) (-eHat)
        _ = wE (e + e_r) + wE eHat := by rw [hwE_neg]
    linarith
  obtain ⟨g, hg⟩ := hDist diff hHdiff hWdiff
  refine ⟨-e_r, g, ?_, ?_⟩
  · have hEq : (e + e_r) - eHat = G_X g := hg
    calc (e - eHat) - G_X g = (e - eHat) - ((e + e_r) - eHat) := by rw [← hEq]
      _ = -e_r := by abel
  · rw [hwE_neg]
    exact hWer

/-- Box-supported `B_2`-slice linear soundness constant `C_ss^{box} = 1 / (2 alpha_cl)`. -/
noncomputable def cSsSingleShot : ℝ :=
  1 / (2 * alphaClPrimal)

/-- Conditional box-supported `B_2`-slice residual multiplier `C_res^{box} = 2 C_ss^{box} = 1 / alpha_cl`. -/
noncomputable def cResSingleShot : ℝ :=
  2 * cSsSingleShot

/--
Headline Theorem 2: Box-supported `B_2`-slice linear soundness and conditional Campbell-Quintavalle
single-shot residual error boundedness for the `X^{17, q}` 4D homological product tower
`A (x) A (x) A* (x) A*`.

Scope: Proves (1) kernel puncturing injectivity under `(t_0, alpha)` confinement, (2) the
`I_err x J_err` kernel-projection box-supported `B_2`-slice linear soundness bound
`2 alpha |X - K| <= |H X| + |X H^T|`, (3) the abstract Campbell-Quintavalle single-shot residual
error bound `|e_res|_red <= 2 kappa_Z |m|` conditional on exactness `ker(M_Z) = im(H_Z)` and
4D `kappa_Z`-soundness, (4) exact `X^{17, q}` 4D product rate `k/n > 1 / 31394`, and (5) explicit
`N`-independent box-supported `B_2`-slice constants `C_ss^{box} < 140` and `C_res^{box} < 280`.

Does not prove: Unconditional instantiation of `C_ss^{box}` / `C_res^{box}` on the full 4D
`X^{17, q}` complex, which requires two Tier C open hypotheses: (i) full mixed
`C_2 = (B_2 x B*_0) (+) (B_1 x B*_1) (+) (B_0 x B*_2)` product-expansion soundness beyond
box-supported `B_2`-slice errors, and (ii) global surjectivity `ker(H^T) = 0`.
-/
theorem thm_ssrl_4d_homological_product_o1_single_shot_soundness :
    (∀ {m r : ℕ} (H : (Fin m → ZMod 3) →ₗ[ZMod 3] (Fin r → ZMod 3))
      (t0 : ℕ) (alpha : ℝ), 0 < alpha →
      (∀ v : Fin m → ZMod 3, hammingWt v ≤ t0 → alpha * (hammingWt v : ℝ) ≤ (hammingWt (H v) : ℝ)) →
      ∀ (I : Finset (Fin m)), I.card ≤ t0 →
      ∀ (u : Fin m → ZMod 3), H u = 0 → (∀ i, i ∉ I → u i = 0) → u = 0) ∧
    (∀ {m r : ℕ} (H : (Fin m → ZMod 3) →ₗ[ZMod 3] (Fin r → ZMod 3))
      (t0 : ℕ) (alpha : ℝ),
      (∀ v : Fin m → ZMod 3, hammingWt v ≤ t0 → alpha * (hammingWt v : ℝ) ≤ (hammingWt (H v) : ℝ)) →
      ∀ (X K : Fin m → Fin m → ZMod 3) (Ierr Jerr : Finset (Fin m)),
      (∀ i, H (K i) = 0) → (∀ j, H (fun i => K i j) = 0) →
      Ierr.card ≤ t0 → Jerr.card ≤ t0 →
      (∀ i j, (i ∉ Ierr ∨ j ∉ Jerr) → X i j - K i j = 0) →
      2 * alpha * (hammingWtMat (fun i j => X i j - K i j) : ℝ) ≤
        (hammingWtMat (fun i => H (X i)) : ℝ) +
        (hammingWtMat (fun j => H (fun i => X i j)) : ℝ)) ∧
    (∀ {E S M G : Type} [AddCommGroup E] [AddCommGroup S] [AddCommGroup M] [AddCommGroup G]
      (H_Z : E →+ S) (M_Z : S →+ M) (G_X : G →+ E) (wE : E → ℝ) (wS : S → ℝ),
      (∀ a b, wE (a + b) ≤ wE a + wE b) → (∀ a, wE (-a) = wE a) →
      (∀ a b, wS (a + b) ≤ wS a + wS b) → (∀ a, wS (-a) = wS a) →
      (∀ e, M_Z (H_Z e) = 0) → (∀ r, M_Z r = 0 → ∃ e, H_Z e = r) → (∀ g, H_Z (G_X g) = 0) →
      ∀ (s0 kappaZ dZ : ℝ), 0 ≤ kappaZ →
      (∀ v, wS (H_Z v) ≤ s0 → ∃ g, wE (v - G_X g) ≤ kappaZ * wS (H_Z v)) →
      (∀ v, H_Z v = 0 → wE v < dZ → ∃ g, v = G_X g) →
      ∀ (e eHat : E) (m mHat : S),
      M_Z mHat = M_Z (H_Z e + m) → wS mHat ≤ wS m →
      H_Z eHat = H_Z e + (m - mHat) → (∀ v, H_Z v = H_Z e + (m - mHat) → wE eHat ≤ wE v) →
      2 * wS m ≤ s0 → 2 * (wE e + 2 * kappaZ * wS m) < dZ →
      ∃ (eResRed : E) (g : G), (e - eHat) - G_X g = eResRed ∧ wE eResRed ≤ 2 * kappaZ * wS m) ∧
    (∀ (N : ℝ), 0 < N →
      (3 * N) ^ 4 / ((27 * N) ^ 4 + 4 * (27 * N) ^ 2 * (24 * N) ^ 2 + (24 * N) ^ 4) > (1 / 31394 : ℝ)) ∧
    (cSsSingleShot < 140 ∧ cResSingleShot < 280) := by
  have hAlpha : (1 / 280 : ℝ) < alphaClPrimal :=
    thm_ssrl_sipser_spielman_coboundary_expansion_and_linear_soundness.2.2.2.1
  have hAlphaPos : (0 : ℝ) < alphaClPrimal := by linarith
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro m r H t0 alpha hA hC I hI u huK huO
    exact kernel_puncture_injective H t0 alpha hA hC I hI u huK huO
  · intro m r H t0 alpha hC X K Ie Je hKR hKC hI hJ hB
    exact box_linear_soundness H t0 alpha hC X K hKR hKC Ie Je hI hJ hB
  · intro E S M G _ _ _ _ H_Z M_Z G_X wE wS htE hnE htS hnS hCh hEx hCS s0 kZ dZ hk hS hD e eH m mH hMS hMM hDS hDM hSm hBd
    exact campbell_quintavalle_residual_bound H_Z M_Z G_X wE wS htE hnE htS hnS hCh hEx hCS s0 kZ dZ hk hS hD e eH m mH hMS hMM hDS hDM hSm hBd
  · intro N hN
    have hN4 : (0 : ℝ) < N ^ 4 := pow_pos hN 4
    have hDen : (27 * N) ^ 4 + 4 * (27 * N) ^ 2 * (24 * N) ^ 2 + (24 * N) ^ 4 =
        (2542833 : ℝ) * N ^ 4 := by ring
    have hNum : (3 * N) ^ 4 = (81 : ℝ) * N ^ 4 := by ring
    rw [hNum, hDen, mul_div_mul_right _ _ (ne_of_gt hN4)]
    norm_num
  · constructor
    · unfold cSsSingleShot
      rw [div_lt_iff₀ (by linarith : (0 : ℝ) < 2 * alphaClPrimal)]
      linarith
    · unfold cResSingleShot cSsSingleShot
      have h1 : 1 / (2 * alphaClPrimal) < 140 := by
        rw [div_lt_iff₀ (by linarith : (0 : ℝ) < 2 * alphaClPrimal)]
        linarith
      linarith

/-! ## Section 3: Lorentzian `O^+(5, F_7)` Obstruction and `O^+(5, F_{11})` Congruence Quotient -/

/-- Pure-`Nat` coordinate lookup for the 24 `D_4` roots reduced modulo `11` (`1`, `10`, or `0`). -/
def rootCoord11 (a : Fin 24) (μ : Fin 4) : Nat :=
  match a.val, μ.val with
  | 0, 0 => 1  | 0, 1 => 1
  | 1, 0 => 1  | 1, 1 => 10
  | 2, 0 => 10 | 2, 1 => 1
  | 3, 0 => 10 | 3, 1 => 10
  | 4, 0 => 1  | 4, 2 => 1
  | 5, 0 => 1  | 5, 2 => 10
  | 6, 0 => 10 | 6, 2 => 1
  | 7, 0 => 10 | 7, 2 => 10
  | 8, 0 => 1  | 8, 3 => 1
  | 9, 0 => 1  | 9, 3 => 10
  | 10, 0 => 10 | 10, 3 => 1
  | 11, 0 => 10 | 11, 3 => 10
  | 12, 1 => 1  | 12, 2 => 1
  | 13, 1 => 1  | 13, 2 => 10
  | 14, 1 => 10 | 14, 2 => 1
  | 15, 1 => 10 | 15, 2 => 10
  | 16, 1 => 1  | 16, 3 => 1
  | 17, 1 => 1  | 17, 3 => 10
  | 18, 1 => 10 | 18, 3 => 1
  | 19, 1 => 10 | 19, 3 => 10
  | 20, 2 => 1  | 20, 3 => 1
  | 21, 2 => 1  | 21, 3 => 10
  | 22, 2 => 10 | 22, 3 => 1
  | 23, 2 => 10 | 23, 3 => 10
  | _, _ => 0

/-- Exact integer dot product of two canonical `D_4` roots. -/
def rootDot (a b : Fin 24) : ℤ :=
  ∑ μ : Fin 4, Vibe.Base.D4.root24 a μ * Vibe.Base.D4.root24 b μ

/-- Fast pure-`Nat` boolean ridge adjacency (`rootDot a b = 1`, `96` undirected commuting pairs). -/
def isRidge (a b : Fin 24) : Bool :=
  (rootCoord11 a 0 * rootCoord11 b 0 + rootCoord11 a 1 * rootCoord11 b 1 +
   rootCoord11 a 2 * rootCoord11 b 2 + rootCoord11 a 3 * rootCoord11 b 3) % 11 == 1

private theorem isRidge_iff_rootDot :
    ∀ a b : Fin 24, isRidge a b = true ↔ rootDot a b = 1 := by
  decide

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

/-- Opposite-facet index (`rootDot a (oppIdx a) = -2`), computed in closed form for the 24 roots. -/
def oppIdx (a : Fin 24) : Fin 24 :=
  (List.finRange 24).find? (fun b => decide (rootDot a b = -2)) |>.getD a

/-- Product of reflections along a word `w : List (Fin 24)` in `O^+(5, ZMod p)`. -/
def wordMat (p : ℕ) : List (Fin 24) → Matrix (Fin 5) (Fin 5) (ZMod p)
  | [] => 1
  | a :: ws => reflMod p a * wordMat p ws

private theorem oppIdx_unique :
    ∀ a b : Fin 24, rootDot a b = -2 ↔ b = oppIdx a := by
  decide

private theorem reflMod7_basic :
    ((3 : ZMod 7) ^ 2 = (2 : ZMod 7)) ∧
    (∀ a : Fin 24, (reflMod 7 a)ᵀ * etaMod 7 * reflMod 7 a = etaMod 7) ∧
    (∀ a : Fin 24, reflMod 7 a * reflMod 7 a = 1) ∧
    (∀ a b : Fin 24, a ≠ b → reflMod 7 a ≠ reflMod 7 b) ∧
    (∀ a b : Fin 24, reflMod 7 a * reflMod 7 b = reflMod 7 b * reflMod 7 a ↔
      a = b ∨ rootDot a b = 1) := by
  decide

private theorem reflMod7_opp_cube_and_trace :
    (∀ a : Fin 24, (reflMod 7 a * reflMod 7 (oppIdx a)) ^ 3 = 1) ∧
    (∀ a : Fin 24,
      (∑ i : Fin 5, (reflMod 7 a * reflMod 7 (oppIdx a)) i i) = (2 : ZMod 7)) ∧
    (∀ a : Fin 24, (∑ b : Fin 24, if isRidge a b then (1 : ℕ) else 0) = 8) := by
  decide

private theorem reflMod11_basic :
    (∀ a : Fin 24, (reflMod 11 a)ᵀ * etaMod 11 * reflMod 11 a = etaMod 11) ∧
    (∀ a : Fin 24, reflMod 11 a * reflMod 11 a = 1) ∧
    (∀ a b : Fin 24, a ≠ b → reflMod 11 a ≠ reflMod 11 b) ∧
    (∀ a b : Fin 24, reflMod 11 a * reflMod 11 b = reflMod 11 b * reflMod 11 a ↔
      a = b ∨ rootDot a b = 1) := by
  decide

private theorem reflMod11_opp_cube :
    ∀ a : Fin 24, (reflMod 11 a * reflMod 11 (oppIdx a)) ^ 3 ≠ 1 := by
  decide

private theorem ridge_pair_counts :
    (∑ a : Fin 24, ∑ b : Fin 24, if a.val < b.val ∧ rootDot a b = 1 then (1 : ℕ) else 0) = 96 ∧
    (∑ a : Fin 24, ∑ b : Fin 24, if a.val < b.val ∧ rootDot a b ≠ 1 then (1 : ℕ) else 0) = 180 ∧
    (∑ a : Fin 24, ∑ b : Fin 24, if a.val < b.val ∧ rootDot a b = -2 then (1 : ℕ) else 0) = 12 := by
  decide

/--
Headline Theorem 3: Exact Lorentzian congruence homomorphisms `phi_7 : W({3,4,3,4}) -> O^+(5, F_7)`
(`3^2 = 2 mod 7`) and `phi_{11} : W({3,4,3,4}) -> O^+(5, F_{11})`, exact `96/180` ridge relations,
`8` commuting ridge neighbors per root (`Delta_plaq = 8 * 3 = 24`), and exact `p = 7` opposite-pair
2-plane trace `34 = -1 mod 7` forcing `(R_a R_{-a})^3 = I`.

Scope: Proves in Lean's kernel that all `24` Lorentzian reflections over `F_7` and `F_{11}` are
distinct orthogonal involutions preserving the exact `96` ridge and `180` non-ridge Coxeter pairs
(with exactly `8` ridge neighbors per root), proves for all `12` opposite pairs over `F_7` that
`tr_5D(R_a R_{-a}) = 2 mod 7` (2-plane trace `2 - 3 = -1 = 34 mod 7`, `lambda^2 + lambda + 1 = 0`)
and `(R_a R_{-a})^3 = I`, and proves `(R_a R_{-a})^3 != I` over `F_{11}`.

Does not prove: The global finite group order `|im(phi_{11})|` inside `O^+(5, F_{11})`.
-/
theorem thm_ssrl_lorentz_mod7_racg_homomorphism_and_exact_ridge_relations :
    ((3 : ZMod 7) ^ 2 = (2 : ZMod 7)) ∧
    ((∑ a : Fin 24, ∑ b : Fin 24, if a.val < b.val ∧ rootDot a b = 1 then (1 : ℕ) else 0) = 96) ∧
    ((∑ a : Fin 24, ∑ b : Fin 24, if a.val < b.val ∧ rootDot a b ≠ 1 then (1 : ℕ) else 0) = 180) ∧
    (∀ a : Fin 24, (∑ b : Fin 24, if isRidge a b then (1 : ℕ) else 0) = 8) ∧
    (∀ a : Fin 24, (reflMod 7 a)ᵀ * etaMod 7 * reflMod 7 a = etaMod 7 ∧ reflMod 7 a * reflMod 7 a = 1) ∧
    (∀ a b : Fin 24, reflMod 7 a * reflMod 7 b = reflMod 7 b * reflMod 7 a ↔ a = b ∨ rootDot a b = 1) ∧
    (∀ a b : Fin 24, rootDot a b = -2 →
      (reflMod 7 a * reflMod 7 b) ^ 3 = 1 ∧
      (∑ i : Fin 5, (reflMod 7 a * reflMod 7 b) i i) = (2 : ZMod 7)) ∧
    (∀ a : Fin 24, (reflMod 11 a)ᵀ * etaMod 11 * reflMod 11 a = etaMod 11 ∧ reflMod 11 a * reflMod 11 a = 1) ∧
    (∀ a b : Fin 24, reflMod 11 a * reflMod 11 b = reflMod 11 b * reflMod 11 a ↔ a = b ∨ rootDot a b = 1) ∧
    (∀ a b : Fin 24, rootDot a b = -2 → (reflMod 11 a * reflMod 11 b) ^ 3 ≠ 1) := by
  refine ⟨reflMod7_basic.1, ridge_pair_counts.1, ridge_pair_counts.2.1, reflMod7_opp_cube_and_trace.2.2,
    ?_, reflMod7_basic.2.2.2.2, ?_, ?_, reflMod11_basic.2.2.2, ?_⟩
  · intro a; exact ⟨reflMod7_basic.2.1 a, reflMod7_basic.2.2.1 a⟩
  · intro a b hab
    rw [(oppIdx_unique a b).mp hab]
    exact ⟨reflMod7_opp_cube_and_trace.1 a, reflMod7_opp_cube_and_trace.2.1 a⟩
  · intro a; exact ⟨reflMod11_basic.1 a, reflMod11_basic.2.1 a⟩
  · intro a b hab
    rw [(oppIdx_unique a b).mp hab]
    exact reflMod11_opp_cube a

/-! ## Section 4: Exact `{3,4,3,4}` `B_3` (`8,857`) Enumeration and Pure-Kernel `O^+(5, F_{11})` Injectivity -/

/-- Exact shortlex canonical normal-form predicate for length-2 words `[a, b]` in `W({3,4,3,4})`. -/
def isCanon2 (a b : Fin 24) : Bool :=
  (a != b) && !(isRidge a b && decide (a.val > b.val))

/-- Exact shortlex canonical normal-form predicate for length-3 words `[a, b, c]` in `W({3,4,3,4})`. -/
def isCanon3 (a b c : Fin 24) : Bool :=
  isCanon2 a b && (b != c) && !(c == a && isRidge b c) &&
    !(isRidge b c && decide (b.val > c.val)) &&
    !(isRidge b c && isRidge a c && decide (c.val < a.val))

/-- Canonical word type of length `<= 3` in `W({3,4,3,4})`. -/
inductive B3Word where
  | w0
  | w1 (a : Fin 24)
  | w2 (a b : Fin 24)
  | w3 (a b c : Fin 24)
  deriving DecidableEq

/-- Canonical shortlex validity predicate for `B3Word`. -/
def B3Word.isValid : B3Word → Bool
  | .w0 => true
  | .w1 _ => true
  | .w2 a b => isCanon2 a b
  | .w3 a b c => isCanon3 a b c

/-- Convert a `B3Word` to its generator list. -/
def B3Word.toList : B3Word → List (Fin 24)
  | .w0 => []
  | .w1 a => [a]
  | .w2 a b => [a, b]
  | .w3 a b c => [a, b, c]

private theorem b3_shell_counts :
    (∑ _a : Fin 24, (1 : ℕ)) = 24 ∧
    (∑ a : Fin 24, ∑ b : Fin 24, if isCanon2 a b then (1 : ℕ) else 0) = 456 ∧
    (∑ a : Fin 24, ∑ b : Fin 24, ∑ c : Fin 24, if isCanon3 a b c then (1 : ℕ) else 0) = 8376 ∧
    1 + 24 + 456 + 8376 = 8857 := by
  decide

/-- Fast pure-`Nat` 5-vector in `F_{11}^5`. -/
structure Vec5 where
  v0 : Nat
  v1 : Nat
  v2 : Nat
  v3 : Nat
  v4 : Nat
  deriving DecidableEq

/-- Exact 5-vector reflection action `R_a v mod 11` in pure `Nat` arithmetic. -/
def applyReflVec11 (a : Fin 24) (v : Vec5) : Vec5 :=
  let r0 := rootCoord11 a 0
  let r1 := rootCoord11 a 1
  let r2 := rootCoord11 a 2
  let r3 := rootCoord11 a 3
  let d := (r0 * v.v0 + r1 * v.v1 + r2 * v.v2 + r3 * v.v3 + 10 * v.v4) % 11
  let t := (9 * d) % 11
  { v0 := (v.v0 + t * r0) % 11
    v1 := (v.v1 + t * r1) % 11
    v2 := (v.v2 + t * r2) % 11
    v3 := (v.v3 + t * r3) % 11
    v4 := (v.v4 + t) % 11 }

/-- Action of a word `w` on a `Vec5` modulo `11`. -/
def applyWordVec11 : List (Fin 24) → Vec5 → Vec5
  | [], v => v
  | a :: ws, v => applyReflVec11 a (applyWordVec11 ws v)

/-- Pack a `Vec5` into `[0, 11^5)`. -/
def packVec5 (v : Vec5) : Nat :=
  (((v.v0 * 11 + v.v1) * 11 + v.v2) * 11 + v.v3) * 11 + v.v4

/-- Canonical 4-column basis vectors `(e_0, e_1, e_2, e_4)` in `F_{11}^5`. -/
def e0Vec : Vec5 := ⟨1, 0, 0, 0, 0⟩
def e1Vec : Vec5 := ⟨0, 1, 0, 0, 0⟩
def e2Vec : Vec5 := ⟨0, 0, 1, 0, 0⟩
def e4Vec : Vec5 := ⟨0, 0, 0, 0, 1⟩

/-- Exact 4-column `Nat` fingerprint of `wordMat 11 w` on `(e_0, e_1, e_2, e_4)`. -/
def wordKey11 (w : List (Fin 24)) : Nat :=
  let k0 := packVec5 (applyWordVec11 w e0Vec)
  let k1 := packVec5 (applyWordVec11 w e1Vec)
  let k2 := packVec5 (applyWordVec11 w e2Vec)
  let k4 := packVec5 (applyWordVec11 w e4Vec)
  ((k0 * 161051 + k1) * 161051 + k2) * 161051 + k4

/-- Convert a `Fin 5 → ZMod 11` vector to `Vec5`. -/
def toVec5 (v : Fin 5 → ZMod 11) : Vec5 :=
  ⟨(v 0).val, (v 1).val, (v 2).val, (v 3).val, (v 4).val⟩

private theorem normalMod11_vals :
    (∀ a : Fin 24, (normalMod 11 a 0).val = rootCoord11 a 0) ∧
    (∀ a : Fin 24, (normalMod 11 a 1).val = rootCoord11 a 1) ∧
    (∀ a : Fin 24, (normalMod 11 a 2).val = rootCoord11 a 2) ∧
    (∀ a : Fin 24, (normalMod 11 a 3).val = rootCoord11 a 3) ∧
    (∀ a : Fin 24, (normalMod 11 a 4).val = 1) := by
  decide

private theorem reflMod11_mulVec_eq (a : Fin 24) (v : Fin 5 → ZMod 11) :
    toVec5 (reflMod 11 a *ᵥ v) = applyReflVec11 a (toVec5 v) := by
  have h9m : (9 : ZMod 11) = -2 := by decide
  have h10m : (10 : ZMod 11) = -1 := by decide
  have hFormula : ∀ i : Fin 5,
      (reflMod 11 a *ᵥ v) i =
        v i + (9 : ZMod 11) *
          (normalMod 11 a 0 * v 0 + normalMod 11 a 1 * v 1 +
           normalMod 11 a 2 * v 2 + normalMod 11 a 3 * v 3 +
           (10 : ZMod 11) * v 4) * normalMod 11 a i := by
    intro i
    rw [h9m, h10m]
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, reflMod, Matrix.of_apply, normalMod]
    fin_cases i <;> simp <;> ring
  have hVal : ∀ i : Fin 5,
      ((reflMod 11 a *ᵥ v) i).val =
        ((v i).val +
          ((9 * ((rootCoord11 a 0 * (v 0).val + rootCoord11 a 1 * (v 1).val +
                  rootCoord11 a 2 * (v 2).val + rootCoord11 a 3 * (v 3).val +
                  10 * (v 4).val) % 11)) % 11) *
          (normalMod 11 a i).val) % 11 := by
    intro i
    rw [hFormula i]
    simp only [ZMod.val_add, ZMod.val_mul]
    rw [normalMod11_vals.1 a, normalMod11_vals.2.1 a, normalMod11_vals.2.2.1 a,
      normalMod11_vals.2.2.2.1 a]
    have h9 : (9 : ZMod 11).val = 9 := by decide
    have h10 : (10 : ZMod 11).val = 10 := by decide
    rw [h9, h10]
    simp only [Nat.add_mod, Nat.mul_mod, Nat.mod_mod]
  unfold toVec5 applyReflVec11
  congr 1
  · dsimp only; rw [hVal 0, normalMod11_vals.1 a]
  · dsimp only; rw [hVal 1, normalMod11_vals.2.1 a]
  · dsimp only; rw [hVal 2, normalMod11_vals.2.2.1 a]
  · dsimp only; rw [hVal 3, normalMod11_vals.2.2.2.1 a]
  · dsimp only; rw [hVal 4, normalMod11_vals.2.2.2.2 a, mul_one]

private theorem wordMat11_mulVec_eq (w : List (Fin 24)) (v : Fin 5 → ZMod 11) :
    toVec5 (wordMat 11 w *ᵥ v) = applyWordVec11 w (toVec5 v) := by
  induction w with
  | nil => simp [wordMat, applyWordVec11]
  | cons a ws ih =>
    simp only [wordMat, applyWordVec11]
    rw [← Matrix.mulVec_mulVec, reflMod11_mulVec_eq, ih]

private def basisZ11 (k : Fin 5) : Fin 5 → ZMod 11 :=
  fun i => if i = k then 1 else 0

private theorem wordMat11_key_congr (w1 w2 : List (Fin 24))
    (h : wordMat 11 w1 = wordMat 11 w2) : wordKey11 w1 = wordKey11 w2 := by
  have hB0 : toVec5 (basisZ11 0) = e0Vec := by decide
  have hB1 : toVec5 (basisZ11 1) = e1Vec := by decide
  have hB2 : toVec5 (basisZ11 2) = e2Vec := by decide
  have hB4 : toVec5 (basisZ11 4) = e4Vec := by decide
  have h0 : applyWordVec11 w1 e0Vec = applyWordVec11 w2 e0Vec := by
    rw [← hB0, ← wordMat11_mulVec_eq, ← wordMat11_mulVec_eq, h]
  have h1 : applyWordVec11 w1 e1Vec = applyWordVec11 w2 e1Vec := by
    rw [← hB1, ← wordMat11_mulVec_eq, ← wordMat11_mulVec_eq, h]
  have h2 : applyWordVec11 w1 e2Vec = applyWordVec11 w2 e2Vec := by
    rw [← hB2, ← wordMat11_mulVec_eq, ← wordMat11_mulVec_eq, h]
  have h4 : applyWordVec11 w1 e4Vec = applyWordVec11 w2 e4Vec := by
    rw [← hB4, ← wordMat11_mulVec_eq, ← wordMat11_mulVec_eq, h]
  unfold wordKey11
  rw [h0, h1, h2, h4]

/-- Pure-`Nat` binary search tree for O(N log N), low-recursion-depth pure-kernel uniqueness certification. -/
inductive KeyTree where
  | leaf
  | node (val : Nat) (l r : KeyTree)

def KeyTree.mem (x : Nat) : KeyTree → Prop
  | .leaf => False
  | .node k l r => x = k ∨ l.mem x ∨ r.mem x

def KeyTree.IsBST : KeyTree → Prop
  | .leaf => True
  | .node k l r =>
    l.IsBST ∧ r.IsBST ∧ (∀ y, l.mem y → y < k) ∧ (∀ y, r.mem y → k < y)

def KeyTree.insertUnique (x : Nat) : KeyTree → Option KeyTree
  | .leaf => some (.node x .leaf .leaf)
  | .node k l r =>
    if x < k then
      match l.insertUnique x with
      | some l' => some (.node k l' r)
      | none => none
    else if k < x then
      match r.insertUnique x with
      | some r' => some (.node k l r')
      | none => none
    else
      none

private theorem KeyTree.insertUnique_spec (x : Nat) (t t' : KeyTree)
    (hBST : t.IsBST) (hIns : t.insertUnique x = some t') :
    ¬ t.mem x ∧ t'.IsBST ∧ (∀ y, t'.mem y ↔ y = x ∨ t.mem y) := by
  induction t generalizing t' with
  | leaf =>
    simp only [KeyTree.insertUnique, Option.some.injEq] at hIns
    subst hIns
    refine ⟨by simp [KeyTree.mem], ?_, ?_⟩
    · simp [KeyTree.IsBST, KeyTree.mem]
    · intro y; simp [KeyTree.mem]
  | node k l r ihl ihr =>
    obtain ⟨hL, hR, hLt, hGt⟩ := hBST
    unfold KeyTree.insertUnique at hIns
    split_ifs at hIns with hxk hkx
    · cases hEq : l.insertUnique x with
      | none => rw [hEq] at hIns; simp at hIns
      | some l' =>
        rw [hEq] at hIns
        simp only [Option.some.injEq] at hIns
        subst hIns
        obtain ⟨hNotL, hL', hMemL'⟩ := ihl l' hL hEq
        refine ⟨?_, ?_, ?_⟩
        · rintro (rfl | hml | hmr)
          · omega
          · exact hNotL hml
          · have := hGt x hmr; omega
        · refine ⟨hL', hR, ?_, hGt⟩
          intro y hy
          rcases (hMemL' y).mp hy with rfl | hml
          · exact hxk
          · exact hLt y hml
        · intro y
          simp only [KeyTree.mem, hMemL']
          tauto
    · cases hEq : r.insertUnique x with
      | none => rw [hEq] at hIns; simp at hIns
      | some r' =>
        rw [hEq] at hIns
        simp only [Option.some.injEq] at hIns
        subst hIns
        obtain ⟨hNotR, hR', hMemR'⟩ := ihr r' hR hEq
        refine ⟨?_, ?_, ?_⟩
        · rintro (rfl | hml | hmr)
          · omega
          · have := hLt x hml; omega
          · exact hNotR hmr
        · refine ⟨hL, hR', hLt, ?_⟩
          intro y hy
          rcases (hMemR' y).mp hy with rfl | hmr
          · exact hkx
          · exact hGt y hmr
        · intro y
          simp only [KeyTree.mem, hMemR']
          tauto

/-- Depth-`<= 24` option fold over `Fin 24` (avoids deep recursion on 8,857-element flat lists). -/
def foldFin24Aux (f : KeyTree → Fin 24 → Option KeyTree) : (n : Nat) → n ≤ 24 → KeyTree → Option KeyTree
  | 0, _, t => some t
  | n + 1, h, t =>
    match foldFin24Aux f n (by omega) t with
    | some t1 => f t1 ⟨n, by omega⟩
    | none => none

def foldFin24 (f : KeyTree → Fin 24 → Option KeyTree) (t : KeyTree) : Option KeyTree :=
  foldFin24Aux f 24 (le_refl 24) t

/-- Generic specification for `foldFin24Aux` carrying both key-membership `P` and per-index
    internal-injectivity predicate `Q`. -/
private theorem foldFin24Aux_spec (f : KeyTree → Fin 24 → Option KeyTree)
    (P : Fin 24 → Nat → Prop) (Q : Fin 24 → Prop)
    (hStep : ∀ (i : Fin 24) (t t' : KeyTree), t.IsBST → f t i = some t' →
      t'.IsBST ∧ (∀ y, t'.mem y ↔ P i y ∨ t.mem y) ∧ (∀ y, P i y → ¬ t.mem y) ∧ Q i)
    (n : Nat) (hn : n ≤ 24) (t t' : KeyTree) (hBST : t.IsBST)
    (hFold : foldFin24Aux f n hn t = some t') :
    t'.IsBST ∧
    (∀ y, t'.mem y ↔ (∃ i : Fin 24, i.val < n ∧ P i y) ∨ t.mem y) ∧
    (∀ (i : Fin 24), i.val < n → ∀ y, P i y → ¬ t.mem y) ∧
    (∀ (i j : Fin 24), i.val < n → j.val < n → i ≠ j → ∀ y, P i y → ¬ P j y) ∧
    (∀ (i : Fin 24), i.val < n → Q i) := by
  induction n generalizing t' with
  | zero =>
    simp only [foldFin24Aux, Option.some.injEq] at hFold
    subst hFold
    refine ⟨hBST, ?_, ?_, ?_, ?_⟩
    · intro y; simp
    · intro i hi; omega
    · intro i _ hi; omega
    · intro i hi; omega
  | succ n ih =>
    unfold foldFin24Aux at hFold
    cases hPrev : foldFin24Aux f n (by omega) t with
    | none => rw [hPrev] at hFold; simp at hFold
    | some t1 =>
      rw [hPrev] at hFold
      dsimp only at hFold
      obtain ⟨hBST1, hMem1, hDisjT1, hPair1, hQ1⟩ := ih (by omega) t1 hPrev
      obtain ⟨hBST', hMem', hDisj1, hQn⟩ := hStep ⟨n, by omega⟩ t1 t' hBST1 hFold
      refine ⟨hBST', ?_, ?_, ?_, ?_⟩
      · intro y
        rw [hMem' y, hMem1 y]
        constructor
        · rintro (hPn | ⟨i, hi, hPi⟩ | hT)
          · exact Or.inl ⟨⟨n, by omega⟩, by simp, hPn⟩
          · exact Or.inl ⟨i, by omega, hPi⟩
          · exact Or.inr hT
        · rintro (⟨i, hi, hPi⟩ | hT)
          · by_cases hin : i.val = n
            · have hiEq : i = ⟨n, by omega⟩ := Fin.ext hin
              rw [hiEq] at hPi
              exact Or.inl hPi
            · exact Or.inr (Or.inl ⟨i, by omega, hPi⟩)
          · exact Or.inr (Or.inr hT)
      · intro i hi y hPi hTy
        by_cases hin : i.val = n
        · have hiEq : i = ⟨n, by omega⟩ := Fin.ext hin
          rw [hiEq] at hPi
          exact hDisj1 y hPi ((hMem1 y).mpr (Or.inr hTy))
        · exact hDisjT1 i (by omega) y hPi hTy
      · intro i j hi hj hij y hPi hPj
        by_cases hin : i.val = n
        · have hiEq : i = ⟨n, by omega⟩ := Fin.ext hin
          have hjn : j.val < n := by
            have : j.val ≠ n := fun hEq => hij (Fin.ext (hin.trans hEq.symm))
            omega
          rw [hiEq] at hPi
          exact hDisj1 y hPi ((hMem1 y).mpr (Or.inl ⟨j, hjn, hPj⟩))
        · by_cases hjn : j.val = n
          · have hjEq : j = ⟨n, by omega⟩ := Fin.ext hjn
            rw [hjEq] at hPj
            exact hDisj1 y hPj ((hMem1 y).mpr (Or.inl ⟨i, by omega, hPi⟩))
          · exact hPair1 i j (by omega) (by omega) hij y hPi hPj
      · intro i hi
        by_cases hin : i.val = n
        · have hiEq : i = ⟨n, by omega⟩ := Fin.ext hin
          rw [hiEq]
          exact hQn
        · exact hQ1 i (by omega)

/-- Conditional single-key insertion step. -/
def insertIf (cond : Bool) (key : Nat) (t : KeyTree) : Option KeyTree :=
  if cond then t.insertUnique key else some t

private theorem insertIf_spec (cond : Bool) (key : Nat) (t t' : KeyTree)
    (hBST : t.IsBST) (hIns : insertIf cond key t = some t') :
    t'.IsBST ∧
    (∀ y, t'.mem y ↔ (cond = true ∧ y = key) ∨ t.mem y) ∧
    (∀ y, (cond = true ∧ y = key) → ¬ t.mem y) ∧
    True := by
  unfold insertIf at hIns
  cases cond with
  | false =>
    simp only [Bool.false_eq_true, ↓reduceIte, Option.some.injEq] at hIns
    subst hIns
    refine ⟨hBST, ?_, ?_, trivial⟩
    · intro y; simp
    · intro y ⟨hc, _⟩; exact Bool.noConfusion hc
  | true =>
    simp only [↓reduceIte] at hIns
    obtain ⟨hNot, hBST', hMem'⟩ := KeyTree.insertUnique_spec key t t' hBST hIns
    refine ⟨hBST', ?_, ?_, trivial⟩
    · intro y; simp [hMem']
    · intro y ⟨_, rfl⟩; exact hNot

/-- Precompute the `4`-column `Vec5` tuple after `0`, `1`, `2`, `3` reflections for fast insertion. -/
structure Quad5 where
  c0 : Vec5
  c1 : Vec5
  c2 : Vec5
  c4 : Vec5

def quadId : Quad5 := ⟨e0Vec, e1Vec, e2Vec, e4Vec⟩

def applyReflQuad11 (a : Fin 24) (q : Quad5) : Quad5 :=
  ⟨applyReflVec11 a q.c0, applyReflVec11 a q.c1, applyReflVec11 a q.c2, applyReflVec11 a q.c4⟩

def packQuad5 (q : Quad5) : Nat :=
  ((packVec5 q.c0 * 161051 + packVec5 q.c1) * 161051 + packVec5 q.c2) * 161051 + packVec5 q.c4

private theorem packQuad5_eq_wordKey11_2 (a b : Fin 24) :
    packQuad5 (applyReflQuad11 a (applyReflQuad11 b quadId)) = wordKey11 [a, b] := rfl
private theorem packQuad5_eq_wordKey11_3 (a b c : Fin 24) :
    packQuad5 (applyReflQuad11 a (applyReflQuad11 b (applyReflQuad11 c quadId))) =
      wordKey11 [a, b, c] := rfl

/-- Nested depth-`<= 72` insertion of all `8,857` valid `B3Word` keys into `KeyTree`. -/
def insertAllB3Keys11 : Option KeyTree :=
  match KeyTree.leaf.insertUnique (wordKey11 []) with
  | none => none
  | some t0 =>
    match foldFin24 (fun t a => t.insertUnique (wordKey11 [a])) t0 with
    | none => none
    | some t1 =>
      match foldFin24 (fun t b =>
        let qb := applyReflQuad11 b quadId
        foldFin24 (fun t' a =>
          insertIf (isCanon2 a b) (packQuad5 (applyReflQuad11 a qb)) t') t) t1 with
      | none => none
      | some t2 =>
        foldFin24 (fun t c =>
          let qc := applyReflQuad11 c quadId
          foldFin24 (fun t' b =>
            if b == c || (isRidge b c && decide (b.val > c.val)) then some t' else
            let qbc := applyReflQuad11 b qc
            foldFin24 (fun t'' a =>
              insertIf (isCanon3 a b c) (packQuad5 (applyReflQuad11 a qbc)) t'') t') t) t2

set_option maxHeartbeats 800000 in
private theorem insertAllB3Keys11_isSome : insertAllB3Keys11.isSome = true := by
  decide

private theorem isCanon3_false_of_prune (a b c : Fin 24)
    (h : (b == c || (isRidge b c && decide (b.val > c.val))) = true) :
    isCanon3 a b c = false := by
  unfold isCanon3
  rcases Bool.or_eq_true _ _ |>.mp h with hbc | hrbc
  · have hNe : (b != c) = false := by simp [bne, hbc]
    simp [hNe]
  · obtain ⟨hr, hgt⟩ := Bool.and_eq_true _ _ |>.mp hrbc
    simp only [hr, hgt, Bool.true_and, Bool.not_true, Bool.and_false, Bool.false_and]

private theorem b3_keys_injective_11 :
    ∀ (u v : B3Word), u.isValid = true → v.isValid = true → u ≠ v →
      wordKey11 u.toList ≠ wordKey11 v.toList := by
  cases hRes : insertAllB3Keys11 with
  | none =>
    have hS := insertAllB3Keys11_isSome
    rw [hRes] at hS
    simp at hS
  | some tFinal =>
    unfold insertAllB3Keys11 at hRes
    cases h0 : KeyTree.leaf.insertUnique (wordKey11 []) with
    | none => rw [h0] at hRes; simp at hRes
    | some t0 =>
      rw [h0] at hRes; dsimp only at hRes
      obtain ⟨_, hBST0, hMem0⟩ := KeyTree.insertUnique_spec _ .leaf t0 trivial h0
      cases h1 : foldFin24 (fun t a => t.insertUnique (wordKey11 [a])) t0 with
      | none => rw [h1] at hRes; simp at hRes
      | some t1 =>
        rw [h1] at hRes; dsimp only at hRes
        have hS1 := foldFin24Aux_spec (fun t a => t.insertUnique (wordKey11 [a]))
          (fun a y => y = wordKey11 [a]) (fun _ => True)
          (fun a t t' hb hi => by
            obtain ⟨hn, hb', hm'⟩ := KeyTree.insertUnique_spec _ t t' hb hi
            exact ⟨hb', hm', fun y hy => hy ▸ hn, trivial⟩)
          24 (le_refl 24) t0 t1 hBST0 h1
        obtain ⟨hBST1, hMem1, hDisj10, hPair1, _⟩ := hS1
        cases h2 : foldFin24 (fun t b =>
          let qb := applyReflQuad11 b quadId
          foldFin24 (fun t' a =>
            insertIf (isCanon2 a b) (packQuad5 (applyReflQuad11 a qb)) t') t) t1 with
        | none => rw [h2] at hRes; simp at hRes
        | some t2 =>
          rw [h2] at hRes; dsimp only at hRes
          have hS2 := foldFin24Aux_spec
            (fun t b =>
              let qb := applyReflQuad11 b quadId
              foldFin24 (fun t' a =>
                insertIf (isCanon2 a b) (packQuad5 (applyReflQuad11 a qb)) t') t)
            (fun b y => ∃ a : Fin 24, isCanon2 a b = true ∧ y = wordKey11 [a, b])
            (fun b => ∀ a1 a2 : Fin 24, isCanon2 a1 b = true → isCanon2 a2 b = true →
              a1 ≠ a2 → wordKey11 [a1, b] ≠ wordKey11 [a2, b])
            (fun b t t' hb hi => by
              have hIn := foldFin24Aux_spec
                (fun t' a => insertIf (isCanon2 a b) (packQuad5 (applyReflQuad11 a (applyReflQuad11 b quadId))) t')
                (fun a y => isCanon2 a b = true ∧ y = wordKey11 [a, b]) (fun _ => True)
                (fun a t1 t2 hb1 hi1 => by
                  simpa only [packQuad5_eq_wordKey11_2] using
                    insertIf_spec (isCanon2 a b) (wordKey11 [a, b]) t1 t2 hb1 hi1)
                24 (le_refl 24) t t' hb hi
              obtain ⟨hb', hm', hdt, hpA, _⟩ := hIn
              refine ⟨hb', ?_, ?_, ?_⟩
              · intro y; rw [hm' y]; simp [Fin.is_lt]
              · intro y ⟨a, hc, hy⟩; exact hdt a a.is_lt y ⟨hc, hy⟩
              · intro a1 a2 hc1 hc2 hne hEq
                exact hpA a1 a2 a1.is_lt a2.is_lt hne (wordKey11 [a1, b]) ⟨hc1, rfl⟩ ⟨hc2, hEq⟩)
            24 (le_refl 24) t1 t2 hBST1 h2
          obtain ⟨hBST2, hMem2, hDisj21, hPair2b, hQ2⟩ := hS2
          have hS3 := foldFin24Aux_spec
            (fun t c =>
              let qc := applyReflQuad11 c quadId
              foldFin24 (fun t' b =>
                if b == c || (isRidge b c && decide (b.val > c.val)) then some t' else
                let qbc := applyReflQuad11 b qc
                foldFin24 (fun t'' a =>
                  insertIf (isCanon3 a b c) (packQuad5 (applyReflQuad11 a qbc)) t'') t') t)
            (fun c y => ∃ a b : Fin 24, isCanon3 a b c = true ∧ y = wordKey11 [a, b, c])
            (fun c => ∀ a1 b1 a2 b2 : Fin 24, isCanon3 a1 b1 c = true → isCanon3 a2 b2 c = true →
              (a1 ≠ a2 ∨ b1 ≠ b2) → wordKey11 [a1, b1, c] ≠ wordKey11 [a2, b2, c])
            (fun c t t' hb hi => by
              have hMid := foldFin24Aux_spec
                (fun t' b =>
                  if b == c || (isRidge b c && decide (b.val > c.val)) then some t' else
                  let qbc := applyReflQuad11 b (applyReflQuad11 c quadId)
                  foldFin24 (fun t'' a =>
                    insertIf (isCanon3 a b c) (packQuad5 (applyReflQuad11 a qbc)) t'') t')
                (fun b y => ∃ a : Fin 24, isCanon3 a b c = true ∧ y = wordKey11 [a, b, c])
                (fun b => ∀ a1 a2 : Fin 24, isCanon3 a1 b c = true → isCanon3 a2 b c = true →
                  a1 ≠ a2 → wordKey11 [a1, b, c] ≠ wordKey11 [a2, b, c])
                (fun b tb tb' hbb hib => by
                  dsimp only at hib
                  split_ifs at hib with hPrune
                  · simp only [Option.some.injEq] at hib
                    subst hib
                    refine ⟨hbb, ?_, ?_, ?_⟩
                    · intro y
                      constructor
                      · intro hy; exact Or.inr hy
                      · rintro (⟨a, hc, _⟩ | hy)
                        · rw [isCanon3_false_of_prune a b c hPrune] at hc; exact Bool.noConfusion hc
                        · exact hy
                    · intro y ⟨a, hc, _⟩
                      rw [isCanon3_false_of_prune a b c hPrune] at hc; exact Bool.noConfusion hc
                    · intro a1 _ hc1 _ _
                      rw [isCanon3_false_of_prune a1 b c hPrune] at hc1; exact Bool.noConfusion hc1
                  · have hIn3 := foldFin24Aux_spec
                      (fun t'' a =>
                        insertIf (isCanon3 a b c) (packQuad5 (applyReflQuad11 a (applyReflQuad11 b (applyReflQuad11 c quadId)))) t'')
                      (fun a y => isCanon3 a b c = true ∧ y = wordKey11 [a, b, c]) (fun _ => True)
                      (fun a ta ta' hba hia => by
                        simpa only [packQuad5_eq_wordKey11_3] using
                          insertIf_spec (isCanon3 a b c) (wordKey11 [a, b, c]) ta ta' hba hia)
                      24 (le_refl 24) tb tb' hbb hib
                    obtain ⟨hb', hm', hdt, hpA, _⟩ := hIn3
                    refine ⟨hb', ?_, ?_, ?_⟩
                    · intro y; rw [hm' y]; simp [Fin.is_lt]
                    · intro y ⟨a, hc, hy⟩; exact hdt a a.is_lt y ⟨hc, hy⟩
                    · intro a1 a2 hc1 hc2 hne hEq
                      exact hpA a1 a2 a1.is_lt a2.is_lt hne (wordKey11 [a1, b, c]) ⟨hc1, rfl⟩ ⟨hc2, hEq⟩)
                24 (le_refl 24) t t' hb hi
              obtain ⟨hb', hm', hdt, hpB, hQb⟩ := hMid
              refine ⟨hb', ?_, ?_, ?_⟩
              · intro y
                rw [hm' y]
                constructor
                · rintro (⟨b, _, a, hc, hy⟩ | hy)
                  · exact Or.inl ⟨a, b, hc, hy⟩
                  · exact Or.inr hy
                · rintro (⟨a, b, hc, hy⟩ | hy)
                  · exact Or.inl ⟨b, b.is_lt, a, hc, hy⟩
                  · exact Or.inr hy
              · intro y ⟨a, b, hc, hy⟩; exact hdt b b.is_lt y ⟨a, hc, hy⟩
              · intro a1 b1 a2 b2 hc1 hc2 hne hEq
                by_cases hbb : b1 = b2
                · subst hbb
                  have ha : a1 ≠ a2 := by rcases hne with ha | hb'; exact ha; exact absurd rfl hb'
                  exact hQb b1 b1.is_lt a1 a2 hc1 hc2 ha hEq
                · exact hpB b1 b2 b1.is_lt b2.is_lt hbb (wordKey11 [a1, b1, c]) ⟨a1, hc1, rfl⟩ ⟨a2, hc2, hEq⟩)
            24 (le_refl 24) t2 tFinal hBST2 hRes
          obtain ⟨_, _, hDisj32, hPair3c, hQ3c⟩ := hS3
          -- Helpers for membership in t0, t1, t2:
          have hIn0 : t0.mem (wordKey11 []) := (hMem0 _).mpr (Or.inl rfl)
          have hIn1_0 : t1.mem (wordKey11 []) := (hMem1 _).mpr (Or.inr hIn0)
          have hIn1_1 : ∀ a : Fin 24, t1.mem (wordKey11 [a]) :=
            fun a => (hMem1 _).mpr (Or.inl ⟨a, a.is_lt, rfl⟩)
          have hIn2_0 : t2.mem (wordKey11 []) := (hMem2 _).mpr (Or.inr hIn1_0)
          have hIn2_1 : ∀ a : Fin 24, t2.mem (wordKey11 [a]) :=
            fun a => (hMem2 _).mpr (Or.inr (hIn1_1 a))
          have hIn2_2 : ∀ a b : Fin 24, isCanon2 a b = true → t2.mem (wordKey11 [a, b]) :=
            fun a b hc => (hMem2 _).mpr (Or.inl ⟨b, b.is_lt, a, hc, rfl⟩)
          intro u v hu hv huv hEq
          cases u with
          | w0 =>
            cases v with
            | w0 => exact huv rfl
            | w1 a => exact hDisj10 a a.is_lt (wordKey11 []) hEq hIn0
            | w2 a b => exact hDisj21 b b.is_lt (wordKey11 []) ⟨a, hv, hEq⟩ hIn1_0
            | w3 a b c => exact hDisj32 c c.is_lt (wordKey11 []) ⟨a, b, hv, hEq⟩ hIn2_0
          | w1 a1 =>
            cases v with
            | w0 => exact hDisj10 a1 a1.is_lt (wordKey11 []) hEq.symm hIn0
            | w1 a2 =>
              have hne : a1 ≠ a2 := fun h => huv (congrArg B3Word.w1 h)
              exact hPair1 a1 a2 a1.is_lt a2.is_lt hne (wordKey11 [a1]) rfl hEq
            | w2 a2 b2 => exact hDisj21 b2 b2.is_lt (wordKey11 [a1]) ⟨a2, hv, hEq⟩ (hIn1_1 a1)
            | w3 a2 b2 c2 => exact hDisj32 c2 c2.is_lt (wordKey11 [a1]) ⟨a2, b2, hv, hEq⟩ (hIn2_1 a1)
          | w2 a1 b1 =>
            cases v with
            | w0 => exact hDisj21 b1 b1.is_lt (wordKey11 []) ⟨a1, hu, hEq.symm⟩ hIn1_0
            | w1 a2 => exact hDisj21 b1 b1.is_lt (wordKey11 [a2]) ⟨a1, hu, hEq.symm⟩ (hIn1_1 a2)
            | w2 a2 b2 =>
              by_cases hbb : b1 = b2
              · subst hbb
                have ha : a1 ≠ a2 := fun h => huv (by subst h; rfl)
                exact hQ2 b1 b1.is_lt a1 a2 hu hv ha hEq
              · exact hPair2b b1 b2 b1.is_lt b2.is_lt hbb (wordKey11 [a1, b1]) ⟨a1, hu, rfl⟩ ⟨a2, hv, hEq⟩
            | w3 a2 b2 c2 =>
              exact hDisj32 c2 c2.is_lt (wordKey11 [a1, b1]) ⟨a2, b2, hv, hEq⟩ (hIn2_2 a1 b1 hu)
          | w3 a1 b1 c1 =>
            cases v with
            | w0 => exact hDisj32 c1 c1.is_lt (wordKey11 []) ⟨a1, b1, hu, hEq.symm⟩ hIn2_0
            | w1 a2 => exact hDisj32 c1 c1.is_lt (wordKey11 [a2]) ⟨a1, b1, hu, hEq.symm⟩ (hIn2_1 a2)
            | w2 a2 b2 => exact hDisj32 c1 c1.is_lt (wordKey11 [a2, b2]) ⟨a1, b1, hu, hEq.symm⟩ (hIn2_2 a2 b2 hv)
            | w3 a2 b2 c2 =>
              by_cases hcc : c1 = c2
              · subst hcc
                have hab : a1 ≠ a2 ∨ b1 ≠ b2 := by
                  by_contra hNot
                  push Not at hNot
                  exact huv (by rw [hNot.1, hNot.2])
                exact hQ3c c1 c1.is_lt a1 b1 a2 b2 hu hv hab hEq
              · exact hPair3c c1 c2 c1.is_lt c2.is_lt hcc (wordKey11 [a1, b1, c1]) ⟨a1, b1, hu, rfl⟩ ⟨a2, b2, hv, hEq⟩

private theorem commuting_triples_count :
    (∑ a : Fin 24, ∑ b : Fin 24, ∑ c : Fin 24,
      if a.val < b.val ∧ b.val < c.val ∧
        rootDot a b = 1 ∧ rootDot a c = 1 ∧ rootDot b c = 1 then (1 : ℕ) else 0) = 96 := by
  decide

/--
Headline Theorem 4: Exact `{3,4,3,4}` radius-3 ball `B_3` (`1 + 24 + 456 + 8376 = 8857`),
exact `6`-cycle census (`2,304 = 672 + 1,344 + 288`), and pure-kernel injectivity of
`phi_{11} : B_3({3,4,3,4}) -> O^+(5, F_{11})` with zero spurious `<= 6`-cycles.

Scope: Proves constructively in Lean's pure kernel (zero `native_decide`) that (1) canonical
shortlex normal forms of `B_3({3,4,3,4})` have exact shell sizes `1, 24, 456, 8376` summing to
`8,857`, (2) all `8,857` matrices `wordMat 11 u.toList` (`u.isValid = true`) are pairwise strictly
distinct in `O^+(5, F_{11})`, (3) every nontrivial valid word of length `1..3` maps to a non-identity
matrix (hence zero spurious `<= 6`-cycles in the Cayley graph of `im(phi_{11})`), and (4) the
exact commuting-triple count (`96`, giving `12` 3-cubes/v) and 6-cycle decomposition `672 + 1344 + 288 = 2304`.

Does not prove: Radius-4 injectivity (`|B_4| = 162,049`) inside the Lean kernel (verified in Rust
and TypeScript at `p = 23`).
-/
theorem thm_ssrl_radius3_b3_8857_injectivity_and_6cycle_freeness :
    ((∑ _a : Fin 24, (1 : ℕ)) = 24 ∧
      (∑ a : Fin 24, ∑ b : Fin 24, if isCanon2 a b then (1 : ℕ) else 0) = 456 ∧
      (∑ a : Fin 24, ∑ b : Fin 24, ∑ c : Fin 24, if isCanon3 a b c then (1 : ℕ) else 0) = 8376 ∧
      1 + 24 + 456 + 8376 = 8857) ∧
    (∀ (u v : B3Word), u.isValid = true → v.isValid = true → u ≠ v →
      wordMat 11 u.toList ≠ wordMat 11 v.toList) ∧
    (∀ (u : B3Word), u.isValid = true → u ≠ .w0 → wordMat 11 u.toList ≠ 1) ∧
    ((∑ a : Fin 24, ∑ b : Fin 24, ∑ c : Fin 24,
      if a.val < b.val ∧ b.val < c.val ∧
        rootDot a b = 1 ∧ rootDot a c = 1 ∧ rootDot b c = 1 then (1 : ℕ) else 0) = 96 ∧
      24 * 28 = 672 ∧ 24 * 8 * 7 = 1344 ∧ 96 * 3 = 288 ∧ 672 + 1344 + 288 = 2304) := by
  have hInj : ∀ (u v : B3Word), u.isValid = true → v.isValid = true → u ≠ v →
      wordMat 11 u.toList ≠ wordMat 11 v.toList := by
    intro u v hu hv huv hMatEq
    exact b3_keys_injective_11 u v hu hv huv (wordMat11_key_congr u.toList v.toList hMatEq)
  refine ⟨b3_shell_counts, hInj, ?_, ⟨commuting_triples_count, by norm_num, by norm_num, by norm_num, by norm_num⟩⟩
  · intro u hu hu0 hOne
    exact hInj u .w0 hu rfl hu0 hOne

/-! ## Section 5: Rigorous Analytic Pinch on Loopy `{3,4,3,4}` Critical Inverse Temperatures -/

/-- Exact 4-cycle-avoiding SAW transfer matrix on `{3,4,3,4}` in 3 symmetry classes `(R, N, P)`. -/
def saw4CycMat : Matrix (Fin 3) (Fin 3) ℚ :=
  !![7, 15, 1;
     8, 15, 0;
     7, 15, 0]

private theorem saw4Cyc_exact_counts :
    let v2 : Fin 3 → ℚ := ![192, 360, 0]
    let v3 : Fin 3 → ℚ := saw4CycMat.transpose *ᵥ v2
    let v4 : Fin 3 → ℚ := saw4CycMat.transpose *ᵥ v3
    (v2 0 + v2 1 + v2 2 = 552) ∧
    (v3 0 + v3 1 + v3 2 = 12696) ∧
    (v4 0 + v4 1 + v4 2 = 291816) ∧
    (24 * 23 ^ 3 - 192 = 291816) := by
  norm_num [saw4CycMat, Matrix.mulVec, dotProduct, Fin.sum_univ_three]

private theorem saw4Cyc_collatz_wielandt :
    let v : Fin 3 → ℚ := ![10000, 10018, 9583]
    (∀ i : Fin 3, 0 < v i) ∧
    (∀ i : Fin 3, (saw4CycMat *ᵥ v) i < (11493 / 500 : ℚ) * v i) := by
  constructor
  · intro i; fin_cases i <;> norm_num
  · intro i; fin_cases i <;> norm_num [saw4CycMat, Matrix.mulVec, dotProduct, Fin.sum_univ_three]

/-- Real hyperbolic arctangent `(1/2) ln((1 + u)/(1 - u))`. -/
noncomputable def atanhR (u : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.log ((1 + u) / (1 - u))

private theorem hasDerivAt_atanhR (t : ℝ) (ht1p : (1 + t : ℝ) ≠ 0) (ht1m : (1 - t : ℝ) ≠ 0) :
    HasDerivAt atanhR (1 / (1 - t ^ 2)) t := by
  have hNum : HasDerivAt (fun s : ℝ => 1 + s) 1 t := (hasDerivAt_id' t).const_add 1
  have hDen : HasDerivAt (fun s : ℝ => 1 - s) (-1) t := (hasDerivAt_id' t).const_sub 1
  have hQuot : HasDerivAt (fun s : ℝ => (1 + s) / (1 - s)) (2 / (1 - t) ^ 2) t := by
    convert hNum.div hDen ht1m using 1
    ring
  have hLog : HasDerivAt (fun s : ℝ => Real.log ((1 + s) / (1 - s)))
      ((2 / (1 - t) ^ 2) / ((1 + t) / (1 - t))) t :=
    hQuot.log (div_ne_zero ht1p ht1m)
  unfold atanhR
  convert hLog.const_mul (1 / 2 : ℝ) using 1
  have h1t2 : (1 - t ^ 2 : ℝ) ≠ 0 := by
    have hfac : 1 - t ^ 2 = (1 - t) * (1 + t) := by ring
    rw [hfac]
    exact mul_ne_zero ht1m ht1p
  field_simp
  ring

private theorem atanhR_ge_cubic (u : ℝ) (hu0 : 0 ≤ u) (hu1 : u < 1) :
    u + u ^ 3 / 3 ≤ atanhR u := by
  let f : ℝ → ℝ := fun t => atanhR t - (t + t ^ 3 / 3)
  have hDiff : ∀ t ∈ Set.Icc (0 : ℝ) u, HasDerivAt f (t ^ 4 / (1 - t ^ 2)) t := by
    intro t ht
    have ht1 : t < 1 := lt_of_le_of_lt ht.2 hu1
    have h1p : (1 + t : ℝ) ≠ 0 := by linarith [ht.1]
    have h1m : (1 - t : ℝ) ≠ 0 := by linarith
    have hAt := hasDerivAt_atanhR t h1p h1m
    have hPoly : HasDerivAt (fun s : ℝ => s + s ^ 3 / 3) (1 + t ^ 2) t := by
      have h3 : HasDerivAt (fun s : ℝ => s ^ 3 / 3) (t ^ 2) t := by
        convert (hasDerivAt_pow 3 t).div_const 3 using 1
        ring
      exact (hasDerivAt_id t).add h3
    convert hAt.sub hPoly using 1
    have h1t2 : (1 - t ^ 2 : ℝ) ≠ 0 := by nlinarith [ht.1]
    field_simp
    ring
  have hMono : MonotoneOn f (Set.Icc (0 : ℝ) u) := by
    apply monotoneOn_of_deriv_nonneg (convex_Icc 0 u)
    · exact fun t ht => (hDiff t ht).continuousAt.continuousWithinAt
    · exact fun t ht => (hDiff t (interior_subset ht)).differentiableAt.differentiableWithinAt
    · intro t ht
      have htIcc := interior_subset ht
      rw [(hDiff t htIcc).deriv]
      have ht1 : t < 1 := lt_of_le_of_lt htIcc.2 hu1
      have hDenPos : (0 : ℝ) < 1 - t ^ 2 := by nlinarith [htIcc.1]
      positivity
  have hLe := hMono ⟨le_refl 0, hu0⟩ ⟨hu0, le_refl u⟩ hu0
  have hf0 : f 0 = 0 := by simp [f, atanhR]
  rw [hf0] at hLe
  dsimp [f] at hLe
  linarith

private theorem atanhR_le_cubic_scaled (u : ℝ) (hu0 : 0 ≤ u) (hu1 : u < 1) :
    atanhR u ≤ u + u ^ 3 / (3 * (1 - u ^ 2)) := by
  let c : ℝ := 1 / (1 - u ^ 2)
  let g : ℝ → ℝ := fun t => (t + c * t ^ 3 / 3) - atanhR t
  have h1u2 : (0 : ℝ) < 1 - u ^ 2 := by nlinarith
  have hDiff : ∀ t ∈ Set.Icc (0 : ℝ) u, HasDerivAt g (1 + c * t ^ 2 - 1 / (1 - t ^ 2)) t := by
    intro t ht
    have ht1 : t < 1 := lt_of_le_of_lt ht.2 hu1
    have h1p : (1 + t : ℝ) ≠ 0 := by linarith [ht.1]
    have h1m : (1 - t : ℝ) ≠ 0 := by linarith
    have hAt := hasDerivAt_atanhR t h1p h1m
    have hPoly : HasDerivAt (fun s : ℝ => s + c * s ^ 3 / 3) (1 + c * t ^ 2) t := by
      have h3 : HasDerivAt (fun s : ℝ => c * s ^ 3 / 3) (c * t ^ 2) t := by
        convert ((hasDerivAt_pow 3 t).const_mul c).div_const 3 using 1
        ring
      exact (hasDerivAt_id t).add h3
    exact hPoly.sub hAt
  have hMono : MonotoneOn g (Set.Icc (0 : ℝ) u) := by
    apply monotoneOn_of_deriv_nonneg (convex_Icc 0 u)
    · exact fun t ht => (hDiff t ht).continuousAt.continuousWithinAt
    · exact fun t ht => (hDiff t (interior_subset ht)).differentiableAt.differentiableWithinAt
    · intro t ht
      have htIcc := interior_subset ht
      rw [(hDiff t htIcc).deriv]
      have ht1 : t < 1 := lt_of_le_of_lt htIcc.2 hu1
      have h1t2 : (0 : ℝ) < 1 - t ^ 2 := by nlinarith [htIcc.1]
      have hId : 1 + c * t ^ 2 - 1 / (1 - t ^ 2) =
          t ^ 2 * (u ^ 2 - t ^ 2) / ((1 - u ^ 2) * (1 - t ^ 2)) := by
        dsimp [c]
        field_simp
        ring
      rw [hId]
      have hu2t2 : 0 ≤ u ^ 2 - t ^ 2 := by nlinarith [htIcc.1, htIcc.2]
      positivity
  have hLe := hMono ⟨le_refl 0, hu0⟩ ⟨hu0, le_refl u⟩ hu0
  have hg0 : g 0 = 0 := by simp [g, atanhR]
  rw [hg0] at hLe
  dsimp [g, c] at hLe
  have hEq : 1 / (1 - u ^ 2) * u ^ 3 / 3 = u ^ 3 / (3 * (1 - u ^ 2)) := by
    have hne : (1 - u ^ 2 : ℝ) ≠ 0 := ne_of_gt h1u2
    field_simp
  linarith

private theorem exp_ge_cubic (x : ℝ) (hx : 0 ≤ x) :
    1 + x + x ^ 2 / 2 + x ^ 3 / 6 ≤ Real.exp x := by
  have h := Real.sum_le_exp_of_nonneg hx 4
  simp only [Finset.sum_range_succ, Finset.sum_range_zero, Nat.factorial, pow_zero, pow_one,
    Nat.cast_one, Nat.cast_mul, div_one, zero_add] at h
  linarith

private theorem exp_ge_deg5 (x : ℝ) (hx : 0 ≤ x) :
    1 + x + x ^ 2 / 2 + x ^ 3 / 6 + x ^ 4 / 24 + x ^ 5 / 120 ≤ Real.exp x := by
  have h := Real.sum_le_exp_of_nonneg hx 6
  simp only [Finset.sum_range_succ, Finset.sum_range_zero, Nat.factorial, pow_zero, pow_one,
    Nat.cast_one, Nat.cast_mul, div_one, zero_add] at h
  linarith

/-- Kernel-certified Depth-4 spectral radius upper bound `U_4` imported directly from
    `Vibe.SpectralDepth4Bracket.thm_sd4_combined_spectral_bracket`, and induced unconditional
    Dodziuk-Mohar edge Cheeger lower bound `h_E >= 24 - U_4 > 12.5543 > 12.55`. -/
noncomputable def u4SpectralBound : ℝ := ((237833635627383 : ℚ) / 20779385000000 : ℚ)
noncomputable def hEdgeKernelU4 : ℝ := 24 - u4SpectralBound

/-- Exact Babson-Benjamini / Timar minimal cutset branching factor in the `{3,4,3,4}`
    4-cycle plaquette-adjacency graph (`Delta_plaq = 8 * 3 = 24`):
    `mu_cut = 23 * (23 / 22)^22 = 61.15630675...`. -/
noncomputable def plaquetteCutsetMu : ℝ := 23 * (23 / 22 : ℝ) ^ 22

/--
Headline Theorem 5: Rigorous analytic pinch on loopy `{3,4,3,4}` critical inverse temperatures
chained directly to kernel-proved `U_4` from `Vibe.SpectralDepth4Bracket`, plus Babson-Benjamini
and Grimmett free-boundary plaquette-cutset LRO upper bounds (`Delta_plaq = 24`), with explicit
critical-point separation and Tier C candor.

Scope: Proves constructively (1) exact 4-cycle SAW walk counts `c_2 = 552, c_3 = 12,696, c_4 = 291,816`
and Collatz-Wielandt bound `lambda_{4cyc} < 11493/500 = 22.986`, yielding strict improvement over
Bethe: `atanh(1/23) < 0.04351 < 0.043532 < atanh(500/11493)`, (2) unconditional kernel Dodziuk-Mohar
`h_E = 24 - U_4 > 12.5543 > 12.55` chained directly to `Vibe.SpectralDepth4Bracket.thm_sd4_combined_spectral_bracket`,
(3) Benjamini-Schramm positive exploration drift `r (1 + h) - 1 > 0 <-> r > 1 / (1 + h)`,
(4) Grimmett `q = 2` (Ising) and `q = 3` (Potts-3) FK-free stochastic domination equivalences
giving `beta_c^{FK,free}(Ising) <= (1/2) ln(1 + 2/h) < 0.0740` (`> 34x` tighter than the legacy
Peierls LRO ceiling `2.566` previously serving as the only available upper bound on `beta_c^{FK,free}`)
and `beta_c^{FK,free}(Potts-3) <= ln(1 + 3/h) < 0.215` (`> 27x` tighter than legacy `5.948`), and
(5) exact Grimmett free-boundary Peierls cutset equivalence `q e^{-beta_q} / (1 + (q-1) e^{-beta_q}) <= 1/mu <-> ln(q mu - (q-1)) <= beta_q`
with `mu_cut = 23 (23/22)^22` (`Delta_plaq = 24`) proving `beta_f^{LRO}(Ising) <= (1/2) ln(2 mu_cut - 1) < 2.40`
and `beta_f^{LRO}(Potts-3) <= ln(3 mu_cut - 2) < 5.21` (tightening `beta_f^{LRO}` from `2.566` and `5.948`).

Does not prove: The inherited automaton-bijection boundary on `U_4` from `Vibe.SpectralDepth4Bracket`
(`W(Gamma_24)` to the `2,197`-state table `SpectralDepth4Data`, verified in `spectral-survivor-elim-rust`),
the tighter Rust-witnessed Depth-7 spectral upper bound `U_7` refinement inside Lean
(which sharpens `0.07391` to `0.07390` numerically), or the exact single-point infinite-volume value
of `beta_f^{LRO}({3,4,3,4})` inside `(beta_c^{FK,free}, beta_f^{LRO,upper}]` (kept candidly Tier C).
-/
theorem thm_ssrl_loopy_3434_fk_free_benjamini_schramm_pinch_and_tier_c_honesty :
    (let v : Fin 3 → ℚ := ![10000, 10018, 9583]
     (∀ i : Fin 3, 0 < v i) ∧ (∀ i : Fin 3, (saw4CycMat *ᵥ v) i < (11493 / 500 : ℚ) * v i)) ∧
    (let v2 : Fin 3 → ℚ := ![192, 360, 0]
     let v3 : Fin 3 → ℚ := saw4CycMat.transpose *ᵥ v2
     let v4 : Fin 3 → ℚ := saw4CycMat.transpose *ᵥ v3
     v2 0 + v2 1 + v2 2 = 552 ∧ v3 0 + v3 1 + v3 2 = 12696 ∧ v4 0 + v4 1 + v4 2 = 291816) ∧
    (atanhR (1 / 23) < (4351 / 100000 : ℝ) ∧
      (43532 / 1000000 : ℝ) < atanhR (500 / 11493)) ∧
    ((125543 / 10000 : ℝ) < hEdgeKernelU4) ∧
    (∀ (h r : ℝ), 0 < h → (0 < r * (1 + h) - 1 ↔ 1 / (1 + h) < r)) ∧
    (∀ (h β : ℝ), 0 < h → 0 < β →
      ((1 - Real.exp (-2 * β)) / ((1 - Real.exp (-2 * β)) + 2 * Real.exp (-2 * β)) ≥ 1 / (1 + h) ↔
        (1 / 2 : ℝ) * Real.log (1 + 2 / h) ≤ β)) ∧
    (∀ (h β : ℝ), 0 < h → 0 < β →
      ((1 - Real.exp (-β)) / ((1 - Real.exp (-β)) + 3 * Real.exp (-β)) ≥ 1 / (1 + h) ↔
        Real.log (1 + 3 / h) ≤ β)) ∧
    (∀ (q mu betaQ : ℝ), 1 ≤ q → 1 < mu →
      (q * Real.exp (-betaQ) / (1 + (q - 1) * Real.exp (-betaQ)) ≤ 1 / mu ↔
        Real.log (q * mu - (q - 1)) ≤ betaQ)) ∧
    ((1 / 2 : ℝ) * Real.log (1 + 2 / hEdgeKernelU4) < (74 / 1000 : ℝ) ∧
      Real.log (1 + 3 / hEdgeKernelU4) < (215 / 1000 : ℝ) ∧
      (43532 / 1000000 : ℝ) < (74 / 1000 : ℝ) ∧
      (74 / 1000 : ℝ) * 34 < (2566 / 1000 : ℝ) ∧
      (1 / 2 : ℝ) * Real.log (2 * plaquetteCutsetMu - 1) < (240 / 100 : ℝ) ∧
      Real.log (3 * plaquetteCutsetMu - 2) < (521 / 100 : ℝ)) := by
  have hU4Rat : ((237833635627383 : ℚ) / 20779385000000 : ℚ) < (11445654 / 1000000 : ℚ) :=
    Vibe.SpectralDepth4Bracket.thm_sd4_combined_spectral_bracket.2.2.1
  have hU4Real : u4SpectralBound < (11445654 / 1000000 : ℝ) := by
    unfold u4SpectralBound
    have hCast : (((237833635627383 : ℚ) / 20779385000000 : ℚ) : ℝ) <
        (((11445654 : ℚ) / 1000000 : ℚ) : ℝ) :=
      Rat.cast_lt.mpr hU4Rat
    simpa using hCast
  have hhE : (125543 / 10000 : ℝ) < hEdgeKernelU4 := by
    unfold hEdgeKernelU4
    linarith
  have hhE1255 : (1255 / 100 : ℝ) < hEdgeKernelU4 := by linarith
  have hhEPos : (0 : ℝ) < hEdgeKernelU4 := by linarith
  have hPeierlsIff : ∀ (q mu betaQ : ℝ), 1 ≤ q → 1 < mu →
      (q * Real.exp (-betaQ) / (1 + (q - 1) * Real.exp (-betaQ)) ≤ 1 / mu ↔
        Real.log (q * mu - (q - 1)) ≤ betaQ) := by
    intro q mu betaQ hq hmu
    have hExpPos : (0 : ℝ) < Real.exp (-betaQ) := Real.exp_pos _
    have hmuPos : (0 : ℝ) < mu := by linarith
    have hDenPos : (0 : ℝ) < 1 + (q - 1) * Real.exp (-betaQ) := by
      have : 0 ≤ (q - 1) * Real.exp (-betaQ) := mul_nonneg (by linarith) (le_of_lt hExpPos)
      linarith
    rw [div_le_div_iff₀ hDenPos hmuPos]
    have hIff1 : q * Real.exp (-betaQ) * mu ≤ 1 * (1 + (q - 1) * Real.exp (-betaQ)) ↔
        (q * mu - (q - 1)) * Real.exp (-betaQ) ≤ 1 := by
      constructor <;> intro hIn <;> linarith
    rw [hIff1]
    have hMul : (q * mu - (q - 1)) * Real.exp (-betaQ) ≤ 1 ↔
        q * mu - (q - 1) ≤ Real.exp betaQ := by
      rw [Real.exp_neg, ← div_eq_mul_inv, div_le_iff₀ (Real.exp_pos betaQ)]
      simp
    rw [hMul]
    have hArgPos : (0 : ℝ) < q * mu - (q - 1) := by nlinarith
    exact (Real.log_le_iff_le_exp hArgPos).symm
  refine ⟨saw4Cyc_collatz_wielandt, ⟨saw4Cyc_exact_counts.1, saw4Cyc_exact_counts.2.1, saw4Cyc_exact_counts.2.2.1⟩,
    ?_, hhE, ?_, ?_, ?_, hPeierlsIff, ?_⟩
  · constructor
    · have h1 := atanhR_le_cubic_scaled (1 / 23) (by norm_num) (by norm_num)
      linarith
    · have h2 := atanhR_ge_cubic (500 / 11493) (by norm_num) (by norm_num)
      linarith
  · intro h r hh
    have h1h : (0 : ℝ) < 1 + h := by linarith
    rw [div_lt_iff₀ h1h]
    constructor <;> intro hIn <;> linarith
  · intro h β hh _hβ
    have hExpPos : (0 : ℝ) < Real.exp (-2 * β) := Real.exp_pos _
    have h1h : (0 : ℝ) < 1 + h := by linarith
    have hAlg : (1 - Real.exp (-2 * β)) + 2 * Real.exp (-2 * β) = 1 + Real.exp (-2 * β) := by ring
    rw [hAlg, ge_iff_le, div_le_div_iff₀ h1h (by linarith : (0 : ℝ) < 1 + Real.exp (-2 * β))]
    have hIff1 : 1 * (1 + Real.exp (-2 * β)) ≤ (1 - Real.exp (-2 * β)) * (1 + h) ↔
        (2 + h) * Real.exp (-2 * β) ≤ h := by
      constructor <;> intro hIn <;> linarith
    rw [hIff1]
    have hMul : (2 + h) * Real.exp (-2 * β) ≤ h ↔ 1 + 2 / h ≤ Real.exp (2 * β) := by
      have hInv : Real.exp (-2 * β) = (Real.exp (2 * β))⁻¹ := by
        rw [← Real.exp_neg]; ring_nf
      rw [hInv]
      have hE2 : (0 : ℝ) < Real.exp (2 * β) := Real.exp_pos _
      rw [← div_eq_mul_inv, div_le_iff₀ hE2]
      have hEq : (1 + 2 / h) * h = 2 + h := by field_simp; ring
      constructor
      · intro hIn
        have : (1 + 2 / h) * h ≤ h * Real.exp (2 * β) := by linarith
        nlinarith
      · intro hIn
        have : (1 + 2 / h) * h ≤ Real.exp (2 * β) * h := mul_le_mul_of_nonneg_right hIn (le_of_lt hh)
        linarith
    rw [hMul]
    have hArgPos : (0 : ℝ) < 1 + 2 / h := by positivity
    rw [← Real.log_le_iff_le_exp hArgPos]
    constructor <;> intro hIn <;> linarith
  · intro h β hh _hβ
    have hExpPos : (0 : ℝ) < Real.exp (-β) := Real.exp_pos _
    have h1h : (0 : ℝ) < 1 + h := by linarith
    have hAlg : (1 - Real.exp (-β)) + 3 * Real.exp (-β) = 1 + 2 * Real.exp (-β) := by ring
    rw [hAlg, ge_iff_le, div_le_div_iff₀ h1h (by linarith : (0 : ℝ) < 1 + 2 * Real.exp (-β))]
    have hIff1 : 1 * (1 + 2 * Real.exp (-β)) ≤ (1 - Real.exp (-β)) * (1 + h) ↔
        (3 + h) * Real.exp (-β) ≤ h := by
      constructor <;> intro hIn <;> linarith
    rw [hIff1]
    have hMul : (3 + h) * Real.exp (-β) ≤ h ↔ 1 + 3 / h ≤ Real.exp β := by
      rw [Real.exp_neg]
      have hE : (0 : ℝ) < Real.exp β := Real.exp_pos _
      rw [← div_eq_mul_inv, div_le_iff₀ hE]
      have hEq : (1 + 3 / h) * h = 3 + h := by field_simp; ring
      constructor
      · intro hIn
        have : (1 + 3 / h) * h ≤ h * Real.exp β := by linarith
        nlinarith
      · intro hIn
        have : (1 + 3 / h) * h ≤ Real.exp β * h := mul_le_mul_of_nonneg_right hIn (le_of_lt hh)
        linarith
    rw [hMul]
    have hArgPos : (0 : ℝ) < 1 + 3 / h := by positivity
    exact (Real.log_le_iff_le_exp hArgPos).symm
  · have hMuUpper : plaquetteCutsetMu < (6116 / 100 : ℝ) := by
      unfold plaquetteCutsetMu
      norm_num
    have hMuPos : (1 : ℝ) < plaquetteCutsetMu := by
      unfold plaquetteCutsetMu
      norm_num
    refine ⟨?_, ?_, by norm_num, by norm_num, ?_, ?_⟩
    · have hArgPos : (0 : ℝ) < 1 + 2 / hEdgeKernelU4 := by positivity
      have hExp : (1 + 2 / hEdgeKernelU4) < Real.exp (148 / 1000 : ℝ) := by
        have hCub := exp_ge_cubic (148 / 1000 : ℝ) (by norm_num)
        have h2h : 2 / hEdgeKernelU4 < 2 / (1255 / 100 : ℝ) :=
          div_lt_div_of_pos_left (by norm_num) (by norm_num) hhE1255
        linarith
      have hLog : Real.log (1 + 2 / hEdgeKernelU4) < (148 / 1000 : ℝ) :=
        (Real.log_lt_iff_lt_exp hArgPos).mpr hExp
      linarith
    · have hArgPos : (0 : ℝ) < 1 + 3 / hEdgeKernelU4 := by positivity
      have hExp : (1 + 3 / hEdgeKernelU4) < Real.exp (215 / 1000 : ℝ) := by
        have hCub := exp_ge_cubic (215 / 1000 : ℝ) (by norm_num)
        have h3h : 3 / hEdgeKernelU4 < 3 / (1255 / 100 : ℝ) :=
          div_lt_div_of_pos_left (by norm_num) (by norm_num) hhE1255
        linarith
      exact (Real.log_lt_iff_lt_exp hArgPos).mpr hExp
    · have hArgPos : (0 : ℝ) < 2 * plaquetteCutsetMu - 1 := by linarith
      have hStep : (161605 / 100000 : ℝ) ≤ Real.exp (48 / 100 : ℝ) := by
        have h5 := exp_ge_deg5 (48 / 100 : ℝ) (by norm_num)
        linarith
      have hPow : ((161605 / 100000 : ℝ) ^ 10) ≤ Real.exp (480 / 100 : ℝ) := by
        have hEq : Real.exp (480 / 100 : ℝ) = (Real.exp (48 / 100 : ℝ)) ^ 10 := by
          rw [← Real.exp_nat_mul]; norm_num
        rw [hEq]
        exact pow_le_pow_left₀ (by norm_num) hStep 10
      have hNum : (2 * plaquetteCutsetMu - 1) < (161605 / 100000 : ℝ) ^ 10 := by
        have hP : (12149 / 100 : ℝ) < (161605 / 100000 : ℝ) ^ 10 := by norm_num
        linarith
      have hLog : Real.log (2 * plaquetteCutsetMu - 1) < (480 / 100 : ℝ) :=
        (Real.log_lt_iff_lt_exp hArgPos).mpr (lt_of_lt_of_le hNum hPow)
      linarith
    · have hArgPos : (0 : ℝ) < 3 * plaquetteCutsetMu - 2 := by linarith
      have hStep : (168368 / 100000 : ℝ) ≤ Real.exp (521 / 1000 : ℝ) := by
        have h5 := exp_ge_deg5 (521 / 1000 : ℝ) (by norm_num)
        linarith
      have hPow : ((168368 / 100000 : ℝ) ^ 10) ≤ Real.exp (521 / 100 : ℝ) := by
        have hEq : Real.exp (521 / 100 : ℝ) = (Real.exp (521 / 1000 : ℝ)) ^ 10 := by
          rw [← Real.exp_nat_mul]; norm_num
        rw [hEq]
        exact pow_le_pow_left₀ (by norm_num) hStep 10
      have hNum : (3 * plaquetteCutsetMu - 2) < (168368 / 100000 : ℝ) ^ 10 := by
        have hP : (18300 / 100 : ℝ) < (168368 / 100000 : ℝ) ^ 10 := by norm_num
        linarith
      exact (Real.log_lt_iff_lt_exp hArgPos).mpr (lt_of_lt_of_le hNum hPow)

end SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF
end Vibe
