module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Mathlib.Data.ZMod.Basic

import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Shared `Spin(10)` 16-Weyl Generation & Anomaly Cancellation Base Module

Canonical exact quantum-number table for one complete left-handed `Spin(10)` `16`-spinor
generation (`Q_L(6), u_R^c(3), d_R^c(3), L_L(2), e_R^c(1), ν_R^c(1)`), together with machine-checked
proofs of all local gauge/gravitational anomaly cancellations, the global Witten `SU(2)_L`
doublet count, the `Z_6` quotient congruence, rational electric-charge and weak-isospin sum rules,
and the GUT Weinberg angle `sin^2 θ_W = 3 / 8`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace Spin10

/-! ## Section 1: Exact 16-Weyl `Spin(10)` Generation State Table -/

/-- One left-handed Weyl fermion state in one complete `Spin(10)` `16`-spinor generation. -/
structure Weyl16State where
  sixY : ℤ
  twoT3 : ℤ
  triality : ℤ
  isDoublet : ℤ
  colorSign : ℤ
  colorWeight : ℤ
  deriving DecidableEq, Repr

/-- Exact integer electric charge `6 Q = 3 (2 T_3) + 6 Y`. -/
def Weyl16State.sixQ (s : Weyl16State) : ℤ :=
  3 * s.twoT3 + s.sixY

/-- Exact integer electric charge `6 Q = 3 (2 T_3) + 6 Y` as a standalone function. -/
def sixQ (s : Weyl16State) : ℤ :=
  3 * s.twoT3 + s.sixY

/-- Exact `16`-Weyl-fermion one-generation table:
    - `0..2`: `Q_L` up-type quarks (`3` colors, `6 Y = +1`, `2 T_3 = +1`)
    - `3..5`: `Q_L` down-type quarks (`3` colors, `6 Y = +1`, `2 T_3 = -1`)
    - `6..8`: `u_R^c` anti-quarks (`3` anti-colors, `6 Y = -4`, `2 T_3 = 0`)
    - `9..11`: `d_R^c` anti-quarks (`3` anti-colors, `6 Y = +2`, `2 T_3 = 0`)
    - `12`: `L_L` neutrino (`6 Y = -3`, `2 T_3 = +1`)
    - `13`: `L_L` charged lepton (`6 Y = -3`, `2 T_3 = -1`)
    - `14`: `e_R^c` positron (`6 Y = +6`, `2 T_3 = 0`)
    - `15`: `ν_R^c` sterile neutrino (`6 Y = 0`, `2 T_3 = 0`). -/
def weyl16 (i : Fin 16) : Weyl16State :=
  match i.val with
  | 0  => ⟨ 1,  1, 1, 1,  1, 1⟩
  | 1  => ⟨ 1,  1, 1, 1,  1, 1⟩
  | 2  => ⟨ 1,  1, 1, 1,  1, 1⟩
  | 3  => ⟨ 1, -1, 1, 1,  1, 1⟩
  | 4  => ⟨ 1, -1, 1, 1,  1, 1⟩
  | 5  => ⟨ 1, -1, 1, 1,  1, 1⟩
  | 6  => ⟨-4,  0, 2, 0, -1, 1⟩
  | 7  => ⟨-4,  0, 2, 0, -1, 1⟩
  | 8  => ⟨-4,  0, 2, 0, -1, 1⟩
  | 9  => ⟨ 2,  0, 2, 0, -1, 1⟩
  | 10 => ⟨ 2,  0, 2, 0, -1, 1⟩
  | 11 => ⟨ 2,  0, 2, 0, -1, 1⟩
  | 12 => ⟨-3,  1, 0, 1,  0, 0⟩
  | 13 => ⟨-3, -1, 0, 1,  0, 0⟩
  | 14 => ⟨ 6,  0, 0, 0,  0, 0⟩
  | _  => ⟨ 0,  0, 0, 0,  0, 0⟩

/-- Integer hypercharge `6 Y_f` on `Fin 16`. -/
def y6 (f : Fin 16) : ℤ :=
  (weyl16 f).sixY

/-- `SU(2)_L` doublet indicator (`1` for doublets, `0` for singlets) on `Fin 16`. -/
def su2Weight (f : Fin 16) : ℤ :=
  (weyl16 f).isDoublet

/-- `SU(3)_c` quadratic Dynkin weight (`2 T(3) = 2 T(3bar) = 1` for quarks, `0` for leptons). -/
def su3Weight (f : Fin 16) : ℤ :=
  (weyl16 f).colorWeight

/-- Rational electric charge `Q_f = (6 Q_f) / 6` on `Fin 16`. -/
def chargeQ (f : Fin 16) : ℚ :=
  ((weyl16 f).sixQ : ℚ) / 6

/-- Rational weak isospin `T_{3,f} = (2 T_{3,f}) / 2` on `Fin 16`. -/
def weakT3 (f : Fin 16) : ℚ :=
  ((weyl16 f).twoT3 : ℚ) / 2

/-! ## Section 2: Exact Anomaly Cancellations, `Z_6` Congruence & GUT Weinberg Angle -/

/-- Exact cubic `U(1)_Y^3` gauge anomaly cancellation. -/
-- [helper]
theorem anomaly_u1_cubic : (∑ f : Fin 16, y6 f ^ 3) = 0 := by
  decide

/-- Exact mixed `SU(2)_L^2 U(1)_Y` gauge anomaly cancellation. -/
-- [helper]
theorem anomaly_su2_u1 : (∑ f : Fin 16, su2Weight f * y6 f) = 0 := by
  decide

/-- Exact mixed `SU(3)_c^2 U(1)_Y` gauge anomaly cancellation. -/
-- [helper]
theorem anomaly_su3_u1 : (∑ f : Fin 16, su3Weight f * y6 f) = 0 := by
  decide

/-- Exact mixed gravitational `grav^2 U(1)_Y` anomaly cancellation. -/
-- [helper]
theorem anomaly_grav_u1 : (∑ f : Fin 16, y6 f) = 0 := by
  decide

/-- Exact cubic `SU(3)_c^3` color anomaly cancellation. -/
-- [helper]
theorem anomaly_su3_cubic : (∑ f : Fin 16, (weyl16 f).colorSign) = 0 := by
  decide

/-- Exact Witten global `SU(2)_L` doublet component count (`8 = 4 × 2`, even number of doublets). -/
-- [helper]
theorem witten_su2_doublets : (∑ f : Fin 16, su2Weight f) = 8 := by
  decide

/-- Exact `Z_6` center-quotient congruence `2 t + 3 d + 6 Y ≡ 0 (mod 6)` on every Weyl state. -/
-- [helper]
theorem z6_center_congruence :
    ∀ f : Fin 16,
      (((2 * (weyl16 f).triality + 3 * (weyl16 f).isDoublet + (weyl16 f).sixY : ℤ)) : ZMod 6) =
        0 := by
  decide

private theorem sum_sixQ_int : (∑ f : Fin 16, (weyl16 f).sixQ) = 0 := by
  decide

private theorem sum_sixQ_cubed_int : (∑ f : Fin 16, (weyl16 f).sixQ ^ 3) = 0 := by
  decide

private theorem sum_sixQ_sq_int : (∑ f : Fin 16, (weyl16 f).sixQ ^ 2) = 192 := by
  decide

private theorem sum_twoT3_sq_int : (∑ f : Fin 16, (weyl16 f).twoT3 ^ 2) = 8 := by
  decide

/-- Exact rational sum of electric charges `∑ Q_f = 0`. -/
-- [helper]
theorem sum_chargeQ : (∑ f : Fin 16, chargeQ f) = 0 := by
  calc (∑ f : Fin 16, chargeQ f)
      = ∑ f : Fin 16, (((weyl16 f).sixQ : ℤ) : ℚ) * (1 / 6) :=
          Finset.sum_congr rfl fun f _ => by unfold chargeQ; ring
    _ = (∑ f : Fin 16, (((weyl16 f).sixQ : ℤ) : ℚ)) * (1 / 6) := by rw [← Finset.sum_mul]
    _ = ((∑ f : Fin 16, (weyl16 f).sixQ : ℤ) : ℚ) * (1 / 6) := by rw [← Int.cast_sum]
    _ = 0 := by rw [sum_sixQ_int]; norm_num

/-- Exact rational sum of cubed electric charges `∑ Q_f^3 = 0`. -/
-- [helper]
theorem sum_chargeQ_cubed : (∑ f : Fin 16, chargeQ f ^ 3) = 0 := by
  calc (∑ f : Fin 16, chargeQ f ^ 3)
      = ∑ f : Fin 16, (((weyl16 f).sixQ ^ 3 : ℤ) : ℚ) * (1 / 216) :=
          Finset.sum_congr rfl fun f _ => by unfold chargeQ; rw [Int.cast_pow]; ring
    _ = (∑ f : Fin 16, (((weyl16 f).sixQ ^ 3 : ℤ) : ℚ)) * (1 / 216) := by rw [← Finset.sum_mul]
    _ = ((∑ f : Fin 16, (weyl16 f).sixQ ^ 3 : ℤ) : ℚ) * (1 / 216) := by rw [← Int.cast_sum]
    _ = 0 := by rw [sum_sixQ_cubed_int]; norm_num

/-- Exact rational sum of squared electric charges `∑ Q_f^2 = 16 / 3`. -/
-- [helper]
theorem sum_chargeQ_sq : (∑ f : Fin 16, chargeQ f ^ 2) = 16 / 3 := by
  calc (∑ f : Fin 16, chargeQ f ^ 2)
      = ∑ f : Fin 16, (((weyl16 f).sixQ ^ 2 : ℤ) : ℚ) * (1 / 36) :=
          Finset.sum_congr rfl fun f _ => by unfold chargeQ; rw [Int.cast_pow]; ring
    _ = (∑ f : Fin 16, (((weyl16 f).sixQ ^ 2 : ℤ) : ℚ)) * (1 / 36) := by rw [← Finset.sum_mul]
    _ = ((∑ f : Fin 16, (weyl16 f).sixQ ^ 2 : ℤ) : ℚ) * (1 / 36) := by rw [← Int.cast_sum]
    _ = 16 / 3 := by rw [sum_sixQ_sq_int]; norm_num

/-- Exact rational sum of squared weak isospin `∑ T_{3,f}^2 = 2`. -/
-- [helper]
theorem sum_weakT3_sq : (∑ f : Fin 16, weakT3 f ^ 2) = 2 := by
  calc (∑ f : Fin 16, weakT3 f ^ 2)
      = ∑ f : Fin 16, (((weyl16 f).twoT3 ^ 2 : ℤ) : ℚ) * (1 / 4) :=
          Finset.sum_congr rfl fun f _ => by unfold weakT3; rw [Int.cast_pow]; ring
    _ = (∑ f : Fin 16, (((weyl16 f).twoT3 ^ 2 : ℤ) : ℚ)) * (1 / 4) := by rw [← Finset.sum_mul]
    _ = ((∑ f : Fin 16, (weyl16 f).twoT3 ^ 2 : ℤ) : ℚ) * (1 / 4) := by rw [← Int.cast_sum]
    _ = 2 := by rw [sum_twoT3_sq_int]; norm_num

/-- Exact unified GUT Weinberg angle `sin^2 θ_W = ∑ T_{3,f}^2 / ∑ Q_f^2 = 3 / 8`. -/
-- [helper]
theorem weinberg_three_eighths :
    (∑ f : Fin 16, weakT3 f ^ 2) / (∑ f : Fin 16, chargeQ f ^ 2) = 3 / 8 := by
  rw [sum_weakT3_sq, sum_chargeQ_sq]
  norm_num

end Spin10
end Base
end Vibe
