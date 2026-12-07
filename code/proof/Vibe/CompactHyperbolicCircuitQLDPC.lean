module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Archimedean.Real.Basic
public import Mathlib.Logic.Equiv.Defs
public import Vibe.SpectralHomologyAndBoundStates
public import Vibe.CompactHyperbolic4DQLDPC
public import Vibe.CircuitLevelQutritSingleShotAndFloquet

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Compact 4D Hyperbolic Circuit-Level Single-Shot Qutrit qLDPC Algebra

Scope: Exact 5-term `GF(3)` chain-complex single-shot meta-check repair invariance and residual
measurement-error containment `r_m ∈ ker(M_X)` and `r_m ∈ ker(M_Z)` under arbitrary data plus
circuit-level hook faults; explicit Davis `{5,3,3,5}` degree-`m` constant-rate lower bounds
`13/72 - 1/(72 m) <= k / (144 m)` and `>= 13/72` for `b_1 >= 1` together with right-angled
120-cell `{5,3,3,4}` Euler-Poincare rate floors; exact edge-disjoint `SUM_3` hook-weight
ceilings (`<= m / 2`, specializing to `2, 3, 4, 6` for check weights `4, 6, 8, 12`) and parallel
layer depth lower bounds `T >= max(m, Delta_data)`; exact finite non-abelian semidirect product
`Z_p |x|_chi Z_2^r` group laws and strict non-commutativity for all `p >= 3`; and exact `GF(3)`
Ordered Statistics Decoding (OSD) syndrome preservation and stabilizer coset invariance.
Does not prove: Asymptotic thermodynamic single-shot circuit thresholds inside Lean, an infinite
non-abelian expander distance law `d = Theta(n^alpha)`, or hardware-specific analog pulse noise.

Machine-checked Lean `4.35.0` + Mathlib `v4.35.0` formalization of five unconditional
headline theorems paired with `code/compute/physics/compact-4d-circuit-qldpc-rust/` and
`test/verify/compact-hyperbolic-circuit-qldpc.ts`:

1. `Vibe.CompactHyperbolicCircuitQLDPC.thm_chcq_gf3_five_term_metacheck_repair_invariance_and_residual_kernel`
2. `Vibe.CompactHyperbolicCircuitQLDPC.thm_chcq_davis_degree_m_euler_rate_floor_and_ra_rate_floor`
3. `Vibe.CompactHyperbolicCircuitQLDPC.thm_chcq_edge_disjoint_sum3_hook_weight_ceiling_and_layer_bound`
4. `Vibe.CompactHyperbolicCircuitQLDPC.thm_chcq_semidirect_nonabelian_group_laws_and_commutator`
5. `Vibe.CompactHyperbolicCircuitQLDPC.thm_chcq_gf3_osd_exact_syndrome_and_coset_invariance`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CompactHyperbolicCircuitQLDPC

open Vibe.SpectralHomologyAndBoundStates
open Vibe.CompactHyperbolic4DQLDPC
open Vibe.CircuitLevelQutritSingleShotAndFloquet

/-! ## Section 1: Exact `GF(3)` Single-Shot Meta-Check Repair and Residual Kernel Containment -/

/-- Componentwise subtraction `x - y = x + 2 y (mod 3)` over `GF(3)`. -/
def chcqF3Sub {m : ℕ} (x y : Fin m → Fin 3) : Fin m → Fin 3 :=
  fun i => ⟨((x i).val + 2 * (y i).val) % 3, Nat.mod_lt _ (by decide)⟩

private theorem chcq_sum_mod3_congr {ι : Type*} [DecidableEq ι] (s : Finset ι) (f g : ι → ℕ)
    (h : ∀ j ∈ s, f j % 3 = g j % 3) :
    (∑ j ∈ s, f j) % 3 = (∑ j ∈ s, g j) % 3 := by
  induction s using Finset.induction_on with
  | empty => simp
  | insert a t ha ih =>
    rw [Finset.sum_insert ha, Finset.sum_insert ha]
    have haEq : f a % 3 = g a % 3 := h a (Finset.mem_insert_self a t)
    have htEq : (∑ j ∈ t, f j) % 3 = (∑ j ∈ t, g j) % 3 :=
      ih fun j hj => h j (Finset.mem_insert_of_mem hj)
    rw [Nat.add_mod, haEq, htEq, ← Nat.add_mod]

private theorem chcq_f3_apply_add {m n : ℕ}
    (A : Fin m → Fin n → Fin 3) (x y : Fin n → Fin 3) :
    shbF3Apply A (ch4qF3Add x y) = ch4qF3Add (shbF3Apply A x) (shbF3Apply A y) := by
  funext i
  apply Fin.ext
  dsimp only [shbF3Apply, ch4qF3Add]
  calc
    (∑ j : Fin n, (A i j).val * (((x j).val + (y j).val) % 3)) % 3
        = (∑ j : Fin n, (A i j).val * ((x j).val + (y j).val)) % 3 :=
          chcq_sum_mod3_congr Finset.univ _ _ fun j _ => by
            rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
    _ = (∑ j : Fin n, ((A i j).val * (x j).val + (A i j).val * (y j).val)) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun j _ => Nat.mul_add _ _ _
    _ = ((∑ j : Fin n, (A i j).val * (x j).val) + (∑ j : Fin n, (A i j).val * (y j).val)) % 3 := by
          rw [Finset.sum_add_distrib]
    _ = ((∑ j : Fin n, (A i j).val * (x j).val) % 3 +
         (∑ j : Fin n, (A i j).val * (y j).val) % 3) % 3 := Nat.add_mod _ _ _

private theorem chcq_f3_apply_sub {m n : ℕ}
    (A : Fin m → Fin n → Fin 3) (x y : Fin n → Fin 3) :
    shbF3Apply A (chcqF3Sub x y) = chcqF3Sub (shbF3Apply A x) (shbF3Apply A y) := by
  funext i
  apply Fin.ext
  dsimp only [shbF3Apply, chcqF3Sub]
  calc
    (∑ j : Fin n, (A i j).val * (((x j).val + 2 * (y j).val) % 3)) % 3
        = (∑ j : Fin n, (A i j).val * ((x j).val + 2 * (y j).val)) % 3 :=
          chcq_sum_mod3_congr Finset.univ _ _ fun j _ => by
            rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
    _ = (∑ j : Fin n, ((A i j).val * (x j).val + 2 * ((A i j).val * (y j).val))) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun j _ => by ring
    _ = ((∑ j : Fin n, (A i j).val * (x j).val) +
         2 * (∑ j : Fin n, (A i j).val * (y j).val)) % 3 := by
          rw [Finset.sum_add_distrib, Finset.mul_sum]
    _ = ((∑ j : Fin n, (A i j).val * (x j).val) % 3 +
         2 * ((∑ j : Fin n, (A i j).val * (y j).val) % 3)) % 3 := by
          simp only [Nat.add_mod, Nat.mul_mod, Nat.mod_mod]

private theorem chcq_f3_sub_self {m : ℕ} (x : Fin m → Fin 3) :
    chcqF3Sub x x = shbF3Zero m := by
  funext i
  apply Fin.ext
  dsimp only [chcqF3Sub, shbF3Zero]
  have h := (x i).isLt
  omega

private theorem chcq_f3_add_sub_assoc {m : ℕ} (a b c : Fin m → Fin 3) :
    chcqF3Sub (ch4qF3Add a b) c = ch4qF3Add a (chcqF3Sub b c) := by
  funext i
  apply Fin.ext
  dsimp only [chcqF3Sub, ch4qF3Add]
  have ha := (a i).isLt
  have hb := (b i).isLt
  have hc := (c i).isLt
  omega

private theorem chcq_f3_add_zero_right {m : ℕ} (x : Fin m → Fin 3) :
    ch4qF3Add x (shbF3Zero m) = x := by
  funext i
  apply Fin.ext
  dsimp only [ch4qF3Add, shbF3Zero]
  have hx := (x i).isLt
  omega

/-- **Headline Theorem 1 (`thm_chcq_gf3_five_term_metacheck_repair_invariance_and_residual_kernel`):**
    On ANY 5-term `GF(3)` cellular chain complex `C_4 --d_4--> C_3 --d_3--> C_2 --d_2--> C_1 --d_1--> C_0`
    (`d_1 o d_2 = 0`, `d_2 o d_3 = 0`, `d_3 o d_4 = 0`), with `H_X = d_2`, `H_Z = d_3^T`,
    `M_X = d_1`, `M_Z = d_4^T`:
    For arbitrary data errors `(e_Z, e_X)`, arbitrary propagated circuit-level hook errors
    `(h_Z, h_X)`, arbitrary readout errors `(m_X, m_Z)`, and ANY single-shot meta-check repairs
    `(mHat_X, mHat_Z)` matching the observed meta-syndromes `M_X mHat_X = M_X sObs_X` and
    `M_Z mHat_Z = M_Z sObs_Z`:
    1. Zero violated meta-checks after repair in BOTH sectors:
       `M_X sHat_X = 0` and `M_Z sHat_Z = 0`.
    2. Strict single-shot residual-error containment in BOTH sectors:
       `r_mX = m_X - mHat_X ∈ ker(M_X)` and `r_mZ = m_Z - mHat_Z ∈ ker(M_Z)`.
    3. Exact repaired-syndrome decomposition:
       `sHat_X = H_X (e_Z + h_Z) + r_mX` and `sHat_Z = H_Z (e_X + h_X) + r_mZ`. -/
theorem thm_chcq_gf3_five_term_metacheck_repair_invariance_and_residual_kernel :
    ∀ {f0 f1 f2 f3 f4 : ℕ}
      (d1 : Fin f0 → Fin f1 → Fin 3)
      (d2 : Fin f1 → Fin f2 → Fin 3)
      (d3 : Fin f2 → Fin f3 → Fin 3)
      (d4 : Fin f3 → Fin f4 → Fin 3),
      (∀ j : Fin f2, shbF3Apply d1 (fun i => d2 i j) = shbF3Zero f0) →
      (∀ k : Fin f3, shbF3Apply d2 (fun j => d3 j k) = shbF3Zero f1) →
      (∀ c : Fin f4, shbF3Apply d3 (fun k => d4 k c) = shbF3Zero f2) →
      let HX := d2
      let HZ := ch4qF3Transpose d3
      let MX := d1
      let MZ := ch4qF3Transpose d4
      (∀ (eZ hZ : Fin f2 → Fin 3) (mX mHatX : Fin f1 → Fin 3),
        let sObsX := ch4qF3Add (shbF3Apply HX (ch4qF3Add eZ hZ)) mX
        let sHatX := chcqF3Sub sObsX mHatX
        let rMX := chcqF3Sub mX mHatX
        shbF3Apply MX mHatX = shbF3Apply MX sObsX →
        shbF3Apply MX sHatX = shbF3Zero f0 ∧
        shbF3Apply MX rMX = shbF3Zero f0 ∧
        sHatX = ch4qF3Add (shbF3Apply HX (ch4qF3Add eZ hZ)) rMX) ∧
      (∀ (eX hX : Fin f2 → Fin 3) (mZ mHatZ : Fin f3 → Fin 3),
        let sObsZ := ch4qF3Add (shbF3Apply HZ (ch4qF3Add eX hX)) mZ
        let sHatZ := chcqF3Sub sObsZ mHatZ
        let rMZ := chcqF3Sub mZ mHatZ
        shbF3Apply MZ mHatZ = shbF3Apply MZ sObsZ →
        shbF3Apply MZ sHatZ = shbF3Zero f4 ∧
        shbF3Apply MZ rMZ = shbF3Zero f4 ∧
        sHatZ = ch4qF3Add (shbF3Apply HZ (ch4qF3Add eX hX)) rMZ) := by
  intro f0 f1 f2 f3 f4 d1 d2 d3 d4 h12 h23 h34
  have hBase := thm_ch4q_gf3_five_term_chain_complex_css_and_dual_metachecks.2 d1 d2 d3 d4 h12 h23 h34
  rcases hBase with ⟨_, _, _, _, hIsoX, hIsoZ⟩
  dsimp only
  refine ⟨?_, ?_⟩
  · intro eZ hZ mX mHatX hRep
    have hIso : shbF3Apply d1 (ch4qF3Add (shbF3Apply d2 (ch4qF3Add eZ hZ)) mX) = shbF3Apply d1 mX :=
      hIsoX (ch4qF3Add eZ hZ) mX
    refine ⟨?_, ?_, ?_⟩
    · rw [chcq_f3_apply_sub, hRep, chcq_f3_sub_self]
    · rw [chcq_f3_apply_sub, hRep, hIso, chcq_f3_sub_self]
    · exact chcq_f3_add_sub_assoc _ _ _
  · intro eX hX mZ mHatZ hRep
    have hIso :
        shbF3Apply (ch4qF3Transpose d4)
          (ch4qF3Add (shbF3Apply (ch4qF3Transpose d3) (ch4qF3Add eX hX)) mZ) =
          shbF3Apply (ch4qF3Transpose d4) mZ :=
      hIsoZ (ch4qF3Add eX hX) mZ
    refine ⟨?_, ?_, ?_⟩
    · rw [chcq_f3_apply_sub, hRep, chcq_f3_sub_self]
    · rw [chcq_f3_apply_sub, hRep, hIso, chcq_f3_sub_self]
    · exact chcq_f3_add_sub_assoc _ _ _


/-! ## Section 2: Davis `{5,3,3,5}` and Right-Angled `{5,3,3,4}` Degree-`m` Rate Floors -/

/-- **Headline Theorem 2 (`thm_chcq_davis_degree_m_euler_rate_floor_and_ra_rate_floor`):**
    1. **Closed connected orientable 4-manifold Poincare-Euler derivation:** From the 5-term
       Euler-Poincare identity `chi = b_0 - b_1 + b_2 - b_3 + b_4` together with closed connected
       orientability (`b_0 = 1`, `b_4 = 1`, `b_1 = b_3`), derives `(b_2 : ℤ) + 2 = chi + 2 b_1`.
    2. **Davis `{5,3,3,5}` degree-`m` (`m >= 1`) unramified cover rate floor:**
       - Hypotheses: covering `f`-vector multiplicativity `(m, 60 m, 144 m, 60 m, m)` with
         Euler-Poincare equality `ch4qEulerZ b_0 b_1 b_2 b_3 b_4 = ch4qEulerZ m (60 m) (144 m) (60 m) m`
         and closed connected orientability (`b_0 = 1`, `b_4 = 1`, `b_1 = b_3`).
       - Derived conclusions:
         - `chi = m - 60 m + 144 m - 60 m + m = 26 m`,
         - `b_2 + 2 = 26 m + 2 b_1`,
         - Unconditional rate floor `13 / 72 - 1 / (72 m) <= b_2 / (144 m)`,
         - Constant-rate lock `13 / 72 <= b_2 / (144 m)` whenever `b_1 >= 1`,
         - Strict rate surplus `13 / 72 < b_2 / (144 m)` whenever `b_1 >= 2`.
    3. **Right-angled 120-cell `{5,3,3,4}` (`N = 2 s` 120-cells, `s >= 1`) rate floor:**
       - Hypotheses: covering `f`-vector `(75 s, 300 s, 360 s, 120 s, 2 s)` with Euler-Poincare
         equality `ch4qEulerZ b_0 b_1 b_2 b_3 b_4 = ch4qEulerZ (75 s) (300 s) (360 s) (120 s) (2 s)`
         and closed connected orientability (`b_0 = 1`, `b_4 = 1`, `b_1 = b_3`).
       - Derived conclusions:
         - `chi = 75 s - 300 s + 360 s - 120 s + 2 s = 17 s`,
         - `b_2 + 2 = 17 s + 2 b_1`,
         - Unconditional rate floor `17 / 360 - 1 / (180 s) <= b_2 / (360 s)`,
         - Constant-rate lock `17 / 360 <= b_2 / (360 s)` whenever `b_1 >= 1`. -/
theorem thm_chcq_davis_degree_m_euler_rate_floor_and_ra_rate_floor :
    (∀ (b0 b1 b2 b3 b4 : ℕ) (chi : ℤ),
      ch4qEulerZ b0 b1 b2 b3 b4 = chi →
      b0 = 1 → b4 = 1 → b1 = b3 →
      (b2 : ℤ) + 2 = chi + 2 * (b1 : ℤ)) ∧
    (∀ (m b0 b1 b2 b3 b4 : ℕ), 1 ≤ m →
      ch4qEulerZ b0 b1 b2 b3 b4 = ch4qEulerZ m (60 * m) (144 * m) (60 * m) m →
      b0 = 1 → b4 = 1 → b1 = b3 →
      ch4qEulerZ m (60 * m) (144 * m) (60 * m) m = 26 * (m : ℤ) ∧
      (b2 : ℤ) + 2 = 26 * (m : ℤ) + 2 * (b1 : ℤ) ∧
      (13 : ℝ) / 72 - 1 / (72 * (m : ℝ)) ≤ (b2 : ℝ) / (144 * (m : ℝ)) ∧
      (1 ≤ b1 → (13 : ℝ) / 72 ≤ (b2 : ℝ) / (144 * (m : ℝ))) ∧
      (2 ≤ b1 → (13 : ℝ) / 72 < (b2 : ℝ) / (144 * (m : ℝ)))) ∧
    (∀ (s b0 b1 b2 b3 b4 : ℕ), 1 ≤ s →
      ch4qEulerZ b0 b1 b2 b3 b4 = ch4qEulerZ (75 * s) (300 * s) (360 * s) (120 * s) (2 * s) →
      b0 = 1 → b4 = 1 → b1 = b3 →
      ch4qEulerZ (75 * s) (300 * s) (360 * s) (120 * s) (2 * s) = 17 * (s : ℤ) ∧
      (b2 : ℤ) + 2 = 17 * (s : ℤ) + 2 * (b1 : ℤ) ∧
      (17 : ℝ) / 360 - 1 / (180 * (s : ℝ)) ≤ (b2 : ℝ) / (360 * (s : ℝ)) ∧
      (1 ≤ b1 → (17 : ℝ) / 360 ≤ (b2 : ℝ) / (360 * (s : ℝ)))) := by
  have hPoincBase : ∀ (b0 b1 b2 b3 b4 : ℕ) (chi : ℤ),
      ch4qEulerZ b0 b1 b2 b3 b4 = chi → b0 = 1 → b4 = 1 → b1 = b3 →
      (b2 : ℤ) + 2 = chi + 2 * (b1 : ℤ) := by
    intro b0 b1 b2 b3 b4 chi hEuler hb0 hb4 hb13
    subst hb0 hb4 hb13
    unfold ch4qEulerZ at hEuler
    omega
  refine ⟨hPoincBase, ?_, ?_⟩
  · intro m b0 b1 b2 b3 b4 hm hEuler hb0 hb4 hb13
    have hChi : ch4qEulerZ m (60 * m) (144 * m) (60 * m) m = 26 * (m : ℤ) := by
      simp only [ch4qEulerZ, Nat.cast_mul, Nat.cast_ofNat]
      ring
    have hPoinc : (b2 : ℤ) + 2 = 26 * (m : ℤ) + 2 * (b1 : ℤ) :=
      hPoincBase b0 b1 b2 b3 b4 (26 * (m : ℤ)) (hEuler.trans hChi) hb0 hb4 hb13
    have hEq : b2 + 2 = 26 * m + 2 * b1 := by omega
    have hmR : (0 : ℝ) < (m : ℝ) := Nat.cast_pos.mpr (lt_of_lt_of_le Nat.zero_lt_one hm)
    have hDen : (0 : ℝ) < 144 * (m : ℝ) := by positivity
    have hEqR : (b2 : ℝ) + 2 = 26 * (m : ℝ) + 2 * (b1 : ℝ) := by exact_mod_cast hEq
    have hb1Nn : (0 : ℝ) ≤ (b1 : ℝ) := Nat.cast_nonneg b1
    refine ⟨hChi, hPoinc, ?_, ?_, ?_⟩
    · have hLhs : (13 : ℝ) / 72 - 1 / (72 * (m : ℝ)) = (26 * (m : ℝ) - 2) / (144 * (m : ℝ)) := by
        field_simp [ne_of_gt hmR]
        ring
      rw [hLhs, div_le_div_iff_of_pos_right hDen]
      linarith
    · intro hb1
      have hb1Ge : (1 : ℝ) ≤ (b1 : ℝ) := by exact_mod_cast hb1
      have hLhs : (13 : ℝ) / 72 = (26 * (m : ℝ)) / (144 * (m : ℝ)) := by
        field_simp [ne_of_gt hmR]
        ring
      rw [hLhs, div_le_div_iff_of_pos_right hDen]
      linarith
    · intro hb1
      have hb1Ge : (2 : ℝ) ≤ (b1 : ℝ) := by exact_mod_cast hb1
      have hLhs : (13 : ℝ) / 72 = (26 * (m : ℝ)) / (144 * (m : ℝ)) := by
        field_simp [ne_of_gt hmR]
        ring
      rw [hLhs, div_lt_div_iff_of_pos_right hDen]
      linarith
  · intro s b0 b1 b2 b3 b4 hs hEuler hb0 hb4 hb13
    have hChi : ch4qEulerZ (75 * s) (300 * s) (360 * s) (120 * s) (2 * s) = 17 * (s : ℤ) := by
      simp only [ch4qEulerZ, Nat.cast_mul, Nat.cast_ofNat]
      ring
    have hPoinc : (b2 : ℤ) + 2 = 17 * (s : ℤ) + 2 * (b1 : ℤ) :=
      hPoincBase b0 b1 b2 b3 b4 (17 * (s : ℤ)) (hEuler.trans hChi) hb0 hb4 hb13
    have hEq : b2 + 2 = 17 * s + 2 * b1 := by omega
    have hsR : (0 : ℝ) < (s : ℝ) := Nat.cast_pos.mpr (lt_of_lt_of_le Nat.zero_lt_one hs)
    have hDen : (0 : ℝ) < 360 * (s : ℝ) := by positivity
    have hEqR : (b2 : ℝ) + 2 = 17 * (s : ℝ) + 2 * (b1 : ℝ) := by exact_mod_cast hEq
    have hb1Nn : (0 : ℝ) ≤ (b1 : ℝ) := Nat.cast_nonneg b1
    refine ⟨hChi, hPoinc, ?_, ?_⟩
    · have hLhs : (17 : ℝ) / 360 - 1 / (180 * (s : ℝ)) = (17 * (s : ℝ) - 2) / (360 * (s : ℝ)) := by
        field_simp [ne_of_gt hsR]
        ring
      rw [hLhs, div_le_div_iff_of_pos_right hDen]
      linarith
    · intro hb1
      have hb1Ge : (1 : ℝ) ≤ (b1 : ℝ) := by exact_mod_cast hb1
      have hLhs : (17 : ℝ) / 360 = (17 * (s : ℝ)) / (360 * (s : ℝ)) := by
        field_simp [ne_of_gt hsR]
      rw [hLhs, div_le_div_iff_of_pos_right hDen]
      linarith


/-! ## Section 3: Edge-Disjoint `SUM_3` Hook-Weight Ceiling and Parallel Layer Depth Bound -/

private theorem chcq_card_le_of_fin_inj {a b : ℕ} (f : Fin a → Fin b)
    (hInj : Function.Injective f) : a ≤ b := by
  have hImg : (Finset.univ.image f).card = (Finset.univ : Finset (Fin a)).card :=
    Finset.card_image_of_injective Finset.univ hInj
  have hSub : (Finset.univ.image f).card ≤ (Finset.univ : Finset (Fin b)).card :=
    Finset.card_le_card (Finset.subset_univ _)
  rw [Finset.card_univ, Fintype.card_fin] at hImg hSub
  omega

/-- **Headline Theorem 3 (`thm_chcq_edge_disjoint_sum3_hook_weight_ceiling_and_layer_bound`):**
    1. For every check weight `m`, check coefficients `s : Fin m → Fin 3`, mid-circuit injection
       step `k <= m`, and ancilla fault `a : Fin 3`, the minimum Hamming weight over the propagated
       hook `h` and its stabilizer-equivalent partner `h - a * s` never exceeds `m / 2`.
    2. Exact concrete hook-weight ceilings for all four check weights appearing in 4D `{3,3,4,3}`,
       right-angled `M_RA {5,3,3,4}`, and Davis `M_Davis {5,3,3,5}` codes:
       - `m = 4` (`D_4` `Z`-checks) `=> <= 2`,
       - `m = 6` (`M_RA` `X`-checks) `=> <= 3`,
       - `m = 8` (`D_4` `X`-checks) `=> <= 4`,
       - `m = 12` (`M_Davis` `X/Z`-checks and `M_RA` `Z`-checks) `=> <= 6`.
    3. Exact edge-disjoint `SUM_3` schedule depth lower bound: any collision-free parallel layer
       assignment into `T` layers that assigns distinct layers to the `m` gates of a check and
       distinct layers to the `d` checks incident on a data qutrit must satisfy `max m d <= T`. -/
theorem thm_chcq_edge_disjoint_sum3_hook_weight_ceiling_and_layer_bound :
    (∀ (m : ℕ) (s : Fin m → Fin 3) (k : ℕ), k ≤ m → ∀ a : Fin 3,
      min (clqsWt (clqsHookSuffix s k a)) (clqsWt (clqsHookEquiv s k a)) ≤ m / 2) ∧
    (∀ (s4 : Fin 4 → Fin 3) (k : ℕ), k ≤ 4 → ∀ a : Fin 3,
      min (clqsWt (clqsHookSuffix s4 k a)) (clqsWt (clqsHookEquiv s4 k a)) ≤ 2) ∧
    (∀ (s6 : Fin 6 → Fin 3) (k : ℕ), k ≤ 6 → ∀ a : Fin 3,
      min (clqsWt (clqsHookSuffix s6 k a)) (clqsWt (clqsHookEquiv s6 k a)) ≤ 3) ∧
    (∀ (s8 : Fin 8 → Fin 3) (k : ℕ), k ≤ 8 → ∀ a : Fin 3,
      min (clqsWt (clqsHookSuffix s8 k a)) (clqsWt (clqsHookEquiv s8 k a)) ≤ 4) ∧
    (∀ (s12 : Fin 12 → Fin 3) (k : ℕ), k ≤ 12 → ∀ a : Fin 3,
      min (clqsWt (clqsHookSuffix s12 k a)) (clqsWt (clqsHookEquiv s12 k a)) ≤ 6) ∧
    (∀ (m d T : ℕ) (layerChk : Fin m → Fin T) (layerDat : Fin d → Fin T),
      Function.Injective layerChk → Function.Injective layerDat → max m d ≤ T) := by
  have hHook :
      ∀ (m : ℕ) (s : Fin m → Fin 3) (k : ℕ), k ≤ m → ∀ a : Fin 3,
        min (clqsWt (clqsHookSuffix s k a)) (clqsWt (clqsHookEquiv s k a)) ≤ m / 2 :=
    fun _ s k hk a => (thm_clqs_gf3_sum3_cz3_symplectic_and_hook_weight_bound.2 s k a hk).2.2
  refine ⟨hHook, ?_, ?_, ?_, ?_, ?_⟩
  · intro s4 k hk a
    exact hHook 4 s4 k hk a
  · intro s6 k hk a
    exact hHook 6 s6 k hk a
  · intro s8 k hk a
    exact hHook 8 s8 k hk a
  · intro s12 k hk a
    exact hHook 12 s12 k hk a
  · intro m d T layerChk layerDat hInjC hInjD
    exact Nat.max_le.mpr ⟨chcq_card_le_of_fin_inj layerChk hInjC, chcq_card_le_of_fin_inj layerDat hInjD⟩


/-! ## Section 4: Exact Finite Non-Abelian Semidirect Product `Z_p |x|_chi Z_2^r` Group Laws -/

/-- Element `(a, h) ∈ Z_p |x|_chi Z_2^r` with `a ∈ Fin p` and `h : Fin r → Bool`. -/
structure SemidirectElt (p r : ℕ) where
  a : Fin p
  h : Fin r → Bool

/-- Zero vector in `Z_2^r`. -/
def z2Zero (r : ℕ) : Fin r → Bool := fun _ => false

/-- Componentwise XOR in `Z_2^r`. -/
def z2Add {r : ℕ} (x y : Fin r → Bool) : Fin r → Bool := fun i => xor (x i) (y i)

/-- Addition mod `p` on `Fin p` (for `0 < p`). -/
def zpAdd {p : ℕ} (hp : 0 < p) (a b : Fin p) : Fin p :=
  ⟨(a.val + b.val) % p, Nat.mod_lt _ hp⟩

/-- Negation mod `p` on `Fin p` (for `0 < p`). -/
def zpNeg {p : ℕ} (hp : 0 < p) (a : Fin p) : Fin p :=
  ⟨(p - a.val) % p, Nat.mod_lt _ hp⟩

/-- Sign-character action `chi(h) * a` on `Fin p` (`false => +a`, `true => -a`). -/
def zpSignAct {p : ℕ} (hp : 0 < p) (s : Bool) (a : Fin p) : Fin p :=
  if s = false then a else zpNeg hp a

/-- Identity element `(0, 0)` of `Z_p |x|_chi Z_2^r`. -/
def sdOne {p r : ℕ} (hp : 0 < p) : SemidirectElt p r :=
  ⟨⟨0, hp⟩, z2Zero r⟩

/-- Multiplication `(a1, h1) * (a2, h2) = (a1 + chi(h1) a2, h1 xor h2)` in `Z_p |x|_chi Z_2^r`. -/
def sdMul {p r : ℕ} (hp : 0 < p) (chi : (Fin r → Bool) → Bool)
    (x y : SemidirectElt p r) : SemidirectElt p r :=
  ⟨zpAdd hp x.a (zpSignAct hp (chi x.h) y.a), z2Add x.h y.h⟩

/-- Inverse `(a, h)^{-1} = (-chi(h) a, h)` in `Z_p |x|_chi Z_2^r`. -/
def sdInv {p r : ℕ} (hp : 0 < p) (chi : (Fin r → Bool) → Bool)
    (x : SemidirectElt p r) : SemidirectElt p r :=
  ⟨zpNeg hp (zpSignAct hp (chi x.h) x.a), x.h⟩

private theorem z2Add_assoc {r : ℕ} (x y z : Fin r → Bool) :
    z2Add (z2Add x y) z = z2Add x (z2Add y z) := by
  funext i; dsimp only [z2Add]; cases x i <;> cases y i <;> cases z i <;> rfl

private theorem z2Add_zero_left {r : ℕ} (x : Fin r → Bool) :
    z2Add (z2Zero r) x = x := by
  funext i; dsimp only [z2Add, z2Zero]; cases x i <;> rfl

private theorem z2Add_zero_right {r : ℕ} (x : Fin r → Bool) :
    z2Add x (z2Zero r) = x := by
  funext i; dsimp only [z2Add, z2Zero]; cases x i <;> rfl

private theorem z2Add_self {r : ℕ} (x : Fin r → Bool) :
    z2Add x x = z2Zero r := by
  funext i; dsimp only [z2Add, z2Zero]; cases x i <;> rfl

private theorem zpAdd_assoc {p : ℕ} (hp : 0 < p) (a b c : Fin p) :
    zpAdd hp (zpAdd hp a b) c = zpAdd hp a (zpAdd hp b c) := by
  apply Fin.ext
  dsimp only [zpAdd]
  calc
    ((a.val + b.val) % p + c.val) % p
        = (((a.val + b.val) % p) % p + c.val % p) % p := Nat.add_mod _ _ _
    _ = ((a.val + b.val) % p + c.val % p) % p := by rw [Nat.mod_mod]
    _ = ((a.val + b.val) + c.val) % p := (Nat.add_mod (a.val + b.val) c.val p).symm
    _ = (a.val + (b.val + c.val)) % p := by rw [Nat.add_assoc]
    _ = (a.val % p + (b.val + c.val) % p) % p := Nat.add_mod _ _ _
    _ = (a.val % p + ((b.val + c.val) % p) % p) % p := by rw [Nat.mod_mod]
    _ = (a.val + (b.val + c.val) % p) % p := (Nat.add_mod a.val ((b.val + c.val) % p) p).symm

private theorem zpAdd_zero_left {p : ℕ} (hp : 0 < p) (a : Fin p) :
    zpAdd hp ⟨0, hp⟩ a = a := by
  apply Fin.ext
  dsimp only [zpAdd]
  rw [Nat.zero_add, Nat.mod_eq_of_lt a.isLt]

private theorem zpAdd_zero_right {p : ℕ} (hp : 0 < p) (a : Fin p) :
    zpAdd hp a ⟨0, hp⟩ = a := by
  apply Fin.ext
  dsimp only [zpAdd]
  rw [Nat.add_zero, Nat.mod_eq_of_lt a.isLt]

private theorem zpAdd_neg_right {p : ℕ} (hp : 0 < p) (a : Fin p) :
    zpAdd hp a (zpNeg hp a) = ⟨0, hp⟩ := by
  apply Fin.ext
  dsimp only [zpAdd, zpNeg]
  have haLt := a.isLt
  by_cases ha : a.val = 0
  · rw [ha, Nat.sub_zero, Nat.mod_self, Nat.zero_add, Nat.zero_mod]
  · have hSubLt : p - a.val < p := by omega
    rw [Nat.mod_eq_of_lt hSubLt]
    have hSum : a.val + (p - a.val) = p := by omega
    rw [hSum, Nat.mod_self]

private theorem zpAdd_neg_left {p : ℕ} (hp : 0 < p) (a : Fin p) :
    zpAdd hp (zpNeg hp a) a = ⟨0, hp⟩ := by
  have hComm : zpAdd hp (zpNeg hp a) a = zpAdd hp a (zpNeg hp a) := by
    apply Fin.ext; dsimp only [zpAdd]; rw [Nat.add_comm]
  rw [hComm]
  exact zpAdd_neg_right hp a

private theorem zpNeg_neg {p : ℕ} (hp : 0 < p) (a : Fin p) :
    zpNeg hp (zpNeg hp a) = a := by
  apply Fin.ext
  dsimp only [zpNeg]
  have haLt := a.isLt
  by_cases ha : a.val = 0
  · rw [ha, Nat.sub_zero, Nat.mod_self, Nat.sub_zero, Nat.mod_self]
  · have hSubLt : p - a.val < p := by omega
    rw [Nat.mod_eq_of_lt hSubLt]
    have hBack : p - (p - a.val) = a.val := by omega
    rw [hBack, Nat.mod_eq_of_lt haLt]

private theorem zpNeg_add {p : ℕ} (hp : 0 < p) (a b : Fin p) :
    zpNeg hp (zpAdd hp a b) = zpAdd hp (zpNeg hp a) (zpNeg hp b) := by
  apply Fin.ext
  dsimp only [zpNeg, zpAdd]
  have haLt := a.isLt
  have hbLt := b.isLt
  by_cases ha : a.val = 0
  · rw [ha, Nat.zero_add, Nat.mod_eq_of_lt hbLt, Nat.sub_zero, Nat.mod_self, Nat.zero_add, Nat.mod_mod]
  · by_cases hb : b.val = 0
    · rw [hb, Nat.add_zero, Nat.mod_eq_of_lt haLt, Nat.sub_zero, Nat.mod_self, Nat.add_zero, Nat.mod_mod]
    · have hPa : (p - a.val) % p = p - a.val := Nat.mod_eq_of_lt (by omega)
      have hPb : (p - b.val) % p = p - b.val := Nat.mod_eq_of_lt (by omega)
      rw [hPa, hPb]
      by_cases hLt : a.val + b.val < p
      · rw [Nat.mod_eq_of_lt hLt]
        have hLhsLt : p - (a.val + b.val) < p := by omega
        rw [Nat.mod_eq_of_lt hLhsLt]
        have hEq : (p - a.val) + (p - b.val) = (p - (a.val + b.val)) + p := by omega
        rw [hEq, Nat.add_mod_right, Nat.mod_eq_of_lt hLhsLt]
      · by_cases hEqP : a.val + b.val = p
        · rw [hEqP, Nat.mod_self, Nat.sub_zero, Nat.mod_self]
          have hSumP : (p - a.val) + (p - b.val) = p := by omega
          rw [hSumP, Nat.mod_self]
        · have hGt : p < a.val + b.val := by omega
          have hWrap : a.val + b.val = (a.val + b.val - p) + p := by omega
          have hRemLt : a.val + b.val - p < p := by omega
          rw [hWrap, Nat.add_mod_right, Nat.mod_eq_of_lt hRemLt]
          have hBack : p - (a.val + b.val - p) = (p - a.val) + (p - b.val) := by omega
          rw [hBack]

private theorem zpSignAct_add {p : ℕ} (hp : 0 < p) (s : Bool) (a b : Fin p) :
    zpSignAct hp s (zpAdd hp a b) = zpAdd hp (zpSignAct hp s a) (zpSignAct hp s b) := by
  cases s
  · rfl
  · exact zpNeg_add hp a b

private theorem zpSignAct_xor {p : ℕ} (hp : 0 < p) (s1 s2 : Bool) (a : Fin p) :
    zpSignAct hp (xor s1 s2) a = zpSignAct hp s1 (zpSignAct hp s2 a) := by
  cases s1 <;> cases s2
  · rfl
  · rfl
  · rfl
  · exact (zpNeg_neg hp a).symm

private theorem zpSignAct_neg {p : ℕ} (hp : 0 < p) (s : Bool) (a : Fin p) :
    zpSignAct hp s (zpNeg hp a) = zpNeg hp (zpSignAct hp s a) := by
  cases s
  · rfl
  · rfl

private theorem sd_ext {p r : ℕ} {x y : SemidirectElt p r}
    (ha : x.a = y.a) (hh : x.h = y.h) : x = y := by
  cases x; cases y; simp only [SemidirectElt.mk.injEq]; exact ⟨ha, hh⟩

/-- **Headline Theorem 4 (`thm_chcq_semidirect_nonabelian_group_laws_and_commutator`):**
    For EVERY `p >= 3`, EVERY dimension `r`, and EVERY sign homomorphism `chi : Z_2^r → Bool`
    (`chi(0) = false`, `chi(h1 xor h2) = xor (chi h1) (chi h2)`), the semidirect product
    `Z_p |x|_chi Z_2^r` (covering `S_3 = Z_3 |x| Z_2` at `m = 6` and `Z_3 |x| Z_2^5` at `m = 96`,
    `n = 13,824` qutrits):
    1. Satisfies exact group associativity `(x * y) * z = x * (y * z)`.
    2. Satisfies exact left and right identity `1 * x = x` and `x * 1 = x`.
    3. Satisfies exact left and right inverse `x^{-1} * x = 1` and `x * x^{-1} = 1`.
    4. Is STRICTLY NON-ABELIAN whenever `chi` is nontrivial (`∃ h, chi h = true`):
       `(1, 0) * (0, h) ≠ (0, h) * (1, 0)` because `1 ≠ (p - 1) mod p` for all `p >= 3`. -/
theorem thm_chcq_semidirect_nonabelian_group_laws_and_commutator :
    ∀ (p r : ℕ) (hp3 : 3 ≤ p) (chi : (Fin r → Bool) → Bool),
      chi (z2Zero r) = false →
      (∀ u v : Fin r → Bool, chi (z2Add u v) = xor (chi u) (chi v)) →
      let hp : 0 < p := by omega
      (∀ x y z : SemidirectElt p r,
        sdMul hp chi (sdMul hp chi x y) z = sdMul hp chi x (sdMul hp chi y z)) ∧
      (∀ x : SemidirectElt p r,
        sdMul hp chi (sdOne hp) x = x ∧ sdMul hp chi x (sdOne hp) = x) ∧
      (∀ x : SemidirectElt p r,
        sdMul hp chi (sdInv hp chi x) x = sdOne hp ∧
        sdMul hp chi x (sdInv hp chi x) = sdOne hp) ∧
      (∀ h : Fin r → Bool, chi h = true →
        let g1 : SemidirectElt p r := ⟨⟨1, by omega⟩, z2Zero r⟩
        let g2 : SemidirectElt p r := ⟨⟨0, hp⟩, h⟩
        sdMul hp chi g1 g2 ≠ sdMul hp chi g2 g1) := by
  intro p r hp3 chi hChi0 hChiAdd
  have hp : 0 < p := by omega
  dsimp only
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro x y z
    apply sd_ext
    · dsimp only [sdMul]
      rw [hChiAdd, zpSignAct_xor, zpSignAct_add, zpAdd_assoc]
    · exact z2Add_assoc x.h y.h z.h
  · intro x
    refine ⟨?_, ?_⟩
    · apply sd_ext
      · dsimp only [sdMul, sdOne]
        rw [hChi0]
        exact zpAdd_zero_left hp x.a
      · exact z2Add_zero_left x.h
    · apply sd_ext
      · dsimp only [sdMul, sdOne]
        have hSign0 : zpSignAct hp (chi x.h) ⟨0, hp⟩ = ⟨0, hp⟩ := by
          cases chi x.h
          · rfl
          · apply Fin.ext; simp [zpSignAct, zpNeg]
        rw [hSign0]
        exact zpAdd_zero_right hp x.a
      · exact z2Add_zero_right x.h
  · intro x
    refine ⟨?_, ?_⟩
    · apply sd_ext
      · dsimp only [sdMul, sdInv, sdOne]
        exact zpAdd_neg_left hp (zpSignAct hp (chi x.h) x.a)
      · exact z2Add_self x.h
    · apply sd_ext
      · dsimp only [sdMul, sdInv, sdOne]
        have hCancel : zpSignAct hp (chi x.h) (zpNeg hp (zpSignAct hp (chi x.h) x.a)) = zpNeg hp x.a := by
          rw [zpSignAct_neg, ← zpSignAct_xor]
          have hXorSelf : xor (chi x.h) (chi x.h) = false := by cases chi x.h <;> rfl
          rw [hXorSelf]
          rfl
        rw [hCancel]
        exact zpAdd_neg_right hp x.a
      · exact z2Add_self x.h
  · intro h hChiH hEq
    have hVal := congrArg (fun e => e.a.val) hEq
    dsimp only [sdMul, zpAdd, zpSignAct, zpNeg] at hVal
    rw [hChi0, hChiH] at hVal
    simp only [↓reduceIte, Bool.true_eq_false] at hVal
    have hSub : p - 1 < p := by omega
    rw [Nat.add_zero, Nat.zero_add, Nat.mod_eq_of_lt (by omega : 1 < p),
      Nat.mod_eq_of_lt hSub, Nat.mod_eq_of_lt hSub] at hVal
    omega


/-! ## Section 5: Exact `GF(3)` Ordered Statistics Decoding (OSD) Syndrome and Coset Invariance -/

private theorem chcq_f3_comp_zero {m n p : ℕ}
    (A : Fin m → Fin n → Fin 3) (B : Fin n → Fin p → Fin 3)
    (hCols : ∀ c : Fin p, shbF3Apply A (fun j => B j c) = shbF3Zero m)
    (x : Fin p → Fin 3) :
    shbF3Apply A (shbF3Apply B x) = shbF3Zero m := by
  funext i
  apply Fin.ext
  dsimp only [shbF3Apply, shbF3Zero]
  calc
    (∑ j : Fin n, (A i j).val * ((∑ c : Fin p, (B j c).val * (x c).val) % 3)) % 3
        = (∑ j : Fin n, (A i j).val * (∑ c : Fin p, (B j c).val * (x c).val)) % 3 :=
          chcq_sum_mod3_congr Finset.univ _ _ fun j _ => by
            rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
    _ = (∑ j : Fin n, ∑ c : Fin p, (A i j).val * (B j c).val * (x c).val) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun c _ => (Nat.mul_assoc _ _ _).symm
    _ = (∑ c : Fin p, ∑ j : Fin n, (A i j).val * (B j c).val * (x c).val) % 3 := by
          rw [Finset.sum_comm]
    _ = (∑ c : Fin p, (∑ j : Fin n, (A i j).val * (B j c).val) * (x c).val) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun c _ => ?_
          rw [Finset.sum_mul]
    _ = (∑ _c : Fin p, 0) % 3 :=
          chcq_sum_mod3_congr Finset.univ _ _ fun c _ => by
            have hCol := congrArg Fin.val (congrFun (hCols c) i)
            dsimp only [shbF3Apply, shbF3Zero] at hCol
            rw [Nat.mul_mod, hCol, Nat.zero_mul]
    _ = 0 := by simp

/-- **Headline Theorem 5 (`thm_chcq_gf3_osd_exact_syndrome_and_coset_invariance`):**
    For any `GF(3)` CSS check pair `(H, G)` satisfying `H G^T = 0 (mod 3)`:
    1. OSD-`t` candidate validity: if `H x_0 = s` (OSD-0 pivot solution) and `z ∈ ker(H)` (any
       order-`t` free-variable kernel perturbation), then `H (x_0 + z) = s` identically.
    2. Exact residual containment: for any true error `e` and any OSD estimate `eHat` satisfying
       `H eHat = H e`, the residual error `e_res = e - eHat` lies strictly in `ker(H)`.
    3. Stabilizer coset invariance: for any stabilizer vector `g = G^T u`, `H g = 0` and adding
       `g` to any residual vector `e_res` preserves its syndrome `H (e_res + g) = H e_res` and
       keeps `ker(H)` invariant (`H e_res = 0 => H (e_res + g) = 0`). -/
theorem thm_chcq_gf3_osd_exact_syndrome_and_coset_invariance :
    ∀ {m n r : ℕ}
      (H : Fin m → Fin n → Fin 3)
      (G : Fin r → Fin n → Fin 3),
      (∀ row : Fin r, shbF3Apply H (G row) = shbF3Zero m) →
      (∀ (x0 z : Fin n → Fin 3) (s : Fin m → Fin 3),
        shbF3Apply H x0 = s →
        shbF3Apply H z = shbF3Zero m →
        shbF3Apply H (ch4qF3Add x0 z) = s) ∧
      (∀ (e eHat : Fin n → Fin 3),
        shbF3Apply H eHat = shbF3Apply H e →
        shbF3Apply H (chcqF3Sub e eHat) = shbF3Zero m) ∧
      (∀ (u : Fin r → Fin 3) (eRes : Fin n → Fin 3),
        let g := shbF3Apply (ch4qF3Transpose G) u
        shbF3Apply H g = shbF3Zero m ∧
        shbF3Apply H (ch4qF3Add eRes g) = shbF3Apply H eRes) := by
  intro m n r H G hCSS
  have hCols : ∀ row : Fin r, shbF3Apply H (fun j => ch4qF3Transpose G j row) = shbF3Zero m := hCSS
  refine ⟨?_, ?_, ?_⟩
  · intro x0 z s hx0 hz
    rw [chcq_f3_apply_add, hx0, hz, chcq_f3_add_zero_right]
  · intro e eHat hEq
    rw [chcq_f3_apply_sub, hEq, chcq_f3_sub_self]
  · intro u eRes
    dsimp only
    have hg0 : shbF3Apply H (shbF3Apply (ch4qF3Transpose G) u) = shbF3Zero m :=
      chcq_f3_comp_zero H (ch4qF3Transpose G) hCols u
    refine ⟨hg0, ?_⟩
    rw [chcq_f3_apply_add, hg0, chcq_f3_add_zero_right]

end CompactHyperbolicCircuitQLDPC
end Vibe

end
