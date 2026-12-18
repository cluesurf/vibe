module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Norm
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecificLimits.Normed
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Topology.Order.IntermediateValue

/-!
# Curved 5D Branching Orbifold Threshold, `D₄` Horosphere Reflection Positivity, Continuum `SU(3)` Action Matching, and `D₄` Theta Moduli Boundaries

Scope: Three explicit, custom-axiom-free Lean 4.35.0 public headline theorems.
Part 1 proves the sharp `ℓ²` normalizability and per-shell decay threshold `α > (1 / 2) ln b` for
exponential decay against hyperbolic shell branching `b > 1`, distinguishing the per-graph-step
combinatorial shell branching `b_step = 14.7` (decay rate per graph step
`α_step > (1 / 2) ln(14.7) ∈ (1.34, 1.35)`, instantiated directly on `shellMass` at `b = 147 / 10`
for `α = 1.34` and `α = 1.35`) from the per-unit-hyperbolic-distance metric volume growth
`b_metric = exp(h_eff)` at `h_eff = 4.4257` (decay rate per unit geodesic distance
`α_metric > h_eff / 2 = 2.21285`, tested at sub-threshold `α = 1` and super-threshold `α = 4.87`,
related by the per-hop geodesic step `ℓ_step = ln(14.7) / h_eff`). Part 1 also proves exact chiral
orbifold zero-mode counting and zero mirror modes on every finite radially graded directed acyclic
graph (`ker D_graph† = {0}`, symmetric (real Hermitian) chiral Hamiltonian `{H_graph, Γ_χ} = 0`),
and exact `W(F₄), 2O, and 2T` three-color representation splitting (`3 ≅ 1 ⊕ 2` over `ℝ` with
proven irreducibility of the `2`-dimensional complement `{v : Fin 3 → ℂ | v 0 + v 1 + v 2 = 0}`
over `ℂ`, and `3|_{ℤ₃} ≅ 1 ⊕ 1' ⊕ 1''` over `ℂ`). Because the three-color permutation action
factors through `W(F₄) ↠ S₃` (`2O / Q₈ ≅ S₃`, `2T / Q₈ ≅ ℤ₃`), the central element `-I ∈ Q₈` lies
in the kernel so the irreducible `2` in `1 ⊕ 2` is a bosonic doublet (`-I ↦ +I₃`, trace `+3`),
whereas a faithful spinorial `2_s ⊕ 1` satisfies `-I ↦ diag(-1, -1, 1)` (trace `-1`, obstructed
by `3 ≠ -1`).
Part 2 proves exact `D₄` coordinate and body-diagonal `6 + 12 + 6 = 24` root slicing intertwined by
the orthogonal Hadamard involution `H₄`, exact positive-half bijection linking `d4ForwardRoot` to
`d4Root`, primitive `D₄` integer lattice basis covolume `V_site(D₄) = 1 / 2` under unit
nearest-neighbor rescaling, site-reflection preservation vs link-reflection parity failure, the
universal zero-crossing-triangle theorem (`S_cross = 0`) across every integer hyperplane, the
exact `24`-root `D₄` Laplacian symbol identity `d4_laplacian_symbol_eq`, the normalized discrete
Green's function `d4Green` solving the full `t ∈ ℤ` Green's equation with `t = 0` normalization and
universal site-reflection Osterwalder-Schrader positivity across all momenta including all four
`BZ(D₃)` interior inequalities at `(3π / 4, 2π / 3, 0)` where naive one-step link reflection fails,
and exact continuum `F_{MN}²` `SU(3)` Wilson action matching on `D₄ × [0, L₅]` vs `ℤ⁴ × [0, L₅]`.
Part 3 proves exact algebraic `D₄` theta relations for `E₄`, `E₆`, and `Δ`, unique integer
`SL(2, ℤ)` modular weight `k_W = -3` forced by `K(τ) = -3 ln(2 Im τ)`, universal real-cubic
CP-boundary intersection via the intermediate value theorem vs strictly positive irreducible
quadratics locking complex conjugate interior roots on the four minimal polynomials
`(1 + 4 u², 1 + 3 u + 3 u², 1 + 6 u + 10 u², 3 + 9 u + 8 u²)`, and canonical `Spin(10)` `120_H`
antisymmetric rank-`≤ 2` Clebsch algebra plus the upper-half-plane scalar-weight `SL(2, ℤ)`
covariance obstruction for summing `k = 0` and `k = -2` operators at equal field weights.

Does not prove: Dynamical selection of bulk fermion localization parameters or Yukawa couplings,
derivation of the externally supplied geometric and numerical parameters `b = 14.7`,
`h_eff = 4.4257`, and `α = 4.87` as Coxeter growth rates in Lean, explicit construction of the
external group quotient homomorphisms `W(F₄) ↠ S₃`, `2O / Q₈ ≅ S₃`, and `2T / Q₈ ≅ ℤ₃`, full
infinite-volume `SU(3)` lattice Monte Carlo phase diagrams or Creutz string-tension extraction,
analytic `q`-series identities expressing modular forms in terms of Jacobi theta functions,
multi-field supergravity scalar potential minimization, or two-loop renormalization-group fits to
fermion masses and mixings.

Headline theorems:
1. `Vibe.Curved5DOrbifoldD4HorosphereOSAndD4ThetaModuli.thm_codm_curved_5d_branching_orbifold_threshold_and_wf4_2o_2t_generation_splitting`
2. `Vibe.Curved5DOrbifoldD4HorosphereOSAndD4ThetaModuli.thm_codm_d4_horosphere_os_reflection_positivity_and_continuum_su3_action_matching`
3. `Vibe.Curved5DOrbifoldD4HorosphereOSAndD4ThetaModuli.thm_codm_d4_theta_identities_cubic_cp_nogo_and_120h_spin10_clebsch_algebra`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace Curved5DOrbifoldD4HorosphereOSAndD4ThetaModuli

open scoped BigOperators Matrix ComplexConjugate

/-! ## Section 1: Hyperbolic Branching Threshold, General Curved-Graph Chiral Orbifold, and `W(F₄), 2O, and 2T` Representation Splitting -/

/-- Shell-`r` `ℓ²` mass of an exponentially decaying radial profile `exp(-α r)` summed over a
    hyperbolic branching shell of multiplicity `c * b ^ r`. Here `(b, α)` may represent either the
    per-graph-step combinatorial shell branching `b_step` with per-step decay rate `α_step`, or the
    per-unit-hyperbolic-distance metric volume growth `b_metric = exp(h_eff)` with per-unit-geodesic
    decay rate `α_metric` (related via per-hop geodesic step `ℓ_step = ln(b_step) / h_eff`). -/
def shellMass (c b α : ℝ) (r : ℕ) : ℝ :=
  c * b ^ r * (Real.exp (-α * (r : ℝ))) ^ 2

theorem shellMass_eq_geom (c b α : ℝ) (r : ℕ) :
    shellMass c b α r = c * (b * Real.exp (-2 * α)) ^ r := by
  unfold shellMass
  have hexp : (Real.exp (-α * (r : ℝ))) ^ 2 = (Real.exp (-2 * α)) ^ r := by
    rw [← Real.exp_nat_mul, ← Real.exp_nat_mul]
    congr 1
    push_cast
    ring
  rw [hexp, mul_pow]
  ring

private lemma geom_ratio_lt_one_iff {b α : ℝ} (hb : 0 < b) :
    b * Real.exp (-2 * α) < 1 ↔ (1 / 2 : ℝ) * Real.log b < α := by
  have hpos : 0 < b * Real.exp (-2 * α) := mul_pos hb (Real.exp_pos _)
  rw [← Real.log_lt_log_iff hpos zero_lt_one, Real.log_mul hb.ne' (Real.exp_pos _).ne',
    Real.log_exp, Real.log_one]
  constructor <;> intro h <;> linarith

private lemma one_le_geom_ratio_iff {b α : ℝ} (hb : 0 < b) :
    1 ≤ b * Real.exp (-2 * α) ↔ α ≤ (1 / 2 : ℝ) * Real.log b := by
  constructor
  · intro h
    by_contra hlt
    have hlt' : (1 / 2 : ℝ) * Real.log b < α := lt_of_not_ge hlt
    have hq : b * Real.exp (-2 * α) < 1 := (geom_ratio_lt_one_iff hb).2 hlt'
    linarith
  · intro h
    by_contra hlt
    have hlt' : b * Real.exp (-2 * α) < 1 := lt_of_not_ge hlt
    have hα : (1 / 2 : ℝ) * Real.log b < α := (geom_ratio_lt_one_iff hb).1 hlt'
    linarith

theorem shellMass_step_lt_iff {c b α : ℝ} (hc : 0 < c) (hb : 1 < b) (r : ℕ) :
    shellMass c b α (r + 1) < shellMass c b α r ↔ (1 / 2 : ℝ) * Real.log b < α := by
  have hb0 : 0 < b := lt_trans zero_lt_one hb
  rw [shellMass_eq_geom, shellMass_eq_geom, pow_succ]
  have hterm : 0 < c * (b * Real.exp (-2 * α)) ^ r := by positivity
  have hmul : c * ((b * Real.exp (-2 * α)) ^ r * (b * Real.exp (-2 * α))) <
      c * (b * Real.exp (-2 * α)) ^ r ↔ b * Real.exp (-2 * α) < 1 := by
    have hrew : c * ((b * Real.exp (-2 * α)) ^ r * (b * Real.exp (-2 * α))) =
        (c * (b * Real.exp (-2 * α)) ^ r) * (b * Real.exp (-2 * α)) := by ring
    rw [hrew]
    constructor
    · intro h
      nlinarith
    · intro h
      nlinarith
  rw [hmul, geom_ratio_lt_one_iff hb0]

theorem shellMass_summable_iff {c b α : ℝ} (hc : 0 < c) (hb : 1 < b) :
    Summable (shellMass c b α) ↔ (1 / 2 : ℝ) * Real.log b < α := by
  have hb0 : 0 < b := lt_trans zero_lt_one hb
  have hfun : shellMass c b α = fun r => c * (b * Real.exp (-2 * α)) ^ r := by
    funext r
    exact shellMass_eq_geom c b α r
  rw [hfun, summable_mul_left_iff hc.ne', summable_geometric_iff_norm_lt_one]
  have hqnn : 0 ≤ b * Real.exp (-2 * α) := le_of_lt (mul_pos hb0 (Real.exp_pos _))
  rw [Real.norm_of_nonneg hqnn, geom_ratio_lt_one_iff hb0]

theorem shellMass_le_of_le_threshold {c b α : ℝ} (hc : 0 < c) (hb : 1 < b)
    (hα : α ≤ (1 / 2 : ℝ) * Real.log b) (r : ℕ) :
    c ≤ shellMass c b α r := by
  have hb0 : 0 < b := lt_trans zero_lt_one hb
  have hq : 1 ≤ b * Real.exp (-2 * α) := (one_le_geom_ratio_iff hb0).2 hα
  have hpow : 1 ≤ (b * Real.exp (-2 * α)) ^ r := one_le_pow₀ hq
  rw [shellMass_eq_geom]
  nlinarith

theorem half_log_branching_147_bounds :
    (134 / 100 : ℝ) < (1 / 2 : ℝ) * Real.log (147 / 10 : ℝ) ∧
      (1 / 2 : ℝ) * Real.log (147 / 10 : ℝ) < (135 / 100 : ℝ) := by
  have he1_lo : (27182818283 / 10000000000 : ℝ) < Real.exp 1 := by
    have h := Real.exp_one_gt_d9
    linarith
  have he1_hi : Real.exp 1 < (27182818286 / 10000000000 : ℝ) := by
    have h := Real.exp_one_lt_d9
    linarith
  have he2_eq : Real.exp 2 = Real.exp 1 * Real.exp 1 := by
    rw [← Real.exp_add]
    norm_num
  have hlo : (134 / 100 : ℝ) < (1 / 2 : ℝ) * Real.log (147 / 10 : ℝ) := by
    have hbound := Real.exp_bound (x := (17 / 25 : ℝ)) (n := 5)
      (by norm_num) (by norm_num)
    have hsum :
        (∑ m ∈ Finset.range 5, (17 / 25 : ℝ) ^ m / (m.factorial : ℝ)) =
          1 + (17 / 25 : ℝ) + (17 / 25 : ℝ) ^ 2 / 2 + (17 / 25 : ℝ) ^ 3 / 6 +
            (17 / 25 : ℝ) ^ 4 / 24 := by
      simp [Finset.sum_range_succ, Nat.factorial]
    have hexp68 : Real.exp (17 / 25 : ℝ) < (198 / 100 : ℝ) := by
      have habs := (abs_le.mp hbound).2
      rw [hsum] at habs
      norm_num [Nat.factorial] at habs
      linarith
    have hexp2_hi : Real.exp 2 < (739 / 100 : ℝ) := by
      rw [he2_eq]
      nlinarith [Real.exp_pos 1]
    have hexp268 : Real.exp (67 / 25 : ℝ) < (147 / 10 : ℝ) := by
      have hsplit : Real.exp (67 / 25 : ℝ) = Real.exp 2 * Real.exp (17 / 25 : ℝ) := by
        rw [← Real.exp_add]
        norm_num
      rw [hsplit]
      nlinarith [Real.exp_pos 2, Real.exp_pos (17 / 25 : ℝ)]
    have hlog : (67 / 25 : ℝ) < Real.log (147 / 10 : ℝ) := by
      rw [Real.lt_log_iff_exp_lt (by norm_num)]
      exact hexp268
    linarith
  have hhi : (1 / 2 : ℝ) * Real.log (147 / 10 : ℝ) < (135 / 100 : ℝ) := by
    have hsum_le := Real.sum_le_exp_of_nonneg (x := (7 / 10 : ℝ)) (by norm_num) 5
    have hsum :
        (∑ m ∈ Finset.range 5, (7 / 10 : ℝ) ^ m / (m.factorial : ℝ)) =
          1 + (7 / 10 : ℝ) + (7 / 10 : ℝ) ^ 2 / 2 + (7 / 10 : ℝ) ^ 3 / 6 +
            (7 / 10 : ℝ) ^ 4 / 24 := by
      simp [Finset.sum_range_succ, Nat.factorial]
    rw [hsum] at hsum_le
    have hexp70 : (201 / 100 : ℝ) < Real.exp (7 / 10 : ℝ) := by
      norm_num at hsum_le
      linarith
    have hexp2_lo : (738 / 100 : ℝ) < Real.exp 2 := by
      rw [he2_eq]
      nlinarith [Real.exp_pos 1]
    have hexp270 : (147 / 10 : ℝ) < Real.exp (27 / 10 : ℝ) := by
      have hsplit : Real.exp (27 / 10 : ℝ) = Real.exp 2 * Real.exp (7 / 10 : ℝ) := by
        rw [← Real.exp_add]
        norm_num
      rw [hsplit]
      nlinarith [Real.exp_pos 2, Real.exp_pos (7 / 10 : ℝ)]
    have hlog : Real.log (147 / 10 : ℝ) < (27 / 10 : ℝ) := by
      rw [Real.log_lt_iff_lt_exp (by norm_num)]
      exact hexp270
    linarith
  exact ⟨hlo, hhi⟩

/-- Curved-graph chiral orbifold Dirac operator mapping full-graph states `V → ℝ` to bulk
    vertices `{v // 0 < depth v} → ℝ` via an inward hopping kernel `W`. -/
def graphOrbifoldDirac {V : Type*} [Fintype V] (depth : V → ℕ) (W : V → V → ℝ)
    (ψ : V → ℝ) (v : {v : V // 0 < depth v}) : ℝ :=
  ψ v.1 - ∑ u : V, W v.1 u * ψ u

/-- Exact `ℓ²`-adjoint of `graphOrbifoldDirac` mapping bulk mirror states `{v // 0 < depth v} → ℝ`
    back to `V → ℝ`. -/
def graphOrbifoldDiracAdj {V : Type*} [Fintype V] [DecidableEq V] (depth : V → ℕ)
    (W : V → V → ℝ) (φ : {v : V // 0 < depth v} → ℝ) (u : V) : ℝ :=
  (if hu : 0 < depth u then φ ⟨u, hu⟩ else 0) -
    ∑ v : {v : V // 0 < depth v}, W v.1 u * φ v

/-- Recursive brane-to-bulk extension solving `graphOrbifoldDirac depth W ψ = 0` from arbitrary
    brane boundary data `ψ₀ : {v // depth v = 0} → ℝ` on any radially graded graph. -/
def graphOrbifoldExtend {V : Type*} [Fintype V] (depth : V → ℕ) (W : V → V → ℝ)
    (ψ₀ : {v : V // depth v = 0} → ℝ) (v : V) : ℝ :=
  if hv : depth v = 0 then
    ψ₀ ⟨v, hv⟩
  else
    ∑ u : V, if _ : depth u < depth v then W v u * graphOrbifoldExtend depth W ψ₀ u else 0
termination_by depth v

theorem graphOrbifoldExtend_brane {V : Type*} [Fintype V] (depth : V → ℕ) (W : V → V → ℝ)
    (ψ₀ : {v : V // depth v = 0} → ℝ) (v : V) (hv : depth v = 0) :
    graphOrbifoldExtend depth W ψ₀ v = ψ₀ ⟨v, hv⟩ := by
  rw [graphOrbifoldExtend]
  simp [hv]

theorem graphOrbifoldExtend_ker {V : Type*} [Fintype V] (depth : V → ℕ) (W : V → V → ℝ)
    (hW : ∀ v u, W v u ≠ 0 → depth u < depth v)
    (ψ₀ : {v : V // depth v = 0} → ℝ) (v : {v : V // 0 < depth v}) :
    graphOrbifoldDirac depth W (graphOrbifoldExtend depth W ψ₀) v = 0 := by
  unfold graphOrbifoldDirac
  have hne : depth v.1 ≠ 0 := Nat.ne_of_gt v.2
  conv_lhs => rw [graphOrbifoldExtend]
  simp only [hne, ↓reduceDIte]
  have hsum :
      (∑ u : V, if _ : depth u < depth v.1 then W v.1 u * graphOrbifoldExtend depth W ψ₀ u else 0) =
        ∑ u : V, W v.1 u * graphOrbifoldExtend depth W ψ₀ u := by
    refine Finset.sum_congr rfl fun u _ => ?_
    by_cases hlt : depth u < depth v.1
    · simp [hlt]
    · simp only [hlt, ↓reduceDIte]
      have hzero : W v.1 u = 0 := by
        by_contra hneW
        exact hlt (hW v.1 u hneW)
      simp [hzero]
  rw [hsum, sub_self]

theorem graphOrbifoldDirac_unique_extension {V : Type*} [Fintype V] (depth : V → ℕ)
    (W : V → V → ℝ) (hW : ∀ v u, W v u ≠ 0 → depth u < depth v)
    (ψ₀ : {v : V // depth v = 0} → ℝ) :
    ∃! ψ : V → ℝ,
      (∀ v (hv : depth v = 0), ψ v = ψ₀ ⟨v, hv⟩) ∧
        (∀ v : {v : V // 0 < depth v}, graphOrbifoldDirac depth W ψ v = 0) := by
  refine ⟨graphOrbifoldExtend depth W ψ₀,
    ⟨fun v hv => graphOrbifoldExtend_brane depth W ψ₀ v hv,
     fun v => graphOrbifoldExtend_ker depth W hW ψ₀ v⟩, ?_⟩
  intro ψ ⟨hBrane, hKer⟩
  have hEq : ∀ d : ℕ, ∀ v : V, depth v = d → ψ v = graphOrbifoldExtend depth W ψ₀ v := by
    intro d
    induction d using Nat.strong_induction_on with
    | h d ih =>
      intro v hdv
      by_cases hd0 : d = 0
      · have hv0 : depth v = 0 := by omega
        rw [hBrane v hv0, graphOrbifoldExtend_brane depth W ψ₀ v hv0]
      · have hvpos : 0 < depth v := by omega
        have hψv : ψ v = ∑ u : V, W v u * ψ u := by
          have hk := hKer ⟨v, hvpos⟩
          unfold graphOrbifoldDirac at hk
          linarith
        have hextv : graphOrbifoldExtend depth W ψ₀ v =
            ∑ u : V, W v u * graphOrbifoldExtend depth W ψ₀ u := by
          have hk := graphOrbifoldExtend_ker depth W hW ψ₀ ⟨v, hvpos⟩
          unfold graphOrbifoldDirac at hk
          linarith
        rw [hψv, hextv]
        refine Finset.sum_congr rfl fun u _ => ?_
        by_cases hWu : W v u = 0
        · simp [hWu]
        · have hlt : depth u < d := by
            have := hW v u hWu
            omega
          rw [ih (depth u) hlt u rfl]
  funext v
  exact hEq (depth v) v rfl

theorem graphOrbifoldDirac_adjoint {V : Type*} [Fintype V] [DecidableEq V] (depth : V → ℕ)
    (W : V → V → ℝ) (ψ : V → ℝ) (φ : {v : V // 0 < depth v} → ℝ) :
    ∑ v : {v : V // 0 < depth v}, graphOrbifoldDirac depth W ψ v * φ v =
      ∑ u : V, ψ u * graphOrbifoldDiracAdj depth W φ u := by
  unfold graphOrbifoldDirac graphOrbifoldDiracAdj
  simp only [sub_mul, mul_sub, Finset.sum_sub_distrib]
  have hdiag :
      ∑ v : {v : V // 0 < depth v}, ψ v.1 * φ v =
        ∑ u : V, ψ u * (if hu : 0 < depth u then φ ⟨u, hu⟩ else 0) := by
    have hfilt :
        ∑ u : V, ψ u * (if hu : 0 < depth u then φ ⟨u, hu⟩ else 0) =
          ∑ u ∈ Finset.univ.filter (fun u : V => 0 < depth u),
            ψ u * (if hu : 0 < depth u then φ ⟨u, hu⟩ else 0) := by
      rw [Finset.sum_filter]
      refine Finset.sum_congr rfl fun u _ => ?_
      by_cases hu : 0 < depth u <;> simp [hu]
    rw [hfilt]
    refine Finset.sum_nbij (fun v : {v : V // 0 < depth v} => v.1) ?_ ?_ ?_ ?_
    · intro v _
      exact Finset.mem_filter.2 ⟨Finset.mem_univ _, v.2⟩
    · intro a _ b _ hab
      exact Subtype.ext hab
    · intro u hu
      have hupos : 0 < depth u := (Finset.mem_filter.1 hu).2
      exact ⟨⟨u, hupos⟩, Finset.mem_univ _, rfl⟩
    · intro v _
      simp [v.2]
  have hoff :
      ∑ v : {v : V // 0 < depth v}, (∑ u : V, W v.1 u * ψ u) * φ v =
        ∑ u : V, ψ u * ∑ v : {v : V // 0 < depth v}, W v.1 u * φ v := by
    simp only [Finset.sum_mul, Finset.mul_sum]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun u _ => Finset.sum_congr rfl fun v _ => ?_
    ring
  rw [hdiag, hoff]

theorem graphOrbifoldDiracAdj_ker_eq_zero {V : Type*} [Fintype V] [DecidableEq V]
    (depth : V → ℕ) (W : V → V → ℝ) (hW : ∀ v u, W v u ≠ 0 → depth u < depth v)
    (φ : {v : V // 0 < depth v} → ℝ)
    (hAdj : ∀ u : V, graphOrbifoldDiracAdj depth W φ u = 0) :
    φ = 0 := by
  let M : ℕ := Finset.univ.sup depth
  have hleM : ∀ u : V, depth u ≤ M := fun u => Finset.le_sup (f := depth) (Finset.mem_univ u)
  have hzero : ∀ k : ℕ, ∀ v : {v : V // 0 < depth v}, M - depth v.1 = k → φ v = 0 := by
    intro k
    induction k using Nat.strong_induction_on with
    | h k ih =>
      intro v hkv
      have hu := hAdj v.1
      unfold graphOrbifoldDiracAdj at hu
      simp only [v.2, ↓reduceDIte] at hu
      have hφv : φ v = ∑ w : {w : V // 0 < depth w}, W w.1 v.1 * φ w := by linarith
      rw [hφv]
      refine Finset.sum_eq_zero fun w _ => ?_
      by_cases hWw : W w.1 v.1 = 0
      · simp [hWw]
      · have hlt : depth v.1 < depth w.1 := hW w.1 v.1 hWw
        have hwM : depth w.1 ≤ M := hleM w.1
        have hsub : M - depth w.1 < k := by omega
        rw [ih (M - depth w.1) hsub w rfl, mul_zero]
  funext v
  exact hzero (M - depth v.1) v rfl

/-- Coupled symmetric (real Hermitian) chiral Hamiltonian
    `H_graph (ψ_L, ψ_R) = (D_graph† ψ_R, D_graph ψ_L)` on
    `(V → ℝ) × ({v // 0 < depth v} → ℝ)`. -/
def graphChiralHamiltonian {V : Type*} [Fintype V] [DecidableEq V] (depth : V → ℕ)
    (W : V → V → ℝ) (state : (V → ℝ) × ({v : V // 0 < depth v} → ℝ)) :
    (V → ℝ) × ({v : V // 0 < depth v} → ℝ) :=
  (graphOrbifoldDiracAdj depth W state.2, graphOrbifoldDirac depth W state.1)

/-- Chiral grading `Γ_χ (ψ_L, ψ_R) = (ψ_L, -ψ_R)`. -/
def graphChiralGrading {V : Type*} (depth : V → ℕ)
    (state : (V → ℝ) × ({v : V // 0 < depth v} → ℝ)) :
    (V → ℝ) × ({v : V // 0 < depth v} → ℝ) :=
  (state.1, fun v => -state.2 v)

/-- Real `ℓ²` inner product on `(V → ℝ) × ({v // 0 < depth v} → ℝ)`. -/
def graphChiralInner {V : Type*} [Fintype V] (depth : V → ℕ)
    (a b : (V → ℝ) × ({v : V // 0 < depth v} → ℝ)) : ℝ :=
  (∑ u : V, a.1 u * b.1 u) + ∑ v : {v : V // 0 < depth v}, a.2 v * b.2 v

theorem graphChiralHamiltonian_symm {V : Type*} [Fintype V] [DecidableEq V] (depth : V → ℕ)
    (W : V → V → ℝ) (a b : (V → ℝ) × ({v : V // 0 < depth v} → ℝ)) :
    graphChiralInner depth (graphChiralHamiltonian depth W a) b =
      graphChiralInner depth a (graphChiralHamiltonian depth W b) := by
  unfold graphChiralInner graphChiralHamiltonian
  have h1 :
      ∑ u : V, graphOrbifoldDiracAdj depth W a.2 u * b.1 u =
        ∑ v : {v : V // 0 < depth v}, graphOrbifoldDirac depth W b.1 v * a.2 v := by
    rw [graphOrbifoldDirac_adjoint]
    refine Finset.sum_congr rfl fun u _ => mul_comm _ _
  have h2 :
      ∑ v : {v : V // 0 < depth v}, graphOrbifoldDirac depth W a.1 v * b.2 v =
        ∑ u : V, a.1 u * graphOrbifoldDiracAdj depth W b.2 u :=
    graphOrbifoldDirac_adjoint depth W a.1 b.2
  have h3 :
      ∑ v : {v : V // 0 < depth v}, graphOrbifoldDirac depth W b.1 v * a.2 v =
        ∑ v : {v : V // 0 < depth v}, a.2 v * graphOrbifoldDirac depth W b.1 v :=
    Finset.sum_congr rfl fun v _ => mul_comm _ _
  rw [h1, h2, h3, add_comm]

theorem graphChiralHamiltonian_anticomm {V : Type*} [Fintype V] [DecidableEq V] (depth : V → ℕ)
    (W : V → V → ℝ) (state : (V → ℝ) × ({v : V // 0 < depth v} → ℝ)) :
    (∀ u : V,
      (graphChiralHamiltonian depth W (graphChiralGrading depth state)).1 u +
        (graphChiralGrading depth (graphChiralHamiltonian depth W state)).1 u = 0) ∧
    (∀ v : {v : V // 0 < depth v},
      (graphChiralHamiltonian depth W (graphChiralGrading depth state)).2 v +
        (graphChiralGrading depth (graphChiralHamiltonian depth W state)).2 v = 0) := by
  constructor
  · intro u
    unfold graphChiralHamiltonian graphChiralGrading graphOrbifoldDiracAdj
    simp only [mul_neg, Finset.sum_neg_distrib]
    split_ifs <;> ring
  · intro v
    unfold graphChiralHamiltonian graphChiralGrading graphOrbifoldDirac
    ring

theorem graphChiralHamiltonian_ker_iff {V : Type*} [Fintype V] [DecidableEq V] (depth : V → ℕ)
    (W : V → V → ℝ) (hW : ∀ v u, W v u ≠ 0 → depth u < depth v)
    (ψL : V → ℝ) (ψR : {v : V // 0 < depth v} → ℝ) :
    graphChiralHamiltonian depth W (ψL, ψR) = (0, 0) ↔
      (∀ v : {v : V // 0 < depth v}, graphOrbifoldDirac depth W ψL v = 0) ∧ ψR = 0 := by
  constructor
  · intro h
    have h1 : graphOrbifoldDiracAdj depth W ψR = 0 := congrArg Prod.fst h
    have h2 : graphOrbifoldDirac depth W ψL = 0 := congrArg Prod.snd h
    refine ⟨fun v => congrFun h2 v, ?_⟩
    exact graphOrbifoldDiracAdj_ker_eq_zero depth W hW ψR (fun u => congrFun h1 u)
  · rintro ⟨hL, rfl⟩
    apply Prod.ext
    · funext u
      unfold graphChiralHamiltonian graphOrbifoldDiracAdj
      simp
    · funext v
      exact hL v

/-- Real `3 × 3` permutation representation of `S₃` on three color classes `{0, 1, 2}`. -/
def permMat3 (σ : Equiv.Perm (Fin 3)) : Matrix (Fin 3) (Fin 3) ℝ :=
  fun i j => if i = σ j then 1 else 0

/-- Complex `3 × 3` permutation representation of `S₃` on three color classes `{0, 1, 2}`. -/
def permMat3C (σ : Equiv.Perm (Fin 3)) : Matrix (Fin 3) (Fin 3) ℂ :=
  fun i j => if i = σ j then 1 else 0

/-- Explicit real orthogonal intertwiner `U_{S₃}` decomposing `3_color ≅ 1_{S₃} ⊕ 2_{S₃}`. -/
def s3Intertwiner : Matrix (Fin 3) (Fin 3) ℝ :=
  !![ 1 / Real.sqrt 3,  1 / Real.sqrt 2,  1 / Real.sqrt 6;
      1 / Real.sqrt 3, -(1 / Real.sqrt 2),  1 / Real.sqrt 6;
      1 / Real.sqrt 3,  0,                -(2 / Real.sqrt 6) ]

theorem s3Intertwiner_orthogonal : s3Intertwinerᵀ * s3Intertwiner = 1 := by
  have hs2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hs3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hs6 : Real.sqrt 6 ^ 2 = 6 := Real.sq_sqrt (by norm_num)
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Matrix.mul_apply, s3Intertwiner, Fin.sum_univ_three] <;>
    (field_simp; nlinarith [hs2, hs3, hs6])

theorem s3Intertwiner_block_diag (σ : Equiv.Perm (Fin 3)) :
    (s3Intertwinerᵀ * permMat3 σ * s3Intertwiner) 0 0 = 1 ∧
      (∀ j : Fin 3, j ≠ 0 →
        (s3Intertwinerᵀ * permMat3 σ * s3Intertwiner) 0 j = 0 ∧
        (s3Intertwinerᵀ * permMat3 σ * s3Intertwiner) j 0 = 0) := by
  have hcol0 : ∀ i : Fin 3, (permMat3 σ * s3Intertwiner) i 0 = s3Intertwiner i 0 := by
    intro i
    simp only [Matrix.mul_apply, permMat3]
    have hconst : ∀ j : Fin 3, s3Intertwiner j 0 = 1 / Real.sqrt 3 := by
      intro j
      fin_cases j <;> simp [s3Intertwiner]
    simp_rw [hconst]
    rw [Finset.sum_eq_single (σ.symm i)]
    · simp
    · intro j _ hj
      have hne : i ≠ σ j := by
        intro heq
        apply hj
        simpa using congrArg σ.symm heq.symm
      simp [hne]
    · intro hmem
      exact absurd (Finset.mem_univ _) hmem
  have hrow0 : ∀ j : Fin 3, (s3Intertwinerᵀ * permMat3 σ) 0 j = s3Intertwinerᵀ 0 j := by
    intro j
    simp only [Matrix.mul_apply, Matrix.transpose_apply, permMat3]
    have hconst : ∀ i : Fin 3, s3Intertwiner i 0 = 1 / Real.sqrt 3 := by
      intro i
      fin_cases i <;> simp [s3Intertwiner]
    simp_rw [hconst]
    rw [Finset.sum_eq_single (σ j)]
    · simp
    · intro i _ hi
      simp [hi]
    · intro hmem
      exact absurd (Finset.mem_univ _) hmem
  have hleft : ∀ k : Fin 3, (s3Intertwinerᵀ * permMat3 σ * s3Intertwiner) k 0 =
      (1 : Matrix (Fin 3) (Fin 3) ℝ) k 0 := by
    intro k
    rw [Matrix.mul_assoc]
    calc
      (s3Intertwinerᵀ * (permMat3 σ * s3Intertwiner)) k 0
          = ∑ i : Fin 3, s3Intertwinerᵀ k i * (permMat3 σ * s3Intertwiner) i 0 := rfl
      _ = ∑ i : Fin 3, s3Intertwinerᵀ k i * s3Intertwiner i 0 :=
            Finset.sum_congr rfl fun i _ => by rw [hcol0 i]
      _ = (s3Intertwinerᵀ * s3Intertwiner) k 0 := rfl
      _ = (1 : Matrix (Fin 3) (Fin 3) ℝ) k 0 := by rw [s3Intertwiner_orthogonal]
  have htop : ∀ j : Fin 3, (s3Intertwinerᵀ * permMat3 σ * s3Intertwiner) 0 j =
      (1 : Matrix (Fin 3) (Fin 3) ℝ) 0 j := by
    intro j
    calc
      ((s3Intertwinerᵀ * permMat3 σ) * s3Intertwiner) 0 j
          = ∑ k : Fin 3, (s3Intertwinerᵀ * permMat3 σ) 0 k * s3Intertwiner k j := rfl
      _ = ∑ k : Fin 3, s3Intertwinerᵀ 0 k * s3Intertwiner k j :=
            Finset.sum_congr rfl fun k _ => by rw [hrow0 k]
      _ = (s3Intertwinerᵀ * s3Intertwiner) 0 j := rfl
      _ = (1 : Matrix (Fin 3) (Fin 3) ℝ) 0 j := by rw [s3Intertwiner_orthogonal]
  refine ⟨by simpa using hleft 0, fun j hj => ⟨?_, ?_⟩⟩
  · simpa [hj.symm] using htop j
  · simpa [hj] using hleft j

/-- Primitive cube root of unity `ω = -1/2 + (√3 / 2) i`. -/
def omega3 : ℂ :=
  ⟨-(1 / 2 : ℝ), Real.sqrt 3 / 2⟩

theorem omega3_identities :
    omega3 ^ 2 + omega3 + 1 = 0 ∧
      omega3 ^ 3 = 1 ∧
      star omega3 = omega3 ^ 2 ∧
      omega3 ≠ 1 ∧
      omega3 ^ 2 ≠ 1 ∧
      omega3 ≠ omega3 ^ 2 := by
  have hs3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  have hsq : omega3 ^ 2 = ⟨-(1 / 2 : ℝ), -(Real.sqrt 3 / 2)⟩ := by
    apply Complex.ext <;> simp [omega3, sq] <;> nlinarith [hs3]
  have hsum : omega3 ^ 2 + omega3 + 1 = 0 := by
    rw [hsq]
    apply Complex.ext
    · simp [omega3]
      ring
    · simp [omega3]
  have hcube : omega3 ^ 3 = 1 := by
    calc
      omega3 ^ 3 = omega3 * omega3 ^ 2 := by ring
      _ = omega3 * (-(omega3 + 1)) := by
            have : omega3 ^ 2 = -(omega3 + 1) := by linear_combination hsum
            rw [this]
      _ = -(omega3 ^ 2 + omega3) := by ring
      _ = 1 := by linear_combination -hsum
  have hstar : star omega3 = omega3 ^ 2 := by
    rw [hsq]
    apply Complex.ext <;> simp [omega3]
  have hs3pos : 0 < Real.sqrt 3 := by positivity
  have hne1 : omega3 ≠ 1 := by
    intro h
    have him := congrArg Complex.im h
    simp [omega3] at him
  have hne2 : omega3 ^ 2 ≠ 1 := by
    intro h
    rw [hsq] at h
    have him := congrArg Complex.im h
    simp at him
  have hne12 : omega3 ≠ omega3 ^ 2 := by
    intro h
    rw [hsq] at h
    have him := congrArg Complex.im h
    simp [omega3] at him
    linarith
  exact ⟨hsum, hcube, hstar, hne1, hne2, hne12⟩

/-- Cyclic 3-cycle `(0 1 2)` generating `ℤ₃ ≅ 2T / Q₈`. -/
def cycle3 : Equiv.Perm (Fin 3) where
  toFun := ![1, 2, 0]
  invFun := ![2, 0, 1]
  left_inv := by intro i; fin_cases i <;> rfl
  right_inv := by intro i; fin_cases i <;> rfl

/-- Transposition `(0 1)` generating `S₃` together with `cycle3`. -/
def swap01 : Equiv.Perm (Fin 3) :=
  Equiv.swap 0 1

/-- Irreducibility of the two-dimensional `S₃` complement `{v : Fin 3 → ℂ | v 0 + v 1 + v 2 = 0}`
    over `ℂ` (and hence over `ℝ`): no nonzero vector in the complement is a simultaneous
    eigenvector of `cycle3` and `swap01`, so the complement contains no `1`-dimensional
    `S₃`-invariant complex subspace. -/
theorem s3_complement_irreducible_over_complex :
    ∀ (v : Fin 3 → ℂ) (μ₁ μ₂ : ℂ),
      v 0 + v 1 + v 2 = 0 →
      permMat3C cycle3 *ᵥ v = μ₁ • v →
      permMat3C swap01 *ᵥ v = μ₂ • v →
      v = 0 := by
  intro v μ₁ μ₂ hsum hc hs
  have hsw0 : swap01 0 = 1 := by decide
  have hsw1 : swap01 1 = 0 := by decide
  have hsw2 : swap01 2 = 2 := by decide
  have hc0 : v 2 = μ₁ * v 0 := by
    have h := congrFun hc 0
    simpa [Matrix.mulVec, dotProduct, permMat3C, cycle3, Fin.sum_univ_three] using h
  have hc1 : v 0 = μ₁ * v 1 := by
    have h := congrFun hc 1
    simpa [Matrix.mulVec, dotProduct, permMat3C, cycle3, Fin.sum_univ_three] using h
  have hc2 : v 1 = μ₁ * v 2 := by
    have h := congrFun hc 2
    simpa [Matrix.mulVec, dotProduct, permMat3C, cycle3, Fin.sum_univ_three] using h
  have hs0 : v 1 = μ₂ * v 0 := by
    have h := congrFun hs 0
    simp only [Matrix.mulVec, dotProduct, permMat3C, hsw0, hsw1, hsw2, Fin.sum_univ_three,
      Pi.smul_apply, smul_eq_mul, Fin.isValue, Fin.reduceEq, ↓reduceIte, zero_mul, one_mul,
      zero_add, add_zero] at h
    exact h
  have hs2 : v 2 = μ₂ * v 2 := by
    have h := congrFun hs 2
    simp only [Matrix.mulVec, dotProduct, permMat3C, hsw0, hsw1, hsw2, Fin.sum_univ_three,
      Pi.smul_apply, smul_eq_mul, Fin.isValue, Fin.reduceEq, ↓reduceIte, zero_mul, one_mul,
      zero_add, add_zero] at h
    exact h
  have hfac2 : (μ₂ - 1) * v 2 = 0 := by linear_combination -hs2
  rcases mul_eq_zero.1 hfac2 with hlam2 | hv2
  · have hlam2_eq : μ₂ = 1 := by linear_combination hlam2
    have hv10 : v 1 = v 0 := by
      rw [hlam2_eq, one_mul] at hs0
      exact hs0
    have hv20 : v 2 = -2 * v 0 := by linear_combination hsum - hv10
    have hfac1 : (μ₁ - 1) * v 0 = 0 := by
      rw [hv10] at hc1
      linear_combination -hc1
    rcases mul_eq_zero.1 hfac1 with hlam1 | hv0
    · have hlam1_eq : μ₁ = 1 := by linear_combination hlam1
      have hv2_eq : v 2 = v 0 := by
        rw [hlam1_eq, one_mul] at hc0
        exact hc0
      have h3v0 : (3 : ℂ) * v 0 = 0 := by linear_combination hv20 - hv2_eq
      have hv0 : v 0 = 0 := (mul_eq_zero.1 h3v0).resolve_left (by norm_num)
      funext i
      fin_cases i
      · simpa using hv0
      · simpa [hv10] using hv0
      · simp [hv20, hv0]
    · funext i
      fin_cases i
      · simpa using hv0
      · simpa [hv10] using hv0
      · simp [hv20, hv0]
  · have hv1 : v 1 = 0 := by
      rw [hv2, mul_zero] at hc2
      exact hc2
    have hv0 : v 0 = 0 := by linear_combination hsum - hv1 - hv2
    funext i
    fin_cases i
    · simpa using hv0
    · simpa using hv1
    · simpa using hv2

/-- Complex `3 × 3` unitary DFT intertwiner diagonalizing `cycle3` as `diag(1, ω, ω²)`. -/
def dftMat3 : Matrix (Fin 3) (Fin 3) ℂ :=
  let s : ℂ := ((Real.sqrt 3 : ℝ) : ℂ)⁻¹
  !![ s, s,              s;
      s, s * omega3 ^ 2, s * omega3;
      s, s * omega3,     s * omega3 ^ 2 ]

theorem dftMat3_unitary_and_diag :
    dftMat3ᴴ * dftMat3 = 1 ∧
      dftMat3ᴴ * permMat3C cycle3 * dftMat3 = Matrix.diagonal ![1, omega3, omega3 ^ 2] := by
  obtain ⟨hsum, hcube, hstar, _, _, _⟩ := omega3_identities
  have hs3r : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  have hsinv_sq : (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) * (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) = (3 : ℂ)⁻¹ := by
    rw [← mul_inv]
    congr 1
    exact_mod_cast hs3r
  have hconj : starRingEnd ℂ omega3 = omega3 ^ 2 := hstar
  have hpow4 : (omega3 ^ 2) ^ 2 = omega3 := by linear_combination omega3 * hcube
  have hunit : dftMat3ᴴ * dftMat3 = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, dftMat3, Fin.sum_univ_three, hconj, hpow4]
    · linear_combination 3 * hsinv_sq
    · linear_combination (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * hsum
    · linear_combination (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * hsum
    · linear_combination (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * hsum
    · linear_combination 3 * hsinv_sq + 2 * (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * hcube
    · linear_combination (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * omega3 * hcube +
        (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * hsum
    · linear_combination (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * hsum
    · linear_combination (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * omega3 * hcube +
        (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * hsum
    · linear_combination 3 * hsinv_sq + 2 * (((Real.sqrt 3 : ℝ) : ℂ)⁻¹) ^ 2 * hcube
  have heig : permMat3C cycle3 * dftMat3 = dftMat3 * Matrix.diagonal ![1, omega3, omega3 ^ 2] := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, permMat3C, cycle3, dftMat3, Fin.sum_univ_three]
    · linear_combination -(((Real.sqrt 3 : ℝ) : ℂ)⁻¹) * hcube
    · linear_combination -(((Real.sqrt 3 : ℝ) : ℂ)⁻¹) * hcube
    · ring
    · linear_combination -(((Real.sqrt 3 : ℝ) : ℂ)⁻¹ * omega3) * hcube
  refine ⟨hunit, ?_⟩
  rw [Matrix.mul_assoc, heig, ← Matrix.mul_assoc, hunit, one_mul]

/-- Central-element image of `-I ∈ Q₈ ⊂ 2T ⊂ 2O` on a faithful spinorial doublet `2_s` plus a
    bosonic singlet `1` (`-I ↦ diag(-1, -1, 1)`, trace `-1`). In contrast, the three-color
    permutation representation factors through `W(F₄) ↠ S₃` (`2O / Q₈ ≅ S₃`, `2T / Q₈ ≅ ℤ₃`),
    putting `-I ∈ Q₈` in the kernel so the irreducible `2` in `1 ⊕ 2` is a bosonic doublet with
    `-I ↦ +I₃` (trace `+3`). -/
def spinorDoubletPlusSinglet : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal ![-1, -1, 1]

theorem central_spinor_trace_obstruction :
    Matrix.trace (1 : Matrix (Fin 3) (Fin 3) ℂ) = 3 ∧
      Matrix.trace spinorDoubletPlusSinglet = -1 ∧
      (∀ P Q : Matrix (Fin 3) (Fin 3) ℂ, Q * P = 1 →
        Matrix.trace (P * spinorDoubletPlusSinglet * Q) = -1) ∧
      (¬ ∃ P Q : Matrix (Fin 3) (Fin 3) ℂ, Q * P = 1 ∧ P * spinorDoubletPlusSinglet * Q = 1) := by
  have htr1 : Matrix.trace (1 : Matrix (Fin 3) (Fin 3) ℂ) = 3 := by
    simp [Matrix.trace]
  have htrS : Matrix.trace spinorDoubletPlusSinglet = -1 := by
    simp [Matrix.trace, spinorDoubletPlusSinglet, Fin.sum_univ_three]
  have hsim : ∀ P Q : Matrix (Fin 3) (Fin 3) ℂ, Q * P = 1 →
      Matrix.trace (P * spinorDoubletPlusSinglet * Q) = -1 := by
    intro P Q hQP
    rw [Matrix.trace_mul_comm, ← Matrix.mul_assoc, hQP, one_mul, htrS]
  refine ⟨htr1, htrS, hsim, ?_⟩
  rintro ⟨P, Q, hQP, heq⟩
  have h1 := hsim P Q hQP
  rw [heq, htr1] at h1
  norm_num at h1

/-- Headline Theorem 1: Sharp curved-5D hyperbolic branching `ℓ²`-normalizability threshold
    (instantiated both for per-graph-step combinatorial branching `b_step = 14.7` at `α_step = 1.34`
    vs `1.35` and for per-unit-geodesic metric growth `b_metric = exp(4.4257)` at `α_metric = 1` vs
    `4.87`), exact chiral zero-mode kernel and zero mirror modes on arbitrary finite radially
    graded DAGs, and exact `W(F₄), 2O, and 2T` three-color representation splitting (including
    irreducibility of the bosonic `2`-dimensional `S₃` complement over `ℂ` and the central-element
    spinor trace obstruction separating bosonic `1 ⊕ 2` from faithful spinorial `2_s ⊕ 1`). -/
theorem thm_codm_curved_5d_branching_orbifold_threshold_and_wf4_2o_2t_generation_splitting :
    (∀ c b α : ℝ, ∀ r : ℕ, shellMass c b α r = c * (b * Real.exp (-2 * α)) ^ r) ∧
    (∀ c b α : ℝ, 0 < c → 1 < b → ∀ r : ℕ,
      shellMass c b α (r + 1) < shellMass c b α r ↔ (1 / 2 : ℝ) * Real.log b < α) ∧
    (∀ c b α : ℝ, 0 < c → 1 < b →
      (Summable (shellMass c b α) ↔ (1 / 2 : ℝ) * Real.log b < α)) ∧
    (∀ c b α : ℝ, 0 < c → 1 < b → α ≤ (1 / 2 : ℝ) * Real.log b → ∀ r : ℕ,
      c ≤ shellMass c b α r) ∧
    ((134 / 100 : ℝ) < (1 / 2 : ℝ) * Real.log (147 / 10 : ℝ) ∧
      (1 / 2 : ℝ) * Real.log (147 / 10 : ℝ) < (135 / 100 : ℝ)) ∧
    (∀ c : ℝ, 0 < c →
      ¬ Summable (shellMass c (147 / 10 : ℝ) (134 / 100 : ℝ)) ∧
      Summable (shellMass c (147 / 10 : ℝ) (135 / 100 : ℝ))) ∧
    (∀ c : ℝ, 0 < c →
      ¬ Summable (shellMass c (Real.exp (44257 / 10000 : ℝ)) 1) ∧
      (∀ r : ℕ, c ≤ shellMass c (Real.exp (44257 / 10000 : ℝ)) 1 r) ∧
      Summable (shellMass c (Real.exp (44257 / 10000 : ℝ)) (487 / 100 : ℝ)) ∧
      (∀ r : ℕ,
        shellMass c (Real.exp (44257 / 10000 : ℝ)) (487 / 100 : ℝ) (r + 1) <
          shellMass c (Real.exp (44257 / 10000 : ℝ)) (487 / 100 : ℝ) r)) ∧
    (∀ {V : Type} [Fintype V] [DecidableEq V] (depth : V → ℕ) (W : V → V → ℝ),
      (∀ v u, W v u ≠ 0 → depth u < depth v) →
      (∀ ψ₀ : {v : V // depth v = 0} → ℝ,
        ∃! ψ : V → ℝ,
          (∀ v (hv : depth v = 0), ψ v = ψ₀ ⟨v, hv⟩) ∧
          (∀ v : {v : V // 0 < depth v}, graphOrbifoldDirac depth W ψ v = 0)) ∧
      (∀ ψ φ,
        ∑ v : {v : V // 0 < depth v}, graphOrbifoldDirac depth W ψ v * φ v =
          ∑ u : V, ψ u * graphOrbifoldDiracAdj depth W φ u) ∧
      (∀ φ, (∀ u : V, graphOrbifoldDiracAdj depth W φ u = 0) → φ = 0) ∧
      (∀ a b,
        graphChiralInner depth (graphChiralHamiltonian depth W a) b =
          graphChiralInner depth a (graphChiralHamiltonian depth W b)) ∧
      (∀ state,
        (∀ u, (graphChiralHamiltonian depth W (graphChiralGrading depth state)).1 u +
          (graphChiralGrading depth (graphChiralHamiltonian depth W state)).1 u = 0) ∧
        (∀ v, (graphChiralHamiltonian depth W (graphChiralGrading depth state)).2 v +
          (graphChiralGrading depth (graphChiralHamiltonian depth W state)).2 v = 0)) ∧
      (∀ ψL ψR,
        graphChiralHamiltonian depth W (ψL, ψR) = (0, 0) ↔
          (∀ v : {v : V // 0 < depth v}, graphOrbifoldDirac depth W ψL v = 0) ∧ ψR = 0)) ∧
    (s3Intertwinerᵀ * s3Intertwiner = 1 ∧
      (∀ σ : Equiv.Perm (Fin 3),
        (s3Intertwinerᵀ * permMat3 σ * s3Intertwiner) 0 0 = 1 ∧
        (∀ j : Fin 3, j ≠ 0 →
          (s3Intertwinerᵀ * permMat3 σ * s3Intertwiner) 0 j = 0 ∧
          (s3Intertwinerᵀ * permMat3 σ * s3Intertwiner) j 0 = 0)) ∧
      (∀ (v : Fin 3 → ℂ) (μ₁ μ₂ : ℂ),
        v 0 + v 1 + v 2 = 0 →
        permMat3C cycle3 *ᵥ v = μ₁ • v →
        permMat3C swap01 *ᵥ v = μ₂ • v →
        v = 0) ∧
      dftMat3ᴴ * dftMat3 = 1 ∧
      dftMat3ᴴ * permMat3C cycle3 * dftMat3 = Matrix.diagonal ![1, omega3, omega3 ^ 2] ∧
      omega3 ^ 2 + omega3 + 1 = 0 ∧
      omega3 ^ 3 = 1 ∧
      Matrix.trace (1 : Matrix (Fin 3) (Fin 3) ℂ) = 3 ∧
      Matrix.trace spinorDoubletPlusSinglet = -1 ∧
      ¬ ∃ P Q : Matrix (Fin 3) (Fin 3) ℂ, Q * P = 1 ∧ P * spinorDoubletPlusSinglet * Q = 1) := by
  refine ⟨shellMass_eq_geom,
    fun c b α hc hb r => shellMass_step_lt_iff hc hb r,
    fun c b α hc hb => shellMass_summable_iff hc hb,
    fun c b α hc hb hα r => shellMass_le_of_le_threshold hc hb hα r,
    half_log_branching_147_bounds, ?_, ?_, ?_, ?_⟩
  · intro c hc
    obtain ⟨hlo, hhi⟩ := half_log_branching_147_bounds
    have hb : (1 : ℝ) < (147 / 10 : ℝ) := by norm_num
    refine ⟨?_, ?_⟩
    · rw [shellMass_summable_iff hc hb]
      linarith
    · rw [shellMass_summable_iff hc hb]
      exact hhi
  · intro c hc
    have hb : (1 : ℝ) < Real.exp (44257 / 10000 : ℝ) := by
      rw [Real.one_lt_exp_iff]
      norm_num
    have hlog : (1 / 2 : ℝ) * Real.log (Real.exp (44257 / 10000 : ℝ)) = 44257 / 20000 := by
      rw [Real.log_exp]
      norm_num
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [shellMass_summable_iff hc hb, hlog]
      norm_num
    · intro r
      exact shellMass_le_of_le_threshold hc hb (by rw [hlog]; norm_num) r
    · rw [shellMass_summable_iff hc hb, hlog]
      norm_num
    · intro r
      rw [shellMass_step_lt_iff hc hb r, hlog]
      norm_num
  · intro V _ _ depth W hW
    exact ⟨fun ψ₀ => graphOrbifoldDirac_unique_extension depth W hW ψ₀,
      fun ψ φ => graphOrbifoldDirac_adjoint depth W ψ φ,
      fun φ hAdj => graphOrbifoldDiracAdj_ker_eq_zero depth W hW φ hAdj,
      fun a b => graphChiralHamiltonian_symm depth W a b,
      fun state => graphChiralHamiltonian_anticomm depth W state,
      fun ψL ψR => graphChiralHamiltonian_ker_iff depth W hW ψL ψR⟩
  · obtain ⟨hsum, hcube, _, _, _, _⟩ := omega3_identities
    obtain ⟨hunit, hdiag⟩ := dftMat3_unitary_and_diag
    obtain ⟨htr1, htrS, _, hno⟩ := central_spinor_trace_obstruction
    exact ⟨s3Intertwiner_orthogonal, s3Intertwiner_block_diag,
      s3_complement_irreducible_over_complex, hunit, hdiag, hsum, hcube,
      htr1, htrS, hno⟩

/-! ## Section 2: `D₄` Root Slicing, Site-Reflection Osterwalder-Schrader Positivity, and Continuum `SU(3)` Action Matching -/

/-- Checkerboard parity predicate defining the integer `D₄` lattice inside `ℤ⁴`. -/
def isD4Vec (x : Fin 4 → ℤ) : Prop :=
  Even (x 0 + x 1 + x 2 + x 3)

/-- Twelve forward integer `D₄` nearest-neighbor root vectors of squared norm `2`. -/
def d4ForwardRoot : Fin 12 → (Fin 4 → ℤ)
  | ⟨0, _⟩  => ![1,  1, 0, 0]
  | ⟨1, _⟩  => ![1, -1, 0, 0]
  | ⟨2, _⟩  => ![1, 0,  1, 0]
  | ⟨3, _⟩  => ![1, 0, -1, 0]
  | ⟨4, _⟩  => ![1, 0, 0,  1]
  | ⟨5, _⟩  => ![1, 0, 0, -1]
  | ⟨6, _⟩  => ![0, 1,  1, 0]
  | ⟨7, _⟩  => ![0, 1, -1, 0]
  | ⟨8, _⟩  => ![0, 1, 0,  1]
  | ⟨9, _⟩  => ![0, 1, 0, -1]
  | ⟨10, _⟩ => ![0, 0, 1,  1]
  | ⟨11, _⟩ => ![0, 0, 1, -1]

/-- All `24` integer `D₄` nearest-neighbor root vectors of squared norm `2`. -/
def d4Root : Fin 24 → (Fin 4 → ℤ)
  | ⟨0, _⟩  => ![ 1,  1,  0,  0]
  | ⟨1, _⟩  => ![ 1, -1,  0,  0]
  | ⟨2, _⟩  => ![ 1,  0,  1,  0]
  | ⟨3, _⟩  => ![ 1,  0, -1,  0]
  | ⟨4, _⟩  => ![ 1,  0,  0,  1]
  | ⟨5, _⟩  => ![ 1,  0,  0, -1]
  | ⟨6, _⟩  => ![ 0,  1,  1,  0]
  | ⟨7, _⟩  => ![ 0,  1, -1,  0]
  | ⟨8, _⟩  => ![ 0,  1,  0,  1]
  | ⟨9, _⟩  => ![ 0,  1,  0, -1]
  | ⟨10, _⟩ => ![ 0,  0,  1,  1]
  | ⟨11, _⟩ => ![ 0,  0,  1, -1]
  | ⟨12, _⟩ => ![-1, -1,  0,  0]
  | ⟨13, _⟩ => ![-1,  1,  0,  0]
  | ⟨14, _⟩ => ![-1,  0, -1,  0]
  | ⟨15, _⟩ => ![-1,  0,  1,  0]
  | ⟨16, _⟩ => ![-1,  0,  0, -1]
  | ⟨17, _⟩ => ![-1,  0,  0,  1]
  | ⟨18, _⟩ => ![ 0, -1, -1,  0]
  | ⟨19, _⟩ => ![ 0, -1,  1,  0]
  | ⟨20, _⟩ => ![ 0, -1,  0, -1]
  | ⟨21, _⟩ => ![ 0, -1,  0,  1]
  | ⟨22, _⟩ => ![ 0,  0, -1, -1]
  | ⟨23, _⟩ => ![ 0,  0, -1,  1]
  | ⟨_ + 24, h⟩ => absurd h (by omega)

/-- Explicit positive-half bijection `Fin 12 ⊕ Fin 12 ≃ Fin 24` pairing each forward `D₄` root
    `d4ForwardRoot a` (indices `0..11`) with its opposite `-d4ForwardRoot a` (indices `12..23`). -/
def d4RootHalfEquiv : Fin 12 ⊕ Fin 12 ≃ Fin 24 where
  toFun
    | Sum.inl a => ⟨a.val, by omega⟩
    | Sum.inr a => ⟨a.val + 12, by omega⟩
  invFun k :=
    if h : k.val < 12 then Sum.inl ⟨k.val, h⟩
    else Sum.inr ⟨k.val - 12, by omega⟩
  left_inv := by
    rintro (a | a)
    · simp [a.isLt]
    · have h : ¬ a.val + 12 < 12 := by omega
      simp [h]
  right_inv := by
    intro k
    by_cases h : k.val < 12
    · simp [h]
    · ext
      simp only [h, ↓reduceDIte]
      omega

theorem d4ForwardRoot_half_bijection :
    (∀ a : Fin 12,
      d4ForwardRoot a = d4Root ⟨a.val, by omega⟩ ∧
      (∀ i : Fin 4, d4Root ⟨a.val + 12, by omega⟩ i = -d4ForwardRoot a i)) ∧
    (∀ s : Fin 12 ⊕ Fin 12, ∀ i : Fin 4,
      d4Root (d4RootHalfEquiv s) i =
        Sum.elim (fun a => d4ForwardRoot a i) (fun a => -d4ForwardRoot a i) s) := by
  have hdec : ∀ a : Fin 12,
      (∀ i : Fin 4, d4ForwardRoot a i = d4Root ⟨a.val, by omega⟩ i) ∧
      (∀ i : Fin 4, d4Root ⟨a.val + 12, by omega⟩ i = -d4ForwardRoot a i) := by
    decide
  have hhalf : ∀ a : Fin 12,
      d4ForwardRoot a = d4Root ⟨a.val, by omega⟩ ∧
      (∀ i : Fin 4, d4Root ⟨a.val + 12, by omega⟩ i = -d4ForwardRoot a i) := by
    intro a
    exact ⟨funext (hdec a).1, (hdec a).2⟩
  refine ⟨hhalf, ?_⟩
  rintro (a | a) i
  · simp only [d4RootHalfEquiv, Equiv.coe_fn_mk, Sum.elim_inl]
    exact ((hdec a).1 i).symm
  · simp only [d4RootHalfEquiv, Equiv.coe_fn_mk, Sum.elim_inr]
    exact (hdec a).2 i

/-- Primitive integer basis matrix for the `D₄` checkerboard lattice whose rows are the four
    nearest-neighbor basis vectors `(1, 1, 0, 0)`, `(1, -1, 0, 0)`, `(0, 1, 1, 0)`, `(0, 0, 1, 1)`
    of integer squared norm `2`. -/
def d4BasisInt : Matrix (Fin 4) (Fin 4) ℤ :=
  !![ 1,  1, 0, 0;
      1, -1, 0, 0;
      0,  1, 1, 0;
      0,  0, 1, 1 ]

theorem d4BasisInt_covolume_and_lattice :
    |Matrix.det d4BasisInt| = 2 ∧
      (∀ x : Fin 4 → ℤ, isD4Vec x ↔ ∃ n : Fin 4 → ℤ, d4BasisIntᵀ.mulVec n = x) ∧
      |Matrix.det (((1 : ℝ) / Real.sqrt 2) • d4BasisInt.map (Int.cast : ℤ → ℝ))| = (1 / 2 : ℝ) := by
  have hdet_int : Matrix.det d4BasisInt = -2 := by
    rw [Matrix.det_succ_row_zero]
    simp only [Fin.sum_univ_four, d4BasisInt, Matrix.submatrix_apply, Matrix.det_succ_row_zero,
      Fin.sum_univ_three, Fin.succAbove, Fin.castSucc_zero, Fin.castSucc_one,
      Fin.succ_zero_eq_one, Fin.succ_one_eq_two, Fin.isValue]
    norm_num
  have hdet_abs : |Matrix.det d4BasisInt| = 2 := by
    rw [hdet_int]
    norm_num
  have hlat : ∀ x : Fin 4 → ℤ, isD4Vec x ↔ ∃ n : Fin 4 → ℤ, d4BasisIntᵀ.mulVec n = x := by
    intro x
    constructor
    · rintro ⟨m, hm⟩
      refine ⟨![m - x 2, x 0 + x 2 - m, x 2 - x 3, x 3], ?_⟩
      funext i
      fin_cases i
      · simp [Matrix.mulVec, dotProduct, d4BasisInt, Fin.sum_univ_four]
      · simp [Matrix.mulVec, dotProduct, d4BasisInt, Fin.sum_univ_four]
        omega
      · simp [Matrix.mulVec, dotProduct, d4BasisInt, Fin.sum_univ_four]
      · simp [Matrix.mulVec, dotProduct, d4BasisInt, Fin.sum_univ_four]
    · rintro ⟨n, hn⟩
      have h0 : n 0 + n 1 = x 0 := by
        have h := congrFun hn 0
        simpa [Matrix.mulVec, dotProduct, d4BasisInt, Fin.sum_univ_four] using h
      have h1 : n 0 + -n 1 + n 2 = x 1 := by
        have h := congrFun hn 1
        simpa [Matrix.mulVec, dotProduct, d4BasisInt, Fin.sum_univ_four] using h
      have h2 : n 2 + n 3 = x 2 := by
        have h := congrFun hn 2
        simpa [Matrix.mulVec, dotProduct, d4BasisInt, Fin.sum_univ_four] using h
      have h3 : n 3 = x 3 := by
        have h := congrFun hn 3
        simpa [Matrix.mulVec, dotProduct, d4BasisInt, Fin.sum_univ_four] using h
      unfold isD4Vec
      refine ⟨n 0 + n 2 + n 3, ?_⟩
      omega
  have hdet_real :
      |Matrix.det (((1 : ℝ) / Real.sqrt 2) • d4BasisInt.map (Int.cast : ℤ → ℝ))| = (1 / 2 : ℝ) := by
    rw [Matrix.det_smul, Fintype.card_fin]
    have hmap :
        Matrix.det (d4BasisInt.map (Int.cast : ℤ → ℝ)) = ((Matrix.det d4BasisInt : ℤ) : ℝ) := by
      simpa using ((Int.castRingHom ℝ).map_det d4BasisInt).symm
    rw [hmap, hdet_int]
    have hs2sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hpow4 : ((1 : ℝ) / Real.sqrt 2) ^ 4 = (1 / 4 : ℝ) := by
      have hsq : ((1 : ℝ) / Real.sqrt 2) ^ 2 = (1 / 2 : ℝ) := by
        rw [div_pow, one_pow, hs2sq]
      calc
        ((1 : ℝ) / Real.sqrt 2) ^ 4 = (((1 : ℝ) / Real.sqrt 2) ^ 2) ^ 2 := by ring
        _ = (1 / 2 : ℝ) ^ 2 := by rw [hsq]
        _ = (1 / 4 : ℝ) := by norm_num
    rw [hpow4]
    norm_num
  exact ⟨hdet_abs, hlat, hdet_real⟩

/-- Integer dot product on `ℤ⁴`. -/
def d4Dot (u w : Fin 4 → ℤ) : ℤ :=
  u 0 * w 0 + u 1 * w 1 + u 2 * w 2 + u 3 * w 3

/-- Integer Hadamard matrix `2 H₄` with entries `±1`. -/
def hadamard4Int : Matrix (Fin 4) (Fin 4) ℤ :=
  !![ 1,  1,  1,  1;
      1,  1, -1, -1;
      1, -1,  1, -1;
      1, -1, -1,  1 ]

/-- Explicit rational orthogonal Hadamard involution `H₄` with entries `±1/2` intertwining the
    coordinate axis `e₀` with the body diagonal `(1, 1, 1, 1) / 2`. -/
def hadamard4 : Matrix (Fin 4) (Fin 4) ℚ :=
  !![ 1 / 2,  1 / 2,  1 / 2,  1 / 2;
      1 / 2,  1 / 2, -(1 / 2), -(1 / 2);
      1 / 2, -(1 / 2),  1 / 2, -(1 / 2);
      1 / 2, -(1 / 2), -(1 / 2),  1 / 2 ]

/-- Site-plane reflection `Θ_site(x₀, x₁, x₂, x₃) = (-x₀, x₁, x₂, x₃)` across `x₀ = 0`. -/
def thetaSite (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  ![-x 0, x 1, x 2, x 3]

/-- Link-midpoint reflection `Θ_link(x₀, x₁, x₂, x₃) = (1 - x₀, x₁, x₂, x₃)` across `x₀ = 1/2`. -/
def thetaLink (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  ![1 - x 0, x 1, x 2, x 3]

theorem d4Root_properties :
    Function.Injective d4Root ∧
      (∀ k : Fin 24, isD4Vec (d4Root k) ∧ d4Dot (d4Root k) (d4Root k) = 2) ∧
      (Finset.univ.filter fun k : Fin 24 => d4Root k 0 = 1).card = 6 ∧
      (Finset.univ.filter fun k : Fin 24 => d4Root k 0 = 0).card = 12 ∧
      (Finset.univ.filter fun k : Fin 24 => d4Root k 0 = -1).card = 6 ∧
      (Finset.univ.filter fun k : Fin 24 =>
        (d4Root k 0 + d4Root k 1 + d4Root k 2 + d4Root k 3) / 2 = 1).card = 6 ∧
      (Finset.univ.filter fun k : Fin 24 =>
        (d4Root k 0 + d4Root k 1 + d4Root k 2 + d4Root k 3) / 2 = 0).card = 12 ∧
      (Finset.univ.filter fun k : Fin 24 =>
        (d4Root k 0 + d4Root k 1 + d4Root k 2 + d4Root k 3) / 2 = -1).card = 6 := by
  refine ⟨?_, ?_, by decide, by decide, by decide, by decide, by decide, by decide⟩
  · intro a b hab
    have hdec : ∀ x y : Fin 24, (∀ i : Fin 4, d4Root x i = d4Root y i) → x = y := by decide
    exact hdec a b (fun i => congrFun hab i)
  · intro k
    have hdec : ∀ j : Fin 24,
        (d4Root j 0 + d4Root j 1 + d4Root j 2 + d4Root j 3) % 2 = 0 ∧
        d4Dot (d4Root j) (d4Root j) = 2 := by decide
    obtain ⟨hmod, hnorm⟩ := hdec k
    refine ⟨?_, hnorm⟩
    unfold isD4Vec
    exact Int.even_iff.2 hmod

theorem hadamard4_d4_symmetry :
    hadamard4ᵀ * hadamard4 = 1 ∧
      hadamard4 * hadamard4 = 1 ∧
      (∀ v : Fin 4 → ℚ, (hadamard4.mulVec v) 0 = (v 0 + v 1 + v 2 + v 3) / 2) ∧
      (∀ k : Fin 24, ∃! m : Fin 24,
        hadamard4.mulVec (fun i => (d4Root k i : ℚ)) = fun i => (d4Root m i : ℚ)) := by
  have horth : hadamard4ᵀ * hadamard4 = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hadamard4, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hinv : hadamard4 * hadamard4 = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [hadamard4, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hrow0 : ∀ v : Fin 4 → ℚ, (hadamard4.mulVec v) 0 = (v 0 + v 1 + v 2 + v 3) / 2 := by
    intro v
    simp [hadamard4, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    ring
  have hpermInt : ∀ k : Fin 24, ∃ m : Fin 24,
      ∀ i : Fin 4, (∑ r : Fin 4, hadamard4Int i r * d4Root k r) = 2 * d4Root m i := by
    decide
  have hentry : ∀ i r : Fin 4, hadamard4 i r = (hadamard4Int i r : ℚ) / 2 := by
    intro i r
    fin_cases i <;> fin_cases r <;> simp [hadamard4, hadamard4Int] <;> norm_num
  have hperm : ∀ k : Fin 24, ∃ m : Fin 24,
      ∀ i : Fin 4, hadamard4.mulVec (fun r => (d4Root k r : ℚ)) i = (d4Root m i : ℚ) := by
    intro k
    obtain ⟨m, hm⟩ := hpermInt k
    refine ⟨m, fun i => ?_⟩
    simp only [Matrix.mulVec, dotProduct]
    have hq : (∑ r : Fin 4, (hadamard4Int i r : ℚ) * (d4Root k r : ℚ)) = 2 * (d4Root m i : ℚ) := by
      exact_mod_cast hm i
    have hmul :
        (∑ r : Fin 4, hadamard4 i r * (d4Root k r : ℚ)) =
          (∑ r : Fin 4, (hadamard4Int i r : ℚ) * (d4Root k r : ℚ)) / 2 := by
      simp_rw [div_eq_mul_inv, Finset.sum_mul]
      refine Finset.sum_congr rfl fun r _ => ?_
      rw [hentry i r]
      ring
    rw [hmul, hq]
    ring
  have hinj := d4Root_properties.1
  refine ⟨horth, hinv, hrow0, ?_⟩
  intro k
  obtain ⟨m, hm⟩ := hperm k
  refine ⟨m, funext hm, ?_⟩
  intro m' hm'
  apply hinj
  funext i
  have hq : (d4Root m' i : ℚ) = (d4Root m i : ℚ) := by
    rw [← congrFun hm' i, hm i]
  exact_mod_cast hq

theorem d4_reflection_and_crossing_dichotomy :
    (∀ x : Fin 4 → ℤ, thetaSite (thetaSite x) = x) ∧
      (∀ x : Fin 4 → ℤ, isD4Vec x ↔ isD4Vec (thetaSite x)) ∧
      (∀ x : Fin 4 → ℤ, isD4Vec x → ¬ isD4Vec (thetaLink x)) ∧
      (∀ k : ℤ, isD4Vec ![k, 0, 0, 0] ↔ Even k) ∧
      (∀ x y : Fin 4 → ℤ, (∑ i : Fin 4, (x i - y i) ^ 2) = 2 → |x 0 - y 0| ≤ 1) ∧
      (∀ c : ℤ, ∀ x y : Fin 4 → ℤ, (∑ i : Fin 4, (x i - y i) ^ 2) = 2 →
        ¬ (x 0 > c ∧ y 0 < c)) ∧
      (∀ c : ℤ, ∀ x y z : Fin 4 → ℤ,
        (∑ i : Fin 4, (x i - y i) ^ 2) = 2 →
        (∑ i : Fin 4, (y i - z i) ^ 2) = 2 →
        (∑ i : Fin 4, (z i - x i) ^ 2) = 2 →
        (c ≤ x 0 ∧ c ≤ y 0 ∧ c ≤ z 0) ∨ (x 0 ≤ c ∧ y 0 ≤ c ∧ z 0 ≤ c)) := by
  have hinv : ∀ x : Fin 4 → ℤ, thetaSite (thetaSite x) = x := by
    intro x
    funext i
    fin_cases i <;> simp [thetaSite]
  have hsite : ∀ x : Fin 4 → ℤ, isD4Vec x ↔ isD4Vec (thetaSite x) := by
    intro x
    unfold isD4Vec thetaSite
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    constructor
    · rintro ⟨m, hm⟩
      refine ⟨m - x 0, ?_⟩
      omega
    · rintro ⟨m, hm⟩
      refine ⟨m + x 0, ?_⟩
      omega
  have hlink : ∀ x : Fin 4 → ℤ, isD4Vec x → ¬ isD4Vec (thetaLink x) := by
    intro x hx hxl
    unfold isD4Vec at hx hxl
    unfold thetaLink at hxl
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val] at hx hxl
    obtain ⟨m, hm⟩ := hx
    obtain ⟨n, hn⟩ := hxl
    omega
  have htime : ∀ k : ℤ, isD4Vec ![k, 0, 0, 0] ↔ Even k := by
    intro k
    unfold isD4Vec
    simp
  have hstep : ∀ x y : Fin 4 → ℤ, (∑ i : Fin 4, (x i - y i) ^ 2) = 2 → |x 0 - y 0| ≤ 1 := by
    intro x y hdist
    rw [Fin.sum_univ_four] at hdist
    have hsq : (x 0 - y 0) ^ 2 ≤ 2 := by
      nlinarith [sq_nonneg (x 1 - y 1), sq_nonneg (x 2 - y 2), sq_nonneg (x 3 - y 3)]
    have hlo : -1 ≤ x 0 - y 0 := by nlinarith
    have hhi : x 0 - y 0 ≤ 1 := by nlinarith
    exact abs_le.2 ⟨hlo, hhi⟩
  have hnocross : ∀ c : ℤ, ∀ x y : Fin 4 → ℤ, (∑ i : Fin 4, (x i - y i) ^ 2) = 2 →
      ¬ (x 0 > c ∧ y 0 < c) := by
    intro c x y hdist ⟨hx, hy⟩
    have habs := hstep x y hdist
    have hhi := (abs_le.1 habs).2
    omega
  have htri : ∀ c : ℤ, ∀ x y z : Fin 4 → ℤ,
      (∑ i : Fin 4, (x i - y i) ^ 2) = 2 →
      (∑ i : Fin 4, (y i - z i) ^ 2) = 2 →
      (∑ i : Fin 4, (z i - x i) ^ 2) = 2 →
      (c ≤ x 0 ∧ c ≤ y 0 ∧ c ≤ z 0) ∨ (x 0 ≤ c ∧ y 0 ≤ c ∧ z 0 ≤ c) := by
    intro c x y z hxy hyz hzx
    have hxy' := abs_le.1 (hstep x y hxy)
    have hyz' := abs_le.1 (hstep y z hyz)
    have hzx' := abs_le.1 (hstep z x hzx)
    omega
  exact ⟨hinv, hsite, hlink, htime, hstep, hnocross, htri⟩

/-- Exact `D₄` scalar temporal transfer root solving `A r - (B / 2) (1 + r²) = 0` inside the unit
    disk `|r| < 1` for `|B| < A`. -/
def d4TransferRoot (A B : ℝ) : ℝ :=
  if B = 0 then 0 else (A - Real.sqrt (A ^ 2 - B ^ 2)) / B

/-- Normalized `D₄` spatial diagonal hopping coefficient `A(m², p)` at spatial momentum
    `p = (p₁, p₂, p₃)` for nearest-neighbor `D₄` scalar propagator `A - B cos k₀`. -/
def d4SpatialA (mSq p₁ p₂ p₃ : ℝ) : ℝ :=
  (4 + mSq) - (2 / 3 : ℝ) *
    (Real.cos p₁ * Real.cos p₂ + Real.cos p₁ * Real.cos p₃ + Real.cos p₂ * Real.cos p₃)

/-- Normalized `D₄` inter-slice temporal hopping coefficient `B(p)` at spatial momentum
    `p = (p₁, p₂, p₃)`. -/
def d4SpatialB (p₁ p₂ p₃ : ℝ) : ℝ :=
  (2 / 3 : ℝ) * (Real.cos p₁ + Real.cos p₂ + Real.cos p₃)

/-- Exact `24`-root `D₄` nearest-neighbor Laplacian symbol identity bridging the explicit root sum
    over `d4Root` to `d4SpatialA mSq p₁ p₂ p₃ - d4SpatialB p₁ p₂ p₃ * cos k₀`. -/
theorem d4_laplacian_symbol_eq (mSq k₀ p₁ p₂ p₃ : ℝ) :
    mSq + (1 / 6 : ℝ) * ∑ k : Fin 24,
      (1 - Real.cos (k₀ * (d4Root k 0 : ℝ) + p₁ * (d4Root k 1 : ℝ) +
        p₂ * (d4Root k 2 : ℝ) + p₃ * (d4Root k 3 : ℝ))) =
      d4SpatialA mSq p₁ p₂ p₃ - d4SpatialB p₁ p₂ p₃ * Real.cos k₀ := by
  let f : Fin 24 → ℝ := fun k =>
    1 - Real.cos (k₀ * (d4Root k 0 : ℝ) + p₁ * (d4Root k 1 : ℝ) +
      p₂ * (d4Root k 2 : ℝ) + p₃ * (d4Root k 3 : ℝ))
  have hsum24 :
      (∑ k : Fin 24, f k) =
        2 * ∑ a : Fin 12,
          (1 - Real.cos (k₀ * (d4ForwardRoot a 0 : ℝ) + p₁ * (d4ForwardRoot a 1 : ℝ) +
            p₂ * (d4ForwardRoot a 2 : ℝ) + p₃ * (d4ForwardRoot a 3 : ℝ))) := by
    rw [← Equiv.sum_comp d4RootHalfEquiv f, Fintype.sum_sum_type]
    have hpos : ∀ a : Fin 12,
        f (d4RootHalfEquiv (Sum.inl a)) =
          1 - Real.cos (k₀ * (d4ForwardRoot a 0 : ℝ) + p₁ * (d4ForwardRoot a 1 : ℝ) +
            p₂ * (d4ForwardRoot a 2 : ℝ) + p₃ * (d4ForwardRoot a 3 : ℝ)) := by
      intro a
      obtain ⟨h0, _⟩ := d4ForwardRoot_half_bijection.1 a
      simp only [f, d4RootHalfEquiv, Equiv.coe_fn_mk, ← h0]
    have hneg : ∀ a : Fin 12,
        f (d4RootHalfEquiv (Sum.inr a)) =
          1 - Real.cos (k₀ * (d4ForwardRoot a 0 : ℝ) + p₁ * (d4ForwardRoot a 1 : ℝ) +
            p₂ * (d4ForwardRoot a 2 : ℝ) + p₃ * (d4ForwardRoot a 3 : ℝ)) := by
      intro a
      obtain ⟨_, h1⟩ := d4ForwardRoot_half_bijection.1 a
      simp only [f, d4RootHalfEquiv, Equiv.coe_fn_mk, h1 0, h1 1, h1 2, h1 3, Int.cast_neg]
      have harg :
          k₀ * -(d4ForwardRoot a 0 : ℝ) + p₁ * -(d4ForwardRoot a 1 : ℝ) +
            p₂ * -(d4ForwardRoot a 2 : ℝ) + p₃ * -(d4ForwardRoot a 3 : ℝ) =
          -(k₀ * (d4ForwardRoot a 0 : ℝ) + p₁ * (d4ForwardRoot a 1 : ℝ) +
            p₂ * (d4ForwardRoot a 2 : ℝ) + p₃ * (d4ForwardRoot a 3 : ℝ)) := by ring
      rw [harg, Real.cos_neg]
    simp_rw [hpos, hneg]
    ring
  have huniv12 : (Finset.univ : Finset (Fin 12)) =
      {⟨0, by omega⟩, ⟨1, by omega⟩, ⟨2, by omega⟩, ⟨3, by omega⟩,
       ⟨4, by omega⟩, ⟨5, by omega⟩, ⟨6, by omega⟩, ⟨7, by omega⟩,
       ⟨8, by omega⟩, ⟨9, by omega⟩, ⟨10, by omega⟩, ⟨11, by omega⟩} := by
    decide
  have hsum12 :
      (∑ a : Fin 12,
        (1 - Real.cos (k₀ * (d4ForwardRoot a 0 : ℝ) + p₁ * (d4ForwardRoot a 1 : ℝ) +
          p₂ * (d4ForwardRoot a 2 : ℝ) + p₃ * (d4ForwardRoot a 3 : ℝ)))) =
      12 - 2 * (Real.cos k₀ * (Real.cos p₁ + Real.cos p₂ + Real.cos p₃) +
        (Real.cos p₁ * Real.cos p₂ + Real.cos p₁ * Real.cos p₃ + Real.cos p₂ * Real.cos p₃)) := by
    rw [huniv12]
    simp only [Finset.sum_insert, Finset.sum_singleton, Finset.mem_insert, Finset.mem_singleton,
      Fin.mk.injEq, Nat.reduceEqDiff, or_self, not_false_eq_true, d4ForwardRoot,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
      Int.cast_zero, Int.cast_one, Int.cast_neg, mul_zero, mul_one, mul_neg, add_zero, zero_add]
    simp only [Real.cos_add, Real.cos_neg, Real.sin_neg]
    ring
  change mSq + (1 / 6 : ℝ) * (∑ k : Fin 24, f k) =
    d4SpatialA mSq p₁ p₂ p₃ - d4SpatialB p₁ p₂ p₃ * Real.cos k₀
  rw [hsum24, hsum12]
  unfold d4SpatialA d4SpatialB
  ring

/-- Normalized discrete `D₄` scalar temporal Green's function
    `G_{A, B}(t) = r(A, B)^{|t|} / √(A² - B²)` solving
    `A G(t) - (B / 2) (G(t + 1) + G(t - 1)) = δ_{t, 0}` for `|B| < A`. -/
def d4Green (A B : ℝ) (t : ℤ) : ℝ :=
  (d4TransferRoot A B) ^ t.natAbs / Real.sqrt (A ^ 2 - B ^ 2)

theorem d4TransferRoot_norm_identity {A B : ℝ} (hAB : |B| < A) :
    A - B * d4TransferRoot A B = Real.sqrt (A ^ 2 - B ^ 2) := by
  have hApos : 0 < A := lt_of_le_of_lt (abs_nonneg B) hAB
  by_cases hB : B = 0
  · subst hB
    simp [d4TransferRoot, Real.sqrt_sq (le_of_lt hApos)]
  · unfold d4TransferRoot
    simp only [hB, ↓reduceIte]
    field_simp [hB]
    ring

theorem d4TransferRoot_properties {A B : ℝ} (hAB : |B| < A) :
    |d4TransferRoot A B| < 1 ∧
      A * d4TransferRoot A B - (B / 2) * (1 + (d4TransferRoot A B) ^ 2) = 0 ∧
      (B < 0 → d4TransferRoot A B < 0) := by
  have hApos : 0 < A := lt_of_le_of_lt (abs_nonneg B) hAB
  have hdiff_pos : 0 < A ^ 2 - B ^ 2 := by
    have hBsq : B ^ 2 = |B| ^ 2 := (sq_abs B).symm
    rw [hBsq]
    nlinarith [abs_nonneg B]
  have hsqrt_sq : Real.sqrt (A ^ 2 - B ^ 2) ^ 2 = A ^ 2 - B ^ 2 :=
    Real.sq_sqrt (le_of_lt hdiff_pos)
  have hsqrt_pos : 0 < Real.sqrt (A ^ 2 - B ^ 2) := Real.sqrt_pos.2 hdiff_pos
  by_cases hB : B = 0
  · subst hB
    simp [d4TransferRoot]
  · have hnum_pos : 0 < A - Real.sqrt (A ^ 2 - B ^ 2) := by
      have : Real.sqrt (A ^ 2 - B ^ 2) < A := by
        have hBpos : 0 < B ^ 2 := sq_pos_of_ne_zero hB
        nlinarith [hsqrt_sq, hsqrt_pos, hApos]
      linarith
    have habs_lt : |d4TransferRoot A B| < 1 := by
      unfold d4TransferRoot
      simp only [hB, ↓reduceIte, abs_div, abs_of_pos hnum_pos]
      rw [div_lt_one (abs_pos.2 hB)]
      have hsub_pos : 0 < A - |B| := by linarith
      have hsq_lt : (A - |B|) ^ 2 < A ^ 2 - B ^ 2 := by
        have hBsq : B ^ 2 = |B| ^ 2 := (sq_abs B).symm
        nlinarith [abs_pos.2 hB]
      have hlt_sqrt : A - |B| < Real.sqrt (A ^ 2 - B ^ 2) := by
        nlinarith [hsqrt_sq, hsqrt_pos, hsub_pos]
      linarith
    have hrec : A * d4TransferRoot A B - (B / 2) * (1 + (d4TransferRoot A B) ^ 2) = 0 := by
      unfold d4TransferRoot
      simp only [hB, ↓reduceIte]
      field_simp [hB]
      linear_combination -hsqrt_sq
    have hneg : B < 0 → d4TransferRoot A B < 0 := by
      intro hBneg
      unfold d4TransferRoot
      simp only [hB, ↓reduceIte]
      exact div_neg_of_pos_of_neg hnum_pos hBneg
    exact ⟨habs_lt, hrec, hneg⟩

theorem d4Spatial_abs_B_lt_A {mSq : ℝ} (hm : 0 < mSq) (p₁ p₂ p₃ : ℝ) :
    |d4SpatialB p₁ p₂ p₃| < d4SpatialA mSq p₁ p₂ p₃ := by
  unfold d4SpatialA d4SpatialB
  have hc1 := abs_le.1 (Real.abs_cos_le_one p₁)
  have hc2 := abs_le.1 (Real.abs_cos_le_one p₂)
  have hc3 := abs_le.1 (Real.abs_cos_le_one p₃)
  have h12 : Real.cos p₁ * Real.cos p₂ ≤ 1 := by nlinarith
  have h13 : Real.cos p₁ * Real.cos p₃ ≤ 1 := by nlinarith
  have h23 : Real.cos p₂ * Real.cos p₃ ≤ 1 := by nlinarith
  rw [abs_lt]
  constructor <;> linarith

theorem d4SpatialB_sign_flip_inside_bz :
    |3 * Real.pi / 4| < Real.pi ∧
      |2 * Real.pi / 3| < Real.pi ∧
      |(0 : ℝ)| < Real.pi ∧
      |3 * Real.pi / 4| + |2 * Real.pi / 3| + |(0 : ℝ)| < 3 * Real.pi / 2 ∧
      d4SpatialB (3 * Real.pi / 4) (2 * Real.pi / 3) 0 = (1 - Real.sqrt 2) / 3 ∧
      d4SpatialB (3 * Real.pi / 4) (2 * Real.pi / 3) 0 < 0 := by
  have hpi : 0 < Real.pi := Real.pi_pos
  have ha1 : |3 * Real.pi / 4| = 3 * Real.pi / 4 := abs_of_pos (by linarith)
  have ha2 : |2 * Real.pi / 3| = 2 * Real.pi / 3 := abs_of_pos (by linarith)
  have hcos1 : Real.cos (3 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    have harg : 3 * Real.pi / 4 = Real.pi - Real.pi / 4 := by ring
    rw [harg, Real.cos_pi_sub, Real.cos_pi_div_four]
  have hcos2 : Real.cos (2 * Real.pi / 3) = -(1 / 2 : ℝ) := by
    have harg : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
    rw [harg, Real.cos_pi_sub, Real.cos_pi_div_three]
  have hB : d4SpatialB (3 * Real.pi / 4) (2 * Real.pi / 3) 0 = (1 - Real.sqrt 2) / 3 := by
    unfold d4SpatialB
    rw [hcos1, hcos2, Real.cos_zero]
    ring
  have hs2 : 1 < Real.sqrt 2 := by
    have hsq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    nlinarith [Real.sqrt_nonneg 2]
  refine ⟨by rw [ha1]; linarith, by rw [ha2]; linarith, by simpa using hpi,
    by rw [ha1, ha2]; simp; linarith, hB, by rw [hB]; linarith⟩

theorem d4_site_os_positivity_and_link_failure :
    (∀ A B : ℝ, ∀ N : ℕ, ∀ f : Fin N → ℝ,
      (∑ t : Fin N, ∑ t' : Fin N, f t * f t' * (d4TransferRoot A B) ^ (t.val + t'.val)) =
        (∑ t : Fin N, f t * (d4TransferRoot A B) ^ t.val) ^ 2 ∧
      0 ≤ ∑ t : Fin N, ∑ t' : Fin N, f t * f t' * (d4TransferRoot A B) ^ (t.val + t'.val) ∧
      0 ≤ (d4TransferRoot A B) ^ 2) ∧
    (∀ A B : ℝ, |B| < A → B < 0 →
      (∑ t : Fin 1, ∑ t' : Fin 1,
        (![(1 : ℝ)] t) * (![(1 : ℝ)] t') * (d4TransferRoot A B) ^ (t.val + t'.val + 1)) < 0) := by
  constructor
  · intro A B N f
    have hfac :
        (∑ t : Fin N, ∑ t' : Fin N, f t * f t' * (d4TransferRoot A B) ^ (t.val + t'.val)) =
          (∑ t : Fin N, f t * (d4TransferRoot A B) ^ t.val) ^ 2 := by
      rw [sq, Finset.sum_mul_sum]
      refine Finset.sum_congr rfl fun t _ => Finset.sum_congr rfl fun t' _ => ?_
      rw [pow_add]
      ring
    exact ⟨hfac, by rw [hfac]; exact sq_nonneg _, sq_nonneg _⟩
  · intro A B hAB hBneg
    have hrneg : d4TransferRoot A B < 0 := (d4TransferRoot_properties hAB).2.2 hBneg
    simpa using hrneg

theorem d4Green_equation {A B : ℝ} (hAB : |B| < A) (t : ℤ) :
    A * d4Green A B t - (B / 2) * (d4Green A B (t + 1) + d4Green A B (t - 1)) =
      if t = 0 then 1 else 0 := by
  have hdiff_pos : 0 < A ^ 2 - B ^ 2 := by
    have hBsq : B ^ 2 = |B| ^ 2 := (sq_abs B).symm
    rw [hBsq]
    nlinarith [abs_nonneg B]
  have hsqrt_pos : 0 < Real.sqrt (A ^ 2 - B ^ 2) := Real.sqrt_pos.2 hdiff_pos
  have hsqrt_ne : Real.sqrt (A ^ 2 - B ^ 2) ≠ 0 := hsqrt_pos.ne'
  have hnorm : A - B * d4TransferRoot A B = Real.sqrt (A ^ 2 - B ^ 2) :=
    d4TransferRoot_norm_identity hAB
  have hrec : A * d4TransferRoot A B - (B / 2) * (1 + (d4TransferRoot A B) ^ 2) = 0 :=
    (d4TransferRoot_properties hAB).2.1
  rcases lt_trichotomy t 0 with hneg | rfl | hpos
  · have htne : t ≠ 0 := ne_of_lt hneg
    simp only [htne, ↓reduceIte]
    obtain ⟨n, hn⟩ : ∃ n : ℕ, t = -((n + 1 : ℕ) : ℤ) :=
      ⟨(-t - 1).toNat, by omega⟩
    subst hn
    have h1 : (-((n + 1 : ℕ) : ℤ)).natAbs = n + 1 := by omega
    have h2 : (-((n + 1 : ℕ) : ℤ) + 1).natAbs = n := by omega
    have h3 : (-((n + 1 : ℕ) : ℤ) - 1).natAbs = n + 2 := by omega
    unfold d4Green
    rw [h1, h2, h3]
    have hcomb :
        A * (d4TransferRoot A B ^ (n + 1) / Real.sqrt (A ^ 2 - B ^ 2)) -
          B / 2 * (d4TransferRoot A B ^ n / Real.sqrt (A ^ 2 - B ^ 2) +
            d4TransferRoot A B ^ (n + 2) / Real.sqrt (A ^ 2 - B ^ 2)) =
        d4TransferRoot A B ^ n / Real.sqrt (A ^ 2 - B ^ 2) *
          (A * d4TransferRoot A B - (B / 2) * (1 + d4TransferRoot A B ^ 2)) := by ring
    rw [hcomb, hrec, mul_zero]
  · simp only [↓reduceIte]
    unfold d4Green
    have h0 : (0 : ℤ).natAbs = 0 := rfl
    have h1 : ((0 : ℤ) + 1).natAbs = 1 := rfl
    have h2 : ((0 : ℤ) - 1).natAbs = 1 := rfl
    rw [h0, h1, h2]
    have hcomb :
        A * (d4TransferRoot A B ^ 0 / Real.sqrt (A ^ 2 - B ^ 2)) -
          B / 2 * (d4TransferRoot A B ^ 1 / Real.sqrt (A ^ 2 - B ^ 2) +
            d4TransferRoot A B ^ 1 / Real.sqrt (A ^ 2 - B ^ 2)) =
        (A - B * d4TransferRoot A B) / Real.sqrt (A ^ 2 - B ^ 2) := by ring
    rw [hcomb, hnorm, div_self hsqrt_ne]
  · have htne : t ≠ 0 := ne_of_gt hpos
    simp only [htne, ↓reduceIte]
    obtain ⟨n, hn⟩ : ∃ n : ℕ, t = ((n + 1 : ℕ) : ℤ) :=
      ⟨(t - 1).toNat, by omega⟩
    subst hn
    have h1 : (((n + 1 : ℕ) : ℤ)).natAbs = n + 1 := by omega
    have h2 : (((n + 1 : ℕ) : ℤ) + 1).natAbs = n + 2 := by omega
    have h3 : (((n + 1 : ℕ) : ℤ) - 1).natAbs = n := by omega
    unfold d4Green
    rw [h1, h2, h3]
    have hcomb :
        A * (d4TransferRoot A B ^ (n + 1) / Real.sqrt (A ^ 2 - B ^ 2)) -
          B / 2 * (d4TransferRoot A B ^ (n + 2) / Real.sqrt (A ^ 2 - B ^ 2) +
            d4TransferRoot A B ^ n / Real.sqrt (A ^ 2 - B ^ 2)) =
        d4TransferRoot A B ^ n / Real.sqrt (A ^ 2 - B ^ 2) *
          (A * d4TransferRoot A B - (B / 2) * (1 + d4TransferRoot A B ^ 2)) := by ring
    rw [hcomb, hrec, mul_zero]

theorem d4Green_site_os_and_link_failure :
    (∀ A B : ℝ, |B| < A → ∀ N : ℕ, ∀ f : Fin N → ℝ,
      (∑ t : Fin N, ∑ t' : Fin N, f t * f t' * d4Green A B ((t.val : ℤ) + (t'.val : ℤ))) =
        (∑ t : Fin N, f t * (d4TransferRoot A B) ^ t.val) ^ 2 / Real.sqrt (A ^ 2 - B ^ 2) ∧
      0 ≤ ∑ t : Fin N, ∑ t' : Fin N, f t * f t' * d4Green A B ((t.val : ℤ) + (t'.val : ℤ))) ∧
    (∀ A B : ℝ, |B| < A → B < 0 →
      d4Green A B 1 < 0 ∧
      (∑ t : Fin 1, ∑ t' : Fin 1,
        (![(1 : ℝ)] t) * (![(1 : ℝ)] t') * d4Green A B ((t.val : ℤ) + (t'.val : ℤ) + 1)) =
          d4Green A B 1 ∧
      (∑ t : Fin 1, ∑ t' : Fin 1,
        (![(1 : ℝ)] t) * (![(1 : ℝ)] t') * d4Green A B ((t.val : ℤ) + (t'.val : ℤ) + 1)) < 0) := by
  constructor
  · intro A B hAB N f
    have hfac :
        (∑ t : Fin N, ∑ t' : Fin N, f t * f t' * d4Green A B ((t.val : ℤ) + (t'.val : ℤ))) =
          (∑ t : Fin N, f t * (d4TransferRoot A B) ^ t.val) ^ 2 / Real.sqrt (A ^ 2 - B ^ 2) := by
      have hterm : ∀ t t' : Fin N,
          f t * f t' * d4Green A B ((t.val : ℤ) + (t'.val : ℤ)) =
            (f t * f t' * (d4TransferRoot A B) ^ (t.val + t'.val)) *
              (Real.sqrt (A ^ 2 - B ^ 2))⁻¹ := by
        intro t t'
        unfold d4Green
        have hnat : ((t.val : ℤ) + (t'.val : ℤ)).natAbs = t.val + t'.val := by omega
        rw [hnat, div_eq_mul_inv]
        ring
      simp_rw [hterm, ← Finset.sum_mul]
      rw [(d4_site_os_positivity_and_link_failure.1 A B N f).1, div_eq_mul_inv]
    exact ⟨hfac, by rw [hfac]; exact div_nonneg (sq_nonneg _) (Real.sqrt_nonneg _)⟩
  · intro A B hAB hBneg
    have hdiff_pos : 0 < A ^ 2 - B ^ 2 := by
      have hBsq : B ^ 2 = |B| ^ 2 := (sq_abs B).symm
      rw [hBsq]
      nlinarith [abs_nonneg B]
    have hsqrt_pos : 0 < Real.sqrt (A ^ 2 - B ^ 2) := Real.sqrt_pos.2 hdiff_pos
    have hrneg : d4TransferRoot A B < 0 := (d4TransferRoot_properties hAB).2.2 hBneg
    have hg1 : d4Green A B 1 < 0 := by
      unfold d4Green
      have h1 : (1 : ℤ).natAbs = 1 := rfl
      rw [h1, pow_one]
      exact div_neg_of_neg_of_pos hrneg hsqrt_pos
    have hsum1 :
        (∑ t : Fin 1, ∑ t' : Fin 1,
          (![(1 : ℝ)] t) * (![(1 : ℝ)] t') * d4Green A B ((t.val : ℤ) + (t'.val : ℤ) + 1)) =
            d4Green A B 1 := by
      simp
    exact ⟨hg1, hsum1, by rw [hsum1]; exact hg1⟩

/-- Six independent integer bivector components `u_μ w_ν - u_ν w_μ` (`μ < ν`) of an integer
    triangle edge pair `(u, w)` on `D₄`. -/
def d4Bivector (u w : Fin 4 → ℤ) : Fin 6 → ℤ
  | ⟨0, _⟩ => u 0 * w 1 - u 1 * w 0
  | ⟨1, _⟩ => u 0 * w 2 - u 2 * w 0
  | ⟨2, _⟩ => u 0 * w 3 - u 3 * w 0
  | ⟨3, _⟩ => u 1 * w 2 - u 2 * w 1
  | ⟨4, _⟩ => u 1 * w 3 - u 3 * w 1
  | ⟨5, _⟩ => u 2 * w 3 - u 3 * w 2

/-- Six independent upper-triangular entries `(F₀₁, F₀₂, F₀₃, F₁₂, F₁₃, F₂₃)` of an antisymmetric
    `4 × 4` field-strength tensor `F`. -/
def fieldVec6 (F : Matrix (Fin 4) (Fin 4) ℝ) : Fin 6 → ℝ
  | ⟨0, _⟩ => F 0 1
  | ⟨1, _⟩ => F 0 2
  | ⟨2, _⟩ => F 0 3
  | ⟨3, _⟩ => F 1 2
  | ⟨4, _⟩ => F 1 3
  | ⟨5, _⟩ => F 2 3

/-- Sum of squared upper-triangular 4D field-strength components `∑_{μ < ν} F_{μν}²`. -/
def fieldStrengthSq4D (F : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  F 0 1 ^ 2 + F 0 2 ^ 2 + F 0 3 ^ 2 + F 1 2 ^ 2 + F 1 3 ^ 2 + F 2 3 ^ 2

/-- Physical magnetic flux `(1 / 2) e₁ᵀ F e₂` through an equilateral `D₄` triangle spanned by
    unit-length physical edges `e₁ = u / √2`, `e₂ = w / √2`. -/
def d4TriangleFlux (F : Matrix (Fin 4) (Fin 4) ℝ) (u w : Fin 4 → ℤ) : ℝ :=
  (1 / 2 : ℝ) * ∑ i : Fin 4, ∑ j : Fin 4,
    ((u i : ℝ) / Real.sqrt 2) * F i j * ((w j : ℝ) / Real.sqrt 2)

/-- Per-site sum of squared 4D triangle fluxes over the `32` unique undirected equilateral triangles
    per `D₄` lattice site (`192` ordered incident pairs `(u, w)` with `u · w = 1`, divided by `2`
    orientations and `3` vertices per triangle). -/
def d4PerSiteTriangleFluxSq (F : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  (1 / 6 : ℝ) * ∑ a : Fin 24, ∑ b : Fin 24,
    if d4Dot (d4Root a) (d4Root b) = 1 then
      (d4TriangleFlux F (d4Root a) (d4Root b)) ^ 2
    else 0

/-- Per-site sum of squared vertical 5D rectangle fluxes over the `12` forward unit-length `D₄`
    edges `e_a = d4ForwardRoot a / √2` per site (with the vertical spacing factor
    `a₅² = 1 / γ²` factored out into `d4LatticeWeakAction5D`, where `a₄ = 1` and `a₅ = 1 / γ`,
    so `γ = a₄ / a₅`). -/
def d4PerSiteRectFluxSq (E₅ : Fin 4 → ℝ) : ℝ :=
  ∑ a : Fin 12, (∑ μ : Fin 4, ((d4ForwardRoot a μ : ℝ) / Real.sqrt 2) * E₅ μ) ^ 2

/-- Integer `6 × 6` bivector Gram tensor summed over all `192` ordered `D₄` root pairs with
    `u · w = 1`. -/
def d4TriBivectorGram (p q : Fin 6) : ℤ :=
  ∑ a : Fin 24, ∑ b : Fin 24,
    if d4Dot (d4Root a) (d4Root b) = 1 then
      d4Bivector (d4Root a) (d4Root b) p * d4Bivector (d4Root a) (d4Root b) q
    else 0

/-- Integer `4 × 4` forward-edge Gram tensor summed over the `12` forward `D₄` roots. -/
def d4ForwardGram (μ ν : Fin 4) : ℤ :=
  ∑ a : Fin 12, d4ForwardRoot a μ * d4ForwardRoot a ν

private lemma d4TriBivectorGram_eq :
    ∀ p q : Fin 6, d4TriBivectorGram p q = if p = q then 96 else 0 := by
  decide

private lemma d4ForwardGram_eq :
    ∀ μ ν : Fin 4, d4ForwardGram μ ν = if μ = ν then 6 else 0 := by
  decide

private lemma d4_ordered_triangle_pair_count :
    (∑ a : Fin 24, ∑ b : Fin 24, if d4Dot (d4Root a) (d4Root b) = 1 then (1 : ℕ) else 0) = 192 := by
  decide

theorem d4TriangleFlux_eq_bivector (F : Matrix (Fin 4) (Fin 4) ℝ)
    (hF : ∀ i j : Fin 4, F j i = -F i j) (u w : Fin 4 → ℤ) :
    d4TriangleFlux F u w =
      (1 / 4 : ℝ) * ∑ p : Fin 6, (d4Bivector u w p : ℝ) * fieldVec6 F p := by
  have hdiag : ∀ i : Fin 4, F i i = 0 := by
    intro i
    have h := hF i i
    linarith
  have hs2sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have h10 := hF 0 1
  have h20 := hF 0 2
  have h30 := hF 0 3
  have h21 := hF 1 2
  have h31 := hF 1 3
  have h32 := hF 2 3
  unfold d4TriangleFlux
  simp only [Fin.sum_univ_four, Fin.sum_univ_six, d4Bivector, fieldVec6,
    hdiag 0, hdiag 1, hdiag 2, hdiag 3, h10, h20, h30, h21, h31, h32,
    Int.cast_sub, Int.cast_mul]
  have hsne : Real.sqrt 2 ≠ 0 := by positivity
  field_simp [hsne]
  rw [hs2sq]
  ring

theorem d4PerSiteTriangleFluxSq_eq (F : Matrix (Fin 4) (Fin 4) ℝ)
    (hF : ∀ i j : Fin 4, F j i = -F i j) :
    d4PerSiteTriangleFluxSq F = fieldStrengthSq4D F := by
  unfold d4PerSiteTriangleFluxSq
  have hrewrite :
      (∑ a : Fin 24, ∑ b : Fin 24,
        if d4Dot (d4Root a) (d4Root b) = 1 then
          (d4TriangleFlux F (d4Root a) (d4Root b)) ^ 2
        else 0) =
      (1 / 16 : ℝ) * ∑ p : Fin 6, ∑ q : Fin 6,
        (d4TriBivectorGram p q : ℝ) * (fieldVec6 F p * fieldVec6 F q) := by
    have hinner :
        ∀ a b : Fin 24,
          (if d4Dot (d4Root a) (d4Root b) = 1 then
            (d4TriangleFlux F (d4Root a) (d4Root b)) ^ 2
          else 0) =
          (1 / 16 : ℝ) * ∑ p : Fin 6, ∑ q : Fin 6,
            (if d4Dot (d4Root a) (d4Root b) = 1 then
              ((d4Bivector (d4Root a) (d4Root b) p * d4Bivector (d4Root a) (d4Root b) q : ℤ) : ℝ)
            else 0) * (fieldVec6 F p * fieldVec6 F q) := by
      intro a b
      by_cases hdot : d4Dot (d4Root a) (d4Root b) = 1
      · simp only [hdot, ↓reduceIte]
        rw [d4TriangleFlux_eq_bivector F hF, mul_pow]
        have hquarter : (1 / 4 : ℝ) ^ 2 = 1 / 16 := by norm_num
        rw [hquarter]
        congr 1
        rw [sq, Finset.sum_mul_sum]
        refine Finset.sum_congr rfl fun p _ => Finset.sum_congr rfl fun q _ => ?_
        push_cast
        ring
      · simp [hdot]
    simp_rw [hinner, ← Finset.mul_sum]
    congr 1
    let g : Fin 24 → Fin 24 → Fin 6 → Fin 6 → ℝ := fun a b p q =>
      (if d4Dot (d4Root a) (d4Root b) = 1 then
        ((d4Bivector (d4Root a) (d4Root b) p * d4Bivector (d4Root a) (d4Root b) q : ℤ) : ℝ)
      else 0) * (fieldVec6 F p * fieldVec6 F q)
    calc
      (∑ a : Fin 24, ∑ b : Fin 24, ∑ p : Fin 6, ∑ q : Fin 6, g a b p q)
          = ∑ a : Fin 24, ∑ p : Fin 6, ∑ b : Fin 24, ∑ q : Fin 6, g a b p q :=
            Finset.sum_congr rfl fun a _ => Finset.sum_comm
      _ = ∑ p : Fin 6, ∑ a : Fin 24, ∑ b : Fin 24, ∑ q : Fin 6, g a b p q :=
            Finset.sum_comm
      _ = ∑ p : Fin 6, ∑ a : Fin 24, ∑ q : Fin 6, ∑ b : Fin 24, g a b p q :=
            Finset.sum_congr rfl fun p _ => Finset.sum_congr rfl fun a _ => Finset.sum_comm
      _ = ∑ p : Fin 6, ∑ q : Fin 6, ∑ a : Fin 24, ∑ b : Fin 24, g a b p q :=
            Finset.sum_congr rfl fun p _ => Finset.sum_comm
      _ = ∑ p : Fin 6, ∑ q : Fin 6, (d4TriBivectorGram p q : ℝ) * (fieldVec6 F p * fieldVec6 F q) := by
            refine Finset.sum_congr rfl fun p _ => Finset.sum_congr rfl fun q _ => ?_
            dsimp only [g]
            simp_rw [← Finset.sum_mul]
            congr 1
            unfold d4TriBivectorGram
            push_cast
            refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
            split_ifs <;> simp
  rw [hrewrite]
  have hdiag :
      (∑ p : Fin 6, ∑ q : Fin 6,
        (d4TriBivectorGram p q : ℝ) * (fieldVec6 F p * fieldVec6 F q)) =
      96 * fieldStrengthSq4D F := by
    simp_rw [d4TriBivectorGram_eq]
    simp only [Fin.sum_univ_six, fieldVec6, fieldStrengthSq4D, Fin.isValue,
      ↓reduceIte, Fin.reduceEq, Int.cast_ofNat, Int.cast_zero, zero_mul, add_zero, zero_add]
    ring
  rw [hdiag]
  ring

theorem d4PerSiteRectFluxSq_eq (E₅ : Fin 4 → ℝ) :
    d4PerSiteRectFluxSq E₅ = 3 * ∑ μ : Fin 4, (E₅ μ) ^ 2 := by
  have hs2 : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  have hsne : Real.sqrt 2 ≠ 0 := by positivity
  unfold d4PerSiteRectFluxSq
  have hrewrite :
      (∑ a : Fin 12, (∑ μ : Fin 4, ((d4ForwardRoot a μ : ℝ) / Real.sqrt 2) * E₅ μ) ^ 2) =
      (1 / 2 : ℝ) * ∑ μ : Fin 4, ∑ ν : Fin 4,
        (d4ForwardGram μ ν : ℝ) * (E₅ μ * E₅ ν) := by
    have hinner :
        ∀ a : Fin 12,
          (∑ μ : Fin 4, ((d4ForwardRoot a μ : ℝ) / Real.sqrt 2) * E₅ μ) ^ 2 =
          (1 / 2 : ℝ) * ∑ μ : Fin 4, ∑ ν : Fin 4,
            ((d4ForwardRoot a μ * d4ForwardRoot a ν : ℤ) : ℝ) * (E₅ μ * E₅ ν) := by
      intro a
      rw [sq, Finset.sum_mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ν _ => ?_
      push_cast
      field_simp [hsne]
      linear_combination -(d4ForwardRoot a μ : ℝ) * E₅ μ * (d4ForwardRoot a ν : ℝ) * E₅ ν * hs2
    simp_rw [hinner, ← Finset.mul_sum]
    congr 1
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [← Finset.sum_mul]
    congr 1
    unfold d4ForwardGram
    push_cast
    rfl
  rw [hrewrite]
  have hdiag :
      (∑ μ : Fin 4, ∑ ν : Fin 4, (d4ForwardGram μ ν : ℝ) * (E₅ μ * E₅ ν)) =
      6 * ∑ μ : Fin 4, (E₅ μ) ^ 2 := by
    simp_rw [d4ForwardGram_eq]
    simp only [Fin.sum_univ_four, Fin.isValue, ↓reduceIte, Fin.reduceEq,
      Int.cast_ofNat, Int.cast_zero, zero_mul, add_zero, zero_add]
    ring
  rw [hdiag]
  ring

/-- Continuum 5D Yang-Mills per-site action density
    `(V_site / (2 γ g₅²)) (∑_{μ<ν} F_{μν}² + ∑_μ E_{5,μ}²)` in units with horizontal
    nearest-neighbor spacing `a₄ = 1`, vertical spacing `a₅ = 1 / γ` (`γ = a₄ / a₅`),
    dimensionless 5D squared coupling `g₅Sq = g₅² / a₄`, and 4D site covolume `vSite`
    (`vSite = 1` for `ℤ⁴` and `vSite = 1 / 2` for `D₄`, proved in
    `d4BasisInt_covolume_and_lattice`). -/
def continuumSiteAction5D (vSite γ g₅Sq : ℝ) (F : Matrix (Fin 4) (Fin 4) ℝ)
    (E₅ : Fin 4 → ℝ) : ℝ :=
  (vSite / (2 * γ * g₅Sq)) * (fieldStrengthSq4D F + ∑ μ : Fin 4, (E₅ μ) ^ 2)

/-- Weak-coupling `SU(3)` lattice Wilson action per site on `ℤ⁴ × [0, L₅]` with `a₄ = 1`,
    `a₅ = 1 / γ`, `g₅Sq = g₅² / a₄`, and fundamental generator normalization
    `Tr(T^a T^b) = (1 / 2) δ^{ab}` yielding the plaquette expansion prefactor
    `1 / (4 N_c) = 1 / 12` (with vertical rectangle plaquettes carrying `a₅² = 1 / γ²`). -/
def z4LatticeWeakAction5D (β₄ β₅ γ : ℝ) (F : Matrix (Fin 4) (Fin 4) ℝ) (E₅ : Fin 4 → ℝ) : ℝ :=
  (β₄ / 12) * fieldStrengthSq4D F + (β₅ / (12 * γ ^ 2)) * ∑ μ : Fin 4, (E₅ μ) ^ 2

/-- Weak-coupling `SU(3)` lattice Wilson action per site on `D₄ × [0, L₅]` with `a₄ = 1`,
    `a₅ = 1 / γ`, `g₅Sq = g₅² / a₄`, and `Tr(T^a T^b) = (1 / 2) δ^{ab}` yielding
    `1 / (4 N_c) = 1 / 12` (with vertical spacing factor `a₅² = 1 / γ²` multiplying
    `d4PerSiteRectFluxSq E₅`). -/
def d4LatticeWeakAction5D (β₄ β₅ γ : ℝ) (F : Matrix (Fin 4) (Fin 4) ℝ) (E₅ : Fin 4 → ℝ) : ℝ :=
  (β₄ / 12) * d4PerSiteTriangleFluxSq F + (β₅ / (12 * γ ^ 2)) * d4PerSiteRectFluxSq E₅

/-- Continuum-matched `ℤ⁴` 4D square plaquette coupling `β_□(ℤ⁴) = 6 / (γ g₅²)`. -/
def beta4DZ4 (γ g₅Sq : ℝ) : ℝ :=
  6 / (γ * g₅Sq)

/-- Continuum-matched `ℤ⁴` 5D vertical rectangle coupling `β_rect(ℤ⁴) = 6 γ / g₅²`. -/
def beta5DZ4 (γ g₅Sq : ℝ) : ℝ :=
  6 * γ / g₅Sq

/-- Continuum-matched `D₄` 4D equilateral triangle coupling `β_△(D₄) = 3 / (γ g₅²)`. -/
def beta4DD4 (γ g₅Sq : ℝ) : ℝ :=
  3 / (γ * g₅Sq)

/-- Continuum-matched `D₄` 5D vertical rectangle coupling `β_rect(D₄) = γ / g₅²`. -/
def beta5DD4 (γ g₅Sq : ℝ) : ℝ :=
  γ / g₅Sq

theorem continuum_su3_action_matching {γ g₅Sq : ℝ} (hγ : 0 < γ) (hg : 0 < g₅Sq)
    (F : Matrix (Fin 4) (Fin 4) ℝ) (hF : ∀ i j : Fin 4, F j i = -F i j) (E₅ : Fin 4 → ℝ) :
    z4LatticeWeakAction5D (beta4DZ4 γ g₅Sq) (beta5DZ4 γ g₅Sq) γ F E₅ =
      continuumSiteAction5D 1 γ g₅Sq F E₅ ∧
    d4LatticeWeakAction5D (beta4DD4 γ g₅Sq) (beta5DD4 γ g₅Sq) γ F E₅ =
      continuumSiteAction5D (1 / 2) γ g₅Sq F E₅ ∧
    beta4DD4 γ g₅Sq = (1 / 2 : ℝ) * beta4DZ4 γ g₅Sq ∧
    beta5DD4 γ g₅Sq = (1 / 6 : ℝ) * beta5DZ4 γ g₅Sq ∧
    beta5DD4 γ g₅Sq / beta4DD4 γ g₅Sq = γ ^ 2 / 3 ∧
    beta5DD4 1 g₅Sq / beta4DD4 1 g₅Sq = 1 / 3 ∧
    (beta5DD4 γ g₅Sq = beta4DD4 γ g₅Sq ↔ γ = Real.sqrt 3) := by
  have hγne : γ ≠ 0 := hγ.ne'
  have hgne : g₅Sq ≠ 0 := hg.ne'
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold z4LatticeWeakAction5D continuumSiteAction5D beta4DZ4 beta5DZ4
    field_simp [hγne, hgne]
    ring
  · unfold d4LatticeWeakAction5D continuumSiteAction5D beta4DD4 beta5DD4
    rw [d4PerSiteTriangleFluxSq_eq F hF, d4PerSiteRectFluxSq_eq E₅]
    field_simp [hγne, hgne]
    ring
  · unfold beta4DD4 beta4DZ4
    ring
  · unfold beta5DD4 beta5DZ4
    ring
  · unfold beta4DD4 beta5DD4
    field_simp [hγne, hgne]
  · unfold beta4DD4 beta5DD4
    field_simp [hgne]
  · unfold beta4DD4 beta5DD4
    constructor
    · intro h
      have hsq : γ ^ 2 = 3 := by
        field_simp [hγne, hgne] at h
        nlinarith
      have hs3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
      nlinarith [Real.sqrt_nonneg 3]
    · intro h
      subst h
      have hs3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
      have hsne : Real.sqrt 3 ≠ 0 := by positivity
      field_simp [hsne, hgne]
      exact hs3

/-- Headline Theorem 2: Exact `D₄` root slicing, positive-half `d4ForwardRoot` bijection, primitive
    `D₄` integer lattice basis covolume `V_site(D₄) = 1 / 2`, Hadamard intertwining, site-vs-link
    reflection dichotomy with universal zero-crossing-triangle `S_cross = 0`, exact `24`-root
    Laplacian symbol identity `d4_laplacian_symbol_eq`, normalized discrete Green's function
    `d4Green` solving the full `t ∈ ℤ` Green's equation with `t = 0` normalization and universal
    `Θ_site` OS reflection positivity including all four `BZ(D₃)` interior inequalities at
    `(3π / 4, 2π / 3, 0)` where naive one-step link reflection fails, and exact continuum
    `F_{MN}²` `SU(3)` action matching on `D₄ × [0, L₅]` vs `ℤ⁴ × [0, L₅]`. -/
theorem thm_codm_d4_horosphere_os_reflection_positivity_and_continuum_su3_action_matching :
    (Function.Injective d4Root ∧
      (∀ k : Fin 24, isD4Vec (d4Root k) ∧ d4Dot (d4Root k) (d4Root k) = 2) ∧
      (Finset.univ.filter fun k : Fin 24 => d4Root k 0 = 1).card = 6 ∧
      (Finset.univ.filter fun k : Fin 24 => d4Root k 0 = 0).card = 12 ∧
      (Finset.univ.filter fun k : Fin 24 => d4Root k 0 = -1).card = 6 ∧
      (Finset.univ.filter fun k : Fin 24 =>
        (d4Root k 0 + d4Root k 1 + d4Root k 2 + d4Root k 3) / 2 = 1).card = 6 ∧
      (Finset.univ.filter fun k : Fin 24 =>
        (d4Root k 0 + d4Root k 1 + d4Root k 2 + d4Root k 3) / 2 = 0).card = 12 ∧
      (Finset.univ.filter fun k : Fin 24 =>
        (d4Root k 0 + d4Root k 1 + d4Root k 2 + d4Root k 3) / 2 = -1).card = 6) ∧
    ((∀ a : Fin 12,
        d4ForwardRoot a = d4Root ⟨a.val, by omega⟩ ∧
        (∀ i : Fin 4, d4Root ⟨a.val + 12, by omega⟩ i = -d4ForwardRoot a i)) ∧
      (∀ s : Fin 12 ⊕ Fin 12, ∀ i : Fin 4,
        d4Root (d4RootHalfEquiv s) i =
          Sum.elim (fun a => d4ForwardRoot a i) (fun a => -d4ForwardRoot a i) s) ∧
      |Matrix.det d4BasisInt| = 2 ∧
      (∀ x : Fin 4 → ℤ, isD4Vec x ↔ ∃ n : Fin 4 → ℤ, d4BasisIntᵀ.mulVec n = x) ∧
      |Matrix.det (((1 : ℝ) / Real.sqrt 2) • d4BasisInt.map (Int.cast : ℤ → ℝ))| = (1 / 2 : ℝ)) ∧
    (hadamard4ᵀ * hadamard4 = 1 ∧
      hadamard4 * hadamard4 = 1 ∧
      (∀ v : Fin 4 → ℚ, (hadamard4.mulVec v) 0 = (v 0 + v 1 + v 2 + v 3) / 2) ∧
      (∀ k : Fin 24, ∃! m : Fin 24,
        hadamard4.mulVec (fun i => (d4Root k i : ℚ)) = fun i => (d4Root m i : ℚ))) ∧
    ((∀ x : Fin 4 → ℤ, thetaSite (thetaSite x) = x) ∧
      (∀ x : Fin 4 → ℤ, isD4Vec x ↔ isD4Vec (thetaSite x)) ∧
      (∀ x : Fin 4 → ℤ, isD4Vec x → ¬ isD4Vec (thetaLink x)) ∧
      (∀ k : ℤ, isD4Vec ![k, 0, 0, 0] ↔ Even k) ∧
      (∀ x y : Fin 4 → ℤ, (∑ i : Fin 4, (x i - y i) ^ 2) = 2 → |x 0 - y 0| ≤ 1) ∧
      (∀ c : ℤ, ∀ x y : Fin 4 → ℤ, (∑ i : Fin 4, (x i - y i) ^ 2) = 2 →
        ¬ (x 0 > c ∧ y 0 < c)) ∧
      (∀ c : ℤ, ∀ x y z : Fin 4 → ℤ,
        (∑ i : Fin 4, (x i - y i) ^ 2) = 2 →
        (∑ i : Fin 4, (y i - z i) ^ 2) = 2 →
        (∑ i : Fin 4, (z i - x i) ^ 2) = 2 →
        (c ≤ x 0 ∧ c ≤ y 0 ∧ c ≤ z 0) ∨ (x 0 ≤ c ∧ y 0 ≤ c ∧ z 0 ≤ c))) ∧
    ((∀ mSq k₀ p₁ p₂ p₃ : ℝ,
        mSq + (1 / 6 : ℝ) * ∑ k : Fin 24,
          (1 - Real.cos (k₀ * (d4Root k 0 : ℝ) + p₁ * (d4Root k 1 : ℝ) +
            p₂ * (d4Root k 2 : ℝ) + p₃ * (d4Root k 3 : ℝ))) =
          d4SpatialA mSq p₁ p₂ p₃ - d4SpatialB p₁ p₂ p₃ * Real.cos k₀) ∧
      (∀ A B : ℝ, |B| < A →
        |d4TransferRoot A B| < 1 ∧
        A * d4TransferRoot A B - (B / 2) * (1 + (d4TransferRoot A B) ^ 2) = 0 ∧
        A - B * d4TransferRoot A B = Real.sqrt (A ^ 2 - B ^ 2) ∧
        (∀ t : ℤ,
          A * d4Green A B t - (B / 2) * (d4Green A B (t + 1) + d4Green A B (t - 1)) =
            if t = 0 then 1 else 0) ∧
        (B < 0 → d4TransferRoot A B < 0)) ∧
      (∀ mSq : ℝ, 0 < mSq → ∀ p₁ p₂ p₃ : ℝ,
        |d4SpatialB p₁ p₂ p₃| < d4SpatialA mSq p₁ p₂ p₃) ∧
      (|3 * Real.pi / 4| < Real.pi ∧
        |2 * Real.pi / 3| < Real.pi ∧
        |(0 : ℝ)| < Real.pi ∧
        |3 * Real.pi / 4| + |2 * Real.pi / 3| + |(0 : ℝ)| < 3 * Real.pi / 2 ∧
        d4SpatialB (3 * Real.pi / 4) (2 * Real.pi / 3) 0 = (1 - Real.sqrt 2) / 3 ∧
        d4SpatialB (3 * Real.pi / 4) (2 * Real.pi / 3) 0 < 0) ∧
      (∀ A B : ℝ, |B| < A → ∀ N : ℕ, ∀ f : Fin N → ℝ,
        (∑ t : Fin N, ∑ t' : Fin N, f t * f t' * d4Green A B ((t.val : ℤ) + (t'.val : ℤ))) =
          (∑ t : Fin N, f t * (d4TransferRoot A B) ^ t.val) ^ 2 / Real.sqrt (A ^ 2 - B ^ 2) ∧
        0 ≤ ∑ t : Fin N, ∑ t' : Fin N, f t * f t' * d4Green A B ((t.val : ℤ) + (t'.val : ℤ))) ∧
      (∀ A B : ℝ, |B| < A → B < 0 →
        d4Green A B 1 < 0 ∧
        (∑ t : Fin 1, ∑ t' : Fin 1,
          (![(1 : ℝ)] t) * (![(1 : ℝ)] t') * d4Green A B ((t.val : ℤ) + (t'.val : ℤ) + 1)) =
            d4Green A B 1 ∧
        (∑ t : Fin 1, ∑ t' : Fin 1,
          (![(1 : ℝ)] t) * (![(1 : ℝ)] t') * d4Green A B ((t.val : ℤ) + (t'.val : ℤ) + 1)) < 0) ∧
      (∀ A B : ℝ, ∀ N : ℕ, ∀ f : Fin N → ℝ,
        (∑ t : Fin N, ∑ t' : Fin N, f t * f t' * (d4TransferRoot A B) ^ (t.val + t'.val)) =
          (∑ t : Fin N, f t * (d4TransferRoot A B) ^ t.val) ^ 2 ∧
        0 ≤ ∑ t : Fin N, ∑ t' : Fin N, f t * f t' * (d4TransferRoot A B) ^ (t.val + t'.val) ∧
        0 ≤ (d4TransferRoot A B) ^ 2) ∧
      (∀ mSq : ℝ, 0 < mSq →
        d4Green
          (d4SpatialA mSq (3 * Real.pi / 4) (2 * Real.pi / 3) 0)
          (d4SpatialB (3 * Real.pi / 4) (2 * Real.pi / 3) 0) 1 < 0 ∧
        (∑ t : Fin 1, ∑ t' : Fin 1,
          (![(1 : ℝ)] t) * (![(1 : ℝ)] t') *
            d4Green
              (d4SpatialA mSq (3 * Real.pi / 4) (2 * Real.pi / 3) 0)
              (d4SpatialB (3 * Real.pi / 4) (2 * Real.pi / 3) 0)
              ((t.val : ℤ) + (t'.val : ℤ) + 1)) < 0)) ∧
    ((∑ a : Fin 24, ∑ b : Fin 24, if d4Dot (d4Root a) (d4Root b) = 1 then (1 : ℕ) else 0) = 192 ∧
      (∀ F : Matrix (Fin 4) (Fin 4) ℝ, (∀ i j : Fin 4, F j i = -F i j) →
        d4PerSiteTriangleFluxSq F = fieldStrengthSq4D F) ∧
      (∀ E₅ : Fin 4 → ℝ, d4PerSiteRectFluxSq E₅ = 3 * ∑ μ : Fin 4, (E₅ μ) ^ 2) ∧
      (∀ γ g₅Sq : ℝ, 0 < γ → 0 < g₅Sq →
        ∀ F : Matrix (Fin 4) (Fin 4) ℝ, (∀ i j : Fin 4, F j i = -F i j) → ∀ E₅ : Fin 4 → ℝ,
          z4LatticeWeakAction5D (beta4DZ4 γ g₅Sq) (beta5DZ4 γ g₅Sq) γ F E₅ =
            continuumSiteAction5D 1 γ g₅Sq F E₅ ∧
          d4LatticeWeakAction5D (beta4DD4 γ g₅Sq) (beta5DD4 γ g₅Sq) γ F E₅ =
            continuumSiteAction5D (1 / 2) γ g₅Sq F E₅ ∧
          beta4DD4 γ g₅Sq = (1 / 2 : ℝ) * beta4DZ4 γ g₅Sq ∧
          beta5DD4 γ g₅Sq = (1 / 6 : ℝ) * beta5DZ4 γ g₅Sq ∧
          beta5DD4 γ g₅Sq / beta4DD4 γ g₅Sq = γ ^ 2 / 3 ∧
          beta5DD4 1 g₅Sq / beta4DD4 1 g₅Sq = 1 / 3 ∧
          (beta5DD4 γ g₅Sq = beta4DD4 γ g₅Sq ↔ γ = Real.sqrt 3))) := by
  obtain ⟨hhalf, hequiv⟩ := d4ForwardRoot_half_bijection
  obtain ⟨hdet2, hlat, hcov⟩ := d4BasisInt_covolume_and_lattice
  refine ⟨d4Root_properties, ⟨hhalf, hequiv, hdet2, hlat, hcov⟩,
    hadamard4_d4_symmetry, d4_reflection_and_crossing_dichotomy, ?_, ?_⟩
  · have hbzAll := d4SpatialB_sign_flip_inside_bz
    have hBneg : d4SpatialB (3 * Real.pi / 4) (2 * Real.pi / 3) 0 < 0 := hbzAll.2.2.2.2.2
    obtain ⟨hOS, _⟩ := d4_site_os_positivity_and_link_failure
    obtain ⟨hGreenOS, hGreenLink⟩ := d4Green_site_os_and_link_failure
    refine ⟨d4_laplacian_symbol_eq, ?_,
      fun mSq hm p₁ p₂ p₃ => d4Spatial_abs_B_lt_A hm p₁ p₂ p₃,
      hbzAll, hGreenOS, hGreenLink, hOS, ?_⟩
    · intro A B hAB
      obtain ⟨habs, hrec, hneg⟩ := d4TransferRoot_properties hAB
      exact ⟨habs, hrec, d4TransferRoot_norm_identity hAB, fun t => d4Green_equation hAB t, hneg⟩
    · intro mSq hm
      have hAB := d4Spatial_abs_B_lt_A hm (3 * Real.pi / 4) (2 * Real.pi / 3) 0
      obtain ⟨hg1, _, hsumlt⟩ := hGreenLink _ _ hAB hBneg
      exact ⟨hg1, hsumlt⟩
  · exact ⟨d4_ordered_triangle_pair_count, d4PerSiteTriangleFluxSq_eq, d4PerSiteRectFluxSq_eq,
      fun γ g₅Sq hγ hg F hF E₅ => continuum_su3_action_matching hγ hg F hF E₅⟩

/-! ## Section 3: `D₄` Theta Identities, `k_W = -3` Modular Weight Uniqueness, Cubic CP-Boundary No-Go, and `Spin(10)` `120_H` Clebsch Algebra -/

/-- Algebraic Eisenstein weight-4 polynomial `E₄ = T² + 3 T_*²` in terms of the `D₄` theta
    invariants `T = Θ_{D₄} = (θ₃⁴ + θ₄⁴) / 2` and `T_* = (θ₃⁴ - θ₄⁴) / 2 = θ₂⁴ / 2`. -/
def e4Alg (T Ts : ℂ) : ℂ :=
  T ^ 2 + 3 * Ts ^ 2

/-- Algebraic Eisenstein weight-6 polynomial `E₆ = T (T² - 9 T_*²)`. -/
def e6Alg (T Ts : ℂ) : ℂ :=
  T * (T ^ 2 - 9 * Ts ^ 2)

/-- Algebraic modular discriminant `Δ = (E₄³ - E₆²) / 1728`. -/
def discAlg (T Ts : ℂ) : ℂ :=
  (e4Alg T Ts ^ 3 - e6Alg T Ts ^ 2) / 1728

theorem d4_theta_algebraic_identities :
    (∀ T Ts : ℂ, e4Alg T Ts ^ 3 - e6Alg T Ts ^ 2 = 27 * Ts ^ 2 * (T ^ 2 - Ts ^ 2) ^ 2) ∧
    (∀ T Ts : ℂ, discAlg T Ts = Ts ^ 2 * (T ^ 2 - Ts ^ 2) ^ 2 / 64) ∧
    (∀ T : ℂ, e6Alg T (T / 3) = 0) ∧
    (∀ T Ts : ℂ, Ts ^ 2 = -(T ^ 2 / 3) → e4Alg T Ts = 0) ∧
    (∀ T Ts : ℂ, T ≠ 0 → 1 + 3 * (Ts / T) ^ 2 ≠ 0 →
      e6Alg T Ts ^ 2 / e4Alg T Ts ^ 3 =
        (1 - 9 * (Ts / T) ^ 2) ^ 2 / (1 + 3 * (Ts / T) ^ 2) ^ 3 ∧
      1 - e6Alg T Ts ^ 2 / e4Alg T Ts ^ 3 =
        27 * (Ts / T) ^ 2 * (1 - (Ts / T) ^ 2) ^ 2 / (1 + 3 * (Ts / T) ^ 2) ^ 3) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro T Ts
    unfold e4Alg e6Alg
    ring
  · intro T Ts
    unfold discAlg e4Alg e6Alg
    ring
  · intro T
    unfold e6Alg
    ring
  · intro T Ts hsq
    unfold e4Alg
    rw [hsq]
    ring
  · intro T Ts hT hden
    have he4 : e4Alg T Ts = T ^ 2 * (1 + 3 * (Ts / T) ^ 2) := by
      unfold e4Alg
      field_simp [hT]
    have he6 : e6Alg T Ts = T ^ 3 * (1 - 9 * (Ts / T) ^ 2) := by
      unfold e6Alg
      field_simp [hT]
    have h1 : e6Alg T Ts ^ 2 / e4Alg T Ts ^ 3 =
        (1 - 9 * (Ts / T) ^ 2) ^ 2 / (1 + 3 * (Ts / T) ^ 2) ^ 3 := by
      rw [he4, he6]
      have hT6 : T ^ 6 ≠ 0 := pow_ne_zero 6 hT
      have hden3 : (1 + 3 * (Ts / T) ^ 2) ^ 3 ≠ 0 := pow_ne_zero 3 hden
      field_simp [hT, hden]
    refine ⟨h1, ?_⟩
    rw [h1]
    set ρ : ℂ := Ts / T
    have hden3 : (1 + 3 * ρ ^ 2) ^ 3 ≠ 0 := pow_ne_zero 3 hden
    rw [one_sub_div hden3]
    congr 1
    ring

theorem sl2z_kahler_weight_neg3_uniqueness {a b c d : ℤ} (hdet : a * d - b * c = 1)
    {τ : ℂ} (hτ : 0 < τ.im) :
    ((c : ℂ) * τ + (d : ℂ)) ≠ 0 ∧
      ((((a : ℂ) * τ + (b : ℂ)) / ((c : ℂ) * τ + (d : ℂ))).im =
        τ.im / ‖(c : ℂ) * τ + (d : ℂ)‖ ^ 2) ∧
      (∀ W_old W_new : ℂ, W_old ≠ 0 → W_new ≠ 0 →
        ((-3 * Real.log (2 * (((a : ℂ) * τ + (b : ℂ)) / ((c : ℂ) * τ + (d : ℂ))).im) +
            Real.log (‖W_new‖ ^ 2) =
          -3 * Real.log (2 * τ.im) + Real.log (‖W_old‖ ^ 2)) ↔
        ‖W_new‖ = ‖(c : ℂ) * τ + (d : ℂ)‖ ^ (-3 : ℤ) * ‖W_old‖)) ∧
      (∀ k : ℤ, (∀ τ : ℂ, 0 < τ.im → ‖τ‖ ^ k = ‖τ‖ ^ (-3 : ℤ)) → k = -3) := by
  have hden_ne : (c : ℂ) * τ + (d : ℂ) ≠ 0 := by
    intro hzero
    by_cases hc : c = 0
    · subst hc
      simp only [Int.cast_zero, zero_mul, zero_add] at hzero
      have hd0 : d = 0 := by exact_mod_cast hzero
      subst hd0
      omega
    · have him := congrArg Complex.im hzero
      simp only [Complex.add_im, Complex.mul_im, Complex.intCast_re, Complex.intCast_im,
        zero_mul, add_zero, Complex.zero_im] at him
      have hcR : (c : ℝ) ≠ 0 := by exact_mod_cast hc
      exact mul_ne_zero hcR hτ.ne' him
  have him_eq :
      (((a : ℂ) * τ + (b : ℂ)) / ((c : ℂ) * τ + (d : ℂ))).im =
        τ.im / ‖(c : ℂ) * τ + (d : ℂ)‖ ^ 2 := by
    rw [Complex.div_im, Complex.normSq_eq_norm_sq, ← sub_div]
    have hdetR : (a : ℝ) * (d : ℝ) - (b : ℝ) * (c : ℝ) = 1 := by exact_mod_cast hdet
    have hnum :
        ((a : ℂ) * τ + (b : ℂ)).im * ((c : ℂ) * τ + (d : ℂ)).re -
          ((a : ℂ) * τ + (b : ℂ)).re * ((c : ℂ) * τ + (d : ℂ)).im = τ.im := by
      simp only [Complex.add_im, Complex.add_re, Complex.mul_im, Complex.mul_re,
        Complex.intCast_re, Complex.intCast_im, zero_mul, add_zero, sub_zero]
      linear_combination τ.im * hdetR
    rw [hnum]
  have hk_uniq : ∀ k : ℤ, (∀ z : ℂ, 0 < z.im → ‖z‖ ^ k = ‖z‖ ^ (-3 : ℤ)) → k = -3 := by
    intro k hk
    have h2i_im : 0 < ((2 : ℂ) * Complex.I).im := by simp
    have h2i_norm : ‖(2 : ℂ) * Complex.I‖ = 2 := by simp
    have heq := hk (2 * Complex.I) h2i_im
    rw [h2i_norm] at heq
    have hlog := congrArg Real.log heq
    rw [Real.log_zpow, Real.log_zpow] at hlog
    have hlog2 : Real.log 2 ≠ 0 := (Real.log_pos (by norm_num)).ne'
    have hkR : (k : ℝ) = ((-3 : ℤ) : ℝ) := mul_right_cancel₀ hlog2 hlog
    exact_mod_cast hkR
  refine ⟨hden_ne, him_eq, ?_, hk_uniq⟩
  intro W_old W_new hWo hWn
  rw [him_eq]
  have hlam : 0 < ‖(c : ℂ) * τ + (d : ℂ)‖ := norm_pos_iff.2 hden_ne
  have hWo_pos : 0 < ‖W_old‖ := norm_pos_iff.2 hWo
  have hWn_pos : 0 < ‖W_new‖ := norm_pos_iff.2 hWn
  have hlog_div :
      Real.log (2 * (τ.im / ‖(c : ℂ) * τ + (d : ℂ)‖ ^ 2)) =
        Real.log (2 * τ.im) - 2 * Real.log ‖(c : ℂ) * τ + (d : ℂ)‖ := by
    have hrew : 2 * (τ.im / ‖(c : ℂ) * τ + (d : ℂ)‖ ^ 2) =
        (2 * τ.im) / ‖(c : ℂ) * τ + (d : ℂ)‖ ^ 2 := by ring
    rw [hrew, Real.log_div (by positivity) (by positivity), Real.log_pow]
    ring
  have hlog_wn : Real.log (‖W_new‖ ^ 2) = 2 * Real.log ‖W_new‖ := by
    rw [Real.log_pow]
    ring
  have hlog_wo : Real.log (‖W_old‖ ^ 2) = 2 * Real.log ‖W_old‖ := by
    rw [Real.log_pow]
    ring
  rw [hlog_div, hlog_wn, hlog_wo]
  have hrhs_pos : 0 < ‖(c : ℂ) * τ + (d : ℂ)‖ ^ (-3 : ℤ) * ‖W_old‖ :=
    mul_pos (zpow_pos hlam (-3)) hWo_pos
  have hlog_rhs :
      Real.log (‖(c : ℂ) * τ + (d : ℂ)‖ ^ (-3 : ℤ) * ‖W_old‖) =
        -3 * Real.log ‖(c : ℂ) * τ + (d : ℂ)‖ + Real.log ‖W_old‖ := by
    rw [Real.log_mul (zpow_pos hlam (-3)).ne' hWo_pos.ne', Real.log_zpow]
    push_cast
    ring
  rw [← Real.log_injOn_pos.eq_iff hWn_pos hrhs_pos, hlog_rhs]
  constructor <;> intro h <;> linarith

/-- Every real-coefficient cubic polynomial hits the real axis `u₀ ∈ ℝ`, forcing the Minkowski
    zero locus of `W = S P(u) / η⁶` to intersect the CP-conserving real boundary `Im u = 0`. -/
theorem real_cubic_has_real_root (a b c d : ℝ) (hd : d ≠ 0) :
    ∃ u₀ : ℝ, a + b * u₀ + c * u₀ ^ 2 + d * u₀ ^ 3 = 0 := by
  have hpos_case : ∀ a' b' c' d' : ℝ, 0 < d' →
      ∃ u₀ : ℝ, a' + b' * u₀ + c' * u₀ ^ 2 + d' * u₀ ^ 3 = 0 := by
    intro a' b' c' d' hd'
    let p : ℝ → ℝ := fun u => a' + b' * u + c' * u ^ 2 + d' * u ^ 3
    let R : ℝ := 1 + (|a'| + |b'| + |c'|) / d'
    have hR1 : 1 ≤ R := by
      have : 0 ≤ (|a'| + |b'| + |c'|) / d' := by positivity
      linarith
    have hRpos : 0 < R := lt_of_lt_of_le zero_lt_one hR1
    have hRleR2 : R ≤ R ^ 2 := by nlinarith
    have h1leR2 : 1 ≤ R ^ 2 := by nlinarith
    have hM : d' * R = d' + (|a'| + |b'| + |c'|) := by
      unfold R
      field_simp [hd'.ne']
    have ha_abs : -|a'| ≤ a' ∧ a' ≤ |a'| := abs_le.1 le_rfl
    have hb_abs : -|b'| ≤ b' ∧ b' ≤ |b'| := abs_le.1 le_rfl
    have hc_abs : -|c'| ≤ c' ∧ c' ≤ |c'| := abs_le.1 le_rfl
    have hpR : 0 ≤ p R := by
      dsimp [p]
      have h1 : -(|a'| * R ^ 2) ≤ a' := by nlinarith [abs_nonneg a']
      have h2 : -(|b'| * R ^ 2) ≤ b' * R := by nlinarith [abs_nonneg b']
      have h3 : -(|c'| * R ^ 2) ≤ c' * R ^ 2 := by nlinarith [abs_nonneg c']
      have h4 : d' * R ^ 3 = (d' + |a'| + |b'| + |c'|) * R ^ 2 := by
        calc
          d' * R ^ 3 = (d' * R) * R ^ 2 := by ring
          _ = (d' + (|a'| + |b'| + |c'|)) * R ^ 2 := by rw [hM]
          _ = (d' + |a'| + |b'| + |c'|) * R ^ 2 := by ring
      nlinarith
    have hpnegR : p (-R) ≤ 0 := by
      dsimp [p]
      have h1 : a' ≤ |a'| * R ^ 2 := by nlinarith [abs_nonneg a']
      have h2 : b' * (-R) ≤ |b'| * R ^ 2 := by nlinarith [abs_nonneg b']
      have h3 : c' * (-R) ^ 2 ≤ |c'| * R ^ 2 := by nlinarith [abs_nonneg c']
      have h4 : d' * (-R) ^ 3 = -(d' + |a'| + |b'| + |c'|) * R ^ 2 := by
        calc
          d' * (-R) ^ 3 = -((d' * R) * R ^ 2) := by ring
          _ = -((d' + (|a'| + |b'| + |c'|)) * R ^ 2) := by rw [hM]
          _ = -(d' + |a'| + |b'| + |c'|) * R ^ 2 := by ring
      nlinarith
    have hcont : ContinuousOn p (Set.Icc (-R) R) := by
      refine Continuous.continuousOn ?_
      fun_prop
    have hzero_mem : (0 : ℝ) ∈ Set.Icc (p (-R)) (p R) := ⟨hpnegR, hpR⟩
    obtain ⟨u₀, _, hu₀⟩ := intermediate_value_Icc (by linarith : -R ≤ R) hcont hzero_mem
    exact ⟨u₀, hu₀⟩
  rcases lt_or_gt_of_ne hd with hdneg | hdpos
  · obtain ⟨u₀, hu₀⟩ := hpos_case (-a) (-b) (-c) (-d) (by linarith)
    exact ⟨u₀, by linarith⟩
  · exact hpos_case a b c d hdpos

/-- Complex conjugate interior roots `u_± = (-b ± i √(4 a c - b²)) / (2 c)` of an irreducible
    real quadratic `a + b u + c u²` (`c > 0`, `b² < 4 a c`). -/
def quadInteriorRoot (a b c sgn : ℝ) : ℂ :=
  ⟨-b / (2 * c), sgn * Real.sqrt (4 * a * c - b ^ 2) / (2 * c)⟩

theorem irreducible_quadratic_interior_lock {a b c : ℝ} (hc : 0 < c) (hdisc : b ^ 2 < 4 * a * c) :
    (∀ u : ℝ, 0 < a + b * u + c * u ^ 2) ∧
      ((a : ℂ) + (b : ℂ) * quadInteriorRoot a b c 1 +
          (c : ℂ) * (quadInteriorRoot a b c 1) ^ 2 = 0) ∧
      ((a : ℂ) + (b : ℂ) * quadInteriorRoot a b c (-1) +
          (c : ℂ) * (quadInteriorRoot a b c (-1)) ^ 2 = 0) ∧
      0 < (quadInteriorRoot a b c 1).im ∧
      (quadInteriorRoot a b c (-1)).im < 0 ∧
      star (quadInteriorRoot a b c 1) = quadInteriorRoot a b c (-1) := by
  have hD : 0 < 4 * a * c - b ^ 2 := by linarith
  have hsq : Real.sqrt (4 * a * c - b ^ 2) ^ 2 = 4 * a * c - b ^ 2 :=
    Real.sq_sqrt (le_of_lt hD)
  have hsqrt_pos : 0 < Real.sqrt (4 * a * c - b ^ 2) := Real.sqrt_pos.2 hD
  have hpos : ∀ u : ℝ, 0 < a + b * u + c * u ^ 2 := by
    intro u
    have hcomp : 4 * c * (a + b * u + c * u ^ 2) =
        (2 * c * u + b) ^ 2 + (4 * a * c - b ^ 2) := by ring
    nlinarith [sq_nonneg (2 * c * u + b)]
  have hroot : ∀ sgn : ℝ, sgn ^ 2 = 1 →
      (a : ℂ) + (b : ℂ) * quadInteriorRoot a b c sgn +
        (c : ℂ) * (quadInteriorRoot a b c sgn) ^ 2 = 0 := by
    intro sgn hsgn
    apply Complex.ext
    · rw [pow_two (quadInteriorRoot a b c sgn)]
      simp only [quadInteriorRoot, Complex.add_re, Complex.mul_re, Complex.ofReal_re,
        Complex.ofReal_im, zero_mul, sub_zero, Complex.zero_re]
      have hterm :
          sgn * Real.sqrt (4 * a * c - b ^ 2) / (2 * c) *
            (sgn * Real.sqrt (4 * a * c - b ^ 2) / (2 * c)) =
          sgn ^ 2 * Real.sqrt (4 * a * c - b ^ 2) ^ 2 / (2 * c) ^ 2 := by ring
      rw [hterm, hsgn, one_mul, hsq]
      field_simp [hc.ne']
      ring
    · simp only [quadInteriorRoot, Complex.add_im, Complex.mul_im, Complex.ofReal_re,
        Complex.ofReal_im, sq, zero_mul, add_zero, Complex.zero_im]
      field_simp [hc.ne']
      ring
  have him1 : 0 < (quadInteriorRoot a b c 1).im := by
    simp only [quadInteriorRoot, one_mul]
    positivity
  have him2 : (quadInteriorRoot a b c (-1)).im < 0 := by
    simp only [quadInteriorRoot, neg_mul, one_mul]
    have hnum : -Real.sqrt (4 * a * c - b ^ 2) < 0 := by linarith
    exact div_neg_of_neg_of_pos hnum (by linarith)
  have hconj : star (quadInteriorRoot a b c 1) = quadInteriorRoot a b c (-1) := by
    apply Complex.ext <;> simp [quadInteriorRoot]
    ring
  exact ⟨hpos, hroot 1 (by norm_num), hroot (-1) (by norm_num), him1, him2, hconj⟩

theorem antisymmetric_3x3_trace_and_det_zero (Y : Matrix (Fin 3) (Fin 3) ℂ)
    (hY : Yᵀ = -Y) :
    Matrix.trace Y = 0 ∧ Matrix.det Y = 0 := by
  have hdiag : ∀ i : Fin 3, Y i i = 0 := by
    intro i
    have h := congrFun (congrFun hY i) i
    simp only [Matrix.transpose_apply, Matrix.neg_apply] at h
    have h2 : (2 : ℂ) * Y i i = 0 := by linear_combination h
    rcases mul_eq_zero.1 h2 with htwo | hzero
    · norm_num at htwo
    · exact hzero
  have htr : Matrix.trace Y = 0 := by
    simp [Matrix.trace, Fin.sum_univ_three, hdiag 0, hdiag 1, hdiag 2]
  have hdet : Matrix.det Y = 0 := by
    have h1 : Y.det = Yᵀ.det := (Matrix.det_transpose Y).symm
    rw [hY, Matrix.det_neg] at h1
    simp only [Fintype.card_fin] at h1
    have h2 : (2 : ℂ) * Y.det = 0 := by
      have : (-1 : ℂ) ^ 3 = -1 := by norm_num
      rw [this] at h1
      linear_combination h1
    rcases mul_eq_zero.1 h2 with htwo | hzero
    · norm_num at htwo
    · exact hzero
  exact ⟨htr, hdet⟩

/-- Pati-Salam `SU(4)_C` singlet `(1, 2, 2)` diagonal generator `diag(1, 1, 1, 1)`. -/
def psSingletGen : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.diagonal ![1, 1, 1, 1]

/-- Pati-Salam `SU(4)_C` adjoint `(15, 2, 2)` traceless `B - L` diagonal generator
    `diag(1/3, 1/3, 1/3, -1)`. -/
def psBLGen : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.diagonal ![1 / 3, 1 / 3, 1 / 3, -1]

theorem pati_salam_120h_clebsch_algebra :
    Matrix.trace psBLGen = 0 ∧
      Matrix.trace psSingletGen = 4 ∧
      Matrix.trace (psSingletGenᵀ * psBLGen) = 0 ∧
      psSingletGen 3 3 / psSingletGen 0 0 = 1 ∧
      psBLGen 3 3 / psBLGen 0 0 = -3 ∧
      (∀ i : Fin 3, psBLGen ⟨i.val, by omega⟩ ⟨i.val, by omega⟩ = 1 / 3) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · simp [Matrix.trace, psBLGen, Fin.sum_univ_four]
    norm_num
  · simp [Matrix.trace, psSingletGen, Fin.sum_univ_four]
    norm_num
  · simp [Matrix.trace, psSingletGen, psBLGen, Fin.sum_univ_four]
    norm_num
  · simp [psSingletGen]
  · simp [psBLGen]
  · intro i
    fin_cases i <;> simp [psBLGen]

/-- Scalar-weight `S`-covariance criterion when summing two matrix-valued modular operators of
    weights `kA` and `kB` at equal field weights. For `kA = 0` and `kB = -2`, this obstructs
    scalar-weight `S`-covariance across the upper half-plane, so mixing `k = 0` and `k = -2`
    operators requires distinct field weights or a compensating weight-`+2` modular factor. -/
theorem equal_weight_sl2z_covariance_iff
    (YA YB : ℂ → Matrix (Fin 3) (Fin 3) ℂ) (kA kB : ℤ) {τ : ℂ} (hτ : τ ≠ 0)
    (hA : YA (-1 / τ) = (τ ^ kA) • YA τ)
    (hB : YB (-1 / τ) = (τ ^ kB) • YB τ)
    (hBne : YB τ ≠ 0) :
    (YA (-1 / τ) + YB (-1 / τ) = (τ ^ kA) • (YA τ + YB τ)) ↔ τ ^ (kB - kA) = 1 := by
  rw [hA, hB, smul_add, add_right_inj]
  have hsmul_iff : ∀ c : ℂ, c • YB τ = (0 : Matrix (Fin 3) (Fin 3) ℂ) ↔ c = 0 := by
    intro c
    constructor
    · intro h
      by_contra hc
      apply hBne
      ext i j
      have hij := congrFun (congrFun h i) j
      simp only [Matrix.smul_apply, smul_eq_mul, Matrix.zero_apply] at hij
      exact (mul_eq_zero.1 hij).resolve_left hc
    · intro hc
      subst hc
      simp
  have hsub : (τ ^ kB) • YB τ = (τ ^ kA) • YB τ ↔ τ ^ kB = τ ^ kA := by
    rw [← sub_eq_zero, ← sub_smul, hsmul_iff, sub_eq_zero]
  rw [hsub]
  have hpow : τ ^ kB = τ ^ (kB - kA) * τ ^ kA := by
    rw [← zpow_add₀ hτ]
    congr 1
    ring
  have hneA : τ ^ kA ≠ 0 := zpow_ne_zero kA hτ
  rw [hpow]
  constructor
  · intro h
    have hmul : (τ ^ (kB - kA) - 1) * τ ^ kA = 0 := by linear_combination h
    have hzero := (mul_eq_zero.1 hmul).resolve_right hneA
    linear_combination hzero
  · intro h
    rw [h, one_mul]

/-- Obstruction showing `τ ^ (-2) ≠ 1` everywhere on the upper half-plane `Im τ > 0`, which
    forbids scalar-weight `S`-covariance of a direct sum of `k = 0` and `k = -2` operators at equal
    field weights (mixing them requires distinct field weights or a compensating weight-`+2`
    modular factor). -/
theorem weight_neg2_zero_mixing_impossible_on_uhp {τ : ℂ} (hτ : 0 < τ.im) :
    τ ≠ 0 ∧
      (τ ^ (-2 : ℤ) = 1 ↔ τ = 1 ∨ τ = -1) ∧
      τ ^ (-2 : ℤ) ≠ 1 := by
  have hτne : τ ≠ 0 := by
    intro h
    rw [h] at hτ
    simp at hτ
  have hiff : τ ^ (-2 : ℤ) = 1 ↔ τ = 1 ∨ τ = -1 := by
    have hinv : τ ^ (-2 : ℤ) = (τ ^ 2)⁻¹ := by
      rw [zpow_neg, zpow_two]
      ring
    rw [hinv, inv_eq_one]
    constructor
    · intro h
      have hfac : (τ - 1) * (τ + 1) = 0 := by linear_combination h
      rcases mul_eq_zero.1 hfac with h1 | h2
      · exact Or.inl (by linear_combination h1)
      · exact Or.inr (by linear_combination h2)
    · rintro (rfl | rfl) <;> norm_num
  have hne : τ ^ (-2 : ℤ) ≠ 1 := by
    intro h
    rcases hiff.1 h with rfl | rfl <;> simp at hτ
  exact ⟨hτne, hiff, hne⟩

/-- Headline Theorem 3: Exact algebraic `D₄` theta relations for `E₄`, `E₆`, and `Δ`, unique
    integer `SL(2, ℤ)` modular weight `k_W = -3` forced by `K(τ) = -3 ln(2 Im τ)`, universal
    real-cubic CP-boundary intersection vs irreducible quadratic complex interior root lock on all
    four minimal polynomials `(1 + 4 u², 1 + 3 u + 3 u², 1 + 6 u + 10 u², 3 + 9 u + 8 u²)`, and
    canonical `Spin(10)` `120_H` antisymmetric Clebsch algebra plus the upper-half-plane
    scalar-weight `SL(2, ℤ)` covariance obstruction for summing `k = 0` and `k = -2` operators at
    equal field weights (mixing requires distinct field weights or a compensating weight-`+2`
    modular factor). -/
theorem thm_codm_d4_theta_identities_cubic_cp_nogo_and_120h_spin10_clebsch_algebra :
    ((∀ T Ts : ℂ, e4Alg T Ts ^ 3 - e6Alg T Ts ^ 2 = 27 * Ts ^ 2 * (T ^ 2 - Ts ^ 2) ^ 2) ∧
      (∀ T Ts : ℂ, discAlg T Ts = Ts ^ 2 * (T ^ 2 - Ts ^ 2) ^ 2 / 64) ∧
      (∀ T : ℂ, e6Alg T (T / 3) = 0) ∧
      (∀ T Ts : ℂ, Ts ^ 2 = -(T ^ 2 / 3) → e4Alg T Ts = 0) ∧
      (∀ T Ts : ℂ, T ≠ 0 → 1 + 3 * (Ts / T) ^ 2 ≠ 0 →
        e6Alg T Ts ^ 2 / e4Alg T Ts ^ 3 =
          (1 - 9 * (Ts / T) ^ 2) ^ 2 / (1 + 3 * (Ts / T) ^ 2) ^ 3 ∧
        1 - e6Alg T Ts ^ 2 / e4Alg T Ts ^ 3 =
          27 * (Ts / T) ^ 2 * (1 - (Ts / T) ^ 2) ^ 2 / (1 + 3 * (Ts / T) ^ 2) ^ 3)) ∧
    ((∀ a b c d : ℤ, a * d - b * c = 1 → ∀ τ : ℂ, 0 < τ.im →
        ((((a : ℂ) * τ + (b : ℂ)) / ((c : ℂ) * τ + (d : ℂ))).im =
          τ.im / ‖(c : ℂ) * τ + (d : ℂ)‖ ^ 2) ∧
        (∀ W_old W_new : ℂ, W_old ≠ 0 → W_new ≠ 0 →
          ((-3 * Real.log (2 * (((a : ℂ) * τ + (b : ℂ)) / ((c : ℂ) * τ + (d : ℂ))).im) +
              Real.log (‖W_new‖ ^ 2) =
            -3 * Real.log (2 * τ.im) + Real.log (‖W_old‖ ^ 2)) ↔
          ‖W_new‖ = ‖(c : ℂ) * τ + (d : ℂ)‖ ^ (-3 : ℤ) * ‖W_old‖))) ∧
      (∀ k : ℤ, (∀ τ : ℂ, 0 < τ.im → ‖τ‖ ^ k = ‖τ‖ ^ (-3 : ℤ)) → k = -3)) ∧
    ((∀ a b c d : ℝ, d ≠ 0 → ∃ u₀ : ℝ, a + b * u₀ + c * u₀ ^ 2 + d * u₀ ^ 3 = 0) ∧
      (∀ a b c : ℝ, 0 < c → b ^ 2 < 4 * a * c →
        (∀ u : ℝ, 0 < a + b * u + c * u ^ 2) ∧
        ((a : ℂ) + (b : ℂ) * quadInteriorRoot a b c 1 +
            (c : ℂ) * (quadInteriorRoot a b c 1) ^ 2 = 0) ∧
        ((a : ℂ) + (b : ℂ) * quadInteriorRoot a b c (-1) +
            (c : ℂ) * (quadInteriorRoot a b c (-1)) ^ 2 = 0) ∧
        0 < (quadInteriorRoot a b c 1).im ∧
        (quadInteriorRoot a b c (-1)).im < 0) ∧
      ((∀ u : ℝ, 0 < (1 : ℝ) + 0 * u + 4 * u ^ 2) ∧ (quadInteriorRoot 1 0 4 1).im > 0) ∧
      ((∀ u : ℝ, 0 < (1 : ℝ) + 3 * u + 3 * u ^ 2) ∧ (quadInteriorRoot 1 3 3 1).im > 0) ∧
      ((∀ u : ℝ, 0 < (1 : ℝ) + 6 * u + 10 * u ^ 2) ∧ (quadInteriorRoot 1 6 10 1).im > 0) ∧
      ((∀ u : ℝ, 0 < (3 : ℝ) + 9 * u + 8 * u ^ 2) ∧ (quadInteriorRoot 3 9 8 1).im > 0)) ∧
    ((∀ Y : Matrix (Fin 3) (Fin 3) ℂ, Yᵀ = -Y → Matrix.trace Y = 0 ∧ Matrix.det Y = 0) ∧
      Matrix.trace psBLGen = 0 ∧
      Matrix.trace psSingletGen = 4 ∧
      Matrix.trace (psSingletGenᵀ * psBLGen) = 0 ∧
      psSingletGen 3 3 / psSingletGen 0 0 = 1 ∧
      psBLGen 3 3 / psBLGen 0 0 = -3 ∧
      (∀ i : Fin 3, psBLGen ⟨i.val, by omega⟩ ⟨i.val, by omega⟩ = (1 / 3 : ℚ)) ∧
      (∀ YA YB : ℂ → Matrix (Fin 3) (Fin 3) ℂ, ∀ kA kB : ℤ, ∀ τ : ℂ, τ ≠ 0 →
        YA (-1 / τ) = (τ ^ kA) • YA τ →
        YB (-1 / τ) = (τ ^ kB) • YB τ →
        YB τ ≠ 0 →
        ((YA (-1 / τ) + YB (-1 / τ) = (τ ^ kA) • (YA τ + YB τ)) ↔ τ ^ (kB - kA) = 1)) ∧
      (∀ YA YB : ℂ → Matrix (Fin 3) (Fin 3) ℂ, ∀ τ : ℂ, 0 < τ.im →
        YA (-1 / τ) = (τ ^ (0 : ℤ)) • YA τ →
        YB (-1 / τ) = (τ ^ (-2 : ℤ)) • YB τ →
        YB τ ≠ 0 →
        YA (-1 / τ) + YB (-1 / τ) ≠ (τ ^ (0 : ℤ)) • (YA τ + YB τ))) := by
  refine ⟨d4_theta_algebraic_identities, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_⟩
    · intro a b c d hdet τ hτ
      obtain ⟨_, him, hiff, _⟩ := sl2z_kahler_weight_neg3_uniqueness hdet hτ
      exact ⟨him, hiff⟩
    · exact (sl2z_kahler_weight_neg3_uniqueness (a := 1) (b := 0) (c := 0) (d := 1)
        (by norm_num) (τ := Complex.I) (by simp)).2.2.2
  · have hq1 := irreducible_quadratic_interior_lock (a := 1) (b := 0) (c := 4) (by norm_num) (by norm_num)
    have hq2 := irreducible_quadratic_interior_lock (a := 1) (b := 3) (c := 3) (by norm_num) (by norm_num)
    have hq3 := irreducible_quadratic_interior_lock (a := 1) (b := 6) (c := 10) (by norm_num) (by norm_num)
    have hq4 := irreducible_quadratic_interior_lock (a := 3) (b := 9) (c := 8) (by norm_num) (by norm_num)
    refine ⟨real_cubic_has_real_root, ?_,
      ⟨hq1.1, hq1.2.2.2.1⟩, ⟨hq2.1, hq2.2.2.2.1⟩, ⟨hq3.1, hq3.2.2.2.1⟩, ⟨hq4.1, hq4.2.2.2.1⟩⟩
    intro a b c hc hdisc
    obtain ⟨h1, h2, h3, h4, h5, _⟩ := irreducible_quadratic_interior_lock hc hdisc
    exact ⟨h1, h2, h3, h4, h5⟩
  · obtain ⟨hbl, hsing, horth, hr1, hr2, hcol⟩ := pati_salam_120h_clebsch_algebra
    refine ⟨antisymmetric_3x3_trace_and_det_zero, hbl, hsing, horth, hr1, hr2, hcol,
      fun YA YB kA kB τ hτ hA hB hBne => equal_weight_sl2z_covariance_iff YA YB kA kB hτ hA hB hBne,
      ?_⟩
    intro YA YB τ hτ hA hB hBne hcov
    obtain ⟨hτne, _, hne⟩ := weight_neg2_zero_mixing_impossible_on_uhp hτ
    have hpow := (equal_weight_sl2z_covariance_iff YA YB 0 (-2) hτne hA hB hBne).1 hcov
    exact hne (by simpa using hpow)

end Curved5DOrbifoldD4HorosphereOSAndD4ThetaModuli
end Vibe

end
end
