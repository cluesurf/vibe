import Mathlib.Analysis.InnerProductSpace.Basic
import Mathlib.Analysis.InnerProductSpace.Orthonormal
import Mathlib.Basic.Complex.Basic
import Mathlib.LinearAlgebra.Dimension.Finrank
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
import Mathlib.LinearAlgebra.Matrix.ToLin
import Mathlib.Tactic.IntervalCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Self-Contained Machine-Checked Proof of Hurwitz's Composition Algebra Theorem (`dim ∈ {1, 2, 4, 8}`)

Purely linear-algebraic proof over arbitrary finite-dimensional real inner product spaces
(zero Clifford algebra classification tables, zero Frobenius-Schur indicators, zero finite-group
representation theory, zero `sorry`, zero `axiom`, zero `native_decide`):

1. **`thm_hca_clifford_dim_dvd` (Inductive Complex Clifford Divisibility Lemma):**
   Any finite-dimensional `ℂ`-vector space `V` carrying `2m` linear endomorphisms `A_0, ..., A_{2m-1}`
   with `A_r² = -I` and `A_r A_s = -A_s A_r` (`r ≠ s`) satisfies `2^m ∣ finrank ℂ V`.
   Proof by induction on `m` via the involution `B = i (A_{2m} ∘ A_{2m+1})`: `V = V_+ ⊕ V_-`,
   `A_{2m} : V_+ ≃ₗ[ℂ] V_-`, and `A_0, ..., A_{2m-1}` commute with `B` and restrict to `V_+`.
2. **`thm_hca_real_clifford_dim_pinch` (Real Clifford Dimension Pinch):**
   Any real `n × n` matrix family `M_0, ..., M_{n-2}` (`n ≥ 1`) with `M_r² = -I_n` and
   `M_r M_s = -M_s M_r` (`r ≠ s`) forces `n ∈ {1, 2, 4, 8}`:
   - Odd `n ≥ 3`: `det(M_0)² = det(-I_n) = (-1)^n = -1`, impossible in `ℝ`.
   - Even `n = 2k`: complexifying `M_0, ..., M_{2k-3}` gives `2^{k-1} ∣ 2k`, forcing `k ∈ {1, 2, 4}`.
3. **`thm_hca_hurwitz_composition_algebra_dim` (Full Hurwitz Composition Algebra Theorem):**
   For ANY finite-dimensional real inner product space `E` with `1 ≤ finrank ℝ E` and ANY bilinear
   norm-multiplicative product `mul : E →ₗ[ℝ] E →ₗ[ℝ] E` (`‖mul x y‖² = ‖x‖² ‖y‖²`),
   `finrank ℝ E ∈ {1, 2, 4, 8}` (unital reduction via `R_{e₀}⁻¹, L_{e₀}⁻¹`, double polarization,
   and an inductive orthonormal frame on `ker(⟪e, ·⟫)`).
4. **`thm_hca_hurwitz_witnesses_1_2_4_8` (Constructive Existence Witnesses `ℝ, ℂ, ℍ, 𝕆`):**
   Explicit norm-multiplicative bilinear products on `ℝ^1`, `ℝ^2`, `ℝ^4`, and `ℝ^8` (Cayley-Dickson
   octonions), certifying exact norm multiplicativity `euclidNormSq (mul x y) = euclidNormSq x * euclidNormSq y`.
-/

set_option autoImplicit false

namespace Vibe

open scoped RealInnerProductSpace

/-! ## Step 1: Inductive Clifford Divisibility Lemma over `ℂ` -/

/-- **Headline Theorem 1 (Inductive Complex Clifford Divisibility):**
    Every finite-dimensional `ℂ`-vector space carrying `2m` anticommuting complex-structure
    endomorphisms `A_r² = -I` has complex dimension divisible by `2^m`. -/
theorem thm_hca_clifford_dim_dvd :
    ∀ (m : ℕ) (V : Type*) [AddCommGroup V] [Module ℂ V] [FiniteDimensional ℂ V]
      (A : Fin (2 * m) → (V →ₗ[ℂ] V)),
      (∀ r, A r ∘ₗ A r = -LinearMap.id) →
      (∀ r s, r ≠ s → A r ∘ₗ A s = -(A s ∘ₗ A r)) →
      2 ^ m ∣ Module.finrank ℂ V
  | 0, V, _, _, _, _, _, _ => by simp
  | m + 1, V, _, _, _, A, hSq, hAnti => by
    let p : Fin (2 * (m + 1)) := ⟨2 * m, by omega⟩
    let q : Fin (2 * (m + 1)) := ⟨2 * m + 1, by omega⟩
    have hpq : p ≠ q := by intro h; have := congrArg Fin.val h; dsimp [p, q] at this; omega
    let Ap := A p
    let Aq := A q
    have hApSq : ∀ v : V, Ap (Ap v) = -v := fun v => by
      have h := LinearMap.congr_fun (hSq p) v; simpa using h
    have hAqSq : ∀ v : V, Aq (Aq v) = -v := fun v => by
      have h := LinearMap.congr_fun (hSq q) v; simpa using h
    have hAqAp : ∀ v : V, Aq (Ap v) = -Ap (Aq v) := fun v => by
      have h := LinearMap.congr_fun (hAnti q p hpq.symm) v; simpa using h
    let B : V →ₗ[ℂ] V := Complex.I • (Ap ∘ₗ Aq)
    have hBApply : ∀ v : V, B v = Complex.I • Ap (Aq v) := fun _ => rfl
    have hBSq : ∀ v : V, B (B v) = v := fun v => by
      simp only [hBApply, map_smul, smul_smul, Complex.I_mul_I, hAqAp, map_neg, hApSq, hAqSq,
        neg_neg, neg_smul, one_smul]
    have hBAp : ∀ v : V, B (Ap v) = -Ap (B v) := fun v => by
      simp only [hBApply, map_smul, hAqAp, map_neg, hApSq, neg_neg, smul_neg]
    let Vp : Submodule ℂ V := LinearMap.ker (B - LinearMap.id)
    let Vm : Submodule ℂ V := LinearMap.ker (B + LinearMap.id)
    have hMemVp : ∀ v : V, v ∈ Vp ↔ B v = v := fun v => by
      simp [Vp, LinearMap.mem_ker, sub_eq_zero]
    have hMemVm : ∀ v : V, v ∈ Vm ↔ B v = -v := fun v => by
      simp [Vm, LinearMap.mem_ker, add_eq_zero_iff_eq_neg]
    have hCompl : IsCompl Vp Vm := by
      rw [isCompl_iff]
      constructor
      · rw [disjoint_iff, Submodule.eq_bot_iff]
        intro v hv
        have h1 : B v = v := (hMemVp v).mp hv.1
        have h2 : B v = -v := (hMemVm v).mp hv.2
        have h2v : (2 : ℂ) • v = 0 := by
          rw [two_smul]
          calc v + v = B v + v := by rw [h1]
            _ = -v + v := by rw [h2]
            _ = 0 := neg_add_cancel v
        exact (smul_eq_zero.mp h2v).resolve_left (by norm_num)
      · rw [codisjoint_iff, Submodule.eq_top_iff']
        intro v
        let vp : V := ((2 : ℂ)⁻¹) • (v + B v)
        let vm : V := ((2 : ℂ)⁻¹) • (v - B v)
        have hvp : vp ∈ Vp := by
          rw [hMemVp]; simp only [vp, map_smul, map_add, hBSq, add_comm]
        have hvm : vm ∈ Vm := by
          rw [hMemVm]; simp only [vm, map_smul, map_sub, hBSq, ← smul_neg, neg_sub]
        have hsum : vp + vm = v := by
          simp only [vp, vm, ← smul_add]
          rw [show (v + B v) + (v - B v) = (2 : ℂ) • v by rw [two_smul]; abel,
            smul_smul, inv_mul_cancel₀ (by norm_num : (2 : ℂ) ≠ 0), one_smul]
        rw [← hsum]
        exact Submodule.add_mem_sup hvp hvm
    have hFinAdd : Module.finrank ℂ Vp + Module.finrank ℂ Vm = Module.finrank ℂ V :=
      Submodule.finrank_add_eq_of_isCompl hCompl
    have hApMapP : ∀ v ∈ Vp, Ap v ∈ Vm := fun v hv => by
      rw [hMemVm, hBAp, (hMemVp v).mp hv]
    have hApMapM : ∀ v ∈ Vm, (-Ap v) ∈ Vp := fun v hv => by
      rw [hMemVp, map_neg, hBAp, (hMemVm v).mp hv, map_neg, neg_neg]
    let ePM : Vp ≃ₗ[ℂ] Vm :=
      { toFun := fun x => ⟨Ap x.1, hApMapP x.1 x.2⟩
        map_add' := fun x y => by ext; simp
        map_smul' := fun c x => by ext; simp
        invFun := fun y => ⟨-Ap y.1, hApMapM y.1 y.2⟩
        left_inv := fun x => by ext; simp [hApSq]
        right_inv := fun y => by ext; simp [hApSq] }
    have hEqDim : Module.finrank ℂ Vp = Module.finrank ℂ Vm := ePM.finrank_eq
    have hDouble : Module.finrank ℂ V = 2 * Module.finrank ℂ Vp := by omega
    let emb : Fin (2 * m) → Fin (2 * (m + 1)) := fun r => ⟨r.val, by omega⟩
    have hEmbNeP : ∀ r : Fin (2 * m), emb r ≠ p := fun r h => by
      have := congrArg Fin.val h; dsimp [emb, p] at this; omega
    have hEmbNeQ : ∀ r : Fin (2 * m), emb r ≠ q := fun r h => by
      have := congrArg Fin.val h; dsimp [emb, q] at this; omega
    have hCommB : ∀ (r : Fin (2 * m)) (v : V), B (A (emb r) v) = A (emb r) (B v) := fun r v => by
      have hrp : ∀ w : V, Ap (A (emb r) w) = -A (emb r) (Ap w) := fun w => by
        have h := LinearMap.congr_fun (hAnti p (emb r) (hEmbNeP r).symm) w; simpa using h
      have hrq : ∀ w : V, Aq (A (emb r) w) = -A (emb r) (Aq w) := fun w => by
        have h := LinearMap.congr_fun (hAnti q (emb r) (hEmbNeQ r).symm) w; simpa using h
      simp only [hBApply, map_smul, hrq, map_neg, hrp, neg_neg]
    let A' : Fin (2 * m) → (Vp →ₗ[ℂ] Vp) := fun r =>
      { toFun := fun x => ⟨A (emb r) x.1, by rw [hMemVp, hCommB, (hMemVp x.1).mp x.2]⟩
        map_add' := fun x y => by ext; simp
        map_smul' := fun c x => by ext; simp }
    have hSq' : ∀ r, A' r ∘ₗ A' r = -LinearMap.id := fun r => by
      ext x; exact congrArg (fun f => f x.1) (hSq (emb r))
    have hAnti' : ∀ r s, r ≠ s → A' r ∘ₗ A' s = -(A' s ∘ₗ A' r) := fun r s hrs => by
      have hne : emb r ≠ emb s := fun h => by
        apply hrs; exact Fin.ext (by simpa [emb] using congrArg Fin.val h)
      ext x; exact congrArg (fun f => f x.1) (hAnti (emb r) (emb s) hne)
    have hIH : 2 ^ m ∣ Module.finrank ℂ Vp := thm_hca_clifford_dim_dvd m Vp A' hSq' hAnti'
    rw [hDouble, pow_succ']
    exact mul_dvd_mul_left 2 hIH

/-! ## Step 2: Arithmetic Pinch (`2^{k-1} ∣ 2k → k ∈ {1, 2, 4}`) -/

private theorem hca_two_pow_gt_double (k : ℕ) (hk : 5 ≤ k) : 2 * k < 2 ^ (k - 1) := by
  induction k with
  | zero => omega
  | succ j ih =>
    by_cases h5 : j < 5
    · have : j = 4 := by omega
      subst this; norm_num
    · have hih := ih (by omega)
      have hsub : j + 1 - 1 = (j - 1) + 1 := by omega
      rw [hsub, pow_succ]
      omega

private theorem hca_even_hurwitz_pinch (k : ℕ) (hk : 1 ≤ k) (hdvd : 2 ^ (k - 1) ∣ 2 * k) :
    k = 1 ∨ k = 2 ∨ k = 4 := by
  have hle : 2 ^ (k - 1) ≤ 2 * k := Nat.le_of_dvd (by omega) hdvd
  have hk4 : k ≤ 4 := by
    by_contra h
    have := hca_two_pow_gt_double k (by omega)
    omega
  interval_cases k
  · exact Or.inl rfl
  · exact Or.inr (Or.inl rfl)
  · exfalso; norm_num at hdvd
  · exact Or.inr (Or.inr rfl)

/-! ## Step 3: Real Clifford Matrix Family → `n ∈ {1, 2, 4, 8}` -/

/-- Complexification of an `n × n` real matrix as a `ℂ`-linear endomorphism of `Fin n → ℂ`. -/
noncomputable def hcaComplexifyMap {n : ℕ} (M : Matrix (Fin n) (Fin n) ℝ) :
    (Fin n → ℂ) →ₗ[ℂ] (Fin n → ℂ) :=
  Matrix.toLin' (M.map (algebraMap ℝ ℂ))

/-- **Headline Theorem 2 (Real Clifford Dimension Pinch):**
    If `ℝ^n` (`n ≥ 1`) admits `n - 1` real matrices squaring to `-I_n` and pairwise anticommuting,
    then `n ∈ {1, 2, 4, 8}`. -/
theorem thm_hca_real_clifford_dim_pinch {n : ℕ} (hn : 1 ≤ n)
    (M : Fin (n - 1) → Matrix (Fin n) (Fin n) ℝ)
    (hSq : ∀ r, M r * M r = -(1 : Matrix (Fin n) (Fin n) ℝ))
    (hAnti : ∀ r s, r ≠ s → M r * M s = -(M s * M r)) :
    n = 1 ∨ n = 2 ∨ n = 4 ∨ n = 8 := by
  by_cases hEven : Even n
  · obtain ⟨k, rfl⟩ := hEven
    have hk : 1 ≤ k := by omega
    let m := k - 1
    let A : Fin (2 * m) → ((Fin (k + k) → ℂ) →ₗ[ℂ] (Fin (k + k) → ℂ)) :=
      fun r => hcaComplexifyMap (M ⟨r.val, by omega⟩)
    have hMapMul : ∀ (X Y : Matrix (Fin (k + k)) (Fin (k + k)) ℝ),
        hcaComplexifyMap X ∘ₗ hcaComplexifyMap Y = hcaComplexifyMap (X * Y) := fun X Y => by
      unfold hcaComplexifyMap
      rw [← Matrix.toLin'_mul]
      congr 1
      exact (RingHom.mapMatrix (algebraMap ℝ ℂ) |>.map_mul X Y).symm
    have hMapNeg : ∀ (X : Matrix (Fin (k + k)) (Fin (k + k)) ℝ),
        hcaComplexifyMap (-X) = -hcaComplexifyMap X := fun X => by
      unfold hcaComplexifyMap
      rw [← map_neg]
      congr 1
      exact RingHom.mapMatrix (algebraMap ℝ ℂ) |>.map_neg X
    have hMapOne : hcaComplexifyMap (1 : Matrix (Fin (k + k)) (Fin (k + k)) ℝ) = LinearMap.id := by
      unfold hcaComplexifyMap
      rw [← Matrix.toLin'_one]
      congr 1
      exact RingHom.mapMatrix (algebraMap ℝ ℂ) |>.map_one
    have hSqC : ∀ r, A r ∘ₗ A r = -LinearMap.id := fun r => by
      dsimp only [A]
      rw [hMapMul, hSq ⟨r.val, by omega⟩, hMapNeg, hMapOne]
    have hAntiC : ∀ r s, r ≠ s → A r ∘ₗ A s = -(A s ∘ₗ A r) := fun r s hrs => by
      dsimp only [A]
      have hne : (⟨r.val, by omega⟩ : Fin ((k + k) - 1)) ≠ ⟨s.val, by omega⟩ := fun h => by
        apply hrs; exact Fin.ext (by simpa using congrArg Fin.val h)
      rw [hMapMul, hMapMul, hAnti _ _ hne, hMapNeg]
    have hdvd : 2 ^ m ∣ Module.finrank ℂ (Fin (k + k) → ℂ) :=
      thm_hca_clifford_dim_dvd m (Fin (k + k) → ℂ) A hSqC hAntiC
    simp at hdvd
    have h2k : k + k = 2 * k := by omega
    rw [h2k] at hdvd ⊢
    rcases hca_even_hurwitz_pinch k hk hdvd with rfl | rfl | rfl
    · exact Or.inr (Or.inl rfl)
    · exact Or.inr (Or.inr (Or.inl rfl))
    · exact Or.inr (Or.inr (Or.inr rfl))
  · by_cases h1 : n = 1
    · exact Or.inl h1
    · exfalso
      have hge3 : 3 ≤ n := by
        rcases Nat.not_even_iff_odd.mp hEven with ⟨k, rfl⟩
        omega
      let M0 := M ⟨0, by omega⟩
      have hDetSq : (M0.det) ^ 2 = (-1 : ℝ) ^ n := by
        rw [sq, ← Matrix.det_mul, hSq ⟨0, by omega⟩, Matrix.det_neg, Matrix.det_one,
          Fintype.card_fin, mul_one]
      have hOddPow : (-1 : ℝ) ^ n = -1 := Odd.neg_one_pow (Nat.not_even_iff_odd.mp hEven)
      rw [hOddPow] at hDetSq
      have hNonneg : (0 : ℝ) ≤ M0.det ^ 2 := sq_nonneg M0.det
      linarith

/-! ## Step 4: Self-Contained Inductive Orthonormal Frame on Any Submodule -/

/-- Any `k`-dimensional submodule `S` of a real inner product space `E` admits an orthonormal `k`-frame. -/
private theorem hca_exists_orthonormal_frame
    {E : Type*} [NormedAddCommGroup E] [InnerProductSpace ℝ E] [FiniteDimensional ℝ E] :
    ∀ (k : ℕ) (S : Submodule ℝ E), Module.finrank ℝ S = k →
      ∃ b : Fin k → E, (∀ r, b r ∈ S) ∧ (∀ r s : Fin k, ⟪b r, b s⟫ = if r = s then 1 else 0)
  | 0, _, _ => ⟨Fin.elim0, fun r => Fin.elim0 r, fun r => Fin.elim0 r⟩
  | k + 1, S, hdim => by
    have hNontriv : Nontrivial S := Module.nontrivial_of_finrank_pos (by omega : 0 < Module.finrank ℝ S)
    obtain ⟨u, hu⟩ := exists_ne (0 : S)
    have huVal : (u : E) ≠ 0 := fun h => hu (Subtype.ext h)
    have huNorm : ‖(u : E)‖ ≠ 0 := norm_ne_zero_iff.mpr huVal
    let v : E := (‖(u : E)‖⁻¹) • (u : E)
    have hvMem : v ∈ S := S.smul_mem _ u.2
    have hvNorm : ‖v‖ = 1 := by
      rw [norm_smul, Real.norm_eq_abs, abs_inv, abs_norm, inv_mul_cancel₀ huNorm]
    have hvSelf : ⟪v, v⟫ = 1 := by rw [real_inner_self_eq_norm_sq, hvNorm]; norm_num
    let φS : S →ₗ[ℝ] ℝ :=
      { toFun := fun w => ⟪v, (w : E)⟫
        map_add' := fun x y => inner_add_right v x y
        map_smul' := fun c x => inner_smul_right v x c }
    have hSurj : LinearMap.range φS = ⊤ := by
      rw [Submodule.eq_top_iff']
      intro c
      refine ⟨c • ⟨v, hvMem⟩, ?_⟩
      change ⟪v, c • v⟫ = c
      rw [inner_smul_right, hvSelf, mul_one]
    have hRN := LinearMap.finrank_range_add_finrank_ker φS
    rw [hSurj, finrank_top, Module.finrank_self, hdim] at hRN
    let S' : Submodule ℝ E := Submodule.map S.subtype (LinearMap.ker φS)
    have hdimS' : Module.finrank ℝ S' = k := by
      let eSub : LinearMap.ker φS ≃ₗ[ℝ] S' :=
        LinearEquiv.ofBijective
          { toFun := fun x => ⟨(x.1 : E), ⟨x.1, x.2, rfl⟩⟩
            map_add' := fun x y => rfl
            map_smul' := fun c x => rfl }
          ⟨fun x y h => Subtype.ext (Subtype.ext (congrArg (Subtype.val : S' → E) h)),
           fun y => by rcases y.2 with ⟨x, hx, hEq⟩; exact ⟨⟨x, hx⟩, Subtype.ext hEq⟩⟩
      have hEq : Module.finrank ℝ (LinearMap.ker φS) = Module.finrank ℝ S' := eSub.finrank_eq
      omega
    obtain ⟨b', hb'Mem, hb'⟩ := hca_exists_orthonormal_frame k S' hdimS'
    have hb'InS : ∀ i, b' i ∈ S := fun i => by
      rcases hb'Mem i with ⟨x, _, hEq⟩; rw [← hEq]; exact x.2
    have hb'OrthV : ∀ i, ⟪v, b' i⟫ = 0 := fun i => by
      rcases hb'Mem i with ⟨x, hx, hEq⟩; rw [← hEq]; exact hx
    let b : Fin (k + 1) → E := Fin.cases v b'
    refine ⟨b, ?_, fun r s => ?_⟩
    · intro r; refine Fin.cases hvMem hb'InS r
    · refine Fin.cases ?_ (fun i => ?_) r <;> refine Fin.cases ?_ (fun j => ?_) s
      · simp only [b, Fin.cases_zero, ↓reduceIte]; exact hvSelf
      · simp only [b, Fin.cases_zero, Fin.cases_succ, (Fin.succ_ne_zero j).symm, ↓reduceIte]
        exact hb'OrthV j
      · simp only [b, Fin.cases_succ, Fin.cases_zero, Fin.succ_ne_zero i, ↓reduceIte]
        rw [real_inner_comm]
        exact hb'OrthV i
      · simp only [b, Fin.cases_succ, Fin.succ_inj]
        exact hb' i j

/-! ## Step 5: Full Hurwitz Theorem on Any Finite-Dimensional Real Inner Product Space -/

/-- **Headline Theorem 3 (Hurwitz Composition Algebra Theorem):**
    Every finite-dimensional real inner product space `E` of dimension at least `1` equipped with a
    norm-multiplicative bilinear product `mul` (`‖mul x y‖² = ‖x‖² ‖y‖²`) has dimension
    `1`, `2`, `4`, or `8`. -/
theorem thm_hca_hurwitz_composition_algebra_dim
    {E : Type*} [NormedAddCommGroup E] [InnerProductSpace ℝ E] [FiniteDimensional ℝ E]
    (hpos : 1 ≤ Module.finrank ℝ E)
    (mul : E →ₗ[ℝ] E →ₗ[ℝ] E)
    (hnorm : ∀ x y : E, ‖mul x y‖ ^ 2 = ‖x‖ ^ 2 * ‖y‖ ^ 2) :
    Module.finrank ℝ E = 1 ∨ Module.finrank ℝ E = 2 ∨
    Module.finrank ℝ E = 4 ∨ Module.finrank ℝ E = 8 := by
  set n := Module.finrank ℝ E with hnDef
  have hNontriv : Nontrivial E := Module.nontrivial_of_finrank_pos (by omega : 0 < Module.finrank ℝ E)
  obtain ⟨u0, hu0⟩ := exists_ne (0 : E)
  let e0 : E := (‖u0‖⁻¹) • u0
  have he0Norm : ‖e0‖ = 1 := by
    rw [norm_smul, Real.norm_eq_abs, abs_inv, abs_norm, inv_mul_cancel₀ (norm_ne_zero_iff.mpr hu0)]
  have he0Sq : ‖e0‖ ^ 2 = 1 := by rw [he0Norm]; norm_num
  let L0 : E →ₗ[ℝ] E := mul e0
  let R0 : E →ₗ[ℝ] E := mul.flip e0
  have hL0Norm : ∀ y : E, ‖L0 y‖ ^ 2 = ‖y‖ ^ 2 := fun y => by
    dsimp [L0]; rw [hnorm, he0Sq, one_mul]
  have hR0Norm : ∀ x : E, ‖R0 x‖ ^ 2 = ‖x‖ ^ 2 := fun x => by
    dsimp [R0, LinearMap.flip_apply]; rw [hnorm, he0Sq, mul_one]
  have hL0Inj : Function.Injective L0 := (injective_iff_map_eq_zero L0).mpr fun y hy => by
    have h := hL0Norm y; rw [hy, norm_zero, zero_pow (by norm_num)] at h
    exact norm_eq_zero.mp (sq_eq_zero_iff.mp h.symm)
  have hR0Inj : Function.Injective R0 := (injective_iff_map_eq_zero R0).mpr fun x hx => by
    have h := hR0Norm x; rw [hx, norm_zero, zero_pow (by norm_num)] at h
    exact norm_eq_zero.mp (sq_eq_zero_iff.mp h.symm)
  let eL0 : E ≃ₗ[ℝ] E := LinearEquiv.ofBijective L0
    ⟨hL0Inj, LinearMap.injective_iff_surjective.mp hL0Inj⟩
  let eR0 : E ≃ₗ[ℝ] E := LinearEquiv.ofBijective R0
    ⟨hR0Inj, LinearMap.injective_iff_surjective.mp hR0Inj⟩
  let e : E := mul e0 e0
  have heNormSq : ‖e‖ ^ 2 = 1 := by dsimp [e]; rw [hnorm, he0Sq]; norm_num
  have heSelf : ⟪e, e⟫ = 1 := by rw [real_inner_self_eq_norm_sq, heNormSq]
  have heR0 : eR0.symm e = e0 := eR0.symm_apply_eq.mpr rfl
  let ν : E →ₗ[ℝ] E →ₗ[ℝ] E :=
    LinearMap.compl₂ (mul.comp eR0.symm.toLinearMap) eL0.symm.toLinearMap
  have hνDef : ∀ x y : E, ν x y = mul (eR0.symm x) (eL0.symm y) := fun _ _ => rfl
  have hνLeftUnit : ∀ y : E, ν e y = y := fun y => by
    rw [hνDef, heR0]; exact eL0.apply_symm_apply y
  have hL0InvNorm : ∀ y : E, ‖eL0.symm y‖ ^ 2 = ‖y‖ ^ 2 := fun y => by
    have h := hL0Norm (eL0.symm y)
    have hApp : L0 (eL0.symm y) = y := eL0.apply_symm_apply y
    rw [hApp] at h; exact h.symm
  have hR0InvNorm : ∀ x : E, ‖eR0.symm x‖ ^ 2 = ‖x‖ ^ 2 := fun x => by
    have h := hR0Norm (eR0.symm x)
    have hApp : R0 (eR0.symm x) = x := eR0.apply_symm_apply x
    rw [hApp] at h; exact h.symm
  have hνNormSq : ∀ x y : E, ‖ν x y‖ ^ 2 = ‖x‖ ^ 2 * ‖y‖ ^ 2 := fun x y => by
    rw [hνDef, hnorm, hR0InvNorm, hL0InvNorm]
  have hPolY : ∀ x y z : E, ⟪ν x y, ν x z⟫ = ‖x‖ ^ 2 * ⟪y, z⟫ := fun x y z => by
    have h1 := hνNormSq x (y + z)
    rw [map_add, norm_add_sq_real, norm_add_sq_real, hνNormSq x y, hνNormSq x z] at h1
    linarith
  have hPolXY : ∀ x w y z : E, ⟪ν x y, ν w z⟫ + ⟪ν w y, ν x z⟫ = 2 * ⟪x, w⟫ * ⟪y, z⟫ := by
    intro x w y z
    have h1 := hPolY (x + w) y z
    rw [map_add, LinearMap.add_apply, LinearMap.add_apply, inner_add_left, inner_add_right,
      inner_add_right, norm_add_sq_real, hPolY x y z, hPolY w y z] at h1
    linarith
  have hSkew : ∀ x y z : E, ⟪x, e⟫ = 0 → ⟪ν x y, z⟫ = -⟪y, ν x z⟫ := fun x y z hx => by
    have h := hPolXY x e y z
    rw [hνLeftUnit y, hνLeftUnit z, hx] at h
    linarith
  have hClifford : ∀ x w z : E, ⟪x, e⟫ = 0 → ⟪w, e⟫ = 0 →
      ν x (ν w z) + ν w (ν x z) = (-2 * ⟪x, w⟫) • z := by
    intro x w z hx hw
    apply ext_inner_left ℝ
    intro y
    rw [inner_add_right, inner_smul_right]
    have h1 : ⟪y, ν x (ν w z)⟫ = -⟪ν x y, ν w z⟫ := by
      have hs := hSkew x y (ν w z) hx; linarith
    have h2 : ⟪y, ν w (ν x z)⟫ = -⟪ν w y, ν x z⟫ := by
      have hs := hSkew w y (ν x z) hw; linarith
    have hp := hPolXY x w y z
    linarith
  let φe : E →ₗ[ℝ] ℝ :=
    { toFun := fun w => ⟪e, w⟫
      map_add' := fun x y => inner_add_right e x y
      map_smul' := fun c x => inner_smul_right e x c }
  have hSurjE : LinearMap.range φe = ⊤ := by
    rw [Submodule.eq_top_iff']
    intro c
    refine ⟨c • e, ?_⟩
    change ⟪e, c • e⟫ = c
    rw [inner_smul_right, heSelf, mul_one]
  have hRNE := LinearMap.finrank_range_add_finrank_ker φe
  rw [hSurjE, finrank_top, Module.finrank_self, ← hnDef] at hRNE
  let Orth : Submodule ℝ E := LinearMap.ker φe
  have hDimOrth : Module.finrank ℝ Orth = n - 1 := by
    change Module.finrank ℝ (LinearMap.ker φe) = n - 1
    omega
  obtain ⟨b, hbMem, hbInner⟩ := hca_exists_orthonormal_frame (n - 1) Orth hDimOrth
  have hbOrthE : ∀ r : Fin (n - 1), ⟪b r, e⟫ = 0 := fun r => by
    rw [real_inner_comm]; exact hbMem r
  let baseE : Module.Basis (Fin n) ℝ E := Module.finBasis ℝ E
  let M : Fin (n - 1) → Matrix (Fin n) (Fin n) ℝ :=
    fun r => LinearMap.toMatrix baseE baseE (ν (b r))
  have hMSq : ∀ r, M r * M r = -(1 : Matrix (Fin n) (Fin n) ℝ) := fun r => by
    dsimp only [M]
    rw [← LinearMap.toMatrix_comp, ← LinearMap.toMatrix_id baseE, ← map_neg]
    congr 1
    ext z
    have hc := hClifford (b r) (b r) z (hbOrthE r) (hbOrthE r)
    rw [hbInner r r, ite_eq_left rfl] at hc
    simp only [LinearMap.comp_apply, LinearMap.neg_apply, LinearMap.id_apply]
    have h2 : (2 : ℝ) • ν (b r) (ν (b r) z) = (-2 : ℝ) • z := by
      rw [two_smul]; simpa using hc
    have h2' : (2 : ℝ) • (ν (b r) (ν (b r) z) + z) = 0 := by
      rw [smul_add, h2, neg_smul, neg_add_cancel]
    have hz : ν (b r) (ν (b r) z) + z = 0 :=
      (smul_eq_zero.mp h2').resolve_left (by norm_num)
    exact eq_neg_of_add_eq_zero_left hz
  have hMAnti : ∀ r s, r ≠ s → M r * M s = -(M s * M r) := fun r s hrs => by
    dsimp only [M]
    rw [← LinearMap.toMatrix_comp, ← LinearMap.toMatrix_comp, ← map_neg]
    congr 1
    ext z
    have hc := hClifford (b r) (b s) z (hbOrthE r) (hbOrthE s)
    rw [hbInner r s, ite_eq_right hrs, mul_zero, zero_smul] at hc
    simp only [LinearMap.comp_apply, LinearMap.neg_apply]
    exact eq_neg_of_add_eq_zero_left hc
  exact thm_hca_real_clifford_dim_pinch hpos M hMSq hMAnti

/-! ## Step 6: Constructive Witnesses for `n ∈ {1, 2, 4, 8}` (`ℝ`, `ℂ`, `ℍ`, `𝕆`) -/

/-- Squared Euclidean norm `∑ i, (x i)^2` on `Fin n → ℝ`. -/
def hcaEuclidNormSq {n : ℕ} (x : Fin n → ℝ) : ℝ := ∑ i : Fin n, (x i) ^ 2

/-- `n = 1` (`ℝ`): scalar multiplication. -/
def hcaMulR (x y : Fin 1 → ℝ) : Fin 1 → ℝ := ![x 0 * y 0]

/-- `n = 2` (`ℂ`): complex multiplication `(a, b) * (c, d) = (ac - bd, ad + bc)`. -/
def hcaMulC (x y : Fin 2 → ℝ) : Fin 2 → ℝ :=
  ![x 0 * y 0 - x 1 * y 1,
    x 0 * y 1 + x 1 * y 0]

/-- `n = 4` (`ℍ`): Hamilton quaternion multiplication. -/
def hcaMulH (x y : Fin 4 → ℝ) : Fin 4 → ℝ :=
  ![x 0 * y 0 - x 1 * y 1 - x 2 * y 2 - x 3 * y 3,
    x 0 * y 1 + x 1 * y 0 + x 2 * y 3 - x 3 * y 2,
    x 0 * y 2 - x 1 * y 3 + x 2 * y 0 + x 3 * y 1,
    x 0 * y 3 + x 1 * y 2 - x 2 * y 1 + x 3 * y 0]

/-- `n = 8` (`𝕆`): Cayley-Dickson octonion multiplication `(a, b)(c, d) = (ac - d̄ b, d a + b c̄)`. -/
def hcaMulO (x y : Fin 8 → ℝ) : Fin 8 → ℝ :=
  ![x 0 * y 0 - x 1 * y 1 - x 2 * y 2 - x 3 * y 3 - x 4 * y 4 - x 5 * y 5 - x 6 * y 6 - x 7 * y 7,
    x 0 * y 1 + x 1 * y 0 + x 2 * y 3 - x 3 * y 2 + x 4 * y 5 - x 5 * y 4 - x 6 * y 7 + x 7 * y 6,
    x 0 * y 2 - x 1 * y 3 + x 2 * y 0 + x 3 * y 1 + x 4 * y 6 + x 5 * y 7 - x 6 * y 4 - x 7 * y 5,
    x 0 * y 3 + x 1 * y 2 - x 2 * y 1 + x 3 * y 0 + x 4 * y 7 - x 5 * y 6 + x 6 * y 5 - x 7 * y 4,
    x 0 * y 4 - x 1 * y 5 - x 2 * y 6 - x 3 * y 7 + x 4 * y 0 + x 5 * y 1 + x 6 * y 2 + x 7 * y 3,
    x 0 * y 5 + x 1 * y 4 - x 2 * y 7 + x 3 * y 6 - x 4 * y 1 + x 5 * y 0 - x 6 * y 3 + x 7 * y 2,
    x 0 * y 6 + x 1 * y 7 + x 2 * y 4 - x 3 * y 5 - x 4 * y 2 + x 5 * y 3 + x 6 * y 0 - x 7 * y 1,
    x 0 * y 7 - x 1 * y 6 + x 2 * y 5 + x 3 * y 4 - x 4 * y 3 - x 5 * y 2 + x 6 * y 1 + x 7 * y 0]

/-- **Headline Theorem 4 (Constructive Hurwitz Composition Algebra Witnesses `ℝ, ℂ, ℍ, 𝕆`):**
    Exact algebraic norm multiplicativity holds for explicit bilinear products in dimensions
    `1`, `2`, `4`, and `8`. -/
theorem thm_hca_hurwitz_witnesses_1_2_4_8 :
    (∀ x y : Fin 1 → ℝ, hcaEuclidNormSq (hcaMulR x y) = hcaEuclidNormSq x * hcaEuclidNormSq y) ∧
    (∀ x y : Fin 2 → ℝ, hcaEuclidNormSq (hcaMulC x y) = hcaEuclidNormSq x * hcaEuclidNormSq y) ∧
    (∀ x y : Fin 4 → ℝ, hcaEuclidNormSq (hcaMulH x y) = hcaEuclidNormSq x * hcaEuclidNormSq y) ∧
    (∀ x y : Fin 8 → ℝ, hcaEuclidNormSq (hcaMulO x y) = hcaEuclidNormSq x * hcaEuclidNormSq y) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro x y; simp [hcaEuclidNormSq, hcaMulR]; ring
  · intro x y; simp [hcaEuclidNormSq, hcaMulC, Fin.sum_univ_two]; ring
  · intro x y; simp [hcaEuclidNormSq, hcaMulH, Fin.sum_univ_four]; ring
  · intro x y; simp [hcaEuclidNormSq, hcaMulO, Fin.sum_univ_eight]; ring

end Vibe
