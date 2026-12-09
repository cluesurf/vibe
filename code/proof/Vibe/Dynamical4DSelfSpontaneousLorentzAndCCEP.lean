module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace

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

Scope: Five constructive Lean 4.35.0 theorems accompanying the Rust/TS verification modules:
1. Genuine `2 x 2` plaquette `Z_3` Kogut-Susskind link-matter Gauss law on `(v, e_0..e_3)`
   (`4 * 3^4 = 324` states): exact invariance under matter-link lockstep hops AND magnetic
   plaquette shifts, broken-lockstep violation, global charge neutrality, all-time `[U^t, G_u] = 0`,
   dynamical flux-string length gap `r * g_E`, spectral confinement bound, and `C`-odd `Z_3` loop
   chirality reversal `sin(3 phi)`.
2. Exact `24 = 6 + 18` 4D husk-bulk unitary column-sum conservation, bidirectional discrete
   Gauss-divergence continuity `Delta rho + div_6 J_husk + (J_bulk_out - J_bulk_in) = 0`,
   `b = 3, D = 4` tree size `121`, and exact `G_4` symmetric radial-shell reduction.
3. Explicit 12-element non-abelian `A_4 = 2T / {+-1}` orthogonal conjugation cancelling ALL 9
   components of `Sym^2_0(R^4)`, irreducible `3 / 2` bare obstruction, synchronous parallel PSD
   Lyapunov descent on any `d`-regular graph (`0 < alpha <= 1/2`), and sharp jitter floor
   `(3 / 4) sigma^2 / T > eps <-> sigma^2 > 4 T eps / 3`.
4. Exact intracranial bipolar common-mode rejection, trial-averaging linearity, stimulus-window
   artifact-mask invariance, and `PCI_st` state-transition nonnegativity.
5. Exact closed-form null moments for paired Wilcoxon signed-rank (`n = 7`: `W_max = 28`,
   `E_0 = 14`, `Var_0 = 35`) and two-sample Mann-Whitney `U` / ROC `AUC` (`E_0 = 1/2`).
Does not prove: Continuum 4D `SU(3)` Yang-Mills mass gap, spontaneous `A_4` frame derivation from
bare unitary 0-frame `U` without dissipative/open-bath relaxation, or prospective IRB clinical
trials (`EXP-34` affective sEEG and `EXP-35` callosotomy).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Dynamical4DSelfSpontaneousLorentzAndCCEP

open scoped BigOperators Matrix

/-! ## Section 1: Genuine `Z_3` Kogut-Susskind Plaquette Gauss Law and Confining Flux-String -/

/-- Basis state of the full `4 * 3^4 = 324`-dimensional `2 x 2` plaquette `Z_3` link-matter space:
    one dynamical `+1` matter charge at vertex `pos : Fin 4` (with static `-1` sink at vertex `0`)
    and four dynamical `Z_3` electric-flux links `links : Fin 4 -> ZMod 3` on edges `k -> k + 1`. -/
structure PlaqState where
  pos : Fin 4
  links : Fin 4 → ZMod 3

/-- Next vertex `(u + 1) mod 4` around the oriented `2 x 2` square plaquette. -/
def nextVert (u : Fin 4) : Fin 4 :=
  ⟨(u.val + 1) % 4, Nat.mod_lt _ (by decide)⟩

/-- Previous vertex `(u + 3) mod 4` around the oriented `2 x 2` square plaquette. -/
def prevVert (u : Fin 4) : Fin 4 :=
  ⟨(u.val + 3) % 4, Nat.mod_lt _ (by decide)⟩

/-- Net `Z_3` matter charge at vertex `u`: `+1` where the dynamical charge sits, `-1` at sink `0`. -/
def plaqMatterCharge (u pos : Fin 4) : ZMod 3 :=
  (if u = pos then (1 : ZMod 3) else 0) + (if u = 0 then (2 : ZMod 3) else 0)

/-- Site-dependent Kogut-Susskind vertex Gauss charge `div_u(E) - q_u` in `ZMod 3`. -/
def plaqGaussCharge (u : Fin 4) (s : PlaqState) : ZMod 3 :=
  s.links u - s.links (prevVert u) - plaqMatterCharge u s.pos

/-- Gauge-invariant matter-link lockstep hop along oriented edge `k -> k + 1`:
    moves matter from `k` to `k + 1` and simultaneously shifts `e_k -> e_k - 1 (mod 3)`. -/
def plaqLockstepHop (k : Fin 4) (s : PlaqState) : PlaqState :=
  { pos := nextVert k
    links := fun e => if e = k then s.links e - 1 else s.links e }

/-- Uncoupled matter hop along edge `k -> k + 1` WITHOUT shifting link `e_k` (Mutant M1 witness). -/
def plaqBrokenHop (k : Fin 4) (s : PlaqState) : PlaqState :=
  { pos := nextVert k
    links := s.links }

/-- Magnetic plaquette shift operator `W_square`: shifts ALL four links `e_k -> e_k + 1 (mod 3)`. -/
def plaqMagShift (s : PlaqState) : PlaqState :=
  { pos := s.pos
    links := fun e => s.links e + 1 }

/-- Diagonal `Z_3` vertex Gauss operator with phase `omega^{q(i)}` on basis state `i : Fin n`. -/
noncomputable def z3GaussOp {n : ℕ} (q : Fin n → Fin 3) (omega : ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.diagonal (fun i => omega ^ (q i).val)

/-- A matrix `U` preserves the `Z_3` vertex charge `q` if every nonzero entry connects equal charges. -/
def preservesZ3Charge {n : ℕ} (q : Fin n → Fin 3) (U : Matrix (Fin n) (Fin n) ℂ) : Prop :=
  ∀ i j : Fin n, U i j ≠ 0 → q i = q j

/-- Electric-flux string energy for `r` active dynamical `Z_3` links at uniform coupling `g_E`. -/
def fluxStringEnergy (r : ℕ) (g_E : ℝ) : ℝ :=
  (r : ℝ) * g_E

/-- Spectral confinement retention lower bound `(Delta - B)^2 / ((Delta - B)^2 + 4 B^2)`. -/
noncomputable def bagRetentionLower (Delta B : ℝ) : ℝ :=
  (Delta - B) ^ 2 / ((Delta - B) ^ 2 + 4 * B ^ 2)

/-- `C`-odd `Z_3` magnetic plaquette 3-cycle interference amplitude `A * sin(3 * phi)`. -/
noncomputable def cOddZ3LoopArrow (phi A : ℝ) : ℝ :=
  A * Real.sin (3 * phi)

private theorem plaqLockstepHop_preserves_gauss (k u : Fin 4) (s : PlaqState) (hPos : s.pos = k) :
    plaqGaussCharge u (plaqLockstepHop k s) = plaqGaussCharge u s := by
  unfold plaqGaussCharge plaqLockstepHop plaqMatterCharge
  rw [hPos]
  fin_cases k <;> fin_cases u <;> simp [nextVert, prevVert] <;> ring

private theorem plaqBrokenHop_violates_gauss (k : Fin 4) (s : PlaqState) (hPos : s.pos = k) :
    plaqGaussCharge k (plaqBrokenHop k s) ≠ plaqGaussCharge k s := by
  unfold plaqGaussCharge plaqBrokenHop plaqMatterCharge
  rw [hPos]
  intro hEq
  have h10 : (1 : ZMod 3) ≠ 0 := by decide
  fin_cases k <;> simp [nextVert, prevVert] at hEq <;> exact h10 (by linear_combination hEq)

private theorem plaqMagShift_preserves_gauss (u : Fin 4) (s : PlaqState) :
    plaqGaussCharge u (plaqMagShift s) = plaqGaussCharge u s := by
  unfold plaqGaussCharge plaqMagShift
  simp only
  ring

private theorem plaqGaussCharge_sum_zero (s : PlaqState) :
    (∑ u : Fin 4, plaqGaussCharge u s) = 0 := by
  unfold plaqGaussCharge plaqMatterCharge
  rcases s with ⟨pos, links⟩
  simp only [Fin.sum_univ_four]
  have h3 : (3 : ZMod 3) = 0 := by decide
  fin_cases pos <;> simp [prevVert] <;> linear_combination -h3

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
    Scope: Proves exact `2 x 2` plaquette `Z_3` Kogut-Susskind vertex Gauss invariance under BOTH
    matter-link lockstep hopping and magnetic plaquette shifts across all `4 * 3^4 = 324` states,
    strict Gauss violation under unshifted matter hopping, global Gauss charge neutrality
    `sum_u g_u = 0`, all-time matrix commutation `[U^t, G_v] = 0`, uniform-coupling dynamical
    flux-string energy growth `fluxStringEnergy r g_E`, spectral confinement retention monotonicity,
    and exact `C`-odd `Z_3` 3-cycle chirality reversal `sin(3 phi)`.
    Does not prove: Continuum 4D Yang-Mills string tension or thermal bag nucleation. -/
theorem thm_d4sc_multidim_z3_gauss_commutation_and_confining_bag_gap :
    (∀ (k u : Fin 4) (s : PlaqState), s.pos = k →
      plaqGaussCharge u (plaqLockstepHop k s) = plaqGaussCharge u s) ∧
    (∀ (k : Fin 4) (s : PlaqState), s.pos = k →
      plaqGaussCharge k (plaqBrokenHop k s) ≠ plaqGaussCharge k s) ∧
    (∀ (u : Fin 4) (s : PlaqState),
      plaqGaussCharge u (plaqMagShift s) = plaqGaussCharge u s) ∧
    (∀ s : PlaqState, (∑ u : Fin 4, plaqGaussCharge u s) = 0) ∧
    (∀ (n : ℕ) (q : Fin n → Fin 3) (omega : ℂ) (U : Matrix (Fin n) (Fin n) ℂ),
      preservesZ3Charge q U →
      ∀ t : ℕ, (U ^ t) * z3GaussOp q omega = z3GaussOp q omega * (U ^ t)) ∧
    (∀ g_E : ℝ, 0 < g_E →
      fluxStringEnergy 0 g_E = 0 ∧
      0 < fluxStringEnergy 1 g_E ∧
      ∀ r : ℕ, fluxStringEnergy r g_E < fluxStringEnergy (r + 1) g_E) ∧
    (∀ Delta1 Delta2 B : ℝ, 0 < B → B < Delta1 → Delta1 < Delta2 →
      0 < bagRetentionLower Delta1 B ∧
      bagRetentionLower Delta1 B < bagRetentionLower Delta2 B ∧
      bagRetentionLower Delta2 B < 1) ∧
    (∀ A : ℝ, cOddZ3LoopArrow 0 A = 0 ∧
      ∀ phi : ℝ, cOddZ3LoopArrow (-phi) A = -(cOddZ3LoopArrow phi A)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · exact plaqLockstepHop_preserves_gauss
  · exact plaqBrokenHop_violates_gauss
  · exact plaqMagShift_preserves_gauss
  · exact plaqGaussCharge_sum_zero
  · intro n q omega U hPres t
    exact comm_pow_of_comm (comm_with_z3_gauss q omega U hPres) t
  · intro g_E hg
    unfold fluxStringEnergy
    refine ⟨by norm_num, by norm_num; linarith, fun r => ?_⟩
    push_cast
    nlinarith
  · intro Delta1 Delta2 B hB h1 h12
    have hd1 : 0 < Delta1 - B := by linarith
    have hd2 : 0 < Delta2 - B := by linarith
    have hSq : (Delta1 - B) ^ 2 < (Delta2 - B) ^ 2 := by nlinarith
    have hNum1 : 0 < (Delta1 - B) ^ 2 := sq_pos_of_pos hd1
    have h4B2 : 0 < 4 * B ^ 2 := by positivity
    have hDen1 : 0 < (Delta1 - B) ^ 2 + 4 * B ^ 2 := by linarith
    have hDen2 : 0 < (Delta2 - B) ^ 2 + 4 * B ^ 2 := by positivity
    unfold bagRetentionLower
    refine ⟨div_pos hNum1 hDen1, ?_, (div_lt_one hDen2).mpr (by linarith)⟩
    rw [div_lt_div_iff₀ hDen1 hDen2]
    nlinarith [sq_pos_of_pos hB, hSq]
  · intro A
    unfold cOddZ3LoopArrow
    refine ⟨by simp, fun phi => ?_⟩
    have hNeg : 3 * (-phi) = -(3 * phi) := by ring
    rw [hNeg, Real.sin_neg]
    ring

/-! ## Section 2: Exact `24 = 6 + 18` Bidirectional 4D Husk-Bulk Continuity and Tree Collapse -/

/-- Number of `{4,3,4}` 3D husk ports (`0..5`) out of `24`. -/
def huskPortCount : ℕ :=
  (Finset.univ.filter (fun p : Fin 24 => p.val < 6)).card

/-- Number of bulk wake ports (`6..23`) out of `24`. -/
def bulkPortCount : ℕ :=
  (Finset.univ.filter (fun p : Fin 24 => 6 ≤ p.val)).card

/-- Total nodes in a rooted `b`-ary branching bulk tree of depth `D`: `sum_{d=0}^D b^d`. -/
def branchingTreeNodes (b D : ℕ) : ℕ :=
  ∑ d ∈ Finset.range (D + 1), b ^ d

/-- **Headline Theorem 2 (`thm_d4sc_4d_husk_bulk_24_column_sum_unitary_continuity`):**
    Scope: Proves the exact `24 = 6 + 18` port partition, unit-norm column-sum probability
    conservation for every unitary `24 x 24` scattering matrix `S` (`Sᴴ * S = 1`), exact
    bidirectional discrete 4D Gauss-divergence continuity
    `(rhoNext - rhoCur) + (jHuskOut - jHuskIn) + (jBulkOut - jBulkIn) = 0` and global balance
    with nonzero bulk return `jBulkIn`, exact `b = 3, D = 4` tree size `121`, and the exact
    `G_4` symmetric radial-shell reduction identity `(-1/2)^2 + (sqrt 3 / 2)^2 = 1`.
    Does not prove: Continuum Navier-Stokes hydrodynamic limit or curved black-hole evaporation. -/
theorem thm_d4sc_4d_husk_bulk_24_column_sum_unitary_continuity :
    (huskPortCount = 6 ∧ bulkPortCount = 18 ∧ huskPortCount + bulkPortCount = 24) ∧
    (∀ S : Matrix (Fin 24) (Fin 24) ℂ, Sᴴ * S = 1 →
      ∀ q : Fin 24, (∑ p : Fin 24, Complex.normSq (S p q)) = 1) ∧
    (∀ (N : ℕ) (rhoCur rhoNext jHuskIn jHuskOut jBulkIn jBulkOut : Fin N → ℝ),
      (∀ x : Fin N, rhoNext x = jHuskIn x + jBulkIn x) →
      (∀ x : Fin N, jHuskOut x + jBulkOut x = rhoCur x) →
      (∀ x : Fin N,
        (rhoNext x - rhoCur x) + (jHuskOut x - jHuskIn x) + (jBulkOut x - jBulkIn x) = 0) ∧
      ((∑ x : Fin N, jHuskIn x) = (∑ x : Fin N, jHuskOut x) →
        (∑ x : Fin N, rhoNext x) + (∑ x : Fin N, jBulkOut x) =
          (∑ x : Fin N, rhoCur x) + (∑ x : Fin N, jBulkIn x))) ∧
    (branchingTreeNodes 3 4 = 121) ∧
    ((-1 / 2 : ℝ) ^ 2 + (Real.sqrt 3 / 2) ^ 2 = 1 ∧
      (1 / 2 : ℝ) * Real.sqrt 3 - 1 / Real.sqrt 3 = (1 / 2 : ℝ) * (1 / Real.sqrt 3)) := by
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
  · intro N rhoCur rhoNext jHuskIn jHuskOut jBulkIn jBulkOut hNext hCons
    refine ⟨?_, ?_⟩
    · intro x
      linarith [hNext x, hCons x]
    · intro hPerm
      have hSumNext : (∑ x : Fin N, rhoNext x) = (∑ x : Fin N, jHuskIn x) + (∑ x : Fin N, jBulkIn x) := by
        rw [← Finset.sum_add_distrib]
        exact Finset.sum_congr rfl fun x _ => hNext x
      have hSumCur : (∑ x : Fin N, rhoCur x) = (∑ x : Fin N, jHuskOut x) + (∑ x : Fin N, jBulkOut x) := by
        rw [← Finset.sum_add_distrib]
        exact Finset.sum_congr rfl fun x _ => (hCons x).symm
      linarith
  · decide
  · have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hPos3 : Real.sqrt 3 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
    constructor
    · nlinarith [hSq3]
    · field_simp [hPos3]
      nlinarith [hSq3]

/-! ## Section 3: Exact 9-Component `A_4` Annihilation on `Sym^2_0(R^4)` and Parallel Lyapunov Descent -/

/-- Left-multiplication `4 x 4` real matrix of a quaternion `(a, b, c, d)`. -/
def quatLeftMat (a b c d : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![a, -b, -c, -d;
     b,  a, -d,  c;
     c,  d,  a, -b;
     d, -c,  b,  a]

/-- Explicit 12 representatives of the non-abelian alternating group `A_4 = 2T / {+-1}`
    acting orthogonally on `R^4` by left unit-quaternion multiplication. -/
noncomputable def a4LeftMat (g : Fin 12) : Matrix (Fin 4) (Fin 4) ℝ :=
  match g.val with
  | 0 => quatLeftMat 1 0 0 0
  | 1 => quatLeftMat 0 1 0 0
  | 2 => quatLeftMat 0 0 1 0
  | 3 => quatLeftMat 0 0 0 1
  | 4 => quatLeftMat (1 / 2) (1 / 2) (1 / 2) (1 / 2)
  | 5 => quatLeftMat (1 / 2) (1 / 2) (1 / 2) (-(1 / 2))
  | 6 => quatLeftMat (1 / 2) (1 / 2) (-(1 / 2)) (1 / 2)
  | 7 => quatLeftMat (1 / 2) (1 / 2) (-(1 / 2)) (-(1 / 2))
  | 8 => quatLeftMat (1 / 2) (-(1 / 2)) (1 / 2) (1 / 2)
  | 9 => quatLeftMat (1 / 2) (-(1 / 2)) (1 / 2) (-(1 / 2))
  | 10 => quatLeftMat (1 / 2) (-(1 / 2)) (-(1 / 2)) (1 / 2)
  | _ => quatLeftMat (1 / 2) (-(1 / 2)) (-(1 / 2)) (-(1 / 2))

/-- Concrete `Sym^2_0(R^4)` bare fixed-frame quadrupole witness with Frobenius norm squared `3 / 2`. -/
noncomputable def bareQuadWitness : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(1 / 2 : ℝ), (1 / 2 : ℝ), 0, 0;
     (1 / 2 : ℝ), (1 / 2 : ℝ), 0, 0;
     0, 0, -(1 / 2 : ℝ), 0;
     0, 0, 0, -(1 / 2 : ℝ)]

/-- Damped parallel-relaxation bilinear coupling form `⟨X, W Y⟩` on a `d`-regular graph, where
    `W = (1 - alpha) I + (alpha / d) A`. For `0 < alpha <= 1/2`, `W` is positive semidefinite. -/
noncomputable def syncBilinear {N m : ℕ} (adj : Fin N → Fin N → ℝ) (d alpha : ℝ)
    (X Y : Fin N → Fin m → ℝ) : ℝ :=
  (1 - alpha) * (∑ x : Fin N, ∑ c : Fin m, X x c * Y x c) +
    (alpha / d) * (∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, X x c * Y y c))

/-- Analytical per-tick asynchronous phase-slip quadrupole variance floor `(3 / 4) sigma^2 / T`. -/
noncomputable def a4JitterFloor (sigma T : ℝ) : ℝ :=
  (3 / 4 : ℝ) * sigma ^ 2 / T

private theorem quatLeftMat_orth (a b c d : ℝ) (hNorm : a ^ 2 + b ^ 2 + c ^ 2 + d ^ 2 = 1) :
    quatLeftMat a b c d * (quatLeftMat a b c d)ᵀ = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [quatLeftMat, Matrix.mul_apply, Fin.sum_univ_four] <;>
    linarith [hNorm]

private theorem a4LeftMat_orth (g : Fin 12) :
    a4LeftMat g * (a4LeftMat g)ᵀ = 1 := by
  fin_cases g <;> apply quatLeftMat_orth <;> norm_num

private theorem v4_annihilates_sym2_0 (Q : Matrix (Fin 4) (Fin 4) ℝ)
    (hSym : Qᵀ = Q) (hTr : Matrix.trace Q = 0) :
    a4LeftMat 0 * Q * (a4LeftMat 0)ᵀ +
    a4LeftMat 1 * Q * (a4LeftMat 1)ᵀ +
    a4LeftMat 2 * Q * (a4LeftMat 2)ᵀ +
    a4LeftMat 3 * Q * (a4LeftMat 3)ᵀ = 0 := by
  have hTrExp : Q 0 0 + Q 1 1 + Q 2 2 + Q 3 3 = 0 := by
    simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_four] using hTr
  have hS : ∀ i j : Fin 4, Q j i = Q i j := fun i j => by
    have := congrFun (congrFun hSym i) j
    simpa [Matrix.transpose_apply] using this
  have h10 : Q 1 0 = Q 0 1 := hS 0 1
  have h20 : Q 2 0 = Q 0 2 := hS 0 2
  have h30 : Q 3 0 = Q 0 3 := hS 0 3
  have h21 : Q 2 1 = Q 1 2 := hS 1 2
  have h31 : Q 3 1 = Q 1 3 := hS 1 3
  have h32 : Q 3 2 = Q 2 3 := hS 2 3
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [a4LeftMat, quatLeftMat, Matrix.mul_apply, Matrix.vecMul, dotProduct, Fin.sum_univ_four] <;>
    linarith [hTrExp, h10, h20, h30, h21, h31, h32]

private theorem quatLeftMat_orth_left (a b c d : ℝ) (hNorm : a ^ 2 + b ^ 2 + c ^ 2 + d ^ 2 = 1) :
    (quatLeftMat a b c d)ᵀ * quatLeftMat a b c d = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [quatLeftMat, Matrix.mul_apply, Fin.sum_univ_four] <;>
    linarith [hNorm]

private theorem a4LeftMat_orth_left (g : Fin 12) :
    (a4LeftMat g)ᵀ * a4LeftMat g = 1 := by
  fin_cases g <;> apply quatLeftMat_orth_left <;> norm_num

private theorem orth_conj_sym2_0 (L Q : Matrix (Fin 4) (Fin 4) ℝ)
    (hOrthLeft : Lᵀ * L = 1) (hSym : Qᵀ = Q) (hTr : Matrix.trace Q = 0) :
    (L * Q * Lᵀ)ᵀ = L * Q * Lᵀ ∧ Matrix.trace (L * Q * Lᵀ) = 0 := by
  constructor
  · rw [Matrix.transpose_mul, Matrix.transpose_mul, Matrix.transpose_transpose, hSym, Matrix.mul_assoc]
  · rw [Matrix.trace_mul_cycle, hOrthLeft, Matrix.one_mul, hTr]

private theorem neg_conj_eq (L Q : Matrix (Fin 4) (Fin 4) ℝ) :
    (-L) * Q * (-L)ᵀ = L * Q * Lᵀ := by
  simp [Matrix.transpose_neg]

private theorem a4_coset_identities :
    a4LeftMat 9 = -(a4LeftMat 1 * a4LeftMat 4) ∧
    a4LeftMat 10 = -(a4LeftMat 2 * a4LeftMat 4) ∧
    a4LeftMat 7 = -(a4LeftMat 3 * a4LeftMat 4) ∧
    a4LeftMat 5 = a4LeftMat 1 * a4LeftMat 11 ∧
    a4LeftMat 8 = a4LeftMat 2 * a4LeftMat 11 ∧
    a4LeftMat 6 = a4LeftMat 3 * a4LeftMat 11 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      simp [a4LeftMat, quatLeftMat, Matrix.mul_apply, Fin.sum_univ_four])

private theorem sum_fin12_cosets {M : Type*} [AddCommGroup M] (f : Fin 12 → M) :
    (∑ g : Fin 12, f g) =
      (f 0 + f 1 + f 2 + f 3) +
      (f 4 + f 9 + f 10 + f 7) +
      (f 11 + f 5 + f 8 + f 6) := by
  rw [Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
      Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
      Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_one]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + (f 8 + (f 9 + (f 10 + f 11)))))))))) = _
  abel

private theorem a4_annihilates_all_sym2_0 (Q : Matrix (Fin 4) (Fin 4) ℝ)
    (hSym : Qᵀ = Q) (hTr : Matrix.trace Q = 0) :
    (∑ g : Fin 12, a4LeftMat g * Q * (a4LeftMat g)ᵀ) = 0 := by
  rcases a4_coset_identities with ⟨h9, h10, h7, h5, h8, h6⟩
  have hQ4 := orth_conj_sym2_0 (a4LeftMat 4) Q (a4LeftMat_orth_left 4) hSym hTr
  have hQ11 := orth_conj_sym2_0 (a4LeftMat 11) Q (a4LeftMat_orth_left 11) hSym hTr
  have hC0 := v4_annihilates_sym2_0 Q hSym hTr
  have hC1 := v4_annihilates_sym2_0 (a4LeftMat 4 * Q * (a4LeftMat 4)ᵀ) hQ4.1 hQ4.2
  have hC2 := v4_annihilates_sym2_0 (a4LeftMat 11 * Q * (a4LeftMat 11)ᵀ) hQ11.1 hQ11.2
  have hL0 : a4LeftMat 0 = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [a4LeftMat, quatLeftMat]
  simp only [hL0, Matrix.transpose_one, Matrix.one_mul, Matrix.mul_one] at hC1 hC2
  have hConjMul : ∀ A B : Matrix (Fin 4) (Fin 4) ℝ,
      (A * B) * Q * (A * B)ᵀ = A * (B * Q * Bᵀ) * Aᵀ := by
    intro A B
    rw [Matrix.transpose_mul]
    simp [Matrix.mul_assoc]
  rw [sum_fin12_cosets (fun g => a4LeftMat g * Q * (a4LeftMat g)ᵀ)]
  rw [h9, h10, h7, h5, h8, h6, neg_conj_eq, neg_conj_eq, neg_conj_eq,
      hConjMul, hConjMul, hConjMul, hConjMul, hConjMul, hConjMul]
  rw [hC0, hC1, hC2]
  simp

private theorem syncBilinear_psd {N m : ℕ} (adj : Fin N → Fin N → ℝ) (d alpha : ℝ)
    (hd : 0 < d) (hAlphaPos : 0 ≤ alpha) (hAlphaHalf : alpha ≤ 1 / 2)
    (hNonneg : ∀ x y : Fin N, 0 ≤ adj x y)
    (hSym : ∀ x y : Fin N, adj x y = adj y x)
    (hReg : ∀ x : Fin N, (∑ y : Fin N, adj x y) = d)
    (Z : Fin N → Fin m → ℝ) :
    0 ≤ syncBilinear adj d alpha Z Z := by
  have hdNe : d ≠ 0 := ne_of_gt hd
  have hSelfTerm :
      ∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, Z x c ^ 2) =
        d * (∑ x : Fin N, ∑ c : Fin m, Z x c ^ 2) := by
    calc ∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, Z x c ^ 2)
        = ∑ x : Fin N, (∑ y : Fin N, adj x y) * (∑ c : Fin m, Z x c ^ 2) := by
            refine Finset.sum_congr rfl fun x _ => (Finset.sum_mul _ _ _).symm
      _ = ∑ x : Fin N, d * (∑ c : Fin m, Z x c ^ 2) := by
            refine Finset.sum_congr rfl fun x _ => by rw [hReg x]
      _ = d * (∑ x : Fin N, ∑ c : Fin m, Z x c ^ 2) := (Finset.mul_sum _ _ _).symm
  have hOtherTerm :
      ∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, Z y c ^ 2) =
        d * (∑ x : Fin N, ∑ c : Fin m, Z x c ^ 2) := by
    rw [Finset.sum_comm]
    calc ∑ y : Fin N, ∑ x : Fin N, adj x y * (∑ c : Fin m, Z y c ^ 2)
        = ∑ y : Fin N, ∑ x : Fin N, adj y x * (∑ c : Fin m, Z y c ^ 2) := by
            refine Finset.sum_congr rfl fun y _ => Finset.sum_congr rfl fun x _ => by rw [hSym x y]
      _ = d * (∑ y : Fin N, ∑ c : Fin m, Z y c ^ 2) := hSelfTerm
  have hSqNonneg :
      0 ≤ ∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, (Z x c + Z y c) ^ 2) := by
    refine Finset.sum_nonneg fun x _ => Finset.sum_nonneg fun y _ => ?_
    exact mul_nonneg (hNonneg x y) (Finset.sum_nonneg fun c _ => sq_nonneg _)
  have hSqExpand :
      ∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, (Z x c + Z y c) ^ 2) =
        2 * d * (∑ x : Fin N, ∑ c : Fin m, Z x c ^ 2) +
          2 * (∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, Z x c * Z y c)) := by
    have hPoint : ∀ x y : Fin N,
        adj x y * (∑ c : Fin m, (Z x c + Z y c) ^ 2) =
          adj x y * (∑ c : Fin m, Z x c ^ 2) +
          2 * (adj x y * (∑ c : Fin m, Z x c * Z y c)) +
          adj x y * (∑ c : Fin m, Z y c ^ 2) := by
      intro x y
      have hInner : (∑ c : Fin m, (Z x c + Z y c) ^ 2) =
          (∑ c : Fin m, Z x c ^ 2) + 2 * (∑ c : Fin m, Z x c * Z y c) +
          (∑ c : Fin m, Z y c ^ 2) := by
        have h1 : ∀ c : Fin m, (Z x c + Z y c) ^ 2 =
            Z x c ^ 2 + 2 * (Z x c * Z y c) + Z y c ^ 2 := fun c => by ring
        simp_rw [h1, Finset.sum_add_distrib, Finset.mul_sum]
      rw [hInner]
      ring
    simp_rw [hPoint, Finset.sum_add_distrib, ← Finset.mul_sum]
    rw [hSelfTerm, hOtherTerm]
    ring
  have hDiagNonneg : 0 ≤ (1 - 2 * alpha) * (∑ x : Fin N, ∑ c : Fin m, Z x c ^ 2) := by
    exact mul_nonneg (by linarith) (Finset.sum_nonneg fun x _ => Finset.sum_nonneg fun c _ => sq_nonneg _)
  have hScaleNonneg :
      0 ≤ (alpha / (2 * d)) *
        (∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, (Z x c + Z y c) ^ 2)) :=
    mul_nonneg (div_nonneg hAlphaPos (by linarith)) hSqNonneg
  have hIdentity :
      syncBilinear adj d alpha Z Z =
        (1 - 2 * alpha) * (∑ x : Fin N, ∑ c : Fin m, Z x c ^ 2) +
        (alpha / (2 * d)) *
          (∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, (Z x c + Z y c) ^ 2)) := by
    unfold syncBilinear
    have hProdSq : (∑ x : Fin N, ∑ c : Fin m, Z x c * Z x c) =
        ∑ x : Fin N, ∑ c : Fin m, Z x c ^ 2 := by
      refine Finset.sum_congr rfl fun x _ => Finset.sum_congr rfl fun c _ => (sq (Z x c)).symm
    rw [hProdSq, hSqExpand]
    field_simp [hdNe]
    ring
  rw [hIdentity]
  linarith

private theorem syncBilinear_expand_diff {N m : ℕ} (adj : Fin N → Fin N → ℝ) (d alpha : ℝ)
    (hSym : ∀ x y : Fin N, adj x y = adj y x) (X Y : Fin N → Fin m → ℝ) :
    syncBilinear adj d alpha (fun x c => Y x c - X x c) (fun x c => Y x c - X x c) =
      syncBilinear adj d alpha Y Y - 2 * syncBilinear adj d alpha X Y +
        syncBilinear adj d alpha X X := by
  unfold syncBilinear
  have hDiag :
      (∑ x : Fin N, ∑ c : Fin m, (Y x c - X x c) * (Y x c - X x c)) =
        (∑ x : Fin N, ∑ c : Fin m, Y x c * Y x c) -
        2 * (∑ x : Fin N, ∑ c : Fin m, X x c * Y x c) +
        (∑ x : Fin N, ∑ c : Fin m, X x c * X x c) := by
    have h1 : ∀ x c, (Y x c - X x c) * (Y x c - X x c) =
        Y x c * Y x c - 2 * (X x c * Y x c) + X x c * X x c := fun _ _ => by ring
    simp_rw [h1, Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum]
  have hCrossSym :
      (∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, Y x c * X y c)) =
        ∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, X x c * Y y c) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun y _ => Finset.sum_congr rfl fun x _ => ?_
    rw [hSym x y]
    congr 1
    refine Finset.sum_congr rfl fun c _ => mul_comm _ _
  have hAdj :
      (∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, (Y x c - X x c) * (Y y c - X y c))) =
        (∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, Y x c * Y y c)) -
        2 * (∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, X x c * Y y c)) +
        (∑ x : Fin N, ∑ y : Fin N, adj x y * (∑ c : Fin m, X x c * X y c)) := by
    have h1 : ∀ x y, adj x y * (∑ c : Fin m, (Y x c - X x c) * (Y y c - X y c)) =
        adj x y * (∑ c : Fin m, Y x c * Y y c) -
        adj x y * (∑ c : Fin m, Y x c * X y c) -
        adj x y * (∑ c : Fin m, X x c * Y y c) +
        adj x y * (∑ c : Fin m, X x c * X y c) := by
      intro x y
      have hInner : (∑ c : Fin m, (Y x c - X x c) * (Y y c - X y c)) =
          (∑ c : Fin m, Y x c * Y y c) - (∑ c : Fin m, Y x c * X y c) -
          (∑ c : Fin m, X x c * Y y c) + (∑ c : Fin m, X x c * X y c) := by
        have hp : ∀ c, (Y x c - X x c) * (Y y c - X y c) =
            Y x c * Y y c - Y x c * X y c - X x c * Y y c + X x c * X y c := fun _ => by ring
        simp_rw [hp, Finset.sum_add_distrib, Finset.sum_sub_distrib]
      rw [hInner]
      ring
    simp_rw [h1, Finset.sum_add_distrib, Finset.sum_sub_distrib]
    linarith [hCrossSym]
  rw [hDiag, hAdj]
  ring

/-- **Headline Theorem 3 (`thm_d4sc_a4_spontaneous_sync_lyapunov_and_jitter_floor`):**
    Scope: Proves orthogonality of all 12 elements of the non-abelian alternating group
    `A_4 = 2T / {+-1}` acting on `R^4`, exact vanishing of the `A_4` conjugation average on EVERY
    symmetric traceless `4 x 4` tensor `Q in Sym^2_0(R^4)` (all 9 components simultaneously),
    irreducible `3 / 2` bare fixed-frame anisotropy witness, genuine synchronous parallel PSD
    Lyapunov monotonicity (`syncBilinear X Y >= syncBilinear X X -> syncBilinear Y Y >= syncBilinear X X`
    and strict improvement `>`) on any `d`-regular graph for `0 <= alpha <= 1/2`, and the exact
    sharp jitter obstruction equivalence `a4JitterFloor sigma T > eps <-> sigma^2 > (4 * T * eps) / 3`.
    Does not prove: Spontaneous generation of an internal 12-state register from bare unitary 0-frame `U`. -/
theorem thm_d4sc_a4_spontaneous_sync_lyapunov_and_jitter_floor :
    (∀ g : Fin 12, a4LeftMat g * (a4LeftMat g)ᵀ = 1) ∧
    (∀ Q : Matrix (Fin 4) (Fin 4) ℝ, Qᵀ = Q → Matrix.trace Q = 0 →
      (∑ g : Fin 12, a4LeftMat g * Q * (a4LeftMat g)ᵀ) = 0) ∧
    (bareQuadWitnessᵀ = bareQuadWitness ∧
      Matrix.trace bareQuadWitness = 0 ∧
      (∑ i : Fin 4, ∑ j : Fin 4, (bareQuadWitness i j) ^ 2) = 3 / 2) ∧
    (∀ (N m : ℕ) (adj : Fin N → Fin N → ℝ) (d alpha : ℝ),
      0 < d → 0 ≤ alpha → alpha ≤ 1 / 2 →
      (∀ x y : Fin N, 0 ≤ adj x y) →
      (∀ x y : Fin N, adj x y = adj y x) →
      (∀ x : Fin N, (∑ y : Fin N, adj x y) = d) →
      ∀ X Y : Fin N → Fin m → ℝ,
        (syncBilinear adj d alpha X Y ≥ syncBilinear adj d alpha X X →
          syncBilinear adj d alpha Y Y ≥ syncBilinear adj d alpha X X) ∧
        (syncBilinear adj d alpha X Y > syncBilinear adj d alpha X X →
          syncBilinear adj d alpha Y Y > syncBilinear adj d alpha X X)) ∧
    (∀ sigma T eps : ℝ, 0 < T →
      a4JitterFloor 0 T = 0 ∧
      (a4JitterFloor sigma T > eps ↔ sigma ^ 2 > (4 * T * eps) / 3)) := by
  refine ⟨a4LeftMat_orth, a4_annihilates_all_sym2_0, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;> simp [bareQuadWitness]
    · simp [bareQuadWitness, Matrix.trace, Matrix.diag, Fin.sum_univ_four]
    · simp [bareQuadWitness, Fin.sum_univ_four]
      norm_num
  · intro N m adj d alpha hd hAlphaPos hAlphaHalf hNonneg hSym hReg X Y
    have hPsd := syncBilinear_psd adj d alpha hd hAlphaPos hAlphaHalf hNonneg hSym hReg
      (fun x c => Y x c - X x c)
    have hExp := syncBilinear_expand_diff adj d alpha hSym X Y
    constructor
    · intro hGe
      linarith
    · intro hGt
      linarith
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
      simp only [Fin.val_castSucc, Fin.val_last]
      rw [ih]
      unfold wilcoxonRankTotal
      push_cast
      ring

private theorem sum_sq_ranks_eq (n : ℕ) :
    (∑ i : Fin n, ((i.val : ℝ) + 1) ^ 2) =
      (n : ℝ) * ((n : ℝ) + 1) * (2 * (n : ℝ) + 1) / 6 := by
  induction n with
  | zero =>
      simp
  | succ k ih =>
      rw [Fin.sum_univ_castSucc]
      simp only [Fin.val_castSucc, Fin.val_last]
      rw [ih]
      push_cast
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
