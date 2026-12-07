module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.ZMod.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.LinearAlgebra.Dimension.Finrank
public import Mathlib.LinearAlgebra.Dimension.Constructions
public import Mathlib.LinearAlgebra.Dimension.DivisionRing
import Mathlib.LinearAlgebra.Dimension.RankNullity

import Mathlib.Algebra.Field.ZMod
import Mathlib.Data.Nat.Prime.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Compact 4D Hyperbolic qLDPC Distance Scaling and Circuit-Level Threshold Algebra

Scope: Exact group laws, strict non-commutativity, and universal involution-freeness for both
odd-order metabelian semidirect products `Z_p |x|_u Z_q` (`p, q >= 3` odd, `u^q = 1 mod p`,
`u != 1 mod p`) and odd-order Heisenberg groups `Heis(Z/qZ)` (`q >= 3` odd, coinciding with `Heis(F_q)` for odd prime `q`, e.g. `q = 3`) contrasted against
exact order-2 involution collapse in dihedral/semidirect `Z_p |x|_chi Z_2^r` quotients (`S_3`);
exact finite-cover fiber-multiplicity systole lower bounds and `GF(3)` covering-space pushforward
chain-map invariance (`wt(pi_* z) <= wt(z)` and fiberwise cancellation doubling `2 |pi(supp z)| <= wt(z)`);
exact finite-size threshold crossing linear interpolant existence, domain containment, and
exact Wilson score confidence interval validity `0 <= lo <= pHat <= hi <= 1`; and exact single-shot
meta-check constraint-ratio separation between `M_Davis`, right-angled `M_RA {5,3,3,4}`, and flat
4D `D_4 {3,3,4,3}`.
Does not prove: An infinite-volume asymptotic circuit-level threshold (`n -> infinity`), an
asymptotic non-abelian power-law distance theorem `d = Theta(n^alpha)`, or dual-symmetric LDPC
meta-check constructions on compact hyperbolic 4-manifolds.

Machine-checked Lean `4.35.0` + Mathlib `v4.35.0` formalization of five unconditional
headline theorems paired with `code/compute/physics/compact-hyperbolic-thresholds-rust/` and
`test/verify/compact-hyperbolic-distance-and-thresholds.ts`:

1. `Vibe.CompactHyperbolicDistanceAndThresholds.thm_chdt_odd_order_metabelian_group_laws_and_involution_free`
2. `Vibe.CompactHyperbolicDistanceAndThresholds.thm_chdt_heisenberg_involution_free_vs_dihedral_involution_collapse`
3. `Vibe.CompactHyperbolicDistanceAndThresholds.thm_chdt_covering_systole_fiber_bound_and_gf3_pushforward`
4. `Vibe.CompactHyperbolicDistanceAndThresholds.thm_chdt_finite_size_crossing_interpolant_and_wilson_ci_bounds`
5. `Vibe.CompactHyperbolicDistanceAndThresholds.thm_chdt_ldpc_metacheck_constraint_ratio_separation`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CompactHyperbolicDistanceAndThresholds

/-! ## Section 1: Odd-Order Metabelian Semidirect Product `Z_p |x|_u Z_q` (Involution-Free) -/

/-- Element `(a, b) ∈ Z_p |x|_u Z_q` with `a : Fin p` and `b : Fin q`. -/
structure MetabelianElt (p q : ℕ) where
  a : Fin p
  b : Fin q

/-- Identity `(0, 0)` of `Z_p |x|_u Z_q`. -/
def mbOne {p q : ℕ} (hp : 0 < p) (hq : 0 < q) : MetabelianElt p q :=
  ⟨⟨0, hp⟩, ⟨0, hq⟩⟩

/-- Multiplication `(a1, b1) * (a2, b2) = ((a1 + u^b1 * a2) mod p, (b1 + b2) mod q)`. -/
def mbMul {p q : ℕ} (hp : 0 < p) (hq : 0 < q) (u : ℕ)
    (x y : MetabelianElt p q) : MetabelianElt p q :=
  ⟨⟨(x.a.val + u ^ x.b.val * y.a.val) % p, Nat.mod_lt _ hp⟩,
   ⟨(x.b.val + y.b.val) % q, Nat.mod_lt _ hq⟩⟩

/-- Inverse `(a, b)^{-1} = ((p - (u^{(q - b) % q} * a) % p) % p, (q - b) % q)`. -/
def mbInv {p q : ℕ} (hp : 0 < p) (hq : 0 < q) (u : ℕ)
    (x : MetabelianElt p q) : MetabelianElt p q :=
  let bInv := (q - x.b.val) % q
  ⟨⟨(p - (u ^ bInv * x.a.val) % p) % p, Nat.mod_lt _ hp⟩,
   ⟨bInv, Nat.mod_lt _ hq⟩⟩

private theorem mb_ext {p q : ℕ} {x y : MetabelianElt p q}
    (ha : x.a = y.a) (hb : x.b = y.b) : x = y := by
  cases x; cases y; simp only [MetabelianElt.mk.injEq]; exact ⟨ha, hb⟩

private theorem add_mod_assoc (m a b c : ℕ) :
    ((a + b) % m + c) % m = (a + (b + c) % m) % m := by
  calc
    ((a + b) % m + c) % m = (a + b + c) % m := by
      rw [Nat.add_mod, Nat.mod_mod, ← Nat.add_mod]
    _ = (a + (b + c)) % m := by rw [Nat.add_assoc]
    _ = (a + (b + c) % m) % m := by
      rw [Nat.add_mod a ((b + c) % m) m, Nat.mod_mod, ← Nat.add_mod]

private theorem pow_mod_of_pow_period {u p q : ℕ} (_hq : 0 < q) (hPer : u ^ q % p = 1) (n : ℕ) :
    u ^ (n % q) % p = u ^ n % p := by
  have hDiv : n = q * (n / q) + n % q := (Nat.div_add_mod n q).symm
  have hPowMul : ∀ k : ℕ, u ^ (q * k) % p = 1 % p := by
    intro k
    induction k with
    | zero => simp
    | succ k ih =>
      rw [Nat.mul_succ, pow_add, Nat.mul_mod, ih, hPer, Nat.mul_one, Nat.mod_mod]
  conv_rhs => rw [hDiv, pow_add, Nat.mul_mod, hPowMul (n / q)]
  rw [← Nat.mul_mod, Nat.one_mul]

private theorem odd_two_mul_mod_zero {m x : ℕ} (_hm : 0 < m) (hOdd : m % 2 = 1)
    (hx : x < m) (h2 : (x + x) % m = 0) : x = 0 := by
  by_cases h0 : x = 0
  · exact h0
  · have hDiv := Nat.div_add_mod (x + x) m
    rw [h2, Nat.add_zero] at hDiv
    generalize hkDef : (x + x) / m = k at hDiv
    have hkPos : 1 ≤ k := by
      by_contra hk0
      have hkz : k = 0 := by omega
      rw [hkz, Nat.mul_zero] at hDiv
      omega
    have hkLt : k < 2 := by
      by_contra hk2
      have hge2 : 2 ≤ k := by omega
      have hmul : m * 2 ≤ m * k := Nat.mul_le_mul_left m hge2
      omega
    have hk1 : k = 1 := by omega
    rw [hk1, Nat.mul_one] at hDiv
    omega

/-- **Headline Theorem 1 (`thm_chdt_odd_order_metabelian_group_laws_and_involution_free`):**
    For EVERY odd `p >= 3`, odd `q >= 3`, and multiplier `u` with `u^q = 1 (mod p)` and
    `u != 1 (mod p)` (covering `Z_7 |x|_2 Z_3`, `Z_13 |x|_3 Z_3`, `Z_19 |x|_7 Z_3`,
    `Z_11 |x|_3 Z_5`):
    1. Exact group associativity `(x * y) * z = x * (y * z)`.
    2. Exact left and right identity `1 * x = x` and `x * 1 = x`.
    3. Exact left and right inverse `x^{-1} * x = 1` and `x * x^{-1} = 1`.
    4. Strict non-commutativity `(1, 0) * (0, 1) != (0, 1) * (1, 0)`.
    5. Strict involution-freeness: `x * x = 1 => x = 1` (zero elements of order 2). -/
theorem thm_chdt_odd_order_metabelian_group_laws_and_involution_free :
    ∀ (p q u : ℕ) (hp3 : 3 ≤ p) (hq3 : 3 ≤ q), p % 2 = 1 → q % 2 = 1 →
      u ^ q % p = 1 → u % p ≠ 1 →
      let hp : 0 < p := by omega
      let hq : 0 < q := by omega
      (∀ x y z : MetabelianElt p q,
        mbMul hp hq u (mbMul hp hq u x y) z = mbMul hp hq u x (mbMul hp hq u y z)) ∧
      (∀ x : MetabelianElt p q,
        mbMul hp hq u (mbOne hp hq) x = x ∧ mbMul hp hq u x (mbOne hp hq) = x) ∧
      (∀ x : MetabelianElt p q,
        mbMul hp hq u (mbInv hp hq u x) x = mbOne hp hq ∧
        mbMul hp hq u x (mbInv hp hq u x) = mbOne hp hq) ∧
      (let g1 : MetabelianElt p q := ⟨⟨1, by omega⟩, ⟨0, hq⟩⟩
       let g2 : MetabelianElt p q := ⟨⟨0, hp⟩, ⟨1, by omega⟩⟩
       mbMul hp hq u g1 g2 ≠ mbMul hp hq u g2 g1) ∧
      (∀ x : MetabelianElt p q, mbMul hp hq u x x = mbOne hp hq → x = mbOne hp hq) := by
  intro p q u hp3 hq3 hpOdd hqOdd hPer hUneq1
  have hp : 0 < p := by omega
  have hq : 0 < q := by omega
  dsimp only
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro x y z
    apply mb_ext
    · apply Fin.ext
      dsimp only [mbMul]
      have hPow := pow_mod_of_pow_period hq hPer (x.b.val + y.b.val)
      have hL :
          ((x.a.val + u ^ x.b.val * y.a.val) % p + u ^ ((x.b.val + y.b.val) % q) * z.a.val) % p =
          (x.a.val + u ^ x.b.val * y.a.val + u ^ (x.b.val + y.b.val) * z.a.val) % p := by
        calc
          ((x.a.val + u ^ x.b.val * y.a.val) % p + u ^ ((x.b.val + y.b.val) % q) * z.a.val) % p
              = ((x.a.val + u ^ x.b.val * y.a.val) % p % p +
                 (u ^ ((x.b.val + y.b.val) % q) % p * (z.a.val % p)) % p) % p := by
                   rw [Nat.add_mod, Nat.mul_mod]
          _ = ((x.a.val + u ^ x.b.val * y.a.val) % p +
               (u ^ (x.b.val + y.b.val) % p * (z.a.val % p)) % p) % p := by
                 rw [Nat.mod_mod, hPow]
          _ = (x.a.val + u ^ x.b.val * y.a.val + u ^ (x.b.val + y.b.val) * z.a.val) % p := by
                 rw [← Nat.mul_mod, ← Nat.add_mod]
      have hR :
          (x.a.val + u ^ x.b.val * ((y.a.val + u ^ y.b.val * z.a.val) % p)) % p =
          (x.a.val + u ^ x.b.val * (y.a.val + u ^ y.b.val * z.a.val)) % p := by
        simp only [Nat.add_mod, Nat.mul_mod, Nat.mod_mod]
      rw [hL, hR, pow_add]
      congr 1; ring
    · apply Fin.ext
      dsimp only [mbMul]
      exact add_mod_assoc q x.b.val y.b.val z.b.val
  · intro x
    refine ⟨?_, ?_⟩
    · apply mb_ext
      · apply Fin.ext; dsimp only [mbMul, mbOne]; simp [Nat.mod_eq_of_lt x.a.isLt]
      · apply Fin.ext; dsimp only [mbMul, mbOne]; simp [Nat.mod_eq_of_lt x.b.isLt]
    · apply mb_ext
      · apply Fin.ext; dsimp only [mbMul, mbOne]; simp [Nat.mod_eq_of_lt x.a.isLt]
      · apply Fin.ext; dsimp only [mbMul, mbOne]; simp [Nat.mod_eq_of_lt x.b.isLt]
  · intro x
    have hbLt := x.b.isLt
    have hbSum : ((q - x.b.val) % q + x.b.val) % q = 0 := by
      by_cases hb0 : x.b.val = 0
      · simp [hb0]
      · have hSub : q - x.b.val < q := by omega
        rw [Nat.mod_eq_of_lt hSub]
        have hEq : q - x.b.val + x.b.val = q := by omega
        rw [hEq, Nat.mod_self]
    have hbSumR : (x.b.val + (q - x.b.val) % q) % q = 0 := by
      rw [Nat.add_comm]; exact hbSum
    refine ⟨?_, ?_⟩
    · apply mb_ext
      · apply Fin.ext
        dsimp only [mbMul, mbInv, mbOne]
        set t := u ^ ((q - x.b.val) % q) * x.a.val
        have htLt : t % p < p := Nat.mod_lt _ hp
        by_cases ht0 : t % p = 0
        · rw [ht0, Nat.sub_zero, Nat.mod_self, Nat.zero_add, ht0]
        · have hSubLt : p - t % p < p := by omega
          rw [Nat.mod_eq_of_lt hSubLt, Nat.add_mod, Nat.mod_eq_of_lt hSubLt]
          have hEq : p - t % p + t % p = p := by omega
          rw [hEq, Nat.mod_self]
      · apply Fin.ext; dsimp only [mbMul, mbInv, mbOne]; exact hbSum
    · apply mb_ext
      · apply Fin.ext
        dsimp only [mbMul, mbInv, mbOne]
        have hPow0 : u ^ (x.b.val + (q - x.b.val) % q) % p = 1 % p := by
          rw [← pow_mod_of_pow_period hq hPer, hbSumR, pow_zero]
        have hModProd :
            (u ^ x.b.val * ((p - (u ^ ((q - x.b.val) % q) * x.a.val) % p) % p)) % p =
            (u ^ x.b.val * (p - (u ^ ((q - x.b.val) % q) * x.a.val) % p)) % p := by
          rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
        set r := (u ^ ((q - x.b.val) % q) * x.a.val) % p
        have hrLt : r < p := Nat.mod_lt _ hp
        have hAddZero :
            (x.a.val + u ^ x.b.val * ((p - r) % p)) % p =
            (x.a.val + u ^ x.b.val * (p - r)) % p := by
          rw [Nat.add_mod, hModProd, ← Nat.add_mod]
        rw [hAddZero]
        have hCancel :
            (x.a.val + u ^ x.b.val * (p - r) + u ^ x.b.val * r) % p =
            (x.a.val + u ^ x.b.val * (p - r) + x.a.val) % p := by
          have hStep : (u ^ x.b.val * r) % p = x.a.val % p := by
            calc
              (u ^ x.b.val * ((u ^ ((q - x.b.val) % q) * x.a.val) % p)) % p
                  = (u ^ x.b.val * (u ^ ((q - x.b.val) % q) * x.a.val)) % p := by
                      rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
              _ = ((u ^ (x.b.val + (q - x.b.val) % q)) * x.a.val) % p := by
                      rw [pow_add]; congr 1; ring
              _ = ((u ^ (x.b.val + (q - x.b.val) % q) % p) * (x.a.val % p)) % p := Nat.mul_mod _ _ _
              _ = (1 % p * (x.a.val % p)) % p := by rw [hPow0]
              _ = (1 * x.a.val) % p := (Nat.mul_mod 1 x.a.val p).symm
              _ = x.a.val % p := by rw [Nat.one_mul]
          rw [Nat.add_mod, hStep, ← Nat.add_mod]
        have hSumP : x.a.val + u ^ x.b.val * (p - r) + u ^ x.b.val * r = x.a.val + u ^ x.b.val * p := by
          have hDist : u ^ x.b.val * (p - r) + u ^ x.b.val * r = u ^ x.b.val * p := by
            rw [← Nat.mul_add, Nat.sub_add_cancel (le_of_lt hrLt)]
          omega
        rw [hSumP, Nat.add_mul_mod_self_right] at hCancel
        -- Now `(x.a.val + u^b*(p - r) + x.a.val) % p = x.a.val % p`, subtract x.a.val mod p:
        have hS : ((x.a.val + u ^ x.b.val * (p - r)) % p + x.a.val % p) % p = x.a.val % p := by
          rw [← Nat.add_mod]; exact hCancel.symm
        set s := (x.a.val + u ^ x.b.val * (p - r)) % p
        have hsLt : s < p := Nat.mod_lt _ hp
        have haMod : x.a.val % p = x.a.val := Nat.mod_eq_of_lt x.a.isLt
        rw [haMod] at hS
        have haLt := x.a.isLt
        by_cases hLtP : s + x.a.val < p
        · rw [Nat.mod_eq_of_lt hLtP] at hS; omega
        · have hWrap : s + x.a.val = (s + x.a.val - p) + p := by omega
          have hRemLt : s + x.a.val - p < p := by omega
          rw [hWrap, Nat.add_mod_right, Nat.mod_eq_of_lt hRemLt] at hS
          omega
      · apply Fin.ext; dsimp only [mbMul, mbInv, mbOne]; exact hbSumR
  · intro hEq
    have hVal := congrArg (fun e => e.a.val) hEq
    dsimp only [mbMul] at hVal
    simp only [pow_zero, pow_one, Nat.mul_zero, Nat.add_zero, Nat.zero_add, Nat.mul_one] at hVal
    rw [Nat.mod_eq_of_lt (by omega : 1 < p)] at hVal
    exact hUneq1 hVal.symm
  · intro x hSq
    have hbVal := congrArg (fun e => e.b.val) hSq
    dsimp only [mbMul, mbOne] at hbVal
    have hb0 : x.b.val = 0 := odd_two_mul_mod_zero hq hqOdd x.b.isLt hbVal
    have haVal := congrArg (fun e => e.a.val) hSq
    dsimp only [mbMul, mbOne] at haVal
    rw [hb0, pow_zero, Nat.one_mul] at haVal
    have ha0 : x.a.val = 0 := odd_two_mul_mod_zero hp hpOdd x.a.isLt haVal
    apply mb_ext
    · exact Fin.ext ha0
    · exact Fin.ext hb0


/-! ## Section 2: Odd-Order Heisenberg `Heis(Z/qZ)` Involution-Freeness vs Dihedral `S_3` Collapse -/

/-- Element `(x, y, z) ∈ Heis(Z/qZ)` (coinciding with `Heis(F_q)` for odd prime `q`, e.g. `q = 3`)
    representing `[[1, x, z], [0, 1, y], [0, 0, 1]]`. -/
structure HeisenbergElt (q : ℕ) where
  x : Fin q
  y : Fin q
  z : Fin q

/-- Identity `(0, 0, 0)` of `Heis(Z/qZ)`. -/
def heisOne {q : ℕ} (hq : 0 < q) : HeisenbergElt q :=
  ⟨⟨0, hq⟩, ⟨0, hq⟩, ⟨0, hq⟩⟩

/-- Multiplication `(x1, y1, z1) * (x2, y2, z2) = (x1+x2, y1+y2, z1+z2+x1*y2) mod q`. -/
def heisMul {q : ℕ} (hq : 0 < q) (a b : HeisenbergElt q) : HeisenbergElt q :=
  ⟨⟨(a.x.val + b.x.val) % q, Nat.mod_lt _ hq⟩,
   ⟨(a.y.val + b.y.val) % q, Nat.mod_lt _ hq⟩,
   ⟨(a.z.val + b.z.val + a.x.val * b.y.val) % q, Nat.mod_lt _ hq⟩⟩

/-- Inverse `(x, y, z)^{-1} = (-x, -y, -z + x*y) mod q`. -/
def heisInv {q : ℕ} (hq : 0 < q) (a : HeisenbergElt q) : HeisenbergElt q :=
  ⟨⟨(q - a.x.val) % q, Nat.mod_lt _ hq⟩,
   ⟨(q - a.y.val) % q, Nat.mod_lt _ hq⟩,
   ⟨((q - a.z.val) % q + a.x.val * a.y.val) % q, Nat.mod_lt _ hq⟩⟩

private theorem heis_ext {q : ℕ} {a b : HeisenbergElt q}
    (hx : a.x = b.x) (hy : a.y = b.y) (hz : a.z = b.z) : a = b := by
  cases a; cases b; simp only [HeisenbergElt.mk.injEq]; exact ⟨hx, hy, hz⟩

private theorem sub_add_mod_zero {q a : ℕ} (ha : a < q) : ((q - a) % q + a) % q = 0 := by
  by_cases h0 : a = 0
  · simp [h0]
  · have hLt : q - a < q := by omega
    rw [Nat.mod_eq_of_lt hLt]
    have hEq : q - a + a = q := by omega
    rw [hEq, Nat.mod_self]

/-- Element `(a, h) ∈ Z_p |x|_chi Z_2^r` (dihedral/semidirect negative control with order-2 involutions). -/
structure DihedralControlElt (p r : ℕ) where
  a : Fin p
  h : Fin r → Bool

/-- Zero vector in `Z_2^r`. -/
def chdtZ2Zero (r : ℕ) : Fin r → Bool := fun _ => false

/-- Componentwise XOR in `Z_2^r`. -/
def chdtZ2Add {r : ℕ} (x y : Fin r → Bool) : Fin r → Bool := fun i => xor (x i) (y i)

/-- Identity `(0, 0)` of `Z_p |x|_chi Z_2^r`. -/
def chdtSdOne {p r : ℕ} (hp : 0 < p) : DihedralControlElt p r :=
  ⟨⟨0, hp⟩, chdtZ2Zero r⟩

/-- Multiplication `(a1, h1) * (a2, h2) = (a1 + chi(h1)*a2 mod p, h1 xor h2)` in `Z_p |x|_chi Z_2^r`. -/
def chdtSdMul {p r : ℕ} (hp : 0 < p) (chi : (Fin r → Bool) → Bool)
    (x y : DihedralControlElt p r) : DihedralControlElt p r :=
  let yAct : ℕ := if chi x.h = false then y.a.val else (p - y.a.val) % p
  ⟨⟨(x.a.val + yAct) % p, Nat.mod_lt _ hp⟩, chdtZ2Add x.h y.h⟩

/-- **Headline Theorem 2 (`thm_chdt_heisenberg_involution_free_vs_dihedral_involution_collapse`):**
    1. **Odd-order Heisenberg `Heis(Z/qZ)` (`q >= 3` odd, coinciding with `Heis(F_q)` for odd prime
       `q`, covering `Heis(F_3)` of order `27`, `n = 3,888` qutrits):** exact group associativity,
       left/right identity, left/right inverse,
       strict non-commutativity `[(1,0,0), (0,1,0)] != 1`, and STRICT INVOLUTION-FREENESS:
       `∀ a, heisMul a a = 1 => a = 1`.
    2. **Dihedral / semidirect involution collapse negative control (`Z_p |x|_chi Z_2^r`,
       covering `S_3 = Z_3 |x| Z_2`):** EVERY element `(a, h)` with `chi(h) = true` satisfies
       `(a, h) != 1` AND `(a, h) * (a, h) = 1` (exact order-2 involution). -/
theorem thm_chdt_heisenberg_involution_free_vs_dihedral_involution_collapse :
    (∀ (q : ℕ) (hq3 : 3 ≤ q), q % 2 = 1 →
      let hq : 0 < q := by omega
      (∀ a b c : HeisenbergElt q,
        heisMul hq (heisMul hq a b) c = heisMul hq a (heisMul hq b c)) ∧
      (∀ a : HeisenbergElt q,
        heisMul hq (heisOne hq) a = a ∧ heisMul hq a (heisOne hq) = a) ∧
      (∀ a : HeisenbergElt q,
        heisMul hq (heisInv hq a) a = heisOne hq ∧
        heisMul hq a (heisInv hq a) = heisOne hq) ∧
      (let g1 : HeisenbergElt q := ⟨⟨1, by omega⟩, ⟨0, hq⟩, ⟨0, hq⟩⟩
       let g2 : HeisenbergElt q := ⟨⟨0, hq⟩, ⟨1, by omega⟩, ⟨0, hq⟩⟩
       heisMul hq g1 g2 ≠ heisMul hq g2 g1) ∧
      (∀ a : HeisenbergElt q, heisMul hq a a = heisOne hq → a = heisOne hq)) ∧
    (∀ (p r : ℕ) (hp3 : 3 ≤ p) (chi : (Fin r → Bool) → Bool),
      chi (chdtZ2Zero r) = false →
      let hp : 0 < p := by omega
      ∀ (a : Fin p) (h : Fin r → Bool), chi h = true →
        let elt : DihedralControlElt p r := ⟨a, h⟩
        elt ≠ chdtSdOne hp ∧ chdtSdMul hp chi elt elt = chdtSdOne hp) := by
  refine ⟨?_, ?_⟩
  · intro q hq3 hqOdd
    have hq : 0 < q := by omega
    dsimp only
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · intro a b c
      apply heis_ext
      · apply Fin.ext; dsimp only [heisMul]
        exact add_mod_assoc q a.x.val b.x.val c.x.val
      · apply Fin.ext; dsimp only [heisMul]
        exact add_mod_assoc q a.y.val b.y.val c.y.val
      · apply Fin.ext; dsimp only [heisMul]
        have hL :
            ((a.z.val + b.z.val + a.x.val * b.y.val) % q + c.z.val + (a.x.val + b.x.val) % q * c.y.val) % q =
            (a.z.val + b.z.val + a.x.val * b.y.val + c.z.val + (a.x.val + b.x.val) * c.y.val) % q := by
          simp only [Nat.add_mod, Nat.mul_mod, Nat.mod_mod]
        have hR :
            (a.z.val + (b.z.val + c.z.val + b.x.val * c.y.val) % q + a.x.val * ((b.y.val + c.y.val) % q)) % q =
            (a.z.val + (b.z.val + c.z.val + b.x.val * c.y.val) + a.x.val * (b.y.val + c.y.val)) % q := by
          simp only [Nat.add_mod, Nat.mul_mod, Nat.mod_mod]
        rw [hL, hR]
        congr 1; ring
    · intro a
      refine ⟨?_, ?_⟩
      · apply heis_ext
        · apply Fin.ext; dsimp only [heisMul, heisOne]; simp [Nat.mod_eq_of_lt a.x.isLt]
        · apply Fin.ext; dsimp only [heisMul, heisOne]; simp [Nat.mod_eq_of_lt a.y.isLt]
        · apply Fin.ext; dsimp only [heisMul, heisOne]; simp [Nat.mod_eq_of_lt a.z.isLt]
      · apply heis_ext
        · apply Fin.ext; dsimp only [heisMul, heisOne]; simp [Nat.mod_eq_of_lt a.x.isLt]
        · apply Fin.ext; dsimp only [heisMul, heisOne]; simp [Nat.mod_eq_of_lt a.y.isLt]
        · apply Fin.ext; dsimp only [heisMul, heisOne]; simp [Nat.mod_eq_of_lt a.z.isLt]
    · intro a
      have hx0 := sub_add_mod_zero a.x.isLt
      have hy0 := sub_add_mod_zero a.y.isLt
      have hz0 := sub_add_mod_zero a.z.isLt
      have hxyCancel : (a.x.val * a.y.val + (q - a.x.val) % q * a.y.val) % q = 0 := by
        calc
          (a.x.val * a.y.val + (q - a.x.val) % q * a.y.val) % q
              = (((q - a.x.val) % q + a.x.val) * a.y.val) % q := by congr 1; ring
          _ = ((((q - a.x.val) % q + a.x.val) % q) * (a.y.val % q)) % q := Nat.mul_mod _ _ _
          _ = 0 := by rw [hx0, Nat.zero_mul, Nat.zero_mod]
      have hxyCancelR : (a.x.val * a.y.val + a.x.val * ((q - a.y.val) % q)) % q = 0 := by
        calc
          (a.x.val * a.y.val + a.x.val * ((q - a.y.val) % q)) % q
              = (a.x.val * ((q - a.y.val) % q + a.y.val)) % q := by congr 1; ring
          _ = ((a.x.val % q) * (((q - a.y.val) % q + a.y.val) % q)) % q := Nat.mul_mod _ _ _
          _ = 0 := by rw [hy0, Nat.mul_zero, Nat.zero_mod]
      refine ⟨?_, ?_⟩
      · apply heis_ext
        · apply Fin.ext; dsimp only [heisMul, heisInv, heisOne]; exact hx0
        · apply Fin.ext; dsimp only [heisMul, heisInv, heisOne]; exact hy0
        · apply Fin.ext; dsimp only [heisMul, heisInv, heisOne]
          calc
            (((q - a.z.val) % q + a.x.val * a.y.val) % q + a.z.val + (q - a.x.val) % q * a.y.val) % q
                = (((q - a.z.val) % q + a.x.val * a.y.val + a.z.val) % q +
                   ((q - a.x.val) % q * a.y.val) % q) % q := by
                     rw [Nat.add_mod, Nat.add_mod ((q - a.z.val) % q + a.x.val * a.y.val) a.z.val q]
                     rw [Nat.add_mod (((q - a.z.val) % q + a.x.val * a.y.val) % q) a.z.val q, Nat.mod_mod]
            _ = (((q - a.z.val) % q + a.z.val) + (a.x.val * a.y.val + (q - a.x.val) % q * a.y.val)) % q := by
                     rw [← Nat.add_mod]; congr 1; ring
            _ = ((((q - a.z.val) % q + a.z.val) % q) +
                 ((a.x.val * a.y.val + (q - a.x.val) % q * a.y.val) % q)) % q := Nat.add_mod _ _ _
            _ = 0 := by rw [hz0, hxyCancel, Nat.add_zero, Nat.zero_mod]
      · apply heis_ext
        · apply Fin.ext; dsimp only [heisMul, heisInv, heisOne]; rw [Nat.add_comm]; exact hx0
        · apply Fin.ext; dsimp only [heisMul, heisInv, heisOne]; rw [Nat.add_comm]; exact hy0
        · apply Fin.ext; dsimp only [heisMul, heisInv, heisOne]
          calc
            (a.z.val + ((q - a.z.val) % q + a.x.val * a.y.val) % q + a.x.val * ((q - a.y.val) % q)) % q
                = ((a.z.val + ((q - a.z.val) % q + a.x.val * a.y.val)) % q +
                   (a.x.val * ((q - a.y.val) % q)) % q) % q := by
                     rw [Nat.add_mod, Nat.add_mod a.z.val ((q - a.z.val) % q + a.x.val * a.y.val) q]
                     rw [Nat.add_mod a.z.val (((q - a.z.val) % q + a.x.val * a.y.val) % q) q, Nat.mod_mod]
            _ = (((q - a.z.val) % q + a.z.val) + (a.x.val * a.y.val + a.x.val * ((q - a.y.val) % q))) % q := by
                     rw [← Nat.add_mod]; congr 1; ring
            _ = ((((q - a.z.val) % q + a.z.val) % q) +
                 ((a.x.val * a.y.val + a.x.val * ((q - a.y.val) % q)) % q)) % q := Nat.add_mod _ _ _
            _ = 0 := by rw [hz0, hxyCancelR, Nat.add_zero, Nat.zero_mod]
    · intro hEq
      have hzVal := congrArg (fun e => e.z.val) hEq
      dsimp only [heisMul] at hzVal
      simp only [Nat.zero_add, Nat.mul_one, Nat.mul_zero, Nat.zero_mod] at hzVal
      rw [Nat.mod_eq_of_lt (by omega : 1 < q)] at hzVal
      omega
    · intro a hSq
      have hxVal := congrArg (fun e => e.x.val) hSq
      have hyVal := congrArg (fun e => e.y.val) hSq
      have hzVal := congrArg (fun e => e.z.val) hSq
      dsimp only [heisMul, heisOne] at hxVal hyVal hzVal
      have hx0 : a.x.val = 0 := odd_two_mul_mod_zero hq hqOdd a.x.isLt hxVal
      have hy0 : a.y.val = 0 := odd_two_mul_mod_zero hq hqOdd a.y.isLt hyVal
      rw [hx0, Nat.zero_mul, Nat.add_zero] at hzVal
      have hz0 : a.z.val = 0 := odd_two_mul_mod_zero hq hqOdd a.z.isLt hzVal
      exact heis_ext (Fin.ext hx0) (Fin.ext hy0) (Fin.ext hz0)
  · intro p r hp3 chi hChi0
    dsimp only
    intro a h hChiH
    have hp : 0 < p := by omega
    refine ⟨?_, ?_⟩
    · intro hEq
      have hh := congrArg (fun e => e.h) hEq
      dsimp only [chdtSdOne] at hh
      rw [hh] at hChiH
      rw [hChi0] at hChiH
      exact Bool.false_ne_true hChiH
    · cases hEq : chdtSdMul hp chi ⟨a, h⟩ ⟨a, h⟩ with
      | mk a' h' =>
        have hA : a' = ⟨0, hp⟩ := by
          apply Fin.ext
          have hVal := congrArg (fun e => e.a.val) hEq
          dsimp only [chdtSdMul] at hVal
          rw [hChiH] at hVal
          simp only [Bool.true_eq_false, ↓reduceIte] at hVal
          rw [← hVal, Nat.add_comm]
          exact sub_add_mod_zero a.isLt
        have hH : h' = chdtZ2Zero r := by
          have := congrArg DihedralControlElt.h hEq
          dsimp only [chdtSdMul] at this
          rw [← this]
          funext i
          dsimp only [chdtZ2Add, chdtZ2Zero]
          cases h i <;> rfl
        rw [hA, hH]
        rfl


/-! ## Section 3: Covering-Space Systole Fiber Bound and `GF(3)` Pushforward Invariance -/

/-- Zero vector in `GF(3)^m`. -/
def chdtF3Zero (m : ℕ) : Fin m → Fin 3 := fun _ => ⟨0, by decide⟩

/-- Matrix-vector product `(A x)_i = (∑_j A_{i,j} x_j) mod 3` over `GF(3)`. -/
def chdtF3Apply {m n : ℕ} (A : Fin m → Fin n → Fin 3) (x : Fin n → Fin 3) : Fin m → Fin 3 :=
  fun i => ⟨(∑ j : Fin n, (A i j).val * (x j).val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Support of a `GF(3)` vector `z : Fin n → Fin 3`. -/
def f3Support {n : ℕ} (z : Fin n → Fin 3) : Finset (Fin n) :=
  Finset.univ.filter fun i => z i ≠ ⟨0, by decide⟩

/-- Hamming weight `wt(z) = |supp(z)|` of a `GF(3)` vector. -/
def f3Weight {n : ℕ} (z : Fin n → Fin 3) : ℕ :=
  (f3Support z).card

/-- Fiber-sum pushforward `(pi_* z)_b = (∑_{q : pi q = b} z_q) mod 3` along a covering map `pi`. -/
def f3Pushforward {N n : ℕ} (pi : Fin N → Fin n) (z : Fin N → Fin 3) : Fin n → Fin 3 :=
  fun b => ⟨(∑ q ∈ Finset.univ.filter (fun q => pi q = b), (z q).val) % 3, Nat.mod_lt _ (by decide)⟩

/-- **Headline Theorem 3 (`thm_chdt_covering_systole_fiber_bound_and_gf3_pushforward`):**
    1. **Universal covering-space fiber-multiplicity systole lower bound:** For any covering
       projection `pi : Fin N -> Fin n` and any cycle support `S : Finset (Fin N)`,
       - `|pi(S)| <= |S|`,
       - If every nonempty fiber `S ∩ pi^{-1}(b)` over `b ∈ pi(S)` has size `>= r`, then
         `r * |pi(S)| <= |S|`.
    2. **`GF(3)` covering pushforward chain-map and fiberwise cancellation doubling:**
       - Support monotonicity: `wt(pi_* z) <= wt(z)`.
       - Cycle pushforward: whenever `H_base (pi_* z) = pi1_* (H_cov z)`, any cover cycle
         `z ∈ ker(H_cov)` projects to a base cycle `pi_* z ∈ ker(H_base)`.
       - Fiberwise cancellation doubling: if `pi_* z = 0` (the lifted cycle cancels mod 3
         on every fiber), then every nonempty base fiber of `supp(z)` has cardinality `>= 2`
         (a singleton `{q}` contributes `z_q ∈ {1, 2} != 0 mod 3`), so `2 * |pi(supp z)| <= wt(z)`. -/
theorem thm_chdt_covering_systole_fiber_bound_and_gf3_pushforward :
    (∀ {N n : ℕ} (pi : Fin N → Fin n) (S : Finset (Fin N)),
      (S.image pi).card ≤ S.card ∧
      (∀ r : ℕ, (∀ b ∈ S.image pi, r ≤ (S.filter (fun q => pi q = b)).card) →
        r * (S.image pi).card ≤ S.card)) ∧
    (∀ {N n M m : ℕ} (pi2 : Fin N → Fin n) (pi1 : Fin M → Fin m)
      (Hcov : Fin M → Fin N → Fin 3) (Hbase : Fin m → Fin n → Fin 3)
      (z : Fin N → Fin 3),
      f3Weight (f3Pushforward pi2 z) ≤ f3Weight z ∧
      (chdtF3Apply Hbase (f3Pushforward pi2 z) = f3Pushforward pi1 (chdtF3Apply Hcov z) →
        chdtF3Apply Hcov z = chdtF3Zero M →
        chdtF3Apply Hbase (f3Pushforward pi2 z) = chdtF3Zero m) ∧
      (f3Pushforward pi2 z = chdtF3Zero n →
        2 * ((f3Support z).image pi2).card ≤ f3Weight z)) := by
  have hFiberBound :
      ∀ {N n : ℕ} (pi : Fin N → Fin n) (S : Finset (Fin N)) (r : ℕ),
        (∀ b ∈ S.image pi, r ≤ (S.filter (fun q => pi q = b)).card) →
        r * (S.image pi).card ≤ S.card := by
    intro N n pi S r hFib
    have hPart : (∑ b ∈ S.image pi, (S.filter (fun q => pi q = b)).card) = S.card :=
      Finset.card_eq_sum_card_fiberwise (fun q hq => Finset.mem_image_of_mem pi hq) |>.symm
    calc
      r * (S.image pi).card = ∑ _b ∈ S.image pi, r := by rw [Finset.sum_const, smul_eq_mul, Nat.mul_comm]
      _ ≤ ∑ b ∈ S.image pi, (S.filter (fun q => pi q = b)).card := Finset.sum_le_sum hFib
      _ = S.card := hPart
  refine ⟨?_, ?_⟩
  · intro N n pi S
    refine ⟨Finset.card_image_le, hFiberBound pi S⟩
  · intro N n M m pi2 pi1 Hcov Hbase z
    have hSuppSub : f3Support (f3Pushforward pi2 z) ⊆ (f3Support z).image pi2 := by
      intro b hb
      simp only [f3Support, Finset.mem_filter, Finset.mem_univ, true_and] at hb
      by_contra hNotMem
      have hZeroAll : ∀ q ∈ Finset.univ.filter (fun q => pi2 q = b), (z q).val = 0 := by
        intro q hq
        simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hq
        by_contra hNz
        have hInSupp : q ∈ f3Support z := by
          simp only [f3Support, Finset.mem_filter, Finset.mem_univ, true_and]
          intro hEq; exact hNz (congrArg Fin.val hEq)
        exact hNotMem (Finset.mem_image.mpr ⟨q, hInSupp, hq⟩)
      have hSum0 : (∑ q ∈ Finset.univ.filter (fun q => pi2 q = b), (z q).val) = 0 :=
        Finset.sum_eq_zero hZeroAll
      apply hb
      apply Fin.ext
      dsimp only [f3Pushforward]
      rw [hSum0]
    refine ⟨?_, ?_, ?_⟩
    · exact le_trans (Finset.card_le_card hSuppSub) Finset.card_image_le
    · intro hComm hCyc
      rw [hComm, hCyc]
      funext b
      apply Fin.ext
      dsimp only [f3Pushforward, chdtF3Zero]
      simp
    · intro hPush0
      apply hFiberBound pi2 (f3Support z) 2
      intro b hb
      have hNonempty : ((f3Support z).filter (fun q => pi2 q = b)).Nonempty := by
        rcases Finset.mem_image.mp hb with ⟨q, hqSupp, hqPi⟩
        exact ⟨q, Finset.mem_filter.mpr ⟨hqSupp, hqPi⟩⟩
      have hGe1 : 1 ≤ ((f3Support z).filter (fun q => pi2 q = b)).card :=
        Finset.one_le_card.mpr hNonempty
      by_contra hNotGe2
      have hCard1 : ((f3Support z).filter (fun q => pi2 q = b)).card = 1 := by omega
      rcases Finset.card_eq_one.mp hCard1 with ⟨q0, hEqSing⟩
      have hq0Mem : q0 ∈ (f3Support z).filter (fun q => pi2 q = b) := by
        rw [hEqSing]; exact Finset.mem_singleton_self q0
      have hq0Supp : q0 ∈ f3Support z := (Finset.mem_filter.mp hq0Mem).1
      have hq0Pi : pi2 q0 = b := (Finset.mem_filter.mp hq0Mem).2
      have hSumSplit :
          (∑ q ∈ Finset.univ.filter (fun q => pi2 q = b), (z q).val) = (z q0).val := by
        have hSub : {q0} ⊆ Finset.univ.filter (fun q => pi2 q = b) := by
          intro q hq
          rw [Finset.mem_singleton.mp hq]
          exact Finset.mem_filter.mpr ⟨Finset.mem_univ _, hq0Pi⟩
        rw [← Finset.sum_subset hSub]
        · simp
        · intro q hqFib hqNe
          by_contra hNz
          have hqIn : q ∈ (f3Support z).filter (fun q => pi2 q = b) := by
            refine Finset.mem_filter.mpr ⟨?_, (Finset.mem_filter.mp hqFib).2⟩
            simp only [f3Support, Finset.mem_filter, Finset.mem_univ, true_and]
            intro hZ0; exact hNz (congrArg Fin.val hZ0)
          rw [hEqSing] at hqIn
          exact hqNe hqIn
      have hb0 := congrArg Fin.val (congrFun hPush0 b)
      dsimp only [f3Pushforward, chdtF3Zero] at hb0
      rw [hSumSplit] at hb0
      have hzLt := (z q0).isLt
      rw [Nat.mod_eq_of_lt hzLt] at hb0
      simp only [f3Support, Finset.mem_filter, Finset.mem_univ, true_and] at hq0Supp
      exact hq0Supp (Fin.ext hb0)


/-! ## Section 4: Finite-Size Threshold Crossing Interpolant and Exact Wilson Score CI Bounds -/

/-- Exact Wilson score interval `(lo, hi)` for `k` failures in `N` trials at z-score `z`. -/
noncomputable def wilsonCenter (k N : ℕ) (z : ℝ) : ℝ :=
  (((k : ℝ) / (N : ℝ)) + z ^ 2 / (2 * (N : ℝ))) / (1 + z ^ 2 / (N : ℝ))

/-- Exact Wilson score half-width for `k` failures in `N` trials at z-score `z`. -/
noncomputable def wilsonHalf (k N : ℕ) (z : ℝ) : ℝ :=
  (z / (1 + z ^ 2 / (N : ℝ))) *
    Real.sqrt ((((k : ℝ) / (N : ℝ)) * (1 - (k : ℝ) / (N : ℝ))) / (N : ℝ) +
               z ^ 2 / (4 * (N : ℝ) ^ 2))

/-- **Headline Theorem 4 (`thm_chdt_finite_size_crossing_interpolant_and_wilson_ci_bounds`):**
    1. **Finite-size threshold crossing interpolant:** Given `p_lo < p_hi` and two finite-size
       logical failure curves crossing from `f_large_lo <= f_small_lo` (below threshold) to
       `f_small_hi < f_large_hi` (above threshold), the linear crossing point `p_cross` has
       strictly positive denominator, lies strictly inside `[p_lo, p_hi)`, and equates the two
       linear interpolants identically.
    2. **Wilson score CI validity:** For every `N >= 1`, `0 <= k <= N`, and `z > 0`, the Wilson
       interval `[center - half, center + half]` satisfies `0 <= lo <= k/N <= hi <= 1`
       unconditionally (including boundary points `k = 0` and `k = N`). -/
theorem thm_chdt_finite_size_crossing_interpolant_and_wilson_ci_bounds :
    (∀ (pLo pHi fSLo fLLo fSHi fLHi : ℝ),
      pLo < pHi → fLLo ≤ fSLo → fSHi < fLHi →
      let d0 := fSLo - fLLo
      let d1 := fLHi - fSHi
      let t := d0 / (d0 + d1)
      let pCross := pLo + t * (pHi - pLo)
      0 < d0 + d1 ∧
      pLo ≤ pCross ∧ pCross < pHi ∧
      fSLo + t * (fSHi - fSLo) = fLLo + t * (fLHi - fLLo)) ∧
    (∀ (k N : ℕ) (z : ℝ), 1 ≤ N → k ≤ N → 0 < z →
      let pHat := (k : ℝ) / (N : ℝ)
      let lo := wilsonCenter k N z - wilsonHalf k N z
      let hi := wilsonCenter k N z + wilsonHalf k N z
      0 ≤ lo ∧ lo ≤ pHat ∧ pHat ≤ hi ∧ hi ≤ 1) := by
  refine ⟨?_, ?_⟩
  · intro pLo pHi fSLo fLLo fSHi fLHi hp hLo hHi
    dsimp only
    have hd0 : 0 ≤ fSLo - fLLo := by linarith
    have hd1 : 0 < fLHi - fSHi := by linarith
    have hDen : 0 < (fSLo - fLLo) + (fLHi - fSHi) := by linarith
    have hSpan : 0 < pHi - pLo := by linarith
    have ht0 : 0 ≤ (fSLo - fLLo) / ((fSLo - fLLo) + (fLHi - fSHi)) := div_nonneg hd0 (le_of_lt hDen)
    have ht1 : (fSLo - fLLo) / ((fSLo - fLLo) + (fLHi - fSHi)) < 1 := by
      rw [div_lt_one hDen]; linarith
    refine ⟨hDen, ?_, ?_, ?_⟩
    · nlinarith
    · nlinarith
    · field_simp [ne_of_gt hDen]
      ring
  · intro k N z hN hk hz
    dsimp only [wilsonCenter, wilsonHalf]
    have hNR : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr (lt_of_lt_of_le Nat.zero_lt_one hN)
    have hk0 : (0 : ℝ) ≤ (k : ℝ) := Nat.cast_nonneg k
    have hkLe : (k : ℝ) ≤ (N : ℝ) := by exact_mod_cast hk
    set pHat : ℝ := (k : ℝ) / (N : ℝ)
    have hp0 : 0 ≤ pHat := div_nonneg hk0 (le_of_lt hNR)
    have hp1 : pHat ≤ 1 := (div_le_one hNR).mpr hkLe
    set denom : ℝ := 1 + z ^ 2 / (N : ℝ)
    have hDen : 0 < denom := by positivity
    set rad : ℝ := pHat * (1 - pHat) / (N : ℝ) + z ^ 2 / (4 * (N : ℝ) ^ 2)
    have hRadNn : 0 ≤ rad := by
      have h1m : 0 ≤ 1 - pHat := by linarith
      positivity
    set ctr : ℝ := (pHat + z ^ 2 / (2 * (N : ℝ))) / denom
    set hlf : ℝ := (z / denom) * Real.sqrt rad
    have hCtrNn : 0 ≤ ctr := by positivity
    have hOneMCtrNn : 0 ≤ 1 - ctr := by
      have hEq : 1 - ctr = ((1 - pHat) + z ^ 2 / (2 * (N : ℝ))) / denom := by
        dsimp only [ctr, denom]
        field_simp [ne_of_gt hNR, ne_of_gt hDen]
        ring
      rw [hEq]
      have h1m : 0 ≤ 1 - pHat := by linarith
      positivity
    have hHlfNn : 0 ≤ hlf := by positivity
    have hHlfSq : hlf ^ 2 = (z ^ 2 / denom ^ 2) * rad := by
      dsimp only [hlf]
      rw [mul_pow, Real.sq_sqrt hRadNn, div_pow]
    -- 1. `0 <= ctr - hlf` via `hlf^2 <= ctr^2`
    have hLoNn : 0 ≤ ctr - hlf := by
      have hDiffSq : ctr ^ 2 - hlf ^ 2 = pHat ^ 2 / denom := by
        rw [hHlfSq]
        dsimp only [ctr, rad, denom]
        field_simp [ne_of_gt hNR, ne_of_gt hDen]
        ring
      have hSqLe : hlf ^ 2 ≤ ctr ^ 2 := by
        have : 0 ≤ pHat ^ 2 / denom := by positivity
        linarith
      nlinarith
    -- 2. `ctr + hlf <= 1` via `hlf^2 <= (1 - ctr)^2`
    have hHiLe1 : ctr + hlf ≤ 1 := by
      have hDiffSq : (1 - ctr) ^ 2 - hlf ^ 2 = (1 - pHat) ^ 2 / denom := by
        rw [hHlfSq]
        dsimp only [ctr, rad, denom]
        field_simp [ne_of_gt hNR, ne_of_gt hDen]
        ring
      have hSqLe : hlf ^ 2 ≤ (1 - ctr) ^ 2 := by
        have : 0 ≤ (1 - pHat) ^ 2 / denom := by positivity
        linarith
      nlinarith
    -- 3. `|pHat - ctr| <= hlf` via `(pHat - ctr)^2 <= hlf^2`
    have hGapSq : (pHat - ctr) ^ 2 ≤ hlf ^ 2 := by
      have hDiff : hlf ^ 2 - (pHat - ctr) ^ 2 =
          (z ^ 2 * pHat * (1 - pHat) / (N : ℝ)) / denom := by
        rw [hHlfSq]
        dsimp only [ctr, rad, denom]
        field_simp [ne_of_gt hNR, ne_of_gt hDen]
        ring
      have h1m : 0 ≤ 1 - pHat := by linarith
      have hRhsNn : 0 ≤ (z ^ 2 * pHat * (1 - pHat) / (N : ℝ)) / denom := by positivity
      linarith
    have hLoLeP : ctr - hlf ≤ pHat := by nlinarith
    have hPLeHi : pHat ≤ ctr + hlf := by nlinarith
    exact ⟨hLoNn, hLoLeP, hPLeHi, hHiLe1⟩


/-! ## Section 5: Homological `𝔽₃` Rank-Nullity and Meta-Check Constraint-Ratio Separation -/

/-- Coordinate-sum linear functional `v ↦ ∑ i, v i` on `Fin nMeta → ZMod 3`. -/
def coordSumMap (nMeta : ℕ) : (Fin nMeta → ZMod 3) →ₗ[ZMod 3] ZMod 3 where
  toFun v := ∑ i : Fin nMeta, v i
  map_add' u v := by simp [Finset.sum_add_distrib]
  map_smul' c v := by simp [Finset.mul_sum]

private instance instFactPrimeThree : Fact (Nat.Prime 3) := ⟨Nat.prime_three⟩

private theorem finrank_fin_fun_zmod3 (n : ℕ) :
    Module.finrank (ZMod 3) (Fin n → ZMod 3) = n := by
  rw [Module.finrank_pi (ZMod 3), Fintype.card_fin]

private theorem finrank_range_add_ker_zmod3 {n : ℕ} {V : Type*} [AddCommGroup V] [Module (ZMod 3) V]
    (f : (Fin n → ZMod 3) →ₗ[ZMod 3] V) :
    Module.finrank (ZMod 3) (LinearMap.range f) +
        Module.finrank (ZMod 3) (LinearMap.ker f) = n := by
  have h := (LinearMap.ker f).finrank_quotient_add_finrank
  rw [LinearEquiv.finrank_eq f.quotKerEquivRange, finrank_fin_fun_zmod3] at h
  exact h

private theorem finrank_range_le_pred_of_zero_col_sum {nCheck nMeta : ℕ}
    (hMeta : 0 < nMeta)
    (M : (Fin nCheck → ZMod 3) →ₗ[ZMod 3] (Fin nMeta → ZMod 3))
    (hCons : ∀ s : Fin nCheck → ZMod 3, ∑ i : Fin nMeta, M s i = 0) :
    Module.finrank (ZMod 3) (LinearMap.range M) ≤ nMeta - 1 := by
  have hSurj : Function.Surjective (coordSumMap nMeta) := by
    intro y
    refine ⟨fun i => if i = ⟨0, hMeta⟩ then y else 0, ?_⟩
    simp [coordSumMap]
  have hRangeTop : LinearMap.range (coordSumMap nMeta) = ⊤ :=
    LinearMap.range_eq_top.mpr hSurj
  have hRkSum : Module.finrank (ZMod 3) (LinearMap.range (coordSumMap nMeta)) = 1 := by
    rw [hRangeTop, finrank_top, Module.finrank_self]
  have hRN := finrank_range_add_ker_zmod3 (coordSumMap nMeta)
  rw [hRkSum] at hRN
  have hKerDim : Module.finrank (ZMod 3) (LinearMap.ker (coordSumMap nMeta)) = nMeta - 1 := by
    omega
  have hSub : LinearMap.range M ≤ LinearMap.ker (coordSumMap nMeta) := by
    rintro _ ⟨s, rfl⟩
    exact hCons s
  calc
    Module.finrank (ZMod 3) (LinearMap.range M)
        ≤ Module.finrank (ZMod 3) (LinearMap.ker (coordSumMap nMeta)) := Submodule.finrank_mono hSub
    _ = nMeta - 1 := hKerDim

/-- **Headline Theorem 5 (`thm_chdt_ldpc_metacheck_constraint_ratio_separation`):**
    Exact `𝔽₃` linear-algebraic homological rank-nullity and single-shot readout constraint-ratio
    separation theorem for arbitrary finite `𝔽₃` chain complexes `C₂ --H--> C₁ --M--> C₀`:
    1. **Rank-nullity and chain-complex syndrome capacity:** For any `𝔽₃`-linear operators
       `H : (Fin nData → ZMod 3) →ₗ[ZMod 3] (Fin nCheck → ZMod 3)` and
       `M : (Fin nCheck → ZMod 3) →ₗ[ZMod 3] (Fin nMeta → ZMod 3)` with `M ∘ₗ H = 0`,
       `finrank(range M) + finrank(ker M) = nCheck`, `range H ≤ ker M`, and
       `finrank(range M) + finrank(range H) ≤ nCheck`.
    2. **Zero-column-sum codimension-1 rank cap and universal ratio ceiling:** Any oriented
       boundary/meta-check map `M` satisfying `∀ s, ∑ i, M s i = 0` (`0 < nMeta, nCheck`) obeys
       `finrank(range M) ≤ nMeta - 1`, `finrank(range M) / nCheck < nMeta / nCheck`,
       `finrank(range M) / nCheck + finrank(ker M) / nCheck = 1`, and (for `nMeta ≤ nCheck`)
       unconstrained readout nullspace fraction `finrank(ker M) / nCheck > (nCheck - nMeta) / nCheck`.
    3. **General cross-complex dominance:** Whenever `M₁` satisfies zero column sum on `(c₁, v₁)`
       and `M₂` achieves connected rank `v₂ - 1` on `(c₂, v₂)` with `v₁ c₂ ≤ (v₂ - 1) c₁`,
       `finrank(range M₁) / c₁ < finrank(range M₂) / c₂`.
    4. **Instantiation on the three 4D cellular `𝔽₃` chain families:** Any zero-column-sum Davis
       `{5,3,3,5}` meta-check operator `(c = 60 m, v = m, m ≥ 1)` has ratio `< 1 / 60` (unconstrained
       nullspace `> 59 / 60`), whereas connected right-angled `{5,3,3,4}` (`c = 300 s, v = 75 s, s ≥ 4`)
       achieves `≥ 24 / 100 > 14 ×` the Davis ratio, and connected flat 4D `D_4` (`L ≥ 2`) achieves
       `≥ 15 / 192 > 4 ×` in `M_X` and `≥ 47 / 384 > 7 ×` in `M_Z`. -/
theorem thm_chdt_ldpc_metacheck_constraint_ratio_separation :
    (∀ (nData nCheck nMeta : ℕ)
      (H : (Fin nData → ZMod 3) →ₗ[ZMod 3] (Fin nCheck → ZMod 3))
      (M : (Fin nCheck → ZMod 3) →ₗ[ZMod 3] (Fin nMeta → ZMod 3)),
      M.comp H = 0 →
      Module.finrank (ZMod 3) (LinearMap.range M) +
          Module.finrank (ZMod 3) (LinearMap.ker M) = nCheck ∧
      LinearMap.range H ≤ LinearMap.ker M ∧
      Module.finrank (ZMod 3) (LinearMap.range M) +
          Module.finrank (ZMod 3) (LinearMap.range H) ≤ nCheck) ∧
    (∀ (nCheck nMeta : ℕ)
      (M : (Fin nCheck → ZMod 3) →ₗ[ZMod 3] (Fin nMeta → ZMod 3)),
      0 < nMeta → 0 < nCheck →
      (∀ s : Fin nCheck → ZMod 3, ∑ i : Fin nMeta, M s i = 0) →
      Module.finrank (ZMod 3) (LinearMap.range M) ≤ nMeta - 1 ∧
      (Module.finrank (ZMod 3) (LinearMap.range M) : ℝ) / (nCheck : ℝ) <
          (nMeta : ℝ) / (nCheck : ℝ) ∧
      (Module.finrank (ZMod 3) (LinearMap.range M) : ℝ) / (nCheck : ℝ) +
          (Module.finrank (ZMod 3) (LinearMap.ker M) : ℝ) / (nCheck : ℝ) = 1 ∧
      (nMeta ≤ nCheck →
        ((nCheck - nMeta : ℕ) : ℝ) / (nCheck : ℝ) <
          (Module.finrank (ZMod 3) (LinearMap.ker M) : ℝ) / (nCheck : ℝ))) ∧
    (∀ (c₁ v₁ c₂ v₂ : ℕ)
      (M₁ : (Fin c₁ → ZMod 3) →ₗ[ZMod 3] (Fin v₁ → ZMod 3))
      (M₂ : (Fin c₂ → ZMod 3) →ₗ[ZMod 3] (Fin v₂ → ZMod 3)),
      0 < v₁ → 0 < c₁ → 0 < c₂ →
      (∀ s : Fin c₁ → ZMod 3, ∑ i : Fin v₁, M₁ s i = 0) →
      Module.finrank (ZMod 3) (LinearMap.range M₂) = v₂ - 1 →
      v₁ * c₂ ≤ (v₂ - 1) * c₁ →
      (Module.finrank (ZMod 3) (LinearMap.range M₁) : ℝ) / (c₁ : ℝ) <
          (Module.finrank (ZMod 3) (LinearMap.range M₂) : ℝ) / (c₂ : ℝ)) ∧
    (∀ (m s L : ℕ)
      (MDavis : (Fin (60 * m) → ZMod 3) →ₗ[ZMod 3] (Fin m → ZMod 3))
      (MRA : (Fin (300 * s) → ZMod 3) →ₗ[ZMod 3] (Fin (75 * s) → ZMod 3))
      (MD4X : (Fin (12 * L ^ 4) → ZMod 3) →ₗ[ZMod 3] (Fin (L ^ 4) → ZMod 3))
      (MD4Z : (Fin (24 * L ^ 4) → ZMod 3) →ₗ[ZMod 3] (Fin (3 * L ^ 4) → ZMod 3)),
      1 ≤ m → 4 ≤ s → 2 ≤ L →
      (∀ v, ∑ i : Fin m, MDavis v i = 0) →
      Module.finrank (ZMod 3) (LinearMap.range MRA) = 75 * s - 1 →
      Module.finrank (ZMod 3) (LinearMap.range MD4X) = L ^ 4 - 1 →
      Module.finrank (ZMod 3) (LinearMap.range MD4Z) = 3 * L ^ 4 - 1 →
      (Module.finrank (ZMod 3) (LinearMap.range MDavis) : ℝ) / ((60 * m : ℕ) : ℝ) < (1 : ℝ) / 60 ∧
      (59 : ℝ) / 60 < (Module.finrank (ZMod 3) (LinearMap.ker MDavis) : ℝ) / ((60 * m : ℕ) : ℝ) ∧
      (24 : ℝ) / 100 ≤ (Module.finrank (ZMod 3) (LinearMap.range MRA) : ℝ) / ((300 * s : ℕ) : ℝ) ∧
      14 * ((Module.finrank (ZMod 3) (LinearMap.range MDavis) : ℝ) / ((60 * m : ℕ) : ℝ)) <
          (Module.finrank (ZMod 3) (LinearMap.range MRA) : ℝ) / ((300 * s : ℕ) : ℝ) ∧
      (15 : ℝ) / 192 ≤ (Module.finrank (ZMod 3) (LinearMap.range MD4X) : ℝ) / ((12 * L ^ 4 : ℕ) : ℝ) ∧
      4 * ((Module.finrank (ZMod 3) (LinearMap.range MDavis) : ℝ) / ((60 * m : ℕ) : ℝ)) <
          (Module.finrank (ZMod 3) (LinearMap.range MD4X) : ℝ) / ((12 * L ^ 4 : ℕ) : ℝ) ∧
      (47 : ℝ) / 384 ≤ (Module.finrank (ZMod 3) (LinearMap.range MD4Z) : ℝ) / ((24 * L ^ 4 : ℕ) : ℝ) ∧
      7 * ((Module.finrank (ZMod 3) (LinearMap.range MDavis) : ℝ) / ((60 * m : ℕ) : ℝ)) <
          (Module.finrank (ZMod 3) (LinearMap.range MD4Z) : ℝ) / ((24 * L ^ 4 : ℕ) : ℝ)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro nData nCheck nMeta H M hChain
    have hRN :
        Module.finrank (ZMod 3) (LinearMap.range M) +
            Module.finrank (ZMod 3) (LinearMap.ker M) = nCheck :=
      finrank_range_add_ker_zmod3 M
    have hSub : LinearMap.range H ≤ LinearMap.ker M := by
      rintro _ ⟨e, rfl⟩
      have h0 := LinearMap.congr_fun hChain e
      simpa [LinearMap.comp_apply] using h0
    have hCap :
        Module.finrank (ZMod 3) (LinearMap.range M) +
            Module.finrank (ZMod 3) (LinearMap.range H) ≤ nCheck := by
      have hMono := Submodule.finrank_mono hSub
      omega
    exact ⟨hRN, hSub, hCap⟩
  · intro nCheck nMeta M hMeta hCheck hCons
    have hRkLe : Module.finrank (ZMod 3) (LinearMap.range M) ≤ nMeta - 1 :=
      finrank_range_le_pred_of_zero_col_sum hMeta M hCons
    have hRN :
        Module.finrank (ZMod 3) (LinearMap.range M) +
            Module.finrank (ZMod 3) (LinearMap.ker M) = nCheck :=
      finrank_range_add_ker_zmod3 M
    have hCheckPos : (0 : ℝ) < (nCheck : ℝ) := Nat.cast_pos.mpr hCheck
    have hRkLt : (Module.finrank (ZMod 3) (LinearMap.range M) : ℝ) < (nMeta : ℝ) := by
      exact_mod_cast (by omega : Module.finrank (ZMod 3) (LinearMap.range M) < nMeta)
    have hRatioLt :
        (Module.finrank (ZMod 3) (LinearMap.range M) : ℝ) / (nCheck : ℝ) <
            (nMeta : ℝ) / (nCheck : ℝ) :=
      div_lt_div_of_pos_right hRkLt hCheckPos
    have hSumOne :
        (Module.finrank (ZMod 3) (LinearMap.range M) : ℝ) / (nCheck : ℝ) +
            (Module.finrank (ZMod 3) (LinearMap.ker M) : ℝ) / (nCheck : ℝ) = 1 := by
      rw [← add_div]
      have hCast :
          (Module.finrank (ZMod 3) (LinearMap.range M) : ℝ) +
              (Module.finrank (ZMod 3) (LinearMap.ker M) : ℝ) = (nCheck : ℝ) := by
        exact_mod_cast hRN
      rw [hCast, div_self (ne_of_gt hCheckPos)]
    refine ⟨hRkLe, hRatioLt, hSumOne, ?_⟩
    intro hLe
    have hNullGt : ((nCheck - nMeta : ℕ) : ℝ) < (Module.finrank (ZMod 3) (LinearMap.ker M) : ℝ) := by
      exact_mod_cast (by omega : nCheck - nMeta < Module.finrank (ZMod 3) (LinearMap.ker M))
    exact div_lt_div_of_pos_right hNullGt hCheckPos
  · intro c₁ v₁ c₂ v₂ M₁ M₂ hv₁ hc₁ hc₂ hCons₁ hRk₂ hDom
    have hRk₁ : Module.finrank (ZMod 3) (LinearMap.range M₁) ≤ v₁ - 1 :=
      finrank_range_le_pred_of_zero_col_sum hv₁ M₁ hCons₁
    have hc₁Pos : (0 : ℝ) < (c₁ : ℝ) := Nat.cast_pos.mpr hc₁
    have hc₂Pos : (0 : ℝ) < (c₂ : ℝ) := Nat.cast_pos.mpr hc₂
    have hStrictNat : Module.finrank (ZMod 3) (LinearMap.range M₁) * c₂ < (v₂ - 1) * c₁ := by
      have hLt1 : Module.finrank (ZMod 3) (LinearMap.range M₁) < v₁ := by omega
      have hLt2 : Module.finrank (ZMod 3) (LinearMap.range M₁) * c₂ < v₁ * c₂ :=
        Nat.mul_lt_mul_of_pos_right hLt1 hc₂
      omega
    rw [hRk₂, div_lt_div_iff₀ hc₁Pos hc₂Pos]
    exact_mod_cast hStrictNat
  · intro m s L MDavis MRA MD4X MD4Z hm hs hL hConsD hRkRA hRk4X hRk4Z
    have hmPos : 0 < m := by omega
    have hRkD : Module.finrank (ZMod 3) (LinearMap.range MDavis) ≤ m - 1 :=
      finrank_range_le_pred_of_zero_col_sum hmPos MDavis hConsD
    have hRND :
        Module.finrank (ZMod 3) (LinearMap.range MDavis) +
            Module.finrank (ZMod 3) (LinearMap.ker MDavis) = 60 * m :=
      finrank_range_add_ker_zmod3 MDavis
    have hmR : (0 : ℝ) < (m : ℝ) := Nat.cast_pos.mpr hmPos
    have hDenD : (0 : ℝ) < ((60 * m : ℕ) : ℝ) := by
      have : 0 < 60 * m := by omega
      exact Nat.cast_pos.mpr this
    have hRkDLt : (Module.finrank (ZMod 3) (LinearMap.range MDavis) : ℝ) < (m : ℝ) := by
      exact_mod_cast (by omega : Module.finrank (ZMod 3) (LinearMap.range MDavis) < m)
    have hDavisRatio :
        (Module.finrank (ZMod 3) (LinearMap.range MDavis) : ℝ) / ((60 * m : ℕ) : ℝ) < (1 : ℝ) / 60 := by
      rw [div_lt_div_iff₀ hDenD (by norm_num : (0 : ℝ) < 60)]
      push_cast
      linarith
    have hDavisNull :
        (59 : ℝ) / 60 < (Module.finrank (ZMod 3) (LinearMap.ker MDavis) : ℝ) / ((60 * m : ℕ) : ℝ) := by
      rw [div_lt_div_iff₀ (by norm_num : (0 : ℝ) < 60) hDenD]
      have hKerGt : 59 * m < Module.finrank (ZMod 3) (LinearMap.ker MDavis) := by omega
      have hKerGtR : (59 : ℝ) * (m : ℝ) < (Module.finrank (ZMod 3) (LinearMap.ker MDavis) : ℝ) := by
        exact_mod_cast hKerGt
      push_cast
      linarith
    have hsR : (4 : ℝ) ≤ (s : ℝ) := by exact_mod_cast hs
    have hDenRA : (0 : ℝ) < ((300 * s : ℕ) : ℝ) := by
      have : 0 < 300 * s := by omega
      exact Nat.cast_pos.mpr this
    have hSubRA : ((75 * s - 1 : ℕ) : ℝ) = 75 * (s : ℝ) - 1 := by
      have h1 : 1 ≤ 75 * s := by omega
      rw [Nat.cast_sub h1, Nat.cast_mul, Nat.cast_ofNat, Nat.cast_one]
    have hRAge :
        (24 : ℝ) / 100 ≤ (Module.finrank (ZMod 3) (LinearMap.range MRA) : ℝ) / ((300 * s : ℕ) : ℝ) := by
      rw [hRkRA, hSubRA, div_le_div_iff₀ (by norm_num : (0 : ℝ) < 100) hDenRA]
      push_cast
      linarith
    have hRAdom :
        14 * ((Module.finrank (ZMod 3) (LinearMap.range MDavis) : ℝ) / ((60 * m : ℕ) : ℝ)) <
            (Module.finrank (ZMod 3) (LinearMap.range MRA) : ℝ) / ((300 * s : ℕ) : ℝ) := by
      have : (14 : ℝ) * ((1 : ℝ) / 60) < (24 : ℝ) / 100 := by norm_num
      linarith
    have hL4 : 16 ≤ L ^ 4 := by
      have hL2 : 4 ≤ L ^ 2 := by nlinarith
      have : L ^ 4 = (L ^ 2) ^ 2 := by ring
      nlinarith
    have hL4R : (16 : ℝ) ≤ ((L ^ 4 : ℕ) : ℝ) := by exact_mod_cast hL4
    have hDen4X : (0 : ℝ) < ((12 * L ^ 4 : ℕ) : ℝ) := by
      have : 0 < 12 * L ^ 4 := by omega
      exact Nat.cast_pos.mpr this
    have hDen4Z : (0 : ℝ) < ((24 * L ^ 4 : ℕ) : ℝ) := by
      have : 0 < 24 * L ^ 4 := by omega
      exact Nat.cast_pos.mpr this
    have hSub4X : ((L ^ 4 - 1 : ℕ) : ℝ) = ((L ^ 4 : ℕ) : ℝ) - 1 := by
      have h1 : 1 ≤ L ^ 4 := by omega
      rw [Nat.cast_sub h1, Nat.cast_one]
    have hSub4Z : ((3 * L ^ 4 - 1 : ℕ) : ℝ) = 3 * ((L ^ 4 : ℕ) : ℝ) - 1 := by
      have h1 : 1 ≤ 3 * L ^ 4 := by omega
      rw [Nat.cast_sub h1, Nat.cast_mul, Nat.cast_ofNat, Nat.cast_one]
    have h4Xge :
        (15 : ℝ) / 192 ≤ (Module.finrank (ZMod 3) (LinearMap.range MD4X) : ℝ) / ((12 * L ^ 4 : ℕ) : ℝ) := by
      rw [hRk4X, hSub4X, div_le_div_iff₀ (by norm_num : (0 : ℝ) < 192) hDen4X]
      push_cast at hL4R ⊢
      linarith
    have h4Xdom :
        4 * ((Module.finrank (ZMod 3) (LinearMap.range MDavis) : ℝ) / ((60 * m : ℕ) : ℝ)) <
            (Module.finrank (ZMod 3) (LinearMap.range MD4X) : ℝ) / ((12 * L ^ 4 : ℕ) : ℝ) := by
      have : (4 : ℝ) * ((1 : ℝ) / 60) < (15 : ℝ) / 192 := by norm_num
      linarith
    have h4Zge :
        (47 : ℝ) / 384 ≤ (Module.finrank (ZMod 3) (LinearMap.range MD4Z) : ℝ) / ((24 * L ^ 4 : ℕ) : ℝ) := by
      rw [hRk4Z, hSub4Z, div_le_div_iff₀ (by norm_num : (0 : ℝ) < 384) hDen4Z]
      push_cast at hL4R ⊢
      linarith
    have h4Zdom :
        7 * ((Module.finrank (ZMod 3) (LinearMap.range MDavis) : ℝ) / ((60 * m : ℕ) : ℝ)) <
            (Module.finrank (ZMod 3) (LinearMap.range MD4Z) : ℝ) / ((24 * L ^ 4 : ℕ) : ℝ) := by
      have : (7 : ℝ) * ((1 : ℝ) / 60) < (47 : ℝ) / 384 := by norm_num
      linarith
    exact ⟨hDavisRatio, hDavisNull, hRAge, hRAdom, h4Xge, h4Xdom, h4Zge, h4Zdom⟩

end CompactHyperbolicDistanceAndThresholds
end Vibe

end
