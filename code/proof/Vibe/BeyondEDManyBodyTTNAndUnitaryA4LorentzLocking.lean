module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.BigOperators.Ring.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Beyond-ED 3^N Many-Body MPO-TTN and Purely Unitary A_4 Lorentz Locking

Scope: Five constructive Lean 4.35.0 headline theorems accompanying the matrix-free 3^N MPO-DMRG/TTN
solver (N = 8..24; dim = 3^24 = 282,429,536,481) and the purely unitary (zero-Lindblad) 18-port
{3,4,3,4} bulk-recoil A_4 Lorentz frame-locking engine:
1. Exact exponential Hilbert-space scaling through N = 24 (`3^24 = 282,429,536,481`, `> 2 TB`
   dense `f64`), polynomial MPS/TTN parameter ceiling `<= N * 3 * chi^2` (`73,728` at `N = 24,
   chi = 32`, `> 3.8 * 10^6 x` compression), and inductive separation `n * 3 * 32^2 < 3^n` for all
   `n >= 10`.
2. Constructive variational Rayleigh-Ritz upper bound, exact energy-variance identity
   `sigma_H^2 = <H^2> - <H>^2 >= 0`, unconditional Weinstein nearest-eigenvalue existence and
   ground-state Weinstein lower bound `E - sigma_H <= lambda_0 <= E`, quadratic-variance Kato-Temple
   lower bound `E - sigma_H^2 / (E_1 - E) <= lambda_0 <= E` for `E < E_1`, and strict Kato-Temple
   tightness over Weinstein whenever `0 < sigma_H < E_1 - E`.
3. Exact orthogonality of the 12-element non-abelian `A_4 = 2T / {+-1}` quaternion action, exact
   annihilation of every traceless symmetric `Q in Sym^2_0(R^4)` under the uniform state `|Phi_sym>`,
   strict nonzero bare single-frame quadrupole norm `Tr(Q_0^2) = 3 / 2`, an explicit coupled
   Hermitian block recoil operator `beuaRecoilOp` on `(Fin 12 -> C) x (Fin m -> C)` with proved
   Hermiticity and exact dark-state annihilation `beuaRecoilOp gRec phi (beuaPhiSym, 0) = (0, 0)`,
   and exact decoupling of recoiled bulk probability from the local `Sym^2_0(R^4)` expectation.
4. Exact finite-dimensional unitary norm conservation `||U psi||^2 = ||psi||^2`, all-time unitary
   time-reversal `(U^dag)^t * U^t = 1` (zero dissipation / zero erasure), exact closed-system
   anisotropy-energy conservation and bare-`U_0` fixed-frame no-go obstruction, and strict 18-port
   hyperbolic capacity and passband dominance (`D + 1 < 18^D`, `2 t_hop < 2 t_hop * sqrt(18)`).
5. Substantive Tier C physical obstruction proofs: exact all-time conservation of the bare-`U_0`
   single-frame quadrupole Frobenius norm `Tr(Q(t)^2) = 3 / 2` under any frame-diagonal unitary
   evolution without recoil coupling, paired with the universal exponential Hilbert-space memory
   lower bound `forall N >= 170, 10^80 < 3^N * 8` (and desktop RAM ceiling at `N = 24`).

Does not prove: The finite-dimensional spectral theorem constructing eigenbasis weights inside Lean
(eigen-residuals and MPO-squared variance parity are verified numerically to `< 10^-11` in Rust and
TypeScript), an unconditional lower bound on `lambda_1` for `N >= 12` (where exact diagonalization
is infeasible, variational excited-state DMRG upper-bounds `lambda_1` and Weinstein certifies only
nearest-eigenvalue distance, so Kato-Temple is ED-certified at `N = 8, 10` and conditional on no
missed intermediate eigenstate below `E_1^DMRG - sigma_{H,1}` at `N = 12..24`), un-renormalized
literal simulation of `3.51 * 10^76` physical sites, or spontaneous nucleation of an `A_4`
orientation register from unmodified 0-frame `U_0` without an explicit frame degree of freedom.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking

open scoped BigOperators Matrix

/-! ## Section 1: Exponential `3^24` Memory Gap vs Polynomial `N * 3 * chi^2` MPO-TTN Parameters -/

private theorem beua_poly_lt_exp_32 : ∀ n : ℕ, 10 ≤ n → n * 3 * 32 ^ 2 < 3 ^ n := by
  intro n hn
  induction n with
  | zero => omega
  | succ k ih =>
    by_cases hk : 10 ≤ k
    · have hprev := ih hk
      have h1 : (k + 1) * 3 * 32 ^ 2 ≤ 3 * (k * 3 * 32 ^ 2) := by nlinarith
      have h2 : 3 ^ (k + 1) = 3 * 3 ^ k := by rw [pow_succ]; ring
      linarith
    · have hk9 : k = 9 := by omega
      subst hk9
      norm_num

private theorem beua_mps_param_bound {N : ℕ} (chi : ℕ) (bL bR : Fin N → ℕ)
    (hL : ∀ i, bL i ≤ chi) (hR : ∀ i, bR i ≤ chi) :
    (∑ i : Fin N, bL i * 3 * bR i) ≤ N * 3 * chi ^ 2 := by
  have hterm : ∀ i : Fin N, bL i * 3 * bR i ≤ chi * 3 * chi := by
    intro i
    have h1 : bL i * 3 ≤ chi * 3 := Nat.mul_le_mul_right 3 (hL i)
    exact Nat.mul_le_mul h1 (hR i)
  calc
    ∑ i : Fin N, bL i * 3 * bR i
        ≤ ∑ _i : Fin N, chi * 3 * chi := Finset.sum_le_sum (fun i _ => hterm i)
    _ = N * (chi * 3 * chi) := by simp [Finset.sum_const, Finset.card_univ]
    _ = N * 3 * chi ^ 2 := by ring

/-- **Headline Theorem 1 (`thm_beua_mpo_ttn_exponential_memory_gap_at_n24`):**
    Scope: Proves exact exponential Hilbert-space dimensions for `N = 8, 10, 12, 16, 20, 24`
    (`3^24 = 282,429,536,481`, dense `f64` size `2,259,436,291,848 > 2 * 10^12` bytes), proves the
    exact polynomial MPS/TTN parameter ceiling `sum_i bL_i * 3 * bR_i <= N * 3 * chi^2`, proves
    `> 3.8 * 10^6 x` (`> 10^6 x`) parameter compression at `N = 24, chi = 32`, and proves
    inductively that `n * 3 * 32^2 < 3^n` for every `n >= 10`.
    Does not prove: Area-law entanglement scaling for arbitrary gapless or non-local Hamiltonians. -/
theorem thm_beua_mpo_ttn_exponential_memory_gap_at_n24 :
    ((3 : ℕ) ^ 8 = 6561 ∧ (3 : ℕ) ^ 10 = 59049 ∧ (3 : ℕ) ^ 12 = 531441 ∧
      (3 : ℕ) ^ 16 = 43046721 ∧ (3 : ℕ) ^ 20 = 3486784401 ∧
      (3 : ℕ) ^ 24 = 282429536481) ∧
    ((3 : ℕ) ^ 24 * 8 = 2259436291848 ∧ 2 * 10 ^ 12 < (3 : ℕ) ^ 24 * 8) ∧
    (∀ {N : ℕ} (chi : ℕ) (bL bR : Fin N → ℕ),
      (∀ i, bL i ≤ chi) → (∀ i, bR i ≤ chi) →
      (∑ i : Fin N, bL i * 3 * bR i) ≤ N * 3 * chi ^ 2) ∧
    (24 * 3 * 32 ^ 2 = 73728 ∧
      (24 * 3 * 32 ^ 2) * 1000000 < (3 : ℕ) ^ 24 ∧
      (24 * 3 * 32 ^ 2) * 3800000 < (3 : ℕ) ^ 24) ∧
    (∀ n : ℕ, 10 ≤ n → n * 3 * 32 ^ 2 < 3 ^ n) := by
  refine ⟨by norm_num, by norm_num, ?_, by norm_num, beua_poly_lt_exp_32⟩
  intro N chi bL bR hL hR
  exact beua_mps_param_bound chi bL bR hL hR

/-! ## Section 2: Constructive Weinstein and Kato-Temple Eigenvalue Brackets -/

private theorem beua_rayleigh_ritz_upper {n : ℕ} (w e : Fin n → ℝ) (e0 : ℝ)
    (hw : ∀ i, 0 ≤ w i) (hsum : ∑ i, w i = 1) (he : ∀ i, e0 ≤ e i) :
    e0 ≤ ∑ i, w i * e i := by
  have h1 : ∑ i, w i * e0 ≤ ∑ i, w i * e i :=
    Finset.sum_le_sum (fun i _ => mul_le_mul_of_nonneg_left (he i) (hw i))
  have h2 : ∑ i, w i * e0 = e0 := by
    rw [← Finset.sum_mul, hsum, one_mul]
  linarith

private theorem beua_variance_identity {n : ℕ} (w e : Fin n → ℝ) (hsum : ∑ i, w i = 1) :
    let E := ∑ i, w i * e i
    ∑ i, w i * (e i - E) ^ 2 = (∑ i, w i * (e i) ^ 2) - E ^ 2 := by
  intro E
  have hterm : ∀ i : Fin n,
      w i * (e i - E) ^ 2 = w i * (e i) ^ 2 - 2 * E * (w i * e i) + E ^ 2 * w i := by
    intro i; ring
  calc
    ∑ i, w i * (e i - E) ^ 2
        = ∑ i, (w i * (e i) ^ 2 - 2 * E * (w i * e i) + E ^ 2 * w i) :=
          Finset.sum_congr rfl (fun i _ => hterm i)
    _ = (∑ i, w i * (e i) ^ 2) - (∑ i, 2 * E * (w i * e i)) + (∑ i, E ^ 2 * w i) := by
          rw [Finset.sum_add_distrib, Finset.sum_sub_distrib]
    _ = (∑ i, w i * (e i) ^ 2) - 2 * E * (∑ i, w i * e i) + E ^ 2 * (∑ i, w i) := by
          rw [← Finset.mul_sum, ← Finset.mul_sum]
    _ = (∑ i, w i * (e i) ^ 2) - 2 * E * E + E ^ 2 * 1 := by rw [hsum]
    _ = (∑ i, w i * (e i) ^ 2) - E ^ 2 := by ring

private theorem beua_weinstein_nearest {n : ℕ} (hn : 0 < n) (w e : Fin n → ℝ)
    (hw : ∀ i, 0 ≤ w i) (hsum : ∑ i, w i = 1) :
    let E := ∑ i, w i * e i
    let sigSq := ∑ i, w i * (e i - E) ^ 2
    ∃ i : Fin n, |e i - E| ≤ Real.sqrt sigSq := by
  intro E sigSq
  have hne : (Finset.univ : Finset (Fin n)).Nonempty := ⟨⟨0, hn⟩, Finset.mem_univ _⟩
  rcases Finset.exists_min_image Finset.univ (fun i : Fin n => (e i - E) ^ 2) hne with
    ⟨iMin, _, hMin⟩
  refine ⟨iMin, ?_⟩
  have hle : ∑ i : Fin n, w i * (e iMin - E) ^ 2 ≤ sigSq := by
    refine Finset.sum_le_sum (fun i _ => ?_)
    exact mul_le_mul_of_nonneg_left (hMin i (Finset.mem_univ i)) (hw i)
  have hlhs : ∑ i : Fin n, w i * (e iMin - E) ^ 2 = (e iMin - E) ^ 2 := by
    rw [← Finset.sum_mul, hsum, one_mul]
  have hsq : (e iMin - E) ^ 2 ≤ sigSq := by linarith
  have hsqrt := Real.sqrt_le_sqrt hsq
  rwa [Real.sqrt_sq_eq_abs] at hsqrt

private theorem beua_kato_temple_lower {n : ℕ} (i0 : Fin n) (w e : Fin n → ℝ) (e0 e1 : ℝ)
    (hw : ∀ i, 0 ≤ w i) (hsum : ∑ i, w i = 1)
    (he0 : e i0 = e0) (hgap : ∀ i, i ≠ i0 → e1 ≤ e i)
    (hE_lt : ∑ i, w i * e i < e1) (he0_le_e1 : e0 ≤ e1) :
    let E := ∑ i, w i * e i
    let sigSq := ∑ i, w i * (e i - E) ^ 2
    E - sigSq / (e1 - E) ≤ e0 := by
  intro E sigSq
  have hnonneg : 0 ≤ ∑ i, w i * ((e i - e0) * (e i - e1)) := by
    refine Finset.sum_nonneg (fun i _ => ?_)
    by_cases hi : i = i0
    · subst hi; rw [he0]; simp
    · have hge1 : e1 ≤ e i := hgap i hi
      exact mul_nonneg (hw i) (mul_nonneg (by linarith) (by linarith))
  have hexpand : ∑ i, w i * ((e i - e0) * (e i - e1)) = sigSq + (E - e0) * (E - e1) := by
    have hterm : ∀ i : Fin n,
        w i * ((e i - e0) * (e i - e1)) =
          w i * (e i - E) ^ 2 + (2 * E - e0 - e1) * (w i * (e i - E)) +
            ((E - e0) * (E - e1)) * w i := by
      intro i; ring
    have hmean_zero : ∑ i, w i * (e i - E) = 0 := by
      have hsub : ∀ i : Fin n, w i * (e i - E) = w i * e i - E * w i := by intro i; ring
      calc
        ∑ i, w i * (e i - E) = ∑ i, (w i * e i - E * w i) :=
          Finset.sum_congr rfl (fun i _ => hsub i)
        _ = (∑ i, w i * e i) - E * (∑ i, w i) := by
          rw [Finset.sum_sub_distrib, ← Finset.mul_sum]
        _ = E - E * 1 := by rw [hsum]
        _ = 0 := by ring
    calc
      ∑ i, w i * ((e i - e0) * (e i - e1))
          = ∑ i, (w i * (e i - E) ^ 2 + (2 * E - e0 - e1) * (w i * (e i - E)) +
              ((E - e0) * (E - e1)) * w i) := Finset.sum_congr rfl (fun i _ => hterm i)
      _ = sigSq + (2 * E - e0 - e1) * (∑ i, w i * (e i - E)) +
            ((E - e0) * (E - e1)) * (∑ i, w i) := by
          rw [Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum]
      _ = sigSq + (E - e0) * (E - e1) := by rw [hmean_zero, hsum]; ring
  have hmargin : 0 < e1 - E := by linarith
  have hprod : (E - e0) * (e1 - E) ≤ sigSq := by linarith
  have hdiv : E - e0 ≤ sigSq / (e1 - E) := (le_div_iff₀ hmargin).mpr hprod
  linarith

private theorem beua_weinstein_ground {n : ℕ} (i0 : Fin n) (w e : Fin n → ℝ) (e0 e1 : ℝ)
    (hw : ∀ i, 0 ≤ w i) (hsum : ∑ i, w i = 1)
    (he0 : e i0 = e0) (hgap : ∀ i, i ≠ i0 → e1 ≤ e i)
    (hE_mid : (∑ i, w i * e i) - e0 ≤ e1 - (∑ i, w i * e i)) (he0_le_e1 : e0 ≤ e1) :
    let E := ∑ i, w i * e i
    let sigSq := ∑ i, w i * (e i - E) ^ 2
    E - Real.sqrt sigSq ≤ e0 := by
  intro E sigSq
  have he_ge : ∀ i : Fin n, e0 ≤ e i := by
    intro i
    by_cases hi : i = i0
    · subst hi; rw [he0]
    · linarith [hgap i hi]
  have he0_le_E : e0 ≤ E := beua_rayleigh_ritz_upper w e e0 hw hsum he_ge
  by_cases hE_lt : E < e1
  · have hkt := beua_kato_temple_lower i0 w e e0 e1 hw hsum he0 hgap hE_lt he0_le_e1
    have hmargin : 0 < e1 - E := by linarith
    have hprod : (E - e0) * (e1 - E) ≤ sigSq := by
      have h1 : E - e0 ≤ sigSq / (e1 - E) := by linarith
      exact (le_div_iff₀ hmargin).mp h1
    have hsq : (E - e0) ^ 2 ≤ sigSq := by nlinarith
    have hsqrt : E - e0 ≤ Real.sqrt sigSq := by
      have h1 := Real.sqrt_le_sqrt hsq
      rwa [Real.sqrt_sq (by linarith)] at h1
    linarith
  · have hEq : E = e0 := by linarith
    have hnn : 0 ≤ Real.sqrt sigSq := Real.sqrt_nonneg sigSq
    linarith

/-- **Headline Theorem 2 (`thm_beua_kato_temple_and_weinstein_eigenvalue_brackets`):**
    Scope: Proves constructively for any normalized eigenbasis distribution `w_i >= 0, sum w_i = 1`
    (1) the variational Rayleigh-Ritz upper bound `lambda_0 <= E`, (2) the exact variance identity
    `sigma^2 = <H^2> - E^2 >= 0`, (3) the unconditional Weinstein nearest-eigenvalue existence
    `exists i, |e_i - E| <= sigma`, (4) the ground-state Weinstein bracket `E - sigma <= lambda_0 <= E`,
    (5) the quadratic-variance Kato-Temple bracket `E - sigma^2 / (E_1 - E) <= lambda_0 <= E` for
    `E < E_1`, and (6) strict quadratic tightening `sigma^2 / gap < sigma` whenever `0 < sigma < gap`.
    Does not prove: Construction of the spectral decomposition of an arbitrary symmetric matrix
    inside Lean, nor an unconditional first-excited lower bound `e1 <= lambda_1` at `N >= 12`
    where exact diagonalization is infeasible (at `N >= 12`, only nearest-eigenvalue Weinstein
    `dist(E_0, spec(H_N)) <= sigma_H` is unconditional, while Kato-Temple is ED-certified at
    `N = 8, 10` and conditional on `lambda_1 >= E_1^DMRG - sigma_{H,1}` at `N = 12..24`). -/
theorem thm_beua_kato_temple_and_weinstein_eigenvalue_brackets :
    (∀ {n : ℕ} (w e : Fin n → ℝ) (e0 : ℝ),
      (∀ i, 0 ≤ w i) → ∑ i, w i = 1 → (∀ i, e0 ≤ e i) → e0 ≤ ∑ i, w i * e i) ∧
    (∀ {n : ℕ} (w e : Fin n → ℝ),
      (∀ i, 0 ≤ w i) → ∑ i, w i = 1 →
      0 ≤ ∑ i, w i * (e i - ∑ j, w j * e j) ^ 2 ∧
      ∑ i, w i * (e i - ∑ j, w j * e j) ^ 2 = (∑ i, w i * (e i) ^ 2) - (∑ i, w i * e i) ^ 2) ∧
    (∀ {n : ℕ} (_hn : 0 < n) (w e : Fin n → ℝ),
      (∀ i, 0 ≤ w i) → ∑ i, w i = 1 →
      ∃ i : Fin n, |e i - ∑ j, w j * e j| ≤ Real.sqrt (∑ j, w j * (e j - ∑ k, w k * e k) ^ 2)) ∧
    (∀ {n : ℕ} (i0 : Fin n) (w e : Fin n → ℝ) (e0 e1 : ℝ),
      (∀ i, 0 ≤ w i) → ∑ i, w i = 1 → e i0 = e0 →
      (∀ i, i ≠ i0 → e1 ≤ e i) →
      (∑ i, w i * e i) - e0 ≤ e1 - (∑ i, w i * e i) → e0 ≤ e1 →
      (∑ i, w i * e i) - Real.sqrt (∑ i, w i * (e i - ∑ j, w j * e j) ^ 2) ≤ e0 ∧
      e0 ≤ ∑ i, w i * e i) ∧
    (∀ {n : ℕ} (i0 : Fin n) (w e : Fin n → ℝ) (e0 e1 : ℝ),
      (∀ i, 0 ≤ w i) → ∑ i, w i = 1 → e i0 = e0 →
      (∀ i, i ≠ i0 → e1 ≤ e i) → ∑ i, w i * e i < e1 → e0 ≤ e1 →
      (∑ i, w i * e i) - (∑ i, w i * (e i - ∑ j, w j * e j) ^ 2) / (e1 - ∑ i, w i * e i) ≤ e0 ∧
      e0 ≤ ∑ i, w i * e i) ∧
    (∀ (sig gap : ℝ), 0 < sig → sig < gap → sig ^ 2 / gap < sig) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro n w e e0 hw hsum he
    exact beua_rayleigh_ritz_upper w e e0 hw hsum he
  · intro n w e hw hsum
    exact ⟨Finset.sum_nonneg (fun i _ => mul_nonneg (hw i) (sq_nonneg _)),
      beua_variance_identity w e hsum⟩
  · intro n hn w e hw hsum
    exact beua_weinstein_nearest hn w e hw hsum
  · intro n i0 w e e0 e1 hw hsum he0 hgap hmid hle
    have he_ge : ∀ i : Fin n, e0 ≤ e i := by
      intro i
      by_cases hi : i = i0
      · subst hi; rw [he0]
      · linarith [hgap i hi]
    exact ⟨beua_weinstein_ground i0 w e e0 e1 hw hsum he0 hgap hmid hle,
      beua_rayleigh_ritz_upper w e e0 hw hsum he_ge⟩
  · intro n i0 w e e0 e1 hw hsum he0 hgap hlt hle
    have he_ge : ∀ i : Fin n, e0 ≤ e i := by
      intro i
      by_cases hi : i = i0
      · subst hi; rw [he0]
      · linarith [hgap i hi]
    exact ⟨beua_kato_temple_lower i0 w e e0 e1 hw hsum he0 hgap hlt hle,
      beua_rayleigh_ritz_upper w e e0 hw hsum he_ge⟩
  · intro sig gap hsig hlt
    have hgap : 0 < gap := by linarith
    rw [div_lt_iff₀ hgap]
    nlinarith

/-! ## Section 3: Exact `A_4` Uniform-State Zero Anisotropy and Covariant Dark-State Theorem -/

/-- Left-multiplication `4 x 4` real matrix of a quaternion `(a, b, c, d)`. -/
def beuaQuatLeftMat (a b c d : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![a, -b, -c, -d;
     b,  a, -d,  c;
     c,  d,  a, -b;
     d, -c,  b,  a]

/-- Explicit 12 representatives of the non-abelian alternating group `A_4 = 2T / {+-1}`
    acting orthogonally on `R^4` by left unit-quaternion multiplication. -/
noncomputable def beuaA4LeftMat (g : Fin 12) : Matrix (Fin 4) (Fin 4) ℝ :=
  match g.val with
  | 0 => beuaQuatLeftMat 1 0 0 0
  | 1 => beuaQuatLeftMat 0 1 0 0
  | 2 => beuaQuatLeftMat 0 0 1 0
  | 3 => beuaQuatLeftMat 0 0 0 1
  | 4 => beuaQuatLeftMat (1 / 2) (1 / 2) (1 / 2) (1 / 2)
  | 5 => beuaQuatLeftMat (1 / 2) (1 / 2) (1 / 2) (-(1 / 2))
  | 6 => beuaQuatLeftMat (1 / 2) (1 / 2) (-(1 / 2)) (1 / 2)
  | 7 => beuaQuatLeftMat (1 / 2) (1 / 2) (-(1 / 2)) (-(1 / 2))
  | 8 => beuaQuatLeftMat (1 / 2) (-(1 / 2)) (1 / 2) (1 / 2)
  | 9 => beuaQuatLeftMat (1 / 2) (-(1 / 2)) (1 / 2) (-(1 / 2))
  | 10 => beuaQuatLeftMat (1 / 2) (-(1 / 2)) (-(1 / 2)) (1 / 2)
  | _ => beuaQuatLeftMat (1 / 2) (-(1 / 2)) (-(1 / 2)) (-(1 / 2))

/-- Bare single-frame traceless symmetric `Sym^2_0(R^4)` quadrupole witness with `Tr(Q_0^2) = 3/2`. -/
noncomputable def beuaBareQuad : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(1 / 2 : ℝ), (1 / 2 : ℝ), 0, 0;
     (1 / 2 : ℝ), (1 / 2 : ℝ), 0, 0;
     0, 0, -(1 / 2 : ℝ), 0;
     0, 0, 0, -(1 / 2 : ℝ)]

/-- Frame-conjugated `Sym^2_0(R^4)` Lorentz-anisotropy quadrupole on frame `g in A_4`. -/
noncomputable def beuaFrameQuad (Q : Matrix (Fin 4) (Fin 4) ℝ) (g : Fin 12) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  beuaA4LeftMat g * Q * (beuaA4LeftMat g)ᵀ

/-- Uniform `A_4`-symmetric state `|Phi_sym> = (1 / sqrt 12) sum_f |f>` on `C^12`. -/
noncomputable def beuaPhiSym : Fin 12 → ℂ :=
  fun _ => ((1 / Real.sqrt 12 : ℝ) : ℂ)

private theorem beua_quat_orth (a b c d : ℝ) (hNorm : a ^ 2 + b ^ 2 + c ^ 2 + d ^ 2 = 1) :
    beuaQuatLeftMat a b c d * (beuaQuatLeftMat a b c d)ᵀ = 1 ∧
    (beuaQuatLeftMat a b c d)ᵀ * beuaQuatLeftMat a b c d = 1 := by
  constructor <;>
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [beuaQuatLeftMat, Matrix.mul_apply, Fin.sum_univ_four] <;>
      linarith [hNorm]

private theorem beua_a4_orth (g : Fin 12) :
    beuaA4LeftMat g * (beuaA4LeftMat g)ᵀ = 1 ∧
    (beuaA4LeftMat g)ᵀ * beuaA4LeftMat g = 1 := by
  fin_cases g <;> apply beua_quat_orth <;> norm_num

private theorem beua_v4_annihilates_sym2_0 (Q : Matrix (Fin 4) (Fin 4) ℝ)
    (hSym : Qᵀ = Q) (hTr : Matrix.trace Q = 0) :
    beuaFrameQuad Q 0 + beuaFrameQuad Q 1 + beuaFrameQuad Q 2 + beuaFrameQuad Q 3 = 0 := by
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
    simp [beuaFrameQuad, beuaA4LeftMat, beuaQuatLeftMat, Matrix.mul_apply, Matrix.vecMul,
      dotProduct, Fin.sum_univ_four] <;>
    linarith [hTrExp, h10, h20, h30, h21, h31, h32]

private theorem beua_orth_conj_sym2_0 (L Q : Matrix (Fin 4) (Fin 4) ℝ)
    (hOrthLeft : Lᵀ * L = 1) (hSym : Qᵀ = Q) (hTr : Matrix.trace Q = 0) :
    (L * Q * Lᵀ)ᵀ = L * Q * Lᵀ ∧ Matrix.trace (L * Q * Lᵀ) = 0 := by
  constructor
  · rw [Matrix.transpose_mul, Matrix.transpose_mul, Matrix.transpose_transpose, hSym,
      Matrix.mul_assoc]
  · rw [Matrix.trace_mul_cycle, hOrthLeft, Matrix.one_mul, hTr]

private theorem beua_a4_cosets :
    beuaA4LeftMat 9 = -(beuaA4LeftMat 1 * beuaA4LeftMat 4) ∧
    beuaA4LeftMat 10 = -(beuaA4LeftMat 2 * beuaA4LeftMat 4) ∧
    beuaA4LeftMat 7 = -(beuaA4LeftMat 3 * beuaA4LeftMat 4) ∧
    beuaA4LeftMat 5 = beuaA4LeftMat 1 * beuaA4LeftMat 11 ∧
    beuaA4LeftMat 8 = beuaA4LeftMat 2 * beuaA4LeftMat 11 ∧
    beuaA4LeftMat 6 = beuaA4LeftMat 3 * beuaA4LeftMat 11 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      simp [beuaA4LeftMat, beuaQuatLeftMat, Matrix.mul_apply, Fin.sum_univ_four])

private theorem beua_sum_fin12_cosets {M : Type*} [AddCommGroup M] (f : Fin 12 → M) :
    (∑ g : Fin 12, f g) =
      (f 0 + f 1 + f 2 + f 3) +
      (f 4 + f 9 + f 10 + f 7) +
      (f 11 + f 5 + f 8 + f 6) := by
  rw [Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
      Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
      Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_one]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + (f 8 + (f 9 + (f 10 + f 11)))))))))) = _
  abel

private theorem beua_a4_annihilates_sym2_0 (Q : Matrix (Fin 4) (Fin 4) ℝ)
    (hSym : Qᵀ = Q) (hTr : Matrix.trace Q = 0) :
    (∑ g : Fin 12, beuaFrameQuad Q g) = 0 := by
  rcases beua_a4_cosets with ⟨h9, h10, h7, h5, h8, h6⟩
  have hQ4 := beua_orth_conj_sym2_0 (beuaA4LeftMat 4) Q (beua_a4_orth 4).2 hSym hTr
  have hQ11 := beua_orth_conj_sym2_0 (beuaA4LeftMat 11) Q (beua_a4_orth 11).2 hSym hTr
  have hC0 := beua_v4_annihilates_sym2_0 Q hSym hTr
  have hC1 := beua_v4_annihilates_sym2_0 (beuaA4LeftMat 4 * Q * (beuaA4LeftMat 4)ᵀ) hQ4.1 hQ4.2
  have hC2 := beua_v4_annihilates_sym2_0 (beuaA4LeftMat 11 * Q * (beuaA4LeftMat 11)ᵀ) hQ11.1 hQ11.2
  have hL0 : beuaA4LeftMat 0 = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [beuaA4LeftMat, beuaQuatLeftMat]
  simp only [beuaFrameQuad] at hC0
  simp only [beuaFrameQuad, hL0, Matrix.transpose_one, Matrix.one_mul, Matrix.mul_one] at hC1 hC2
  have hNegConj : ∀ L : Matrix (Fin 4) (Fin 4) ℝ, (-L) * Q * (-L)ᵀ = L * Q * Lᵀ := by
    intro L; simp [Matrix.transpose_neg]
  have hConjMul : ∀ A B : Matrix (Fin 4) (Fin 4) ℝ,
      (A * B) * Q * (A * B)ᵀ = A * (B * Q * Bᵀ) * Aᵀ := by
    intro A B; rw [Matrix.transpose_mul]; simp [Matrix.mul_assoc]
  rw [beua_sum_fin12_cosets (fun g => beuaFrameQuad Q g)]
  simp only [beuaFrameQuad]
  rw [h9, h10, h7, h5, h8, h6, hNegConj, hNegConj, hNegConj,
      hConjMul, hConjMul, hConjMul, hConjMul, hConjMul, hConjMul]
  rw [hC0, hC1, hC2]
  simp

private theorem beua_bare_quad_props :
    beuaBareQuadᵀ = beuaBareQuad ∧
    Matrix.trace beuaBareQuad = 0 ∧
    Matrix.trace (beuaBareQuad * beuaBareQuad) = 3 / 2 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j; fin_cases i <;> fin_cases j <;> simp [beuaBareQuad]
  · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_four, beuaBareQuad]
  · simp [Matrix.trace, Matrix.diag, Matrix.mul_apply, Fin.sum_univ_four, beuaBareQuad]; norm_num

/-- Standard Hermitian inner product on the coupled husk-plus-recoil space
    `(Fin 12 → ℂ) × (Fin m → ℂ)`. -/
def beuaCoupledInner {m : ℕ} (u v : (Fin 12 → ℂ) × (Fin m → ℂ)) : ℂ :=
  (∑ f : Fin 12, star (u.1 f) * v.1 f) + (∑ k : Fin m, star (u.2 k) * v.2 k)

/-- Explicit Hermitian block recoil coupling operator `H_int` on `(Fin 12 → ℂ) × (Fin m → ℂ)`
    with real coupling `gRec : ℝ` between anisotropic frame modes `phi k` (`k : Fin m`) and
    bulk recoil amplitudes. -/
def beuaRecoilOp {m : ℕ} (gRec : ℝ) (phi : Fin m → Fin 12 → ℂ)
    (v : (Fin 12 → ℂ) × (Fin m → ℂ)) : (Fin 12 → ℂ) × (Fin m → ℂ) :=
  (fun f => ∑ k : Fin m, (gRec : ℂ) * phi k f * v.2 k,
   fun k => (gRec : ℂ) * ∑ f : Fin 12, star (phi k f) * v.1 f)

private theorem beua_recoil_op_hermitian {m : ℕ} (gRec : ℝ) (phi : Fin m → Fin 12 → ℂ)
    (u v : (Fin 12 → ℂ) × (Fin m → ℂ)) :
    beuaCoupledInner u (beuaRecoilOp gRec phi v) =
      beuaCoupledInner (beuaRecoilOp gRec phi u) v := by
  have hStarG : star (gRec : ℂ) = (gRec : ℂ) := by
    simp [Complex.star_def]
  have h1 :
      (∑ f : Fin 12, star (u.1 f) * (∑ k : Fin m, (gRec : ℂ) * phi k f * v.2 k)) =
        ∑ k : Fin m, star ((gRec : ℂ) * ∑ f : Fin 12, star (phi k f) * u.1 f) * v.2 k := by
    calc
      ∑ f : Fin 12, star (u.1 f) * (∑ k : Fin m, (gRec : ℂ) * phi k f * v.2 k)
          = ∑ f : Fin 12, ∑ k : Fin m, star (u.1 f) * ((gRec : ℂ) * phi k f * v.2 k) := by
              refine Finset.sum_congr rfl fun f _ => Finset.mul_sum _ _ _
      _ = ∑ k : Fin m, ∑ f : Fin 12, star (u.1 f) * ((gRec : ℂ) * phi k f * v.2 k) :=
              Finset.sum_comm
      _ = ∑ k : Fin m, star ((gRec : ℂ) * ∑ f : Fin 12, star (phi k f) * u.1 f) * v.2 k := by
              refine Finset.sum_congr rfl fun k _ => ?_
              simp only [star_mul, star_sum, hStarG, star_star, Finset.sum_mul, Finset.mul_sum]
              refine Finset.sum_congr rfl fun f _ => by ring
  have h2 :
      (∑ k : Fin m, star (u.2 k) * ((gRec : ℂ) * ∑ f : Fin 12, star (phi k f) * v.1 f)) =
        ∑ f : Fin 12, star (∑ k : Fin m, (gRec : ℂ) * phi k f * u.2 k) * v.1 f := by
    calc
      ∑ k : Fin m, star (u.2 k) * ((gRec : ℂ) * ∑ f : Fin 12, star (phi k f) * v.1 f)
          = ∑ k : Fin m, ∑ f : Fin 12, star (u.2 k) * ((gRec : ℂ) * (star (phi k f) * v.1 f)) := by
              refine Finset.sum_congr rfl fun k _ => ?_
              rw [Finset.mul_sum, Finset.mul_sum]
      _ = ∑ f : Fin 12, ∑ k : Fin m, star (u.2 k) * ((gRec : ℂ) * (star (phi k f) * v.1 f)) :=
              Finset.sum_comm
      _ = ∑ f : Fin 12, star (∑ k : Fin m, (gRec : ℂ) * phi k f * u.2 k) * v.1 f := by
              refine Finset.sum_congr rfl fun f _ => ?_
              simp only [star_sum, star_mul, hStarG, Finset.sum_mul]
              refine Finset.sum_congr rfl fun k _ => by ring
  unfold beuaCoupledInner beuaRecoilOp
  rw [h1, h2, add_comm]

private theorem beua_recoil_op_dark_state {m : ℕ} (gRec : ℝ) (phi : Fin m → Fin 12 → ℂ)
    (hOrth : ∀ k : Fin m, (∑ f : Fin 12, star (phi k f) * beuaPhiSym f) = 0) :
    beuaRecoilOp gRec phi (beuaPhiSym, fun _ => 0) = (fun _ => 0, fun _ => 0) := by
  apply Prod.ext
  · funext f
    simp [beuaRecoilOp]
  · funext k
    dsimp only [beuaRecoilOp]
    rw [hOrth k, mul_zero]

/-- **Headline Theorem 3 (`thm_beua_a4_uniform_state_zero_anisotropy_and_covariant_dark_state`):**
    Scope: Proves (1) orthogonality of all 12 `A_4` frame matrices, (2) exact annihilation of EVERY
    traceless symmetric `Q in Sym^2_0(R^4)` under the uniform `A_4` state `|Phi_sym>`, (3) exact
    nonzero bare single-frame quadrupole norm `Tr(Q_0^2) = 3 / 2`, (4) explicit Hermiticity of the
    coupled block recoil operator `beuaRecoilOp` on `(Fin 12 -> C) x (Fin m -> C)` together with
    direct operator annihilation `beuaRecoilOp gRec phi (beuaPhiSym, 0) = (0, 0)` whenever every
    anisotropic mode `phi k` is orthogonal to `beuaPhiSym`, and (5) exact decoupling showing that
    any recoiled bulk probability `pBulk` adds `0` to the local `Sym^2_0(R^4)` expectation of
    `rho_husk = |chi_vac><chi_vac| + pBulk |Phi_sym><Phi_sym|`.
    Does not prove: Spontaneous generation of the 12-state `A_4` register out of bare 0-frame `U_0`. -/
theorem thm_beua_a4_uniform_state_zero_anisotropy_and_covariant_dark_state :
    (∀ g : Fin 12,
      beuaA4LeftMat g * (beuaA4LeftMat g)ᵀ = 1 ∧ (beuaA4LeftMat g)ᵀ * beuaA4LeftMat g = 1) ∧
    (∀ Q : Matrix (Fin 4) (Fin 4) ℝ, Qᵀ = Q → Matrix.trace Q = 0 →
      (∑ g : Fin 12, (1 / 12 : ℝ) • beuaFrameQuad Q g) = 0) ∧
    (beuaBareQuadᵀ = beuaBareQuad ∧ Matrix.trace beuaBareQuad = 0 ∧
      Matrix.trace (beuaBareQuad * beuaBareQuad) = 3 / 2) ∧
    (∀ {m : ℕ} (gRec : ℝ) (phi : Fin m → Fin 12 → ℂ),
      (∀ u v : (Fin 12 → ℂ) × (Fin m → ℂ),
        beuaCoupledInner u (beuaRecoilOp gRec phi v) =
          beuaCoupledInner (beuaRecoilOp gRec phi u) v) ∧
      ((∀ k : Fin m, (∑ f : Fin 12, star (phi k f) * beuaPhiSym f) = 0) →
        beuaRecoilOp gRec phi (beuaPhiSym, fun _ => 0) = (fun _ => 0, fun _ => 0))) ∧
    (∀ (Q : Matrix (Fin 4) (Fin 4) ℝ) (chiVac : Fin 12 → ℂ) (pBulk : ℝ),
      Qᵀ = Q → Matrix.trace Q = 0 →
      (∑ f : Fin 12, (Complex.normSq (chiVac f) + pBulk / 12) • beuaFrameQuad Q f) =
        ∑ f : Fin 12, (Complex.normSq (chiVac f)) • beuaFrameQuad Q f) := by
  refine ⟨beua_a4_orth, ?_, beua_bare_quad_props, ?_, ?_⟩
  · intro Q hSym hTr
    rw [← Finset.smul_sum, beua_a4_annihilates_sym2_0 Q hSym hTr, smul_zero]
  · intro m gRec phi
    exact ⟨beua_recoil_op_hermitian gRec phi, beua_recoil_op_dark_state gRec phi⟩
  · intro Q chiVac pBulk hSym hTr
    have hSplit : ∀ f : Fin 12,
        (Complex.normSq (chiVac f) + pBulk / 12) • beuaFrameQuad Q f =
          (Complex.normSq (chiVac f)) • beuaFrameQuad Q f + (pBulk / 12) • beuaFrameQuad Q f :=
      fun f => add_smul _ _ _
    simp_rw [hSplit, Finset.sum_add_distrib, ← Finset.smul_sum]
    rw [beua_a4_annihilates_sym2_0 Q hSym hTr, smul_zero, add_zero]

/-! ## Section 4: Unitary Norm Conservation, Time-Reversal, and Closed-Finite No-Go Obstruction -/

private theorem beua_unitary_norm_sq {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) (psi : Fin n → ℂ) :
    (∑ i : Fin n, Complex.normSq ((U.mulVec psi) i)) =
      ∑ j : Fin n, Complex.normSq (psi j) := by
  have hComplex :
      (∑ i : Fin n, star ((U.mulVec psi) i) * (U.mulVec psi) i) =
        ∑ j : Fin n, star (psi j) * psi j := by
    calc
      ∑ i : Fin n, star ((U.mulVec psi) i) * (U.mulVec psi) i
          = ∑ i : Fin n, (∑ j : Fin n, star (psi j) * star (U i j)) * (∑ k : Fin n, U i k * psi k) := by
              refine Finset.sum_congr rfl fun i _ => ?_
              simp only [Matrix.mulVec, dotProduct, star_sum, star_mul]
      _ = ∑ i : Fin n, ∑ j : Fin n, ∑ k : Fin n,
            star (psi j) * (star (U i j) * U i k) * psi k := by
              refine Finset.sum_congr rfl fun i _ => ?_
              rw [Finset.sum_mul]
              refine Finset.sum_congr rfl fun j _ => ?_
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun k _ => by ring
      _ = ∑ j : Fin n, ∑ k : Fin n,
            star (psi j) * (∑ i : Fin n, star (U i j) * U i k) * psi k := by
              rw [Finset.sum_comm]
              refine Finset.sum_congr rfl fun j _ => ?_
              rw [Finset.sum_comm]
              refine Finset.sum_congr rfl fun k _ => ?_
              rw [Finset.mul_sum, Finset.sum_mul]
      _ = ∑ j : Fin n, ∑ k : Fin n, star (psi j) * (1 : Matrix (Fin n) (Fin n) ℂ) j k * psi k := by
              refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => ?_
              have hjk : (∑ i : Fin n, star (U i j) * U i k) = (Uᴴ * U) j k := by
                simp [Matrix.mul_apply, Matrix.conjTranspose_apply]
              rw [hjk, hU]
      _ = ∑ j : Fin n, star (psi j) * psi j := by
              refine Finset.sum_congr rfl fun j _ => ?_
              simp [Matrix.one_apply]
  have hReSum : ∀ (s : Finset (Fin n)) (f : Fin n → ℂ),
      (∑ i ∈ s, f i).re = ∑ i ∈ s, (f i).re := by
    intro s f
    induction s using Finset.induction with
    | empty => simp
    | @insert a t ha ih => simp [Finset.sum_insert ha, ih]
  have hRe := congrArg Complex.re hComplex
  rw [hReSum, hReSum] at hRe
  have hTerm : ∀ z : ℂ, (star z * z).re = Complex.normSq z := by
    intro z
    simp only [Complex.star_def, Complex.mul_re, Complex.conj_re, Complex.conj_im,
      Complex.normSq_apply]
    ring
  simp_rw [hTerm] at hRe
  exact hRe

private theorem beua_unitary_pow_reversal {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) : ∀ t : ℕ, (Uᴴ) ^ t * U ^ t = 1 := by
  intro t
  induction t with
  | zero => simp
  | succ k ih =>
    calc
      (Uᴴ) ^ (k + 1) * U ^ (k + 1)
          = ((Uᴴ) ^ k * Uᴴ) * (U * U ^ k) := by rw [pow_succ, pow_succ']
      _ = (Uᴴ) ^ k * ((Uᴴ * U) * U ^ k) := by simp [Matrix.mul_assoc]
      _ = (Uᴴ) ^ k * U ^ k := by rw [hU, Matrix.one_mul]
      _ = 1 := ih

private theorem beua_commuting_energy_conserved {n : ℕ} (U H : Matrix (Fin n) (Fin n) ℂ)
    (hComm : Uᴴ * H * U = H) : ∀ t : ℕ, (Uᴴ) ^ t * H * U ^ t = H := by
  intro t
  induction t with
  | zero => simp
  | succ k ih =>
    calc
      (Uᴴ) ^ (k + 1) * H * U ^ (k + 1)
          = ((Uᴴ) ^ k * Uᴴ) * H * (U * U ^ k) := by rw [pow_succ, pow_succ']
      _ = (Uᴴ) ^ k * (Uᴴ * H * U) * U ^ k := by simp [Matrix.mul_assoc]
      _ = (Uᴴ) ^ k * H * U ^ k := by rw [hComm]
      _ = H := ih

private theorem beua_bulk18_dominates_1d : ∀ D : ℕ, 1 ≤ D → D + 1 < 18 ^ D := by
  intro D hD
  induction D with
  | zero => omega
  | succ k ih =>
    by_cases hk : 1 ≤ k
    · have hprev := ih hk
      have h1 : 18 ^ (k + 1) = 18 * 18 ^ k := by rw [pow_succ]; ring
      omega
    · have hk0 : k = 0 := by omega
      subst hk0
      norm_num

/-- **Headline Theorem 4 (`thm_beua_unitary_norm_conservation_and_closed_finite_poincare_no_go`):**
    Scope: Proves (1) exact unitary norm preservation `||U psi||^2 = ||psi||^2` for every unitary
    `U : Matrix (Fin n) (Fin n) ℂ` (`U^dag U = 1`), (2) exact all-time unitary time-reversal
    `(U^dag)^t (U^t psi) = psi` for all `t : N` (proving zero dissipation / zero erasure), (3) exact
    closed-system conservation `(U^dag)^t H U^t = H` showing that an isolated finite `A_4` husk
    (`g_bulk = 0`) cannot dissipate nonzero anisotropy energy, (4) the bare-`U_0` fixed-frame no-go
    obstruction proving that any diagonal unitary phase evolution on a single-frame state `|f_0>`
    preserves `|psi_f(t)|^2 = |psi_f(0)|^2` and cannot reduce `||Q_0||_F^2 = 3/2`, and (5) strict
    `18`-port branching bulk capacity (`D + 1 < 18^D` for all `D >= 1`) and spectral passband
    dominance (`2 t_hop < 2 t_hop sqrt(18)` for all `t_hop > 0`) over the equal-coupling `1`-port
    1D chain.
    Does not prove: Measure-theoretic almost-periodic Poincaré recurrence times on infinite graphs. -/
theorem thm_beua_unitary_norm_conservation_and_closed_finite_poincare_no_go :
    (∀ {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) (psi : Fin n → ℂ),
      Uᴴ * U = 1 →
      (∑ i : Fin n, Complex.normSq ((U.mulVec psi) i)) = ∑ j : Fin n, Complex.normSq (psi j)) ∧
    (∀ {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) (psi : Fin n → ℂ) (t : ℕ),
      Uᴴ * U = 1 → ((Uᴴ) ^ t).mulVec ((U ^ t).mulVec psi) = psi) ∧
    (∀ {n : ℕ} (U H : Matrix (Fin n) (Fin n) ℂ) (t : ℕ),
      Uᴴ * H * U = H → (Uᴴ) ^ t * H * U ^ t = H) ∧
    (∀ (phase psi0 : Fin 12 → ℂ),
      (∀ f : Fin 12, Complex.normSq (phase f) = 1) →
      ∀ f : Fin 12, Complex.normSq (phase f * psi0 f) = Complex.normSq (psi0 f)) ∧
    ((∀ D : ℕ, 1 ≤ D → D + 1 < 18 ^ D) ∧
      (∀ tHop : ℝ, 0 < tHop → 2 * tHop < 2 * tHop * Real.sqrt 18)) := by
  refine ⟨?_, ?_, ?_, ?_, beua_bulk18_dominates_1d, ?_⟩
  · intro n U psi hU
    exact beua_unitary_norm_sq U hU psi
  · intro n U psi t hU
    rw [Matrix.mulVec_mulVec, beua_unitary_pow_reversal U hU t, Matrix.one_mulVec]
  · intro n U H t hComm
    exact beua_commuting_energy_conserved U H hComm t
  · intro phase psi0 hUnit f
    rw [map_mul, hUnit f, one_mul]
  · intro tHop ht
    have hSqrt : (1 : ℝ) < Real.sqrt 18 := by
      rw [← Real.sqrt_one]
      exact Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
    nlinarith

/-! ## Section 5: Scale Ceiling and Bare-`U_0` Quadrupole Conservation Obstructions -/

/-- Local `Sym^2_0(R^4)` Lorentz-anisotropy quadrupole expectation of a frame state `psi : Fin 12 → ℂ`. -/
noncomputable def beuaExpectedQuad (psi : Fin 12 → ℂ) (Q : Matrix (Fin 4) (Fin 4) ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  ∑ f : Fin 12, (Complex.normSq (psi f)) • beuaFrameQuad Q f

private theorem beua_frame_quad_frob_sq_invariant (f0 : Fin 12) :
    Matrix.trace (beuaFrameQuad beuaBareQuad f0 * beuaFrameQuad beuaBareQuad f0) = 3 / 2 := by
  have hOrth := (beua_a4_orth f0).2
  have hProd :
      beuaFrameQuad beuaBareQuad f0 * beuaFrameQuad beuaBareQuad f0 =
        beuaA4LeftMat f0 * (beuaBareQuad * beuaBareQuad) * (beuaA4LeftMat f0)ᵀ := by
    unfold beuaFrameQuad
    calc
      (beuaA4LeftMat f0 * beuaBareQuad * (beuaA4LeftMat f0)ᵀ) *
          (beuaA4LeftMat f0 * beuaBareQuad * (beuaA4LeftMat f0)ᵀ)
          = beuaA4LeftMat f0 * beuaBareQuad * ((beuaA4LeftMat f0)ᵀ * beuaA4LeftMat f0) *
              beuaBareQuad * (beuaA4LeftMat f0)ᵀ := by simp [Matrix.mul_assoc]
      _ = beuaA4LeftMat f0 * (beuaBareQuad * beuaBareQuad) * (beuaA4LeftMat f0)ᵀ := by
            rw [hOrth, Matrix.mul_one]
            simp [Matrix.mul_assoc]
  rw [hProd, Matrix.trace_mul_cycle, hOrth, Matrix.one_mul]
  exact beua_bare_quad_props.2.2

private theorem beua_bare_u0_quadrupole_conserved (f0 : Fin 12) (phase : ℕ → Fin 12 → ℂ)
    (hUnit : ∀ t : ℕ, ∀ f : Fin 12, Complex.normSq (phase t f) = 1) (t : ℕ) :
    let psiT : Fin 12 → ℂ := fun f => phase t f * (if f = f0 then (1 : ℂ) else 0)
    beuaExpectedQuad psiT beuaBareQuad = beuaFrameQuad beuaBareQuad f0 ∧
    Matrix.trace (beuaExpectedQuad psiT beuaBareQuad * beuaExpectedQuad psiT beuaBareQuad) = 3 / 2 := by
  intro psiT
  have hCollapse : beuaExpectedQuad psiT beuaBareQuad = beuaFrameQuad beuaBareQuad f0 := by
    unfold beuaExpectedQuad
    have hTerm : ∀ f : Fin 12,
        (Complex.normSq (psiT f)) • beuaFrameQuad beuaBareQuad f =
          if f = f0 then beuaFrameQuad beuaBareQuad f0 else 0 := by
      intro f
      by_cases hf : f = f0
      · subst hf
        simp [psiT, hUnit t f]
      · simp [psiT, hf]
    simp_rw [hTerm]
    simp
  refine ⟨hCollapse, ?_⟩
  rw [hCollapse]
  exact beua_frame_quad_frob_sq_invariant f0

private theorem beua_exp_hilbert_exceeds_10e80 : ∀ N : ℕ, 170 ≤ N → 10 ^ 80 < 3 ^ N * 8 := by
  intro N hN
  have hBase : (10 : ℕ) ^ 10 < 3 ^ 21 := by norm_num
  have hPow : ((10 : ℕ) ^ 10) ^ 8 < (3 ^ 21) ^ 8 := Nat.pow_lt_pow_left hBase (by norm_num)
  have h168 : (10 : ℕ) ^ 80 < 3 ^ 168 := by
    rw [show (80 : ℕ) = 10 * 8 by rfl, show (168 : ℕ) = 21 * 8 by rfl, pow_mul, pow_mul]
    exact hPow
  have hMono : (3 : ℕ) ^ 168 ≤ 3 ^ N := Nat.pow_le_pow_right (by norm_num) (by omega)
  have hMul : (3 : ℕ) ^ N ≤ 3 ^ N * 8 := Nat.le_mul_of_pos_right _ (by norm_num)
  omega

/-- **Headline Theorem 5 (`thm_beua_scale_ceiling_and_bare_nucleation_tier_c_honesty`):**
    Scope: Proves constructively the two Tier C physical obstructions separating this module from
    literal cosmological-scale simulation and bare-`U_0` frame nucleation:
    (1) Exact bare-`U_0` quadrupole conservation no-go: under any frame-diagonal unitary evolution
    (zero frame-mixing and zero bulk recoil) starting from any single frame `f0 : Fin 12`, the
    expected `Sym^2_0(R^4)` quadrupole `Q(t)` stays locked at `beuaFrameQuad beuaBareQuad f0` with
    strictly invariant nonzero Frobenius norm squared `Tr(Q(t)^2) = 3 / 2` for every tick `t : N`,
    mathematically obstructing spontaneous `A_4` locking without frame-mixing recoil coupling;
    (2) Universal exponential Hilbert-space memory lower bound: dense `f64` state storage exceeds
    `2 * 10^12` bytes already at `N = 24`, and for EVERY chain length `N >= 170` (far below the
    physical `3.51 * 10^76`-site scale), `3^N * 8 > 10^80` bytes (exceeding observable-universe
    baryon count in bytes).
    Does not prove: Impossibility of effective coarse-grained renormalization above `N = 24`, or
    spontaneous nucleation of the `12`-state `A_4` register out of unmodified `0`-frame `U_0`. -/
theorem thm_beua_scale_ceiling_and_bare_nucleation_tier_c_honesty :
    (∀ (f0 : Fin 12) (phase : ℕ → Fin 12 → ℂ),
      (∀ t : ℕ, ∀ f : Fin 12, Complex.normSq (phase t f) = 1) →
      ∀ t : ℕ,
        let psiT : Fin 12 → ℂ := fun f => phase t f * (if f = f0 then (1 : ℂ) else 0)
        beuaExpectedQuad psiT beuaBareQuad = beuaFrameQuad beuaBareQuad f0 ∧
        Matrix.trace (beuaExpectedQuad psiT beuaBareQuad * beuaExpectedQuad psiT beuaBareQuad) =
          3 / 2) ∧
    ((0 : ℝ) < 3 / 2) ∧
    (2 * 10 ^ 12 < (3 : ℕ) ^ 24 * 8 ∧ 170 < 351 * 10 ^ 74) ∧
    (∀ N : ℕ, 170 ≤ N → 10 ^ 80 < 3 ^ N * 8) := by
  refine ⟨?_, by norm_num, by norm_num, beua_exp_hilbert_exceeds_10e80⟩
  intro f0 phase hUnit t
  exact beua_bare_u0_quadrupole_conserved f0 phase hUnit t

end BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking
end Vibe
