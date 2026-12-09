module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.BigOperators.Ring.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dynamical 4D Self, Spontaneous A4 Lorentz Sync, and Intracranial CCEP

Scope: Five constructive Lean 4.35.0 theorems accompanying
`code/physics/dynamical-4d-self-spontaneous-lorentz-and-ccep.ts`,
`code/compute/physics/dynamical-4d-self-lorentz-ccep-rust/`,
`test/verify/dynamical-4d-self-spontaneous-lorentz-and-ccep.ts`, and
`note/dynamical-4d-self-spontaneous-lorentz-and-ccep.md`:
1. Multi-dimensional `Z_3` Kogut-Susskind vertex Gauss commutation `[U^t, G_v] = 0` for all
   `t : N`, exact `d`-dimensional flux-bag energy gap `d * g_string` (3D cube > 2D plaquette > 0),
   spectral confinement lower bound `(Delta - B)^2 / ((Delta - B)^2 + 4 B^2)`, and `C`-odd
   value-arrow reversal (`V_odd(0) = 0`, `V_odd(-phi) = -V_odd(phi)`).
2. Exact `24 = 6 + 18` 4D (`3D {4,3,4}` husk + `1D` bulk) unitary column-sum conservation,
   discrete Gauss-divergence continuity `Delta rho_husk + div_6 J_husk + J_bulk_out = 0`,
   global probability balance, and `1 / 18^D` bulk revival dilution (`18^4 = 104976`).
3. Exact `A_4` (order 12) `Sym^2_0(R^4)` quadrupole cancellation, irreducible `3 / 2` fixed-frame
   bare `|V_1>` obstruction, discrete synchronization Lyapunov strict descent, and the exact
   sharp asynchronous phase-slip jitter floor `(3 / 4) sigma^2 / T > eps <-> sigma^2 > 4 T eps / 3`.
4. Exact intracranial bipolar re-referencing common-mode rejection, trial-averaging linearity,
   stimulus-window artifact-mask invariance, and `PCI_st` state-transition nonnegativity.
5. Exact closed-form null moments for paired Wilcoxon signed-rank (`n = 7`: `W_max = 28`,
   `E_0 = 14`, `Var_0 = 35`) and two-sample Mann-Whitney `U` / ROC `AUC` (`E_0 = 1/2`).
Does not prove: Continuum 4D `SU(3)` Yang-Mills mass gap, spontaneous `A_4` frame derivation from
bare 0-frame `U` without an internal orientation register, or prospective IRB clinical trials
(`EXP-34` affective sEEG and `EXP-35` callosotomy).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Dynamical4DSelfSpontaneousLorentzAndCCEP

open scoped BigOperators Matrix

/-! ## Section 1: Multi-Dimensional `Z_3` Gauss Commutation and Confining Bag Gap -/

/-- Diagonal `Z_3` vertex Gauss operator with phase `omega^{q(i)}` on basis state `i : Fin n`. -/
noncomputable def z3GaussOp {n : ℕ} (q : Fin n → Fin 3) (omega : ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.diagonal (fun i => omega ^ (q i).val)

/-- A matrix `U` preserves the `Z_3` vertex charge `q` if every nonzero entry connects equal charges. -/
def preservesZ3Charge {n : ℕ} (q : Fin n → Fin 3) (U : Matrix (Fin n) (Fin n) ℂ) : Prop :=
  ∀ i j : Fin n, U i j ≠ 0 → q i = q j

/-- Peeling energy gap for a `d`-dimensional `Z_3` confining flux-bag at string tension `g_str`. -/
def bagPeelGap (d : ℕ) (g_str : ℝ) : ℝ :=
  (d : ℝ) * g_str

/-- Spectral confinement retention lower bound `(Delta - B)^2 / ((Delta - B)^2 + 4 B^2)`. -/
noncomputable def bagRetentionLower (Delta B : ℝ) : ℝ :=
  (Delta - B) ^ 2 / ((Delta - B) ^ 2 + 4 * B ^ 2)

/-- `C`-odd value-arrow cycle amplitude `A * sin(phi)`. -/
noncomputable def cOddValueArrow (phi A : ℝ) : ℝ :=
  A * Real.sin phi

private theorem comm_with_z3_gauss {n : ℕ} (q : Fin n → Fin 3) (omega : ℂ)
    (U : Matrix (Fin n) (Fin n) ℂ) (hPres : preservesZ3Charge q U) :
    U * z3GaussOp q omega = z3GaussOp q omega * U := by
  ext i j
  simp only [z3GaussOp, Matrix.mul_diagonal, Matrix.diagonal_mul]
  by_cases h0 : U i j = 0
  · simp [h0]
  · have hq : q i = q j := hPres i j h0
    rw [hq]
    ring

private theorem comm_pow_of_comm {n : ℕ} {U G : Matrix (Fin n) (Fin n) ℂ}
    (hComm : U * G = G * U) : ∀ t : ℕ, (U ^ t) * G = G * (U ^ t) := by
  intro t
  induction t with
  | zero => simp
  | succ k ih =>
      calc (U ^ (k + 1)) * G = (U ^ k * U) * G := by rw [pow_succ]
        _ = U ^ k * (U * G) := Matrix.mul_assoc _ _ _
        _ = U ^ k * (G * U) := by rw [hComm]
        _ = (U ^ k * G) * U := (Matrix.mul_assoc _ _ _).symm
        _ = (G * U ^ k) * U := by rw [ih]
        _ = G * (U ^ k * U) := Matrix.mul_assoc _ _ _
        _ = G * U ^ (k + 1) := by rw [pow_succ]

/-- **Headline Theorem 1 (`thm_d4sc_multidim_z3_gauss_commutation_and_confining_bag_gap`):**
    Scope: Proves all-time `Z_3` vertex Gauss commutation `[U^t, G_v] = 0` for any charge-preserving
    evolution matrix on any finite dimension `n`, strict dimensional hierarchy of the confining
    flux-bag gap (`0 < 2 g_str < 3 g_str`), positivity and strict monotonicity of the spectral
    confinement retention lower bound with concrete 3D bag witnesses, and exact `C`-odd value-arrow
    vanishing at `phi = 0` and sign reversal under `phi -> -phi`.
    Does not prove: Continuum 4D Yang-Mills string tension or thermal bag nucleation. -/
theorem thm_d4sc_multidim_z3_gauss_commutation_and_confining_bag_gap :
    (∀ (n : ℕ) (q : Fin n → Fin 3) (omega : ℂ) (U : Matrix (Fin n) (Fin n) ℂ),
      preservesZ3Charge q U →
      ∀ t : ℕ, (U ^ t) * z3GaussOp q omega = z3GaussOp q omega * (U ^ t)) ∧
    (∀ g_str : ℝ, 0 < g_str →
      bagPeelGap 0 g_str = 0 ∧
      0 < bagPeelGap 2 g_str ∧
      bagPeelGap 2 g_str < bagPeelGap 3 g_str) ∧
    (∀ Delta B : ℝ, 0 < B → B < Delta →
      0 < bagRetentionLower Delta B ∧ bagRetentionLower Delta B < 1) ∧
    (∀ Delta1 Delta2 B : ℝ, 0 < B → B < Delta1 → Delta1 < Delta2 →
      bagRetentionLower Delta1 B < bagRetentionLower Delta2 B) ∧
    (bagRetentionLower 3 1 = 1 / 2 ∧ bagRetentionLower 4 1 = 9 / 13) ∧
    (∀ A : ℝ, cOddValueArrow 0 A = 0 ∧
      ∀ phi : ℝ, cOddValueArrow (-phi) A = -(cOddValueArrow phi A)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro n q omega U hPres t
    exact comm_pow_of_comm (comm_with_z3_gauss q omega U hPres) t
  · intro g_str hg
    unfold bagPeelGap
    refine ⟨by norm_num, by norm_num; linarith, by norm_num; linarith⟩
  · intro Delta B hB hBD
    have hDiff : 0 < Delta - B := by linarith
    have hNumPos : 0 < (Delta - B) ^ 2 := sq_pos_of_pos hDiff
    have h4B2Pos : 0 < 4 * B ^ 2 := by positivity
    have hDenPos : 0 < (Delta - B) ^ 2 + 4 * B ^ 2 := by linarith
    unfold bagRetentionLower
    refine ⟨div_pos hNumPos hDenPos, (div_lt_one hDenPos).mpr (by linarith)⟩
  · intro Delta1 Delta2 B hB h1 h12
    have hd1 : 0 < Delta1 - B := by linarith
    have hd2 : 0 < Delta2 - B := by linarith
    have hSq : (Delta1 - B) ^ 2 < (Delta2 - B) ^ 2 := by nlinarith
    have hDen1 : 0 < (Delta1 - B) ^ 2 + 4 * B ^ 2 := by positivity
    have hDen2 : 0 < (Delta2 - B) ^ 2 + 4 * B ^ 2 := by positivity
    unfold bagRetentionLower
    rw [div_lt_div_iff₀ hDen1 hDen2]
    nlinarith [sq_pos_of_pos hB]
  · unfold bagRetentionLower
    constructor <;> norm_num
  · intro A
    unfold cOddValueArrow
    refine ⟨by simp, fun phi => by rw [Real.sin_neg]; ring⟩

/-! ## Section 2: Exact `24 = 6 + 18` 4D Husk-to-Bulk Column-Sum Unitary Continuity -/

/-- Number of `{4,3,4}` 3D husk ports (`0..5`) out of `24`. -/
def huskPortCount : ℕ :=
  (Finset.univ.filter (fun p : Fin 24 => p.val < 6)).card

/-- Number of bulk wake ports (`6..23`) out of `24`. -/
def bulkPortCount : ℕ :=
  (Finset.univ.filter (fun p : Fin 24 => 6 ≤ p.val)).card

/-- Exponential bulk revival dilution ceiling `1 / 18^D`. -/
noncomputable def bulkDilutionCeiling (D : ℕ) : ℝ :=
  1 / (18 : ℝ) ^ D

/-- **Headline Theorem 2 (`thm_d4sc_4d_husk_bulk_24_column_sum_unitary_continuity`):**
    Scope: Proves the exact `24 = 6 + 18` port partition, unit-norm column-sum probability
    conservation for every unitary `24 x 24` scattering matrix `S` (`Sᴴ * S = 1`), exact discrete
    4D Gauss-divergence column-sum continuity `Delta rho_husk + div_6 J_husk + J_bulk_out = 0`
    and global husk-plus-bulk probability balance for any finite 3D husk `Fin N`, and exact
    exponential `1 / 18^D` bulk revival suppression (`18^4 = 104976`).
    Does not prove: Continuum Navier-Stokes hydrodynamic limit or curved black-hole evaporation. -/
theorem thm_d4sc_4d_husk_bulk_24_column_sum_unitary_continuity :
    (huskPortCount = 6 ∧ bulkPortCount = 18 ∧ huskPortCount + bulkPortCount = 24) ∧
    (∀ S : Matrix (Fin 24) (Fin 24) ℂ, Sᴴ * S = 1 →
      ∀ q : Fin 24, (∑ p : Fin 24, Complex.normSq (S p q)) = 1) ∧
    (∀ (N : ℕ) (rhoCur rhoNext jHuskIn jHuskOut jBulkOut : Fin N → ℝ),
      (∀ x : Fin N, rhoNext x = jHuskIn x) →
      (∀ x : Fin N, jHuskOut x + jBulkOut x = rhoCur x) →
      (∀ x : Fin N,
        (rhoNext x - rhoCur x) + (jHuskOut x - jHuskIn x) + jBulkOut x = 0) ∧
      ((∑ x : Fin N, jHuskIn x) = (∑ x : Fin N, jHuskOut x) →
        (∑ x : Fin N, rhoNext x) + (∑ x : Fin N, jBulkOut x) = (∑ x : Fin N, rhoCur x))) ∧
    (∀ D : ℕ, 1 ≤ D →
      (18 : ℕ) ≤ 18 ^ D ∧ bulkDilutionCeiling D ≤ 1 / 18) ∧
    ((18 : ℕ) ^ 4 = 104976) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · refine ⟨by decide, by decide, by decide⟩
  · intro S hU q
    have hDiag : (Sᴴ * S) q q = (1 : Matrix (Fin 24) (Fin 24) ℂ) q q := by rw [hU]
    simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply_eq] at hDiag
    have hRe := congrArg Complex.re hDiag
    simp only [Complex.one_re, Complex.re_sum] at hRe
    have hTerm : ∀ p : Fin 24, (star (S p q) * S p q).re = Complex.normSq (S p q) := by
      intro p
      simp only [Complex.star_def, Complex.mul_re, Complex.conj_re, Complex.conj_im,
        Complex.normSq_apply]
      ring
    calc (∑ p : Fin 24, Complex.normSq (S p q))
        = ∑ p : Fin 24, (star (S p q) * S p q).re := by
            refine Finset.sum_congr rfl fun p _ => (hTerm p).symm
      _ = 1 := hRe
  · intro N rhoCur rhoNext jHuskIn jHuskOut jBulkOut hNext hCons
    refine ⟨?_, ?_⟩
    · intro x
      linarith [hNext x, hCons x]
    · intro hPerm
      have hSumNext : (∑ x : Fin N, rhoNext x) = ∑ x : Fin N, jHuskIn x :=
        Finset.sum_congr rfl fun x _ => hNext x
      have hSumCur : (∑ x : Fin N, rhoCur x) = ∑ x : Fin N, (jHuskOut x + jBulkOut x) :=
        Finset.sum_congr rfl fun x _ => (hCons x).symm
      rw [hSumNext, hPerm, hSumCur, Finset.sum_add_distrib]
  · intro D hD
    have hPowNat : (18 : ℕ) ^ 1 ≤ (18 : ℕ) ^ D := Nat.pow_le_pow_right (by decide) hD
    have h18 : (18 : ℕ) ≤ 18 ^ D := by simpa using hPowNat
    have h18R : (18 : ℝ) ≤ (18 : ℝ) ^ D := by exact_mod_cast h18
    unfold bulkDilutionCeiling
    refine ⟨h18, ?_⟩
    exact one_div_le_one_div_of_le (by norm_num) h18R
  · decide

/-! ## Section 3: Spontaneous `A_4` Frame Synchronization Lyapunov Descent and Jitter Floor -/

/-- Triality coset quadrupole axis-0 component for `A_4` frame state `f : Fin 12`. -/
noncomputable def a4Quad0 (f : Fin 12) : ℝ :=
  if f.val % 3 = 0 then 1 else -(1 / 2 : ℝ)

/-- Triality coset quadrupole axis-1 component for `A_4` frame state `f : Fin 12`. -/
noncomputable def a4Quad1 (f : Fin 12) : ℝ :=
  if f.val % 3 = 1 then 1 else -(1 / 2 : ℝ)

/-- Triality coset quadrupole axis-2 component for `A_4` frame state `f : Fin 12`. -/
noncomputable def a4Quad2 (f : Fin 12) : ℝ :=
  if f.val % 3 = 2 then 1 else -(1 / 2 : ℝ)

/-- Discrete `A_4` network synchronization Lyapunov potential counting disagreeing edges. -/
def syncPotential {N : ℕ} (edges : Finset (Fin N × Fin N)) (state : Fin N → Fin 12) : ℕ :=
  (edges.filter (fun e => state e.1 ≠ state e.2)).card

/-- Analytical per-tick asynchronous phase-slip quadrupole variance floor `(3 / 4) sigma^2 / T`. -/
noncomputable def a4JitterFloor (sigma T : ℝ) : ℝ :=
  (3 / 4 : ℝ) * sigma ^ 2 / T

/-- **Headline Theorem 3 (`thm_d4sc_a4_spontaneous_sync_lyapunov_and_jitter_floor`):**
    Scope: Proves exact `Sym^2_0(R^4)` traceless quadrupole cancellation across the 12-element
    `A_4` orbit, irreducible `O(1)` single-frame anisotropy norm `3 / 2` for bare 0-frame `|V_1>`,
    exact zero-characterization and strict descent of the discrete `A_4` network synchronization
    Lyapunov potential under disagreement-resolving local updates, and the exact sharp jitter
    obstruction equivalence `a4JitterFloor sigma T > eps <-> sigma^2 > (4 * T * eps) / 3`.
    Does not prove: Spontaneous generation of an internal 12-state register from bare 0-frame `U`. -/
theorem thm_d4sc_a4_spontaneous_sync_lyapunov_and_jitter_floor :
    ((∑ f : Fin 12, a4Quad0 f) = 0 ∧
     (∑ f : Fin 12, a4Quad1 f) = 0 ∧
     (∑ f : Fin 12, a4Quad2 f) = 0 ∧
     (∀ f : Fin 12, a4Quad0 f + a4Quad1 f + a4Quad2 f = 0 ∧
       a4Quad0 f ^ 2 + a4Quad1 f ^ 2 + a4Quad2 f ^ 2 = 3 / 2)) ∧
    (∀ (N : ℕ) (edges : Finset (Fin N × Fin N)) (state : Fin N → Fin 12),
      (syncPotential edges state = 0 ↔ ∀ e ∈ edges, state e.1 = state e.2)) ∧
    (∀ (N : ℕ) (edges : Finset (Fin N × Fin N)) (cur next : Fin N → Fin 12),
      (∀ e ∈ edges, next e.1 ≠ next e.2 → cur e.1 ≠ cur e.2) →
      (∃ e ∈ edges, cur e.1 ≠ cur e.2 ∧ next e.1 = next e.2) →
      syncPotential edges next < syncPotential edges cur) ∧
    (∀ sigma T eps : ℝ, 0 < T →
      a4JitterFloor 0 T = 0 ∧
      (a4JitterFloor sigma T > eps ↔ sigma ^ 2 > (4 * T * eps) / 3)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_, ?_⟩
    · simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, a4Quad0]
      norm_num
    · simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, a4Quad1]
      norm_num
    · simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, a4Quad2]
      norm_num
    · intro f
      fin_cases f <;> simp [a4Quad0, a4Quad1, a4Quad2] <;> norm_num
  · intro N edges state
    unfold syncPotential
    rw [Finset.card_eq_zero, Finset.filter_eq_empty_iff]
    constructor
    · intro h e he
      by_contra hne
      exact h he hne
    · intro h e he hne
      exact hne (h e he)
  · intro N edges cur next hSub ⟨e0, he0, hCurNe, hNextEq⟩
    unfold syncPotential
    apply Finset.card_lt_card
    rw [Finset.ssubset_iff_of_subset]
    · refine ⟨e0, Finset.mem_filter.mpr ⟨he0, hCurNe⟩, ?_⟩
      simp [hNextEq]
    · intro e he
      rcases Finset.mem_filter.mp he with ⟨hMem, hNe⟩
      exact Finset.mem_filter.mpr ⟨hMem, hSub e hMem hNe⟩
  · intro sigma T eps hT
    unfold a4JitterFloor
    refine ⟨by simp, ?_⟩
    constructor
    · intro hgt
      have hMul := (lt_div_iff₀ hT).mp hgt
      linarith
    · intro hgt
      exact (lt_div_iff₀ hT).mpr (by linarith)

/-! ## Section 4: Intracranial Bipolar Common-Mode Rejection and Artifact-Mask Invariance -/

/-- Bipolar cortical derivation `x_b(t) - x_a(t)` on a `C`-channel, `T`-sample recording. -/
def bipolarDerive {C T : ℕ} (x : Fin C → Fin T → ℝ) (a b : Fin C) (t : Fin T) : ℝ :=
  x b t - x a t

/-- Post-mask `PCI_st` nonnegative component contribution `n_resp * max(0, dnt)`. -/
def pciStComponent (n_resp : ℕ) (dnt : ℝ) : ℝ :=
  (n_resp : ℝ) * max 0 dnt

/-- **Headline Theorem 4 (`thm_d4sc_bipolar_ccep_common_mode_rejection_and_artifact_mask`):**
    Scope: Proves exact common-mode volume-conduction rejection `y_b(x + c * 1) = y_b(x)`, exact
    linearity and commutation with trial averaging, exact invariance of all post-mask evoked
    samples (`t >= m_end`) to arbitrary stimulus-window artifacts supported strictly on `t < m_end`,
    and nonnegativity of `PCI_st` state-transition complexity summands.
    Does not prove: Empirical clinical diagnostic accuracy on prospective hospital cohorts. -/
theorem thm_d4sc_bipolar_ccep_common_mode_rejection_and_artifact_mask :
    (∀ (C T : ℕ) (x : Fin C → Fin T → ℝ) (cm : Fin T → ℝ) (a b : Fin C) (t : Fin T),
      bipolarDerive (fun c s => x c s + cm s) a b t = bipolarDerive x a b t) ∧
    (∀ (C T K : ℕ) (trials : Fin K → Fin C → Fin T → ℝ) (w : ℝ) (a b : Fin C) (t : Fin T),
      w * (∑ k : Fin K, bipolarDerive (trials k) a b t) =
        bipolarDerive (fun c s => w * (∑ k : Fin K, trials k c s)) a b t) ∧
    (∀ (C T m_end : ℕ) (x art : Fin C → Fin T → ℝ) (a b : Fin C) (t : Fin T),
      (∀ c : Fin C, ∀ s : Fin T, m_end ≤ s.val → art c s = 0) →
      m_end ≤ t.val →
      bipolarDerive (fun c s => x c s + art c s) a b t = bipolarDerive x a b t) ∧
    (∀ (n_resp : ℕ) (dnt : ℝ), 0 ≤ pciStComponent n_resp dnt) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro C T x cm a b t
    unfold bipolarDerive
    ring
  · intro C T K trials w a b t
    unfold bipolarDerive
    rw [Finset.sum_sub_distrib, mul_sub]
  · intro C T m_end x art a b t hArt ht
    unfold bipolarDerive
    dsimp only
    rw [hArt b t ht, hArt a t ht]
    ring
  · intro n_resp dnt
    unfold pciStComponent
    exact mul_nonneg (Nat.cast_nonneg n_resp) (le_max_left 0 dnt)

/-! ## Section 5: Exact Wilcoxon Signed-Rank and Mann-Whitney ROC AUC Null Moments -/

/-- Closed-form maximum Wilcoxon signed-rank sum `n (n + 1) / 2`. -/
noncomputable def wilcoxonRankTotal (n : ℕ) : ℝ :=
  (n : ℝ) * ((n : ℝ) + 1) / 2

/-- Closed-form Wilcoxon null expectation `E_0[W+] = n (n + 1) / 4`. -/
noncomputable def wilcoxonNullMean (n : ℕ) : ℝ :=
  (n : ℝ) * ((n : ℝ) + 1) / 4

/-- Closed-form Wilcoxon null variance `Var_0[W+] = n (n + 1) (2 n + 1) / 24`. -/
noncomputable def wilcoxonNullVar (n : ℕ) : ℝ :=
  (n : ℝ) * ((n : ℝ) + 1) * (2 * (n : ℝ) + 1) / 24

/-- Two-sample Mann-Whitney ROC AUC `U / (n1 * n2)`. -/
noncomputable def mannWhitneyAuc (U : ℝ) (n1 n2 : ℕ) : ℝ :=
  U / ((n1 : ℝ) * (n2 : ℝ))

private theorem sum_ranks_eq (n : ℕ) :
    (∑ i : Fin n, ((i.val : ℝ) + 1)) = wilcoxonRankTotal n := by
  induction n with
  | zero =>
      simp [wilcoxonRankTotal]
  | succ k ih =>
      rw [Fin.sum_univ_castSucc]
      simp only [Fin.coe_castSucc, Fin.val_last, Nat.cast_add, Nat.cast_one]
      rw [ih]
      unfold wilcoxonRankTotal
      ring

private theorem sum_sq_ranks_eq (n : ℕ) :
    (∑ i : Fin n, ((i.val : ℝ) + 1) ^ 2) =
      (n : ℝ) * ((n : ℝ) + 1) * (2 * (n : ℝ) + 1) / 6 := by
  induction n with
  | zero =>
      simp
  | succ k ih =>
      rw [Fin.sum_univ_castSucc]
      simp only [Fin.coe_castSucc, Fin.val_last, Nat.cast_add, Nat.cast_one]
      rw [ih]
      ring

/-- **Headline Theorem 5 (`thm_d4sc_wilcoxon_and_mann_whitney_exact_null_moments`):**
    Scope: Proves exact closed-form rank-sum, null mean, and null variance identities for the
    paired Wilcoxon signed-rank test across all `n : N` together with the exact `n = 7` witness
    (`W_max = 28`, `E_0 = 14`, `Var_0 = 35`), and proves exact bounds `[0, 1]`, complement symmetry
    `AUC(U1) + AUC(U2) = 1`, exact null expectation `1 / 2`, and concrete `7 x 7` witness for the
    two-sample Mann-Whitney `U` / ROC `AUC` statistic.
    Does not prove: Empirical p-values on uncollected prospective cohorts. -/
theorem thm_d4sc_wilcoxon_and_mann_whitney_exact_null_moments :
    (∀ n : ℕ,
      (∑ i : Fin n, ((i.val : ℝ) + 1)) = wilcoxonRankTotal n ∧
      (1 / 2 : ℝ) * (∑ i : Fin n, ((i.val : ℝ) + 1)) = wilcoxonNullMean n ∧
      (1 / 4 : ℝ) * (∑ i : Fin n, ((i.val : ℝ) + 1) ^ 2) = wilcoxonNullVar n) ∧
    (wilcoxonRankTotal 7 = 28 ∧ wilcoxonNullMean 7 = 14 ∧ wilcoxonNullVar 7 = 35) ∧
    (∀ (n1 n2 : ℕ) (U1 U2 : ℝ), 0 < n1 → 0 < n2 →
      0 ≤ U1 → U1 ≤ (n1 : ℝ) * (n2 : ℝ) → U1 + U2 = (n1 : ℝ) * (n2 : ℝ) →
      0 ≤ mannWhitneyAuc U1 n1 n2 ∧
      mannWhitneyAuc U1 n1 n2 ≤ 1 ∧
      mannWhitneyAuc U1 n1 n2 + mannWhitneyAuc U2 n1 n2 = 1 ∧
      mannWhitneyAuc (((n1 : ℝ) * (n2 : ℝ)) / 2) n1 n2 = 1 / 2) ∧
    (mannWhitneyAuc 46 7 7 = 46 / 49 ∧ (9 / 10 : ℝ) < mannWhitneyAuc 46 7 7) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n
    refine ⟨sum_ranks_eq n, ?_, ?_⟩
    · rw [sum_ranks_eq n]
      unfold wilcoxonRankTotal wilcoxonNullMean
      ring
    · rw [sum_sq_ranks_eq n]
      unfold wilcoxonNullVar
      ring
  · unfold wilcoxonRankTotal wilcoxonNullMean wilcoxonNullVar
    refine ⟨by norm_num, by norm_num, by norm_num⟩
  · intro n1 n2 U1 U2 hn1 hn2 hU1Nonneg hU1Le hSum
    have hProdPos : 0 < (n1 : ℝ) * (n2 : ℝ) := by positivity
    have hProdNe : (n1 : ℝ) * (n2 : ℝ) ≠ 0 := ne_of_gt hProdPos
    unfold mannWhitneyAuc
    refine ⟨div_nonneg hU1Nonneg (le_of_lt hProdPos), (div_le_one hProdPos).mpr hU1Le, ?_, ?_⟩
    · rw [← add_div, hSum, div_self hProdNe]
    · field_simp [hProdNe]
  · unfold mannWhitneyAuc
    refine ⟨by norm_num, by norm_num⟩

end Dynamical4DSelfSpontaneousLorentzAndCCEP
end Vibe
