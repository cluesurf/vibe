module

public import Vibe.Geometry
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Zero-Snapshot Exact-Arithmetic `D_4` Isotropic Rollback Wave Engine

Scope: Constructive Lean `4.35.0` + Mathlib `v4.35.0` formalization of the exact integer
lifting-Verlet reversible wave engine and `D_4` spherical 5-design isotropy foundations:
1. Universal algebraic proof over `ℤ` for ANY site index type `ι` and ANY deterministic
   integer stencil operator `F : (ι → ℤ) → (ι → ℤ)` (including exact truncating division,
   floor division, nonlinear restoring forces, and saturating integer stencils) that the
   integer lifting-Verlet forward step `(q, p) ↦ (q + p + F q, p + F q)` and its zero-snapshot
   inverse `(q', p') ↦ (q' - p', p' - F (q' - p'))` are exact two-sided inverses and form a
   global bijection on `(ι → ℤ) × (ι → ℤ)`.
2. Inductive all-time zero-snapshot rollback theorem proving that for EVERY step count `T : ℕ`,
   rewinding `T` ticks from the terminal state alone (`0` stored intermediate snapshots)
   recovers the exact initial state `rewindN F T (stepN F T s) = s` and `stepN F T (rewindN F T s) = s`,
   together with exact semigroup composition and global bijectivity of `stepN F T`.
3. Universal rollback-netcode equivalence theorem proving that rewinding `lag` ticks from a
   speculatively predicted state `stepN F (tInject + lag) s0`, injecting a late input event
   `applyInput` at `tInject`, and re-stepping `lag` ticks produces a state bit-identically
   equal to the authoritative timeline `stepN F lag (applyInput (stepN F tInject s0))` with
   zero stored state snapshots, plus exact invertibility of additive momentum-kick inputs
   for cancelling mispredicted speculative inputs.
4. Exact 4th-moment `SO(4)` isotropy of the 24-neighbor `D_4` root system bridged directly
   to `Vibe.Geometry` (`∑ r_i^2 = 12`, `∑ r_i^4 = 12 = 3 * ∑ r_i^2 r_j^2`, and full
   256-component `SO(4)` rank-4 tensor isotropy canceling `O(a^2)` angular dispersion error
   down to `O(a^4)`), together with exact 4th-moment isotropy of the derived 3D 18-neighbor
   (`2 * axial + 1 * face-diag`) and 2D 9-point (`4 * axial + 1 * diag`) `D_4` slice stencils,
   contrasted against the hypercubic `ℤ^4` negative control (`∑ e_i^4 = 2 ≠ 0 = 3 * ∑ e_i^2 e_j^2`).
5. Explicit negative-control non-invertibility proof showing that naive lossy arithmetic
   right-shift updates (`q' = (q + p) / 2`) collapse distinct states `(0, 0) ≠ (1, 0)` onto
   the same image and therefore admit NO zero-snapshot inverse for any `T ≥ 1`.

Does not prove: Fixed-width 64-bit hardware integer overflow bounds for unbounded initial
energies (checked numerically at runtime for `|q|, |p| ≪ 2^63` in the Rust and TypeScript
engines), continuum PDE convergence rates beyond the discrete lattice dispersion expansion,
or real-world WAN transport packet-delivery / jitter guarantees outside the deterministic
state machine.

Five unconditional public headline theorems paired with
`code/compute/isotropic-rollback-wave-engine.ts`,
`code/compute/physics/isotropic-rollback-wave-rust/`, and
`test/verify/isotropic-rollback-wave-engine.ts`:

1. `Vibe.IsotropicRollbackWaveEngine.thm_irwe_lifting_verlet_step_exact_bijection`
2. `Vibe.IsotropicRollbackWaveEngine.thm_irwe_multistep_zero_snapshot_rollback_exact`
3. `Vibe.IsotropicRollbackWaveEngine.thm_irwe_late_input_rollback_matches_authoritative`
4. `Vibe.IsotropicRollbackWaveEngine.thm_irwe_d4_fourth_moment_isotropy_cancels_oa2`
5. `Vibe.IsotropicRollbackWaveEngine.thm_irwe_lossy_bitshift_non_invertible_control`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace IsotropicRollbackWaveEngine

/-! ## Section 1: Exact Integer Lifting-Verlet Reversible Step Over Arbitrary Stencils -/

/-- Exact two-field integer wave state `(q, p)` storing displacement `q` and momentum `p` on `ι`. -/
abbrev WaveState (ι : Type) := (ι → ℤ) × (ι → ℤ)

/-- Forward integer lifting-Verlet step for ANY deterministic integer force stencil `F`:
    `p' = p + F(q)`, `q' = q + p'`. Requires zero floating-point operations and zero snapshots. -/
def liftingStep {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) (s : WaveState ι) : WaveState ι :=
  let p' : ι → ℤ := fun x => s.2 x + F s.1 x
  let q' : ι → ℤ := fun x => s.1 x + p' x
  (q', p')

/-- Exact zero-snapshot backward lifting-Verlet step for ANY deterministic stencil `F`:
    `q = q' - p'`, `p = p' - F(q)`. Reconstructs the prior state from `(q', p')` alone. -/
def liftingRewind {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) (s : WaveState ι) : WaveState ι :=
  let q : ι → ℤ := fun x => s.1 x - s.2 x
  let p : ι → ℤ := fun x => s.2 x - F q x
  (q, p)

private theorem lifting_rewind_step {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) (s : WaveState ι) :
    liftingRewind F (liftingStep F s) = s := by
  rcases s with ⟨q, p⟩
  unfold liftingRewind liftingStep
  dsimp only
  have hq : (fun x => q x + (p x + F q x) - (p x + F q x)) = q := by
    funext x
    ring
  rw [hq]
  have hp : (fun x => p x + F q x - F q x) = p := by
    funext x
    ring
  rw [hp]

private theorem lifting_step_rewind {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) (s : WaveState ι) :
    liftingStep F (liftingRewind F s) = s := by
  rcases s with ⟨q', p'⟩
  unfold liftingStep liftingRewind
  dsimp only
  have hp : (fun x => p' x - F (fun y => q' y - p' y) x + F (fun y => q' y - p' y) x) = p' := by
    funext x
    ring
  have hq :
      (fun x => q' x - p' x + (p' x - F (fun y => q' y - p' y) x + F (fun y => q' y - p' y) x)) =
        q' := by
    funext x
    ring
  rw [hq, hp]

/-- **Headline Theorem 1 (`thm_irwe_lifting_verlet_step_exact_bijection`):**
    For EVERY index domain `ι` and EVERY integer force stencil `F : (ι → ℤ) → (ι → ℤ)`
    (including truncating integer division `tdiv(num * L(q), den)` and nonlinear integer forces),
    `liftingStep F` and `liftingRewind F` are exact two-sided inverses, so `liftingStep F`
    and `liftingRewind F` are both global bijections on `WaveState ι`. -/
theorem thm_irwe_lifting_verlet_step_exact_bijection {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) :
    (∀ s : WaveState ι, liftingRewind F (liftingStep F s) = s) ∧
    (∀ s : WaveState ι, liftingStep F (liftingRewind F s) = s) ∧
    Function.Bijective (liftingStep F) ∧
    Function.Bijective (liftingRewind F) := by
  refine ⟨lifting_rewind_step F, lifting_step_rewind F, ?_, ?_⟩
  · constructor
    · intro a b hab
      have h := congrArg (liftingRewind F) hab
      rw [lifting_rewind_step F a, lifting_rewind_step F b] at h
      exact h
    · intro y
      exact ⟨liftingRewind F y, lifting_step_rewind F y⟩
  · constructor
    · intro a b hab
      have h := congrArg (liftingStep F) hab
      rw [lifting_step_rewind F a, lifting_step_rewind F b] at h
      exact h
    · intro y
      exact ⟨liftingStep F y, lifting_rewind_step F y⟩


/-! ## Section 2: Multi-Step Zero-Snapshot Rollback Exactness (`∀ T : ℕ`) -/

/-- `T`-tick forward lifting-Verlet evolution starting from `s`. -/
def stepN {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) : ℕ → WaveState ι → WaveState ι
  | 0, s => s
  | k + 1, s => liftingStep F (stepN F k s)

/-- `T`-tick zero-snapshot backward lifting-Verlet rewind starting from terminal state `s`. -/
def rewindN {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) : ℕ → WaveState ι → WaveState ι
  | 0, s => s
  | k + 1, s => rewindN F k (liftingRewind F s)

private theorem stepN_add {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) (a b : ℕ) (s : WaveState ι) :
    stepN F (a + b) s = stepN F b (stepN F a s) := by
  induction b with
  | zero =>
    simp [stepN]
  | succ k ih =>
    rw [Nat.add_succ]
    simp only [stepN, ih]

private theorem rewindN_succ_right {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) (k : ℕ) (s : WaveState ι) :
    rewindN F (k + 1) s = liftingRewind F (rewindN F k s) := by
  induction k generalizing s with
  | zero =>
    rfl
  | succ m ih =>
    change rewindN F (m + 1) (liftingRewind F s) = liftingRewind F (rewindN F (m + 1) s)
    exact ih (liftingRewind F s)

private theorem rewindN_add {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) (a b : ℕ) (s : WaveState ι) :
    rewindN F (a + b) s = rewindN F b (rewindN F a s) := by
  induction b with
  | zero =>
    simp [rewindN]
  | succ k ih =>
    rw [Nat.add_succ, rewindN_succ_right, rewindN_succ_right, ih]

private theorem rewindN_stepN {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) (T : ℕ) (s : WaveState ι) :
    rewindN F T (stepN F T s) = s := by
  induction T with
  | zero =>
    rfl
  | succ k ih =>
    change rewindN F k (liftingRewind F (liftingStep F (stepN F k s))) = s
    rw [lifting_rewind_step F (stepN F k s)]
    exact ih

private theorem stepN_rewindN {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) (T : ℕ) (s : WaveState ι) :
    stepN F T (rewindN F T s) = s := by
  induction T generalizing s with
  | zero =>
    rfl
  | succ k ih =>
    change liftingStep F (stepN F k (rewindN F k (liftingRewind F s))) = s
    rw [ih (liftingRewind F s), lifting_step_rewind F s]

/-- **Headline Theorem 2 (`thm_irwe_multistep_zero_snapshot_rollback_exact`):**
    For EVERY stencil `F : (ι → ℤ) → (ι → ℤ)` and EVERY horizon `T : ℕ`, zero-snapshot
    rewinding `rewindN F T` is the exact two-sided inverse of `stepN F T` on all states
    (storing `0` intermediate snapshots), with exact additive semigroup composition and
    global bijectivity of `stepN F T`. -/
theorem thm_irwe_multistep_zero_snapshot_rollback_exact {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) :
    (∀ (T : ℕ) (s : WaveState ι), rewindN F T (stepN F T s) = s) ∧
    (∀ (T : ℕ) (s : WaveState ι), stepN F T (rewindN F T s) = s) ∧
    (∀ (a b : ℕ) (s : WaveState ι), stepN F (a + b) s = stepN F b (stepN F a s)) ∧
    (∀ (a b : ℕ) (s : WaveState ι), rewindN F (a + b) s = rewindN F b (rewindN F a s)) ∧
    (∀ T : ℕ, Function.Bijective (stepN F T)) := by
  refine ⟨rewindN_stepN F, stepN_rewindN F, stepN_add F, rewindN_add F, ?_⟩
  intro T
  constructor
  · intro a b hab
    have h := congrArg (rewindN F T) hab
    rw [rewindN_stepN F T a, rewindN_stepN F T b] at h
    exact h
  · intro y
    exact ⟨rewindN F T y, stepN_rewindN F T y⟩


/-! ## Section 3: Exact Zero-Snapshot Rollback Netcode Equivalence -/

/-- Additive integer momentum impulse `kickP delta (q, p) = (q, p + delta)`. -/
def kickP {ι : Type} (delta : ι → ℤ) (s : WaveState ι) : WaveState ι :=
  (s.1, fun x => s.2 x + delta x)

/-- Exact inverse momentum impulse `unkickP delta (q, p) = (q, p - delta)`. -/
def unkickP {ι : Type} (delta : ι → ℤ) (s : WaveState ι) : WaveState ι :=
  (s.1, fun x => s.2 x - delta x)

/-- Speculative rollback-netcode repair sequence: rewind `lag` ticks from `sPredicted` with
    zero snapshots, apply late remote input `applyInput`, and replay `lag` ticks forward. -/
def rollbackRepair {ι : Type} (F : (ι → ℤ) → (ι → ℤ))
    (applyInput : WaveState ι → WaveState ι) (lag : ℕ) (sPredicted : WaveState ι) :
    WaveState ι :=
  stepN F lag (applyInput (rewindN F lag sPredicted))

/-- Authoritative timeline receiving `applyInput` on time at `tInject` and advancing `lag` ticks. -/
def authoritativeTimeline {ι : Type} (F : (ι → ℤ) → (ι → ℤ))
    (applyInput : WaveState ι → WaveState ι) (tInject lag : ℕ) (s0 : WaveState ι) :
    WaveState ι :=
  stepN F lag (applyInput (stepN F tInject s0))

/-- **Headline Theorem 3 (`thm_irwe_late_input_rollback_matches_authoritative`):**
    1. For EVERY stencil `F`, EVERY input operator `applyInput`, EVERY injection tick `tInject`,
       EVERY prediction latency `lag`, and EVERY initial state `s0`, rewinding `lag` ticks from
       the speculatively predicted state `stepN F (tInject + lag) s0` (with zero stored
       snapshots), injecting `applyInput`, and re-stepping `lag` ticks equals the authoritative
       timeline identically.
    2. Additive momentum-kick inputs `kickP delta` and `unkickP delta` are exact two-sided
       inverses, so even a mispredicted speculative impulse `deltaWrong` applied at `tInject`
       can be cancelled and replaced by `deltaTrue` via zero-snapshot rollback to recover the
       exact authoritative state. -/
theorem thm_irwe_late_input_rollback_matches_authoritative {ι : Type} (F : (ι → ℤ) → (ι → ℤ)) :
    (∀ (applyInput : WaveState ι → WaveState ι) (tInject lag : ℕ) (s0 : WaveState ι),
      rollbackRepair F applyInput lag (stepN F (tInject + lag) s0) =
        authoritativeTimeline F applyInput tInject lag s0) ∧
    (∀ (delta : ι → ℤ) (s : WaveState ι),
      unkickP delta (kickP delta s) = s ∧ kickP delta (unkickP delta s) = s) ∧
    (∀ (deltaWrong deltaTrue : ι → ℤ) (tInject lag : ℕ) (s0 : WaveState ι),
      let sWrong := authoritativeTimeline F (kickP deltaWrong) tInject lag s0
      let sRepaired :=
        rollbackRepair F (fun s => kickP deltaTrue (unkickP deltaWrong s)) lag sWrong
      sRepaired = authoritativeTimeline F (kickP deltaTrue) tInject lag s0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro applyInput tInject lag s0
    unfold rollbackRepair authoritativeTimeline
    rw [stepN_add F tInject lag s0, rewindN_stepN F lag (stepN F tInject s0)]
  · intro delta s
    rcases s with ⟨q, p⟩
    unfold unkickP kickP
    dsimp only
    constructor
    · congr 1
      funext x
      ring
    · congr 1
      funext x
      ring
  · intro deltaWrong deltaTrue tInject lag s0
    dsimp only
    unfold rollbackRepair authoritativeTimeline
    rw [rewindN_stepN F lag]
    have hCancel :
        unkickP deltaWrong (kickP deltaWrong (stepN F tInject s0)) = stepN F tInject s0 := by
      rcases stepN F tInject s0 with ⟨q, p⟩
      unfold unkickP kickP
      dsimp only
      congr 1
      funext x
      ring
    dsimp only
    rw [hCancel]


/-! ## Section 4: Exact `D_4` 4th-Moment Isotropy & Derived 3D/2D `O(a^4)` Slice Stencils -/

/-- Exact 2nd-moment tensor component `M_{ij} = ∑_{r ∈ roots} r_i r_j`. -/
def moment2 (roots : List Vec4) (i j : Fin 4) : Int :=
  (roots.map fun r => coord4 r i * coord4 r j).sum

/-- Exact 3D translation-invariant slice (`∂_w = 0`) of the 24-neighbor `D_4` stencil:
    `6` axial neighbors with weight `2` plus `12` face-diagonal neighbors with weight `1`. -/
def d4Slice3DWeighted : List (Int × Int × Int × Int) :=
  [ (2,  1,  0,  0), (2, -1,  0,  0),
    (2,  0,  1,  0), (2,  0, -1,  0),
    (2,  0,  0,  1), (2,  0,  0, -1),
    (1,  1,  1,  0), (1,  1, -1,  0), (1, -1,  1,  0), (1, -1, -1,  0),
    (1,  1,  0,  1), (1,  1,  0, -1), (1, -1,  0,  1), (1, -1,  0, -1),
    (1,  0,  1,  1), (1,  0,  1, -1), (1,  0, -1,  1), (1,  0, -1, -1) ]

/-- Exact 2D translation-invariant slice (`∂_z = ∂_w = 0`) of the 24-neighbor `D_4` stencil:
    `4` axial neighbors with weight `4` plus `4` diagonal neighbors with weight `1` (9-point Mehrstellen). -/
def d4Slice2DWeighted : List (Int × Int × Int) :=
  [ (4,  1,  0), (4, -1,  0),
    (4,  0,  1), (4,  0, -1),
    (1,  1,  1), (1,  1, -1), (1, -1,  1), (1, -1, -1) ]

/-- Weighted 3D 4th-moment `∑ w * v_i * v_j * v_k * v_l` for `d4Slice3DWeighted`. -/
def slice3DCoord (v : Int × Int × Int × Int) : Fin 3 → Int
  | ⟨0, _⟩ => v.2.1
  | ⟨1, _⟩ => v.2.2.1
  | ⟨2, _⟩ => v.2.2.2

def slice3DMoment4 (i j k l : Fin 3) : Int :=
  (d4Slice3DWeighted.map fun v =>
    v.1 * slice3DCoord v i * slice3DCoord v j * slice3DCoord v k * slice3DCoord v l).sum

/-- Weighted 2D 4th-moment `∑ w * v_i * v_j * v_k * v_l` for `d4Slice2DWeighted`. -/
def slice2DCoord (v : Int × Int × Int) : Fin 2 → Int
  | ⟨0, _⟩ => v.2.1
  | ⟨1, _⟩ => v.2.2

def slice2DMoment4 (i j k l : Fin 2) : Int :=
  (d4Slice2DWeighted.map fun v =>
    v.1 * slice2DCoord v i * slice2DCoord v j * slice2DCoord v k * slice2DCoord v l).sum

/-- **Headline Theorem 4 (`thm_irwe_d4_fourth_moment_isotropy_cancels_oa2`):**
    Bridging directly to `Vibe.Geometry`:
    1. `d4Roots` has `24` distinct vectors of squared norm `2` with isotropic 2nd moment
       `moment2 d4Roots i j = 12 * kron4 i j` and isotropic 4th moment
       `moment4 d4Roots i j k l = 4 * (δ_ij δ_kl + δ_ik δ_jl + δ_il δ_jk)` across all `256`
       components, yielding `∑ r_i^4 = 12 = 3 * ∑ r_i^2 r_j^2` for all `i ≠ j` (canceling
       `O(a^2)` angular dispersion anisotropy down to `O(a^4)`).
    2. Both the derived 3D 18-neighbor slice stencil (`2 * axial + 1 * face-diag`, total weight `24`)
       and the derived 2D 9-point slice stencil (`4 * axial + 1 * diag`, total weight `20`) preserve
       exact rank-4 rotational isotropy (`∑ w v_i^4 = 12 = 3 * ∑ w v_i^2 v_j^2` for all `i ≠ j`).
    3. By contrast, hypercubic `ℤ^4` (`z4Roots`, 8 nearest neighbors) violates 4th-moment
       isotropy on every pair `i ≠ j` (`moment4 z4Roots i i i i = 2 ≠ 0 = 3 * moment4 z4Roots i i j j`). -/
theorem thm_irwe_d4_fourth_moment_isotropy_cancels_oa2 :
    (d4Roots.length = 24 ∧ d4Roots.Nodup ∧ d4Roots.all (fun r => dot4 r r == 2) = true) ∧
    (∀ i j : Fin 4, moment2 d4Roots i j = 12 * kron4 i j) ∧
    (∀ i j k l : Fin 4,
      moment4 d4Roots i j k l =
        4 * (kron4 i j * kron4 k l + kron4 i k * kron4 j l + kron4 i l * kron4 j k)) ∧
    (∀ i j : Fin 4, i ≠ j →
      moment4 d4Roots i i i i = 12 ∧
      moment4 d4Roots i i j j = 4 ∧
      moment4 d4Roots i i i i = 3 * moment4 d4Roots i i j j) ∧
    ((d4Slice3DWeighted.map Prod.fst).sum = 24 ∧
      ∀ i j : Fin 3, i ≠ j →
        slice3DMoment4 i i i i = 12 ∧
        slice3DMoment4 i i j j = 4 ∧
        slice3DMoment4 i i i i = 3 * slice3DMoment4 i i j j) ∧
    ((d4Slice2DWeighted.map Prod.fst).sum = 20 ∧
      ∀ i j : Fin 2, i ≠ j →
        slice2DMoment4 i i i i = 12 ∧
        slice2DMoment4 i i j j = 4 ∧
        slice2DMoment4 i i i i = 3 * slice2DMoment4 i i j j) ∧
    (∀ i j : Fin 4, i ≠ j →
      moment4 z4Roots i i i i = 2 ∧
      moment4 z4Roots i i j j = 0 ∧
      moment4 z4Roots i i i i ≠ 3 * moment4 z4Roots i i j j) := by
  refine ⟨thm_d4_root_system, ?_, thm_d4_rank4_so4_isotropy, ?_, ?_, ?_, ?_⟩
  · decide
  · decide
  · decide
  · decide
  · intro i j hij
    have hNe := thm_z4_fails_rank4_isotropy i j hij
    have hVals : moment4 z4Roots i i i i = 2 ∧ moment4 z4Roots i i j j = 0 := by
      revert i j hij
      decide
    exact ⟨hVals.1, hVals.2, hNe⟩


/-! ## Section 5: Negative Control — Lossy Bitshift Updates Cannot Roll Back Without Snapshots -/

/-- Naive lossy arithmetic right-shift wave update (`q' = (q + p) / 2`, `p' = p`) modeling
    non-lifting bit-shifted integer updates that discard the least-significant bit of `q + p`. -/
def lossyShiftStep (s : ℤ × ℤ) : ℤ × ℤ :=
  ((s.1 + s.2) / 2, s.2)

/-- `T`-fold iteration of `lossyShiftStep`. -/
def lossyShiftStepN : ℕ → ℤ × ℤ → ℤ × ℤ
  | 0, s => s
  | k + 1, s => lossyShiftStep (lossyShiftStepN k s)

private theorem lossyShiftStepN_zero (T : ℕ) : lossyShiftStepN T (0, 0) = (0, 0) := by
  induction T with
  | zero => rfl
  | succ k ih =>
    simp only [lossyShiftStepN, ih, lossyShiftStep]
    norm_num

private theorem lossyShiftStepN_one_pos (T : ℕ) (hT : 1 ≤ T) :
    lossyShiftStepN T (1, 0) = (0, 0) := by
  cases T with
  | zero => omega
  | succ k =>
    clear hT
    induction k with
    | zero =>
      simp only [lossyShiftStepN, lossyShiftStep]
      norm_num
    | succ m ih =>
      simp only [lossyShiftStepN] at ih ⊢
      rw [ih]
      simp only [lossyShiftStep]
      norm_num

/-- **Headline Theorem 5 (`thm_irwe_lossy_bitshift_non_invertible_control`):**
    Naive lossy right-shift updates collapse distinct initial states `(0, 0) ≠ (1, 0)` to the
    identical state `(0, 0)` after `1` tick (and every `T ≥ 1` ticks), proving that
    `lossyShiftStep` is strictly non-injective and admits NO zero-snapshot left inverse for
    any `T ≥ 1`. -/
theorem thm_irwe_lossy_bitshift_non_invertible_control :
    ((0 : ℤ), (0 : ℤ)) ≠ ((1 : ℤ), (0 : ℤ)) ∧
    lossyShiftStep (0, 0) = lossyShiftStep (1, 0) ∧
    ¬ Function.Injective lossyShiftStep ∧
    (∀ T : ℕ, 1 ≤ T → ¬ ∃ inv : ℤ × ℤ → ℤ × ℤ, ∀ s : ℤ × ℤ, inv (lossyShiftStepN T s) = s) := by
  have hNe : ((0 : ℤ), (0 : ℤ)) ≠ ((1 : ℤ), (0 : ℤ)) := by decide
  have hEq1 : lossyShiftStep (0, 0) = lossyShiftStep (1, 0) := by decide
  refine ⟨hNe, hEq1, ?_, ?_⟩
  · intro hInj
    exact hNe (hInj hEq1)
  · intro T hT ⟨inv, hInv⟩
    have h0 := hInv (0, 0)
    have h1 := hInv (1, 0)
    rw [lossyShiftStepN_zero T] at h0
    rw [lossyShiftStepN_one_pos T hT] at h1
    exact hNe (h0.symm.trans h1)

end IsotropicRollbackWaveEngine
end Vibe

end
