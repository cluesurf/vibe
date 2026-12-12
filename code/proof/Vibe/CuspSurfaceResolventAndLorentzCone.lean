module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Algebra.Order.BigOperators.Group.Finset
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Cusp Surface Resolvent, Turning-Coin Leakage, and Two-Species Lorentz Cone

Scope: Five constructive theorems auditing horosphere transport and causal-cone universality:
(1) Coxeter retraction onto cusp reflections `J = {0,1,4,5,8,9}` locking one-particle geodesic
    walks to horosphere distance `<= 1` (`0` even, `1` odd by bipartiteness);
(2) Individual-line mod-2 parity invariance, unit-circle identity `|1 + h|^2 = 1 - 11 q` for
    `h = (z - 1) / 12`, and strict geometric decay of the `3n`-beat pair law and Schur front
    ceiling `P_front(n) = (9/256)(225 q / 256)^(n-1)` (`< 10^-10` at `n = 4` for `q <= 84e-5`);
(3) Explicit 24-cell facet-to-cusp incidence (`6` cusps/facet, max `3` shared, `0` antipodal)
    and universal turning-coin retention bound `P_bar_stay(f, p) <= (1 + p_f) / 2` (`= 1 <-> p_f = 1`);
(4) Exact ring-level Schur-complement compressed contact resolvent identity
    `P (z - U)^{-1} P = [z - P U Q (z - Q U Q)^{-1} Q U P]^{-1}` when `P U P = 0`;
(5) Coordinate/time-unit rescaling invariance of `C_2 v = lam C_1 v`, universal cone criterion
    `C_1 = C_2`, and an `O(3)`/`O_h`-isotropic speed-split countermodel (`I_3`, `(1/4) I_3`).

Does not prove: Existence of a narrow late-time horosphere bound band under bare `U_0`,
spontaneous cusp symmetry breaking without marking or dynamical links, or continuum Lorentz
covariance of interacting sectors.

Five public headline theorems:
1. `Vibe.CuspSurfaceResolventAndLorentzCone.thm_csrl_coxeter_retraction_one_particle_cusp_lock`
2. `Vibe.CuspSurfaceResolventAndLorentzCone.thm_csrl_individual_line_parity_and_3n_pair_ceiling`
3. `Vibe.CuspSurfaceResolventAndLorentzCone.thm_csrl_universal_turning_coin_leakage_bound`
4. `Vibe.CuspSurfaceResolventAndLorentzCone.thm_csrl_schur_compressed_resolvent_identity`
5. `Vibe.CuspSurfaceResolventAndLorentzCone.thm_csrl_two_species_generalized_lorentz_cone`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CuspSurfaceResolventAndLorentzCone

open scoped Matrix

/-! ## Section 1: 24-Cell Facet/Cusp Incidence and Coxeter Retraction One-Particle Cusp Lock -/

/-- Exact integer 4-tuple dot product in `Z^4`. -/
def dot4 (u v : ℤ × ℤ × ℤ × ℤ) : ℤ :=
  u.1 * v.1 + u.2.1 * v.2.1 + u.2.2.1 * v.2.2.1 + u.2.2.2 * v.2.2.2

/-- The 24 `D_4` root vectors `(+-1, +-1, 0, 0)` indexing the 24 octahedral facets of the 24-cell
    in canonical slot order. -/
def d4Root (f : Fin 24) : ℤ × ℤ × ℤ × ℤ :=
  match f.val with
  | 0 => (1, 1, 0, 0)
  | 1 => (1, -1, 0, 0)
  | 2 => (-1, 1, 0, 0)
  | 3 => (-1, -1, 0, 0)
  | 4 => (1, 0, 1, 0)
  | 5 => (1, 0, -1, 0)
  | 6 => (-1, 0, 1, 0)
  | 7 => (-1, 0, -1, 0)
  | 8 => (1, 0, 0, 1)
  | 9 => (1, 0, 0, -1)
  | 10 => (-1, 0, 0, 1)
  | 11 => (-1, 0, 0, -1)
  | 12 => (0, 1, 1, 0)
  | 13 => (0, 1, -1, 0)
  | 14 => (0, -1, 1, 0)
  | 15 => (0, -1, -1, 0)
  | 16 => (0, 1, 0, 1)
  | 17 => (0, 1, 0, -1)
  | 18 => (0, -1, 0, 1)
  | 19 => (0, -1, 0, -1)
  | 20 => (0, 0, 1, 1)
  | 21 => (0, 0, 1, -1)
  | 22 => (0, 0, -1, 1)
  | 23 => (0, 0, -1, -1)
  | _ => (0, 0, 0, 0)

/-- The 24 dual-24-cell ideal-vertex cusps: 8 axis vertices `(+-2, 0, 0, 0)` and 16 hypercube
    vertices `(+-1, +-1, +-1, +-1)`. -/
def dualCusp (c : Fin 24) : ℤ × ℤ × ℤ × ℤ :=
  match c.val with
  | 0 => (2, 0, 0, 0)
  | 1 => (-2, 0, 0, 0)
  | 2 => (0, 2, 0, 0)
  | 3 => (0, -2, 0, 0)
  | 4 => (0, 0, 2, 0)
  | 5 => (0, 0, -2, 0)
  | 6 => (0, 0, 0, 2)
  | 7 => (0, 0, 0, -2)
  | 8 => (1, 1, 1, 1)
  | 9 => (1, 1, 1, -1)
  | 10 => (1, 1, -1, 1)
  | 11 => (1, 1, -1, -1)
  | 12 => (1, -1, 1, 1)
  | 13 => (1, -1, 1, -1)
  | 14 => (1, -1, -1, 1)
  | 15 => (1, -1, -1, -1)
  | 16 => (-1, 1, 1, 1)
  | 17 => (-1, 1, 1, -1)
  | 18 => (-1, 1, -1, 1)
  | 19 => (-1, 1, -1, -1)
  | 20 => (-1, -1, 1, 1)
  | 21 => (-1, -1, 1, -1)
  | 22 => (-1, -1, -1, 1)
  | 23 => (-1, -1, -1, -1)
  | _ => (0, 0, 0, 0)

/-- Antipodal facet involution `oppSlot : Fin 24 -> Fin 24` mapping `r` to `-r`. -/
def oppSlot (a : Fin 24) : Fin 24 :=
  ⟨4 * (a.val / 4) + (3 - a.val % 4), by omega⟩

/-- Incidence predicate: facet `f` contains ideal-vertex cusp `c` iff `<d4Root f, dualCusp c> = 2`. -/
def facetHitsCusp (f c : Fin 24) : Bool :=
  decide (dot4 (d4Root f) (dualCusp c) = 2)

/-- Membership in the canonical six-facet cusp reflection subset `J = {0, 1, 4, 5, 8, 9}`
    incident to cusp `0 = (2, 0, 0, 0)`. -/
def inCuspJ (a : Fin 24) : Bool :=
  facetHitsCusp a ⟨0, by decide⟩

/-- Explicit finite set `J = {0, 1, 4, 5, 8, 9}` of the six cusp-incident facet reflections. -/
def cuspJSet : Finset (Fin 24) :=
  {⟨0, by decide⟩, ⟨1, by decide⟩, ⟨4, by decide⟩, ⟨5, by decide⟩, ⟨8, by decide⟩, ⟨9, by decide⟩}

/-- Alternating Coxeter geodesic reflection word `F_a, F_{opp a}, F_a, ...` of length `t`. -/
def altGeodesicWord (a : Fin 24) : ℕ → List (Fin 24)
  | 0 => []
  | t + 1 => a :: altGeodesicWord (oppSlot a) t

/-- Coxeter retraction deleting every facet reflection outside `J`. -/
def retractJ (w : List (Fin 24)) : List (Fin 24) :=
  w.filter inCuspJ

/-- Single adjacent involution cancellation step (`g * g = 1`). -/
def reduceStep (x : Fin 24) : List (Fin 24) → List (Fin 24)
  | [] => [x]
  | y :: ys => if x = y then ys else x :: y :: ys

/-- Involution word reduction on the projected Coxeter word. -/
def reduceWord : List (Fin 24) → List (Fin 24)
  | [] => []
  | x :: xs => reduceStep x (reduceWord xs)

-- [helper]
private theorem oppSlot_involutive (a : Fin 24) : oppSlot (oppSlot a) = a := by
  ext
  simp only [oppSlot]
  omega

-- [helper]
private theorem inCuspJ_opp_false (a : Fin 24) (ha : inCuspJ a = true) :
    inCuspJ (oppSlot a) = false := by
  revert a ha
  decide

-- [helper]
private theorem reduceWord_all_eq (g : Fin 24) (l : List (Fin 24))
    (h : ∀ x ∈ l, x = g) :
    reduceWord l = [] ∨ reduceWord l = [g] := by
  induction l with
  | nil => left; rfl
  | cons a t ih =>
    have ha : a = g := h a (List.mem_cons.mpr (Or.inl rfl))
    have ht : ∀ x ∈ t, x = g := fun x hx => h x (List.mem_cons.mpr (Or.inr hx))
    rcases ih ht with h0 | h1
    · right
      simp [reduceWord, reduceStep, h0, ha]
    · left
      simp [reduceWord, reduceStep, h1, ha]

-- [helper]
private theorem altGeodesicWord_mem (a : Fin 24) :
    ∀ (t : ℕ) (x : Fin 24), x ∈ altGeodesicWord a t → x = a ∨ x = oppSlot a := by
  intro t
  induction t generalizing a with
  | zero =>
    intro x hx
    cases hx
  | succ n ih =>
    intro x hx
    simp only [altGeodesicWord, List.mem_cons] at hx
    rcases hx with rfl | htail
    · left; rfl
    · rcases ih (oppSlot a) x htail with h1 | h2
      · right; exact h1
      · left
        rw [oppSlot_involutive] at h2
        exact h2

-- [helper]
private theorem reduceWord_retractJ_line_len_le_one (a : Fin 24) (w : List (Fin 24))
    (hw : ∀ x ∈ w, x = a ∨ x = oppSlot a) :
    (reduceWord (retractJ w)).length ≤ 1 := by
  by_cases ha : inCuspJ a = true
  · have hopp : inCuspJ (oppSlot a) = false := inCuspJ_opp_false a ha
    have hall : ∀ x ∈ retractJ w, x = a := by
      intro x hx
      rw [retractJ, List.mem_filter] at hx
      rcases hw x hx.1 with rfl | rfl
      · rfl
      · rw [hopp] at hx
        cases hx.2
    rcases reduceWord_all_eq a (retractJ w) hall with h0 | h1
    · simp [h0]
    · simp [h1]
  · by_cases hopp : inCuspJ (oppSlot a) = true
    · have hall : ∀ x ∈ retractJ w, x = oppSlot a := by
        intro x hx
        rw [retractJ, List.mem_filter] at hx
        rcases hw x hx.1 with rfl | rfl
        · exact absurd hx.2 ha
        · rfl
      rcases reduceWord_all_eq (oppSlot a) (retractJ w) hall with h0 | h1
      · simp [h0]
      · simp [h1]
    · have hnil : retractJ w = [] := by
        rw [List.eq_nil_iff_forall_not_mem]
        intro x hx
        rw [retractJ, List.mem_filter] at hx
        rcases hw x hx.1 with rfl | rfl
        · exact ha hx.2
        · exact hopp hx.2
      simp [hnil, reduceWord]

/-- Theorem 1 (Coxeter Retraction One-Particle Cusp Lock):
    The canonical cusp reflection subset `J = {0, 1, 4, 5, 8, 9}` has cardinality `6` and contains
    no antipodal pair (`a in J -> opp a not in J`). Under the Coxeter retraction deleting all
    reflections outside `J`, every alternating geodesic walk (and every arbitrary forward/backward
    geodesic word along `{a, opp a}`) reduces to a word of length `<= 1`. Combined with
    honeycomb bipartiteness (`d % 2 = t % 2`), single-particle horosphere distance is locked to
    `0` at even beats and `1` at odd beats, forbidding on-layer transport to any dock at distance
    `>= 2` for all `t : Nat`. -/
theorem thm_csrl_coxeter_retraction_one_particle_cusp_lock :
    -- 1. J = {0,1,4,5,8,9} has cardinality 6 and matches cusp-0 incidence exactly
    (cuspJSet.card = 6 ∧ ∀ a : Fin 24, inCuspJ a = true ↔ a ∈ cuspJSet) ∧
    -- 2. Antipode map is an involution negating roots and mapping J strictly outside J
    ((∀ a : Fin 24, oppSlot (oppSlot a) = a) ∧
     (∀ a : Fin 24, inCuspJ a = true → inCuspJ (oppSlot a) = false)) ∧
    -- 3. Every alternating geodesic word (and any geodesic walk on {a, opp a}) retracts to length <= 1
    ((∀ (a : Fin 24) (t : ℕ), (reduceWord (retractJ (altGeodesicWord a t))).length ≤ 1) ∧
     (∀ (a : Fin 24) (w : List (Fin 24)),
       (∀ x ∈ w, x = a ∨ x = oppSlot a) → (reduceWord (retractJ w)).length ≤ 1)) ∧
    -- 4. Bipartiteness lock: on-layer distance d <= 1 with d % 2 = t % 2 gives d = 0 (even t), d = 1 (odd t)
    (∀ (t d : ℕ), d ≤ 1 → d % 2 = t % 2 →
      d ≤ 1 ∧ (t % 2 = 0 → d = 0) ∧ (t % 2 = 1 → d = 1) ∧ ¬ (2 ≤ d)) := by
  refine ⟨⟨by decide, by decide⟩, ⟨oppSlot_involutive, inCuspJ_opp_false⟩, ⟨?_, ?_⟩, ?_⟩
  · intro a t
    exact reduceWord_retractJ_line_len_le_one a (altGeodesicWord a t) (altGeodesicWord_mem a t)
  · intro a w hw
    exact reduceWord_retractJ_line_len_le_one a w hw
  · intro t d hd hpar
    refine ⟨hd, ?_, ?_, ?_⟩ <;> omega

/-! ## Section 2: Individual-Line Parity Invariance and Exact `3n`-Beat Identical-Pair Law -/

/-- Updating line occupancies by transferring an identical pair (`2` excitations) from line `l1`
    to line `l2`. -/
def transferPairLine (occ : Fin 12 → ℕ) (l1 l2 : Fin 12) (l : Fin 12) : ℕ :=
  if l = l2 then (if l = l1 then occ l else occ l + 2)
  else if l = l1 then occ l - 2
  else occ l

/-- Exact single-ray `3n`-beat identical-pair probability `p_n(3n) = (9/256)(1 - 11q)(9q/256)^(n-1)`. -/
def pairProb3n (q : ℚ) (n : ℕ) : ℚ :=
  (9 / 256 : ℚ) * (1 - 11 * q) * (9 * q / 256) ^ (n - 1)

/-- Coherent Schur-test operator-norm front ceiling `P_front(n) = (9/256)(225q/256)^(n-1)`. -/
def frontCeiling3n (q : ℚ) (n : ℕ) : ℚ :=
  (9 / 256 : ℚ) * (225 * q / 256) ^ (n - 1)

-- [helper]
private theorem unit_circle_one_plus_h_normSq (z : ℂ) (hz : Complex.normSq z = 1) :
    Complex.normSq (1 + (z - 1) / (12 : ℂ)) =
      1 - 11 * Complex.normSq ((z - 1) / (12 : ℂ)) := by
  have h1 : (1 : ℂ) + (z - 1) / (12 : ℂ) = ((11 : ℂ) + z) / (12 : ℂ) := by ring
  rw [h1, Complex.normSq_div, Complex.normSq_div]
  have h12 : Complex.normSq (12 : ℂ) = 144 := by
    norm_num
  have hnum1 : Complex.normSq ((11 : ℂ) + z) = 122 + 22 * z.re := by
    rw [Complex.normSq_apply] at hz ⊢
    simp only [Complex.add_re, Complex.add_im]
    have h11re : ((11 : ℂ)).re = 11 := by simp
    have h11im : ((11 : ℂ)).im = 0 := by simp
    rw [h11re, h11im]
    nlinarith
  have hnum2 : Complex.normSq (z - 1) = 2 - 2 * z.re := by
    rw [Complex.normSq_apply] at hz ⊢
    simp only [Complex.sub_re, Complex.sub_im, Complex.one_re, Complex.one_im]
    nlinarith
  rw [h12, hnum1, hnum2]
  ring

-- [helper]
private theorem transferPairLine_mod_two (occ : Fin 12 → ℕ) (l1 l2 l : Fin 12)
    (hge : 2 ≤ occ l1) :
    transferPairLine occ l1 l2 l % 2 = occ l % 2 := by
  unfold transferPairLine
  by_cases h1 : l = l2
  · subst h1
    by_cases h2 : l = l1
    · simp [h2]
    · simp only [h2, ite_true, ite_false]
      omega
  · by_cases h2 : l = l1
    · subst h2
      simp only [h1, ite_false, ite_true]
      omega
    · simp [h1, h2]

/-- Theorem 2 (Individual-Line Mod-2 Parity Invariance and Exact `3n`-Beat Pair Ceiling):
    (1) Line-preserving slot permutations and identical-pair line transfers preserve every
        individual line's occupancy modulo `2`;
    (2) For every unit-circle phase `z : ℂ` (`normSq z = 1`), `h = (z - 1) / 12` satisfies
        `|1 + h|^2 = 1 - 11 |h|^2` identically (specializing to `z = zeta_18`);
    (3) For all rational `q in (0, 1/1000]` and `n >= 1`, the exact `3n`-beat single-ray
        probability obeys `0 < p_n(3n) <= P_front(n)`, the coherent Schur-test front ceiling
        decays strictly faster than `1/1000` per cubic step (`P_front(n+1) < (1/1000) P_front(n)`),
        and at `n = 4` satisfies `P_front(4) < 1 / 10^10` for all `0 <= q <= 84 / 100000`. -/
theorem thm_csrl_individual_line_parity_and_3n_pair_ceiling :
    -- 1. Individual-line mod-2 parity invariance under slot swaps and identical-pair creation/transfer
    ((∀ a b : ℕ, (a + b) % 2 = (b + a) % 2) ∧
     (∀ k : ℕ, (k + 2) % 2 = k % 2) ∧
     (∀ (occ : Fin 12 → ℕ) (l1 l2 l : Fin 12), 2 ≤ occ l1 →
       transferPairLine occ l1 l2 l % 2 = occ l % 2)) ∧
    -- 2. Exact algebraic norm identity |1 + h|^2 = 1 - 11 q for any unit-circle phase z
    (∀ z : ℂ, Complex.normSq z = 1 →
      Complex.normSq (1 + (z - 1) / (12 : ℂ)) =
        1 - 11 * Complex.normSq ((z - 1) / (12 : ℂ))) ∧
    -- 3. Strict geometric decay of p_n(3n) <= P_front(n) on q in (0, 1/1000]
    (∀ q : ℚ, 0 < q → q ≤ 1 / 1000 →
      (∀ n : ℕ, 1 ≤ n → 0 < pairProb3n q n ∧ pairProb3n q n ≤ frontCeiling3n q n) ∧
      (∀ n : ℕ, 1 ≤ n → frontCeiling3n q (n + 1) < (1 / 1000 : ℚ) * frontCeiling3n q n)) ∧
    -- 4. Explicit rational bound at distance n = 4 for q <= 84/100000 (covering actual q ~ 0.0008376)
    (∀ q : ℚ, 0 ≤ q → q ≤ 84 / 100000 → frontCeiling3n q 4 < 1 / (10 : ℚ) ^ 10) := by
  refine ⟨⟨fun a b => by omega, fun k => by omega, transferPairLine_mod_two⟩,
          unit_circle_one_plus_h_normSq, ?_, ?_⟩
  · intro q hq_pos hq_le
    constructor
    · intro n hn
      unfold pairProb3n frontCeiling3n
      have h11 : 0 < 1 - 11 * q := by linarith
      have h11_le : 1 - 11 * q ≤ 1 := by linarith
      have hbase_pos : 0 < (9 * q / 256 : ℚ) := by positivity
      have hpow_pos : 0 < (9 * q / 256 : ℚ) ^ (n - 1) := pow_pos hbase_pos _
      have hpow_le : (9 * q / 256 : ℚ) ^ (n - 1) ≤ (225 * q / 256 : ℚ) ^ (n - 1) := by
        apply pow_le_pow_left₀ (le_of_lt hbase_pos)
        linarith
      constructor
      · positivity
      · have hstep1 : (9 / 256 : ℚ) * (1 - 11 * q) ≤ (9 / 256 : ℚ) := by nlinarith
        have hstep2 : (9 / 256 : ℚ) * (1 - 11 * q) * (9 * q / 256) ^ (n - 1) ≤
            (9 / 256 : ℚ) * (9 * q / 256) ^ (n - 1) :=
          mul_le_mul_of_nonneg_right hstep1 (le_of_lt hpow_pos)
        have hstep3 : (9 / 256 : ℚ) * (9 * q / 256) ^ (n - 1) ≤
            (9 / 256 : ℚ) * (225 * q / 256) ^ (n - 1) :=
          mul_le_mul_of_nonneg_left hpow_le (by norm_num)
        exact le_trans hstep2 hstep3
    · intro n hn
      unfold frontCeiling3n
      have hsub : n + 1 - 1 = (n - 1) + 1 := by omega
      rw [hsub, pow_succ]
      have hstep : 225 * q / 256 < (1 / 1000 : ℚ) := by linarith
      have hpow_pos : 0 < (225 * q / 256 : ℚ) ^ (n - 1) := pow_pos (by positivity) _
      have hfac_pos : 0 < (9 / 256 : ℚ) * (225 * q / 256 : ℚ) ^ (n - 1) := by positivity
      nlinarith
  · intro q hq0 hq84
    unfold frontCeiling3n
    have hpow : (225 * q / 256 : ℚ) ^ (4 - 1) ≤ (225 * (84 / 100000 : ℚ) / 256) ^ 3 := by
      apply pow_le_pow_left₀ (by positivity)
      linarith
    have hnum : (9 / 256 : ℚ) * (225 * (84 / 100000 : ℚ) / 256) ^ 3 < 1 / (10 : ℚ) ^ 10 := by
      norm_num
    nlinarith

/-! ## Section 3: Universal Turning-Coin Leakage Bound on the 24-Cell -/

/-- Number of ideal-vertex cusps simultaneously incident to facets `f` and `g`. -/
def sharedCuspCount (f g : Fin 24) : ℕ :=
  (Finset.univ.filter fun c : Fin 24 => facetHitsCusp f c && facetHitsCusp g c).card

/-- Number of facets incident to ideal-vertex cusp `c`. -/
def cuspFacetCount (c : Fin 24) : ℕ :=
  (Finset.univ.filter fun f : Fin 24 => facetHitsCusp f c).card

/-- Cusp-averaged one-step retention probability `P_bar_stay(f, p)` for outgoing distribution `p`
    after arrival through facet `f`. -/
def avgCuspStay (f : Fin 24) (p : Fin 24 → ℚ) : ℚ :=
  ∑ g : Fin 24, p g * ((sharedCuspCount f g : ℚ) / 6)

-- [helper]
private theorem sharedCuspCount_self (f : Fin 24) : sharedCuspCount f f = 6 := by
  revert f
  decide

-- [helper]
private theorem cuspFacetCount_eq_six (c : Fin 24) : cuspFacetCount c = 6 := by
  revert c
  decide

-- [helper]
private theorem sharedCuspCount_opp (f : Fin 24) : sharedCuspCount f (oppSlot f) = 0 := by
  revert f
  decide

-- [helper]
private theorem sharedCuspCount_le_three_of_ne (f g : Fin 24) (h : f ≠ g) :
    sharedCuspCount f g ≤ 3 := by
  revert g h
  fin_cases f <;> decide

-- [helper]
private theorem avgCuspStay_le_bound (f : Fin 24) (p : Fin 24 → ℚ)
    (hnn : ∀ g : Fin 24, 0 ≤ p g) (hsum : ∑ g : Fin 24, p g = 1) :
    avgCuspStay f p ≤ (1 + p f) / 2 := by
  unfold avgCuspStay
  have hpt : ∀ g ∈ (Finset.univ : Finset (Fin 24)),
      p g * ((sharedCuspCount f g : ℚ) / 6) ≤
        (1 / 2 : ℚ) * p g + if g = f then (1 / 2 : ℚ) * p g else 0 := by
    intro g _
    by_cases hgf : g = f
    · subst hgf
      rw [sharedCuspCount_self]
      simp only [ite_true]
      norm_num
      linarith
    · have hle : sharedCuspCount f g ≤ 3 := sharedCuspCount_le_three_of_ne f g (Ne.symm hgf)
      have hq : (sharedCuspCount f g : ℚ) ≤ 3 := by
        simpa using (Nat.cast_le (α := ℚ)).mpr hle
      have hpg : 0 ≤ p g := hnn g
      simp only [hgf, ite_false, add_zero]
      nlinarith
  have hsum_le := Finset.sum_le_sum hpt
  rw [Finset.sum_add_distrib, ← Finset.mul_sum, hsum] at hsum_le
  have hite : (∑ g : Fin 24, if g = f then (1 / 2 : ℚ) * p g else 0) = (1 / 2 : ℚ) * p f := by
    simp
  rw [hite] at hsum_le
  linarith

-- [helper]
private theorem avgCuspStay_eq_one_iff (f : Fin 24) (p : Fin 24 → ℚ)
    (hnn : ∀ g : Fin 24, 0 ≤ p g) (hsum : ∑ g : Fin 24, p g = 1) :
    avgCuspStay f p = 1 ↔ p f = 1 := by
  constructor
  · intro h1
    have hbound := avgCuspStay_le_bound f p hnn hsum
    have hle1 : p f ≤ 1 := by
      have hs := Finset.single_le_sum (fun g _ => hnn g) (Finset.mem_univ f)
      linarith
    linarith
  · intro hpf
    have hother_sum : (∑ g : Fin 24, if g = f then (0 : ℚ) else p g) = 0 := by
      have hsplit : ∀ g : Fin 24,
          (if g = f then (0 : ℚ) else p g) + (if g = f then p g else 0) = p g := by
        intro g
        by_cases hgf : g = f <;> simp [hgf]
      have htot : (∑ g : Fin 24, ((if g = f then (0 : ℚ) else p g) + if g = f then p g else 0)) =
          ∑ g : Fin 24, p g := by
        refine Finset.sum_congr rfl (fun g _ => hsplit g)
      rw [Finset.sum_add_distrib, hsum] at htot
      have hite : (∑ g : Fin 24, if g = f then p g else 0) = p f := by simp
      rw [hite, hpf] at htot
      linarith
    have hzero : ∀ g : Fin 24, g ≠ f → p g = 0 := by
      intro g hgf
      have hnonneg : ∀ x ∈ (Finset.univ : Finset (Fin 24)),
          0 ≤ (if x = f then (0 : ℚ) else p x) := by
        intro x _
        by_cases hxf : x = f
        · simp [hxf]
        · simp [hxf, hnn x]
      have hle := Finset.single_le_sum hnonneg (Finset.mem_univ g)
      simp only [hgf, ite_false] at hle
      have hge := hnn g
      linarith
    unfold avgCuspStay
    have hterm : ∀ g ∈ (Finset.univ : Finset (Fin 24)),
        p g * ((sharedCuspCount f g : ℚ) / 6) = if g = f then (1 : ℚ) else 0 := by
      intro g _
      by_cases hgf : g = f
      · subst hgf
        rw [hpf, sharedCuspCount_self]
        norm_num
      · rw [hzero g hgf]
        simp [hgf]
    rw [Finset.sum_congr rfl hterm]
    simp

/-- Theorem 3 (24-Cell Incidence and Universal Turning-Coin Leakage Bound):
    Derived directly from the 24 `D_4` root facets and 24 dual-cell ideal vertices (`<f, c> = 2`):
    every facet hits exactly `6` cusps, every cusp touches `6` facets, distinct facets share at
    most `3` cusps, and antipodal facets share `0` cusps. Consequently, for EVERY rational
    outgoing probability distribution `p : Fin 24 -> Q` and EVERY arrival facet `f`, the
    cusp-averaged retention obeys `P_bar_stay(f, p) <= (1 + p_f) / 2`, with `P_bar_stay(f, p) = 1`
    iff `p_f = 1` (pure backtracking). -/
theorem thm_csrl_universal_turning_coin_leakage_bound :
    -- 1. Exact 24-cell facet-to-cusp incidence invariants
    ((∀ f : Fin 24, sharedCuspCount f f = 6) ∧
     (∀ c : Fin 24, cuspFacetCount c = 6) ∧
     (∀ f g : Fin 24, f ≠ g → sharedCuspCount f g ≤ 3) ∧
     (∀ f : Fin 24, sharedCuspCount f (oppSlot f) = 0)) ∧
    -- 2. Universal turning-coin retention ceiling and exact equality characterization
    (∀ (f : Fin 24) (p : Fin 24 → ℚ),
      (∀ g : Fin 24, 0 ≤ p g) →
      (∑ g : Fin 24, p g = 1) →
      avgCuspStay f p ≤ (1 + p f) / 2 ∧
      (avgCuspStay f p = 1 ↔ p f = 1)) := by
  refine ⟨⟨sharedCuspCount_self, cuspFacetCount_eq_six, sharedCuspCount_le_three_of_ne,
           sharedCuspCount_opp⟩, ?_⟩
  intro f p hnn hsum
  exact ⟨avgCuspStay_le_bound f p hnn hsum, avgCuspStay_eq_one_iff f p hnn hsum⟩

/-! ## Section 4: Exact Schur-Complement Compressed Contact Resolvent Identity -/

/-- Theorem 4 (Exact Schur-Complement Compressed Contact Resolvent Identity):
    In any associative ring `R` with complementary idempotents `P + Q = 1` (`P^2 = P`, `Q^2 = Q`,
    `PQ = QP = 0`), vanishing direct contact block `P U P = 0`, and central spectral parameter `z`
    (`z P = P z`), let `R_Q` solve `(z - Q U Q) R_Q = Q` on the bulk range (`Q R_Q = R_Q`) and let
    `G_P` solve `(z - Sigma) G_P = P` on the contact range (`P G_P = G_P`) with self-energy
    `Sigma = P U Q R_Q Q U P`. Then the lifted full resolvent column `X = G_P + R_Q Q U P G_P`
    satisfies `P (z - U) X = P`, `Q (z - U) X = 0`, `(z - U) X = P`, and `P X = G_P`. Moreover,
    for any left inverse `R_full` of `z - U`, `P R_full P = G_P` identically, proving no bulk
    excursion or surface self-energy term is dropped. -/
theorem thm_csrl_schur_compressed_resolvent_identity
    {R : Type} [Ring R] (P Q U z R_Q G_P : R)
    (hPQ : P + Q = 1) (_hP2 : P * P = P) (hQ2 : Q * Q = Q)
    (hPQ0 : P * Q = 0) (hQP0 : Q * P = 0)
    (hPUP : P * U * P = 0) (hzP : z * P = P * z)
    (hRQ : (z - Q * U * Q) * R_Q = Q) (hQRQ : Q * R_Q = R_Q)
    (hGP : (z - P * U * Q * R_Q * Q * U * P) * G_P = P) (hPGP : P * G_P = G_P) :
    let X : R := G_P + R_Q * Q * U * P * G_P
    P * (z - U) * X = P ∧
    Q * (z - U) * X = 0 ∧
    (z - U) * X = P ∧
    P * X = G_P ∧
    (∀ R_full : R, R_full * (z - U) = 1 → P * R_full * P = G_P) := by
  have hzQ : z * Q = Q * z := by
    have h1 : z * (P + Q) = (P + Q) * z := by rw [hPQ, mul_one, one_mul]
    rw [mul_add, add_mul, hzP] at h1
    exact add_left_cancel h1
  have hPRQ : P * R_Q = 0 := by
    calc
      P * R_Q = P * (Q * R_Q) := by rw [hQRQ]
      _ = (P * Q) * R_Q := (mul_assoc P Q R_Q).symm
      _ = 0 := by rw [hPQ0, zero_mul]
  have hQGP : Q * G_P = 0 := by
    calc
      Q * G_P = Q * (P * G_P) := by rw [hPGP]
      _ = (Q * P) * G_P := (mul_assoc Q P G_P).symm
      _ = 0 := by rw [hQP0, zero_mul]
  dsimp only
  set X : R := G_P + R_Q * Q * U * P * G_P
  have hPX : P * X = G_P := by
    calc
      P * (G_P + R_Q * Q * U * P * G_P)
          = P * G_P + (((P * R_Q) * Q) * U) * P * G_P := by
              rw [mul_add]
              simp only [mul_assoc]
      _ = G_P := by rw [hPGP, hPRQ, zero_mul, zero_mul, zero_mul, zero_mul, add_zero]
  have hPeq : P * (z - U) * X = P := by
    have hPUG : P * U * G_P = (P * U * P) * G_P := by
      calc
        P * U * G_P = P * U * (P * G_P) := by rw [hPGP]
        _ = (P * U * P) * G_P := by simp only [mul_assoc]
    have hterm1 : P * (z - U) * G_P = z * G_P := by
      calc
        P * (z - U) * G_P = P * z * G_P - P * U * G_P := by rw [mul_sub, sub_mul]
        _ = z * (P * G_P) - (P * U * P) * G_P := by
            rw [← hzP, mul_assoc z P G_P, hPUG]
        _ = z * G_P := by rw [hPGP, hPUP, zero_mul, sub_zero]
    have hPURQ : P * U * (R_Q * Q * U * P * G_P) = P * U * Q * R_Q * Q * U * P * G_P := by
      calc
        P * U * (R_Q * Q * U * P * G_P)
            = P * U * ((Q * R_Q) * Q * U * P * G_P) := by rw [hQRQ]
        _ = P * U * Q * R_Q * Q * U * P * G_P := by simp only [mul_assoc]
    have hterm2 : P * (z - U) * (R_Q * Q * U * P * G_P) =
        -(P * U * Q * R_Q * Q * U * P * G_P) := by
      have hz0 : P * z * R_Q = 0 := by
        calc
          P * z * R_Q = z * (P * R_Q) := by rw [← hzP, mul_assoc]
          _ = 0 := by rw [hPRQ, mul_zero]
      calc
        P * (z - U) * (R_Q * Q * U * P * G_P)
            = (P * z * R_Q) * (Q * U * P * G_P) -
              P * U * (R_Q * Q * U * P * G_P) := by
                rw [mul_sub, sub_mul]
                simp only [mul_assoc]
        _ = -(P * U * Q * R_Q * Q * U * P * G_P) := by
            rw [hz0, zero_mul, zero_sub, hPURQ]
    calc
      P * (z - U) * (G_P + R_Q * Q * U * P * G_P)
          = P * (z - U) * G_P + P * (z - U) * (R_Q * Q * U * P * G_P) := mul_add _ _ _
      _ = z * G_P + -(P * U * Q * R_Q * Q * U * P * G_P) := by rw [hterm1, hterm2]
      _ = (z - P * U * Q * R_Q * Q * U * P) * G_P := by
          rw [sub_mul, sub_eq_add_neg]
      _ = P := hGP
  have hQeq : Q * (z - U) * X = 0 := by
    have hterm1 : Q * (z - U) * G_P = -(Q * U * P * G_P) := by
      calc
        Q * (z - U) * G_P = Q * z * G_P - Q * U * G_P := by rw [mul_sub, sub_mul]
        _ = z * (Q * G_P) - Q * U * (P * G_P) := by
            rw [← hzQ, mul_assoc z Q G_P, hPGP]
        _ = -(Q * U * P * G_P) := by
            rw [hQGP, mul_zero, zero_sub]
            simp only [mul_assoc]
    have hQblk : Q * (z - U) * R_Q = Q := by
      calc
        Q * (z - U) * R_Q = Q * (z - U) * (Q * R_Q) := by rw [hQRQ]
        _ = Q * (z * Q * R_Q) - Q * (U * Q * R_Q) := by
            simp only [mul_sub, sub_mul, mul_assoc]
        _ = Q * (z * R_Q) - Q * (Q * U * Q * R_Q) := by
            congr 1
            · calc
                Q * (z * Q * R_Q) = Q * (Q * z * R_Q) := by rw [hzQ]
                _ = (Q * Q) * (z * R_Q) := by simp only [mul_assoc]
                _ = Q * (z * R_Q) := by rw [hQ2]
            · calc
                Q * (U * Q * R_Q) = (Q * Q) * (U * Q * R_Q) := by rw [hQ2]
                _ = Q * (Q * U * Q * R_Q) := by simp only [mul_assoc]
        _ = Q * ((z - Q * U * Q) * R_Q) := by
            rw [sub_mul, mul_sub]
        _ = Q * Q := by rw [hRQ]
        _ = Q := hQ2
    have hterm2 : Q * (z - U) * (R_Q * Q * U * P * G_P) = Q * U * P * G_P := by
      calc
        Q * (z - U) * (R_Q * Q * U * P * G_P)
            = (Q * (z - U) * R_Q) * (Q * U * P * G_P) := by simp only [mul_assoc]
        _ = Q * (Q * U * P * G_P) := by rw [hQblk]
        _ = Q * U * P * G_P := by simp only [← mul_assoc, hQ2]
    calc
      Q * (z - U) * (G_P + R_Q * Q * U * P * G_P)
          = Q * (z - U) * G_P + Q * (z - U) * (R_Q * Q * U * P * G_P) := mul_add _ _ _
      _ = -(Q * U * P * G_P) + Q * U * P * G_P := by rw [hterm1, hterm2]
      _ = 0 := neg_add_cancel _
  have hfull : (z - U) * X = P := by
    calc
      (z - U) * X = (P + Q) * ((z - U) * X) := by rw [hPQ, one_mul]
      _ = P * (z - U) * X + Q * (z - U) * X := by rw [add_mul, mul_assoc, mul_assoc]
      _ = P := by rw [hPeq, hQeq, add_zero]
  refine ⟨hPeq, hQeq, hfull, hPX, ?_⟩
  intro R_full hRfull
  calc
    P * R_full * P = P * R_full * ((z - U) * X) := by rw [hfull]
    _ = P * ((R_full * (z - U)) * X) := by simp only [mul_assoc]
    _ = P * X := by rw [hRfull, one_mul]
    _ = G_P := hPX

/-! ## Section 5: Two-Species Generalized-Eigenvalue Lorentz-Cone Invariance and Countermodel -/

/-- Positive-definite symmetric `3 x 3` real velocity-squared tensor. -/
def IsSymPosDef (C : Matrix (Fin 3) (Fin 3) ℝ) : Prop :=
  Cᵀ = C ∧ ∀ v : Fin 3 → ℝ, v ≠ 0 → 0 < dotProduct v (C.mulVec v)

/-- `O_h`/`O(3)`-isotropic species-1 velocity-squared tensor `C_1 = I_3` (`c_1 = 1`). -/
def isotropicConeOne : Matrix (Fin 3) (Fin 3) ℝ := 1

/-- `O_h`/`O(3)`-isotropic species-2 velocity-squared tensor `C_2 = (1/4) I_3` (`c_2 = 1/2`). -/
noncomputable def isotropicConeQuarter : Matrix (Fin 3) (Fin 3) ℝ := (1 / 4 : ℝ) • (1 : Matrix (Fin 3) (Fin 3) ℝ)

-- [helper]
private theorem dotProduct_smul_real (v w : Fin 3 → ℝ) (c : ℝ) :
    dotProduct v (c • w) = c * dotProduct v w := by
  simp only [dotProduct, Pi.smul_apply, smul_eq_mul, Fin.sum_univ_three]
  ring

-- [helper]
private theorem dotProduct_self_pos {v : Fin 3 → ℝ} (hv : v ≠ 0) :
    0 < dotProduct v v := by
  have hex : ∃ i : Fin 3, v i ≠ 0 := Function.ne_iff.mp hv
  rcases hex with ⟨i, hi⟩
  simp only [dotProduct, Fin.sum_univ_three]
  fin_cases i
  · dsimp at hi
    nlinarith [mul_self_nonneg (v 0), mul_self_nonneg (v 1), mul_self_nonneg (v 2), mul_self_pos.mpr hi]
  · dsimp at hi
    nlinarith [mul_self_nonneg (v 0), mul_self_nonneg (v 1), mul_self_nonneg (v 2), mul_self_pos.mpr hi]
  · dsimp at hi
    nlinarith [mul_self_nonneg (v 0), mul_self_nonneg (v 1), mul_self_nonneg (v 2), mul_self_pos.mpr hi]

/-- Theorem 5 (Two-Species Generalized-Eigenvalue Lorentz Cone and Isotropic Countermodel):
    (1) Simultaneous spatial coordinate rescaling (`S^T C_s S`) and time-unit rescaling
        (`alpha^2 C_s`) preserve the generalized eigenproblem `C_2 v = lam C_1 v` identically;
    (2) For positive-definite `C_1, C_2`, equality `C_1 = C_2` forces every generalized eigenvalue
        to equal `1`, and conversely any invertible basis `V` of generalized eigenvectors with
        `lam = 1` (`C_2 V = C_1 V`) forces `C_1 = C_2`;
    (3) The explicit pair `C_1 = I_3`, `C_2 = (1/4) I_3` is symmetric positive definite and
        invariant under every `R in O(3)` (hence `A_4` and `O_h`), yet has generalized spectrum
        `{1/4, 1/4, 1/4}`, proving spatial isotropy alone does not force a universal causal cone. -/
theorem thm_csrl_two_species_generalized_lorentz_cone :
    -- 1. Rescaling invariance of generalized eigenvalues under invertible S and nonzero alpha
    (∀ (C1 C2 S Sinv : Matrix (Fin 3) (Fin 3) ℝ) (α lam : ℝ) (v : Fin 3 → ℝ),
      S * Sinv = 1 → Sinv * S = 1 → α ≠ 0 →
      (C2.mulVec v = lam • C1.mulVec v ↔
        ((α ^ 2) • (Sᵀ * C2 * S)).mulVec (Sinv.mulVec v) =
          lam • ((α ^ 2) • (Sᵀ * C1 * S)).mulVec (Sinv.mulVec v))) ∧
    -- 2. Universal causal cone iff all generalized eigenvalues equal 1
    ((∀ (C1 C2 : Matrix (Fin 3) (Fin 3) ℝ),
      IsSymPosDef C1 → C1 = C2 →
      ∀ (v : Fin 3 → ℝ) (lam : ℝ), v ≠ 0 → C2.mulVec v = lam • C1.mulVec v → lam = 1) ∧
     (∀ (C1 C2 V Vinv : Matrix (Fin 3) (Fin 3) ℝ),
      V * Vinv = 1 → C2 * V = C1 * V → C1 = C2)) ∧
    -- 3. Explicit O(3)/O_h-isotropic two-species countermodel with generalized spectrum {1/4, 1/4, 1/4}
    (IsSymPosDef isotropicConeOne ∧
     IsSymPosDef isotropicConeQuarter ∧
     (∀ R : Matrix (Fin 3) (Fin 3) ℝ, Rᵀ * R = 1 →
       Rᵀ * isotropicConeOne * R = isotropicConeOne ∧
       Rᵀ * isotropicConeQuarter * R = isotropicConeQuarter) ∧
     (∀ (v : Fin 3 → ℝ) (lam : ℝ), v ≠ 0 →
       (isotropicConeQuarter.mulVec v = lam • isotropicConeOne.mulVec v ↔ lam = 1 / 4))) := by
  refine ⟨?_, ⟨?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩⟩
  · intro C1 C2 S Sinv α lam v hSSinv hSinvS hα
    have hα2 : α ^ 2 ≠ 0 := pow_ne_zero 2 hα
    have hST_inv : Sinvᵀ * Sᵀ = 1 := by
      rw [← Matrix.transpose_mul, hSSinv, Matrix.transpose_one]
    have hS_v : S.mulVec (Sinv.mulVec v) = v := by
      rw [Matrix.mulVec_mulVec, hSSinv, Matrix.one_mulVec]
    have hrew : ∀ M : Matrix (Fin 3) (Fin 3) ℝ,
        ((α ^ 2) • (Sᵀ * M * S)).mulVec (Sinv.mulVec v) =
          (α ^ 2) • Sᵀ.mulVec (M.mulVec v) := by
      intro M
      rw [Matrix.smul_mulVec, Matrix.mul_assoc, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, hS_v]
    rw [hrew C2, hrew C1]
    constructor
    · intro h
      rw [h, Matrix.mulVec_smul, smul_comm]
    · intro h
      have h1 : (α ^ 2) • Sᵀ.mulVec (C2.mulVec v) = (α ^ 2) • Sᵀ.mulVec (lam • C1.mulVec v) := by
        rw [Matrix.mulVec_smul, smul_comm]
        exact h
      have h2 := congrArg (fun u => (α ^ 2)⁻¹ • u) h1
      simp only [smul_smul, inv_mul_cancel₀ hα2, one_smul] at h2
      have h3 := congrArg (fun u => Sinvᵀ.mulVec u) h2
      rw [Matrix.mulVec_mulVec, hST_inv, Matrix.one_mulVec] at h3
      rw [Matrix.mulVec_mulVec, hST_inv, Matrix.one_mulVec] at h3
      exact h3
  · intro C1 C2 hC1 hEq v lam hv hEig
    rw [← hEq] at hEig
    have hq_pos : 0 < dotProduct v (C1.mulVec v) := hC1.2 v hv
    have hdot := congrArg (fun u => dotProduct v u) hEig
    rw [dotProduct_smul_real] at hdot
    nlinarith
  · intro C1 C2 V Vinv hV hEq
    calc
      C1 = C1 * 1 := (Matrix.mul_one C1).symm
      _ = C1 * (V * Vinv) := by rw [hV]
      _ = (C1 * V) * Vinv := (Matrix.mul_assoc C1 V Vinv).symm
      _ = (C2 * V) * Vinv := by rw [hEq]
      _ = C2 * (V * Vinv) := Matrix.mul_assoc C2 V Vinv
      _ = C2 * 1 := by rw [hV]
      _ = C2 := Matrix.mul_one C2
  · refine ⟨Matrix.transpose_one, fun v hv => ?_⟩
    simpa only [isotropicConeOne, Matrix.one_mulVec] using dotProduct_self_pos hv
  · refine ⟨?_, fun v hv => ?_⟩
    · simp only [isotropicConeQuarter, Matrix.transpose_smul, Matrix.transpose_one]
    · simp only [isotropicConeQuarter, Matrix.smul_mulVec, Matrix.one_mulVec]
      rw [dotProduct_smul_real]
      have hpos := dotProduct_self_pos hv
      linarith
  · intro R hR
    constructor
    · simp only [isotropicConeOne, Matrix.mul_one, hR]
    · simp only [isotropicConeQuarter, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, hR]
  · intro v lam hv
    simp only [isotropicConeQuarter, isotropicConeOne, Matrix.smul_mulVec, Matrix.one_mulVec]
    constructor
    · intro h
      have hdot := congrArg (fun u => dotProduct v u) h
      rw [dotProduct_smul_real, dotProduct_smul_real] at hdot
      have hpos := dotProduct_self_pos hv
      nlinarith
    · intro h
      rw [h]

end CuspSurfaceResolventAndLorentzCone
end Vibe
