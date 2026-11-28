module

public import Mathlib.Data.ZMod.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Data.Fintype.Card
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.FinCases

/-!
# Vibe Theory: Ternary Holographic & Hardware QEC Codes (`[[11, 1, 5]]_3` & `[[12, 1, 4]]_3`)

Lean `4.35.0` + Mathlib `v4.35.0` formalization certifying the exact ternary quantum error-correcting
codes backing the Wave-7 experiential boundary dynamics suite (`test/verify/experiential-boundary-dynamics.ts`)
and the qutrit holographic slice hardware compiler (`code/hardware/qutrit-slice-12-1-4.ts`):

1. **Extended `[12, 6, 6]_3` & Shortened Quantum Golay CSS Code `[[11, 1, 5]]_3`
   (`thm_hc_golay11_css_exact_distance_5`):**
   - Exact `6 × 12` extended Golay generator `golay12G = [I_6 | P]` over `ZMod 3` (`G * Gᵀ = 0`,
     `P * P = 2 I_6`, minimum distance `d = 6` across all `728` nonzero codewords).
   - Exact `5 × 11` shortened Golay CSS parity-check matrix `golay11H` (`H_G * H_Gᵀ = 0`), exact
     full rank `5` (`|im(H_Gᵀ)| = 3^5 = 243`), constructive `ker(H_G) = im(G_{11}ᵀ)` bijection
     (`|ker(H_G)| = 3^6 = 729`, hence exact `k = 6 - 5 = 1` logical qutrit).
   - Exhaustive distance certification over ALL `729` vectors of `ker(H_G)` (`∀ v ∈ ker(H_G) \ im(H_Gᵀ),
     hammingWeight v ≥ 5`) paired with explicit weight-5 logical codeword `golay11Log`, proving exact
     quantum distance `d = 5` and quantum Singleton bound `1 ≤ 11 - 2 (5 - 1)`.
2. **`[[12, 1, 4]]_3` Hardware Qutrit Slice Stabilizer Code
   (`thm_hc_slice12_symplectic_darboux_k1`, `thm_hc_slice12_exact_distance_4_and_erasure`):**
   - Verbatim `11 × 24` symplectic stabilizer check matrix `slice12Stab` and logicals `slice12XL`,
     `slice12ZL` over `ZMod 3` from `code/hardware/qutrit-slice-12-1-4.ts`.
   - Exact symplectic isotropy (`11 × 11` commutators = 0), logical commutation with all 11
     stabilizers, canonical logical commutator `⟨X_L, Z_L⟩_ω = 1`, explicit 11-row isotropic
     Darboux destabilizer basis `slice12Destab`, universal Darboux expansion for ALL `v : Fin 24 → ZMod 3`,
     full rank `11`, and exact centralizer `S^⊥ = span(S) ⊕ ⟨X_L, Z_L⟩` (`k = 1`).
   - All `220 / 220` (`C(12, 3)`) 3-qutrit erasure cleaning witnesses `(cX, cZ)`, proving EVERY
     `v ∈ S^⊥ \ span(S)` has Pauli weight `≥ 4`, paired with explicit weight-4 logical `slice12Wt4Log`
     supported on `{0, 1, 2, 3}` (`d = 4` exact!).
3. **Microscopic Tier-A Binary-Qutrit Bare Leakage Rates (`thm_hc_slice12_bare_leakage_rates`):**
   - Exact first-principles finite-sum derivation over all `15` non-identity 2-qubit Pauli faults
     and all valid binary-encoded qutrit states `{|00⟩, |01⟩, |10⟩}` (leakage `|11⟩`) certifying
     exact rational rates `4 / 15` (intra-qutrit 2q fault) and `44 / 135` (inter-qutrit 2q fault,
     invariant across all 4 choices of target qubit pair `(bitA, bitB) : Fin 2 × Fin 2`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe

open Matrix

/-! ## Section 1: Exact `[[11, 1, 5]]_3` Ternary Golay CSS Code -/

/-- Exact `6 × 12` extended ternary Golay generator matrix `G_6 = [I_6 | P]` over `ZMod 3`
    (verbatim from `test/verify/experiential-boundary-dynamics.ts`). -/
def golay12G : Matrix (Fin 6) (Fin 12) (ZMod 3) :=
  Matrix.of fun i =>
    match i.val with
    | 0 => ![1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
    | 1 => ![0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 2, 1]
    | 2 => ![0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 2, 2]
    | 3 => ![0, 0, 0, 1, 0, 0, 1, 2, 1, 0, 1, 2]
    | 4 => ![0, 0, 0, 0, 1, 0, 1, 2, 2, 1, 0, 1]
    | _ => ![0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 1, 0]

/-- Symmetric `6 × 6` parity block `P` of `golay12G = [I_6 | P]` satisfying `P * P = 2 I_6` over `ZMod 3`. -/
def golay12P : Matrix (Fin 6) (Fin 6) (ZMod 3) :=
  Matrix.of fun i j => golay12G i ⟨j.val + 6, by omega⟩

/-- Exact `5 × 11` shortened ternary Golay CSS parity-check matrix `H_G` over `ZMod 3`
    (`rows 1..5`, `cols 1..11` of `golay12G`, verbatim `c11PerpRows`). -/
def golay11H : Matrix (Fin 5) (Fin 11) (ZMod 3) :=
  Matrix.of fun i j => golay12G i.succ j.succ

/-- Exact `6 × 11` punctured ternary Golay generator matrix `G_{11}` over `ZMod 3`
    (`rows 0..5`, `cols 1..11` of `golay12G`, verbatim `c11Rows`). -/
def golay11G : Matrix (Fin 6) (Fin 11) (ZMod 3) :=
  Matrix.of fun i j => golay12G i j.succ

/-- Explicit weight-5 logical codeword `v_L = (0,0,0,0,0,0,1,1,1,1,1) ∈ ker(H_G) \ im(H_Gᵀ)`
    (row 0 of `golay11G`). -/
def golay11Log : Fin 11 → ZMod 3 :=
  ![0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1]

/-- Hamming weight of any ternary vector `v : Fin n → ZMod 3`. -/
def hammingWeight {n : ℕ} (v : Fin n → ZMod 3) : ℕ :=
  (Finset.univ.filter fun i : Fin n => v i ≠ 0).card

private def nzNat3 (n : ℕ) : ℕ := if n % 3 = 0 then 0 else 1

private theorem nzNat3_eq_zmod (n : ℕ) :
    nzNat3 n = if (n : ZMod 3) ≠ 0 then 1 else 0 := by
  unfold nzNat3
  by_cases h : n % 3 = 0
  · have hz : (n : ZMod 3) = 0 := (ZMod.natCast_eq_zero_iff n 3).mpr (Nat.dvd_of_mod_eq_zero h)
    simp [h, hz]
  · have hnz : (n : ZMod 3) ≠ 0 :=
      mt (ZMod.natCast_eq_zero_iff n 3).mp (fun hd => h (Nat.mod_eq_zero_of_dvd hd))
    simp [h, hnz]

private def g12WtNatRaw (a b c d e f : ℕ) : ℕ :=
  nzNat3 a + nzNat3 b + nzNat3 c + nzNat3 d + nzNat3 e + nzNat3 f +
  nzNat3 (b + c + d + e + f) +
  nzNat3 (a + c + 2 * d + 2 * e + f) +
  nzNat3 (a + b + d + 2 * e + 2 * f) +
  nzNat3 (a + 2 * b + c + e + 2 * f) +
  nzNat3 (a + 2 * b + 2 * c + d + f) +
  nzNat3 (a + b + 2 * c + 2 * d + e)

private theorem g12WtNatRaw_ge6 :
    ∀ a b c d e f : Fin 3,
      (a.val = 0 ∧ b.val = 0 ∧ c.val = 0 ∧ d.val = 0 ∧ e.val = 0 ∧ f.val = 0) ∨
      6 ≤ g12WtNatRaw a.val b.val c.val d.val e.val f.val := by
  decide

private theorem hammingWeight_golay12G_eq (a b c d e f : ZMod 3) :
    hammingWeight (golay12Gᵀ.mulVec ![a, b, c, d, e, f]) =
      g12WtNatRaw a.val b.val c.val d.val e.val f.val := by
  have hcast : ∀ x : ZMod 3, ((x.val : ℕ) : ZMod 3) = x := ZMod.natCast_zmod_val
  have hEq : ∀ j : Fin 12,
      golay12Gᵀ.mulVec ![a, b, c, d, e, f] j =
      match j.val with
      | 0 => ((a.val : ℕ) : ZMod 3)
      | 1 => ((b.val : ℕ) : ZMod 3)
      | 2 => ((c.val : ℕ) : ZMod 3)
      | 3 => ((d.val : ℕ) : ZMod 3)
      | 4 => ((e.val : ℕ) : ZMod 3)
      | 5 => ((f.val : ℕ) : ZMod 3)
      | 6 => (((b.val + c.val + d.val + e.val + f.val : ℕ) : ZMod 3))
      | 7 => (((a.val + c.val + 2 * d.val + 2 * e.val + f.val : ℕ) : ZMod 3))
      | 8 => (((a.val + b.val + d.val + 2 * e.val + 2 * f.val : ℕ) : ZMod 3))
      | 9 => (((a.val + 2 * b.val + c.val + e.val + 2 * f.val : ℕ) : ZMod 3))
      | 10 => (((a.val + 2 * b.val + 2 * c.val + d.val + f.val : ℕ) : ZMod 3))
      | _ => (((a.val + b.val + 2 * c.val + 2 * d.val + e.val : ℕ) : ZMod 3)) := by
    intro j
    fin_cases j <;>
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, golay12G, hcast]
  unfold hammingWeight g12WtNatRaw
  rw [Finset.card_filter, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
    Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
    Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
    Fin.sum_univ_one]
  simp only [hEq, nzNat3_eq_zmod, Fin.val_zero, Fin.val_succ]
  omega

private theorem golay12G_self_dual : golay12G * golay12Gᵀ = 0 := by decide
private theorem golay11H_css_orth : golay11H * golay11Hᵀ = 0 := by decide
private theorem golay11H_G_orth : golay11H * golay11Gᵀ = 0 := by decide
private theorem golay12P_inv : golay12Pᵀ * ((2 : ZMod 3) • golay12P) = 1 := by decide
private theorem golay12P_symm : golay12Pᵀ = golay12P := by decide
private theorem golay11H_left_block : ∀ i j : Fin 5, golay11H i ⟨j.val, by omega⟩ = if j = i then 1 else 0 := by decide
private theorem golay11Log_ker : golay11H.mulVec golay11Log = 0 := by decide
private theorem golay11Log_wt : hammingWeight golay11Log = 5 := by decide

private theorem sum_fin11_split {M : Type} [AddCommMonoid M] (f : Fin 11 → M) :
    (∑ k : Fin 11, f k) =
    (∑ i : Fin 5, f ⟨i.val, by omega⟩) + (∑ j : Fin 6, f ⟨j.val + 5, by omega⟩) := by
  have h11 : ∑ k : Fin 11, f k =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 + f 9 + f 10 := by
    simp [Fin.sum_univ_succ, add_assoc]
  have h5 : ∑ i : Fin 5, f ⟨i.val, by omega⟩ = f 0 + f 1 + f 2 + f 3 + f 4 := by
    simp [Fin.sum_univ_five, add_assoc]
  have h6 : ∑ j : Fin 6, f ⟨j.val + 5, by omega⟩ = f 5 + f 6 + f 7 + f 8 + f 9 + f 10 := by
    simp [Fin.sum_univ_six, add_assoc]
  rw [h11, h5, h6]
  simp [add_assoc]

private theorem sum_fin11_unroll {M : Type} [AddCommMonoid M] (f : Fin 11 → M) :
    (∑ i : Fin 11, f i) =
    f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 + f 9 + f 10 := by
  simp [Fin.sum_univ_succ, add_assoc]

/-- Headline 1 (Exact `[[11, 1, 5]]_3` Ternary Golay CSS Code & Extended `[12, 6, 6]_3` Golay Code):
    1. Extended Golay `[12, 6, 6]_3` self-duality `G_6 * G_6ᵀ = 0` and exact minimum weight `≥ 6`
       across all `728` nonzero codewords;
    2. Exact CSS self-orthogonality `H_G * H_Gᵀ = 0` and `H_G * G_{11}ᵀ = 0` over `ZMod 3`;
    3. Exact rank `5` (`golay11Hᵀ.mulVec` injective, `|im(H_Gᵀ)| = 3^5 = 243`);
    4. Exact kernel characterization `v ∈ ker(H_G) ↔ ∃ w, G_{11}ᵀ w = v` with injective `G_{11}ᵀ`,
       giving `|ker(H_G)| = 3^6 = 729` and exact logical qutrit count `k = 6 - 5 = 1`;
    5. Exhaustive distance `d = 5`: EVERY vector `v ∈ ker(H_G) \ im(H_Gᵀ)` has `hammingWeight v ≥ 5`,
       witnessed sharply by `golay11Log ∈ ker(H_G) \ im(H_Gᵀ)` with `hammingWeight golay11Log = 5`,
       satisfying the quantum Singleton bound `1 ≤ 11 - 2 * (5 - 1)`. -/
theorem thm_hc_golay11_css_exact_distance_5 :
    (golay12G * golay12Gᵀ = 0 ∧
      ∀ w : Fin 6 → ZMod 3, w ≠ 0 → hammingWeight (golay12Gᵀ.mulVec w) ≥ 6) ∧
    (golay11H * golay11Hᵀ = 0 ∧ golay11H * golay11Gᵀ = 0) ∧
    (Function.Injective (fun u : Fin 5 → ZMod 3 => golay11Hᵀ.mulVec u) ∧
      (Finset.univ.image (fun u : Fin 5 → ZMod 3 => golay11Hᵀ.mulVec u)).card = 243) ∧
    (Function.Injective (fun w : Fin 6 → ZMod 3 => golay11Gᵀ.mulVec w) ∧
      (∀ v : Fin 11 → ZMod 3, golay11H.mulVec v = 0 ↔ ∃ w : Fin 6 → ZMod 3, golay11Gᵀ.mulVec w = v) ∧
      (Finset.univ.filter (fun v : Fin 11 → ZMod 3 => golay11H.mulVec v = 0)).card = 729 ∧
      6 - 5 = 1) ∧
    ((∀ v : Fin 11 → ZMod 3,
        golay11H.mulVec v = 0 →
        (∀ u : Fin 5 → ZMod 3, golay11Hᵀ.mulVec u ≠ v) →
        hammingWeight v ≥ 5) ∧
      golay11H.mulVec golay11Log = 0 ∧
      (∀ u : Fin 5 → ZMod 3, golay11Hᵀ.mulVec u ≠ golay11Log) ∧
      hammingWeight golay11Log = 5 ∧
      1 ≤ 11 - 2 * (5 - 1)) := by
  have hG12SelfDual := golay12G_self_dual
  have hG12Dist : ∀ w : Fin 6 → ZMod 3, w ≠ 0 → hammingWeight (golay12Gᵀ.mulVec w) ≥ 6 := by
    intro w hw
    have hEq : w = ![w 0, w 1, w 2, w 3, w 4, w 5] := by
      funext i; fin_cases i <;> rfl
    rw [hEq, hammingWeight_golay12G_eq]
    have hCases := g12WtNatRaw_ge6 (w 0) (w 1) (w 2) (w 3) (w 4) (w 5)
    rcases hCases with ⟨h0, h1, h2, h3, h4, h5⟩ | hGe
    · exfalso
      apply hw
      funext i
      have hval0 : ∀ x : ZMod 3, x.val = 0 → x = 0 := fun x hx => by
        rw [← ZMod.natCast_zmod_val x, hx]; rfl
      fin_cases i
      · exact hval0 _ h0
      · exact hval0 _ h1
      · exact hval0 _ h2
      · exact hval0 _ h3
      · exact hval0 _ h4
      · exact hval0 _ h5
    · exact hGe
  have hCSSOrth := golay11H_css_orth
  have hHGOrth := golay11H_G_orth
  have hHLeftId : ∀ (u : Fin 5 → ZMod 3) (i : Fin 5),
      golay11Hᵀ.mulVec u ⟨i.val, by omega⟩ = u i := by
    intro u i
    fin_cases i <;> simp [Matrix.mulVec, dotProduct, Fin.sum_univ_five, golay11H, golay12G]
  have hInjH : Function.Injective (fun u : Fin 5 → ZMod 3 => golay11Hᵀ.mulVec u) := by
    intro u₁ u₂ h
    funext i
    have hi := congrFun h ⟨i.val, by omega⟩
    dsimp only at hi
    rwa [hHLeftId u₁ i, hHLeftId u₂ i] at hi
  have hImHCard : (Finset.univ.image (fun u : Fin 5 → ZMod 3 => golay11Hᵀ.mulVec u)).card = 243 := by
    rw [Finset.card_image_of_injective _ hInjH, Finset.card_univ, Fintype.card_pi]
    simp [ZMod.card]
  have hPP := golay12P_inv
  have hPSymm := golay12P_symm
  have hTailOfG : ∀ (w : Fin 6 → ZMod 3) (j : Fin 6),
      golay11Gᵀ.mulVec w ⟨j.val + 5, by omega⟩ = golay12Pᵀ.mulVec w j := by
    intro w j
    simp only [Matrix.mulVec, dotProduct, Matrix.transpose_apply, golay11G, golay12P, Matrix.of_apply]
    rfl
  have hInjG : Function.Injective (fun w : Fin 6 → ZMod 3 => golay11Gᵀ.mulVec w) := by
    intro w₁ w₂ h
    have hT : golay12Pᵀ.mulVec w₁ = golay12Pᵀ.mulVec w₂ := by
      funext j
      rw [← hTailOfG w₁ j, ← hTailOfG w₂ j]
      exact congrFun h ⟨j.val + 5, by omega⟩
    have hMul := congrArg (fun x => ((2 : ZMod 3) • golay12P).mulVec x) hT
    rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec] at hMul
    have hInv : ((2 : ZMod 3) • golay12P) * golay12Pᵀ = 1 := by
      rw [hPSymm] at hPP ⊢
      rw [Matrix.smul_mul, ← Matrix.mul_smul]
      exact hPP
    rwa [hInv, Matrix.one_mulVec, Matrix.one_mulVec] at hMul
  have hHLeftBlock := golay11H_left_block
  have hHeadOfKer : ∀ (v : Fin 11 → ZMod 3), golay11H.mulVec v = 0 →
      ∀ i : Fin 5, v ⟨i.val, by omega⟩ =
        -(∑ j : Fin 6, golay11H i ⟨j.val + 5, by omega⟩ * v ⟨j.val + 5, by omega⟩) := by
    intro v hv i
    have hi := congrFun hv i
    simp only [Matrix.mulVec, dotProduct, Pi.zero_apply] at hi
    rw [sum_fin11_split] at hi
    have hIdSum : (∑ j : Fin 5, golay11H i ⟨j.val, by omega⟩ * v ⟨j.val, by omega⟩) =
        v ⟨i.val, by omega⟩ := by
      simp only [hHLeftBlock, ite_mul, one_mul, zero_mul, Finset.sum_ite_eq',
        Finset.mem_univ, ↓reduceIte]
    rw [hIdSum] at hi
    exact eq_neg_of_add_eq_zero_left hi
  have hKerIff : ∀ v : Fin 11 → ZMod 3,
      golay11H.mulVec v = 0 ↔ ∃ w : Fin 6 → ZMod 3, golay11Gᵀ.mulVec w = v := by
    intro v
    constructor
    · intro hv
      let t : Fin 6 → ZMod 3 := fun j => v ⟨j.val + 5, by omega⟩
      let w : Fin 6 → ZMod 3 := ((2 : ZMod 3) • golay12P).mulVec t
      refine ⟨w, ?_⟩
      have hwKer : golay11H.mulVec (golay11Gᵀ.mulVec w) = 0 := by
        rw [Matrix.mulVec_mulVec, hHGOrth, Matrix.zero_mulVec]
      have hTailEq : ∀ j : Fin 6, golay11Gᵀ.mulVec w ⟨j.val + 5, by omega⟩ = v ⟨j.val + 5, by omega⟩ := by
        intro j
        rw [hTailOfG w j]
        change (golay12Pᵀ.mulVec (((2 : ZMod 3) • golay12P).mulVec t)) j = t j
        rw [Matrix.mulVec_mulVec, hPP, Matrix.one_mulVec]
      funext k
      by_cases hk : k.val < 5
      · have hkEq : k = ⟨(⟨k.val, hk⟩ : Fin 5).val, by omega⟩ := Fin.ext rfl
        rw [hkEq, hHeadOfKer _ hwKer ⟨k.val, hk⟩, hHeadOfKer v hv ⟨k.val, hk⟩]
        exact congrArg Neg.neg (Finset.sum_congr rfl fun j _ => congrArg _ (hTailEq j))
      · have hkEq : k = ⟨(⟨k.val - 5, by omega⟩ : Fin 6).val + 5, by omega⟩ :=
          Fin.ext (by dsimp only; omega)
        rw [hkEq]
        exact hTailEq ⟨k.val - 5, by omega⟩
    · rintro ⟨w, rfl⟩
      rw [Matrix.mulVec_mulVec, hHGOrth, Matrix.zero_mulVec]
  have hKerCard : (Finset.univ.filter (fun v : Fin 11 → ZMod 3 => golay11H.mulVec v = 0)).card = 729 := by
    have hSet : Finset.univ.filter (fun v : Fin 11 → ZMod 3 => golay11H.mulVec v = 0) =
        Finset.univ.image (fun w : Fin 6 → ZMod 3 => golay11Gᵀ.mulVec w) := by
      ext v
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_image, hKerIff v]
    rw [hSet, Finset.card_image_of_injective _ hInjG, Finset.card_univ, Fintype.card_pi]
    simp [ZMod.card]
  have hSplitWt : ∀ w : Fin 6 → ZMod 3,
      hammingWeight (golay12Gᵀ.mulVec w) =
        (if w 0 ≠ 0 then 1 else 0) + hammingWeight (golay11Gᵀ.mulVec w) := by
    intro w
    have h0 : golay12Gᵀ.mulVec w 0 = w 0 := by
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six, golay12G]
    have hSucc : ∀ j : Fin 11, golay12Gᵀ.mulVec w j.succ = golay11Gᵀ.mulVec w j := fun _ => rfl
    unfold hammingWeight
    rw [Finset.card_filter, Finset.card_filter, Fin.sum_univ_succ]
    simp only [h0, hSucc]
  have hDist5 : ∀ v : Fin 11 → ZMod 3,
      golay11H.mulVec v = 0 →
      (∀ u : Fin 5 → ZMod 3, golay11Hᵀ.mulVec u ≠ v) →
      hammingWeight v ≥ 5 := by
    intro v hv hNotStab
    obtain ⟨w, rfl⟩ := (hKerIff v).mp hv
    have hw0 : w 0 ≠ 0 := by
      intro h0
      apply hNotStab (fun i : Fin 5 => w i.succ)
      funext k
      simp only [Matrix.mulVec, dotProduct, Matrix.transpose_apply, Fin.sum_univ_succ,
        golay11H, golay11G, Matrix.of_apply, h0, mul_zero, zero_add]
    have hwNe : w ≠ 0 := fun h => hw0 (congrFun h 0)
    have h6 := hG12Dist w hwNe
    rw [hSplitWt w] at h6
    simp only [hw0, ne_eq, not_false_eq_true, ↓reduceIte] at h6
    omega
  have hLogKer := golay11Log_ker
  have hLogNotStab : ∀ u : Fin 5 → ZMod 3, golay11Hᵀ.mulVec u ≠ golay11Log := by
    intro u hu
    have hZero : u = 0 := by
      funext i
      have hi := congrFun hu ⟨i.val, by omega⟩
      rw [hHLeftId u i] at hi
      have hL0 : golay11Log ⟨i.val, by omega⟩ = 0 := by
        fin_cases i <;> rfl
      exact hi.trans hL0
    rw [hZero, Matrix.mulVec_zero] at hu
    have h6 := congrFun hu ⟨6, by decide⟩
    exact absurd h6 (by decide)
  have hLogWt := golay11Log_wt
  refine ⟨⟨hG12SelfDual, hG12Dist⟩, ⟨hCSSOrth, hHGOrth⟩, ⟨hInjH, hImHCard⟩,
    ⟨hInjG, hKerIff, hKerCard, rfl⟩, ⟨hDist5, hLogKer, hLogNotStab, hLogWt, by decide⟩⟩


/-! ## Section 2: Exact `[[12, 1, 4]]_3` Hardware Qutrit Slice Code -/

/-- Exact 12-qutrit symplectic inner product `⟨u, v⟩_ω = ∑_{q=0}^{11} (u_q v_{12+q} - u_{12+q} v_q)`
    over `ZMod 3` (matching `sympDot12` in `code/hardware/qutrit-slice-12-1-4.ts`). -/
def sympDot12 (u v : Fin 24 → ZMod 3) : ZMod 3 :=
  ∑ q : Fin 12,
    (u ⟨q.val, by omega⟩ * v ⟨q.val + 12, by omega⟩ -
      u ⟨q.val + 12, by omega⟩ * v ⟨q.val, by omega⟩)

/-- Pauli weight of a 12-qutrit symplectic vector `[x_0..x_11 | z_0..z_11]`: number of qutrits
    `q : Fin 12` carrying a nonzero X or Z exponent. -/
def pauliWeight12 (v : Fin 24 → ZMod 3) : ℕ :=
  (Finset.univ.filter fun q : Fin 12 =>
    v ⟨q.val, by omega⟩ ≠ 0 ∨ v ⟨q.val + 12, by omega⟩ ≠ 0).card

/-- Verbatim `11 × 24` stabilizer check matrix of the `[[12, 1, 4]]_3` hardware qutrit slice code
    (`allX`, `allZ`, `w9_0..w9_8`, from `code/hardware/qutrit-slice-12-1-4.ts`). -/
def slice12Stab (i : Fin 11) : Fin 24 → ZMod 3 :=
  match i.val with
  | 0  => ![2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 1  => ![0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  | 2  => ![2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1]
  | 3  => ![0, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 0, 0]
  | 4  => ![0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0]
  | 5  => ![0, 0, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0,  0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0]
  | 6  => ![0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 0, 0,  0, 0, 0, 2, 0, 0, 0, 0, 2, 2, 0, 0]
  | 7  => ![0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1,  0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2]
  | 8  => ![0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2]
  | 9  => ![0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 1, 1, 0, 0, 0, 0, 2, 2, 0, 0]
  | _  => ![0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 1, 1, 2, 2, 0, 0, 0, 0]

/-- Verbatim logical `X_L` of the `[[12, 1, 4]]_3` qutrit slice code (`FRAME_OF_LINE`). -/
def slice12XL : Fin 24 → ZMod 3 :=
  ![2, 2, 1, 1, 0, 0, 0, 0, 1, 1, 2, 2,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]

/-- Verbatim logical `Z_L` of the `[[12, 1, 4]]_3` qutrit slice code (`FRAME_OF_LINE`). -/
def slice12ZL : Fin 24 → ZMod 3 :=
  ![0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  1, 1, 2, 2, 0, 0, 0, 0, 2, 2, 1, 1]

/-- Explicit 11-row isotropic Darboux destabilizer basis `D_0..D_10` paired with `slice12Stab`:
    `⟨S_i, D_j⟩_ω = δ_{ij}`, `⟨D_i, D_j⟩_ω = 0`, `⟨X_L, D_j⟩_ω = ⟨Z_L, D_j⟩_ω = 0`. -/
def slice12Destab (i : Fin 11) : Fin 24 → ZMod 3 :=
  match i.val with
  | 0  => ![2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 1, 0,  1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 1  => ![0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 2  => ![0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 3  => ![0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 4  => ![0, 0, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 5  => ![0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 6  => ![2, 2, 1, 0, 2, 2, 2, 2, 2, 2, 2, 2,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 7  => ![1, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 8  => ![0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | 9  => ![0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  | _  => ![0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]

/-- Linear combination `∑_i c_i S_i` in the stabilizer span of `[[12, 1, 4]]_3`. -/
def slice12Span (c : Fin 11 → ZMod 3) : Fin 24 → ZMod 3 :=
  fun k => ∑ i : Fin 11, c i * slice12Stab i k

/-- Explicit weight-4 logical operator `Z_L^(4) = Z_L + w9_6 + 2 w9_7` supported on `{0, 1, 2, 3}`. -/
def slice12Wt4Log : Fin 24 → ZMod 3 :=
  fun k => slice12ZL k + slice12Span ![0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 0] k

private def darbouxRecon12 (v : Fin 24 → ZMod 3) : Fin 24 → ZMod 3 :=
  fun k =>
    (∑ i : Fin 11, sympDot12 v (slice12Destab i) * slice12Stab i k) -
    (∑ i : Fin 11, sympDot12 v (slice12Stab i) * slice12Destab i k) +
    sympDot12 v slice12ZL * slice12XL k -
    sympDot12 v slice12XL * slice12ZL k

private def basisVec24 (m : Fin 24) : Fin 24 → ZMod 3 :=
  fun r => if r = m then 1 else 0

private theorem sympDot12_add_left (u₁ u₂ v : Fin 24 → ZMod 3) :
    sympDot12 (fun k => u₁ k + u₂ k) v = sympDot12 u₁ v + sympDot12 u₂ v := by
  unfold sympDot12
  rw [← Finset.sum_add_distrib]
  apply Finset.sum_congr rfl
  intro q _
  ring

private theorem sympDot12_smul_left (a : ZMod 3) (u v : Fin 24 → ZMod 3) :
    sympDot12 (fun k => a * u k) v = a * sympDot12 u v := by
  unfold sympDot12
  rw [Finset.mul_sum]
  apply Finset.sum_congr rfl
  intro q _
  ring

private theorem sympDot12_add_right (u v₁ v₂ : Fin 24 → ZMod 3) :
    sympDot12 u (fun k => v₁ k + v₂ k) = sympDot12 u v₁ + sympDot12 u v₂ := by
  unfold sympDot12
  rw [← Finset.sum_add_distrib]
  apply Finset.sum_congr rfl
  intro q _
  ring

private theorem sympDot12_smul_right (a : ZMod 3) (u v : Fin 24 → ZMod 3) :
    sympDot12 u (fun k => a * v k) = a * sympDot12 u v := by
  unfold sympDot12
  rw [Finset.mul_sum]
  apply Finset.sum_congr rfl
  intro q _
  ring

private theorem sympDot12_sum_left {n : ℕ} (f : Fin n → Fin 24 → ZMod 3) (v : Fin 24 → ZMod 3) :
    sympDot12 (fun k => ∑ i : Fin n, f i k) v = ∑ i : Fin n, sympDot12 (f i) v := by
  unfold sympDot12
  have hTerm : ∀ q : Fin 12,
      (∑ i : Fin n, f i ⟨q.val, by omega⟩) * v ⟨q.val + 12, by omega⟩ -
      (∑ i : Fin n, f i ⟨q.val + 12, by omega⟩) * v ⟨q.val, by omega⟩ =
      ∑ i : Fin n,
        (f i ⟨q.val, by omega⟩ * v ⟨q.val + 12, by omega⟩ -
         f i ⟨q.val + 12, by omega⟩ * v ⟨q.val, by omega⟩) := by
    intro q
    rw [Finset.sum_mul, Finset.sum_mul, ← Finset.sum_sub_distrib]
  simp_rw [hTerm]
  exact Finset.sum_comm

private theorem sympDot12_sum_right {n : ℕ} (u : Fin 24 → ZMod 3) (f : Fin n → Fin 24 → ZMod 3) :
    sympDot12 u (fun k => ∑ i : Fin n, f i k) = ∑ i : Fin n, sympDot12 u (f i) := by
  unfold sympDot12
  have hTerm : ∀ q : Fin 12,
      u ⟨q.val, by omega⟩ * (∑ i : Fin n, f i ⟨q.val + 12, by omega⟩) -
      u ⟨q.val + 12, by omega⟩ * (∑ i : Fin n, f i ⟨q.val, by omega⟩) =
      ∑ i : Fin n,
        (u ⟨q.val, by omega⟩ * f i ⟨q.val + 12, by omega⟩ -
         u ⟨q.val + 12, by omega⟩ * f i ⟨q.val, by omega⟩) := by
    intro q
    rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib]
  simp_rw [hTerm]
  exact Finset.sum_comm

private theorem sympDot12_expand_basis (v w : Fin 24 → ZMod 3) :
    sympDot12 v w = ∑ m : Fin 24, v m * sympDot12 (basisVec24 m) w := by
  have hv : v = fun k => ∑ m : Fin 24, v m * basisVec24 m k := by
    funext k
    simp [basisVec24]
  conv_lhs => rw [hv]
  rw [sympDot12_sum_left]
  apply Finset.sum_congr rfl
  intro m _
  exact sympDot12_smul_left (v m) (basisVec24 m) w

private theorem darbouxRecon12_eq_self (v : Fin 24 → ZMod 3) : darbouxRecon12 v = v := by
  have hBasis : ∀ m k : Fin 24, darbouxRecon12 (basisVec24 m) k = basisVec24 m k := by decide
  funext k
  have hLin : darbouxRecon12 v k = ∑ m : Fin 24, v m * darbouxRecon12 (basisVec24 m) k := by
    unfold darbouxRecon12
    have h1 : (∑ i : Fin 11, sympDot12 v (slice12Destab i) * slice12Stab i k) =
        ∑ m : Fin 24, v m * (∑ i : Fin 11, sympDot12 (basisVec24 m) (slice12Destab i) * slice12Stab i k) := by
      calc (∑ i : Fin 11, sympDot12 v (slice12Destab i) * slice12Stab i k)
          = ∑ i : Fin 11, ∑ m : Fin 24,
              v m * (sympDot12 (basisVec24 m) (slice12Destab i) * slice12Stab i k) := by
              apply Finset.sum_congr rfl; intro i _
              rw [sympDot12_expand_basis v (slice12Destab i), Finset.sum_mul]
              apply Finset.sum_congr rfl; intro m _; ring
        _ = ∑ m : Fin 24, ∑ i : Fin 11,
              v m * (sympDot12 (basisVec24 m) (slice12Destab i) * slice12Stab i k) :=
              Finset.sum_comm
        _ = _ := by apply Finset.sum_congr rfl; intro m _; rw [← Finset.mul_sum]
    have h2 : (∑ i : Fin 11, sympDot12 v (slice12Stab i) * slice12Destab i k) =
        ∑ m : Fin 24, v m * (∑ i : Fin 11, sympDot12 (basisVec24 m) (slice12Stab i) * slice12Destab i k) := by
      calc (∑ i : Fin 11, sympDot12 v (slice12Stab i) * slice12Destab i k)
          = ∑ i : Fin 11, ∑ m : Fin 24,
              v m * (sympDot12 (basisVec24 m) (slice12Stab i) * slice12Destab i k) := by
              apply Finset.sum_congr rfl; intro i _
              rw [sympDot12_expand_basis v (slice12Stab i), Finset.sum_mul]
              apply Finset.sum_congr rfl; intro m _; ring
        _ = ∑ m : Fin 24, ∑ i : Fin 11,
              v m * (sympDot12 (basisVec24 m) (slice12Stab i) * slice12Destab i k) :=
              Finset.sum_comm
        _ = _ := by apply Finset.sum_congr rfl; intro m _; rw [← Finset.mul_sum]
    have h3 : sympDot12 v slice12ZL * slice12XL k =
        ∑ m : Fin 24, v m * (sympDot12 (basisVec24 m) slice12ZL * slice12XL k) := by
      rw [sympDot12_expand_basis v slice12ZL, Finset.sum_mul]
      apply Finset.sum_congr rfl; intro m _; ring
    have h4 : sympDot12 v slice12XL * slice12ZL k =
        ∑ m : Fin 24, v m * (sympDot12 (basisVec24 m) slice12XL * slice12ZL k) := by
      rw [sympDot12_expand_basis v slice12XL, Finset.sum_mul]
      apply Finset.sum_congr rfl; intro m _; ring
    rw [h1, h2, h3, h4, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
    apply Finset.sum_congr rfl; intro m _; ring
  rw [hLin]
  calc
    (∑ m : Fin 24, v m * darbouxRecon12 (basisVec24 m) k)
      = ∑ m : Fin 24, v m * basisVec24 m k := by
          apply Finset.sum_congr rfl; intro m _; rw [hBasis m k]
    _ = v k := by simp [basisVec24]

/-- Headline 2 (Exact `[[12, 1, 4]]_3` Symplectic Isotropy, Darboux Basis & `k = 1` Completeness):
    1. All `11 × 11` stabilizer pairs commute symplectically (`⟨S_i, S_j⟩_ω = 0`);
    2. Logical operators `X_L, Z_L` commute with all 11 stabilizers and obey `⟨X_L, Z_L⟩_ω = 1`;
    3. Exact isotropic Darboux dual basis `D_0..D_10` (`⟨S_i, D_j⟩_ω = δ_{ij}`, `⟨D_i, D_j⟩_ω = 0`,
       `⟨X_L, D_j⟩_ω = ⟨Z_L, D_j⟩_ω = 0`);
    4. Exact full rank `11` (`slice12Span` injective, `|span(S)| = 3^{11}`) and exact centralizer
       completeness: `v ∈ S^⊥` iff `v = slice12Span c + a • X_L + b • Z_L` (unique `(c, a, b)`),
       certifying `k = 12 - 11 = 1` logical qutrit. -/
theorem thm_hc_slice12_symplectic_darboux_k1 :
    (∀ i j : Fin 11, sympDot12 (slice12Stab i) (slice12Stab j) = 0) ∧
    ((∀ i : Fin 11, sympDot12 (slice12Stab i) slice12XL = 0 ∧ sympDot12 (slice12Stab i) slice12ZL = 0) ∧
      sympDot12 slice12XL slice12ZL = 1) ∧
    ((∀ i j : Fin 11, sympDot12 (slice12Stab i) (slice12Destab j) = if i = j then 1 else 0) ∧
      (∀ i j : Fin 11, sympDot12 (slice12Destab i) (slice12Destab j) = 0) ∧
      (∀ j : Fin 11, sympDot12 slice12XL (slice12Destab j) = 0 ∧ sympDot12 slice12ZL (slice12Destab j) = 0)) ∧
    (Function.Injective slice12Span ∧
      (∀ v : Fin 24 → ZMod 3,
        (∀ i : Fin 11, sympDot12 v (slice12Stab i) = 0) ↔
        ∃ (c : Fin 11 → ZMod 3) (a b : ZMod 3),
          v = fun k => slice12Span c k + a * slice12XL k + b * slice12ZL k) ∧
      12 - 11 = 1) := by
  have hIso : ∀ i j : Fin 11, sympDot12 (slice12Stab i) (slice12Stab j) = 0 := by decide
  have hLogComm : ∀ i : Fin 11,
      sympDot12 (slice12Stab i) slice12XL = 0 ∧ sympDot12 (slice12Stab i) slice12ZL = 0 := by decide
  have hXLZL : sympDot12 slice12XL slice12ZL = 1 := by decide
  have hSD : ∀ i j : Fin 11, sympDot12 (slice12Stab i) (slice12Destab j) = if i = j then 1 else 0 := by decide
  have hDD : ∀ i j : Fin 11, sympDot12 (slice12Destab i) (slice12Destab j) = 0 := by decide
  have hLD : ∀ j : Fin 11,
      sympDot12 slice12XL (slice12Destab j) = 0 ∧ sympDot12 slice12ZL (slice12Destab j) = 0 := by decide
  have hSpanDestab : ∀ (c : Fin 11 → ZMod 3) (j : Fin 11),
      sympDot12 (slice12Span c) (slice12Destab j) = c j := by
    intro c j
    unfold slice12Span
    rw [sympDot12_sum_left]
    simp only [sympDot12_smul_left, hSD, mul_ite, mul_one, mul_zero, Finset.sum_ite_eq',
      Finset.mem_univ, ↓reduceIte]
  have hInjSpan : Function.Injective slice12Span := by
    intro c₁ c₂ h
    funext j
    rw [← hSpanDestab c₁ j, ← hSpanDestab c₂ j, h]
  have hCentralizer : ∀ v : Fin 24 → ZMod 3,
      (∀ i : Fin 11, sympDot12 v (slice12Stab i) = 0) ↔
      ∃ (c : Fin 11 → ZMod 3) (a b : ZMod 3),
        v = fun k => slice12Span c k + a * slice12XL k + b * slice12ZL k := by
    intro v
    constructor
    · intro hv
      refine ⟨fun i => sympDot12 v (slice12Destab i), sympDot12 v slice12ZL, -sympDot12 v slice12XL, ?_⟩
      conv_lhs => rw [← darbouxRecon12_eq_self v]
      funext k
      simp only [darbouxRecon12, slice12Span, hv, zero_mul, Finset.sum_const_zero, sub_zero]
      ring
    · rintro ⟨c, a, b, rfl⟩ i
      rw [sympDot12_add_left, sympDot12_add_left, sympDot12_smul_left, sympDot12_smul_left]
      have hS : sympDot12 (slice12Span c) (slice12Stab i) = 0 := by
        unfold slice12Span
        rw [sympDot12_sum_left]
        simp [sympDot12_smul_left, hIso]
      have hX : sympDot12 slice12XL (slice12Stab i) = 0 := by
        have h : ∀ j : Fin 11, sympDot12 slice12XL (slice12Stab j) = 0 := by decide
        exact h i
      have hZ : sympDot12 slice12ZL (slice12Stab i) = 0 := by
        have h : ∀ j : Fin 11, sympDot12 slice12ZL (slice12Stab j) = 0 := by decide
        exact h i
      rw [hS, hX, hZ]
      ring
  exact ⟨hIso, ⟨hLogComm, hXLZL⟩, ⟨hSD, hDD, hLD⟩, ⟨hInjSpan, hCentralizer, rfl⟩⟩

/-- Unpack a base-3 encoded 11-trit stabilizer coefficient vector `n < 3^{11}`. -/
def slice12Unpack11 (n : ℕ) : Fin 11 → ZMod 3 :=
  fun i => (((n / 3 ^ i.val) % 3 : ℕ) : ZMod 3)

/-- Ordered list of all `220 = C(12, 3)` 3-qutrit erasure triples `(a, b, c)` with `a < b < c`. -/
def slice12Triples : List (Fin 12 × Fin 12 × Fin 12) :=
  (List.finRange 12).flatMap fun a =>
    ((List.finRange 12).filter fun b => a < b).flatMap fun b =>
      ((List.finRange 12).filter fun c => b < c).map fun c => (a, b, c)

/-- Exact 220 base-3-packed cleaning coefficient pairs `(cX, cZ)` organized by `(a, b)` for every
    3-qutrit erasure triple `a < b < c` in `Fin 12`, cleaning `slice12XL` and `slice12ZL`
    completely off `{a, b, c}`. -/
def slice12CleanRow (a b : ℕ) : List (ℕ × ℕ) :=
  match a, b with
  |  0,  1 => [(56, 6564), (29, 735), (83, 13122), (164, 492), (407, 168), (650, 87), (1487, 33), (758, 60), (2, 6), (2, 6)]
  |  0,  2 => [(10, 6564), (45, 32805), (45, 6807), (45, 6645), (45, 6726), (10, 6564), (10, 6564), (56, 11011), (56, 10976)]
  |  0,  3 => [(72, 14580), (72, 1221), (72, 897), (72, 816), (10, 6564), (10, 6564), (29, 735), (29, 735)]
  |  0,  4 => [(18, 13122), (18, 13122), (18, 13122), (172, 13176), (172, 13149), (83, 15401), (83, 15490)]
  |  0,  5 => [(18, 13122), (18, 13122), (91, 519), (91, 546), (164, 492), (164, 492)]
  |  0,  6 => [(18, 13122), (577, 195), (577, 222), (407, 168), (407, 168)]
  |  0,  7 => [(334, 114), (334, 141), (650, 87), (650, 87)]
  |  0,  8 => [(10, 6564), (1487, 33), (1487, 33)]
  |  0,  9 => [(758, 60), (758, 60)]
  |  0, 10 => [(2, 6)]
  |  1,  2 => [(19, 4377), (36, 21870), (36, 4620), (36, 4458), (36, 4539), (19, 4377), (19, 4377), (56, 15359), (56, 15376)]
  |  1,  3 => [(63, 3645), (63, 1221), (63, 897), (63, 816), (19, 4377), (19, 4377), (29, 735), (29, 735)]
  |  1,  4 => [(9, 2187), (9, 2187), (9, 2187), (181, 2241), (181, 2214), (83, 11107), (83, 11036)]
  |  1,  5 => [(9, 2187), (9, 2187), (100, 519), (100, 546), (164, 492), (164, 492)]
  |  1,  6 => [(9, 2187), (586, 195), (586, 222), (407, 168), (407, 168)]
  |  1,  7 => [(343, 114), (343, 141), (650, 87), (650, 87)]
  |  1,  8 => [(19, 4377), (1487, 33), (1487, 33)]
  |  1,  9 => [(758, 60), (758, 60)]
  |  1, 10 => [(2, 6)]
  |  2,  3 => [(163, 19683), (82, 246), (568, 84), (325, 165), (1, 3), (1, 3), (2206, 21), (4393, 12)]
  |  2,  4 => [(27, 19683), (27, 19683), (27, 19683), (163, 21358), (163, 21251), (137, 19692), (137, 19701)]
  |  2,  5 => [(27, 19683), (27, 19683), (82, 246), (82, 246), (218, 264), (218, 255)]
  |  2,  6 => [(27, 19683), (568, 84), (568, 84), (461, 102), (461, 93)]
  |  2,  7 => [(325, 165), (325, 165), (704, 183), (704, 174)]
  |  2,  8 => [(1, 3), (2206, 21), (4393, 12)]
  |  2,  9 => [(2206, 21), (4393, 12)]
  |  2, 10 => [(56, 13125)]
  |  3,  4 => [(54, 1458), (54, 1458), (54, 1458), (163, 40232), (163, 40285), (110, 1467), (110, 1476)]
  |  3,  5 => [(54, 1458), (54, 1458), (82, 246), (82, 246), (191, 264), (191, 255)]
  |  3,  6 => [(54, 1458), (568, 84), (568, 84), (434, 102), (434, 93)]
  |  3,  7 => [(325, 165), (325, 165), (677, 183), (677, 174)]
  |  3,  8 => [(1, 3), (2206, 21), (4393, 12)]
  |  3,  9 => [(2206, 21), (4393, 12)]
  |  3, 10 => [(29, 735)]
  |  4,  5 => [(0, 0), (0, 0), (783, 54), (1512, 27), (4383, 9), (2196, 18)]
  |  4,  6 => [(0, 0), (783, 54), (1512, 27), (4383, 9), (2196, 18)]
  |  4,  7 => [(783, 54), (1512, 27), (4383, 9), (2196, 18)]
  |  4,  8 => [(163, 39366), (1568, 63), (1568, 72)]
  |  4,  9 => [(839, 36), (839, 45)]
  |  4, 10 => [(83, 6561)]
  |  5,  6 => [(0, 0), (783, 54), (1512, 27), (4383, 9), (2196, 18)]
  |  5,  7 => [(783, 54), (1512, 27), (4383, 9), (2196, 18)]
  |  5,  8 => [(82, 246), (1649, 63), (1649, 72)]
  |  5,  9 => [(920, 36), (920, 45)]
  |  5, 10 => [(164, 492)]
  |  6,  7 => [(783, 54), (1512, 27), (4383, 9), (2196, 18)]
  |  6,  8 => [(568, 84), (1769, 63), (1778, 72)]
  |  6,  9 => [(986, 36), (995, 45)]
  |  6, 10 => [(407, 168)]
  |  7,  8 => [(325, 165), (1970, 63), (1961, 72)]
  |  7,  9 => [(1295, 36), (1286, 45)]
  |  7, 10 => [(650, 87)]
  |  8,  9 => [(2206, 21), (4393, 12)]
  |  8, 10 => [(1487, 33)]
  |  9, 10 => [(758, 60)]
  | _, _ => []

/-- O(1) lookup of the packed `(cX, cZ)` cleaning witness for any erasure triple `a < b < c`. -/
def slice12CleanWitness (a b c : Fin 12) : ℕ × ℕ :=
  (slice12CleanRow a.val b.val).getD (c.val - b.val - 1) (0, 0)

private def tritAt (n i : ℕ) : ℕ := (n / 3 ^ i) % 3

private def slice12SpanNat (n : ℕ) (k : Fin 24) : ℕ :=
  let t := tritAt n
  match k.val with
  |  0 => 2 * t 0 + 2 * t 2
  |  1 => 2 * t 0 + t 2
  |  2 => 2 * t 0 + 2 * t 3
  |  3 => 2 * t 0 + t 3
  |  4 => 2 * t 0 + 2 * t 4
  |  5 => 2 * t 0 + t 4
  |  6 => 2 * t 0 + 2 * t 5
  |  7 => 2 * t 0 + t 5
  |  8 => 2 * t 0 + 2 * t 6
  |  9 => 2 * t 0 + t 6
  | 10 => 2 * t 0 + 2 * t 7
  | 11 => 2 * t 0 + t 7
  | 12 => t 1 + t 8
  | 13 => t 1 + 2 * t 7 + t 8
  | 14 => t 1 + t 9
  | 15 => t 1 + 2 * t 6 + t 9
  | 16 => t 1 + t 10
  | 17 => t 1 + 2 * t 5 + t 10
  | 18 => t 1 + 2 * t 4 + 2 * t 5 + 2 * t 10
  | 19 => t 1 + t 4 + 2 * t 5 + 2 * t 10
  | 20 => t 1 + 2 * t 3 + 2 * t 6 + 2 * t 9
  | 21 => t 1 + t 3 + 2 * t 6 + 2 * t 9
  | 22 => t 1 + 2 * t 2 + 2 * t 7 + 2 * t 8
  | _  => t 1 + t 2 + 2 * t 7 + 2 * t 8

private def slice12XLNat (k : Fin 24) : ℕ :=
  match k.val with
  | 0 | 1 | 10 | 11 => 2
  | 2 | 3 | 8 | 9 => 1
  | _ => 0

private def slice12ZLNat (k : Fin 24) : ℕ :=
  match k.val with
  | 12 | 13 | 22 | 23 => 1
  | 14 | 15 | 20 | 21 => 2
  | _ => 0

private theorem slice12Span_unpack_eq (n : ℕ) (k : Fin 24) :
    slice12Span (slice12Unpack11 n) k = ((slice12SpanNat n k : ℕ) : ZMod 3) := by
  unfold slice12Span
  rw [sum_fin11_unroll]
  fin_cases k <;>
    simp [slice12Stab, slice12Unpack11, slice12SpanNat, tritAt] <;>
    ring

private theorem slice12XL_eq_nat (k : Fin 24) : slice12XL k = ((slice12XLNat k : ℕ) : ZMod 3) := by
  fin_cases k <;> decide

private theorem slice12ZL_eq_nat (k : Fin 24) : slice12ZL k = ((slice12ZLNat k : ℕ) : ZMod 3) := by
  fin_cases k <;> decide

private theorem zmod3_add_nat_eq_zero (a b : ℕ) (h : (a + b) % 3 = 0) :
    (a : ZMod 3) + (b : ZMod 3) = 0 := by
  rw [← Nat.cast_add, ZMod.natCast_eq_zero_iff]
  exact Nat.dvd_of_mod_eq_zero h

private def slice12CleanQFast (cx cz : ℕ) (q : Fin 12) : Bool :=
  let kx : Fin 24 := ⟨q.val, by omega⟩
  let kz : Fin 24 := ⟨q.val + 12, by omega⟩
  ((slice12XLNat kx + slice12SpanNat cx kx) % 3 == 0) &&
  ((slice12XLNat kz + slice12SpanNat cx kz) % 3 == 0) &&
  ((slice12ZLNat kx + slice12SpanNat cz kx) % 3 == 0) &&
  ((slice12ZLNat kz + slice12SpanNat cz kz) % 3 == 0)

private theorem slice12CleanQFast_sound (cx cz : ℕ) (q : Fin 12)
    (h : slice12CleanQFast cx cz q = true) :
    slice12XL ⟨q.val, by omega⟩ + slice12Span (slice12Unpack11 cx) ⟨q.val, by omega⟩ = 0 ∧
    slice12XL ⟨q.val + 12, by omega⟩ + slice12Span (slice12Unpack11 cx) ⟨q.val + 12, by omega⟩ = 0 ∧
    slice12ZL ⟨q.val, by omega⟩ + slice12Span (slice12Unpack11 cz) ⟨q.val, by omega⟩ = 0 ∧
    slice12ZL ⟨q.val + 12, by omega⟩ + slice12Span (slice12Unpack11 cz) ⟨q.val + 12, by omega⟩ = 0 := by
  simp only [slice12CleanQFast, Bool.and_eq_true, beq_iff_eq] at h
  rcases h with ⟨⟨⟨h1, h2⟩, h3⟩, h4⟩
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [slice12XL_eq_nat, slice12Span_unpack_eq]; exact zmod3_add_nat_eq_zero _ _ h1
  · rw [slice12XL_eq_nat, slice12Span_unpack_eq]; exact zmod3_add_nat_eq_zero _ _ h2
  · rw [slice12ZL_eq_nat, slice12Span_unpack_eq]; exact zmod3_add_nat_eq_zero _ _ h3
  · rw [slice12ZL_eq_nat, slice12Span_unpack_eq]; exact zmod3_add_nat_eq_zero _ _ h4

private theorem exists_triple_superset (S : Finset (Fin 12)) (hS : S.card ≤ 3) :
    ∃ a b c : Fin 12, a < b ∧ b < c ∧ ∀ q ∈ S, q = a ∨ q = b ∨ q = c := by
  have hStep : ∀ T : Finset (Fin 12), T.card < 3 → ∃ x : Fin 12, x ∉ T := by
    intro T hT
    by_contra hAll
    push Not at hAll
    have hUniv : T = Finset.univ := Finset.eq_univ_iff_forall.mpr hAll
    rw [hUniv, Finset.card_univ, Fintype.card_fin] at hT
    omega
  have hPad : ∃ T : Finset (Fin 12), S ⊆ T ∧ T.card = 3 := by
    have hcases : S.card = 3 ∨ S.card = 2 ∨ S.card = 1 ∨ S.card = 0 := by omega
    rcases hcases with h3 | h2 | h1 | h0
    · exact ⟨S, Finset.Subset.refl _, h3⟩
    · obtain ⟨x, hx⟩ := hStep S (by omega)
      exact ⟨insert x S, Finset.subset_insert _ _, by rw [Finset.card_insert_of_notMem hx, h2]⟩
    · obtain ⟨x, hx⟩ := hStep S (by omega)
      have hC1 : (insert x S).card = 2 := by rw [Finset.card_insert_of_notMem hx, h1]
      obtain ⟨y, hy⟩ := hStep (insert x S) (by omega)
      refine ⟨insert y (insert x S),
        Finset.Subset.trans (Finset.subset_insert _ _) (Finset.subset_insert _ _), ?_⟩
      rw [Finset.card_insert_of_notMem hy, hC1]
    · obtain ⟨x, hx⟩ := hStep S (by omega)
      have hC1 : (insert x S).card = 1 := by rw [Finset.card_insert_of_notMem hx, h0]
      obtain ⟨y, hy⟩ := hStep (insert x S) (by omega)
      have hC2 : (insert y (insert x S)).card = 2 := by rw [Finset.card_insert_of_notMem hy, hC1]
      obtain ⟨z, hz⟩ := hStep (insert y (insert x S)) (by omega)
      refine ⟨insert z (insert y (insert x S)),
        Finset.Subset.trans (Finset.subset_insert _ _)
          (Finset.Subset.trans (Finset.subset_insert _ _) (Finset.subset_insert _ _)), ?_⟩
      rw [Finset.card_insert_of_notMem hz, hC2]
  obtain ⟨T, hST, hT3⟩ := hPad
  obtain ⟨x, y, z, hxy, hxz, hyz, hTeq⟩ := Finset.card_eq_three.mp hT3
  have hSort : ∀ u v w : Fin 12, u ≠ v → u ≠ w → v ≠ w →
      ∃ a b c : Fin 12, a < b ∧ b < c ∧ ({u, v, w} : Finset (Fin 12)) = {a, b, c} := by
    intro u v w huv huw hvw
    rcases lt_or_gt_of_ne huv with h1 | h1 <;>
    rcases lt_or_gt_of_ne huw with h2 | h2 <;>
    rcases lt_or_gt_of_ne hvw with h3 | h3
    · exact ⟨u, v, w, h1, h3, rfl⟩
    · exact ⟨u, w, v, h2, h3, by ext t; simp [or_comm]⟩
    · exfalso; exact lt_asymm (lt_trans h1 h3) h2
    · exact ⟨w, u, v, h2, h1, by ext t; simp [or_comm, or_left_comm]⟩
    · exact ⟨v, u, w, h1, h2, by ext t; simp [or_left_comm]⟩
    · exfalso; exact lt_asymm (lt_trans h1 h2) h3
    · exact ⟨v, w, u, h3, h2, by ext t; simp [or_comm, or_left_comm]⟩
    · exact ⟨w, v, u, h3, h1, by ext t; simp [or_comm, or_left_comm]⟩
  obtain ⟨a, b, c, hab, hbc, hSet⟩ := hSort x y z hxy hxz hyz
  refine ⟨a, b, c, hab, hbc, ?_⟩
  intro q hq
  have hqT : q ∈ ({a, b, c} : Finset (Fin 12)) := by
    rw [← hSet, ← hTeq]
    exact hST hq
  simpa using hqT

/-- Headline 3 (Exact `[[12, 1, 4]]_3` Distance `d = 4` & All-`220 / 220` 3-Qutrit Erasure Recovery):
    1. Exact count `|slice12Triples| = 220 = C(12, 3)` and verified cleaning witnesses for ALL
       `220` 3-qutrit erasure subsets `{a, b, c}`, recovering BOTH logicals `X_L, Z_L` strictly
       outside `{a, b, c}` modulo `slice12Stab`;
    2. Unconditional distance lower bound: EVERY centralizer element `v ∈ S^⊥` with `pauliWeight12 v ≤ 3`
       lies in `span(slice12Stab)` (equivalently, EVERY nontrivial logical `v ∈ S^⊥ \ span(S)` has
       `pauliWeight12 v ≥ 4`);
    3. Sharp distance attainment: `slice12Wt4Log ∈ S^⊥ \ span(S)` has exact `pauliWeight12 = 4`
       (supported on `{0, 1, 2, 3}`), certifying exact quantum distance `d = 4` and quantum
       Singleton bound `1 ≤ 12 - 2 * (4 - 1)`. -/
theorem thm_hc_slice12_exact_distance_4_and_erasure :
    (slice12Triples.length = 220 ∧
      ∀ a b c : Fin 12, a < b → b < c →
        ∃ (cx cz : Fin 11 → ZMod 3),
          ∀ q ∈ ({a, b, c} : Finset (Fin 12)),
            slice12XL ⟨q.val, by omega⟩ + slice12Span cx ⟨q.val, by omega⟩ = 0 ∧
            slice12XL ⟨q.val + 12, by omega⟩ + slice12Span cx ⟨q.val + 12, by omega⟩ = 0 ∧
            slice12ZL ⟨q.val, by omega⟩ + slice12Span cz ⟨q.val, by omega⟩ = 0 ∧
            slice12ZL ⟨q.val + 12, by omega⟩ + slice12Span cz ⟨q.val + 12, by omega⟩ = 0) ∧
    (∀ v : Fin 24 → ZMod 3,
      (∀ i : Fin 11, sympDot12 v (slice12Stab i) = 0) →
      (∀ c : Fin 11 → ZMod 3, slice12Span c ≠ v) →
      pauliWeight12 v ≥ 4) ∧
    ((∀ i : Fin 11, sympDot12 slice12Wt4Log (slice12Stab i) = 0) ∧
      (∀ c : Fin 11 → ZMod 3, slice12Span c ≠ slice12Wt4Log) ∧
      pauliWeight12 slice12Wt4Log = 4 ∧
      1 ≤ 12 - 2 * (4 - 1)) := by
  have hLenTri : slice12Triples.length = 220 := by
    simp only [slice12Triples, List.length_flatMap, List.length_map]
    decide
  have hFastAll : ∀ a b c : Fin 12, a < b → b < c →
      let w := slice12CleanWitness a b c
      slice12CleanQFast w.1 w.2 a = true ∧
      slice12CleanQFast w.1 w.2 b = true ∧
      slice12CleanQFast w.1 w.2 c = true := by
    intro a
    fin_cases a <;> decide
  have hCleanAll : ∀ a b c : Fin 12, a < b → b < c →
      ∃ (cx cz : Fin 11 → ZMod 3),
        ∀ q ∈ ({a, b, c} : Finset (Fin 12)),
          slice12XL ⟨q.val, by omega⟩ + slice12Span cx ⟨q.val, by omega⟩ = 0 ∧
          slice12XL ⟨q.val + 12, by omega⟩ + slice12Span cx ⟨q.val + 12, by omega⟩ = 0 ∧
          slice12ZL ⟨q.val, by omega⟩ + slice12Span cz ⟨q.val, by omega⟩ = 0 ∧
          slice12ZL ⟨q.val + 12, by omega⟩ + slice12Span cz ⟨q.val + 12, by omega⟩ = 0 := by
    intro a b c hab hbc
    rcases hFastAll a b c hab hbc with ⟨ha, hb, hc⟩
    refine ⟨slice12Unpack11 (slice12CleanWitness a b c).1,
            slice12Unpack11 (slice12CleanWitness a b c).2, ?_⟩
    intro q hq
    simp only [Finset.mem_insert, Finset.mem_singleton] at hq
    rcases hq with rfl | rfl | rfl
    · exact slice12CleanQFast_sound _ _ _ ha
    · exact slice12CleanQFast_sound _ _ _ hb
    · exact slice12CleanQFast_sound _ _ _ hc
  have hDist4 : ∀ v : Fin 24 → ZMod 3,
      (∀ i : Fin 11, sympDot12 v (slice12Stab i) = 0) →
      (∀ c : Fin 11 → ZMod 3, slice12Span c ≠ v) →
      pauliWeight12 v ≥ 4 := by
    intro v hv hNotSpan
    by_contra hLt
    have hLe3 : pauliWeight12 v ≤ 3 := by omega
    let suppV : Finset (Fin 12) := Finset.univ.filter fun q : Fin 12 =>
      v ⟨q.val, by omega⟩ ≠ 0 ∨ v ⟨q.val + 12, by omega⟩ ≠ 0
    obtain ⟨a, b, c, hab, hbc, hSub⟩ := exists_triple_superset suppV hLe3
    obtain ⟨cx, cz, hClean⟩ := hCleanAll a b c hab hbc
    have hSympZero : ∀ (w : Fin 24 → ZMod 3),
        (∀ q ∈ ({a, b, c} : Finset (Fin 12)),
          w ⟨q.val, by omega⟩ = 0 ∧ w ⟨q.val + 12, by omega⟩ = 0) →
        sympDot12 v w = 0 := by
      intro w hw
      unfold sympDot12
      apply Finset.sum_eq_zero
      intro q _
      by_cases hq : q ∈ suppV
      · have hq3 : q ∈ ({a, b, c} : Finset (Fin 12)) := by
          simp only [Finset.mem_insert, Finset.mem_singleton]
          exact hSub q hq
        rw [(hw q hq3).1, (hw q hq3).2]
        ring
      · simp only [suppV, Finset.mem_filter, Finset.mem_univ, true_and, not_or, not_not] at hq
        rw [hq.1, hq.2]
        ring
    have hDotSpan : ∀ u : Fin 11 → ZMod 3, sympDot12 v (slice12Span u) = 0 := by
      intro u
      unfold slice12Span
      rw [sympDot12_sum_right]
      simp [sympDot12_smul_right, hv]
    have hDotX : sympDot12 v slice12XL = 0 := by
      have h0 := hSympZero (fun k => slice12XL k + slice12Span cx k) (fun q hq =>
        ⟨(hClean q hq).1, (hClean q hq).2.1⟩)
      rw [sympDot12_add_right, hDotSpan cx, add_zero] at h0
      exact h0
    have hDotZ : sympDot12 v slice12ZL = 0 := by
      have h0 := hSympZero (fun k => slice12ZL k + slice12Span cz k) (fun q hq =>
        ⟨(hClean q hq).2.2.1, (hClean q hq).2.2.2⟩)
      rw [sympDot12_add_right, hDotSpan cz, add_zero] at h0
      exact h0
    apply hNotSpan (fun i => sympDot12 v (slice12Destab i))
    conv_rhs => rw [← darbouxRecon12_eq_self v]
    funext k
    simp only [darbouxRecon12, slice12Span, hv, hDotX, hDotZ, zero_mul, Finset.sum_const_zero,
      sub_zero, add_zero]
  have hWt4Comm : ∀ i : Fin 11, sympDot12 slice12Wt4Log (slice12Stab i) = 0 := by decide
  have hWt4XComm : sympDot12 slice12XL slice12Wt4Log = 1 := by decide
  have hWt4NotSpan : ∀ c : Fin 11 → ZMod 3, slice12Span c ≠ slice12Wt4Log := by
    intro c hc
    have hComm : sympDot12 slice12XL (slice12Span c) = 0 := by
      unfold slice12Span
      rw [sympDot12_sum_right]
      have hX : ∀ i : Fin 11, sympDot12 slice12XL (slice12Stab i) = 0 := by decide
      simp [sympDot12_smul_right, hX]
    rw [hc, hWt4XComm] at hComm
    exact absurd hComm (by decide)
  have hWt4Val : pauliWeight12 slice12Wt4Log = 4 := by decide
  exact ⟨⟨hLenTri, hCleanAll⟩, hDist4, ⟨hWt4Comm, hWt4NotSpan, hWt4Val, by decide⟩⟩


/-! ## Section 3: Microscopic Tier-A Binary-Qutrit Bare Leakage Rates (`4/15` & `44/135`) -/

/-- Valid binary 2-qubit basis states encoding a qutrit: `0 ↦ (0,0)`, `1 ↦ (0,1)`, `2 ↦ (1,0)`
    (with `(1,1)` the leakage state, matching `BINARY_QUTRIT_MAP` in `qutrit-slice-12-1-4.ts`). -/
def qutritValidBits (t : Fin 3) : Bool × Bool :=
  match t.val with
  | 0 => (false, false)
  | 1 => (false, true)
  | _ => (true, false)

/-- Bit-flip predicate of a single-qubit Pauli `p ∈ {0=I, 1=X, 2=Y, 3=Z}`: true iff `X` or `Y`. -/
def pauliFlipsBit (p : Fin 4) : Bool :=
  p.val == 1 || p.val == 2

/-- Leakage indicator on a 2-qubit state `(b0, b1)`: true iff `(b0, b1) = (1, 1)`. -/
def isLeakage2Q (s : Bool × Bool) : Bool :=
  s.1 && s.2

/-- Apply a 2-qubit Pauli `(p0, p1)` to the 2 qubits of ONE qutrit and test for leakage into `|11⟩`. -/
def intraQutritLeaks (p0 p1 : Fin 4) (t : Fin 3) : Bool :=
  let (b0, b1) := qutritValidBits t
  isLeakage2Q (xor b0 (pauliFlipsBit p0), xor b1 (pauliFlipsBit p1))

/-- Apply a single-qubit bit-flip mask `flip` to qubit `bit ∈ {0, 1}` of qutrit state `t`. -/
def flipOneQutritBit (bit : Fin 2) (flip : Bool) (t : Fin 3) : Bool × Bool :=
  let (b0, b1) := qutritValidBits t
  if bit.val = 0 then (xor b0 flip, b1) else (b0, xor b1 flip)

/-- Apply a 2-qubit Pauli `(pA, pB)` across qubit `bitA` of qutrit A and qubit `bitB` of qutrit B,
    returning true iff AT LEAST ONE of the two qutrits leaks into `|11⟩`. -/
def interQutritLeaks (bitA bitB : Fin 2) (pA pB : Fin 4) (tA tB : Fin 3) : Bool :=
  isLeakage2Q (flipOneQutritBit bitA (pauliFlipsBit pA) tA) ||
  isLeakage2Q (flipOneQutritBit bitB (pauliFlipsBit pB) tB)

/-- The `15` non-identity 2-qubit Pauli errors `(p0, p1) ∈ Fin 4 × Fin 4 \ {(0, 0)}`. -/
def nonIdPaulis2Q : Finset (Fin 4 × Fin 4) :=
  Finset.univ.filter fun p => p ≠ (0, 0)

/-- Exact rational intra-qutrit 2-qubit depolarizing leakage probability averaged over all `15`
    non-identity 2-qubit Paulis and all `3` valid qutrit computational states. -/
def intraQutritLeakageRate : ℚ :=
  ((∑ p ∈ nonIdPaulis2Q, ∑ t : Fin 3, if intraQutritLeaks p.1 p.2 t then (1 : ℕ) else 0 : ℕ) : ℚ) /
    ((nonIdPaulis2Q.card * 3 : ℕ) : ℚ)

/-- Exact rational inter-qutrit 2-qubit depolarizing leakage probability averaged over all `15`
    non-identity 2-qubit Paulis and all `9` valid 2-qutrit computational states, for target
    qubits `(bitA, bitB) : Fin 2 × Fin 2`. -/
def interQutritLeakageRate (bitA bitB : Fin 2) : ℚ :=
  ((∑ p ∈ nonIdPaulis2Q, ∑ tA : Fin 3, ∑ tB : Fin 3,
      if interQutritLeaks bitA bitB p.1 p.2 tA tB then (1 : ℕ) else 0 : ℕ) : ℚ) /
    ((nonIdPaulis2Q.card * 9 : ℕ) : ℚ)

/-- Headline 4 (Microscopic First-Principles Tier-A Bare Leakage Rates `4/15` & `44/135`):
    Directly from the `15` non-identity 2-qubit Paulis acting on valid binary-encoded qutrit
    states `{|00⟩, |01⟩, |10⟩}`:
    1. `|nonIdPaulis2Q| = 15`;
    2. Exact intra-qutrit leakage count = `12 / 45` → `intraQutritLeakageRate = 4 / 15`;
    3. For ALL `4` qubit-pair selections `(bitA, bitB) : Fin 2 × Fin 2`, exact inter-qutrit
       leakage count = `44 / 135` → `interQutritLeakageRate bitA bitB = 44 / 135`;
    4. Exact algebraic equivalence with the `qutrit-slice-12-1-4.ts` channel decomposition
       `(3 * (2/9) + 3 * (2/9) + 9 * (32/81)) / 15 = 44 / 135`. -/
theorem thm_hc_slice12_bare_leakage_rates :
    nonIdPaulis2Q.card = 15 ∧
    intraQutritLeakageRate = 4 / 15 ∧
    (∀ bitA bitB : Fin 2, interQutritLeakageRate bitA bitB = 44 / 135) ∧
    ((3 * (2 / 9 : ℚ) + 3 * (2 / 9 : ℚ) + 9 * (32 / 81 : ℚ)) / 15 = 44 / 135) := by
  have hCard15 : nonIdPaulis2Q.card = 15 := by decide
  have hIntraCount :
      (∑ p ∈ nonIdPaulis2Q, ∑ t : Fin 3, if intraQutritLeaks p.1 p.2 t then (1 : ℕ) else 0) = 12 := by
    decide
  have hInterCount : ∀ bitA bitB : Fin 2,
      (∑ p ∈ nonIdPaulis2Q, ∑ tA : Fin 3, ∑ tB : Fin 3,
        if interQutritLeaks bitA bitB p.1 p.2 tA tB then (1 : ℕ) else 0) = 44 := by
    decide
  refine ⟨hCard15, ?_, ?_, by norm_num⟩
  · simp only [intraQutritLeakageRate, hIntraCount, hCard15]
    norm_num
  · intro bitA bitB
    simp only [interQutritLeakageRate, hInterCount bitA bitB, hCard15]
    norm_num

end Vibe

end
