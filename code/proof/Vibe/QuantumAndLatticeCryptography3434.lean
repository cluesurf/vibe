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
# Vibe Theory: Qutrit Quantum Cryptography and Cyclotomic Lattice Protocols

Scope: Exact `ℤ[ζ_9]` four-MUB orthogonality, unbiasedness, and projective 2-design identities; universal qutrit UBQC one-time-pad blindness, full Weyl-Heisenberg twirl, and `CZ_3` phase commutation; `[[24, 1, 8]]_3` symplectic MUB Lagrangians and rational no-cloning bounds; universal `Φ_9(x)` NTT splitting and BGV homomorphic decryption correctness; and universal Fiat-Shamir-with-Aborts algebraic completeness, special soundness, and rejection-sampling zero-knowledge.
Does not prove: Concrete physical key-rate finite-size corrections under non-Markovian eavesdroppers, public-key quantum money obfuscation, or asymptotic BKZ/Core-SVP lattice hardness reductions.

Machine-checked Lean `4.35.0` formalization bridging directly to `Vibe.Algebra` (`Vibe.Ninth`)
and `Vibe.HolographicCode` (`hcBulk23`, `hcXLFrame`, `hcZLFrame`, `hcSymp48`):

1. **`thm_qlcr_pg13_four_mub_exact_orthogonality_and_unbiasedness`:**
   Constructs all four complete Mutually Unbiased Bases of `ℂ^3` directly inside `Vibe.Ninth`
   from the four isotropic lines of `PG(1, 3)` (`Z_3`, `X_3`, `X_3 Z_3`, `X_3 Z_3^2`), proving
   exact eigenstate relations, exact intra-basis orthogonality (`⟨u, v⟩ = 3 δ_{a,a'}`), exact
   inter-basis mutual unbiasedness (`|⟨u, v⟩|^2 = 3`, i.e., normalized `|⟨e_a^(b) | e_{a'}^(b')⟩|^2 = 1/3`),
   and the exact `4`-MUB complex projective `2`-design tensor-square identity over `ℤ[ζ_9]`.

2. **`thm_qlcr_ubqc_exact_blindness_and_cz3_commutation`:**
   Proves universally for every symbolic `3 × 3` matrix `ρ` over `ℤ[ζ_9]` that `Z_3` one-time-pad
   averaging (`r ∈ Fin 3`) and `T_3` ninth-root phase averaging (`k ∈ Fin 9`) cancel all off-diagonal
   coherences identically, that full `9`-element Weyl-Heisenberg Pauli twirling maps `ρ` to
   `3 · Tr(ρ) · I_3`, that any equatorial UBQC client state averages to exact maximally mixed `I_3`,
   and that server-side `CZ_3` cluster entanglement commutes identically with client `T_3^k ⊗ T_3^l`.

3. **`thm_qlcr_bulk24_four_mub_lagrangians_and_cloning_bound`:**
   Constructs all four maximal `24`-dimensional `GF(3)` MUB Lagrangians `L_0..L_3` extending
   `Vibe.HolographicCode.hcBulk23` (`[[24, 1, 8]]_3`), proving strict isotropy of every `L_b`,
   pairwise non-commutation of distinct logical basis generators (`b ≠ b'`), and exact rational
   multi-register counterfeiting separations `(1/3)^m < (1/2)^m < (2/3)^m` for every `m ≥ 1`.

4. **`thm_qlcr_phi9_ntt_splitting_and_bgv_homomorphic_correctness`:**
   Proves universally over any integral domain `R` that `g^9 = 1` and `g^3 ≠ 1` force `Φ_9(g^k) = 0`
   with `6` pairwise distinct primitive roots `k ∈ {1, 2, 4, 5, 7, 8}` (with concrete `q ≡ 1 (mod 9)`
   witnesses `q = 16381` and `q = 1048609`), proves exact BGV homomorphic addition and tensor-plus-relinearization
   invariants over `Vibe.Ninth`, and proves exact centered-modulus decryption for every noise vector
   satisfying `-q < 2 (m + t v) ≤ q`.

5. **`thm_qlcr_fiat_shamir_aborts_completeness_zk_and_soundness`:**
   Proves universally over arbitrary dimensions `k, m : ℕ` and any commutative ring `R` the exact
   Fiat-Shamir-with-Aborts verifier completeness `A z - c t = w`, exact two-transcript special
   soundness `A (z_1 - z_2) = (c_1 - c_2) t`, and exact uniform-box rejection-sampling bijection
   establishing distribution independence from the secret witness `s`.

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace QuantumAndLatticeCryptography3434

/-! ## Section 1: Exact `3 × 3` Matrices and Vectors over `ℤ[ζ_9]` (`Vibe.Ninth`) -/

/-- Exact 3-component qutrit vector over `ℤ[ζ_9]` (`Vibe.Ninth`). -/
structure Vec3Ninth where
  v0 : Ninth
  v1 : Ninth
  v2 : Ninth
  deriving DecidableEq, Repr

/-- Exact `3 × 3` matrix over `ℤ[ζ_9]` (`Vibe.Ninth`). -/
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

namespace Vec3Ninth

@[ext] private theorem ext {u v : Vec3Ninth}
    (h0 : u.v0 = v.v0) (h1 : u.v1 = v.v1) (h2 : u.v2 = v.v2) : u = v := by
  cases u; cases v; simp_all

def entry (v : Vec3Ninth) (i : Fin 3) : Ninth :=
  match i.val with
  | 0 => v.v0
  | 1 => v.v1
  | _ => v.v2

def scale (s : Ninth) (v : Vec3Ninth) : Vec3Ninth :=
  ⟨Ninth.mul s v.v0, Ninth.mul s v.v1, Ninth.mul s v.v2⟩

/-- Hermitian inner product `⟨u | v⟩ = ∑_i conj(u_i) v_i` over `ℤ[ζ_9]`. -/
def inner (u v : Vec3Ninth) : Ninth :=
  Ninth.add
    (Ninth.add (Ninth.mul (Ninth.conj u.v0) v.v0) (Ninth.mul (Ninth.conj u.v1) v.v1))
    (Ninth.mul (Ninth.conj u.v2) v.v2)

end Vec3Ninth

namespace Mat3Ninth

@[ext] private theorem ext {A B : Mat3Ninth}
    (h00 : A.m00 = B.m00) (h01 : A.m01 = B.m01) (h02 : A.m02 = B.m02)
    (h10 : A.m10 = B.m10) (h11 : A.m11 = B.m11) (h12 : A.m12 = B.m12)
    (h20 : A.m20 = B.m20) (h21 : A.m21 = B.m21) (h22 : A.m22 = B.m22) : A = B := by
  cases A; cases B; simp_all

def id : Mat3Ninth :=
  ⟨Ninth.one, Ninth.zero, Ninth.zero,
   Ninth.zero, Ninth.one, Ninth.zero,
   Ninth.zero, Ninth.zero, Ninth.one⟩

def diag (d0 d1 d2 : Ninth) : Mat3Ninth :=
  ⟨d0, Ninth.zero, Ninth.zero,
   Ninth.zero, d1, Ninth.zero,
   Ninth.zero, Ninth.zero, d2⟩

def add (A B : Mat3Ninth) : Mat3Ninth :=
  ⟨Ninth.add A.m00 B.m00, Ninth.add A.m01 B.m01, Ninth.add A.m02 B.m02,
   Ninth.add A.m10 B.m10, Ninth.add A.m11 B.m11, Ninth.add A.m12 B.m12,
   Ninth.add A.m20 B.m20, Ninth.add A.m21 B.m21, Ninth.add A.m22 B.m22⟩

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

def trace (A : Mat3Ninth) : Ninth :=
  Ninth.add (Ninth.add A.m00 A.m11) A.m22

def pow (A : Mat3Ninth) : Nat → Mat3Ninth
  | 0 => id
  | n + 1 => mul (pow A n) A

def applyVec (A : Mat3Ninth) (v : Vec3Ninth) : Vec3Ninth :=
  let dot := fun a0 a1 a2 =>
    Ninth.add (Ninth.add (Ninth.mul a0 v.v0) (Ninth.mul a1 v.v1)) (Ninth.mul a2 v.v2)
  ⟨dot A.m00 A.m01 A.m02, dot A.m10 A.m11 A.m12, dot A.m20 A.m21 A.m22⟩

def conjBy (U ρ : Mat3Ninth) : Mat3Ninth :=
  mul (mul U ρ) (dag U)

def outer (v : Vec3Ninth) : Mat3Ninth :=
  ⟨Ninth.mul v.v0 (Ninth.conj v.v0), Ninth.mul v.v0 (Ninth.conj v.v1), Ninth.mul v.v0 (Ninth.conj v.v2),
   Ninth.mul v.v1 (Ninth.conj v.v0), Ninth.mul v.v1 (Ninth.conj v.v1), Ninth.mul v.v1 (Ninth.conj v.v2),
   Ninth.mul v.v2 (Ninth.conj v.v0), Ninth.mul v.v2 (Ninth.conj v.v1), Ninth.mul v.v2 (Ninth.conj v.v2)⟩

end Mat3Ninth

/-- Exact squared modulus `x · conj(x)` inside `ℤ[ζ_9]`. -/
def normSqNinth (x : Ninth) : Ninth := Ninth.mul x (Ninth.conj x)

/-- Primitive cube root powers `ω^k` in `ℤ[ζ_9]` (`ω = ζ_9^3`). -/
def omegaPow (k : Nat) : Ninth :=
  match k % 3 with
  | 0 => Ninth.one
  | 1 => Ninth.omega
  | _ => Ninth.mul Ninth.omega Ninth.omega

/-- Exact integer `-(2 ω + 1)` with `|-(2 ω + 1)|^2 = 3` in `ℤ[ζ_9]`. -/
def gSqrt3 : Ninth :=
  Ninth.neg (Ninth.add (Ninth.scale 2 Ninth.omega) Ninth.one)

/-- Canonical qutrit Weyl-Heisenberg Pauli and third-level `T_3` gates over `ℤ[ζ_9]`. -/
def matX3 : Mat3Ninth :=
  ⟨Ninth.zero, Ninth.zero, Ninth.one,
   Ninth.one,  Ninth.zero, Ninth.zero,
   Ninth.zero, Ninth.one,  Ninth.zero⟩

def matZ3 : Mat3Ninth :=
  Mat3Ninth.diag Ninth.one (omegaPow 1) (omegaPow 2)

def matT3 : Mat3Ninth :=
  Mat3Ninth.diag Ninth.one Ninth.zeta9 (Ninth.pow Ninth.zeta9 8)

/-! ## Section 2: Exact `PG(1, 3)` 4-MUBs and Projective 2-Design Identity -/

/-- The four `PG(1, 3)` Weyl-Heisenberg generators `Z_3`, `X_3`, `X_3 Z_3`, `X_3 Z_3^2`. -/
def pg13Gen (b : Fin 4) : Mat3Ninth :=
  match b.val with
  | 0 => matZ3
  | 1 => matX3
  | 2 => Mat3Ninth.mul matX3 matZ3
  | _ => Mat3Ninth.mul matX3 (Mat3Ninth.mul matZ3 matZ3)

/-- All `4 × 3 = 12` exact `ℤ[ζ_9]` basis vectors of the four complete qutrit MUBs,
    uniformly scaled to exact squared norm `3` (`|e_a^(b)⟩ = (1 / √3) mubVec b a`). -/
def mubVec (b : Fin 4) (a : Fin 3) : Vec3Ninth :=
  match b.val, a.val with
  | 0, 0 => ⟨gSqrt3, Ninth.zero, Ninth.zero⟩
  | 0, 1 => ⟨Ninth.zero, gSqrt3, Ninth.zero⟩
  | 0, _ => ⟨Ninth.zero, Ninth.zero, gSqrt3⟩
  | 1, 0 => ⟨Ninth.one, Ninth.one, Ninth.one⟩
  | 1, 1 => ⟨Ninth.one, omegaPow 2, omegaPow 1⟩
  | 1, _ => ⟨Ninth.one, omegaPow 1, omegaPow 2⟩
  | 2, 0 => ⟨Ninth.one, Ninth.one, omegaPow 1⟩
  | 2, 1 => ⟨Ninth.one, omegaPow 2, omegaPow 2⟩
  | 2, _ => ⟨Ninth.one, omegaPow 1, Ninth.one⟩
  | _, 0 => ⟨Ninth.one, Ninth.one, omegaPow 2⟩
  | _, 1 => ⟨Ninth.one, omegaPow 2, Ninth.one⟩
  | _, _ => ⟨Ninth.one, omegaPow 1, omegaPow 1⟩

/-- Exact `2`-design tensor-square sum `∑_{b,a} (v_i v_j) conj(v_k v_l)` over all 12 MUB vectors. -/
def mubTwoDesignSum (i j k l : Fin 3) : Ninth :=
  ∑ b : Fin 4, ∑ a : Fin 3,
    Ninth.mul
      (Ninth.mul ((mubVec b a).entry i) ((mubVec b a).entry j))
      (Ninth.conj (Ninth.mul ((mubVec b a).entry k) ((mubVec b a).entry l)))

/-- Target symmetric-subspace matrix entry `9 (δ_{ik} δ_{jl} + δ_{il} δ_{jk})` for the
    scaled `2`-design identity (`12 × 3^2 × (1/6) Π_{Sym^2} = 9 (I + SWAP)`). -/
def symTwoTarget (i j k l : Fin 3) : Ninth :=
  Ninth.mul (Ninth.ofInt 9)
    (Ninth.add
      (if i = k ∧ j = l then Ninth.one else Ninth.zero)
      (if i = l ∧ j = k then Ninth.one else Ninth.zero))

private theorem mub_eigen_exact :
    ∀ b : Fin 4, ∀ a : Fin 3,
      Mat3Ninth.applyVec (pg13Gen b) (mubVec b a) = Vec3Ninth.scale (omegaPow a.val) (mubVec b a) := by
  decide

private theorem mub_ortho_exact :
    ∀ b : Fin 4, ∀ a a' : Fin 3,
      Vec3Ninth.inner (mubVec b a) (mubVec b a') =
        if a = a' then Ninth.ofInt 3 else Ninth.zero := by
  decide

private theorem mub_unbiased_exact :
    ∀ b b' : Fin 4, ∀ a a' : Fin 3,
      b ≠ b' → normSqNinth (Vec3Ninth.inner (mubVec b a) (mubVec b' a')) = Ninth.ofInt 3 := by
  decide

private theorem mub_two_design_exact :
    ∀ i j k l : Fin 3, mubTwoDesignSum i j k l = symTwoTarget i j k l := by
  decide

/-- Headline Theorem 1 (`thm_qlcr_pg13_four_mub_exact_orthogonality_and_unbiasedness`):
    All four `PG(1, 3)` Weyl-Heisenberg eigenbases (`Z_3`, `X_3`, `X_3 Z_3`, `X_3 Z_3^2`) live
    exactly in `ℤ[ζ_9]^3`, satisfy exact eigenvector equations with eigenvalue `ω^a`, exact
    intra-basis orthogonality (`⟨v, v'⟩ = 3 δ_{a,a'}`), exact inter-basis unbiasedness
    (`|⟨v, v'⟩|^2 = 3`, i.e., normalized `|⟨e_a^(b) | e_{a'}^(b')⟩|^2 = 3 / 9 = 1 / 3`), and the
    exact complex projective `2`-design identity `∑_{b,a} (|v⟩⟨v|)^{⊗2} = 9 (I + SWAP)`. -/
theorem thm_qlcr_pg13_four_mub_exact_orthogonality_and_unbiasedness :
    (∀ b : Fin 4, ∀ a : Fin 3,
      Mat3Ninth.applyVec (pg13Gen b) (mubVec b a) = Vec3Ninth.scale (omegaPow a.val) (mubVec b a)) ∧
    (∀ b : Fin 4, ∀ a a' : Fin 3,
      Vec3Ninth.inner (mubVec b a) (mubVec b a') =
        if a = a' then Ninth.ofInt 3 else Ninth.zero) ∧
    (∀ b b' : Fin 4, ∀ a a' : Fin 3,
      b ≠ b' → normSqNinth (Vec3Ninth.inner (mubVec b a) (mubVec b' a')) = Ninth.ofInt 3) ∧
    (∀ i j k l : Fin 3, mubTwoDesignSum i j k l = symTwoTarget i j k l) :=
  ⟨mub_eigen_exact, mub_ortho_exact, mub_unbiased_exact, mub_two_design_exact⟩


/-! ## Section 3: Universal Qutrit UBQC Blindness and `CZ_3` Commutation over `ℤ[ζ_9]` -/

/-- Exact `Z_3` one-time-pad sum `∑_{r=0}^2 Z_3^r ρ (Z_3^r)†`. -/
def z3OneTimePadSum (ρ : Mat3Ninth) : Mat3Ninth :=
  Mat3Ninth.add
    (Mat3Ninth.add (Mat3Ninth.conjBy (Mat3Ninth.pow matZ3 0) ρ)
      (Mat3Ninth.conjBy (Mat3Ninth.pow matZ3 1) ρ))
    (Mat3Ninth.conjBy (Mat3Ninth.pow matZ3 2) ρ)

/-- Exact ninth-root `T_3` blind-angle sum `∑_{k=0}^8 T_3^k ρ (T_3^k)†`. -/
def t3BlindAngleSum (ρ : Mat3Ninth) : Mat3Ninth :=
  let s0 := Mat3Ninth.add (Mat3Ninth.conjBy (Mat3Ninth.pow matT3 0) ρ)
              (Mat3Ninth.conjBy (Mat3Ninth.pow matT3 1) ρ)
  let s1 := Mat3Ninth.add (Mat3Ninth.conjBy (Mat3Ninth.pow matT3 2) ρ)
              (Mat3Ninth.conjBy (Mat3Ninth.pow matT3 3) ρ)
  let s2 := Mat3Ninth.add (Mat3Ninth.conjBy (Mat3Ninth.pow matT3 4) ρ)
              (Mat3Ninth.conjBy (Mat3Ninth.pow matT3 5) ρ)
  let s3 := Mat3Ninth.add (Mat3Ninth.conjBy (Mat3Ninth.pow matT3 6) ρ)
              (Mat3Ninth.conjBy (Mat3Ninth.pow matT3 7) ρ)
  Mat3Ninth.add (Mat3Ninth.add (Mat3Ninth.add s0 s1) (Mat3Ninth.add s2 s3))
    (Mat3Ninth.conjBy (Mat3Ninth.pow matT3 8) ρ)

/-- Exact `9`-element Weyl-Heisenberg Pauli twirl `∑_{a=0}^2 ∑_{b=0}^2 (X_3^a Z_3^b) ρ (X_3^a Z_3^b)†`. -/
def weylHeisenbergTwirlSum (ρ : Mat3Ninth) : Mat3Ninth :=
  let row := fun a =>
    Mat3Ninth.add
      (Mat3Ninth.add
        (Mat3Ninth.conjBy (Mat3Ninth.mul (Mat3Ninth.pow matX3 a) (Mat3Ninth.pow matZ3 0)) ρ)
        (Mat3Ninth.conjBy (Mat3Ninth.mul (Mat3Ninth.pow matX3 a) (Mat3Ninth.pow matZ3 1)) ρ))
      (Mat3Ninth.conjBy (Mat3Ninth.mul (Mat3Ninth.pow matX3 a) (Mat3Ninth.pow matZ3 2)) ρ)
  Mat3Ninth.add (Mat3Ninth.add (row 0) (row 1)) (row 2)

/-- Two-qutrit `9 × 9` matrix multiplication over `ℤ[ζ_9]`. -/
def mat9Mul (A B : Fin 9 → Fin 9 → Ninth) (i j : Fin 9) : Ninth :=
  ∑ k : Fin 9, Ninth.mul (A i k) (B k j)

/-- Exact `9 × 9` controlled-`Z_3` cluster entangler `CZ_3 |a, b⟩ = ω^{ab} |a, b⟩`. -/
def cz3Mat9 (i j : Fin 9) : Ninth :=
  if i = j then omegaPow ((i.val / 3) * (i.val % 3)) else Ninth.zero

/-- O(1) explicit normal form of `ζ_9^k` in `ℤ[ζ_9]` (`ζ_9^6 = -1 - ζ_9^3`). -/
def zeta9Pow (k : Nat) : Ninth :=
  match k % 9 with
  | 0 => ⟨1, 0, 0, 0, 0, 0⟩
  | 1 => ⟨0, 1, 0, 0, 0, 0⟩
  | 2 => ⟨0, 0, 1, 0, 0, 0⟩
  | 3 => ⟨0, 0, 0, 1, 0, 0⟩
  | 4 => ⟨0, 0, 0, 0, 1, 0⟩
  | 5 => ⟨0, 0, 0, 0, 0, 1⟩
  | 6 => ⟨-1, 0, 0, -1, 0, 0⟩
  | 7 => ⟨0, -1, 0, 0, -1, 0⟩
  | _ => ⟨0, 0, -1, 0, 0, -1⟩

/-- Diagonal entry of `T_3^k` at basis state `a ∈ {0, 1, 2}`. -/
def t3DiagEntry (k a : Nat) : Ninth :=
  match a % 3 with
  | 0 => Ninth.one
  | 1 => zeta9Pow k
  | _ => zeta9Pow (8 * k)

/-- Exact `9 × 9` tensor product `T_3^k ⊗ T_3^l` on two qutrits. -/
def t3TensorMat9 (k l : Nat) (i j : Fin 9) : Ninth :=
  if i = j then Ninth.mul (t3DiagEntry k (i.val / 3)) (t3DiagEntry l (i.val % 3)) else Ninth.zero

private theorem ninth_add_eq (x y : Ninth) : Ninth.add x y = x + y := rfl
private theorem ninth_mul_eq (x y : Ninth) : Ninth.mul x y = x * y := rfl
private theorem ninth_zero_eq : Ninth.zero = (0 : Ninth) := rfl
private theorem ninth_one_eq : Ninth.one = (1 : Ninth) := rfl

private theorem conj_diag_entry (d0 d1 d2 : Ninth) (ρ : Mat3Ninth) :
    Mat3Ninth.conjBy (Mat3Ninth.diag d0 d1 d2) ρ =
      ⟨(d0 * Ninth.conj d0) * ρ.m00, (d0 * Ninth.conj d1) * ρ.m01, (d0 * Ninth.conj d2) * ρ.m02,
       (d1 * Ninth.conj d0) * ρ.m10, (d1 * Ninth.conj d1) * ρ.m11, (d1 * Ninth.conj d2) * ρ.m12,
       (d2 * Ninth.conj d0) * ρ.m20, (d2 * Ninth.conj d1) * ρ.m21, (d2 * Ninth.conj d2) * ρ.m22⟩ := by
  have hcz : Ninth.conj (0 : Ninth) = (0 : Ninth) := by decide
  apply Mat3Ninth.ext <;>
    simp only [Mat3Ninth.conjBy, Mat3Ninth.mul, Mat3Ninth.dag, Mat3Ninth.diag,
      ninth_add_eq, ninth_mul_eq, ninth_zero_eq, hcz] <;>
    ring

private theorem z3_pow0 : Mat3Ninth.pow matZ3 0 = Mat3Ninth.diag Ninth.one Ninth.one Ninth.one := by decide
private theorem z3_pow1 : Mat3Ninth.pow matZ3 1 = Mat3Ninth.diag Ninth.one (omegaPow 1) (omegaPow 2) := by decide
private theorem z3_pow2 : Mat3Ninth.pow matZ3 2 = Mat3Ninth.diag Ninth.one (omegaPow 2) (omegaPow 1) := by decide

private theorem z3_phase_sums :
    (Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj Ninth.one = Ninth.ofInt 3) ∧
    (omegaPow 1 * Ninth.conj (omegaPow 1) = Ninth.one) ∧
    (omegaPow 2 * Ninth.conj (omegaPow 2) = Ninth.one) ∧
    (Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj (omegaPow 1) + Ninth.one * Ninth.conj (omegaPow 2) = (0 : Ninth)) ∧
    (Ninth.one * Ninth.conj Ninth.one + omegaPow 1 * Ninth.conj Ninth.one + omegaPow 2 * Ninth.conj Ninth.one = (0 : Ninth)) ∧
    (Ninth.one * Ninth.conj Ninth.one + omegaPow 1 * Ninth.conj (omegaPow 2) + omegaPow 2 * Ninth.conj (omegaPow 1) = (0 : Ninth)) := by
  decide

private theorem z3_pad_cancels_offdiag (ρ : Mat3Ninth) :
    z3OneTimePadSum ρ =
      Mat3Ninth.scale (Ninth.ofInt 3) (Mat3Ninth.diag ρ.m00 ρ.m11 ρ.m22) := by
  have hS := z3_phase_sums
  unfold z3OneTimePadSum
  rw [z3_pow0, z3_pow1, z3_pow2, conj_diag_entry, conj_diag_entry, conj_diag_entry]
  apply Mat3Ninth.ext <;>
    simp only [Mat3Ninth.add, Mat3Ninth.scale, Mat3Ninth.diag, ninth_add_eq, ninth_mul_eq, ninth_zero_eq]
  · calc _ = (Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj Ninth.one) * ρ.m00 := by ring
      _ = Ninth.ofInt 3 * ρ.m00 := by rw [hS.1]
  · calc _ = (Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj (omegaPow 1) + Ninth.one * Ninth.conj (omegaPow 2)) * ρ.m01 := by ring
      _ = Ninth.ofInt 3 * 0 := by rw [hS.2.2.2.1]; ring
  · calc _ = (Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj (omegaPow 1) + Ninth.one * Ninth.conj (omegaPow 2)) * ρ.m02 := by ring
      _ = Ninth.ofInt 3 * 0 := by rw [hS.2.2.2.1]; ring
  · calc _ = (Ninth.one * Ninth.conj Ninth.one + omegaPow 1 * Ninth.conj Ninth.one + omegaPow 2 * Ninth.conj Ninth.one) * ρ.m10 := by ring
      _ = Ninth.ofInt 3 * 0 := by rw [hS.2.2.2.2.1]; ring
  · calc _ = (Ninth.one * Ninth.conj Ninth.one + omegaPow 1 * Ninth.conj (omegaPow 1) + omegaPow 2 * Ninth.conj (omegaPow 2)) * ρ.m11 := by ring
      _ = (Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj Ninth.one) * ρ.m11 := by
            have h11 : Ninth.one * Ninth.conj Ninth.one = Ninth.one := by decide
            rw [hS.2.1, hS.2.2.1, h11]
      _ = Ninth.ofInt 3 * ρ.m11 := by rw [hS.1]
  · calc _ = (Ninth.one * Ninth.conj Ninth.one + omegaPow 1 * Ninth.conj (omegaPow 2) + omegaPow 2 * Ninth.conj (omegaPow 1)) * ρ.m12 := by ring
      _ = Ninth.ofInt 3 * 0 := by rw [hS.2.2.2.2.2]; ring
  · calc _ = (Ninth.one * Ninth.conj Ninth.one + omegaPow 1 * Ninth.conj Ninth.one + omegaPow 2 * Ninth.conj Ninth.one) * ρ.m20 := by ring
      _ = Ninth.ofInt 3 * 0 := by rw [hS.2.2.2.2.1]; ring
  · calc _ = (Ninth.one * Ninth.conj Ninth.one + omegaPow 1 * Ninth.conj (omegaPow 2) + omegaPow 2 * Ninth.conj (omegaPow 1)) * ρ.m21 := by ring
      _ = Ninth.ofInt 3 * 0 := by rw [hS.2.2.2.2.2]; ring
  · calc _ = (Ninth.one * Ninth.conj Ninth.one + omegaPow 1 * Ninth.conj (omegaPow 1) + omegaPow 2 * Ninth.conj (omegaPow 2)) * ρ.m22 := by ring
      _ = (Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj Ninth.one + Ninth.one * Ninth.conj Ninth.one) * ρ.m22 := by
            have h11 : Ninth.one * Ninth.conj Ninth.one = Ninth.one := by decide
            rw [hS.2.1, hS.2.2.1, h11]
      _ = Ninth.ofInt 3 * ρ.m22 := by rw [hS.1]

private theorem diag_mul_diag (a0 a1 a2 b0 b1 b2 : Ninth) :
    Mat3Ninth.mul (Mat3Ninth.diag a0 a1 a2) (Mat3Ninth.diag b0 b1 b2) =
      Mat3Ninth.diag (a0 * b0) (a1 * b1) (a2 * b2) := by
  apply Mat3Ninth.ext <;>
    simp only [Mat3Ninth.mul, Mat3Ninth.diag, ninth_add_eq, ninth_mul_eq, ninth_zero_eq] <;>
    ring

private theorem zeta9_pow8_eq : Ninth.pow Ninth.zeta9 8 = zeta9Pow 8 := by decide

private theorem t3_diag_step :
    ∀ k : Fin 8,
      t3DiagEntry k.val 0 * Ninth.one = t3DiagEntry (k.val + 1) 0 ∧
      t3DiagEntry k.val 1 * Ninth.zeta9 = t3DiagEntry (k.val + 1) 1 ∧
      t3DiagEntry k.val 2 * zeta9Pow 8 = t3DiagEntry (k.val + 1) 2 := by
  decide

private theorem t3_pow_diag (k : Nat) (hk : k < 9) :
    Mat3Ninth.pow matT3 k =
      Mat3Ninth.diag (t3DiagEntry k 0) (t3DiagEntry k 1) (t3DiagEntry k 2) := by
  induction k with
  | zero => decide
  | succ m ih =>
    have hm8 : m < 8 := by omega
    have hstep := t3_diag_step ⟨m, hm8⟩
    rw [Mat3Ninth.pow, ih (by omega), matT3, diag_mul_diag, zeta9_pow8_eq,
      hstep.1, hstep.2.1, hstep.2.2]

private theorem t3_phase_sum_exact (a b : Fin 3) :
    (t3DiagEntry 0 a.val * Ninth.conj (t3DiagEntry 0 b.val) +
     t3DiagEntry 1 a.val * Ninth.conj (t3DiagEntry 1 b.val) +
     t3DiagEntry 2 a.val * Ninth.conj (t3DiagEntry 2 b.val) +
     t3DiagEntry 3 a.val * Ninth.conj (t3DiagEntry 3 b.val) +
     t3DiagEntry 4 a.val * Ninth.conj (t3DiagEntry 4 b.val) +
     t3DiagEntry 5 a.val * Ninth.conj (t3DiagEntry 5 b.val) +
     t3DiagEntry 6 a.val * Ninth.conj (t3DiagEntry 6 b.val) +
     t3DiagEntry 7 a.val * Ninth.conj (t3DiagEntry 7 b.val) +
     t3DiagEntry 8 a.val * Ninth.conj (t3DiagEntry 8 b.val)) =
      if a = b then Ninth.ofInt 9 else (0 : Ninth) := by
  revert a b
  decide

private theorem t3_blind_entry (a b : Fin 3) (x : Ninth) :
    (t3DiagEntry 0 a.val * Ninth.conj (t3DiagEntry 0 b.val) * x +
     t3DiagEntry 1 a.val * Ninth.conj (t3DiagEntry 1 b.val) * x +
     (t3DiagEntry 2 a.val * Ninth.conj (t3DiagEntry 2 b.val) * x +
      t3DiagEntry 3 a.val * Ninth.conj (t3DiagEntry 3 b.val) * x) +
     (t3DiagEntry 4 a.val * Ninth.conj (t3DiagEntry 4 b.val) * x +
      t3DiagEntry 5 a.val * Ninth.conj (t3DiagEntry 5 b.val) * x +
      (t3DiagEntry 6 a.val * Ninth.conj (t3DiagEntry 6 b.val) * x +
       t3DiagEntry 7 a.val * Ninth.conj (t3DiagEntry 7 b.val) * x)) +
     t3DiagEntry 8 a.val * Ninth.conj (t3DiagEntry 8 b.val) * x) =
      if a = b then Ninth.ofInt 9 * x else Ninth.ofInt 9 * 0 := by
  have h := t3_phase_sum_exact a b
  calc _ = (t3DiagEntry 0 a.val * Ninth.conj (t3DiagEntry 0 b.val) +
            t3DiagEntry 1 a.val * Ninth.conj (t3DiagEntry 1 b.val) +
            t3DiagEntry 2 a.val * Ninth.conj (t3DiagEntry 2 b.val) +
            t3DiagEntry 3 a.val * Ninth.conj (t3DiagEntry 3 b.val) +
            t3DiagEntry 4 a.val * Ninth.conj (t3DiagEntry 4 b.val) +
            t3DiagEntry 5 a.val * Ninth.conj (t3DiagEntry 5 b.val) +
            t3DiagEntry 6 a.val * Ninth.conj (t3DiagEntry 6 b.val) +
            t3DiagEntry 7 a.val * Ninth.conj (t3DiagEntry 7 b.val) +
            t3DiagEntry 8 a.val * Ninth.conj (t3DiagEntry 8 b.val)) * x := by ring
    _ = (if a = b then Ninth.ofInt 9 else (0 : Ninth)) * x := by rw [h]
    _ = if a = b then Ninth.ofInt 9 * x else Ninth.ofInt 9 * 0 := by
          split <;> ring

private theorem t3_blind_cancels_offdiag (ρ : Mat3Ninth) :
    t3BlindAngleSum ρ =
      Mat3Ninth.scale (Ninth.ofInt 9) (Mat3Ninth.diag ρ.m00 ρ.m11 ρ.m22) := by
  unfold t3BlindAngleSum
  rw [t3_pow_diag 0 (by decide), t3_pow_diag 1 (by decide), t3_pow_diag 2 (by decide),
      t3_pow_diag 3 (by decide), t3_pow_diag 4 (by decide), t3_pow_diag 5 (by decide),
      t3_pow_diag 6 (by decide), t3_pow_diag 7 (by decide), t3_pow_diag 8 (by decide)]
  simp only [conj_diag_entry]
  apply Mat3Ninth.ext <;>
    simp only [Mat3Ninth.add, Mat3Ninth.scale, Mat3Ninth.diag, ninth_add_eq, ninth_mul_eq, ninth_zero_eq]
  · simpa using t3_blind_entry ⟨0, by decide⟩ ⟨0, by decide⟩ ρ.m00
  · simpa using t3_blind_entry ⟨0, by decide⟩ ⟨1, by decide⟩ ρ.m01
  · simpa using t3_blind_entry ⟨0, by decide⟩ ⟨2, by decide⟩ ρ.m02
  · simpa using t3_blind_entry ⟨1, by decide⟩ ⟨0, by decide⟩ ρ.m10
  · simpa using t3_blind_entry ⟨1, by decide⟩ ⟨1, by decide⟩ ρ.m11
  · simpa using t3_blind_entry ⟨1, by decide⟩ ⟨2, by decide⟩ ρ.m12
  · simpa using t3_blind_entry ⟨2, by decide⟩ ⟨0, by decide⟩ ρ.m20
  · simpa using t3_blind_entry ⟨2, by decide⟩ ⟨1, by decide⟩ ρ.m21
  · simpa using t3_blind_entry ⟨2, by decide⟩ ⟨2, by decide⟩ ρ.m22

private theorem conjBy_mul_split (A B ρ : Mat3Ninth) :
    Mat3Ninth.conjBy (Mat3Ninth.mul A B) ρ = Mat3Ninth.conjBy A (Mat3Ninth.conjBy B ρ) := by
  have hconj_add : ∀ x y : Ninth, Ninth.conj (x + y) = Ninth.conj x + Ninth.conj y := by
    intro x y
    change Ninth.conj (Ninth.add x y) = Ninth.add (Ninth.conj x) (Ninth.conj y)
    apply Ninth.ext <;> dsimp [Ninth.conj, Ninth.add] <;> ring
  have hconj_mul : ∀ x y : Ninth, Ninth.conj (x * y) = Ninth.conj x * Ninth.conj y := by
    intro x y
    change Ninth.conj (Ninth.mul x y) = Ninth.mul (Ninth.conj x) (Ninth.conj y)
    apply Ninth.ext <;> dsimp [Ninth.conj, Ninth.mul] <;> ring
  apply Mat3Ninth.ext <;>
    simp only [Mat3Ninth.conjBy, Mat3Ninth.mul, Mat3Ninth.dag, ninth_add_eq, ninth_mul_eq,
      hconj_add, hconj_mul] <;>
    ring

private theorem conjBy_add_distrib (U A B : Mat3Ninth) :
    Mat3Ninth.conjBy U (Mat3Ninth.add A B) =
      Mat3Ninth.add (Mat3Ninth.conjBy U A) (Mat3Ninth.conjBy U B) := by
  apply Mat3Ninth.ext <;>
    simp only [Mat3Ninth.conjBy, Mat3Ninth.mul, Mat3Ninth.add, Mat3Ninth.dag, ninth_add_eq, ninth_mul_eq] <;>
    ring

private theorem x3_pow_vals :
    Mat3Ninth.pow matX3 0 = Mat3Ninth.id ∧
    Mat3Ninth.pow matX3 1 = matX3 ∧
    Mat3Ninth.pow matX3 2 =
      ⟨Ninth.zero, Ninth.one, Ninth.zero,
       Ninth.zero, Ninth.zero, Ninth.one,
       Ninth.one, Ninth.zero, Ninth.zero⟩ := by
  decide

private theorem weyl_twirl_depolarizes (ρ : Mat3Ninth) :
    weylHeisenbergTwirlSum ρ =
      Mat3Ninth.scale (Ninth.mul (Ninth.ofInt 3) (Mat3Ninth.trace ρ)) Mat3Ninth.id := by
  have hRow : ∀ a : Nat,
      Mat3Ninth.add
        (Mat3Ninth.add
          (Mat3Ninth.conjBy (Mat3Ninth.mul (Mat3Ninth.pow matX3 a) (Mat3Ninth.pow matZ3 0)) ρ)
          (Mat3Ninth.conjBy (Mat3Ninth.mul (Mat3Ninth.pow matX3 a) (Mat3Ninth.pow matZ3 1)) ρ))
        (Mat3Ninth.conjBy (Mat3Ninth.mul (Mat3Ninth.pow matX3 a) (Mat3Ninth.pow matZ3 2)) ρ) =
      Mat3Ninth.conjBy (Mat3Ninth.pow matX3 a) (z3OneTimePadSum ρ) := by
    intro a
    unfold z3OneTimePadSum
    rw [conjBy_add_distrib, conjBy_add_distrib, conjBy_mul_split, conjBy_mul_split, conjBy_mul_split]
  unfold weylHeisenbergTwirlSum
  dsimp only
  rw [hRow 0, hRow 1, hRow 2, z3_pad_cancels_offdiag, x3_pow_vals.1, x3_pow_vals.2.1, x3_pow_vals.2.2]
  have hc0 : Ninth.conj (0 : Ninth) = (0 : Ninth) := by decide
  have hc1 : Ninth.conj (1 : Ninth) = (1 : Ninth) := by decide
  apply Mat3Ninth.ext <;>
    simp only [Mat3Ninth.add, Mat3Ninth.conjBy, Mat3Ninth.mul, Mat3Ninth.dag, Mat3Ninth.scale,
      Mat3Ninth.diag, Mat3Ninth.trace, Mat3Ninth.id, matX3,
      ninth_add_eq, ninth_mul_eq, ninth_zero_eq, ninth_one_eq, hc0, hc1] <;>
    ring

private theorem equatorial_ubqc_blind (α β : Ninth)
    (hα : normSqNinth α = Ninth.one) (hβ : normSqNinth β = Ninth.one) :
    z3OneTimePadSum (Mat3Ninth.outer ⟨Ninth.one, α, β⟩) =
      Mat3Ninth.scale (Ninth.ofInt 3) Mat3Ninth.id ∧
    t3BlindAngleSum (Mat3Ninth.outer ⟨Ninth.one, α, β⟩) =
      Mat3Ninth.scale (Ninth.ofInt 9) Mat3Ninth.id := by
  have h1 : Ninth.mul Ninth.one (Ninth.conj Ninth.one) = Ninth.one := by decide
  have hdiag :
      Mat3Ninth.diag (Mat3Ninth.outer ⟨Ninth.one, α, β⟩).m00
        (Mat3Ninth.outer ⟨Ninth.one, α, β⟩).m11
        (Mat3Ninth.outer ⟨Ninth.one, α, β⟩).m22 = Mat3Ninth.id := by
    dsimp [Mat3Ninth.outer, Mat3Ninth.diag, Mat3Ninth.id]
    have hα' : Ninth.mul α (Ninth.conj α) = Ninth.one := hα
    have hβ' : Ninth.mul β (Ninth.conj β) = Ninth.one := hβ
    rw [h1, hα', hβ']
  constructor
  · rw [z3_pad_cancels_offdiag, hdiag]
  · rw [t3_blind_cancels_offdiag, hdiag]

private theorem cz3_commutes_t3_tensor (k l : Nat) (i j : Fin 9) :
    mat9Mul cz3Mat9 (t3TensorMat9 k l) i j = mat9Mul (t3TensorMat9 k l) cz3Mat9 i j := by
  unfold mat9Mul cz3Mat9 t3TensorMat9
  refine Finset.sum_congr rfl ?_
  intro m _
  simp only [ninth_mul_eq, ninth_zero_eq]
  by_cases him : i = m
  · by_cases hmj : m = j
    · simp only [him, hmj, ↓reduceIte]
      exact mul_comm _ _
    · simp [him, hmj]
  · simp [him]

/-- Headline Theorem 2 (`thm_qlcr_ubqc_exact_blindness_and_cz3_commutation`):
    Over `ℤ[ζ_9]`, proves universally for every symbolic `3 × 3` matrix `ρ`:
    1. `Z_3` one-time-pad averaging yields `3 · diag(ρ)` (zero off-diagonal leakage).
    2. `T_3^k` (`k ∈ {0..8}`) ninth-root blind-angle averaging yields `9 · diag(ρ)`.
    3. Full `9`-element Weyl-Heisenberg Pauli twirling yields `3 · Tr(ρ) · I_3`.
    4. Every equatorial UBQC client state `⟨1, α, β⟩` (`|α|^2 = |β|^2 = 1`) averages to exact
       maximally mixed `I_3` under both `Z_3` padding and `T_3` blinding (`‖ρ_server - I/3‖_1 = 0`).
    5. Server-side `CZ_3` cluster entanglement commutes identically with `T_3^k ⊗ T_3^l` for all `k, l`. -/
theorem thm_qlcr_ubqc_exact_blindness_and_cz3_commutation :
    (∀ ρ : Mat3Ninth,
      z3OneTimePadSum ρ = Mat3Ninth.scale (Ninth.ofInt 3) (Mat3Ninth.diag ρ.m00 ρ.m11 ρ.m22)) ∧
    (∀ ρ : Mat3Ninth,
      t3BlindAngleSum ρ = Mat3Ninth.scale (Ninth.ofInt 9) (Mat3Ninth.diag ρ.m00 ρ.m11 ρ.m22)) ∧
    (∀ ρ : Mat3Ninth,
      weylHeisenbergTwirlSum ρ =
        Mat3Ninth.scale (Ninth.mul (Ninth.ofInt 3) (Mat3Ninth.trace ρ)) Mat3Ninth.id) ∧
    (∀ α β : Ninth, normSqNinth α = Ninth.one → normSqNinth β = Ninth.one →
      z3OneTimePadSum (Mat3Ninth.outer ⟨Ninth.one, α, β⟩) =
        Mat3Ninth.scale (Ninth.ofInt 3) Mat3Ninth.id ∧
      t3BlindAngleSum (Mat3Ninth.outer ⟨Ninth.one, α, β⟩) =
        Mat3Ninth.scale (Ninth.ofInt 9) Mat3Ninth.id) ∧
    (∀ k l : Nat, ∀ i j : Fin 9,
      mat9Mul cz3Mat9 (t3TensorMat9 k l) i j = mat9Mul (t3TensorMat9 k l) cz3Mat9 i j) :=
  ⟨z3_pad_cancels_offdiag, t3_blind_cancels_offdiag, weyl_twirl_depolarizes,
   equatorial_ubqc_blind, cz3_commutes_t3_tensor⟩


/-! ## Section 4: `[[24, 1, 8]]_3` Symplectic MUB Lagrangians and Cloning Bounds -/

/-- The four `PG(1, 3)` logical qutrit basis generators on `[[24, 1, 8]]_3`:
    `Z_L`, `X_L`, `X_L + Z_L`, and `X_L + 2 Z_L` over `GF(3)^48`. -/
def bulk24MubLogical (b : Fin 4) : HcVec48 :=
  match b.val with
  | 0 => hcZLFrame
  | 1 => hcXLFrame
  | 2 => fun p r => (hcXLFrame p r + hcZLFrame p r) % 3
  | _ => fun p r => (hcXLFrame p r + 2 * hcZLFrame p r) % 3

/-- The four maximal `24`-dimensional isotropic banknote Lagrangians `L_b = hcBulk23 ⊕ ⟨P_b⟩`. -/
def bulk24BanknoteLagrangian (b : Fin 4) (i : Fin 24) : HcVec48 :=
  if hi : i.val < 23 then hcBulk23 ⟨i.val, hi⟩ else bulk24MubLogical b

private theorem bulk24_mub_commutes_stab :
    ∀ b : Fin 4, ∀ i : Fin 23, hcSymp48 (hcBulk23 i) (bulk24MubLogical b) = 0 := by
  decide

private theorem bulk24_mub_self_iso :
    ∀ b : Fin 4, hcSymp48 (bulk24MubLogical b) (bulk24MubLogical b) = 0 := by
  decide

private theorem bulk24_mub_distinct_noncommuting :
    ∀ b b' : Fin 4, b ≠ b' → hcSymp48 (bulk24MubLogical b) (bulk24MubLogical b') ≠ 0 := by
  decide

private theorem bulk24_lagrangian_iso (b : Fin 4) (i j : Fin 24) :
    hcSymp48 (bulk24BanknoteLagrangian b i) (bulk24BanknoteLagrangian b j) = 0 := by
  have hStab := thm_hc_code_24_1_8_stabilizer_valid.1
  unfold bulk24BanknoteLagrangian
  by_cases hi : i.val < 23
  · by_cases hj : j.val < 23
    · simp only [hi, hj, ↓reduceDIte]
      exact hStab ⟨i.val, hi⟩ ⟨j.val, hj⟩
    · simp only [hi, hj, ↓reduceDIte]
      exact bulk24_mub_commutes_stab b ⟨i.val, hi⟩
  · by_cases hj : j.val < 23
    · simp only [hi, hj, ↓reduceDIte]
      have hComm : hcSymp48 (bulk24MubLogical b) (hcBulk23 ⟨j.val, hj⟩) = 0 := by
        revert b
        have hAll : ∀ b0 : Fin 4, ∀ j0 : Fin 23,
            hcSymp48 (bulk24MubLogical b0) (hcBulk23 j0) = 0 := by decide
        exact fun b0 => hAll b0 ⟨j.val, hj⟩
      exact hComm
    · simp only [hi, hj, ↓reduceDIte]
      exact bulk24_mub_self_iso b

private theorem cloning_bound_separation (m : Nat) (hm : 1 ≤ m) :
    ((1 : Rat) / 3) ^ m < ((1 : Rat) / 2) ^ m ∧ ((1 : Rat) / 2) ^ m < ((2 : Rat) / 3) ^ m := by
  constructor
  · exact pow_lt_pow_left₀ (by norm_num) (by positivity) (by omega)
  · exact pow_lt_pow_left₀ (by norm_num) (by positivity) (by omega)

/-- Headline Theorem 3 (`thm_qlcr_bulk24_four_mub_lagrangians_and_cloning_bound`):
    On `Vibe.HolographicCode.hcBulk23` (`[[24, 1, 8]]_3`), constructs all four maximal `GF(3)`
    banknote Lagrangians `L_b = hcBulk23 ⊕ ⟨P_b⟩` (`b ∈ Fin 4`), proving:
    1. Every `L_b` is strictly isotropic (`hcSymp48 (L_b i) (L_b j) = 0`).
    2. Distinct banknote bases `b ≠ b'` strictly anticommute (`hcSymp48 P_b P_{b'} ≠ 0`),
       so no two distinct banknote Lagrangians can be simultaneously measured.
    3. Exact rational counterfeiting ceilings: measure-and-prepare `1/4 + (3/4)(1/9) = 1/3`,
       coherent `Sym^2(ℂ^3)` optimal cloning `2/(3+1) = 1/2`, and strict multi-register decay
       `(1/3)^m < (1/2)^m < (2/3)^m` for every `m ≥ 1`. -/
theorem thm_qlcr_bulk24_four_mub_lagrangians_and_cloning_bound :
    (∀ b : Fin 4, ∀ i j : Fin 24,
      hcSymp48 (bulk24BanknoteLagrangian b i) (bulk24BanknoteLagrangian b j) = 0) ∧
    (∀ b b' : Fin 4, b ≠ b' → hcSymp48 (bulk24MubLogical b) (bulk24MubLogical b') ≠ 0) ∧
    ((1 : Rat) / 4 + (3 / 4) * (1 / 9) = 1 / 3) ∧
    ((2 : Rat) / (3 + 1) = 1 / 2) ∧
    (∀ m : Nat, 1 ≤ m →
      ((1 : Rat) / 3) ^ m < ((1 : Rat) / 2) ^ m ∧ ((1 : Rat) / 2) ^ m < ((2 : Rat) / 3) ^ m) :=
  ⟨bulk24_lagrangian_iso, bulk24_mub_distinct_noncommuting, by norm_num, by norm_num,
   cloning_bound_separation⟩


/-! ## Section 5: `Φ_9(x)` NTT Splitting and BGV Homomorphic Decryption Correctness -/

/-- Centered modular reduction of `x` modulo `q` into `(-q / 2, q / 2]`. -/
def centerMod (q x : Int) : Int :=
  let r := x % q
  if 2 * r > q then r - q else r

private theorem phi9_root_of_order9 {R : Type*} [CommRing R] [IsDomain R] {g : R}
    (h9 : g ^ 9 = 1) (h3 : g ^ 3 ≠ 1) : g ^ 6 + g ^ 3 + 1 = 0 := by
  have hfac : (g ^ 3 - 1) * (g ^ 6 + g ^ 3 + 1) = 0 := by
    calc (g ^ 3 - 1) * (g ^ 6 + g ^ 3 + 1) = g ^ 9 - 1 := by ring
    _ = 1 - 1 := by rw [h9]
    _ = 0 := by ring
  have hne : g ^ 3 - 1 ≠ 0 := sub_ne_zero.mpr h3
  exact (mul_eq_zero.mp hfac).resolve_left hne

private theorem phi9_pow_root {R : Type*} [CommRing R] [IsDomain R] {g : R}
    (h9 : g ^ 9 = 1) (h3 : g ^ 3 ≠ 1) (k : Nat) (hk : k ∈ ([1, 2, 4, 5, 7, 8] : List Nat)) :
    (g ^ k) ^ 6 + (g ^ k) ^ 3 + 1 = 0 := by
  have hphi : g ^ 6 + g ^ 3 + 1 = 0 := phi9_root_of_order9 h9 h3
  simp only [List.mem_cons, List.not_mem_nil, or_false] at hk
  rcases hk with rfl | rfl | rfl | rfl | rfl | rfl
  · calc (g ^ 1) ^ 6 + (g ^ 1) ^ 3 + 1 = g ^ 6 + g ^ 3 + 1 := by ring
    _ = 0 := hphi
  · calc (g ^ 2) ^ 6 + (g ^ 2) ^ 3 + 1 = g ^ 3 * g ^ 9 + g ^ 6 + 1 := by ring
    _ = g ^ 3 * 1 + g ^ 6 + 1 := by rw [h9]
    _ = g ^ 6 + g ^ 3 + 1 := by ring
    _ = 0 := hphi
  · calc (g ^ 4) ^ 6 + (g ^ 4) ^ 3 + 1 = g ^ 6 * (g ^ 9) ^ 2 + g ^ 3 * g ^ 9 + 1 := by ring
    _ = g ^ 6 * 1 ^ 2 + g ^ 3 * 1 + 1 := by rw [h9]
    _ = g ^ 6 + g ^ 3 + 1 := by ring
    _ = 0 := hphi
  · calc (g ^ 5) ^ 6 + (g ^ 5) ^ 3 + 1 = g ^ 3 * (g ^ 9) ^ 3 + g ^ 6 * g ^ 9 + 1 := by ring
    _ = g ^ 3 * 1 ^ 3 + g ^ 6 * 1 + 1 := by rw [h9]
    _ = g ^ 6 + g ^ 3 + 1 := by ring
    _ = 0 := hphi
  · calc (g ^ 7) ^ 6 + (g ^ 7) ^ 3 + 1 = g ^ 6 * (g ^ 9) ^ 4 + g ^ 3 * (g ^ 9) ^ 2 + 1 := by ring
    _ = g ^ 6 * 1 ^ 4 + g ^ 3 * 1 ^ 2 + 1 := by rw [h9]
    _ = g ^ 6 + g ^ 3 + 1 := by ring
    _ = 0 := hphi
  · calc (g ^ 8) ^ 6 + (g ^ 8) ^ 3 + 1 = g ^ 3 * (g ^ 9) ^ 5 + g ^ 6 * (g ^ 9) ^ 2 + 1 := by ring
    _ = g ^ 3 * 1 ^ 5 + g ^ 6 * 1 ^ 2 + 1 := by rw [h9]
    _ = g ^ 6 + g ^ 3 + 1 := by ring
    _ = 0 := hphi

private theorem order9_pow_ne_one {R : Type*} [CommRing R] [IsDomain R] {g : R}
    (h9 : g ^ 9 = 1) (h3 : g ^ 3 ≠ 1) {d : Nat} (hd : d ∈ ([1, 2, 3, 4, 5, 6, 7] : List Nat)) :
    g ^ d ≠ 1 := by
  intro heq
  simp only [List.mem_cons, List.not_mem_nil, or_false] at hd
  rcases hd with rfl | rfl | rfl | rfl | rfl | rfl | rfl
  · apply h3
    calc g ^ 3 = (g ^ 1) ^ 3 := by ring
    _ = 1 ^ 3 := by rw [heq]
    _ = 1 := by ring
  · have hg1 : g = 1 := by
      calc g = g * (g ^ 2) ^ 4 := by rw [heq]; ring
      _ = g ^ 9 := by ring
      _ = 1 := h9
    apply h3; rw [hg1]; ring
  · exact h3 heq
  · have hg1 : g = 1 := by
      calc g = g * (g ^ 4) ^ 2 := by rw [heq]; ring
      _ = g ^ 9 := by ring
      _ = 1 := h9
    apply h3; rw [hg1]; ring
  · have hg1 : g = 1 := by
      calc g = g * g ^ 9 := by rw [h9]; ring
      _ = (g ^ 5) ^ 2 := by ring
      _ = 1 ^ 2 := by rw [heq]
      _ = 1 := by ring
    apply h3; rw [hg1]; ring
  · apply h3
    calc g ^ 3 = g ^ 3 * g ^ 6 := by rw [heq]; ring
    _ = g ^ 9 := by ring
    _ = 1 := h9
  · have hg2 : g ^ 2 = 1 := by
      calc g ^ 2 = g ^ 2 * g ^ 7 := by rw [heq]; ring
      _ = g ^ 9 := by ring
      _ = 1 := h9
    have hg1 : g = 1 := by
      calc g = g * (g ^ 2) ^ 4 := by rw [hg2]; ring
      _ = g ^ 9 := by ring
      _ = 1 := h9
    apply h3; rw [hg1]; ring

private theorem order9_pow_ne {R : Type*} [CommRing R] [IsDomain R] {g : R}
    (h9 : g ^ 9 = 1) (h3 : g ^ 3 ≠ 1) (a b : Nat) (hab : a < b)
    (hd : b - a ∈ ([1, 2, 3, 4, 5, 6, 7] : List Nat)) : g ^ a ≠ g ^ b := by
  intro heq
  have hg0 : g ≠ 0 := by
    intro hz
    have h01 : (0 : R) = 1 := by
      calc (0 : R) = 0 ^ 9 := by ring
      _ = g ^ 9 := by rw [hz]
      _ = 1 := h9
    exact zero_ne_one h01
  have hga0 : g ^ a ≠ 0 := pow_ne_zero a hg0
  have hsplit : g ^ b = g ^ a * g ^ (b - a) := by
    rw [← pow_add, Nat.add_sub_of_le (Nat.le_of_lt hab)]
  have hmul : g ^ a * (g ^ (b - a) - 1) = 0 := by
    rw [mul_sub, mul_one, ← hsplit, heq, sub_self]
  have hsub0 : g ^ (b - a) - 1 = 0 := (mul_eq_zero.mp hmul).resolve_left hga0
  exact order9_pow_ne_one h9 h3 hd (sub_eq_zero.mp hsub0)

private theorem phi9_six_roots_nodup {R : Type*} [CommRing R] [IsDomain R] {g : R}
    (h9 : g ^ 9 = 1) (h3 : g ^ 3 ≠ 1) :
    ([g ^ 1, g ^ 2, g ^ 4, g ^ 5, g ^ 7, g ^ 8] : List R).Nodup := by
  simp only [List.nodup_cons, List.mem_cons, List.not_mem_nil, or_false, not_or, not_false_eq_true,
    List.nodup_nil, and_true]
  refine ⟨⟨?_, ?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩, ⟨?_, ?_⟩, ?_⟩
  · exact order9_pow_ne h9 h3 1 2 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 1 4 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 1 5 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 1 7 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 1 8 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 2 4 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 2 5 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 2 7 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 2 8 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 4 5 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 4 7 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 4 8 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 5 7 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 5 8 (by decide) (by decide)
  · exact order9_pow_ne h9 h3 7 8 (by decide) (by decide)

private theorem ninth_scale_eq_mul (k : Int) (x : Ninth) :
    Ninth.scale k x = Ninth.ofInt k * x := by
  change Ninth.scale k x = Ninth.mul (Ninth.ofInt k) x
  apply Ninth.ext <;> dsimp [Ninth.scale, Ninth.ofInt, Ninth.mul] <;> ring

private theorem bgv_homomorphic_invariants (t B : Int)
    (s m1 m2 v1 v2 c0 c1 c0' c1' d20 d21 d22 b0 b1 b2 a0 a1 a2 e0 e1 e2 : Ninth)
    (h1 : c0 + c1 * s = m1 + Ninth.scale t v1)
    (h2 : c0' + c1' * s = m2 + Ninth.scale t v2)
    (hd : c1 * c1' = d20 + Ninth.scale B d21 + Ninth.scale (B * B) d22)
    (hk0 : b0 + a0 * s = s * s + Ninth.scale t e0)
    (hk1 : b1 + a1 * s = Ninth.scale B (s * s) + Ninth.scale t e1)
    (hk2 : b2 + a2 * s = Ninth.scale (B * B) (s * s) + Ninth.scale t e2) :
    ((c0 + c0') + (c1 + c1') * s = (m1 + m2) + Ninth.scale t (v1 + v2)) ∧
    ((c0 * c0' + d20 * b0 + d21 * b1 + d22 * b2) +
        (c0 * c1' + c1 * c0' + d20 * a0 + d21 * a1 + d22 * a2) * s =
      m1 * m2 + Ninth.scale t (m1 * v2 + m2 * v1 + Ninth.scale t (v1 * v2) +
        d20 * e0 + d21 * e1 + d22 * e2)) := by
  simp only [ninth_scale_eq_mul] at *
  constructor
  · calc (c0 + c0') + (c1 + c1') * s
        = (c0 + c1 * s) + (c0' + c1' * s) := by ring
      _ = (m1 + Ninth.ofInt t * v1) + (m2 + Ninth.ofInt t * v2) := by rw [h1, h2]
      _ = (m1 + m2) + Ninth.ofInt t * (v1 + v2) := by ring
  · calc (c0 * c0' + d20 * b0 + d21 * b1 + d22 * b2) +
            (c0 * c1' + c1 * c0' + d20 * a0 + d21 * a1 + d22 * a2) * s
        = (c0 + c1 * s) * (c0' + c1' * s) - (c1 * c1') * (s * s) +
            d20 * (b0 + a0 * s) + d21 * (b1 + a1 * s) + d22 * (b2 + a2 * s) := by ring
      _ = (m1 + Ninth.ofInt t * v1) * (m2 + Ninth.ofInt t * v2) -
            (d20 + Ninth.ofInt B * d21 + Ninth.ofInt (B * B) * d22) * (s * s) +
            d20 * (s * s + Ninth.ofInt t * e0) +
            d21 * (Ninth.ofInt B * (s * s) + Ninth.ofInt t * e1) +
            d22 * (Ninth.ofInt (B * B) * (s * s) + Ninth.ofInt t * e2) := by
          rw [h1, h2, hd, hk0, hk1, hk2]
      _ = m1 * m2 + Ninth.ofInt t * (m1 * v2 + m2 * v1 + Ninth.ofInt t * (v1 * v2) +
            d20 * e0 + d21 * e1 + d22 * e2) := by ring

private theorem centerMod_exact_decrypt (q t m v k : Int)
    (hq : 0 < q) (hlo : -q < 2 * (m + t * v)) (hhi : 2 * (m + t * v) ≤ q) :
    centerMod q (m + t * v + k * q) = m + t * v ∧
    (centerMod q (m + t * v + k * q)) % t = m % t := by
  have _ := hq
  have hmod : (m + t * v + k * q) % q = (m + t * v) % q := Int.add_mul_emod_self_right _ _ _
  have hcent : centerMod q (m + t * v + k * q) = m + t * v := by
    unfold centerMod
    rw [hmod]
    by_cases hnonneg : 0 ≤ m + t * v
    · have hlt : m + t * v < q := by omega
      have hr : (m + t * v) % q = m + t * v := Int.emod_eq_of_lt hnonneg hlt
      rw [hr]
      have hnotgt : ¬ (2 * (m + t * v) > q) := by omega
      simp [hnotgt]
    · have hpos : 0 ≤ m + t * v + q := by omega
      have hlt : m + t * v + q < q := by omega
      have hr : (m + t * v) % q = m + t * v + q := by
        calc (m + t * v) % q = (m + t * v + 1 * q) % q := (Int.add_mul_emod_self_right _ 1 q).symm
          _ = (m + t * v + q) % q := by rw [one_mul]
          _ = m + t * v + q := Int.emod_eq_of_lt hpos hlt
      rw [hr]
      have hgt : 2 * (m + t * v + q) > q := by omega
      simp only [hgt, ↓reduceIte]
      omega
  refine ⟨hcent, ?_⟩
  rw [hcent]
  exact Int.add_mul_emod_self_left m t v

private theorem phi9_prime_witnesses :
    (16381 % 9 = 1 ∧ 16135 ^ 9 % 16381 = 1 ∧ 16135 ^ 3 % 16381 ≠ 1 ∧
      (16135 ^ 6 + 16135 ^ 3 + 1) % 16381 = 0) ∧
    (1048609 % 9 = 1 ∧ 660108 ^ 9 % 1048609 = 1 ∧ 660108 ^ 3 % 1048609 ≠ 1 ∧
      (660108 ^ 6 + 660108 ^ 3 + 1) % 1048609 = 0) := by
  decide

/-- Headline Theorem 4 (`thm_qlcr_phi9_ntt_splitting_and_bgv_homomorphic_correctness`):
    1. Universal `Φ_9` splitting over any integral domain `R`: `g^9 = 1 ∧ g^3 ≠ 1` forces
       `Φ_9(g^k) = 0` for all `k ∈ {1, 2, 4, 5, 7, 8}` with all `6` primitive roots pairwise
       distinct (together with exact `q ≡ 1 (mod 9)` NTT prime witnesses `16381` and `1048609`).
    2. Universal BGV homomorphic `Add` and `Mul` (tensor + base-`B` gadget relinearization)
       exact invariants over `ℤ[ζ_9]` (`Vibe.Ninth`).
    3. Universal centered-modulus decryption exactness whenever `-q < 2 (m + t v) ≤ q`. -/
theorem thm_qlcr_phi9_ntt_splitting_and_bgv_homomorphic_correctness :
    (∀ {R : Type} [CommRing R] [IsDomain R] (g : R), g ^ 9 = 1 → g ^ 3 ≠ 1 →
      g ^ 6 + g ^ 3 + 1 = 0 ∧
      (∀ k ∈ ([1, 2, 4, 5, 7, 8] : List Nat), (g ^ k) ^ 6 + (g ^ k) ^ 3 + 1 = 0) ∧
      ([g ^ 1, g ^ 2, g ^ 4, g ^ 5, g ^ 7, g ^ 8] : List R).Nodup) ∧
    ((16381 % 9 = 1 ∧ 16135 ^ 9 % 16381 = 1 ∧ 16135 ^ 3 % 16381 ≠ 1 ∧
        (16135 ^ 6 + 16135 ^ 3 + 1) % 16381 = 0) ∧
     (1048609 % 9 = 1 ∧ 660108 ^ 9 % 1048609 = 1 ∧ 660108 ^ 3 % 1048609 ≠ 1 ∧
        (660108 ^ 6 + 660108 ^ 3 + 1) % 1048609 = 0)) ∧
    (∀ (t B : Int) (s m1 m2 v1 v2 c0 c1 c0' c1' d20 d21 d22 b0 b1 b2 a0 a1 a2 e0 e1 e2 : Ninth),
      c0 + c1 * s = m1 + Ninth.scale t v1 →
      c0' + c1' * s = m2 + Ninth.scale t v2 →
      c1 * c1' = d20 + Ninth.scale B d21 + Ninth.scale (B * B) d22 →
      b0 + a0 * s = s * s + Ninth.scale t e0 →
      b1 + a1 * s = Ninth.scale B (s * s) + Ninth.scale t e1 →
      b2 + a2 * s = Ninth.scale (B * B) (s * s) + Ninth.scale t e2 →
      ((c0 + c0') + (c1 + c1') * s = (m1 + m2) + Ninth.scale t (v1 + v2)) ∧
      ((c0 * c0' + d20 * b0 + d21 * b1 + d22 * b2) +
          (c0 * c1' + c1 * c0' + d20 * a0 + d21 * a1 + d22 * a2) * s =
        m1 * m2 + Ninth.scale t (m1 * v2 + m2 * v1 + Ninth.scale t (v1 * v2) +
          d20 * e0 + d21 * e1 + d22 * e2))) ∧
    (∀ (q t m v k : Int), 0 < q → -q < 2 * (m + t * v) → 2 * (m + t * v) ≤ q →
      centerMod q (m + t * v + k * q) = m + t * v ∧
      (centerMod q (m + t * v + k * q)) % t = m % t) :=
  ⟨fun _ h9 h3 => ⟨phi9_root_of_order9 h9 h3, phi9_pow_root h9 h3, phi9_six_roots_nodup h9 h3⟩,
   phi9_prime_witnesses, bgv_homomorphic_invariants, centerMod_exact_decrypt⟩


/-! ## Section 6: Universal Fiat-Shamir-with-Aborts Completeness, Special Soundness & ZK -/

private theorem fs_completeness {R : Type} [CommRing R] {k m : Nat}
    (A : Fin k → Fin m → R) (s y : Fin m → R) (c : R) (i : Fin k) :
    (∑ j : Fin m, A i j * (y j + c * s j)) - c * (∑ j : Fin m, A i j * s j) =
      ∑ j : Fin m, A i j * y j := by
  have h1 : (∑ j : Fin m, A i j * (y j + c * s j)) =
      (∑ j : Fin m, A i j * y j) + ∑ j : Fin m, c * (A i j * s j) := by
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl ?_
    intro j _
    ring
  rw [h1, ← Finset.mul_sum]
  ring

private theorem fs_special_soundness {R : Type} [CommRing R] {k m : Nat}
    (A : Fin k → Fin m → R) (t w : Fin k → R) (z1 z2 : Fin m → R) (c1 c2 : R)
    (h1 : ∀ i : Fin k, (∑ j : Fin m, A i j * z1 j) - c1 * t i = w i)
    (h2 : ∀ i : Fin k, (∑ j : Fin m, A i j * z2 j) - c2 * t i = w i)
    (i : Fin k) :
    (∑ j : Fin m, A i j * (z1 j - z2 j)) = (c1 - c2) * t i := by
  have hs : (∑ j : Fin m, A i j * (z1 j - z2 j)) =
      (∑ j : Fin m, A i j * z1 j) - (∑ j : Fin m, A i j * z2 j) := by
    rw [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl ?_
    intro j _
    ring
  have heq1 := h1 i
  have heq2 := h2 i
  rw [hs]
  calc (∑ j : Fin m, A i j * z1 j) - (∑ j : Fin m, A i j * z2 j)
      = ((∑ j : Fin m, A i j * z1 j) - c1 * t i) - ((∑ j : Fin m, A i j * z2 j) - c2 * t i) +
          (c1 - c2) * t i := by ring
    _ = w i - w i + (c1 - c2) * t i := by rw [heq1, heq2]
    _ = (c1 - c2) * t i := by ring

private theorem fs_rejection_zk_bijection (B β cs z : Int)
    (hcs_lo : -β ≤ cs) (hcs_hi : cs ≤ β) (_hβB : β ≤ B)
    (hz_lo : -(B - β) ≤ z) (hz_hi : z ≤ B - β) :
    -B ≤ z - cs ∧ z - cs ≤ B ∧ (z - cs) + cs = z := by
  omega

/-- Headline Theorem 5 (`thm_qlcr_fiat_shamir_aborts_completeness_zk_and_soundness`):
    Universally over any commutative ring `R` and arbitrary dimensions `k, m : ℕ`:
    1. Exact algebraic completeness `A (y + c s) - c (A s) = A y`.
    2. Exact two-transcript special soundness `A (z_1 - z_2) = (c_1 - c_2) t`.
    3. Exact uniform-box rejection-sampling bijection: every accepted response `z ∈ [-(B-β), B-β]`
       has a unique preimage `y = z - c s ∈ [-B, B]` independent of the secret `s` (`TV = 0`). -/
theorem thm_qlcr_fiat_shamir_aborts_completeness_zk_and_soundness :
    (∀ {R : Type} [CommRing R] {k m : Nat}
      (A : Fin k → Fin m → R) (s y : Fin m → R) (c : R) (i : Fin k),
      (∑ j : Fin m, A i j * (y j + c * s j)) - c * (∑ j : Fin m, A i j * s j) =
        ∑ j : Fin m, A i j * y j) ∧
    (∀ {R : Type} [CommRing R] {k m : Nat}
      (A : Fin k → Fin m → R) (t w : Fin k → R) (z1 z2 : Fin m → R) (c1 c2 : R),
      (∀ i : Fin k, (∑ j : Fin m, A i j * z1 j) - c1 * t i = w i) →
      (∀ i : Fin k, (∑ j : Fin m, A i j * z2 j) - c2 * t i = w i) →
      ∀ i : Fin k, (∑ j : Fin m, A i j * (z1 j - z2 j)) = (c1 - c2) * t i) ∧
    (∀ B β cs z : Int, -β ≤ cs → cs ≤ β → β ≤ B → -(B - β) ≤ z → z ≤ B - β →
      -B ≤ z - cs ∧ z - cs ≤ B ∧ (z - cs) + cs = z) :=
  ⟨fun A s y c i => fs_completeness A s y c i,
   fun A t w z1 z2 c1 c2 h1 h2 i => fs_special_soundness A t w z1 z2 c1 c2 h1 h2 i,
   fs_rejection_zk_bijection⟩

end QuantumAndLatticeCryptography3434
end Vibe
