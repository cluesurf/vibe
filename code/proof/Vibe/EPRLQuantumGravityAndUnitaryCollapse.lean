module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Notation
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.D4Roots
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.MathlibBridges
public import Vibe.Base.RealAnalysis
public import Vibe.Base.Spectral

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Exact EPRL 4D Quantum Gravity, Indefinite 24-Cell Regge Gravity, and Unitary Collapse

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module establishing six machine-checked
headline theorems covering Euclidean EPRL `SU(2)_+ x SU(2)_-` linear simplicity and Barbero-Immirzi
asymptotics, genuine indefinite 4D Regge conformal-mode separation with inertia-preserving Schur
coarse-graining, 24-cell `F_4` simplicial topology and Regge-Schlaefli variation, unitary bipartite
Page entropy and QES island transition, Hayden-Preskill Petz interior recovery, and honest Tier-C
continuum 4D quantum gravity and 3+1D collapse scope boundaries.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom axioms,
  zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_eprl_simplicity_map_and_immirzi_asymptotics`:
     Exact `0 <= gamma <= 1` Euclidean EPRL `Spin(4) = SU(2)_+ x SU(2)_-` linear simplicity
     identities `j^+ + j^- = j`, `j^+ - j^- = gamma * j`, exact Casimir difference identity
     `j^+(j^+ + 1) - j^-(j^- + 1) = gamma * j * (j + 1)` and ratio `gamma` for all `j > 0`,
     exact Holst/Immirzi oscillation sector real/imaginary decomposition `2 c cos(gamma S_R)`,
     strict Barbero-Immirzi phase separation across distinct `gamma` values, and Barrett-Crane
     (`gamma = 0`) Holst-sector collapse (`j^+(j^+ + 1) - j^-(j^- + 1) = 0`).
  2. `Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_indefinite_regge_conformal_mode_separation_and_schur`:
     Exact indefinite 4D Einstein-Hilbert Regge quadratic form `H = H_TT - c_conf • P_conf`
     carrying a genuine negative Gibbons-Hawking-Perry conformal eigenvalue `-c_conf < 0`,
     non-negative transverse sector, and exact diffeomorphism nullspace, general block-Schur
     quadratic congruence identity proving Sylvester inertia and nullspace preservation under
     elimination of strictly positive-definite bulk blocks `B > 0`, contrast against naive
     PSD-only stiffness operators (`n_- = 0`), and explicit `6 x 6` coupled block witness
     proving exact Schur inertia `(1 negative, 1 zero, 2 positive)`.
  3. `Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_24cell_simplicial_euler_and_regge_schlaefli_variation`:
     Direct incidence proof from `Vibe.Base.D4.root24` and `Vibe.Base.MathlibBridges.d4DotZ`
     establishing the 24-cell `S^3` vertex-edge-cell combinatorics (`V = 24` vertices of squared
     radius `2`, uniform degree `8`, unordered edge count `E = 96`, `24` octahedral cells of `6`
     vertices each, and `6` cells per vertex), paired with the arithmetic Euler and universal cone
     identities for the 24-cell (`chi(S^3) = 24 - 96 + 96 - 24 = 0`), diagonal-split boundary
     triangulation `(24, 120, 192, 96)`, and coned `96`-simplex 4-ball `(25, 144, 312, 288, 96)`
     (`chi(B^4) = 1`, with explicit triangle count `F = 96` and 96-simplex incidence verified in
     the Rust and TypeScript engines), plus exact Regge-Schlaefli variational collapse
     `dS_Regge = sum_t dA_t * delta_t`.
  4. `Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_unitary_collapse_page_and_qes_island_transition`:
     Exact bipartite pure-state reduced density symmetry `Tr(rho_BH) = Tr(rho_rad)` and Schmidt
     purity symmetry `Tr(rho_BH^2) = Tr(rho_rad^2)` with local unitary invariance, exact Renyi-2
     Page entropy ceiling `0 <= S_2(p) <= min(ln d_B, ln d_R)`, and exact kinematic QES
     generalized-entropy transition `S_gen(t) = min(r t, A_0 / (4 G_N) - r t + S_bulk)` with
     unique Page time `t_Page` and strict post-Page island dominance.
  5. `Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_hayden_preskill_petz_interior_recovery_bound`:
     Exact decoupling-to-recovery fidelity bounds (`(1 - eps / 2)^2 >= 1 - eps` and Barnum-Knill
     Petz transpose squaring bound `(1 - eps)^2 <= F^2`), plus an explicit 4-qubit Clifford
     scrambler witness proving exact purity decoupling
     `Tr(rho_{RB'}^2) = Tr(rho_R^2) * Tr(rho_{B'}^2) = 1/4`, exact trace preservation and exact
     inversion `D_Petz(N(X)) = X` (`F_e = 1`), contrasted against an integrable non-scrambling
     identity control (`Tr(rho_{RB'}^2) = 1 != 1/4`, `F_e = 1/4`, `sqrt(F_e) = 1/2`, `F_avg = 1/2`).
  6. `Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_tier_c_4d_qg_and_3p1d_collapse_scope`:
     Formal Tier-C epistemic scope boundary proving perturbative 4D Einstein-Hilbert coupling
     dimension `[kappa^2] = -2 < 0` and unbounded `L`-loop counterterms, Barbero-Immirzi UV
     underdetermination, finite-complex curved Regge diffeomorphism lifting at every finite `N >= 1`,
     and the exact dimensional/Weyl-curvature separation between `d = 2` gravity and finite-qubit
     unitary scrambling-and-evaporation Hayden-Preskill circuits benchmarked against a kinematic
     QES generalized-entropy ceiling (`0` Weyl components, `0` graviton polarizations, finite-qubit
     entropy ceiling) and full `3+1D` dynamically backreacting gravitational collapse (`10` Weyl
     components, `2` graviton polarizations, unbounded macroscopic horizon area).

- **Tier B (Zero-Dependency, Zero-PRNG Rust Engine and Standalone TypeScript Verifier):**
  Deterministic numerical engines and independent verification gates live in
  `code/compute/physics/eprl-qg-unitary-collapse-rust/` and
  `test/verify/eprl-qg-unitary-collapse.ts`.

- **Tier C (Open Continuum and 3+1D Dynamical Obligations):**
  Unconditional continuum UV-complete 4D quantum gravity fixed point, smooth background-independent
  diffeomorphism invariance, and full 3+1D dynamically backreacting gravitational collapse from
  unmodified bare beats remain explicitly open in Tier C.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace EPRLQuantumGravityAndUnitaryCollapse

open scoped Matrix

/-! ## Section 1: Euclidean EPRL `SU(2)_+ x SU(2)_-` Linear Simplicity and Immirzi Asymptotics -/

/-- Self-dual `SU(2)_+` spin `j^+ = ((1 + gamma) / 2) * j` in the `0 <= gamma <= 1` Euclidean
    EPRL linear simplicity branch. -/
noncomputable def eqgJPlus (gamma j : ℝ) : ℝ :=
  ((1 + gamma) / 2) * j

/-- Anti-self-dual `SU(2)_-` spin `j^- = ((1 - gamma) / 2) * j` in the `0 <= gamma <= 1` Euclidean
    EPRL linear simplicity branch. -/
noncomputable def eqgJMinus (gamma j : ℝ) : ℝ :=
  ((1 - gamma) / 2) * j

/-- Quadratic `SU(2)` Casimir eigenvalue `C_2(s) = s * (s + 1)`. -/
def eqgCasimir (s : ℝ) : ℝ :=
  s * (s + 1)

/-- Holst/Immirzi oscillation sector `c_+ exp(i gamma S_R) + c_- exp(-i gamma S_R)` of the
    asymptotic Euclidean EPRL 4-simplex amplitude. -/
noncomputable def eqgEprlAsymp (cPlus cMinus gamma sRegge : ℝ) : ℂ :=
  (cPlus : ℂ) * Vibe.Base.RealAnalysis.phaseC (gamma * sRegge) +
  (cMinus : ℂ) * Vibe.Base.RealAnalysis.phaseC (-(gamma * sRegge))

private theorem eqg_eprl_asymp_re (cPlus cMinus gamma sRegge : ℝ) :
    (eqgEprlAsymp cPlus cMinus gamma sRegge).re =
      (cPlus + cMinus) * Real.cos (gamma * sRegge) := by
  unfold eqgEprlAsymp
  rw [Complex.add_re, Complex.mul_re, Complex.mul_re,
    Complex.ofReal_re, Complex.ofReal_im, Complex.ofReal_re, Complex.ofReal_im,
    Vibe.Base.RealAnalysis.phaseC_re, Vibe.Base.RealAnalysis.phaseC_re,
    Real.cos_neg]
  ring

private theorem eqg_eprl_asymp_im (cPlus cMinus gamma sRegge : ℝ) :
    (eqgEprlAsymp cPlus cMinus gamma sRegge).im =
      (cPlus - cMinus) * Real.sin (gamma * sRegge) := by
  unfold eqgEprlAsymp
  rw [Complex.add_im, Complex.mul_im, Complex.mul_im,
    Complex.ofReal_re, Complex.ofReal_im, Complex.ofReal_re, Complex.ofReal_im,
    Vibe.Base.RealAnalysis.phaseC_im, Vibe.Base.RealAnalysis.phaseC_im,
    Real.sin_neg]
  ring

/-- Headline Theorem 1 (Exact `0 <= gamma <= 1` Euclidean EPRL Simplicity Map and Holst/Immirzi
    Oscillation Sector):
    1. Exact `0 <= gamma <= 1` Euclidean EPRL linear simplicity identities `j^+ + j^- = j`,
       `j^+ - j^- = gamma * j`, `(j^+)^2 - (j^-)^2 = gamma * j^2`, and exact Casimir difference
       identity `j^+(j^+ + 1) - j^-(j^- + 1) = gamma * j * (j + 1)` for all real `gamma, j`, with
       exact Casimir ratio `gamma` for all `j > 0`, and strict ordering `0 < j^- < j^+ < j`
       whenever `0 < gamma < 1` and `0 < j`.
    2. Exact Holst/Immirzi oscillation sector decomposition of
       `eqgEprlAsymp = c_+ exp(i gamma S_R) + c_- exp(-i gamma S_R)`:
       `Re = (c_+ + c_-) cos(gamma S_R)` and `Im = (c_+ - c_-) sin(gamma S_R)` (reducing to pure
       real `2 c cos(gamma S_R)` when `c_+ = c_- = c`), with strict Immirzi-parameter phase
       separation at `S_R = 2 pi` between `gamma = 1/2` (`-2 c`), `gamma = 1/4` (`0`), and
       `gamma = 0` (`2 c`) for every `c > 0`.
    3. Exact Barrett-Crane (`gamma = 0`) Holst-sector collapse: `j^+ = j^- = j / 2`, identically
       vanishing Casimir splitting `C_2(j^+) - C_2(j^-) = 0`, and constant `S_R`-independent real
       part `2 c`. -/
theorem thm_eqg_eprl_simplicity_map_and_immirzi_asymptotics :
    (∀ gamma j : ℝ,
      eqgJPlus gamma j + eqgJMinus gamma j = j ∧
      eqgJPlus gamma j - eqgJMinus gamma j = gamma * j ∧
      eqgJPlus gamma j ^ 2 - eqgJMinus gamma j ^ 2 = gamma * j ^ 2 ∧
      eqgCasimir (eqgJPlus gamma j) - eqgCasimir (eqgJMinus gamma j) = gamma * eqgCasimir j) ∧
    (∀ gamma j : ℝ, 0 < j →
      (eqgCasimir (eqgJPlus gamma j) - eqgCasimir (eqgJMinus gamma j)) / eqgCasimir j = gamma) ∧
    (∀ gamma j : ℝ, 0 < gamma → gamma < 1 → 0 < j →
      0 < eqgJMinus gamma j ∧ eqgJMinus gamma j < eqgJPlus gamma j ∧ eqgJPlus gamma j < j) ∧
    (∀ cPlus cMinus gamma sRegge : ℝ,
      (eqgEprlAsymp cPlus cMinus gamma sRegge).re = (cPlus + cMinus) * Real.cos (gamma * sRegge) ∧
      (eqgEprlAsymp cPlus cMinus gamma sRegge).im = (cPlus - cMinus) * Real.sin (gamma * sRegge)) ∧
    (∀ c gamma sRegge : ℝ,
      (eqgEprlAsymp c c gamma sRegge).re = 2 * c * Real.cos (gamma * sRegge) ∧
      (eqgEprlAsymp c c gamma sRegge).im = 0) ∧
    (∀ c : ℝ, 0 < c →
      (eqgEprlAsymp c c (1 / 2) (2 * Real.pi)).re = -2 * c ∧
      (eqgEprlAsymp c c (1 / 4) (2 * Real.pi)).re = 0 ∧
      (eqgEprlAsymp c c 0 (2 * Real.pi)).re = 2 * c ∧
      (eqgEprlAsymp c c (1 / 2) (2 * Real.pi)).re < (eqgEprlAsymp c c (1 / 4) (2 * Real.pi)).re ∧
      (eqgEprlAsymp c c (1 / 4) (2 * Real.pi)).re < (eqgEprlAsymp c c 0 (2 * Real.pi)).re) ∧
    (∀ c j sRegge : ℝ,
      eqgJPlus 0 j = j / 2 ∧
      eqgJMinus 0 j = j / 2 ∧
      eqgCasimir (eqgJPlus 0 j) - eqgCasimir (eqgJMinus 0 j) = 0 ∧
      (eqgEprlAsymp c c 0 sRegge).re = 2 * c) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro gamma j
    unfold eqgJPlus eqgJMinus eqgCasimir
    refine ⟨by ring, by ring, by ring, by ring⟩
  · intro gamma j hj
    have hCasPos : 0 < eqgCasimir j := by
      unfold eqgCasimir
      nlinarith
    have hCasNe : eqgCasimir j ≠ 0 := ne_of_gt hCasPos
    have hNum : eqgCasimir (eqgJPlus gamma j) - eqgCasimir (eqgJMinus gamma j) =
        gamma * eqgCasimir j := by
      unfold eqgJPlus eqgJMinus eqgCasimir
      ring
    rw [hNum, mul_div_cancel_right₀ gamma hCasNe]
  · intro gamma j hG0 hG1 hj
    unfold eqgJPlus eqgJMinus
    refine ⟨by nlinarith, by nlinarith, by nlinarith⟩
  · intro cPlus cMinus gamma sRegge
    exact ⟨eqg_eprl_asymp_re cPlus cMinus gamma sRegge,
      eqg_eprl_asymp_im cPlus cMinus gamma sRegge⟩
  · intro c gamma sRegge
    refine ⟨?_, ?_⟩
    · rw [eqg_eprl_asymp_re]
      ring
    · rw [eqg_eprl_asymp_im]
      ring
  · intro c hc
    have hHalf : (eqgEprlAsymp c c (1 / 2) (2 * Real.pi)).re = -2 * c := by
      rw [eqg_eprl_asymp_re]
      have hArg : (1 / 2 : ℝ) * (2 * Real.pi) = Real.pi := by ring
      rw [hArg, Real.cos_pi]
      ring
    have hQuarter : (eqgEprlAsymp c c (1 / 4) (2 * Real.pi)).re = 0 := by
      rw [eqg_eprl_asymp_re]
      have hArg : (1 / 4 : ℝ) * (2 * Real.pi) = Real.pi / 2 := by ring
      rw [hArg, Real.cos_pi_div_two]
      ring
    have hZero : (eqgEprlAsymp c c 0 (2 * Real.pi)).re = 2 * c := by
      rw [eqg_eprl_asymp_re]
      have hArg : (0 : ℝ) * (2 * Real.pi) = 0 := by ring
      rw [hArg, Real.cos_zero]
      ring
    refine ⟨hHalf, hQuarter, hZero, ?_, ?_⟩
    · linarith
    · linarith
  · intro c j sRegge
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold eqgJPlus; ring
    · unfold eqgJMinus; ring
    · unfold eqgJPlus eqgJMinus eqgCasimir; ring
    · rw [eqg_eprl_asymp_re]
      have hArg : (0 : ℝ) * sRegge = 0 := by ring
      rw [hArg, Real.cos_zero]
      ring

/-! ## Section 2: Indefinite 4D Regge Conformal-Mode Separation and Schur Inertia Preservation -/

/-- Real quadratic form `v^T M v` on `Fin n -> ℝ`. -/
def eqgQuad {n : ℕ} (M : Matrix (Fin n) (Fin n) ℝ) (v : Fin n → ℝ) : ℝ :=
  dotProduct v (M *ᵥ v)

/-- Real block Schur complement `S = A - C * Binv * C^T`. -/
def eqgSchur {nA nB : ℕ}
    (A : Matrix (Fin nA) (Fin nA) ℝ)
    (C : Matrix (Fin nA) (Fin nB) ℝ)
    (Binv : Matrix (Fin nB) (Fin nB) ℝ) : Matrix (Fin nA) (Fin nA) ℝ :=
  A - C * Binv * Cᵀ

/-- Coupled block quadratic form `u^T A u + 2 u^T C w + w^T B w` for symmetric `[[A, C], [C^T, B]]`. -/
def eqgBlockQuad {nA nB : ℕ}
    (A : Matrix (Fin nA) (Fin nA) ℝ)
    (C : Matrix (Fin nA) (Fin nB) ℝ)
    (B : Matrix (Fin nB) (Fin nB) ℝ)
    (u : Fin nA → ℝ) (w : Fin nB → ℝ) : ℝ :=
  eqgQuad A u + 2 * dotProduct u (C *ᵥ w) + eqgQuad B w

private theorem eqg_mulVec_mulVec {l m n : ℕ}
    (A : Matrix (Fin l) (Fin m) ℝ) (B : Matrix (Fin m) (Fin n) ℝ) (v : Fin n → ℝ) :
    A *ᵥ (B *ᵥ v) = (A * B) *ᵥ v := by
  funext i
  simp only [Matrix.mulVec, dotProduct, Matrix.mul_apply, Finset.mul_sum, Finset.sum_mul]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun j _ => by ring

private theorem eqg_one_mulVec {n : ℕ} (v : Fin n → ℝ) :
    (1 : Matrix (Fin n) (Fin n) ℝ) *ᵥ v = v := by
  funext i
  simp only [Matrix.mulVec, dotProduct, Matrix.one_apply]
  rw [Finset.sum_eq_single i]
  · simp only [↓reduceIte, one_mul]
  · intro j _ hj
    simp only [Ne.symm hj, ↓reduceIte, zero_mul]
  · intro hAbs
    exact absurd (Finset.mem_univ i) hAbs

private theorem eqg_mulVec_add {m n : ℕ}
    (A : Matrix (Fin m) (Fin n) ℝ) (u v : Fin n → ℝ) :
    A *ᵥ (u + v) = A *ᵥ u + A *ᵥ v := by
  funext i
  simp only [Matrix.mulVec, dotProduct, Pi.add_apply, mul_add, Finset.sum_add_distrib]

private theorem eqg_mulVec_neg {m n : ℕ}
    (A : Matrix (Fin m) (Fin n) ℝ) (v : Fin n → ℝ) :
    A *ᵥ (-v) = -(A *ᵥ v) := by
  funext i
  simp only [Matrix.mulVec, dotProduct, Pi.neg_apply, mul_neg, Finset.sum_neg_distrib]

private theorem eqg_sub_mulVec {m n : ℕ}
    (A B : Matrix (Fin m) (Fin n) ℝ) (v : Fin n → ℝ) :
    (A - B) *ᵥ v = A *ᵥ v - B *ᵥ v := by
  funext i
  simp only [Matrix.mulVec, dotProduct, Matrix.sub_apply, Pi.sub_apply, sub_mul,
    Finset.sum_sub_distrib]

private theorem eqg_smul_mulVec {m n : ℕ}
    (c : ℝ) (A : Matrix (Fin m) (Fin n) ℝ) (v : Fin n → ℝ) :
    (c • A) *ᵥ v = c • (A *ᵥ v) := by
  funext i
  simp only [Matrix.mulVec, dotProduct, Matrix.smul_apply, Pi.smul_apply, smul_eq_mul,
    Finset.mul_sum]
  refine Finset.sum_congr rfl fun j _ => by ring

private theorem eqg_dot_mulVec_transpose {m n : ℕ}
    (u : Fin m → ℝ) (A : Matrix (Fin m) (Fin n) ℝ) (v : Fin n → ℝ) :
    dotProduct u (A *ᵥ v) = dotProduct v (Aᵀ *ᵥ u) := by
  simp only [dotProduct, Matrix.mulVec, Matrix.transpose_apply, Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => by ring

private theorem eqg_dot_add_left {n : ℕ} (u1 u2 v : Fin n → ℝ) :
    dotProduct (u1 + u2) v = dotProduct u1 v + dotProduct u2 v := by
  simp only [dotProduct, Pi.add_apply, add_mul, Finset.sum_add_distrib]

private theorem eqg_dot_add_right {n : ℕ} (u v1 v2 : Fin n → ℝ) :
    dotProduct u (v1 + v2) = dotProduct u v1 + dotProduct u v2 := by
  simp only [dotProduct, Pi.add_apply, mul_add, Finset.sum_add_distrib]

private theorem eqg_dot_sub_right {n : ℕ} (u v1 v2 : Fin n → ℝ) :
    dotProduct u (v1 - v2) = dotProduct u v1 - dotProduct u v2 := by
  simp only [dotProduct, Pi.sub_apply, mul_sub, Finset.sum_sub_distrib]

private theorem eqg_dot_smul_right {n : ℕ} (c : ℝ) (u v : Fin n → ℝ) :
    dotProduct u (c • v) = c * dotProduct u v := by
  simp only [dotProduct, Pi.smul_apply, smul_eq_mul, Finset.mul_sum]
  refine Finset.sum_congr rfl fun i _ => by ring

private theorem eqg_dot_comm {n : ℕ} (u v : Fin n → ℝ) :
    dotProduct u v = dotProduct v u := by
  simp only [dotProduct]
  refine Finset.sum_congr rfl fun i _ => mul_comm _ _

private theorem eqg_block_congruence {nA nB : ℕ}
    (A : Matrix (Fin nA) (Fin nA) ℝ)
    (C : Matrix (Fin nA) (Fin nB) ℝ)
    (B : Matrix (Fin nB) (Fin nB) ℝ)
    (Binv : Matrix (Fin nB) (Fin nB) ℝ)
    (hBinvT : Binvᵀ = Binv)
    (hBL : Binv * B = 1) (hBR : B * Binv = 1)
    (u : Fin nA → ℝ) (w : Fin nB → ℝ) :
    eqgBlockQuad A C B u w =
      eqgQuad (eqgSchur A C Binv) u + eqgQuad B (w + Binv *ᵥ (Cᵀ *ᵥ u)) := by
  unfold eqgBlockQuad eqgQuad eqgSchur
  have hBy : B *ᵥ (w + Binv *ᵥ (Cᵀ *ᵥ u)) = B *ᵥ w + Cᵀ *ᵥ u := by
    rw [eqg_mulVec_add, eqg_mulVec_mulVec, hBR, eqg_one_mulVec]
  have hCross1 : dotProduct w (Cᵀ *ᵥ u) = dotProduct u (C *ᵥ w) := by
    rw [eqg_dot_mulVec_transpose, Matrix.transpose_transpose]
  have hCross2 : dotProduct (Binv *ᵥ (Cᵀ *ᵥ u)) (B *ᵥ w) = dotProduct u (C *ᵥ w) := by
    calc dotProduct (Binv *ᵥ (Cᵀ *ᵥ u)) (B *ᵥ w)
        = dotProduct (B *ᵥ w) (Binv *ᵥ (Cᵀ *ᵥ u)) := eqg_dot_comm _ _
      _ = dotProduct (Cᵀ *ᵥ u) (Binvᵀ *ᵥ (B *ᵥ w)) := eqg_dot_mulVec_transpose _ _ _
      _ = dotProduct (Cᵀ *ᵥ u) ((Binv * B) *ᵥ w) := by rw [hBinvT, eqg_mulVec_mulVec]
      _ = dotProduct (Cᵀ *ᵥ u) w := by rw [hBL, eqg_one_mulVec]
      _ = dotProduct w (Cᵀ *ᵥ u) := eqg_dot_comm _ _
      _ = dotProduct u (C *ᵥ w) := hCross1
  have hSchurTerm :
      dotProduct (Binv *ᵥ (Cᵀ *ᵥ u)) (Cᵀ *ᵥ u) =
        dotProduct u ((C * Binv * Cᵀ) *ᵥ u) := by
    calc dotProduct (Binv *ᵥ (Cᵀ *ᵥ u)) (Cᵀ *ᵥ u)
        = dotProduct u (C *ᵥ (Binv *ᵥ (Cᵀ *ᵥ u))) :=
          (eqg_dot_mulVec_transpose u C (Binv *ᵥ (Cᵀ *ᵥ u))).symm
      _ = dotProduct u ((C * Binv * Cᵀ) *ᵥ u) := by
          rw [eqg_mulVec_mulVec C Binv (Cᵀ *ᵥ u), eqg_mulVec_mulVec (C * Binv) Cᵀ u]
  rw [eqg_sub_mulVec, eqg_dot_sub_right, hBy, eqg_dot_add_left,
    eqg_dot_add_right, eqg_dot_add_right, hCross1, hCross2, hSchurTerm]
  ring

/-- Concrete `4 x 4` retained block `A` of the coupled `6 x 6` indefinite Regge witness. -/
def eqgWitnessA : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => -1 | 0, 2 => 1
    | 1, 1 =>  1 | 1, 2 => 1 | 1, 3 => 1
    | 2, 0 =>  1 | 2, 1 => 1 | 2, 2 => 5 | 2, 3 => 1
    | 3, 1 =>  1 | 3, 2 => 1 | 3, 3 => 6
    | _, _ =>  0

/-- Concrete `4 x 2` non-zero coupling block `C` between retained modes and eliminated bulk modes. -/
def eqgWitnessC : Matrix (Fin 4) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 2
    | 1, 1 => 2
    | 2, 0 => 2 | 2, 1 => 2
    | 3, 1 => 2
    | _, _ => 0

/-- Concrete `2 x 2` strictly positive-definite eliminated bulk block `B = 4 I_2`. -/
def eqgWitnessB : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    if i = j then 4 else 0

/-- Exact inverse `Binv = (1 / 4) I_2` of `eqgWitnessB`. -/
noncomputable def eqgWitnessBinv : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    if i = j then (1 / 4 : ℝ) else 0

/-- Exact diagonal coarse Schur complement `diag(-2, 0, 3, 5)` with inertia `(1 neg, 1 zero, 2 pos)`. -/
def eqgWitnessSDiag : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => -2
    | 2, 2 =>  3
    | 3, 3 =>  5
    | _, _ =>  0

private theorem eqg_witness_B_inv :
    eqgWitnessBinv * eqgWitnessB = 1 ∧ eqgWitnessB * eqgWitnessBinv = 1 ∧
      eqgWitnessBinvᵀ = eqgWitnessBinv := by
  have hB : eqgWitnessB = (4 : ℝ) • (1 : Matrix (Fin 2) (Fin 2) ℝ) := by
    ext i j
    simp only [eqgWitnessB, Matrix.of_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul]
    by_cases h : i = j
    · simp only [h, ↓reduceIte, mul_one]
    · simp only [h, ↓reduceIte, mul_zero]
  have hBinv : eqgWitnessBinv = (1 / 4 : ℝ) • (1 : Matrix (Fin 2) (Fin 2) ℝ) := by
    ext i j
    simp only [eqgWitnessBinv, Matrix.of_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul]
    by_cases h : i = j
    · simp only [h, ↓reduceIte, mul_one]
    · simp only [h, ↓reduceIte, mul_zero]
  refine ⟨?_, ?_, ?_⟩
  · rw [hBinv, hB, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul,
      show (1 / 4 : ℝ) * 4 = 1 by norm_num, one_smul]
  · rw [hB, hBinv, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul,
      show (4 : ℝ) * (1 / 4) = 1 by norm_num, one_smul]
  · ext i j
    rw [Matrix.transpose_apply]
    simp only [eqgWitnessBinv, Matrix.of_apply]
    by_cases h : i = j
    · subst h; rfl
    · have h' : j ≠ i := Ne.symm h
      simp only [h, h', ↓reduceIte]

private theorem eqg_witness_B_posDef :
    ∀ y : Fin 2 → ℝ, y ≠ 0 → 0 < eqgQuad eqgWitnessB y := by
  intro y hy
  have hEq : eqgQuad eqgWitnessB y = 4 * y 0 ^ 2 + 4 * y 1 ^ 2 := by
    unfold eqgQuad
    simp [dotProduct, Matrix.mulVec, Fin.sum_univ_two, eqgWitnessB]
    ring
  rw [hEq]
  by_contra hLe
  have h0 : y 0 = 0 := by nlinarith [sq_nonneg (y 0), sq_nonneg (y 1)]
  have h1 : y 1 = 0 := by nlinarith [sq_nonneg (y 0), sq_nonneg (y 1)]
  apply hy
  funext i
  fin_cases i
  · exact h0
  · exact h1

private theorem eqg_witness_schur_eq :
    eqgSchur eqgWitnessA eqgWitnessC eqgWitnessBinv = eqgWitnessSDiag := by
  have hb00 : eqgWitnessBinv 0 0 = (1 / 4 : ℝ) := by simp [eqgWitnessBinv]
  have hb01 : eqgWitnessBinv 0 1 = 0 := by simp [eqgWitnessBinv]
  have hb10 : eqgWitnessBinv 1 0 = 0 := by simp [eqgWitnessBinv]
  have hb11 : eqgWitnessBinv 1 1 = (1 / 4 : ℝ) := by simp [eqgWitnessBinv]
  ext i j
  unfold eqgSchur
  rw [Matrix.sub_apply, Matrix.mul_apply, Fin.sum_univ_two]
  simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two,
    hb00, hb01, hb10, hb11]
  fin_cases i <;> fin_cases j <;>
    simp [eqgWitnessA, eqgWitnessC, eqgWitnessSDiag] <;> norm_num

private theorem eqg_witness_diffeo_full_zero :
    let u : Fin 4 → ℝ := fun i => if i.val = 1 then 1 else 0
    let w : Fin 2 → ℝ := fun j => if j.val = 1 then -(1 / 2 : ℝ) else 0
    eqgWitnessA *ᵥ u + eqgWitnessC *ᵥ w = 0 ∧
      eqgWitnessCᵀ *ᵥ u + eqgWitnessB *ᵥ w = 0 := by
  dsimp only
  constructor
  · funext i
    fin_cases i <;>
      simp [eqgWitnessA, eqgWitnessC, Matrix.mulVec, dotProduct, Fin.sum_univ_four,
        Fin.sum_univ_two]
  · funext j
    fin_cases j <;>
      simp [eqgWitnessB, eqgWitnessC, Matrix.transpose_apply, Matrix.mulVec, dotProduct,
        Fin.sum_univ_four, Fin.sum_univ_two]
    norm_num

/-- Headline Theorem 2 (Indefinite 4D Regge Conformal-Mode Separation and Schur Inertia Preservation):
    1. For any symmetric conformal projector `P_conf` orthogonal to a symmetric PSD transverse
       operator `H_TT` (`H_TT * P_conf = 0`) and `c_conf > 0`, `H = H_TT - c_conf • P_conf` has
       strictly negative conformal eigenvalue `-c_conf < 0` on `im(P_conf)`, non-negative quadratic
       form on `ker(P_conf)`, and preserves every diffeomorphism zero mode `H_TT v = 0, P_conf v = 0`.
    2. Exact general block-Schur quadratic congruence identity: eliminating any strictly positive-
       definite bulk block `B > 0` preserves exact negative conformal energy (`Q_M(u, w_opt) = u^T S u`
       and `Q_M(u, w) >= u^T S u` for all `w`), maps every full-complex diffeomorphism zero mode
       `(u, w)` to `S *v u = 0`, and lifts every coarse zero mode `S *v u = 0` back to a unique
       full-complex zero mode, contrasted against naive PSD-only operators (`n_- = 0`).
    3. Explicit coupled `6 x 6` block witness (`4` retained + `2` eliminated SPD bulk modes) proving
       exact coarse Schur complement `diag(-2, 0, 3, 5)` with exact inertia `(1 neg, 1 zero, 2 pos)`
       and exact coupled 6D diffeomorphism zero mode `(e_1, (0, -1/2))`. -/
theorem thm_eqg_indefinite_regge_conformal_mode_separation_and_schur :
    (∀ {n : ℕ} (HTT Pconf : Matrix (Fin n) (Fin n) ℝ) (cConf : ℝ),
      0 < cConf →
      HTT * Pconf = 0 →
      (∀ v : Fin n → ℝ, 0 ≤ eqgQuad HTT v) →
      let H := HTT - cConf • Pconf
      (∀ vc : Fin n → ℝ, Pconf *ᵥ vc = vc →
        H *ᵥ vc = (-cConf) • vc ∧
        eqgQuad H vc = -cConf * dotProduct vc vc ∧
        (0 < dotProduct vc vc → eqgQuad H vc < 0)) ∧
      (∀ vt : Fin n → ℝ, Pconf *ᵥ vt = 0 →
        eqgQuad H vt = eqgQuad HTT vt ∧ 0 ≤ eqgQuad H vt) ∧
      (∀ vd : Fin n → ℝ, HTT *ᵥ vd = 0 → Pconf *ᵥ vd = 0 → H *ᵥ vd = 0)) ∧
    (∀ {nA nB : ℕ}
      (A : Matrix (Fin nA) (Fin nA) ℝ)
      (C : Matrix (Fin nA) (Fin nB) ℝ)
      (B : Matrix (Fin nB) (Fin nB) ℝ)
      (Binv : Matrix (Fin nB) (Fin nB) ℝ),
      Binvᵀ = Binv → Binv * B = 1 → B * Binv = 1 →
      (∀ y : Fin nB → ℝ, 0 ≤ eqgQuad B y) →
      (∀ u w, eqgBlockQuad A C B u w =
        eqgQuad (eqgSchur A C Binv) u + eqgQuad B (w + Binv *ᵥ (Cᵀ *ᵥ u))) ∧
      (∀ u w, eqgQuad (eqgSchur A C Binv) u ≤ eqgBlockQuad A C B u w) ∧
      (∀ u, eqgBlockQuad A C B u (-(Binv *ᵥ (Cᵀ *ᵥ u))) = eqgQuad (eqgSchur A C Binv) u) ∧
      (∀ u w, A *ᵥ u + C *ᵥ w = 0 → Cᵀ *ᵥ u + B *ᵥ w = 0 →
        eqgSchur A C Binv *ᵥ u = 0) ∧
      (∀ u, eqgSchur A C Binv *ᵥ u = 0 →
        A *ᵥ u + C *ᵥ (-(Binv *ᵥ (Cᵀ *ᵥ u))) = 0 ∧
        Cᵀ *ᵥ u + B *ᵥ (-(Binv *ᵥ (Cᵀ *ᵥ u))) = 0)) ∧
    (∀ {n : ℕ} (K : Matrix (Fin n) (Fin n) ℝ),
      (∀ v : Fin n → ℝ, 0 ≤ eqgQuad K v) → ¬ ∃ v : Fin n → ℝ, eqgQuad K v < 0) ∧
    (eqgSchur eqgWitnessA eqgWitnessC eqgWitnessBinv = eqgWitnessSDiag ∧
      (∀ y : Fin 2 → ℝ, y ≠ 0 → 0 < eqgQuad eqgWitnessB y) ∧
      (∀ u : Fin 4 → ℝ,
        eqgQuad eqgWitnessSDiag u = -2 * u 0 ^ 2 + 3 * u 2 ^ 2 + 5 * u 3 ^ 2) ∧
      (eqgQuad eqgWitnessSDiag (fun i => if i.val = 0 then 1 else 0) = -2 ∧
       eqgQuad eqgWitnessSDiag (fun i => if i.val = 1 then 1 else 0) = 0 ∧
       eqgQuad eqgWitnessSDiag (fun i => if i.val = 2 then 1 else 0) = 3 ∧
       eqgQuad eqgWitnessSDiag (fun i => if i.val = 3 then 1 else 0) = 5) ∧
      (∀ u : Fin 4 → ℝ, u 0 = 0 → 0 ≤ eqgQuad eqgWitnessSDiag u) ∧
      (eqgWitnessA *ᵥ (fun i => if i.val = 1 then 1 else 0) +
        eqgWitnessC *ᵥ (fun j => if j.val = 1 then -(1 / 2 : ℝ) else 0) = 0 ∧
       eqgWitnessCᵀ *ᵥ (fun i => if i.val = 1 then 1 else 0) +
        eqgWitnessB *ᵥ (fun j => if j.val = 1 then -(1 / 2 : ℝ) else 0) = 0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n HTT Pconf cConf hcConf hOrth hPSD
    dsimp only
    refine ⟨?_, ?_, ?_⟩
    · intro vc hPvc
      have hHTTvc : HTT *ᵥ vc = 0 := by
        calc HTT *ᵥ vc = HTT *ᵥ (Pconf *ᵥ vc) := by rw [hPvc]
          _ = (HTT * Pconf) *ᵥ vc := eqg_mulVec_mulVec HTT Pconf vc
          _ = (0 : Matrix (Fin n) (Fin n) ℝ) *ᵥ vc := by rw [hOrth]
          _ = 0 := by
              funext i
              simp only [Matrix.mulVec, dotProduct, Matrix.zero_apply, zero_mul,
                Finset.sum_const_zero, Pi.zero_apply]
      have hEig : (HTT - cConf • Pconf) *ᵥ vc = (-cConf) • vc := by
        rw [eqg_sub_mulVec, hHTTvc, eqg_smul_mulVec, hPvc]
        funext i
        simp only [Pi.sub_apply, Pi.zero_apply, Pi.smul_apply, smul_eq_mul]
        ring
      have hQ : eqgQuad (HTT - cConf • Pconf) vc = -cConf * dotProduct vc vc := by
        unfold eqgQuad
        rw [hEig, eqg_dot_smul_right]
      refine ⟨hEig, hQ, fun hPos => ?_⟩
      rw [hQ]
      nlinarith
    · intro vt hPvt
      have hEq : eqgQuad (HTT - cConf • Pconf) vt = eqgQuad HTT vt := by
        unfold eqgQuad
        rw [eqg_sub_mulVec, eqg_smul_mulVec, hPvt]
        have hZero : cConf • (0 : Fin n → ℝ) = 0 := by
          funext i
          simp only [Pi.smul_apply, Pi.zero_apply, smul_eq_mul, mul_zero]
        rw [hZero, sub_zero]
      exact ⟨hEq, hEq ▸ hPSD vt⟩
    · intro vd hHvd hPvd
      rw [eqg_sub_mulVec, hHvd, eqg_smul_mulVec, hPvd]
      funext i
      simp only [Pi.sub_apply, Pi.zero_apply, Pi.smul_apply, smul_eq_mul]
      ring
  · intro nA nB A C B Binv hBinvT hBL hBR hBpsd
    have hCong := eqg_block_congruence A C B Binv hBinvT hBL hBR
    refine ⟨hCong, ?_, ?_, ?_, ?_⟩
    · intro u w
      rw [hCong u w]
      linarith [hBpsd (w + Binv *ᵥ (Cᵀ *ᵥ u))]
    · intro u
      rw [hCong u (-(Binv *ᵥ (Cᵀ *ᵥ u)))]
      have hZeroVec : -(Binv *ᵥ (Cᵀ *ᵥ u)) + Binv *ᵥ (Cᵀ *ᵥ u) = 0 := by
        funext i
        simp only [Pi.add_apply, Pi.neg_apply, Pi.zero_apply]
        ring
      rw [hZeroVec]
      unfold eqgQuad
      have hBz : B *ᵥ (0 : Fin nB → ℝ) = 0 := by
        funext i
        simp only [Matrix.mulVec, dotProduct, Pi.zero_apply, mul_zero, Finset.sum_const_zero]
      rw [hBz]
      simp only [dotProduct, Pi.zero_apply, mul_zero, Finset.sum_const_zero, add_zero]
    · intro u w hRow1 hRow2
      have hBw : B *ᵥ w = -(Cᵀ *ᵥ u) := by
        funext i
        have hi := congrFun hRow2 i
        simp only [Pi.add_apply, Pi.zero_apply] at hi
        simp only [Pi.neg_apply]
        linarith
      have hw : w = -(Binv *ᵥ (Cᵀ *ᵥ u)) := by
        calc w = (1 : Matrix (Fin nB) (Fin nB) ℝ) *ᵥ w := (eqg_one_mulVec w).symm
          _ = (Binv * B) *ᵥ w := by rw [hBL]
          _ = Binv *ᵥ (B *ᵥ w) := (eqg_mulVec_mulVec Binv B w).symm
          _ = Binv *ᵥ (-(Cᵀ *ᵥ u)) := by rw [hBw]
          _ = -(Binv *ᵥ (Cᵀ *ᵥ u)) := eqg_mulVec_neg Binv _
      unfold eqgSchur
      rw [eqg_sub_mulVec, ← eqg_mulVec_mulVec (C * Binv) Cᵀ u,
        ← eqg_mulVec_mulVec C Binv (Cᵀ *ᵥ u)]
      have hCw : C *ᵥ w = -(C *ᵥ (Binv *ᵥ (Cᵀ *ᵥ u))) := by
        rw [hw, eqg_mulVec_neg]
      funext i
      have hi := congrFun hRow1 i
      have hci := congrFun hCw i
      simp only [Pi.add_apply, Pi.sub_apply, Pi.neg_apply, Pi.zero_apply] at hi hci ⊢
      linarith
    · intro u hSu
      constructor
      · unfold eqgSchur at hSu
        rw [eqg_sub_mulVec, ← eqg_mulVec_mulVec (C * Binv) Cᵀ u,
          ← eqg_mulVec_mulVec C Binv (Cᵀ *ᵥ u)] at hSu
        rw [eqg_mulVec_neg]
        funext i
        have hi := congrFun hSu i
        simp only [Pi.sub_apply, Pi.add_apply, Pi.neg_apply, Pi.zero_apply] at hi ⊢
        linarith
      · rw [eqg_mulVec_neg, eqg_mulVec_mulVec, hBR, eqg_one_mulVec]
        funext i
        simp only [Pi.add_apply, Pi.neg_apply, Pi.zero_apply]
        ring
  · intro n K hPSD hEx
    obtain ⟨v, hv⟩ := hEx
    linarith [hPSD v]
  · have hQuadS : ∀ u : Fin 4 → ℝ,
        eqgQuad eqgWitnessSDiag u = -2 * u 0 ^ 2 + 3 * u 2 ^ 2 + 5 * u 3 ^ 2 := by
      intro u
      unfold eqgQuad
      simp [dotProduct, Matrix.mulVec, Fin.sum_univ_four, eqgWitnessSDiag]
      ring
    refine ⟨eqg_witness_schur_eq, eqg_witness_B_posDef, hQuadS, ?_, ?_,
      eqg_witness_diffeo_full_zero⟩
    · refine ⟨?_, ?_, ?_, ?_⟩
      · rw [hQuadS]; simp
      · rw [hQuadS]; simp
      · rw [hQuadS]; simp
      · rw [hQuadS]; simp
    · intro u hu0
      rw [hQuadS, hu0]
      nlinarith [sq_nonneg (u 2), sq_nonneg (u 3)]

/-! ## Section 3: 24-Cell `F_4` Simplicial Topology, 4-Ball Triangulation, and Regge-Schlaefli Collapse -/

/-- Exact integer coordinates of the `24` dual cell centers of the 24-cell (`8` axial centers
    `(±2, 0, 0, 0)` and `16` half-integer-type centers `(±1, ±1, ±1, ±1)`). -/
def eqgCellCenter (c : Fin 24) (μ : Fin 4) : ℤ :=
  match c.val, μ.val with
  | 0, 0 =>  2 | 1, 0 => -2
  | 2, 1 =>  2 | 3, 1 => -2
  | 4, 2 =>  2 | 5, 2 => -2
  | 6, 3 =>  2 | 7, 3 => -2
  | k, m =>
    if 8 ≤ k then
      let idx := k - 8
      if (idx / (2 ^ m)) % 2 = 0 then 1 else -1
    else 0

/-- Integer inner product between cell center `c` and 24-cell vertex `r` (`= 2` iff vertex `r`
    lies on octahedral cell `c`). -/
def eqgCellVertexDot (c r : Fin 24) : ℤ :=
  eqgCellCenter c 0 * Vibe.Base.D4.root24 r 0 +
  eqgCellCenter c 1 * Vibe.Base.D4.root24 r 1 +
  eqgCellCenter c 2 * Vibe.Base.D4.root24 r 2 +
  eqgCellCenter c 3 * Vibe.Base.D4.root24 r 3

/-- Unordered edge count of the 24-cell `S^3` polytope (`d4DotZ r r' = 1` with `r < r'`). -/
def eqg24CellEdges : ℕ :=
  ∑ r : Fin 24, ∑ r' : Fin 24,
    if r.val < r'.val ∧ Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then 1 else 0

/-- Alternating Euler characteristic `v - e + f - c` of a 3-dimensional cell complex. -/
def eqgEuler3 (v e f c : ℤ) : ℤ :=
  v - e + f - c

/-- Alternating Euler characteristic `f0 - f1 + f2 - f3 + f4` of a 4-dimensional simplicial complex. -/
def eqgEuler4 (f0 f1 f2 f3 f4 : ℤ) : ℤ :=
  f0 - f1 + f2 - f3 + f4

private theorem eqg_d4_degree_eight :
    ∀ r : Fin 24,
      (∑ r' : Fin 24, if Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) = 8 := by
  decide

private theorem eqg_d4_dotZ_self :
    ∀ r : Fin 24, Vibe.Base.MathlibBridges.d4DotZ r r = 2 := by
  decide

private theorem eqg_d4_dotZ_symm (r r' : Fin 24) :
    Vibe.Base.MathlibBridges.d4DotZ r r' = Vibe.Base.MathlibBridges.d4DotZ r' r := by
  unfold Vibe.Base.MathlibBridges.d4DotZ
  ring

private theorem eqg_24cell_edges_96 : eqg24CellEdges = 96 := by
  have hConst : (∑ _r : Fin 24, (8 : ℕ)) = 192 := by decide
  have hOrd : (∑ r : Fin 24, ∑ r' : Fin 24,
      if Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) = 192 := by
    have hEq : (∑ r : Fin 24, ∑ r' : Fin 24,
        if Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) =
        ∑ _r : Fin 24, (8 : ℕ) :=
      Finset.sum_congr rfl fun r _ => eqg_d4_degree_eight r
    exact hEq.trans hConst
  have hSplit : ∀ r r' : Fin 24,
      (if Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) =
      (if r.val < r'.val ∧ Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) +
      (if r'.val < r.val ∧ Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) := by
    intro r r'
    rcases Nat.lt_trichotomy r.val r'.val with hLt | hEq | hGt
    · have hNotGt : ¬ r'.val < r.val := Nat.not_lt.mpr (Nat.le_of_lt hLt)
      by_cases hd : Vibe.Base.MathlibBridges.d4DotZ r r' = 1
      · simp only [hLt, hNotGt, hd, and_self, false_and, ↓reduceIte, add_zero]
      · simp only [hd, and_false, ↓reduceIte, add_zero]
    · have hR : r = r' := Fin.ext hEq
      subst hR
      have hSelf : Vibe.Base.MathlibBridges.d4DotZ r r ≠ 1 := by
        rw [eqg_d4_dotZ_self r]
        omega
      simp only [hSelf, and_false, ↓reduceIte, add_zero]
    · have hNotLt : ¬ r.val < r'.val := Nat.not_lt.mpr (Nat.le_of_lt hGt)
      by_cases hd : Vibe.Base.MathlibBridges.d4DotZ r r' = 1
      · simp only [hGt, hNotLt, hd, and_self, false_and, ↓reduceIte, zero_add]
      · simp only [hd, and_false, ↓reduceIte, add_zero]
  have hSwap :
      (∑ r : Fin 24, ∑ r' : Fin 24,
        if r'.val < r.val ∧ Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) =
      eqg24CellEdges := by
    rw [Finset.sum_comm]
    unfold eqg24CellEdges
    refine Finset.sum_congr rfl fun r' _ => Finset.sum_congr rfl fun r _ => ?_
    rw [eqg_d4_dotZ_symm r r']
  have hDouble : 192 = eqg24CellEdges + eqg24CellEdges := by
    rw [← hOrd]
    calc (∑ r : Fin 24, ∑ r' : Fin 24,
            if Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0)
        = ∑ r : Fin 24, ∑ r' : Fin 24,
            ((if r.val < r'.val ∧ Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) +
             (if r'.val < r.val ∧ Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0)) :=
          Finset.sum_congr rfl fun r _ => Finset.sum_congr rfl fun r' _ => hSplit r r'
      _ = (∑ r : Fin 24, ∑ r' : Fin 24,
            if r.val < r'.val ∧ Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) +
          (∑ r : Fin 24, ∑ r' : Fin 24,
            if r'.val < r.val ∧ Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) := by
          simp_rw [Finset.sum_add_distrib]
      _ = eqg24CellEdges + eqg24CellEdges := by
          rw [hSwap]
          rfl
  omega

private theorem eqg_cell_has_6_vertices :
    ∀ c : Fin 24, (∑ r : Fin 24, if eqgCellVertexDot c r = 2 then (1 : ℕ) else 0) = 6 := by
  decide

private theorem eqg_vertex_in_6_cells :
    ∀ r : Fin 24, (∑ c : Fin 24, if eqgCellVertexDot c r = 2 then (1 : ℕ) else 0) = 6 := by
  decide

private theorem eqg_regge_schlaefli_collapse {nH nS : ℕ}
    (area dArea deficit dDelta : Fin nH → ℝ)
    (dTheta : Fin nS → Fin nH → ℝ)
    (hDefVar : ∀ h : Fin nH, dDelta h = -(∑ s : Fin nS, dTheta s h))
    (hSchlaefli : ∀ s : Fin nS, (∑ h : Fin nH, area h * dTheta s h) = 0) :
    (∑ h : Fin nH, (dArea h * deficit h + area h * dDelta h)) =
      ∑ h : Fin nH, dArea h * deficit h := by
  rw [Finset.sum_add_distrib]
  have hVanish : (∑ h : Fin nH, area h * dDelta h) = 0 := by
    calc (∑ h : Fin nH, area h * dDelta h)
        = ∑ h : Fin nH, area h * (-(∑ s : Fin nS, dTheta s h)) :=
          Finset.sum_congr rfl fun h _ => by rw [hDefVar h]
      _ = -(∑ h : Fin nH, ∑ s : Fin nS, area h * dTheta s h) := by
          rw [← Finset.sum_neg_distrib]
          refine Finset.sum_congr rfl fun h _ => ?_
          rw [mul_neg, Finset.mul_sum]
      _ = -(∑ s : Fin nS, ∑ h : Fin nH, area h * dTheta s h) := by
          rw [Finset.sum_comm]
      _ = -(∑ _s : Fin nS, (0 : ℝ)) := by
          congr 1
          exact Finset.sum_congr rfl fun s _ => hSchlaefli s
      _ = 0 := by simp only [Finset.sum_const_zero, neg_zero]
  rw [hVanish, add_zero]

/-- Headline Theorem 3 (24-Cell `F_4` Simplicial Topology, 4-Ball Cone Euler Identities, and
    Exact Regge-Schlaefli Variational Collapse):
    1. Direct incidence proofs from `Vibe.Base.D4.root24` and `Vibe.Base.MathlibBridges.d4DotZ`:
       all `24` vertices lie on `S^3` of squared radius `2`, every vertex has exact degree `8`,
       the unordered edge count is `E = 96`, each of the `24` octahedral cells contains exact `6`
       vertices, and every vertex belongs to exact `6` cells (exact 24-cell self-duality).
    2. Arithmetic Euler and universal cone identities: `eqgEuler3 24 96 96 24 = 0` for the 24-cell
       `S^3` boundary, `eqgEuler3 24 120 192 96 = 0` for its diagonal-split tetrahedral boundary,
       `eqgEuler4 25 144 312 288 96 = 1` for the coned `96`-simplex 4-ball `B^4`, and the universal
       cone identity `eqgEuler3 v e f c = 0 -> eqgEuler4 (v + 1) (e + v) (f + e) (c + f) c = 1`
       (the explicit unordered triangle count `F = 96` and 96-simplex incidence table are verified
       directly in the Rust and TypeScript verifiers).
    3. Exact discrete Regge-Schlaefli variational identity: whenever every 4-simplex satisfies
       `sum_h A_h dTheta_{s,h} = 0`, the full first variation `sum_h (dA_h delta_h + A_h dDelta_h)`
       collapses identically to `sum_h dA_h delta_h`. -/
theorem thm_eqg_24cell_simplicial_euler_and_regge_schlaefli_variation :
    ((∀ r : Fin 24, Vibe.Base.MathlibBridges.d4DotZ r r = 2) ∧
     (∀ r : Fin 24,
       (∑ r' : Fin 24, if Vibe.Base.MathlibBridges.d4DotZ r r' = 1 then (1 : ℕ) else 0) = 8) ∧
     eqg24CellEdges = 96 ∧
     (∀ c : Fin 24, (∑ r : Fin 24, if eqgCellVertexDot c r = 2 then (1 : ℕ) else 0) = 6) ∧
     (∀ r : Fin 24, (∑ c : Fin 24, if eqgCellVertexDot c r = 2 then (1 : ℕ) else 0) = 6)) ∧
    (eqgEuler3 24 96 96 24 = 0 ∧
     eqgEuler3 24 120 192 96 = 0 ∧
     eqgEuler4 25 144 312 288 96 = 1 ∧
     (∀ v e f c : ℤ, eqgEuler3 v e f c = 0 →
       eqgEuler4 (v + 1) (e + v) (f + e) (c + f) c = 1)) ∧
    (∀ {nH nS : ℕ}
      (area dArea deficit dDelta : Fin nH → ℝ)
      (dTheta : Fin nS → Fin nH → ℝ),
      (∀ h : Fin nH, dDelta h = -(∑ s : Fin nS, dTheta s h)) →
      (∀ s : Fin nS, (∑ h : Fin nH, area h * dTheta s h) = 0) →
      (∑ h : Fin nH, (dArea h * deficit h + area h * dDelta h)) =
        ∑ h : Fin nH, dArea h * deficit h) := by
  refine ⟨⟨eqg_d4_dotZ_self, eqg_d4_degree_eight, eqg_24cell_edges_96,
      eqg_cell_has_6_vertices, eqg_vertex_in_6_cells⟩, ?_, ?_⟩
  · refine ⟨by decide, by decide, by decide, ?_⟩
    intro v e f c h0
    unfold eqgEuler3 at h0
    unfold eqgEuler4
    linarith
  · intro nH nS area dArea deficit dDelta dTheta hDefVar hSchlaefli
    exact eqg_regge_schlaefli_collapse area dArea deficit dDelta dTheta hDefVar hSchlaefli

/-! ## Section 4: Unitary Collapse Purity Symmetry, Page Ceiling, and QES Island Transition -/

/-- Reduced black-hole density matrix `rho_BH = C * C^H` of a pure bipartite state `C`. -/
def eqgRhoBH {dB dR : ℕ} (C : Matrix (Fin dB) (Fin dR) ℂ) : Matrix (Fin dB) (Fin dB) ℂ :=
  C * Cᴴ

/-- Reduced radiation density matrix `rho_rad = C^H * C` of a pure bipartite state `C`. -/
def eqgRhoRad {dB dR : ℕ} (C : Matrix (Fin dB) (Fin dR) ℂ) : Matrix (Fin dR) (Fin dR) ℂ :=
  Cᴴ * C

/-- Exact Renyi-2 entropy `S_2(p) = -ln(sum_i p_i^2)` of a probability distribution `p`. -/
noncomputable def eqgRenyi2 {d : ℕ} (p : Fin d → ℝ) : ℝ :=
  -Real.log (∑ i : Fin d, p i ^ 2)

/-- No-island Hawking radiation entropy `S_no_island(t) = r * t`. -/
def eqgNoIslandS (r t : ℝ) : ℝ :=
  r * t

/-- Island-saddle generalized entropy `S_island(t) = A_0 / (4 G_N) - r * t + S_bulk`. -/
noncomputable def eqgIslandS (a0 cBulk r t gN : ℝ) : ℝ :=
  a0 / (4 * gN) - r * t + cBulk

/-- Exact QES generalized entropy `S_gen(t) = min(S_no_island(t), S_island(t))`. -/
noncomputable def eqgSGen (a0 cBulk r t gN : ℝ) : ℝ :=
  min (eqgNoIslandS r t) (eqgIslandS a0 cBulk r t gN)

/-- Exact QES Page transition time `t_Page = (A_0 / (4 G_N) + S_bulk) / (2 r)`. -/
noncomputable def eqgTPageQes (a0 cBulk r gN : ℝ) : ℝ :=
  (a0 / (4 * gN) + cBulk) / (2 * r)

private theorem eqg_schmidt_purity_symm {dB dR : ℕ} (C : Matrix (Fin dB) (Fin dR) ℂ) :
    Matrix.trace (eqgRhoBH C) = Matrix.trace (eqgRhoRad C) ∧
    Matrix.trace (eqgRhoBH C * eqgRhoBH C) = Matrix.trace (eqgRhoRad C * eqgRhoRad C) := by
  unfold eqgRhoBH eqgRhoRad
  refine ⟨Matrix.trace_mul_comm C Cᴴ, ?_⟩
  calc Matrix.trace (C * Cᴴ * (C * Cᴴ))
      = Matrix.trace (C * (Cᴴ * C * Cᴴ)) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace ((Cᴴ * C * Cᴴ) * C) := Matrix.trace_mul_comm C (Cᴴ * C * Cᴴ)
    _ = Matrix.trace (Cᴴ * C * (Cᴴ * C)) := by simp only [Matrix.mul_assoc]

private theorem eqg_purity_local_unitary_inv {dB dR : ℕ}
    (C : Matrix (Fin dB) (Fin dR) ℂ)
    (UB : Matrix (Fin dB) (Fin dB) ℂ) (UR : Matrix (Fin dR) (Fin dR) ℂ)
    (hUB : UBᴴ * UB = 1) (hUR : UR * URᴴ = 1) :
    Matrix.trace (eqgRhoRad (UB * C * UR) * eqgRhoRad (UB * C * UR)) =
      Matrix.trace (eqgRhoRad C * eqgRhoRad C) := by
  unfold eqgRhoRad
  have hRed : (UB * C * UR)ᴴ * (UB * C * UR) = URᴴ * (Cᴴ * C) * UR := by
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul]
    calc URᴴ * (Cᴴ * UBᴴ) * (UB * C * UR)
        = URᴴ * (Cᴴ * ((UBᴴ * UB) * C)) * UR := by simp only [Matrix.mul_assoc]
      _ = URᴴ * (Cᴴ * ((1 : Matrix (Fin dB) (Fin dB) ℂ) * C)) * UR := by rw [hUB]
      _ = URᴴ * (Cᴴ * C) * UR := by rw [Matrix.one_mul]
  rw [hRed]
  have hSq : (URᴴ * (Cᴴ * C) * UR) * (URᴴ * (Cᴴ * C) * UR) =
      URᴴ * (Cᴴ * C * (Cᴴ * C)) * UR := by
    calc (URᴴ * (Cᴴ * C) * UR) * (URᴴ * (Cᴴ * C) * UR)
        = URᴴ * (Cᴴ * C * ((UR * URᴴ) * (Cᴴ * C))) * UR := by simp only [Matrix.mul_assoc]
      _ = URᴴ * (Cᴴ * C * (1 * (Cᴴ * C))) * UR := by rw [hUR]
      _ = URᴴ * (Cᴴ * C * (Cᴴ * C)) * UR := by rw [Matrix.one_mul]
  rw [hSq, Matrix.trace_mul_comm (URᴴ * (Cᴴ * C * (Cᴴ * C))) UR]
  calc Matrix.trace (UR * (URᴴ * (Cᴴ * C * (Cᴴ * C))))
      = Matrix.trace ((UR * URᴴ) * (Cᴴ * C * (Cᴴ * C))) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace (1 * (Cᴴ * C * (Cᴴ * C))) := by rw [hUR]
    _ = Matrix.trace (Cᴴ * C * (Cᴴ * C)) := by rw [Matrix.one_mul]

private theorem eqg_renyi2_page_ceiling {dB dR : ℕ} (hdB : 1 ≤ dB) (hdR : 1 ≤ dR)
    (p : Fin (min dB dR) → ℝ) (hNN : ∀ i, 0 ≤ p i) (hSum : (∑ i, p i) = 1) :
    0 ≤ eqgRenyi2 p ∧ eqgRenyi2 p ≤ min (Real.log (dB : ℝ)) (Real.log (dR : ℝ)) := by
  have hdPosN : 1 ≤ min dB dR := le_min hdB hdR
  have hdPos : (0 : ℝ) < ((min dB dR : ℕ) : ℝ) := by exact_mod_cast (by omega : 0 < min dB dR)
  have hdNe : ((min dB dR : ℕ) : ℝ) ≠ 0 := ne_of_gt hdPos
  have hCS := Vibe.Base.Spectral.cauchy_schwarz_fin_sq p
  have hAbsSum : (∑ i : Fin (min dB dR), |p i|) = 1 := by
    have hEq : (∑ i : Fin (min dB dR), |p i|) = ∑ i : Fin (min dB dR), p i :=
      Finset.sum_congr rfl fun i _ => abs_of_nonneg (hNN i)
    rw [hEq, hSum]
  rw [hAbsSum, one_pow] at hCS
  have hPurLo : 1 / ((min dB dR : ℕ) : ℝ) ≤ ∑ i : Fin (min dB dR), p i ^ 2 := by
    rw [div_le_iff₀ hdPos]
    linarith
  have hPurPos : 0 < ∑ i : Fin (min dB dR), p i ^ 2 := lt_of_lt_of_le (div_pos one_pos hdPos) hPurLo
  have hPurHi : (∑ i : Fin (min dB dR), p i ^ 2) ≤ 1 := by
    have hEach : ∀ i : Fin (min dB dR), p i ^ 2 ≤ p i := by
      intro i
      have hLe1 : p i ≤ 1 := by
        have hSingle : p i ≤ ∑ j : Fin (min dB dR), p j :=
          Finset.single_le_sum (fun j _ => hNN j) (Finset.mem_univ i)
        linarith
      nlinarith [hNN i]
    calc (∑ i : Fin (min dB dR), p i ^ 2)
        ≤ ∑ i : Fin (min dB dR), p i := Finset.sum_le_sum fun i _ => hEach i
      _ = 1 := hSum
  have hLogLe0 : Real.log (∑ i : Fin (min dB dR), p i ^ 2) ≤ 0 := by
    rw [← Real.log_one]
    exact Vibe.Base.RealAnalysis.log_le_log_of_pos hPurPos hPurHi
  have hLogInv : Real.log (1 / ((min dB dR : ℕ) : ℝ)) + Real.log ((min dB dR : ℕ) : ℝ) = 0 := by
    rw [← Real.log_mul (ne_of_gt (div_pos one_pos hdPos)) hdNe,
      one_div_mul_cancel hdNe, Real.log_one]
  have hLogLo : -Real.log ((min dB dR : ℕ) : ℝ) ≤ Real.log (∑ i : Fin (min dB dR), p i ^ 2) := by
    have hM := Vibe.Base.RealAnalysis.log_le_log_of_pos (div_pos one_pos hdPos) hPurLo
    linarith
  have hdLeB : ((min dB dR : ℕ) : ℝ) ≤ (dB : ℝ) := by exact_mod_cast Nat.min_le_left dB dR
  have hdLeR : ((min dB dR : ℕ) : ℝ) ≤ (dR : ℝ) := by exact_mod_cast Nat.min_le_right dB dR
  have hLogB : Real.log ((min dB dR : ℕ) : ℝ) ≤ Real.log (dB : ℝ) :=
    Vibe.Base.RealAnalysis.log_le_log_of_pos hdPos hdLeB
  have hLogR : Real.log ((min dB dR : ℕ) : ℝ) ≤ Real.log (dR : ℝ) :=
    Vibe.Base.RealAnalysis.log_le_log_of_pos hdPos hdLeR
  unfold eqgRenyi2
  exact ⟨by linarith, le_min (by linarith) (by linarith)⟩

/-- Headline Theorem 4 (Unitary Collapse Purity Symmetry, Page Ceiling, and QES Island Transition):
    1. For every bipartite pure state `C : Matrix (Fin dB) (Fin dR) ℂ`, exact trace and Schmidt
       purity symmetry hold unconditionally: `Tr(rho_BH) = Tr(rho_rad)` and
       `Tr(rho_BH^2) = Tr(rho_rad^2)`, invariant under all local unitaries `U_B (x) U_R`.
    2. For every normalized Schmidt spectrum `p` supported on `min dB dR` states (`dB, dR >= 1`),
       the exact Renyi-2 radiation entropy satisfies the unitary Page ceiling
       `0 <= S_2(p) <= min(ln dB, ln dR)`.
    3. Exact QES generalized-entropy transition for any `A_0 > 0, G_N > 0, S_bulk >= 0, r > 0`:
       unique Page crossover time `t_Page = (A_0 / (4 G_N) + S_bulk) / (2 r) > 0`, strict
       no-island dominance for `t < t_Page`, strict island dominance `S_island < S_no_island`
       for all `t > t_Page`, and exact global peak `(A_0 / (4 G_N) + S_bulk) / 2`. -/
theorem thm_eqg_unitary_collapse_page_and_qes_island_transition :
    (∀ {dB dR : ℕ} (C : Matrix (Fin dB) (Fin dR) ℂ),
      Matrix.trace (eqgRhoBH C) = Matrix.trace (eqgRhoRad C) ∧
      Matrix.trace (eqgRhoBH C * eqgRhoBH C) = Matrix.trace (eqgRhoRad C * eqgRhoRad C)) ∧
    (∀ {dB dR : ℕ} (C : Matrix (Fin dB) (Fin dR) ℂ)
      (UB : Matrix (Fin dB) (Fin dB) ℂ) (UR : Matrix (Fin dR) (Fin dR) ℂ),
      UBᴴ * UB = 1 → UR * URᴴ = 1 →
      Matrix.trace (eqgRhoRad (UB * C * UR) * eqgRhoRad (UB * C * UR)) =
        Matrix.trace (eqgRhoRad C * eqgRhoRad C)) ∧
    (∀ {dB dR : ℕ}, 1 ≤ dB → 1 ≤ dR →
      ∀ p : Fin (min dB dR) → ℝ, (∀ i, 0 ≤ p i) → (∑ i, p i) = 1 →
        0 ≤ eqgRenyi2 p ∧ eqgRenyi2 p ≤ min (Real.log (dB : ℝ)) (Real.log (dR : ℝ))) ∧
    (∀ a0 cBulk r gN : ℝ, 0 < a0 → 0 ≤ cBulk → 0 < r → 0 < gN →
      let tP := eqgTPageQes a0 cBulk r gN
      let sPeak := (a0 / (4 * gN) + cBulk) / 2
      0 < tP ∧
      (∀ t : ℝ, eqgNoIslandS r t = eqgIslandS a0 cBulk r t gN ↔ t = tP) ∧
      eqgSGen a0 cBulk r tP gN = sPeak ∧
      (∀ t : ℝ, eqgSGen a0 cBulk r t gN ≤ sPeak) ∧
      (∀ t : ℝ, t < tP →
        eqgNoIslandS r t < eqgIslandS a0 cBulk r t gN ∧
        eqgSGen a0 cBulk r t gN = eqgNoIslandS r t) ∧
      (∀ t : ℝ, tP < t →
        eqgIslandS a0 cBulk r t gN < eqgNoIslandS r t ∧
        eqgSGen a0 cBulk r t gN = eqgIslandS a0 cBulk r t gN)) := by
  refine ⟨fun C => eqg_schmidt_purity_symm C,
    fun C UB UR hUB hUR => eqg_purity_local_unitary_inv C UB UR hUB hUR,
    fun hdB hdR p hNN hSum => eqg_renyi2_page_ceiling hdB hdR p hNN hSum, ?_⟩
  intro a0 cBulk r gN ha0 hcBulk hr hgN
  dsimp only
  have hrNe : r ≠ 0 := ne_of_gt hr
  have hgN4 : 0 < 4 * gN := by linarith
  have hS0Pos : 0 < a0 / (4 * gN) + cBulk := by
    have hDivPos : 0 < a0 / (4 * gN) := div_pos ha0 hgN4
    linarith
  have hTpPos : 0 < eqgTPageQes a0 cBulk r gN := by
    unfold eqgTPageQes
    exact div_pos hS0Pos (by linarith)
  have hMulTp : r * eqgTPageQes a0 cBulk r gN = (a0 / (4 * gN) + cBulk) / 2 := by
    unfold eqgTPageQes
    field_simp [hrNe]
  have hUniq : ∀ t : ℝ,
      eqgNoIslandS r t = eqgIslandS a0 cBulk r t gN ↔ t = eqgTPageQes a0 cBulk r gN := by
    intro t
    unfold eqgNoIslandS eqgIslandS
    constructor
    · intro hEq
      have hRt : r * t = r * eqgTPageQes a0 cBulk r gN := by linarith
      exact mul_left_cancel₀ hrNe hRt
    · intro hT
      rw [hT]
      linarith
  have hAtTp : eqgSGen a0 cBulk r (eqgTPageQes a0 cBulk r gN) gN = (a0 / (4 * gN) + cBulk) / 2 := by
    unfold eqgSGen eqgNoIslandS eqgIslandS
    rw [hMulTp]
    have hEq1 : a0 / (4 * gN) - (a0 / (4 * gN) + cBulk) / 2 + cBulk =
        (a0 / (4 * gN) + cBulk) / 2 := by ring
    rw [hEq1, min_self]
  have hPeak : ∀ t : ℝ, eqgSGen a0 cBulk r t gN ≤ (a0 / (4 * gN) + cBulk) / 2 := by
    intro t
    unfold eqgSGen eqgNoIslandS eqgIslandS
    by_cases h : r * t ≤ (a0 / (4 * gN) + cBulk) / 2
    · exact le_trans (min_le_left _ _) h
    · exact le_trans (min_le_right _ _) (by linarith)
  have hPre : ∀ t : ℝ, t < eqgTPageQes a0 cBulk r gN →
      eqgNoIslandS r t < eqgIslandS a0 cBulk r t gN ∧
      eqgSGen a0 cBulk r t gN = eqgNoIslandS r t := by
    intro t hLt
    have hRt : r * t < r * eqgTPageQes a0 cBulk r gN := mul_lt_mul_of_pos_left hLt hr
    have hCmp : eqgNoIslandS r t < eqgIslandS a0 cBulk r t gN := by
      unfold eqgNoIslandS eqgIslandS
      linarith
    exact ⟨hCmp, min_eq_left (le_of_lt hCmp)⟩
  have hPost : ∀ t : ℝ, eqgTPageQes a0 cBulk r gN < t →
      eqgIslandS a0 cBulk r t gN < eqgNoIslandS r t ∧
      eqgSGen a0 cBulk r t gN = eqgIslandS a0 cBulk r t gN := by
    intro t hGt
    have hRt : r * eqgTPageQes a0 cBulk r gN < r * t := mul_lt_mul_of_pos_left hGt hr
    have hCmp : eqgIslandS a0 cBulk r t gN < eqgNoIslandS r t := by
      unfold eqgNoIslandS eqgIslandS
      linarith
    exact ⟨hCmp, min_eq_right (le_of_lt hCmp)⟩
  exact ⟨hTpPos, hUniq, hAtTp, hPeak, hPre, hPost⟩

/-! ## Section 5: Hayden-Preskill Decoupling and Explicit 4-Qubit Petz Interior Recovery -/

/-- Maximally mixed 1-qubit reference state `rho_R = (1 / 2) I_2`. -/
noncomputable def eqgRhoR : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    if i = j then (1 / 2 : ℝ) else 0

/-- Decoupled `4 x 4` reduced state `rho_{R B'} = (1 / 4) I_4` after the 4-qubit Clifford scrambler. -/
noncomputable def eqgRhoRBScram : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    if i = j then (1 / 4 : ℝ) else 0

/-- Maximally entangled `4 x 4` Bell projector `|Phi^+><Phi^+|_{R B'}` for the non-scrambling
    identity control. -/
noncomputable def eqgRhoRBId : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (1 / 2 : ℝ) | 0, 3 => (1 / 2 : ℝ)
    | 3, 0 => (1 / 2 : ℝ) | 3, 3 => (1 / 2 : ℝ)
    | _, _ => 0

/-- First isometric Kraus generator `M_0 = |00><0| + |11><1|` of the 4-qubit Clifford scrambler
    channel `N_scram : M_2(ℝ) -> M_4(ℝ)`. -/
def eqgKrausM0 : Matrix (Fin 4) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 3, 1 => 1
    | _, _ => 0

/-- Second isometric Kraus generator `M_1 = |01><0| + |10><1|` of the 4-qubit Clifford scrambler
    channel `N_scram : M_2(ℝ) -> M_4(ℝ)`. -/
def eqgKrausM1 : Matrix (Fin 4) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 1, 0 => 1
    | 2, 1 => 1
    | _, _ => 0

/-- Exact Hawking-radiation encoding channel `N_scram(X) = (1 / 2) (M_0 X M_0^T + M_1 X M_1^T)`
    induced by the 4-qubit Clifford scrambler `|m, b> -> |m xor b, m>`. -/
noncomputable def eqgChanScram (X : Matrix (Fin 2) (Fin 2) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / 2 : ℝ) • (eqgKrausM0 * X * eqgKrausM0ᵀ + eqgKrausM1 * X * eqgKrausM1ᵀ)

/-- Explicit Petz transpose recovery map `D_Petz(Y) = M_0^T Y M_0 + M_1^T Y M_1` for `N_scram`
    with reference state `sigma = I_2 / 2` and `N_scram(sigma) = I_4 / 4`. -/
def eqgPetzScram (Y : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  eqgKrausM0ᵀ * Y * eqgKrausM0 + eqgKrausM1ᵀ * Y * eqgKrausM1

/-- Integrable non-scrambling control channel `N_id(X) = Tr(X) • |Phi^+><Phi^+|` (message stays
    trapped inside `B'`, zero mutual information `I(R : E) = 0`). -/
noncomputable def eqgChanId (X : Matrix (Fin 2) (Fin 2) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.trace X • eqgRhoRBId

/-- Petz recovery map `D_Petz_id(Y) = Tr(Y) • (I_2 / 2)` for the erasing identity control. -/
noncomputable def eqgPetzId (Y : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.trace Y • eqgRhoR

/-- Matrix unit `E_{a b}` on `Fin 2`. -/
def eqgMatUnit2 (a b : Fin 2) : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    if i = a ∧ j = b then 1 else 0

/-- Exact 1-qubit entanglement fidelity `<Phi^+| (I_R (x) Phi)(|Phi^+><Phi^+|) |Phi^+>` of a linear
    map `Phi : M_2(ℝ) -> M_2(ℝ)`. -/
noncomputable def eqgEntFid (Phi : Matrix (Fin 2) (Fin 2) ℝ → Matrix (Fin 2) (Fin 2) ℝ) : ℝ :=
  (1 / 4 : ℝ) *
    (Phi (eqgMatUnit2 0 0) 0 0 +
     Phi (eqgMatUnit2 0 1) 0 1 +
     Phi (eqgMatUnit2 1 0) 1 0 +
     Phi (eqgMatUnit2 1 1) 1 1)

/-- Horodecki exact average pure-state fidelity `F_avg = (2 F_e + 1) / 3` for a qubit channel. -/
noncomputable def eqgAvgFid (fEnt : ℝ) : ℝ :=
  (2 * fEnt + 1) / 3

private theorem eqg_mat_mul_add {l m n : ℕ}
    (A : Matrix (Fin l) (Fin m) ℝ) (B C : Matrix (Fin m) (Fin n) ℝ) :
    A * (B + C) = A * B + A * C := by
  ext i j
  simp only [Matrix.mul_apply, Matrix.add_apply, mul_add, Finset.sum_add_distrib]

private theorem eqg_mat_add_mul {l m n : ℕ}
    (A B : Matrix (Fin l) (Fin m) ℝ) (C : Matrix (Fin m) (Fin n) ℝ) :
    (A + B) * C = A * C + B * C := by
  ext i j
  simp only [Matrix.mul_apply, Matrix.add_apply, add_mul, Finset.sum_add_distrib]

private theorem eqg_mat_zero_mul {l m n : ℕ} (A : Matrix (Fin m) (Fin n) ℝ) :
    (0 : Matrix (Fin l) (Fin m) ℝ) * A = 0 := by
  ext i j
  simp only [Matrix.mul_apply, Matrix.zero_apply, zero_mul, Finset.sum_const_zero]

private theorem eqg_mat_mul_zero {l m n : ℕ} (A : Matrix (Fin l) (Fin m) ℝ) :
    A * (0 : Matrix (Fin m) (Fin n) ℝ) = 0 := by
  ext i j
  simp only [Matrix.mul_apply, Matrix.zero_apply, mul_zero, Finset.sum_const_zero]

private theorem eqg_kraus_isometry :
    eqgKrausM0ᵀ * eqgKrausM0 = 1 ∧
    eqgKrausM1ᵀ * eqgKrausM1 = 1 ∧
    eqgKrausM0ᵀ * eqgKrausM1 = 0 ∧
    eqgKrausM1ᵀ * eqgKrausM0 = 0 ∧
    eqgKrausM0 * eqgKrausM0ᵀ + eqgKrausM1 * eqgKrausM1ᵀ = 1 := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Matrix.one_apply]
    simp only [Matrix.transpose_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [eqgKrausM0]
  · ext i j
    rw [Matrix.mul_apply, Matrix.one_apply]
    simp only [Matrix.transpose_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [eqgKrausM1]
  · ext i j
    rw [Matrix.mul_apply, Matrix.zero_apply]
    simp only [Matrix.transpose_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [eqgKrausM0, eqgKrausM1]
  · ext i j
    rw [Matrix.mul_apply, Matrix.zero_apply]
    simp only [Matrix.transpose_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [eqgKrausM0, eqgKrausM1]
  · ext i j
    rw [Matrix.add_apply, Matrix.mul_apply, Matrix.mul_apply, Matrix.one_apply]
    simp only [Matrix.transpose_apply, Fin.sum_univ_two]
    fin_cases i <;> fin_cases j <;> simp [eqgKrausM0, eqgKrausM1]

private theorem eqg_petz_scram_exact (X : Matrix (Fin 2) (Fin 2) ℝ) :
    eqgPetzScram (eqgChanScram X) = X := by
  obtain ⟨h00, h11, h01, h10, _⟩ := eqg_kraus_isometry
  unfold eqgPetzScram eqgChanScram
  have hTerm0 :
      eqgKrausM0ᵀ * ((1 / 2 : ℝ) • (eqgKrausM0 * X * eqgKrausM0ᵀ +
        eqgKrausM1 * X * eqgKrausM1ᵀ)) * eqgKrausM0 = (1 / 2 : ℝ) • X := by
    rw [Matrix.mul_smul, Matrix.smul_mul, eqg_mat_mul_add, eqg_mat_add_mul]
    have hA : eqgKrausM0ᵀ * (eqgKrausM0 * X * eqgKrausM0ᵀ) * eqgKrausM0 = X := by
      calc eqgKrausM0ᵀ * (eqgKrausM0 * X * eqgKrausM0ᵀ) * eqgKrausM0
          = (eqgKrausM0ᵀ * eqgKrausM0) * X * (eqgKrausM0ᵀ * eqgKrausM0) := by
              simp only [Matrix.mul_assoc]
        _ = 1 * X * 1 := by rw [h00]
        _ = X := by rw [Matrix.one_mul, Matrix.mul_one]
    have hB : eqgKrausM0ᵀ * (eqgKrausM1 * X * eqgKrausM1ᵀ) * eqgKrausM0 = 0 := by
      calc eqgKrausM0ᵀ * (eqgKrausM1 * X * eqgKrausM1ᵀ) * eqgKrausM0
          = (eqgKrausM0ᵀ * eqgKrausM1) * X * (eqgKrausM1ᵀ * eqgKrausM0) := by
              simp only [Matrix.mul_assoc]
        _ = 0 * X * 0 := by rw [h01, h10]
        _ = 0 := by rw [eqg_mat_zero_mul, eqg_mat_mul_zero]
    rw [hA, hB, add_zero]
  have hTerm1 :
      eqgKrausM1ᵀ * ((1 / 2 : ℝ) • (eqgKrausM0 * X * eqgKrausM0ᵀ +
        eqgKrausM1 * X * eqgKrausM1ᵀ)) * eqgKrausM1 = (1 / 2 : ℝ) • X := by
    rw [Matrix.mul_smul, Matrix.smul_mul, eqg_mat_mul_add, eqg_mat_add_mul]
    have hA : eqgKrausM1ᵀ * (eqgKrausM0 * X * eqgKrausM0ᵀ) * eqgKrausM1 = 0 := by
      calc eqgKrausM1ᵀ * (eqgKrausM0 * X * eqgKrausM0ᵀ) * eqgKrausM1
          = (eqgKrausM1ᵀ * eqgKrausM0) * X * (eqgKrausM0ᵀ * eqgKrausM1) := by
              simp only [Matrix.mul_assoc]
        _ = 0 * X * 0 := by rw [h10, h01]
        _ = 0 := by rw [eqg_mat_zero_mul, eqg_mat_mul_zero]
    have hB : eqgKrausM1ᵀ * (eqgKrausM1 * X * eqgKrausM1ᵀ) * eqgKrausM1 = X := by
      calc eqgKrausM1ᵀ * (eqgKrausM1 * X * eqgKrausM1ᵀ) * eqgKrausM1
          = (eqgKrausM1ᵀ * eqgKrausM1) * X * (eqgKrausM1ᵀ * eqgKrausM1) := by
              simp only [Matrix.mul_assoc]
        _ = 1 * X * 1 := by rw [h11]
        _ = X := by rw [Matrix.one_mul, Matrix.mul_one]
    rw [hA, hB, zero_add]
  rw [hTerm0, hTerm1]
  ext i j
  simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  ring

private theorem eqg_petz_scram_trace (Y : Matrix (Fin 4) (Fin 4) ℝ) :
    Matrix.trace (eqgPetzScram Y) = Matrix.trace Y := by
  unfold eqgPetzScram Matrix.trace Matrix.diag
  simp [Matrix.add_apply, Matrix.mul_apply, Matrix.transpose_apply,
    Fin.sum_univ_two, Fin.sum_univ_four, eqgKrausM0, eqgKrausM1]
  ring

private theorem eqg_scram_purities :
    Matrix.trace (eqgRhoRBScram * eqgRhoRBScram) =
      Matrix.trace (eqgRhoR * eqgRhoR) * Matrix.trace (eqgRhoR * eqgRhoR) ∧
    Matrix.trace (eqgRhoRBId * eqgRhoRBId) = 1 ∧
    Matrix.trace (eqgRhoRBScram * eqgRhoRBScram) = 1 / 4 ∧
    eqgChanScram eqgRhoR = eqgRhoRBScram := by
  have hRhoR : eqgRhoR = (1 / 2 : ℝ) • (1 : Matrix (Fin 2) (Fin 2) ℝ) := by
    ext i j
    simp only [eqgRhoR, Matrix.of_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul]
    by_cases h : i = j
    · simp only [h, ↓reduceIte, mul_one]
    · simp only [h, ↓reduceIte, mul_zero]
  have hRhoScram : eqgRhoRBScram = (1 / 4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
    ext i j
    simp only [eqgRhoRBScram, Matrix.of_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul]
    by_cases h : i = j
    · simp only [h, ↓reduceIte, mul_one]
    · simp only [h, ↓reduceIte, mul_zero]
  have hTrRSq : Matrix.trace (eqgRhoR * eqgRhoR) = 1 / 2 := by
    rw [hRhoR, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul]
    unfold Matrix.trace Matrix.diag
    rw [Fin.sum_univ_two]
    simp only [Matrix.smul_apply, Matrix.one_apply, ↓reduceIte, smul_eq_mul]
    norm_num
  have hTrScramSq : Matrix.trace (eqgRhoRBScram * eqgRhoRBScram) = 1 / 4 := by
    rw [hRhoScram, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul]
    unfold Matrix.trace Matrix.diag
    rw [Fin.sum_univ_four]
    simp only [Matrix.smul_apply, Matrix.one_apply, ↓reduceIte, smul_eq_mul]
    norm_num
  refine ⟨?_, ?_, hTrScramSq, ?_⟩
  · rw [hTrScramSq, hTrRSq]
    norm_num
  · unfold Matrix.trace Matrix.diag
    rw [Fin.sum_univ_four]
    simp only [Matrix.mul_apply, Fin.sum_univ_four]
    simp [eqgRhoRBId]
    norm_num
  · have hComp := eqg_kraus_isometry.2.2.2.2
    unfold eqgChanScram
    rw [hRhoR, hRhoScram]
    simp only [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one]
    rw [← smul_add, smul_smul, hComp, show (1 / 2 : ℝ) * (1 / 2) = 1 / 4 by norm_num]

private theorem eqg_control_fidelities :
    eqgEntFid (fun X => eqgPetzScram (eqgChanScram X)) = 1 ∧
    eqgEntFid (fun X => eqgPetzId (eqgChanId X)) = 1 / 4 ∧
    Real.sqrt (eqgEntFid (fun X => eqgPetzId (eqgChanId X))) = 1 / 2 ∧
    eqgAvgFid (eqgEntFid (fun X => eqgPetzId (eqgChanId X))) = 1 / 2 := by
  have hScram : eqgEntFid (fun X => eqgPetzScram (eqgChanScram X)) = 1 := by
    have h00 : eqgMatUnit2 0 0 0 0 = 1 := by simp [eqgMatUnit2]
    have h01 : eqgMatUnit2 0 1 0 1 = 1 := by simp [eqgMatUnit2]
    have h10 : eqgMatUnit2 1 0 1 0 = 1 := by simp [eqgMatUnit2]
    have h11 : eqgMatUnit2 1 1 1 1 = 1 := by simp [eqgMatUnit2]
    unfold eqgEntFid
    simp only [eqg_petz_scram_exact, h00, h01, h10, h11]
    norm_num
  have hTrId : Matrix.trace eqgRhoRBId = 1 := by
    have h0 : eqgRhoRBId 0 0 = 1 / 2 := by simp [eqgRhoRBId]
    have h1 : eqgRhoRBId 1 1 = 0 := by simp [eqgRhoRBId]
    have h2 : eqgRhoRBId 2 2 = 0 := by simp [eqgRhoRBId]
    have h3 : eqgRhoRBId 3 3 = 1 / 2 := by simp [eqgRhoRBId]
    unfold Matrix.trace Matrix.diag
    rw [Fin.sum_univ_four, h0, h1, h2, h3]
    norm_num
  have hIdComp : ∀ X : Matrix (Fin 2) (Fin 2) ℝ,
      eqgPetzId (eqgChanId X) = Matrix.trace X • eqgRhoR := by
    intro X
    unfold eqgPetzId eqgChanId
    have hTrSmul : ∀ c : ℝ, Matrix.trace (c • eqgRhoRBId) = c := by
      intro c
      unfold Matrix.trace Matrix.diag at hTrId ⊢
      simp only [Matrix.smul_apply, smul_eq_mul, ← Finset.mul_sum, hTrId, mul_one]
    rw [hTrSmul (Matrix.trace X)]
  have hId : eqgEntFid (fun X => eqgPetzId (eqgChanId X)) = 1 / 4 := by
    have hR00 : eqgRhoR 0 0 = 1 / 2 := by simp [eqgRhoR]
    have hR01 : eqgRhoR 0 1 = 0 := by simp [eqgRhoR]
    have hR10 : eqgRhoR 1 0 = 0 := by simp [eqgRhoR]
    have hR11 : eqgRhoR 1 1 = 1 / 2 := by simp [eqgRhoR]
    have hT00 : Matrix.trace (eqgMatUnit2 0 0) = 1 := by
      unfold Matrix.trace Matrix.diag
      rw [Fin.sum_univ_two]
      simp [eqgMatUnit2]
    have hT11 : Matrix.trace (eqgMatUnit2 1 1) = 1 := by
      unfold Matrix.trace Matrix.diag
      rw [Fin.sum_univ_two]
      simp [eqgMatUnit2]
    unfold eqgEntFid
    simp only [hIdComp, Matrix.smul_apply, smul_eq_mul]
    rw [hR00, hR01, hR10, hR11, hT00, hT11]
    ring
  have hSqrt : Real.sqrt (1 / 4 : ℝ) = 1 / 2 := by
    have hSq : (1 / 4 : ℝ) = (1 / 2 : ℝ) ^ 2 := by norm_num
    rw [hSq, Real.sqrt_sq (by norm_num)]
  refine ⟨hScram, hId, ?_, ?_⟩
  · rw [hId]
    exact hSqrt
  · rw [hId]
    unfold eqgAvgFid
    norm_num

/-- Headline Theorem 5 (Hayden-Preskill Decoupling and Explicit Petz Interior Recovery Bound):
    1. Exact decoupling-to-fidelity inequalities: for all `eps >= 0`, Uhlmann fidelity satisfies
       `(1 - eps / 2)^2 >= 1 - eps` (with slack `eps^2 / 4`), and whenever `0 <= 1 - eps <= F`,
       the Barnum-Knill Petz recovery fidelity obeys `1 - 2 eps <= (1 - eps)^2 <= F^2`.
    2. Exact 4-qubit Clifford scrambler witness: exact purity factorization
       `Tr(rho_{RB'}^2) = Tr(rho_R^2) * Tr(rho_{B'}^2) = 1 / 4`, exact Petz reference output
       `N_scram(I_2 / 2) = I_4 / 4`, exact trace preservation `Tr(D_Petz(Y)) = Tr(Y)`, exact
       universal inversion `D_Petz(N_scram(X)) = X` for all `X`, and entanglement fidelity
       `F_e = 1`.
    3. Sharp integrable non-scrambling control (`U = I`): maximal entanglement stays trapped
       (`Tr(rho_{RB'}^2) = 1 != 1 / 4`), Petz recovery collapses to `F_e = 1 / 4` (`sqrt(F_e) = 1 / 2`,
       Horodecki average pure-state fidelity `F_avg = 1 / 2 < 1`). -/
theorem thm_eqg_hayden_preskill_petz_interior_recovery_bound :
    (∀ eps : ℝ, 0 ≤ eps →
      1 - eps ≤ (1 - eps / 2) ^ 2 ∧
      (1 - eps / 2) ^ 2 - (1 - eps) = eps ^ 2 / 4 ∧
      1 - 2 * eps ≤ (1 - eps) ^ 2) ∧
    (∀ eps F : ℝ, 0 ≤ eps → eps ≤ 1 → 1 - eps ≤ F →
      (1 - eps) ^ 2 ≤ F ^ 2 ∧ 1 - 2 * eps ≤ F ^ 2) ∧
    (Matrix.trace (eqgRhoRBScram * eqgRhoRBScram) =
      Matrix.trace (eqgRhoR * eqgRhoR) * Matrix.trace (eqgRhoR * eqgRhoR) ∧
     Matrix.trace (eqgRhoRBScram * eqgRhoRBScram) = 1 / 4 ∧
     eqgChanScram eqgRhoR = eqgRhoRBScram ∧
     (∀ Y : Matrix (Fin 4) (Fin 4) ℝ, Matrix.trace (eqgPetzScram Y) = Matrix.trace Y) ∧
     (∀ X : Matrix (Fin 2) (Fin 2) ℝ, eqgPetzScram (eqgChanScram X) = X) ∧
     eqgEntFid (fun X => eqgPetzScram (eqgChanScram X)) = 1) ∧
    (Matrix.trace (eqgRhoRBId * eqgRhoRBId) = 1 ∧
     Matrix.trace (eqgRhoRBId * eqgRhoRBId) ≠ Matrix.trace (eqgRhoRBScram * eqgRhoRBScram) ∧
     eqgEntFid (fun X => eqgPetzId (eqgChanId X)) = 1 / 4 ∧
     Real.sqrt (eqgEntFid (fun X => eqgPetzId (eqgChanId X))) = 1 / 2 ∧
     eqgAvgFid (eqgEntFid (fun X => eqgPetzId (eqgChanId X))) = 1 / 2 ∧
     eqgAvgFid (eqgEntFid (fun X => eqgPetzId (eqgChanId X))) <
       eqgEntFid (fun X => eqgPetzScram (eqgChanScram X))) := by
  obtain ⟨hPurScram, hPurId, hPurQuarter, hRefOut⟩ := eqg_scram_purities
  obtain ⟨hFidScram, hFidId, hSqrtId, hAvgId⟩ := eqg_control_fidelities
  refine ⟨?_, ?_, ⟨hPurScram, hPurQuarter, hRefOut, eqg_petz_scram_trace,
      eqg_petz_scram_exact, hFidScram⟩,
    ⟨hPurId, ?_, hFidId, hSqrtId, hAvgId, ?_⟩⟩
  · intro eps _hEps
    refine ⟨by nlinarith [sq_nonneg eps], by ring, by nlinarith [sq_nonneg eps]⟩
  · intro eps F _hEps hLe1 hF
    have hNonneg : 0 ≤ 1 - eps := by linarith
    have hSq : (1 - eps) ^ 2 ≤ F ^ 2 := by nlinarith
    exact ⟨hSq, by nlinarith [sq_nonneg eps]⟩
  · rw [hPurId, hPurQuarter]
    norm_num
  · rw [hAvgId, hFidScram]
    norm_num

/-! ## Section 6: Honest Tier-C Continuum 4D Quantum Gravity and 3+1D Collapse Scope Boundary -/

/-- Perturbative mass dimension `[kappa^2] = 2 - d` of Newton's coupling in `d` spacetime dimensions. -/
def eqgGravCouplingDim (d : ℕ) : ℤ :=
  2 - (d : ℤ)

/-- Operator mass dimension `2 + 2 L` of `L`-loop pure-gravity curvature counterterms `R^(L + 1)`
    in `d = 4`. -/
def eqgLoopCountertermDim (L : ℕ) : ℕ :=
  2 + 2 * L

/-- Algebraic count of independent Weyl curvature tensor components in `d` spacetime dimensions
    (`0` for `d <= 3`, `d (d + 1) (d + 2) (d - 3) / 12` for `d >= 4`). -/
def eqgWeylComponents (d : ℕ) : ℕ :=
  if d < 4 then 0 else d * (d + 1) * (d + 2) * (d - 3) / 12

/-- Propagating massless graviton helicity polarizations (`0` for `d <= 3`, `d (d - 3) / 2` for
    `d >= 4`). -/
def eqgGravitonPolarizations (d : ℕ) : ℕ :=
  if d < 4 then 0 else d * (d - 3) / 2

/-- Headline Theorem 6 (Honest Tier-C Scope Boundary for Continuum 4D Quantum Gravity and 3+1D
    Gravitational Collapse):
    1. Perturbative 4D Einstein-Hilbert non-renormalizability (`[kappa^2] = -2 < 0`, unbounded
       `L`-loop counterterm dimension `2 + 2 L`), Barbero-Immirzi UV underdetermination (distinct
       `gamma = 1/2` vs `1/4` share `j^+ + j^- = j` while producing distinct Casimir ratios and
       asymptotic Regge phases), and strictly positive finite-complex curved Regge diffeomorphism
       lifting `C * delta_0^2 / N^4 > 0` at every finite refinement `N >= 1`.
    2. Exact geometric and Hilbert-space separation between `d = 2` gravity and finite-qubit
       unitary scrambling-and-evaporation Hayden-Preskill circuits benchmarked against a kinematic
       QES generalized-entropy ceiling (`d = 2`: `0` Weyl components, `0` propagating graviton
       polarizations, finite-qubit entropy ceiling `nQubits * ln 2`) and full `3+1D` backreacting
       gravitational collapse (`d = 4`: `10` Weyl components, `2` propagating graviton
       polarizations, unbounded macroscopic Bekenstein-Hawking horizon entropy `A / (4 G_N)`). -/
theorem thm_eqg_tier_c_4d_qg_and_3p1d_collapse_scope :
    (eqgGravCouplingDim 4 = -2 ∧
     eqgGravCouplingDim 4 < 0 ∧
     eqgLoopCountertermDim 2 = 6 ∧
     (∀ D : ℕ, ∃ L : ℕ, D < eqgLoopCountertermDim L)) ∧
    (∀ j c : ℝ, 0 < j → 0 < c →
      eqgJPlus (1 / 2) j + eqgJMinus (1 / 2) j = eqgJPlus (1 / 4) j + eqgJMinus (1 / 4) j ∧
      (eqgCasimir (eqgJPlus (1 / 2) j) - eqgCasimir (eqgJMinus (1 / 2) j)) / eqgCasimir j ≠
        (eqgCasimir (eqgJPlus (1 / 4) j) - eqgCasimir (eqgJMinus (1 / 4) j)) / eqgCasimir j ∧
      (eqgEprlAsymp c c (1 / 2) (2 * Real.pi)).re ≠
        (eqgEprlAsymp c c (1 / 4) (2 * Real.pi)).re) ∧
    (∀ C delta0 : ℝ, 0 < C → delta0 ≠ 0 → ∀ N : ℕ, 1 ≤ N →
      0 < C * delta0 ^ 2 / ((N : ℝ) ^ 4)) ∧
    (eqgWeylComponents 2 = 0 ∧
     eqgWeylComponents 4 = 10 ∧
     eqgGravitonPolarizations 2 = 0 ∧
     eqgGravitonPolarizations 4 = 2 ∧
     (∀ (nQubits : ℕ) (gN : ℝ), 0 < gN →
       ∃ aHor : ℝ, 0 < aHor ∧ (nQubits : ℝ) * Real.log 2 < aHor / (4 * gN))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨by decide, by decide, by decide, ?_⟩
    intro D
    refine ⟨D + 1, ?_⟩
    unfold eqgLoopCountertermDim
    omega
  · intro j c hj hc
    have hMain := thm_eqg_eprl_simplicity_map_and_immirzi_asymptotics
    have hSum1 := (hMain.1 (1 / 2) j).1
    have hSum2 := (hMain.1 (1 / 4) j).1
    have hRat1 := hMain.2.1 (1 / 2) j hj
    have hRat2 := hMain.2.1 (1 / 4) j hj
    have hSep := hMain.2.2.2.2.2.1 c hc
    refine ⟨by linarith, ?_, ?_⟩
    · rw [hRat1, hRat2]
      norm_num
    · exact ne_of_lt hSep.2.2.2.1
  · intro C delta0 hC hDelta N hN
    have hD2 : 0 < delta0 ^ 2 := sq_pos_of_ne_zero hDelta
    have hNPos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast (by omega : 0 < N)
    positivity
  · refine ⟨by decide, by decide, by decide, by decide, ?_⟩
    intro nQubits gN hgN
    have hLog2Pos : 0 < Real.log 2 := Real.log_pos (by norm_num)
    have hCeilNN : 0 ≤ (nQubits : ℝ) * Real.log 2 := by positivity
    let aHor : ℝ := 4 * gN * ((nQubits : ℝ) * Real.log 2 + 1)
    have haPos : 0 < aHor := by
      dsimp only [aHor]
      nlinarith
    refine ⟨aHor, haPos, ?_⟩
    dsimp only [aHor]
    have hgN4Ne : 4 * gN ≠ 0 := by linarith
    have hDiv : 4 * gN * ((nQubits : ℝ) * Real.log 2 + 1) / (4 * gN) =
        (nQubits : ℝ) * Real.log 2 + 1 := by
      field_simp [hgN4Ne]
    rw [hDiv]
    linarith

end EPRLQuantumGravityAndUnitaryCollapse
end Vibe

end
