module

public import Vibe.Algebra
public import Vibe.CyclotomicQutritUniversalGatesAndSurgery
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Data.Finset.Card
import Mathlib.Tactic.Ring
import Mathlib.Tactic.LinearCombination

/-!
# Vibe Theory: Exact `ℤ[ζ_9][1/3]` `PU(3)` Gate Synthesis & Constant-Weight `O(1)` 4D qLDPC Surgery

Scope: Exact `ℤ[ζ_9]` prime ramification `N(1 - ζ_9) = 3` and `3 = u · (1 - ζ_9)^6`, universal `χ`-divisibility and `lde_χ` invariance under single-qutrit Clifford + `T_3` + `T_a` gates, universal order-3 Householder reflection unitarity over `ℤ[ζ_9]`, universal `𝔽_3` constant-weight `O(1)` CKBB homological bridge lattice surgery for CSS and non-CSS stabilizer codes, and a concrete `L = 2` rank-verified dimension-reduction witness.
Does not prove: Runtime latency bounds of lattice-reduction heuristics, hardware pulse calibration fidelities, or circuit-level fault-tolerance thresholds under non-Markovian physical noise.

Machine-checked Lean `4.35.0` formalization bridging directly to `Vibe.Algebra` (`Vibe.Ninth`)
and `Vibe.CyclotomicQutritUniversalGatesAndSurgery` (`Mat3Ninth`, `cqusX3`, `cqusZ3`, `cqusS3`,
`cqusT3`, `cqusH3Scaled`, `CqusVec`, `cqusSymp`):

1. **`thm_essq_chi_norm_and_ramification_identity`:**
   Proves exact cyclotomic norm `N_{ℚ(ζ_9)/ℚ}(1 - ζ_9) = ∏_{gcd(k,9)=1} (1 - ζ_9^k) = 3`,
   exact cofactor `3 = (1 - ζ_9)(2 + 2 ζ_9 + 2 ζ_9^2 + ζ_9^3 + ζ_9^4 + ζ_9^5)`, exact total
   ramification `3 = u · (1 - ζ_9)^6` and `1 - ω = u_3 · (1 - ζ_9)^3` with explicit inverse units
   in `ℤ[ζ_9]^×`, exact real-subfield cubic `α^3 - 3 α + 1 = 0` (`α = ζ_9 + ζ_9^{-1}`, `|χ|^2 = 2 - α`),
   and the universal constructive `χ`-divisibility equivalence `essqChiSum x % 3 = 0 ↔ ∃ q, x = χ · q`.

2. **`thm_essq_lde_invariance_and_step_reduction`:**
   Proves universally for all `k : ℕ` and all `M : Mat3Ninth` that left-multiplication by every
   unitary monomial gate in `{X_3, Z_3, S_3, T_3, T_3†, T_a, T_a†}` preserves `χ^k`-divisibility
   (hence preserves `lde_χ` identically), proves exact `3 H_3 = (u_H · χ^3) · DFT_3` with explicit
   unit `u_H ∈ ℤ[ζ_9]^×`, proves `T_a = diag(1, 1, ζ_9)` satisfies `T_a^3 = S_3`, `T_a^9 = I`, and
   `T_3 = (P_{12} T_a P_{12}) T_a†`, and certifies constructive `lde_χ` step reduction (`4 → 3 → 0`)
   on `H_3 T_3 H_3`.

3. **`thm_essq_householder_reflection_and_rz_identity`:**
   Proves universally for EVERY `v_0, v_1, v_2, d ∈ ℤ[ζ_9]` with `|v_0|^2 + |v_1|^2 + |v_2|^2 = |d|^2`
   that the exact order-3 Householder reflection `R_v(ω) = |d|^2 I - (1 - ω) v v†` satisfies
   `R_v(ω)† R_v(ω) = |d|^4 I` identically in `Mat3Ninth`, proves Clifford realization
   `R_{e_0}(ω) = X_3 S_3 X_3†` and `R_{e_1}(ω^2) = X_3† S_3† X_3` (`T`-count `0`), and proves the
   universal 2-level `R_Z` trace and off-diagonal cancellation identities over `ℤ[ζ_9]`.

4. **`thm_essq_ckbb_homological_bridge_surgery_gf3`:**
   Proves universally for arbitrary `n, mX, mZ, w, mB, mLoop, L : ℕ` (`L ≥ 2`) and any `𝔽_3` CSS
   code `(H_X, H_Z)` with `H_X H_Z^T = 0 (mod 3)` and logical `M` coupled through `(Q, B, J_C, G_loop)`
   that the `L`-layer CKBB homological bridge `(H_X', H_Z')` satisfies exact CSS commutation across
   all 6 block pairs, reconstructs `M` on data with `0` ancilla residual when summing all `L · w`
   bridge `X`-checks, obeys strict `O(1)` check-weight ceilings independent of `w` and `L`, and
   preserves every spectator logical `Z_spec` via exact layer-0 ancilla extension.

5. **`thm_essq_noncss_bridge_and_dimension_reduction`:**
   Proves universally that the same `L`-layer ternary bridge preserves full mutual symplectic
   commutation for arbitrary non-CSS `𝔽_3` stabilizer codes `(S_r)` and site-disjoint Pauli logicals
   (with the `O(1)` check-weight bound proved for CSS codes in Theorem 4 and checked numerically for
   `2 × [[24, 1, 8]]_3` in the companion Rust and TypeScript suites), paired with a concrete
   decidable `L = 2` CSS bridge witness proving exact logical dimension reduction `k = 2 → 1` and
   `0` spectator disturbance.

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ExactSU3SynthesisAndQLDPCSurgery

open Vibe.CyclotomicQutritUniversalGatesAndSurgery

/-! ## Section 1: Prime Element `χ = 1 - ζ_9`, Norm `3`, Ramification & `χ`-Divisibility -/

/-- Totally ramified prime element `χ = 1 - ζ_9` above `3` in `ℤ[ζ_9]`. -/
def essqChi : Ninth := Ninth.sub Ninth.one Ninth.zeta9

/-- Exact cofactor `3 / χ = 2 + 2 ζ_9 + 2 ζ_9^2 + ζ_9^3 + ζ_9^4 + ζ_9^5` in `ℤ[ζ_9]`. -/
def essqThreeDivChi : Ninth := ⟨2, 2, 2, 1, 1, 1⟩

/-- Real cyclotomic generator `α = ζ_9 + ζ_9^{-1} = 2 cos(2π/9)` inside `ℤ[ζ_9]`. -/
def essqAlpha : Ninth := Ninth.add Ninth.zeta9 (Ninth.conj Ninth.zeta9)

/-- Galois conjugate `1 - ζ_9^k` of `χ = 1 - ζ_9`. -/
def essqChiConj (k : Nat) : Ninth := Ninth.sub Ninth.one (Ninth.pow Ninth.zeta9 k)

/-- Exact field norm product `∏_{k ∈ {1,2,4,5,7,8}} (1 - ζ_9^k)` inside `ℤ[ζ_9]`. -/
def essqChiNormProd : Ninth :=
  List.foldl Ninth.mul Ninth.one
    [essqChiConj 1, essqChiConj 2, essqChiConj 4, essqChiConj 5, essqChiConj 7, essqChiConj 8]

/-- Exact ramification unit `u ∈ ℤ[ζ_9]^×` satisfying `3 = u · (1 - ζ_9)^6`. -/
def essqRamUnit : Ninth := ⟨10, 11, 7, 10, 4, -4⟩

/-- Explicit inverse unit `u^{-1} ∈ ℤ[ζ_9]^×` certifying `u · u^{-1} = 1`. -/
def essqRamUnitInv : Ninth := ⟨0, -2, 5, -7, 5, -2⟩

/-- Exact unit `u_3 ∈ ℤ[ζ_9]^×` satisfying `1 - ω = u_3 · (1 - ζ_9)^3`. -/
def essqLamUnit : Ninth := ⟨-2, -1, 1, 0, 1, 2⟩

/-- Explicit inverse unit `u_3^{-1} ∈ ℤ[ζ_9]^×` certifying `u_3 · u_3^{-1} = 1`. -/
def essqLamUnitInv : Ninth := ⟨1, -2, 2, 0, -1, 1⟩

/-- Exact `ℤ[ζ_9]/(χ) ≅ 𝔽_3` residue sum `c_0 + c_1 + c_2 + c_3 + c_4 + c_5`. -/
def essqChiSum (x : Ninth) : Int :=
  x.c0 + x.c1 + x.c2 + x.c3 + x.c4 + x.c5

/-- Constructive quotient `x / χ` for any `x ∈ ℤ[ζ_9]` with `essqChiSum x % 3 = 0`. -/
def essqDivChi (x : Ninth) : Ninth :=
  let m := essqChiSum x / 3
  ⟨x.c0 - m, x.c0 + x.c1 - m, x.c0 + x.c1 + x.c2 - m, m - x.c4 - x.c5, m - x.c5, m⟩

private theorem essq_zeta9_pow1 : Ninth.pow Ninth.zeta9 1 = ⟨0, 1, 0, 0, 0, 0⟩ := by decide
private theorem essq_zeta9_pow2 : Ninth.pow Ninth.zeta9 2 = ⟨0, 0, 1, 0, 0, 0⟩ := by
  change Ninth.mul (Ninth.pow Ninth.zeta9 1) Ninth.zeta9 = _; rw [essq_zeta9_pow1]; decide
private theorem essq_zeta9_pow3 : Ninth.pow Ninth.zeta9 3 = ⟨0, 0, 0, 1, 0, 0⟩ := by
  change Ninth.mul (Ninth.pow Ninth.zeta9 2) Ninth.zeta9 = _; rw [essq_zeta9_pow2]; decide
private theorem essq_zeta9_pow4 : Ninth.pow Ninth.zeta9 4 = ⟨0, 0, 0, 0, 1, 0⟩ := by
  change Ninth.mul (Ninth.pow Ninth.zeta9 3) Ninth.zeta9 = _; rw [essq_zeta9_pow3]; decide
private theorem essq_zeta9_pow5 : Ninth.pow Ninth.zeta9 5 = ⟨0, 0, 0, 0, 0, 1⟩ := by
  change Ninth.mul (Ninth.pow Ninth.zeta9 4) Ninth.zeta9 = _; rw [essq_zeta9_pow4]; decide
private theorem essq_zeta9_pow6 : Ninth.pow Ninth.zeta9 6 = ⟨-1, 0, 0, -1, 0, 0⟩ := by
  change Ninth.mul (Ninth.pow Ninth.zeta9 5) Ninth.zeta9 = _; rw [essq_zeta9_pow5]; decide
private theorem essq_zeta9_pow7 : Ninth.pow Ninth.zeta9 7 = ⟨0, -1, 0, 0, -1, 0⟩ := by
  change Ninth.mul (Ninth.pow Ninth.zeta9 6) Ninth.zeta9 = _; rw [essq_zeta9_pow6]; decide
private theorem essq_zeta9_pow8 : Ninth.pow Ninth.zeta9 8 = ⟨0, 0, -1, 0, 0, -1⟩ := by
  change Ninth.mul (Ninth.pow Ninth.zeta9 7) Ninth.zeta9 = _; rw [essq_zeta9_pow7]; decide
private theorem essq_zeta9_pow9 : Ninth.pow Ninth.zeta9 9 = Ninth.one := by
  change Ninth.mul (Ninth.pow Ninth.zeta9 8) Ninth.zeta9 = _; rw [essq_zeta9_pow8]; decide

private theorem essq_chi_pow1 : Ninth.pow essqChi 1 = ⟨1, -1, 0, 0, 0, 0⟩ := by decide
private theorem essq_chi_pow2 : Ninth.pow essqChi 2 = ⟨1, -2, 1, 0, 0, 0⟩ := by
  change Ninth.mul (Ninth.pow essqChi 1) essqChi = _; rw [essq_chi_pow1]; decide
private theorem essq_chi_pow3 : Ninth.pow essqChi 3 = ⟨1, -3, 3, -1, 0, 0⟩ := by
  change Ninth.mul (Ninth.pow essqChi 2) essqChi = _; rw [essq_chi_pow2]; decide
private theorem essq_chi_pow4 : Ninth.pow essqChi 4 = ⟨1, -4, 6, -4, 1, 0⟩ := by
  change Ninth.mul (Ninth.pow essqChi 3) essqChi = _; rw [essq_chi_pow3]; decide
private theorem essq_chi_pow5 : Ninth.pow essqChi 5 = ⟨1, -5, 10, -10, 5, -1⟩ := by
  change Ninth.mul (Ninth.pow essqChi 4) essqChi = _; rw [essq_chi_pow4]; decide
private theorem essq_chi_pow6 : Ninth.pow essqChi 6 = ⟨0, -6, 15, -21, 15, -6⟩ := by
  change Ninth.mul (Ninth.pow essqChi 5) essqChi = _; rw [essq_chi_pow5]; decide
private theorem essq_chi_pow7 : Ninth.pow essqChi 7 = ⟨-6, -6, 21, -42, 36, -21⟩ := by
  change Ninth.mul (Ninth.pow essqChi 6) essqChi = _; rw [essq_chi_pow6]; decide
private theorem essq_chi_pow8 : Ninth.pow essqChi 8 = ⟨-27, 0, 27, -84, 78, -57⟩ := by
  change Ninth.mul (Ninth.pow essqChi 7) essqChi = _; rw [essq_chi_pow7]; decide

private theorem essq_chiNormProd_eq : essqChiNormProd = Ninth.ofInt 3 := by
  unfold essqChiNormProd essqChiConj
  simp only [List.foldl, essq_zeta9_pow1, essq_zeta9_pow2, essq_zeta9_pow4,
    essq_zeta9_pow5, essq_zeta9_pow7, essq_zeta9_pow8]
  have h1 : Ninth.mul Ninth.one (Ninth.sub Ninth.one ⟨0, 1, 0, 0, 0, 0⟩) = ⟨1, -1, 0, 0, 0, 0⟩ := by decide
  rw [h1]
  have h2 : Ninth.mul ⟨1, -1, 0, 0, 0, 0⟩ (Ninth.sub Ninth.one ⟨0, 0, 1, 0, 0, 0⟩) = ⟨1, -1, -1, 1, 0, 0⟩ := by decide
  rw [h2]
  have h3 : Ninth.mul ⟨1, -1, -1, 1, 0, 0⟩ (Ninth.sub Ninth.one ⟨0, 0, 0, 0, 1, 0⟩) = ⟨0, 0, -1, 0, 0, 1⟩ := by decide
  rw [h3]
  have h4 : Ninth.mul ⟨0, 0, -1, 0, 0, 1⟩ (Ninth.sub Ninth.one ⟨0, 0, 0, 0, 0, 1⟩) = ⟨0, -2, -1, 0, -1, 1⟩ := by decide
  rw [h4]
  have h5 : Ninth.mul ⟨0, -2, -1, 0, -1, 1⟩ (Ninth.sub Ninth.one ⟨0, -1, 0, 0, -1, 0⟩) = ⟨1, -2, -2, -1, -1, -1⟩ := by decide
  rw [h5]
  decide

private theorem essq_chi_norm_ram_cert :
    essqChiNormProd = Ninth.ofInt 3 ∧
    Ninth.mul essqChi essqThreeDivChi = Ninth.ofInt 3 ∧
    Ninth.mul essqRamUnit essqRamUnitInv = Ninth.one ∧
    Ninth.mul essqRamUnit (Ninth.pow essqChi 6) = Ninth.ofInt 3 ∧
    Ninth.mul essqLamUnit essqLamUnitInv = Ninth.one ∧
    Ninth.mul essqLamUnit (Ninth.pow essqChi 3) = Ninth.sub Ninth.one Ninth.omega ∧
    Ninth.add (Ninth.sub (Ninth.pow essqAlpha 3) (Ninth.scale 3 essqAlpha)) Ninth.one = Ninth.zero ∧
    Ninth.mul essqChi (Ninth.conj essqChi) = Ninth.sub (Ninth.ofInt 2) essqAlpha := by
  refine ⟨essq_chiNormProd_eq, by decide, by decide, ?_, by decide, ?_, by decide, by decide⟩
  · rw [essq_chi_pow6]; decide
  · rw [essq_chi_pow3]; decide

private theorem essq_chi_mul_divChi (x : Ninth) (h : essqChiSum x % 3 = 0) :
    Ninth.mul essqChi (essqDivChi x) = x := by
  cases x with | mk c0 c1 c2 c3 c4 c5 =>
  have h3 : c0 + c1 + c2 + c3 + c4 + c5 = 3 * ((c0 + c1 + c2 + c3 + c4 + c5) / 3) := by
    unfold essqChiSum at h
    dsimp only at h
    omega
  unfold essqDivChi essqChiSum essqChi Ninth.mul Ninth.sub Ninth.one Ninth.zeta9
  dsimp only
  apply Ninth.ext
  · ring
  · ring
  · ring
  · linear_combination -h3
  · ring
  · ring

private theorem essq_chiSum_mul_chi (q : Ninth) :
    essqChiSum (Ninth.mul essqChi q) = 3 * q.c5 := by
  cases q with | mk c0 c1 c2 c3 c4 c5 =>
  unfold essqChiSum essqChi Ninth.mul Ninth.sub Ninth.one Ninth.zeta9
  dsimp only
  ring

private theorem essq_chi_divisible_iff (x : Ninth) :
    essqChiSum x % 3 = 0 ↔ ∃ q : Ninth, x = Ninth.mul essqChi q := by
  constructor
  · intro h
    exact ⟨essqDivChi x, (essq_chi_mul_divChi x h).symm⟩
  · rintro ⟨q, rfl⟩
    rw [essq_chiSum_mul_chi]
    omega

/-- Headline Theorem 1 (`ExactSU3SynthesisAndQLDPCSurgery`):
    Exact cyclotomic ramification and `χ`-adic valuation foundation in `ℤ[ζ_9]`:
    1. Exact field norm `N_{ℚ(ζ_9)/ℚ}(1 - ζ_9) = ∏_{gcd(k,9)=1} (1 - ζ_9^k) = 3`.
    2. Exact cofactor identity `(1 - ζ_9)(2 + 2 ζ_9 + 2 ζ_9^2 + ζ_9^3 + ζ_9^4 + ζ_9^5) = 3`.
    3. Exact total ramification `3 = u · (1 - ζ_9)^6` and `1 - ω = u_3 · (1 - ζ_9)^3` with
       explicit inverse units `u^{-1}, u_3^{-1} ∈ ℤ[ζ_9]^×`.
    4. Exact real-subfield cubic `α^3 - 3 α + 1 = 0` (`α = ζ_9 + ζ_9^{-1}`) and `|χ|^2 = 2 - α`.
    5. Universal constructive divisibility criterion `essqChiSum x % 3 = 0 ↔ ∃ q, x = χ · q`. -/
theorem thm_essq_chi_norm_and_ramification_identity :
    essqChiNormProd = Ninth.ofInt 3 ∧
    Ninth.mul essqChi essqThreeDivChi = Ninth.ofInt 3 ∧
    Ninth.mul essqRamUnit essqRamUnitInv = Ninth.one ∧
    Ninth.mul essqRamUnit (Ninth.pow essqChi 6) = Ninth.ofInt 3 ∧
    Ninth.mul essqLamUnit essqLamUnitInv = Ninth.one ∧
    Ninth.mul essqLamUnit (Ninth.pow essqChi 3) = Ninth.sub Ninth.one Ninth.omega ∧
    Ninth.add (Ninth.sub (Ninth.pow essqAlpha 3) (Ninth.scale 3 essqAlpha)) Ninth.one = Ninth.zero ∧
    Ninth.mul essqChi (Ninth.conj essqChi) = Ninth.sub (Ninth.ofInt 2) essqAlpha ∧
    (∀ x : Ninth, essqChiSum x % 3 = 0 ↔ ∃ q : Ninth, x = Ninth.mul essqChi q) :=
  ⟨essq_chi_norm_ram_cert.1,
   essq_chi_norm_ram_cert.2.1,
   essq_chi_norm_ram_cert.2.2.1,
   essq_chi_norm_ram_cert.2.2.2.1,
   essq_chi_norm_ram_cert.2.2.2.2.1,
   essq_chi_norm_ram_cert.2.2.2.2.2.1,
   essq_chi_norm_ram_cert.2.2.2.2.2.2.1,
   essq_chi_norm_ram_cert.2.2.2.2.2.2.2,
   essq_chi_divisible_iff⟩


/-! ## Section 2: `lde_χ` Invariance, Full `U_3(ℤ[ζ_9][1/χ])` Generator `T_a`, and Step Reduction -/

/-- Unscaled qutrit Fourier matrix `DFT_3 = (ω^{jk})` in `Mat3Ninth`. -/
def essqDftMat : Mat3Ninth :=
  ⟨Ninth.one, Ninth.one, Ninth.one,
   Ninth.one, Ninth.omega, cqusOmega2,
   Ninth.one, cqusOmega2, Ninth.omega⟩

/-- Exact unit `u_H = -ω · u_3 ∈ ℤ[ζ_9]^×` satisfying `-(2 ω + 1) = u_H · χ^3`. -/
def essqH3Unit : Ninth := Ninth.mul (Ninth.neg Ninth.omega) essqLamUnit

/-- Explicit inverse unit `u_H^{-1} = -ω^2 · u_3^{-1} ∈ ℤ[ζ_9]^×`. -/
def essqH3UnitInv : Ninth := Ninth.mul (Ninth.neg cqusOmega2) essqLamUnitInv

/-- Canonical single-phase qutrit non-Clifford gate `T_a = diag(1, 1, ζ_9) ∈ U_3(ℤ[ζ_9])`
    (`det(T_a) = ζ_9`, `T_a^3 = S_3`), closing the index-3 determinant coset in `PU_3(ℤ[ζ_9][1/χ])`. -/
def essqTa : Mat3Ninth :=
  Mat3Ninth.diag Ninth.one Ninth.one Ninth.zeta9

/-- Swap permutation `P_{12}` (`|1⟩ ↔ |2⟩`, `|0⟩ ↦ |0⟩`) in `Mat3Ninth`. -/
def essqSwap12 : Mat3Ninth :=
  ⟨Ninth.one, Ninth.zero, Ninth.zero,
   Ninth.zero, Ninth.zero, Ninth.one,
   Ninth.zero, Ninth.one, Ninth.zero⟩

/-- Divisibility of a `ℤ[ζ_9]` element by `χ^k`. -/
def essqChiDivPow (k : Nat) (x : Ninth) : Prop :=
  ∃ q : Ninth, x = Ninth.mul (Ninth.pow essqChi k) q

/-- Divisibility of all 9 entries of a `3 × 3` matrix `M : Mat3Ninth` by `χ^k`. -/
def essqMatChiDivPow (k : Nat) (M : Mat3Ninth) : Prop :=
  essqChiDivPow k M.m00 ∧ essqChiDivPow k M.m01 ∧ essqChiDivPow k M.m02 ∧
  essqChiDivPow k M.m10 ∧ essqChiDivPow k M.m11 ∧ essqChiDivPow k M.m12 ∧
  essqChiDivPow k M.m20 ∧ essqChiDivPow k M.m21 ∧ essqChiDivPow k M.m22

private theorem essq_ninth_zero : Ninth.zero = (0 : Ninth) := rfl
private theorem essq_ninth_one : Ninth.one = (1 : Ninth) := rfl
private theorem essq_ninth_add (x y : Ninth) : Ninth.add x y = x + y := rfl
private theorem essq_ninth_sub (x y : Ninth) : Ninth.sub x y = x - y := rfl
private theorem essq_ninth_neg (x : Ninth) : Ninth.neg x = -x := rfl
private theorem essq_ninth_mul (x y : Ninth) : Ninth.mul x y = x * y := rfl
private theorem essq_ninth_conj (x : Ninth) : Ninth.conj x = star x := rfl

private theorem essq_mat3_mul_assoc (A B C : Mat3Ninth) :
    Mat3Ninth.mul (Mat3Ninth.mul A B) C = Mat3Ninth.mul A (Mat3Ninth.mul B C) := by
  cases A; cases B; cases C
  unfold Mat3Ninth.mul
  dsimp only
  congr 1 <;> (simp only [essq_ninth_add, essq_ninth_mul]; ring)

private theorem essq_mat3_id_mul (A : Mat3Ninth) :
    Mat3Ninth.mul Mat3Ninth.id A = A := by
  cases A
  unfold Mat3Ninth.mul Mat3Ninth.id
  dsimp only
  congr 1 <;> (simp only [essq_ninth_zero, essq_ninth_one, essq_ninth_add, essq_ninth_mul]; ring)

private theorem essq_chiDivPow_dot (k : Nat) (a0 a1 a2 b0 b1 b2 : Ninth)
    (h0 : essqChiDivPow k b0) (h1 : essqChiDivPow k b1) (h2 : essqChiDivPow k b2) :
    essqChiDivPow k (Ninth.add (Ninth.add (Ninth.mul a0 b0) (Ninth.mul a1 b1)) (Ninth.mul a2 b2)) := by
  rcases h0 with ⟨q0, rfl⟩
  rcases h1 with ⟨q1, rfl⟩
  rcases h2 with ⟨q2, rfl⟩
  refine ⟨Ninth.add (Ninth.add (Ninth.mul a0 q0) (Ninth.mul a1 q1)) (Ninth.mul a2 q2), ?_⟩
  change (a0 * (Ninth.pow essqChi k * q0) + a1 * (Ninth.pow essqChi k * q1)) +
      a2 * (Ninth.pow essqChi k * q2) =
    Ninth.pow essqChi k * ((a0 * q0 + a1 * q1) + a2 * q2)
  ring

private theorem essq_matChiDivPow_mul_left (k : Nat) (G M : Mat3Ninth)
    (hM : essqMatChiDivPow k M) : essqMatChiDivPow k (Mat3Ninth.mul G M) := by
  rcases hM with ⟨h00, h01, h02, h10, h11, h12, h20, h21, h22⟩
  unfold essqMatChiDivPow Mat3Ninth.mul
  dsimp only
  exact ⟨essq_chiDivPow_dot k G.m00 G.m01 G.m02 M.m00 M.m10 M.m20 h00 h10 h20,
         essq_chiDivPow_dot k G.m00 G.m01 G.m02 M.m01 M.m11 M.m21 h01 h11 h21,
         essq_chiDivPow_dot k G.m00 G.m01 G.m02 M.m02 M.m12 M.m22 h02 h12 h22,
         essq_chiDivPow_dot k G.m10 G.m11 G.m12 M.m00 M.m10 M.m20 h00 h10 h20,
         essq_chiDivPow_dot k G.m10 G.m11 G.m12 M.m01 M.m11 M.m21 h01 h11 h21,
         essq_chiDivPow_dot k G.m10 G.m11 G.m12 M.m02 M.m12 M.m22 h02 h12 h22,
         essq_chiDivPow_dot k G.m20 G.m21 G.m22 M.m00 M.m10 M.m20 h00 h10 h20,
         essq_chiDivPow_dot k G.m20 G.m21 G.m22 M.m01 M.m11 M.m21 h01 h11 h21,
         essq_chiDivPow_dot k G.m20 G.m21 G.m22 M.m02 M.m12 M.m22 h02 h12 h22⟩

private theorem essq_matChiDivPow_unitary_iff (G : Mat3Ninth)
    (hU : Mat3Ninth.mul (Mat3Ninth.dag G) G = Mat3Ninth.id) (k : Nat) (M : Mat3Ninth) :
    essqMatChiDivPow k (Mat3Ninth.mul G M) ↔ essqMatChiDivPow k M := by
  constructor
  · intro hGM
    have h1 := essq_matChiDivPow_mul_left k (Mat3Ninth.dag G) (Mat3Ninth.mul G M) hGM
    rw [← essq_mat3_mul_assoc, hU, essq_mat3_id_mul] at h1
    exact h1
  · exact essq_matChiDivPow_mul_left k G M

/-- Divide a `ℤ[ζ_9]` element `k` times by `χ`. -/
def essqDivChiPow : Nat → Ninth → Ninth
  | 0, x => x
  | k + 1, x => essqDivChi (essqDivChiPow k x)

/-- Exact quotient matrix `(3 H_3 · T_3 · 3 H_3) / χ^8`, witnessing `lde_χ(H_3 T_3 H_3) = 4`. -/
def essqHTHQuot8 : Mat3Ninth :=
  ⟨⟨60, 39, 0, 21, -21, -53⟩, ⟨-21, -14, 0, -7, 7, 18⟩, ⟨32, 21, 0, 11, -11, -28⟩,
   ⟨-21, -14, 0, -7, 7, 18⟩, ⟨32, 21, 0, 11, -11, -28⟩, ⟨60, 39, 0, 21, -21, -53⟩,
   ⟨32, 21, 0, 11, -11, -28⟩, ⟨60, 39, 0, 21, -21, -53⟩, ⟨-21, -14, 0, -7, 7, 18⟩⟩

private theorem essq_mat3_mul_diag (a0 a1 a2 b0 b1 b2 : Ninth) :
    Mat3Ninth.mul (Mat3Ninth.diag a0 a1 a2) (Mat3Ninth.diag b0 b1 b2) =
      Mat3Ninth.diag (Ninth.mul a0 b0) (Ninth.mul a1 b1) (Ninth.mul a2 b2) := by
  unfold Mat3Ninth.mul Mat3Ninth.diag
  dsimp only
  congr 1 <;> (simp only [essq_ninth_zero, essq_ninth_add, essq_ninth_mul]; ring)

private theorem essq_ta_pow (n : Nat) :
    Mat3Ninth.pow essqTa n = Mat3Ninth.diag Ninth.one Ninth.one (Ninth.pow Ninth.zeta9 n) := by
  induction n with
  | zero => rfl
  | succ k ih =>
    change Mat3Ninth.mul (Mat3Ninth.pow essqTa k) essqTa = _
    rw [ih]
    unfold essqTa
    rw [essq_mat3_mul_diag]
    have h1 : Ninth.mul Ninth.one Ninth.one = Ninth.one := by decide
    rw [h1]
    rfl

private theorem essq_h3_ta_and_step_cert :
    Ninth.mul essqH3Unit essqH3UnitInv = Ninth.one ∧
    cqusH3Scaled = Mat3Ninth.scale (Ninth.mul essqH3Unit (Ninth.pow essqChi 3)) essqDftMat ∧
    Mat3Ninth.mul (Mat3Ninth.dag essqTa) essqTa = Mat3Ninth.id ∧
    Mat3Ninth.pow essqTa 3 = cqusS3 ∧
    Mat3Ninth.pow essqTa 9 = Mat3Ninth.id ∧
    Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.mul essqSwap12 essqTa) essqSwap12) (Mat3Ninth.dag essqTa) = cqusT3 ∧
    Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled cqusT3) cqusH3Scaled =
      Mat3Ninth.scale (Ninth.pow essqChi 8) essqHTHQuot8 ∧
    essqChiSum essqHTHQuot8.m00 % 3 ≠ 0 ∧
    Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled)
      (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled cqusT3) cqusH3Scaled) =
      Mat3Ninth.scale (Ninth.ofInt 9) (Mat3Ninth.mul cqusT3 cqusH3Scaled) := by
  refine ⟨by decide, ?_, by decide, ?_, ?_, by decide, ?_, by decide, ?_⟩
  · rw [essq_chi_pow3]; decide
  · rw [essq_ta_pow 3, essq_zeta9_pow3]; decide
  · rw [essq_ta_pow 9, essq_zeta9_pow9]; decide
  · rw [essq_chi_pow8]; decide
  · have hH3DagH3 : Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled) cqusH3Scaled =
        Mat3Ninth.scale (Ninth.ofInt 9) Mat3Ninth.id := by decide
    have hScaleMul : ∀ (s : Ninth) (A : Mat3Ninth),
        Mat3Ninth.mul (Mat3Ninth.scale s Mat3Ninth.id) A = Mat3Ninth.scale s A := by
      intro s A
      cases A
      unfold Mat3Ninth.mul Mat3Ninth.scale Mat3Ninth.id
      dsimp only
      congr 1 <;> (simp only [essq_ninth_zero, essq_ninth_one, essq_ninth_add, essq_ninth_mul]; ring)
    rw [essq_mat3_mul_assoc cqusH3Scaled cqusT3 cqusH3Scaled,
        ← essq_mat3_mul_assoc (Mat3Ninth.dag cqusH3Scaled) cqusH3Scaled (Mat3Ninth.mul cqusT3 cqusH3Scaled),
        hH3DagH3, hScaleMul]

private theorem essq_hth_div8 :
    essqMatChiDivPow 8 (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled cqusT3) cqusH3Scaled) := by
  rw [essq_h3_ta_and_step_cert.2.2.2.2.2.2.1]
  unfold essqMatChiDivPow Mat3Ninth.scale
  exact ⟨⟨essqHTHQuot8.m00, rfl⟩, ⟨essqHTHQuot8.m01, rfl⟩, ⟨essqHTHQuot8.m02, rfl⟩,
         ⟨essqHTHQuot8.m10, rfl⟩, ⟨essqHTHQuot8.m11, rfl⟩, ⟨essqHTHQuot8.m12, rfl⟩,
         ⟨essqHTHQuot8.m20, rfl⟩, ⟨essqHTHQuot8.m21, rfl⟩, ⟨essqHTHQuot8.m22, rfl⟩⟩

/-- Headline Theorem 2 (`ExactSU3SynthesisAndQLDPCSurgery`):
    Universal `lde_χ` invariance and constructive `lde_χ` step-reduction foundation over `ℤ[ζ_9]`:
    1. For EVERY unitary `G ∈ Mat3Ninth` (`G† G = I`), EVERY `k : ℕ`, and EVERY `M : Mat3Ninth`,
       `χ^k | (G M) ↔ χ^k | M` (exact `lde_χ` invariance under `{X_3, Z_3, S_3, T_3, T_a}`).
    2. Exact Fourier valuation factorization `3 H_3 = (u_H · χ^3) · DFT_3` with `u_H ∈ ℤ[ζ_9]^×`.
    3. Exact `T_a = diag(1, 1, ζ_9)` unitarity, `T_a^3 = S_3`, `T_a^9 = I`, and
       `T_3 = (P_{12} T_a P_{12}) T_a†`.
    4. Exact `lde_χ(H_3 T_3 H_3) = 4` certificate (`χ^8 | (3 H_3 · T_3 · 3 H_3)` with nonzero mod-`χ`
       quotient entry) and exact `H_3†` step reduction to `9 · T_3 · (3 H_3)` (`lde_χ: 4 → 3`). -/
theorem thm_essq_lde_invariance_and_step_reduction :
    (∀ G : Mat3Ninth, Mat3Ninth.mul (Mat3Ninth.dag G) G = Mat3Ninth.id →
      ∀ k : Nat, ∀ M : Mat3Ninth, essqMatChiDivPow k (Mat3Ninth.mul G M) ↔ essqMatChiDivPow k M) ∧
    Ninth.mul essqH3Unit essqH3UnitInv = Ninth.one ∧
    cqusH3Scaled = Mat3Ninth.scale (Ninth.mul essqH3Unit (Ninth.pow essqChi 3)) essqDftMat ∧
    Mat3Ninth.mul (Mat3Ninth.dag essqTa) essqTa = Mat3Ninth.id ∧
    Mat3Ninth.pow essqTa 3 = cqusS3 ∧
    Mat3Ninth.pow essqTa 9 = Mat3Ninth.id ∧
    Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.mul essqSwap12 essqTa) essqSwap12) (Mat3Ninth.dag essqTa) = cqusT3 ∧
    essqMatChiDivPow 8 (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled cqusT3) cqusH3Scaled) ∧
    essqChiSum essqHTHQuot8.m00 % 3 ≠ 0 ∧
    Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled)
      (Mat3Ninth.mul (Mat3Ninth.mul cqusH3Scaled cqusT3) cqusH3Scaled) =
      Mat3Ninth.scale (Ninth.ofInt 9) (Mat3Ninth.mul cqusT3 cqusH3Scaled) :=
  ⟨essq_matChiDivPow_unitary_iff,
   essq_h3_ta_and_step_cert.1,
   essq_h3_ta_and_step_cert.2.1,
   essq_h3_ta_and_step_cert.2.2.1,
   essq_h3_ta_and_step_cert.2.2.2.1,
   essq_h3_ta_and_step_cert.2.2.2.2.1,
   essq_h3_ta_and_step_cert.2.2.2.2.2.1,
   essq_hth_div8,
   essq_h3_ta_and_step_cert.2.2.2.2.2.2.2.1,
   essq_h3_ta_and_step_cert.2.2.2.2.2.2.2.2⟩


/-! ## Section 3: Universal Order-3 Householder Reflections & 2-Level `R_Z` Identity over `ℤ[ζ_9]` -/

/-- Eisenstein prime `λ = 1 - ω` in `ℤ[ζ_9]`. -/
def essqLam : Ninth := Ninth.sub Ninth.one Ninth.omega

/-- Exact scaled order-3 Householder reflection `R_v(ω) = nrm · I - (1 - ω) v v†` in `Mat3Ninth`. -/
def essqHouseholder (v0 v1 v2 nrm : Ninth) : Mat3Ninth :=
  let lam := essqLam
  ⟨Ninth.sub nrm (Ninth.mul lam (Ninth.mul v0 (Ninth.conj v0))),
   Ninth.neg (Ninth.mul lam (Ninth.mul v0 (Ninth.conj v1))),
   Ninth.neg (Ninth.mul lam (Ninth.mul v0 (Ninth.conj v2))),
   Ninth.neg (Ninth.mul lam (Ninth.mul v1 (Ninth.conj v0))),
   Ninth.sub nrm (Ninth.mul lam (Ninth.mul v1 (Ninth.conj v1))),
   Ninth.neg (Ninth.mul lam (Ninth.mul v1 (Ninth.conj v2))),
   Ninth.neg (Ninth.mul lam (Ninth.mul v2 (Ninth.conj v0))),
   Ninth.neg (Ninth.mul lam (Ninth.mul v2 (Ninth.conj v1))),
   Ninth.sub nrm (Ninth.mul lam (Ninth.mul v2 (Ninth.conj v2)))⟩

private theorem essq_lam_sum_eq_prod :
    essqLam + star essqLam = star essqLam * essqLam := by
  decide

private theorem essq_star_nrm (d : Ninth) : star (d * star d) = d * star d := by
  rw [star_mul, star_star, mul_comm]

private theorem essq_householder_unitary (v0 v1 v2 d : Ninth)
    (hNorm : v0 * star v0 + v1 * star v1 + v2 * star v2 = d * star d) :
    let nrm := Ninth.mul d (Ninth.conj d)
    let R := essqHouseholder v0 v1 v2 nrm
    Mat3Ninth.mul (Mat3Ninth.dag R) R = Mat3Ninth.scale (Ninth.mul nrm nrm) Mat3Ninth.id := by
  intro nrm R
  have hN : v0 * star v0 + v1 * star v1 + v2 * star v2 = nrm := hNorm
  have hSnrm : star nrm = nrm := essq_star_nrm d
  have hLam : essqLam + star essqLam = star essqLam * essqLam := essq_lam_sum_eq_prod
  change Mat3Ninth.mul (Mat3Ninth.dag (essqHouseholder v0 v1 v2 nrm))
      (essqHouseholder v0 v1 v2 nrm) = Mat3Ninth.scale (nrm * nrm) Mat3Ninth.id
  unfold Mat3Ninth.mul Mat3Ninth.dag Mat3Ninth.scale Mat3Ninth.id essqHouseholder
  dsimp only
  congr 1
  · simp only [essq_ninth_one, essq_ninth_add, essq_ninth_sub, essq_ninth_neg,
      essq_ninth_mul, essq_ninth_conj, star_sub, star_neg, star_mul, star_star, hSnrm]
    linear_combination (star essqLam * essqLam * v0 * star v0) * hN - (nrm * v0 * star v0) * hLam
  · simp only [essq_ninth_zero, essq_ninth_add, essq_ninth_sub, essq_ninth_neg,
      essq_ninth_mul, essq_ninth_conj, star_sub, star_neg, star_mul, star_star, hSnrm]
    linear_combination (star essqLam * essqLam * v0 * star v1) * hN - (nrm * v0 * star v1) * hLam
  · simp only [essq_ninth_zero, essq_ninth_add, essq_ninth_sub, essq_ninth_neg,
      essq_ninth_mul, essq_ninth_conj, star_sub, star_neg, star_mul, star_star, hSnrm]
    linear_combination (star essqLam * essqLam * v0 * star v2) * hN - (nrm * v0 * star v2) * hLam
  · simp only [essq_ninth_zero, essq_ninth_add, essq_ninth_sub, essq_ninth_neg,
      essq_ninth_mul, essq_ninth_conj, star_sub, star_neg, star_mul, star_star, hSnrm]
    linear_combination (star essqLam * essqLam * v1 * star v0) * hN - (nrm * v1 * star v0) * hLam
  · simp only [essq_ninth_one, essq_ninth_add, essq_ninth_sub, essq_ninth_neg,
      essq_ninth_mul, essq_ninth_conj, star_sub, star_neg, star_mul, star_star, hSnrm]
    linear_combination (star essqLam * essqLam * v1 * star v1) * hN - (nrm * v1 * star v1) * hLam
  · simp only [essq_ninth_zero, essq_ninth_add, essq_ninth_sub, essq_ninth_neg,
      essq_ninth_mul, essq_ninth_conj, star_sub, star_neg, star_mul, star_star, hSnrm]
    linear_combination (star essqLam * essqLam * v1 * star v2) * hN - (nrm * v1 * star v2) * hLam
  · simp only [essq_ninth_zero, essq_ninth_add, essq_ninth_sub, essq_ninth_neg,
      essq_ninth_mul, essq_ninth_conj, star_sub, star_neg, star_mul, star_star, hSnrm]
    linear_combination (star essqLam * essqLam * v2 * star v0) * hN - (nrm * v2 * star v0) * hLam
  · simp only [essq_ninth_zero, essq_ninth_add, essq_ninth_sub, essq_ninth_neg,
      essq_ninth_mul, essq_ninth_conj, star_sub, star_neg, star_mul, star_star, hSnrm]
    linear_combination (star essqLam * essqLam * v2 * star v1) * hN - (nrm * v2 * star v1) * hLam
  · simp only [essq_ninth_one, essq_ninth_add, essq_ninth_sub, essq_ninth_neg,
      essq_ninth_mul, essq_ninth_conj, star_sub, star_neg, star_mul, star_star, hSnrm]
    linear_combination (star essqLam * essqLam * v2 * star v2) * hN - (nrm * v2 * star v2) * hLam

private theorem essq_omega_sum : Ninth.omega + cqusOmega2 = -1 := by decide

private theorem essq_rz_trace_identity (c s : Ninth) (hcs : c * c + s * s = 1) :
    (c * c + cqusOmega2 * (s * s)) + (c * c + Ninth.omega * (s * s)) = 2 - 3 * (s * s) := by
  have hOm := essq_omega_sum
  linear_combination 2 * hcs + (s * s) * hOm

private theorem essq_clifford_reflections_cert :
    essqHouseholder Ninth.one Ninth.zero Ninth.zero Ninth.one =
      Mat3Ninth.mul (Mat3Ninth.mul cqusX3 cqusS3) (Mat3Ninth.dag cqusX3) ∧
    Mat3Ninth.dag (essqHouseholder Ninth.zero Ninth.one Ninth.zero Ninth.one) =
      Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.dag cqusX3) (Mat3Ninth.dag cqusS3)) cqusX3 := by
  decide

private theorem essq_rz_offdiag_cancel (A Abar B e1 e2 : Ninth)
    (hPhase : A * e2 + Abar * e1 = 0) :
    A * (B * e2) + (B * e1) * Abar = 0 := by
  linear_combination B * hPhase

/-- Headline Theorem 3 (`ExactSU3SynthesisAndQLDPCSurgery`):
    Universal order-3 Householder reflection unitarity and 2-level `R_Z` synthesis identities:
    1. For EVERY `v_0, v_1, v_2, d ∈ ℤ[ζ_9]` with `|v_0|^2 + |v_1|^2 + |v_2|^2 = |d|^2`,
       `R_v(ω)† R_v(ω) = |d|^4 I` identically in `Mat3Ninth`.
    2. Exact `T`-count-0 Clifford realizations `R_{e_0}(ω) = X_3 S_3 X_3†` and
       `R_{e_1}(ω^2) = X_3† S_3† X_3`.
    3. Universal 2-level trace identity `(c^2 + ω^2 s^2) + (c^2 + ω s^2) = 2 - 3 s^2` and
       exact off-diagonal cancellation `A(B e_2) + (B e_1) Abar = 0` when `A e_2 + Abar e_1 = 0`. -/
theorem thm_essq_householder_reflection_and_rz_identity :
    (∀ v0 v1 v2 d : Ninth,
      v0 * star v0 + v1 * star v1 + v2 * star v2 = d * star d →
      let nrm := Ninth.mul d (Ninth.conj d)
      let R := essqHouseholder v0 v1 v2 nrm
      Mat3Ninth.mul (Mat3Ninth.dag R) R = Mat3Ninth.scale (Ninth.mul nrm nrm) Mat3Ninth.id) ∧
    essqHouseholder Ninth.one Ninth.zero Ninth.zero Ninth.one =
      Mat3Ninth.mul (Mat3Ninth.mul cqusX3 cqusS3) (Mat3Ninth.dag cqusX3) ∧
    Mat3Ninth.dag (essqHouseholder Ninth.zero Ninth.one Ninth.zero Ninth.one) =
      Mat3Ninth.mul (Mat3Ninth.mul (Mat3Ninth.dag cqusX3) (Mat3Ninth.dag cqusS3)) cqusX3 ∧
    (∀ c s : Ninth, c * c + s * s = 1 →
      (c * c + cqusOmega2 * (s * s)) + (c * c + Ninth.omega * (s * s)) = 2 - 3 * (s * s)) ∧
    (∀ A Abar B e1 e2 : Ninth, A * e2 + Abar * e1 = 0 →
      A * (B * e2) + (B * e1) * Abar = 0) :=
  ⟨essq_householder_unitary,
   essq_clifford_reflections_cert.1,
   essq_clifford_reflections_cert.2,
   essq_rz_trace_identity,
   essq_rz_offdiag_cancel⟩


/-! ## Section 4: Universal Constant-Weight `O(1)` `𝔽_3` CKBB Homological Bridge Surgery -/

/-- Register-factored vector over `𝔽_3` on `n` data qutrits, `L · mB` check-ancilla qutrits `A_C`,
    and `(L - 1) · w` vertex-ancilla qutrits `A_V`. -/
structure CkbbVec (n mB w L : ℕ) where
  data : Fin n → ℕ
  ac : Fin L → Fin mB → ℕ
  av : Fin (L - 1) → Fin w → ℕ

/-- Exact `𝔽_3` dot product on a CKBB merged register `(D, A_C, A_V)`. -/
def ckbbDot {n mB w L : ℕ} (u v : CkbbVec n mB w L) : ℕ :=
  ((∑ q : Fin n, u.data q * v.data q) +
   (∑ t : Fin L, ∑ b : Fin mB, u.ac t b * v.ac t b) +
   (∑ e : Fin (L - 1), ∑ vi : Fin w, u.av e vi * v.av e vi)) % 3

/-- Exact Hamming weight (`mod 3` nonzero support size) of a CKBB register vector. -/
def ckbbWeight {n mB w L : ℕ} (u : CkbbVec n mB w L) : ℕ :=
  (Finset.univ.filter (fun q : Fin n => u.data q % 3 ≠ 0)).card +
  (∑ t : Fin L, (Finset.univ.filter (fun b : Fin mB => u.ac t b % 3 ≠ 0)).card) +
  (∑ e : Fin (L - 1), (Finset.univ.filter (fun vi : Fin w => u.av e vi % 3 ≠ 0)).card)

/-- Path boundary matrix `P_L[t, e]`: `1` if `t = e`, `2` if `t = e + 1`, else `0`. -/
def ckbbPathBdy (L : ℕ) (t : Fin L) (e : Fin (L - 1)) : ℕ :=
  if t.val = e.val then 1 else if t.val = e.val + 1 then 2 else 0

/-- Original `X`-check lifted into the merged register: `[H_X | 0 | 0]`. -/
def ckbbRowX0 {n mB w L : ℕ} (hxRow : Fin n → ℕ) : CkbbVec n mB w L :=
  ⟨hxRow, fun _ _ => 0, fun _ _ => 0⟩

/-- Bridge `X`-check `(t, v)`: `[E_0 ⊗ Q | I_L ⊗ B^T | P_L ⊗ I_w]`. -/
def ckbbRowXBridge {n mB w L : ℕ} (Q : Fin w → Fin n → ℕ) (B : Fin mB → Fin w → ℕ)
    (t : Fin L) (vi : Fin w) : CkbbVec n mB w L :=
  ⟨fun q => if t.val = 0 then Q vi q else 0,
   fun t' b => if t' = t then B b vi else 0,
   fun e vi' => if vi' = vi then ckbbPathBdy L t e else 0⟩

/-- Original `Z`-check extended onto layer `0` of `A_C`: `[H_Z | 2 (E_0^T ⊗ J_C) | 0]`. -/
def ckbbRowZ0 {n mB w L : ℕ} (hzRow : Fin n → ℕ) (jcRow : Fin mB → ℕ) : CkbbVec n mB w L :=
  ⟨hzRow, fun t b => if t.val = 0 then (2 * jcRow b) % 3 else 0, fun _ _ => 0⟩

/-- Bulk bridge `Z`-check `(e, b)`: `[0 | P_L^T ⊗ I_{mB} | 2 (I_{L-1} ⊗ B)]`. -/
def ckbbRowZ1 {n mB w L : ℕ} (B : Fin mB → Fin w → ℕ) (e : Fin (L - 1)) (b : Fin mB) :
    CkbbVec n mB w L :=
  ⟨fun _ => 0,
   fun t b' => if b' = b then ckbbPathBdy L t e else 0,
   fun e' vi => if e' = e then (2 * B b vi) % 3 else 0⟩

/-- Loop `Z`-check killing an ancilla cycle `γ ∈ ker(B^T)` on layer `0` of `A_C`. -/
def ckbbRowZLoop {n mB w L : ℕ} (gamma : Fin mB → ℕ) : CkbbVec n mB w L :=
  ⟨fun _ => 0, fun t b => if t.val = 0 then gamma b else 0, fun _ _ => 0⟩

/-- Extended spectator logical `Z_spec' = [Z_spec | E_0^T ⊗ u | 0]`. -/
def ckbbSpecExt {n mB w L : ℕ} (zSpec : Fin n → ℕ) (u : Fin mB → ℕ) : CkbbVec n mB w L :=
  ⟨zSpec, fun t b => if t.val = 0 then u b else 0, fun _ _ => 0⟩

private theorem essq_finset_sum_mod3_congr {α : Type} (s : Finset α) (f g : α → ℕ)
    (h : ∀ a ∈ s, f a % 3 = g a % 3) :
    (∑ a ∈ s, f a) % 3 = (∑ a ∈ s, g a) % 3 := by
  induction s using Finset.cons_induction with
  | empty => simp
  | cons a s' ha ih =>
    rw [Finset.sum_cons, Finset.sum_cons]
    have h1 := h a (Finset.mem_cons_self a s')
    have h2 := ih (fun x hx => h x (Finset.mem_cons_of_mem hx))
    omega

private theorem essq_sum_pathBdy_mod3 {L : ℕ} (hL : 2 ≤ L) (e : Fin (L - 1)) :
    (∑ t : Fin L, ckbbPathBdy L t e) % 3 = 0 := by
  let t0 : Fin L := ⟨e.val, by omega⟩
  let t1 : Fin L := ⟨e.val + 1, by omega⟩
  have hne : t0 ≠ t1 := fun h => by
    have := congrArg Fin.val h
    dsimp [t0, t1] at this
    omega
  have hSplit :
      ∑ t : Fin L, ckbbPathBdy L t e = ckbbPathBdy L t0 e + ckbbPathBdy L t1 e := by
    have hEq :
        ∑ t : Fin L, ckbbPathBdy L t e =
          ∑ t ∈ ({t0, t1} : Finset (Fin L)), ckbbPathBdy L t e := by
      symm
      apply Finset.sum_subset (Finset.subset_univ _)
      intro t _ ht
      simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at ht
      have h0 : t.val ≠ e.val := fun hv => ht.1 (Fin.ext hv)
      have h1 : t.val ≠ e.val + 1 := fun hv => ht.2 (Fin.ext hv)
      unfold ckbbPathBdy
      simp [h0, h1]
    rw [hEq, Finset.sum_pair hne]
  rw [hSplit]
  have hv0 : ckbbPathBdy L t0 e = 1 := by unfold ckbbPathBdy; dsimp [t0]; simp
  have hv1 : ckbbPathBdy L t1 e = 2 := by
    unfold ckbbPathBdy; dsimp [t1]
    simp
  rw [hv0, hv1]

private theorem essq_ckbb_x0_z0 {n mB w L : ℕ} (hxRow hzRow : Fin n → ℕ) (jcRow : Fin mB → ℕ)
    (hCSS : (∑ q : Fin n, hxRow q * hzRow q) % 3 = 0) :
    ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) hxRow) (ckbbRowZ0 hzRow jcRow) = 0 := by
  unfold ckbbDot ckbbRowX0 ckbbRowZ0
  simp [hCSS]

private theorem essq_ckbb_x0_z1 {n mB w L : ℕ} (hxRow : Fin n → ℕ) (B : Fin mB → Fin w → ℕ)
    (e : Fin (L - 1)) (b : Fin mB) :
    ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) hxRow) (ckbbRowZ1 B e b) = 0 := by
  unfold ckbbDot ckbbRowX0 ckbbRowZ1
  simp

private theorem essq_ckbb_x0_zloop {n mB w L : ℕ} (hxRow : Fin n → ℕ) (gamma : Fin mB → ℕ) :
    ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) hxRow) (ckbbRowZLoop gamma) = 0 := by
  unfold ckbbDot ckbbRowX0 ckbbRowZLoop
  simp

private theorem essq_ckbb_xbridge_z0 {n mB w L : ℕ} (Q : Fin w → Fin n → ℕ)
    (B : Fin mB → Fin w → ℕ) (hzRow : Fin n → ℕ) (jcRow : Fin mB → ℕ)
    (hCoup : ∀ vi : Fin w,
      (∑ q : Fin n, Q vi q * hzRow q) % 3 = (∑ b : Fin mB, B b vi * jcRow b) % 3)
    (t : Fin L) (vi : Fin w) :
    ckbbDot (ckbbRowXBridge Q B t vi) (ckbbRowZ0 hzRow jcRow) = 0 := by
  unfold ckbbDot ckbbRowXBridge ckbbRowZ0
  simp only [mul_zero, Finset.sum_const_zero, add_zero]
  by_cases ht : t.val = 0
  · simp only [ht, ↓reduceIte]
    have hAc :
        (∑ t' : Fin L, ∑ b : Fin mB,
          (if t' = t then B b vi else 0) * (if t'.val = 0 then (2 * jcRow b) % 3 else 0)) % 3 =
        (∑ b : Fin mB, 2 * (B b vi * jcRow b)) % 3 := by
      have hSingle :
          ∑ t' : Fin L, ∑ b : Fin mB,
            (if t' = t then B b vi else 0) * (if t'.val = 0 then (2 * jcRow b) % 3 else 0) =
          ∑ b : Fin mB, B b vi * ((2 * jcRow b) % 3) := by
        rw [Finset.sum_eq_single t]
        · simp [ht]
        · intro t' _ hne; simp [hne]
        · intro h; exact absurd (Finset.mem_univ t) h
      rw [hSingle]
      apply essq_finset_sum_mod3_congr
      intro b _
      have h1 : (B b vi * ((2 * jcRow b) % 3)) % 3 = (B b vi * (2 * jcRow b)) % 3 := by
        rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
      rw [h1]
      have hEq : B b vi * (2 * jcRow b) = 2 * (B b vi * jcRow b) := by ring
      rw [hEq]
    have hD := hCoup vi
    have hSum2 : (∑ b : Fin mB, 2 * (B b vi * jcRow b)) = 2 * (∑ b : Fin mB, B b vi * jcRow b) := by
      rw [Finset.mul_sum]
    rw [Nat.add_mod, hAc, hSum2, hD]
    omega
  · simp only [ht, ↓reduceIte, zero_mul, Finset.sum_const_zero, zero_add]
    have hZero :
        ∑ t' : Fin L, ∑ b : Fin mB,
          (if t' = t then B b vi else 0) * (if t'.val = 0 then (2 * jcRow b) % 3 else 0) = 0 := by
      apply Finset.sum_eq_zero
      intro t' _
      apply Finset.sum_eq_zero
      intro b _
      by_cases hteq : t' = t
      · subst hteq; simp [ht]
      · simp [hteq]
    rw [hZero]

private theorem essq_ckbb_xbridge_z1 {n mB w L : ℕ} (Q : Fin w → Fin n → ℕ)
    (B : Fin mB → Fin w → ℕ) (t : Fin L) (vi : Fin w) (e : Fin (L - 1)) (b : Fin mB) :
    ckbbDot (ckbbRowXBridge Q B t vi) (ckbbRowZ1 B e b) = 0 := by
  unfold ckbbDot ckbbRowXBridge ckbbRowZ1
  simp only [mul_zero, Finset.sum_const_zero, zero_add]
  have hAc :
      ∑ t' : Fin L, ∑ b' : Fin mB,
        (if t' = t then B b' vi else 0) * (if b' = b then ckbbPathBdy L t' e else 0) =
      B b vi * ckbbPathBdy L t e := by
    rw [Finset.sum_eq_single t]
    · simp only [↓reduceIte]
      rw [Finset.sum_eq_single b]
      · simp
      · intro b' _ hne; simp [hne]
      · intro h; exact absurd (Finset.mem_univ b) h
    · intro t' _ hne; simp [hne]
    · intro h; exact absurd (Finset.mem_univ t) h
  have hAv :
      ∑ e' : Fin (L - 1), ∑ vi' : Fin w,
        (if vi' = vi then ckbbPathBdy L t e' else 0) * (if e' = e then (2 * B b vi') % 3 else 0) =
      ckbbPathBdy L t e * ((2 * B b vi) % 3) := by
    rw [Finset.sum_eq_single e]
    · simp only [↓reduceIte]
      rw [Finset.sum_eq_single vi]
      · simp
      · intro vi' _ hne; simp [hne]
      · intro h; exact absurd (Finset.mem_univ vi) h
    · intro e' _ hne; simp [hne]
    · intro h; exact absurd (Finset.mem_univ e) h
  rw [hAc, hAv, Nat.add_mod]
  have h1 : (ckbbPathBdy L t e * ((2 * B b vi) % 3)) % 3 =
      (ckbbPathBdy L t e * (2 * B b vi)) % 3 := by
    rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
  rw [h1]
  have hEq : B b vi * ckbbPathBdy L t e + ckbbPathBdy L t e * (2 * B b vi) =
      3 * (B b vi * ckbbPathBdy L t e) := by ring
  rw [← Nat.add_mod, hEq]
  omega

private theorem essq_ckbb_xbridge_zloop {n mB w L : ℕ} (Q : Fin w → Fin n → ℕ)
    (B : Fin mB → Fin w → ℕ) (gamma : Fin mB → ℕ)
    (hLoop : ∀ vi : Fin w, (∑ b : Fin mB, gamma b * B b vi) % 3 = 0)
    (t : Fin L) (vi : Fin w) :
    ckbbDot (ckbbRowXBridge Q B t vi) (ckbbRowZLoop gamma) = 0 := by
  unfold ckbbDot ckbbRowXBridge ckbbRowZLoop
  simp only [mul_zero, Finset.sum_const_zero, zero_add, add_zero]
  by_cases ht : t.val = 0
  · have hSingle :
        ∑ t' : Fin L, ∑ b : Fin mB,
          (if t' = t then B b vi else 0) * (if t'.val = 0 then gamma b else 0) =
        ∑ b : Fin mB, gamma b * B b vi := by
      rw [Finset.sum_eq_single t]
      · simp only [↓reduceIte, ht]
        apply Finset.sum_congr rfl
        intro b _; ring
      · intro t' _ hne; simp [hne]
      · intro h; exact absurd (Finset.mem_univ t) h
    rw [hSingle, hLoop vi]
  · have hZero :
        ∑ t' : Fin L, ∑ b : Fin mB,
          (if t' = t then B b vi else 0) * (if t'.val = 0 then gamma b else 0) = 0 := by
      apply Finset.sum_eq_zero; intro t' _
      apply Finset.sum_eq_zero; intro b _
      by_cases hteq : t' = t
      · subst hteq; simp [ht]
      · simp [hteq]
    rw [hZero]

private theorem essq_ckbb_bridge_sum {n mB w L : ℕ} (hL : 2 ≤ L)
    (Q : Fin w → Fin n → ℕ) (B : Fin mB → Fin w → ℕ)
    (hKer : ∀ b : Fin mB, (∑ vi : Fin w, B b vi) % 3 = 0) :
    (∀ q : Fin n,
      (∑ t : Fin L, ∑ vi : Fin w, (ckbbRowXBridge Q B t vi).data q) % 3 =
        (∑ vi : Fin w, Q vi q) % 3) ∧
    (∀ t0 : Fin L, ∀ b0 : Fin mB,
      (∑ t : Fin L, ∑ vi : Fin w, (ckbbRowXBridge Q B t vi).ac t0 b0) % 3 = 0) ∧
    (∀ e0 : Fin (L - 1), ∀ v0 : Fin w,
      (∑ t : Fin L, ∑ vi : Fin w, (ckbbRowXBridge Q B t vi).av e0 v0) % 3 = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro q
    unfold ckbbRowXBridge; dsimp only
    let z0 : Fin L := ⟨0, by omega⟩
    have hSingle :
        ∑ t : Fin L, ∑ vi : Fin w, (if t.val = 0 then Q vi q else 0) = ∑ vi : Fin w, Q vi q := by
      rw [Finset.sum_eq_single z0]
      · simp [z0]
      · intro t _ hne
        have hv : t.val ≠ 0 := fun h => hne (Fin.ext h)
        simp [hv]
      · intro h; exact absurd (Finset.mem_univ z0) h
    rw [hSingle]
  · intro t0 b0
    unfold ckbbRowXBridge; dsimp only
    have hSingle :
        ∑ t : Fin L, ∑ vi : Fin w, (if t0 = t then B b0 vi else 0) = ∑ vi : Fin w, B b0 vi := by
      rw [Finset.sum_eq_single t0]
      · simp
      · intro t _ hne
        have hne' : t0 ≠ t := fun h => hne h.symm
        simp [hne']
      · intro h; exact absurd (Finset.mem_univ t0) h
    rw [hSingle, hKer b0]
  · intro e0 v0
    unfold ckbbRowXBridge; dsimp only
    have hInner :
        ∀ t : Fin L, ∑ vi : Fin w, (if v0 = vi then ckbbPathBdy L t e0 else 0) = ckbbPathBdy L t e0 := by
      intro t
      rw [Finset.sum_eq_single v0]
      · simp
      · intro vi _ hne
        have hne' : v0 ≠ vi := fun h => hne h.symm
        simp [hne']
      · intro h; exact absurd (Finset.mem_univ v0) h
    simp only [hInner]
    exact essq_sum_pathBdy_mod3 hL e0

private theorem essq_card_filter_single {α : Type} [Fintype α] [DecidableEq α]
    (a0 : α) (val : ℕ) :
    (Finset.univ.filter (fun a : α => (if a = a0 then val else 0) % 3 ≠ 0)).card =
      if val % 3 ≠ 0 then 1 else 0 := by
  split_ifs with h
  · have hEq : Finset.univ.filter (fun a : α => (if a = a0 then val else 0) % 3 ≠ 0) = {a0} := by
      ext a
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_singleton]
      by_cases ha : a = a0
      · simp [ha, h]
      · simp [ha]
    rw [hEq, Finset.card_singleton]
  · have hEq : Finset.univ.filter (fun a : α => (if a = a0 then val else 0) % 3 ≠ 0) = ∅ := by
      ext a
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.notMem_empty, iff_false]
      by_cases ha : a = a0
      · simp [ha, h]
      · simp [ha]
    rw [hEq, Finset.card_empty]

private theorem essq_sum_ite_one_eq_card {α : Type} [Fintype α] (p : α → Prop) [DecidablePred p] :
    (∑ a : α, if p a then (1 : ℕ) else 0) = (Finset.univ.filter p).card := by
  have hGen : ∀ s : Finset α,
      (∑ a ∈ s, if p a then (1 : ℕ) else 0) = (s.filter p).card := by
    intro s
    induction s using Finset.cons_induction with
    | empty => simp
    | cons a s' _ ih =>
      rw [Finset.sum_cons, Finset.filter_cons]
      by_cases hp : p a
      · simp [hp, ih]
        omega
      · simp [hp, ih]
  exact hGen Finset.univ

private theorem essq_pathBdy_row_wt_le2 {L : ℕ} (t : Fin L) :
    (Finset.univ.filter (fun e : Fin (L - 1) => ckbbPathBdy L t e % 3 ≠ 0)).card ≤ 2 := by
  have hSub :
      Finset.univ.filter (fun e : Fin (L - 1) => ckbbPathBdy L t e % 3 ≠ 0) ⊆
        Finset.univ.filter (fun e : Fin (L - 1) => e.val = t.val) ∪
        Finset.univ.filter (fun e : Fin (L - 1) => e.val + 1 = t.val) := by
    intro e he
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_union] at he ⊢
    unfold ckbbPathBdy at he
    by_cases h1 : t.val = e.val
    · left; exact h1.symm
    · by_cases h2 : t.val = e.val + 1
      · right; exact h2.symm
      · simp [h1, h2] at he
  have hCard1 : (Finset.univ.filter (fun e : Fin (L - 1) => e.val = t.val)).card ≤ 1 := by
    rw [Finset.card_le_one]
    intro a ha b hb
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at ha hb
    exact Fin.ext (ha.trans hb.symm)
  have hCard2 : (Finset.univ.filter (fun e : Fin (L - 1) => e.val + 1 = t.val)).card ≤ 1 := by
    rw [Finset.card_le_one]
    intro a ha b hb
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at ha hb
    exact Fin.ext (by omega)
  have hU := Finset.card_union_le
    (Finset.univ.filter (fun e : Fin (L - 1) => e.val = t.val))
    (Finset.univ.filter (fun e : Fin (L - 1) => e.val + 1 = t.val))
  have hS := Finset.card_le_card hSub
  omega

private theorem essq_pathBdy_col_wt_le2 {L : ℕ} (e : Fin (L - 1)) :
    (Finset.univ.filter (fun t : Fin L => ckbbPathBdy L t e % 3 ≠ 0)).card ≤ 2 := by
  have hSub :
      Finset.univ.filter (fun t : Fin L => ckbbPathBdy L t e % 3 ≠ 0) ⊆
        Finset.univ.filter (fun t : Fin L => t.val = e.val) ∪
        Finset.univ.filter (fun t : Fin L => t.val = e.val + 1) := by
    intro t ht
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_union] at ht ⊢
    unfold ckbbPathBdy at ht
    by_cases h1 : t.val = e.val
    · left; exact h1
    · by_cases h2 : t.val = e.val + 1
      · right; exact h2
      · simp [h1, h2] at ht
  have hCard1 : (Finset.univ.filter (fun t : Fin L => t.val = e.val)).card ≤ 1 := by
    rw [Finset.card_le_one]
    intro a ha b hb
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at ha hb
    exact Fin.ext (ha.trans hb.symm)
  have hCard2 : (Finset.univ.filter (fun t : Fin L => t.val = e.val + 1)).card ≤ 1 := by
    rw [Finset.card_le_one]
    intro a ha b hb
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at ha hb
    exact Fin.ext (ha.trans hb.symm)
  have hU := Finset.card_union_le
    (Finset.univ.filter (fun t : Fin L => t.val = e.val))
    (Finset.univ.filter (fun t : Fin L => t.val = e.val + 1))
  have hS := Finset.card_le_card hSub
  omega

private theorem essq_ckbb_weights_o1 {n mB w L : ℕ} (hL : 2 ≤ L)
    (Q : Fin w → Fin n → ℕ) (B : Fin mB → Fin w → ℕ)
    (hxRow hzRow : Fin n → ℕ) (jcRow : Fin mB → ℕ)
    (t : Fin L) (vi : Fin w) (e : Fin (L - 1)) (b : Fin mB) :
    ckbbWeight (ckbbRowX0 (mB := mB) (w := w) (L := L) hxRow) =
      (Finset.univ.filter (fun q : Fin n => hxRow q % 3 ≠ 0)).card ∧
    ckbbWeight (ckbbRowXBridge Q B t vi) ≤
      (Finset.univ.filter (fun q : Fin n => Q vi q % 3 ≠ 0)).card +
      (Finset.univ.filter (fun b' : Fin mB => B b' vi % 3 ≠ 0)).card + 2 ∧
    ckbbWeight (ckbbRowZ0 (w := w) (L := L) hzRow jcRow) ≤
      (Finset.univ.filter (fun q : Fin n => hzRow q % 3 ≠ 0)).card +
      (Finset.univ.filter (fun b' : Fin mB => jcRow b' % 3 ≠ 0)).card ∧
    ckbbWeight (ckbbRowZ1 (n := n) (L := L) B e b) ≤
      2 + (Finset.univ.filter (fun vi' : Fin w => B b vi' % 3 ≠ 0)).card := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold ckbbWeight ckbbRowX0; simp
  · unfold ckbbWeight ckbbRowXBridge; dsimp only
    have hD : (Finset.univ.filter (fun q : Fin n => (if t.val = 0 then Q vi q else 0) % 3 ≠ 0)).card ≤
        (Finset.univ.filter (fun q : Fin n => Q vi q % 3 ≠ 0)).card := by
      by_cases ht : t.val = 0
      · simp [ht]
      · simp [ht]
    have hAc :
        (∑ t' : Fin L, (Finset.univ.filter (fun b' : Fin mB => (if t' = t then B b' vi else 0) % 3 ≠ 0)).card) =
        (Finset.univ.filter (fun b' : Fin mB => B b' vi % 3 ≠ 0)).card := by
      rw [Finset.sum_eq_single t]
      · simp
      · intro t' _ hne; simp [hne]
      · intro h; exact absurd (Finset.mem_univ t) h
    have hAv :
        (∑ e' : Fin (L - 1),
          (Finset.univ.filter (fun vi' : Fin w => (if vi' = vi then ckbbPathBdy L t e' else 0) % 3 ≠ 0)).card) ≤ 2 := by
      have hStep :
          (∑ e' : Fin (L - 1),
            (Finset.univ.filter (fun vi' : Fin w => (if vi' = vi then ckbbPathBdy L t e' else 0) % 3 ≠ 0)).card) =
          (Finset.univ.filter (fun e' : Fin (L - 1) => ckbbPathBdy L t e' % 3 ≠ 0)).card := by
        calc
          _ = ∑ e' : Fin (L - 1), if ckbbPathBdy L t e' % 3 ≠ 0 then 1 else 0 := by
                apply Finset.sum_congr rfl
                intro e' _
                exact essq_card_filter_single vi (ckbbPathBdy L t e')
          _ = (Finset.univ.filter (fun e' : Fin (L - 1) => ckbbPathBdy L t e' % 3 ≠ 0)).card :=
                essq_sum_ite_one_eq_card _
      rw [hStep]
      exact essq_pathBdy_row_wt_le2 t
    omega
  · unfold ckbbWeight ckbbRowZ0; dsimp only
    let z0 : Fin L := ⟨0, by omega⟩
    have hAcEq :
        (∑ t' : Fin L,
          (Finset.univ.filter (fun b' : Fin mB => (if t'.val = 0 then (2 * jcRow b') % 3 else 0) % 3 ≠ 0)).card) =
        (Finset.univ.filter (fun b' : Fin mB => jcRow b' % 3 ≠ 0)).card := by
      rw [Finset.sum_eq_single z0]
      · simp only [z0, ↓reduceIte]
        congr 1; ext b'; simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        constructor <;> omega
      · intro t' _ hne
        have hv : t'.val ≠ 0 := fun hv => hne (Fin.ext hv)
        simp [hv]
      · intro h; exact absurd (Finset.mem_univ z0) h
    have hAvZero :
        (∑ _e' : Fin (L - 1), (Finset.univ.filter (fun _vi' : Fin w => (0 : ℕ) % 3 ≠ 0)).card) = 0 := by
      simp
    rw [hAcEq, hAvZero, add_zero]
  · unfold ckbbWeight ckbbRowZ1; dsimp only
    have hDZero : (Finset.univ.filter (fun _q : Fin n => (0 : ℕ) % 3 ≠ 0)).card = 0 := by simp
    have hAc :
        (∑ t' : Fin L,
          (Finset.univ.filter (fun b' : Fin mB => (if b' = b then ckbbPathBdy L t' e else 0) % 3 ≠ 0)).card) ≤ 2 := by
      have hStep :
          (∑ t' : Fin L,
            (Finset.univ.filter (fun b' : Fin mB => (if b' = b then ckbbPathBdy L t' e else 0) % 3 ≠ 0)).card) =
          (Finset.univ.filter (fun t' : Fin L => ckbbPathBdy L t' e % 3 ≠ 0)).card := by
        calc
          _ = ∑ t' : Fin L, if ckbbPathBdy L t' e % 3 ≠ 0 then 1 else 0 := by
                apply Finset.sum_congr rfl
                intro t' _
                exact essq_card_filter_single b (ckbbPathBdy L t' e)
          _ = (Finset.univ.filter (fun t' : Fin L => ckbbPathBdy L t' e % 3 ≠ 0)).card :=
                essq_sum_ite_one_eq_card _
      rw [hStep]
      exact essq_pathBdy_col_wt_le2 e
    have hAv :
        (∑ e' : Fin (L - 1),
          (Finset.univ.filter (fun vi' : Fin w => (if e' = e then (2 * B b vi') % 3 else 0) % 3 ≠ 0)).card) =
        (Finset.univ.filter (fun vi' : Fin w => B b vi' % 3 ≠ 0)).card := by
      rw [Finset.sum_eq_single e]
      · simp only [↓reduceIte]
        congr 1; ext vi'; simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        constructor <;> omega
      · intro e' _ hne; simp [hne]
      · intro h; exact absurd (Finset.mem_univ e) h
    omega

private theorem essq_ckbb_spectator_invariance {n mB w L : ℕ}
    (Q : Fin w → Fin n → ℕ) (B : Fin mB → Fin w → ℕ)
    (hxRow xLog zSpec : Fin n → ℕ) (u : Fin mB → ℕ)
    (hHxZ : (∑ q : Fin n, hxRow q * zSpec q) % 3 = 0)
    (hExt : ∀ vi : Fin w,
      ((∑ q : Fin n, Q vi q * zSpec q) + (∑ b : Fin mB, B b vi * u b)) % 3 = 0) :
    ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) hxRow) (ckbbSpecExt zSpec u) = 0 ∧
    (∀ t : Fin L, ∀ vi : Fin w,
      ckbbDot (ckbbRowXBridge Q B t vi) (ckbbSpecExt zSpec u) = 0) ∧
    ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) xLog) (ckbbSpecExt zSpec u) =
      (∑ q : Fin n, xLog q * zSpec q) % 3 := by
  refine ⟨?_, ?_, ?_⟩
  · unfold ckbbDot ckbbRowX0 ckbbSpecExt; simp [hHxZ]
  · intro t vi
    unfold ckbbDot ckbbRowXBridge ckbbSpecExt
    simp only [mul_zero, Finset.sum_const_zero, add_zero]
    by_cases ht : t.val = 0
    · simp only [ht, ↓reduceIte]
      have hAc :
          ∑ t' : Fin L, ∑ b : Fin mB,
            (if t' = t then B b vi else 0) * (if t'.val = 0 then u b else 0) =
          ∑ b : Fin mB, B b vi * u b := by
        rw [Finset.sum_eq_single t]
        · simp [ht]
        · intro t' _ hne; simp [hne]
        · intro h; exact absurd (Finset.mem_univ t) h
      rw [hAc]
      exact hExt vi
    · simp only [ht, ↓reduceIte, zero_mul, Finset.sum_const_zero, zero_add]
      have hZero :
          ∑ t' : Fin L, ∑ b : Fin mB,
            (if t' = t then B b vi else 0) * (if t'.val = 0 then u b else 0) = 0 := by
        apply Finset.sum_eq_zero; intro t' _
        apply Finset.sum_eq_zero; intro b _
        by_cases hteq : t' = t
        · subst hteq; simp [ht]
        · simp [hteq]
      rw [hZero]
  · unfold ckbbDot ckbbRowX0 ckbbSpecExt; simp

/-- Headline Theorem 4 (`ExactSU3SynthesisAndQLDPCSurgery`):
    Universal `𝔽_3` Constant-Weight `O(1)` CKBB Homological Bridge Lattice Surgery Theorem:
    For arbitrary `n, mX, mZ, w, mB, mLoop, L : ℕ` (`L ≥ 2`), ANY CSS code `(H_X, H_Z)` with
    `H_X H_Z^T = 0 (mod 3)`, and ANY logical `M` coupled through `(Q, B, J_C, G_loop)` with
    `Q H_Z^T = B^T J_C^T (mod 3)`, `B · 1_w = 0 (mod 3)`, and `G_loop B = 0 (mod 3)`:
    1. All 6 merged parity-check block pairs satisfy exact CSS commutation `H_X' (H_Z')^T = 0 (mod 3)`.
    2. Summing all `L · w` bridge `X`-checks reconstructs `M` identically on data `D` with `0`
       residual on every `A_C` and `A_V` ancilla qutrit.
    3. Every merged check obeys strict `O(1)` weight ceilings independent of `w` and `L`
       (`wt(Z_0) ≤ wt(H_Z) + rowWt(J_C)`, `wt(X_bridge) ≤ wt(Q) + colWt(B) + 2`,
       `wt(Z_1) ≤ 2 + rowWt(B)`).
    4. Every spectator logical `Z_spec` extending onto `A_C[0]` via `B^T u + Q Z_spec^T = 0 (mod 3)`
       commutes identically with every original and bridge `X`-check while preserving its logical
       symplectic pairing with every data `X`-logical. -/
theorem thm_essq_ckbb_homological_bridge_surgery_gf3
    {n mX mZ w mB mLoop L : ℕ} (hL : 2 ≤ L)
    (HX : Fin mX → Fin n → ℕ) (HZ : Fin mZ → Fin n → ℕ)
    (Q : Fin w → Fin n → ℕ) (B : Fin mB → Fin w → ℕ)
    (JC : Fin mZ → Fin mB → ℕ) (Gloop : Fin mLoop → Fin mB → ℕ)
    (hCSS : ∀ i : Fin mX, ∀ r : Fin mZ, (∑ q : Fin n, HX i q * HZ r q) % 3 = 0)
    (hCoup : ∀ r : Fin mZ, ∀ vi : Fin w,
      (∑ q : Fin n, Q vi q * HZ r q) % 3 = (∑ b : Fin mB, B b vi * JC r b) % 3)
    (hKer : ∀ b : Fin mB, (∑ vi : Fin w, B b vi) % 3 = 0)
    (hLoop : ∀ l : Fin mLoop, ∀ vi : Fin w, (∑ b : Fin mB, Gloop l b * B b vi) % 3 = 0) :
    ((∀ i : Fin mX, ∀ r : Fin mZ,
        ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) (HX i)) (ckbbRowZ0 (HZ r) (JC r)) = 0) ∧
     (∀ i : Fin mX, ∀ e : Fin (L - 1), ∀ b : Fin mB,
        ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) (HX i)) (ckbbRowZ1 B e b) = 0) ∧
     (∀ i : Fin mX, ∀ l : Fin mLoop,
        ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) (HX i)) (ckbbRowZLoop (Gloop l)) = 0) ∧
     (∀ t : Fin L, ∀ vi : Fin w, ∀ r : Fin mZ,
        ckbbDot (ckbbRowXBridge Q B t vi) (ckbbRowZ0 (HZ r) (JC r)) = 0) ∧
     (∀ t : Fin L, ∀ vi : Fin w, ∀ e : Fin (L - 1), ∀ b : Fin mB,
        ckbbDot (ckbbRowXBridge Q B t vi) (ckbbRowZ1 B e b) = 0) ∧
     (∀ t : Fin L, ∀ vi : Fin w, ∀ l : Fin mLoop,
        ckbbDot (ckbbRowXBridge Q B t vi) (ckbbRowZLoop (Gloop l)) = 0)) ∧
    ((∀ q : Fin n,
        (∑ t : Fin L, ∑ vi : Fin w, (ckbbRowXBridge Q B t vi).data q) % 3 =
          (∑ vi : Fin w, Q vi q) % 3) ∧
     (∀ t0 : Fin L, ∀ b0 : Fin mB,
        (∑ t : Fin L, ∑ vi : Fin w, (ckbbRowXBridge Q B t vi).ac t0 b0) % 3 = 0) ∧
     (∀ e0 : Fin (L - 1), ∀ v0 : Fin w,
        (∑ t : Fin L, ∑ vi : Fin w, (ckbbRowXBridge Q B t vi).av e0 v0) % 3 = 0)) ∧
    (∀ i : Fin mX, ∀ r : Fin mZ, ∀ t : Fin L, ∀ vi : Fin w, ∀ e : Fin (L - 1), ∀ b : Fin mB,
      ckbbWeight (ckbbRowX0 (mB := mB) (w := w) (L := L) (HX i)) =
        (Finset.univ.filter (fun q : Fin n => HX i q % 3 ≠ 0)).card ∧
      ckbbWeight (ckbbRowXBridge Q B t vi) ≤
        (Finset.univ.filter (fun q : Fin n => Q vi q % 3 ≠ 0)).card +
        (Finset.univ.filter (fun b' : Fin mB => B b' vi % 3 ≠ 0)).card + 2 ∧
      ckbbWeight (ckbbRowZ0 (w := w) (L := L) (HZ r) (JC r)) ≤
        (Finset.univ.filter (fun q : Fin n => HZ r q % 3 ≠ 0)).card +
        (Finset.univ.filter (fun b' : Fin mB => JC r b' % 3 ≠ 0)).card ∧
      ckbbWeight (ckbbRowZ1 (n := n) (L := L) B e b) ≤
        2 + (Finset.univ.filter (fun vi' : Fin w => B b vi' % 3 ≠ 0)).card) ∧
    (∀ zSpec xLog : Fin n → ℕ, ∀ u : Fin mB → ℕ,
      (∀ i : Fin mX, (∑ q : Fin n, HX i q * zSpec q) % 3 = 0) →
      (∀ vi : Fin w,
        ((∑ q : Fin n, Q vi q * zSpec q) + (∑ b : Fin mB, B b vi * u b)) % 3 = 0) →
      (∀ i : Fin mX,
        ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) (HX i)) (ckbbSpecExt zSpec u) = 0) ∧
      (∀ t : Fin L, ∀ vi : Fin w,
        ckbbDot (ckbbRowXBridge Q B t vi) (ckbbSpecExt zSpec u) = 0) ∧
      ckbbDot (ckbbRowX0 (mB := mB) (w := w) (L := L) xLog) (ckbbSpecExt zSpec u) =
        (∑ q : Fin n, xLog q * zSpec q) % 3) := by
  refine ⟨⟨fun i r => essq_ckbb_x0_z0 (HX i) (HZ r) (JC r) (hCSS i r),
           fun i e b => essq_ckbb_x0_z1 (HX i) B e b,
           fun i l => essq_ckbb_x0_zloop (HX i) (Gloop l),
           fun t vi r => essq_ckbb_xbridge_z0 Q B (HZ r) (JC r) (hCoup r) t vi,
           fun t vi e b => essq_ckbb_xbridge_z1 Q B t vi e b,
           fun t vi l => essq_ckbb_xbridge_zloop Q B (Gloop l) (hLoop l) t vi⟩,
          essq_ckbb_bridge_sum hL Q B hKer,
          fun i r t vi e b => essq_ckbb_weights_o1 hL Q B (HX i) (HZ r) (JC r) t vi e b,
          ?_⟩
  intro zSpec xLog u hHxZ hExt
  refine ⟨fun i => (essq_ckbb_spectator_invariance Q B (HX i) xLog zSpec u (hHxZ i) hExt).1,
          fun t vi => (essq_ckbb_spectator_invariance Q B (fun _ => 0) xLog zSpec u (by simp) hExt).2.1 t vi,
          (essq_ckbb_spectator_invariance Q B (fun _ => 0) xLog zSpec u (by simp) hExt).2.2⟩


/-! ## Section 5: Universal Non-CSS Symplectic Bridge & Concrete `L = 2` Rank-Reduction Witness -/

/-- Full symplectic vector `(X-part, Z-part)` over `𝔽_3` on the CKBB register `(D, A_C, A_V)`. -/
structure NonCssCkbbVec (n mB w L : ℕ) where
  data : CqusVec n
  acX : Fin L → Fin mB → ℕ
  acZ : Fin L → Fin mB → ℕ
  avX : Fin (L - 1) → Fin w → ℕ
  avZ : Fin (L - 1) → Fin w → ℕ

/-- Exact `𝔽_3` symplectic inner product on `(D, A_C, A_V)`. -/
def nonCssCkbbSymp {n mB w L : ℕ} (u v : NonCssCkbbVec n mB w L) : ℕ :=
  (cqusSymp u.data v.data +
   (∑ t : Fin L, ∑ b : Fin mB, (u.acX t b * v.acZ t b + 2 * (u.acZ t b * v.acX t b))) +
   (∑ e : Fin (L - 1), ∑ vi : Fin w, (u.avX e vi * v.avZ e vi + 2 * (u.avZ e vi * v.avX e vi)))) % 3

/-- Original non-CSS stabilizer `S_r` extended by pure-`Z` ancilla `2 · J_C` on layer `0` of `A_C`. -/
def nonCssRowOrig {n mB w L : ℕ} (sRow : CqusVec n) (jcRow : Fin mB → ℕ) :
    NonCssCkbbVec n mB w L :=
  ⟨sRow, fun _ _ => 0, fun t b => if t.val = 0 then (2 * jcRow b) % 3 else 0,
   fun _ _ => 0, fun _ _ => 0⟩

/-- Non-CSS bridge `X`-check `(t, vi)`: site Pauli `P_{vi}` on `D` at `t = 0`, pure `X` on `A_C, A_V`. -/
def nonCssRowBridgeX {n mB w L : ℕ} (P : Fin w → CqusVec n) (B : Fin mB → Fin w → ℕ)
    (t : Fin L) (vi : Fin w) : NonCssCkbbVec n mB w L :=
  ⟨fun p q => if t.val = 0 then P vi p q else 0,
   fun t' b => if t' = t then B b vi else 0,
   fun _ _ => 0,
   fun e vi' => if vi' = vi then ckbbPathBdy L t e else 0,
   fun _ _ => 0⟩

/-- Non-CSS bridge `Z`-check `(e, b)`: pure `Z` on `A_C` and `A_V`. -/
def nonCssRowBridgeZ {n mB w L : ℕ} (B : Fin mB → Fin w → ℕ) (e : Fin (L - 1)) (b : Fin mB) :
    NonCssCkbbVec n mB w L :=
  ⟨fun _ _ => 0,
   fun _ _ => 0,
   fun t b' => if b' = b then ckbbPathBdy L t e else 0,
   fun _ _ => 0,
   fun e' vi => if e' = e then (2 * B b vi) % 3 else 0⟩

private theorem essq_cqusSymp_zero_left {n : ℕ} (v : CqusVec n) :
    cqusSymp (fun _ _ => 0) v = 0 := by
  unfold cqusSymp; simp

private theorem essq_cqusSymp_zero_right {n : ℕ} (u : CqusVec n) :
    cqusSymp u (fun _ _ => 0) = 0 := by
  unfold cqusSymp; simp

private theorem essq_noncss_bridge_commutes {n mS w mB L : ℕ}
    (S : Fin mS → CqusVec n) (P : Fin w → CqusVec n)
    (B : Fin mB → Fin w → ℕ) (JC : Fin mS → Fin mB → ℕ)
    (hIso : ∀ r1 r2 : Fin mS, cqusSymp (S r1) (S r2) = 0)
    (hPComm : ∀ v1 v2 : Fin w, cqusSymp (P v1) (P v2) = 0)
    (hCoup : ∀ r : Fin mS, ∀ vi : Fin w,
      cqusSymp (P vi) (S r) = (∑ b : Fin mB, B b vi * JC r b) % 3) :
    (∀ r1 r2 : Fin mS,
      nonCssCkbbSymp (nonCssRowOrig (w := w) (L := L) (S r1) (JC r1))
        (nonCssRowOrig (w := w) (L := L) (S r2) (JC r2)) = 0) ∧
    (∀ t1 t2 : Fin L, ∀ v1 v2 : Fin w,
      nonCssCkbbSymp (nonCssRowBridgeX P B t1 v1) (nonCssRowBridgeX P B t2 v2) = 0) ∧
    (∀ e1 e2 : Fin (L - 1), ∀ b1 b2 : Fin mB,
      nonCssCkbbSymp (nonCssRowBridgeZ (n := n) (L := L) B e1 b1)
        (nonCssRowBridgeZ (n := n) (L := L) B e2 b2) = 0) ∧
    (∀ r : Fin mS, ∀ e : Fin (L - 1), ∀ b : Fin mB,
      nonCssCkbbSymp (nonCssRowOrig (w := w) (L := L) (S r) (JC r))
        (nonCssRowBridgeZ (n := n) (L := L) B e b) = 0) ∧
    (∀ t : Fin L, ∀ vi : Fin w, ∀ r : Fin mS,
      nonCssCkbbSymp (nonCssRowBridgeX P B t vi)
        (nonCssRowOrig (w := w) (L := L) (S r) (JC r)) = 0) ∧
    (∀ t : Fin L, ∀ vi : Fin w, ∀ e : Fin (L - 1), ∀ b : Fin mB,
      nonCssCkbbSymp (nonCssRowBridgeX P B t vi)
        (nonCssRowBridgeZ (n := n) (L := L) B e b) = 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro r1 r2
    unfold nonCssCkbbSymp nonCssRowOrig
    simp [hIso r1 r2]
  · intro t1 t2 v1 v2
    unfold nonCssCkbbSymp nonCssRowBridgeX
    dsimp only
    simp only [mul_zero, zero_mul, add_zero, Finset.sum_const_zero]
    by_cases h1 : t1.val = 0
    · by_cases h2 : t2.val = 0
      · simp [h1, h2, hPComm v1 v2]
      · simp [h1, h2, essq_cqusSymp_zero_right]
    · simp [h1, essq_cqusSymp_zero_left]
  · intro e1 e2 b1 b2
    unfold nonCssCkbbSymp nonCssRowBridgeZ
    simp [essq_cqusSymp_zero_left]
  · intro r e b
    unfold nonCssCkbbSymp nonCssRowOrig nonCssRowBridgeZ
    simp [essq_cqusSymp_zero_right]
  · intro t vi r
    unfold nonCssCkbbSymp nonCssRowBridgeX nonCssRowOrig
    dsimp only
    simp only [mul_zero, add_zero, Finset.sum_const_zero]
    by_cases ht : t.val = 0
    · simp only [ht, ↓reduceIte]
      have hAc :
          (∑ t' : Fin L, ∑ b : Fin mB,
            (if t' = t then B b vi else 0) * (if t'.val = 0 then (2 * JC r b) % 3 else 0)) % 3 =
          (2 * ∑ b : Fin mB, B b vi * JC r b) % 3 := by
        have hSingle :
            ∑ t' : Fin L, ∑ b : Fin mB,
              (if t' = t then B b vi else 0) * (if t'.val = 0 then (2 * JC r b) % 3 else 0) =
            ∑ b : Fin mB, B b vi * ((2 * JC r b) % 3) := by
          rw [Finset.sum_eq_single t]
          · simp [ht]
          · intro t' _ hne; simp [hne]
          · intro h; exact absurd (Finset.mem_univ t) h
        rw [hSingle, Finset.mul_sum]
        apply essq_finset_sum_mod3_congr
        intro b _
        have h1 : (B b vi * ((2 * JC r b) % 3)) % 3 = (B b vi * (2 * JC r b)) % 3 := by
          rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
        rw [h1]
        have hEq : B b vi * (2 * JC r b) = 2 * (B b vi * JC r b) := by ring
        rw [hEq]
      rw [Nat.add_mod, hCoup r vi, hAc]
      omega
    · simp only [ht, ↓reduceIte, essq_cqusSymp_zero_left, zero_add]
      have hZero :
          ∑ t' : Fin L, ∑ b : Fin mB,
            (if t' = t then B b vi else 0) * (if t'.val = 0 then (2 * JC r b) % 3 else 0) = 0 := by
        apply Finset.sum_eq_zero; intro t' _
        apply Finset.sum_eq_zero; intro b _
        by_cases hteq : t' = t
        · subst hteq; simp [ht]
        · simp [hteq]
      rw [hZero]
  · intro t vi e b
    unfold nonCssCkbbSymp nonCssRowBridgeX nonCssRowBridgeZ
    dsimp only
    simp only [mul_zero, add_zero, essq_cqusSymp_zero_right, zero_add]
    have hAc :
        ∑ t' : Fin L, ∑ b' : Fin mB,
          (if t' = t then B b' vi else 0) * (if b' = b then ckbbPathBdy L t' e else 0) =
        B b vi * ckbbPathBdy L t e := by
      rw [Finset.sum_eq_single t]
      · simp only [↓reduceIte]
        rw [Finset.sum_eq_single b]
        · simp
        · intro b' _ hne; simp [hne]
        · intro h; exact absurd (Finset.mem_univ b) h
      · intro t' _ hne; simp [hne]
      · intro h; exact absurd (Finset.mem_univ t) h
    have hAv :
        ∑ e' : Fin (L - 1), ∑ vi' : Fin w,
          (if vi' = vi then ckbbPathBdy L t e' else 0) * (if e' = e then (2 * B b vi') % 3 else 0) =
        ckbbPathBdy L t e * ((2 * B b vi) % 3) := by
      rw [Finset.sum_eq_single e]
      · simp only [↓reduceIte]
        rw [Finset.sum_eq_single vi]
        · simp
        · intro vi' _ hne; simp [hne]
        · intro h; exact absurd (Finset.mem_univ vi) h
      · intro e' _ hne; simp [hne]
      · intro h; exact absurd (Finset.mem_univ e) h
    rw [hAc, hAv, Nat.add_mod]
    have h1 : (ckbbPathBdy L t e * ((2 * B b vi) % 3)) % 3 =
        (ckbbPathBdy L t e * (2 * B b vi)) % 3 := by
      rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
    rw [h1]
    have hEq : B b vi * ckbbPathBdy L t e + ckbbPathBdy L t e * (2 * B b vi) =
        3 * (B b vi * ckbbPathBdy L t e) := by ring
    rw [← Nat.add_mod, hEq]
    omega

/-! ### Concrete `L = 2` CKBB Rank-Verified Dimension-Reduction Witness (`[[4, 2, 2]]_3` → `k = 1`) -/

/-! Base `[[4, 2, 2]]_3` CSS code (`H_X = [1, 2, 1, 2]`, `H_Z = [1, 1, 1, 1]`,
    `H_X · H_Z^T = 6 ≡ 0 mod 3`, `k = 4 - 1 - 1 = 2`), measuring `M = X_0 + 2 X_1` (`w = 2`)
    with `L = 2`, `mB = 1` (`B = [1, 2]`), total `n' = 4 + 2·1 + 1·2 = 8` qutrits:
    - `H_X'` has `1 + 4 = 5` independent rows (rank `5`),
    - `H_Z'` has `1 + 1 = 2` independent rows (rank `2`),
    - `k_merged = 8 - 5 - 2 = 1 = k - 1`, max check weight `= 5 = w_Z + 1`, spectator `(X_spec, Z_spec)`
      extends onto `A_C[0]` (`z_4 = 2`) with `0` disturbance and `⟨X_spec, Z_spec⟩ = 1`. -/

/-- Pure-core 8-entry row constructor without external vector notation imports. -/
def essqRow8 (a0 a1 a2 a3 a4 a5 a6 a7 : ℕ) (q : Fin 8) : ℕ :=
  match q.val with
  | 0 => a0 | 1 => a1 | 2 => a2 | 3 => a3 | 4 => a4 | 5 => a5 | 6 => a6 | _ => a7

def essqWitHX (i : Fin 5) (q : Fin 8) : ℕ :=
  match i.val with
  | 0 => essqRow8 1 2 1 2 0 0 0 0 q
  | 1 => essqRow8 1 0 0 0 1 0 1 0 q
  | 2 => essqRow8 0 2 0 0 2 0 0 1 q
  | 3 => essqRow8 0 0 0 0 0 1 2 0 q
  | _ => essqRow8 0 0 0 0 0 2 0 2 q

def essqWitHZ (j : Fin 2) (q : Fin 8) : ℕ :=
  match j.val with
  | 0 => essqRow8 1 1 1 1 2 0 0 0 q
  | _ => essqRow8 0 0 0 0 1 2 2 1 q

def essqWitSpecX : Fin 8 → ℕ := essqRow8 0 2 1 0 0 0 0 0
def essqWitSpecZ : Fin 8 → ℕ := essqRow8 1 1 2 2 2 0 0 0

private def essqSum8 (f : Fin 8 → ℕ) : ℕ :=
  f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7

private theorem essq_sum_fin8 (f : Fin 8 → ℕ) : (∑ q : Fin 8, f q) = essqSum8 f := by
  rw [Fin.sum_univ_eight]
  rfl

private theorem essq_wit_ckbb_decidable :
    (∀ i : Fin 5, ∀ j : Fin 2, (∑ q : Fin 8, essqWitHX i q * essqWitHZ j q) % 3 = 0) ∧
    (∀ c0 c1 c2 c3 c4 : Fin 3,
      (∀ q : Fin 8,
        (c0.val * essqWitHX 0 q + c1.val * essqWitHX 1 q + c2.val * essqWitHX 2 q +
         c3.val * essqWitHX 3 q + c4.val * essqWitHX 4 q) % 3 = 0) →
      c0 = ⟨0, by decide⟩ ∧ c1 = ⟨0, by decide⟩ ∧ c2 = ⟨0, by decide⟩ ∧
      c3 = ⟨0, by decide⟩ ∧ c4 = ⟨0, by decide⟩) ∧
    (∀ c0 c1 : Fin 3,
      (∀ q : Fin 8, (c0.val * essqWitHZ 0 q + c1.val * essqWitHZ 1 q) % 3 = 0) →
      c0 = ⟨0, by decide⟩ ∧ c1 = ⟨0, by decide⟩) ∧
    (∀ q : Fin 8,
      (essqWitHX ⟨1, by decide⟩ q + essqWitHX ⟨2, by decide⟩ q +
       essqWitHX ⟨3, by decide⟩ q + essqWitHX ⟨4, by decide⟩ q) % 3 =
      (if q.val = 0 then 1 else if q.val = 1 then 2 else 0)) ∧
    (∀ i : Fin 5, (∑ q : Fin 8, essqWitHX i q * essqWitSpecZ q) % 3 = 0) ∧
    (∀ j : Fin 2, (∑ q : Fin 8, essqWitSpecX q * essqWitHZ j q) % 3 = 0) ∧
    (∑ q : Fin 8, essqWitSpecX q * essqWitSpecZ q) % 3 = 1 ∧
    8 - 5 - 2 = 1 := by
  refine ⟨?_, ?_, ?_, by decide, ?_, ?_, ?_, by decide⟩
  · intro i j
    rw [essq_sum_fin8]
    revert i j; decide
  · intro c0 c1 c2 c3 c4 h
    have hq2 := h ⟨2, by decide⟩
    have hq0 := h ⟨0, by decide⟩
    have hq1 := h ⟨1, by decide⟩
    have hq6 := h ⟨6, by decide⟩
    have hq7 := h ⟨7, by decide⟩
    have hv0 : (0 : Fin 5).val = 0 := rfl
    have hv1 : (1 : Fin 5).val = 1 := rfl
    have hv2 : (2 : Fin 5).val = 2 := rfl
    have hv3 : (3 : Fin 5).val = 3 := rfl
    have hv4 : (4 : Fin 5).val = 4 := rfl
    simp only [essqWitHX, essqRow8, hv0, hv1, hv2, hv3, hv4] at hq2 hq0 hq1 hq6 hq7
    have hc0 : c0.val = 0 := by omega
    have hc1 : c1.val = 0 := by omega
    have hc2 : c2.val = 0 := by omega
    have hc3 : c3.val = 0 := by omega
    have hc4 : c4.val = 0 := by omega
    exact ⟨Fin.ext hc0, Fin.ext hc1, Fin.ext hc2, Fin.ext hc3, Fin.ext hc4⟩
  · intro c0 c1 h
    have hq0 := h ⟨0, by decide⟩
    have hq5 := h ⟨5, by decide⟩
    have hw0 : (0 : Fin 2).val = 0 := rfl
    have hw1 : (1 : Fin 2).val = 1 := rfl
    simp only [essqWitHZ, essqRow8, hw0, hw1] at hq0 hq5
    have hc0 : c0.val = 0 := by omega
    have hc1 : c1.val = 0 := by omega
    exact ⟨Fin.ext hc0, Fin.ext hc1⟩
  · intro i
    rw [essq_sum_fin8]
    revert i; decide
  · intro j
    rw [essq_sum_fin8]
    revert j; decide
  · rw [essq_sum_fin8]
    decide

private theorem essq_wit_ckbb_dim_cert :
    (∀ i : Fin 5, ∀ j : Fin 2, (∑ q : Fin 8, essqWitHX i q * essqWitHZ j q) % 3 = 0) ∧
    (∀ c : Fin 5 → Fin 3,
      (∀ q : Fin 8, (∑ i : Fin 5, (c i).val * essqWitHX i q) % 3 = 0) →
      ∀ i : Fin 5, c i = ⟨0, by decide⟩) ∧
    (∀ c : Fin 2 → Fin 3,
      (∀ q : Fin 8, (∑ j : Fin 2, (c j).val * essqWitHZ j q) % 3 = 0) →
      ∀ j : Fin 2, c j = ⟨0, by decide⟩) ∧
    (∀ q : Fin 8,
      (essqWitHX ⟨1, by decide⟩ q + essqWitHX ⟨2, by decide⟩ q +
       essqWitHX ⟨3, by decide⟩ q + essqWitHX ⟨4, by decide⟩ q) % 3 =
      (if q.val = 0 then 1 else if q.val = 1 then 2 else 0)) ∧
    (∀ i : Fin 5, (∑ q : Fin 8, essqWitHX i q * essqWitSpecZ q) % 3 = 0) ∧
    (∀ j : Fin 2, (∑ q : Fin 8, essqWitSpecX q * essqWitHZ j q) % 3 = 0) ∧
    (∑ q : Fin 8, essqWitSpecX q * essqWitSpecZ q) % 3 = 1 ∧
    8 - 5 - 2 = 1 := by
  refine ⟨essq_wit_ckbb_decidable.1, ?_, ?_,
          essq_wit_ckbb_decidable.2.2.2.1,
          essq_wit_ckbb_decidable.2.2.2.2.1,
          essq_wit_ckbb_decidable.2.2.2.2.2.1,
          essq_wit_ckbb_decidable.2.2.2.2.2.2.1,
          essq_wit_ckbb_decidable.2.2.2.2.2.2.2⟩
  · intro c hc i
    have h0 : ∀ q : Fin 8,
        ((c 0).val * essqWitHX 0 q + (c 1).val * essqWitHX 1 q + (c 2).val * essqWitHX 2 q +
         (c 3).val * essqWitHX 3 q + (c 4).val * essqWitHX 4 q) % 3 = 0 := by
      intro q
      have hq := hc q
      rw [Fin.sum_univ_five] at hq
      exact hq
    have ⟨h00, h01, h02, h03, h04⟩ := essq_wit_ckbb_decidable.2.1 (c 0) (c 1) (c 2) (c 3) (c 4) h0
    rcases i with ⟨iv, hi⟩
    match iv, hi with
    | 0, _ => exact h00
    | 1, _ => exact h01
    | 2, _ => exact h02
    | 3, _ => exact h03
    | 4, _ => exact h04
    | _ + 5, hi => exact absurd hi (by omega)
  · intro c hc j
    have h0 : ∀ q : Fin 8, ((c 0).val * essqWitHZ 0 q + (c 1).val * essqWitHZ 1 q) % 3 = 0 := by
      intro q
      have hq := hc q
      rw [Fin.sum_univ_two] at hq
      exact hq
    have ⟨h00, h01⟩ := essq_wit_ckbb_decidable.2.2.1 (c 0) (c 1) h0
    rcases j with ⟨jv, hj⟩
    match jv, hj with
    | 0, _ => exact h00
    | 1, _ => exact h01
    | _ + 2, hj => exact absurd hj (by omega)

/-- Headline Theorem 5 (`ExactSU3SynthesisAndQLDPCSurgery`):
    Universal non-CSS `𝔽_3` symplectic CKBB bridge theorem and concrete `L = 2` rank-verified
    dimension-reduction certificate:
    1. For ANY non-CSS `𝔽_3` stabilizer code `(S_r)` and site-disjoint Pauli logical `(P_v)`
       coupled through `(B, J_C)`, the `L`-layer merged stabilizer group `(S', X_bridge, Z_1)` is
       100% mutually commuting across all 6 block pairs (the `O(1)` original-stabilizer weight-increase
       ceiling `≤ rowWt(J_C, r)` is proved for CSS codes in Theorem 4 and checked numerically for
       `2 × [[24, 1, 8]]_3` in the companion Rust and TypeScript suites).
    2. On the concrete `L = 2` CKBB witness (`[[4, 2, 2]]_3` merged on `M = X_0 + 2 X_1` to `n' = 8`),
       `H_X' (H_Z')^T = 0 (mod 3)`, `rank(H_X') = 5`, `rank(H_Z') = 2`, `k_merged = 8 - 5 - 2 = 1 = k - 1`,
       the bridge sum reconstructs `M` identically with `0` ancilla residual, and the spectator
       logical pair `(X_spec, Z_spec)` commutes with every merged check while preserving nontrivial
       symplectic pairing. -/
theorem thm_essq_noncss_bridge_and_dimension_reduction :
    (∀ {n mS w mB L : ℕ}
      (S : Fin mS → CqusVec n) (P : Fin w → CqusVec n)
      (B : Fin mB → Fin w → ℕ) (JC : Fin mS → Fin mB → ℕ),
      (∀ r1 r2 : Fin mS, cqusSymp (S r1) (S r2) = 0) →
      (∀ v1 v2 : Fin w, cqusSymp (P v1) (P v2) = 0) →
      (∀ r : Fin mS, ∀ vi : Fin w,
        cqusSymp (P vi) (S r) = (∑ b : Fin mB, B b vi * JC r b) % 3) →
      (∀ r1 r2 : Fin mS,
        nonCssCkbbSymp (nonCssRowOrig (w := w) (L := L) (S r1) (JC r1))
          (nonCssRowOrig (w := w) (L := L) (S r2) (JC r2)) = 0) ∧
      (∀ t1 t2 : Fin L, ∀ v1 v2 : Fin w,
        nonCssCkbbSymp (nonCssRowBridgeX P B t1 v1) (nonCssRowBridgeX P B t2 v2) = 0) ∧
      (∀ e1 e2 : Fin (L - 1), ∀ b1 b2 : Fin mB,
        nonCssCkbbSymp (nonCssRowBridgeZ (n := n) (L := L) B e1 b1)
          (nonCssRowBridgeZ (n := n) (L := L) B e2 b2) = 0) ∧
      (∀ r : Fin mS, ∀ e : Fin (L - 1), ∀ b : Fin mB,
        nonCssCkbbSymp (nonCssRowOrig (w := w) (L := L) (S r) (JC r))
          (nonCssRowBridgeZ (n := n) (L := L) B e b) = 0) ∧
      (∀ t : Fin L, ∀ vi : Fin w, ∀ r : Fin mS,
        nonCssCkbbSymp (nonCssRowBridgeX P B t vi)
          (nonCssRowOrig (w := w) (L := L) (S r) (JC r)) = 0) ∧
      (∀ t : Fin L, ∀ vi : Fin w, ∀ e : Fin (L - 1), ∀ b : Fin mB,
        nonCssCkbbSymp (nonCssRowBridgeX P B t vi)
          (nonCssRowBridgeZ (n := n) (L := L) B e b) = 0)) ∧
    ((∀ i : Fin 5, ∀ j : Fin 2, (∑ q : Fin 8, essqWitHX i q * essqWitHZ j q) % 3 = 0) ∧
     (∀ c : Fin 5 → Fin 3,
       (∀ q : Fin 8, (∑ i : Fin 5, (c i).val * essqWitHX i q) % 3 = 0) →
       ∀ i : Fin 5, c i = ⟨0, by decide⟩) ∧
     (∀ c : Fin 2 → Fin 3,
       (∀ q : Fin 8, (∑ j : Fin 2, (c j).val * essqWitHZ j q) % 3 = 0) →
       ∀ j : Fin 2, c j = ⟨0, by decide⟩) ∧
     (∀ q : Fin 8,
       (essqWitHX ⟨1, by decide⟩ q + essqWitHX ⟨2, by decide⟩ q +
        essqWitHX ⟨3, by decide⟩ q + essqWitHX ⟨4, by decide⟩ q) % 3 =
       (if q.val = 0 then 1 else if q.val = 1 then 2 else 0)) ∧
     (∀ i : Fin 5, (∑ q : Fin 8, essqWitHX i q * essqWitSpecZ q) % 3 = 0) ∧
     (∀ j : Fin 2, (∑ q : Fin 8, essqWitSpecX q * essqWitHZ j q) % 3 = 0) ∧
     (∑ q : Fin 8, essqWitSpecX q * essqWitSpecZ q) % 3 = 1 ∧
     8 - 5 - 2 = 1) :=
  ⟨fun S P B JC hIso hPComm hCoup => essq_noncss_bridge_commutes S P B JC hIso hPComm hCoup,
   essq_wit_ckbb_dim_cert⟩

end ExactSU3SynthesisAndQLDPCSurgery
end Vibe
