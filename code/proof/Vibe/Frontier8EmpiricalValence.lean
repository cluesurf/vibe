module

public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Logic.Equiv.Defs
public import Vibe.FrontierUVFlavorExperience
public import Vibe.Tone
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Int.Cast.Basic
import Mathlib.Data.Int.Cast.Lemmas
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.NormNum

/-!
# Vibe Theory: Phase 8 Frontier 6 (`F-5`) — Pre-Registered Empirical Valence Protocol & Identifiability Theorems

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.FrontierUVFlavorExperience`
(`thm_f5_phenomenal_independence_no_go` and `thm_f5_valence_bridge_invariants_from_base`) with six
exact mathematical, statistical, geometric, and epistemic-boundary theorems governing Vibe's
three-axis empirical dissociation protocol:

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Formal Theorems Below; `0 sorry`, `0 axiom`,
  `0 native_decide`, `0 open Classical`, axioms strictly within `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier8.thm_f8_ev_three_axis_orthogonal_dissociation`:
     Exact 3-axis state space `(E : Bool, V : ℝ, I : ℝ)` constrained solely by the asymmetric
     structural coupling `E = false → V = 0` (no valence without experience), proving constructive
     witness separation across all 4 empirical regimes (non-experiential high-`I`, equanimous
     high-`I` neutral peace, low-`I` strong signed valence, and high-`E` / varying-`V` dissociation
     vs anesthesia) and proving NO function (and in particular NO monotone function, even on
     strictly separated intelligence levels) satisfies `V = f(I)` across experiential states.
  2. `Vibe.Frontier8.thm_f8_ev_factorial_double_dissociation_identifiability`:
     Exact `2 × 2` orthogonal factorial protocol manipulating cognitive load `I ∈ {I_lo, I_hi}`
     independently of valence induction `V ∈ {V_neg, V_pos}` with two-channel linear readouts
     `(Y_PCI, Y_aff)`: proves exact main-effect contrast recovery, exact interaction cancellation,
     exact `2 × 2` Jacobian invertibility (`det [[a_I, a_V], [b_I, b_V]] ≠ 0`), unique latent
     state recovery, and exact rank-1 null-collapse falsification (`det = 0` or `b_V = a_V = 0`
     creates an unobservable nonzero blind direction `(δI, δV) ≠ (0, 0)`).
  3. `Vibe.Frontier8.thm_f8_ev_neyman_pearson_chebyshev_power_bound`:
     Distribution-free Chebyshev Type-I/Type-II error ceiling at the symmetric midpoint decision
     rule `τ = d / 2` (rather than the likelihood-ratio Neyman-Pearson Fundamental Lemma):
     first-principles finite-distribution two-arm variance identity (`Var(X̄₁ - X̄₂) = Var(X̄₁) + Var(X̄₂) ≤ 2/n`),
     exact finite-sample Chebyshev tail bound at `τ = d / 2`,
     exact Type-I (`α_FP ≤ 8 / (n d²)`) and Type-II (`β_FN ≤ 8 / (n d²)`) error ceilings, exact
     sample-size threshold equivalence `8 / (n d²) ≤ α ↔ 8 / (α d²) ≤ n`, and constructive
     rational ceiling certification (`n ≥ ⌈8 / (α d²)⌉`) instantiated at `d ∈ {1, 4/5, 1/2}`.
  4. `Vibe.Frontier8.thm_f8_ev_signed_valence_c_odd_confound_cancellation`:
     Exact `C`-even / `C`-odd paired-stimulus decomposition `S = S_avg + Δ_V` for any involution
     `C (C x) = x`: proves 100% cancellation of EVERY `C`-even arousal/salience confound
     (`A(C x) = A x → Δ_A = 0`), 100% preservation of signed `C`-odd valence (`V(C x) = -V x → Δ_V = V`),
     exact total-variation `C`-asymmetry coupling bound `|∑ w x V x| ≤ (M / 2) ∑ |w x - w (C x)|`,
     and concrete `Vibe.Tone.DockState` instantiation cancelling arousal `A(d) = (dockCharge d)² = 576`
     down to exact `Δ_V(posDock) = +1`.
  5. `Vibe.Frontier8.thm_f8_ev_pci_valence_orthogonal_projection`:
     Exact multi-channel EEG/TMS feature-space (`ℝ^k`) orthogonal subspace theorem for symmetric
     idempotent projectors `P_PCI`, `P_val` with `P_PCI * P_val = 0` and residual `P_res = 1 - P_PCI - P_val`:
     proves exact zero cross-bleed (`P_PCI (P_val x) = 0`, `P_val (P_PCI x) = 0`), residual
     projector closure, exact Pythagorean energy decomposition
     `‖x‖² = ‖P_PCI x‖² + ‖P_val x‖² + ‖(1 - P_PCI - P_val) x‖²`, Bessel bound, exact perturbation
     isolation, and explicit `ℝ³` witness.
  6. `Vibe.Frontier8.thm_f8_ev_falsifiability_and_hard_problem_boundary`:
     Unites `Vibe.Frontier.thm_f5_phenomenal_independence_no_go` with the `2 × 2` empirical
     protocol: proves third-person double-dissociation measurements (`det ≠ 0`) STRICTLY FALSIFY
     both `V = f(I)` and `V = g(PCI)` neural-correlate collapse hypotheses, while third-person
     structural predicates CANNOT deduce first-person qualia (`isExperiential`) or polarity sign
     without the explicit `C`-odd valence bridge postulate.
- **Tier B (Pre-Registered Experimental Protocol):**
  Operational 2×2 EEG/TMS factorial design and power calibration verified in-silico in
  `test/verify/frontier8-empirical-valence-protocol.ts`.
- **Tier C (Honest Metaphysical Bridge Boundary):**
  No theorem in this module derives first-person phenomenal consciousness from third-person
  dynamics; the bridge postulate linking `C`-odd symmetry breaking to experienced valence remains
  an explicit ontological postulate outside pure structural deduction.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier8

open Matrix

/-! ## Section 1: Exact Three-Axis Independence & Orthogonal Dissociation (`E`, `V`, `I`) -/

/-- Vibe three-axis state `(E, V, I)`:
    - `exp : Bool`: presence of first-person experience (`E`),
    - `val : ℝ`: signed phenomenal valence (`V`),
    - `intel : ℝ`: task/computational intelligence (`I`). -/
structure ThreeAxisState where
  exp : Bool
  val : ℝ
  intel : ℝ

/-- Structural coupling constraint of Vibe's three-axis ontology: no valence without experience
    (`E = false → V = 0`), leaving `V` and `I` independent whenever `E = true`. -/
def ValidThreeAxis (s : ThreeAxisState) : Prop :=
  s.exp = false → s.val = 0

/-- Monotonicity predicate on `ℝ → ℝ` (either non-decreasing or non-increasing). -/
def IsMonotoneReal (f : ℝ → ℝ) : Prop :=
  (∀ x y : ℝ, x ≤ y → f x ≤ f y) ∨ (∀ x y : ℝ, x ≤ y → f y ≤ f x)

/-- Headline 1 (`F-5` — Exact 3-Axis Independence & Orthogonal Dissociation Theorem):
    For Vibe's state space `(E : Bool, V : ℝ, I : ℝ)` constrained solely by `E = false → V = 0`:
    1. All four empirical regimes are constructively inhabited by `ValidThreeAxis` states for ANY
       ordered intelligence levels `0 ≤ I_low < I_high < I_max` and ANY positive valence scales
       `0 < V_mag`, `V_neg < 0 < V_pos`:
       - high-`I`, zero-`V`, non-experiential (`E = false, V = 0, I = I_max`),
       - high-`I`, neutral-peace experiential (`E = true, V = 0, I = I_high`),
       - low-`I`, strong positive and negative valence experiential (`E = true, V = ±V_mag, I = I_low`),
       - matched-`I` REM/ketamine varying-`V` experiential (`E = true, V ∈ {V_pos, V_neg}`) vs
         deep anesthesia (`E = false, V = 0`).
    2. Asymmetric coupling: `E = false` strictly forces `V = 0`, whereas `V = 0` does NOT force
       `E = false` (witnessed by neutral peace `⟨true, 0, I_high⟩`).
    3. Exact functional non-reduction:
       - NO function `f : ℝ → ℝ` (monotone or non-monotone) satisfies `V = f(I)` across all valid
         experiential states,
       - Even on strictly separated intelligence levels `I_low < I_high < I_max`, NO monotone
         function `f : ℝ → ℝ` can interpolate the empirical valence regimes
         `(I_low, +V_mag)`, `(I_high, 0)`, `(I_max, +V_mag)` (nor `(I_low, -V_mag)`, `(I_high, 0)`,
         `(I_max, -V_mag)`),
       - NO function `g : ℝ → Bool` satisfies `E = g(I)` across all valid states. -/
theorem thm_f8_ev_three_axis_orthogonal_dissociation :
    (∀ I_low I_high I_max V_mag V_pos V_neg : ℝ,
      0 ≤ I_low → I_low < I_high → I_high < I_max →
      0 < V_mag → V_neg < 0 → 0 < V_pos →
      ∃ (s_nonExp s_peace s_lowPos s_lowNeg s_remPos s_remNeg s_anest : ThreeAxisState),
        ValidThreeAxis s_nonExp ∧ s_nonExp.exp = false ∧ s_nonExp.val = 0 ∧ s_nonExp.intel = I_max ∧
        ValidThreeAxis s_peace ∧ s_peace.exp = true ∧ s_peace.val = 0 ∧ s_peace.intel = I_high ∧
        ValidThreeAxis s_lowPos ∧ s_lowPos.exp = true ∧ s_lowPos.val = V_mag ∧
          |s_lowPos.val| = V_mag ∧ s_lowPos.intel = I_low ∧
        ValidThreeAxis s_lowNeg ∧ s_lowNeg.exp = true ∧ s_lowNeg.val = -V_mag ∧
          |s_lowNeg.val| = V_mag ∧ s_lowNeg.intel = I_low ∧
        ValidThreeAxis s_remPos ∧ s_remPos.exp = true ∧ s_remPos.val = V_pos ∧
          s_remPos.intel = I_low ∧
        ValidThreeAxis s_remNeg ∧ s_remNeg.exp = true ∧ s_remNeg.val = V_neg ∧
          s_remNeg.intel = I_low ∧
        ValidThreeAxis s_anest ∧ s_anest.exp = false ∧ s_anest.val = 0 ∧ s_anest.intel = I_low ∧
        s_remPos.val ≠ s_remNeg.val ∧
        s_peace.intel = I_high ∧ s_nonExp.intel = I_max) ∧
    ((∀ s : ThreeAxisState, ValidThreeAxis s → s.exp = false → s.val = 0) ∧
     (∃ s : ThreeAxisState, ValidThreeAxis s ∧ s.val = 0 ∧ s.exp = true)) ∧
    (∀ f : ℝ → ℝ, ¬ (∀ s : ThreeAxisState, ValidThreeAxis s → s.exp = true → s.val = f s.intel)) ∧
    (∀ I_low I_high I_max V_mag : ℝ,
      I_low < I_high → I_high < I_max → 0 < V_mag →
      ∀ f : ℝ → ℝ, IsMonotoneReal f →
        ¬ (f I_low = V_mag ∧ f I_high = 0 ∧ f I_max = V_mag) ∧
        ¬ (f I_low = -V_mag ∧ f I_high = 0 ∧ f I_max = -V_mag)) ∧
    (∀ g : ℝ → Bool, ¬ (∀ s : ThreeAxisState, ValidThreeAxis s → s.exp = g s.intel)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro I_low I_high I_max V_mag V_pos V_neg _ _ _ hVmag hVneg hVpos
    refine ⟨⟨false, 0, I_max⟩, ⟨true, 0, I_high⟩, ⟨true, V_mag, I_low⟩,
      ⟨true, -V_mag, I_low⟩, ⟨true, V_pos, I_low⟩, ⟨true, V_neg, I_low⟩,
      ⟨false, 0, I_low⟩, ?_⟩
    have hAbsPos : |V_mag| = V_mag := abs_of_pos hVmag
    have hAbsNeg : |-V_mag| = V_mag := by rw [abs_neg, hAbsPos]
    have hVne : V_pos ≠ V_neg := by linarith
    refine ⟨fun _ => rfl, rfl, rfl, rfl,
      fun h => Bool.noConfusion h, rfl, rfl, rfl,
      fun h => Bool.noConfusion h, rfl, rfl, hAbsPos, rfl,
      fun h => Bool.noConfusion h, rfl, rfl, hAbsNeg, rfl,
      fun h => Bool.noConfusion h, rfl, rfl, rfl,
      fun h => Bool.noConfusion h, rfl, rfl, rfl,
      fun _ => rfl, rfl, rfl, rfl, hVne, rfl, rfl⟩
  · refine ⟨fun _ hV hF => hV hF, ⟨⟨true, 0, 1⟩, fun h => Bool.noConfusion h, rfl, rfl⟩⟩
  · intro f hEq
    have h1 : (1 : ℝ) = f 0 := hEq ⟨true, 1, 0⟩ (fun h => Bool.noConfusion h) rfl
    have h2 : (-1 : ℝ) = f 0 := hEq ⟨true, -1, 0⟩ (fun h => Bool.noConfusion h) rfl
    linarith
  · intro I_low I_high I_max V_mag hLH hHM hV f hMono
    refine ⟨?_, ?_⟩
    · rintro ⟨h1, h2, h3⟩
      rcases hMono with hInc | hDec
      · have hLe := hInc I_low I_high (le_of_lt hLH)
        linarith
      · have hLe := hDec I_high I_max (le_of_lt hHM)
        linarith
    · rintro ⟨h1, h2, h3⟩
      rcases hMono with hInc | hDec
      · have hLe := hInc I_high I_max (le_of_lt hHM)
        linarith
      · have hLe := hDec I_low I_high (le_of_lt hLH)
        linarith
  · intro g hEq
    have hT : true = g 0 := hEq ⟨true, 0, 0⟩ (fun h => Bool.noConfusion h)
    have hF : false = g 0 := hEq ⟨false, 0, 0⟩ (fun _ => rfl)
    have hTF : true = false := hT.trans hF.symm
    exact Bool.noConfusion hTF


/-! ## Section 2: Exact `2 × 2` Factorial Double-Dissociation Statistical Identifiability -/

/-- Two-channel linear readout model for an orthogonal `2 × 2` factorial empirical protocol
    (`Y_PCI = a0 + aI * I + aV * V`, `Y_aff = b0 + bI * I + bV * V`). -/
structure ReadoutModel2x2 where
  a0 : ℝ
  aI : ℝ
  aV : ℝ
  b0 : ℝ
  bI : ℝ
  bV : ℝ

/-- PCI readout mean at latent `(I, V)`. -/
def ReadoutModel2x2.evalPCI (m : ReadoutModel2x2) (I V : ℝ) : ℝ :=
  m.a0 + m.aI * I + m.aV * V

/-- Affective / valence readout mean at latent `(I, V)`. -/
def ReadoutModel2x2.evalAff (m : ReadoutModel2x2) (I V : ℝ) : ℝ :=
  m.b0 + m.bI * I + m.bV * V

/-- `2 × 2` sensitivity Jacobian matrix `[[aI, aV], [bI, bV]]`. -/
def ReadoutModel2x2.jacobian (m : ReadoutModel2x2) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![m.aI, m.aV; m.bI, m.bV]

/-- Exact determinant `aI * bV - aV * bI` of the `2 × 2` sensitivity Jacobian. -/
def ReadoutModel2x2.det (m : ReadoutModel2x2) : ℝ :=
  m.aI * m.bV - m.aV * m.bI

/-- Explicit algebraic inverse `(1 / det) * [[bV, -aV], [-bI, aI]]` when `det ≠ 0`. -/
noncomputable def ReadoutModel2x2.jacobianInv (m : ReadoutModel2x2) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![m.bV / m.det, -m.aV / m.det; -m.bI / m.det, m.aI / m.det]

/-- Headline 2 (`F-5` — Exact Double-Dissociation Statistical Identifiability Theorem):
    For any `2 × 2` factorial protocol manipulating cognitive load `(I_lo, I_hi)` orthogonally to
    affective valence `(V_neg, V_pos)` with two-channel readout `(Y_PCI, Y_aff)`:
    1. **Exact Main-Effect Contrast Recovery & Zero Interaction:**
       The balanced `2 × 2` contrasts recover `a_I ΔI`, `a_V ΔV`, `b_I ΔI`, `b_V ΔV` identically,
       and the cross-interaction contrast vanishes identically on both channels.
    2. **Exact Rank-2 Invertibility & Unique Latent Recovery (`det ≠ 0`):**
       `Matrix.det J = a_I b_V - a_V b_I`; whenever `m.det ≠ 0`, `J⁻¹ J = J J⁻¹ = 1`, the map
       `(I, V) ↦ (Y_PCI, Y_aff)` is strictly injective, and exact closed-form inversion recovers
       `(I, V)` uniquely from `(Y_PCI, Y_aff)`.
    3. **Exact Null-Collapse Falsification Criterion (`det = 0` or rank-1 collinearity):**
       - Whenever `m.det = 0` (`a_I b_V = a_V b_I`), there exists a nonzero latent perturbation
         `(δI, δV) ≠ (0, 0)` that is COMPLETELY INVISIBLE to both channels simultaneously,
       - In particular, single-axis rank-1 collinearity (`b_I = c a_I ∧ b_V = c a_V`) forces
         `m.det = 0`, and pure valence blindness (`b_V = 0 ∧ a_V = 0`) forces `m.det = 0` with
         explicit blind valence direction `(0, 1)`. -/
theorem thm_f8_ev_factorial_double_dissociation_identifiability :
    (∀ (m : ReadoutModel2x2) (I_lo I_hi V_neg V_pos : ℝ),
      ((m.evalPCI I_hi V_pos + m.evalPCI I_hi V_neg -
        m.evalPCI I_lo V_pos - m.evalPCI I_lo V_neg) / 2 = m.aI * (I_hi - I_lo)) ∧
      ((m.evalPCI I_hi V_pos + m.evalPCI I_lo V_pos -
        m.evalPCI I_hi V_neg - m.evalPCI I_lo V_neg) / 2 = m.aV * (V_pos - V_neg)) ∧
      ((m.evalAff I_hi V_pos + m.evalAff I_hi V_neg -
        m.evalAff I_lo V_pos - m.evalAff I_lo V_neg) / 2 = m.bI * (I_hi - I_lo)) ∧
      ((m.evalAff I_hi V_pos + m.evalAff I_lo V_pos -
        m.evalAff I_hi V_neg - m.evalAff I_lo V_neg) / 2 = m.bV * (V_pos - V_neg)) ∧
      ((m.evalPCI I_hi V_pos - m.evalPCI I_hi V_neg) -
        (m.evalPCI I_lo V_pos - m.evalPCI I_lo V_neg) = 0) ∧
      ((m.evalAff I_hi V_pos - m.evalAff I_hi V_neg) -
        (m.evalAff I_lo V_pos - m.evalAff I_lo V_neg) = 0)) ∧
    (∀ m : ReadoutModel2x2,
      Matrix.det m.jacobian = m.det ∧
      (m.det ≠ 0 →
        m.jacobianInv * m.jacobian = 1 ∧
        m.jacobian * m.jacobianInv = 1 ∧
        (∀ I V : ℝ,
          (m.bV * (m.evalPCI I V - m.a0) - m.aV * (m.evalAff I V - m.b0)) / m.det = I ∧
          (-m.bI * (m.evalPCI I V - m.a0) + m.aI * (m.evalAff I V - m.b0)) / m.det = V) ∧
        (∀ I₁ V₁ I₂ V₂ : ℝ,
          m.evalPCI I₁ V₁ = m.evalPCI I₂ V₂ →
          m.evalAff I₁ V₁ = m.evalAff I₂ V₂ →
          I₁ = I₂ ∧ V₁ = V₂))) ∧
    (∀ m : ReadoutModel2x2,
      (m.det = 0 →
        ∃ δI δV : ℝ, (δI ≠ 0 ∨ δV ≠ 0) ∧
          ∀ I V : ℝ,
            m.evalPCI (I + δI) (V + δV) = m.evalPCI I V ∧
            m.evalAff (I + δI) (V + δV) = m.evalAff I V) ∧
      (∀ c : ℝ, m.bI = c * m.aI → m.bV = c * m.aV → m.det = 0) ∧
      (m.bV = 0 → m.aV = 0 →
        m.det = 0 ∧
        ∀ I V : ℝ,
          m.evalPCI I (V + 1) = m.evalPCI I V ∧
          m.evalAff I (V + 1) = m.evalAff I V)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro m I_lo I_hi V_neg V_pos
    simp only [ReadoutModel2x2.evalPCI, ReadoutModel2x2.evalAff]
    refine ⟨by ring, by ring, by ring, by ring, by ring, by ring⟩
  · intro m
    have hDet : Matrix.det m.jacobian = m.det := by
      simp [ReadoutModel2x2.jacobian, ReadoutModel2x2.det, Matrix.det_fin_two]
    refine ⟨hDet, ?_⟩
    intro hNe
    have hDetDef : m.det = m.aI * m.bV - m.aV * m.bI := rfl
    have hMulInv : m.det * m.det⁻¹ = 1 := mul_inv_cancel₀ hNe
    have hInvL : m.jacobianInv * m.jacobian = 1 := by
      ext i j
      fin_cases i <;> fin_cases j
      · simp [ReadoutModel2x2.jacobianInv, ReadoutModel2x2.jacobian,
          Matrix.mul_apply, Fin.sum_univ_two, div_eq_mul_inv]
        linear_combination hMulInv - m.det⁻¹ * hDetDef
      · simp [ReadoutModel2x2.jacobianInv, ReadoutModel2x2.jacobian,
          Matrix.mul_apply, Fin.sum_univ_two, div_eq_mul_inv]
        ring
      · simp [ReadoutModel2x2.jacobianInv, ReadoutModel2x2.jacobian,
          Matrix.mul_apply, Fin.sum_univ_two, div_eq_mul_inv]
        ring
      · simp [ReadoutModel2x2.jacobianInv, ReadoutModel2x2.jacobian,
          Matrix.mul_apply, Fin.sum_univ_two, div_eq_mul_inv]
        linear_combination hMulInv - m.det⁻¹ * hDetDef
    have hInvR : m.jacobian * m.jacobianInv = 1 := by
      ext i j
      fin_cases i <;> fin_cases j
      · simp [ReadoutModel2x2.jacobianInv, ReadoutModel2x2.jacobian,
          Matrix.mul_apply, Fin.sum_univ_two, div_eq_mul_inv]
        linear_combination hMulInv - m.det⁻¹ * hDetDef
      · simp [ReadoutModel2x2.jacobianInv, ReadoutModel2x2.jacobian,
          Matrix.mul_apply, Fin.sum_univ_two, div_eq_mul_inv]
        ring
      · simp [ReadoutModel2x2.jacobianInv, ReadoutModel2x2.jacobian,
          Matrix.mul_apply, Fin.sum_univ_two, div_eq_mul_inv]
        ring
      · simp [ReadoutModel2x2.jacobianInv, ReadoutModel2x2.jacobian,
          Matrix.mul_apply, Fin.sum_univ_two, div_eq_mul_inv]
        linear_combination hMulInv - m.det⁻¹ * hDetDef
    have hRecover : ∀ I V : ℝ,
        (m.bV * (m.evalPCI I V - m.a0) - m.aV * (m.evalAff I V - m.b0)) / m.det = I ∧
        (-m.bI * (m.evalPCI I V - m.a0) + m.aI * (m.evalAff I V - m.b0)) / m.det = V := by
      intro I V
      simp only [ReadoutModel2x2.evalPCI, ReadoutModel2x2.evalAff, div_eq_mul_inv]
      refine ⟨?_, ?_⟩
      · linear_combination I * hMulInv - I * m.det⁻¹ * hDetDef
      · linear_combination V * hMulInv - V * m.det⁻¹ * hDetDef
    refine ⟨hInvL, hInvR, hRecover, ?_⟩
    intro I₁ V₁ I₂ V₂ hP hA
    have h1 := hRecover I₁ V₁
    have h2 := hRecover I₂ V₂
    rw [hP, hA] at h1
    exact ⟨h1.1.symm.trans h2.1, h1.2.symm.trans h2.2⟩
  · intro m
    refine ⟨?_, ?_, ?_⟩
    · intro hDet0
      by_cases hA : m.aI = 0 ∧ m.aV = 0
      · by_cases hB : m.bI = 0 ∧ m.bV = 0
        · refine ⟨1, 0, Or.inl one_ne_zero, fun I V => ?_⟩
          simp only [ReadoutModel2x2.evalPCI, ReadoutModel2x2.evalAff, hA.1, hA.2, hB.1, hB.2]
          exact ⟨by ring, by ring⟩
        · refine ⟨-m.bV, m.bI, ?_, fun I V => ?_⟩
          · by_cases hbV : m.bV = 0
            · right
              intro hbI
              exact hB ⟨hbI, hbV⟩
            · left
              exact neg_ne_zero.mpr hbV
          · simp only [ReadoutModel2x2.evalPCI, ReadoutModel2x2.evalAff, hA.1, hA.2]
            exact ⟨by ring, by ring⟩
      · refine ⟨-m.aV, m.aI, ?_, fun I V => ?_⟩
        · by_cases haV : m.aV = 0
          · right
            intro haI
            exact hA ⟨haI, haV⟩
          · left
            exact neg_ne_zero.mpr haV
        · simp only [ReadoutModel2x2.evalPCI, ReadoutModel2x2.evalAff]
          have hCol : m.bI * (-m.aV) + m.bV * m.aI = 0 := by
            unfold ReadoutModel2x2.det at hDet0
            linarith
          exact ⟨by ring, by linear_combination hCol⟩
    · intro c hBI hBV
      unfold ReadoutModel2x2.det
      rw [hBI, hBV]
      ring
    · intro hBV hAV
      refine ⟨?_, fun I V => ?_⟩
      · unfold ReadoutModel2x2.det; rw [hBV, hAV]; ring
      · simp only [ReadoutModel2x2.evalPCI, ReadoutModel2x2.evalAff, hBV, hAV]
        exact ⟨by ring, by ring⟩


/-! ## Section 3: Distribution-Free Chebyshev Midpoint-Rule Pre-Registered Sample-Size Power Bound -/

/-- Exact constructive natural ceiling of `num / den` (`⌈num / den⌉` for `den ≥ 1`). -/
def natCeilDiv (num den : ℕ) : ℕ :=
  (num + den - 1) / den

private theorem natCeilDiv_spec (num den : ℕ) (hDen : 1 ≤ den) :
    (num : ℝ) / (den : ℝ) ≤ (natCeilDiv num den : ℝ) ∧
    (∀ n : ℕ, (num : ℝ) / (den : ℝ) ≤ (n : ℝ) → natCeilDiv num den ≤ n) := by
  have hDenPosNat : 0 < den := by omega
  have hDenPos : (0 : ℝ) < (den : ℝ) := by exact_mod_cast hDenPosNat
  have hDM : den * natCeilDiv num den + (num + den - 1) % den = num + den - 1 :=
    Nat.div_add_mod (num + den - 1) den
  have hMod : (num + den - 1) % den < den := Nat.mod_lt (num + den - 1) hDenPosNat
  have hNatLe : num ≤ den * natCeilDiv num den := by omega
  refine ⟨?_, ?_⟩
  · rw [div_le_iff₀ hDenPos]
    have hCast : (num : ℝ) ≤ ((den * natCeilDiv num den : ℕ) : ℝ) := by exact_mod_cast hNatLe
    rw [Nat.cast_mul] at hCast
    linarith
  · intro n hn
    rw [div_le_iff₀ hDenPos] at hn
    have hCast : (num : ℝ) ≤ ((den * n : ℕ) : ℝ) := by rw [Nat.cast_mul]; linarith
    have hNat : num ≤ den * n := by exact_mod_cast hCast
    by_cases hLe : natCeilDiv num den ≤ n
    · exact hLe
    · exfalso
      have hStep : den * (n + 1) ≤ den * natCeilDiv num den :=
        Nat.mul_le_mul_left den (by omega)
      have hExp : den * (n + 1) = den * n + den := by ring
      omega

private theorem two_arm_variance_composition {Ω₁ Ω₂ : Type} [Fintype Ω₁] [Fintype Ω₂]
    (w₁ : Ω₁ → ℝ) (w₂ : Ω₂ → ℝ) (X₁ : Ω₁ → ℝ) (X₂ : Ω₂ → ℝ)
    (hSum1 : ∑ ω₁ : Ω₁, w₁ ω₁ = 1) (hSum2 : ∑ ω₂ : Ω₂, w₂ ω₂ = 1) :
    let μ₁ := ∑ ω₁ : Ω₁, w₁ ω₁ * X₁ ω₁
    let μ₂ := ∑ ω₂ : Ω₂, w₂ ω₂ * X₂ ω₂
    (∑ ω₁ : Ω₁, ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ = 1) ∧
    (∑ ω₁ : Ω₁, ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * (X₁ ω₁ - X₂ ω₂) = μ₁ - μ₂) ∧
    (∑ ω₁ : Ω₁, ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * ((X₁ ω₁ - X₂ ω₂) - (μ₁ - μ₂)) ^ 2 =
      (∑ ω₁ : Ω₁, w₁ ω₁ * (X₁ ω₁ - μ₁) ^ 2) + (∑ ω₂ : Ω₂, w₂ ω₂ * (X₂ ω₂ - μ₂) ^ 2)) := by
  intro μ₁ μ₂
  have hCent2 : ∑ ω₂ : Ω₂, w₂ ω₂ * (X₂ ω₂ - μ₂) = 0 := by
    have hSplit : ∑ ω₂ : Ω₂, w₂ ω₂ * (X₂ ω₂ - μ₂) =
        (∑ ω₂ : Ω₂, w₂ ω₂ * X₂ ω₂) - (∑ ω₂ : Ω₂, w₂ ω₂) * μ₂ := by
      rw [Finset.sum_mul, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun ω₂ _ => by ring
    rw [hSplit, hSum2]
    dsimp only [μ₂]
    ring
  have hW : ∑ ω₁ : Ω₁, ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ = 1 := by
    simp_rw [← Finset.mul_sum, hSum2, mul_one]
    exact hSum1
  have hMean : ∑ ω₁ : Ω₁, ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * (X₁ ω₁ - X₂ ω₂) = μ₁ - μ₂ := by
    have hInner : ∀ ω₁ : Ω₁,
        ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * (X₁ ω₁ - X₂ ω₂) = w₁ ω₁ * X₁ ω₁ - w₁ ω₁ * μ₂ := by
      intro ω₁
      have hSub : ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * (X₁ ω₁ - X₂ ω₂) =
          (w₁ ω₁ * X₁ ω₁) * (∑ ω₂ : Ω₂, w₂ ω₂) - w₁ ω₁ * (∑ ω₂ : Ω₂, w₂ ω₂ * X₂ ω₂) := by
        rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun ω₂ _ => by ring
      rw [hSub, hSum2]
      dsimp only [μ₂]
      ring
    simp_rw [hInner, Finset.sum_sub_distrib, ← Finset.sum_mul, hSum1]
    dsimp only [μ₁]
    ring
  have hVar : ∑ ω₁ : Ω₁, ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * ((X₁ ω₁ - X₂ ω₂) - (μ₁ - μ₂)) ^ 2 =
      (∑ ω₁ : Ω₁, w₁ ω₁ * (X₁ ω₁ - μ₁) ^ 2) + (∑ ω₂ : Ω₂, w₂ ω₂ * (X₂ ω₂ - μ₂) ^ 2) := by
    have hInner : ∀ ω₁ : Ω₁,
        ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * ((X₁ ω₁ - X₂ ω₂) - (μ₁ - μ₂)) ^ 2 =
          w₁ ω₁ * (X₁ ω₁ - μ₁) ^ 2 + w₁ ω₁ * (∑ ω₂ : Ω₂, w₂ ω₂ * (X₂ ω₂ - μ₂) ^ 2) := by
      intro ω₁
      have hExp : ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * ((X₁ ω₁ - X₂ ω₂) - (μ₁ - μ₂)) ^ 2 =
          (w₁ ω₁ * (X₁ ω₁ - μ₁) ^ 2) * (∑ ω₂ : Ω₂, w₂ ω₂) -
          (2 * w₁ ω₁ * (X₁ ω₁ - μ₁)) * (∑ ω₂ : Ω₂, w₂ ω₂ * (X₂ ω₂ - μ₂)) +
          w₁ ω₁ * (∑ ω₂ : Ω₂, w₂ ω₂ * (X₂ ω₂ - μ₂) ^ 2) := by
        rw [Finset.mul_sum, Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib,
          ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun ω₂ _ => by ring
      rw [hExp, hSum2, hCent2]
      ring
    simp_rw [hInner, Finset.sum_add_distrib, ← Finset.sum_mul, hSum1]
    ring
  exact ⟨hW, hMean, hVar⟩

private theorem chebyshev_tail_bound {Ω : Type} [Fintype Ω]
    (w : Ω → ℝ) (T : Ω → ℝ) (μ vMax τ : ℝ) (S : Finset Ω)
    (hw : ∀ ω : Ω, 0 ≤ w ω) (hVar : ∑ ω : Ω, w ω * (T ω - μ) ^ 2 ≤ vMax)
    (hτ : 0 < τ) (hTail : ∀ ω ∈ S, τ ^ 2 ≤ (T ω - μ) ^ 2) :
    ∑ ω ∈ S, w ω ≤ vMax / τ ^ 2 := by
  have hτSqPos : 0 < τ ^ 2 := by positivity
  rw [le_div_iff₀ hτSqPos]
  calc (∑ ω ∈ S, w ω) * τ ^ 2
      = ∑ ω ∈ S, w ω * τ ^ 2 := Finset.sum_mul _ _ _
    _ ≤ ∑ ω ∈ S, w ω * (T ω - μ) ^ 2 :=
        Finset.sum_le_sum fun ω hω => mul_le_mul_of_nonneg_left (hTail ω hω) (hw ω)
    _ ≤ ∑ ω : Ω, w ω * (T ω - μ) ^ 2 :=
        Finset.sum_le_univ_sum_of_nonneg fun ω => mul_nonneg (hw ω) (sq_nonneg _)
    _ ≤ vMax := hVar

/-- Headline 3 (`F-5` — Distribution-Free Chebyshev Error Ceiling at Symmetric Midpoint `τ = d / 2`):
    Note on scope: this theorem proves the **distribution-free Chebyshev Type-I / Type-II error
    ceiling at the symmetric midpoint decision rule `τ = d / 2`** (valid for arbitrary finite-
    variance arm distributions with `Var ≤ 1 / n`), rather than the likelihood-ratio Neyman-Pearson
    Fundamental Lemma (the theorem identifier is retained for API stability).
    1. **Exact Independent Two-Arm Variance Composition (`1/n + 1/n = 2/n`):**
       For ANY two finite independent arm distributions `(Ω₁, w₁, X₁)` and `(Ω₂, w₂, X₂)` with
       arm variances `≤ 1 / n` (`n ≥ 1`), the two-arm difference statistic `X₁ - X₂` has exact mean
       `μ₁ - μ₂` and exact variance `Var(X₁) + Var(X₂) ≤ 2 / n`.
    2. **Exact Finite-Sample Chebyshev Type-I (`α`) & Type-II (`β`) Error Ceilings at `τ = d / 2`:**
       For ANY standardized effect size `d > 0`, sample size `n ≥ 1`, and finite distribution with
       variance `≤ 2 / n`:
       - Under `H₀` (`μ = 0`), every false-positive tail `S_FP ⊆ {ω | d / 2 ≤ T ω}` satisfies
         `P(S_FP) ≤ 8 / (n d²)`,
       - Under `H₁` (`μ = d`), every false-negative tail `S_FN ⊆ {ω | T ω ≤ d / 2}` satisfies
         `P(S_FN) ≤ 8 / (n d²)` (equivalently statistical power `1 - P(S_FN) ≥ 1 - 8 / (n d²)`).
    3. **Exact Sample-Size Threshold & Constructive Rational Ceiling Certification:**
       For ANY `α > 0`, `d > 0`, and `n ≥ 1`, `8 / (n d²) ≤ α ↔ 8 / (α d²) ≤ n`; moreover,
       `natCeilDiv num den` satisfies the exact ceiling property `num / den ≤ n₀` and minimality,
       certifying `n₀ = 160` (`d = 1, α = 1/20`), `n₀ = 250` (`d = 4/5, α = 1/20`), and
       `n₀ = 640` (`d = 1/2, α = 1/20`). -/
theorem thm_f8_ev_neyman_pearson_chebyshev_power_bound :
    (∀ {Ω₁ Ω₂ : Type} [Fintype Ω₁] [Fintype Ω₂]
      (w₁ : Ω₁ → ℝ) (w₂ : Ω₂ → ℝ) (X₁ : Ω₁ → ℝ) (X₂ : Ω₂ → ℝ) (n : ℕ),
      1 ≤ n →
      (∑ ω₁ : Ω₁, w₁ ω₁ = 1) → (∑ ω₂ : Ω₂, w₂ ω₂ = 1) →
      let μ₁ := ∑ ω₁ : Ω₁, w₁ ω₁ * X₁ ω₁
      let μ₂ := ∑ ω₂ : Ω₂, w₂ ω₂ * X₂ ω₂
      (∑ ω₁ : Ω₁, w₁ ω₁ * (X₁ ω₁ - μ₁) ^ 2 ≤ 1 / (n : ℝ)) →
      (∑ ω₂ : Ω₂, w₂ ω₂ * (X₂ ω₂ - μ₂) ^ 2 ≤ 1 / (n : ℝ)) →
      (∑ ω₁ : Ω₁, ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ = 1) ∧
      (∑ ω₁ : Ω₁, ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * (X₁ ω₁ - X₂ ω₂) = μ₁ - μ₂) ∧
      (∑ ω₁ : Ω₁, ∑ ω₂ : Ω₂, w₁ ω₁ * w₂ ω₂ * ((X₁ ω₁ - X₂ ω₂) - (μ₁ - μ₂)) ^ 2 ≤
        2 / (n : ℝ))) ∧
    (∀ {Ω : Type} [Fintype Ω] (w : Ω → ℝ) (T : Ω → ℝ) (n : ℕ) (d : ℝ),
      1 ≤ n → 0 < d → (∀ ω : Ω, 0 ≤ w ω) →
      (∀ S_FP : Finset Ω,
        (∑ ω : Ω, w ω * (T ω - 0) ^ 2 ≤ 2 / (n : ℝ)) →
        (∀ ω ∈ S_FP, d / 2 ≤ T ω) →
        ∑ ω ∈ S_FP, w ω ≤ 8 / ((n : ℝ) * d ^ 2)) ∧
      (∀ S_FN : Finset Ω,
        (∑ ω : Ω, w ω * (T ω - d) ^ 2 ≤ 2 / (n : ℝ)) →
        (∀ ω ∈ S_FN, T ω ≤ d / 2) →
        ∑ ω ∈ S_FN, w ω ≤ 8 / ((n : ℝ) * d ^ 2) ∧
        1 - 8 / ((n : ℝ) * d ^ 2) ≤ 1 - ∑ ω ∈ S_FN, w ω)) ∧
    (∀ (α d : ℝ) (n : ℕ), 0 < α → 0 < d → 1 ≤ n →
      (8 / ((n : ℝ) * d ^ 2) ≤ α ↔ 8 / (α * d ^ 2) ≤ (n : ℝ))) ∧
    (∀ num den : ℕ, 1 ≤ den →
      (num : ℝ) / (den : ℝ) ≤ (natCeilDiv num den : ℝ) ∧
      (∀ n : ℕ, (num : ℝ) / (den : ℝ) ≤ (n : ℝ) → natCeilDiv num den ≤ n)) ∧
    ((8 : ℝ) / (((160 : ℕ) : ℝ) * (1 : ℝ) ^ 2) = 1 / 20 ∧
     (8 : ℝ) / (((250 : ℕ) : ℝ) * ((4 : ℝ) / 5) ^ 2) = 1 / 20 ∧
     (8 : ℝ) / (((640 : ℕ) : ℝ) * ((1 : ℝ) / 2) ^ 2) = 1 / 20) := by
  refine ⟨?_, ?_, ?_, natCeilDiv_spec, by norm_num, by norm_num, by norm_num⟩
  · intro Ω₁ Ω₂ _ _ w₁ w₂ X₁ X₂ n _ hS1 hS2 μ₁ μ₂ hV1 hV2
    rcases two_arm_variance_composition w₁ w₂ X₁ X₂ hS1 hS2 with ⟨hW, hM, hV⟩
    refine ⟨hW, hM, ?_⟩
    rw [hV]
    dsimp only [μ₁, μ₂] at hV1 hV2
    have hTwo : (1 : ℝ) / (n : ℝ) + 1 / (n : ℝ) = 2 / (n : ℝ) := by ring
    linarith
  · intro Ω _ w T n d hN hd hw
    have hNpos : (0 : ℝ) < (n : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
    have hNne : (n : ℝ) ≠ 0 := ne_of_gt hNpos
    have hdNe : d ≠ 0 := ne_of_gt hd
    have hRatio : (2 / (n : ℝ)) / (d / 2) ^ 2 = 8 / ((n : ℝ) * d ^ 2) := by
      field_simp [hNne, hdNe]
      ring
    refine ⟨?_, ?_⟩
    · intro S_FP hVar0 hFP
      have hTail : ∀ ω ∈ S_FP, (d / 2) ^ 2 ≤ (T ω - 0) ^ 2 := by
        intro ω hω
        have hGe := hFP ω hω
        nlinarith
      have hB := chebyshev_tail_bound w T 0 (2 / (n : ℝ)) (d / 2) S_FP hw hVar0 (by linarith) hTail
      rwa [hRatio] at hB
    · intro S_FN hVarD hFN
      have hTail : ∀ ω ∈ S_FN, (d / 2) ^ 2 ≤ (T ω - d) ^ 2 := by
        intro ω hω
        have hLe := hFN ω hω
        nlinarith
      have hB := chebyshev_tail_bound w T d (2 / (n : ℝ)) (d / 2) S_FN hw hVarD (by linarith) hTail
      rw [hRatio] at hB
      exact ⟨hB, by linarith⟩
  · intro α d n hα hd hN
    have hNpos : (0 : ℝ) < (n : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
    have hDsq : 0 < d ^ 2 := by positivity
    have hNDsq : 0 < (n : ℝ) * d ^ 2 := by positivity
    have hADsq : 0 < α * d ^ 2 := by positivity
    rw [div_le_iff₀ hNDsq, div_le_iff₀ hADsq]
    constructor <;> intro h <;> nlinarith


/-! ## Section 4: Exact Signed-Valence Symmetry & `C`-Odd Confound Cancellation -/

/-- An observable `A` is `C`-even under involution `C` (e.g., arousal, salience, baseline offset). -/
def IsCEven {S : Type} (C : S → S) (A : S → ℝ) : Prop :=
  ∀ x : S, A (C x) = A x

/-- An observable `V` is `C`-odd under involution `C` (signed phenomenal valence). -/
def IsCOdd {S : Type} (C : S → S) (V : S → ℝ) : Prop :=
  ∀ x : S, V (C x) = -V x

/-- Paired symmetric-contrast estimator `Δ_V(x) = (1/2) (S(x) - S(C x))`. -/
noncomputable def pairedContrast {S : Type} (C : S → S) (S_obs : S → ℝ) (x : S) : ℝ :=
  (1 / 2 : ℝ) * (S_obs x - S_obs (C x))

/-- Paired symmetric-average estimator `S_avg(x) = (1/2) (S(x) + S(C x))`. -/
noncomputable def pairedAverage {S : Type} (C : S → S) (S_obs : S → ℝ) (x : S) : ℝ :=
  (1 / 2 : ℝ) * (S_obs x + S_obs (C x))

/-- Concrete `C`-even quadratic arousal/salience functional on `DockState`: `(dockCharge d)²`. -/
def dockArousalSq (d : DockState) : ℝ :=
  ((dockCharge d : ℝ)) ^ 2

/-- Real-valued signed `C`-odd dock valence lifted from `Vibe.Frontier.slot0Valence`. -/
def dockValenceReal (d : DockState) : ℝ :=
  (Vibe.Frontier.slot0Valence d : ℝ)

private theorem abs_finset_sum_le {ι : Type} [DecidableEq ι] (s : Finset ι) (f : ι → ℝ) :
    |∑ i ∈ s, f i| ≤ ∑ i ∈ s, |f i| := by
  induction s using Finset.induction_on with
  | empty => simp
  | insert a s ha ih =>
    rw [Finset.sum_insert ha, Finset.sum_insert ha]
    have hTri := abs_add_le (f a) (∑ i ∈ s, f i)
    linarith

/-- Headline 4 (`F-5` — Exact Signed-Valence Symmetry & `C`-Odd Information-Coupling Bound):
    For ANY state space `S` equipped with an involution `C : S → S` (`C (C x) = x`):
    1. **Exact `C`-Even / `C`-Odd Decomposition:** Every observable splits uniquely into
       `S_obs = pairedAverage C S_obs + pairedContrast C S_obs`, with `pairedAverage` `C`-even
       and `pairedContrast` `C`-odd.
    2. **100% Confound Cancellation & 100% Signed-Valence Preservation:** For ANY `C`-even
       arousal/salience confound `A` and ANY `C`-odd signed valence `V`,
       - `pairedContrast C A x = 0`,
       - `pairedContrast C V x = V x`,
       - `pairedContrast C (fun y => A y + V y) x = V x` (exact invariance to arbitrarily large `A`),
       - `pairedAverage C (fun y => A y + V y) x = A x`,
       - every `C`-fixed state (`C x = x`) has `V x = 0` and `pairedContrast C S_obs x = 0`.
    3. **Exact Finite-Ensemble Information-Coupling Total-Variation Bound:**
       For ANY finite state space `S`, weights `w : S → ℝ`, and `C`-odd valence bounded by
       `|V x| ≤ M` (`0 ≤ M`),
       `2 * ∑ w x V x = ∑ (w x - w (C x)) V x` and
       `|∑ w x V x| ≤ (M / 2) * ∑ |w x - w (C x)|`,
       proving net expected valence is strictly bounded by `M` times the `C`-asymmetry total
       variation of the localized subject.
    4. **Concrete `Vibe.Tone.DockState` Instantiation:**
       With `C = conjDock`, `A = dockArousalSq` (`A posDock = 576`), and `V = dockValenceReal`,
       `pairedContrast` annihilates the `576`-unit arousal confound identically to recover exact
       `+1` on `posDock` and exact `0` on `v1Dock`. -/
theorem thm_f8_ev_signed_valence_c_odd_confound_cancellation :
    (∀ {S : Type} (C : S → S) (S_obs : S → ℝ),
      (∀ x : S, C (C x) = x) →
      (∀ x : S, S_obs x = pairedAverage C S_obs x + pairedContrast C S_obs x) ∧
      IsCEven C (pairedAverage C S_obs) ∧
      IsCOdd C (pairedContrast C S_obs)) ∧
    (∀ {S : Type} (C : S → S) (A V : S → ℝ),
      IsCEven C A → IsCOdd C V →
      (∀ x : S, pairedContrast C A x = 0) ∧
      (∀ x : S, pairedContrast C V x = V x) ∧
      (∀ x : S, pairedContrast C (fun y => A y + V y) x = V x) ∧
      (∀ x : S, pairedAverage C (fun y => A y + V y) x = A x) ∧
      (∀ x : S, C x = x → V x = 0 ∧ pairedContrast C (fun y => A y + V y) x = 0)) ∧
    (∀ {S : Type} [Fintype S] [DecidableEq S] (C : S → S) (w V : S → ℝ) (M : ℝ),
      (∀ x : S, C (C x) = x) → IsCOdd C V → (0 ≤ M) → (∀ x : S, |V x| ≤ M) →
      (2 * (∑ x : S, w x * V x) = ∑ x : S, (w x - w (C x)) * V x) ∧
      |∑ x : S, w x * V x| ≤ (M / 2) * ∑ x : S, |w x - w (C x)|) ∧
    (IsCEven conjDock dockArousalSq ∧
     IsCOdd conjDock dockValenceReal ∧
     dockArousalSq Vibe.Frontier.posDock = 576 ∧
     pairedContrast conjDock (fun d => dockArousalSq d + dockValenceReal d)
       Vibe.Frontier.posDock = 1 ∧
     pairedContrast conjDock (fun d => dockArousalSq d + dockValenceReal d) v1Dock = 0) := by
  have hDockEven : IsCEven conjDock dockArousalSq := by
    intro d
    unfold dockArousalSq
    rw [dockCharge_conj, Int.cast_neg]
    ring
  have hDockOdd : IsCOdd conjDock dockValenceReal := by
    intro d
    unfold dockValenceReal
    have hBase := Vibe.Frontier.thm_f5_phenomenal_independence_no_go.2.2.2.2.2
      Vibe.Frontier.slot0Valence Vibe.Frontier.thm_f5_phenomenal_independence_no_go.2.1
    rw [(hBase.2 d).1, Int.cast_neg]
  have hPosCharge : dockCharge Vibe.Frontier.posDock = 24 := by decide
  have hPosArousal : dockArousalSq Vibe.Frontier.posDock = 576 := by
    unfold dockArousalSq
    rw [hPosCharge]
    norm_num
  have hPosVal : dockValenceReal Vibe.Frontier.posDock = 1 := by
    unfold dockValenceReal
    rw [Vibe.Frontier.thm_f5_phenomenal_independence_no_go.2.2.2.1]
    norm_num
  have hVacVal : dockValenceReal v1Dock = 0 := by
    unfold dockValenceReal
    have hBase := Vibe.Frontier.thm_f5_phenomenal_independence_no_go.2.2.2.2.2
      Vibe.Frontier.slot0Valence Vibe.Frontier.thm_f5_phenomenal_independence_no_go.2.1
    rw [hBase.1]
    norm_num
  have hComp : ∀ {S : Type} (C : S → S) (A V : S → ℝ),
      IsCEven C A → IsCOdd C V →
      (∀ x : S, pairedContrast C A x = 0) ∧
      (∀ x : S, pairedContrast C V x = V x) ∧
      (∀ x : S, pairedContrast C (fun y => A y + V y) x = V x) ∧
      (∀ x : S, pairedAverage C (fun y => A y + V y) x = A x) ∧
      (∀ x : S, C x = x → V x = 0 ∧ pairedContrast C (fun y => A y + V y) x = 0) := by
    intro S C A V hEven hOdd
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · intro x; unfold pairedContrast; rw [hEven x]; ring
    · intro x; unfold pairedContrast; rw [hOdd x]; ring
    · intro x; unfold pairedContrast; dsimp only; rw [hEven x, hOdd x]; ring
    · intro x; unfold pairedAverage; dsimp only; rw [hEven x, hOdd x]; ring
    · intro x hFix
      have hV0 : V x = 0 := by have h := hOdd x; rw [hFix] at h; linarith
      refine ⟨hV0, ?_⟩
      unfold pairedContrast
      rw [hFix]
      ring
  refine ⟨?_, @hComp, ?_, hDockEven, hDockOdd, hPosArousal, ?_, ?_⟩
  · intro S C S_obs hInv
    refine ⟨fun x => by unfold pairedAverage pairedContrast; ring,
      fun x => by unfold pairedAverage; rw [hInv x]; ring,
      fun x => by unfold pairedContrast; rw [hInv x]; ring⟩
  · intro S _ _ C w V M hInv hOdd _ hBound
    have hAnti : 2 * (∑ x : S, w x * V x) = ∑ x : S, (w x - w (C x)) * V x := by
      let eC : S ≃ S := ⟨C, C, hInv, hInv⟩
      have hShift : ∑ x : S, w (C x) * V (C x) = ∑ x : S, w x * V x :=
        Equiv.sum_comp eC (fun x => w x * V x)
      have hNeg : ∑ x : S, w (C x) * V (C x) = -(∑ x : S, w (C x) * V x) := by
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun x _ => ?_
        rw [hOdd x]
        ring
      have hSub : ∑ x : S, (w x - w (C x)) * V x =
          (∑ x : S, w x * V x) - ∑ x : S, w (C x) * V x := by
        rw [← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun x _ => by ring
      linarith
    refine ⟨hAnti, ?_⟩
    have hAbs2 : |2 * (∑ x : S, w x * V x)| = 2 * |∑ x : S, w x * V x| := by
      rw [abs_mul, abs_of_pos (by norm_num : (0 : ℝ) < 2)]
    have hSumBound : |∑ x : S, (w x - w (C x)) * V x| ≤ M * ∑ x : S, |w x - w (C x)| := by
      calc |∑ x : S, (w x - w (C x)) * V x|
          ≤ ∑ x : S, |(w x - w (C x)) * V x| := abs_finset_sum_le Finset.univ _
        _ = ∑ x : S, |w x - w (C x)| * |V x| :=
            Finset.sum_congr rfl fun x _ => abs_mul (w x - w (C x)) (V x)
        _ ≤ ∑ x : S, |w x - w (C x)| * M :=
            Finset.sum_le_sum fun x _ =>
              mul_le_mul_of_nonneg_left (hBound x) (abs_nonneg _)
        _ = M * ∑ x : S, |w x - w (C x)| := by
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun x _ => mul_comm _ _
    rw [hAnti] at hAbs2
    linarith
  · rw [(hComp conjDock dockArousalSq dockValenceReal hDockEven hDockOdd).2.2.1
      Vibe.Frontier.posDock, hPosVal]
  · rw [(hComp conjDock dockArousalSq dockValenceReal hDockEven hDockOdd).2.2.1 v1Dock, hVacVal]


/-! ## Section 5: Exact Perturbational Complexity Index (PCI) vs Valence Orthogonal Projection -/

/-- Symmetric idempotent orthogonal projection matrix on `ℝ^k`. -/
def IsOrthProjector {k : ℕ} (P : Matrix (Fin k) (Fin k) ℝ) : Prop :=
  Pᵀ = P ∧ P * P = P

/-- Euclidean inner product on `ℝ^k`. -/
def vecDot {k : ℕ} (u v : Fin k → ℝ) : ℝ :=
  ∑ i : Fin k, u i * v i

/-- Squared Euclidean norm `‖u‖² = ⟨u, u⟩` on `ℝ^k`. -/
def vecNormSq {k : ℕ} (u : Fin k → ℝ) : ℝ :=
  vecDot u u

private theorem vecDot_comm {k : ℕ} (u v : Fin k → ℝ) : vecDot u v = vecDot v u := by
  unfold vecDot
  refine Finset.sum_congr rfl fun i _ => mul_comm (u i) (v i)

private theorem vecDot_add_left {k : ℕ} (u v w : Fin k → ℝ) :
    vecDot (u + v) w = vecDot u w + vecDot v w := by
  unfold vecDot
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun i _ => by simp only [Pi.add_apply]; ring

private theorem vecDot_add_right {k : ℕ} (u v w : Fin k → ℝ) :
    vecDot u (v + w) = vecDot u v + vecDot u w := by
  rw [vecDot_comm, vecDot_add_left, vecDot_comm v u, vecDot_comm w u]

private theorem vecDot_zero_right {k : ℕ} (u : Fin k → ℝ) : vecDot u 0 = 0 := by
  unfold vecDot
  exact Finset.sum_eq_zero fun i _ => by simp

private theorem vecDot_mulVec_left {k : ℕ} (A : Matrix (Fin k) (Fin k) ℝ) (u v : Fin k → ℝ) :
    vecDot (A.mulVec u) v = vecDot u (Aᵀ.mulVec v) := by
  unfold vecDot Matrix.mulVec dotProduct
  simp_rw [Finset.sum_mul, Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => ?_
  simp only [Matrix.transpose_apply]
  ring

private theorem vecNormSq_nonneg {k : ℕ} (u : Fin k → ℝ) : 0 ≤ vecNormSq u := by
  unfold vecNormSq vecDot
  exact Finset.sum_nonneg fun i _ => mul_self_nonneg (u i)

private theorem mat_mul_zero_symm {k : ℕ} (A B : Matrix (Fin k) (Fin k) ℝ)
    (hAT : Aᵀ = A) (hBT : Bᵀ = B) (hAB : A * B = 0) : B * A = 0 := by
  ext i j
  simp only [Matrix.mul_apply, Matrix.zero_apply]
  have hEntry : (A * B) j i = 0 := by rw [hAB]; rfl
  simp only [Matrix.mul_apply] at hEntry
  rw [← hEntry]
  refine Finset.sum_congr rfl fun m _ => ?_
  have hA : A j m = A m j := by
    have := congrFun (congrFun hAT m) j
    simpa only [Matrix.transpose_apply] using this
  have hB : B m i = B i m := by
    have := congrFun (congrFun hBT i) m
    simpa only [Matrix.transpose_apply] using this
  rw [hA, hB, mul_comm]

private theorem mulVec_add_distrib {k : ℕ} (A : Matrix (Fin k) (Fin k) ℝ) (u v : Fin k → ℝ) :
    A.mulVec (u + v) = A.mulVec u + A.mulVec v := by
  ext i
  simp only [Pi.add_apply, Matrix.mulVec, dotProduct]
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun j _ => by ring

/-- Concrete `3 × 3` PCI orthogonal projector `diag(1, 0, 0)`. -/
def projPCI3 : Matrix (Fin 3) (Fin 3) ℝ :=
  !![1, 0, 0; 0, 0, 0; 0, 0, 0]

/-- Concrete `3 × 3` valence orthogonal projector `diag(0, 1, 0)`. -/
def projVal3 : Matrix (Fin 3) (Fin 3) ℝ :=
  !![0, 0, 0; 0, 1, 0; 0, 0, 0]

/-- Headline 5 (`F-5` — Exact PCI vs Valence Orthogonal Projection Theorem):
    For ANY multi-channel EEG/TMS feature dimension `k : ℕ` and ANY two mutually orthogonal
    symmetric projectors `P_PCI, P_val : Matrix (Fin k) (Fin k) ℝ` (`P_PCI * P_val = 0`), with
    residual nuisance projector `P_res := 1 - P_PCI - P_val`:
    1. **Exact Bidirectional Zero Cross-Bleed:**
       `P_val * P_PCI = 0`, `P_PCI (P_val x) = 0`, `P_val (P_PCI x) = 0`, and
       `⟨P_PCI x, P_val x⟩ = 0` for every `x : Fin k → ℝ`.
    2. **Exact Residual Projector Closure & Pairwise Orthogonality:**
       `IsOrthProjector P_res`, `P_PCI * P_res = 0`, `P_val * P_res = 0`, and all three pairwise
       inner products vanish identically.
    3. **Exact Reconstruction & Pythagorean Energy Decomposition:**
       `x = P_PCI x + P_val x + P_res x`,
       `‖x‖² = ‖P_PCI x‖² + ‖P_val x‖² + ‖P_res x‖²`,
       and exact Bessel energy bound `‖P_PCI x‖² + ‖P_val x‖² ≤ ‖x‖²`.
    4. **Exact Cross-Channel Perturbation Immunity:**
       Adding any pure PCI perturbation `P_PCI δ` leaves `P_val` identically unchanged, and adding
       any pure valence perturbation `P_val δ` leaves `P_PCI` identically unchanged.
    5. **Non-Vacuous `ℝ³` Witness:** `projPCI3` and `projVal3` satisfy all hypotheses. -/
theorem thm_f8_ev_pci_valence_orthogonal_projection :
    (∀ {k : ℕ} (P_PCI P_val : Matrix (Fin k) (Fin k) ℝ),
      IsOrthProjector P_PCI → IsOrthProjector P_val → P_PCI * P_val = 0 →
      let P_res : Matrix (Fin k) (Fin k) ℝ := 1 - P_PCI - P_val
      P_val * P_PCI = 0 ∧
      IsOrthProjector P_res ∧
      P_PCI * P_res = 0 ∧
      P_val * P_res = 0 ∧
      (∀ x : Fin k → ℝ,
        P_PCI.mulVec (P_val.mulVec x) = 0 ∧
        P_val.mulVec (P_PCI.mulVec x) = 0 ∧
        vecDot (P_PCI.mulVec x) (P_val.mulVec x) = 0 ∧
        vecDot (P_PCI.mulVec x) (P_res.mulVec x) = 0 ∧
        vecDot (P_val.mulVec x) (P_res.mulVec x) = 0 ∧
        x = P_PCI.mulVec x + P_val.mulVec x + P_res.mulVec x ∧
        vecNormSq x =
          vecNormSq (P_PCI.mulVec x) + vecNormSq (P_val.mulVec x) + vecNormSq (P_res.mulVec x) ∧
        vecNormSq (P_PCI.mulVec x) + vecNormSq (P_val.mulVec x) ≤ vecNormSq x) ∧
      (∀ x δ : Fin k → ℝ,
        P_val.mulVec (x + P_PCI.mulVec δ) = P_val.mulVec x ∧
        P_PCI.mulVec (x + P_val.mulVec δ) = P_PCI.mulVec x)) ∧
    (IsOrthProjector projPCI3 ∧ IsOrthProjector projVal3 ∧ projPCI3 * projVal3 = 0) := by
  refine ⟨?_, ?_⟩
  · intro k P_PCI P_val hPCI hVal hOrth P_res
    have hVP : P_val * P_PCI = 0 := mat_mul_zero_symm P_PCI P_val hPCI.1 hVal.1 hOrth
    have hResT : P_resᵀ = P_res := by
      ext i j
      simp only [P_res, Matrix.transpose_apply, Matrix.sub_apply, Matrix.one_apply]
      have hP : P_PCI j i = P_PCI i j := by
        have := congrFun (congrFun hPCI.1 i) j
        simpa only [Matrix.transpose_apply] using this
      have hV : P_val j i = P_val i j := by
        have := congrFun (congrFun hVal.1 i) j
        simpa only [Matrix.transpose_apply] using this
      by_cases hij : i = j
      · subst hij; rw [hP, hV]
      · have hji : j ≠ i := Ne.symm hij
        simp [hij, hji, hP, hV]
    have hPRes : P_PCI * P_res = 0 := by
      dsimp only [P_res]
      rw [mul_sub, mul_sub, mul_one, hPCI.2, hOrth]
      ext i j
      simp only [Matrix.sub_apply, Matrix.zero_apply]
      ring
    have hVRes : P_val * P_res = 0 := by
      dsimp only [P_res]
      rw [mul_sub, mul_sub, mul_one, hVP, hVal.2]
      ext i j
      simp only [Matrix.sub_apply, Matrix.zero_apply]
      ring
    have hResIdem : P_res * P_res = P_res := by
      calc P_res * P_res
          = (1 - P_PCI - P_val) * P_res := rfl
        _ = 1 * P_res - P_PCI * P_res - P_val * P_res := by rw [sub_mul, sub_mul]
        _ = P_res - 0 - 0 := by rw [one_mul, hPRes, hVRes]
        _ = P_res := by simp only [sub_zero]
    have hZeroMulVec : ∀ v : Fin k → ℝ, (0 : Matrix (Fin k) (Fin k) ℝ).mulVec v = 0 := by
      intro v
      ext i
      simp [Matrix.mulVec, dotProduct]
    refine ⟨hVP, ⟨hResT, hResIdem⟩, hPRes, hVRes, ?_, ?_⟩
    · intro x
      have hPVx : P_PCI.mulVec (P_val.mulVec x) = 0 := by
        rw [Matrix.mulVec_mulVec, hOrth, hZeroMulVec]
      have hVPx : P_val.mulVec (P_PCI.mulVec x) = 0 := by
        rw [Matrix.mulVec_mulVec, hVP, hZeroMulVec]
      have hDotPV : vecDot (P_PCI.mulVec x) (P_val.mulVec x) = 0 := by
        rw [vecDot_mulVec_left, hPCI.1, hPVx, vecDot_zero_right]
      have hDotPR : vecDot (P_PCI.mulVec x) (P_res.mulVec x) = 0 := by
        rw [vecDot_mulVec_left, hPCI.1, Matrix.mulVec_mulVec, hPRes, hZeroMulVec,
          vecDot_zero_right]
      have hDotVR : vecDot (P_val.mulVec x) (P_res.mulVec x) = 0 := by
        rw [vecDot_mulVec_left, hVal.1, Matrix.mulVec_mulVec, hVRes, hZeroMulVec,
          vecDot_zero_right]
      have hRecon : x = P_PCI.mulVec x + P_val.mulVec x + P_res.mulVec x := by
        have hSumMat : P_PCI + P_val + P_res = 1 := by
          ext i j
          simp only [P_res, Matrix.add_apply, Matrix.sub_apply]
          ring
        have hAddMul : (P_PCI + P_val + P_res).mulVec x =
            P_PCI.mulVec x + P_val.mulVec x + P_res.mulVec x := by
          ext i
          simp only [Pi.add_apply, Matrix.mulVec, dotProduct, Matrix.add_apply]
          rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
          refine Finset.sum_congr rfl fun j _ => by ring
        calc x = (1 : Matrix (Fin k) (Fin k) ℝ).mulVec x := (Matrix.one_mulVec x).symm
          _ = (P_PCI + P_val + P_res).mulVec x := by rw [hSumMat]
          _ = P_PCI.mulVec x + P_val.mulVec x + P_res.mulVec x := hAddMul
      have hPyth : vecNormSq x =
          vecNormSq (P_PCI.mulVec x) + vecNormSq (P_val.mulVec x) + vecNormSq (P_res.mulVec x) := by
        set u := P_PCI.mulVec x
        set v := P_val.mulVec x
        set w := P_res.mulVec x
        have h1 : vecNormSq x = vecDot (u + v + w) (u + v + w) := by
          unfold vecNormSq
          rw [← hRecon]
        rw [h1, vecDot_add_left, vecDot_add_left, vecDot_add_right, vecDot_add_right,
          vecDot_add_right, vecDot_add_right, vecDot_add_right, vecDot_add_right,
          vecDot_comm v u, vecDot_comm w u, vecDot_comm w v, hDotPV, hDotPR, hDotVR]
        unfold vecNormSq
        ring
      have hBessel : vecNormSq (P_PCI.mulVec x) + vecNormSq (P_val.mulVec x) ≤ vecNormSq x := by
        have hRnn : 0 ≤ vecNormSq (P_res.mulVec x) := vecNormSq_nonneg _
        linarith
      exact ⟨hPVx, hVPx, hDotPV, hDotPR, hDotVR, hRecon, hPyth, hBessel⟩
    · intro x δ
      refine ⟨?_, ?_⟩
      · rw [mulVec_add_distrib, Matrix.mulVec_mulVec, hVP, hZeroMulVec, add_zero]
      · rw [mulVec_add_distrib, Matrix.mulVec_mulVec, hOrth, hZeroMulVec, add_zero]
  · refine ⟨⟨?_, ?_⟩, ⟨?_, ?_⟩, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;> simp [projPCI3]
    · ext i j
      fin_cases i <;> fin_cases j <;> simp [projPCI3, Matrix.mul_apply, Fin.sum_univ_three]
    · ext i j
      fin_cases i <;> fin_cases j <;> simp [projVal3]
    · ext i j
      fin_cases i <;> fin_cases j <;> simp [projVal3, Matrix.mul_apply, Fin.sum_univ_three]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [projPCI3, projVal3, Matrix.mul_apply, Fin.sum_univ_three]


/-! ## Section 6: Exact Falsifiability & Honest Hard-Problem Boundary (`F-5` Closure) -/

/-- Explicit Tier-C ontological bridge postulate linking a structural dynamical system with
    charge-conjugation involution `C` to first-person experience and `C`-odd signed valence. -/
def ValenceBridgeHolds {S O : Type} (E : Vibe.Frontier.ExperientialExtension S O)
    (C : S → S) : Prop :=
  E.isExperiential ∧ ∀ x : S, E.val (C x) = -E.val x

/-- Headline 6 (`F-5` — Exact Falsifiability & Honest Hard-Problem Boundary Theorem):
    1. **Tier B — Strict Empirical Falsifiability of Neural-Correlate Collapse Hypotheses:**
       For ANY non-degenerate `2 × 2` empirical double-dissociation model `m` with `m.det ≠ 0`:
       - NO single-axis function `g : ℝ → ℝ` can collapse affective readout onto PCI
         (`¬ ∃ g, ∀ I V, m.evalAff I V = g (m.evalPCI I V)`), witnessed explicitly by the
         iso-PCI pair `(0, 0)` and `(-m.aV, m.aI)` whose `Y_aff` readouts differ by `m.det ≠ 0`,
       - NO single-axis function `h : ℝ → ℝ` can collapse PCI onto affective readout
         (`¬ ∃ h, ∀ I V, m.evalPCI I V = h (m.evalAff I V)`), witnessed explicitly by
         `(0, 0)` and `(-m.bV, m.bI)` whose `Y_PCI` readouts differ by `-m.det ≠ 0`,
       - Whenever `m.bV ≠ 0`, NO intelligence-only function `f : ℝ → ℝ` can satisfy
         `∀ I V, m.evalAff I V = f I`.
    2. **Tier A / Tier C — Exact Hard-Problem Boundary Bridged to
       `Vibe.Frontier.thm_f5_phenomenal_independence_no_go`:**
       For ANY third-person structural/empirical system `M : StructuralSystem S O` equipped with an
       involution `C : S → S` (`C (C x) = x`) and ANY non-trivial `C`-odd valence assignment
       `v : S → Int` (`∀ x, v (C x) = -v x`, `∃ x, v x ≠ 0`):
       - There exist all-time dynamically and observationally isomorphic extensions `E_live`,
         `E_zombie`, `E_flipped` such that NO purely structural third-person predicate `P`
         (`IsPurelyStructural P`) can deduce `isExperiential`, fix `val`, or distinguish `E_live`
         from `E_zombie` or `E_flipped`,
       - Adding the explicit Tier-C bridge postulate `ValenceBridgeHolds E C` excludes the zombie
         (`¬ ValenceBridgeHolds E_zombie C`), holds for `E_live`, forces exact neutrality
         `E.val x = 0` at every `C`-fixed state (`C x = x`), and guarantees exact `C`-even arousal
         confound cancellation `(1/2) ((A x + E.val x) - (A (C x) + E.val (C x))) = E.val x`,
       - Yet `ValenceBridgeHolds E_flipped C` ALSO holds, proving exact polarity convention
         (`+1` vs `-1`) remains an empirical/first-person calibration choice rather than a theorem
         of pure structure. -/
theorem thm_f8_ev_falsifiability_and_hard_problem_boundary :
    (∀ m : ReadoutModel2x2, m.det ≠ 0 →
      (¬ ∃ g : ℝ → ℝ, ∀ I V : ℝ, m.evalAff I V = g (m.evalPCI I V)) ∧
      (¬ ∃ h : ℝ → ℝ, ∀ I V : ℝ, m.evalPCI I V = h (m.evalAff I V)) ∧
      (m.bV ≠ 0 → ¬ ∃ f : ℝ → ℝ, ∀ I V : ℝ, m.evalAff I V = f I)) ∧
    (∀ {S O : Type} (_M : Vibe.Frontier.StructuralSystem S O) (C : S → S) (v : S → Int),
      (∀ x : S, C (C x) = x) →
      (∀ x : S, v (C x) = -v x) →
      (∃ x : S, v x ≠ 0) →
      ∃ (E_live E_zombie E_flipped : Vibe.Frontier.ExperientialExtension S O)
        (_isoZ : Vibe.Frontier.StructuralIso E_live E_zombie)
        (_isoF : Vibe.Frontier.StructuralIso E_live E_flipped),
        (∀ P : Vibe.Frontier.ExperientialExtension S O → Prop,
          Vibe.Frontier.IsPurelyStructural P → P E_live →
          P E_zombie ∧ P E_flipped ∧
          ¬ (∀ E : Vibe.Frontier.ExperientialExtension S O, P E → E.isExperiential) ∧
          ¬ (∀ E : Vibe.Frontier.ExperientialExtension S O, P E → E.val = v) ∧
          ¬ (∀ E : Vibe.Frontier.ExperientialExtension S O, P E → E.isExperiential → E.val = v)) ∧
        ValenceBridgeHolds E_live C ∧
        ¬ ValenceBridgeHolds E_zombie C ∧
        ValenceBridgeHolds E_flipped C ∧
        (∀ E : Vibe.Frontier.ExperientialExtension S O, ValenceBridgeHolds E C →
          (∀ x : S, C x = x → E.val x = 0) ∧
          (∀ A : S → ℝ, IsCEven C A → ∀ x : S,
            pairedContrast C (fun y => A y + (E.val y : ℝ)) x = (E.val x : ℝ)))) := by
  refine ⟨?_, ?_⟩
  · intro m hDet
    refine ⟨?_, ?_, ?_⟩
    · rintro ⟨g, hg⟩
      have hPCIeq : m.evalPCI (-m.aV) m.aI = m.evalPCI 0 0 := by
        simp only [ReadoutModel2x2.evalPCI]
        ring
      have hAffEq : m.evalAff (-m.aV) m.aI = m.evalAff 0 0 := by
        rw [hg (-m.aV) m.aI, hg 0 0, hPCIeq]
      simp only [ReadoutModel2x2.evalAff] at hAffEq
      apply hDet
      unfold ReadoutModel2x2.det
      linarith
    · rintro ⟨h, hh⟩
      have hAffEq : m.evalAff (-m.bV) m.bI = m.evalAff 0 0 := by
        simp only [ReadoutModel2x2.evalAff]
        ring
      have hPCIeq : m.evalPCI (-m.bV) m.bI = m.evalPCI 0 0 := by
        rw [hh (-m.bV) m.bI, hh 0 0, hAffEq]
      simp only [ReadoutModel2x2.evalPCI] at hPCIeq
      apply hDet
      unfold ReadoutModel2x2.det
      linarith
    · intro hbV
      rintro ⟨f, hf⟩
      have hEq : m.evalAff 0 1 = m.evalAff 0 0 := by
        rw [hf 0 1, hf 0 0]
      simp only [ReadoutModel2x2.evalAff] at hEq
      apply hbV
      linarith
  · intro S O M C v _ hOdd hNonTriv
    rcases Vibe.Frontier.thm_f5_phenomenal_independence_no_go.1 M v with
      ⟨E_live, E_zombie, E_flipped, isoZ, isoF,
       _, _, _, hLiveExp, hZombNotExp, hFlipExp, hLiveVal, _, hFlipVal, _, _, hStructNoGo⟩
    refine ⟨E_live, E_zombie, E_flipped, isoZ, isoF, ?_, ?_, ?_, ?_, ?_⟩
    · intro P hStruct hPLive
      rcases hStructNoGo P hStruct hPLive with ⟨hPZ, hPF, hNoExp, hNoVal⟩
      rcases hNoVal hNonTriv with ⟨hNoV1, hNoV2⟩
      exact ⟨hPZ, hPF, hNoExp, hNoV1, hNoV2⟩
    · refine ⟨hLiveExp, ?_⟩
      intro x
      rw [hLiveVal]
      exact hOdd x
    · intro hZB
      exact hZombNotExp hZB.1
    · refine ⟨hFlipExp, ?_⟩
      intro x
      rw [hFlipVal]
      dsimp only
      rw [hOdd x]
    · intro E ⟨_, hEOdd⟩
      refine ⟨?_, ?_⟩
      · intro x hFix
        have h := hEOdd x
        rw [hFix] at h
        omega
      · intro A hEven x
        unfold pairedContrast
        dsimp only
        rw [hEven x, hEOdd x, Int.cast_neg]
        ring

end Frontier8
end Vibe

end
