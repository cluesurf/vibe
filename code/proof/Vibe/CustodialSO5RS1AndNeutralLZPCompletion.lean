module

public import Mathlib.Data.Rat.Defs
public import Mathlib.Data.ZMod.Basic
public import Mathlib.Basic.Real.Basic

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Custodial SO(5) x U(1)_X RS1 Z_3^B SU(5) Completion and Neutral LZP Cosmology

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) Exact `SO(5) x U(1)_X` (`P_{LR}`) tree-level custodial cancellations (`T_tree = 0` from equal
    IR-brane Green's functions and `delta g_{b_L}^{tree} = 0` from `g_L = g_R`,
    `T_L^3(b_L) = T_R^3(b_L)`, `T_L^3(H) + T_R^3(H) = 0`) paired with bare non-custodial negative
    controls (`T_bare > 0`, `delta g_{b_L} < 0`), exact orthogonal decomposition of the correlated
    2D `(S, T)` PDG `Delta chi^2(S, T)` ellipse along `T_opt(S)`, algebraic proof that positive
    1-loop top-partner `Delta T_top` strictly shrinks `Delta chi^2` (whereas negative `Delta T_top`
    worsens it) and lowers `M_KK^{min}` strictly below the `T = 0` floor, plus a concrete PDG 2024
    rational anchor witness;
(2) Exact `Z_3^B` (`3B mod 9`) proton-stability preservation (`Delta B = 1, 2` forbidden; SM
    Yukawas and `Delta L = 2` Weinberg `L L H H` allowed), `SU(3)_c` color-triality reduction,
    exact `Z_3^B` Majorana-splitting obstruction (`2 * 1 != 0` and `2 * 8 != 0` in `ZMod 9`,
    forcing every `Z_3^B`-stabilized LZP to be Dirac), and coexistence of neutral LZP mass ordering
    (`c_LZP < c_colored -> m_LZP < m_colored`) on the exact leading-log 5-multiplet `SU(5)`
    unification hyperplane `7 w_Q - 5 w_u - 2 w_e - 3 (w_d - w_L) = 0` with `Z/24` witnesses for
    both `5bar_d` (`nu_L'`) and sterile `1_N` (`I(1_N) = 0`);
(3) Explicit 5D gravity EFT cutoff scaling (`N_KK^{M_5} = M_5 / (pi k)` with
    `(k / M_Pl_red)^2 (M_5 / k)^3 = 1` proving `N_KK^{M_5} >= 1 <-> M_5 / k >= pi`, that raising
    `M_5 / k` strictly lowers `k / M_Pl_red` and `M_KK` at fixed warp depth, and that `2.657 < 3.14 < pi`
    encloses the baseline `2.6562` strictly below `N_KK^{M_5} = 1`) paired with the exact flavor-alignment threshold law and
    anarchic-vs-aligned UV completion scope boundary.

Does not prove: 1-loop Passarino-Veltman Lavoura-Silva Feynman-parameter integrals, 2-loop RK4
gauge running, Bessel root evaluations, Boltzmann thermal freeze-out relic densities, or LZ 2024
nuclear-recoil direct-detection cross sections inside Lean (computed and dual-verified in compiled
pure-stdlib Rust and cross-checked in TypeScript), nor UV-complete 5D strong-coupling quantum
gravity above `M_5`.

Headline theorems:
1. `Vibe.CustodialSO5RS1AndNeutralLZPCompletion.thm_csrn_custodial_plr_and_positive_1loop_delta_t_ellipse_lowering`
2. `Vibe.CustodialSO5RS1AndNeutralLZPCompletion.thm_csrn_neutral_lzp_ordering_z3b_dirac_rigidity_and_su5_hyperplane`
3. `Vibe.CustodialSO5RS1AndNeutralLZPCompletion.thm_csrn_5d_eft_cutoff_and_flavor_alignment_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

namespace Vibe
namespace CustodialSO5RS1AndNeutralLZPCompletion

/-! ## Section 1: Custodial SO(5) x U(1)_X + P_LR Cancellations and Correlated (S, T) Ellipse Lowering -/

/-- Tree-level Peskin-Takeuchi `S` parameter in RS1 (`S_RS1 = (2 pi v^2 / M_KK^2) * (1 - 1 / L)`). -/
noncomputable def rs1STree (piVal v mKK lWarp : ℝ) : ℝ :=
  (2 * piVal * v ^ 2 / mKK ^ 2) * (1 - 1 / lWarp)

/-- AdS_5 Neumann IR-brane gauge Green's function factor `G_IR(L) = L - 1 + 1 / (2 L)`. -/
noncomputable def neumannIRGF (lWarp : ℝ) : ℝ :=
  lWarp - 1 + 1 / (2 * lWarp)

/-- Tree-level `T` parameter from left/right IR-brane gauge Green's functions (`gIR_L - gIR_R`). -/
noncomputable def custodialTFromGF (piVal v cos2W mKK gIR_L gIR_R : ℝ) : ℝ :=
  (piVal * v ^ 2 / (2 * cos2W * mKK ^ 2)) * (gIR_L - gIR_R)

/-- Tree-level non-universal `Z -> b_L bbar_L` coupling shift from `SU(2)_L x SU(2)_R` mixing. -/
noncomputable def plrDeltaGbL (cOverlap gL gR tL3b tR3b tL3H tR3H : ℝ) : ℝ :=
  cOverlap * (gL ^ 2 * tL3b * tL3H + gR ^ 2 * tR3b * tR3H)

/-- Correlated 2D `(S, T)` electroweak precision `Delta chi^2(s, t)` with correlation `rho`. -/
noncomputable def ewptDeltaChi2 (sObs sigS tObs sigT rho s t : ℝ) : ℝ :=
  let ds := (s - sObs) / sigS
  let dt := (t - tObs) / sigT
  (ds ^ 2 - 2 * rho * ds * dt + dt ^ 2) / (1 - rho ^ 2)

/-- Optimal 1-loop `T` ridge along the correlated PDG `(S, T)` major axis:
`T_opt(s) = tObs + rho * (sigT / sigS) * (s - sObs)`. -/
noncomputable def ewptOptimalT (sObs sigS tObs sigT rho s : ℝ) : ℝ :=
  tObs + rho * (sigT / sigS) * (s - sObs)

private theorem ewpt_delta_chi2_orthogonal_decomp
    (sObs sigS tObs sigT rho s t : ℝ)
    (hSigS : sigS ≠ 0) (hSigT : sigT ≠ 0) (hRho : 1 - rho ^ 2 ≠ 0) :
    ewptDeltaChi2 sObs sigS tObs sigT rho s t =
      ((s - sObs) / sigS) ^ 2 +
      ((t - ewptOptimalT sObs sigS tObs sigT rho s) / sigT) ^ 2 / (1 - rho ^ 2) := by
  unfold ewptDeltaChi2 ewptOptimalT
  field_simp [hSigS, hSigT, hRho]
  ring

private theorem ewpt_positive_dt_shrinks_and_negative_worsens
    (sObs sigS tObs sigT rho s dT : ℝ)
    (hSigS : 0 < sigS) (hSigT : 0 < sigT)
    (hRhoPos : 0 < rho) (hRhoLt1 : rho < 1)
    (hTOptPos : 0 < ewptOptimalT sObs sigS tObs sigT rho s) :
    (0 < dT → dT < 2 * ewptOptimalT sObs sigS tObs sigT rho s →
      ewptDeltaChi2 sObs sigS tObs sigT rho s dT <
      ewptDeltaChi2 sObs sigS tObs sigT rho s 0) ∧
    (dT < 0 →
      ewptDeltaChi2 sObs sigS tObs sigT rho s 0 <
      ewptDeltaChi2 sObs sigS tObs sigT rho s dT) := by
  have hOneMinusPos : 0 < 1 - rho ^ 2 := by nlinarith
  have hSigSNe : sigS ≠ 0 := ne_of_gt hSigS
  have hSigTNe : sigT ≠ 0 := ne_of_gt hSigT
  have hOneMinusNe : 1 - rho ^ 2 ≠ 0 := ne_of_gt hOneMinusPos
  have hDecompT := ewpt_delta_chi2_orthogonal_decomp sObs sigS tObs sigT rho s dT
    hSigSNe hSigTNe hOneMinusNe
  have hDecomp0 := ewpt_delta_chi2_orthogonal_decomp sObs sigS tObs sigT rho s 0
    hSigSNe hSigTNe hOneMinusNe
  have hSigT2Pos : 0 < sigT ^ 2 := by positivity
  set tOpt := ewptOptimalT sObs sigS tObs sigT rho s
  constructor
  · intro hPos hLt2
    rw [hDecompT, hDecomp0]
    have hSqLt : (dT - tOpt) ^ 2 < (0 - tOpt) ^ 2 := by nlinarith
    have hDivLt : ((dT - tOpt) / sigT) ^ 2 < ((0 - tOpt) / sigT) ^ 2 := by
      rw [div_pow, div_pow]
      exact div_lt_div_of_pos_right hSqLt hSigT2Pos
    have hDiv2 : ((dT - tOpt) / sigT) ^ 2 / (1 - rho ^ 2) <
        ((0 - tOpt) / sigT) ^ 2 / (1 - rho ^ 2) :=
      div_lt_div_of_pos_right hDivLt hOneMinusPos
    linarith
  · intro hNeg
    rw [hDecompT, hDecomp0]
    have hSqGt : (0 - tOpt) ^ 2 < (dT - tOpt) ^ 2 := by nlinarith
    have hDivGt : ((0 - tOpt) / sigT) ^ 2 < ((dT - tOpt) / sigT) ^ 2 := by
      rw [div_pow, div_pow]
      exact div_lt_div_of_pos_right hSqGt hSigT2Pos
    have hDiv2 : ((0 - tOpt) / sigT) ^ 2 / (1 - rho ^ 2) <
        ((dT - tOpt) / sigT) ^ 2 / (1 - rho ^ 2) :=
      div_lt_div_of_pos_right hDivGt hOneMinusPos
    linarith

/-- Headline Theorem 1:
(1) Exact `SO(5) x U(1)_X` (`P_{LR}`) tree-level custodial cancellations (`T_tree = 0`,
    `delta g_{b_L}^{tree} = 0`) paired with bare non-custodial negative controls (`T_bare > 0`,
    `delta g_{b_L} < 0`);
(2) Exact orthogonal decomposition of `ewptDeltaChi2` along the positive-`rho` major axis
    `T_opt(S)`, proving that positive 1-loop `Delta T_top in (0, 2 T_opt)` strictly shrinks
    `Delta chi^2(S, Delta T_top) < Delta chi^2(S, 0)`, whereas wrong-sign `Delta T_top < 0`
    strictly worsens `Delta chi^2(S, 0) < Delta chi^2(S, Delta T_top)`;
(3) Strict lowering of `M_KK^{min}` below the zero-loop `T = 0` floor: at any zero-loop 95% CL
    boundary `(mT0, sBoundary = rs1STree ... mT0 ...)` with `ewptDeltaChi2 ... sBoundary 0 = chi2Max`
    and `0 < T_opt(sBoundary)`, there exists a strictly smaller `0 < mLower < mT0` that clears the
    95% CL ellipse with `Delta T_top = T_opt(rs1STree ... mLower ...)` (`Delta chi^2 < chi2Max`);
(4) Concrete PDG 2024 rational anchor witness at `S = 0.031` verifying `T = 0` fails (`> 6`),
    positive 1-loop `Delta T_top = +0.088` passes (`< 1`), and wrong-sign `Delta T_top = -0.05`
    degrades (`> 27`). -/
theorem thm_csrn_custodial_plr_and_positive_1loop_delta_t_ellipse_lowering :
    -- 1. Custodial tree-level cancellations & bare non-custodial negative controls
    ((∀ piVal v cos2W mKK gIR : ℝ, custodialTFromGF piVal v cos2W mKK gIR gIR = 0) ∧
      (∀ piVal v cos2W mKK lWarp : ℝ,
        0 < piVal → 0 < v → 0 < cos2W → 0 < mKK → 1 < lWarp →
        0 < custodialTFromGF piVal v cos2W mKK (neumannIRGF lWarp) 0) ∧
      (∀ cOverlap gL gR tL3b tR3b tL3H tR3H : ℝ,
        gL = gR → tL3b = tR3b → tL3H + tR3H = 0 →
        plrDeltaGbL cOverlap gL gR tL3b tR3b tL3H tR3H = 0) ∧
      (∀ cOverlap gL gR : ℝ, 0 < cOverlap → 0 < gL →
        plrDeltaGbL cOverlap gL gR (-(1 / 2)) 0 (1 / 2) (-(1 / 2)) < 0)) ∧
    -- 2. Orthogonal ellipse decomposition & strict positive-Delta T shrinkage vs wrong-sign penalty
    ((∀ sObs sigS tObs sigT rho s t : ℝ,
        sigS ≠ 0 → sigT ≠ 0 → 1 - rho ^ 2 ≠ 0 →
        ewptDeltaChi2 sObs sigS tObs sigT rho s t =
          ((s - sObs) / sigS) ^ 2 +
          ((t - ewptOptimalT sObs sigS tObs sigT rho s) / sigT) ^ 2 / (1 - rho ^ 2)) ∧
      (∀ sObs sigS tObs sigT rho s dT : ℝ,
        0 < sigS → 0 < sigT → 0 < rho → rho < 1 →
        0 < ewptOptimalT sObs sigS tObs sigT rho s →
        (0 < dT → dT < 2 * ewptOptimalT sObs sigS tObs sigT rho s →
          ewptDeltaChi2 sObs sigS tObs sigT rho s dT <
          ewptDeltaChi2 sObs sigS tObs sigT rho s 0) ∧
        (dT < 0 →
          ewptDeltaChi2 sObs sigS tObs sigT rho s 0 <
          ewptDeltaChi2 sObs sigS tObs sigT rho s dT))) ∧
    -- 3. Strict M_KK^{min} lowering below the T = 0 floor when 0 < T_opt(sBoundary)
    (∀ piVal v lWarp mT0 sObs sigS tObs sigT rho chi2Max : ℝ,
      0 < piVal → 0 < v → 1 < lWarp → 0 < mT0 →
      0 < sigS → 0 < sigT → 0 < rho → rho < 1 →
      sObs < rs1STree piVal v mT0 lWarp →
      0 < ewptOptimalT sObs sigS tObs sigT rho (rs1STree piVal v mT0 lWarp) →
      ewptDeltaChi2 sObs sigS tObs sigT rho (rs1STree piVal v mT0 lWarp) 0 = chi2Max →
      ∃ mLower : ℝ,
        0 < mLower ∧ mLower < mT0 ∧
        ewptDeltaChi2 sObs sigS tObs sigT rho (rs1STree piVal v mLower lWarp)
          (ewptOptimalT sObs sigS tObs sigT rho (rs1STree piVal v mLower lWarp)) < chi2Max) ∧
    -- 4. Concrete PDG 2024 rational anchor witness (S = 0.031, S_obs = -0.01, T_obs = 0.04, rho = 0.92)
    (6 < ewptDeltaChi2 (-(1 / 100)) (7 / 100) (4 / 100) (6 / 100) (92 / 100) (31 / 1000) 0 ∧
      ewptDeltaChi2 (-(1 / 100)) (7 / 100) (4 / 100) (6 / 100) (92 / 100) (31 / 1000) (88 / 1000) < 1 ∧
      27 < ewptDeltaChi2 (-(1 / 100)) (7 / 100) (4 / 100) (6 / 100) (92 / 100) (31 / 1000) (-(5 / 100))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_, ?_⟩
    · intro piVal v cos2W mKK gIR
      unfold custodialTFromGF; ring
    · intro piVal v cos2W mKK lWarp hPi hV hC hM hL
      unfold custodialTFromGF neumannIRGF
      rw [sub_zero]
      have hLPos : 0 < lWarp := by linarith
      have hFac : 0 < lWarp - 1 + 1 / (2 * lWarp) := by
        have hInv : 0 < 1 / (2 * lWarp) := by positivity
        linarith
      positivity
    · intro cOverlap gL gR tL3b tR3b tL3H tR3H hG hTb hTH
      unfold plrDeltaGbL
      have hTR : tR3H = -tL3H := by linarith
      rw [hG, hTb, hTR]; ring
    · intro cOverlap gL gR hC hG
      unfold plrDeltaGbL
      have hG2 : 0 < gL ^ 2 := by positivity
      nlinarith
  · refine ⟨?_, ?_⟩
    · intro sObs sigS tObs sigT rho s t hS hT hR
      exact ewpt_delta_chi2_orthogonal_decomp sObs sigS tObs sigT rho s t hS hT hR
    · intro sObs sigS tObs sigT rho s dT hS hT hR0 hR1 hOpt
      exact ewpt_positive_dt_shrinks_and_negative_worsens sObs sigS tObs sigT rho s dT hS hT hR0 hR1 hOpt
  · intro piVal v lWarp mT0 sObs sigS tObs sigT rho chi2Max
      hPi hV hL hMT0 hSigS hSigT hRho0 hRho1 hSLt hTOpt hEqChi2
    set s0 := rs1STree piVal v mT0 lWarp
    have hLPos : 0 < lWarp := by linarith
    have hOneMinusL : 0 < 1 - 1 / lWarp := by
      have hInvLt : 1 / lWarp < 1 := by rw [div_lt_one hLPos]; exact hL
      linarith
    have hS0Pos : 0 < s0 := by
      change 0 < (2 * piVal * v ^ 2 / mT0 ^ 2) * (1 - 1 / lWarp)
      positivity
    have hOneMinusRho : 0 < 1 - rho ^ 2 := by nlinarith
    have hSigSNe : sigS ≠ 0 := ne_of_gt hSigS
    have hSigTNe : sigT ≠ 0 := ne_of_gt hSigT
    have hRhoNe : 1 - rho ^ 2 ≠ 0 := ne_of_gt hOneMinusRho
    have hDecomp0 := ewpt_delta_chi2_orthogonal_decomp sObs sigS tObs sigT rho s0 0
      hSigSNe hSigTNe hRhoNe
    -- Strict positive margin `margin = chi2Max - ((s0 - sObs)/sigS)^2 > 0` from `T_opt(s0) > 0`
    have hGapPos : 0 < ((0 - ewptOptimalT sObs sigS tObs sigT rho s0) / sigT) ^ 2 / (1 - rho ^ 2) := by
      have hNumPos : 0 < (0 - ewptOptimalT sObs sigS tObs sigT rho s0) ^ 2 := by nlinarith
      rw [div_pow]
      have hSigT2 : 0 < sigT ^ 2 := by positivity
      exact div_pos (div_pos hNumPos hSigT2) hOneMinusRho
    have hChi2Strict : ((s0 - sObs) / sigS) ^ 2 < chi2Max := by linarith
    -- Pick a tiny positive bump `delta > 0` so `s1 = s0 + delta` still has `((s1 - sObs)/sigS)^2 < chi2Max`
    set gap := chi2Max - ((s0 - sObs) / sigS) ^ 2
    have hGapPos' : 0 < gap := by linarith
    set d0 := (s0 - sObs) / sigS
    have hD0Pos : 0 < d0 := div_pos (by linarith) hSigS
    set epsU := min (gap / (2 * (2 * d0 + 1))) (1 / 2)
    have hEpsUPos : 0 < epsU := by
      apply lt_min
      · exact div_pos hGapPos' (by linarith)
      · norm_num
    have hEpsULeHalf : epsU ≤ 1 / 2 := min_le_right _ _
    have hEpsULeBound : epsU ≤ gap / (2 * (2 * d0 + 1)) := min_le_left _ _
    have hD1Sq : (d0 + epsU) ^ 2 < chi2Max := by
      have hDenPos : 0 < 2 * (2 * d0 + 1) := by linarith
      have hProd : epsU * (2 * (2 * d0 + 1)) ≤ gap := (le_div_iff₀ hDenPos).mp hEpsULeBound
      have hQuad : epsU * (2 * d0 + epsU) ≤ epsU * (2 * d0 + 1) := by nlinarith
      nlinarith
    -- Construct `mLower = mT0 / (1 + alpha)` where `alpha > 0` is small enough that
    -- `rs1STree mLower = s0 * (1 + alpha)^2 <= s0 + epsU * sigS`
    set alpha := min ((epsU * sigS) / (3 * s0)) (1 / 2)
    have hAlphaPos : 0 < alpha := by
      apply lt_min
      · exact div_pos (mul_pos hEpsUPos hSigS) (by linarith)
      · norm_num
    have hAlphaLeHalf : alpha ≤ 1 / 2 := min_le_right _ _
    have hAlphaLeBound : alpha ≤ (epsU * sigS) / (3 * s0) := min_le_left _ _
    set mLower := mT0 / (1 + alpha)
    have hOnePlusAlphaPos : 0 < 1 + alpha := by linarith
    have hMLowerPos : 0 < mLower := div_pos hMT0 hOnePlusAlphaPos
    have hMLowerLt : mLower < mT0 := by
      rw [div_lt_iff₀ hOnePlusAlphaPos]
      nlinarith
    refine ⟨mLower, hMLowerPos, hMLowerLt, ?_⟩
    have hDecompLow := ewpt_delta_chi2_orthogonal_decomp sObs sigS tObs sigT rho
      (rs1STree piVal v mLower lWarp)
      (ewptOptimalT sObs sigS tObs sigT rho (rs1STree piVal v mLower lWarp))
      hSigSNe hSigTNe hRhoNe
    rw [hDecompLow]
    have hZeroTerm :
        ((ewptOptimalT sObs sigS tObs sigT rho (rs1STree piVal v mLower lWarp) -
          ewptOptimalT sObs sigS tObs sigT rho (rs1STree piVal v mLower lWarp)) / sigT) ^ 2 /
          (1 - rho ^ 2) = 0 := by
      simp
    rw [hZeroTerm, add_zero]
    have hSRel : rs1STree piVal v mLower lWarp = s0 * (1 + alpha) ^ 2 := by
      change (2 * piVal * v ^ 2 / (mT0 / (1 + alpha)) ^ 2) * (1 - 1 / lWarp) =
        ((2 * piVal * v ^ 2 / mT0 ^ 2) * (1 - 1 / lWarp)) * (1 + alpha) ^ 2
      have hMT0Ne : mT0 ≠ 0 := ne_of_gt hMT0
      have hOneAlphaNe : 1 + alpha ≠ 0 := ne_of_gt hOnePlusAlphaPos
      field_simp [hMT0Ne, hOneAlphaNe]
    have hSBound : rs1STree piVal v mLower lWarp ≤ s0 + epsU * sigS := by
      rw [hSRel]
      have hProd3 : alpha * (3 * s0) ≤ epsU * sigS := (le_div_iff₀ (by linarith)).mp hAlphaLeBound
      have hQuadA : (1 + alpha) ^ 2 ≤ 1 + 3 * alpha := by nlinarith
      nlinarith
    have hDBound : (rs1STree piVal v mLower lWarp - sObs) / sigS ≤ d0 + epsU := by
      rw [div_le_iff₀ hSigS]
      have hD0Eq : d0 * sigS = s0 - sObs := div_mul_cancel₀ (s0 - sObs) hSigSNe
      calc
        rs1STree piVal v mLower lWarp - sObs ≤ (s0 + epsU * sigS) - sObs := by linarith
        _ = d0 * sigS + epsU * sigS := by linarith
        _ = (d0 + epsU) * sigS := by ring
    have hDNonneg : 0 ≤ (rs1STree piVal v mLower lWarp - sObs) / sigS := by
      apply div_nonneg
      · have hMulPos : 0 < s0 * (alpha * (2 + alpha)) := by positivity
        have hSGe : s0 ≤ rs1STree piVal v mLower lWarp := by
          rw [hSRel]
          have hExpand : s0 * (1 + alpha) ^ 2 = s0 + s0 * (alpha * (2 + alpha)) := by ring
          linarith
        linarith
      · exact le_of_lt hSigS
    have hSqLe : ((rs1STree piVal v mLower lWarp - sObs) / sigS) ^ 2 ≤ (d0 + epsU) ^ 2 := by
      exact pow_le_pow_left₀ hDNonneg hDBound 2
    exact lt_of_le_of_lt hSqLe hD1Sq
  · unfold ewptDeltaChi2
    refine ⟨by norm_num, by norm_num, by norm_num⟩

/-! ## Section 2: Z_3^B Proton Stability, Dirac Majorana Obstruction, and Neutral LZP Unification Coexistence -/

/-- Exact net `3B mod 9` charge of a bulk-split `Z_3^B` operator `(nQ, nU, nD, nL, nE, nH)`. -/
def z3bOpCharge (nQ nU nD _nL _nE _nH : ℤ) : ZMod 9 :=
  (nQ : ZMod 9) * 1 + (nU : ZMod 9) * 8 + (nD : ZMod 9) * 8

/-- Exact `SU(5)` gauge-unification Dynkin invariant `I(T_1, T_2, T_3) = T_2 - (5/12) T_1 - (7/12) T_3`. -/
def su5UnifInvariantQ (t1 t2 t3 : ℚ) : ℚ :=
  t2 - (5 / 12 : ℚ) * t1 - (7 / 12 : ℚ) * t3

/-- Exact rational Dynkin indices `(T_1, T_2, T_3)` of the five bulk-split `SU(5)` matter states plus `1_N`. -/
def dynkinQ : ℚ × ℚ × ℚ := (1 / 10, 3 / 2, 1)
def dynkinUc : ℚ × ℚ × ℚ := (4 / 5, 0, 1 / 2)
def dynkinEc : ℚ × ℚ × ℚ := (3 / 5, 0, 0)
def dynkinDc : ℚ × ℚ × ℚ := (1 / 5, 0, 1 / 2)
def dynkinL : ℚ × ℚ × ℚ := (3 / 10, 1 / 2, 0)
def dynkin1N : ℚ × ℚ × ℚ := (0, 0, 0)

/-- Exact leading-log 5-multiplet (+ `1_N`) bulk-split `SU(5)` unification shift from IR weights
`(wQ, wU, wE, wD, wL, wN)`. -/
def splitSU5UnifShiftQ (wQ wU wE wD wL wN : ℚ) : ℚ :=
  wQ * su5UnifInvariantQ dynkinQ.1 dynkinQ.2.1 dynkinQ.2.2 +
  wU * su5UnifInvariantQ dynkinUc.1 dynkinUc.2.1 dynkinUc.2.2 +
  wE * su5UnifInvariantQ dynkinEc.1 dynkinEc.2.1 dynkinEc.2.2 +
  wD * su5UnifInvariantQ dynkinDc.1 dynkinDc.2.1 dynkinDc.2.2 +
  wL * su5UnifInvariantQ dynkinL.1 dynkinL.2.1 dynkinL.2.2 +
  wN * su5UnifInvariantQ dynkin1N.1 dynkin1N.2.1 dynkin1N.2.2

/-- Headline Theorem 2:
(1) Exact `Z_3^B` proton stability (`Delta B = 1, 2` forbidden; SM Yukawas and `Delta L = 2`
    Weinberg `L L H H` allowed) and exact `SU(3)_c` color-triality reduction (`3B mod 9 = 0 <-> B mod 3 = 0`)
    plus residue exclusion of `3B = +-1 mod 9` color-singlet decay;
(2) Exact `Z_3^B` Dirac Rigidity (Majorana-Splitting Obstruction): for every `Z_3^B`-stabilized
    fermion with charge `q in {1, 8} mod 9` (covering `5bar_d` `nu_L'` and sterile `1_N`), the
    Majorana mass operator `psi psi` carries `q + q != 0 (mod 9)`, strictly forbidding Majorana
    splitting;
(3) Exact 5-multiplet (+ `1_N`) leading-log `SU(5)` unification hyperplane equivalence
    `splitSU5UnifShiftQ = 0 <-> 7 w_Q - 5 w_u - 2 w_e - 3 (w_d - w_L) = 0` with `I(1_N) = 0`,
    coexistence witnesses on the `Z/24` hyperplane for both `5bar_d` (`c_d = c_L = 3/24 < 5/24`)
    and sterile `1_N` (`c_N = 0 < 5/24`), and general strict mass ordering `m_LZP < m_colored` for
    any strictly increasing Bessel-root function `x1` and `M_KK > 0`. -/
theorem thm_csrn_neutral_lzp_ordering_z3b_dirac_rigidity_and_su5_hyperplane :
    -- 1. Z_3^B proton stability, SM Yukawas/LLHH survival, and color-triality LZP stability
    ((z3bOpCharge 3 0 0 1 0 0 ≠ 0 ∧
      z3bOpCharge 0 2 1 0 1 0 ≠ 0 ∧
      z3bOpCharge 2 (-1) 0 0 (-1) 0 ≠ 0 ∧
      z3bOpCharge 0 2 4 0 0 0 ≠ 0 ∧
      z3bOpCharge 1 1 0 0 0 1 = 0 ∧
      z3bOpCharge 1 0 1 0 0 (-1) = 0 ∧
      z3bOpCharge 0 0 0 1 1 (-1) = 0 ∧
      z3bOpCharge 0 0 0 2 0 2 = 0) ∧
      (∀ nQ nU nD : ℤ,
        ((nQ - nU - nD) % 3 = 0 →
          ((nQ - nU - nD) % 9 = 0 ↔ ((nQ - nU - nD) / 3) % 3 = 0) ∧
          (nQ - nU - nD) % 9 ≠ 1 ∧ (nQ - nU - nD) % 9 ≠ 8))) ∧
    -- 2. Exact Z_3^B Dirac rigidity: Majorana mass operator q + q != 0 (mod 9) for q = 1 or q = 8
    (∀ q : ZMod 9, (q = 1 ∨ q = 8) → q + q ≠ 0) ∧
    -- 3. Exact 5-multiplet (+ 1_N) SU(5) unification hyperplane + neutral LZP coexistence & ordering
    ((su5UnifInvariantQ dynkinDc.1 dynkinDc.2.1 dynkinDc.2.2 = -(3 / 8 : ℚ) ∧
      su5UnifInvariantQ dynkinL.1 dynkinL.2.1 dynkinL.2.2 = (3 / 8 : ℚ) ∧
      su5UnifInvariantQ dynkin1N.1 dynkin1N.2.1 dynkin1N.2.2 = 0) ∧
      (∀ wQ wU wE wD wL wN : ℚ,
        splitSU5UnifShiftQ wQ wU wE wD wL wN = 0 ↔
        7 * wQ - 5 * wU - 2 * wE - 3 * (wD - wL) = 0) ∧
      -- Reordered 5bar_d witness on exact Z/24 hyperplane: c_d = c_L = 3/24 < c_u = 5/24 < c_Q = 7/24
      (splitSU5UnifShiftQ (1 / 2 - 7 / 24) (1 / 2 - 5 / 24) (1 / 2 - 12 / 24)
        (1 / 2 - 3 / 24) (1 / 2 - 3 / 24) 0 = 0 ∧
        (3 / 24 : ℚ) < 5 / 24 ∧ (5 / 24 : ℚ) < 7 / 24) ∧
      -- Sterile 1_N witness on exact Z/24 hyperplane: c_N = 0 < c_u = 5/24, zero unification shift
      (splitSU5UnifShiftQ (1 / 2 - 7 / 24) (1 / 2 - 5 / 24) (1 / 2 - 12 / 24)
        0 0 (1 / 2 - 0) = 0 ∧
        (0 : ℚ) < 5 / 24) ∧
      -- General strict Bessel mass ordering bridge
      (∀ (x1 : ℝ → ℝ) (cLzp cCol mKK : ℝ),
        StrictMono x1 → cLzp < cCol → 0 < mKK →
        x1 cLzp * mKK < x1 cCol * mKK)) := by
  refine ⟨?_, ?_, ?_⟩
  · refine ⟨⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩, ?_⟩
    intro nQ nU nD hMod3
    refine ⟨by omega, by omega, by omega⟩
  · intro q hQ
    rcases hQ with rfl | rfl <;> decide
  · refine ⟨⟨by unfold su5UnifInvariantQ dynkinDc; norm_num,
             by unfold su5UnifInvariantQ dynkinL; norm_num,
             by unfold su5UnifInvariantQ dynkin1N; norm_num⟩, ?_, ?_, ?_, ?_⟩
    · intro wQ wU wE wD wL wN
      unfold splitSU5UnifShiftQ su5UnifInvariantQ dynkinQ dynkinUc dynkinEc dynkinDc dynkinL dynkin1N
      constructor <;> intro h <;> linarith
    · refine ⟨?_, by norm_num, by norm_num⟩
      unfold splitSU5UnifShiftQ su5UnifInvariantQ dynkinQ dynkinUc dynkinEc dynkinDc dynkinL dynkin1N
      norm_num
    · refine ⟨?_, by norm_num⟩
      unfold splitSU5UnifShiftQ su5UnifInvariantQ dynkinQ dynkinUc dynkinEc dynkinDc dynkinL dynkin1N
      norm_num
    · intro x1 cLzp cCol mKK hMono hCLt hMKK
      exact mul_lt_mul_of_pos_right (hMono hCLt) hMKK

/-! ## Section 3: Explicit 5D Gravity EFT Cutoff N_KK^{M_5} and Flavor-Alignment Scope Boundary -/

/-- Number of weakly coupled KK modes below the 5D Planck cutoff `M_5`: `N_KK^{M_5} = (M_5 / k) / pi`. -/
noncomputable def nKKBelowM5 (piVal m5OverK : ℝ) : ℝ :=
  m5OverK / piVal

/-- Tree-level RS1 kaon-mixing Wilson coefficient with bulk down-sector alignment `epsAlign`:
`|Im C_4^K| = (aBase * epsAlign) / M_KK^2`. -/
noncomputable def kaonImC4KAligned (aBase epsAlign mKK : ℝ) : ℝ :=
  (aBase * epsAlign) / mKK ^ 2

/-- Headline Theorem 3: Explicit 5D gravity EFT cutoff and flavor-alignment scope boundary:
(1) Exact 5D gravity EFT threshold `nKKBelowM5 piVal m5OverK >= 1 <-> piVal <= m5OverK`, explicit
    sub-unity conservative enclosure witness for the `M_5 / k = 2.6562 < 2.657` baseline
    (`2.657 / 3.14 < 1`), and strict monotonicity law: under the exact 5D Einstein-Hilbert identity
    `(k / M_Pl_red)^2 * (M_5 / k)^3 = 1`, raising `M_5 / k` strictly lowers `k / M_Pl_red` and
    therefore strictly lowers `M_KK = k * eps` at any fixed warp factor `eps > 0`;
(2) Exact flavor-alignment threshold law: `|Im C_4^K|(aBase, epsAlign, mKK) <= cMax` iff
    `epsAlign <= (cMax * mKK^2) / aBase`;
(3) Explicit UV-completion scope boundary: for any fixed positive `(piVal, v, mKK, lWarp, aBase, cMax)`
    with `cMax * mKK^2 < aBase` (anarchic `epsAlign = 1` excluded), the exact same `(M_KK, S_RS1)`
    and `Z_3^B` baryon-parity assignment simultaneously allow an aligned UV completion
    (`0 < epsAlign < 1`) clearing `|Im C_4^K| <= cMax` and an anarchic completion (`epsAlign = 1`)
    violating it. -/
theorem thm_csrn_5d_eft_cutoff_and_flavor_alignment_scope_boundary :
    -- 1. Exact N_KK^{M_5} >= 1 equivalence, conservative baseline 2.657 < 3.14 < pi witness, and strict M_KK trade-off
    ((∀ piVal m5OverK : ℝ, 0 < piVal →
        (1 ≤ nKKBelowM5 piVal m5OverK ↔ piVal ≤ m5OverK)) ∧
      nKKBelowM5 (314 / 100) (2657 / 1000) < 1 ∧
      (∀ kA kB rA rB eps mPlRed : ℝ,
        0 < kA → 0 < kB → 0 < rA → 0 < rB → 0 < eps → 0 < mPlRed →
        kA ^ 2 * rA ^ 3 = 1 → kB ^ 2 * rB ^ 3 = 1 → rA < rB →
        kB < kA ∧ kB * mPlRed * eps < kA * mPlRed * eps)) ∧
    -- 2. Exact flavor-alignment threshold equivalence
    (∀ aBase epsAlign mKK cMax : ℝ,
      0 < aBase → 0 < epsAlign → 0 < mKK → 0 < cMax →
      (kaonImC4KAligned aBase epsAlign mKK ≤ cMax ↔
        epsAlign ≤ (cMax * mKK ^ 2) / aBase)) ∧
    -- 3. Fixed (M_KK, S_RS1) scope boundary separating aligned vs anarchic UV completions
    (∀ piVal v mKK lWarp aBase cMax : ℝ,
      0 < piVal → 0 < v → 0 < mKK → 1 < lWarp → 0 < aBase → 0 < cMax →
      cMax * mKK ^ 2 < aBase →
      0 < rs1STree piVal v mKK lWarp ∧
      cMax < kaonImC4KAligned aBase 1 mKK ∧
      ∃ epsAlign : ℝ,
        0 < epsAlign ∧ epsAlign < 1 ∧
        kaonImC4KAligned aBase epsAlign mKK ≤ cMax) := by
  refine ⟨?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_⟩
    · intro piVal m5OverK hPi
      unfold nKKBelowM5
      rw [one_le_div hPi]
    · unfold nKKBelowM5; norm_num
    · intro kA kB rA rB eps mPlRed hkA hkB hrA hrB hEps hPl hEqA hEqB hRLt
      have hR3Lt : rA ^ 3 < rB ^ 3 := pow_lt_pow_left₀ hRLt (le_of_lt hrA) (by norm_num)
      have hKB2Pos : 0 < kB ^ 2 := sq_pos_of_pos hkB
      have hRA3Pos : 0 < rA ^ 3 := pow_pos hrA 3
      have hProdLt : kB ^ 2 * rA ^ 3 < kA ^ 2 * rA ^ 3 := by
        have h1 : kB ^ 2 * rA ^ 3 < kB ^ 2 * rB ^ 3 := mul_lt_mul_of_pos_left hR3Lt hKB2Pos
        linarith
      have hK2Lt : kB ^ 2 < kA ^ 2 := lt_of_mul_lt_mul_right hProdLt (le_of_lt hRA3Pos)
      have hKLt : kB < kA := by nlinarith
      have hScalePos : 0 < mPlRed * eps := mul_pos hPl hEps
      refine ⟨hKLt, ?_⟩
      have hMul : kB * (mPlRed * eps) < kA * (mPlRed * eps) :=
        mul_lt_mul_of_pos_right hKLt hScalePos
      linarith
  · intro aBase epsAlign mKK cMax hA hE hM hC
    unfold kaonImC4KAligned
    have hM2Pos : 0 < mKK ^ 2 := by positivity
    rw [div_le_iff₀ hM2Pos, le_div_iff₀ hA]
    constructor <;> intro h <;> linarith
  · intro piVal v mKK lWarp aBase cMax hPi hV hM hL hA hC hAnarchicFails
    have hLPos : 0 < lWarp := by linarith
    have hOneMinus : 0 < 1 - 1 / lWarp := by
      have hInv : 1 / lWarp < 1 := by rw [div_lt_one hLPos]; exact hL
      linarith
    have hM2Pos : 0 < mKK ^ 2 := by positivity
    refine ⟨by unfold rs1STree; positivity, ?_, ?_⟩
    · unfold kaonImC4KAligned
      rw [lt_div_iff₀ hM2Pos]
      linarith
    · refine ⟨(cMax * mKK ^ 2) / (2 * aBase), by positivity, ?_, ?_⟩
      · rw [div_lt_one (by positivity)]
        linarith
      · unfold kaonImC4KAligned
        rw [div_le_iff₀ hM2Pos]
        have hANe : aBase ≠ 0 := ne_of_gt hA
        have hProdPos : 0 < cMax * mKK ^ 2 := mul_pos hC hM2Pos
        have hEq : aBase * ((cMax * mKK ^ 2) / (2 * aBase)) = (cMax * mKK ^ 2) / 2 := by
          field_simp [hANe]
        linarith

end CustodialSO5RS1AndNeutralLZPCompletion
end Vibe

end
