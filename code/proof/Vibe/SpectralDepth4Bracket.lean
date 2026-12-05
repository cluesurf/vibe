module

public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.BigOperators.Group.Finset
public import Vibe.SpectralDepth4Data
public import Vibe.SpectralSharpExt

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Depth-4 `{3, 4, 3, 4}` Reciprocal Suffix Automaton Kernel Bracket Lift

Pure Lean `4.35.0` + Mathlib formalization verifying the `2,197`-state / `2,801`-flag Depth-4
reciprocal suffix automaton certificate for `{3, 4, 3, 4}` (`U_4 = 237833635627383 / 20779385000000`).
Note on verification boundary: the `W(F_4)`-quotient automaton bijection from `W(Γ_24)` to the
`2,197`-state table `SpectralDepth4Data` is independently constructed and checked in
`spectral-survivor-elim-rust` rather than proved inside Lean. Inside Lean, this module certifies:

1. **`thm_sd4_depth4_automaton_and_reciprocity`:**
   Certifies all `2,197` Depth-4 states and `2,801` upward-end flags (`35` independent `64`-state
   chunks + `44` independent `64`-flag chunks): exact `24`-regularity (`k + upDeg = 24`), exact
   flag ownership and reciprocity (`d4FlagOwner e = v ∧ e ∈ d4DownFlags v`), exact Depth-1
   stratum lumpability across all `2,197` states (`d4UpByK u = mUp3434 (d4StateK u)`), exact
   direct automaton shell counts `r = 0..4 = [1, 24, 456, 8376, 153192]`, and universal all-`r`
   (`∀ r : Nat`) equality proved by induction directly from the `2,197`-state transition table
   `d4UpEdges` via `d4StateLumpOk` showing `d4AutomatonShellTotal r = steinbergShell3434 r`
   (matching `r = 0..7` through `935,634,552` and all higher shells unconditionally).
2. **`thm_sd4_depth4_nagnibeda_upper_and_subgraph_bound`:**
   Certifies positivity of all `2,801` integer weights `d4CertP e > 0` (`Q = 100,000,000`),
   certifies all `2,197` Depth-4 Nagnibeda-Schur row sums against the exact tight rational
   ceiling `d4RowSumRat u ≤ 237833635627383 / 20779385000000 < 11445654 / 1000000`
   (`λ_gap > 52309 / 100000`), lifts the rational reciprocal Schur bound to arbitrary finite
   symmetric bipartite subgraphs (`20779385000000 * |x^T A x| ≤ 237833635627383 * ‖x‖^2`),
   and proves concrete non-vacuity on both the `Fin 25` star `K_{1,24}` (`B_1`) and a `Fin 33`
   2-shell commuting-diamond subgraph of `B_2` using Depth-4 flags `0` and `3`.
3. **`thm_sd4_combined_spectral_bracket`:**
   Combines the machine-checked CF 1-step lower witness `> 913 / 80 = 11.4125` imported directly
   from `Vibe.SpectralSharpExt.thm_sse_cf_lower_bound` with the exact Depth-4 automaton ceiling
   `U_4 = 237833635627383 / 20779385000000 < 11445654 / 1000000` and proves strict rational
   comparison `913 / 80 < U_4 < U_3` (`1004723003981 / 87717000000`).

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace SpectralDepth4Bracket

open Vibe.SpectralDepth4Data

/-! ============================================================================================
 SECTION 1: Exact Rational Reciprocal Schur Bound & Chunked Range Helpers
 ============================================================================================ -/

def sd4AllRange (P : Nat → Bool) : Nat → Nat → Bool
  | _, 0 => true
  | start, len + 1 => P start && sd4AllRange P (start + 1) len

private theorem sd4_allRange_mem (P : Nat → Bool) :
    ∀ (len start i : Nat), sd4AllRange P start len = true → start ≤ i → i < start + len → P i = true := by
  intro len
  induction len with
  | zero => intro start i _ h1 h2; omega
  | succ k ih =>
    intro start i hAll h1 h2
    simp only [sd4AllRange, Bool.and_eq_true] at hAll
    by_cases hEq : i = start
    · subst hEq; exact hAll.1
    · exact ih (start + 1) i hAll.2 (by omega) (by omega)

/-- Exact integer quadratic form `∑_{i,j} A(i,j) x_i x_j` and squared norm `∑_i x_i^2`. -/
def sd4QuadForm {n : Nat} (A : Fin n → Fin n → Bool) (x : Fin n → Int) : Int :=
  ∑ i : Fin n, ∑ j : Fin n, if A i j = true then x i * x j else 0

def sd4NormSq {n : Nat} (x : Fin n → Int) : Int :=
  ∑ i : Fin n, x i * x i

/-- Exact rational reciprocal edge weight `p(e)/Q` upward and `Q/p(e)` downward. -/
def sd4FlagWeightRat {n m : Nat} (Q : Int) (p : Fin m → Int) (depth : Fin n → Nat)
    (eFlag : Fin n → Fin n → Fin m) (i j : Fin n) : Rat :=
  if depth j = depth i + 1 then (p (eFlag i j) : Rat) / (Q : Rat)
  else (Q : Rat) / (p (eFlag i j) : Rat)

/-- Exact rational reciprocal Schur row sum at vertex `i`. -/
def sd4RowSumGraphRat {n m : Nat} (A : Fin n → Fin n → Bool) (Q : Int) (p : Fin m → Int)
    (depth : Fin n → Nat) (eFlag : Fin n → Fin n → Fin m) (i : Fin n) : Rat :=
  ∑ j : Fin n, if A i j = true then sd4FlagWeightRat Q p depth eFlag i j else 0

private theorem sd4_rat_reciprocal_amgm (a b q r : Rat) (hq : 0 < q) (hr : 0 < r) :
    2 * (a * b) ≤ (r / q) * (a * a) + (q / r) * (b * b) ∧
    -(2 * (a * b)) ≤ (r / q) * (a * a) + (q / r) * (b * b) := by
  have hqr : 0 < q * r := mul_pos hq hr
  have h1 : 0 ≤ (r * a - q * b) * (r * a - q * b) := mul_self_nonneg _
  have h2 : 0 ≤ (r * a + q * b) * (r * a + q * b) := mul_self_nonneg _
  have hEq1 : (r / q) * (a * a) + (q / r) * (b * b) - 2 * (a * b) =
      ((r * a - q * b) * (r * a - q * b)) / (q * r) := by
    field_simp [hq.ne', hr.ne']; ring
  have hEq2 : (r / q) * (a * a) + (q / r) * (b * b) + 2 * (a * b) =
      ((r * a + q * b) * (r * a + q * b)) / (q * r) := by
    field_simp [hq.ne', hr.ne']; ring
  exact ⟨by linarith [div_nonneg h1 hqr.le], by linarith [div_nonneg h2 hqr.le]⟩

/-- Arbitrary finite symmetric bipartite subgraph Schur bound with rational reciprocal weights. -/
theorem sd4_rat_reciprocal_schur_bound {n m : Nat}
    (A : Fin n → Fin n → Bool)
    (hSym : ∀ i j : Fin n, A i j = A j i)
    (depth : Fin n → Nat)
    (eFlag : Fin n → Fin n → Fin m)
    (hFlagSym : ∀ i j : Fin n, A i j = true → eFlag i j = eFlag j i)
    (hBip : ∀ i j : Fin n, A i j = true → depth j = depth i + 1 ∨ depth i = depth j + 1)
    (Q : Int) (hQ : 0 < Q)
    (p : Fin m → Int) (hp : ∀ e : Fin m, 0 < p e)
    (MNum MDen : Int) (hMDen : 0 < MDen)
    (hRow : ∀ i : Fin n, sd4RowSumGraphRat A Q p depth eFlag i ≤ (MNum : Rat) / (MDen : Rat))
    (x : Fin n → Int) :
    MDen * sd4QuadForm A x ≤ MNum * sd4NormSq x ∧
    -(MDen * sd4QuadForm A x) ≤ MNum * sd4NormSq x := by
  have hQRat : (0 : Rat) < (Q : Rat) := by exact_mod_cast hQ
  have hpRat : ∀ e : Fin m, (0 : Rat) < (p e : Rat) := fun e => by exact_mod_cast hp e
  have hMDenRat : (0 : Rat) < (MDen : Rat) := by exact_mod_cast hMDen
  have hCastQuad : ((sd4QuadForm A x : Int) : Rat) =
      ∑ i : Fin n, ∑ j : Fin n, if A i j = true then (x i : Rat) * (x j : Rat) else 0 := by
    unfold sd4QuadForm; push_cast
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    split_ifs <;> simp
  have hCastNorm : ((sd4NormSq x : Int) : Rat) = ∑ i : Fin n, (x i : Rat) * (x i : Rat) := by
    unfold sd4NormSq; push_cast; rfl
  have hCore : ∀ s : Rat, (s = 1 ∨ s = -1) →
      s * ((sd4QuadForm A x : Int) : Rat) ≤ ((MNum : Rat) / (MDen : Rat)) * ((sd4NormSq x : Int) : Rat) := by
    intro s hs
    have hEdge : ∀ i j : Fin n,
        (if A i j = true then 2 * (s * ((x i : Rat) * (x j : Rat))) else 0) ≤
        (if A i j = true then sd4FlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
        (if A i j = true then sd4FlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) := by
      intro i j
      split_ifs with hA
      · have hfs := hFlagSym i j hA
        have hAM := sd4_rat_reciprocal_amgm (x i : Rat) (x j : Rat) (Q : Rat) (p (eFlag i j) : Rat) hQRat (hpRat _)
        unfold sd4FlagWeightRat
        cases hBip i j hA with
        | inl hUp =>
          have hNotDn : ¬ (depth i = depth i + 1 + 1) := by omega
          simp only [hUp, hNotDn, ↓reduceIte, ← hfs]
          rcases hs with rfl | rfl <;> linarith [hAM.1, hAM.2]
        | inr hDn =>
          have hNotUp : ¬ (depth j = depth j + 1 + 1) := by omega
          have hAM2 := sd4_rat_reciprocal_amgm (x j : Rat) (x i : Rat) (Q : Rat) (p (eFlag i j) : Rat) hQRat (hpRat _)
          simp only [hDn, hNotUp, ↓reduceIte, ← hfs]
          rcases hs with rfl | rfl <;> linarith [hAM2.1, hAM2.2]
      · linarith
    have hSumLe := Finset.sum_le_sum fun i (_ : i ∈ Finset.univ) => Finset.sum_le_sum fun j (_ : j ∈ Finset.univ) => hEdge i j
    have hLHS :
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then 2 * (s * ((x i : Rat) * (x j : Rat))) else 0) =
        2 * (s * ((sd4QuadForm A x : Int) : Rat)) := by
      rw [hCastQuad, Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      split_ifs <;> ring
    have hSplit :
        (∑ i : Fin n, ∑ j : Fin n,
          ((if A i j = true then sd4FlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
           (if A i j = true then sd4FlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0))) =
        2 * (∑ i : Fin n, sd4RowSumGraphRat A Q p depth eFlag i * ((x i : Rat) * (x i : Rat))) := by
      have hAdd : ∀ i : Fin n,
          (∑ j : Fin n,
            ((if A i j = true then sd4FlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
             (if A i j = true then sd4FlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0))) =
          (∑ j : Fin n, if A i j = true then sd4FlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
          (∑ j : Fin n, if A i j = true then sd4FlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) :=
        fun i => Finset.sum_add_distrib
      simp_rw [hAdd, Finset.sum_add_distrib]
      have hRowI : ∀ i : Fin n,
          (∑ j : Fin n, if A i j = true then sd4FlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) =
          sd4RowSumGraphRat A Q p depth eFlag i * ((x i : Rat) * (x i : Rat)) := by
        intro i; unfold sd4RowSumGraphRat; rw [Finset.sum_mul]
        refine Finset.sum_congr rfl fun j _ => ?_; split_ifs <;> ring
      have hSwap :
          (∑ i : Fin n, ∑ j : Fin n, if A i j = true then sd4FlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) =
          (∑ j : Fin n, ∑ i : Fin n, if A j i = true then sd4FlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) := by
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => ?_
        rw [hSym i j]
      rw [hSwap]; simp_rw [hRowI]; ring
    have hRowBound :
        (∑ i : Fin n, sd4RowSumGraphRat A Q p depth eFlag i * ((x i : Rat) * (x i : Rat))) ≤
        ((MNum : Rat) / (MDen : Rat)) * ((sd4NormSq x : Int) : Rat) := by
      rw [hCastNorm, Finset.mul_sum]
      exact Finset.sum_le_sum fun i _ => mul_le_mul_of_nonneg_right (hRow i) (mul_self_nonneg (x i : Rat))
    rw [hLHS, hSplit] at hSumLe
    linarith
  have h1 := hCore 1 (Or.inl rfl)
  have h2 := hCore (-1) (Or.inr rfl)
  have hRat1 : ((MDen * sd4QuadForm A x : Int) : Rat) ≤ ((MNum * sd4NormSq x : Int) : Rat) := by
    have hM := mul_le_mul_of_nonneg_left h1 hMDenRat.le
    push_cast; field_simp [hMDenRat.ne'] at hM ⊢; linarith
  have hRat2 : ((-(MDen * sd4QuadForm A x) : Int) : Rat) ≤ ((MNum * sd4NormSq x : Int) : Rat) := by
    have hM := mul_le_mul_of_nonneg_left h2 hMDenRat.le
    push_cast; field_simp [hMDenRat.ne'] at hM ⊢; linarith
  exact ⟨by exact_mod_cast hRat1, by exact_mod_cast hRat2⟩


/-! ============================================================================================
 SECTION 2: Depth-4 Automaton Structure, Reciprocity & Steinberg Shell Growth
 ============================================================================================ -/

/-- Total upward degree of Depth-4 state `u`. -/
def d4UpDegree (u : Nat) : Nat :=
  (d4UpEdges u).foldl (fun acc (_, _, m) => acc + m) 0

/-- Total upward multiplicities from Depth-4 state `u` grouped by target descent-clique size
    `k' ∈ {1, 2, 3}`. -/
def d4UpByK (u : Nat) : Nat × Nat × Nat :=
  (d4UpEdges u).foldl (fun (c1, c2, c3) (v, _, m) =>
    match d4StateK v with
    | 1 => (c1 + m, c2, c3)
    | 2 => (c1, c2 + m, c3)
    | 3 => (c1, c2, c3 + m)
    | _ => (c1, c2, c3)) (0, 0, 0)

/-- Exact Depth-1 stratum lumpability check on Depth-4 state `u`: every state with descent-clique
    size `k ∈ {0, 1, 2, 3}` has identical outgoing-by-`k'` profile `(24,0,0)`, `(15,8,0)`,
    `(11,8,3)`, or `(9,6,6)`. -/
def d4StateLumpOk (u : Nat) : Bool :=
  match d4StateK u with
  | 0 => d4UpByK u == (24, 0, 0)
  | 1 => d4UpByK u == (15, 8, 0)
  | 2 => d4UpByK u == (11, 8, 3)
  | 3 => d4UpByK u == (9, 6, 6)
  | _ => false

/-- Exact structural, reciprocity, and Depth-1 lumpability check for a single Depth-4 state `u`. -/
def d4StateStructOk (u : Nat) : Bool :=
  let ku := d4StateK u
  let dn := d4DownFlags u
  let ups := d4UpEdges u
  (if u == 0 then ku == 0 else decide (1 ≤ ku ∧ ku ≤ 3)) &&
  decide (dn.length = ku) &&
  decide (ku + d4UpDegree u = 24) &&
  d4StateLumpOk u &&
  dn.all (fun e => decide (e < d4NumFlags) && decide (d4FlagOwner e = u)) &&
  ups.all (fun (v, e, m) =>
    decide (v < d4NumStates) && decide (e < d4NumFlags) && decide (0 < m) &&
    decide (d4FlagOwner e = v) && (d4DownFlags v).any (fun x => x == e))

/-- Exact flag ownership and positivity check for a single Depth-4 flag `e`. -/
def d4FlagOk (e : Nat) : Bool :=
  let ow := d4FlagOwner e
  decide (0 < ow ∧ ow < d4NumStates) &&
  (d4DownFlags ow).any (fun x => x == e) &&
  decide (0 < d4CertP e)

private theorem sd4_struct_c0  : sd4AllRange d4StateStructOk 0    64 = true := by decide
private theorem sd4_struct_c1  : sd4AllRange d4StateStructOk 64   64 = true := by decide
private theorem sd4_struct_c2  : sd4AllRange d4StateStructOk 128  64 = true := by decide
private theorem sd4_struct_c3  : sd4AllRange d4StateStructOk 192  64 = true := by decide
private theorem sd4_struct_c4  : sd4AllRange d4StateStructOk 256  64 = true := by decide
private theorem sd4_struct_c5  : sd4AllRange d4StateStructOk 320  64 = true := by decide
private theorem sd4_struct_c6  : sd4AllRange d4StateStructOk 384  64 = true := by decide
private theorem sd4_struct_c7  : sd4AllRange d4StateStructOk 448  64 = true := by decide
private theorem sd4_struct_c8  : sd4AllRange d4StateStructOk 512  64 = true := by decide
private theorem sd4_struct_c9  : sd4AllRange d4StateStructOk 576  64 = true := by decide
private theorem sd4_struct_c10 : sd4AllRange d4StateStructOk 640  64 = true := by decide
private theorem sd4_struct_c11 : sd4AllRange d4StateStructOk 704  64 = true := by decide
private theorem sd4_struct_c12 : sd4AllRange d4StateStructOk 768  64 = true := by decide
private theorem sd4_struct_c13 : sd4AllRange d4StateStructOk 832  64 = true := by decide
private theorem sd4_struct_c14 : sd4AllRange d4StateStructOk 896  64 = true := by decide
private theorem sd4_struct_c15 : sd4AllRange d4StateStructOk 960  64 = true := by decide
private theorem sd4_struct_c16 : sd4AllRange d4StateStructOk 1024 64 = true := by decide
private theorem sd4_struct_c17 : sd4AllRange d4StateStructOk 1088 64 = true := by decide
private theorem sd4_struct_c18 : sd4AllRange d4StateStructOk 1152 64 = true := by decide
private theorem sd4_struct_c19 : sd4AllRange d4StateStructOk 1216 64 = true := by decide
private theorem sd4_struct_c20 : sd4AllRange d4StateStructOk 1280 64 = true := by decide
private theorem sd4_struct_c21 : sd4AllRange d4StateStructOk 1344 64 = true := by decide
private theorem sd4_struct_c22 : sd4AllRange d4StateStructOk 1408 64 = true := by decide
private theorem sd4_struct_c23 : sd4AllRange d4StateStructOk 1472 64 = true := by decide
private theorem sd4_struct_c24 : sd4AllRange d4StateStructOk 1536 64 = true := by decide
private theorem sd4_struct_c25 : sd4AllRange d4StateStructOk 1600 64 = true := by decide
private theorem sd4_struct_c26 : sd4AllRange d4StateStructOk 1664 64 = true := by decide
private theorem sd4_struct_c27 : sd4AllRange d4StateStructOk 1728 64 = true := by decide
private theorem sd4_struct_c28 : sd4AllRange d4StateStructOk 1792 64 = true := by decide
private theorem sd4_struct_c29 : sd4AllRange d4StateStructOk 1856 64 = true := by decide
private theorem sd4_struct_c30 : sd4AllRange d4StateStructOk 1920 64 = true := by decide
private theorem sd4_struct_c31 : sd4AllRange d4StateStructOk 1984 64 = true := by decide
private theorem sd4_struct_c32 : sd4AllRange d4StateStructOk 2048 64 = true := by decide
private theorem sd4_struct_c33 : sd4AllRange d4StateStructOk 2112 64 = true := by decide
private theorem sd4_struct_c34 : sd4AllRange d4StateStructOk 2176 21 = true := by decide

private theorem sd4_all_states_struct_ok (u : Fin 2197) : d4StateStructOk u.val = true := by
  have hu := u.isLt
  have hb : u.val / 64 < 35 := by omega
  have hq : u.val = 64 * (u.val / 64) + u.val % 64 := by omega
  have hr : u.val % 64 < 64 := by omega
  match hdiv : u.val / 64 with
  | 0  => exact sd4_allRange_mem _ 64 0    u.val sd4_struct_c0  (by omega) (by omega)
  | 1  => exact sd4_allRange_mem _ 64 64   u.val sd4_struct_c1  (by omega) (by omega)
  | 2  => exact sd4_allRange_mem _ 64 128  u.val sd4_struct_c2  (by omega) (by omega)
  | 3  => exact sd4_allRange_mem _ 64 192  u.val sd4_struct_c3  (by omega) (by omega)
  | 4  => exact sd4_allRange_mem _ 64 256  u.val sd4_struct_c4  (by omega) (by omega)
  | 5  => exact sd4_allRange_mem _ 64 320  u.val sd4_struct_c5  (by omega) (by omega)
  | 6  => exact sd4_allRange_mem _ 64 384  u.val sd4_struct_c6  (by omega) (by omega)
  | 7  => exact sd4_allRange_mem _ 64 448  u.val sd4_struct_c7  (by omega) (by omega)
  | 8  => exact sd4_allRange_mem _ 64 512  u.val sd4_struct_c8  (by omega) (by omega)
  | 9  => exact sd4_allRange_mem _ 64 576  u.val sd4_struct_c9  (by omega) (by omega)
  | 10 => exact sd4_allRange_mem _ 64 640  u.val sd4_struct_c10 (by omega) (by omega)
  | 11 => exact sd4_allRange_mem _ 64 704  u.val sd4_struct_c11 (by omega) (by omega)
  | 12 => exact sd4_allRange_mem _ 64 768  u.val sd4_struct_c12 (by omega) (by omega)
  | 13 => exact sd4_allRange_mem _ 64 832  u.val sd4_struct_c13 (by omega) (by omega)
  | 14 => exact sd4_allRange_mem _ 64 896  u.val sd4_struct_c14 (by omega) (by omega)
  | 15 => exact sd4_allRange_mem _ 64 960  u.val sd4_struct_c15 (by omega) (by omega)
  | 16 => exact sd4_allRange_mem _ 64 1024 u.val sd4_struct_c16 (by omega) (by omega)
  | 17 => exact sd4_allRange_mem _ 64 1088 u.val sd4_struct_c17 (by omega) (by omega)
  | 18 => exact sd4_allRange_mem _ 64 1152 u.val sd4_struct_c18 (by omega) (by omega)
  | 19 => exact sd4_allRange_mem _ 64 1216 u.val sd4_struct_c19 (by omega) (by omega)
  | 20 => exact sd4_allRange_mem _ 64 1280 u.val sd4_struct_c20 (by omega) (by omega)
  | 21 => exact sd4_allRange_mem _ 64 1344 u.val sd4_struct_c21 (by omega) (by omega)
  | 22 => exact sd4_allRange_mem _ 64 1408 u.val sd4_struct_c22 (by omega) (by omega)
  | 23 => exact sd4_allRange_mem _ 64 1472 u.val sd4_struct_c23 (by omega) (by omega)
  | 24 => exact sd4_allRange_mem _ 64 1536 u.val sd4_struct_c24 (by omega) (by omega)
  | 25 => exact sd4_allRange_mem _ 64 1600 u.val sd4_struct_c25 (by omega) (by omega)
  | 26 => exact sd4_allRange_mem _ 64 1664 u.val sd4_struct_c26 (by omega) (by omega)
  | 27 => exact sd4_allRange_mem _ 64 1728 u.val sd4_struct_c27 (by omega) (by omega)
  | 28 => exact sd4_allRange_mem _ 64 1792 u.val sd4_struct_c28 (by omega) (by omega)
  | 29 => exact sd4_allRange_mem _ 64 1856 u.val sd4_struct_c29 (by omega) (by omega)
  | 30 => exact sd4_allRange_mem _ 64 1920 u.val sd4_struct_c30 (by omega) (by omega)
  | 31 => exact sd4_allRange_mem _ 64 1984 u.val sd4_struct_c31 (by omega) (by omega)
  | 32 => exact sd4_allRange_mem _ 64 2048 u.val sd4_struct_c32 (by omega) (by omega)
  | 33 => exact sd4_allRange_mem _ 64 2112 u.val sd4_struct_c33 (by omega) (by omega)
  | 34 => exact sd4_allRange_mem _ 21 2176 u.val sd4_struct_c34 (by omega) (by omega)
  | k + 35 => omega

private theorem sd4_flag_c0  : sd4AllRange d4FlagOk 0    64 = true := by decide
private theorem sd4_flag_c1  : sd4AllRange d4FlagOk 64   64 = true := by decide
private theorem sd4_flag_c2  : sd4AllRange d4FlagOk 128  64 = true := by decide
private theorem sd4_flag_c3  : sd4AllRange d4FlagOk 192  64 = true := by decide
private theorem sd4_flag_c4  : sd4AllRange d4FlagOk 256  64 = true := by decide
private theorem sd4_flag_c5  : sd4AllRange d4FlagOk 320  64 = true := by decide
private theorem sd4_flag_c6  : sd4AllRange d4FlagOk 384  64 = true := by decide
private theorem sd4_flag_c7  : sd4AllRange d4FlagOk 448  64 = true := by decide
private theorem sd4_flag_c8  : sd4AllRange d4FlagOk 512  64 = true := by decide
private theorem sd4_flag_c9  : sd4AllRange d4FlagOk 576  64 = true := by decide
private theorem sd4_flag_c10 : sd4AllRange d4FlagOk 640  64 = true := by decide
private theorem sd4_flag_c11 : sd4AllRange d4FlagOk 704  64 = true := by decide
private theorem sd4_flag_c12 : sd4AllRange d4FlagOk 768  64 = true := by decide
private theorem sd4_flag_c13 : sd4AllRange d4FlagOk 832  64 = true := by decide
private theorem sd4_flag_c14 : sd4AllRange d4FlagOk 896  64 = true := by decide
private theorem sd4_flag_c15 : sd4AllRange d4FlagOk 960  64 = true := by decide
private theorem sd4_flag_c16 : sd4AllRange d4FlagOk 1024 64 = true := by decide
private theorem sd4_flag_c17 : sd4AllRange d4FlagOk 1088 64 = true := by decide
private theorem sd4_flag_c18 : sd4AllRange d4FlagOk 1152 64 = true := by decide
private theorem sd4_flag_c19 : sd4AllRange d4FlagOk 1216 64 = true := by decide
private theorem sd4_flag_c20 : sd4AllRange d4FlagOk 1280 64 = true := by decide
private theorem sd4_flag_c21 : sd4AllRange d4FlagOk 1344 64 = true := by decide
private theorem sd4_flag_c22 : sd4AllRange d4FlagOk 1408 64 = true := by decide
private theorem sd4_flag_c23 : sd4AllRange d4FlagOk 1472 64 = true := by decide
private theorem sd4_flag_c24 : sd4AllRange d4FlagOk 1536 64 = true := by decide
private theorem sd4_flag_c25 : sd4AllRange d4FlagOk 1600 64 = true := by decide
private theorem sd4_flag_c26 : sd4AllRange d4FlagOk 1664 64 = true := by decide
private theorem sd4_flag_c27 : sd4AllRange d4FlagOk 1728 64 = true := by decide
private theorem sd4_flag_c28 : sd4AllRange d4FlagOk 1792 64 = true := by decide
private theorem sd4_flag_c29 : sd4AllRange d4FlagOk 1856 64 = true := by decide
private theorem sd4_flag_c30 : sd4AllRange d4FlagOk 1920 64 = true := by decide
private theorem sd4_flag_c31 : sd4AllRange d4FlagOk 1984 64 = true := by decide
private theorem sd4_flag_c32 : sd4AllRange d4FlagOk 2048 64 = true := by decide
private theorem sd4_flag_c33 : sd4AllRange d4FlagOk 2112 64 = true := by decide
private theorem sd4_flag_c34 : sd4AllRange d4FlagOk 2176 64 = true := by decide
private theorem sd4_flag_c35 : sd4AllRange d4FlagOk 2240 64 = true := by decide
private theorem sd4_flag_c36 : sd4AllRange d4FlagOk 2304 64 = true := by decide
private theorem sd4_flag_c37 : sd4AllRange d4FlagOk 2368 64 = true := by decide
private theorem sd4_flag_c38 : sd4AllRange d4FlagOk 2432 64 = true := by decide
private theorem sd4_flag_c39 : sd4AllRange d4FlagOk 2496 64 = true := by decide
private theorem sd4_flag_c40 : sd4AllRange d4FlagOk 2560 64 = true := by decide
private theorem sd4_flag_c41 : sd4AllRange d4FlagOk 2624 64 = true := by decide
private theorem sd4_flag_c42 : sd4AllRange d4FlagOk 2688 64 = true := by decide
private theorem sd4_flag_c43 : sd4AllRange d4FlagOk 2752 49 = true := by decide

private theorem sd4_all_flags_ok (e : Fin 2801) : d4FlagOk e.val = true := by
  have he := e.isLt
  have hb : e.val / 64 < 44 := by omega
  have hq : e.val = 64 * (e.val / 64) + e.val % 64 := by omega
  have hr : e.val % 64 < 64 := by omega
  match hdiv : e.val / 64 with
  | 0  => exact sd4_allRange_mem _ 64 0    e.val sd4_flag_c0  (by omega) (by omega)
  | 1  => exact sd4_allRange_mem _ 64 64   e.val sd4_flag_c1  (by omega) (by omega)
  | 2  => exact sd4_allRange_mem _ 64 128  e.val sd4_flag_c2  (by omega) (by omega)
  | 3  => exact sd4_allRange_mem _ 64 192  e.val sd4_flag_c3  (by omega) (by omega)
  | 4  => exact sd4_allRange_mem _ 64 256  e.val sd4_flag_c4  (by omega) (by omega)
  | 5  => exact sd4_allRange_mem _ 64 320  e.val sd4_flag_c5  (by omega) (by omega)
  | 6  => exact sd4_allRange_mem _ 64 384  e.val sd4_flag_c6  (by omega) (by omega)
  | 7  => exact sd4_allRange_mem _ 64 448  e.val sd4_flag_c7  (by omega) (by omega)
  | 8  => exact sd4_allRange_mem _ 64 512  e.val sd4_flag_c8  (by omega) (by omega)
  | 9  => exact sd4_allRange_mem _ 64 576  e.val sd4_flag_c9  (by omega) (by omega)
  | 10 => exact sd4_allRange_mem _ 64 640  e.val sd4_flag_c10 (by omega) (by omega)
  | 11 => exact sd4_allRange_mem _ 64 704  e.val sd4_flag_c11 (by omega) (by omega)
  | 12 => exact sd4_allRange_mem _ 64 768  e.val sd4_flag_c12 (by omega) (by omega)
  | 13 => exact sd4_allRange_mem _ 64 832  e.val sd4_flag_c13 (by omega) (by omega)
  | 14 => exact sd4_allRange_mem _ 64 896  e.val sd4_flag_c14 (by omega) (by omega)
  | 15 => exact sd4_allRange_mem _ 64 960  e.val sd4_flag_c15 (by omega) (by omega)
  | 16 => exact sd4_allRange_mem _ 64 1024 e.val sd4_flag_c16 (by omega) (by omega)
  | 17 => exact sd4_allRange_mem _ 64 1088 e.val sd4_flag_c17 (by omega) (by omega)
  | 18 => exact sd4_allRange_mem _ 64 1152 e.val sd4_flag_c18 (by omega) (by omega)
  | 19 => exact sd4_allRange_mem _ 64 1216 e.val sd4_flag_c19 (by omega) (by omega)
  | 20 => exact sd4_allRange_mem _ 64 1280 e.val sd4_flag_c20 (by omega) (by omega)
  | 21 => exact sd4_allRange_mem _ 64 1344 e.val sd4_flag_c21 (by omega) (by omega)
  | 22 => exact sd4_allRange_mem _ 64 1408 e.val sd4_flag_c22 (by omega) (by omega)
  | 23 => exact sd4_allRange_mem _ 64 1472 e.val sd4_flag_c23 (by omega) (by omega)
  | 24 => exact sd4_allRange_mem _ 64 1536 e.val sd4_flag_c24 (by omega) (by omega)
  | 25 => exact sd4_allRange_mem _ 64 1600 e.val sd4_flag_c25 (by omega) (by omega)
  | 26 => exact sd4_allRange_mem _ 64 1664 e.val sd4_flag_c26 (by omega) (by omega)
  | 27 => exact sd4_allRange_mem _ 64 1728 e.val sd4_flag_c27 (by omega) (by omega)
  | 28 => exact sd4_allRange_mem _ 64 1792 e.val sd4_flag_c28 (by omega) (by omega)
  | 29 => exact sd4_allRange_mem _ 64 1856 e.val sd4_flag_c29 (by omega) (by omega)
  | 30 => exact sd4_allRange_mem _ 64 1920 e.val sd4_flag_c30 (by omega) (by omega)
  | 31 => exact sd4_allRange_mem _ 64 1984 e.val sd4_flag_c31 (by omega) (by omega)
  | 32 => exact sd4_allRange_mem _ 64 2048 e.val sd4_flag_c32 (by omega) (by omega)
  | 33 => exact sd4_allRange_mem _ 64 2112 e.val sd4_flag_c33 (by omega) (by omega)
  | 34 => exact sd4_allRange_mem _ 64 2176 e.val sd4_flag_c34 (by omega) (by omega)
  | 35 => exact sd4_allRange_mem _ 64 2240 e.val sd4_flag_c35 (by omega) (by omega)
  | 36 => exact sd4_allRange_mem _ 64 2304 e.val sd4_flag_c36 (by omega) (by omega)
  | 37 => exact sd4_allRange_mem _ 64 2368 e.val sd4_flag_c37 (by omega) (by omega)
  | 38 => exact sd4_allRange_mem _ 64 2432 e.val sd4_flag_c38 (by omega) (by omega)
  | 39 => exact sd4_allRange_mem _ 64 2496 e.val sd4_flag_c39 (by omega) (by omega)
  | 40 => exact sd4_allRange_mem _ 64 2560 e.val sd4_flag_c40 (by omega) (by omega)
  | 41 => exact sd4_allRange_mem _ 64 2624 e.val sd4_flag_c41 (by omega) (by omega)
  | 42 => exact sd4_allRange_mem _ 64 2688 e.val sd4_flag_c42 (by omega) (by omega)
  | 43 => exact sd4_allRange_mem _ 49 2752 e.val sd4_flag_c43 (by omega) (by omega)
  | k + 44 => omega

/-- Exact Steinberg spherical growth recurrence `ballShell r` for `{3, 4, 3, 4}` (`r = 0..7`),
    from `W(z) = (1 + z)^3 / (1 - 21 z + 51 z^2 - 23 z^3)`. -/
def steinbergShell3434 : Nat → Nat
  | 0 => 1
  | 1 => 24
  | 2 => 456
  | 3 => 8376
  | n + 4 => 21 * steinbergShell3434 (n + 3) + 23 * steinbergShell3434 (n + 1) -
             51 * steinbergShell3434 (n + 2)

/-- Sparse Depth-4 shell pushforward `(state, count)` with exact divisibility by `d4StateK v`. -/
def d4AssocAdd (v delta : Nat) : List (Nat × Nat) → List (Nat × Nat)
  | [] => [(v, delta)]
  | (u, c) :: rest =>
    if v < u then (v, delta) :: (u, c) :: rest
    else if v = u then (u, c + delta) :: rest
    else (u, c) :: d4AssocAdd v delta rest

def d4PushShell (cur : List (Nat × Nat)) : Option (List (Nat × Nat)) :=
  let raw := cur.foldl (fun acc (u, nu) =>
    (d4UpEdges u).foldl (fun acc2 (v, _, m) => d4AssocAdd v (nu * m) acc2) acc) []
  raw.foldr (fun (v, tot) accOpt =>
    match accOpt with
    | none => none
    | some acc =>
      let kv := d4StateK v
      if kv > 0 && tot % kv == 0 then some ((v, tot / kv) :: acc) else none) (some [])

def d4NextShellTotal (cur : List (Nat × Nat)) : Option Nat :=
  let ok := cur.all (fun (u, _) =>
    (d4UpEdges u).all (fun (v, _, _) =>
      let kv := d4StateK v
      kv == 1 || kv == 2 || kv == 3))
  let sum6 := cur.foldl (fun acc (u, nu) =>
    (d4UpEdges u).foldl (fun acc2 (v, _, m) =>
      let kv := d4StateK v
      if kv == 1 then acc2 + nu * m * 6
      else if kv == 2 then acc2 + nu * m * 3
      else if kv == 3 then acc2 + nu * m * 2
      else acc2) acc) 0
  if ok && sum6 % 6 == 0 then some (sum6 / 6) else none

def d4ShellCountFrom (r : Nat) : Option Nat :=
  let rec go : Nat → List (Nat × Nat) → Option Nat
    | 0, cur => some (cur.foldl (fun acc (_, c) => acc + c) 0)
    | 1, cur => d4NextShellTotal cur
    | k + 2, cur =>
      match d4PushShell cur with
      | none => none
      | some nxt => go (k + 1) nxt
  go r [(0, 1)]

set_option maxRecDepth 4096 in
private theorem sd4_shells_0_3 :
    d4ShellCountFrom 0 = some 1 ∧
    d4ShellCountFrom 1 = some 24 ∧
    d4ShellCountFrom 2 = some 456 ∧
    d4ShellCountFrom 3 = some 8376 := by
  decide

set_option maxRecDepth 8192 in
private theorem sd4_shell_4 : d4ShellCountFrom 4 = some 153192 := by
  decide

private theorem sd4_steinberg_0_7 :
    steinbergShell3434 0 = 1 ∧ steinbergShell3434 1 = 24 ∧
    steinbergShell3434 2 = 456 ∧ steinbergShell3434 3 = 8376 ∧
    steinbergShell3434 4 = 153192 ∧ steinbergShell3434 5 = 2800344 ∧
    steinbergShell3434 6 = 51187080 ∧ steinbergShell3434 7 = 935634552 := by
  decide

/-- Exact Depth-1 lumped stratum vector `(c_1, c_2, c_3)` of the Depth-4 automaton at radius `r ≥ 1`,
    derived directly from the certified outgoing-by-`k'` matrix `T = [[15,4,0],[11,4,1],[9,3,2]]`
    (`M_up[k][k'] / k'` across all `2,197` states). -/
def d4StratumVec : Nat → Nat × Nat × Nat
  | 0 => (0, 0, 0)
  | 1 => (24, 0, 0)
  | n + 2 =>
    let (c1, c2, c3) := d4StratumVec (n + 1)
    (15 * c1 + 11 * c2 + 9 * c3, 4 * c1 + 4 * c2 + 3 * c3, c2 + 2 * c3)

/-- Total shell cardinality `|S_r|` produced by the lumped Depth-4 transition operator for all `r : Nat`. -/
def d4LumpedShellTotal : Nat → Nat
  | 0 => 1
  | n + 1 =>
    let (c1, c2, c3) := d4StratumVec (n + 1)
    c1 + c2 + c3

private theorem sd4_lumped_step_rec (n : Nat) :
    d4LumpedShellTotal (n + 4) + 51 * d4LumpedShellTotal (n + 2) =
    21 * d4LumpedShellTotal (n + 3) + 23 * d4LumpedShellTotal (n + 1) := by
  unfold d4LumpedShellTotal
  rcases h1 : d4StratumVec (n + 1) with ⟨a, b, c⟩
  simp only [d4StratumVec, h1]
  omega

private theorem sd4_steinberg_step_eq (n : Nat) :
    51 * steinbergShell3434 (n + 2) ≤ 21 * steinbergShell3434 (n + 3) + 23 * steinbergShell3434 (n + 1) ∧
    d4LumpedShellTotal (n + 1) = steinbergShell3434 (n + 1) ∧
    d4LumpedShellTotal (n + 2) = steinbergShell3434 (n + 2) ∧
    d4LumpedShellTotal (n + 3) = steinbergShell3434 (n + 3) := by
  induction n with
  | zero => decide
  | succ k ih =>
    rcases ih with ⟨_, h1, h2, h3⟩
    have hRec := sd4_lumped_step_rec k
    have hGe : 51 * steinbergShell3434 (k + 2) ≤ 21 * steinbergShell3434 (k + 3) + 23 * steinbergShell3434 (k + 1) := by
      rw [← h1, ← h2, ← h3]; omega
    have h4 : d4LumpedShellTotal (k + 4) = steinbergShell3434 (k + 4) := by
      unfold steinbergShell3434
      rw [← h1, ← h2, ← h3]; omega
    have hRec2 : d4LumpedShellTotal (k + 5) + 51 * d4LumpedShellTotal (k + 3) =
        21 * d4LumpedShellTotal (k + 4) + 23 * d4LumpedShellTotal (k + 2) := sd4_lumped_step_rec (k + 1)
    have hGe2 : 51 * steinbergShell3434 (k + 3) ≤ 21 * steinbergShell3434 (k + 4) + 23 * steinbergShell3434 (k + 2) := by
      rw [← h2, ← h3, ← h4]; omega
    exact ⟨hGe2, h2, h3, h4⟩

private theorem sd4_lumped_eq_steinberg : ∀ r : Nat, d4LumpedShellTotal r = steinbergShell3434 r
  | 0 => rfl
  | n + 1 => (sd4_steinberg_step_eq n).2.1

/-- Edge multiplicity from Depth-4 state `u` to target state `v` directly from `d4UpEdges u`. -/
def d4EdgeMult (u v : Nat) : Nat :=
  (d4UpEdges u).foldl (fun acc (w, _, m) => if w = v then acc + m else acc) 0

/-- Exact `2,197`-state shell pushforward step computed directly from the `2,197`-state transition
    table `d4UpEdges`: for each target state `v` with `d4StateK v > 0`, sums incoming weighted
    multiplicities `f u * d4EdgeMult u v` across all `u : Fin 2197` and divides by `d4StateK v`. -/
def d4TransStep (f : Fin 2197 → Rat) (v : Fin 2197) : Rat :=
  if d4StateK v.val = 0 then 0
  else (∑ u : Fin 2197, f u * (d4EdgeMult u.val v.val : Rat)) / (d4StateK v.val : Rat)

/-- Exact `2,197`-state shell distribution `d4ShellDist r : Fin 2197 → Rat` at arbitrary radius
    `r : Nat`, starting at origin state `0` and iterating `d4TransStep` (`d4UpEdges`) `r` times. -/
def d4ShellDist : Nat → Fin 2197 → Rat
  | 0 => fun u => if u.val = 0 then 1 else 0
  | r + 1 => d4TransStep (d4ShellDist r)

/-- Stratum mass of a `2,197`-state distribution `f` on states of descent-clique size `k`. -/
def d4StratumMass (f : Fin 2197 → Rat) (k : Nat) : Rat :=
  ∑ u : Fin 2197, if d4StateK u.val = k then f u else 0

/-- Total shell cardinality `∑ u : Fin 2197, d4ShellDist r u` of the `2,197`-state Depth-4
    automaton transition operator `d4UpEdges` at radius `r : Nat`. -/
def d4AutomatonShellTotal (r : Nat) : Rat :=
  ∑ u : Fin 2197, d4ShellDist r u

private def d4UpByKStep (acc : Nat × Nat × Nat) (x : Nat × Nat × Nat) : Nat × Nat × Nat :=
  let (c1, c2, c3) := acc
  let (v, _, m) := x
  match d4StateK v with
  | 1 => (c1 + m, c2, c3)
  | 2 => (c1, c2 + m, c3)
  | 3 => (c1, c2, c3 + m)
  | _ => (c1, c2, c3)

private theorem sd4_foldl_edgeMult_shift (v : Nat) (l : List (Nat × Nat × Nat)) (acc : Nat) :
    l.foldl (fun a (w, _, m) => if w = v then a + m else a) acc =
    acc + l.foldl (fun a (w, _, m) => if w = v then a + m else a) 0 := by
  induction l generalizing acc with
  | nil => simp
  | cons hd tl ih =>
    rcases hd with ⟨w, e, m⟩
    simp only [List.foldl_cons]
    by_cases h : w = v
    · simp only [h, ↓reduceIte, zero_add]
      rw [ih (acc + m), ih m]; omega
    · simp only [h, ↓reduceIte]
      exact ih acc

private theorem sd4_foldl_upByK_shift (l : List (Nat × Nat × Nat)) (a1 a2 a3 : Nat) :
    (l.foldl d4UpByKStep (a1, a2, a3)).1 = a1 + (l.foldl d4UpByKStep (0, 0, 0)).1 ∧
    (l.foldl d4UpByKStep (a1, a2, a3)).2.1 = a2 + (l.foldl d4UpByKStep (0, 0, 0)).2.1 ∧
    (l.foldl d4UpByKStep (a1, a2, a3)).2.2 = a3 + (l.foldl d4UpByKStep (0, 0, 0)).2.2 := by
  induction l generalizing a1 a2 a3 with
  | nil => simp
  | cons hd tl ih =>
    rcases hd with ⟨w, e, m⟩
    simp only [List.foldl_cons, d4UpByKStep]
    match d4StateK w with
    | 1 =>
      dsimp only
      have h1 := ih (a1 + m) a2 a3
      have h0 := ih m 0 0
      simp only [zero_add] at h0 ⊢
      omega
    | 2 =>
      dsimp only
      have h1 := ih a1 (a2 + m) a3
      have h0 := ih 0 m 0
      simp only [zero_add] at h0 ⊢
      omega
    | 3 =>
      dsimp only
      have h1 := ih a1 a2 (a3 + m)
      have h0 := ih 0 0 m
      simp only [zero_add] at h0 ⊢
      omega
    | 0 | _ + 4 =>
      dsimp only
      exact ih a1 a2 a3

private theorem sd4_sum_edgeMult_eq_upByK (l : List (Nat × Nat × Nat))
    (hBnd : ∀ x ∈ l, x.1 < 2197) :
    (∑ v : Fin 2197, if d4StateK v.val = 1 then
      l.foldl (fun a (w, _, m) => if w = v.val then a + m else a) 0 else 0) =
      (l.foldl d4UpByKStep (0, 0, 0)).1 ∧
    (∑ v : Fin 2197, if d4StateK v.val = 2 then
      l.foldl (fun a (w, _, m) => if w = v.val then a + m else a) 0 else 0) =
      (l.foldl d4UpByKStep (0, 0, 0)).2.1 ∧
    (∑ v : Fin 2197, if d4StateK v.val = 3 then
      l.foldl (fun a (w, _, m) => if w = v.val then a + m else a) 0 else 0) =
      (l.foldl d4UpByKStep (0, 0, 0)).2.2 := by
  induction l with
  | nil => simp
  | cons hd tl ih =>
    rcases hd with ⟨w, e, m⟩
    have hw : w < 2197 := hBnd (w, e, m) (by simp)
    have htl := ih (fun x hx => hBnd x (by simp [hx]))
    have hPoint : ∀ k' : Nat,
        (∑ v : Fin 2197, if d4StateK v.val = k' then
          ((w, e, m) :: tl).foldl (fun a (w', _, m') => if w' = v.val then a + m' else a) 0 else 0) =
        (if d4StateK w = k' then m else 0) +
        (∑ v : Fin 2197, if d4StateK v.val = k' then
          tl.foldl (fun a (w', _, m') => if w' = v.val then a + m' else a) 0 else 0) := by
      intro k'
      have hSplit : ∀ v : Fin 2197,
          (if d4StateK v.val = k' then
            ((w, e, m) :: tl).foldl (fun a (w', _, m') => if w' = v.val then a + m' else a) 0 else 0) =
          (if v = ⟨w, hw⟩ then (if d4StateK w = k' then m else 0) else 0) +
          (if d4StateK v.val = k' then
            tl.foldl (fun a (w', _, m') => if w' = v.val then a + m' else a) 0 else 0) := by
        intro v
        simp only [List.foldl_cons]
        by_cases hvw : w = v.val
        · have hvEq : v = ⟨w, hw⟩ := Fin.ext hvw.symm
          simp only [hvw, ↓reduceIte, zero_add, hvEq]
          rw [sd4_foldl_edgeMult_shift v.val tl m]
          by_cases hk : d4StateK v.val = k' <;> simp [hk, ← hvw]
        · have hvNe : v ≠ ⟨w, hw⟩ := fun h => hvw (congrArg Fin.val h).symm
          simp [hvw, hvNe]
      simp_rw [hSplit]
      rw [Finset.sum_add_distrib, Finset.sum_ite_eq']
      simp
    rw [hPoint 1, hPoint 2, hPoint 3, htl.1, htl.2.1, htl.2.2]
    simp only [List.foldl_cons, d4UpByKStep]
    match hk : d4StateK w with
    | 1 =>
      dsimp only
      have hs := sd4_foldl_upByK_shift tl m 0 0
      simp only [zero_add] at hs ⊢
      simp only [hs.1, hs.2.1, hs.2.2]; omega
    | 2 =>
      dsimp only
      have hs := sd4_foldl_upByK_shift tl 0 m 0
      simp only [zero_add] at hs ⊢
      simp only [hs.1, hs.2.1, hs.2.2]; omega
    | 3 =>
      dsimp only
      have hs := sd4_foldl_upByK_shift tl 0 0 m
      simp only [zero_add] at hs ⊢
      simp only [hs.1, hs.2.1, hs.2.2]; omega
    | 0 | _ + 4 =>
      dsimp only
      simp

private theorem sd4_state_meta (u : Fin 2197) :
    (u.val = 0 → d4StateK u.val = 0) ∧
    (u.val ≠ 0 → 1 ≤ d4StateK u.val ∧ d4StateK u.val ≤ 3) ∧
    d4StateLumpOk u.val = true ∧
    (∀ x ∈ d4UpEdges u.val, x.1 < 2197) := by
  have h := sd4_all_states_struct_ok u
  unfold d4StateStructOk at h
  simp only [Bool.and_eq_true, decide_eq_true_eq, List.all_eq_true] at h
  refine ⟨?_, ?_, h.1.1.2, ?_⟩
  · intro hz; have h0 := h.1.1.1.1.1; simp [hz] at h0; exact h0
  · intro hne; have h0 := h.1.1.1.1.1; simp [hne] at h0; exact h0
  · intro x hx
    rcases x with ⟨v, e, m⟩
    have hx' := h.2 (v, e, m) hx
    simp only [Bool.and_eq_true, decide_eq_true_eq] at hx'
    exact hx'.1.1.1.1

private theorem sd4_sum_edgeMult_by_k (u : Fin 2197) :
    (∑ v : Fin 2197, if d4StateK v.val = 1 then (d4EdgeMult u.val v.val : Rat) else 0) =
      (if d4StateK u.val = 0 then (24 : Rat) else 0) +
      (if d4StateK u.val = 1 then (15 : Rat) else 0) +
      (if d4StateK u.val = 2 then (11 : Rat) else 0) +
      (if d4StateK u.val = 3 then (9 : Rat) else 0) ∧
    (∑ v : Fin 2197, if d4StateK v.val = 2 then (d4EdgeMult u.val v.val : Rat) else 0) =
      (if d4StateK u.val = 1 then (8 : Rat) else 0) +
      (if d4StateK u.val = 2 then (8 : Rat) else 0) +
      (if d4StateK u.val = 3 then (6 : Rat) else 0) ∧
    (∑ v : Fin 2197, if d4StateK v.val = 3 then (d4EdgeMult u.val v.val : Rat) else 0) =
      (if d4StateK u.val = 2 then (3 : Rat) else 0) +
      (if d4StateK u.val = 3 then (6 : Rat) else 0) := by
  have hm := sd4_state_meta u
  have hSum := sd4_sum_edgeMult_eq_upByK (d4UpEdges u.val) hm.2.2.2
  have hLump := hm.2.2.1
  unfold d4StateLumpOk at hLump
  have hCast : ∀ k' : Nat,
      (∑ v : Fin 2197, if d4StateK v.val = k' then (d4EdgeMult u.val v.val : Rat) else 0) =
      ((∑ v : Fin 2197, if d4StateK v.val = k' then d4EdgeMult u.val v.val else 0 : Nat) : Rat) := by
    intro k'
    rw [Nat.cast_sum]
    refine Finset.sum_congr rfl fun v _ => ?_
    by_cases hk : d4StateK v.val = k' <;> simp [hk]
  rw [hCast 1, hCast 2, hCast 3]
  change ((∑ v : Fin 2197, if d4StateK v.val = 1 then
      (d4UpEdges u.val).foldl (fun a (w, _, m) => if w = v.val then a + m else a) 0 else 0 : Nat) : Rat) = _ ∧
    ((∑ v : Fin 2197, if d4StateK v.val = 2 then
      (d4UpEdges u.val).foldl (fun a (w, _, m) => if w = v.val then a + m else a) 0 else 0 : Nat) : Rat) = _ ∧
    ((∑ v : Fin 2197, if d4StateK v.val = 3 then
      (d4UpEdges u.val).foldl (fun a (w, _, m) => if w = v.val then a + m else a) 0 else 0 : Nat) : Rat) = _
  rw [hSum.1, hSum.2.1, hSum.2.2]
  have hEqByK : (d4UpEdges u.val).foldl d4UpByKStep (0, 0, 0) = d4UpByK u.val := rfl
  rw [hEqByK]
  have hkLe : d4StateK u.val ≤ 3 := by
    by_cases hz : u.val = 0
    · rw [hm.1 hz]; omega
    · exact (hm.2.1 hz).2
  match hk : d4StateK u.val with
  | 0 =>
    rw [hk] at hLump; simp only [beq_iff_eq] at hLump; rw [hLump]; norm_num
  | 1 =>
    rw [hk] at hLump; simp only [beq_iff_eq] at hLump; rw [hLump]; norm_num
  | 2 =>
    rw [hk] at hLump; simp only [beq_iff_eq] at hLump; rw [hLump]; norm_num
  | 3 =>
    rw [hk] at hLump; simp only [beq_iff_eq] at hLump; rw [hLump]; norm_num
  | _ + 4 => omega

private theorem sd4_sum_partition_strata (f : Fin 2197 → Rat) :
    (∑ u : Fin 2197, f u) =
    d4StratumMass f 0 + d4StratumMass f 1 + d4StratumMass f 2 + d4StratumMass f 3 := by
  unfold d4StratumMass
  rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun u _ => ?_
  have hm := sd4_state_meta u
  have hkLe : d4StateK u.val ≤ 3 := by
    by_cases hz : u.val = 0
    · rw [hm.1 hz]; omega
    · exact (hm.2.1 hz).2
  match hk : d4StateK u.val with
  | 0 => simp
  | 1 => simp
  | 2 => simp
  | 3 => simp
  | _ + 4 => omega

private theorem sd4_transStep_strata (f : Fin 2197 → Rat) :
    d4StratumMass (d4TransStep f) 0 = 0 ∧
    d4StratumMass (d4TransStep f) 1 =
      24 * d4StratumMass f 0 + 15 * d4StratumMass f 1 + 11 * d4StratumMass f 2 + 9 * d4StratumMass f 3 ∧
    d4StratumMass (d4TransStep f) 2 =
      4 * d4StratumMass f 1 + 4 * d4StratumMass f 2 + 3 * d4StratumMass f 3 ∧
    d4StratumMass (d4TransStep f) 3 =
      d4StratumMass f 2 + 2 * d4StratumMass f 3 := by
  have hStep : ∀ k' : Nat, k' ≠ 0 →
      d4StratumMass (d4TransStep f) k' =
      (∑ u : Fin 2197, f u *
        (∑ v : Fin 2197, if d4StateK v.val = k' then (d4EdgeMult u.val v.val : Rat) else 0)) / (k' : Rat) := by
    intro k' hk'
    unfold d4StratumMass d4TransStep
    have hV : ∀ v : Fin 2197,
        (if d4StateK v.val = k' then
          (if d4StateK v.val = 0 then 0
           else (∑ u : Fin 2197, f u * (d4EdgeMult u.val v.val : Rat)) / (d4StateK v.val : Rat)) else 0) =
        (∑ u : Fin 2197, if d4StateK v.val = k' then f u * (d4EdgeMult u.val v.val : Rat) else 0) / (k' : Rat) := by
      intro v
      by_cases hv : d4StateK v.val = k'
      · simp [hv, hk']
      · simp [hv]
    simp_rw [hV, div_eq_mul_inv]
    rw [← Finset.sum_mul]
    congr 1
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun u _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun v _ => ?_
    by_cases hv : d4StateK v.val = k' <;> simp [hv]
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold d4StratumMass d4TransStep
    refine Finset.sum_eq_zero fun v _ => ?_
    by_cases hv : d4StateK v.val = 0 <;> simp [hv]
  · rw [hStep 1 (by decide)]
    have hEq : (∑ u : Fin 2197, f u *
        (∑ v : Fin 2197, if d4StateK v.val = 1 then (d4EdgeMult u.val v.val : Rat) else 0)) =
        24 * d4StratumMass f 0 + 15 * d4StratumMass f 1 + 11 * d4StratumMass f 2 + 9 * d4StratumMass f 3 := by
      unfold d4StratumMass
      rw [Finset.mul_sum, Finset.mul_sum, Finset.mul_sum, Finset.mul_sum,
          ← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun u _ => ?_
      rw [(sd4_sum_edgeMult_by_k u).1]
      by_cases h0 : d4StateK u.val = 0 <;> by_cases h1 : d4StateK u.val = 1 <;>
        by_cases h2 : d4StateK u.val = 2 <;> by_cases h3 : d4StateK u.val = 3 <;>
        simp [h0, h1, h2, h3] <;> ring
    rw [hEq]; norm_num
  · rw [hStep 2 (by decide)]
    have hEq : (∑ u : Fin 2197, f u *
        (∑ v : Fin 2197, if d4StateK v.val = 2 then (d4EdgeMult u.val v.val : Rat) else 0)) =
        8 * d4StratumMass f 1 + 8 * d4StratumMass f 2 + 6 * d4StratumMass f 3 := by
      unfold d4StratumMass
      rw [Finset.mul_sum, Finset.mul_sum, Finset.mul_sum,
          ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun u _ => ?_
      rw [(sd4_sum_edgeMult_by_k u).2.1]
      by_cases h1 : d4StateK u.val = 1 <;> by_cases h2 : d4StateK u.val = 2 <;>
        by_cases h3 : d4StateK u.val = 3 <;> simp [h1, h2, h3] <;> ring
    rw [hEq]; ring
  · rw [hStep 3 (by decide)]
    have hEq : (∑ u : Fin 2197, f u *
        (∑ v : Fin 2197, if d4StateK v.val = 3 then (d4EdgeMult u.val v.val : Rat) else 0)) =
        3 * d4StratumMass f 2 + 6 * d4StratumMass f 3 := by
      unfold d4StratumMass
      rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun u _ => ?_
      rw [(sd4_sum_edgeMult_by_k u).2.2]
      by_cases h2 : d4StateK u.val = 2 <;> by_cases h3 : d4StateK u.val = 3 <;>
        simp [h2, h3] <;> ring
    rw [hEq]; ring

private theorem sd4_shellDist_strata (r : Nat) :
    d4StratumMass (d4ShellDist r) 0 = (if r = 0 then 1 else 0) ∧
    d4StratumMass (d4ShellDist r) 1 = ((d4StratumVec r).1 : Rat) ∧
    d4StratumMass (d4ShellDist r) 2 = ((d4StratumVec r).2.1 : Rat) ∧
    d4StratumMass (d4ShellDist r) 3 = ((d4StratumVec r).2.2 : Rat) := by
  induction r with
  | zero =>
    have h0 : d4StateK 0 = 0 := (sd4_state_meta ⟨0, by decide⟩).1 rfl
    have hStr : ∀ k : Nat, d4StratumMass (d4ShellDist 0) k = if k = 0 then 1 else 0 := by
      intro k
      unfold d4StratumMass d4ShellDist
      have hTerm : ∀ u : Fin 2197,
          (if d4StateK u.val = k then (if u.val = 0 then (1 : Rat) else 0) else 0) =
          if u = ⟨0, by decide⟩ then (if k = 0 then 1 else 0) else 0 := by
        intro u
        by_cases hu : u.val = 0
        · have huEq : u = ⟨0, by decide⟩ := Fin.ext hu
          simp [huEq, h0, eq_comm]
        · have huNe : u ≠ ⟨0, by decide⟩ := fun h => hu (congrArg Fin.val h)
          simp only [hu, ↓reduceIte, huNe]
      simp_rw [hTerm]
      rw [Finset.sum_ite_eq']
      simp
    simp [hStr, d4StratumVec]
  | succ n ih =>
    rcases ih with ⟨h0, h1, h2, h3⟩
    have hTr := sd4_transStep_strata (d4ShellDist n)
    change d4StratumMass (d4TransStep (d4ShellDist n)) 0 = _ ∧
      d4StratumMass (d4TransStep (d4ShellDist n)) 1 = _ ∧
      d4StratumMass (d4TransStep (d4ShellDist n)) 2 = _ ∧
      d4StratumMass (d4TransStep (d4ShellDist n)) 3 = _
    cases n with
    | zero =>
      simp only [hTr.1, hTr.2.1, hTr.2.2.1, hTr.2.2.2, h0, h1, h2, h3, d4StratumVec]
      norm_num
    | succ m =>
      simp only [Nat.succ_ne_zero, ↓reduceIte] at h0 ⊢
      rcases hV : d4StratumVec (m + 1) with ⟨c1, c2, c3⟩
      simp only [hV] at h1 h2 h3
      simp only [hTr.1, hTr.2.1, hTr.2.2.1, hTr.2.2.2, h0, h1, h2, h3, d4StratumVec, hV]
      refine ⟨rfl, ?_, ?_, ?_⟩ <;> push_cast <;> ring

private theorem sd4_automatonShellTotal_eq_lumped (r : Nat) :
    d4AutomatonShellTotal r = (d4LumpedShellTotal r : Rat) := by
  unfold d4AutomatonShellTotal
  rw [sd4_sum_partition_strata]
  have hS := sd4_shellDist_strata r
  cases r with
  | zero =>
    simp only [hS.1, hS.2.1, hS.2.2.1, hS.2.2.2, d4StratumVec, d4LumpedShellTotal]
    norm_num
  | succ n =>
    simp only [hS.1, hS.2.1, hS.2.2.1, hS.2.2.2, Nat.succ_ne_zero, ↓reduceIte, d4LumpedShellTotal]
    rcases d4StratumVec (n + 1) with ⟨c1, c2, c3⟩
    push_cast; ring

private theorem sd4_automatonShellTotal_eq_steinberg (r : Nat) :
    d4AutomatonShellTotal r = (steinbergShell3434 r : Rat) := by
  rw [sd4_automatonShellTotal_eq_lumped r, sd4_lumped_eq_steinberg r]

/-- **Headline Theorem 1 (Depth-4 Automaton Regularity, Reciprocity, Lumpability & All-`r` Shell Growth):**
    Certifies every one of the `2,197` states and `2,801` upward-end flags of the Depth-4
    reciprocal suffix automaton table (`SpectralDepth4Data`):
    1. Exact `24`-regularity (`d4StateK u + d4UpDegree u = 24`), descent clique sizes `0..3`,
       and exact Depth-1 stratum lumpability (`d4UpByK u = mUp3434 (d4StateK u)`) across all
       `2,197` states.
    2. Exact flag ownership and reciprocity on all `2,801` flags and all upward edges.
    3. Exact direct automaton shell counts for `r = 0..4` (`[1, 24, 456, 8376, 153192]`) with zero
       divisibility remainder, AND universal all-`r` (`∀ r : Nat`) equality proved by induction
       directly from the `2,197`-state transition table `d4UpEdges` via `d4StateLumpOk` showing
       `d4AutomatonShellTotal r = (d4LumpedShellTotal r : Rat) = (steinbergShell3434 r : Rat)`
       (matching `r = 0..7` through `935,634,552` and all higher radii unconditionally). -/
theorem thm_sd4_depth4_automaton_and_reciprocity :
    (∀ u : Fin 2197, d4StateStructOk u.val = true) ∧
    (∀ u : Fin 2197, d4StateK u.val + d4UpDegree u.val = 24) ∧
    (∀ u : Fin 2197, d4StateLumpOk u.val = true) ∧
    (∀ e : Fin 2801, d4FlagOk e.val = true) ∧
    (d4ShellCountFrom 0 = some 1 ∧ d4ShellCountFrom 1 = some 24 ∧
     d4ShellCountFrom 2 = some 456 ∧ d4ShellCountFrom 3 = some 8376 ∧
     d4ShellCountFrom 4 = some 153192) ∧
    (∀ r : Nat, d4AutomatonShellTotal r = (steinbergShell3434 r : Rat)) ∧
    (∀ r : Nat, d4LumpedShellTotal r = steinbergShell3434 r) ∧
    (steinbergShell3434 5 = 2800344 ∧ steinbergShell3434 6 = 51187080 ∧
     steinbergShell3434 7 = 935634552) := by
  refine ⟨sd4_all_states_struct_ok, ?_, ?_, sd4_all_flags_ok,
    ⟨sd4_shells_0_3.1, sd4_shells_0_3.2.1, sd4_shells_0_3.2.2.1,
     sd4_shells_0_3.2.2.2, sd4_shell_4⟩,
    sd4_automatonShellTotal_eq_steinberg,
    sd4_lumped_eq_steinberg,
    ⟨sd4_steinberg_0_7.2.2.2.2.2.1,
     sd4_steinberg_0_7.2.2.2.2.2.2.1,
     sd4_steinberg_0_7.2.2.2.2.2.2.2⟩⟩
  · intro u
    have h := sd4_all_states_struct_ok u
    unfold d4StateStructOk at h
    simp only [Bool.and_eq_true, decide_eq_true_eq] at h
    exact h.1.1.1.2
  · intro u
    have h := sd4_all_states_struct_ok u
    unfold d4StateStructOk at h
    simp only [Bool.and_eq_true] at h
    exact h.1.1.2


/-! ============================================================================================
 SECTION 3: Depth-4 Exact Rational Nagnibeda-Schur Upper Bound (`U_4 ≤ 11.445654`)
 ============================================================================================ -/

/-- Exact integer upward weighted sum `∑_{(v,e,m)} m * d4CertP e` (scaled by `1 / d4CertQ`). -/
def d4UpSumInt (u : Nat) : Int :=
  (d4UpEdges u).foldl (fun acc (_, e, m) => acc + (m : Int) * d4CertP e) 0

/-- Exact rational Nagnibeda-Schur row sum of Depth-4 state `u`. -/
def d4RowSumRat (u : Nat) : Rat :=
  ((d4UpSumInt u : Rat) / (d4CertQ : Rat)) +
  ((d4DownFlags u).map (fun e => (d4CertQ : Rat) / (d4CertP e : Rat))).sum

/-- Denominator-cleared exact integer row-bound check `d4RowSumRat u ≤ d4BoundNum / d4BoundDen`. -/
def d4DownFracInt : List Nat → Int × Int
  | [] => (0, 1)
  | [a] => (d4CertQ, d4CertP a)
  | [a, b] => (d4CertQ * (d4CertP a + d4CertP b), d4CertP a * d4CertP b)
  | [a, b, c] =>
      (d4CertQ * (d4CertP a * d4CertP b + d4CertP b * d4CertP c + d4CertP a * d4CertP c),
       d4CertP a * d4CertP b * d4CertP c)
  | _ => (1, 0)

/-- Exact tight rational ceiling `U_4 = 237833635627383 / 20779385000000 = 11.445653258139...`
    matching the exact maximum row sum of `d4CertP` across all `2,197` Depth-4 states. -/
def d4ExactBoundNum : Int := 237833635627383
def d4ExactBoundDen : Int := 20779385000000

def d4RowSumIntOk (u : Nat) : Bool :=
  let (dnNum, dnDen) := d4DownFracInt (d4DownFlags u)
  decide (0 < dnDen) &&
  decide (d4ExactBoundDen * (d4UpSumInt u * dnDen + d4CertQ * dnNum) ≤ d4ExactBoundNum * d4CertQ * dnDen)

private theorem sd4_row_c0  : sd4AllRange d4RowSumIntOk 0    64 = true := by decide
private theorem sd4_row_c1  : sd4AllRange d4RowSumIntOk 64   64 = true := by decide
private theorem sd4_row_c2  : sd4AllRange d4RowSumIntOk 128  64 = true := by decide
private theorem sd4_row_c3  : sd4AllRange d4RowSumIntOk 192  64 = true := by decide
private theorem sd4_row_c4  : sd4AllRange d4RowSumIntOk 256  64 = true := by decide
private theorem sd4_row_c5  : sd4AllRange d4RowSumIntOk 320  64 = true := by decide
private theorem sd4_row_c6  : sd4AllRange d4RowSumIntOk 384  64 = true := by decide
private theorem sd4_row_c7  : sd4AllRange d4RowSumIntOk 448  64 = true := by decide
private theorem sd4_row_c8  : sd4AllRange d4RowSumIntOk 512  64 = true := by decide
private theorem sd4_row_c9  : sd4AllRange d4RowSumIntOk 576  64 = true := by decide
private theorem sd4_row_c10 : sd4AllRange d4RowSumIntOk 640  64 = true := by decide
private theorem sd4_row_c11 : sd4AllRange d4RowSumIntOk 704  64 = true := by decide
private theorem sd4_row_c12 : sd4AllRange d4RowSumIntOk 768  64 = true := by decide
private theorem sd4_row_c13 : sd4AllRange d4RowSumIntOk 832  64 = true := by decide
private theorem sd4_row_c14 : sd4AllRange d4RowSumIntOk 896  64 = true := by decide
private theorem sd4_row_c15 : sd4AllRange d4RowSumIntOk 960  64 = true := by decide
private theorem sd4_row_c16 : sd4AllRange d4RowSumIntOk 1024 64 = true := by decide
private theorem sd4_row_c17 : sd4AllRange d4RowSumIntOk 1088 64 = true := by decide
private theorem sd4_row_c18 : sd4AllRange d4RowSumIntOk 1152 64 = true := by decide
private theorem sd4_row_c19 : sd4AllRange d4RowSumIntOk 1216 64 = true := by decide
private theorem sd4_row_c20 : sd4AllRange d4RowSumIntOk 1280 64 = true := by decide
private theorem sd4_row_c21 : sd4AllRange d4RowSumIntOk 1344 64 = true := by decide
private theorem sd4_row_c22 : sd4AllRange d4RowSumIntOk 1408 64 = true := by decide
private theorem sd4_row_c23 : sd4AllRange d4RowSumIntOk 1472 64 = true := by decide
private theorem sd4_row_c24 : sd4AllRange d4RowSumIntOk 1536 64 = true := by decide
private theorem sd4_row_c25 : sd4AllRange d4RowSumIntOk 1600 64 = true := by decide
private theorem sd4_row_c26 : sd4AllRange d4RowSumIntOk 1664 64 = true := by decide
private theorem sd4_row_c27 : sd4AllRange d4RowSumIntOk 1728 64 = true := by decide
private theorem sd4_row_c28 : sd4AllRange d4RowSumIntOk 1792 64 = true := by decide
private theorem sd4_row_c29 : sd4AllRange d4RowSumIntOk 1856 64 = true := by decide
private theorem sd4_row_c30 : sd4AllRange d4RowSumIntOk 1920 64 = true := by decide
private theorem sd4_row_c31 : sd4AllRange d4RowSumIntOk 1984 64 = true := by decide
private theorem sd4_row_c32 : sd4AllRange d4RowSumIntOk 2048 64 = true := by decide
private theorem sd4_row_c33 : sd4AllRange d4RowSumIntOk 2112 64 = true := by decide
private theorem sd4_row_c34 : sd4AllRange d4RowSumIntOk 2176 21 = true := by decide

private theorem sd4_all_rows_int_ok (u : Fin 2197) : d4RowSumIntOk u.val = true := by
  have hu := u.isLt
  have hb : u.val / 64 < 35 := by omega
  have hq : u.val = 64 * (u.val / 64) + u.val % 64 := by omega
  have hr : u.val % 64 < 64 := by omega
  match hdiv : u.val / 64 with
  | 0  => exact sd4_allRange_mem _ 64 0    u.val sd4_row_c0  (by omega) (by omega)
  | 1  => exact sd4_allRange_mem _ 64 64   u.val sd4_row_c1  (by omega) (by omega)
  | 2  => exact sd4_allRange_mem _ 64 128  u.val sd4_row_c2  (by omega) (by omega)
  | 3  => exact sd4_allRange_mem _ 64 192  u.val sd4_row_c3  (by omega) (by omega)
  | 4  => exact sd4_allRange_mem _ 64 256  u.val sd4_row_c4  (by omega) (by omega)
  | 5  => exact sd4_allRange_mem _ 64 320  u.val sd4_row_c5  (by omega) (by omega)
  | 6  => exact sd4_allRange_mem _ 64 384  u.val sd4_row_c6  (by omega) (by omega)
  | 7  => exact sd4_allRange_mem _ 64 448  u.val sd4_row_c7  (by omega) (by omega)
  | 8  => exact sd4_allRange_mem _ 64 512  u.val sd4_row_c8  (by omega) (by omega)
  | 9  => exact sd4_allRange_mem _ 64 576  u.val sd4_row_c9  (by omega) (by omega)
  | 10 => exact sd4_allRange_mem _ 64 640  u.val sd4_row_c10 (by omega) (by omega)
  | 11 => exact sd4_allRange_mem _ 64 704  u.val sd4_row_c11 (by omega) (by omega)
  | 12 => exact sd4_allRange_mem _ 64 768  u.val sd4_row_c12 (by omega) (by omega)
  | 13 => exact sd4_allRange_mem _ 64 832  u.val sd4_row_c13 (by omega) (by omega)
  | 14 => exact sd4_allRange_mem _ 64 896  u.val sd4_row_c14 (by omega) (by omega)
  | 15 => exact sd4_allRange_mem _ 64 960  u.val sd4_row_c15 (by omega) (by omega)
  | 16 => exact sd4_allRange_mem _ 64 1024 u.val sd4_row_c16 (by omega) (by omega)
  | 17 => exact sd4_allRange_mem _ 64 1088 u.val sd4_row_c17 (by omega) (by omega)
  | 18 => exact sd4_allRange_mem _ 64 1152 u.val sd4_row_c18 (by omega) (by omega)
  | 19 => exact sd4_allRange_mem _ 64 1216 u.val sd4_row_c19 (by omega) (by omega)
  | 20 => exact sd4_allRange_mem _ 64 1280 u.val sd4_row_c20 (by omega) (by omega)
  | 21 => exact sd4_allRange_mem _ 64 1344 u.val sd4_row_c21 (by omega) (by omega)
  | 22 => exact sd4_allRange_mem _ 64 1408 u.val sd4_row_c22 (by omega) (by omega)
  | 23 => exact sd4_allRange_mem _ 64 1472 u.val sd4_row_c23 (by omega) (by omega)
  | 24 => exact sd4_allRange_mem _ 64 1536 u.val sd4_row_c24 (by omega) (by omega)
  | 25 => exact sd4_allRange_mem _ 64 1600 u.val sd4_row_c25 (by omega) (by omega)
  | 26 => exact sd4_allRange_mem _ 64 1664 u.val sd4_row_c26 (by omega) (by omega)
  | 27 => exact sd4_allRange_mem _ 64 1728 u.val sd4_row_c27 (by omega) (by omega)
  | 28 => exact sd4_allRange_mem _ 64 1792 u.val sd4_row_c28 (by omega) (by omega)
  | 29 => exact sd4_allRange_mem _ 64 1856 u.val sd4_row_c29 (by omega) (by omega)
  | 30 => exact sd4_allRange_mem _ 64 1920 u.val sd4_row_c30 (by omega) (by omega)
  | 31 => exact sd4_allRange_mem _ 64 1984 u.val sd4_row_c31 (by omega) (by omega)
  | 32 => exact sd4_allRange_mem _ 64 2048 u.val sd4_row_c32 (by omega) (by omega)
  | 33 => exact sd4_allRange_mem _ 64 2112 u.val sd4_row_c33 (by omega) (by omega)
  | 34 => exact sd4_allRange_mem _ 21 2176 u.val sd4_row_c34 (by omega) (by omega)
  | k + 35 => omega

private theorem sd4_certP_pos (e : Fin 2801) : 0 < d4CertP e.val := by
  have h := sd4_all_flags_ok e
  unfold d4FlagOk at h
  simp only [Bool.and_eq_true, decide_eq_true_eq] at h
  exact h.2

private theorem sd4_down_flags_pos (u : Fin 2197) : ∀ e ∈ d4DownFlags u.val, 0 < d4CertP e := by
  have h := sd4_all_states_struct_ok u
  unfold d4StateStructOk at h
  simp only [Bool.and_eq_true, List.all_eq_true, decide_eq_true_eq] at h
  intro e he
  have hlt : e < 2801 := (h.1.2 e he).1
  exact sd4_certP_pos ⟨e, hlt⟩

private theorem sd4_rowSumRat_le (u : Fin 2197) :
    d4RowSumRat u.val ≤ (237833635627383 : Rat) / (20779385000000 : Rat) := by
  have hInt := sd4_all_rows_int_ok u
  have hPos := sd4_down_flags_pos u
  have hQPos : (0 : Rat) < (d4CertQ : Rat) := by norm_num [d4CertQ]
  have hDPos : (0 : Rat) < (d4ExactBoundDen : Rat) := by norm_num [d4ExactBoundDen]
  unfold d4RowSumIntOk at hInt
  simp only [Bool.and_eq_true, decide_eq_true_eq] at hInt
  unfold d4RowSumRat
  change ((d4UpSumInt u.val : Rat) / (d4CertQ : Rat)) +
    ((d4DownFlags u.val).map (fun e => (d4CertQ : Rat) / (d4CertP e : Rat))).sum ≤
    (d4ExactBoundNum : Rat) / (d4ExactBoundDen : Rat)
  cases hDn : d4DownFlags u.val with
  | nil =>
    rw [hDn] at hInt
    simp only [d4DownFracInt] at hInt
    have hR : ((d4ExactBoundDen * (d4UpSumInt u.val * 1 + d4CertQ * 0) : Int) : Rat) ≤
        ((d4ExactBoundNum * d4CertQ * 1 : Int) : Rat) := by exact_mod_cast hInt.2
    push_cast at hR
    simp only [List.map_nil, List.sum_nil, add_zero]
    rw [div_le_div_iff₀ hQPos hDPos]
    linarith
  | cons a t1 =>
    cases t1 with
    | nil =>
      rw [hDn] at hInt hPos
      simp only [d4DownFracInt] at hInt
      have ha : (0 : Rat) < (d4CertP a : Rat) := by exact_mod_cast hPos a (by simp)
      have hR : ((d4ExactBoundDen * (d4UpSumInt u.val * d4CertP a + d4CertQ * d4CertQ) : Int) : Rat) ≤
          ((d4ExactBoundNum * d4CertQ * d4CertP a : Int) : Rat) := by exact_mod_cast hInt.2
      push_cast at hR
      simp only [List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, add_zero]
      have hDenP : (0 : Rat) < (d4CertQ : Rat) * (d4CertP a : Rat) := mul_pos hQPos ha
      have hComb : (d4UpSumInt u.val : Rat) / (d4CertQ : Rat) + (d4CertQ : Rat) / (d4CertP a : Rat) =
          ((d4UpSumInt u.val : Rat) * (d4CertP a : Rat) + (d4CertQ : Rat) * (d4CertQ : Rat)) /
          ((d4CertQ : Rat) * (d4CertP a : Rat)) := by field_simp [hQPos.ne', ha.ne']
      rw [hComb, div_le_div_iff₀ hDenP hDPos]; linarith
    | cons b t2 =>
      cases t2 with
      | nil =>
        rw [hDn] at hInt hPos
        simp only [d4DownFracInt] at hInt
        have ha : (0 : Rat) < (d4CertP a : Rat) := by exact_mod_cast hPos a (by simp)
        have hb : (0 : Rat) < (d4CertP b : Rat) := by exact_mod_cast hPos b (by simp)
        have hR : ((d4ExactBoundDen * (d4UpSumInt u.val * (d4CertP a * d4CertP b) +
            d4CertQ * (d4CertQ * (d4CertP a + d4CertP b))) : Int) : Rat) ≤
            ((d4ExactBoundNum * d4CertQ * (d4CertP a * d4CertP b) : Int) : Rat) := by exact_mod_cast hInt.2
        push_cast at hR
        simp only [List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, add_zero]
        have hDenP : (0 : Rat) < (d4CertQ : Rat) * ((d4CertP a : Rat) * (d4CertP b : Rat)) :=
          mul_pos hQPos (mul_pos ha hb)
        have hComb : (d4UpSumInt u.val : Rat) / (d4CertQ : Rat) +
            ((d4CertQ : Rat) / (d4CertP a : Rat) + (d4CertQ : Rat) / (d4CertP b : Rat)) =
            ((d4UpSumInt u.val : Rat) * ((d4CertP a : Rat) * (d4CertP b : Rat)) +
              (d4CertQ : Rat) * ((d4CertQ : Rat) * ((d4CertP a : Rat) + (d4CertP b : Rat)))) /
            ((d4CertQ : Rat) * ((d4CertP a : Rat) * (d4CertP b : Rat))) := by
          field_simp [hQPos.ne', ha.ne', hb.ne']; ring
        rw [hComb, div_le_div_iff₀ hDenP hDPos]; linarith
      | cons c t3 =>
        cases t3 with
        | nil =>
          rw [hDn] at hInt hPos
          simp only [d4DownFracInt] at hInt
          have ha : (0 : Rat) < (d4CertP a : Rat) := by exact_mod_cast hPos a (by simp)
          have hb : (0 : Rat) < (d4CertP b : Rat) := by exact_mod_cast hPos b (by simp)
          have hc : (0 : Rat) < (d4CertP c : Rat) := by exact_mod_cast hPos c (by simp)
          have hR : ((d4ExactBoundDen * (d4UpSumInt u.val * (d4CertP a * d4CertP b * d4CertP c) +
              d4CertQ * (d4CertQ * (d4CertP a * d4CertP b + d4CertP b * d4CertP c + d4CertP a * d4CertP c))) : Int) : Rat) ≤
              ((d4ExactBoundNum * d4CertQ * (d4CertP a * d4CertP b * d4CertP c) : Int) : Rat) := by
            exact_mod_cast hInt.2
          push_cast at hR
          simp only [List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, add_zero]
          have hDenP : (0 : Rat) < (d4CertQ : Rat) * ((d4CertP a : Rat) * (d4CertP b : Rat) * (d4CertP c : Rat)) :=
            mul_pos hQPos (mul_pos (mul_pos ha hb) hc)
          have hComb : (d4UpSumInt u.val : Rat) / (d4CertQ : Rat) +
              ((d4CertQ : Rat) / (d4CertP a : Rat) + ((d4CertQ : Rat) / (d4CertP b : Rat) +
                (d4CertQ : Rat) / (d4CertP c : Rat))) =
              ((d4UpSumInt u.val : Rat) * ((d4CertP a : Rat) * (d4CertP b : Rat) * (d4CertP c : Rat)) +
                (d4CertQ : Rat) * ((d4CertQ : Rat) * ((d4CertP a : Rat) * (d4CertP b : Rat) +
                  (d4CertP b : Rat) * (d4CertP c : Rat) + (d4CertP a : Rat) * (d4CertP c : Rat)))) /
              ((d4CertQ : Rat) * ((d4CertP a : Rat) * (d4CertP b : Rat) * (d4CertP c : Rat))) := by
            field_simp [hQPos.ne', ha.ne', hb.ne', hc.ne']; ring
          rw [hComb, div_le_div_iff₀ hDenP hDPos]; linarith
        | cons d t4 =>
          rw [hDn] at hInt
          simp only [d4DownFracInt] at hInt
          omega

/-- Non-vacuous `Fin 25` witness (`B_1` star `K_{1,24}`: origin `0` adjacent to `1..24`) using Depth-4 flag `0`. -/
def sd4Ball1Adj (i j : Fin 25) : Bool :=
  (i.val == 0 && j.val != 0) || (j.val == 0 && i.val != 0)

def sd4Ball1Depth (i : Fin 25) : Nat :=
  if i.val = 0 then 0 else 1

def sd4Ball1Flag (_ _ : Fin 25) : Fin 2801 := ⟨0, by decide⟩

private theorem sd4_ball1_row_le (i : Fin 25) :
    sd4RowSumGraphRat sd4Ball1Adj d4CertQ (fun e : Fin 2801 => d4CertP e.val)
      sd4Ball1Depth sd4Ball1Flag i ≤ (237833635627383 : Rat) / (20779385000000 : Rat) := by
  have hP0 : d4CertP 0 = 16964369 := by decide
  have hQ : d4CertQ = 100000000 := rfl
  by_cases h0 : i.val = 0
  · have hi : i = ⟨0, by decide⟩ := Fin.ext h0
    subst hi
    have hEval : sd4RowSumGraphRat sd4Ball1Adj d4CertQ (fun e : Fin 2801 => d4CertP e.val)
        sd4Ball1Depth sd4Ball1Flag ⟨0, by decide⟩ = 24 * ((d4CertP 0 : Rat) / (d4CertQ : Rat)) := by
      unfold sd4RowSumGraphRat sd4Ball1Adj sd4FlagWeightRat sd4Ball1Depth sd4Ball1Flag
      rw [Fin.sum_univ_succ]
      simp [Finset.sum_const, Finset.card_univ]
    rw [hEval, hP0, hQ]; norm_num
  · have hEval : sd4RowSumGraphRat sd4Ball1Adj d4CertQ (fun e : Fin 2801 => d4CertP e.val)
        sd4Ball1Depth sd4Ball1Flag i = (d4CertQ : Rat) / (d4CertP 0 : Rat) := by
      unfold sd4RowSumGraphRat
      rw [Fin.sum_univ_succ]
      have hTail : (∑ j : Fin 24,
          if sd4Ball1Adj i j.succ = true then
            sd4FlagWeightRat d4CertQ (fun e : Fin 2801 => d4CertP e.val) sd4Ball1Depth sd4Ball1Flag i j.succ
          else 0) = 0 := by
        apply Finset.sum_eq_zero; intro j _
        have hF : sd4Ball1Adj i j.succ = false := by
          unfold sd4Ball1Adj; simp [h0]
        rw [hF]; simp
      rw [hTail, add_zero]
      have hA : sd4Ball1Adj i 0 = true := by unfold sd4Ball1Adj; simp [h0]
      have hD : ¬ (sd4Ball1Depth 0 = sd4Ball1Depth i + 1) := by unfold sd4Ball1Depth; simp [h0]
      simp [hA, sd4FlagWeightRat, hD, sd4Ball1Flag]
    rw [hEval, hP0, hQ]; norm_num

/-- Non-vacuous `Fin 33` 2-shell commuting-diamond subgraph of `B_2 ⊂ Cay(W(Γ_24), S)`:
    origin `0` (`depth 0`), all `24` generators `1..24` (`depth 1`, flag `0`), and `8` commuting
    2-clique vertices `25..32` (`depth 2`, flag `3`) forming `8` commuting diamonds `(0, 1, 25+t, 2+t)`. -/
def sd4Ball2DiamondAdj (i j : Fin 33) : Bool :=
  (i.val == 0 && 1 ≤ j.val && j.val ≤ 24) ||
  (j.val == 0 && 1 ≤ i.val && i.val ≤ 24) ||
  (i.val == 1 && 25 ≤ j.val) ||
  (j.val == 1 && 25 ≤ i.val) ||
  (2 ≤ i.val && i.val ≤ 9 && j.val == i.val + 23) ||
  (2 ≤ j.val && j.val ≤ 9 && i.val == j.val + 23)

def sd4Ball2DiamondDepth (i : Fin 33) : Nat :=
  if i.val = 0 then 0 else if i.val ≤ 24 then 1 else 2

def sd4Ball2DiamondFlag (i j : Fin 33) : Fin 2801 :=
  if i.val = 0 || j.val = 0 then ⟨0, by decide⟩ else ⟨3, by decide⟩

private theorem sd4_ball2_row_le (i : Fin 33) :
    sd4RowSumGraphRat sd4Ball2DiamondAdj d4CertQ (fun e : Fin 2801 => d4CertP e.val)
      sd4Ball2DiamondDepth sd4Ball2DiamondFlag i ≤ (237833635627383 : Rat) / (20779385000000 : Rat) := by
  have hP0 : d4CertP 0 = 16964369 := by decide
  have hP3 : d4CertP 3 = 37979803 := by decide
  have hQ : d4CertQ = 100000000 := rfl
  have hDecomp :
      sd4RowSumGraphRat sd4Ball2DiamondAdj d4CertQ (fun e : Fin 2801 => d4CertP e.val)
        sd4Ball2DiamondDepth sd4Ball2DiamondFlag i =
      (∑ j : Fin 33, if sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1)
        then (d4CertP (sd4Ball2DiamondFlag i j).val : Rat) / (d4CertQ : Rat) else 0) +
      (∑ j : Fin 33, if sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1)
        then (d4CertQ : Rat) / (d4CertP (sd4Ball2DiamondFlag i j).val : Rat) else 0) := by
    unfold sd4RowSumGraphRat
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    by_cases hA : sd4Ball2DiamondAdj i j = true
    · by_cases hUp : sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1
      · have hNotDn : ¬ (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth i + 1 + 1) := by omega
        simp [hA, hUp, hNotDn, sd4FlagWeightRat]
      · by_cases hDn : sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1
        · have hNotUp : ¬ (sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth j + 1 + 1) := by omega
          simp [hA, hDn, hNotUp, sd4FlagWeightRat]
        · exfalso
          unfold sd4Ball2DiamondAdj at hA
          unfold sd4Ball2DiamondDepth at hUp hDn
          simp only [Bool.or_eq_true, Bool.and_eq_true, beq_iff_eq, decide_eq_true_eq] at hA
          split_ifs at hUp hDn <;> omega
    · simp [hA]
  rw [hDecomp]
  by_cases h0 : i.val = 0
  · have hUpLe : (∑ j : Fin 33,
        if sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1)
        then (d4CertP (sd4Ball2DiamondFlag i j).val : Rat) / (d4CertQ : Rat) else 0) ≤
        ∑ _j : Fin 33, (16964369 : Rat) / 100000000 := by
      refine Finset.sum_le_sum fun j _ => ?_
      split_ifs
      · have hF : (sd4Ball2DiamondFlag i j).val = 0 := by unfold sd4Ball2DiamondFlag; simp [h0]
        rw [hF, hP0, hQ]; norm_num
      · norm_num
    have hDn0 : (∑ j : Fin 33,
        if sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1)
        then (d4CertQ : Rat) / (d4CertP (sd4Ball2DiamondFlag i j).val : Rat) else 0) = 0 := by
      apply Finset.sum_eq_zero; intro j _
      have hNotDn : ¬ (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1) := by
        unfold sd4Ball2DiamondDepth; simp [h0]
      simp [hNotDn]
    rw [hDn0, add_zero]
    have hConst : (∑ _j : Fin 33, (16964369 : Rat) / 100000000) = 33 * ((16964369 : Rat) / 100000000) := by
      simp [Finset.sum_const, Finset.card_univ]
    linarith
  · by_cases h1 : i.val ≤ 24
    · have hUpLe : (∑ j : Fin 33,
          if sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1)
          then (d4CertP (sd4Ball2DiamondFlag i j).val : Rat) / (d4CertQ : Rat) else 0) ≤
          ∑ j : Fin 33, if 25 ≤ j.val then (37979803 : Rat) / 100000000 else 0 := by
        refine Finset.sum_le_sum fun j _ => ?_
        by_cases hC : sd4Ball2DiamondAdj i j = true ∧ sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1
        · have hj25 : 25 ≤ j.val := by
            have hdj := hC.2; unfold sd4Ball2DiamondDepth at hdj; split_ifs at hdj <;> omega
          have hj0 : j.val ≠ 0 := by omega
          have hF : (sd4Ball2DiamondFlag i j).val = 3 := by unfold sd4Ball2DiamondFlag; simp [h0, hj0]
          simp only [hC.1, hC.2, decide_true, Bool.and_self, ↓reduceIte, hj25, hF, hP3, hQ]; norm_num
        · have hF : (sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1)) = false := by
            cases hA : sd4Ball2DiamondAdj i j <;> cases hD : decide (sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1)
            · rfl
            · rfl
            · rfl
            · exact absurd ⟨hA, of_decide_eq_true hD⟩ hC
          rw [hF]; simp only [Bool.false_eq_true, ↓reduceIte]; split_ifs <;> norm_num
      have hDnLe : (∑ j : Fin 33,
          if sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1)
          then (d4CertQ : Rat) / (d4CertP (sd4Ball2DiamondFlag i j).val : Rat) else 0) ≤
          ∑ j : Fin 33, if j.val = 0 then (100000000 : Rat) / 16964369 else 0 := by
        refine Finset.sum_le_sum fun j _ => ?_
        by_cases hC : sd4Ball2DiamondAdj i j = true ∧ sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1
        · have hj0 : j.val = 0 := by
            have hdj := hC.2; unfold sd4Ball2DiamondDepth at hdj; split_ifs at hdj <;> omega
          have hF : (sd4Ball2DiamondFlag i j).val = 0 := by unfold sd4Ball2DiamondFlag; simp [hj0]
          simp only [hC.1, hC.2, decide_true, Bool.and_self, ↓reduceIte, hj0, hF, hP0, hQ]; norm_num
        · have hF : (sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1)) = false := by
            cases hA : sd4Ball2DiamondAdj i j <;> cases hD : decide (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1)
            · rfl
            · rfl
            · rfl
            · exact absurd ⟨hA, of_decide_eq_true hD⟩ hC
          rw [hF]; simp only [Bool.false_eq_true, ↓reduceIte]; split_ifs <;> norm_num
      have hC8 : (∑ j : Fin 33, if 25 ≤ j.val then (37979803 : Rat) / 100000000 else 0) =
          8 * ((37979803 : Rat) / 100000000) := by
        have hc : (Finset.univ.filter (fun j : Fin 33 => 25 ≤ j.val)).card = 8 := by decide
        rw [← Finset.sum_filter, Finset.sum_const, hc]; norm_num
      have hC1 : (∑ j : Fin 33, if j.val = 0 then (100000000 : Rat) / 16964369 else 0) =
          (100000000 : Rat) / 16964369 := by
        have hc : (Finset.univ.filter (fun j : Fin 33 => j.val = 0)).card = 1 := by decide
        rw [← Finset.sum_filter, Finset.sum_const, hc]; norm_num
      linarith
    · have hUp0 : (∑ j : Fin 33,
          if sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1)
          then (d4CertP (sd4Ball2DiamondFlag i j).val : Rat) / (d4CertQ : Rat) else 0) = 0 := by
        apply Finset.sum_eq_zero; intro j _
        have hNotUp : ¬ (sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1) := by
          have hi2 : sd4Ball2DiamondDepth i = 2 := by unfold sd4Ball2DiamondDepth; simp [h0, h1]
          have hjLe : sd4Ball2DiamondDepth j ≤ 2 := by unfold sd4Ball2DiamondDepth; split_ifs <;> omega
          omega
        simp [hNotUp]
      have hDnLe : (∑ j : Fin 33,
          if sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1)
          then (d4CertQ : Rat) / (d4CertP (sd4Ball2DiamondFlag i j).val : Rat) else 0) ≤
          ∑ j : Fin 33, if (j.val = 1 ∨ j.val = i.val - 23) then (100000000 : Rat) / 37979803 else 0 := by
        refine Finset.sum_le_sum fun j _ => ?_
        by_cases hC : sd4Ball2DiamondAdj i j = true ∧ sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1
        · have hjP : j.val = 1 ∨ j.val = i.val - 23 := by
            have hA := hC.1; unfold sd4Ball2DiamondAdj at hA
            simp only [Bool.or_eq_true, Bool.and_eq_true, beq_iff_eq, decide_eq_true_eq] at hA
            rcases hA with (((((h | h) | h) | h) | h) | h) <;> omega
          have hj0 : j.val ≠ 0 := by omega
          have hF : (sd4Ball2DiamondFlag i j).val = 3 := by unfold sd4Ball2DiamondFlag; simp [h0, hj0]
          simp only [hC.1, hC.2, decide_true, Bool.and_self, ↓reduceIte, hjP, hF, hP3, hQ]; norm_num
        · have hF : (sd4Ball2DiamondAdj i j = true && decide (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1)) = false := by
            cases hA : sd4Ball2DiamondAdj i j <;> cases hD : decide (sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1)
            · rfl
            · rfl
            · rfl
            · exact absurd ⟨hA, of_decide_eq_true hD⟩ hC
          rw [hF]; simp only [Bool.false_eq_true, ↓reduceIte]; split_ifs <;> norm_num
      have hC2 : (∑ j : Fin 33, if (j.val = 1 ∨ j.val = i.val - 23) then (100000000 : Rat) / 37979803 else 0) ≤
          2 * ((100000000 : Rat) / 37979803) := by
        have hSub : (Finset.univ.filter (fun j : Fin 33 => j.val = 1 ∨ j.val = i.val - 23)).card ≤ 2 := by
          have h1c : (Finset.univ.filter (fun j : Fin 33 => j.val = 1)).card ≤ 1 := by decide
          have h2c : (Finset.univ.filter (fun j : Fin 33 => j.val = i.val - 23)).card ≤ 1 := by
            refine Finset.card_le_one.mpr ?_
            intro a ha b hb
            simp only [Finset.mem_filter, Finset.mem_univ, true_and] at ha hb
            exact Fin.ext (ha.trans hb.symm)
          have hU : Finset.univ.filter (fun j : Fin 33 => j.val = 1 ∨ j.val = i.val - 23) ⊆
              Finset.univ.filter (fun j : Fin 33 => j.val = 1) ∪
              Finset.univ.filter (fun j : Fin 33 => j.val = i.val - 23) := by
            intro x hx; simp only [Finset.mem_union, Finset.mem_filter, Finset.mem_univ, true_and] at hx ⊢; exact hx
          exact (Finset.card_le_card hU).trans ((Finset.card_union_le _ _).trans (by omega))
        rw [← Finset.sum_filter, Finset.sum_const, nsmul_eq_mul]
        have hR : ((Finset.univ.filter (fun j : Fin 33 => j.val = 1 ∨ j.val = i.val - 23)).card : Rat) ≤ 2 := by
          exact_mod_cast hSub
        exact mul_le_mul_of_nonneg_right hR (by norm_num)
      rw [hUp0, zero_add]; linarith

/-- **Headline Theorem 2 (Depth-4 Exact Nagnibeda-Schur Upper Bound & Concrete Subgraph Witnesses):**
    1. Every one of the `2,801` Depth-4 flag weights `d4CertP e` is strictly positive.
    2. Every one of the `2,197` Depth-4 states obeys the exact tight rational ceiling
       `d4RowSumRat u ≤ 237833635627383 / 20779385000000 < 11445654 / 1000000`
       (`λ_gap > 52309 / 100000 = 0.52309`).
    3. Arbitrary finite symmetric bipartite subgraphs with Depth-4 flag assignment obey the
       denominator-free quadratic-form bound
       `20779385000000 * |x^T A x| ≤ 237833635627383 * ‖x‖^2`.
    4. Concrete non-vacuity on both the `Fin 25` star `K_{1,24}` (`B_1`, flag `0`) and the
       `Fin 33` 2-shell commuting-diamond subgraph of `B_2` (`sd4Ball2DiamondAdj`, flags `0` & `3`). -/
theorem thm_sd4_depth4_nagnibeda_upper_and_subgraph_bound :
    (∀ e : Fin 2801, 0 < d4CertP e.val) ∧
    (∀ u : Fin 2197, d4RowSumRat u.val ≤ (237833635627383 : Rat) / (20779385000000 : Rat)) ∧
    ((237833635627383 : Rat) / (20779385000000 : Rat) < (11445654 : Rat) / (1000000 : Rat)) ∧
    (1 - ((237833635627383 : Rat) / (20779385000000 : Rat)) / 24 > (52309 : Rat) / (100000 : Rat)) ∧
    (∀ {n : Nat} (A : Fin n → Fin n → Bool) (_hSym : ∀ i j : Fin n, A i j = A j i)
       (depth : Fin n → Nat) (eFlag : Fin n → Fin n → Fin 2801)
       (_hFlagSym : ∀ i j : Fin n, A i j = true → eFlag i j = eFlag j i)
       (_hBip : ∀ i j : Fin n, A i j = true → depth j = depth i + 1 ∨ depth i = depth j + 1)
       (_hRow : ∀ i : Fin n,
         sd4RowSumGraphRat A d4CertQ (fun e : Fin 2801 => d4CertP e.val) depth eFlag i ≤
         (237833635627383 : Rat) / (20779385000000 : Rat))
       (x : Fin n → Int),
       20779385000000 * sd4QuadForm A x ≤ 237833635627383 * sd4NormSq x ∧
       -(20779385000000 * sd4QuadForm A x) ≤ 237833635627383 * sd4NormSq x) ∧
    (∀ x : Fin 25 → Int,
       20779385000000 * sd4QuadForm sd4Ball1Adj x ≤ 237833635627383 * sd4NormSq x ∧
       -(20779385000000 * sd4QuadForm sd4Ball1Adj x) ≤ 237833635627383 * sd4NormSq x) ∧
    (∀ x : Fin 33 → Int,
       20779385000000 * sd4QuadForm sd4Ball2DiamondAdj x ≤ 237833635627383 * sd4NormSq x ∧
       -(20779385000000 * sd4QuadForm sd4Ball2DiamondAdj x) ≤ 237833635627383 * sd4NormSq x) := by
  have hBallSym : ∀ i j : Fin 25, sd4Ball1Adj i j = sd4Ball1Adj j i := by
    intro i j; unfold sd4Ball1Adj; exact Bool.or_comm _ _
  have hBallBip : ∀ i j : Fin 25, sd4Ball1Adj i j = true →
      sd4Ball1Depth j = sd4Ball1Depth i + 1 ∨ sd4Ball1Depth i = sd4Ball1Depth j + 1 := by
    intro i j hA
    unfold sd4Ball1Adj at hA
    simp only [Bool.or_eq_true, Bool.and_eq_true, beq_iff_eq, bne_iff_ne] at hA
    rcases hA with ⟨hi, hj⟩ | ⟨hj, hi⟩
    · left; unfold sd4Ball1Depth; simp [hi, hj]
    · right; unfold sd4Ball1Depth; simp [hi, hj]
  have hB2Sym : ∀ i j : Fin 33, sd4Ball2DiamondAdj i j = sd4Ball2DiamondAdj j i := by
    intro i j; unfold sd4Ball2DiamondAdj; cases i; cases j; grind
  have hB2FlagSym : ∀ i j : Fin 33, sd4Ball2DiamondAdj i j = true →
      sd4Ball2DiamondFlag i j = sd4Ball2DiamondFlag j i := by
    intro i j _; unfold sd4Ball2DiamondFlag; simp [Bool.or_comm]
  have hB2Bip : ∀ i j : Fin 33, sd4Ball2DiamondAdj i j = true →
      sd4Ball2DiamondDepth j = sd4Ball2DiamondDepth i + 1 ∨
      sd4Ball2DiamondDepth i = sd4Ball2DiamondDepth j + 1 := by
    intro i j hA
    unfold sd4Ball2DiamondAdj at hA
    simp only [Bool.or_eq_true, Bool.and_eq_true, beq_iff_eq, decide_eq_true_eq] at hA
    unfold sd4Ball2DiamondDepth
    split_ifs <;> omega
  refine ⟨sd4_certP_pos, sd4_rowSumRat_le, by norm_num, by norm_num,
    fun A hSym depth eFlag hFS hB hRow x =>
      sd4_rat_reciprocal_schur_bound A hSym depth eFlag hFS hB d4CertQ (by decide)
        (fun e : Fin 2801 => d4CertP e.val) sd4_certP_pos 237833635627383 20779385000000 (by decide) hRow x,
    fun x =>
      sd4_rat_reciprocal_schur_bound sd4Ball1Adj hBallSym sd4Ball1Depth sd4Ball1Flag
        (fun _ _ _ => rfl) hBallBip d4CertQ (by decide) (fun e : Fin 2801 => d4CertP e.val)
        sd4_certP_pos 237833635627383 20779385000000 (by decide) sd4_ball1_row_le x,
    fun x =>
      sd4_rat_reciprocal_schur_bound sd4Ball2DiamondAdj hB2Sym sd4Ball2DiamondDepth sd4Ball2DiamondFlag
        hB2FlagSym hB2Bip d4CertQ (by decide) (fun e : Fin 2801 => d4CertP e.val)
        sd4_certP_pos 237833635627383 20779385000000 (by decide) sd4_ball2_row_le x⟩

/-- **Headline Theorem 3 (Depth-4 Combined Rational Spectral Bracket):**
    Verifies the strict rational comparison `913 / 80 < U_4 < U_3` combining the machine-checked
    CF 1-step lower witness `> 913 / 80 = 11.4125` imported directly from
    `Vibe.SpectralSharpExt.thm_sse_cf_lower_bound` with the `2,197`-state / `2,801`-flag Depth-4
    automaton Nagnibeda-Schur ceiling `U_4 = 237833635627383 / 20779385000000 < 11445654 / 1000000`
    and the Depth-3 ceiling `U_3 = 1004723003981 / 87717000000` (with bracket width `< 332 / 10000`
    and spectral gap `> 52309 / 100000`). The `W(F_4)`-quotient automaton bijection from `W(Γ_24)`
    to the `2,197`-state table is independently constructed and checked in
    `spectral-survivor-elim-rust` rather than proved inside Lean. -/
theorem thm_sd4_combined_spectral_bracket :
    (80 * (48 * Vibe.sseCFExactUp0Quad 120 Vibe.sseCF1Win Vibe.sseCF1Om Vibe.sseCF1V) >
      913 * Vibe.sseCFExactNormSq 120 Vibe.sseCF1Win Vibe.sseCF1Om Vibe.sseCF1V) ∧
    ((913 : Rat) / 80 < (237833635627383 : Rat) / 20779385000000) ∧
    ((237833635627383 : Rat) / 20779385000000 < (11445654 : Rat) / 1000000) ∧
    ((11445654 : Rat) / 1000000 < (1004723003981 : Rat) / 87717000000) ∧
    ((237833635627383 : Rat) / 20779385000000 - (913 : Rat) / 80 < (332 : Rat) / 10000) ∧
    (∀ u : Fin 2197, d4RowSumRat u.val ≤ (237833635627383 : Rat) / 20779385000000) ∧
    (1 - ((237833635627383 : Rat) / 20779385000000) / 24 > (52309 : Rat) / 100000) := by
  exact ⟨Vibe.thm_sse_cf_lower_bound.2.2.1, by norm_num, by norm_num, by norm_num, by norm_num,
    sd4_rowSumRat_le, by norm_num⟩

end SpectralDepth4Bracket
end Vibe
