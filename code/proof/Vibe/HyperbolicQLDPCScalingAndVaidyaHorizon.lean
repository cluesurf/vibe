module

public import Vibe.CuspGrowth
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecificLimits.Basic
public import Mathlib.Topology.Order.IntermediateValue

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Compact 4D Hyperbolic qLDPC Scaling and Coupled Outgoing-Vaidya Horizon

Scope: Exact group laws (left/right identity, associativity, left/right inverses), strict
non-commutativity, and universal involution-freeness for higher-order odd-order metabelian covers
`Z_p |x|_u Z_q` (`Z_31 |x|_5 Z_3`, `Z_37 |x|_10 Z_3`, `Z_43 |x|_6 Z_3`, `Z_31 |x|_2 Z_5`) and
odd-order Heisenberg covers `Heis(Z/qZ)` (`Heis(Z/5Z)` of order `125`), with cellular Euler
multiplicativity `chi_cover = |G| * chi_base` and the Davis rate floor. Also proves outgoing-Vaidya
conservation `M(u) + E_bath(u) = M(0)` from `HasDerivAt`, monotonicity under `L >= 0`, exact nullness
`g(k, k) = 0` of the ingoing radial null vector `k = d_u - (f_H / 2) d_r` with contraction
`G_{ab} k^a k^b = G_{uu} - f_H G_{ur} = -G^r_u`, and `G_{uu} = -2 M'(u) / r^2 = 8 pi T_{uu}`
positivity (`0 <= T_{uu} <-> M' <= 0`). Also proves exact Hayward lapse regular de Sitter core
(`f_H(0) = 1`, `f_H'(0) = 0`), subcritical horizon-free bound (`M < (3 sqrt 3 / 4) l_0`),
supercritical Three-Horizon Admissibility (`0 < l_0 < R_in < sqrt 3 l_0 < R_out < 2 M`), extremal
coalescence, `l_0 = 0` Schwarzschild reduction, global Kretschmann ceiling
`0 < K_H(M, l_0, r) <= 24 / l_0^4` vs `48 M^2 / r^6` divergence, and `{3,4,3,4}` geometric tail bound
`sum_{k >= 0} 1 / cuspShell(D_0 + k) <= (18 / 17) * 18^{-D_0}` via `Vibe.thm_unconditional_cusp_shell_exp`.
Does not prove: An asymptotic power-law distance theorem `d = Theta(n^alpha)` for finite covers
of the Davis 120-cell manifold, an infinite-volume circuit-level threshold theorem, dual-symmetric
LDPC meta-checks on compact hyperbolic 4-manifolds, a microscopic derivation of gravitational
collapse from unmodified bare `U`, or numerical RK4 integration inside Lean.

Machine-checked Lean `4.35.0` + Mathlib `v4.35.0` formalization of five unconditional headline
theorems paired with `code/compute/physics/hyperbolic-qldpc-vaidya-rust/` and
`test/verify/hyperbolic-qldpc-scaling-and-vaidya-horizon.ts`:

1. `Vibe.HyperbolicQLDPCScalingAndVaidyaHorizon.thm_hqvh_higher_order_covers_involution_free_and_euler_multiplicativity`
2. `Vibe.HyperbolicQLDPCScalingAndVaidyaHorizon.thm_hqvh_outgoing_vaidya_einstein_flux_conservation`
3. `Vibe.HyperbolicQLDPCScalingAndVaidyaHorizon.thm_hqvh_hayward_regular_core_critical_mass_and_schwarzschild_limit`
4. `Vibe.HyperbolicQLDPCScalingAndVaidyaHorizon.thm_hqvh_hayward_kretschmann_finiteness_vs_schwarzschild_blowup`
5. `Vibe.HyperbolicQLDPCScalingAndVaidyaHorizon.thm_hqvh_hyperbolic_bath_return_suppression_bound`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicQLDPCScalingAndVaidyaHorizon

/-! ## Section 1: Higher-Order Odd-Order Non-Abelian Covers and Euler Multiplicativity -/

/-- Element `(a, b) ∈ Z_p |x|_u Z_q`. -/
structure MetaElt (p q : ℕ) where
  a : Fin p
  b : Fin q
deriving DecidableEq

/-- Identity `(0, 0)` of `Z_p |x|_u Z_q`. -/
def metaOne {p q : ℕ} (hp : 0 < p) (hq : 0 < q) : MetaElt p q :=
  ⟨⟨0, hp⟩, ⟨0, hq⟩⟩

/-- Multiplication `(a1, b1) * (a2, b2) = ((a1 + u^b1 * a2) mod p, (b1 + b2) mod q)`. -/
def metaMul {p q : ℕ} (hp : 0 < p) (hq : 0 < q) (u : ℕ)
    (x y : MetaElt p q) : MetaElt p q :=
  ⟨⟨(x.a.val + u ^ x.b.val * y.a.val) % p, Nat.mod_lt _ hp⟩,
   ⟨(x.b.val + y.b.val) % q, Nat.mod_lt _ hq⟩⟩

/-- Inverse `( (p - (u^(q - b) * a) % p) % p, (q - b) % q )` in `Z_p |x|_u Z_q`. -/
def metaInv {p q : ℕ} (hp : 0 < p) (hq : 0 < q) (u : ℕ)
    (x : MetaElt p q) : MetaElt p q :=
  let bInv := (q - x.b.val) % q
  let aInv := (p - (u ^ bInv * x.a.val) % p) % p
  ⟨⟨aInv, Nat.mod_lt _ hp⟩, ⟨bInv, Nat.mod_lt _ hq⟩⟩

private theorem metaElt_ext {p q : ℕ} {x y : MetaElt p q}
    (ha : x.a.val = y.a.val) (hb : x.b.val = y.b.val) : x = y := by
  cases x; cases y; simp only [MetaElt.mk.injEq]
  exact ⟨Fin.ext ha, Fin.ext hb⟩

private theorem pow_mod_period {p q u : ℕ} (huq : u ^ q % p = 1 % p) (k : ℕ) :
    u ^ (k % q) % p = u ^ k % p := by
  have hDiv : k = q * (k / q) + k % q := (Nat.div_add_mod k q).symm
  have hStep : ∀ m : ℕ, (u ^ q) ^ m % p = 1 % p := by
    intro m
    induction m with
    | zero => simp
    | succ m ih =>
      rw [pow_succ, Nat.mul_mod, ih, huq, ← Nat.mul_mod, one_mul]
  conv_rhs => rw [hDiv, pow_add, pow_mul, Nat.mul_mod, hStep (k / q), ← Nat.mul_mod, one_mul]

private theorem meta_group_laws {p q u : ℕ}
    (hp : 2 < p) (hq : 2 < q) (hpOdd : p % 2 = 1) (hqOdd : q % 2 = 1)
    (huq : u ^ q % p = 1) (huNe : u % p ≠ 1) :
    let hp0 : 0 < p := by omega
    let hq0 : 0 < q := by omega
    (∀ x : MetaElt p q, metaMul hp0 hq0 u (metaOne hp0 hq0) x = x ∧
                         metaMul hp0 hq0 u x (metaOne hp0 hq0) = x) ∧
    (∀ x y z : MetaElt p q,
      metaMul hp0 hq0 u (metaMul hp0 hq0 u x y) z =
        metaMul hp0 hq0 u x (metaMul hp0 hq0 u y z)) ∧
    (∀ x : MetaElt p q,
      metaMul hp0 hq0 u (metaInv hp0 hq0 u x) x = metaOne hp0 hq0 ∧
      metaMul hp0 hq0 u x (metaInv hp0 hq0 u x) = metaOne hp0 hq0) ∧
    (metaMul hp0 hq0 u ⟨⟨1, by omega⟩, ⟨0, by omega⟩⟩ ⟨⟨0, by omega⟩, ⟨1, by omega⟩⟩ ≠
     metaMul hp0 hq0 u ⟨⟨0, by omega⟩, ⟨1, by omega⟩⟩ ⟨⟨1, by omega⟩, ⟨0, by omega⟩⟩) ∧
    (∀ x : MetaElt p q, metaMul hp0 hq0 u x x = metaOne hp0 hq0 → x = metaOne hp0 hq0) := by
  intro hp0 hq0
  have h1p : 1 % p = 1 := Nat.mod_eq_of_lt (by omega)
  have huq' : u ^ q % p = 1 % p := by rw [huq, h1p]
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro x
    constructor
    · apply metaElt_ext <;> dsimp [metaMul, metaOne]
      · simp [Nat.mod_eq_of_lt x.a.isLt]
      · simp [Nat.mod_eq_of_lt x.b.isLt]
    · apply metaElt_ext <;> dsimp [metaMul, metaOne]
      · simp [Nat.mod_eq_of_lt x.a.isLt]
      · simp [Nat.mod_eq_of_lt x.b.isLt]
  · intro x y z
    apply metaElt_ext <;> dsimp [metaMul]
    · have hPow : u ^ ((x.b.val + y.b.val) % q) % p = (u ^ x.b.val * u ^ y.b.val) % p := by
        rw [pow_mod_period huq' (x.b.val + y.b.val), pow_add]
      rw [Nat.add_mod, Nat.mod_mod, Nat.mul_mod, hPow, ← Nat.mul_mod, ← Nat.add_mod]
      rw [Nat.add_mod (x.a.val), Nat.mul_mod (u ^ x.b.val), Nat.mod_mod, ← Nat.mul_mod, ← Nat.add_mod]
      congr 1; ring
    · rw [Nat.add_mod, Nat.mod_mod, ← Nat.add_mod,
          Nat.add_mod (x.b.val), Nat.mod_mod, ← Nat.add_mod, Nat.add_assoc]
  · intro x
    have hSubMod : ((q - x.b.val) % q + x.b.val) % q = 0 := by
      have hxb := x.b.isLt
      by_cases h0 : x.b.val = 0
      · simp [h0]
      · have hlt : q - x.b.val < q := by omega
        rw [Nat.mod_eq_of_lt hlt, Nat.sub_add_cancel (by omega), Nat.mod_self]
    have hSubModR : (x.b.val + (q - x.b.val) % q) % q = 0 := by
      rw [Nat.add_comm]; exact hSubMod
    constructor
    · apply metaElt_ext <;> dsimp [metaMul, metaInv, metaOne]
      · set r := (u ^ ((q - x.b.val) % q) * x.a.val) % p
        have hrLt : r < p := Nat.mod_lt _ hp0
        rw [Nat.add_mod, Nat.mod_mod, ← Nat.add_mod]
        by_cases hr0 : r = 0
        · rw [hr0, Nat.sub_zero, Nat.add_mod, Nat.mod_self, Nat.zero_add, Nat.mod_mod]
          exact hr0
        · have hsubLt : p - r < p := by omega
          rw [Nat.add_mod, Nat.mod_eq_of_lt hsubLt]
          change ((p - r) + r) % p = 0
          rw [Nat.sub_add_cancel (by omega), Nat.mod_self]
      · exact hSubMod
    · apply metaElt_ext <;> dsimp [metaMul, metaInv, metaOne]
      · set bInv := (q - x.b.val) % q
        have hPow1 : (u ^ x.b.val * u ^ bInv) % p = 1 % p := by
          rw [← pow_add, ← pow_mod_period huq' (x.b.val + bInv), hSubModR, pow_zero]
        set r := (u ^ bInv * x.a.val) % p
        have hrLt : r < p := Nat.mod_lt _ hp0
        by_cases hr0 : r = 0
        · have hxa0 : x.a.val % p = 0 := by
            have hStep : (u ^ x.b.val * (u ^ bInv * x.a.val)) % p = 0 := by
              rw [Nat.mul_mod]
              change (u ^ x.b.val % p * r) % p = 0
              rw [hr0, Nat.mul_zero, Nat.zero_mod]
            have hStep2 : (u ^ x.b.val * (u ^ bInv * x.a.val)) % p = x.a.val % p := by
              rw [← Nat.mul_assoc, Nat.mul_mod, hPow1, ← Nat.mul_mod, one_mul]
            omega
          have haVal0 : x.a.val = 0 := by
            have := Nat.mod_eq_of_lt x.a.isLt; omega
          simp [haVal0, hr0]
        · have hsubLt : p - r < p := by omega
          have hGoal : (x.a.val + u ^ x.b.val * ((p - r) % p)) % p = 0 := by
            rw [Nat.mod_eq_of_lt hsubLt]
            have hMulAdd : (x.a.val + u ^ x.b.val * (p - r) + u ^ x.b.val * r) % p =
                           (x.a.val + u ^ x.b.val * p) % p := by
              have hEq : u ^ x.b.val * (p - r) + u ^ x.b.val * r = u ^ x.b.val * p := by
                rw [← Nat.mul_add, Nat.sub_add_cancel (by omega)]
              rw [Nat.add_assoc, hEq]
            have hUR : (u ^ x.b.val * r) % p = x.a.val % p := by
              rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod, ← Nat.mul_assoc,
                  Nat.mul_mod, hPow1, ← Nat.mul_mod, one_mul]
            have hLHS : (x.a.val + u ^ x.b.val * (p - r) + u ^ x.b.val * r) % p =
                        ((x.a.val + u ^ x.b.val * (p - r)) % p + x.a.val % p) % p := by
              rw [Nat.add_mod, hUR]
            have hRHS : (x.a.val + u ^ x.b.val * p) % p = x.a.val % p := by
              rw [Nat.add_mod, Nat.mul_mod_left, Nat.add_zero, Nat.mod_mod]
            have hComb : ((x.a.val + u ^ x.b.val * (p - r)) % p + x.a.val % p) % p = x.a.val % p := by
              omega
            set s := (x.a.val + u ^ x.b.val * (p - r)) % p
            set t := x.a.val % p
            have hsLt : s < p := Nat.mod_lt _ hp0
            have htLt : t < p := Nat.mod_lt _ hp0
            by_cases hst : s + t < p
            · rw [Nat.mod_eq_of_lt hst] at hComb; omega
            · have hMod : (s + t) % p = s + t - p := by
                have h1 : s + t = p + (s + t - p) := by omega
                have h2 : s + t - p < p := by omega
                conv_lhs => rw [h1, Nat.add_mod_left]
                exact Nat.mod_eq_of_lt h2
              rw [hMod] at hComb; omega
          exact hGoal
      · exact hSubModR
  · intro hEq
    have ha := congrArg (fun e : MetaElt p q => e.a.val) hEq
    dsimp [metaMul] at ha
    simp only [pow_one, zero_add, mul_one] at ha
    rw [h1p] at ha
    exact huNe ha.symm
  · intro x hx
    have hb := congrArg (fun e : MetaElt p q => e.b.val) hx
    have ha := congrArg (fun e : MetaElt p q => e.a.val) hx
    dsimp [metaMul, metaOne] at ha hb
    have hb0 : x.b.val = 0 := by
      have hxb := x.b.isLt
      by_cases hlt : x.b.val + x.b.val < q
      · rw [Nat.mod_eq_of_lt hlt] at hb; omega
      · have hMod : (x.b.val + x.b.val) % q = x.b.val + x.b.val - q := by
          have h1 : x.b.val + x.b.val = q + (x.b.val + x.b.val - q) := by omega
          have h2 : x.b.val + x.b.val - q < q := by omega
          conv_lhs => rw [h1, Nat.add_mod_left]
          exact Nat.mod_eq_of_lt h2
        rw [hMod] at hb; omega
    rw [hb0, pow_zero, one_mul] at ha
    have ha0 : x.a.val = 0 := by
      have hxa := x.a.isLt
      by_cases hlt : x.a.val + x.a.val < p
      · rw [Nat.mod_eq_of_lt hlt] at ha; omega
      · have hMod : (x.a.val + x.a.val) % p = x.a.val + x.a.val - p := by
          have h1 : x.a.val + x.a.val = p + (x.a.val + x.a.val - p) := by omega
          have h2 : x.a.val + x.a.val - p < p := by omega
          conv_lhs => rw [h1, Nat.add_mod_left]
          exact Nat.mod_eq_of_lt h2
        rw [hMod] at ha; omega
    exact metaElt_ext ha0 hb0

/-- Element `(x, y, z) ∈ Heis(Z/qZ)` of order `q^3`. -/
structure HeisElt (q : ℕ) where
  x : Fin q
  y : Fin q
  z : Fin q
deriving DecidableEq

/-- Identity `(0, 0, 0)` of `Heis(Z/qZ)`. -/
def heisOne {q : ℕ} (hq : 0 < q) : HeisElt q :=
  ⟨⟨0, hq⟩, ⟨0, hq⟩, ⟨0, hq⟩⟩

/-- Upper-triangular multiplication in `Heis(Z/qZ)`:
    `(x1, y1, z1) * (x2, y2, z2) = (x1 + x2, y1 + y2, z1 + z2 + x1 * y2) mod q`. -/
def heisMul {q : ℕ} (hq : 0 < q) (a b : HeisElt q) : HeisElt q :=
  ⟨⟨(a.x.val + b.x.val) % q, Nat.mod_lt _ hq⟩,
   ⟨(a.y.val + b.y.val) % q, Nat.mod_lt _ hq⟩,
   ⟨(a.z.val + b.z.val + a.x.val * b.y.val) % q, Nat.mod_lt _ hq⟩⟩

/-- Inverse `(-x, -y, x*y - z) mod q` in `Heis(Z/qZ)`. -/
def heisInv {q : ℕ} (hq : 0 < q) (a : HeisElt q) : HeisElt q :=
  ⟨⟨(q - a.x.val) % q, Nat.mod_lt _ hq⟩,
   ⟨(q - a.y.val) % q, Nat.mod_lt _ hq⟩,
   ⟨(a.x.val * a.y.val + (q - a.z.val)) % q, Nat.mod_lt _ hq⟩⟩

private theorem heisElt_ext {q : ℕ} {a b : HeisElt q}
    (hx : a.x.val = b.x.val) (hy : a.y.val = b.y.val) (hz : a.z.val = b.z.val) : a = b := by
  cases a; cases b; simp only [HeisElt.mk.injEq]
  exact ⟨Fin.ext hx, Fin.ext hy, Fin.ext hz⟩

private theorem mod_add_left_drop (a b q : ℕ) : (a % q + b) % q = (a + b) % q := by
  rw [Nat.add_mod, Nat.mod_mod, ← Nat.add_mod]

private theorem mod_add_right_drop (a b q : ℕ) : (a + b % q) % q = (a + b) % q := by
  rw [Nat.add_mod, Nat.mod_mod, ← Nat.add_mod]

private theorem mod_mul_left_drop (a b q : ℕ) : (a % q * b) % q = (a * b) % q := by
  rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]

private theorem mod_mul_right_drop (a b q : ℕ) : (a * (b % q)) % q = (a * b) % q := by
  rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]

private theorem heis_group_laws {q : ℕ} (hq : 2 < q) (hqOdd : q % 2 = 1) :
    let hq0 : 0 < q := by omega
    (∀ a : HeisElt q, heisMul hq0 (heisOne hq0) a = a ∧ heisMul hq0 a (heisOne hq0) = a) ∧
    (∀ a b c : HeisElt q,
      heisMul hq0 (heisMul hq0 a b) c = heisMul hq0 a (heisMul hq0 b c)) ∧
    (∀ a : HeisElt q,
      heisMul hq0 (heisInv hq0 a) a = heisOne hq0 ∧
      heisMul hq0 a (heisInv hq0 a) = heisOne hq0) ∧
    (heisMul hq0 ⟨⟨1, by omega⟩, ⟨0, by omega⟩, ⟨0, by omega⟩⟩
                 ⟨⟨0, by omega⟩, ⟨1, by omega⟩, ⟨0, by omega⟩⟩ ≠
     heisMul hq0 ⟨⟨0, by omega⟩, ⟨1, by omega⟩, ⟨0, by omega⟩⟩
                 ⟨⟨1, by omega⟩, ⟨0, by omega⟩, ⟨0, by omega⟩⟩) ∧
    (∀ a : HeisElt q, heisMul hq0 a a = heisOne hq0 → a = heisOne hq0) := by
  intro hq0
  have hModDouble : ∀ v : ℕ, v < q → (v + v) % q = 0 → v = 0 := by
    intro v hv h0
    by_cases hlt : v + v < q
    · rw [Nat.mod_eq_of_lt hlt] at h0; omega
    · have hMod : (v + v) % q = v + v - q := by
        have h1 : v + v = q + (v + v - q) := by omega
        have h2 : v + v - q < q := by omega
        conv_lhs => rw [h1, Nat.add_mod_left]
        exact Nat.mod_eq_of_lt h2
      rw [hMod] at h0; omega
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro a
    constructor
    · apply heisElt_ext <;> dsimp [heisMul, heisOne] <;>
        simp [Nat.mod_eq_of_lt a.x.isLt, Nat.mod_eq_of_lt a.y.isLt, Nat.mod_eq_of_lt a.z.isLt]
    · apply heisElt_ext <;> dsimp [heisMul, heisOne] <;>
        simp [Nat.mod_eq_of_lt a.x.isLt, Nat.mod_eq_of_lt a.y.isLt, Nat.mod_eq_of_lt a.z.isLt]
  · intro a b c
    apply heisElt_ext <;> dsimp [heisMul]
    · simp only [mod_add_left_drop, mod_add_right_drop, Nat.add_assoc]
    · simp only [mod_add_left_drop, mod_add_right_drop, Nat.add_assoc]
    · conv_lhs =>
        rw [Nat.add_assoc, mod_add_left_drop, ← Nat.add_assoc,
            ← mod_add_right_drop _ ((a.x.val + b.x.val) % q * c.y.val) q,
            mod_mul_left_drop, mod_add_right_drop]
      conv_rhs =>
        rw [Nat.add_assoc, ← mod_add_right_drop (a.z.val) _ q,
            mod_add_left_drop, mod_add_right_drop, ← Nat.add_assoc,
            ← mod_add_right_drop _ (a.x.val * ((b.y.val + c.y.val) % q)) q,
            mod_mul_right_drop, mod_add_right_drop]
      congr 1; ring
  · intro a
    have hSub : ∀ v : ℕ, v < q → (v + (q - v) % q) % q = 0 := by
      intro v hv
      by_cases h0 : v = 0
      · simp [h0]
      · rw [Nat.mod_eq_of_lt (by omega : q - v < q), Nat.add_sub_cancel' (by omega), Nat.mod_self]
    constructor
    · apply heisElt_ext <;> dsimp [heisMul, heisInv, heisOne]
      · rw [Nat.add_comm]; exact hSub a.x.val a.x.isLt
      · rw [Nat.add_comm]; exact hSub a.y.val a.y.isLt
      · have hzLt := a.z.isLt
        have hxLt := a.x.isLt
        by_cases hx0 : a.x.val = 0
        · rw [hx0, Nat.sub_zero, Nat.mod_self, zero_mul, zero_add, add_zero]
          rw [mod_add_left_drop, Nat.sub_add_cancel (le_of_lt hzLt), Nat.mod_self]
        · have hqx : q - a.x.val < q := by omega
          rw [Nat.mod_eq_of_lt hqx, Nat.add_assoc, mod_add_left_drop, ← Nat.add_assoc]
          have hEq : a.x.val * a.y.val + (q - a.z.val) + a.z.val + (q - a.x.val) * a.y.val =
                     q * (1 + a.y.val) := by
            have h1 : (q - a.z.val) + a.z.val = q := Nat.sub_add_cancel (le_of_lt hzLt)
            have h2 : a.x.val * a.y.val + (q - a.x.val) * a.y.val = q * a.y.val := by
              rw [← Nat.add_mul, Nat.add_sub_cancel' (le_of_lt hxLt)]
            calc a.x.val * a.y.val + (q - a.z.val) + a.z.val + (q - a.x.val) * a.y.val
                = ((q - a.z.val) + a.z.val) + (a.x.val * a.y.val + (q - a.x.val) * a.y.val) := by ring
              _ = q + q * a.y.val := by rw [h1, h2]
              _ = q * (1 + a.y.val) := by ring
          rw [hEq, Nat.mul_mod_right]
    · apply heisElt_ext <;> dsimp [heisMul, heisInv, heisOne]
      · exact hSub a.x.val a.x.isLt
      · exact hSub a.y.val a.y.isLt
      · have hzLt := a.z.isLt
        have hyLt := a.y.isLt
        by_cases hy0 : a.y.val = 0
        · rw [hy0, Nat.sub_zero, Nat.mod_self, mul_zero, zero_add, add_zero]
          rw [mod_add_right_drop, Nat.add_sub_cancel' (by omega), Nat.mod_self]
        · have hqy : q - a.y.val < q := by omega
          rw [Nat.mod_eq_of_lt hqy, Nat.add_assoc, ← mod_add_right_drop (a.z.val) _ q,
              mod_add_left_drop, mod_add_right_drop, ← Nat.add_assoc]
          have hEq : a.z.val + (a.x.val * a.y.val + (q - a.z.val)) + a.x.val * (q - a.y.val) =
                     q * (1 + a.x.val) := by
            have h1 : a.z.val + (q - a.z.val) = q := Nat.add_sub_cancel' (by omega)
            have h2 : a.x.val * a.y.val + a.x.val * (q - a.y.val) = a.x.val * q := by
              rw [← Nat.mul_add, Nat.add_sub_cancel' (by omega)]
            calc a.z.val + (a.x.val * a.y.val + (q - a.z.val)) + a.x.val * (q - a.y.val)
                = (a.z.val + (q - a.z.val)) + (a.x.val * a.y.val + a.x.val * (q - a.y.val)) := by ring
              _ = q + a.x.val * q := by rw [h1, h2]
              _ = q * (1 + a.x.val) := by ring
          rw [hEq, Nat.mul_mod_right]
  · intro hEq
    have hz := congrArg (fun e : HeisElt q => e.z.val) hEq
    dsimp [heisMul] at hz
    have h1 : (0 + 0 + 1 * 1) % q = 1 := Nat.mod_eq_of_lt (by omega)
    rw [h1] at hz
    simp at hz
  · intro a ha
    have hx := congrArg (fun e : HeisElt q => e.x.val) ha
    have hy := congrArg (fun e : HeisElt q => e.y.val) ha
    have hz := congrArg (fun e : HeisElt q => e.z.val) ha
    dsimp [heisMul, heisOne] at hx hy hz
    have hx0 := hModDouble a.x.val a.x.isLt hx
    have hy0 := hModDouble a.y.val a.y.isLt hy
    rw [hx0, zero_mul, add_zero] at hz
    have hz0 := hModDouble a.z.val a.z.isLt hz
    exact heisElt_ext hx0 hy0 hz0

/-- Euler characteristic of a 4D cellular complex with face vector `(f0, f1, f2, f3, f4)`. -/
def eulerChar4D (f0 f1 f2 f3 f4 : ℤ) : ℤ :=
  f0 - f1 + f2 - f3 + f4

/-- **Headline Theorem 1 (Higher-Order Non-Abelian Covers Involution-Freeness and Euler
    Multiplicativity):**
    Every odd-order metabelian group `Z_p |x|_u Z_q` (`p, q ≥ 3` odd, `u^q ≡ 1 mod p`,
    `u ≢ 1 mod p`) and every odd-order Heisenberg group `Heis(Z/qZ)` (`q ≥ 3` odd) satisfies
    exact group laws, strict non-commutativity, and universal involution-freeness (`g² = 1 → g = 1`).
    In particular, all five higher-order covers beyond `n = 8,208` (`Z_31 |x|_5 Z_3` of order `93`
    with `n = 13,392`, `Z_37 |x|_10 Z_3` of order `111` with `n = 15,984`, `Z_43 |x|_6 Z_3` of
    order `129` with `n = 18,576`, `Z_31 |x|_2 Z_5` of order `155` with `n = 22,320`, and
    `Heis(Z/5Z)` of order `125` with `n = 18,000`) are strictly non-abelian and involution-free. Moreover, any `m`-sheeted cellular
    cover scales the 4D Euler characteristic multiplicatively (`χ_cover = m χ_base`), giving
    `χ(M_Davis^(m)) = 26 m` and the exact Poincare-duality logical dimension floor
    `b₂ = 26 m + 2 b₁ - 2` (asymptotic rate `≥ 26 / 144 = 13 / 72`). -/
theorem thm_hqvh_higher_order_covers_involution_free_and_euler_multiplicativity :
    -- 1. Universal odd-order metabelian group laws (identity, associativity, left/right inverses),
    --    strict non-commutativity, and universal involution-freeness
    (∀ p q u : ℕ, (hp : 2 < p) → (hq : 2 < q) → p % 2 = 1 → q % 2 = 1 →
      u ^ q % p = 1 → u % p ≠ 1 →
      let hp0 : 0 < p := by omega
      let hq0 : 0 < q := by omega
      (∀ x : MetaElt p q, metaMul hp0 hq0 u (metaOne hp0 hq0) x = x ∧
                           metaMul hp0 hq0 u x (metaOne hp0 hq0) = x) ∧
      (∀ x y z : MetaElt p q,
        metaMul hp0 hq0 u (metaMul hp0 hq0 u x y) z =
          metaMul hp0 hq0 u x (metaMul hp0 hq0 u y z)) ∧
      (∀ x : MetaElt p q,
        metaMul hp0 hq0 u (metaInv hp0 hq0 u x) x = metaOne hp0 hq0 ∧
        metaMul hp0 hq0 u x (metaInv hp0 hq0 u x) = metaOne hp0 hq0) ∧
      (metaMul hp0 hq0 u ⟨⟨1, by omega⟩, ⟨0, by omega⟩⟩ ⟨⟨0, by omega⟩, ⟨1, by omega⟩⟩ ≠
       metaMul hp0 hq0 u ⟨⟨0, by omega⟩, ⟨1, by omega⟩⟩ ⟨⟨1, by omega⟩, ⟨0, by omega⟩⟩) ∧
      (∀ x : MetaElt p q,
        metaMul hp0 hq0 u x x = metaOne hp0 hq0 → x = metaOne hp0 hq0)) ∧
    -- 2. Universal odd-order Heisenberg group laws (identity, associativity, left/right inverses),
    --    strict non-commutativity, and universal involution-freeness
    (∀ q : ℕ, (hq : 2 < q) → q % 2 = 1 →
      let hq0 : 0 < q := by omega
      (∀ a : HeisElt q, heisMul hq0 (heisOne hq0) a = a ∧
                        heisMul hq0 a (heisOne hq0) = a) ∧
      (∀ a b c : HeisElt q,
        heisMul hq0 (heisMul hq0 a b) c = heisMul hq0 a (heisMul hq0 b c)) ∧
      (∀ a : HeisElt q,
        heisMul hq0 (heisInv hq0 a) a = heisOne hq0 ∧
        heisMul hq0 a (heisInv hq0 a) = heisOne hq0) ∧
      (heisMul hq0 ⟨⟨1, by omega⟩, ⟨0, by omega⟩, ⟨0, by omega⟩⟩
                   ⟨⟨0, by omega⟩, ⟨1, by omega⟩, ⟨0, by omega⟩⟩ ≠
       heisMul hq0 ⟨⟨0, by omega⟩, ⟨1, by omega⟩, ⟨0, by omega⟩⟩
                   ⟨⟨1, by omega⟩, ⟨0, by omega⟩, ⟨0, by omega⟩⟩) ∧
      (∀ a : HeisElt q,
        heisMul hq0 a a = heisOne hq0 → a = heisOne hq0)) ∧
    -- 3. Explicit non-abelian involution-free instantiation on all five covers beyond n = 8,208
    ((∀ x : MetaElt 31 3, metaMul (by decide) (by decide) 5 x x = metaOne (by decide) (by decide) →
        x = metaOne (by decide) (by decide)) ∧
     (∀ x : MetaElt 37 3, metaMul (by decide) (by decide) 10 x x = metaOne (by decide) (by decide) →
        x = metaOne (by decide) (by decide)) ∧
     (∀ x : MetaElt 43 3, metaMul (by decide) (by decide) 6 x x = metaOne (by decide) (by decide) →
        x = metaOne (by decide) (by decide)) ∧
     (∀ x : MetaElt 31 5, metaMul (by decide) (by decide) 2 x x = metaOne (by decide) (by decide) →
        x = metaOne (by decide) (by decide)) ∧
     (∀ a : HeisElt 5, heisMul (by decide) a a = heisOne (by decide) → a = heisOne (by decide)) ∧
     (93 * 144 = 13392 ∧ 111 * 144 = 15984 ∧ 129 * 144 = 18576 ∧
      125 * 144 = 18000 ∧ 155 * 144 = 22320)) ∧
    -- 4. Exact cellular Euler characteristic multiplicativity and Davis Poincare rate bound
    (∀ m f0 f1 f2 f3 f4 : ℤ,
      eulerChar4D (m * f0) (m * f1) (m * f2) (m * f3) (m * f4) = m * eulerChar4D f0 f1 f2 f3 f4) ∧
    (∀ m b1 b2 : ℤ,
      1 - b1 + b2 - b1 + 1 = eulerChar4D (m * 1) (m * 60) (m * 144) (m * 60) (m * 1) →
      b2 = 26 * m + 2 * b1 - 2 ∧ (0 ≤ b1 → b2 ≥ 26 * m - 2)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro p q u hp hq hpOdd hqOdd huq huNe
    exact meta_group_laws hp hq hpOdd hqOdd huq huNe
  · intro q hq hqOdd
    exact heis_group_laws hq hqOdd
  · refine ⟨(meta_group_laws (p := 31) (q := 3) (u := 5) (by decide) (by decide) (by decide) (by decide) (by decide) (by decide)).2.2.2.2,
            (meta_group_laws (p := 37) (q := 3) (u := 10) (by decide) (by decide) (by decide) (by decide) (by decide) (by decide)).2.2.2.2,
            (meta_group_laws (p := 43) (q := 3) (u := 6) (by decide) (by decide) (by decide) (by decide) (by decide) (by decide)).2.2.2.2,
            (meta_group_laws (p := 31) (q := 5) (u := 2) (by decide) (by decide) (by decide) (by decide) (by decide) (by decide)).2.2.2.2,
            (heis_group_laws (q := 5) (by decide) (by decide)).2.2.2.2,
            by norm_num⟩
  · intro m f0 f1 f2 f3 f4
    unfold eulerChar4D; ring
  · intro m b1 b2 hEuler
    unfold eulerChar4D at hEuler
    exact ⟨by linarith, fun hb1 => by linarith⟩

/-! ## Section 2: Outgoing-Vaidya Einstein Flux Conservation and Null Energy Positivity -/

/-- Outgoing-Vaidya Einstein tensor component `G_{uu} = -2 M'(u) / r²` in `(u, r, θ, φ)`
    retarded Eddington-Finkelstein coordinates (`ds² = -(1 - 2 M(u)/r) du² - 2 du dr + r² dΩ²`). -/
noncomputable def vaidyaGuu (M' r : ℝ) : ℝ :=
  -(2 * M') / r ^ 2

/-- Outgoing-Vaidya null radiation stress-energy component `T_{uu} = -M'(u) / (4 π r²)`. -/
noncomputable def vaidyaTuu (M' r : ℝ) : ℝ :=
  -M' / (4 * Real.pi * r ^ 2)

/-- Radial-sector retarded Eddington-Finkelstein bilinear metric contraction
    `g_{αβ} v^α w^β = -f v^u w^u - v^u w^r - v^r w^u` for `ds² = -f du² - 2 du dr + r² dΩ²`. -/
noncomputable def efRadialMetricBilin (f : ℝ) (v w : ℝ × ℝ) : ℝ :=
  -f * v.1 * w.1 - v.1 * w.2 - v.2 * w.1

/-- Ingoing radial null vector `k = ∂_u - (f / 2) ∂_r` in retarded Eddington-Finkelstein
    coordinates (`k^u = 1`, `k^r = -f / 2`). -/
noncomputable def efIngoingNullVec (f : ℝ) : ℝ × ℝ :=
  (1, -f / 2)

/-- Outgoing radial null vector `l = ∂_r` in retarded Eddington-Finkelstein coordinates
    (`l^u = 0`, `l^r = 1`). -/
noncomputable def efOutgoingNullVec : ℝ × ℝ :=
  (0, 1)

/-- Regularized Hayward-Vaidya null Einstein projection
    `G_{αβ} k^α k^β = G_{uu} - f_H G_{ur} = -G^r_u = (-2 r⁴ M') / (r³ + 2 M l₀²)²`
    along the ingoing radial null vector `k = ∂_u - (f_H / 2) ∂_r`
    (`g_{αβ} k^α k^β = -f_H - 2 (-f_H / 2) = 0`, reducing identically to `G_{uu}` at `l₀ = 0`). -/
noncomputable def haywardNullFlux (M M' l0 r : ℝ) : ℝ :=
  -(2 * r ^ 4 * M') / (r ^ 3 + 2 * M * l0 ^ 2) ^ 2

/-- **Headline Theorem 2 (Exact Outgoing-Vaidya Einstein Flux Conservation and Positivity):**
    Whenever the dynamical horizon mass `M(u)` and outgoing bath energy `E_bath(u)` satisfy the
    coupled flux ODEs `M'(u) = -L(u)` and `E_bath'(u) = L(u)` with `E_bath(0) = 0`:
    1. Exact total-energy conservation `M(u) + E_bath(u) = M(0)` holds identically for all `u : ℝ`.
    2. Whenever `L(s) ≥ 0` everywhere, `M` is monotonically non-increasing and `E_bath` is
       monotonically non-decreasing.
    3. Exact outgoing-Vaidya Einstein equation `G_{uu} = 8 π T_{uu}` holds for every `r > 0`,
       with exact null-energy positivity equivalence `0 ≤ T_{uu} ↔ M' ≤ 0` and strict radiation
       flux equivalence `0 < T_{uu} ↔ M' < 0`.
    4. The ingoing radial vector `k = ∂_u - (f_H / 2) ∂_r` and outgoing radial vector `l = ∂_r`
       satisfy exact retarded Eddington-Finkelstein nullness `g(k, k) = 0`, `g(l, l) = 0`,
       normalization `g(l, k) = -1`, and Einstein contraction `G_{αβ} k^α k^β = G_{uu} - f_H G_{ur}`
       (using `G_{rr} = 0`).
    5. The regularized Hayward-Vaidya null flux reduces identically to `vaidyaGuu` at `l₀ = 0`
       and preserves the exact sign equivalence `0 ≤ haywardNullFlux M M' l0 r ↔ M' ≤ 0` for all
       `r > 0` and `M ≥ 0`. -/
theorem thm_hqvh_outgoing_vaidya_einstein_flux_conservation :
    (∀ (M E_bath L : ℝ → ℝ),
      E_bath 0 = 0 →
      (∀ s : ℝ, HasDerivAt M (-L s) s) →
      (∀ s : ℝ, HasDerivAt E_bath (L s) s) →
      (∀ u : ℝ, M u + E_bath u = M 0) ∧
      ((∀ s : ℝ, 0 ≤ L s) →
        (∀ u₁ u₂ : ℝ, u₁ ≤ u₂ → M u₂ ≤ M u₁ ∧ E_bath u₁ ≤ E_bath u₂))) ∧
    (∀ M' r : ℝ, 0 < r →
      vaidyaGuu M' r = 8 * Real.pi * vaidyaTuu M' r ∧
      (0 ≤ vaidyaTuu M' r ↔ M' ≤ 0) ∧
      (0 < vaidyaTuu M' r ↔ M' < 0)) ∧
    (∀ f G_uu G_ur : ℝ,
      let k := efIngoingNullVec f
      let l := efOutgoingNullVec
      efRadialMetricBilin f k k = 0 ∧
      efRadialMetricBilin f l l = 0 ∧
      efRadialMetricBilin f l k = -1 ∧
      G_uu * k.1 ^ 2 + 2 * G_ur * k.1 * k.2 = G_uu - f * G_ur) ∧
    (∀ M M' l0 r : ℝ, 0 ≤ M → 0 < r →
      haywardNullFlux M M' 0 r = vaidyaGuu M' r ∧
      (0 ≤ haywardNullFlux M M' l0 r ↔ M' ≤ 0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro M E_bath L hE0 hDM hDE
    have hTotalDeriv : ∀ s : ℝ, deriv (fun t => M t + E_bath t) s = 0 := by
      intro s
      have hSum := (hDM s).add (hDE s)
      rw [neg_add_cancel] at hSum
      exact hSum.deriv
    have hTotalConst : ∀ u : ℝ, M u + E_bath u = M 0 := by
      intro u
      have hEq := is_const_of_deriv_eq_zero
        (fun s => ((hDM s).add (hDE s)).differentiableAt) hTotalDeriv u 0
      simpa [hE0] using hEq
    refine ⟨hTotalConst, ?_⟩
    intro hLpos u₁ u₂ hu
    have hELe : E_bath u₁ ≤ E_bath u₂ := by
      have hFence := image_le_of_deriv_right_le_deriv_boundary
        (f := fun _ : ℝ => E_bath u₁) (f' := fun _ : ℝ => (0 : ℝ))
        (B := E_bath) (B' := L) (a := u₁) (b := u₂)
        continuousOn_const
        (fun x _ => hasDerivWithinAt_const x (Set.Ici x) (E_bath u₁))
        le_rfl
        (fun s _ => (hDE s).continuousAt.continuousWithinAt)
        (fun s _ => (hDE s).hasDerivWithinAt)
        (fun s _ => hLpos s)
      exact hFence ⟨hu, le_rfl⟩
    have hMLe : M u₂ ≤ M u₁ := by
      have h1 := hTotalConst u₁
      have h2 := hTotalConst u₂
      linarith
    exact ⟨hMLe, hELe⟩
  · intro M' r hr
    have hPi : 0 < Real.pi := Real.pi_pos
    have hDen : 0 < 4 * Real.pi * r ^ 2 := by positivity
    refine ⟨?_, ?_, ?_⟩
    · unfold vaidyaGuu vaidyaTuu
      field_simp [ne_of_gt hr, ne_of_gt hPi]
      ring
    · unfold vaidyaTuu
      rw [div_nonneg_iff]
      constructor
      · intro h
        rcases h with ⟨hNum, _⟩ | ⟨_, hNeg⟩
        · linarith
        · linarith
      · intro hM'
        exact Or.inl ⟨by linarith, le_of_lt hDen⟩
    · unfold vaidyaTuu
      rw [div_pos_iff]
      constructor
      · intro h
        rcases h with ⟨hNum, _⟩ | ⟨_, hNeg⟩
        · linarith
        · linarith
      · intro hM'
        exact Or.inl ⟨by linarith, hDen⟩
  · intro f G_uu G_ur
    dsimp [efRadialMetricBilin, efIngoingNullVec, efOutgoingNullVec]
    refine ⟨by ring, by ring, by ring, by ring⟩
  · intro M M' l0 r hM hr
    have hDenPos : 0 < (r ^ 3 + 2 * M * l0 ^ 2) ^ 2 := by positivity
    refine ⟨?_, ?_⟩
    · unfold haywardNullFlux vaidyaGuu
      have hr0 : r ≠ 0 := ne_of_gt hr
      field_simp [hr0]
      ring
    · unfold haywardNullFlux
      rw [div_nonneg_iff]
      have hr4 : 0 < 2 * r ^ 4 := by positivity
      constructor
      · intro h
        rcases h with ⟨hNum, _⟩ | ⟨_, hNeg⟩
        · nlinarith
        · linarith
      · intro hM'
        exact Or.inl ⟨by nlinarith, le_of_lt hDenPos⟩

/-! ## Section 3: Hayward Regular Black-Hole Lapse, Critical Mass, and Horizon Disappearance -/

/-- Hayward regular black-hole lapse `f_H(M, l₀, r) = 1 - 2 M r² / (r³ + 2 M l₀²)`. -/
noncomputable def haywardLapse (M l0 r : ℝ) : ℝ :=
  1 - (2 * M * r ^ 2) / (r ^ 3 + 2 * M * l0 ^ 2)

/-- Exact Hayward extremal critical mass `M_crit = (3 √3 / 4) l₀`. -/
noncomputable def haywardCritMass (l0 : ℝ) : ℝ :=
  (3 * Real.sqrt 3 / 4) * l0

/-- Exact algebraic cubic AM-GM identity governing the Hayward horizon discriminant:
    `4 (A + B)³ - 27 A² B = (A - 2 B)² (4 A + B) ≥ 0` for all `A, B ≥ 0`. -/
private theorem cubic_am_gm_identity (A B : ℝ) :
    4 * (A + B) ^ 3 - 27 * A ^ 2 * B = (A - 2 * B) ^ 2 * (4 * A + B) := by
  ring

/-- **Headline Theorem 3 (Hayward Regular Core, Critical Extremal Mass, Three-Horizon
    Admissibility, and Schwarzschild Reduction):**
    For every `M > 0` and Planckian core length `l₀ > 0`:
    1. Exact regular de Sitter core: `f_H(M, l₀, 0) = 1` AND `f_H'(M, l₀, 0) = 0`.
    2. Subcritical complete horizon disappearance without naked singularity:
       whenever `M < M_crit = (3 √3 / 4) l₀`, `f_H(M, l₀, r) > 0` strictly for ALL `r ≥ 0`.
    3. Exact extremal coalescence: at `M = M_crit`, `f_H(M_crit, l₀, √3 l₀) = 0` and
       `f_H(M_crit, l₀, r) ≥ 0` for all `r ≥ 0`.
    4. Supercritical Three-Horizon Admissibility: whenever `M_crit < M`, there exist exact inner
       and outer trapping-horizon radii `R_in, R_out` with `f_H(R_in) = 0`, `f_H(R_out) = 0`, and
       `0 < l₀ < R_in < √3 l₀ < R_out < 2 M`.
    5. Exact Schwarzschild reduction: at `l₀ = 0`, `f_H(M, 0, r) = 1 - 2 M / r` for all `r > 0`. -/
theorem thm_hqvh_hayward_regular_core_critical_mass_and_schwarzschild_limit :
    (∀ M l0 : ℝ, 0 < M → 0 < l0 →
      haywardLapse M l0 0 = 1 ∧ HasDerivAt (haywardLapse M l0) 0 0) ∧
    (∀ M l0 : ℝ, 0 < M → 0 < l0 → M < haywardCritMass l0 →
      ∀ r : ℝ, 0 ≤ r → 0 < haywardLapse M l0 r) ∧
    (∀ l0 : ℝ, 0 < l0 →
      haywardLapse (haywardCritMass l0) l0 (Real.sqrt 3 * l0) = 0 ∧
      ∀ r : ℝ, 0 ≤ r → 0 ≤ haywardLapse (haywardCritMass l0) l0 r) ∧
    (∀ M l0 : ℝ, 0 < M → 0 < l0 → haywardCritMass l0 < M →
      ∃ R_in R_out : ℝ,
        haywardLapse M l0 R_in = 0 ∧
        haywardLapse M l0 R_out = 0 ∧
        0 < l0 ∧ l0 < R_in ∧ R_in < Real.sqrt 3 * l0 ∧
        Real.sqrt 3 * l0 < R_out ∧ R_out < 2 * M) ∧
    (∀ M r : ℝ, 0 < r → haywardLapse M 0 r = 1 - 2 * M / r) := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hS3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · -- 1. Regular de Sitter core: f_H(0) = 1 and f_H'(0) = 0
    intro M l0 hM hl0
    have hBPos : 0 < 2 * M * l0 ^ 2 := by positivity
    have hBNe : (0 : ℝ) ^ 3 + 2 * M * l0 ^ 2 ≠ 0 := by
      simp [ne_of_gt hBPos]
    refine ⟨?_, ?_⟩
    · unfold haywardLapse; simp
    · unfold haywardLapse
      have hNum : HasDerivAt (fun r : ℝ => 2 * M * r ^ 2) 0 0 := by
        have h1 : HasDerivAt (fun r : ℝ => r ^ 2) ((2 : ℕ) * (0 : ℝ) ^ (2 - 1)) 0 :=
          hasDerivAt_pow 2 0
        have h2 := h1.const_mul (2 * M)
        simpa using h2
      have hDen : HasDerivAt (fun r : ℝ => r ^ 3 + 2 * M * l0 ^ 2) 0 0 := by
        have h1 : HasDerivAt (fun r : ℝ => r ^ 3) ((3 : ℕ) * (0 : ℝ) ^ (3 - 1)) 0 :=
          hasDerivAt_pow 3 0
        have h2 := h1.add_const (2 * M * l0 ^ 2)
        simpa using h2
      have hDiv : HasDerivAt (fun r : ℝ => (2 * M * r ^ 2) / (r ^ 3 + 2 * M * l0 ^ 2)) 0 0 := by
        have h := hNum.fun_div hDen hBNe
        simpa using h
      have hSub := hDiv.const_sub 1
      simpa using hSub
  · -- 2. Subcritical M < M_crit => f_H(r) > 0 for all r >= 0
    intro M l0 hM hl0 hSub r hr
    unfold haywardLapse
    have hDenPos : 0 < r ^ 3 + 2 * M * l0 ^ 2 := by positivity
    rw [sub_pos, div_lt_one hDenPos]
    by_cases hr0 : r = 0
    · rw [hr0]; norm_num; positivity
    · have hrPos : 0 < r := lt_of_le_of_ne hr (Ne.symm hr0)
      have h16M2 : 16 * M ^ 2 < 27 * l0 ^ 2 := by
        unfold haywardCritMass at hSub
        have hMul : 4 * M < 3 * Real.sqrt 3 * l0 := by linarith
        have hSq : (4 * M) ^ 2 < (3 * Real.sqrt 3 * l0) ^ 2 := by nlinarith
        have hRHS : (3 * Real.sqrt 3 * l0) ^ 2 = 27 * l0 ^ 2 := by
          calc (3 * Real.sqrt 3 * l0) ^ 2 = 9 * Real.sqrt 3 ^ 2 * l0 ^ 2 := by ring
            _ = 9 * 3 * l0 ^ 2 := by rw [hSq3]
            _ = 27 * l0 ^ 2 := by ring
        nlinarith
      set A := r ^ 3
      set B := 2 * M * l0 ^ 2
      have hAPos : 0 < A := by positivity
      have hBPos : 0 < B := by positivity
      have hCube : (2 * M * r ^ 2) ^ 3 < (A + B) ^ 3 := by
        have hAmGm : 27 * A ^ 2 * B ≤ 4 * (A + B) ^ 3 := by
          have hId := cubic_am_gm_identity A B
          have hNN : 0 ≤ (A - 2 * B) ^ 2 * (4 * A + B) := by positivity
          linarith
        have hStrict : 4 * (2 * M * r ^ 2) ^ 3 < 27 * A ^ 2 * B := by
          have hL : 4 * (2 * M * r ^ 2) ^ 3 = 2 * M * r ^ 6 * (16 * M ^ 2) := by ring
          have hR : 27 * A ^ 2 * B = 2 * M * r ^ 6 * (27 * l0 ^ 2) := by
            simp only [A, B]; ring
          rw [hL, hR]
          have hPref : 0 < 2 * M * r ^ 6 := by positivity
          exact mul_lt_mul_of_pos_left h16M2 hPref
        linarith
      by_contra hNotLt
      have hGe : A + B ≤ 2 * M * r ^ 2 := le_of_not_gt hNotLt
      have hPowGe : (A + B) ^ 3 ≤ (2 * M * r ^ 2) ^ 3 :=
        pow_le_pow_left₀ (le_of_lt hDenPos) hGe 3
      linarith
  · -- 3. Extremal coalescence at M = M_crit
    intro l0 hl0
    set Mc := haywardCritMass l0
    have hMcPos : 0 < Mc := by unfold Mc haywardCritMass; positivity
    have h16Eq : 16 * Mc ^ 2 = 27 * l0 ^ 2 := by
      unfold Mc haywardCritMass
      calc 16 * ((3 * Real.sqrt 3 / 4) * l0) ^ 2 = 9 * Real.sqrt 3 ^ 2 * l0 ^ 2 := by ring
        _ = 9 * 3 * l0 ^ 2 := by rw [hSq3]
        _ = 27 * l0 ^ 2 := by ring
    refine ⟨?_, ?_⟩
    · unfold haywardLapse
      have hDenPos : 0 < (Real.sqrt 3 * l0) ^ 3 + 2 * Mc * l0 ^ 2 := by positivity
      rw [sub_eq_zero, eq_div_iff (ne_of_gt hDenPos), one_mul]
      unfold Mc haywardCritMass
      calc (Real.sqrt 3 * l0) ^ 3 + 2 * (3 * Real.sqrt 3 / 4 * l0) * l0 ^ 2
          = (Real.sqrt 3 ^ 2 * Real.sqrt 3 + 3 / 2 * Real.sqrt 3) * l0 ^ 3 := by ring
        _ = (3 * Real.sqrt 3 + 3 / 2 * Real.sqrt 3) * l0 ^ 3 := by rw [hSq3]
        _ = 2 * (3 * Real.sqrt 3 / 4 * l0) * (3 * l0 ^ 2) := by ring
        _ = 2 * (3 * Real.sqrt 3 / 4 * l0) * (Real.sqrt 3 ^ 2 * l0 ^ 2) := by rw [hSq3]
        _ = 2 * (3 * Real.sqrt 3 / 4 * l0) * (Real.sqrt 3 * l0) ^ 2 := by ring
    · intro r hr
      unfold haywardLapse
      have hDenPos : 0 < r ^ 3 + 2 * Mc * l0 ^ 2 := by positivity
      rw [sub_nonneg, div_le_one hDenPos]
      set A := r ^ 3
      set B := 2 * Mc * l0 ^ 2
      have hCube : (2 * Mc * r ^ 2) ^ 3 ≤ (A + B) ^ 3 := by
        have hAmGm : 27 * A ^ 2 * B ≤ 4 * (A + B) ^ 3 := by
          have hId := cubic_am_gm_identity A B
          have hNN : 0 ≤ (A - 2 * B) ^ 2 * (4 * A + B) := by
            have hA0 : 0 ≤ A := by positivity
            have hB0 : 0 ≤ B := by positivity
            positivity
          linarith
        have hEq : 4 * (2 * Mc * r ^ 2) ^ 3 = 27 * A ^ 2 * B := by
          calc 4 * (2 * Mc * r ^ 2) ^ 3 = 2 * Mc * r ^ 6 * (16 * Mc ^ 2) := by ring
            _ = 2 * Mc * r ^ 6 * (27 * l0 ^ 2) := by rw [h16Eq]
            _ = 27 * A ^ 2 * B := by simp only [A, B]; ring
        linarith
      by_contra hNotLe
      have hGt : A + B < 2 * Mc * r ^ 2 := lt_of_not_ge hNotLe
      have hPowGt : (A + B) ^ 3 < (2 * Mc * r ^ 2) ^ 3 :=
        pow_lt_pow_left₀ hGt (le_of_lt hDenPos) (by decide)
      linarith
  · -- 4. Supercritical M > M_crit => Three-Horizon Admissibility via IVT
    intro M l0 hM hl0 hSup
    have hS3Gt1 : (1 : ℝ) < Real.sqrt 3 := by nlinarith
    have hl0LtS3 : l0 < Real.sqrt 3 * l0 := by nlinarith
    have hS3Lt2M : Real.sqrt 3 * l0 < 2 * M := by
      unfold haywardCritMass at hSup
      nlinarith
    have hCont : ContinuousOn (haywardLapse M l0) (Set.Icc l0 (2 * M)) := by
      unfold haywardLapse
      refine continuousOn_const.sub (ContinuousOn.div ?_ ?_ ?_)
      · exact continuousOn_const.mul (continuousOn_pow 2)
      · exact (continuousOn_pow 3).add continuousOn_const
      · intro r hr
        have hrPos : 0 < r := lt_of_lt_of_le hl0 hr.1
        exact ne_of_gt (by positivity : 0 < r ^ 3 + 2 * M * l0 ^ 2)
    have hAtL0 : 0 < haywardLapse M l0 l0 := by
      unfold haywardLapse
      have hDen : 0 < l0 ^ 3 + 2 * M * l0 ^ 2 := by positivity
      rw [sub_pos, div_lt_one hDen]
      have hCube : 0 < l0 ^ 3 := by positivity
      linarith
    have hAtS3 : haywardLapse M l0 (Real.sqrt 3 * l0) < 0 := by
      unfold haywardLapse
      have hDen : 0 < (Real.sqrt 3 * l0) ^ 3 + 2 * M * l0 ^ 2 := by positivity
      rw [sub_neg, one_lt_div hDen]
      have hL : (Real.sqrt 3 * l0) ^ 3 = 3 * Real.sqrt 3 * l0 ^ 3 := by
        calc (Real.sqrt 3 * l0) ^ 3 = Real.sqrt 3 ^ 2 * Real.sqrt 3 * l0 ^ 3 := by ring
          _ = 3 * Real.sqrt 3 * l0 ^ 3 := by rw [hSq3]
      have hR : 2 * M * (Real.sqrt 3 * l0) ^ 2 = 6 * M * l0 ^ 2 := by
        calc 2 * M * (Real.sqrt 3 * l0) ^ 2 = 2 * M * Real.sqrt 3 ^ 2 * l0 ^ 2 := by ring
          _ = 2 * M * 3 * l0 ^ 2 := by rw [hSq3]
          _ = 6 * M * l0 ^ 2 := by ring
      rw [hL, hR]
      unfold haywardCritMass at hSup
      have hl02 : 0 < l0 ^ 2 := by positivity
      nlinarith
    have hAt2M : 0 < haywardLapse M l0 (2 * M) := by
      unfold haywardLapse
      have hDen : 0 < (2 * M) ^ 3 + 2 * M * l0 ^ 2 := by positivity
      rw [sub_pos, div_lt_one hDen]
      have hB : 0 < 2 * M * l0 ^ 2 := by positivity
      have hEq : (2 * M) ^ 3 = 2 * M * (2 * M) ^ 2 := by ring
      linarith
    -- Inner horizon R_in ∈ (l0, √3 l0)
    have hCont1 : ContinuousOn (haywardLapse M l0) (Set.Icc l0 (Real.sqrt 3 * l0)) :=
      hCont.mono (Set.Icc_subset_Icc_right (le_of_lt hS3Lt2M))
    obtain ⟨R_in, hRinMem, hRinZero⟩ :=
      intermediate_value_Icc' (le_of_lt hl0LtS3) hCont1 ⟨le_of_lt hAtS3, le_of_lt hAtL0⟩
    -- Outer horizon R_out ∈ (√3 l0, 2 M)
    have hCont2 : ContinuousOn (haywardLapse M l0) (Set.Icc (Real.sqrt 3 * l0) (2 * M)) :=
      hCont.mono (Set.Icc_subset_Icc_left (le_of_lt hl0LtS3))
    obtain ⟨R_out, hRoutMem, hRoutZero⟩ :=
      intermediate_value_Icc (le_of_lt hS3Lt2M) hCont2 ⟨le_of_lt hAtS3, le_of_lt hAt2M⟩
    have hRinGt : l0 < R_in := lt_of_le_of_ne hRinMem.1 (fun h => by rw [← h] at hRinZero; linarith)
    have hRinLt : R_in < Real.sqrt 3 * l0 :=
      lt_of_le_of_ne hRinMem.2 (fun h => by rw [h] at hRinZero; linarith)
    have hRoutGt : Real.sqrt 3 * l0 < R_out :=
      lt_of_le_of_ne hRoutMem.1 (fun h => by rw [← h] at hRoutZero; linarith)
    have hRoutLt : R_out < 2 * M :=
      lt_of_le_of_ne hRoutMem.2 (fun h => by rw [h] at hRoutZero; linarith)
    exact ⟨R_in, R_out, hRinZero, hRoutZero, hl0, hRinGt, hRinLt, hRoutGt, hRoutLt⟩
  · -- 5. Exact l0 = 0 Schwarzschild reduction
    intro M r hr
    unfold haywardLapse
    have hr0 : r ≠ 0 := ne_of_gt hr
    field_simp [hr0]
    ring

/-! ## Section 4: Exact Hayward Kretschmann Global Finiteness vs Schwarzschild Blowup -/

/-- Exact static-slice Kretschmann scalar `K_H(M, l₀, r) = R_{μνρσ} R^{μνρσ}` of the Hayward
    regular black-hole metric, written in terms of `x = r³` and `b = 2 M l₀²`. -/
noncomputable def haywardKretschmann (M l0 r : ℝ) : ℝ :=
  let x := r ^ 3
  let b := 2 * M * l0 ^ 2
  48 * M ^ 2 * (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4) /
    (x + b) ^ 6

/-- **Headline Theorem 4 (Exact Hayward Kretschmann Global Finiteness vs Schwarzschild Blowup):**
    1. Exact de Sitter core curvature: `K_H(M, l₀, 0) = 24 / l₀⁴` for every `M > 0, l₀ > 0`
       (independent of the black-hole mass `M` throughout full evaporation).
    2. Global uniform curvature ceiling: `0 < K_H(M, l₀, r) ≤ 24 / l₀⁴` for ALL `r ≥ 0`,
       `M > 0`, and `l₀ > 0`.
    3. Exact singular Schwarzschild reduction: at `l₀ = 0`, `K_H(M, 0, r) = 48 M² / r⁶` for
       every `r > 0`, diverging above every real bound `B` as `r → 0⁺`. -/
theorem thm_hqvh_hayward_kretschmann_finiteness_vs_schwarzschild_blowup :
    (∀ M l0 : ℝ, 0 < M → 0 < l0 → haywardKretschmann M l0 0 = 24 / l0 ^ 4) ∧
    (∀ M l0 r : ℝ, 0 < M → 0 < l0 → 0 ≤ r →
      0 < haywardKretschmann M l0 r ∧ haywardKretschmann M l0 r ≤ 24 / l0 ^ 4) ∧
    (∀ M r : ℝ, 0 < r → haywardKretschmann M 0 r = 48 * M ^ 2 / r ^ 6) ∧
    (∀ M B : ℝ, 0 < M → ∃ r : ℝ, 0 < r ∧ B < haywardKretschmann M 0 r) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · -- 1. K_H(M, l0, 0) = 24 / l0^4
    intro M l0 hM hl0
    unfold haywardKretschmann
    have hM0 : M ≠ 0 := ne_of_gt hM
    have hl0' : l0 ≠ 0 := ne_of_gt hl0
    field_simp [hM0, hl0']
    ring
  · -- 2. Global uniform bound 0 < K_H(M, l0, r) <= 24 / l0^4
    intro M l0 r hM hl0 hr
    unfold haywardKretschmann
    set x := r ^ 3
    set b := 2 * M * l0 ^ 2
    have hx : 0 ≤ x := by positivity
    have hb : 0 < b := by positivity
    have hDen : 0 < (x + b) ^ 6 := by positivity
    have hPolyPos : 0 < x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4 := by
      have hSOS :
          x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4 =
          (x ^ 2 - 2 * x * b) ^ 2 + (x * b - b ^ 2) ^ 2 + 13 * x ^ 2 * b ^ 2 + b ^ 4 := by ring
      rw [hSOS]
      have hb4 : 0 < b ^ 4 := by positivity
      have hRest : 0 ≤ (x ^ 2 - 2 * x * b) ^ 2 + (x * b - b ^ 2) ^ 2 + 13 * x ^ 2 * b ^ 2 := by
        positivity
      linarith
    refine ⟨by positivity, ?_⟩
    have hl04 : 0 < l0 ^ 4 := by positivity
    rw [div_le_div_iff₀ hDen hl04]
    have hGap :
        24 * (x + b) ^ 6 -
          48 * M ^ 2 * (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4) *
            l0 ^ 4 =
        12 * (2 * x ^ 6 + 12 * x ^ 5 * b + 29 * x ^ 4 * b ^ 2 +
              44 * x ^ 3 * b ^ 3 + 12 * x ^ 2 * b ^ 4 + 14 * x * b ^ 5) := by
      have h48 : 48 * M ^ 2 * l0 ^ 4 = 12 * b ^ 2 := by simp only [b]; ring
      calc 24 * (x + b) ^ 6 -
            48 * M ^ 2 * (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4) *
              l0 ^ 4
          = 24 * (x + b) ^ 6 -
            (48 * M ^ 2 * l0 ^ 4) *
              (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4) := by ring
        _ = 24 * (x + b) ^ 6 -
            12 * b ^ 2 *
              (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4) := by
              rw [h48]
        _ = 12 * (2 * x ^ 6 + 12 * x ^ 5 * b + 29 * x ^ 4 * b ^ 2 +
              44 * x ^ 3 * b ^ 3 + 12 * x ^ 2 * b ^ 4 + 14 * x * b ^ 5) := by ring
    have hNN : 0 ≤ 12 * (2 * x ^ 6 + 12 * x ^ 5 * b + 29 * x ^ 4 * b ^ 2 +
                         44 * x ^ 3 * b ^ 3 + 12 * x ^ 2 * b ^ 4 + 14 * x * b ^ 5) := by
      positivity
    linarith
  · -- 3. Exact Schwarzschild l0 = 0 reduction
    intro M r hr
    unfold haywardKretschmann
    have hr0 : r ≠ 0 := ne_of_gt hr
    field_simp [hr0]
    ring
  · -- 4. Unbounded Schwarzschild blowup as r -> 0+
    intro M B hM
    set C := max B 0 + 1
    have hCPos : 0 < C := by
      have : 0 ≤ max B 0 := le_max_right B 0
      linarith
    have hBC : B < C := by
      have : B ≤ max B 0 := le_max_left B 0
      linarith
    set r := min 1 (M / C)
    have hrPos : 0 < r := lt_min zero_lt_one (div_pos hM hCPos)
    have hrLe1 : r ≤ 1 := min_le_left _ _
    have hrLeMC : r ≤ M / C := min_le_right _ _
    refine ⟨r, hrPos, ?_⟩
    have hRed : haywardKretschmann M 0 r = 48 * M ^ 2 / r ^ 6 := by
      unfold haywardKretschmann
      have hr0 : r ≠ 0 := ne_of_gt hrPos
      field_simp [hr0]
      ring
    rw [hRed, lt_div_iff₀ (by positivity : 0 < r ^ 6)]
    have hr6Le : r ^ 6 ≤ r := by
      have h1 : r ^ 5 ≤ 1 := pow_le_one₀ (le_of_lt hrPos) hrLe1
      calc r ^ 6 = r ^ 5 * r := by ring
        _ ≤ 1 * r := mul_le_mul_of_nonneg_right h1 (le_of_lt hrPos)
        _ = r := one_mul r
    have hCrLeM : C * r ≤ M := by
      have h1 := mul_le_mul_of_nonneg_left hrLeMC (le_of_lt hCPos)
      rwa [mul_div_cancel₀ _ (ne_of_gt hCPos)] at h1
    have hM2 : M ^ 2 ≥ C * r * M := by nlinarith
    have hC2 : C * r ^ 6 ≤ M := by
      calc C * r ^ 6 ≤ C * r := mul_le_mul_of_nonneg_left hr6Le (le_of_lt hCPos)
        _ ≤ M := hCrLeM
    have hBr6 : B * r ^ 6 < C * r ^ 6 := mul_lt_mul_of_pos_right hBC (by positivity)
    have hC6 : C * r ^ 6 ≤ C * r := mul_le_mul_of_nonneg_left hr6Le (le_of_lt hCPos)
    have h1 : C * r ^ 6 * C ≤ M * C := mul_le_mul_of_nonneg_right hC2 (le_of_lt hCPos)
    have hMle48 : C * r ^ 6 < 48 * M ^ 2 := by
      have hr2Le : r ^ 2 ≤ (M / C) ^ 2 := sq_le_sq' (by linarith) hrLeMC
      have hr6Le2 : r ^ 6 ≤ r ^ 2 := by
        have h4 : r ^ 4 ≤ 1 := pow_le_one₀ (le_of_lt hrPos) hrLe1
        calc r ^ 6 = r ^ 4 * r ^ 2 := by ring
          _ ≤ 1 * r ^ 2 := mul_le_mul_of_nonneg_right h4 (by positivity)
          _ = r ^ 2 := one_mul _
      have hCr2 : C ^ 2 * r ^ 6 ≤ M ^ 2 := by
        have h1' : C ^ 2 * r ^ 6 ≤ C ^ 2 * (M / C) ^ 2 :=
          mul_le_mul_of_nonneg_left (le_trans hr6Le2 hr2Le) (by positivity)
        have hEq' : C ^ 2 * (M / C) ^ 2 = M ^ 2 := by
          field_simp [ne_of_gt hCPos]
        linarith
      have hCge1 : (1 : ℝ) ≤ C := by
        have : 0 ≤ max B 0 := le_max_right B 0
        linarith
      have hCLeC2 : C ≤ C ^ 2 := by nlinarith
      have hCrLeC2r : C * r ^ 6 ≤ C ^ 2 * r ^ 6 :=
        mul_le_mul_of_nonneg_right hCLeC2 (by positivity)
      nlinarith
    linarith

/-! ## Section 5: `{3,4,3,4}` Hyperbolic Bath Return-Suppression Tail Bound -/

/-- **Headline Theorem 5 (Exact `{3,4,3,4}` Hyperbolic Bath Return-Suppression Coupling Bound):**
    Directly bridging to `Vibe.thm_unconditional_cusp_shell_exp` (`cuspShell D ≥ 18^D`):
    1. Every shell `D` dilutes isotropic single-dock return weight by `1 / cuspShell D ≤ 18^{-D}`.
    2. Exact infinite geometric tail sum from depth `D₀`:
       `HasSum (fun k => (1 / 18 : ℝ) ^ (D₀ + k)) ((18 / 17 : ℝ) * (1 / 18 : ℝ) ^ D₀)`.
    3. The cumulative return-weight series across all `{3,4,3,4}` shells `D ≥ D₀` is summable and
       strictly bounded by `∑' k, 1 / cuspShell (D₀ + k) ≤ (18 / 17) * 18^{-D₀}`.
    4. For every tolerance `ε > 0`, there exists a bath depth `D₀` whose entire cumulative tail
       backflow bound is strictly below `ε`.
    Note that `Vibe.cuspShell D ≥ 18^D` bounds parabolic horosphere cusp shells (`1, 18, 330, 6034`)
    and strictly lower-bounds the simulated spherical Coxeter ball shells (`1, 24, 456, 8376`). -/
theorem thm_hqvh_hyperbolic_bath_return_suppression_bound :
    (∀ D : ℕ, (1 : ℝ) / (Vibe.cuspShell D : ℝ) ≤ ((1 : ℝ) / 18) ^ D) ∧
    (∀ D0 : ℕ,
      HasSum (fun k : ℕ => ((1 : ℝ) / 18) ^ (D0 + k))
             ((18 / 17 : ℝ) * ((1 : ℝ) / 18) ^ D0)) ∧
    (∀ D0 : ℕ,
      Summable (fun k : ℕ => (1 : ℝ) / (Vibe.cuspShell (D0 + k) : ℝ)) ∧
      (∑' k : ℕ, (1 : ℝ) / (Vibe.cuspShell (D0 + k) : ℝ)) ≤
        (18 / 17 : ℝ) * ((1 : ℝ) / 18) ^ D0) ∧
    (∀ ε : ℝ, 0 < ε →
      ∃ D0 : ℕ,
        (∑' k : ℕ, (1 : ℝ) / (Vibe.cuspShell (D0 + k) : ℝ)) < ε) := by
  have hShellBound : ∀ D : ℕ, (1 : ℝ) / (Vibe.cuspShell D : ℝ) ≤ ((1 : ℝ) / 18) ^ D := by
    intro D
    have hNat : 18 ^ D ≤ Vibe.cuspShell D := Vibe.thm_unconditional_cusp_shell_exp D
    have h18Pos : (0 : ℝ) < (18 : ℝ) ^ D := by positivity
    have hCast : ((18 : ℝ) ^ D) ≤ (Vibe.cuspShell D : ℝ) := by
      exact_mod_cast hNat
    calc (1 : ℝ) / (Vibe.cuspShell D : ℝ)
        ≤ (1 : ℝ) / ((18 : ℝ) ^ D) := one_div_le_one_div_of_le h18Pos hCast
      _ = ((1 : ℝ) / 18) ^ D := by rw [one_div_pow]
  have hGeomTail : ∀ D0 : ℕ,
      HasSum (fun k : ℕ => ((1 : ℝ) / 18) ^ (D0 + k))
             ((18 / 17 : ℝ) * ((1 : ℝ) / 18) ^ D0) := by
    intro D0
    have hBase : HasSum (fun k : ℕ => ((1 : ℝ) / 18) ^ k) ((1 - (1 : ℝ) / 18)⁻¹) :=
      hasSum_geometric_of_lt_one (by norm_num) (by norm_num)
    have hScaled := hBase.mul_left (((1 : ℝ) / 18) ^ D0)
    have hFn : (fun k : ℕ => ((1 : ℝ) / 18) ^ D0 * ((1 : ℝ) / 18) ^ k) =
               (fun k : ℕ => ((1 : ℝ) / 18) ^ (D0 + k)) := by
      funext k; rw [← pow_add]
    have hVal : ((1 : ℝ) / 18) ^ D0 * (1 - (1 : ℝ) / 18)⁻¹ =
                (18 / 17 : ℝ) * ((1 : ℝ) / 18) ^ D0 := by ring
    rw [hFn, hVal] at hScaled
    exact hScaled
  have hCuspTail : ∀ D0 : ℕ,
      Summable (fun k : ℕ => (1 : ℝ) / (Vibe.cuspShell (D0 + k) : ℝ)) ∧
      (∑' k : ℕ, (1 : ℝ) / (Vibe.cuspShell (D0 + k) : ℝ)) ≤
        (18 / 17 : ℝ) * ((1 : ℝ) / 18) ^ D0 := by
    intro D0
    have hG := hGeomTail D0
    have hSumm : Summable (fun k : ℕ => (1 : ℝ) / (Vibe.cuspShell (D0 + k) : ℝ)) :=
      Summable.of_nonneg_of_le
        (fun k => by positivity)
        (fun k => hShellBound (D0 + k))
        hG.summable
    have hLe : (∑' k : ℕ, (1 : ℝ) / (Vibe.cuspShell (D0 + k) : ℝ)) ≤
               (∑' k : ℕ, ((1 : ℝ) / 18) ^ (D0 + k)) :=
      hSumm.tsum_le_tsum (fun k => hShellBound (D0 + k)) hG.summable
    rw [hG.tsum_eq] at hLe
    exact ⟨hSumm, hLe⟩
  refine ⟨hShellBound, hGeomTail, hCuspTail, ?_⟩
  intro ε hε
  obtain ⟨D0, hD0⟩ := exists_pow_lt_of_lt_one (show 0 < (17 / 18 : ℝ) * ε by positivity)
    (show ((1 : ℝ) / 18) < 1 by norm_num)
  refine ⟨D0, ?_⟩
  have hBound := (hCuspTail D0).2
  have hStrict : (18 / 17 : ℝ) * ((1 : ℝ) / 18) ^ D0 < ε := by linarith
  exact lt_of_le_of_lt hBound hStrict

end HyperbolicQLDPCScalingAndVaidyaHorizon
end Vibe

end
