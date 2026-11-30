module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.ZMod.Basic
public import Vibe.Algebra
public import Vibe.Rule
public import Vibe.CompositeTrion
public import Vibe.UniversalityObstructions

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 11 Track 11A (Challenges 3 & 5b): Bare-`U` Multi-Body Bound States & Zero-Parameter Spin-1 Obstruction

Lean `4.35.0` + Mathlib `v4.35.0` formalization establishing six self-contained headline theorems
underpinning the Phase 11 Track 11A multi-core pure-Rust engine
(`code/compute/frontiers/bare-u-multibody-spin1-p11-rust/`) and fail-closed TypeScript verifier
(`test/verify/frontier11-bare-u-multibody-spin1.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; zero unproved placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open pollution):**
  1. `Vibe.Frontier11.thm_f11_bu_line_parity_transverse_obstruction`:
     Proves unconditionally that ANY finite-dimensional matrix/unitary operator commuting with all
     per-line `ZMod 2` excitation-parity operators preserves per-line `ℤ₂` parity across EVERY
     iteration `t : ℕ`, forcing strictly zero single-particle transverse transition amplitude and
     probability between distinct antipodal lines `l₁ ≠ l₂` at all times, while moving an antipodal
     pair (`ΔN = ±2`) leaves all `ZMod 2` line parities invariant; bridges directly to the literal
     8-layer `{3,4,3,4}` Fock unitary `Vibe.fockBeat` via `thm_univ_z216_parity_and_role_multiset_all_time`.
  2. `Vibe.Frontier11.thm_f11_bu_mpair_cross_line_scattering_defect`:
     Proves exact `12 × 12` unitarity of `M_pair(e^{i θ})` over `ℝ`, exact trigonometric hop-norm
     identity `|hop(θ)|² = 4 sin²(θ / 2) / 144`, exact probability conservation
     `|keep(θ)|² + 11 |hop(θ)|² = 1`, and for `M_pair(ζ₁₈)` (`θ = π / 9`, `θ / 2 = π / 18`)
     proves strictly positive cross-line leakage `0 < P_cross = 11 |hop|² < 1`, certified bounds
     `8 / 1000 < P_cross < 1 / 100` (`|keep|² = 1 - P_cross < 1`), and direct linkage to the exact
     `ℤ[ζ₉]` unitarity certificates `thm2_mpair_zeta18_unitary_diag` and `Ninth.gapSqZeta18_ne_zero`.
  3. `Vibe.Frontier11.thm_f11_bu_k3_k4_chiral_cluster_norm_bounds`:
     Proves exact `ℓ²` norm preservation for arbitrary finite-dimensional chiral `Φ_odd`-active
     scattering operators `M_chiral = C† ∘ Φ ∘ C ∘ Φ`, exact signed tone-charge `Q` conservation
     under permutations (`k = 3` `Q = +1`, `k = 4` `Q = 0_V`), exact Rayleigh-quotient enclosure
     `|Re ⟨v, U v⟩| ≤ ‖v‖²` for every unitary operator `U`, and exact algebraic separation from the
     single-line `Sym³` trion (`|r|² = 1 / 7 < 1`, `Re(λ₃) = -13 / 14`, bridged directly to
     `Vibe.CompositeTrion.thm_ct_trion_eigenvalue_and_ratio` and `thm_ct_trion_gap_separation`).
  4. `Vibe.Frontier11.thm_f11_bu_feshbach_resonance_width_positivity`:
     Proves exact positivity of the Fermi Golden Rule Feshbach width `Γ = 2 π |V|² ρ > 0` and
     finite lifetime `τ = 1 / Γ > 0` whenever `V ≠ 0` and `ρ > 0`, strict exponential survival
     decay `0 < |a(t)|² = exp(-Γ t) < 1` for all `t > 0`, strict monotonicity and late-time
     depletion below every `ε > 0`, and exact Lorentzian Feshbach line-shape positivity, unique peak
     `2 / (π Γ)` at `E = E₀`, and exact FWHM `= Γ` at `E = E₀ ± Γ / 2`.
  5. `Vibe.Frontier11.thm_f11_bu_dynamical_link_minimal_extension`:
     Constructs the explicit 4-vertex `GF(3)` (`ZMod 3`) dynamical link-register plaquette with
     exact covariant vertex Gauss law `G_v = div E_v - q_v = 0 (mod 3)`: proves exact local
     Gauss-law invariance at all 4 vertices under every covariant edge hop and magnetic plaquette
     shift `W_p`, proves exact `2 × 2` hop-gate unitarity `U_hop(α)† U_hop(α) = I`, and proves
     strictly nonzero physical Gauss-zero single-particle transverse plaquette transport
     (`0 → 1 → 2` with transition probability `sin⁴ α > 0`, concretely `1 / 16` at `α = π / 6`).
  6. `Vibe.Frontier11.thm_f11_bu_tier_c_spin1_and_bound_state_boundary`:
     Formal honest Tier-C boundary proving that NO predicate determined solely by finite-ball `B_r`
     spectra (`r ≤ R_max`) can unconditionally rule out an emergent gapless thermodynamic limit
     (`Δ(r) → 0`) beyond `R_max`, and that every fixed few-body truncation `k_max` lies strictly
     below finite-density occupation `ρ V` for large volume `V`, leaving arbitrary finite-density
     thermodynamic string-net / dipole-condensate phases open without an infinite-volume no-go theorem.

- **Tier B (Multi-Core Pure-Rust Numerical Audits):**
  `bare-u-multibody-spin1-p11-rust` executes exact 4D `{3,4,3,4}` Coxeter patch (`B₂`/`B₃`)
  `k = 2` `M_pair(ζ₁₈)` cross-line survival & Feshbach resonance audits, `k = 3` (`Sym³` vs `Alt³`,
  `Q = +1`) and `k = 4` (`Q = 0_V`, all 4 chiral `Φ_odd` 4-line classes) spectral-pole & trapping
  audits, finite-density transverse current-current response `Π_T(q → 0)` (`W_T(0) = 0`), and the
  minimal `GF(3)` link-register transverse spin-1 control (`ω_T(q) ~ c₁ |q|`).

- **Tier C (Honest Open Frontier):**
  Arbitrary finite-density thermodynamic string-net or dipole-condensate phases of bare `U` on
  infinite `{3,4,3,4}` remain an open frontier beyond finite-ball `B_r` and fixed-`k` spectral tests.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier11

/-! ## Section 0: Self-Contained Real-Complex Pair Algebra & Finite-Sum Helpers -/

/-- Exact complex number represented as a real-imaginary pair `(re, im) ∈ ℝ²`. -/
structure F11C where
  re : ℝ
  im : ℝ

/-- Complex zero `0 + 0 i`. -/
def f11CZero : F11C := ⟨0, 0⟩

/-- Complex unit `1 + 0 i`. -/
def f11COne : F11C := ⟨1, 0⟩

/-- Complex addition. -/
def f11CAdd (a b : F11C) : F11C := ⟨a.re + b.re, a.im + b.im⟩

/-- Complex subtraction. -/
def f11CSub (a b : F11C) : F11C := ⟨a.re - b.re, a.im - b.im⟩

/-- Complex multiplication. -/
def f11CMul (a b : F11C) : F11C :=
  ⟨a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re⟩

/-- Complex conjugation. -/
def f11CConj (a : F11C) : F11C := ⟨a.re, -a.im⟩

/-- Complex squared modulus `|a|² = re² + im²`. -/
def f11CNormSq (a : F11C) : ℝ := a.re ^ 2 + a.im ^ 2

/-- Finite sum over `Fin n` in `F11C`. -/
def f11CSum {n : ℕ} (v : Fin n → F11C) : F11C :=
  ⟨∑ k : Fin n, (v k).re, ∑ k : Fin n, (v k).im⟩

/-- Complex matrix multiplication `(A B)_{i, j} = ∑_k A_{i, k} B_{k, j}`. -/
def f11BuMatMul {n : ℕ} (A B : Fin n → Fin n → F11C) (i j : Fin n) : F11C :=
  f11CSum fun k => f11CMul (A i k) (B k j)

/-- Complex `n × n` identity matrix. -/
def f11BuMatId (n : ℕ) (i j : Fin n) : F11C :=
  if i = j then f11COne else f11CZero

/-- Complex matrix power `A^t` (`A^0 = I`). -/
def f11BuMatPow {n : ℕ} (A : Fin n → Fin n → F11C) : ℕ → Fin n → Fin n → F11C
  | 0 => f11BuMatId n
  | t + 1 => f11BuMatMul A (f11BuMatPow A t)

/-- Complex matrix-vector product `(A v)_i = ∑_j A_{i, j} v_j`. -/
def f11BuMatVec {n : ℕ} (A : Fin n → Fin n → F11C) (v : Fin n → F11C) (i : Fin n) : F11C :=
  f11CSum fun j => f11CMul (A i j) (v j)

/-- Conjugate transpose `(A†)_{i, j} = conj(A_{j, i})`. -/
def f11BuMatDag {n : ℕ} (A : Fin n → Fin n → F11C) (i j : Fin n) : F11C :=
  f11CConj (A j i)

/-- Squared Euclidean `ℓ²` norm `‖v‖² = ∑_i |v_i|²`. -/
def f11BuVecNormSq {n : ℕ} (v : Fin n → F11C) : ℝ :=
  ∑ i : Fin n, f11CNormSq (v i)

/-- Real part of Hermitian inner product `Re ⟨u, v⟩ = ∑_i Re(conj(u_i) v_i)`. -/
def f11BuInnerRe {n : ℕ} (u v : Fin n → F11C) : ℝ :=
  ∑ i : Fin n, (f11CMul (f11CConj (u i)) (v i)).re

/-- Left unitarity `U† U = I` on `Fin n → Fin n → F11C`. -/
def F11BuIsUnitary {n : ℕ} (U : Fin n → Fin n → F11C) : Prop :=
  ∀ j k : Fin n, f11BuMatMul (f11BuMatDag U) U j k = f11BuMatId n j k

private theorem f11c_ext {a b : F11C} (hr : a.re = b.re) (hi : a.im = b.im) : a = b := by
  cases a; cases b; simp_all

private theorem f11c_normSq_nonneg (a : F11C) : 0 ≤ f11CNormSq a := by
  unfold f11CNormSq
  nlinarith [sq_nonneg a.re, sq_nonneg a.im]

private theorem f11c_normSq_mul (a b : F11C) :
    f11CNormSq (f11CMul a b) = f11CNormSq a * f11CNormSq b := by
  unfold f11CNormSq f11CMul
  dsimp only
  ring

private theorem f11c_mul_zero (a : F11C) : f11CMul a f11CZero = f11CZero := by
  apply f11c_ext <;> simp [f11CMul, f11CZero]

private theorem f11c_zero_mul (a : F11C) : f11CMul f11CZero a = f11CZero := by
  apply f11c_ext <;> simp [f11CMul, f11CZero]

private theorem f11c_sum_zero {n : ℕ} (v : Fin n → F11C) (hv : ∀ k : Fin n, v k = f11CZero) :
    f11CSum v = f11CZero := by
  apply f11c_ext
  · unfold f11CSum f11CZero
    dsimp only
    have h0 : ∑ k : Fin n, (v k).re = ∑ _k : Fin n, (0 : ℝ) :=
      Finset.sum_congr rfl fun k _ => by rw [hv k]; rfl
    rw [h0, Finset.sum_const_zero]
  · unfold f11CSum f11CZero
    dsimp only
    have h0 : ∑ k : Fin n, (v k).im = ∑ _k : Fin n, (0 : ℝ) :=
      Finset.sum_congr rfl fun k _ => by rw [hv k]; rfl
    rw [h0, Finset.sum_const_zero]

private theorem f11bu_sum_ite_eq {n : ℕ} (j : Fin n) (a b : ℝ) :
    (∑ i : Fin n, if i = j then a else b) = a + ((n : ℝ) - 1) * b := by
  have hSplit : ∀ i : Fin n, (if i = j then a else b) = b + (if i = j then a - b else 0) := by
    intro i
    by_cases h : i = j
    · simp only [h, ↓reduceIte]; ring
    · simp only [h, ↓reduceIte]; ring
  have hCongr : (∑ i : Fin n, if i = j then a else b) =
      ∑ i : Fin n, (b + (if i = j then a - b else 0)) :=
    Finset.sum_congr rfl fun i _ => hSplit i
  rw [hCongr, Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
    nsmul_eq_mul, Finset.sum_eq_single j]
  · simp only [↓reduceIte]; ring
  · intro i _ hij; simp only [hij, ↓reduceIte]
  · intro hj; exact absurd (Finset.mem_univ j) hj

private theorem f11bu_sum_ite_two {n : ℕ} {j k : Fin n} (hjk : j ≠ k) (a b c : ℝ) :
    (∑ i : Fin n, if i = j then a else if i = k then b else c) =
      a + b + ((n : ℝ) - 2) * c := by
  have hSplit : ∀ i : Fin n,
      (if i = j then a else if i = k then b else c) =
        c + ((if i = j then a - c else 0) + (if i = k then b - c else 0)) := by
    intro i
    by_cases hij : i = j
    · have hik : i ≠ k := fun h => hjk (hij.symm.trans h)
      simp only [hij, hik, ↓reduceIte]; ring
    · by_cases hik : i = k
      · simp only [hij, hik, ↓reduceIte]; ring
      · simp only [hij, hik, ↓reduceIte]; ring
  have hCongr :
      (∑ i : Fin n, if i = j then a else if i = k then b else c) =
        ∑ i : Fin n, (c + ((if i = j then a - c else 0) + (if i = k then b - c else 0))) :=
    Finset.sum_congr rfl fun i _ => hSplit i
  rw [hCongr, Finset.sum_add_distrib, Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ,
    Fintype.card_fin, nsmul_eq_mul]
  have hJ : (∑ i : Fin n, if i = j then a - c else 0) = a - c := by
    rw [Finset.sum_eq_single j]
    · simp only [↓reduceIte]
    · intro i _ hij; simp only [hij, ↓reduceIte]
    · intro hj; exact absurd (Finset.mem_univ j) hj
  have hK : (∑ i : Fin n, if i = k then b - c else 0) = b - c := by
    rw [Finset.sum_eq_single k]
    · simp only [↓reduceIte]
    · intro i _ hik; simp only [hik, ↓reduceIte]
    · intro hk; exact absurd (Finset.mem_univ k) hk
  rw [hJ, hK]
  ring

private theorem f11bu_unitary_preserves_normSq {n : ℕ} (U : Fin n → Fin n → F11C)
    (hU : F11BuIsUnitary U) (v : Fin n → F11C) :
    f11BuVecNormSq (f11BuMatVec U v) = f11BuVecNormSq v := by
  have hTerm : ∀ i : Fin n,
      f11CNormSq (f11BuMatVec U v i) =
        ∑ j : Fin n, ∑ k : Fin n,
          ((f11CMul (f11CConj (U i j)) (U i k)).re * (f11CMul (f11CConj (v j)) (v k)).re -
           (f11CMul (f11CConj (U i j)) (U i k)).im * (f11CMul (f11CConj (v j)) (v k)).im) := by
    intro i
    unfold f11CNormSq f11BuMatVec f11CSum
    dsimp only
    rw [sq, sq, Finset.sum_mul, Finset.sum_mul]
    have hRe :
        ∑ j : Fin n, (f11CMul (U i j) (v j)).re * ∑ k : Fin n, (f11CMul (U i k) (v k)).re =
          ∑ j : Fin n, ∑ k : Fin n, (f11CMul (U i j) (v j)).re * (f11CMul (U i k) (v k)).re :=
      Finset.sum_congr rfl fun j _ => by rw [Finset.mul_sum]
    have hIm :
        ∑ j : Fin n, (f11CMul (U i j) (v j)).im * ∑ k : Fin n, (f11CMul (U i k) (v k)).im =
          ∑ j : Fin n, ∑ k : Fin n, (f11CMul (U i j) (v j)).im * (f11CMul (U i k) (v k)).im :=
      Finset.sum_congr rfl fun j _ => by rw [Finset.mul_sum]
    rw [hRe, hIm, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    unfold f11CMul f11CConj
    dsimp only
    ring
  unfold f11BuVecNormSq
  rw [Finset.sum_congr rfl fun i _ => hTerm i, Finset.sum_comm]
  have hSwap2 :
      (∑ j : Fin n, ∑ i : Fin n, ∑ k : Fin n,
          ((f11CMul (f11CConj (U i j)) (U i k)).re * (f11CMul (f11CConj (v j)) (v k)).re -
           (f11CMul (f11CConj (U i j)) (U i k)).im * (f11CMul (f11CConj (v j)) (v k)).im)) =
        ∑ j : Fin n, ∑ k : Fin n, ∑ i : Fin n,
          ((f11CMul (f11CConj (U i j)) (U i k)).re * (f11CMul (f11CConj (v j)) (v k)).re -
           (f11CMul (f11CConj (U i j)) (U i k)).im * (f11CMul (f11CConj (v j)) (v k)).im) :=
    Finset.sum_congr rfl fun _ _ => Finset.sum_comm
  rw [hSwap2]
  refine Finset.sum_congr rfl fun j _ => ?_
  have hInner : ∀ k : Fin n,
      (∑ i : Fin n,
          ((f11CMul (f11CConj (U i j)) (U i k)).re * (f11CMul (f11CConj (v j)) (v k)).re -
           (f11CMul (f11CConj (U i j)) (U i k)).im * (f11CMul (f11CConj (v j)) (v k)).im)) =
        if j = k then f11CNormSq (v j) else 0 := by
    intro k
    have hSub :
        (∑ i : Fin n,
            ((f11CMul (f11CConj (U i j)) (U i k)).re * (f11CMul (f11CConj (v j)) (v k)).re -
             (f11CMul (f11CConj (U i j)) (U i k)).im * (f11CMul (f11CConj (v j)) (v k)).im)) =
          (∑ i : Fin n, (f11CMul (f11CConj (U i j)) (U i k)).re) *
              (f11CMul (f11CConj (v j)) (v k)).re -
            (∑ i : Fin n, (f11CMul (f11CConj (U i j)) (U i k)).im) *
              (f11CMul (f11CConj (v j)) (v k)).im := by
      rw [Finset.sum_sub_distrib, ← Finset.sum_mul, ← Finset.sum_mul]
    rw [hSub]
    have hUjk := hU j k
    have hReU : ∑ i : Fin n, (f11CMul (f11CConj (U i j)) (U i k)).re = (f11BuMatId n j k).re :=
      congrArg F11C.re hUjk
    have hImU : ∑ i : Fin n, (f11CMul (f11CConj (U i j)) (U i k)).im = (f11BuMatId n j k).im :=
      congrArg F11C.im hUjk
    rw [hReU, hImU]
    unfold f11BuMatId
    by_cases hjk : j = k
    · subst hjk
      simp only [↓reduceIte, f11COne, f11CMul, f11CConj, f11CNormSq]
      ring
    · simp only [hjk, ↓reduceIte, f11CZero]
      ring
  rw [Finset.sum_congr rfl fun k _ => hInner k, Finset.sum_eq_single j]
  · simp only [↓reduceIte]
  · intro k _ hkj; simp only [Ne.symm hkj, ↓reduceIte]
  · intro hj; exact absurd (Finset.mem_univ j) hj

/-! ## Section 1 (Headline 1): Per-Line `ℤ₂` Parity Obstruction to Single-Particle Transverse Current -/

/-- Single-particle line-parity indicator on `L` antipodal lines: `1` on line `l`, `0` elsewhere. -/
def f11BuSingleLineParity (L : ℕ) (l : Fin L) : Fin L → ZMod 2 :=
  fun m => if m = l then 1 else 0

/-- Real `±1` parity eigenvalue `(-1)^b` for `b : ZMod 2`. -/
def f11BuParitySign (b : ZMod 2) : ℝ :=
  if b = 0 then 1 else -1

/-- Matrix `U` commutes with every diagonal per-line `ℤ₂` parity operator `P_l = diag((-1)^{p_l})`. -/
def F11BuCommutesWithLineParities {n L : ℕ} (parity : Fin n → Fin L → ZMod 2)
    (U : Fin n → Fin n → F11C) : Prop :=
  ∀ (l : Fin L) (i j : Fin n),
    f11BuParitySign (parity i l) * (U i j).re = (U i j).re * f11BuParitySign (parity j l) ∧
    f11BuParitySign (parity i l) * (U i j).im = (U i j).im * f11BuParitySign (parity j l)

/-- Strict per-line `ℤ₂` parity block-diagonality: `U_{i, j} = 0` whenever `parity i ≠ parity j`. -/
def F11BuPreservesLineParity {n L : ℕ} (parity : Fin n → Fin L → ZMod 2)
    (U : Fin n → Fin n → F11C) : Prop :=
  ∀ i j : Fin n, parity i ≠ parity j → U i j = f11CZero

/-- Integer per-line occupation vector updated by hopping an antipodal pair from line `l₁` to `l₂`. -/
def f11BuPairHopCount {L : ℕ} (c : Fin L → ℤ) (l₁ l₂ : Fin L) (m : Fin L) : ℤ :=
  c m + (if m = l₂ then 2 else 0) - (if m = l₁ then 2 else 0)

private theorem f11bu_zmod2_cases (a : ZMod 2) : a = 0 ∨ a = 1 := by
  rcases a with ⟨v, hv⟩
  cases v with
  | zero => exact Or.inl rfl
  | succ k =>
    cases k with
    | zero => exact Or.inr rfl
    | succ _ => omega

private theorem f11bu_paritySign_ne_of_ne {a b : ZMod 2} (hab : a ≠ b) :
    f11BuParitySign a = -f11BuParitySign b := by
  rcases f11bu_zmod2_cases a with rfl | rfl <;> rcases f11bu_zmod2_cases b with rfl | rfl
  · exact absurd rfl hab
  · have h10 : (1 : ZMod 2) ≠ 0 := by decide
    unfold f11BuParitySign
    rw [ite_eq_left rfl, ite_eq_right h10]
    norm_num
  · have h10 : (1 : ZMod 2) ≠ 0 := by decide
    unfold f11BuParitySign
    rw [ite_eq_right h10, ite_eq_left rfl]
  · exact absurd rfl hab

private theorem f11bu_preserves_of_commutes {n L : ℕ} (parity : Fin n → Fin L → ZMod 2)
    (U : Fin n → Fin n → F11C) (hComm : F11BuCommutesWithLineParities parity U) :
    F11BuPreservesLineParity parity U := by
  intro i j hne
  have hDiff : ∃ l : Fin L, parity i l ≠ parity j l := by
    by_contra hAll
    apply hne
    funext l
    by_contra hDiffL
    exact hAll ⟨l, hDiffL⟩
  rcases hDiff with ⟨l, hl⟩
  have hSign := f11bu_paritySign_ne_of_ne hl
  have hC := hComm l i j
  have hSignNe : f11BuParitySign (parity j l) ≠ 0 := by
    unfold f11BuParitySign
    by_cases h0 : parity j l = 0
    · rw [ite_eq_left h0]; norm_num
    · rw [ite_eq_right h0]; norm_num
  rw [hSign] at hC
  have hRe : (U i j).re = 0 := by
    have hMul : 2 * f11BuParitySign (parity j l) * (U i j).re = 0 := by linarith [hC.1]
    have h2 : 2 * f11BuParitySign (parity j l) ≠ 0 := mul_ne_zero (by norm_num) hSignNe
    exact (mul_eq_zero.mp hMul).resolve_left h2
  have hIm : (U i j).im = 0 := by
    have hMul : 2 * f11BuParitySign (parity j l) * (U i j).im = 0 := by linarith [hC.2]
    have h2 : 2 * f11BuParitySign (parity j l) ≠ 0 := mul_ne_zero (by norm_num) hSignNe
    exact (mul_eq_zero.mp hMul).resolve_left h2
  exact f11c_ext hRe hIm

private theorem f11bu_preserves_matPow {n L : ℕ} (parity : Fin n → Fin L → ZMod 2)
    (U : Fin n → Fin n → F11C) (hPres : F11BuPreservesLineParity parity U) :
    ∀ t : ℕ, F11BuPreservesLineParity parity (f11BuMatPow U t) := by
  intro t
  induction t with
  | zero =>
    intro i j hne
    unfold f11BuMatPow f11BuMatId
    have hij : i ≠ j := fun h => hne (by rw [h])
    rw [ite_eq_right hij]
  | succ m ih =>
    intro i j hne
    unfold f11BuMatPow f11BuMatMul
    apply f11c_sum_zero
    intro k
    by_cases hik : parity i = parity k
    · have hkj : parity k ≠ parity j := fun h => hne (hik.trans h)
      rw [ih k j hkj, f11c_mul_zero]
    · rw [hPres i k hik, f11c_zero_mul]

/-- Headline 1 (Per-Line `ℤ₂` Parity Obstruction to Single-Particle Transverse Transport):
    1. Distinct antipodal lines `l₁ ≠ l₂` carry distinct single-particle `ZMod 2` parity vectors.
    2. Any matrix/unitary `U` commuting with all per-line `ℤ₂` parity operators preserves per-line
       parity across EVERY iteration `t : ℕ`, forcing strictly zero single-particle transverse
       transition amplitude `(U^t)_{i, j} = 0` and probability `|(U^t)_{i, j}|² = 0` between
       distinct lines `l₁ ≠ l₂`.
    3. Moving an antipodal pair (`ΔN = ±2` across lines `l₁, l₂`, as in `M_pair`) preserves EVERY
       line's `ZMod 2` parity identically, isolating pair channels or an explicit link register as
       the only symmetry-allowed transverse transport pathways.
    4. Direct bridge to the literal 8-layer infinite-honeycomb Fock beat `Vibe.fockBeat χ`:
       every odd-parity single-line excitation on line `l₀` has identically zero amplitude on every
       configuration emptying `l₀` at ALL times `t : ℕ`. -/
theorem thm_f11_bu_line_parity_transverse_obstruction :
    (∀ (L : ℕ) (l₁ l₂ : Fin L), l₁ ≠ l₂ →
      f11BuSingleLineParity L l₁ ≠ f11BuSingleLineParity L l₂) ∧
    (∀ (n L : ℕ) (parity : Fin n → Fin L → ZMod 2) (U : Fin n → Fin n → F11C),
      F11BuCommutesWithLineParities parity U →
      ∀ (t : ℕ), F11BuPreservesLineParity parity (f11BuMatPow U t) ∧
        ∀ (i j : Fin n) (l₁ l₂ : Fin L), l₁ ≠ l₂ →
          parity i = f11BuSingleLineParity L l₁ →
          parity j = f11BuSingleLineParity L l₂ →
          f11BuMatPow U t i j = f11CZero ∧
          f11CNormSq (f11BuMatPow U t i j) = 0) ∧
    (∀ (L : ℕ) (c : Fin L → ℤ) (l₁ l₂ m : Fin L),
      ((f11BuPairHopCount c l₁ l₂ m : ℤ) : ZMod 2) = ((c m : ℤ) : ZMod 2)) ∧
    (∀ (χ : ChiralInvariant) (l₀ : Fin 12) (τ : Sign) (r : Bool) (c₀ : HoneycombConfig),
      univLineToneRoleParity l₀ τ r c₀ = true →
      ∀ (t : ℕ) (c : HoneycombConfig),
        univLineToneRoleCount l₀ τ r c = 0 →
        iter (fockBeat χ) t (ket (R := NinthLoc6) c₀) c = NinthLoc6.zero) := by
  have hSingleNe : ∀ (L : ℕ) (l₁ l₂ : Fin L), l₁ ≠ l₂ →
      f11BuSingleLineParity L l₁ ≠ f11BuSingleLineParity L l₂ := by
    intro L l₁ l₂ hne hEq
    have hAt := congrFun hEq l₁
    unfold f11BuSingleLineParity at hAt
    rw [ite_eq_left rfl, ite_eq_right hne] at hAt
    have h10 : (1 : ZMod 2) ≠ 0 := by decide
    exact h10 hAt
  refine ⟨hSingleNe, ?_, ?_, ?_⟩
  · intro n L parity U hComm t
    have hPow := f11bu_preserves_matPow parity U (f11bu_preserves_of_commutes parity U hComm) t
    refine ⟨hPow, ?_⟩
    intro i j l₁ l₂ hne hi hj
    have hPne : parity i ≠ parity j := by
      rw [hi, hj]
      exact hSingleNe L l₁ l₂ hne
    have hZero := hPow i j hPne
    refine ⟨hZero, ?_⟩
    rw [hZero]
    unfold f11CNormSq f11CZero
    norm_num
  · intro L c l₁ l₂ m
    unfold f11BuPairHopCount
    have h2 : (2 : ZMod 2) = 0 := by decide
    by_cases h2m : m = l₂ <;> by_cases h1m : m = l₁ <;>
      simp only [h2m, h1m, ↓reduceIte, Int.cast_sub, Int.cast_add, Int.cast_zero, Int.cast_ofNat,
        h2, add_zero, sub_zero]
  · intro χ l₀ τ r c₀ hOdd t c hZero
    exact ((thm_univ_z216_parity_and_role_multiset_all_time χ).2.2.2.1 l₀ τ r c₀ hOdd t c).2 hZero

/-! ## Section 2 (Headline 2): Exact `M_pair(ζ₁₈)` Cross-Line Scattering Defect & 12-Line Unitarity -/

/-- Exact real-complex off-diagonal pair-line hop amplitude `hop(θ) = (e^{i θ} - 1) / 12`. -/
noncomputable def f11BuMPairHop (θ : ℝ) : F11C :=
  ⟨(Real.cos θ - 1) / 12, Real.sin θ / 12⟩

/-- Exact real-complex diagonal pair-line keep amplitude `keep(θ) = (11 + e^{i θ}) / 12`. -/
noncomputable def f11BuMPairKeep (θ : ℝ) : F11C :=
  ⟨(11 + Real.cos θ) / 12, Real.sin θ / 12⟩

/-- Exact `12 × 12` pair-line scattering matrix `M_pair(e^{i θ}) = I₁₂ + ((e^{i θ} - 1)/12) J₁₂`. -/
noncomputable def f11BuMPairMat (θ : ℝ) (i j : Fin 12) : F11C :=
  if i = j then f11BuMPairKeep θ else f11BuMPairHop θ

/-- Total 11-line cross-line scattering probability `P_cross(θ) = 11 |hop(θ)|²`. -/
noncomputable def f11BuMPairCrossProb (θ : ℝ) : ℝ :=
  11 * f11CNormSq (f11BuMPairHop θ)

private theorem f11bu_sin_pi_div_18_bounds :
    (17 / 100 : ℝ) < Real.sin (Real.pi / 18) ∧ Real.sin (Real.pi / 18) < (18 / 100 : ℝ) := by
  have hpiGt : 3.14 < Real.pi := Real.pi_gt_d2
  have hpiLt : Real.pi < 3.15 := Real.pi_lt_d2
  have hPos : 0 < Real.pi / 18 := by linarith
  have hUp : Real.sin (Real.pi / 18) < Real.pi / 18 := Real.sin_lt hPos
  have hLo : Real.pi / 18 - (Real.pi / 18) ^ 3 / 6 < Real.sin (Real.pi / 18) :=
    Real.sin_gt_sub_cube hPos
  have hXlt : Real.pi / 18 < 7 / 40 := by linarith
  have hSq : (Real.pi / 18) ^ 2 < (7 / 40 : ℝ) ^ 2 := by nlinarith
  have hCube : (Real.pi / 18) ^ 3 < (7 / 40 : ℝ) ^ 3 := by
    have h1 : (Real.pi / 18) ^ 2 * (Real.pi / 18) < (7 / 40 : ℝ) ^ 2 * (Real.pi / 18) :=
      mul_lt_mul_of_pos_right hSq hPos
    have h2 : (7 / 40 : ℝ) ^ 2 * (Real.pi / 18) < (7 / 40 : ℝ) ^ 2 * (7 / 40) :=
      mul_lt_mul_of_pos_left hXlt (by norm_num)
    linarith [show (Real.pi / 18) ^ 3 = (Real.pi / 18) ^ 2 * (Real.pi / 18) by ring,
      show (7 / 40 : ℝ) ^ 3 = (7 / 40 : ℝ) ^ 2 * (7 / 40) by ring]
  exact ⟨by linarith, by linarith⟩

/-- Headline 2 (Exact `M_pair(ζ₁₈)` Cross-Line Scattering Defect, Unitarity & Strict 1D Leakage):
    1. For EVERY angle `θ : ℝ`:
       - Exact hop-norm identity `|hop(θ)|² = 4 sin²(θ / 2) / 144`,
       - Exact column probability conservation `|keep(θ)|² + 11 |hop(θ)|² = 1`,
       - Exact `12 × 12` matrix unitarity `M_pair(e^{i θ})† M_pair(e^{i θ}) = I₁₂`.
    2. Specializing to `M_pair(ζ₁₈)` (`θ = π / 9`, `θ / 2 = π / 18`):
       - `|hop(π / 9)|² = 4 sin²(π / 18) / 144 > 0`,
       - `P_cross = 11 |hop(π / 9)|²` obeys `0 < P_cross < 1`, `8 / 1000 < P_cross < 1 / 100`,
         and `|keep(π / 9)|² = 1 - P_cross < 1`, proving strictly nonzero cross-line leakage out
         of every 1D geodesic line on `{3,4,3,4}` at every pair collision.
    3. Direct algebraic bridge to `ℤ[ζ₉]`: `Ninth.gapSqZeta18 ≠ 0` and exact `144`-scaled
       unitarity `thm2_mpair_zeta18_unitary_diag`. -/
theorem thm_f11_bu_mpair_cross_line_scattering_defect :
    (∀ θ : ℝ,
      f11CNormSq (f11BuMPairHop θ) = 4 * Real.sin (θ / 2) ^ 2 / 144 ∧
      f11CNormSq (f11BuMPairKeep θ) + 11 * f11CNormSq (f11BuMPairHop θ) = 1 ∧
      F11BuIsUnitary (f11BuMPairMat θ)) ∧
    (f11CNormSq (f11BuMPairHop (Real.pi / 9)) = 4 * Real.sin (Real.pi / 18) ^ 2 / 144 ∧
     0 < f11CNormSq (f11BuMPairHop (Real.pi / 9)) ∧
     0 < f11BuMPairCrossProb (Real.pi / 9) ∧
     f11BuMPairCrossProb (Real.pi / 9) < 1 ∧
     (8 / 1000 : ℝ) < f11BuMPairCrossProb (Real.pi / 9) ∧
     f11BuMPairCrossProb (Real.pi / 9) < (1 / 100 : ℝ) ∧
     f11CNormSq (f11BuMPairKeep (Real.pi / 9)) = 1 - f11BuMPairCrossProb (Real.pi / 9) ∧
     f11CNormSq (f11BuMPairKeep (Real.pi / 9)) < 1) ∧
    (Ninth.gapSqZeta18 ≠ Ninth.zero ∧
     Ninth.add
       (Ninth.mul (Ninth.conj (Ninth.add (Ninth.ofInt 11) Ninth.zeta18))
                  (Ninth.add (Ninth.ofInt 11) Ninth.zeta18))
       (Ninth.scale 11
         (Ninth.mul (Ninth.conj (Ninth.sub Ninth.zeta18 Ninth.one))
                    (Ninth.sub Ninth.zeta18 Ninth.one))) = Ninth.ofInt 144) := by
  have hGeneral : ∀ θ : ℝ,
      f11CNormSq (f11BuMPairHop θ) = 4 * Real.sin (θ / 2) ^ 2 / 144 ∧
      f11CNormSq (f11BuMPairKeep θ) + 11 * f11CNormSq (f11BuMPairHop θ) = 1 ∧
      F11BuIsUnitary (f11BuMPairMat θ) := by
    intro θ
    have hTrig : Real.sin θ ^ 2 + Real.cos θ ^ 2 = 1 := Real.sin_sq_add_cos_sq θ
    have hHalfTrig : Real.sin (θ / 2) ^ 2 + Real.cos (θ / 2) ^ 2 = 1 :=
      Real.sin_sq_add_cos_sq (θ / 2)
    have hCos2 : Real.cos θ = Real.cos (θ / 2) ^ 2 - Real.sin (θ / 2) ^ 2 := by
      have h := Real.cos_two_mul' (θ / 2)
      rwa [show 2 * (θ / 2) = θ by ring] at h
    have hHopSq : f11CNormSq (f11BuMPairHop θ) = 4 * Real.sin (θ / 2) ^ 2 / 144 := by
      unfold f11CNormSq f11BuMPairHop
      dsimp only
      have hExp : ((Real.cos θ - 1) / 12) ^ 2 + (Real.sin θ / 12) ^ 2 =
          (Real.cos θ ^ 2 + Real.sin θ ^ 2 - 2 * Real.cos θ + 1) / 144 := by ring
      rw [hExp]
      linarith
    have hSumOne : f11CNormSq (f11BuMPairKeep θ) + 11 * f11CNormSq (f11BuMPairHop θ) = 1 := by
      unfold f11CNormSq f11BuMPairKeep f11BuMPairHop
      dsimp only
      have hExp : ((11 + Real.cos θ) / 12) ^ 2 + (Real.sin θ / 12) ^ 2 +
          11 * (((Real.cos θ - 1) / 12) ^ 2 + (Real.sin θ / 12) ^ 2) =
          (132 + 12 * (Real.cos θ ^ 2 + Real.sin θ ^ 2)) / 144 := by ring
      rw [hExp]
      linarith
    have hUnit : F11BuIsUnitary (f11BuMPairMat θ) := by
      intro j k
      unfold f11BuMatMul f11BuMatDag f11BuMatId f11CSum
      by_cases hjk : j = k
      · subst hjk
        rw [ite_eq_left rfl]
        apply f11c_ext
        · dsimp only [f11COne]
          have hCongr :
              (∑ i : Fin 12, (f11CMul (f11CConj (f11BuMPairMat θ i j)) (f11BuMPairMat θ i j)).re) =
                ∑ i : Fin 12,
                  if i = j then f11CNormSq (f11BuMPairKeep θ) else f11CNormSq (f11BuMPairHop θ) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            unfold f11BuMPairMat
            by_cases hij : i = j
            · simp only [hij, ↓reduceIte, f11CMul, f11CConj, f11CNormSq]; ring
            · simp only [hij, ↓reduceIte, f11CMul, f11CConj, f11CNormSq]; ring
          rw [hCongr, f11bu_sum_ite_eq j]
          have h11 : ((12 : ℕ) : ℝ) - 1 = 11 := by norm_num
          rw [h11]
          linarith
        · dsimp only [f11COne]
          have hZero :
              (∑ i : Fin 12, (f11CMul (f11CConj (f11BuMPairMat θ i j)) (f11BuMPairMat θ i j)).im) =
                ∑ _i : Fin 12, (0 : ℝ) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            unfold f11CMul f11CConj
            dsimp only
            ring
          rw [hZero, Finset.sum_const_zero]
      · rw [ite_eq_right hjk]
        apply f11c_ext
        · dsimp only [f11CZero]
          have hCongr :
              (∑ i : Fin 12, (f11CMul (f11CConj (f11BuMPairMat θ i j)) (f11BuMPairMat θ i k)).re) =
                ∑ i : Fin 12,
                  if i = j then (f11CMul (f11CConj (f11BuMPairKeep θ)) (f11BuMPairHop θ)).re
                  else if i = k then (f11CMul (f11CConj (f11BuMPairHop θ)) (f11BuMPairKeep θ)).re
                  else (f11CMul (f11CConj (f11BuMPairHop θ)) (f11BuMPairHop θ)).re := by
            refine Finset.sum_congr rfl fun i _ => ?_
            unfold f11BuMPairMat
            by_cases hij : i = j
            · have hik : i ≠ k := fun h => hjk (hij.symm.trans h)
              simp only [hij, hik, ↓reduceIte]
            · by_cases hik : i = k
              · simp only [hij, hik, ↓reduceIte]
              · simp only [hij, hik, ↓reduceIte]
          rw [hCongr, f11bu_sum_ite_two hjk]
          unfold f11CMul f11CConj f11BuMPairKeep f11BuMPairHop
          dsimp only
          have h10 : ((12 : ℕ) : ℝ) - 2 = 10 := by norm_num
          rw [h10]
          have hExp :
              ((11 + Real.cos θ) / 12 * ((Real.cos θ - 1) / 12) -
                -(Real.sin θ / 12) * (Real.sin θ / 12)) +
              ((Real.cos θ - 1) / 12 * ((11 + Real.cos θ) / 12) -
                -(Real.sin θ / 12) * (Real.sin θ / 12)) +
              10 * ((Real.cos θ - 1) / 12 * ((Real.cos θ - 1) / 12) -
                -(Real.sin θ / 12) * (Real.sin θ / 12)) =
              12 * (Real.cos θ ^ 2 + Real.sin θ ^ 2 - 1) / 144 := by ring
          rw [hExp]
          linarith
        · dsimp only [f11CZero]
          have hCongr :
              (∑ i : Fin 12, (f11CMul (f11CConj (f11BuMPairMat θ i j)) (f11BuMPairMat θ i k)).im) =
                ∑ i : Fin 12,
                  if i = j then (f11CMul (f11CConj (f11BuMPairKeep θ)) (f11BuMPairHop θ)).im
                  else if i = k then (f11CMul (f11CConj (f11BuMPairHop θ)) (f11BuMPairKeep θ)).im
                  else (f11CMul (f11CConj (f11BuMPairHop θ)) (f11BuMPairHop θ)).im := by
            refine Finset.sum_congr rfl fun i _ => ?_
            unfold f11BuMPairMat
            by_cases hij : i = j
            · have hik : i ≠ k := fun h => hjk (hij.symm.trans h)
              simp only [hij, hik, ↓reduceIte]
            · by_cases hik : i = k
              · simp only [hij, hik, ↓reduceIte]
              · simp only [hij, hik, ↓reduceIte]
          rw [hCongr, f11bu_sum_ite_two hjk]
          unfold f11CMul f11CConj f11BuMPairKeep f11BuMPairHop
          dsimp only
          have h10 : ((12 : ℕ) : ℝ) - 2 = 10 := by norm_num
          rw [h10]
          ring
    exact ⟨hHopSq, hSumOne, hUnit⟩
  refine ⟨hGeneral, ?_, ⟨Ninth.gapSqZeta18_ne_zero, thm2_mpair_zeta18_unitary_diag⟩⟩
  have hPi9 := hGeneral (Real.pi / 9)
  have hDiv2 : Real.pi / 9 / 2 = Real.pi / 18 := by ring
  have hHopExact : f11CNormSq (f11BuMPairHop (Real.pi / 9)) = 4 * Real.sin (Real.pi / 18) ^ 2 / 144 := by
    rw [hPi9.1, hDiv2]
  have hSinPos : 0 < Real.sin (Real.pi / 18) :=
    Real.sin_pos_of_pos_of_lt_pi (by linarith [Real.pi_pos]) (by linarith [Real.pi_pos])
  have hHopPos : 0 < f11CNormSq (f11BuMPairHop (Real.pi / 9)) := by
    rw [hHopExact]
    positivity
  rcases f11bu_sin_pi_div_18_bounds with ⟨hSlo, hShi⟩
  have hSinSqLo : (17 / 100 : ℝ) ^ 2 < Real.sin (Real.pi / 18) ^ 2 := by nlinarith
  have hSinSqHi : Real.sin (Real.pi / 18) ^ 2 < (18 / 100 : ℝ) ^ 2 := by nlinarith
  have hCrossLo : (8 / 1000 : ℝ) < f11BuMPairCrossProb (Real.pi / 9) := by
    unfold f11BuMPairCrossProb
    rw [hHopExact]
    linarith
  have hCrossHi : f11BuMPairCrossProb (Real.pi / 9) < (1 / 100 : ℝ) := by
    unfold f11BuMPairCrossProb
    rw [hHopExact]
    linarith
  have hKeepEq :
      f11CNormSq (f11BuMPairKeep (Real.pi / 9)) = 1 - f11BuMPairCrossProb (Real.pi / 9) := by
    unfold f11BuMPairCrossProb
    linarith [hPi9.2.1]
  refine ⟨hHopExact, hHopPos, by linarith, by linarith, hCrossLo, hCrossHi, hKeepEq, by linarith⟩

/-! ## Section 3 (Headline 3): `k = 3` & `k = 4` Chiral Cluster Unitarity, `Q`-Conservation & Rayleigh Bounds -/

/-- Diagonal unit-modulus phase operator `(Φ v)_i = φ_i v_i` (modeling `Φ_odd` on chiral clusters). -/
def f11BuDiagPhaseOp {n : ℕ} (φ : Fin n → F11C) (v : Fin n → F11C) (i : Fin n) : F11C :=
  f11CMul (φ i) (v i)

/-- Chiral `Φ_odd`-active scattering kernel `M_chiral = C† ∘ Φ ∘ C ∘ Φ` on `Fin n → F11C`. -/
def f11BuChiralScatter {n : ℕ} (C : Fin n → Fin n → F11C) (φ : Fin n → F11C)
    (v : Fin n → F11C) : Fin n → F11C :=
  f11BuMatVec (f11BuMatDag C) (f11BuDiagPhaseOp φ (f11BuMatVec C (f11BuDiagPhaseOp φ v)))

/-- Total signed tone charge `Q = ∑_{a : Fin k} τ_a ∈ ℤ` of a `k`-vibe configuration. -/
def f11BuSignedCharge {k : ℕ} (tones : Fin k → ℤ) : ℤ :=
  ∑ a : Fin k, tones a

/-- Canonical `k = 3` mixed-sign `Q = +1` tone vector `(+1, +1, -1)`. -/
def f11BuTonesK3Q1 : Fin 3 → ℤ
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 1
  | ⟨2, _⟩ => -1

/-- Canonical `k = 4` vector-neutral `Q = 0_V` tone vector `(+1, +1, -1, -1)`. -/
def f11BuTonesK4Q0 : Fin 4 → ℤ
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 1
  | ⟨2, _⟩ => -1
  | ⟨3, _⟩ => -1

private theorem f11bu_diagPhase_preserves_normSq {n : ℕ} (φ : Fin n → F11C)
    (hUnit : ∀ i : Fin n, f11CNormSq (φ i) = 1) (v : Fin n → F11C) :
    f11BuVecNormSq (f11BuDiagPhaseOp φ v) = f11BuVecNormSq v := by
  unfold f11BuVecNormSq f11BuDiagPhaseOp
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [f11c_normSq_mul, hUnit i, one_mul]

private theorem f11bu_rayleigh_unitary_bounds {n : ℕ} (U : (Fin n → F11C) → (Fin n → F11C))
    (hNorm : ∀ v, f11BuVecNormSq (U v) = f11BuVecNormSq v) (v : Fin n → F11C) :
    -f11BuVecNormSq v ≤ f11BuInnerRe v (U v) ∧ f11BuInnerRe v (U v) ≤ f11BuVecNormSq v := by
  have hDiffNonneg : 0 ≤ ∑ i : Fin n, f11CNormSq (f11CSub (v i) (U v i)) :=
    Finset.sum_nonneg fun i _ => f11c_normSq_nonneg _
  have hAddNonneg : 0 ≤ ∑ i : Fin n, f11CNormSq (f11CAdd (v i) (U v i)) :=
    Finset.sum_nonneg fun i _ => f11c_normSq_nonneg _
  have hDiffExpand :
      ∑ i : Fin n, f11CNormSq (f11CSub (v i) (U v i)) =
        f11BuVecNormSq v + f11BuVecNormSq (U v) - 2 * f11BuInnerRe v (U v) := by
    unfold f11BuVecNormSq f11BuInnerRe
    have hStep :
        ∑ i : Fin n, f11CNormSq (f11CSub (v i) (U v i)) =
          ∑ i : Fin n,
            (f11CNormSq (v i) + f11CNormSq (U v i) -
              2 * (f11CMul (f11CConj (v i)) (U v i)).re) := by
      refine Finset.sum_congr rfl fun i _ => ?_
      unfold f11CNormSq f11CSub f11CMul f11CConj
      dsimp only
      ring
    rw [hStep, Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum]
  have hAddExpand :
      ∑ i : Fin n, f11CNormSq (f11CAdd (v i) (U v i)) =
        f11BuVecNormSq v + f11BuVecNormSq (U v) + 2 * f11BuInnerRe v (U v) := by
    unfold f11BuVecNormSq f11BuInnerRe
    have hStep :
        ∑ i : Fin n, f11CNormSq (f11CAdd (v i) (U v i)) =
          ∑ i : Fin n,
            (f11CNormSq (v i) + f11CNormSq (U v i) +
              2 * (f11CMul (f11CConj (v i)) (U v i)).re) := by
      refine Finset.sum_congr rfl fun i _ => ?_
      unfold f11CNormSq f11CAdd f11CMul f11CConj
      dsimp only
      ring
    rw [hStep, Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum]
  rw [hNorm v] at hDiffExpand hAddExpand
  exact ⟨by linarith, by linarith⟩

/-- Headline 3 (`k = 3` & `k = 4` Chiral `Φ_odd` Cluster Unitarity, `Q`-Conservation, Rayleigh Bounds
    & Separation from Single-Line `Sym³` Trion):
    1. For EVERY finite dimension `n`, EVERY square unitary coin `C` (`C† C = I` and `C C† = I`),
       and EVERY diagonal unit-modulus chiral phase `φ` (`|φ_i|² = 1`, e.g. `ζ₆^{σ χ}`), the chiral
       scattering operator `M_chiral = C† Φ C Φ` is strictly norm-preserving on `Fin n → F11C`, and
       its Rayleigh quotient obeys `-‖v‖² ≤ Re ⟨v, M_chiral v⟩ ≤ ‖v‖²` (equivalently
       `|Re ⟨v, M_chiral v⟩ / ‖v‖²| ≤ 1` for every nonzero state `v`).
    2. Exact signed tone-charge conservation under EVERY particle permutation `σ : Fin k ≃ Fin k`:
       `Q(tones ∘ σ) = Q(tones)`, with concrete canonical charges `Q(+, +, -) = +1` (`k = 3`) and
       `Q(+, +, -, -) = 0` (`k = 4`, `0_V` vector-neutral sector).
    3. Exact spectral Rayleigh-quotient enclosure for finite-support spectral decompositions with
       eigenvalues `λ_min ≤ λ_i ≤ λ_max`.
    4. Exact algebraic separation from the single-line `k = 3` `Sym³` trion (bridged directly to
       `Vibe.CompositeTrion`): exact decay ratio squared `|r|² = 7 / 49 = 1 / 7 < 1`, exact
       unit-modulus eigenvalue `|7 λ₃|² = 49` with `Re(λ₃) = -13 / 14 < -11 / 13 < -11 / 16 < 0`,
       and exact geometric localization sum `1 / (1 - 1 / 7) = 7 / 6`. -/
theorem thm_f11_bu_k3_k4_chiral_cluster_norm_bounds :
    (∀ (n : ℕ) (C : Fin n → Fin n → F11C) (φ : Fin n → F11C),
      F11BuIsUnitary C → F11BuIsUnitary (f11BuMatDag C) →
      (∀ i : Fin n, f11CNormSq (φ i) = 1) →
      ∀ v : Fin n → F11C,
        f11BuVecNormSq (f11BuChiralScatter C φ v) = f11BuVecNormSq v ∧
        -f11BuVecNormSq v ≤ f11BuInnerRe v (f11BuChiralScatter C φ v) ∧
        f11BuInnerRe v (f11BuChiralScatter C φ v) ≤ f11BuVecNormSq v ∧
        (0 < f11BuVecNormSq v →
          |f11BuInnerRe v (f11BuChiralScatter C φ v) / f11BuVecNormSq v| ≤ 1)) ∧
    ((∀ (k : ℕ) (tones : Fin k → ℤ) (σ : Fin k ≃ Fin k),
        f11BuSignedCharge (fun a => tones (σ a)) = f11BuSignedCharge tones) ∧
      f11BuSignedCharge f11BuTonesK3Q1 = 1 ∧
      f11BuSignedCharge f11BuTonesK4Q0 = 0) ∧
    (∀ (n : ℕ) (lam : Fin n → ℝ) (c : Fin n → F11C) (lMin lMax : ℝ),
      (∀ i : Fin n, lMin ≤ lam i ∧ lam i ≤ lMax) →
      0 < f11BuVecNormSq c →
      lMin ≤ (∑ i : Fin n, lam i * f11CNormSq (c i)) / f11BuVecNormSq c ∧
      (∑ i : Fin n, lam i * f11CNormSq (c i)) / f11BuVecNormSq c ≤ lMax) ∧
    (Eis.normSq trionR7 = 7 ∧
     ((Eis.normSq trionR7 : ℝ) / 49 = 1 / 7) ∧
     (1 / 7 : ℝ) < 1 ∧
     (1 / (1 - (1 / 7 : ℝ)) = 7 / 6) ∧
     Eis.normSq trionLam7 = 49 ∧
     2 * trionLam7.a - trionLam7.b = -13 ∧
     (-13 / 14 : ℝ) < (-11 / 13 : ℝ) ∧
     (-11 / 13 : ℝ) < (-11 / 16 : ℝ)) := by
  refine ⟨?_, ⟨?_, by decide, by decide⟩, ?_, ?_⟩
  · intro n C φ hC hCDag hφ v
    have hNorm : ∀ w : Fin n → F11C,
        f11BuVecNormSq (f11BuChiralScatter C φ w) = f11BuVecNormSq w := by
      intro w
      unfold f11BuChiralScatter
      rw [f11bu_unitary_preserves_normSq (f11BuMatDag C) hCDag,
        f11bu_diagPhase_preserves_normSq φ hφ,
        f11bu_unitary_preserves_normSq C hC,
        f11bu_diagPhase_preserves_normSq φ hφ]
    have hBounds := f11bu_rayleigh_unitary_bounds (f11BuChiralScatter C φ) hNorm v
    refine ⟨hNorm v, hBounds.1, hBounds.2, ?_⟩
    intro hPos
    rw [abs_le]
    constructor
    · rw [le_div_iff₀ hPos]
      linarith [hBounds.1]
    · rw [div_le_iff₀ hPos]
      linarith [hBounds.2]
  · intro k tones σ
    unfold f11BuSignedCharge
    exact Equiv.sum_comp σ tones
  · intro n lam c lMin lMax hRange hPos
    have hLoSum : lMin * f11BuVecNormSq c ≤ ∑ i : Fin n, lam i * f11CNormSq (c i) := by
      unfold f11BuVecNormSq
      rw [Finset.mul_sum]
      exact Finset.sum_le_sum fun i _ =>
        mul_le_mul_of_nonneg_right (hRange i).1 (f11c_normSq_nonneg (c i))
    have hHiSum : ∑ i : Fin n, lam i * f11CNormSq (c i) ≤ lMax * f11BuVecNormSq c := by
      unfold f11BuVecNormSq
      rw [Finset.mul_sum]
      exact Finset.sum_le_sum fun i _ =>
        mul_le_mul_of_nonneg_right (hRange i).2 (f11c_normSq_nonneg (c i))
    exact ⟨(le_div_iff₀ hPos).mpr hLoSum, (div_le_iff₀ hPos).mpr hHiSum⟩
  · have hTrion := thm_ct_trion_eigenvalue_and_ratio
    refine ⟨hTrion.2.1.1, ?_, by norm_num, by norm_num, hTrion.1.1, hTrion.1.2.2.1,
      by norm_num, by norm_num⟩
    rw [hTrion.2.1.1]
    norm_num

/-! ## Section 4 (Headline 4): Feshbach Resonance Width Positivity & Finite-Lifetime Decay -/

/-- Fermi Golden Rule Feshbach resonance width `Γ = 2 π |V|² ρ` (`|V|² = vRe² + vIm²`). -/
noncomputable def f11BuFeshbachGamma (vRe vIm rho : ℝ) : ℝ :=
  2 * Real.pi * (vRe ^ 2 + vIm ^ 2) * rho

/-- Feshbach lifetime `τ = 1 / Γ`. -/
noncomputable def f11BuLifetime (gamma : ℝ) : ℝ :=
  1 / gamma

/-- Exponential Feshbach survival probability `|a(t)|² = exp(-Γ t)`. -/
noncomputable def f11BuSurvivalProb (gamma t : ℝ) : ℝ :=
  Real.exp (-gamma * t)

/-- Normalized Lorentzian Feshbach spectral density
    `ρ_L(E) = (Γ / (2 π)) / ((E - E₀)² + (Γ / 2)²)`. -/
noncomputable def f11BuLorentzianDos (E E0 gamma : ℝ) : ℝ :=
  (gamma / (2 * Real.pi)) / ((E - E0) ^ 2 + (gamma / 2) ^ 2)

/-- Headline 4 (Feshbach Resonance Width Positivity, Finite Lifetime & Lorentzian FWHM):
    For EVERY nonzero continuum coupling `V = (vRe, vIm) ≠ (0, 0)`, EVERY positive continuum
    density of states `ρ > 0`, and EVERY resonance center `E₀ : ℝ`, letting
    `Γ = 2 π |V|² ρ` and `τ = 1 / Γ`:
    1. `0 < Γ`, `0 < τ`, and `Γ * τ = 1` (strictly finite lifetime).
    2. `|a(0)|² = 1`, `0 < |a(t)|² = exp(-Γ t) < 1` for EVERY `t > 0`, strict monotone decay
       `t₁ < t₂ → |a(t₂)|² < |a(t₁)|²`, and arbitrary late-time depletion
       `∀ ε > 0, ∃ t₀ > 0, ∀ t ≥ t₀, |a(t)|² < ε` (no permanent `ℓ²` bound pole survives).
    3. Exact Lorentzian Feshbach line-shape: `ρ_L(E) > 0` everywhere, unique finite peak
       `ρ_L(E₀) = 2 / (π Γ)` (`ρ_L(E) ≤ ρ_L(E₀)` with strict `<` for `E ≠ E₀`), and exact
       half-maximum at `E₀ ± Γ / 2` certifying `FWHM = Γ`. -/
theorem thm_f11_bu_feshbach_resonance_width_positivity
    (vRe vIm rho E0 : ℝ) (hV : vRe ≠ 0 ∨ vIm ≠ 0) (hRho : 0 < rho) :
    let Γ := f11BuFeshbachGamma vRe vIm rho
    let τ := f11BuLifetime Γ
    (0 < Γ ∧ 0 < τ ∧ Γ * τ = 1) ∧
    (f11BuSurvivalProb Γ 0 = 1 ∧
     (∀ t : ℝ, 0 < t → 0 < f11BuSurvivalProb Γ t ∧ f11BuSurvivalProb Γ t < 1) ∧
     (∀ t₁ t₂ : ℝ, t₁ < t₂ → f11BuSurvivalProb Γ t₂ < f11BuSurvivalProb Γ t₁) ∧
     (∀ eps : ℝ, 0 < eps → ∃ t0 : ℝ, 0 < t0 ∧
       ∀ t : ℝ, t0 ≤ t → f11BuSurvivalProb Γ t < eps)) ∧
    ((∀ E : ℝ, 0 < f11BuLorentzianDos E E0 Γ) ∧
     f11BuLorentzianDos E0 E0 Γ = 2 / (Real.pi * Γ) ∧
     (∀ E : ℝ, f11BuLorentzianDos E E0 Γ ≤ f11BuLorentzianDos E0 E0 Γ) ∧
     (∀ E : ℝ, E ≠ E0 → f11BuLorentzianDos E E0 Γ < f11BuLorentzianDos E0 E0 Γ) ∧
     f11BuLorentzianDos (E0 + Γ / 2) E0 Γ = (1 / 2) * f11BuLorentzianDos E0 E0 Γ ∧
     f11BuLorentzianDos (E0 - Γ / 2) E0 Γ = (1 / 2) * f11BuLorentzianDos E0 E0 Γ) := by
  dsimp only
  have hVSqPos : 0 < vRe ^ 2 + vIm ^ 2 := by
    rcases hV with hRe | hIm
    · have h1 : 0 < vRe ^ 2 := lt_of_le_of_ne (sq_nonneg vRe) (Ne.symm (pow_ne_zero 2 hRe))
      nlinarith [sq_nonneg vIm]
    · have h2 : 0 < vIm ^ 2 := lt_of_le_of_ne (sq_nonneg vIm) (Ne.symm (pow_ne_zero 2 hIm))
      nlinarith [sq_nonneg vRe]
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hGammaPos : 0 < f11BuFeshbachGamma vRe vIm rho := by
    unfold f11BuFeshbachGamma
    positivity
  have hGammaNe : f11BuFeshbachGamma vRe vIm rho ≠ 0 := ne_of_gt hGammaPos
  have hPiNe : Real.pi ≠ 0 := ne_of_gt hPiPos
  set Γ : ℝ := f11BuFeshbachGamma vRe vIm rho
  have hPeak : f11BuLorentzianDos E0 E0 Γ = 2 / (Real.pi * Γ) := by
    unfold f11BuLorentzianDos
    have hDenNe : (Γ / 2) ^ 2 ≠ 0 := pow_ne_zero 2 (div_ne_zero hGammaNe (by norm_num))
    have hPiGNe : Real.pi * Γ ≠ 0 := mul_ne_zero hPiNe hGammaNe
    have h2PiNe : 2 * Real.pi ≠ 0 := mul_ne_zero (by norm_num) hPiNe
    have hSub0 : (E0 - E0) ^ 2 + (Γ / 2) ^ 2 = (Γ / 2) ^ 2 := by ring
    rw [hSub0, div_eq_iff hDenNe]
    have hCancel : (2 / (Real.pi * Γ)) * (Real.pi * Γ) = 2 := div_mul_cancel₀ 2 hPiGNe
    have hCancel2 : (Γ / (2 * Real.pi)) * (2 * Real.pi) = Γ := div_mul_cancel₀ Γ h2PiNe
    have hMul : ((2 / (Real.pi * Γ)) * (Γ / 2) ^ 2) * (2 * Real.pi) = Γ := by
      calc
        ((2 / (Real.pi * Γ)) * (Γ / 2) ^ 2) * (2 * Real.pi)
            = ((2 / (Real.pi * Γ)) * (Real.pi * Γ)) * (Γ / 2) := by ring
        _ = 2 * (Γ / 2) := by rw [hCancel]
        _ = Γ := by ring
    have hEq2 : (Γ / (2 * Real.pi)) * (2 * Real.pi) =
        ((2 / (Real.pi * Γ)) * (Γ / 2) ^ 2) * (2 * Real.pi) := by
      rw [hCancel2, hMul]
    exact mul_right_cancel₀ h2PiNe hEq2
  refine ⟨⟨hGammaPos, div_pos (by norm_num) hGammaPos, ?_⟩,
    ⟨?_, ?_, ?_, ?_⟩, ⟨?_, hPeak, ?_, ?_, ?_, ?_⟩⟩
  · unfold f11BuLifetime
    exact mul_one_div_cancel hGammaNe
  · unfold f11BuSurvivalProb
    rw [mul_zero, Real.exp_zero]
  · intro t ht
    unfold f11BuSurvivalProb
    refine ⟨Real.exp_pos _, ?_⟩
    rw [← Real.exp_zero]
    exact Real.exp_lt_exp.mpr (by nlinarith)
  · intro t₁ t₂ ht
    unfold f11BuSurvivalProb
    exact Real.exp_lt_exp.mpr (by nlinarith)
  · intro eps hEps
    let num := max (0 : ℝ) (Real.log (1 / eps)) + 1
    have hNumPos : 0 < num := by
      have h0 : (0 : ℝ) ≤ max (0 : ℝ) (Real.log (1 / eps)) := le_max_left _ _
      linarith
    refine ⟨num / Γ, div_pos hNumPos hGammaPos, ?_⟩
    intro t ht
    have hProd : num ≤ Γ * t := by
      have h := mul_le_mul_of_nonneg_left ht (le_of_lt hGammaPos)
      have hCancel : Γ * (num / Γ) = num := mul_div_cancel₀ num hGammaNe
      linarith
    have hLogInv : Real.log (1 / eps) = -Real.log eps := by
      rw [one_div, Real.log_inv]
    have hMaxGe : -Real.log eps ≤ max (0 : ℝ) (Real.log (1 / eps)) := by
      rw [← hLogInv]; exact le_max_right _ _
    have hArgLt : -Γ * t < Real.log eps := by linarith
    unfold f11BuSurvivalProb
    calc
      Real.exp (-Γ * t) < Real.exp (Real.log eps) := Real.exp_lt_exp.mpr hArgLt
      _ = eps := Real.exp_log hEps
  · intro E
    unfold f11BuLorentzianDos
    have hNumPos : 0 < Γ / (2 * Real.pi) := div_pos hGammaPos (by positivity)
    have hDenPos : 0 < (E - E0) ^ 2 + (Γ / 2) ^ 2 := by positivity
    exact div_pos hNumPos hDenPos
  · intro E
    unfold f11BuLorentzianDos
    have hNumPos : 0 < Γ / (2 * Real.pi) := div_pos hGammaPos (by positivity)
    have hDen0 : 0 < (E0 - E0) ^ 2 + (Γ / 2) ^ 2 := by positivity
    have hDenE : 0 < (E - E0) ^ 2 + (Γ / 2) ^ 2 := by positivity
    rw [div_le_div_iff₀ hDenE hDen0]
    have hSq : (E0 - E0) ^ 2 + (Γ / 2) ^ 2 ≤ (E - E0) ^ 2 + (Γ / 2) ^ 2 := by
      nlinarith [sq_nonneg (E - E0)]
    exact mul_le_mul_of_nonneg_left hSq (le_of_lt hNumPos)
  · intro E hNe
    unfold f11BuLorentzianDos
    have hNumPos : 0 < Γ / (2 * Real.pi) := div_pos hGammaPos (by positivity)
    have hDen0 : 0 < (E0 - E0) ^ 2 + (Γ / 2) ^ 2 := by positivity
    have hDenE : 0 < (E - E0) ^ 2 + (Γ / 2) ^ 2 := by positivity
    have hDiffNe : E - E0 ≠ 0 := sub_ne_zero.mpr hNe
    have hDiffSq : 0 < (E - E0) ^ 2 :=
      lt_of_le_of_ne (sq_nonneg (E - E0)) (Ne.symm (pow_ne_zero 2 hDiffNe))
    have hSq : (E0 - E0) ^ 2 + (Γ / 2) ^ 2 < (E - E0) ^ 2 + (Γ / 2) ^ 2 := by linarith
    have hQPos : 0 < (Γ / (2 * Real.pi)) / ((E0 - E0) ^ 2 + (Γ / 2) ^ 2) := div_pos hNumPos hDen0
    rw [div_lt_iff₀ hDenE]
    have hStep := mul_lt_mul_of_pos_left hSq hQPos
    rwa [div_mul_cancel₀ _ (ne_of_gt hDen0)] at hStep
  · unfold f11BuLorentzianDos
    have hDen0 : (E0 - E0) ^ 2 + (Γ / 2) ^ 2 = (Γ / 2) ^ 2 := by ring
    have hDenP : (E0 + Γ / 2 - E0) ^ 2 + (Γ / 2) ^ 2 = 2 * (Γ / 2) ^ 2 := by ring
    have hDenNe : (Γ / 2) ^ 2 ≠ 0 := pow_ne_zero 2 (div_ne_zero hGammaNe (by norm_num))
    have h2DenNe : 2 * (Γ / 2) ^ 2 ≠ 0 := mul_ne_zero (by norm_num) hDenNe
    rw [hDen0, hDenP, div_eq_iff h2DenNe]
    calc
      Γ / (2 * Real.pi)
          = ((Γ / (2 * Real.pi)) / (Γ / 2) ^ 2) * (Γ / 2) ^ 2 :=
            (div_mul_cancel₀ _ hDenNe).symm
      _ = 1 / 2 * (Γ / (2 * Real.pi) / (Γ / 2) ^ 2) * (2 * (Γ / 2) ^ 2) := by ring
  · unfold f11BuLorentzianDos
    have hDen0 : (E0 - E0) ^ 2 + (Γ / 2) ^ 2 = (Γ / 2) ^ 2 := by ring
    have hDenM : (E0 - Γ / 2 - E0) ^ 2 + (Γ / 2) ^ 2 = 2 * (Γ / 2) ^ 2 := by ring
    have hDenNe : (Γ / 2) ^ 2 ≠ 0 := pow_ne_zero 2 (div_ne_zero hGammaNe (by norm_num))
    have h2DenNe : 2 * (Γ / 2) ^ 2 ≠ 0 := mul_ne_zero (by norm_num) hDenNe
    rw [hDen0, hDenM, div_eq_iff h2DenNe]
    calc
      Γ / (2 * Real.pi)
          = ((Γ / (2 * Real.pi)) / (Γ / 2) ^ 2) * (Γ / 2) ^ 2 :=
            (div_mul_cancel₀ _ hDenNe).symm
      _ = 1 / 2 * (Γ / (2 * Real.pi) / (Γ / 2) ^ 2) * (2 * (Γ / 2) ^ 2) := by ring

/-! ## Section 5 (Headline 5): Minimal `GF(3)` (`ZMod 3`) Dynamical Link-Register Extension -/

/-- Forward vertex around the 4-vertex transverse plaquette `0 → 1 → 2 → 3 → 0`. -/
def f11BuNextVert (v : Fin 4) : Fin 4 :=
  match v.val with
  | 0 => 1
  | 1 => 2
  | 2 => 3
  | _ => 0

/-- Incoming edge at vertex `v` on the oriented 4-vertex plaquette (`e_v : v → nextVert v`). -/
def f11BuPrevEdge (v : Fin 4) : Fin 4 :=
  match v.val with
  | 0 => 3
  | 1 => 0
  | 2 => 1
  | _ => 2

/-- Discrete `GF(3)` electric-field divergence `(div E)_v = E_{v, out} - E_{v, in} ∈ ZMod 3`. -/
def f11BuVertexDiv (E : Fin 4 → ZMod 3) (v : Fin 4) : ZMod 3 :=
  E v - E (f11BuPrevEdge v)

/-- Point charge `+1 ∈ ZMod 3` localized at vertex `pos : Fin 4`. -/
def f11BuPointCharge (pos v : Fin 4) : ZMod 3 :=
  if v = pos then 1 else 0

/-- Exact local `GF(3)` vertex Gauss-law residual `G_v = (div E)_v - (q_v - q_bg_v) ∈ ZMod 3`
    (with neutralizing static anchor `q_bg`, matching compact-manifold neutrality `∑ div E = 0`). -/
def f11BuGaussWithBg (qBg : Fin 4 → ZMod 3) (pos : Fin 4) (E : Fin 4 → ZMod 3) (v : Fin 4) :
    ZMod 3 :=
  f11BuVertexDiv E v - (f11BuPointCharge pos v - qBg v)

/-- Single-link electric-field shift `E ↦ E + δ · e_edge` in `ZMod 3`. -/
def f11BuShiftLink (E : Fin 4 → ZMod 3) (edge : Fin 4) (δ : ZMod 3) (e : Fin 4) : ZMod 3 :=
  if e = edge then E e + δ else E e

/-- Magnetic plaquette loop operator `W_p^δ` shifting all 4 plaquette links by `δ ∈ ZMod 3`. -/
def f11BuPlaqShift (E : Fin 4 → ZMod 3) (δ : ZMod 3) (e : Fin 4) : ZMod 3 :=
  E e + δ

/-- Exact `2 × 2` gauge-covariant unitary hopping gate `U_hop(α) = [[cos α, -i sin α], [-i sin α, cos α]]`
    coupling `|e, E⟩ ↔ |nextVert e, shiftLink E e (-1)⟩`. -/
noncomputable def f11BuCovHop2 (α : ℝ) (i j : Fin 2) : F11C :=
  if i = j then ⟨Real.cos α, 0⟩ else ⟨0, -Real.sin α⟩

private theorem f11bu_nextVert_eval :
    f11BuNextVert 0 = 1 ∧ f11BuNextVert 1 = 2 ∧
    f11BuNextVert 2 = 3 ∧ f11BuNextVert 3 = 0 := by
  decide

private theorem f11bu_prevEdge_eval :
    f11BuPrevEdge 0 = 3 ∧ f11BuPrevEdge 1 = 0 ∧
    f11BuPrevEdge 2 = 1 ∧ f11BuPrevEdge 3 = 2 := by
  decide

private theorem f11bu_fin4_cases (v : Fin 4) : v = 0 ∨ v = 1 ∨ v = 2 ∨ v = 3 := by
  rcases v with ⟨k, hk⟩
  cases k with
  | zero => exact Or.inl rfl
  | succ k1 =>
    cases k1 with
    | zero => exact Or.inr (Or.inl rfl)
    | succ k2 =>
      cases k2 with
      | zero => exact Or.inr (Or.inr (Or.inl rfl))
      | succ k3 =>
        cases k3 with
        | zero => exact Or.inr (Or.inr (Or.inr rfl))
        | succ _ => omega

private theorem f11bu_fin2_cases (i : Fin 2) : i = 0 ∨ i = 1 := by
  rcases i with ⟨k, hk⟩
  cases k with
  | zero => exact Or.inl rfl
  | succ k1 =>
    cases k1 with
    | zero => exact Or.inr rfl
    | succ _ => omega

/-- Headline 5 (Minimal `GF(3)` Dynamical Link-Register Extension: Unitarity, Exact Local Gauss
    Invariance & Nonzero Single-Particle Transverse Plaquette Transport):
    1. Exact compact-plaquette divergence neutrality `∑_{v : Fin 4} (div E)_v = 0 (mod 3)`.
    2. Exact local `GF(3)` Gauss-law invariance at ALL 4 vertices `v : Fin 4` under EVERY covariant
       single-particle edge hop `(e, E) ↦ (nextVert e, shiftLink E e (-1))` AND under EVERY magnetic
       plaquette operator `W_p^δ` (`E ↦ E + δ`).
    3. Exact `2 × 2` unitarity `U_hop(α)† U_hop(α) = I₂` for EVERY hopping angle `α : ℝ`.
    4. Exact physical Gauss-zero (`G_v = 0` at all 4 vertices) transverse corner transport
       `0 → 1 → 2` (horizontal edge `0`, then transverse edge `1`) from `E₀ = (0,0,0,0)` to
       `E₂ = (2,2,0,0)` with 2-step amplitude `(-i sin α)² = -sin² α` and strictly positive
       transverse transition probability `sin⁴ α > 0` for every `0 < α < π` (`= 1 / 16` at `α = π / 6`). -/
theorem thm_f11_bu_dynamical_link_minimal_extension :
    (∀ E : Fin 4 → ZMod 3, (∑ v : Fin 4, f11BuVertexDiv E v) = 0) ∧
    (∀ (qBg : Fin 4 → ZMod 3) (e : Fin 4) (E : Fin 4 → ZMod 3) (v : Fin 4),
      f11BuGaussWithBg qBg (f11BuNextVert e) (f11BuShiftLink E e (-1)) v =
        f11BuGaussWithBg qBg e E v) ∧
    (∀ (qBg : Fin 4 → ZMod 3) (pos : Fin 4) (E : Fin 4 → ZMod 3) (δ : ZMod 3) (v : Fin 4),
      f11BuGaussWithBg qBg pos (f11BuPlaqShift E δ) v = f11BuGaussWithBg qBg pos E v) ∧
    (∀ α : ℝ, F11BuIsUnitary (f11BuCovHop2 α)) ∧
    (let qAnchor := f11BuPointCharge 0
     let E0 : Fin 4 → ZMod 3 := fun _ => 0
     let E1 : Fin 4 → ZMod 3 := f11BuShiftLink E0 0 (-1)
     let E2 : Fin 4 → ZMod 3 := f11BuShiftLink E1 1 (-1)
     (∀ v : Fin 4, f11BuGaussWithBg qAnchor 0 E0 v = 0) ∧
     (∀ v : Fin 4, f11BuGaussWithBg qAnchor 1 E1 v = 0) ∧
     (∀ v : Fin 4, f11BuGaussWithBg qAnchor 2 E2 v = 0) ∧
     (∀ α : ℝ,
       f11CMul (f11BuCovHop2 α 1 0) (f11BuCovHop2 α 1 0) = ⟨-(Real.sin α ^ 2), 0⟩ ∧
       f11CNormSq (f11CMul (f11BuCovHop2 α 1 0) (f11BuCovHop2 α 1 0)) = Real.sin α ^ 4 ∧
       (0 < α → α < Real.pi →
         0 < f11CNormSq (f11CMul (f11BuCovHop2 α 1 0) (f11BuCovHop2 α 1 0)))) ∧
     f11CNormSq (f11CMul (f11BuCovHop2 (Real.pi / 6) 1 0) (f11BuCovHop2 (Real.pi / 6) 1 0)) =
       1 / 16) := by
  have hHopGauss : ∀ (qBg : Fin 4 → ZMod 3) (e : Fin 4) (E : Fin 4 → ZMod 3) (v : Fin 4),
      f11BuGaussWithBg qBg (f11BuNextVert e) (f11BuShiftLink E e (-1)) v =
        f11BuGaussWithBg qBg e E v := by
    intro qBg e E v
    rcases f11bu_fin4_cases e with rfl | rfl | rfl | rfl <;>
      rcases f11bu_fin4_cases v with rfl | rfl | rfl | rfl <;>
      simp [f11BuGaussWithBg, f11BuVertexDiv, f11BuShiftLink, f11BuPointCharge,
        f11bu_nextVert_eval.1, f11bu_nextVert_eval.2.1, f11bu_nextVert_eval.2.2.1,
        f11bu_nextVert_eval.2.2.2, f11bu_prevEdge_eval.1, f11bu_prevEdge_eval.2.1,
        f11bu_prevEdge_eval.2.2.1, f11bu_prevEdge_eval.2.2.2] <;>
      ring
  refine ⟨?_, hHopGauss, ?_, ?_, ?_⟩
  · intro E
    rw [Fin.sum_univ_four]
    unfold f11BuVertexDiv
    rw [f11bu_prevEdge_eval.1, f11bu_prevEdge_eval.2.1,
      f11bu_prevEdge_eval.2.2.1, f11bu_prevEdge_eval.2.2.2]
    ring
  · intro qBg pos E δ v
    unfold f11BuGaussWithBg f11BuVertexDiv f11BuPlaqShift
    ring
  · intro α j k
    have hTrig : Real.sin α ^ 2 + Real.cos α ^ 2 = 1 := Real.sin_sq_add_cos_sq α
    unfold f11BuMatMul f11BuMatDag f11BuMatId f11CSum
    rcases f11bu_fin2_cases j with rfl | rfl <;> rcases f11bu_fin2_cases k with rfl | rfl
    · apply f11c_ext <;>
        simp [Fin.sum_univ_two, f11BuCovHop2, f11CMul, f11CConj, f11COne] <;>
        nlinarith [hTrig]
    · apply f11c_ext <;>
        simp [Fin.sum_univ_two, f11BuCovHop2, f11CMul, f11CConj, f11CZero] <;>
        ring
    · apply f11c_ext <;>
        simp [Fin.sum_univ_two, f11BuCovHop2, f11CMul, f11CConj, f11CZero] <;>
        ring
    · apply f11c_ext <;>
        simp [Fin.sum_univ_two, f11BuCovHop2, f11CMul, f11CConj, f11COne] <;>
        nlinarith [hTrig]
  · dsimp only
    have hG0 : ∀ v : Fin 4,
        f11BuGaussWithBg (f11BuPointCharge 0) 0 (fun _ => 0) v = 0 := by
      intro v
      unfold f11BuGaussWithBg f11BuVertexDiv
      ring
    have hG1 : ∀ v : Fin 4,
        f11BuGaussWithBg (f11BuPointCharge 0) 1
          (f11BuShiftLink (fun _ => 0) 0 (-1)) v = 0 := by
      intro v
      have h := hHopGauss (f11BuPointCharge 0) 0 (fun _ => 0) v
      rw [f11bu_nextVert_eval.1] at h
      rw [h, hG0 v]
    have hG2 : ∀ v : Fin 4,
        f11BuGaussWithBg (f11BuPointCharge 0) 2
          (f11BuShiftLink (f11BuShiftLink (fun _ => 0) 0 (-1)) 1 (-1)) v = 0 := by
      intro v
      have h := hHopGauss (f11BuPointCharge 0) 1
        (f11BuShiftLink (fun _ => 0) 0 (-1)) v
      rw [f11bu_nextVert_eval.2.1] at h
      rw [h, hG1 v]
    have hAmp : ∀ α : ℝ,
        f11CMul (f11BuCovHop2 α 1 0) (f11BuCovHop2 α 1 0) = ⟨-(Real.sin α ^ 2), 0⟩ := by
      intro α
      apply f11c_ext <;>
        simp [f11BuCovHop2, f11CMul] <;>
        ring
    have hProb : ∀ α : ℝ,
        f11CNormSq (f11CMul (f11BuCovHop2 α 1 0) (f11BuCovHop2 α 1 0)) = Real.sin α ^ 4 := by
      intro α
      rw [hAmp α]
      unfold f11CNormSq
      dsimp only
      ring
    refine ⟨hG0, hG1, hG2, ?_, ?_⟩
    · intro α
      refine ⟨hAmp α, hProb α, ?_⟩
      intro hα0 hαPi
      rw [hProb α]
      exact pow_pos (Real.sin_pos_of_pos_of_lt_pi hα0 hαPi) 4
    · rw [hProb (Real.pi / 6), Real.sin_pi_div_six]
      norm_num

/-! ## Section 6 (Headline 6): Honest Tier-C Finite-Ball & Finite-Density Boundary -/

/-- A spectral test predicate depends only on finite-ball radii `r ≤ R_max`. -/
def F11BuDependsOnlyUpTo (R_max : ℕ) (P : (ℕ → ℝ) → Prop) : Prop :=
  ∀ f g : ℕ → ℝ, (∀ r : ℕ, r ≤ R_max → f r = g r) → (P f ↔ P g)

/-- Uniform spectral gap floor `Δ(r) ≥ Δ₀ > 0` across all radii `r : ℕ`. -/
def F11BuUniformlyGapped (f : ℕ → ℝ) (Δ₀ : ℝ) : Prop :=
  0 < Δ₀ ∧ ∀ r : ℕ, Δ₀ ≤ f r

/-- Emergent gapless thermodynamic limit `Δ(r) → 0` as `r → ∞`
    (modeling a string-net or dipole-condensate phase whose crossover scale exceeds `R_max`). -/
def F11BuGaplessLimit (f : ℕ → ℝ) : Prop :=
  ∀ ε : ℝ, 0 < ε → ∃ R₀ : ℕ, ∀ r : ℕ, R₀ ≤ r → |f r| < ε

/-- Concrete uniformly gapped reference spectrum `f_gapped(r) = Δ₀`. -/
def f11BuGappedSpec (Δ₀ : ℝ) : ℕ → ℝ :=
  fun _ => Δ₀

/-- Concrete thermodynamic-condensate spectrum agreeing identically with `Δ₀` on every finite ball
    `r ≤ R_max`, then closing linearly as `Δ₀ / (r - R_max + 1)` beyond `R_max`. -/
noncomputable def f11BuCondensateSpec (R_max : ℕ) (Δ₀ : ℝ) (r : ℕ) : ℝ :=
  if r ≤ R_max then Δ₀ else Δ₀ / ((r - R_max + 1 : ℕ) : ℝ)

/-- Headline 6 (Honest Tier-C Finite-Ball & Finite-Density Thermodynamic Boundary):
    1. **Finite-Ball Spectral Indistinguishability:** For EVERY finite ball cutoff `R_max : ℕ` and
       EVERY positive finite-ball gap `Δ₀ > 0`, `f11BuGappedSpec Δ₀` and
       `f11BuCondensateSpec R_max Δ₀` coincide identically on every `r ≤ R_max`, yet the former is
       uniformly gapped while the latter has an emergent gapless thermodynamic limit (`Δ(r) → 0`).
       Consequently, NO finite-ball test `P` (`F11BuDependsOnlyUpTo R_max P`) that accepts a gapped
       finite-ball spectrum can unconditionally rule out an emergent gapless thermodynamic phase
       (such as a finite-density string-net or dipole condensate) without an infinite-volume no-go theorem.
    2. **Few-Body vs Finite-Density Separation:** For EVERY fixed particle-number truncation
       `k_max : ℕ` (including `k ≤ 4`) and EVERY positive thermodynamic density `ρ > 0`, there
       exists a ball volume `V₀ : ℕ` beyond which `k_max < ρ V` for all `V ≥ V₀`: fixed-`k`
       spectral audits probe strictly zero density (`k / V → 0`) and cannot alone rule out
       finite-density (`N / V → ρ > 0`) collective phases.
    3. **Certified Tier-A Anchor:** Pairs this honest Tier-C boundary with unconditional single-particle
       line-parity separation (`l₁ ≠ l₂ ⇒ parity(l₁) ≠ parity(l₂)`) and strict `M_pair(ζ₁₈)`
       cross-line leakage (`8 / 1000 < P_cross < 1 / 100`). -/
theorem thm_f11_bu_tier_c_spin1_and_bound_state_boundary :
    (∀ (R_max : ℕ) (Δ₀ : ℝ), 0 < Δ₀ →
      (∀ r : ℕ, r ≤ R_max → f11BuGappedSpec Δ₀ r = f11BuCondensateSpec R_max Δ₀ r) ∧
      F11BuUniformlyGapped (f11BuGappedSpec Δ₀) Δ₀ ∧
      F11BuGaplessLimit (f11BuCondensateSpec R_max Δ₀) ∧
      (∀ P : (ℕ → ℝ) → Prop,
        F11BuDependsOnlyUpTo R_max P →
        P (f11BuGappedSpec Δ₀) →
        ¬ (∀ f : ℕ → ℝ, P f → ¬ F11BuGaplessLimit f))) ∧
    (∀ (k_max : ℕ) (ρ : ℝ), 0 < ρ →
      ∃ V₀ : ℕ, ∀ V : ℕ, V₀ ≤ V → (k_max : ℝ) < ρ * (V : ℝ)) ∧
    ((8 / 1000 : ℝ) < f11BuMPairCrossProb (Real.pi / 9) ∧
     f11BuMPairCrossProb (Real.pi / 9) < (1 / 100 : ℝ)) := by
  refine ⟨?_, ?_,
    ⟨thm_f11_bu_mpair_cross_line_scattering_defect.2.1.2.2.2.2.1,
     thm_f11_bu_mpair_cross_line_scattering_defect.2.1.2.2.2.2.2.1⟩⟩
  · intro R_max Δ₀ hΔ₀
    have hAgree : ∀ r : ℕ, r ≤ R_max → f11BuGappedSpec Δ₀ r = f11BuCondensateSpec R_max Δ₀ r := by
      intro r hr
      unfold f11BuGappedSpec f11BuCondensateSpec
      rw [ite_eq_left hr]
    have hGapped : F11BuUniformlyGapped (f11BuGappedSpec Δ₀) Δ₀ :=
      ⟨hΔ₀, fun _ => le_refl Δ₀⟩
    have hGapless : F11BuGaplessLimit (f11BuCondensateSpec R_max Δ₀) := by
      intro ε hε
      rcases exists_nat_gt (Δ₀ / ε) with ⟨N, hN⟩
      refine ⟨R_max + N + 1, ?_⟩
      intro r hr
      have hNotLe : ¬ (r ≤ R_max) := by omega
      unfold f11BuCondensateSpec
      rw [ite_eq_right hNotLe]
      have hNatGt : N < r - R_max + 1 := by omega
      have hDenGt : (N : ℝ) < ((r - R_max + 1 : ℕ) : ℝ) := by exact_mod_cast hNatGt
      have hDenPos : (0 : ℝ) < ((r - R_max + 1 : ℕ) : ℝ) := Nat.cast_pos.mpr (by omega)
      have hValPos : 0 < Δ₀ / ((r - R_max + 1 : ℕ) : ℝ) := div_pos hΔ₀ hDenPos
      rw [abs_of_pos hValPos, div_lt_iff₀ hDenPos]
      have hStep1 : Δ₀ < (N : ℝ) * ε := (div_lt_iff₀ hε).mp hN
      have hStep2 : (N : ℝ) * ε < ((r - R_max + 1 : ℕ) : ℝ) * ε :=
        mul_lt_mul_of_pos_right hDenGt hε
      linarith
    refine ⟨hAgree, hGapped, hGapless, ?_⟩
    intro P hDep hPG hRuleOut
    have hPC : P (f11BuCondensateSpec R_max Δ₀) :=
      (hDep (f11BuGappedSpec Δ₀) (f11BuCondensateSpec R_max Δ₀) hAgree).mp hPG
    exact hRuleOut (f11BuCondensateSpec R_max Δ₀) hPC hGapless
  · intro k_max ρ hρ
    rcases exists_nat_gt ((k_max : ℝ) / ρ) with ⟨V₀, hV₀⟩
    refine ⟨V₀, ?_⟩
    intro V hV
    have hVLe : (V₀ : ℝ) ≤ (V : ℝ) := Nat.cast_le.mpr hV
    have hStep1 : (k_max : ℝ) < (V₀ : ℝ) * ρ := (div_lt_iff₀ hρ).mp hV₀
    have hStep2 : (V₀ : ℝ) * ρ ≤ (V : ℝ) * ρ := mul_le_mul_of_nonneg_right hVLe (le_of_lt hρ)
    linarith

end Frontier11
end Vibe
end
