import Vibe.BellVacuumAtomic
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Basic.Complex.Basic
import Mathlib.Basic.Complex.BigOperators
import Mathlib.Data.Finset.Basic
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.ConjTranspose
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dynamical Non-Abelian Quantum-Link QCA and Flux-Tube Detuning Confinement

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module establishing six machine-checked
headline theorems governing dynamical non-Abelian `SU(2)` / `Q_8 < 2T` quantum-link algebra,
matter-to-gauge electric-flux backreaction, and an effective pre-existing 1D electric flux-tube
detuning channel whose transverse branching penalty `σ = (g^2 / 2) C_2` suppresses leakage past both
the Eberhard and Garg-Mermin Bell detection-efficiency thresholds (while explicitly retaining full
multi-hop dynamical gauge-QCA Bell propagation without pre-existing flux-tube geometry and
infinite-dimensional continuum Kogut-Susskind Yang-Mills in Tier C):

1. **`Vibe.DynamicalQuantumLinkQCA.thm_dql_su2_rishon_algebra_and_covariance`**:
   Explicit `4 x 4` complex matrix construction over `Matrix (Fin 4) (Fin 4) ℂ` of the
   Chandrasekharan-Wiese `SU(2)` spin-1/2 rishon quantum link (`L^a = (1/2) (σ^a ⊗ I_2)`,
   `R^a = (1/2) (I_2 ⊗ σ^a)`) and the unitary rishon-exchange intertwining operator `P_swap`
   (`dqlLinkSwap`, distinct from the 5-dimensional `j ∈ {0, 1/2}` parallel transporter `U_{αβ}`
   simulated in the companion Rust engine): proves exact `su(2)_L x su(2)_R` commutation relations,
   mutual commutativity `[L^a, R^b] = 0`, exact Hermiticity `L_aᴴ = L_a` and `R_aᴴ = R_a`, exact
   Casimir eigenvalue identities `L_1^2 + L_2^2 + L_3^2 = (3/4) • 1` and
   `R_1^2 + R_2^2 + R_3^2 = (3/4) • 1`, exact intertwining covariance `P_swap L^a P_swapᴴ = R^a`,
   and the exact total-flux singlet/triplet Casimir identity
   `(L_1 + R_1)^2 + (L_2 + R_2)^2 + (L_3 + R_3)^2 = 1 + P_swap`.
2. **`Vibe.DynamicalQuantumLinkQCA.thm_dql_nonabelian_q8_gauss_covariance`**:
   Explicit `8`-element non-Abelian quaternion gauge subgroup `Q_8 = {±1, ±i, ±j, ±k} < 2T`
   realized as faithful unitary `2 x 2` complex matrices `dqlQ8Mat : Fin 8 → Matrix (Fin 2) (Fin 2) ℂ`:
   proves non-commutativity (`i * j ≠ j * i`), exact unitarity, exact group-multiplication closure,
   exact non-Abelian triangular magnetic plaquette Wilson trace invariance for all local vertex
   transformations `g, h, k : Fin 8`, exact local `Q_8` Gauss-law invariance of the covariant
   matter-link hopping bilinear `ψ_uᴴ U_e ψ_v`, and failure of non-covariant bare hopping.
3. **`Vibe.DynamicalQuantumLinkQCA.thm_dql_matter_to_gauge_backreaction_and_parity_lift`**:
   Minimal 4-state Abelian `U(1)` matter-link backreaction kernel `dqlHopUnitary θ` over
   `{|u, E=0⟩, |v, E=1⟩, |u, E=1⟩, |v, E=0⟩}` (complemented by full non-Abelian `SU(2)` 20d, 125d,
   and 21d singlet QCA evolution in the Tier B Rust engine): proves exact unitarity for all `θ : ℝ`,
   exact commutation with the non-scalar Gauss-law operator `G = Q_u + E_link = diag(1, 1, 2, 0)`,
   strict nonzero electric-flux backreaction `P_flux(θ) = sin² θ > 0` whenever `sin θ ≠ 0`
   (with `P_flux(π/4) = 1/2 > 0`), sharp dynamical-vs-static Gauss separation proving that static
   background-field hopping `dqlStaticUnitary θ` both yields zero backreaction (`P_static(θ) = 0`)
   and strictly VIOLATES joint Gauss law (`G U_static(θ) ≠ U_static(θ) G` whenever `sin θ ≠ 0`),
   and shows that matter-only parity is not conserved separately when dynamical link charge changes.
4. **`Vibe.DynamicalQuantumLinkQCA.thm_dql_dynamical_flux_tube_confinement_bound`**:
   Exact `2 x 2` transverse-branching Hamiltonian `H(J, σ) = [[0, J], [J, σ]]` with electric-string
   detuning penalty `σ` and transverse hopping `J > 0`, paired with its exact `2 x 2` complex
   unitary time-evolution operator `dqlBranchUnitary J σ t = exp(-i t H(J, σ))`: proves Cayley-
   Hamilton `H^2 - σ H - J^2 I = 0`, eigen-splitting `(λ_+ - λ_-)^2 = σ^2 + 4 J^2`, exact
   1-parameter unitary group laws (`Uᴴ U = U Uᴴ = 1`, `U(0) = 1`, `U(t₁ + t₂) = U(t₁) U(t₂)`),
   exact Hamiltonian commutation `H U = U H`, exact transition probability
   `|U_{1,0}(t)|^2 = p_leak(J, σ) sin²(Ω t / 2) ≤ p_leak(J, σ)` attained at `t = π / Ω`,
   quadratic suppression `p_leak(J, σ) = 4 J^2 / (σ^2 + 4 J^2) ≤ 4 (J / σ)^2 < 1`, monotonicity
   in `σ`, `< 1 / 100` leakage for `σ ≥ 20 J`, and separation from unconfined `σ = 0` (`p_leak = 1`)
   and isotropic bare-`U` scatter (`3 / 4`).
5. **`Vibe.DynamicalQuantumLinkQCA.thm_dql_emergent_confinement_eberhard_garg_mermin`**:
   Effective pre-existing 1D electric flux-tube detuning channel with `L`-hop survival efficiency
   `η(J, σ, L) = (1 - 4 J^2 / (σ^2 + 4 J^2))^L = (σ^2 / (σ^2 + 4 J^2))^L` (derived from `L`
   worst-case steps of `dqlBranchUnitary` with off-tube penalty `σ = (g^2 / 2) C_2`, while full multi-hop
   dynamical gauge-QCA Bell propagation without pre-existing flux-tube geometry remains in Tier C),
   bridged directly to `Vibe.BellVacuumAtomic`: proves via Bernoulli's inequality that
   `σ^2 ≥ 12 L J^2` guarantees `η > 2 / 3` and strictly positive Eberhard Bell violation
   `∃ r > 0, S_Eb(r, η) > 2`, and `σ^2 ≥ 24 L J^2` guarantees `η > 5 / 6 > 2 (√2 - 1)` and
   strictly positive Garg-Mermin unconditioned CHSH violation `S_GM(η) > 2`, contrasted against
   unconfined `σ = 0` (`η = 0`, zero Bell violation) and weak-tension `σ = 2 J` (`S_GM < 2`,
   `S_Eb < 2`).
6. **`Vibe.DynamicalQuantumLinkQCA.thm_dql_tier_c_continuum_ks_boundary`**:
   Honest Tier-C scope theorem proving the exact finite-dimensional Peter-Weyl Casimir ceiling
   `C_2(twoJ) = ((twoJ + 1)^2 - 1) / 4 ≤ (d_link - 1) / 4` for any `SU(2)` irrep block fitting
   inside a `d_link`-dimensional quantum link, sharply separating `0`-link bare `U` (`d_link = 1`,
   `C_max = 0`), spin-1/2 `SU(2)` quantum links (`d_link = 4`, `C_2 = 3/4`) and finite `Q_8`
   regular links (`|Q_8| = 8 = 1 + 1 + 1 + 1 + 2^2`), and infinite-dimensional continuum
   Kogut-Susskind `L^2(SU(2))` Yang-Mills (`∀ M, ∃ twoJ, M < C_2(twoJ)`), while explicitly noting
   that full multi-hop dynamical `SU(2)`/`Q_8` gauge-QCA Bell propagation without pre-existing
   flux-tube geometry also remains an open Tier-C frontier.

Zero unproved placeholders, zero custom postulates, zero kernel-bypass tactics, zero classical-open
imports.
-/

set_option autoImplicit false

namespace Vibe
namespace DynamicalQuantumLinkQCA

open scoped Matrix

/-! ## Section 1: Exact Gaussian-Integer Matrix Helpers and `SU(2)` Spin-1/2 Rishon Link Algebra -/

private def dqlGAdd (x y : ℤ × ℤ) : ℤ × ℤ := (x.1 + y.1, x.2 + y.2)
private def dqlGSub (x y : ℤ × ℤ) : ℤ × ℤ := (x.1 - y.1, x.2 - y.2)
private def dqlGMul (x y : ℤ × ℤ) : ℤ × ℤ := (x.1 * y.1 - x.2 * y.2, x.1 * y.2 + x.2 * y.1)
private def dqlGConj (x : ℤ × ℤ) : ℤ × ℤ := (x.1, -x.2)
private def dqlGMulI (x : ℤ × ℤ) : ℤ × ℤ := (-x.2, x.1)
private def dqlGScale (k : ℤ) (x : ℤ × ℤ) : ℤ × ℤ := (k * x.1, k * x.2)

private noncomputable def dqlGC (z : ℤ × ℤ) : ℂ :=
  (z.1 : ℂ) + (z.2 : ℂ) * Complex.I

private theorem dqlGC_add (x y : ℤ × ℤ) : dqlGC (dqlGAdd x y) = dqlGC x + dqlGC y := by
  simp only [dqlGC, dqlGAdd, Int.cast_add]
  ring

private theorem dqlGC_sub (x y : ℤ × ℤ) : dqlGC (dqlGSub x y) = dqlGC x - dqlGC y := by
  simp only [dqlGC, dqlGSub, Int.cast_sub]
  ring

private theorem dqlGC_mul (x y : ℤ × ℤ) : dqlGC (dqlGMul x y) = dqlGC x * dqlGC y := by
  simp only [dqlGC, dqlGMul, Int.cast_sub, Int.cast_add, Int.cast_mul]
  linear_combination -(x.2 : ℂ) * (y.2 : ℂ) * Complex.I_sq

private theorem dqlGC_conj (x : ℤ × ℤ) : dqlGC (dqlGConj x) = star (dqlGC x) := by
  rw [Complex.star_def]
  apply Complex.ext <;> simp [dqlGC, dqlGConj]

private theorem dqlGC_mulI (x : ℤ × ℤ) : dqlGC (dqlGMulI x) = Complex.I * dqlGC x := by
  apply Complex.ext <;> simp [dqlGC, dqlGMulI]

private theorem dqlGC_scale (k : ℤ) (x : ℤ × ℤ) : dqlGC (dqlGScale k x) = (k : ℂ) * dqlGC x := by
  simp only [dqlGC, dqlGScale, Int.cast_mul]
  ring

private def dqlMat4GAdd (A B : Fin 4 → Fin 4 → ℤ × ℤ) (i j : Fin 4) : ℤ × ℤ :=
  dqlGAdd (A i j) (B i j)

private def dqlMat4GSub (A B : Fin 4 → Fin 4 → ℤ × ℤ) (i j : Fin 4) : ℤ × ℤ :=
  dqlGSub (A i j) (B i j)

private def dqlMat4GMul (A B : Fin 4 → Fin 4 → ℤ × ℤ) (i j : Fin 4) : ℤ × ℤ :=
  dqlGAdd
    (dqlGAdd (dqlGMul (A i 0) (B 0 j)) (dqlGMul (A i 1) (B 1 j)))
    (dqlGAdd (dqlGMul (A i 2) (B 2 j)) (dqlGMul (A i 3) (B 3 j)))

private def dqlMat4GAdj (A : Fin 4 → Fin 4 → ℤ × ℤ) (i j : Fin 4) : ℤ × ℤ :=
  dqlGConj (A j i)

private def dqlMat4GOne (i j : Fin 4) : ℤ × ℤ :=
  if i = j then (1, 0) else (0, 0)

private def dqlMat4GZero (_i _j : Fin 4) : ℤ × ℤ := (0, 0)

private def dqlMat4GComm (A B : Fin 4 → Fin 4 → ℤ × ℤ) : Fin 4 → Fin 4 → ℤ × ℤ :=
  dqlMat4GSub (dqlMat4GMul A B) (dqlMat4GMul B A)

private noncomputable def dqlMat4FromInt (A : Fin 4 → Fin 4 → ℤ × ℤ) (s : ℝ) :
    Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j => (s : ℂ) * dqlGC (A i j)

private theorem dqlMat4FromInt_add (A B : Fin 4 → Fin 4 → ℤ × ℤ) (s : ℝ) :
    dqlMat4FromInt A s + dqlMat4FromInt B s = dqlMat4FromInt (dqlMat4GAdd A B) s := by
  ext i j
  simp only [dqlMat4FromInt, dqlMat4GAdd, Matrix.add_apply, Matrix.of_apply, dqlGC_add]
  ring

private theorem dqlMat4FromInt_sub (A B : Fin 4 → Fin 4 → ℤ × ℤ) (s : ℝ) :
    dqlMat4FromInt A s - dqlMat4FromInt B s = dqlMat4FromInt (dqlMat4GSub A B) s := by
  ext i j
  simp only [dqlMat4FromInt, dqlMat4GSub, Matrix.sub_apply, Matrix.of_apply, dqlGC_sub]
  ring

private theorem dqlMat4FromInt_mul (A B : Fin 4 → Fin 4 → ℤ × ℤ) (s t : ℝ) :
    dqlMat4FromInt A s * dqlMat4FromInt B t = dqlMat4FromInt (dqlMat4GMul A B) (s * t) := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  simp only [dqlMat4FromInt, Matrix.of_apply, dqlMat4GMul, dqlGC_add, dqlGC_mul,
    Complex.ofReal_mul]
  ring

private theorem dqlMat4FromInt_conjTranspose (A : Fin 4 → Fin 4 → ℤ × ℤ) (s : ℝ) :
    (dqlMat4FromInt A s)ᴴ = dqlMat4FromInt (dqlMat4GAdj A) s := by
  ext i j
  simp only [Matrix.conjTranspose_apply, dqlMat4FromInt, Matrix.of_apply, dqlMat4GAdj]
  rw [Complex.star_def, map_mul, Complex.conj_ofReal, ← Complex.star_def, ← dqlGC_conj]

private theorem dqlMat4FromInt_one (s : ℝ) :
    dqlMat4FromInt dqlMat4GOne s = (s : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  ext i j
  simp only [dqlMat4FromInt, dqlMat4GOne, Matrix.of_apply, Matrix.smul_apply,
    Matrix.one_apply, smul_eq_mul]
  by_cases h : i = j <;> simp [h, dqlGC]

private theorem dqlMat4FromInt_zero (s : ℝ) :
    dqlMat4FromInt dqlMat4GZero s = (0 : Matrix (Fin 4) (Fin 4) ℂ) := by
  ext i j
  simp [dqlMat4FromInt, dqlMat4GZero, dqlGC]

private theorem dqlMat4FromInt_twoI (A : Fin 4 → Fin 4 → ℤ × ℤ) :
    dqlMat4FromInt (fun i j => dqlGScale 2 (dqlGMulI (A i j))) (1 / 4) =
      Complex.I • dqlMat4FromInt A (1 / 2) := by
  ext i j
  simp only [dqlMat4FromInt, Matrix.of_apply, Matrix.smul_apply, smul_eq_mul,
    dqlGC_scale, dqlGC_mulI]
  push_cast
  ring

/-- Scaled integer tables for `2 L^1, 2 L^2, 2 L^3, 2 R^1, 2 R^2, 2 R^3` on `ℂ^2_L ⊗ ℂ^2_R`. -/
private def dqlPauli4Int (k : Fin 6) (i j : Fin 4) : ℤ × ℤ :=
  match k.val, i.val, j.val with
  -- 2 L_1 = sigma_1 otimes I_2
  | 0, 0, 2 => (1, 0)
  | 0, 1, 3 => (1, 0)
  | 0, 2, 0 => (1, 0)
  | 0, 3, 1 => (1, 0)
  -- 2 L_2 = sigma_2 otimes I_2
  | 1, 0, 2 => (0, -1)
  | 1, 1, 3 => (0, -1)
  | 1, 2, 0 => (0, 1)
  | 1, 3, 1 => (0, 1)
  -- 2 L_3 = sigma_3 otimes I_2
  | 2, 0, 0 => (1, 0)
  | 2, 1, 1 => (1, 0)
  | 2, 2, 2 => (-1, 0)
  | 2, 3, 3 => (-1, 0)
  -- 2 R_1 = I_2 otimes sigma_1
  | 3, 0, 1 => (1, 0)
  | 3, 1, 0 => (1, 0)
  | 3, 2, 3 => (1, 0)
  | 3, 3, 2 => (1, 0)
  -- 2 R_2 = I_2 otimes sigma_2
  | 4, 0, 1 => (0, -1)
  | 4, 1, 0 => (0, 1)
  | 4, 2, 3 => (0, -1)
  | 4, 3, 2 => (0, 1)
  -- 2 R_3 = I_2 otimes sigma_3
  | 5, 0, 0 => (1, 0)
  | 5, 1, 1 => (-1, 0)
  | 5, 2, 2 => (1, 0)
  | 5, 3, 3 => (-1, 0)
  | _, _, _ => (0, 0)

/-- Integer table for the unitary rishon-exchange intertwining operator `P_swap |a, b⟩ = |b, a⟩`. -/
private def dqlSwap4Int (i j : Fin 4) : ℤ × ℤ :=
  match i.val, j.val with
  | 0, 0 => (1, 0)
  | 1, 2 => (1, 0)
  | 2, 1 => (1, 0)
  | 3, 3 => (1, 0)
  | _, _ => (0, 0)

/-- Left `SU(2)` electric-flux generators `L^1, L^2, L^3 = (1/2) (σ^a ⊗ I_2)` on `ℂ^4`. -/
noncomputable def dqlLeft (a : Fin 3) : Matrix (Fin 4) (Fin 4) ℂ :=
  dqlMat4FromInt (dqlPauli4Int ⟨a.val, by omega⟩) (1 / 2)

/-- Right `SU(2)` electric-flux generators `R^1, R^2, R^3 = (1/2) (I_2 ⊗ σ^a)` on `ℂ^4`. -/
noncomputable def dqlRight (a : Fin 3) : Matrix (Fin 4) (Fin 4) ℂ :=
  dqlMat4FromInt (dqlPauli4Int ⟨a.val + 3, by omega⟩) (1 / 2)

/-- Unitary rishon-exchange intertwining operator `P_swap` mapping `L^a` to `R^a` (distinct from
    the 5-dimensional `j ∈ {0, 1/2}` parallel transporter `U_{αβ}` in the companion Rust engine). -/
noncomputable def dqlLinkSwap : Matrix (Fin 4) (Fin 4) ℂ :=
  dqlMat4FromInt dqlSwap4Int 1

private theorem dql_L12_int :
    dqlMat4GComm (dqlPauli4Int 0) (dqlPauli4Int 1) =
      fun i j => dqlGScale 2 (dqlGMulI (dqlPauli4Int 2 i j)) := by
  funext i j; revert i j; decide

private theorem dql_L23_int :
    dqlMat4GComm (dqlPauli4Int 1) (dqlPauli4Int 2) =
      fun i j => dqlGScale 2 (dqlGMulI (dqlPauli4Int 0 i j)) := by
  funext i j; revert i j; decide

private theorem dql_L31_int :
    dqlMat4GComm (dqlPauli4Int 2) (dqlPauli4Int 0) =
      fun i j => dqlGScale 2 (dqlGMulI (dqlPauli4Int 1 i j)) := by
  funext i j; revert i j; decide

private theorem dql_R12_int :
    dqlMat4GComm (dqlPauli4Int 3) (dqlPauli4Int 4) =
      fun i j => dqlGScale 2 (dqlGMulI (dqlPauli4Int 5 i j)) := by
  funext i j; revert i j; decide

private theorem dql_R23_int :
    dqlMat4GComm (dqlPauli4Int 4) (dqlPauli4Int 5) =
      fun i j => dqlGScale 2 (dqlGMulI (dqlPauli4Int 3 i j)) := by
  funext i j; revert i j; decide

private theorem dql_R31_int :
    dqlMat4GComm (dqlPauli4Int 5) (dqlPauli4Int 3) =
      fun i j => dqlGScale 2 (dqlGMulI (dqlPauli4Int 4 i j)) := by
  funext i j; revert i j; decide

private theorem dql_LR_comm_int : ∀ a b : Fin 3,
    dqlMat4GComm (dqlPauli4Int ⟨a.val, by omega⟩) (dqlPauli4Int ⟨b.val + 3, by omega⟩) =
      dqlMat4GZero := by
  intro a b; funext i j; revert a b i j; decide

private theorem dql_pauli_herm_int : ∀ k : Fin 6,
    dqlMat4GAdj (dqlPauli4Int k) = dqlPauli4Int k := by
  intro k; funext i j; revert k i j; decide

private theorem dql_L_casimir_int :
    dqlMat4GAdd
      (dqlMat4GAdd (dqlMat4GMul (dqlPauli4Int 0) (dqlPauli4Int 0))
                   (dqlMat4GMul (dqlPauli4Int 1) (dqlPauli4Int 1)))
      (dqlMat4GMul (dqlPauli4Int 2) (dqlPauli4Int 2)) =
    fun i j => dqlGScale 3 (dqlMat4GOne i j) := by
  funext i j; revert i j; decide

private theorem dql_R_casimir_int :
    dqlMat4GAdd
      (dqlMat4GAdd (dqlMat4GMul (dqlPauli4Int 3) (dqlPauli4Int 3))
                   (dqlMat4GMul (dqlPauli4Int 4) (dqlPauli4Int 4)))
      (dqlMat4GMul (dqlPauli4Int 5) (dqlPauli4Int 5)) =
    fun i j => dqlGScale 3 (dqlMat4GOne i j) := by
  funext i j; revert i j; decide

private theorem dql_swap_herm_int : dqlMat4GAdj dqlSwap4Int = dqlSwap4Int := by
  funext i j; revert i j; decide

private theorem dql_swap_sq_int : dqlMat4GMul dqlSwap4Int dqlSwap4Int = dqlMat4GOne := by
  funext i j; revert i j; decide

private theorem dql_swap_intertwine_int : ∀ a : Fin 3,
    dqlMat4GMul dqlSwap4Int (dqlPauli4Int ⟨a.val, by omega⟩) =
      dqlMat4GMul (dqlPauli4Int ⟨a.val + 3, by omega⟩) dqlSwap4Int := by
  intro a; funext i j; revert a i j; decide

private theorem dql_total_casimir_int :
    dqlMat4GAdd
      (dqlMat4GAdd
        (dqlMat4GMul (dqlMat4GAdd (dqlPauli4Int 0) (dqlPauli4Int 3))
                     (dqlMat4GAdd (dqlPauli4Int 0) (dqlPauli4Int 3)))
        (dqlMat4GMul (dqlMat4GAdd (dqlPauli4Int 1) (dqlPauli4Int 4))
                     (dqlMat4GAdd (dqlPauli4Int 1) (dqlPauli4Int 4))))
      (dqlMat4GMul (dqlMat4GAdd (dqlPauli4Int 2) (dqlPauli4Int 5))
                   (dqlMat4GAdd (dqlPauli4Int 2) (dqlPauli4Int 5))) =
    fun i j => dqlGScale 4 (dqlMat4GAdd dqlMat4GOne dqlSwap4Int i j) := by
  funext i j; revert i j; decide

/-- Headline Theorem 1 (`SU(2)_L x SU(2)_R` Spin-1/2 Rishon Quantum-Link Algebra & Covariance):
    Over `Matrix (Fin 4) (Fin 4) ℂ`, the explicit Chandrasekharan-Wiese left and right electric
    generators `dqlLeft a` (`L^a = (1/2)(σ^a ⊗ I_2)`), `dqlRight a` (`R^a = (1/2)(I_2 ⊗ σ^a)`),
    and rishon-exchange intertwining operator `P_swap` (`dqlLinkSwap`) satisfy:
    1. Exact `su(2)_L` and `su(2)_R` commutation relations `[L^a, L^b] = i ε_{abc} L^c` and
       `[R^a, R^b] = i ε_{abc} R^c`.
    2. Exact left-right mutual commutativity `[L^a, R^b] = 0` for all `a, b : Fin 3`.
    3. Exact Hermiticity `(L^a)ᴴ = L^a` and `(R^a)ᴴ = R^a` for all `a : Fin 3`.
    4. Exact spin-1/2 Casimir identities `L_1^2 + L_2^2 + L_3^2 = (3/4) • 1` and
       `R_1^2 + R_2^2 + R_3^2 = (3/4) • 1`.
    5. Exact unitarity and Hermiticity of `P_swap`, left-right intertwining covariance
       `P_swap L^a P_swapᴴ = R^a`, and the exact singlet/triplet total-flux Casimir identity
       `(L_1 + R_1)^2 + (L_2 + R_2)^2 + (L_3 + R_3)^2 = 1 + P_swap`. -/
theorem thm_dql_su2_rishon_algebra_and_covariance :
    ((dqlLeft 0 * dqlLeft 1 - dqlLeft 1 * dqlLeft 0 = Complex.I • dqlLeft 2) ∧
     (dqlLeft 1 * dqlLeft 2 - dqlLeft 2 * dqlLeft 1 = Complex.I • dqlLeft 0) ∧
     (dqlLeft 2 * dqlLeft 0 - dqlLeft 0 * dqlLeft 2 = Complex.I • dqlLeft 1) ∧
     (dqlRight 0 * dqlRight 1 - dqlRight 1 * dqlRight 0 = Complex.I • dqlRight 2) ∧
     (dqlRight 1 * dqlRight 2 - dqlRight 2 * dqlRight 1 = Complex.I • dqlRight 0) ∧
     (dqlRight 2 * dqlRight 0 - dqlRight 0 * dqlRight 2 = Complex.I • dqlRight 1)) ∧
    (∀ a b : Fin 3, dqlLeft a * dqlRight b - dqlRight b * dqlLeft a = 0) ∧
    (∀ a : Fin 3, (dqlLeft a)ᴴ = dqlLeft a ∧ (dqlRight a)ᴴ = dqlRight a) ∧
    ((dqlLeft 0 ^ 2 + dqlLeft 1 ^ 2 + dqlLeft 2 ^ 2 = (3 / 4 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
     (dqlRight 0 ^ 2 + dqlRight 1 ^ 2 + dqlRight 2 ^ 2 = (3 / 4 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ))) ∧
    ((dqlLinkSwapᴴ = dqlLinkSwap ∧ dqlLinkSwapᴴ * dqlLinkSwap = 1) ∧
     (∀ a : Fin 3, dqlLinkSwap * dqlLeft a * dqlLinkSwapᴴ = dqlRight a) ∧
     ((dqlLeft 0 + dqlRight 0) ^ 2 + (dqlLeft 1 + dqlRight 1) ^ 2 + (dqlLeft 2 + dqlRight 2) ^ 2 =
       1 + dqlLinkSwap)) := by
  have hQuarter : (1 / 2 : ℝ) * (1 / 2 : ℝ) = 1 / 4 := by norm_num
  have hL12 : dqlLeft 0 * dqlLeft 1 - dqlLeft 1 * dqlLeft 0 = Complex.I • dqlLeft 2 := by
    unfold dqlLeft
    rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_sub, hQuarter]
    change dqlMat4FromInt (dqlMat4GComm (dqlPauli4Int 0) (dqlPauli4Int 1)) (1 / 4) =
      Complex.I • dqlMat4FromInt (dqlPauli4Int 2) (1 / 2)
    rw [dql_L12_int, dqlMat4FromInt_twoI]
  have hL23 : dqlLeft 1 * dqlLeft 2 - dqlLeft 2 * dqlLeft 1 = Complex.I • dqlLeft 0 := by
    unfold dqlLeft
    rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_sub, hQuarter]
    change dqlMat4FromInt (dqlMat4GComm (dqlPauli4Int 1) (dqlPauli4Int 2)) (1 / 4) =
      Complex.I • dqlMat4FromInt (dqlPauli4Int 0) (1 / 2)
    rw [dql_L23_int, dqlMat4FromInt_twoI]
  have hL31 : dqlLeft 2 * dqlLeft 0 - dqlLeft 0 * dqlLeft 2 = Complex.I • dqlLeft 1 := by
    unfold dqlLeft
    rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_sub, hQuarter]
    change dqlMat4FromInt (dqlMat4GComm (dqlPauli4Int 2) (dqlPauli4Int 0)) (1 / 4) =
      Complex.I • dqlMat4FromInt (dqlPauli4Int 1) (1 / 2)
    rw [dql_L31_int, dqlMat4FromInt_twoI]
  have hR12 : dqlRight 0 * dqlRight 1 - dqlRight 1 * dqlRight 0 = Complex.I • dqlRight 2 := by
    unfold dqlRight
    rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_sub, hQuarter]
    change dqlMat4FromInt (dqlMat4GComm (dqlPauli4Int 3) (dqlPauli4Int 4)) (1 / 4) =
      Complex.I • dqlMat4FromInt (dqlPauli4Int 5) (1 / 2)
    rw [dql_R12_int, dqlMat4FromInt_twoI]
  have hR23 : dqlRight 1 * dqlRight 2 - dqlRight 2 * dqlRight 1 = Complex.I • dqlRight 0 := by
    unfold dqlRight
    rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_sub, hQuarter]
    change dqlMat4FromInt (dqlMat4GComm (dqlPauli4Int 4) (dqlPauli4Int 5)) (1 / 4) =
      Complex.I • dqlMat4FromInt (dqlPauli4Int 3) (1 / 2)
    rw [dql_R23_int, dqlMat4FromInt_twoI]
  have hR31 : dqlRight 2 * dqlRight 0 - dqlRight 0 * dqlRight 2 = Complex.I • dqlRight 1 := by
    unfold dqlRight
    rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_sub, hQuarter]
    change dqlMat4FromInt (dqlMat4GComm (dqlPauli4Int 5) (dqlPauli4Int 3)) (1 / 4) =
      Complex.I • dqlMat4FromInt (dqlPauli4Int 4) (1 / 2)
    rw [dql_R31_int, dqlMat4FromInt_twoI]
  have hLR : ∀ a b : Fin 3, dqlLeft a * dqlRight b - dqlRight b * dqlLeft a = 0 := by
    intro a b
    unfold dqlLeft dqlRight
    rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_sub]
    change dqlMat4FromInt
      (dqlMat4GComm (dqlPauli4Int ⟨a.val, by omega⟩) (dqlPauli4Int ⟨b.val + 3, by omega⟩))
      ((1 / 2) * (1 / 2)) = 0
    rw [dql_LR_comm_int a b, dqlMat4FromInt_zero]
  have hHerm : ∀ a : Fin 3, (dqlLeft a)ᴴ = dqlLeft a ∧ (dqlRight a)ᴴ = dqlRight a := by
    intro a
    constructor
    · unfold dqlLeft
      rw [dqlMat4FromInt_conjTranspose, dql_pauli_herm_int]
    · unfold dqlRight
      rw [dqlMat4FromInt_conjTranspose, dql_pauli_herm_int]
  have hScale3 : dqlMat4FromInt (fun i j => dqlGScale 3 (dqlMat4GOne i j)) (1 / 4) =
      (3 / 4 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    ext i j
    simp only [dqlMat4FromInt, dqlMat4GOne, Matrix.of_apply, Matrix.smul_apply,
      Matrix.one_apply, smul_eq_mul, dqlGC_scale]
    by_cases h : i = j
    · simp [h, dqlGC]
      ring
    · simp [h, dqlGC]
  have hCasL : dqlLeft 0 ^ 2 + dqlLeft 1 ^ 2 + dqlLeft 2 ^ 2 =
      (3 / 4 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    simp only [pow_two]
    unfold dqlLeft
    rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_mul, hQuarter,
      dqlMat4FromInt_add, dqlMat4FromInt_add]
    change dqlMat4FromInt
      (dqlMat4GAdd
        (dqlMat4GAdd (dqlMat4GMul (dqlPauli4Int 0) (dqlPauli4Int 0))
                     (dqlMat4GMul (dqlPauli4Int 1) (dqlPauli4Int 1)))
        (dqlMat4GMul (dqlPauli4Int 2) (dqlPauli4Int 2))) (1 / 4) =
      (3 / 4 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ)
    rw [dql_L_casimir_int, hScale3]
  have hCasR : dqlRight 0 ^ 2 + dqlRight 1 ^ 2 + dqlRight 2 ^ 2 =
      (3 / 4 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    simp only [pow_two]
    unfold dqlRight
    rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_mul, hQuarter,
      dqlMat4FromInt_add, dqlMat4FromInt_add]
    change dqlMat4FromInt
      (dqlMat4GAdd
        (dqlMat4GAdd (dqlMat4GMul (dqlPauli4Int 3) (dqlPauli4Int 3))
                     (dqlMat4GMul (dqlPauli4Int 4) (dqlPauli4Int 4)))
        (dqlMat4GMul (dqlPauli4Int 5) (dqlPauli4Int 5))) (1 / 4) =
      (3 / 4 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ)
    rw [dql_R_casimir_int, hScale3]
  have hSwapHerm : dqlLinkSwapᴴ = dqlLinkSwap := by
    unfold dqlLinkSwap
    rw [dqlMat4FromInt_conjTranspose, dql_swap_herm_int]
  have hSwapSq : dqlLinkSwap * dqlLinkSwap = 1 := by
    unfold dqlLinkSwap
    rw [dqlMat4FromInt_mul, dql_swap_sq_int, one_mul, dqlMat4FromInt_one]
    simp
  have hSwapUnit : dqlLinkSwapᴴ * dqlLinkSwap = 1 := by
    rw [hSwapHerm, hSwapSq]
  have hIntertwine : ∀ a : Fin 3, dqlLinkSwap * dqlLeft a * dqlLinkSwapᴴ = dqlRight a := by
    intro a
    have hComm : dqlLinkSwap * dqlLeft a = dqlRight a * dqlLinkSwap := by
      unfold dqlLinkSwap dqlLeft dqlRight
      rw [dqlMat4FromInt_mul, dqlMat4FromInt_mul, one_mul, mul_one, dql_swap_intertwine_int a]
    rw [hComm, Matrix.mul_assoc, hSwapHerm, hSwapSq, Matrix.mul_one]
  have hTotCas :
      (dqlLeft 0 + dqlRight 0) ^ 2 + (dqlLeft 1 + dqlRight 1) ^ 2 + (dqlLeft 2 + dqlRight 2) ^ 2 =
        1 + dqlLinkSwap := by
    simp only [pow_two]
    unfold dqlLeft dqlRight
    rw [dqlMat4FromInt_add, dqlMat4FromInt_add, dqlMat4FromInt_add,
      dqlMat4FromInt_mul, dqlMat4FromInt_mul, dqlMat4FromInt_mul, hQuarter,
      dqlMat4FromInt_add, dqlMat4FromInt_add]
    change dqlMat4FromInt
      (dqlMat4GAdd
        (dqlMat4GAdd
          (dqlMat4GMul (dqlMat4GAdd (dqlPauli4Int 0) (dqlPauli4Int 3))
                       (dqlMat4GAdd (dqlPauli4Int 0) (dqlPauli4Int 3)))
          (dqlMat4GMul (dqlMat4GAdd (dqlPauli4Int 1) (dqlPauli4Int 4))
                       (dqlMat4GAdd (dqlPauli4Int 1) (dqlPauli4Int 4))))
        (dqlMat4GMul (dqlMat4GAdd (dqlPauli4Int 2) (dqlPauli4Int 5))
                     (dqlMat4GAdd (dqlPauli4Int 2) (dqlPauli4Int 5)))) (1 / 4) =
      1 + dqlLinkSwap
    rw [dql_total_casimir_int]
    ext i j
    simp only [dqlMat4FromInt, dqlLinkSwap, dqlMat4GAdd, dqlMat4GOne, Matrix.of_apply,
      Matrix.add_apply, Matrix.one_apply, dqlGC_scale, dqlGC_add]
    by_cases h : i = j <;> simp [h, dqlGC]
  exact ⟨⟨hL12, hL23, hL31, hR12, hR23, hR31⟩, hLR, hHerm, ⟨hCasL, hCasR⟩,
    ⟨⟨hSwapHerm, hSwapUnit⟩, hIntertwine, hTotCas⟩⟩

/-! ## Section 2: Non-Abelian Quaternion Gauge Subgroup `Q_8 < 2T` and Local Gauss Covariance -/

/-- Exact `Q_8 = {+1, -1, +i, -i, +j, -j, +k, -k}` multiplication table on `Fin 8`. -/
def dqlQ8Mul (g h : Fin 8) : Fin 8 :=
  let sg := g.val % 2
  let sh := h.val % 2
  let ag := g.val / 2
  let ah := h.val / 2
  let pair : ℕ × ℕ :=
    match ag, ah with
    | 0, b => (0, b)
    | a, 0 => (0, a)
    | 1, 1 => (1, 0)
    | 2, 2 => (1, 0)
    | 3, 3 => (1, 0)
    | 1, 2 => (0, 3)
    | 2, 3 => (0, 1)
    | 3, 1 => (0, 2)
    | 2, 1 => (1, 3)
    | 3, 2 => (1, 1)
    | _, _ => (1, 2)
  let s := (sg + sh + pair.1) % 2
  ⟨(2 * pair.2 + s) % 8, Nat.mod_lt _ (by decide)⟩

/-- Exact inverse map on `Q_8` (`±1` self-inverse, `(±i)⁻¹ = ∓i`, `(±j)⁻¹ = ∓j`, `(±k)⁻¹ = ∓k`). -/
def dqlQ8Inv (g : Fin 8) : Fin 8 :=
  match g.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨1, by decide⟩
  | 2 => ⟨3, by decide⟩
  | 3 => ⟨2, by decide⟩
  | 4 => ⟨5, by decide⟩
  | 5 => ⟨4, by decide⟩
  | 6 => ⟨7, by decide⟩
  | _ => ⟨6, by decide⟩

/-- Gaussian-integer `2 x 2` tables for the faithful `SU(2)` representation of `Q_8 < 2T`. -/
private def dqlQ8Int (g : Fin 8) (i j : Fin 2) : ℤ × ℤ :=
  match g.val, i.val, j.val with
  | 0, 0, 0 => (1, 0)
  | 0, 1, 1 => (1, 0)
  | 1, 0, 0 => (-1, 0)
  | 1, 1, 1 => (-1, 0)
  | 2, 0, 0 => (0, 1)
  | 2, 1, 1 => (0, -1)
  | 3, 0, 0 => (0, -1)
  | 3, 1, 1 => (0, 1)
  | 4, 0, 1 => (1, 0)
  | 4, 1, 0 => (-1, 0)
  | 5, 0, 1 => (-1, 0)
  | 5, 1, 0 => (1, 0)
  | 6, 0, 1 => (0, 1)
  | 6, 1, 0 => (0, 1)
  | 7, 0, 1 => (0, -1)
  | 7, 1, 0 => (0, -1)
  | _, _, _ => (0, 0)

/-- Faithful unitary `2 x 2` complex matrix representation of `Q_8 < 2T < SU(2)`. -/
noncomputable def dqlQ8Mat (g : Fin 8) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => dqlGC (dqlQ8Int g i j)

private theorem dqlQ8Int_mul : ∀ (g h : Fin 8) (i j : Fin 2),
    dqlGAdd (dqlGMul (dqlQ8Int g i 0) (dqlQ8Int h 0 j))
            (dqlGMul (dqlQ8Int g i 1) (dqlQ8Int h 1 j)) =
      dqlQ8Int (dqlQ8Mul g h) i j := by
  decide

private theorem dqlQ8Int_adj : ∀ (g : Fin 8) (i j : Fin 2),
    dqlGConj (dqlQ8Int g j i) = dqlQ8Int (dqlQ8Inv g) i j := by
  decide

private theorem dqlQ8Int_inv_left : ∀ g : Fin 8, dqlQ8Mul (dqlQ8Inv g) g = 0 := by
  decide

private theorem dqlQ8Int_inv_right : ∀ g : Fin 8, dqlQ8Mul g (dqlQ8Inv g) = 0 := by
  decide

private theorem dqlQ8Mat_zero : dqlQ8Mat 0 = (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [dqlQ8Mat, dqlQ8Int, dqlGC]

private theorem dqlQ8Mat_mul (g h : Fin 8) :
    dqlQ8Mat (dqlQ8Mul g h) = dqlQ8Mat g * dqlQ8Mat h := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_two]
  simp only [dqlQ8Mat, Matrix.of_apply, ← dqlGC_mul, ← dqlGC_add, dqlQ8Int_mul]

private theorem dqlQ8Mat_conjTranspose (g : Fin 8) :
    (dqlQ8Mat g)ᴴ = dqlQ8Mat (dqlQ8Inv g) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, dqlQ8Mat, Matrix.of_apply]
  rw [← dqlGC_conj, dqlQ8Int_adj]

private theorem dqlQ8Mat_unit_left (g : Fin 8) : (dqlQ8Mat g)ᴴ * dqlQ8Mat g = 1 := by
  rw [dqlQ8Mat_conjTranspose, ← dqlQ8Mat_mul, dqlQ8Int_inv_left, dqlQ8Mat_zero]

private theorem dqlQ8Mat_unit_right (g : Fin 8) : dqlQ8Mat g * (dqlQ8Mat g)ᴴ = 1 := by
  rw [dqlQ8Mat_conjTranspose, ← dqlQ8Mat_mul, dqlQ8Int_inv_right, dqlQ8Mat_zero]

/-- Reference matter doublet `|↑⟩ = (1, 0)^T` as a `2 x 1` complex column vector. -/
noncomputable def dqlSpinUpCol : Matrix (Fin 2) (Fin 1) ℂ :=
  Matrix.of fun i _ => if i.val = 0 then 1 else 0

/-- Headline Theorem 2 (Non-Abelian `Q_8 < 2T` Plaquette Trace and Covariant Gauss Invariance):
    1. Exact non-Abelian commutator separation: `dqlQ8Mat 2 * dqlQ8Mat 4 ≠ dqlQ8Mat 4 * dqlQ8Mat 2`
       (`i * j = +k ≠ -k = j * i`).
    2. Exact group homomorphism and unitarity for all `g, h : Fin 8`:
       `dqlQ8Mat (dqlQ8Mul g h) = dqlQ8Mat g * dqlQ8Mat h`,
       `(dqlQ8Mat g)ᴴ * dqlQ8Mat g = 1`, and `dqlQ8Mat g * (dqlQ8Mat g)ᴴ = 1`.
    3. Exact non-Abelian triangular magnetic plaquette Wilson trace invariance for ALL vertex gauge
       transforms `g, h, k : Fin 8` and ALL `2 x 2` complex link matrices `U1, U2, U3`:
       `Tr((g U1 hᴴ)(h U2 kᴴ)(k U3 gᴴ)) = Tr(U1 U2 U3)`.
    4. Exact local `Q_8` Gauss-law invariance of the covariant matter-link hopping bilinear
       `(g_u ψ_u)ᴴ (g_u U_e g_vᴴ) (g_v ψ_v) = ψ_uᴴ U_e ψ_v` for ALL `g_u, g_v, U_e, ψ_u, ψ_v`.
    5. Negative control: bare non-covariant hopping without link parallel transport (`U_e = 1` held
       fixed while vertex `u` transforms by `g_u = 2 = +i`) breaks invariance. -/
theorem thm_dql_nonabelian_q8_gauss_covariance :
    (dqlQ8Mat 2 * dqlQ8Mat 4 ≠ dqlQ8Mat 4 * dqlQ8Mat 2) ∧
    (∀ g h : Fin 8, dqlQ8Mat (dqlQ8Mul g h) = dqlQ8Mat g * dqlQ8Mat h) ∧
    (∀ g : Fin 8, (dqlQ8Mat g)ᴴ * dqlQ8Mat g = 1 ∧ dqlQ8Mat g * (dqlQ8Mat g)ᴴ = 1) ∧
    (∀ (g h k : Fin 8) (U1 U2 U3 : Matrix (Fin 2) (Fin 2) ℂ),
      Matrix.trace
        ((dqlQ8Mat g * U1 * (dqlQ8Mat h)ᴴ) *
         (dqlQ8Mat h * U2 * (dqlQ8Mat k)ᴴ) *
         (dqlQ8Mat k * U3 * (dqlQ8Mat g)ᴴ)) =
      Matrix.trace (U1 * U2 * U3)) ∧
    (∀ (gu gv : Fin 8) (Ue : Matrix (Fin 2) (Fin 2) ℂ) (psiU psiV : Matrix (Fin 2) (Fin 1) ℂ),
      (dqlQ8Mat gu * psiU)ᴴ * (dqlQ8Mat gu * Ue * (dqlQ8Mat gv)ᴴ) * (dqlQ8Mat gv * psiV) =
        psiUᴴ * Ue * psiV) ∧
    ((dqlQ8Mat 2 * dqlSpinUpCol)ᴴ * (1 : Matrix (Fin 2) (Fin 2) ℂ) * (dqlQ8Mat 0 * dqlSpinUpCol) ≠
      dqlSpinUpColᴴ * (1 : Matrix (Fin 2) (Fin 2) ℂ) * dqlSpinUpCol) := by
  have hNonAb : dqlQ8Mat 2 * dqlQ8Mat 4 ≠ dqlQ8Mat 4 * dqlQ8Mat 2 := by
    intro hEq
    rw [← dqlQ8Mat_mul, ← dqlQ8Mat_mul] at hEq
    have hEntry := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => (M 0 1).im) hEq
    have hMul24 : dqlQ8Mul 2 4 = 6 := by decide
    have hMul42 : dqlQ8Mul 4 2 = 7 := by decide
    rw [hMul24, hMul42] at hEntry
    simp [dqlQ8Mat, dqlQ8Int, dqlGC] at hEntry
    norm_num at hEntry
  have hPlaq : ∀ (g h k : Fin 8) (U1 U2 U3 : Matrix (Fin 2) (Fin 2) ℂ),
      Matrix.trace
        ((dqlQ8Mat g * U1 * (dqlQ8Mat h)ᴴ) *
         (dqlQ8Mat h * U2 * (dqlQ8Mat k)ᴴ) *
         (dqlQ8Mat k * U3 * (dqlQ8Mat g)ᴴ)) =
      Matrix.trace (U1 * U2 * U3) := by
    intro g h k U1 U2 U3
    have hProd :
        (dqlQ8Mat g * U1 * (dqlQ8Mat h)ᴴ) *
        (dqlQ8Mat h * U2 * (dqlQ8Mat k)ᴴ) *
        (dqlQ8Mat k * U3 * (dqlQ8Mat g)ᴴ) =
        dqlQ8Mat g * (U1 * U2 * U3) * (dqlQ8Mat g)ᴴ := by
      calc (dqlQ8Mat g * U1 * (dqlQ8Mat h)ᴴ) *
           (dqlQ8Mat h * U2 * (dqlQ8Mat k)ᴴ) *
           (dqlQ8Mat k * U3 * (dqlQ8Mat g)ᴴ)
          = dqlQ8Mat g * U1 * ((dqlQ8Mat h)ᴴ * dqlQ8Mat h) * U2 *
            ((dqlQ8Mat k)ᴴ * dqlQ8Mat k) * U3 * (dqlQ8Mat g)ᴴ := by
              simp only [Matrix.mul_assoc]
        _ = dqlQ8Mat g * U1 * 1 * U2 * 1 * U3 * (dqlQ8Mat g)ᴴ := by
              rw [dqlQ8Mat_unit_left h, dqlQ8Mat_unit_left k]
        _ = dqlQ8Mat g * (U1 * U2 * U3) * (dqlQ8Mat g)ᴴ := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    rw [hProd, Matrix.trace_mul_comm]
    calc Matrix.trace ((dqlQ8Mat g)ᴴ * (dqlQ8Mat g * (U1 * U2 * U3)))
        = Matrix.trace (((dqlQ8Mat g)ᴴ * dqlQ8Mat g) * (U1 * U2 * U3)) := by
            simp only [Matrix.mul_assoc]
      _ = Matrix.trace (1 * (U1 * U2 * U3)) := by rw [dqlQ8Mat_unit_left g]
      _ = Matrix.trace (U1 * U2 * U3) := by rw [Matrix.one_mul]
  have hCov : ∀ (gu gv : Fin 8) (Ue : Matrix (Fin 2) (Fin 2) ℂ)
      (psiU psiV : Matrix (Fin 2) (Fin 1) ℂ),
      (dqlQ8Mat gu * psiU)ᴴ * (dqlQ8Mat gu * Ue * (dqlQ8Mat gv)ᴴ) * (dqlQ8Mat gv * psiV) =
        psiUᴴ * Ue * psiV := by
    intro gu gv Ue psiU psiV
    rw [Matrix.conjTranspose_mul]
    calc psiUᴴ * (dqlQ8Mat gu)ᴴ * (dqlQ8Mat gu * Ue * (dqlQ8Mat gv)ᴴ) * (dqlQ8Mat gv * psiV)
        = psiUᴴ * ((dqlQ8Mat gu)ᴴ * dqlQ8Mat gu) * Ue * ((dqlQ8Mat gv)ᴴ * dqlQ8Mat gv) * psiV := by
            simp only [Matrix.mul_assoc]
      _ = psiUᴴ * (1 : Matrix (Fin 2) (Fin 2) ℂ) * Ue * (1 : Matrix (Fin 2) (Fin 2) ℂ) * psiV := by
            rw [dqlQ8Mat_unit_left gu, dqlQ8Mat_unit_left gv]
      _ = psiUᴴ * Ue * psiV := by simp only [Matrix.mul_one]
  have hBad :
      (dqlQ8Mat 2 * dqlSpinUpCol)ᴴ * (1 : Matrix (Fin 2) (Fin 2) ℂ) * (dqlQ8Mat 0 * dqlSpinUpCol) ≠
        dqlSpinUpColᴴ * (1 : Matrix (Fin 2) (Fin 2) ℂ) * dqlSpinUpCol := by
    intro hEq
    have h00 := congrArg (fun M : Matrix (Fin 1) (Fin 1) ℂ => (M 0 0).re) hEq
    rw [Matrix.mul_one, Matrix.mul_one, dqlQ8Mat_zero, Matrix.one_mul, Matrix.conjTranspose_mul,
      dqlQ8Mat_conjTranspose] at h00
    have hInv2 : dqlQ8Inv 2 = 3 := by decide
    rw [hInv2] at h00
    simp only [Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply,
      dqlSpinUpCol, dqlQ8Mat, dqlQ8Int, dqlGC, Matrix.of_apply, Complex.star_def] at h00
    simp at h00
  exact ⟨hNonAb, dqlQ8Mat_mul, fun g => ⟨dqlQ8Mat_unit_left g, dqlQ8Mat_unit_right g⟩,
    hPlaq, hCov, hBad⟩

/-! ## Section 3: Minimal Abelian `U(1)` Matter-to-Gauge Backreaction Kernel and Gauss Separation -/

/-- Full 4-state Abelian `U(1)` matter+link Gauss-law operator `G = Q_u + E_link = diag(1, 1, 2, 0)`
    on `{|u, E=0⟩, |v, E=1⟩, |u, E=1⟩, |v, E=0⟩}`. Full non-Abelian `SU(2)` 20d, 125d, and 21d
    singlet QCA dynamics are verified in the companion Rust engine. -/
noncomputable def dqlGaussOp : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => 1
    | 2, 2 => 2
    | _, _ => 0

/-- Electric-flux excitation projector `P_{E=1} = diag(0, 1, 1, 0)`. -/
noncomputable def dqlElecProj : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 1, 1 => 1
    | 2, 2 => 1
    | _, _ => 0

/-- Matter-only line-parity operator `(-1)^{N_u} = diag(-1, 1, -1, 1)`. -/
noncomputable def dqlMatterParity : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => -1
    | 1, 1 => 1
    | 2, 2 => -1
    | 3, 3 => 1
    | _, _ => 0

/-- Exact unitary Abelian `U(1)` dynamical matter-link hopping split-step `U_hop(θ)` acting on the
    `G = 1` Gauss-invariant sector `{|u, E=0⟩, |v, E=1⟩}`. -/
noncomputable def dqlHopUnitary (θ : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (Real.cos θ : ℂ)
    | 0, 1 => -Complex.I * (Real.sin θ : ℂ)
    | 1, 0 => -Complex.I * (Real.sin θ : ℂ)
    | 1, 1 => (Real.cos θ : ℂ)
    | 2, 2 => 1
    | 3, 3 => 1
    | _, _ => 0

/-- Static background-field negative-control hopping `U_static(θ)` acting only on matter within
    fixed `E = 0` (`{|u, E=0⟩, |v, E=0⟩}`), producing zero electric-flux backreaction and violating
    the joint matter+link Gauss law `G = Q_u + E_link`. -/
noncomputable def dqlStaticUnitary (θ : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (Real.cos θ : ℂ)
    | 0, 3 => -Complex.I * (Real.sin θ : ℂ)
    | 3, 0 => -Complex.I * (Real.sin θ : ℂ)
    | 3, 3 => (Real.cos θ : ℂ)
    | 1, 1 => 1
    | 2, 2 => 1
    | _, _ => 0

/-- Excited electric-flux probability `P(E = 1 | U |u, E=0⟩)` for any `4 x 4` unitary `U`. -/
noncomputable def dqlFluxProb (U : Matrix (Fin 4) (Fin 4) ℂ) : ℝ :=
  Complex.normSq (U 1 0) + Complex.normSq (U 2 0)

private theorem dql_hop_unitary_unit : ∀ θ : ℝ,
    (dqlHopUnitary θ)ᴴ * dqlHopUnitary θ = 1 ∧ dqlHopUnitary θ * (dqlHopUnitary θ)ᴴ = 1 := by
  intro θ
  have hsc := Real.cos_sq_add_sin_sq θ
  constructor
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> apply Complex.ext <;>
      simp [dqlHopUnitary, Matrix.conjTranspose_apply,
        -Complex.ofReal_cos, -Complex.ofReal_sin]
    all_goals nlinarith [hsc]
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> apply Complex.ext <;>
      simp [dqlHopUnitary, Matrix.conjTranspose_apply,
        -Complex.ofReal_cos, -Complex.ofReal_sin]
    all_goals nlinarith [hsc]

private theorem dql_static_unitary_props : ∀ θ : ℝ,
    dqlStaticUnitary θ * dqlElecProj = dqlElecProj * dqlStaticUnitary θ ∧
    dqlFluxProb (dqlStaticUnitary θ) = 0 := by
  intro θ
  constructor
  · ext i j
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [dqlStaticUnitary, dqlElecProj]
  · simp [dqlFluxProb, dqlStaticUnitary]

/-- Headline Theorem 3 (Minimal Abelian `U(1)` Matter-to-Gauge Backreaction & Gauss Separation):
    1. Exact unitarity `(dqlHopUnitary θ)ᴴ * dqlHopUnitary θ = 1` and
       `dqlHopUnitary θ * (dqlHopUnitary θ)ᴴ = 1` for all `θ : ℝ`.
    2. Exact non-trivial joint Gauss-law conservation
       `dqlGaussOp * dqlHopUnitary θ = dqlHopUnitary θ * dqlGaussOp`
       (with non-scalar `dqlGaussOp 2 2 ≠ dqlGaussOp 0 0`).
    3. Strict nonzero matter-to-gauge electric-flux backreaction from `|u, E=0⟩`:
       `dqlFluxProb (dqlHopUnitary θ) = Real.sin θ ^ 2`, strictly `> 0` whenever `Real.sin θ ≠ 0`,
       and exact `dqlFluxProb (dqlHopUnitary (Real.pi / 4)) = 1 / 2 > 0`, contrasted sharply against
       static background-field hopping `dqlStaticUnitary θ` which BOTH yields zero backreaction
       (`[dqlStaticUnitary θ, dqlElecProj] = 0`, `dqlFluxProb (dqlStaticUnitary θ) = 0`) AND
       strictly violates the joint matter+link Gauss law
       (`dqlGaussOp * dqlStaticUnitary θ ≠ dqlStaticUnitary θ * dqlGaussOp` whenever `sin θ ≠ 0`).
    4. Matter-only parity is not conserved separately once dynamical link charge changes: whenever
       `Real.sin θ ≠ 0`, `dqlHopUnitary θ * dqlMatterParity ≠ dqlMatterParity * dqlHopUnitary θ`
       while joint Gauss charge `G = Q_u + E_link` remains strictly conserved, transferring matter
       from `u` to `v` with link-assisted probability `Real.sin θ ^ 2 > 0`. -/
theorem thm_dql_matter_to_gauge_backreaction_and_parity_lift :
    (∀ θ : ℝ, (dqlHopUnitary θ)ᴴ * dqlHopUnitary θ = 1 ∧ dqlHopUnitary θ * (dqlHopUnitary θ)ᴴ = 1) ∧
    (dqlGaussOp 2 2 ≠ dqlGaussOp 0 0 ∧
      ∀ θ : ℝ, dqlGaussOp * dqlHopUnitary θ = dqlHopUnitary θ * dqlGaussOp) ∧
    ((∀ θ : ℝ, dqlFluxProb (dqlHopUnitary θ) = Real.sin θ ^ 2) ∧
     (∀ θ : ℝ, Real.sin θ ≠ 0 → 0 < dqlFluxProb (dqlHopUnitary θ)) ∧
     (dqlFluxProb (dqlHopUnitary (Real.pi / 4)) = 1 / 2 ∧
       0 < dqlFluxProb (dqlHopUnitary (Real.pi / 4))) ∧
     (∀ θ : ℝ, dqlStaticUnitary θ * dqlElecProj = dqlElecProj * dqlStaticUnitary θ ∧
       dqlFluxProb (dqlStaticUnitary θ) = 0) ∧
     (∀ θ : ℝ, Real.sin θ ≠ 0 →
       dqlGaussOp * dqlStaticUnitary θ ≠ dqlStaticUnitary θ * dqlGaussOp)) ∧
    (∀ θ : ℝ, Real.sin θ ≠ 0 →
      dqlHopUnitary θ * dqlMatterParity ≠ dqlMatterParity * dqlHopUnitary θ ∧
      Complex.normSq (dqlHopUnitary θ 1 0) = Real.sin θ ^ 2 ∧
      0 < Complex.normSq (dqlHopUnitary θ 1 0)) := by
  have hUnit := dql_hop_unitary_unit
  have hGaussNonScalar : dqlGaussOp 2 2 ≠ dqlGaussOp 0 0 := by
    simp [dqlGaussOp]
  have hGaussComm : ∀ θ : ℝ, dqlGaussOp * dqlHopUnitary θ = dqlHopUnitary θ * dqlGaussOp := by
    intro θ
    ext i j
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [dqlGaussOp, dqlHopUnitary]
  have hEntry10All : ∀ θ : ℝ, Complex.normSq (dqlHopUnitary θ 1 0) = Real.sin θ ^ 2 := by
    intro θ
    have h10 : dqlHopUnitary θ 1 0 = -Complex.I * (Real.sin θ : ℂ) := by
      simp [dqlHopUnitary, -Complex.ofReal_sin]
    rw [h10, Complex.normSq_apply]
    simp [-Complex.ofReal_sin]
    ring
  have hFluxEq : ∀ θ : ℝ, dqlFluxProb (dqlHopUnitary θ) = Real.sin θ ^ 2 := by
    intro θ
    have h20 : dqlHopUnitary θ 2 0 = 0 := by
      simp [dqlHopUnitary]
    rw [dqlFluxProb, hEntry10All θ, h20, Complex.normSq_zero, add_zero]
  have hSinPi4Sq : Real.sin (Real.pi / 4) ^ 2 = 1 / 2 := by
    have hCos2 := Real.cos_two_mul' (Real.pi / 4)
    have hArg : 2 * (Real.pi / 4) = Real.pi / 2 := by ring
    rw [hArg, Real.cos_pi_div_two] at hCos2
    have hsc := Real.cos_sq_add_sin_sq (Real.pi / 4)
    linarith
  have hStatic := dql_static_unitary_props
  have hStaticBreaksGauss : ∀ θ : ℝ, Real.sin θ ≠ 0 →
      dqlGaussOp * dqlStaticUnitary θ ≠ dqlStaticUnitary θ * dqlGaussOp := by
    intro θ hSin hEq
    have h03 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 0 3).im) hEq
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four] at h03
    simp [dqlGaussOp, dqlStaticUnitary, -Complex.ofReal_sin] at h03
    exact hSin (by linarith)
  have hParityLift : ∀ θ : ℝ, Real.sin θ ≠ 0 →
      dqlHopUnitary θ * dqlMatterParity ≠ dqlMatterParity * dqlHopUnitary θ ∧
      Complex.normSq (dqlHopUnitary θ 1 0) = Real.sin θ ^ 2 ∧
      0 < Complex.normSq (dqlHopUnitary θ 1 0) := by
    intro θ hSin
    have hEntry10 : Complex.normSq (dqlHopUnitary θ 1 0) = Real.sin θ ^ 2 := hEntry10All θ
    have hBreak : dqlHopUnitary θ * dqlMatterParity ≠ dqlMatterParity * dqlHopUnitary θ := by
      intro hEq
      have h01 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 0 1).im) hEq
      rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four] at h01
      simp [dqlHopUnitary, dqlMatterParity, -Complex.ofReal_sin] at h01
      exact hSin (by linarith)
    exact ⟨hBreak, hEntry10, by rw [hEntry10]; positivity⟩
  refine ⟨hUnit, ⟨hGaussNonScalar, hGaussComm⟩, ?_, hParityLift⟩
  refine ⟨hFluxEq, ?_, ?_, hStatic, hStaticBreaksGauss⟩
  · intro θ hSin
    rw [hFluxEq θ]
    positivity
  · rw [hFluxEq (Real.pi / 4), hSinPi4Sq]
    exact ⟨rfl, by norm_num⟩

/-! ## Section 4: Exact Unitary Time Evolution and Off-Resonant Transverse-Branching Confinement -/

/-- Exact `2 x 2` transverse-branching Hamiltonian `H(J, σ) = [[0, J], [J, σ]]` coupling the
    flux-tube mode to an off-tube branch penalized by electric-string detuning `σ`. -/
def dqlBranchH (J σ : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 0
    | 0, 1 => J
    | 1, 0 => J
    | _, _ => σ

/-- Complex embedding of `dqlBranchH J σ` into `Matrix (Fin 2) (Fin 2) ℂ`. -/
noncomputable def dqlBranchHC (J σ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => (dqlBranchH J σ i j : ℂ)

/-- Exact Rabi oscillation frequency `Ω(J, σ) = √(σ^2 + 4 J^2)` of `dqlBranchH J σ`. -/
noncomputable def dqlBranchOmega (J σ : ℝ) : ℝ :=
  Real.sqrt (σ ^ 2 + 4 * J ^ 2)

/-- Unit-modulus complex phase `exp(i φ) = cos φ + i sin φ`. -/
noncomputable def dqlPhaseC (φ : ℝ) : ℂ :=
  (Real.cos φ : ℂ) + (Real.sin φ : ℂ) * Complex.I

/-- Generic `SU(2)` Rodrigues matrix `M(c, s, a, b) = [[c + i a s, -i b s], [-i b s, c - i a s]]`. -/
private noncomputable def dqlRodriguesSU2 (c s a b : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (c : ℂ) + ((a * s : ℝ) : ℂ) * Complex.I
    | 0, 1 => -((b * s : ℝ) : ℂ) * Complex.I
    | 1, 0 => -((b * s : ℝ) : ℂ) * Complex.I
    | _, _ => (c : ℂ) - ((a * s : ℝ) : ℂ) * Complex.I

/-- Exact `2 x 2` unitary time-evolution operator
    `U(J, σ, t) = exp(-i t H(J, σ)) = exp(-i t σ / 2) [cos(Ω t / 2) I - i (sin(Ω t / 2) / Ω) (2 H - σ I)]`
    for `H(J, σ) = [[0, J], [J, σ]]` and `Ω = dqlBranchOmega J σ`. -/
noncomputable def dqlBranchUnitary (J σ t : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  dqlPhaseC (-t * σ / 2) •
    dqlRodriguesSU2 (Real.cos (dqlBranchOmega J σ * t / 2))
      (Real.sin (dqlBranchOmega J σ * t / 2))
      (σ / dqlBranchOmega J σ) (2 * J / dqlBranchOmega J σ)

/-- Exact maximum Rabi transverse-branching leakage probability
    `p_leak(J, σ) = 4 J^2 / (σ^2 + 4 J^2)` for `H(J, σ) = [[0, J], [J, σ]]`. -/
noncomputable def dqlRabiLeakMax (J σ : ℝ) : ℝ :=
  4 * J ^ 2 / (σ ^ 2 + 4 * J ^ 2)

private theorem dqlPhaseC_zero : dqlPhaseC 0 = 1 := by
  apply Complex.ext <;> simp [dqlPhaseC]

private theorem dqlPhaseC_normSq (φ : ℝ) : Complex.normSq (dqlPhaseC φ) = 1 := by
  rw [dqlPhaseC, Complex.normSq_apply]
  simp [-Complex.ofReal_cos, -Complex.ofReal_sin]
  nlinarith [Real.cos_sq_add_sin_sq φ]

private theorem dqlPhaseC_conj_mul (φ : ℝ) : star (dqlPhaseC φ) * dqlPhaseC φ = 1 := by
  rw [Complex.star_def, ← Complex.normSq_eq_conj_mul_self, dqlPhaseC_normSq, Complex.ofReal_one]

private theorem dqlPhaseC_mul_conj (φ : ℝ) : dqlPhaseC φ * star (dqlPhaseC φ) = 1 := by
  rw [mul_comm, dqlPhaseC_conj_mul]

private theorem dqlPhaseC_add (φ₁ φ₂ : ℝ) :
    dqlPhaseC (φ₁ + φ₂) = dqlPhaseC φ₁ * dqlPhaseC φ₂ := by
  apply Complex.ext
  · simp [dqlPhaseC, -Complex.ofReal_cos, -Complex.ofReal_sin]
    linear_combination Real.cos_add φ₁ φ₂
  · simp [dqlPhaseC, -Complex.ofReal_cos, -Complex.ofReal_sin]
    linear_combination Real.sin_add φ₁ φ₂

private theorem dql_normSq_neg_mul_I (r : ℝ) :
    Complex.normSq (-(r : ℂ) * Complex.I) = r ^ 2 := by
  rw [Complex.normSq_apply]
  simp
  ring

private theorem dqlRodriguesSU2_entry_10 (c s a b : ℝ) :
    dqlRodriguesSU2 c s a b 1 0 = -((b * s : ℝ) : ℂ) * Complex.I := by
  simp [dqlRodriguesSU2]

private theorem dqlRodriguesSU2_conjTranspose (c s a b : ℝ) :
    (dqlRodriguesSU2 c s a b)ᴴ = dqlRodriguesSU2 c (-s) a b := by
  ext i j
  fin_cases i <;> fin_cases j <;> apply Complex.ext <;>
    simp [dqlRodriguesSU2, Matrix.conjTranspose_apply]

private theorem dqlRodriguesSU2_mul (c1 s1 c2 s2 a b : ℝ) (hab : a ^ 2 + b ^ 2 = 1) :
    dqlRodriguesSU2 c1 s1 a b * dqlRodriguesSU2 c2 s2 a b =
      dqlRodriguesSU2 (c1 * c2 - s1 * s2) (s1 * c2 + c1 * s2) a b := by
  have habC : (a : ℂ) ^ 2 + (b : ℂ) ^ 2 = 1 := by exact_mod_cast hab
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_two]
  fin_cases i <;> fin_cases j
  · simp [dqlRodriguesSU2]
    linear_combination (s1 : ℂ) * (s2 : ℂ) * ((a : ℂ) ^ 2 + (b : ℂ) ^ 2) * Complex.I_sq -
      (s1 : ℂ) * (s2 : ℂ) * habC
  · simp [dqlRodriguesSU2]
    ring
  · simp [dqlRodriguesSU2]
    ring
  · simp [dqlRodriguesSU2]
    linear_combination (s1 : ℂ) * (s2 : ℂ) * ((a : ℂ) ^ 2 + (b : ℂ) ^ 2) * Complex.I_sq -
      (s1 : ℂ) * (s2 : ℂ) * habC

private theorem dqlRodriguesSU2_unitary (c s a b : ℝ)
    (hcs : c ^ 2 + s ^ 2 = 1) (hab : a ^ 2 + b ^ 2 = 1) :
    (dqlRodriguesSU2 c s a b)ᴴ * dqlRodriguesSU2 c s a b = 1 ∧
    dqlRodriguesSU2 c s a b * (dqlRodriguesSU2 c s a b)ᴴ = 1 := by
  have hId : dqlRodriguesSU2 1 0 a b = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [dqlRodriguesSU2]
  constructor
  · rw [dqlRodriguesSU2_conjTranspose, dqlRodriguesSU2_mul _ _ _ _ _ _ hab]
    have h1 : c * c - -s * s = 1 := by linear_combination hcs
    have h2 : -s * c + c * s = 0 := by ring
    rw [h1, h2, hId]
  · rw [dqlRodriguesSU2_conjTranspose, dqlRodriguesSU2_mul _ _ _ _ _ _ hab]
    have h1 : c * c - s * -s = 1 := by linear_combination hcs
    have h2 : s * c + c * -s = 0 := by ring
    rw [h1, h2, hId]

private theorem dqlRodriguesSU2_comm_H (J σ c s a b : ℝ) (hrel : 2 * J * a = σ * b) :
    dqlBranchHC J σ * dqlRodriguesSU2 c s a b = dqlRodriguesSU2 c s a b * dqlBranchHC J σ := by
  have hrelC : (2 : ℂ) * (J : ℂ) * (a : ℂ) = (σ : ℂ) * (b : ℂ) := by exact_mod_cast hrel
  ext i j
  rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_two]
  fin_cases i <;> fin_cases j
  · simp [dqlBranchHC, dqlBranchH, dqlRodriguesSU2]
    ring
  · simp [dqlBranchHC, dqlBranchH, dqlRodriguesSU2]
    linear_combination -(s : ℂ) * Complex.I * hrelC
  · simp [dqlBranchHC, dqlBranchH, dqlRodriguesSU2]
    linear_combination (s : ℂ) * Complex.I * hrelC
  · simp [dqlBranchHC, dqlBranchH, dqlRodriguesSU2]
    ring

/-- Headline Theorem 4 (Exact Unitary Time-Evolution & Off-Resonant Transverse Confinement Bound):
    1. Exact matrix Cayley-Hamilton identity `H^2 - σ H - J^2 I = 0`, trace `Tr(H) = σ`, and
       exact eigen-splitting `(λ_+ - λ_-)^2 = σ^2 + 4 J^2` for `λ_± = (σ ± Ω) / 2`.
    2. Exact `2 x 2` complex unitary time evolution `U(t) = dqlBranchUnitary J σ t` generated by
       `dqlBranchHC J σ`: for all `J > 0, σ ≥ 0` and all `t, t₁, t₂ : ℝ`, proves
       `U(t)ᴴ * U(t) = 1`, `U(t) * U(t)ᴴ = 1`, `U(0) = 1`, `U(t₁ + t₂) = U(t₁) * U(t₂)`,
       `H_ℂ * U(t) = U(t) * H_ℂ`, exact transition probability
       `Complex.normSq (U(t) 1 0) = dqlRabiLeakMax J σ * Real.sin (Ω * t / 2) ^ 2 ≤ dqlRabiLeakMax J σ`,
       and exact peak attainment `Complex.normSq (U(π / Ω) 1 0) = dqlRabiLeakMax J σ`.
    3. Strict confinement and quadratic suppression: for all `J > 0, σ > 0`,
       `0 < p_leak(J, σ) < 1` and `p_leak(J, σ) ≤ 4 (J / σ)^2`.
    4. Strict monotonicity in string tension: `0 ≤ σ₁ < σ₂ → p_leak(J, σ₂) < p_leak(J, σ₁)`.
    5. Quantitative 1% confinement guarantee: `σ ≥ 20 J → p_leak(J, σ) < 1 / 100`.
    6. Separation from unconfined `σ = 0` (`p_leak(J, 0) = 1`) and isotropic bare-`U` scatter
       (`3 / 4`): `p_leak(J, 2 J) = 1 / 2` and `σ ≥ 2 J → p_leak(J, σ) ≤ 1 / 2 < 3 / 4`. -/
theorem thm_dql_dynamical_flux_tube_confinement_bound :
    (∀ J σ : ℝ,
      dqlBranchH J σ * dqlBranchH J σ - σ • dqlBranchH J σ -
        (J ^ 2) • (1 : Matrix (Fin 2) (Fin 2) ℝ) = 0 ∧
      Matrix.trace (dqlBranchH J σ) = σ ∧
      let Ω := dqlBranchOmega J σ
      let lamP := (σ + Ω) / 2
      let lamM := (σ - Ω) / 2
      lamP + lamM = σ ∧ lamP * lamM = -(J ^ 2) ∧ (lamP - lamM) ^ 2 = σ ^ 2 + 4 * J ^ 2) ∧
    (∀ J σ : ℝ, 0 < J → 0 ≤ σ →
      dqlBranchUnitary J σ 0 = 1 ∧
      (∀ t₁ t₂ : ℝ, dqlBranchUnitary J σ (t₁ + t₂) =
        dqlBranchUnitary J σ t₁ * dqlBranchUnitary J σ t₂) ∧
      (∀ t : ℝ,
        (dqlBranchUnitary J σ t)ᴴ * dqlBranchUnitary J σ t = 1 ∧
        dqlBranchUnitary J σ t * (dqlBranchUnitary J σ t)ᴴ = 1 ∧
        dqlBranchHC J σ * dqlBranchUnitary J σ t = dqlBranchUnitary J σ t * dqlBranchHC J σ ∧
        Complex.normSq (dqlBranchUnitary J σ t 1 0) =
          dqlRabiLeakMax J σ * Real.sin (dqlBranchOmega J σ * t / 2) ^ 2 ∧
        Complex.normSq (dqlBranchUnitary J σ t 1 0) ≤ dqlRabiLeakMax J σ) ∧
      Complex.normSq (dqlBranchUnitary J σ (Real.pi / dqlBranchOmega J σ) 1 0) =
        dqlRabiLeakMax J σ) ∧
    (∀ J σ : ℝ, 0 < J → 0 < σ →
      0 < dqlRabiLeakMax J σ ∧
      dqlRabiLeakMax J σ < 1 ∧
      dqlRabiLeakMax J σ ≤ 4 * (J / σ) ^ 2) ∧
    (∀ J σ₁ σ₂ : ℝ, 0 < J → 0 ≤ σ₁ → σ₁ < σ₂ →
      dqlRabiLeakMax J σ₂ < dqlRabiLeakMax J σ₁) ∧
    (∀ J σ : ℝ, 0 < J → 20 * J ≤ σ → dqlRabiLeakMax J σ < 1 / 100) ∧
    (∀ J : ℝ, 0 < J →
      dqlRabiLeakMax J 0 = 1 ∧
      dqlRabiLeakMax J (2 * J) = 1 / 2 ∧
      (∀ σ : ℝ, 2 * J ≤ σ → dqlRabiLeakMax J σ ≤ 1 / 2 ∧ dqlRabiLeakMax J σ < 3 / 4)) := by
  have hSpec : ∀ J σ : ℝ,
      dqlBranchH J σ * dqlBranchH J σ - σ • dqlBranchH J σ -
        (J ^ 2) • (1 : Matrix (Fin 2) (Fin 2) ℝ) = 0 ∧
      Matrix.trace (dqlBranchH J σ) = σ ∧
      let Ω := dqlBranchOmega J σ
      let lamP := (σ + Ω) / 2
      let lamM := (σ - Ω) / 2
      lamP + lamM = σ ∧ lamP * lamM = -(J ^ 2) ∧ (lamP - lamM) ^ 2 = σ ^ 2 + 4 * J ^ 2 := by
    intro J σ
    have hCH : dqlBranchH J σ * dqlBranchH J σ - σ • dqlBranchH J σ -
        (J ^ 2) • (1 : Matrix (Fin 2) (Fin 2) ℝ) = 0 := by
      ext i j
      rw [Matrix.sub_apply, Matrix.sub_apply, Matrix.mul_apply, Fin.sum_univ_two,
        Matrix.smul_apply, Matrix.smul_apply, smul_eq_mul, smul_eq_mul]
      fin_cases i <;> fin_cases j <;> simp [dqlBranchH] <;> ring
    have hTr : Matrix.trace (dqlBranchH J σ) = σ := by
      simp [Matrix.trace, Matrix.diag, Fin.sum_univ_two, dqlBranchH]
    have hNonneg : 0 ≤ σ ^ 2 + 4 * J ^ 2 := by positivity
    have hSq : dqlBranchOmega J σ ^ 2 = σ ^ 2 + 4 * J ^ 2 := Real.sq_sqrt hNonneg
    refine ⟨hCH, hTr, by ring, ?_, ?_⟩
    · linear_combination -(1 / 4 : ℝ) * hSq
    · linear_combination hSq
  have hEvol : ∀ J σ : ℝ, 0 < J → 0 ≤ σ →
      dqlBranchUnitary J σ 0 = 1 ∧
      (∀ t₁ t₂ : ℝ, dqlBranchUnitary J σ (t₁ + t₂) =
        dqlBranchUnitary J σ t₁ * dqlBranchUnitary J σ t₂) ∧
      (∀ t : ℝ,
        (dqlBranchUnitary J σ t)ᴴ * dqlBranchUnitary J σ t = 1 ∧
        dqlBranchUnitary J σ t * (dqlBranchUnitary J σ t)ᴴ = 1 ∧
        dqlBranchHC J σ * dqlBranchUnitary J σ t = dqlBranchUnitary J σ t * dqlBranchHC J σ ∧
        Complex.normSq (dqlBranchUnitary J σ t 1 0) =
          dqlRabiLeakMax J σ * Real.sin (dqlBranchOmega J σ * t / 2) ^ 2 ∧
        Complex.normSq (dqlBranchUnitary J σ t 1 0) ≤ dqlRabiLeakMax J σ) ∧
      Complex.normSq (dqlBranchUnitary J σ (Real.pi / dqlBranchOmega J σ) 1 0) =
        dqlRabiLeakMax J σ := by
    intro J σ hJ _hσ
    have hDenPos : 0 < σ ^ 2 + 4 * J ^ 2 := by positivity
    have hOmPos : 0 < dqlBranchOmega J σ := Real.sqrt_pos.mpr hDenPos
    have hOmSq : dqlBranchOmega J σ ^ 2 = σ ^ 2 + 4 * J ^ 2 := Real.sq_sqrt (le_of_lt hDenPos)
    have hab : (σ / dqlBranchOmega J σ) ^ 2 + (2 * J / dqlBranchOmega J σ) ^ 2 = 1 := by
      rw [div_pow, div_pow, ← add_div, div_eq_iff (ne_of_gt (sq_pos_of_pos hOmPos))]
      linear_combination -hOmSq
    have hrel : 2 * J * (σ / dqlBranchOmega J σ) = σ * (2 * J / dqlBranchOmega J σ) := by ring
    have hAtZero : dqlBranchUnitary J σ 0 = 1 := by
      simp [dqlBranchUnitary, dqlPhaseC_zero]
      ext i j
      fin_cases i <;> fin_cases j <;> simp [dqlRodriguesSU2]
    have hGroup : ∀ t₁ t₂ : ℝ,
        dqlBranchUnitary J σ (t₁ + t₂) = dqlBranchUnitary J σ t₁ * dqlBranchUnitary J σ t₂ := by
      intro t₁ t₂
      unfold dqlBranchUnitary
      have hPhi : -(t₁ + t₂) * σ / 2 = -t₁ * σ / 2 + -t₂ * σ / 2 := by ring
      have hArg : dqlBranchOmega J σ * (t₁ + t₂) / 2 =
          dqlBranchOmega J σ * t₁ / 2 + dqlBranchOmega J σ * t₂ / 2 := by ring
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul,
        dqlRodriguesSU2_mul _ _ _ _ _ _ hab,
        ← dqlPhaseC_add, ← Real.cos_add, ← Real.sin_add, ← hPhi, ← hArg]
    have hProb : ∀ t : ℝ,
        Complex.normSq (dqlBranchUnitary J σ t 1 0) =
          dqlRabiLeakMax J σ * Real.sin (dqlBranchOmega J σ * t / 2) ^ 2 := by
      intro t
      rw [dqlBranchUnitary, Matrix.smul_apply, smul_eq_mul, dqlRodriguesSU2_entry_10,
        Complex.normSq_mul, dqlPhaseC_normSq, one_mul, dql_normSq_neg_mul_I]
      unfold dqlRabiLeakMax
      rw [← hOmSq, mul_pow, div_pow]
      ring
    have hAllT : ∀ t : ℝ,
        (dqlBranchUnitary J σ t)ᴴ * dqlBranchUnitary J σ t = 1 ∧
        dqlBranchUnitary J σ t * (dqlBranchUnitary J σ t)ᴴ = 1 ∧
        dqlBranchHC J σ * dqlBranchUnitary J σ t = dqlBranchUnitary J σ t * dqlBranchHC J σ ∧
        Complex.normSq (dqlBranchUnitary J σ t 1 0) =
          dqlRabiLeakMax J σ * Real.sin (dqlBranchOmega J σ * t / 2) ^ 2 ∧
        Complex.normSq (dqlBranchUnitary J σ t 1 0) ≤ dqlRabiLeakMax J σ := by
      intro t
      have hRodUnit := dqlRodriguesSU2_unitary (Real.cos (dqlBranchOmega J σ * t / 2))
        (Real.sin (dqlBranchOmega J σ * t / 2)) (σ / dqlBranchOmega J σ) (2 * J / dqlBranchOmega J σ)
        (Real.cos_sq_add_sin_sq _) hab
      have hRodComm := dqlRodriguesSU2_comm_H J σ (Real.cos (dqlBranchOmega J σ * t / 2))
        (Real.sin (dqlBranchOmega J σ * t / 2)) (σ / dqlBranchOmega J σ) (2 * J / dqlBranchOmega J σ)
        hrel
      have hUnitL : (dqlBranchUnitary J σ t)ᴴ * dqlBranchUnitary J σ t = 1 := by
        unfold dqlBranchUnitary
        rw [Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
          dqlPhaseC_conj_mul, one_smul, hRodUnit.1]
      have hUnitR : dqlBranchUnitary J σ t * (dqlBranchUnitary J σ t)ᴴ = 1 := by
        unfold dqlBranchUnitary
        rw [Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
          dqlPhaseC_mul_conj, one_smul, hRodUnit.2]
      have hCommH : dqlBranchHC J σ * dqlBranchUnitary J σ t =
          dqlBranchUnitary J σ t * dqlBranchHC J σ := by
        unfold dqlBranchUnitary
        rw [Matrix.mul_smul, Matrix.smul_mul, hRodComm]
      have hLe : Complex.normSq (dqlBranchUnitary J σ t 1 0) ≤ dqlRabiLeakMax J σ := by
        rw [hProb t]
        have hMaxNonneg : 0 ≤ dqlRabiLeakMax J σ := by
          unfold dqlRabiLeakMax
          exact div_nonneg (by positivity) (by positivity)
        have hSinSqLe : Real.sin (dqlBranchOmega J σ * t / 2) ^ 2 ≤ 1 := by
          have hsc := Real.cos_sq_add_sin_sq (dqlBranchOmega J σ * t / 2)
          nlinarith [sq_nonneg (Real.cos (dqlBranchOmega J σ * t / 2))]
        nlinarith
      exact ⟨hUnitL, hUnitR, hCommH, hProb t, hLe⟩
    have hAtPi : Complex.normSq (dqlBranchUnitary J σ (Real.pi / dqlBranchOmega J σ) 1 0) =
        dqlRabiLeakMax J σ := by
      rw [hProb (Real.pi / dqlBranchOmega J σ)]
      have hPiArg : dqlBranchOmega J σ * (Real.pi / dqlBranchOmega J σ) / 2 = Real.pi / 2 := by
        rw [mul_div_cancel₀ Real.pi (ne_of_gt hOmPos)]
      rw [hPiArg, Real.sin_pi_div_two]
      ring
    exact ⟨hAtZero, hGroup, hAllT, hAtPi⟩
  have hBounds : ∀ J σ : ℝ, 0 < J → 0 < σ →
      0 < dqlRabiLeakMax J σ ∧
      dqlRabiLeakMax J σ < 1 ∧
      dqlRabiLeakMax J σ ≤ 4 * (J / σ) ^ 2 := by
    intro J σ hJ hσ
    have hDenPos : 0 < σ ^ 2 + 4 * J ^ 2 := by positivity
    have hSigSqPos : 0 < σ ^ 2 := by positivity
    have hPos : 0 < dqlRabiLeakMax J σ := by
      unfold dqlRabiLeakMax
      positivity
    have hLt1 : dqlRabiLeakMax J σ < 1 := by
      unfold dqlRabiLeakMax
      rw [div_lt_iff₀ hDenPos]
      nlinarith
    have hQuad : dqlRabiLeakMax J σ ≤ 4 * (J / σ) ^ 2 := by
      unfold dqlRabiLeakMax
      rw [div_pow]
      have hRhs : 4 * (J ^ 2 / σ ^ 2) = (4 * J ^ 2) / σ ^ 2 := by ring
      rw [hRhs, div_le_iff₀ hDenPos]
      have hLhs : (4 * J ^ 2) / σ ^ 2 * (σ ^ 2 + 4 * J ^ 2) =
          (4 * J ^ 2 * (σ ^ 2 + 4 * J ^ 2)) / σ ^ 2 := by ring
      rw [hLhs, le_div_iff₀ hSigSqPos]
      nlinarith
    exact ⟨hPos, hLt1, hQuad⟩
  have hMono : ∀ J σ₁ σ₂ : ℝ, 0 < J → 0 ≤ σ₁ → σ₁ < σ₂ →
      dqlRabiLeakMax J σ₂ < dqlRabiLeakMax J σ₁ := by
    intro J σ₁ σ₂ hJ hσ1 hLt
    have hd1 : 0 < σ₁ ^ 2 + 4 * J ^ 2 := by positivity
    have hd2 : 0 < σ₂ ^ 2 + 4 * J ^ 2 := by positivity
    unfold dqlRabiLeakMax
    rw [div_lt_iff₀ hd2]
    have hEq : 4 * J ^ 2 / (σ₁ ^ 2 + 4 * J ^ 2) * (σ₂ ^ 2 + 4 * J ^ 2) =
        (4 * J ^ 2 * (σ₂ ^ 2 + 4 * J ^ 2)) / (σ₁ ^ 2 + 4 * J ^ 2) := by ring
    rw [hEq, lt_div_iff₀ hd1]
    have hSqLt : σ₁ ^ 2 < σ₂ ^ 2 := by nlinarith
    nlinarith [sq_pos_of_pos hJ]
  have hOnePct : ∀ J σ : ℝ, 0 < J → 20 * J ≤ σ → dqlRabiLeakMax J σ < 1 / 100 := by
    intro J σ hJ hGe
    have hDenPos : 0 < σ ^ 2 + 4 * J ^ 2 := by positivity
    unfold dqlRabiLeakMax
    rw [div_lt_iff₀ hDenPos]
    have hSigSq : 400 * J ^ 2 ≤ σ ^ 2 := by nlinarith
    nlinarith [sq_pos_of_pos hJ]
  have hSep : ∀ J : ℝ, 0 < J →
      dqlRabiLeakMax J 0 = 1 ∧
      dqlRabiLeakMax J (2 * J) = 1 / 2 ∧
      (∀ σ : ℝ, 2 * J ≤ σ → dqlRabiLeakMax J σ ≤ 1 / 2 ∧ dqlRabiLeakMax J σ < 3 / 4) := by
    intro J hJ
    have h0 : dqlRabiLeakMax J 0 = 1 := by
      unfold dqlRabiLeakMax
      rw [div_eq_iff (ne_of_gt (by positivity : (0 : ℝ) < (0 : ℝ) ^ 2 + 4 * J ^ 2))]
      ring
    have h2 : dqlRabiLeakMax J (2 * J) = 1 / 2 := by
      unfold dqlRabiLeakMax
      rw [div_eq_iff (ne_of_gt (by positivity : (0 : ℝ) < (2 * J) ^ 2 + 4 * J ^ 2))]
      ring
    refine ⟨h0, h2, ?_⟩
    intro σ hGe
    have hDenPos : 0 < σ ^ 2 + 4 * J ^ 2 := by positivity
    have hSigSq : 4 * J ^ 2 ≤ σ ^ 2 := by nlinarith
    have hLeHalf : dqlRabiLeakMax J σ ≤ 1 / 2 := by
      unfold dqlRabiLeakMax
      rw [div_le_iff₀ hDenPos]
      nlinarith
    exact ⟨hLeHalf, by linarith⟩
  exact ⟨hSpec, hEvol, hBounds, hMono, hOnePct, hSep⟩

/-! ## Section 5: Effective Pre-Existing Flux-Tube Detuning Channel Clearing Eberhard and Garg-Mermin -/

/-- Exact `L`-hop survival efficiency `η(J, σ, L) = (1 - p_leak(J, σ))^L` for an effective
    pre-existing 1D electric flux-tube detuning channel whose transverse off-tube branching penalty
    `σ = (g^2 / 2) C_2` arises from electric-string creation energy. -/
noncomputable def dqlTubeEta (J σ : ℝ) (L : ℕ) : ℝ :=
  (1 - dqlRabiLeakMax J σ) ^ L

private theorem dql_bernoulli_sub (x : ℝ) (hx0 : 0 ≤ x) (hx1 : x ≤ 1) :
    ∀ L : ℕ, 1 - (L : ℝ) * x ≤ (1 - x) ^ L
  | 0 => by simp
  | L + 1 => by
      have ih := dql_bernoulli_sub x hx0 hx1 L
      rw [pow_succ, Nat.cast_succ]
      have hStep : (1 - (L : ℝ) * x) * (1 - x) ≤ (1 - x) ^ L * (1 - x) :=
        mul_le_mul_of_nonneg_right ih (by linarith)
      have hQuad : 0 ≤ (L : ℝ) * x ^ 2 := by positivity
      nlinarith

private theorem dql_half_pow_le_one : ∀ k : ℕ, (1 / 2 : ℝ) ^ k ≤ 1
  | 0 => by norm_num
  | k + 1 => by
      have ih := dql_half_pow_le_one k
      rw [pow_succ]
      nlinarith

/-- Headline Theorem 5 (Effective Pre-Existing Flux-Tube Detuning Channel Clearing Eberhard & Garg-Mermin):
    For an effective pre-existing 1D electric flux-tube channel whose transverse off-tube branching
    incurs detuning penalty `σ = (g^2 / 2) C_2` (with full multi-hop dynamical gauge-QCA Bell propagation
    without pre-existing flux-tube geometry explicitly retained in Tier C), the `L`-hop survival
    efficiency `dqlTubeEta J σ L` satisfies:
    1. Exact closed form `dqlTubeEta J σ L = (σ^2 / (σ^2 + 4 J^2))^L` for all `J > 0`.
    2. Eberhard clearance: for all `L ≥ 1, J > 0` with `σ^2 ≥ 12 L J^2`,
       `2 / 3 < dqlTubeEta J σ L` and `∃ r > 0, 2 < BellVacuumAtomic.bvChshEberhard r (dqlTubeEta J σ L)`.
    3. Garg-Mermin unconditioned CHSH clearance: for all `L ≥ 1, J > 0` with `σ^2 ≥ 24 L J^2`,
       `5 / 6 < dqlTubeEta J σ L`, `BellVacuumAtomic.bvEtaGm < dqlTubeEta J σ L`, and
       `2 < BellVacuumAtomic.bvChshGm (dqlTubeEta J σ L)`.
    4. Unconfined negative controls (`L ≥ 1, J > 0`):
       - `σ = 0` yields `dqlTubeEta J 0 L = 0`, raw coincidence CHSH `2 √2 η^2 = 0 < 2`, and
         deterministic `+1` CHSH `bvChshGm 0 = 2` (zero Bell violation).
       - Weak tension `σ = 2 J` yields `0 < η ≤ 1 / 2 < 2 / 3`, strictly failing BOTH
         Garg-Mermin (`bvChshGm η < 2`) and Eberhard (`∀ r > 0, bvChshEberhard r η < 2`). -/
theorem thm_dql_emergent_confinement_eberhard_garg_mermin :
    (∀ (J σ : ℝ) (L : ℕ), 0 < J →
      dqlTubeEta J σ L = (σ ^ 2 / (σ ^ 2 + 4 * J ^ 2)) ^ L) ∧
    (∀ (J σ : ℝ) (L : ℕ), 1 ≤ L → 0 < J → 12 * (L : ℝ) * J ^ 2 ≤ σ ^ 2 →
      (2 / 3 : ℝ) < dqlTubeEta J σ L ∧
      ∃ r : ℝ, 0 < r ∧ 2 < BellVacuumAtomic.bvChshEberhard r (dqlTubeEta J σ L)) ∧
    (∀ (J σ : ℝ) (L : ℕ), 1 ≤ L → 0 < J → 24 * (L : ℝ) * J ^ 2 ≤ σ ^ 2 →
      (5 / 6 : ℝ) < dqlTubeEta J σ L ∧
      BellVacuumAtomic.bvEtaGm < dqlTubeEta J σ L ∧
      2 < BellVacuumAtomic.bvChshGm (dqlTubeEta J σ L)) ∧
    (∀ (J : ℝ) (L : ℕ), 1 ≤ L → 0 < J →
      dqlTubeEta J 0 L = 0 ∧
      2 * Real.sqrt 2 * (dqlTubeEta J 0 L) ^ 2 = 0 ∧
      BellVacuumAtomic.bvChshGm (dqlTubeEta J 0 L) = 2 ∧
      0 < dqlTubeEta J (2 * J) L ∧
      dqlTubeEta J (2 * J) L ≤ 1 / 2 ∧
      BellVacuumAtomic.bvChshGm (dqlTubeEta J (2 * J) L) < 2 ∧
      (∀ r : ℝ, 0 < r → BellVacuumAtomic.bvChshEberhard r (dqlTubeEta J (2 * J) L) < 2)) := by
  have hBv := BellVacuumAtomic.thm_bv_eberhard_garg_mermin_thresholds
  have hOneSub : ∀ J σ : ℝ, 0 < J →
      1 - dqlRabiLeakMax J σ = σ ^ 2 / (σ ^ 2 + 4 * J ^ 2) := by
    intro J σ hJ
    have hDenPos : 0 < σ ^ 2 + 4 * J ^ 2 := by positivity
    unfold dqlRabiLeakMax
    have hEq : (1 - 4 * J ^ 2 / (σ ^ 2 + 4 * J ^ 2)) * (σ ^ 2 + 4 * J ^ 2) = σ ^ 2 := by
      have hMul : 4 * J ^ 2 / (σ ^ 2 + 4 * J ^ 2) * (σ ^ 2 + 4 * J ^ 2) = 4 * J ^ 2 :=
        div_mul_cancel₀ _ (ne_of_gt hDenPos)
      rw [sub_mul, one_mul, hMul]
      ring
    exact (eq_div_iff (ne_of_gt hDenPos)).mpr hEq
  have hForm : ∀ (J σ : ℝ) (L : ℕ), 0 < J →
      dqlTubeEta J σ L = (σ ^ 2 / (σ ^ 2 + 4 * J ^ 2)) ^ L := by
    intro J σ L hJ
    unfold dqlTubeEta
    rw [hOneSub J σ hJ]
  have hLeakBounds : ∀ J σ : ℝ, 0 < J →
      0 ≤ dqlRabiLeakMax J σ ∧ dqlRabiLeakMax J σ ≤ 1 := by
    intro J σ hJ
    have hDenPos : 0 < σ ^ 2 + 4 * J ^ 2 := by positivity
    unfold dqlRabiLeakMax
    refine ⟨by positivity, ?_⟩
    rw [div_le_iff₀ hDenPos]
    nlinarith [sq_nonneg σ]
  have hEb : ∀ (J σ : ℝ) (L : ℕ), 1 ≤ L → 0 < J → 12 * (L : ℝ) * J ^ 2 ≤ σ ^ 2 →
      (2 / 3 : ℝ) < dqlTubeEta J σ L ∧
      ∃ r : ℝ, 0 < r ∧ 2 < BellVacuumAtomic.bvChshEberhard r (dqlTubeEta J σ L) := by
    intro J σ L _hL hJ hSig
    have hDenPos : 0 < σ ^ 2 + 4 * J ^ 2 := by positivity
    have hJ2Pos : 0 < J ^ 2 := sq_pos_of_pos hJ
    have ⟨hx0, hx1⟩ := hLeakBounds J σ hJ
    have hBern := dql_bernoulli_sub (dqlRabiLeakMax J σ) hx0 hx1 L
    have hLx : (L : ℝ) * dqlRabiLeakMax J σ < 1 / 3 := by
      unfold dqlRabiLeakMax
      have hEq : (L : ℝ) * (4 * J ^ 2 / (σ ^ 2 + 4 * J ^ 2)) =
          (4 * (L : ℝ) * J ^ 2) / (σ ^ 2 + 4 * J ^ 2) := by ring
      rw [hEq, div_lt_iff₀ hDenPos]
      nlinarith
    have hEtaGt : (2 / 3 : ℝ) < dqlTubeEta J σ L := by
      unfold dqlTubeEta
      linarith
    exact ⟨hEtaGt, hBv.2.2.2.2.1.1 (dqlTubeEta J σ L) hEtaGt⟩
  have hGm : ∀ (J σ : ℝ) (L : ℕ), 1 ≤ L → 0 < J → 24 * (L : ℝ) * J ^ 2 ≤ σ ^ 2 →
      (5 / 6 : ℝ) < dqlTubeEta J σ L ∧
      BellVacuumAtomic.bvEtaGm < dqlTubeEta J σ L ∧
      2 < BellVacuumAtomic.bvChshGm (dqlTubeEta J σ L) := by
    intro J σ L _hL hJ hSig
    have hDenPos : 0 < σ ^ 2 + 4 * J ^ 2 := by positivity
    have hJ2Pos : 0 < J ^ 2 := sq_pos_of_pos hJ
    have ⟨hx0, hx1⟩ := hLeakBounds J σ hJ
    have hBern := dql_bernoulli_sub (dqlRabiLeakMax J σ) hx0 hx1 L
    have hLx : (L : ℝ) * dqlRabiLeakMax J σ < 1 / 6 := by
      unfold dqlRabiLeakMax
      have hEq : (L : ℝ) * (4 * J ^ 2 / (σ ^ 2 + 4 * J ^ 2)) =
          (4 * (L : ℝ) * J ^ 2) / (σ ^ 2 + 4 * J ^ 2) := by ring
      rw [hEq, div_lt_iff₀ hDenPos]
      nlinarith
    have hEtaGt56 : (5 / 6 : ℝ) < dqlTubeEta J σ L := by
      unfold dqlTubeEta
      linarith
    have hEtaGmLt56 : BellVacuumAtomic.bvEtaGm < 5 / 6 := by
      have hLt415 : BellVacuumAtomic.bvEtaGm < 415 / 500 := hBv.1.2.2.1
      linarith
    have hEtaGtGm : BellVacuumAtomic.bvEtaGm < dqlTubeEta J σ L := lt_trans hEtaGmLt56 hEtaGt56
    have hEtaPos : 0 < dqlTubeEta J σ L := by linarith
    have hChshGt : 2 < BellVacuumAtomic.bvChshGm (dqlTubeEta J σ L) :=
      (hBv.2.1 (dqlTubeEta J σ L) hEtaPos).mpr hEtaGtGm
    exact ⟨hEtaGt56, hEtaGtGm, hChshGt⟩
  have hNeg : ∀ (J : ℝ) (L : ℕ), 1 ≤ L → 0 < J →
      dqlTubeEta J 0 L = 0 ∧
      2 * Real.sqrt 2 * (dqlTubeEta J 0 L) ^ 2 = 0 ∧
      BellVacuumAtomic.bvChshGm (dqlTubeEta J 0 L) = 2 ∧
      0 < dqlTubeEta J (2 * J) L ∧
      dqlTubeEta J (2 * J) L ≤ 1 / 2 ∧
      BellVacuumAtomic.bvChshGm (dqlTubeEta J (2 * J) L) < 2 ∧
      (∀ r : ℝ, 0 < r → BellVacuumAtomic.bvChshEberhard r (dqlTubeEta J (2 * J) L) < 2) := by
    intro J L hL hJ
    have hEta0 : dqlTubeEta J 0 L = 0 := by
      rw [hForm J 0 L hJ]
      have h0 : (0 : ℝ) ^ 2 / ((0 : ℝ) ^ 2 + 4 * J ^ 2) = 0 := by simp
      rw [h0]
      exact zero_pow (by omega)
    have hGm0 : BellVacuumAtomic.bvChshGm (dqlTubeEta J 0 L) = 2 := by
      rw [hEta0]
      unfold BellVacuumAtomic.bvChshGm
      ring
    have hHalfStep : (2 * J) ^ 2 / ((2 * J) ^ 2 + 4 * J ^ 2) = 1 / 2 := by
      have hDenPos : 0 < (2 * J) ^ 2 + 4 * J ^ 2 := by positivity
      rw [div_eq_iff (ne_of_gt hDenPos)]
      ring
    have hEtaHalfPow : dqlTubeEta J (2 * J) L = (1 / 2 : ℝ) ^ L := by
      rw [hForm J (2 * J) L hJ, hHalfStep]
    have hEtaHalfPos : 0 < dqlTubeEta J (2 * J) L := by
      rw [hEtaHalfPow]
      positivity
    have hEtaHalfLe : dqlTubeEta J (2 * J) L ≤ 1 / 2 := by
      rw [hEtaHalfPow]
      have hSub : L = (L - 1) + 1 := by omega
      rw [hSub, pow_succ]
      have hLe1 := dql_half_pow_le_one (L - 1)
      nlinarith
    have hSqrt2Pos : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
    have hSqrt2Lt : Real.sqrt 2 < 3 / 2 := by
      have hSq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
      nlinarith
    have hGmWeak : BellVacuumAtomic.bvChshGm (dqlTubeEta J (2 * J) L) < 2 := by
      unfold BellVacuumAtomic.bvChshGm
      have hDiff :
          2 * Real.sqrt 2 * (dqlTubeEta J (2 * J) L) ^ 2 + 2 * (1 - dqlTubeEta J (2 * J) L) ^ 2 - 2 =
          2 * dqlTubeEta J (2 * J) L * ((1 + Real.sqrt 2) * dqlTubeEta J (2 * J) L - 2) := by
        ring
      have hFacNeg : (1 + Real.sqrt 2) * dqlTubeEta J (2 * J) L - 2 < 0 := by nlinarith
      have hNegProd :
          2 * dqlTubeEta J (2 * J) L * ((1 + Real.sqrt 2) * dqlTubeEta J (2 * J) L - 2) < 0 :=
        mul_neg_of_pos_of_neg (by linarith) hFacNeg
      linarith
    have hEbWeak : ∀ r : ℝ, 0 < r →
        BellVacuumAtomic.bvChshEberhard r (dqlTubeEta J (2 * J) L) < 2 := by
      intro r hr
      exact hBv.2.2.2.2.1.2 r (dqlTubeEta J (2 * J) L) hr hEtaHalfPos (by linarith)
    refine ⟨hEta0, by rw [hEta0]; ring, hGm0, hEtaHalfPos, hEtaHalfLe, hGmWeak, hEbWeak⟩
  exact ⟨hForm, hEb, hGm, hNeg⟩

/-! ## Section 6: Tier-C Continuum Kogut-Susskind `L^2(SU(2))` Casimir Boundary -/

/-- Exact `SU(2)` quadratic electric Casimir eigenvalue `C_2(j) = j (j + 1) = twoJ (twoJ + 2) / 4`
    for spin `j = twoJ / 2`. -/
noncomputable def dqlSu2Casimir (twoJ : ℕ) : ℝ :=
  (twoJ : ℝ) * ((twoJ : ℝ) + 2) / 4

/-- Peter-Weyl matrix-element block dimension `(2 j + 1)^2 = (twoJ + 1)^2` of the spin-`j`
    representation `V_j ⊗ V_j^*` inside `L^2(SU(2))`. -/
def dqlSu2IrrepBlockDim (twoJ : ℕ) : ℕ :=
  (twoJ + 1) ^ 2

/-- Headline Theorem 6 (Honest Tier-C Continuum Kogut-Susskind & Multi-Hop Dynamical Bell Boundary):
    1. Exact Casimir-dimension identity `C_2(twoJ) = ((twoJ + 1)^2 - 1) / 4`.
    2. Universal finite-dimensional Casimir ceiling: every `SU(2)` irrep block fitting inside a
       finite quantum-link space of dimension `dLink` (`(twoJ + 1)^2 ≤ dLink`) obeys
       `C_2(twoJ) ≤ (dLink - 1) / 4`.
    3. Exact separation across all three lattice gauge regimes:
       - `0`-link bare `U` (`dLink = 1`): only trivial `twoJ = 0` (`C_2 = 0`),
       - spin-1/2 `SU(2)` quantum link (`dLink = 4`): saturates `C_2(1) = 3 / 4` while excluding
         spin-1 `twoJ = 2` (`dim = 9 > 4`, `C_2(2) = 2 > 3 / 4`),
       - finite `Q_8` regular representation (`|Q_8| = 8`): exact Peter-Weyl decomposition
         `1^2 + 1^2 + 1^2 + 1^2 + 2^2 = 8` (maximal irrep dimension `2`).
    4. Unbounded continuum Kogut-Susskind `L^2(SU(2))` Yang-Mills tower: for every finite `dLink`,
       there is an excluded higher-spin irrep (`twoJ = dLink`) with `(twoJ + 1)^2 > dLink` and
       `C_2(twoJ) > (dLink - 1) / 4`, and for every real ceiling `M : ℝ`, there exists `twoJ : ℕ`
       with `M < C_2(twoJ)`. Full multi-hop dynamical `SU(2)`/`Q_8` gauge-QCA Bell propagation
       without pre-existing flux-tube geometry likewise remains an open Tier-C frontier. -/
theorem thm_dql_tier_c_continuum_ks_boundary :
    (∀ twoJ : ℕ, dqlSu2Casimir twoJ = ((dqlSu2IrrepBlockDim twoJ : ℝ) - 1) / 4) ∧
    (∀ dLink twoJ : ℕ, dqlSu2IrrepBlockDim twoJ ≤ dLink →
      dqlSu2Casimir twoJ ≤ ((dLink : ℝ) - 1) / 4) ∧
    ((dqlSu2IrrepBlockDim 0 = 1 ∧ dqlSu2Casimir 0 = 0) ∧
     (dqlSu2IrrepBlockDim 1 = 4 ∧ dqlSu2Casimir 1 = 3 / 4 ∧
      4 < dqlSu2IrrepBlockDim 2 ∧ dqlSu2Casimir 1 < dqlSu2Casimir 2) ∧
     (1 ^ 2 + 1 ^ 2 + 1 ^ 2 + 1 ^ 2 + 2 ^ 2 = (8 : ℕ))) ∧
    ((∀ dLink : ℕ,
      dLink < dqlSu2IrrepBlockDim dLink ∧
      ((dLink : ℝ) - 1) / 4 < dqlSu2Casimir dLink) ∧
     (∀ M : ℝ, ∃ twoJ : ℕ, M < dqlSu2Casimir twoJ)) := by
  have hId : ∀ twoJ : ℕ, dqlSu2Casimir twoJ = ((dqlSu2IrrepBlockDim twoJ : ℝ) - 1) / 4 := by
    intro twoJ
    unfold dqlSu2Casimir dqlSu2IrrepBlockDim
    push_cast
    ring
  have hCeil : ∀ dLink twoJ : ℕ, dqlSu2IrrepBlockDim twoJ ≤ dLink →
      dqlSu2Casimir twoJ ≤ ((dLink : ℝ) - 1) / 4 := by
    intro dLink twoJ hLe
    rw [hId twoJ]
    have hLeR : (dqlSu2IrrepBlockDim twoJ : ℝ) ≤ (dLink : ℝ) := Nat.cast_le.mpr hLe
    linarith
  have hExceed : ∀ dLink : ℕ,
      dLink < dqlSu2IrrepBlockDim dLink ∧
      ((dLink : ℝ) - 1) / 4 < dqlSu2Casimir dLink := by
    intro dLink
    have hDimGt : dLink < dqlSu2IrrepBlockDim dLink := by
      unfold dqlSu2IrrepBlockDim
      nlinarith
    have hCasGt : ((dLink : ℝ) - 1) / 4 < dqlSu2Casimir dLink := by
      rw [hId dLink]
      have hGtR : (dLink : ℝ) < (dqlSu2IrrepBlockDim dLink : ℝ) := Nat.cast_lt.mpr hDimGt
      linarith
    exact ⟨hDimGt, hCasGt⟩
  have hUnbounded : ∀ M : ℝ, ∃ twoJ : ℕ, M < dqlSu2Casimir twoJ := by
    intro M
    obtain ⟨n, hn⟩ := exists_nat_gt (4 * max M 0 + 1)
    refine ⟨n, ?_⟩
    unfold dqlSu2Casimir
    have hMax : M ≤ max M 0 := le_max_left M 0
    have hMax0 : 0 ≤ max M 0 := le_max_right M 0
    have hnGe1 : (1 : ℝ) < (n : ℝ) := by linarith
    have hProd : (n : ℝ) < (n : ℝ) * ((n : ℝ) + 2) := by nlinarith
    linarith
  refine ⟨hId, hCeil, ?_, ⟨hExceed, hUnbounded⟩⟩
  refine ⟨⟨by decide, by unfold dqlSu2Casimir; norm_num⟩, ?_, by decide⟩
  refine ⟨by decide, by unfold dqlSu2Casimir; norm_num, by decide, ?_⟩
  unfold dqlSu2Casimir
  norm_num

end DynamicalQuantumLinkQCA
end Vibe
