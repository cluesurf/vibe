module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Algebra
public import Vibe.Base.BinaryTetrahedral
public import Vibe.CanonicalUnifiedQCA
public import Vibe.CuspGrowth
public import Vibe.Fock.Ring
public import Vibe.HyperbolicDenseGaugeAndDualPeterWeyl
public import Vibe.LinkedQCAPersistentCarrier
public import Vibe.MultiPlaquetteGaugeAndChiralMirrors

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Canonical Minimal Link-Bearing Base `U_*` and Cold-Vacuum Loop Nucleation

Scope: Five constructive algebraic, unitary, gauge-covariance, nucleation-barrier, and non-regression theorems for the canonical minimal link-bearing base `U_*`: (1) exact `3^k` odd spinor determinant obstruction `det(-I_{3^k}) = -1 ≠ 1` resolved by the `2T` spinor-sign `{±1}` link register (`det(-I_2) = 1`, exact unitarity, homomorphism, and all-64 local `ℤ₂` triangular holonomy gauge invariance), (2) genuine `4`-vertex closed-plaquette link-matter pocket automaton `clbPocketBeat θ φ L` on `Option (Fin 4 × Bool × Fin 3) → ℂ` with explicit oriented edge links `L : ClbPocketLinks` (`ℤ₂ × U(3)`), local vertex gauge action `g : ClbPocketGauge` acting on both vertex matter and adjacent edge links, gauge-invariant spin-plus-color plaquette holonomy phase, and covariant parallel transport proving exact reversibility, all-time `ℓ²` unitarity, all-time local gauge covariance `U_*[L^g]^t (G ψ) = G (U_*[L]^t ψ)`, exact `V1` quiescent vacuum fixed point and `T = 0` zero spontaneous excitation, and an explicit link-coupled transport witness, (3) unconditional off-resonant energetic nucleation ceiling `p_loop ≤ 4 B^2 / (Δ_nuc^2 + 4 B^2)`, exact kernel-checked `27`-state Gauss-invariant tetrahedral closed-loop perimeter degeneracy `(1, 8, 6, 12)` with exact lower and upper Arrhenius thermal bounds, and bridged finite-loop persistence lower bound `121 / 202 > 1 / 2`, (4) exact `3 × 3` `SU(3)` unitarity, `det = 1`, non-commutativity, and `Δ(27)` integral-trace escape for `W_2 = ⟨X_3, Z_3, V_H, T_3⟩` directly over `NinthLoc6 = ℤ[ζ_9][1/6]` paired with infinite-order LPS `S_5 / S_{13}` Ramanujan contraction, and (5) explicit non-regression preservation of the 0-link `U_0` cusp growth, `ℤ₂^{216}` line-parity, `M_pair` transverse spin-1, Bell arrival-loss, and `Δ(27)` Peierls freezing obstructions alongside `U_*`.
Does not prove: Spontaneous `T = 0` closed-loop nucleation from the bare quiescent vacuum `|V1⟩` without boundary energy injection or thermal excitation (which Theorem 2 proves impossible under `U_* |V1⟩ = |V1⟩`), infinite-volume 4D dynamical many-body nucleation on full `{3,4,3,4}`, Monte Carlo Metropolis sampling inside Lean, or continuum `β → ∞` 4D `SU(3)` Yang-Mills scaling.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying `code/rule/canonical-link-beat.ts`,
`code/compute/physics/canonical-link-base-rust/`, and `test/verify/canonical-link-base.ts`
with five machine-checked public headline theorems:

1. `Vibe.CanonicalLinkBase.thm_clb_spinor_sign_link_resolves_odd_3k_obstruction`
2. `Vibe.CanonicalLinkBase.thm_clb_ustar_gauge_covariant_unitarity_and_v1_vacuum_fixed_point`
3. `Vibe.CanonicalLinkBase.thm_clb_loop_nucleation_threshold_and_persistence_bound`
4. `Vibe.CanonicalLinkBase.thm_clb_cyclotomic_w2_and_lps_link_invertibility_and_freezing_escape`
5. `Vibe.CanonicalLinkBase.thm_clb_nonregression_zero_link_u0_obstructions_intact`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CanonicalLinkBase

open scoped Matrix
open Vibe.Base.BinaryTetrahedral
open Vibe.MultiPlaquetteGaugeAndChiralMirrors
open Vibe.HyperbolicDenseGaugeAndDualPeterWeyl
open Vibe.LinkedQCAPersistentCarrier

/-! ## Section 1: Exact `2T` Spinor-Sign `{±1}` Link Register vs 0-Link `3^k` Odd Obstruction -/

/-- Exact `2 × 2` `SU(2)` spinor-sign link fiber `{+I_2, -I_2} ⊂ 2T = SL(2, 3)`. -/
noncomputable def clbSpinSign (b : Bool) : Matrix (Fin 2) (Fin 2) ℂ :=
  if b then rep2 ⟨1, by decide⟩ else rep2 ⟨0, by decide⟩

/-- Local `ℤ₂` gauge-transformed spinor sign on an oriented edge `u → v`. -/
def clbSpinEdgeGauge (gu gv s : Bool) : Bool :=
  xor (xor gv s) gu

private theorem clb_three_pow_odd (k : ℕ) : 3 ^ k % 2 = 1 := by
  induction k with
  | zero => decide
  | succ m ih =>
    rw [pow_succ]
    omega

private theorem clb_neg_one_pow_three_pow (k : ℕ) : (-1 : ℂ) ^ (3 ^ k) = -1 := by
  have hOdd : Odd (3 ^ k) := Nat.odd_iff.mpr (clb_three_pow_odd k)
  exact Odd.neg_one_pow hOdd

private theorem clb_det_neg_id_3k (k : ℕ) :
    (-(1 : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ)).det = -1 := by
  rw [Matrix.det_neg, Fintype.card_fin, Matrix.det_one, mul_one]
  exact clb_neg_one_pow_three_pow k

private theorem clb_spinSign_false : clbSpinSign false = 1 := by
  unfold clbSpinSign
  simp only [Bool.false_eq_true, ↓reduceIte]
  exact Vibe.Base.BinaryTetrahedral.rep2_zero

private theorem clb_spinSign_true : clbSpinSign true = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  unfold clbSpinSign
  simp only [↓reduceIte]
  exact Vibe.CanonicalUnifiedQCA.thm_cuq_unified_ustar_unitarity_and_nonabelian_gauss_commutation.2.2.2.1

private theorem clb_spinSign_det (b : Bool) : (clbSpinSign b).det = 1 := by
  cases b with
  | false =>
    rw [clb_spinSign_false, Matrix.det_one]
  | true =>
    rw [clb_spinSign_true, Matrix.det_neg, Fintype.card_fin, Matrix.det_one]
    norm_num

private theorem clb_spinSign_unitary (b : Bool) :
    (clbSpinSign b)ᴴ * clbSpinSign b = 1 ∧ clbSpinSign b * (clbSpinSign b)ᴴ = 1 := by
  cases b with
  | false =>
    rw [clb_spinSign_false]
    simp
  | true =>
    rw [clb_spinSign_true]
    simp

private theorem clb_spinSign_mul (a b : Bool) :
    clbSpinSign (xor a b) = clbSpinSign a * clbSpinSign b := by
  cases a <;> cases b <;>
    simp [clb_spinSign_false, clb_spinSign_true]

private theorem clb_spinSign_true_ne_one : clbSpinSign true ≠ (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  rw [clb_spinSign_true]
  intro h
  have h00 := congrFun (congrFun h 0) 0
  simp only [Matrix.neg_apply, Matrix.one_apply_eq] at h00
  norm_num at h00

private theorem clb_spinSign_tri_gauge_inv :
    ∀ g0 g1 g2 s0 s1 s2 : Bool,
      xor (xor (clbSpinEdgeGauge g0 g1 s0) (clbSpinEdgeGauge g1 g2 s1))
        (clbSpinEdgeGauge g2 g0 s2) = xor (xor s0 s1) s2 := by
  decide

/-- Headline Theorem 1 (`2T` Spinor-Sign `{±1}` Link Resolution vs 0-Link `3^k` Odd Obstruction).
    Scope: Proves that for every `k : ℕ`, `3^k` is odd and `det(-I_{3^k}) = -1 ≠ 1` over `ℂ`, while
    embedding the oriented-edge `{±1}` spinor-sign register in `2T = SL(2, 3)` via `clbSpinSign`
    achieves exact `det = +1`, exact unitarity, exact `ℤ₂` homomorphism
    `clbSpinSign (xor a b) = clbSpinSign a * clbSpinSign b`, nontrivial `2π` flip
    `clbSpinSign true = -I_2 ≠ I_2`, and exact local `ℤ₂` gauge invariance of every closed
    triangular spinor-sign holonomy across all `2^6 = 64` assignments.
    Does not prove: Full 4D dynamical continuum Dirac spinor propagation or dynamical spin-statistics
    emergence on an unbounded `{3,4,3,4}` lattice. -/
theorem thm_clb_spinor_sign_link_resolves_odd_3k_obstruction :
    (∀ k : ℕ,
      3 ^ k % 2 = 1 ∧
      (-(1 : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ)).det = -1 ∧
      (-(1 : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ)).det ≠ 1) ∧
    (∀ b : Bool,
      (clbSpinSign b).det = 1 ∧
      (clbSpinSign b)ᴴ * clbSpinSign b = 1 ∧
      clbSpinSign b * (clbSpinSign b)ᴴ = 1) ∧
    (∀ a b : Bool, clbSpinSign (xor a b) = clbSpinSign a * clbSpinSign b) ∧
    (clbSpinSign true = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      clbSpinSign true ≠ (1 : Matrix (Fin 2) (Fin 2) ℂ)) ∧
    (∀ g0 g1 g2 s0 s1 s2 : Bool,
      xor (xor (clbSpinEdgeGauge g0 g1 s0) (clbSpinEdgeGauge g1 g2 s1))
        (clbSpinEdgeGauge g2 g0 s2) = xor (xor s0 s1) s2) := by
  refine ⟨?_, ?_, clb_spinSign_mul, ⟨clb_spinSign_true, clb_spinSign_true_ne_one⟩,
    clb_spinSign_tri_gauge_inv⟩
  · intro k
    have hDet := clb_det_neg_id_3k k
    refine ⟨clb_three_pow_odd k, hDet, ?_⟩
    rw [hDet]
    norm_num
  · intro b
    exact ⟨clb_spinSign_det b, (clb_spinSign_unitary b).1, (clb_spinSign_unitary b).2⟩

/-! ## Section 2: Concrete 4-Vertex Link-Matter Pocket Automaton `U_*`, Gauge Covariance & `V1` -/

/-- Basis index of the `4`-vertex closed-plaquette link-matter pocket automaton:
    `none` is the neutral quiescent vacuum `|V1⟩`, and `some (v, dir, c)` is a localized
    matter excitation at vertex `v : Fin 4`, orientation `dir : Bool` (`false` = forward
    `v → v + 1`, `true` = backward `v → v - 1`), and fundamental color `c : Fin 3`. -/
abbrev ClbPocketBasis := Option (Fin 4 × Bool × Fin 3)

/-- Complex pocket wavefunction on the `25`-state link-matter pocket (`1` vacuum + `24` matter). -/
abbrev ClbPocketState := ClbPocketBasis → ℂ

/-- Exact `ℤ₂` spinor-sign phase `{+1, -1}` corresponding to `clbSpinSign b = ±I_2 ∈ 2T`. -/
def clbSpinPhase (b : Bool) : ℂ :=
  if b then -1 else 1

/-- Explicit oriented-edge gauge link configuration `L` on the `4`-vertex closed plaquette
    (`e : Fin 4` oriented from vertex `e` to vertex `e + 1`) carrying both a `ℤ₂` spinor-sign
    link `spin e : Bool` and an exact unitary color matrix `color e ∈ U(3)`. -/
structure ClbPocketLinks where
  spin : Fin 4 → Bool
  color : Fin 4 → Matrix (Fin 3) (Fin 3) ℂ
  color_unitary_left : ∀ e : Fin 4, (color e)ᴴ * color e = 1
  color_unitary_right : ∀ e : Fin 4, color e * (color e)ᴴ = 1

/-- Explicit local vertex gauge transformation `g` on the `4`-vertex pocket assigning both a
    `ℤ₂` spinor sign `spin v : Bool` and a unitary `U(3)` color frame `color v` to each vertex. -/
structure ClbPocketGauge where
  spin : Fin 4 → Bool
  color : Fin 4 → Matrix (Fin 3) (Fin 3) ℂ
  color_unitary_left : ∀ v : Fin 4, (color v)ᴴ * color v = 1
  color_unitary_right : ∀ v : Fin 4, color v * (color v)ᴴ = 1

/-- Local gauge transformation `L^g` acting on every oriented edge `e : e → e + 1` via
    `s_e ↦ g_{e+1} s_e g_e` and `U_e ↦ G_{e+1} U_e G_eᴴ`. -/
def clbGaugeLinks (g : ClbPocketGauge) (L : ClbPocketLinks) : ClbPocketLinks where
  spin := fun e => clbSpinEdgeGauge (g.spin e) (g.spin (e + 1)) (L.spin e)
  color := fun e => g.color (e + 1) * L.color e * (g.color e)ᴴ
  color_unitary_left := fun e => by
    have hL := L.color_unitary_left e
    have hGe := g.color_unitary_right e
    have hGv := g.color_unitary_left (e + 1)
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
    calc
      g.color e * ((L.color e)ᴴ * (g.color (e + 1))ᴴ) *
          (g.color (e + 1) * L.color e * (g.color e)ᴴ)
        = g.color e * ((L.color e)ᴴ * (((g.color (e + 1))ᴴ * g.color (e + 1)) * L.color e)) *
            (g.color e)ᴴ := by simp only [Matrix.mul_assoc]
      _ = g.color e * ((L.color e)ᴴ * L.color e) * (g.color e)ᴴ := by rw [hGv, Matrix.one_mul]
      _ = g.color e * (g.color e)ᴴ := by rw [hL, Matrix.mul_one]
      _ = 1 := hGe
  color_unitary_right := fun e => by
    have hL := L.color_unitary_right e
    have hGe := g.color_unitary_left e
    have hGv := g.color_unitary_right (e + 1)
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
    calc
      g.color (e + 1) * L.color e * (g.color e)ᴴ *
          (g.color e * ((L.color e)ᴴ * (g.color (e + 1))ᴴ))
        = g.color (e + 1) * (L.color e * (((g.color e)ᴴ * g.color e) * (L.color e)ᴴ)) *
            (g.color (e + 1))ᴴ := by simp only [Matrix.mul_assoc]
      _ = g.color (e + 1) * (L.color e * (L.color e)ᴴ) * (g.color (e + 1))ᴴ := by
            rw [hGe, Matrix.one_mul]
      _ = g.color (e + 1) * (g.color (e + 1))ᴴ := by rw [hL, Matrix.mul_one]
      _ = 1 := hGv

/-- Local vertex gauge transformation `G ψ` acting trivially on the neutral vacuum `|V1⟩` and by
    `s_g(v) G_v` on every matter excitation at vertex `v`. -/
def clbGaugeState (g : ClbPocketGauge) (ψ : ClbPocketState) : ClbPocketState
  | none => ψ none
  | some (v, dir, c) =>
      clbSpinPhase (g.spin v) * ∑ c' : Fin 3, g.color v c c' * ψ (some (v, dir, c'))

/-- Neutral quiescent vacuum basis vector `|V1⟩` supported solely on `none`. -/
def clbV1State : ClbPocketState
  | none => 1
  | some _ => 0

/-- Exact `ℓ²` squared norm `∑_b |ψ(b)|^2` (as a complex sum `∑_b star(ψ b) * ψ b`). -/
def clbNormSq (ψ : ClbPocketState) : ℂ :=
  ∑ b : ClbPocketBasis, star (ψ b) * ψ b

/-- Gauge-invariant `4`-edge spinor-sign plaquette holonomy around the closed `4`-cycle. -/
def clbSpinHol (L : ClbPocketLinks) : Bool :=
  xor (xor (xor (L.spin 0) (L.spin 1)) (L.spin 2)) (L.spin 3)

/-- Ordered `4`-edge `U(3)` color plaquette holonomy `W = U_3 U_2 U_1 U_0`. -/
def clbColorHol (L : ClbPocketLinks) : Matrix (Fin 3) (Fin 3) ℂ :=
  L.color 3 * L.color 2 * L.color 1 * L.color 0

/-- Real gauge-invariant plaquette holonomy angle combining `ℤ₂` spinor sign and `Re Tr(W)`. -/
def clbPlaqAngle (φ : ℝ) (L : ClbPocketLinks) : ℝ :=
  φ * ((if clbSpinHol L then (-1 : ℝ) else 1) + (Matrix.trace (clbColorHol L)).re)

/-- Gauge-invariant plaquette phase depending on both the `ℤ₂` spinor holonomy and `Re Tr(W)`. -/
noncomputable def clbPlaqPhase (φ : ℝ) (L : ClbPocketLinks) : ℂ :=
  Complex.exp (-(Complex.I * (clbPlaqAngle φ L : ℂ)))

/-- Layer 1: Local direction half-coin `D(θ) = exp(-i θ σ_x)` acting on `(dir = false, true)` at
    every vertex and color while fixing `|V1⟩`. -/
noncomputable def clbPocketCoin (θ : ℝ) (ψ : ClbPocketState) : ClbPocketState
  | none => ψ none
  | some (v, false, c) =>
      (Real.cos θ : ℂ) * ψ (some (v, false, c)) -
        Complex.I * (Real.sin θ : ℂ) * ψ (some (v, true, c))
  | some (v, true, c) =>
      -(Complex.I * (Real.sin θ : ℂ)) * ψ (some (v, false, c)) +
        (Real.cos θ : ℂ) * ψ (some (v, true, c))

/-- Layer 2: Gauge-invariant spin-plus-color plaquette holonomy phase `M_plaq(φ, L)` acting on
    active matter while fixing the quiescent vacuum `|V1⟩` identically. -/
noncomputable def clbPocketPlaq (φ : ℝ) (L : ClbPocketLinks) (ψ : ClbPocketState) : ClbPocketState
  | none => ψ none
  | some x => clbPlaqPhase φ L * ψ (some x)

/-- Layer 3: Covariant parallel-transport stream `S_cov[L]` shifting `false` excitations along
    `v - 1 → v` by `s_{v-1} U_{v-1}` and `true` excitations along `v + 1 → v` by `s_v U_vᴴ`. -/
def clbPocketStream (L : ClbPocketLinks) (ψ : ClbPocketState) : ClbPocketState
  | none => ψ none
  | some (v, false, c) =>
      clbSpinPhase (L.spin (v - 1)) *
        ∑ c' : Fin 3, L.color (v - 1) c c' * ψ (some (v - 1, false, c'))
  | some (v, true, c) =>
      clbSpinPhase (L.spin v) *
        ∑ c' : Fin 3, (L.color v)ᴴ c c' * ψ (some (v + 1, true, c'))

/-- Exact adjoint covariant parallel-transport stream `S_cov[L]ᴴ`. -/
def clbPocketStreamInv (L : ClbPocketLinks) (ψ : ClbPocketState) : ClbPocketState
  | none => ψ none
  | some (v, false, c) =>
      clbSpinPhase (L.spin v) *
        ∑ c' : Fin 3, (L.color v)ᴴ c c' * ψ (some (v + 1, false, c'))
  | some (v, true, c) =>
      clbSpinPhase (L.spin (v - 1)) *
        ∑ c' : Fin 3, L.color (v - 1) c c' * ψ (some (v - 1, true, c'))

/-- Palindromic canonical `4`-vertex link-matter pocket beat
    `U_*(θ, φ, L) = S_cov[L] ∘ D(θ) ∘ M_plaq(φ, L) ∘ D(θ)`. -/
noncomputable def clbPocketBeat (θ φ : ℝ) (L : ClbPocketLinks) (ψ : ClbPocketState) :
    ClbPocketState :=
  clbPocketStream L (clbPocketCoin θ (clbPocketPlaq φ L (clbPocketCoin θ ψ)))

/-- Explicit exact inverse pocket beat
    `U_*(θ, φ, L)ᴴ = D(-θ) ∘ M_plaq(-φ, L) ∘ D(-θ) ∘ S_cov[L]ᴴ`. -/
noncomputable def clbPocketBeatInv (θ φ : ℝ) (L : ClbPocketLinks) (ψ : ClbPocketState) :
    ClbPocketState :=
  clbPocketCoin (-θ) (clbPocketPlaq (-φ) L (clbPocketCoin (-θ) (clbPocketStreamInv L ψ)))

/-- Concrete flat identity link configuration `L_id` on the `4`-vertex pocket. -/
def clbIdLinks : ClbPocketLinks where
  spin := fun _ => false
  color := fun _ => 1
  color_unitary_left := fun _ => by simp
  color_unitary_right := fun _ => by simp

/-- Cyclic color-shift matrix `X_3 ∈ SU(3)` over `ℂ` (`0 ↦ 1 ↦ 2 ↦ 0`). -/
def clbX3C : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j => if (i.val + 2) % 3 = j.val then 1 else 0

private theorem clb_x3c_unitary :
    clbX3Cᴴ * clbX3C = 1 ∧ clbX3C * clbX3Cᴴ = 1 := by
  constructor <;>
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> simp [clbX3C, Matrix.conjTranspose_apply]

/-- Concrete link configuration carrying `X_3` color transport on edge `0 : 0 → 1`. -/
def clbShiftLinks : ClbPocketLinks where
  spin := fun _ => false
  color := fun e => if e = 0 then clbX3C else 1
  color_unitary_left := fun e => by
    by_cases h : e = 0
    · subst h; simpa using clb_x3c_unitary.1
    · simp [h]
  color_unitary_right := fun e => by
    by_cases h : e = 0
    · subst h; simpa using clb_x3c_unitary.2
    · simp [h]

/-- Single localized matter excitation at vertex `0`, forward direction, color `0`. -/
def clbSeedMatterState : ClbPocketState
  | some (0, false, 0) => 1
  | _ => 0

private theorem clb_spinPhase_xor (a b : Bool) :
    clbSpinPhase (xor a b) = clbSpinPhase a * clbSpinPhase b := by
  cases a <;> cases b <;> simp [clbSpinPhase]

private theorem clb_spinPhase_mul_self (b : Bool) :
    clbSpinPhase b * clbSpinPhase b = 1 := by
  cases b <;> simp [clbSpinPhase]

private theorem clb_spinPhase_star (b : Bool) :
    star (clbSpinPhase b) = clbSpinPhase b := by
  cases b <;> simp [clbSpinPhase]

private theorem clb_exp_neg_conj (φ : ℝ) :
    star (Complex.exp (-(Complex.I * (φ : ℂ)))) = Complex.exp (Complex.I * (φ : ℂ)) := by
  rw [Complex.star_def, ← Complex.exp_conj, map_neg, map_mul, Complex.conj_I,
    Complex.conj_ofReal, neg_mul, neg_neg]

private theorem clb_plaqPhase_unit (φ : ℝ) (L : ClbPocketLinks) :
    star (clbPlaqPhase φ L) * clbPlaqPhase φ L = 1 := by
  unfold clbPlaqPhase
  rw [clb_exp_neg_conj (clbPlaqAngle φ L), ← Complex.exp_add]
  simp

private theorem clb_plaqPhase_inv (φ : ℝ) (L : ClbPocketLinks) :
    clbPlaqPhase (-φ) L * clbPlaqPhase φ L = 1 ∧
    clbPlaqPhase φ L * clbPlaqPhase (-φ) L = 1 := by
  have hNeg : clbPlaqAngle (-φ) L = -clbPlaqAngle φ L := by
    unfold clbPlaqAngle
    ring
  unfold clbPlaqPhase
  rw [hNeg, Complex.ofReal_neg]
  constructor
  · rw [← Complex.exp_add]
    have h0 : -(Complex.I * -(clbPlaqAngle φ L : ℂ)) + -(Complex.I * (clbPlaqAngle φ L : ℂ)) = 0 := by
      ring
    rw [h0, Complex.exp_zero]
  · rw [← Complex.exp_add]
    have h0 : -(Complex.I * (clbPlaqAngle φ L : ℂ)) + -(Complex.I * -(clbPlaqAngle φ L : ℂ)) = 0 := by
      ring
    rw [h0, Complex.exp_zero]

private theorem clb_spinHol_gauge_inv (g : ClbPocketGauge) (L : ClbPocketLinks) :
    clbSpinHol (clbGaugeLinks g L) = clbSpinHol L := by
  unfold clbSpinHol clbGaugeLinks clbSpinEdgeGauge
  have h0 : (0 : Fin 4) + 1 = 1 := by decide
  have h1 : (1 : Fin 4) + 1 = 2 := by decide
  have h2 : (2 : Fin 4) + 1 = 3 := by decide
  have h3 : (3 : Fin 4) + 1 = 0 := by decide
  simp only [h0, h1, h2, h3]
  cases g.spin 0 <;> cases g.spin 1 <;> cases g.spin 2 <;> cases g.spin 3 <;>
    cases L.spin 0 <;> cases L.spin 1 <;> cases L.spin 2 <;> cases L.spin 3 <;> rfl

private theorem clb_colorHol_trace_gauge_inv (g : ClbPocketGauge) (L : ClbPocketLinks) :
    Matrix.trace (clbColorHol (clbGaugeLinks g L)) = Matrix.trace (clbColorHol L) := by
  unfold clbColorHol clbGaugeLinks
  have h0 : (0 : Fin 4) + 1 = 1 := by decide
  have h1 : (1 : Fin 4) + 1 = 2 := by decide
  have h2 : (2 : Fin 4) + 1 = 3 := by decide
  have h3 : (3 : Fin 4) + 1 = 0 := by decide
  simp only [h0, h1, h2, h3]
  have hg1 := g.color_unitary_left 1
  have hg2 := g.color_unitary_left 2
  have hg3 := g.color_unitary_left 3
  have hg0 := g.color_unitary_left 0
  have hConj :
      g.color 0 * L.color 3 * (g.color 3)ᴴ * (g.color 3 * L.color 2 * (g.color 2)ᴴ) *
          (g.color 2 * L.color 1 * (g.color 1)ᴴ) * (g.color 1 * L.color 0 * (g.color 0)ᴴ) =
        g.color 0 * (L.color 3 * L.color 2 * L.color 1 * L.color 0) * (g.color 0)ᴴ := by
    calc
      g.color 0 * L.color 3 * (g.color 3)ᴴ * (g.color 3 * L.color 2 * (g.color 2)ᴴ) *
          (g.color 2 * L.color 1 * (g.color 1)ᴴ) * (g.color 1 * L.color 0 * (g.color 0)ᴴ)
        = g.color 0 * (L.color 3 * (((g.color 3)ᴴ * g.color 3) * (L.color 2 *
            (((g.color 2)ᴴ * g.color 2) * (L.color 1 * (((g.color 1)ᴴ * g.color 1) *
            L.color 0)))))) * (g.color 0)ᴴ := by simp only [Matrix.mul_assoc]
      _ = g.color 0 * (L.color 3 * (L.color 2 * (L.color 1 * L.color 0))) * (g.color 0)ᴴ := by
            rw [hg3, hg2, hg1, Matrix.one_mul, Matrix.one_mul, Matrix.one_mul]
      _ = g.color 0 * (L.color 3 * L.color 2 * L.color 1 * L.color 0) * (g.color 0)ᴴ := by
            simp only [Matrix.mul_assoc]
  rw [hConj, Matrix.trace_mul_cycle, ← Matrix.mul_assoc, hg0, Matrix.one_mul]

private theorem clb_plaqPhase_gauge_inv (φ : ℝ) (g : ClbPocketGauge) (L : ClbPocketLinks) :
    clbPlaqPhase φ (clbGaugeLinks g L) = clbPlaqPhase φ L := by
  unfold clbPlaqPhase clbPlaqAngle
  rw [clb_spinHol_gauge_inv, clb_colorHol_trace_gauge_inv]

private theorem clb_mat3_mul_sum (A B : Matrix (Fin 3) (Fin 3) ℂ) (w : Fin 3 → ℂ) (c : Fin 3) :
    (∑ k : Fin 3, A c k * ∑ j : Fin 3, B k j * w j) =
      ∑ j : Fin 3, (A * B) c j * w j := by
  calc
    (∑ k : Fin 3, A c k * ∑ j : Fin 3, B k j * w j)
      = ∑ k : Fin 3, ∑ j : Fin 3, A c k * (B k j * w j) := by
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [Finset.mul_sum]
    _ = ∑ j : Fin 3, ∑ k : Fin 3, A c k * B k j * w j := by
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => by ring
    _ = ∑ j : Fin 3, (A * B) c j * w j := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [← Finset.sum_mul, Matrix.mul_apply]

private theorem clb_unitary3_mulVec_cancel (A B : Matrix (Fin 3) (Fin 3) ℂ)
    (hAB : A * B = 1) (w : Fin 3 → ℂ) (c : Fin 3) :
    (∑ k : Fin 3, A c k * ∑ j : Fin 3, B k j * w j) = w c := by
  rw [clb_mat3_mul_sum, hAB]
  simp [Matrix.one_apply]

private theorem clb_unitary3_normSq (U : Matrix (Fin 3) (Fin 3) ℂ)
    (hU : Uᴴ * U = 1) (w : Fin 3 → ℂ) :
    (∑ c : Fin 3, star (∑ k : Fin 3, U c k * w k) * (∑ k : Fin 3, U c k * w k)) =
      ∑ k : Fin 3, star (w k) * w k := by
  calc
    (∑ c : Fin 3, star (∑ k : Fin 3, U c k * w k) * (∑ k : Fin 3, U c k * w k))
      = ∑ c : Fin 3, ∑ j : Fin 3, ∑ k : Fin 3,
          star (w j) * (Uᴴ j c * U c k) * w k := by
          refine Finset.sum_congr rfl fun c _ => ?_
          rw [star_sum, Finset.sum_mul]
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [star_mul', Matrix.conjTranspose_apply]
          ring
    _ = ∑ j : Fin 3, ∑ k : Fin 3, star (w j) * (∑ c : Fin 3, Uᴴ j c * U c k) * w k := by
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [Finset.mul_sum, Finset.sum_mul]
    _ = ∑ j : Fin 3, ∑ k : Fin 3, star (w j) * (1 : Matrix (Fin 3) (Fin 3) ℂ) j k * w k := by
          refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => ?_
          have hjk := congrFun (congrFun hU j) k
          rw [Matrix.mul_apply] at hjk
          rw [hjk]
    _ = ∑ k : Fin 3, star (w k) * w k := by
          simp [Matrix.one_apply]

private theorem clb_pocketCoin_inv (θ : ℝ) (ψ : ClbPocketState) :
    clbPocketCoin (-θ) (clbPocketCoin θ ψ) = ψ ∧
    clbPocketCoin θ (clbPocketCoin (-θ) ψ) = ψ := by
  have hCS : ((Real.cos θ : ℂ) ^ 2) + ((Real.sin θ : ℂ) ^ 2) = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq θ
  have hI : Complex.I * Complex.I = -1 := Complex.I_mul_I
  constructor
  · ext b
    rcases b with _ | ⟨v, dir, c⟩
    · rfl
    · cases dir with
      | false =>
        simp only [clbPocketCoin, Real.cos_neg, Real.sin_neg, Complex.ofReal_neg]
        linear_combination (ψ (some (v, false, c))) * (hCS - (Real.sin θ : ℂ) ^ 2 * hI)
      | true =>
        simp only [clbPocketCoin, Real.cos_neg, Real.sin_neg, Complex.ofReal_neg]
        linear_combination (ψ (some (v, true, c))) * (hCS - (Real.sin θ : ℂ) ^ 2 * hI)
  · ext b
    rcases b with _ | ⟨v, dir, c⟩
    · rfl
    · cases dir with
      | false =>
        simp only [clbPocketCoin, Real.cos_neg, Real.sin_neg, Complex.ofReal_neg]
        linear_combination (ψ (some (v, false, c))) * (hCS - (Real.sin θ : ℂ) ^ 2 * hI)
      | true =>
        simp only [clbPocketCoin, Real.cos_neg, Real.sin_neg, Complex.ofReal_neg]
        linear_combination (ψ (some (v, true, c))) * (hCS - (Real.sin θ : ℂ) ^ 2 * hI)

private theorem clb_pocketPlaq_inv (φ : ℝ) (L : ClbPocketLinks) (ψ : ClbPocketState) :
    clbPocketPlaq (-φ) L (clbPocketPlaq φ L ψ) = ψ ∧
    clbPocketPlaq φ L (clbPocketPlaq (-φ) L ψ) = ψ := by
  obtain ⟨hL, hR⟩ := clb_plaqPhase_inv φ L
  constructor <;>
  · ext b
    rcases b with _ | x
    · rfl
    · simp only [clbPocketPlaq, ← mul_assoc, hL, hR, one_mul]

private theorem clb_pocketStream_inv (L : ClbPocketLinks) (ψ : ClbPocketState) :
    clbPocketStreamInv L (clbPocketStream L ψ) = ψ ∧
    clbPocketStream L (clbPocketStreamInv L ψ) = ψ := by
  constructor
  · ext b
    rcases b with _ | ⟨v, dir, c⟩
    · rfl
    · cases dir with
      | false =>
        simp only [clbPocketStreamInv, clbPocketStream, add_sub_cancel_right]
        calc
          clbSpinPhase (L.spin v) *
              ∑ c' : Fin 3, (L.color v)ᴴ c c' *
                (clbSpinPhase (L.spin v) * ∑ k : Fin 3, L.color v c' k * ψ (some (v, false, k)))
            = (clbSpinPhase (L.spin v) * clbSpinPhase (L.spin v)) *
                ∑ c' : Fin 3, (L.color v)ᴴ c c' *
                  ∑ k : Fin 3, L.color v c' k * ψ (some (v, false, k)) := by
                rw [Finset.mul_sum, Finset.mul_sum]
                refine Finset.sum_congr rfl fun c' _ => by ring
          _ = ψ (some (v, false, c)) := by
                rw [clb_spinPhase_mul_self, one_mul]
                exact clb_unitary3_mulVec_cancel (L.color v)ᴴ (L.color v)
                  (L.color_unitary_left v) (fun k => ψ (some (v, false, k))) c
      | true =>
        simp only [clbPocketStreamInv, clbPocketStream, sub_add_cancel]
        calc
          clbSpinPhase (L.spin (v - 1)) *
              ∑ c' : Fin 3, L.color (v - 1) c c' *
                (clbSpinPhase (L.spin (v - 1)) *
                  ∑ k : Fin 3, (L.color (v - 1))ᴴ c' k * ψ (some (v, true, k)))
            = (clbSpinPhase (L.spin (v - 1)) * clbSpinPhase (L.spin (v - 1))) *
                ∑ c' : Fin 3, L.color (v - 1) c c' *
                  ∑ k : Fin 3, (L.color (v - 1))ᴴ c' k * ψ (some (v, true, k)) := by
                rw [Finset.mul_sum, Finset.mul_sum]
                refine Finset.sum_congr rfl fun c' _ => by ring
          _ = ψ (some (v, true, c)) := by
                rw [clb_spinPhase_mul_self, one_mul]
                exact clb_unitary3_mulVec_cancel (L.color (v - 1)) (L.color (v - 1))ᴴ
                  (L.color_unitary_right (v - 1)) (fun k => ψ (some (v, true, k))) c
  · ext b
    rcases b with _ | ⟨v, dir, c⟩
    · rfl
    · cases dir with
      | false =>
        simp only [clbPocketStream, clbPocketStreamInv, sub_add_cancel]
        calc
          clbSpinPhase (L.spin (v - 1)) *
              ∑ c' : Fin 3, L.color (v - 1) c c' *
                (clbSpinPhase (L.spin (v - 1)) *
                  ∑ k : Fin 3, (L.color (v - 1))ᴴ c' k * ψ (some (v, false, k)))
            = (clbSpinPhase (L.spin (v - 1)) * clbSpinPhase (L.spin (v - 1))) *
                ∑ c' : Fin 3, L.color (v - 1) c c' *
                  ∑ k : Fin 3, (L.color (v - 1))ᴴ c' k * ψ (some (v, false, k)) := by
                rw [Finset.mul_sum, Finset.mul_sum]
                refine Finset.sum_congr rfl fun c' _ => by ring
          _ = ψ (some (v, false, c)) := by
                rw [clb_spinPhase_mul_self, one_mul]
                exact clb_unitary3_mulVec_cancel (L.color (v - 1)) (L.color (v - 1))ᴴ
                  (L.color_unitary_right (v - 1)) (fun k => ψ (some (v, false, k))) c
      | true =>
        simp only [clbPocketStream, clbPocketStreamInv, add_sub_cancel_right]
        calc
          clbSpinPhase (L.spin v) *
              ∑ c' : Fin 3, (L.color v)ᴴ c c' *
                (clbSpinPhase (L.spin v) * ∑ k : Fin 3, L.color v c' k * ψ (some (v, true, k)))
            = (clbSpinPhase (L.spin v) * clbSpinPhase (L.spin v)) *
                ∑ c' : Fin 3, (L.color v)ᴴ c c' *
                  ∑ k : Fin 3, L.color v c' k * ψ (some (v, true, k)) := by
                rw [Finset.mul_sum, Finset.mul_sum]
                refine Finset.sum_congr rfl fun c' _ => by ring
          _ = ψ (some (v, true, c)) := by
                rw [clb_spinPhase_mul_self, one_mul]
                exact clb_unitary3_mulVec_cancel (L.color v)ᴴ (L.color v)
                  (L.color_unitary_left v) (fun k => ψ (some (v, true, k))) c

private theorem clb_pocketBeat_inv (θ φ : ℝ) (L : ClbPocketLinks) (ψ : ClbPocketState) :
    clbPocketBeatInv θ φ L (clbPocketBeat θ φ L ψ) = ψ ∧
    clbPocketBeat θ φ L (clbPocketBeatInv θ φ L ψ) = ψ := by
  unfold clbPocketBeat clbPocketBeatInv
  constructor
  · rw [(clb_pocketStream_inv L _).1, (clb_pocketCoin_inv θ _).1,
      (clb_pocketPlaq_inv φ L _).1, (clb_pocketCoin_inv θ _).1]
  · rw [(clb_pocketCoin_inv θ _).2, (clb_pocketPlaq_inv φ L _).2,
      (clb_pocketCoin_inv θ _).2, (clb_pocketStream_inv L _).2]

private theorem clb_normSq_split (ψ : ClbPocketState) :
    clbNormSq ψ =
      star (ψ none) * ψ none +
        ∑ v : Fin 4, ∑ dir : Bool, ∑ c : Fin 3,
          star (ψ (some (v, dir, c))) * ψ (some (v, dir, c)) := by
  unfold clbNormSq
  rw [Fintype.sum_option, Fintype.sum_prod_type]
  congr 1
  refine Finset.sum_congr rfl fun v _ => ?_
  rw [Fintype.sum_prod_type]

private theorem clb_pocketCoin_normSq (θ : ℝ) (ψ : ClbPocketState) :
    clbNormSq (clbPocketCoin θ ψ) = clbNormSq ψ := by
  have hCS : ((Real.cos θ : ℂ) ^ 2) + ((Real.sin θ : ℂ) ^ 2) = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq θ
  have hI : Complex.I * Complex.I = -1 := Complex.I_mul_I
  have hStarCos : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := Complex.conj_ofReal _
  have hStarSin : star (Real.sin θ : ℂ) = (Real.sin θ : ℂ) := Complex.conj_ofReal _
  have hStarI : star Complex.I = -Complex.I := by
    rw [Complex.star_def, Complex.conj_I]
  rw [clb_normSq_split, clb_normSq_split]
  congr 1
  refine Finset.sum_congr rfl fun v _ => ?_
  rw [Fintype.sum_bool, Fintype.sum_bool, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun c _ => ?_
  simp only [clbPocketCoin, star_sub, star_add, star_neg, star_mul', hStarCos, hStarSin, hStarI]
  linear_combination
    (star (ψ (some (v, false, c))) * ψ (some (v, false, c)) +
      star (ψ (some (v, true, c))) * ψ (some (v, true, c))) *
      (hCS - (Real.sin θ : ℂ) ^ 2 * hI)

private theorem clb_pocketPlaq_normSq (φ : ℝ) (L : ClbPocketLinks) (ψ : ClbPocketState) :
    clbNormSq (clbPocketPlaq φ L ψ) = clbNormSq ψ := by
  have hUnit := clb_plaqPhase_unit φ L
  rw [clb_normSq_split, clb_normSq_split]
  congr 1
  refine Finset.sum_congr rfl fun v _ => Finset.sum_congr rfl fun dir _ =>
    Finset.sum_congr rfl fun c _ => ?_
  simp only [clbPocketPlaq, star_mul']
  calc
    star (clbPlaqPhase φ L) * star (ψ (some (v, dir, c))) *
        (clbPlaqPhase φ L * ψ (some (v, dir, c)))
      = (star (clbPlaqPhase φ L) * clbPlaqPhase φ L) *
          (star (ψ (some (v, dir, c))) * ψ (some (v, dir, c))) := by ring
    _ = star (ψ (some (v, dir, c))) * ψ (some (v, dir, c)) := by rw [hUnit, one_mul]

private theorem clb_pocketStream_normSq (L : ClbPocketLinks) (ψ : ClbPocketState) :
    clbNormSq (clbPocketStream L ψ) = clbNormSq ψ := by
  rw [clb_normSq_split, clb_normSq_split]
  congr 1
  simp only [Fintype.sum_bool, Finset.sum_add_distrib]
  congr 1
  · have hRow : ∀ v : Fin 4,
        (∑ c : Fin 3, star (clbPocketStream L ψ (some (v, true, c))) *
            clbPocketStream L ψ (some (v, true, c))) =
          ∑ k : Fin 3, star (ψ (some (v + 1, true, k))) * ψ (some (v + 1, true, k)) := by
      intro v
      have hSpin : star (clbSpinPhase (L.spin v)) * clbSpinPhase (L.spin v) = 1 := by
        rw [clb_spinPhase_star, clb_spinPhase_mul_self]
      calc
        (∑ c : Fin 3, star (clbPocketStream L ψ (some (v, true, c))) *
            clbPocketStream L ψ (some (v, true, c)))
          = (star (clbSpinPhase (L.spin v)) * clbSpinPhase (L.spin v)) *
              ∑ c : Fin 3,
                star (∑ k : Fin 3, (L.color v)ᴴ c k * ψ (some (v + 1, true, k))) *
                  (∑ k : Fin 3, (L.color v)ᴴ c k * ψ (some (v + 1, true, k))) := by
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun c _ => ?_
              simp only [clbPocketStream, star_mul']
              ring
        _ = ∑ k : Fin 3, star (ψ (some (v + 1, true, k))) * ψ (some (v + 1, true, k)) := by
              rw [hSpin, one_mul]
              have hUU : ((L.color v)ᴴ)ᴴ * (L.color v)ᴴ = 1 := by
                rw [Matrix.conjTranspose_conjTranspose]
                exact L.color_unitary_right v
              exact clb_unitary3_normSq (L.color v)ᴴ hUU (fun k => ψ (some (v + 1, true, k)))
    simp_rw [hRow]
    rw [Fin.sum_univ_four, Fin.sum_univ_four]
    have h0 : (0 : Fin 4) + 1 = 1 := by decide
    have h1 : (1 : Fin 4) + 1 = 2 := by decide
    have h2 : (2 : Fin 4) + 1 = 3 := by decide
    have h3 : (3 : Fin 4) + 1 = 0 := by decide
    simp only [h0, h1, h2, h3]
    ring
  · have hRow : ∀ v : Fin 4,
        (∑ c : Fin 3, star (clbPocketStream L ψ (some (v, false, c))) *
            clbPocketStream L ψ (some (v, false, c))) =
          ∑ k : Fin 3, star (ψ (some (v - 1, false, k))) * ψ (some (v - 1, false, k)) := by
      intro v
      have hSpin : star (clbSpinPhase (L.spin (v - 1))) * clbSpinPhase (L.spin (v - 1)) = 1 := by
        rw [clb_spinPhase_star, clb_spinPhase_mul_self]
      calc
        (∑ c : Fin 3, star (clbPocketStream L ψ (some (v, false, c))) *
            clbPocketStream L ψ (some (v, false, c)))
          = (star (clbSpinPhase (L.spin (v - 1))) * clbSpinPhase (L.spin (v - 1))) *
              ∑ c : Fin 3,
                star (∑ k : Fin 3, L.color (v - 1) c k * ψ (some (v - 1, false, k))) *
                  (∑ k : Fin 3, L.color (v - 1) c k * ψ (some (v - 1, false, k))) := by
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun c _ => ?_
              simp only [clbPocketStream, star_mul']
              ring
        _ = ∑ k : Fin 3, star (ψ (some (v - 1, false, k))) * ψ (some (v - 1, false, k)) := by
              rw [hSpin, one_mul]
              exact clb_unitary3_normSq (L.color (v - 1)) (L.color_unitary_left (v - 1))
                (fun k => ψ (some (v - 1, false, k)))
    simp_rw [hRow]
    rw [Fin.sum_univ_four, Fin.sum_univ_four]
    have h0 : (0 : Fin 4) - 1 = 3 := by decide
    have h1 : (1 : Fin 4) - 1 = 0 := by decide
    have h2 : (2 : Fin 4) - 1 = 1 := by decide
    have h3 : (3 : Fin 4) - 1 = 2 := by decide
    simp only [h0, h1, h2, h3]
    ring

private theorem clb_pocketBeat_normSq (θ φ : ℝ) (L : ClbPocketLinks) (ψ : ClbPocketState) :
    clbNormSq (clbPocketBeat θ φ L ψ) = clbNormSq ψ := by
  unfold clbPocketBeat
  rw [clb_pocketStream_normSq, clb_pocketCoin_normSq, clb_pocketPlaq_normSq, clb_pocketCoin_normSq]

private theorem clb_pocketCoin_gauge_cov (θ : ℝ) (g : ClbPocketGauge) (ψ : ClbPocketState) :
    clbPocketCoin θ (clbGaugeState g ψ) = clbGaugeState g (clbPocketCoin θ ψ) := by
  ext b
  rcases b with _ | ⟨v, dir, c⟩
  · rfl
  · cases dir with
    | false =>
      simp only [clbPocketCoin, clbGaugeState]
      rw [Finset.mul_sum, Finset.mul_sum, Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib,
        Finset.mul_sum]
      refine Finset.sum_congr rfl fun k _ => by ring
    | true =>
      simp only [clbPocketCoin, clbGaugeState]
      rw [Finset.mul_sum, Finset.mul_sum, Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib,
        Finset.mul_sum]
      refine Finset.sum_congr rfl fun k _ => by ring

private theorem clb_pocketPlaq_gauge_cov (φ : ℝ) (g : ClbPocketGauge) (L : ClbPocketLinks)
    (ψ : ClbPocketState) :
    clbPocketPlaq φ (clbGaugeLinks g L) (clbGaugeState g ψ) =
      clbGaugeState g (clbPocketPlaq φ L ψ) := by
  ext b
  rcases b with _ | ⟨v, dir, c⟩
  · rfl
  · simp only [clbPocketPlaq, clbGaugeState, clb_plaqPhase_gauge_inv]
    rw [Finset.mul_sum, Finset.mul_sum, Finset.mul_sum]
    refine Finset.sum_congr rfl fun k _ => by ring

private theorem clb_pocketStream_gauge_cov (g : ClbPocketGauge) (L : ClbPocketLinks)
    (ψ : ClbPocketState) :
    clbPocketStream (clbGaugeLinks g L) (clbGaugeState g ψ) =
      clbGaugeState g (clbPocketStream L ψ) := by
  ext b
  rcases b with _ | ⟨v, dir, c⟩
  · rfl
  · cases dir with
    | false =>
      simp only [clbPocketStream, clbGaugeState, clbGaugeLinks, clbSpinEdgeGauge, sub_add_cancel]
      have hSpin :
          clbSpinPhase (xor (xor (g.spin v) (L.spin (v - 1))) (g.spin (v - 1))) *
              clbSpinPhase (g.spin (v - 1)) =
            clbSpinPhase (g.spin v) * clbSpinPhase (L.spin (v - 1)) := by
        rw [clb_spinPhase_xor, clb_spinPhase_xor, mul_assoc, mul_assoc,
          clb_spinPhase_mul_self, mul_one]
      have hMat :
          (g.color v * L.color (v - 1) * (g.color (v - 1))ᴴ) * g.color (v - 1) =
            g.color v * L.color (v - 1) := by
        rw [Matrix.mul_assoc, Matrix.mul_assoc, g.color_unitary_left (v - 1), Matrix.mul_one]
      calc
        clbSpinPhase (xor (xor (g.spin v) (L.spin (v - 1))) (g.spin (v - 1))) *
            ∑ k : Fin 3, (g.color v * L.color (v - 1) * (g.color (v - 1))ᴴ) c k *
              (clbSpinPhase (g.spin (v - 1)) *
                ∑ j : Fin 3, g.color (v - 1) k j * ψ (some (v - 1, false, j)))
          = (clbSpinPhase (xor (xor (g.spin v) (L.spin (v - 1))) (g.spin (v - 1))) *
                clbSpinPhase (g.spin (v - 1))) *
              ∑ k : Fin 3, (g.color v * L.color (v - 1) * (g.color (v - 1))ᴴ) c k *
                ∑ j : Fin 3, g.color (v - 1) k j * ψ (some (v - 1, false, j)) := by
              rw [Finset.mul_sum, Finset.mul_sum]
              refine Finset.sum_congr rfl fun k _ => by ring
        _ = (clbSpinPhase (g.spin v) * clbSpinPhase (L.spin (v - 1))) *
              ∑ j : Fin 3, (g.color v * L.color (v - 1)) c j * ψ (some (v - 1, false, j)) := by
              rw [hSpin, clb_mat3_mul_sum, hMat]
        _ = clbSpinPhase (g.spin v) *
              ∑ k : Fin 3, g.color v c k *
                (clbSpinPhase (L.spin (v - 1)) *
                  ∑ j : Fin 3, L.color (v - 1) k j * ψ (some (v - 1, false, j))) := by
              rw [← clb_mat3_mul_sum, Finset.mul_sum, Finset.mul_sum]
              refine Finset.sum_congr rfl fun k _ => by ring
    | true =>
      simp only [clbPocketStream, clbGaugeState, clbGaugeLinks, clbSpinEdgeGauge]
      have hSpin :
          clbSpinPhase (xor (xor (g.spin (v + 1)) (L.spin v)) (g.spin v)) *
              clbSpinPhase (g.spin (v + 1)) =
            clbSpinPhase (g.spin v) * clbSpinPhase (L.spin v) := by
        rw [clb_spinPhase_xor, clb_spinPhase_xor]
        calc
          clbSpinPhase (g.spin (v + 1)) * clbSpinPhase (L.spin v) * clbSpinPhase (g.spin v) *
              clbSpinPhase (g.spin (v + 1))
            = (clbSpinPhase (g.spin (v + 1)) * clbSpinPhase (g.spin (v + 1))) *
                (clbSpinPhase (g.spin v) * clbSpinPhase (L.spin v)) := by ring
          _ = clbSpinPhase (g.spin v) * clbSpinPhase (L.spin v) := by
                rw [clb_spinPhase_mul_self, one_mul]
      have hMat :
          (g.color (v + 1) * L.color v * (g.color v)ᴴ)ᴴ * g.color (v + 1) =
            g.color v * (L.color v)ᴴ := by
        rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose,
          Matrix.mul_assoc, Matrix.mul_assoc, g.color_unitary_left (v + 1), Matrix.mul_one]
      calc
        clbSpinPhase (xor (xor (g.spin (v + 1)) (L.spin v)) (g.spin v)) *
            ∑ k : Fin 3, (g.color (v + 1) * L.color v * (g.color v)ᴴ)ᴴ c k *
              (clbSpinPhase (g.spin (v + 1)) *
                ∑ j : Fin 3, g.color (v + 1) k j * ψ (some (v + 1, true, j)))
          = (clbSpinPhase (xor (xor (g.spin (v + 1)) (L.spin v)) (g.spin v)) *
                clbSpinPhase (g.spin (v + 1))) *
              ∑ k : Fin 3, (g.color (v + 1) * L.color v * (g.color v)ᴴ)ᴴ c k *
                ∑ j : Fin 3, g.color (v + 1) k j * ψ (some (v + 1, true, j)) := by
              rw [Finset.mul_sum, Finset.mul_sum]
              refine Finset.sum_congr rfl fun k _ => by ring
        _ = (clbSpinPhase (g.spin v) * clbSpinPhase (L.spin v)) *
              ∑ j : Fin 3, (g.color v * (L.color v)ᴴ) c j * ψ (some (v + 1, true, j)) := by
              rw [hSpin, clb_mat3_mul_sum, hMat]
        _ = clbSpinPhase (g.spin v) *
              ∑ k : Fin 3, g.color v c k *
                (clbSpinPhase (L.spin v) *
                  ∑ j : Fin 3, (L.color v)ᴴ k j * ψ (some (v + 1, true, j))) := by
              rw [← clb_mat3_mul_sum, Finset.mul_sum, Finset.mul_sum]
              refine Finset.sum_congr rfl fun k _ => by ring

private theorem clb_pocketBeat_gauge_cov (θ φ : ℝ) (g : ClbPocketGauge) (L : ClbPocketLinks)
    (ψ : ClbPocketState) :
    clbPocketBeat θ φ (clbGaugeLinks g L) (clbGaugeState g ψ) =
      clbGaugeState g (clbPocketBeat θ φ L ψ) := by
  unfold clbPocketBeat
  rw [clb_pocketCoin_gauge_cov, clb_pocketPlaq_gauge_cov, clb_pocketCoin_gauge_cov,
    clb_pocketStream_gauge_cov]

private theorem clb_pocketBeat_fix_v1 (θ φ : ℝ) (L : ClbPocketLinks) :
    clbPocketBeat θ φ L clbV1State = clbV1State := by
  have hCoin : clbPocketCoin θ clbV1State = clbV1State := by
    ext b
    rcases b with _ | ⟨v, dir, c⟩
    · rfl
    · cases dir <;> simp [clbPocketCoin, clbV1State]
  have hPlaq : clbPocketPlaq φ L clbV1State = clbV1State := by
    ext b
    rcases b with _ | x
    · rfl
    · simp [clbPocketPlaq, clbV1State]
  have hStream : clbPocketStream L clbV1State = clbV1State := by
    ext b
    rcases b with _ | ⟨v, dir, c⟩
    · rfl
    · cases dir <;> simp [clbPocketStream, clbV1State]
  unfold clbPocketBeat
  rw [hCoin, hPlaq, hCoin, hStream]

private theorem clb_pocketBeat_iter_props (θ φ : ℝ) (L : ClbPocketLinks) (g : ClbPocketGauge)
    (ψ : ClbPocketState) :
    ∀ t : ℕ,
      clbNormSq (Nat.iterate (clbPocketBeat θ φ L) t ψ) = clbNormSq ψ ∧
      Nat.iterate (clbPocketBeat θ φ (clbGaugeLinks g L)) t (clbGaugeState g ψ) =
        clbGaugeState g (Nat.iterate (clbPocketBeat θ φ L) t ψ) ∧
      Nat.iterate (clbPocketBeat θ φ L) t clbV1State = clbV1State := by
  intro t
  induction t with
  | zero =>
    simp
  | succ k ih =>
    rcases ih with ⟨hkN, hkG, hkV⟩
    rw [Function.iterate_succ_apply', Function.iterate_succ_apply', Function.iterate_succ_apply']
    refine ⟨?_, ?_, ?_⟩
    · rw [clb_pocketBeat_normSq, hkN]
    · rw [hkG, clb_pocketBeat_gauge_cov]
    · rw [hkV, clb_pocketBeat_fix_v1]

private theorem clb_pocketBeat_link_transport_witness :
    clbPocketBeat 0 0 clbIdLinks clbSeedMatterState (some (1, false, 1)) = 0 ∧
    clbPocketBeat 0 0 clbShiftLinks clbSeedMatterState (some (1, false, 1)) = 1 := by
  have hCoin0 : ∀ s : ClbPocketState, clbPocketCoin 0 s = s := by
    intro s
    ext b
    rcases b with _ | ⟨v, dir, c⟩
    · rfl
    · cases dir <;> simp [clbPocketCoin]
  have hPlaq0 : ∀ (L : ClbPocketLinks) (s : ClbPocketState), clbPocketPlaq 0 L s = s := by
    intro L s
    ext b
    rcases b with _ | x
    · rfl
    · simp [clbPocketPlaq, clbPlaqPhase, clbPlaqAngle]
  have h1m1 : (1 : Fin 4) - 1 = 0 := by decide
  constructor
  · unfold clbPocketBeat
    rw [hCoin0, hPlaq0, hCoin0]
    simp only [clbPocketStream, clbIdLinks, clbSpinPhase, h1m1, Bool.false_eq_true, ↓reduceIte,
      one_mul, Fin.sum_univ_three, clbSeedMatterState, Matrix.one_apply]
    norm_num
  · unfold clbPocketBeat
    rw [hCoin0, hPlaq0, hCoin0]
    simp only [clbPocketStream, clbShiftLinks, clbSpinPhase, h1m1, Bool.false_eq_true, ↓reduceIte,
      one_mul, Fin.sum_univ_three, clbSeedMatterState, clbX3C, Matrix.of_apply]
    norm_num

/-- Headline Theorem 2 (Genuine 4-Vertex Link-Matter Pocket Automaton `U_*` Reversibility,
    All-Time `ℓ²` Unitarity, Local `ℤ₂ × U(3)` Gauge Covariance, `V1` Vacuum Fixed Point,
    and Link-Coupled Transport Witness).
    Scope: Proves unconditionally for all `θ, φ : ℝ`, all oriented-edge link configurations
    `L : ClbPocketLinks` (`ℤ₂ × U(3)`), all local vertex gauge transformations
    `g : ClbPocketGauge`, all pocket states `ψ : ClbPocketState`, and all beats `t : ℕ` that the
    concrete `4`-vertex closed-plaquette link-matter automaton
    `clbPocketBeat θ φ L = S_cov[L] ∘ D(θ) ∘ M_plaq(φ, L) ∘ D(θ)` is exactly reversible with
    explicit inverse `clbPocketBeatInv θ φ L`, preserves exact `ℓ²` norm `clbNormSq` for all `t`,
    obeys exact all-time local gauge covariance `U_*[L^g]^t (G ψ) = G (U_*[L]^t ψ)` with `g`
    acting simultaneously on matter vertices and adjacent edge links, fixes the neutral quiescent
    vacuum `|V1⟩` with zero excited amplitude at `T = 0` for every `t`, and transports color
    nontrivially under `X_3` edge links (`0` on flat `L_id` vs `1` on `L_shift`).
    Does not prove: Spontaneous `T = 0` loop nucleation from bare `|V1⟩` (which it rules out),
    full `24`-element non-Abelian `2T` spinor matrix coupling inside this pocket (which uses the
    central `ℤ₂ = Z(2T)` spinor sign), or many-body dynamics on infinite `{3,4,3,4}` lattices. -/
theorem thm_clb_ustar_gauge_covariant_unitarity_and_v1_vacuum_fixed_point :
    (∀ (θ φ : ℝ) (L : ClbPocketLinks) (ψ : ClbPocketState),
      clbPocketBeatInv θ φ L (clbPocketBeat θ φ L ψ) = ψ ∧
      clbPocketBeat θ φ L (clbPocketBeatInv θ φ L ψ) = ψ) ∧
    (∀ (θ φ : ℝ) (L : ClbPocketLinks) (g : ClbPocketGauge) (ψ : ClbPocketState) (t : ℕ),
      clbNormSq (Nat.iterate (clbPocketBeat θ φ L) t ψ) = clbNormSq ψ ∧
      Nat.iterate (clbPocketBeat θ φ (clbGaugeLinks g L)) t (clbGaugeState g ψ) =
        clbGaugeState g (Nat.iterate (clbPocketBeat θ φ L) t ψ) ∧
      Nat.iterate (clbPocketBeat θ φ L) t clbV1State = clbV1State) ∧
    (∀ (θ φ : ℝ) (L : ClbPocketLinks) (t : ℕ) (x : Fin 4 × Bool × Fin 3),
      Nat.iterate (clbPocketBeat θ φ L) t clbV1State (some x) = 0) ∧
    (clbPocketBeat 0 0 clbIdLinks clbSeedMatterState (some (1, false, 1)) = 0 ∧
      clbPocketBeat 0 0 clbShiftLinks clbSeedMatterState (some (1, false, 1)) = 1) := by
  refine ⟨clb_pocketBeat_inv, clb_pocketBeat_iter_props, ?_, clb_pocketBeat_link_transport_witness⟩
  intro θ φ L t x
  rw [(clb_pocketBeat_iter_props θ φ L ⟨fun _ => false, fun _ => 1, fun _ => by simp, fun _ => by simp⟩
    clbV1State t).2.2]
  rfl

/-! ## Section 3: Energetic Nucleation Threshold, `27`-State Tetrahedral Spectrum & Persistence -/

/-- Off-resonant unitary loop-nucleation ceiling `4 B^2 / (Δ_nuc^2 + 4 B^2)`. -/
noncomputable def clbOffResNucCeiling (Δnuc B : ℝ) : ℝ :=
  4 * B ^ 2 / (Δnuc ^ 2 + 4 * B ^ 2)

/-- Exact closed-loop edge perimeter `L(g) ∈ {0, 3, 4, 5}` of each of the `27` Gauss-invariant
    (`div E = 0 mod 3`) `ℤ₃` flux-loop basis states on the `4`-vertex `6`-edge tetrahedron. -/
def clbTetraLoopLen (g : Fin 27) : ℕ :=
  let c0 := g.val / 9
  let c1 := (g.val / 3) % 3
  let c2 := g.val % 3
  let e0 := (c0 + 3 - c1) % 3
  let e1 := (c0 + 3 - c2) % 3
  let e2 := c0
  let e3 := c1
  let e4 := (c2 + 3 - c1) % 3
  let e5 := (3 - c2) % 3
  (if e0 ≠ 0 then 1 else 0) +
  (if e1 ≠ 0 then 1 else 0) +
  (if e2 ≠ 0 then 1 else 0) +
  (if e3 ≠ 0 then 1 else 0) +
  (if e4 ≠ 0 then 1 else 0) +
  (if e5 ≠ 0 then 1 else 0)

/-- Exact partition function `Z(β, Δ) = ∑_{g : Fin 27} exp(-β Δ L(g))` on the `27`-state
    Gauss-invariant tetrahedral closed-loop complex. -/
noncomputable def clbTetraPartitionZ (β Δ : ℝ) : ℝ :=
  ∑ g : Fin 27, Real.exp (-(β * Δ * (clbTetraLoopLen g : ℝ)))

/-- Exact closed-loop thermal excitation probability `P_loop(β, Δ) = (Z - 1) / Z` on the `27`-state
    Gauss-invariant tetrahedral complex. -/
noncomputable def clbTetraThermalLoopProb (β Δ : ℝ) : ℝ :=
  (clbTetraPartitionZ β Δ - 1) / clbTetraPartitionZ β Δ

private theorem clb_offres_nuc_bound
    (EIn EThr B pVac pLoop ELoop Vcross : ℝ)
    (hSub : EIn < EThr) (hVac : 0 ≤ pVac) (hLoop : 0 ≤ pLoop) (hNorm : pVac + pLoop = 1)
    (hELoop : EThr * pLoop ≤ ELoop)
    (hVcross : |Vcross| ≤ 2 * B * Real.sqrt (pVac * pLoop))
    (hCons : EIn * pVac + ELoop + Vcross = EIn) :
    pLoop ≤ clbOffResNucCeiling (EThr - EIn) B ∧
    clbOffResNucCeiling (EThr - EIn) B < 1 := by
  have hDetPos : 0 < EThr - EIn := by linarith
  have hDenPos : 0 < (EThr - EIn) ^ 2 + 4 * B ^ 2 := by positivity
  have hNegCross : -Vcross ≤ 2 * B * Real.sqrt (pVac * pLoop) := by
    have h1 := (abs_le.mp hVcross).1
    linarith
  have hLin : (EThr - EIn) * pLoop ≤ 2 * B * Real.sqrt (pVac * pLoop) := by
    have hDiff : EIn * (1 - pVac) = EIn * pLoop := by
      have h1 : 1 - pVac = pLoop := by linarith
      rw [h1]
    nlinarith
  have hSq : ((EThr - EIn) * pLoop) ^ 2 ≤ (2 * B * Real.sqrt (pVac * pLoop)) ^ 2 := by
    have hLhsNn : 0 ≤ (EThr - EIn) * pLoop := by positivity
    nlinarith
  have hSqrtSq : (Real.sqrt (pVac * pLoop)) ^ 2 = pVac * pLoop :=
    Real.sq_sqrt (mul_nonneg hVac hLoop)
  have hQuad : (EThr - EIn) ^ 2 * pLoop ^ 2 ≤ 4 * B ^ 2 * pVac * pLoop := by
    calc (EThr - EIn) ^ 2 * pLoop ^ 2 = ((EThr - EIn) * pLoop) ^ 2 := by ring
      _ ≤ (2 * B * Real.sqrt (pVac * pLoop)) ^ 2 := hSq
      _ = 4 * B ^ 2 * (Real.sqrt (pVac * pLoop)) ^ 2 := by ring
      _ = 4 * B ^ 2 * pVac * pLoop := by rw [hSqrtSq]; ring
  have hKey : (EThr - EIn) ^ 2 * pLoop ≤ 4 * B ^ 2 * pVac := by
    rcases eq_or_lt_of_le hLoop with rfl | hLp
    · simp only [mul_zero]; positivity
    · nlinarith
  constructor
  · unfold clbOffResNucCeiling
    rw [le_div_iff₀ hDenPos]
    have hSum : pLoop * ((EThr - EIn) ^ 2 + 4 * B ^ 2) ≤ 4 * B ^ 2 * (pVac + pLoop) := by nlinarith
    rw [hNorm, mul_one] at hSum
    exact hSum
  · unfold clbOffResNucCeiling
    rw [div_lt_one hDenPos]
    have hPos : 0 < (EThr - EIn) ^ 2 := sq_pos_of_pos hDetPos
    linarith

private theorem clb_tetra_counts :
    (∑ g : Fin 27, if clbTetraLoopLen g = 0 then (1 : ℕ) else 0) = 1 ∧
    (∑ g : Fin 27, if clbTetraLoopLen g = 3 then (1 : ℕ) else 0) = 8 ∧
    (∑ g : Fin 27, if clbTetraLoopLen g = 4 then (1 : ℕ) else 0) = 6 ∧
    (∑ g : Fin 27, if clbTetraLoopLen g = 5 then (1 : ℕ) else 0) = 12 := by
  decide

private theorem clb_tetra_len_spec (g : Fin 27) :
    (g.val = 0 → clbTetraLoopLen g = 0) ∧
    (g.val ≠ 0 → clbTetraLoopLen g = 3 ∨ clbTetraLoopLen g = 4 ∨ clbTetraLoopLen g = 5) := by
  fin_cases g <;> decide

private theorem clb_tetra_partition_explicit (β Δ : ℝ) :
    clbTetraPartitionZ β Δ =
      1 + 8 * Real.exp (-(3 * β * Δ)) + 6 * Real.exp (-(4 * β * Δ)) +
        12 * Real.exp (-(5 * β * Δ)) := by
  have h3 : -(β * Δ * (3 : ℝ)) = -(3 * β * Δ) := by ring
  have h4 : -(β * Δ * (4 : ℝ)) = -(4 * β * Δ) := by ring
  have h5 : -(β * Δ * (5 : ℝ)) = -(5 * β * Δ) := by ring
  unfold clbTetraPartitionZ
  rw [Fin.sum_univ_def]
  simp only [List.finRange_succ, List.finRange_zero, List.map_cons, List.map_nil,
    List.sum_cons, List.sum_nil, Fin.val_zero, Fin.val_succ, clbTetraLoopLen]
  norm_num
  rw [h3, h4, h5]
  ring

private theorem clb_tetra_thermal_arrhenius (β Δ : ℝ) (hβ : 0 < β) (hΔ : 0 < Δ) :
    8 * Real.exp (-(3 * β * Δ)) / (1 + 26 * Real.exp (-(3 * β * Δ))) ≤
      clbTetraThermalLoopProb β Δ ∧
    clbTetraThermalLoopProb β Δ ≤
      26 * Real.exp (-(3 * β * Δ)) / (1 + 26 * Real.exp (-(3 * β * Δ))) := by
  have hBD : 0 < β * Δ := mul_pos hβ hΔ
  set e3 : ℝ := Real.exp (-(3 * β * Δ))
  set e4 : ℝ := Real.exp (-(4 * β * Δ))
  set e5 : ℝ := Real.exp (-(5 * β * Δ))
  have he3Pos : 0 < e3 := Real.exp_pos _
  have he4Pos : 0 < e4 := Real.exp_pos _
  have he5Pos : 0 < e5 := Real.exp_pos _
  have he4Le : e4 ≤ e3 := Real.exp_le_exp.mpr (by linarith)
  have he5Le : e5 ≤ e3 := Real.exp_le_exp.mpr (by linarith)
  have hZ : clbTetraPartitionZ β Δ = 1 + 8 * e3 + 6 * e4 + 12 * e5 :=
    clb_tetra_partition_explicit β Δ
  set S : ℝ := 8 * e3 + 6 * e4 + 12 * e5
  have hSLo : 8 * e3 ≤ S := by dsimp [S]; linarith
  have hSHi : S ≤ 26 * e3 := by dsimp [S]; linarith
  have hZPos : 0 < 1 + S := by dsimp [S]; linarith
  have hDenPos : 0 < 1 + 26 * e3 := by linarith
  unfold clbTetraThermalLoopProb
  rw [hZ]
  have hSub : (1 + 8 * e3 + 6 * e4 + 12 * e5) - 1 = S := by dsimp [S]; ring
  have hAdd : 1 + 8 * e3 + 6 * e4 + 12 * e5 = 1 + S := by dsimp [S]; ring
  rw [hSub, hAdd]
  constructor
  · rw [div_le_div_iff₀ hDenPos hZPos]
    nlinarith
  · rw [div_le_div_iff₀ hZPos hDenPos]
    nlinarith

/-- Headline Theorem 3 (Energetic Nucleation Barrier, Exact `27`-State Tetrahedral Loop Spectrum,
    Arrhenius Thermal Bounds, and Finite-Loop Persistence Floor).
    Scope: Proves (a) the exact off-resonant energy-conservation ceiling
    `p_loop ≤ 4 B^2 / ((E_thr - E_in)^2 + 4 B^2) < 1` whenever `E_in < E_thr`, (b) exact
    kernel-checked `27`-state Gauss-invariant (`div E = 0 mod 3`) tetrahedral closed-loop
    degeneracy `(1, 8, 6, 12)` at perimeters `L ∈ {0, 3, 4, 5}` with unconditional thermal
    Arrhenius brackets `8 exp(-3 β Δ) / (1 + 26 exp(-3 β Δ)) ≤ P_loop(β, Δ) ≤ 26 exp(-3 β Δ) / (1 + 26 exp(-3 β Δ))`,
    and (c) the bridged confining persistence floor `121 / 202 > 1 / 2` at `α = 3 / 2, σ_E = 4 / 3`.
    Does not prove: Infinite-volume 4D dynamical nucleation rates or zero-barrier loop creation at
    `T = 0` without boundary energy injection. -/
theorem thm_clb_loop_nucleation_threshold_and_persistence_bound :
    (∀ (EIn EThr B pVac pLoop ELoop Vcross : ℝ),
      EIn < EThr → 0 ≤ pVac → 0 ≤ pLoop → pVac + pLoop = 1 →
      EThr * pLoop ≤ ELoop →
      |Vcross| ≤ 2 * B * Real.sqrt (pVac * pLoop) →
      EIn * pVac + ELoop + Vcross = EIn →
      pLoop ≤ clbOffResNucCeiling (EThr - EIn) B ∧
      clbOffResNucCeiling (EThr - EIn) B < 1) ∧
    ((∑ g : Fin 27, if clbTetraLoopLen g = 0 then (1 : ℕ) else 0) = 1 ∧
      (∑ g : Fin 27, if clbTetraLoopLen g = 3 then (1 : ℕ) else 0) = 8 ∧
      (∑ g : Fin 27, if clbTetraLoopLen g = 4 then (1 : ℕ) else 0) = 6 ∧
      (∑ g : Fin 27, if clbTetraLoopLen g = 5 then (1 : ℕ) else 0) = 12) ∧
    (∀ (β Δ : ℝ), 0 < β → 0 < Δ →
      8 * Real.exp (-(3 * β * Δ)) / (1 + 26 * Real.exp (-(3 * β * Δ))) ≤
        clbTetraThermalLoopProb β Δ ∧
      clbTetraThermalLoopProb β Δ ≤
        26 * Real.exp (-(3 * β * Δ)) / (1 + 26 * Real.exp (-(3 * β * Δ)))) ∧
    (lqpcConfinementFloor ((3 / 2 : ℝ) * (4 / 3)) (9 / 20) (9 / 10) = 121 / 202 ∧
      (1 / 2 : ℝ) < lqpcConfinementFloor ((3 / 2 : ℝ) * (4 / 3)) (9 / 20) (9 / 10)) := by
  have hConf := thm_lqpc_confining_gap_prevents_ballistic_dilution.2.2.2
  exact ⟨clb_offres_nuc_bound, clb_tetra_counts, clb_tetra_thermal_arrhenius,
    ⟨hConf.1, hConf.2.1⟩⟩

/-! ## Section 4: Exact `ℤ[ζ_9][1/6]` `W_2` Link Invertibility, Non-Commutativity & Freezing Escape -/

/-- Exact `3 × 3` cyclic qutrit shift `X_3 ∈ W_2 ⊂ SU(3)` over `ℤ[ζ_9][1/6]`. -/
def clbW2X3 : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j =>
    if (i.val + 2) % 3 = j.val then 1 else 0

/-- Exact `3 × 3` clock gate `Z_3 = diag(1, ω, ω^2) ∈ W_2 ⊂ SU(3)` over `ℤ[ζ_9][1/6]`. -/
def clbW2Z3 : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => NinthLoc6.omega
    | 2, 2 => NinthLoc6.ofNinth ⟨-1, 0, 0, -1, 0, 0⟩
    | _, _ => 0

/-- Exact `3 × 3` third-level cyclotomic gate `T_3 = diag(1, ζ_9, ζ_9^8) ∈ W_2 ⊂ SU(3)` over
    `ℤ[ζ_9][1/6]`. -/
def clbW2T3 : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => NinthLoc6.ofNinth Ninth.zeta9
    | 2, 2 => NinthLoc6.ofNinth ⟨0, 0, -1, 0, 0, -1⟩
    | _, _ => 0

/-- Exact scalar `-(2 ω + 1) / 3 = (-2 - 4 ω) / 6` in `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def clbVHScale : NinthLoc6 :=
  NinthLoc6.mk ⟨-2, 0, 0, -4, 0, 0⟩ 1

/-- Exact `3 × 3` `SU(3)` Hadamard gate `V_H = (-(2 ω + 1) / 3) * DFT_3 ∈ W_2 ⊂ SU(3)` over
    `ℤ[ζ_9][1/6]`. -/
def clbW2VH3 : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j =>
    match (i.val * j.val) % 3 with
    | 0 => clbVHScale
    | 1 => NinthLoc6.mul clbVHScale NinthLoc6.omega
    | _ => NinthLoc6.mul clbVHScale (NinthLoc6.ofNinth ⟨-1, 0, 0, -1, 0, 0⟩)

/-- Canonical lifting of a `Δ(27)` matrix over `ℤ[ζ_9]` into `Matrix (Fin 3) (Fin 3) NinthLoc6`. -/
def clbD27Loc6 (g : Fin 27) : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j => NinthLoc6.ofNinth (mpgcD27MatNinth g i j)

private theorem clb_loc6_ne_of_raw (a b : NinthRaw6) (h : ¬ NinthRaw6.equiv a b) :
    Quot.mk NinthRaw6.equiv a ≠ Quot.mk NinthRaw6.equiv b := by
  intro heq
  have hsub : NinthLoc6.sub (Quot.mk NinthRaw6.equiv a) (Quot.mk NinthRaw6.equiv b) =
      NinthLoc6.zero := by
    rw [heq]
    exact @StarCommRing.add_neg NinthLoc6 _ (Quot.mk NinthRaw6.equiv b)
  have hz : NinthLoc6.isZero (NinthLoc6.sub (Quot.mk NinthRaw6.equiv a) (Quot.mk NinthRaw6.equiv b)) := by
    rw [hsub]
    rfl
  change (NinthLoc6.rawAdd a (NinthLoc6.rawNeg b)).num = Ninth.zero at hz
  apply h
  unfold NinthRaw6.equiv
  have hEq : Ninth.add (Ninth.scale (pow6 b.exp) a.num)
      (Ninth.scale (pow6 a.exp) (Ninth.neg b.num)) = Ninth.zero := hz
  have hSub : Ninth.sub (Ninth.scale (pow6 b.exp) a.num) (Ninth.scale (pow6 a.exp) b.num) =
      Ninth.zero := by
    have hNeg : Ninth.scale (pow6 a.exp) (Ninth.neg b.num) =
        Ninth.neg (Ninth.scale (pow6 a.exp) b.num) := by
      cases b.num
      ext <;> dsimp [Ninth.scale, Ninth.neg] <;> ring
    rw [hNeg] at hEq
    exact hEq
  cases hA : Ninth.scale (pow6 b.exp) a.num
  cases hB : Ninth.scale (pow6 a.exp) b.num
  rw [hA, hB] at hSub
  simp only [Ninth.sub, Ninth.zero, Ninth.mk.injEq] at hSub
  ext <;> dsimp <;> omega

private theorem clb_w2X3_unit_det :
    clbW2X3ᴴ * clbW2X3 = 1 ∧ clbW2X3 * clbW2X3ᴴ = 1 ∧ clbW2X3.det = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · rw [Matrix.det_fin_three]
    exact Quot.sound (by decide)

private theorem clb_w2Z3_unit_det :
    clbW2Z3ᴴ * clbW2Z3 = 1 ∧ clbW2Z3 * clbW2Z3ᴴ = 1 ∧ clbW2Z3.det = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · rw [Matrix.det_fin_three]
    exact Quot.sound (by decide)

private theorem clb_w2T3_unit_det :
    clbW2T3ᴴ * clbW2T3 = 1 ∧ clbW2T3 * clbW2T3ᴴ = 1 ∧ clbW2T3.det = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · rw [Matrix.det_fin_three]
    exact Quot.sound (by decide)

private theorem clb_w2VH3_unit_det :
    clbW2VH3ᴴ * clbW2VH3 = 1 ∧ clbW2VH3 * clbW2VH3ᴴ = 1 ∧ clbW2VH3.det = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · rw [Matrix.det_fin_three]
    exact Quot.sound (by decide)

private theorem clb_w2_noncomm :
    clbW2X3 * clbW2Z3 ≠ clbW2Z3 * clbW2X3 ∧
    clbW2VH3 * clbW2T3 ≠ clbW2T3 * clbW2VH3 ∧
    clbW2VH3 * clbW2Z3 ≠ clbW2Z3 * clbW2VH3 := by
  refine ⟨?_, ?_, ?_⟩
  · intro h
    have h02 := congrFun (congrFun h 0) 2
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_three] at h02
    exact clb_loc6_ne_of_raw _ _ (by decide) h02
  · intro h
    have h01 := congrFun (congrFun h 0) 1
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_three] at h01
    exact clb_loc6_ne_of_raw _ _ (by decide) h01
  · intro h
    have h01 := congrFun (congrFun h 0) 1
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_three] at h01
    exact clb_loc6_ne_of_raw _ _ (by decide) h01

private theorem clb_vh_t3_trace_exact :
    NinthLoc6.mul (NinthLoc6.ofInt 3) (Matrix.trace (clbW2VH3 * clbW2T3)) =
      NinthLoc6.ofNinth ⟨-1, 2, -1, -2, 1, -2⟩ := by
  rw [Matrix.trace, Fin.sum_univ_three]
  simp only [Matrix.diag_apply, Matrix.mul_apply, Fin.sum_univ_three]
  exact Quot.sound (by decide)

private theorem clb_d27_trace_div3 :
    ∀ g : Fin 27, (Matrix.trace (mpgcD27MatNinth g)).c0 % 3 = 0 := by
  intro g
  rw [Matrix.trace, Fin.sum_univ_three]
  simp only [Matrix.diag_apply]
  fin_cases g <;> decide

private theorem clb_vh_t3_escapes_delta27 (g : Fin 27) :
    clbW2VH3 * clbW2T3 ≠ clbD27Loc6 g := by
  intro h
  have hTr : Matrix.trace (clbW2VH3 * clbW2T3) = Matrix.trace (clbD27Loc6 g) :=
    congrArg Matrix.trace h
  have h3 := congrArg (NinthLoc6.mul (NinthLoc6.ofInt 3)) hTr
  rw [clb_vh_t3_trace_exact] at h3
  have hD27Tr :
      NinthLoc6.mul (NinthLoc6.ofInt 3) (Matrix.trace (clbD27Loc6 g)) =
        NinthLoc6.ofNinth (Ninth.scale 3 (Matrix.trace (mpgcD27MatNinth g))) := by
    rw [Matrix.trace, Fin.sum_univ_three, Matrix.trace, Fin.sum_univ_three]
    unfold clbD27Loc6
    simp only [Matrix.diag_apply, Matrix.of_apply]
    fin_cases g <;> exact Quot.sound (by decide)
  rw [hD27Tr] at h3
  have hRawEq : Ninth.sub ⟨-1, 2, -1, -2, 1, -2⟩
      (Ninth.scale 3 (Matrix.trace (mpgcD27MatNinth g))) = Ninth.zero := by
    by_contra hNe
    exact NinthLoc6.ne_of_raw_ne _ _ hNe h3
  have hc0 : (-1 : ℤ) - 3 * (Matrix.trace (mpgcD27MatNinth g)).c0 = 0 :=
    congrArg Ninth.c0 hRawEq
  omega

/-- Headline Theorem 4 (Exact `ℤ[ζ_9][1/6]` `W_2` Link Invertibility, Non-Commutativity,
    `Δ(27)` Freezing Escape, and Infinite-Order LPS `S_5 / S_{13}` Ramanujan Contraction).
    Scope: Proves directly over `NinthLoc6 = ℤ[ζ_9][1/6]` that all four `W_2 = ⟨X_3, Z_3, V_H, T_3⟩`
    generators satisfy exact `SU(3)` unitarity and `det = 1`, that `[X_3, Z_3] ≠ 0`,
    `[V_H, T_3] ≠ 0`, and `[V_H, Z_3] ≠ 0`, that every `g ∈ Δ(27)` has trace `c_0 % 3 = 0` whereas
    `3 * Tr(V_H * T_3) = ⟨-1, 2, -1, -2, 1, -2⟩` forcing `V_H * T_3 ∉ Δ(27)`, and bridges to the
    infinite-order LPS `S_5` generator and strict `S_5 / S_{13}` Ramanujan contraction.
    Does not prove: Full topological density of `W_2` in `SU(3)` inside Lean or continuum `β → ∞`
    4D Monte Carlo Yang-Mills scaling. -/
theorem thm_clb_cyclotomic_w2_and_lps_link_invertibility_and_freezing_escape :
    ((clbW2X3ᴴ * clbW2X3 = 1 ∧ clbW2X3 * clbW2X3ᴴ = 1 ∧ clbW2X3.det = 1) ∧
     (clbW2Z3ᴴ * clbW2Z3 = 1 ∧ clbW2Z3 * clbW2Z3ᴴ = 1 ∧ clbW2Z3.det = 1) ∧
     (clbW2T3ᴴ * clbW2T3 = 1 ∧ clbW2T3 * clbW2T3ᴴ = 1 ∧ clbW2T3.det = 1) ∧
     (clbW2VH3ᴴ * clbW2VH3 = 1 ∧ clbW2VH3 * clbW2VH3ᴴ = 1 ∧ clbW2VH3.det = 1)) ∧
    (clbW2X3 * clbW2Z3 ≠ clbW2Z3 * clbW2X3 ∧
     clbW2VH3 * clbW2T3 ≠ clbW2T3 * clbW2VH3 ∧
     clbW2VH3 * clbW2Z3 ≠ clbW2Z3 * clbW2VH3) ∧
    (NinthLoc6.mul (NinthLoc6.ofInt 3) (Matrix.trace (clbW2VH3 * clbW2T3)) =
      NinthLoc6.ofNinth ⟨-1, 2, -1, -2, 1, -2⟩ ∧
     (∀ g : Fin 27, (Matrix.trace (mpgcD27MatNinth g)).c0 % 3 = 0) ∧
     (∀ g : Fin 27, clbW2VH3 * clbW2T3 ≠ clbD27Loc6 g)) ∧
    ((∀ n : ℕ, 1 ≤ n →
        hdgpQPow (hdgpLpsS5 ⟨0, by decide⟩) n ≠ hdgpQScale ((5 : ℤ) ^ n) (1, 0, 0, 0)) ∧
     (∀ eps : ℝ, 0 < eps →
        (∃ n0 : ℕ, ∀ n : ℕ, n0 ≤ n → hdgpRamanujanBound 5 ^ n < eps) ∧
        (∃ n0 : ℕ, ∀ n : ℕ, n0 ≤ n → hdgpRamanujanBound 13 ^ n < eps))) := by
  have hInf : ∀ n : ℕ, 1 ≤ n →
      hdgpQPow (hdgpLpsS5 ⟨0, by decide⟩) n ≠ hdgpQScale ((5 : ℤ) ^ n) (1, 0, 0, 0) := by
    intro n hn
    simpa [hdgpQScale] using
      (thm_hdgp_hurwitz_2t_closed_subgroup_obstruction.2 n hn).2.2 ((5 : ℤ) ^ n)
  have hRam5 := (thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction.2.2.1 5 (by norm_num)).2.2.2
  have hRam13 := (thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction.2.2.1 13 (by norm_num)).2.2.2
  refine ⟨⟨clb_w2X3_unit_det, clb_w2Z3_unit_det, clb_w2T3_unit_det, clb_w2VH3_unit_det⟩,
    clb_w2_noncomm, ⟨clb_vh_t3_trace_exact, clb_d27_trace_div3, clb_vh_t3_escapes_delta27⟩,
    ⟨hInf, fun eps hEps => ⟨hRam5 eps hEps, hRam13 eps hEps⟩⟩⟩

/-! ## Section 5: Non-Regression Separation Preserving All 0-Link `U_0` Obstructions Intact -/

/-- Headline Theorem 5 (Non-Regression Preservation of Historical 0-Link `U_0` Obstructions
    Alongside Canonical Link-Bearing `U_*`).
    Scope: Certifies that promoting canonical minimal link-bearing `U_*` leaves every proved 0-link
    baseline `U_0` theorem intact side-by-side: `{3,4,3,4}` cusp shell expansion
    `cuspShell D ≥ 18^D`, 9-role `fockBeat9` all-time `ℤ₂^{216}` line-tone-role parity
    conservation, `M_pair` freezing on occupancy `≥ 3` docks, 11D transverse spin-1 freezing,
    isotropic Bell arrival-loss failure at `η = 1 / 24`, exact `Δ(27)` Peierls trace gap
    `6 - 2 Re Tr(g) ≥ 6` vs continuous `SU(3)` zero trace gap, and the `U_0` odd-`3^k` vs `U_*`
    `2T` spinor-sign separation.
    Does not prove: Equivalence between `U_0` and `U_*` (they are strictly separated by link
    registers) or physical Standard Model mass-spectrum derivation. -/
theorem thm_clb_nonregression_zero_link_u0_obstructions_intact :
    (∀ D : ℕ, Vibe.cuspShell D ≥ 18 ^ D) ∧
    (∀ (χ : Vibe.ChiralInvariant9) (ψ : Vibe.FockVec Vibe.NinthLoc6 Vibe.HoneycombConfig9)
       (l₁ l₂ : Fin 12) (s : Vibe.Sign) (r : Fin 9),
       Vibe.InObsSector9 (Vibe.lineSpeciesParity9 l₁ s r) true ψ →
       Vibe.InObsSector9 (Vibe.lineSpeciesParity9 l₂ s r) false ψ →
       ∀ (t : ℕ) (c : Vibe.HoneycombConfig9),
         (Vibe.lineSpeciesParity9 l₁ s r c = false ∨ Vibe.lineSpeciesParity9 l₂ s r c = true) →
         Vibe.iter (Vibe.fockBeat9 χ) t ψ c = Vibe.NinthLoc6.zero) ∧
    (∀ d : Vibe.FullDock9, Vibe.CanonicalUnifiedQCA.DockHasOccGe3 d →
      Vibe.isSoleIdentPairDock9 d = false) ∧
    (∀ (θ : ℝ) (v : Fin 12 → Vibe.BareUMultiBodySpin1.BuC),
      (∑ j : Fin 12, (v j).re = 0) →
      (∑ j : Fin 12, (v j).im = 0) →
      ∀ i : Fin 12,
        Vibe.BareUMultiBodySpin1.buMatVec (Vibe.BareUMultiBodySpin1.buMPairMat θ) v i = v i) ∧
    (Vibe.CanonicalUnifiedQCA.cuqChshZX (1 / 24) 1 < 2 ∧
      Vibe.CanonicalUnifiedQCA.cuqChshXY (1 / 24) 1 < 2 ∧
      ∀ r : ℝ, 0 < r → Vibe.CanonicalUnifiedQCA.cuqEberhardJ (1 / 24) 1 r < 0) ∧
    (∀ g : Fin 27, g ≠ 0 → 6 - mpgcD27TwiceReTr g ≥ 6) ∧
    (∀ ε : ℝ, 0 < ε → ∃ θ : ℝ, 0 < θ ∧ θ < Real.pi ∧
      mpgcContSU3Mat θ ≠ 1 ∧
      0 < mpgcContSU3Deficit θ ∧ mpgcContSU3Deficit θ < ε) ∧
    ((∀ k : ℕ, (-(1 : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ)).det = -1) ∧
      (clbSpinSign true).det = 1 ∧ clbSpinSign true = -(1 : Matrix (Fin 2) (Fin 2) ℂ)) := by
  have hBare := Vibe.CanonicalUnifiedQCA.thm_cuq_bare_u_arbitrary_k_parity_and_mpair_transverse_obstruction
  have hBell := Vibe.CanonicalUnifiedQCA.thm_cuq_bell_chsh_and_eberhard_threshold_dichotomy.2.2.1
  have hFrz := thm_mpgc_finite_subgroup_peierls_freezing_vs_continuous_sun
  have hB24 := hBell (1 / 24) 1 (by norm_num) (by norm_num) (by norm_num) (by norm_num)
  exact ⟨Vibe.thm_unconditional_cusp_shell_exp,
    hBare.1,
    hBare.2.1,
    hBare.2.2.2,
    hB24,
    hFrz.2.2.1.2.2.1,
    hFrz.2.2.2.2.2,
    ⟨clb_det_neg_id_3k, clb_spinSign_det true, clb_spinSign_true⟩⟩

end CanonicalLinkBase
end Vibe

end
