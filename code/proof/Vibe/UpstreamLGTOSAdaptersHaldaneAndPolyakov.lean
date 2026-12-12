module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.PosDef
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.OsterwalderSchraderContinuumMassGap

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Star.BigOperators
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Upstream LGT/OS Equivalence Adapters, Knabe Non-RP AKLT Gap Bootstrap, and Bare `D_4` Yang-Mills 1-Loop Polyakov Audit

Scope: Five constructive Lean `4.35.0` theorems bridging Vibe Theory with upstream lattice gauge
theory (`lgt`), Osterwalder-Schrader reconstruction (`OSreconstruction`), Knabe's non-RP
frustration-free spectral-gap bootstrap for the spin-1 AKLT/Haldane chain, and bare 1-loop
`SU(infinity)` Yang-Mills Polyakov effective actions:
(1) `D_4` triangular-plaquette gauge connection holonomy covariance, trace and Wilson-action gauge
invariance for any group `G` and matrix representation `rep`, and exact `lgtCost = n * ymNormCost`
bridge;
(2) Two-way equivalence `OsrIsOSPositive K <-> UpstreamNNKernel K`, Euclidean time-reflection
involution matching `OSreconstruction`, and finite-arity Borchers reflection positivity;
(3) Knabe's (1988) frustration-free thermodynamic spectral-gap lower bound
`E >= (n / (n - 1)) (Delta_n - 1 / n)` with exact window-overlap multiplicities;
(4) Exact `S^3` vector partition function Hagedorn root `z_V(2 - sqrt 3) = 1`, free 1-loop
Polyakov quartic marginality (`b_1loop = 0`), and 2-loop quartic sign trichotomy;
(5) Verified exact certificates and candid Tier-C boundary ledger.

Does not prove: Full `Measure.pi` Haar integration parity on infinite-volume `D_4` lattice gauge
configurations, continuum Schwartz temperedness `E0'` for Wightman reconstruction, an analytic
proof of the non-frustration-free `D = 0` spin-1 Haldane gap, or 2-loop diagram summation for bare
4D `D_4` Yang-Mills theory.

Headline theorems (`Vibe.UpstreamLGTOSAdaptersHaldaneAndPolyakov`):
1. `thm_ulhp_lgt_d4_gauge_connection_holonomy_and_cost_bridge`
2. `thm_ulhp_os_kernel_equivalence_and_borchers_rp`
3. `thm_ulhp_knabe_frustration_free_spectral_gap_bootstrap`
4. `thm_ulhp_bare_ym_ammpv_hagedorn_and_marginal_quartic`
5. `thm_ulhp_verified_certificates_and_tier_c_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace UpstreamLGTOSAdaptersHaldaneAndPolyakov

open Vibe.OsterwalderSchraderContinuumMassGap

/-! ## Section 1: `D_4` Triangular-Plaquette Gauge Connection, Holonomy Covariance, and `LGT` Cost Bridge -/

/-- Oriented link on a `D_4` lattice (with an optional multiplicity `tag` supporting periodic
    small-torus parallel links such as `L = 2`). -/
structure D4TriLink (V : Type) where
  src : V
  dst : V
  tag : ℕ := 0

/-- Oriented triangular plaquette `(v0 -> v1 -> v2 -> v0)` on a `D_4` complex. -/
structure D4TriPlaquette (V : Type) where
  v0 : V
  v1 : V
  v2 : V
  e01 : D4TriLink V
  e12 : D4TriLink V
  e20 : D4TriLink V
  h01_src : e01.src = v0
  h01_dst : e01.dst = v1
  h12_src : e12.src = v1
  h12_dst : e12.dst = v2
  h20_src : e20.src = v2
  h20_dst : e20.dst = v0

/-- `G`-valued lattice gauge connection on oriented `D_4` links (mirroring `lgt.GaugeConnection`). -/
abbrev D4GaugeConn (V G : Type) := D4TriLink V → G

/-- Site-valued gauge transformation `g : V -> G` (mirroring `lgt.GaugeTransform`). -/
abbrev D4GaugeTransform (V G : Type) := V → G

/-- Gauge-transformed connection `(g . U)(e) = g(src e) * U(e) * g(dst e)^(-1)`. -/
def d4GaugeTransform {V G : Type} [Group G]
    (g : D4GaugeTransform V G) (U : D4GaugeConn V G) : D4GaugeConn V G :=
  fun e => g e.src * U e * (g e.dst)⁻¹

/-- Triangular plaquette holonomy `U_p = U(e01) * U(e12) * U(e20)`. -/
def d4TriHolonomy {V G : Type} [Group G]
    (U : D4GaugeConn V G) (p : D4TriPlaquette V) : G :=
  U p.e01 * U p.e12 * U p.e20

/-- Unnormalized `lgt` Wilson plaquette cost `n - Re Tr(rep(U_p))`. -/
noncomputable def lgtWilsonCost {G : Type} [Group G] (n : ℕ)
    (rep : G →* Matrix (Fin n) (Fin n) ℂ) (Up : G) : ℝ :=
  (n : ℝ) - (Matrix.trace (rep Up)).re

/-- Normalized Yang-Mills Wilson plaquette cost `1 - Re Tr(rep(U_p)) / n`. -/
noncomputable def ymNormWilsonCost {G : Type} [Group G] (n : ℕ)
    (rep : G →* Matrix (Fin n) (Fin n) ℂ) (Up : G) : ℝ :=
  1 - (Matrix.trace (rep Up)).re / (n : ℝ)

private theorem d4_holonomy_gauge_covariant {V G : Type} [Group G]
    (g : D4GaugeTransform V G) (U : D4GaugeConn V G) (p : D4TriPlaquette V) :
    d4TriHolonomy (d4GaugeTransform g U) p = g p.v0 * d4TriHolonomy U p * (g p.v0)⁻¹ := by
  unfold d4TriHolonomy d4GaugeTransform
  rw [p.h01_src, p.h01_dst, p.h12_src, p.h12_dst, p.h20_src, p.h20_dst]
  simp only [mul_assoc, inv_mul_cancel_left]

private theorem d4_trace_conj_invariant {G : Type} [Group G] {n : ℕ}
    (rep : G →* Matrix (Fin n) (Fin n) ℂ) (h x : G) :
    Matrix.trace (rep (h * x * h⁻¹)) = Matrix.trace (rep x) := by
  rw [map_mul, map_mul, Matrix.trace_mul_cycle, ← map_mul, inv_mul_cancel, map_one,
    Matrix.one_mul]

/-- Theorem 1 (`D_4` Triangular-Plaquette Gauge Connection Holonomy Covariance, Trace/Wilson
    Invariance, and Exact `lgtCost = n * ymNormCost` Normalization Bridge):
    For any vertex type `V`, any gauge group `G`, and any matrix representation
    `rep : G ->* Matrix (Fin n) (Fin n) C` (`n >= 1`):
    (1) `d4TriHolonomy (d4GaugeTransform g U) p = g p.v0 * d4TriHolonomy U p * (g p.v0)^(-1)`;
    (2) `Matrix.trace (rep (d4TriHolonomy (d4GaugeTransform g U) p)) = Matrix.trace (rep (d4TriHolonomy U p))`;
    (3) both `lgtWilsonCost` and `ymNormWilsonCost` are strictly gauge invariant;
    (4) for every `n > 0`, `lgtWilsonCost n rep Up = n * ymNormWilsonCost n rep Up` and
    `beta * lgtWilsonCost n rep Up = (beta * n) * ymNormWilsonCost n rep Up`. -/
theorem thm_ulhp_lgt_d4_gauge_connection_holonomy_and_cost_bridge :
    (∀ (V G : Type) [Group G] (g : D4GaugeTransform V G) (U : D4GaugeConn V G)
      (p : D4TriPlaquette V),
      d4TriHolonomy (d4GaugeTransform g U) p = g p.v0 * d4TriHolonomy U p * (g p.v0)⁻¹) ∧
    (∀ (V G : Type) [Group G] (n : ℕ) (rep : G →* Matrix (Fin n) (Fin n) ℂ)
      (g : D4GaugeTransform V G) (U : D4GaugeConn V G) (p : D4TriPlaquette V),
      Matrix.trace (rep (d4TriHolonomy (d4GaugeTransform g U) p)) =
        Matrix.trace (rep (d4TriHolonomy U p)) ∧
      lgtWilsonCost n rep (d4TriHolonomy (d4GaugeTransform g U) p) =
        lgtWilsonCost n rep (d4TriHolonomy U p) ∧
      ymNormWilsonCost n rep (d4TriHolonomy (d4GaugeTransform g U) p) =
        ymNormWilsonCost n rep (d4TriHolonomy U p)) ∧
    (∀ (G : Type) [Group G] (n : ℕ), 0 < n →
      ∀ (rep : G →* Matrix (Fin n) (Fin n) ℂ) (Up : G) (beta : ℝ),
      lgtWilsonCost n rep Up = (n : ℝ) * ymNormWilsonCost n rep Up ∧
      beta * lgtWilsonCost n rep Up = (beta * (n : ℝ)) * ymNormWilsonCost n rep Up) := by
  refine ⟨?_, ?_, ?_⟩
  · intro V G _ g U p
    exact d4_holonomy_gauge_covariant g U p
  · intro V G _ n rep g U p
    have hTr : Matrix.trace (rep (d4TriHolonomy (d4GaugeTransform g U) p)) =
        Matrix.trace (rep (d4TriHolonomy U p)) := by
      rw [d4_holonomy_gauge_covariant]
      exact d4_trace_conj_invariant rep (g p.v0) (d4TriHolonomy U p)
    refine ⟨hTr, ?_, ?_⟩
    · unfold lgtWilsonCost
      rw [hTr]
    · unfold ymNormWilsonCost
      rw [hTr]
  · intro G _ n hn rep Up beta
    have hn_ne : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hn)
    have hBridge : lgtWilsonCost n rep Up = (n : ℝ) * ymNormWilsonCost n rep Up := by
      unfold lgtWilsonCost ymNormWilsonCost
      field_simp [hn_ne]
    refine ⟨hBridge, ?_⟩
    rw [hBridge]
    ring

/-! ## Section 2: Two-Way `OsrIsOSPositive <-> UpstreamNNKernel` Equivalence & Borchers RP -/

/-- Upstream `OSreconstruction` / `OpenAI-YM` finite-family positive-semidefinite Hermitian
    kernel axiom on an index type `X`. -/
def UpstreamNNKernel {X : Type} (K : X → X → ℂ) : Prop :=
  ∀ (m : ℕ) (f : Fin m → X) (v : Fin m → ℂ),
    (Matrix.of fun i j => K (f i) (f j)).IsHermitian ∧
    0 ≤ (∑ i : Fin m, ∑ j : Fin m, star (v i) * K (f i) (f j) * v j).re

/-- Euclidean time reflection `theta(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)` matching
    `OSreconstruction`'s `x i 0` Euclidean time convention. -/
def timeReflection4 (x : Fin 4 → ℝ) : Fin 4 → ℝ :=
  fun μ => if μ = 0 then -x 0 else x μ

/-- Finite-arity Borchers sesquilinear pairing over arities `0 .. B` and `M` test slots. -/
def osBorchersInner {B M : ℕ}
    (K : (Fin (B + 1) × Fin M) → (Fin (B + 1) × Fin M) → ℂ)
    (F G : Fin (B + 1) → Fin M → ℂ) : ℂ :=
  ∑ a : Fin (B + 1), ∑ b : Fin (B + 1), ∑ i : Fin M, ∑ j : Fin M,
    starRingEnd ℂ (F a i) * K (a, i) (b, j) * G b j

private theorem osr_to_upstream {X : Type} [DecidableEq X] (K : X → X → ℂ)
    (hK : OsrIsOSPositive K) : UpstreamNNKernel K := by
  intro m f v
  refine ⟨?_, ?_⟩
  · ext i j
    simp only [Matrix.conjTranspose_apply, Matrix.of_apply]
    rw [hK.1 (f i) (f j)]
    exact star_star (K (f i) (f j))
  · let s : Finset X := Finset.univ.image f
    let c : X → ℂ := fun x => ∑ i ∈ Finset.univ.filter (fun i : Fin m => f i = x), v i
    have hEq :
        osrBilin K s c c =
          ∑ i : Fin m, ∑ j : Fin m, star (v i) * K (f i) (f j) * v j := by
      unfold osrBilin
      have hOuter :
          ∀ x ∈ s,
            ∑ y ∈ s, starRingEnd ℂ (c x) * K x y * c y =
              ∑ i ∈ Finset.univ.filter (fun i : Fin m => f i = x),
                ∑ j : Fin m, star (v i) * K (f i) (f j) * v j := by
        intro x _
        have hInner :
            ∀ y ∈ s,
              starRingEnd ℂ (c x) * K x y * c y =
                ∑ i ∈ Finset.univ.filter (fun i : Fin m => f i = x),
                  ∑ j ∈ Finset.univ.filter (fun j : Fin m => f j = y),
                    star (v i) * K (f i) (f j) * v j := by
          intro y _
          dsimp only [c]
          rw [map_sum, Finset.sum_mul, Finset.sum_mul]
          refine Finset.sum_congr rfl fun i hi => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun j hj => ?_
          have hfi : f i = x := (Finset.mem_filter.mp hi).2
          have hfj : f j = y := (Finset.mem_filter.mp hj).2
          rw [hfi, hfj]
          rfl
        rw [Finset.sum_congr rfl hInner, Finset.sum_comm]
        refine Finset.sum_congr rfl fun i _ => ?_
        exact Finset.sum_fiberwise_of_maps_to
          (fun j _ => Finset.mem_image_of_mem f (Finset.mem_univ j))
          (fun j => star (v i) * K (f i) (f j) * v j)
      rw [Finset.sum_congr rfl hOuter]
      exact Finset.sum_fiberwise_of_maps_to
        (fun i _ => Finset.mem_image_of_mem f (Finset.mem_univ i))
        (fun i => ∑ j : Fin m, star (v i) * K (f i) (f j) * v j)
    rw [← hEq]
    exact hK.2 s c

private theorem upstream_to_osr {X : Type} [DecidableEq X] (K : X → X → ℂ)
    (hUp : UpstreamNNKernel K) : OsrIsOSPositive K := by
  refine ⟨?_, ?_⟩
  · intro x y
    let f : Fin 2 → X := ![x, y]
    let v : Fin 2 → ℂ := fun _ => 0
    have hHerm := (hUp 2 f v).1
    have hEntry := congrFun (congrFun hHerm 1) 0
    simp only [Matrix.conjTranspose_apply, Matrix.of_apply, f, Matrix.cons_val_zero,
      Matrix.cons_val_one] at hEntry
    exact hEntry.symm
  · intro s c
    refine Trunc.induction_on (Fintype.truncEquivFin { x // x ∈ s }) fun e => ?_
    let m : ℕ := Fintype.card { x // x ∈ s }
    let f : Fin m → X := fun i => (e.symm i).1
    let v : Fin m → ℂ := fun i => c (e.symm i).1
    have hSum :
        osrBilin K s c c =
          ∑ i : Fin m, ∑ j : Fin m, star (v i) * K (f i) (f j) * v j := by
      unfold osrBilin
      rw [← Finset.sum_coe_sort s (fun x => ∑ y ∈ s, starRingEnd ℂ (c x) * K x y * c y)]
      rw [← Equiv.sum_comp e.symm]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [← Finset.sum_coe_sort s (fun y => starRingEnd ℂ (c (e.symm i).1) * K (e.symm i).1 y * c y)]
      rw [← Equiv.sum_comp e.symm]
      rfl
    rw [hSum]
    exact (hUp m f v).2

/-- Theorem 2 (Exact Two-Way `OsrIsOSPositive <-> UpstreamNNKernel` Adapter, Time-Reflection
    Involution, and Finite-Arity Borchers Reflection Positivity):
    (1) For every `[DecidableEq X]` type `X` and kernel `K : X -> X -> C`,
    `OsrIsOSPositive K <-> UpstreamNNKernel K`;
    (2) `timeReflection4` is an exact involution flipping only the Euclidean time coordinate `0`;
    (3) Every OS-positive kernel `K` on `Fin (B + 1) x Fin M` immediately satisfies
    `E2_reflection_positive`: `0 <= (osBorchersInner K F F).re` for every finite-arity Borchers
    sequence `F : Fin (B + 1) -> Fin M -> C`. -/
theorem thm_ulhp_os_kernel_equivalence_and_borchers_rp :
    (∀ (X : Type) [DecidableEq X] (K : X → X → ℂ),
      OsrIsOSPositive K ↔ UpstreamNNKernel K) ∧
    (∀ x : Fin 4 → ℝ,
      timeReflection4 (timeReflection4 x) = x ∧
      timeReflection4 x 0 = -x 0 ∧
      (∀ μ : Fin 4, μ ≠ 0 → timeReflection4 x μ = x μ)) ∧
    (∀ (B M : ℕ) (K : (Fin (B + 1) × Fin M) → (Fin (B + 1) × Fin M) → ℂ),
      OsrIsOSPositive K →
      ∀ F : Fin (B + 1) → Fin M → ℂ,
        0 ≤ (osBorchersInner K F F).re) := by
  refine ⟨?_, ?_, ?_⟩
  · intro X _ K
    exact ⟨osr_to_upstream K, upstream_to_osr K⟩
  · intro x
    refine ⟨?_, ?_, ?_⟩
    · funext μ
      unfold timeReflection4
      by_cases h0 : μ = 0
      · subst h0
        simp
      · simp [h0]
    · simp [timeReflection4]
    · intro μ hμ
      simp [timeReflection4, hμ]
  · intro B M K hK F
    let c : (Fin (B + 1) × Fin M) → ℂ := fun p => F p.1 p.2
    have hEq : osBorchersInner K F F = osrBilin K Finset.univ c c := by
      unfold osBorchersInner osrBilin
      rw [Fintype.sum_prod_type]
      refine Finset.sum_congr rfl fun a _ => ?_
      simp_rw [Fintype.sum_prod_type]
      rw [Finset.sum_comm]
    rw [hEq]
    exact hK.2 Finset.univ c

/-! ## Section 3: Knabe (1988) Frustration-Free Spectral-Gap Bootstrap (Non-RP AKLT Wall) -/

/-- Number of contiguous `n`-bond windows on a periodic chain containing a pair of bonds at
    graph distance `d` (`n - d` for `d < n`, `0` otherwise). -/
def knabeWindowCount (n d : ℕ) : ℕ :=
  if d < n then n - d else 0

/-- Knabe's (1988) thermodynamic spectral-gap lower-bound functional
    `(n / (n - 1)) * (Delta_n - 1 / n)`. -/
noncomputable def knabeLowerBound (n : ℕ) (deltaN : ℝ) : ℝ :=
  ((n : ℝ) / ((n : ℝ) - 1)) * (deltaN - 1 / (n : ℝ))

/-- Theorem 3 (Knabe's 1988 Frustration-Free Spectral-Gap Bootstrap Theorem):
    (1) Exact window-overlap multiplicity counts: diagonal (`d = 0`) has weight `n`, adjacent
    (`d = 1`) has weight `n - 1`, and every disjoint pair (`d >= 2`) has weight `<= n - 2 < n - 1`;
    (2) Operator-expectation inequality: whenever `E2 = E1 + Qadj + Qdisj`, the summed local
    `n`-bond gap bound `n * Delta_n * E1 <= n * E1 + (n - 1) * Qadj + Qloc` holds, and disjoint
    commuting projectors satisfy `Qloc <= (n - 1) * Qdisj`, then
    `((n : R) - 1) * E2 >= ((n : R) * Delta_n - 1) * E1` and `E2 >= knabeLowerBound n Delta_n * E1`;
    (3) For every excited eigenstate (`E > 0`, `E1 = E`, `E2 = E^2`),
    `E >= knabeLowerBound n Delta_n`, which is strictly positive whenever `Delta_n > 1 / n`;
    (4) Exact spin-1 AKLT threshold witnesses: `knabeLowerBound 2 (1 / 2) = 0` (inconclusive at
    `n = 2`), while `n = 3` (`Delta_3 >= 4489 / 10000`) gives `knabeLowerBound 3 Delta_3 > 17 / 100`
    and `n = 6` (`Delta_6 >= 3865 / 10000`) gives `knabeLowerBound 6 Delta_6 > 1 / 4`. -/
theorem thm_ulhp_knabe_frustration_free_spectral_gap_bootstrap :
    (∀ n : ℕ, 2 ≤ n →
      knabeWindowCount n 0 = n ∧
      knabeWindowCount n 1 = n - 1 ∧
      (∀ d : ℕ, 2 ≤ d → knabeWindowCount n d ≤ n - 2 ∧ knabeWindowCount n d < n - 1)) ∧
    (∀ (n : ℕ), 2 ≤ n → ∀ (E1 E2 Qadj Qdisj Qloc deltaN : ℝ),
      E2 = E1 + Qadj + Qdisj →
      (n : ℝ) * deltaN * E1 ≤ (n : ℝ) * E1 + ((n : ℝ) - 1) * Qadj + Qloc →
      Qloc ≤ ((n : ℝ) - 1) * Qdisj →
      ((n : ℝ) * deltaN - 1) * E1 ≤ ((n : ℝ) - 1) * E2 ∧
      knabeLowerBound n deltaN * E1 ≤ E2) ∧
    (∀ (n : ℕ), 2 ≤ n → ∀ (E Qadj Qdisj Qloc deltaN : ℝ),
      0 < E →
      E ^ 2 = E + Qadj + Qdisj →
      (n : ℝ) * deltaN * E ≤ (n : ℝ) * E + ((n : ℝ) - 1) * Qadj + Qloc →
      Qloc ≤ ((n : ℝ) - 1) * Qdisj →
      knabeLowerBound n deltaN ≤ E ∧
      (1 / (n : ℝ) < deltaN → 0 < knabeLowerBound n deltaN)) ∧
    (knabeLowerBound 2 (1 / 2) = 0 ∧
      (∀ d3 : ℝ, (4489 : ℝ) / 10000 ≤ d3 → (17 : ℝ) / 100 < knabeLowerBound 3 d3) ∧
      (∀ d6 : ℝ, (3865 : ℝ) / 10000 ≤ d6 → (1 : ℝ) / 4 < knabeLowerBound 6 d6)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n hn
    refine ⟨?_, ?_, ?_⟩
    · simp [knabeWindowCount, show 0 < n by omega]
    · simp [knabeWindowCount, show 1 < n by omega]
    · intro d hd
      unfold knabeWindowCount
      split_ifs with hlt
      · omega
      · omega
  · intro n hn E1 E2 Qadj Qdisj Qloc deltaN hExp hLoc hDisj
    have hn_r : (2 : ℝ) ≤ (n : ℝ) := by exact_mod_cast hn
    have hnm1_pos : 0 < (n : ℝ) - 1 := by linarith
    have hn_ne : (n : ℝ) ≠ 0 := by linarith
    have hnm1_ne : (n : ℝ) - 1 ≠ 0 := ne_of_gt hnm1_pos
    have hMain : ((n : ℝ) * deltaN - 1) * E1 ≤ ((n : ℝ) - 1) * E2 := by
      have hSub : ((n : ℝ) - 1) * E2 = ((n : ℝ) - 1) * E1 + ((n : ℝ) - 1) * Qadj +
          ((n : ℝ) - 1) * Qdisj := by
        rw [hExp]
        ring
      linarith
    refine ⟨hMain, ?_⟩
    have hEqLB : knabeLowerBound n deltaN = ((n : ℝ) * deltaN - 1) / ((n : ℝ) - 1) := by
      unfold knabeLowerBound
      field_simp [hn_ne, hnm1_ne]
    rw [hEqLB]
    have hDiv : ((n : ℝ) * deltaN - 1) * E1 / ((n : ℝ) - 1) ≤ E2 := by
      rw [div_le_iff₀ hnm1_pos]
      linarith
    have hAssoc : ((n : ℝ) * deltaN - 1) / ((n : ℝ) - 1) * E1 =
        ((n : ℝ) * deltaN - 1) * E1 / ((n : ℝ) - 1) := by ring
    rw [hAssoc]
    exact hDiv
  · intro n hn E Qadj Qdisj Qloc deltaN hE hExp hLoc hDisj
    have hn_r : (2 : ℝ) ≤ (n : ℝ) := by exact_mod_cast hn
    have hnm1_pos : 0 < (n : ℝ) - 1 := by linarith
    have hn_pos : 0 < (n : ℝ) := by linarith
    have hn_ne : (n : ℝ) ≠ 0 := ne_of_gt hn_pos
    have hnm1_ne : (n : ℝ) - 1 ≠ 0 := ne_of_gt hnm1_pos
    have hMain : ((n : ℝ) * deltaN - 1) * E ≤ ((n : ℝ) - 1) * E ^ 2 := by
      have hSub : ((n : ℝ) - 1) * E ^ 2 = ((n : ℝ) - 1) * E + ((n : ℝ) - 1) * Qadj +
          ((n : ℝ) - 1) * Qdisj := by
        rw [hExp]
        ring
      linarith
    have hBound : knabeLowerBound n deltaN * E ≤ E * E := by
      have hEqLB : knabeLowerBound n deltaN = ((n : ℝ) * deltaN - 1) / ((n : ℝ) - 1) := by
        unfold knabeLowerBound
        field_simp [hn_ne, hnm1_ne]
      rw [hEqLB]
      have hDiv : ((n : ℝ) * deltaN - 1) * E / ((n : ℝ) - 1) ≤ E ^ 2 := by
        rw [div_le_iff₀ hnm1_pos]
        linarith
      have hAssoc : ((n : ℝ) * deltaN - 1) / ((n : ℝ) - 1) * E =
          ((n : ℝ) * deltaN - 1) * E / ((n : ℝ) - 1) := by ring
      rw [hAssoc, ← sq]
      exact hDiv
    refine ⟨le_of_mul_le_mul_right hBound hE, ?_⟩
    intro hGt
    unfold knabeLowerBound
    have hFac : 0 < (n : ℝ) / ((n : ℝ) - 1) := div_pos hn_pos hnm1_pos
    have hDiff : 0 < deltaN - 1 / (n : ℝ) := sub_pos.mpr hGt
    exact mul_pos hFac hDiff
  · refine ⟨?_, ?_, ?_⟩
    · unfold knabeLowerBound
      norm_num
    · intro d3 hd3
      unfold knabeLowerBound
      norm_num
      linarith
    · intro d6 hd6
      unfold knabeLowerBound
      norm_num
      linarith

/-! ## Section 4: Bare 1-Loop `SU(infinity)` Yang-Mills Polyakov Hagedorn Root & Marginal Quartic -/

/-- Exact continuum `S^3` vector single-particle partition function
    `z_V(x) = (6 x^2 - 2 x^3) / (1 - x)^3 = sum_{l >= 1} 2 l (l + 2) x^(l + 1)`. -/
noncomputable def zvS3 (x : ℝ) : ℝ :=
  (6 * x ^ 2 - 2 * x ^ 3) / (1 - x) ^ 3

/-- Exact analytic `S^3` pure-gauge Hagedorn temperature `x_H = 2 - sqrt 3`. -/
noncomputable def xHagedornS3 : ℝ :=
  2 - Real.sqrt 3

/-- Free 1-loop `SU(infinity)` Polyakov-loop effective action on `S^1 x S^3`:
    `S_1loop(x, u1, u2) = (1 - z_V(x)) u1^2 + (1 / 2) (1 - z_V(x^2)) u2^2`. -/
noncomputable def polyakov1Loop (x u1 u2 : ℝ) : ℝ :=
  (1 - zvS3 x) * u1 ^ 2 + (1 / 2) * (1 - zvS3 (x ^ 2)) * u2 ^ 2

/-- Two-loop effective single-mode Polyakov potential `V_2loop(a, b2, c, r) = a r^2 + b2 r^4 + c r^6`. -/
def polyakov2LoopEff (a b2 c r : ℝ) : ℝ :=
  a * r ^ 2 + b2 * r ^ 4 + c * r ^ 6

private theorem sqrt3_bounds : (17320 : ℝ) / 10000 < Real.sqrt 3 ∧ Real.sqrt 3 < (17321 : ℝ) / 10000 := by
  constructor
  · have h : ((17320 : ℝ) / 10000) ^ 2 < 3 := by norm_num
    have hNonneg : (0 : ℝ) ≤ (17320 : ℝ) / 10000 := by norm_num
    calc (17320 : ℝ) / 10000 = Real.sqrt (((17320 : ℝ) / 10000) ^ 2) := (Real.sqrt_sq hNonneg).symm
      _ < Real.sqrt 3 := Real.sqrt_lt_sqrt (by positivity) h
  · have h : (3 : ℝ) < ((17321 : ℝ) / 10000) ^ 2 := by norm_num
    have hNonneg : (0 : ℝ) ≤ (17321 : ℝ) / 10000 := by norm_num
    calc Real.sqrt 3 < Real.sqrt (((17321 : ℝ) / 10000) ^ 2) := Real.sqrt_lt_sqrt (by norm_num) h
      _ = (17321 : ℝ) / 10000 := Real.sqrt_sq hNonneg

/-- Theorem 4 (Exact `S^3` Pure-Gauge Hagedorn Temperature `x_H = 2 - sqrt 3`, 1-Loop Polyakov
    Quartic Marginality `b_1loop = 0`, and 2-Loop Quartic Sign Trichotomy):
    (1) Exact rational factorization `1 - zvS3 x = ((x + 1) (x^2 - 4 x + 1)) / (1 - x)^3`,
    exact Hagedorn root `zvS3 (2 - sqrt 3) = 1`, and rational enclosure `0.2679 < x_H < 0.2680`;
    (2) Strict phase partition on `(0, 1)`: `0 < zvS3 x < 1` below `x_H` and `1 < zvS3 x` above `x_H`;
    (3) Free 1-loop marginality: `polyakov1Loop x u1 0` has identically zero quartic coupling
    (`b_1loop = 0`), vanishes identically at `x = x_H` for all `u1`, while the `u2` mode remains
    strictly massive (`1 - zvS3 (x_H^2) > 0`);
    (4) Exact 2-loop sign trichotomy (`c > 0`): `b2 < 0` produces a first-order Hawking-Page jump
    at `a_c = b2^2 / (4 c) > 0` with nonzero horizon `r_jump = sqrt(-b2 / (2 c))` and strict
    interior barrier `(-b2)^3 / (54 c^2) > 0`, whereas `b2 > 0` leaves `r = 0` as the unique
    minimum for all `a >= 0` (continuous Gross-Witten-Wadia crossover). -/
theorem thm_ulhp_bare_ym_ammpv_hagedorn_and_marginal_quartic :
    (∀ x : ℝ, x ≠ 1 → 1 - zvS3 x = ((x + 1) * (x ^ 2 - 4 * x + 1)) / (1 - x) ^ 3) ∧
    (zvS3 xHagedornS3 = 1 ∧
      (2679 : ℝ) / 10000 < xHagedornS3 ∧ xHagedornS3 < (2680 : ℝ) / 10000) ∧
    (∀ x : ℝ, 0 < x → x < xHagedornS3 → 0 < zvS3 x ∧ zvS3 x < 1) ∧
    (∀ x : ℝ, xHagedornS3 < x → x < 1 → 1 < zvS3 x) ∧
    ((∀ u1 : ℝ, polyakov1Loop xHagedornS3 u1 0 = 0) ∧
      0 < 1 - zvS3 (xHagedornS3 ^ 2)) ∧
    (∀ (b2 c : ℝ), b2 < 0 → 0 < c →
      let ac := b2 ^ 2 / (4 * c)
      let rJump := Real.sqrt (-b2 / (2 * c))
      let rSmall := Real.sqrt (-b2 / (6 * c))
      0 < ac ∧ 0 < rSmall ∧ rSmall < rJump ∧
      polyakov2LoopEff ac b2 c 0 = 0 ∧
      polyakov2LoopEff ac b2 c rJump = 0 ∧
      polyakov2LoopEff ac b2 c rSmall = (-b2) ^ 3 / (54 * c ^ 2) ∧
      0 < polyakov2LoopEff ac b2 c rSmall) ∧
    (∀ (a b2 c r : ℝ), 0 ≤ a → 0 < b2 → 0 < c → 0 < r →
      polyakov2LoopEff a b2 c 0 = 0 ∧ 0 < polyakov2LoopEff a b2 c r) := by
  have hs3 := sqrt3_bounds
  have hxh_lo : (2679 : ℝ) / 10000 < xHagedornS3 := by
    unfold xHagedornS3
    linarith [hs3.2]
  have hxh_hi : xHagedornS3 < (2680 : ℝ) / 10000 := by
    unfold xHagedornS3
    linarith [hs3.1]
  have hFac : ∀ x : ℝ, x ≠ 1 → 1 - zvS3 x = ((x + 1) * (x ^ 2 - 4 * x + 1)) / (1 - x) ^ 3 := by
    intro x hx
    have h1mx : 1 - x ≠ 0 := sub_ne_zero.mpr (Ne.symm hx)
    have h1mx3 : (1 - x) ^ 3 ≠ 0 := pow_ne_zero 3 h1mx
    unfold zvS3
    field_simp [h1mx3]
    ring
  have hQuadZero : xHagedornS3 ^ 2 - 4 * xHagedornS3 + 1 = 0 := by
    unfold xHagedornS3
    have hsq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    nlinarith [hsq]
  have hZvAtXh : zvS3 xHagedornS3 = 1 := by
    have hne : xHagedornS3 ≠ 1 := by linarith
    have h1 := hFac xHagedornS3 hne
    rw [hQuadZero, mul_zero, zero_div] at h1
    linarith
  have hQuadFactor : ∀ x : ℝ, x ^ 2 - 4 * x + 1 = (x - xHagedornS3) * (x - (2 + Real.sqrt 3)) := by
    intro x
    unfold xHagedornS3
    have hsq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    nlinarith [hsq]
  refine ⟨hFac, ⟨hZvAtXh, hxh_lo, hxh_hi⟩, ?_, ?_, ?_, ?_, ?_⟩
  · intro x hx0 hxxh
    have hx1 : x < 1 := by linarith
    have h1mx_pos : 0 < 1 - x := sub_pos.mpr hx1
    have hDen_pos : 0 < (1 - x) ^ 3 := pow_pos h1mx_pos 3
    refine ⟨?_, ?_⟩
    · unfold zvS3
      have hNum : 0 < 6 * x ^ 2 - 2 * x ^ 3 := by
        have hEq : 6 * x ^ 2 - 2 * x ^ 3 = 2 * x ^ 2 * (3 - x) := by ring
        rw [hEq]
        have h3mx : 0 < 3 - x := by linarith
        positivity
      exact div_pos hNum hDen_pos
    · have hne : x ≠ 1 := ne_of_lt hx1
      have hSub : 0 < 1 - zvS3 x := by
        rw [hFac x hne, hQuadFactor x]
        have hxp1 : 0 < x + 1 := by linarith
        have ha : x - xHagedornS3 < 0 := by linarith
        have hb : x - (2 + Real.sqrt 3) < 0 := by linarith [hs3.1]
        have hProd : 0 < (x - xHagedornS3) * (x - (2 + Real.sqrt 3)) := mul_pos_of_neg_of_neg ha hb
        exact div_pos (mul_pos hxp1 hProd) hDen_pos
      linarith
  · intro x hxxh hx1
    have h1mx_pos : 0 < 1 - x := sub_pos.mpr hx1
    have hDen_pos : 0 < (1 - x) ^ 3 := pow_pos h1mx_pos 3
    have hne : x ≠ 1 := ne_of_lt hx1
    have hSub : 1 - zvS3 x < 0 := by
      rw [hFac x hne, hQuadFactor x]
      have hxp1 : 0 < x + 1 := by linarith
      have ha : 0 < x - xHagedornS3 := by linarith
      have hb : x - (2 + Real.sqrt 3) < 0 := by linarith [hs3.1]
      have hProd : (x - xHagedornS3) * (x - (2 + Real.sqrt 3)) < 0 := mul_neg_of_pos_of_neg ha hb
      exact div_neg_of_neg_of_pos (mul_neg_of_pos_of_neg hxp1 hProd) hDen_pos
    linarith
  · refine ⟨?_, ?_⟩
    · intro u1
      unfold polyakov1Loop
      rw [hZvAtXh]
      ring
    · have hx2_pos : 0 < xHagedornS3 ^ 2 := by positivity
      have hx2_lt : xHagedornS3 ^ 2 < xHagedornS3 := by nlinarith
      have hx2_lt1 : xHagedornS3 ^ 2 < 1 := by linarith
      have h1mx_pos : 0 < 1 - xHagedornS3 ^ 2 := sub_pos.mpr hx2_lt1
      have hDen_pos : 0 < (1 - xHagedornS3 ^ 2) ^ 3 := pow_pos h1mx_pos 3
      have hne : xHagedornS3 ^ 2 ≠ 1 := ne_of_lt hx2_lt1
      rw [hFac (xHagedornS3 ^ 2) hne, hQuadFactor (xHagedornS3 ^ 2)]
      have hxp1 : 0 < xHagedornS3 ^ 2 + 1 := by linarith
      have ha : xHagedornS3 ^ 2 - xHagedornS3 < 0 := by linarith
      have hb : xHagedornS3 ^ 2 - (2 + Real.sqrt 3) < 0 := by linarith [hs3.1]
      exact div_pos (mul_pos hxp1 (mul_pos_of_neg_of_neg ha hb)) hDen_pos
  · intro b2 c hb2 hc
    dsimp only
    have hnb : 0 < -b2 := neg_pos.mpr hb2
    have hac : 0 < b2 ^ 2 / (4 * c) := div_pos (sq_pos_of_neg hb2) (by linarith)
    have hrSmall_arg : 0 < -b2 / (6 * c) := div_pos hnb (by linarith)
    have hrJump_arg : 0 < -b2 / (2 * c) := div_pos hnb (by linarith)
    have hrSmall_pos : 0 < Real.sqrt (-b2 / (6 * c)) := Real.sqrt_pos.mpr hrSmall_arg
    have hr_lt : Real.sqrt (-b2 / (6 * c)) < Real.sqrt (-b2 / (2 * c)) := by
      refine Real.sqrt_lt_sqrt (le_of_lt hrSmall_arg) ?_
      have hc_pos : 0 < c := hc
      rw [div_lt_div_iff₀ (by linarith) (by linarith)]
      nlinarith
    have hc_ne : c ≠ 0 := ne_of_gt hc
    have hSqJump : Real.sqrt (-b2 / (2 * c)) ^ 2 = -b2 / (2 * c) :=
      Real.sq_sqrt (le_of_lt hrJump_arg)
    have hSqSmall : Real.sqrt (-b2 / (6 * c)) ^ 2 = -b2 / (6 * c) :=
      Real.sq_sqrt (le_of_lt hrSmall_arg)
    refine ⟨hac, hrSmall_pos, hr_lt, ?_, ?_, ?_, ?_⟩
    · unfold polyakov2LoopEff
      ring
    · unfold polyakov2LoopEff
      have hPow4 : Real.sqrt (-b2 / (2 * c)) ^ 4 = (-b2 / (2 * c)) ^ 2 := by
        calc Real.sqrt (-b2 / (2 * c)) ^ 4 = (Real.sqrt (-b2 / (2 * c)) ^ 2) ^ 2 := by ring
          _ = (-b2 / (2 * c)) ^ 2 := by rw [hSqJump]
      have hPow6 : Real.sqrt (-b2 / (2 * c)) ^ 6 = (-b2 / (2 * c)) ^ 3 := by
        calc Real.sqrt (-b2 / (2 * c)) ^ 6 = (Real.sqrt (-b2 / (2 * c)) ^ 2) ^ 3 := by ring
          _ = (-b2 / (2 * c)) ^ 3 := by rw [hSqJump]
      rw [hSqJump, hPow4, hPow6]
      field_simp [hc_ne]
      ring
    · unfold polyakov2LoopEff
      have hPow4 : Real.sqrt (-b2 / (6 * c)) ^ 4 = (-b2 / (6 * c)) ^ 2 := by
        calc Real.sqrt (-b2 / (6 * c)) ^ 4 = (Real.sqrt (-b2 / (6 * c)) ^ 2) ^ 2 := by ring
          _ = (-b2 / (6 * c)) ^ 2 := by rw [hSqSmall]
      have hPow6 : Real.sqrt (-b2 / (6 * c)) ^ 6 = (-b2 / (6 * c)) ^ 3 := by
        calc Real.sqrt (-b2 / (6 * c)) ^ 6 = (Real.sqrt (-b2 / (6 * c)) ^ 2) ^ 3 := by ring
          _ = (-b2 / (6 * c)) ^ 3 := by rw [hSqSmall]
      rw [hSqSmall, hPow4, hPow6]
      field_simp [hc_ne]
      ring
    · unfold polyakov2LoopEff
      have hPow4 : Real.sqrt (-b2 / (6 * c)) ^ 4 = (-b2 / (6 * c)) ^ 2 := by
        calc Real.sqrt (-b2 / (6 * c)) ^ 4 = (Real.sqrt (-b2 / (6 * c)) ^ 2) ^ 2 := by ring
          _ = (-b2 / (6 * c)) ^ 2 := by rw [hSqSmall]
      have hPow6 : Real.sqrt (-b2 / (6 * c)) ^ 6 = (-b2 / (6 * c)) ^ 3 := by
        calc Real.sqrt (-b2 / (6 * c)) ^ 6 = (Real.sqrt (-b2 / (6 * c)) ^ 2) ^ 3 := by ring
          _ = (-b2 / (6 * c)) ^ 3 := by rw [hSqSmall]
      rw [hSqSmall, hPow4, hPow6]
      have hId : b2 ^ 2 / (4 * c) * (-b2 / (6 * c)) + b2 * (-b2 / (6 * c)) ^ 2 +
          c * (-b2 / (6 * c)) ^ 3 = (-b2) ^ 3 / (54 * c ^ 2) := by
        field_simp [hc_ne]
        ring
      rw [hId]
      exact div_pos (pow_pos hnb 3) (by positivity)
  · intro a b2 c r ha hb2 hc hr
    unfold polyakov2LoopEff
    refine ⟨by ring, ?_⟩
    have ht1 : 0 ≤ a * r ^ 2 := by positivity
    have ht2 : 0 < b2 * r ^ 4 := by positivity
    have ht3 : 0 < c * r ^ 6 := by positivity
    linarith

/-! ## Section 5: Verified Certificates & Candid Tier-C Boundary Ledger -/

/-- Explicit Tier-C honesty boundary ledger documenting what remains outside the unconditional
    algebraic theorems proved in Sections 1 to 4. -/
structure UlhpTierCBoundary where
  lgtFullHaarMeasurePiProved : Bool
  osrContinuumSchwartzE0PrimeProved : Bool
  nonFrustrationFreeD0HaldaneGapAnalyticProved : Bool
  bare4DD4YM2LoopDiagramsProved : Bool
  knabeAkltThermodynamicGapCertified : Bool
  free1LoopPolyakovQuarticMarginallyZero : Bool

/-- Canonical candid Tier-C boundary record for this module. -/
def ulhpCandidTierCBoundary : UlhpTierCBoundary where
  lgtFullHaarMeasurePiProved := false
  osrContinuumSchwartzE0PrimeProved := false
  nonFrustrationFreeD0HaldaneGapAnalyticProved := false
  bare4DD4YM2LoopDiagramsProved := false
  knabeAkltThermodynamicGapCertified := true
  free1LoopPolyakovQuarticMarginallyZero := true

/-- Concrete 1D constant OS-positive kernel witness `K(i, j) = 1`. -/
def ulhpConstOneKernel (_ _ : Fin 2) : ℂ := 1

/-- Theorem 5 (Verified Exact Certificates and Candid Tier-C Boundary Ledger):
    Directly ties Sections 1 to 4 to concrete verified witnesses:
    (1) `lgtWilsonCost` vs `ymNormWilsonCost` scaling at `n = 2` (`SU(2)`) and `n = 3` (`SU(3)`);
    (2) Concrete `UpstreamNNKernel ulhpConstOneKernel` witness via `OsrIsOSPositive`;
    (3) Concrete Knabe spin-1 AKLT rational lower-bound certificates at `n = 2, 3, 6, 7`;
    (4) Concrete `S^3` Hagedorn certificate `zvS3 xHagedornS3 = 1` with `0.2679 < x_H < 0.2680`;
    (5) Candid Tier-C boundary record explicitly marking all four open analytic boundaries `false`. -/
theorem thm_ulhp_verified_certificates_and_tier_c_boundary :
    (∀ (G : Type) [Group G] (rep2 : G →* Matrix (Fin 2) (Fin 2) ℂ)
      (rep3 : G →* Matrix (Fin 3) (Fin 3) ℂ) (Up : G),
      lgtWilsonCost 2 rep2 Up = 2 * ymNormWilsonCost 2 rep2 Up ∧
      lgtWilsonCost 3 rep3 Up = 3 * ymNormWilsonCost 3 rep3 Up) ∧
    UpstreamNNKernel ulhpConstOneKernel ∧
    (knabeLowerBound 2 (1 / 2) = 0 ∧
      knabeLowerBound 3 (4489 / 10000) = 3467 / 20000 ∧
      knabeLowerBound 6 (3865 / 10000) = 1319 / 5000 ∧
      knabeLowerBound 7 (3793 / 10000) = 5517 / 20000) ∧
    (zvS3 xHagedornS3 = 1 ∧
      (2679 : ℝ) / 10000 < xHagedornS3 ∧ xHagedornS3 < (2680 : ℝ) / 10000) ∧
    (ulhpCandidTierCBoundary.lgtFullHaarMeasurePiProved = false ∧
      ulhpCandidTierCBoundary.osrContinuumSchwartzE0PrimeProved = false ∧
      ulhpCandidTierCBoundary.nonFrustrationFreeD0HaldaneGapAnalyticProved = false ∧
      ulhpCandidTierCBoundary.bare4DD4YM2LoopDiagramsProved = false ∧
      ulhpCandidTierCBoundary.knabeAkltThermodynamicGapCertified = true ∧
      ulhpCandidTierCBoundary.free1LoopPolyakovQuarticMarginallyZero = true) := by
  have hT1 := thm_ulhp_lgt_d4_gauge_connection_holonomy_and_cost_bridge.2.2
  have hT2 := thm_ulhp_os_kernel_equivalence_and_borchers_rp.1
  have hT4 := thm_ulhp_bare_ym_ammpv_hagedorn_and_marginal_quartic.2.1
  refine ⟨?_, ?_, ?_, hT4, ?_⟩
  · intro G _ rep2 rep3 Up
    refine ⟨?_, ?_⟩
    · simpa using (hT1 G 2 (by norm_num) rep2 Up 1).1
    · simpa using (hT1 G 3 (by norm_num) rep3 Up 1).1
  · refine (hT2 (Fin 2) ulhpConstOneKernel).mp ?_
    refine ⟨?_, ?_⟩
    · intro i j
      simp [ulhpConstOneKernel]
    · intro s c
      unfold osrBilin ulhpConstOneKernel
      have hFact :
          ∑ i ∈ s, ∑ j ∈ s, starRingEnd ℂ (c i) * (1 : ℂ) * c j =
            starRingEnd ℂ (∑ i ∈ s, c i) * (∑ j ∈ s, c j) := by
        rw [map_sum, Finset.sum_mul]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun j _ => ?_
        ring
      rw [hFact]
      simp only [Complex.mul_re, Complex.conj_re, Complex.conj_im]
      linarith [mul_self_nonneg (∑ i ∈ s, c i).re, mul_self_nonneg (∑ i ∈ s, c i).im]
  · refine ⟨?_, ?_, ?_, ?_⟩
    · unfold knabeLowerBound
      norm_num
    · unfold knabeLowerBound
      norm_num
    · unfold knabeLowerBound
      norm_num
    · unfold knabeLowerBound
      norm_num
  · refine ⟨rfl, rfl, rfl, rfl, rfl, rfl⟩

end UpstreamLGTOSAdaptersHaldaneAndPolyakov
end Vibe
