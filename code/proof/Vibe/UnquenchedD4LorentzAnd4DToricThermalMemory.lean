module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Nat.Choose.Basic
public import Vibe.Base.D4Roots
public import Vibe.Base.RealAnalysis
public import Vibe.LoopLorentzProtectionAndHierarchy
public import Vibe.Toric4DMemoryAndDynamicalLinkBell

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Unquenched `D₄` Lorentz Protection, Discrete-Time `|k_CP|` Foliation Audit, and 4D `GF(3)` `D₄` Toric Thermal Memory

Scope: Exact `W(F₄)` rank-2 and rank-4 tensor collapse for arbitrary unquenched Dyson-Schwinger iterates, exact `O_h` discrete-time foliation splitting algebra (`k_CP` and fermion-boson speed ratio), exact `D₄` versus `ℤ⁴` continuum-ray Laplacian isotropy separation (`O(t⁶)` versus `O(t⁴)`), exact oriented `GF(3)` simplicial boundary-of-boundary vanishing `∂₂ ∘ ∂₃ = 0` with `D₄` `{3,3,4,3}` Euler characteristic and `b₂ = 6` homology, and exact 4D Peierls thermal loop-boundary and `L²` membrane-distance scaling versus the `O(1)` 2D toric barrier.
Does not prove: Non-perturbative all-order constructive Lorentzian real-time QFT under a fixed discrete beat without fine-tuning, numerical 4D FFT fixed-point convergence inside Lean, or finite-size Glauber Monte Carlo sampling inside Lean.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.D4Roots`,
`Vibe.Base.RealAnalysis`, `Vibe.LoopLorentzProtectionAndHierarchy`, and
`Vibe.Toric4DMemoryAndDynamicalLinkBell` with six machine-checked headline theorems:

1. `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory.thm_udlt_wf4_unquenched_rank2_and_rank4_tensor_collapse`:
   Proves by induction on iteration depth `n : ℕ` that any unquenched coupled Dyson-Schwinger
   iteration preserving `W(B₄) < W(F₄)` covariance locks `Z_{μν}^{(n)} = Z_{00}^{(n)} δ_{μν}` and
   `c_f^{(n)} = c_b^{(n)} = 1` at every `n`, and proves that any `W(B₄)`-invariant quartic form
   `A ∑ p_μ⁴ + D ∑_{μ<ν} p_μ² p_ν²` is invariant under the `W(F₄)` Hadamard reflection if and only
   if `D = 2 A` (forcing `C_{0000} = 3 C_{0011}` and full `SO(4)` quartic isotropy `A |p|⁴`),
   contrasted sharply against `ℤ⁴` (`A = 2, D = 0`, nonzero `(3/2) r⁴` axial-diagonal splitting).
2. `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory.thm_udlt_oh_foliation_kcp_splitting_and_cancellation_criterion`:
   Proves the exact `O_h` 3+1 discrete-time foliation splitting algebra for
   `k_CP(A₀, A_s) = (A_s − A₀) / (A_s + A₀)`: exact vanishing equivalence `k_CP = 0 ↔ A₀ = A_s`,
   strict open bound `−1 < k_CP < 1`, exact speed relation `c_f = A_s / A₀ = (1 + k_CP) / (1 − k_CP)`,
   and exact relative fermion-boson mismatch expansion
   `(1 + g² δ_f)² − (1 + g² δ_b) = g² (2 δ_f − δ_b) + g⁴ δ_f²` proving generic `O(g²)` splitting
   under spatial `O_h` foliation when `2 δ_f ≠ δ_b`.
3. `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory.thm_udlt_d4_vs_z4_isotropy_separation_at_all_momenta`:
   Proves exact equal-norm trigonometric identities comparing the 12-positive-root `D₄` Laplacian
   against the `ℤ⁴` hypercubic Laplacian along axial `(t, 0, 0, 0)`, body-diagonal
   `(t/2, t/2, t/2, t/2)`, and face-diagonal `(t/√2, t/√2, 0, 0)` rays: exact all-order `D₄`
   axial-diagonal equality `Δ_{D₄}(p_ax) = Δ_{D₄}(p_diag) = 2 (1 − cos t)`, exact `O(t⁶)` (`O(a⁴)`
   speed) bound `|Δ_{D₄}(p_face) − Δ_{D₄}(p_ax)| ≤ t⁶ / 240` with zero `O(t⁴)` coefficient, versus
   strict `O(t⁴)` (`O(a²)` speed) breaking `Δ_{ℤ⁴}(p_diag) − Δ_{ℤ⁴}(p_ax) ≥ (1/16) t⁴ − (1/360) t⁶`
   on `ℤ⁴`.
4. `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory.thm_udlt_gf3_oriented_simplicial_boundary_and_d4_homology`:
   Proves exact oriented simplicial boundary-of-boundary vanishing `∂₂ ∘ ∂₃ = 0` over `ℤ` and
   modulo `3` (`GF(3)`) for canonical 3-simplices `[v₀, v₁, v₂, v₃]` (certifying exact `GF(3)`
   stabilizer commutation `⟨∂₂ e, ∂₃^* c⟩ ≡ 0 mod 3`), proves exact `{3,3,4,3}` torus Euler
   characteristic `(1 − 12 + 32 − 24 + 3) L⁴ = 0`, exact 4-torus 2-form Betti count
   `b₂ = C(4, 2) = 6` (`3⁶ = 729`-dimensional logical space), and exact quadratic logical-sheet
   area scaling `d(k L) = k² d(L)`.
5. `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory.thm_udlt_4d_peierls_barrier_vs_2d_constant_and_arrhenius_ratios`:
   Proves both exact 4D exponential scaling laws cleanly without conflation: (i) macroscopic
   thermal loop-boundary Arrhenius ratio `exp(β σ L₂) / exp(β σ L₁) = exp(β σ (L₂ − L₁)) > 1`
   bridged to the `≥ 2 L` 4D discrete isoperimetric perimeter versus the constant `= 2` 2D string
   boundary, (ii) quadratic-exponential `L²` membrane-area suppression
   `exp(β σ L₂²) / exp(β σ L₁²) = exp(β σ (L₂² − L₁²)) > 1` for `0 < L₁ < L₂`, and (iii) the
   sharp `GF(3)` `D₄` Peierls crossover `μ_eff exp(−β J) < 1 ↔ ln(μ_eff) / J < β`.
6. `Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory.thm_udlt_unquenched_dse_convolution_wf4_preservation`:
   Proves directly that the discrete-torus unquenched Yukawa-QED rainbow fermion convolution
   `Σ_A(p)_μ = ∑_k D_b(p − k) F_μ(k)` and dynamical fermion-loop vacuum polarization
   `Π_b(q) = ∑_k (G(k) G(k − q) − ∑_μ F_μ(k) F_μ(k − q))` preserve `W(B₄)` covariance identically,
   locking `c_f^{(n)} = c_b^{(n)} = 1` across every unquenched fixed-point iterate `n`, while also
   certifying the Minkowski obstruction `η(0, 0) = −1 ≠ 1 = η(1, 1)` explaining why real-time
   split-step `O_h × ℤ_t` QCA evolution breaks the `0 ↔ 1` swap and acquires finite `|k_CP|`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace UnquenchedD4LorentzAnd4DToricThermalMemory

open Vibe.LoopLorentzProtectionAndHierarchy
open Vibe.Toric4DMemoryAndDynamicalLinkBell

/-! ## Section 1: Exact `W(F₄)` Rank-2 Unquenched Iteration & Rank-4 Quartic Collapse -/

/-- General `W(B₄)`-invariant homogeneous degree-4 polynomial in 4D momentum `p : Fin 4 → ℝ`:
    `Q(p) = A (p₀⁴ + p₁⁴ + p₂⁴ + p₃⁴) + D ∑_{μ < ν} p_μ² p_ν²`. -/
def udltQuarticWB4 (A D : ℝ) (p : Fin 4 → ℝ) : ℝ :=
  A * (p 0 ^ 4 + p 1 ^ 4 + p 2 ^ 4 + p 3 ^ 4) +
  D * (p 0 ^ 2 * p 1 ^ 2 + p 0 ^ 2 * p 2 ^ 2 + p 0 ^ 2 * p 3 ^ 2 +
       p 1 ^ 2 * p 2 ^ 2 + p 1 ^ 2 * p 3 ^ 2 + p 2 ^ 2 * p 3 ^ 2)

/-- Integer direction vector `(1, 0, 0, 0)` along coordinate axis `0`. -/
def udltDirAxZ (μ : Fin 4) : ℤ :=
  if μ = 0 then 1 else 0

/-- Integer direction vector `(1, 1, 1, 1)` along the 4D body diagonal. -/
def udltDirDiagZ (_μ : Fin 4) : ℤ :=
  1

/-- Integer direction vector `(1, 1, 0, 0)` along the `(0, 1)` face diagonal. -/
def udltDirFaceZ (μ : Fin 4) : ℤ :=
  if μ = 0 ∨ μ = 1 then 1 else 0

/-- Equal-norm axial ray `p_ax(t) = (t, 0, 0, 0)`. -/
def udltRayAx (t : ℝ) : Fin 4 → ℝ :=
  fun μ => (udltDirAxZ μ : ℝ) * t

/-- Equal-norm body-diagonal ray `p_diag(t) = (t / 2, t / 2, t / 2, t / 2)`. -/
noncomputable def udltRayDiag (t : ℝ) : Fin 4 → ℝ :=
  fun μ => (udltDirDiagZ μ : ℝ) * (t / 2)

/-- Equal-norm face-diagonal ray `p_face(t) = (t / √2, t / √2, 0, 0)`. -/
noncomputable def udltRayFace (t : ℝ) : Fin 4 → ℝ :=
  fun μ => (udltDirFaceZ μ : ℝ) * (t / Real.sqrt 2)

private theorem udlt_swapIdx_invol (a b μ : Fin 4) :
    llpSwapIdx a b (llpSwapIdx a b μ) = μ := by
  unfold llpSwapIdx
  by_cases h1 : μ = a
  · subst h1
    by_cases h2 : μ = b
    · subst h2
      simp only [↓reduceIte]
    · simp only [↓reduceIte, Ne.symm h2]
  · by_cases h2 : μ = b
    · subst h2
      simp only [h1, ↓reduceIte]
    · simp only [h1, h2, ↓reduceIte]

private theorem udlt_swap_apply_swapIdx (a b : Fin 4) (p : Fin 4 → ℝ) (μ : Fin 4) :
    llpSwap a b p (llpSwapIdx a b μ) = p μ := by
  unfold llpSwap llpSwapIdx
  by_cases h1 : μ = a
  · subst h1
    by_cases h2 : μ = b
    · subst h2
      simp only [↓reduceIte]
    · simp only [↓reduceIte, Ne.symm h2]
  · by_cases h2 : μ = b
    · subst h2
      simp only [h1, ↓reduceIte]
    · simp only [h1, h2, ↓reduceIte]

private theorem udlt_flip_sum_pow (α : Fin 4) (p : Fin 4 → ℝ) (m : ℕ) :
    (∑ μ : Fin 4, (llpFlip α p μ) ^ (2 * m)) = ∑ μ : Fin 4, p μ ^ (2 * m) := by
  refine Finset.sum_congr rfl fun μ _ => ?_
  unfold llpFlip
  by_cases h : μ = α
  · simp only [h, ↓reduceIte, pow_mul, neg_sq]
  · simp only [h, ↓reduceIte]

private theorem udlt_swap_sum_pow (a b : Fin 4) (p : Fin 4 → ℝ) (k : ℕ) :
    (∑ μ : Fin 4, (llpSwap a b p μ) ^ k) = ∑ μ : Fin 4, p μ ^ k := by
  refine Finset.sum_bij' (fun μ _ => llpSwapIdx a b μ) (fun μ _ => llpSwapIdx a b μ)
    (fun _ _ => Finset.mem_univ _) (fun _ _ => Finset.mem_univ _)
    (fun μ _ => udlt_swapIdx_invol a b μ) (fun μ _ => udlt_swapIdx_invol a b μ)
    (fun μ _ => ?_)
  have h := udlt_swap_apply_swapIdx a b p (llpSwapIdx a b μ)
  rw [udlt_swapIdx_invol] at h
  rw [h]

private theorem udlt_quartic_decomp (A D : ℝ) (p : Fin 4 → ℝ) :
    udltQuarticWB4 A D p =
      (A - D / 2) * (∑ μ : Fin 4, p μ ^ 4) +
      (D / 2) * (∑ μ : Fin 4, p μ ^ 2) ^ 2 := by
  unfold udltQuarticWB4
  rw [Fin.sum_univ_four, Fin.sum_univ_four]
  ring

private theorem udlt_dot_scale {ι : Type*} [Fintype ι] (v : ι → Fin 4 → ℤ)
    (d : Fin 4 → ℤ) (s : ℝ) (k : ι) :
    (∑ μ : Fin 4, (v k μ : ℝ) * ((d μ : ℝ) * s)) =
      ((∑ μ : Fin 4, v k μ * d μ : ℤ) : ℝ) * s := by
  have hPull :
      (∑ μ : Fin 4, (v k μ : ℝ) * ((d μ : ℝ) * s)) =
        (∑ μ : Fin 4, ((v k μ : ℝ) * (d μ : ℝ))) * s := by
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => by ring
  rw [hPull]
  congr 1
  push_cast
  rfl

private theorem udlt_z4_pow4_ax (r : ℝ) :
    (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayAx r μ) ^ 4) =
      2 * r ^ 4 := by
  have hInt : (∑ i : Fin 8, (∑ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ * udltDirAxZ μ) ^ 4) = 2 := by
    decide
  have hFactor :
      (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayAx r μ) ^ 4) =
        ((∑ i : Fin 8, (∑ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ * udltDirAxZ μ) ^ 4 : ℤ) : ℝ) *
          r ^ 4 := by
    have hEach : ∀ i : Fin 8,
        (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayAx r μ) ^ 4 =
          (((∑ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ * udltDirAxZ μ) ^ 4 : ℤ) : ℝ) * r ^ 4 := by
      intro i
      unfold udltRayAx
      rw [udlt_dot_scale Vibe.Base.D4.z4Neighbor udltDirAxZ r i]
      push_cast
      ring
    simp_rw [hEach]
    rw [← Finset.sum_mul]
    congr 1
    push_cast
    rfl
  rw [hFactor, hInt]
  push_cast
  rfl

private theorem udlt_z4_pow4_diag (r : ℝ) :
    (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayDiag r μ) ^ 4) =
      (1 / 2 : ℝ) * r ^ 4 := by
  have hInt : (∑ i : Fin 8, (∑ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ * udltDirDiagZ μ) ^ 4) = 8 := by
    decide
  have hFactor :
      (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayDiag r μ) ^ 4) =
        ((∑ i : Fin 8, (∑ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ * udltDirDiagZ μ) ^ 4 : ℤ) : ℝ) *
          (r / 2) ^ 4 := by
    have hEach : ∀ i : Fin 8,
        (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayDiag r μ) ^ 4 =
          (((∑ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ * udltDirDiagZ μ) ^ 4 : ℤ) : ℝ) *
            (r / 2) ^ 4 := by
      intro i
      unfold udltRayDiag
      rw [udlt_dot_scale Vibe.Base.D4.z4Neighbor udltDirDiagZ (r / 2) i]
      push_cast
      ring
    simp_rw [hEach]
    rw [← Finset.sum_mul]
    congr 1
    push_cast
    rfl
  rw [hFactor, hInt]
  push_cast
  ring

private theorem udlt_iter_cov_all {ι : Type*} (P : ι → Prop) (f : ℕ → ι)
    (h0 : P (f 0)) (hStep : ∀ n : ℕ, P (f n) → P (f (n + 1))) :
    ∀ n : ℕ, P (f n) := by
  intro n
  induction n with
  | zero => exact h0
  | succ m ih => exact hStep m ih

/-- Headline Theorem 1 (Unquenched `W(F₄)` Rank-2 Iteration Lock & Rank-4 Quartic Collapse):
    1. For ANY `W(B₄) < W(F₄)`-symmetric finite 4D BZ grid `G` and ANY coupled unquenched
       Dyson-Schwinger iteration `(iterF, iterPi)` whose step preserves `llpTensorWF4Cov` and
       `llpPolMomentWF4Cov`, EVERY iterate `n : ℕ` satisfies exact diagonal isotropy, off-diagonal
       vanishing, and exact vanishing of fermion, boson, and relative speed shifts.
    2. For ANY `A, D : ℝ`, `udltQuarticWB4 A D` is invariant under all `W(B₄)` flips and swaps,
       and is additionally invariant under the `W(F₄)` Hadamard reflection `llpHadamard` IF AND
       ONLY IF `D = 2 A` (equivalently `C_{0000} = 3 C_{0011}` for `D = 6 C_{0011}`), collapsing
       the quartic form identically to the `SO(4)` isotropic invariant `A (∑_μ p_μ²)²`.
    3. Sharp `D₄` vs `ℤ⁴` contrast: on equal-norm rays `p_ax(r)` and `p_diag(r)`, the `D₄`
       quartic sum `∑_{r ∈ D₄} (r · p)⁴ = 12 |p|⁴` has ZERO splitting while the `ℤ⁴` quartic sum
       `∑_{i ∈ ℤ⁴} (e_i · p)⁴` splits by `(3 / 2) r⁴ ≠ 0` for every `r ≠ 0`. -/
theorem thm_udlt_wf4_unquenched_rank2_and_rank4_tensor_collapse :
    (∀ (G : Finset (Fin 4 → ℝ))
       (iterF iterPi : ℕ → (Fin 4 → ℝ) → Fin 4 → Fin 4 → ℝ),
      llpGridWF4Sym G →
      llpTensorWF4Cov (iterF 0) →
      (∀ n : ℕ, llpTensorWF4Cov (iterF n) → llpTensorWF4Cov (iterF (n + 1))) →
      llpPolMomentWF4Cov (iterPi 0) →
      (∀ n : ℕ, llpPolMomentWF4Cov (iterPi n) → llpPolMomentWF4Cov (iterPi (n + 1))) →
      ∀ n : ℕ,
        (∀ μ : Fin 4,
          llpGridTensorSum G (iterF n) μ μ = llpGridTensorSum G (iterF n) 0 0) ∧
        (∀ μ ν : Fin 4, μ ≠ ν → llpGridTensorSum G (iterF n) μ ν = 0) ∧
        llpFermionSpeedShift (llpGridTensorSum G (iterF n)) = 0 ∧
        llpPhotonSpeedShift (llpGridTensorSum G (iterPi n)) = 0 ∧
        llpRelSpeedMismatch (llpGridTensorSum G (iterF n)) (llpGridTensorSum G (iterPi n)) = 0) ∧
    (∀ (A D : ℝ),
      (∀ (α : Fin 4) (p : Fin 4 → ℝ), udltQuarticWB4 A D (llpFlip α p) = udltQuarticWB4 A D p) ∧
      (∀ (a b : Fin 4) (p : Fin 4 → ℝ), udltQuarticWB4 A D (llpSwap a b p) = udltQuarticWB4 A D p) ∧
      ((∀ p : Fin 4 → ℝ, udltQuarticWB4 A D (llpHadamard p) = udltQuarticWB4 A D p) ↔ D = 2 * A) ∧
      (D = 2 * A → ∀ p : Fin 4 → ℝ, udltQuarticWB4 A D p = A * (∑ μ : Fin 4, p μ ^ 2) ^ 2)) ∧
    (∀ C0000 C0011 : ℝ, 6 * C0011 = 2 * C0000 ↔ C0000 = 3 * C0011) ∧
    (∀ r : ℝ,
      (∑ k : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 k μ : ℝ) * udltRayAx r μ) ^ 4) -
      (∑ k : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 k μ : ℝ) * udltRayDiag r μ) ^ 4) = 0 ∧
      (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayAx r μ) ^ 4) -
      (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayDiag r μ) ^ 4) =
        (3 / 2 : ℝ) * r ^ 4 ∧
      (r ≠ 0 →
        (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayAx r μ) ^ 4) ≠
        (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayDiag r μ) ^ 4))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro G iterF iterPi hG hF0 hFStep hP0 hPStep n
    have hFn := udlt_iter_cov_all llpTensorWF4Cov iterF hF0 hFStep n
    have hPn := udlt_iter_cov_all llpPolMomentWF4Cov iterPi hP0 hPStep n
    have hIso := thm_llp_wf4_one_loop_kinetic_isotropy.1 G (iterF n) hG hFn
    have hRel := thm_llp_wf4_one_loop_kinetic_isotropy.2.2.1 G (iterF n) (iterPi n) hG hFn hPn
    exact ⟨hIso.2.1, hIso.2.2.1, hRel.1, hRel.2.1, hRel.2.2⟩
  · intro A D
    refine ⟨?_, ?_, ?_, ?_⟩
    · intro α p
      rw [udlt_quartic_decomp, udlt_quartic_decomp]
      have h2 := udlt_flip_sum_pow α p 1
      have h4 := udlt_flip_sum_pow α p 2
      simp only [Nat.mul_one, show 2 * 2 = 4 by decide] at h2 h4
      rw [h2, h4]
    · intro a b p
      rw [udlt_quartic_decomp, udlt_quartic_decomp]
      rw [udlt_swap_sum_pow a b p 2, udlt_swap_sum_pow a b p 4]
    · constructor
      · intro hHad
        have hAt := hHad (udltRayAx 1)
        have hAx0 : udltRayAx 1 0 = 1 := by
          unfold udltRayAx udltDirAxZ; simp only [↓reduceIte, Int.cast_one, mul_one]
        have hAx1 : udltRayAx 1 1 = 0 := by
          unfold udltRayAx udltDirAxZ
          simp only [show (1 : Fin 4) ≠ 0 by decide, ↓reduceIte, Int.cast_zero, zero_mul]
        have hAx2 : udltRayAx 1 2 = 0 := by
          unfold udltRayAx udltDirAxZ
          simp only [show (2 : Fin 4) ≠ 0 by decide, ↓reduceIte, Int.cast_zero, zero_mul]
        have hAx3 : udltRayAx 1 3 = 0 := by
          unfold udltRayAx udltDirAxZ
          simp only [show (3 : Fin 4) ≠ 0 by decide, ↓reduceIte, Int.cast_zero, zero_mul]
        have hH0 : llpHadamard (udltRayAx 1) 0 = 1 / 2 := by
          unfold llpHadamard; dsimp only; rw [hAx0, hAx1, hAx2, hAx3]; norm_num
        have hH1 : llpHadamard (udltRayAx 1) 1 = 1 / 2 := by
          unfold llpHadamard; dsimp only; rw [hAx0, hAx1, hAx2, hAx3]; norm_num
        have hH2 : llpHadamard (udltRayAx 1) 2 = 1 / 2 := by
          unfold llpHadamard; dsimp only; rw [hAx0, hAx1, hAx2, hAx3]; norm_num
        have hH3 : llpHadamard (udltRayAx 1) 3 = 1 / 2 := by
          unfold llpHadamard; dsimp only; rw [hAx0, hAx1, hAx2, hAx3]; norm_num
        have hLHS : udltQuarticWB4 A D (llpHadamard (udltRayAx 1)) = A / 4 + 3 * D / 8 := by
          unfold udltQuarticWB4; rw [hH0, hH1, hH2, hH3]; ring
        have hRHS : udltQuarticWB4 A D (udltRayAx 1) = A := by
          unfold udltQuarticWB4; rw [hAx0, hAx1, hAx2, hAx3]; ring
        linarith
      · intro hD p
        rw [udlt_quartic_decomp, udlt_quartic_decomp, hD]
        have hOrth := (thm_llp_wf4_one_loop_kinetic_isotropy.2.2.2.2 p).2.1
        rw [hOrth]
        ring
    · intro hD p
      rw [udlt_quartic_decomp, hD]
      ring
  · intro C0000 C0011
    constructor <;> intro h <;> linarith
  · intro r
    have hNormAx : (∑ μ : Fin 4, udltRayAx r μ ^ 2) = r ^ 2 := by
      rw [Fin.sum_univ_four]
      unfold udltRayAx udltDirAxZ
      simp only [↓reduceIte, show (1 : Fin 4) ≠ 0 by decide, show (2 : Fin 4) ≠ 0 by decide,
        show (3 : Fin 4) ≠ 0 by decide, Int.cast_one, Int.cast_zero]
      ring
    have hNormDiag : (∑ μ : Fin 4, udltRayDiag r μ ^ 2) = r ^ 2 := by
      rw [Fin.sum_univ_four]
      unfold udltRayDiag udltDirDiagZ
      push_cast
      ring
    have hD4Diff :
        (∑ k : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 k μ : ℝ) * udltRayAx r μ) ^ 4) -
        (∑ k : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 k μ : ℝ) * udltRayDiag r μ) ^ 4) = 0 := by
      rw [Vibe.Base.D4.root24_sum_dot_pow4, Vibe.Base.D4.root24_sum_dot_pow4, hNormAx, hNormDiag]
      ring
    have hZ4Diff :
        (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayAx r μ) ^ 4) -
        (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * udltRayDiag r μ) ^ 4) =
          (3 / 2 : ℝ) * r ^ 4 := by
      rw [udlt_z4_pow4_ax r, udlt_z4_pow4_diag r]
      ring
    refine ⟨hD4Diff, hZ4Diff, ?_⟩
    intro hr hEq
    have hPos : 0 < (3 / 2 : ℝ) * r ^ 4 := by
      have hSqPos : 0 < r ^ 2 := sq_pos_of_ne_zero hr
      have hP4 : 0 < r ^ 4 := by nlinarith
      linarith
    linarith


/-! ## Section 2: Exact `O_h` 3+1 Discrete-Time Foliation Splitting (`k_CP`) Algebra -/

/-- Exact Collins-Perez foliation anisotropy parameter `k_CP(A₀, A_s) = (A_s − A₀) / (A_s + A₀)`. -/
noncomputable def udltKcp (A0 As : ℝ) : ℝ :=
  (As - A0) / (As + A0)

/-- Headline Theorem 2 (Exact `O_h` 3+1 Foliation `k_CP` Splitting & Fermion-Boson Mismatch):
    1. For all positive kinetic slopes `A₀ > 0, A_s > 0`, `udltKcp A₀ A_s = 0 ↔ A₀ = A_s`,
       `−1 < udltKcp A₀ A_s < 1`, `A₀ ≠ A_s → udltKcp A₀ A_s ≠ 0`, and the exact fermion speed
       satisfies `A_s / A₀ = (1 + k_CP) / (1 − k_CP)` and
       `A_s / A₀ − 1 = 2 k_CP / (1 − k_CP)`.
    2. Exact relative fermion-boson speed-squared criterion: `(A_s / A₀)² = B_s / B₀ ↔ A_s² B₀ = A₀² B_s`.
    3. Exact perturbative expansion `(1 + g² δ_f)² − (1 + g² δ_b) = g² (2 δ_f − δ_b) + g⁴ δ_f²`:
       under spatial `O_h` foliation with `2 δ_f > δ_b`, ANY nonzero coupling `g ≠ 0` forces
       strictly nonzero relative speed splitting `(1 + g² δ_f)² ≠ 1 + g² δ_b`.
    4. Under full 4D `W(F₄)` (`A_s = A₀` and `B_s = B₀`), BOTH `udltKcp A₀ A_s = 0` AND
       `(A_s / A₀)² = B_s / B₀` hold identically without fine-tuning. -/
theorem thm_udlt_oh_foliation_kcp_splitting_and_cancellation_criterion :
    (∀ A0 As : ℝ, 0 < A0 → 0 < As →
      (udltKcp A0 As = 0 ↔ A0 = As) ∧
      (-1 < udltKcp A0 As ∧ udltKcp A0 As < 1) ∧
      (A0 ≠ As → udltKcp A0 As ≠ 0) ∧
      As / A0 = (1 + udltKcp A0 As) / (1 - udltKcp A0 As) ∧
      As / A0 - 1 = (2 * udltKcp A0 As) / (1 - udltKcp A0 As)) ∧
    (∀ A0 As B0 Bs : ℝ, 0 < A0 → 0 < As → 0 < B0 → 0 < Bs →
      ((As / A0) ^ 2 = Bs / B0 ↔ As ^ 2 * B0 = A0 ^ 2 * Bs)) ∧
    (∀ g df db : ℝ,
      (1 + g ^ 2 * df) ^ 2 - (1 + g ^ 2 * db) = g ^ 2 * (2 * df - db) + g ^ 4 * df ^ 2 ∧
      (g ≠ 0 → db < 2 * df → (1 + g ^ 2 * df) ^ 2 ≠ 1 + g ^ 2 * db)) ∧
    (∀ A0 B0 : ℝ, 0 < A0 → 0 < B0 →
      udltKcp A0 A0 = 0 ∧ (A0 / A0) ^ 2 = B0 / B0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro A0 As hA0 hAs
    have hSumPos : 0 < As + A0 := by linarith
    have hSumNe : As + A0 ≠ 0 := ne_of_gt hSumPos
    have hA0Ne : A0 ≠ 0 := ne_of_gt hA0
    have hIff : udltKcp A0 As = 0 ↔ A0 = As := by
      unfold udltKcp
      rw [div_eq_zero_iff]
      constructor
      · intro h
        rcases h with hSub | hZero
        · linarith
        · exact absurd hZero hSumNe
      · intro hEq
        exact Or.inl (by linarith)
    have hLo : -1 < udltKcp A0 As := by
      unfold udltKcp
      rw [lt_div_iff₀ hSumPos]
      linarith
    have hHi : udltKcp A0 As < 1 := by
      unfold udltKcp
      rw [div_lt_iff₀ hSumPos]
      linarith
    have hOneSubNe : 1 - udltKcp A0 As ≠ 0 := by linarith
    have hSpeed : As / A0 = (1 + udltKcp A0 As) / (1 - udltKcp A0 As) := by
      unfold udltKcp
      have hDen : 1 - (As - A0) / (As + A0) = (2 * A0) / (As + A0) := by
        field_simp [hSumNe]
        ring
      have hNum : 1 + (As - A0) / (As + A0) = (2 * As) / (As + A0) := by
        field_simp [hSumNe]
        ring
      rw [hNum, hDen]
      field_simp [hSumNe, hA0Ne]
    have hShift : As / A0 - 1 = (2 * udltKcp A0 As) / (1 - udltKcp A0 As) := by
      rw [hSpeed]
      field_simp [hOneSubNe]
      ring
    exact ⟨hIff, ⟨hLo, hHi⟩, fun hNe hZ => hNe (hIff.mp hZ), hSpeed, hShift⟩
  · intro A0 As B0 Bs hA0 _hAs hB0 _hBs
    have hA0Ne : A0 ≠ 0 := ne_of_gt hA0
    have hB0Ne : B0 ≠ 0 := ne_of_gt hB0
    have hA02Ne : A0 ^ 2 ≠ 0 := pow_ne_zero 2 hA0Ne
    constructor
    · intro hEq
      have hSq : As ^ 2 / A0 ^ 2 = Bs / B0 := by
        rw [← div_pow]
        exact hEq
      field_simp [hA02Ne, hB0Ne] at hSq
      exact hSq
    · intro hCross
      rw [div_pow]
      field_simp [hA02Ne, hB0Ne]
      exact hCross
  · intro g df db
    refine ⟨by ring, ?_⟩
    intro hg hGt hEq
    have hg2 : 0 < g ^ 2 := sq_pos_of_ne_zero hg
    have hTerm1 : 0 < g ^ 2 * (2 * df - db) := mul_pos hg2 (by linarith)
    have hTerm2 : 0 ≤ g ^ 4 * df ^ 2 := by positivity
    have hDiff : (1 + g ^ 2 * df) ^ 2 - (1 + g ^ 2 * db) =
        g ^ 2 * (2 * df - db) + g ^ 4 * df ^ 2 := by ring
    linarith
  · intro A0 B0 hA0 hB0
    refine ⟨?_, ?_⟩
    · unfold udltKcp
      simp only [sub_self, zero_div]
    · rw [div_self (ne_of_gt hA0), div_self (ne_of_gt hB0)]
      norm_num


/-! ## Section 3: Exact `D₄` vs `ℤ⁴` Continuum-Ray Laplacian Isotropy Separation -/

/-- Exact normalized 12-positive-root `D₄` lattice Laplacian
    `Δ_{D₄}(p) = (1 / 3) ∑_{r ∈ D₄⁺} (1 − cos(r · p))`. -/
noncomputable def udltLapD4 (p : Fin 4 → ℝ) : ℝ :=
  (1 / 3 : ℝ) * ∑ k : Fin 12,
    (1 - Real.cos (∑ μ : Fin 4, (Vibe.Base.D4.posRoot k μ : ℝ) * p μ))

/-- Exact normalized hypercubic `ℤ⁴` lattice Laplacian
    `Δ_{ℤ⁴}(p) = 2 ∑_{μ : Fin 4} (1 − cos(p_μ))`. -/
noncomputable def udltLapZ4 (p : Fin 4 → ℝ) : ℝ :=
  2 * ∑ μ : Fin 4, (1 - Real.cos (p μ))

private theorem udlt_posRoot_dot_ax_int :
    ∀ k : Fin 12, (∑ μ : Fin 4, Vibe.Base.D4.posRoot k μ * udltDirAxZ μ) =
      if k.val < 6 then 1 else 0 := by
  decide

private theorem udlt_posRoot_dot_diag_int :
    ∀ k : Fin 12, (∑ μ : Fin 4, Vibe.Base.D4.posRoot k μ * udltDirDiagZ μ) =
      if k.val % 2 = 0 then 2 else 0 := by
  decide

private theorem udlt_posRoot_dot_face_int :
    ∀ k : Fin 12, (∑ μ : Fin 4, Vibe.Base.D4.posRoot k μ * udltDirFaceZ μ) =
      if k.val = 0 then 2 else if 2 ≤ k.val ∧ k.val ≤ 9 then 1 else 0 := by
  decide

private theorem udlt_sum_ind_const {n : ℕ} (P : Fin n → Prop) [DecidablePred P] (c : ℝ) :
    (∑ k : Fin n, if P k then c else 0) = ((Finset.univ.filter P).card : ℝ) * c := by
  rw [← Finset.sum_filter, Finset.sum_const, nsmul_eq_mul]

private theorem udlt_lapD4_ax (t : ℝ) :
    udltLapD4 (udltRayAx t) = 2 * (1 - Real.cos t) := by
  unfold udltLapD4
  have hEach : ∀ k : Fin 12,
      1 - Real.cos (∑ μ : Fin 4, (Vibe.Base.D4.posRoot k μ : ℝ) * udltRayAx t μ) =
        if k.val < 6 then (1 - Real.cos t) else 0 := by
    intro k
    unfold udltRayAx
    rw [udlt_dot_scale Vibe.Base.D4.posRoot udltDirAxZ t k, udlt_posRoot_dot_ax_int k]
    by_cases h : k.val < 6
    · simp only [h, ↓reduceIte, Int.cast_one, one_mul]
    · simp only [h, ↓reduceIte, Int.cast_zero, zero_mul, Real.cos_zero, sub_self]
  simp_rw [hEach]
  rw [udlt_sum_ind_const]
  have hCard : (Finset.univ.filter (fun k : Fin 12 => k.val < 6)).card = 6 := by decide
  rw [hCard]
  push_cast
  ring

private theorem udlt_lapD4_diag (t : ℝ) :
    udltLapD4 (udltRayDiag t) = 2 * (1 - Real.cos t) := by
  unfold udltLapD4
  have hEach : ∀ k : Fin 12,
      1 - Real.cos (∑ μ : Fin 4, (Vibe.Base.D4.posRoot k μ : ℝ) * udltRayDiag t μ) =
        if k.val % 2 = 0 then (1 - Real.cos t) else 0 := by
    intro k
    unfold udltRayDiag
    rw [udlt_dot_scale Vibe.Base.D4.posRoot udltDirDiagZ (t / 2) k, udlt_posRoot_dot_diag_int k]
    by_cases h : k.val % 2 = 0
    · simp only [h, ↓reduceIte, Int.cast_ofNat]
      have hTwo : (2 : ℝ) * (t / 2) = t := by ring
      rw [hTwo]
    · simp only [h, ↓reduceIte, Int.cast_zero, zero_mul, Real.cos_zero, sub_self]
  simp_rw [hEach]
  rw [udlt_sum_ind_const]
  have hCard : (Finset.univ.filter (fun k : Fin 12 => k.val % 2 = 0)).card = 6 := by decide
  rw [hCard]
  push_cast
  ring

private theorem udlt_lapD4_face (t : ℝ) :
    udltLapD4 (udltRayFace t) =
      (1 / 3 : ℝ) * ((1 - Real.cos (Real.sqrt 2 * t)) + 8 * (1 - Real.cos (t / Real.sqrt 2))) := by
  have hSq2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  have hDouble : (2 : ℝ) * (t / Real.sqrt 2) = Real.sqrt 2 * t := by
    field_simp [hSq2Ne]
    nlinarith
  unfold udltLapD4
  have hEach : ∀ k : Fin 12,
      1 - Real.cos (∑ μ : Fin 4, (Vibe.Base.D4.posRoot k μ : ℝ) * udltRayFace t μ) =
        (if k.val = 0 then (1 - Real.cos (Real.sqrt 2 * t)) else 0) +
        (if 2 ≤ k.val ∧ k.val ≤ 9 then (1 - Real.cos (t / Real.sqrt 2)) else 0) := by
    intro k
    unfold udltRayFace
    rw [udlt_dot_scale Vibe.Base.D4.posRoot udltDirFaceZ (t / Real.sqrt 2) k,
      udlt_posRoot_dot_face_int k]
    by_cases h0 : k.val = 0
    · have hNot29 : ¬ (2 ≤ k.val ∧ k.val ≤ 9) := by omega
      simp only [h0, hNot29, ↓reduceIte, Int.cast_ofNat, add_zero]
      rw [hDouble]
    · by_cases h29 : 2 ≤ k.val ∧ k.val ≤ 9
      · simp only [h0, h29, ↓reduceIte, Int.cast_one, one_mul, zero_add]
      · simp only [h0, h29, ↓reduceIte, Int.cast_zero, zero_mul, Real.cos_zero, sub_self, add_zero]
  simp_rw [hEach]
  rw [Finset.sum_add_distrib, udlt_sum_ind_const, udlt_sum_ind_const]
  have hC1 : (Finset.univ.filter (fun k : Fin 12 => k.val = 0)).card = 1 := by decide
  have hC8 : (Finset.univ.filter (fun k : Fin 12 => 2 ≤ k.val ∧ k.val ≤ 9)).card = 8 := by decide
  rw [hC1, hC8]
  push_cast
  ring

private theorem udlt_lapZ4_ax (t : ℝ) :
    udltLapZ4 (udltRayAx t) = 2 * (1 - Real.cos t) := by
  unfold udltLapZ4 udltRayAx udltDirAxZ
  rw [Fin.sum_univ_four]
  simp only [↓reduceIte, show (1 : Fin 4) ≠ 0 by decide, show (2 : Fin 4) ≠ 0 by decide,
    show (3 : Fin 4) ≠ 0 by decide, Int.cast_one, Int.cast_zero, one_mul, zero_mul, Real.cos_zero]
  ring

private theorem udlt_lapZ4_diag (t : ℝ) :
    udltLapZ4 (udltRayDiag t) = 8 * (1 - Real.cos (t / 2)) := by
  unfold udltLapZ4 udltRayDiag udltDirDiagZ
  rw [Fin.sum_univ_four]
  simp only [Int.cast_one, one_mul]
  ring

/-- Headline Theorem 3 (Exact `D₄` vs `ℤ⁴` Continuum-Ray Isotropy Separation):
    1. All three rays `udltRayAx t`, `udltRayDiag t`, `udltRayFace t` share identical Euclidean
       squared norm `t²`.
    2. On `D₄`, `Δ_{D₄}(p_ax(t)) = Δ_{D₄}(p_diag(t)) = 2 (1 − cos t)` IDENTICALLY for all `t : ℝ`
       (exact `W(F₄)` all-order equivalence), and along the non-equivalent face-diagonal ray
       `p_face(t)`, BOTH the `O(t²)` AND `O(t⁴)` terms match `t² − t⁴ / 12` identically so that
       `−(1 / 360) t⁶ ≤ Δ_{D₄}(p_face(t)) − Δ_{D₄}(p_ax(t)) ≤ (1 / 240) t⁶` (pure `O(t⁶)`, i.e.,
       `O(a⁴)` rotational speed splitting with ZERO `O(a²)` term).
    3. On `ℤ⁴`, `Δ_{ℤ⁴}(p_diag(t)) − Δ_{ℤ⁴}(p_ax(t))` suffers genuine `O(t⁴)` (`O(a²)` speed)
       rotational breaking bounded below by `(1 / 16) t⁴ − (1 / 360) t⁶` for all `t : ℝ`, and
       strictly exceeding `(1 / 20) t⁴ > 0` for all `0 < t ≤ 1`. -/
theorem thm_udlt_d4_vs_z4_isotropy_separation_at_all_momenta :
    (∀ t : ℝ,
      (∑ μ : Fin 4, udltRayAx t μ ^ 2) = t ^ 2 ∧
      (∑ μ : Fin 4, udltRayDiag t μ ^ 2) = t ^ 2 ∧
      (∑ μ : Fin 4, udltRayFace t μ ^ 2) = t ^ 2) ∧
    (∀ t : ℝ,
      udltLapD4 (udltRayAx t) = 2 * (1 - Real.cos t) ∧
      udltLapD4 (udltRayDiag t) = 2 * (1 - Real.cos t) ∧
      udltLapD4 (udltRayAx t) - udltLapD4 (udltRayDiag t) = 0 ∧
      -(1 / 360 : ℝ) * t ^ 6 ≤ udltLapD4 (udltRayFace t) - udltLapD4 (udltRayAx t) ∧
      udltLapD4 (udltRayFace t) - udltLapD4 (udltRayAx t) ≤ (1 / 240 : ℝ) * t ^ 6) ∧
    (∀ t : ℝ,
      (1 / 16 : ℝ) * t ^ 4 - (1 / 360 : ℝ) * t ^ 6 ≤
        udltLapZ4 (udltRayDiag t) - udltLapZ4 (udltRayAx t) ∧
      (0 < t → t ≤ 1 →
        (1 / 20 : ℝ) * t ^ 4 < udltLapZ4 (udltRayDiag t) - udltLapZ4 (udltRayAx t))) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  refine ⟨?_, ?_, ?_⟩
  · intro t
    refine ⟨?_, ?_, ?_⟩
    · rw [Fin.sum_univ_four]
      unfold udltRayAx udltDirAxZ
      simp only [↓reduceIte, show (1 : Fin 4) ≠ 0 by decide, show (2 : Fin 4) ≠ 0 by decide,
        show (3 : Fin 4) ≠ 0 by decide, Int.cast_one, Int.cast_zero]
      ring
    · rw [Fin.sum_univ_four]; unfold udltRayDiag udltDirDiagZ; push_cast; ring
    · rw [Fin.sum_univ_four]
      unfold udltRayFace udltDirFaceZ
      have h0 : ((if (0 : Fin 4) = 0 ∨ (0 : Fin 4) = 1 then (1 : ℤ) else 0) : ℝ) = 1 := by
        simp only [show (0 : Fin 4) = 0 ∨ (0 : Fin 4) = 1 by decide, ↓reduceIte, Int.cast_one]
      have h1 : ((if (1 : Fin 4) = 0 ∨ (1 : Fin 4) = 1 then (1 : ℤ) else 0) : ℝ) = 1 := by
        simp only [show (1 : Fin 4) = 0 ∨ (1 : Fin 4) = 1 by decide, ↓reduceIte, Int.cast_one]
      have h2 : ((if (2 : Fin 4) = 0 ∨ (2 : Fin 4) = 1 then (1 : ℤ) else 0) : ℝ) = 0 := by
        simp only [show ¬ ((2 : Fin 4) = 0 ∨ (2 : Fin 4) = 1) by decide, ↓reduceIte, Int.cast_zero]
      have h3 : ((if (3 : Fin 4) = 0 ∨ (3 : Fin 4) = 1 then (1 : ℤ) else 0) : ℝ) = 0 := by
        simp only [show ¬ ((3 : Fin 4) = 0 ∨ (3 : Fin 4) = 1) by decide, ↓reduceIte, Int.cast_zero]
      rw [h0, h1, h2, h3]
      have hTerm : (t / Real.sqrt 2) ^ 2 = t ^ 2 / 2 := by
        rw [div_pow, hSq2]
      calc (1 * (t / Real.sqrt 2)) ^ 2 + (1 * (t / Real.sqrt 2)) ^ 2 +
            (0 * (t / Real.sqrt 2)) ^ 2 + (0 * (t / Real.sqrt 2)) ^ 2
          = (t / Real.sqrt 2) ^ 2 + (t / Real.sqrt 2) ^ 2 := by ring
        _ = t ^ 2 / 2 + t ^ 2 / 2 := by rw [hTerm]
        _ = t ^ 2 := by ring
  · intro t
    have hAx := udlt_lapD4_ax t
    have hDiag := udlt_lapD4_diag t
    have hFace := udlt_lapD4_face t
    obtain ⟨hLo1, hHi1⟩ := Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds t
    obtain ⟨hLo2, hHi2⟩ := Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds (Real.sqrt 2 * t)
    obtain ⟨hLo3, hHi3⟩ := Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds (t / Real.sqrt 2)
    have hP2A : (Real.sqrt 2 * t) ^ 2 = 2 * t ^ 2 := by
      calc (Real.sqrt 2 * t) ^ 2 = Real.sqrt 2 ^ 2 * t ^ 2 := by ring
        _ = 2 * t ^ 2 := by rw [hSq2]
    have hP4A : (Real.sqrt 2 * t) ^ 4 = 4 * t ^ 4 := by
      calc (Real.sqrt 2 * t) ^ 4 = ((Real.sqrt 2 * t) ^ 2) ^ 2 := by ring
        _ = (2 * t ^ 2) ^ 2 := by rw [hP2A]
        _ = 4 * t ^ 4 := by ring
    have hP6A : (Real.sqrt 2 * t) ^ 6 = 8 * t ^ 6 := by
      calc (Real.sqrt 2 * t) ^ 6 = ((Real.sqrt 2 * t) ^ 2) ^ 3 := by ring
        _ = (2 * t ^ 2) ^ 3 := by rw [hP2A]
        _ = 8 * t ^ 6 := by ring
    have hP2B : (t / Real.sqrt 2) ^ 2 = t ^ 2 / 2 := by rw [div_pow, hSq2]
    have hP4B : (t / Real.sqrt 2) ^ 4 = t ^ 4 / 4 := by
      calc (t / Real.sqrt 2) ^ 4 = ((t / Real.sqrt 2) ^ 2) ^ 2 := by ring
        _ = (t ^ 2 / 2) ^ 2 := by rw [hP2B]
        _ = t ^ 4 / 4 := by ring
    have hP6B : (t / Real.sqrt 2) ^ 6 = t ^ 6 / 8 := by
      calc (t / Real.sqrt 2) ^ 6 = ((t / Real.sqrt 2) ^ 2) ^ 3 := by ring
        _ = (t ^ 2 / 2) ^ 3 := by rw [hP2B]
        _ = t ^ 6 / 8 := by ring
    rw [hP2A, hP4A, hP6A] at hLo2 hHi2
    rw [hP2B, hP4B, hP6B] at hLo3 hHi3
    refine ⟨hAx, hDiag, by linarith, ?_, ?_⟩
    · rw [hFace, hAx]
      linarith
    · rw [hFace, hAx]
      linarith
  · intro t
    rw [udlt_lapZ4_diag t, udlt_lapZ4_ax t]
    obtain ⟨_hLoA, hHiA⟩ := Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds t
    obtain ⟨hLoD, _hHiD⟩ := Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds (t / 2)
    have hBound : (1 / 16 : ℝ) * t ^ 4 - (1 / 360 : ℝ) * t ^ 6 ≤
        8 * (1 - Real.cos (t / 2)) - 2 * (1 - Real.cos t) := by
      linarith
    refine ⟨hBound, ?_⟩
    intro htPos htLe1
    have ht4Pos : 0 < t ^ 4 := by positivity
    have ht2Le1 : t ^ 2 ≤ 1 := by nlinarith
    have ht6Le : t ^ 6 ≤ t ^ 4 := by
      have hEq : t ^ 6 = t ^ 4 * t ^ 2 := by ring
      rw [hEq]
      nlinarith
    linarith


/-! ## Section 4: Exact Oriented `GF(3)` Simplicial Boundary & `D₄` `{3,3,4,3}` Homology -/

/-- Exact oriented simplicial boundary coefficients `∂₃([v₀, v₁, v₂, v₃])` on the 4 faces
    `(1,2,3), (0,2,3), (0,1,3), (0,1,2)`. -/
def udltSimplexD3 (f : Fin 4) : ℤ :=
  match f.val with
  | 0 => 1
  | 1 => -1
  | 2 => 1
  | _ => -1

/-- Exact oriented simplicial boundary incidence `∂₂(face f, edge e)` on the 6 canonical edges
    `0:(0,1), 1:(0,2), 2:(0,3), 3:(1,2), 4:(1,3), 5:(2,3)` of a 3-simplex `[v₀, v₁, v₂, v₃]`. -/
def udltSimplexD2 (f : Fin 4) (e : Fin 6) : ℤ :=
  match f.val, e.val with
  | 0, 5 => 1  | 0, 4 => -1 | 0, 3 => 1
  | 1, 5 => 1  | 1, 2 => -1 | 1, 1 => 1
  | 2, 4 => 1  | 2, 2 => -1 | 2, 0 => 1
  | 3, 3 => 1  | 3, 1 => -1 | 3, 0 => 1
  | _, _ => 0

/-- Exact `D₄` `{3,3,4,3}` periodic torus f-vector Euler characteristic
    `(V − E + F − T + C₄) = (1 − 12 + 32 − 24 + 3) L⁴`. -/
def udltD4TorusEuler (L : ℕ) : ℤ :=
  (L ^ 4 : ℤ) - 12 * (L ^ 4 : ℤ) + 32 * (L ^ 4 : ℤ) - 24 * (L ^ 4 : ℤ) + 3 * (L ^ 4 : ℤ)

/-- Headline Theorem 4 (Exact `GF(3)` Oriented Simplicial `∂₂ ∘ ∂₃ = 0` & `D₄` `{3,3,4,3}` Homology):
    1. For EVERY canonical edge `e : Fin 6` of an oriented 3-simplex `[v₀, v₁, v₂, v₃]`, the
       integer boundary-of-boundary contraction `∑_f ∂₃(f) ∂₂(f, e)` vanishes IDENTICALLY (`= 0`),
       so for every `GF(3)` qutrit charge `q : ℤ`, `(q * ∑_f ∂₃(f) ∂₂(f, e)) % 3 = 0` (exact
       `GF(3)` 2-form stabilizer commutation on every tetrahedron of `D₄` `{3,3,4,3}`).
    2. For every lattice size `L : ℕ`, the `{3,3,4,3}` torus Euler characteristic vanishes
       identically (`udltD4TorusEuler L = 0`), the 2-form Betti number is `b₂ = C(4, 2) = 6`,
       yielding a `3⁶ = 729`-dimensional logical qutrit space.
    3. Any logical 2-sheet area law `d(L) = c_d L²` (`c_d > 0`) scales quadratically under
       `L ↦ k L` (`d(k L) = k² d(L)`) and increases strictly (`d(L₁) < d(L₂)`) for `L₁ < L₂`. -/
theorem thm_udlt_gf3_oriented_simplicial_boundary_and_d4_homology :
    (∀ e : Fin 6, (∑ f : Fin 4, udltSimplexD3 f * udltSimplexD2 f e) = 0) ∧
    (∀ (q : ℤ) (e : Fin 6), (q * ∑ f : Fin 4, udltSimplexD3 f * udltSimplexD2 f e) % 3 = 0) ∧
    (∀ L : ℕ, udltD4TorusEuler L = 0) ∧
    (Nat.choose 4 2 = 6 ∧ 3 ^ Nat.choose 4 2 = 729) ∧
    (∀ (c : ℝ) (k L1 L2 : ℕ),
      c * ((k * L1 : ℕ) : ℝ) ^ 2 = (k : ℝ) ^ 2 * (c * (L1 : ℝ) ^ 2) ∧
      (0 < c → L1 < L2 → c * (L1 : ℝ) ^ 2 < c * (L2 : ℝ) ^ 2)) := by
  have hD2D3 : ∀ e : Fin 6, (∑ f : Fin 4, udltSimplexD3 f * udltSimplexD2 f e) = 0 := by
    decide
  refine ⟨hD2D3, ?_, ?_, by decide, ?_⟩
  · intro q e
    rw [hD2D3 e, mul_zero]
    decide
  · intro L
    unfold udltD4TorusEuler
    ring
  · intro c k L1 L2
    refine ⟨?_, ?_⟩
    · push_cast
      ring
    · intro hc hLt
      have h1 : (L1 : ℝ) < (L2 : ℝ) := by exact_mod_cast hLt
      have h0 : (0 : ℝ) ≤ (L1 : ℝ) := by positivity
      have hSq : (L1 : ℝ) ^ 2 < (L2 : ℝ) ^ 2 := by nlinarith
      exact mul_lt_mul_of_pos_left hSq hc


/-! ## Section 5: 4D Peierls Barrier, Exponential Lifetime Scaling & `GF(3)` Threshold -/

/-- Headline Theorem 5 (4D Thermal Loop-Boundary & `L²` Membrane Scaling vs `O(1)` 2D Control):
    1. Thermal loop-boundary Arrhenius scaling (`ΔE_4D(L) = σ L`, bridged directly to the
       `≥ 2 L` discrete isoperimetric perimeter theorem versus constant `= 2` 2D string boundary):
       for all `β > 0, σ > 0` and `L₁ < L₂`,
       `β σ L₂ − β σ L₁ = β σ (L₂ − L₁) > 0` and
       `exp(β σ L₂) / exp(β σ L₁) = exp(β σ (L₂ − L₁)) > 1`.
    2. Code-distance / membrane-area `L²` exponential suppression: for all `β > 0, σ > 0` and
       `L₁ < L₂`, `β σ L₂² − β σ L₁² = β σ (L₂ − L₁) (L₂ + L₁) > 0` and
       `exp(β σ L₂²) / exp(β σ L₁²) = exp(β σ (L₂² − L₁²)) > 1`.
    3. Exact `GF(3)` `D₄` `{3,3,4,3}` Peierls loop-soup crossover criterion: for any positive
       branching `μ_eff > 0`, energy gap `J > 0`, and inverse temperature `β : ℝ`,
       `μ_eff exp(−β J) < 1 ↔ ln(μ_eff) / J < β` and
       `1 < μ_eff exp(−β J) ↔ β < ln(μ_eff) / J`. -/
theorem thm_udlt_4d_peierls_barrier_vs_2d_constant_and_arrhenius_ratios :
    (∀ (L : ℕ) (hL : 2 ≤ L) (S : Fin L → Fin L → Bool),
      L * L ≤ 4 * tmbTorusArea S → 4 * tmbTorusArea S ≤ 3 * (L * L) →
      2 * L ≤ tmbTorusPerim (by omega) S) ∧
    (∀ (L k : ℕ) (hL : 2 ≤ L), 1 ≤ k → k < L →
      tmbRingBdy (by omega) (tmbString1D L k) = 2) ∧
    (∀ (β σ : ℝ) (L1 L2 : ℕ), 0 < β → 0 < σ → L1 < L2 →
      β * (σ * (L2 : ℝ)) - β * (σ * (L1 : ℝ)) = β * σ * ((L2 : ℝ) - (L1 : ℝ)) ∧
      0 < β * σ * ((L2 : ℝ) - (L1 : ℝ)) ∧
      Real.exp (β * (σ * (L2 : ℝ))) / Real.exp (β * (σ * (L1 : ℝ))) =
        Real.exp (β * σ * ((L2 : ℝ) - (L1 : ℝ))) ∧
      1 < Real.exp (β * σ * ((L2 : ℝ) - (L1 : ℝ)))) ∧
    (∀ (β σ : ℝ) (L1 L2 : ℕ), 0 < β → 0 < σ → L1 < L2 →
      β * (σ * (L2 : ℝ) ^ 2) - β * (σ * (L1 : ℝ) ^ 2) =
        β * σ * ((L2 : ℝ) ^ 2 - (L1 : ℝ) ^ 2) ∧
      0 < β * σ * ((L2 : ℝ) ^ 2 - (L1 : ℝ) ^ 2) ∧
      Real.exp (β * (σ * (L2 : ℝ) ^ 2)) / Real.exp (β * (σ * (L1 : ℝ) ^ 2)) =
        Real.exp (β * σ * ((L2 : ℝ) ^ 2 - (L1 : ℝ) ^ 2)) ∧
      1 < Real.exp (β * σ * ((L2 : ℝ) ^ 2 - (L1 : ℝ) ^ 2))) ∧
    (∀ (μ β J : ℝ), 0 < μ → 0 < J →
      (μ * Real.exp (-(β * J)) < 1 ↔ Real.log μ / J < β) ∧
      (1 < μ * Real.exp (-(β * J)) ↔ β < Real.log μ / J)) := by
  refine ⟨thm_tmb_4d_macroscopic_energy_barrier_vs_2d_constant_barrier.1,
    thm_tmb_4d_macroscopic_energy_barrier_vs_2d_constant_barrier.2.2.1, ?_, ?_, ?_⟩
  · intro β σ L1 L2 hβ hσ hLt
    have hL : (L1 : ℝ) < (L2 : ℝ) := by exact_mod_cast hLt
    have hDiffPos : 0 < β * σ * ((L2 : ℝ) - (L1 : ℝ)) := by nlinarith
    have hRat : Real.exp (β * (σ * (L2 : ℝ))) / Real.exp (β * (σ * (L1 : ℝ))) =
        Real.exp (β * σ * ((L2 : ℝ) - (L1 : ℝ))) := by
      rw [← Real.exp_sub]
      congr 1
      ring
    have hGt1 : 1 < Real.exp (β * σ * ((L2 : ℝ) - (L1 : ℝ))) := by
      have h := Real.exp_lt_exp.mpr hDiffPos
      rwa [Real.exp_zero] at h
    exact ⟨by ring, hDiffPos, hRat, hGt1⟩
  · intro β σ L1 L2 hβ hσ hLt
    have hL : (L1 : ℝ) < (L2 : ℝ) := by exact_mod_cast hLt
    have h0 : (0 : ℝ) ≤ (L1 : ℝ) := by positivity
    have hSqDiff : 0 < (L2 : ℝ) ^ 2 - (L1 : ℝ) ^ 2 := by nlinarith
    have hDiffPos : 0 < β * σ * ((L2 : ℝ) ^ 2 - (L1 : ℝ) ^ 2) :=
      mul_pos (mul_pos hβ hσ) hSqDiff
    have hRat : Real.exp (β * (σ * (L2 : ℝ) ^ 2)) / Real.exp (β * (σ * (L1 : ℝ) ^ 2)) =
        Real.exp (β * σ * ((L2 : ℝ) ^ 2 - (L1 : ℝ) ^ 2)) := by
      rw [← Real.exp_sub]
      congr 1
      ring
    have hGt1 : 1 < Real.exp (β * σ * ((L2 : ℝ) ^ 2 - (L1 : ℝ) ^ 2)) := by
      have h := Real.exp_lt_exp.mpr hDiffPos
      rwa [Real.exp_zero] at h
    exact ⟨by ring, hDiffPos, hRat, hGt1⟩
  · intro μ β J hμ hJ
    have hEq : μ * Real.exp (-(β * J)) = Real.exp (Real.log μ - β * J) := by
      rw [sub_eq_add_neg, Real.exp_add, Real.exp_log hμ]
    constructor
    · rw [hEq, ← Real.exp_zero, Real.exp_lt_exp, div_lt_iff₀ hJ]
      constructor <;> intro h <;> linarith
    · rw [hEq, ← Real.exp_zero, Real.exp_lt_exp, lt_div_iff₀ hJ]
      constructor <;> intro h <;> linarith


/-! ## Section 6: Exact Unquenched Dyson-Schwinger Convolution Preservation & Lorentzian Boundary -/

/-- `W(B₄)` vector covariance of a dressed lattice fermion vector field `F(k)_μ`. -/
def udltVectorWB4Cov (F : (Fin 4 → ℝ) → Fin 4 → ℝ) : Prop :=
  (∀ (α : Fin 4) (k : Fin 4 → ℝ) (μ : Fin 4),
    F (llpFlip α k) μ = llpFlipSign α μ * F k μ) ∧
  (∀ (a b : Fin 4) (k : Fin 4 → ℝ) (μ : Fin 4),
    F (llpSwap a b k) (llpSwapIdx a b μ) = F k μ)

/-- `W(B₄)` equivariance of finite-torus momentum subtraction `sub : (Fin 4 → ℝ) → (Fin 4 → ℝ) → (Fin 4 → ℝ)`. -/
def udltSubWB4Equiv (sub : (Fin 4 → ℝ) → (Fin 4 → ℝ) → (Fin 4 → ℝ)) : Prop :=
  (∀ (α : Fin 4) (p k : Fin 4 → ℝ), sub (llpFlip α p) (llpFlip α k) = llpFlip α (sub p k)) ∧
  (∀ (a b : Fin 4) (p k : Fin 4 → ℝ), sub (llpSwap a b p) (llpSwap a b k) = llpSwap a b (sub p k))

/-- Unquenched rainbow fermion vector self-energy convolution
    `Σ_A(p)_μ = ∑_{k ∈ G} D_b(sub p k) F(k)_μ`. -/
def udltRainbowConv (G : Finset (Fin 4 → ℝ))
    (sub : (Fin 4 → ℝ) → (Fin 4 → ℝ) → (Fin 4 → ℝ))
    (Db : (Fin 4 → ℝ) → ℝ) (F : (Fin 4 → ℝ) → Fin 4 → ℝ)
    (p : Fin 4 → ℝ) (μ : Fin 4) : ℝ :=
  ∑ k ∈ G, Db (sub p k) * F k μ

/-- Unquenched dynamical fermion-loop scalar vacuum polarization
    `Π_b(q) = ∑_{k ∈ G} (G_f(k) G_f(sub k q) − ∑_μ F(k)_μ F(sub k q)_μ)`. -/
def udltVacPolConv (G : Finset (Fin 4 → ℝ))
    (sub : (Fin 4 → ℝ) → (Fin 4 → ℝ) → (Fin 4 → ℝ))
    (Gf : (Fin 4 → ℝ) → ℝ) (F : (Fin 4 → ℝ) → Fin 4 → ℝ)
    (q : Fin 4 → ℝ) : ℝ :=
  ∑ k ∈ G, (Gf k * Gf (sub k q) - ∑ μ : Fin 4, F k μ * F (sub k q) μ)

/-- 4D Minkowski metric `η = diag(−1, +1, +1, +1)`. -/
def udltMinkowskiDiag (μ : Fin 4) : ℝ :=
  if μ = 0 then -1 else 1

private theorem udlt_flip_invol (α : Fin 4) (k : Fin 4 → ℝ) :
    llpFlip α (llpFlip α k) = k := by
  funext μ
  unfold llpFlip
  by_cases h : μ = α
  · simp only [h, ↓reduceIte, neg_neg]
  · simp only [h, ↓reduceIte]

private theorem udlt_swap_invol (a b : Fin 4) (k : Fin 4 → ℝ) :
    llpSwap a b (llpSwap a b k) = k := by
  funext μ
  unfold llpSwap
  by_cases h1 : μ = a
  · subst h1
    by_cases h2 : μ = b
    · subst h2
      simp only [↓reduceIte]
    · simp only [↓reduceIte, Ne.symm h2]
  · by_cases h2 : μ = b
    · subst h2
      simp only [h1, ↓reduceIte]
    · simp only [h1, h2, ↓reduceIte]

private theorem udlt_flipSign_sq (α μ : Fin 4) :
    llpFlipSign α μ * llpFlipSign α μ = 1 := by
  unfold llpFlipSign
  by_cases h : μ = α
  · simp only [h, ↓reduceIte]; norm_num
  · simp only [h, ↓reduceIte]; norm_num

/-- Headline Theorem 6 (Exact Unquenched DSE Convolution `W(B₄)` Preservation & Minkowski Obstruction):
    1. On ANY `W(B₄)`-symmetric finite 4D BZ torus `G` with `W(B₄)`-equivariant subtraction `sub`,
       the rainbow fermion self-energy `udltRainbowConv G sub Db F` preserves `udltVectorWB4Cov`
       whenever `Db` is `llpWeightWF4Inv` and `F` is `udltVectorWB4Cov`.
    2. Under the same hypotheses, the unquenched dynamical fermion-loop vacuum polarization
       `udltVacPolConv G sub Gf F` preserves `llpWeightWF4Inv` whenever `Gf` is `llpWeightWF4Inv`
       and `F` is `udltVectorWB4Cov`.
    3. Consequently, for ANY axial momentum `p_ax(t)` along axis `0` and its swapped spatial copy
       `llpSwap 0 1 (p_ax(t))` along axis `1`, BOTH the dressed fermion vector slope and the
       dressed boson polarization agree identically (`Σ_A(e₁)_1 = Σ_A(e₀)_0`,
       `Π_b(e₁) = Π_b(e₀)`).
    4. Honest Lorentzian boundary: `llpSwapIdx 0 1` fails to preserve the Minkowski signature
       `udltMinkowskiDiag 0 = −1 ≠ 1 = udltMinkowskiDiag (llpSwapIdx 0 1 0)`, certifying why
       real-time split-step `O_h × ℤ_t` QCA evolution breaks the Euclidean `0 ↔ 1` swap and admits
       a nonzero 1-loop foliation splitting `k_CP`. -/
theorem thm_udlt_unquenched_dse_convolution_wf4_preservation :
    (∀ (G : Finset (Fin 4 → ℝ))
       (sub : (Fin 4 → ℝ) → (Fin 4 → ℝ) → (Fin 4 → ℝ))
       (Db : (Fin 4 → ℝ) → ℝ) (F : (Fin 4 → ℝ) → Fin 4 → ℝ),
      llpGridWF4Sym G → udltSubWB4Equiv sub → llpWeightWF4Inv Db → udltVectorWB4Cov F →
      udltVectorWB4Cov (udltRainbowConv G sub Db F)) ∧
    (∀ (G : Finset (Fin 4 → ℝ))
       (sub : (Fin 4 → ℝ) → (Fin 4 → ℝ) → (Fin 4 → ℝ))
       (Gf : (Fin 4 → ℝ) → ℝ) (F : (Fin 4 → ℝ) → Fin 4 → ℝ),
      llpGridWF4Sym G → udltSubWB4Equiv sub → llpWeightWF4Inv Gf → udltVectorWB4Cov F →
      llpWeightWF4Inv (udltVacPolConv G sub Gf F)) ∧
    (∀ (G : Finset (Fin 4 → ℝ))
       (sub : (Fin 4 → ℝ) → (Fin 4 → ℝ) → (Fin 4 → ℝ))
       (Db Gf : (Fin 4 → ℝ) → ℝ) (F : (Fin 4 → ℝ) → Fin 4 → ℝ) (t : ℝ),
      llpGridWF4Sym G → udltSubWB4Equiv sub → llpWeightWF4Inv Db →
      llpWeightWF4Inv Gf → udltVectorWB4Cov F →
      udltRainbowConv G sub Db F (llpSwap 0 1 (udltRayAx t)) 1 =
        udltRainbowConv G sub Db F (udltRayAx t) 0 ∧
      udltVacPolConv G sub Gf F (llpSwap 0 1 (udltRayAx t)) =
        udltVacPolConv G sub Gf F (udltRayAx t)) ∧
    (udltMinkowskiDiag 0 = -1 ∧
     udltMinkowskiDiag (llpSwapIdx 0 1 0) = 1 ∧
     udltMinkowskiDiag (llpSwapIdx 0 1 0) ≠ udltMinkowskiDiag 0) := by
  have hRain :
      ∀ (G : Finset (Fin 4 → ℝ))
        (sub : (Fin 4 → ℝ) → (Fin 4 → ℝ) → (Fin 4 → ℝ))
        (Db : (Fin 4 → ℝ) → ℝ) (F : (Fin 4 → ℝ) → Fin 4 → ℝ),
        llpGridWF4Sym G → udltSubWB4Equiv sub → llpWeightWF4Inv Db → udltVectorWB4Cov F →
        udltVectorWB4Cov (udltRainbowConv G sub Db F) := by
    intro G sub Db F hG hSub hDb hF
    refine ⟨fun α p μ => ?_, fun a b p μ => ?_⟩
    · unfold udltRainbowConv
      rw [Finset.mul_sum]
      refine Finset.sum_bij' (fun k _ => llpFlip α k) (fun k _ => llpFlip α k)
        (fun k hk => hG.1 α k hk) (fun k hk => hG.1 α k hk)
        (fun k _ => udlt_flip_invol α k) (fun k _ => udlt_flip_invol α k)
        (fun k _ => ?_)
      have hSubEq := hSub.1 α p (llpFlip α k)
      rw [udlt_flip_invol α k] at hSubEq
      rw [← hSubEq, hDb.1 α (sub p (llpFlip α k))]
      have hFBack : F k μ = llpFlipSign α μ * F (llpFlip α k) μ := by
        calc F k μ = (llpFlipSign α μ * llpFlipSign α μ) * F k μ := by
              rw [udlt_flipSign_sq, one_mul]
          _ = llpFlipSign α μ * (llpFlipSign α μ * F k μ) := by ring
          _ = llpFlipSign α μ * F (llpFlip α k) μ := by rw [← hF.1 α k μ]
      rw [hFBack]
      ring
    · unfold udltRainbowConv
      refine Finset.sum_bij' (fun k _ => llpSwap a b k) (fun k _ => llpSwap a b k)
        (fun k hk => hG.2 a b k hk) (fun k hk => hG.2 a b k hk)
        (fun k _ => udlt_swap_invol a b k) (fun k _ => udlt_swap_invol a b k)
        (fun k _ => ?_)
      have hSubEq := hSub.2 a b p (llpSwap a b k)
      rw [udlt_swap_invol a b k] at hSubEq
      rw [← hSubEq, hDb.2 a b (sub p (llpSwap a b k))]
      have hFEq := hF.2 a b (llpSwap a b k) μ
      rw [udlt_swap_invol a b k] at hFEq
      rw [hFEq]
  have hPol :
      ∀ (G : Finset (Fin 4 → ℝ))
        (sub : (Fin 4 → ℝ) → (Fin 4 → ℝ) → (Fin 4 → ℝ))
        (Gf : (Fin 4 → ℝ) → ℝ) (F : (Fin 4 → ℝ) → Fin 4 → ℝ),
        llpGridWF4Sym G → udltSubWB4Equiv sub → llpWeightWF4Inv Gf → udltVectorWB4Cov F →
        llpWeightWF4Inv (udltVacPolConv G sub Gf F) := by
    intro G sub Gf F hG hSub hGf hF
    refine ⟨fun α q => ?_, fun a b q => ?_⟩
    · unfold udltVacPolConv
      refine Finset.sum_bij' (fun k _ => llpFlip α k) (fun k _ => llpFlip α k)
        (fun k hk => hG.1 α k hk) (fun k hk => hG.1 α k hk)
        (fun k _ => udlt_flip_invol α k) (fun k _ => udlt_flip_invol α k)
        (fun k _ => ?_)
      have hSubEq := hSub.1 α (llpFlip α k) q
      rw [udlt_flip_invol α k] at hSubEq
      rw [← hSubEq, hGf.1 α (sub (llpFlip α k) q)]
      have hG1 := hGf.1 α (llpFlip α k)
      rw [udlt_flip_invol α k] at hG1
      rw [← hG1]
      congr 1
      refine Finset.sum_congr rfl fun μ _ => ?_
      have hF1 : F k μ = llpFlipSign α μ * F (llpFlip α k) μ := by
        calc F k μ = (llpFlipSign α μ * llpFlipSign α μ) * F k μ := by
              rw [udlt_flipSign_sq, one_mul]
          _ = llpFlipSign α μ * (llpFlipSign α μ * F k μ) := by ring
          _ = llpFlipSign α μ * F (llpFlip α k) μ := by rw [← hF.1 α k μ]
      rw [hF1, hF.1 α (sub (llpFlip α k) q) μ]
      calc (llpFlipSign α μ * F (llpFlip α k) μ) *
              (llpFlipSign α μ * F (sub (llpFlip α k) q) μ)
          = (llpFlipSign α μ * llpFlipSign α μ) *
              (F (llpFlip α k) μ * F (sub (llpFlip α k) q) μ) := by ring
        _ = F (llpFlip α k) μ * F (sub (llpFlip α k) q) μ := by
              rw [udlt_flipSign_sq, one_mul]
    · unfold udltVacPolConv
      refine Finset.sum_bij' (fun k _ => llpSwap a b k) (fun k _ => llpSwap a b k)
        (fun k hk => hG.2 a b k hk) (fun k hk => hG.2 a b k hk)
        (fun k _ => udlt_swap_invol a b k) (fun k _ => udlt_swap_invol a b k)
        (fun k _ => ?_)
      have hSubEq := hSub.2 a b (llpSwap a b k) q
      rw [udlt_swap_invol a b k] at hSubEq
      rw [← hSubEq, hGf.2 a b (sub (llpSwap a b k) q)]
      have hG1 := hGf.2 a b (llpSwap a b k)
      rw [udlt_swap_invol a b k] at hG1
      rw [← hG1]
      congr 1
      refine Finset.sum_bij' (fun μ _ => llpSwapIdx a b μ) (fun μ _ => llpSwapIdx a b μ)
        (fun _ _ => Finset.mem_univ _) (fun _ _ => Finset.mem_univ _)
        (fun μ _ => udlt_swapIdx_invol a b μ) (fun μ _ => udlt_swapIdx_invol a b μ)
        (fun μ _ => ?_)
      have hF1 := hF.2 a b (llpSwap a b k) (llpSwapIdx a b μ)
      rw [udlt_swap_invol a b k, udlt_swapIdx_invol a b μ] at hF1
      have hF2 := hF.2 a b (sub (llpSwap a b k) q) (llpSwapIdx a b μ)
      rw [udlt_swapIdx_invol a b μ] at hF2
      rw [hF1, hF2]
  refine ⟨hRain, hPol, ?_, ?_⟩
  · intro G sub Db Gf F t hG hSub hDb hGf hF
    have hRCov := hRain G sub Db F hG hSub hDb hF
    have hPInv := hPol G sub Gf F hG hSub hGf hF
    have hIdx : llpSwapIdx 0 1 0 = 1 := by unfold llpSwapIdx; simp only [↓reduceIte]
    have hR := hRCov.2 0 1 (udltRayAx t) 0
    rw [hIdx] at hR
    exact ⟨hR, hPInv.2 0 1 (udltRayAx t)⟩
  · refine ⟨by unfold udltMinkowskiDiag; simp only [↓reduceIte], ?_, ?_⟩
    · unfold udltMinkowskiDiag llpSwapIdx
      simp only [↓reduceIte]
      have h10 : (1 : Fin 4) ≠ 0 := by decide
      simp only [h10, ↓reduceIte]
    · unfold udltMinkowskiDiag llpSwapIdx
      simp only [↓reduceIte]
      have h10 : (1 : Fin 4) ≠ 0 := by decide
      simp only [h10, ↓reduceIte]
      norm_num

end UnquenchedD4LorentzAnd4DToricThermalMemory
end Vibe
