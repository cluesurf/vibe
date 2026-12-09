module

public import Vibe.Algebra
public import Vibe.CuspGrowth
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Chained Hyperbolic Associative Memory and Pure-Integer Tropical Attractors

Scope: Exact constructive foundations of variable-width multi-dock chained ternary records over
three disjoint 8-trit 16-cell banks (`3^16 = 43,046,721` object IDs closing the `3^8 = 6,561`
single-dock cap across full `B_4` (`162,049`) and sparse `B_5` (`2,962,393`)), pure-integer
discrete tropical `O^+(4,1; Z)` hyperbolic dense associative memory with universal infinite-mesh
Voronoi margin (`2 B(p, p) = -2` vs `2 B(p, q) <= -6` for all distinct `{3,4,3,4}` cell centers),
monotone integer Lyapunov descent, exact 1-step Voronoi capture, pure-integer Pythagorean boost
preservation, hetero-associative temporal sequence playback with 2-step context disambiguation
contrasted against the order-1 shared-node ambiguity obstruction, exact `B_4`/`B_5` Cartier-Foata
volume and hop-latency dominance over flat 2D NEWS, 3D cubic, and 4D `D_4` grids, and exact
3-register Bennett reversible chained CAM bijectivity contrasted against the unitary isometry
no-attractor obstruction.
Does not prove: A microscopic emergent renormalization derivation of dissipative tropical or
Krotov basins from bare unitary `{3,4,3,4}` scattering, asymptotic Shannon noisy-channel coding
rates beyond discrete Voronoi packing, WebGPU hardware driver timing or silicon power budgets, or
circumventing the `Omega(N^{1/3})` 3D Euclidean wire-length lower bound when laying out a negatively
curved graph in flat 3D physical space.

Machine-checked Lean `4.35.0` + Mathlib `v4.35.0` formalization of five unconditional public
headline theorems paired with `code/compute/chained-hyperbolic-associative-memory.ts`,
`code/compute/physics/chained-hyperbolic-asc-rust/`, and
`test/verify/chained-hyperbolic-associative-memory.ts`:

1. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_chained_record_injectivity_and_b4_capacity`
2. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_tropical_lorentz_voronoi_separation_and_descent`
3. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_hetero_associative_sequence_uniqueness_and_context_split`
4. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_b5_hyperbolic_volume_dominance_over_d4`
5. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_bennett_chained_cam_vs_unitary_no_attractor`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ChainedHyperbolicAssociativeMemory

open Matrix

/-! ## Section 1: Multi-Dock 16-Trit Chained Ternary Records and `B_4`/`B_5` Capacity -/

/-- Exact cumulative `{3,4,3,4}` Coxeter ball volume `|B_R| = sum_{r=0}^R |∂B_r|`. -/
def ballVol3434 (R : ℕ) : ℕ :=
  ∑ r ∈ Finset.range (R + 1), Vibe.ballShell r

private theorem ballShell_5_val : Vibe.ballShell 5 = 2800344 := by
  have hInit := Vibe.thm_foata_exact_initial_values.1
  obtain ⟨_, _, h2, h3, h4⟩ := hInit
  have hRec5 := (Vibe.thm_foata_cubic_recurrence.1 1).1
  rw [h2, h3, h4] at hRec5
  set b5 : ℕ := Vibe.ballShell 5
  change b5 + 51 * 8376 = 21 * 153192 + 23 * 456 at hRec5
  omega

private theorem ballVol3434_4_val : ballVol3434 4 = 162049 := by
  have hInit := Vibe.thm_foata_exact_initial_values.1
  obtain ⟨h0, h1, h2, h3, h4⟩ := hInit
  unfold ballVol3434
  simp only [Finset.sum_range_succ, Finset.range_zero, Finset.sum_empty, Nat.zero_add,
             h0, h1, h2, h3, h4]

private theorem ballVol3434_5_val : ballVol3434 5 = 2962393 := by
  have hStep : ballVol3434 5 = ballVol3434 4 + Vibe.ballShell 5 := by
    unfold ballVol3434
    exact Finset.sum_range_succ Vibe.ballShell 5
  rw [hStep, ballVol3434_4_val, ballShell_5_val]

/-- Exact 8-trit 16-cell bank radix (`3 ^ 8 = 6,561`). -/
def bankRadix : ℕ := 3 ^ 8

/-- Exact 16-trit two-bank object-ID capacity (`3 ^ 16 = 43,046,721`). -/
def objectIdCapacity : ℕ := 3 ^ 16

/-- Exact 24-trit three-bank dock capacity (`3 ^ 24 = 282,429,536,481`). -/
def dockStateCapacity : ℕ := 3 ^ 24

/-- Encode a 16-trit object ID into Bank 0 (`obj_lo`) and Bank 1 (`obj_hi`). -/
def encodeObjBanks (id : Fin objectIdCapacity) : Fin bankRadix × Fin bankRadix :=
  (⟨id.val % bankRadix, Nat.mod_lt _ (by decide)⟩,
   ⟨id.val / bankRadix, by
     have h : id.val < 3 ^ 16 := id.isLt
     change id.val / (3 ^ 8) < 3 ^ 8
     omega⟩)

/-- Decode Bank 0 (`obj_lo`) and Bank 1 (`obj_hi`) back into a 16-trit object ID. -/
def decodeObjBanks (banks : Fin bankRadix × Fin bankRadix) : Fin objectIdCapacity :=
  ⟨banks.1.val + bankRadix * banks.2.val, by
    have h1 : banks.1.val < 3 ^ 8 := banks.1.isLt
    have h2 : banks.2.val < 3 ^ 8 := banks.2.isLt
    change banks.1.val + (3 ^ 8) * banks.2.val < 3 ^ 16
    omega⟩

/-- Pack a 16-trit object ID, 2-trit attribute slot, and 6-trit payload value into a 24-trit dock word. -/
def encodeRecord24 (id : Fin objectIdCapacity) (attr : Fin 9) (val : Fin 729) :
    Fin dockStateCapacity :=
  let b := encodeObjBanks id
  let bank2 : ℕ := attr.val + 9 * val.val
  ⟨b.1.val + bankRadix * b.2.val + objectIdCapacity * bank2, by
    have h1 : b.1.val < 3 ^ 8 := b.1.isLt
    have h2 : b.2.val < 3 ^ 8 := b.2.isLt
    have ha : attr.val < 9 := attr.isLt
    have hv : val.val < 729 := val.isLt
    change b.1.val + (3 ^ 8) * b.2.val + (3 ^ 16) * (attr.val + 9 * val.val) < 3 ^ 24
    omega⟩

/-- Decode a 24-trit dock word into `(object_id_16, attr_2, val_6)`. -/
def decodeRecord24 (w : Fin dockStateCapacity) :
    Fin objectIdCapacity × Fin 9 × Fin 729 :=
  let idNat := w.val % objectIdCapacity
  let bank2 := w.val / objectIdCapacity
  (⟨idNat, Nat.mod_lt _ (by decide)⟩,
   ⟨bank2 % 9, Nat.mod_lt _ (by decide)⟩,
   ⟨bank2 / 9, by
     have hw : w.val < 3 ^ 24 := w.isLt
     change (w.val / (3 ^ 16)) / 9 < 729
     omega⟩)

/-- **Headline Theorem 1 (`thm_cham_chained_record_injectivity_and_b4_capacity`):**
    1. Exact two-bank 16-trit object-ID bijection (`decodeObjBanks ∘ encodeObjBanks = id`,
       `encodeObjBanks ∘ decodeObjBanks = id`, hence strict injectivity across all `3^16` IDs).
    2. Exact 24-trit three-bank record bijection (`decodeRecord24 (encodeRecord24 id attr val) =
       (id, attr, val)`, hence strict injectivity across `3^16 × 3^2 × 3^6 = 3^24` states).
    3. Exact capacity dominance directly bridging `ballVol3434` from `Vibe.CuspGrowth`:
       `bankRadix = 6,561 < 54,016` (legacy 8-trit cap fails to fill `B_4`),
       `3 * 54,016 + 1 = ballVol3434 4 = 162,049` (full `100%` `B_4` packing with `54,017`
       distinct objects), and `ballVol3434 4 < ballVol3434 5 < objectIdCapacity = 43,046,721`
       (16-trit chained IDs strictly exceed both `|B_4|` and `|B_5|` with zero collisions). -/
theorem thm_cham_chained_record_injectivity_and_b4_capacity :
    (∀ id : Fin objectIdCapacity, decodeObjBanks (encodeObjBanks id) = id) ∧
    (∀ p : Fin bankRadix × Fin bankRadix, encodeObjBanks (decodeObjBanks p) = p) ∧
    (∀ id1 id2 : Fin objectIdCapacity, encodeObjBanks id1 = encodeObjBanks id2 → id1 = id2) ∧
    (∀ (id : Fin objectIdCapacity) (attr : Fin 9) (val : Fin 729),
      decodeRecord24 (encodeRecord24 id attr val) = (id, attr, val)) ∧
    (bankRadix = 6561 ∧
     objectIdCapacity = 43046721 ∧
     dockStateCapacity = 282429536481 ∧
     bankRadix < 54016 ∧
     3 * 54016 + 1 = ballVol3434 4 ∧
     ballVol3434 4 < ballVol3434 5 ∧
     ballVol3434 5 < objectIdCapacity) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro id
    apply Fin.ext
    change id.val % bankRadix + bankRadix * (id.val / bankRadix) = id.val
    have hDiv := Nat.div_add_mod id.val bankRadix
    omega
  · intro ⟨b0, b1⟩
    apply Prod.ext <;> apply Fin.ext
    · change (b0.val + bankRadix * b1.val) % bankRadix = b0.val
      have h0 := b0.isLt
      rw [Nat.add_mul_mod_self_left, Nat.mod_eq_of_lt h0]
    · change (b0.val + bankRadix * b1.val) / bankRadix = b1.val
      have h0 := b0.isLt
      have hPos : 0 < bankRadix := by decide
      rw [Nat.add_mul_div_left _ _ hPos, Nat.div_eq_of_lt h0, Nat.zero_add]
  · intro id1 id2 hEq
    have h1 := congrArg decodeObjBanks hEq
    have hL : decodeObjBanks (encodeObjBanks id1) = id1 := by
      apply Fin.ext
      change id1.val % bankRadix + bankRadix * (id1.val / bankRadix) = id1.val
      have := Nat.div_add_mod id1.val bankRadix; omega
    have hR : decodeObjBanks (encodeObjBanks id2) = id2 := by
      apply Fin.ext
      change id2.val % bankRadix + bankRadix * (id2.val / bankRadix) = id2.val
      have := Nat.div_add_mod id2.val bankRadix; omega
    rw [hL, hR] at h1
    exact h1
  · intro id attr val
    have hId : id.val % bankRadix + bankRadix * (id.val / bankRadix) = id.val := by
      have := Nat.div_add_mod id.val bankRadix; omega
    have hIdLt : id.val < objectIdCapacity := id.isLt
    have hAttrLt : attr.val < 9 := attr.isLt
    have hCapPos : 0 < objectIdCapacity := by decide
    have h9Pos : 0 < (9 : ℕ) := by decide
    have hEnc : (encodeRecord24 id attr val).val =
        id.val + objectIdCapacity * (attr.val + 9 * val.val) := by
      change id.val % bankRadix + bankRadix * (id.val / bankRadix) +
        objectIdCapacity * (attr.val + 9 * val.val) =
        id.val + objectIdCapacity * (attr.val + 9 * val.val)
      rw [hId]
    refine Prod.ext ?_ (Prod.ext ?_ ?_)
    · apply Fin.ext
      change (encodeRecord24 id attr val).val % objectIdCapacity = id.val
      rw [hEnc, Nat.add_mul_mod_self_left, Nat.mod_eq_of_lt hIdLt]
    · apply Fin.ext
      change ((encodeRecord24 id attr val).val / objectIdCapacity) % 9 = attr.val
      rw [hEnc, Nat.add_mul_div_left _ _ hCapPos, Nat.div_eq_of_lt hIdLt, Nat.zero_add,
          Nat.add_mul_mod_self_left, Nat.mod_eq_of_lt hAttrLt]
    · apply Fin.ext
      change ((encodeRecord24 id attr val).val / objectIdCapacity) / 9 = val.val
      rw [hEnc, Nat.add_mul_div_left _ _ hCapPos, Nat.div_eq_of_lt hIdLt, Nat.zero_add,
          Nat.add_mul_div_left _ _ h9Pos, Nat.div_eq_of_lt hAttrLt, Nat.zero_add]
  · rw [ballVol3434_4_val, ballVol3434_5_val]
    decide


/-! ## Section 2: Pure-Integer `O^+(4,1; Z)` Voronoi Separation and Tropical Lyapunov Descent -/

/-- Exact integer Minkowski bilinear form `B(u, v) = u_0 v_0 + u_1 v_1 + u_2 v_2 + u_3 v_3 - u_4 v_4`. -/
def minkDotInt (u v : Fin 5 → ℤ) : ℤ :=
  u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3 - u 4 * v 4

/-- Exact scaled integer form `2 B(u, v)` matching `Vibe.CoxeterTransport.twiceForm`. -/
def twiceB (u v : Fin 5 → ℤ) : ℤ := 2 * minkDotInt u v

/-- Exact pure-integer tropical energy score `-2 B(q, p)` for query `q` and pattern `p`. -/
def tropScore (q p : Fin 5 → ℤ) : ℤ := -twiceB q p

/-- Base 24-cell center `c_0 = (0, 0, 0, 0, 1)` on the upper sheet of `H^4`. -/
def baseCenterInt : Fin 5 → ℤ
  | ⟨0, _⟩ => 0
  | ⟨1, _⟩ => 0
  | ⟨2, _⟩ => 0
  | ⟨3, _⟩ => 0
  | ⟨4, _⟩ => 1

/-- Exact integer `O^+(4,1; Z)` facet reflection `F_r(x) = x - 2 B(n_r, x) n_r` for a `D_4` root `r`
    with `n_r = (r_0, r_1, r_2, r_3, 1)`. -/
def reflectInt (r : Fin 4 → ℤ) (x : Fin 5 → ℤ) : Fin 5 → ℤ :=
  let n : Fin 5 → ℤ := fun i =>
    match i with
    | ⟨0, _⟩ => r 0
    | ⟨1, _⟩ => r 1
    | ⟨2, _⟩ => r 2
    | ⟨3, _⟩ => r 3
    | ⟨4, _⟩ => 1
  let k := 2 * minkDotInt n x
  fun i => x i - k * n i

/-- Universal `{3,4,3,4}` cell-center invariant in `Z^5`: even spatial coordinates, odd positive
    time coordinate `p_4 >= 1`, and exact hyperboloid norm `B(p, p) = -1`. -/
def isCellCenterInt (p : Fin 5 → ℤ) : Prop :=
  (2 ∣ p 0) ∧ (2 ∣ p 1) ∧ (2 ∣ p 2) ∧ (2 ∣ p 3) ∧
  (p 4 % 2 = 1) ∧ (1 ≤ p 4) ∧ (minkDotInt p p = -1)

/-- Scale-`S` integer hyperboloid state (`B(q, q) = -S^2`, `S <= q_4`). -/
def isScaledHyperboloidInt (S : ℤ) (q : Fin 5 → ℤ) : Prop :=
  1 ≤ S ∧ S ≤ q 4 ∧ minkDotInt q q = -(S * S)

/-- Deterministic recursive argmin returning `(bestIdx, bestScore)` over `0 .. n` (smallest index wins ties). -/
def tropArgminAux {M : ℕ} (P : Fin M → Fin 5 → ℤ) (q : Fin 5 → ℤ) :
    (k : ℕ) → (hk : k < M) → Fin M × ℤ
  | 0, h0 => (⟨0, h0⟩, tropScore q (P ⟨0, h0⟩))
  | k + 1, hk =>
    let prev := tropArgminAux P q k (Nat.lt_of_succ_lt hk)
    let curIdx : Fin M := ⟨k + 1, hk⟩
    let curScore := tropScore q (P curIdx)
    if curScore < prev.2 then (curIdx, curScore) else prev

/-- Deterministic pure-integer tropical argmin index over `M > 0` stored patterns. -/
def tropArgmin {M : ℕ} (hM : 0 < M) (P : Fin M → Fin 5 → ℤ) (q : Fin 5 → ℤ) : Fin M :=
  (tropArgminAux P q (M - 1) (Nat.sub_lt hM (by decide))).1

/-- Exact pure-integer tropical energy `E_trop(q) = min_mu (-2 B(q, p_mu))`. -/
def tropEnergy {M : ℕ} (hM : 0 < M) (P : Fin M → Fin 5 → ℤ) (q : Fin 5 → ℤ) : ℤ :=
  (tropArgminAux P q (M - 1) (Nat.sub_lt hM (by decide))).2

/-- Pure-integer 1-step tropical Voronoi basin projection at integer scale `S`. -/
def tropUpdate {M : ℕ} (hM : 0 < M) (P : Fin M → Fin 5 → ℤ) (S : ℤ) (q : Fin 5 → ℤ) :
    Fin 5 → ℤ :=
  fun i => S * P (tropArgmin hM P q) i

private theorem tropArgminAux_spec {M : ℕ} (P : Fin M → Fin 5 → ℤ) (q : Fin 5 → ℤ) :
    ∀ (k : ℕ) (hk : k < M),
      (tropArgminAux P q k hk).2 = tropScore q (P (tropArgminAux P q k hk).1) ∧
      (∀ j : Fin M, j.val ≤ k → (tropArgminAux P q k hk).2 ≤ tropScore q (P j)) := by
  intro k
  induction k with
  | zero =>
    intro h0
    refine ⟨rfl, fun j hj => ?_⟩
    have hj0 : j = ⟨0, h0⟩ := Fin.ext (Nat.eq_zero_of_le_zero hj)
    rw [hj0]
    exact le_refl _
  | succ k ih =>
    intro hk
    have hk' : k < M := Nat.lt_of_succ_lt hk
    obtain ⟨hEq, hMin⟩ := ih hk'
    unfold tropArgminAux
    dsimp only
    by_cases hlt : tropScore q (P ⟨k + 1, hk⟩) < (tropArgminAux P q k hk').2
    · simp only [hlt, ↓reduceIte]
      refine ⟨trivial, fun j hj => ?_⟩
      by_cases hjEq : j.val = k + 1
      · have hjFin : j = ⟨k + 1, hk⟩ := Fin.ext hjEq
        rw [hjFin]
      · exact le_trans (le_of_lt hlt) (hMin j (by omega))
    · simp only [hlt, ↓reduceIte]
      refine ⟨hEq, fun j hj => ?_⟩
      by_cases hjEq : j.val = k + 1
      · have hjFin : j = ⟨k + 1, hk⟩ := Fin.ext hjEq
        rw [hjFin]
        omega
      · exact hMin j (by omega)

private theorem sum_five_sq_eq_zero {a b c d e : ℤ}
    (h : a ^ 2 + b ^ 2 + c ^ 2 + d ^ 2 + e ^ 2 = 0) :
    a = 0 ∧ b = 0 ∧ c = 0 ∧ d = 0 ∧ e = 0 := by
  have ha := sq_nonneg a
  have hb := sq_nonneg b
  have hc := sq_nonneg c
  have hd := sq_nonneg d
  have he := sq_nonneg e
  have ha0 : a ^ 2 = 0 := by linarith
  have hb0 : b ^ 2 = 0 := by linarith
  have hc0 : c ^ 2 = 0 := by linarith
  have hd0 : d ^ 2 = 0 := by linarith
  have he0 : e ^ 2 = 0 := by linarith
  exact ⟨sq_eq_zero_iff.mp ha0, sq_eq_zero_iff.mp hb0, sq_eq_zero_iff.mp hc0,
         sq_eq_zero_iff.mp hd0, sq_eq_zero_iff.mp he0⟩

private theorem mink_reverse_cs_int (S : ℤ) (q p : Fin 5 → ℤ)
    (hS : 1 ≤ S) (hq4 : S ≤ q 4) (hq : minkDotInt q q = -(S * S))
    (hp4 : 1 ≤ p 4) (hp : minkDotInt p p = -1) :
    S ≤ -minkDotInt q p ∧
    (-minkDotInt q p = S ↔ ∀ i : Fin 5, q i = S * p i) := by
  have hqSq : q 0 * q 0 + q 1 * q 1 + q 2 * q 2 + q 3 * q 3 = q 4 * q 4 - S * S := by
    unfold minkDotInt at hq; linarith
  have hpSq : p 0 * p 0 + p 1 * p 1 + p 2 * p 2 + p 3 * p 3 = p 4 * p 4 - 1 := by
    unfold minkDotInt at hp; linarith
  have hLag :
      (p 4 * q 0 - q 4 * p 0) ^ 2 + (p 4 * q 1 - q 4 * p 1) ^ 2 +
      (p 4 * q 2 - q 4 * p 2) ^ 2 + (p 4 * q 3 - q 4 * p 3) ^ 2 +
      (q 4 - S * p 4) ^ 2 =
      2 * p 4 * q 4 * (-minkDotInt q p - S) := by
    unfold minkDotInt
    calc
      (p 4 * q 0 - q 4 * p 0) ^ 2 + (p 4 * q 1 - q 4 * p 1) ^ 2 +
      (p 4 * q 2 - q 4 * p 2) ^ 2 + (p 4 * q 3 - q 4 * p 3) ^ 2 +
      (q 4 - S * p 4) ^ 2
          = p 4 * p 4 * (q 0 * q 0 + q 1 * q 1 + q 2 * q 2 + q 3 * q 3) +
            q 4 * q 4 * (p 0 * p 0 + p 1 * p 1 + p 2 * p 2 + p 3 * p 3) -
            2 * p 4 * q 4 * (q 0 * p 0 + q 1 * p 1 + q 2 * p 2 + q 3 * p 3) +
            (q 4 - S * p 4) ^ 2 := by ring
      _ = p 4 * p 4 * (q 4 * q 4 - S * S) +
          q 4 * q 4 * (p 4 * p 4 - 1) -
          2 * p 4 * q 4 * (q 0 * p 0 + q 1 * p 1 + q 2 * p 2 + q 3 * p 3) +
          (q 4 - S * p 4) ^ 2 := by rw [hqSq, hpSq]
      _ = 2 * p 4 * q 4 * (-(q 0 * p 0 + q 1 * p 1 + q 2 * p 2 + q 3 * p 3 - q 4 * p 4) - S) := by ring
  have hSumNonneg :
      0 ≤ (p 4 * q 0 - q 4 * p 0) ^ 2 + (p 4 * q 1 - q 4 * p 1) ^ 2 +
          (p 4 * q 2 - q 4 * p 2) ^ 2 + (p 4 * q 3 - q 4 * p 3) ^ 2 +
          (q 4 - S * p 4) ^ 2 := by
    have h0 := sq_nonneg (p 4 * q 0 - q 4 * p 0)
    have h1 := sq_nonneg (p 4 * q 1 - q 4 * p 1)
    have h2 := sq_nonneg (p 4 * q 2 - q 4 * p 2)
    have h3 := sq_nonneg (p 4 * q 3 - q 4 * p 3)
    have h4 := sq_nonneg (q 4 - S * p 4)
    linarith
  have hPos : 0 < 2 * p 4 * q 4 := by nlinarith
  have hDiffNonneg : 0 ≤ -minkDotInt q p - S := by
    by_contra hNeg
    have hLt : -minkDotInt q p - S < 0 := by omega
    have hProdNeg : 2 * p 4 * q 4 * (-minkDotInt q p - S) < 0 :=
      mul_neg_of_pos_of_neg hPos hLt
    linarith
  refine ⟨by linarith, ?_⟩
  constructor
  · intro hEq
    have hZero :
        (p 4 * q 0 - q 4 * p 0) ^ 2 + (p 4 * q 1 - q 4 * p 1) ^ 2 +
        (p 4 * q 2 - q 4 * p 2) ^ 2 + (p 4 * q 3 - q 4 * p 3) ^ 2 +
        (q 4 - S * p 4) ^ 2 = 0 := by
      rw [hLag, hEq]; ring
    obtain ⟨e0, e1, e2, e3, e4⟩ := sum_five_sq_eq_zero hZero
    have hq4Eq : q 4 = S * p 4 := by linarith
    have hp4Ne : p 4 ≠ 0 := by omega
    have h0 : p 4 * (q 0 - S * p 0) = 0 := by
      calc p 4 * (q 0 - S * p 0) = p 4 * q 0 - (S * p 4) * p 0 := by ring
        _ = p 4 * q 0 - q 4 * p 0 := by rw [← hq4Eq]
        _ = 0 := e0
    have h1 : p 4 * (q 1 - S * p 1) = 0 := by
      calc p 4 * (q 1 - S * p 1) = p 4 * q 1 - (S * p 4) * p 1 := by ring
        _ = p 4 * q 1 - q 4 * p 1 := by rw [← hq4Eq]
        _ = 0 := e1
    have h2 : p 4 * (q 2 - S * p 2) = 0 := by
      calc p 4 * (q 2 - S * p 2) = p 4 * q 2 - (S * p 4) * p 2 := by ring
        _ = p 4 * q 2 - q 4 * p 2 := by rw [← hq4Eq]
        _ = 0 := e2
    have h3 : p 4 * (q 3 - S * p 3) = 0 := by
      calc p 4 * (q 3 - S * p 3) = p 4 * q 3 - (S * p 4) * p 3 := by ring
        _ = p 4 * q 3 - q 4 * p 3 := by rw [← hq4Eq]
        _ = 0 := e3
    intro i
    fin_cases i
    · exact sub_eq_zero.mp ((mul_eq_zero.mp h0).resolve_left hp4Ne)
    · exact sub_eq_zero.mp ((mul_eq_zero.mp h1).resolve_left hp4Ne)
    · exact sub_eq_zero.mp ((mul_eq_zero.mp h2).resolve_left hp4Ne)
    · exact sub_eq_zero.mp ((mul_eq_zero.mp h3).resolve_left hp4Ne)
    · exact hq4Eq
  · intro hAll
    unfold minkDotInt
    rw [hAll 0, hAll 1, hAll 2, hAll 3, hAll 4]
    calc
      -(S * p 0 * p 0 + S * p 1 * p 1 + S * p 2 * p 2 + S * p 3 * p 3 - S * p 4 * p 4)
          = -S * (p 0 * p 0 + p 1 * p 1 + p 2 * p 2 + p 3 * p 3 - p 4 * p 4) := by ring
      _ = -S * (-1) := by rw [show p 0 * p 0 + p 1 * p 1 + p 2 * p 2 + p 3 * p 3 - p 4 * p 4 = -1 from hp]
      _ = S := by ring

private theorem reflectInt_preserves_cell_center (r : Fin 4 → ℤ)
    (hr : r 0 ^ 2 + r 1 ^ 2 + r 2 ^ 2 + r 3 ^ 2 = 2)
    (p : Fin 5 → ℤ) (hp : isCellCenterInt p) :
    isCellCenterInt (reflectInt r p) := by
  rcases hp with ⟨h0, h1, h2, h3, hOdd, hGe1, hNorm⟩
  unfold minkDotInt at hNorm
  unfold isCellCenterInt reflectInt
  dsimp only
  set dotRP : ℤ := r 0 * p 0 + r 1 * p 1 + r 2 * p 2 + r 3 * p 3
  set b : ℤ := dotRP - 1 * p 4
  have hMinkN : minkDotInt (fun i : Fin 5 => match i with
      | ⟨0, _⟩ => r 0 | ⟨1, _⟩ => r 1 | ⟨2, _⟩ => r 2 | ⟨3, _⟩ => r 3 | ⟨4, _⟩ => 1) p = b := rfl
  rw [hMinkN]
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rcases h0 with ⟨k0, hk0⟩
    exact ⟨k0 - b * r 0, by rw [hk0]; ring⟩
  · rcases h1 with ⟨k1, hk1⟩
    exact ⟨k1 - b * r 1, by rw [hk1]; ring⟩
  · rcases h2 with ⟨k2, hk2⟩
    exact ⟨k2 - b * r 2, by rw [hk2]; ring⟩
  · rcases h3 with ⟨k3, hk3⟩
    exact ⟨k3 - b * r 3, by rw [hk3]; ring⟩
  · omega
  · have hLag :
        (r 0 ^ 2 + r 1 ^ 2 + r 2 ^ 2 + r 3 ^ 2) * (p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2) -
        dotRP ^ 2 =
        (r 0 * p 1 - r 1 * p 0) ^ 2 + (r 0 * p 2 - r 2 * p 0) ^ 2 +
        (r 0 * p 3 - r 3 * p 0) ^ 2 + (r 1 * p 2 - r 2 * p 1) ^ 2 +
        (r 1 * p 3 - r 3 * p 1) ^ 2 + (r 2 * p 3 - r 3 * p 2) ^ 2 := by
      dsimp only [dotRP]; ring
    have hCS : dotRP ^ 2 ≤ 2 * (p 4 ^ 2 - 1) := by
      have hpSq : p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2 = p 4 ^ 2 - 1 := by
        calc
          p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2
              = p 0 * p 0 + p 1 * p 1 + p 2 * p 2 + p 3 * p 3 := by ring
          _ = p 4 * p 4 - 1 := by linarith
          _ = p 4 ^ 2 - 1 := by ring
      have hNonneg :
          0 ≤ (r 0 * p 1 - r 1 * p 0) ^ 2 + (r 0 * p 2 - r 2 * p 0) ^ 2 +
              (r 0 * p 3 - r 3 * p 0) ^ 2 + (r 1 * p 2 - r 2 * p 1) ^ 2 +
              (r 1 * p 3 - r 3 * p 1) ^ 2 + (r 2 * p 3 - r 3 * p 2) ^ 2 := by
        have s1 := sq_nonneg (r 0 * p 1 - r 1 * p 0)
        have s2 := sq_nonneg (r 0 * p 2 - r 2 * p 0)
        have s3 := sq_nonneg (r 0 * p 3 - r 3 * p 0)
        have s4 := sq_nonneg (r 1 * p 2 - r 2 * p 1)
        have s5 := sq_nonneg (r 1 * p 3 - r 3 * p 1)
        have s6 := sq_nonneg (r 2 * p 3 - r 3 * p 2)
        linarith
      rw [hr, hpSq] at hLag
      linarith
    have hStrict : (2 * dotRP) ^ 2 < (3 * p 4) ^ 2 := by nlinarith
    have hLin : 2 * dotRP < 3 * p 4 := by nlinarith
    have hStep : p 4 - 2 * b * 1 = 3 * p 4 - 2 * dotRP := by dsimp only [b]; ring
    omega
  · unfold minkDotInt
    dsimp only
    have hExp :
        (p 0 - 2 * b * r 0) * (p 0 - 2 * b * r 0) +
        (p 1 - 2 * b * r 1) * (p 1 - 2 * b * r 1) +
        (p 2 - 2 * b * r 2) * (p 2 - 2 * b * r 2) +
        (p 3 - 2 * b * r 3) * (p 3 - 2 * b * r 3) -
        (p 4 - 2 * b * 1) * (p 4 - 2 * b * 1) =
        (p 0 * p 0 + p 1 * p 1 + p 2 * p 2 + p 3 * p 3 - p 4 * p 4) +
        4 * b * b * ((r 0 ^ 2 + r 1 ^ 2 + r 2 ^ 2 + r 3 ^ 2) - 2) := by
      dsimp only [b, dotRP]; ring
    rw [hExp, hNorm, hr]; ring

private theorem distinct_cell_centers_twiceB_le_neg6 (p q : Fin 5 → ℤ)
    (hp : isCellCenterInt p) (hq : isCellCenterInt q) (hne : p ≠ q) :
    twiceB p q ≤ -6 := by
  rcases hp with ⟨⟨a0, ha0⟩, ⟨a1, ha1⟩, ⟨a2, ha2⟩, ⟨a3, ha3⟩, hpOdd, hp4, hpNorm⟩
  rcases hq with ⟨⟨b0, hb0⟩, ⟨b1, hb1⟩, ⟨b2, hb2⟩, ⟨b3, hb3⟩, hqOdd, hq4, hqNorm⟩
  obtain ⟨hGe1, hEqIff⟩ := mink_reverse_cs_int 1 p q (by omega) hp4 (by simpa using hpNorm) hq4 hqNorm
  have hStrict : 1 < -minkDotInt p q := by
    by_contra hNot
    have hEq1 : -minkDotInt p q = 1 := by omega
    have hAll := hEqIff.mp hEq1
    apply hne
    funext i
    simpa using hAll i
  have hDiff4 : ∃ k4 : ℤ, p 4 - q 4 = 2 * k4 := ⟨(p 4 - q 4) / 2, by omega⟩
  rcases hDiff4 with ⟨k4, hk4⟩
  have hDiffForm :
      -2 - 2 * minkDotInt p q =
        4 * ((a0 - b0) ^ 2 + (a1 - b1) ^ 2 + (a2 - b2) ^ 2 + (a3 - b3) ^ 2 - k4 ^ 2) := by
    have hSq :
        (p 0 - q 0) ^ 2 + (p 1 - q 1) ^ 2 + (p 2 - q 2) ^ 2 + (p 3 - q 3) ^ 2 - (p 4 - q 4) ^ 2 =
        minkDotInt p p + minkDotInt q q - 2 * minkDotInt p q := by
      unfold minkDotInt; ring
    rw [hpNorm, hqNorm] at hSq
    rw [ha0, ha1, ha2, ha3, hb0, hb1, hb2, hb3, hk4] at hSq
    calc
      -2 - 2 * minkDotInt p q
          = -1 + -1 - 2 * minkDotInt p q := by ring
      _ = (2 * a0 - 2 * b0) ^ 2 + (2 * a1 - 2 * b1) ^ 2 +
          (2 * a2 - 2 * b2) ^ 2 + (2 * a3 - 2 * b3) ^ 2 - (2 * k4) ^ 2 := hSq.symm
      _ = 4 * ((a0 - b0) ^ 2 + (a1 - b1) ^ 2 + (a2 - b2) ^ 2 + (a3 - b3) ^ 2 - k4 ^ 2) := by ring
  set m := (a0 - b0) ^ 2 + (a1 - b1) ^ 2 + (a2 - b2) ^ 2 + (a3 - b3) ^ 2 - k4 ^ 2
  have hmPos : 1 ≤ m := by omega
  unfold twiceB
  omega

/-- **Headline Theorem 2 (`thm_cham_tropical_lorentz_voronoi_separation_and_descent`):**
    1. **Infinite-honeycomb `O^+(4,1; Z)` invariance:** `baseCenterInt` satisfies `isCellCenterInt`
       and every `D_4`-root facet reflection `reflectInt r` (`sum r_i^2 = 2`) preserves it.
    2. **Universal discrete Voronoi margin:** For ALL `{3,4,3,4}` cell centers `p, q`:
       `twiceB p p = -2`, and `p != q -> twiceB p q <= -6` (exact gap `>= 4`, zero finite-ball cap).
    3. **Monotone exact-integer Lyapunov descent & 1-step Voronoi capture:** For ALL `M > 0`, ALL
       cell-center memories `P`, ALL integer scales `S >= 1`, and ALL scale-`S` integer hyperboloid
       queries `q`: `tropEnergy (tropUpdate q) = 2 * S <= tropEnergy q` (strictly `<` whenever
       `q` is not already the projected stored pattern), and whenever `q` lies inside the strict
       Voronoi margin of `P muStar`, `tropArgmin P q = muStar` and `tropUpdate q = S * P muStar`
       in a single discrete integer step.
    4. **Pure-integer Pythagorean-hyperbolic boost identity:** For ANY `p, t` with `B(p, p) = -1`,
       `B(p, t) = 0`, `B(t, t) = normT`, and ANY integers `s, k`, the exact integer boost
       `q = (s^2 + normT * k^2) p + (2 s k) t` satisfies `B(q, q) = -(s^2 - normT * k^2)^2`. -/
theorem thm_cham_tropical_lorentz_voronoi_separation_and_descent :
    (isCellCenterInt baseCenterInt ∧
     ∀ (r : Fin 4 → ℤ), r 0 ^ 2 + r 1 ^ 2 + r 2 ^ 2 + r 3 ^ 2 = 2 →
       ∀ p : Fin 5 → ℤ, isCellCenterInt p → isCellCenterInt (reflectInt r p)) ∧
    (∀ p q : Fin 5 → ℤ, isCellCenterInt p → isCellCenterInt q →
      twiceB p p = -2 ∧ (p ≠ q → twiceB p q ≤ -6)) ∧
    (∀ {M : ℕ} (hM : 0 < M) (P : Fin M → Fin 5 → ℤ) (S : ℤ) (q : Fin 5 → ℤ),
      (∀ μ : Fin M, isCellCenterInt (P μ)) →
      isScaledHyperboloidInt S q →
      tropEnergy hM P (tropUpdate hM P S q) = 2 * S ∧
      tropEnergy hM P (tropUpdate hM P S q) ≤ tropEnergy hM P q ∧
      (q ≠ tropUpdate hM P S q → tropEnergy hM P (tropUpdate hM P S q) < tropEnergy hM P q) ∧
      (∀ μStar : Fin M,
        (∀ ν : Fin M, ν ≠ μStar → twiceB q (P ν) < twiceB q (P μStar)) →
        tropArgmin hM P q = μStar ∧ tropUpdate hM P S q = fun i => S * P μStar i)) ∧
    (∀ (p t : Fin 5 → ℤ) (normT s k : ℤ),
      minkDotInt p p = -1 → minkDotInt p t = 0 → minkDotInt t t = normT →
      minkDotInt
        (fun i => (s * s + normT * k * k) * p i + (2 * s * k) * t i)
        (fun i => (s * s + normT * k * k) * p i + (2 * s * k) * t i) =
        -((s * s - normT * k * k) * (s * s - normT * k * k))) := by
  refine ⟨⟨?_, reflectInt_preserves_cell_center⟩, ?_, ?_, ?_⟩
  · unfold isCellCenterInt baseCenterInt minkDotInt
    refine ⟨⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩,
            by decide, by decide, by decide⟩
  · intro p q hp hq
    refine ⟨?_, distinct_cell_centers_twiceB_le_neg6 p q hp hq⟩
    unfold twiceB
    rw [hp.2.2.2.2.2.2]
    ring
  · intro M hM P S q hP hq
    rcases hq with ⟨hS, hq4, hqNorm⟩
    have hLast : M - 1 < M := Nat.sub_lt hM (by decide)
    have hSpec := tropArgminAux_spec P q (M - 1) hLast
    set idx := tropArgmin hM P q
    have hScoreBound : ∀ (x : Fin 5 → ℤ), isScaledHyperboloidInt S x →
        ∀ μ : Fin M, 2 * S ≤ tropScore x (P μ) := by
      intro x ⟨hxS, hx4, hxNorm⟩ μ
      have hpm := hP μ
      have hGe := (mink_reverse_cs_int S x (P μ) hxS hx4 hxNorm hpm.2.2.2.2.2.1 hpm.2.2.2.2.2.2).1
      unfold tropScore twiceB
      omega
    have hNextOnH : isScaledHyperboloidInt S (tropUpdate hM P S q) := by
      have hpi := hP idx
      refine ⟨hS, ?_, ?_⟩
      · unfold tropUpdate
        nlinarith [hpi.2.2.2.2.2.1]
      · have hNorm := hpi.2.2.2.2.2.2
        calc
          minkDotInt (tropUpdate hM P S q) (tropUpdate hM P S q)
              = (S * S) * minkDotInt (P idx) (P idx) := by unfold tropUpdate minkDotInt; ring
          _ = (S * S) * (-1) := by rw [hNorm]
          _ = -(S * S) := by ring
    have hNextDiag : tropScore (tropUpdate hM P S q) (P idx) = 2 * S := by
      have hNorm := (hP idx).2.2.2.2.2.2
      calc
        tropScore (tropUpdate hM P S q) (P idx)
            = -(2 * S) * minkDotInt (P idx) (P idx) := by unfold tropScore twiceB tropUpdate minkDotInt; ring
        _ = -(2 * S) * (-1) := by rw [hNorm]
        _ = 2 * S := by ring
    have hNextSpec := tropArgminAux_spec P (tropUpdate hM P S q) (M - 1) hLast
    have hNextEq : tropEnergy hM P (tropUpdate hM P S q) = 2 * S := by
      have hLe : tropEnergy hM P (tropUpdate hM P S q) ≤ 2 * S := by
        unfold tropEnergy
        rw [← hNextDiag]
        exact hNextSpec.2 idx (Nat.le_sub_one_of_lt idx.isLt)
      have hGe : 2 * S ≤ tropEnergy hM P (tropUpdate hM P S q) := by
        unfold tropEnergy
        rw [hNextSpec.1]
        exact hScoreBound (tropUpdate hM P S q) hNextOnH _
      omega
    have hQVal : tropEnergy hM P q = tropScore q (P idx) := hSpec.1
    have hQGe : 2 * S ≤ tropEnergy hM P q := by
      rw [hQVal]
      exact hScoreBound q ⟨hS, hq4, hqNorm⟩ idx
    refine ⟨hNextEq, by omega, ?_, ?_⟩
    · intro hNe
      have hpi := hP idx
      have hIff := (mink_reverse_cs_int S q (P idx) hS hq4 hqNorm hpi.2.2.2.2.2.1 hpi.2.2.2.2.2.2).2
      have hNotEq : tropEnergy hM P q ≠ 2 * S := by
        intro hEq
        apply hNe
        funext i
        have hMinEq : -minkDotInt q (P idx) = S := by
          rw [hQVal] at hEq
          unfold tropScore twiceB at hEq
          omega
        exact hIff.mp hMinEq i
      omega
    · intro μStar hMargin
      have hIdxEq : idx = μStar := by
        by_contra hNe
        have hLt := hMargin idx hNe
        have hLe : tropScore q (P idx) ≤ tropScore q (P μStar) := by
          have hStep := hSpec.2 μStar (Nat.le_sub_one_of_lt μStar.isLt)
          rw [hSpec.1] at hStep
          exact hStep
        unfold tropScore at hLe
        omega
      exact ⟨hIdxEq, by
        unfold tropUpdate
        change (fun i => S * P idx i) = fun i => S * P μStar i
        rw [hIdxEq]⟩
  · intro p t normT s k hp hpt ht
    calc
      minkDotInt
          (fun i => (s * s + normT * k * k) * p i + (2 * s * k) * t i)
          (fun i => (s * s + normT * k * k) * p i + (2 * s * k) * t i)
          = (s * s + normT * k * k) ^ 2 * minkDotInt p p +
            2 * (s * s + normT * k * k) * (2 * s * k) * minkDotInt p t +
            (2 * s * k) ^ 2 * minkDotInt t t := by unfold minkDotInt; ring
      _ = (s * s + normT * k * k) ^ 2 * (-1) +
          2 * (s * s + normT * k * k) * (2 * s * k) * 0 +
          (2 * s * k) ^ 2 * normT := by rw [hp, hpt, ht]
      _ = -((s * s - normT * k * k) * (s * s - normT * k * k)) := by ring


/-! ## Section 3: Hetero-Associative Sequence Uniqueness and 2-Step Context Disambiguation -/

/-- Exact pure-integer hetero-associative step: snap noisy cue `q` to stored trajectory state,
    then emit successor state `t + 1` (clamping at terminal step `L - 1`). -/
def heteroStepIdx {L : ℕ} (hL : 0 < L) (traj : Fin L → Fin 5 → ℤ) (q : Fin 5 → ℤ) : Fin L :=
  let s := tropArgmin hL traj q
  if h : s.val + 1 < L then ⟨s.val + 1, h⟩ else s

/-- Order-1 tropical hetero-associative step over an arbitrary `M`-pattern table `P`:
    snaps the current noisy cue `q` to the nearest stored pattern `tropArgmin hM P q`
    and looks up its deterministic order-1 successor via `nextMap`. -/
def order1HeteroStep {M : ℕ} {α : Type} (hM : 0 < M) (P : Fin M → Fin 5 → ℤ)
    (nextMap : Fin M → α) (q : Fin 5 → ℤ) : α :=
  nextMap (tropArgmin hM P q)

/-- Additive pure-integer product-hyperboloid tropical score for 2-step context pairs `(u, v)`. -/
def ctxTropScore (qPrev qCur u v : Fin 5 → ℤ) : ℤ :=
  tropScore qPrev u + tropScore qCur v

/-- 2-step context-window branch selector between two junctions `(aPrev, pJ) -> aNext` and
    `(bPrev, pJ) -> bNext`. -/
def ctxBranchSelect {α : Type} (aPrev bPrev pJ : Fin 5 → ℤ) (aNext bNext : α)
    (qPrev qCur : Fin 5 → ℤ) : α :=
  if ctxTropScore qPrev qCur aPrev pJ < ctxTropScore qPrev qCur bPrev pJ then aNext else bNext

/-- **Headline Theorem 3 (`thm_cham_hetero_associative_sequence_uniqueness_and_context_split`):**
    1. **Exact noisy hetero-associative sequence step recovery:** For EVERY length `L > 0`, EVERY
       trajectory `traj : Fin L -> (Fin 5 -> Z)`, EVERY step `t` with `t + 1 < L`, and EVERY noisy
       cue `q` lying strictly inside the Voronoi basin of `traj t`, `heteroStepIdx traj q` returns
       exact index `t + 1` with zero drift.
    2. **Order-1 tropical Voronoi shared-junction collapse (negative control):** For ANY pattern
       table `P : Fin M -> (Fin 5 -> Z)`, ANY order-1 successor map `nextMap : Fin M -> α`, ANY
       shared junction index `j`, and ANY two distinct noisy branch cues `qA, qB` that both lie
       strictly inside the Voronoi basin of `P j`, `order1HeteroStep hM P nextMap` snaps BOTH cues
       to `j` and cannot recover two distinct continuations `aNext != bNext` simultaneously.
    3. **Exact 2-step context-window disambiguation:** For ANY `{3,4,3,4}` cell centers
       `aPrev, bPrev, pJ` with `aPrev != bPrev`, the exact product-hyperboloid context score obeys
       `ctxTropScore aPrev pJ aPrev pJ = 4` vs `ctxTropScore aPrev pJ bPrev pJ >= 8` (strict gap
       `>= 4`), and ANY noisy context cues strictly inside the respective product Voronoi margins
       recover BOTH `aNext` and `bNext` with `100%` exact disambiguation. -/
theorem thm_cham_hetero_associative_sequence_uniqueness_and_context_split :
    (∀ {L : ℕ} (hL : 0 < L) (traj : Fin L → Fin 5 → ℤ) (t : Fin L) (ht : t.val + 1 < L)
      (q : Fin 5 → ℤ),
      (∀ ν : Fin L, ν ≠ t → twiceB q (traj ν) < twiceB q (traj t)) →
      heteroStepIdx hL traj q = ⟨t.val + 1, ht⟩) ∧
    (∀ {M : ℕ} {α : Type} (hM : 0 < M) (P : Fin M → Fin 5 → ℤ) (nextMap : Fin M → α)
      (j : Fin M) (qA qB : Fin 5 → ℤ) (aNext bNext : α),
      (∀ ν : Fin M, ν ≠ j → twiceB qA (P ν) < twiceB qA (P j)) →
      (∀ ν : Fin M, ν ≠ j → twiceB qB (P ν) < twiceB qB (P j)) →
      aNext ≠ bNext →
      ¬ (order1HeteroStep hM P nextMap qA = aNext ∧
         order1HeteroStep hM P nextMap qB = bNext)) ∧
    (∀ {α : Type} (aPrev bPrev pJ : Fin 5 → ℤ) (aNext bNext : α),
      isCellCenterInt aPrev → isCellCenterInt bPrev → isCellCenterInt pJ → aPrev ≠ bPrev →
      ctxTropScore aPrev pJ aPrev pJ = 4 ∧
      8 ≤ ctxTropScore aPrev pJ bPrev pJ ∧
      ctxBranchSelect aPrev bPrev pJ aNext bNext aPrev pJ = aNext ∧
      ctxBranchSelect aPrev bPrev pJ aNext bNext bPrev pJ = bNext ∧
      (∀ qPrevA qCurA qPrevB qCurB : Fin 5 → ℤ,
        ctxTropScore qPrevA qCurA aPrev pJ < ctxTropScore qPrevA qCurA bPrev pJ →
        ctxTropScore qPrevB qCurB bPrev pJ < ctxTropScore qPrevB qCurB aPrev pJ →
        ctxBranchSelect aPrev bPrev pJ aNext bNext qPrevA qCurA = aNext ∧
        ctxBranchSelect aPrev bPrev pJ aNext bNext qPrevB qCurB = bNext)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro L hL traj t ht q hMargin
    have hLast : L - 1 < L := Nat.sub_lt hL (by decide)
    have hSpec := tropArgminAux_spec traj q (L - 1) hLast
    have hArg : tropArgmin hL traj q = t := by
      by_contra hNe
      have hLt := hMargin (tropArgmin hL traj q) hNe
      have hLe : tropScore q (traj (tropArgmin hL traj q)) ≤ tropScore q (traj t) := by
        have hStep := hSpec.2 t (Nat.le_sub_one_of_lt t.isLt)
        rw [hSpec.1] at hStep
        exact hStep
      unfold tropScore at hLe
      omega
    unfold heteroStepIdx
    simp only [hArg, ht, ↓reduceDIte]
  · intro M α hM P nextMap j qA qB aNext bNext hMarginA hMarginB hNe ⟨hA, hB⟩
    have hLast : M - 1 < M := Nat.sub_lt hM (by decide)
    have hArgA : tropArgmin hM P qA = j := by
      have hSpec := tropArgminAux_spec P qA (M - 1) hLast
      by_contra hNeIdx
      have hLt := hMarginA (tropArgmin hM P qA) hNeIdx
      have hLe : tropScore qA (P (tropArgmin hM P qA)) ≤ tropScore qA (P j) := by
        have hStep := hSpec.2 j (Nat.le_sub_one_of_lt j.isLt)
        rw [hSpec.1] at hStep
        exact hStep
      unfold tropScore at hLe
      omega
    have hArgB : tropArgmin hM P qB = j := by
      have hSpec := tropArgminAux_spec P qB (M - 1) hLast
      by_contra hNeIdx
      have hLt := hMarginB (tropArgmin hM P qB) hNeIdx
      have hLe : tropScore qB (P (tropArgmin hM P qB)) ≤ tropScore qB (P j) := by
        have hStep := hSpec.2 j (Nat.le_sub_one_of_lt j.isLt)
        rw [hSpec.1] at hStep
        exact hStep
      unfold tropScore at hLe
      omega
    unfold order1HeteroStep at hA hB
    rw [hArgA] at hA
    rw [hArgB] at hB
    exact hNe (hA.symm.trans hB)
  · intro α aPrev bPrev pJ aNext bNext ha hb hp hNe
    have haDiag : twiceB aPrev aPrev = -2 := by unfold twiceB; rw [ha.2.2.2.2.2.2]; ring
    have hbDiag : twiceB bPrev bPrev = -2 := by unfold twiceB; rw [hb.2.2.2.2.2.2]; ring
    have hpDiag : twiceB pJ pJ = -2 := by unfold twiceB; rw [hp.2.2.2.2.2.2]; ring
    have hab : twiceB aPrev bPrev ≤ -6 := distinct_cell_centers_twiceB_le_neg6 aPrev bPrev ha hb hNe
    have hba : twiceB bPrev aPrev ≤ -6 :=
      distinct_cell_centers_twiceB_le_neg6 bPrev aPrev hb ha (Ne.symm hNe)
    have hAA : ctxTropScore aPrev pJ aPrev pJ = 4 := by
      unfold ctxTropScore tropScore; rw [haDiag, hpDiag]; ring
    have hAB : 8 ≤ ctxTropScore aPrev pJ bPrev pJ := by
      unfold ctxTropScore tropScore; rw [hpDiag]; omega
    have hBB : ctxTropScore bPrev pJ bPrev pJ = 4 := by
      unfold ctxTropScore tropScore; rw [hbDiag, hpDiag]; ring
    have hBA : 8 ≤ ctxTropScore bPrev pJ aPrev pJ := by
      unfold ctxTropScore tropScore; rw [hpDiag]; omega
    refine ⟨hAA, hAB, ?_, ?_, ?_⟩
    · unfold ctxBranchSelect
      have hLt : ctxTropScore aPrev pJ aPrev pJ < ctxTropScore aPrev pJ bPrev pJ := by omega
      simp [hLt]
    · unfold ctxBranchSelect
      have hNotLt : ¬ (ctxTropScore bPrev pJ aPrev pJ < ctxTropScore bPrev pJ bPrev pJ) := by omega
      simp [hNotLt]
    · intro qPrevA qCurA qPrevB qCurB hA hB
      unfold ctxBranchSelect
      have hNotB : ¬ (ctxTropScore qPrevB qCurB aPrev pJ < ctxTropScore qPrevB qCurB bPrev pJ) := by
        omega
      exact ⟨by simp [hA], by simp [hNotB]⟩


/-! ## Section 4: Exact `B_4`/`B_5` Cartier-Foata Volume and Hop-Latency Dominance Over Flat `D_4` -/

/-- Exact centered flat 2D NEWS `L_1` ball volume `1 + 2 r (r + 1)`. -/
def flat2dVol (r : ℕ) : ℕ := 1 + 2 * r * (r + 1)

/-- Exact centered flat 3D cubic `L_1` ball volume `1 + (4 r^3 + 6 r^2 + 8 r) / 3`. -/
def flat3dVol (r : ℕ) : ℕ := 1 + (4 * r ^ 3 + 6 * r ^ 2 + 8 * r) / 3

/-- Exact flat 4D `D_4` Cayley-graph hop-ball volume `(2 r^2 + 2 r + 1)^2 = (flat2dVol r)^2`. -/
def flatD4HopVol (r : ℕ) : ℕ := (2 * r ^ 2 + 2 * r + 1) ^ 2

/-- Bounding hypercube volume `(2 r + 1)^4` strictly containing the `D_4` hop ball for every `r`. -/
def flat4dCubeUpper (r : ℕ) : ℕ := (2 * r + 1) ^ 4

private theorem ballShell_ge_pow18 (R : ℕ) : 18 ^ R ≤ Vibe.ballShell R := by
  induction R with
  | zero =>
    have h0 := Vibe.thm_foata_exact_initial_values.1.1
    rw [h0]; decide
  | succ m ih =>
    by_cases hm : m = 0
    · subst hm
      have h1 := Vibe.thm_foata_exact_initial_values.1.2.1
      rw [h1]; decide
    · have hm1 : m ≥ 1 := by omega
      have hRate := (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 m hm1).1
      have hStep : 18 * Vibe.ballShell m ≤ Vibe.ballShell (m + 1) := by omega
      have hPow : 18 ^ (m + 1) = 18 * 18 ^ m := by rw [pow_succ, Nat.mul_comm]
      rw [hPow]
      exact le_trans (Nat.mul_le_mul_left 18 ih) hStep

private theorem cube_upper_lt_pow18 : ∀ R : ℕ, 4 ≤ R → flat4dCubeUpper R < 18 ^ R := by
  intro R hR
  obtain ⟨k, rfl⟩ := Nat.exists_eq_add_of_le hR
  induction k with
  | zero => decide
  | succ m ih =>
    have hPrev : (2 * (4 + m) + 1) ^ 4 < 18 ^ (4 + m) := ih (by omega)
    unfold flat4dCubeUpper
    have hStepBound : (2 * (4 + (m + 1)) + 1) ^ 4 ≤ 18 * (2 * (4 + m) + 1) ^ 4 := by
      set x : ℕ := 2 * (4 + m) + 1
      have hx : 9 ≤ x := by omega
      have hEq : 2 * (4 + (m + 1)) + 1 = x + 2 := by omega
      rw [hEq]
      have hPow : (x + 2) ^ 4 ≤ (2 * x) ^ 4 :=
        Nat.pow_le_pow_left (by omega : x + 2 ≤ 2 * x) 4
      have h16 : (2 * x) ^ 4 = 16 * x ^ 4 := by ring
      omega
    have hMul : 18 * (2 * (4 + m) + 1) ^ 4 < 18 * 18 ^ (4 + m) :=
      Nat.mul_lt_mul_of_pos_left hPrev (by decide)
    have hPow18 : 18 ^ (4 + (m + 1)) = 18 * 18 ^ (4 + m) := by
      rw [show 4 + (m + 1) = (4 + m) + 1 by omega, pow_succ, Nat.mul_comm]
    rw [hPow18]
    exact lt_of_le_of_lt hStepBound hMul

/-- **Headline Theorem 4 (`thm_cham_b5_hyperbolic_volume_dominance_over_d4`):**
    Directly from `Vibe.CuspGrowth`:
    1. Exact `{3,4,3,4}` `B_4` and `B_5` shell and cumulative ball volumes:
       `|∂B_4| = 153,192`, `|B_4| = 162,049`, `|∂B_5| = 2,800,344`, and `|B_5| = 2,962,393`.
    2. Exact `B_5` broadcast hop-latency brackets against optimal flat grids:
       `flat2dVol 1216 < |B_5| <= flat2dVol 1217` (`r_2D = 1,217`, `243.4x` slower than `R = 5`),
       `flat3dVol 129 < |B_5| <= flat3dVol 130` (`r_3D = 130`, `26.0x` slower), and
       `flatD4HopVol 28 < |B_5| <= flatD4HopVol 29` (`r_4D = 29`, `5.8x` slower).
    3. Exact `D_4` hop-ball dominance at `R = 4, 5` (`flatD4HopVol 4 = 1,681 < 162,049`,
       `flatD4HopVol 5 = 3,721 < 2,962,393`) and unconditional universal dominance over the entire
       4D bounding hypercube `(2 R + 1)^4 < 18^R <= |B_R|` for EVERY radius `R >= 4`. -/
theorem thm_cham_b5_hyperbolic_volume_dominance_over_d4 :
    (Vibe.ballShell 4 = 153192 ∧ ballVol3434 4 = 162049 ∧
     Vibe.ballShell 5 = 2800344 ∧ ballVol3434 5 = 2962393) ∧
    (flat2dVol 1216 < ballVol3434 5 ∧ ballVol3434 5 ≤ flat2dVol 1217 ∧
     flat3dVol 129 < ballVol3434 5 ∧ ballVol3434 5 ≤ flat3dVol 130 ∧
     flatD4HopVol 28 < ballVol3434 5 ∧ ballVol3434 5 ≤ flatD4HopVol 29) ∧
    (flatD4HopVol 4 < ballVol3434 4 ∧ flatD4HopVol 5 < ballVol3434 5) ∧
    (∀ R : ℕ, 4 ≤ R → flat4dCubeUpper R < 18 ^ R ∧ 18 ^ R ≤ ballVol3434 R) := by
  have hInit := Vibe.thm_foata_exact_initial_values.1
  obtain ⟨h0, h1, h2, h3, h4⟩ := hInit
  have hRec5 := (Vibe.thm_foata_cubic_recurrence.1 1).1
  rw [h2, h3, h4] at hRec5
  have h5 : Vibe.ballShell 5 = 2800344 := by
    set b5 : ℕ := Vibe.ballShell 5
    change b5 + 51 * 8376 = 21 * 153192 + 23 * 456 at hRec5
    omega
  have hVol4 : ballVol3434 4 = 162049 := by
    unfold ballVol3434
    simp only [Finset.sum_range_succ, Finset.range_zero, Finset.sum_empty, Nat.zero_add,
               h0, h1, h2, h3, h4]
  have hVol5 : ballVol3434 5 = 2962393 := by
    have hStep : ballVol3434 5 = ballVol3434 4 + Vibe.ballShell 5 := by
      unfold ballVol3434
      exact Finset.sum_range_succ Vibe.ballShell 5
    rw [hStep, hVol4, h5]
  refine ⟨⟨h4, hVol4, h5, hVol5⟩, ?_, ?_, ?_⟩
  · rw [hVol5]; decide
  · rw [hVol4, hVol5]; decide
  · intro R hR
    refine ⟨cube_upper_lt_pow18 R hR, ?_⟩
    have hShellLe : Vibe.ballShell R ≤ ballVol3434 R := by
      unfold ballVol3434
      exact Finset.single_le_sum (f := Vibe.ballShell) (fun _ _ => Nat.zero_le _)
        (Finset.mem_range.mpr (Nat.lt_succ_self R))
    exact le_trans (ballShell_ge_pow18 R) hShellLe


/-! ## Section 5: 3-Register Bennett Reversible Chained CAM vs Unitary No-Attractor Obstruction -/

/-- Three-register state of a `N`-dock chained CAM: `(dockWords, ancillaFlags, outputFlags)`. -/
abbrev CamState (N : ℕ) :=
  (Fin N → Fin dockStateCapacity) × (Fin N → Bool) × (Fin N → Bool)

/-- Reversible compute / uncompute gate `G_compute`: XOR predicate match bit into ancilla register. -/
def bennettCompute {N : ℕ} (pred : Fin dockStateCapacity → Bool) (s : CamState N) : CamState N :=
  (s.1, fun d => xor (s.2.1 d) (pred (s.1 d)), s.2.2)

/-- Reversible copy gate `G_copy`: XOR ancilla register into output register. -/
def bennettCopy {N : ℕ} (s : CamState N) : CamState N :=
  (s.1, s.2.1, fun d => xor (s.2.2 d) (s.2.1 d))

/-- Full forward 3-register Bennett cycle `G_uncompute ∘ G_copy ∘ G_compute`. -/
def bennettForward {N : ℕ} (pred : Fin dockStateCapacity → Bool) (s : CamState N) : CamState N :=
  bennettCompute pred (bennettCopy (bennettCompute pred s))

/-- Explicit bijective inverse `B^{-1} = G_compute ∘ G_copy ∘ G_uncompute`. -/
def bennettInverse {N : ℕ} (pred : Fin dockStateCapacity → Bool) (s : CamState N) : CamState N :=
  bennettCompute pred (bennettCopy (bennettCompute pred s))

/-- Broken cycle omitting Bennett uncomputation (`G_copy ∘ G_compute`). -/
def bennettSkipUncompute {N : ℕ} (pred : Fin dockStateCapacity → Bool) (s : CamState N) :
    CamState N :=
  bennettCopy (bennettCompute pred s)

/-- Exact real squared Euclidean norm `||v||^2 = sum_i |v_i|^2` on `C^n`. -/
noncomputable def cVecNormSq {n : ℕ} (v : Fin n → ℂ) : ℝ :=
  ∑ i : Fin n, Complex.normSq (v i)

/-- Exact real Euclidean distance `||psi - phi|| = sqrt(sum_i |psi_i - phi_i|^2)` on `C^n`. -/
noncomputable def cVecDist {n : ℕ} (ψ φ : Fin n → ℂ) : ℝ :=
  Real.sqrt (cVecNormSq (ψ - φ))

private theorem cVecNormSq_eq_re_dot {n : ℕ} (v : Fin n → ℂ) :
    cVecNormSq v = (star v ⬝ᵥ v).re := by
  unfold cVecNormSq dotProduct
  rw [Complex.re_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  have hConj : (star v i * v i).re = Complex.normSq (v i) := by
    change (starRingEnd ℂ (v i) * v i).re = Complex.normSq (v i)
    simp only [Complex.mul_re, Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
    ring
  exact hConj.symm

private theorem cVecNormSq_pos_of_ne_zero {n : ℕ} {v : Fin n → ℂ} (hv : v ≠ 0) :
    0 < cVecNormSq v := by
  have hEx : ∃ i : Fin n, v i ≠ 0 := by
    by_contra hAll
    apply hv
    funext i
    by_contra hNe
    exact hAll ⟨i, hNe⟩
  rcases hEx with ⟨i0, hi0⟩
  have hPos : 0 < Complex.normSq (v i0) := Complex.normSq_pos.mpr hi0
  have hLe : Complex.normSq (v i0) ≤ cVecNormSq v :=
    Finset.single_le_sum (fun i _ => Complex.normSq_nonneg (v i)) (Finset.mem_univ i0)
  linarith

private theorem unitary_inner_pres {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) (ψ φ : Fin n → ℂ) :
    star (U.mulVec ψ) ⬝ᵥ U.mulVec φ = star ψ ⬝ᵥ φ := by
  calc
    star (U.mulVec ψ) ⬝ᵥ U.mulVec φ
        = (star ψ ᵥ* Uᴴ) ⬝ᵥ U.mulVec φ := by rw [Matrix.star_mulVec]
    _ = star ψ ⬝ᵥ (Uᴴ.mulVec (U.mulVec φ)) := by rw [← Matrix.dotProduct_mulVec]
    _ = star ψ ⬝ᵥ ((Uᴴ * U).mulVec φ) := by rw [Matrix.mulVec_mulVec]
    _ = star ψ ⬝ᵥ φ := by rw [hU, Matrix.one_mulVec]

/-- **Headline Theorem 5 (`thm_cham_bennett_chained_cam_vs_unitary_no_attractor`):**
    1. **Exact 3-register Bennett chained CAM reversibility:** For EVERY `N`, EVERY chained dock
       predicate `pred`, and EVERY word array `words`:
       - Forward execution from zeroed `(ancilla, output)` writes exact matches `pred (words d)`
         into `output`, preserves `words` identically, and leaves `0` residual ancilla bits.
       - `bennettInverse pred` is a true global two-sided bijection (`B^{-1} (B s) = s` and
         `B (B^{-1} s) = s` for EVERY `CamState N`).
       - Omitting uncomputation (`bennettSkipUncompute`) leaves a nonzero residual ancilla bit at
         every matching dock.
    2. **Unitary bare-beat no-attractor obstruction:** For EVERY finite dimension `n`, EVERY
       unitary operator `U` (`Uᴴ * U = 1`), EVERY fixed point `φ*` (`U φ* = φ*`), EVERY distinct
       cue `ψ != φ*`, and EVERY beat `t : N`, `||U^t ψ - φ*|| = ||ψ - φ*|| > 0` identically
       (using `Vibe.iter U.mulVec t`), forbidding basin contraction under bare unitary evolution. -/
theorem thm_cham_bennett_chained_cam_vs_unitary_no_attractor :
    (∀ {N : ℕ} (pred : Fin dockStateCapacity → Bool) (words : Fin N → Fin dockStateCapacity),
      bennettForward pred (words, fun _ => false, fun _ => false) =
        (words, fun _ => false, fun d => pred (words d))) ∧
    (∀ {N : ℕ} (pred : Fin dockStateCapacity → Bool) (s : CamState N),
      bennettInverse pred (bennettForward pred s) = s ∧
      bennettForward pred (bennettInverse pred s) = s) ∧
    (∀ {N : ℕ} (pred : Fin dockStateCapacity → Bool) (words : Fin N → Fin dockStateCapacity)
      (d : Fin N),
      pred (words d) = true →
      (bennettSkipUncompute pred (words, fun _ => false, fun _ => false)).2.1 d = true) ∧
    (∀ {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ), Uᴴ * U = 1 →
      ∀ (φStar ψ : Fin n → ℂ), U.mulVec φStar = φStar → ψ ≠ φStar →
        ∀ t : ℕ,
          0 < cVecDist ψ φStar ∧
          cVecDist (Vibe.iter U.mulVec t ψ) φStar = cVecDist ψ φStar ∧
          ¬ (cVecDist (Vibe.iter U.mulVec t ψ) φStar < cVecDist ψ φStar)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro N pred words
    unfold bennettForward bennettCopy bennettCompute
    refine Prod.ext rfl (Prod.ext ?_ ?_)
    · funext d; dsimp only; cases pred (words d) <;> rfl
    · funext d; dsimp only; cases pred (words d) <;> rfl
  · intro N pred ⟨w, a, o⟩
    have hInv : bennettForward pred (bennettForward pred (w, a, o)) = (w, a, o) := by
      unfold bennettForward bennettCopy bennettCompute
      refine Prod.ext rfl (Prod.ext ?_ ?_)
      · funext d; dsimp only; cases a d <;> cases pred (w d) <;> rfl
      · funext d; dsimp only; cases o d <;> cases a d <;> cases pred (w d) <;> rfl
    exact ⟨hInv, hInv⟩
  · intro N pred words d hd
    unfold bennettSkipUncompute bennettCopy bennettCompute
    simp [hd]
  · intro n U hU φStar ψ hFix hNe t
    have hDist1 : ∀ x y : Fin n → ℂ, cVecDist (U.mulVec x) (U.mulVec y) = cVecDist x y := by
      intro x y
      unfold cVecDist
      congr 1
      rw [← Matrix.mulVec_sub, cVecNormSq_eq_re_dot, cVecNormSq_eq_re_dot,
          unitary_inner_pres U hU]
    have hDistIter : ∀ (k : ℕ) (x y : Fin n → ℂ),
        cVecDist (Vibe.iter U.mulVec k x) (Vibe.iter U.mulVec k y) = cVecDist x y := by
      intro k
      induction k with
      | zero => intro x y; rfl
      | succ m ih =>
        intro x y
        change cVecDist (U.mulVec (Vibe.iter U.mulVec m x)) (U.mulVec (Vibe.iter U.mulVec m y)) =
          cVecDist x y
        rw [hDist1, ih]
    have hFixIter : ∀ k : ℕ, Vibe.iter U.mulVec k φStar = φStar := by
      intro k
      induction k with
      | zero => rfl
      | succ m ih =>
        change U.mulVec (Vibe.iter U.mulVec m φStar) = φStar
        rw [ih, hFix]
    have hDiffNe : ψ - φStar ≠ 0 := sub_ne_zero.mpr hNe
    have hPos : 0 < cVecDist ψ φStar := Real.sqrt_pos.mpr (cVecNormSq_pos_of_ne_zero hDiffNe)
    have hEq : cVecDist (Vibe.iter U.mulVec t ψ) φStar = cVecDist ψ φStar := by
      have hT := hDistIter t ψ φStar
      rw [hFixIter t] at hT
      exact hT
    exact ⟨hPos, hEq, by rw [hEq]; exact lt_irrefl _⟩

end ChainedHyperbolicAssociativeMemory
end Vibe

end
