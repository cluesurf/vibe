module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Vibe.CuspGrowth

import Mathlib.Tactic.Abel
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NoncommRing
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Exact Associative Glennie Degree-8 Zero, Four-Way Reversible Measurement Impossibility, Cyclotomic Envariance, and Hyperbolic Decoherence

Scope: Exact denominator-free Glennie degree-8 special Jordan identity `G_8 = 0` proved universally
for every associative ring `R` together with a constructive non-associative integer Albert algebra
`J_3(O)` countermodel (`G_8 != 0`, `||G_8||_F^2 = 472`) proving Albert non-embeddability
(`Theorem 1`); exact four-way reversible unitary single-outcome impossibility with bipartite
purity deficit `1 - Tr(rho_S^2) = 2 |alpha|^2 |beta|^2 > 0`, strict non-separability, and
bijective no-contraction (`Theorem 2`); exact Zurek `S_M`-envariance, rational fine-graining Born
`q = 2` uniqueness ruling out every `q != 2`, and exact `Z[zeta_9][1/6]` half-coin witness
`|a|^2 = 3/4, |b|^2 = 1/4` (`Theorem 3`); exact `{3,4,3,4}` hyperbolic `>= 18^D` cusp-shell
decoherence suppression `|rho_01(D)| <= |alpha||beta| 18^{-D/2}` (`< 10^{-6}` at `D = 10`) paired
with the decoherence-is-not-collapse purity obstruction (`Theorem 4`); and rational certificates
synced to live Rust outputs together with constructive Tier C measurement-boundary countermodels
(`Theorem 5`).

Does not prove: A derivation of single-shot actualization (`Key 8` / Born sampling) or the
experience-first premise (`AxiomE`) from unitary dynamics and decoherence alone, nor any
experimental detection of non-associative Jordan dynamics in nature.

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.MeasurementTradeoffGlennieZeroAndEnvariance`):
1. `thm_mtge_glennie_degree8_zero_for_all_associative_rings`
2. `thm_mtge_reversible_unitary_single_outcome_impossibility`
3. `thm_mtge_cyclotomic_envariance_born_uniqueness`
4. `thm_mtge_hyperbolic_18D_decoherence_suppression`
5. `thm_mtge_verified_certificates_and_tier_c_measurement_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace MeasurementTradeoffGlennieZeroAndEnvariance

/-! ## Section 1: Universal Associative Glennie Degree-8 Identity (`G_8 = 0`) vs Albert Algebra `J_3(O)` (`G_8 != 0`) -/

/-- Denominator-free 4-scaled Jordan triple product built solely from an anticommutator `jmul`.
    In any associative ring with `jmul a b = a * b + b * a`, this equals `2 * (a * b * c + c * b * a)`. -/
def jtriple {α : Type} [Add α] [Sub α] (jmul : α → α → α) (a b c : α) : α :=
  jmul (jmul a b) c + jmul (jmul c b) a - jmul (jmul a c) b

/-- Denominator-free `128`-scaled Glennie half-polynomial `H_8(x, y, z)` built solely from `jmul`:
    `2 * { {z, {x, y, x}, z}, y, z o x } - { z, { x, { y, x o z, y }, x }, z }`. -/
def glennieH8Scaled {α : Type} [Add α] [Sub α] (jmul : α → α → α) (x y z : α) : α :=
  let t1 := jtriple jmul (jtriple jmul z (jtriple jmul x y x) z) y (jmul z x)
  let t2 := jtriple jmul z (jtriple jmul x (jtriple jmul y (jmul x z) y) x) z
  (t1 + t1) - t2

/-- Denominator-free `128`-scaled Glennie degree-8 polynomial `G_8(x, y, z) = H_8(x, y, z) - H_8(z, y, x)`.
    Multihomogeneous of degree `(3, 2, 3)` in `(x, y, z)` (total degree `8`). -/
def glennieG8Scaled {α : Type} [Add α] [Sub α] (jmul : α → α → α) (x y z : α) : α :=
  glennieH8Scaled jmul x y z - glennieH8Scaled jmul z y x

/-- Standard associative Jordan anticommutator `a o b = a * b + b * a`. -/
def assocJMul {R : Type} [Ring R] (a b : R) : R :=
  a * b + b * a

/-- Exact `jtriple` expansion in any associative ring: `jtriple assocJMul a b c = 2 (a b c + c b a)`. -/
-- [helper]
private theorem jtriple_assoc_eq {R : Type} [Ring R] (a b c : R) :
    jtriple assocJMul a b c = 2 * (a * b * c + c * b * a) := by
  unfold jtriple assocJMul
  noncomm_ring

/-- Exact quadratic specialization in any associative ring: `jtriple assocJMul a b a = 4 a b a`. -/
-- [helper]
private theorem jtriple_assoc_quad {R : Type} [Ring R] (a b : R) :
    jtriple assocJMul a b a = 4 * (a * b * a) := by
  rw [jtriple_assoc_eq]
  noncomm_ring

/-- Exact associative expansion of `glennieH8Scaled`: it is manifestly symmetric in `(x, z)`. -/
-- [helper]
private theorem glennieH8Scaled_assoc_symm {R : Type} [Ring R] (x y z : R) :
    glennieH8Scaled assocJMul x y z =
      64 * (z * x * y * x * z * y * z * x + x * z * y * z * x * y * x * z) := by
  unfold glennieH8Scaled
  simp only [jtriple_assoc_quad, jtriple_assoc_eq, assocJMul]
  noncomm_ring

/-- Universal vanishing of Glennie's degree-8 polynomial in every associative ring `R`. -/
-- [helper]
theorem glennieG8Scaled_assoc_zero {R : Type} [Ring R] (x y z : R) :
    glennieG8Scaled assocJMul x y z = 0 := by
  unfold glennieG8Scaled
  rw [glennieH8Scaled_assoc_symm x y z, glennieH8Scaled_assoc_symm z y x]
  noncomm_ring

/-- Exact integer Cayley-Dickson octonion (`O_Z`), using the standard oriented Fano plane triples
    `(1,2,3), (1,4,5), (1,7,6), (2,4,6), (2,5,7), (3,4,7), (3,6,5)`. -/
structure OctZ where
  c0 : ℤ
  c1 : ℤ
  c2 : ℤ
  c3 : ℤ
  c4 : ℤ
  c5 : ℤ
  c6 : ℤ
  c7 : ℤ
  deriving DecidableEq, Repr

namespace OctZ

def zero : OctZ := ⟨0, 0, 0, 0, 0, 0, 0, 0⟩
def one : OctZ := ⟨1, 0, 0, 0, 0, 0, 0, 0⟩
def e1 : OctZ := ⟨0, 1, 0, 0, 0, 0, 0, 0⟩
def e2 : OctZ := ⟨0, 0, 1, 0, 0, 0, 0, 0⟩
def e3 : OctZ := ⟨0, 0, 0, 1, 0, 0, 0, 0⟩
def e4 : OctZ := ⟨0, 0, 0, 0, 1, 0, 0, 0⟩
def e5 : OctZ := ⟨0, 0, 0, 0, 0, 1, 0, 0⟩
def e6 : OctZ := ⟨0, 0, 0, 0, 0, 0, 1, 0⟩
def e7 : OctZ := ⟨0, 0, 0, 0, 0, 0, 0, 1⟩

def add (a b : OctZ) : OctZ :=
  ⟨a.c0 + b.c0, a.c1 + b.c1, a.c2 + b.c2, a.c3 + b.c3,
   a.c4 + b.c4, a.c5 + b.c5, a.c6 + b.c6, a.c7 + b.c7⟩

def sub (a b : OctZ) : OctZ :=
  ⟨a.c0 - b.c0, a.c1 - b.c1, a.c2 - b.c2, a.c3 - b.c3,
   a.c4 - b.c4, a.c5 - b.c5, a.c6 - b.c6, a.c7 - b.c7⟩

def neg (a : OctZ) : OctZ :=
  ⟨-a.c0, -a.c1, -a.c2, -a.c3, -a.c4, -a.c5, -a.c6, -a.c7⟩

def scale (s : ℤ) (a : OctZ) : OctZ :=
  ⟨s * a.c0, s * a.c1, s * a.c2, s * a.c3, s * a.c4, s * a.c5, s * a.c6, s * a.c7⟩

def conj (a : OctZ) : OctZ :=
  ⟨a.c0, -a.c1, -a.c2, -a.c3, -a.c4, -a.c5, -a.c6, -a.c7⟩

def dot (a b : OctZ) : ℤ :=
  a.c0 * b.c0 + a.c1 * b.c1 + a.c2 * b.c2 + a.c3 * b.c3 +
  a.c4 * b.c4 + a.c5 * b.c5 + a.c6 * b.c6 + a.c7 * b.c7

def normSq (a : OctZ) : ℤ :=
  dot a a

/-- Exact Fano-plane Cayley-Dickson octonion multiplication. -/
def mul (a b : OctZ) : OctZ :=
  ⟨ a.c0 * b.c0 - a.c1 * b.c1 - a.c2 * b.c2 - a.c3 * b.c3 -
    a.c4 * b.c4 - a.c5 * b.c5 - a.c6 * b.c6 - a.c7 * b.c7,
    a.c0 * b.c1 + a.c1 * b.c0 + a.c2 * b.c3 - a.c3 * b.c2 +
    a.c4 * b.c5 - a.c5 * b.c4 - a.c6 * b.c7 + a.c7 * b.c6,
    a.c0 * b.c2 - a.c1 * b.c3 + a.c2 * b.c0 + a.c3 * b.c1 +
    a.c4 * b.c6 + a.c5 * b.c7 - a.c6 * b.c4 - a.c7 * b.c5,
    a.c0 * b.c3 + a.c1 * b.c2 - a.c2 * b.c1 + a.c3 * b.c0 +
    a.c4 * b.c7 - a.c5 * b.c6 + a.c6 * b.c5 - a.c7 * b.c4,
    a.c0 * b.c4 - a.c1 * b.c5 - a.c2 * b.c6 - a.c3 * b.c7 +
    a.c4 * b.c0 + a.c5 * b.c1 + a.c6 * b.c2 + a.c7 * b.c3,
    a.c0 * b.c5 + a.c1 * b.c4 - a.c2 * b.c7 + a.c3 * b.c6 -
    a.c4 * b.c1 + a.c5 * b.c0 - a.c6 * b.c3 + a.c7 * b.c2,
    a.c0 * b.c6 + a.c1 * b.c7 + a.c2 * b.c4 - a.c3 * b.c5 -
    a.c4 * b.c2 + a.c5 * b.c3 + a.c6 * b.c0 - a.c7 * b.c1,
    a.c0 * b.c7 - a.c1 * b.c6 + a.c2 * b.c5 + a.c3 * b.c4 -
    a.c4 * b.c3 - a.c5 * b.c2 + a.c6 * b.c1 + a.c7 * b.c0 ⟩

/-- Degen-Graves-Cayley eight-square composition identity: `N(a * b) = N(a) * N(b)`. -/
-- [helper]
theorem normSq_mul (a b : OctZ) : normSq (mul a b) = normSq a * normSq b := by
  cases a; cases b
  unfold normSq dot mul
  ring

/-- Left alternativity of octonions: `(a * a) * b = a * (a * b)`. -/
-- [helper]
theorem left_alternative (a b : OctZ) : mul (mul a a) b = mul a (mul a b) := by
  cases a; cases b
  unfold mul
  congr 1 <;> ring

/-- Right alternativity of octonions: `(b * a) * a = b * (a * a)`. -/
-- [helper]
theorem right_alternative (a b : OctZ) : mul (mul b a) a = mul b (mul a a) := by
  cases a; cases b
  unfold mul
  congr 1 <;> ring

end OctZ

/-- 27-dimensional integer Hermitian `3 x 3` octonionic Albert algebra `J_3(O_Z)`:
    `[[d0, c, conj(b)], [conj(c), d1, a], [b, conj(a), d2]]`. -/
structure J3OctZ where
  d0 : ℤ
  d1 : ℤ
  d2 : ℤ
  a : OctZ
  b : OctZ
  c : OctZ
  deriving DecidableEq, Repr

namespace J3OctZ

def zero : J3OctZ := ⟨0, 0, 0, OctZ.zero, OctZ.zero, OctZ.zero⟩

def add (x y : J3OctZ) : J3OctZ :=
  ⟨x.d0 + y.d0, x.d1 + y.d1, x.d2 + y.d2,
   OctZ.add x.a y.a, OctZ.add x.b y.b, OctZ.add x.c y.c⟩

def sub (x y : J3OctZ) : J3OctZ :=
  ⟨x.d0 - y.d0, x.d1 - y.d1, x.d2 - y.d2,
   OctZ.sub x.a y.a, OctZ.sub x.b y.b, OctZ.sub x.c y.c⟩

instance : Zero J3OctZ := ⟨J3OctZ.zero⟩
instance : Add J3OctZ := ⟨J3OctZ.add⟩
instance : Sub J3OctZ := ⟨J3OctZ.sub⟩

/-- Exact 2-scaled Jordan anticommutator `A * B + B * A` on Hermitian `3 x 3` octonion matrices. -/
def jmul (x y : J3OctZ) : J3OctZ :=
  ⟨ 2 * (x.d0 * y.d0 + OctZ.dot x.c y.c + OctZ.dot x.b y.b),
    2 * (x.d1 * y.d1 + OctZ.dot x.c y.c + OctZ.dot x.a y.a),
    2 * (x.d2 * y.d2 + OctZ.dot x.b y.b + OctZ.dot x.a y.a),
    OctZ.add
      (OctZ.add (OctZ.scale (x.d1 + x.d2) y.a) (OctZ.scale (y.d1 + y.d2) x.a))
      (OctZ.conj (OctZ.add (OctZ.mul y.b x.c) (OctZ.mul x.b y.c))),
    OctZ.add
      (OctZ.add (OctZ.scale (x.d2 + x.d0) y.b) (OctZ.scale (y.d2 + y.d0) x.b))
      (OctZ.conj (OctZ.add (OctZ.mul y.c x.a) (OctZ.mul x.c y.a))),
    OctZ.add
      (OctZ.add (OctZ.scale (x.d0 + x.d1) y.c) (OctZ.scale (y.d0 + y.d1) x.c))
      (OctZ.conj (OctZ.add (OctZ.mul y.a x.b) (OctZ.mul x.a y.b))) ⟩

/-- Squared Frobenius norm of a Hermitian `3 x 3` octonion matrix. -/
def frobNormSq (x : J3OctZ) : ℤ :=
  x.d0 * x.d0 + x.d1 * x.d1 + x.d2 * x.d2 +
    2 * (OctZ.normSq x.a + OctZ.normSq x.b + OctZ.normSq x.c)

/-- Explicit sparse integer-entry Albert algebra witnesses `(witnessX, witnessY, witnessZ)`. -/
def witnessX : J3OctZ := ⟨1, 0, -1, OctZ.e1, OctZ.e2, OctZ.e4⟩
def witnessY : J3OctZ := ⟨0, 1, 0, OctZ.one, OctZ.e3, OctZ.e5⟩
def witnessZ : J3OctZ := ⟨0, 0, 1, OctZ.e6, OctZ.one, OctZ.e1⟩

/-- Exact Jordan commutativity `jmul x y = jmul y x` on all of `J_3(O_Z)`. -/
-- [helper]
theorem jmul_comm (x y : J3OctZ) : jmul x y = jmul y x := by
  rcases x with ⟨xd0, xd1, xd2, ⟨xa0, xa1, xa2, xa3, xa4, xa5, xa6, xa7⟩,
                 ⟨xb0, xb1, xb2, xb3, xb4, xb5, xb6, xb7⟩,
                 ⟨xc0, xc1, xc2, xc3, xc4, xc5, xc6, xc7⟩⟩
  rcases y with ⟨yd0, yd1, yd2, ⟨ya0, ya1, ya2, ya3, ya4, ya5, ya6, ya7⟩,
                 ⟨yb0, yb1, yb2, yb3, yb4, yb5, yb6, yb7⟩,
                 ⟨yc0, yc1, yc2, yc3, yc4, yc5, yc6, yc7⟩⟩
  unfold jmul OctZ.dot OctZ.add OctZ.scale OctZ.conj OctZ.mul
  congr 1
  · ring
  · ring
  · ring
  · congr 1 <;> ring
  · congr 1 <;> ring
  · congr 1 <;> ring

end J3OctZ

/-- Explicit ground value of `glennieG8Scaled` on `(witnessX, witnessY, witnessZ)` in `J_3(O_Z)`. -/
private def witnessG8Val : J3OctZ :=
  ⟨-1280, 1024, 256,
   ⟨384, 128, 128, -128, -512, 0, -640, 128⟩,
   ⟨512, 0, 256, 512, 0, -512, 256, 512⟩,
   ⟨256, 0, 128, -128, 384, 128, 384, -128⟩⟩

private def step_xz : J3OctZ := ⟨0, 0, -2, ⟨0, 1, 0, 1, -1, 0, -1, 0⟩, ⟨-1, 0, 0, 0, 0, 0, 0, 0⟩, ⟨0, 0, 0, 0, -1, 0, 0, 0⟩⟩
private def step_xyx : J3OctZ := ⟨4, 0, 4, ⟨-4, 0, 0, 0, 0, 0, 0, 4⟩, ⟨0, 0, 0, -8, 0, 4, 0, 0⟩, ⟨0, 0, 4, 0, 0, 4, 0, 0⟩⟩
private def step_z_xyx_z : J3OctZ := ⟨16, 32, 32, ⟨16, -16, 16, 16, -16, 48, 16, -16⟩, ⟨16, 32, 0, 48, -16, -16, 0, 0⟩, ⟨16, 0, -48, 0, 16, -16, -16, -16⟩⟩
private def step_t1_xyz : J3OctZ := ⟨-192, -192, -576, ⟨-128, 576, -128, 0, -320, 0, -64, 192⟩, ⟨-32, -32, 64, -128, 320, -128, -160, 32⟩, ⟨-64, 64, 96, -160, 32, 96, -64, -64⟩⟩
private def step_y_xz_y : J3OctZ := ⟨-16, -8, 0, ⟨0, -8, 0, 0, 4, 0, 4, 4⟩, ⟨0, 0, -8, 0, 0, 4, 0, 4⟩, ⟨-4, 4, 4, 12, 8, -4, 0, -4⟩⟩
private def step_x_yxzy_x : J3OctZ := ⟨-128, -32, -64, ⟨-16, -48, -16, -16, -16, -16, 48, -32⟩, ⟨0, 32, -96, 16, 48, -64, 0, -32⟩, ⟨16, 16, -32, -16, -80, 16, -16, 16⟩⟩
private def step_t2_xyz : J3OctZ := ⟨0, -1024, -384, ⟨0, 768, -256, -256, -128, 64, -128, 320⟩, ⟨192, -256, 320, -64, -256, -64, 256, 448⟩, ⟨-320, 256, 128, 384, 128, -192, 256, -128⟩⟩
private def step_h8_xyz : J3OctZ := ⟨-384, 640, -768, ⟨-256, 384, 0, 256, -512, -64, 0, 64⟩, ⟨-256, 192, -192, -192, 896, -192, -576, -384⟩, ⟨192, -128, 64, -704, -64, 384, -384, 0⟩⟩
private def step_zyz : J3OctZ := ⟨4, 0, 4, ⟨-4, 0, -8, 0, 0, -4, 0, 0⟩, ⟨0, -4, 0, -4, -4, 0, -4, 4⟩, ⟨0, 0, 4, 0, 0, -4, 0, 4⟩⟩
private def step_x_zyz_x : J3OctZ := ⟨32, 32, 32, ⟨0, -16, 48, -16, -16, -16, -16, -48⟩, ⟨0, -32, 0, 48, 48, 0, 64, -32⟩, ⟨16, 16, -48, -16, 16, 0, -16, -48⟩⟩
private def step_t1_zyx : J3OctZ := ⟨64, -256, -960, ⟨-256, 384, 64, 256, 224, 0, 160, 128⟩, ⟨-544, -64, 192, -448, 224, -192, -320, -160⟩, ⟨-64, -288, 128, -64, -32, 64, -320, -64⟩⟩
private def step_z_yzxy_z : J3OctZ := ⟨32, -32, -64, ⟨-16, 80, 16, -48, -16, 16, 48, -32⟩, ⟨64, 32, 0, 16, 16, 0, -32, 0⟩, ⟨32, 32, -16, 0, -16, 16, -48, 16⟩⟩
private def step_t2_zyx : J3OctZ := ⟨-768, -128, -896, ⟨128, 512, 256, 128, 448, 64, -320, 320⟩, ⟨-320, -320, 832, -192, -448, -704, 192, 576⟩, ⟨-64, -448, 320, 448, 384, -128, 128, -256⟩⟩
private def step_h8_zyx : J3OctZ := ⟨896, -384, -1024, ⟨-640, 256, -128, 384, 0, -64, 640, -64⟩, ⟨-768, 192, -448, -704, 896, 320, -832, -896⟩, ⟨-64, -128, -64, -576, -448, 256, -768, 128⟩⟩

-- [helper]
private theorem witnessG8_eq :
    glennieG8Scaled J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessY J3OctZ.witnessZ = witnessG8Val := by
  have h_xz : J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessZ = step_xz := by decide
  have h_zx : J3OctZ.jmul J3OctZ.witnessZ J3OctZ.witnessX = step_xz := by decide
  have h_xyx : jtriple J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessY J3OctZ.witnessX = step_xyx := by decide
  have h_z_xyx_z : jtriple J3OctZ.jmul J3OctZ.witnessZ step_xyx J3OctZ.witnessZ = step_z_xyx_z := by decide
  have h_t1_xyz : jtriple J3OctZ.jmul step_z_xyx_z J3OctZ.witnessY step_xz = step_t1_xyz := by decide
  have h_y_xz_y : jtriple J3OctZ.jmul J3OctZ.witnessY step_xz J3OctZ.witnessY = step_y_xz_y := by decide
  have h_x_yxzy_x : jtriple J3OctZ.jmul J3OctZ.witnessX step_y_xz_y J3OctZ.witnessX = step_x_yxzy_x := by decide
  have h_t2_xyz : jtriple J3OctZ.jmul J3OctZ.witnessZ step_x_yxzy_x J3OctZ.witnessZ = step_t2_xyz := by decide
  have h_h8_xyz : glennieH8Scaled J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessY J3OctZ.witnessZ = step_h8_xyz := by
    unfold glennieH8Scaled
    dsimp only
    rw [h_xyx, h_z_xyx_z, h_zx, h_t1_xyz, h_xz, h_y_xz_y, h_x_yxzy_x, h_t2_xyz]
    decide
  have h_zyz : jtriple J3OctZ.jmul J3OctZ.witnessZ J3OctZ.witnessY J3OctZ.witnessZ = step_zyz := by decide
  have h_x_zyz_x : jtriple J3OctZ.jmul J3OctZ.witnessX step_zyz J3OctZ.witnessX = step_x_zyz_x := by decide
  have h_t1_zyx : jtriple J3OctZ.jmul step_x_zyz_x J3OctZ.witnessY step_xz = step_t1_zyx := by decide
  have h_z_yzxy_z : jtriple J3OctZ.jmul J3OctZ.witnessZ step_y_xz_y J3OctZ.witnessZ = step_z_yzxy_z := by decide
  have h_t2_zyx : jtriple J3OctZ.jmul J3OctZ.witnessX step_z_yzxy_z J3OctZ.witnessX = step_t2_zyx := by decide
  have h_h8_zyx : glennieH8Scaled J3OctZ.jmul J3OctZ.witnessZ J3OctZ.witnessY J3OctZ.witnessX = step_h8_zyx := by
    unfold glennieH8Scaled
    dsimp only
    rw [h_zyz, h_x_zyz_x, h_xz, h_t1_zyx, h_zx, h_y_xz_y, h_z_yzxy_z, h_t2_zyx]
    decide
  unfold glennieG8Scaled
  rw [h_h8_xyz, h_h8_zyx]
  decide

/-- Any additive Jordan homomorphism `phi : J3OctZ -> R` into an associative ring `R` preserves `jtriple`. -/
-- [helper]
private theorem map_jtriple {R : Type} [Ring R] (φ : J3OctZ → R)
    (hadd : ∀ u v, φ (u + v) = φ u + φ v)
    (hsub : ∀ u v, φ (u - v) = φ u - φ v)
    (hmul : ∀ u v, φ (J3OctZ.jmul u v) = assocJMul (φ u) (φ v))
    (a b c : J3OctZ) :
    φ (jtriple J3OctZ.jmul a b c) = jtriple assocJMul (φ a) (φ b) (φ c) := by
  unfold jtriple
  rw [hsub, hadd, hmul, hmul, hmul, hmul, hmul, hmul]

/-- Any additive Jordan homomorphism `phi : J3OctZ -> R` into an associative ring maps `G_8` to `0`. -/
-- [helper]
private theorem map_glennieG8Scaled {R : Type} [Ring R] (φ : J3OctZ → R)
    (hadd : ∀ u v, φ (u + v) = φ u + φ v)
    (hsub : ∀ u v, φ (u - v) = φ u - φ v)
    (hmul : ∀ u v, φ (J3OctZ.jmul u v) = assocJMul (φ u) (φ v))
    (x y z : J3OctZ) :
    φ (glennieG8Scaled J3OctZ.jmul x y z) = glennieG8Scaled assocJMul (φ x) (φ y) (φ z) := by
  have hH : ∀ u v w : J3OctZ,
      φ (glennieH8Scaled J3OctZ.jmul u v w) = glennieH8Scaled assocJMul (φ u) (φ v) (φ w) := by
    intro u v w
    unfold glennieH8Scaled
    dsimp only
    rw [hsub, hadd,
        map_jtriple φ hadd hsub hmul, map_jtriple φ hadd hsub hmul,
        map_jtriple φ hadd hsub hmul, hmul,
        map_jtriple φ hadd hsub hmul, map_jtriple φ hadd hsub hmul,
        map_jtriple φ hadd hsub hmul, hmul]
  unfold glennieG8Scaled
  rw [hsub, hH x y z, hH z y x]

/-- Theorem 1 (Exact Associative Glennie Degree-8 Zero vs Non-Associative Albert Algebra `J_3(O)`
    Countermodel and Albert Non-Embeddability):
    1. In EVERY associative ring `R` (standard QM, `Z[zeta_9][1/6]`, arbitrary multi-particle
       operator algebras `Mat_n(R)`), `glennieG8Scaled assocJMul x y z = 0` identically.
    2. `OctZ` satisfies exact 8-square composition `N(a b) = N(a) N(b)`, left/right alternativity,
       and strict non-associativity `(e1 * e2) * e4 = -(e1 * (e2 * e4)) != e1 * (e2 * e4)`.
    3. On the 27-dimensional Albert algebra `J_3(O_Z)`, `jmul` is commutative, satisfies the Jordan
       identity on `(witnessX, witnessY)`, and evaluates `glennieG8Scaled` to a strictly nonzero
       Hermitian matrix with `d0 = -1280`, `d1 = 1024`, `d2 = 256`, and `||128 G_8||_F^2 = 128^2 * 472`.
    4. Therefore NO injective Jordan homomorphism `phi : J_3(O_Z) -> R` exists into ANY associative
       ring `R` (Albert's Exceptionality Theorem via Glennie's `G_8`). -/
theorem thm_mtge_glennie_degree8_zero_for_all_associative_rings :
    -- 1. Universal associative vanishing
    (∀ {R : Type} [Ring R] (x y z : R), glennieG8Scaled assocJMul x y z = 0) ∧
    -- 2. Exact octonion composition, alternativity, and non-associativity
    ((∀ a b : OctZ, OctZ.normSq (OctZ.mul a b) = OctZ.normSq a * OctZ.normSq b) ∧
     (∀ a b : OctZ, OctZ.mul (OctZ.mul a a) b = OctZ.mul a (OctZ.mul a b)) ∧
     (∀ a b : OctZ, OctZ.mul (OctZ.mul b a) a = OctZ.mul b (OctZ.mul a a)) ∧
     OctZ.mul (OctZ.mul OctZ.e1 OctZ.e2) OctZ.e4 =
       OctZ.neg (OctZ.mul OctZ.e1 (OctZ.mul OctZ.e2 OctZ.e4)) ∧
     OctZ.mul (OctZ.mul OctZ.e1 OctZ.e2) OctZ.e4 ≠
       OctZ.mul OctZ.e1 (OctZ.mul OctZ.e2 OctZ.e4)) ∧
    -- 3. Constructive J_3(O_Z) countermodel: Jordan identity holds on witness, G_8 != 0 with ||G_8||_F^2 = 472
    ((∀ x y : J3OctZ, J3OctZ.jmul x y = J3OctZ.jmul y x) ∧
     J3OctZ.jmul (J3OctZ.jmul (J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessX) J3OctZ.witnessY) J3OctZ.witnessX =
       J3OctZ.jmul (J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessX) (J3OctZ.jmul J3OctZ.witnessY J3OctZ.witnessX) ∧
     let g := glennieG8Scaled J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessY J3OctZ.witnessZ
     g ≠ 0 ∧ g.d0 = -1280 ∧ g.d1 = 1024 ∧ g.d2 = 256 ∧
     J3OctZ.frobNormSq g = 128 * 128 * 472) ∧
    -- 4. Albert non-embeddability into ANY associative ring R
    (∀ {R : Type} [Ring R] (φ : J3OctZ → R),
      φ 0 = 0 →
      (∀ u v, φ (u + v) = φ u + φ v) →
      (∀ u v, φ (u - v) = φ u - φ v) →
      (∀ u v, φ (J3OctZ.jmul u v) = assocJMul (φ u) (φ v)) →
      ¬ Function.Injective φ) := by
  refine ⟨fun x y z => glennieG8Scaled_assoc_zero x y z,
          ⟨OctZ.normSq_mul, OctZ.left_alternative, OctZ.right_alternative, by decide, by decide⟩,
          ⟨J3OctZ.jmul_comm, ?_, ?_⟩, ?_⟩
  · -- Jordan identity on (witnessX, witnessY) broken into single-jmul kernel steps
    have hx2 : J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessX =
        ⟨6, 4, 6, ⟨0, -2, 0, 0, 0, 0, -2, 0⟩, ⟨0, 0, 0, 0, 0, 2, 0, 0⟩, ⟨0, 0, 0, -2, 2, 0, 0, 0⟩⟩ := by decide
    have hyx : J3OctZ.jmul J3OctZ.witnessY J3OctZ.witnessX =
        ⟨0, 0, 0, ⟨-1, 1, 0, 0, 0, 0, 0, -2⟩, ⟨0, 0, 0, 0, -2, 0, 0, 0⟩, ⟨0, 0, 0, 0, 1, 1, 0, 0⟩⟩ := by decide
    have hx2y : J3OctZ.jmul ⟨6, 4, 6, ⟨0, -2, 0, 0, 0, 0, -2, 0⟩, ⟨0, 0, 0, 0, 0, 2, 0, 0⟩, ⟨0, 0, 0, -2, 2, 0, 0, 0⟩⟩ J3OctZ.witnessY =
        ⟨0, 8, 0, ⟨10, -2, 0, 0, 0, 0, -2, -2⟩, ⟨0, 0, 0, 12, 0, 0, 0, 0⟩, ⟨0, 0, -2, -2, 2, 6, 0, 0⟩⟩ := by decide
    rw [hx2, hyx, hx2y]
    decide
  · dsimp only
    rw [witnessG8_eq]
    exact ⟨by decide, by decide, by decide, by decide, by decide⟩
  · intro R _ φ h0 hadd hsub hmul hinj
    have hzero : φ (glennieG8Scaled J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessY J3OctZ.witnessZ) = φ 0 := by
      rw [map_glennieG8Scaled φ hadd hsub hmul, glennieG8Scaled_assoc_zero, h0]
    have heq : glennieG8Scaled J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessY J3OctZ.witnessZ = 0 :=
      hinj hzero
    rw [witnessG8_eq] at heq
    exact (by decide : witnessG8Val ≠ 0) heq

/-! ## Section 2: Four-Way Reversible Unitary Single-Outcome Impossibility Theorem -/

/-- Bipartite qubit-environment state vector `(psi0, psi1) : (Fin m -> ℂ) × (Fin m -> ℂ)`
    representing `|0> ⊗ psi0 + |1> ⊗ psi1`. -/
abbrev BipartiteState (m : ℕ) := (Fin m → ℂ) × (Fin m → ℂ)

/-- Complex inner product `<u, v> = sum_k conj(u k) * v k` on `Fin m -> ℂ`. -/
noncomputable def cInner {m : ℕ} (u v : Fin m → ℂ) : ℂ :=
  ∑ k : Fin m, starRingEnd ℂ (u k) * v k

/-- Real squared norm `||u||^2 = sum_k ||u k||^2` on `Fin m -> ℂ`. -/
noncomputable def cNormSq {m : ℕ} (u : Fin m → ℂ) : ℝ :=
  ∑ k : Fin m, Complex.normSq (u k)

/-- Product state `(alpha |0> + beta |1>) ⊗ e` in `BipartiteState m`. -/
def prodState {m : ℕ} (α β : ℂ) (e : Fin m → ℂ) : BipartiteState m :=
  (fun k => α * e k, fun k => β * e k)

/-- Linear combination of two bipartite states. -/
def bipAdd {m : ℕ} (ψ φ : BipartiteState m) : BipartiteState m :=
  (fun k => ψ.1 k + φ.1 k, fun k => ψ.2 k + φ.2 k)

/-- Scalar multiplication of a bipartite state. -/
def bipSmul {m : ℕ} (c : ℂ) (ψ : BipartiteState m) : BipartiteState m :=
  (fun k => c * ψ.1 k, fun k => c * ψ.2 k)

/-- Reduced `2 x 2` system density matrix entries `(rho00, rho11, rho01)` obtained by tracing out `Fin m`. -/
noncomputable def reducedRho00 {m : ℕ} (ψ : BipartiteState m) : ℝ := cNormSq ψ.1
noncomputable def reducedRho11 {m : ℕ} (ψ : BipartiteState m) : ℝ := cNormSq ψ.2
noncomputable def reducedRho01 {m : ℕ} (ψ : BipartiteState m) : ℂ := cInner ψ.2 ψ.1

/-- Purity `Tr(rho_S^2) = rho00^2 + rho11^2 + 2 |rho01|^2` of the reduced `2 x 2` system state. -/
noncomputable def reducedPurity {m : ℕ} (ψ : BipartiteState m) : ℝ :=
  (reducedRho00 ψ) ^ 2 + (reducedRho11 ψ) ^ 2 + 2 * Complex.normSq (reducedRho01 ψ)

/-- Scaling a complex vector multiplies `cNormSq` by `Complex.normSq c`. -/
-- [helper]
private theorem cNormSq_smul {m : ℕ} (c : ℂ) (u : Fin m → ℂ) :
    cNormSq (fun k => c * u k) = Complex.normSq c * cNormSq u := by
  unfold cNormSq
  simp_rw [map_mul]
  rw [← Finset.mul_sum]

/-- Bilinearity of `cInner` under scalar multiplication on both arguments. -/
-- [helper]
private theorem cInner_smul {m : ℕ} (a b : ℂ) (u v : Fin m → ℂ) :
    cInner (fun k => a * u k) (fun k => b * v k) =
      starRingEnd ℂ a * b * cInner u v := by
  unfold cInner
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl (fun k _ => ?_)
  rw [map_mul]
  ring

/-- Four-way measurement trade-off axioms for an abstract calibrated measurement architecture. -/
structure MeasurementArchitecture (m : ℕ) where
  evolve : BipartiteState m → BipartiteState m
  e0 : Fin m → ℂ
  e0' : Fin m → ℂ
  e1' : Fin m → ℂ
  linear_unitary :
    ∀ (α β : ℂ) (ψ φ : BipartiteState m),
      evolve (bipAdd (bipSmul α ψ) (bipSmul β φ)) =
        bipAdd (bipSmul α (evolve ψ)) (bipSmul β (evolve φ))
  calibrated_0 : evolve (prodState 1 0 e0) = prodState 1 0 e0'
  calibrated_1 : evolve (prodState 0 1 e0) = prodState 0 1 e1'
  pointer_norm_0 : cNormSq e0' = 1
  pointer_norm_1 : cNormSq e1' = 1
  pointer_orth : cInner e1' e0' = 0

/-- Theorem 2 (Four-Way Reversible Unitary Single-Outcome Impossibility Theorem):
    1. Under ANY linear calibrated evolution `M : MeasurementArchitecture m` with orthonormal
       pointer records `e0', e1'`, evolving ANY strict superposition `(alpha |0> + beta |1>) ⊗ e0`
       (`alpha != 0, beta != 0, |alpha|^2 + |beta|^2 = 1`) produces a strictly entangled post-state
       whose reduced density matrix is diagonal `diag(|alpha|^2, |beta|^2)` with strictly positive
       purity deficit `1 - Tr(rho_S^2) = 2 |alpha|^2 |beta|^2 > 0`.
    2. That post-measurement state is strictly unequal to ANY separable product state
       `(a |0> + b |1>) ⊗ R` (in particular, strictly unequal to any single-outcome eigenstate
       `|0> ⊗ R` or `|1> ⊗ R`).
    3. Bijective no-contraction: on any state space `Omega`, a reversible bijection `f : Omega ≃ Omega`
       maps distinct trajectories to distinct outputs, and on any finite state space no injection
       exists into a strictly smaller set of outcomes. -/
theorem thm_mtge_reversible_unitary_single_outcome_impossibility :
    -- 1. Linear calibrated unitary evolution forces exact entanglement purity deficit 2 |a|^2 |b|^2 > 0
    (∀ {m : ℕ} (M : MeasurementArchitecture m) (α β : ℂ),
      α ≠ 0 → β ≠ 0 → Complex.normSq α + Complex.normSq β = 1 →
      let ψ := M.evolve (prodState α β M.e0)
      reducedRho00 ψ = Complex.normSq α ∧
      reducedRho11 ψ = Complex.normSq β ∧
      reducedRho01 ψ = 0 ∧
      1 - reducedPurity ψ = 2 * Complex.normSq α * Complex.normSq β ∧
      0 < 1 - reducedPurity ψ) ∧
    -- 2. Strict impossibility of ANY separable or single-outcome post-measurement state
    (∀ {m : ℕ} (M : MeasurementArchitecture m) (α β : ℂ),
      α ≠ 0 → β ≠ 0 →
      ∀ (a b : ℂ) (R : Fin m → ℂ),
        M.evolve (prodState α β M.e0) ≠ prodState a b R) ∧
    -- 3. Deterministic bijective no-contraction & finite pigeonhole impossibility
    ((∀ {Ω : Type} (f : Ω ≃ Ω) (x y : Ω), x ≠ y → f x ≠ f y) ∧
     (∀ {Ω Δ : Type} [Fintype Ω] [Fintype Δ] (g : Ω → Δ),
       Fintype.card Δ < Fintype.card Ω → ¬ Function.Injective g)) := by
  -- Helper: compute M.evolve (prodState α β M.e0) explicitly
  have hPost : ∀ {m : ℕ} (M : MeasurementArchitecture m) (α β : ℂ),
      M.evolve (prodState α β M.e0) = (fun k => α * M.e0' k, fun k => β * M.e1' k) := by
    intro m M α β
    have hsplit : prodState α β M.e0 =
        bipAdd (bipSmul α (prodState 1 0 M.e0)) (bipSmul β (prodState 0 1 M.e0)) := by
      unfold prodState bipAdd bipSmul
      ext k <;> simp
    rw [hsplit, M.linear_unitary, M.calibrated_0, M.calibrated_1]
    unfold prodState bipAdd bipSmul
    ext k <;> simp
  refine ⟨?_, ?_, ?_, ?_⟩
  · -- Part 1: exact reduced density matrix and purity deficit 2 |α|^2 |β|^2 > 0
    intro m M α β hα hβ hnorm
    dsimp only
    rw [hPost M α β]
    have h00 : reducedRho00 (fun k => α * M.e0' k, fun k => β * M.e1' k) = Complex.normSq α := by
      unfold reducedRho00
      rw [cNormSq_smul, M.pointer_norm_0, mul_one]
    have h11 : reducedRho11 (fun k => α * M.e0' k, fun k => β * M.e1' k) = Complex.normSq β := by
      unfold reducedRho11
      rw [cNormSq_smul, M.pointer_norm_1, mul_one]
    have h01 : reducedRho01 (fun k => α * M.e0' k, fun k => β * M.e1' k) = 0 := by
      unfold reducedRho01
      rw [cInner_smul, M.pointer_orth, mul_zero]
    have hdef : 1 - reducedPurity (fun k => α * M.e0' k, fun k => β * M.e1' k) =
        2 * Complex.normSq α * Complex.normSq β := by
      unfold reducedPurity
      rw [h00, h11, h01, map_zero]
      nlinarith [hnorm]
    have hpos : 0 < 2 * Complex.normSq α * Complex.normSq β := by
      have ha : 0 < Complex.normSq α := Complex.normSq_pos.mpr hα
      have hb : 0 < Complex.normSq β := Complex.normSq_pos.mpr hβ
      positivity
    exact ⟨h00, h11, h01, hdef, hdef.symm ▸ hpos⟩
  · -- Part 2: strict non-separability (cannot equal ANY (a|0> + b|1>) ⊗ R, including single-outcome eigenstates)
    intro m M α β hα hβ a b R heq
    rw [hPost M α β] at heq
    unfold prodState at heq
    have h1 : (fun k => α * M.e0' k) = (fun k => a * R k) := congrArg Prod.fst heq
    have h2 : (fun k => β * M.e1' k) = (fun k => b * R k) := congrArg Prod.snd heq
    -- Take inner product of h2 with h1: LHS = 0 by pointer_orth, RHS = conj(b)*a * ||R||^2
    have hinner : cInner (fun k => β * M.e1' k) (fun k => α * M.e0' k) =
        cInner (fun k => b * R k) (fun k => a * R k) := by
      rw [h1, h2]
    rw [cInner_smul, M.pointer_orth, mul_zero, cInner_smul] at hinner
    -- Also cNormSq of h1 gives |a|^2 ||R||^2 = |α|^2 > 0, and h2 gives |b|^2 ||R||^2 = |β|^2 > 0
    have hnorm1 : Complex.normSq α = Complex.normSq a * cNormSq R := by
      have hn : cNormSq (fun k => α * M.e0' k) = cNormSq (fun k => a * R k) := congrArg cNormSq h1
      rw [cNormSq_smul, M.pointer_norm_0, mul_one, cNormSq_smul] at hn
      exact hn
    have hnorm2 : Complex.normSq β = Complex.normSq b * cNormSq R := by
      have hn : cNormSq (fun k => β * M.e1' k) = cNormSq (fun k => b * R k) := congrArg cNormSq h2
      rw [cNormSq_smul, M.pointer_norm_1, mul_one, cNormSq_smul] at hn
      exact hn
    have hα_pos : 0 < Complex.normSq α := Complex.normSq_pos.mpr hα
    have hβ_pos : 0 < Complex.normSq β := Complex.normSq_pos.mpr hβ
    have ha_ne : a ≠ 0 := by
      intro ha0; subst ha0; simp at hnorm1; exact hα hnorm1
    have hb_ne : b ≠ 0 := by
      intro hb0; subst hb0; simp at hnorm2; exact hβ hnorm2
    have hR_pos : 0 < cNormSq R := by
      have ha_pos : 0 < Complex.normSq a := Complex.normSq_pos.mpr ha_ne
      nlinarith
    -- Show cInner R R = (cNormSq R : ℂ) ≠ 0
    have hRR : cInner R R = (cNormSq R : ℂ) := by
      unfold cInner cNormSq
      rw [Complex.ofReal_sum]
      refine Finset.sum_congr rfl (fun k _ => ?_)
      rw [mul_comm, Complex.mul_conj]
    rw [hRR] at hinner
    have hR_ne : (cNormSq R : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr (ne_of_gt hR_pos)
    have hbstar_ne : starRingEnd ℂ b ≠ 0 := (map_ne_zero (starRingEnd ℂ)).mpr hb_ne
    have hprod_ne : starRingEnd ℂ b * a * (cNormSq R : ℂ) ≠ 0 :=
      mul_ne_zero (mul_ne_zero hbstar_ne ha_ne) hR_ne
    exact hprod_ne hinner.symm
  · -- Part 3a: reversible bijection preserves distinctness
    intro Ω f x y hne hfeq
    exact hne (f.injective hfeq)
  · -- Part 3b: finite pigeonhole no-contraction
    intro Ω Δ _ _ g hcard hinj
    have hle := Fintype.card_le_of_injective g hinj
    omega

/-! ## Section 3: Exact `Z[zeta_9][1/6]` Envariance & Born `q = 2` Uniqueness -/

/-- Candidate power-law outcome probability `p_q(r1, r2) = r1^q / (r1^q + r2^q)` for `r1, r2 > 0`,
    written via `r^q = exp(q * log r)`. -/
noncomputable def powerLawProb (q r1 r2 : ℝ) : ℝ :=
  Real.exp (q * Real.log r1) / (Real.exp (q * Real.log r1) + Real.exp (q * Real.log r2))

/-- Exact primitive cube root of unity `omega = zeta_9^3 = -1/2 + i sqrt(3)/2` inside `Z[zeta_9][1/6]`. -/
noncomputable def omegaZ9 : ℂ :=
  ⟨-(1 / 2 : ℝ), Real.sqrt 3 / 2⟩

/-- Exact `Z[zeta_9][1/6]` half-coin amplitudes `a = (2 + omega)/2` and `b = -omega/2`. -/
noncomputable def halfCoinA : ℂ := (2 + omegaZ9) / 2
noncomputable def halfCoinB : ℂ := -omegaZ9 / 2

/-- Theorem 3 (Exact `Z[zeta_9][1/6]` Cyclotomic Envariance and Born `q = 2` Uniqueness):
    1. `S_M`-envariance on equal-modulus Schmidt branches forces uniform probability `p j = 1 / M`.
    2. Exact rational fine-graining (`M = m1 + m2` equal-modulus sub-branches) uniquely forces the
       Born `q = 2` probability `P(1) = m1 / M = |c1|^2`, `P(2) = m2 / M = |c2|^2`.
    3. Strict exclusion of every `q != 2`: on the explicit unequal rational split `m1 = 1, m2 = 3`
       (`|c1| = 1/2, |c2| = sqrt(3)/2`), `powerLawProb q (1/2) (sqrt(3)/2) = 1/4 ↔ q = 2`.
    4. Exact `Z[zeta_9][1/6]` half-coin amplitudes `a = (2 + omega)/2`, `b = -omega/2` obey
       `omega^2 + omega + 1 = 0`, `|a|^2 = 3/4`, `|b|^2 = 1/4`, `|a|^2 + |b|^2 = 1`, realizing the
       exact `1 : 3` fine-graining witness directly inside the Vibe cyclotomic ring. -/
theorem thm_mtge_cyclotomic_envariance_born_uniqueness :
    -- 1. S_M-envariance forces uniform distribution 1 / M
    (∀ {M : ℕ} (_ : 0 < M) (p : Fin M → ℝ),
      (∑ j : Fin M, p j) = 1 →
      (∀ (σ : Equiv.Perm (Fin M)) (j : Fin M), p (σ j) = p j) →
      ∀ j : Fin M, p j = 1 / (M : ℝ)) ∧
    -- 2. Rational fine-graining Born q = 2 additivity law
    (∀ (m1 m2 : ℕ) (c1 c2 : ℝ),
      0 < m1 + m2 →
      c1 ^ 2 = (m1 : ℝ) / ((m1 + m2 : ℕ) : ℝ) →
      c2 ^ 2 = (m2 : ℝ) / ((m1 + m2 : ℕ) : ℝ) →
      (∑ _i : Fin m1, (1 : ℝ) / ((m1 + m2 : ℕ) : ℝ)) = c1 ^ 2 ∧
      (∑ _j : Fin m2, (1 : ℝ) / ((m1 + m2 : ℕ) : ℝ)) = c2 ^ 2 ∧
      c1 ^ 2 + c2 ^ 2 = 1) ∧
    -- 3. Strict exclusion of every q != 2 on the m1 = 1, m2 = 3 witness
    (∀ q : ℝ, powerLawProb q (1 / 2) (Real.sqrt 3 / 2) = 1 / 4 ↔ q = 2) ∧
    -- 4. Exact Z[zeta_9][1/6] half-coin witness (|a|^2 = 3/4, |b|^2 = 1/4)
    (omegaZ9 ^ 2 + omegaZ9 + 1 = 0 ∧
     Complex.normSq halfCoinA = 3 / 4 ∧
     Complex.normSq halfCoinB = 1 / 4 ∧
     Complex.normSq halfCoinA + Complex.normSq halfCoinB = 1) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · -- Part 1: S_M permutation invariance forces uniform p j = 1 / M
    intro M hM p hsum hinv j
    have hall : ∀ k : Fin M, p k = p j := by
      intro k
      have hswap := hinv (Equiv.swap j k) j
      simpa [Equiv.swap_apply_left] using hswap
    have hconst : (∑ _k : Fin M, p j) = 1 := by
      calc
        (∑ _k : Fin M, p j) = ∑ k : Fin M, p k := Finset.sum_congr rfl (fun k _ => (hall k).symm)
        _ = 1 := hsum
    rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul] at hconst
    have hM_ne : (M : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hM)
    field_simp [hM_ne]
    linarith
  · -- Part 2: Rational fine-graining
    intro m1 m2 c1 c2 hM hc1 hc2
    have hM_ne : ((m1 + m2 : ℕ) : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hM)
    refine ⟨?_, ?_, ?_⟩
    · rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, hc1]
      ring
    · rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, hc2]
      ring
    · rw [hc1, hc2]
      push_cast at hM_ne ⊢
      field_simp [hM_ne]
  · -- Part 3: Strict exclusion of q ≠ 2 on (1/2, sqrt(3)/2)
    intro q
    unfold powerLawProb
    have hhalf_pos : (0 : ℝ) < 1 / 2 := by norm_num
    have h3_pos : (0 : ℝ) < 3 := by norm_num
    have hs3_pos : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr h3_pos
    have hlog_s3 : Real.log (Real.sqrt 3) = Real.log 3 / 2 := by
      have hsq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
      have h1 : Real.log 3 = 2 * Real.log (Real.sqrt 3) := by
        conv_lhs => rw [← hsq]
        rw [Real.log_pow]
        ring
      linarith
    have hlog_ratio : Real.log (Real.sqrt 3 / 2) = Real.log (1 / 2) + Real.log 3 / 2 := by
      have hrew : Real.sqrt 3 / 2 = (1 / 2 : ℝ) * Real.sqrt 3 := by ring
      rw [hrew, Real.log_mul (ne_of_gt hhalf_pos) (ne_of_gt hs3_pos), hlog_s3]
    have hexp_half_pos : 0 < Real.exp (q * Real.log (1 / 2)) := Real.exp_pos _
    have hexp_half_ne : Real.exp (q * Real.log (1 / 2)) ≠ 0 := ne_of_gt hexp_half_pos
    have hexp_split : Real.exp (q * Real.log (Real.sqrt 3 / 2)) =
        Real.exp (q * Real.log (1 / 2)) * Real.exp ((q / 2) * Real.log 3) := by
      rw [hlog_ratio, ← Real.exp_add]
      congr 1
      ring
    have hexp_3_pos : 0 < Real.exp ((q / 2) * Real.log 3) := Real.exp_pos _
    have hden_pos : 0 < 1 + Real.exp ((q / 2) * Real.log 3) := by linarith
    have hsimp : Real.exp (q * Real.log (1 / 2)) /
        (Real.exp (q * Real.log (1 / 2)) + Real.exp (q * Real.log (Real.sqrt 3 / 2))) =
        1 / (1 + Real.exp ((q / 2) * Real.log 3)) := by
      rw [hexp_split]
      have hfac : Real.exp (q * Real.log (1 / 2)) +
          Real.exp (q * Real.log (1 / 2)) * Real.exp ((q / 2) * Real.log 3) =
          Real.exp (q * Real.log (1 / 2)) * (1 + Real.exp ((q / 2) * Real.log 3)) := by ring
      rw [hfac, div_mul_eq_div_div, div_self hexp_half_ne]
    rw [hsimp]
    constructor
    · intro h
      have hden_ne : 1 + Real.exp ((q / 2) * Real.log 3) ≠ 0 := ne_of_gt hden_pos
      have hexp_eq : Real.exp ((q / 2) * Real.log 3) = Real.exp (1 * Real.log 3) := by
        rw [one_mul, Real.exp_log h3_pos]
        have hcross : (4 : ℝ) = 1 + Real.exp ((q / 2) * Real.log 3) := by
          have := (div_eq_div_iff hden_ne (by norm_num : (4 : ℝ) ≠ 0)).mp h
          linarith
        linarith
      have hlin : (q / 2) * Real.log 3 = 1 * Real.log 3 := Real.exp_injective hexp_eq
      have hlog3_ne : Real.log 3 ≠ 0 := ne_of_gt (Real.log_pos (by norm_num))
      have hq2 : q / 2 = 1 := mul_right_cancel₀ hlog3_ne hlin
      linarith
    · intro hq
      subst hq
      have h1 : (2 / 2 : ℝ) * Real.log 3 = Real.log 3 := by ring
      rw [h1, Real.exp_log h3_pos]
      norm_num
  · -- Part 4a: omega^2 + omega + 1 = 0
    unfold omegaZ9
    apply Complex.ext
    · simp only [sq, Complex.add_re, Complex.mul_re, Complex.one_re, Complex.zero_re]
      have hs : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
      nlinarith
    · simp only [sq, Complex.add_im, Complex.mul_im, Complex.one_im, Complex.zero_im]
      ring
  · -- Part 4b: |halfCoinA|^2 = 3/4
    unfold halfCoinA omegaZ9
    have hs : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
    simp only [Complex.normSq_apply]
    norm_num
    nlinarith
  · -- Part 4c: |halfCoinB|^2 = 1/4
    unfold halfCoinB omegaZ9
    have hs : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
    simp only [Complex.normSq_apply]
    norm_num
    nlinarith
  · -- Part 4d: |halfCoinA|^2 + |halfCoinB|^2 = 1
    unfold halfCoinA halfCoinB omegaZ9
    have hs : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
    simp only [Complex.normSq_apply]
    norm_num
    nlinarith

/-! ## Section 4: `{3,4,3,4}` Hyperbolic `>= 18^D` Cusp-Shell Decoherence & Decoherence-Is-Not-Collapse -/

/-- Exact spherical ball-shell capacity lower bound `ballShell D >= 18 ^ D` from `Vibe.CuspGrowth`. -/
-- [helper]
private theorem ballShell_ge_18_pow (D : ℕ) : 18 ^ D ≤ ballShell D := by
  induction D with
  | zero => decide
  | succ k ih =>
    cases k with
    | zero => decide
    | succ m =>
      have hrate := (thm_cusp_and_ball_growth_rate_bounds.2.1 (m + 1) (by omega)).1
      change 1827 * ballShell (m + 1) ≤ 100 * ballShell (m + 2) at hrate
      have hstep : 18 * ballShell (m + 1) ≤ ballShell (m + 2) := by omega
      have hmul : 18 * 18 ^ (m + 1) ≤ 18 * ballShell (m + 1) := Nat.mul_le_mul_left 18 ih
      have hpow : 18 ^ (m + 2) = 18 * 18 ^ (m + 1) := by rw [pow_succ, mul_comm]
      change 18 ^ (m + 2) ≤ ballShell (m + 2)
      omega

/-- Theorem 4 (Exact `{3,4,3,4}` Hyperbolic `>= 18^D` Cusp-Shell Decoherence Suppression and
    Decoherence-Is-Not-Collapse Obstruction):
    1. Both the parabolic cusp shell `cuspShell D` (`1, 18, 330, 6034, ...`) and the spherical
       ball shell `ballShell D` (`1, 24, 456, 8376, ...`) unconditionally satisfy `>= 18^D`.
    2. If two orthogonal system branches couple to outward `{3,4,3,4}` cusp-shell wake states with
       overlap bounded by `|overlap| <= 1 / sqrt(cuspShell D)`, then the reduced off-diagonal
       coherence satisfies `|rho_01(D)| <= |alpha| * |beta| * 18^{-D/2}` (`< 10^{-6}` by `D = 10`,
       since `1 / 18^5 = 1 / 1889568 < 1 / 10^6`).
    3. Decoherence is NOT single-outcome collapse: the fully decohered diagonal reduced density
       matrix `diag(p, 1 - p)` for any strict superposition `0 < p < 1` still has strictly positive
       purity deficit `1 - (p^2 + (1 - p)^2) = 2 p (1 - p) > 0`, hence is never a pure single-outcome
       state `diag(1, 0)` or `diag(0, 1)`. -/
theorem thm_mtge_hyperbolic_18D_decoherence_suppression :
    -- 1. Unconditional {3,4,3,4} cusp-shell and ball-shell capacity >= 18^D
    ((∀ D : ℕ, 18 ^ D ≤ cuspShell D) ∧
     (∀ D : ℕ, 18 ^ D ≤ ballShell D) ∧
     cuspShell 0 = 1 ∧ cuspShell 1 = 18 ∧ cuspShell 2 = 330 ∧ cuspShell 3 = 6034 ∧
     ballShell 0 = 1 ∧ ballShell 1 = 24 ∧ ballShell 2 = 456 ∧ ballShell 3 = 8376) ∧
    -- 2. Exponential off-diagonal coherence suppression <= |alpha| * |beta| * 18^{-D/2}
    (∀ (D : ℕ) (a b ov : ℝ),
      0 ≤ a → 0 ≤ b →
      ov ≤ 1 / Real.sqrt (cuspShell D : ℝ) →
      a * b * ov ≤ a * b * (1 / Real.sqrt ((18 : ℝ) ^ D)) ∧
      1 / Real.sqrt ((18 : ℝ) ^ D) = Real.exp (-(D : ℝ) / 2 * Real.log 18)) ∧
    -- 3. Quantitative milestone at D = 10: 1 / sqrt(18^10) = 1 / 18^5 < 10^{-6}
    (1 / Real.sqrt ((18 : ℝ) ^ (10 : ℕ)) < (1 : ℝ) / 10 ^ 6) ∧
    -- 4. Decoherence-is-not-collapse: diagonal mixture diag(p, 1-p) for 0 < p < 1 is strictly mixed
    (∀ p : ℝ, 0 < p → p < 1 →
      1 - (p ^ 2 + (1 - p) ^ 2) = 2 * p * (1 - p) ∧
      0 < 1 - (p ^ 2 + (1 - p) ^ 2) ∧
      (p, 1 - p) ≠ (1, 0) ∧ (p, 1 - p) ≠ (0, 1)) := by
  refine ⟨⟨thm_unconditional_cusp_shell_exp, ballShell_ge_18_pow,
           by decide, by decide, by decide, by decide,
           by decide, by decide, by decide, by decide⟩, ?_, ?_, ?_⟩
  · -- Part 2: Exponential decoherence bound
    intro D a b ov ha hb hov
    have h18_pos : (0 : ℝ) < (18 : ℝ) ^ D := by positivity
    have hshell_ge : ((18 : ℝ) ^ D) ≤ (cuspShell D : ℝ) := by
      exact_mod_cast thm_unconditional_cusp_shell_exp D
    have hsqrt_le : Real.sqrt ((18 : ℝ) ^ D) ≤ Real.sqrt (cuspShell D : ℝ) :=
      Real.sqrt_le_sqrt hshell_ge
    have hsqrt_pos : 0 < Real.sqrt ((18 : ℝ) ^ D) := Real.sqrt_pos.mpr h18_pos
    have hinv_le : 1 / Real.sqrt (cuspShell D : ℝ) ≤ 1 / Real.sqrt ((18 : ℝ) ^ D) :=
      one_div_le_one_div_of_le hsqrt_pos hsqrt_le
    have hov_le : ov ≤ 1 / Real.sqrt ((18 : ℝ) ^ D) := le_trans hov hinv_le
    have hab_nn : 0 ≤ a * b := mul_nonneg ha hb
    refine ⟨mul_le_mul_of_nonneg_left hov_le hab_nn, ?_⟩
    have hsq : Real.sqrt ((18 : ℝ) ^ D) = Real.exp ((D : ℝ) / 2 * Real.log 18) := by
      have h1 : Real.exp ((D : ℝ) / 2 * Real.log 18) ^ 2 = (18 : ℝ) ^ D := by
        rw [← Real.exp_nat_mul]
        have harg : (2 : ℕ) * ((D : ℝ) / 2 * Real.log 18) = (D : ℕ) * Real.log 18 := by
          push_cast; ring
        rw [harg, Real.exp_nat_mul, Real.exp_log (by norm_num : (0 : ℝ) < 18)]
      rw [← h1, Real.sqrt_sq (le_of_lt (Real.exp_pos _))]
    rw [hsq, one_div, ← Real.exp_neg]
    congr 1
    ring
  · -- Part 3: D = 10 quantitative milestone < 10^{-6}
    have h10 : ((18 : ℝ) ^ (10 : ℕ)) = ((18 : ℝ) ^ (5 : ℕ)) ^ 2 := by ring
    rw [h10, Real.sqrt_sq (by positivity)]
    norm_num
  · -- Part 4: Decoherence is not single-outcome collapse
    intro p hp0 hp1
    refine ⟨by ring, by nlinarith, ?_, ?_⟩
    · intro h; have := congrArg Prod.fst h; linarith
    · intro h; have := congrArg Prod.fst h; linarith

/-! ## Section 5: Connected Formal Certificates & Conservative-Expansion Tier C Measurement Countermodel -/

/-- Canonical basis pointer `|0>_E = (1, 0)` on `Fin 2 -> ℂ`. -/
def ptrZero : Fin 2 → ℂ := fun k => if k = 0 then 1 else 0

/-- Canonical basis pointer `|1>_E = (0, 1)` on `Fin 2 -> ℂ`. -/
def ptrOne : Fin 2 → ℂ := fun k => if k = 1 then 1 else 0

/-- Concrete calibrated 2-pointer CNOT measurement unitary `U_CNOT` realizing `MeasurementArchitecture 2`:
    maps `|0> ⊗ e` to `|0> ⊗ e` and swaps pointer entries on the `|1>` branch. -/
def cnotMeasurementArch : MeasurementArchitecture 2 where
  evolve := fun ψ => (ψ.1, fun k => ψ.2 (if k = 0 then 1 else 0))
  e0 := ptrZero
  e0' := ptrZero
  e1' := ptrOne
  linear_unitary := by
    intro α β ψ φ
    unfold bipAdd bipSmul
    ext k <;> simp
  calibrated_0 := by
    unfold prodState ptrZero
    ext k <;> simp
  calibrated_1 := by
    unfold prodState ptrZero ptrOne
    ext k <;> fin_cases k <;> simp
  pointer_norm_0 := by
    unfold cNormSq ptrZero
    simp
  pointer_norm_1 := by
    unfold cNormSq ptrOne
    simp
  pointer_orth := by
    unfold cInner ptrZero ptrOne
    simp

/-- Two distinct ontological completions attached conservatively to the same realized
    unitary measurement dynamics and Born frequency map: either single-shot actualization
    selecting an outcome `o : Fin 2` (`Key 8`), or pure relative-state branching. -/
inductive MeasurementOntology where
  | singleShotActualization (selected : Fin 2)
  | relativeStateBranching

/-- Conservative-expansion operational model pairing a concrete `MeasurementArchitecture 2`,
    normalized input amplitudes `(alpha, beta)`, the resulting entangled post-measurement state
    `postState = arch.evolve (prodState alpha beta arch.e0)` with exact Born-matched reduced
    density matrix `diag(predictedFreq 0, predictedFreq 1)`, and an ontological completion. -/
structure OperationalInterpretation where
  arch : MeasurementArchitecture 2
  alpha : ℂ
  beta : ℂ
  hnorm : Complex.normSq alpha + Complex.normSq beta = 1
  predictedFreq : Fin 2 → ℝ
  hborn0 : predictedFreq 0 = reducedRho00 (arch.evolve (prodState alpha beta arch.e0))
  hborn1 : predictedFreq 1 = reducedRho11 (arch.evolve (prodState alpha beta arch.e0))
  hdecohere : reducedRho01 (arch.evolve (prodState alpha beta arch.e0)) = 0
  ontology : MeasurementOntology

/-- Predicate asserting that an interpretation actualizes a definite single outcome (`Key 8`). -/
def hasSingleOutcome (m : OperationalInterpretation) : Prop :=
  ∃ o : Fin 2, m.ontology = MeasurementOntology.singleShotActualization o

-- [helper]
theorem halfCoin_postState_rho :
    let ψ := cnotMeasurementArch.evolve (prodState halfCoinA halfCoinB cnotMeasurementArch.e0)
    reducedRho00 ψ = 3 / 4 ∧
    reducedRho11 ψ = 1 / 4 ∧
    reducedRho01 ψ = 0 ∧
    1 - reducedPurity ψ = 3 / 8 := by
  have h1 := thm_mtge_cyclotomic_envariance_born_uniqueness.2.2.2
  have hA : Complex.normSq halfCoinA = 3 / 4 := h1.2.1
  have hB : Complex.normSq halfCoinB = 1 / 4 := h1.2.2.1
  have hsum : Complex.normSq halfCoinA + Complex.normSq halfCoinB = 1 := h1.2.2.2
  have hAne : halfCoinA ≠ 0 := by
    intro h0; rw [h0, map_zero] at hA; norm_num at hA
  have hBne : halfCoinB ≠ 0 := by
    intro h0; rw [h0, map_zero] at hB; norm_num at hB
  have hM := thm_mtge_reversible_unitary_single_outcome_impossibility.1
    cnotMeasurementArch halfCoinA halfCoinB hAne hBne hsum
  dsimp only at hM ⊢
  refine ⟨?_, ?_, hM.2.2.1, ?_⟩
  · rw [hM.1, hA]
  · rw [hM.2.1, hB]
  · rw [hM.2.2.2.1, hA, hB]; norm_num

/-- Interpretation A: Operational Born single-shot actualization over `cnotMeasurementArch` on
    the exact `Z[zeta_9][1/6]` half-coin state `(halfCoinA, halfCoinB)`. -/
noncomputable def interpSingleShot (o : Fin 2) : OperationalInterpretation where
  arch := cnotMeasurementArch
  alpha := halfCoinA
  beta := halfCoinB
  hnorm := thm_mtge_cyclotomic_envariance_born_uniqueness.2.2.2.2.2.2
  predictedFreq := fun i => if i = 0 then 3 / 4 else 1 / 4
  hborn0 := by simp [halfCoin_postState_rho.1]
  hborn1 := by simp [halfCoin_postState_rho.2.1]
  hdecohere := halfCoin_postState_rho.2.2.1
  ontology := MeasurementOntology.singleShotActualization o

/-- Interpretation B: Pure relative-state branching over the exact same `cnotMeasurementArch`,
    half-coin amplitudes, post-measurement entangled state, reduced density, and Born frequencies. -/
noncomputable def interpRelativeBranching : OperationalInterpretation where
  arch := cnotMeasurementArch
  alpha := halfCoinA
  beta := halfCoinB
  hnorm := thm_mtge_cyclotomic_envariance_born_uniqueness.2.2.2.2.2.2
  predictedFreq := fun i => if i = 0 then 3 / 4 else 1 / 4
  hborn0 := by simp [halfCoin_postState_rho.1]
  hborn1 := by simp [halfCoin_postState_rho.2.1]
  hdecohere := halfCoin_postState_rho.2.2.1
  ontology := MeasurementOntology.relativeStateBranching

/-- Theorem 5 (Definition-Connected Formal Certificates & Conservative-Expansion Tier C Measurement
    Boundary Witness):
    1. Connects directly to the formalized objects of Sections 1–4:
       - `J_3(O_Z)` Albert witness `J3OctZ.frobNormSq (glennieG8Scaled ...) = 128^2 * 472 = 7733248`;
       - `Z[zeta_9][1/6]` half-coin evolved under `cnotMeasurementArch`: `reducedRho00 = 3/4`,
         `reducedRho11 = 1/4`, `reducedRho01 = 0`, and purity deficit `1 - reducedPurity = 3/8`;
       - Hyperbolic `{3,4,3,4}` cusp shell `18^5 <= cuspShell 5` and `10^6 < cuspShell 5`.
    2. Conservative-Expansion Tier C Countermodel Witness: exhibits two `OperationalInterpretation`
       structures (`interpSingleShot 0` and `interpRelativeBranching`) sharing the identical
       unitary `MeasurementArchitecture 2` (`cnotMeasurementArch`), identical `Z[zeta_9][1/6]`
       amplitudes `(halfCoinA, halfCoinB)`, identical entangled post-measurement state, identical
       decohered reduced density matrix `diag(3/4, 1/4)`, and identical Born frequency map, yet
       carrying opposite single-outcome predicates (`hasSingleOutcome` vs `¬ hasSingleOutcome`).
       Scope: a conservative-expansion countermodel showing that fixing the unitary architecture,
       state, reduced density, and Born frequencies leaves an added single-outcome selection datum
       unconstrained (`Key 8` stays an explicit Tier C operational postulate). -/
theorem thm_mtge_verified_certificates_and_tier_c_measurement_boundary :
    -- 1. Definition-connected certificates tying Sections 1-4 directly to the Rust/TS outputs
    (J3OctZ.frobNormSq (glennieG8Scaled J3OctZ.jmul J3OctZ.witnessX J3OctZ.witnessY J3OctZ.witnessZ) = 7733248 ∧
     let ψ := cnotMeasurementArch.evolve (prodState halfCoinA halfCoinB cnotMeasurementArch.e0)
     reducedRho00 ψ = 3 / 4 ∧
     reducedRho11 ψ = 1 / 4 ∧
     reducedRho01 ψ = 0 ∧
     1 - reducedPurity ψ = 3 / 8 ∧
     (18 : ℕ) ^ 5 ≤ cuspShell 5 ∧
     10 ^ 6 < cuspShell 5) ∧
    -- 2. Conservative-expansion Tier C witness over identical unitary architecture & Born frequencies
    (∃ (mSingle mBranch : OperationalInterpretation),
      mSingle.arch = mBranch.arch ∧
      mSingle.alpha = mBranch.alpha ∧
      mSingle.beta = mBranch.beta ∧
      mSingle.predictedFreq = mBranch.predictedFreq ∧
      hasSingleOutcome mSingle ∧
      ¬ hasSingleOutcome mBranch) := by
  refine ⟨?_, ⟨interpSingleShot 0, interpRelativeBranching, rfl, rfl, rfl, rfl, ⟨0, rfl⟩, ?_⟩⟩
  · have hg := thm_mtge_glennie_degree8_zero_for_all_associative_rings.2.2.1.2.2.2.2.2.2
    have hc5 : (18 : ℕ) ^ 5 ≤ cuspShell 5 := thm_unconditional_cusp_shell_exp 5
    have h18_5 : 10 ^ 6 < (18 : ℕ) ^ 5 := by decide
    refine ⟨by omega, halfCoin_postState_rho.1, halfCoin_postState_rho.2.1,
            halfCoin_postState_rho.2.2.1, halfCoin_postState_rho.2.2.2,
            hc5, lt_of_lt_of_le h18_5 hc5⟩
  · rintro ⟨o, ho⟩
    cases ho

end MeasurementTradeoffGlennieZeroAndEnvariance
end Vibe

end
