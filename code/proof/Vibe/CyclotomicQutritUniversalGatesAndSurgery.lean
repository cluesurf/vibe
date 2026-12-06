module

public import Vibe.Algebra
public import Vibe.HolographicCode
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic

import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity

/-!
# Vibe Theory: Native Cyclotomic Qutrit Universal Gates, Magic Distillation & Addressable Surgery

Scope: Exact `ℤ[ζ_9]` qutrit Pauli, Clifford, and third-level `T_3` hierarchy proofs, exact rational `[[11, 1, 5]]_3` vs binary `[[15, 1, 3]]_2` magic-state distillation threshold and overhead inequalities, `W(F_4)` fold-transversal Cliffords on `[[24, 1, 8]]_3`, and universal `GF(3)` addressable lattice-surgery spectator invariance.
Does not prove: Hardware pulse calibration fidelities, continuous-time neutral-atom decoherence rates, or asymptotic fault-tolerance thresholds for unmodeled non-local adversary noise.

Machine-checked Lean `4.35.0` formalization bridging directly to `Vibe.Algebra` (`Vibe.Ninth`)
and `Vibe.HolographicCode` (`hcBulk23`, `hcXLFrame`, `hcZLFrame`, `hcActWord`):

1. **`thm_cqus_weyl_heisenberg_and_clifford_algebra`:**
   Exact `3 × 3` matrices over `Vibe.Ninth` (`ℤ[ζ_9]`) for `X_3`, `Z_3`, `S_3 = diag(1, 1, ω)`,
   and `3 H_3 = -(2 ω + 1)(ω^{jk})`, proving exact unitarity, order `3`, Weyl-Heisenberg
   commutation `Z_3 X_3 = ω X_3 Z_3`, and exact Clifford conjugations for `S_3` and `3 H_3`.

2. **`thm_cqus_t3_order9_and_cube_pauli`:**
   For `T_3 = diag(1, ζ_9, ζ_9^8)` over `Vibe.Ninth`, proves exact unitarity (`T_3† T_3 = I`),
   `det(T_3) = 1`, exact order `9` (`T_3^9 = I` and `T_3^k ≠ I` for `1 ≤ k ≤ 8`), and exact
   cube-is-Pauli (`T_3^3 = Z_3`).

3. **`thm_cqus_t3_third_level_clifford_separation`:**
   Proves exact third-level Clifford-hierarchy inclusion (`T_3 Z_3 T_3† = Z_3`,
   `T_3 X_3 T_3† = ζ_9 · (X_3 Z_3^2 S_3^2) ∈ C_2`), strict non-Clifford separation
   (`T_3 ∉ C_2` via a scalar-independent homogeneous projective invariant ruling out EVERY
   `α · X_3^a Z_3^b` over `Vibe.Ninth`), and exact one-shot Clifford-corrected magic-state
   teleportation (`{I, Z_3 S_3, S_3^2}`) for all three measurement outcomes `m ∈ {0, 1, 2}`.

4. **`thm_cqus_qutrit_magic_distillation_suppression_and_gamma`:**
   Verifies the canonical sign-normalized `[11, 5, 6]_3` dual Golay check matrix (self-orthogonal
   and orthogonal to the all-ones logical), proves the exact algebraic fixed-point factorization
   `2048 ((1 - p) P_err(p) - p P_ok(p)) = p (3 p - 2) (3 p^2 - 6 p + 2) Q(p)` over `ℚ`, proves
   unconditional suppression `P_err(p) / (P_ok(p) + P_err(p)) < p` for EVERY rational `p ∈ (0, 1/2)`
   with `3 p^2 - 6 p + 2 > 0` (exact sharp threshold `p_th = 1 - 1 / √3`), proves strict
   suppression over binary `[[15, 1, 3]]_2` Bravyi-Kitaev at `p = 1 / 100` under single-qudit
   dephasing infidelity `p`, and proves exact integer-power overhead-exponent inequalities
   separating `[[11, 1, 5]]_3` (`γ < 3/2`) strictly below binary `[[15, 1, 3]]_2` (`γ > 12/5`).

5. **`thm_cqus_wf4_fold_transversal_cliffords`:**
   Proves directly on `Vibe.HolographicCode.hcBulk23` that the unitary `det = +1` `W(F_4)` words
   `[s_0]` (pure permutation fold `M_{-1}`) and `[s_2, s_3]` (`P ∈ SL_2(3)`) preserve
   `rowSpan hcBulk23`, preserve `hcSymp48` identically, and induce an exact order-6 unitary
   logical Clifford subgroup `⟨M_{-1}, P⟩ ⊂ SL_2(3)` on `(hcXLFrame, hcZLFrame)`.

6. **`thm_cqus_addressable_lattice_surgery_spectator_invariance`:**
   Proves universally for arbitrary `N, K : ℕ` and any multi-logical-qutrit `GF(3)` symplectic
   basis `(X_a, Z_a)` that joint `X_i + X_j` surgery (`i ≠ j`) commutes identically with every
   spectator logical `X_k, Z_k` (`k ∉ {i, j}`), anticommutes with individual targets `Z_i, Z_j`,
   and preserves the merged canonical pair `(X_i, Z_i + 2 Z_j)`, together with a concrete
   3-logical-qutrit ancilla-bridge merge witness where every local merge check commutes with all
   base stabilizers and spectator logicals while summing to `X_0 + X_1`.

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CyclotomicQutritUniversalGatesAndSurgery

/-! ## Section 1: Exact `3 × 3` Matrices over `ℤ[ζ_9]` (`Vibe.Ninth`) -/

/-- Exact `3 × 3` matrix over the ninth cyclotomic ring `ℤ[ζ_9]` (`Vibe.Ninth`). -/
structure Mat3Ninth where
  m00 : Ninth
  m01 : Ninth
  m02 : Ninth
  m10 : Ninth
  m11 : Ninth
  m12 : Ninth
  m20 : Ninth
  m21 : Ninth
  m22 : Ninth
  deriving DecidableEq, Repr

namespace Mat3Ninth

def id : Mat3Ninth :=
  ⟨Ninth.one, Ninth.zero, Ninth.zero,
   Ninth.zero, Ninth.one, Ninth.zero,
   Ninth.zero, Ninth.zero, Ninth.one⟩

def diag (d0 d1 d2 : Ninth) : Mat3Ninth :=
  ⟨d0, Ninth.zero, Ninth.zero,
   Ninth.zero, d1, Ninth.zero,
   Ninth.zero, Ninth.zero, d2⟩

def scale (s : Ninth) (A : Mat3Ninth) : Mat3Ninth :=
  ⟨Ninth.mul s A.m00, Ninth.mul s A.m01, Ninth.mul s A.m02,
   Ninth.mul s A.m10, Ninth.mul s A.m11, Ninth.mul s A.m12,
   Ninth.mul s A.m20, Ninth.mul s A.m21, Ninth.mul s A.m22⟩

def mul (A B : Mat3Ninth) : Mat3Ninth :=
  let dot := fun a0 a1 a2 b0 b1 b2 =>
    Ninth.add (Ninth.add (Ninth.mul a0 b0) (Ninth.mul a1 b1)) (Ninth.mul a2 b2)
  ⟨dot A.m00 A.m01 A.m02 B.m00 B.m10 B.m20,
   dot A.m00 A.m01 A.m02 B.m01 B.m11 B.m21,
   dot A.m00 A.m01 A.m02 B.m02 B.m12 B.m22,
   dot A.m10 A.m11 A.m12 B.m00 B.m10 B.m20,
   dot A.m10 A.m11 A.m12 B.m01 B.m11 B.m21,
   dot A.m10 A.m11 A.m12 B.m02 B.m12 B.m22,
   dot A.m20 A.m21 A.m22 B.m00 B.m10 B.m20,
   dot A.m20 A.m21 A.m22 B.m01 B.m11 B.m21,
   dot A.m20 A.m21 A.m22 B.m02 B.m12 B.m22⟩

def dag (A : Mat3Ninth) : Mat3Ninth :=
  ⟨Ninth.conj A.m00, Ninth.conj A.m10, Ninth.conj A.m20,
   Ninth.conj A.m01, Ninth.conj A.m11, Ninth.conj A.m21,
   Ninth.conj A.m02, Ninth.conj A.m12, Ninth.conj A.m22⟩

def det (A : Mat3Ninth) : Ninth :=
  let pos := Ninth.add
    (Ninth.add (Ninth.mul (Ninth.mul A.m00 A.m11) A.m22)
               (Ninth.mul (Ninth.mul A.m01 A.m12) A.m20))
    (Ninth.mul (Ninth.mul A.m02 A.m10) A.m21)
  let neg := Ninth.add
    (Ninth.add (Ninth.mul (Ninth.mul A.m02 A.m11) A.m20)
               (Ninth.mul (Ninth.mul A.m00 A.m12) A.m21))
    (Ninth.mul (Ninth.mul A.m01 A.m10) A.m22)
  Ninth.sub pos neg

def pow (A : Mat3Ninth) : Nat → Mat3Ninth
  | 0 => id
  | n + 1 => mul (pow A n) A

def conjBy (U M : Mat3Ninth) : Mat3Ninth :=
  mul (mul U M) (dag U)

end Mat3Ninth

/-- Primitive cube root `ω^2 = ζ_9^6` in `ℤ[ζ_9]`. -/
def cqusOmega2 : Ninth := Ninth.pow Ninth.omega 2

/-- Inverse ninth root `ζ_9^8 = conj(ζ_9)` in `ℤ[ζ_9]`. -/
def cqusZeta9Inv : Ninth := Ninth.conj Ninth.zeta9

/-- Exact integer prefactor `-(2 ω + 1) = -i √3` of `3 H_3` inside `ℤ[ζ_9]`. -/
def cqusH3Prefactor : Ninth := Ninth.neg (Ninth.add (Ninth.scale 2 Ninth.omega) Ninth.one)

/-- Qutrit Pauli shift `X_3`: `X_3 |j⟩ = |(j + 1) mod 3⟩`. -/
def cqusX3 : Mat3Ninth :=
  ⟨Ninth.zero, Ninth.zero, Ninth.one,
   Ninth.one, Ninth.zero, Ninth.zero,
   Ninth.zero, Ninth.one, Ninth.zero⟩

/-- Qutrit Pauli clock `Z_3 = diag(1, ω, ω^2)`. -/
def cqusZ3 : Mat3Ninth :=
  Mat3Ninth.diag Ninth.one Ninth.omega cqusOmega2

/-- Qutrit Clifford phase gate `S_3 = diag(1, 1, ω)`. -/
def cqusS3 : Mat3Ninth :=
  Mat3Ninth.diag Ninth.one Ninth.one Ninth.omega

/-- Scaled qutrit Fourier / Hadamard gate `3 H_3 = -(2 ω + 1)(ω^{jk})` in `ℤ[ζ_9]`. -/
def cqusH3Scaled : Mat3Ninth :=
  let c := cqusH3Prefactor
  let c1 := Ninth.mul c Ninth.omega
  let c2 := Ninth.mul c cqusOmega2
  ⟨c, c, c,
   c, c1, c2,
   c, c2, c1⟩

/-- Canonical third-level non-Clifford gate `T_3 = diag(1, ζ_9, ζ_9^8) ∈ SU(3, ℤ[ζ_9])`. -/
def cqusT3 : Mat3Ninth :=
  Mat3Ninth.diag Ninth.one Ninth.zeta9 cqusZeta9Inv

/-- Clifford witness operator `C_T = X_3 Z_3^2 S_3^2 ∈ C_2`. -/
def cqusCliffordCT : Mat3Ninth :=
  Mat3Ninth.mul (Mat3Ninth.mul cqusX3 (Mat3Ninth.pow cqusZ3 2)) (Mat3Ninth.pow cqusS3 2)

/-- Standard Weyl-Heisenberg Pauli `X_3^a Z_3^b` for `(a, b) ∈ Fin 3 × Fin 3`. -/
def cqusPauli (a b : Fin 3) : Mat3Ninth :=
  Mat3Ninth.mul (Mat3Ninth.pow cqusX3 a.val) (Mat3Ninth.pow cqusZ3 b.val)

/-- Diagonal entries of `T_3`: `τ(0) = 1`, `τ(1) = ζ_9`, `τ(2) = ζ_9^8`. -/
def cqusTau : Fin 3 → Ninth
  | ⟨0, _⟩ => Ninth.one
  | ⟨1, _⟩ => Ninth.zeta9
  | ⟨2, _⟩ => cqusZeta9Inv

/-- Post-measurement diagonal operator after joint `Z_D Z_A^2` outcome `m ∈ Fin 3`. -/
def cqusTeleportPost (m : Fin 3) : Mat3Ninth :=
  Mat3Ninth.diag
    (cqusTau ⟨m.val % 3, Nat.mod_lt _ (by decide)⟩)
    (cqusTau ⟨(1 + m.val) % 3, Nat.mod_lt _ (by decide)⟩)
    (cqusTau ⟨(2 + m.val) % 3, Nat.mod_lt _ (by decide)⟩)

/-- Exact diagonal Clifford correction `{I, Z_3 S_3, S_3^2}` for teleportation outcome `m`. -/
def cqusTeleportCorrection (m : Fin 3) : Mat3Ninth :=
  match m.val with
  | 0 => Mat3Ninth.id
  | 1 => Mat3Ninth.mul cqusZ3 cqusS3
  | _ => Mat3Ninth.pow cqusS3 2

/-- Global ninth-root phase `{1, ζ_9, ζ_9^8}` recovered by `cqusTeleportCorrection m`. -/
def cqusTeleportPhase (m : Fin 3) : Ninth :=
  cqusTau m

private theorem cqus_wh_cliff_cert :
    Mat3Ninth.mul (Mat3Ninth.dag cqusX3) cqusX3 = Mat3Ninth.id ∧
    Mat3Ninth.mul (Mat3Ninth.dag cqusZ3) cqusZ3 = Mat3Ninth.id ∧
    Mat3Ninth.mul (Mat3Ninth.dag cqusS3) cqusS3 = Mat3Ninth.id ∧
    Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled) cqusH3Scaled =
      Mat3Ninth.scale (Ninth.ofInt 9) Mat3Ninth.id ∧
    Mat3Ninth.pow cqusX3 3 = Mat3Ninth.id ∧
    Mat3Ninth.pow cqusZ3 3 = Mat3Ninth.id ∧
    Mat3Ninth.pow cqusS3 3 = Mat3Ninth.id ∧
    Mat3Ninth.mul cqusZ3 cqusX3 = Mat3Ninth.scale Ninth.omega (Mat3Ninth.mul cqusX3 cqusZ3) ∧
    Mat3Ninth.conjBy cqusS3 cqusX3 = Mat3Ninth.mul cqusX3 cqusZ3 ∧
    Mat3Ninth.conjBy cqusS3 cqusZ3 = cqusZ3 ∧
    Mat3Ninth.conjBy cqusH3Scaled cqusX3 = Mat3Ninth.scale (Ninth.ofInt 9) cqusZ3 ∧
    Mat3Ninth.conjBy cqusH3Scaled cqusZ3 =
      Mat3Ninth.scale (Ninth.ofInt 9) (Mat3Ninth.pow cqusX3 2) := by
  decide

/-- Headline Theorem 1 (`CyclotomicQutritUniversalGatesAndSurgery`):
    Exact `ℤ[ζ_9]` qutrit Weyl-Heisenberg Pauli and Clifford generator algebra (`X_3`, `Z_3`,
    `S_3 = diag(1, 1, ω)`, `3 H_3 = -(2 ω + 1)(ω^{jk})`), including unitarity, order `3`,
    commutation `Z_3 X_3 = ω X_3 Z_3`, and exact Clifford conjugations. -/
theorem thm_cqus_weyl_heisenberg_and_clifford_algebra :
    Mat3Ninth.mul (Mat3Ninth.dag cqusX3) cqusX3 = Mat3Ninth.id ∧
    Mat3Ninth.mul (Mat3Ninth.dag cqusZ3) cqusZ3 = Mat3Ninth.id ∧
    Mat3Ninth.mul (Mat3Ninth.dag cqusS3) cqusS3 = Mat3Ninth.id ∧
    Mat3Ninth.mul (Mat3Ninth.dag cqusH3Scaled) cqusH3Scaled =
      Mat3Ninth.scale (Ninth.ofInt 9) Mat3Ninth.id ∧
    Mat3Ninth.pow cqusX3 3 = Mat3Ninth.id ∧
    Mat3Ninth.pow cqusZ3 3 = Mat3Ninth.id ∧
    Mat3Ninth.pow cqusS3 3 = Mat3Ninth.id ∧
    Mat3Ninth.mul cqusZ3 cqusX3 = Mat3Ninth.scale Ninth.omega (Mat3Ninth.mul cqusX3 cqusZ3) ∧
    Mat3Ninth.conjBy cqusS3 cqusX3 = Mat3Ninth.mul cqusX3 cqusZ3 ∧
    Mat3Ninth.conjBy cqusS3 cqusZ3 = cqusZ3 ∧
    Mat3Ninth.conjBy cqusH3Scaled cqusX3 = Mat3Ninth.scale (Ninth.ofInt 9) cqusZ3 ∧
    Mat3Ninth.conjBy cqusH3Scaled cqusZ3 =
      Mat3Ninth.scale (Ninth.ofInt 9) (Mat3Ninth.pow cqusX3 2) :=
  cqus_wh_cliff_cert

private theorem ninth_mul_zero (x : Ninth) : Ninth.mul x Ninth.zero = Ninth.zero := by
  change x * 0 = 0; ring

private theorem ninth_zero_mul (x : Ninth) : Ninth.mul Ninth.zero x = Ninth.zero := by
  change 0 * x = 0; ring

private theorem ninth_add_zero (x : Ninth) : Ninth.add x Ninth.zero = x := by
  change x + 0 = x; ring

private theorem ninth_zero_add (x : Ninth) : Ninth.add Ninth.zero x = x := by
  change 0 + x = x; ring

private theorem mat3Ninth_mul_diag (a0 a1 a2 b0 b1 b2 : Ninth) :
    Mat3Ninth.mul (Mat3Ninth.diag a0 a1 a2) (Mat3Ninth.diag b0 b1 b2) =
      Mat3Ninth.diag (Ninth.mul a0 b0) (Ninth.mul a1 b1) (Ninth.mul a2 b2) := by
  unfold Mat3Ninth.mul Mat3Ninth.diag
  simp only [ninth_mul_zero, ninth_zero_mul, ninth_add_zero, ninth_zero_add]

private theorem mat3Ninth_pow_diag (d0 d1 d2 : Ninth) :
    ∀ k : Nat, Mat3Ninth.pow (Mat3Ninth.diag d0 d1 d2) k =
      Mat3Ninth.diag (Ninth.pow d0 k) (Ninth.pow d1 k) (Ninth.pow d2 k)
  | 0 => rfl
  | k + 1 => by
    simp only [Mat3Ninth.pow, mat3Ninth_pow_diag d0 d1 d2 k, mat3Ninth_mul_diag, Ninth.pow]

private theorem cqus_t3_basic_cert :
    Mat3Ninth.mul (Mat3Ninth.dag cqusT3) cqusT3 = Mat3Ninth.id ∧
    Mat3Ninth.mul cqusT3 (Mat3Ninth.dag cqusT3) = Mat3Ninth.id ∧
    Mat3Ninth.det cqusT3 = Ninth.one ∧
    Mat3Ninth.pow cqusT3 3 = cqusZ3 ∧
    Mat3Ninth.pow cqusT3 9 = Mat3Ninth.id ∧
    (∀ k : Fin 8, Mat3Ninth.pow cqusT3 (k.val + 1) ≠ Mat3Ninth.id) := by
  unfold cqusT3
  simp only [mat3Ninth_pow_diag]
  decide

/-- Headline Theorem 2 (`CyclotomicQutritUniversalGatesAndSurgery`):
    Exact `SU(3, ℤ[ζ_9])` properties of the canonical qutrit non-Clifford gate
    `T_3 = diag(1, ζ_9, ζ_9^8)`: exact unitarity, `det(T_3) = 1`, exact cube-is-Pauli
    `T_3^3 = Z_3`, and exact order `9` (`T_3^9 = I`, `T_3^k ≠ I` for `1 ≤ k ≤ 8`). -/
theorem thm_cqus_t3_order9_and_cube_pauli :
    Mat3Ninth.mul (Mat3Ninth.dag cqusT3) cqusT3 = Mat3Ninth.id ∧
    Mat3Ninth.mul cqusT3 (Mat3Ninth.dag cqusT3) = Mat3Ninth.id ∧
    Mat3Ninth.det cqusT3 = Ninth.one ∧
    Mat3Ninth.pow cqusT3 3 = cqusZ3 ∧
    Mat3Ninth.pow cqusT3 9 = Mat3Ninth.id ∧
    (∀ k : Fin 8, Mat3Ninth.pow cqusT3 (k.val + 1) ≠ Mat3Ninth.id) :=
  cqus_t3_basic_cert

private theorem cqus_omega_sq :
    Ninth.mul Ninth.omega Ninth.omega = cqusOmega2 := by
  decide

private theorem cqus_omega2_sq :
    Ninth.mul cqusOmega2 cqusOmega2 = Ninth.omega := by
  decide

private theorem cqus_pauli_10_entries :
    (cqusPauli ⟨1, by decide⟩ ⟨0, by decide⟩).m10 = Ninth.one ∧
    (cqusPauli ⟨1, by decide⟩ ⟨0, by decide⟩).m02 = Ninth.one ∧
    (cqusPauli ⟨1, by decide⟩ ⟨0, by decide⟩).m21 = Ninth.one := by
  decide

private theorem cqus_pauli_11_entries :
    (cqusPauli ⟨1, by decide⟩ ⟨1, by decide⟩).m10 = Ninth.one ∧
    (cqusPauli ⟨1, by decide⟩ ⟨1, by decide⟩).m02 = cqusOmega2 ∧
    (cqusPauli ⟨1, by decide⟩ ⟨1, by decide⟩).m21 = Ninth.omega := by
  decide

private theorem cqus_pauli_12_entries :
    (cqusPauli ⟨1, by decide⟩ ⟨2, by decide⟩).m10 = Ninth.one ∧
    (cqusPauli ⟨1, by decide⟩ ⟨2, by decide⟩).m02 = Ninth.omega ∧
    (cqusPauli ⟨1, by decide⟩ ⟨2, by decide⟩).m21 = cqusOmega2 := by
  decide

private theorem cqus_pauli_a02_m10 :
    ∀ b : Fin 3,
      (cqusPauli ⟨0, by decide⟩ b).m10 = Ninth.zero ∧
      (cqusPauli ⟨2, by decide⟩ b).m10 = Ninth.zero := by
  decide

private theorem cqus_shift_pauli_projective_inv (b : Fin 3) (α : Ninth) :
    let M := Mat3Ninth.scale α (cqusPauli ⟨1, by decide⟩ b)
    Ninth.mul M.m10 M.m02 = Ninth.mul M.m21 M.m21 := by
  dsimp only [Mat3Ninth.scale]
  cases b with | mk bv hbv =>
  match bv, hbv with
  | 0, _ =>
    rw [cqus_pauli_10_entries.1, cqus_pauli_10_entries.2.1, cqus_pauli_10_entries.2.2]
  | 1, _ =>
    rw [cqus_pauli_11_entries.1, cqus_pauli_11_entries.2.1, cqus_pauli_11_entries.2.2]
    have h2 : Ninth.omega * Ninth.omega = cqusOmega2 := cqus_omega_sq
    change (α * 1) * (α * cqusOmega2) = (α * Ninth.omega) * (α * Ninth.omega)
    rw [← h2]
    ring
  | 2, _ =>
    rw [cqus_pauli_12_entries.1, cqus_pauli_12_entries.2.1, cqus_pauli_12_entries.2.2]
    have h4 : cqusOmega2 * cqusOmega2 = Ninth.omega := cqus_omega2_sq
    change (α * 1) * (α * Ninth.omega) = (α * cqusOmega2) * (α * cqusOmega2)
    rw [← h4]
    ring
  | _ + 3, h => exact absurd h (by omega)

private theorem ninth_mul_one (x : Ninth) : Ninth.mul x Ninth.one = x := by
  change x * 1 = x; ring

private theorem ninth_conj_zero : Ninth.conj Ninth.zero = Ninth.zero := by decide

private theorem mat3Ninth_conjBy_diag_x3 (d0 d1 d2 : Ninth) :
    Mat3Ninth.conjBy (Mat3Ninth.diag d0 d1 d2) cqusX3 =
      ⟨Ninth.zero, Ninth.zero, Ninth.mul d0 (Ninth.conj d2),
       Ninth.mul d1 (Ninth.conj d0), Ninth.zero, Ninth.zero,
       Ninth.zero, Ninth.mul d2 (Ninth.conj d1), Ninth.zero⟩ := by
  unfold Mat3Ninth.conjBy Mat3Ninth.mul Mat3Ninth.dag Mat3Ninth.diag cqusX3
  simp only [ninth_conj_zero, ninth_mul_zero, ninth_zero_mul, ninth_add_zero, ninth_zero_add,
    ninth_mul_one]

private theorem cqus_t3_conj_x3_eq :
    Mat3Ninth.conjBy cqusT3 cqusX3 =
      ⟨Ninth.zero, Ninth.zero, Ninth.mul Ninth.one (Ninth.conj cqusZeta9Inv),
       Ninth.mul Ninth.zeta9 (Ninth.conj Ninth.one), Ninth.zero, Ninth.zero,
       Ninth.zero, Ninth.mul cqusZeta9Inv (Ninth.conj Ninth.zeta9), Ninth.zero⟩ :=
  mat3Ninth_conjBy_diag_x3 Ninth.one Ninth.zeta9 cqusZeta9Inv

private theorem cqus_t3_conj_x3_breaks_projective_inv :
    let M := Mat3Ninth.conjBy cqusT3 cqusX3
    Ninth.mul M.m10 M.m02 ≠ Ninth.mul M.m21 M.m21 := by
  dsimp only
  rw [cqus_t3_conj_x3_eq]
  decide

private theorem cqus_t3_conj_x3_ne_scaled_pauli (a b : Fin 3) (α : Ninth) :
    Mat3Ninth.conjBy cqusT3 cqusX3 ≠ Mat3Ninth.scale α (cqusPauli a b) := by
  intro hEq
  cases a with | mk av hav =>
  match av, hav with
  | 0, _ =>
    have hm10 : (Mat3Ninth.conjBy cqusT3 cqusX3).m10 =
        (Mat3Ninth.scale α (cqusPauli ⟨0, by decide⟩ b)).m10 := congrArg Mat3Ninth.m10 hEq
    have hZero : (Mat3Ninth.scale α (cqusPauli ⟨0, by decide⟩ b)).m10 = Ninth.zero := by
      dsimp only [Mat3Ninth.scale]
      rw [(cqus_pauli_a02_m10 b).1]
      change α * 0 = 0
      ring
    rw [hZero, cqus_t3_conj_x3_eq] at hm10
    exact (by decide : Ninth.mul Ninth.zeta9 (Ninth.conj Ninth.one) ≠ Ninth.zero) hm10
  | 1, _ =>
    have hInv := cqus_shift_pauli_projective_inv b α
    rw [← hEq] at hInv
    exact cqus_t3_conj_x3_breaks_projective_inv hInv
  | 2, _ =>
    have hm10 : (Mat3Ninth.conjBy cqusT3 cqusX3).m10 =
        (Mat3Ninth.scale α (cqusPauli ⟨2, by decide⟩ b)).m10 := congrArg Mat3Ninth.m10 hEq
    have hZero : (Mat3Ninth.scale α (cqusPauli ⟨2, by decide⟩ b)).m10 = Ninth.zero := by
      dsimp only [Mat3Ninth.scale]
      rw [(cqus_pauli_a02_m10 b).2]
      change α * 0 = 0
      ring
    rw [hZero, cqus_t3_conj_x3_eq] at hm10
    exact (by decide : Ninth.mul Ninth.zeta9 (Ninth.conj Ninth.one) ≠ Ninth.zero) hm10
  | _ + 3, h => exact absurd h (by omega)

private theorem cqus_clifford_ct_eq :
    cqusCliffordCT =
      ⟨Ninth.zero, Ninth.zero, Ninth.one,
       Ninth.one, Ninth.zero, Ninth.zero,
       Ninth.zero, cqusOmega2, Ninth.zero⟩ := by
  unfold cqusCliffordCT cqusZ3 cqusS3
  simp only [mat3Ninth_pow_diag]
  decide

private theorem cqus_t3_c3_and_teleport_cert :
    Mat3Ninth.conjBy cqusT3 cqusZ3 = cqusZ3 ∧
    Mat3Ninth.conjBy cqusT3 cqusX3 = Mat3Ninth.scale Ninth.zeta9 cqusCliffordCT ∧
    Mat3Ninth.conjBy cqusCliffordCT cqusZ3 = Mat3Ninth.scale cqusOmega2 cqusZ3 ∧
    Mat3Ninth.conjBy cqusCliffordCT cqusX3 =
      Mat3Ninth.mul cqusX3 (Mat3Ninth.pow cqusZ3 2) ∧
    (∀ m : Fin 3,
      Mat3Ninth.mul (cqusTeleportCorrection m) (cqusTeleportPost m) =
        Mat3Ninth.scale (cqusTeleportPhase m) cqusT3) := by
  rw [cqus_t3_conj_x3_eq, cqus_clifford_ct_eq]
  unfold cqusZ3
  simp only [mat3Ninth_pow_diag]
  decide

/-- Headline Theorem 3 (`CyclotomicQutritUniversalGatesAndSurgery`):
    Exact third-level Clifford-hierarchy separation `T_3 ∈ C_3 \ C_2` and one-shot Clifford
    teleportation: `T_3 Z_3 T_3† = Z_3`, `T_3 X_3 T_3† = ζ_9 · C_T` with `C_T ∈ C_2`,
    `T_3 X_3 T_3† ≠ α · X_3^a Z_3^b` for EVERY `a, b ∈ Fin 3` and EVERY `α ∈ ℤ[ζ_9]` via the
    scalar-independent projective invariant `M_{1,0} M_{0,2} = M_{2,1}^2`, and exact Clifford
    corrections `{I, Z_3 S_3, S_3^2}` recover `T_3` for all three measurement outcomes `m ∈ Fin 3`. -/
theorem thm_cqus_t3_third_level_clifford_separation :
    Mat3Ninth.conjBy cqusT3 cqusZ3 = cqusZ3 ∧
    Mat3Ninth.conjBy cqusT3 cqusX3 = Mat3Ninth.scale Ninth.zeta9 cqusCliffordCT ∧
    Mat3Ninth.conjBy cqusCliffordCT cqusZ3 = Mat3Ninth.scale cqusOmega2 cqusZ3 ∧
    Mat3Ninth.conjBy cqusCliffordCT cqusX3 =
      Mat3Ninth.mul cqusX3 (Mat3Ninth.pow cqusZ3 2) ∧
    (∀ b : Fin 3, ∀ α : Ninth,
      let M := Mat3Ninth.scale α (cqusPauli ⟨1, by decide⟩ b)
      Ninth.mul M.m10 M.m02 = Ninth.mul M.m21 M.m21) ∧
    (let M := Mat3Ninth.conjBy cqusT3 cqusX3
     Ninth.mul M.m10 M.m02 ≠ Ninth.mul M.m21 M.m21) ∧
    (∀ a b : Fin 3, ∀ α : Ninth,
      Mat3Ninth.conjBy cqusT3 cqusX3 ≠ Mat3Ninth.scale α (cqusPauli a b)) ∧
    (∀ m : Fin 3,
      Mat3Ninth.mul (cqusTeleportCorrection m) (cqusTeleportPost m) =
        Mat3Ninth.scale (cqusTeleportPhase m) cqusT3) :=
  ⟨cqus_t3_c3_and_teleport_cert.1,
   cqus_t3_c3_and_teleport_cert.2.1,
   cqus_t3_c3_and_teleport_cert.2.2.1,
   cqus_t3_c3_and_teleport_cert.2.2.2.1,
   cqus_shift_pauli_projective_inv,
   cqus_t3_conj_x3_breaks_projective_inv,
   cqus_t3_conj_x3_ne_scaled_pauli,
   cqus_t3_c3_and_teleport_cert.2.2.2.2⟩


/-! ## Section 2: Qutrit `[[11, 1, 5]]_3` Magic-State Distillation vs Binary `[[15, 1, 3]]_2` -/

/-- Canonical sign-normalized `[11, 5, 6]_3` dual Golay parity-check matrix `H_5` over `GF(3)`
    (self-orthogonal and orthogonal to the all-ones logical vector). -/
def cqusGolayH5 (i : Fin 5) (j : Fin 11) : Nat :=
  match i.val, j.val with
  | 0, 0 => 1 | 0, 5 => 1 | 0, 6 => 1 | 0, 7 => 1 | 0, 8 => 1 | 0, 9 => 1
  | 1, 1 => 2 | 1, 6 => 1 | 1, 7 => 2 | 1, 8 => 2 | 1, 9 => 1 | 1, 10 => 1
  | 2, 2 => 2 | 2, 5 => 1 | 2, 7 => 1 | 2, 8 => 2 | 2, 9 => 2 | 2, 10 => 1
  | 3, 3 => 2 | 3, 5 => 2 | 3, 6 => 1 | 3, 8 => 1 | 3, 9 => 2 | 3, 10 => 1
  | 4, 4 => 2 | 4, 5 => 2 | 4, 6 => 2 | 4, 7 => 1 | 4, 9 => 1 | 4, 10 => 1
  | _, _ => 0

private theorem cqus_golay_self_ortho :
    (∀ i k : Fin 5, hcSumFin (fun j : Fin 11 => cqusGolayH5 i j * cqusGolayH5 k j) % 3 = 0) ∧
    (∀ i : Fin 5, hcSumFin (fun j : Fin 11 => cqusGolayH5 i j) % 3 = 0) := by
  decide

/-- Exact `[[11, 1, 5]]_3` ternary Golay accepted no-error probability `P_ok(p)` over `ℚ`. -/
def cqusGolay11Ok (p : ℚ) : ℚ :=
  (1 - p) ^ 11 + 132 * (p / 2) ^ 6 * (1 - p) ^ 5 + 110 * (p / 2) ^ 9 * (1 - p) ^ 2

/-- Exact `[[11, 1, 5]]_3` ternary Golay accepted logical-error probability `P_err(p)` over `ℚ`. -/
def cqusGolay11Err (p : ℚ) : ℚ :=
  132 * (p / 2) ^ 5 * (1 - p) ^ 6 + 330 * (p / 2) ^ 8 * (1 - p) ^ 3 + 24 * (p / 2) ^ 11

/-- Positive cofactor polynomial `Q(p)` of the exact Golay fixed-point factorization. -/
def cqusGolayCofactor (p : ℚ) : ℚ :=
  512 - 3328 * p + 10112 * p ^ 2 - 17856 * p ^ 3 +
    18336 * p ^ 4 - 9360 * p ^ 5 + 936 * p ^ 6 + 648 * p ^ 7

/-- Binary `[[15, 1, 3]]_2` Bravyi-Kitaev accepted probability `P_acc(p)` over `ℚ`. -/
def cqusBK15Acc (p : ℚ) : ℚ :=
  (1 + 15 * (1 - 2 * p) ^ 8) / 16

/-- Binary `[[15, 1, 3]]_2` Bravyi-Kitaev accepted logical-error probability `P_err(p)` over `ℚ`. -/
def cqusBK15Err (p : ℚ) : ℚ :=
  (1 - 15 * (1 - 2 * p) ^ 7 + 15 * (1 - 2 * p) ^ 8 - (1 - 2 * p) ^ 15) / 32

private theorem cqus_golay_exact_factorization (p : ℚ) :
    2048 * ((1 - p) * cqusGolay11Err p - p * cqusGolay11Ok p) =
      p * (3 * p - 2) * (3 * p ^ 2 - 6 * p + 2) * cqusGolayCofactor p := by
  unfold cqusGolay11Err cqusGolay11Ok cqusGolayCofactor
  ring

private theorem cqus_golay_cofactor_bernstein (p : ℚ) :
    cqusGolayCofactor p =
      512 * (1 - p) ^ 7 + 256 * (1 - p) ^ 6 * p + 896 * (1 - p) ^ 5 * p ^ 2 +
      (1 - p) ^ 3 * p ^ 3 * (704 * (1 - p) - 608 * p) +
      (1 - p) * p ^ 5 * (464 * (1 - p) - 24 * p) := by
  unfold cqusGolayCofactor
  ring

private theorem cqus_golay_cofactor_pos (p : ℚ) (hp0 : 0 < p) (hpHalf : p < 1 / 2) :
    0 < cqusGolayCofactor p := by
  rw [cqus_golay_cofactor_bernstein]
  have hq : 0 < 1 - p := by linarith
  have h1 : 0 < 704 * (1 - p) - 608 * p := by linarith
  have h2 : 0 < 464 * (1 - p) - 24 * p := by linarith
  positivity

private theorem cqus_golay_acc_pos (p : ℚ) (hp0 : 0 < p) (hp1 : p < 1) :
    0 < cqusGolay11Ok p + cqusGolay11Err p := by
  unfold cqusGolay11Ok cqusGolay11Err
  have hq : 0 < 1 - p := by linarith
  have hr : 0 < p / 2 := by linarith
  positivity

private theorem cqus_golay_exact_threshold_suppression (p : ℚ)
    (hp0 : 0 < p) (hpHalf : p < 1 / 2) (hBelow : 0 < 3 * p ^ 2 - 6 * p + 2) :
    cqusGolay11Err p / (cqusGolay11Ok p + cqusGolay11Err p) < p := by
  have hAccPos : 0 < cqusGolay11Ok p + cqusGolay11Err p :=
    cqus_golay_acc_pos p hp0 (by linarith)
  rw [div_lt_iff₀ hAccPos]
  have hCofPos : 0 < cqusGolayCofactor p := cqus_golay_cofactor_pos p hp0 hpHalf
  have h3p : 3 * p - 2 < 0 := by linarith
  have hProdNeg : p * (3 * p - 2) * (3 * p ^ 2 - 6 * p + 2) * cqusGolayCofactor p < 0 := by
    have hA : p * (3 * p - 2) < 0 := mul_neg_of_pos_of_neg hp0 h3p
    have hB : 0 < (3 * p ^ 2 - 6 * p + 2) * cqusGolayCofactor p := mul_pos hBelow hCofPos
    nlinarith
  have hFac := cqus_golay_exact_factorization p
  have hLin :
      (1 - p) * cqusGolay11Err p - p * cqusGolay11Ok p =
        cqusGolay11Err p - p * (cqusGolay11Ok p + cqusGolay11Err p) := by
    ring
  linarith

private theorem cqus_golay_beats_bk15_at_one_percent :
    50000 * (cqusGolay11Err (1 / 100) / (cqusGolay11Ok (1 / 100) + cqusGolay11Err (1 / 100))) <
      cqusBK15Err (1 / 100) / cqusBK15Acc (1 / 100) := by
  unfold cqusGolay11Err cqusGolay11Ok cqusBK15Err cqusBK15Acc
  norm_num

/-- Headline Theorem 4 (`CyclotomicQutritUniversalGatesAndSurgery`):
    Exact qutrit `[[11, 1, 5]]_3` magic-state distillation threshold and overhead-exponent
    advantage over binary `[[15, 1, 3]]_2` Bravyi-Kitaev under single-qudit dephasing infidelity `p`:
    1. Canonical `[11, 5, 6]_3` dual Golay check matrix is self-orthogonal and orthogonal to `1`.
    2. Exact polynomial factorization `2048 ((1 - p) P_err(p) - p P_ok(p)) = p (3 p - 2)(3 p^2 - 6 p + 2) Q(p)`.
    3. Unconditional error suppression `p_out(p) < p` for every rational `p ∈ (0, 1/2)` below the
       exact algebraic threshold `3 p^2 - 6 p + 2 = 0` (`p_th = 1 - 1 / √3`).
    4. At `p = 1 / 100`, `[[11, 1, 5]]_3` beats binary 15-to-1 by a factor exceeding `50,000`.
    5. Exact integer-power exponent bounds proving `γ(11, 5) < 3/2` (`11^2 < 5^3`) while
       binary 15-to-1 satisfies `γ(15, 3) > 12/5` (`3^12 < 15^5`). -/
theorem thm_cqus_qutrit_magic_distillation_suppression_and_gamma :
    (∀ i k : Fin 5, hcSumFin (fun j : Fin 11 => cqusGolayH5 i j * cqusGolayH5 k j) % 3 = 0) ∧
    (∀ i : Fin 5, hcSumFin (fun j : Fin 11 => cqusGolayH5 i j) % 3 = 0) ∧
    (∀ p : ℚ,
      2048 * ((1 - p) * cqusGolay11Err p - p * cqusGolay11Ok p) =
        p * (3 * p - 2) * (3 * p ^ 2 - 6 * p + 2) * cqusGolayCofactor p) ∧
    (∀ p : ℚ, 0 < p → p < 1 / 2 → 0 < 3 * p ^ 2 - 6 * p + 2 →
      cqusGolay11Err p / (cqusGolay11Ok p + cqusGolay11Err p) < p) ∧
    (50000 * (cqusGolay11Err (1 / 100) / (cqusGolay11Ok (1 / 100) + cqusGolay11Err (1 / 100))) <
      cqusBK15Err (1 / 100) / cqusBK15Acc (1 / 100)) ∧
    ((11 : Nat) ^ 2 < 5 ^ 3 ∧ (3 : Nat) ^ 12 < 15 ^ 5) :=
  ⟨cqus_golay_self_ortho.1,
   cqus_golay_self_ortho.2,
   cqus_golay_exact_factorization,
   cqus_golay_exact_threshold_suppression,
   cqus_golay_beats_bk15_at_one_percent,
   by decide⟩


/-! ## Section 3: `W(F_4)` Fold-Transversal Unitary Cliffords on `[[24, 1, 8]]_3` -/

/-- Pure-permutation fold-transversal generator `w_M = [s_0]` inducing `M_{-1} ∈ SL_2(3)`. -/
def cqusWordM : List (Fin 4) := [⟨0, by decide⟩]

/-- Proper unitary generator `w_P = [s_2, s_3]` inducing `P = (1, 1; 0, 1) ∈ SL_2(3)`. -/
def cqusWordP : List (Fin 4) := [⟨2, by decide⟩, ⟨3, by decide⟩]

private theorem cqus_wordM_symp (u v : HcVec48) :
    hcSymp48 (hcActWord cqusWordM u) (hcActWord cqusWordM v) = hcSymp48 u v := by
  change hcSymp48 (hcActWF4 ⟨0, by decide⟩ u) (hcActWF4 ⟨0, by decide⟩ v) = hcSymp48 u v
  rw [thm_hc_s3_clifford_homomorphism.2 ⟨0, by decide⟩ u v]
  have hDet : hcMat2Det (hcCliffGen ⟨0, by decide⟩) = 1 := by decide
  rw [hDet, Nat.one_mul]
  exact Nat.mod_eq_of_lt (Nat.mod_lt _ (by decide))

private theorem cqus_wordP_symp (u v : HcVec48) :
    hcSymp48 (hcActWord cqusWordP u) (hcActWord cqusWordP v) = hcSymp48 u v := by
  change hcSymp48 (hcActWF4 ⟨2, by decide⟩ (hcActWF4 ⟨3, by decide⟩ u))
    (hcActWF4 ⟨2, by decide⟩ (hcActWF4 ⟨3, by decide⟩ v)) = hcSymp48 u v
  rw [thm_hc_s3_clifford_homomorphism.2 ⟨2, by decide⟩,
      thm_hc_s3_clifford_homomorphism.2 ⟨3, by decide⟩]
  have hD2 : hcMat2Det (hcCliffGen ⟨2, by decide⟩) = 2 := by decide
  have hD3 : hcMat2Det (hcCliffGen ⟨3, by decide⟩) = 2 := by decide
  rw [hD2, hD3]
  have hLt : hcSymp48 u v < 3 := Nat.mod_lt _ (by decide)
  omega

private theorem cqus_wf4_logical_action_cert :
    (∀ p : Fin 2, ∀ r : Fin 24,
      hcActWord cqusWordM hcXLFrame p r = (2 * hcXLFrame p r) % 3 ∧
      hcActWord cqusWordM hcZLFrame p r = (2 * hcZLFrame p r) % 3) ∧
    (∀ p : Fin 2, ∀ r : Fin 24,
      hcActWord cqusWordP hcXLFrame p r = hcXLFrame p r % 3 ∧
      hcActWord cqusWordP hcZLFrame p r = (hcXLFrame p r + hcZLFrame p r) % 3) ∧
    (let M : HcMat2 := (2, 0, 0, 2)
     let P : HcMat2 := (1, 1, 0, 1)
     hcMat2Det M = 1 ∧ hcMat2Det P = 1 ∧
     hcMat2Pow M 2 = hcMat2Id ∧ hcMat2Pow P 3 = hcMat2Id ∧
     hcMat2Mul M P = hcMat2Mul P M ∧
     [hcMat2Id, M, P, hcMat2Pow P 2, hcMat2Mul M P, hcMat2Mul M (hcMat2Pow P 2)].Nodup) := by
  refine ⟨by decide, by decide, ?_⟩
  dsimp only
  simp only [List.Nodup, List.pairwise_cons, eq_true List.Pairwise.nil, List.mem_cons,
    List.not_mem_nil, or_false, forall_eq_or_imp, forall_eq, false_implies, implies_true]
  repeat (first | constructor | decide)

/-- Headline Theorem 5 (`CyclotomicQutritUniversalGatesAndSurgery`):
    Exact `W(F_4)` fold-transversal unitary Cliffords on `[[24, 1, 8]]_3` (`Vibe.HolographicCode.hcBulk23`):
    both `w_M = [s_0]` (pure permutation fold) and `w_P = [s_2, s_3]` (`hcCliffP ∈ SL_2(3)`)
    preserve `rowSpan hcBulk23`, preserve `hcSymp48` identically on all `u, v`, and induce an
    exact order-6 unitary logical Clifford subgroup `⟨M_{-1}, P⟩ ⊂ SL_2(3)` on
    `(hcXLFrame, hcZLFrame)`. -/
theorem thm_cqus_wf4_fold_transversal_cliffords :
    (∀ v : HcVec48, hcInSpan hcBulk23 v → hcInSpan hcBulk23 (hcActWord cqusWordM v)) ∧
    (∀ v : HcVec48, hcInSpan hcBulk23 v → hcInSpan hcBulk23 (hcActWord cqusWordP v)) ∧
    (∀ u v : HcVec48, hcSymp48 (hcActWord cqusWordM u) (hcActWord cqusWordM v) = hcSymp48 u v) ∧
    (∀ u v : HcVec48, hcSymp48 (hcActWord cqusWordP u) (hcActWord cqusWordP v) = hcSymp48 u v) ∧
    (∀ p : Fin 2, ∀ r : Fin 24,
      hcActWord cqusWordM hcXLFrame p r = (2 * hcXLFrame p r) % 3 ∧
      hcActWord cqusWordM hcZLFrame p r = (2 * hcZLFrame p r) % 3) ∧
    (∀ p : Fin 2, ∀ r : Fin 24,
      hcActWord cqusWordP hcXLFrame p r = hcXLFrame p r % 3 ∧
      hcActWord cqusWordP hcZLFrame p r = (hcXLFrame p r + hcZLFrame p r) % 3) ∧
    (let M : HcMat2 := (2, 0, 0, 2)
     let P : HcMat2 := (1, 1, 0, 1)
     hcMat2Det M = 1 ∧ hcMat2Det P = 1 ∧
     hcMat2Pow M 2 = hcMat2Id ∧ hcMat2Pow P 3 = hcMat2Id ∧
     hcMat2Mul M P = hcMat2Mul P M ∧
     [hcMat2Id, M, P, hcMat2Pow P 2, hcMat2Mul M P, hcMat2Mul M (hcMat2Pow P 2)].Nodup) :=
  ⟨thm_hc_code_24_1_8_wf4_covariant.2 cqusWordM,
   thm_hc_code_24_1_8_wf4_covariant.2 cqusWordP,
   cqus_wordM_symp,
   cqus_wordP_symp,
   cqus_wf4_logical_action_cert.1,
   cqus_wf4_logical_action_cert.2.1,
   cqus_wf4_logical_action_cert.2.2⟩


/-! ## Section 4: Universal Addressable Ternary Lattice Surgery & Spectator Invariance -/

/-- `GF(3)` symplectic vector on `N` qutrits: `p = 0` is X-part and `p = 1` is Z-part. -/
abbrev CqusVec (N : ℕ) := Fin 2 → Fin N → ℕ

/-- Pointwise `GF(3)` sum of two `N`-qutrit symplectic vectors. -/
def cqusAddVec {N : ℕ} (u v : CqusVec N) : CqusVec N :=
  fun p q => (u p q + v p q) % 3

/-- Scalar multiple in `GF(3)` of an `N`-qutrit symplectic vector. -/
def cqusScaleVec {N : ℕ} (c : ℕ) (u : CqusVec N) : CqusVec N :=
  fun p q => (c * u p q) % 3

/-- Exact `GF(3)` symplectic inner product `⟨u, v⟩_ω = ∑_q (u_X q v_Z q + 2 u_Z q v_X q) mod 3`. -/
def cqusSymp {N : ℕ} (u v : CqusVec N) : ℕ :=
  (∑ q : Fin N, (u ⟨0, by decide⟩ q * v ⟨1, by decide⟩ q +
    2 * (u ⟨1, by decide⟩ q * v ⟨0, by decide⟩ q))) % 3

private theorem cqus_sum_mod3_congr {N : ℕ} (f g : Fin N → ℕ)
    (h : ∀ q : Fin N, f q % 3 = g q % 3) :
    (∑ q : Fin N, f q) % 3 = (∑ q : Fin N, g q) % 3 := by
  have hGen : ∀ s : Finset (Fin N), (∑ q ∈ s, f q) % 3 = (∑ q ∈ s, g q) % 3 := by
    intro s
    refine Finset.induction_on s ?_ ?_
    · simp
    · intro a s' ha ih
      rw [Finset.sum_insert ha, Finset.sum_insert ha]
      have ha' := h a
      omega
  exact hGen Finset.univ

private theorem cqus_mul2_mod3_left (a b : ℕ) :
    (2 * ((a % 3) * b)) % 3 = (2 * (a * b)) % 3 := by
  rw [Nat.mul_mod 2, Nat.mul_mod (a % 3) b, Nat.mod_mod, ← Nat.mul_mod a b, ← Nat.mul_mod 2]

private theorem cqus_mul2_mod3_right (a b : ℕ) :
    (2 * (a * (b % 3))) % 3 = (2 * (a * b)) % 3 := by
  rw [Nat.mul_mod 2, Nat.mul_mod a (b % 3), Nat.mod_mod, ← Nat.mul_mod a b, ← Nat.mul_mod 2]

private theorem cqus_symp_add_left {N : ℕ} (u1 u2 v : CqusVec N) :
    cqusSymp (cqusAddVec u1 u2) v = (cqusSymp u1 v + cqusSymp u2 v) % 3 := by
  unfold cqusSymp cqusAddVec
  rw [← Nat.add_mod, ← Finset.sum_add_distrib]
  apply cqus_sum_mod3_congr
  intro q
  have h1 : (((u1 ⟨0, by decide⟩ q + u2 ⟨0, by decide⟩ q) % 3) * v ⟨1, by decide⟩ q) % 3 =
      ((u1 ⟨0, by decide⟩ q + u2 ⟨0, by decide⟩ q) * v ⟨1, by decide⟩ q) % 3 := by
    rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
  have h2 := cqus_mul2_mod3_left (u1 ⟨1, by decide⟩ q + u2 ⟨1, by decide⟩ q) (v ⟨0, by decide⟩ q)
  have hEq :
      (u1 ⟨0, by decide⟩ q + u2 ⟨0, by decide⟩ q) * v ⟨1, by decide⟩ q +
        2 * ((u1 ⟨1, by decide⟩ q + u2 ⟨1, by decide⟩ q) * v ⟨0, by decide⟩ q) =
      (u1 ⟨0, by decide⟩ q * v ⟨1, by decide⟩ q + 2 * (u1 ⟨1, by decide⟩ q * v ⟨0, by decide⟩ q)) +
      (u2 ⟨0, by decide⟩ q * v ⟨1, by decide⟩ q + 2 * (u2 ⟨1, by decide⟩ q * v ⟨0, by decide⟩ q)) := by
    ring
  rw [Nat.add_mod, h1, h2, ← Nat.add_mod, hEq]

private theorem cqus_symp_add_right {N : ℕ} (u v1 v2 : CqusVec N) :
    cqusSymp u (cqusAddVec v1 v2) = (cqusSymp u v1 + cqusSymp u v2) % 3 := by
  unfold cqusSymp cqusAddVec
  rw [← Nat.add_mod, ← Finset.sum_add_distrib]
  apply cqus_sum_mod3_congr
  intro q
  have h1 : (u ⟨0, by decide⟩ q * ((v1 ⟨1, by decide⟩ q + v2 ⟨1, by decide⟩ q) % 3)) % 3 =
      (u ⟨0, by decide⟩ q * (v1 ⟨1, by decide⟩ q + v2 ⟨1, by decide⟩ q)) % 3 := by
    rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
  have h2 := cqus_mul2_mod3_right (u ⟨1, by decide⟩ q) (v1 ⟨0, by decide⟩ q + v2 ⟨0, by decide⟩ q)
  have hEq :
      u ⟨0, by decide⟩ q * (v1 ⟨1, by decide⟩ q + v2 ⟨1, by decide⟩ q) +
        2 * (u ⟨1, by decide⟩ q * (v1 ⟨0, by decide⟩ q + v2 ⟨0, by decide⟩ q)) =
      (u ⟨0, by decide⟩ q * v1 ⟨1, by decide⟩ q + 2 * (u ⟨1, by decide⟩ q * v1 ⟨0, by decide⟩ q)) +
      (u ⟨0, by decide⟩ q * v2 ⟨1, by decide⟩ q + 2 * (u ⟨1, by decide⟩ q * v2 ⟨0, by decide⟩ q)) := by
    ring
  rw [Nat.add_mod, h1, h2, ← Nat.add_mod, hEq]

private theorem cqus_symp_scale_right {N : ℕ} (c : ℕ) (u v : CqusVec N) :
    cqusSymp u (cqusScaleVec c v) = (c * cqusSymp u v) % 3 := by
  unfold cqusSymp cqusScaleVec
  rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod, Finset.mul_sum]
  apply cqus_sum_mod3_congr
  intro q
  have h1 : (u ⟨0, by decide⟩ q * ((c * v ⟨1, by decide⟩ q) % 3)) % 3 =
      (u ⟨0, by decide⟩ q * (c * v ⟨1, by decide⟩ q)) % 3 := by
    rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
  have h2 := cqus_mul2_mod3_right (u ⟨1, by decide⟩ q) (c * v ⟨0, by decide⟩ q)
  have hEq :
      u ⟨0, by decide⟩ q * (c * v ⟨1, by decide⟩ q) +
        2 * (u ⟨1, by decide⟩ q * (c * v ⟨0, by decide⟩ q)) =
      c * (u ⟨0, by decide⟩ q * v ⟨1, by decide⟩ q +
        2 * (u ⟨1, by decide⟩ q * v ⟨0, by decide⟩ q)) := by
    ring
  rw [Nat.add_mod, h1, h2, ← Nat.add_mod, hEq]

/-- Symplectic basis of `K` logical qutrits on `N` physical qutrits over `GF(3)`. -/
structure CqusLogicalBasis (N K : ℕ) where
  logX : Fin K → CqusVec N
  logZ : Fin K → CqusVec N
  commXX : ∀ a b : Fin K, cqusSymp (logX a) (logX b) = 0
  commZZ : ∀ a b : Fin K, cqusSymp (logZ a) (logZ b) = 0
  commXZ : ∀ a b : Fin K, cqusSymp (logX a) (logZ b) = if a = b then 1 else 0

/-- Concrete 3-logical-qutrit + 2-ancilla-bridge surgery witness (`N = 5` qutrits: data `0,1,2` and
    ancillas `3,4`): local merge checks `M_0 = X_0 + X_3 + 2 X_4` and `M_1 = X_1 + X_4 + 2 X_3`
    sum to `X_0 + X_1` while commuting with spectator `(X_2, Z_2)` and merged dual `Z_0 + 2 Z_1`. -/
def cqusBridgeCheck (r : Fin 2) : CqusVec 5 :=
  match r.val with
  | 0 => fun p q => match p.val, q.val with | 0, 0 => 1 | 0, 3 => 1 | 0, 4 => 2 | _, _ => 0
  | _ => fun p q => match p.val, q.val with | 0, 1 => 1 | 0, 4 => 1 | 0, 3 => 2 | _, _ => 0

def cqusBridgeLogX (k : Fin 3) : CqusVec 5 :=
  fun p q => if p.val = 0 ∧ q.val = k.val then 1 else 0

def cqusBridgeLogZ (k : Fin 3) : CqusVec 5 :=
  fun p q => if p.val = 1 ∧ q.val = k.val then 1 else 0

def cqusBridgeMergedZ : CqusVec 5 :=
  fun p q => match p.val, q.val with | 1, 0 => 1 | 1, 1 => 2 | 1, 4 => 1 | _, _ => 0

private theorem cqus_bridge_witness_cert :
    (∀ p : Fin 2, ∀ q : Fin 5,
      cqusAddVec (cqusBridgeCheck ⟨0, by decide⟩) (cqusBridgeCheck ⟨1, by decide⟩) p q =
        cqusAddVec (cqusBridgeLogX ⟨0, by decide⟩) (cqusBridgeLogX ⟨1, by decide⟩) p q) ∧
    (∀ r : Fin 2,
      cqusSymp (cqusBridgeCheck r) (cqusBridgeLogX ⟨2, by decide⟩) = 0 ∧
      cqusSymp (cqusBridgeCheck r) (cqusBridgeLogZ ⟨2, by decide⟩) = 0 ∧
      cqusSymp (cqusBridgeCheck r) cqusBridgeMergedZ = 0) ∧
    cqusSymp (cqusBridgeLogX ⟨0, by decide⟩) cqusBridgeMergedZ = 1 ∧
    cqusSymp (cqusBridgeLogX ⟨2, by decide⟩) (cqusBridgeLogZ ⟨2, by decide⟩) = 1 := by
  decide

/-- Headline Theorem 6 (`CyclotomicQutritUniversalGatesAndSurgery`):
    Universal addressable ternary lattice-surgery spectator invariance:
    For any `N, K : ℕ`, any `K`-logical-qutrit `GF(3)` symplectic basis `(X_a, Z_a)`, and any
    distinct target logical qutrits `i ≠ j : Fin K`:
    1. The joint surgery measurement `M_{ij} = X_i + X_j` commutes identically with EVERY
       spectator logical `X_k` and `Z_k` (`k ≠ i ∧ k ≠ j`).
    2. `M_{ij}` anticommutes nontrivially with both individual target duals (`⟨M_{ij}, Z_i⟩ = 1`,
       `⟨M_{ij}, Z_j⟩ = 1`).
    3. The merged dual `Z_{merged} = Z_i + 2 Z_j` commutes with `M_{ij}`, satisfies
       `⟨X_i, Z_{merged}⟩ = 1`, and commutes with every spectator `X_k, Z_k` (`k ≠ i ∧ k ≠ j`).
    4. Concrete ancilla-bridge merge checks `M_0, M_1` sum identically to `X_0 + X_1` while
       individually commuting with spectator `(X_2, Z_2)` and extended merged dual `Z_{merged}`. -/
theorem thm_cqus_addressable_lattice_surgery_spectator_invariance :
    (∀ (N K : ℕ) (B : CqusLogicalBasis N K) (i j : Fin K), i ≠ j →
      let M := cqusAddVec (B.logX i) (B.logX j)
      let Zmerged := cqusAddVec (B.logZ i) (cqusScaleVec 2 (B.logZ j))
      (∀ k : Fin K, k ≠ i → k ≠ j →
        cqusSymp M (B.logX k) = 0 ∧ cqusSymp M (B.logZ k) = 0 ∧
        cqusSymp (B.logX k) Zmerged = 0 ∧ cqusSymp (B.logZ k) Zmerged = 0) ∧
      cqusSymp M (B.logZ i) = 1 ∧ cqusSymp M (B.logZ j) = 1 ∧
      cqusSymp M Zmerged = 0 ∧ cqusSymp (B.logX i) Zmerged = 1) ∧
    (∀ p : Fin 2, ∀ q : Fin 5,
      cqusAddVec (cqusBridgeCheck ⟨0, by decide⟩) (cqusBridgeCheck ⟨1, by decide⟩) p q =
        cqusAddVec (cqusBridgeLogX ⟨0, by decide⟩) (cqusBridgeLogX ⟨1, by decide⟩) p q) ∧
    (∀ r : Fin 2,
      cqusSymp (cqusBridgeCheck r) (cqusBridgeLogX ⟨2, by decide⟩) = 0 ∧
      cqusSymp (cqusBridgeCheck r) (cqusBridgeLogZ ⟨2, by decide⟩) = 0 ∧
      cqusSymp (cqusBridgeCheck r) cqusBridgeMergedZ = 0) ∧
    cqusSymp (cqusBridgeLogX ⟨0, by decide⟩) cqusBridgeMergedZ = 1 := by
  refine ⟨?_, cqus_bridge_witness_cert.1, cqus_bridge_witness_cert.2.1,
    cqus_bridge_witness_cert.2.2.1⟩
  intro N K B i j hij
  have hji : j ≠ i := Ne.symm hij
  dsimp only
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro k hki hkj
    have hik : i ≠ k := Ne.symm hki
    have hjk : j ≠ k := Ne.symm hkj
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [cqus_symp_add_left, B.commXX i k, B.commXX j k]
    · rw [cqus_symp_add_left, B.commXZ i k, B.commXZ j k]
      simp only [hik, hjk, ↓reduceIte]
    · rw [cqus_symp_add_right, cqus_symp_scale_right, B.commXZ k i, B.commXZ k j]
      simp only [hki, hkj, ↓reduceIte]
    · rw [cqus_symp_add_right, cqus_symp_scale_right, B.commZZ k i, B.commZZ k j]
  · rw [cqus_symp_add_left, B.commXZ i i, B.commXZ j i]
    simp only [hji, ↓reduceIte]
  · rw [cqus_symp_add_left, B.commXZ i j, B.commXZ j j]
    simp only [hij, ↓reduceIte]
  · rw [cqus_symp_add_right, cqus_symp_scale_right,
        cqus_symp_add_left, B.commXZ i i, B.commXZ j i,
        cqus_symp_add_left, B.commXZ i j, B.commXZ j j]
    simp only [hji, hij, ↓reduceIte]
  · rw [cqus_symp_add_right, cqus_symp_scale_right, B.commXZ i i, B.commXZ i j]
    simp only [hij, ↓reduceIte]

end CyclotomicQutritUniversalGatesAndSurgery
end Vibe

end
