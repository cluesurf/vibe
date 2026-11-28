module

public import Vibe.Algebra
public import Vibe.Geometry
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Vibe.SchurGap
public import Vibe.SpectralSharp
public import Vibe.SpectralSharpExt
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.FinCases
import Mathlib.Data.Rat.Init
import Mathlib.Data.Rat.Defs
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.BigOperators

/-!
# Vibe Theory: Open Problem 4 — Depth-3 Spectral Radius Collapse, Horospherical Distortion & Contour Complexity on `{3,4,3,4}`

Lean 4.35.0 + Mathlib formalization of Open Problem 4 (zero `sorry`, zero `axiom`, zero `native_decide`):

1. **Denominator-Free `ℚ` Reciprocal Edge-Weight Schur Criterion (`thm_sc_rat_reciprocal_schur_bound`):**
   Generalizes `Vibe.SpectralSharp.thm_ss_finite_reciprocal_schur_bound` to arbitrary flag counts `m`
   without computing `lcm(p_0..p_{m-1})`, proving `MDen * |⟨x, A x⟩| ≤ MNum * ⟨x, x⟩` directly from
   per-vertex rational row sums `∑_{j up} (p_e / Q) + ∑_{j dn} (Q / p_e) ≤ MNum / MDen`.
2. **Exact `169`-State Depth-3 Cartier-Foata Automaton & Shell Growth (`thm_sc_depth3_automaton_and_shell_growth`):**
   Certifies the origin state `scD3Rep 0 = ([], [])`, state well-formedness `scIsValidD3State`,
   explicit BFS reachability from state `0` for all `169` states, pairwise distinctness, exact `scStepD3`
   closure across all `169 × 24` transitions modulo `212` explicit `W(F_4)` generator words, exact
   `24`-regularity, Depth-1 lumpability onto `ssUpBound`, and exact zero-remainder shell counts `r = 0..6`
   matching `ballShell 0..6`.
3. **Exact `220`-Flag Upward-End Orbits, Unconditional `Aut(scD3Rep v)`-Invariance & Reciprocity
   (`thm_sc_depth3_220_flags_and_reciprocity`):**
   Certifies all `220` upward-end flags `[St_3(y), b]_{W(F_4)}`, unique state ownership, explicit `scMapD2`
   canonicalization onto `sseD2Rep`, pairwise `dot4`-automorphism / `W(F_4)`-non-isomorphism of all `19`
   `sseD2Rep` representatives via the `dot4`-invariant signature `scD2DotSig`, unconditional
   `∀ π ∈ Aut(scD3Rep v)` flag invariance, and exact directed-edge reciprocity.
4. **Depth-3 Upper Bound `ρ ≤ 1004723003981/87717000000 < 11.45415`, `λ_gap > 52274/100000`, Subgraph Bridge & Combined Bracket
   (`thm_sc_depth3_nagnibeda_upper_and_subgraph_bound`, `thm_sc_combined_spectral_bracket`):**
   Collapses the Lean-4 kernel-verified spectral radius bracket strictly over `ℚ` to
   **`[913/80, 1004723003981/87717000000]`** (width `< 42/1000`, `> 2.05×` tighter than `Vibe.SpectralSharpExt`
   and `> 21×` tighter than `Vibe.SpectralSharp`), with end-to-end finite-subgraph operator-norm
   certification and `Fin 25` non-vacuity.
5. **`Γ_24` Two-Layer Non-Chordality Census, Exact `W_{L_cusp} ≅ D_∞^3` Horospherical Distortion & Combinatorial Convexity
   (`thm_sc_gamma24_nonchordality_and_cusp_horosphere`, `thm_sc_parabolic_word_convexity`):**
   - Cleanly separates TWO distinct geometric obstructions in `Γ_24`:
     (a) **Moussong's `C_4` obstruction to Gromov hyperbolicity** (`W(Γ)` Gromov-hyperbolic `↔` no induced `C_4`):
         `100%` exclusively the `72` parallel-parallel `C_4`s across the `24` Euclidean `D_∞^3` (`K_{2,2,2}`) cusps
         (with `0` induced `C_5`s);
     (b) **Hyperbolic non-chordality obstruction to virtually-free algebraicity** (`W(Γ)` virtually free `↔` chordal,
         no induced `C_n` for any `n ≥ 4`): even after excluding cusp `C_4`s, `Γ_24` contains **`832` induced `C_6`s**
         (explicit ultraparallel equatorial witness `[3, 7, 13, 0, 4, 14]` certified in kernel, all 9 chords having
         `dot4 ≤ -1`, generating a non-virtually-free 2D Fuchsian hyperbolic surface reflection group `W(C_6)` with
         zero `ℤ^2` flats; plus `1,152` `C_7`s and `1,728` `C_8`s verified in TypeScript).
   - Proves **for ALL `(k_x, k_y, k_z) ∈ ℤ^3`** in exact `O^+(4,1; ℤ[√2])` matrix algebra that
     `n_0 + n_1 = n_4 + n_5 = n_8 + n_9 = 2 v`, the commuting parabolic translations `T_x = F_0 F_1`,
     `T_y = F_4 F_5`, `T_z = F_8 F_9` fix `cuspVertex`, obey exact inverse identities `T_i T_i^{-1} = I`, and satisfy
     **`2 B(T_x^{k_x} T_y^{k_y} T_z^{k_z} c_0, c_0) = -2 - 16 (k_x^2 + k_y^2 + k_z^2)`**
     (continuous `H^4` logarithmic diameter `d_{H^4} ~ 2 ln ‖k‖_2`).
   - Proves `isLayerFacet` selects exactly `{0, 1, 4, 5, 8, 9}` inducing `K_{2,2,2}` on `adj24`, and by explicit
     1-Lipschitz RACG retraction `scRetractCusp` that `W_{L_cusp}` is **100% isometrically convex** in the
     combinatorial word metric `ℓ_{W(Γ_24)}(w) = ℓ_{W_{L_cusp}}(w)`.
6. **Formal Parikh Non-Semilinearity & Constructive D0L Encodings / Spanning-Tree Bijections
   (`thm_sc_parikh_non_semilinearity`, `thm_sc_d0l_contour_systems`):**
   - Proves unconditionally that NO strictly increasing sequence with unbounded consecutive gaps has a semilinear
     range, instantiating this on **4D spherical ball shells `|∂B_r|`**, **4D parabolic cusp shells `N_h`**,
     and **3D horosphere octahedral slices `|S_{r+1}(D_∞^3)| = 4(r+1)^2 + 2`** (with `|S_0(D_∞^3)| = 1`).
   - Proves constructively for **ALL `r : Nat`** that:
     - the 4-symbol **exact Parikh/length-matching D0L encoding** `scSphereD0L` produces exact stratum counts
       `ssStratumCount k r` and length `ballShell r`;
     - the 217-clique **preferred-son spanning-tree cell-addressing D0L bijection** `scPhi217D0L` (`Φ_217`)
       matches `scPhi217Next` on `sseClique216` and satisfies exact backward 217-to-4 stratum lumping yielding
       `(iter scPhi217D0L r [0]).length = ballShell r` for **ALL `r : Nat`**;
     - the 5-symbol **exact Parikh/length-matching D0L encoding** `scHoroD0L` produces exact length
       `scHoroShell r = 4(r+1)^2 + 2`.

## Honest Scope Boundary (External Infinite-Graph & Formal-Language Bridges)

- **Proved 100% unconditionally inside Lean 4.35.0's kernel (pure Lean core axioms only, zero `sorry`,
  zero `axiom`, zero `native_decide`, zero `unsafe`):**
  1. The denominator-free `ℚ` reciprocal Schur theorem `thm_sc_rat_reciprocal_schur_bound`.
  2. All `169` Depth-3 canonical states (origin, well-formedness, BFS reachability, distinctness, `scStepD3`
     closure, `24`-regularity, Depth-1 lumpability, `r = 0..6` shell counts) and all `220` flags (unique
     ownership, realization, `scMapD2` canonicalization, pairwise non-isomorphism of `sseD2Rep 0..18`,
     unconditional `Aut(scD3Rep v)` invariance, and edge reciprocity).
  3. Exact Depth-3 `ℚ` Schur upper bound `≤ 1004723003981/87717000000 < 11.45415` (`ρ/24 < 47726/100000`,
     `λ_gap > 52274/100000 > 13/25`), arbitrary finite-subgraph operator-norm certification (with `Fin 25`
     non-vacuity), and combined `ℚ` bracket `[913/80, 1004723003981/87717000000]` (width `< 42/1000`, `> 2.05×`
     sharper than Depth 2 and `> 21×` sharper than Depth 1).
  4. Exact `Γ_24` induced-cycle census (`72` parallel-parallel `C_4`s, `0` `C_5`s, `24` `K_{2,2,2}` cusps,
     `832` `C_6`s + explicit ultraparallel witness `[3, 7, 13, 0, 4, 14]`), all-`ℤ^3` `O^+(4,1; ℤ[√2])`
     horosphere distortion identity, `K_{2,2,2}` cusp-layer link, and 1-Lipschitz RACG retraction convexity.
  5. Universal unbounded-gap non-semilinearity for `ballShell`, `cuspShell`, `scHoroShell`, and all-`r`
     constructive D0L length theorems for `scSphereD0L`, `scPhi217D0L`, and `scHoroD0L`.
- **External bridges (not formalized in Lean core):**
  1. Poincaré Polyhedron Theorem identifying the dual 1-skeleton of `{3,4,3,4}` with `Cay(W(Γ_24), S)`
     and Tits's Cartier-Foata normal-form bijection (matching `Vibe.SpectralSharpExt`).
  2. Density lift of finite-subgraph Schur and Rayleigh-Ritz bounds to the bounded self-adjoint adjacency
     operator `A` on `ℓ^2(W(Γ_24))`.
  3. Moussong's theorem (`W(Γ)` Gromov-hyperbolic `↔` no induced `C_4`), Woess / Cartwright-Soardi
     virtually-free chordality theorem, Parikh's / Joshi's constant-growth theorems connecting non-semilinear
     length sets to non-membership in REG/CFL/MCSL, and Maslov/Aho's `D0L ⊂ Indexed = 2-PDA` equivalence.
     (Note: `scSphereD0L`/`scHoroD0L` are exact Parikh/length-matching D0L encodings and `scPhi217D0L` is a
     preferred-son spanning-tree cell-addressing D0L bijection, not geometric boundary-traversal contours.)
  4. Deeper computational spectral collapses live in `test/verify/spectral-submilli-and-contours-3434.ts`
     (self-contained live Depth-4 / 2-step CF exact BigInt bracket) and `test/verify/spectral-radius-depth5.ts --full`
     (Depth-6 / 3-step CF: Tier-A concrete zero-sqrt BigInt `[11.441928, 11.443219]` width `0.001291`, and
     Tier-B asymptotic 3-step CF + exact BigInt Depth-6 `[11.442368, 11.443219]` width `0.000851 < 10^{-3}`).
-/

set_option autoImplicit false

namespace Vibe

@[expose] public section

open Matrix

/-! ## Section 0: Balanced Binary-Tree Helpers & `ℚ` Reciprocal Schur Criterion -/

def sc_strictAscNat : List Nat → Bool
  | [] => true
  | [_] => true
  | a :: b :: rest => decide (a < b) && sc_strictAscNat (b :: rest)

def sc_nodupNat : List Nat → Bool
  | [] => true
  | x :: xs => !(sseMemNat x xs) && sc_nodupNat xs

def scSumPow2 (f : Nat → Nat) : Nat → Nat → Nat
  | 0, lo => f lo
  | d + 1, lo => scSumPow2 f d lo + scSumPow2 f d (lo + 2 ^ d)

def scSum24 (f : Fin 24 → Nat) : Nat :=
  scSumPow2 (fun i => if h : i < 24 then f ⟨i, h⟩ else 0) 5 0

def sc_allPow2 (P : Nat → Bool) : Nat → Nat → Bool
  | 0, lo => P lo
  | d + 1, lo => sc_allPow2 P d lo && sc_allPow2 P d (lo + 2 ^ d)

private theorem sc_allPow2_sound (P : Nat → Bool) (d lo : Nat)
    (h : sc_allPow2 P d lo = true) (k : Nat) (hlo : lo ≤ k) (hhi : k < lo + 2 ^ d) :
    P k = true := by
  induction d generalizing lo with
  | zero =>
    have hk : k = lo := by omega
    rw [hk]; exact h
  | succ d ih =>
    simp only [sc_allPow2, Bool.and_eq_true] at h
    have hPow : 2 ^ (d + 1) = 2 ^ d + 2 ^ d := by rw [Nat.pow_succ]; omega
    if hlt : k < lo + 2 ^ d then exact ih lo h.1 hlo hlt
    else exact ih (lo + 2 ^ d) h.2 (by omega) (by omega)

/-- Exact rational AM-GM inequality for reciprocal edge weights `(p/Q, Q/p)`:
    `± 2 a b ≤ (p/Q) a^2 + (Q/p) b^2` unconditionally for `Q > 0, p > 0`. -/
private theorem sc_rat_reciprocal_amgm (a b Q p : Rat) (hQ : 0 < Q) (hp : 0 < p) :
    (2 * (a * b) ≤ (p / Q) * (a * a) + (Q / p) * (b * b)) ∧
    (-(2 * (a * b)) ≤ (p / Q) * (a * a) + (Q / p) * (b * b)) := by
  have hQne : Q ≠ 0 := ne_of_gt hQ
  have hpne : p ≠ 0 := ne_of_gt hp
  have hQp : 0 < Q * p := mul_pos hQ hp
  have h1 : 0 ≤ (p * a - Q * b) * (p * a - Q * b) := mul_self_nonneg _
  have h2 : 0 ≤ (p * a + Q * b) * (p * a + Q * b) := mul_self_nonneg _
  have hEq1 : (p / Q) * (a * a) + (Q / p) * (b * b) - 2 * (a * b) =
      ((p * a - Q * b) * (p * a - Q * b)) / (Q * p) := by
    field_simp [hQne, hpne]; ring
  have hEq2 : (p / Q) * (a * a) + (Q / p) * (b * b) + 2 * (a * b) =
      ((p * a + Q * b) * (p * a + Q * b)) / (Q * p) := by
    field_simp [hQne, hpne]; ring
  have hD1 : 0 ≤ ((p * a - Q * b) * (p * a - Q * b)) / (Q * p) := div_nonneg h1 (le_of_lt hQp)
  have hD2 : 0 ≤ ((p * a + Q * b) * (p * a + Q * b)) / (Q * p) := div_nonneg h2 (le_of_lt hQp)
  constructor <;> linarith

/-- Denominator-free rational reciprocal edge weight `w(i → j) ∈ ℚ` on any bipartite graph
    carrying symmetric flag labels `eFlag : Fin n → Fin n → Fin m`. -/
def scFlagWeightRat {n m : Nat} (Q : Int) (p : Fin m → Int)
    (depth : Fin n → Nat) (eFlag : Fin n → Fin n → Fin m) (i j : Fin n) : Rat :=
  if depth j = depth i + 1 then (p (eFlag i j) : Rat) / (Q : Rat)
  else if depth i = depth j + 1 then (Q : Rat) / (p (eFlag i j) : Rat)
  else 1

/-- Rational Schur row sum `∑_{j ~ i} w(i → j)` over `Fin n`. -/
def scRowSumRat {n m : Nat} (A : Fin n → Fin n → Bool) (Q : Int) (p : Fin m → Int)
    (depth : Fin n → Nat) (eFlag : Fin n → Fin n → Fin m) (i : Fin n) : Rat :=
  ∑ j : Fin n, if A i j = true then scFlagWeightRat Q p depth eFlag i j else 0

/-- Headline Theorem 1 (Denominator-Free `ℚ` Reciprocal Edge-Weight Schur Bound):
    for ANY finite symmetric bipartite graph `(Fin n, A, depth, eFlag)`, ANY flag count `m`,
    ANY `Q > 0`, ANY positive integer weights `p : Fin m → Int`, and ANY rational ceiling `MNum / MDen`
    (`MDen > 0`) bounding every vertex row sum `scRowSumRat A Q p depth eFlag i ≤ MNum / MDen`,
    EVERY `x : Fin n → Int` satisfies `MDen * |ssQuadForm A x| ≤ MNum * ssNormSq x` unconditionally
    (requiring ZERO common `lcm(p_0..p_{m-1})`!). -/
theorem thm_sc_rat_reciprocal_schur_bound {n m : Nat}
    (A : Fin n → Fin n → Bool) (hSym : ∀ i j : Fin n, A i j = A j i)
    (depth : Fin n → Nat) (eFlag : Fin n → Fin n → Fin m)
    (hFlagSym : ∀ i j : Fin n, A i j = true → eFlag i j = eFlag j i)
    (hBip : ∀ i j : Fin n, A i j = true → depth j = depth i + 1 ∨ depth i = depth j + 1)
    (Q : Int) (hQ : 0 < Q) (p : Fin m → Int) (hp : ∀ e : Fin m, 0 < p e)
    (MNum MDen : Int) (hMDen : 0 < MDen)
    (hRow : ∀ i : Fin n, scRowSumRat A Q p depth eFlag i ≤ (MNum : Rat) / (MDen : Rat))
    (x : Fin n → Int) :
    (MDen * ssQuadForm A x ≤ MNum * ssNormSq x) ∧
    (-(MDen * ssQuadForm A x) ≤ MNum * ssNormSq x) := by
  have hQRat : (0 : Rat) < (Q : Rat) := by exact_mod_cast hQ
  have hpRat : ∀ e : Fin m, (0 : Rat) < (p e : Rat) := fun e => by exact_mod_cast hp e
  have hMDenRat : (0 : Rat) < (MDen : Rat) := by exact_mod_cast hMDen
  have hCastQuad : ((ssQuadForm A x : Int) : Rat) =
      ∑ i : Fin n, ∑ j : Fin n, if A i j = true then (x i : Rat) * (x j : Rat) else 0 := by
    unfold ssQuadForm
    simp only [ssSumFin_eq_sum, Int.cast_sum]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    split_ifs <;> simp
  have hCastNorm : ((ssNormSq x : Int) : Rat) = ∑ i : Fin n, (x i : Rat) * (x i : Rat) := by
    unfold ssNormSq
    simp only [ssSumFin_eq_sum, Int.cast_sum]
    refine Finset.sum_congr rfl fun i _ => by simp
  have hSigned : ∀ s : Rat, (s = 1 ∨ s = -1) →
      s * ((ssQuadForm A x : Int) : Rat) ≤ ((MNum : Rat) / (MDen : Rat)) * ((ssNormSq x : Int) : Rat) := by
    intro s hs
    have hEdge : ∀ i j : Fin n,
        (if A i j = true then 2 * (s * ((x i : Rat) * (x j : Rat))) else 0) ≤
        (if A i j = true then scFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
        (if A i j = true then scFlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) := by
      intro i j
      split_ifs with hA
      · have hfs := hFlagSym i j hA
        have hAM := sc_rat_reciprocal_amgm (x i : Rat) (x j : Rat) (Q : Rat) (p (eFlag i j) : Rat) hQRat (hpRat _)
        unfold scFlagWeightRat
        cases hBip i j hA with
        | inl hUp =>
          have hNotDn : ¬ (depth i = depth j + 1) := by omega
          rw [ite_eq_left hUp, ite_eq_right hNotDn, ite_eq_left hUp, ← hfs]
          rcases hs with rfl | rfl <;> linarith [hAM.1, hAM.2]
        | inr hDn =>
          have hNotUp : ¬ (depth j = depth i + 1) := by omega
          have hAM2 := sc_rat_reciprocal_amgm (x j : Rat) (x i : Rat) (Q : Rat) (p (eFlag i j) : Rat) hQRat (hpRat _)
          rw [ite_eq_right hNotUp, ite_eq_left hDn, ite_eq_left hDn, ← hfs]
          rcases hs with rfl | rfl <;> linarith [hAM2.1, hAM2.2]
      · linarith
    have hSumLe :
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then 2 * (s * ((x i : Rat) * (x j : Rat))) else 0) ≤
        (∑ i : Fin n, ∑ j : Fin n,
          ((if A i j = true then scFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
           (if A i j = true then scFlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0))) :=
      Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => hEdge i j
    have hLHS :
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then 2 * (s * ((x i : Rat) * (x j : Rat))) else 0) =
        2 * (s * ((ssQuadForm A x : Int) : Rat)) := by
      rw [hCastQuad, Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      split_ifs <;> ring
    have hSplit :
        (∑ i : Fin n, ∑ j : Fin n,
          ((if A i j = true then scFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
           (if A i j = true then scFlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0))) =
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then scFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) +
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then scFlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) := by
      simp only [Finset.sum_add_distrib]
    have hSwap :
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then scFlagWeightRat Q p depth eFlag j i * ((x j : Rat) * (x j : Rat)) else 0) =
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then scFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) := by
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => by rw [hSym i j]
    have hRowEq :
        (∑ i : Fin n, ∑ j : Fin n, if A i j = true then scFlagWeightRat Q p depth eFlag i j * ((x i : Rat) * (x i : Rat)) else 0) =
        ∑ i : Fin n, scRowSumRat A Q p depth eFlag i * ((x i : Rat) * (x i : Rat)) := by
      unfold scRowSumRat
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun j _ => ?_
      split_ifs <;> ring
    have hBound :
        (∑ i : Fin n, scRowSumRat A Q p depth eFlag i * ((x i : Rat) * (x i : Rat))) ≤
        ((MNum : Rat) / (MDen : Rat)) * ((ssNormSq x : Int) : Rat) := by
      rw [hCastNorm, Finset.mul_sum]
      refine Finset.sum_le_sum fun i _ => ?_
      exact mul_le_mul_of_nonneg_right (hRow i) (mul_self_nonneg _)
    rw [hLHS, hSplit, hSwap, hRowEq] at hSumLe
    linarith
  have hToInt : ∀ a b : Int, (a : Rat) ≤ ((MNum : Rat) / (MDen : Rat)) * (b : Rat) → MDen * a ≤ MNum * b := by
    intro a b h
    have hMul : (MDen : Rat) * (a : Rat) ≤ (MDen : Rat) * (((MNum : Rat) / (MDen : Rat)) * (b : Rat)) :=
      mul_le_mul_of_nonneg_left h (le_of_lt hMDenRat)
    have hCancel : (MDen : Rat) * (((MNum : Rat) / (MDen : Rat)) * (b : Rat)) = (MNum : Rat) * (b : Rat) := by
      have hne : (MDen : Rat) ≠ 0 := ne_of_gt hMDenRat
      field_simp [hne]
    rw [hCancel] at hMul
    have hCast : ((MDen * a : Int) : Rat) ≤ ((MNum * b : Int) : Rat) := by simpa [Int.cast_mul] using hMul
    exact Int.cast_le.mp hCast
  constructor
  · exact hToInt (ssQuadForm A x) (ssNormSq x) (by simpa using hSigned 1 (Or.inl rfl))
  · have hNeg := hSigned (-1) (Or.inr rfl)
    have hCastNeg : ((-(ssQuadForm A x) : Int) : Rat) ≤ ((MNum : Rat) / (MDen : Rat)) * ((ssNormSq x : Int) : Rat) := by
      simpa [Int.cast_neg] using hNeg
    have hRes := hToInt (-(ssQuadForm A x)) (ssNormSq x) hCastNeg
    linarith


/-! ## Section 1: Exact `212`-Element Compact `W(F_4)` Permutation Table & `169`-State Depth-3 Automaton -/

/-- Exact Depth-3 Cartier-Foata suffix state `St_3(w) = (D(w), {a ↦ St_2(w s_a) : a ∈ D(w)})`
    stored in sorted `Nat` vertex representation directly over `Vibe.SpectralSharpExt.SseD2StateNat`. -/
abbrev ScD3StateNat := List Nat × List (Nat × SseD2StateNat)

/-- Validity predicate for a Depth-3 suffix state directly over `adj24` (`sse_adjFast`) and `sseIsValidD2State`:
    valid sorted clique `c0`, `downs2` keyed identically by `c0`, every downward subtree a valid Depth-2 state
    with `a ∉ downs2[a].1` and `c0 \ {a} ⊆ downs2[a].1 ∩ Adj(a)`. -/
def scIsValidD3State (st : ScD3StateNat) : Bool :=
  sseIsValidCliqueNat st.1 &&
  decide (st.2.map Prod.fst = st.1) &&
  st.2.all (fun p =>
    sseIsValidD2State p.2 &&
    !(sseMemNat p.1 p.2.1) &&
    st.1.all (fun x => decide (x = p.1) || (sseMemNat x p.2.1 && sse_adjFast p.1 x)))

-- [helper]
def sc_insertD2Pair (p : Nat × SseD2StateNat) : List (Nat × SseD2StateNat) → List (Nat × SseD2StateNat)
  | [] => [p]
  | q :: qs => if p.1 < q.1 then p :: q :: qs else q :: sc_insertD2Pair p qs

-- [helper]
def sc_sortD2PairList : List (Nat × SseD2StateNat) → List (Nat × SseD2StateNat)
  | [] => []
  | p :: ps => sc_insertD2Pair p (sc_sortD2PairList ps)

/-- Exact Depth-3 suffix transition `scStepD3 (St_3(w)) b = St_3(w s_b)` directly from `sseStepD2` and `adj24`. -/
def scStepD3 (st : ScD3StateNat) (b : Nat) : ScD3StateNat :=
  let newC0 := sse_insertNatSorted b (st.1.filter (fun a => sse_adjFast b a))
  let wD2 : SseD2StateNat := (st.1, st.2.map (fun p => (p.1, p.2.1)))
  let downB := (b, wD2)
  let downOthers := (st.2.filter (fun p => sse_adjFast b p.1)).map
    (fun p => (p.1, sseStepD2 p.2 b))
  (newC0, sc_sortD2PairList (downB :: downOthers))

/-- Lift a vertex map `π : Fin 24 → Fin 24` to `Nat → Nat` (identity outside `0..23`). -/
def scLiftFin24 (π : Fin 24 → Fin 24) (x : Nat) : Nat :=
  if h : x < 24 then (π ⟨x, h⟩).val else x

/-- Action of a raw vertex map `f : Nat → Nat` on `SseD2StateNat` and `ScD3StateNat`. -/
def scMapD2 (f : Nat → Nat) (st : SseD2StateNat) : SseD2StateNat :=
  (sse_sortNatList (st.1.map f),
   sse_sortPairList (st.2.map (fun p => (f p.1, sse_sortNatList (p.2.map f)))))

def scMapD3 (f : Nat → Nat) (st : ScD3StateNat) : ScD3StateNat :=
  (sse_sortNatList (st.1.map f),
   sc_sortD2PairList (st.2.map (fun p => (f p.1, scMapD2 f p.2))))

-- [helper]
def sc_permWordNat (i : Nat) : List Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [] | 1 => [0] | 2 => [1] | 3 => [2] | 4 => [1, 0] | 5 => [2, 0] | 6 => [0, 1] | 7 => [2, 1] | 8 => [1, 2] | 9 => [3, 2] | 10 => [2, 3] | 11 => [2, 1, 0] | 12 => [1, 2, 0] | 13 => [2, 3, 0] | 14 => [2, 0, 1] | 15 => [1, 2, 1] | _ => []
  | 1 => match i % 16 with
    | 0 => [3, 2, 1] | 1 => [2, 3, 1] | 2 => [0, 1, 2] | 3 => [2, 1, 2] | 4 => [3, 1, 2] | 5 => [2, 3, 2] | 6 => [1, 2, 3] | 7 => [1, 2, 1, 0] | 8 => [2, 3, 1, 0] | 9 => [2, 3, 2, 0] | 10 => [1, 2, 3, 0] | 11 => [3, 2, 0, 1] | 12 => [0, 1, 2, 1] | 13 => [3, 1, 2, 1] | 14 => [2, 3, 2, 1] | 15 => [1, 2, 3, 1] | _ => []
  | 2 => match i % 16 with
    | 0 => [2, 0, 1, 2] | 1 => [3, 0, 1, 2] | 2 => [3, 2, 1, 2] | 3 => [1, 2, 3, 2] | 4 => [0, 1, 2, 3] | 5 => [2, 1, 2, 3] | 6 => [3, 2, 0, 1, 0] | 7 => [0, 1, 2, 1, 0] | 8 => [3, 1, 2, 1, 0] | 9 => [1, 2, 3, 1, 0] | 10 => [3, 0, 1, 2, 1] | 11 => [2, 3, 1, 2, 1] | 12 => [1, 2, 3, 2, 1] | 13 => [0, 1, 2, 3, 1] | 14 => [2, 3, 2, 1, 2] | 15 => [1, 2, 3, 1, 2] | _ => []
  | 3 => match i % 16 with
    | 0 => [2, 1, 2, 3, 2] | 1 => [3, 2, 1, 2, 3] | 2 => [3, 1, 2, 0, 1, 0] | 3 => [2, 3, 2, 0, 1, 0] | 4 => [3, 0, 1, 2, 1, 0] | 5 => [1, 2, 3, 2, 1, 0] | 6 => [0, 1, 2, 3, 1, 0] | 7 => [1, 2, 3, 1, 2, 0] | 8 => [2, 3, 0, 1, 2, 1] | 9 => [1, 2, 3, 1, 2, 1] | 10 => [0, 1, 2, 3, 2, 1] | 11 => [1, 2, 3, 2, 1, 2] | 12 => [0, 1, 2, 3, 1, 2] | 13 => [2, 1, 2, 3, 1, 2] | 14 => [1, 2, 3, 2, 0, 1, 0] | 15 => [2, 3, 0, 1, 2, 1, 0] | _ => []
  | 4 => match i % 16 with
    | 0 => [1, 2, 3, 1, 2, 1, 0] | 1 => [0, 1, 2, 3, 1, 2, 0] | 2 => [0, 1, 2, 3, 1, 2, 1] | 3 => [2, 0, 1, 2, 3, 2, 1] | 4 => [2, 1, 2, 3, 2, 1, 2] | 5 => [2, 3, 0, 1, 2, 0, 1, 0] | 6 => [2, 3, 2, 0, 1, 2, 1, 0] | 7 => [0, 1, 2, 3, 1, 2, 1, 0] | 8 => [2, 0, 1, 2, 3, 2, 1, 0] | 9 => [0, 1, 2, 3, 0, 1, 2, 0] | 10 => [0, 1, 2, 3, 2, 1, 2, 0] | 11 => [2, 1, 2, 3, 2, 1, 2, 0] | 12 => [2, 0, 1, 2, 3, 1, 2, 0] | 13 => [0, 1, 2, 3, 1, 2, 0, 1] | 14 => [2, 0, 1, 2, 3, 2, 1, 2] | 15 => [3, 2, 1, 2, 3, 2, 1, 2] | _ => []
  | 5 => match i % 16 with
    | 0 => [2, 3, 2, 0, 1, 2, 0, 1, 0] | 1 => [0, 1, 2, 3, 1, 2, 0, 1, 0] | 2 => [2, 0, 1, 2, 3, 2, 0, 1, 0] | 3 => [2, 1, 2, 3, 2, 1, 2, 1, 0] | 4 => [3, 2, 0, 1, 2, 3, 2, 1, 0] | 5 => [0, 1, 2, 3, 2, 0, 1, 2, 0] | 6 => [2, 0, 1, 2, 3, 2, 1, 2, 0] | 7 => [3, 2, 1, 2, 3, 2, 1, 2, 0] | 8 => [1, 2, 0, 1, 2, 3, 1, 2, 0] | 9 => [2, 0, 1, 2, 3, 2, 1, 2, 1] | 10 => [0, 1, 2, 3, 1, 2, 0, 1, 2] | 11 => [3, 2, 0, 1, 2, 3, 2, 1, 2] | 12 => [2, 3, 1, 2, 0, 1, 2, 0, 1, 0] | 13 => [2, 0, 1, 2, 3, 2, 1, 2, 1, 0] | 14 => [3, 2, 1, 2, 3, 2, 1, 2, 1, 0] | 15 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 0] | _ => []
  | 6 => match i % 16 with
    | 0 => [2, 0, 1, 2, 3, 2, 0, 1, 2, 0] | 1 => [1, 2, 0, 1, 2, 3, 0, 1, 2, 0] | 2 => [1, 2, 0, 1, 2, 3, 2, 1, 2, 0] | 3 => [3, 2, 0, 1, 2, 3, 2, 1, 2, 0] | 4 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1] | 5 => [3, 2, 0, 1, 2, 3, 2, 1, 2, 1] | 6 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3] | 7 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 0] | 8 => [2, 3, 1, 2, 0, 1, 2, 3, 0, 1, 0] | 9 => [3, 2, 0, 1, 2, 3, 2, 1, 2, 1, 0] | 10 => [1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0] | 11 => [3, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0] | 12 => [3, 1, 2, 0, 1, 2, 3, 0, 1, 2, 0] | 13 => [2, 3, 1, 2, 0, 1, 2, 3, 1, 2, 0] | 14 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 0] | 15 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 0, 1] | _ => []
  | 7 => match i % 16 with
    | 0 => [2, 0, 1, 2, 3, 2, 0, 1, 2, 0, 1] | 1 => [3, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1] | 2 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2] | 3 => [3, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 0] | 4 => [3, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0] | 5 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0] | 6 => [1, 2, 3, 1, 2, 0, 1, 2, 3, 1, 2, 0] | 7 => [3, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0, 1] | 8 => [2, 3, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1] | 9 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 0, 1] | 10 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1] | 11 => [3, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2] | 12 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3] | 13 => [3, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0, 1, 0] | 14 => [2, 3, 1, 2, 0, 1, 2, 3, 0, 1, 2, 1, 0] | 15 => [1, 2, 3, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0] | _ => []
  | 8 => match i % 16 with
    | 0 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 1, 2, 0] | 1 => [3, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1] | 2 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 0, 1, 2] | 3 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2] | 4 => [2, 3, 1, 2, 0, 1, 2, 3, 0, 1, 2, 0, 1, 0] | 5 => [3, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1, 0] | 6 => [2, 3, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 1, 0] | 7 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2, 1, 0] | 8 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 0, 1, 2, 0] | 9 => [1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0] | 10 => [2, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0] | 11 => [2, 3, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 1] | 12 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 0, 1, 2, 1] | 13 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1] | 14 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2] | 15 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2] | _ => []
  | 9 => match i % 16 with
    | 0 => [0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2] | 1 => [2, 3, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0, 1, 0] | 2 => [2, 3, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 1, 0] | 3 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 1, 0] | 4 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 0, 1, 2, 1, 0] | 5 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 0] | 6 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 0] | 7 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0] | 8 => [2, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2, 0] | 9 => [2, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0] | 10 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0] | 11 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 1] | 12 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2] | 13 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2] | 14 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2] | 15 => [2, 3, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 0, 1, 0] | _ => []
  | 10 => match i % 16 with
    | 0 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0, 1, 0] | 1 => [2, 3, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1, 0] | 2 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 1, 0] | 3 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 1, 0] | 4 => [0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0] | 5 => [2, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0] | 6 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0] | 7 => [1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0] | 8 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 0, 1] | 9 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 1] | 10 => [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2] | 11 => [1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2] | 12 => [2, 3, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 0, 1, 0] | 13 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 0, 1, 0] | 14 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 0] | 15 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1, 0] | _ => []
  | 11 => match i % 16 with
    | 0 => [0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 1, 0] | 1 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2, 1, 0] | 2 => [0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 0] | 3 => [1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2, 0] | 4 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1] | 5 => [2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 0, 1, 0] | 6 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 0] | 7 => [2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 0] | 8 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 0] | 9 => [1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0] | 10 => [2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2, 0] | 11 => [2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0] | 12 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2] | 13 => [3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 0] | 14 => [0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1, 0] | 15 => [2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2, 1, 0] | _ => []
  | 12 => match i % 16 with
    | 0 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 0] | 1 => [1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 0] | 2 => [2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0] | 3 => [3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0] | 4 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 0, 1] | 5 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1] | 6 => [3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2] | 7 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 0, 1, 0] | 8 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1, 0] | 9 => [1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 1, 2, 0, 1, 2, 1, 0] | 10 => [2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 1, 0] | 11 => [3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 0, 1, 2, 1, 0] | 12 => [3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 1, 0] | 13 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 0, 1] | 14 => [3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 1] | 15 => [2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 0, 1, 0] | _ => []
  | 13 => match i % 16 with
    | 0 => [2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 0] | 1 => [2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1] | 2 => [3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 0, 1, 2, 0, 1, 0] | 3 => [2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 2, 0, 1, 2, 1, 0] | _ => []
  | _ => []

-- [helper]
def sc_permListNat (i : Nat) : List Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23] | 1 => [4, 5, 6, 7, 0, 1, 2, 3, 8, 9, 10, 11, 12, 14, 13, 15, 20, 21, 22, 23, 16, 17, 18, 19] | 2 => [0, 1, 2, 3, 8, 9, 10, 11, 4, 5, 6, 7, 16, 17, 18, 19, 12, 13, 14, 15, 20, 22, 21, 23] | 3 => [0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 11, 10, 12, 13, 14, 15, 17, 16, 19, 18, 21, 20, 23, 22] | 4 => [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 16, 18, 17, 19, 20, 22, 21, 23, 12, 13, 14, 15] | 5 => [4, 5, 6, 7, 0, 1, 2, 3, 9, 8, 11, 10, 12, 14, 13, 15, 21, 20, 23, 22, 17, 16, 19, 18] | 6 => [4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 20, 21, 22, 23, 12, 14, 13, 15, 16, 18, 17, 19] | 7 => [0, 1, 2, 3, 9, 8, 11, 10, 4, 5, 6, 7, 17, 16, 19, 18, 12, 13, 14, 15, 21, 23, 20, 22] | 8 => [0, 1, 2, 3, 8, 9, 10, 11, 5, 4, 7, 6, 16, 17, 18, 19, 13, 12, 15, 14, 22, 20, 23, 21] | 9 => [0, 20, 23, 3, 4, 16, 19, 7, 12, 8, 11, 15, 9, 13, 14, 10, 17, 5, 6, 18, 21, 1, 2, 22] | 10 => [0, 21, 22, 3, 4, 17, 18, 7, 9, 12, 15, 10, 8, 13, 14, 11, 5, 16, 19, 6, 1, 20, 23, 2] | 11 => [9, 8, 11, 10, 0, 1, 2, 3, 4, 5, 6, 7, 17, 19, 16, 18, 21, 23, 20, 22, 12, 13, 14, 15] | 12 => [8, 9, 10, 11, 0, 1, 2, 3, 5, 4, 7, 6, 16, 18, 17, 19, 22, 20, 23, 21, 13, 12, 15, 14] | 13 => [4, 17, 18, 7, 0, 21, 22, 3, 9, 12, 15, 10, 8, 14, 13, 11, 1, 20, 23, 2, 5, 16, 19, 6] | 14 => [4, 5, 6, 7, 9, 8, 11, 10, 0, 1, 2, 3, 21, 20, 23, 22, 12, 14, 13, 15, 17, 19, 16, 18] | 15 => [0, 1, 2, 3, 5, 4, 7, 6, 8, 9, 10, 11, 13, 12, 15, 14, 16, 17, 18, 19, 22, 23, 20, 21] | _ => []
  | 1 => match i % 16 with
    | 0 => [0, 20, 23, 3, 12, 8, 11, 15, 4, 16, 19, 7, 17, 5, 6, 18, 9, 13, 14, 10, 21, 2, 1, 22] | 1 => [0, 21, 22, 3, 9, 12, 15, 10, 4, 17, 18, 7, 5, 16, 19, 6, 8, 13, 14, 11, 1, 23, 20, 2] | 2 => [4, 5, 6, 7, 8, 9, 10, 11, 1, 0, 3, 2, 20, 21, 22, 23, 14, 12, 15, 13, 18, 16, 19, 17] | 3 => [0, 1, 2, 3, 9, 8, 11, 10, 5, 4, 7, 6, 17, 16, 19, 18, 13, 12, 15, 14, 23, 21, 22, 20] | 4 => [0, 20, 23, 3, 8, 12, 15, 11, 16, 4, 7, 19, 5, 17, 18, 6, 13, 9, 10, 14, 22, 1, 2, 21] | 5 => [0, 21, 22, 3, 4, 17, 18, 7, 12, 9, 10, 15, 8, 13, 14, 11, 16, 5, 6, 19, 20, 1, 2, 23] | 6 => [0, 22, 21, 3, 8, 13, 14, 11, 5, 16, 19, 6, 4, 17, 18, 7, 9, 12, 15, 10, 1, 20, 23, 2] | 7 => [5, 4, 7, 6, 0, 1, 2, 3, 8, 9, 10, 11, 13, 15, 12, 14, 22, 23, 20, 21, 16, 17, 18, 19] | 8 => [9, 12, 15, 10, 0, 21, 22, 3, 4, 17, 18, 7, 5, 19, 16, 6, 1, 23, 20, 2, 8, 13, 14, 11] | 9 => [4, 17, 18, 7, 0, 21, 22, 3, 12, 9, 10, 15, 8, 14, 13, 11, 20, 1, 2, 23, 16, 5, 6, 19] | 10 => [8, 13, 14, 11, 0, 22, 21, 3, 5, 16, 19, 6, 4, 18, 17, 7, 1, 20, 23, 2, 9, 12, 15, 10] | 11 => [4, 16, 19, 7, 12, 8, 11, 15, 0, 20, 23, 3, 21, 1, 2, 22, 9, 14, 13, 10, 17, 6, 5, 18] | 12 => [4, 5, 6, 7, 1, 0, 3, 2, 8, 9, 10, 11, 14, 12, 15, 13, 20, 21, 22, 23, 18, 19, 16, 17] | 13 => [0, 20, 23, 3, 16, 4, 7, 19, 8, 12, 15, 11, 13, 9, 10, 14, 5, 17, 18, 6, 22, 2, 1, 21] | 14 => [0, 21, 22, 3, 12, 9, 10, 15, 4, 17, 18, 7, 16, 5, 6, 19, 8, 13, 14, 11, 20, 2, 1, 23] | 15 => [0, 22, 21, 3, 5, 16, 19, 6, 8, 13, 14, 11, 9, 12, 15, 10, 4, 17, 18, 7, 1, 23, 20, 2] | _ => []
  | 2 => match i % 16 with
    | 0 => [4, 5, 6, 7, 9, 8, 11, 10, 1, 0, 3, 2, 21, 20, 23, 22, 14, 12, 15, 13, 19, 17, 18, 16] | 1 => [4, 16, 19, 7, 8, 12, 15, 11, 20, 0, 3, 23, 1, 21, 22, 2, 14, 9, 10, 13, 18, 5, 6, 17] | 2 => [0, 20, 23, 3, 12, 8, 11, 15, 16, 4, 7, 19, 17, 5, 6, 18, 13, 9, 10, 14, 2, 21, 22, 1] | 3 => [0, 22, 21, 3, 8, 13, 14, 11, 16, 5, 6, 19, 4, 17, 18, 7, 12, 9, 10, 15, 20, 1, 2, 23] | 4 => [4, 18, 17, 7, 8, 14, 13, 11, 1, 20, 23, 2, 0, 21, 22, 3, 9, 12, 15, 10, 5, 16, 19, 6] | 5 => [0, 23, 20, 3, 9, 13, 14, 10, 5, 17, 18, 6, 4, 16, 19, 7, 8, 12, 15, 11, 1, 21, 22, 2] | 6 => [12, 8, 11, 15, 4, 16, 19, 7, 0, 20, 23, 3, 21, 2, 1, 22, 17, 6, 5, 18, 9, 14, 13, 10] | 7 => [1, 0, 3, 2, 4, 5, 6, 7, 8, 9, 10, 11, 14, 15, 12, 13, 18, 19, 16, 17, 20, 21, 22, 23] | 8 => [16, 4, 7, 19, 0, 20, 23, 3, 8, 12, 15, 11, 13, 10, 9, 14, 22, 2, 1, 21, 5, 17, 18, 6] | 9 => [5, 16, 19, 6, 0, 22, 21, 3, 8, 13, 14, 11, 9, 15, 12, 10, 1, 23, 20, 2, 4, 17, 18, 7] | 10 => [4, 16, 19, 7, 20, 0, 3, 23, 8, 12, 15, 11, 14, 9, 10, 13, 1, 21, 22, 2, 18, 6, 5, 17] | 11 => [0, 21, 22, 3, 17, 4, 7, 18, 9, 12, 15, 10, 13, 8, 11, 14, 5, 16, 19, 6, 23, 2, 1, 20] | 12 => [0, 22, 21, 3, 16, 5, 6, 19, 8, 13, 14, 11, 12, 9, 10, 15, 4, 17, 18, 7, 20, 2, 1, 23] | 13 => [4, 18, 17, 7, 1, 20, 23, 2, 8, 14, 13, 11, 9, 12, 15, 10, 0, 21, 22, 3, 5, 19, 16, 6] | 14 => [0, 21, 22, 3, 12, 9, 10, 15, 17, 4, 7, 18, 16, 5, 6, 19, 13, 8, 11, 14, 2, 20, 23, 1] | 15 => [0, 22, 21, 3, 5, 16, 19, 6, 13, 8, 11, 14, 9, 12, 15, 10, 17, 4, 7, 18, 23, 1, 2, 20] | _ => []
  | 3 => match i % 16 with
    | 0 => [0, 23, 20, 3, 9, 13, 14, 10, 17, 5, 6, 18, 4, 16, 19, 7, 12, 8, 11, 15, 21, 1, 2, 22] | 1 => [0, 2, 1, 3, 12, 13, 14, 15, 16, 17, 18, 19, 4, 5, 6, 7, 8, 9, 10, 11, 20, 21, 22, 23] | 2 => [16, 4, 7, 19, 8, 12, 15, 11, 0, 20, 23, 3, 22, 2, 1, 21, 13, 10, 9, 14, 5, 18, 17, 6] | 3 => [12, 9, 10, 15, 4, 17, 18, 7, 0, 21, 22, 3, 20, 2, 1, 23, 16, 6, 5, 19, 8, 14, 13, 11] | 4 => [20, 0, 3, 23, 4, 16, 19, 7, 8, 12, 15, 11, 14, 10, 9, 13, 18, 6, 5, 17, 1, 21, 22, 2] | 5 => [16, 5, 6, 19, 0, 22, 21, 3, 8, 13, 14, 11, 12, 10, 9, 15, 20, 2, 1, 23, 4, 17, 18, 7] | 6 => [1, 20, 23, 2, 4, 18, 17, 7, 8, 14, 13, 11, 9, 15, 12, 10, 5, 19, 16, 6, 0, 21, 22, 3] | 7 => [5, 16, 19, 6, 0, 22, 21, 3, 13, 8, 11, 14, 9, 15, 12, 10, 23, 1, 2, 20, 17, 4, 7, 18] | 8 => [4, 17, 18, 7, 21, 0, 3, 22, 9, 12, 15, 10, 14, 8, 11, 13, 1, 20, 23, 2, 19, 6, 5, 16] | 9 => [0, 22, 21, 3, 13, 8, 11, 14, 5, 16, 19, 6, 17, 4, 7, 18, 9, 12, 15, 10, 23, 2, 1, 20] | 10 => [4, 18, 17, 7, 20, 1, 2, 23, 8, 14, 13, 11, 12, 9, 10, 15, 0, 21, 22, 3, 16, 6, 5, 19] | 11 => [0, 22, 21, 3, 16, 5, 6, 19, 13, 8, 11, 14, 12, 9, 10, 15, 17, 4, 7, 18, 2, 20, 23, 1] | 12 => [4, 18, 17, 7, 1, 20, 23, 2, 14, 8, 11, 13, 9, 12, 15, 10, 21, 0, 3, 22, 19, 5, 6, 16] | 13 => [0, 23, 20, 3, 5, 17, 18, 6, 13, 9, 10, 14, 8, 12, 15, 11, 16, 4, 7, 19, 22, 1, 2, 21] | 14 => [16, 5, 6, 19, 8, 13, 14, 11, 0, 22, 21, 3, 20, 2, 1, 23, 12, 10, 9, 15, 4, 18, 17, 7] | 15 => [21, 0, 3, 22, 4, 17, 18, 7, 9, 12, 15, 10, 14, 11, 8, 13, 19, 6, 5, 16, 1, 20, 23, 2] | _ => []
  | 4 => match i % 16 with
    | 0 => [13, 8, 11, 14, 0, 22, 21, 3, 5, 16, 19, 6, 17, 7, 4, 18, 23, 2, 1, 20, 9, 12, 15, 10] | 1 => [1, 20, 23, 2, 4, 18, 17, 7, 14, 8, 11, 13, 9, 15, 12, 10, 19, 5, 6, 16, 21, 0, 3, 22] | 2 => [4, 18, 17, 7, 14, 8, 11, 13, 1, 20, 23, 2, 21, 0, 3, 22, 9, 12, 15, 10, 19, 6, 5, 16] | 3 => [4, 19, 16, 7, 21, 1, 2, 22, 9, 14, 13, 10, 12, 8, 11, 15, 0, 20, 23, 3, 17, 6, 5, 18] | 4 => [0, 23, 20, 3, 17, 5, 6, 18, 13, 9, 10, 14, 12, 8, 11, 15, 16, 4, 7, 19, 2, 21, 22, 1] | 5 => [21, 0, 3, 22, 9, 12, 15, 10, 4, 17, 18, 7, 19, 6, 5, 16, 14, 11, 8, 13, 1, 23, 20, 2] | 6 => [21, 0, 3, 22, 4, 17, 18, 7, 12, 9, 10, 15, 14, 11, 8, 13, 6, 19, 16, 5, 20, 1, 2, 23] | 7 => [14, 8, 11, 13, 4, 18, 17, 7, 1, 20, 23, 2, 21, 3, 0, 22, 19, 6, 5, 16, 9, 12, 15, 10] | 8 => [21, 1, 2, 22, 4, 19, 16, 7, 9, 14, 13, 10, 12, 11, 8, 15, 17, 6, 5, 18, 0, 20, 23, 3] | 9 => [1, 20, 23, 2, 8, 14, 13, 11, 18, 4, 7, 17, 5, 19, 16, 6, 15, 9, 10, 12, 22, 0, 3, 21] | 10 => [20, 1, 2, 23, 4, 18, 17, 7, 14, 8, 11, 13, 12, 10, 9, 15, 6, 16, 19, 5, 21, 0, 3, 22] | 11 => [17, 5, 6, 18, 0, 23, 20, 3, 13, 9, 10, 14, 12, 11, 8, 15, 2, 21, 22, 1, 16, 4, 7, 19] | 12 => [1, 21, 22, 2, 4, 19, 16, 7, 14, 9, 10, 13, 8, 15, 12, 11, 18, 5, 6, 17, 20, 0, 3, 23] | 13 => [1, 20, 23, 2, 14, 8, 11, 13, 4, 18, 17, 7, 19, 5, 6, 16, 9, 15, 12, 10, 21, 3, 0, 22] | 14 => [4, 19, 16, 7, 21, 1, 2, 22, 14, 9, 10, 13, 12, 8, 11, 15, 20, 0, 3, 23, 6, 17, 18, 5] | 15 => [0, 2, 1, 3, 17, 16, 19, 18, 13, 12, 15, 14, 9, 8, 11, 10, 5, 4, 7, 6, 23, 21, 22, 20] | _ => []
  | 5 => match i % 16 with
    | 0 => [21, 0, 3, 22, 12, 9, 10, 15, 4, 17, 18, 7, 6, 19, 16, 5, 14, 11, 8, 13, 20, 2, 1, 23] | 1 => [14, 8, 11, 13, 1, 20, 23, 2, 4, 18, 17, 7, 19, 6, 5, 16, 21, 3, 0, 22, 9, 15, 12, 10] | 2 => [21, 1, 2, 22, 9, 14, 13, 10, 4, 19, 16, 7, 17, 6, 5, 18, 12, 11, 8, 15, 0, 23, 20, 3] | 3 => [13, 9, 10, 14, 0, 23, 20, 3, 17, 5, 6, 18, 16, 7, 4, 19, 2, 22, 21, 1, 12, 8, 11, 15] | 4 => [21, 20, 23, 22, 4, 6, 5, 7, 12, 14, 13, 15, 9, 11, 8, 10, 17, 19, 16, 18, 0, 1, 2, 3] | 5 => [20, 1, 2, 23, 8, 14, 13, 11, 18, 4, 7, 17, 16, 6, 5, 19, 10, 12, 15, 9, 22, 0, 3, 21] | 6 => [21, 1, 2, 22, 4, 19, 16, 7, 14, 9, 10, 13, 12, 11, 8, 15, 6, 17, 18, 5, 20, 0, 3, 23] | 7 => [17, 16, 19, 18, 0, 2, 1, 3, 13, 12, 15, 14, 9, 11, 8, 10, 23, 21, 22, 20, 5, 4, 7, 6] | 8 => [1, 22, 21, 2, 8, 15, 12, 11, 18, 5, 6, 17, 4, 19, 16, 7, 14, 9, 10, 13, 20, 0, 3, 23] | 9 => [4, 19, 16, 7, 14, 9, 10, 13, 21, 1, 2, 22, 20, 0, 3, 23, 12, 8, 11, 15, 6, 18, 17, 5] | 10 => [1, 20, 23, 2, 14, 8, 11, 13, 18, 4, 7, 17, 19, 5, 6, 16, 15, 9, 10, 12, 3, 21, 22, 0] | 11 => [4, 6, 5, 7, 21, 20, 23, 22, 14, 12, 15, 13, 9, 8, 11, 10, 1, 0, 3, 2, 19, 17, 18, 16] | 12 => [21, 0, 3, 22, 17, 4, 7, 18, 9, 12, 15, 10, 11, 14, 13, 8, 19, 6, 5, 16, 23, 2, 1, 20] | 13 => [14, 9, 10, 13, 4, 19, 16, 7, 21, 1, 2, 22, 20, 3, 0, 23, 6, 18, 17, 5, 12, 8, 11, 15] | 14 => [13, 12, 15, 14, 0, 2, 1, 3, 17, 16, 19, 18, 5, 7, 4, 6, 23, 22, 21, 20, 9, 8, 11, 10] | 15 => [14, 8, 11, 13, 1, 20, 23, 2, 18, 4, 7, 17, 19, 6, 5, 16, 3, 21, 22, 0, 15, 9, 10, 12] | _ => []
  | 6 => match i % 16 with
    | 0 => [21, 1, 2, 22, 9, 14, 13, 10, 19, 4, 7, 16, 17, 6, 5, 18, 11, 12, 15, 8, 23, 0, 3, 20] | 1 => [1, 22, 21, 2, 5, 18, 17, 6, 15, 8, 11, 12, 9, 14, 13, 10, 19, 4, 7, 16, 23, 0, 3, 20] | 2 => [22, 1, 2, 21, 8, 15, 12, 11, 18, 5, 6, 17, 16, 7, 4, 19, 10, 13, 14, 9, 20, 0, 3, 23] | 3 => [21, 20, 23, 22, 4, 6, 5, 7, 14, 12, 15, 13, 9, 11, 8, 10, 19, 17, 18, 16, 1, 0, 3, 2] | 4 => [21, 1, 2, 22, 14, 9, 10, 13, 4, 19, 16, 7, 6, 17, 18, 5, 12, 11, 8, 15, 20, 3, 0, 23] | 5 => [4, 6, 5, 7, 14, 12, 15, 13, 21, 20, 23, 22, 1, 0, 3, 2, 9, 8, 11, 10, 19, 18, 17, 16] | 6 => [1, 3, 0, 2, 14, 15, 12, 13, 18, 19, 16, 17, 4, 5, 6, 7, 8, 9, 10, 11, 20, 21, 22, 23] | 7 => [14, 9, 10, 13, 21, 1, 2, 22, 4, 19, 16, 7, 6, 18, 17, 5, 20, 3, 0, 23, 12, 11, 8, 15] | 8 => [21, 23, 20, 22, 17, 19, 16, 18, 9, 11, 8, 10, 12, 14, 13, 15, 4, 6, 5, 7, 0, 2, 1, 3] | 9 => [14, 12, 15, 13, 4, 6, 5, 7, 21, 20, 23, 22, 1, 3, 0, 2, 19, 18, 17, 16, 9, 8, 11, 10] | 10 => [22, 1, 2, 21, 5, 18, 17, 6, 15, 8, 11, 12, 13, 10, 9, 14, 7, 16, 19, 4, 23, 0, 3, 20] | 11 => [21, 20, 23, 22, 12, 14, 13, 15, 6, 4, 7, 5, 17, 19, 16, 18, 11, 9, 10, 8, 2, 0, 3, 1] | 12 => [20, 22, 21, 23, 16, 18, 17, 19, 10, 8, 11, 9, 12, 14, 13, 15, 6, 4, 7, 5, 2, 0, 3, 1] | 13 => [21, 23, 20, 22, 9, 11, 8, 10, 19, 17, 18, 16, 4, 6, 5, 7, 14, 12, 15, 13, 1, 0, 3, 2] | 14 => [14, 15, 12, 13, 1, 3, 0, 2, 18, 19, 16, 17, 4, 6, 5, 7, 20, 21, 22, 23, 8, 9, 10, 11] | 15 => [14, 8, 11, 13, 18, 4, 7, 17, 1, 20, 23, 2, 3, 21, 22, 0, 19, 6, 5, 16, 15, 10, 9, 12] | _ => []
  | 7 => match i % 16 with
    | 0 => [21, 1, 2, 22, 19, 4, 7, 16, 9, 14, 13, 10, 11, 12, 15, 8, 17, 6, 5, 18, 23, 3, 0, 20] | 1 => [21, 20, 23, 22, 14, 12, 15, 13, 4, 6, 5, 7, 19, 17, 18, 16, 9, 11, 8, 10, 1, 3, 0, 2] | 2 => [21, 1, 2, 22, 14, 9, 10, 13, 19, 4, 7, 16, 6, 17, 18, 5, 11, 12, 15, 8, 3, 20, 23, 0] | 3 => [14, 12, 15, 13, 21, 20, 23, 22, 4, 6, 5, 7, 19, 18, 17, 16, 1, 3, 0, 2, 9, 11, 8, 10] | 4 => [22, 20, 23, 21, 16, 18, 17, 19, 10, 8, 11, 9, 13, 15, 12, 14, 7, 5, 6, 4, 2, 0, 3, 1] | 5 => [21, 2, 1, 22, 12, 11, 8, 15, 6, 17, 18, 5, 4, 19, 16, 7, 14, 9, 10, 13, 20, 0, 3, 23] | 6 => [22, 23, 20, 21, 5, 7, 4, 6, 15, 13, 14, 12, 8, 10, 9, 11, 18, 16, 19, 17, 1, 0, 3, 2] | 7 => [21, 20, 23, 22, 6, 4, 7, 5, 12, 14, 13, 15, 11, 9, 10, 8, 17, 19, 16, 18, 2, 3, 0, 1] | 8 => [21, 23, 20, 22, 19, 17, 18, 16, 9, 11, 8, 10, 14, 12, 15, 13, 4, 6, 5, 7, 1, 3, 0, 2] | 9 => [14, 15, 12, 13, 18, 19, 16, 17, 1, 3, 0, 2, 20, 21, 22, 23, 4, 6, 5, 7, 8, 10, 9, 11] | 10 => [21, 1, 2, 22, 19, 4, 7, 16, 14, 9, 10, 13, 11, 12, 15, 8, 6, 17, 18, 5, 3, 23, 20, 0] | 11 => [21, 20, 23, 22, 14, 12, 15, 13, 6, 4, 7, 5, 19, 17, 18, 16, 11, 9, 10, 8, 3, 1, 2, 0] | 12 => [21, 3, 0, 22, 14, 11, 8, 13, 19, 6, 5, 16, 4, 17, 18, 7, 9, 12, 15, 10, 1, 20, 23, 2] | 13 => [6, 4, 7, 5, 21, 20, 23, 22, 12, 14, 13, 15, 11, 10, 9, 8, 2, 3, 0, 1, 17, 19, 16, 18] | 14 => [11, 9, 10, 8, 17, 19, 16, 18, 21, 23, 20, 22, 2, 3, 0, 1, 6, 7, 4, 5, 12, 13, 14, 15] | 15 => [23, 22, 21, 20, 5, 7, 4, 6, 15, 13, 14, 12, 9, 11, 8, 10, 19, 17, 18, 16, 1, 0, 3, 2] | _ => []
  | 8 => match i % 16 with
    | 0 => [18, 19, 16, 17, 1, 3, 0, 2, 15, 14, 13, 12, 8, 10, 9, 11, 22, 20, 23, 21, 5, 4, 7, 6] | 1 => [21, 20, 23, 22, 6, 4, 7, 5, 14, 12, 15, 13, 11, 9, 10, 8, 19, 17, 18, 16, 3, 2, 1, 0] | 2 => [14, 15, 12, 13, 18, 19, 16, 17, 3, 1, 2, 0, 20, 21, 22, 23, 6, 4, 7, 5, 10, 8, 11, 9] | 3 => [21, 3, 0, 22, 14, 11, 8, 13, 6, 19, 16, 5, 4, 17, 18, 7, 12, 9, 10, 15, 20, 1, 2, 23] | 4 => [11, 9, 10, 8, 21, 23, 20, 22, 17, 19, 16, 18, 6, 7, 4, 5, 2, 3, 0, 1, 12, 14, 13, 15] | 5 => [6, 4, 7, 5, 21, 20, 23, 22, 14, 12, 15, 13, 11, 10, 9, 8, 3, 2, 1, 0, 19, 17, 18, 16] | 6 => [11, 9, 10, 8, 17, 19, 16, 18, 23, 21, 22, 20, 2, 3, 0, 1, 7, 6, 5, 4, 13, 12, 15, 14] | 7 => [11, 12, 15, 8, 17, 6, 5, 18, 21, 2, 1, 22, 23, 3, 0, 20, 19, 7, 4, 16, 9, 13, 14, 10] | 8 => [18, 19, 16, 17, 14, 15, 12, 13, 3, 1, 2, 0, 20, 22, 21, 23, 10, 8, 11, 9, 6, 4, 7, 5] | 9 => [2, 22, 21, 1, 16, 7, 4, 19, 10, 13, 14, 9, 12, 11, 8, 15, 6, 17, 18, 5, 20, 0, 3, 23] | 10 => [23, 2, 1, 20, 17, 7, 4, 18, 11, 13, 14, 8, 9, 15, 12, 10, 19, 5, 6, 16, 21, 0, 3, 22] | 11 => [21, 23, 20, 22, 11, 9, 10, 8, 19, 17, 18, 16, 6, 4, 7, 5, 14, 12, 15, 13, 3, 2, 1, 0] | 12 => [14, 15, 12, 13, 3, 1, 2, 0, 18, 19, 16, 17, 6, 4, 7, 5, 20, 21, 22, 23, 10, 11, 8, 9] | 13 => [21, 3, 0, 22, 6, 19, 16, 5, 14, 11, 8, 13, 12, 9, 10, 15, 4, 17, 18, 7, 20, 2, 1, 23] | 14 => [21, 2, 1, 22, 6, 17, 18, 5, 11, 12, 15, 8, 14, 9, 10, 13, 19, 4, 7, 16, 3, 20, 23, 0] | 15 => [14, 15, 12, 13, 19, 18, 17, 16, 3, 1, 2, 0, 21, 20, 23, 22, 6, 4, 7, 5, 11, 9, 10, 8] | _ => []
  | 9 => match i % 16 with
    | 0 => [14, 10, 9, 13, 18, 6, 5, 17, 3, 20, 23, 0, 1, 21, 22, 2, 19, 4, 7, 16, 15, 8, 11, 12] | 1 => [11, 9, 10, 8, 23, 21, 22, 20, 17, 19, 16, 18, 7, 6, 5, 4, 2, 3, 0, 1, 13, 15, 12, 14] | 2 => [11, 9, 10, 8, 21, 23, 20, 22, 19, 17, 18, 16, 6, 7, 4, 5, 3, 2, 1, 0, 14, 12, 15, 13] | 3 => [11, 12, 15, 8, 17, 6, 5, 18, 2, 21, 22, 1, 23, 3, 0, 20, 7, 19, 16, 4, 13, 9, 10, 14] | 4 => [3, 1, 2, 0, 14, 15, 12, 13, 18, 19, 16, 17, 6, 7, 4, 5, 10, 11, 8, 9, 20, 21, 22, 23] | 5 => [6, 19, 16, 5, 21, 3, 0, 22, 14, 11, 8, 13, 12, 10, 9, 15, 20, 2, 1, 23, 4, 17, 18, 7] | 6 => [6, 17, 18, 5, 21, 2, 1, 22, 11, 12, 15, 8, 14, 10, 9, 13, 3, 20, 23, 0, 19, 4, 7, 16] | 7 => [19, 18, 17, 16, 14, 15, 12, 13, 3, 1, 2, 0, 21, 23, 20, 22, 11, 9, 10, 8, 6, 4, 7, 5] | 8 => [23, 2, 1, 20, 13, 11, 8, 14, 7, 17, 18, 4, 5, 19, 16, 6, 15, 9, 10, 12, 22, 0, 3, 21] | 9 => [2, 23, 20, 1, 17, 7, 4, 18, 11, 13, 14, 8, 12, 10, 9, 15, 6, 16, 19, 5, 21, 0, 3, 22] | 10 => [19, 6, 5, 16, 21, 3, 0, 22, 11, 14, 13, 8, 9, 15, 12, 10, 23, 1, 2, 20, 17, 4, 7, 18] | 11 => [21, 2, 1, 22, 11, 12, 15, 8, 6, 17, 18, 5, 19, 4, 7, 16, 14, 9, 10, 13, 3, 23, 20, 0] | 12 => [18, 19, 16, 17, 15, 14, 13, 12, 3, 1, 2, 0, 22, 20, 23, 21, 10, 8, 11, 9, 7, 5, 6, 4] | 13 => [14, 11, 8, 13, 19, 6, 5, 16, 3, 21, 22, 0, 1, 20, 23, 2, 18, 4, 7, 17, 15, 9, 10, 12] | 14 => [21, 3, 0, 22, 6, 19, 16, 5, 11, 14, 13, 8, 12, 9, 10, 15, 17, 4, 7, 18, 2, 20, 23, 1] | 15 => [11, 9, 10, 8, 19, 17, 18, 16, 21, 23, 20, 22, 3, 2, 1, 0, 6, 7, 4, 5, 14, 15, 12, 13] | _ => []
  | 10 => match i % 16 with
    | 0 => [11, 12, 15, 8, 2, 21, 22, 1, 17, 6, 5, 18, 7, 19, 16, 4, 23, 3, 0, 20, 13, 10, 9, 14] | 1 => [11, 9, 10, 8, 23, 21, 22, 20, 19, 17, 18, 16, 7, 6, 5, 4, 3, 2, 1, 0, 15, 13, 14, 12] | 2 => [3, 1, 2, 0, 14, 15, 12, 13, 19, 18, 17, 16, 6, 7, 4, 5, 11, 10, 9, 8, 21, 20, 23, 22] | 3 => [11, 14, 13, 8, 21, 3, 0, 22, 19, 6, 5, 16, 17, 7, 4, 18, 23, 2, 1, 20, 9, 12, 15, 10] | 4 => [6, 18, 17, 5, 14, 10, 9, 13, 3, 20, 23, 0, 21, 2, 1, 22, 11, 12, 15, 8, 19, 4, 7, 16] | 5 => [2, 23, 20, 1, 13, 11, 8, 14, 7, 17, 18, 4, 16, 6, 5, 19, 10, 12, 15, 9, 22, 0, 3, 21] | 6 => [6, 19, 16, 5, 21, 3, 0, 22, 11, 14, 13, 8, 12, 10, 9, 15, 2, 20, 23, 1, 17, 4, 7, 18] | 7 => [15, 10, 9, 12, 22, 3, 0, 21, 7, 18, 17, 4, 5, 19, 16, 6, 23, 1, 2, 20, 13, 8, 11, 14] | 8 => [6, 17, 18, 5, 11, 12, 15, 8, 21, 2, 1, 22, 3, 20, 23, 0, 14, 10, 9, 13, 19, 7, 4, 16] | 9 => [21, 3, 0, 22, 11, 14, 13, 8, 6, 19, 16, 5, 17, 4, 7, 18, 12, 9, 10, 15, 2, 23, 20, 1] | 10 => [19, 18, 17, 16, 15, 14, 13, 12, 3, 1, 2, 0, 23, 21, 22, 20, 11, 9, 10, 8, 7, 5, 6, 4] | 11 => [18, 7, 4, 17, 15, 10, 9, 12, 3, 22, 21, 0, 1, 20, 23, 2, 14, 8, 11, 13, 19, 5, 6, 16] | 12 => [11, 9, 10, 8, 19, 17, 18, 16, 23, 21, 22, 20, 3, 2, 1, 0, 7, 6, 5, 4, 15, 14, 13, 12] | 13 => [11, 12, 15, 8, 6, 17, 18, 5, 21, 2, 1, 22, 3, 23, 20, 0, 19, 7, 4, 16, 14, 10, 9, 13] | 14 => [11, 14, 13, 8, 19, 6, 5, 16, 21, 3, 0, 22, 23, 2, 1, 20, 17, 7, 4, 18, 9, 15, 12, 10] | 15 => [11, 12, 15, 8, 2, 21, 22, 1, 6, 17, 18, 5, 7, 19, 16, 4, 3, 23, 20, 0, 10, 13, 14, 9] | _ => []
  | 11 => match i % 16 with
    | 0 => [3, 20, 23, 0, 14, 10, 9, 13, 6, 18, 17, 5, 19, 7, 4, 16, 11, 15, 12, 8, 21, 1, 2, 22] | 1 => [3, 21, 22, 0, 14, 11, 8, 13, 19, 6, 5, 16, 18, 7, 4, 17, 15, 10, 9, 12, 1, 20, 23, 2] | 2 => [10, 14, 13, 9, 18, 6, 5, 17, 3, 20, 23, 0, 22, 2, 1, 21, 7, 16, 19, 4, 15, 8, 11, 12] | 3 => [15, 10, 9, 12, 18, 7, 4, 17, 3, 22, 21, 0, 1, 23, 20, 2, 19, 5, 6, 16, 14, 8, 11, 13] | 4 => [6, 19, 16, 5, 11, 14, 13, 8, 21, 3, 0, 22, 2, 20, 23, 1, 12, 10, 9, 15, 17, 7, 4, 18] | 5 => [11, 12, 15, 8, 6, 17, 18, 5, 2, 21, 22, 1, 3, 23, 20, 0, 7, 19, 16, 4, 10, 14, 13, 9] | 6 => [11, 14, 13, 8, 6, 19, 16, 5, 21, 3, 0, 22, 2, 23, 20, 1, 17, 7, 4, 18, 12, 10, 9, 15] | 7 => [11, 15, 12, 8, 19, 7, 4, 16, 23, 3, 0, 20, 21, 2, 1, 22, 17, 6, 5, 18, 9, 14, 13, 10] | 8 => [11, 14, 13, 8, 19, 6, 5, 16, 3, 21, 22, 0, 23, 2, 1, 20, 7, 17, 18, 4, 15, 9, 10, 12] | 9 => [10, 15, 12, 9, 18, 7, 4, 17, 3, 22, 21, 0, 20, 2, 1, 23, 6, 16, 19, 5, 14, 8, 11, 13] | 10 => [15, 11, 8, 12, 19, 7, 4, 16, 3, 23, 20, 0, 1, 22, 21, 2, 18, 5, 6, 17, 14, 9, 10, 13] | 11 => [11, 15, 12, 8, 23, 3, 0, 20, 7, 19, 16, 4, 17, 6, 5, 18, 2, 21, 22, 1, 13, 9, 10, 14] | 12 => [6, 19, 16, 5, 11, 14, 13, 8, 3, 21, 22, 0, 2, 20, 23, 1, 10, 12, 15, 9, 7, 17, 18, 4] | 13 => [11, 10, 9, 8, 6, 7, 4, 5, 2, 3, 0, 1, 21, 23, 20, 22, 17, 19, 16, 18, 12, 14, 13, 15] | 14 => [3, 20, 23, 0, 6, 18, 17, 5, 10, 14, 13, 9, 11, 15, 12, 8, 7, 19, 16, 4, 2, 21, 22, 1] | 15 => [3, 23, 20, 0, 19, 7, 4, 16, 15, 11, 8, 12, 14, 10, 9, 13, 18, 6, 5, 17, 1, 21, 22, 2] | _ => []
  | 12 => match i % 16 with
    | 0 => [11, 14, 13, 8, 6, 19, 16, 5, 3, 21, 22, 0, 2, 23, 20, 1, 7, 17, 18, 4, 10, 12, 15, 9] | 1 => [7, 18, 17, 4, 15, 10, 9, 12, 3, 22, 21, 0, 23, 2, 1, 20, 11, 13, 14, 8, 19, 5, 6, 16] | 2 => [11, 15, 12, 8, 19, 7, 4, 16, 3, 23, 20, 0, 21, 2, 1, 22, 6, 17, 18, 5, 14, 9, 10, 13] | 3 => [11, 10, 9, 8, 2, 3, 0, 1, 7, 6, 5, 4, 17, 19, 16, 18, 23, 21, 22, 20, 13, 12, 15, 14] | 4 => [11, 14, 13, 8, 3, 21, 22, 0, 19, 6, 5, 16, 7, 17, 18, 4, 23, 2, 1, 20, 15, 10, 9, 12] | 5 => [6, 19, 16, 5, 3, 21, 22, 0, 11, 14, 13, 8, 10, 12, 15, 9, 2, 20, 23, 1, 7, 18, 17, 4] | 6 => [6, 7, 4, 5, 11, 10, 9, 8, 3, 2, 1, 0, 21, 20, 23, 22, 14, 12, 15, 13, 19, 17, 18, 16] | 7 => [3, 21, 22, 0, 11, 14, 13, 8, 19, 6, 5, 16, 7, 18, 17, 4, 15, 10, 9, 12, 23, 2, 1, 20] | 8 => [3, 21, 22, 0, 6, 19, 16, 5, 11, 14, 13, 8, 10, 15, 12, 9, 7, 18, 17, 4, 2, 20, 23, 1] | 9 => [3, 22, 21, 0, 15, 10, 9, 12, 7, 18, 17, 4, 19, 6, 5, 16, 11, 14, 13, 8, 23, 1, 2, 20] | 10 => [3, 23, 20, 0, 19, 7, 4, 16, 11, 15, 12, 8, 14, 10, 9, 13, 6, 18, 17, 5, 21, 1, 2, 22] | 11 => [3, 2, 1, 0, 6, 7, 4, 5, 10, 11, 8, 9, 14, 15, 12, 13, 18, 19, 16, 17, 20, 21, 22, 23] | 12 => [7, 6, 5, 4, 2, 3, 0, 1, 11, 10, 9, 8, 13, 15, 12, 14, 23, 22, 21, 20, 17, 16, 19, 18] | 13 => [11, 14, 13, 8, 3, 21, 22, 0, 6, 19, 16, 5, 7, 17, 18, 4, 2, 23, 20, 1, 10, 15, 12, 9] | 14 => [6, 7, 4, 5, 3, 2, 1, 0, 11, 10, 9, 8, 14, 12, 15, 13, 21, 20, 23, 22, 19, 18, 17, 16] | 15 => [3, 21, 22, 0, 11, 14, 13, 8, 6, 19, 16, 5, 7, 18, 17, 4, 10, 15, 12, 9, 2, 23, 20, 1] | _ => []
  | 13 => match i % 16 with
    | 0 => [7, 19, 16, 4, 11, 15, 12, 8, 3, 23, 20, 0, 2, 22, 21, 1, 10, 13, 14, 9, 6, 17, 18, 5] | 1 => [11, 15, 12, 8, 3, 23, 20, 0, 7, 19, 16, 4, 6, 17, 18, 5, 2, 21, 22, 1, 10, 14, 13, 9] | 2 => [3, 2, 1, 0, 11, 10, 9, 8, 6, 7, 4, 5, 19, 18, 17, 16, 14, 15, 12, 13, 21, 23, 20, 22] | 3 => [3, 23, 20, 0, 11, 15, 12, 8, 7, 19, 16, 4, 6, 18, 17, 5, 10, 14, 13, 9, 2, 21, 22, 1] | _ => []
  | _ => []

/-- Fast table lookup for the `212` canonicalizing `W(F_4)` permutations (proved equal to `sseApplyWordNat`). -/
def scPermApplyFast (pid x : Nat) : Nat := sseListGetD x (sc_permListNat pid) x

/-- Typed `W(F_4)` generator word for compact permutation id `pid : Fin 212`. -/
def scPermWord (pid : Fin 212) : List (Fin 4) := sseNatWordToFin4 (sc_permWordNat pid.val)

set_option maxRecDepth 2000 in
set_option maxHeartbeats 1200000 in
private theorem sc_permFast_eq_word_check :
    sc_allPow2 (fun pid =>
      if pid < 212 then
        (List.finRange 24).all (fun a =>
          decide (scPermApplyFast pid a.val = sseApplyWordNat (sc_permWordNat pid) a.val))
      else true) 8 0 = true := by
  decide

private theorem sc_permWord_map_val (w : List Nat) (hLt : w.all (fun k => decide (k < 4)) = true) :
    (sseNatWordToFin4 w).map Fin.val = w := by
  induction w with
  | nil => rfl
  | cons k rest ih =>
    simp only [List.all, Bool.and_eq_true] at hLt
    have hk : k < 4 := of_decide_eq_true hLt.1
    simp only [sseNatWordToFin4, List.map, Nat.mod_eq_of_lt hk, ih hLt.2]

private theorem sc_permWords_valid :
    sc_allPow2 (fun pid => if pid < 212 then (sc_permWordNat pid).all (fun k => decide (k < 4)) else true) 8 0 = true := by
  decide

private theorem sc_permFast_eq_sseApplyWord (pid : Fin 212) (a : Fin 24) :
    scPermApplyFast pid.val a.val = (sseApplyWord (scPermWord pid) a).val := by
  have h1 := sc_allPow2_sound _ 8 0 sc_permFast_eq_word_check pid.val (Nat.zero_le _) (by have := pid.isLt; omega)
  rw [ite_eq_left pid.isLt] at h1
  have hAll : ∀ l : List (Fin 24), l.all (fun x => decide (scPermApplyFast pid.val x.val = sseApplyWordNat (sc_permWordNat pid.val) x.val)) = true →
      ∀ x ∈ l, scPermApplyFast pid.val x.val = sseApplyWordNat (sc_permWordNat pid.val) x.val := by
    intro l hl x hx
    exact of_decide_eq_true (List.all_eq_true.mp hl x hx)
  have hEqNat := hAll (List.finRange 24) h1 a (List.mem_finRange a)
  have hV := sc_allPow2_sound _ 8 0 sc_permWords_valid pid.val (Nat.zero_le _) (by have := pid.isLt; omega)
  rw [ite_eq_left pid.isLt] at hV
  have hMap := sc_permWord_map_val (sc_permWordNat pid.val) hV
  have hW := (thm_sse_wf4_automorphisms_and_216_cliques.1 (scPermWord pid) a a).2.2.2
  unfold scPermWord at hW ⊢
  rw [hMap] at hW
  exact hEqNat.trans hW.symm

-- [helper]
def sc_d3RepNat (i : Nat) : ScD3StateNat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => ([], []) | 1 => ([0], [(0, ([], []))]) | 2 => ([0], [(0, ([21], [(21, [])]))]) | 3 => ([0], [(0, ([3], [(3, [])]))]) | 4 => ([0, 4], [(0, ([4], [(4, [])])), (4, ([0], [(0, [])]))]) | 5 => ([0], [(0, ([11], [(11, [])]))]) | 6 => ([0], [(0, ([21], [(21, [1])]))]) | 7 => ([0], [(0, ([3], [(3, [21])]))]) | 8 => ([0, 4], [(0, ([4, 21], [(4, [21]), (21, [4])])), (4, ([0], [(0, [21])]))]) | 9 => ([0, 4], [(0, ([4], [(4, [6])])), (4, ([0], [(0, [6])]))]) | 10 => ([0], [(0, ([11], [(11, [12])]))]) | 11 => ([0], [(0, ([11], [(11, [14])]))]) | 12 => ([0], [(0, ([21], [(21, [0])]))]) | 13 => ([0], [(0, ([21], [(21, [3])]))]) | 14 => ([0], [(0, ([21], [(21, [22])]))]) | 15 => ([0], [(0, ([3], [(3, [0])]))]) | _ => ([], [])
  | 1 => match i % 16 with
    | 0 => ([0, 4], [(0, ([4], [(4, [7])])), (4, ([0], [(0, [7])]))]) | 1 => ([0], [(0, ([11], [(11, [8])]))]) | 2 => ([0], [(0, ([6, 21], [(6, [21]), (21, [6])]))]) | 3 => ([0], [(0, ([3, 11], [(3, [11]), (11, [3])]))]) | 4 => ([0, 4, 8], [(0, ([4, 8], [(4, [8]), (8, [4])])), (4, ([0, 8], [(0, [8]), (8, [0])])), (8, ([0, 4], [(0, [4]), (4, [0])]))]) | 5 => ([0], [(0, ([6, 11], [(6, [11]), (11, [6])]))]) | 6 => ([0, 4], [(0, ([4, 14], [(4, [14]), (14, [4])])), (4, ([0], [(0, [14])]))]) | 7 => ([0], [(0, ([21], [(21, [7])]))]) | 8 => ([0], [(0, ([21], [(21, [16])]))]) | 9 => ([0], [(0, ([3], [(3, [16])]))]) | 10 => ([0, 4], [(0, ([4], [(4, [11])])), (4, ([0], [(0, [11])]))]) | 11 => ([0], [(0, ([11], [(11, [16])]))]) | 12 => ([0], [(0, ([11], [(11, [1])]))]) | 13 => ([0], [(0, ([11], [(11, [0])]))]) | 14 => ([0], [(0, ([11], [(11, [18])]))]) | 15 => ([0, 4], [(0, ([4, 21], [(4, [21]), (21, [1, 4])])), (4, ([0], [(0, [21])]))]) | _ => ([], [])
  | 2 => match i % 16 with
    | 0 => ([0], [(0, ([6, 21], [(6, [21]), (21, [2, 6])]))]) | 1 => ([0], [(0, ([3, 11], [(3, [11, 21]), (11, [3])]))]) | 2 => ([0, 4], [(0, ([4, 21], [(4, [6, 21]), (21, [4])])), (4, ([0], [(0, [6, 21])]))]) | 3 => ([0], [(0, ([6, 21], [(6, [4, 21]), (21, [6])]))]) | 4 => ([0], [(0, ([3, 11], [(3, [11]), (11, [3, 14])]))]) | 5 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 22]), (8, [4])])), (4, ([0, 8], [(0, [8, 22]), (8, [0])])), (8, ([0, 4], [(0, [4]), (4, [0])]))]) | 6 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 16]), (8, [4])])), (4, ([0, 8, 16], [(0, [8, 16]), (8, [0, 16]), (16, [0, 8])])), (8, ([0, 4], [(0, [4]), (4, [0, 16])]))]) | 7 => ([0], [(0, ([6, 11], [(6, [11]), (11, [6, 14])]))]) | 8 => ([0], [(0, ([6, 11], [(6, [11]), (11, [6, 12])]))]) | 9 => ([0, 4], [(0, ([4, 14], [(4, [14, 18]), (14, [4])])), (4, ([0], [(0, [14, 18])]))]) | 10 => ([0, 4], [(0, ([4, 14], [(4, [14]), (14, [4, 12])])), (4, ([0], [(0, [14])]))]) | 11 => ([0, 4], [(0, ([4, 21], [(4, [17, 21]), (21, [4])])), (4, ([0, 17], [(0, [17, 21]), (17, [0])]))]) | 12 => ([0], [(0, ([6, 21], [(6, [19, 21]), (21, [6])]))]) | 13 => ([0, 4], [(0, ([4, 21], [(4, [21]), (21, [0, 4])])), (4, ([0], [(0, [21])]))]) | 14 => ([0], [(0, ([6, 21], [(6, [21]), (21, [3, 6])]))]) | 15 => ([0], [(0, ([21], [(21, [2, 7])]))]) | _ => ([], [])
  | 3 => match i % 16 with
    | 0 => ([0], [(0, ([21], [(21, [2, 16])]))]) | 1 => ([0], [(0, ([3], [(3, [4, 21])]))]) | 2 => ([0, 4], [(0, ([4], [(4, [3, 6])])), (4, ([0], [(0, [3, 6])]))]) | 3 => ([0], [(0, ([11], [(11, [0, 12])]))]) | 4 => ([0], [(0, ([11], [(11, [10, 22])]))]) | 5 => ([0, 4], [(0, ([4], [(4, [2, 11])])), (4, ([0], [(0, [2, 11])]))]) | 6 => ([0, 4], [(0, ([4, 21], [(4, [11, 21]), (21, [4])])), (4, ([0], [(0, [11, 21])]))]) | 7 => ([0], [(0, ([11], [(11, [10, 16])]))]) | 8 => ([0], [(0, ([11], [(11, [12, 16])]))]) | 9 => ([0, 4], [(0, ([4, 14, 21], [(4, [14, 21]), (14, [4, 21]), (21, [4, 14])])), (4, ([0], [(0, [14, 21])]))]) | 10 => ([0], [(0, ([11], [(11, [10, 18])]))]) | 11 => ([0, 4], [(0, ([4], [(4, [2, 6])])), (4, ([0], [(0, [2, 6])]))]) | 12 => ([0], [(0, ([11], [(11, [13, 22])]))]) | 13 => ([0], [(0, ([21], [(21, [0, 16])]))]) | 14 => ([0], [(0, ([21], [(21, [3, 7])]))]) | 15 => ([0], [(0, ([21], [(21, [7, 22])]))]) | _ => ([], [])
  | 4 => match i % 16 with
    | 0 => ([0], [(0, ([21], [(21, [5, 22])]))]) | 1 => ([0], [(0, ([3], [(3, [0, 16])]))]) | 2 => ([0, 4], [(0, ([4], [(4, [3, 11])])), (4, ([0], [(0, [3, 11])]))]) | 3 => ([0], [(0, ([11], [(11, [8, 16])]))]) | 4 => ([0, 4], [(0, ([4], [(4, [3, 7])])), (4, ([0], [(0, [3, 7])]))]) | 5 => ([0], [(0, ([11], [(11, [8, 22])]))]) | 6 => ([0], [(0, ([11], [(11, [0, 8])]))]) | 7 => ([0, 4], [(0, ([4, 14], [(4, [3, 14]), (14, [4])])), (4, ([0], [(0, [3, 14])]))]) | 8 => ([0], [(0, ([11], [(11, [8, 18])]))]) | 9 => ([0], [(0, ([6, 11, 21], [(6, [11, 21]), (11, [6, 21]), (21, [6, 11])]))]) | 10 => ([0], [(0, ([3, 6, 11], [(3, [6, 11]), (6, [3, 11]), (11, [3, 6])]))]) | 11 => ([0], [(0, ([21], [(21, [10, 18])]))]) | 12 => ([0], [(0, ([21], [(21, [8, 16])]))]) | 13 => ([0], [(0, ([3], [(3, [8, 16])]))]) | 14 => ([0], [(0, ([11], [(11, [0, 16])]))]) | 15 => ([0], [(0, ([11], [(11, [5, 22])]))]) | _ => ([], [])
  | 5 => match i % 16 with
    | 0 => ([0], [(0, ([11], [(11, [18, 22])]))]) | 1 => ([0], [(0, ([21], [(21, [10, 16])]))]) | 2 => ([0, 4], [(0, ([4, 21], [(4, [21]), (21, [4, 8])])), (4, ([0], [(0, [21])]))]) | 3 => ([0], [(0, ([6, 21], [(6, [21]), (21, [6, 10])]))]) | 4 => ([0], [(0, ([3, 11], [(3, [11, 17]), (11, [3])]))]) | 5 => ([0], [(0, ([6, 21], [(6, [9, 21]), (21, [6])]))]) | 6 => ([0], [(0, ([3, 11], [(3, [11]), (11, [3, 18])]))]) | 7 => ([0], [(0, ([6, 11], [(6, [11]), (11, [6, 20])]))]) | 8 => ([0, 4], [(0, ([4, 14], [(4, [14]), (14, [0, 4])])), (4, ([0], [(0, [14])]))]) | 9 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 16]), (8, [4])])), (4, ([0, 8, 16], [(0, [8, 16]), (8, [0, 16]), (16, [0, 5, 8])])), (8, ([0, 4], [(0, [4]), (4, [0, 16])]))]) | 10 => ([0, 4], [(0, ([4, 14, 21], [(4, [14, 21]), (14, [4, 21]), (21, [1, 4, 14])])), (4, ([0], [(0, [14, 21])]))]) | 11 => ([0, 4], [(0, ([4, 21], [(4, [6, 21]), (21, [4, 20])])), (4, ([0], [(0, [6, 21])]))]) | 12 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 16]), (8, [4])])), (4, ([0, 8, 16], [(0, [8, 16]), (8, [0, 13, 16]), (16, [0, 8])])), (8, ([0, 4], [(0, [4]), (4, [0, 13, 16])]))]) | 13 => ([0, 4], [(0, ([4, 14, 21], [(4, [14, 21]), (14, [4, 9, 21]), (21, [4, 14])])), (4, ([0], [(0, [14, 21])]))]) | 14 => ([0], [(0, ([6, 11, 21], [(6, [11, 21]), (11, [6, 12, 21]), (21, [6, 11])]))]) | 15 => ([0], [(0, ([3, 6, 11], [(3, [6, 11]), (6, [3, 11]), (11, [3, 6, 14])]))]) | _ => ([], [])
  | 6 => match i % 16 with
    | 0 => ([0], [(0, ([6, 11, 21], [(6, [11, 21]), (11, [6, 21]), (21, [2, 6, 11])]))]) | 1 => ([0], [(0, ([3, 6, 11], [(3, [6, 11, 21]), (6, [3, 11]), (11, [3, 6])]))]) | 2 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 16]), (8, [4, 12])])), (4, ([0, 8, 16], [(0, [8, 16]), (8, [0, 12, 16]), (16, [0, 8])])), (8, ([0, 4, 12], [(0, [4, 12]), (4, [0, 12, 16]), (12, [0, 4])]))]) | 3 => ([0, 4], [(0, ([4, 14, 21], [(4, [6, 14, 21]), (14, [4, 21]), (21, [4, 14])])), (4, ([0], [(0, [6, 14, 21])]))]) | 4 => ([0], [(0, ([6, 11, 21], [(6, [11, 21]), (11, [6, 14, 21]), (21, [6, 11])]))]) | 5 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 16]), (8, [4])])), (4, ([0, 8, 16], [(0, [8, 16]), (8, [0, 16]), (16, [0, 4, 8])])), (8, ([0, 4], [(0, [4]), (4, [0, 16])]))]) | 6 => ([0], [(0, ([6, 11, 21], [(6, [11, 21]), (11, [6, 21]), (21, [3, 6, 11])]))]) | 7 => ([0, 4], [(0, ([4, 14], [(4, [14, 18]), (14, [4, 8])])), (4, ([0], [(0, [14, 18])]))]) | 8 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 22]), (8, [4])])), (4, ([0, 8], [(0, [8, 22]), (8, [0, 13])])), (8, ([0, 4], [(0, [4]), (4, [0, 13])]))]) | 9 => ([0], [(0, ([6, 21], [(6, [4, 21]), (21, [6, 20])]))]) | 10 => ([0], [(0, ([3, 11], [(3, [11, 21]), (11, [3, 14])]))]) | 11 => ([0], [(0, ([6, 11], [(6, [7, 11]), (11, [6, 10])]))]) | 12 => ([0], [(0, ([6, 11], [(6, [11, 17]), (11, [6, 12])]))]) | 13 => ([0, 4], [(0, ([4, 21], [(4, [17, 21]), (21, [4])])), (4, ([0, 17], [(0, [17, 21]), (17, [0, 4])]))]) | 14 => ([0], [(0, ([6, 21], [(6, [19, 21]), (21, [3, 6])]))]) | 15 => ([0, 4], [(0, ([4, 21], [(4, [21]), (21, [1, 4, 8])])), (4, ([0], [(0, [21])]))]) | _ => ([], [])
  | 7 => match i % 16 with
    | 0 => ([0, 4], [(0, ([4, 14], [(4, [14]), (14, [0, 4, 12])])), (4, ([0], [(0, [14])]))]) | 1 => ([0], [(0, ([6, 21], [(6, [21]), (21, [6, 10, 20])]))]) | 2 => ([0], [(0, ([3, 11], [(3, [11, 17, 21]), (11, [3])]))]) | 3 => ([0, 4], [(0, ([4, 21], [(4, [6, 11, 21]), (21, [4])])), (4, ([0], [(0, [6, 11, 21])]))]) | 4 => ([0], [(0, ([6, 21], [(6, [4, 9, 21]), (21, [6])]))]) | 5 => ([0], [(0, ([3, 11], [(3, [11]), (11, [3, 10, 18])]))]) | 6 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 18, 22]), (8, [4])])), (4, ([0, 8], [(0, [8, 18, 22]), (8, [0])])), (8, ([0, 4], [(0, [4]), (4, [0])]))]) | 7 => ([0], [(0, ([6, 11], [(6, [11]), (11, [6, 10, 20])]))]) | 8 => ([0], [(0, ([6, 11], [(6, [11]), (11, [6, 12, 20])]))]) | 9 => ([0, 4], [(0, ([4, 14], [(4, [3, 14, 18]), (14, [4])])), (4, ([0], [(0, [3, 14, 18])]))]) | 10 => ([0, 4], [(0, ([4, 21], [(4, [11, 17, 21]), (21, [4])])), (4, ([0, 17], [(0, [11, 17, 21]), (17, [0])]))]) | 11 => ([0], [(0, ([6, 21], [(6, [9, 19, 21]), (21, [6])]))]) | 12 => ([0, 4], [(0, ([4, 21], [(4, [21]), (21, [0, 4, 8])])), (4, ([0], [(0, [21])]))]) | 13 => ([0], [(0, ([6, 21], [(6, [21]), (21, [3, 6, 10])]))]) | 14 => ([0], [(0, ([21], [(21, [7, 15, 23])]))]) | 15 => ([0], [(0, ([21], [(21, [2, 13, 16])]))]) | _ => ([], [])
  | 8 => match i % 16 with
    | 0 => ([0], [(0, ([3], [(3, [4, 9, 21])]))]) | 1 => ([0, 4], [(0, ([4], [(4, [3, 6, 11])])), (4, ([0], [(0, [3, 6, 11])]))]) | 2 => ([0], [(0, ([11], [(11, [0, 12, 16])]))]) | 3 => ([0], [(0, ([11], [(11, [5, 15, 22])]))]) | 4 => ([0, 4], [(0, ([4], [(4, [2, 6, 11])])), (4, ([0], [(0, [2, 6, 11])]))]) | 5 => ([0], [(0, ([11], [(11, [5, 13, 22])]))]) | 6 => ([0], [(0, ([11], [(11, [10, 18, 22])]))]) | 7 => ([0], [(0, ([21], [(21, [2, 10, 16])]))]) | 8 => ([0], [(0, ([21], [(21, [0, 8, 16])]))]) | 9 => ([0], [(0, ([21], [(21, [3, 10, 18])]))]) | 10 => ([0], [(0, ([21], [(21, [7, 10, 22])]))]) | 11 => ([0], [(0, ([21], [(21, [5, 8, 22])]))]) | 12 => ([0], [(0, ([3], [(3, [0, 8, 16])]))]) | 13 => ([0, 4], [(0, ([4], [(4, [3, 7, 11])])), (4, ([0], [(0, [3, 7, 11])]))]) | 14 => ([0], [(0, ([11], [(11, [0, 8, 16])]))]) | 15 => ([0], [(0, ([11], [(11, [5, 8, 22])]))]) | _ => ([], [])
  | 9 => match i % 16 with
    | 0 => ([0], [(0, ([11], [(11, [8, 18, 22])]))]) | 1 => ([0], [(0, ([21], [(21, [7, 13, 22])]))]) | 2 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 16]), (8, [4])])), (4, ([0, 8, 16], [(0, [8, 16]), (8, [0, 13, 16]), (16, [0, 5, 8])])), (8, ([0, 4], [(0, [4]), (4, [0, 13, 16])]))]) | 3 => ([0, 4], [(0, ([4, 14, 21], [(4, [6, 14, 21]), (14, [4, 12, 21]), (21, [4, 14])])), (4, ([0], [(0, [6, 14, 21])]))]) | 4 => ([0, 4], [(0, ([4, 14, 21], [(4, [6, 14, 21]), (14, [4, 21]), (21, [4, 14, 20])])), (4, ([0], [(0, [6, 14, 21])]))]) | 5 => ([0, 4, 8], [(0, ([4, 8], [(4, [5, 8, 22]), (8, [4])])), (4, ([0, 5, 8], [(0, [5, 8, 22]), (5, [0, 8]), (8, [0, 5, 13])])), (8, ([0, 4], [(0, [4]), (4, [0, 5, 13])]))]) | 6 => ([0], [(0, ([6, 11, 21], [(6, [11, 17, 21]), (11, [6, 12, 21]), (21, [6, 11])]))]) | 7 => ([0], [(0, ([3, 6, 11], [(3, [6, 11]), (6, [3, 7, 11]), (11, [3, 6, 10])]))]) | 8 => ([0], [(0, ([6, 11, 21], [(6, [11, 21]), (11, [6, 12, 21]), (21, [2, 6, 11])]))]) | 9 => ([0], [(0, ([3, 6, 11], [(3, [6, 11, 21]), (6, [3, 11]), (11, [3, 6, 14])]))]) | 10 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 16]), (8, [4, 12])])), (4, ([0, 8, 16], [(0, [8, 16]), (8, [0, 12, 16]), (16, [0, 8])])), (8, ([0, 4, 12], [(0, [4, 12]), (4, [0, 12, 16]), (12, [0, 4, 8])]))]) | 11 => ([0, 4], [(0, ([4, 14, 21], [(4, [14, 21]), (14, [4, 9, 21]), (21, [1, 4, 14])])), (4, ([0], [(0, [14, 21])]))]) | 12 => ([0], [(0, ([6, 11, 21], [(6, [11, 21]), (11, [6, 14, 21]), (21, [3, 6, 11])]))]) | 13 => ([0, 4, 8], [(0, ([1, 4, 8], [(1, [4, 8]), (4, [1, 5, 8]), (8, [1, 4, 9])])), (4, ([0, 5, 8], [(0, [1, 5, 8]), (5, [0, 8]), (8, [0, 5, 9])])), (8, ([0, 4, 9], [(0, [1, 4, 9]), (4, [0, 5, 9]), (9, [0, 4])]))]) | 14 => ([0], [(0, ([6, 11, 21], [(6, [11, 19, 21]), (11, [6, 14, 21]), (21, [6, 11])]))]) | 15 => ([0, 4], [(0, ([4, 21], [(4, [17, 21]), (21, [0, 4])])), (4, ([0, 17], [(0, [17, 21]), (17, [0, 4])]))]) | _ => ([], [])
  | 10 => match i % 16 with
    | 0 => ([0, 4, 8], [(0, ([4, 8], [(4, [5, 8, 22]), (8, [4])])), (4, ([0, 5, 8], [(0, [5, 8, 22]), (5, [0, 8, 16]), (8, [0, 5, 13])])), (8, ([0, 4], [(0, [4]), (4, [0, 5, 13])]))]) | 1 => ([0, 4], [(0, ([4, 14, 21], [(4, [6, 14, 21]), (14, [4, 12, 21]), (21, [4, 14, 20])])), (4, ([0], [(0, [6, 14, 21])]))]) | 2 => ([0, 4, 8], [(0, ([4, 8], [(4, [8, 16]), (8, [4, 12])])), (4, ([0, 8, 16], [(0, [8, 16]), (8, [0, 12, 16]), (16, [0, 4, 8])])), (8, ([0, 4, 12], [(0, [4, 12]), (4, [0, 12, 16]), (12, [0, 4, 8])]))]) | 3 => ([0, 4, 8], [(0, ([1, 4, 8], [(1, [4, 8]), (4, [1, 5, 8]), (8, [1, 4, 9])])), (4, ([0, 5, 8], [(0, [1, 5, 8]), (5, [0, 8]), (8, [0, 5, 9])])), (8, ([0, 4, 9], [(0, [1, 4, 9]), (4, [0, 5, 9]), (9, [0, 4, 8])]))]) | 4 => ([0], [(0, ([6, 11, 21], [(6, [11, 19, 21]), (11, [6, 14, 21]), (21, [3, 6, 11])]))]) | 5 => ([0], [(0, ([3, 6, 11], [(3, [6, 11, 21]), (6, [3, 11, 19]), (11, [3, 6, 14])]))]) | 6 => ([0], [(0, ([6, 11, 21], [(6, [11, 17, 21]), (11, [6, 12, 21]), (21, [2, 6, 11])]))]) | 7 => ([0, 4, 8], [(0, ([1, 4, 8], [(1, [4, 8]), (4, [1, 5, 8]), (8, [1, 4, 9])])), (4, ([0, 5, 8], [(0, [1, 5, 8]), (5, [0, 4, 8]), (8, [0, 5, 9])])), (8, ([0, 4, 9], [(0, [1, 4, 9]), (4, [0, 5, 9]), (9, [0, 4, 8])]))]) | 8 => ([0, 4, 8], [(0, ([1, 4, 8], [(1, [0, 4, 8]), (4, [1, 5, 8]), (8, [1, 4, 9])])), (4, ([0, 5, 8], [(0, [1, 5, 8]), (5, [0, 4, 8]), (8, [0, 5, 9])])), (8, ([0, 4, 9], [(0, [1, 4, 9]), (4, [0, 5, 9]), (9, [0, 4, 8])]))]) | _ => ([], [])
  | _ => ([], [])

/-- Exact `169` canonical Depth-3 suffix state representatives `St_3(w)` mod `W(F_4)`. -/
def scD3Rep (u : Fin 169) : ScD3StateNat := sc_d3RepNat u.val

-- [helper]
def sc_d3TransList (i : Nat) : List (Nat × Nat × Nat) :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [(0, 1, 0), (1, 1, 39), (2, 1, 102), (3, 1, 148), (4, 1, 1), (5, 1, 28), (6, 1, 110), (7, 1, 140), (8, 1, 6), (9, 1, 18), (10, 1, 121), (11, 1, 130), (12, 1, 36), (13, 1, 66), (14, 1, 71), (15, 1, 111), (16, 1, 45), (17, 1, 60), (18, 1, 81), (19, 1, 95), (20, 1, 54), (21, 1, 65), (22, 1, 77), (23, 1, 90)] | 1 => [(1, 2, 63), (2, 2, 124), (3, 3, 148), (4, 4, 0), (5, 4, 15), (6, 5, 163), (7, 5, 196), (8, 4, 2), (9, 4, 8), (10, 5, 174), (11, 5, 184), (12, 4, 22), (13, 4, 57), (14, 5, 126), (15, 5, 159), (16, 4, 31), (17, 4, 47), (18, 5, 132), (19, 5, 146), (20, 2, 72), (21, 2, 86), (22, 2, 100), (23, 2, 114)] | 2 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 3 => [(1, 14, 63), (2, 14, 124), (3, 15, 148), (4, 16, 1), (5, 16, 28), (6, 17, 163), (7, 17, 196), (8, 16, 6), (9, 16, 18), (10, 17, 174), (11, 17, 184), (12, 16, 36), (13, 16, 66), (14, 17, 126), (15, 17, 159), (16, 16, 45), (17, 16, 60), (18, 17, 132), (19, 17, 146), (20, 14, 72), (21, 14, 86), (22, 14, 100), (23, 14, 114)] | 4 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 20, 10), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 5 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 6 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 31, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 31, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 7 => [(1, 14, 63), (2, 14, 124), (3, 15, 148), (4, 16, 1), (5, 16, 28), (6, 17, 163), (7, 17, 196), (8, 16, 6), (9, 16, 18), (10, 17, 174), (11, 17, 184), (12, 16, 36), (13, 16, 66), (14, 17, 126), (15, 17, 159), (16, 16, 45), (17, 16, 60), (18, 17, 132), (19, 17, 146), (20, 14, 72), (21, 14, 86), (22, 14, 100), (23, 14, 114)] | 8 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 38, 5), (10, 39, 189), (11, 40, 192), (12, 38, 13), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 43, 68), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | 9 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 37, 13), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 10 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 42, 59), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 11 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 12 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 45, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 45, 19), (10, 11, 183), (11, 10, 192), (12, 45, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 45, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 13 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 14 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 15 => [(1, 14, 63), (2, 14, 124), (3, 15, 148), (4, 16, 1), (5, 16, 28), (6, 17, 163), (7, 17, 196), (8, 16, 6), (9, 16, 18), (10, 17, 174), (11, 17, 184), (12, 16, 36), (13, 16, 66), (14, 17, 126), (15, 17, 159), (16, 16, 45), (17, 16, 60), (18, 17, 132), (19, 17, 146), (20, 14, 72), (21, 14, 86), (22, 14, 100), (23, 14, 114)] | _ => []
  | 1 => match i % 16 with
    | 0 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 20, 10), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 1 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 2 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 57, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 3 => [(1, 63, 69), (2, 64, 131), (3, 65, 162), (4, 66, 0), (5, 66, 15), (6, 67, 163), (7, 67, 196), (8, 68, 2), (9, 50, 8), (10, 69, 174), (11, 70, 184), (12, 50, 22), (13, 50, 57), (14, 69, 126), (15, 69, 159), (16, 66, 31), (17, 71, 47), (18, 72, 132), (19, 67, 146), (20, 63, 82), (21, 64, 107), (22, 63, 100), (23, 64, 123)] | 4 => [(1, 38, 40), (2, 73, 158), (3, 74, 200), (5, 38, 29), (6, 73, 166), (7, 74, 197), (9, 38, 20), (10, 73, 180), (11, 74, 188), (12, 38, 35), (13, 57, 89), (14, 57, 93), (15, 73, 168), (16, 38, 44), (17, 57, 78), (18, 57, 103), (19, 73, 150), (20, 38, 53), (21, 57, 86), (22, 57, 100), (23, 73, 142)] | 5 => [(1, 75, 63), (2, 76, 124), (3, 77, 177), (4, 53, 1), (5, 66, 28), (6, 78, 163), (7, 79, 205), (8, 66, 14), (9, 53, 32), (10, 79, 174), (11, 78, 192), (12, 41, 48), (13, 53, 66), (14, 79, 135), (15, 80, 159), (16, 53, 58), (17, 41, 61), (18, 80, 145), (19, 79, 175), (20, 81, 72), (21, 76, 109), (22, 75, 120), (23, 81, 114)] | 6 => [(1, 82, 63), (2, 83, 141), (3, 84, 199), (5, 54, 56), (6, 85, 149), (7, 86, 196), (8, 37, 6), (9, 37, 18), (10, 87, 182), (11, 87, 192), (12, 37, 36), (13, 71, 66), (14, 88, 71), (15, 87, 173), (16, 54, 67), (17, 54, 78), (18, 85, 125), (19, 85, 133), (20, 82, 72), (21, 82, 86), (22, 83, 119), (23, 83, 129)] | 7 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 8 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 82, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 9 => [(1, 14, 63), (2, 14, 124), (3, 15, 148), (4, 16, 1), (5, 16, 28), (6, 17, 163), (7, 17, 196), (8, 16, 6), (9, 16, 18), (10, 17, 174), (11, 17, 184), (12, 16, 36), (13, 16, 66), (14, 17, 126), (15, 17, 159), (16, 16, 45), (17, 16, 60), (18, 17, 132), (19, 17, 146), (20, 14, 72), (21, 14, 86), (22, 14, 100), (23, 14, 114)] | 10 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 20, 10), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 11 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 12 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 13 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 88, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 14 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 15 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 89, 5), (10, 39, 189), (11, 40, 192), (12, 38, 13), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 43, 68), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | _ => []
  | 2 => match i % 16 with
    | 0 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 90, 49), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 91, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 1 => [(1, 63, 69), (2, 64, 131), (3, 65, 162), (4, 66, 0), (5, 66, 15), (6, 67, 163), (7, 67, 196), (8, 68, 2), (9, 50, 8), (10, 69, 174), (11, 70, 184), (12, 50, 22), (13, 50, 57), (14, 69, 126), (15, 69, 159), (16, 66, 31), (17, 71, 47), (18, 72, 132), (19, 67, 146), (20, 63, 82), (21, 64, 107), (22, 63, 100), (23, 64, 123)] | 2 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 38, 5), (10, 39, 189), (11, 40, 192), (12, 92, 36), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 43, 68), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | 3 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 93, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 4 => [(1, 63, 69), (2, 64, 131), (3, 65, 162), (4, 66, 0), (5, 66, 15), (6, 67, 163), (7, 67, 196), (8, 68, 2), (9, 50, 8), (10, 69, 174), (11, 70, 184), (12, 50, 22), (13, 50, 57), (14, 69, 126), (15, 69, 159), (16, 66, 31), (17, 71, 47), (18, 72, 132), (19, 67, 146), (20, 63, 82), (21, 64, 107), (22, 63, 100), (23, 64, 123)] | 5 => [(1, 38, 40), (2, 73, 158), (3, 74, 200), (5, 38, 29), (6, 73, 166), (7, 74, 197), (9, 38, 20), (10, 73, 180), (11, 74, 188), (12, 38, 35), (13, 57, 89), (14, 57, 93), (15, 73, 168), (16, 38, 44), (17, 57, 78), (18, 57, 103), (19, 73, 150), (20, 38, 53), (21, 57, 86), (22, 57, 100), (23, 73, 142)] | 6 => [(1, 92, 50), (2, 94, 169), (3, 95, 210), (5, 89, 29), (6, 96, 166), (7, 97, 206), (9, 92, 20), (10, 94, 180), (11, 95, 198), (12, 98, 21), (13, 93, 101), (14, 99, 93), (15, 100, 168), (16, 101, 44), (17, 90, 91), (18, 90, 115), (19, 102, 150), (20, 98, 51), (21, 99, 86), (22, 93, 113), (23, 100, 155)] | 7 => [(1, 75, 63), (2, 76, 124), (3, 77, 177), (4, 53, 1), (5, 66, 28), (6, 78, 163), (7, 79, 205), (8, 66, 14), (9, 53, 32), (10, 79, 174), (11, 78, 192), (12, 41, 48), (13, 53, 66), (14, 79, 135), (15, 80, 159), (16, 53, 58), (17, 41, 61), (18, 80, 145), (19, 79, 175), (20, 81, 72), (21, 76, 109), (22, 75, 120), (23, 81, 114)] | 8 => [(1, 75, 63), (2, 76, 124), (3, 77, 177), (4, 53, 1), (5, 66, 28), (6, 78, 163), (7, 79, 205), (8, 66, 14), (9, 53, 32), (10, 79, 174), (11, 78, 192), (12, 41, 48), (13, 53, 66), (14, 79, 135), (15, 80, 159), (16, 53, 58), (17, 103, 61), (18, 80, 145), (19, 79, 175), (20, 81, 72), (21, 76, 109), (22, 75, 120), (23, 81, 114)] | 9 => [(1, 82, 63), (2, 83, 141), (3, 84, 199), (5, 54, 56), (6, 85, 149), (7, 86, 196), (8, 104, 1), (9, 37, 18), (10, 87, 182), (11, 87, 192), (12, 37, 36), (13, 71, 66), (14, 88, 71), (15, 87, 173), (16, 54, 67), (17, 54, 78), (18, 85, 125), (19, 85, 133), (20, 82, 72), (21, 82, 86), (22, 83, 119), (23, 83, 129)] | 10 => [(1, 82, 63), (2, 83, 141), (3, 84, 199), (5, 54, 56), (6, 85, 149), (7, 86, 196), (8, 37, 6), (9, 37, 18), (10, 87, 182), (11, 87, 192), (12, 37, 36), (13, 71, 66), (14, 88, 71), (15, 87, 173), (16, 54, 67), (17, 54, 78), (18, 85, 125), (19, 85, 133), (20, 82, 72), (21, 82, 86), (22, 83, 119), (23, 83, 129)] | 11 => [(1, 91, 63), (2, 105, 158), (3, 106, 211), (5, 91, 56), (6, 105, 166), (7, 106, 209), (8, 104, 2), (9, 98, 18), (10, 107, 180), (11, 108, 188), (12, 98, 36), (13, 103, 89), (14, 103, 93), (15, 107, 168), (16, 91, 67), (17, 109, 68), (18, 110, 125), (19, 105, 150), (20, 91, 72), (21, 109, 75), (22, 110, 119), (23, 105, 142)] | 12 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 57, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 13 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 101, 5), (10, 39, 189), (11, 40, 192), (12, 101, 13), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 109, 78), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | 14 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 57, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 15 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 31, 49), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 31, 79), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | _ => []
  | 3 => match i % 16 with
    | 0 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 111, 49), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 31, 79), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 1 => [(1, 14, 63), (2, 14, 124), (3, 15, 148), (4, 16, 1), (5, 16, 28), (6, 17, 163), (7, 17, 196), (8, 16, 6), (9, 16, 18), (10, 17, 174), (11, 17, 184), (12, 16, 36), (13, 16, 66), (14, 17, 126), (15, 17, 159), (16, 16, 45), (17, 16, 60), (18, 17, 132), (19, 17, 146), (20, 14, 72), (21, 14, 86), (22, 14, 100), (23, 14, 114)] | 2 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 37, 13), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 3 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 112, 59), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 4 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 5 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 37, 10), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 6 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 38, 5), (10, 39, 189), (11, 40, 192), (12, 38, 13), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 43, 68), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | 7 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 8 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 42, 59), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 9 => [(1, 111, 70), (2, 113, 158), (3, 114, 211), (5, 115, 56), (6, 116, 166), (7, 117, 196), (8, 118, 2), (9, 92, 5), (10, 119, 182), (11, 120, 192), (12, 92, 13), (13, 121, 89), (14, 112, 71), (15, 119, 173), (16, 115, 67), (17, 122, 68), (18, 123, 125), (19, 116, 150), (20, 111, 84), (21, 124, 86), (22, 125, 119), (23, 113, 142)] | 10 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 11 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 118, 10), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 12 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 42, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 13 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 45, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 45, 19), (10, 11, 183), (11, 10, 192), (12, 124, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 45, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 14 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 15 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | _ => []
  | 4 => match i % 16 with
    | 0 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 82, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 1 => [(1, 14, 63), (2, 14, 124), (3, 15, 148), (4, 16, 1), (5, 16, 28), (6, 17, 163), (7, 17, 196), (8, 16, 6), (9, 16, 18), (10, 17, 174), (11, 17, 184), (12, 16, 36), (13, 16, 66), (14, 17, 126), (15, 17, 159), (16, 16, 45), (17, 16, 60), (18, 17, 132), (19, 17, 146), (20, 14, 72), (21, 14, 86), (22, 14, 100), (23, 14, 114)] | 2 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 20, 10), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 3 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 4 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 20, 10), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 5 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 6 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 88, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 7 => [(1, 82, 63), (2, 83, 141), (3, 84, 199), (5, 54, 56), (6, 85, 149), (7, 86, 196), (8, 37, 6), (9, 37, 18), (10, 87, 182), (11, 87, 192), (12, 37, 36), (13, 71, 66), (14, 88, 71), (15, 87, 173), (16, 54, 67), (17, 54, 78), (18, 85, 125), (19, 85, 133), (20, 82, 72), (21, 82, 86), (22, 83, 119), (23, 83, 129)] | 8 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 9 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 99, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 99, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 10 => [(1, 138, 80), (2, 139, 131), (3, 140, 177), (4, 129, 0), (5, 141, 15), (6, 142, 163), (7, 143, 205), (8, 141, 7), (9, 129, 19), (10, 143, 174), (11, 142, 192), (12, 121, 48), (13, 129, 57), (14, 143, 135), (15, 144, 159), (16, 129, 44), (17, 121, 61), (18, 144, 145), (19, 143, 175), (20, 145, 82), (21, 139, 117), (22, 138, 100), (23, 145, 122)] | 11 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 12 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 82, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 82, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 13 => [(1, 14, 63), (2, 14, 124), (3, 15, 148), (4, 16, 1), (5, 16, 28), (6, 17, 163), (7, 17, 196), (8, 16, 6), (9, 16, 18), (10, 17, 174), (11, 17, 184), (12, 16, 36), (13, 16, 66), (14, 17, 126), (15, 17, 159), (16, 16, 45), (17, 16, 60), (18, 17, 132), (19, 17, 146), (20, 14, 72), (21, 14, 86), (22, 14, 100), (23, 14, 114)] | 14 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 88, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 15 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | _ => []
  | 5 => match i % 16 with
    | 0 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 1 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 82, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 2 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 38, 5), (10, 39, 189), (11, 40, 192), (12, 38, 13), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 43, 68), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | 3 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 57, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 4 => [(1, 63, 69), (2, 64, 131), (3, 65, 162), (4, 66, 0), (5, 66, 15), (6, 67, 163), (7, 67, 196), (8, 68, 2), (9, 50, 8), (10, 69, 174), (11, 70, 184), (12, 50, 22), (13, 50, 57), (14, 69, 126), (15, 69, 159), (16, 66, 31), (17, 71, 47), (18, 72, 132), (19, 67, 146), (20, 63, 82), (21, 64, 107), (22, 63, 100), (23, 64, 123)] | 5 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 57, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 6 => [(1, 63, 69), (2, 64, 131), (3, 65, 162), (4, 66, 0), (5, 66, 15), (6, 67, 163), (7, 67, 196), (8, 68, 2), (9, 50, 8), (10, 69, 174), (11, 70, 184), (12, 50, 22), (13, 50, 57), (14, 69, 126), (15, 69, 159), (16, 66, 31), (17, 71, 47), (18, 72, 132), (19, 67, 146), (20, 63, 82), (21, 64, 107), (22, 63, 100), (23, 64, 123)] | 7 => [(1, 75, 63), (2, 76, 124), (3, 77, 177), (4, 53, 1), (5, 66, 28), (6, 78, 163), (7, 79, 205), (8, 66, 14), (9, 53, 32), (10, 79, 174), (11, 78, 192), (12, 41, 48), (13, 53, 66), (14, 79, 135), (15, 80, 159), (16, 53, 58), (17, 41, 61), (18, 80, 145), (19, 79, 175), (20, 81, 72), (21, 76, 109), (22, 75, 120), (23, 81, 114)] | 8 => [(1, 82, 63), (2, 83, 141), (3, 84, 199), (5, 54, 56), (6, 85, 149), (7, 86, 196), (8, 37, 6), (9, 37, 18), (10, 87, 182), (11, 87, 192), (12, 37, 36), (13, 71, 66), (14, 88, 71), (15, 87, 173), (16, 54, 67), (17, 54, 78), (18, 85, 125), (19, 85, 133), (20, 82, 72), (21, 82, 86), (22, 83, 119), (23, 83, 129)] | 9 => [(1, 92, 50), (2, 94, 169), (3, 95, 210), (5, 89, 29), (6, 96, 166), (7, 97, 206), (9, 92, 20), (10, 94, 180), (11, 95, 198), (12, 98, 21), (13, 93, 101), (14, 99, 93), (15, 100, 168), (16, 101, 44), (17, 90, 91), (18, 90, 115), (19, 102, 150), (20, 98, 51), (21, 99, 86), (22, 93, 113), (23, 100, 155)] | 10 => [(1, 111, 70), (2, 113, 158), (3, 114, 211), (5, 115, 56), (6, 116, 166), (7, 117, 196), (8, 118, 2), (9, 146, 5), (10, 119, 182), (11, 120, 192), (12, 92, 13), (13, 121, 89), (14, 112, 71), (15, 119, 173), (16, 115, 67), (17, 122, 68), (18, 123, 125), (19, 116, 150), (20, 111, 84), (21, 124, 86), (22, 125, 119), (23, 113, 142)] | 11 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 38, 5), (10, 39, 189), (11, 40, 192), (12, 146, 36), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 43, 68), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | 12 => [(1, 92, 50), (2, 94, 169), (3, 95, 210), (5, 89, 29), (6, 96, 166), (7, 97, 206), (9, 92, 20), (10, 94, 180), (11, 95, 198), (12, 98, 21), (13, 93, 101), (14, 99, 93), (15, 100, 168), (16, 101, 44), (17, 90, 91), (18, 90, 115), (19, 102, 150), (20, 98, 51), (21, 99, 86), (22, 93, 113), (23, 100, 155)] | 13 => [(1, 111, 70), (2, 113, 158), (3, 114, 211), (5, 115, 56), (6, 116, 166), (7, 117, 196), (8, 118, 2), (9, 92, 5), (10, 119, 182), (11, 120, 192), (12, 92, 13), (13, 121, 89), (14, 112, 71), (15, 119, 173), (16, 115, 67), (17, 122, 68), (18, 123, 125), (19, 116, 150), (20, 111, 84), (21, 124, 86), (22, 125, 119), (23, 113, 142)] | 14 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 99, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 147, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 15 => [(1, 138, 80), (2, 139, 131), (3, 140, 177), (4, 129, 0), (5, 141, 15), (6, 142, 163), (7, 143, 205), (8, 141, 7), (9, 129, 19), (10, 143, 174), (11, 142, 192), (12, 121, 48), (13, 129, 57), (14, 143, 135), (15, 144, 159), (16, 129, 44), (17, 121, 61), (18, 144, 145), (19, 143, 175), (20, 145, 82), (21, 139, 117), (22, 138, 100), (23, 145, 122)] | _ => []
  | 6 => match i % 16 with
    | 0 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 148, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 148, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 1 => [(1, 138, 80), (2, 139, 131), (3, 140, 177), (4, 129, 0), (5, 141, 15), (6, 142, 163), (7, 143, 205), (8, 141, 7), (9, 129, 19), (10, 143, 174), (11, 142, 192), (12, 121, 48), (13, 129, 57), (14, 143, 135), (15, 144, 159), (16, 129, 44), (17, 121, 61), (18, 144, 145), (19, 143, 175), (20, 145, 82), (21, 139, 117), (22, 138, 100), (23, 145, 122)] | 2 => [(1, 149, 23), (2, 150, 158), (3, 151, 200), (5, 146, 29), (6, 152, 166), (7, 153, 206), (9, 146, 20), (10, 152, 180), (11, 153, 198), (12, 154, 21), (13, 155, 101), (14, 148, 93), (15, 156, 168), (16, 154, 30), (17, 155, 91), (18, 148, 103), (19, 156, 150), (20, 157, 24), (21, 147, 86), (22, 147, 100), (23, 158, 142)] | 3 => [(1, 111, 70), (2, 113, 158), (3, 114, 211), (5, 115, 56), (6, 116, 166), (7, 117, 196), (8, 118, 2), (9, 92, 5), (10, 119, 182), (11, 120, 192), (12, 149, 25), (13, 121, 89), (14, 112, 71), (15, 119, 173), (16, 115, 67), (17, 122, 68), (18, 123, 125), (19, 116, 150), (20, 111, 84), (21, 124, 86), (22, 125, 119), (23, 113, 142)] | 4 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 99, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 99, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 5 => [(1, 92, 50), (2, 94, 169), (3, 95, 210), (5, 89, 29), (6, 96, 166), (7, 97, 206), (9, 92, 20), (10, 94, 180), (11, 95, 198), (12, 154, 35), (13, 93, 101), (14, 99, 93), (15, 100, 168), (16, 101, 44), (17, 90, 91), (18, 90, 115), (19, 102, 150), (20, 154, 62), (21, 99, 86), (22, 93, 113), (23, 100, 155)] | 6 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 99, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 99, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 7 => [(1, 82, 63), (2, 83, 141), (3, 84, 199), (5, 54, 56), (6, 85, 149), (7, 86, 196), (8, 104, 1), (9, 37, 18), (10, 87, 182), (11, 87, 192), (12, 37, 36), (13, 71, 66), (14, 88, 71), (15, 87, 173), (16, 54, 67), (17, 54, 78), (18, 85, 125), (19, 85, 133), (20, 82, 72), (21, 82, 86), (22, 83, 119), (23, 83, 129)] | 8 => [(1, 38, 40), (2, 73, 158), (3, 74, 200), (5, 38, 29), (6, 73, 166), (7, 74, 197), (9, 38, 20), (10, 73, 180), (11, 74, 188), (12, 38, 35), (13, 57, 89), (14, 57, 93), (15, 73, 168), (16, 38, 44), (17, 57, 78), (18, 57, 103), (19, 73, 150), (20, 38, 53), (21, 57, 86), (22, 57, 100), (23, 73, 142)] | 9 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 91, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 155, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 10 => [(1, 63, 69), (2, 64, 131), (3, 65, 162), (4, 66, 0), (5, 66, 15), (6, 67, 163), (7, 67, 196), (8, 68, 2), (9, 50, 8), (10, 69, 174), (11, 70, 184), (12, 50, 22), (13, 50, 57), (14, 69, 126), (15, 69, 159), (16, 66, 31), (17, 71, 47), (18, 72, 132), (19, 67, 146), (20, 63, 82), (21, 64, 107), (22, 63, 100), (23, 64, 123)] | 11 => [(1, 75, 63), (2, 76, 124), (3, 77, 177), (4, 53, 1), (5, 66, 28), (6, 78, 163), (7, 79, 205), (8, 66, 14), (9, 53, 32), (10, 79, 174), (11, 78, 192), (12, 41, 48), (13, 53, 66), (14, 79, 135), (15, 80, 159), (16, 53, 58), (17, 41, 61), (18, 80, 145), (19, 79, 175), (20, 81, 72), (21, 76, 109), (22, 75, 120), (23, 81, 114)] | 12 => [(1, 75, 63), (2, 76, 124), (3, 77, 177), (4, 53, 1), (5, 66, 28), (6, 78, 163), (7, 79, 205), (8, 66, 14), (9, 53, 32), (10, 79, 174), (11, 78, 192), (12, 103, 48), (13, 53, 66), (14, 79, 135), (15, 80, 159), (16, 53, 58), (17, 103, 61), (18, 80, 145), (19, 79, 175), (20, 81, 72), (21, 76, 109), (22, 75, 120), (23, 81, 114)] | 13 => [(1, 91, 63), (2, 105, 158), (3, 106, 211), (5, 91, 56), (6, 105, 166), (7, 106, 209), (8, 104, 2), (9, 154, 18), (10, 107, 180), (11, 108, 188), (12, 154, 36), (13, 103, 89), (14, 103, 93), (15, 107, 168), (16, 91, 67), (17, 109, 68), (18, 110, 125), (19, 105, 150), (20, 91, 72), (21, 159, 75), (22, 110, 119), (23, 105, 142)] | 14 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 57, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 15 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 89, 5), (10, 39, 189), (11, 40, 192), (12, 38, 13), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 43, 68), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | _ => []
  | 7 => match i % 16 with
    | 0 => [(1, 82, 63), (2, 83, 141), (3, 84, 199), (5, 54, 56), (6, 85, 149), (7, 86, 196), (8, 37, 6), (9, 37, 18), (10, 87, 182), (11, 87, 192), (12, 37, 36), (13, 71, 66), (14, 88, 71), (15, 87, 173), (16, 54, 67), (17, 54, 78), (18, 85, 125), (19, 85, 133), (20, 82, 72), (21, 82, 86), (22, 83, 119), (23, 83, 129)] | 1 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 91, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 90, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 2 => [(1, 63, 69), (2, 64, 131), (3, 65, 162), (4, 66, 0), (5, 66, 15), (6, 67, 163), (7, 67, 196), (8, 68, 2), (9, 50, 8), (10, 69, 174), (11, 70, 184), (12, 50, 22), (13, 50, 57), (14, 69, 126), (15, 69, 159), (16, 66, 31), (17, 71, 47), (18, 72, 132), (19, 67, 146), (20, 63, 82), (21, 64, 107), (22, 63, 100), (23, 64, 123)] | 3 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 38, 5), (10, 39, 189), (11, 40, 192), (12, 92, 36), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 43, 68), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | 4 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 93, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 5 => [(1, 63, 69), (2, 64, 131), (3, 65, 162), (4, 66, 0), (5, 66, 15), (6, 67, 163), (7, 67, 196), (8, 68, 2), (9, 50, 8), (10, 69, 174), (11, 70, 184), (12, 50, 22), (13, 50, 57), (14, 69, 126), (15, 69, 159), (16, 66, 31), (17, 71, 47), (18, 72, 132), (19, 67, 146), (20, 63, 82), (21, 64, 107), (22, 63, 100), (23, 64, 123)] | 6 => [(1, 38, 40), (2, 73, 158), (3, 74, 200), (5, 38, 29), (6, 73, 166), (7, 74, 197), (9, 38, 20), (10, 73, 180), (11, 74, 188), (12, 38, 35), (13, 57, 89), (14, 57, 93), (15, 73, 168), (16, 38, 44), (17, 57, 78), (18, 57, 103), (19, 73, 150), (20, 38, 53), (21, 57, 86), (22, 57, 100), (23, 73, 142)] | 7 => [(1, 75, 63), (2, 76, 124), (3, 77, 177), (4, 53, 1), (5, 66, 28), (6, 78, 163), (7, 79, 205), (8, 66, 14), (9, 53, 32), (10, 79, 174), (11, 78, 192), (12, 41, 48), (13, 53, 66), (14, 79, 135), (15, 80, 159), (16, 53, 58), (17, 41, 61), (18, 80, 145), (19, 79, 175), (20, 81, 72), (21, 76, 109), (22, 75, 120), (23, 81, 114)] | 8 => [(1, 75, 63), (2, 76, 124), (3, 77, 177), (4, 53, 1), (5, 66, 28), (6, 78, 163), (7, 79, 205), (8, 66, 14), (9, 53, 32), (10, 79, 174), (11, 78, 192), (12, 41, 48), (13, 53, 66), (14, 79, 135), (15, 80, 159), (16, 53, 58), (17, 103, 61), (18, 80, 145), (19, 79, 175), (20, 81, 72), (21, 76, 109), (22, 75, 120), (23, 81, 114)] | 9 => [(1, 82, 63), (2, 83, 141), (3, 84, 199), (5, 54, 56), (6, 85, 149), (7, 86, 196), (8, 104, 1), (9, 37, 18), (10, 87, 182), (11, 87, 192), (12, 37, 36), (13, 71, 66), (14, 88, 71), (15, 87, 173), (16, 54, 67), (17, 54, 78), (18, 85, 125), (19, 85, 133), (20, 82, 72), (21, 82, 86), (22, 83, 119), (23, 83, 129)] | 10 => [(1, 91, 63), (2, 105, 158), (3, 106, 211), (5, 91, 56), (6, 105, 166), (7, 106, 209), (8, 104, 2), (9, 98, 18), (10, 107, 180), (11, 108, 188), (12, 98, 36), (13, 103, 89), (14, 103, 93), (15, 107, 168), (16, 91, 67), (17, 109, 68), (18, 110, 125), (19, 105, 150), (20, 91, 72), (21, 109, 75), (22, 110, 119), (23, 105, 142)] | 11 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 57, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 12 => [(1, 31, 70), (2, 32, 141), (3, 33, 211), (5, 34, 56), (6, 35, 166), (7, 36, 209), (8, 37, 2), (9, 101, 5), (10, 39, 189), (11, 40, 192), (12, 101, 13), (13, 41, 89), (14, 42, 71), (15, 39, 181), (16, 34, 67), (17, 109, 78), (18, 44, 125), (19, 35, 150), (20, 31, 84), (21, 45, 86), (22, 46, 119), (23, 32, 129)] | 13 => [(1, 47, 92), (2, 48, 141), (3, 49, 191), (4, 34, 0), (5, 50, 42), (6, 51, 163), (7, 52, 196), (8, 53, 16), (9, 54, 19), (10, 55, 182), (11, 56, 192), (12, 57, 37), (13, 53, 57), (14, 56, 134), (15, 58, 173), (16, 59, 44), (17, 34, 68), (18, 52, 160), (19, 60, 161), (20, 48, 104), (21, 61, 86), (22, 62, 112), (23, 47, 129)] | 14 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 31, 34), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 31, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 15 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 111, 49), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 111, 79), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | _ => []
  | 8 => match i % 16 with
    | 0 => [(1, 14, 63), (2, 14, 124), (3, 15, 148), (4, 16, 1), (5, 16, 28), (6, 17, 163), (7, 17, 196), (8, 16, 6), (9, 16, 18), (10, 17, 174), (11, 17, 184), (12, 16, 36), (13, 16, 66), (14, 17, 126), (15, 17, 159), (16, 16, 45), (17, 16, 60), (18, 17, 132), (19, 17, 146), (20, 14, 72), (21, 14, 86), (22, 14, 100), (23, 14, 114)] | 1 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 37, 13), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 2 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 112, 59), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 3 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 4 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 118, 10), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 5 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 42, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 6 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 7 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 111, 49), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 31, 79), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 8 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 124, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 45, 19), (10, 11, 183), (11, 10, 192), (12, 124, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 45, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 9 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 10 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 11 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 82, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 82, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 8, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 12 => [(1, 14, 63), (2, 14, 124), (3, 15, 148), (4, 16, 1), (5, 16, 28), (6, 17, 163), (7, 17, 196), (8, 16, 6), (9, 16, 18), (10, 17, 174), (11, 17, 184), (12, 16, 36), (13, 16, 66), (14, 17, 126), (15, 17, 159), (16, 16, 45), (17, 16, 60), (18, 17, 132), (19, 17, 146), (20, 14, 72), (21, 14, 86), (22, 14, 100), (23, 14, 114)] | 13 => [(1, 8, 63), (2, 18, 141), (3, 19, 199), (5, 8, 56), (6, 18, 149), (7, 19, 196), (8, 20, 0), (9, 20, 3), (10, 21, 180), (11, 21, 188), (12, 20, 10), (13, 22, 66), (14, 22, 71), (15, 21, 168), (16, 8, 67), (17, 8, 78), (18, 18, 125), (19, 18, 133), (20, 8, 72), (21, 8, 86), (22, 18, 119), (23, 18, 129)] | 14 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 88, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 15 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | _ => []
  | 9 => match i % 16 with
    | 0 => [(1, 23, 69), (2, 24, 124), (3, 25, 162), (4, 26, 0), (5, 26, 15), (6, 27, 163), (7, 27, 196), (8, 16, 2), (9, 9, 8), (10, 28, 189), (11, 29, 184), (12, 9, 22), (13, 9, 57), (14, 28, 147), (15, 28, 181), (16, 26, 31), (17, 22, 47), (18, 30, 132), (19, 27, 146), (20, 23, 82), (21, 24, 96), (22, 23, 100), (23, 24, 114)] | 1 => [(1, 6, 70), (2, 6, 131), (3, 7, 148), (4, 8, 0), (5, 9, 42), (6, 10, 163), (7, 11, 209), (8, 9, 27), (9, 8, 19), (10, 11, 183), (11, 10, 192), (12, 8, 37), (13, 9, 66), (14, 10, 134), (15, 11, 172), (16, 9, 58), (17, 82, 68), (18, 11, 132), (19, 10, 146), (20, 6, 84), (21, 12, 86), (22, 13, 100), (23, 6, 123)] | 2 => [(1, 92, 50), (2, 94, 169), (3, 95, 210), (5, 89, 29), (6, 96, 166), (7, 97, 206), (9, 92, 20), (10, 94, 180), (11, 95, 198), (12, 98, 21), (13, 93, 101), (14, 99, 93), (15, 100, 168), (16, 101, 44), (17, 90, 91), (18, 90, 115), (19, 102, 150), (20, 98, 51), (21, 99, 86), (22, 93, 113), (23, 100, 155)] | 3 => [(1, 111, 70), (2, 113, 158), (3, 114, 211), (5, 115, 56), (6, 116, 166), (7, 117, 196), (8, 118, 2), (9, 92, 5), (10, 119, 182), (11, 120, 192), (12, 149, 25), (13, 121, 89), (14, 112, 71), (15, 119, 173), (16, 115, 67), (17, 122, 68), (18, 123, 125), (19, 116, 150), (20, 111, 84), (21, 124, 86), (22, 125, 119), (23, 113, 142)] | 4 => [(1, 111, 70), (2, 113, 158), (3, 114, 211), (5, 115, 56), (6, 116, 166), (7, 117, 196), (8, 118, 2), (9, 92, 5), (10, 119, 182), (11, 120, 192), (12, 160, 25), (13, 121, 89), (14, 112, 71), (15, 119, 173), (16, 115, 67), (17, 122, 68), (18, 123, 125), (19, 116, 150), (20, 111, 84), (21, 124, 86), (22, 125, 119), (23, 113, 142)] | 5 => [(1, 98, 38), (2, 100, 169), (3, 95, 207), (5, 101, 29), (6, 102, 166), (7, 97, 197), (9, 98, 9), (10, 100, 180), (11, 95, 188), (12, 92, 35), (13, 93, 89), (14, 99, 105), (15, 94, 168), (16, 89, 44), (17, 90, 78), (18, 90, 103), (19, 96, 150), (20, 92, 62), (21, 99, 99), (22, 93, 100), (23, 94, 155)] | 6 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 147, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 147, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 7 => [(1, 138, 80), (2, 139, 131), (3, 140, 177), (4, 129, 0), (5, 141, 15), (6, 142, 163), (7, 143, 205), (8, 141, 7), (9, 129, 19), (10, 143, 174), (11, 142, 192), (12, 121, 48), (13, 129, 57), (14, 143, 135), (15, 144, 159), (16, 129, 44), (17, 121, 61), (18, 144, 145), (19, 143, 175), (20, 145, 82), (21, 139, 117), (22, 138, 100), (23, 145, 122)] | 8 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 148, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 161, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 9 => [(1, 138, 80), (2, 139, 131), (3, 140, 177), (4, 129, 0), (5, 141, 15), (6, 142, 163), (7, 143, 205), (8, 141, 7), (9, 129, 19), (10, 143, 174), (11, 142, 192), (12, 121, 48), (13, 129, 57), (14, 143, 135), (15, 144, 159), (16, 129, 44), (17, 121, 61), (18, 144, 145), (19, 143, 175), (20, 145, 82), (21, 139, 117), (22, 138, 100), (23, 145, 122)] | 10 => [(1, 149, 23), (2, 150, 158), (3, 151, 200), (5, 146, 29), (6, 152, 166), (7, 153, 206), (9, 146, 20), (10, 152, 180), (11, 153, 198), (12, 154, 21), (13, 155, 101), (14, 148, 93), (15, 156, 168), (16, 162, 30), (17, 155, 91), (18, 148, 103), (19, 156, 150), (20, 163, 41), (21, 147, 86), (22, 147, 100), (23, 158, 142)] | 11 => [(1, 111, 70), (2, 113, 158), (3, 114, 211), (5, 115, 56), (6, 116, 166), (7, 117, 196), (8, 118, 2), (9, 146, 5), (10, 119, 182), (11, 120, 192), (12, 92, 13), (13, 121, 89), (14, 112, 71), (15, 119, 173), (16, 115, 67), (17, 122, 68), (18, 123, 125), (19, 116, 150), (20, 111, 84), (21, 124, 86), (22, 125, 119), (23, 113, 142)] | 12 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 99, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 99, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 13 => [(1, 163, 11), (2, 164, 158), (3, 165, 200), (5, 163, 7), (6, 164, 166), (7, 165, 197), (9, 163, 3), (10, 164, 180), (11, 165, 188), (12, 160, 22), (13, 161, 101), (14, 161, 105), (15, 166, 168), (16, 160, 31), (17, 161, 91), (18, 161, 115), (19, 166, 150), (20, 160, 41), (21, 161, 99), (22, 161, 113), (23, 166, 142)] | 14 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 99, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 99, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 15 => [(1, 91, 63), (2, 105, 158), (3, 106, 211), (5, 91, 56), (6, 105, 166), (7, 106, 209), (8, 104, 2), (9, 162, 18), (10, 107, 180), (11, 108, 188), (12, 162, 36), (13, 103, 89), (14, 103, 93), (15, 107, 168), (16, 91, 67), (17, 159, 68), (18, 110, 125), (19, 105, 150), (20, 91, 72), (21, 159, 75), (22, 110, 119), (23, 105, 142)] | _ => []
  | 10 => match i % 16 with
    | 0 => [(1, 98, 38), (2, 100, 169), (3, 95, 207), (5, 101, 29), (6, 102, 166), (7, 97, 197), (9, 98, 9), (10, 100, 180), (11, 95, 188), (12, 92, 35), (13, 93, 89), (14, 99, 105), (15, 94, 168), (16, 89, 44), (17, 90, 78), (18, 90, 103), (19, 96, 150), (20, 92, 62), (21, 99, 99), (22, 93, 100), (23, 94, 155)] | 1 => [(1, 111, 70), (2, 113, 158), (3, 114, 211), (5, 115, 56), (6, 116, 166), (7, 117, 196), (8, 118, 2), (9, 92, 5), (10, 119, 182), (11, 120, 192), (12, 160, 25), (13, 121, 89), (14, 112, 71), (15, 119, 173), (16, 115, 67), (17, 122, 68), (18, 123, 125), (19, 116, 150), (20, 111, 84), (21, 124, 86), (22, 125, 119), (23, 113, 142)] | 2 => [(1, 149, 23), (2, 150, 158), (3, 151, 200), (5, 146, 29), (6, 152, 166), (7, 153, 206), (9, 146, 20), (10, 152, 180), (11, 153, 198), (12, 162, 21), (13, 155, 101), (14, 148, 93), (15, 156, 168), (16, 162, 30), (17, 155, 91), (18, 148, 103), (19, 156, 150), (20, 167, 54), (21, 147, 86), (22, 147, 100), (23, 158, 142)] | 3 => [(1, 167, 11), (2, 164, 158), (3, 165, 200), (5, 167, 7), (6, 164, 166), (7, 165, 197), (9, 163, 3), (10, 164, 180), (11, 165, 188), (12, 160, 22), (13, 161, 101), (14, 161, 105), (15, 166, 168), (16, 160, 31), (17, 161, 91), (18, 161, 115), (19, 166, 150), (20, 160, 41), (21, 161, 99), (22, 161, 113), (23, 166, 142)] | 4 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 99, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 99, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 5 => [(1, 138, 80), (2, 139, 131), (3, 140, 177), (4, 129, 0), (5, 141, 15), (6, 142, 163), (7, 143, 205), (8, 141, 7), (9, 129, 19), (10, 143, 174), (11, 142, 192), (12, 121, 48), (13, 129, 57), (14, 143, 135), (15, 144, 159), (16, 129, 44), (17, 121, 61), (18, 144, 145), (19, 143, 175), (20, 145, 82), (21, 139, 117), (22, 138, 100), (23, 145, 122)] | 6 => [(1, 126, 69), (2, 127, 141), (3, 128, 203), (4, 115, 0), (5, 129, 42), (6, 130, 163), (7, 131, 205), (8, 129, 27), (9, 115, 19), (10, 131, 174), (11, 130, 192), (12, 161, 37), (13, 132, 57), (14, 133, 135), (15, 134, 173), (16, 132, 44), (17, 161, 68), (18, 134, 160), (19, 133, 175), (20, 135, 104), (21, 136, 109), (22, 137, 120), (23, 135, 139)] | 7 => [(1, 168, 11), (2, 164, 158), (3, 165, 200), (5, 167, 7), (6, 164, 166), (7, 165, 197), (9, 167, 3), (10, 164, 180), (11, 165, 188), (12, 160, 22), (13, 161, 101), (14, 161, 105), (15, 166, 168), (16, 160, 31), (17, 161, 91), (18, 161, 115), (19, 166, 150), (20, 160, 41), (21, 161, 99), (22, 161, 113), (23, 166, 142)] | 8 => [(1, 168, 11), (2, 164, 158), (3, 165, 200), (5, 168, 7), (6, 164, 166), (7, 165, 197), (9, 168, 3), (10, 164, 180), (11, 165, 188), (12, 160, 22), (13, 161, 101), (14, 161, 105), (15, 166, 168), (16, 160, 31), (17, 161, 91), (18, 161, 115), (19, 166, 150), (20, 160, 41), (21, 161, 99), (22, 161, 113), (23, 166, 142)] | _ => []
  | _ => []

-- [helper]
def sc_d3ReachWordNat (i : Nat) : List Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [] | 1 => [0] | 2 => [0, 1] | 3 => [0, 3] | 4 => [0, 4] | 5 => [0, 6] | 6 => [0, 1, 1] | 7 => [0, 1, 3] | 8 => [0, 1, 4] | 9 => [0, 1, 5] | 10 => [0, 1, 6] | 11 => [0, 1, 7] | 12 => [0, 1, 21] | 13 => [0, 1, 22] | 14 => [0, 3, 1] | 15 => [0, 3, 3] | _ => []
  | 1 => match i % 16 with
    | 0 => [0, 3, 4] | 1 => [0, 3, 6] | 2 => [0, 4, 2] | 3 => [0, 4, 3] | 4 => [0, 4, 8] | 5 => [0, 4, 10] | 6 => [0, 4, 13] | 7 => [0, 6, 1] | 8 => [0, 6, 2] | 9 => [0, 6, 3] | 10 => [0, 6, 4] | 11 => [0, 6, 6] | 12 => [0, 6, 10] | 13 => [0, 6, 11] | 14 => [0, 6, 18] | 15 => [0, 1, 1, 4] | _ => []
  | 2 => match i % 16 with
    | 0 => [0, 1, 4, 2] | 1 => [0, 1, 4, 3] | 2 => [0, 1, 4, 5] | 3 => [0, 1, 4, 6] | 4 => [0, 1, 4, 7] | 5 => [0, 1, 4, 8] | 6 => [0, 1, 4, 9] | 7 => [0, 1, 4, 10] | 8 => [0, 1, 4, 11] | 9 => [0, 1, 4, 13] | 10 => [0, 1, 4, 14] | 11 => [0, 1, 4, 17] | 12 => [0, 1, 4, 18] | 13 => [0, 1, 4, 21] | 14 => [0, 1, 4, 22] | 15 => [0, 4, 2, 1] | _ => []
  | 3 => match i % 16 with
    | 0 => [0, 4, 2, 2] | 1 => [0, 4, 2, 3] | 2 => [0, 4, 2, 5] | 3 => [0, 4, 2, 6] | 4 => [0, 4, 2, 7] | 5 => [0, 4, 2, 8] | 6 => [0, 4, 2, 9] | 7 => [0, 4, 2, 10] | 8 => [0, 4, 2, 11] | 9 => [0, 4, 2, 12] | 10 => [0, 4, 2, 15] | 11 => [0, 4, 2, 16] | 12 => [0, 4, 2, 19] | 13 => [0, 4, 2, 21] | 14 => [0, 4, 2, 22] | 15 => [0, 4, 3, 1] | _ => []
  | 4 => match i % 16 with
    | 0 => [0, 4, 3, 2] | 1 => [0, 4, 3, 3] | 2 => [0, 4, 3, 4] | 3 => [0, 4, 3, 6] | 4 => [0, 4, 3, 8] | 5 => [0, 4, 3, 10] | 6 => [0, 4, 3, 11] | 7 => [0, 4, 3, 17] | 8 => [0, 4, 3, 18] | 9 => [0, 4, 8, 2] | 10 => [0, 4, 8, 3] | 11 => [0, 4, 10, 1] | 12 => [0, 4, 10, 2] | 13 => [0, 4, 10, 3] | 14 => [0, 4, 10, 6] | 15 => [0, 4, 10, 7] | _ => []
  | 5 => match i % 16 with
    | 0 => [0, 4, 10, 15] | 1 => [0, 4, 10, 20] | 2 => [0, 4, 13, 1] | 3 => [0, 4, 13, 2] | 4 => [0, 4, 13, 3] | 5 => [0, 4, 13, 6] | 6 => [0, 4, 13, 7] | 7 => [0, 4, 13, 10] | 8 => [0, 4, 13, 14] | 9 => [0, 1, 1, 4, 9] | 10 => [0, 1, 4, 2, 12] | 11 => [0, 1, 4, 2, 17] | 12 => [0, 1, 4, 5, 12] | 13 => [0, 1, 4, 6, 12] | 14 => [0, 1, 4, 9, 2] | 15 => [0, 1, 4, 9, 3] | _ => []
  | 6 => match i % 16 with
    | 0 => [0, 1, 4, 9, 6] | 1 => [0, 1, 4, 9, 7] | 2 => [0, 1, 4, 9, 12] | 3 => [0, 1, 4, 9, 14] | 4 => [0, 1, 4, 9, 15] | 5 => [0, 1, 4, 9, 16] | 6 => [0, 1, 4, 9, 19] | 7 => [0, 1, 4, 11, 17] | 8 => [0, 1, 4, 13, 8] | 9 => [0, 1, 4, 17, 2] | 10 => [0, 1, 4, 17, 3] | 11 => [0, 1, 4, 17, 10] | 12 => [0, 1, 4, 17, 11] | 13 => [0, 1, 4, 17, 17] | 14 => [0, 1, 4, 17, 18] | 15 => [0, 4, 2, 2, 12] | _ => []
  | 7 => match i % 16 with
    | 0 => [0, 4, 2, 6, 17] | 1 => [0, 4, 2, 12, 2] | 2 => [0, 4, 2, 12, 3] | 3 => [0, 4, 2, 12, 5] | 4 => [0, 4, 2, 12, 6] | 5 => [0, 4, 2, 12, 7] | 6 => [0, 4, 2, 12, 8] | 7 => [0, 4, 2, 12, 10] | 8 => [0, 4, 2, 12, 11] | 9 => [0, 4, 2, 12, 13] | 10 => [0, 4, 2, 12, 17] | 11 => [0, 4, 2, 12, 18] | 12 => [0, 4, 2, 12, 21] | 13 => [0, 4, 2, 12, 22] | 14 => [0, 4, 8, 2, 1] | 15 => [0, 4, 8, 2, 2] | _ => []
  | 8 => match i % 16 with
    | 0 => [0, 4, 8, 2, 3] | 1 => [0, 4, 8, 2, 5] | 2 => [0, 4, 8, 2, 6] | 3 => [0, 4, 8, 2, 7] | 4 => [0, 4, 8, 2, 13] | 5 => [0, 4, 8, 2, 14] | 6 => [0, 4, 8, 2, 15] | 7 => [0, 4, 8, 2, 20] | 8 => [0, 4, 8, 2, 21] | 9 => [0, 4, 8, 2, 22] | 10 => [0, 4, 8, 3, 1] | 11 => [0, 4, 8, 3, 2] | 12 => [0, 4, 8, 3, 3] | 13 => [0, 4, 8, 3, 5] | 14 => [0, 4, 8, 3, 6] | 15 => [0, 4, 8, 3, 7] | _ => []
  | 9 => match i % 16 with
    | 0 => [0, 4, 8, 3, 15] | 1 => [0, 4, 8, 3, 20] | 2 => [0, 1, 4, 2, 12, 9] | 3 => [0, 1, 4, 9, 2, 17] | 4 => [0, 1, 4, 9, 6, 12] | 5 => [0, 1, 4, 9, 12, 1] | 6 => [0, 1, 4, 9, 12, 2] | 7 => [0, 1, 4, 9, 12, 3] | 8 => [0, 1, 4, 9, 12, 6] | 9 => [0, 1, 4, 9, 12, 7] | 10 => [0, 1, 4, 9, 12, 12] | 11 => [0, 1, 4, 9, 12, 13] | 12 => [0, 1, 4, 9, 12, 15] | 13 => [0, 1, 4, 9, 12, 20] | 14 => [0, 1, 4, 9, 12, 23] | 15 => [0, 1, 4, 17, 17, 21] | _ => []
  | 10 => match i % 16 with
    | 0 => [0, 1, 4, 9, 6, 12, 12] | 1 => [0, 1, 4, 9, 12, 6, 17] | 2 => [0, 1, 4, 9, 12, 12, 16] | 3 => [0, 1, 4, 9, 12, 12, 20] | 4 => [0, 1, 4, 9, 12, 20, 2] | 5 => [0, 1, 4, 9, 12, 20, 3] | 6 => [0, 1, 4, 9, 12, 20, 15] | 7 => [0, 1, 4, 9, 12, 12, 16, 20] | 8 => [0, 1, 4, 9, 12, 12, 16, 20, 1] | _ => []
  | _ => []

-- [helper]
def sc_d3Lookup (u b : Nat) : Option (Nat × Nat) :=
  match (sc_d3TransList u).find? (fun e => e.1 == b) with
  | some e => some (e.2.1, e.2.2)
  | none => none

/-- Certified Depth-3 automaton next-state map `scD3Next u b : Option (Fin 169)`. -/
def scD3Next (u : Fin 169) (b : Fin 24) : Option (Fin 169) :=
  match sc_d3Lookup u.val b.val with
  | none => none
  | some e => if h : e.1 < 169 then some ⟨e.1, h⟩ else none

/-- Shortest BFS reachability word from origin state `0` to Depth-3 state `u : Fin 169`. -/
def scD3ReachWord (u : Fin 169) : List (Fin 24) :=
  (sc_d3ReachWordNat u.val).filterMap (fun b => if h : b < 24 then some ⟨b, h⟩ else none)

/-- Execute a sequence of upward transitions on the Depth-3 automaton. -/
def scD3RunWord (start : Fin 169) : List (Fin 24) → Option (Fin 169)
  | [] => some start
  | b :: bs => match scD3Next start b with | none => none | some v => scD3RunWord v bs

/-- Explicit `W(F_4)` canonicalizing permutation id `scD3PermId u b : Fin 212`. -/
def scD3PermId (u : Fin 169) (b : Fin 24) : Fin 212 :=
  match sc_d3Lookup u.val b.val with
  | none => ⟨0, by decide⟩
  | some e => if h : e.2 < 212 then ⟨e.2, h⟩ else ⟨0, by decide⟩

/-- Explicit `W(F_4)` canonicalizing word `scD3Word u b : List (Fin 4)`. -/
def scD3Word (u : Fin 169) (b : Fin 24) : List (Fin 4) :=
  scPermWord (scD3PermId u b)

private def sc_d3TransOk (u : Nat) : Bool :=
  let st := sc_d3RepNat u
  (List.finRange 24).all (fun b =>
    if sseMemNat b.val st.1 then
      match sc_d3Lookup u b.val with | none => true | some _ => false
    else
      match sc_d3Lookup u b.val with
      | none => false
      | some e =>
        decide (e.1 < 169) && decide (e.2 < 212) &&
        decide (scMapD3 (scPermApplyFast e.2) (scStepD3 st b.val) = sc_d3RepNat e.1))

def scD3LumpOk (u : Nat) : Bool :=
  let st := sc_d3RepNat u
  let k := st.1.length
  let up1 := ((List.finRange 24).filter (fun b => match sc_d3Lookup u b.val with | some e => (sc_d3RepNat e.1).1.length == 1 | none => false)).length
  let up2 := ((List.finRange 24).filter (fun b => match sc_d3Lookup u b.val with | some e => (sc_d3RepNat e.1).1.length == 2 | none => false)).length
  let up3 := ((List.finRange 24).filter (fun b => match sc_d3Lookup u b.val with | some e => (sc_d3RepNat e.1).1.length == 3 | none => false)).length
  if hk : k < 4 then
    decide (k + up1 + up2 + up3 = 24) &&
    decide (up1 = ssUpBound ⟨k, hk⟩ ⟨1, by decide⟩) &&
    decide (up2 = ssUpBound ⟨k, hk⟩ ⟨2, by decide⟩) &&
    decide (up3 = ssUpBound ⟨k, hk⟩ ⟨3, by decide⟩)
  else false

-- [helper]
def sc_d3InList (i : Nat) : List (Nat × Nat) :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [] | 1 => [(0, 24)] | 2 => [(1, 6)] | 3 => [(1, 1)] | 4 => [(1, 8)] | 5 => [(1, 8)] | 6 => [(2, 4), (6, 4), (12, 4), (13, 4), (14, 4), (23, 4), (24, 4), (47, 4), (48, 4), (61, 4), (62, 4), (63, 4), (64, 4), (75, 4), (76, 4), (81, 4), (126, 4), (127, 4), (135, 4), (136, 4), (137, 4), (138, 4), (139, 4), (145, 4)] | 7 => [(2, 1), (6, 1), (12, 1), (13, 1), (14, 1), (23, 1), (24, 1), (47, 1), (48, 1), (61, 1), (62, 1), (63, 1), (64, 1), (75, 1), (76, 1), (81, 1), (126, 1), (127, 1), (135, 1), (136, 1), (137, 1), (138, 1), (139, 1), (145, 1)] | 8 => [(2, 4), (4, 6), (6, 2), (9, 6), (13, 4), (14, 4), (16, 6), (23, 4), (24, 3), (26, 6), (47, 2), (48, 2), (50, 6), (53, 6), (59, 6), (62, 4), (63, 4), (64, 3), (66, 6), (68, 6), (75, 4), (76, 2), (81, 3), (126, 2), (127, 2), (129, 6), (132, 6), (135, 2), (137, 4), (138, 4), (139, 2), (141, 6), (145, 3)] | 9 => [(2, 4), (5, 3), (6, 4), (10, 3), (11, 3), (12, 4), (13, 4), (14, 4), (17, 3), (23, 4), (24, 4), (27, 3), (28, 3), (29, 3), (30, 3), (47, 4), (48, 4), (51, 3), (52, 3), (55, 3), (56, 3), (58, 3), (60, 3), (61, 4), (62, 4), (63, 4), (64, 4), (67, 3), (69, 3), (70, 3), (72, 3), (75, 4), (76, 4), (78, 3), (79, 3), (80, 3), (81, 4), (126, 4), (127, 4), (130, 3), (131, 3), (133, 3), (134, 3), (135, 4), (136, 4), (137, 4), (138, 4), (139, 4), (142, 3), (143, 3), (144, 3), (145, 4)] | 10 => [(2, 4), (6, 4), (12, 4), (13, 4), (14, 4), (23, 4), (24, 4), (47, 4), (48, 4), (61, 4), (62, 4), (63, 4), (64, 4), (75, 4), (76, 4), (81, 4), (126, 4), (127, 4), (135, 4), (136, 4), (137, 4), (138, 4), (139, 4), (145, 4)] | 11 => [(2, 4), (6, 4), (12, 4), (13, 4), (14, 4), (23, 4), (24, 4), (47, 4), (48, 4), (61, 4), (62, 4), (63, 4), (64, 4), (75, 4), (76, 4), (81, 4), (126, 4), (127, 4), (135, 4), (136, 4), (137, 4), (138, 4), (139, 4), (145, 4)] | 12 => [(2, 1), (6, 1), (12, 1), (13, 1), (14, 1), (23, 1), (24, 1), (47, 1), (48, 1), (61, 1), (62, 1), (63, 1), (64, 1), (75, 1), (76, 1), (81, 1), (126, 1), (127, 1), (135, 1), (136, 1), (137, 1), (138, 1), (139, 1), (145, 1)] | 13 => [(2, 1), (6, 1), (12, 1), (13, 1), (14, 1), (23, 1), (24, 1), (47, 1), (48, 1), (61, 1), (62, 1), (63, 1), (64, 1), (75, 1), (76, 1), (81, 1), (126, 1), (127, 1), (135, 1), (136, 1), (137, 1), (138, 1), (139, 1), (145, 1)] | 14 => [(3, 6), (7, 6), (15, 6), (25, 6), (49, 6), (65, 6), (77, 6), (128, 6), (140, 6)] | 15 => [(3, 1), (7, 1), (15, 1), (25, 1), (49, 1), (65, 1), (77, 1), (128, 1), (140, 1)] | _ => []
  | 1 => match i % 16 with
    | 0 => [(3, 8), (5, 1), (7, 8), (10, 1), (11, 1), (15, 8), (17, 1), (25, 8), (27, 1), (28, 1), (29, 1), (30, 1), (49, 8), (51, 1), (52, 1), (55, 1), (56, 1), (58, 1), (60, 1), (65, 8), (67, 1), (69, 1), (70, 1), (72, 1), (77, 8), (78, 1), (79, 1), (80, 1), (128, 8), (130, 1), (131, 1), (133, 1), (134, 1), (140, 8), (142, 1), (143, 1), (144, 1)] | 1 => [(3, 8), (7, 8), (15, 8), (25, 8), (49, 8), (65, 8), (77, 8), (128, 8), (140, 8)] | 2 => [(4, 6), (9, 6), (16, 6), (26, 6), (50, 6), (53, 6), (59, 6), (66, 6), (68, 6), (129, 6), (132, 6), (141, 6)] | 3 => [(4, 2), (9, 2), (16, 2), (26, 2), (50, 2), (53, 2), (59, 2), (66, 2), (68, 2), (129, 2), (132, 2), (141, 2)] | 4 => [(4, 3), (9, 2), (16, 3), (26, 3), (50, 2), (53, 2), (59, 2), (66, 3), (68, 3), (129, 2), (132, 2), (141, 3)] | 5 => [(4, 3), (9, 3), (16, 3), (26, 3), (50, 3), (53, 3), (59, 3), (66, 3), (68, 3), (129, 3), (132, 3), (141, 3)] | 6 => [(4, 2), (5, 1), (9, 2), (11, 1), (16, 2), (17, 1), (26, 2), (27, 1), (28, 1), (30, 1), (50, 2), (52, 1), (53, 2), (55, 1), (58, 1), (59, 2), (66, 2), (67, 1), (68, 2), (69, 1), (72, 1), (79, 1), (80, 1), (129, 2), (131, 1), (132, 2), (134, 1), (141, 2), (143, 1), (144, 1)] | 7 => [(5, 3), (10, 3), (11, 3), (17, 3), (27, 3), (28, 3), (29, 3), (30, 3), (51, 3), (52, 3), (55, 3), (56, 3), (58, 3), (60, 3), (67, 3), (69, 3), (70, 3), (72, 3), (78, 3), (79, 3), (80, 3), (130, 3), (131, 3), (133, 3), (134, 3), (142, 3), (143, 3), (144, 3)] | 8 => [(5, 3), (10, 3), (11, 3), (17, 3), (27, 3), (28, 3), (29, 3), (30, 3), (51, 3), (52, 3), (55, 3), (56, 3), (58, 3), (60, 3), (67, 3), (69, 3), (70, 3), (72, 3), (78, 3), (79, 3), (80, 3), (130, 3), (131, 3), (133, 3), (134, 3), (142, 3), (143, 3), (144, 3)] | 9 => [(5, 1), (10, 1), (11, 1), (17, 1), (27, 1), (28, 1), (29, 1), (30, 1), (51, 1), (52, 1), (55, 1), (56, 1), (58, 1), (60, 1), (67, 1), (69, 1), (70, 1), (72, 1), (78, 1), (79, 1), (80, 1), (130, 1), (131, 1), (133, 1), (134, 1), (142, 1), (143, 1), (144, 1)] | 10 => [(5, 3), (10, 3), (11, 3), (17, 3), (27, 3), (28, 3), (29, 3), (30, 3), (51, 3), (52, 3), (55, 3), (56, 3), (58, 3), (60, 3), (67, 3), (69, 3), (70, 3), (72, 3), (78, 3), (79, 3), (80, 3), (130, 3), (131, 3), (133, 3), (134, 3), (142, 3), (143, 3), (144, 3)] | 11 => [(5, 3), (10, 3), (11, 3), (17, 3), (27, 3), (28, 3), (29, 3), (30, 3), (51, 3), (52, 3), (55, 3), (56, 3), (58, 3), (60, 3), (67, 3), (69, 3), (70, 3), (72, 3), (78, 3), (79, 3), (80, 3), (130, 3), (131, 3), (133, 3), (134, 3), (142, 3), (143, 3), (144, 3)] | 12 => [(5, 3), (10, 3), (11, 3), (17, 3), (27, 3), (28, 3), (29, 3), (30, 3), (51, 3), (52, 3), (55, 3), (56, 3), (58, 3), (60, 3), (67, 3), (69, 3), (70, 3), (72, 3), (78, 3), (79, 3), (80, 3), (130, 3), (131, 3), (133, 3), (134, 3), (142, 3), (143, 3), (144, 3)] | 13 => [(5, 1), (10, 1), (11, 1), (17, 1), (27, 1), (28, 1), (29, 1), (30, 1), (51, 1), (52, 1), (55, 1), (56, 1), (58, 1), (60, 1), (67, 1), (69, 1), (70, 1), (72, 1), (78, 1), (79, 1), (80, 1), (130, 1), (131, 1), (133, 1), (134, 1), (142, 1), (143, 1), (144, 1)] | 14 => [(5, 1), (10, 1), (11, 1), (17, 1), (27, 1), (28, 1), (29, 1), (30, 1), (51, 1), (52, 1), (55, 1), (56, 1), (58, 1), (60, 1), (67, 1), (69, 1), (70, 1), (72, 1), (78, 1), (79, 1), (80, 1), (130, 1), (131, 1), (133, 1), (134, 1), (142, 1), (143, 1), (144, 1)] | 15 => [(6, 2), (8, 2), (31, 2), (34, 2), (45, 2), (47, 2), (48, 1), (54, 2), (82, 2), (91, 2), (111, 2), (115, 2), (124, 2), (126, 2), (135, 1)] | _ => []
  | 2 => match i % 16 with
    | 0 => [(8, 2), (31, 2), (34, 2), (45, 2), (54, 2), (82, 2), (91, 2), (111, 2), (115, 2), (124, 2)] | 1 => [(8, 1), (31, 1), (34, 1), (45, 1), (54, 1), (82, 1), (91, 1), (111, 1), (115, 1), (124, 1)] | 2 => [(8, 2), (18, 2), (31, 2), (32, 1), (34, 2), (35, 2), (44, 2), (45, 2), (46, 2), (54, 2), (82, 2), (83, 2), (85, 2), (91, 2), (105, 1), (110, 2), (111, 2), (113, 1), (115, 2), (116, 2), (123, 2), (124, 2), (125, 2)] | 3 => [(8, 2), (31, 2), (34, 2), (45, 2), (54, 2), (82, 2), (91, 2), (111, 2), (115, 2), (124, 2)] | 4 => [(8, 1), (31, 1), (34, 1), (45, 1), (54, 1), (82, 1), (91, 1), (111, 1), (115, 1), (124, 1)] | 5 => [(8, 1), (9, 1), (22, 3), (31, 1), (34, 1), (41, 2), (42, 3), (45, 1), (50, 1), (53, 1), (54, 1), (71, 3), (82, 1), (88, 3), (91, 1), (103, 2), (111, 1), (112, 3), (115, 1), (121, 2), (124, 1), (129, 1)] | 6 => [(8, 2), (20, 6), (31, 1), (34, 1), (37, 6), (54, 2), (82, 2), (91, 1), (104, 6), (111, 1), (115, 1), (118, 6)] | 7 => [(8, 2), (31, 2), (34, 2), (45, 2), (54, 2), (82, 2), (91, 2), (111, 2), (115, 2), (124, 2)] | 8 => [(8, 1), (31, 1), (34, 1), (45, 1), (54, 1), (82, 1), (91, 1), (111, 1), (115, 1), (124, 1)] | 9 => [(8, 1), (21, 2), (31, 1), (34, 1), (39, 2), (40, 1), (45, 1), (54, 1), (82, 1), (87, 2), (91, 1), (107, 2), (111, 1), (115, 1), (119, 2), (120, 1), (124, 1)] | 10 => [(8, 1), (10, 1), (31, 1), (34, 1), (45, 1), (54, 1), (56, 1), (60, 1), (82, 1), (91, 1), (111, 1), (115, 1), (124, 1), (133, 1)] | 11 => [(8, 1), (31, 1), (34, 1), (54, 1), (82, 1), (91, 1), (111, 1), (115, 1)] | 12 => [(8, 1), (31, 1), (34, 1), (45, 1), (54, 1), (82, 1), (91, 1), (111, 1), (115, 1), (124, 1)] | 13 => [(8, 1), (12, 4), (31, 1), (34, 1), (45, 1), (54, 1), (61, 3), (82, 1), (91, 1), (111, 1), (115, 1), (124, 1), (136, 2)] | 14 => [(8, 1), (31, 1), (34, 1), (45, 1), (54, 1), (82, 1), (91, 1), (111, 1), (115, 1), (124, 1)] | 15 => [(18, 2), (32, 2), (35, 2), (44, 2), (46, 2), (83, 2), (85, 2), (105, 2), (110, 2), (113, 2), (116, 2), (123, 2), (125, 2)] | _ => []
  | 3 => match i % 16 with
    | 0 => [(18, 2), (32, 2), (35, 2), (44, 2), (46, 2), (83, 2), (85, 2), (105, 2), (110, 2), (113, 2), (116, 2), (123, 2), (125, 2)] | 1 => [(18, 1), (32, 1), (35, 1), (44, 1), (46, 1), (83, 1), (85, 1), (105, 1), (110, 1), (113, 1), (116, 1), (123, 1), (125, 1)] | 2 => [(18, 1), (19, 3), (32, 1), (33, 3), (35, 1), (36, 3), (44, 1), (46, 1), (83, 1), (84, 3), (85, 1), (86, 3), (105, 1), (106, 3), (110, 1), (113, 1), (114, 3), (116, 1), (117, 3), (123, 1), (125, 1)] | 3 => [(18, 1), (32, 1), (35, 1), (44, 1), (46, 1), (83, 1), (85, 1), (105, 1), (110, 1), (113, 1), (116, 1), (123, 1), (125, 1)] | 4 => [(18, 2), (32, 2), (35, 2), (44, 2), (46, 2), (83, 2), (85, 2), (105, 2), (110, 2), (113, 2), (116, 2), (123, 2), (125, 2)] | 5 => [(18, 2), (21, 4), (32, 2), (35, 2), (39, 4), (40, 4), (44, 2), (46, 2), (83, 2), (85, 2), (87, 4), (105, 2), (107, 4), (108, 4), (110, 2), (113, 2), (116, 2), (119, 4), (120, 4), (123, 2), (125, 2)] | 6 => [(18, 1), (22, 3), (32, 1), (35, 1), (41, 3), (42, 3), (44, 1), (46, 1), (71, 3), (83, 1), (85, 1), (88, 3), (103, 3), (105, 1), (110, 1), (112, 3), (113, 1), (116, 1), (121, 3), (123, 1), (125, 1)] | 7 => [(18, 1), (32, 1), (35, 1), (44, 1), (46, 1), (83, 1), (85, 1), (105, 1), (110, 1), (113, 1), (116, 1), (123, 1), (125, 1)] | 8 => [(18, 2), (32, 2), (35, 2), (44, 2), (46, 2), (83, 2), (85, 2), (105, 2), (110, 2), (113, 2), (116, 2), (123, 2), (125, 2)] | 9 => [(18, 1), (20, 6), (37, 6), (44, 1), (46, 1), (83, 1), (85, 1), (104, 6), (110, 1), (118, 6), (123, 1), (125, 1)] | 10 => [(18, 1), (32, 1), (35, 1), (44, 1), (46, 1), (83, 1), (85, 1), (105, 1), (110, 1), (113, 1), (116, 1), (123, 1), (125, 1)] | 11 => [(18, 1), (32, 1), (35, 1), (44, 1), (46, 1), (83, 1), (85, 1), (105, 1), (110, 1), (113, 1), (116, 1), (123, 1), (125, 1)] | 12 => [(18, 1), (32, 1), (35, 1), (44, 1), (46, 1), (83, 1), (85, 1), (105, 1), (110, 1), (113, 1), (116, 1), (123, 1), (125, 1)] | 13 => [(18, 1), (32, 1), (35, 1), (44, 1), (46, 1), (83, 1), (85, 1), (105, 1), (110, 1), (113, 1), (116, 1), (123, 1), (125, 1)] | 14 => [(18, 1), (32, 1), (35, 1), (44, 1), (46, 1), (83, 1), (85, 1), (105, 1), (110, 1), (113, 1), (116, 1), (123, 1), (125, 1)] | 15 => [(19, 3), (33, 3), (36, 3), (84, 3), (86, 3), (106, 3), (114, 3), (117, 3)] | _ => []
  | 4 => match i % 16 with
    | 0 => [(19, 3), (33, 3), (36, 3), (84, 3), (86, 3), (106, 3), (114, 3), (117, 3)] | 1 => [(19, 1), (33, 1), (36, 1), (84, 1), (86, 1), (106, 1), (114, 1), (117, 1)] | 2 => [(19, 3), (21, 2), (33, 3), (36, 3), (39, 2), (40, 2), (84, 3), (86, 3), (87, 2), (106, 3), (107, 2), (108, 2), (114, 3), (117, 3), (119, 2), (120, 2)] | 3 => [(19, 3), (33, 3), (36, 3), (84, 3), (86, 3), (106, 3), (114, 3), (117, 3)] | 4 => [(19, 1), (33, 1), (36, 1), (84, 1), (86, 1), (106, 1), (114, 1), (117, 1)] | 5 => [(19, 3), (33, 3), (36, 3), (84, 3), (86, 3), (106, 3), (114, 3), (117, 3)] | 6 => [(19, 1), (33, 1), (36, 1), (84, 1), (86, 1), (106, 1), (114, 1), (117, 1)] | 7 => [(19, 1), (22, 1), (33, 1), (36, 1), (41, 1), (42, 1), (71, 1), (84, 1), (86, 1), (88, 1), (103, 1), (106, 1), (112, 1), (114, 1), (117, 1), (121, 1)] | 8 => [(19, 1), (33, 1), (36, 1), (84, 1), (86, 1), (106, 1), (114, 1), (117, 1)] | 9 => [(20, 6), (37, 6), (104, 6), (118, 6)] | 10 => [(20, 3), (37, 3), (104, 3), (118, 3)] | 11 => [(21, 2), (39, 2), (40, 2), (87, 2), (107, 2), (108, 2), (119, 2), (120, 2)] | 12 => [(21, 2), (39, 2), (40, 2), (87, 2), (107, 2), (108, 2), (119, 2), (120, 2)] | 13 => [(21, 1), (39, 1), (40, 1), (87, 1), (107, 1), (108, 1), (119, 1), (120, 1)] | 14 => [(21, 2), (39, 2), (40, 2), (87, 2), (107, 2), (108, 2), (119, 2), (120, 2)] | 15 => [(21, 4), (39, 4), (40, 4), (87, 4), (107, 4), (108, 4), (119, 4), (120, 4)] | _ => []
  | 5 => match i % 16 with
    | 0 => [(21, 2), (39, 2), (40, 2), (87, 2), (107, 2), (108, 2), (119, 2), (120, 2)] | 1 => [(21, 2), (39, 2), (40, 2), (87, 2), (107, 2), (108, 2), (119, 2), (120, 2)] | 2 => [(22, 3), (24, 1), (41, 3), (42, 3), (64, 1), (71, 3), (76, 2), (81, 1), (88, 3), (103, 3), (112, 3), (121, 3), (139, 2), (145, 1)] | 3 => [(22, 3), (41, 3), (42, 3), (71, 3), (88, 3), (103, 3), (112, 3), (121, 3)] | 4 => [(22, 1), (41, 1), (42, 1), (71, 1), (88, 1), (103, 1), (112, 1), (121, 1)] | 5 => [(22, 3), (41, 3), (42, 3), (71, 3), (88, 3), (103, 3), (112, 3), (121, 3)] | 6 => [(22, 1), (41, 1), (42, 1), (71, 1), (88, 1), (103, 1), (112, 1), (121, 1)] | 7 => [(22, 3), (41, 3), (42, 3), (71, 3), (88, 3), (103, 3), (112, 3), (121, 3)] | 8 => [(22, 1), (29, 1), (41, 1), (42, 1), (70, 1), (71, 1), (78, 1), (88, 1), (103, 1), (112, 1), (121, 1), (142, 1)] | 9 => [(31, 1), (38, 1), (89, 1), (92, 1), (101, 1), (111, 1), (146, 1), (149, 1), (160, 1)] | 10 => [(32, 1), (38, 2), (89, 2), (92, 2), (101, 2), (113, 1), (146, 2), (149, 2), (160, 2)] | 11 => [(32, 1), (43, 4), (105, 1), (109, 4), (113, 1), (122, 4), (159, 4)] | 12 => [(34, 1), (38, 2), (57, 2), (89, 2), (90, 1), (92, 2), (93, 2), (99, 1), (101, 2), (115, 1), (146, 2), (147, 1), (148, 1), (149, 2), (155, 1), (160, 2), (161, 1)] | 13 => [(35, 1), (38, 2), (89, 2), (92, 2), (101, 2), (116, 1), (146, 2), (149, 2), (160, 2)] | 14 => [(38, 2), (89, 2), (92, 2), (101, 2), (146, 2), (149, 2), (160, 2)] | 15 => [(38, 2), (89, 2), (92, 2), (101, 2), (146, 2), (149, 2), (160, 2)] | _ => []
  | 6 => match i % 16 with
    | 0 => [(38, 1), (89, 1), (92, 1), (101, 1), (146, 1), (149, 1), (160, 1)] | 1 => [(38, 1), (89, 1), (92, 1), (101, 1), (146, 1), (149, 1), (160, 1)] | 2 => [(38, 2), (43, 2), (89, 2), (92, 2), (122, 2), (146, 2), (149, 2), (160, 2)] | 3 => [(38, 2), (73, 2), (89, 2), (92, 2), (94, 1), (100, 2), (101, 2), (102, 2), (146, 2), (149, 2), (156, 2), (158, 2), (160, 2), (164, 2)] | 4 => [(38, 2), (89, 2), (92, 2), (101, 2), (146, 2), (149, 2), (160, 2)] | 5 => [(38, 1), (45, 2), (89, 1), (92, 1), (101, 1), (124, 2), (146, 1), (149, 1), (160, 1)] | 6 => [(38, 1), (89, 1), (92, 1), (101, 1), (146, 1), (149, 1), (160, 1)] | 7 => [(40, 1), (43, 2), (108, 2), (109, 2), (120, 1), (122, 2), (159, 2)] | 8 => [(41, 1), (43, 1), (103, 1), (109, 1), (121, 1), (122, 1), (159, 1)] | 9 => [(43, 4), (109, 4), (122, 4), (159, 4)] | 10 => [(43, 2), (109, 2), (122, 2), (159, 2)] | 11 => [(43, 2), (109, 2), (122, 2), (159, 2)] | 12 => [(43, 1), (109, 1), (122, 1), (159, 1)] | 13 => [(43, 2), (45, 1), (109, 1), (122, 2), (124, 1)] | 14 => [(43, 2), (109, 2), (122, 2), (159, 2)] | 15 => [(48, 1), (57, 2), (90, 2), (93, 2), (99, 2), (127, 2), (135, 1), (147, 2), (148, 2), (155, 2), (161, 2)] | _ => []
  | 7 => match i % 16 with
    | 0 => [(51, 1), (57, 1), (90, 1), (93, 1), (99, 1), (130, 1), (147, 1), (148, 1), (155, 1), (161, 1)] | 1 => [(57, 2), (90, 2), (93, 2), (99, 2), (147, 2), (148, 2), (155, 2), (161, 2)] | 2 => [(57, 1), (90, 1), (93, 1), (99, 1), (147, 1), (148, 1), (155, 1), (161, 1)] | 3 => [(57, 2), (73, 2), (90, 2), (93, 2), (94, 2), (96, 2), (99, 2), (100, 2), (102, 2), (147, 2), (148, 2), (150, 2), (152, 2), (155, 2), (156, 2), (158, 2), (161, 2), (164, 2), (166, 2)] | 4 => [(57, 2), (90, 2), (93, 2), (99, 2), (147, 2), (148, 2), (155, 2), (161, 2)] | 5 => [(57, 1), (90, 1), (93, 1), (99, 1), (147, 1), (148, 1), (155, 1), (161, 1)] | 6 => [(57, 1), (59, 1), (90, 1), (93, 1), (99, 1), (132, 1), (147, 1), (148, 1), (155, 1), (161, 1)] | 7 => [(57, 2), (90, 2), (93, 2), (99, 2), (147, 2), (148, 2), (155, 2), (161, 2)] | 8 => [(57, 1), (90, 1), (93, 1), (99, 1), (147, 1), (148, 1), (155, 1), (161, 1)] | 9 => [(57, 1), (74, 2), (90, 1), (93, 1), (95, 2), (97, 2), (99, 1), (147, 1), (148, 1), (151, 2), (153, 2), (155, 1), (161, 1), (165, 2)] | 10 => [(57, 1), (90, 1), (93, 1), (99, 1), (147, 1), (148, 1), (155, 1), (161, 1)] | 11 => [(57, 1), (90, 1), (93, 1), (99, 1), (147, 1), (148, 1), (155, 1), (161, 1)] | 12 => [(57, 1), (61, 1), (90, 1), (93, 1), (99, 1), (136, 2), (147, 1), (148, 1), (155, 1), (161, 1)] | 13 => [(57, 1), (90, 1), (93, 1), (99, 1), (147, 1), (148, 1), (155, 1), (161, 1)] | 14 => [(73, 1), (94, 1), (96, 1), (100, 1), (102, 1), (150, 1), (152, 1), (156, 1), (158, 1), (164, 1), (166, 1)] | 15 => [(73, 1), (94, 1), (96, 1), (100, 1), (102, 1), (150, 1), (152, 1), (156, 1), (158, 1), (164, 1), (166, 1)] | _ => []
  | 8 => match i % 16 with
    | 0 => [(73, 1), (94, 1), (96, 1), (100, 1), (102, 1), (150, 1), (152, 1), (156, 1), (158, 1), (164, 1), (166, 1)] | 1 => [(73, 2), (74, 4), (94, 2), (95, 4), (96, 2), (97, 4), (100, 2), (102, 2), (150, 2), (151, 4), (152, 2), (153, 4), (156, 2), (158, 2), (164, 2), (165, 4), (166, 2)] | 2 => [(73, 2), (94, 2), (96, 2), (100, 2), (102, 2), (150, 2), (152, 2), (156, 2), (158, 2), (164, 2), (166, 2)] | 3 => [(73, 2), (94, 2), (96, 2), (100, 2), (102, 2), (150, 2), (152, 2), (156, 2), (158, 2), (164, 2), (166, 2)] | 4 => [(73, 2), (94, 2), (96, 2), (100, 2), (102, 2), (150, 2), (152, 2), (156, 2), (158, 2), (164, 2), (166, 2)] | 5 => [(73, 2), (94, 2), (96, 2), (100, 2), (102, 2), (150, 2), (152, 2), (156, 2), (158, 2), (164, 2), (166, 2)] | 6 => [(73, 2), (94, 2), (96, 2), (100, 2), (102, 2), (150, 2), (152, 2), (156, 2), (158, 2), (164, 2), (166, 2)] | 7 => [(73, 2), (94, 2), (96, 2), (100, 2), (102, 2), (150, 2), (152, 2), (156, 2), (158, 2), (164, 2), (166, 2)] | 8 => [(73, 1), (94, 1), (96, 1), (100, 1), (102, 1), (150, 1), (152, 1), (156, 1), (158, 1), (164, 1), (166, 1)] | 9 => [(73, 1), (94, 1), (96, 1), (100, 1), (102, 1), (150, 1), (152, 1), (156, 1), (158, 1), (164, 1), (166, 1)] | 10 => [(74, 2), (95, 2), (97, 2), (151, 2), (153, 2), (165, 2)] | 11 => [(74, 2), (95, 2), (97, 2), (151, 2), (153, 2), (165, 2)] | 12 => [(74, 1), (95, 1), (97, 1), (151, 1), (153, 1), (165, 1)] | 13 => [(74, 2), (95, 2), (97, 2), (151, 2), (153, 2), (165, 2)] | 14 => [(74, 2), (95, 2), (97, 2), (151, 2), (153, 2), (165, 2)] | 15 => [(74, 4), (95, 4), (97, 4), (151, 4), (153, 4), (165, 4)] | _ => []
  | 9 => match i % 16 with
    | 0 => [(74, 2), (95, 2), (97, 2), (151, 2), (153, 2), (165, 2)] | 1 => [(74, 2), (95, 2), (97, 2), (151, 2), (153, 2), (165, 2)] | 2 => [(90, 1), (91, 1), (98, 2), (154, 2), (155, 1), (162, 2)] | 3 => [(94, 1), (98, 2), (150, 2), (154, 2), (162, 2)] | 4 => [(96, 2), (98, 2), (152, 1), (154, 2), (162, 2)] | 5 => [(98, 1), (99, 1), (147, 1), (154, 1), (162, 1)] | 6 => [(98, 1), (154, 1), (162, 1)] | 7 => [(98, 1), (154, 1), (162, 1)] | 8 => [(98, 2), (154, 2), (162, 2)] | 9 => [(98, 2), (154, 2), (162, 2)] | 10 => [(98, 2), (101, 2), (109, 2), (154, 1)] | 11 => [(98, 2), (105, 1), (154, 2), (162, 2)] | 12 => [(98, 2), (154, 2), (162, 2)] | 13 => [(98, 1)] | 14 => [(98, 1), (154, 1), (162, 1)] | 15 => [(109, 1), (159, 2)] | _ => []
  | 10 => match i % 16 with
    | 0 => [(148, 1), (157, 3), (161, 1), (163, 3), (167, 3), (168, 3)] | 1 => [(152, 1), (157, 6), (163, 6), (166, 2), (167, 6), (168, 6)] | 2 => [(154, 1), (159, 2), (162, 2)] | 3 => [(154, 1), (157, 3), (163, 1)] | 4 => [(157, 3), (163, 3), (167, 3), (168, 3)] | 5 => [(157, 3), (163, 3), (167, 3), (168, 3)] | 6 => [(157, 3), (163, 3), (167, 3), (168, 3)] | 7 => [(162, 1), (163, 2), (167, 2)] | 8 => [(167, 1), (168, 3)] | _ => []
  | _ => []

-- [helper]
def sc_d3ShellVec0 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 1 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 1 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 2 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 3 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 4 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 5 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 6 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 7 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 8 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 9 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def sc_d3ShellVec1 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 24 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 1 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 2 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 3 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 4 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 5 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 6 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 7 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 8 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 9 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def sc_d3ShellVec2 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 144 | 3 => 24 | 4 => 96 | 5 => 192 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 1 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 2 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 3 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 4 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 5 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 6 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 7 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 8 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 9 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def sc_d3ShellVec3 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 576 | 7 => 144 | 8 => 576 | 9 => 576 | 10 => 576 | 11 => 576 | 12 => 144 | 13 => 144 | 14 => 144 | 15 => 24 | _ => 0
  | 1 => match i % 16 with
    | 0 => 192 | 1 => 192 | 2 => 576 | 3 => 192 | 4 => 96 | 5 => 288 | 6 => 192 | 7 => 576 | 8 => 576 | 9 => 192 | 10 => 288 | 11 => 576 | 12 => 576 | 13 => 192 | 14 => 192 | 15 => 0 | _ => 0
  | 2 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 3 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 4 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 5 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 6 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 7 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 8 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 9 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def sc_d3ShellVec4 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 8640 | 7 => 2160 | 8 => 6336 | 9 => 8640 | 10 => 8640 | 11 => 8640 | 12 => 2160 | 13 => 2160 | 14 => 2160 | 15 => 360 | _ => 0
  | 1 => match i % 16 with
    | 0 => 2880 | 1 => 2880 | 2 => 6336 | 3 => 2112 | 4 => 864 | 5 => 3168 | 6 => 2112 | 7 => 8640 | 8 => 8640 | 9 => 2880 | 10 => 4320 | 11 => 8640 | 12 => 8640 | 13 => 2880 | 14 => 2880 | 15 => 1152 | _ => 0
  | 2 => match i % 16 with
    | 0 => 1152 | 1 => 576 | 2 => 1152 | 3 => 1152 | 4 => 576 | 5 => 576 | 6 => 576 | 7 => 1152 | 8 => 576 | 9 => 576 | 10 => 576 | 11 => 288 | 12 => 576 | 13 => 576 | 14 => 576 | 15 => 1152 | _ => 0
  | 3 => match i % 16 with
    | 0 => 1152 | 1 => 576 | 2 => 576 | 3 => 576 | 4 => 1152 | 5 => 1152 | 6 => 576 | 7 => 576 | 8 => 1152 | 9 => 576 | 10 => 576 | 11 => 288 | 12 => 576 | 13 => 576 | 14 => 576 | 15 => 576 | _ => 0
  | 4 => match i % 16 with
    | 0 => 576 | 1 => 192 | 2 => 576 | 3 => 576 | 4 => 96 | 5 => 576 | 6 => 192 | 7 => 192 | 8 => 192 | 9 => 576 | 10 => 288 | 11 => 576 | 12 => 576 | 13 => 288 | 14 => 576 | 15 => 1152 | _ => 0
  | 5 => match i % 16 with
    | 0 => 576 | 1 => 576 | 2 => 576 | 3 => 576 | 4 => 192 | 5 => 576 | 6 => 192 | 7 => 576 | 8 => 192 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 6 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 7 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 8 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 9 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def sc_d3ShellVec5 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 154944 | 7 => 38736 | 8 => 111168 | 9 => 154944 | 10 => 154944 | 11 => 154944 | 12 => 38736 | 13 => 38736 | 14 => 38736 | 15 => 6456 | _ => 0
  | 1 => match i % 16 with
    | 0 => 51648 | 1 => 51648 | 2 => 111168 | 3 => 37056 | 4 => 14976 | 5 => 55584 | 6 => 37056 | 7 => 154944 | 8 => 154944 | 9 => 51648 | 10 => 77472 | 11 => 154944 | 12 => 154944 | 13 => 51648 | 14 => 51648 | 15 => 20736 | _ => 0
  | 2 => match i % 16 with
    | 0 => 20736 | 1 => 10368 | 2 => 20736 | 3 => 20736 | 4 => 10368 | 5 => 10368 | 6 => 8640 | 7 => 20736 | 8 => 10368 | 9 => 10368 | 10 => 10368 | 11 => 4896 | 12 => 10368 | 13 => 10368 | 14 => 10368 | 15 => 21888 | _ => 0
  | 3 => match i % 16 with
    | 0 => 21888 | 1 => 10944 | 2 => 10944 | 3 => 10944 | 4 => 21888 | 5 => 21888 | 6 => 10944 | 7 => 10944 | 8 => 21888 | 9 => 8640 | 10 => 10944 | 11 => 5472 | 12 => 10944 | 13 => 10944 | 14 => 10944 | 15 => 10944 | _ => 0
  | 4 => match i % 16 with
    | 0 => 10944 | 1 => 3648 | 2 => 10944 | 3 => 10944 | 4 => 1824 | 5 => 10944 | 6 => 3648 | 7 => 3648 | 8 => 3648 | 9 => 8640 | 10 => 4320 | 11 => 10944 | 12 => 10944 | 13 => 5472 | 14 => 10944 | 15 => 21888 | _ => 0
  | 5 => match i % 16 with
    | 0 => 10944 | 1 => 10944 | 2 => 10944 | 3 => 10944 | 4 => 3648 | 5 => 10944 | 6 => 3648 | 7 => 10944 | 8 => 3648 | 9 => 576 | 10 => 1152 | 11 => 1152 | 12 => 1152 | 13 => 1152 | 14 => 1152 | 15 => 1152 | _ => 0
  | 6 => match i % 16 with
    | 0 => 576 | 1 => 576 | 2 => 576 | 3 => 1152 | 4 => 1152 | 5 => 576 | 6 => 576 | 7 => 576 | 8 => 288 | 9 => 1152 | 10 => 576 | 11 => 576 | 12 => 288 | 13 => 576 | 14 => 576 | 15 => 1152 | _ => 0
  | 7 => match i % 16 with
    | 0 => 576 | 1 => 1152 | 2 => 576 | 3 => 1152 | 4 => 1152 | 5 => 576 | 6 => 288 | 7 => 1152 | 8 => 576 | 9 => 576 | 10 => 288 | 11 => 576 | 12 => 576 | 13 => 576 | 14 => 576 | 15 => 576 | _ => 0
  | 8 => match i % 16 with
    | 0 => 576 | 1 => 1152 | 2 => 1152 | 3 => 1152 | 4 => 576 | 5 => 1152 | 6 => 1152 | 7 => 1152 | 8 => 576 | 9 => 576 | 10 => 576 | 11 => 576 | 12 => 288 | 13 => 288 | 14 => 576 | 15 => 1152 | _ => 0
  | 9 => match i % 16 with
    | 0 => 576 | 1 => 576 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def sc_d3ShellVec6 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 2826432 | 7 => 706608 | 8 => 2022912 | 9 => 2826432 | 10 => 2826432 | 11 => 2826432 | 12 => 706608 | 13 => 706608 | 14 => 706608 | 15 => 117768 | _ => 0
  | 1 => match i % 16 with
    | 0 => 942144 | 1 => 942144 | 2 => 2022912 | 3 => 674304 | 4 => 272160 | 5 => 1011456 | 6 => 674304 | 7 => 2826432 | 8 => 2826432 | 9 => 942144 | 10 => 1413216 | 11 => 2826432 | 12 => 2826432 | 13 => 942144 | 14 => 942144 | 15 => 377856 | _ => 0
  | 2 => match i % 16 with
    | 0 => 377856 | 1 => 188928 | 2 => 377856 | 3 => 377856 | 4 => 188928 | 5 => 188928 | 6 => 155520 | 7 => 377856 | 8 => 188928 | 9 => 188928 | 10 => 188928 | 11 => 88992 | 12 => 188928 | 13 => 188928 | 14 => 188928 | 15 => 400896 | _ => 0
  | 3 => match i % 16 with
    | 0 => 400896 | 1 => 200448 | 2 => 200448 | 3 => 200448 | 4 => 400896 | 5 => 400896 | 6 => 200448 | 7 => 200448 | 8 => 400896 | 9 => 155520 | 10 => 200448 | 11 => 100224 | 12 => 200448 | 13 => 200448 | 14 => 200448 | 15 => 200448 | _ => 0
  | 4 => match i % 16 with
    | 0 => 200448 | 1 => 66816 | 2 => 200448 | 3 => 200448 | 4 => 33408 | 5 => 200448 | 6 => 66816 | 7 => 66816 | 8 => 66816 | 9 => 155520 | 10 => 77760 | 11 => 200448 | 12 => 200448 | 13 => 100224 | 14 => 200448 | 15 => 400896 | _ => 0
  | 5 => match i % 16 with
    | 0 => 200448 | 1 => 200448 | 2 => 200448 | 3 => 200448 | 4 => 66816 | 5 => 200448 | 6 => 66816 | 7 => 200448 | 8 => 66816 | 9 => 10944 | 10 => 21888 | 11 => 23040 | 12 => 21888 | 13 => 21888 | 14 => 21888 | 15 => 21888 | _ => 0
  | 6 => match i % 16 with
    | 0 => 10944 | 1 => 10944 | 2 => 10368 | 3 => 21888 | 4 => 21888 | 5 => 10944 | 6 => 10944 | 7 => 11520 | 8 => 5760 | 9 => 23040 | 10 => 11520 | 11 => 11520 | 12 => 5760 | 13 => 10944 | 14 => 11520 | 15 => 24192 | _ => 0
  | 7 => match i % 16 with
    | 0 => 12096 | 1 => 24192 | 2 => 12096 | 3 => 24192 | 4 => 24192 | 5 => 12096 | 6 => 6048 | 7 => 24192 | 8 => 12096 | 9 => 12096 | 10 => 6048 | 11 => 12096 | 12 => 12096 | 13 => 12096 | 14 => 12096 | 15 => 12096 | _ => 0
  | 8 => match i % 16 with
    | 0 => 12096 | 1 => 24192 | 2 => 24192 | 3 => 24192 | 4 => 12096 | 5 => 24192 | 6 => 24192 | 7 => 24192 | 8 => 12096 | 9 => 12096 | 10 => 12096 | 11 => 12096 | 12 => 6048 | 13 => 6048 | 14 => 12096 | 15 => 24192 | _ => 0
  | 9 => match i % 16 with
    | 0 => 12096 | 1 => 12096 | 2 => 1152 | 3 => 1152 | 4 => 1152 | 5 => 576 | 6 => 576 | 7 => 576 | 8 => 1152 | 9 => 1152 | 10 => 1152 | 11 => 1152 | 12 => 1152 | 13 => 192 | 14 => 576 | 15 => 288 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def scD3ShellVec (r u : Nat) : Nat :=
  match r with
  | 0 => sc_d3ShellVec0 u
  | 1 => sc_d3ShellVec1 u
  | 2 => sc_d3ShellVec2 u
  | 3 => sc_d3ShellVec3 u
  | 4 => sc_d3ShellVec4 u
  | 5 => sc_d3ShellVec5 u
  | 6 => sc_d3ShellVec6 u
  | _ => 0

def scD3InListValid : Bool :=
  sc_allPow2 (fun v =>
    if v < 169 then
      let inc := sc_d3InList v
      sc_strictAscNat (inc.map Prod.fst) &&
      inc.all (fun p =>
        decide (p.1 < 169) && decide (p.2 > 0) &&
        decide (((sc_d3TransList p.1).filter (fun e => e.2.1 == v)).length = p.2))
    else true) 8 0 &&
  decide (
    scSumPow2 (fun v => if v < 169 then (sc_d3InList v).foldl (fun a p => a + p.2) 0 else 0) 8 0 =
    scSumPow2 (fun u => if u < 169 then (sc_d3TransList u).length else 0) 8 0)

def scD3ShellStepMatches (r : Nat) : Bool :=
  sc_allPow2 (fun v =>
    if v < 169 then
      if v == 0 then decide (scD3ShellVec (r + 1) 0 = 0)
      else
        let kv := (sc_d3RepNat v).1.length
        let tot := (sc_d3InList v).foldl (fun acc p => acc + p.2 * scD3ShellVec r p.1) 0
        decide (kv > 0) && decide (tot % kv = 0) && decide (tot / kv = scD3ShellVec (r + 1) v)
    else true) 8 0

def scD3ShellCountsCheck : Bool :=
  scD3InListValid &&
  decide (scD3ShellVec 0 0 = 1) &&
  sc_allPow2 (fun u => if u < 169 && u > 0 then decide (scD3ShellVec 0 u = 0) else true) 8 0 &&
  scD3ShellStepMatches 0 && scD3ShellStepMatches 1 && scD3ShellStepMatches 2 &&
  scD3ShellStepMatches 3 && scD3ShellStepMatches 4 && scD3ShellStepMatches 5 &&
  decide (scSumPow2 (fun u => if u < 169 then scD3ShellVec 0 u else 0) 8 0 = ballShell 0) &&
  decide (scSumPow2 (fun u => if u < 169 then scD3ShellVec 1 u else 0) 8 0 = ballShell 1) &&
  decide (scSumPow2 (fun u => if u < 169 then scD3ShellVec 2 u else 0) 8 0 = ballShell 2) &&
  decide (scSumPow2 (fun u => if u < 169 then scD3ShellVec 3 u else 0) 8 0 = ballShell 3) &&
  decide (scSumPow2 (fun u => if u < 169 then scD3ShellVec 4 u else 0) 8 0 = ballShell 4) &&
  decide (scSumPow2 (fun u => if u < 169 then scD3ShellVec 5 u else 0) 8 0 = ballShell 5) &&
  decide (scSumPow2 (fun u => if u < 169 then scD3ShellVec 6 u else 0) 8 0 = ballShell 6)

private theorem sc_d3_rep_valid_and_reach_fast :
    (scD3Rep ⟨0, by decide⟩ = ([], [])) ∧
    (sc_allPow2 (fun u => if u < 169 then scIsValidD3State (sc_d3RepNat u) else true) 8 0 = true) ∧
    (sc_allPow2 (fun u =>
      if hu : u < 169 then decide (scD3RunWord ⟨0, by decide⟩ (scD3ReachWord ⟨u, hu⟩) = some ⟨u, hu⟩)
      else true) 8 0 = true) := by
  decide

private theorem sc_d3_rep_distinct_fast :
    sc_allPow2 (fun u =>
      if u < 169 then
        let stU := sc_d3RepNat u
        sc_allPow2 (fun v =>
          if v < 169 then
            if u < v then decide (stU ≠ sc_d3RepNat v) else true
          else true) 8 0
      else true) 8 0 = true := by
  decide

set_option maxHeartbeats 1200000 in
private theorem sc_d3_trans_closed_fast :
    sc_allPow2 (fun u => if u < 169 then sc_d3TransOk u && scD3LumpOk u else true) 8 0 = true := by
  decide

set_option maxHeartbeats 800000 in
private theorem sc_d3_shells_fast : scD3ShellCountsCheck = true := by
  decide

/-- Headline Theorem 2 (Exact `169`-State Depth-3 Cartier-Foata Automaton & Shell Growth `r = 0..6`):
    1. Origin state `scD3Rep 0 = ([], [])`, every representative `scD3Rep u` satisfies `scIsValidD3State`,
       every state is explicitly reachable from state `0` via `scD3ReachWord u`, and all `169` representatives
       are pairwise distinct;
    2. Exact closure under `scStepD3` directly on `adj24`: every upward facet `b ∉ c0(u)` maps under
       `scD3Word u b` identically onto `scD3Rep v`, and every downward facet `b ∈ c0(u)` returns `none`;
    3. Exact `24`-regularity and Depth-1 lumpability onto `ssUpBound` at all `169` states;
    4. Exact zero-remainder shell counts `r = 0..6` matching `ballShell 0..6 = [1, 24, 456, 8376, 153192, 2800344, 51187080]`. -/
theorem thm_sc_depth3_automaton_and_shell_growth :
    (scD3Rep ⟨0, by decide⟩ = ([], [])) ∧
    (∀ u : Fin 169, scIsValidD3State (scD3Rep u) = true) ∧
    (∀ u : Fin 169, scD3RunWord ⟨0, by decide⟩ (scD3ReachWord u) = some u) ∧
    (∀ u v : Fin 169, scD3Rep u = scD3Rep v → u = v) ∧
    (∀ (u : Fin 169) (b : Fin 24),
      (sseMemNat b.val (scD3Rep u).1 = true → scD3Next u b = none) ∧
      (sseMemNat b.val (scD3Rep u).1 = false →
        ∃ v : Fin 169, scD3Next u b = some v ∧
          scMapD3 (scPermApplyFast (scD3PermId u b).val) (scStepD3 (scD3Rep u) b.val) = scD3Rep v)) ∧
    (∀ (pid : Fin 212) (a : Fin 24), scPermApplyFast pid.val a.val = (sseApplyWord (scPermWord pid) a).val) ∧
    (∀ u : Fin 169, scD3LumpOk u.val = true) ∧
    (scD3ShellCountsCheck = true) := by
  refine ⟨sc_d3_rep_valid_and_reach_fast.1, ?_, ?_, ?_, ?_, sc_permFast_eq_sseApplyWord, ?_, sc_d3_shells_fast⟩
  · intro u
    have h := sc_allPow2_sound _ 8 0 sc_d3_rep_valid_and_reach_fast.2.1 u.val (Nat.zero_le _) (by have := u.isLt; omega)
    rw [ite_eq_left u.isLt] at h; exact h
  · intro u
    have h := sc_allPow2_sound _ 8 0 sc_d3_rep_valid_and_reach_fast.2.2 u.val (Nat.zero_le _) (by have := u.isLt; omega)
    rw [dite_eq_left u.isLt] at h; exact of_decide_eq_true h
  · intro u v hEq
    have hLtNe : ∀ x y : Fin 169, x.val < y.val → scD3Rep x ≠ scD3Rep y := by
      intro x y hxy
      have h1 := sc_allPow2_sound _ 8 0 sc_d3_rep_distinct_fast x.val (Nat.zero_le _) (by have := x.isLt; omega)
      rw [ite_eq_left x.isLt] at h1
      have h2 := sc_allPow2_sound _ 8 0 h1 y.val (Nat.zero_le _) (by have := y.isLt; omega)
      rw [ite_eq_left y.isLt, ite_eq_left hxy] at h2
      exact of_decide_eq_true h2
    by_contra hNe
    have hValNe : u.val ≠ v.val := fun h => hNe (Fin.ext h)
    cases Nat.lt_or_gt_of_ne hValNe with
    | inl hlt => exact hLtNe u v hlt hEq
    | inr hgt => exact hLtNe v u hgt hEq.symm
  · intro u b
    have hU := sc_allPow2_sound _ 8 0 sc_d3_trans_closed_fast u.val (Nat.zero_le _) (by have := u.isLt; omega)
    rw [ite_eq_left u.isLt, Bool.and_eq_true] at hU
    have hT := List.all_eq_true.mp hU.1 b (List.mem_finRange b)
    constructor
    · intro hMem
      unfold scD3Rep at hMem
      change (if sseMemNat b.val (sc_d3RepNat u.val).1 then _ else _) = true at hT
      simp only [hMem, ite_true] at hT
      unfold scD3Next
      cases hL : sc_d3Lookup u.val b.val with
      | none => rfl
      | some e => rw [hL] at hT; simp at hT
    · intro hNotMem
      unfold scD3Rep at hNotMem
      change (if sseMemNat b.val (sc_d3RepNat u.val).1 then _ else _) = true at hT
      simp only [hNotMem, Bool.false_eq_true, ite_false] at hT
      cases hL : sc_d3Lookup u.val b.val with
      | none => rw [hL] at hT; simp at hT
      | some e =>
        rw [hL] at hT; dsimp only at hT; simp only [Bool.and_eq_true] at hT
        have hv : e.1 < 169 := of_decide_eq_true hT.1.1
        have hp : e.2 < 212 := of_decide_eq_true hT.1.2
        have hMap : scMapD3 (scPermApplyFast e.2) (scStepD3 (sc_d3RepNat u.val) b.val) = sc_d3RepNat e.1 :=
          of_decide_eq_true hT.2
        refine ⟨⟨e.1, hv⟩, ?_, ?_⟩
        · unfold scD3Next; simp only [hL, dite_eq_left hv]
        · unfold scD3PermId; simp only [hL, dite_eq_left hp]; exact hMap
  · intro u
    have hU := sc_allPow2_sound _ 8 0 sc_d3_trans_closed_fast u.val (Nat.zero_le _) (by have := u.isLt; omega)
    rw [ite_eq_left u.isLt, Bool.and_eq_true] at hU; exact hU.2


/-! ## Section 2: Exact `220`-Flag Upward-End Orbits, `dot4`-Invariant Signature, `Aut`-Invariance & Reciprocity -/

-- [helper]
def scDot4Nat (a b : Nat) : Int :=
  if ha : a < 24 then
    if hb : b < 24 then dot4 (d4RootOf ⟨a, ha⟩) (d4RootOf ⟨b, hb⟩) else 0
  else 0

-- [helper]
def sc_insertInt (x : Int) : List Int → List Int
  | [] => [x]
  | y :: ys => if x ≤ y then x :: y :: ys else y :: sc_insertInt x ys

-- [helper]
def sc_sortIntList : List Int → List Int
  | [] => []
  | x :: xs => sc_insertInt x (sc_sortIntList xs)

-- [helper]
def sc_listIntLe : List Int → List Int → Bool
  | [], _ => true
  | _ :: _, [] => false
  | x :: xs, y :: ys => if x < y then true else if x == y then sc_listIntLe xs ys else false

-- [helper]
def sc_insertIntList (x : List Int) : List (List Int) → List (List Int)
  | [] => [x]
  | y :: ys => if sc_listIntLe x y then x :: y :: ys else y :: sc_insertIntList x ys

-- [helper]
def sc_sortIntListList : List (List Int) → List (List Int)
  | [] => []
  | x :: xs => sc_insertIntList x (sc_sortIntListList xs)

/-- Canonical `dot4`-invariant (hence `W(F_4)`-invariant) signature of a Depth-2 suffix state:
    sorted list of sorted `dot4` inner-product multisets `{r_a · r_x : x ∈ D(w s_a)}` over `a ∈ D(w)`.
    Separates all `19` canonical `sseD2Rep` representatives with zero collisions. -/
def scD2DotSig (st : SseD2StateNat) : List (List Int) :=
  sc_sortIntListList (st.2.map (fun p => sc_sortIntList (p.2.map (fun x => scDot4Nat p.1 x))))

private theorem sc_insertInt_comm (a b : Int) (l : List Int) :
    sc_insertInt a (sc_insertInt b l) = sc_insertInt b (sc_insertInt a l) := by
  induction l with
  | nil =>
    simp only [sc_insertInt]
    by_cases h1 : a ≤ b <;> by_cases h2 : b ≤ a
    · have hab : a = b := le_antisymm h1 h2; subst hab; simp
    · simp [h1, h2]
    · simp [h1, h2]
    · omega
  | cons z zs ih =>
    simp only [sc_insertInt]
    by_cases hbz : b ≤ z <;> by_cases haz : a ≤ z
    · simp only [hbz, haz, ite_true, sc_insertInt]
      by_cases hab : a ≤ b <;> by_cases hba : b ≤ a
      · have hEq : a = b := le_antisymm hab hba; subst hEq; simp
      · simp [hab, hba]
      · simp [hab, hba]
      · omega
    · have hnab : ¬ (a ≤ b) := by omega
      simp [hbz, haz, hnab, sc_insertInt]
    · have hnba : ¬ (b ≤ a) := by omega
      simp [hbz, haz, hnba, sc_insertInt]
    · simp [hbz, haz, sc_insertInt, ih]

private theorem sc_sortIntList_perm {l1 l2 : List Int} (h : l1.Perm l2) :
    sc_sortIntList l1 = sc_sortIntList l2 := by
  induction h with
  | nil => rfl
  | cons x _ ih => simp only [sc_sortIntList, ih]
  | swap x y l => simp only [sc_sortIntList]; exact sc_insertInt_comm y x (sc_sortIntList l)
  | trans _ _ ih1 ih2 => exact ih1.trans ih2

private theorem sc_listIntLe_total (a b : List Int) :
    sc_listIntLe a b = true ∨ sc_listIntLe b a = true := by
  induction a generalizing b with
  | nil => left; rfl
  | cons x xs ih =>
    cases b with
    | nil => right; rfl
    | cons y ys =>
      simp only [sc_listIntLe]
      by_cases hxy : x < y
      · left; simp [hxy]
      · by_cases hyx : y < x
        · right; simp [hyx]
        · have hEq : x = y := by omega
          subst hEq; simp only [lt_irrefl, ite_false, beq_self_eq_true, ite_true]
          exact ih ys

private theorem sc_listIntLe_antisymm (a b : List Int)
    (h1 : sc_listIntLe a b = true) (h2 : sc_listIntLe b a = true) : a = b := by
  induction a generalizing b with
  | nil => cases b with | nil => rfl | cons _ _ => simp [sc_listIntLe] at h2
  | cons x xs ih =>
    cases b with
    | nil => simp [sc_listIntLe] at h1
    | cons y ys =>
      simp only [sc_listIntLe] at h1 h2
      by_cases hxy : x < y
      · have hnyx : ¬ (y < x) := by omega
        have hneq : (y == x) = false := beq_false_of_ne (by omega)
        simp [hnyx, hneq] at h2
      · by_cases hyx : y < x
        · have hneq : (x == y) = false := beq_false_of_ne (by omega)
          simp [hxy, hneq] at h1
        · have hEq : x = y := by omega
          subst hEq
          simp only [lt_irrefl, ite_false, beq_self_eq_true, ite_true] at h1 h2
          rw [ih ys h1 h2]

private theorem sc_listIntLe_trans (a b c : List Int)
    (h1 : sc_listIntLe a b = true) (h2 : sc_listIntLe b c = true) : sc_listIntLe a c = true := by
  induction a generalizing b c with
  | nil => rfl
  | cons x xs ih =>
    cases b with
    | nil => simp [sc_listIntLe] at h1
    | cons y ys =>
      cases c with
      | nil => simp [sc_listIntLe] at h2
      | cons z zs =>
        simp only [sc_listIntLe] at h1 h2 ⊢
        by_cases hxy : x < y
        · by_cases hyz : y < z
          · have hxz : x < z := lt_trans hxy hyz; simp [hxz]
          · by_cases heq : (y == z) = true
            · have hyzEq : y = z := beq_iff_eq.mp heq; subst hyzEq; simp [hxy]
            · simp [hyz, heq] at h2
        · by_cases hxyEq : (x == y) = true
          · have hEq : x = y := beq_iff_eq.mp hxyEq; subst hEq
            simp only [lt_irrefl, ite_false, beq_self_eq_true, ite_true] at h1
            by_cases hyz : x < z
            · simp [hyz]
            · by_cases hyzEq : (x == z) = true
              · simp only [hyz, ite_false, hyzEq, ite_true] at h2 ⊢
                exact ih ys zs h1 h2
              · simp [hyz, hyzEq] at h2
          · simp [hxy, hxyEq] at h1

private theorem sc_insertIntList_comm (a b : List Int) (l : List (List Int)) :
    sc_insertIntList a (sc_insertIntList b l) = sc_insertIntList b (sc_insertIntList a l) := by
  induction l with
  | nil =>
    simp only [sc_insertIntList]
    cases h1 : sc_listIntLe a b <;> cases h2 : sc_listIntLe b a
    · exact absurd (sc_listIntLe_total a b) (by simp [h1, h2])
    · simp
    · simp
    · have hEq := sc_listIntLe_antisymm a b h1 h2; subst hEq; simp
  | cons z zs ih =>
    simp only [sc_insertIntList]
    cases hbz : sc_listIntLe b z <;> cases haz : sc_listIntLe a z
    · simp [sc_insertIntList, hbz, haz, ih]
    · have hba : sc_listIntLe b a = false := by
        cases h : sc_listIntLe b a
        · rfl
        · exact absurd (sc_listIntLe_trans b a z h haz) (by simp [hbz])
      simp [sc_insertIntList, hbz, haz, hba]
    · have hab : sc_listIntLe a b = false := by
        cases h : sc_listIntLe a b
        · rfl
        · exact absurd (sc_listIntLe_trans a b z h hbz) (by simp [haz])
      simp [sc_insertIntList, hbz, haz, hab]
    · simp only [ite_true, sc_insertIntList]
      cases h1 : sc_listIntLe a b <;> cases h2 : sc_listIntLe b a
      · exact absurd (sc_listIntLe_total a b) (by simp [h1, h2])
      · simp [haz]
      · simp [hbz]
      · have hEq := sc_listIntLe_antisymm a b h1 h2; subst hEq; simp

private theorem sc_sortIntListList_perm {l1 l2 : List (List Int)} (h : l1.Perm l2) :
    sc_sortIntListList l1 = sc_sortIntListList l2 := by
  induction h with
  | nil => rfl
  | cons x _ ih => simp only [sc_sortIntListList, ih]
  | swap x y l => simp only [sc_sortIntListList]; exact sc_insertIntList_comm y x (sc_sortIntListList l)
  | trans _ _ ih1 ih2 => exact ih1.trans ih2

private theorem sc_sseInsertNatSorted_perm (x : Nat) (l : List Nat) (hNot : x ∉ l) :
    (sse_insertNatSorted x l).Perm (x :: l) := by
  induction l with
  | nil => exact List.Perm.refl _
  | cons y ys ih =>
    have hNe : x ≠ y := fun h => hNot (h ▸ List.mem_cons_self)
    have hNotYs : x ∉ ys := fun h => hNot (List.mem_cons_of_mem y h)
    simp only [sse_insertNatSorted]
    split_ifs with hlt heq
    · exact List.Perm.refl _
    · exact absurd (beq_iff_eq.mp heq) hNe
    · exact (List.Perm.cons y (ih hNotYs)).trans (List.Perm.swap x y ys)

private theorem sc_sseSortNatList_perm {l : List Nat} (hNd : l.Nodup) :
    (sse_sortNatList l).Perm l := by
  induction l with
  | nil => exact List.Perm.refl _
  | cons x xs ih =>
    rw [List.nodup_cons] at hNd
    have hSub := ih hNd.2
    have hNot : x ∉ sse_sortNatList xs := fun hm => hNd.1 (hSub.subset hm)
    exact (sc_sseInsertNatSorted_perm x _ hNot).trans (List.Perm.cons x hSub)

private theorem sc_sseInsertPairSorted_perm (p : Nat × List Nat) (l : List (Nat × List Nat)) :
    (sse_insertPairSorted p l).Perm (p :: l) := by
  induction l with
  | nil => exact List.Perm.refl _
  | cons q qs ih =>
    simp only [sse_insertPairSorted]
    split_ifs
    · exact List.Perm.refl _
    · exact (List.Perm.cons q ih).trans (List.Perm.swap p q qs)

private theorem sc_sseSortPairList_perm (l : List (Nat × List Nat)) :
    (sse_sortPairList l).Perm l := by
  induction l with
  | nil => exact List.Perm.refl _
  | cons p ps ih =>
    exact (sc_sseInsertPairSorted_perm p _).trans (List.Perm.cons p ih)

private theorem sc_insertD2Pair_perm (p : Nat × SseD2StateNat) (l : List (Nat × SseD2StateNat)) :
    (sc_insertD2Pair p l).Perm (p :: l) := by
  induction l with
  | nil => exact List.Perm.refl _
  | cons q qs ih =>
    simp only [sc_insertD2Pair]
    split_ifs
    · exact List.Perm.refl _
    · exact (List.Perm.cons q ih).trans (List.Perm.swap p q qs)

private theorem sc_sortD2PairList_perm (l : List (Nat × SseD2StateNat)) :
    (sc_sortD2PairList l).Perm l := by
  induction l with
  | nil => exact List.Perm.refl _
  | cons p ps ih =>
    exact (sc_insertD2Pair_perm p _).trans (List.Perm.cons p ih)

private theorem sc_dot4_eq_two_iff :
    ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = 2 ↔ x = y := by
  decide

private theorem sc_dot4_pres_inj (π : Fin 24 → Fin 24)
    (hDot : ∀ x y : Fin 24, dot4 (d4RootOf (π x)) (d4RootOf (π y)) = dot4 (d4RootOf x) (d4RootOf y)) :
    Function.Injective π := by
  intro x y hxy
  have h1 : dot4 (d4RootOf (π x)) (d4RootOf (π y)) = 2 := by rw [hxy]; exact (sc_dot4_eq_two_iff _ _).mpr rfl
  rw [hDot x y] at h1
  exact (sc_dot4_eq_two_iff x y).mp h1

private theorem sc_validClique_props (xs : List Nat) (h : sseIsValidCliqueNat xs = true) :
    (∀ a ∈ xs, a < 24) ∧ xs.Nodup := by
  unfold sseIsValidCliqueNat at h
  simp only [Bool.and_eq_true] at h
  have hLt : ∀ a ∈ xs, a < 24 := fun a ha => of_decide_eq_true (List.all_eq_true.mp h.1 a ha)
  refine ⟨hLt, ?_⟩
  rcases xs with _ | ⟨a, _ | ⟨b, _ | ⟨c, _ | ⟨d, rest⟩⟩⟩⟩
  · exact List.nodup_nil
  · exact List.nodup_singleton a
  · simp only [Bool.and_eq_true] at h
    have hab : a < b := of_decide_eq_true h.2.1
    simp [List.nodup_cons, Nat.ne_of_lt hab]
  · simp only [Bool.and_eq_true] at h
    have hab : a < b := of_decide_eq_true h.2.1.1.1.1
    have hbc : b < c := of_decide_eq_true h.2.1.1.1.2
    simp [List.nodup_cons, Nat.ne_of_lt hab, Nat.ne_of_lt hbc, Nat.ne_of_lt (Nat.lt_trans hab hbc)]
  · simp at h

private theorem sc_d2DotSig_map_eq (π : Fin 24 → Fin 24)
    (hDot : ∀ x y : Fin 24, dot4 (d4RootOf (π x)) (d4RootOf (π y)) = dot4 (d4RootOf x) (d4RootOf y))
    (st : SseD2StateNat) (hVal : sseIsValidD2State st = true) :
    scD2DotSig (scMapD2 (scLiftFin24 π) st) = scD2DotSig st := by
  have hInj : Function.Injective π := sc_dot4_pres_inj π hDot
  unfold sseIsValidD2State at hVal
  simp only [Bool.and_eq_true] at hVal
  have hC0Props := sc_validClique_props st.1 hVal.1.1
  have hKeys : st.2.map Prod.fst = st.1 := of_decide_eq_true hVal.1.2
  have hPairProps : ∀ p ∈ st.2, p.1 < 24 ∧ (∀ x ∈ p.2, x < 24) ∧ p.2.Nodup := by
    intro p hp
    have h1 : p.1 ∈ st.1 := hKeys ▸ List.mem_map_of_mem hp
    have h2 := List.all_eq_true.mp hVal.2 p hp
    simp only [Bool.and_eq_true] at h2
    have h3 := sc_validClique_props p.2 h2.1.1
    exact ⟨hC0Props.1 p.1 h1, h3.1, h3.2⟩
  have hLiftInj : ∀ a b : Nat, a < 24 → b < 24 → scLiftFin24 π a = scLiftFin24 π b → a = b := by
    intro a b ha hb heq
    unfold scLiftFin24 at heq; rw [dite_eq_left ha, dite_eq_left hb] at heq
    exact congrArg Fin.val (hInj (Fin.ext heq))
  have hDotLift : ∀ a b : Nat, a < 24 → b < 24 →
      scDot4Nat (scLiftFin24 π a) (scLiftFin24 π b) = scDot4Nat a b := by
    intro a b ha hb
    unfold scLiftFin24 scDot4Nat
    simp only [dite_eq_left ha, dite_eq_left hb, dite_eq_left (π ⟨a, ha⟩).isLt, dite_eq_left (π ⟨b, hb⟩).isLt]
    exact hDot ⟨a, ha⟩ ⟨b, hb⟩
  unfold scD2DotSig scMapD2
  dsimp only
  have hPerm1 : (sse_sortPairList (st.2.map (fun p => (scLiftFin24 π p.1, sse_sortNatList (p.2.map (scLiftFin24 π)))))).Perm
      (st.2.map (fun p => (scLiftFin24 π p.1, sse_sortNatList (p.2.map (scLiftFin24 π))))) :=
    sc_sseSortPairList_perm _
  rw [sc_sortIntListList_perm (hPerm1.map _), List.map_map]
  congr 1
  refine List.map_congr_left fun p hp => ?_
  obtain ⟨hp1, hp2Lt, hp2Nd⟩ := hPairProps p hp
  have hMapNd : (p.2.map (scLiftFin24 π)).Nodup := by
    have hAux : ∀ l : List Nat, (∀ x ∈ l, x < 24) → l.Nodup → (l.map (scLiftFin24 π)).Nodup := by
      intro l; induction l with
      | nil => intro _ _; exact List.nodup_nil
      | cons a as ih =>
        intro hL hN
        rw [List.nodup_cons] at hN
        rw [List.map_cons, List.nodup_cons]
        refine ⟨?_, ih (fun x hx => hL x (List.mem_cons_of_mem a hx)) hN.2⟩
        intro hMem
        obtain ⟨b, hb, hEq⟩ := List.mem_map.mp hMem
        have hba := hLiftInj b a (hL b (List.mem_cons_of_mem a hb)) (hL a List.mem_cons_self) hEq
        exact hN.1 (hba ▸ hb)
    exact hAux p.2 hp2Lt hp2Nd
  have hInnerPerm := sc_sseSortNatList_perm hMapNd
  simp only [Function.comp_apply]
  rw [sc_sortIntList_perm (hInnerPerm.map _), List.map_map]
  congr 1
  refine List.map_congr_left fun x hx => ?_
  exact hDotLift p.1 x hp1 (hp2Lt x hx)

private theorem sc_d2DotSig_reps_injective :
    ∀ d1 d2 : Fin 19, scD2DotSig (sseD2Rep d1) = scD2DotSig (sseD2Rep d2) → d1 = d2 := by
  decide

private theorem sc_d2Reps_valid :
    ∀ d : Fin 19, sseIsValidD2State (sseD2Rep d) = true := by
  decide

private theorem sc_d2Reps_noniso (π : Fin 24 → Fin 24)
    (hDot : ∀ x y : Fin 24, dot4 (d4RootOf (π x)) (d4RootOf (π y)) = dot4 (d4RootOf x) (d4RootOf y))
    (d1 d2 : Fin 19) (hEq : scMapD2 (scLiftFin24 π) (sseD2Rep d1) = sseD2Rep d2) :
    d1 = d2 := by
  apply sc_d2DotSig_reps_injective
  have hSig := sc_d2DotSig_map_eq π hDot (sseD2Rep d1) (sc_d2Reps_valid d1)
  rw [hEq] at hSig
  exact hSig.symm

-- [helper]
def sc_d3DownFlagList (i : Nat) : List (Nat × Nat × Nat × Nat) :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [] | 1 => [(0, 0, 0, 0)] | 2 => [(0, 1, 1, 65)] | 3 => [(0, 2, 1, 148)] | 4 => [(0, 3, 1, 1), (4, 3, 1, 0)] | 5 => [(0, 4, 1, 130)] | 6 => [(0, 5, 2, 76)] | 7 => [(0, 6, 2, 148)] | 8 => [(0, 7, 4, 55), (4, 8, 2, 0)] | 9 => [(0, 9, 2, 26), (4, 10, 5, 7)] | 10 => [(0, 11, 2, 143)] | 11 => [(0, 12, 2, 136)] | 12 => [(0, 13, 2, 86)] | 13 => [(0, 14, 2, 98)] | 14 => [(0, 15, 3, 65)] | 15 => [(0, 16, 3, 148)] | _ => []
  | 1 => match i % 16 with
    | 0 => [(0, 17, 3, 1), (4, 18, 5, 2)] | 1 => [(0, 19, 3, 130)] | 2 => [(0, 20, 4, 118)] | 3 => [(0, 21, 4, 193)] | 4 => [(0, 22, 4, 4), (4, 22, 4, 2), (8, 22, 4, 0)] | 5 => [(0, 23, 4, 167)] | 6 => [(0, 24, 4, 64), (4, 25, 5, 43)] | 7 => [(0, 26, 5, 73)] | 8 => [(0, 27, 5, 96)] | 9 => [(0, 28, 5, 162)] | 10 => [(0, 29, 5, 1), (4, 29, 5, 0)] | 11 => [(0, 30, 5, 151)] | 12 => [(0, 31, 5, 157)] | 13 => [(0, 32, 5, 184)] | 14 => [(0, 33, 5, 136)] | 15 => [(0, 34, 6, 76), (4, 35, 2, 0)] | _ => []
  | 2 => match i % 16 with
    | 0 => [(0, 36, 6, 127)] | 1 => [(0, 37, 6, 211)] | 2 => [(0, 38, 6, 55), (4, 39, 7, 0)] | 3 => [(0, 40, 6, 154)] | 4 => [(0, 41, 6, 208)] | 5 => [(0, 42, 11, 4), (4, 43, 6, 2), (8, 44, 4, 0)] | 6 => [(0, 45, 6, 11), (4, 46, 9, 17), (8, 45, 6, 5)] | 7 => [(0, 47, 6, 186)] | 8 => [(0, 48, 6, 194)] | 9 => [(0, 49, 6, 83), (4, 50, 10, 46)] | 10 => [(0, 51, 6, 71), (4, 52, 5, 43)] | 11 => [(0, 53, 6, 75), (4, 53, 6, 68)] | 12 => [(0, 54, 6, 128)] | 13 => [(0, 55, 6, 86), (4, 56, 2, 0)] | 14 => [(0, 57, 6, 118)] | 15 => [(0, 58, 7, 97)] | _ => []
  | 3 => match i % 16 with
    | 0 => [(0, 59, 7, 108)] | 1 => [(0, 60, 7, 190)] | 2 => [(0, 61, 7, 41), (4, 62, 8, 7)] | 3 => [(0, 63, 7, 164)] | 4 => [(0, 64, 7, 171)] | 5 => [(0, 65, 10, 1), (4, 66, 7, 22)] | 6 => [(0, 67, 11, 55), (4, 68, 7, 19)] | 7 => [(0, 69, 7, 185)] | 8 => [(0, 70, 7, 143)] | 9 => [(0, 71, 9, 75), (4, 72, 7, 34)] | 10 => [(0, 73, 7, 179)] | 11 => [(0, 74, 7, 53), (4, 74, 7, 44)] | 12 => [(0, 75, 7, 170)] | 13 => [(0, 76, 7, 86)] | 14 => [(0, 77, 7, 106)] | 15 => [(0, 78, 8, 73)] | _ => []
  | 4 => match i % 16 with
    | 0 => [(0, 79, 8, 109)] | 1 => [(0, 80, 8, 162)] | 2 => [(0, 81, 10, 12), (4, 82, 8, 0)] | 3 => [(0, 83, 8, 151)] | 4 => [(0, 84, 8, 4), (4, 84, 8, 2)] | 5 => [(0, 85, 8, 130)] | 6 => [(0, 86, 8, 184)] | 7 => [(0, 87, 11, 64), (4, 88, 8, 43)] | 8 => [(0, 89, 8, 136)] | 9 => [(0, 90, 9, 138)] | 10 => [(0, 91, 9, 187)] | 11 => [(0, 92, 10, 65)] | 12 => [(0, 93, 10, 107)] | 13 => [(0, 94, 10, 176)] | 14 => [(0, 95, 10, 164)] | 15 => [(0, 96, 10, 144)] | _ => []
  | 5 => match i % 16 with
    | 0 => [(0, 97, 10, 156)] | 1 => [(0, 98, 10, 74)] | 2 => [(0, 99, 11, 65), (4, 100, 2, 0)] | 3 => [(0, 101, 11, 118)] | 4 => [(0, 102, 11, 201)] | 5 => [(0, 103, 11, 128)] | 6 => [(0, 104, 11, 193)] | 7 => [(0, 105, 11, 179)] | 8 => [(0, 106, 11, 71), (4, 107, 5, 43)] | 9 => [(0, 108, 6, 11), (4, 109, 12, 31), (8, 108, 6, 5)] | 10 => [(0, 110, 12, 87), (4, 111, 7, 34)] | 11 => [(0, 112, 13, 55), (4, 113, 7, 0)] | 12 => [(0, 114, 6, 11), (4, 115, 12, 17), (8, 116, 14, 5)] | 13 => [(0, 117, 12, 94), (4, 118, 7, 34)] | 14 => [(0, 119, 12, 165)] | 15 => [(0, 120, 12, 195)] | _ => []
  | 6 => match i % 16 with
    | 0 => [(0, 121, 12, 166)] | 1 => [(0, 122, 12, 204)] | 2 => [(0, 123, 13, 11), (4, 124, 12, 30), (8, 124, 12, 21)] | 3 => [(0, 125, 12, 86), (4, 126, 15, 34)] | 4 => [(0, 127, 12, 152)] | 5 => [(0, 128, 6, 11), (4, 129, 12, 44), (8, 128, 6, 5)] | 6 => [(0, 130, 12, 154)] | 7 => [(0, 131, 13, 83), (4, 132, 10, 46)] | 8 => [(0, 133, 11, 4), (4, 134, 13, 2), (8, 133, 11, 1)] | 9 => [(0, 135, 13, 138)] | 10 => [(0, 136, 13, 208)] | 11 => [(0, 137, 13, 167)] | 12 => [(0, 138, 13, 187)] | 13 => [(0, 139, 6, 75), (4, 140, 13, 68)] | 14 => [(0, 141, 13, 118)] | 15 => [(0, 142, 14, 76), (4, 143, 2, 0)] | _ => []
  | 7 => match i % 16 with
    | 0 => [(0, 144, 14, 71), (4, 145, 5, 43)] | 1 => [(0, 146, 14, 138)] | 2 => [(0, 147, 14, 211)] | 3 => [(0, 148, 14, 55), (4, 149, 15, 0)] | 4 => [(0, 150, 14, 154)] | 5 => [(0, 151, 14, 193)] | 6 => [(0, 152, 14, 4), (4, 152, 14, 2), (8, 153, 4, 0)] | 7 => [(0, 154, 14, 179)] | 8 => [(0, 155, 14, 194)] | 9 => [(0, 156, 14, 83), (4, 157, 16, 46)] | 10 => [(0, 158, 14, 75), (4, 158, 14, 68)] | 11 => [(0, 159, 14, 128)] | 12 => [(0, 160, 14, 86), (4, 161, 2, 0)] | 13 => [(0, 162, 14, 118)] | 14 => [(0, 163, 15, 73)] | 15 => [(0, 164, 15, 137)] | _ => []
  | 8 => match i % 16 with
    | 0 => [(0, 165, 15, 203)] | 1 => [(0, 166, 15, 26), (4, 167, 16, 0)] | 2 => [(0, 168, 15, 164)] | 3 => [(0, 169, 15, 178)] | 4 => [(0, 170, 15, 53), (4, 170, 15, 44)] | 5 => [(0, 171, 15, 144)] | 6 => [(0, 172, 15, 171)] | 7 => [(0, 173, 15, 108)] | 8 => [(0, 174, 15, 107)] | 9 => [(0, 175, 15, 116)] | 10 => [(0, 176, 16, 88)] | 11 => [(0, 177, 16, 117)] | 12 => [(0, 178, 16, 176)] | 13 => [(0, 179, 16, 12), (4, 179, 16, 8)] | 14 => [(0, 180, 16, 164)] | 15 => [(0, 181, 16, 144)] | _ => []
  | 9 => match i % 16 with
    | 0 => [(0, 182, 16, 156)] | 1 => [(0, 183, 16, 85)] | 2 => [(0, 184, 6, 11), (4, 185, 17, 17), (8, 186, 14, 5)] | 3 => [(0, 187, 17, 86), (4, 188, 15, 34)] | 4 => [(0, 189, 17, 93), (4, 190, 15, 34)] | 5 => [(0, 191, 14, 24), (4, 192, 17, 28), (8, 191, 14, 13)] | 6 => [(0, 193, 17, 153)] | 7 => [(0, 194, 17, 202)] | 8 => [(0, 195, 17, 166)] | 9 => [(0, 196, 17, 195)] | 10 => [(0, 197, 13, 11), (4, 198, 12, 30), (8, 199, 17, 21)] | 11 => [(0, 200, 17, 87), (4, 201, 7, 34)] | 12 => [(0, 202, 17, 154)] | 13 => [(0, 203, 17, 52), (4, 203, 17, 42), (8, 203, 17, 33)] | 14 => [(0, 204, 17, 138)] | 15 => [(0, 205, 13, 75), (4, 205, 13, 68)] | _ => []
  | 10 => match i % 16 with
    | 0 => [(0, 206, 14, 24), (4, 207, 18, 16), (8, 206, 14, 13)] | 1 => [(0, 208, 18, 87), (4, 209, 15, 34)] | 2 => [(0, 210, 13, 11), (4, 211, 17, 30), (8, 211, 17, 21)] | 3 => [(0, 212, 17, 52), (4, 212, 17, 42), (8, 213, 18, 3)] | 4 => [(0, 214, 18, 153)] | 5 => [(0, 215, 18, 187)] | 6 => [(0, 216, 18, 138)] | 7 => [(0, 217, 17, 52), (4, 218, 18, 7), (8, 218, 18, 3)] | 8 => [(0, 219, 18, 11), (4, 219, 18, 7), (8, 219, 18, 3)] | _ => []
  | _ => []

-- [helper]
def sc_d3FlagOwnerNat (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 1 | 1 => 2 | 2 => 3 | 3 => 4 | 4 => 5 | 5 => 6 | 6 => 7 | 7 => 8 | 8 => 8 | 9 => 9 | 10 => 9 | 11 => 10 | 12 => 11 | 13 => 12 | 14 => 13 | 15 => 14 | _ => 0
  | 1 => match i % 16 with
    | 0 => 15 | 1 => 16 | 2 => 16 | 3 => 17 | 4 => 18 | 5 => 19 | 6 => 20 | 7 => 21 | 8 => 22 | 9 => 22 | 10 => 23 | 11 => 24 | 12 => 25 | 13 => 26 | 14 => 27 | 15 => 28 | _ => 0
  | 2 => match i % 16 with
    | 0 => 29 | 1 => 30 | 2 => 31 | 3 => 31 | 4 => 32 | 5 => 33 | 6 => 34 | 7 => 34 | 8 => 35 | 9 => 36 | 10 => 37 | 11 => 37 | 12 => 37 | 13 => 38 | 14 => 38 | 15 => 39 | _ => 0
  | 3 => match i % 16 with
    | 0 => 40 | 1 => 41 | 2 => 41 | 3 => 42 | 4 => 42 | 5 => 43 | 6 => 44 | 7 => 45 | 8 => 45 | 9 => 46 | 10 => 47 | 11 => 48 | 12 => 49 | 13 => 50 | 14 => 50 | 15 => 51 | _ => 0
  | 4 => match i % 16 with
    | 0 => 52 | 1 => 53 | 2 => 53 | 3 => 54 | 4 => 54 | 5 => 55 | 6 => 56 | 7 => 57 | 8 => 57 | 9 => 58 | 10 => 59 | 11 => 60 | 12 => 61 | 13 => 62 | 14 => 63 | 15 => 64 | _ => 0
  | 5 => match i % 16 with
    | 0 => 65 | 1 => 66 | 2 => 66 | 3 => 67 | 4 => 68 | 5 => 69 | 6 => 70 | 7 => 71 | 8 => 71 | 9 => 72 | 10 => 73 | 11 => 74 | 12 => 75 | 13 => 76 | 14 => 77 | 15 => 78 | _ => 0
  | 6 => match i % 16 with
    | 0 => 79 | 1 => 80 | 2 => 81 | 3 => 82 | 4 => 82 | 5 => 83 | 6 => 84 | 7 => 85 | 8 => 86 | 9 => 87 | 10 => 88 | 11 => 88 | 12 => 89 | 13 => 89 | 14 => 90 | 15 => 90 | _ => 0
  | 7 => match i % 16 with
    | 0 => 91 | 1 => 91 | 2 => 92 | 3 => 92 | 4 => 92 | 5 => 93 | 6 => 93 | 7 => 94 | 8 => 95 | 9 => 96 | 10 => 97 | 11 => 98 | 12 => 98 | 13 => 99 | 14 => 99 | 15 => 100 | _ => 0
  | 8 => match i % 16 with
    | 0 => 101 | 1 => 101 | 2 => 102 | 3 => 103 | 4 => 103 | 5 => 104 | 6 => 104 | 7 => 105 | 8 => 106 | 9 => 107 | 10 => 108 | 11 => 109 | 12 => 109 | 13 => 110 | 14 => 111 | 15 => 111 | _ => 0
  | 9 => match i % 16 with
    | 0 => 112 | 1 => 112 | 2 => 113 | 3 => 114 | 4 => 115 | 5 => 115 | 6 => 116 | 7 => 117 | 8 => 118 | 9 => 118 | 10 => 119 | 11 => 120 | 12 => 121 | 13 => 121 | 14 => 122 | 15 => 123 | _ => 0
  | 10 => match i % 16 with
    | 0 => 124 | 1 => 124 | 2 => 125 | 3 => 126 | 4 => 127 | 5 => 128 | 6 => 129 | 7 => 129 | 8 => 130 | 9 => 131 | 10 => 132 | 11 => 133 | 12 => 134 | 13 => 135 | 14 => 136 | 15 => 137 | _ => 0
  | 11 => match i % 16 with
    | 0 => 138 | 1 => 139 | 2 => 140 | 3 => 141 | 4 => 142 | 5 => 143 | 6 => 144 | 7 => 145 | 8 => 146 | 9 => 146 | 10 => 146 | 11 => 147 | 12 => 147 | 13 => 148 | 14 => 148 | 15 => 149 | _ => 0
  | 12 => match i % 16 with
    | 0 => 149 | 1 => 150 | 2 => 151 | 3 => 152 | 4 => 153 | 5 => 154 | 6 => 154 | 7 => 154 | 8 => 155 | 9 => 155 | 10 => 156 | 11 => 157 | 12 => 158 | 13 => 159 | 14 => 160 | 15 => 160 | _ => 0
  | 13 => match i % 16 with
    | 0 => 161 | 1 => 161 | 2 => 162 | 3 => 162 | 4 => 163 | 5 => 163 | 6 => 164 | 7 => 165 | 8 => 166 | 9 => 167 | 10 => 167 | 11 => 168 | _ => 0
  | _ => 0

/-- Certified downward flag id `[St_3(v), a]_{W(F_4)} ∈ Fin 220` for `a ∈ c0(v)`. -/
def scD3DownFlag (v : Fin 169) (a : Fin 24) : Option (Fin 220) :=
  match (sc_d3DownFlagList v.val).find? (fun p => p.1 == a.val) with
  | some p => if h : p.2.1 < 220 then some ⟨p.2.1, h⟩ else none
  | none => none

/-- Certified Depth-2 isomorphism class `Fin 19` of `downs2(v, a)` (unique `Aut`-invariant distinguishing all flags at `v`!). -/
def scD3DownD2Class (v : Fin 169) (a : Fin 24) : Option (Fin 19) :=
  match (sc_d3DownFlagList v.val).find? (fun p => p.1 == a.val) with
  | some p => if h : p.2.2.1 < 19 then some ⟨p.2.2.1, h⟩ else none
  | none => none

/-- Explicit `W(F_4)` canonicalizing permutation id mapping `downs2(v, a)` onto `sseD2Rep (scD3DownD2Class v a)`. -/
def scD3DownD2PermId (v : Fin 169) (a : Fin 24) : Fin 212 :=
  match (sc_d3DownFlagList v.val).find? (fun p => p.1 == a.val) with
  | some p => if h : p.2.2.2 < 212 then ⟨p.2.2.2, h⟩ else ⟨0, by decide⟩
  | none => ⟨0, by decide⟩

/-- Certified upward flag id `[St_3(v), p(b)]_{W(F_4)} ∈ Fin 220` from lower endpoint `(u, b)`. -/
def scD3UpFlag (u : Fin 169) (b : Fin 24) : Option (Fin 220) :=
  match scD3Next u b with
  | none => none
  | some v => scD3DownFlag v (sseApplyWord (scD3Word u b) b)

/-- Unique owner state `scD3FlagOwner e : Fin 169` for each of the `220` flags. -/
def scD3FlagOwner (e : Fin 220) : Fin 169 :=
  let o := sc_d3FlagOwnerNat e.val
  if h : o < 169 then ⟨o, h⟩ else ⟨0, by decide⟩

/-- Exact downward multiplicity `B_{u, e}` of flag `e` at Depth-3 state `u`. -/
def scD3DownMult (u : Fin 169) (e : Fin 220) : Nat :=
  (sc_d3DownFlagList u.val).foldl (fun acc p => if p.2.1 == e.val then acc + 1 else acc) 0

/-- Exact flag index extracted from a transition entry `(b, v, pid)`. -/
def sc_d3TransFlag (t : Nat × Nat × Nat) : Nat :=
  let pb := scPermApplyFast t.2.2 t.1
  match (sc_d3DownFlagList t.2.1).find? (fun p => p.1 == pb) with
  | some p => p.2.1
  | none => 220

/-- Exact upward multiplicity `A_{u, e}` of flag `e` at Depth-3 state `u`. -/
def scD3UpMult (u : Fin 169) (e : Fin 220) : Nat :=
  (sc_d3TransList u.val).foldl (fun acc t => if sc_d3TransFlag t == e.val then acc + 1 else acc) 0

private def sc_d3FlagStateOk (v : Nat) : Bool :=
  let st := sc_d3RepNat v
  let df := sc_d3DownFlagList v
  (List.finRange 24).all (fun a =>
    match df.find? (fun p => p.1 == a.val) with
    | none => !(sseMemNat a.val st.1)
    | some p =>
      sseMemNat a.val st.1 &&
      decide (p.2.1 < 220) &&
      decide (sc_d3FlagOwnerNat p.2.1 = v) &&
      decide (p.2.2.1 < 19) &&
      decide (p.2.2.2 < 212) &&
      match st.2.find? (fun q => q.1 == a.val) with
      | none => false
      | some q =>
        if hd2 : p.2.2.1 < 19 then
          decide (scMapD2 (scPermApplyFast p.2.2.2) q.2 = sseD2Rep ⟨p.2.2.1, hd2⟩)
        else false) &&
  df.all (fun p1 => df.all (fun p2 =>
    !(p1.2.2.1 == p2.2.2.1) || (p1.2.1 == p2.2.1))) &&
  (List.finRange 24).all (fun b =>
    match sc_d3Lookup v b.val with
    | none => sseMemNat b.val st.1
    | some t =>
      let pb := scPermApplyFast t.2 b.val
      match (sc_d3DownFlagList t.1).find? (fun p => p.1 == pb) with
      | none => false
      | some p => decide (p.2.1 < 220) && decide (sc_d3FlagOwnerNat p.2.1 = t.1)) &&
  decide (df.length + (sc_d3TransList v).length = 24)

private theorem sc_d3_flags_and_rec_fast :
    (sc_allPow2 (fun v => if v < 169 then sc_d3FlagStateOk v else true) 8 0 = true) ∧
    (sc_allPow2 (fun e =>
      if e < 220 then
        let o := sc_d3FlagOwnerNat e
        decide (o < 169) && decide (0 < ((sc_d3DownFlagList o).filter (fun p => p.2.1 == e)).length)
      else true) 8 0 = true) := by
  decide

private theorem sc_sseMemNat_iff (x : Nat) (l : List Nat) : sseMemNat x l = true ↔ x ∈ l := by
  induction l with
  | nil => simp [sseMemNat]
  | cons a as ih => simp [sseMemNat, ih]

private theorem sc_mapD2_congr (f g : Nat → Nat) (st : SseD2StateNat)
    (hC0 : ∀ x ∈ st.1, f x = g x)
    (hDn : ∀ p ∈ st.2, f p.1 = g p.1 ∧ ∀ x ∈ p.2, f x = g x) :
    scMapD2 f st = scMapD2 g st := by
  unfold scMapD2
  have h1 : st.1.map f = st.1.map g := List.map_congr_left hC0
  have h2 : st.2.map (fun p => (f p.1, sse_sortNatList (p.2.map f))) =
      st.2.map (fun p => (g p.1, sse_sortNatList (p.2.map g))) := by
    refine List.map_congr_left fun p hp => ?_
    obtain ⟨hP1, hP2⟩ := hDn p hp
    rw [hP1, List.map_congr_left hP2]
  rw [h1, h2]

private theorem sc_d2State_all_lt24 (st : SseD2StateNat) (hVal : sseIsValidD2State st = true) :
    (∀ x ∈ st.1, x < 24) ∧ (∀ p ∈ st.2, p.1 < 24 ∧ ∀ x ∈ p.2, x < 24) := by
  unfold sseIsValidD2State at hVal; simp only [Bool.and_eq_true] at hVal
  have hC0 := (sc_validClique_props st.1 hVal.1.1).1
  have hKeys : st.2.map Prod.fst = st.1 := of_decide_eq_true hVal.1.2
  refine ⟨hC0, fun p hp => ?_⟩
  have hp1 : p.1 < 24 := hC0 p.1 (hKeys ▸ List.mem_map_of_mem hp)
  have h2 := List.all_eq_true.mp hVal.2 p hp; simp only [Bool.and_eq_true] at h2
  exact ⟨hp1, (sc_validClique_props p.2 h2.1.1).1⟩

private theorem sc_find_unique_key {α : Type} (l : List (Nat × α)) (hNd : (l.map Prod.fst).Nodup)
    (k : Nat) (v : α) (hMem : (k, v) ∈ l) : l.find? (fun p => p.1 == k) = some (k, v) := by
  induction l with
  | nil => cases hMem
  | cons p ps ih =>
    rw [List.map_cons, List.nodup_cons] at hNd
    simp only [List.find?]
    cases List.mem_cons.mp hMem with
    | inl hEq =>
      subst hEq; simp
    | inr hIn =>
      have hNe : p.1 ≠ k := fun h => hNd.1 (h ▸ List.mem_map_of_mem hIn)
      have hB : (p.1 == k) = false := beq_false_of_ne hNe
      simp only [hB]
      exact ih hNd.2 hIn

/-- Headline Theorem 3 (Exact `220`-Flag Unique Ownership, Explicit `scMapD2` Link, Pairwise `sseD2Rep`
    Non-Isomorphism, Unconditional `Aut(scD3Rep v)`-Invariance & Reciprocity):
    1. Every downward generator `a ∈ c0(v)` carries a unique flag `e ∈ Fin 220` owned exclusively by `v`,
       and all `220` flags are realized with strictly positive downward multiplicity;
    2. **Explicit `scMapD2` canonicalization link:** whenever `scD3DownD2Class v a = some d`, the downward
       subtree `downs2(v, a)` maps explicitly via the certified `W(F_4)` word `scD3DownD2PermId v a` onto
       `sseD2Rep d`;
    3. **Pairwise `W(F_4)` / `dot4`-automorphism non-isomorphism of all `19` `sseD2Rep` representatives:**
       no `dot4`-preserving map `π : Fin 24 → Fin 24` maps `sseD2Rep d1` to `sseD2Rep d2` for `d1 ≠ d2`;
    4. **Unconditional `Aut(scD3Rep v)`-invariance (matching `Vibe.SpectralSharpExt`):** for EVERY state
       `v : Fin 169` and EVERY `dot4`-preserving map `π : Fin 24 → Fin 24` fixing `scD3Rep v` under `scMapD3`,
       `scD3DownFlag v (π a) = scD3DownFlag v a` for ALL `a : Fin 24`!
    5. **Exact directed-edge reciprocity:** for every upward transition `(u, b) → v`, `scD3UpFlag u b = some e`
       matches `scD3DownFlag v (sseApplyWord (scD3Word u b) b) = some e` with owner `v`, and
       `down + up = 24` at all `169` states. -/
theorem thm_sc_depth3_220_flags_and_reciprocity :
    (∀ (v : Fin 169) (a : Fin 24) (e : Fin 220), scD3DownFlag v a = some e → scD3FlagOwner e = v) ∧
    (∀ e : Fin 220, 0 < ((sc_d3DownFlagList (scD3FlagOwner e).val).filter (fun p => p.2.1 == e.val)).length) ∧
    (∀ (v : Fin 169) (a : Fin 24) (d : Fin 19),
      scD3DownD2Class v a = some d →
      ∃ q : Nat × SseD2StateNat,
        (scD3Rep v).2.find? (fun p => p.1 == a.val) = some q ∧
        scMapD2 (scPermApplyFast (scD3DownD2PermId v a).val) q.2 = sseD2Rep d) ∧
    (∀ (π : Fin 24 → Fin 24),
      (∀ x y : Fin 24, dot4 (d4RootOf (π x)) (d4RootOf (π y)) = dot4 (d4RootOf x) (d4RootOf y)) →
      ∀ d1 d2 : Fin 19, scMapD2 (scLiftFin24 π) (sseD2Rep d1) = sseD2Rep d2 → d1 = d2) ∧
    (∀ (v : Fin 169) (π : Fin 24 → Fin 24),
      (∀ x y : Fin 24, dot4 (d4RootOf (π x)) (d4RootOf (π y)) = dot4 (d4RootOf x) (d4RootOf y)) →
      scMapD3 (scLiftFin24 π) (scD3Rep v) = scD3Rep v →
      ∀ a : Fin 24, scD3DownFlag v (π a) = scD3DownFlag v a) ∧
    (∀ (u : Fin 169) (b : Fin 24) (v : Fin 169),
      scD3Next u b = some v →
      ∃ e : Fin 220,
        scD3UpFlag u b = some e ∧
        scD3DownFlag v (sseApplyWord (scD3Word u b) b) = some e ∧
        scD3FlagOwner e = v) ∧
    (∀ v : Fin 169, (sc_d3DownFlagList v.val).length + (sc_d3TransList v.val).length = 24) := by
  have hState : ∀ v : Fin 169, sc_d3FlagStateOk v.val = true := fun v => by
    have h := sc_allPow2_sound _ 8 0 sc_d3_flags_and_rec_fast.1 v.val (Nat.zero_le _) (by have := v.isLt; omega)
    rw [ite_eq_left v.isLt] at h; exact h
  have hClsEq : ∀ (v : Fin 169) (a b : Fin 24),
      scD3DownD2Class v a = scD3DownD2Class v b → scD3DownFlag v a = scD3DownFlag v b := by
    intro v a b hCls
    have hS := hState v; unfold sc_d3FlagStateOk at hS; simp only [Bool.and_eq_true] at hS
    have hAa := List.all_eq_true.mp hS.1.1.1 a (List.mem_finRange a)
    have hAb := List.all_eq_true.mp hS.1.1.1 b (List.mem_finRange b)
    unfold scD3DownD2Class at hCls; unfold scD3DownFlag
    cases hFa : (sc_d3DownFlagList v.val).find? (fun p => p.1 == a.val) with
    | none =>
      cases hFb : (sc_d3DownFlagList v.val).find? (fun p => p.1 == b.val) with
      | none => rfl
      | some pb =>
        rw [hFa, hFb] at hCls; rw [hFb] at hAb; dsimp only at hCls hAb; simp only [Bool.and_eq_true] at hAb
        rw [dite_eq_left (of_decide_eq_true hAb.1.1.2)] at hCls; cases hCls
    | some pa =>
      cases hFb : (sc_d3DownFlagList v.val).find? (fun p => p.1 == b.val) with
      | none =>
        rw [hFa, hFb] at hCls; rw [hFa] at hAa; dsimp only at hCls hAa; simp only [Bool.and_eq_true] at hAa
        rw [dite_eq_left (of_decide_eq_true hAa.1.1.2)] at hCls; cases hCls
      | some pb =>
        rw [hFa, hFb] at hCls; rw [hFa] at hAa; rw [hFb] at hAb; dsimp only at hCls hAa hAb
        simp only [Bool.and_eq_true] at hAa hAb
        have ha1 : pa.2.1 < 220 := of_decide_eq_true hAa.1.1.1.1.2
        have hb1 : pb.2.1 < 220 := of_decide_eq_true hAb.1.1.1.1.2
        have ha2 : pa.2.2.1 < 19 := of_decide_eq_true hAa.1.1.2
        have hb2 : pb.2.2.1 < 19 := of_decide_eq_true hAb.1.1.2
        rw [dite_eq_left ha2, dite_eq_left hb2] at hCls
        have hEqD2 : pa.2.2.1 = pb.2.2.1 := congrArg Fin.val (Option.some.inj hCls)
        have hMa : pa ∈ sc_d3DownFlagList v.val := List.mem_of_find?_eq_some hFa
        have hMb : pb ∈ sc_d3DownFlagList v.val := List.mem_of_find?_eq_some hFb
        have hPair := List.all_eq_true.mp (List.all_eq_true.mp hS.1.1.2 pa hMa) pb hMb
        rw [beq_iff_eq.mpr hEqD2] at hPair; simp only [Bool.not_true, Bool.false_or, beq_iff_eq] at hPair
        simp only [dite_eq_left ha1, dite_eq_left hb1]; congr 1; exact Fin.ext hPair
  have hMapLink : ∀ (v : Fin 169) (a : Fin 24) (d : Fin 19),
      scD3DownD2Class v a = some d →
      ∃ q : Nat × SseD2StateNat,
        (scD3Rep v).2.find? (fun p => p.1 == a.val) = some q ∧
        scMapD2 (scPermApplyFast (scD3DownD2PermId v a).val) q.2 = sseD2Rep d := by
    intro v a d hd
    have hS := hState v; unfold sc_d3FlagStateOk at hS; simp only [Bool.and_eq_true] at hS
    have hAa := List.all_eq_true.mp hS.1.1.1 a (List.mem_finRange a)
    unfold scD3DownD2Class at hd
    cases hF : (sc_d3DownFlagList v.val).find? (fun p => p.1 == a.val) with
    | none => rw [hF] at hd; cases hd
    | some p =>
      rw [hF] at hd hAa; dsimp only at hd hAa; simp only [Bool.and_eq_true] at hAa
      have hd2 : p.2.2.1 < 19 := of_decide_eq_true hAa.1.1.2
      have hpid : p.2.2.2 < 212 := of_decide_eq_true hAa.1.2
      rw [dite_eq_left hd2] at hd
      have hEqD : d = ⟨p.2.2.1, hd2⟩ := (Option.some.inj hd).symm
      have hQ := hAa.2
      cases hFq : (sc_d3RepNat v.val).2.find? (fun q => q.1 == a.val) with
      | none => rw [hFq] at hQ; simp at hQ
      | some q =>
        rw [hFq] at hQ; dsimp only at hQ; rw [dite_eq_left hd2] at hQ
        refine ⟨q, hFq, ?_⟩
        unfold scD3DownD2PermId; simp only [hF, dite_eq_left hpid, hEqD]
        exact of_decide_eq_true hQ
  refine ⟨?_, ?_, hMapLink, sc_d2Reps_noniso, ?_, ?_, ?_⟩
  · intro v a e he
    have hS := hState v; unfold sc_d3FlagStateOk at hS; simp only [Bool.and_eq_true] at hS
    have hA := List.all_eq_true.mp hS.1.1.1 a (List.mem_finRange a)
    unfold scD3DownFlag at he
    cases hF : (sc_d3DownFlagList v.val).find? (fun p => p.1 == a.val) with
    | none => rw [hF] at he; cases he
    | some p =>
      rw [hF] at he hA; dsimp only at he hA; simp only [Bool.and_eq_true] at hA
      have hpLt : p.2.1 < 220 := of_decide_eq_true hA.1.1.1.1.2
      rw [dite_eq_left hpLt] at he
      have heq : e = ⟨p.2.1, hpLt⟩ := (Option.some.inj he).symm
      rw [heq]; unfold scD3FlagOwner
      have ho : sc_d3FlagOwnerNat p.2.1 = v.val := of_decide_eq_true hA.1.1.1.2
      dsimp only; rw [ho, dite_eq_left v.isLt]
  · intro e
    have h := sc_allPow2_sound _ 8 0 sc_d3_flags_and_rec_fast.2 e.val (Nat.zero_le _) (by have := e.isLt; omega)
    rw [ite_eq_left e.isLt] at h; simp only [Bool.and_eq_true] at h
    have ho : sc_d3FlagOwnerNat e.val < 169 := of_decide_eq_true h.1
    unfold scD3FlagOwner; dsimp only; rw [dite_eq_left ho]; exact of_decide_eq_true h.2
  · intro v π hDot hFix a
    have hInj : Function.Injective π := sc_dot4_pres_inj π hDot
    have hValD3 := thm_sc_depth3_automaton_and_shell_growth.2.1 v
    unfold scIsValidD3State at hValD3; simp only [Bool.and_eq_true] at hValD3
    have hC0Props := sc_validClique_props (scD3Rep v).1 hValD3.1.1
    have hKeys : (scD3Rep v).2.map Prod.fst = (scD3Rep v).1 := of_decide_eq_true hValD3.1.2
    have hC0MapNd : ((scD3Rep v).1.map (scLiftFin24 π)).Nodup := by
      have hAux : ∀ l : List Nat, (∀ x ∈ l, x < 24) → l.Nodup → (l.map (scLiftFin24 π)).Nodup := by
        intro l; induction l with
        | nil => intro _ _; exact List.nodup_nil
        | cons x xs ih =>
          intro hL hN; rw [List.nodup_cons] at hN; rw [List.map_cons, List.nodup_cons]
          refine ⟨?_, ih (fun y hy => hL y (List.mem_cons_of_mem x hy)) hN.2⟩
          intro hm; obtain ⟨y, hy, hyEq⟩ := List.mem_map.mp hm
          have hyl := hL y (List.mem_cons_of_mem x hy); have hxl := hL x List.mem_cons_self
          unfold scLiftFin24 at hyEq; rw [dite_eq_left hyl, dite_eq_left hxl] at hyEq
          have hEqY : y = x := congrArg Fin.val (hInj (Fin.ext hyEq))
          exact hN.1 (hEqY ▸ hy)
      exact hAux _ hC0Props.1 hC0Props.2
    have hFix1 : sse_sortNatList ((scD3Rep v).1.map (scLiftFin24 π)) = (scD3Rep v).1 := congrArg Prod.fst hFix
    have hC0Perm : ((scD3Rep v).1.map (scLiftFin24 π)).Perm (scD3Rep v).1 := by
      have hp := (sc_sseSortNatList_perm hC0MapNd).symm
      rwa [hFix1] at hp
    have hMemIff : (π a).val ∈ (scD3Rep v).1 ↔ a.val ∈ (scD3Rep v).1 := by
      rw [← hC0Perm.mem_iff]
      constructor
      · intro hm
        obtain ⟨x, hx, hxEq⟩ := List.mem_map.mp hm
        have hxLt := hC0Props.1 x hx
        unfold scLiftFin24 at hxEq; rw [dite_eq_left hxLt] at hxEq
        have hEqFin : ⟨x, hxLt⟩ = a := hInj (Fin.ext hxEq)
        have hEqNat : x = a.val := congrArg Fin.val hEqFin
        exact hEqNat ▸ hx
      · intro hm
        refine List.mem_map.mpr ⟨a.val, hm, ?_⟩
        unfold scLiftFin24; rw [dite_eq_left a.isLt]
    have hS := hState v; unfold sc_d3FlagStateOk at hS; simp only [Bool.and_eq_true] at hS
    have hClassIffNone : ∀ x : Fin 24, x.val ∉ (scD3Rep v).1 → scD3DownD2Class v x = none := by
      intro x hx
      have hAx := List.all_eq_true.mp hS.1.1.1 x (List.mem_finRange x)
      unfold scD3DownD2Class
      cases hFx : (sc_d3DownFlagList v.val).find? (fun p => p.1 == x.val) with
      | none => rfl
      | some px =>
        rw [hFx] at hAx; dsimp only at hAx; simp only [Bool.and_eq_true] at hAx
        exact absurd ((sc_sseMemNat_iff _ _).mp hAx.1.1.1.1.1) hx
    have hClassSome : ∀ x : Fin 24, x.val ∈ (scD3Rep v).1 → ∃ d : Fin 19, scD3DownD2Class v x = some d := by
      intro x hx
      have hAx := List.all_eq_true.mp hS.1.1.1 x (List.mem_finRange x)
      unfold scD3DownD2Class
      cases hFx : (sc_d3DownFlagList v.val).find? (fun p => p.1 == x.val) with
      | none =>
        rw [hFx] at hAx; dsimp only at hAx
        have hNot : sseMemNat x.val (sc_d3RepNat v.val).1 = false := by
          cases hM : sseMemNat x.val (sc_d3RepNat v.val).1 <;> simp_all
        have hTrue : sseMemNat x.val (sc_d3RepNat v.val).1 = true := (sc_sseMemNat_iff _ _).mpr hx
        rw [hNot] at hTrue; cases hTrue
      | some px =>
        rw [hFx] at hAx; dsimp only at hAx; simp only [Bool.and_eq_true] at hAx
        have hd2 : px.2.2.1 < 19 := of_decide_eq_true hAx.1.1.2
        exact ⟨⟨px.2.2.1, hd2⟩, by simp [dite_eq_left hd2]⟩
    apply hClsEq v (π a) a
    by_cases haMem : a.val ∈ (scD3Rep v).1
    · have hpaMem : (π a).val ∈ (scD3Rep v).1 := hMemIff.mpr haMem
      obtain ⟨da, hda⟩ := hClassSome a haMem
      obtain ⟨dpa, hdpa⟩ := hClassSome (π a) hpaMem
      rw [hda, hdpa]; congr 1
      obtain ⟨qa, hFqa, hMqa⟩ := hMapLink v a da hda
      obtain ⟨qpa, hFqpa, hMqpa⟩ := hMapLink v (π a) dpa hdpa
      have hQaMem : qa ∈ (scD3Rep v).2 := List.mem_of_find?_eq_some hFqa
      have hQpaMem : qpa ∈ (scD3Rep v).2 := List.mem_of_find?_eq_some hFqpa
      have hQaKey : qa.1 = a.val := by
        have hP := List.find?_some hFqa
        exact beq_iff_eq.mp hP
      have hQaVal : sseIsValidD2State qa.2 = true := by
        have h := List.all_eq_true.mp hValD3.2 qa hQaMem; simp only [Bool.and_eq_true] at h; exact h.1.1
      have hQpaVal : sseIsValidD2State qpa.2 = true := by
        have h := List.all_eq_true.mp hValD3.2 qpa hQpaMem; simp only [Bool.and_eq_true] at h; exact h.1.1
      have hFix2 : sc_sortD2PairList ((scD3Rep v).2.map (fun p => (scLiftFin24 π p.1, scMapD2 (scLiftFin24 π) p.2))) = (scD3Rep v).2 :=
        congrArg Prod.snd hFix
      have hImgMem : ((π a).val, scMapD2 (scLiftFin24 π) qa.2) ∈ (scD3Rep v).2 := by
        rw [← hFix2, (sc_sortD2PairList_perm _).mem_iff]
        refine List.mem_map.mpr ⟨qa, hQaMem, ?_⟩
        rw [hQaKey]; unfold scLiftFin24; rw [dite_eq_left a.isLt]
      have hFindImg := sc_find_unique_key (scD3Rep v).2 (hKeys ▸ hC0Props.2) (π a).val (scMapD2 (scLiftFin24 π) qa.2) hImgMem
      rw [hFqpa] at hFindImg
      have hQpaEq : qpa = ((π a).val, scMapD2 (scLiftFin24 π) qa.2) := Option.some.inj hFindImg
      have hSigPerm : ∀ (pid : Fin 212) (st : SseD2StateNat), sseIsValidD2State st = true →
          scD2DotSig (scMapD2 (scPermApplyFast pid.val) st) = scD2DotSig st := by
        intro pid st hst
        have hDotW : ∀ x y : Fin 24,
            dot4 (d4RootOf (sseApplyWord (scPermWord pid) x)) (d4RootOf (sseApplyWord (scPermWord pid) y)) =
            dot4 (d4RootOf x) (d4RootOf y) := fun x y => (thm_sse_wf4_automorphisms_and_216_cliques.1 (scPermWord pid) x y).2.1
        have hLiftEq : ∀ x : Nat, x < 24 → scPermApplyFast pid.val x = scLiftFin24 (sseApplyWord (scPermWord pid)) x := by
          intro x hx; unfold scLiftFin24; rw [dite_eq_left hx]; exact sc_permFast_eq_sseApplyWord pid ⟨x, hx⟩
        obtain ⟨h1, h2⟩ := sc_d2State_all_lt24 st hst
        rw [sc_mapD2_congr _ _ st (fun x hx => hLiftEq x (h1 x hx))
              (fun p hp => ⟨hLiftEq p.1 (h2 p hp).1, fun x hx => hLiftEq x ((h2 p hp).2 x hx)⟩)]
        exact sc_d2DotSig_map_eq _ hDotW st hst
      apply sc_d2DotSig_reps_injective
      calc scD2DotSig (sseD2Rep dpa)
          = scD2DotSig (scMapD2 (scPermApplyFast (scD3DownD2PermId v (π a)).val) qpa.2) := by rw [hMqpa]
        _ = scD2DotSig qpa.2 := hSigPerm _ qpa.2 hQpaVal
        _ = scD2DotSig (scMapD2 (scLiftFin24 π) qa.2) := by rw [hQpaEq]
        _ = scD2DotSig qa.2 := sc_d2DotSig_map_eq π hDot qa.2 hQaVal
        _ = scD2DotSig (scMapD2 (scPermApplyFast (scD3DownD2PermId v a).val) qa.2) := (hSigPerm _ qa.2 hQaVal).symm
        _ = scD2DotSig (sseD2Rep da) := by rw [hMqa]
    · have hpaNot : (π a).val ∉ (scD3Rep v).1 := fun h => haMem (hMemIff.mp h)
      rw [hClassIffNone (π a) hpaNot, hClassIffNone a haMem]
  · intro u b v hv
    have hS := hState u; unfold sc_d3FlagStateOk at hS; simp only [Bool.and_eq_true] at hS
    have hR := List.all_eq_true.mp hS.1.2 b (List.mem_finRange b)
    have hT := sc_allPow2_sound _ 8 0 sc_d3_trans_closed_fast u.val (Nat.zero_le _) (by have := u.isLt; omega)
    rw [ite_eq_left u.isLt, Bool.and_eq_true] at hT
    have hTb := List.all_eq_true.mp hT.1 b (List.mem_finRange b)
    unfold scD3Next at hv
    cases hL : sc_d3Lookup u.val b.val with
    | none => rw [hL] at hv; cases hv
    | some t =>
      rw [hL] at hv hR; dsimp only at hv hR
      have ht1 : t.1 < 169 := by
        by_contra hN; rw [dite_eq_right hN] at hv; cases hv
      rw [dite_eq_left ht1] at hv
      have hvt : v = ⟨t.1, ht1⟩ := (Option.some.inj hv).symm
      have hNotMem : sseMemNat b.val (sc_d3RepNat u.val).1 = false := by
        cases hM : sseMemNat b.val (sc_d3RepNat u.val).1
        · rfl
        · change (if sseMemNat b.val (sc_d3RepNat u.val).1 then _ else _) = true at hTb
          simp only [hM, ite_true, hL] at hTb; exact absurd hTb (by decide)
      change (if sseMemNat b.val (sc_d3RepNat u.val).1 then _ else _) = true at hTb
      simp only [hNotMem, Bool.false_eq_true, ite_false, hL, Bool.and_eq_true] at hTb
      have ht2 : t.2 < 212 := of_decide_eq_true hTb.1.2
      have hPid : scD3PermId u b = ⟨t.2, ht2⟩ := by unfold scD3PermId; simp only [hL, dite_eq_left ht2]
      have hImg : (sseApplyWord (scD3Word u b) b).val = scPermApplyFast t.2 b.val := by
        unfold scD3Word; rw [hPid]; exact (sc_permFast_eq_sseApplyWord ⟨t.2, ht2⟩ b).symm
      cases hF : (sc_d3DownFlagList t.1).find? (fun p => p.1 == scPermApplyFast t.2 b.val) with
      | none => rw [hF] at hR; simp at hR
      | some p =>
        rw [hF] at hR; dsimp only at hR; simp only [Bool.and_eq_true] at hR
        have hpLt : p.2.1 < 220 := of_decide_eq_true hR.1
        have hpOwn : sc_d3FlagOwnerNat p.2.1 = t.1 := of_decide_eq_true hR.2
        refine ⟨⟨p.2.1, hpLt⟩, ?_, ?_, ?_⟩
        · unfold scD3UpFlag; rw [show scD3Next u b = some v from by unfold scD3Next; simp only [hL, dite_eq_left ht1, ← hvt]]
          unfold scD3DownFlag; simp only [hvt, hImg, hF, dite_eq_left hpLt]
        · unfold scD3DownFlag; simp only [hvt, hImg, hF, dite_eq_left hpLt]
        · unfold scD3FlagOwner; dsimp only; rw [hpOwn, dite_eq_left ht1, ← hvt]
  · intro v
    have hS := hState v; unfold sc_d3FlagStateOk at hS; simp only [Bool.and_eq_true] at hS
    exact of_decide_eq_true hS.2


/-! ## Section 3: Depth-3 Nagnibeda Upper Bound `ρ ≤ 1004723003981/87717000000` & Subgraph Bridge -/

-- [helper]
def sc_d3CertPNat (i : Nat) : Int :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 163726 | 1 => 184670 | 2 => 165353 | 3 => 338045 | 4 => 171079 | 5 => 195544 | 6 => 165353 | 7 => 275220 | 8 => 499850 | 9 => 328526 | 10 => 366642 | 11 => 175500 | 12 => 171079 | 13 => 207050 | 14 => 184670 | 15 => 184670 | _ => 1
  | 1 => match i % 16 with
    | 0 => 165353 | 1 => 345557 | 2 => 330852 | 3 => 171079 | 4 => 184016 | 5 => 168966 | 6 => 475045 | 7 => 172770 | 8 => 250479 | 9 => 503630 | 10 => 184670 | 11 => 189432 | 12 => 165353 | 13 => 338045 | 14 => 171079 | 15 => 171079 | _ => 1
  | 2 => match i % 16 with
    | 0 => 175124 | 1 => 171079 | 2 => 251430 | 3 => 650412 | 4 => 191258 | 5 => 168966 | 6 => 302671 | 7 => 450368 | 8 => 188031 | 9 => 168966 | 10 => 448407 | 11 => 404473 | 12 => 620070 | 13 => 592520 | 14 => 349411 | 15 => 172770 | _ => 1
  | 3 => match i % 16 with
    | 0 => 175434 | 1 => 275802 | 2 => 440522 | 3 => 225148 | 4 => 650870 | 5 => 369477 | 6 => 184016 | 7 => 266413 | 8 => 646177 | 9 => 184016 | 10 => 195544 | 11 => 198761 | 12 => 165353 | 13 => 330350 | 14 => 364397 | 15 => 178198 | _ => 1
  | 4 => match i % 16 with
    | 0 => 171079 | 1 => 359578 | 2 => 334413 | 3 => 308669 | 4 => 417651 | 5 => 171079 | 6 => 175500 | 7 => 239562 | 8 => 612274 | 9 => 171079 | 10 => 351712 | 11 => 175500 | 12 => 210629 | 13 => 184670 | 14 => 184670 | 15 => 189432 | _ => 1
  | 5 => match i % 16 with
    | 0 => 165353 | 1 => 333783 | 2 => 342416 | 3 => 171079 | 4 => 338045 | 5 => 171079 | 6 => 175124 | 7 => 279362 | 8 => 416954 | 9 => 171079 | 10 => 181983 | 11 => 171067 | 12 => 184670 | 13 => 194446 | 14 => 165353 | 15 => 175124 | _ => 1
  | 6 => match i % 16 with
    | 0 => 171079 | 1 => 171079 | 2 => 189432 | 3 => 246206 | 4 => 635966 | 5 => 184016 | 6 => 168966 | 7 => 184016 | 8 => 168966 | 9 => 172770 | 10 => 226650 | 11 => 638630 | 12 => 711837 | 13 => 291737 | 14 => 229271 | 15 => 727979 | _ => 1
  | 7 => match i % 16 with
    | 0 => 278497 | 1 => 540432 | 2 => 702251 | 3 => 354614 | 4 => 501652 | 5 => 225505 | 6 => 728310 | 7 => 184469 | 8 => 171067 | 9 => 187049 | 10 => 171067 | 11 => 686232 | 12 => 423291 | 13 => 268395 | 14 => 498024 | 15 => 181983 | _ => 1
  | 8 => match i % 16 with
    | 0 => 709077 | 1 => 307733 | 2 => 181983 | 3 => 249788 | 4 => 528422 | 5 => 530523 | 6 => 392877 | 7 => 194198 | 8 => 168966 | 9 => 172770 | 10 => 178182 | 11 => 469290 | 12 => 327843 | 13 => 184016 | 14 => 240917 | 15 => 733171 | _ => 1
  | 9 => match i % 16 with
    | 0 => 216388 | 1 => 737140 | 2 => 191258 | 3 => 168966 | 4 => 318573 | 5 => 419229 | 6 => 188031 | 7 => 168966 | 8 => 408442 | 9 => 704957 | 10 => 172770 | 11 => 175434 | 12 => 289905 | 13 => 408763 | 14 => 369477 | 15 => 184016 | _ => 1
  | 10 => match i % 16 with
    | 0 => 254585 | 1 => 728247 | 2 => 184016 | 3 => 195544 | 4 => 202085 | 5 => 165353 | 6 => 334984 | 7 => 358920 | 8 => 178198 | 9 => 171079 | 10 => 351712 | 11 => 175500 | 12 => 171079 | 13 => 198761 | 14 => 214334 | 15 => 184670 | _ => 1
  | 11 => match i % 16 with
    | 0 => 184670 | 1 => 194446 | 2 => 165353 | 3 => 338045 | 4 => 175124 | 5 => 171079 | 6 => 171079 | 7 => 189432 | 8 => 785499 | 9 => 310393 | 10 => 573865 | 11 => 250894 | 12 => 572069 | 13 => 254434 | 14 => 572428 | 15 => 575393 | _ => 1
  | 12 => match i % 16 with
    | 0 => 362124 | 1 => 187024 | 2 => 171067 | 3 => 189113 | 4 => 171067 | 5 => 765912 | 6 => 506905 | 7 => 361171 | 8 => 222402 | 9 => 807135 | 10 => 181983 | 11 => 486906 | 12 => 181983 | 13 => 400422 | 14 => 631942 | 15 => 325466 | _ => 1
  | 13 => match i % 16 with
    | 0 => 244386 | 1 => 630774 | 2 => 822819 | 3 => 424955 | 4 => 558079 | 5 => 405747 | 6 => 181983 | 7 => 171067 | 8 => 191222 | 9 => 619735 | 10 => 462271 | 11 => 513997 | _ => 1
  | _ => 1

/-- Exact `Q = 1,000,000` `220`-integer Depth-3 Nagnibeda certificate `p[0..219]` (`f_e = p_e / 10^6`). -/
def scD3CertP (e : Fin 220) : Int := sc_d3CertPNat e.val

private theorem sc_d3CertP_pos_fast :
    sc_allPow2 (fun e => if e < 220 then decide (0 < sc_d3CertPNat e) else true) 8 0 = true := by
  decide

private theorem sc_d3CertP_pos (e : Fin 220) : 0 < scD3CertP e := by
  have h := sc_allPow2_sound _ 8 0 sc_d3CertP_pos_fast e.val (Nat.zero_le _) (by have := e.isLt; omega)
  rw [ite_eq_left e.isLt] at h; exact of_decide_eq_true h

/-- Exact rational Depth-3 Schur row sum `S_u ∈ ℚ` directly from `scD3UpMult` and `scD3DownMult`. -/
def scD3RowSumRat (u : Fin 169) : Rat :=
  (∑ e : Fin 220, (scD3UpMult u e : Rat) * ((scD3CertP e : Rat) / (1000000 : Rat))) +
  (∑ e : Fin 220, (scD3DownMult u e : Rat) * ((1000000 : Rat) / (scD3CertP e : Rat)))

private def sc_dnSumProd : List Int → Int × Int
  | [] => (0, 1)
  | [p0] => (1, p0)
  | [p0, p1] => (p1 + p0, p0 * p1)
  | [p0, p1, p2] => (p1 * p2 + p0 * p2 + p0 * p1, p0 * p1 * p2)
  | _ => (0, 0)

private def sc_d3RowSumClearedOk (u : Nat) : Bool :=
  let upList := (sc_d3TransList u).map (fun t => sc_d3CertPNat (sc_d3TransFlag t))
  let dnPs := (sc_d3DownFlagList u).map (fun p => sc_d3CertPNat p.2.1)
  let sumA : Int := upList.foldl (· + ·) 0
  let (sumB, prodB) := sc_dnSumProd dnPs
  decide (dnPs.length ≤ 3) &&
  decide (0 < prodB) &&
  (sc_d3TransList u).all (fun t => decide (sc_d3TransFlag t < 220)) &&
  (sc_d3DownFlagList u).all (fun p => decide (p.2.1 < 220)) &&
  decide (87717000000 * (sumA * prodB + 1000000000000 * sumB) ≤ 1004723003981 * (1000000 * prodB))

private theorem sc_d3_rowSums_cleared_fast :
    sc_allPow2 (fun u => if u < 169 then sc_d3RowSumClearedOk u else true) 8 0 = true := by
  decide

private theorem sc_foldl_count_cons {α : Type} (key : α → Nat) (e : Fin 220) (a : α) (as : List α) :
    (a :: as).foldl (fun acc x => if key x == e.val then acc + 1 else acc) 0 =
      (if key a == e.val then 1 else 0) +
      as.foldl (fun acc x => if key x == e.val then acc + 1 else acc) 0 := by
  have hGen : ∀ (l : List α) (init : Nat),
      l.foldl (fun acc x => if key x == e.val then acc + 1 else acc) init =
        init + l.foldl (fun acc x => if key x == e.val then acc + 1 else acc) 0 := by
    intro l; induction l with
    | nil => intro init; simp
    | cons b bs ih =>
      intro init; simp only [List.foldl]
      by_cases hb : (key b == e.val) = true
      · simp only [hb, ite_true]; rw [ih (init + 1), ih 1]; omega
      · simp only [Bool.eq_false_iff.mpr hb, Bool.false_eq_true, ite_false]; exact ih init
  simp only [List.foldl]
  by_cases ha : (key a == e.val) = true
  · simp only [ha, ite_true]; rw [hGen as 1]
  · simp only [Bool.eq_false_iff.mpr ha, Bool.false_eq_true, ite_false]; rw [hGen as 0]; simp

private theorem sc_sum_count_mul_eq_list_sum {α : Type} (key : α → Nat) (g : Fin 220 → Rat) (l : List α)
    (hLt : ∀ x ∈ l, key x < 220) :
    (∑ e : Fin 220, ((l.foldl (fun acc x => if key x == e.val then acc + 1 else acc) 0 : Nat) : Rat) * g e) =
      (l.map (fun x => if h : key x < 220 then g ⟨key x, h⟩ else 0)).sum := by
  induction l with
  | nil => simp
  | cons a as ih =>
    have ha : key a < 220 := hLt a List.mem_cons_self
    have has : ∀ x ∈ as, key x < 220 := fun x hx => hLt x (List.mem_cons_of_mem a hx)
    simp_rw [sc_foldl_count_cons, Nat.cast_add, add_mul]
    rw [Finset.sum_add_distrib, ih has, List.map_cons, List.sum_cons, dite_eq_left ha]
    congr 1
    rw [Finset.sum_eq_single ⟨key a, ha⟩]
    · simp
    · intro e _ hne
      have hNeVal : key a ≠ e.val := fun h => hne (Fin.ext h.symm)
      have hB : (key a == e.val) = false := beq_false_of_ne hNeVal
      simp [hB]
    · intro h; exact absurd (Finset.mem_univ _) h

private theorem sc_list_foldl_add_int (l : List Int) (init : Int) :
    l.foldl (· + ·) init = init + l.sum := by
  induction l generalizing init with
  | nil => simp
  | cons x xs ih => simp [List.foldl, List.sum_cons, ih, add_assoc]

private theorem sc_list_sum_div_rat (l : List Rat) (c : Rat) :
    (l.map (fun x => x / c)).sum = l.sum / c := by
  induction l with
  | nil => simp
  | cons x xs ih => simp [List.map, List.sum_cons, ih, add_div]

private theorem sc_list_sum_int_cast (l : List Int) :
    ((l.sum : Int) : Rat) = (l.map (fun x : Int => (x : Rat))).sum := by
  induction l with
  | nil => simp
  | cons x xs ih => simp [List.sum_cons, List.map, ih]

private theorem sc_dnSumProd_rat (l : List Int) (hLen : l.length ≤ 3) (hPos : ∀ p ∈ l, (0 : Int) < p) :
    (l.map (fun p : Int => (1000000 : Rat) / (p : Rat))).sum =
      ((sc_dnSumProd l).1 : Rat) * (1000000 : Rat) / ((sc_dnSumProd l).2 : Rat) := by
  rcases l with _ | ⟨p0, _ | ⟨p1, _ | ⟨p2, _ | ⟨p3, rest⟩⟩⟩⟩
  · simp [sc_dnSumProd]
  · simp [sc_dnSumProd]
  · have h0 : (p0 : Rat) ≠ 0 := by exact_mod_cast ne_of_gt (hPos p0 (by simp))
    have h1 : (p1 : Rat) ≠ 0 := by exact_mod_cast ne_of_gt (hPos p1 (by simp))
    simp only [List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, add_zero, sc_dnSumProd, Int.cast_add, Int.cast_mul]
    field_simp [h0, h1]
  · have h0 : (p0 : Rat) ≠ 0 := by exact_mod_cast ne_of_gt (hPos p0 (by simp))
    have h1 : (p1 : Rat) ≠ 0 := by exact_mod_cast ne_of_gt (hPos p1 (by simp))
    have h2 : (p2 : Rat) ≠ 0 := by exact_mod_cast ne_of_gt (hPos p2 (by simp))
    simp only [List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, add_zero, sc_dnSumProd, Int.cast_add, Int.cast_mul]
    field_simp [h0, h1, h2]; ring
  · simp only [List.length_cons] at hLen; omega

private theorem sc_d3RowSumRat_le (u : Fin 169) :
    scD3RowSumRat u ≤ (1004723003981 : Rat) / (87717000000 : Rat) := by
  have hC := sc_allPow2_sound _ 8 0 sc_d3_rowSums_cleared_fast u.val (Nat.zero_le _) (by have := u.isLt; omega)
  rw [ite_eq_left u.isLt] at hC
  unfold sc_d3RowSumClearedOk at hC
  simp only [Bool.and_eq_true] at hC
  set upList := (sc_d3TransList u.val).map (fun t => sc_d3CertPNat (sc_d3TransFlag t))
  set dnPs := (sc_d3DownFlagList u.val).map (fun p => sc_d3CertPNat p.2.1)
  set sumA : Int := upList.foldl (· + ·) 0
  set sumB : Int := (sc_dnSumProd dnPs).1
  set prodB : Int := (sc_dnSumProd dnPs).2
  have hLen : dnPs.length ≤ 3 := of_decide_eq_true hC.1.1.1.1
  have hProdPos : (0 : Int) < prodB := of_decide_eq_true hC.1.1.1.2
  have hUpLt : ∀ t ∈ sc_d3TransList u.val, sc_d3TransFlag t < 220 := fun t ht =>
    of_decide_eq_true (List.all_eq_true.mp hC.1.1.2 t ht)
  have hDnLt : ∀ p ∈ sc_d3DownFlagList u.val, p.2.1 < 220 := fun p hp =>
    of_decide_eq_true (List.all_eq_true.mp hC.1.2 p hp)
  have hIneq : 87717000000 * (sumA * prodB + 1000000000000 * sumB) ≤ 1004723003981 * (1000000 * prodB) :=
    of_decide_eq_true hC.2
  have hUpEq : (∑ e : Fin 220, (scD3UpMult u e : Rat) * ((scD3CertP e : Rat) / (1000000 : Rat))) =
      (sumA : Rat) / (1000000 : Rat) := by
    unfold scD3UpMult
    rw [sc_sum_count_mul_eq_list_sum sc_d3TransFlag (fun e => (scD3CertP e : Rat) / 1000000) (sc_d3TransList u.val) hUpLt]
    have hMapEq : (sc_d3TransList u.val).map (fun t => if h : sc_d3TransFlag t < 220 then (scD3CertP ⟨sc_d3TransFlag t, h⟩ : Rat) / 1000000 else 0) =
        (upList.map (fun x : Int => (x : Rat))).map (fun r => r / 1000000) := by
      simp only [upList, List.map_map]
      refine List.map_congr_left fun t ht => ?_
      rw [dite_eq_left (hUpLt t ht)]; rfl
    rw [hMapEq, sc_list_sum_div_rat, ← sc_list_sum_int_cast]
    have hSumA : sumA = upList.sum := by simpa using sc_list_foldl_add_int upList 0
    rw [hSumA]
  have hPPos : (0 : Rat) < (prodB : Rat) := by exact_mod_cast hProdPos
  have hPNe : (prodB : Rat) ≠ 0 := ne_of_gt hPPos
  have hDnPos : ∀ p ∈ dnPs, (0 : Int) < p := by
    intro q hq
    obtain ⟨p, hp, rfl⟩ := List.mem_map.mp hq
    exact sc_d3CertP_pos ⟨p.2.1, hDnLt p hp⟩
  have hDnEq : (∑ e : Fin 220, (scD3DownMult u e : Rat) * ((1000000 : Rat) / (scD3CertP e : Rat))) =
      (sumB : Rat) * (1000000 : Rat) / (prodB : Rat) := by
    unfold scD3DownMult
    rw [sc_sum_count_mul_eq_list_sum (fun p => p.2.1) (fun e => (1000000 : Rat) / (scD3CertP e : Rat))
          (sc_d3DownFlagList u.val) hDnLt]
    have hMapEq : (sc_d3DownFlagList u.val).map (fun p => if h : p.2.1 < 220 then (1000000 : Rat) / (scD3CertP ⟨p.2.1, h⟩ : Rat) else 0) =
        dnPs.map (fun p : Int => (1000000 : Rat) / (p : Rat)) := by
      dsimp only [dnPs]
      rw [List.map_map]
      refine List.map_congr_left fun p hp => ?_
      simp only [Function.comp_apply, dite_eq_left (hDnLt p hp)]; rfl
    rw [hMapEq, sc_dnSumProd_rat dnPs hLen hDnPos]
  unfold scD3RowSumRat
  rw [hUpEq, hDnEq]
  have h1MNe : (1000000 : Rat) ≠ 0 := by norm_num
  have hMDNe : (87717000000 : Rat) ≠ 0 := by norm_num
  have hDenPos : (0 : Rat) < (1000000 : Rat) * (prodB : Rat) * (87717000000 : Rat) := by
    have h1 : (0 : Rat) < (1000000 : Rat) := by norm_num
    have h2 : (0 : Rat) < (87717000000 : Rat) := by norm_num
    exact mul_pos (mul_pos h1 hPPos) h2
  have hRatIneq : ((87717000000 : Rat) * ((sumA : Rat) * (prodB : Rat) + (1000000000000 : Rat) * (sumB : Rat))) ≤
      (1004723003981 : Rat) * ((1000000 : Rat) * (prodB : Rat)) := by
    exact_mod_cast hIneq
  have hMul : ((sumA : Rat) / (1000000 : Rat) + (sumB : Rat) * (1000000 : Rat) / (prodB : Rat)) *
        ((1000000 : Rat) * (prodB : Rat) * (87717000000 : Rat)) ≤
      ((1004723003981 : Rat) / (87717000000 : Rat)) * ((1000000 : Rat) * (prodB : Rat) * (87717000000 : Rat)) := by
    have hL : ((sumA : Rat) / (1000000 : Rat) + (sumB : Rat) * (1000000 : Rat) / (prodB : Rat)) *
          ((1000000 : Rat) * (prodB : Rat) * (87717000000 : Rat)) =
        (87717000000 : Rat) * ((sumA : Rat) * (prodB : Rat) + (1000000000000 : Rat) * (sumB : Rat)) := by
      field_simp [hPNe, h1MNe]; ring
    have hR : ((1004723003981 : Rat) / (87717000000 : Rat)) * ((1000000 : Rat) * (prodB : Rat) * (87717000000 : Rat)) =
        (1004723003981 : Rat) * ((1000000 : Rat) * (prodB : Rat)) := by
      field_simp [hMDNe]
    rw [hL, hR]; exact hRatIneq
  exact le_of_mul_le_mul_right hMul hDenPos

/-- Downward / upward neighbor counts carrying Depth-3 edge flag `e : Fin 220`. -/
def scD3DownDegOf {n : Nat} (A : Fin n → Fin n → Bool) (depth : Fin n → Nat)
    (eFlag : Fin n → Fin n → Fin 220) (i : Fin n) (e : Fin 220) : Nat :=
  (List.finRange n).foldl (fun acc j =>
    if (A i j == true) && decide (depth i = depth j + 1) && decide (eFlag i j = e) then acc + 1 else acc) 0

def scD3UpDegOf {n : Nat} (A : Fin n → Fin n → Bool) (depth : Fin n → Nat)
    (eFlag : Fin n → Fin n → Fin 220) (i : Fin n) (e : Fin 220) : Nat :=
  (List.finRange n).foldl (fun acc j =>
    if (A i j == true) && decide (depth j = depth i + 1) && decide (eFlag i j = e) then acc + 1 else acc) 0

private theorem sc_deg_foldl_eq_sum {n : Nat} (P : Fin n → Bool) :
    (((List.finRange n).foldl (fun acc j => if P j = true then acc + 1 else acc) 0 : Nat) : Rat) =
      ∑ j : Fin n, if P j = true then (1 : Rat) else 0 := by
  have hAuxNat : ∀ (l : List (Fin n)) (init : Nat),
      l.foldl (fun acc j => if P j = true then acc + 1 else acc) init =
        init + (l.map (fun j => if P j = true then (1 : Nat) else 0)).sum := by
    intro l; induction l with
    | nil => intro init; simp
    | cons a as ih =>
      intro init; simp only [List.foldl, List.map, List.sum_cons]
      split_ifs <;> rw [ih] <;> omega
  have hCastSum : ∀ (l : List (Fin n)),
      (((l.map (fun j => if P j = true then (1 : Nat) else 0)).sum : Nat) : Rat) =
        (l.map (fun j => if P j = true then (1 : Rat) else 0)).sum := by
    intro l; induction l with
    | nil => simp
    | cons a as ih =>
      simp only [List.map, List.sum_cons, Nat.cast_add, ih]
      split_ifs <;> simp
  rw [hAuxNat, Nat.zero_add, hCastSum]
  exact (Fin.sum_univ_def (fun j : Fin n => if P j = true then (1 : Rat) else 0)).symm

private theorem sc_d3_subgraph_core {n : Nat}
    (A : Fin n → Fin n → Bool) (hSym : ∀ i j : Fin n, A i j = A j i)
    (depth : Fin n → Nat) (st3 : Fin n → Fin 169) (eFlag : Fin n → Fin n → Fin 220)
    (hFlagSym : ∀ i j : Fin n, A i j = true → eFlag i j = eFlag j i)
    (hBip : ∀ i j : Fin n, A i j = true → depth j = depth i + 1 ∨ depth i = depth j + 1)
    (hDown : ∀ (i : Fin n) (e : Fin 220), scD3DownDegOf A depth eFlag i e ≤ scD3DownMult (st3 i) e)
    (hUp : ∀ (i : Fin n) (e : Fin 220), scD3UpDegOf A depth eFlag i e ≤ scD3UpMult (st3 i) e)
    (x : Fin n → Int) :
    87717000000 * ssQuadForm A x ≤ 1004723003981 * ssNormSq x ∧
    -(87717000000 * ssQuadForm A x) ≤ 1004723003981 * ssNormSq x := by
  apply thm_sc_rat_reciprocal_schur_bound A hSym depth eFlag hFlagSym hBip 1000000 (by decide)
    scD3CertP sc_d3CertP_pos 1004723003981 87717000000 (by decide)
  intro i
  have hPt : ∀ j : Fin n,
      (if A i j = true then scFlagWeightRat 1000000 scD3CertP depth eFlag i j else 0) =
      (∑ e : Fin 220, (if (A i j == true) && decide (depth j = depth i + 1) && decide (eFlag i j = e) then (1 : Rat) else 0) * ((scD3CertP e : Rat) / 1000000)) +
      (∑ e : Fin 220, (if (A i j == true) && decide (depth i = depth j + 1) && decide (eFlag i j = e) then (1 : Rat) else 0) * (1000000 / (scD3CertP e : Rat))) := by
    intro j
    by_cases hA : A i j = true
    · rw [ite_eq_left hA]; unfold scFlagWeightRat
      cases hBip i j hA with
      | inl hUpJ =>
        have hNotDn : ¬ (depth i = depth j + 1) := by omega
        rw [ite_eq_left hUpJ]
        have h1 : (∑ e : Fin 220, (if (A i j == true) && decide (depth j = depth i + 1) && decide (eFlag i j = e) then (1 : Rat) else 0) * ((scD3CertP e : Rat) / 1000000)) =
            (scD3CertP (eFlag i j) : Rat) / 1000000 := by
          rw [Finset.sum_eq_single (eFlag i j)]
          · simp [hA, hUpJ]
          · intro e _ hne; have : ¬ (eFlag i j = e) := fun h => hne h.symm; simp [hA, hUpJ, this]
          · intro h; exact absurd (Finset.mem_univ _) h
        have h2 : (∑ e : Fin 220, (if (A i j == true) && decide (depth i = depth j + 1) && decide (eFlag i j = e) then (1 : Rat) else 0) * (1000000 / (scD3CertP e : Rat))) = 0 := by
          apply Finset.sum_eq_zero; intro e _; simp [hA, hNotDn]
        rw [h1, h2, add_zero]; norm_num
      | inr hDnJ =>
        have hNotUp : ¬ (depth j = depth i + 1) := by omega
        rw [ite_eq_right hNotUp, ite_eq_left hDnJ]
        have h1 : (∑ e : Fin 220, (if (A i j == true) && decide (depth j = depth i + 1) && decide (eFlag i j = e) then (1 : Rat) else 0) * ((scD3CertP e : Rat) / 1000000)) = 0 := by
          apply Finset.sum_eq_zero; intro e _; simp [hA, hNotUp]
        have h2 : (∑ e : Fin 220, (if (A i j == true) && decide (depth i = depth j + 1) && decide (eFlag i j = e) then (1 : Rat) else 0) * (1000000 / (scD3CertP e : Rat))) =
            1000000 / (scD3CertP (eFlag i j) : Rat) := by
          rw [Finset.sum_eq_single (eFlag i j)]
          · simp [hA, hDnJ]
          · intro e _ hne; have : ¬ (eFlag i j = e) := fun h => hne h.symm; simp [hA, hDnJ, this]
          · intro h; exact absurd (Finset.mem_univ _) h
        rw [h1, h2, zero_add]; norm_num
    · rw [ite_eq_right hA]
      have hAf : A i j = false := by cases h : A i j <;> simp_all
      have h1 : (∑ e : Fin 220, (if (A i j == true) && decide (depth j = depth i + 1) && decide (eFlag i j = e) then (1 : Rat) else 0) * ((scD3CertP e : Rat) / 1000000)) = 0 := by
        apply Finset.sum_eq_zero; intro e _; simp [hAf]
      have h2 : (∑ e : Fin 220, (if (A i j == true) && decide (depth i = depth j + 1) && decide (eFlag i j = e) then (1 : Rat) else 0) * (1000000 / (scD3CertP e : Rat))) = 0 := by
        apply Finset.sum_eq_zero; intro e _; simp [hAf]
      rw [h1, h2, add_zero]
  unfold scRowSumRat
  calc (∑ j : Fin n, if A i j = true then scFlagWeightRat 1000000 scD3CertP depth eFlag i j else 0)
      = (∑ e : Fin 220, (scD3UpDegOf A depth eFlag i e : Rat) * ((scD3CertP e : Rat) / 1000000)) +
        (∑ e : Fin 220, (scD3DownDegOf A depth eFlag i e : Rat) * (1000000 / (scD3CertP e : Rat))) := by
        simp_rw [hPt, Finset.sum_add_distrib]
        congr 1
        · rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun e _ => ?_
          rw [← Finset.sum_mul]; unfold scD3UpDegOf; rw [sc_deg_foldl_eq_sum]
        · rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun e _ => ?_
          rw [← Finset.sum_mul]; unfold scD3DownDegOf; rw [sc_deg_foldl_eq_sum]
    _ ≤ scD3RowSumRat (st3 i) := by
        unfold scD3RowSumRat
        apply add_le_add
        · refine Finset.sum_le_sum fun e _ => ?_
          apply mul_le_mul_of_nonneg_right (by exact_mod_cast hUp i e)
          exact div_nonneg (by exact_mod_cast le_of_lt (sc_d3CertP_pos e)) (by norm_num)
        · refine Finset.sum_le_sum fun e _ => ?_
          apply mul_le_mul_of_nonneg_right (by exact_mod_cast hDown i e)
          exact div_nonneg (by norm_num) (by exact_mod_cast le_of_lt (sc_d3CertP_pos e))
    _ ≤ (1004723003981 : Rat) / (87717000000 : Rat) := sc_d3RowSumRat_le (st3 i)

/-- Concrete `R = 1` ball (`Fin 25`) Depth-3 state and flag assignment (center `0`, leaves `1`, flag `0`). -/
def scBall1St3 (i : Fin 25) : Fin 169 := if i.val == 0 then ⟨0, by decide⟩ else ⟨1, by decide⟩
def scBall1Flag (_ _ : Fin 25) : Fin 220 := ⟨0, by decide⟩

private theorem sc_ball1_d3_structural :
    (∀ i j : Fin 25, ssBall1Adj i j = ssBall1Adj j i) ∧
    (∀ i j : Fin 25, ssBall1Adj i j = true → scBall1Flag i j = scBall1Flag j i) ∧
    (∀ i j : Fin 25, ssBall1Adj i j = true →
      ssBall1Depth j = ssBall1Depth i + 1 ∨ ssBall1Depth i = ssBall1Depth j + 1) ∧
    ((List.finRange 25).all (fun i =>
      decide (scD3DownDegOf ssBall1Adj ssBall1Depth scBall1Flag i ⟨0, by decide⟩ ≤ scD3DownMult (scBall1St3 i) ⟨0, by decide⟩) &&
      decide (scD3UpDegOf ssBall1Adj ssBall1Depth scBall1Flag i ⟨0, by decide⟩ ≤ scD3UpMult (scBall1St3 i) ⟨0, by decide⟩)) = true) := by
  decide

private theorem sc_foldl_zero_of_false {n : Nat} (P : Fin n → Bool) (hF : ∀ j : Fin n, P j = false) :
    (List.finRange n).foldl (fun acc j => if P j = true then acc + 1 else acc) 0 = 0 := by
  have hAux : ∀ (l : List (Fin n)) (init : Nat),
      l.foldl (fun acc j => if P j = true then acc + 1 else acc) init = init := by
    intro l; induction l with
    | nil => intro init; rfl
    | cons a as ih => intro init; simp only [List.foldl, hF a]; exact ih init
  exact hAux (List.finRange n) 0

/-- Headline Theorem 4 (Depth-3 Nagnibeda Upper Bound `ρ ≤ 1004723003981/87717000000 < 11.45415`, Subgraph Bridge & `R = 1` Non-Vacuity):
    - Certifies across all `169` Depth-3 states directly over `ℚ` that
      `scD3RowSumRat u ≤ 1004723003981/87717000000 < 1145415/100000`, strictly beating `Vibe.SpectralSharpExt`'s
      Depth-2 bound `387141227/33670000` by `> 439/10000`;
    - Certifies normalized walk radius `scD3RowSumRat u / 24 ≤ 1004723003981/(24 * 87717000000) < 47726/100000 < 1/2`
      and normalized Laplacian spectral gap `1 - scD3RowSumRat u / 24 ≥ 1 - 1004723003981/(24 * 87717000000) > 52274/100000 > 13/25`;
    - Applies `thm_sc_rat_reciprocal_schur_bound` directly to arbitrary finite symmetric bipartite subgraphs
      obeying the Depth-3 flag multiplicity bounds (external density lift to `ℓ^2(W(Γ_24))`), with concrete
      non-vacuity on the 25-vertex `R = 1` ball. -/
theorem thm_sc_depth3_nagnibeda_upper_and_subgraph_bound :
    (∀ e : Fin 220, 0 < scD3CertP e) ∧
    (∀ u : Fin 169, scD3RowSumRat u ≤ (1004723003981 : Rat) / (87717000000 : Rat)) ∧
    (((1004723003981 : Rat) / (87717000000 : Rat) < (1145415 : Rat) / 100000) ∧
     ((1004723003981 : Rat) / (87717000000 : Rat) + (439 : Rat) / 10000 < (387141227 : Rat) / 33670000)) ∧
    ((∀ u : Fin 169, scD3RowSumRat u / 24 ≤ (1004723003981 : Rat) / (24 * 87717000000)) ∧
     ((1004723003981 : Rat) / (24 * 87717000000) < (47726 : Rat) / 100000) ∧
     (1 - (1004723003981 : Rat) / (24 * 87717000000) > (52274 : Rat) / 100000) ∧
     (1 - (1004723003981 : Rat) / (24 * 87717000000) > (13 : Rat) / 25) ∧
     (∀ u : Fin 169, 1 - scD3RowSumRat u / 24 > (52274 : Rat) / 100000)) ∧
    (∀ {n : Nat} (A : Fin n → Fin n → Bool) (_hSym : ∀ i j : Fin n, A i j = A j i)
       (depth : Fin n → Nat) (st3 : Fin n → Fin 169) (eFlag : Fin n → Fin n → Fin 220)
       (_hFlagSym : ∀ i j : Fin n, A i j = true → eFlag i j = eFlag j i)
       (_hBip : ∀ i j : Fin n, A i j = true → depth j = depth i + 1 ∨ depth i = depth j + 1)
       (_hDown : ∀ (i : Fin n) (e : Fin 220), scD3DownDegOf A depth eFlag i e ≤ scD3DownMult (st3 i) e)
       (_hUp : ∀ (i : Fin n) (e : Fin 220), scD3UpDegOf A depth eFlag i e ≤ scD3UpMult (st3 i) e)
       (x : Fin n → Int),
       87717000000 * ssQuadForm A x ≤ 1004723003981 * ssNormSq x ∧
       -(87717000000 * ssQuadForm A x) ≤ 1004723003981 * ssNormSq x) ∧
    (∀ x : Fin 25 → Int,
       87717000000 * ssQuadForm ssBall1Adj x ≤ 1004723003981 * ssNormSq x ∧
       -(87717000000 * ssQuadForm ssBall1Adj x) ≤ 1004723003981 * ssNormSq x) := by
  have hNormDiv : ∀ u : Fin 169, scD3RowSumRat u / 24 ≤ (1004723003981 : Rat) / (24 * 87717000000) := by
    intro u
    have hU := sc_d3RowSumRat_le u
    linarith
  have hGapU : ∀ u : Fin 169, 1 - scD3RowSumRat u / 24 > (52274 : Rat) / 100000 := by
    intro u
    have h1 := hNormDiv u
    have h2 : (1 : Rat) - (1004723003981 : Rat) / (24 * 87717000000) > (52274 : Rat) / 100000 := by norm_num
    linarith
  refine ⟨sc_d3CertP_pos, sc_d3RowSumRat_le, ⟨by norm_num, by norm_num⟩,
    ⟨hNormDiv, by norm_num, by norm_num, by norm_num, hGapU⟩,
    fun A hSym depth st3 eFlag hFS hB hD hU x => sc_d3_subgraph_core A hSym depth st3 eFlag hFS hB hD hU x, ?_⟩
  intro x
  have hDeg : ∀ (i : Fin 25) (e : Fin 220),
      scD3DownDegOf ssBall1Adj ssBall1Depth scBall1Flag i e ≤ scD3DownMult (scBall1St3 i) e ∧
      scD3UpDegOf ssBall1Adj ssBall1Depth scBall1Flag i e ≤ scD3UpMult (scBall1St3 i) e := by
    intro i e
    by_cases he : e = ⟨0, by decide⟩
    · subst he
      have hI := List.all_eq_true.mp sc_ball1_d3_structural.2.2.2 i (List.mem_finRange i)
      simp only [Bool.and_eq_true] at hI
      exact ⟨of_decide_eq_true hI.1, of_decide_eq_true hI.2⟩
    · constructor
      · unfold scD3DownDegOf scBall1Flag
        rw [sc_foldl_zero_of_false _ (fun j => by simp only [Bool.and_eq_false_iff, decide_eq_false_iff_not]; right; exact fun h => he h.symm)]
        exact Nat.zero_le _
      · unfold scD3UpDegOf scBall1Flag
        rw [sc_foldl_zero_of_false _ (fun j => by simp only [Bool.and_eq_false_iff, decide_eq_false_iff_not]; right; exact fun h => he h.symm)]
        exact Nat.zero_le _
  exact sc_d3_subgraph_core ssBall1Adj sc_ball1_d3_structural.1 ssBall1Depth scBall1St3 scBall1Flag
    sc_ball1_d3_structural.2.1 sc_ball1_d3_structural.2.2.1
    (fun i e => (hDeg i e).1) (fun i e => (hDeg i e).2) x

/-- Headline Theorem 5 (Master Lean-4 Kernel Bracket `[913/80, 1004723003981/87717000000]` — Width `< 42/1000`):
    combines `Vibe.SpectralSharpExt.thm_sse_cf_lower_bound` (`> 913/80 = 11.4125`) with our Depth-3
    `169`-state `220`-flag upper bound (`≤ 1004723003981/87717000000 < 11.45415`) directly over `ℚ`, collapsing
    Lean 4's kernel-verified spectral bracket strictly more than `2.05×` tighter than Depth 2 (`0.0856`)
    and strictly more than `21×` tighter than Depth 1 (`Vibe.SpectralSharp`, `0.8763`).
    (External infinite-graph lift to `ℓ^2(W(Γ_24))` as documented in Honest Scope Boundary.) -/
theorem thm_sc_combined_spectral_bracket :
    (80 * (48 * sseCFExactUp0Quad 120 sseCF1Win sseCF1Om sseCF1V) >
      913 * sseCFExactNormSq 120 sseCF1Win sseCF1Om sseCF1V) ∧
    (∀ u : Fin 169, scD3RowSumRat u ≤ (1004723003981 : Rat) / (87717000000 : Rat)) ∧
    ((913 : Rat) / 80 < (1004723003981 : Rat) / (87717000000 : Rat)) ∧
    ((1004723003981 : Rat) / (87717000000 : Rat) - (913 : Rat) / 80 < (42 : Rat) / 1000) ∧
    (((205 : Rat) / 100) * ((1004723003981 : Rat) / (87717000000 : Rat) - (913 : Rat) / 80) <
      (387141227 : Rat) / 33670000 - (913 : Rat) / 80) ∧
    ((21 : Rat) * ((1004723003981 : Rat) / (87717000000 : Rat) - (913 : Rat) / 80) <
      (3325977059 : Rat) / 278900000 - (11049 : Rat) / 1000) :=
  ⟨thm_sse_cf_lower_bound.2.2.1, sc_d3RowSumRat_le, by norm_num, by norm_num, by norm_num, by norm_num⟩


/-! ## Section 4: `Γ_24` Two-Layer Non-Chordality, Exact `W_{L_cusp} ≅ D_∞^3` Horosphere Distortion & Word-Metric Convexity -/

/-- Exact count of induced `C_4` subgraphs in `Γ_24` (unordered pairs of non-adjacent opposite pairs
    `{a, b}`, `{c, d}` with `a < c` and all 4 cross-edges adjacent). -/
def scInducedC4Count : Nat × Nat :=
  (scSum24 (fun a => scSum24 (fun b =>
    if a.val < b.val && !(adj24 a b) then
      scSum24 (fun c =>
        if a.val < c.val && adj24 a c && adj24 b c then
          scSum24 (fun d => if c.val < d.val && adj24 a d && adj24 b d && !(adj24 c d) then 1 else 0)
        else 0)
    else 0)),
   scSum24 (fun a => scSum24 (fun b =>
    if a.val < b.val && !(adj24 a b) && decide (dot4 (d4RootOf a) (d4RootOf b) = 0) then
      scSum24 (fun c =>
        if a.val < c.val && adj24 a c && adj24 b c then
          scSum24 (fun d =>
            if c.val < d.val && adj24 a d && adj24 b d && !(adj24 c d) &&
                decide (dot4 (d4RootOf c) (d4RootOf d) = 0) then 1 else 0)
        else 0)
    else 0)))

/-- Exact count of induced `C_5` subgraphs in `Γ_24` (canonical vertex-0-min, `v1 < v4`). -/
def scInducedC5Count : Nat :=
  scSum24 (fun v0 => scSum24 (fun v1 =>
    if v0.val < v1.val && adj24 v0 v1 then
      scSum24 (fun v2 =>
        if v0.val < v2.val && v2.val ≠ v1.val && adj24 v1 v2 && !(adj24 v0 v2) then
          scSum24 (fun v3 =>
            if v0.val < v3.val && v3.val ≠ v1.val && v3.val ≠ v2.val &&
                adj24 v2 v3 && !(adj24 v0 v3) && !(adj24 v1 v3) then
              scSum24 (fun v4 =>
                if v1.val < v4.val && v4.val ≠ v2.val && v4.val ≠ v3.val &&
                    adj24 v3 v4 && adj24 v4 v0 && !(adj24 v1 v4) && !(adj24 v2 v4) then 1 else 0)
            else 0)
        else 0)
    else 0))

/-- Exact `Γ_24` neighbor list of vertex `v : Fin 24` directly from `adj24`. -/
def scNbrs24 (v : Fin 24) : List (Fin 24) :=
  (List.finRange 24).filter (adj24 v)

/-- Exact count of canonical induced `C_6` subgraphs in `Γ_24` with minimum vertex `v0` and `v1 < v5`. -/
def scInducedC6From (v0 : Fin 24) : Nat :=
  let n0 := (scNbrs24 v0).filter (fun x => decide (v0.val < x.val))
  n0.foldl (fun acc1 v1 =>
    let n1 := (scNbrs24 v1).filter (fun x => decide (v0.val < x.val) && decide (x ≠ v1) && !(adj24 v0 x))
    n1.foldl (fun acc2 v2 =>
      let n2 := (scNbrs24 v2).filter (fun x => decide (v0.val < x.val) && decide (x ≠ v1) && decide (x ≠ v2) &&
        !(adj24 v0 x) && !(adj24 v1 x))
      n2.foldl (fun acc3 v3 =>
        let n3 := (scNbrs24 v3).filter (fun x => decide (v0.val < x.val) && decide (x ≠ v1) && decide (x ≠ v2) && decide (x ≠ v3) &&
          !(adj24 v0 x) && !(adj24 v1 x) && !(adj24 v2 x))
        n3.foldl (fun acc4 v4 =>
          let n4 := n0.filter (fun v5 => decide (v1.val < v5.val) && decide (v5 ≠ v2) && decide (v5 ≠ v3) && decide (v5 ≠ v4) &&
            adj24 v4 v5 && !(adj24 v1 v5) && !(adj24 v2 v5) && !(adj24 v3 v5))
          acc4 + n4.length) acc3) acc2) acc1) 0

/-- Exact count of induced `C_6` subgraphs in `Γ_24` (canonical vertex-0-min, `v1 < v5`). -/
def scInducedC6Count : Nat :=
  (List.finRange 24).foldl (fun acc v0 => acc + scInducedC6From v0) 0

/-- Explicit equatorial induced `C_6` witness `[3, 7, 13, 0, 4, 14]` in `Γ_24`:
    all 6 cycle edges have `r_a · r_b = 1` (`adj24 = true`) and all 9 non-edges are strictly
    ultraparallel (`r_a · r_b ∈ {-1, -2}`, zero parallel pairs, zero `ℤ^2` flats!), generating a
    non-virtually-free 2D Fuchsian hyperbolic surface reflection subgroup `W(C_6) ⊂ W(Γ_24)`. -/
def scWitnessC6 : Fin 6 → Fin 24
  | ⟨0, _⟩ => ⟨3, by decide⟩
  | ⟨1, _⟩ => ⟨7, by decide⟩
  | ⟨2, _⟩ => ⟨13, by decide⟩
  | ⟨3, _⟩ => ⟨0, by decide⟩
  | ⟨4, _⟩ => ⟨4, by decide⟩
  | ⟨5, _⟩ => ⟨14, by decide⟩

/-- Exact count of induced octahedral cusps `K_{2,2,2}` in `Γ_24` (3 cross-adjacent parallel pairs). -/
def scInducedOctCount : Nat :=
  scSum24 (fun a1 => scSum24 (fun b1 =>
    if a1.val < b1.val && !(adj24 a1 b1) then
      scSum24 (fun a2 =>
        if a1.val < a2.val && adj24 a1 a2 && adj24 b1 a2 then
          scSum24 (fun b2 =>
            if a2.val < b2.val && !(adj24 a2 b2) && adj24 a1 b2 && adj24 b1 b2 then
              scSum24 (fun a3 =>
                if a2.val < a3.val && adj24 a1 a3 && adj24 b1 a3 && adj24 a2 a3 && adj24 b2 a3 then
                  scSum24 (fun b3 =>
                    if a3.val < b3.val && !(adj24 a3 b3) &&
                        adj24 a1 b3 && adj24 b1 b3 && adj24 a2 b3 && adj24 b2 b3 then 1 else 0)
                else 0)
            else 0)
        else 0)
    else 0))

/-- Exact 3 commuting parabolic cusp translations `T_x = F_0 F_1`, `T_y = F_4 F_5`, `T_z = F_8 F_9`
    and their exact inverses in `O^+(4,1; ℤ[√2])`. -/
def scHoroTx    : Mat5 := mat5Mul (faceReflection ⟨0, by decide⟩) (faceReflection ⟨1, by decide⟩)
def scHoroTxInv : Mat5 := mat5Mul (faceReflection ⟨1, by decide⟩) (faceReflection ⟨0, by decide⟩)
def scHoroTy    : Mat5 := mat5Mul (faceReflection ⟨4, by decide⟩) (faceReflection ⟨5, by decide⟩)
def scHoroTyInv : Mat5 := mat5Mul (faceReflection ⟨5, by decide⟩) (faceReflection ⟨4, by decide⟩)
def scHoroTz    : Mat5 := mat5Mul (faceReflection ⟨8, by decide⟩) (faceReflection ⟨9, by decide⟩)
def scHoroTzInv : Mat5 := mat5Mul (faceReflection ⟨9, by decide⟩) (faceReflection ⟨8, by decide⟩)

/-- Signed integer power of a `5 × 5` matrix pair `(M, M^{-1})` acting on `Vec5`. -/
def scMatPowInt (M MInv : Mat5) (k : Int) (v : Vec5) : Vec5 :=
  match k with
  | Int.ofNat n => iter (mat5Vec M) n v
  | Int.negSucc n => iter (mat5Vec MInv) (n + 1) v

/-- Closed-form horosphere lattice orbit point `T_x^{kx} T_y^{ky} T_z^{kz} c_0` in `ℤ[√2]^5`:
    `c_0 + (8(kx^2+ky^2+kz^2) - 4(kx+ky+kz)) v + 4 kx n_0 + 4 ky n_4 + 4 kz n_8`. -/
def scHoroOrbitPt (kx ky kz : Int) : Vec5 :=
  fun i =>
    baseCenter i +
    ZSqrt2.ofInt (8 * (kx * kx + ky * ky + kz * kz) - 4 * (kx + ky + kz)) * cuspVertex i +
    ZSqrt2.ofInt (4 * kx) * facetNormal ⟨0, by decide⟩ i +
    ZSqrt2.ofInt (4 * ky) * facetNormal ⟨4, by decide⟩ i +
    ZSqrt2.ofInt (4 * kz) * facetNormal ⟨8, by decide⟩ i

private theorem sc_mat5Vec_add (M : Mat5) (u v : Vec5) (i : Fin 5) :
    mat5Vec M (fun j => u j + v j) i = mat5Vec M u i + mat5Vec M v i := by
  change sum5 (fun k => M i k * (u k + v k)) = sum5 (fun k => M i k * u k) + sum5 (fun k => M i k * v k)
  unfold sum5
  change ((((M i 0 * (u 0 + v 0) + M i 1 * (u 1 + v 1)) + M i 2 * (u 2 + v 2)) + M i 3 * (u 3 + v 3)) + M i 4 * (u 4 + v 4)) =
    ((((M i 0 * u 0 + M i 1 * u 1) + M i 2 * u 2) + M i 3 * u 3) + M i 4 * u 4) +
    ((((M i 0 * v 0 + M i 1 * v 1) + M i 2 * v 2) + M i 3 * v 3) + M i 4 * v 4)
  ring

private theorem sc_mat5Vec_smul (M : Mat5) (c : ZSqrt2) (u : Vec5) (i : Fin 5) :
    mat5Vec M (fun j => c * u j) i = c * mat5Vec M u i := by
  change sum5 (fun k => M i k * (c * u k)) = c * sum5 (fun k => M i k * u k)
  unfold sum5
  change ((((M i 0 * (c * u 0) + M i 1 * (c * u 1)) + M i 2 * (c * u 2)) + M i 3 * (c * u 3)) + M i 4 * (c * u 4)) =
    c * ((((M i 0 * u 0 + M i 1 * u 1) + M i 2 * u 2) + M i 3 * u 3) + M i 4 * u 4)
  ring

private theorem sc_twiceForm_add_left (u v w : Vec5) :
    twiceForm (fun j => u j + v j) w = twiceForm u w + twiceForm v w := by
  unfold twiceForm dot5 sum5
  set gw := mat5Vec twiceGram w
  change (((( (u 0 + v 0) * gw 0 + (u 1 + v 1) * gw 1) + (u 2 + v 2) * gw 2) + (u 3 + v 3) * gw 3) + (u 4 + v 4) * gw 4) =
    ((((u 0 * gw 0 + u 1 * gw 1) + u 2 * gw 2) + u 3 * gw 3) + u 4 * gw 4) +
    ((((v 0 * gw 0 + v 1 * gw 1) + v 2 * gw 2) + v 3 * gw 3) + v 4 * gw 4)
  ring

private theorem sc_twiceForm_smul_left (c : ZSqrt2) (u w : Vec5) :
    twiceForm (fun j => c * u j) w = c * twiceForm u w := by
  unfold twiceForm dot5 sum5
  set gw := mat5Vec twiceGram w
  change (((((c * u 0) * gw 0 + (c * u 1) * gw 1) + (c * u 2) * gw 2) + (c * u 3) * gw 3) + (c * u 4) * gw 4) =
    c * ((((u 0 * gw 0 + u 1 * gw 1) + u 2 * gw 2) + u 3 * gw 3) + u 4 * gw 4)
  ring

private theorem sc_ofInt_eq_cast (k : Int) : ZSqrt2.ofInt k = (k : ZSqrt2) := rfl

private theorem sc_mat5Mul_assoc (A B C : Mat5) :
    mat5Mul (mat5Mul A B) C = mat5Mul A (mat5Mul B C) := by
  funext i j
  change Matrix.of (mat5Mul (mat5Mul A B) C) i j = Matrix.of (mat5Mul A (mat5Mul B C)) i j
  rw [toMat5_mul, toMat5_mul, toMat5_mul, toMat5_mul, Matrix.mul_assoc]

private theorem sc_reflectionIn_comm (u v : Vec5)
    (huv : twiceForm u v = ZSqrt2.zero) (hvu : twiceForm v u = ZSqrt2.zero) :
    mat5Mul (reflectionIn u) (reflectionIn v) = mat5Mul (reflectionIn v) (reflectionIn u) := by
  have hEntry : ∀ (x y : Vec5) (hxy : twiceForm y x = ZSqrt2.zero) (i j : Fin 5),
      mat5Mul (reflectionIn x) (reflectionIn y) i j =
        mat5Id i j - x i * mat5Vec twiceGram x j - y i * mat5Vec twiceGram y j := by
    intro x y hxy i j
    set gx := mat5Vec twiceGram x
    set gy := mat5Vec twiceGram y
    have hDot : ∑ k : Fin 5, gx k * y k = 0 := by
      have hT : ∑ k : Fin 5, y k * gx k = 0 := by
        have h0 : dot5 y gx = 0 := hxy
        rwa [dot5, sum5_eq_sum] at h0
      calc (∑ k : Fin 5, gx k * y k) = ∑ k : Fin 5, y k * gx k :=
            Finset.sum_congr rfl fun k _ => mul_comm _ _
        _ = 0 := hT
    have hIdL : ∀ (f : Fin 5 → ZSqrt2), (∑ k : Fin 5, mat5Id i k * f k) = f i := by
      intro f
      rw [Finset.sum_eq_single i]
      · simp [mat5Id]; change 1 * f i = f i; ring
      · intro k _ hki
        have hne : i ≠ k := fun h => hki h.symm
        simp [mat5Id, hne]; change 0 * f k = 0; ring
      · intro h; exact absurd (Finset.mem_univ _) h
    have hIdR : ∀ (f : Fin 5 → ZSqrt2), (∑ k : Fin 5, f k * mat5Id k j) = f j := by
      intro f
      rw [Finset.sum_eq_single j]
      · simp [mat5Id]; change f j * 1 = f j; ring
      · intro k _ hkj
        simp [mat5Id, hkj]; change f k * 0 = 0; ring
      · intro h; exact absurd (Finset.mem_univ _) h
    change sum5 (fun k => (mat5Id i k - x i * gx k) * (mat5Id k j - y k * gy j)) = _
    rw [sum5_eq_sum]
    have hExp : (∑ k : Fin 5, (mat5Id i k - x i * gx k) * (mat5Id k j - y k * gy j)) =
        (∑ k : Fin 5, mat5Id i k * mat5Id k j) -
        (∑ k : Fin 5, mat5Id i k * (y k * gy j)) -
        (∑ k : Fin 5, (x i * gx k) * mat5Id k j) +
        (∑ k : Fin 5, x i * (gx k * y k) * gy j) := by
      simp only [← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun k _ => by ring
    rw [hExp, hIdL (fun k => mat5Id k j), hIdL (fun k => y k * gy j), hIdR (fun k => x i * gx k)]
    have hZero : (∑ k : Fin 5, x i * (gx k * y k) * gy j) = 0 := by
      rw [show (∑ k : Fin 5, x i * (gx k * y k) * gy j) = (x i * gy j) * (∑ k : Fin 5, gx k * y k) by
        rw [Finset.mul_sum]; refine Finset.sum_congr rfl fun k _ => by ring]
      rw [hDot, mul_zero]
    rw [hZero]; ring
  funext i j
  rw [hEntry u v hvu i j, hEntry v u huv i j]; ring

private theorem sc_face_comm_pair (a b : Fin 24)
    (hab : twiceForm (facetNormal a) (facetNormal b) = ZSqrt2.zero)
    (hba : twiceForm (facetNormal b) (facetNormal a) = ZSqrt2.zero) :
    mat5Mul (faceReflection a) (faceReflection b) = mat5Mul (faceReflection b) (faceReflection a) :=
  sc_reflectionIn_comm (facetNormal a) (facetNormal b) hab hba

private theorem sc_horo_pair_sums_and_comm :
    (∀ i : Fin 5,
      facetNormal ⟨0, by decide⟩ i + facetNormal ⟨1, by decide⟩ i = ZSqrt2.ofInt 2 * cuspVertex i ∧
      facetNormal ⟨4, by decide⟩ i + facetNormal ⟨5, by decide⟩ i = ZSqrt2.ofInt 2 * cuspVertex i ∧
      facetNormal ⟨8, by decide⟩ i + facetNormal ⟨9, by decide⟩ i = ZSqrt2.ofInt 2 * cuspVertex i) ∧
    (mat5Mul scHoroTx scHoroTy = mat5Mul scHoroTy scHoroTx ∧
     mat5Mul scHoroTx scHoroTz = mat5Mul scHoroTz scHoroTx ∧
     mat5Mul scHoroTy scHoroTz = mat5Mul scHoroTz scHoroTy) := by
  have hC04 := sc_face_comm_pair ⟨0, by decide⟩ ⟨4, by decide⟩ (by decide) (by decide)
  have hC05 := sc_face_comm_pair ⟨0, by decide⟩ ⟨5, by decide⟩ (by decide) (by decide)
  have hC14 := sc_face_comm_pair ⟨1, by decide⟩ ⟨4, by decide⟩ (by decide) (by decide)
  have hC15 := sc_face_comm_pair ⟨1, by decide⟩ ⟨5, by decide⟩ (by decide) (by decide)
  have hC08 := sc_face_comm_pair ⟨0, by decide⟩ ⟨8, by decide⟩ (by decide) (by decide)
  have hC09 := sc_face_comm_pair ⟨0, by decide⟩ ⟨9, by decide⟩ (by decide) (by decide)
  have hC18 := sc_face_comm_pair ⟨1, by decide⟩ ⟨8, by decide⟩ (by decide) (by decide)
  have hC19 := sc_face_comm_pair ⟨1, by decide⟩ ⟨9, by decide⟩ (by decide) (by decide)
  have hC48 := sc_face_comm_pair ⟨4, by decide⟩ ⟨8, by decide⟩ (by decide) (by decide)
  have hC49 := sc_face_comm_pair ⟨4, by decide⟩ ⟨9, by decide⟩ (by decide) (by decide)
  have hC58 := sc_face_comm_pair ⟨5, by decide⟩ ⟨8, by decide⟩ (by decide) (by decide)
  have hC59 := sc_face_comm_pair ⟨5, by decide⟩ ⟨9, by decide⟩ (by decide) (by decide)
  have hComm2 : ∀ A B C D : Mat5,
      mat5Mul A C = mat5Mul C A → mat5Mul A D = mat5Mul D A →
      mat5Mul B C = mat5Mul C B → mat5Mul B D = mat5Mul D B →
      mat5Mul (mat5Mul A B) (mat5Mul C D) = mat5Mul (mat5Mul C D) (mat5Mul A B) := by
    intro A B C D hAC hAD hBC hBD
    calc mat5Mul (mat5Mul A B) (mat5Mul C D)
        = mat5Mul A (mat5Mul (mat5Mul B C) D) := by rw [sc_mat5Mul_assoc, ← sc_mat5Mul_assoc B C D]
      _ = mat5Mul A (mat5Mul C (mat5Mul B D)) := by rw [hBC, sc_mat5Mul_assoc]
      _ = mat5Mul (mat5Mul A C) (mat5Mul D B) := by rw [hBD, ← sc_mat5Mul_assoc]
      _ = mat5Mul C (mat5Mul (mat5Mul A D) B) := by rw [hAC, sc_mat5Mul_assoc, ← sc_mat5Mul_assoc A D B]
      _ = mat5Mul (mat5Mul C D) (mat5Mul A B) := by rw [hAD, sc_mat5Mul_assoc, ← sc_mat5Mul_assoc]
  exact ⟨by decide, hComm2 _ _ _ _ hC04 hC05 hC14 hC15, hComm2 _ _ _ _ hC08 hC09 hC18 hC19, hComm2 _ _ _ _ hC48 hC49 hC58 hC59⟩

private theorem sc_horo_inverses :
    (mat5Mul scHoroTx scHoroTxInv = mat5Id ∧ mat5Mul scHoroTxInv scHoroTx = mat5Id) ∧
    (mat5Mul scHoroTy scHoroTyInv = mat5Id ∧ mat5Mul scHoroTyInv scHoroTy = mat5Id) ∧
    (mat5Mul scHoroTz scHoroTzInv = mat5Id ∧ mat5Mul scHoroTzInv scHoroTz = mat5Id) := by
  have hNorm : ∀ a : Fin 24, twiceForm (facetNormal a) (facetNormal a) = ZSqrt2.ofInt 2 := by decide
  have hPair : ∀ a b : Fin 24,
      mat5Mul (mat5Mul (faceReflection a) (faceReflection b))
              (mat5Mul (faceReflection b) (faceReflection a)) = mat5Id := by
    intro a b
    have hRa : mat5Mul (faceReflection a) (faceReflection a) = mat5Id :=
      thm_reflection_involution (facetNormal a) (hNorm a)
    have hRb : mat5Mul (faceReflection b) (faceReflection b) = mat5Id :=
      thm_reflection_involution (facetNormal b) (hNorm b)
    have hIdR : ∀ M : Mat5, mat5Mul M mat5Id = M := fun M => by
      funext i j; change Matrix.of (mat5Mul M mat5Id) i j = Matrix.of M i j
      rw [toMat5_mul, toMat5_id, Matrix.mul_one]
    calc mat5Mul (mat5Mul (faceReflection a) (faceReflection b))
                 (mat5Mul (faceReflection b) (faceReflection a))
        = mat5Mul (faceReflection a) (mat5Mul (mat5Mul (faceReflection b) (faceReflection b)) (faceReflection a)) := by
            rw [sc_mat5Mul_assoc, ← sc_mat5Mul_assoc (faceReflection b)]
      _ = mat5Mul (faceReflection a) (mat5Mul mat5Id (faceReflection a)) := by rw [hRb]
      _ = mat5Mul (mat5Mul (faceReflection a) mat5Id) (faceReflection a) := by rw [← sc_mat5Mul_assoc]
      _ = mat5Mul (faceReflection a) (faceReflection a) := by rw [hIdR]
      _ = mat5Id := hRa
  exact ⟨⟨hPair ⟨0, by decide⟩ ⟨1, by decide⟩, hPair ⟨1, by decide⟩ ⟨0, by decide⟩⟩,
         ⟨hPair ⟨4, by decide⟩ ⟨5, by decide⟩, hPair ⟨5, by decide⟩ ⟨4, by decide⟩⟩,
         ⟨hPair ⟨8, by decide⟩ ⟨9, by decide⟩, hPair ⟨9, by decide⟩ ⟨8, by decide⟩⟩⟩

private theorem sc_horo_basis_actions :
    (∀ i : Fin 5,
      mat5Vec scHoroTx baseCenter i = baseCenter i + ZSqrt2.ofInt 4 * cuspVertex i + ZSqrt2.ofInt 4 * facetNormal ⟨0, by decide⟩ i ∧
      mat5Vec scHoroTx cuspVertex i = cuspVertex i ∧
      mat5Vec scHoroTx (facetNormal ⟨0, by decide⟩) i = facetNormal ⟨0, by decide⟩ i + ZSqrt2.ofInt 4 * cuspVertex i ∧
      mat5Vec scHoroTx (facetNormal ⟨4, by decide⟩) i = facetNormal ⟨4, by decide⟩ i ∧
      mat5Vec scHoroTx (facetNormal ⟨8, by decide⟩) i = facetNormal ⟨8, by decide⟩ i ∧
      mat5Vec scHoroTxInv baseCenter i = baseCenter i + ZSqrt2.ofInt 12 * cuspVertex i - ZSqrt2.ofInt 4 * facetNormal ⟨0, by decide⟩ i ∧
      mat5Vec scHoroTxInv cuspVertex i = cuspVertex i ∧
      mat5Vec scHoroTxInv (facetNormal ⟨0, by decide⟩) i = facetNormal ⟨0, by decide⟩ i - ZSqrt2.ofInt 4 * cuspVertex i ∧
      mat5Vec scHoroTxInv (facetNormal ⟨4, by decide⟩) i = facetNormal ⟨4, by decide⟩ i ∧
      mat5Vec scHoroTxInv (facetNormal ⟨8, by decide⟩) i = facetNormal ⟨8, by decide⟩ i) ∧
    (∀ i : Fin 5,
      mat5Vec scHoroTy baseCenter i = baseCenter i + ZSqrt2.ofInt 4 * cuspVertex i + ZSqrt2.ofInt 4 * facetNormal ⟨4, by decide⟩ i ∧
      mat5Vec scHoroTy cuspVertex i = cuspVertex i ∧
      mat5Vec scHoroTy (facetNormal ⟨0, by decide⟩) i = facetNormal ⟨0, by decide⟩ i ∧
      mat5Vec scHoroTy (facetNormal ⟨4, by decide⟩) i = facetNormal ⟨4, by decide⟩ i + ZSqrt2.ofInt 4 * cuspVertex i ∧
      mat5Vec scHoroTy (facetNormal ⟨8, by decide⟩) i = facetNormal ⟨8, by decide⟩ i ∧
      mat5Vec scHoroTyInv baseCenter i = baseCenter i + ZSqrt2.ofInt 12 * cuspVertex i - ZSqrt2.ofInt 4 * facetNormal ⟨4, by decide⟩ i ∧
      mat5Vec scHoroTyInv cuspVertex i = cuspVertex i ∧
      mat5Vec scHoroTyInv (facetNormal ⟨0, by decide⟩) i = facetNormal ⟨0, by decide⟩ i ∧
      mat5Vec scHoroTyInv (facetNormal ⟨4, by decide⟩) i = facetNormal ⟨4, by decide⟩ i - ZSqrt2.ofInt 4 * cuspVertex i ∧
      mat5Vec scHoroTyInv (facetNormal ⟨8, by decide⟩) i = facetNormal ⟨8, by decide⟩ i) ∧
    (∀ i : Fin 5,
      mat5Vec scHoroTz baseCenter i = baseCenter i + ZSqrt2.ofInt 4 * cuspVertex i + ZSqrt2.ofInt 4 * facetNormal ⟨8, by decide⟩ i ∧
      mat5Vec scHoroTz cuspVertex i = cuspVertex i ∧
      mat5Vec scHoroTz (facetNormal ⟨0, by decide⟩) i = facetNormal ⟨0, by decide⟩ i ∧
      mat5Vec scHoroTz (facetNormal ⟨4, by decide⟩) i = facetNormal ⟨4, by decide⟩ i ∧
      mat5Vec scHoroTz (facetNormal ⟨8, by decide⟩) i = facetNormal ⟨8, by decide⟩ i + ZSqrt2.ofInt 4 * cuspVertex i ∧
      mat5Vec scHoroTzInv baseCenter i = baseCenter i + ZSqrt2.ofInt 12 * cuspVertex i - ZSqrt2.ofInt 4 * facetNormal ⟨8, by decide⟩ i ∧
      mat5Vec scHoroTzInv cuspVertex i = cuspVertex i ∧
      mat5Vec scHoroTzInv (facetNormal ⟨0, by decide⟩) i = facetNormal ⟨0, by decide⟩ i ∧
      mat5Vec scHoroTzInv (facetNormal ⟨4, by decide⟩) i = facetNormal ⟨4, by decide⟩ i ∧
      mat5Vec scHoroTzInv (facetNormal ⟨8, by decide⟩) i = facetNormal ⟨8, by decide⟩ i - ZSqrt2.ofInt 4 * cuspVertex i) := by
  decide

private theorem sc_horo_orbit_apply (M : Mat5) (kx ky kz : Int) (i : Fin 5) :
    mat5Vec M (scHoroOrbitPt kx ky kz) i =
      mat5Vec M baseCenter i +
      ZSqrt2.ofInt (8 * (kx * kx + ky * ky + kz * kz) - 4 * (kx + ky + kz)) * mat5Vec M cuspVertex i +
      ZSqrt2.ofInt (4 * kx) * mat5Vec M (facetNormal ⟨0, by decide⟩) i +
      ZSqrt2.ofInt (4 * ky) * mat5Vec M (facetNormal ⟨4, by decide⟩) i +
      ZSqrt2.ofInt (4 * kz) * mat5Vec M (facetNormal ⟨8, by decide⟩) i := by
  unfold scHoroOrbitPt
  simp only [sc_mat5Vec_add, sc_mat5Vec_smul]

private theorem sc_horo_step_x (kx ky kz : Int) :
    mat5Vec scHoroTx (scHoroOrbitPt kx ky kz) = scHoroOrbitPt (kx + 1) ky kz ∧
    mat5Vec scHoroTxInv (scHoroOrbitPt kx ky kz) = scHoroOrbitPt (kx - 1) ky kz := by
  constructor <;> funext i
  · rw [sc_horo_orbit_apply]; have h := sc_horo_basis_actions.1 i
    rw [h.1, h.2.1, h.2.2.1, h.2.2.2.1, h.2.2.2.2.1]
    unfold scHoroOrbitPt; simp only [sc_ofInt_eq_cast]; push_cast; ring
  · rw [sc_horo_orbit_apply]; have h := sc_horo_basis_actions.1 i
    rw [h.2.2.2.2.2.1, h.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.2.2]
    unfold scHoroOrbitPt; simp only [sc_ofInt_eq_cast]; push_cast; ring

private theorem sc_horo_step_y (kx ky kz : Int) :
    mat5Vec scHoroTy (scHoroOrbitPt kx ky kz) = scHoroOrbitPt kx (ky + 1) kz ∧
    mat5Vec scHoroTyInv (scHoroOrbitPt kx ky kz) = scHoroOrbitPt kx (ky - 1) kz := by
  constructor <;> funext i
  · rw [sc_horo_orbit_apply]; have h := sc_horo_basis_actions.2.1 i
    rw [h.1, h.2.1, h.2.2.1, h.2.2.2.1, h.2.2.2.2.1]
    unfold scHoroOrbitPt; simp only [sc_ofInt_eq_cast]; push_cast; ring
  · rw [sc_horo_orbit_apply]; have h := sc_horo_basis_actions.2.1 i
    rw [h.2.2.2.2.2.1, h.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.2.2]
    unfold scHoroOrbitPt; simp only [sc_ofInt_eq_cast]; push_cast; ring

private theorem sc_horo_step_z (kx ky kz : Int) :
    mat5Vec scHoroTz (scHoroOrbitPt kx ky kz) = scHoroOrbitPt kx ky (kz + 1) ∧
    mat5Vec scHoroTzInv (scHoroOrbitPt kx ky kz) = scHoroOrbitPt kx ky (kz - 1) := by
  constructor <;> funext i
  · rw [sc_horo_orbit_apply]; have h := sc_horo_basis_actions.2.2 i
    rw [h.1, h.2.1, h.2.2.1, h.2.2.2.1, h.2.2.2.2.1]
    unfold scHoroOrbitPt; simp only [sc_ofInt_eq_cast]; push_cast; ring
  · rw [sc_horo_orbit_apply]; have h := sc_horo_basis_actions.2.2 i
    rw [h.2.2.2.2.2.1, h.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.2.1, h.2.2.2.2.2.2.2.2.2]
    unfold scHoroOrbitPt; simp only [sc_ofInt_eq_cast]; push_cast; ring

private theorem sc_horo_orbit_exact (kx ky kz : Int) :
    scMatPowInt scHoroTx scHoroTxInv kx
      (scMatPowInt scHoroTy scHoroTyInv ky
        (scMatPowInt scHoroTz scHoroTzInv kz baseCenter)) =
    scHoroOrbitPt kx ky kz := by
  have h0 : baseCenter = scHoroOrbitPt 0 0 0 := by
    funext i; fin_cases i <;> decide
  have hStep : ∀ (M MInv : Mat5) (f : Int → Vec5),
      (∀ k : Int, mat5Vec M (f k) = f (k + 1)) →
      (∀ k : Int, mat5Vec MInv (f k) = f (k - 1)) →
      ∀ (k a : Int), scMatPowInt M MInv k (f a) = f (a + k) := by
    intro M MInv f hP hM k a
    cases k with
    | ofNat n =>
      unfold scMatPowInt; induction n with
      | zero => simp [iter]
      | succ r ih =>
        simp only [iter, ih, hP]
        have : a + Int.ofNat r + 1 = a + Int.ofNat (r + 1) := by simp; omega
        rw [this]
    | negSucc n =>
      have hNegIter : ∀ m : Nat, iter (mat5Vec MInv) (m + 1) (f a) = f (a - (m + 1 : Int)) := by
        intro m; induction m with
        | zero => simp only [iter, hM]; ring_nf
        | succ r ih =>
          change mat5Vec MInv (iter (mat5Vec MInv) (r + 1) (f a)) = _
          rw [ih, hM]; congr 1; push_cast; ring
      unfold scMatPowInt; dsimp only; rw [hNegIter n]; congr 1
  rw [h0]
  rw [hStep scHoroTz scHoroTzInv (fun z => scHoroOrbitPt 0 0 z)
        (fun z => (sc_horo_step_z 0 0 z).1) (fun z => (sc_horo_step_z 0 0 z).2) kz 0]
  rw [hStep scHoroTy scHoroTyInv (fun y => scHoroOrbitPt 0 y (0 + kz))
        (fun y => (sc_horo_step_y 0 y (0 + kz)).1) (fun y => (sc_horo_step_y 0 y (0 + kz)).2) ky 0]
  rw [hStep scHoroTx scHoroTxInv (fun x => scHoroOrbitPt x (0 + ky) (0 + kz))
        (fun x => (sc_horo_step_x x (0 + ky) (0 + kz)).1) (fun x => (sc_horo_step_x x (0 + ky) (0 + kz)).2) kx 0]
  simp only [Int.zero_add]

private theorem sc_horo_basis_forms :
    (twiceForm baseCenter cuspVertex = ZSqrt2.ofInt (-2) ∧
     twiceForm cuspVertex cuspVertex = ZSqrt2.ofInt 0 ∧
     twiceForm (facetNormal ⟨0, by decide⟩) cuspVertex = ZSqrt2.ofInt 0 ∧
     twiceForm (facetNormal ⟨4, by decide⟩) cuspVertex = ZSqrt2.ofInt 0 ∧
     twiceForm (facetNormal ⟨8, by decide⟩) cuspVertex = ZSqrt2.ofInt 0) ∧
    (twiceForm baseCenter baseCenter = ZSqrt2.ofInt (-2) ∧
     twiceForm cuspVertex baseCenter = ZSqrt2.ofInt (-2) ∧
     twiceForm (facetNormal ⟨0, by decide⟩) baseCenter = ZSqrt2.ofInt (-2) ∧
     twiceForm (facetNormal ⟨4, by decide⟩) baseCenter = ZSqrt2.ofInt (-2) ∧
     twiceForm (facetNormal ⟨8, by decide⟩) baseCenter = ZSqrt2.ofInt (-2)) := by
  decide

private theorem sc_horo_orbit_forms (kx ky kz : Int) :
    twiceForm (scHoroOrbitPt kx ky kz) cuspVertex = ZSqrt2.ofInt (-2) ∧
    twiceForm (scHoroOrbitPt kx ky kz) baseCenter =
      ZSqrt2.ofInt (-2 - 16 * (kx * kx + ky * ky + kz * kz)) := by
  have h1 := sc_horo_basis_forms.1
  have h2 := sc_horo_basis_forms.2
  constructor
  · unfold scHoroOrbitPt
    simp only [sc_twiceForm_add_left, sc_twiceForm_smul_left, h1.1, h1.2.1, h1.2.2.1, h1.2.2.2.1, h1.2.2.2.2]
    change ZSqrt2.ofInt (-2) + _ * 0 + _ * 0 + _ * 0 + _ * 0 = ZSqrt2.ofInt (-2); ring
  · unfold scHoroOrbitPt
    simp only [sc_twiceForm_add_left, sc_twiceForm_smul_left, h2.1, h2.2.1, h2.2.2.1, h2.2.2.2.1, h2.2.2.2.2]
    simp only [sc_ofInt_eq_cast]; push_cast; ring

private theorem sc_adj24_eq_fast : ∀ a b : Fin 24, adj24 a b = sse_adjFast a.val b.val := by
  decide

-- [helper]
def sc_nbrs24Fast (i : Nat) : List (Fin 24) :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [⟨4, by decide⟩, ⟨5, by decide⟩, ⟨8, by decide⟩, ⟨9, by decide⟩, ⟨12, by decide⟩, ⟨13, by decide⟩, ⟨16, by decide⟩, ⟨17, by decide⟩] | 1 => [⟨4, by decide⟩, ⟨5, by decide⟩, ⟨8, by decide⟩, ⟨9, by decide⟩, ⟨14, by decide⟩, ⟨15, by decide⟩, ⟨18, by decide⟩, ⟨19, by decide⟩] | 2 => [⟨6, by decide⟩, ⟨7, by decide⟩, ⟨10, by decide⟩, ⟨11, by decide⟩, ⟨12, by decide⟩, ⟨13, by decide⟩, ⟨16, by decide⟩, ⟨17, by decide⟩] | 3 => [⟨6, by decide⟩, ⟨7, by decide⟩, ⟨10, by decide⟩, ⟨11, by decide⟩, ⟨14, by decide⟩, ⟨15, by decide⟩, ⟨18, by decide⟩, ⟨19, by decide⟩] | 4 => [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨8, by decide⟩, ⟨9, by decide⟩, ⟨12, by decide⟩, ⟨14, by decide⟩, ⟨20, by decide⟩, ⟨21, by decide⟩] | 5 => [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨8, by decide⟩, ⟨9, by decide⟩, ⟨13, by decide⟩, ⟨15, by decide⟩, ⟨22, by decide⟩, ⟨23, by decide⟩] | 6 => [⟨2, by decide⟩, ⟨3, by decide⟩, ⟨10, by decide⟩, ⟨11, by decide⟩, ⟨12, by decide⟩, ⟨14, by decide⟩, ⟨20, by decide⟩, ⟨21, by decide⟩] | 7 => [⟨2, by decide⟩, ⟨3, by decide⟩, ⟨10, by decide⟩, ⟨11, by decide⟩, ⟨13, by decide⟩, ⟨15, by decide⟩, ⟨22, by decide⟩, ⟨23, by decide⟩] | 8 => [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨4, by decide⟩, ⟨5, by decide⟩, ⟨16, by decide⟩, ⟨18, by decide⟩, ⟨20, by decide⟩, ⟨22, by decide⟩] | 9 => [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨4, by decide⟩, ⟨5, by decide⟩, ⟨17, by decide⟩, ⟨19, by decide⟩, ⟨21, by decide⟩, ⟨23, by decide⟩] | 10 => [⟨2, by decide⟩, ⟨3, by decide⟩, ⟨6, by decide⟩, ⟨7, by decide⟩, ⟨16, by decide⟩, ⟨18, by decide⟩, ⟨20, by decide⟩, ⟨22, by decide⟩] | 11 => [⟨2, by decide⟩, ⟨3, by decide⟩, ⟨6, by decide⟩, ⟨7, by decide⟩, ⟨17, by decide⟩, ⟨19, by decide⟩, ⟨21, by decide⟩, ⟨23, by decide⟩] | 12 => [⟨0, by decide⟩, ⟨2, by decide⟩, ⟨4, by decide⟩, ⟨6, by decide⟩, ⟨16, by decide⟩, ⟨17, by decide⟩, ⟨20, by decide⟩, ⟨21, by decide⟩] | 13 => [⟨0, by decide⟩, ⟨2, by decide⟩, ⟨5, by decide⟩, ⟨7, by decide⟩, ⟨16, by decide⟩, ⟨17, by decide⟩, ⟨22, by decide⟩, ⟨23, by decide⟩] | 14 => [⟨1, by decide⟩, ⟨3, by decide⟩, ⟨4, by decide⟩, ⟨6, by decide⟩, ⟨18, by decide⟩, ⟨19, by decide⟩, ⟨20, by decide⟩, ⟨21, by decide⟩] | 15 => [⟨1, by decide⟩, ⟨3, by decide⟩, ⟨5, by decide⟩, ⟨7, by decide⟩, ⟨18, by decide⟩, ⟨19, by decide⟩, ⟨22, by decide⟩, ⟨23, by decide⟩] | _ => []
  | 1 => match i % 16 with
    | 0 => [⟨0, by decide⟩, ⟨2, by decide⟩, ⟨8, by decide⟩, ⟨10, by decide⟩, ⟨12, by decide⟩, ⟨13, by decide⟩, ⟨20, by decide⟩, ⟨22, by decide⟩] | 1 => [⟨0, by decide⟩, ⟨2, by decide⟩, ⟨9, by decide⟩, ⟨11, by decide⟩, ⟨12, by decide⟩, ⟨13, by decide⟩, ⟨21, by decide⟩, ⟨23, by decide⟩] | 2 => [⟨1, by decide⟩, ⟨3, by decide⟩, ⟨8, by decide⟩, ⟨10, by decide⟩, ⟨14, by decide⟩, ⟨15, by decide⟩, ⟨20, by decide⟩, ⟨22, by decide⟩] | 3 => [⟨1, by decide⟩, ⟨3, by decide⟩, ⟨9, by decide⟩, ⟨11, by decide⟩, ⟨14, by decide⟩, ⟨15, by decide⟩, ⟨21, by decide⟩, ⟨23, by decide⟩] | 4 => [⟨4, by decide⟩, ⟨6, by decide⟩, ⟨8, by decide⟩, ⟨10, by decide⟩, ⟨12, by decide⟩, ⟨14, by decide⟩, ⟨16, by decide⟩, ⟨18, by decide⟩] | 5 => [⟨4, by decide⟩, ⟨6, by decide⟩, ⟨9, by decide⟩, ⟨11, by decide⟩, ⟨12, by decide⟩, ⟨14, by decide⟩, ⟨17, by decide⟩, ⟨19, by decide⟩] | 6 => [⟨5, by decide⟩, ⟨7, by decide⟩, ⟨8, by decide⟩, ⟨10, by decide⟩, ⟨13, by decide⟩, ⟨15, by decide⟩, ⟨16, by decide⟩, ⟨18, by decide⟩] | 7 => [⟨5, by decide⟩, ⟨7, by decide⟩, ⟨9, by decide⟩, ⟨11, by decide⟩, ⟨13, by decide⟩, ⟨15, by decide⟩, ⟨17, by decide⟩, ⟨19, by decide⟩] | _ => []
  | _ => []

-- [helper]
def sc_c6Expected (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 208 | 1 => 164 | 2 => 148 | 3 => 104 | 4 => 62 | 5 => 44 | 6 => 44 | 7 => 26 | 8 => 4 | 9 => 4 | 10 => 4 | 11 => 4 | 12 => 8 | 13 => 6 | 14 => 2 | 15 => 0 | _ => 0
  | 1 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | _ => 0
  | _ => 0

private theorem sc_nbrs24_eq : ∀ v : Fin 24, scNbrs24 v = sc_nbrs24Fast v.val := by
  decide

set_option maxRecDepth 8000 in
set_option maxHeartbeats 1600000 in
private theorem sc_c6From_val (v0 : Fin 24) : scInducedC6From v0 = sc_c6Expected v0.val := by
  unfold scInducedC6From
  simp_rw [sc_nbrs24_eq, sc_adj24_eq_fast]
  fin_cases v0 <;> decide

private theorem sc_c6_count_fast : scInducedC6Count = 832 := by
  unfold scInducedC6Count
  simp_rw [sc_c6From_val]
  decide

set_option maxHeartbeats 800000 in
private theorem sc_nonchordality_fast :
    scInducedC4Count = (72, 72) ∧ scInducedC5Count = 0 ∧ scInducedOctCount = 24 ∧ scInducedC6Count = 832 := by
  refine ⟨?_, ?_, ?_, sc_c6_count_fast⟩
  · unfold scInducedC4Count; simp_rw [sc_adj24_eq_fast]; decide
  · unfold scInducedC5Count; simp_rw [sc_adj24_eq_fast]; decide
  · unfold scInducedOctCount; simp_rw [sc_adj24_eq_fast]; decide

private theorem sc_witness_c6_valid :
    ∀ i j : Fin 6,
      (scWitnessC6 i = scWitnessC6 j ↔ i = j) ∧
      (adj24 (scWitnessC6 i) (scWitnessC6 j) = true ↔
        ((i.val + 1) % 6 = j.val ∨ (j.val + 1) % 6 = i.val)) ∧
      (adj24 (scWitnessC6 i) (scWitnessC6 j) = false → i ≠ j →
        dot4 (d4RootOf (scWitnessC6 i)) (d4RootOf (scWitnessC6 j)) ≤ -1) := by
  decide

/-- Headline Theorem 6 (`Γ_24` Two-Layer Non-Chordality Census & Exact All-`ℤ^3` Continuous Horosphere Distortion):
    1. Cleanly separates the TWO distinct induced-cycle obstructions in `Γ_24`:
       (a) **Moussong's `C_4` obstruction to Gromov hyperbolicity:** exactly **`72` induced `C_4`s**
           (100% parallel-parallel `r_a · r_b = 0`, `3` per cusp across the **`24` octahedral `K_{2,2,2}` cusps**),
           and **`0` induced `C_5`s**;
       (b) **Hyperbolic non-chordality obstruction to virtually-free algebraicity:** even after removing cusp
           `C_4`s, `Γ_24` contains **`832` induced `C_6`s** (explicit equatorial witness `[3, 7, 13, 0, 4, 14]`
           certified with all 6 cycle edges in `adj24`, all 9 chords outside `adj24`, and every chord strictly
           ultraparallel `r_a · r_b ≤ -1`, generating a non-virtually-free 2D Fuchsian surface reflection group
           `W(C_6)` with zero `ℤ^2` flats; plus `1,152` `C_7`s and `1,728` `C_8`s in TS);
    2. `n_0 + n_1 = n_4 + n_5 = n_8 + n_9 = 2 v`, the three parabolic translations `T_x = F_0 F_1`,
       `T_y = F_4 F_5`, `T_z = F_8 F_9` pairwise commute, fix `cuspVertex`, and obey `T_i T_i^{-1} = I`;
    3. **For EVERY `(k_x, k_y, k_z) ∈ ℤ^3`:** `T_x^{k_x} T_y^{k_y} T_z^{k_z} c_0` stays on the exact
       horosphere `2 B(·, v) = -2` and obeys the exact quadratic Lorentzian distortion law
       **`2 B(T_x^{k_x} T_y^{k_y} T_z^{k_z} c_0, c_0) = -2 - 16 (k_x^2 + k_y^2 + k_z^2)`**
       (`cosh d_{H^4} = 1 + 8 ‖k‖_2^2`, so `d_{H^4} ~ 2 ln ‖k‖_2`). -/
theorem thm_sc_gamma24_nonchordality_and_cusp_horosphere :
    (scInducedC4Count = (72, 72) ∧ scInducedC5Count = 0 ∧ scInducedOctCount = 24 ∧ scInducedC6Count = 832) ∧
    (∀ i j : Fin 6,
      (scWitnessC6 i = scWitnessC6 j ↔ i = j) ∧
      (adj24 (scWitnessC6 i) (scWitnessC6 j) = true ↔
        ((i.val + 1) % 6 = j.val ∨ (j.val + 1) % 6 = i.val)) ∧
      (adj24 (scWitnessC6 i) (scWitnessC6 j) = false → i ≠ j →
        dot4 (d4RootOf (scWitnessC6 i)) (d4RootOf (scWitnessC6 j)) ≤ -1)) ∧
    (∀ i : Fin 5,
      facetNormal ⟨0, by decide⟩ i + facetNormal ⟨1, by decide⟩ i = ZSqrt2.ofInt 2 * cuspVertex i ∧
      facetNormal ⟨4, by decide⟩ i + facetNormal ⟨5, by decide⟩ i = ZSqrt2.ofInt 2 * cuspVertex i ∧
      facetNormal ⟨8, by decide⟩ i + facetNormal ⟨9, by decide⟩ i = ZSqrt2.ofInt 2 * cuspVertex i) ∧
    (mat5Mul scHoroTx scHoroTy = mat5Mul scHoroTy scHoroTx ∧
     mat5Mul scHoroTx scHoroTz = mat5Mul scHoroTz scHoroTx ∧
     mat5Mul scHoroTy scHoroTz = mat5Mul scHoroTz scHoroTy) ∧
    (mat5Vec scHoroTx cuspVertex = cuspVertex ∧
     mat5Vec scHoroTy cuspVertex = cuspVertex ∧
     mat5Vec scHoroTz cuspVertex = cuspVertex) ∧
    ((mat5Mul scHoroTx scHoroTxInv = mat5Id ∧ mat5Mul scHoroTxInv scHoroTx = mat5Id) ∧
     (mat5Mul scHoroTy scHoroTyInv = mat5Id ∧ mat5Mul scHoroTyInv scHoroTy = mat5Id) ∧
     (mat5Mul scHoroTz scHoroTzInv = mat5Id ∧ mat5Mul scHoroTzInv scHoroTz = mat5Id)) ∧
    (∀ kx ky kz : Int,
      let pt := scMatPowInt scHoroTx scHoroTxInv kx
        (scMatPowInt scHoroTy scHoroTyInv ky (scMatPowInt scHoroTz scHoroTzInv kz baseCenter))
      twiceForm pt cuspVertex = ZSqrt2.ofInt (-2) ∧
      twiceForm pt baseCenter = ZSqrt2.ofInt (-2 - 16 * (kx * kx + ky * ky + kz * kz))) := by
  refine ⟨sc_nonchordality_fast, sc_witness_c6_valid, sc_horo_pair_sums_and_comm.1,
    sc_horo_pair_sums_and_comm.2, ?_, sc_horo_inverses, ?_⟩
  · exact ⟨funext fun i => (sc_horo_basis_actions.1 i).2.1,
           funext fun i => (sc_horo_basis_actions.2.1 i).2.1,
           funext fun i => (sc_horo_basis_actions.2.2 i).2.1⟩
  · intro kx ky kz; dsimp only; rw [sc_horo_orbit_exact]; exact sc_horo_orbit_forms kx ky kz

/-- Right-angled Coxeter word equivalence `RACGEq` on `List (Fin 24)` (generated by `s_a^2 = 1`
    and `s_a s_b = s_b s_a` whenever `adj24 a b = true`). -/
inductive ScRACGEq : List (Fin 24) → List (Fin 24) → Prop where
  | refl (w : List (Fin 24)) : ScRACGEq w w
  | symm {u v : List (Fin 24)} : ScRACGEq u v → ScRACGEq v u
  | trans {u v w : List (Fin 24)} : ScRACGEq u v → ScRACGEq v w → ScRACGEq u w
  | cancel (p s : List (Fin 24)) (a : Fin 24) : ScRACGEq (p ++ a :: a :: s) (p ++ s)
  | swap (p s : List (Fin 24)) (a b : Fin 24) (h : adj24 a b = true) :
      ScRACGEq (p ++ a :: b :: s) (p ++ b :: a :: s)

/-- Parabolic subgroup word equivalence `ScRACGEqCusp` restricted strictly to generators in `L_cusp`. -/
inductive ScRACGEqCusp : List (Fin 24) → List (Fin 24) → Prop where
  | refl (w : List (Fin 24)) : ScRACGEqCusp w w
  | symm {u v : List (Fin 24)} : ScRACGEqCusp u v → ScRACGEqCusp v u
  | trans {u v w : List (Fin 24)} : ScRACGEqCusp u v → ScRACGEqCusp v w → ScRACGEqCusp u w
  | cancel (p s : List (Fin 24)) (a : Fin 24) (ha : isLayerFacet a = true) :
      ScRACGEqCusp (p ++ a :: a :: s) (p ++ s)
  | swap (p s : List (Fin 24)) (a b : Fin 24) (ha : isLayerFacet a = true) (hb : isLayerFacet b = true)
      (h : adj24 a b = true) :
      ScRACGEqCusp (p ++ a :: b :: s) (p ++ b :: a :: s)

/-- Canonical 1-Lipschitz right-angled Coxeter retraction `π_{L_cusp} : W(Γ_24) → W_{L_cusp}`
    deleting generators outside `L_cusp`. -/
def scRetractCusp (w : List (Fin 24)) : List (Fin 24) := w.filter isLayerFacet

private theorem sc_layer_facets_k222 :
    ∀ a b : Fin 24, isLayerFacet a = true → isLayerFacet b = true →
      (adj24 a b = false ↔
        (a = b ∨
         (a.val = 0 ∧ b.val = 1) ∨ (a.val = 1 ∧ b.val = 0) ∨
         (a.val = 4 ∧ b.val = 5) ∨ (a.val = 5 ∧ b.val = 4) ∨
         (a.val = 8 ∧ b.val = 9) ∨ (a.val = 9 ∧ b.val = 8))) := by
  decide

/-- Headline Theorem 7 (Combinatorial Isometric Convexity of the Horosphere `W_{L_cusp}` in `W(Γ_24)`):
    contrasting sharply with the continuous `H^4` logarithmic diameter of Theorem 6:
    1. `isLayerFacet` selects exactly `L_cusp = {0, 1, 4, 5, 8, 9}`, whose induced subgraph in `Γ_24`
       is the exact `K_{2,2,2}` octahedron with opposite non-adjacent pairs `{0,1}, {4,5}, {8,9}` (`W_{L_cusp} ≅ D_∞^3`);
    2. `scRetractCusp` is 1-Lipschitz (`(scRetractCusp w).length ≤ w.length`) and fixes every `L_cusp`-word;
    3. `scRetractCusp` is a well-defined RACG homomorphism (`ScRACGEq u v → ScRACGEqCusp (scRetractCusp u) (scRetractCusp v)`);
    4. Therefore, for EVERY `L_cusp`-word `w` and ANY ambient `W(Γ_24)`-word `u` representing the same
       group element (`ScRACGEq w u`), there exists an equivalent `L_cusp`-word `u' = scRetractCusp u`
       with `u'.length ≤ u.length` (hence `ℓ_{W(Γ_24)}(w) = ℓ_{W_{L_cusp}}(w)` identically). -/
theorem thm_sc_parabolic_word_convexity :
    ((List.finRange 24).filter isLayerFacet =
      [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨4, by decide⟩, ⟨5, by decide⟩, ⟨8, by decide⟩, ⟨9, by decide⟩]) ∧
    (∀ a b : Fin 24, isLayerFacet a = true → isLayerFacet b = true →
      (adj24 a b = false ↔
        (a = b ∨
         (a.val = 0 ∧ b.val = 1) ∨ (a.val = 1 ∧ b.val = 0) ∨
         (a.val = 4 ∧ b.val = 5) ∨ (a.val = 5 ∧ b.val = 4) ∨
         (a.val = 8 ∧ b.val = 9) ∨ (a.val = 9 ∧ b.val = 8)))) ∧
    (∀ w : List (Fin 24), (scRetractCusp w).length ≤ w.length) ∧
    (∀ w : List (Fin 24), w.all isLayerFacet = true → scRetractCusp w = w) ∧
    (∀ u v : List (Fin 24), ScRACGEq u v → ScRACGEqCusp (scRetractCusp u) (scRetractCusp v)) ∧
    (∀ w u : List (Fin 24), w.all isLayerFacet = true → ScRACGEq w u →
      ∃ u' : List (Fin 24), u'.all isLayerFacet = true ∧ ScRACGEqCusp w u' ∧ u'.length ≤ u.length) := by
  have hLen : ∀ w : List (Fin 24), (scRetractCusp w).length ≤ w.length := fun w => List.length_filter_le _ _
  have hFix : ∀ w : List (Fin 24), w.all isLayerFacet = true → scRetractCusp w = w := by
    intro w hw; unfold scRetractCusp
    induction w with
    | nil => rfl
    | cons a as ih =>
      simp only [List.all, Bool.and_eq_true] at hw
      simp only [List.filter, hw.1, ih hw.2]
  have hHom : ∀ u v : List (Fin 24), ScRACGEq u v → ScRACGEqCusp (scRetractCusp u) (scRetractCusp v) := by
    intro u v hEq
    induction hEq with
    | refl w => exact ScRACGEqCusp.refl _
    | symm _ ih => exact ScRACGEqCusp.symm ih
    | trans _ _ ih1 ih2 => exact ScRACGEqCusp.trans ih1 ih2
    | cancel p s a =>
      unfold scRetractCusp
      simp only [List.filter_append, List.filter]
      cases ha : isLayerFacet a
      · exact ScRACGEqCusp.refl _
      · exact ScRACGEqCusp.cancel _ _ a ha
    | swap p s a b hab =>
      unfold scRetractCusp
      simp only [List.filter_append, List.filter]
      cases ha : isLayerFacet a <;> cases hb : isLayerFacet b
      · exact ScRACGEqCusp.refl _
      · exact ScRACGEqCusp.refl _
      · exact ScRACGEqCusp.refl _
      · exact ScRACGEqCusp.swap _ _ a b ha hb hab
  refine ⟨thm_cusp_layer_stabilizer_exact.2.1, sc_layer_facets_k222, hLen, hFix, hHom, ?_⟩
  intro w u hw hEq
  refine ⟨scRetractCusp u, ?_, ?_, hLen u⟩
  · unfold scRetractCusp
    rw [List.all_eq_true]
    intro x hx; exact (List.mem_filter.mp hx).2
  · have h := hHom w u hEq; rw [hFix w hw] at h; exact h


/-! ## Section 5: Formal Parikh Non-Semilinearity & Constructive D0L Encodings / Spanning-Tree Bijections -/

/-- Membership in a linear arithmetic progression `a + b ℕ` and a semilinear subset `⋃_{(a,b) ∈ S} (a + b ℕ)`. -/
def scInLinear (p : Nat × Nat) (m : Nat) : Prop := ∃ t : Nat, m = p.1 + p.2 * t
def scInSemilinear (S : List (Nat × Nat)) (m : Nat) : Prop := ∃ p ∈ S, scInLinear p m

/-- Universal Unbounded-Gap Non-Semilinearity Lemma:
    if `f : ℕ → ℕ` is strictly increasing and achieves arbitrarily large consecutive gaps above
    every threshold (`∀ A B, ∃ n, f n ≥ A ∧ f (n + 1) - f n > B`), then `Range(f)` is NOT
    equal to ANY semilinear set `S : List (ℕ × ℕ)`. -/
private theorem sc_unbounded_gap_not_semilinear (f : Nat → Nat)
    (hMono : ∀ n : Nat, f n < f (n + 1))
    (hGap : ∀ A B : Nat, ∃ n : Nat, f n ≥ A ∧ f (n + 1) - f n > B)
    (S : List (Nat × Nat)) :
    ¬ (∀ m : Nat, (∃ n : Nat, f n = m) ↔ scInSemilinear S m) := by
  have hStrict : ∀ i j : Nat, i < j → f i < f j := by
    intro i j hij
    induction hij with
    | refl => exact hMono i
    | step _ ih => exact Nat.lt_trans ih (hMono _)
  have hGeId : ∀ n : Nat, n ≤ f n := by
    intro n; induction n with
    | zero => exact Nat.zero_le _
    | succ r ih => have := hMono r; omega
  intro hEq
  by_cases hPos : ∃ p ∈ S, p.2 > 0
  · obtain ⟨⟨a, b⟩, hMem, hb⟩ := hPos
    obtain ⟨n, hFnA, hFnGap⟩ := hGap a b
    let t : Nat := (f n - a) / b + 1
    let m : Nat := a + b * t
    have hDivMod : b * ((f n - a) / b) + (f n - a) % b = f n - a := Nat.div_add_mod (f n - a) b
    have hModLt : (f n - a) % b < b := Nat.mod_lt (f n - a) hb
    have hLt1 : f n < m := by
      change f n < a + b * ((f n - a) / b + 1)
      rw [Nat.mul_add, Nat.mul_one]; omega
    have hLt2 : m < f (n + 1) := by
      change a + b * ((f n - a) / b + 1) < f (n + 1)
      rw [Nat.mul_add, Nat.mul_one]; omega
    have hInS : scInSemilinear S m := ⟨(a, b), hMem, ⟨t, rfl⟩⟩
    obtain ⟨k, hfk⟩ := (hEq m).2 hInS
    have hnk : n < k := by
      by_contra hLe; have hkLe : k ≤ n := by omega
      cases Nat.eq_or_lt_of_le hkLe with
      | inl h => subst h; omega
      | inr h => have := hStrict k n h; omega
    have hkn1 : k < n + 1 := by
      by_contra hGe; have hn1Le : n + 1 ≤ k := by omega
      cases Nat.eq_or_lt_of_le hn1Le with
      | inl h => subst h; omega
      | inr h => have := hStrict (n + 1) k h; omega
    omega
  · have hBnd : ∀ (l : List (Nat × Nat)), (∀ p ∈ l, p.2 = 0) →
        ∃ M : Nat, ∀ m : Nat, scInSemilinear l m → m ≤ M := by
      intro l; induction l with
      | nil => intro _; exact ⟨0, fun m ⟨_, hp, _⟩ => by cases hp⟩
      | cons p ps ih =>
        intro hz
        obtain ⟨M, hM⟩ := ih (fun q hq => hz q (List.mem_cons_of_mem p hq))
        refine ⟨p.1 + M, fun m ⟨q, hq, ⟨t, ht⟩⟩ => ?_⟩
        cases List.mem_cons.mp hq with
        | inl hqp =>
          have hp0 : p.2 = 0 := hz p List.mem_cons_self
          rw [hqp, hp0, Nat.zero_mul, Nat.add_zero] at ht; omega
        | inr hqs =>
          have := hM m ⟨q, hqs, ⟨t, ht⟩⟩; omega
    obtain ⟨M, hM⟩ := hBnd S (fun p hp => by
      by_contra hne; exact hPos ⟨p, hp, Nat.pos_of_ne_zero hne⟩)
    have hIn := (hEq (f (M + 1))).1 ⟨M + 1, rfl⟩
    have hLe := hM (f (M + 1)) hIn
    have hGe := hGeId (M + 1)
    omega

/-- Exact 3D horosphere octahedral shell sequence for `r ≥ 1`:
    `scHoroShell r = |S_{r+1}(D_∞^3)| = 4 (r + 1)^2 + 2` (`{6, 18, 38, 66, 102, ...}` for `r = 0, 1, ...`),
    noting separately that the origin shell `r = 0` has `|S_0(D_∞^3)| = 1`. -/
def scHoroShell (r : Nat) : Nat := 4 * (r + 1) * (r + 1) + 2

/-- Headline Theorem 8 (Formal Parikh Non-Semilinearity of `{3,4,3,4}` Spherical, Cusp & 3D Horosphere Shell Lengths):
    NONE of the three exact length sets —
    1. 4D spherical ball shells `{ ballShell r | r : ℕ }`,
    2. 4D parabolic cusp shells `{ cuspShell h | h : ℕ }`,
    3. 3D horosphere octahedral shells `{ 4 (r + 1)^2 + 2 | r : ℕ }` (`r ≥ 1` shells, alongside `|S_0(D_∞^3)| = 1`) —
    is equal to ANY semilinear set `S : List (ℕ × ℕ)`.
    Via the external Parikh / Joshi constant-growth bridge, no language whose word lengths realize any of
    these sequences can be Regular, Context-Free, or Mildly Context-Sensitive. -/
theorem thm_sc_parikh_non_semilinearity (S : List (Nat × Nat)) :
    (¬ ∀ m : Nat, (∃ r : Nat, ballShell r = m) ↔ scInSemilinear S m) ∧
    (¬ ∀ m : Nat, (∃ h : Nat, cuspShell h = m) ↔ scInSemilinear S m) ∧
    (¬ ∀ m : Nat, (∃ r : Nat, scHoroShell r = m) ↔ scInSemilinear S m) := by
  have hBallStep : ∀ r : Nat, ballShell (r + 1) ≥ 18 * ballShell r := by
    intro r
    cases r with
    | zero => decide
    | succ k =>
      have hB := (thm_cusp_and_ball_growth_rate_bounds.2.1 (k + 1) (by omega)).1
      omega
  have hBallExp : ∀ r : Nat, ballShell r ≥ 18 ^ r := by
    intro r; induction r with
    | zero => decide
    | succ k ih =>
      have hS := hBallStep k
      have hP : 18 ^ (k + 1) = 18 * 18 ^ k := by rw [Nat.pow_succ]; omega
      omega
  have hPowGe : ∀ n : Nat, 18 ^ n ≥ n + 1 := by
    intro n; induction n with
    | zero => decide
    | succ k ih =>
      have hP : 18 ^ (k + 1) = 18 * 18 ^ k := by rw [Nat.pow_succ]; omega
      omega
  refine ⟨?_, ?_, ?_⟩
  · apply sc_unbounded_gap_not_semilinear ballShell
    · intro r; have hS := hBallStep r; have hE := hBallExp r; have hP := hPowGe r; omega
    · intro A B
      refine ⟨A + B, ?_, ?_⟩
      · have hE := hBallExp (A + B); have hP := hPowGe (A + B); omega
      · have hS := hBallStep (A + B); have hE := hBallExp (A + B); have hP := hPowGe (A + B); omega
  · apply sc_unbounded_gap_not_semilinear cuspShell
    · intro h; have hS := thm_cusp_growth_ge_18.2 h; have hE := thm_unconditional_cusp_shell_exp h; have hP := hPowGe h; omega
    · intro A B
      refine ⟨A + B, ?_, ?_⟩
      · have hE := thm_unconditional_cusp_shell_exp (A + B); have hP := hPowGe (A + B); omega
      · have hS := thm_cusp_growth_ge_18.2 (A + B); have hE := thm_unconditional_cusp_shell_exp (A + B); have hP := hPowGe (A + B); omega
  · apply sc_unbounded_gap_not_semilinear scHoroShell
    · intro r; unfold scHoroShell; nlinarith
    · intro A B
      refine ⟨A + B, ?_, ?_⟩
      · unfold scHoroShell; nlinarith
      · unfold scHoroShell
        have hEq : 4 * (A + B + 1 + 1) * (A + B + 1 + 1) + 2 =
            4 * (A + B + 1) * (A + B + 1) + 2 + (8 * (A + B) + 12) := by ring
        omega

/-- Explicit 4-symbol **exact Parikh/length-matching D0L encoding** alphabet & morphism for 4D `{3,4,3,4}`
    spherical shell strata `(N(r,0), N(r,1), N(r,2), N(r,3))` (not a geometric boundary-traversal contour). -/
inductive ScSphereSym where | s0 | s1 | s2 | s3 deriving DecidableEq, Repr

def scSphereImg : ScSphereSym → List ScSphereSym
  | .s0 => List.replicate 24 .s1
  | .s1 => List.replicate 15 .s1 ++ List.replicate 4 .s2
  | .s2 => List.replicate 11 .s1 ++ List.replicate 4 .s2 ++ [.s3]
  | .s3 => List.replicate 9 .s1 ++ List.replicate 3 .s2 ++ List.replicate 2 .s3

def scSphereD0L (w : List ScSphereSym) : List ScSphereSym := cgFlatMap scSphereImg w

/-- Exact 217-clique **preferred-son spanning-tree cell-addressing D0L bijection** `Φ_217` directly over
    `adj24` (not a geometric boundary-traversal contour): from clique `C`, emits `C' = {b} ∪ (C ∩ Adj(b))`
    for all `b ∉ C` with `b = min(C')`. -/
def scPhi217Next (c : List Nat) : List (List Nat) :=
  (List.finRange 24).filterMap (fun b =>
    if sseMemNat b.val c then none
    else
      let cNext := sse_insertNatSorted b.val (c.filter (fun a => sse_adjFast b.val a))
      match cNext with
      | m :: _ => if m == b.val then some cNext else none
      | [] => none)

-- [helper]
def sc_phi217CliqueNat (i : Nat) : List Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [] | 1 => [0] | 2 => [1] | 3 => [2] | 4 => [3] | 5 => [4] | 6 => [5] | 7 => [6] | 8 => [7] | 9 => [8] | 10 => [9] | 11 => [10] | 12 => [11] | 13 => [12] | 14 => [13] | 15 => [14] | _ => []
  | 1 => match i % 16 with
    | 0 => [15] | 1 => [16] | 2 => [17] | 3 => [18] | 4 => [19] | 5 => [20] | 6 => [21] | 7 => [22] | 8 => [23] | 9 => [0, 4] | 10 => [0, 5] | 11 => [0, 8] | 12 => [0, 9] | 13 => [0, 12] | 14 => [0, 13] | 15 => [0, 16] | _ => []
  | 2 => match i % 16 with
    | 0 => [0, 17] | 1 => [1, 4] | 2 => [1, 5] | 3 => [1, 8] | 4 => [1, 9] | 5 => [1, 14] | 6 => [1, 15] | 7 => [1, 18] | 8 => [1, 19] | 9 => [2, 6] | 10 => [2, 7] | 11 => [2, 10] | 12 => [2, 11] | 13 => [2, 12] | 14 => [2, 13] | 15 => [2, 16] | _ => []
  | 3 => match i % 16 with
    | 0 => [2, 17] | 1 => [3, 6] | 2 => [3, 7] | 3 => [3, 10] | 4 => [3, 11] | 5 => [3, 14] | 6 => [3, 15] | 7 => [3, 18] | 8 => [3, 19] | 9 => [4, 8] | 10 => [4, 9] | 11 => [4, 12] | 12 => [4, 14] | 13 => [4, 20] | 14 => [4, 21] | 15 => [5, 8] | _ => []
  | 4 => match i % 16 with
    | 0 => [5, 9] | 1 => [5, 13] | 2 => [5, 15] | 3 => [5, 22] | 4 => [5, 23] | 5 => [6, 10] | 6 => [6, 11] | 7 => [6, 12] | 8 => [6, 14] | 9 => [6, 20] | 10 => [6, 21] | 11 => [7, 10] | 12 => [7, 11] | 13 => [7, 13] | 14 => [7, 15] | 15 => [7, 22] | _ => []
  | 5 => match i % 16 with
    | 0 => [7, 23] | 1 => [8, 16] | 2 => [8, 18] | 3 => [8, 20] | 4 => [8, 22] | 5 => [9, 17] | 6 => [9, 19] | 7 => [9, 21] | 8 => [9, 23] | 9 => [10, 16] | 10 => [10, 18] | 11 => [10, 20] | 12 => [10, 22] | 13 => [11, 17] | 14 => [11, 19] | 15 => [11, 21] | _ => []
  | 6 => match i % 16 with
    | 0 => [11, 23] | 1 => [12, 16] | 2 => [12, 17] | 3 => [12, 20] | 4 => [12, 21] | 5 => [13, 16] | 6 => [13, 17] | 7 => [13, 22] | 8 => [13, 23] | 9 => [14, 18] | 10 => [14, 19] | 11 => [14, 20] | 12 => [14, 21] | 13 => [15, 18] | 14 => [15, 19] | 15 => [15, 22] | _ => []
  | 7 => match i % 16 with
    | 0 => [15, 23] | 1 => [16, 20] | 2 => [16, 22] | 3 => [17, 21] | 4 => [17, 23] | 5 => [18, 20] | 6 => [18, 22] | 7 => [19, 21] | 8 => [19, 23] | 9 => [0, 4, 8] | 10 => [0, 4, 9] | 11 => [0, 4, 12] | 12 => [0, 5, 8] | 13 => [0, 5, 9] | 14 => [0, 5, 13] | 15 => [0, 8, 16] | _ => []
  | 8 => match i % 16 with
    | 0 => [0, 9, 17] | 1 => [0, 12, 16] | 2 => [0, 12, 17] | 3 => [0, 13, 16] | 4 => [0, 13, 17] | 5 => [1, 4, 8] | 6 => [1, 4, 9] | 7 => [1, 4, 14] | 8 => [1, 5, 8] | 9 => [1, 5, 9] | 10 => [1, 5, 15] | 11 => [1, 8, 18] | 12 => [1, 9, 19] | 13 => [1, 14, 18] | 14 => [1, 14, 19] | 15 => [1, 15, 18] | _ => []
  | 9 => match i % 16 with
    | 0 => [1, 15, 19] | 1 => [2, 6, 10] | 2 => [2, 6, 11] | 3 => [2, 6, 12] | 4 => [2, 7, 10] | 5 => [2, 7, 11] | 6 => [2, 7, 13] | 7 => [2, 10, 16] | 8 => [2, 11, 17] | 9 => [2, 12, 16] | 10 => [2, 12, 17] | 11 => [2, 13, 16] | 12 => [2, 13, 17] | 13 => [3, 6, 10] | 14 => [3, 6, 11] | 15 => [3, 6, 14] | _ => []
  | 10 => match i % 16 with
    | 0 => [3, 7, 10] | 1 => [3, 7, 11] | 2 => [3, 7, 15] | 3 => [3, 10, 18] | 4 => [3, 11, 19] | 5 => [3, 14, 18] | 6 => [3, 14, 19] | 7 => [3, 15, 18] | 8 => [3, 15, 19] | 9 => [4, 8, 20] | 10 => [4, 9, 21] | 11 => [4, 12, 20] | 12 => [4, 12, 21] | 13 => [4, 14, 20] | 14 => [4, 14, 21] | 15 => [5, 8, 22] | _ => []
  | 11 => match i % 16 with
    | 0 => [5, 9, 23] | 1 => [5, 13, 22] | 2 => [5, 13, 23] | 3 => [5, 15, 22] | 4 => [5, 15, 23] | 5 => [6, 10, 20] | 6 => [6, 11, 21] | 7 => [6, 12, 20] | 8 => [6, 12, 21] | 9 => [6, 14, 20] | 10 => [6, 14, 21] | 11 => [7, 10, 22] | 12 => [7, 11, 23] | 13 => [7, 13, 22] | 14 => [7, 13, 23] | 15 => [7, 15, 22] | _ => []
  | 12 => match i % 16 with
    | 0 => [7, 15, 23] | 1 => [8, 16, 20] | 2 => [8, 16, 22] | 3 => [8, 18, 20] | 4 => [8, 18, 22] | 5 => [9, 17, 21] | 6 => [9, 17, 23] | 7 => [9, 19, 21] | 8 => [9, 19, 23] | 9 => [10, 16, 20] | 10 => [10, 16, 22] | 11 => [10, 18, 20] | 12 => [10, 18, 22] | 13 => [11, 17, 21] | 14 => [11, 17, 23] | 15 => [11, 19, 21] | _ => []
  | 13 => match i % 16 with
    | 0 => [11, 19, 23] | 1 => [12, 16, 20] | 2 => [12, 17, 21] | 3 => [13, 16, 22] | 4 => [13, 17, 23] | 5 => [14, 18, 20] | 6 => [14, 19, 21] | 7 => [15, 18, 22] | 8 => [15, 19, 23] | _ => []
  | _ => []

-- [helper]
def sc_phi217EdgesNat (i : Nat) : List Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24] | 1 => [2, 3, 4, 7, 8, 11, 12, 15, 16, 19, 20, 21, 22, 23, 24] | 2 => [1, 3, 4, 7, 8, 11, 12, 13, 14, 17, 18, 21, 22, 23, 24] | 3 => [1, 2, 4, 5, 6, 9, 10, 15, 16, 19, 20, 21, 22, 23, 24] | 4 => [1, 2, 3, 5, 6, 9, 10, 13, 14, 17, 18, 21, 22, 23, 24] | 5 => [25, 33, 3, 4, 6, 7, 8, 11, 12, 14, 16, 17, 18, 19, 20, 23, 24] | 6 => [26, 34, 3, 4, 5, 7, 8, 11, 12, 13, 15, 17, 18, 19, 20, 21, 22] | 7 => [1, 2, 41, 49, 5, 6, 8, 9, 10, 14, 16, 17, 18, 19, 20, 23, 24] | 8 => [1, 2, 42, 50, 5, 6, 7, 9, 10, 13, 15, 17, 18, 19, 20, 21, 22] | 9 => [27, 35, 3, 4, 57, 63, 7, 8, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24] | 10 => [28, 36, 3, 4, 58, 64, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 21, 23] | 11 => [1, 2, 43, 51, 5, 6, 69, 75, 9, 10, 12, 13, 14, 15, 16, 18, 20, 22, 24] | 12 => [1, 2, 44, 52, 5, 6, 70, 76, 9, 10, 11, 13, 14, 15, 16, 17, 19, 21, 23] | 13 => [29, 2, 45, 4, 59, 6, 71, 8, 9, 10, 11, 12, 14, 15, 16, 19, 20, 23, 24] | 14 => [30, 2, 46, 4, 5, 65, 7, 77, 9, 10, 11, 12, 13, 15, 16, 19, 20, 21, 22] | 15 => [1, 37, 3, 53, 60, 6, 72, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 23, 24] | _ => []
  | 1 => match i % 16 with
    | 0 => [1, 38, 3, 54, 5, 66, 7, 78, 9, 10, 11, 12, 13, 14, 15, 17, 18, 21, 22] | 1 => [31, 2, 47, 4, 5, 6, 7, 8, 81, 10, 89, 12, 97, 101, 15, 16, 18, 19, 20, 22, 24] | 2 => [32, 2, 48, 4, 5, 6, 7, 8, 9, 85, 11, 93, 98, 102, 15, 16, 17, 19, 20, 21, 23] | 3 => [1, 39, 3, 55, 5, 6, 7, 8, 82, 10, 90, 12, 13, 14, 105, 109, 17, 18, 20, 22, 24] | 4 => [1, 40, 3, 56, 5, 6, 7, 8, 9, 86, 11, 94, 13, 14, 106, 110, 17, 18, 19, 21, 23] | 5 => [1, 2, 3, 4, 61, 6, 73, 8, 83, 10, 91, 12, 99, 14, 107, 16, 113, 18, 117, 20, 22, 23, 24] | 6 => [1, 2, 3, 4, 62, 6, 74, 8, 9, 87, 11, 95, 100, 14, 108, 16, 17, 115, 19, 119, 21, 23, 24] | 7 => [1, 2, 3, 4, 5, 67, 7, 79, 84, 10, 92, 12, 13, 103, 15, 111, 114, 18, 118, 20, 21, 22, 24] | 8 => [1, 2, 3, 4, 5, 68, 7, 80, 9, 88, 11, 96, 13, 104, 15, 112, 17, 116, 19, 120, 21, 22, 23] | 9 => [33, 3, 4, 7, 8, 11, 12, 16, 19, 20, 23, 24] | 10 => [34, 3, 4, 7, 8, 11, 12, 15, 19, 20, 21, 22] | 11 => [35, 3, 4, 7, 8, 11, 12, 15, 16, 20, 22, 24] | 12 => [36, 3, 4, 7, 8, 11, 12, 15, 16, 19, 21, 23] | 13 => [2, 45, 4, 71, 8, 11, 12, 15, 16, 19, 20, 23, 24] | 14 => [2, 46, 4, 7, 77, 11, 12, 15, 16, 19, 20, 21, 22] | 15 => [2, 47, 4, 7, 8, 89, 12, 15, 16, 19, 20, 22, 24] | _ => []
  | 2 => match i % 16 with
    | 0 => [2, 48, 4, 7, 8, 11, 93, 15, 16, 19, 20, 21, 23] | 1 => [25, 3, 4, 7, 8, 11, 12, 14, 17, 18, 23, 24] | 2 => [26, 3, 4, 7, 8, 11, 12, 13, 17, 18, 21, 22] | 3 => [27, 3, 4, 7, 8, 11, 12, 13, 14, 18, 22, 24] | 4 => [28, 3, 4, 7, 8, 11, 12, 13, 14, 17, 21, 23] | 5 => [1, 3, 53, 72, 8, 11, 12, 13, 14, 17, 18, 23, 24] | 6 => [1, 3, 54, 7, 78, 11, 12, 13, 14, 17, 18, 21, 22] | 7 => [1, 3, 55, 7, 8, 90, 12, 13, 14, 17, 18, 22, 24] | 8 => [1, 3, 56, 7, 8, 11, 94, 13, 14, 17, 18, 21, 23] | 9 => [1, 2, 49, 5, 6, 9, 10, 16, 19, 20, 23, 24] | 10 => [1, 2, 50, 5, 6, 9, 10, 15, 19, 20, 21, 22] | 11 => [1, 2, 51, 5, 6, 9, 10, 15, 16, 20, 22, 24] | 12 => [1, 2, 52, 5, 6, 9, 10, 15, 16, 19, 21, 23] | 13 => [29, 2, 4, 59, 6, 9, 10, 15, 16, 19, 20, 23, 24] | 14 => [30, 2, 4, 5, 65, 9, 10, 15, 16, 19, 20, 21, 22] | 15 => [31, 2, 4, 5, 6, 81, 10, 15, 16, 19, 20, 22, 24] | _ => []
  | 3 => match i % 16 with
    | 0 => [32, 2, 4, 5, 6, 9, 85, 15, 16, 19, 20, 21, 23] | 1 => [1, 2, 41, 5, 6, 9, 10, 14, 17, 18, 23, 24] | 2 => [1, 2, 42, 5, 6, 9, 10, 13, 17, 18, 21, 22] | 3 => [1, 2, 43, 5, 6, 9, 10, 13, 14, 18, 22, 24] | 4 => [1, 2, 44, 5, 6, 9, 10, 13, 14, 17, 21, 23] | 5 => [1, 37, 3, 60, 6, 9, 10, 13, 14, 17, 18, 23, 24] | 6 => [1, 38, 3, 5, 66, 9, 10, 13, 14, 17, 18, 21, 22] | 7 => [1, 39, 3, 5, 6, 82, 10, 13, 14, 17, 18, 22, 24] | 8 => [1, 40, 3, 5, 6, 9, 86, 13, 14, 17, 18, 21, 23] | 9 => [121, 133, 3, 4, 63, 7, 8, 11, 12, 14, 16, 18, 20, 24] | 10 => [122, 134, 3, 4, 64, 7, 8, 11, 12, 14, 16, 17, 19, 23] | 11 => [123, 33, 45, 4, 6, 71, 8, 11, 12, 14, 16, 19, 20, 23, 24] | 12 => [25, 135, 3, 53, 6, 72, 8, 11, 12, 14, 16, 17, 18, 23, 24] | 13 => [25, 33, 3, 4, 6, 73, 8, 91, 12, 14, 16, 113, 18, 117, 20, 23, 24] | 14 => [25, 33, 3, 4, 6, 74, 8, 11, 95, 14, 16, 17, 115, 19, 119, 23, 24] | 15 => [124, 136, 3, 4, 57, 7, 8, 11, 12, 13, 15, 18, 20, 22] | _ => []
  | 4 => match i % 16 with
    | 0 => [125, 137, 3, 4, 58, 7, 8, 11, 12, 13, 15, 17, 19, 21] | 1 => [126, 34, 46, 4, 5, 7, 77, 11, 12, 13, 15, 19, 20, 21, 22] | 2 => [26, 138, 3, 54, 5, 7, 78, 11, 12, 13, 15, 17, 18, 21, 22] | 3 => [26, 34, 3, 4, 5, 7, 79, 92, 12, 13, 15, 114, 18, 118, 20, 21, 22] | 4 => [26, 34, 3, 4, 5, 7, 80, 11, 96, 13, 15, 17, 116, 19, 120, 21, 22] | 5 => [1, 2, 145, 157, 5, 6, 75, 9, 10, 14, 16, 18, 20, 24] | 6 => [1, 2, 146, 158, 5, 6, 76, 9, 10, 14, 16, 17, 19, 23] | 7 => [29, 2, 147, 49, 59, 6, 8, 9, 10, 14, 16, 19, 20, 23, 24] | 8 => [1, 37, 41, 159, 60, 6, 8, 9, 10, 14, 16, 17, 18, 23, 24] | 9 => [1, 2, 41, 49, 61, 6, 8, 83, 10, 14, 16, 113, 18, 117, 20, 23, 24] | 10 => [1, 2, 41, 49, 62, 6, 8, 9, 87, 14, 16, 17, 115, 19, 119, 23, 24] | 11 => [1, 2, 148, 160, 5, 6, 69, 9, 10, 13, 15, 18, 20, 22] | 12 => [1, 2, 149, 161, 5, 6, 70, 9, 10, 13, 15, 17, 19, 21] | 13 => [30, 2, 150, 50, 5, 65, 7, 9, 10, 13, 15, 19, 20, 21, 22] | 14 => [1, 38, 42, 162, 5, 66, 7, 9, 10, 13, 15, 17, 18, 21, 22] | 15 => [1, 2, 42, 50, 5, 67, 7, 84, 10, 13, 15, 114, 18, 118, 20, 21, 22] | _ => []
  | 5 => match i % 16 with
    | 0 => [1, 2, 42, 50, 5, 68, 7, 9, 88, 13, 15, 17, 116, 19, 120, 21, 22] | 1 => [127, 35, 47, 4, 57, 63, 7, 8, 10, 89, 12, 97, 101, 15, 16, 18, 20, 22, 24] | 2 => [27, 139, 3, 55, 57, 63, 7, 8, 10, 90, 12, 13, 14, 105, 109, 18, 20, 22, 24] | 3 => [27, 35, 3, 4, 169, 63, 73, 8, 10, 91, 12, 99, 14, 107, 16, 18, 20, 22, 24] | 4 => [27, 35, 3, 4, 57, 175, 7, 79, 10, 92, 12, 13, 103, 15, 111, 18, 20, 22, 24] | 5 => [128, 36, 48, 4, 58, 64, 7, 8, 9, 11, 93, 98, 102, 15, 16, 17, 19, 21, 23] | 6 => [28, 140, 3, 56, 58, 64, 7, 8, 9, 11, 94, 13, 14, 106, 110, 17, 19, 21, 23] | 7 => [28, 36, 3, 4, 170, 64, 74, 8, 9, 11, 95, 100, 14, 108, 16, 17, 19, 21, 23] | 8 => [28, 36, 3, 4, 58, 176, 7, 80, 9, 11, 96, 13, 104, 15, 112, 17, 19, 21, 23] | 9 => [31, 2, 151, 51, 5, 6, 69, 75, 81, 10, 12, 97, 101, 15, 16, 18, 20, 22, 24] | 10 => [1, 39, 43, 163, 5, 6, 69, 75, 82, 10, 12, 13, 14, 105, 109, 18, 20, 22, 24] | 11 => [1, 2, 43, 51, 61, 6, 181, 75, 83, 10, 12, 99, 14, 107, 16, 18, 20, 22, 24] | 12 => [1, 2, 43, 51, 5, 67, 69, 187, 84, 10, 12, 13, 103, 15, 111, 18, 20, 22, 24] | 13 => [32, 2, 152, 52, 5, 6, 70, 76, 9, 85, 11, 98, 102, 15, 16, 17, 19, 21, 23] | 14 => [1, 40, 44, 164, 5, 6, 70, 76, 9, 86, 11, 13, 14, 106, 110, 17, 19, 21, 23] | 15 => [1, 2, 44, 52, 62, 6, 182, 76, 9, 87, 11, 100, 14, 108, 16, 17, 19, 21, 23] | _ => []
  | 6 => match i % 16 with
    | 0 => [1, 2, 44, 52, 5, 68, 70, 188, 9, 88, 11, 13, 104, 15, 112, 17, 19, 21, 23] | 1 => [129, 2, 153, 4, 59, 6, 71, 8, 81, 10, 89, 12, 101, 15, 16, 19, 20, 24] | 2 => [130, 2, 154, 4, 59, 6, 71, 8, 9, 85, 11, 93, 102, 15, 16, 19, 20, 23] | 3 => [29, 2, 45, 4, 171, 6, 183, 8, 83, 10, 91, 12, 14, 107, 16, 117, 20, 23, 24] | 4 => [29, 2, 45, 4, 172, 6, 184, 8, 9, 87, 11, 95, 14, 108, 16, 19, 119, 23, 24] | 5 => [131, 2, 155, 4, 5, 65, 7, 77, 81, 10, 89, 12, 97, 15, 16, 19, 20, 22] | 6 => [132, 2, 156, 4, 5, 65, 7, 77, 9, 85, 11, 93, 98, 15, 16, 19, 20, 21] | 7 => [30, 2, 46, 4, 5, 177, 7, 189, 84, 10, 92, 12, 13, 15, 111, 118, 20, 21, 22] | 8 => [30, 2, 46, 4, 5, 178, 7, 190, 9, 88, 11, 96, 13, 15, 112, 19, 120, 21, 22] | 9 => [1, 141, 3, 165, 60, 6, 72, 8, 82, 10, 90, 12, 13, 14, 109, 17, 18, 24] | 10 => [1, 142, 3, 166, 60, 6, 72, 8, 9, 86, 11, 94, 13, 14, 110, 17, 18, 23] | 11 => [1, 37, 3, 53, 173, 6, 185, 8, 83, 10, 91, 12, 99, 14, 16, 113, 18, 23, 24] | 12 => [1, 37, 3, 53, 174, 6, 186, 8, 9, 87, 11, 95, 100, 14, 16, 17, 115, 23, 24] | 13 => [1, 143, 3, 167, 5, 66, 7, 78, 82, 10, 90, 12, 13, 14, 105, 17, 18, 22] | 14 => [1, 144, 3, 168, 5, 66, 7, 78, 9, 86, 11, 94, 13, 14, 106, 17, 18, 21] | 15 => [1, 38, 3, 54, 5, 179, 7, 191, 84, 10, 92, 12, 13, 103, 15, 114, 18, 21, 22] | _ => []
  | 7 => match i % 16 with
    | 0 => [1, 38, 3, 54, 5, 180, 7, 192, 9, 88, 11, 96, 13, 104, 15, 17, 116, 21, 22] | 1 => [31, 2, 47, 4, 61, 6, 73, 8, 193, 10, 201, 12, 209, 101, 107, 16, 18, 117, 20, 22, 24] | 2 => [31, 2, 47, 4, 5, 67, 7, 79, 194, 10, 202, 12, 97, 211, 15, 111, 18, 118, 20, 22, 24] | 3 => [32, 2, 48, 4, 62, 6, 74, 8, 9, 197, 11, 205, 210, 102, 108, 16, 17, 19, 119, 21, 23] | 4 => [32, 2, 48, 4, 5, 68, 7, 80, 9, 198, 11, 206, 98, 212, 15, 112, 17, 19, 120, 21, 23] | 5 => [1, 39, 3, 55, 61, 6, 73, 8, 195, 10, 203, 12, 99, 14, 213, 109, 113, 18, 20, 22, 24] | 6 => [1, 39, 3, 55, 5, 67, 7, 79, 196, 10, 204, 12, 13, 103, 105, 215, 114, 18, 20, 22, 24] | 7 => [1, 40, 3, 56, 62, 6, 74, 8, 9, 199, 11, 207, 100, 14, 214, 110, 17, 115, 19, 21, 23] | 8 => [1, 40, 3, 56, 5, 68, 7, 80, 9, 200, 11, 208, 13, 104, 106, 216, 17, 116, 19, 21, 23] | 9 => [133, 3, 4, 7, 8, 11, 12, 16, 20, 24] | 10 => [134, 3, 4, 7, 8, 11, 12, 16, 19, 23] | 11 => [33, 45, 4, 71, 8, 11, 12, 16, 19, 20, 23, 24] | 12 => [136, 3, 4, 7, 8, 11, 12, 15, 20, 22] | 13 => [137, 3, 4, 7, 8, 11, 12, 15, 19, 21] | 14 => [34, 46, 4, 7, 77, 11, 12, 15, 19, 20, 21, 22] | 15 => [35, 47, 4, 7, 8, 89, 12, 15, 16, 20, 22, 24] | _ => []
  | 8 => match i % 16 with
    | 0 => [36, 48, 4, 7, 8, 11, 93, 15, 16, 19, 21, 23] | 1 => [2, 153, 4, 71, 8, 89, 12, 15, 16, 19, 20, 24] | 2 => [2, 154, 4, 71, 8, 11, 93, 15, 16, 19, 20, 23] | 3 => [2, 155, 4, 7, 77, 89, 12, 15, 16, 19, 20, 22] | 4 => [2, 156, 4, 7, 77, 11, 93, 15, 16, 19, 20, 21] | 5 => [121, 3, 4, 7, 8, 11, 12, 14, 18, 24] | 6 => [122, 3, 4, 7, 8, 11, 12, 14, 17, 23] | 7 => [25, 3, 53, 72, 8, 11, 12, 14, 17, 18, 23, 24] | 8 => [124, 3, 4, 7, 8, 11, 12, 13, 18, 22] | 9 => [125, 3, 4, 7, 8, 11, 12, 13, 17, 21] | 10 => [26, 3, 54, 7, 78, 11, 12, 13, 17, 18, 21, 22] | 11 => [27, 3, 55, 7, 8, 90, 12, 13, 14, 18, 22, 24] | 12 => [28, 3, 56, 7, 8, 11, 94, 13, 14, 17, 21, 23] | 13 => [1, 3, 165, 72, 8, 90, 12, 13, 14, 17, 18, 24] | 14 => [1, 3, 166, 72, 8, 11, 94, 13, 14, 17, 18, 23] | 15 => [1, 3, 167, 7, 78, 90, 12, 13, 14, 17, 18, 22] | _ => []
  | 9 => match i % 16 with
    | 0 => [1, 3, 168, 7, 78, 11, 94, 13, 14, 17, 18, 21] | 1 => [1, 2, 157, 5, 6, 9, 10, 16, 20, 24] | 2 => [1, 2, 158, 5, 6, 9, 10, 16, 19, 23] | 3 => [29, 2, 49, 59, 6, 9, 10, 16, 19, 20, 23, 24] | 4 => [1, 2, 160, 5, 6, 9, 10, 15, 20, 22] | 5 => [1, 2, 161, 5, 6, 9, 10, 15, 19, 21] | 6 => [30, 2, 50, 5, 65, 9, 10, 15, 19, 20, 21, 22] | 7 => [31, 2, 51, 5, 6, 81, 10, 15, 16, 20, 22, 24] | 8 => [32, 2, 52, 5, 6, 9, 85, 15, 16, 19, 21, 23] | 9 => [129, 2, 4, 59, 6, 81, 10, 15, 16, 19, 20, 24] | 10 => [130, 2, 4, 59, 6, 9, 85, 15, 16, 19, 20, 23] | 11 => [131, 2, 4, 5, 65, 81, 10, 15, 16, 19, 20, 22] | 12 => [132, 2, 4, 5, 65, 9, 85, 15, 16, 19, 20, 21] | 13 => [1, 2, 145, 5, 6, 9, 10, 14, 18, 24] | 14 => [1, 2, 146, 5, 6, 9, 10, 14, 17, 23] | 15 => [1, 37, 41, 60, 6, 9, 10, 14, 17, 18, 23, 24] | _ => []
  | 10 => match i % 16 with
    | 0 => [1, 2, 148, 5, 6, 9, 10, 13, 18, 22] | 1 => [1, 2, 149, 5, 6, 9, 10, 13, 17, 21] | 2 => [1, 38, 42, 5, 66, 9, 10, 13, 17, 18, 21, 22] | 3 => [1, 39, 43, 5, 6, 82, 10, 13, 14, 18, 22, 24] | 4 => [1, 40, 44, 5, 6, 9, 86, 13, 14, 17, 21, 23] | 5 => [1, 141, 3, 60, 6, 82, 10, 13, 14, 17, 18, 24] | 6 => [1, 142, 3, 60, 6, 9, 86, 13, 14, 17, 18, 23] | 7 => [1, 143, 3, 5, 66, 82, 10, 13, 14, 17, 18, 22] | 8 => [1, 144, 3, 5, 66, 9, 86, 13, 14, 17, 18, 21] | 9 => [121, 133, 3, 4, 63, 73, 8, 91, 12, 14, 16, 18, 20, 24] | 10 => [122, 134, 3, 4, 64, 74, 8, 11, 95, 14, 16, 17, 19, 23] | 11 => [123, 33, 45, 4, 6, 183, 8, 91, 12, 14, 16, 117, 20, 23, 24] | 12 => [123, 33, 45, 4, 6, 184, 8, 11, 95, 14, 16, 19, 119, 23, 24] | 13 => [25, 135, 3, 53, 6, 185, 8, 91, 12, 14, 16, 113, 18, 23, 24] | 14 => [25, 135, 3, 53, 6, 186, 8, 11, 95, 14, 16, 17, 115, 23, 24] | 15 => [124, 136, 3, 4, 57, 7, 79, 92, 12, 13, 15, 18, 20, 22] | _ => []
  | 11 => match i % 16 with
    | 0 => [125, 137, 3, 4, 58, 7, 80, 11, 96, 13, 15, 17, 19, 21] | 1 => [126, 34, 46, 4, 5, 7, 189, 92, 12, 13, 15, 118, 20, 21, 22] | 2 => [126, 34, 46, 4, 5, 7, 190, 11, 96, 13, 15, 19, 120, 21, 22] | 3 => [26, 138, 3, 54, 5, 7, 191, 92, 12, 13, 15, 114, 18, 21, 22] | 4 => [26, 138, 3, 54, 5, 7, 192, 11, 96, 13, 15, 17, 116, 21, 22] | 5 => [1, 2, 145, 157, 61, 6, 75, 83, 10, 14, 16, 18, 20, 24] | 6 => [1, 2, 146, 158, 62, 6, 76, 9, 87, 14, 16, 17, 19, 23] | 7 => [29, 2, 147, 49, 171, 6, 8, 83, 10, 14, 16, 117, 20, 23, 24] | 8 => [29, 2, 147, 49, 172, 6, 8, 9, 87, 14, 16, 19, 119, 23, 24] | 9 => [1, 37, 41, 159, 173, 6, 8, 83, 10, 14, 16, 113, 18, 23, 24] | 10 => [1, 37, 41, 159, 174, 6, 8, 9, 87, 14, 16, 17, 115, 23, 24] | 11 => [1, 2, 148, 160, 5, 67, 69, 84, 10, 13, 15, 18, 20, 22] | 12 => [1, 2, 149, 161, 5, 68, 70, 9, 88, 13, 15, 17, 19, 21] | 13 => [30, 2, 150, 50, 5, 177, 7, 84, 10, 13, 15, 118, 20, 21, 22] | 14 => [30, 2, 150, 50, 5, 178, 7, 9, 88, 13, 15, 19, 120, 21, 22] | 15 => [1, 38, 42, 162, 5, 179, 7, 84, 10, 13, 15, 114, 18, 21, 22] | _ => []
  | 12 => match i % 16 with
    | 0 => [1, 38, 42, 162, 5, 180, 7, 9, 88, 13, 15, 17, 116, 21, 22] | 1 => [127, 35, 47, 4, 169, 63, 73, 8, 10, 201, 12, 209, 101, 107, 16, 18, 20, 22, 24] | 2 => [127, 35, 47, 4, 57, 175, 7, 79, 10, 202, 12, 97, 211, 15, 111, 18, 20, 22, 24] | 3 => [27, 139, 3, 55, 169, 63, 73, 8, 10, 203, 12, 99, 14, 213, 109, 18, 20, 22, 24] | 4 => [27, 139, 3, 55, 57, 175, 7, 79, 10, 204, 12, 13, 103, 105, 215, 18, 20, 22, 24] | 5 => [128, 36, 48, 4, 170, 64, 74, 8, 9, 11, 205, 210, 102, 108, 16, 17, 19, 21, 23] | 6 => [128, 36, 48, 4, 58, 176, 7, 80, 9, 11, 206, 98, 212, 15, 112, 17, 19, 21, 23] | 7 => [28, 140, 3, 56, 170, 64, 74, 8, 9, 11, 207, 100, 14, 214, 110, 17, 19, 21, 23] | 8 => [28, 140, 3, 56, 58, 176, 7, 80, 9, 11, 208, 13, 104, 106, 216, 17, 19, 21, 23] | 9 => [31, 2, 151, 51, 61, 6, 181, 75, 193, 10, 12, 209, 101, 107, 16, 18, 20, 22, 24] | 10 => [31, 2, 151, 51, 5, 67, 69, 187, 194, 10, 12, 97, 211, 15, 111, 18, 20, 22, 24] | 11 => [1, 39, 43, 163, 61, 6, 181, 75, 195, 10, 12, 99, 14, 213, 109, 18, 20, 22, 24] | 12 => [1, 39, 43, 163, 5, 67, 69, 187, 196, 10, 12, 13, 103, 105, 215, 18, 20, 22, 24] | 13 => [32, 2, 152, 52, 62, 6, 182, 76, 9, 197, 11, 210, 102, 108, 16, 17, 19, 21, 23] | 14 => [32, 2, 152, 52, 5, 68, 70, 188, 9, 198, 11, 98, 212, 15, 112, 17, 19, 21, 23] | 15 => [1, 40, 44, 164, 62, 6, 182, 76, 9, 199, 11, 100, 14, 214, 110, 17, 19, 21, 23] | _ => []
  | 13 => match i % 16 with
    | 0 => [1, 40, 44, 164, 5, 68, 70, 188, 9, 200, 11, 13, 104, 106, 216, 17, 19, 21, 23] | 1 => [129, 2, 153, 4, 171, 6, 183, 8, 193, 10, 201, 12, 101, 107, 16, 117, 20, 24] | 2 => [130, 2, 154, 4, 172, 6, 184, 8, 9, 197, 11, 205, 102, 108, 16, 19, 119, 23] | 3 => [131, 2, 155, 4, 5, 177, 7, 189, 194, 10, 202, 12, 97, 15, 111, 118, 20, 22] | 4 => [132, 2, 156, 4, 5, 178, 7, 190, 9, 198, 11, 206, 98, 15, 112, 19, 120, 21] | 5 => [1, 141, 3, 165, 173, 6, 185, 8, 195, 10, 203, 12, 99, 14, 109, 113, 18, 24] | 6 => [1, 142, 3, 166, 174, 6, 186, 8, 9, 199, 11, 207, 100, 14, 110, 17, 115, 23] | 7 => [1, 143, 3, 167, 5, 179, 7, 191, 196, 10, 204, 12, 13, 103, 105, 114, 18, 22] | 8 => [1, 144, 3, 168, 5, 180, 7, 192, 9, 200, 11, 208, 13, 104, 106, 17, 116, 21] | _ => []
  | _ => []

-- [helper]
def sc_phi217InList (i : Nat) : List Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => [] | 1 => [0, 2, 3, 4, 7, 8, 11, 12, 15, 16, 19, 20, 21, 22, 23, 24, 37, 38, 39, 40, 41, 42, 43, 44, 49, 50, 51, 52, 53, 54, 55, 56, 69, 70, 72, 73, 74, 75, 76, 78, 79, 80, 90, 91, 92, 94, 95, 96, 105, 106, 107, 108, 109, 110, 111, 112, 117, 118, 119, 120, 141, 142, 143, 144, 145, 146, 148, 149, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 181, 182, 185, 186, 187, 188, 191, 192, 203, 204, 207, 208, 213, 214, 215, 216] | 2 => [0, 1, 3, 4, 7, 8, 11, 12, 13, 14, 17, 18, 21, 22, 23, 24, 29, 30, 31, 32, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 69, 70, 71, 73, 74, 75, 76, 77, 79, 80, 89, 91, 92, 93, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 113, 114, 115, 116, 129, 130, 131, 132, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 160, 161, 181, 182, 183, 184, 187, 188, 189, 190, 201, 202, 205, 206, 209, 210, 211, 212] | 3 => [0, 1, 2, 4, 5, 6, 9, 10, 15, 16, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 33, 34, 35, 36, 37, 38, 39, 40, 53, 54, 55, 56, 57, 58, 60, 61, 62, 63, 64, 66, 67, 68, 82, 83, 84, 86, 87, 88, 105, 106, 107, 108, 109, 110, 111, 112, 117, 118, 119, 120, 121, 122, 124, 125, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 165, 166, 167, 168, 169, 170, 173, 174, 175, 176, 179, 180, 195, 196, 199, 200, 213, 214, 215, 216] | 4 => [0, 1, 2, 3, 5, 6, 9, 10, 13, 14, 17, 18, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 45, 46, 47, 48, 57, 58, 59, 61, 62, 63, 64, 65, 67, 68, 81, 83, 84, 85, 87, 88, 97, 98, 99, 100, 101, 102, 103, 104, 113, 114, 115, 116, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 136, 137, 153, 154, 155, 156, 169, 170, 171, 172, 175, 176, 177, 178, 193, 194, 197, 198, 209, 210, 211, 212] | 5 => [0, 3, 4, 6, 7, 8, 11, 12, 14, 16, 17, 18, 19, 20, 23, 24, 41, 42, 43, 44, 46, 47, 48, 49, 50, 51, 52, 54, 55, 56, 65, 66, 67, 68, 69, 70, 75, 76, 77, 78, 79, 80, 89, 90, 92, 93, 94, 96, 101, 102, 103, 104, 109, 110, 111, 112, 114, 116, 118, 120, 145, 146, 148, 149, 150, 151, 152, 155, 156, 157, 158, 160, 161, 162, 163, 164, 167, 168, 177, 178, 179, 180, 187, 188, 189, 190, 191, 192, 202, 204, 206, 208, 211, 212, 215, 216] | 6 => [0, 3, 4, 5, 7, 8, 11, 12, 13, 15, 17, 18, 19, 20, 21, 22, 41, 42, 43, 44, 45, 47, 48, 49, 50, 51, 52, 53, 55, 56, 59, 60, 61, 62, 69, 70, 71, 72, 73, 74, 75, 76, 89, 90, 91, 93, 94, 95, 97, 98, 99, 100, 105, 106, 107, 108, 113, 115, 117, 119, 145, 146, 147, 148, 149, 151, 152, 153, 154, 157, 158, 159, 160, 161, 163, 164, 165, 166, 171, 172, 173, 174, 181, 182, 183, 184, 185, 186, 201, 203, 205, 207, 209, 210, 213, 214] | 7 => [0, 1, 2, 5, 6, 8, 9, 10, 14, 16, 17, 18, 19, 20, 23, 24, 25, 26, 27, 28, 30, 31, 32, 33, 34, 35, 36, 38, 39, 40, 57, 58, 63, 64, 65, 66, 67, 68, 77, 78, 79, 80, 81, 82, 84, 85, 86, 88, 101, 102, 103, 104, 109, 110, 111, 112, 114, 116, 118, 120, 121, 122, 124, 125, 126, 127, 128, 131, 132, 133, 134, 136, 137, 138, 139, 140, 143, 144, 175, 176, 177, 178, 179, 180, 189, 190, 191, 192, 194, 196, 198, 200, 211, 212, 215, 216] | 8 => [0, 1, 2, 5, 6, 7, 9, 10, 13, 15, 17, 18, 19, 20, 21, 22, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 39, 40, 57, 58, 59, 60, 61, 62, 63, 64, 71, 72, 73, 74, 81, 82, 83, 85, 86, 87, 97, 98, 99, 100, 105, 106, 107, 108, 113, 115, 117, 119, 121, 122, 123, 124, 125, 127, 128, 129, 130, 133, 134, 135, 136, 137, 139, 140, 141, 142, 169, 170, 171, 172, 173, 174, 183, 184, 185, 186, 193, 195, 197, 199, 209, 210, 213, 214] | 9 => [0, 3, 4, 7, 8, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 41, 42, 43, 44, 45, 46, 48, 49, 50, 51, 52, 53, 54, 56, 69, 70, 71, 72, 74, 75, 76, 77, 78, 80, 85, 86, 87, 88, 93, 94, 95, 96, 98, 100, 102, 104, 106, 108, 110, 112, 115, 116, 119, 120, 145, 146, 147, 148, 149, 150, 152, 154, 156, 157, 158, 159, 160, 161, 162, 164, 166, 168, 182, 184, 186, 188, 190, 192, 197, 198, 199, 200, 205, 206, 207, 208, 210, 212, 214, 216] | 10 => [0, 3, 4, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 21, 23, 41, 42, 43, 44, 45, 46, 47, 49, 50, 51, 52, 53, 54, 55, 69, 70, 71, 72, 73, 75, 76, 77, 78, 79, 81, 82, 83, 84, 89, 90, 91, 92, 97, 99, 101, 103, 105, 107, 109, 111, 113, 114, 117, 118, 145, 146, 147, 148, 149, 150, 151, 153, 155, 157, 158, 159, 160, 161, 162, 163, 165, 167, 181, 183, 185, 187, 189, 191, 193, 194, 195, 196, 201, 202, 203, 204, 209, 211, 213, 215] | 11 => [0, 1, 2, 5, 6, 9, 10, 12, 13, 14, 15, 16, 18, 20, 22, 24, 25, 26, 27, 28, 29, 30, 32, 33, 34, 35, 36, 37, 38, 40, 57, 58, 59, 60, 62, 63, 64, 65, 66, 68, 85, 86, 87, 88, 93, 94, 95, 96, 98, 100, 102, 104, 106, 108, 110, 112, 115, 116, 119, 120, 121, 122, 123, 124, 125, 126, 128, 130, 132, 133, 134, 135, 136, 137, 138, 140, 142, 144, 170, 172, 174, 176, 178, 180, 197, 198, 199, 200, 205, 206, 207, 208, 210, 212, 214, 216] | 12 => [0, 1, 2, 5, 6, 9, 10, 11, 13, 14, 15, 16, 17, 19, 21, 23, 25, 26, 27, 28, 29, 30, 31, 33, 34, 35, 36, 37, 38, 39, 57, 58, 59, 60, 61, 63, 64, 65, 66, 67, 81, 82, 83, 84, 89, 90, 91, 92, 97, 99, 101, 103, 105, 107, 109, 111, 113, 114, 117, 118, 121, 122, 123, 124, 125, 126, 127, 129, 131, 133, 134, 135, 136, 137, 138, 139, 141, 143, 169, 171, 173, 175, 177, 179, 193, 194, 195, 196, 201, 202, 203, 204, 209, 211, 213, 215] | 13 => [0, 2, 4, 6, 8, 9, 10, 11, 12, 14, 15, 16, 19, 20, 23, 24, 34, 35, 36, 37, 38, 39, 40, 50, 51, 52, 53, 54, 55, 56, 63, 64, 65, 66, 67, 68, 75, 76, 77, 78, 79, 80, 82, 84, 86, 88, 90, 92, 94, 96, 103, 104, 105, 106, 109, 110, 111, 112, 118, 120, 136, 137, 138, 139, 140, 141, 142, 143, 144, 160, 161, 162, 163, 164, 165, 166, 167, 168, 175, 176, 177, 178, 179, 180, 187, 188, 189, 190, 191, 192, 196, 200, 204, 208, 215, 216] | 14 => [0, 2, 4, 5, 7, 9, 10, 11, 12, 13, 15, 16, 19, 20, 21, 22, 33, 35, 36, 37, 38, 39, 40, 49, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 69, 70, 71, 72, 73, 74, 82, 83, 86, 87, 90, 91, 94, 95, 99, 100, 105, 106, 107, 108, 109, 110, 117, 119, 133, 134, 135, 139, 140, 141, 142, 143, 144, 157, 158, 159, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 181, 182, 183, 184, 185, 186, 195, 199, 203, 207, 213, 214] | 15 => [0, 1, 3, 6, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 23, 24, 26, 27, 28, 29, 30, 31, 32, 42, 43, 44, 45, 46, 47, 48, 63, 64, 65, 66, 67, 68, 75, 76, 77, 78, 79, 80, 81, 84, 85, 88, 89, 92, 93, 96, 97, 98, 101, 102, 103, 104, 111, 112, 114, 116, 124, 125, 126, 127, 128, 129, 130, 131, 132, 148, 149, 150, 151, 152, 153, 154, 155, 156, 175, 176, 177, 178, 179, 180, 187, 188, 189, 190, 191, 192, 194, 198, 202, 206, 211, 212] | _ => []
  | 1 => match i % 16 with
    | 0 => [0, 1, 3, 5, 7, 9, 10, 11, 12, 13, 14, 15, 17, 18, 21, 22, 25, 27, 28, 29, 30, 31, 32, 41, 43, 44, 45, 46, 47, 48, 57, 58, 59, 60, 61, 62, 69, 70, 71, 72, 73, 74, 81, 83, 85, 87, 89, 91, 93, 95, 97, 98, 99, 100, 101, 102, 107, 108, 113, 115, 121, 122, 123, 127, 128, 129, 130, 131, 132, 145, 146, 147, 151, 152, 153, 154, 155, 156, 169, 170, 171, 172, 173, 174, 181, 182, 183, 184, 185, 186, 193, 197, 201, 205, 209, 210] | 1 => [0, 2, 4, 5, 6, 7, 8, 10, 12, 15, 16, 18, 19, 20, 22, 24, 33, 34, 36, 37, 38, 39, 40, 49, 50, 52, 53, 54, 55, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 85, 86, 87, 88, 93, 94, 95, 96, 105, 106, 108, 109, 110, 112, 115, 116, 119, 120, 134, 135, 137, 138, 140, 141, 142, 143, 144, 158, 159, 161, 162, 164, 165, 166, 167, 168, 170, 174, 176, 180, 182, 186, 188, 192, 197, 198, 199, 200, 205, 206, 207, 208, 214, 216] | 2 => [0, 2, 4, 5, 6, 7, 8, 9, 11, 15, 16, 17, 19, 20, 21, 23, 33, 34, 35, 37, 38, 39, 40, 49, 50, 51, 53, 54, 55, 56, 57, 60, 61, 63, 66, 67, 69, 72, 73, 75, 78, 79, 81, 82, 83, 84, 89, 90, 91, 92, 105, 106, 107, 109, 110, 111, 113, 114, 117, 118, 133, 135, 136, 138, 139, 141, 142, 143, 144, 157, 159, 160, 162, 163, 165, 166, 167, 168, 169, 173, 175, 179, 181, 185, 187, 191, 193, 194, 195, 196, 201, 202, 203, 204, 213, 215] | 3 => [0, 1, 3, 5, 6, 7, 8, 10, 12, 13, 14, 17, 18, 20, 22, 24, 25, 26, 28, 29, 30, 31, 32, 41, 42, 44, 45, 46, 47, 48, 58, 59, 62, 64, 65, 68, 70, 71, 74, 76, 77, 80, 85, 86, 87, 88, 93, 94, 95, 96, 97, 98, 100, 101, 102, 104, 115, 116, 119, 120, 122, 123, 125, 126, 128, 129, 130, 131, 132, 146, 147, 149, 150, 152, 153, 154, 155, 156, 170, 172, 176, 178, 182, 184, 188, 190, 197, 198, 199, 200, 205, 206, 207, 208, 210, 212] | 4 => [0, 1, 3, 5, 6, 7, 8, 9, 11, 13, 14, 17, 18, 19, 21, 23, 25, 26, 27, 29, 30, 31, 32, 41, 42, 43, 45, 46, 47, 48, 57, 59, 61, 63, 65, 67, 69, 71, 73, 75, 77, 79, 81, 82, 83, 84, 89, 90, 91, 92, 97, 98, 99, 101, 102, 103, 113, 114, 117, 118, 121, 123, 124, 126, 127, 129, 130, 131, 132, 145, 147, 148, 150, 151, 153, 154, 155, 156, 169, 171, 175, 177, 181, 183, 187, 189, 193, 194, 195, 196, 201, 202, 203, 204, 209, 211] | 5 => [0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 23, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 64, 65, 66, 67, 68, 76, 77, 78, 79, 80, 85, 86, 87, 88, 93, 94, 95, 96, 102, 103, 104, 110, 111, 112, 115, 116, 119, 120, 125, 126, 128, 132, 137, 138, 140, 144, 149, 150, 152, 156, 161, 162, 164, 168, 176, 177, 178, 179, 180, 188, 189, 190, 191, 192, 197, 198, 199, 200, 205, 206, 207, 208, 212, 216] | 6 => [0, 1, 2, 3, 4, 6, 8, 9, 11, 14, 16, 17, 19, 21, 23, 24, 26, 27, 30, 31, 34, 35, 38, 39, 42, 43, 46, 47, 50, 51, 54, 55, 63, 65, 66, 67, 68, 75, 77, 78, 79, 80, 81, 82, 83, 84, 89, 90, 91, 92, 101, 103, 104, 109, 111, 112, 113, 114, 117, 118, 124, 126, 127, 131, 136, 138, 139, 143, 148, 150, 151, 155, 160, 162, 163, 167, 175, 177, 178, 179, 180, 187, 189, 190, 191, 192, 193, 194, 195, 196, 201, 202, 203, 204, 211, 215] | 7 => [0, 1, 2, 3, 4, 5, 7, 10, 12, 13, 15, 18, 20, 21, 22, 24, 25, 28, 29, 32, 33, 36, 37, 40, 41, 44, 45, 48, 49, 52, 53, 56, 58, 59, 60, 61, 62, 70, 71, 72, 73, 74, 85, 86, 87, 88, 93, 94, 95, 96, 98, 99, 100, 106, 107, 108, 115, 116, 119, 120, 122, 123, 128, 130, 134, 135, 140, 142, 146, 147, 152, 154, 158, 159, 164, 166, 170, 171, 172, 173, 174, 182, 183, 184, 185, 186, 197, 198, 199, 200, 205, 206, 207, 208, 210, 214] | 8 => [0, 1, 2, 3, 4, 5, 7, 9, 11, 13, 15, 17, 19, 21, 22, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 45, 47, 49, 51, 53, 55, 57, 59, 60, 61, 62, 69, 71, 72, 73, 74, 81, 82, 83, 84, 89, 90, 91, 92, 97, 99, 100, 105, 107, 108, 113, 114, 117, 118, 121, 123, 127, 129, 133, 135, 139, 141, 145, 147, 151, 153, 157, 159, 163, 165, 169, 171, 172, 173, 174, 181, 183, 184, 185, 186, 193, 194, 195, 196, 201, 202, 203, 204, 209, 213] | 9 => [5, 33, 60, 61, 62, 135, 173, 174] | 10 => [6, 34, 66, 67, 68, 138, 179, 180] | 11 => [9, 35, 82, 83, 84, 139, 195, 196] | 12 => [10, 36, 86, 87, 88, 140, 199, 200] | 13 => [13, 45, 71, 99, 100, 147, 183, 184] | 14 => [14, 46, 77, 103, 104, 150, 189, 190] | 15 => [17, 47, 89, 113, 114, 151, 201, 202] | _ => []
  | 2 => match i % 16 with
    | 0 => [18, 48, 93, 115, 116, 152, 205, 206] | 1 => [5, 25, 59, 61, 62, 123, 171, 172] | 2 => [6, 26, 65, 67, 68, 126, 177, 178] | 3 => [9, 27, 81, 83, 84, 127, 193, 194] | 4 => [10, 28, 85, 87, 88, 128, 197, 198] | 5 => [15, 53, 72, 107, 108, 159, 185, 186] | 6 => [16, 54, 78, 111, 112, 162, 191, 192] | 7 => [19, 55, 90, 117, 118, 163, 203, 204] | 8 => [20, 56, 94, 119, 120, 164, 207, 208] | 9 => [7, 49, 72, 73, 74, 159, 185, 186] | 10 => [8, 50, 78, 79, 80, 162, 191, 192] | 11 => [11, 51, 90, 91, 92, 163, 203, 204] | 12 => [12, 52, 94, 95, 96, 164, 207, 208] | 13 => [13, 29, 59, 99, 100, 123, 171, 172] | 14 => [14, 30, 65, 103, 104, 126, 177, 178] | 15 => [17, 31, 81, 113, 114, 127, 193, 194] | _ => []
  | 3 => match i % 16 with
    | 0 => [18, 32, 85, 115, 116, 128, 197, 198] | 1 => [7, 41, 71, 73, 74, 147, 183, 184] | 2 => [8, 42, 77, 79, 80, 150, 189, 190] | 3 => [11, 43, 89, 91, 92, 151, 201, 202] | 4 => [12, 44, 93, 95, 96, 152, 205, 206] | 5 => [15, 37, 60, 107, 108, 135, 173, 174] | 6 => [16, 38, 66, 111, 112, 138, 179, 180] | 7 => [19, 39, 82, 117, 118, 139, 195, 196] | 8 => [20, 40, 86, 119, 120, 140, 199, 200] | 9 => [9, 63, 81, 82, 84, 175, 194, 196] | 10 => [10, 64, 85, 86, 88, 176, 198, 200] | 11 => [13, 45, 71, 97, 98, 147, 153, 154] | 12 => [15, 53, 72, 105, 106, 159, 165, 166] | 13 => [21, 73, 91, 113, 117, 181, 201, 203] | 14 => [22, 74, 95, 115, 119, 182, 205, 207] | 15 => [9, 57, 81, 82, 83, 169, 193, 195] | _ => []
  | 4 => match i % 16 with
    | 0 => [10, 58, 85, 86, 87, 170, 197, 199] | 1 => [14, 46, 77, 101, 102, 150, 155, 156] | 2 => [16, 54, 78, 109, 110, 162, 167, 168] | 3 => [23, 79, 92, 114, 118, 187, 202, 204] | 4 => [24, 80, 96, 116, 120, 188, 206, 208] | 5 => [11, 75, 89, 90, 92, 187, 202, 204] | 6 => [12, 76, 93, 94, 96, 188, 206, 208] | 7 => [13, 29, 59, 97, 98, 123, 129, 130] | 8 => [15, 37, 60, 105, 106, 135, 141, 142] | 9 => [21, 61, 83, 113, 117, 169, 193, 195] | 10 => [22, 62, 87, 115, 119, 170, 197, 199] | 11 => [11, 69, 89, 90, 91, 181, 201, 203] | 12 => [12, 70, 93, 94, 95, 182, 205, 207] | 13 => [14, 30, 65, 101, 102, 126, 131, 132] | 14 => [16, 38, 66, 109, 110, 138, 143, 144] | 15 => [23, 67, 84, 114, 118, 175, 194, 196] | _ => []
  | 5 => match i % 16 with
    | 0 => [24, 68, 88, 116, 120, 176, 198, 200] | 1 => [17, 47, 89, 97, 101, 151, 153, 155] | 2 => [19, 55, 90, 105, 109, 163, 165, 167] | 3 => [21, 73, 91, 99, 107, 181, 183, 185] | 4 => [23, 79, 92, 103, 111, 187, 189, 191] | 5 => [18, 48, 93, 98, 102, 152, 154, 156] | 6 => [20, 56, 94, 106, 110, 164, 166, 168] | 7 => [22, 74, 95, 100, 108, 182, 184, 186] | 8 => [24, 80, 96, 104, 112, 188, 190, 192] | 9 => [17, 31, 81, 97, 101, 127, 129, 131] | 10 => [19, 39, 82, 105, 109, 139, 141, 143] | 11 => [21, 61, 83, 99, 107, 169, 171, 173] | 12 => [23, 67, 84, 103, 111, 175, 177, 179] | 13 => [18, 32, 85, 98, 102, 128, 130, 132] | 14 => [20, 40, 86, 106, 110, 140, 142, 144] | 15 => [22, 62, 87, 100, 108, 170, 172, 174] | _ => []
  | 6 => match i % 16 with
    | 0 => [24, 68, 88, 104, 112, 176, 178, 180] | 1 => [17, 81, 89, 101, 114, 194, 202, 211] | 2 => [18, 85, 93, 102, 116, 198, 206, 212] | 3 => [21, 83, 91, 107, 117, 195, 203, 213] | 4 => [22, 87, 95, 108, 119, 199, 207, 214] | 5 => [17, 81, 89, 97, 113, 193, 201, 209] | 6 => [18, 85, 93, 98, 115, 197, 205, 210] | 7 => [23, 84, 92, 111, 118, 196, 204, 215] | 8 => [24, 88, 96, 112, 120, 200, 208, 216] | 9 => [19, 82, 90, 109, 118, 196, 204, 215] | 10 => [20, 86, 94, 110, 120, 200, 208, 216] | 11 => [21, 83, 91, 99, 113, 193, 201, 209] | 12 => [22, 87, 95, 100, 115, 197, 205, 210] | 13 => [19, 82, 90, 105, 117, 195, 203, 213] | 14 => [20, 86, 94, 106, 119, 199, 207, 214] | 15 => [23, 84, 92, 103, 114, 194, 202, 211] | _ => []
  | 7 => match i % 16 with
    | 0 => [24, 88, 96, 104, 116, 198, 206, 212] | 1 => [21, 61, 73, 107, 117, 173, 185, 213] | 2 => [23, 67, 79, 111, 118, 179, 191, 215] | 3 => [22, 62, 74, 108, 119, 174, 186, 214] | 4 => [24, 68, 80, 112, 120, 180, 192, 216] | 5 => [21, 61, 73, 99, 113, 171, 183, 209] | 6 => [23, 67, 79, 103, 114, 177, 189, 211] | 7 => [22, 62, 74, 100, 115, 172, 184, 210] | 8 => [24, 68, 80, 104, 116, 178, 190, 212] | 9 => [57, 133, 169] | 10 => [58, 134, 170] | 11 => [59, 171, 172] | 12 => [63, 136, 175] | 13 => [64, 137, 176] | 14 => [65, 177, 178] | 15 => [81, 193, 194] | _ => []
  | 8 => match i % 16 with
    | 0 => [85, 197, 198] | 1 => [97, 153, 209] | 2 => [98, 154, 210] | 3 => [101, 155, 211] | 4 => [102, 156, 212] | 5 => [57, 121, 169] | 6 => [58, 122, 170] | 7 => [60, 173, 174] | 8 => [63, 124, 175] | 9 => [64, 125, 176] | 10 => [66, 179, 180] | 11 => [82, 195, 196] | 12 => [86, 199, 200] | 13 => [105, 165, 213] | 14 => [106, 166, 214] | 15 => [109, 167, 215] | _ => []
  | 9 => match i % 16 with
    | 0 => [110, 168, 216] | 1 => [69, 157, 181] | 2 => [70, 158, 182] | 3 => [71, 183, 184] | 4 => [75, 160, 187] | 5 => [76, 161, 188] | 6 => [77, 189, 190] | 7 => [89, 201, 202] | 8 => [93, 205, 206] | 9 => [97, 129, 209] | 10 => [98, 130, 210] | 11 => [101, 131, 211] | 12 => [102, 132, 212] | 13 => [69, 145, 181] | 14 => [70, 146, 182] | 15 => [72, 185, 186] | _ => []
  | 10 => match i % 16 with
    | 0 => [75, 148, 187] | 1 => [76, 149, 188] | 2 => [78, 191, 192] | 3 => [90, 203, 204] | 4 => [94, 207, 208] | 5 => [105, 141, 213] | 6 => [106, 142, 214] | 7 => [109, 143, 215] | 8 => [110, 144, 216] | 9 => [83, 193, 195] | 10 => [87, 197, 199] | 11 => [99, 183, 209] | 12 => [100, 184, 210] | 13 => [107, 185, 213] | 14 => [108, 186, 214] | 15 => [84, 194, 196] | _ => []
  | 11 => match i % 16 with
    | 0 => [88, 198, 200] | 1 => [103, 189, 211] | 2 => [104, 190, 212] | 3 => [111, 191, 215] | 4 => [112, 192, 216] | 5 => [91, 201, 203] | 6 => [95, 205, 207] | 7 => [99, 171, 209] | 8 => [100, 172, 210] | 9 => [107, 173, 213] | 10 => [108, 174, 214] | 11 => [92, 202, 204] | 12 => [96, 206, 208] | 13 => [103, 177, 211] | 14 => [104, 178, 212] | 15 => [111, 179, 215] | _ => []
  | 12 => match i % 16 with
    | 0 => [112, 180, 216] | 1 => [113, 201, 209] | 2 => [114, 202, 211] | 3 => [117, 203, 213] | 4 => [118, 204, 215] | 5 => [115, 205, 210] | 6 => [116, 206, 212] | 7 => [119, 207, 214] | 8 => [120, 208, 216] | 9 => [113, 193, 209] | 10 => [114, 194, 211] | 11 => [117, 195, 213] | 12 => [118, 196, 215] | 13 => [115, 197, 210] | 14 => [116, 198, 212] | 15 => [119, 199, 214] | _ => []
  | 13 => match i % 16 with
    | 0 => [120, 200, 216] | 1 => [113, 193, 201] | 2 => [115, 197, 205] | 3 => [114, 194, 202] | 4 => [116, 198, 206] | 5 => [117, 195, 203] | 6 => [119, 199, 207] | 7 => [118, 196, 204] | 8 => [120, 200, 208] | _ => []
  | _ => []

-- [helper]
def sc_phi217Vec0 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 1 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 1 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 2 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 3 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 4 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 5 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 6 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 7 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 8 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 9 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 11 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 12 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 13 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def sc_phi217Vec1 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 1 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 2 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 3 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 4 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 5 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 6 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 7 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 8 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 9 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 11 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 12 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 13 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def sc_phi217Vec2 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 15 | 2 => 15 | 3 => 15 | 4 => 15 | 5 => 15 | 6 => 15 | 7 => 15 | 8 => 15 | 9 => 15 | 10 => 15 | 11 => 15 | 12 => 15 | 13 => 15 | 14 => 15 | 15 => 15 | _ => 0
  | 1 => match i % 16 with
    | 0 => 15 | 1 => 15 | 2 => 15 | 3 => 15 | 4 => 15 | 5 => 15 | 6 => 15 | 7 => 15 | 8 => 15 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 2 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 3 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 4 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 5 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 6 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 7 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 8 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 9 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 10 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 11 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 12 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0 | 11 => 0 | 12 => 0 | 13 => 0 | 14 => 0 | 15 => 0 | _ => 0
  | 13 => match i % 16 with
    | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0 | 8 => 0 | _ => 0
  | _ => 0

def sc_phi217Vec3 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 269 | 2 => 269 | 3 => 269 | 4 => 269 | 5 => 269 | 6 => 269 | 7 => 269 | 8 => 269 | 9 => 269 | 10 => 269 | 11 => 269 | 12 => 269 | 13 => 269 | 14 => 269 | 15 => 269 | _ => 0
  | 1 => match i % 16 with
    | 0 => 269 | 1 => 269 | 2 => 269 | 3 => 269 | 4 => 269 | 5 => 269 | 6 => 269 | 7 => 269 | 8 => 269 | 9 => 19 | 10 => 19 | 11 => 19 | 12 => 19 | 13 => 19 | 14 => 19 | 15 => 19 | _ => 0
  | 2 => match i % 16 with
    | 0 => 19 | 1 => 19 | 2 => 19 | 3 => 19 | 4 => 19 | 5 => 19 | 6 => 19 | 7 => 19 | 8 => 19 | 9 => 19 | 10 => 19 | 11 => 19 | 12 => 19 | 13 => 19 | 14 => 19 | 15 => 19 | _ => 0
  | 3 => match i % 16 with
    | 0 => 19 | 1 => 19 | 2 => 19 | 3 => 19 | 4 => 19 | 5 => 19 | 6 => 19 | 7 => 19 | 8 => 19 | 9 => 19 | 10 => 19 | 11 => 19 | 12 => 19 | 13 => 19 | 14 => 19 | 15 => 19 | _ => 0
  | 4 => match i % 16 with
    | 0 => 19 | 1 => 19 | 2 => 19 | 3 => 19 | 4 => 19 | 5 => 19 | 6 => 19 | 7 => 19 | 8 => 19 | 9 => 19 | 10 => 19 | 11 => 19 | 12 => 19 | 13 => 19 | 14 => 19 | 15 => 19 | _ => 0
  | 5 => match i % 16 with
    | 0 => 19 | 1 => 19 | 2 => 19 | 3 => 19 | 4 => 19 | 5 => 19 | 6 => 19 | 7 => 19 | 8 => 19 | 9 => 19 | 10 => 19 | 11 => 19 | 12 => 19 | 13 => 19 | 14 => 19 | 15 => 19 | _ => 0
  | 6 => match i % 16 with
    | 0 => 19 | 1 => 19 | 2 => 19 | 3 => 19 | 4 => 19 | 5 => 19 | 6 => 19 | 7 => 19 | 8 => 19 | 9 => 19 | 10 => 19 | 11 => 19 | 12 => 19 | 13 => 19 | 14 => 19 | 15 => 19 | _ => 0
  | 7 => match i % 16 with
    | 0 => 19 | 1 => 19 | 2 => 19 | 3 => 19 | 4 => 19 | 5 => 19 | 6 => 19 | 7 => 19 | 8 => 19 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 8 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 9 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 10 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 11 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 12 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | 9 => 1 | 10 => 1 | 11 => 1 | 12 => 1 | 13 => 1 | 14 => 1 | 15 => 1 | _ => 0
  | 13 => match i % 16 with
    | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1 | 4 => 1 | 5 => 1 | 6 => 1 | 7 => 1 | 8 => 1 | _ => 0
  | _ => 0

def sc_phi217Vec4 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 4907 | 2 => 4907 | 3 => 4907 | 4 => 4907 | 5 => 4907 | 6 => 4907 | 7 => 4907 | 8 => 4907 | 9 => 4907 | 10 => 4907 | 11 => 4907 | 12 => 4907 | 13 => 4907 | 14 => 4907 | 15 => 4907 | _ => 0
  | 1 => match i % 16 with
    | 0 => 4907 | 1 => 4907 | 2 => 4907 | 3 => 4907 | 4 => 4907 | 5 => 4907 | 6 => 4907 | 7 => 4907 | 8 => 4907 | 9 => 348 | 10 => 348 | 11 => 348 | 12 => 348 | 13 => 348 | 14 => 348 | 15 => 348 | _ => 0
  | 2 => match i % 16 with
    | 0 => 348 | 1 => 348 | 2 => 348 | 3 => 348 | 4 => 348 | 5 => 348 | 6 => 348 | 7 => 348 | 8 => 348 | 9 => 348 | 10 => 348 | 11 => 348 | 12 => 348 | 13 => 348 | 14 => 348 | 15 => 348 | _ => 0
  | 3 => match i % 16 with
    | 0 => 348 | 1 => 348 | 2 => 348 | 3 => 348 | 4 => 348 | 5 => 348 | 6 => 348 | 7 => 348 | 8 => 348 | 9 => 348 | 10 => 348 | 11 => 348 | 12 => 348 | 13 => 348 | 14 => 348 | 15 => 348 | _ => 0
  | 4 => match i % 16 with
    | 0 => 348 | 1 => 348 | 2 => 348 | 3 => 348 | 4 => 348 | 5 => 348 | 6 => 348 | 7 => 348 | 8 => 348 | 9 => 348 | 10 => 348 | 11 => 348 | 12 => 348 | 13 => 348 | 14 => 348 | 15 => 348 | _ => 0
  | 5 => match i % 16 with
    | 0 => 348 | 1 => 348 | 2 => 348 | 3 => 348 | 4 => 348 | 5 => 348 | 6 => 348 | 7 => 348 | 8 => 348 | 9 => 348 | 10 => 348 | 11 => 348 | 12 => 348 | 13 => 348 | 14 => 348 | 15 => 348 | _ => 0
  | 6 => match i % 16 with
    | 0 => 348 | 1 => 348 | 2 => 348 | 3 => 348 | 4 => 348 | 5 => 348 | 6 => 348 | 7 => 348 | 8 => 348 | 9 => 348 | 10 => 348 | 11 => 348 | 12 => 348 | 13 => 348 | 14 => 348 | 15 => 348 | _ => 0
  | 7 => match i % 16 with
    | 0 => 348 | 1 => 348 | 2 => 348 | 3 => 348 | 4 => 348 | 5 => 348 | 6 => 348 | 7 => 348 | 8 => 348 | 9 => 21 | 10 => 21 | 11 => 21 | 12 => 21 | 13 => 21 | 14 => 21 | 15 => 21 | _ => 0
  | 8 => match i % 16 with
    | 0 => 21 | 1 => 21 | 2 => 21 | 3 => 21 | 4 => 21 | 5 => 21 | 6 => 21 | 7 => 21 | 8 => 21 | 9 => 21 | 10 => 21 | 11 => 21 | 12 => 21 | 13 => 21 | 14 => 21 | 15 => 21 | _ => 0
  | 9 => match i % 16 with
    | 0 => 21 | 1 => 21 | 2 => 21 | 3 => 21 | 4 => 21 | 5 => 21 | 6 => 21 | 7 => 21 | 8 => 21 | 9 => 21 | 10 => 21 | 11 => 21 | 12 => 21 | 13 => 21 | 14 => 21 | 15 => 21 | _ => 0
  | 10 => match i % 16 with
    | 0 => 21 | 1 => 21 | 2 => 21 | 3 => 21 | 4 => 21 | 5 => 21 | 6 => 21 | 7 => 21 | 8 => 21 | 9 => 21 | 10 => 21 | 11 => 21 | 12 => 21 | 13 => 21 | 14 => 21 | 15 => 21 | _ => 0
  | 11 => match i % 16 with
    | 0 => 21 | 1 => 21 | 2 => 21 | 3 => 21 | 4 => 21 | 5 => 21 | 6 => 21 | 7 => 21 | 8 => 21 | 9 => 21 | 10 => 21 | 11 => 21 | 12 => 21 | 13 => 21 | 14 => 21 | 15 => 21 | _ => 0
  | 12 => match i % 16 with
    | 0 => 21 | 1 => 21 | 2 => 21 | 3 => 21 | 4 => 21 | 5 => 21 | 6 => 21 | 7 => 21 | 8 => 21 | 9 => 21 | 10 => 21 | 11 => 21 | 12 => 21 | 13 => 21 | 14 => 21 | 15 => 21 | _ => 0
  | 13 => match i % 16 with
    | 0 => 21 | 1 => 21 | 2 => 21 | 3 => 21 | 4 => 21 | 5 => 21 | 6 => 21 | 7 => 21 | 8 => 21 | _ => 0
  | _ => 0

def sc_phi217Vec5 (i : Nat) : Nat :=
  match i / 16 with
  | 0 => match i % 16 with
    | 0 => 0 | 1 => 89673 | 2 => 89673 | 3 => 89673 | 4 => 89673 | 5 => 89673 | 6 => 89673 | 7 => 89673 | 8 => 89673 | 9 => 89673 | 10 => 89673 | 11 => 89673 | 12 => 89673 | 13 => 89673 | 14 => 89673 | 15 => 89673 | _ => 0
  | 1 => match i % 16 with
    | 0 => 89673 | 1 => 89673 | 2 => 89673 | 3 => 89673 | 4 => 89673 | 5 => 89673 | 6 => 89673 | 7 => 89673 | 8 => 89673 | 9 => 6362 | 10 => 6362 | 11 => 6362 | 12 => 6362 | 13 => 6362 | 14 => 6362 | 15 => 6362 | _ => 0
  | 2 => match i % 16 with
    | 0 => 6362 | 1 => 6362 | 2 => 6362 | 3 => 6362 | 4 => 6362 | 5 => 6362 | 6 => 6362 | 7 => 6362 | 8 => 6362 | 9 => 6362 | 10 => 6362 | 11 => 6362 | 12 => 6362 | 13 => 6362 | 14 => 6362 | 15 => 6362 | _ => 0
  | 3 => match i % 16 with
    | 0 => 6362 | 1 => 6362 | 2 => 6362 | 3 => 6362 | 4 => 6362 | 5 => 6362 | 6 => 6362 | 7 => 6362 | 8 => 6362 | 9 => 6362 | 10 => 6362 | 11 => 6362 | 12 => 6362 | 13 => 6362 | 14 => 6362 | 15 => 6362 | _ => 0
  | 4 => match i % 16 with
    | 0 => 6362 | 1 => 6362 | 2 => 6362 | 3 => 6362 | 4 => 6362 | 5 => 6362 | 6 => 6362 | 7 => 6362 | 8 => 6362 | 9 => 6362 | 10 => 6362 | 11 => 6362 | 12 => 6362 | 13 => 6362 | 14 => 6362 | 15 => 6362 | _ => 0
  | 5 => match i % 16 with
    | 0 => 6362 | 1 => 6362 | 2 => 6362 | 3 => 6362 | 4 => 6362 | 5 => 6362 | 6 => 6362 | 7 => 6362 | 8 => 6362 | 9 => 6362 | 10 => 6362 | 11 => 6362 | 12 => 6362 | 13 => 6362 | 14 => 6362 | 15 => 6362 | _ => 0
  | 6 => match i % 16 with
    | 0 => 6362 | 1 => 6362 | 2 => 6362 | 3 => 6362 | 4 => 6362 | 5 => 6362 | 6 => 6362 | 7 => 6362 | 8 => 6362 | 9 => 6362 | 10 => 6362 | 11 => 6362 | 12 => 6362 | 13 => 6362 | 14 => 6362 | 15 => 6362 | _ => 0
  | 7 => match i % 16 with
    | 0 => 6362 | 1 => 6362 | 2 => 6362 | 3 => 6362 | 4 => 6362 | 5 => 6362 | 6 => 6362 | 7 => 6362 | 8 => 6362 | 9 => 390 | 10 => 390 | 11 => 390 | 12 => 390 | 13 => 390 | 14 => 390 | 15 => 390 | _ => 0
  | 8 => match i % 16 with
    | 0 => 390 | 1 => 390 | 2 => 390 | 3 => 390 | 4 => 390 | 5 => 390 | 6 => 390 | 7 => 390 | 8 => 390 | 9 => 390 | 10 => 390 | 11 => 390 | 12 => 390 | 13 => 390 | 14 => 390 | 15 => 390 | _ => 0
  | 9 => match i % 16 with
    | 0 => 390 | 1 => 390 | 2 => 390 | 3 => 390 | 4 => 390 | 5 => 390 | 6 => 390 | 7 => 390 | 8 => 390 | 9 => 390 | 10 => 390 | 11 => 390 | 12 => 390 | 13 => 390 | 14 => 390 | 15 => 390 | _ => 0
  | 10 => match i % 16 with
    | 0 => 390 | 1 => 390 | 2 => 390 | 3 => 390 | 4 => 390 | 5 => 390 | 6 => 390 | 7 => 390 | 8 => 390 | 9 => 390 | 10 => 390 | 11 => 390 | 12 => 390 | 13 => 390 | 14 => 390 | 15 => 390 | _ => 0
  | 11 => match i % 16 with
    | 0 => 390 | 1 => 390 | 2 => 390 | 3 => 390 | 4 => 390 | 5 => 390 | 6 => 390 | 7 => 390 | 8 => 390 | 9 => 390 | 10 => 390 | 11 => 390 | 12 => 390 | 13 => 390 | 14 => 390 | 15 => 390 | _ => 0
  | 12 => match i % 16 with
    | 0 => 390 | 1 => 390 | 2 => 390 | 3 => 390 | 4 => 390 | 5 => 390 | 6 => 390 | 7 => 390 | 8 => 390 | 9 => 390 | 10 => 390 | 11 => 390 | 12 => 390 | 13 => 390 | 14 => 390 | 15 => 390 | _ => 0
  | 13 => match i % 16 with
    | 0 => 390 | 1 => 390 | 2 => 390 | 3 => 390 | 4 => 390 | 5 => 390 | 6 => 390 | 7 => 390 | 8 => 390 | _ => 0
  | _ => 0

def scPhi217Img (i : Fin 217) : List (Fin 217) :=
  (sc_phi217EdgesNat i.val).filterMap (fun j => if h : j < 217 then some ⟨j, h⟩ else none)

/-- Preferred-son spanning-tree cell-addressing D0L morphism `Φ_217` on `List (Fin 217)`. -/
def scPhi217D0L (w : List (Fin 217)) : List (Fin 217) := cgFlatMap scPhi217Img w

def scPhi217CliqueSize (i : Fin 217) : Nat := (sc_phi217CliqueNat i.val).length

def scPhi217Vec (r i : Nat) : Nat :=
  match r with
  | 0 => sc_phi217Vec0 i
  | 1 => sc_phi217Vec1 i
  | 2 => sc_phi217Vec2 i
  | 3 => sc_phi217Vec3 i
  | 4 => sc_phi217Vec4 i
  | 5 => sc_phi217Vec5 i
  | _ => 0

def scCliqueToNatList : SseClique → List Nat
  | SseClique.c1 a => [a.val]
  | SseClique.c2 a b => [a.val, b.val]
  | SseClique.c3 a b c => [a.val, b.val, c.val]

def scPhi217InListValid : Bool :=
  sc_allPow2 (fun j =>
    if j < 217 then
      let inc := sc_phi217InList j
      sc_strictAscNat inc &&
      inc.all (fun i =>
        decide (i < 217) &&
        decide (((sc_phi217EdgesNat i).filter (fun x => x == j)).length = 1))
    else true) 8 0 &&
  sc_allPow2 (fun i =>
    if i < 217 then
      let out := sc_phi217EdgesNat i
      sc_nodupNat out &&
      out.all (fun j => decide (j < 217) && sseMemNat i (sc_phi217InList j))
    else true) 8 0 &&
  decide (
    scSumPow2 (fun j => if j < 217 then (sc_phi217InList j).length else 0) 8 0 =
    scSumPow2 (fun i => if i < 217 then (sc_phi217EdgesNat i).length else 0) 8 0)

def scPhi217StepMatches (r : Nat) : Bool :=
  sc_allPow2 (fun j =>
    if j < 217 then
      let tot := (sc_phi217InList j).foldl (fun acc i => acc + scPhi217Vec r i) 0
      decide (tot = scPhi217Vec (r + 1) j)
    else true) 8 0

def scPhi217Check : Bool :=
  decide (sc_phi217CliqueNat 0 = []) &&
  sc_allPow2 (fun i =>
    if hi : i < 216 then
      decide (scCliqueToNatList (sseClique216 ⟨i, hi⟩) = sc_phi217CliqueNat (i + 1))
    else true) 8 0 &&
  sc_allPow2 (fun i =>
    if i < 217 then
      decide ((sc_phi217EdgesNat i).map sc_phi217CliqueNat = scPhi217Next (sc_phi217CliqueNat i))
    else true) 8 0 &&
  scPhi217InListValid &&
  decide (scPhi217Vec 0 0 = 1) &&
  sc_allPow2 (fun i => if i < 217 && i > 0 then decide (scPhi217Vec 0 i = 0) else true) 8 0 &&
  scPhi217StepMatches 0 && scPhi217StepMatches 1 && scPhi217StepMatches 2 &&
  scPhi217StepMatches 3 && scPhi217StepMatches 4 &&
  decide (scSumPow2 (fun i => if i < 217 then scPhi217Vec 0 i else 0) 8 0 = ballShell 0) &&
  decide (scSumPow2 (fun i => if i < 217 then scPhi217Vec 1 i else 0) 8 0 = ballShell 1) &&
  decide (scSumPow2 (fun i => if i < 217 then scPhi217Vec 2 i else 0) 8 0 = ballShell 2) &&
  decide (scSumPow2 (fun i => if i < 217 then scPhi217Vec 3 i else 0) 8 0 = ballShell 3) &&
  decide (scSumPow2 (fun i => if i < 217 then scPhi217Vec 4 i else 0) 8 0 = ballShell 4) &&
  decide (scSumPow2 (fun i => if i < 217 then scPhi217Vec 5 i else 0) 8 0 = ballShell 5)

/-- Explicit 5-symbol **exact Parikh/length-matching D0L encoding** alphabet & morphism for 3D horosphere
    octahedral slices `S_{r+1}(D_∞^3)` (`P` = 2 poles, `Q` = 4 equatorial corners, `Ep` = 8r polar edges,
    `Eq` = 4r equatorial edges, `F` = 4r(r-1) faces; not a geometric boundary-traversal contour). -/
inductive ScHoroSym where | P | Q | Ep | Eq | F deriving DecidableEq, Repr

def scHoroImg : ScHoroSym → List ScHoroSym
  | .P => [.P, .Ep, .Ep, .Ep, .Ep]
  | .Q => [.Q, .Eq]
  | .Ep => [.Ep, .F]
  | .Eq => [.Eq]
  | .F => [.F]

def scHoroD0L (w : List ScHoroSym) : List ScHoroSym := cgFlatMap scHoroImg w

def scCountSym {α : Type} [DecidableEq α] (x : α) : List α → Nat
  | [] => 0
  | y :: ys => (if y = x then 1 else 0) + scCountSym x ys

private theorem sc_countSym_append {α : Type} [DecidableEq α] (x : α) (l1 l2 : List α) :
    scCountSym x (l1 ++ l2) = scCountSym x l1 + scCountSym x l2 := by
  induction l1 with | nil => simp [scCountSym] | cons a as ih => simp [scCountSym, ih]; omega

private theorem sc_countSym_replicate {α : Type} [DecidableEq α] (x y : α) (n : Nat) :
    scCountSym x (List.replicate n y) = if y = x then n else 0 := by
  induction n with
  | zero => simp [scCountSym]
  | succ k ih => simp only [List.replicate, scCountSym, ih]; split_ifs <;> omega

private theorem sc_sphere_counts_step (w : List ScSphereSym) :
    scCountSym .s0 (scSphereD0L w) = 0 ∧
    scCountSym .s1 (scSphereD0L w) =
      24 * scCountSym .s0 w + 15 * scCountSym .s1 w + 11 * scCountSym .s2 w + 9 * scCountSym .s3 w ∧
    scCountSym .s2 (scSphereD0L w) =
      4 * scCountSym .s1 w + 4 * scCountSym .s2 w + 3 * scCountSym .s3 w ∧
    scCountSym .s3 (scSphereD0L w) =
      1 * scCountSym .s2 w + 2 * scCountSym .s3 w := by
  induction w with
  | nil => simp [scSphereD0L, cgFlatMap, scCountSym]
  | cons a as ih =>
    unfold scSphereD0L at ih ⊢
    cases a <;> (
      simp only [cgFlatMap, scSphereImg, sc_countSym_append, sc_countSym_replicate]
      simp [scCountSym] at ih ⊢
      omega)

private theorem sc_sphere_len_eq_counts (w : List ScSphereSym) :
    w.length = scCountSym .s0 w + scCountSym .s1 w + scCountSym .s2 w + scCountSym .s3 w := by
  induction w with
  | nil => rfl
  | cons a as ih => cases a <;> simp [scCountSym, ih] <;> omega

private theorem sc_horo_counts_step (w : List ScHoroSym) :
    scCountSym .P (scHoroD0L w) = scCountSym .P w ∧
    scCountSym .Q (scHoroD0L w) = scCountSym .Q w ∧
    scCountSym .Ep (scHoroD0L w) = 4 * scCountSym .P w + scCountSym .Ep w ∧
    scCountSym .Eq (scHoroD0L w) = scCountSym .Q w + scCountSym .Eq w ∧
    scCountSym .F (scHoroD0L w) = scCountSym .Ep w + scCountSym .F w := by
  induction w with
  | nil => simp [scHoroD0L, cgFlatMap, scCountSym]
  | cons a as ih =>
    unfold scHoroD0L at ih ⊢
    cases a <;> simp [cgFlatMap, scHoroImg, scCountSym] at ih ⊢ <;> omega

private theorem sc_horo_len_eq_counts (w : List ScHoroSym) :
    w.length = scCountSym .P w + scCountSym .Q w + scCountSym .Ep w + scCountSym .Eq w + scCountSym .F w := by
  induction w with
  | nil => rfl
  | cons a as ih => cases a <;> simp [scCountSym, ih] <;> omega

private def sc_phi217InDegBySize (j s : Nat) : Nat :=
  ((sc_phi217InList j).filter (fun i => (sc_phi217CliqueNat i).length == s)).length

private theorem sc_phi217_backward_lump_fast :
    (sc_allPow2 (fun j =>
      if j < 217 then
        let sz := (sc_phi217CliqueNat j).length
        let n0 := sc_phi217InDegBySize j 0
        let n1 := sc_phi217InDegBySize j 1
        let n2 := sc_phi217InDegBySize j 2
        let n3 := sc_phi217InDegBySize j 3
        match sz with
        | 0 => decide (j = 0) && decide (n0 = 0) && decide (n1 = 0) && decide (n2 = 0) && decide (n3 = 0)
        | 1 => decide (n0 = 1) && decide (n1 = 15) && decide (n2 = 44) && decide (n3 = 36)
        | 2 => decide (n0 = 0) && decide (n1 = 1) && decide (n2 = 4) && decide (n3 = 3)
        | 3 => decide (n0 = 0) && decide (n1 = 0) && decide (n2 = 1) && decide (n3 = 2)
        | _ => false
      else true) 8 0 = true) ∧
    (scSumPow2 (fun j => if j < 217 && (sc_phi217CliqueNat j).length == 0 then 1 else 0) 8 0 = 1) ∧
    (scSumPow2 (fun j => if j < 217 && (sc_phi217CliqueNat j).length == 1 then 1 else 0) 8 0 = 24) ∧
    (scSumPow2 (fun j => if j < 217 && (sc_phi217CliqueNat j).length == 2 then 1 else 0) 8 0 = 96) ∧
    (scSumPow2 (fun j => if j < 217 && (sc_phi217CliqueNat j).length == 3 then 1 else 0) 8 0 = 96) := by
  decide

private theorem sc_phi217_inList_valid : scPhi217InListValid = true := by
  decide

set_option maxHeartbeats 800000 in
private theorem sc_phi217_initial_5 : scPhi217Check = true := by
  decide

private theorem sc_strictAsc_nodup (l : List Nat) (h : sc_strictAscNat l = true) : l.Nodup := by
  have hGt : ∀ (a : Nat) (xs : List Nat), sc_strictAscNat (a :: xs) = true → ∀ y ∈ xs, a < y := by
    intro a xs; induction xs generalizing a with
    | nil => intro _ y hy; cases hy
    | cons b bs ih =>
      intro hs y hy
      simp only [sc_strictAscNat, Bool.and_eq_true] at hs
      have hab : a < b := of_decide_eq_true hs.1
      cases List.mem_cons.mp hy with
      | inl hEq => rw [hEq]; exact hab
      | inr hIn => exact Nat.lt_trans hab (ih b hs.2 y hIn)
  induction l with
  | nil => exact List.nodup_nil
  | cons a as ih =>
    rw [List.nodup_cons]
    refine ⟨fun hm => Nat.lt_irrefl a (hGt a as h a hm), ?_⟩
    cases as with
    | nil => exact List.nodup_nil
    | cons b bs =>
      simp only [sc_strictAscNat, Bool.and_eq_true] at h
      exact ih h.2

private theorem sc_nodupNat_nodup (l : List Nat) (h : sc_nodupNat l = true) : l.Nodup := by
  induction l with
  | nil => exact List.nodup_nil
  | cons a as ih =>
    simp only [sc_nodupNat, Bool.and_eq_true] at h
    rw [List.nodup_cons]
    refine ⟨fun hm => by have := (sc_sseMemNat_iff a as).mpr hm; simp [this] at h, ih h.2⟩

private theorem sc_countSym_filterMap_fin217 (l : List Nat) (hLt : ∀ x ∈ l, x < 217) (hNd : l.Nodup) (j : Fin 217) :
    scCountSym j (l.filterMap (fun x => if h : x < 217 then some ⟨x, h⟩ else none)) =
      if j.val ∈ l then 1 else 0 := by
  induction l with
  | nil => simp [scCountSym]
  | cons a as ih =>
    rw [List.nodup_cons] at hNd
    have ha : a < 217 := hLt a List.mem_cons_self
    have has : ∀ x ∈ as, x < 217 := fun x hx => hLt x (List.mem_cons_of_mem a hx)
    simp only [List.filterMap_cons, dite_eq_left ha, scCountSym, ih has hNd.2]
    by_cases hEq : (⟨a, ha⟩ : Fin 217) = j
    · have haEq : a = j.val := congrArg Fin.val hEq
      have hjNot : j.val ∉ as := haEq ▸ hNd.1
      simp [haEq, hjNot]
    · have haNe : j.val ≠ a := fun h => hEq (Fin.ext h.symm)
      simp [hEq, haNe]

private theorem sc_sum_map_ind_nodup (l : List Nat) (hNd : l.Nodup) (a : Nat) :
    (l.map (fun i => if i = a then (1 : Nat) else 0)).sum = if a ∈ l then 1 else 0 := by
  induction l with
  | nil => simp
  | cons x xs ih =>
    rw [List.nodup_cons] at hNd
    simp only [List.map_cons, List.sum_cons, ih hNd.2]
    by_cases h : x = a
    · subst h; simp [hNd.1]
    · have hne : a ≠ x := fun e => h e.symm
      simp [h, hne]

private theorem sc_phi217_counts_step (w : List (Fin 217)) (j : Fin 217) :
    scCountSym j (scPhi217D0L w) =
      ((sc_phi217InList j.val).map (fun i => if h : i < 217 then scCountSym ⟨i, h⟩ w else 0)).sum := by
  have hInValid : scPhi217InListValid = true := sc_phi217_inList_valid
  unfold scPhi217InListValid at hInValid; simp only [Bool.and_eq_true] at hInValid
  have hJ := sc_allPow2_sound _ 8 0 hInValid.1.1 j.val (Nat.zero_le _) (by have := j.isLt; omega)
  rw [ite_eq_left j.isLt, Bool.and_eq_true] at hJ
  have hInNd : (sc_phi217InList j.val).Nodup := sc_strictAsc_nodup _ hJ.1
  have hInLt : ∀ i ∈ sc_phi217InList j.val, i < 217 := fun i hi =>
    of_decide_eq_true (((Bool.and_eq_true _ _).mp (List.all_eq_true.mp hJ.2 i hi)).1)
  have hImgEq : ∀ a : Fin 217,
      scCountSym j (scPhi217Img a) =
        ((sc_phi217InList j.val).map (fun i => if h : i < 217 then (if a = ⟨i, h⟩ then 1 else 0) else 0)).sum := by
    intro a
    have hA := sc_allPow2_sound _ 8 0 hInValid.1.2 a.val (Nat.zero_le _) (by have := a.isLt; omega)
    rw [ite_eq_left a.isLt, Bool.and_eq_true] at hA
    have hOutNd : (sc_phi217EdgesNat a.val).Nodup := sc_nodupNat_nodup _ hA.1
    have hOutLt : ∀ x ∈ sc_phi217EdgesNat a.val, x < 217 := fun x hx =>
      of_decide_eq_true (((Bool.and_eq_true _ _).mp (List.all_eq_true.mp hA.2 x hx)).1)
    unfold scPhi217Img
    rw [sc_countSym_filterMap_fin217 _ hOutLt hOutNd j]
    have hMapCon : (sc_phi217InList j.val).map (fun i => if h : i < 217 then (if a = ⟨i, h⟩ then 1 else 0) else 0) =
        (sc_phi217InList j.val).map (fun i => if i = a.val then 1 else 0) := by
      refine List.map_congr_left fun i hi => ?_
      have hiLt := hInLt i hi
      rw [dite_eq_left hiLt]
      by_cases he : i = a.val
      · subst he; simp
      · have hne : a ≠ ⟨i, hiLt⟩ := fun e => he (congrArg Fin.val e).symm
        simp [he, hne]
    rw [hMapCon, sc_sum_map_ind_nodup _ hInNd a.val]
    have hIff : j.val ∈ sc_phi217EdgesNat a.val ↔ a.val ∈ sc_phi217InList j.val := by
      constructor
      · intro hMem
        have hP := List.all_eq_true.mp hA.2 j.val hMem
        simp only [Bool.and_eq_true] at hP
        exact (sc_sseMemNat_iff _ _).mp hP.2
      · intro hMem
        have hP := List.all_eq_true.mp hJ.2 a.val hMem
        simp only [Bool.and_eq_true] at hP
        have hLen1 : ((sc_phi217EdgesNat a.val).filter (fun x => x == j.val)).length = 1 := of_decide_eq_true hP.2
        have hNeNil : (sc_phi217EdgesNat a.val).filter (fun x => x == j.val) ≠ [] := by
          intro hNil; rw [hNil] at hLen1; simp at hLen1
        obtain ⟨x, hx⟩ := List.exists_mem_of_ne_nil _ hNeNil
        have hF := List.mem_filter.mp hx
        have hxEq : x = j.val := beq_iff_eq.mp hF.2
        exact hxEq ▸ hF.1
    by_cases hM : j.val ∈ sc_phi217EdgesNat a.val
    · rw [ite_eq_left hM, ite_eq_left (hIff.mp hM)]
    · rw [ite_eq_right hM, ite_eq_right (fun h => hM (hIff.mpr h))]
  induction w with
  | nil =>
    simp only [scPhi217D0L, cgFlatMap, scCountSym]
    have hZ : ∀ l : List Nat, (l.map (fun i => if _ : i < 217 then (0 : Nat) else 0)).sum = 0 := by
      intro l; induction l with | nil => rfl | cons _ _ _ => simp
    exact (hZ _).symm
  | cons a as ih =>
    unfold scPhi217D0L at ih ⊢
    simp only [cgFlatMap, sc_countSym_append, ih, hImgEq a]
    have hAdd : ∀ (l : List Nat) (f g : Nat → Nat),
        (l.map (fun i => f i + g i)).sum = (l.map f).sum + (l.map g).sum := by
      intro l f g; induction l with | nil => simp | cons _ _ ihL => simp [ihL]; omega
    rw [← hAdd]
    congr 1
    refine List.map_congr_left fun i hi => ?_
    have hiLt := hInLt i hi
    simp only [dite_eq_left hiLt, scCountSym]

private theorem sc_sumPow2_eq_fin217_sum (f : Nat → Nat) :
    scSumPow2 (fun i => if i < 217 then f i else 0) 8 0 = ∑ i : Fin 217, f i.val := by
  have hPow : ∀ (d lo : Nat) (g : Nat → Nat),
      scSumPow2 g d lo = (List.range (2 ^ d)).foldl (fun acc k => acc + g (lo + k)) 0 := by
    intro d; induction d with
    | zero => intro lo g; simp [scSumPow2]
    | succ d ih =>
      intro lo g
      simp only [scSumPow2, ih lo g, ih (lo + 2 ^ d) g]
      have hPow2 : 2 ^ (d + 1) = 2 ^ d + 2 ^ d := by rw [Nat.pow_succ]; omega
      rw [hPow2, List.range_add, List.foldl_append, List.foldl_map]
      have hFoldAdd : ∀ (l : List Nat) (h : Nat → Nat) (init : Nat),
          l.foldl (fun acc k => acc + h k) init = init + l.foldl (fun acc k => acc + h k) 0 := by
        intro l h; induction l with
        | nil => intro init; simp
        | cons x xs ihL => intro init; simp only [List.foldl]; rw [ihL (init + h x), ihL (0 + h x)]; omega
      rw [hFoldAdd (List.range (2 ^ d)) (fun k => g (lo + (2 ^ d + k))) _]
      congr 1
      simp only [Nat.add_assoc]
  rw [hPow 8 0, show (2 ^ 8 : Nat) = 217 + 39 by decide, List.range_add, List.foldl_append]
  have hZeroTail : ∀ (l : List Nat) (init : Nat),
      (l.map (fun k => 217 + k)).foldl (fun acc k => acc + if 0 + k < 217 then f (0 + k) else 0) init = init := by
    intro l; induction l with
    | nil => intro _; rfl
    | cons x xs ihL =>
      intro init; simp only [List.map_cons, List.foldl]
      have hGe : ¬ (0 + (217 + x) < 217) := by omega
      rw [ite_eq_right hGe, Nat.add_zero]; exact ihL init
  rw [hZeroTail]
  have hFoldSum : ∀ (n : Nat) (g : Nat → Nat),
      (List.range n).foldl (fun acc k => acc + g k) 0 = ∑ i : Fin n, g i.val := by
    intro n g; induction n with
    | zero => simp
    | succ m ih =>
      rw [List.range_succ, List.foldl_append, ih, Fin.sum_univ_castSucc]
      simp
  rw [hFoldSum 217 (fun k => if 0 + k < 217 then f (0 + k) else 0)]
  refine Finset.sum_congr rfl fun i _ => ?_
  simp [i.isLt]

private theorem sc_len_eq_sum_countSym_fin217 (w : List (Fin 217)) :
    w.length = ∑ j : Fin 217, scCountSym j w := by
  induction w with
  | nil => simp [scCountSym]
  | cons a as ih =>
    simp only [List.length_cons, scCountSym, Finset.sum_add_distrib, ← ih]
    have h1 : (∑ j : Fin 217, if a = j then (1 : Nat) else 0) = 1 := by
      rw [Finset.sum_eq_single a]
      · simp
      · intro j _ hne; have : ¬ (a = j) := fun h => hne h.symm; simp [this]
      · intro h; exact absurd (Finset.mem_univ _) h
    omega

private theorem sc_phi217_all_r_lumping (r : Nat) :
    (∀ j : Fin 217,
      let c := scCountSym j (iter scPhi217D0L r [⟨0, by decide⟩])
      (scPhi217CliqueSize j = 0 → c = ssStratumCount ⟨0, by decide⟩ r) ∧
      (scPhi217CliqueSize j = 1 → 24 * c = ssStratumCount ⟨1, by decide⟩ r) ∧
      (scPhi217CliqueSize j = 2 → 96 * c = ssStratumCount ⟨2, by decide⟩ r) ∧
      (scPhi217CliqueSize j = 3 → 96 * c = ssStratumCount ⟨3, by decide⟩ r)) ∧
    (iter scPhi217D0L r [⟨0, by decide⟩]).length = ballShell r := by
  have hInValid : scPhi217InListValid = true := sc_phi217_inList_valid
  unfold scPhi217InListValid at hInValid; simp only [Bool.and_eq_true] at hInValid
  have hSizeProps : ∀ j : Fin 217,
      let sz := scPhi217CliqueSize j
      (sz < 4) ∧
      (sz = 0 → j.val = 0 ∧ sc_phi217InDegBySize j.val 0 = 0 ∧ sc_phi217InDegBySize j.val 1 = 0 ∧
        sc_phi217InDegBySize j.val 2 = 0 ∧ sc_phi217InDegBySize j.val 3 = 0) ∧
      (sz = 1 → sc_phi217InDegBySize j.val 0 = 1 ∧ sc_phi217InDegBySize j.val 1 = 15 ∧
        sc_phi217InDegBySize j.val 2 = 44 ∧ sc_phi217InDegBySize j.val 3 = 36) ∧
      (sz = 2 → sc_phi217InDegBySize j.val 0 = 0 ∧ sc_phi217InDegBySize j.val 1 = 1 ∧
        sc_phi217InDegBySize j.val 2 = 4 ∧ sc_phi217InDegBySize j.val 3 = 3) ∧
      (sz = 3 → sc_phi217InDegBySize j.val 0 = 0 ∧ sc_phi217InDegBySize j.val 1 = 0 ∧
        sc_phi217InDegBySize j.val 2 = 1 ∧ sc_phi217InDegBySize j.val 3 = 2) := by
    intro j
    have h := sc_allPow2_sound _ 8 0 sc_phi217_backward_lump_fast.1 j.val (Nat.zero_le _) (by have := j.isLt; omega)
    rw [ite_eq_left j.isLt] at h
    unfold scPhi217CliqueSize
    cases hSz : (sc_phi217CliqueNat j.val).length with
    | zero =>
      rw [hSz] at h; dsimp only at h; simp only [Bool.and_eq_true] at h
      exact ⟨by omega, fun _ => ⟨of_decide_eq_true h.1.1.1.1, of_decide_eq_true h.1.1.1.2, of_decide_eq_true h.1.1.2, of_decide_eq_true h.1.2, of_decide_eq_true h.2⟩,
             fun h1 => by omega, fun h2 => by omega, fun h3 => by omega⟩
    | succ k =>
      cases k with
      | zero =>
        rw [hSz] at h; dsimp only at h; simp only [Bool.and_eq_true] at h
        exact ⟨by omega, fun h0 => by omega,
               fun _ => ⟨of_decide_eq_true h.1.1.1, of_decide_eq_true h.1.1.2, of_decide_eq_true h.1.2, of_decide_eq_true h.2⟩,
               fun h2 => by omega, fun h3 => by omega⟩
      | succ k2 =>
        cases k2 with
        | zero =>
          rw [hSz] at h; dsimp only at h; simp only [Bool.and_eq_true] at h
          exact ⟨by omega, fun h0 => by omega, fun h1 => by omega,
                 fun _ => ⟨of_decide_eq_true h.1.1.1, of_decide_eq_true h.1.1.2, of_decide_eq_true h.1.2, of_decide_eq_true h.2⟩,
                 fun h3 => by omega⟩
        | succ k3 =>
          cases k3 with
          | zero =>
            rw [hSz] at h; dsimp only at h; simp only [Bool.and_eq_true] at h
            exact ⟨by omega, fun h0 => by omega, fun h1 => by omega, fun h2 => by omega,
                   fun _ => ⟨of_decide_eq_true h.1.1.1, of_decide_eq_true h.1.1.2, of_decide_eq_true h.1.2, of_decide_eq_true h.2⟩⟩
          | succ _ => rw [hSz] at h; simp at h
  have hStrat : ∀ n : Nat, ∀ j : Fin 217,
      let c := scCountSym j (iter scPhi217D0L n [⟨0, by decide⟩])
      (scPhi217CliqueSize j = 0 → c = ssStratumCount ⟨0, by decide⟩ n) ∧
      (scPhi217CliqueSize j = 1 → 24 * c = ssStratumCount ⟨1, by decide⟩ n) ∧
      (scPhi217CliqueSize j = 2 → 96 * c = ssStratumCount ⟨2, by decide⟩ n) ∧
      (scPhi217CliqueSize j = 3 → 96 * c = ssStratumCount ⟨3, by decide⟩ n) := by
    intro n; induction n with
    | zero =>
      intro j; dsimp only [iter, scCountSym]
      have h0 : scPhi217CliqueSize ⟨0, by decide⟩ = 0 := by decide
      refine ⟨fun hSz => ?_, fun hSz => ?_, fun hSz => ?_, fun hSz => ?_⟩
      · have hj0 : j.val = 0 := ((hSizeProps j).2.1 hSz).1
        have hEq : (⟨0, by decide⟩ : Fin 217) = j := Fin.ext hj0.symm
        rw [ite_eq_left hEq]; rfl
      · have hNe : (⟨0, by decide⟩ : Fin 217) ≠ j := fun h => by rw [← h] at hSz; omega
        rw [ite_eq_right hNe]; rfl
      · have hNe : (⟨0, by decide⟩ : Fin 217) ≠ j := fun h => by rw [← h] at hSz; omega
        rw [ite_eq_right hNe]; rfl
      · have hNe : (⟨0, by decide⟩ : Fin 217) ≠ j := fun h => by rw [← h] at hSz; omega
        rw [ite_eq_right hNe]; rfl
    | succ k ih =>
      intro j
      let w := iter scPhi217D0L k [⟨0, by decide⟩]
      let N0 := ssStratumCount ⟨0, by decide⟩ k
      let N1 := ssStratumCount ⟨1, by decide⟩ k
      let N2 := ssStratumCount ⟨2, by decide⟩ k
      let N3 := ssStratumCount ⟨3, by decide⟩ k
      have hJValid := sc_allPow2_sound _ 8 0 hInValid.1.1 j.val (Nat.zero_le _) (by have := j.isLt; omega)
      rw [ite_eq_left j.isLt, Bool.and_eq_true] at hJValid
      have hInLt : ∀ i ∈ sc_phi217InList j.val, i < 217 := fun i hi =>
        of_decide_eq_true (((Bool.and_eq_true _ _).mp (List.all_eq_true.mp hJValid.2 i hi)).1)
      have hScaled : ∀ l : List Nat, (∀ i ∈ l, i < 217) →
          96 * (l.map (fun i => if h : i < 217 then scCountSym ⟨i, h⟩ w else 0)).sum =
            (l.filter (fun i => (sc_phi217CliqueNat i).length == 0)).length * (96 * N0) +
            (l.filter (fun i => (sc_phi217CliqueNat i).length == 1)).length * (4 * N1) +
            (l.filter (fun i => (sc_phi217CliqueNat i).length == 2)).length * N2 +
            (l.filter (fun i => (sc_phi217CliqueNat i).length == 3)).length * N3 := by
        intro l; induction l with
        | nil => intro _; simp
        | cons i is ihL =>
          intro hL
          have hi : i < 217 := hL i List.mem_cons_self
          have his : ∀ x ∈ is, x < 217 := fun x hx => hL x (List.mem_cons_of_mem i hx)
          simp only [List.map_cons, List.sum_cons, dite_eq_left hi, Nat.mul_add, ihL his]
          have hI := ih ⟨i, hi⟩
          have hSzLt := (hSizeProps ⟨i, hi⟩).1
          unfold scPhi217CliqueSize at hI hSzLt
          cases hS : (sc_phi217CliqueNat i).length with
          | zero =>
            have h0 : scCountSym ⟨i, hi⟩ w = N0 := hI.1 hS
            simp [List.filter, hS, Nat.add_mul]; omega
          | succ s1 =>
            cases s1 with
            | zero =>
              have h1 : 24 * scCountSym ⟨i, hi⟩ w = N1 := hI.2.1 hS
              simp [List.filter, hS, Nat.add_mul]; omega
            | succ s2 =>
              cases s2 with
              | zero =>
                have h2 : 96 * scCountSym ⟨i, hi⟩ w = N2 := hI.2.2.1 hS
                simp [List.filter, hS, Nat.add_mul]; omega
              | succ s3 =>
                cases s3 with
                | zero =>
                  have h3 : 96 * scCountSym ⟨i, hi⟩ w = N3 := hI.2.2.2 hS
                  simp [List.filter, hS, Nat.add_mul]; omega
                | succ _ => rw [hS] at hSzLt; omega
      have hStep96 : 96 * scCountSym j (scPhi217D0L w) =
          sc_phi217InDegBySize j.val 0 * (96 * N0) +
          sc_phi217InDegBySize j.val 1 * (4 * N1) +
          sc_phi217InDegBySize j.val 2 * N2 +
          sc_phi217InDegBySize j.val 3 * N3 := by
        rw [sc_phi217_counts_step w j]
        exact hScaled (sc_phi217InList j.val) hInLt
      have hDB := thm_ss_foata_detailed_balance.2.1 k
      have hZ0 : ssStratumCount ⟨0, by decide⟩ (k + 1) = 0 := rfl
      dsimp only [iter, w, N0, N1, N2, N3] at hStep96 ⊢
      refine ⟨fun hSz => ?_, fun hSz => ?_, fun hSz => ?_, fun hSz => ?_⟩
      · obtain ⟨_, h0, h1, h2, h3⟩ := (hSizeProps j).2.1 hSz
        rw [h0, h1, h2, h3] at hStep96; omega
      · obtain ⟨h0, h1, h2, h3⟩ := (hSizeProps j).2.2.1 hSz
        rw [h0, h1, h2, h3] at hStep96; omega
      · obtain ⟨h0, h1, h2, h3⟩ := (hSizeProps j).2.2.2.1 hSz
        rw [h0, h1, h2, h3] at hStep96; omega
      · obtain ⟨h0, h1, h2, h3⟩ := (hSizeProps j).2.2.2.2 hSz
        rw [h0, h1, h2, h3] at hStep96; omega
  refine ⟨hStrat r, ?_⟩
  let w := iter scPhi217D0L r [⟨0, by decide⟩]
  let N0 := ssStratumCount ⟨0, by decide⟩ r
  let N1 := ssStratumCount ⟨1, by decide⟩ r
  let N2 := ssStratumCount ⟨2, by decide⟩ r
  let N3 := ssStratumCount ⟨3, by decide⟩ r
  have hCountSum : ∀ s : Nat,
      (∑ j : Fin 217, if (sc_phi217CliqueNat j.val).length == s then (1 : Nat) else 0) =
      scSumPow2 (fun j => if j < 217 && (sc_phi217CliqueNat j).length == s then 1 else 0) 8 0 := by
    intro s
    rw [← sc_sumPow2_eq_fin217_sum (fun j => if (sc_phi217CliqueNat j).length == s then 1 else 0)]
    congr 1; funext j; by_cases hj : j < 217 <;> simp [hj]
  have hC0 : (∑ j : Fin 217, if (sc_phi217CliqueNat j.val).length == 0 then (1 : Nat) else 0) = 1 := by
    rw [hCountSum 0]; exact sc_phi217_backward_lump_fast.2.1
  have hC1 : (∑ j : Fin 217, if (sc_phi217CliqueNat j.val).length == 1 then (1 : Nat) else 0) = 24 := by
    rw [hCountSum 1]; exact sc_phi217_backward_lump_fast.2.2.1
  have hC2 : (∑ j : Fin 217, if (sc_phi217CliqueNat j.val).length == 2 then (1 : Nat) else 0) = 96 := by
    rw [hCountSum 2]; exact sc_phi217_backward_lump_fast.2.2.2.1
  have hC3 : (∑ j : Fin 217, if (sc_phi217CliqueNat j.val).length == 3 then (1 : Nat) else 0) = 96 := by
    rw [hCountSum 3]; exact sc_phi217_backward_lump_fast.2.2.2.2
  have h96 : 96 * w.length = 96 * (N0 + N1 + N2 + N3) := by
    rw [sc_len_eq_sum_countSym_fin217 w, Finset.mul_sum]
    have hPt : ∀ j : Fin 217, 96 * scCountSym j w =
        (if (sc_phi217CliqueNat j.val).length == 0 then 1 else 0) * (96 * N0) +
        (if (sc_phi217CliqueNat j.val).length == 1 then 1 else 0) * (4 * N1) +
        (if (sc_phi217CliqueNat j.val).length == 2 then 1 else 0) * N2 +
        (if (sc_phi217CliqueNat j.val).length == 3 then 1 else 0) * N3 := by
      intro j
      have hJ := hStrat r j
      have hSzLt := (hSizeProps j).1
      unfold scPhi217CliqueSize at hJ hSzLt
      cases hS : (sc_phi217CliqueNat j.val).length with
      | zero => have h0 : scCountSym j w = N0 := hJ.1 hS; simp; omega
      | succ s1 =>
        cases s1 with
        | zero => have h1 : 24 * scCountSym j w = N1 := hJ.2.1 hS; simp; omega
        | succ s2 =>
          cases s2 with
          | zero => have h2 : 96 * scCountSym j w = N2 := hJ.2.2.1 hS; simp; omega
          | succ s3 =>
            cases s3 with
            | zero => have h3 : 96 * scCountSym j w = N3 := hJ.2.2.2 hS; simp; omega
            | succ _ => rw [hS] at hSzLt; omega
    simp_rw [hPt, Finset.sum_add_distrib, ← Finset.sum_mul, hC0, hC1, hC2, hC3]
    omega
  have hSumBall := thm_ss_foata_detailed_balance.2.2 r
  dsimp only [w, N0, N1, N2, N3] at h96
  omega

/-- Headline Theorem 9 (Constructive D0L Encodings & Spanning-Tree Cell-Addressing Bijections — All `r : ℕ`):
    extending Margenstern's 2-iterated pushdown hierarchy (`arXiv:0907.4957`, via the external Maslov/Aho
    equivalence `D0L ⊂ Indexed = 2-PDA`) directly to 4D paracompact `{3,4,3,4}`:
    1. **All-`r` 4-Symbol Exact Parikh/Length-Matching Spherical D0L Encoding (`scSphereD0L`):** for EVERY
       `r : ℕ`, the Parikh vector of `iter scSphereD0L r [.s0]` equals `(N(r,0), N(r,1), N(r,2), N(r,3))`
       and its word length equals `ballShell r = |∂B_r|` (exact Parikh/length encoding, not a geometric boundary traversal);
    2. **All-`r` 217-Clique Preferred-Son Spanning-Tree Cell-Addressing D0L Bijection (`scPhi217D0L` / `Φ_217`):**
       verified directly against `scPhi217Next` on `sseClique216` (`scPhi217Check = true`), AND via exact
       backward 217-to-4 stratum lumping proved for **ALL `r : ℕ`** to satisfy exact stratum counts and
       `(iter scPhi217D0L r [0]).length = ballShell r` (preferred-son spanning-tree cell-addressing bijection,
       not a geometric boundary traversal);
    3. **All-`r` 5-Symbol Exact Parikh/Length-Matching 3D Horosphere D0L Encoding (`scHoroD0L`):** for EVERY
       `r : ℕ`, iterating `scHoroD0L` `r` times from `[.P, .P, .Q, .Q, .Q, .Q]` produces exact length
       `scHoroShell r = 4 (r + 1)^2 + 2 = |S_{r+1}(D_∞^3)|` (alongside `|S_0(D_∞^3)| = 1`). -/
theorem thm_sc_d0l_contour_systems :
    (∀ r : Nat,
      let w := iter scSphereD0L r [.s0]
      scCountSym .s0 w = ssStratumCount ⟨0, by decide⟩ r ∧
      scCountSym .s1 w = ssStratumCount ⟨1, by decide⟩ r ∧
      scCountSym .s2 w = ssStratumCount ⟨2, by decide⟩ r ∧
      scCountSym .s3 w = ssStratumCount ⟨3, by decide⟩ r ∧
      w.length = ballShell r) ∧
    (scPhi217Check = true) ∧
    (∀ r : Nat,
      (∀ j : Fin 217,
        let c := scCountSym j (iter scPhi217D0L r [⟨0, by decide⟩])
        (scPhi217CliqueSize j = 0 → c = ssStratumCount ⟨0, by decide⟩ r) ∧
        (scPhi217CliqueSize j = 1 → 24 * c = ssStratumCount ⟨1, by decide⟩ r) ∧
        (scPhi217CliqueSize j = 2 → 96 * c = ssStratumCount ⟨2, by decide⟩ r) ∧
        (scPhi217CliqueSize j = 3 → 96 * c = ssStratumCount ⟨3, by decide⟩ r)) ∧
      (iter scPhi217D0L r [⟨0, by decide⟩]).length = ballShell r) ∧
    (∀ r : Nat,
      let w := iter scHoroD0L r [.P, .P, .Q, .Q, .Q, .Q]
      scCountSym .P w = 2 ∧ scCountSym .Q w = 4 ∧
      scCountSym .Ep w = 8 * r ∧ scCountSym .Eq w = 4 * r ∧
      scCountSym .F w = 4 * r * (r - 1) ∧
      w.length = scHoroShell r) := by
  refine ⟨?_, sc_phi217_initial_5, sc_phi217_all_r_lumping, ?_⟩
  · intro r
    induction r with
    | zero => decide
    | succ k ih =>
      obtain ⟨h0, h1, h2, h3, _⟩ := ih
      have hSt := sc_sphere_counts_step (iter scSphereD0L k [.s0])
      have hDB := thm_ss_foata_detailed_balance.2.1 k
      have hSum := thm_ss_foata_detailed_balance.2.2 (k + 1)
      have hZ0 : ssStratumCount ⟨0, by decide⟩ (k + 1) = 0 := rfl
      dsimp only [iter]
      have hC0 : scCountSym .s0 (scSphereD0L (iter scSphereD0L k [.s0])) = ssStratumCount ⟨0, by decide⟩ (k + 1) := by
        rw [hSt.1, hZ0]
      have hC1 : scCountSym .s1 (scSphereD0L (iter scSphereD0L k [.s0])) = ssStratumCount ⟨1, by decide⟩ (k + 1) := by
        rw [hSt.2.1, h0, h1, h2, h3]; omega
      have hC2 : scCountSym .s2 (scSphereD0L (iter scSphereD0L k [.s0])) = ssStratumCount ⟨2, by decide⟩ (k + 1) := by
        rw [hSt.2.2.1, h1, h2, h3]; omega
      have hC3 : scCountSym .s3 (scSphereD0L (iter scSphereD0L k [.s0])) = ssStratumCount ⟨3, by decide⟩ (k + 1) := by
        rw [hSt.2.2.2, h2, h3]; omega
      refine ⟨hC0, hC1, hC2, hC3, ?_⟩
      rw [sc_sphere_len_eq_counts, hC0, hC1, hC2, hC3, hSum]
  · intro r
    induction r with
    | zero => decide
    | succ k ih =>
      obtain ⟨hP, hQ, hEp, hEq, hF, _⟩ := ih
      have hSt := sc_horo_counts_step (iter scHoroD0L k [.P, .P, .Q, .Q, .Q, .Q])
      dsimp only [iter]
      have hP' : scCountSym .P (scHoroD0L (iter scHoroD0L k [.P, .P, .Q, .Q, .Q, .Q])) = 2 := by rw [hSt.1, hP]
      have hQ' : scCountSym .Q (scHoroD0L (iter scHoroD0L k [.P, .P, .Q, .Q, .Q, .Q])) = 4 := by rw [hSt.2.1, hQ]
      have hEp' : scCountSym .Ep (scHoroD0L (iter scHoroD0L k [.P, .P, .Q, .Q, .Q, .Q])) = 8 * (k + 1) := by
        rw [hSt.2.2.1, hP, hEp]; omega
      have hEq' : scCountSym .Eq (scHoroD0L (iter scHoroD0L k [.P, .P, .Q, .Q, .Q, .Q])) = 4 * (k + 1) := by
        rw [hSt.2.2.2.1, hQ, hEq]; omega
      have hF' : scCountSym .F (scHoroD0L (iter scHoroD0L k [.P, .P, .Q, .Q, .Q, .Q])) = 4 * (k + 1) * k := by
        rw [hSt.2.2.2.2, hEp, hF]
        cases k with
        | zero => simp
        | succ m =>
          have hSub : m + 1 - 1 = m := by omega
          rw [hSub]; ring
      refine ⟨hP', hQ', hEp', hEq', ?_, ?_⟩
      · simpa using hF'
      · rw [sc_horo_len_eq_counts, hP', hQ', hEp', hEq', hF']
        unfold scHoroShell; ring

end

end Vibe
