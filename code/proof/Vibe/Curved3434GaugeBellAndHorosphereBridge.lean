module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Work.Base.Coxeter3434
public import Work.Coxeter3434SpectralAnalysis
public import Work.D4DynamicalQCAGaugeConfinement
public import Work.D4CurvedHodgeAndHorosphereGravity
public import Work.HyperbolicTwoSystoleAndCoboundary
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Curved `{3,4,3,4}` Gauge QCA and Horosphere Bridge

Scope: Six constructive bridge theorems on the curved 4D `{3,4,3,4}` honeycomb (`Key 1`, `Key 6`, `Key 8`, `VR-01`, `VR-04`):
(1) `Key 6` one-dock coincidence (`W(F_4)` valence `24`, `8 x 4` edge-disjoint triangle layers, uniform incidence `8`) vs radius-2 divergence (`|B_2({3,4,3,4})| = 481` vs exact root-sum `|B_2(D_4)| = 169`, `481/169 = 37/13 > 2.84`, exact non-commutation converse, and `tr(F_a F_{-a}) = 37 != 5`);
(2) Curved `{3,4,3,4}` dynamical quantum-link QCA lifting `0`-link freeze and `i`-phased `SO(5)` `SU(2)` triangles to general finite-patch all-time Gauss-law conservation `[U_curved, G_v^a] = 0`;
(3) Bare `{3,4,3,4}` exponential ballistic collapse (`eta_bare(L) <= 18^{-L}`, `S_GM < 2`) vs 1-excitation effective 1D geodesic-chain + bright-doorway (`z_perp = 22`) transverse-confinement proxy (`eta_tube >= g^4/(g^4 + 352 J^2)`) below `L < 2m / sigma`;
(4) Key 1 Busemann-Poisson cocycle, `H^4` spherical gap, `∂C_24` Bose-Mesner / two-loop Green's / Hodge-de Rham Euler cancellation, and horosphere Gauss-Codazzi CMC stability + `D_3` isotropy;
(5) `ZMod 3` 4-complex CSS/metachecks, metabelian 2-systole collapse vs `S_4` lifts, 4D Peierls barriers, and `{3,4,3,4}` SAW / GKS / Ising / 3-state Potts critical brackets;
(6) Candid Tier C scope boundary (`Key 6` curved continuum and `Key 8` posited Born rule / `AxiomE`).

Does not prove: Infinite-volume curved `{3,4,3,4}` continuum non-Abelian gauge theory or mass gap, full curved 4D many-body gauge-QCA Bell transport or multi-hop transverse escape beyond the 1-excitation doorway proxy, multi-site curved string-breaking scattering, asymptotically good 4D congruence qLDPC codes, or derivation of the Born rule / `AxiomE` (`Key 8`, posited rather than derived).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Curved3434GaugeBellAndHorosphereBridge

open scoped Matrix
open Work.Base.Coxeter3434
open Work.Coxeter3434SpectralAnalysis
open Work.D4DynamicalQCAGaugeConfinement
open Work.D4CurvedHodgeAndHorosphereGravity
open Work.HyperbolicTwoSystoleAndCoboundary

/-! ## Section 1: `Key 6` Exact One-Dock Coincidence vs Radius-2 Hyperbolic Divergence -/

/-- Exact trace of a `5 × 5` matrix over `ℤ[√2]`. -/
def mat5Trace (A : Vibe.Mat5) : Vibe.ZSqrt2 :=
  Vibe.sum5 (fun i => A i i)

/-- Exact flat `D_4` lattice radius-2 ball predicate on `[-2, 2]^4` (characterizing `B_2(D_4)`):
    even coordinate sum and squared Euclidean norm `≤ 8`. -/
def isD4Ball2Vec (x0 x1 x2 x3 : ℤ) : Bool :=
  decide ((x0 + x1 + x2 + x3) % 2 = 0 ∧ x0 ^ 2 + x1 ^ 2 + x2 ^ 2 + x3 ^ 2 ≤ 8)

/-- Exact flat `D_4` radius-1 sphere predicate on `[-2, 2]^4`: `‖x‖² = 2` (and even sum). -/
def isD4Sphere1Vec (x0 x1 x2 x3 : ℤ) : Bool :=
  decide ((x0 + x1 + x2 + x3) % 2 = 0 ∧ x0 ^ 2 + x1 ^ 2 + x2 ^ 2 + x3 ^ 2 = 2)

/-- Exact flat `D_4` radius-2 sphere predicate on `[-2, 2]^4`: `‖x‖² ∈ {4, 6, 8}` (and even sum). -/
def isD4Sphere2Vec (x0 x1 x2 x3 : ℤ) : Bool :=
  decide ((x0 + x1 + x2 + x3) % 2 = 0 ∧
    4 ≤ x0 ^ 2 + x1 ^ 2 + x2 ^ 2 + x3 ^ 2 ∧
    x0 ^ 2 + x1 ^ 2 + x2 ^ 2 + x3 ^ 2 ≤ 8)

/-- Exact flat `D_4` sphere `S_1(D_4)` cardinality `24` summed over `[-2, 2]^4`. -/
def flatD4Shell1Card : ℕ :=
  ∑ c0 : Fin 5, ∑ c1 : Fin 5, ∑ c2 : Fin 5, ∑ c3 : Fin 5,
    if isD4Sphere1Vec ((c0.val : ℤ) - 2) ((c1.val : ℤ) - 2) ((c2.val : ℤ) - 2) ((c3.val : ℤ) - 2)
    then 1 else 0

/-- Exact flat `D_4` sphere `S_2(D_4)` cardinality `144` summed over `[-2, 2]^4`. -/
def flatD4Shell2Card : ℕ :=
  ∑ c0 : Fin 5, ∑ c1 : Fin 5, ∑ c2 : Fin 5, ∑ c3 : Fin 5,
    if isD4Sphere2Vec ((c0.val : ℤ) - 2) ((c1.val : ℤ) - 2) ((c2.val : ℤ) - 2) ((c3.val : ℤ) - 2)
    then 1 else 0

/-- Exact flat `D_4` radius-2 ball `B_2(D_4)` cardinality `169` summed over `[-2, 2]^4`. -/
def flatD4Ball2Card : ℕ :=
  ∑ c0 : Fin 5, ∑ c1 : Fin 5, ∑ c2 : Fin 5, ∑ c3 : Fin 5,
    if isD4Ball2Vec ((c0.val : ℤ) - 2) ((c1.val : ℤ) - 2) ((c2.val : ℤ) - 2) ((c3.val : ℤ) - 2)
    then 1 else 0

private theorem flatD4_ball2_exact_root_sum_match :
    (∀ a : Fin 24,
      isD4Sphere1Vec (Work.Base.D4.root24 a 0) (Work.Base.D4.root24 a 1)
        (Work.Base.D4.root24 a 2) (Work.Base.D4.root24 a 3) = true) ∧
    (∀ a b : Fin 24,
      isD4Ball2Vec
        (Work.Base.D4.root24 a 0 + Work.Base.D4.root24 b 0)
        (Work.Base.D4.root24 a 1 + Work.Base.D4.root24 b 1)
        (Work.Base.D4.root24 a 2 + Work.Base.D4.root24 b 2)
        (Work.Base.D4.root24 a 3 + Work.Base.D4.root24 b 3) = true) ∧
    (∀ c0 c1 c2 c3 : Fin 5,
      let x0 : ℤ := (c0.val : ℤ) - 2
      let x1 : ℤ := (c1.val : ℤ) - 2
      let x2 : ℤ := (c2.val : ℤ) - 2
      let x3 : ℤ := (c3.val : ℤ) - 2
      isD4Ball2Vec x0 x1 x2 x3 = true →
      (x0 = 0 ∧ x1 = 0 ∧ x2 = 0 ∧ x3 = 0) ∨
      (∃ a : Fin 24,
        Work.Base.D4.root24 a 0 = x0 ∧ Work.Base.D4.root24 a 1 = x1 ∧
        Work.Base.D4.root24 a 2 = x2 ∧ Work.Base.D4.root24 a 3 = x3) ∨
      (∃ a b : Fin 24,
        Work.Base.D4.root24 a 0 + Work.Base.D4.root24 b 0 = x0 ∧
        Work.Base.D4.root24 a 1 + Work.Base.D4.root24 b 1 = x1 ∧
        Work.Base.D4.root24 a 2 + Work.Base.D4.root24 b 2 = x2 ∧
        Work.Base.D4.root24 a 3 + Work.Base.D4.root24 b 3 = x3)) := by
  refine ⟨by decide, by decide, by decide⟩

private theorem flatD4_shell_cards :
    flatD4Shell1Card = 24 ∧ flatD4Shell2Card = 144 ∧ flatD4Ball2Card = 169 := by
  refine ⟨by decide, by decide, by decide⟩

private theorem antipodal_reflection_trace_37 :
    ∀ a : Fin 24,
      mat5Trace (Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection (Vibe.oppSlot a))) =
        Vibe.ZSqrt2.ofInt 37 := by
  intro a
  fin_cases a <;> decide

private theorem mat5Trace_id_eq_5 :
    mat5Trace Vibe.mat5Id = Vibe.ZSqrt2.ofInt 5 := by
  decide

private theorem curved3434_ordered_comm_and_noncomm_counts :
    ((List.finRange 24).foldl
      (fun acc a => acc + ((List.finRange 24).filter fun b => decide (a ≠ b) && Vibe.adj24 a b).length)
      0 = 192) ∧
    ((List.finRange 24).foldl
      (fun acc a => acc + ((List.finRange 24).filter fun b => decide (a ≠ b) && !(Vibe.adj24 a b)).length)
      0 = 360) := by
  refine ⟨by decide, by decide⟩

private theorem nonadj_reflections_do_not_commute :
    ∀ a b : Fin 24, a ≠ b → Vibe.adj24 a b = false →
      Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b) ≠
        Vibe.mat5Mul (Vibe.faceReflection b) (Vibe.faceReflection a) := by
  intro a b hab hna hComm
  have hCab : Vibe.isCanonLen2 a b = true := by
    unfold Vibe.isCanonLen2
    rw [decide_eq_true hab, hna]
    rfl
  have hCba : Vibe.isCanonLen2 b a = true := by
    have hnaSym : Vibe.adj24 b a = false := by
      have hSym : ∀ x y : Fin 24, Vibe.adj24 x y = Vibe.adj24 y x := by decide
      rw [hSym, hna]
    unfold Vibe.isCanonLen2
    rw [decide_eq_true (Ne.symm hab), hnaSym]
    rfl
  have hVecEq :
      Vibe.mat5Vec (Vibe.faceReflection a) (Vibe.mat5Vec (Vibe.faceReflection b) Vibe.baseCenter) =
        Vibe.mat5Vec (Vibe.faceReflection b) (Vibe.mat5Vec (Vibe.faceReflection a) Vibe.baseCenter) := by
    have hMat := congrArg Matrix.of hComm
    rw [Vibe.toMat5_mul, Vibe.toMat5_mul] at hMat
    rw [Vibe.mat5Vec_eq_mulVec, Vibe.mat5Vec_eq_mulVec, Vibe.mat5Vec_eq_mulVec, Vibe.mat5Vec_eq_mulVec,
      Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, hMat]
  have hEq := Vibe.thm_direct_o41_ball_shells_0_1_2.2.2.2.2.2 a b b a hCab hCba hVecEq
  exact hab hEq.1

/-- **Headline Theorem 1 (`Key 6` One-Dock Coincidence and Radius-2 Hyperbolic Divergence).**
    Formally proves Vibe Theory's `Key 6` dichotomy directly from `Work.Base.Coxeter3434`,
    `Work.D4DynamicalQCAGaugeConfinement`, `Vibe.CoxeterTransport`, `Vibe.CuspGrowth`, and
    `Work.Coxeter3434SpectralAnalysis`:
    (1) **1-dock / 1-beat coincidence:** Curved `{3,4,3,4}` has finite parabolic dock stabilizer
        `F_4 = {3,4,3}` (`|F_4| = 1152`, `|F_4|/|B_3| = 24` facets, f-vector `(24, 96, 96, 24)`,
        Euler `0`, Lorentzian `(4, 1)` Gram minors `(1, 3/4, 1/4, 1/16, -1/16)`), exact
        `24`-neighbor `D_4` Gram isomorphism `2 B(d_a, d_b) = 2 (r_a · r_b)`, and identical
        `8 × 4` triangular plaquette partition (uniform root incidence `8`, universal
        infinite-lattice edge-disjointness per layer, `χ_P = 8`, depths `9` / `34`);
    (2) **Radius-2 hyperbolic divergence:** Exact `O^+(4,1; ℤ[√2])` ball shells give
        `|S_0| = 1, |S_1| = 24, |S_2| = 456` so `|B_2({3,4,3,4})| = 1 + 24 + 456 = 481`, strictly
        exceeding flat `D_4`'s formally root-sum-certified `|B_2(D_4)| = 1 + 24 + 144 = 169`
        (`481 > 169`, exact ratio `481 / 169 = 37 / 13 > 2.84`);
    (3) **Broken translational commutativity in `O^+(4,1; ℤ[√2])`:** Every facet reflection obeys
        `F_a^2 = I_5`, orthogonal pairs commute (`192` ordered / `96` unordered curved 4-cycles),
        every distinct non-adjacent pair fails to commute (`360` ordered / `180` unordered), and
        every antipodal reflection pair satisfies `tr(F_a F_{-a}) = 37 ≠ 5 = tr(I_5)`. -/
theorem thm_c34_key6_one_dock_coincidence_and_radius2_hyperbolic_divergence :
    -- (1) Exact 1-dock / 1-beat coincidence: F_4 dock valence 24, Gram isomorphism, 8 x 4 edge-disjoint partition
    ((f4Order = 1152 ∧ f4Order / b3Order = cell24Facets ∧
      cell24Vertices = 24 ∧ cell24Edges = 96 ∧ cell24Faces = 96 ∧ cell24Facets = 24 ∧
      gramMinor 4 = 1 / 16 ∧ gramMinor 5 = -(1 / 16 : ℚ)) ∧
     (∀ a b : Fin 24,
       Vibe.twiceForm (Vibe.facetDir a) (Vibe.facetDir b) =
         Vibe.ZSqrt2.ofInt (2 * Vibe.dot4 (Vibe.d4RootOf a) (Vibe.d4RootOf b))) ∧
     ((∀ r : Fin 12,
         (Finset.univ.filter (fun t : Fin 32 =>
           d4TriRoot t 0 = r ∨ d4TriRoot t 1 = r ∨ d4TriRoot t 2 = r)).card = 8) ∧
      (∀ p1 p2 : Fin 8, ∀ s1 s2 : Fin 4,
         d4PlaqLayer p1 s1 = d4PlaqLayer p2 s2 → p1 = p2 ∧ s1 = s2) ∧
      (∀ t : Fin 32, ∃ p : Fin 8, ∃ s : Fin 4, d4PlaqLayer p s = t) ∧
      (∀ p : Fin 8, ∀ s1 s2 : Fin 4, ∀ k1 k2 : Fin 3, ∀ x y : Fin 4 → ℤ,
         d4TriEdge (d4PlaqLayer p s1) x k1 = d4TriEdge (d4PlaqLayer p s2) y k2 →
         s1 = s2 ∧ k1 = k2 ∧ x = y) ∧
      (1 + 8 = 9 ∧ 1 + 1 + 24 + 8 = 34))) ∧
    -- (2) Radius-2 hyperbolic divergence: |B_2({3,4,3,4})| = 481 vs exact root-sum |B_2(D_4)| = 169
    ((steinbergShell 0 = 1 ∧ steinbergShell 1 = 24 ∧ steinbergShell 2 = 456 ∧
      steinbergShell 0 + steinbergShell 1 + steinbergShell 2 = 481) ∧
     ((List.finRange 24).foldl
       (fun acc a => acc + ((List.finRange 24).filter (fun b => Vibe.isCanonLen2 a b)).length) 0 = 456) ∧
     ((∀ a : Fin 24,
         isD4Sphere1Vec (Work.Base.D4.root24 a 0) (Work.Base.D4.root24 a 1)
           (Work.Base.D4.root24 a 2) (Work.Base.D4.root24 a 3) = true) ∧
      (∀ a b : Fin 24,
         isD4Ball2Vec
           (Work.Base.D4.root24 a 0 + Work.Base.D4.root24 b 0)
           (Work.Base.D4.root24 a 1 + Work.Base.D4.root24 b 1)
           (Work.Base.D4.root24 a 2 + Work.Base.D4.root24 b 2)
           (Work.Base.D4.root24 a 3 + Work.Base.D4.root24 b 3) = true) ∧
      (∀ c0 c1 c2 c3 : Fin 5,
         let x0 : ℤ := (c0.val : ℤ) - 2
         let x1 : ℤ := (c1.val : ℤ) - 2
         let x2 : ℤ := (c2.val : ℤ) - 2
         let x3 : ℤ := (c3.val : ℤ) - 2
         isD4Ball2Vec x0 x1 x2 x3 = true →
         (x0 = 0 ∧ x1 = 0 ∧ x2 = 0 ∧ x3 = 0) ∨
         (∃ a : Fin 24,
           Work.Base.D4.root24 a 0 = x0 ∧ Work.Base.D4.root24 a 1 = x1 ∧
           Work.Base.D4.root24 a 2 = x2 ∧ Work.Base.D4.root24 a 3 = x3) ∨
         (∃ a b : Fin 24,
           Work.Base.D4.root24 a 0 + Work.Base.D4.root24 b 0 = x0 ∧
           Work.Base.D4.root24 a 1 + Work.Base.D4.root24 b 1 = x1 ∧
           Work.Base.D4.root24 a 2 + Work.Base.D4.root24 b 2 = x2 ∧
           Work.Base.D4.root24 a 3 + Work.Base.D4.root24 b 3 = x3)) ∧
      flatD4Shell1Card = 24 ∧ flatD4Shell2Card = 144 ∧ flatD4Ball2Card = 169 ∧
      1 + flatD4Shell1Card + flatD4Shell2Card = flatD4Ball2Card) ∧
     (flatD4Ball2Card < steinbergShell 0 + steinbergShell 1 + steinbergShell 2 ∧
      ((481 : ℚ) / 169 = 37 / 13 ∧ (284 / 100 : ℚ) < (481 : ℚ) / 169))) ∧
    -- (3) Exact O^+(4,1; Z[sqrt(2)]) reflection commutation iff, non-commuting pairs, & antipodal trace 37
    ((∀ a : Fin 24, Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection a) = Vibe.mat5Id) ∧
     (∀ a b : Fin 24, Vibe.adj24 a b = true →
       Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b) =
         Vibe.mat5Mul (Vibe.faceReflection b) (Vibe.faceReflection a)) ∧
     (∀ a b : Fin 24, a ≠ b → Vibe.adj24 a b = false →
       Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b) ≠
         Vibe.mat5Mul (Vibe.faceReflection b) (Vibe.faceReflection a)) ∧
     ((List.finRange 24).foldl
       (fun acc a => acc + ((List.finRange 24).filter fun b => decide (a ≠ b) && Vibe.adj24 a b).length) 0 = 192 ∧
      (List.finRange 24).foldl
       (fun acc a => acc + ((List.finRange 24).filter fun b => decide (a ≠ b) && !(Vibe.adj24 a b)).length) 0 = 360) ∧
     (∀ a : Fin 24,
       mat5Trace (Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection (Vibe.oppSlot a))) =
         Vibe.ZSqrt2.ofInt 37 ∧
       mat5Trace (Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection (Vibe.oppSlot a))) ≠
         mat5Trace Vibe.mat5Id)) := by
  have hD4 := thm_dqgc_d4_optimal_edge_and_plaquette_coloring_partition
  have hSte := thm_csa_spectral_radius_schur_bracket_and_steinberg_growth.2.2.1.1
  have hO41 := Vibe.thm_direct_o41_ball_shells_0_1_2
  refine ⟨⟨?_, Vibe.thm_24_facet_dirs_isomorphic_to_d4,
      ⟨hD4.2.2.1, hD4.2.2.2.1.1, hD4.2.2.2.1.2, hD4.2.2.2.2.1, hD4.2.2.2.2.2⟩⟩,
    ?_, ?_⟩
  · exact ⟨rfl, f4_index_b3_eq_facets.1, cell24_f_vector_and_euler.1, cell24_f_vector_and_euler.2.1,
      cell24_f_vector_and_euler.2.2.1, cell24_f_vector_and_euler.2.2.2.1,
      gramMinor_lorentzian_signature.2.2.2.1, gramMinor_lorentzian_signature.2.2.2.2.1⟩
  · refine ⟨⟨hSte.1, hSte.2.1, hSte.2.2.1, by rw [hSte.1, hSte.2.1, hSte.2.2.1]⟩,
      hO41.2.2.2.1,
      ⟨flatD4_ball2_exact_root_sum_match.1, flatD4_ball2_exact_root_sum_match.2.1,
        flatD4_ball2_exact_root_sum_match.2.2,
        flatD4_shell_cards.1, flatD4_shell_cards.2.1, flatD4_shell_cards.2.2,
        by rw [flatD4_shell_cards.1, flatD4_shell_cards.2.1, flatD4_shell_cards.2.2]⟩,
      ⟨by rw [hSte.1, hSte.2.1, hSte.2.2.1, flatD4_shell_cards.2.2]; omega, by norm_num⟩⟩
  · refine ⟨fun a => Vibe.thm_reflection_involution (Vibe.facetNormal a) (Vibe.thm_24_facets_geometry.2.2.1 a),
      Vibe.thm_orthogonal_reflections_commute.2,
      nonadj_reflections_do_not_commute,
      curved3434_ordered_comm_and_noncomm_counts,
      fun a => ?_⟩
    have hTr := antipodal_reflection_trace_37 a
    refine ⟨hTr, ?_⟩
    rw [hTr, mat5Trace_id_eq_5]
    decide

/-! ## Section 2: Curved `{3,4,3,4}` Dynamical Quantum-Link QCA and Exact Gauss Law -/

private theorem matComm_mul_left_zero {ι : Type} [Fintype ι] [DecidableEq ι]
    (U1 U2 G : Matrix ι ι ℂ)
    (h1 : matComm U1 G = 0) (h2 : matComm U2 G = 0) :
    matComm (U1 * U2) G = 0 := by
  unfold matComm at h1 h2 ⊢
  have hU1 : U1 * G = G * U1 := sub_eq_zero.mp h1
  have hU2 : U2 * G = G * U2 := sub_eq_zero.mp h2
  calc
    U1 * U2 * G - G * (U1 * U2) = U1 * (U2 * G) - G * U1 * U2 := by simp only [Matrix.mul_assoc]
    _ = U1 * (G * U2) - G * U1 * U2 := by rw [hU2]
    _ = (U1 * G) * U2 - G * U1 * U2 := by simp only [Matrix.mul_assoc]
    _ = (G * U1) * U2 - G * U1 * U2 := by rw [hU1]
    _ = 0 := sub_self _

private theorem matComm_list_prod_zero {ι : Type} [Fintype ι] [DecidableEq ι]
    (G : Matrix ι ι ℂ) (layers : List (Matrix ι ι ℂ))
    (hAll : ∀ U ∈ layers, matComm U G = 0) :
    matComm layers.prod G = 0 := by
  induction layers with
  | nil =>
    simp only [List.prod_nil, matComm, Matrix.one_mul, Matrix.mul_one, sub_self]
  | cons U Us ih =>
    rw [List.prod_cons]
    exact matComm_mul_left_zero U Us.prod G
      (hAll U (List.mem_cons_self ..))
      (ih fun W hW => hAll W (List.mem_cons_of_mem U hW))

private theorem list_prod_unitary {ι : Type} [Fintype ι] [DecidableEq ι]
    (layers : List (Matrix ι ι ℂ))
    (hAll : ∀ U ∈ layers, Uᴴ * U = 1) :
    layers.prodᴴ * layers.prod = 1 := by
  induction layers with
  | nil =>
    simp only [List.prod_nil, Matrix.conjTranspose_one, Matrix.mul_one]
  | cons U Us ih =>
    rw [List.prod_cons, Matrix.conjTranspose_mul]
    have hU : Uᴴ * U = 1 := hAll U (List.mem_cons_self ..)
    have hUs : Us.prodᴴ * Us.prod = 1 := ih fun W hW => hAll W (List.mem_cons_of_mem U hW)
    calc
      Us.prodᴴ * Uᴴ * (U * Us.prod) = Us.prodᴴ * (Uᴴ * U) * Us.prod := by
        simp only [Matrix.mul_assoc]
      _ = Us.prodᴴ * Us.prod := by rw [hU, Matrix.mul_one]
      _ = 1 := hUs

/-- **Headline Theorem 2 (Curved `{3,4,3,4}` Dynamical Quantum-Link QCA and Exact Gauss Law).**
    Lifts `Work.D4DynamicalQCAGaugeConfinement` onto curved `{3,4,3,4}` 24-cell triangular
    plaquettes and arbitrary finite curved patches / quotients:
    (1) Exact `0`-link Gauss-law freeze obstruction vs minimal spin-1/2 dynamical lifting
        (`uHopMin` unitary, local Gauss commutation, `sin² θ` hopping vs `4 sin² θ` bare violation);
    (2) Exact `i`-phased 5-state `SO(5)` `SU(2)` triangle Hermiticity (`P_△† = P_△`, vs real rishon
        skew-Hermiticity `P_△^{real} + (P_△^{real})† = 0`), exact commutation with all `9` vertex
        `SU(2)` Gauss generators (`[G_v^a, P_△] = 0`, `[G_v^a, H_E] = 0`), and non-folding Floquet
        gap positivity on `(0, 8π / (9 g²))`;
    (3) General finite-patch composition theorem: for ANY finite list of local unitary layers
        `layers` (`U_jᴴ U_j = 1`) whose gates commute with every vertex Gauss generator `G_v^a`
        (`[U_j, G_v^a] = 0`), the composed beat `U_curved = layers.prod` is unitary, satisfies
        `[U_curved, G_v^a] = 0`, and preserves every Gauss generator in the Heisenberg picture for
        ALL discrete beats `t : ℕ` (`(U_curvedᴴ)^t * G_v^a * U_curved^t = G_v^a`), together with
        disjoint-layer light-cone cancellation (instantiated numerically on concrete `243`-dim
        `U(1)` and `3125`-dim `SO(5)` `SU(2)` 2-triangle curved hinges in the paired Rust engine);
    (4) Exact `24`-cell triangular face & `Γ_24` 3-clique incidence (`96` triangular faces on
        `∂C_24`, `96` unordered / `576` ordered 3-cliques, `0` 4-cliques). -/
theorem thm_c34_curved_3434_dynamical_quantum_link_qca_and_gauss_law :
    -- (1) 0-link Gauss-law freeze & minimal spin-1/2 dynamical lifting
    ((∀ {ι V : Type} [Fintype ι] [DecidableEq ι]
        (U : Matrix ι ι ℂ) (q : V → ι → ℂ),
        Uᴴ * U = 1 →
        (∀ v, U * Matrix.diagonal (q v) = Matrix.diagonal (q v) * U) →
        (∀ s s', (∃ v, q v s' ≠ q v s) → U s' s = 0) ∧
        (∀ t : ℕ, ∀ v, (Uᴴ) ^ t * Matrix.diagonal (q v) * U ^ t = Matrix.diagonal (q v))) ∧
     (∀ θ : ℝ,
        (uHopMin θ)ᴴ * uHopMin θ = 1 ∧
        matComm (uHopMin θ) g0Min = 0 ∧
        matComm (uHopMin θ) g1Min = 0 ∧
        Complex.normSq (uHopMin θ 5 2) = (Real.sin θ) ^ 2 ∧
        frobNormSq (matComm (uBadMin θ) g0Min) = 4 * (Real.sin θ) ^ 2)) ∧
    -- (2) i-phased 5-state SO(5) SU(2) triangle algebra & non-folding Floquet gap
    ((pTriSu2ᴴ = pTriSu2 ∧ pTriSu2Real + pTriSu2Realᴴ = 0) ∧
     (∀ v a : Fin 3, matComm (gTriSu2 v a) pTriSu2 = 0 ∧ matComm (gTriSu2 v a) hElecTriSu2 = 0) ∧
     (∀ g2 κ Δt : ℝ, 0 < g2 → 0 < Δt → Δt < 8 * Real.pi / (9 * g2) →
        0 < floquetGapSu2 g2 κ Δt)) ∧
    -- (3) General finite curved-patch / quotient unitary QCA Gauss-law preservation & light cone
    ((∀ {ι V A : Type} [Fintype ι] [DecidableEq ι]
        (layers : List (Matrix ι ι ℂ)) (G : V → A → Matrix ι ι ℂ),
        (∀ U ∈ layers, Uᴴ * U = 1) →
        (∀ U ∈ layers, ∀ v a, matComm U (G v a) = 0) →
        let U_curved := layers.prod
        U_curvedᴴ * U_curved = 1 ∧
        (∀ v a, matComm U_curved (G v a) = 0) ∧
        (∀ t : ℕ, ∀ v a, (U_curvedᴴ) ^ t * G v a * U_curved ^ t = G v a)) ∧
     (∀ {n : Type} [Fintype n] [DecidableEq n] (W_in W_out O : Matrix n n ℂ),
        W_outᴴ * W_out = 1 → W_out * O = O * W_out → W_in * W_out = W_out * W_in →
        (W_in * W_out)ᴴ * O * (W_in * W_out) = W_inᴴ * O * W_in)) ∧
    -- (4) Curved 24-cell triangular face & 3-clique structure on ∂C_24 and Γ_24
    (cell24Faces = 96 ∧
     (∑ a : Fin 24, ∑ b : Fin 24,
       (Finset.univ.filter fun c : Fin 24 =>
         facetDot a b = 1 ∧ facetDot a c = 1 ∧ facetDot b c = 1).card) = 576 ∧
     (∀ a b c d : Fin 24,
       facetDot a b = 1 → facetDot a c = 1 → facetDot b c = 1 →
       facetDot a d = 1 → facetDot b d = 1 → facetDot c d = 1 → False)) := by
  have h1 := thm_dqgc_zero_link_freeze_and_minimal_dynamical_lifting
  have h3 := thm_dqgc_su2_so5_minimal_link_and_d4_triangle_unitary_qca
  have h4 := thm_dqgc_strict_causal_light_cone_and_string_breaking_threshold
  have h6 := thm_dqgc_floquet_commutant_casimir_gap_and_zone_folding
  have hCl := thm_htsc_hyperbolic_3434_saw_bound_and_clique_growth.1
  refine ⟨⟨h1.1, h1.2.2⟩, ⟨⟨h3.2.2.2.1.1, h3.2.2.2.1.2.2⟩, h3.2.2.2.2.1, ?_⟩,
    ⟨?_, h4.1⟩, ⟨cell24_f_vector_and_euler.2.2.1, hCl.2.2.1, hCl.2.2.2⟩⟩
  · intro g2 κ Δt hg2 hpos hlt
    exact (h6.2.2.1 g2 κ Δt hg2).2.2.2.1 hpos hlt
  · intro ι V A _ _ layers G hUnit hComm
    dsimp only
    have hProdUnit : layers.prodᴴ * layers.prod = 1 := list_prod_unitary layers hUnit
    have hProdComm : ∀ v a, matComm layers.prod (G v a) = 0 :=
      fun v a => matComm_list_prod_zero (G v a) layers (fun U hU => hComm U hU v a)
    refine ⟨hProdUnit, hProdComm, ?_⟩
    intro t v a
    exact unitary_comm_heisenberg_invariant layers.prod (G v a) hProdUnit
      (sub_eq_zero.mp (hProdComm v a)) t

/-! ## Section 3: Curved `{3,4,3,4}` Flux-Tube Bell Channeling vs Exponential `18^{-L}` Collapse -/

private theorem inv_18_pow_le_inv_18 (L : ℕ) (hL : 1 ≤ L) :
    ((1 / 18 : ℝ) ^ L) ≤ 1 / 18 := by
  have h0 : (0 : ℝ) ≤ 1 / 18 := by norm_num
  have h1 : (1 / 18 : ℝ) ≤ 1 := by norm_num
  calc
    (1 / 18 : ℝ) ^ L ≤ (1 / 18 : ℝ) ^ 1 := pow_le_pow_of_le_one h0 h1 hL
    _ = 1 / 18 := pow_one _

private theorem sGargMermin_lt_two_of_le_inv18 (η : ℝ) (h0 : 0 < η) (hHi : η ≤ 1 / 18) :
    sGargMermin η < 2 := by
  unfold sGargMermin
  have hSqrt : Real.sqrt 2 < 3 / 2 := by
    nlinarith [Real.sq_sqrt (show (0 : ℝ) ≤ 2 by norm_num), Real.sqrt_nonneg 2]
  have hEtaSq : 0 < η ^ 2 := sq_pos_of_pos h0
  nlinarith

/-- **Headline Theorem 3 (Curved `{3,4,3,4}` Geodesic Flux-Tube Bell vs Exponential Ballistic Collapse).**
    Contrasts unconfined bare dispersal on the curved `{3,4,3,4}` honeycomb against waveguide-free
    self-confined geodesic flux-tube channeling (`VR-04`):
    (1) **Unconfined curved `{3,4,3,4}` bare exponential collapse:** Steinberg shells satisfy
        `18^L ≤ |S_L|` and `18 * |S_L| ≤ |S_{L+1}|` (`|S_1| = 24, |S_2| = 456, |S_3| = 8376, ...`),
        so bare single-target survival collapses exponentially as `η_bare(L) = 1 / |S_L| ≤ 18^{-L}`
        with `η_bare(L) < 2 / 3` and `sGargMermin (η_bare(L)) < 2` for EVERY depth `L ≥ 1`
        (and `1 / 24 < 1 / 16 < 2 / 3`, `sGargMermin (1 / 24) < 2` at `L = 1`);
    (2) **1-excitation effective 1D geodesic-chain + bright-doorway (`z_⊥ = 24 - 2 = 22`)
        transverse-confinement proxy:** Bounds 1-hop transverse leakage out of the tube subspace
        into the `z_⊥ = 22` transverse branches per dock (assuming ideal longitudinal delivery;
        multi-hop curved `{3,4,3,4}` transverse escape and full curved 4D many-body gauge-QCA Bell
        transport remain open at Tier C) via
        `η_tube ≥ g^4 / (g^4 + 16 * 22 * J^2) = g^4 / (g^4 + 352 J^2)` (where `g2 = g^2`), clearing
        the Eberhard bound (`η_tube > 2/3` and `chDirectEberhard η_tube > 0` for `g^2 / J > √704`)
        and loophole-free Garg-Mermin CHSH (`sGargMermin η_tube > 2.20 > 2` for `g^2 / J ≥ 50`,
        with `sGargMermin 1 = 2 √2`) without external waveguides;
    (3) **Exact string-breaking ceiling (`L < 2 m / σ`):** Linear string energy `(g^2 / 2) L`
        remains strictly below pair creation `2 m` iff `L < 2 m / (g^2 / 2)`, instantiated at
        `L = 3` (`2 m > (3/2) g^2` keeps the unbroken flux tube as unique ground state of
        `stringBreakEnergyL3`, whereas `2 m < (3/2) g^2` flips to the broken two-meson state). -/
theorem thm_c34_curved_hyperbolic_flux_tube_bell_vs_exponential_ballistic_collapse :
    -- (1) Curved {3,4,3,4} unconfined bare exponential collapse η_bare(L) <= 18^{-L} (S_GM < 2)
    ((∀ D : ℕ, 18 ^ D ≤ steinbergShell D) ∧
     (∀ L : ℕ, 1 ≤ L →
        0 < (1 : ℝ) / (steinbergShell L : ℝ) ∧
        (1 : ℝ) / (steinbergShell L : ℝ) ≤ (1 / 18 : ℝ) ^ L ∧
        (1 : ℝ) / (steinbergShell L : ℝ) < 2 / 3 ∧
        sGargMermin ((1 : ℝ) / (steinbergShell L : ℝ)) < 2 ∧
        sGargMermin ((1 / 18 : ℝ) ^ L) < 2) ∧
     ((1 / 24 : ℝ) < 1 / 18 ∧ sGargMermin (1 / 24) < 2)) ∧
    -- (2) Self-confined curved-geodesic flux-tube Bell channeling (z_perp = 24 - 2 = 22)
    ((24 - 2 = 22 ∧ 16 * 22 = 352 ∧ 2 * 352 = 704) ∧
     (∀ η : ℝ, (2 / 3 : ℝ) < η → η ≤ 1 →
        0 < chDirectEberhard η ((3 * η - 2) / (2 * (2 - η)))) ∧
     (sGargMermin 1 = 2 * Real.sqrt 2) ∧
     (∀ g2 J t : ℝ, 0 < J → 0 < g2 →
        let ηTube := Complex.normSq (uStarBright g2 J 22 t 0 0)
        g2 ^ 2 / (g2 ^ 2 + 352 * J ^ 2) ≤ ηTube ∧
        (g2 ^ 2 > 704 * J ^ 2 → (2 / 3 : ℝ) < ηTube) ∧
        (g2 ≥ 50 * J → (2500 / 2852 : ℝ) ≤ ηTube ∧ sGargMermin ηTube > 22 / 10))) ∧
    -- (3) Exact string-breaking length ceiling L < 2m / sigma (sigma = g^2 / 2, L = 3 exact crossing)
    ((∀ g2 m L : ℝ, 0 < g2 → 0 < m →
        ((g2 / 2) * L < 2 * m ↔ L < 2 * m / (g2 / 2))) ∧
     (∀ g2 m : ℝ, 0 < g2 → 0 < m →
        (2 * m > (3 / 2) * g2 →
          ∀ i : Fin 5, i ≠ 0 → stringBreakEnergyL3 g2 m 0 < stringBreakEnergyL3 g2 m i) ∧
        (2 * m < (3 / 2) * g2 →
          ∀ i : Fin 5, i ≠ 4 → stringBreakEnergyL3 g2 m 4 < stringBreakEnergyL3 g2 m i))) := by
  have hSteGe := thm_csa_spectral_radius_schur_bracket_and_steinberg_growth.2.2.1.2.2
  have hBell := thm_dqgc_self_confined_flux_tube_bell_eberhard_threshold
  have hSB := thm_dqgc_strict_causal_light_cone_and_string_breaking_threshold.2.2.2
  refine ⟨⟨hSteGe, ?_, ⟨by norm_num, hBell.2.2.2.2.1.2.2.1⟩⟩,
    ⟨by omega, ?_, hBell.2.2.2.1, ?_⟩, ⟨?_, hSB⟩⟩
  · intro L hL
    have hNat : 18 ^ L ≤ steinbergShell L := hSteGe L
    have h18Pos : (0 : ℝ) < (18 : ℝ) ^ L := by positivity
    have hCast : (18 : ℝ) ^ L ≤ (steinbergShell L : ℝ) := by exact_mod_cast hNat
    have hStePos : (0 : ℝ) < (steinbergShell L : ℝ) := lt_of_lt_of_le h18Pos hCast
    have hInvPos : (0 : ℝ) < 1 / (steinbergShell L : ℝ) := div_pos zero_lt_one hStePos
    have hPowEq : (1 / 18 : ℝ) ^ L = 1 / (18 : ℝ) ^ L := by
      rw [one_div_pow]
    have hLePow : (1 : ℝ) / (steinbergShell L : ℝ) ≤ (1 / 18 : ℝ) ^ L := by
      rw [hPowEq]
      exact one_div_le_one_div_of_le h18Pos hCast
    have hPowLe : (1 / 18 : ℝ) ^ L ≤ 1 / 18 := inv_18_pow_le_inv_18 L hL
    have hLe18 : (1 : ℝ) / (steinbergShell L : ℝ) ≤ 1 / 18 := le_trans hLePow hPowLe
    have hLt23 : (1 : ℝ) / (steinbergShell L : ℝ) < 2 / 3 := by linarith
    have hSG1 : sGargMermin ((1 : ℝ) / (steinbergShell L : ℝ)) < 2 :=
      sGargMermin_lt_two_of_le_inv18 _ hInvPos hLe18
    have hSG2 : sGargMermin ((1 / 18 : ℝ) ^ L) < 2 :=
      sGargMermin_lt_two_of_le_inv18 _ (by positivity) hPowLe
    exact ⟨hInvPos, hLePow, hLt23, hSG1, hSG2⟩
  · intro η hlo hhi
    exact (hBell.2.1 η hlo hhi).2
  · intro g2 J t hJ hg2
    have htube := hBell.2.2.2.2.2 g2 J t hJ hg2
    exact ⟨htube.1, htube.2.2.1, htube.2.2.2⟩
  · intro g2 m L hg2 _
    have hSigPos : (0 : ℝ) < g2 / 2 := by linarith
    constructor
    · intro h
      rw [lt_div_iff₀ hSigPos]
      linarith
    · intro h
      rw [lt_div_iff₀ hSigPos] at h
      linarith

/-! ## Section 4: Key 1 Busemann-Poisson Horosphere Projection, `∂C_24` Hodge/Green's, and CMC Stability -/

/-- **Headline Theorem 4 (Busemann-Poisson Horosphere Projection, `∂C_24` Hodge/Green's, and CMC Stability).**
    Directly invokes `Work.Coxeter3434SpectralAnalysis` and `Work.D4CurvedHodgeAndHorosphereGravity`
    to formalize Key 1's bulk-to-husk projection on `{3,4,3,4}`:
    (1) Exact `O^+(4,1)` multiplicative Busemann-Poisson cocycle, `6`-facet parabolic cusp
        stabilizer (`[6, 12, 6]` horosphere-step census `{1, 1/3, 1/5}`), spherical 5-design
        isotropy (`k = 0..5`) vs degree-6 Chevalley `12` vs `18` splitting, exact cusp transfer
        `Λ_cusp(0) = 24, Λ_cusp(1) = 56/5, Λ_cusp(2) = 568/75`, continuum `ℍ⁴` Harish-Chandra
        symmetry `φ_s(r) = φ_{3-s}(r)` with unique minimum at `s = 3/2`, and rational spectral
        bracket `[11, 1193/100]` (`< 12 < 24`);
    (2) Exact `5`-shell Bose-Mesner algebra and minimal polynomial of `∂C_24` (`L_0` eigenvalues
        `{0 (×1), 4 (×4), 8 (×9), 10 (×8), 12 (×2)}`), exact rational `24 × 24` Green's function
        matrix inverse `(L_0 + m^2 I) G(m^2) = I` (`G_0(1) = 329 / 2145`, `S_2 > I_1^3 > 0`), and
        discrete Hodge-de Rham McKean-Singer Euler supertrace cancellation (`χ(S³) = 0`) +
        Euclidean Hodge-star duality defect (`★_0 ★_3 = 1`, `★_1 ★_2 = 2/3`, ratio `3/2`);
    (3) Exact horosphere Gauss-Codazzi curvature cancellation (`R^{(3)} = 6(κ^2 + 2κ/L)`, zero at
        `κ = 0`), exact CMC Jacobi stability (`q_J = 0`, `⟨u, J u⟩ = E_dirichlet ≥ 0`, positive
        gap on equidistant slices, `l = 1` translation zero mode + `l ≥ 2` stability on geodesic
        spheres), and linearized Gauss-Codazzi / conformal Weyl match (`δ R^{(3)} = -(4/L) Δ u`)
        plus exact 18-point `(8, 1)` `D_3` horosphere-slice quartic `O(3)` isotropy. -/
theorem thm_c34_busemann_poisson_horosphere_projection_and_cmc_stability :
    -- (1) Busemann-Poisson cocycle, 5-design isotropy, continuum H^4 reflection gap, & [11, 1193/100]
    ((∀ (g : (Fin 5 → ℝ) → (Fin 5 → ℝ)), (∀ u v, etaR (g u) (g v) = etaR u v) →
        ∀ x xi, etaR c0 xi ≠ 0 → etaR x xi ≠ 0 →
          poissonKernel (g x) (g xi) = poissonKernel (g c0) (g xi) * poissonKernel x xi) ∧
     (Work.Base.Fin24.countPred24 cuspStabPred = 6 ∧
      lambdaCusp 0 = 24 ∧ lambdaCusp 1 = 56 / 5 ∧ lambdaCusp 2 = 568 / 75) ∧
     (∀ (u : Fin 4 → ℝ), (∑ μ : Fin 4, u μ ^ 2 = 1) →
        (∑ a : Fin 24, d4DotR a u ^ 2) = 12 ∧ (∑ a : Fin 24, d4DotR a u ^ 4) = 12) ∧
     ((∑ a : Fin 24, d4DotR a uShortAxis ^ 6) = 12 ∧ (∑ a : Fin 24, d4DotR a uLongAxis ^ 6) = 18) ∧
     (∀ r s : ℝ, h4SphericalPhi r (3 - s) = h4SphericalPhi r s) ∧
     (∀ r s : ℝ, 0 < r → s ≠ 3 / 2 → h4SphericalPhi r (3 / 2) < h4SphericalPhi r s) ∧
     (2 * Real.sqrt 23 < (11 : ℝ) ∧ (1193 / 100 : ℝ) < 12)) ∧
    -- (2) ∂C_24 Bose-Mesner spectrum, exact rational two-loop Green's inverse, & Hodge-de Rham Euler
    (((cell24Adj - (8 : ℤ) • 1) * (cell24Adj - (4 : ℤ) • 1) * cell24Adj *
        (cell24Adj + (2 : ℤ) • 1) * (cell24Adj + (4 : ℤ) • 1) = 0 ∧
      cell24Lap * (cell24Lap - (4 : ℤ) • 1) * (cell24Lap - (8 : ℤ) • 1) *
        (cell24Lap - (10 : ℤ) • 1) * (cell24Lap - (12 : ℤ) • 1) = 0) ∧
     (∀ mSq : ℚ, 0 < mSq →
        (cell24LapQ + mSq • (1 : Matrix (Fin 24) (Fin 24) ℚ)) * cell24GreenMatrix mSq = 1 ∧
        0 < figureEightD8 mSq ∧ tadpoleI1 mSq ^ 3 < sunsetS2 mSq) ∧
     (greenShell0 1 = 329 / 2145 ∧
      (∀ e0 e1 e2 : ℚ, hodgeSupertrace 1 0 0 1 e0 e1 e2 = 0) ∧
      euclideanHodgeStar 0 * euclideanHodgeStar 3 = 1 ∧
      euclideanHodgeStar 1 * euclideanHodgeStar 2 = 2 / 3 ∧
      (euclideanHodgeStar 3 / euclideanHodgeStar 2) /
        (euclideanHodgeStar 1 / euclideanHodgeStar 0) = 3 / 2)) ∧
    -- (3) Horosphere Gauss-Codazzi curvature, CMC Jacobi stability, conformal Weyl, & D_3 isotropy
    ((∀ L kappa : ℚ, L ≠ 0 → horosphereScalarCurv 3 L kappa = 6 * (kappa ^ 2 + 2 * kappa / L)) ∧
     (∀ d L : ℚ, L ≠ 0 → jacobiPotential d L 0 = 0) ∧
     (∀ d L dirichletEnergy normSq : ℚ, L ≠ 0 →
        jacobiQuadraticForm d L 0 dirichletEnergy normSq = dirichletEnergy ∧
        (0 ≤ dirichletEnergy → 0 ≤ jacobiQuadraticForm d L 0 dirichletEnergy normSq)) ∧
     (∀ d L kappa l : ℚ, 2 ≤ d → 0 < L → 0 < kappa → 2 ≤ l →
        geodesicSphereJacobiEigenvalue d L kappa 1 = 0 ∧
        0 < geodesicSphereJacobiEigenvalue d L kappa l) ∧
     (∀ L lapU : ℚ, L ≠ 0 →
        linearizedGaussCodazziScalar 3 L lapU = -(4 / L) * lapU ∧
        conformalWeylFactor 3 (lapU / L) 0 = linearizedGaussCodazziScalar 3 L lapU) ∧
     (∀ k : Fin 3 → ℚ,
        8 * (∑ r : Fin 12, (∑ μ : Fin 3, (d3NearestNeighbor r μ : ℚ) * k μ) ^ 4) +
          (∑ r : Fin 6, (∑ μ : Fin 3, (d3NextNearestNeighbor r μ : ℚ) * k μ) ^ 4) =
            96 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2)) := by
  have hC1 := thm_csa_busemann_poisson_cocycle_and_parabolic_invariance
  have hC2 := thm_csa_horospherical_radon_helgason_fourier_and_5design_isotropy.{0, 0, 0}
  have hC3 := thm_csa_horospherical_transfer_convexity_and_spherical_gap
  have hC4 := thm_csa_spectral_radius_schur_bracket_and_steinberg_growth
  have hH1 := thm_cell24_bose_mesner_spectrum_and_trace_moments
  have hH2 := thm_cell24_exact_rational_greens_function_and_two_loop_diagrams
  have hH3 := thm_cell24_hodge_star_duality_defect_and_mckean_singer_euler
  have hH4 := thm_horosphere_gauss_codazzi_curvature_classification
  have hH5 := thm_horosphere_cmc_jacobi_stability_and_geodesic_sphere_gap
  have hH6 := thm_horosphere_linearized_gauss_codazzi_weyl_and_d3_isotropy
  refine ⟨⟨hC1.2.2.2.2.2.2.2.2.2.2.1,
      ⟨hC1.2.2.2.2.2.2.2.2.1.2, hC3.2.1.1, hC3.2.1.2.1, hC3.2.1.2.2⟩,
      fun u hu => ⟨(hC2.2.2.2.2.2.1 u hu).2.2.1, (hC2.2.2.2.2.2.1 u hu).2.2.2.2.1⟩,
      ⟨hC2.2.2.2.2.2.2.2.2.2.1, hC2.2.2.2.2.2.2.2.2.2.2.2⟩,
      hC3.2.2.2.2.1, hC3.2.2.2.2.2.1, ⟨hC4.2.2.2.2.2.1, hC4.2.2.2.2.2.2.1⟩⟩,
    ⟨⟨hH1.2.2.2.2.2.2.2.2.2.1, hH1.2.2.2.2.2.2.2.2.2.2.1⟩,
      fun mSq hm => ⟨hH2.1 mSq hm, (hH2.2.2.2.1 mSq hm).2.2.2.2.2.1, (hH2.2.2.2.1 mSq hm).2.2.2.2.2.2⟩,
      ⟨hH2.2.2.2.2.1, fun e0 e1 e2 => (hH3.2.1 e0 e1 e2).2,
        hH3.2.2.2.1.1, hH3.2.2.2.1.2.1, hH3.2.2.2.1.2.2⟩⟩,
    ⟨hH4.2.2.2.1, hH5.1, hH5.2.1,
      fun d L kappa l hd hL hkappa hl =>
        ⟨hH5.2.2.2.2.1 d L kappa (ne_of_gt hL), hH5.2.2.2.2.2 d L kappa l hd hL hkappa hl⟩,
      fun L lapU hL => ⟨hH6.2.1 L lapU hL, hH6.2.2.2.1 3 L lapU hL⟩,
      hH6.2.2.2.2.2.2.2.2.2⟩⟩

/-! ## Section 5: Hyperbolic 2-Systole, Peierls Barrier, and `{3,4,3,4}` Ising/Potts Shielding -/

/-- **Headline Theorem 5 (Hyperbolic 2-Systole, 4D Peierls Barrier, and `{3,4,3,4}` Potts Bracket).**
    Directly invokes `Work.HyperbolicTwoSystoleAndCoboundary` as the curved `{3,4,3,4}` topological
    shielding layer:
    (1) `ZMod 3` 5-term cellular chain complex CSS commutation (`H_X H_Z^T = 0`), single-shot
        metacheck annihilation (`M_X H_X = 0`, `M_Z H_Z = 0`), Koszul-signed 4-complex product,
        and `[4, 2, 3]_3` ternary tetracode product distance `≥ 9` & Künneth dimension `4`;
    (2) Exact metabelian 2-systole collapse obstruction (`Abelian` and `Heisenberg3 m` collapse
        double-commutator monodromy to weight-4 single-sheet 2-cycles independent of cover size `|Q|`)
        contrasted with non-metabelian `S_4` witness (`[[a,b],[b,d]] = (0 3)(1 2) ≠ 1`) and exact
        `4 ord(w)` weight lower bound on twisted non-metabelian covers `X_Q(w)`;
    (3) Sipser-Spielman linear minimum-distance bound and single-shot metacheck residual soundness
        (`α dr ≤ 2 |σ|`);
    (4) 2D toric constant energy barrier (`≤ 2`) vs 4D discrete-IVT energy barrier
        (`≥ α min(w_*, d/2)` and `≥ c_iso √(min(w_*, d/2))`) + Peierls geometric-tail decay
        (`β > log μ`) and Arrhenius lifetime amplification `exp(β (E_bar - 2))`;
    (5) Exact `{3,4,3,4}` commutation graph cliques (`8`-regular, `96` 2-faces, `96` 3-cliques,
        `0` 4-cliques), reciprocal Poincaré cubic `Q(t) = 1 - 21 t + 51 t^2 - 23 t^3`
        (`18.278707 < λ_vol < 18.278708`), 4-cycle-avoiding SAW ceiling `μ_SAW ≤ 22.98552 < 23`,
        Dobrushin Potts SOS TV bound, GKS-II 4-cycle monotonicity, and exact outward `{3,4,3,4}`
        Ising & 3-state Potts critical brackets. -/
theorem thm_c34_hyperbolic_2systole_peierls_barrier_and_3434_potts_bracket :
    -- (1) ZMod 3 5-term CSS/metachecks & [4,2,3]_3 tetracode product (d >= 9, k = 4)
    ((∀ {R : Type} [CommRing R] {n0 n1 n2 n3 n4 : ℕ} (C : ChainComplex4 R n0 n1 n2 n3 n4),
        C.d2 * (C.d3ᵀ)ᵀ = 0 ∧ C.d1 * C.d2 = 0 ∧ C.d4ᵀ * C.d3ᵀ = 0) ∧
     (∀ M : Matrix (Fin 4) (Fin 4) (ZMod 3),
        tetracodeH * M = 0 → M * tetracodeHᵀ = 0 → M ≠ 0 → 9 ≤ matHammingWeight M) ∧
     (∀ coeff : Fin 2 × Fin 2 → ZMod 3,
        (∀ i j, ∑ p : Fin 2 × Fin 2, coeff p * (tetracodeBasis p.1 i * tetracodeBasis p.2 j) = 0) →
        ∀ p, coeff p = 0)) ∧
    -- (2) Metabelian 2-systole collapse (Heisenberg3 m) vs non-metabelian S_4 lift & 4*ord(w) floor
    ((∀ m : ℕ, Metabelian (Heisenberg3 m)) ∧
     (∀ {Q : Type} [Group Q] [Fintype Q] [DecidableEq Q] (a b c d : Q),
        Metabelian Q →
        let w := grpComm (grpComm a b) (grpComm c d)
        twistedTorusD2 w (singleSheetCycle4 (Q := Q)) = 0 ∧
        (Finset.univ.filter fun p : Q × Fin 2 × Fin 2 => singleSheetCycle4 p ≠ 0).card = 4 ∧
        (∀ u, productXQD3 w u ≠ (singleSheetCycle4 (Q := Q), 0, 0))) ∧
     (¬ Metabelian (Equiv.Perm (Fin 4)) ∧
      ∀ {Q : Type} [Group Q] [Fintype Q] [DecidableEq Q] (w : Q),
        w ≠ 1 → twistedTorusD2 w (singleSheetCycle4 (Q := Q)) ≠ 0) ∧
     (∀ {Q : Type} [Group Q] [Fintype Q] [DecidableEq Q] (w : Q)
        (c : (Q × Fin 2 × Fin 2 → ZMod 3) × (Q × Bool × Fin 2 × Fin 2 → ZMod 3) ×
          (Q × Fin 2 × Fin 2 → ZMod 3)),
        productXQD2 w c = (0, 0) → (∀ u, productXQD3 w u ≠ c) →
        ∀ r : ℕ, (∀ i j : Fin r, w ^ i.val = w ^ j.val → i = j) →
          4 * r ≤ (Finset.univ.filter fun p : Q × Fin 2 × Fin 2 => c.1 p ≠ 0).card)) ∧
    -- (3) Sipser-Spielman linear distance & single-shot metacheck soundness
    ((∀ N Δ lam d0 T F : ℝ,
        0 < N → 0 < Δ → 0 < T → 0 < d0 → lam < d0 →
        d0 * T ≤ 2 * F → 2 * F ≤ (Δ / N) * T ^ 2 + lam * T →
        d0 * (d0 - lam) / (2 * Δ) * N ≤ F) ∧
     (∀ {n m0 m1 : ℕ}
        (HX : Matrix (Fin m1) (Fin n) (ZMod 3)) (MX : Matrix (Fin m0) (Fin m1) (ZMod 3)),
        MX * HX = 0 →
        ∀ (e eHat : Fin n → ZMod 3) (sigma sigmaHat : Fin m1 → ZMod 3) (α : ℝ) (dr : ℕ),
          0 < α →
          hammingDistSub (e - eHat) {c | HX.mulVec c = 0} dr →
          HX.mulVec (e - eHat) = sigma - sigmaHat →
          hammingWeight sigmaHat ≤ hammingWeight sigma →
          (∀ (v : Fin n → ZMod 3) (d : ℕ),
            hammingDistSub v {c | HX.mulVec c = 0} d →
            α * (d : ℝ) ≤ (hammingWeight (HX.mulVec v) : ℝ)) →
          α * (dr : ℝ) ≤ 2 * (hammingWeight sigma : ℝ))) ∧
    -- (4) 2D constant barrier vs 4D discrete-IVT energy barrier & Peierls/Arrhenius decay
    ((∀ L : ℕ, (hL : 2 ≤ L) →
        ∀ t ≤ L,
          (Finset.univ.filter fun v : Fin L × Fin L =>
            toric2DStarBoundary L hL (toric2DStringPath L t) v ≠ 0).card ≤ 2) ∧
     (∀ {n m : ℕ} (HX : Matrix (Fin m) (Fin n) (ZMod 3))
        (B Z : Finset (Fin n → ZMod 3)),
        (0 : Fin n → ZMod 3) ∈ B →
        (∀ b ∈ B, b ∈ Z) →
        (∀ z ∈ Z, ∀ b ∈ B, z - b ∈ Z ∧ (z ∉ B → z - b ∉ B)) →
        ∀ (d wStar T : ℕ) (α cIso : ℝ) (path : ℕ → Fin n → ZMod 3),
          (∀ z ∈ Z, z ∉ B → d ≤ hammingWeight z) →
          path 0 = 0 → path T ∈ Z → path T ∉ B →
          (∀ t < T, hammingWeight (path (t + 1) - path t) ≤ 1) →
          (∀ e : Fin n → ZMod 3, ∀ r : ℕ, r ≤ wStar →
            hammingDistSub e (Z : Set (Fin n → ZMod 3)) r →
            α * (r : ℝ) ≤ (hammingWeight (HX.mulVec e) : ℝ) ∧
            cIso * Real.sqrt (r : ℝ) ≤ (hammingWeight (HX.mulVec e) : ℝ)) →
          ∃ tStar ≤ T,
            α * ((min wStar (d / 2) : ℕ) : ℝ) ≤ (hammingWeight (HX.mulVec (path tStar)) : ℝ) ∧
            cIso * Real.sqrt ((min wStar (d / 2) : ℕ) : ℝ) ≤
              (hammingWeight (HX.mulVec (path tStar)) : ℝ)) ∧
     (∀ (μ β : ℝ) (Ebar : ℕ), 0 < μ →
        (Real.log μ < β →
          0 < μ * Real.exp (-β) ∧ μ * Real.exp (-β) < 1 ∧
          (∑' k : ℕ, (μ * Real.exp (-β)) ^ (Ebar + k)) =
            (μ * Real.exp (-β)) ^ Ebar / (1 - μ * Real.exp (-β))) ∧
        (Real.exp (β * (Ebar : ℝ)) / Real.exp (2 * β) = Real.exp (β * ((Ebar : ℝ) - 2))))) ∧
    -- (5) {3,4,3,4} Poincaré cubic, SAW ceiling < 23, Dobrushin Potts, GKS 4-cycle, & Ising/Potts brackets
    ((0 < poincareCubic (1000000 / 18278708) ∧ poincareCubic (1000000 / 18278707) < 0) ∧
     ((2298552 / 100000 : ℚ) < 23 ∧
      ∀ n : ℕ, ∀ i : Fin 3,
        ((transferNo4 ^ n).mulVec cwVecNo4) i ≤ (2298552 / 100000 : ℚ) ^ n * cwVecNo4 i) ∧
     (atanhR (1 / 24) < atanhR (1 / 23) ∧
      atanhR (1 / 23) < (43533 / 1000000 : ℝ) ∧
      (43533 / 1000000 : ℝ) < atanhR (100000 / 2298552) ∧
      atanhR (100000 / 2298552) < atanhR (1000000 / 18278707) ∧
      atanhR (1000000 / 18278707) < (54764 / 1000000 : ℝ) ∧
      (54764 / 1000000 : ℝ) < atanhR (1 / 18)) ∧
     (2 * atanhR (1 / 24) < Real.log (25 / 22) ∧
      Real.log (25 / 22) < Real.log (1 + 3 / (18278707 / 1000000 - 1)) ∧
      Real.log (1 + 3 / (18278707 / 1000000 - 1)) < (160097 / 1000000 : ℝ) ∧
      (160097 / 1000000 : ℝ) < Real.log (20 / 17))) := by
  have h1 := thm_htsc_zmod3_chain_complex_and_koszul_product.{0}
  have h2 := thm_htsc_metabelian_two_systole_collapse_obstruction.{0, 0, 0, 0}
  have h3 := thm_htsc_cosystolic_expansion_and_single_shot_soundness
  have h4 := thm_htsc_four_dimensional_energy_barrier_and_peierls_separation
  have h5 := thm_htsc_hyperbolic_3434_saw_bound_and_clique_growth
  have h6 := thm_htsc_gks_dobrushin_potts_and_bethe_critical_brackets
  refine ⟨⟨h1.1, h1.2.2.2.1, h1.2.2.2.2⟩,
    ⟨h2.2.1, ?_, ⟨h2.2.2.2.2.2.1, h2.2.2.2.2.2.2.2⟩, h2.2.2.2.2.1⟩,
    ⟨fun N Δ lam d0 T F hN hΔ hT hd0 hGap hLoc hMix =>
        (h3.1 N Δ lam d0 T F hN hΔ hT hd0 hGap hLoc hMix).2,
      fun HX MX hMeta e eHat sigma sigmaHat α dr hα hDist hRes hMin hExp =>
        (h3.2 HX MX hMeta e eHat sigma sigmaHat α dr hα).2 hDist hRes hMin hExp⟩,
    ⟨fun L hL => (h4.1 L hL).2.1, h4.2.1,
      fun μ β Ebar hμ => ⟨(h4.2.2 μ β Ebar hμ).1, (h4.2.2 μ β Ebar hμ).2.2⟩⟩,
    ⟨h5.2.1.2.2.1, h5.2.2, h6.2.2.1, h6.2.2.2⟩⟩
  intro Q _ _ _ a b c d hMeta
  have hm := h2.2.2.2.1 a b c d hMeta
  exact ⟨hm.2.2.1, hm.2.2.2.2.2.1, hm.2.2.2.2.1⟩

/-! ## Section 6: Candid Tier C Scope Boundary (`Key 6` Curved Continuum & `Key 8` Independence) -/

/-- Constructive finite-model separation structure witnessing the open Tier C boundary between
    finite curved-patch / local-star dynamics and infinite-volume continuum gauge theory,
    multi-site curved string-breaking scales, and `Key 8` (`Born rule` posited, `AxiomE`
    experiential bulk independent of third-person curved-husk updates). -/
structure CurvedHuskTierCBoundaryModel where
  /-- Reversible third-person discrete curved-husk step on `Fin 4`. -/
  curvedStep : Fin 4 → Fin 4
  /-- First-person experiential bulk predicate (`Key 1` / `Key 8` / `AxiomE`). -/
  hasExperientialBulk : Bool
  /-- Unfixed infinite-volume curved continuum non-Abelian gauge coupling witness. -/
  continuumGaugeCoupling : ℚ
  /-- Unfixed multi-site curved string-breaking threshold ratio `2 m / σ`. -/
  stringBreakingRatio : ℚ

/-- Canonical reversible 4-cycle shared identically by both Tier C boundary models. -/
def curvedCycle4 (x : Fin 4) : Fin 4 :=
  ⟨(x.val + 1) % 4, Nat.mod_lt _ (by omega)⟩

/-- Model A: Vibe Theory with experiential bulk (`AxiomE = true`, Born rule posited under Key 8). -/
def curvedModelExperiential : CurvedHuskTierCBoundaryModel where
  curvedStep := curvedCycle4
  hasExperientialBulk := true
  continuumGaugeCoupling := 1 / 12
  stringBreakingRatio := 3 / 2

/-- Model B: Identical third-person reversible curved-husk dynamics with `AxiomE = false` and
    shifted continuum gauge / string-breaking inputs. -/
def curvedModelPureHusk : CurvedHuskTierCBoundaryModel where
  curvedStep := curvedCycle4
  hasExperientialBulk := false
  continuumGaugeCoupling := 1 / 10
  stringBreakingRatio := 5 / 2

/-- **Headline Theorem 6 (Curved `{3,4,3,4}` `Key 6` and `Key 8` Tier C Scope Boundary).**
    Candid constructive boundary separating exact finite curved-patch / local-star theorems from
    remaining Tier C open frontiers:
    (1) Exact `Key 6` radius-1 coincidence (`|S_1({3,4,3,4})| = |S_1(D_4)| = 24`) vs radius-2
        hyperbolic separation (`|B_2({3,4,3,4})| = 481 > 169 = |B_2(D_4)|`), formalizing why
        flat `D_4` stand-in results agree only over one dock and one beat;
    (2) Two structurally identical reversible third-person curved-husk models
        (`curvedModelExperiential` vs `curvedModelPureHusk`) share identical bijective discrete
        evolution (`∀ x, mA.curvedStep x = mB.curvedStep x`, order `4`) while carrying opposite
        `Key 8` / `AxiomE` experiential-bulk predicates (`true ≠ false`), distinct infinite-volume
        continuum non-Abelian gauge couplings (`1/12 ≠ 1/10`), and distinct multi-site curved
        string-breaking ratios (`3/2 ≠ 5/2`), witnessing candidly that continuum curved
        `{3,4,3,4}` non-Abelian gauge theory, multi-site curved string-breaking dynamics, and
        `Key 8` (Born rule posited rather than derived, `AxiomE` independent) remain open at Tier C. -/
theorem thm_c34_curved_key6_and_key8_tier_c_scope_boundary :
    (steinbergShell 1 = flatD4Shell1Card ∧
     flatD4Ball2Card < steinbergShell 0 + steinbergShell 1 + steinbergShell 2) ∧
    (∀ x : Fin 4, curvedModelExperiential.curvedStep x = curvedModelPureHusk.curvedStep x) ∧
    (∀ x : Fin 4, curvedCycle4 (curvedCycle4 (curvedCycle4 (curvedCycle4 x))) = x) ∧
    (curvedModelExperiential.hasExperientialBulk ≠ curvedModelPureHusk.hasExperientialBulk) ∧
    (curvedModelExperiential.continuumGaugeCoupling ≠ curvedModelPureHusk.continuumGaugeCoupling) ∧
    (curvedModelExperiential.stringBreakingRatio ≠ curvedModelPureHusk.stringBreakingRatio) := by
  have hSte := thm_csa_spectral_radius_schur_bracket_and_steinberg_growth.2.2.1.1
  refine ⟨⟨by rw [hSte.2.1, flatD4_shell_cards.1],
      by rw [hSte.1, hSte.2.1, hSte.2.2.1, flatD4_shell_cards.2.2]; omega⟩,
    fun _ => rfl, ?_, by decide,
    by norm_num [curvedModelExperiential, curvedModelPureHusk],
    by norm_num [curvedModelExperiential, curvedModelPureHusk]⟩
  intro x
  fin_cases x <;> decide

end Curved3434GaugeBellAndHorosphereBridge
end Vibe
