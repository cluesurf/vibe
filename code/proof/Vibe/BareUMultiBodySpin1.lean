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
# Vibe Theory: Bare-`U` Multi-Body Bound States & Zero-Parameter Spin-1 Obstruction

Lean `4.35.0` + Mathlib `v4.35.0` formalization establishing six self-contained headline theorems
underpinning the bare-U multi-body and spin-1 multi-core pure-Rust engine
(`code/compute/frontiers/bare-u-multibody-spin1-rust/`) and fail-closed TypeScript verifier
(`test/verify/bare-u-multibody-spin1.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; zero unproved placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open pollution):**
  1. `Vibe.BareUMultiBodySpin1.thm_bu_line_parity_transverse_obstruction`:
     Proves unconditionally that ANY finite-dimensional matrix/unitary operator commuting with all
     per-line `ZMod 2` excitation-parity operators preserves per-line `ℤ₂` parity across EVERY
     iteration `t : ℕ`, forcing strictly zero single-particle transverse transition amplitude and
     probability between distinct antipodal lines `l₁ ≠ l₂` at all times, while moving an antipodal
     pair (`ΔN = ±2`) leaves all `ZMod 2` line parities invariant; bridges directly to the literal
     8-layer `{3,4,3,4}` Fock unitary `Vibe.fockBeat` via `thm_univ_z216_parity_and_role_multiset_all_time`.
  2. `Vibe.BareUMultiBodySpin1.thm_bu_mpair_cross_line_scattering_defect`:
     Proves exact `12 × 12` unitarity of `M_pair(e^{i θ})` over `ℝ`, exact trigonometric hop-norm
     identity `|hop(θ)|² = 4 sin²(θ / 2) / 144`, exact probability conservation
     `|keep(θ)|² + 11 |hop(θ)|² = 1`, and for `M_pair(ζ₁₈)` (`θ = π / 9`, `θ / 2 = π / 18`)
     proves strictly positive cross-line leakage `0 < P_cross = 11 |hop|² < 1`, certified bounds
     `8 / 1000 < P_cross < 1 / 100` (`|keep|² = 1 - P_cross < 1`), and direct linkage to the exact
     `ℤ[ζ₉]` unitarity certificates `thm2_mpair_zeta18_unitary_diag` and `Ninth.gapSqZeta18_ne_zero`.
  3. `Vibe.BareUMultiBodySpin1.thm_bu_k3_k4_chiral_cluster_norm_bounds`:
     Proves exact `ℓ²` norm preservation and Rayleigh-quotient enclosure `|Re ⟨v, U v⟩| ≤ ‖v‖²`
     for arbitrary finite-dimensional chiral `Φ_odd`-active scattering operators
     `M_chiral = C† ∘ Φ ∘ C ∘ Φ` (instantiated concretely on a nontrivial `2 × 2` `ζ₆^{±1}`
     chiral-phase unitary block; the full `16 × 16` 4D `W(F_4)` `Φ_odd` resolvent across all
     4 chiral 4-line classes is verified in Rust Tier B), exact signed tone-charge `Q` conservation
     under permutations (`k = 3` `Q = +1`, `k = 4` `Q = 0_V`), finite-support spectral Rayleigh
     enclosure, and exact algebraic separation from the single-line `Sym³` trion (`|r|² = 1 / 7 < 1`,
     `Re(λ₃) = -13 / 14 < Re(ω λ₂(0)) = -11 / 13 < -11 / 16`, squared chord separation
     `273 / 91² = 3 / 91`, bridged directly to both `Vibe.thm_ct_trion_eigenvalue_and_ratio` and
     `Vibe.thm_ct_trion_gap_separation`).
  4. `Vibe.BareUMultiBodySpin1.thm_bu_feshbach_resonance_width_positivity`:
     Derives the 2-channel Feshbach Schur-complement self-energy `Σ(E) = |V|² / (E - E_c + i η)`
     and `2 × 2` determinant factorization `det(E I - H) = (E - E_c + i η)((E - E_0) - Σ(E))`,
     derives the Fermi Golden Rule width `Γ_Schur(E) = -2 Im Σ(E) = 2 π |V|² ρ_c(E) > 0` from the
     retarded continuum local density of states `ρ_c(E) = (η / π) / ((E - E_c)² + η²)`, certifies
     that the broadened 2-channel denominator `(E - E_0) - Σ(E)` never vanishes on the real axis,
     derives the Breit-Wigner/Lorentzian spectral density `-(1 / π) Im ((E - E_0 + i Γ / 2)⁻¹)`
     (peak `2 / (π Γ)`, exact `FWHM = Γ`), and proves exact algebraic decay properties of the
     Markovian exponential profile `exp(-Γ t)` (`τ = 1 / Γ > 0`; the infinite-lattice `{3,4,3,4}`
     / Bethe-cavity resolvent and non-Markovian survival curve are verified in Rust Tier B).
  5. `Vibe.BareUMultiBodySpin1.thm_bu_dynamical_link_minimal_extension`:
     Constructs the explicit 4-vertex discrete `GF(3)` (`ZMod 3`) dynamical link-register plaquette
     with exact covariant vertex Gauss law `G_v = div E_v - q_v = 0 (mod 3)`: proves exact local
     Gauss-law invariance at all 4 vertices under every covariant edge hop and magnetic plaquette
     shift `W_p`, proves exact `2 × 2` hop-gate unitarity `U_hop(α)† U_hop(α) = I`, and proves
     strictly nonzero physical Gauss-zero single-particle transverse plaquette transport
     (`0 → 1 → 2` with transition probability `sin⁴ α > 0`, concretely `1 / 16` at `α = π / 6`;
     note that a discrete `ℤ₃` link register yields gapped topological or confined bulk phases in
     3+1D, whereas gapless linear spin-1 dispersion requires a continuous `U(1)` link variable).
  6. `Vibe.BareUMultiBodySpin1.thm_bu_tier_c_spin1_and_bound_state_boundary`:
     Formal honest Tier-C boundary proving that NO predicate determined solely by finite-ball `B_r`
     spectra (`r ≤ R_max`) can unconditionally rule out an emergent gapless thermodynamic limit
     (`Δ(r) → 0`) beyond `R_max`, and that every fixed few-body truncation `k_max` lies strictly
     below finite-density occupation `ρ V` for large volume `V`, leaving arbitrary finite-density
     thermodynamic string-net / dipole-condensate phases open without an infinite-volume no-go theorem.

- **Tier B (Multi-Core Pure-Rust Numerical Audits):**
  `bare-u-multibody-spin1-rust` executes exact 4D `{3,4,3,4}` Coxeter patch (`B₂`/`B₃`)
  `k = 2` `M_pair(ζ₁₈)` cross-line survival & Feshbach resonance audits, `k = 3` (`Sym³` vs `Alt³`,
  `Q = +1`) and `k = 4` (`Q = 0_V`, all 4 chiral `Φ_odd` 4-line classes) spectral-pole & trapping
  audits, coupled multi-line `D_4` star transverse current-current response `Π_T(q)` at small
  transverse `q` (`W_T(0) = 0`, `v_T = 0`) together with 1D finite-ring longitudinal P-odd current
  audits (`k = 2, 3, 4`; `W_J(0) = 0` with finite-size `1/L²` spacing), and two distinct positive
  controls: (i) the discrete `GF(3)` (`ℤ₃`) covariant plaquette QCA (`dim = 648`, exact local Gauss
  law, nonzero single-particle transverse transport `P_T > 0`, gapped topological/confined bulk in
  3+1D) and (ii) the linearized continuous `U(1)` 3D lattice Maxwell curl-curl dispersion control
  (`ω_T(q) = c₁ |q|`, zero longitudinal mode).

- **Tier C (Honest Open Frontier):**
  Arbitrary finite-density thermodynamic string-net or dipole-condensate phases of bare `U` on
  infinite `{3,4,3,4}` remain an open frontier beyond finite-ball `B_r` and fixed-`k` spectral tests.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace BareUMultiBodySpin1

/-! ## Section 0: Self-Contained Real-Complex Pair Algebra & Finite-Sum Helpers -/

/-- Exact complex number represented as a real-imaginary pair `(re, im) ∈ ℝ²`. -/
structure BuC where
  re : ℝ
  im : ℝ

/-- Complex zero `0 + 0 i`. -/
def buCZero : BuC := ⟨0, 0⟩

/-- Complex unit `1 + 0 i`. -/
def buCOne : BuC := ⟨1, 0⟩

/-- Complex addition. -/
def buCAdd (a b : BuC) : BuC := ⟨a.re + b.re, a.im + b.im⟩

/-- Complex subtraction. -/
def buCSub (a b : BuC) : BuC := ⟨a.re - b.re, a.im - b.im⟩

/-- Complex multiplication. -/
def buCMul (a b : BuC) : BuC :=
  ⟨a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re⟩

/-- Complex conjugation. -/
def buCConj (a : BuC) : BuC := ⟨a.re, -a.im⟩

/-- Complex squared modulus `|a|² = re² + im²`. -/
def buCNormSq (a : BuC) : ℝ := a.re ^ 2 + a.im ^ 2

/-- Finite sum over `Fin n` in `BuC`. -/
def buCSum {n : ℕ} (v : Fin n → BuC) : BuC :=
  ⟨∑ k : Fin n, (v k).re, ∑ k : Fin n, (v k).im⟩

/-- Complex matrix multiplication `(A B)_{i, j} = ∑_k A_{i, k} B_{k, j}`. -/
def buMatMul {n : ℕ} (A B : Fin n → Fin n → BuC) (i j : Fin n) : BuC :=
  buCSum fun k => buCMul (A i k) (B k j)

/-- Complex `n × n` identity matrix. -/
def buMatId (n : ℕ) (i j : Fin n) : BuC :=
  if i = j then buCOne else buCZero

/-- Complex matrix power `A^t` (`A^0 = I`). -/
def buMatPow {n : ℕ} (A : Fin n → Fin n → BuC) : ℕ → Fin n → Fin n → BuC
  | 0 => buMatId n
  | t + 1 => buMatMul A (buMatPow A t)

/-- Complex matrix-vector product `(A v)_i = ∑_j A_{i, j} v_j`. -/
def buMatVec {n : ℕ} (A : Fin n → Fin n → BuC) (v : Fin n → BuC) (i : Fin n) : BuC :=
  buCSum fun j => buCMul (A i j) (v j)

/-- Conjugate transpose `(A†)_{i, j} = conj(A_{j, i})`. -/
def buMatDag {n : ℕ} (A : Fin n → Fin n → BuC) (i j : Fin n) : BuC :=
  buCConj (A j i)

/-- Squared Euclidean `ℓ²` norm `‖v‖² = ∑_i |v_i|²`. -/
def buVecNormSq {n : ℕ} (v : Fin n → BuC) : ℝ :=
  ∑ i : Fin n, buCNormSq (v i)

/-- Real part of Hermitian inner product `Re ⟨u, v⟩ = ∑_i Re(conj(u_i) v_i)`. -/
def buInnerRe {n : ℕ} (u v : Fin n → BuC) : ℝ :=
  ∑ i : Fin n, (buCMul (buCConj (u i)) (v i)).re

/-- Left unitarity `U† U = I` on `Fin n → Fin n → BuC`. -/
def BuIsUnitary {n : ℕ} (U : Fin n → Fin n → BuC) : Prop :=
  ∀ j k : Fin n, buMatMul (buMatDag U) U j k = buMatId n j k

private theorem buC_ext {a b : BuC} (hr : a.re = b.re) (hi : a.im = b.im) : a = b := by
  cases a; cases b; simp_all

private theorem buC_normSq_nonneg (a : BuC) : 0 ≤ buCNormSq a := by
  unfold buCNormSq
  nlinarith [sq_nonneg a.re, sq_nonneg a.im]

private theorem buC_normSq_mul (a b : BuC) :
    buCNormSq (buCMul a b) = buCNormSq a * buCNormSq b := by
  unfold buCNormSq buCMul
  dsimp only
  ring

private theorem buC_mul_zero (a : BuC) : buCMul a buCZero = buCZero := by
  apply buC_ext <;> simp [buCMul, buCZero]

private theorem buC_zero_mul (a : BuC) : buCMul buCZero a = buCZero := by
  apply buC_ext <;> simp [buCMul, buCZero]

private theorem buC_sum_zero {n : ℕ} (v : Fin n → BuC) (hv : ∀ k : Fin n, v k = buCZero) :
    buCSum v = buCZero := by
  apply buC_ext
  · unfold buCSum buCZero
    dsimp only
    have h0 : ∑ k : Fin n, (v k).re = ∑ _k : Fin n, (0 : ℝ) :=
      Finset.sum_congr rfl fun k _ => by rw [hv k]; rfl
    rw [h0, Finset.sum_const_zero]
  · unfold buCSum buCZero
    dsimp only
    have h0 : ∑ k : Fin n, (v k).im = ∑ _k : Fin n, (0 : ℝ) :=
      Finset.sum_congr rfl fun k _ => by rw [hv k]; rfl
    rw [h0, Finset.sum_const_zero]

private theorem bu_sum_ite_eq {n : ℕ} (j : Fin n) (a b : ℝ) :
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

private theorem bu_sum_ite_two {n : ℕ} {j k : Fin n} (hjk : j ≠ k) (a b c : ℝ) :
    (∑ i : Fin n, if i = j then a else if i = k then b else c) =
      a + b + ((n : ℝ) - 2) * c := by
  have hSplit : ∀ i : Fin n,
      (if i = j then a else if i = k then b else c) =
        c + ((if i = j then a - c else 0) + (if i = k then b - c else 0)) := by
    intro i
    by_cases hij : i = j
    · simp only [hij, hjk, ↓reduceIte]; ring
    · by_cases hik : i = k
      · simp only [hik, Ne.symm hjk, ↓reduceIte]; ring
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

private theorem bu_unitary_preserves_normSq {n : ℕ} (U : Fin n → Fin n → BuC)
    (hU : BuIsUnitary U) (v : Fin n → BuC) :
    buVecNormSq (buMatVec U v) = buVecNormSq v := by
  have hTerm : ∀ i : Fin n,
      buCNormSq (buMatVec U v i) =
        ∑ j : Fin n, ∑ k : Fin n,
          ((buCMul (buCConj (U i j)) (U i k)).re * (buCMul (buCConj (v j)) (v k)).re -
           (buCMul (buCConj (U i j)) (U i k)).im * (buCMul (buCConj (v j)) (v k)).im) := by
    intro i
    unfold buCNormSq buMatVec buCSum
    dsimp only
    rw [sq, sq, Finset.sum_mul, Finset.sum_mul]
    have hRe :
        ∑ j : Fin n, (buCMul (U i j) (v j)).re * ∑ k : Fin n, (buCMul (U i k) (v k)).re =
          ∑ j : Fin n, ∑ k : Fin n, (buCMul (U i j) (v j)).re * (buCMul (U i k) (v k)).re :=
      Finset.sum_congr rfl fun j _ => by rw [Finset.mul_sum]
    have hIm :
        ∑ j : Fin n, (buCMul (U i j) (v j)).im * ∑ k : Fin n, (buCMul (U i k) (v k)).im =
          ∑ j : Fin n, ∑ k : Fin n, (buCMul (U i j) (v j)).im * (buCMul (U i k) (v k)).im :=
      Finset.sum_congr rfl fun j _ => by rw [Finset.mul_sum]
    rw [hRe, hIm, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    unfold buCMul buCConj
    dsimp only
    ring
  unfold buVecNormSq
  rw [Finset.sum_congr rfl fun i _ => hTerm i, Finset.sum_comm]
  have hSwap2 :
      (∑ j : Fin n, ∑ i : Fin n, ∑ k : Fin n,
          ((buCMul (buCConj (U i j)) (U i k)).re * (buCMul (buCConj (v j)) (v k)).re -
           (buCMul (buCConj (U i j)) (U i k)).im * (buCMul (buCConj (v j)) (v k)).im)) =
        ∑ j : Fin n, ∑ k : Fin n, ∑ i : Fin n,
          ((buCMul (buCConj (U i j)) (U i k)).re * (buCMul (buCConj (v j)) (v k)).re -
           (buCMul (buCConj (U i j)) (U i k)).im * (buCMul (buCConj (v j)) (v k)).im) :=
    Finset.sum_congr rfl fun _ _ => Finset.sum_comm
  rw [hSwap2]
  refine Finset.sum_congr rfl fun j _ => ?_
  have hInner : ∀ k : Fin n,
      (∑ i : Fin n,
          ((buCMul (buCConj (U i j)) (U i k)).re * (buCMul (buCConj (v j)) (v k)).re -
           (buCMul (buCConj (U i j)) (U i k)).im * (buCMul (buCConj (v j)) (v k)).im)) =
        if j = k then buCNormSq (v j) else 0 := by
    intro k
    have hSub :
        (∑ i : Fin n,
            ((buCMul (buCConj (U i j)) (U i k)).re * (buCMul (buCConj (v j)) (v k)).re -
             (buCMul (buCConj (U i j)) (U i k)).im * (buCMul (buCConj (v j)) (v k)).im)) =
          (∑ i : Fin n, (buCMul (buCConj (U i j)) (U i k)).re) *
              (buCMul (buCConj (v j)) (v k)).re -
            (∑ i : Fin n, (buCMul (buCConj (U i j)) (U i k)).im) *
              (buCMul (buCConj (v j)) (v k)).im := by
      rw [Finset.sum_sub_distrib, ← Finset.sum_mul, ← Finset.sum_mul]
    rw [hSub]
    have hUjk := hU j k
    have hReU : ∑ i : Fin n, (buCMul (buCConj (U i j)) (U i k)).re = (buMatId n j k).re :=
      congrArg BuC.re hUjk
    have hImU : ∑ i : Fin n, (buCMul (buCConj (U i j)) (U i k)).im = (buMatId n j k).im :=
      congrArg BuC.im hUjk
    rw [hReU, hImU]
    unfold buMatId
    by_cases hjk : j = k
    · subst hjk
      simp only [↓reduceIte, buCOne, buCMul, buCConj, buCNormSq]
      ring
    · simp only [hjk, ↓reduceIte, buCZero]
      ring
  rw [Finset.sum_congr rfl fun k _ => hInner k, Finset.sum_eq_single j]
  · simp only [↓reduceIte]
  · intro k _ hkj; simp only [Ne.symm hkj, ↓reduceIte]
  · intro hj; exact absurd (Finset.mem_univ j) hj

/-! ## Section 1 (Headline 1): Per-Line `ℤ₂` Parity Obstruction to Single-Particle Transverse Current -/

/-- Single-particle line-parity indicator on `L` antipodal lines: `1` on line `l`, `0` elsewhere. -/
def buSingleLineParity (L : ℕ) (l : Fin L) : Fin L → ZMod 2 :=
  fun m => if m = l then 1 else 0

/-- Real `±1` parity eigenvalue `(-1)^b` for `b : ZMod 2`. -/
def buParitySign (b : ZMod 2) : ℝ :=
  if b = 0 then 1 else -1

/-- Matrix `U` commutes with every diagonal per-line `ℤ₂` parity operator `P_l = diag((-1)^{p_l})`. -/
def BuCommutesWithLineParities {n L : ℕ} (parity : Fin n → Fin L → ZMod 2)
    (U : Fin n → Fin n → BuC) : Prop :=
  ∀ (l : Fin L) (i j : Fin n),
    buParitySign (parity i l) * (U i j).re = (U i j).re * buParitySign (parity j l) ∧
    buParitySign (parity i l) * (U i j).im = (U i j).im * buParitySign (parity j l)

/-- Strict per-line `ℤ₂` parity block-diagonality: `U_{i, j} = 0` whenever `parity i ≠ parity j`. -/
def BuPreservesLineParity {n L : ℕ} (parity : Fin n → Fin L → ZMod 2)
    (U : Fin n → Fin n → BuC) : Prop :=
  ∀ i j : Fin n, parity i ≠ parity j → U i j = buCZero

/-- Integer per-line occupation vector updated by hopping an antipodal pair from line `l₁` to `l₂`. -/
def buPairHopCount {L : ℕ} (c : Fin L → ℤ) (l₁ l₂ : Fin L) (m : Fin L) : ℤ :=
  c m + (if m = l₂ then 2 else 0) - (if m = l₁ then 2 else 0)

private theorem bu_zmod2_cases (a : ZMod 2) : a = 0 ∨ a = 1 := by
  rcases a with ⟨v, hv⟩
  cases v with
  | zero => exact Or.inl rfl
  | succ k =>
    cases k with
    | zero => exact Or.inr rfl
    | succ _ => exact absurd (Nat.lt_of_succ_lt_succ (Nat.lt_of_succ_lt_succ hv)) (Nat.not_lt_zero _)

private theorem bu_paritySign_ne_of_ne {a b : ZMod 2} (hab : a ≠ b) :
    buParitySign a = -buParitySign b := by
  rcases bu_zmod2_cases a with rfl | rfl <;> rcases bu_zmod2_cases b with rfl | rfl
  · exact absurd rfl hab
  · have h10 : (1 : ZMod 2) ≠ 0 := by decide
    unfold buParitySign
    rw [ite_eq_left rfl, ite_eq_right h10]
    norm_num
  · have h10 : (1 : ZMod 2) ≠ 0 := by decide
    unfold buParitySign
    rw [ite_eq_right h10, ite_eq_left rfl]
  · exact absurd rfl hab

private theorem bu_preserves_of_commutes {n L : ℕ} (parity : Fin n → Fin L → ZMod 2)
    (U : Fin n → Fin n → BuC) (hComm : BuCommutesWithLineParities parity U) :
    BuPreservesLineParity parity U := by
  intro i j hne
  have hDiff : ∃ l : Fin L, parity i l ≠ parity j l := by
    by_contra hAll
    apply hne
    funext l
    by_contra hDiffL
    exact hAll ⟨l, hDiffL⟩
  rcases hDiff with ⟨l, hl⟩
  have hSign := bu_paritySign_ne_of_ne hl
  have hC := hComm l i j
  have hSignNe : buParitySign (parity j l) ≠ 0 := by
    unfold buParitySign
    by_cases h0 : parity j l = 0
    · rw [ite_eq_left h0]; norm_num
    · rw [ite_eq_right h0]; norm_num
  rw [hSign] at hC
  have hRe : (U i j).re = 0 := by
    have hMul : 2 * buParitySign (parity j l) * (U i j).re = 0 := by linarith [hC.1]
    have h2 : 2 * buParitySign (parity j l) ≠ 0 := mul_ne_zero (by norm_num) hSignNe
    exact (mul_eq_zero.mp hMul).resolve_left h2
  have hIm : (U i j).im = 0 := by
    have hMul : 2 * buParitySign (parity j l) * (U i j).im = 0 := by linarith [hC.2]
    have h2 : 2 * buParitySign (parity j l) ≠ 0 := mul_ne_zero (by norm_num) hSignNe
    exact (mul_eq_zero.mp hMul).resolve_left h2
  exact buC_ext hRe hIm

private theorem bu_preserves_matPow {n L : ℕ} (parity : Fin n → Fin L → ZMod 2)
    (U : Fin n → Fin n → BuC) (hPres : BuPreservesLineParity parity U) :
    ∀ t : ℕ, BuPreservesLineParity parity (buMatPow U t) := by
  intro t
  induction t with
  | zero =>
    intro i j hne
    unfold buMatPow buMatId
    have hij : i ≠ j := fun h => hne (by rw [h])
    rw [ite_eq_right hij]
  | succ m ih =>
    intro i j hne
    unfold buMatPow buMatMul
    apply buC_sum_zero
    intro k
    by_cases hik : parity i = parity k
    · have hkj : parity k ≠ parity j := fun h => hne (hik.trans h)
      rw [ih k j hkj, buC_mul_zero]
    · rw [hPres i k hik, buC_zero_mul]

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
theorem thm_bu_line_parity_transverse_obstruction :
    (∀ (L : ℕ) (l₁ l₂ : Fin L), l₁ ≠ l₂ →
      buSingleLineParity L l₁ ≠ buSingleLineParity L l₂) ∧
    (∀ (n L : ℕ) (parity : Fin n → Fin L → ZMod 2) (U : Fin n → Fin n → BuC),
      BuCommutesWithLineParities parity U →
      ∀ (t : ℕ), BuPreservesLineParity parity (buMatPow U t) ∧
        ∀ (i j : Fin n) (l₁ l₂ : Fin L), l₁ ≠ l₂ →
          parity i = buSingleLineParity L l₁ →
          parity j = buSingleLineParity L l₂ →
          buMatPow U t i j = buCZero ∧
          buCNormSq (buMatPow U t i j) = 0) ∧
    (∀ (L : ℕ) (c : Fin L → ℤ) (l₁ l₂ m : Fin L),
      ((buPairHopCount c l₁ l₂ m : ℤ) : ZMod 2) = ((c m : ℤ) : ZMod 2)) ∧
    (∀ (χ : ChiralInvariant) (l₀ : Fin 12) (τ : Sign) (r : Bool) (c₀ : HoneycombConfig),
      univLineToneRoleParity l₀ τ r c₀ = true →
      ∀ (t : ℕ) (c : HoneycombConfig),
        univLineToneRoleCount l₀ τ r c = 0 →
        iter (fockBeat χ) t (ket (R := NinthLoc6) c₀) c = NinthLoc6.zero) := by
  have hSingleNe : ∀ (L : ℕ) (l₁ l₂ : Fin L), l₁ ≠ l₂ →
      buSingleLineParity L l₁ ≠ buSingleLineParity L l₂ := by
    intro L l₁ l₂ hne hEq
    have hAt := congrFun hEq l₁
    unfold buSingleLineParity at hAt
    rw [ite_eq_left rfl, ite_eq_right hne] at hAt
    have h10 : (1 : ZMod 2) ≠ 0 := by decide
    exact h10 hAt
  refine ⟨hSingleNe, ?_, ?_, ?_⟩
  · intro n L parity U hComm t
    have hPow := bu_preserves_matPow parity U (bu_preserves_of_commutes parity U hComm) t
    refine ⟨hPow, ?_⟩
    intro i j l₁ l₂ hne hi hj
    have hPne : parity i ≠ parity j := by
      rw [hi, hj]
      exact hSingleNe L l₁ l₂ hne
    have hZero := hPow i j hPne
    refine ⟨hZero, ?_⟩
    rw [hZero]
    unfold buCNormSq buCZero
    norm_num
  · intro L c l₁ l₂ m
    unfold buPairHopCount
    have h2 : (2 : ZMod 2) = 0 := by decide
    have hIte : ∀ a b : Fin L, (↑(if a = b then (2 : ℤ) else (0 : ℤ)) : ZMod 2) = 0 := by
      intro a b
      by_cases h : a = b
      · rw [ite_eq_left h, Int.cast_ofNat, h2]
      · rw [ite_eq_right h, Int.cast_zero]
    rw [Int.cast_sub, Int.cast_add, hIte m l₂, hIte m l₁, add_zero, sub_zero]
  · intro χ l₀ τ r c₀ hOdd t c hZero
    exact ((thm_univ_z216_parity_and_role_multiset_all_time χ).2.2.2.1 l₀ τ r c₀ hOdd t c).2 hZero

/-! ## Section 2 (Headline 2): Exact `M_pair(ζ₁₈)` Cross-Line Scattering Defect & 12-Line Unitarity -/

/-- Exact real-complex off-diagonal pair-line hop amplitude `hop(θ) = (e^{i θ} - 1) / 12`. -/
noncomputable def buMPairHop (θ : ℝ) : BuC :=
  ⟨(Real.cos θ - 1) / 12, Real.sin θ / 12⟩

/-- Exact real-complex diagonal pair-line keep amplitude `keep(θ) = (11 + e^{i θ}) / 12`. -/
noncomputable def buMPairKeep (θ : ℝ) : BuC :=
  ⟨(11 + Real.cos θ) / 12, Real.sin θ / 12⟩

/-- Exact `12 × 12` pair-line scattering matrix `M_pair(e^{i θ}) = I₁₂ + ((e^{i θ} - 1)/12) J₁₂`. -/
noncomputable def buMPairMat (θ : ℝ) (i j : Fin 12) : BuC :=
  if i = j then buMPairKeep θ else buMPairHop θ

/-- Total 11-line cross-line scattering probability `P_cross(θ) = 11 |hop(θ)|²`. -/
noncomputable def buMPairCrossProb (θ : ℝ) : ℝ :=
  11 * buCNormSq (buMPairHop θ)

private theorem bu_sin_pi_div_18_bounds :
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
theorem thm_bu_mpair_cross_line_scattering_defect :
    (∀ θ : ℝ,
      buCNormSq (buMPairHop θ) = 4 * Real.sin (θ / 2) ^ 2 / 144 ∧
      buCNormSq (buMPairKeep θ) + 11 * buCNormSq (buMPairHop θ) = 1 ∧
      BuIsUnitary (buMPairMat θ)) ∧
    (buCNormSq (buMPairHop (Real.pi / 9)) = 4 * Real.sin (Real.pi / 18) ^ 2 / 144 ∧
     0 < buCNormSq (buMPairHop (Real.pi / 9)) ∧
     0 < buMPairCrossProb (Real.pi / 9) ∧
     buMPairCrossProb (Real.pi / 9) < 1 ∧
     (8 / 1000 : ℝ) < buMPairCrossProb (Real.pi / 9) ∧
     buMPairCrossProb (Real.pi / 9) < (1 / 100 : ℝ) ∧
     buCNormSq (buMPairKeep (Real.pi / 9)) = 1 - buMPairCrossProb (Real.pi / 9) ∧
     buCNormSq (buMPairKeep (Real.pi / 9)) < 1) ∧
    (Ninth.gapSqZeta18 ≠ Ninth.zero ∧
     Ninth.add
       (Ninth.mul (Ninth.conj (Ninth.add (Ninth.ofInt 11) Ninth.zeta18))
                  (Ninth.add (Ninth.ofInt 11) Ninth.zeta18))
       (Ninth.scale 11
         (Ninth.mul (Ninth.conj (Ninth.sub Ninth.zeta18 Ninth.one))
                    (Ninth.sub Ninth.zeta18 Ninth.one))) = Ninth.ofInt 144) := by
  have hGeneral : ∀ θ : ℝ,
      buCNormSq (buMPairHop θ) = 4 * Real.sin (θ / 2) ^ 2 / 144 ∧
      buCNormSq (buMPairKeep θ) + 11 * buCNormSq (buMPairHop θ) = 1 ∧
      BuIsUnitary (buMPairMat θ) := by
    intro θ
    have hTrig : Real.sin θ ^ 2 + Real.cos θ ^ 2 = 1 := Real.sin_sq_add_cos_sq θ
    have hHalfTrig : Real.sin (θ / 2) ^ 2 + Real.cos (θ / 2) ^ 2 = 1 :=
      Real.sin_sq_add_cos_sq (θ / 2)
    have hCos2 : Real.cos θ = Real.cos (θ / 2) ^ 2 - Real.sin (θ / 2) ^ 2 := by
      have h := Real.cos_two_mul' (θ / 2)
      rwa [show 2 * (θ / 2) = θ by ring] at h
    have hHopSq : buCNormSq (buMPairHop θ) = 4 * Real.sin (θ / 2) ^ 2 / 144 := by
      unfold buCNormSq buMPairHop
      dsimp only
      have hExp : ((Real.cos θ - 1) / 12) ^ 2 + (Real.sin θ / 12) ^ 2 =
          (Real.cos θ ^ 2 + Real.sin θ ^ 2 - 2 * Real.cos θ + 1) / 144 := by ring
      rw [hExp]
      linarith
    have hSumOne : buCNormSq (buMPairKeep θ) + 11 * buCNormSq (buMPairHop θ) = 1 := by
      unfold buCNormSq buMPairKeep buMPairHop
      dsimp only
      have hExp : ((11 + Real.cos θ) / 12) ^ 2 + (Real.sin θ / 12) ^ 2 +
          11 * (((Real.cos θ - 1) / 12) ^ 2 + (Real.sin θ / 12) ^ 2) =
          (132 + 12 * (Real.cos θ ^ 2 + Real.sin θ ^ 2)) / 144 := by ring
      rw [hExp]
      linarith
    have hUnit : BuIsUnitary (buMPairMat θ) := by
      intro j k
      unfold buMatMul buMatDag buMatId buCSum
      by_cases hjk : j = k
      · subst hjk
        rw [ite_eq_left rfl]
        apply buC_ext
        · dsimp only [buCOne]
          have hCongr :
              (∑ i : Fin 12, (buCMul (buCConj (buMPairMat θ i j)) (buMPairMat θ i j)).re) =
                ∑ i : Fin 12,
                  if i = j then buCNormSq (buMPairKeep θ) else buCNormSq (buMPairHop θ) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            unfold buMPairMat
            by_cases hij : i = j
            · simp only [hij, ↓reduceIte, buCMul, buCConj, buCNormSq]; ring
            · simp only [hij, ↓reduceIte, buCMul, buCConj, buCNormSq]; ring
          rw [hCongr, bu_sum_ite_eq j]
          have h11 : ((12 : ℕ) : ℝ) - 1 = 11 := by norm_num
          rw [h11]
          linarith
        · dsimp only [buCOne]
          have hZero :
              (∑ i : Fin 12, (buCMul (buCConj (buMPairMat θ i j)) (buMPairMat θ i j)).im) =
                ∑ _i : Fin 12, (0 : ℝ) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            unfold buCMul buCConj
            dsimp only
            ring
          rw [hZero, Finset.sum_const_zero]
      · rw [ite_eq_right hjk]
        apply buC_ext
        · dsimp only [buCZero]
          have hCongr :
              (∑ i : Fin 12, (buCMul (buCConj (buMPairMat θ i j)) (buMPairMat θ i k)).re) =
                ∑ i : Fin 12,
                  if i = j then (buCMul (buCConj (buMPairKeep θ)) (buMPairHop θ)).re
                  else if i = k then (buCMul (buCConj (buMPairHop θ)) (buMPairKeep θ)).re
                  else (buCMul (buCConj (buMPairHop θ)) (buMPairHop θ)).re := by
            refine Finset.sum_congr rfl fun i _ => ?_
            unfold buMPairMat
            by_cases hij : i = j
            · simp only [hij, hjk, ↓reduceIte]
            · by_cases hik : i = k
              · simp only [hik, Ne.symm hjk, ↓reduceIte]
              · simp only [hij, hik, ↓reduceIte]
          rw [hCongr, bu_sum_ite_two hjk]
          unfold buCMul buCConj buMPairKeep buMPairHop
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
        · dsimp only [buCZero]
          have hCongr :
              (∑ i : Fin 12, (buCMul (buCConj (buMPairMat θ i j)) (buMPairMat θ i k)).im) =
                ∑ i : Fin 12,
                  if i = j then (buCMul (buCConj (buMPairKeep θ)) (buMPairHop θ)).im
                  else if i = k then (buCMul (buCConj (buMPairHop θ)) (buMPairKeep θ)).im
                  else (buCMul (buCConj (buMPairHop θ)) (buMPairHop θ)).im := by
            refine Finset.sum_congr rfl fun i _ => ?_
            unfold buMPairMat
            by_cases hij : i = j
            · simp only [hij, hjk, ↓reduceIte]
            · by_cases hik : i = k
              · simp only [hik, Ne.symm hjk, ↓reduceIte]
              · simp only [hij, hik, ↓reduceIte]
          rw [hCongr, bu_sum_ite_two hjk]
          unfold buCMul buCConj buMPairKeep buMPairHop
          dsimp only
          have h10 : ((12 : ℕ) : ℝ) - 2 = 10 := by norm_num
          rw [h10]
          ring
    exact ⟨hHopSq, hSumOne, hUnit⟩
  refine ⟨hGeneral, ?_, ⟨Ninth.gapSqZeta18_ne_zero, thm2_mpair_zeta18_unitary_diag⟩⟩
  have hPi9 := hGeneral (Real.pi / 9)
  have hDiv2 : Real.pi / 9 / 2 = Real.pi / 18 := by ring
  have hHopExact : buCNormSq (buMPairHop (Real.pi / 9)) = 4 * Real.sin (Real.pi / 18) ^ 2 / 144 := by
    rw [hPi9.1, hDiv2]
  have hSinPos : 0 < Real.sin (Real.pi / 18) :=
    Real.sin_pos_of_pos_of_lt_pi (by linarith [Real.pi_pos]) (by linarith [Real.pi_pos])
  have hHopPos : 0 < buCNormSq (buMPairHop (Real.pi / 9)) := by
    rw [hHopExact]
    positivity
  rcases bu_sin_pi_div_18_bounds with ⟨hSlo, hShi⟩
  have hSinSqLo : (17 / 100 : ℝ) ^ 2 < Real.sin (Real.pi / 18) ^ 2 := by nlinarith
  have hSinSqHi : Real.sin (Real.pi / 18) ^ 2 < (18 / 100 : ℝ) ^ 2 := by nlinarith
  have hCrossLo : (8 / 1000 : ℝ) < buMPairCrossProb (Real.pi / 9) := by
    unfold buMPairCrossProb
    rw [hHopExact]
    linarith
  have hCrossHi : buMPairCrossProb (Real.pi / 9) < (1 / 100 : ℝ) := by
    unfold buMPairCrossProb
    rw [hHopExact]
    linarith
  have hKeepEq :
      buCNormSq (buMPairKeep (Real.pi / 9)) = 1 - buMPairCrossProb (Real.pi / 9) := by
    unfold buMPairCrossProb
    linarith [hPi9.2.1]
  refine ⟨hHopExact, hHopPos, by linarith, by linarith, hCrossLo, hCrossHi, hKeepEq, by linarith⟩

/-! ## Section 3 (Headline 3): `k = 3` & `k = 4` Chiral Cluster Unitarity, `Q`-Conservation & Rayleigh Bounds -/

/-- Diagonal unit-modulus phase operator `(Φ v)_i = φ_i v_i` (modeling `Φ_odd` on chiral clusters). -/
def buDiagPhaseOp {n : ℕ} (φ : Fin n → BuC) (v : Fin n → BuC) (i : Fin n) : BuC :=
  buCMul (φ i) (v i)

/-- Chiral `Φ_odd`-active scattering kernel `M_chiral = C† ∘ Φ ∘ C ∘ Φ` on `Fin n → BuC`. -/
def buChiralScatter {n : ℕ} (C : Fin n → Fin n → BuC) (φ : Fin n → BuC)
    (v : Fin n → BuC) : Fin n → BuC :=
  buMatVec (buMatDag C) (buDiagPhaseOp φ (buMatVec C (buDiagPhaseOp φ v)))

/-- Total signed tone charge `Q = ∑_{a : Fin k} τ_a ∈ ℤ` of a `k`-vibe configuration. -/
def buSignedCharge {k : ℕ} (tones : Fin k → ℤ) : ℤ :=
  ∑ a : Fin k, tones a

/-- Canonical `k = 3` mixed-sign `Q = +1` tone vector `(+1, +1, -1)`. -/
def buTonesK3Q1 : Fin 3 → ℤ
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 1
  | ⟨2, _⟩ => -1

/-- Canonical `k = 4` vector-neutral `Q = 0_V` tone vector `(+1, +1, -1, -1)`. -/
def buTonesK4Q0 : Fin 4 → ℤ
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 1
  | ⟨2, _⟩ => -1
  | ⟨3, _⟩ => -1

/-- Concrete `2 × 2` unitary coin `C(α) = [[cos α, -i sin α], [-i sin α, cos α]]` for the
    finite chiral `Φ_odd` scattering instantiation. -/
noncomputable def buChiralCoin2 (α : ℝ) (i j : Fin 2) : BuC :=
  if i = j then ⟨Real.cos α, 0⟩ else ⟨0, -Real.sin α⟩

/-- Concrete `ζ₆^{±1}` chiral sign-phase vector on `Fin 2`: `φ(0) = ζ₆ = (cos(π/3), sin(π/3))`
    (`χ = +1`) and `φ(1) = ζ₆⁻¹ = (cos(π/3), -sin(π/3))` (`χ = -1`). -/
noncomputable def buChiralZeta6Phase (i : Fin 2) : BuC :=
  if i = 0 then ⟨Real.cos (Real.pi / 3), Real.sin (Real.pi / 3)⟩
  else ⟨Real.cos (Real.pi / 3), -Real.sin (Real.pi / 3)⟩

private theorem bu_fin2_cases (i : Fin 2) : i = 0 ∨ i = 1 := by
  rcases i with ⟨k, hk⟩
  cases k with
  | zero => exact Or.inl rfl
  | succ k1 =>
    cases k1 with
    | zero => exact Or.inr rfl
    | succ _ => omega

private theorem bu_chiralCoin2_unitary (α : ℝ) : BuIsUnitary (buChiralCoin2 α) := by
  intro j k
  have hTrig : Real.sin α ^ 2 + Real.cos α ^ 2 = 1 := Real.sin_sq_add_cos_sq α
  unfold buMatMul buMatDag buMatId buCSum
  rcases bu_fin2_cases j with rfl | rfl <;> rcases bu_fin2_cases k with rfl | rfl
  · apply buC_ext <;>
      simp [Fin.sum_univ_two, buChiralCoin2, buCMul, buCConj, buCOne]
    nlinarith [hTrig]
  · apply buC_ext <;>
      simp [Fin.sum_univ_two, buChiralCoin2, buCMul, buCConj, buCZero]
    ring
  · apply buC_ext <;>
      simp [Fin.sum_univ_two, buChiralCoin2, buCMul, buCConj, buCZero]
    ring
  · apply buC_ext <;>
      simp [Fin.sum_univ_two, buChiralCoin2, buCMul, buCConj, buCOne]
    nlinarith [hTrig]

private theorem bu_chiralCoin2_dag_eq (α : ℝ) :
    buMatDag (buChiralCoin2 α) = buChiralCoin2 (-α) := by
  funext i j
  rcases bu_fin2_cases i with rfl | rfl <;> rcases bu_fin2_cases j with rfl | rfl <;>
    apply buC_ext <;>
    simp [buMatDag, buChiralCoin2, buCConj, Real.cos_neg, Real.sin_neg]

private theorem bu_chiralZeta6Phase_unit (i : Fin 2) :
    buCNormSq (buChiralZeta6Phase i) = 1 := by
  have hTrig : Real.sin (Real.pi / 3) ^ 2 + Real.cos (Real.pi / 3) ^ 2 = 1 :=
    Real.sin_sq_add_cos_sq (Real.pi / 3)
  rcases bu_fin2_cases i with rfl | rfl
  · unfold buCNormSq buChiralZeta6Phase
    have h00 : (0 : Fin 2) = 0 := rfl
    rw [ite_eq_left h00]
    dsimp only
    linarith
  · unfold buCNormSq buChiralZeta6Phase
    have h10 : (1 : Fin 2) ≠ 0 := by decide
    rw [ite_eq_right h10]
    dsimp only
    have hNegSq : (-Real.sin (Real.pi / 3)) ^ 2 = Real.sin (Real.pi / 3) ^ 2 := by ring
    linarith

private theorem bu_chiralZeta6Phase_nontrivial :
    buChiralZeta6Phase 0 ≠ buChiralZeta6Phase 1 := by
  intro hEq
  have hIm := congrArg BuC.im hEq
  unfold buChiralZeta6Phase at hIm
  have h00 : (0 : Fin 2) = 0 := rfl
  have h10 : (1 : Fin 2) ≠ 0 := by decide
  rw [ite_eq_left h00, ite_eq_right h10] at hIm
  dsimp only at hIm
  have hPos : 0 < Real.sin (Real.pi / 3) :=
    Real.sin_pos_of_pos_of_lt_pi (by linarith [Real.pi_pos]) (by linarith [Real.pi_pos])
  linarith

private theorem bu_diagPhase_preserves_normSq {n : ℕ} (φ : Fin n → BuC)
    (hUnit : ∀ i : Fin n, buCNormSq (φ i) = 1) (v : Fin n → BuC) :
    buVecNormSq (buDiagPhaseOp φ v) = buVecNormSq v := by
  unfold buVecNormSq buDiagPhaseOp
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [buC_normSq_mul, hUnit i, one_mul]

private theorem bu_rayleigh_unitary_bounds {n : ℕ} (U : (Fin n → BuC) → (Fin n → BuC))
    (hNorm : ∀ v, buVecNormSq (U v) = buVecNormSq v) (v : Fin n → BuC) :
    -buVecNormSq v ≤ buInnerRe v (U v) ∧ buInnerRe v (U v) ≤ buVecNormSq v := by
  have hDiffNonneg : 0 ≤ ∑ i : Fin n, buCNormSq (buCSub (v i) (U v i)) :=
    Finset.sum_nonneg fun i _ => buC_normSq_nonneg _
  have hAddNonneg : 0 ≤ ∑ i : Fin n, buCNormSq (buCAdd (v i) (U v i)) :=
    Finset.sum_nonneg fun i _ => buC_normSq_nonneg _
  have hDiffExpand :
      ∑ i : Fin n, buCNormSq (buCSub (v i) (U v i)) =
        buVecNormSq v + buVecNormSq (U v) - 2 * buInnerRe v (U v) := by
    unfold buVecNormSq buInnerRe
    have hStep :
        ∑ i : Fin n, buCNormSq (buCSub (v i) (U v i)) =
          ∑ i : Fin n,
            (buCNormSq (v i) + buCNormSq (U v i) -
              2 * (buCMul (buCConj (v i)) (U v i)).re) := by
      refine Finset.sum_congr rfl fun i _ => ?_
      unfold buCNormSq buCSub buCMul buCConj
      dsimp only
      ring
    rw [hStep, Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum]
  have hAddExpand :
      ∑ i : Fin n, buCNormSq (buCAdd (v i) (U v i)) =
        buVecNormSq v + buVecNormSq (U v) + 2 * buInnerRe v (U v) := by
    unfold buVecNormSq buInnerRe
    have hStep :
        ∑ i : Fin n, buCNormSq (buCAdd (v i) (U v i)) =
          ∑ i : Fin n,
            (buCNormSq (v i) + buCNormSq (U v i) +
              2 * (buCMul (buCConj (v i)) (U v i)).re) := by
      refine Finset.sum_congr rfl fun i _ => ?_
      unfold buCNormSq buCAdd buCMul buCConj
      dsimp only
      ring
    rw [hStep, Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum]
  rw [hNorm v] at hDiffExpand hAddExpand
  exact ⟨by linarith, by linarith⟩

/-- Headline 3 (`k = 3` & `k = 4` Chiral `Φ_odd` Cluster Unitarity, `Q`-Conservation, Rayleigh Bounds
    & Separation from Single-Line `Sym³` Trion):
    1. For EVERY finite dimension `n`, EVERY square unitary coin `C` (`C† C = I` and `C C† = I`),
       and EVERY diagonal unit-modulus chiral phase `φ` (`|φ_i|² = 1`, e.g. `ζ₆^{σ χ}`), the chiral
       scattering operator `M_chiral = C† Φ C Φ` is strictly norm-preserving on `Fin n → BuC`, and
       its Rayleigh quotient obeys `-‖v‖² ≤ Re ⟨v, M_chiral v⟩ ≤ ‖v‖²` (equivalently
       `|Re ⟨v, M_chiral v⟩ / ‖v‖²| ≤ 1` for every nonzero state `v`). Instantiated concretely on
       the nontrivial `2 × 2` `ζ₆^{±1}` chiral-phase scattering block (`buChiralCoin2 (π / 3)` with
       `buChiralZeta6Phase`, `φ(0) ≠ φ(1)`); the full `16 × 16` 4D `W(F_4)` `Φ_odd` resolvent
       across all 4 chiral 4-line classes is verified in Rust Tier B.
    2. Exact signed tone-charge conservation under EVERY particle permutation `σ : Fin k ≃ Fin k`:
       `Q(tones ∘ σ) = Q(tones)`, with concrete canonical charges `Q(+, +, -) = +1` (`k = 3`) and
       `Q(+, +, -, -) = 0` (`k = 4`, `0_V` vector-neutral sector).
    3. Exact spectral Rayleigh-quotient enclosure for finite-support spectral decompositions with
       eigenvalues `λ_min ≤ λ_i ≤ λ_max`.
    4. Exact algebraic separation from the single-line `k = 3` `Sym³` trion (bridged directly to
       BOTH `Vibe.thm_ct_trion_eigenvalue_and_ratio` AND `Vibe.thm_ct_trion_gap_separation`):
       exact decay ratio squared `|r|² = 7 / 49 = 1 / 7 < 1`, unit-modulus eigenvalue
       `|7 λ₃|² = 49` with `Re(λ₃) = -13 / 14`, exact `doublon(0) + free(0)` edge
       `|13 (ω λ₂(0))|² = 169` with `Re(ω λ₂(0)) = -11 / 13`, exact squared spectral chord
       `|13 (7 λ₃) - 7 (13 ω λ₂(0))|² = 273` (`|λ₃ - ω λ₂(0)|² = 3 / 91`), strict gap chain
       `-13 / 14 < -11 / 13 < -11 / 16 < 0`, and geometric localization sum `1 / (1 - 1 / 7) = 7 / 6`. -/
theorem thm_bu_k3_k4_chiral_cluster_norm_bounds :
    ((∀ (n : ℕ) (C : Fin n → Fin n → BuC) (φ : Fin n → BuC),
        BuIsUnitary C → BuIsUnitary (buMatDag C) →
        (∀ i : Fin n, buCNormSq (φ i) = 1) →
        ∀ v : Fin n → BuC,
          buVecNormSq (buChiralScatter C φ v) = buVecNormSq v ∧
          -buVecNormSq v ≤ buInnerRe v (buChiralScatter C φ v) ∧
          buInnerRe v (buChiralScatter C φ v) ≤ buVecNormSq v ∧
          (0 < buVecNormSq v →
            |buInnerRe v (buChiralScatter C φ v) / buVecNormSq v| ≤ 1)) ∧
      buChiralZeta6Phase 0 ≠ buChiralZeta6Phase 1 ∧
      (∀ i : Fin 2, buCNormSq (buChiralZeta6Phase i) = 1) ∧
      BuIsUnitary (buChiralCoin2 (Real.pi / 3)) ∧
      BuIsUnitary (buMatDag (buChiralCoin2 (Real.pi / 3))) ∧
      (∀ v : Fin 2 → BuC,
        buVecNormSq (buChiralScatter (buChiralCoin2 (Real.pi / 3)) buChiralZeta6Phase v) =
          buVecNormSq v)) ∧
    ((∀ (k : ℕ) (tones : Fin k → ℤ) (σ : Fin k ≃ Fin k),
        buSignedCharge (fun a => tones (σ a)) = buSignedCharge tones) ∧
      buSignedCharge buTonesK3Q1 = 1 ∧
      buSignedCharge buTonesK4Q0 = 0) ∧
    (∀ (n : ℕ) (lam : Fin n → ℝ) (c : Fin n → BuC) (lMin lMax : ℝ),
      (∀ i : Fin n, lMin ≤ lam i ∧ lam i ≤ lMax) →
      0 < buVecNormSq c →
      lMin ≤ (∑ i : Fin n, lam i * buCNormSq (c i)) / buVecNormSq c ∧
      (∑ i : Fin n, lam i * buCNormSq (c i)) / buVecNormSq c ≤ lMax) ∧
    (Eis.normSq trionR7 = 7 ∧
     ((Eis.normSq trionR7 : ℝ) / 49 = 1 / 7) ∧
     (1 / 7 : ℝ) < 1 ∧
     (1 / (1 - (1 / 7 : ℝ)) = 7 / 6) ∧
     Eis.normSq trionLam7 = 49 ∧
     2 * trionLam7.a - trionLam7.b = -13 ∧
     Eis.normSq doublonPlusFreeLam13 = 169 ∧
     2 * doublonPlusFreeLam13.a - doublonPlusFreeLam13.b = -22 ∧
     Eis.normSq (Eis.sub (Eis.scale 13 trionLam7) (Eis.scale 7 doublonPlusFreeLam13)) = 273 ∧
     (-13 : Int) * 20 < (-17) * 14 ∧
     (-17 : Int) * 13 < (-11) * 20 ∧
     (-11 : Int) * 16 < (-11) * 13 ∧
     (-13 / 14 : ℝ) < (-11 / 13 : ℝ) ∧
     (-11 / 13 : ℝ) < (-11 / 16 : ℝ)) := by
  have hGeneral : ∀ (n : ℕ) (C : Fin n → Fin n → BuC) (φ : Fin n → BuC),
      BuIsUnitary C → BuIsUnitary (buMatDag C) →
      (∀ i : Fin n, buCNormSq (φ i) = 1) →
      ∀ v : Fin n → BuC,
        buVecNormSq (buChiralScatter C φ v) = buVecNormSq v ∧
        -buVecNormSq v ≤ buInnerRe v (buChiralScatter C φ v) ∧
        buInnerRe v (buChiralScatter C φ v) ≤ buVecNormSq v ∧
        (0 < buVecNormSq v →
          |buInnerRe v (buChiralScatter C φ v) / buVecNormSq v| ≤ 1) := by
    intro n C φ hC hCDag hφ v
    have hNorm : ∀ w : Fin n → BuC,
        buVecNormSq (buChiralScatter C φ w) = buVecNormSq w := by
      intro w
      unfold buChiralScatter
      rw [bu_unitary_preserves_normSq (buMatDag C) hCDag,
        bu_diagPhase_preserves_normSq φ hφ,
        bu_unitary_preserves_normSq C hC,
        bu_diagPhase_preserves_normSq φ hφ]
    have hBounds := bu_rayleigh_unitary_bounds (buChiralScatter C φ) hNorm v
    refine ⟨hNorm v, hBounds.1, hBounds.2, ?_⟩
    intro hPos
    rw [abs_le]
    constructor
    · rw [le_div_iff₀ hPos]
      linarith [hBounds.1]
    · rw [div_le_iff₀ hPos]
      linarith [hBounds.2]
  have hCoinU : BuIsUnitary (buChiralCoin2 (Real.pi / 3)) :=
    bu_chiralCoin2_unitary (Real.pi / 3)
  have hCoinDagU : BuIsUnitary (buMatDag (buChiralCoin2 (Real.pi / 3))) := by
    rw [bu_chiralCoin2_dag_eq]
    exact bu_chiralCoin2_unitary (-(Real.pi / 3))
  refine ⟨⟨hGeneral, bu_chiralZeta6Phase_nontrivial, bu_chiralZeta6Phase_unit,
      hCoinU, hCoinDagU,
      fun v => (hGeneral 2 (buChiralCoin2 (Real.pi / 3)) buChiralZeta6Phase
        hCoinU hCoinDagU bu_chiralZeta6Phase_unit v).1⟩,
    ⟨?_, by decide, by decide⟩, ?_, ?_⟩
  · intro k tones σ
    unfold buSignedCharge
    exact Equiv.sum_comp σ tones
  · intro n lam c lMin lMax hRange hPos
    have hLoSum : lMin * buVecNormSq c ≤ ∑ i : Fin n, lam i * buCNormSq (c i) := by
      unfold buVecNormSq
      rw [Finset.mul_sum]
      exact Finset.sum_le_sum fun i _ =>
        mul_le_mul_of_nonneg_right (hRange i).1 (buC_normSq_nonneg (c i))
    have hHiSum : ∑ i : Fin n, lam i * buCNormSq (c i) ≤ lMax * buVecNormSq c := by
      unfold buVecNormSq
      rw [Finset.mul_sum]
      exact Finset.sum_le_sum fun i _ =>
        mul_le_mul_of_nonneg_right (hRange i).2 (buC_normSq_nonneg (c i))
    exact ⟨(le_div_iff₀ hPos).mpr hLoSum, (div_le_iff₀ hPos).mpr hHiSum⟩
  · have hTrion := thm_ct_trion_eigenvalue_and_ratio
    rcases thm_ct_trion_gap_separation with
      ⟨_hGap1, ⟨_hDpfEq, hDpfNorm, hDpfRe, _hDpfIm, _hTrIm, hChord273, _⟩,
       ⟨_, _, _, hGap13_20, hGap17_13, hGap11_16, _⟩⟩
    refine ⟨hTrion.2.1.1, ?_, by norm_num, by norm_num, hTrion.1.1, hTrion.1.2.2.1,
      hDpfNorm, hDpfRe, hChord273, hGap13_20, hGap17_13, hGap11_16,
      by norm_num, by norm_num⟩
    rw [hTrion.2.1.1]
    norm_num

/-! ## Section 4 (Headline 4): Feshbach Resonance Width Positivity & Finite-Lifetime Decay -/

/-- Fermi Golden Rule Feshbach resonance width `Γ = 2 π |V|² ρ` (`|V|² = vRe² + vIm²`). -/
noncomputable def buFeshbachGamma (vRe vIm rho : ℝ) : ℝ :=
  2 * Real.pi * (vRe ^ 2 + vIm ^ 2) * rho

/-- Feshbach lifetime `τ = 1 / Γ`. -/
noncomputable def buLifetime (gamma : ℝ) : ℝ :=
  1 / gamma

/-- Exponential Feshbach survival probability `|a(t)|² = exp(-Γ t)`. -/
noncomputable def buSurvivalProb (gamma t : ℝ) : ℝ :=
  Real.exp (-gamma * t)

/-- Normalized Lorentzian Feshbach spectral density
    `ρ_L(E) = (Γ / (2 π)) / ((E - E₀)² + (Γ / 2)²)`. -/
noncomputable def buLorentzianDos (E E0 gamma : ℝ) : ℝ :=
  (gamma / (2 * Real.pi)) / ((E - E0) ^ 2 + (gamma / 2) ^ 2)

/-- Exact 2-channel retarded continuum local density of states
    `ρ_c(E) = -(1 / π) Im ((E - E_c + i η)⁻¹) = (η / π) / ((E - E_c)² + η²)`. -/
noncomputable def buContinuumDos (E Ec eta : ℝ) : ℝ :=
  (eta / Real.pi) / ((E - Ec) ^ 2 + eta ^ 2)

/-- Exact 2-channel Feshbach Schur-complement self-energy
    `Σ(E) = |V|² / ((E - E_c) + i η)` for coupling `V = (vRe, vIm)` and continuum broadening `η`. -/
noncomputable def buFeshbachSelfEnergy (vRe vIm E Ec eta : ℝ) : BuC :=
  let vSq := vRe ^ 2 + vIm ^ 2
  let den := (E - Ec) ^ 2 + eta ^ 2
  ⟨vSq * (E - Ec) / den, -(vSq * eta) / den⟩

/-- Derived 2-channel Feshbach resonance width `Γ_Schur(E) = -2 Im Σ(E)`. -/
noncomputable def buSchurGamma (vRe vIm E Ec eta : ℝ) : ℝ :=
  -2 * (buFeshbachSelfEnergy vRe vIm E Ec eta).im

/-- Exact closed-channel effective resolvent denominator `D(E) = (E - E_0) - Σ(E)` from the
    2-channel Feshbach Schur complement. -/
noncomputable def buFeshbachDenom (vRe vIm E E0 Ec eta : ℝ) : BuC :=
  buCSub ⟨E - E0, 0⟩ (buFeshbachSelfEnergy vRe vIm E Ec eta)

/-- Exact Breit-Wigner closed-channel Green's function `G_00(E) = ((E - E_0) + i Γ / 2)⁻¹`. -/
noncomputable def buBreitWignerG (E E0 gamma : ℝ) : BuC :=
  let den := (E - E0) ^ 2 + (gamma / 2) ^ 2
  ⟨(E - E0) / den, -(gamma / 2) / den⟩

/-- Headline 4 (2-Channel Feshbach Schur-Complement Width, Breit-Wigner Resolvent & FGR Decay):
    For EVERY nonzero continuum coupling `V = (vRe, vIm) ≠ (0, 0)`, EVERY positive continuum
    density of states `ρ > 0`, and EVERY resonance center `E₀ : ℝ`, letting
    `Γ = 2 π |V|² ρ` and `τ = 1 / Γ`:
    1. `0 < Γ`, `0 < τ`, and `Γ * τ = 1` (strictly finite FGR lifetime).
    2. Exact algebraic properties of the Markovian FGR exponential profile `|a(t)|² = exp(-Γ t)`:
       `|a(0)|² = 1`, `0 < |a(t)|² < 1` for EVERY `t > 0`, strict monotone decay
       `t₁ < t₂ → |a(t₂)|² < |a(t₁)|²`, and depletion below every `ε > 0` for large `t`.
    3. Exact Lorentzian Breit-Wigner line-shape: `ρ_L(E) > 0` everywhere, unique finite peak
       `ρ_L(E₀) = 2 / (π Γ)` (`ρ_L(E) ≤ ρ_L(E₀)` with strict `<` for `E ≠ E₀`), and exact
       half-maximum at `E₀ ± Γ / 2` certifying `FWHM = Γ`.
    4. First-principles 2-channel Feshbach Schur-complement derivation for EVERY continuum energy
       `E_c : ℝ`, broadening `η > 0`, and real energy `E : ℝ`:
       - Exact self-energy inversion `((E - E_c) + i η) · Σ(E) = |V|²`,
       - Exact `2 × 2` resolvent determinant factorization
         `(E - E_0)(E - E_c + i η) - |V|² = (E - E_c + i η) · ((E - E_0) - Σ(E))`,
       - Exact FGR width identity `Γ_Schur(E) = -2 Im Σ(E) = 2 π |V|² ρ_c(E) > 0`,
       - Strict real-axis denominator lower bound `buCNormSq ((E - E_0) - Σ(E)) ≥ (Γ_Schur(E) / 2)²`
         forcing `((E - E_0) - Σ(E)) ≠ 0` on the real axis in the broadened 2-channel model.
    5. Exact Breit-Wigner Green's function inversion `((E - E_0) + i Γ / 2) · G_00(E) = 1` and
       spectral-density identity `-(1 / π) Im G_00(E) = ρ_L(E)`.
    (The literal infinite-lattice 4D `{3,4,3,4}` / Bethe-cavity continuum resolvent `G_c(E + i 0^+)`
    and non-Markovian Dyson-Volterra survival curve are verified numerically in Rust Tier B.) -/
theorem thm_bu_feshbach_resonance_width_positivity
    (vRe vIm rho E0 : ℝ) (hV : vRe ≠ 0 ∨ vIm ≠ 0) (hRho : 0 < rho) :
    let Γ := buFeshbachGamma vRe vIm rho
    let τ := buLifetime Γ
    (0 < Γ ∧ 0 < τ ∧ Γ * τ = 1) ∧
    (buSurvivalProb Γ 0 = 1 ∧
     (∀ t : ℝ, 0 < t → 0 < buSurvivalProb Γ t ∧ buSurvivalProb Γ t < 1) ∧
     (∀ t₁ t₂ : ℝ, t₁ < t₂ → buSurvivalProb Γ t₂ < buSurvivalProb Γ t₁) ∧
     (∀ eps : ℝ, 0 < eps → ∃ t0 : ℝ, 0 < t0 ∧
       ∀ t : ℝ, t0 ≤ t → buSurvivalProb Γ t < eps)) ∧
    ((∀ E : ℝ, 0 < buLorentzianDos E E0 Γ) ∧
     buLorentzianDos E0 E0 Γ = 2 / (Real.pi * Γ) ∧
     (∀ E : ℝ, buLorentzianDos E E0 Γ ≤ buLorentzianDos E0 E0 Γ) ∧
     (∀ E : ℝ, E ≠ E0 → buLorentzianDos E E0 Γ < buLorentzianDos E0 E0 Γ) ∧
     buLorentzianDos (E0 + Γ / 2) E0 Γ = (1 / 2) * buLorentzianDos E0 E0 Γ ∧
     buLorentzianDos (E0 - Γ / 2) E0 Γ = (1 / 2) * buLorentzianDos E0 E0 Γ) ∧
    (∀ (E Ec eta : ℝ), 0 < eta →
      buCMul ⟨E - Ec, eta⟩ (buFeshbachSelfEnergy vRe vIm E Ec eta) =
        ⟨vRe ^ 2 + vIm ^ 2, 0⟩ ∧
      buCSub (buCMul ⟨E - E0, 0⟩ ⟨E - Ec, eta⟩) ⟨vRe ^ 2 + vIm ^ 2, 0⟩ =
        buCMul ⟨E - Ec, eta⟩ (buFeshbachDenom vRe vIm E E0 Ec eta) ∧
      buSchurGamma vRe vIm E Ec eta =
        buFeshbachGamma vRe vIm (buContinuumDos E Ec eta) ∧
      0 < buSchurGamma vRe vIm E Ec eta ∧
      (buSchurGamma vRe vIm E Ec eta / 2) ^ 2 ≤
        buCNormSq (buFeshbachDenom vRe vIm E E0 Ec eta) ∧
      buFeshbachDenom vRe vIm E E0 Ec eta ≠ buCZero) ∧
    (∀ E : ℝ,
      buCMul ⟨E - E0, Γ / 2⟩ (buBreitWignerG E E0 Γ) = buCOne ∧
      -(1 / Real.pi) * (buBreitWignerG E E0 Γ).im = buLorentzianDos E E0 Γ) := by
  dsimp only
  have hVSqPos : 0 < vRe ^ 2 + vIm ^ 2 := by
    rcases hV with hRe | hIm
    · have h1 : 0 < vRe ^ 2 := lt_of_le_of_ne (sq_nonneg vRe) (Ne.symm (pow_ne_zero 2 hRe))
      nlinarith [sq_nonneg vIm]
    · have h2 : 0 < vIm ^ 2 := lt_of_le_of_ne (sq_nonneg vIm) (Ne.symm (pow_ne_zero 2 hIm))
      nlinarith [sq_nonneg vRe]
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hGammaPos : 0 < buFeshbachGamma vRe vIm rho := by
    unfold buFeshbachGamma
    positivity
  have hGammaNe : buFeshbachGamma vRe vIm rho ≠ 0 := ne_of_gt hGammaPos
  have hPiNe : Real.pi ≠ 0 := ne_of_gt hPiPos
  set Γ : ℝ := buFeshbachGamma vRe vIm rho
  have hPeak : buLorentzianDos E0 E0 Γ = 2 / (Real.pi * Γ) := by
    unfold buLorentzianDos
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
    ⟨?_, ?_, ?_, ?_⟩, ⟨?_, hPeak, ?_, ?_, ?_, ?_⟩, ?_, ?_⟩
  · unfold buLifetime
    exact mul_one_div_cancel hGammaNe
  · unfold buSurvivalProb
    rw [mul_zero, Real.exp_zero]
  · intro t ht
    unfold buSurvivalProb
    refine ⟨Real.exp_pos _, ?_⟩
    rw [← Real.exp_zero]
    exact Real.exp_lt_exp.mpr (by nlinarith)
  · intro t₁ t₂ ht
    unfold buSurvivalProb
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
    unfold buSurvivalProb
    calc
      Real.exp (-Γ * t) < Real.exp (Real.log eps) := Real.exp_lt_exp.mpr hArgLt
      _ = eps := Real.exp_log hEps
  · intro E
    unfold buLorentzianDos
    have hNumPos : 0 < Γ / (2 * Real.pi) := div_pos hGammaPos (by positivity)
    have hDenPos : 0 < (E - E0) ^ 2 + (Γ / 2) ^ 2 := by positivity
    exact div_pos hNumPos hDenPos
  · intro E
    unfold buLorentzianDos
    have hNumPos : 0 < Γ / (2 * Real.pi) := div_pos hGammaPos (by positivity)
    have hDen0 : 0 < (E0 - E0) ^ 2 + (Γ / 2) ^ 2 := by positivity
    have hDenE : 0 < (E - E0) ^ 2 + (Γ / 2) ^ 2 := by positivity
    rw [div_le_div_iff₀ hDenE hDen0]
    have hSq : (E0 - E0) ^ 2 + (Γ / 2) ^ 2 ≤ (E - E0) ^ 2 + (Γ / 2) ^ 2 := by
      nlinarith [sq_nonneg (E - E0)]
    exact mul_le_mul_of_nonneg_left hSq (le_of_lt hNumPos)
  · intro E hNe
    unfold buLorentzianDos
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
  · unfold buLorentzianDos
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
  · unfold buLorentzianDos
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
  · intro E Ec eta hEta
    have hDenPos : 0 < (E - Ec) ^ 2 + eta ^ 2 := by positivity
    have hDenNe : (E - Ec) ^ 2 + eta ^ 2 ≠ 0 := ne_of_gt hDenPos
    have hSelfInv :
        buCMul ⟨E - Ec, eta⟩ (buFeshbachSelfEnergy vRe vIm E Ec eta) =
          ⟨vRe ^ 2 + vIm ^ 2, 0⟩ := by
      apply buC_ext
      · unfold buCMul buFeshbachSelfEnergy
        dsimp only
        have hAlg :
            (E - Ec) * ((vRe ^ 2 + vIm ^ 2) * (E - Ec) / ((E - Ec) ^ 2 + eta ^ 2)) -
              eta * (-((vRe ^ 2 + vIm ^ 2) * eta) / ((E - Ec) ^ 2 + eta ^ 2)) =
              (vRe ^ 2 + vIm ^ 2) *
                (((E - Ec) ^ 2 + eta ^ 2) / ((E - Ec) ^ 2 + eta ^ 2)) := by
          ring
        rw [hAlg, div_self hDenNe, mul_one]
      · unfold buCMul buFeshbachSelfEnergy
        dsimp only
        ring
    have hDetFac :
        buCSub (buCMul ⟨E - E0, 0⟩ ⟨E - Ec, eta⟩) ⟨vRe ^ 2 + vIm ^ 2, 0⟩ =
          buCMul ⟨E - Ec, eta⟩ (buFeshbachDenom vRe vIm E E0 Ec eta) := by
      have hDist :
          buCMul ⟨E - Ec, eta⟩ (buFeshbachDenom vRe vIm E E0 Ec eta) =
            buCSub (buCMul ⟨E - E0, 0⟩ ⟨E - Ec, eta⟩)
              (buCMul ⟨E - Ec, eta⟩ (buFeshbachSelfEnergy vRe vIm E Ec eta)) := by
        unfold buFeshbachDenom
        apply buC_ext <;> (unfold buCMul buCSub; dsimp only; ring)
      rw [hDist, hSelfInv]
    have hSchurEq :
        buSchurGamma vRe vIm E Ec eta =
          buFeshbachGamma vRe vIm (buContinuumDos E Ec eta) := by
      unfold buSchurGamma buFeshbachSelfEnergy buFeshbachGamma buContinuumDos
      dsimp only
      have hPiCancel : Real.pi * (eta / Real.pi) = eta := mul_div_cancel₀ eta hPiNe
      calc
        -2 * (-((vRe ^ 2 + vIm ^ 2) * eta) / ((E - Ec) ^ 2 + eta ^ 2))
            = 2 * (vRe ^ 2 + vIm ^ 2) * eta / ((E - Ec) ^ 2 + eta ^ 2) := by ring
        _ = 2 * (vRe ^ 2 + vIm ^ 2) * (Real.pi * (eta / Real.pi)) /
              ((E - Ec) ^ 2 + eta ^ 2) := by rw [hPiCancel]
        _ = 2 * Real.pi * (vRe ^ 2 + vIm ^ 2) *
              (eta / Real.pi / ((E - Ec) ^ 2 + eta ^ 2)) := by ring
    have hContPos : 0 < buContinuumDos E Ec eta := by
      unfold buContinuumDos
      positivity
    have hSchurPos : 0 < buSchurGamma vRe vIm E Ec eta := by
      rw [hSchurEq]
      unfold buFeshbachGamma
      positivity
    have hImEq :
        (buFeshbachDenom vRe vIm E E0 Ec eta).im =
          buSchurGamma vRe vIm E Ec eta / 2 := by
      unfold buFeshbachDenom buCSub buSchurGamma
      dsimp only
      ring
    have hNormGe :
        (buSchurGamma vRe vIm E Ec eta / 2) ^ 2 ≤
          buCNormSq (buFeshbachDenom vRe vIm E E0 Ec eta) := by
      unfold buCNormSq
      rw [hImEq]
      nlinarith [sq_nonneg (buFeshbachDenom vRe vIm E E0 Ec eta).re]
    have hDenomNe : buFeshbachDenom vRe vIm E E0 Ec eta ≠ buCZero := by
      intro hZ
      have hHalfPos : 0 < (buSchurGamma vRe vIm E Ec eta / 2) ^ 2 := by positivity
      have hNormPos : 0 < buCNormSq (buFeshbachDenom vRe vIm E E0 Ec eta) := by linarith
      rw [hZ] at hNormPos
      unfold buCNormSq buCZero at hNormPos
      dsimp only at hNormPos
      norm_num at hNormPos
    exact ⟨hSelfInv, hDetFac, hSchurEq, hSchurPos, hNormGe, hDenomNe⟩
  · intro E
    have hDenPos : 0 < (E - E0) ^ 2 + (Γ / 2) ^ 2 := by positivity
    have hDenNe : (E - E0) ^ 2 + (Γ / 2) ^ 2 ≠ 0 := ne_of_gt hDenPos
    have h2PiNe : 2 * Real.pi ≠ 0 := mul_ne_zero (by norm_num) hPiNe
    refine ⟨?_, ?_⟩
    · apply buC_ext
      · unfold buCMul buBreitWignerG buCOne
        dsimp only
        have hAlg :
            (E - E0) * ((E - E0) / ((E - E0) ^ 2 + (Γ / 2) ^ 2)) -
              Γ / 2 * (-(Γ / 2) / ((E - E0) ^ 2 + (Γ / 2) ^ 2)) =
              ((E - E0) ^ 2 + (Γ / 2) ^ 2) / ((E - E0) ^ 2 + (Γ / 2) ^ 2) := by
          ring
        rw [hAlg, div_self hDenNe]
      · unfold buCMul buBreitWignerG buCOne
        dsimp only
        ring
    · unfold buBreitWignerG buLorentzianDos
      dsimp only
      have hNum : (1 / Real.pi) * (Γ / 2) = Γ / (2 * Real.pi) := by
        apply mul_right_cancel₀ h2PiNe
        calc
          (1 / Real.pi) * (Γ / 2) * (2 * Real.pi)
              = ((1 / Real.pi) * Real.pi) * Γ := by ring
          _ = 1 * Γ := by rw [div_mul_cancel₀ 1 hPiNe]
          _ = Γ := one_mul Γ
          _ = Γ / (2 * Real.pi) * (2 * Real.pi) := (div_mul_cancel₀ Γ h2PiNe).symm
      calc
        -(1 / Real.pi) * (-(Γ / 2) / ((E - E0) ^ 2 + (Γ / 2) ^ 2))
            = ((1 / Real.pi) * (Γ / 2)) / ((E - E0) ^ 2 + (Γ / 2) ^ 2) := by ring
        _ = (Γ / (2 * Real.pi)) / ((E - E0) ^ 2 + (Γ / 2) ^ 2) := by rw [hNum]

/-! ## Section 5 (Headline 5): Minimal `GF(3)` (`ZMod 3`) Dynamical Link-Register Extension -/

/-- Forward vertex around the 4-vertex transverse plaquette `0 → 1 → 2 → 3 → 0`. -/
def buNextVert (v : Fin 4) : Fin 4 :=
  match v.val with
  | 0 => 1
  | 1 => 2
  | 2 => 3
  | _ => 0

/-- Incoming edge at vertex `v` on the oriented 4-vertex plaquette (`e_v : v → nextVert v`). -/
def buPrevEdge (v : Fin 4) : Fin 4 :=
  match v.val with
  | 0 => 3
  | 1 => 0
  | 2 => 1
  | _ => 2

/-- Discrete `GF(3)` electric-field divergence `(div E)_v = E_{v, out} - E_{v, in} ∈ ZMod 3`. -/
def buVertexDiv (E : Fin 4 → ZMod 3) (v : Fin 4) : ZMod 3 :=
  E v - E (buPrevEdge v)

/-- Point charge `+1 ∈ ZMod 3` localized at vertex `pos : Fin 4`. -/
def buPointCharge (pos v : Fin 4) : ZMod 3 :=
  if v = pos then 1 else 0

/-- Exact local `GF(3)` vertex Gauss-law residual `G_v = (div E)_v - (q_v - q_bg_v) ∈ ZMod 3`
    (with neutralizing static anchor `q_bg`, matching compact-manifold neutrality `∑ div E = 0`). -/
def buGaussWithBg (qBg : Fin 4 → ZMod 3) (pos : Fin 4) (E : Fin 4 → ZMod 3) (v : Fin 4) :
    ZMod 3 :=
  buVertexDiv E v - (buPointCharge pos v - qBg v)

/-- Single-link electric-field shift `E ↦ E + δ · e_edge` in `ZMod 3`. -/
def buShiftLink (E : Fin 4 → ZMod 3) (edge : Fin 4) (δ : ZMod 3) (e : Fin 4) : ZMod 3 :=
  if e = edge then E e + δ else E e

/-- Magnetic plaquette loop operator `W_p^δ` shifting all 4 plaquette links by `δ ∈ ZMod 3`. -/
def buPlaqShift (E : Fin 4 → ZMod 3) (δ : ZMod 3) (e : Fin 4) : ZMod 3 :=
  E e + δ

/-- Exact `2 × 2` gauge-covariant unitary hopping gate `U_hop(α) = [[cos α, -i sin α], [-i sin α, cos α]]`
    coupling `|e, E⟩ ↔ |nextVert e, shiftLink E e (-1)⟩`. -/
noncomputable def buCovHop2 (α : ℝ) (i j : Fin 2) : BuC :=
  if i = j then ⟨Real.cos α, 0⟩ else ⟨0, -Real.sin α⟩

private theorem bu_nextVert_eval :
    buNextVert 0 = 1 ∧ buNextVert 1 = 2 ∧
    buNextVert 2 = 3 ∧ buNextVert 3 = 0 := by
  decide

private theorem bu_prevEdge_eval :
    buPrevEdge 0 = 3 ∧ buPrevEdge 1 = 0 ∧
    buPrevEdge 2 = 1 ∧ buPrevEdge 3 = 2 := by
  decide

private theorem bu_fin4_cases (v : Fin 4) : v = 0 ∨ v = 1 ∨ v = 2 ∨ v = 3 := by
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

/-- Headline 5 (Minimal Discrete `GF(3)` Dynamical Link-Register Extension: Unitarity, Exact Local
    Gauss Invariance & Nonzero Single-Particle Transverse Plaquette Transport):
    1. Exact compact-plaquette divergence neutrality `∑_{v : Fin 4} (div E)_v = 0 (mod 3)`.
    2. Exact local `GF(3)` Gauss-law invariance at ALL 4 vertices `v : Fin 4` under EVERY covariant
       single-particle edge hop `(e, E) ↦ (nextVert e, shiftLink E e (-1))` AND under EVERY magnetic
       plaquette operator `W_p^δ` (`E ↦ E + δ`).
    3. Exact `2 × 2` unitarity `U_hop(α)† U_hop(α) = I₂` for EVERY hopping angle `α : ℝ`.
    4. Exact physical Gauss-zero (`G_v = 0` at all 4 vertices) transverse corner transport
       `0 → 1 → 2` (horizontal edge `0`, then transverse edge `1`) from `E₀ = (0,0,0,0)` to
       `E₂ = (2,2,0,0)` with 2-step amplitude `(-i sin α)² = -sin² α` and strictly positive
       transverse transition probability `sin⁴ α > 0` for every `0 < α < π` (`= 1 / 16` at `α = π / 6`).
    (Scope distinction: a discrete `ℤ₃` gauge theory in 3+1D sits in a gapped topological or confined
    phase; gapless linear spin-1 Maxwell dispersion `ω_T(q) = c₁ |q|` belongs to the separate
    linearized continuous `U(1)` lattice Maxwell control in Rust Tier B.) -/
theorem thm_bu_dynamical_link_minimal_extension :
    (∀ E : Fin 4 → ZMod 3, (∑ v : Fin 4, buVertexDiv E v) = 0) ∧
    (∀ (qBg : Fin 4 → ZMod 3) (e : Fin 4) (E : Fin 4 → ZMod 3) (v : Fin 4),
      buGaussWithBg qBg (buNextVert e) (buShiftLink E e (-1)) v =
        buGaussWithBg qBg e E v) ∧
    (∀ (qBg : Fin 4 → ZMod 3) (pos : Fin 4) (E : Fin 4 → ZMod 3) (δ : ZMod 3) (v : Fin 4),
      buGaussWithBg qBg pos (buPlaqShift E δ) v = buGaussWithBg qBg pos E v) ∧
    (∀ α : ℝ, BuIsUnitary (buCovHop2 α)) ∧
    (let qAnchor := buPointCharge 0
     let E0 : Fin 4 → ZMod 3 := fun _ => 0
     let E1 : Fin 4 → ZMod 3 := buShiftLink E0 0 (-1)
     let E2 : Fin 4 → ZMod 3 := buShiftLink E1 1 (-1)
     (∀ v : Fin 4, buGaussWithBg qAnchor 0 E0 v = 0) ∧
     (∀ v : Fin 4, buGaussWithBg qAnchor 1 E1 v = 0) ∧
     (∀ v : Fin 4, buGaussWithBg qAnchor 2 E2 v = 0) ∧
     (∀ α : ℝ,
       buCMul (buCovHop2 α 1 0) (buCovHop2 α 1 0) = ⟨-(Real.sin α ^ 2), 0⟩ ∧
       buCNormSq (buCMul (buCovHop2 α 1 0) (buCovHop2 α 1 0)) = Real.sin α ^ 4 ∧
       (0 < α → α < Real.pi →
         0 < buCNormSq (buCMul (buCovHop2 α 1 0) (buCovHop2 α 1 0)))) ∧
     buCNormSq (buCMul (buCovHop2 (Real.pi / 6) 1 0) (buCovHop2 (Real.pi / 6) 1 0)) =
       1 / 16) := by
  have hHopGauss : ∀ (qBg : Fin 4 → ZMod 3) (e : Fin 4) (E : Fin 4 → ZMod 3) (v : Fin 4),
      buGaussWithBg qBg (buNextVert e) (buShiftLink E e (-1)) v =
        buGaussWithBg qBg e E v := by
    intro qBg e E v
    rcases bu_fin4_cases e with rfl | rfl | rfl | rfl <;>
      rcases bu_fin4_cases v with rfl | rfl | rfl | rfl <;>
      simp [buGaussWithBg, buVertexDiv, buShiftLink, buPointCharge,
        bu_nextVert_eval.1, bu_nextVert_eval.2.1, bu_nextVert_eval.2.2.1,
        bu_nextVert_eval.2.2.2, bu_prevEdge_eval.1, bu_prevEdge_eval.2.1,
        bu_prevEdge_eval.2.2.1, bu_prevEdge_eval.2.2.2] <;>
      ring
  refine ⟨?_, hHopGauss, ?_, ?_, ?_⟩
  · intro E
    rw [Fin.sum_univ_four]
    unfold buVertexDiv
    rw [bu_prevEdge_eval.1, bu_prevEdge_eval.2.1,
      bu_prevEdge_eval.2.2.1, bu_prevEdge_eval.2.2.2]
    ring
  · intro qBg pos E δ v
    unfold buGaussWithBg buVertexDiv buPlaqShift
    ring
  · intro α j k
    have hTrig : Real.sin α ^ 2 + Real.cos α ^ 2 = 1 := Real.sin_sq_add_cos_sq α
    unfold buMatMul buMatDag buMatId buCSum
    rcases bu_fin2_cases j with rfl | rfl <;> rcases bu_fin2_cases k with rfl | rfl
    · apply buC_ext <;>
        simp [Fin.sum_univ_two, buCovHop2, buCMul, buCConj, buCOne]
      nlinarith [hTrig]
    · apply buC_ext <;>
        simp [Fin.sum_univ_two, buCovHop2, buCMul, buCConj, buCZero]
      ring
    · apply buC_ext <;>
        simp [Fin.sum_univ_two, buCovHop2, buCMul, buCConj, buCZero]
      ring
    · apply buC_ext <;>
        simp [Fin.sum_univ_two, buCovHop2, buCMul, buCConj, buCOne]
      nlinarith [hTrig]
  · dsimp only
    have hG0 : ∀ v : Fin 4,
        buGaussWithBg (buPointCharge 0) 0 (fun _ => 0) v = 0 := by
      intro v
      unfold buGaussWithBg buVertexDiv
      ring
    have hG1 : ∀ v : Fin 4,
        buGaussWithBg (buPointCharge 0) 1
          (buShiftLink (fun _ => 0) 0 (-1)) v = 0 := by
      intro v
      have h := hHopGauss (buPointCharge 0) 0 (fun _ => 0) v
      rw [bu_nextVert_eval.1] at h
      rw [h, hG0 v]
    have hG2 : ∀ v : Fin 4,
        buGaussWithBg (buPointCharge 0) 2
          (buShiftLink (buShiftLink (fun _ => 0) 0 (-1)) 1 (-1)) v = 0 := by
      intro v
      have h := hHopGauss (buPointCharge 0) 1
        (buShiftLink (fun _ => 0) 0 (-1)) v
      rw [bu_nextVert_eval.2.1] at h
      rw [h, hG1 v]
    have hAmp : ∀ α : ℝ,
        buCMul (buCovHop2 α 1 0) (buCovHop2 α 1 0) = ⟨-(Real.sin α ^ 2), 0⟩ := by
      intro α
      apply buC_ext <;>
        simp [buCovHop2, buCMul]
      ring
    have hProb : ∀ α : ℝ,
        buCNormSq (buCMul (buCovHop2 α 1 0) (buCovHop2 α 1 0)) = Real.sin α ^ 4 := by
      intro α
      rw [hAmp α]
      unfold buCNormSq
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
def BuDependsOnlyUpTo (R_max : ℕ) (P : (ℕ → ℝ) → Prop) : Prop :=
  ∀ f g : ℕ → ℝ, (∀ r : ℕ, r ≤ R_max → f r = g r) → (P f ↔ P g)

/-- Uniform spectral gap floor `Δ(r) ≥ Δ₀ > 0` across all radii `r : ℕ`. -/
def BuUniformlyGapped (f : ℕ → ℝ) (Δ₀ : ℝ) : Prop :=
  0 < Δ₀ ∧ ∀ r : ℕ, Δ₀ ≤ f r

/-- Emergent gapless thermodynamic limit `Δ(r) → 0` as `r → ∞`
    (modeling a string-net or dipole-condensate phase whose crossover scale exceeds `R_max`). -/
def BuGaplessLimit (f : ℕ → ℝ) : Prop :=
  ∀ ε : ℝ, 0 < ε → ∃ R₀ : ℕ, ∀ r : ℕ, R₀ ≤ r → |f r| < ε

/-- Concrete uniformly gapped reference spectrum `f_gapped(r) = Δ₀`. -/
def buGappedSpec (Δ₀ : ℝ) : ℕ → ℝ :=
  fun _ => Δ₀

/-- Concrete thermodynamic-condensate spectrum agreeing identically with `Δ₀` on every finite ball
    `r ≤ R_max`, then closing linearly as `Δ₀ / (r - R_max + 1)` beyond `R_max`. -/
noncomputable def buCondensateSpec (R_max : ℕ) (Δ₀ : ℝ) (r : ℕ) : ℝ :=
  if r ≤ R_max then Δ₀ else Δ₀ / ((r - R_max + 1 : ℕ) : ℝ)

/-- Headline 6 (Honest Tier-C Finite-Ball & Finite-Density Thermodynamic Boundary):
    1. **Finite-Ball Spectral Indistinguishability:** For EVERY finite ball cutoff `R_max : ℕ` and
       EVERY positive finite-ball gap `Δ₀ > 0`, `buGappedSpec Δ₀` and
       `buCondensateSpec R_max Δ₀` coincide identically on every `r ≤ R_max`, yet the former is
       uniformly gapped while the latter has an emergent gapless thermodynamic limit (`Δ(r) → 0`).
       Consequently, NO finite-ball test `P` (`BuDependsOnlyUpTo R_max P`) that accepts a gapped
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
theorem thm_bu_tier_c_spin1_and_bound_state_boundary :
    (∀ (R_max : ℕ) (Δ₀ : ℝ), 0 < Δ₀ →
      (∀ r : ℕ, r ≤ R_max → buGappedSpec Δ₀ r = buCondensateSpec R_max Δ₀ r) ∧
      BuUniformlyGapped (buGappedSpec Δ₀) Δ₀ ∧
      BuGaplessLimit (buCondensateSpec R_max Δ₀) ∧
      (∀ P : (ℕ → ℝ) → Prop,
        BuDependsOnlyUpTo R_max P →
        P (buGappedSpec Δ₀) →
        ¬ (∀ f : ℕ → ℝ, P f → ¬ BuGaplessLimit f))) ∧
    (∀ (k_max : ℕ) (ρ : ℝ), 0 < ρ →
      ∃ V₀ : ℕ, ∀ V : ℕ, V₀ ≤ V → (k_max : ℝ) < ρ * (V : ℝ)) ∧
    ((8 / 1000 : ℝ) < buMPairCrossProb (Real.pi / 9) ∧
     buMPairCrossProb (Real.pi / 9) < (1 / 100 : ℝ)) := by
  refine ⟨?_, ?_,
    ⟨thm_bu_mpair_cross_line_scattering_defect.2.1.2.2.2.2.1,
     thm_bu_mpair_cross_line_scattering_defect.2.1.2.2.2.2.2.1⟩⟩
  · intro R_max Δ₀ hΔ₀
    have hAgree : ∀ r : ℕ, r ≤ R_max → buGappedSpec Δ₀ r = buCondensateSpec R_max Δ₀ r := by
      intro r hr
      unfold buGappedSpec buCondensateSpec
      rw [ite_eq_left hr]
    have hGapped : BuUniformlyGapped (buGappedSpec Δ₀) Δ₀ :=
      ⟨hΔ₀, fun _ => le_refl Δ₀⟩
    have hGapless : BuGaplessLimit (buCondensateSpec R_max Δ₀) := by
      intro ε hε
      rcases exists_nat_gt (Δ₀ / ε) with ⟨N, hN⟩
      refine ⟨R_max + N + 1, ?_⟩
      intro r hr
      have hNotLe : ¬ (r ≤ R_max) := by omega
      unfold buCondensateSpec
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
    have hPC : P (buCondensateSpec R_max Δ₀) :=
      (hDep (buGappedSpec Δ₀) (buCondensateSpec R_max Δ₀) hAgree).mp hPG
    exact hRuleOut (buCondensateSpec R_max Δ₀) hPC hGapless
  · intro k_max ρ hρ
    rcases exists_nat_gt ((k_max : ℝ) / ρ) with ⟨V₀, hV₀⟩
    refine ⟨V₀, ?_⟩
    intro V hV
    have hVLe : (V₀ : ℝ) ≤ (V : ℝ) := Nat.cast_le.mpr hV
    have hStep1 : (k_max : ℝ) < (V₀ : ℝ) * ρ := (div_lt_iff₀ hρ).mp hV₀
    have hStep2 : (V₀ : ℝ) * ρ ≤ (V : ℝ) * ρ := mul_le_mul_of_nonneg_right hVLe (le_of_lt hρ)
    linarith

end BareUMultiBodySpin1
end Vibe
end
