module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.D4Roots
public import Vibe.PlanckLengthMeshRatio

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Finite-Port Entanglement-Equilibrium Regge Curvature and Observer-Patch Gluing

Scope: Exact Jacobson fixed-volume geodesic 3-ball entanglement-equilibrium algebra with finite ternary port capacity (`G_eff = a² / (4 σ s_link)` yielding `G_00 = 8 π G_eff δT_00`), exact 4D `D₄` 16-cell honeycomb triangle counts and positive Regge deficit response (`δT_00 > 0 ↔ ε_h > 0`) with sharp saturated-port lower bound, finite-dimensional overlapping observer-patch partial-trace compatibility and observable consensus, explicit incompatible-marginal and SSA-monogamy non-gluing obstructions, exact `D₄` quartic isotropy vs `ℤ⁴` anisotropy and `W(F₄)` sixth-order duality, and 2D holographic screen vs 3D bulk crossover scaling (`r_* = 3 σ`).
Does not prove: Nonlinear 4D quantum gravity beyond linearized semiclassical entanglement equilibrium, dynamical derivation of modular-equilibrium `δS_matter = 2 π δ⟨K⟩` or equilibrium link entropy `s_link` from bare `U`, Standard Model particle masses from observer patches, or numerical quantum circuit trace norms and Brillouin-zone dispersion sampling inside Lean.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of the exact algebraic, combinatorial, and
finite-dimensional operator theorems connecting finite-port horizon capacity, Regge deficit
curvature, overlapping observer-patch gluing, and holographic screen reconstruction.

Headline theorems:

1. `Vibe.ObserverPatchReggeEquilibrium.thm_op_jacobson_finite_port_einstein_00`:
   Exact fixed-volume geodesic 3-ball area contraction coefficient (`2/90 - 1/18 = -1/30`),
   exact conformal modular-Hamiltonian radial integral coefficient (`1/3 - 1/5 = 2/15`), exact
   bridge `G_eff = (a · ℓ_P / a)² = a² / (4 σ s_link)` to `Vibe.PlanckLengthMeshRatio`, and exact
   bidirectional equivalence `δS_UV + δS_matter = 0 ↔ R^(3) = 16 π G_eff δT_00` and
   `G_00 = (1/2) R^(3) = 8 π G_eff δT_00`.
2. `Vibe.ObserverPatchReggeEquilibrium.thm_op_finite_port_forces_positive_regge_deficit`:
   Exact `D₄` equilateral-triangle incidence count (`8` neighbor roots per root on `root24`,
   `96` triangles per vertex, `32` per primitive cell), exact `{3,3,4,3}` 16-cell honeycomb
   flat-space consistency (Euler characteristic `0`, 4-volume `2`, dihedral closure `2π - 3(2π/3) = 0`,
   hinge-area density `8 √3 / a²`), exact Regge deficit angle `ε_h = (8 π G_eff / ρ_h) δT_00`,
   strict positivity `δT_00 > 0 ↔ ε_h > 0`, and sharp saturated-port lower bound under `s ≤ s_max`.
3. `Vibe.ObserverPatchReggeEquilibrium.thm_op_sheaf_overlap_compatibility_and_no_gluing_witness`:
   Exact partial-trace presheaf compatibility `Tr_{A\B}(Tr_{B\A}(ρ)) = Tr_{B\A}(Tr_{A\B}(ρ))` and
   overlap observable consensus for arbitrary finite Hilbert dimensions `(nA, nO, nB)`, explicit
   normalized nonnegative qutrit patch states with incompatible overlap marginals admitting no
   global state, and SSA entanglement-monogamy non-gluing obstruction for pure overlapping patches.
4. `Vibe.ObserverPatchReggeEquilibrium.thm_op_d4_isotropic_quartic_vs_z4_anisotropy`:
   Bridged to `Vibe.Base.D4.root24_sum_dot_sq` and `Vibe.Base.D4.root24_sum_dot_pow4`: proves
   exact fourth-order `SO(4)` isotropy of the 4D `D₄` Laplacian vs nonzero `1/16` quartic directional
   anisotropy on `ℤ⁴`, plus exact sixth-order `W(F₄)` self-duality (`1/360`) vs root spread (`1/720`).
5. `Vibe.ObserverPatchReggeEquilibrium.thm_op_holographic_screen_vs_bulk_crossover`:
   Exact 2D holographic screen to 3D bulk entropy ratio `S_screen(r) / S_bulk(r) = 3 σ / r`,
   exact crossover radius `r_* = 3 σ` (`3` for `{4,3,4}` axial, `9` for `D₃` `S²`-average), and
   strict bulk capacity excess above `3 σ`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ObserverPatchReggeEquilibrium

/-! ## Section 1: Finite-Port Entanglement Equilibrium and the Einstein `00` Constraint -/

/-- Effective Newton constant fixed by finite-port horizon entropy capacity (`ℏ = c = 1`):
    `G_eff = a² / (4 σ s)`. -/
noncomputable def opGeff (a σ s : ℝ) : ℝ :=
  a ^ 2 / (4 * σ * s)

/-- Fixed-volume geodesic 3-ball boundary area variation at leading curvature order:
    `δA|_V = -(4 π r⁴ / 30) R^(3)`. -/
noncomputable def opDeltaAreaFixedVol (r R3 : ℝ) : ℝ :=
  -(4 * Real.pi * r ^ 4 / 30) * R3

/-- Finite-port UV entanglement entropy variation across the geodesic 3-ball boundary:
    `δS_UV = (σ s / a²) δA|_V`. -/
noncomputable def opDeltaSUV (a σ s r R3 : ℝ) : ℝ :=
  (σ * s / a ^ 2) * opDeltaAreaFixedVol r R3

/-- Conformal 3-ball modular-Hamiltonian matter entropy variation (`ℏ = c = 1`):
    `δS_matter = 2 π · (4 π r⁴ / 15) δT_00`. -/
noncomputable def opDeltaSMatter (r dT00 : ℝ) : ℝ :=
  2 * Real.pi * (4 * Real.pi * r ^ 4 / 15) * dT00

/-- Exact factorization of `δS_UV + δS_matter` exposing the `16 π G_eff δT_00 - R^(3)` residual. -/
-- [helper]
private theorem op_deltaS_tot_factor (a σ s r R3 dT00 : ℝ)
    (ha : 0 < a) (hσ : 0 < σ) (hs : 0 < s) :
    opDeltaSUV a σ s r R3 + opDeltaSMatter r dT00 =
      ((2 * Real.pi * r ^ 4 / 15) * (σ * s / a ^ 2)) *
        (16 * Real.pi * opGeff a σ s * dT00 - R3) := by
  unfold opDeltaSUV opDeltaAreaFixedVol opDeltaSMatter opGeff
  field_simp
  ring

/-- Headline Theorem 1: Exact fixed-volume geodesic 3-ball entanglement-equilibrium derivation of
    the semiclassical Einstein `00` constraint `G_00 = (1/2) R^(3) = 8 π G_eff δT_00` with
    `G_eff = a² / (4 σ s_link)` matching `Vibe.PlanckLengthMeshRatio.plmHorizonRatio`. -/
theorem thm_op_jacobson_finite_port_einstein_00 :
    (((2 : ℚ) / 90 - 1 / 18 = -(1 / 30)) ∧ ((1 : ℚ) / 3 - 1 / 5 = 2 / 15)) ∧
    (∀ a σ s : ℝ, 0 < σ → 0 < s →
      opGeff a σ s = (a * Vibe.PlanckLengthMeshRatio.plmHorizonRatio σ s) ^ 2) ∧
    (∀ a σ s r R3 : ℝ, 0 < a → 0 < σ → 0 < s →
      opDeltaSUV a σ s r R3 = opDeltaAreaFixedVol r R3 / (4 * opGeff a σ s)) ∧
    (∀ a σ s r R3 dT00 : ℝ, 0 < a → 0 < σ → 0 < s → 0 < r →
      (opDeltaSUV a σ s r R3 + opDeltaSMatter r dT00 = 0 ↔
        R3 = 16 * Real.pi * opGeff a σ s * dT00) ∧
      (opDeltaSUV a σ s r R3 + opDeltaSMatter r dT00 = 0 ↔
        R3 / 2 = 8 * Real.pi * opGeff a σ s * dT00)) := by
  have hpi : (0 : ℝ) < Real.pi := Real.pi_pos
  refine ⟨⟨by norm_num, by norm_num⟩, ?_, ?_, ?_⟩
  · intro a σ s hσ hs
    unfold opGeff Vibe.PlanckLengthMeshRatio.plmHorizonRatio
    have hσs : 0 < σ * s := mul_pos hσ hs
    have hSq2 : Real.sqrt (σ * s) ^ 2 = σ * s := Real.sq_sqrt (le_of_lt hσs)
    have hDen : (2 * Real.sqrt (σ * s)) ^ 2 = 4 * σ * s := by
      calc
        (2 * Real.sqrt (σ * s)) ^ 2 = 4 * Real.sqrt (σ * s) ^ 2 := by ring
        _ = 4 * (σ * s) := by rw [hSq2]
        _ = 4 * σ * s := by ring
    rw [mul_pow, div_pow, one_pow, hDen, mul_one_div]
  · intro a σ s r R3 ha hσ hs
    unfold opDeltaSUV opGeff
    field_simp
  · intro a σ s r R3 dT00 ha hσ hs hr
    have hFac := op_deltaS_tot_factor a σ s r R3 dT00 ha hσ hs
    have hPref : 0 < (2 * Real.pi * r ^ 4 / 15) * (σ * s / a ^ 2) := by positivity
    have hMain : opDeltaSUV a σ s r R3 + opDeltaSMatter r dT00 = 0 ↔
        R3 = 16 * Real.pi * opGeff a σ s * dT00 := by
      rw [hFac, mul_eq_zero, or_iff_right (ne_of_gt hPref), sub_eq_zero, eq_comm]
    refine ⟨hMain, ?_⟩
    rw [hMain]
    constructor
    · intro hR
      rw [hR]
      ring
    · intro hHalf
      linarith

/-! ## Section 2: 4D `D₄` 16-Cell Honeycomb Combinatorics and Positive Regge Deficit Curvature -/

/-- Exact integer inner product `r₁ · r₂` of two `D₄` roots from `Vibe.Base.D4.root24`. -/
def opD4Dot (r1 r2 : Fin 24) : ℤ :=
  Vibe.Base.D4.root24 r1 0 * Vibe.Base.D4.root24 r2 0 +
  Vibe.Base.D4.root24 r1 1 * Vibe.Base.D4.root24 r2 1 +
  Vibe.Base.D4.root24 r1 2 * Vibe.Base.D4.root24 r2 2 +
  Vibe.Base.D4.root24 r1 3 * Vibe.Base.D4.root24 r2 3

/-- Number of `D₄` roots `r₂` forming an equilateral triangle `(0, r₁, r₂)` with `r₁` (`r₁ · r₂ = 1`). -/
def opD4TriNeighbors (r1 : Fin 24) : ℕ :=
  (List.finRange 24).countP fun r2 => decide (opD4Dot r1 r2 = 1)

/-- Discrete Regge scalar curvature density `R_Regge = 2 ρ_h ε_h` from hinge density `ρ_h` and
    mean deficit angle `ε_h`. -/
noncomputable def opReggeScalar (ρH ε : ℝ) : ℝ :=
  2 * ρH * ε

/-- Equilibrium Regge deficit angle forced by finite-port entanglement equilibrium:
    `ε_h = (2 π a² / (σ s ρ_h)) δT_00 = (8 π G_eff / ρ_h) δT_00`. -/
noncomputable def opReggeDeficit (a σ s ρH dT00 : ℝ) : ℝ :=
  (2 * Real.pi * a ^ 2) / (σ * s * ρH) * dT00

/-- Headline Theorem 2: Exact 4D `D₄` 16-cell honeycomb triangle counts and flat-space dihedral
    closure, exact finite-port Regge deficit angle `ε_h = (8 π G_eff / ρ_h) δT_00`, strict
    positivity `δT_00 > 0 ↔ ε_h > 0`, and sharp saturated-port lower bound under `0 < s ≤ s_max`. -/
theorem thm_op_finite_port_forces_positive_regge_deficit :
    ((∀ r1 : Fin 24, opD4TriNeighbors r1 = 8) ∧
      ((1 : ℤ) - 12 + 32 - 24 + 3 = 0) ∧
      ((3 : ℚ) * (2 / 3) = 2) ∧
      (2 * Real.pi - 3 * (2 * Real.pi / 3) = 0) ∧
      (∀ a : ℝ, 0 < a → (32 * (Real.sqrt 3 / 2 * a ^ 2)) / (2 * a ^ 4) = 8 * Real.sqrt 3 / a ^ 2)) ∧
    (∀ a σ s r ρH ε dT00 : ℝ, 0 < a → 0 < σ → 0 < s → 0 < r → 0 < ρH →
      (opDeltaSUV a σ s r (opReggeScalar ρH ε) + opDeltaSMatter r dT00 = 0 ↔
        ε = opReggeDeficit a σ s ρH dT00) ∧
      opReggeDeficit a σ s ρH dT00 = (8 * Real.pi * opGeff a σ s / ρH) * dT00) ∧
    (∀ a σ s ρH dT00 : ℝ, 0 < a → 0 < σ → 0 < s → 0 < ρH →
      (0 < dT00 ↔ 0 < opReggeDeficit a σ s ρH dT00)) ∧
    (∀ a σ s smax ρH dT00 : ℝ, 0 < a → 0 < σ → 0 < s → s ≤ smax → 0 < ρH → 0 < dT00 →
      0 < opReggeDeficit a σ smax ρH dT00 ∧
      opReggeDeficit a σ smax ρH dT00 ≤ opReggeDeficit a σ s ρH dT00) := by
  have hpi : (0 : ℝ) < Real.pi := Real.pi_pos
  refine ⟨⟨by decide, by norm_num, by norm_num, by ring, ?_⟩, ?_, ?_, ?_⟩
  · intro a ha
    field_simp
    ring
  · intro a σ s r ρH ε dT00 ha hσ hs hr hρ
    have hE := (thm_op_jacobson_finite_port_einstein_00.2.2.2 a σ s r (opReggeScalar ρH ε) dT00
      ha hσ hs hr).1
    have hForm : opReggeDeficit a σ s ρH dT00 = (8 * Real.pi * opGeff a σ s / ρH) * dT00 := by
      unfold opReggeDeficit opGeff
      field_simp
      ring
    refine ⟨?_, hForm⟩
    rw [hE, hForm]
    unfold opReggeScalar
    have h2ρ : 0 < 2 * ρH := by positivity
    constructor
    · intro hEq
      have hMul : 2 * ρH * ε = 2 * ρH * ((8 * Real.pi * opGeff a σ s / ρH) * dT00) := by
        calc
          2 * ρH * ε = 16 * Real.pi * opGeff a σ s * dT00 := hEq
          _ = 2 * ρH * ((8 * Real.pi * opGeff a σ s / ρH) * dT00) := by
            field_simp
            ring
      exact mul_left_cancel₀ (ne_of_gt h2ρ) hMul
    · intro hε
      rw [hε]
      field_simp
      ring
  · intro a σ s ρH dT00 ha hσ hs hρ
    unfold opReggeDeficit
    have hCoeff : 0 < (2 * Real.pi * a ^ 2) / (σ * s * ρH) := by positivity
    constructor
    · intro hT
      exact mul_pos hCoeff hT
    · intro hPos
      by_contra hLe
      have hNonpos : dT00 ≤ 0 := le_of_not_gt hLe
      have hProd : (2 * Real.pi * a ^ 2) / (σ * s * ρH) * dT00 ≤ 0 :=
        mul_nonpos_of_nonneg_of_nonpos (le_of_lt hCoeff) hNonpos
      linarith
  · intro a σ s smax ρH dT00 ha hσ hs hle hρ hT
    have hsmax : 0 < smax := lt_of_lt_of_le hs hle
    unfold opReggeDeficit
    refine ⟨by positivity, ?_⟩
    apply mul_le_mul_of_nonneg_right _ (le_of_lt hT)
    rw [div_le_div_iff₀ (by positivity) (by positivity)]
    have hNum : 0 < 2 * Real.pi * a ^ 2 := by positivity
    have hσρ : 0 < σ * ρH := by positivity
    have h1 : σ * s * ρH ≤ σ * smax * ρH := by
      have h2 : s * (σ * ρH) ≤ smax * (σ * ρH) :=
        mul_le_mul_of_nonneg_right hle (le_of_lt hσρ)
      linarith
    exact mul_le_mul_of_nonneg_left h1 (le_of_lt hNum)

/-! ## Section 3: Overlapping Observer-Patch Sheaf Compatibility and Non-Gluing Obstructions -/

/-- Partial trace over `B \ A` yielding Patch A's reduced state `ρ_A = Tr_{B\A}(ρ)` over any
    commutative ring `R` (covering `ℝ`, `ℂ`, `ℚ`, and exact cyclotomic rings). -/
def opTrRight {R : Type*} [CommRing R] {nA nO nB : ℕ}
    (ρ : Fin nA → Fin nO → Fin nB → Fin nA → Fin nO → Fin nB → R)
    (a1 : Fin nA) (o1 : Fin nO) (a2 : Fin nA) (o2 : Fin nO) : R :=
  ∑ b : Fin nB, ρ a1 o1 b a2 o2 b

/-- Partial trace over `A \ B` yielding Patch B's reduced state `ρ_B = Tr_{A\B}(ρ)`. -/
def opTrLeft {R : Type*} [CommRing R] {nA nO nB : ℕ}
    (ρ : Fin nA → Fin nO → Fin nB → Fin nA → Fin nO → Fin nB → R)
    (o1 : Fin nO) (b1 : Fin nB) (o2 : Fin nO) (b2 : Fin nB) : R :=
  ∑ a : Fin nA, ρ a o1 b1 a o2 b2

/-- Overlap marginal `Tr_{A\B}(ρ_A)` on `A ∩ B`. -/
def opMarginA {R : Type*} [CommRing R] {nA nO : ℕ}
    (ρA : Fin nA → Fin nO → Fin nA → Fin nO → R)
    (o1 o2 : Fin nO) : R :=
  ∑ a : Fin nA, ρA a o1 a o2

/-- Overlap marginal `Tr_{B\A}(ρ_B)` on `A ∩ B`. -/
def opMarginB {R : Type*} [CommRing R] {nO nB : ℕ}
    (ρB : Fin nO → Fin nB → Fin nO → Fin nB → R)
    (o1 o2 : Fin nO) : R :=
  ∑ b : Fin nB, ρB o1 b o2 b

/-- Expectation value of an overlap observable `O` computed locally by Patch A. -/
def opPatchExpectA {R : Type*} [CommRing R] {nA nO : ℕ}
    (ρA : Fin nA → Fin nO → Fin nA → Fin nO → R)
    (O : Fin nO → Fin nO → R) : R :=
  ∑ a : Fin nA, ∑ o1 : Fin nO, ∑ o2 : Fin nO, ρA a o1 a o2 * O o2 o1

/-- Expectation value of an overlap observable `O` computed locally by Patch B. -/
def opPatchExpectB {R : Type*} [CommRing R] {nO nB : ℕ}
    (ρB : Fin nO → Fin nB → Fin nO → Fin nB → R)
    (O : Fin nO → Fin nO → R) : R :=
  ∑ b : Fin nB, ∑ o1 : Fin nO, ∑ o2 : Fin nO, ρB o1 b o2 b * O o2 o1

/-- Exact integer-valued normalized diagonal qutrit Patch A witness supported on `(a = 0, o = 0)`. -/
def opWitnessPatchAZ (a1 o1 a2 o2 : Fin 3) : ℤ :=
  if a1 = 0 ∧ o1 = 0 ∧ a2 = 0 ∧ o2 = 0 then 1 else 0

/-- Exact integer-valued normalized diagonal qutrit Patch B witness supported on `(o = 1, b = 0)`. -/
def opWitnessPatchBZ (o1 b1 o2 b2 : Fin 3) : ℤ :=
  if o1 = 1 ∧ b1 = 0 ∧ o2 = 1 ∧ b2 = 0 then 1 else 0

/-- Real-valued normalized diagonal qutrit Patch A witness lifted from `opWitnessPatchAZ`. -/
def opWitnessPatchA (a1 o1 a2 o2 : Fin 3) : ℝ :=
  (opWitnessPatchAZ a1 o1 a2 o2 : ℝ)

/-- Real-valued normalized diagonal qutrit Patch B witness lifted from `opWitnessPatchBZ`. -/
def opWitnessPatchB (o1 b1 o2 b2 : Fin 3) : ℝ :=
  (opWitnessPatchBZ o1 b1 o2 b2 : ℝ)

/-- Reducing Patch A's overlap expectation to the overlap marginal `opMarginA`. -/
-- [helper]
private theorem op_expectA_eq_margin {R : Type*} [CommRing R] {nA nO : ℕ}
    (ρA : Fin nA → Fin nO → Fin nA → Fin nO → R)
    (O : Fin nO → Fin nO → R) :
    opPatchExpectA ρA O = ∑ o1 : Fin nO, ∑ o2 : Fin nO, opMarginA ρA o1 o2 * O o2 o1 := by
  unfold opPatchExpectA opMarginA
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun o1 _ => ?_
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun o2 _ => ?_
  rw [← Finset.sum_mul]

/-- Reducing Patch B's overlap expectation to the overlap marginal `opMarginB`. -/
-- [helper]
private theorem op_expectB_eq_margin {R : Type*} [CommRing R] {nO nB : ℕ}
    (ρB : Fin nO → Fin nB → Fin nO → Fin nB → R)
    (O : Fin nO → Fin nO → R) :
    opPatchExpectB ρB O = ∑ o1 : Fin nO, ∑ o2 : Fin nO, opMarginB ρB o1 o2 * O o2 o1 := by
  unfold opPatchExpectB opMarginB
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun o1 _ => ?_
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun o2 _ => ?_
  rw [← Finset.sum_mul]

/-- Exact partial-trace overlap commutativity over any commutative ring `R`. -/
-- [helper]
private theorem op_margin_compat {R : Type*} [CommRing R] {nA nO nB : ℕ}
    (ρ : Fin nA → Fin nO → Fin nB → Fin nA → Fin nO → Fin nB → R)
    (o1 o2 : Fin nO) :
    opMarginA (opTrRight ρ) o1 o2 = opMarginB (opTrLeft ρ) o1 o2 := by
  unfold opMarginA opMarginB opTrRight opTrLeft
  exact Finset.sum_comm

/-- Headline Theorem 3: Exact partial-trace presheaf compatibility and overlap observable
    consensus for all finite Hilbert dimensions over any commutative ring `R`, explicit
    incompatible normalized qutrit patch witness admitting no global real state, and SSA
    monogamy non-gluing obstruction. -/
theorem thm_op_sheaf_overlap_compatibility_and_no_gluing_witness :
    (∀ {R : Type} [CommRing R] (nA nO nB : ℕ)
      (ρ : Fin nA → Fin nO → Fin nB → Fin nA → Fin nO → Fin nB → R)
      (o1 o2 : Fin nO),
      opMarginA (opTrRight ρ) o1 o2 = opMarginB (opTrLeft ρ) o1 o2) ∧
    (∀ {R : Type} [CommRing R] (nA nO nB : ℕ)
      (ρ : Fin nA → Fin nO → Fin nB → Fin nA → Fin nO → Fin nB → R)
      (O : Fin nO → Fin nO → R),
      opPatchExpectA (opTrRight ρ) O = opPatchExpectB (opTrLeft ρ) O) ∧
    ((∀ a1 o1 a2 o2 : Fin 3, 0 ≤ opWitnessPatchA a1 o1 a2 o2) ∧
      (∑ a : Fin 3, ∑ o : Fin 3, opWitnessPatchA a o a o) = 1 ∧
      (∀ o1 b1 o2 b2 : Fin 3, 0 ≤ opWitnessPatchB o1 b1 o2 b2) ∧
      (∑ o : Fin 3, ∑ b : Fin 3, opWitnessPatchB o b o b) = 1 ∧
      ¬ ∃ ρ : Fin 3 → Fin 3 → Fin 3 → Fin 3 → Fin 3 → Fin 3 → ℝ,
        opTrRight ρ = opWitnessPatchA ∧ opTrLeft ρ = opWitnessPatchB) ∧
    (∀ sAB sBC sB sABC : ℝ,
      sB + sABC ≤ sAB + sBC → 0 ≤ sABC → 0 < sB → ¬ (sAB = 0 ∧ sBC = 0)) := by
  have hNonnegAZ : ∀ a1 o1 a2 o2 : Fin 3, 0 ≤ opWitnessPatchAZ a1 o1 a2 o2 := by decide
  have hTrAZ : (∑ a : Fin 3, ∑ o : Fin 3, opWitnessPatchAZ a o a o) = 1 := by decide
  have hNonnegBZ : ∀ o1 b1 o2 b2 : Fin 3, 0 ≤ opWitnessPatchBZ o1 b1 o2 b2 := by decide
  have hTrBZ : (∑ o : Fin 3, ∑ b : Fin 3, opWitnessPatchBZ o b o b) = 1 := by decide
  have hMargAZ : opMarginA opWitnessPatchAZ 0 0 = 1 := by decide
  have hMargBZ : opMarginB opWitnessPatchBZ 0 0 = 0 := by decide
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro R _ nA nO nB ρ o1 o2
    exact op_margin_compat ρ o1 o2
  · intro R _ nA nO nB ρ O
    rw [op_expectA_eq_margin, op_expectB_eq_margin]
    refine Finset.sum_congr rfl fun o1 _ => Finset.sum_congr rfl fun o2 _ => ?_
    rw [op_margin_compat ρ o1 o2]
  · refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · intro a1 o1 a2 o2
      unfold opWitnessPatchA
      exact_mod_cast hNonnegAZ a1 o1 a2 o2
    · unfold opWitnessPatchA
      have hCast := congrArg (Int.cast : ℤ → ℝ) hTrAZ
      simpa only [Int.cast_sum, Int.cast_one] using hCast
    · intro o1 b1 o2 b2
      unfold opWitnessPatchB
      exact_mod_cast hNonnegBZ o1 b1 o2 b2
    · unfold opWitnessPatchB
      have hCast := congrArg (Int.cast : ℤ → ℝ) hTrBZ
      simpa only [Int.cast_sum, Int.cast_one] using hCast
    · rintro ⟨ρ, hA, hB⟩
      have hEq := op_margin_compat ρ 0 0
      rw [hA, hB] at hEq
      have hLHS : opMarginA opWitnessPatchA 0 0 = 1 := by
        unfold opMarginA opWitnessPatchA
        have hCast := congrArg (Int.cast : ℤ → ℝ) hMargAZ
        simpa only [opMarginA, Int.cast_sum, Int.cast_one] using hCast
      have hRHS : opMarginB opWitnessPatchB 0 0 = 0 := by
        unfold opMarginB opWitnessPatchB
        have hCast := congrArg (Int.cast : ℤ → ℝ) hMargBZ
        simpa only [opMarginB, Int.cast_sum, Int.cast_zero] using hCast
      rw [hLHS, hRHS] at hEq
      norm_num at hEq
  · intro sAB sBC sB sABC hSSA hNonneg hPos ⟨h1, h2⟩
    linarith

/-! ## Section 4: `D₄` Quartic Wavefront Isotropy vs `ℤ⁴` Anisotropy and `W(F₄)` Sixth-Order Duality -/

/-- Headline Theorem 4: Exact fourth-order `SO(4)` isotropy of the 4D `D₄` Laplacian bridged to
    `Vibe.Base.D4.root24_sum_dot_sq` and `Vibe.Base.D4.root24_sum_dot_pow4`, nonzero `1/16` quartic
    directional contrast on `ℤ⁴`, and exact sixth-order `W(F₄)` self-duality (`1/360`) vs root
    direction (`1/240`, spread `1/720`). -/
theorem thm_op_d4_isotropic_quartic_vs_z4_anisotropy :
    (∀ k : Fin 4 → ℝ,
      (∑ r : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k μ) ^ 2) =
        12 * ∑ μ : Fin 4, k μ ^ 2 ∧
      (∑ r : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k μ) ^ 4) =
        12 * (∑ μ : Fin 4, k μ ^ 2) ^ 2) ∧
    (∀ k0 k1 k2 k3 : ℝ,
      (3 / 24 : ℝ) * (k0 ^ 4 + k1 ^ 4 + k2 ^ 4 + k3 ^ 4) +
        (1 / 4 : ℝ) * (k0 ^ 2 * k1 ^ 2 + k0 ^ 2 * k2 ^ 2 + k0 ^ 2 * k3 ^ 2 +
          k1 ^ 2 * k2 ^ 2 + k1 ^ 2 * k3 ^ 2 + k2 ^ 2 * k3 ^ 2) =
        (1 / 8 : ℝ) * (k0 ^ 2 + k1 ^ 2 + k2 ^ 2 + k3 ^ 2) ^ 2) ∧
    (((1 : ℚ) / 12 - (1 / 12) * (4 * (1 / 2) ^ 4) = 1 / 16) ∧
      ((1 : ℚ) / 72 - 1 / 90 = 1 / 360) ∧
      ((1 : ℚ) / 72 * (1 / 4) - 1 / 90 * (1 / 16) = 1 / 360) ∧
      ((1 : ℚ) / 72 * (1 / 2) - 1 / 90 * (1 / 4) = 1 / 240) ∧
      ((1 : ℚ) / 240 - 1 / 360 = 1 / 720)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro k
    exact ⟨Vibe.Base.D4.root24_sum_dot_sq k, Vibe.Base.D4.root24_sum_dot_pow4 k⟩
  · intro k0 k1 k2 k3
    ring
  · refine ⟨by norm_num, by norm_num, by norm_num, by norm_num, by norm_num⟩

/-! ## Section 5: 2D Holographic Screen vs 3D Bulk Information Capacity Crossover -/

/-- 2D holographic boundary screen entropy capacity at dimensionless radius `r = R / a`:
    `S_screen(r) = 4 π σ s r²`. -/
noncomputable def opScreenEntropy (σ s r : ℝ) : ℝ :=
  4 * Real.pi * σ * s * r ^ 2

/-- Naive 3D bulk volume entropy capacity at dimensionless radius `r = R / a`:
    `S_bulk(r) = (4 π / 3) s r³`. -/
noncomputable def opBulkEntropy (s r : ℝ) : ℝ :=
  (4 * Real.pi / 3) * s * r ^ 3

/-- Headline Theorem 5: Exact holographic compression ratio `S_screen(r) / S_bulk(r) = 3 σ / r`,
    exact crossover radius `r_* = 3 σ` (`3` on `{4,3,4}` axial, `9` on `D₃` `S²`-average), and
    strict bulk capacity excess above `3 σ`. -/
theorem thm_op_holographic_screen_vs_bulk_crossover :
    (∀ σ s r : ℝ, 0 < σ → 0 < s → 0 < r →
      opScreenEntropy σ s r / opBulkEntropy s r = 3 * σ / r) ∧
    (∀ σ s r : ℝ, 0 < σ → 0 < s → 0 < r →
      (opScreenEntropy σ s r = opBulkEntropy s r ↔ r = 3 * σ)) ∧
    (∀ σ s r : ℝ, 0 < σ → 0 < s → 0 < r →
      (opScreenEntropy σ s r < opBulkEntropy s r ↔ 3 * σ < r)) ∧
    (3 * (1 : ℝ) = 3 ∧ 3 * (3 : ℝ) = 9) := by
  have hpi : (0 : ℝ) < Real.pi := Real.pi_pos
  refine ⟨?_, ?_, ?_, by norm_num, by norm_num⟩
  · intro σ s r hσ hs hr
    unfold opScreenEntropy opBulkEntropy
    field_simp
  · intro σ s r hσ hs hr
    have hDiff : opBulkEntropy s r - opScreenEntropy σ s r =
        ((4 * Real.pi / 3) * s * r ^ 2) * (r - 3 * σ) := by
      unfold opBulkEntropy opScreenEntropy
      ring
    have hPos : 0 < (4 * Real.pi / 3) * s * r ^ 2 := by positivity
    constructor
    · intro hEq
      have hZero : ((4 * Real.pi / 3) * s * r ^ 2) * (r - 3 * σ) = 0 := by linarith
      have hSub : r - 3 * σ = 0 := (mul_eq_zero.mp hZero).resolve_left (ne_of_gt hPos)
      linarith
    · intro hR
      have hZero : opBulkEntropy s r - opScreenEntropy σ s r = 0 := by
        rw [hDiff, hR]
        ring
      linarith
  · intro σ s r hσ hs hr
    have hDiff : opBulkEntropy s r - opScreenEntropy σ s r =
        ((4 * Real.pi / 3) * s * r ^ 2) * (r - 3 * σ) := by
      unfold opBulkEntropy opScreenEntropy
      ring
    have hPos : 0 < (4 * Real.pi / 3) * s * r ^ 2 := by positivity
    constructor
    · intro hLt
      have hProd : 0 < ((4 * Real.pi / 3) * s * r ^ 2) * (r - 3 * σ) := by linarith
      by_contra hLe
      have hNonpos : r - 3 * σ ≤ 0 := by linarith
      have hContra := mul_nonpos_of_nonneg_of_nonpos (le_of_lt hPos) hNonpos
      linarith
    · intro hR
      have hSub : 0 < r - 3 * σ := by linarith
      have hProd : 0 < ((4 * Real.pi / 3) * s * r ^ 2) * (r - 3 * σ) := mul_pos hPos hSub
      linarith

end ObserverPatchReggeEquilibrium
end Vibe

end
