import Vibe.InducedUVAndQualia
import Vibe.QualiaIndependence
import Vibe.FreeWillArchitectures3434
import Vibe.CompactonArcClosureAndFiniteDensityBareU
import Vibe.CuspGrowth
import Vibe.Base.D4Roots
import Mathlib.Data.Rat.Defs
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Logic.Equiv.Defs
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.FinCases

/-!
# Vibe Theory: Reversible Specious Present, `ℝ⁸_qual` Sensory Orbits, `Q = 0` Neutral-Fiber Attractors, Bare-`U` Compilation Obstruction, and `W(F₄)`-Invariant Agency Gate

Lean `4.35.0` + Mathlib `v4.35.0` formalization establishing four unconditional headline theorems:

1. **`thm_spqa_reversible_specious_present_temporal_binding`**:
   Constructs an explicit reversible `W`-beat shift-register retention trace `T_W` (`W = m + 1`)
   coupled bijectively to the hyperbolic open sink carrying evicted `x_{W-1}`:
   (a) proves exact two-sided bijectivity (`Function.Bijective`) and exact permutation-matrix
       unitarity `Mᵀ * M = 1 ∧ M * Mᵀ = 1` with zero information erasure,
   (b) proves exact `W`-beat simultaneous decodability inside ONE single present-beat snapshot
       (`spqaDecode k (spqaRunTrace inputs init (t + 1)) = inputs (t - k.val)` for all `k ≤ t`),
       paired with `{3,4,3,4}` radial open-sink capacity `18 ^ D ≤ cuspShell D`,
   (c) proves the exact Markov / no-trace negative control (`W = 1`): two distinct temporal
       histories `(a, c)` vs `(b, c)` (`a ≠ b`) collide identically at `W = 1` yet remain strictly
       separable at every `W ≥ 2`.

2. **`thm_spqa_r8_quality_subspace_opponent_and_consonance_orbits`**:
   Works directly inside the `8`-dimensional traceless quality subspace `ℝ⁸_qual ⊂ ℝ[𝔽₃²]`
   orthogonal to `ℝ_val` (`V(v) = 0`):
   (a) constructs two mutually orthogonal opponent-color axes `e_RG, e_BY ∈ ℝ⁸_qual` with exact
       equal squared norm `6`, generating a discrete/continuous hue circle with exact `V = 0`,
       exact `C`-odd hue inversion, exact `C`-even saturation norm `6 (c² + s²)`, and order-4
       `90°` cyclic hue rotation,
   (b) constructs an orthogonal harmonic consonance/roughness axis `e_harm ∈ ℝ⁸_qual` (`‖e_harm‖² = 4`)
       orthogonal to both `e_RG` and `e_BY`, proving exact multi-sensory Pythagorean separation
       `‖c e_RG + s e_BY + h e_harm‖² = 6 (c² + s²) + 4 h²` at exact neutral valence `V = 0`,
   (c) explicitly preserves `Vibe.QualiaIndependence.AxiomE` (structural geometry does not deduce
       first-person felt character without the calibrated bridge postulate).

3. **`thm_spqa_neutral_fiber_structured_attractor_separation`**:
   Works inside the exact `Q = 0` charge-neutral fiber of a `24`-slot `D₄` dock (exact ternary
   fiber cardinality `27,948,336,381` out of `3²⁴ = 282,429,536,481`):
   constructs four explicitly distinct `Q = 0` ternary organizational motifs (`motifAlternating`,
   `motifCalm`, `motifClustered`, `motifBanded`), proves all four share identical `Q = 0` yet are
   strictly separated by the `W(F₄)`-invariant `60°` nearest-neighbor frustration observable
   `E_frust` (`-64 < 0 < 48 < 64`), and proves exact invariance of both `Q` and `E_frust` under
   every `D₄` inner-product-preserving symmetry `g : Fin 24 ≃ Fin 24` (covering all `1,152`
   elements of `W(F₄)`).

4. **`thm_spqa_bare_u_compilation_obstruction_and_observer_independent_gate`**:
   (a) bridges `CompactonArcClosureAndFiniteDensityBareU`'s `ℤ₂²¹⁶` bare-`U` line-parity rigidity
       to prove that compiling single-excitation cross-line agency routing circuits strictly requires
       at least one line-parity-breaking cross-channel coupler (`C_mix` or link-controlled gate)
       beyond 0-link bare `U`,
   (b) defines the observer-independent dynamical coherence gate
       `IsCoherentBubbleGate(bInt, eExt, pMin, ρ) := (eExt < bInt) ∧ (pMin ≤ Tr(ρ²))`,
       proves exact invariance under all orthogonal / `W(F₄)` / site-relabeling symmetries
       `ρ ↦ U ρ Uᵀ` (`Uᵀ U = 1`), proves strict `false` evaluation (`|F| = 1`, vacuum invariance)
       on neutral vacuum `V₁`, maximally mixed thermal baths, and decohered mixed bubbles, and
       proves strict `true` evaluation (`|F(B)| ≥ 2`, genuine `LibertarianBranching`) on autonomous
       laminar pure bubbles.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `unsafe`, zero `implemented_by`,
zero `open Classical`.
-/

set_option autoImplicit false

namespace Vibe
namespace SpeciousPresentQualiaAndAgencyGate3434

open Matrix

/-! ## Section 1: Reversible `W`-Beat Specious-Present Temporal Binding -/

/-- Push a fresh boundary input `u` into a `W = m + 1` retention buffer, shifting slots right by 1. -/
def spqaPushBuf {α : Type} {m : ℕ} (u : α) (buf : Fin (m + 1) → α) : Fin (m + 1) → α :=
  fun k => if h : k.val = 0 then u else buf ⟨k.val - 1, by omega⟩

/-- Exact inverse shift restoring the buffer from `(buf', uOut)` where `uOut` was evicted to the sink. -/
def spqaPopBuf {α : Type} {m : ℕ} (buf : Fin (m + 1) → α) (uOut : α) : Fin (m + 1) → α :=
  fun k => if h : k.val < m then buf ⟨k.val + 1, by omega⟩ else uOut

/-- Single reversible beat of the `W = m + 1` specious-present shift register coupled bijectively
    to the hyperbolic open sink: `(u_in, buf) ↦ (buf[m], spqaPushBuf u_in buf)`. -/
def spqaShiftStep {α : Type} (m : ℕ) (st : α × (Fin (m + 1) → α)) :
    α × (Fin (m + 1) → α) :=
  (st.2 ⟨m, by omega⟩, spqaPushBuf st.1 st.2)

/-- Exact two-sided inverse of `spqaShiftStep` restoring `(u_in, buf)` from `(u_out, buf')`. -/
def spqaShiftStepInv {α : Type} (m : ℕ) (st : α × (Fin (m + 1) → α)) :
    α × (Fin (m + 1) → α) :=
  (st.2 ⟨0, by omega⟩, spqaPopBuf st.2 st.1)

/-- Concrete `W = 2` ternary shift-register endomorphism on `Fin 3 × (Fin 3 × Fin 3)` (`27` states)
    for explicit permutation-matrix unitarity verification. -/
def spqaShift2Ternary (st : Fin 3 × (Fin 3 × Fin 3)) : Fin 3 × (Fin 3 × Fin 3) :=
  (st.2.2, (st.1, st.2.1))

def spqaShift2TernaryInv (st : Fin 3 × (Fin 3 × Fin 3)) : Fin 3 × (Fin 3 × Fin 3) :=
  (st.2.1, (st.2.2, st.1))

/-- Exact `27 × 27` permutation matrix of the `W = 2` reversible specious-present step over `ℚ`. -/
def spqaShift2Mat :
    Matrix (Fin 3 × (Fin 3 × Fin 3)) (Fin 3 × (Fin 3 × Fin 3)) ℚ :=
  FreeWillArchitectures3434.fwaPermMat spqaShift2Ternary

/-- Iterated retention trace `spqaRunTrace inputs init t` after ingesting `inputs 0, ..., inputs (t - 1)`. -/
def spqaRunTrace {α : Type} {m : ℕ} (inputs : ℕ → α) (init : Fin (m + 1) → α) :
    ℕ → (Fin (m + 1) → α)
  | 0 => init
  | t + 1 => spqaPushBuf (inputs t) (spqaRunTrace inputs init t)

/-- Instantaneous single-snapshot lookback decoder reading lag `k` (`0 ≤ k < W`) from one present state. -/
def spqaDecode {α : Type} {m : ℕ} (k : Fin (m + 1)) (snap : Fin (m + 1) → α) : α :=
  snap k

private theorem spqaShiftStep_left_inv {α : Type} (m : ℕ)
    (st : α × (Fin (m + 1) → α)) :
    spqaShiftStepInv m (spqaShiftStep m st) = st := by
  rcases st with ⟨u, buf⟩
  apply Prod.ext
  · dsimp only [spqaShiftStep, spqaShiftStepInv, spqaPushBuf]
    simp
  · funext k
    dsimp only [spqaShiftStep, spqaShiftStepInv, spqaPushBuf, spqaPopBuf]
    by_cases hk : k.val < m
    · simp only [hk, ↓reduceDIte]
      have hne : ¬ (k.val + 1 = 0) := Nat.succ_ne_zero k.val
      simp only [hne, ↓reduceDIte]
      exact congrArg buf (Fin.ext (by dsimp only; omega))
    · simp only [hk, ↓reduceDIte]
      have hkLt := k.isLt
      exact congrArg buf (Fin.ext (by change m = k.val; omega))

private theorem spqaShiftStep_right_inv {α : Type} (m : ℕ)
    (st : α × (Fin (m + 1) → α)) :
    spqaShiftStep m (spqaShiftStepInv m st) = st := by
  rcases st with ⟨uOut, buf⟩
  apply Prod.ext
  · dsimp only [spqaShiftStep, spqaShiftStepInv, spqaPopBuf]
    simp
  · funext k
    dsimp only [spqaShiftStep, spqaShiftStepInv, spqaPushBuf, spqaPopBuf]
    by_cases h0 : k.val = 0
    · simp only [h0, ↓reduceDIte]
      congr 1
      apply Fin.ext
      exact h0.symm
    · simp only [h0, ↓reduceDIte]
      have hkLt := k.isLt
      have hlt : k.val - 1 < m := by omega
      simp only [hlt, ↓reduceDIte]
      congr 1
      apply Fin.ext
      dsimp only
      omega

private theorem spqa_permMat_unitary {σ : Type} [Fintype σ] [DecidableEq σ]
    {R : Type} [CommRing R] (f g : σ → σ)
    (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x) :
    (FreeWillArchitectures3434.fwaPermMat (R := R) f)ᵀ *
      FreeWillArchitectures3434.fwaPermMat f = 1 ∧
    FreeWillArchitectures3434.fwaPermMat (R := R) f *
      (FreeWillArchitectures3434.fwaPermMat f)ᵀ = 1 := by
  constructor
  · ext i j
    rw [Matrix.mul_apply, Finset.sum_eq_single (f i)]
    · simp only [Matrix.transpose_apply, FreeWillArchitectures3434.fwaPermMat, Matrix.of_apply,
        ↓reduceIte, one_mul, Matrix.one_apply]
      by_cases hij : i = j
      · subst hij; simp only [↓reduceIte]
      · have hne : f i ≠ f j := fun h => hij (by have h' := congrArg g h; rwa [hL, hL] at h')
        simp only [hij, hne, ↓reduceIte]
    · intro k _ hk
      simp only [Matrix.transpose_apply, FreeWillArchitectures3434.fwaPermMat, Matrix.of_apply,
        hk, ↓reduceIte, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ (f i)) h
  · ext i j
    rw [Matrix.mul_apply, Finset.sum_eq_single (g i)]
    · simp only [Matrix.transpose_apply, FreeWillArchitectures3434.fwaPermMat, Matrix.of_apply,
        hR i, ↓reduceIte, one_mul, Matrix.one_apply]
      by_cases hij : i = j
      · subst hij; simp only [↓reduceIte]
      · have hji : j ≠ i := Ne.symm hij
        simp only [hij, hji, ↓reduceIte]
    · intro k _ hk
      have hne : i ≠ f k := fun h =>
        hk (by have h' := congrArg g h; rw [hL] at h'; exact h'.symm)
      simp only [FreeWillArchitectures3434.fwaPermMat, Matrix.of_apply, hne, ↓reduceIte, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ (g i)) h

private theorem spqaRunTrace_decode_exact {α : Type} {m : ℕ}
    (inputs : ℕ → α) (init : Fin (m + 1) → α) :
    ∀ (t : ℕ) (k : Fin (m + 1)), k.val ≤ t →
      spqaDecode k (spqaRunTrace inputs init (t + 1)) = inputs (t - k.val) := by
  intro t
  induction t with
  | zero =>
    intro k hk
    have hk0 : k.val = 0 := by omega
    simp only [spqaDecode, spqaRunTrace, spqaPushBuf, hk0, ↓reduceDIte, Nat.sub_zero]
  | succ t' ih =>
    intro k hk
    change spqaPushBuf (inputs (t' + 1)) (spqaRunTrace inputs init (t' + 1)) k = inputs (t' + 1 - k.val)
    unfold spqaPushBuf
    by_cases hk0 : k.val = 0
    · simp only [hk0, ↓reduceDIte, Nat.sub_zero]
    · simp only [hk0, ↓reduceDIte]
      have hkLt := k.isLt
      have hlt : k.val - 1 < m + 1 := by omega
      have hle : k.val - 1 ≤ t' := by omega
      have hSub := ih ⟨k.val - 1, hlt⟩ hle
      have hArith : t' - (k.val - 1) = (t' + 1) - k.val := by omega
      unfold spqaDecode at hSub
      rw [hSub, hArith]

/-- Headline Theorem 1 (Reversible `W`-Beat Specious-Present Temporal Binding & `W = 1` Control):
    1. Exact two-sided bijectivity (`Function.Bijective`) and exact inverse of `spqaShiftStep` for
       every retention width `W = m + 1` and every dock alphabet `α`, plus exact two-sided
       permutation-matrix unitarity `spqaShift2Matᵀ * spqaShift2Mat = 1 ∧ spqaShift2Mat * spqaShift2Matᵀ = 1`
       and `{3,4,3,4}` hyperbolic open-sink radial capacity `18 ^ D ≤ cuspShell D`.
    2. Exact `W`-beat simultaneous decodability inside ONE present-beat snapshot: for every `t : ℕ`
       and every lag `k : Fin (m + 1)` with `k.val ≤ t`,
       `spqaDecode k (spqaRunTrace inputs init (t + 1)) = inputs (t - k.val)`.
    3. Exact Markov / no-trace negative control (`W = 1` vs `W ≥ 2`): for any alphabet `α` and any
       two distinct past stimuli `a ≠ b` followed by `c`, the `W = 1` snapshots collide identically
       (forcing every snapshot decoder `dec` to fail to separate the two histories), whereas for
       every `W = m + 2 ≥ 2`, lag `k = 1` decodes `a` and `b` exactly and strictly separates the
       present snapshots. -/
theorem thm_spqa_reversible_specious_present_temporal_binding :
    (∀ {α : Type} (m : ℕ),
      (∀ st, spqaShiftStepInv (α := α) m (spqaShiftStep m st) = st) ∧
      (∀ st, spqaShiftStep (α := α) m (spqaShiftStepInv m st) = st) ∧
      Function.Bijective (spqaShiftStep (α := α) m)) ∧
    (spqaShift2Matᵀ * spqaShift2Mat = 1 ∧ spqaShift2Mat * spqaShift2Matᵀ = 1) ∧
    (∀ D : ℕ, 18 ^ D ≤ cuspShell D) ∧
    (∀ {α : Type} {m : ℕ} (inputs : ℕ → α) (init : Fin (m + 1) → α)
      (t : ℕ) (k : Fin (m + 1)), k.val ≤ t →
      spqaDecode k (spqaRunTrace inputs init (t + 1)) = inputs (t - k.val)) ∧
    (∀ {α : Type} (a b c : α), a ≠ b →
      let histA : ℕ → α := fun t => if t = 0 then a else c
      let histB : ℕ → α := fun t => if t = 0 then b else c
      (∀ (init1 : Fin 1 → α),
        spqaRunTrace histA init1 2 = spqaRunTrace histB init1 2 ∧
        ∀ (dec : (Fin 1 → α) → α),
          dec (spqaRunTrace histA init1 2) = dec (spqaRunTrace histB init1 2)) ∧
      (∀ (m : ℕ) (initW : Fin (m + 2) → α),
        spqaDecode ⟨1, by omega⟩ (spqaRunTrace histA initW 2) = a ∧
        spqaDecode ⟨1, by omega⟩ (spqaRunTrace histB initW 2) = b ∧
        spqaRunTrace histA initW 2 ≠ spqaRunTrace histB initW 2)) := by
  refine ⟨?_, ?_, thm_unconditional_cusp_shell_exp,
    fun inputs init t k hk => spqaRunTrace_decode_exact inputs init t k hk, ?_⟩
  · intro α m
    refine ⟨spqaShiftStep_left_inv m, spqaShiftStep_right_inv m, ?_, ?_⟩
    · intro x y h
      have hInv := congrArg (spqaShiftStepInv m) h
      rwa [spqaShiftStep_left_inv, spqaShiftStep_left_inv] at hInv
    · intro y
      exact ⟨spqaShiftStepInv m y, spqaShiftStep_right_inv m y⟩
  · exact spqa_permMat_unitary spqaShift2Ternary spqaShift2TernaryInv
      (fun ⟨u, b0, b1⟩ => rfl) (fun ⟨u, b0, b1⟩ => rfl)
  · intro α a b c hNe histA histB
    refine ⟨?_, ?_⟩
    · intro init1
      have hEq : spqaRunTrace histA init1 2 = spqaRunTrace histB init1 2 := by
        funext k
        have hk0 : k.val = 0 := by omega
        simp only [spqaRunTrace, spqaPushBuf, hk0, ↓reduceDIte, histA, histB]
        simp
      exact ⟨hEq, fun dec => congrArg dec hEq⟩
    · intro m initW
      have hA : spqaDecode ⟨1, by omega⟩ (spqaRunTrace histA initW 2) = a := by
        have h := spqaRunTrace_decode_exact histA initW 1 ⟨1, by omega⟩ (le_refl 1)
        simpa [histA] using h
      have hB : spqaDecode ⟨1, by omega⟩ (spqaRunTrace histB initW 2) = b := by
        have h := spqaRunTrace_decode_exact histB initW 1 ⟨1, by omega⟩ (le_refl 1)
        simpa [histB] using h
      refine ⟨hA, hB, ?_⟩
      intro hEq
      have hDec := congrArg (spqaDecode ⟨1, by omega⟩) hEq
      rw [hA, hB] at hDec
      exact hNe hDec


/-! ## Section 2: `ℝ⁸_qual` Opponent-Color Hue Circle & Harmonic Consonance Orbits -/

/-- Opponent red-green axis `e_RG ∈ ℝ⁸_qual` (`iqQualiaBasis 1`, norm² = 6, valence = 0). -/
def spqaERG : Fin 9 → ℝ :=
  InducedUVAndQualia.iqQualiaBasis ⟨1, by decide⟩

/-- Opponent blue-yellow axis `e_BY ∈ ℝ⁸_qual` (`iqQualiaBasis 3`, norm² = 6, valence = 0). -/
def spqaEBY : Fin 9 → ℝ :=
  InducedUVAndQualia.iqQualiaBasis ⟨3, by decide⟩

/-- Orthogonal harmonic consonance / roughness axis `e_harm ∈ ℝ⁸_qual` (`iqQualiaBasis 4`, norm² = 4). -/
def spqaEHarm : Fin 9 → ℝ :=
  InducedUVAndQualia.iqQualiaBasis ⟨4, by decide⟩

/-- Hue-circle vector `c * e_RG + s * e_BY` inside `ℝ⁸_qual`. -/
def spqaHueVec (c s : ℝ) : Fin 9 → ℝ :=
  fun i => c * spqaERG i + s * spqaEBY i

/-- `90°` cyclic discrete hue rotation `(c, s) ↦ (-s, c)` on the opponent-color plane. -/
def spqaHueRot90 (c s : ℝ) : Fin 9 → ℝ :=
  spqaHueVec (-s) c

/-- Joint multi-sensory neutral-valence state `c * e_RG + s * e_BY + h * e_harm ∈ ℝ⁸_qual`. -/
def spqaMultiSensoryVec (c s h : ℝ) : Fin 9 → ℝ :=
  fun i => c * spqaERG i + s * spqaEBY i + h * spqaEHarm i

private theorem spqa_qualia_axis_norms_int :
    (∑ i : Fin 9, (InducedUVAndQualia.iqQualiaBasisInt ⟨1, by decide⟩ i) ^ 2 = 6) ∧
    (∑ i : Fin 9, (InducedUVAndQualia.iqQualiaBasisInt ⟨3, by decide⟩ i) ^ 2 = 6) ∧
    (∑ i : Fin 9, (InducedUVAndQualia.iqQualiaBasisInt ⟨4, by decide⟩ i) ^ 2 = 4) := by
  decide

private theorem spqa_axis_norm_eRG :
    InducedUVAndQualia.iqInner spqaERG spqaERG = 6 := by
  have hInt := congrArg (Int.cast : ℤ → ℝ) spqa_qualia_axis_norms_int.1
  simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat] at hInt
  unfold InducedUVAndQualia.iqInner spqaERG InducedUVAndQualia.iqQualiaBasis
  calc ∑ i : Fin 9, (InducedUVAndQualia.iqQualiaBasisInt ⟨1, by decide⟩ i : ℝ) *
        (InducedUVAndQualia.iqQualiaBasisInt ⟨1, by decide⟩ i : ℝ)
      = ∑ i : Fin 9, (InducedUVAndQualia.iqQualiaBasisInt ⟨1, by decide⟩ i : ℝ) ^ 2 :=
        Finset.sum_congr rfl fun i _ => by ring
    _ = 6 := hInt

private theorem spqa_axis_norm_eBY :
    InducedUVAndQualia.iqInner spqaEBY spqaEBY = 6 := by
  have hInt := congrArg (Int.cast : ℤ → ℝ) spqa_qualia_axis_norms_int.2.1
  simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat] at hInt
  unfold InducedUVAndQualia.iqInner spqaEBY InducedUVAndQualia.iqQualiaBasis
  calc ∑ i : Fin 9, (InducedUVAndQualia.iqQualiaBasisInt ⟨3, by decide⟩ i : ℝ) *
        (InducedUVAndQualia.iqQualiaBasisInt ⟨3, by decide⟩ i : ℝ)
      = ∑ i : Fin 9, (InducedUVAndQualia.iqQualiaBasisInt ⟨3, by decide⟩ i : ℝ) ^ 2 :=
        Finset.sum_congr rfl fun i _ => by ring
    _ = 6 := hInt

private theorem spqa_axis_norm_eHarm :
    InducedUVAndQualia.iqInner spqaEHarm spqaEHarm = 4 := by
  have hInt := congrArg (Int.cast : ℤ → ℝ) spqa_qualia_axis_norms_int.2.2
  simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat] at hInt
  unfold InducedUVAndQualia.iqInner spqaEHarm InducedUVAndQualia.iqQualiaBasis
  calc ∑ i : Fin 9, (InducedUVAndQualia.iqQualiaBasisInt ⟨4, by decide⟩ i : ℝ) *
        (InducedUVAndQualia.iqQualiaBasisInt ⟨4, by decide⟩ i : ℝ)
      = ∑ i : Fin 9, (InducedUVAndQualia.iqQualiaBasisInt ⟨4, by decide⟩ i : ℝ) ^ 2 :=
        Finset.sum_congr rfl fun i _ => by ring
    _ = 4 := hInt

private theorem spqa_axis_sum_zero (a : Fin 9) (ha : a ≠ 0) :
    ∑ i : Fin 9, InducedUVAndQualia.iqQualiaBasis a i = 0 :=
  InducedUVAndQualia.thm_iq_z9_qualia_orthogonal_decomposition.1.2.2.1 a ha

private theorem spqa_axis_orth (a b : Fin 9) (hab : a ≠ b) :
    InducedUVAndQualia.iqInner
      (InducedUVAndQualia.iqQualiaBasis a) (InducedUVAndQualia.iqQualiaBasis b) = 0 :=
  InducedUVAndQualia.thm_iq_z9_qualia_orthogonal_decomposition.1.2.2.2.1 a b hab

private theorem spqa_multi_valence_zero (c s h : ℝ) :
    InducedUVAndQualia.iqValenceMean (spqaMultiSensoryVec c s h) = 0 := by
  unfold InducedUVAndQualia.iqValenceMean spqaMultiSensoryVec spqaERG spqaEBY spqaEHarm
  rw [Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum,
    ← Finset.mul_sum]
  rw [spqa_axis_sum_zero ⟨1, by decide⟩ (by decide),
    spqa_axis_sum_zero ⟨3, by decide⟩ (by decide),
    spqa_axis_sum_zero ⟨4, by decide⟩ (by decide)]
  ring

private theorem spqa_multi_norm_sq (c s h : ℝ) :
    InducedUVAndQualia.iqInner (spqaMultiSensoryVec c s h) (spqaMultiSensoryVec c s h) =
      6 * (c ^ 2 + s ^ 2) + 4 * h ^ 2 := by
  have h13 : InducedUVAndQualia.iqInner spqaERG spqaEBY = 0 :=
    spqa_axis_orth ⟨1, by decide⟩ ⟨3, by decide⟩ (by decide)
  have h14 : InducedUVAndQualia.iqInner spqaERG spqaEHarm = 0 :=
    spqa_axis_orth ⟨1, by decide⟩ ⟨4, by decide⟩ (by decide)
  have h34 : InducedUVAndQualia.iqInner spqaEBY spqaEHarm = 0 :=
    spqa_axis_orth ⟨3, by decide⟩ ⟨4, by decide⟩ (by decide)
  unfold InducedUVAndQualia.iqInner at h13 h14 h34 ⊢
  unfold spqaMultiSensoryVec
  have hExpand :
      ∑ i : Fin 9, (c * spqaERG i + s * spqaEBY i + h * spqaEHarm i) *
        (c * spqaERG i + s * spqaEBY i + h * spqaEHarm i) =
      c ^ 2 * (∑ i : Fin 9, spqaERG i * spqaERG i) +
      s ^ 2 * (∑ i : Fin 9, spqaEBY i * spqaEBY i) +
      h ^ 2 * (∑ i : Fin 9, spqaEHarm i * spqaEHarm i) +
      (2 * c * s) * (∑ i : Fin 9, spqaERG i * spqaEBY i) +
      (2 * c * h) * (∑ i : Fin 9, spqaERG i * spqaEHarm i) +
      (2 * s * h) * (∑ i : Fin 9, spqaEBY i * spqaEHarm i) := by
    simp only [Finset.mul_sum, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    ring
  rw [hExpand, h13, h14, h34]
  have hn1 : ∑ i : Fin 9, spqaERG i * spqaERG i = 6 := spqa_axis_norm_eRG
  have hn3 : ∑ i : Fin 9, spqaEBY i * spqaEBY i = 6 := spqa_axis_norm_eBY
  have hn4 : ∑ i : Fin 9, spqaEHarm i * spqaEHarm i = 4 := spqa_axis_norm_eHarm
  rw [hn1, hn3, hn4]
  ring

/-- Headline Theorem 2 (`ℝ⁸_qual` Opponent-Color & Harmonic Consonance Orbits + `AxiomE` Boundary):
    1. Opponent-color axes `e_RG, e_BY ∈ ℝ⁸_qual` have zero net macro valence (`V = 0`), exact
       mutual orthogonality `⟨e_RG, e_BY⟩ = 0`, and equal positive squared norm `6 > 0`.
    2. Every hue-circle state `spqaHueVec c s = c e_RG + s e_BY` lies strictly inside `ℝ⁸_qual`
       (`V = 0`, `iqQualityPart = id`), obeys exact `C`-odd antipodal hue inversion
       `iqCFlip (spqaHueVec c s) = spqaHueVec (-c) (-s)`, exact `C`-even saturation norm
       `‖iqCFlip v‖² = ‖v‖² = 6 (c² + s²)`, and `90°` hue rotation invariance.
    3. Orthogonal harmonic consonance/roughness axis `e_harm ∈ ℝ⁸_qual` (`‖e_harm‖² = 4 > 0`,
       `V = 0`, `⟨e_RG, e_harm⟩ = ⟨e_BY, e_harm⟩ = 0`) embeds orthogonally in the remaining 6D
       subspace with exact multi-sensory neutral-valence Pythagorean split
       `‖c e_RG + s e_BY + h e_harm‖² = 6 (c² + s²) + 4 h²`.
    4. Explicitly preserves `QualiaIndependence.AxiomE`: third-person isomorphism-invariant
       theories cannot distinguish `M_pos`, `M_inv`, and `M_null`, while adjoining `AxiomE`
       uniquely fixes `Q = M_pos.Q`. -/
theorem thm_spqa_r8_quality_subspace_opponent_and_consonance_orbits :
    (InducedUVAndQualia.iqValenceMean spqaERG = 0 ∧
     InducedUVAndQualia.iqValenceMean spqaEBY = 0 ∧
     InducedUVAndQualia.iqInner spqaERG spqaEBY = 0 ∧
     InducedUVAndQualia.iqInner spqaERG spqaERG = 6 ∧
     InducedUVAndQualia.iqInner spqaEBY spqaEBY = 6) ∧
    (∀ c s : ℝ,
      InducedUVAndQualia.iqValenceMean (spqaHueVec c s) = 0 ∧
      InducedUVAndQualia.iqQualityPart (spqaHueVec c s) = spqaHueVec c s ∧
      InducedUVAndQualia.iqCFlip (spqaHueVec c s) = spqaHueVec (-c) (-s) ∧
      InducedUVAndQualia.iqInner (spqaHueVec c s) (spqaHueVec c s) = 6 * (c ^ 2 + s ^ 2) ∧
      InducedUVAndQualia.iqInner (InducedUVAndQualia.iqCFlip (spqaHueVec c s))
        (InducedUVAndQualia.iqCFlip (spqaHueVec c s)) =
        InducedUVAndQualia.iqInner (spqaHueVec c s) (spqaHueVec c s) ∧
      InducedUVAndQualia.iqInner (spqaHueRot90 c s) (spqaHueRot90 c s) = 6 * (c ^ 2 + s ^ 2)) ∧
    (InducedUVAndQualia.iqValenceMean spqaEHarm = 0 ∧
     InducedUVAndQualia.iqInner spqaERG spqaEHarm = 0 ∧
     InducedUVAndQualia.iqInner spqaEBY spqaEHarm = 0 ∧
     InducedUVAndQualia.iqInner spqaEHarm spqaEHarm = 4 ∧
     (∀ c s h : ℝ,
       InducedUVAndQualia.iqValenceMean (spqaMultiSensoryVec c s h) = 0 ∧
       InducedUVAndQualia.iqQualityPart (spqaMultiSensoryVec c s h) = spqaMultiSensoryVec c s h ∧
       InducedUVAndQualia.iqInner (spqaMultiSensoryVec c s h) (spqaMultiSensoryVec c s h) =
         6 * (c ^ 2 + s ^ 2) + 4 * h ^ 2)) ∧
    ((∀ Φ : QualiaIndependence.ExperientialModel → Prop,
        QualiaIndependence.IsThirdPersonPhysical Φ →
        (Φ QualiaIndependence.M_pos ↔ Φ QualiaIndependence.M_inv) ∧
        (Φ QualiaIndependence.M_pos ↔ Φ QualiaIndependence.M_null)) ∧
     (∀ Q : QualiaIndependence.canonPhys.State → ℝ,
        QualiaIndependence.AxiomE QualiaIndependence.canonPhys QualiaIndependence.canonQPos Q ↔
          Q = QualiaIndependence.M_pos.Q)) := by
  have hHueEq : ∀ c s : ℝ, spqaHueVec c s = spqaMultiSensoryVec c s 0 := by
    intro c s; funext i; unfold spqaHueVec spqaMultiSensoryVec; ring
  refine ⟨⟨?_, ?_, spqa_axis_orth ⟨1, by decide⟩ ⟨3, by decide⟩ (by decide),
      spqa_axis_norm_eRG, spqa_axis_norm_eBY⟩,
    ?_, ⟨?_, spqa_axis_orth ⟨1, by decide⟩ ⟨4, by decide⟩ (by decide),
      spqa_axis_orth ⟨3, by decide⟩ ⟨4, by decide⟩ (by decide),
      spqa_axis_norm_eHarm, ?_⟩, ⟨?_, ?_⟩⟩
  · have h := spqa_multi_valence_zero 1 0 0
    have heq : spqaMultiSensoryVec 1 0 0 = spqaERG := by
      funext i; unfold spqaMultiSensoryVec; ring
    rwa [heq] at h
  · have h := spqa_multi_valence_zero 0 1 0
    have heq : spqaMultiSensoryVec 0 1 0 = spqaEBY := by
      funext i; unfold spqaMultiSensoryVec; ring
    rwa [heq] at h
  · intro c s
    have hVal : InducedUVAndQualia.iqValenceMean (spqaHueVec c s) = 0 := by
      rw [hHueEq]; exact spqa_multi_valence_zero c s 0
    have hQual : InducedUVAndQualia.iqQualityPart (spqaHueVec c s) = spqaHueVec c s := by
      funext i; unfold InducedUVAndQualia.iqQualityPart; rw [hVal]; ring
    have hFlip : InducedUVAndQualia.iqCFlip (spqaHueVec c s) = spqaHueVec (-c) (-s) := by
      funext i; unfold InducedUVAndQualia.iqCFlip spqaHueVec; ring
    have hNorm : InducedUVAndQualia.iqInner (spqaHueVec c s) (spqaHueVec c s) =
        6 * (c ^ 2 + s ^ 2) := by
      rw [hHueEq, spqa_multi_norm_sq]; ring
    have hFlipNorm :
        InducedUVAndQualia.iqInner (InducedUVAndQualia.iqCFlip (spqaHueVec c s))
          (InducedUVAndQualia.iqCFlip (spqaHueVec c s)) =
        InducedUVAndQualia.iqInner (spqaHueVec c s) (spqaHueVec c s) := by
      rw [hFlip, hNorm, hHueEq (-c) (-s), spqa_multi_norm_sq]; ring
    have hRotNorm :
        InducedUVAndQualia.iqInner (spqaHueRot90 c s) (spqaHueRot90 c s) =
        6 * (c ^ 2 + s ^ 2) := by
      unfold spqaHueRot90
      rw [hHueEq (-s) c, spqa_multi_norm_sq]; ring
    exact ⟨hVal, hQual, hFlip, hNorm, hFlipNorm, hRotNorm⟩
  · have h := spqa_multi_valence_zero 0 0 1
    have heq : spqaMultiSensoryVec 0 0 1 = spqaEHarm := by
      funext i; unfold spqaMultiSensoryVec; ring
    rwa [heq] at h
  · intro c s h
    have hVal := spqa_multi_valence_zero c s h
    have hQual : InducedUVAndQualia.iqQualityPart (spqaMultiSensoryVec c s h) =
        spqaMultiSensoryVec c s h := by
      funext i; unfold InducedUVAndQualia.iqQualityPart; rw [hVal]; ring
    exact ⟨hVal, hQual, spqa_multi_norm_sq c s h⟩
  · intro Φ hPhys
    have h := QualiaIndependence.thm_qi_hard_problem_independence_theorem.2 Φ hPhys
    exact ⟨h.1, h.2.1⟩
  · exact QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration.2.2.2.2.2.2


/-! ## Section 3: `24`-Slot `Q = 0` Neutral-Fiber Organizational Motifs & `E_frust` Separation -/

/-- Exact integer dot product `r_a · r_b` of two `D₄` roots from `Vibe.Base.D4.root24`. -/
def spqaD4Dot (a b : Fin 24) : ℤ :=
  Vibe.Base.D4.root24 a 0 * Vibe.Base.D4.root24 b 0 +
  Vibe.Base.D4.root24 a 1 * Vibe.Base.D4.root24 b 1 +
  Vibe.Base.D4.root24 a 2 * Vibe.Base.D4.root24 b 2 +
  Vibe.Base.D4.root24 a 3 * Vibe.Base.D4.root24 b 3

/-- Boolean indicator for ordered `60°` nearest-neighbor pairs in the `24`-cell (`r_a · r_b = 1`). -/
def spqaIs60Pair (a b : Fin 24) : Bool :=
  decide (spqaD4Dot a b = 1)

/-- Ternary dock predicate `t_a ∈ {-1, 0, +1}` for all `24` slots. -/
def spqaIsTernary (t : Fin 24 → ℤ) : Prop :=
  ∀ a : Fin 24, t a = -1 ∨ t a = 0 ∨ t a = 1

/-- Net dock charge `Q(t) = ∑_{a=0}^{23} t_a`. -/
def spqaDockCharge (t : Fin 24 → ℤ) : ℤ :=
  ∑ a : Fin 24, t a

/-- `W(F₄)`-invariant `60°` nearest-neighbor correlation / frustration observable
    `E_frust(t) = ∑_{60° pairs (a, b)} t_a t_b`. -/
def spqaDockFrust (t : Fin 24 → ℤ) : ℤ :=
  ∑ a : Fin 24, ∑ b : Fin 24, if spqaIs60Pair a b then t a * t b else 0

/-- Polynomial convolution step multiplying by `(1 + x + x²)` to compute exact ternary charge counts. -/
def spqaTrinomialStep (prev : List ℕ) : List ℕ :=
  let a := prev ++ [0, 0]
  let b := 0 :: prev ++ [0]
  let c := 0 :: 0 :: prev
  (a.zip (b.zip c)).map fun (x, (y, z)) => x + y + z

/-- Exact dynamic programming distribution of `Q(t) = ∑_{a=0}^{n-1} t_a` across `{-1, 0, +1}^n`. -/
def spqaTrinomialRow : ℕ → List ℕ
  | 0 => [1]
  | n + 1 => spqaTrinomialStep (spqaTrinomialRow n)

/-- Exact cardinality of the `Q = 0` neutral fiber on an `n`-slot ternary dock (`27,948,336,381` at `n = 24`). -/
def spqaNeutralFiberCard (n : ℕ) : ℕ :=
  (spqaTrinomialRow n).getD n 0

/-- Motif 1 (Alternating Frustrated, `Q = 0`, `E_frust = -64`):
    `+1` on independent 8-set `I₁ = {0..3, 20..23}`, `-1` on `I₂ = {4..7, 16..19}`, `0` on `I₃`. -/
def motifAlternating (a : Fin 24) : ℤ :=
  if a.val < 4 ∨ 20 ≤ a.val then 1
  else if (4 ≤ a.val ∧ a.val < 8) ∨ (16 ≤ a.val ∧ a.val < 20) then -1
  else 0

/-- Motif 2 (Calm Neutral Vacuum, `Q = 0`, `E_frust = 0`): all `24` slots identically `0`. -/
def motifCalm (_ : Fin 24) : ℤ :=
  0

/-- Motif 3 (Clustered Coherent, `Q = 0`, `E_frust = +48`):
    `+1` on the `x₀ = +1` octahedron (`6` roots), `-1` on `x₀ = -1` (`6` roots), `0` on equator. -/
def motifClustered (a : Fin 24) : ℤ :=
  Vibe.Base.D4.root24 a 0

/-- Motif 4 (Banded Polarized, `Q = 0`, `E_frust = +64`):
    `+1` on the `12` lexicographically positive `D₄` roots, `-1` on their `12` negatives. -/
def motifBanded (a : Fin 24) : ℤ :=
  let r0 := Vibe.Base.D4.root24 a 0
  let r1 := Vibe.Base.D4.root24 a 1
  let r2 := Vibe.Base.D4.root24 a 2
  let r3 := Vibe.Base.D4.root24 a 3
  let firstNz := if r0 ≠ 0 then r0 else if r1 ≠ 0 then r1 else if r2 ≠ 0 then r2 else r3
  if 0 < firstNz then 1 else -1

private theorem spqa_fiber_counts_24 :
    spqaNeutralFiberCard 24 = 27948336381 ∧
    (spqaTrinomialRow 24).foldl (· + ·) 0 = 3 ^ 24 := by
  decide

private theorem spqa_motifs_ternary_and_charge :
    spqaIsTernary motifAlternating ∧ spqaDockCharge motifAlternating = 0 ∧
    spqaIsTernary motifCalm ∧ spqaDockCharge motifCalm = 0 ∧
    spqaIsTernary motifClustered ∧ spqaDockCharge motifClustered = 0 ∧
    spqaIsTernary motifBanded ∧ spqaDockCharge motifBanded = 0 := by
  unfold spqaIsTernary
  decide

private theorem spqa_motifs_frust_values :
    spqaDockFrust motifAlternating = -64 ∧
    spqaDockFrust motifCalm = 0 ∧
    spqaDockFrust motifClustered = 48 ∧
    spqaDockFrust motifBanded = 64 := by
  decide

private theorem spqa_wf4_invariance (g : Fin 24 ≃ Fin 24)
    (hg : ∀ a b : Fin 24, spqaD4Dot (g a) (g b) = spqaD4Dot a b) (t : Fin 24 → ℤ) :
    spqaDockCharge (fun a => t (g a)) = spqaDockCharge t ∧
    spqaDockFrust (fun a => t (g a)) = spqaDockFrust t := by
  constructor
  · exact Fintype.sum_equiv g (fun a => t (g a)) t fun _ => rfl
  · unfold spqaDockFrust
    have hPair : ∀ a b : Fin 24, spqaIs60Pair (g a) (g b) = spqaIs60Pair a b := by
      intro a b
      unfold spqaIs60Pair
      rw [hg a b]
    have hInner : ∀ a : Fin 24,
        (∑ b : Fin 24, if spqaIs60Pair a b then t (g a) * t (g b) else 0) =
        (∑ b : Fin 24, if spqaIs60Pair (g a) b then t (g a) * t b else 0) := by
      intro a
      refine Fintype.sum_equiv g
        (fun b => if spqaIs60Pair a b then t (g a) * t (g b) else 0)
        (fun b => if spqaIs60Pair (g a) b then t (g a) * t b else 0) ?_
      intro b
      rw [hPair a b]
    calc ∑ a : Fin 24, ∑ b : Fin 24, (if spqaIs60Pair a b then t (g a) * t (g b) else 0)
        = ∑ a : Fin 24, ∑ b : Fin 24, (if spqaIs60Pair (g a) b then t (g a) * t b else 0) :=
          Finset.sum_congr rfl fun a _ => hInner a
      _ = ∑ a : Fin 24, ∑ b : Fin 24, (if spqaIs60Pair a b then t a * t b else 0) :=
          Fintype.sum_equiv g
            (fun a => ∑ b : Fin 24, if spqaIs60Pair (g a) b then t (g a) * t b else 0)
            (fun a => ∑ b : Fin 24, if spqaIs60Pair a b then t a * t b else 0)
            fun _ => rfl

/-- Headline Theorem 3 (`Q = 0` Neutral-Fiber Structured Attractor Separation & `W(F₄)` Invariance):
    1. Exact `24`-slot ternary neutral-fiber cardinality `27,948,336,381` out of `3²⁴` total states.
    2. All four organizational motifs (`motifAlternating`, `motifCalm`, `motifClustered`,
       `motifBanded`) are valid ternary dock states inside the identical `Q = 0` neutral fiber.
    3. Exact strict separation under the `60°` nearest-neighbor frustration observable `E_frust`:
       `E_frust(motifAlternating) = -64 < E_frust(motifCalm) = 0 < E_frust(motifClustered) = 48 < E_frust(motifBanded) = 64`.
    4. Exact universal `W(F₄)` symmetry invariance (`Q(t ∘ g) = Q(t)` and `E_frust(t ∘ g) = E_frust(t)`
       for every `D₄` dot-product-preserving symmetry `g : Fin 24 ≃ Fin 24`) and exact `C`-even
       frustration invariance (`E_frust(-t) = E_frust(t)` while `Q(-t) = -Q(t)`). -/
theorem thm_spqa_neutral_fiber_structured_attractor_separation :
    (spqaNeutralFiberCard 24 = 27948336381 ∧
     (spqaTrinomialRow 24).foldl (· + ·) 0 = 3 ^ 24) ∧
    (spqaIsTernary motifAlternating ∧ spqaDockCharge motifAlternating = 0 ∧
     spqaIsTernary motifCalm ∧ spqaDockCharge motifCalm = 0 ∧
     spqaIsTernary motifClustered ∧ spqaDockCharge motifClustered = 0 ∧
     spqaIsTernary motifBanded ∧ spqaDockCharge motifBanded = 0) ∧
    (spqaDockFrust motifAlternating = -64 ∧
     spqaDockFrust motifCalm = 0 ∧
     spqaDockFrust motifClustered = 48 ∧
     spqaDockFrust motifBanded = 64 ∧
     spqaDockFrust motifAlternating < spqaDockFrust motifCalm ∧
     spqaDockFrust motifCalm < spqaDockFrust motifClustered ∧
     spqaDockFrust motifClustered < spqaDockFrust motifBanded) ∧
    ((∀ (g : Fin 24 ≃ Fin 24), (∀ a b : Fin 24, spqaD4Dot (g a) (g b) = spqaD4Dot a b) →
        ∀ t : Fin 24 → ℤ,
          spqaDockCharge (fun a => t (g a)) = spqaDockCharge t ∧
          spqaDockFrust (fun a => t (g a)) = spqaDockFrust t) ∧
     (∀ t : Fin 24 → ℤ,
        spqaDockCharge (fun a => -t a) = -spqaDockCharge t ∧
        spqaDockFrust (fun a => -t a) = spqaDockFrust t)) := by
  refine ⟨spqa_fiber_counts_24, spqa_motifs_ternary_and_charge, ?_, ⟨spqa_wf4_invariance, ?_⟩⟩
  · obtain ⟨h1, h2, h3, h4⟩ := spqa_motifs_frust_values
    exact ⟨h1, h2, h3, h4, by omega, by omega, by omega⟩
  · intro t
    constructor
    · unfold spqaDockCharge
      rw [Finset.sum_neg_distrib]
    · unfold spqaDockFrust
      refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
      split_ifs
      · ring
      · rfl


/-! ## Section 4: Bare-`U` Compilation Obstruction & Observer-Independent Architecture II Gate -/

/-- Exact rational density-matrix purity `Tr(ρ²)` for any finite-dimensional `d × d` matrix `ρ`. -/
def spqaMatrixPurity {d : ℕ} (ρ : Matrix (Fin d) (Fin d) ℚ) : ℚ :=
  Matrix.trace (ρ * ρ)

/-- Observer-independent dynamical coherence gate for optional Architecture II:
    `IsCoherentBubbleGate(bInt, eExt, pMin, ρ) := (eExt < bInt) ∧ (pMin ≤ Tr(ρ²))`. -/
def IsCoherentBubbleGate {d : ℕ} (bInt eExt pMin : ℚ) (ρ : Matrix (Fin d) (Fin d) ℚ) : Prop :=
  eExt < bInt ∧ pMin ≤ spqaMatrixPurity ρ

/-- Decidable Boolean evaluator of `IsCoherentBubbleGate`. -/
def spqaCoherentGateBool {d : ℕ} (bInt eExt pMin : ℚ) (ρ : Matrix (Fin d) (Fin d) ℚ) : Bool :=
  decide (eExt < bInt ∧ pMin ≤ spqaMatrixPurity ρ)

/-- Architecture II iso-action choice fork gated directly by `IsCoherentBubbleGate`. -/
def GatedIsoActionFork (bInt eExt pMin : ℚ) (ρ : Matrix (Fin 4) (Fin 4) ℚ)
    (V : Matrix (Fin 4) (Fin 4) ℚ) : Prop :=
  FreeWillArchitectures3434.InBubbleIsoActionFork (spqaCoherentGateBool bInt eExt pMin ρ) V

/-- Pure bubble state `|0⟩⟨0|` (`purity = 1`). -/
def spqaRhoPure : Matrix (Fin 4) (Fin 4) ℚ :=
  FreeWillArchitectures3434.fwaDiagMat fun i => if i.val = 0 then 1 else 0

/-- Maximally mixed thermal bath `(1/4) I₄` (`purity = 1/4`). -/
def spqaRhoThermal : Matrix (Fin 4) (Fin 4) ℚ :=
  FreeWillArchitectures3434.fwaDiagMat fun _ => (1 / 4 : ℚ)

/-- Decohered mixed doublet `(1/2)(|0⟩⟨0| + |1⟩⟨1|)` (`purity = 1/2`). -/
def spqaRhoDecohered : Matrix (Fin 4) (Fin 4) ℚ :=
  FreeWillArchitectures3434.fwaDiagMat fun i => if i.val < 2 then (1 / 2 : ℚ) else 0

private theorem spqa_trace_mul_comm {α R : Type} [Fintype α] [CommRing R]
    (A B : Matrix α α R) :
    Matrix.trace (A * B) = Matrix.trace (B * A) := by
  unfold Matrix.trace Matrix.diag
  simp only [Matrix.mul_apply]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => ?_
  ring

private theorem spqa_purity_orth_invariant {d : ℕ}
    (U ρ : Matrix (Fin d) (Fin d) ℚ) (hOrth : Uᵀ * U = 1) :
    spqaMatrixPurity (U * ρ * Uᵀ) = spqaMatrixPurity ρ := by
  unfold spqaMatrixPurity
  calc Matrix.trace ((U * ρ * Uᵀ) * (U * ρ * Uᵀ))
      = Matrix.trace ((U * ρ) * ((Uᵀ * U) * (ρ * Uᵀ))) := by
          simp only [Matrix.mul_assoc]
    _ = Matrix.trace ((U * ρ) * (ρ * Uᵀ)) := by rw [hOrth, Matrix.one_mul]
    _ = Matrix.trace (((U * ρ) * ρ) * Uᵀ) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace (Uᵀ * ((U * ρ) * ρ)) := spqa_trace_mul_comm _ _
    _ = Matrix.trace ((Uᵀ * U) * (ρ * ρ)) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace (ρ * ρ) := by rw [hOrth, Matrix.one_mul]

private theorem spqa_purity_concrete :
    spqaMatrixPurity spqaRhoPure = 1 ∧
    spqaMatrixPurity spqaRhoThermal = 1 / 4 ∧
    spqaMatrixPurity spqaRhoDecohered = 1 / 2 := by
  refine ⟨?_, ?_, ?_⟩ <;>
  · unfold spqaMatrixPurity Matrix.trace Matrix.diag
    rw [Fin.sum_univ_four]
    simp [Matrix.mul_apply, spqaRhoPure, spqaRhoThermal, spqaRhoDecohered,
      FreeWillArchitectures3434.fwaDiagMat]
    try norm_num

private theorem spqa_choiceV0_ne_choiceV1 :
    FreeWillArchitectures3434.choiceV0 ≠ FreeWillArchitectures3434.choiceV1 := by
  intro h
  have h00 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M ⟨0, by decide⟩ ⟨0, by decide⟩) h
  simp [FreeWillArchitectures3434.choiceV0, FreeWillArchitectures3434.choiceV1,
    FreeWillArchitectures3434.fwaPermMat, FreeWillArchitectures3434.swap01Idx] at h00

/-- Headline Theorem 4 (Bare-`U` Cross-Line Compilation Obstruction & Observer-Independent Gate):
    1. **Bare-`U` Compilation Obstruction:** Across ALL finite densities `k ≥ 1`, any single-excitation
       cross-line agency routing transition from `s1` (line `ℓ₁`) to `s2` (line `ℓ₂ ≠ ℓ₁`) flips
       both `ℤ₂` line parities and is STRICTLY UNREACHABLE in ANY number `t : ℕ` of 0-link bare-`U`
       steps (`¬ BareReachable nbr t S1 S2`), whereas adding a single unitary line-parity-breaking
       coupler (`MixedStep.mixHop` with rational `3-4-5` witness `channelMixRatMat`, `(16 / 25) > 0`)
       reaches `S2` in 1 step while conserving `k` and `Q`.
    2. **Universal `W(F₄)` / Orthogonal / Site-Relabeling Invariance:** For ANY finite dimension `d`,
       ANY orthogonal/permutation symmetry `U` (`Uᵀ * U = 1`, covering all `1,152` elements of
       `W(F₄)`), and ANY density matrix `ρ`, `spqaMatrixPurity (U * ρ * Uᵀ) = spqaMatrixPurity ρ`
       and `IsCoherentBubbleGate bInt eExt pMin (U * ρ * Uᵀ) ↔ IsCoherentBubbleGate bInt eExt pMin ρ`.
    3. **Vacuum, Thermal, and Decohered Invariance (`|F| = 1`):**
       - On neutral vacuum `V₁` (`bInt = 0, eExt = 0, ρ = spqaRhoPure`), `IsCoherentBubbleGate` is
         strictly `false`, forcing `GatedIsoActionFork ... V ↔ V = 1` and `¬ LibertarianBranching`.
       - On maximally mixed thermal bath `spqaRhoThermal` (`purity = 1/4`) and decohered mixed
         bubble `spqaRhoDecohered` (`purity = 1/2`), at threshold `pMin = 3/4` the gate evaluates
         strictly `false` for ALL `(bInt, eExt)`, forcing `GatedIsoActionFork ... V ↔ V = 1`.
    4. **Autonomous Laminar Pure Bubble Activation (`|F(B)| ≥ 2`):**
       On `bInt = 1/2, eExt = 1/10, pMin = 3/4, ρ = spqaRhoPure` (`purity = 1`),
       `IsCoherentBubbleGate` evaluates strictly `true`, admitting distinct iso-action choice
       operators `choiceV0 ≠ choiceV1` inside `GatedIsoActionFork` and genuine `LibertarianBranching`. -/
theorem thm_spqa_bare_u_compilation_obstruction_and_observer_independent_gate :
    ((∀ (nbr : ℕ → Fin 24 → ℕ) (t : ℕ)
        (pre post : CompactonArcClosureAndFiniteDensityBareU.FiniteConfig)
        (e : CompactonArcClosureAndFiniteDensityBareU.FiniteExc) (s' : Fin 24),
        CompactonArcClosureAndFiniteDensityBareU.cacfLineOfSlot s' ≠
          CompactonArcClosureAndFiniteDensityBareU.cacfLineOfSlot e.slot →
        ¬ CompactonArcClosureAndFiniteDensityBareU.BareReachable nbr t
            (pre ++ e :: post) (pre ++ { e with slot := s' } :: post)) ∧
     (∀ (nbr : ℕ → Fin 24 → ℕ)
        (pre post : CompactonArcClosureAndFiniteDensityBareU.FiniteConfig)
        (d : ℕ) (τ : Bool) (r : Fin 9),
        let s1 : Fin 24 := ⟨0, by decide⟩
        let s2 : Fin 24 := ⟨1, by decide⟩
        let S1 := pre ++ ⟨d, s1, τ, r⟩ :: post
        let S2 := pre ++ ⟨d, s2, τ, r⟩ :: post
        CompactonArcClosureAndFiniteDensityBareU.MixedStep nbr s1 s2 S1 S2 ∧
        (∀ t : ℕ, ¬ CompactonArcClosureAndFiniteDensityBareU.BareReachable nbr t S1 S2)) ∧
     ((CompactonArcClosureAndFiniteDensityBareU.channelMixRatMat 2 1) ^ 2 = (16 / 25 : ℚ))) ∧
    (∀ {d : ℕ} (bInt eExt pMin : ℚ) (U ρ : Matrix (Fin d) (Fin d) ℚ),
      Uᵀ * U = 1 →
      spqaMatrixPurity (U * ρ * Uᵀ) = spqaMatrixPurity ρ ∧
      (IsCoherentBubbleGate bInt eExt pMin (U * ρ * Uᵀ) ↔
        IsCoherentBubbleGate bInt eExt pMin ρ) ∧
      spqaCoherentGateBool bInt eExt pMin (U * ρ * Uᵀ) =
        spqaCoherentGateBool bInt eExt pMin ρ) ∧
    ((∀ pMin : ℚ,
        ¬ IsCoherentBubbleGate 0 0 pMin spqaRhoPure ∧
        spqaCoherentGateBool 0 0 pMin spqaRhoPure = false ∧
        (∀ V : Matrix (Fin 4) (Fin 4) ℚ, GatedIsoActionFork 0 0 pMin spqaRhoPure V ↔ V = 1) ∧
        ¬ FreeWillArchitectures3434.LibertarianBranching
            (FreeWillArchitectures3434.isoActionStepRel
              (spqaCoherentGateBool 0 0 pMin spqaRhoPure))) ∧
     (∀ bInt eExt : ℚ,
        ¬ IsCoherentBubbleGate bInt eExt (3 / 4) spqaRhoThermal ∧
        (∀ V : Matrix (Fin 4) (Fin 4) ℚ,
          GatedIsoActionFork bInt eExt (3 / 4) spqaRhoThermal V ↔ V = 1) ∧
        ¬ IsCoherentBubbleGate bInt eExt (3 / 4) spqaRhoDecohered ∧
        (∀ V : Matrix (Fin 4) (Fin 4) ℚ,
          GatedIsoActionFork bInt eExt (3 / 4) spqaRhoDecohered V ↔ V = 1))) ∧
    (IsCoherentBubbleGate (1 / 2) (1 / 10) (3 / 4) spqaRhoPure ∧
     spqaCoherentGateBool (1 / 2) (1 / 10) (3 / 4) spqaRhoPure = true ∧
     GatedIsoActionFork (1 / 2) (1 / 10) (3 / 4) spqaRhoPure FreeWillArchitectures3434.choiceV0 ∧
     GatedIsoActionFork (1 / 2) (1 / 10) (3 / 4) spqaRhoPure FreeWillArchitectures3434.choiceV1 ∧
     FreeWillArchitectures3434.choiceV0 ≠ FreeWillArchitectures3434.choiceV1 ∧
     FreeWillArchitectures3434.LibertarianBranching
       (FreeWillArchitectures3434.isoActionStepRel
         (spqaCoherentGateBool (1 / 2) (1 / 10) (3 / 4) spqaRhoPure))) := by
  have hPure1 := spqa_purity_concrete.1
  have hTherm4 := spqa_purity_concrete.2.1
  have hDec2 := spqa_purity_concrete.2.2
  refine ⟨⟨?_, ?_, ?_⟩, ?_, ⟨?_, ?_⟩, ?_⟩
  · intro nbr t pre post e s' hDiff
    exact (CompactonArcClosureAndFiniteDensityBareU.thm_cacf_arbitrary_finite_density_line_parity_rigidity.2.1
      nbr t pre post e s' hDiff).2.2
  · intro nbr pre post d τ r
    have hSep :=
      CompactonArcClosureAndFiniteDensityBareU.thm_cacf_channel_mixing_parity_breaking_separation.2.2
        nbr pre post d τ r
    exact ⟨hSep.2.2.2.2.1, hSep.2.2.2.2.2⟩
  · exact CompactonArcClosureAndFiniteDensityBareU.thm_cacf_channel_mixing_parity_breaking_separation.2.1.2.2
  · intro d bInt eExt pMin U ρ hOrth
    have hP := spqa_purity_orth_invariant U ρ hOrth
    refine ⟨hP, ?_, ?_⟩
    · unfold IsCoherentBubbleGate; rw [hP]
    · unfold spqaCoherentGateBool; rw [hP]
  · intro pMin
    have hNot : ¬ IsCoherentBubbleGate 0 0 pMin spqaRhoPure := by
      intro h; exact lt_irrefl (0 : ℚ) h.1
    have hBool : spqaCoherentGateBool 0 0 pMin spqaRhoPure = false := by
      unfold spqaCoherentGateBool
      exact decide_eq_false hNot
    refine ⟨hNot, hBool, ?_, ?_⟩
    · intro V
      unfold GatedIsoActionFork
      rw [hBool]
      exact FreeWillArchitectures3434.thm_fwa_iso_action_local_unitary_choice_invariants.1 V
    · rw [hBool]
      exact FreeWillArchitectures3434.thm_fwa_iso_action_local_unitary_choice_invariants.2.1
  · intro bInt eExt
    have hNotT : ¬ IsCoherentBubbleGate bInt eExt (3 / 4) spqaRhoThermal := by
      intro h; have h2 := h.2; rw [hTherm4] at h2; norm_num at h2
    have hBoolT : spqaCoherentGateBool bInt eExt (3 / 4) spqaRhoThermal = false := by
      unfold spqaCoherentGateBool; exact decide_eq_false hNotT
    have hNotD : ¬ IsCoherentBubbleGate bInt eExt (3 / 4) spqaRhoDecohered := by
      intro h; have h2 := h.2; rw [hDec2] at h2; norm_num at h2
    have hBoolD : spqaCoherentGateBool bInt eExt (3 / 4) spqaRhoDecohered = false := by
      unfold spqaCoherentGateBool; exact decide_eq_false hNotD
    refine ⟨hNotT, ?_, hNotD, ?_⟩
    · intro V
      unfold GatedIsoActionFork; rw [hBoolT]
      exact FreeWillArchitectures3434.thm_fwa_iso_action_local_unitary_choice_invariants.1 V
    · intro V
      unfold GatedIsoActionFork; rw [hBoolD]
      exact FreeWillArchitectures3434.thm_fwa_iso_action_local_unitary_choice_invariants.1 V
  · have hGateTrue : IsCoherentBubbleGate (1 / 2) (1 / 10) (3 / 4) spqaRhoPure := by
      unfold IsCoherentBubbleGate
      rw [hPure1]
      constructor <;> norm_num
    have hBoolTrue : spqaCoherentGateBool (1 / 2) (1 / 10) (3 / 4) spqaRhoPure = true := by
      unfold spqaCoherentGateBool
      exact decide_eq_true hGateTrue
    refine ⟨hGateTrue, hBoolTrue, ?_, ?_, spqa_choiceV0_ne_choiceV1, ?_⟩
    · unfold GatedIsoActionFork; rw [hBoolTrue]
      exact FreeWillArchitectures3434.thm_fwa_iso_action_local_unitary_choice_invariants.2.2.1.1
    · unfold GatedIsoActionFork; rw [hBoolTrue]
      exact FreeWillArchitectures3434.thm_fwa_iso_action_local_unitary_choice_invariants.2.2.1.2.1
    · rw [hBoolTrue]
      exact FreeWillArchitectures3434.thm_fwa_iso_action_local_unitary_choice_invariants.2.2.2.1

end SpeciousPresentQualiaAndAgencyGate3434
end Vibe
