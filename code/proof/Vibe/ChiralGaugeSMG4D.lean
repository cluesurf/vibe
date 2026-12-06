/-!
# Vibe Theory: Coupled 3+1D Chiral Gauge Symmetric Mass Generation on `D_4` with Dynamical Gauge Links

Scope: Finite-lattice anomaly-free vs anomalous Gauss selection, coupled gauge-SMG zero-condensate identities, Luttinger-zero mirror-wall decoupling algebra, and explicit continuum chiral-gauge boundaries.
Does not prove: Non-perturbative 3+1D continuum chiral gauge theory existence or dynamical mass generation across infinite-volume gauge fluctuations.

Pure Lean `4.35.0` formal verification module (`0` external imports, `0` Mathlib, `0` `sorry`,
`0` custom `axiom`, `0` `native_decide`, `0` `unsafe`, `0` `open Classical`) establishing four
machine-checked headline theorems:

1. `Vibe.ChiralGaugeSMG4D.thm_cgsmg_anomaly_free_vs_anomalous_gauss_selection`:
   Proves algebraically that for `1+1D` Wang-Wen `3-4-5-0` chiral fermions (`q = (3, 4, -5, 0)`),
   the quadratic gauge anomaly `3^2 + 4^2 - 5^2 = 0` and gravitational balance `2 - 2 = 0` cancel
   while the naive cubic sum `3^3 + 4^3 - 5^3 = -34 != 0` separates 1+1D from 3+1D, constructs the
   exact Haldane null vectors `l_1 = (-1, 2, 1, 2)` and `l_2 = (2, 1, 2, -1)` (`l_a^T K l_b = 0`,
   `q . l_a = 0`), proves exact all-state local Gauss-law commutation `[H_SMG(U), G_v] = 0` across
   arbitrary `U(1)` and `Z_3`/`Z_4` clock links, proves all six `3+1D` `Spin(10)` 16-Weyl anomaly
   cancellations plus `U(1)_{B-L}` neutrality and exact `16 x 16` `[H_Cayley, Q_z2] = 0`, and
   contrasts against the anomalous `3-4-4-0` (`9 != 0`, Gauss violations `1 != 0`, `2 != 0`) and
   `15`-Weyl controls (`-216 != 0`, `-6 != 0`, `-27 != 0`, `-3 != 0`, odd count).
2. `Vibe.ChiralGaugeSMG4D.thm_cgsmg_coupled_gauge_smg_zero_condensate`:
   Proves unconditionally for EVERY finite dimension `n : Nat`, EVERY coupled Hamiltonian
   `H(g, V_SMG) = H_kin + V_SMG * H_SMG + g^2 * H_gauge` commuting with an orthogonal involution
   `S` (`S^T S = I`), EVERY coupling `(g, V_SMG)`, and EVERY `S`-odd bilinear observable
   (`S^T B S = -B`), that every unique ground state (and every `S`-eigenstate `S psi = +- psi`)
   satisfies `<psi | B | psi> = 0` identically, and instantiates this directly on the concrete
   `16 x 16` 14-term `Spin(7)` Cayley-4-form Hamiltonian (`H_Cayley * omega16 = -14 * omega16`)
   proving all `28/28` Majorana bilinear condensates vanish identically (`(0, 0)` in `Z[i]`).
3. `Vibe.ChiralGaugeSMG4D.thm_cgsmg_luttinger_zero_and_mirror_wall_decoupling`:
   Proves the exact single-particle Lehmann Green's function pole-minus-zero spectral sum rule
   `(1/2)(1/(z - Delta) + 1/(z + Delta)) = z / (z^2 - Delta^2)` with `G(0) = 0`, general
   multi-pole particle-hole cancellation `sum_k (w_k/(0 - dE_k) + w_k/(0 + dE_k)) = 0`, bounded
   imaginary-frequency resolvent `|G(i eta)|^2 <= 1/(4 Delta^2)`, exact 5D `D_4` domain-wall
   exponential suppression `r^{L_s}` (`0 < r < 1`) with `L_s = 4, 6, 8, 12` certificates, and
   exact 24-root `D_4` `W(F_4)` 2nd and 4th moment rotational isotropy together with an explicit
   equal-norm `Z^4` hypercubic 4th-moment anisotropy separation witness (`32 != 8`).
4. `Vibe.ChiralGaugeSMG4D.thm_cgsmg_tier_c_continuum_chiral_gauge_boundary`:
   Formal Tier-C epistemic scope boundary proving strict positivity of finite-wall overlap `r^{L_s}`
   and finite-volume IR cutoff `1/(L + 1)` at every finite size, together with a general
   finite-window indistinguishability theorem on observable sequences `Nat -> Nat -> Q` showing any
   certificate inspecting only `L <= Lmax` and `Ls <= LsMax` agrees identically on a persistent
   uniformly gapped zero-condensate sequence and a late-onset collapsed/condensed sequence.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Pure Lean `4.35.0` Theorems Below):**
  All four public headline theorems `thm_cgsmg_*` in `Vibe.ChiralGaugeSMG4D`.
- **Tier B (Zero-Dep Pure-Rust Exact Diagonalization & TypeScript Verifier):**
  Implemented in `code/compute/physics/chiral-gauge-smg-4d-rust/` and audited fail-closed in
  `test/verify/chiral-gauge-smg-4d.ts`.
- **Tier C (Honest Open Continuum Boundary):**
  Formalized explicitly in Theorem 4 (`thm_cgsmg_tier_c_continuum_chiral_gauge_boundary`).
-/

set_option autoImplicit false

namespace Vibe
namespace ChiralGaugeSMG4D

/-! ## Section 0: Exact Pure-Lean Rational Field `Q`, Finite Sums & Finite-Hilbert Matrix Algebra -/

/-- Unreduced rational pair `(num, den)` with strictly positive denominator `0 < den`. -/
structure RatRaw where
  num : Int
  den : Int
  den_pos : 0 < den

/-- Exact cross-multiplied equivalence relation on `RatRaw`. -/
def ratEqv (a b : RatRaw) : Prop :=
  a.num * b.den = b.num * a.den

infix:50 " ≈q " => ratEqv

instance (a b : RatRaw) : Decidable (a ≈q b) :=
  inferInstanceAs (Decidable (a.num * b.den = b.num * a.den))

private theorem ratEqv_refl (a : RatRaw) : a ≈q a := rfl

private theorem ratEqv_symm {a b : RatRaw} (h : a ≈q b) : b ≈q a := h.symm

private theorem ratEqv_trans {a b c : RatRaw} (h1 : a ≈q b) (h2 : b ≈q c) : a ≈q c := by
  unfold ratEqv at h1 h2 ⊢
  have hb : b.den ≠ 0 := by have := b.den_pos; omega
  have hScaled : a.num * c.den * b.den = c.num * a.den * b.den := by
    calc a.num * c.den * b.den
        = (a.num * b.den) * c.den := by rw [Int.mul_right_comm]
      _ = (b.num * a.den) * c.den := by rw [h1]
      _ = (b.num * c.den) * a.den := by rw [Int.mul_right_comm]
      _ = (c.num * b.den) * a.den := by rw [h2]
      _ = c.num * a.den * b.den := by rw [Int.mul_right_comm]
  exact Int.eq_of_mul_eq_mul_right hb hScaled

private def ratRawSetoid : Setoid RatRaw where
  r := ratEqv
  iseqv := ⟨ratEqv_refl, ratEqv_symm, ratEqv_trans⟩

/-- Exact rational numbers `Q := Quotient ratRawSetoid` with zero Mathlib dependencies. -/
def Q : Type := Quotient ratRawSetoid

def qMk (n : Int) (d : Int) (hd : 0 < d) : Q :=
  Quotient.mk ratRawSetoid ⟨n, d, hd⟩

def qOfInt (z : Int) : Q :=
  qMk z 1 (by omega)

private def qZero : Q := qOfInt 0
private def qOne : Q := qOfInt 1
def qTwo : Q := qOfInt 2
def qHalf : Q := qMk 1 2 (by omega)

private def rawAdd (a b : RatRaw) : RatRaw :=
  ⟨a.num * b.den + b.num * a.den, a.den * b.den, Int.mul_pos a.den_pos b.den_pos⟩

private def rawNeg (a : RatRaw) : RatRaw :=
  ⟨-a.num, a.den, a.den_pos⟩

private def rawMul (a b : RatRaw) : RatRaw :=
  ⟨a.num * b.num, a.den * b.den, Int.mul_pos a.den_pos b.den_pos⟩

private def rawInv (a : RatRaw) : RatRaw :=
  if h : 0 < a.num then ⟨a.den, a.num, h⟩
  else if hn : a.num < 0 then ⟨-a.den, -a.num, by omega⟩
  else ⟨0, 1, by omega⟩

private theorem rawAdd_compat {a1 a2 b1 b2 : RatRaw} (ha : a1 ≈q a2) (hb : b1 ≈q b2) :
    rawAdd a1 b1 ≈q rawAdd a2 b2 := by
  dsimp only [ratEqv, rawAdd] at ha hb ⊢
  simp only [Int.add_mul]
  have h1 : a1.num * b1.den * (a2.den * b2.den) = a2.num * b2.den * (a1.den * b1.den) := by
    have p1 : a1.num * b1.den * (a2.den * b2.den) = (a1.num * a2.den) * (b1.den * b2.den) := by ac_rfl
    have p2 : a2.num * b2.den * (a1.den * b1.den) = (a2.num * a1.den) * (b1.den * b2.den) := by ac_rfl
    rw [p1, ha, p2]
  have h2 : b1.num * a1.den * (a2.den * b2.den) = b2.num * a2.den * (a1.den * b1.den) := by
    have p1 : b1.num * a1.den * (a2.den * b2.den) = (b1.num * b2.den) * (a1.den * a2.den) := by ac_rfl
    have p2 : b2.num * a2.den * (a1.den * b1.den) = (b2.num * b1.den) * (a1.den * a2.den) := by ac_rfl
    rw [p1, hb, p2]
  rw [h1, h2]

private theorem rawNeg_compat {a1 a2 : RatRaw} (ha : a1 ≈q a2) :
    rawNeg a1 ≈q rawNeg a2 := by
  dsimp only [ratEqv, rawNeg] at ha ⊢
  rw [Int.neg_mul, Int.neg_mul, ha]

private theorem rawMul_compat {a1 a2 b1 b2 : RatRaw} (ha : a1 ≈q a2) (hb : b1 ≈q b2) :
    rawMul a1 b1 ≈q rawMul a2 b2 := by
  dsimp only [ratEqv, rawMul] at ha hb ⊢
  have p1 : a1.num * b1.num * (a2.den * b2.den) = (a1.num * a2.den) * (b1.num * b2.den) := by ac_rfl
  have p2 : a2.num * b2.num * (a1.den * b1.den) = (a2.num * a1.den) * (b2.num * b1.den) := by ac_rfl
  rw [p1, ha, hb, p2]

private theorem rawInv_compat {a1 a2 : RatRaw} (ha : a1 ≈q a2) :
    rawInv a1 ≈q rawInv a2 := by
  dsimp only [ratEqv, rawInv] at ha ⊢
  have d1 : 0 < a1.den := a1.den_pos
  have d2 : 0 < a2.den := a2.den_pos
  by_cases h1p : 0 < a1.num <;> by_cases h2p : 0 < a2.num
  · simp only [h1p, h2p, ↓reduceDIte]
    have p1 : a1.den * a2.num = a2.num * a1.den := by ac_rfl
    have p2 : a2.den * a1.num = a1.num * a2.den := by ac_rfl
    rw [p1, p2, ha]
  · exfalso
    by_cases h2n : a2.num < 0
    · have p1 : 0 < a1.num * a2.den := Int.mul_pos h1p d2
      have p2 : a2.num * a1.den < 0 := Int.mul_neg_of_neg_of_pos h2n d1
      omega
    · have h2z : a2.num = 0 := by omega
      have p1 : 0 < a1.num * a2.den := Int.mul_pos h1p d2
      rw [h2z, Int.zero_mul] at ha
      omega
  · exfalso
    by_cases h1n : a1.num < 0
    · have p1 : a1.num * a2.den < 0 := Int.mul_neg_of_neg_of_pos h1n d2
      have p2 : 0 < a2.num * a1.den := Int.mul_pos h2p d1
      omega
    · have h1z : a1.num = 0 := by omega
      have p2 : 0 < a2.num * a1.den := Int.mul_pos h2p d1
      rw [h1z, Int.zero_mul] at ha
      omega
  · by_cases h1n : a1.num < 0 <;> by_cases h2n : a2.num < 0
    · simp only [h1p, h2p, h1n, h2n, ↓reduceDIte, Int.neg_mul, Int.mul_neg]
      have p1 : a1.den * a2.num = a2.num * a1.den := by ac_rfl
      have p2 : a2.den * a1.num = a1.num * a2.den := by ac_rfl
      rw [p1, p2, ha]
    · exfalso
      have h2z : a2.num = 0 := by omega
      have p1 : a1.num * a2.den < 0 := Int.mul_neg_of_neg_of_pos h1n d2
      rw [h2z, Int.zero_mul] at ha
      omega
    · exfalso
      have h1z : a1.num = 0 := by omega
      have p2 : a2.num * a1.den < 0 := Int.mul_neg_of_neg_of_pos h2n d1
      rw [h1z, Int.zero_mul] at ha
      omega
    · simp only [h1p, h2p, h1n, h2n, ↓reduceDIte]

private def qAdd (a b : Q) : Q :=
  Quotient.liftOn₂ a b (fun x y => Quotient.mk ratRawSetoid (rawAdd x y))
    (fun _ _ _ _ ha hb => Quotient.sound (rawAdd_compat ha hb))

private def qNeg (a : Q) : Q :=
  Quotient.liftOn a (fun x => Quotient.mk ratRawSetoid (rawNeg x))
    (fun _ _ ha => Quotient.sound (rawNeg_compat ha))

private def qSub (a b : Q) : Q :=
  qAdd a (qNeg b)

private def qMul (a b : Q) : Q :=
  Quotient.liftOn₂ a b (fun x y => Quotient.mk ratRawSetoid (rawMul x y))
    (fun _ _ _ _ ha hb => Quotient.sound (rawMul_compat ha hb))

def qInv (a : Q) : Q :=
  Quotient.liftOn a (fun x => Quotient.mk ratRawSetoid (rawInv x))
    (fun _ _ ha => Quotient.sound (rawInv_compat ha))

private def qDiv (a b : Q) : Q :=
  qMul a (qInv b)

private def qPow (a : Q) : Nat → Q
  | 0 => qOne
  | k + 1 => qMul a (qPow a k)

def qPos (a : Q) : Prop :=
  Quotient.liftOn a (fun x => 0 < x.num)
    (fun x y hxy => propext (by
      have dx := x.den_pos
      have dy := y.den_pos
      change x.num * y.den = y.num * x.den at hxy
      constructor
      · intro hx
        have p : 0 < x.num * y.den := Int.mul_pos hx dy
        rw [hxy] at p
        by_cases hy : 0 < y.num
        · exact hy
        · have hy0 : y.num ≤ 0 := by omega
          have p2 : y.num * x.den ≤ 0 := Int.mul_nonpos_of_nonpos_of_nonneg hy0 (by omega)
          omega
      · intro hy
        have p : 0 < y.num * x.den := Int.mul_pos hy dx
        rw [← hxy] at p
        by_cases hx : 0 < x.num
        · exact hx
        · have hx0 : x.num ≤ 0 := by omega
          have p2 : x.num * y.den ≤ 0 := Int.mul_nonpos_of_nonpos_of_nonneg hx0 (by omega)
          omega))

private def qLt (a b : Q) : Prop :=
  qPos (qSub b a)

private def qLe (a b : Q) : Prop :=
  qLt a b ∨ a = b

instance : Zero Q := ⟨qZero⟩
instance : One Q := ⟨qOne⟩
instance : Add Q := ⟨qAdd⟩
instance : Neg Q := ⟨qNeg⟩
instance : Sub Q := ⟨qSub⟩
instance : Mul Q := ⟨qMul⟩
instance : Div Q := ⟨qDiv⟩
instance : HPow Q Nat Q := ⟨qPow⟩
instance : LT Q := ⟨qLt⟩
instance : LE Q := ⟨qLe⟩

private theorem qAdd_comm (a b : Q) : a + b = b + a := by
  induction a using Quotient.ind with | _ x =>
  induction b using Quotient.ind with | _ y =>
  apply Quotient.sound
  change (x.num * y.den + y.num * x.den) * (y.den * x.den) =
    (y.num * x.den + x.num * y.den) * (x.den * y.den)
  have h1 : x.num * y.den + y.num * x.den = y.num * x.den + x.num * y.den := Int.add_comm _ _
  have h2 : y.den * x.den = x.den * y.den := Int.mul_comm _ _
  rw [h1, h2]

private theorem qAdd_assoc (a b c : Q) : (a + b) + c = a + (b + c) := by
  induction a using Quotient.ind with | _ x =>
  induction b using Quotient.ind with | _ y =>
  induction c using Quotient.ind with | _ z =>
  apply Quotient.sound
  change ((x.num * y.den + y.num * x.den) * z.den + z.num * (x.den * y.den)) *
      (x.den * (y.den * z.den)) =
    (x.num * (y.den * z.den) + (y.num * z.den + z.num * y.den) * x.den) *
      ((x.den * y.den) * z.den)
  simp only [Int.add_mul]
  have t1 : x.num * y.den * z.den * (x.den * (y.den * z.den)) =
      x.num * (y.den * z.den) * (x.den * y.den * z.den) := by ac_rfl
  have t2 : y.num * x.den * z.den * (x.den * (y.den * z.den)) =
      y.num * z.den * x.den * (x.den * y.den * z.den) := by ac_rfl
  have t3 : z.num * (x.den * y.den) * (x.den * (y.den * z.den)) =
      z.num * y.den * x.den * (x.den * y.den * z.den) := by ac_rfl
  rw [t1, t2, t3]
  simp only [Int.add_assoc]

private theorem qAdd_zero (a : Q) : a + 0 = a := by
  induction a using Quotient.ind with | _ x =>
  apply Quotient.sound
  change (x.num * 1 + 0 * x.den) * x.den = x.num * (x.den * 1)
  simp [Int.mul_one, Int.zero_mul, Int.add_zero]

private theorem qZero_add (a : Q) : 0 + a = a := by
  rw [qAdd_comm, qAdd_zero]

private theorem qAdd_neg (a : Q) : a + (-a) = 0 := by
  induction a using Quotient.ind with | _ x =>
  apply Quotient.sound
  change (x.num * x.den + (-x.num) * x.den) * 1 = 0 * (x.den * x.den)
  rw [← Int.add_mul, Int.add_right_neg, Int.zero_mul, Int.zero_mul, Int.zero_mul]

private theorem qNeg_add (a : Q) : (-a) + a = 0 := by
  rw [qAdd_comm, qAdd_neg]

private theorem qMul_comm (a b : Q) : a * b = b * a := by
  induction a using Quotient.ind with | _ x =>
  induction b using Quotient.ind with | _ y =>
  apply Quotient.sound
  change (x.num * y.num) * (y.den * x.den) = (y.num * x.num) * (x.den * y.den)
  ac_rfl

private theorem qMul_assoc (a b c : Q) : (a * b) * c = a * (b * c) := by
  induction a using Quotient.ind with | _ x =>
  induction b using Quotient.ind with | _ y =>
  induction c using Quotient.ind with | _ z =>
  apply Quotient.sound
  change (x.num * y.num * z.num) * (x.den * (y.den * z.den)) =
    (x.num * (y.num * z.num)) * (x.den * y.den * z.den)
  ac_rfl

private theorem qMul_one (a : Q) : a * 1 = a := by
  induction a using Quotient.ind with | _ x =>
  apply Quotient.sound
  change (x.num * 1) * x.den = x.num * (x.den * 1)
  simp [Int.mul_one]

private theorem qOne_mul (a : Q) : 1 * a = a := by
  rw [qMul_comm, qMul_one]

private theorem qMul_zero (a : Q) : a * 0 = 0 := by
  induction a using Quotient.ind with | _ x =>
  apply Quotient.sound
  change (x.num * 0) * 1 = 0 * (x.den * 1)
  simp [Int.mul_zero, Int.zero_mul]

private theorem qZero_mul (a : Q) : 0 * a = 0 := by
  rw [qMul_comm, qMul_zero]

private theorem qMul_add (a b c : Q) : a * (b + c) = a * b + a * c := by
  induction a using Quotient.ind with | _ x =>
  induction b using Quotient.ind with | _ y =>
  induction c using Quotient.ind with | _ z =>
  apply Quotient.sound
  change (x.num * (y.num * z.den + z.num * y.den)) * (x.den * y.den * (x.den * z.den)) =
    ((x.num * y.num) * (x.den * z.den) + (x.num * z.num) * (x.den * y.den)) * (x.den * (y.den * z.den))
  simp only [Int.mul_add, Int.add_mul]
  have t1 : x.num * (y.num * z.den) * (x.den * y.den * (x.den * z.den)) =
      x.num * y.num * (x.den * z.den) * (x.den * (y.den * z.den)) := by ac_rfl
  have t2 : x.num * (z.num * y.den) * (x.den * y.den * (x.den * z.den)) =
      x.num * z.num * (x.den * y.den) * (x.den * (y.den * z.den)) := by ac_rfl
  rw [t1, t2]

private theorem qAdd_mul (a b c : Q) : (a + b) * c = a * c + b * c := by
  rw [qMul_comm, qMul_add, qMul_comm c a, qMul_comm c b]

private theorem qNeg_eq_negOne_mul (a : Q) : -a = qMk (-1) 1 (by omega) * a := by
  induction a using Quotient.ind with | _ x =>
  apply Quotient.sound
  change (-x.num) * (1 * x.den) = ((-1) * x.num) * x.den
  have h1 : (-1 : Int) * x.num = -x.num := by simp
  rw [Int.one_mul, h1, Int.neg_mul]

private theorem qNeg_mul (a b : Q) : (-a) * b = -(a * b) := by
  rw [qNeg_eq_negOne_mul a, qMul_assoc, ← qNeg_eq_negOne_mul]

private theorem qMul_neg (a b : Q) : a * (-b) = -(a * b) := by
  rw [qMul_comm, qNeg_mul, qMul_comm]

private theorem qNeg_neg (a : Q) : -(-a) = a := by
  induction a using Quotient.ind with | _ x =>
  apply Quotient.sound
  change (-(-x.num)) * x.den = x.num * x.den
  rw [Int.neg_neg]

private theorem qNeg_zero : -(0 : Q) = 0 := by
  apply Quotient.sound
  change (-0 : Int) * 1 = 0 * 1
  omega

private theorem qNeg_add_dist (a b : Q) : -(a + b) = (-a) + (-b) := by
  rw [qNeg_eq_negOne_mul, qMul_add, ← qNeg_eq_negOne_mul, ← qNeg_eq_negOne_mul]

private theorem qSub_eq_add_neg (a b : Q) : a - b = a + (-b) := rfl

private theorem qSub_self (a : Q) : a - a = 0 := qAdd_neg a

private theorem qAdd_left_cancel {a b c : Q} (h : a + b = a + c) : b = c := by
  have h1 : (-a) + (a + b) = (-a) + (a + c) := congrArg (fun t => (-a) + t) h
  rw [← qAdd_assoc, qNeg_add, qZero_add, ← qAdd_assoc, qNeg_add, qZero_add] at h1
  exact h1

private theorem qEq_neg_iff_zero {x : Q} (h : x = -x) : x = 0 := by
  have h2 : qTwo = (1 : Q) + 1 := by
    apply Quotient.sound
    change (2 : Int) * (1 * 1) = (1 * 1 + 1 * 1) * 1
    omega
  have hx : qTwo * x = 0 := by
    rw [h2, qAdd_mul, qOne_mul]
    have hstep : x + x = x + (-x) := congrArg (fun t => x + t) h
    rw [hstep, qAdd_neg]
  have hinv : qHalf * qTwo = (1 : Q) := by
    apply Quotient.sound
    change (1 * 2 : Int) * 1 = 1 * (2 * 1)
    omega
  have h0 : qHalf * (qTwo * x) = qHalf * 0 := congrArg (fun t => qHalf * t) hx
  rw [← qMul_assoc, hinv, qOne_mul, qMul_zero] at h0
  exact h0

private theorem qMul_inv_cancel {a : Q} (ha : a ≠ 0) : a * qInv a = 1 := by
  induction a using Quotient.ind with | _ x =>
  have hx0 : x.num ≠ 0 := by
    intro h0
    apply ha
    apply Quotient.sound
    change x.num * 1 = 0 * x.den
    rw [h0, Int.zero_mul, Int.zero_mul]
  apply Quotient.sound
  change (rawMul x (rawInv x)).num * 1 = 1 * (rawMul x (rawInv x)).den
  unfold rawMul rawInv
  by_cases hp : 0 < x.num
  · simp only [hp, ↓reduceDIte]
    ac_rfl
  · have hn : x.num < 0 := by omega
    simp only [hp, hn, ↓reduceDIte]
    simp only [Int.mul_neg]
    ac_rfl

private theorem qInv_mul_cancel {a : Q} (ha : a ≠ 0) : qInv a * a = 1 := by
  rw [qMul_comm, qMul_inv_cancel ha]

private theorem qAdd_ne_zero_of_pos {a b : Q} (ha : qPos a) (hb : qPos b) : a + b ≠ 0 := by
  induction a using Quotient.ind with | _ x =>
  induction b using Quotient.ind with | _ y =>
  intro h0
  have heq := Quotient.exact h0
  change (x.num * y.den + y.num * x.den) * 1 = 0 * (x.den * y.den) at heq
  rw [Int.mul_one, Int.zero_mul] at heq
  have hx : 0 < x.num := ha
  have hy : 0 < y.num := hb
  have p1 : 0 < x.num * y.den := Int.mul_pos hx y.den_pos
  have p2 : 0 < y.num * x.den := Int.mul_pos hy x.den_pos
  omega

private theorem qPos_mul {a b : Q} (ha : qPos a) (hb : qPos b) : qPos (a * b) := by
  induction a using Quotient.ind with | _ x =>
  induction b using Quotient.ind with | _ y =>
  exact Int.mul_pos ha hb

private theorem qPos_add {a b : Q} (ha : qPos a) (hb : qPos b) : qPos (a + b) := by
  induction a using Quotient.ind with | _ x =>
  induction b using Quotient.ind with | _ y =>
  have p1 : 0 < x.num * y.den := Int.mul_pos ha y.den_pos
  have p2 : 0 < y.num * x.den := Int.mul_pos hb x.den_pos
  change 0 < x.num * y.den + y.num * x.den
  omega

private theorem qPos_ne_zero {a : Q} (ha : qPos a) : a ≠ 0 := by
  induction a using Quotient.ind with | _ x =>
  intro h0
  have heq := Quotient.exact h0
  change x.num * 1 = 0 * x.den at heq
  rw [Int.mul_one, Int.zero_mul] at heq
  have hx : 0 < x.num := ha
  omega

private theorem qNeg_pos_of_neg_pos {a : Q} (ha : qPos a) : ¬ qPos (-a) := by
  induction a using Quotient.ind with | _ x =>
  change ¬ (0 < -x.num)
  have hx : 0 < x.num := ha
  omega

private theorem qLt_trans {a b c : Q} (h1 : a < b) (h2 : b < c) : a < c := by
  have heq : c - a = (c - b) + (b - a) := by
    change c + (-a) = (c + (-b)) + (b + (-a))
    rw [qAdd_assoc, ← qAdd_assoc (-b) b (-a), qNeg_add, qZero_add]
  change qPos (c - a)
  rw [heq]
  exact qPos_add h2 h1

private theorem qPow_pos {r : Q} (hr : qPos r) : ∀ k : Nat, qPos (r ^ k)
  | 0 => by change 0 < (1 : Int); omega
  | k + 1 => qPos_mul hr (qPow_pos hr k)

private theorem qPow_mul_lt_of_lt_one {r : Q} (hr0 : qPos r) (hr1 : r < 1) :
    ∀ k : Nat, r ^ (k + 1) < r ^ k
  | 0 => by
    change (r * 1) < 1
    rw [qMul_one]
    exact hr1
  | k + 1 => by
    have ih := qPow_mul_lt_of_lt_one hr0 hr1 k
    change qPos (r ^ (k + 1) - r ^ (k + 2))
    have hStep : r ^ (k + 1) - r ^ (k + 2) = r * (r ^ k - r ^ (k + 1)) := by
      have h2 : r ^ (k + 2) = r * (r ^ (k + 1)) := rfl
      change r ^ (k + 1) + -(r ^ (k + 2)) = r * (r ^ k + -(r ^ (k + 1)))
      rw [h2, qMul_add, qMul_neg]
      rfl
    rw [hStep]
    exact qPos_mul hr0 ih

private theorem qPow_strictAnti {r : Q} (hr0 : qPos r) (hr1 : r < 1) :
    ∀ {m n : Nat}, m < n → r ^ n < r ^ m := by
  intro m n hmn
  induction n with
  | zero => omega
  | succ k ih =>
    by_cases hm : m = k
    · rw [hm]; exact qPow_mul_lt_of_lt_one hr0 hr1 k
    · have hlt : m < k := by omega
      exact qLt_trans (qPow_mul_lt_of_lt_one hr0 hr1 k) (ih hlt)

/-! ### Recursive Finite Sums, Finite-Dimensional Vectors `QVec`, and Matrices `QMat` -/

/-- Exact finite sum `∑_{i=0}^{n-1} f i` over `Q`, supporting arbitrary dimensions `n : Nat`. -/
def qFinSum (f : Nat → Q) : Nat → Q
  | 0 => 0
  | k + 1 => qFinSum f k + f k

private theorem qFinSum_congr {f g : Nat → Q} (n : Nat) (h : ∀ i, i < n → f i = g i) :
    qFinSum f n = qFinSum g n := by
  induction n with
  | zero => rfl
  | succ k ih =>
    simp only [qFinSum]
    rw [ih (fun i hi => h i (by omega)), h k (by omega)]

private theorem qFinSum_zero (n : Nat) : qFinSum (fun _ => (0 : Q)) n = 0 := by
  induction n with
  | zero => rfl
  | succ k ih => simp only [qFinSum, ih, qAdd_zero]

private theorem qFinSum_add (f g : Nat → Q) (n : Nat) :
    qFinSum (fun i => f i + g i) n = qFinSum f n + qFinSum g n := by
  induction n with
  | zero => simp only [qFinSum, qAdd_zero]
  | succ k ih =>
    simp only [qFinSum, ih]
    rw [qAdd_assoc, qAdd_assoc]
    congr 1
    rw [← qAdd_assoc, qAdd_comm (qFinSum g k) (f k), qAdd_assoc]

private theorem qFinSum_neg (f : Nat → Q) (n : Nat) :
    qFinSum (fun i => -(f i)) n = -(qFinSum f n) := by
  induction n with
  | zero =>
    apply Quotient.sound
    change (0 : Int) * 1 = (-0) * 1
    omega
  | succ k ih =>
    simp only [qFinSum, ih, qNeg_add_dist]

private theorem qFinSum_scale_left (c : Q) (f : Nat → Q) (n : Nat) :
    qFinSum (fun i => c * f i) n = c * qFinSum f n := by
  induction n with
  | zero => simp only [qFinSum, qMul_zero]
  | succ k ih => simp only [qFinSum, ih, qMul_add]

private theorem qFinSum_scale_right (f : Nat → Q) (c : Q) (n : Nat) :
    qFinSum (fun i => f i * c) n = qFinSum f n * c := by
  induction n with
  | zero => simp only [qFinSum, qZero_mul]
  | succ k ih => simp only [qFinSum, ih, qAdd_mul]

private theorem qFinSum_swap (f : Nat → Nat → Q) (m n : Nat) :
    qFinSum (fun i => qFinSum (fun j => f i j) n) m =
      qFinSum (fun j => qFinSum (fun i => f i j) m) n := by
  induction m with
  | zero =>
    simp only [qFinSum]
    exact (qFinSum_zero n).symm
  | succ k ih =>
    simp only [qFinSum, ih]
    exact (qFinSum_add (fun j => qFinSum (fun i => f i j) k) (fun j => f k j) n).symm

abbrev QVec := Nat → Q
abbrev QMat := Nat → Nat → Q

def qDot (n : Nat) (u v : QVec) : Q :=
  qFinSum (fun i => u i * v i) n

def qMatVec (n : Nat) (M : QMat) (v : QVec) : QVec :=
  fun i => qFinSum (fun j => M i j * v j) n

def qMatMul (n : Nat) (A B : QMat) : QMat :=
  fun i j => qFinSum (fun k => A i k * B k j) n

def qMatTrans (M : QMat) : QMat :=
  fun i j => M j i

def qMatAdd (A B : QMat) : QMat :=
  fun i j => A i j + B i j

def qMatNeg (A : QMat) : QMat :=
  fun i j => -(A i j)

def qMatScale (c : Q) (A : QMat) : QMat :=
  fun i j => c * A i j

def qMatId : QMat :=
  fun i j => if i = j then 1 else 0

def qVecScale (c : Q) (v : QVec) : QVec :=
  fun i => c * v i

private theorem qMatVec_congr (n : Nat) (M : QMat) (u v : QVec)
    (h : ∀ j, j < n → u j = v j) (i : Nat) :
    qMatVec n M u i = qMatVec n M v i :=
  qFinSum_congr n (fun j hj => by rw [h j hj])

private theorem qDot_symm (n : Nat) (u v : QVec) : qDot n u v = qDot n v u := by
  unfold qDot
  refine qFinSum_congr n (fun i _ => qMul_comm (u i) (v i))

private theorem qDot_scale_left (n : Nat) (c : Q) (u v : QVec) :
    qDot n (qVecScale c u) v = c * qDot n u v := by
  unfold qDot qVecScale
  rw [← qFinSum_scale_left c (fun i => u i * v i) n]
  exact qFinSum_congr n (fun i _ => qMul_assoc c (u i) (v i))

private theorem qDot_scale_right (n : Nat) (c : Q) (u v : QVec) :
    qDot n u (qVecScale c v) = c * qDot n u v := by
  rw [qDot_symm, qDot_scale_left, qDot_symm]

private theorem qDot_neg_right (n : Nat) (u v : QVec) :
    qDot n u (fun i => -(v i)) = -(qDot n u v) := by
  unfold qDot
  rw [← qFinSum_neg (fun i => u i * v i) n]
  exact qFinSum_congr n (fun i _ => qMul_neg (u i) (v i))

private theorem qDot_matVec_left (n : Nat) (M : QMat) (u v : QVec) :
    qDot n (qMatVec n M u) v = qDot n u (qMatVec n (qMatTrans M) v) := by
  unfold qDot qMatVec qMatTrans
  have h1 : qFinSum (fun i => qFinSum (fun j => M i j * u j) n * v i) n =
      qFinSum (fun i => qFinSum (fun j => M i j * u j * v i) n) n :=
    qFinSum_congr n (fun i _ => (qFinSum_scale_right (fun j => M i j * u j) (v i) n).symm)
  have h2 : qFinSum (fun j => u j * qFinSum (fun i => M i j * v i) n) n =
      qFinSum (fun j => qFinSum (fun i => u j * (M i j * v i)) n) n :=
    qFinSum_congr n (fun j _ => (qFinSum_scale_left (u j) (fun i => M i j * v i) n).symm)
  rw [h1, h2, qFinSum_swap]
  refine qFinSum_congr n (fun j _ => qFinSum_congr n (fun i _ => ?_))
  rw [qMul_comm (M i j) (u j), qMul_assoc]

private theorem qMatVec_mul (n : Nat) (A B : QMat) (v : QVec) (i : Nat) :
    qMatVec n (qMatMul n A B) v i = qMatVec n A (qMatVec n B v) i := by
  unfold qMatVec qMatMul
  have h1 : qFinSum (fun k => qFinSum (fun j => A i j * B j k) n * v k) n =
      qFinSum (fun k => qFinSum (fun j => A i j * B j k * v k) n) n :=
    qFinSum_congr n (fun k _ => (qFinSum_scale_right (fun j => A i j * B j k) (v k) n).symm)
  have h2 : qFinSum (fun j => A i j * qFinSum (fun k => B j k * v k) n) n =
      qFinSum (fun j => qFinSum (fun k => A i j * (B j k * v k)) n) n :=
    qFinSum_congr n (fun j _ => (qFinSum_scale_left (A i j) (fun k => B j k * v k) n).symm)
  rw [h1, h2, qFinSum_swap]
  exact qFinSum_congr n (fun j _ => qFinSum_congr n (fun k _ => qMul_assoc _ _ _))

private theorem qMatVec_id (n : Nat) (v : QVec) (i : Nat) (hi : i < n) :
    qMatVec n qMatId v i = v i := by
  unfold qMatVec qMatId
  have hSplit : ∀ m : Nat, m ≤ n →
      qFinSum (fun j => (if i = j then (1 : Q) else 0) * v j) m =
        if i < m then v i else 0 := by
    intro m
    induction m with
    | zero =>
      intro _
      simp [qFinSum]
    | succ k ih =>
      intro hk
      simp only [qFinSum]
      rw [ih (by omega)]
      by_cases hlt : i < k
      · have hne : i ≠ k := by omega
        have hlt2 : i < k + 1 := by omega
        simp only [hlt, hlt2, ↓reduceIte, hne, qZero_mul, qAdd_zero]
      · by_cases heq : i = k
        · subst heq
          have hlt1 : ¬ (i < i) := Nat.lt_irrefl i
          have hlt2 : i < i + 1 := Nat.lt_succ_self i
          simp only [hlt1, hlt2, ↓reduceIte, qZero_add, qOne_mul]
        · have hlt2 : ¬ (i < k + 1) := by omega
          simp only [hlt, hlt2, ↓reduceIte, heq, qZero_mul, qAdd_zero]
  have hRes := hSplit n (Nat.le_refl n)
  simp only [hi, ↓reduceIte] at hRes
  exact hRes

private theorem qMatVec_add (n : Nat) (A B : QMat) (v : QVec) (i : Nat) :
    qMatVec n (qMatAdd A B) v i = qMatVec n A v i + qMatVec n B v i := by
  unfold qMatVec qMatAdd
  rw [← qFinSum_add]
  exact qFinSum_congr n (fun j _ => qAdd_mul (A i j) (B i j) (v j))

private theorem qMatVec_scale (n : Nat) (c : Q) (A : QMat) (v : QVec) (i : Nat) :
    qMatVec n (qMatScale c A) v i = c * qMatVec n A v i := by
  unfold qMatVec qMatScale
  rw [← qFinSum_scale_left]
  exact qFinSum_congr n (fun j _ => qMul_assoc c (A i j) (v j))

private theorem qMatVec_neg (n : Nat) (A : QMat) (v : QVec) (i : Nat) :
    qMatVec n (qMatNeg A) v i = -(qMatVec n A v i) := by
  unfold qMatVec qMatNeg
  rw [← qFinSum_neg]
  exact qFinSum_congr n (fun j _ => qNeg_mul (A i j) (v j))

private theorem qMatVec_vecScale (n : Nat) (A : QMat) (c : Q) (v : QVec) (i : Nat) :
    qMatVec n A (qVecScale c v) i = c * qMatVec n A v i := by
  unfold qMatVec qVecScale
  rw [← qFinSum_scale_left]
  refine qFinSum_congr n (fun j _ => ?_)
  rw [← qMul_assoc, qMul_comm (A i j) c, qMul_assoc]

private theorem qMatMul_add_right (n : Nat) (A B C : QMat) (i j : Nat) :
    qMatMul n A (qMatAdd B C) i j = qMatAdd (qMatMul n A B) (qMatMul n A C) i j := by
  unfold qMatMul qMatAdd
  rw [← qFinSum_add]
  exact qFinSum_congr n (fun k _ => qMul_add (A i k) (B k j) (C k j))

private theorem qMatMul_add_left (n : Nat) (A B C : QMat) (i j : Nat) :
    qMatMul n (qMatAdd A B) C i j = qMatAdd (qMatMul n A C) (qMatMul n B C) i j := by
  unfold qMatMul qMatAdd
  rw [← qFinSum_add]
  exact qFinSum_congr n (fun k _ => qAdd_mul (A i k) (B i k) (C k j))

private theorem qMatMul_scale_right (n : Nat) (c : Q) (A B : QMat) (i j : Nat) :
    qMatMul n A (qMatScale c B) i j = qMatScale c (qMatMul n A B) i j := by
  unfold qMatMul qMatScale
  rw [← qFinSum_scale_left]
  refine qFinSum_congr n (fun k _ => ?_)
  rw [← qMul_assoc, qMul_comm (A i k) c, qMul_assoc]

private theorem qMatMul_scale_left (n : Nat) (c : Q) (A B : QMat) (i j : Nat) :
    qMatMul n (qMatScale c A) B i j = qMatScale c (qMatMul n A B) i j := by
  unfold qMatMul qMatScale
  rw [← qFinSum_scale_left]
  exact qFinSum_congr n (fun k _ => qMul_assoc c (A i k) (B k j))

/-! ## Section 1: `3-4-5-0` & `Spin(10)` Anomaly Cancellation, Haldane SMG & Local Gauss-Law Selection -/

/-- Exact 4-flavor chiral Weyl charges `q = (3, 4, -5, 0)`. -/
def q3450 (a : Fin 4) : Int :=
  match a.val with | 0 => 3 | 1 => 4 | 2 => -5 | _ => 0

/-- Anomalous negative control charges `q = (3, 4, -4, 0)`. -/
def q3440 (a : Fin 4) : Int :=
  match a.val with | 0 => 3 | 1 => 4 | 2 => -4 | _ => 0

/-- Chiralities `(+1, +1, -1, -1)` matching `K = diag(+1, +1, -1, -1)`. -/
def chi3450 (a : Fin 4) : Int :=
  match a.val with | 0 => 1 | 1 => 1 | 2 => -1 | _ => -1

/-- Haldane null vectors `l_1 = (-1, 2, 1, 2)` and `l_2 = (2, 1, 2, -1)`. -/
def l1Haldane (a : Fin 4) : Int :=
  match a.val with | 0 => -1 | 1 => 2 | 2 => 1 | _ => 2

def l2Haldane (a : Fin 4) : Int :=
  match a.val with | 0 => 2 | 1 => 1 | 2 => 2 | _ => -1

/-- Conserved global axial charge `Q_axial = (2, 1, -2, 1)` orthogonal to both `l_1` and `l_2`. -/
def qAxial3450 (a : Fin 4) : Int :=
  match a.val with | 0 => 2 | 1 => 1 | 2 => -2 | _ => 1

def sumFin4 (f : Fin 4 → Int) : Int :=
  f ⟨0, by decide⟩ + f ⟨1, by decide⟩ + f ⟨2, by decide⟩ + f ⟨3, by decide⟩

def dotFin4 (u v : Fin 4 → Int) : Int :=
  sumFin4 (fun a => u a * v a)

def kDotFin4 (u v : Fin 4 → Int) : Int :=
  sumFin4 (fun a => chi3450 a * u a * v a)

/-- Explicit lattice operator shift on the 3-site periodic ring (`3` sites x `4` flavors, `3` links). -/
structure RingOpShift where
  siteDeltaN : Fin 3 → Fin 4 → Int
  bond : Fin 3
  bondDeltaE : Int

/-- All chiral hopping terms (`H_kin(U)`) and 6-fermion Haldane SMG terms (`O_1(x), O_2(x)`). -/
def coupledHopOp (q : Fin 4 → Int) (x : Fin 3) (a : Fin 4) : RingOpShift :=
  { siteDeltaN := fun s b =>
      if b = a then
        if s.val = (x.val + 1) % 3 then 1
        else if s = x then -1
        else 0
      else 0
    bond := x
    bondDeltaE := -(q a) }

def haldaneO1Op (x : Fin 3) (coupled : Bool) : RingOpShift :=
  { siteDeltaN := fun s b =>
      let xn := (x.val + 1) % 3
      match b.val with
      | 0 => if s = x then -1 else 0
      | 1 => (if s = x then 1 else 0) + (if s.val = xn then 1 else 0)
      | 2 => if s = x then 1 else 0
      | _ => (if s = x then 1 else 0) + (if s.val = xn then 1 else 0)
    bond := x
    bondDeltaE := if coupled then -4 else 0 }

def haldaneO2Op (x : Fin 3) (coupled : Bool) : RingOpShift :=
  { siteDeltaN := fun s b =>
      let xn := (x.val + 1) % 3
      match b.val with
      | 0 => (if s = x then 1 else 0) + (if s.val = xn then 1 else 0)
      | 1 => if s = x then 1 else 0
      | 2 => (if s = x then 1 else 0) + (if s.val = xn then 1 else 0)
      | _ => if s = x then -1 else 0
    bond := x
    bondDeltaE := if coupled then 2 else 0 }

/-- Vertex gauge charge `Q_v = sum_a q_a n_{v,a} - 1` (exact integer). -/
def siteCharge (q : Fin 4 → Int) (occ : Fin 3 → Fin 4 → Int) (v : Fin 3) : Int :=
  sumFin4 (fun a => q a * occ v a) - 1

/-- Local Gauss-law eigenvalue `G_v = e_v - e_{v-1} - Q_v` at vertex `v` (`U(1)` exact and `mod N` for `Z_N`). -/
def gaussVal (q : Fin 4 → Int) (links : Fin 3 → Int) (occ : Fin 3 → Fin 4 → Int) (v : Fin 3) : Int :=
  links v - links ⟨(v.val + 2) % 3, Nat.mod_lt _ (by decide)⟩ - siteCharge q occ v

def applyShiftOcc (occ : Fin 3 → Fin 4 → Int) (op : RingOpShift) : Fin 3 → Fin 4 → Int :=
  fun s b => occ s b + op.siteDeltaN s b

def applyShiftLinks (links : Fin 3 → Int) (op : RingOpShift) : Fin 3 → Int :=
  fun b => if b = op.bond then links b + op.bondDeltaE else links b

/-- Exact linearity of vertex Gauss-law shift `Delta G_v(op)` independent of state `(occ, links)`. -/
def deltaGauss (q : Fin 4 → Int) (op : RingOpShift) (v : Fin 3) : Int :=
  let deOut := if v = op.bond then op.bondDeltaE else 0
  let deIn := if (v.val + 2) % 3 = op.bond.val then op.bondDeltaE else 0
  let dq := sumFin4 (fun a => q a * op.siteDeltaN v a)
  deOut - deIn - dq

private theorem gaussVal_applyShift_eq (q : Fin 4 → Int) (links : Fin 3 → Int)
    (occ : Fin 3 → Fin 4 → Int) (op : RingOpShift) (v : Fin 3) :
    gaussVal q (applyShiftLinks links op) (applyShiftOcc occ op) v - gaussVal q links occ v =
      deltaGauss q op v := by
  unfold gaussVal applyShiftLinks applyShiftOcc deltaGauss siteCharge sumFin4
  have hprev : (⟨(v.val + 2) % 3, Nat.mod_lt _ (by decide)⟩ = op.bond) ↔
      ((v.val + 2) % 3 = op.bond.val) := by
    constructor
    · intro h; exact congrArg Fin.val h
    · intro h; exact Fin.ext h
  simp only [hprev, Int.mul_add]
  omega

/-- Exact 16-Weyl `Spin(10)` generation state (`Q_L(6), u_R^c(3), d_R^c(3), L_L(2), e_R^c(1), nu_R^c(1)`). -/
structure Weyl16State where
  sixY : Int
  twoT3 : Int
  isDoublet : Int
  colorSign : Int
  colorWeight : Int
  threeBL : Int
  deriving DecidableEq, Repr

def weyl16 (i : Fin 16) : Weyl16State :=
  match i.val with
  | 0  => ⟨ 1,  1, 1,  1, 1,  1⟩
  | 1  => ⟨ 1,  1, 1,  1, 1,  1⟩
  | 2  => ⟨ 1,  1, 1,  1, 1,  1⟩
  | 3  => ⟨ 1, -1, 1,  1, 1,  1⟩
  | 4  => ⟨ 1, -1, 1,  1, 1,  1⟩
  | 5  => ⟨ 1, -1, 1,  1, 1,  1⟩
  | 6  => ⟨-4,  0, 0, -1, 1, -1⟩
  | 7  => ⟨-4,  0, 0, -1, 1, -1⟩
  | 8  => ⟨-4,  0, 0, -1, 1, -1⟩
  | 9  => ⟨ 2,  0, 0, -1, 1, -1⟩
  | 10 => ⟨ 2,  0, 0, -1, 1, -1⟩
  | 11 => ⟨ 2,  0, 0, -1, 1, -1⟩
  | 12 => ⟨-3,  1, 1,  0, 0, -3⟩
  | 13 => ⟨-3, -1, 1,  0, 0, -3⟩
  | 14 => ⟨ 6,  0, 0,  0, 0,  3⟩
  | _  => ⟨ 0,  0, 0,  0, 0,  3⟩

def sumFin16 (f : Fin 16 → Int) : Int :=
  (List.finRange 16).foldl (fun acc i => acc + f i) 0

def sumFin15 (f : Fin 15 → Int) : Int :=
  (List.finRange 15).foldl (fun acc i => acc + f i) 0

/-! ### Exact 14-Term `Spin(7)` Cayley 4-Form 16x16 Matrix & 28 Majorana Bilinears -/

def xor4 (a b : Nat) : Nat :=
  (if (a % 2) != (b % 2) then 1 else 0) +
  (if ((a / 2) % 2) != ((b / 2) % 2) then 2 else 0) +
  (if ((a / 4) % 2) != ((b / 4) % 2) then 4 else 0) +
  (if ((a / 8) % 2) != ((b / 8) % 2) then 8 else 0)

def and4 (a b : Nat) : Nat :=
  (if (a % 2 == 1) && (b % 2 == 1) then 1 else 0) +
  (if ((a / 2) % 2 == 1) && ((b / 2) % 2 == 1) then 2 else 0) +
  (if ((a / 4) % 2 == 1) && ((b / 4) % 2 == 1) then 4 else 0) +
  (if ((a / 8) % 2 == 1) && ((b / 8) % 2 == 1) then 8 else 0)

def pop4 (a : Nat) : Nat :=
  (a % 2) + ((a / 2) % 2) + ((a / 4) % 2) + ((a / 8) % 2)

structure Pauli4 where
  xMask : Nat
  zMask : Nat
  iPow : Nat
  deriving DecidableEq, Repr

def mulPauli4 (a b : Pauli4) : Pauli4 :=
  { xMask := xor4 a.xMask b.xMask
    zMask := xor4 a.zMask b.zMask
    iPow := (a.iPow + b.iPow + 2 * (pop4 (and4 a.zMask b.xMask) % 2)) % 4 }

def majoranaPauli4 (idx : Nat) : Pauli4 :=
  let q := idx / 2
  let xBit := if q = 0 then 1 else if q = 1 then 2 else if q = 2 then 4 else 8
  let zBefore := if q = 0 then 0 else if q = 1 then 1 else if q = 2 then 3 else 7
  let zIncl := if q = 0 then 1 else if q = 1 then 3 else if q = 2 then 7 else 15
  if idx % 2 = 0 then ⟨xBit, zBefore, 0⟩ else ⟨xBit, zIncl, 1⟩

def prodMajoranas4 (idxs : List Nat) : Pauli4 :=
  idxs.foldl (fun acc k => mulPauli4 acc (majoranaPauli4 k)) ⟨0, 0, 0⟩

def lcInversions : List Nat → Nat
  | [] => 0
  | x :: xs => (xs.filter (fun y => decide (x > y))).length + lcInversions xs

def lcSign (xs : List Nat) : Int :=
  if lcInversions xs % 2 = 0 then 1 else -1

def sortNat4 : List Nat → List Nat
  | [] => []
  | x :: xs =>
    let rec ins (a : Nat) : List Nat → List Nat
      | [] => [a]
      | b :: bs => if a ≤ b then a :: b :: bs else b :: ins a bs
    ins x (sortNat4 xs)

structure CayleyTerm4 where
  quad : List Nat
  sign : Int
  deriving DecidableEq, Repr

def fanoTriples7 : List (Nat × Nat × Nat) :=
  [(1, 2, 3), (1, 4, 5), (1, 7, 6), (2, 4, 6), (2, 5, 7), (3, 4, 7), (3, 6, 5)]

def cayleyTerms14 : List CayleyTerm4 :=
  fanoTriples7.foldl (fun acc t =>
    let rawA := [0, t.1, t.2.1, t.2.2]
    let sortedA := sortNat4 rawA
    let signA := lcSign rawA
    let comp := [0, 1, 2, 3, 4, 5, 6, 7].filter (fun x => !(rawA.contains x))
    let signC := lcSign (rawA ++ comp)
    acc ++ [⟨sortedA, signA⟩, ⟨comp, signC⟩]) []

def cayleyTermEntry (t : CayleyTerm4) (r c : Fin 16) : Int :=
  let p := prodMajoranas4 t.quad
  if xor4 c.val p.xMask = r.val then
    let phaseSign : Int := if p.iPow % 4 = 0 then 1 else -1
    let zSign : Int := if pop4 (and4 c.val p.zMask) % 2 = 0 then 1 else -1
    (-t.sign) * phaseSign * zSign
  else 0

/-- Full 14-term `Spin(7)` Cayley 4-form interaction matrix `H_Cayley` (`16 x 16`). -/
def cayleyMat16 (r c : Fin 16) : Int :=
  cayleyTerms14.foldl (fun acc t => acc + cayleyTermEntry t r c) 0

/-- Closed form of `cayleyMat16` on `Fin 16` (`{-14 (x1), 0 (x8, odd), +2 (x7, even)}`). -/
def cayleyClosed16 (r c : Fin 16) : Int :=
  if pop4 r.val % 2 = 1 ∨ pop4 c.val % 2 = 1 then 0
  else if r.val = 6 ∧ c.val = 6 then -6
  else if r.val = 9 ∧ c.val = 9 then -6
  else if (r.val = 6 ∧ c.val = 9) ∨ (r.val = 9 ∧ c.val = 6) then 8
  else if r = c then 2
  else 0

private theorem cayleyMat16_eq_closed : cayleyMat16 = cayleyClosed16 := by
  funext r c; revert r c; decide

/-- Local `Z_2` fermion parity gauge operator `Q_z2 = (-1)^N` on `Fin 16`. -/
def z2GaugeMat16 (r c : Fin 16) : Int :=
  if r = c then (if pop4 r.val % 2 = 0 then 1 else -1) else 0

def matMul16 (A B : Fin 16 → Fin 16 → Int) (r c : Fin 16) : Int :=
  sumFin16 (fun k => A r k * B k c)

private theorem cayley_commutes_z2 :
    matMul16 cayleyMat16 z2GaugeMat16 = matMul16 z2GaugeMat16 cayleyMat16 := by
  rw [cayleyMat16_eq_closed]
  funext r c; revert r c; decide

/-- Headline Theorem 1: Anomaly cancellation (`3-4-5-0` + `16`-Weyl `Spin(10)`), Haldane SMG
    null-vector gauge selection, all-state local Gauss-law commutation (`[H_SMG(U), G_v] = 0` for
    `U(1)`, `Z_3`, `Z_4`) vs anomalous `3-4-4-0` & `15`-Weyl obstructions, and `[H_Cayley, Q_z2] = 0`. -/
theorem thm_cgsmg_anomaly_free_vs_anomalous_gauss_selection :
    -- (A) 3-4-5-0 quadratic + gravitational cancellation vs naive cubic & 3-4-4-0 failure
    (sumFin4 (fun a => chi3450 a * q3450 a * q3450 a) = 0) ∧
    (sumFin4 chi3450 = 0) ∧
    (3 ^ 3 + 4 ^ 3 - (5 ^ 3 : Int) ≠ 0) ∧
    (sumFin4 (fun a => chi3450 a * q3440 a * q3440 a) ≠ 0) ∧
    -- (B) Haldane null vectors: K-null, mutually orthogonal, gauge & axial neutral, independent, 0 bilinears
    (kDotFin4 l1Haldane l1Haldane = 0 ∧ kDotFin4 l2Haldane l2Haldane = 0 ∧ kDotFin4 l1Haldane l2Haldane = 0) ∧
    (dotFin4 q3450 l1Haldane = 0 ∧ dotFin4 q3450 l2Haldane = 0) ∧
    (dotFin4 qAxial3450 l1Haldane = 0 ∧ dotFin4 qAxial3450 l2Haldane = 0) ∧
    (l1Haldane ⟨0, by decide⟩ * l2Haldane ⟨1, by decide⟩ -
      l1Haldane ⟨1, by decide⟩ * l2Haldane ⟨0, by decide⟩ ≠ 0) ∧
    (∀ a b : Fin 4, a ≠ b → q3450 a - q3450 b ≠ 0) ∧
    (∀ a b : Fin 4, ¬ (q3450 a + q3450 b = 0 ∧ qAxial3450 a + qAxial3450 b = 0)) ∧
    -- (C) Exact all-state local Gauss commutation [H(U), G_v] = 0 for 3-4-5-0 (U(1), Z_3, Z_4)
    (∀ (x v : Fin 3) (a : Fin 4) (occ : Fin 3 → Fin 4 → Int) (links : Fin 3 → Int),
      gaussVal q3450 (applyShiftLinks links (coupledHopOp q3450 x a))
        (applyShiftOcc occ (coupledHopOp q3450 x a)) v = gaussVal q3450 links occ v ∧
      gaussVal q3450 (applyShiftLinks links (haldaneO1Op x true))
        (applyShiftOcc occ (haldaneO1Op x true)) v = gaussVal q3450 links occ v ∧
      gaussVal q3450 (applyShiftLinks links (haldaneO2Op x true))
        (applyShiftOcc occ (haldaneO2Op x true)) v = gaussVal q3450 links occ v) ∧
    -- (D) Anomalous 3-4-4-0 breaks Gauss law under U(1), Z_3, and Z_4 + bare un-gauged hopping breaks it
    (dotFin4 q3440 l1Haldane = 1 ∧ dotFin4 q3440 l2Haldane = 2) ∧
    (deltaGauss q3440 (haldaneO1Op ⟨0, by decide⟩ true) ⟨0, by decide⟩ % 3 ≠ 0 ∧
     deltaGauss q3440 (haldaneO1Op ⟨0, by decide⟩ true) ⟨0, by decide⟩ % 4 ≠ 0 ∧
     deltaGauss q3440 (haldaneO2Op ⟨0, by decide⟩ true) ⟨0, by decide⟩ % 3 ≠ 0 ∧
     deltaGauss q3440 (haldaneO2Op ⟨0, by decide⟩ true) ⟨0, by decide⟩ % 4 ≠ 0) ∧
    (deltaGauss q3450 (haldaneO1Op ⟨0, by decide⟩ false) ⟨0, by decide⟩ ≠ 0) ∧
    -- (E) 16-Weyl Spin(10) 6/6 anomaly cancellation vs 15-Weyl obstructions & [H_Cayley, Q_z2] = 0
    (sumFin16 (fun f => (weyl16 f).sixY ^ 3) = 0 ∧
     sumFin16 (fun f => (weyl16 f).sixY) = 0 ∧
     sumFin16 (fun f => (weyl16 f).isDoublet * (weyl16 f).sixY) = 0 ∧
     sumFin16 (fun f => (weyl16 f).colorWeight * (weyl16 f).sixY) = 0 ∧
     sumFin16 (fun f => (weyl16 f).colorSign) = 0 ∧
     sumFin16 (fun f => (weyl16 f).isDoublet) / 2 % 2 = 0 ∧
     sumFin16 (fun f => (weyl16 f).threeBL ^ 3) = 0) ∧
    (sumFin15 (fun f => (if _ : f.val < 14 then weyl16 ⟨f.val, by have := f.isLt; omega⟩ else weyl16 ⟨15, by decide⟩).sixY ^ 3) = -216 ∧
     sumFin15 (fun f => (if _ : f.val < 14 then weyl16 ⟨f.val, by have := f.isLt; omega⟩ else weyl16 ⟨15, by decide⟩).sixY) = -6 ∧
     sumFin15 (fun f => (weyl16 ⟨f.val, by have := f.isLt; omega⟩).threeBL ^ 3) = -27 ∧
     sumFin15 (fun f => (weyl16 ⟨f.val, by have := f.isLt; omega⟩).threeBL) = -3 ∧
     (15 : Int) % 2 = 1) ∧
    (∀ r c : Fin 16, matMul16 cayleyMat16 z2GaugeMat16 r c = matMul16 z2GaugeMat16 cayleyMat16 r c) := by
  refine ⟨by decide, by decide, by decide, by decide,
          ⟨by decide, by decide, by decide⟩, ⟨by decide, by decide⟩, ⟨by decide, by decide⟩,
          by decide, by decide, by decide, ?_, ?_, ?_, by decide, ?_, ?_, ?_⟩
  · intro x v a occ links
    have h1 := gaussVal_applyShift_eq q3450 links occ (coupledHopOp q3450 x a) v
    have h2 := gaussVal_applyShift_eq q3450 links occ (haldaneO1Op x true) v
    have h3 := gaussVal_applyShift_eq q3450 links occ (haldaneO2Op x true) v
    have d1 : ∀ x' v' : Fin 3, ∀ a' : Fin 4, deltaGauss q3450 (coupledHopOp q3450 x' a') v' = 0 := by decide
    have d2 : ∀ x' v' : Fin 3, deltaGauss q3450 (haldaneO1Op x' true) v' = 0 := by decide
    have d3 : ∀ x' v' : Fin 3, deltaGauss q3450 (haldaneO2Op x' true) v' = 0 := by decide
    rw [d1 x v a] at h1
    rw [d2 x v] at h2
    rw [d3 x v] at h3
    exact ⟨by omega, by omega, by omega⟩
  · decide
  · decide
  · refine ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩
  · refine ⟨by decide, by decide, by decide, by decide, by decide⟩
  · intro r c
    exact congrFun (congrFun cayley_commutes_z2 r) c

/-! ## Section 2: Coupled Gauge-SMG Zero Condensate Theorem & `16x16` `Spin(7)` Verification -/

/-- Exact Spin(7) ground state `|Omega_16> = |0110> - |1001>` (`H_Cayley *v omega16 = -14 * omega16`). -/
def omega16 (s : Fin 16) : Int :=
  if s.val = 6 then 1 else if s.val = 9 then -1 else 0

/-- Exact symmetry involution `S_flip |s> = |15 - s>` commuting with `H_Cayley` and inverting `omega16`. -/
def sFlipMat16 (r c : Fin 16) : Int :=
  if r.val + c.val = 15 then 1 else 0

/-- Exact Gaussian-integer (`Z[i]`) bilinear matrix entry for `i gamma_a gamma_b` on `Fin 16`. -/
def bilinEntryZ (a b : Fin 8) (r c : Fin 16) : Int × Int :=
  let p := prodMajoranas4 [a.val, b.val]
  if xor4 c.val p.xMask = r.val then
    let totPow := (p.iPow + 1) % 4
    let zSign : Int := if pop4 (and4 c.val p.zMask) % 2 = 0 then 1 else -1
    match totPow with
    | 0 => (zSign, 0)
    | 1 => (0, zSign)
    | 2 => (-zSign, 0)
    | _ => (0, -zSign)
  else (0, 0)

def bilinExpectZ (a b : Fin 8) : Int × Int :=
  (List.finRange 16).foldl (fun acc r =>
    (List.finRange 16).foldl (fun acc2 c =>
      let m := bilinEntryZ a b r c
      let w := omega16 r * omega16 c
      (acc2.1 + w * m.1, acc2.2 + w * m.2)) acc) (0, 0)

private theorem cayley16_spectral_facts :
    (∀ r c : Fin 16, cayleyMat16 c r = cayleyMat16 r c) ∧
    (sumFin16 (fun i => cayleyMat16 i i) = 0) ∧
    (∀ r c : Fin 16,
      matMul16 (matMul16 cayleyMat16 cayleyMat16) cayleyMat16 r c +
      12 * matMul16 cayleyMat16 cayleyMat16 r c -
      28 * cayleyMat16 r c = 0) ∧
    (∀ r : Fin 16, sumFin16 (fun c => cayleyMat16 r c * omega16 c) = -14 * omega16 r) ∧
    (sumFin16 (fun i => omega16 i * omega16 i) = 2) ∧
    (∀ r c : Fin 16, matMul16 sFlipMat16 cayleyMat16 r c = matMul16 cayleyMat16 sFlipMat16 r c) ∧
    (∀ r : Fin 16, sumFin16 (fun c => sFlipMat16 r c * omega16 c) = -omega16 r) := by
  rw [cayleyMat16_eq_closed]
  decide

private theorem finRange16_eq :
    List.finRange 16 =
      [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨2, by decide⟩, ⟨3, by decide⟩,
       ⟨4, by decide⟩, ⟨5, by decide⟩, ⟨6, by decide⟩, ⟨7, by decide⟩,
       ⟨8, by decide⟩, ⟨9, by decide⟩, ⟨10, by decide⟩, ⟨11, by decide⟩,
       ⟨12, by decide⟩, ⟨13, by decide⟩, ⟨14, by decide⟩, ⟨15, by decide⟩] := rfl

private theorem omega16_at_vals :
    omega16 ⟨0, by decide⟩ = 0 ∧ omega16 ⟨1, by decide⟩ = 0 ∧ omega16 ⟨2, by decide⟩ = 0 ∧
    omega16 ⟨3, by decide⟩ = 0 ∧ omega16 ⟨4, by decide⟩ = 0 ∧ omega16 ⟨5, by decide⟩ = 0 ∧
    omega16 ⟨6, by decide⟩ = 1 ∧ omega16 ⟨7, by decide⟩ = 0 ∧ omega16 ⟨8, by decide⟩ = 0 ∧
    omega16 ⟨9, by decide⟩ = -1 ∧ omega16 ⟨10, by decide⟩ = 0 ∧ omega16 ⟨11, by decide⟩ = 0 ∧
    omega16 ⟨12, by decide⟩ = 0 ∧ omega16 ⟨13, by decide⟩ = 0 ∧ omega16 ⟨14, by decide⟩ = 0 ∧
    omega16 ⟨15, by decide⟩ = 0 := by decide

private theorem fold_inner16 (acc : Int × Int) (wR : Int) (row : Fin 16 → Int × Int) :
    (List.finRange 16).foldl (fun acc2 c =>
      let m := row c
      let w := wR * omega16 c
      (acc2.1 + w * m.1, acc2.2 + w * m.2)) acc =
    (acc.1 + wR * (row ⟨6, by decide⟩).1 - wR * (row ⟨9, by decide⟩).1,
     acc.2 + wR * (row ⟨6, by decide⟩).2 - wR * (row ⟨9, by decide⟩).2) := by
  have hOm := omega16_at_vals
  rw [finRange16_eq]
  simp only [List.foldl, hOm, Int.mul_zero, Int.zero_mul, Int.mul_one, Int.mul_neg,
    Int.neg_mul, Int.add_zero]
  ext <;> omega

private theorem bilinExpectZ_eq_4terms (a b : Fin 8) :
    bilinExpectZ a b =
      ((bilinEntryZ a b ⟨6, by decide⟩ ⟨6, by decide⟩).1 -
       (bilinEntryZ a b ⟨6, by decide⟩ ⟨9, by decide⟩).1 -
       (bilinEntryZ a b ⟨9, by decide⟩ ⟨6, by decide⟩).1 +
       (bilinEntryZ a b ⟨9, by decide⟩ ⟨9, by decide⟩).1,
       (bilinEntryZ a b ⟨6, by decide⟩ ⟨6, by decide⟩).2 -
       (bilinEntryZ a b ⟨6, by decide⟩ ⟨9, by decide⟩).2 -
       (bilinEntryZ a b ⟨9, by decide⟩ ⟨6, by decide⟩).2 +
       (bilinEntryZ a b ⟨9, by decide⟩ ⟨9, by decide⟩).2) := by
  unfold bilinExpectZ
  have hStep : ∀ acc r,
      (List.finRange 16).foldl (fun acc2 c =>
        let m := bilinEntryZ a b r c
        let w := omega16 r * omega16 c
        (acc2.1 + w * m.1, acc2.2 + w * m.2)) acc =
      (acc.1 + omega16 r * (bilinEntryZ a b r ⟨6, by decide⟩).1 -
        omega16 r * (bilinEntryZ a b r ⟨9, by decide⟩).1,
       acc.2 + omega16 r * (bilinEntryZ a b r ⟨6, by decide⟩).2 -
        omega16 r * (bilinEntryZ a b r ⟨9, by decide⟩).2) :=
    fun acc r => fold_inner16 acc (omega16 r) (fun c => bilinEntryZ a b r c)
  have hOm := omega16_at_vals
  simp only [hStep]
  rw [finRange16_eq]
  simp only [List.foldl, hOm, Int.zero_mul, Int.one_mul, Int.neg_mul,
    Int.sub_zero, Int.add_zero]
  ext <;> omega

private theorem cayley16_all_28_bilinears_zero :
    ∀ a b : Fin 8, a.val < b.val → bilinExpectZ a b = (0, 0) := by
  intro a b hab
  rw [bilinExpectZ_eq_4terms a b]
  revert a b hab
  decide

/-- Full coupled finite-Hilbert Hamiltonian `H(g, V_SMG) = H_kin + V_SMG * H_SMG + g^2 * H_gauge`. -/
def coupledGaugeSmgHam (Hkin Hsmg Hgauge : QMat) (g Vsmg : Q) : QMat :=
  qMatAdd Hkin (qMatAdd (qMatScale Vsmg Hsmg) (qMatScale (g * g) Hgauge))

/-- Headline Theorem 2: Universal coupled gauge-SMG zero-condensate theorem for ALL dimensions `n`,
    ALL couplings `(g, V_SMG)`, and ALL symmetry-invariant eigenstates (or unique ground states) of
    `H(g, V_SMG)`, plus concrete `16 x 16` `Spin(7)` Cayley-4-form `28/28` Majorana bilinear check. -/
theorem thm_cgsmg_coupled_gauge_smg_zero_condensate :
    -- (A) Universal finite-Hilbert theorem for ALL n, Hkin, Hsmg, Hgauge, S, B, g, Vsmg, psi
    (∀ (n : Nat) (Hkin Hsmg Hgauge S B : QMat) (g Vsmg : Q) (psi : QVec),
      (∀ i j, qMatMul n S Hkin i j = qMatMul n Hkin S i j) →
      (∀ i j, qMatMul n S Hsmg i j = qMatMul n Hsmg S i j) →
      (∀ i j, qMatMul n S Hgauge i j = qMatMul n Hgauge S i j) →
      (∀ i j, qMatMul n (qMatTrans S) S i j = qMatId i j) →
      (∀ i j, qMatMul n (qMatTrans S) (qMatMul n B S) i j = qMatNeg B i j) →
      -- (1) Full coupled Hamiltonian commutes with S identically for ALL (g, Vsmg)
      ((∀ i j,
          qMatMul n S (coupledGaugeSmgHam Hkin Hsmg Hgauge g Vsmg) i j =
          qMatMul n (coupledGaugeSmgHam Hkin Hsmg Hgauge g Vsmg) S i j) ∧
      -- (2) Any S-eigenstate S*psi = sgn*psi (sgn in {+1, -1}) has zero B-condensate <psi|B|psi> = 0
       (∀ (sgn : Q), (sgn = (1 : Q) ∨ sgn = -(1 : Q)) →
         (∀ i, i < n → qMatVec n S psi i = qVecScale sgn psi i) →
         qDot n psi (qMatVec n B psi) = 0) ∧
      -- (3) Any unique eigenstate of H_full under S^2 = I automatically satisfies S*psi = +-psi hence <psi|B|psi> = 0
       (∀ (E0 : Q),
         (∀ i j, qMatMul n S S i j = qMatId i j) →
         (∀ i, i < n → qMatVec n (coupledGaugeSmgHam Hkin Hsmg Hgauge g Vsmg) psi i = qVecScale E0 psi i) →
         (∀ phi : QVec,
           (∀ i, i < n → qMatVec n (coupledGaugeSmgHam Hkin Hsmg Hgauge g Vsmg) phi i = qVecScale E0 phi i) →
           ∃ c : Q, ∀ i, i < n → phi i = qVecScale c psi i) →
         qDot n psi psi ≠ 0 →
         qDot n psi (qMatVec n B psi) = 0))) ∧
    -- (B) Concrete 16 x 16 Spin(7) Cayley-4-form spectrum, S_flip parity, and 28/28 zero bilinears
    ((∀ r c : Fin 16, cayleyMat16 c r = cayleyMat16 r c) ∧
     (sumFin16 (fun i => cayleyMat16 i i) = 0) ∧
     (∀ r c : Fin 16,
       matMul16 (matMul16 cayleyMat16 cayleyMat16) cayleyMat16 r c +
       12 * matMul16 cayleyMat16 cayleyMat16 r c -
       28 * cayleyMat16 r c = 0) ∧
     (∀ r : Fin 16, sumFin16 (fun c => cayleyMat16 r c * omega16 c) = -14 * omega16 r) ∧
     (sumFin16 (fun i => omega16 i * omega16 i) = 2) ∧
     (∀ a b : Fin 8, a.val < b.val → bilinExpectZ a b = (0, 0))) := by
  refine ⟨?_, ?_⟩
  · intro n Hkin Hsmg Hgauge S B g Vsmg psi hCk hCs hCg hSU hOdd
    let Hfull := coupledGaugeSmgHam Hkin Hsmg Hgauge g Vsmg
    have hComm : ∀ i j, qMatMul n S Hfull i j = qMatMul n Hfull S i j := by
      intro i j
      change qMatMul n S (qMatAdd Hkin (qMatAdd (qMatScale Vsmg Hsmg) (qMatScale (g * g) Hgauge))) i j =
        qMatMul n (qMatAdd Hkin (qMatAdd (qMatScale Vsmg Hsmg) (qMatScale (g * g) Hgauge))) S i j
      rw [qMatMul_add_right]; dsimp only [qMatAdd]
      rw [qMatMul_add_right]; dsimp only [qMatAdd]
      rw [qMatMul_scale_right, qMatMul_scale_right]; dsimp only [qMatScale]
      rw [qMatMul_add_left]; dsimp only [qMatAdd]
      rw [qMatMul_add_left]; dsimp only [qMatAdd]
      rw [qMatMul_scale_left, qMatMul_scale_left]; dsimp only [qMatScale]
      rw [hCk i j, hCs i j, hCg i j]
    have hVanish : ∀ (sgn : Q), (sgn = (1 : Q) ∨ sgn = -(1 : Q)) →
        (∀ i, i < n → qMatVec n S psi i = qVecScale sgn psi i) →
        qDot n psi (qMatVec n B psi) = 0 := by
      intro sgn hsgn hEig
      have hSpsi : ∀ i, i < n → qMatVec n S psi i = qVecScale sgn psi i := hEig
      have hLeft : qDot n (qMatVec n S psi) (qMatVec n B (qMatVec n S psi)) =
          (sgn * sgn) * qDot n psi (qMatVec n B psi) := by
        have hEq1 : qDot n (qMatVec n S psi) (qMatVec n B (qMatVec n S psi)) =
            qDot n (qVecScale sgn psi) (qMatVec n B (qVecScale sgn psi)) := by
          unfold qDot
          refine qFinSum_congr n (fun i hi => ?_)
          rw [hSpsi i hi, qMatVec_congr n B (qMatVec n S psi) (qVecScale sgn psi) hSpsi i]
        rw [hEq1]
        have hEq2 : qDot n (qVecScale sgn psi) (qMatVec n B (qVecScale sgn psi)) =
            qDot n (qVecScale sgn psi) (qVecScale sgn (qMatVec n B psi)) := by
          unfold qDot
          refine qFinSum_congr n (fun i _ => ?_)
          rw [qMatVec_vecScale]
          rfl
        rw [hEq2, qDot_scale_left, qDot_scale_right, ← qMul_assoc]
      have hSgnSq : sgn * sgn = 1 := by
        rcases hsgn with rfl | rfl
        · exact qMul_one 1
        · rw [qNeg_mul, qMul_neg, qNeg_neg, qMul_one]
      rw [hSgnSq, qOne_mul] at hLeft
      have hRight : qDot n (qMatVec n S psi) (qMatVec n B (qMatVec n S psi)) =
          -(qDot n psi (qMatVec n B psi)) := by
        rw [qDot_matVec_left]
        have hNegB : ∀ i, qMatVec n (qMatTrans S) (qMatVec n B (qMatVec n S psi)) i =
            -(qMatVec n B psi i) := by
          intro i
          rw [qMatVec_congr n (qMatTrans S) (qMatVec n B (qMatVec n S psi)) (qMatVec n (qMatMul n B S) psi)
                (fun j _ => (qMatVec_mul n B S psi j).symm) i,
              ← qMatVec_mul n (qMatTrans S) (qMatMul n B S) psi i]
          have hStep : qMatVec n (qMatMul n (qMatTrans S) (qMatMul n B S)) psi i =
              qMatVec n (qMatNeg B) psi i :=
            qFinSum_congr n (fun j _ => by rw [hOdd i j])
          rw [hStep, qMatVec_neg]
        unfold qDot
        have hCon : qFinSum (fun i => psi i * qMatVec n (qMatTrans S) (qMatVec n B (qMatVec n S psi)) i) n =
            qFinSum (fun i => psi i * (-(qMatVec n B psi i))) n :=
          qFinSum_congr n (fun i _ => by rw [hNegB i])
        change qFinSum (fun i => psi i * qMatVec n (qMatTrans S) (qMatVec n B (qMatVec n S psi)) i) n =
          -(qFinSum (fun i => psi i * qMatVec n B psi i) n)
        rw [hCon]
        exact qDot_neg_right n psi (qMatVec n B psi)
      have hSelfNeg : qDot n psi (qMatVec n B psi) = -(qDot n psi (qMatVec n B psi)) :=
        hLeft.symm.trans hRight
      exact qEq_neg_iff_zero hSelfNeg
    refine ⟨hComm, hVanish, ?_⟩
    intro E0 hSS hPsiEig hUnique hNorm
    let phi : QVec := qMatVec n S psi
    have hPhiEig : ∀ i, i < n → qMatVec n Hfull phi i = qVecScale E0 phi i := by
      intro i _
      dsimp only [phi]
      rw [← qMatVec_mul]
      have hSwap : qMatVec n (qMatMul n Hfull S) psi i = qMatVec n (qMatMul n S Hfull) psi i :=
        qFinSum_congr n (fun j _ => by rw [hComm i j])
      rw [hSwap, qMatVec_mul]
      have hHpsi : qMatVec n S (qMatVec n Hfull psi) i = qMatVec n S (qVecScale E0 psi) i :=
        qMatVec_congr n S (qMatVec n Hfull psi) (qVecScale E0 psi) hPsiEig i
      rw [hHpsi, qMatVec_vecScale]
      rfl
    obtain ⟨c, hc⟩ := hUnique phi hPhiEig
    change ∀ i, i < n → qMatVec n S psi i = qVecScale c psi i at hc
    have hS2 : ∀ i, i < n → qMatVec n (qMatMul n S S) psi i = psi i := by
      intro i hi
      have hId : qMatVec n (qMatMul n S S) psi i = qMatVec n qMatId psi i :=
        qFinSum_congr n (fun j _ => by rw [hSS i j])
      rw [hId, qMatVec_id n psi i hi]
    have hC2 : ∀ i, i < n → (c * c) * psi i = psi i := by
      intro i hi
      have hL := hS2 i hi
      rw [qMatVec_mul] at hL
      have hSphi : qMatVec n S (qMatVec n S psi) i = qMatVec n S (qVecScale c psi) i :=
        qMatVec_congr n S (qMatVec n S psi) (qVecScale c psi) hc i
      rw [hSphi, qMatVec_vecScale, hc i hi] at hL
      unfold qVecScale at hL
      rw [← qMul_assoc] at hL
      exact hL
    have hDotC2 : (c * c) * qDot n psi psi = qDot n psi psi := by
      rw [← qDot_scale_left]
      unfold qDot qVecScale
      exact qFinSum_congr n (fun i hi => by rw [hC2 i hi])
    have hc2_eq_1 : c * c = 1 := by
      have hDiff : (c * c - 1) * qDot n psi psi = 0 := by
        rw [qSub_eq_add_neg, qAdd_mul, qNeg_mul, qOne_mul, hDotC2, qAdd_neg]
      by_cases hcc : c * c - 1 = 0
      · have := congrArg (fun t => t + 1) hcc
        rw [qSub_eq_add_neg, qAdd_assoc, qNeg_add, qAdd_zero, qZero_add] at this
        exact this
      · exfalso
        have h0 := congrArg (fun t => qInv (c * c - 1) * t) hDiff
        rw [← qMul_assoc, qInv_mul_cancel hcc, qOne_mul, qMul_zero] at h0
        exact hNorm h0
    have hc_sign : c = (1 : Q) ∨ c = -(1 : Q) := by
      have hFact : (c - 1) * (c + 1) = 0 := by
        rw [qSub_eq_add_neg, qAdd_mul, qMul_add, qMul_add, qNeg_mul, qNeg_mul,
            qMul_one, qOne_mul, qMul_one, ← qAdd_assoc, qAdd_assoc (c * c) c (-c),
            qAdd_neg, qAdd_zero, ← qSub_eq_add_neg, hc2_eq_1, qSub_self]
      by_cases h1 : c - 1 = 0
      · left
        have := congrArg (fun t => t + 1) h1
        rw [qSub_eq_add_neg, qAdd_assoc, qNeg_add, qAdd_zero, qZero_add] at this
        exact this
      · right
        have h0 := congrArg (fun t => qInv (c - 1) * t) hFact
        rw [← qMul_assoc, qInv_mul_cancel h1, qOne_mul, qMul_zero] at h0
        have := congrArg (fun t => t + (-1)) h0
        rw [qAdd_assoc, qAdd_neg, qAdd_zero, qZero_add] at this
        exact this
    exact hVanish c hc_sign hc
  · exact ⟨cayley16_spectral_facts.1, cayley16_spectral_facts.2.1,
      cayley16_spectral_facts.2.2.1, cayley16_spectral_facts.2.2.2.1,
      cayley16_spectral_facts.2.2.2.2.1, cayley16_all_28_bilinears_zero⟩

/-! ## Section 3: Luttinger Zero Spectral Sum Rule & 5D `D_4` Mirror-Wall Exponential Decoupling -/

/-- Exact single-gap Lehmann Green's function `(1/2)(1/(z - Δ) + 1/(z + Δ))`. -/
def lehmannSingle (z delta : Q) : Q :=
  qHalf * (qInv (z - delta) + qInv (z - (-delta)))

/-- General multi-pole particle-hole symmetric Lehmann Green's function `∑_k w_k (1/(z - Δ_k) + 1/(z + Δ_k))`. -/
def lehmannMulti (z : Q) : List (Q × Q) → Q
  | [] => 0
  | (w, dE) :: rest =>
    w * (qInv (z - dE) + qInv (z - (-dE))) + lehmannMulti z rest

/-- Total particle+hole spectral residue weight `∑_k 2 w_k`. -/
def lehmannTotalWeight : List (Q × Q) → Q
  | [] => 0
  | (w, _) :: rest => qTwo * w + lehmannTotalWeight rest

/-- Exact discrete 5D Kaplan-Shamir domain-wall profile `φ(s+1) = r φ(s)`. -/
def dwProfile (r phi0 : Q) : Nat → Q
  | 0 => phi0
  | s + 1 => r * dwProfile r phi0 s

/-- Exact finite geometric sum `∑_{s=0}^{L-1} a^s`. -/
def geomSum (a : Q) : Nat → Q
  | 0 => 0
  | L + 1 => geomSum a L + a ^ L

/-- Exact 24 `D_4` root vectors `(±1, ±1, 0, 0)` in `ℤ^4`. -/
def d4Root24 (idx : Fin 24) (mu : Fin 4) : Int :=
  let v : Int × Int × Int × Int :=
    match idx.val with
    | 0  => (1, 1, 0, 0)   | 1  => (1, -1, 0, 0)  | 2  => (-1, 1, 0, 0)  | 3  => (-1, -1, 0, 0)
    | 4  => (1, 0, 1, 0)   | 5  => (1, 0, -1, 0)  | 6  => (-1, 0, 1, 0)  | 7  => (-1, 0, -1, 0)
    | 8  => (1, 0, 0, 1)   | 9  => (1, 0, 0, -1)  | 10 => (-1, 0, 0, 1)  | 11 => (-1, 0, 0, -1)
    | 12 => (0, 1, 1, 0)   | 13 => (0, 1, -1, 0)  | 14 => (0, -1, 1, 0)  | 15 => (0, -1, -1, 0)
    | 16 => (0, 1, 0, 1)   | 17 => (0, 1, 0, -1)  | 18 => (0, -1, 0, 1)  | 19 => (0, -1, 0, -1)
    | 20 => (0, 0, 1, 1)   | 21 => (0, 0, 1, -1)  | 22 => (0, 0, -1, 1)  | _  => (0, 0, -1, -1)
  match mu.val with | 0 => v.1 | 1 => v.2.1 | 2 => v.2.2.1 | _ => v.2.2.2

def sumFin24 (f : Fin 24 → Int) : Int :=
  (List.finRange 24).foldl (fun acc i => acc + f i) 0

/-- Exact 8 nearest-neighbor unit axis vectors `(+-1, 0, 0, 0)` in `Z^4`. -/
def z4Axis8 (idx : Fin 8) (mu : Fin 4) : Int :=
  let pair := idx.val / 2
  let sgn : Int := if idx.val % 2 = 0 then 1 else -1
  if mu.val = pair then sgn else 0

def sumFin8 (f : Fin 8 → Int) : Int :=
  (List.finRange 8).foldl (fun acc i => acc + f i) 0

private def kAxis4 (mu : Fin 4) : Int :=
  if mu.val = 0 then 2 else 0

private def kDiag4 (_ : Fin 4) : Int :=
  1

private theorem z4_quartic_anisotropy_witness :
    sumFin4 (fun mu => kAxis4 mu * kAxis4 mu) = sumFin4 (fun mu => kDiag4 mu * kDiag4 mu) ∧
    sumFin24 (fun r => (sumFin4 (fun mu => kAxis4 mu * d4Root24 r mu)) ^ 4) =
      sumFin24 (fun r => (sumFin4 (fun mu => kDiag4 mu * d4Root24 r mu)) ^ 4) ∧
    sumFin8 (fun r => (sumFin4 (fun mu => kAxis4 mu * z4Axis8 r mu)) ^ 4) = 32 ∧
    sumFin8 (fun r => (sumFin4 (fun mu => kDiag4 mu * z4Axis8 r mu)) ^ 4) = 8 ∧
    sumFin8 (fun r => (sumFin4 (fun mu => kAxis4 mu * z4Axis8 r mu)) ^ 4) ≠
      sumFin8 (fun r => (sumFin4 (fun mu => kDiag4 mu * z4Axis8 r mu)) ^ 4) := by
  decide

private theorem d4_moments_exact :
    (∀ mu nu : Fin 4, sumFin24 (fun r => d4Root24 r mu * d4Root24 r nu) = if mu = nu then 12 else 0) ∧
    (∀ mu : Fin 4, sumFin24 (fun r => d4Root24 r mu ^ 4) = 12) ∧
    (∀ mu nu : Fin 4, mu ≠ nu → sumFin24 (fun r => d4Root24 r mu ^ 2 * d4Root24 r nu ^ 2) = 4) ∧
    (∀ mu nu : Fin 4, mu ≠ nu → sumFin24 (fun r => d4Root24 r mu ^ 3 * d4Root24 r nu) = 0) ∧
    (∀ r : Fin 24, sumFin4 (fun mu => d4Root24 r mu * d4Root24 r mu) = 2) := by
  decide

private theorem lehmannSingle_exact (z delta : Q) (hz1 : z - delta ≠ 0) (hz2 : z + delta ≠ 0) :
    lehmannSingle z delta = z / (z * z - delta * delta) := by
  unfold lehmannSingle
  change qHalf * (qInv (z - delta) + qInv (z - (-delta))) = z * qInv (z * z - delta * delta)
  have hDiff : z * z - delta * delta = (z - delta) * (z + delta) := by
    change z * z + (-(delta * delta)) = (z + (-delta)) * (z + delta)
    rw [qAdd_mul, qMul_add, qMul_add, qNeg_mul, qNeg_mul]
    have hCancel : z * delta + -(delta * z) = 0 := by
      rw [qMul_comm delta z, qAdd_neg]
    rw [qAdd_assoc (z * z) (z * delta) (-(delta * z) + -(delta * delta)),
        ← qAdd_assoc (z * delta) (-(delta * z)) (-(delta * delta)),
        hCancel, qZero_add]
  have hSubNeg : z - (-delta) = z + delta := by
    change z + (-(-delta)) = z + delta
    rw [qNeg_neg]
  have hProdNe : (z - delta) * (z + delta) ≠ 0 := by
    intro h0
    have h0' := congrArg (fun t => qInv (z - delta) * t) h0
    rw [← qMul_assoc, qInv_mul_cancel hz1, qOne_mul, qMul_zero] at h0'
    exact hz2 h0'
  have h2z : (z + delta) + (z - delta) = qTwo * z := by
    have h2def : qTwo = (1 : Q) + 1 := by
      apply Quotient.sound
      change (2 : Int) * (1 * 1) = (1 * 1 + 1 * 1) * 1
      omega
    calc (z + delta) + (z - delta)
        = (z + delta) + (z + (-delta)) := rfl
      _ = z + (delta + (z + (-delta))) := qAdd_assoc _ _ _
      _ = z + ((z + (-delta)) + delta) := by rw [qAdd_comm delta (z + (-delta))]
      _ = z + (z + ((-delta) + delta)) := by rw [qAdd_assoc z (-delta) delta]
      _ = z + (z + 0) := by rw [qNeg_add]
      _ = z + z := by rw [qAdd_zero]
      _ = 1 * z + 1 * z := by rw [qOne_mul]
      _ = (1 + 1) * z := (qAdd_mul 1 1 z).symm
      _ = qTwo * z := by rw [h2def]
  have hAddInv : qInv (z - delta) + qInv (z + delta) =
      (qTwo * z) * qInv ((z - delta) * (z + delta)) := by
    have hL : ((z - delta) * (z + delta)) * (qInv (z - delta) + qInv (z + delta)) = qTwo * z := by
      rw [qMul_add]
      have t1 : ((z - delta) * (z + delta)) * qInv (z - delta) = z + delta := by
        rw [qMul_comm (z - delta) (z + delta), qMul_assoc, qMul_inv_cancel hz1, qMul_one]
      have t2 : ((z - delta) * (z + delta)) * qInv (z + delta) = z - delta := by
        rw [qMul_assoc, qMul_inv_cancel hz2, qMul_one]
      rw [t1, t2]
      exact h2z
    have hInv := congrArg (fun t => qInv ((z - delta) * (z + delta)) * t) hL
    rw [← qMul_assoc, qInv_mul_cancel hProdNe, qOne_mul, qMul_comm] at hInv
    exact hInv
  have hHalfTwo : qHalf * qTwo = (1 : Q) := by
    apply Quotient.sound
    change (1 * 2 : Int) * 1 = 1 * (2 * 1)
    omega
  rw [hSubNeg, hAddInv, hDiff]
  rw [← qMul_assoc, ← qMul_assoc qHalf qTwo z, hHalfTwo, qOne_mul]

private theorem qAdd_inv_neg_zero {dE : Q} (hd : qPos dE) :
    qInv (0 - dE) + qInv (0 - (-dE)) = 0 := by
  have h1 : (0 : Q) - dE = -dE := by
    change (0 : Q) + (-dE) = -dE
    exact qZero_add (-dE)
  have h2 : (0 : Q) - (-dE) = dE := by
    change (0 : Q) + (-(-dE)) = dE
    rw [qZero_add, qNeg_neg]
  have hdNe : dE ≠ 0 := qPos_ne_zero hd
  have hndNe : -dE ≠ 0 := by
    intro h0
    have hNeg := congrArg (fun t => -t) h0
    rw [qNeg_neg, qNeg_zero] at hNeg
    exact hdNe hNeg
  have hInvNeg : qInv (-dE) = -(qInv dE) := by
    have hL : dE * (qInv (-dE) + qInv dE) = 0 := by
      rw [qMul_add, qMul_inv_cancel hdNe]
      have hn : dE * qInv (-dE) = -1 := by
        have hOne : (-dE) * qInv (-dE) = 1 := qMul_inv_cancel hndNe
        rw [qNeg_mul] at hOne
        have hNeg := congrArg (fun t => -t) hOne
        rw [qNeg_neg] at hNeg
        exact hNeg
      rw [hn, qNeg_add]
    have hR := congrArg (fun t => qInv dE * t) hL
    rw [← qMul_assoc, qInv_mul_cancel hdNe, qOne_mul, qMul_zero] at hR
    have hDone := congrArg (fun t => t + (-(qInv dE))) hR
    rw [qAdd_assoc, qAdd_neg, qAdd_zero, qZero_add] at hDone
    exact hDone
  rw [h1, h2, hInvNeg, qNeg_add]

private theorem lehmannMulti_zero (poles : List (Q × Q)) (hp : ∀ p ∈ poles, qPos p.2) :
    lehmannMulti 0 poles = 0 := by
  induction poles with
  | nil => rfl
  | cons p rest ih =>
    rcases p with ⟨w, dE⟩
    have hd : qPos dE := hp (w, dE) List.mem_cons_self
    have hrest : lehmannMulti 0 rest = 0 := ih (fun q hq => hp q (List.mem_cons_of_mem _ hq))
    simp only [lehmannMulti, qAdd_inv_neg_zero hd, qMul_zero, hrest, qAdd_zero]

private theorem dwProfile_closed (r phi0 : Q) (s : Nat) :
    dwProfile r phi0 s = (r ^ s) * phi0 := by
  induction s with
  | zero =>
    change phi0 = 1 * phi0
    rw [qOne_mul]
  | succ k ih =>
    simp only [dwProfile, ih]
    change r * ((r ^ k) * phi0) = (r * (r ^ k)) * phi0
    exact (qMul_assoc r (r ^ k) phi0).symm

private theorem geomSum_identity (a : Q) (L : Nat) :
    (1 - a) * geomSum a L = 1 - a ^ L := by
  induction L with
  | zero =>
    change (1 - a) * 0 = 1 - 1
    rw [qMul_zero, qSub_self]
  | succ k ih =>
    simp only [geomSum]
    rw [qMul_add, ih]
    change (1 + (-(a ^ k))) + (1 + (-a)) * (a ^ k) = 1 + (-(a * (a ^ k)))
    rw [qAdd_mul, qOne_mul, qNeg_mul, qAdd_assoc, ← qAdd_assoc (-(a ^ k)) (a ^ k),
        qNeg_add, qZero_add]

private theorem sq_add_sub_int (p q : Int) :
    (p + q) ^ 2 + (p - q) ^ 2 = 2 * (p * p) + 2 * (q * q) := by
  simp only [Int.pow_succ, Int.pow_zero, Int.one_mul, Int.sub_eq_add_neg,
    Int.add_mul, Int.mul_add, Int.neg_mul, Int.mul_neg]
  have hqp : q * p = p * q := Int.mul_comm q p
  rw [hqp]
  omega

private theorem pow4_eq_sq_sq_int (z : Int) : z ^ 4 = (z ^ 2) ^ 2 := by
  simp only [Int.pow_succ, Int.pow_zero, Int.one_mul]
  ac_rfl

private theorem pow4_neg_int (z : Int) : (-z) ^ 4 = z ^ 4 := by
  simp only [Int.pow_succ, Int.pow_zero, Int.one_mul, Int.neg_mul, Int.mul_neg, Int.neg_neg]

private theorem pair_quartic_sum_int (a b : Int) :
    (a + b) ^ 4 + (a + (-b)) ^ 4 + (-a + b) ^ 4 + (-a + (-b)) ^ 4 =
      4 * ((a * a) * (a * a)) + 24 * ((a * a) * (b * b)) + 4 * ((b * b) * (b * b)) := by
  have h1 : (-a + b) = -(a + (-b)) := by omega
  have h2 : (-a + (-b)) = -(a + b) := by omega
  rw [h1, h2, pow4_neg_int, pow4_neg_int]
  let A := a * a
  let B := b * b
  let P := A + B
  let C := 2 * (a * b)
  have hp : (a + b) ^ 2 = P + C := by
    dsimp only [P, A, B, C]
    simp only [Int.pow_succ, Int.pow_zero, Int.one_mul, Int.add_mul, Int.mul_add]
    have hba : b * a = a * b := Int.mul_comm b a
    rw [hba]
    omega
  have hm : (a + (-b)) ^ 2 = P - C := by
    dsimp only [P, A, B, C]
    simp only [Int.pow_succ, Int.pow_zero, Int.one_mul, Int.sub_eq_add_neg,
      Int.add_mul, Int.mul_add, Int.neg_mul, Int.mul_neg]
    have hba : b * a = a * b := Int.mul_comm b a
    rw [hba]
    omega
  have hPair : (a + b) ^ 4 + (a + (-b)) ^ 4 =
      2 * (A * A) + 12 * (A * B) + 2 * (B * B) := by
    rw [pow4_eq_sq_sq_int (a + b), pow4_eq_sq_sq_int (a + (-b)), hp, hm, sq_add_sub_int P C]
    have hPP : P * P = A * A + 2 * (A * B) + B * B := by
      dsimp only [P]
      simp only [Int.add_mul, Int.mul_add]
      have hBA : B * A = A * B := Int.mul_comm B A
      rw [hBA]
      omega
    have hCC : C * C = 4 * (A * B) := by
      dsimp only [C, A, B]
      have h4 : (2 : Int) * 2 = 4 := rfl
      calc (2 * (a * b)) * (2 * (a * b))
          = (2 * 2) * ((a * a) * (b * b)) := by ac_rfl
        _ = 4 * ((a * a) * (b * b)) := by rw [h4]
    rw [hPP, hCC]
    omega
  have hRev : (a + (-b)) ^ 4 + (a + b) ^ 4 = 2 * (A * A) + 12 * (A * B) + 2 * (B * B) := by
    rw [Int.add_comm, hPair]
  rw [Int.add_assoc ((a + b) ^ 4 + (a + (-b)) ^ 4) ((a + (-b)) ^ 4) ((a + b) ^ 4),
      hPair, hRev]
  dsimp only [A, B]
  omega

private theorem finRange24_eq :
    List.finRange 24 =
      [⟨0, by decide⟩,  ⟨1, by decide⟩,  ⟨2, by decide⟩,  ⟨3, by decide⟩,
       ⟨4, by decide⟩,  ⟨5, by decide⟩,  ⟨6, by decide⟩,  ⟨7, by decide⟩,
       ⟨8, by decide⟩,  ⟨9, by decide⟩,  ⟨10, by decide⟩, ⟨11, by decide⟩,
       ⟨12, by decide⟩, ⟨13, by decide⟩, ⟨14, by decide⟩, ⟨15, by decide⟩,
       ⟨16, by decide⟩, ⟨17, by decide⟩, ⟨18, by decide⟩, ⟨19, by decide⟩,
       ⟨20, by decide⟩, ⟨21, by decide⟩, ⟨22, by decide⟩, ⟨23, by decide⟩] := rfl

private theorem sumFin24_split6 (f : Fin 24 → Int) :
    sumFin24 f =
      (f ⟨0, by decide⟩ + f ⟨1, by decide⟩ + f ⟨2, by decide⟩ + f ⟨3, by decide⟩) +
      (f ⟨4, by decide⟩ + f ⟨5, by decide⟩ + f ⟨6, by decide⟩ + f ⟨7, by decide⟩) +
      (f ⟨8, by decide⟩ + f ⟨9, by decide⟩ + f ⟨10, by decide⟩ + f ⟨11, by decide⟩) +
      (f ⟨12, by decide⟩ + f ⟨13, by decide⟩ + f ⟨14, by decide⟩ + f ⟨15, by decide⟩) +
      (f ⟨16, by decide⟩ + f ⟨17, by decide⟩ + f ⟨18, by decide⟩ + f ⟨19, by decide⟩) +
      (f ⟨20, by decide⟩ + f ⟨21, by decide⟩ + f ⟨22, by decide⟩ + f ⟨23, by decide⟩) := by
  unfold sumFin24
  rw [finRange24_eq]
  simp only [List.foldl, Int.zero_add]
  omega

private theorem sum_kDotRoot4_eq (k : Fin 4 → Int) :
    sumFin24 (fun r => (sumFin4 (fun mu => k mu * d4Root24 r mu)) ^ 4) =
      12 * (sumFin4 (fun mu => k mu * k mu)) ^ 2 := by
  let k0 := k ⟨0, by decide⟩
  let k1 := k ⟨1, by decide⟩
  let k2 := k ⟨2, by decide⟩
  let k3 := k ⟨3, by decide⟩
  rw [sumFin24_split6]
  simp only [sumFin4, d4Root24, Int.mul_one, Int.mul_neg, Int.mul_zero, Int.add_zero, Int.zero_add]
  change ((k0 + k1) ^ 4 + (k0 + (-k1)) ^ 4 + (-k0 + k1) ^ 4 + (-k0 + (-k1)) ^ 4) +
         ((k0 + k2) ^ 4 + (k0 + (-k2)) ^ 4 + (-k0 + k2) ^ 4 + (-k0 + (-k2)) ^ 4) +
         ((k0 + k3) ^ 4 + (k0 + (-k3)) ^ 4 + (-k0 + k3) ^ 4 + (-k0 + (-k3)) ^ 4) +
         ((k1 + k2) ^ 4 + (k1 + (-k2)) ^ 4 + (-k1 + k2) ^ 4 + (-k1 + (-k2)) ^ 4) +
         ((k1 + k3) ^ 4 + (k1 + (-k3)) ^ 4 + (-k1 + k3) ^ 4 + (-k1 + (-k3)) ^ 4) +
         ((k2 + k3) ^ 4 + (k2 + (-k3)) ^ 4 + (-k2 + k3) ^ 4 + (-k2 + (-k3)) ^ 4) =
           12 * (k0 * k0 + k1 * k1 + k2 * k2 + k3 * k3) ^ 2
  rw [pair_quartic_sum_int k0 k1, pair_quartic_sum_int k0 k2, pair_quartic_sum_int k0 k3,
      pair_quartic_sum_int k1 k2, pair_quartic_sum_int k1 k3, pair_quartic_sum_int k2 k3]
  let a0 := k0 * k0
  let a1 := k1 * k1
  let a2 := k2 * k2
  let a3 := k3 * k3
  change (4 * (a0 * a0) + 24 * (a0 * a1) + 4 * (a1 * a1)) +
         (4 * (a0 * a0) + 24 * (a0 * a2) + 4 * (a2 * a2)) +
         (4 * (a0 * a0) + 24 * (a0 * a3) + 4 * (a3 * a3)) +
         (4 * (a1 * a1) + 24 * (a1 * a2) + 4 * (a2 * a2)) +
         (4 * (a1 * a1) + 24 * (a1 * a3) + 4 * (a3 * a3)) +
         (4 * (a2 * a2) + 24 * (a2 * a3) + 4 * (a3 * a3)) =
           12 * (a0 + a1 + a2 + a3) ^ 2
  have h10 : a1 * a0 = a0 * a1 := Int.mul_comm a1 a0
  have h20 : a2 * a0 = a0 * a2 := Int.mul_comm a2 a0
  have h21 : a2 * a1 = a1 * a2 := Int.mul_comm a2 a1
  have h30 : a3 * a0 = a0 * a3 := Int.mul_comm a3 a0
  have h31 : a3 * a1 = a1 * a3 := Int.mul_comm a3 a1
  have h32 : a3 * a2 = a2 * a3 := Int.mul_comm a3 a2
  simp only [Int.pow_succ, Int.pow_zero, Int.one_mul, Int.add_mul, Int.mul_add]
  rw [h10, h20, h21, h30, h31, h32]
  omega

/-- Headline Theorem 3: Exact Luttinger zero `G(0) = 0` (single-gap + arbitrary multi-pole sum rule),
    Dyson self-energy `Sigma(z) = Delta^2 / z`, bounded Wick-rotated resolvent `|G(i eta)|^2 <= 1/(4 Delta^2)`,
    exact 5D `D_4` domain-wall exponential decoupling `r^{L_s}` (`L_s = 4, 6, 8, 12`), and 24-root `D_4`
    `W(F_4)` 2nd and 4th moment rotational isotropy vs `Z^4` anisotropy. -/
theorem thm_cgsmg_luttinger_zero_and_mirror_wall_decoupling :
    -- (A) Single-gap and general multi-pole Lehmann Luttinger zero G(0) = 0 & Dyson Sigma = Delta^2 / z
    (∀ (z delta : Q), qPos delta → z - delta ≠ 0 → z + delta ≠ 0 →
      lehmannSingle z delta = z / (z * z - delta * delta)) ∧
    (∀ (delta : Q), qPos delta → lehmannSingle 0 delta = 0) ∧
    (∀ (z delta : Q), z ≠ 0 → (z * z - delta * delta) ≠ 0 →
      (z - (delta * delta) / z) * (z / (z * z - delta * delta)) = 1) ∧
    (∀ poles : List (Q × Q), (∀ p ∈ poles, qPos p.2) → lehmannMulti 0 poles = 0) ∧
    -- (B) Imaginary-frequency resolvent denominator bound 4 Delta^2 eta^2 <= (eta^2 + Delta^2)^2
    (∀ eta delta : Int, 4 * (delta * delta) * (eta * eta) ≤ (eta * eta + delta * delta) ^ 2) ∧
    -- (C) Exact 5D D_4 domain-wall exponential profile, geometric norm & L_s = 4, 6, 8, 12 decay (r = 2/5)
    (∀ r phi0 : Q, ∀ s : Nat, dwProfile r phi0 s = (r ^ s) * phi0) ∧
    (∀ a : Q, ∀ L : Nat, (1 - a) * geomSum a L = 1 - a ^ L) ∧
    (∀ r : Q, qPos r → r < 1 → ∀ L1 L2 : Nat, L1 < L2 → r ^ L2 < r ^ L1) ∧
    ((qMk 2 5 (by omega)) ^ 12 < qMk 1 50000 (by omega)) ∧
    -- (D) Exact 24-root D_4 W(F_4) 2nd & 4th moment isotropy vs Z^4 anisotropy witness
    ((∀ mu nu : Fin 4, sumFin24 (fun r => d4Root24 r mu * d4Root24 r nu) = if mu = nu then 12 else 0) ∧
     (∀ mu : Fin 4, sumFin24 (fun r => d4Root24 r mu ^ 4) = 12) ∧
     (∀ mu nu : Fin 4, mu ≠ nu → sumFin24 (fun r => d4Root24 r mu ^ 2 * d4Root24 r nu ^ 2) = 4) ∧
     (∀ k : Fin 4 → Int,
       sumFin24 (fun r => (sumFin4 (fun mu => k mu * d4Root24 r mu)) ^ 4) =
         12 * (sumFin4 (fun mu => k mu * k mu)) ^ 2) ∧
     (∃ kAxis kDiag : Fin 4 → Int,
       sumFin4 (fun mu => kAxis mu * kAxis mu) = sumFin4 (fun mu => kDiag mu * kDiag mu) ∧
       sumFin8 (fun r => (sumFin4 (fun mu => kAxis mu * z4Axis8 r mu)) ^ 4) ≠
         sumFin8 (fun r => (sumFin4 (fun mu => kDiag mu * z4Axis8 r mu)) ^ 4))) := by
  refine ⟨?_, ?_, ?_, lehmannMulti_zero, ?_, dwProfile_closed, geomSum_identity,
          fun _ hr0 hr1 _ _ hlt => qPow_strictAnti hr0 hr1 hlt, ?_, ?_⟩
  · intro z delta _ h1 h2
    exact lehmannSingle_exact z delta h1 h2
  · intro delta hd
    have hz1 : (0 : Q) - delta ≠ 0 := by
      intro h0
      have hNeg : -delta = 0 := by
        change (0 : Q) + (-delta) = 0 at h0
        rwa [qZero_add] at h0
      have hInv := congrArg (fun t => -t) hNeg
      rw [qNeg_neg, qNeg_zero] at hInv
      exact qPos_ne_zero hd hInv
    have hz2 : (0 : Q) + delta ≠ 0 := by
      rw [qZero_add]
      exact qPos_ne_zero hd
    rw [lehmannSingle_exact 0 delta hz1 hz2]
    change 0 * qInv (0 * 0 - delta * delta) = 0
    exact qZero_mul _
  · intro z delta hz hDen
    have hFac : z - (delta * delta) / z = (z * z - delta * delta) * qInv z := by
      change z + (-(delta * delta * qInv z)) = (z * z + (-(delta * delta))) * qInv z
      rw [qAdd_mul, qNeg_mul, qMul_assoc z z (qInv z), qMul_inv_cancel hz, qMul_one]
    rw [hFac]
    change ((z * z - delta * delta) * qInv z) * (z * qInv (z * z - delta * delta)) = 1
    rw [qMul_assoc, ← qMul_assoc (qInv z) z _, qInv_mul_cancel hz, qOne_mul, qMul_inv_cancel hDen]
  · intro eta delta
    let x := eta * eta
    let y := delta * delta
    let d := x - y
    change 4 * y * x ≤ (x + y) ^ 2
    have hd2 : 0 ≤ d * d := by
      by_cases h : 0 ≤ d
      · exact Int.mul_nonneg h h
      · exact Int.mul_nonneg_of_nonpos_of_nonpos (by omega) (by omega)
    let xx := x * x
    let yy := y * y
    let xy := x * y
    have h4 : 4 * y * x = 4 * xy := by
      rw [Int.mul_assoc, Int.mul_comm y x]
    have hId : (x + y) ^ 2 - 4 * y * x = d * d := by
      dsimp only [d]
      simp only [Int.pow_succ, Int.pow_zero, Int.one_mul, Int.sub_eq_add_neg,
        Int.add_mul, Int.mul_add, Int.neg_mul, Int.mul_neg]
      have hyx : y * x = xy := Int.mul_comm y x
      have hxy : x * y = xy := rfl
      have hxx : x * x = xx := rfl
      have hyy : y * y = yy := rfl
      rw [h4, hyx, hxy, hxx, hyy]
      omega
    omega
  · change qPos (qSub (qMk 1 50000 (by omega)) (qPow (qMk 2 5 (by omega)) 12))
    change (0 : Int) < _
    decide
  · exact ⟨d4_moments_exact.1, d4_moments_exact.2.1, d4_moments_exact.2.2.1, sum_kDotRoot4_eq,
      ⟨kAxis4, kDiag4, z4_quartic_anisotropy_witness.1, z4_quartic_anisotropy_witness.2.2.2.2⟩⟩

/-! ## Section 4: Honest Tier-C Continuum Chiral Yang-Mills Epistemic Scope Boundary -/

/-- Any predicate or finite-size verification certificate over `(L, L_s)`-indexed observables
    `(gapSeq, condSeq : Nat → Nat → Q)` whose output depends only on lattice sizes `L <= Lmax`
    and domain-wall depths `Ls <= LsMax`. -/
def FiniteWindowCert (Lmax LsMax : Nat)
    (Cert : (Nat → Nat → Q) → (Nat → Nat → Q) → Prop) : Prop :=
  ∀ f1 f2 g1 g2 : Nat → Nat → Q,
    (∀ L Ls, L ≤ Lmax → Ls ≤ LsMax → f1 L Ls = f2 L Ls ∧ g1 L Ls = g2 L Ls) →
    (Cert f1 g1 ↔ Cert f2 g2)

private theorem int_ofNat_succ_pos (n : Nat) : (0 : Int) < Int.ofNat (n + 1) := by
  induction n with
  | zero => decide
  | succ k ih =>
    have hs : Int.ofNat (k + 2) = Int.ofNat (k + 1) + 1 := rfl
    rw [hs]
    omega

private theorem int_ofNat_14_succ (n : Nat) :
    Int.ofNat (14 * (n + 1) + 1) = 14 * Int.ofNat (n + 1) + 1 := by
  induction n with
  | zero => decide
  | succ k ih =>
    have hL : Int.ofNat (14 * (k + 2) + 1) = Int.ofNat (14 * (k + 1) + 1) + 14 := rfl
    have hR : Int.ofNat (k + 2) = Int.ofNat (k + 1) + 1 := rfl
    rw [hL, hR, ih]
    omega

/-- Persistent mirror-gap scaling sequence `14 + 1/(L+1)` bounded uniformly below by `14 > 0`. -/
def gapPersistSeq (L _Ls : Nat) : Q :=
  qMk (Int.ofNat (14 * (L + 1) + 1)) (Int.ofNat (L + 1)) (int_ofNat_succ_pos L)

/-- Identically vanishing bilinear condensate sequence `Phi(L, L_s) = 0`. -/
def condZeroSeq (_L _Ls : Nat) : Q :=
  0

/-- Late-onset gap collapse sequence agreeing with `gapPersistSeq` throughout `[0, Lmax] x [0, LsMax]`
    and collapsing to `0` past either finite cutoff. -/
def gapCollapseSeq (Lmax LsMax L Ls : Nat) : Q :=
  if L ≤ Lmax ∧ Ls ≤ LsMax then gapPersistSeq L Ls else 0

/-- Late-onset symmetry-breaking condensate agreeing with `0` throughout `[0, Lmax] x [0, LsMax]`
    and turning on to `1/2` past either finite cutoff. -/
def condLateSeq (Lmax LsMax L Ls : Nat) : Q :=
  if L ≤ Lmax ∧ Ls ≤ LsMax then 0 else qHalf

private theorem gapPersist_lower_bound (L Ls : Nat) : qOfInt 14 < gapPersistSeq L Ls := by
  change qPos (qSub (gapPersistSeq L Ls) (qOfInt 14))
  change (0 : Int) < Int.ofNat (14 * (L + 1) + 1) * 1 + (-14) * Int.ofNat (L + 1)
  rw [int_ofNat_14_succ L]
  omega

/-- Headline Theorem 4: Honest Tier-C scope boundary proving strict positivity of finite-`L_s` wall
    mixing `r^{L_s} > 0` and finite-volume IR cutoff `1 / (L + 1) > 0` at every finite lattice size,
    together with a general finite-window indistinguishability theorem over function spaces
    `Nat -> Nat -> Q` proving that NO finite-cutoff certificate inspecting `L <= Lmax` and
    `Ls <= LsMax` can distinguish a uniformly gapped zero-condensate sequence from one that collapses
    to `0` gap and turns on condensate `1/2` past `(Lmax, LsMax)`. -/
theorem thm_cgsmg_tier_c_continuum_chiral_gauge_boundary :
    (∀ r : Q, qPos r → ∀ ls : Nat, qPos (r ^ ls)) ∧
    (∀ L : Nat, qPos (qMk 1 (Int.ofNat (L + 1)) (int_ofNat_succ_pos L))) ∧
    (∀ (Lmax LsMax : Nat) (Cert : (Nat → Nat → Q) → (Nat → Nat → Q) → Prop),
      FiniteWindowCert Lmax LsMax Cert →
      ∃ gapPersist condPersist gapCollapse condCollapse : Nat → Nat → Q,
        (∀ L Ls, L ≤ Lmax → Ls ≤ LsMax →
          gapPersist L Ls = gapCollapse L Ls ∧ condPersist L Ls = condCollapse L Ls) ∧
        (Cert gapPersist condPersist ↔ Cert gapCollapse condCollapse) ∧
        (∀ L Ls, qOfInt 14 < gapPersist L Ls ∧ condPersist L Ls = 0) ∧
        (gapCollapse (Lmax + 1) (LsMax + 1) = 0 ∧
         condCollapse (Lmax + 1) (LsMax + 1) = qHalf ∧ qPos qHalf)) := by
  refine ⟨fun _ hr ls => qPow_pos hr ls, fun L => by change (0 : Int) < 1; omega, ?_⟩
  intro Lmax LsMax Cert hCert
  refine ⟨gapPersistSeq, condZeroSeq, gapCollapseSeq Lmax LsMax, condLateSeq Lmax LsMax,
    ?_, ?_, ?_, ?_⟩
  · intro L Ls hL hLs
    simp only [gapCollapseSeq, condLateSeq, condZeroSeq, hL, hLs, and_self, ↓reduceIte]
  · apply hCert
    intro L Ls hL hLs
    simp only [gapCollapseSeq, condLateSeq, condZeroSeq, hL, hLs, and_self, ↓reduceIte]
  · intro L Ls
    exact ⟨gapPersist_lower_bound L Ls, rfl⟩
  · have hOut : ¬ (Lmax + 1 ≤ Lmax ∧ LsMax + 1 ≤ LsMax) := by omega
    simp only [gapCollapseSeq, condLateSeq, hOut, ↓reduceIte]
    refine ⟨trivial, trivial, ?_⟩
    change (0 : Int) < 1
    omega

end ChiralGaugeSMG4D
end Vibe
