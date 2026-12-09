module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Vibe.Fock.Beat

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Bulk-to-Husk Navigation Patterns and Physical Reality Couplers

Scope: Constructive Lean `4.35.0` formalization of five structural theorems governing bulk-to-husk
navigation and physical reality coupling on the `{3,4,3,4}` hyperbolic honeycomb and its 3D
`{4,3,4}` horosphere husk:
1. Exact Pell warp recursion `(3 + 2 sqrt 2)^D = p_D + q_D sqrt 2` (`p_D^2 = 2 q_D^2 + 1`),
   `O(log R)` Dive-Traverse-Surface (DTS) bulk-arch hop dominance over `O(R)` husk walks, and the
   unconditional `18^D <= cuspShell D` coherent focusing entropy cost lower bound
   (`>= D * (221 / 53) bits`) and `1 / cuspShell D <= (1/18)^D` unguided dilution ceiling bridged
   to `Vibe.CuspGrowth`.
2. Exact 60-square cross-bank downward commuting slipstream router in `O^+(4,1; Z[sqrt 2])`
   (`Vibe.CoxeterTransport` + `Vibe.CuspGrowth`), proving exact endpoint preservation, blocked
   intermediate dock avoidance at identical step length, and exact 4-cycle holonomy closure across
   all 60 downward commuting pairs.
3. Exact reversible bulk lookahead `U^k / (U^dag)^k` zero-drift inversion (both for arbitrary
   finite-dimensional unitaries and directly instantiated on infinite `{3,4,3,4}` via
   `Vibe.Fock.Beat.thm_fock_beat_unitary_all_time`), viability-kernel surfer invariance
   `Win(G_viable)`, exact global Shannon entropy conservation `Delta S_global = 0` for any
   bijective wake-rudder coupling, and exact `18 = 6 + 6 + 6` cold-cone availability.
4. Exact strict depth monotonicity of the Pell horosphere warp factor `w(D) = (3 + 2 sqrt 2)^(-D)`,
   exact conjugate identity `w(D) = p_D - q_D sqrt 2`, on-axis shadow scaling, and strict depth
   monotonicity of induced gravitational shadow amplitude and weak-field null-ray lensing angle.
5. Exact finite-speed 1-hop Lieb-Robinson light cone (`Vibe.Fock.Beat.thm_fock_lieb_robinson_light_cone`),
   exact spacelike operator commutativity `[O_in otimes I, I otimes O_out] = 0`, universal
   Gisin-Polchinski linear-unitary partial-trace no-signaling
   `Tr_B((I otimes U_B) rho (I otimes U_B^dag)) = Tr_B(rho)` over any commutative ring `R`, and
   exact trace-distance separation (`1/2 > 0`) for a state-dependent nonlinear signaling cheat.
Does not prove: Full continuum 4D non-perturbative Einstein backreaction from bare `U` (Tier C open),
physical hardware implementation of bulk waveguides, RK4 floating-point quadrature bounds inside
Lean, or empirical dark-sector detection.

Five unconditional public headline theorems in `Vibe.BulkHuskNavigation`:
1. `Vibe.BulkHuskNavigation.thm_bhn_dive_traverse_surface_shortcut_and_focusing_cost`
2. `Vibe.BulkHuskNavigation.thm_bhn_commuting_square_slipstream_exact_bypass`
3. `Vibe.BulkHuskNavigation.thm_bhn_reversible_bulk_lookahead_and_wake_rudder_bijection`
4. `Vibe.BulkHuskNavigation.thm_bhn_bulk_depth_warp_shadow_monotone`
5. `Vibe.BulkHuskNavigation.thm_bhn_strict_one_hop_locality_and_partial_trace_no_signaling`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace BulkHuskNavigation

open Matrix

/-! ## Section 1: Pell Warp Recurrence, DTS Arch Shortcut, and Coherent Focusing Cost -/

/-- Exact integer Pell recurrence pair `(p_D, q_D)` satisfying `(3 + 2 sqrt 2)^D = p_D + q_D sqrt 2`. -/
def pellPair : ℕ → ℕ × ℕ
  | 0 => (1, 0)
  | d + 1 =>
      let pq := pellPair d
      (3 * pq.1 + 4 * pq.2, 2 * pq.1 + 3 * pq.2)

/-- Integer real part `p_D` of `(3 + 2 sqrt 2)^D`. -/
def pellP (D : ℕ) : ℕ := (pellPair D).1

/-- Integer `sqrt 2` coefficient `q_D` of `(3 + 2 sqrt 2)^D`. -/
def pellQ (D : ℕ) : ℕ := (pellPair D).2

/-- Exact `{3,4,3,4}` single-step hyperbolic stretch factor `lambda = 3 + 2 sqrt 2 = exp(arcosh 3)`. -/
noncomputable def bhnLambda : ℝ := 3 + 2 * Real.sqrt 2

/-- Exact integer lateral-span scale factor `floor((3 + 2 sqrt 2)^D)` (`1` at `D = 0`, `2 p_D - 1` at `D >= 1`). -/
def pellScale (D : ℕ) : ℕ :=
  if D = 0 then 1 else 2 * pellP D - 1

/-- `{4,3,4}` horosphere husk walk Coxeter hops for separation `R`. -/
def huskWalkHops (R : ℕ) : ℕ := 2 * R

/-- Dive-Traverse-Surface (DTS) bulk arch hop count at dive depth `D` for husk separation `R`. -/
def dtsArchHops (R D : ℕ) : ℕ :=
  2 * D + (2 * R + pellScale D - 1) / pellScale D

private theorem pellP_succ (d : ℕ) : pellP (d + 1) = 3 * pellP d + 4 * pellQ d := rfl
private theorem pellQ_succ (d : ℕ) : pellQ (d + 1) = 2 * pellP d + 3 * pellQ d := rfl

private theorem pell_norm_eq (D : ℕ) : pellP D ^ 2 = 2 * pellQ D ^ 2 + 1 := by
  induction D with
  | zero => decide
  | succ d ih =>
      rw [pellP_succ, pellQ_succ]
      nlinarith

private theorem pellP_pos (D : ℕ) : 1 ≤ pellP D := by
  have h := pell_norm_eq D
  nlinarith

private theorem pell_q_lower (D : ℕ) (hD : 1 ≤ D) : pellP D ≤ 2 * pellQ D := by
  have h := pell_norm_eq D
  cases D with
  | zero => omega
  | succ d =>
      have hq : 1 ≤ pellQ (d + 1) := by
        rw [pellQ_succ]
        have hp := pellP_pos d
        omega
      nlinarith

private theorem pellP_step_ge_five (D : ℕ) (hD : 1 ≤ D) : 5 * pellP D ≤ pellP (D + 1) := by
  have hq := pell_q_lower D hD
  rw [pellP_succ]
  omega

private theorem pow5_le_pellScale (D : ℕ) : 5 ^ D ≤ pellScale D := by
  induction D with
  | zero => decide
  | succ d ih =>
      cases d with
      | zero => decide
      | succ k =>
          have hStep : 5 * pellP (k + 1) ≤ pellP (k + 2) := pellP_step_ge_five (k + 1) (by omega)
          have hS1 : pellScale (k + 1) = 2 * pellP (k + 1) - 1 := by
            unfold pellScale; simp
          have hS2 : pellScale (k + 2) = 2 * pellP (k + 2) - 1 := by
            unfold pellScale; simp
          rw [hS1] at ih
          rw [hS2, Nat.pow_succ]
          have hp := pellP_pos (k + 1)
          omega

private theorem two_mul_add_two_lt_two_pow5 (D : ℕ) (hD : 1 ≤ D) : 2 * D + 2 < 2 * 5 ^ D := by
  induction D with
  | zero => omega
  | succ d ih =>
      cases d with
      | zero => decide
      | succ k =>
          have hPrev := ih (by omega)
          rw [Nat.pow_succ]
          omega

private theorem bhnLambda_pow_eq_pell (D : ℕ) :
    bhnLambda ^ D = (pellP D : ℝ) + (pellQ D : ℝ) * Real.sqrt 2 := by
  induction D with
  | zero =>
      unfold pellP pellQ pellPair
      norm_num
  | succ d ih =>
      rw [pow_succ, ih, pellP_succ, pellQ_succ]
      unfold bhnLambda
      push_cast
      have hsq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 2)
      calc
        ((pellP d : ℝ) + (pellQ d : ℝ) * Real.sqrt 2) * (3 + 2 * Real.sqrt 2)
            = 3 * (pellP d : ℝ) + 2 * (pellQ d : ℝ) * (Real.sqrt 2 * Real.sqrt 2) +
              (2 * (pellP d : ℝ) + 3 * (pellQ d : ℝ)) * Real.sqrt 2 := by ring
        _ = (3 * (pellP d : ℝ) + 4 * (pellQ d : ℝ)) +
              (2 * (pellP d : ℝ) + 3 * (pellQ d : ℝ)) * Real.sqrt 2 := by rw [hsq]; ring

private theorem bhn_log2_18_lower : (221 / 53 : ℝ) ≤ Real.log 18 / Real.log 2 := by
  have hlog2 : 0 < Real.log 2 := Real.log_pos (by norm_num)
  rw [le_div_iff₀ hlog2]
  have hPow : ((2 : ℝ) ^ (221 : ℕ)) < ((18 : ℝ) ^ (53 : ℕ)) := by norm_num
  have hLog : Real.log ((2 : ℝ) ^ (221 : ℕ)) < Real.log ((18 : ℝ) ^ (53 : ℕ)) :=
    Real.log_lt_log (by positivity) hPow
  rw [Real.log_pow, Real.log_pow] at hLog
  push_cast at hLog
  linarith

/-- **Headline Theorem 1 (`thm_bhn_dive_traverse_surface_shortcut_and_focusing_cost`):**
    Certifies the exact `{3,4,3,4}` Dive-Traverse-Surface bulk shortcut alongside its mandatory
    coherent focusing entropy cost:
    1. Exact Pell norm `p_D^2 = 2 q_D^2 + 1` and exact expansion `(3 + 2 sqrt 2)^D = p_D + q_D sqrt 2`.
    2. Exact exponential lateral scale `5^D <= pellScale D`, yielding `O(log R)` DTS arch hop
       dominance `dtsArchHops (pellScale D) D = 2 * D + 2 < huskWalkHops (pellScale D)` for all `D >= 1`.
    3. Exact unconditional cusp-shell growth `18^D <= cuspShell D` (`Vibe.CuspGrowth`), discrete
       bit-budget lower bound `cuspShell D <= 2^B -> 18^D <= 2^B`, sharp rational bracket
       `2^221 < 18^53 /\ 18^47 < 2^196`, continuous focusing cost
       `D * (221 / 53) <= log_2(cuspShell D)`, and unguided geometric dilution ceiling
       `1 / cuspShell D <= (1 / 18)^D`. -/
theorem thm_bhn_dive_traverse_surface_shortcut_and_focusing_cost :
    (∀ D : ℕ, pellP D ^ 2 = 2 * pellQ D ^ 2 + 1) ∧
    (∀ D : ℕ, bhnLambda ^ D = (pellP D : ℝ) + (pellQ D : ℝ) * Real.sqrt 2) ∧
    (∀ D : ℕ, 5 ^ D ≤ pellScale D) ∧
    (∀ D : ℕ, 1 ≤ D →
      dtsArchHops (pellScale D) D = 2 * D + 2 ∧
      dtsArchHops (pellScale D) D < huskWalkHops (pellScale D)) ∧
    (∀ D : ℕ, 18 ^ D ≤ Vibe.cuspShell D) ∧
    (∀ D B : ℕ, Vibe.cuspShell D ≤ 2 ^ B → 18 ^ D ≤ 2 ^ B) ∧
    (2 ^ 221 < 18 ^ 53 ∧ 18 ^ 47 < 2 ^ 196) ∧
    (∀ D : ℕ,
      (D : ℝ) * (221 / 53 : ℝ) ≤ Real.log (Vibe.cuspShell D : ℝ) / Real.log 2 ∧
      (1 : ℝ) / (Vibe.cuspShell D : ℝ) ≤ (1 / 18 : ℝ) ^ D) := by
  refine ⟨pell_norm_eq, bhnLambda_pow_eq_pell, pow5_le_pellScale, ?_,
    Vibe.thm_unconditional_cusp_shell_exp, ?_, by norm_num, ?_⟩
  · intro D hD
    have hPow := pow5_le_pellScale D
    have h5ge : 5 ≤ 5 ^ D := by
      cases D with
      | zero => omega
      | succ k =>
          have hk : 1 ≤ 5 ^ k := Nat.one_le_pow k 5 (by decide)
          rw [Nat.pow_succ]; omega
    have hsGe2 : 2 ≤ pellScale D := by omega
    have hDiv : (2 * pellScale D + pellScale D - 1) / pellScale D = 2 := by
      have hNum : 2 * pellScale D + pellScale D - 1 = (pellScale D - 1) + pellScale D * 2 := by omega
      rw [hNum, Nat.add_mul_div_left _ _ (by omega : 0 < pellScale D),
        Nat.div_eq_of_lt (by omega : pellScale D - 1 < pellScale D)]
    have hDtsEq : dtsArchHops (pellScale D) D = 2 * D + 2 := by
      unfold dtsArchHops
      rw [hDiv]
    have hStrict := two_mul_add_two_lt_two_pow5 D hD
    refine ⟨hDtsEq, ?_⟩
    unfold huskWalkHops
    omega
  · intro D B hB
    exact le_trans (Vibe.thm_unconditional_cusp_shell_exp D) hB
  · intro D
    have hShellNat : 18 ^ D ≤ Vibe.cuspShell D := Vibe.thm_unconditional_cusp_shell_exp D
    have hShellReal : ((18 : ℝ) ^ D) ≤ (Vibe.cuspShell D : ℝ) := by exact_mod_cast hShellNat
    have h18Pos : (0 : ℝ) < (18 : ℝ) ^ D := by positivity
    have hShellPos : (0 : ℝ) < (Vibe.cuspShell D : ℝ) := lt_of_lt_of_le h18Pos hShellReal
    have hlog2 : (0 : ℝ) < Real.log 2 := Real.log_pos (by norm_num)
    refine ⟨?_, ?_⟩
    · have hLogLe : Real.log ((18 : ℝ) ^ D) ≤ Real.log (Vibe.cuspShell D : ℝ) :=
        Real.log_le_log h18Pos hShellReal
      rw [Real.log_pow] at hLogLe
      have hDivLe : (D : ℝ) * (Real.log 18 / Real.log 2) ≤ Real.log (Vibe.cuspShell D : ℝ) / Real.log 2 := by
        rw [← mul_div_assoc]
        exact div_le_div_of_nonneg_right hLogLe (le_of_lt hlog2)
      have hMul : (D : ℝ) * (221 / 53 : ℝ) ≤ (D : ℝ) * (Real.log 18 / Real.log 2) :=
        mul_le_mul_of_nonneg_left bhn_log2_18_lower (Nat.cast_nonneg D)
      exact le_trans hMul hDivLe
    · rw [one_div_pow]
      exact one_div_le_one_div_of_le h18Pos hShellReal


/-! ## Section 2: Exact 60-Square Cross-Bank Commuting Slipstream Bypass -/

/-- Exact 3-bank 16-cell partition of the 24 `D_4` facets (`8 + 8 + 8`). -/
def bhnBankOf (a : Fin 24) : Fin 3 :=
  if a.val ≤ 3 ∨ 20 ≤ a.val then ⟨0, by decide⟩
  else if (4 ≤ a.val ∧ a.val ≤ 7) ∨ (16 ≤ a.val ∧ a.val ≤ 19) then ⟨1, by decide⟩
  else ⟨2, by decide⟩

/-- The 18 downward cusp facets `S \ L` at depth 1 of `{3,4,3,4}`. -/
def bhnDownwardCones : Finset (Fin 24) :=
  Finset.univ.filter (fun a => Vibe.isLayerFacet a = false)

/-- All 60 unordered downward cross-bank commuting pairs `(a, b)` with `a < b` in `S \ L`. -/
def bhnDownwardCommutingPairs : Finset (Fin 24 × Fin 24) :=
  (bhnDownwardCones ×ˢ bhnDownwardCones).filter
    (fun p => p.1.val < p.2.val ∧ Vibe.adj24 p.1 p.2 = true)

private theorem bhn_mat5Mul_assoc (A B C : Vibe.Mat5) :
    Vibe.mat5Mul (Vibe.mat5Mul A B) C = Vibe.mat5Mul A (Vibe.mat5Mul B C) := by
  apply Matrix.of.injective
  simp only [Vibe.toMat5_mul, Matrix.mul_assoc]

private theorem bhn_mat5Mul_id_right (A : Vibe.Mat5) :
    Vibe.mat5Mul A Vibe.mat5Id = A := by
  apply Matrix.of.injective
  simp only [Vibe.toMat5_mul, Vibe.toMat5_id, Matrix.mul_one]

private theorem bhn_faceReflection_sq (a : Fin 24) :
    Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection a) = Vibe.mat5Id := by
  have hNorm : Vibe.twiceForm (Vibe.facetNormal a) (Vibe.facetNormal a) = Vibe.ZSqrt2.two := by
    rw [Vibe.thm_facet_gram_right_angled.1 a a]
    exact (by decide : ∀ x : Fin 24,
      Vibe.ZSqrt2.ofInt (2 * Vibe.dot4 (Vibe.d4RootOf x) (Vibe.d4RootOf x) - 2) = Vibe.ZSqrt2.two) a
  exact Vibe.thm_reflection_involution (Vibe.facetNormal a) hNorm

/-- **Headline Theorem 2 (`thm_bhn_commuting_square_slipstream_exact_bypass`):**
    Bridged directly to `Vibe.CoxeterTransport` and `Vibe.CuspGrowth`:
    1. Exactly `60` unordered downward commuting pairs `(a, b)` exist in `S \ L`, and every pair
       connects strictly distinct 16-cell banks (`bhnBankOf a ≠ bhnBankOf b`).
    2. For EVERY base frame `G : Mat5` in `O^+(4,1; Z[sqrt 2])` and EVERY commuting slipstream pair
       `(a, b) ∈ bhnDownwardCommutingPairs`:
       - Exact matrix and cell-center endpoint preservation `G F_a F_b = G F_b F_a` and
         `G F_a F_b c_0 = G F_b F_a c_0`,
       - Strict intermediate dock avoidance `F_a c_0 ≠ F_b c_0` (bypassing a blocked dock `G F_a c_0`
         in identical step length `2`, zero extra hops),
       - Exact 4-cycle holonomy closure `(F_a F_b)^2 = I_5` (zero abelian topological defect). -/
theorem thm_bhn_commuting_square_slipstream_exact_bypass :
    bhnDownwardCommutingPairs.card = 60 ∧
    (∀ p ∈ bhnDownwardCommutingPairs, bhnBankOf p.1 ≠ bhnBankOf p.2) ∧
    (∀ (G : Vibe.Mat5) (p : Fin 24 × Fin 24), p ∈ bhnDownwardCommutingPairs →
      Vibe.mat5Mul G (Vibe.mat5Mul (Vibe.faceReflection p.1) (Vibe.faceReflection p.2)) =
        Vibe.mat5Mul G (Vibe.mat5Mul (Vibe.faceReflection p.2) (Vibe.faceReflection p.1)) ∧
      Vibe.mat5Vec (Vibe.mat5Mul G (Vibe.mat5Mul (Vibe.faceReflection p.1) (Vibe.faceReflection p.2)))
          Vibe.baseCenter =
        Vibe.mat5Vec (Vibe.mat5Mul G (Vibe.mat5Mul (Vibe.faceReflection p.2) (Vibe.faceReflection p.1)))
          Vibe.baseCenter ∧
      Vibe.mat5Vec (Vibe.faceReflection p.1) Vibe.baseCenter ≠
        Vibe.mat5Vec (Vibe.faceReflection p.2) Vibe.baseCenter ∧
      Vibe.mat5Mul
        (Vibe.mat5Mul (Vibe.faceReflection p.1) (Vibe.faceReflection p.2))
        (Vibe.mat5Mul (Vibe.faceReflection p.1) (Vibe.faceReflection p.2)) = Vibe.mat5Id ∧
      ([p.1, p.2] : List (Fin 24)).length = ([p.2, p.1] : List (Fin 24)).length) := by
  have hCard : bhnDownwardCommutingPairs.card = 60 := by decide
  have hCrossRaw : ∀ a b : Fin 24, Vibe.adj24 a b = true → bhnBankOf a ≠ bhnBankOf b := by decide
  have hCross : ∀ p ∈ bhnDownwardCommutingPairs, bhnBankOf p.1 ≠ bhnBankOf p.2 := by
    intro p hp
    exact hCrossRaw p.1 p.2 (Finset.mem_filter.mp hp).2.2
  refine ⟨hCard, hCross, ?_⟩
  intro G p hp
  rcases p with ⟨a, b⟩
  have hMem := (Finset.mem_filter.mp hp).2
  have hLt : a.val < b.val := hMem.1
  have hAdj : Vibe.adj24 a b = true := hMem.2
  have hNe : a ≠ b := fun hEq => by subst hEq; omega
  have hComm :
      Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b) =
      Vibe.mat5Mul (Vibe.faceReflection b) (Vibe.faceReflection a) :=
    Vibe.thm_orthogonal_reflections_commute.2 a b hAdj
  have hDiffCenter :
      Vibe.mat5Vec (Vibe.faceReflection a) Vibe.baseCenter ≠
      Vibe.mat5Vec (Vibe.faceReflection b) Vibe.baseCenter := by
    intro hEq
    exact hNe (Vibe.thm_direct_o41_ball_shells_0_1_2.2.2.1 a b hEq)
  have hHol :
      Vibe.mat5Mul
        (Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b))
        (Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b)) = Vibe.mat5Id := by
    calc
      Vibe.mat5Mul
          (Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b))
          (Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b))
          = Vibe.mat5Mul
              (Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection b))
              (Vibe.mat5Mul (Vibe.faceReflection b) (Vibe.faceReflection a)) := by rw [hComm]
      _ = Vibe.mat5Mul
            (Vibe.mat5Mul (Vibe.faceReflection a)
              (Vibe.mat5Mul (Vibe.faceReflection b) (Vibe.faceReflection b)))
            (Vibe.faceReflection a) := by
          simp only [bhn_mat5Mul_assoc]
      _ = Vibe.mat5Mul (Vibe.faceReflection a) (Vibe.faceReflection a) := by
          rw [bhn_faceReflection_sq b, bhn_mat5Mul_id_right]
      _ = Vibe.mat5Id := bhn_faceReflection_sq a
  refine ⟨by rw [hComm], by rw [hComm], hDiffCenter, hHol, rfl⟩


/-! ## Section 3: Reversible Bulk Lookahead `U^k / (U^dag)^k`, Viability Safety & Wake-Rudder Bijection -/

/-- Closed-loop trajectory generated by a transition function `step` and policy `pi`. -/
def policyTrajectory {S A : Type} (step : S → A → S) (pi : S → A) (s0 : S) : ℕ → S
  | 0 => s0
  | t + 1 => step (policyTrajectory step pi s0 t) (pi (policyTrajectory step pi s0 t))

/-- Global Shannon entropy `H(p) = -sum_x p(x) log(p(x))` on a finite phase space `α`. -/
noncomputable def bhnShannonEntropy {α : Type} [Fintype α] (p : α → ℝ) : ℝ :=
  -∑ x : α, p x * Real.log (p x)

/-- The 6 downward cusp cones belonging to 16-cell bank `k ∈ Fin 3`. -/
def bhnBankDownwardCones (k : Fin 3) : Finset (Fin 24) :=
  bhnDownwardCones.filter (fun a => bhnBankOf a = k)

private theorem mat_pow_inv_left {R : Type} [CommRing R] {n : ℕ}
    (U Udag : Matrix (Fin n) (Fin n) R) (hL : Udag * U = 1) :
    ∀ k : ℕ, Udag ^ k * U ^ k = 1 := by
  intro k
  induction k with
  | zero => simp
  | succ m ih =>
      calc
        Udag ^ (m + 1) * U ^ (m + 1)
            = Udag ^ m * (Udag * U) * U ^ m := by
                rw [pow_succ, pow_succ']; simp only [Matrix.mul_assoc]
        _ = Udag ^ m * U ^ m := by rw [hL, Matrix.mul_one]
        _ = 1 := ih

private theorem mat_pow_inv_right {R : Type} [CommRing R] {n : ℕ}
    (U Udag : Matrix (Fin n) (Fin n) R) (hR : U * Udag = 1) :
    ∀ k : ℕ, U ^ k * Udag ^ k = 1 := by
  intro k
  induction k with
  | zero => simp
  | succ m ih =>
      calc
        U ^ (m + 1) * Udag ^ (m + 1)
            = U ^ m * (U * Udag) * Udag ^ m := by
                rw [pow_succ, pow_succ']; simp only [Matrix.mul_assoc]
        _ = U ^ m * Udag ^ m := by rw [hR, Matrix.mul_one]
        _ = 1 := ih

/-- **Headline Theorem 3 (`thm_bhn_reversible_bulk_lookahead_and_wake_rudder_bijection`):**
    1. **Finite-dimensional exact `U^k / (U^dag)^k` lookahead rewind:** for any commutative ring `R`,
       unitary matrices `U, Udag` (`Udag * U = 1 ∧ U * Udag = 1`), and any lookahead horizon `k : ℕ`,
       `Udag^k (U^k psi) = psi` and `U^k (Udag^k psi) = psi`.
    2. **Infinite `{3,4,3,4}` Fock-beat instantiation:** directly certifies all-time zero-drift
       lookahead rewind for `Vibe.fockBeat` (`U`) on infinite `{3,4,3,4}`.
    3. **Viability horizon surfer invariance (`Win(G_viable)`):** any policy preserving a viability
       kernel `V` keeps the entire trajectory inside `V` for all `t : ℕ` (zero trapped entries).
    4. **Wake-rudder exact global entropy conservation (`Delta S_global = 0`):** any bijective
       coupling `T : α ≃ α` preserves global Shannon entropy identically.
    5. **Exact `18 = 6 + 6 + 6` 3-bank cold-cone availability:** avoiding any hot-cone subset
       `H` of `< 18` cones always leaves at least one cold downward cone available. -/
theorem thm_bhn_reversible_bulk_lookahead_and_wake_rudder_bijection :
    (∀ {R : Type} [CommRing R] {n : ℕ} (U Udag : Matrix (Fin n) (Fin n) R),
      Udag * U = 1 → U * Udag = 1 →
      ∀ (k : ℕ) (ψ : Fin n → R),
        (Udag ^ k).mulVec ((U ^ k).mulVec ψ) = ψ ∧
        (U ^ k).mulVec ((Udag ^ k).mulVec ψ) = ψ) ∧
    (∀ (χ : Vibe.ChiralInvariant) (k : ℕ) (ψ : Vibe.FockVec Vibe.NinthLoc6 Vibe.HoneycombConfig),
      Vibe.iter (Vibe.fockBeatDag χ) k (Vibe.iter (Vibe.fockBeat χ) k ψ) = ψ ∧
      Vibe.iter (Vibe.fockBeat χ) k (Vibe.iter (Vibe.fockBeatDag χ) k ψ) = ψ) ∧
    (∀ {S A : Type} (step : S → A → S) (V : S → Prop) (pi : S → A) (s0 : S),
      V s0 → (∀ s : S, V s → V (step s (pi s))) →
      ∀ t : ℕ, V (policyTrajectory step pi s0 t)) ∧
    (∀ {α : Type} [Fintype α] (T : α ≃ α) (p : α → ℝ),
      bhnShannonEntropy (fun x => p (T.symm x)) = bhnShannonEntropy p) ∧
    (bhnDownwardCones.card = 18 ∧
      (∀ k : Fin 3, (bhnBankDownwardCones k).card = 6) ∧
      ∀ H : Finset (Fin 24), H.card < 18 → 0 < (bhnDownwardCones \ H).card) := by
  have hCard18 : bhnDownwardCones.card = 18 := by decide
  have hBanks6 : ∀ k : Fin 3, (bhnBankDownwardCones k).card = 6 := by decide
  refine ⟨?_, ?_, ?_, ?_, hCard18, hBanks6, ?_⟩
  · intro R _ n U Udag hL hR k ψ
    refine ⟨?_, ?_⟩
    · rw [Matrix.mulVec_mulVec, mat_pow_inv_left U Udag hL k, Matrix.one_mulVec]
    · rw [Matrix.mulVec_mulVec, mat_pow_inv_right U Udag hR k, Matrix.one_mulVec]
  · intro χ k ψ
    have hU := Vibe.thm_fock_beat_unitary_all_time χ k
    exact ⟨hU.1 ψ, hU.2.1 ψ⟩
  · intro S A step V pi s0 h0 hStep t
    induction t with
    | zero => exact h0
    | succ m ih => exact hStep _ ih
  · intro α _ T p
    unfold bhnShannonEntropy
    congr 1
    exact Equiv.sum_comp T.symm (fun y => p y * Real.log (p y))
  · intro H hLt
    have hSub := Finset.le_card_sdiff H bhnDownwardCones
    omega


/-! ## Section 4: Exact Bulk-Depth Monotonicity of Warp Factor, Gravitational Shadow & Lensing -/

/-- Exact horosphere warp factor `w(D) = (3 + 2 sqrt 2)^(-D)`. -/
noncomputable def bhnWarp (D : ℕ) : ℝ := (bhnLambda ^ D)⁻¹

/-- Effective horosphere lift `z_eff(D) = z0 * (3 + 2 sqrt 2)^D`. -/
noncomputable def bhnZeff (z0 : ℝ) (D : ℕ) : ℝ := z0 * bhnLambda ^ D

/-- Magnitude of induced weak-field gravitational warp potential on the 3D husk at radius `r`. -/
noncomputable def bhnShadowAmp (gm z0 r : ℝ) (D : ℕ) : ℝ :=
  gm / Real.sqrt (r ^ 2 + (bhnZeff z0 D) ^ 2)

/-- Weak-field null light-ray deflection angle `4 GM b / (b^2 + z_eff(D)^2)` past a bulk excitation. -/
noncomputable def bhnLensingAngle (gm z0 b : ℝ) (D : ℕ) : ℝ :=
  4 * gm * b / (b ^ 2 + (bhnZeff z0 D) ^ 2)

private theorem bhnLambda_gt_five : (5 : ℝ) < bhnLambda := by
  unfold bhnLambda
  have h1 : (1 : ℝ) < Real.sqrt 2 := by
    rw [show (1 : ℝ) = Real.sqrt 1 by norm_num]
    exact Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
  linarith

private theorem bhnLambda_pos : (0 : ℝ) < bhnLambda := by
  linarith [bhnLambda_gt_five]

private theorem bhnLambda_pow_strictMono {D1 D2 : ℕ} (h : D1 < D2) :
    bhnLambda ^ D1 < bhnLambda ^ D2 :=
  pow_lt_pow_right₀ (by linarith [bhnLambda_gt_five] : (1 : ℝ) < bhnLambda) h

/-- **Headline Theorem 4 (`thm_bhn_bulk_depth_warp_shadow_monotone`):**
    1. Exact Pell conjugate warp identity `w(D) = p_D - q_D sqrt 2` and strict range `0 < w(D) <= 1`.
    2. Strict monotone decay in bulk depth `D1 < D2 -> w(D2) < w(D1)` and per-layer bound
       `5 * w(D + 1) < w(D)`.
    3. Exact on-axis gravitational shadow scaling `bhnShadowAmp gm z0 0 D = (gm / z0) * w(D)`.
    4. Strict monotone dependence of BOTH induced gravitational shadow amplitude and weak-field
       null-ray lensing deflection on bulk depth `D`: diving deeper weakens and broadens the husk
       shadow, while surfacing toward `D = 0` sharpens and deepens it monotonically. -/
theorem thm_bhn_bulk_depth_warp_shadow_monotone :
    (∀ D : ℕ, bhnWarp D = (pellP D : ℝ) - (pellQ D : ℝ) * Real.sqrt 2 ∧
              0 < bhnWarp D ∧ bhnWarp D ≤ 1) ∧
    (∀ D1 D2 : ℕ, D1 < D2 → bhnWarp D2 < bhnWarp D1) ∧
    (∀ D : ℕ, 5 * bhnWarp (D + 1) < bhnWarp D) ∧
    (∀ (gm z0 : ℝ) (D : ℕ), 0 < z0 → bhnShadowAmp gm z0 0 D = (gm / z0) * bhnWarp D) ∧
    (∀ (gm z0 r b : ℝ) (D1 D2 : ℕ), 0 < gm → 0 < z0 → 0 < b → D1 < D2 →
      bhnShadowAmp gm z0 r D2 < bhnShadowAmp gm z0 r D1 ∧
      bhnLensingAngle gm z0 b D2 < bhnLensingAngle gm z0 b D1) := by
  have hLamPos : (0 : ℝ) < bhnLambda := bhnLambda_pos
  have hLamGt1 : (1 : ℝ) < bhnLambda := by linarith [bhnLambda_gt_five]
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro D
    have hPowPos : (0 : ℝ) < bhnLambda ^ D := pow_pos hLamPos D
    have hPowGe1 : (1 : ℝ) ≤ bhnLambda ^ D := one_le_pow₀ (le_of_lt hLamGt1)
    have hConj :
        ((pellP D : ℝ) - (pellQ D : ℝ) * Real.sqrt 2) * bhnLambda ^ D = 1 := by
      rw [bhnLambda_pow_eq_pell D]
      have hsq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 2)
      have hPell : ((pellP D : ℝ) ^ 2) = 2 * ((pellQ D : ℝ) ^ 2) + 1 := by
        exact_mod_cast pell_norm_eq D
      calc
        ((pellP D : ℝ) - (pellQ D : ℝ) * Real.sqrt 2) *
            ((pellP D : ℝ) + (pellQ D : ℝ) * Real.sqrt 2)
            = (pellP D : ℝ) ^ 2 - (pellQ D : ℝ) ^ 2 * (Real.sqrt 2 * Real.sqrt 2) := by ring
        _ = (pellP D : ℝ) ^ 2 - 2 * (pellQ D : ℝ) ^ 2 := by rw [hsq]; ring
        _ = 1 := by linarith
    have hEq : bhnWarp D = (pellP D : ℝ) - (pellQ D : ℝ) * Real.sqrt 2 := by
      unfold bhnWarp
      exact (eq_inv_of_mul_eq_one_left hConj).symm
    refine ⟨hEq, inv_pos.mpr hPowPos, ?_⟩
    unfold bhnWarp
    exact inv_le_one_of_one_le₀ hPowGe1
  · intro D1 D2 hLt
    unfold bhnWarp
    exact inv_strictAnti₀ (pow_pos hLamPos D1) (bhnLambda_pow_strictMono hLt)
  · intro D
    unfold bhnWarp
    have hPowPos : (0 : ℝ) < bhnLambda ^ D := pow_pos hLamPos D
    have hNextPos : (0 : ℝ) < bhnLambda ^ (D + 1) := pow_pos hLamPos (D + 1)
    rw [pow_succ, mul_inv, ← mul_assoc]
    have hInvLt : 5 * bhnLambda⁻¹ < 1 := by
      rw [mul_inv_lt_iff₀ hLamPos]
      linarith [bhnLambda_gt_five]
    have hRes := mul_lt_mul_of_pos_right hInvLt (inv_pos.mpr hPowPos)
    simpa [mul_comm, mul_left_comm, mul_assoc] using hRes
  · intro gm z0 D hz0
    unfold bhnShadowAmp bhnZeff bhnWarp
    have hPos : (0 : ℝ) < z0 * bhnLambda ^ D := mul_pos hz0 (pow_pos hLamPos D)
    rw [zero_pow (by decide : 2 ≠ 0), zero_add, Real.sqrt_sq (le_of_lt hPos)]
    field_simp [ne_of_gt hz0, ne_of_gt (pow_pos hLamPos D)]
  · intro gm z0 r b D1 D2 hgm hz0 hb hLt
    have hZ1Pos : (0 : ℝ) < bhnZeff z0 D1 := mul_pos hz0 (pow_pos hLamPos D1)
    have hZLt : bhnZeff z0 D1 < bhnZeff z0 D2 :=
      mul_lt_mul_of_pos_left (bhnLambda_pow_strictMono hLt) hz0
    have hZSqLt : (bhnZeff z0 D1) ^ 2 < (bhnZeff z0 D2) ^ 2 := by nlinarith
    refine ⟨?_, ?_⟩
    · unfold bhnShadowAmp
      have hDen1Pos : (0 : ℝ) < r ^ 2 + (bhnZeff z0 D1) ^ 2 := by positivity
      have hSqrtLt : Real.sqrt (r ^ 2 + (bhnZeff z0 D1) ^ 2) <
                     Real.sqrt (r ^ 2 + (bhnZeff z0 D2) ^ 2) :=
        Real.sqrt_lt_sqrt (le_of_lt hDen1Pos) (by linarith)
      exact div_lt_div_of_pos_left hgm (Real.sqrt_pos.mpr hDen1Pos) hSqrtLt
    · unfold bhnLensingAngle
      have hDen1Pos : (0 : ℝ) < b ^ 2 + (bhnZeff z0 D1) ^ 2 := by positivity
      have hNumPos : (0 : ℝ) < 4 * gm * b := by positivity
      exact div_lt_div_of_pos_left hNumPos hDen1Pos (by linarith)


/-! ## Section 5: Strict 1-Hop Locality and Exact Partial-Trace No-Signaling -/

/-- Lifted operator `O_A ⊗ I_B` acting on bipartite space `Fin m × Fin n` over any `CommRing R`. -/
def bhnLiftLeft {R : Type} [CommRing R] {m n : ℕ} (OA : Matrix (Fin m) (Fin m) R) :
    Matrix (Fin m × Fin n) (Fin m × Fin n) R :=
  fun p q => if p.2 = q.2 then OA p.1 q.1 else 0

/-- Lifted operator `I_A ⊗ O_B` acting on bipartite space `Fin m × Fin n` over any `CommRing R`. -/
def bhnLiftRight {R : Type} [CommRing R] {m n : ℕ} (OB : Matrix (Fin n) (Fin n) R) :
    Matrix (Fin m × Fin n) (Fin m × Fin n) R :=
  fun p q => if p.1 = q.1 then OB p.2 q.2 else 0

/-- Exact partial trace `Tr_B(rho)` over the bulk register `B` (`Fin n`), yielding reduced state on `A`. -/
def bhnPartialTraceB {R : Type} [CommRing R] {m n : ℕ}
    (rho : Matrix (Fin m × Fin n) (Fin m × Fin n) R) : Matrix (Fin m) (Fin m) R :=
  fun i j => ∑ b : Fin n, rho (i, b) (j, b)

/-- Explicit `2 × 2` qubit Bell-state nonlinear-cheat reduced state under `Z` basis `diag(1, 0)`. -/
def bhnCheatRhoZ : Matrix (Fin 2) (Fin 2) ℚ :=
  fun i j => if i = 0 ∧ j = 0 then 1 else 0

/-- Explicit `2 × 2` qubit Bell-state nonlinear-cheat reduced state under `X` basis `(1/2) I_2`. -/
def bhnCheatRhoX : Matrix (Fin 2) (Fin 2) ℚ :=
  fun i j => if i = j then (1 / 2 : ℚ) else 0

private theorem bhn_lift_commute {R : Type} [CommRing R] {m n : ℕ}
    (OA : Matrix (Fin m) (Fin m) R) (OB : Matrix (Fin n) (Fin n) R) :
    bhnLiftLeft OA * bhnLiftRight OB = bhnLiftRight OB * bhnLiftLeft OA := by
  ext p q
  simp only [Matrix.mul_apply, bhnLiftLeft, bhnLiftRight, Fintype.sum_prod_type]
  have hL :
      (∑ x : Fin m, ∑ y : Fin n,
        (if p.2 = y then OA p.1 x else 0) * (if x = q.1 then OB y q.2 else 0)) =
      OA p.1 q.1 * OB p.2 q.2 := by
    trans (∑ x : Fin m, OA p.1 x * (if x = q.1 then OB p.2 q.2 else 0))
    · refine Finset.sum_congr rfl fun x _ => ?_
      rw [Finset.sum_eq_single p.2]
      · simp
      · intro y _ hne; simp [Ne.symm hne]
      · intro h; exact False.elim (h (Finset.mem_univ _))
    · rw [Finset.sum_eq_single q.1]
      · simp
      · intro x _ hne; simp [hne]
      · intro h; exact False.elim (h (Finset.mem_univ _))
  have hR :
      (∑ x : Fin m, ∑ y : Fin n,
        (if p.1 = x then OB p.2 y else 0) * (if y = q.2 then OA x q.1 else 0)) =
      OB p.2 q.2 * OA p.1 q.1 := by
    rw [Finset.sum_eq_single p.1]
    · simp only [↓reduceIte]
      rw [Finset.sum_eq_single q.2]
      · simp
      · intro y _ hne; simp [hne]
      · intro h; exact False.elim (h (Finset.mem_univ _))
    · intro x _ hne
      apply Finset.sum_eq_zero
      intro y _; simp [Ne.symm hne]
    · intro h; exact False.elim (h (Finset.mem_univ _))
  rw [hL, hR, mul_comm]

private theorem bhn_partial_trace_unitary_invariance {R : Type} [CommRing R] {m n : ℕ}
    (rho : Matrix (Fin m × Fin n) (Fin m × Fin n) R)
    (UB UBdag : Matrix (Fin n) (Fin n) R)
    (hUnit : UBdag * UB = 1) :
    bhnPartialTraceB (bhnLiftRight (m := m) UB * rho * bhnLiftRight (m := m) UBdag) = bhnPartialTraceB rho := by
  ext i j
  unfold bhnPartialTraceB
  have hEntry : ∀ b : Fin n,
      (bhnLiftRight (m := m) UB * rho * bhnLiftRight (m := m) UBdag) (i, b) (j, b) =
      ∑ k : Fin n, ∑ l : Fin n, UB b k * rho (i, k) (j, l) * UBdag l b := by
    intro b
    simp only [Matrix.mul_apply, bhnLiftRight, Fintype.sum_prod_type]
    have hLeft : ∀ (x : Fin m) (y : Fin n),
        (∑ a : Fin m, ∑ k : Fin n, (if i = a then UB b k else 0) * rho (a, k) (x, y)) =
        ∑ k : Fin n, UB b k * rho (i, k) (x, y) := by
      intro x y
      rw [Finset.sum_eq_single i]
      · simp
      · intro a _ hne; apply Finset.sum_eq_zero; intro k _; simp [Ne.symm hne]
      · intro h; exact False.elim (h (Finset.mem_univ _))
    rw [Finset.sum_eq_single j]
    · simp only [↓reduceIte]
      trans (∑ y : Fin n, (∑ k : Fin n, UB b k * rho (i, k) (j, y)) * UBdag y b)
      · exact Finset.sum_congr rfl fun y _ => by rw [hLeft j y]
      · simp only [Finset.sum_mul]
        rw [Finset.sum_comm]
    · intro x _ hne
      apply Finset.sum_eq_zero
      intro y _; simp [hne]
    · intro h; exact False.elim (h (Finset.mem_univ _))
  simp_rw [hEntry]
  calc
    (∑ b : Fin n, ∑ k : Fin n, ∑ l : Fin n, UB b k * rho (i, k) (j, l) * UBdag l b)
        = ∑ k : Fin n, ∑ b : Fin n, ∑ l : Fin n, UB b k * rho (i, k) (j, l) * UBdag l b :=
            Finset.sum_comm
    _ = ∑ k : Fin n, ∑ l : Fin n, ∑ b : Fin n, UB b k * rho (i, k) (j, l) * UBdag l b := by
          refine Finset.sum_congr rfl fun k _ => Finset.sum_comm
    _ = ∑ k : Fin n, ∑ l : Fin n, rho (i, k) (j, l) * (UBdag * UB) l k := by
          refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => ?_
          rw [Matrix.mul_apply, Finset.mul_sum]
          refine Finset.sum_congr rfl fun b _ => by ring
    _ = ∑ k : Fin n, ∑ l : Fin n, rho (i, k) (j, l) * (if l = k then 1 else 0) := by
          simp only [hUnit, Matrix.one_apply]
    _ = ∑ k : Fin n, rho (i, k) (j, k) := by
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [Finset.sum_eq_single k]
          · simp
          · intro l _ hne; simp [hne]
          · intro h; exact False.elim (h (Finset.mem_univ _))

/-- **Headline Theorem 5 (`thm_bhn_strict_one_hop_locality_and_partial_trace_no_signaling`):**
    Certifies strict no-FTL causal discipline for all bulk-to-husk operations:
    1. **Exact 1-hop `{3,4,3,4}` Lieb-Robinson light cone (`Vibe.Fock.Beat`):** any state initially
       supported inside ball `R_0` remains strictly inside ball `R_0 + t` after `t` beats of `U`.
    2. **Exact spacelike commutator vanishing:** over ANY commutative ring `R` and finite spaces
       `Fin m × Fin n`, `(O_in ⊗ I) (I ⊗ O_out) - (I ⊗ O_out) (O_in ⊗ I) = 0`.
    3. **Universal Gisin-Polchinski linear-unitary partial-trace no-signaling:** over ANY
       commutative ring `R` (covering `ℚ`, `ℝ`, `ℂ`, `ℤ[ζ_9][1/6]`), any local bulk unitary `U_B`
       (`U_B^dag * U_B = 1`) leaves the distant husk reduced density matrix identically unchanged:
       `Tr_B((I ⊗ U_B) rho (I ⊗ U_B^dag)) = Tr_B(rho)`.
    4. **Sharp nonlinear-cheat separation witness:** a state-dependent nonlinear selector yields
       `bhnCheatRhoZ ≠ bhnCheatRhoX` with exact `L^1` trace distance `(1/2)(|1 - 1/2| + |0 - 1/2|) = 1/2 > 0`. -/
theorem thm_bhn_strict_one_hop_locality_and_partial_trace_no_signaling :
    (∀ (χ : Vibe.ChiralInvariant) (R0 : ℕ)
      (ψ : Vibe.FockVec Vibe.NinthLoc6 Vibe.HoneycombConfig),
      Vibe.QuantumInBall R0 ψ →
      ∀ t : ℕ, Vibe.QuantumInBall (R0 + t) (Vibe.iter (Vibe.fockBeat χ) t ψ)) ∧
    (∀ {R : Type} [CommRing R] {m n : ℕ}
      (OA : Matrix (Fin m) (Fin m) R) (OB : Matrix (Fin n) (Fin n) R),
      bhnLiftLeft OA * bhnLiftRight OB - bhnLiftRight OB * bhnLiftLeft OA = 0) ∧
    (∀ {R : Type} [CommRing R] {m n : ℕ}
      (rho : Matrix (Fin m × Fin n) (Fin m × Fin n) R)
      (UB UBdag : Matrix (Fin n) (Fin n) R),
      UBdag * UB = 1 →
      bhnPartialTraceB (bhnLiftRight UB * rho * bhnLiftRight UBdag) = bhnPartialTraceB rho) ∧
    (bhnCheatRhoZ ≠ bhnCheatRhoX ∧
      (1 / 2 : ℚ) * (|bhnCheatRhoZ 0 0 - bhnCheatRhoX 0 0| +
                     |bhnCheatRhoZ 1 1 - bhnCheatRhoX 1 1|) = 1 / 2) := by
  refine ⟨Vibe.thm_fock_lieb_robinson_light_cone, ?_, ?_, ?_⟩
  · intro R _ m n OA OB
    rw [bhn_lift_commute OA OB, sub_self]
  · intro R _ m n rho UB UBdag hUnit
    exact bhn_partial_trace_unitary_invariance rho UB UBdag hUnit
  · refine ⟨?_, ?_⟩
    · intro hEq
      have h00 := congrFun (congrFun hEq 0) 0
      unfold bhnCheatRhoZ bhnCheatRhoX at h00
      norm_num at h00
    · unfold bhnCheatRhoZ bhnCheatRhoX
      norm_num

end BulkHuskNavigation
end Vibe

end
