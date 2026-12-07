module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Complex.Norm
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Algebra
public import Vibe.CuspGrowth

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.BigOperators.GroupWithZero.Finset
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Curved Multi-Hinge Delta_4 Lorentzian SL(2, C) EPRL and Unitary Hyperbolic-Sink Page Dynamics

Scope:
1. Kernel-decidable `Fin 7` combinatorics of the minimal two-interior-hinge 5-simplex complex
   `Δ₄^{(2h)}` (`f = (7, 20, 28, 19, 5)`, `χ = 1`, `χ(∂) = 0`, 6 interior tetrahedra, 13 boundary
   tetrahedra, interior bulk hinges `{0,1,2}` valence 3 and `{0,1,3}` valence 4 sharing 2
   four-simplices), exact antilinear `J`-pairing identities (`J² = -I`, `⟨Ju, Jv⟩ = ⟨v, u⟩`,
   `⟨u, Ju⟩ = 0`) and exact `ℂ×` (`ℂP¹`) projective invariance of the universal Lorentzian BDFHP
   face overlap and norm-ratio building blocks, exact `2^5 = 32` orientation-sector expansion
   splitting `∏_{k=0}^4 (A_+^{(k)} + A_-^{(k)})` into the 2 uniform orientation sectors plus 30
   mixed orientation sectors, parity-summed curved two-hinge Regge cosine `2 cos(γ(j₁ε₁+j₂ε₂)+φ₀)`,
   Barrett-Crane `γ = 0` curvature-blindness, and exact coupled two-hinge flatness-peak identity.
2. Exact `SL(2, ℂ)` diagonal Cartan boost `B(r) = diag(e^{r/2}, e^{-r/2})` determinant, inverse,
   and parity sign-flip `r ↦ -r` on the logarithmic norm-ratio Regge term, paired with the exact
   `2 × 2` complex shifted-saddle Newton completion identity (`x* = -H⁻¹ g`) and strict cross-hinge
   coupling non-factorizability `(h₁₂ / det H) Δj₁ Δj₂ a₁ a₂ ≠ 0`, plus opposite-deficit phase
   separation.
3. Exact `9 × 9` matrix unitarity over the canonical `Vibe.Ninth` ring (`ℤ[ζ₉]` from `Vibe.Algebra`):
   proves `Φ₉(ζ₉) = 0`, `ζ₉⁹ = 1`, `ζ₉³ ≠ 1`, universal `ζ₉^e` unitarity, exact `9 × 9` unitarity
   of every elementary layer (`CSUM₀₁`, `CSUM₁₀`, arbitrary `ℤ[ζ₉]` diagonal phase layers, and
   `3 (F₃ ⊗ F₃)`), and exact universal `9 × 9` matrix unitarity
   `M_int(d₁, d₂, d₃)ᴴ * M_int(d₁, d₂, d₃) = 81 • I₉` (and right-unitarity) for the full 7-layer
   composed 2-qutrit scrambling gate `M_int = D₃ F₃⊗F₃ D₂ CSUM₁₀ F₃⊗F₃ D₁ CSUM₀₁` for all phase
   assignments `d₁, d₂, d₃ : Fin 9 → ℕ`.
4. Unconditional `{3,4,3,4}` hyperbolic bath shell bounds directly for `Vibe.cuspShell` and
   `Vibe.ballShell` imported from `Vibe.CuspGrowth` (`cuspShell D ≥ 18^D`,
   `ballShell D ≥ 24 · 18^{D-1} ≥ 18^D`, and `1 / shell D ≤ 18^{-D}` with zero free sequence
   hypotheses), paired with exact unitary `N`-qudit Page-curve envelope turnover, pure-state zero
   von Neumann entropy, and exact Schmidt-rank zero-padding invariance of von Neumann entropy.
5. Matrix-level CPTP trace preservation `∑_b (L_b^{(t)})ᴴ L_b^{(t)} = I_{dR}` of the rotated Petz
   recovery Kraus family `L_b^{(t)} = (1 / √dM) K_bᴴ σ_R^{-(1 - i t)/2}` on any positive diagonal
   support `σ_R = (1/dM) ∑_b K_b K_bᴴ` for all `t : ℝ`, exact Kraus entanglement fidelity
   `F_e = (1/dM²) ∑_b |Tr(K_b)|²` giving `1` on the identity channel and `1/dM²` on the full `dM²`
   depolarizing Kraus channel for all `dM ≥ 1`, exact JRSW twirling density derivative
   `HasDerivAt (fun t => (1/2) * Real.tanh (Real.pi * t / 2)) (mhcpJrswBeta0 t) t` with symmetric
   integral `tanh(π T / 2) ∈ (0, 1)` and tail `2 / (e^{π T} + 1)`, plus strict `exp(-I)` decoupling
   monotonicity.
Does not prove: Full unconstrained 44-dimensional `SL(2, ℂ)^4 × (ℂP¹)^{10}` numerical spin-foam
quadrature inside Lean, continuum 4D quantum-gravity renormalization-group fixed points from bare
`U`, `59,049`-dimensional many-body Hermitian matrix diagonalization inside Lean, non-commuting
operator proof of the Junge-Renner-Sutter-Wilde-Winter universal rotated Petz theorem inside Lean,
or continuum semiclassical Einstein equations coupled to evaporating black-hole geometry.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying the deterministic pure-Rust compute
engine `code/compute/physics/curved-eprl-page-sink-rust/` and the standalone TypeScript verifier
`test/verify/multi-hinge-curved-eprl-and-page-dynamics.ts` with five machine-checked public
headline theorems:

1. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_two_hinge_delta4_curved_regge_cosine_and_flatness_peak`
2. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_barbero_immirzi_scaling_and_hinge_decoupling_separation`
3. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_cyclotomic_z9_qutrit_unitary_beat_closure`
4. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_hyperbolic_sink_growth_and_unitary_page_turnover`
5. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_hayden_preskill_petz_fidelity_and_decoupling_bound`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace MultiHingeCurvedEPRLAndPageDynamics

open Matrix

/-! ## Section 1: Minimal Two-Interior-Hinge Complex `Δ₄^{(2h)}`, Universal `ℂP¹`-Invariant BDFHP Action & `2^5` Orientation Sectors -/

/-- Exact subset relation on 7-vertex bitmasks (`m1 ⊆ m2` iff `m1 &&& m2 = m1`). -/
def mhcpMaskSub (m1 m2 : Nat) : Bool :=
  (m1 &&& m2) == m1

/-- Exact vertex popcount over 7 vertices `0..6`. -/
def mhcpMaskPop7 (m : Nat) : Nat :=
  (List.range 7).countP fun i => (m >>> i) &&& 1 == 1

/-- The five 4-simplices of the minimal two-interior-hinge 4-ball complex `Δ₄^{(2h)}` on `Fin 7`:
    `σ₀ = {0,1,2,3,4} = 31`, `σ₁ = {0,1,2,4,5} = 55`, `σ₂ = {0,1,2,3,5} = 47`,
    `σ₃ = {0,1,3,4,6} = 91`, `σ₄ = {0,1,3,5,6} = 107`. -/
def mhcpDelta4Simplices : List Nat :=
  [31, 55, 47, 91, 107]

/-- Number of 4-simplices in `K` containing face bitmask `f`. -/
def mhcpIncidenceCount (K : List Nat) (f : Nat) : Nat :=
  K.countP fun s => mhcpMaskSub f s

/-- All `k`-vertex faces (`(k - 1)`-simplices) of `K` on `Fin 7`. -/
def mhcpFacesOfCard7 (K : List Nat) (k : Nat) : List Nat :=
  (List.range 128).filter fun f => mhcpMaskPop7 f == k && 0 < mhcpIncidenceCount K f

/-- Boundary tetrahedra of `K` (incident to exactly 1 four-simplex). -/
def mhcpBoundaryTets7 (K : List Nat) : List Nat :=
  (mhcpFacesOfCard7 K 4).filter fun t => mhcpIncidenceCount K t == 1

/-- Interior tetrahedra of `K` (shared by exactly 2 four-simplices). -/
def mhcpInteriorTets7 (K : List Nat) : List Nat :=
  (mhcpFacesOfCard7 K 4).filter fun t => mhcpIncidenceCount K t == 2

/-- Boundary triangles of `K` (contained in at least one boundary tetrahedron). -/
def mhcpBoundaryTris7 (K : List Nat) : List Nat :=
  let bTets := mhcpBoundaryTets7 K
  (mhcpFacesOfCard7 K 3).filter fun f => bTets.any fun t => mhcpMaskSub f t

/-- Interior bulk triangles of `K` (contained in zero boundary tetrahedra). -/
def mhcpInteriorTris7 (K : List Nat) : List Nat :=
  let bTets := mhcpBoundaryTets7 K
  (mhcpFacesOfCard7 K 3).filter fun f => !(bTets.any fun t => mhcpMaskSub f t)

/-- Interior bulk triangle 1: `h₁ = {0, 1, 2}` (bitmask `7`). -/
def mhcpBulkHinge1 : Nat := 7

/-- Interior bulk triangle 2: `h₂ = {0, 1, 3}` (bitmask `11`). -/
def mhcpBulkHinge2 : Nat := 11

/-- Number of 4-simplices containing both interior hinges `h₁` and `h₂` (mask `7 ||| 11 = 15`). -/
def mhcpSharedSimplices : Nat :=
  mhcpIncidenceCount mhcpDelta4Simplices (mhcpBulkHinge1 ||| mhcpBulkHinge2)

/-- Two-component complex spinor in `ℂ²` representing homogeneous coordinates on `ℂP¹`. -/
abbrev MhcpSpinor := ℂ × ℂ

/-- Hermitian inner product `⟨u, v⟩ = conj(u₀) v₀ + conj(u₁) v₁` on `ℂ²`. -/
def mhcpSpinorInner (u v : MhcpSpinor) : ℂ :=
  starRingEnd ℂ u.1 * v.1 + starRingEnd ℂ u.2 * v.2

/-- Exact squared Euclidean spinor norm `‖u‖² = |u₀|² + |u₁|² ≥ 0`. -/
def mhcpSpinorNormSq (u : MhcpSpinor) : ℝ :=
  Complex.normSq u.1 + Complex.normSq u.2

/-- Antilinear quaternionic structure map `J(u₀, u₁) = (-conj(u₁), conj(u₀))` on `ℂ²`. -/
def mhcpSpinorJ (u : MhcpSpinor) : MhcpSpinor :=
  (-starRingEnd ℂ u.2, starRingEnd ℂ u.1)

/-- Complex scalar scaling `c · (u₀, u₁) = (c u₀, c u₁)` representing the `ℂ×` bundle action. -/
def mhcpSpinorScale (c : ℂ) (u : MhcpSpinor) : MhcpSpinor :=
  (c * u.1, c * u.2)

/-- Normalized universal BDFHP face overlap factor `⟨ξ_a, Z_a⟩ ⟨Z_b, ξ_b⟩ / (‖Z_a‖ ‖Z_b‖)`
    appearing inside `2 j log(...)` of the Lorentzian EPRL vertex action (zero `eps_out`). -/
noncomputable def mhcpBdfhpFaceOverlap (ξa ξb Za Zb : MhcpSpinor) : ℂ :=
  (mhcpSpinorInner ξa Za * mhcpSpinorInner Zb ξb) /
    (((Real.sqrt (mhcpSpinorNormSq Za) * Real.sqrt (mhcpSpinorNormSq Zb)) : ℝ) : ℂ)

/-- Universal BDFHP face norm-ratio factor `‖Z_b‖² / ‖Z_a‖²` appearing inside `i γ j log(...)`. -/
noncomputable def mhcpBdfhpNormRatio (Za Zb : MhcpSpinor) : ℝ :=
  mhcpSpinorNormSq Zb / mhcpSpinorNormSq Za

/-- Weight of a single orientation assignment `σ : Fin 5 → Bool` across the 5 four-simplices
    of `Δ₄^{(2h)}` (`true` picks `A_+^{(k)}`, `false` picks `A_-^{(k)}`). -/
def mhcpOrientationSector (Ap Am : Fin 5 → ℂ) (σ : Fin 5 → Bool) : ℂ :=
  ∏ k : Fin 5, if σ k then Ap k else Am k

/-- The 30 mixed-orientation assignments on `Fin 5 → Bool` (excluding all-plus and all-minus). -/
def mhcpMixedSectors5 : Finset (Fin 5 → Bool) :=
  Finset.univ.filter fun σ => σ ≠ (fun _ => true) ∧ σ ≠ (fun _ => false)

/-- Single-orientation unit complex phase `exp(i (γ (j₁ ε₁ + j₂ ε₂) + φ₀))`. -/
noncomputable def mhcpReggePhaseUnit (j1 j2 ε1 ε2 γ φ0 : ℝ) : ℂ :=
  ⟨Real.cos (γ * (j1 * ε1 + j2 * ε2) + φ0), Real.sin (γ * (j1 * ε1 + j2 * ε2) + φ0)⟩

/-- Parity-summed real curved two-hinge Regge amplitude `A_sym = A_+ + A_- = A_+ + conj(A_+)`. -/
noncomputable def mhcpParityReggeAmp (j1 j2 ε1 ε2 γ φ0 : ℝ) : ℝ :=
  (mhcpReggePhaseUnit j1 j2 ε1 ε2 γ φ0 + starRingEnd ℂ (mhcpReggePhaseUnit j1 j2 ε1 ε2 γ φ0)).re

/-- Coupled two-hinge oscillatory bulk-spin sum
    `Z(w, j₁, j₂; γ, ε₁, ε₂) = ∑_{a, b} w_{ab} exp(i γ (j_{1,a} ε₁ + j_{2,b} ε₂))`. -/
noncomputable def mhcpTwoHingeSum {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ)
    (γ ε1 ε2 : ℝ) : ℂ :=
  ∑ a : Fin N1, ∑ b : Fin N2,
    ⟨w a b * Real.cos (γ * (j1 a * ε1 + j2 b * ε2)),
     w a b * Real.sin (γ * (j1 a * ε1 + j2 b * ε2))⟩

private theorem mhcp_spinor_normSq_nonneg (u : MhcpSpinor) :
    0 ≤ mhcpSpinorNormSq u := by
  unfold mhcpSpinorNormSq
  exact add_nonneg (Complex.normSq_nonneg u.1) (Complex.normSq_nonneg u.2)

private theorem mhcp_spinor_normSq_scale (c : ℂ) (u : MhcpSpinor) :
    mhcpSpinorNormSq (mhcpSpinorScale c u) = Complex.normSq c * mhcpSpinorNormSq u := by
  unfold mhcpSpinorNormSq mhcpSpinorScale
  simp only [map_mul]
  ring

private theorem mhcp_spinor_inner_scale_right (c : ℂ) (u v : MhcpSpinor) :
    mhcpSpinorInner u (mhcpSpinorScale c v) = c * mhcpSpinorInner u v := by
  unfold mhcpSpinorInner mhcpSpinorScale
  ring

private theorem mhcp_spinor_inner_scale_left (c : ℂ) (u v : MhcpSpinor) :
    mhcpSpinorInner (mhcpSpinorScale c u) v = starRingEnd ℂ c * mhcpSpinorInner u v := by
  unfold mhcpSpinorInner mhcpSpinorScale
  simp only [map_mul]
  ring

private theorem mhcp_bdfhp_cp1_invariant (ξa ξb Za Zb : MhcpSpinor) (c : ℂ) (hc : c ≠ 0) :
    mhcpBdfhpFaceOverlap ξa ξb (mhcpSpinorScale c Za) (mhcpSpinorScale c Zb) =
      mhcpBdfhpFaceOverlap ξa ξb Za Zb ∧
    mhcpBdfhpNormRatio (mhcpSpinorScale c Za) (mhcpSpinorScale c Zb) =
      mhcpBdfhpNormRatio Za Zb := by
  have hcNormPos : 0 < Complex.normSq c := Complex.normSq_pos.mpr hc
  have hcNormNeR : Complex.normSq c ≠ 0 := ne_of_gt hcNormPos
  have hcNormNeC : ((Complex.normSq c : ℝ) : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr hcNormNeR
  constructor
  · unfold mhcpBdfhpFaceOverlap
    rw [mhcp_spinor_inner_scale_right, mhcp_spinor_inner_scale_left,
      mhcp_spinor_normSq_scale, mhcp_spinor_normSq_scale]
    rw [Real.sqrt_mul (le_of_lt hcNormPos), Real.sqrt_mul (le_of_lt hcNormPos)]
    have hSqrt :
        Real.sqrt (Complex.normSq c) * Real.sqrt (mhcpSpinorNormSq Za) *
          (Real.sqrt (Complex.normSq c) * Real.sqrt (mhcpSpinorNormSq Zb)) =
        Complex.normSq c * (Real.sqrt (mhcpSpinorNormSq Za) * Real.sqrt (mhcpSpinorNormSq Zb)) := by
      have hSq := Real.mul_self_sqrt (le_of_lt hcNormPos)
      calc
        Real.sqrt (Complex.normSq c) * Real.sqrt (mhcpSpinorNormSq Za) *
            (Real.sqrt (Complex.normSq c) * Real.sqrt (mhcpSpinorNormSq Zb))
            = (Real.sqrt (Complex.normSq c) * Real.sqrt (Complex.normSq c)) *
                (Real.sqrt (mhcpSpinorNormSq Za) * Real.sqrt (mhcpSpinorNormSq Zb)) := by ring
        _ = Complex.normSq c * (Real.sqrt (mhcpSpinorNormSq Za) * Real.sqrt (mhcpSpinorNormSq Zb)) := by
              rw [hSq]
    rw [hSqrt, Complex.ofReal_mul]
    have hNum :
        c * mhcpSpinorInner ξa Za * (starRingEnd ℂ c * mhcpSpinorInner Zb ξb) =
        ((Complex.normSq c : ℝ) : ℂ) * (mhcpSpinorInner ξa Za * mhcpSpinorInner Zb ξb) := by
      have hMulConj : c * starRingEnd ℂ c = ((Complex.normSq c : ℝ) : ℂ) := Complex.mul_conj c
      calc
        c * mhcpSpinorInner ξa Za * (starRingEnd ℂ c * mhcpSpinorInner Zb ξb)
            = (c * starRingEnd ℂ c) * (mhcpSpinorInner ξa Za * mhcpSpinorInner Zb ξb) := by ring
        _ = ((Complex.normSq c : ℝ) : ℂ) * (mhcpSpinorInner ξa Za * mhcpSpinorInner Zb ξb) := by
              rw [hMulConj]
    rw [hNum, mul_div_mul_left _ _ hcNormNeC]
  · unfold mhcpBdfhpNormRatio
    rw [mhcp_spinor_normSq_scale, mhcp_spinor_normSq_scale]
    exact mul_div_mul_left _ _ hcNormNeR

private theorem mhcp_prod_add_fin5 (Ap Am : Fin 5 → ℂ) :
    (∏ k : Fin 5, (Ap k + Am k)) =
      (∏ k : Fin 5, Ap k) + (∏ k : Fin 5, Am k) +
        ∑ σ ∈ mhcpMixedSectors5, mhcpOrientationSector Ap Am σ := by
  have hExpand :
      (∏ k : Fin 5, (Ap k + Am k)) =
        ∑ σ : Fin 5 → Bool, mhcpOrientationSector Ap Am σ := by
    have hF :
        (∏ k : Fin 5, (Ap k + Am k)) =
          ∑ s ∈ (Finset.univ : Finset (Fin 5)).powerset,
            (∏ k ∈ s, Ap k) * (∏ k ∈ Finset.univ \ s, Am k) := by
      simpa using (Finset.prod_add (s := (Finset.univ : Finset (Fin 5))) Ap Am)
    rw [hF]
    refine Finset.sum_bij
      (fun (s : Finset (Fin 5)) _ => fun k : Fin 5 => decide (k ∈ s))
      (fun _ _ => Finset.mem_univ _) ?_ ?_ ?_
    · intro s1 _ s2 _ hEq
      ext k
      have hk := congrFun hEq k
      simpa using hk
    · intro σ _
      refine ⟨Finset.univ.filter (fun k => σ k = true), Finset.mem_powerset.mpr (Finset.subset_univ _), ?_⟩
      funext k
      cases h : σ k <;> simp [h]
    · intro s _
      unfold mhcpOrientationSector
      have hSplit := (Finset.prod_ite (s := (Finset.univ : Finset (Fin 5)))
        (p := fun k => decide (k ∈ s) = true) (f := Ap) (g := Am))
      rw [hSplit]
      have h1 : Finset.univ.filter (fun k : Fin 5 => decide (k ∈ s) = true) = s := by
        ext k; simp
      have h2 : Finset.univ.filter (fun k : Fin 5 => ¬(decide (k ∈ s) = true)) = Finset.univ \ s := by
        ext k; simp
      rw [h1, h2]
  rw [hExpand]
  let σPlus : Fin 5 → Bool := fun _ => true
  let σMinus : Fin 5 → Bool := fun _ => false
  have hNe : σPlus ≠ σMinus := by
    intro hEq
    have h0 := congrFun hEq ⟨0, by decide⟩
    simp [σPlus, σMinus] at h0
  have hUniv :
      (Finset.univ : Finset (Fin 5 → Bool)) =
        insert σPlus (insert σMinus mhcpMixedSectors5) := by
    ext σ
    unfold mhcpMixedSectors5
    by_cases hp : σ = σPlus
    · simp [hp]
    · by_cases hm : σ = σMinus
      · simp [hm]
      · simp [hp, hm, σPlus, σMinus]
  have hNotMemMinus : σMinus ∉ mhcpMixedSectors5 := by
    unfold mhcpMixedSectors5
    simp [σMinus]
  have hNotMemPlus : σPlus ∉ insert σMinus mhcpMixedSectors5 := by
    unfold mhcpMixedSectors5
    simp [hNe, σPlus]
  rw [hUniv, Finset.sum_insert hNotMemPlus, Finset.sum_insert hNotMemMinus]
  have hP : mhcpOrientationSector Ap Am σPlus = ∏ k : Fin 5, Ap k := by
    unfold mhcpOrientationSector; simp [σPlus]
  have hM : mhcpOrientationSector Ap Am σMinus = ∏ k : Fin 5, Am k := by
    unfold mhcpOrientationSector; simp [σMinus]
  rw [hP, hM]
  ring

private theorem mhcp_two_hinge_re {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ) :
    (mhcpTwoHingeSum w j1 j2 γ ε1 ε2).re =
      ∑ a : Fin N1, ∑ b : Fin N2, w a b * Real.cos (γ * (j1 a * ε1 + j2 b * ε2)) := by
  unfold mhcpTwoHingeSum
  simp [Complex.re_sum]

private theorem mhcp_two_hinge_im {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ) :
    (mhcpTwoHingeSum w j1 j2 γ ε1 ε2).im =
      ∑ a : Fin N1, ∑ b : Fin N2, w a b * Real.sin (γ * (j1 a * ε1 + j2 b * ε2)) := by
  unfold mhcpTwoHingeSum
  simp [Complex.im_sum]

private theorem mhcp_two_hinge_normSq_deficit {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ) :
    (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 -
      Complex.normSq (mhcpTwoHingeSum w j1 j2 γ ε1 ε2) =
      ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
        w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) := by
  rw [Complex.normSq_apply, mhcp_two_hinge_re, mhcp_two_hinge_im]
  rw [sq, Finset.sum_mul_sum, Finset.sum_mul_sum, Finset.sum_mul_sum]
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun c _ => ?_
  rw [Finset.sum_mul_sum, Finset.sum_mul_sum, Finset.sum_mul_sum]
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun d _ => ?_
  have hSub :
      γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2) =
      γ * (j1 a * ε1 + j2 b * ε2) - γ * (j1 c * ε1 + j2 d * ε2) := by ring
  rw [hSub, Real.cos_sub]
  ring

/-- Headline Theorem 1: Kernel-decidable `Fin 7` combinatorics of the minimal two-interior-hinge
    5-simplex complex `Δ₄^{(2h)}`, exact antilinear `J`-pairing identities and exact `ℂ×` (`ℂP¹`)
    projective invariance of the universal Lorentzian BDFHP face overlap and norm-ratio building
    blocks (zero `eps_out`), exact `2^5 = 32` orientation-sector decomposition into `2` uniform
    plus `30` mixed sectors, parity-summed curved two-hinge Regge cosine with `γ = 0` Barrett-Crane
    blindness, and the exact coupled two-hinge flatness-peak squared-norm identity. -/
theorem thm_mhcp_two_hinge_delta4_curved_regge_cosine_and_flatness_peak :
    ((mhcpFacesOfCard7 mhcpDelta4Simplices 1).length = 7 ∧
      (mhcpFacesOfCard7 mhcpDelta4Simplices 2).length = 20 ∧
      (mhcpFacesOfCard7 mhcpDelta4Simplices 3).length = 28 ∧
      (mhcpFacesOfCard7 mhcpDelta4Simplices 4).length = 19 ∧
      (mhcpFacesOfCard7 mhcpDelta4Simplices 5).length = 5 ∧
      (mhcpInteriorTets7 mhcpDelta4Simplices).length = 6 ∧
      (mhcpBoundaryTets7 mhcpDelta4Simplices).length = 13 ∧
      mhcpInteriorTris7 mhcpDelta4Simplices = [mhcpBulkHinge1, mhcpBulkHinge2] ∧
      mhcpIncidenceCount mhcpDelta4Simplices mhcpBulkHinge1 = 3 ∧
      mhcpIncidenceCount mhcpDelta4Simplices mhcpBulkHinge2 = 4 ∧
      mhcpSharedSimplices = 2 ∧
      (((mhcpFacesOfCard7 mhcpDelta4Simplices 1).length : ℤ) -
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 2).length : ℤ) +
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 3).length : ℤ) -
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 4).length : ℤ) +
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 5).length : ℤ) = 1) ∧
      (((mhcpFacesOfCard7 mhcpDelta4Simplices 1).length : ℤ) -
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 2).length : ℤ) +
        ((mhcpBoundaryTris7 mhcpDelta4Simplices).length : ℤ) -
        ((mhcpBoundaryTets7 mhcpDelta4Simplices).length : ℤ) = 0)) ∧
    ((∀ u v : MhcpSpinor,
      mhcpSpinorJ (mhcpSpinorJ u) = (-u.1, -u.2) ∧
      mhcpSpinorInner (mhcpSpinorJ u) (mhcpSpinorJ v) = mhcpSpinorInner v u ∧
      mhcpSpinorInner u (mhcpSpinorJ u) = 0) ∧
     (∀ ξa ξb Za Zb : MhcpSpinor, ∀ c : ℂ, c ≠ 0 →
      mhcpBdfhpFaceOverlap ξa ξb (mhcpSpinorScale c Za) (mhcpSpinorScale c Zb) =
        mhcpBdfhpFaceOverlap ξa ξb Za Zb ∧
      mhcpBdfhpNormRatio (mhcpSpinorScale c Za) (mhcpSpinorScale c Zb) =
        mhcpBdfhpNormRatio Za Zb)) ∧
    (mhcpMixedSectors5.card = 30 ∧
     ∀ Ap Am : Fin 5 → ℂ,
      (∏ k : Fin 5, (Ap k + Am k)) =
        (∏ k : Fin 5, Ap k) + (∏ k : Fin 5, Am k) +
          ∑ σ ∈ mhcpMixedSectors5, mhcpOrientationSector Ap Am σ) ∧
    (∀ j1 j2 ε1 ε2 γ φ0 : ℝ,
      mhcpParityReggeAmp j1 j2 ε1 ε2 γ φ0 = 2 * Real.cos (γ * (j1 * ε1 + j2 * ε2) + φ0) ∧
      mhcpParityReggeAmp j1 j2 ε1 ε2 0 φ0 = 2 * Real.cos φ0 ∧
      mhcpParityReggeAmp j1 j2 (-ε1) (-ε2) γ 0 = mhcpParityReggeAmp j1 j2 ε1 ε2 γ 0) ∧
    (∀ (N1 N2 : ℕ) (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ),
      (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 -
        Complex.normSq (mhcpTwoHingeSum w j1 j2 γ ε1 ε2) =
        ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
          w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) ∧
      ((∀ a b, 0 ≤ w a b) →
        Complex.normSq (mhcpTwoHingeSum w j1 j2 γ ε1 ε2) ≤
          Complex.normSq (mhcpTwoHingeSum w j1 j2 γ 0 0)) ∧
      ((∀ a b, 0 ≤ w a b) →
        (∃ a c : Fin N1, ∃ b d : Fin N2,
          0 < w a b ∧ 0 < w c d ∧
          Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2)) < 1) →
        Complex.normSq (mhcpTwoHingeSum w j1 j2 γ ε1 ε2) <
          Complex.normSq (mhcpTwoHingeSum w j1 j2 γ 0 0))) := by
  refine ⟨by decide, ⟨?_, ?_⟩, ⟨by decide, mhcp_prod_add_fin5⟩, ?_, ?_⟩
  · intro u v
    unfold mhcpSpinorJ mhcpSpinorInner
    refine ⟨?_, ?_, ?_⟩
    · simp only [map_neg, Complex.conj_conj]
    · simp only [map_neg, Complex.conj_conj]; ring
    · ring
  · intro ξa ξb Za Zb c hc
    exact mhcp_bdfhp_cp1_invariant ξa ξb Za Zb c hc
  · intro j1 j2 ε1 ε2 γ φ0
    unfold mhcpParityReggeAmp mhcpReggePhaseUnit
    simp only [Complex.add_re, Complex.conj_re]
    refine ⟨by ring, ?_, ?_⟩
    · simp [zero_mul, zero_add]; ring
    · have hNeg : γ * (j1 * -ε1 + j2 * -ε2) + 0 = -(γ * (j1 * ε1 + j2 * ε2) + 0) := by ring
      rw [hNeg, Real.cos_neg]
  · intro N1 N2 w j1 j2 γ ε1 ε2
    have hId := mhcp_two_hinge_normSq_deficit w j1 j2 γ ε1 ε2
    have hFlat : Complex.normSq (mhcpTwoHingeSum w j1 j2 γ 0 0) =
        (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 := by
      have h0 := mhcp_two_hinge_normSq_deficit w j1 j2 γ 0 0
      simp only [mul_zero, add_zero, Real.cos_zero, sub_self, Finset.sum_const_zero] at h0
      linarith
    refine ⟨hId, ?_, ?_⟩
    · intro hw
      have hNonneg :
          0 ≤ ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) := by
        refine Finset.sum_nonneg fun a _ => Finset.sum_nonneg fun c _ =>
          Finset.sum_nonneg fun b _ => Finset.sum_nonneg fun d _ => ?_
        have hCos : Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2)) ≤ 1 :=
          Real.cos_le_one _
        exact mul_nonneg (mul_nonneg (hw a b) (hw c d)) (by linarith)
      linarith
    · intro hw ⟨a0, c0, b0, d0, hwa, hwc, hCosLt⟩
      have hTermNonneg : ∀ a c : Fin N1, ∀ b d : Fin N2,
          0 ≤ w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) := by
        intro a c b d
        have hCos : Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2)) ≤ 1 :=
          Real.cos_le_one _
        exact mul_nonneg (mul_nonneg (hw a b) (hw c d)) (by linarith)
      have hPosTerm :
          0 < w a0 b0 * w c0 d0 *
            (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b0 - j2 d0) * ε2))) :=
        mul_pos (mul_pos hwa hwc) (by linarith)
      have hLe4 :
          w a0 b0 * w c0 d0 *
            (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b0 - j2 d0) * ε2))) ≤
          ∑ d : Fin N2,
            w a0 b0 * w c0 d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b0 - j2 d) * ε2))) :=
        Finset.single_le_sum (fun d _ => hTermNonneg a0 c0 b0 d) (Finset.mem_univ d0)
      have hLe3 :
          (∑ d : Fin N2,
            w a0 b0 * w c0 d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b0 - j2 d) * ε2)))) ≤
          ∑ b : Fin N2, ∑ d : Fin N2,
            w a0 b * w c0 d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b - j2 d) * ε2))) :=
        Finset.single_le_sum
          (fun b _ => Finset.sum_nonneg fun d _ => hTermNonneg a0 c0 b d)
          (Finset.mem_univ b0)
      have hLe2 :
          (∑ b : Fin N2, ∑ d : Fin N2,
            w a0 b * w c0 d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b - j2 d) * ε2)))) ≤
          ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a0 b * w c d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c) * ε1 + (j2 b - j2 d) * ε2))) :=
        Finset.single_le_sum
          (fun c _ => Finset.sum_nonneg fun b _ => Finset.sum_nonneg fun d _ =>
            hTermNonneg a0 c b d)
          (Finset.mem_univ c0)
      have hLe1 :
          (∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a0 b * w c d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c) * ε1 + (j2 b - j2 d) * ε2)))) ≤
          ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a b * w c d *
              (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) :=
        Finset.single_le_sum
          (fun a _ => Finset.sum_nonneg fun c _ => Finset.sum_nonneg fun b _ =>
            Finset.sum_nonneg fun d _ => hTermNonneg a c b d)
          (Finset.mem_univ a0)
      linarith

/-! ## Section 2: `SL(2, ℂ)` Cartan Boost Parity Duality & `2 × 2` Shifted-Saddle Non-Factorizability -/

/-- Diagonal `SL(2, ℂ)` Cartan boost `B(r) = diag(e^{r/2}, e^{-r/2})` acting on `ℂ²`. -/
noncomputable def mhcpCartanBoost (r : ℝ) (u : MhcpSpinor) : MhcpSpinor :=
  (((Real.exp (r / 2) : ℝ) : ℂ) * u.1, ((Real.exp (-r / 2) : ℝ) : ℂ) * u.2)

/-- Coherent spinor `e₀ = (1, 0) ∈ ℂ²` aligned with the boost axis. -/
def mhcpSpinorE0 : MhcpSpinor := (1, 0)

/-- Complex quadratic action `Q(x₁, x₂) = S₀ + g₁ x₁ + g₂ x₂ + ½ (h₁₁ x₁² + 2 h₁₂ x₁ x₂ + h₂₂ x₂²)`
    governing shifted-saddle expansion around a critical point of the Lorentzian BDFHP action. -/
noncomputable def mhcpQuadAction2 (S0 g1 g2 h11 h12 h22 x1 x2 : ℂ) : ℂ :=
  S0 + g1 * x1 + g2 * x2 + (1 / 2 : ℂ) * (h11 * x1 ^ 2 + 2 * h12 * x1 * x2 + h22 * x2 ^ 2)

/-- Exact Newton shifted-saddle solution `x* = -H⁻¹ g` for a nonsingular symmetric `2 × 2` Hessian. -/
noncomputable def mhcpShiftedSaddle2 (g1 g2 h11 h12 h22 : ℂ) : ℂ × ℂ :=
  let detH := h11 * h22 - h12 ^ 2
  (-(h22 * g1 - h12 * g2) / detH, -(h11 * g2 - h12 * g1) / detH)

/-- Value of the quadratic action at the Newton shifted saddle `Q(x*) = S₀ - ½ gᵀ H⁻¹ g`. -/
noncomputable def mhcpShiftedSaddleVal2 (S0 g1 g2 h11 h12 h22 : ℂ) : ℂ :=
  let x := mhcpShiftedSaddle2 g1 g2 h11 h12 h22
  mhcpQuadAction2 S0 g1 g2 h11 h12 h22 x.1 x.2

/-- Headline Theorem 2: Derives the Barbero-Immirzi Regge phase and parity-saddle sign reversal
    directly from the `SL(2, ℂ)` Cartan boost `B(r) = diag(e^{r/2}, e^{-r/2})` (`det B(r) = 1`,
    Cartan parity inversion `B(r) B(-r) = I`, `log(‖B(r) e₀‖² / ‖e₀‖²) = r`, and exact parity flip
    `γ j log(‖B(-r) e₀‖² / ‖e₀‖²) = -γ j r`), paired with the exact `2 × 2` complex shifted-saddle
    completion identity (`∂Q(x*) = 0`, `Q(x) = Q(x*) + ½ (x - x*)ᵀ H (x - x*)`) and strict
    off-center cross-hinge non-factorizability
    `Q*(Δj₁ a₁, Δj₂ a₂) - Q*(Δj₁ a₁, 0) - Q*(0, Δj₂ a₂) + Q*(0, 0) = (h₁₂ / det H) Δj₁ Δj₂ a₁ a₂ ≠ 0`
    whenever the off-diagonal Hessian coupling `h₁₂` and spin shifts are nonzero. -/
theorem thm_mhcp_barbero_immirzi_scaling_and_hinge_decoupling_separation :
    (∀ r : ℝ, ∀ u : MhcpSpinor,
      Real.exp (r / 2) * Real.exp (-r / 2) = 1 ∧
      mhcpCartanBoost r (mhcpCartanBoost (-r) u) = u ∧
      Real.log (mhcpBdfhpNormRatio mhcpSpinorE0 (mhcpCartanBoost r mhcpSpinorE0)) = r ∧
      Real.log (mhcpBdfhpNormRatio mhcpSpinorE0 (mhcpCartanBoost (-r) mhcpSpinorE0)) = -r) ∧
    (∀ γ j r : ℝ,
      γ * j * Real.log (mhcpBdfhpNormRatio mhcpSpinorE0 (mhcpCartanBoost (-r) mhcpSpinorE0)) =
        -(γ * j * Real.log (mhcpBdfhpNormRatio mhcpSpinorE0 (mhcpCartanBoost r mhcpSpinorE0)))) ∧
    (∀ S0 g1 g2 h11 h12 h22 x1 x2 : ℂ, h11 * h22 - h12 ^ 2 ≠ 0 →
      let xs := mhcpShiftedSaddle2 g1 g2 h11 h12 h22
      (g1 + h11 * xs.1 + h12 * xs.2 = 0) ∧
      (g2 + h12 * xs.1 + h22 * xs.2 = 0) ∧
      (mhcpQuadAction2 S0 g1 g2 h11 h12 h22 x1 x2 =
        (S0 - (h22 * g1 ^ 2 - 2 * h12 * g1 * g2 + h11 * g2 ^ 2) / (2 * (h11 * h22 - h12 ^ 2))) +
        (1 / 2 : ℂ) * (h11 * (x1 - xs.1) ^ 2 + 2 * h12 * (x1 - xs.1) * (x2 - xs.2) +
          h22 * (x2 - xs.2) ^ 2))) ∧
    (∀ S0 h11 h12 h22 dj1 dj2 a1 a2 : ℂ, h11 * h22 - h12 ^ 2 ≠ 0 →
      (mhcpShiftedSaddleVal2 S0 (dj1 * a1) (dj2 * a2) h11 h12 h22 -
        mhcpShiftedSaddleVal2 S0 (dj1 * a1) 0 h11 h12 h22 -
        mhcpShiftedSaddleVal2 S0 0 (dj2 * a2) h11 h12 h22 +
        mhcpShiftedSaddleVal2 S0 0 0 h11 h12 h22 =
          (h12 / (h11 * h22 - h12 ^ 2)) * dj1 * dj2 * a1 * a2) ∧
      (h12 ≠ 0 → dj1 ≠ 0 → dj2 ≠ 0 → a1 ≠ 0 → a2 ≠ 0 →
        mhcpShiftedSaddleVal2 S0 (dj1 * a1) (dj2 * a2) h11 h12 h22 -
          mhcpShiftedSaddleVal2 S0 (dj1 * a1) 0 h11 h12 h22 -
          mhcpShiftedSaddleVal2 S0 0 (dj2 * a2) h11 h12 h22 +
          mhcpShiftedSaddleVal2 S0 0 0 h11 h12 h22 ≠ 0)) := by
  have hLogBoost : ∀ r : ℝ,
      Real.log (mhcpBdfhpNormRatio mhcpSpinorE0 (mhcpCartanBoost r mhcpSpinorE0)) = r := by
    intro r
    unfold mhcpBdfhpNormRatio mhcpSpinorNormSq mhcpCartanBoost mhcpSpinorE0
    simp only [mul_one, mul_zero, Complex.normSq_one, Complex.normSq_zero, add_zero, div_one,
      Complex.normSq_ofReal]
    rw [← Real.exp_add]
    have hHalf : r / 2 + r / 2 = r := by ring
    rw [hHalf, Real.log_exp]
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro r u
    have hDet : Real.exp (r / 2) * Real.exp (-r / 2) = 1 := by
      rw [← Real.exp_add]
      have h0 : r / 2 + -r / 2 = 0 := by ring
      rw [h0, Real.exp_zero]
    have hDetNeg : Real.exp (-r / 2) * Real.exp (r / 2) = 1 := by
      rw [mul_comm]; exact hDet
    refine ⟨hDet, ?_, hLogBoost r, hLogBoost (-r)⟩
    unfold mhcpCartanBoost
    apply Prod.ext
    · dsimp only
      have hNegArg : -r / 2 = -(r / 2) := by ring
      rw [← mul_assoc, ← Complex.ofReal_mul]
      have h1 : Real.exp (r / 2) * Real.exp (-r / 2) = 1 := hDet
      rw [h1, Complex.ofReal_one, one_mul]
    · dsimp only
      have hNegNeg : - -r / 2 = r / 2 := by ring
      rw [hNegNeg, ← mul_assoc, ← Complex.ofReal_mul, hDetNeg, Complex.ofReal_one, one_mul]
  · intro γ j r
    rw [hLogBoost (-r), hLogBoost r]
    ring
  · intro S0 g1 g2 h11 h12 h22 x1 x2 hDet
    dsimp only
    unfold mhcpShiftedSaddle2 mhcpQuadAction2
    generalize hEqD : h11 * h22 - h12 ^ 2 = D at hDet ⊢
    refine ⟨?_, ?_, ?_⟩
    · field_simp [hDet]; subst hEqD; ring
    · field_simp [hDet]; subst hEqD; ring
    · field_simp [hDet]; subst hEqD; ring
  · intro S0 h11 h12 h22 dj1 dj2 a1 a2 hDet
    have hCross :
        mhcpShiftedSaddleVal2 S0 (dj1 * a1) (dj2 * a2) h11 h12 h22 -
          mhcpShiftedSaddleVal2 S0 (dj1 * a1) 0 h11 h12 h22 -
          mhcpShiftedSaddleVal2 S0 0 (dj2 * a2) h11 h12 h22 +
          mhcpShiftedSaddleVal2 S0 0 0 h11 h12 h22 =
          (h12 / (h11 * h22 - h12 ^ 2)) * dj1 * dj2 * a1 * a2 := by
      unfold mhcpShiftedSaddleVal2 mhcpShiftedSaddle2 mhcpQuadAction2
      generalize hEqD : h11 * h22 - h12 ^ 2 = D at hDet ⊢
      field_simp [hDet]
      subst hEqD
      ring
    refine ⟨hCross, ?_⟩
    intro hh12 hdj1 hdj2 ha1 ha2
    rw [hCross]
    have hFrac : h12 / (h11 * h22 - h12 ^ 2) ≠ 0 := div_ne_zero hh12 hDet
    exact mul_ne_zero (mul_ne_zero (mul_ne_zero (mul_ne_zero hFrac hdj1) hdj2) ha1) ha2

/-! ## Section 3: Exact `9 × 9` Unitarity of the Full 7-Layer `ℤ[ζ₉]` Composed Scrambling Gate Over `Vibe.Ninth` -/

/-- Exact power `ζ₉^{e mod 9}` in the canonical `Vibe.Ninth` ring (`Vibe.Algebra`). -/
def mhcpNinthZ9Pow (e : ℕ) : Vibe.Ninth :=
  Vibe.Ninth.pow Vibe.Ninth.zeta9 (e % 9)

/-- Exact 2-qutrit `CSUM_{0→1}` permutation `|a, b⟩ ↦ |a, (a + b) mod 3⟩` on `Fin 9`. -/
def mhcpCsum01Idx (i : Fin 9) : Fin 9 :=
  let a := i.val / 3
  let b := i.val % 3
  ⟨a * 3 + (a + b) % 3, by omega⟩

/-- Exact 2-qutrit `CSUM_{1→0}` permutation `|a, b⟩ ↦ |(a + b) mod 3, b⟩` on `Fin 9`. -/
def mhcpCsum10Idx (i : Fin 9) : Fin 9 :=
  let a := i.val / 3
  let b := i.val % 3
  ⟨((a + b) % 3) * 3 + b, by omega⟩

/-- Exact `9 × 9` permutation matrix over `Vibe.Ninth` for `CSUM_{0→1}`. -/
def mhcpMatCsum01 : Matrix (Fin 9) (Fin 9) Vibe.Ninth :=
  Matrix.of fun r c => if r = mhcpCsum01Idx c then 1 else 0

/-- Exact `9 × 9` permutation matrix over `Vibe.Ninth` for `CSUM_{1→0}`. -/
def mhcpMatCsum10 : Matrix (Fin 9) (Fin 9) Vibe.Ninth :=
  Matrix.of fun r c => if r = mhcpCsum10Idx c then 1 else 0

/-- Exact `9 × 9` diagonal `ℤ[ζ₉]` phase-gate matrix `diag(ζ₉^{e(0)}, ..., ζ₉^{e(8)})`. -/
def mhcpMatDiag (e : Fin 9 → ℕ) : Matrix (Fin 9) (Fin 9) Vibe.Ninth :=
  Matrix.diagonal fun i => mhcpNinthZ9Pow (e i)

/-- Exact `9 × 9` scaled 2-qutrit QFT matrix `3 (F₃ ⊗ F₃)` with entries `ω^{a c + b d} ∈ Vibe.Ninth`. -/
def mhcpMatF3x3 : Matrix (Fin 9) (Fin 9) Vibe.Ninth :=
  Matrix.of fun r c =>
    let a := r.val / 3
    let b := r.val % 3
    let u := c.val / 3
    let v := c.val % 3
    mhcpNinthZ9Pow (3 * (a * u + b * v))

/-- Full 7-layer integer cyclotomic 2-qutrit scrambling gate
    `M_int(d₁, d₂, d₃) = D(d₃) · (3 F₃⊗F₃) · D(d₂) · CSUM₁₀ · (3 F₃⊗F₃) · D(d₁) · CSUM₀₁`
    over `Vibe.Ninth` (`M_int = 9 U_int`, zero irrational `√3`). -/
def mhcpMint (d1 d2 d3 : Fin 9 → ℕ) : Matrix (Fin 9) (Fin 9) Vibe.Ninth :=
  mhcpMatDiag d3 * mhcpMatF3x3 * mhcpMatDiag d2 * mhcpMatCsum10 *
    mhcpMatF3x3 * mhcpMatDiag d1 * mhcpMatCsum01

private theorem mhcp_ninth_pow_mod_eq {x y : ℕ} (h : x % 9 = y % 9) :
    mhcpNinthZ9Pow x = mhcpNinthZ9Pow y := by
  unfold mhcpNinthZ9Pow
  rw [h]

private theorem mhcp_ninth_pow_unit_fin : ∀ r : Fin 9,
    star (Vibe.Ninth.pow Vibe.Ninth.zeta9 r.val) * Vibe.Ninth.pow Vibe.Ninth.zeta9 r.val = 1 := by
  decide

private theorem mhcp_ninth_pow_unit (e : ℕ) :
    star (mhcpNinthZ9Pow e) * mhcpNinthZ9Pow e = 1 := by
  let r : Fin 9 := ⟨e % 9, Nat.mod_lt e (by decide)⟩
  exact mhcp_ninth_pow_unit_fin r

private theorem mhcp_ninth_pow_unit_right (e : ℕ) :
    mhcpNinthZ9Pow e * star (mhcpNinthZ9Pow e) = 1 := by
  rw [mul_comm]
  exact mhcp_ninth_pow_unit e

private theorem mhcp_ninth_pow_eq_pow_mod (e : ℕ) :
    Vibe.Ninth.pow Vibe.Ninth.zeta9 e = mhcpNinthZ9Pow e := by
  have hStep : ∀ k : ℕ, Vibe.Ninth.pow Vibe.Ninth.zeta9 (k + 9) = Vibe.Ninth.pow Vibe.Ninth.zeta9 k := by
    intro k
    induction k with
    | zero => decide
    | succ m ih =>
      change Vibe.Ninth.mul (Vibe.Ninth.pow Vibe.Ninth.zeta9 (m + 9)) Vibe.Ninth.zeta9 =
        Vibe.Ninth.mul (Vibe.Ninth.pow Vibe.Ninth.zeta9 m) Vibe.Ninth.zeta9
      rw [ih]
  have hDiv : ∀ q r : ℕ, Vibe.Ninth.pow Vibe.Ninth.zeta9 (9 * q + r) = Vibe.Ninth.pow Vibe.Ninth.zeta9 r := by
    intro q r
    induction q with
    | zero => simp
    | succ q ih =>
      have hArg : 9 * (q + 1) + r = (9 * q + r) + 9 := by ring
      rw [hArg, hStep, ih]
  unfold mhcpNinthZ9Pow
  have hMod := (Nat.div_add_mod e 9).symm
  conv_lhs => rw [hMod]
  exact hDiv (e / 9) (e % 9)

private theorem mhcp_mat_diag_unitary_left (e : Fin 9 → ℕ) :
    (mhcpMatDiag e)ᴴ * mhcpMatDiag e = 1 := by
  unfold mhcpMatDiag
  rw [Matrix.diagonal_conjTranspose, Matrix.diagonal_mul_diagonal]
  apply Matrix.ext
  intro i j
  by_cases hij : i = j
  · subst hij
    simp [mhcp_ninth_pow_unit]
  · simp [hij]

private theorem mhcp_mat_diag_unitary_right (e : Fin 9 → ℕ) :
    mhcpMatDiag e * (mhcpMatDiag e)ᴴ = 1 := by
  unfold mhcpMatDiag
  rw [Matrix.diagonal_conjTranspose, Matrix.diagonal_mul_diagonal]
  apply Matrix.ext
  intro i j
  by_cases hij : i = j
  · subst hij
    simp [mhcp_ninth_pow_unit_right]
  · simp [hij]

private theorem mhcp_mat_csum01_unitary_left :
    mhcpMatCsum01ᴴ * mhcpMatCsum01 = 1 := by
  apply Matrix.ext
  intro r c
  fin_cases r <;> fin_cases c <;> decide

private theorem mhcp_mat_csum01_unitary_right :
    mhcpMatCsum01 * mhcpMatCsum01ᴴ = 1 := by
  apply Matrix.ext
  intro r c
  fin_cases r <;> fin_cases c <;> decide

private theorem mhcp_mat_csum10_unitary_left :
    mhcpMatCsum10ᴴ * mhcpMatCsum10 = 1 := by
  apply Matrix.ext
  intro r c
  fin_cases r <;> fin_cases c <;> decide

private theorem mhcp_mat_csum10_unitary_right :
    mhcpMatCsum10 * mhcpMatCsum10ᴴ = 1 := by
  apply Matrix.ext
  intro r c
  fin_cases r <;> fin_cases c <;> decide

private theorem mhcp_mat_f3x3_unitary_left :
    mhcpMatF3x3ᴴ * mhcpMatF3x3 = (9 : Vibe.Ninth) • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth) := by
  apply Matrix.ext
  intro r c
  fin_cases r <;> fin_cases c <;> decide

private theorem mhcp_mat_f3x3_unitary_right :
    mhcpMatF3x3 * mhcpMatF3x3ᴴ = (9 : Vibe.Ninth) • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth) := by
  apply Matrix.ext
  intro r c
  fin_cases r <;> fin_cases c <;> decide

private theorem mhcp_scaled_unitary_comp_left
    {A B : Matrix (Fin 9) (Fin 9) Vibe.Ninth} {a b : Vibe.Ninth}
    (hA : Aᴴ * A = a • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth))
    (hB : Bᴴ * B = b • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth)) :
    (A * B)ᴴ * (A * B) = (a * b) • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth) := by
  calc
    (A * B)ᴴ * (A * B)
        = (Bᴴ * Aᴴ) * (A * B) := by rw [Matrix.conjTranspose_mul]
    _ = Bᴴ * ((Aᴴ * A) * B) := by simp only [Matrix.mul_assoc]
    _ = Bᴴ * ((a • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth)) * B) := by rw [hA]
    _ = a • (Bᴴ * B) := by simp
    _ = a • (b • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth)) := by rw [hB]
    _ = (a * b) • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth) := by rw [smul_smul]

private theorem mhcp_scaled_unitary_comp_right
    {A B : Matrix (Fin 9) (Fin 9) Vibe.Ninth} {a b : Vibe.Ninth}
    (hA : A * Aᴴ = a • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth))
    (hB : B * Bᴴ = b • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth)) :
    (A * B) * (A * B)ᴴ = (a * b) • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth) := by
  calc
    (A * B) * (A * B)ᴴ
        = (A * B) * (Bᴴ * Aᴴ) := by rw [Matrix.conjTranspose_mul]
    _ = A * ((B * Bᴴ) * Aᴴ) := by simp only [Matrix.mul_assoc]
    _ = A * ((b • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth)) * Aᴴ) := by rw [hB]
    _ = b • (A * Aᴴ) := by simp
    _ = b • (a • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth)) := by rw [hA]
    _ = (a * b) • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth) := by rw [smul_smul, mul_comm]

/-- Headline Theorem 3: Exact `9 × 9` matrix unitarity over the canonical `Vibe.Ninth` ring
    (`Vibe.Algebra`): proves `Φ₉(ζ₉) = ζ₉⁶ + ζ₉³ + 1 = 0`, `ζ₉⁹ = 1`, `ζ₉³ ≠ 1`, universal `ζ₉^e`
    unitarity for every `e : ℕ`, exact `9 × 9` unitarity of the 2-qutrit QFT layer
    `(3 F₃⊗F₃)ᴴ (3 F₃⊗F₃) = 9 I₉`, exact order-3 bijection of `CSUM₀₁` and `CSUM₁₀`, and universal
    exact `9 × 9` left- and right-unitarity
    `M_int(d₁, d₂, d₃)ᴴ M_int(d₁, d₂, d₃) = 81 I₉ = M_int(d₁, d₂, d₃) M_int(d₁, d₂, d₃)ᴴ`
    for the full 7-layer composed 2-qutrit scrambling gate over ALL phase functions
    `d₁, d₂, d₃ : Fin 9 → ℕ`. -/
theorem thm_mhcp_cyclotomic_z9_qutrit_unitary_beat_closure :
    (Vibe.Ninth.pow Vibe.Ninth.zeta9 6 + Vibe.Ninth.pow Vibe.Ninth.zeta9 3 + 1 = 0 ∧
      Vibe.Ninth.pow Vibe.Ninth.zeta9 9 = 1 ∧
      Vibe.Ninth.pow Vibe.Ninth.zeta9 3 ≠ 1) ∧
    (∀ e : ℕ, star (Vibe.Ninth.pow Vibe.Ninth.zeta9 e) * Vibe.Ninth.pow Vibe.Ninth.zeta9 e = 1) ∧
    (mhcpMatF3x3ᴴ * mhcpMatF3x3 = (9 : Vibe.Ninth) • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth)) ∧
    (∀ i : Fin 9,
      mhcpCsum01Idx (mhcpCsum01Idx (mhcpCsum01Idx i)) = i ∧
      mhcpCsum10Idx (mhcpCsum10Idx (mhcpCsum10Idx i)) = i) ∧
    (∀ d1 d2 d3 : Fin 9 → ℕ,
      (mhcpMint d1 d2 d3)ᴴ * mhcpMint d1 d2 d3 =
        (81 : Vibe.Ninth) • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth) ∧
      mhcpMint d1 d2 d3 * (mhcpMint d1 d2 d3)ᴴ =
        (81 : Vibe.Ninth) • (1 : Matrix (Fin 9) (Fin 9) Vibe.Ninth)) := by
  refine ⟨by decide, ?_, mhcp_mat_f3x3_unitary_left, by decide, ?_⟩
  · intro e
    rw [mhcp_ninth_pow_eq_pow_mod]
    exact mhcp_ninth_pow_unit e
  · intro d1 d2 d3
    have hD1L : (mhcpMatDiag d1)ᴴ * mhcpMatDiag d1 = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_diag_unitary_left d1
    have hD2L : (mhcpMatDiag d2)ᴴ * mhcpMatDiag d2 = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_diag_unitary_left d2
    have hD3L : (mhcpMatDiag d3)ᴴ * mhcpMatDiag d3 = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_diag_unitary_left d3
    have hC01L : mhcpMatCsum01ᴴ * mhcpMatCsum01 = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_csum01_unitary_left
    have hC10L : mhcpMatCsum10ᴴ * mhcpMatCsum10 = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_csum10_unitary_left
    have hD1R : mhcpMatDiag d1 * (mhcpMatDiag d1)ᴴ = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_diag_unitary_right d1
    have hD2R : mhcpMatDiag d2 * (mhcpMatDiag d2)ᴴ = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_diag_unitary_right d2
    have hD3R : mhcpMatDiag d3 * (mhcpMatDiag d3)ᴴ = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_diag_unitary_right d3
    have hC01R : mhcpMatCsum01 * mhcpMatCsum01ᴴ = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_csum01_unitary_right
    have hC10R : mhcpMatCsum10 * mhcpMatCsum10ᴴ = (1 : Vibe.Ninth) • 1 := by
      simpa using mhcp_mat_csum10_unitary_right
    have h81 : ((1 : Vibe.Ninth) * 9 * 1 * 1 * 9 * 1 * 1) = (81 : Vibe.Ninth) := by decide
    constructor
    · unfold mhcpMint
      have h1 := mhcp_scaled_unitary_comp_left hD3L mhcp_mat_f3x3_unitary_left
      have h2 := mhcp_scaled_unitary_comp_left h1 hD2L
      have h3 := mhcp_scaled_unitary_comp_left h2 hC10L
      have h4 := mhcp_scaled_unitary_comp_left h3 mhcp_mat_f3x3_unitary_left
      have h5 := mhcp_scaled_unitary_comp_left h4 hD1L
      have h6 := mhcp_scaled_unitary_comp_left h5 hC01L
      rwa [h81] at h6
    · unfold mhcpMint
      have h1 := mhcp_scaled_unitary_comp_right hD3R mhcp_mat_f3x3_unitary_right
      have h2 := mhcp_scaled_unitary_comp_right h1 hD2R
      have h3 := mhcp_scaled_unitary_comp_right h2 hC10R
      have h4 := mhcp_scaled_unitary_comp_right h3 mhcp_mat_f3x3_unitary_right
      have h5 := mhcp_scaled_unitary_comp_right h4 hD1R
      have h6 := mhcp_scaled_unitary_comp_right h5 hC01R
      rwa [h81] at h6

/-! ## Section 4: Unconditional `{3,4,3,4}` Hyperbolic Sink Growth (`Vibe.CuspGrowth`) & Unitary Page Turnover -/

/-- Exact unitary Page upper-envelope entropy `S_env(N, d, t) = min(t, N - t) * ln d`. -/
noncomputable def mhcpPageEnvelope (N d t : ℕ) : ℝ :=
  ((Nat.min t (N - t) : ℕ) : ℝ) * Real.log (d : ℝ)

/-- Non-turning thermal Hawking entropy `S_Hawk(d, t) = t * ln d`. -/
noncomputable def mhcpHawkingCurve (d t : ℕ) : ℝ :=
  (t : ℝ) * Real.log (d : ℝ)

/-- Diagonal von Neumann entropy `S(p) = -∑_i p_i ln p_i` (with Mathlib's `0 * log 0 = 0`). -/
noncomputable def mhcpVnEntropy {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  -∑ i : Fin n, p i * Real.log (p i)

/-- Pure computational-basis spectrum `p_0 = 1, p_{i > 0} = 0` on `Fin (n + 1)`. -/
def mhcpPureBasisSpec (n : ℕ) : Fin (n + 1) → ℝ :=
  fun i => if i.val = 0 then 1 else 0

/-- Zero-padded Schmidt spectrum embedding a smaller subsystem's `m` eigenvalues into a larger
    bipartite complement of dimension `n ≥ m`. -/
def mhcpPadSpec {m n : ℕ} (p : Fin m → ℝ) : Fin n → ℝ :=
  fun i => if h : i.val < m then p ⟨i.val, h⟩ else 0

private theorem mhcp_ballShell_step_ge_18 (r : ℕ) (hr : 1 ≤ r) :
    18 * Vibe.ballShell r ≤ Vibe.ballShell (r + 1) := by
  have hRate := (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 r hr).1
  omega

private theorem mhcp_ballShell_ge_24_pow (D : ℕ) (hD : 1 ≤ D) :
    24 * 18 ^ (D - 1) ≤ Vibe.ballShell D := by
  induction D with
  | zero => omega
  | succ k ih =>
    cases k with
    | zero =>
      have h1 : Vibe.ballShell 1 = 24 := Vibe.thm_foata_exact_initial_values.1.2.1
      simp [h1]
    | succ m =>
      have hk : 1 ≤ m + 1 := by omega
      have hPrev : 24 * 18 ^ m ≤ Vibe.ballShell (m + 1) := by simpa using ih hk
      have hNext : 18 * Vibe.ballShell (m + 1) ≤ Vibe.ballShell (m + 2) :=
        mhcp_ballShell_step_ge_18 (m + 1) hk
      have hMul : 18 * (24 * 18 ^ m) ≤ 18 * Vibe.ballShell (m + 1) := Nat.mul_le_mul_left 18 hPrev
      have hPow : 24 * 18 ^ (m + 1) = 18 * (24 * 18 ^ m) := by ring
      have hSub : m + 1 + 1 - 1 = m + 1 := by omega
      rw [hSub, hPow]
      exact le_trans hMul hNext

private theorem mhcp_vnEntropy_pad_eq {m n : ℕ} (hmn : m ≤ n) (p : Fin m → ℝ) :
    mhcpVnEntropy (mhcpPadSpec (n := n) p) = mhcpVnEntropy p := by
  unfold mhcpVnEntropy mhcpPadSpec
  congr 1
  have hSplit :
      (∑ i : Fin n,
        (if h : i.val < m then p ⟨i.val, h⟩ else 0) *
          Real.log (if h : i.val < m then p ⟨i.val, h⟩ else 0)) =
      ∑ i ∈ Finset.univ.filter (fun i : Fin n => i.val < m),
        (if h : i.val < m then p ⟨i.val, h⟩ else 0) *
          Real.log (if h : i.val < m then p ⟨i.val, h⟩ else 0) := by
    symm
    refine Finset.sum_subset (Finset.filter_subset _ _) ?_
    intro i _ hi
    have hNot : ¬(i.val < m) := by simpa using hi
    simp [hNot]
  rw [hSplit]
  refine Finset.sum_bij
    (fun (i : Fin n) hi => (⟨i.val, (Finset.mem_filter.mp hi).2⟩ : Fin m))
    (fun _ _ => Finset.mem_univ _) ?_ ?_ ?_
  · intro i1 hi1 i2 hi2 hEq
    exact Fin.ext (by simpa using congrArg Fin.val hEq)
  · intro j _
    refine ⟨⟨j.val, lt_of_lt_of_le j.isLt hmn⟩, ?_, ?_⟩
    · exact Finset.mem_filter.mpr ⟨Finset.mem_univ _, j.isLt⟩
    · exact Fin.ext rfl
  · intro i hi
    have hLt : i.val < m := (Finset.mem_filter.mp hi).2
    simp [hLt]

/-- Headline Theorem 4: Unconditional `{3,4,3,4}` exponential hyperbolic bath shell bounds proved
    directly for the Coxeter shell counts `Vibe.cuspShell` and `Vibe.ballShell` from
    `Vibe.CuspGrowth` (zero free sequence hypotheses: `cuspShell D ≥ 18^D`,
    `ballShell D ≥ 24 · 18^{D-1} ≥ 18^D`, and `1 / shell D ≤ 18^{-D}`), paired with the exact
    unitary `N`-qudit Page-curve envelope turnover theorem, exact zero von Neumann entropy for pure
    basis states, and exact Schmidt-rank zero-padding invariance `S(pad p) = S(p)` across any
    asymmetric bipartite cut `m ≤ n`. -/
theorem thm_mhcp_hyperbolic_sink_growth_and_unitary_page_turnover :
    (∀ D : ℕ,
      18 ^ D ≤ Vibe.cuspShell D ∧
      (1 : ℝ) / (Vibe.cuspShell D : ℝ) ≤ (1 : ℝ) / ((18 : ℝ) ^ D) ∧
      (1 ≤ D → 24 * 18 ^ (D - 1) ≤ Vibe.ballShell D) ∧
      18 ^ D ≤ Vibe.ballShell D ∧
      (1 : ℝ) / (Vibe.ballShell D : ℝ) ≤ (1 : ℝ) / ((18 : ℝ) ^ D)) ∧
    (∀ (N d : ℕ), 2 ≤ N → 2 ≤ d →
      mhcpPageEnvelope N d 0 = 0 ∧
      mhcpPageEnvelope N d N = 0 ∧
      (∀ t : ℕ, t ≤ N → mhcpPageEnvelope N d (N - t) = mhcpPageEnvelope N d t) ∧
      (∀ t : ℕ, t ≤ N → mhcpPageEnvelope N d t ≤ mhcpPageEnvelope N d (N / 2)) ∧
      (0 < mhcpPageEnvelope N d (N / 2)) ∧
      (mhcpHawkingCurve d N - mhcpPageEnvelope N d N = (N : ℝ) * Real.log (d : ℝ)) ∧
      (0 < mhcpHawkingCurve d N - mhcpPageEnvelope N d N)) ∧
    ((∀ n : ℕ, mhcpVnEntropy (mhcpPureBasisSpec n) = 0) ∧
     (∀ {m n : ℕ}, m ≤ n → ∀ p : Fin m → ℝ,
       mhcpVnEntropy (mhcpPadSpec (n := n) p) = mhcpVnEntropy p)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro D
    have hCusp : 18 ^ D ≤ Vibe.cuspShell D := Vibe.thm_unconditional_cusp_shell_exp D
    have h18Pos : (0 : ℝ) < (18 : ℝ) ^ D := by positivity
    have hCuspR : (18 : ℝ) ^ D ≤ (Vibe.cuspShell D : ℝ) := by
      have hCast : ((18 ^ D : ℕ) : ℝ) ≤ (Vibe.cuspShell D : ℝ) := by exact_mod_cast hCusp
      simpa using hCast
    have hCuspDiv : (1 : ℝ) / (Vibe.cuspShell D : ℝ) ≤ (1 : ℝ) / ((18 : ℝ) ^ D) :=
      one_div_le_one_div_of_le h18Pos hCuspR
    have hBall18 : 18 ^ D ≤ Vibe.ballShell D := by
      cases D with
      | zero =>
        have h0 : Vibe.ballShell 0 = 1 := Vibe.thm_foata_exact_initial_values.1.1
        rw [h0]; norm_num
      | succ k =>
        have h24 := mhcp_ballShell_ge_24_pow (k + 1) (by omega)
        have hPowEq : 18 ^ (k + 1) = 18 * 18 ^ ((k + 1) - 1) := by simp [pow_succ, mul_comm]
        rw [hPowEq]
        exact le_trans (Nat.mul_le_mul_right _ (by decide : 18 ≤ 24)) h24
    have hBallR : (18 : ℝ) ^ D ≤ (Vibe.ballShell D : ℝ) := by
      have hCast : ((18 ^ D : ℕ) : ℝ) ≤ (Vibe.ballShell D : ℝ) := by exact_mod_cast hBall18
      simpa using hCast
    have hBallDiv : (1 : ℝ) / (Vibe.ballShell D : ℝ) ≤ (1 : ℝ) / ((18 : ℝ) ^ D) :=
      one_div_le_one_div_of_le h18Pos hBallR
    exact ⟨hCusp, hCuspDiv, mhcp_ballShell_ge_24_pow D, hBall18, hBallDiv⟩
  · intro N d hN hd
    have hdGt1 : (1 : ℝ) < (d : ℝ) := by exact_mod_cast (by omega : 1 < d)
    have hLogPos : 0 < Real.log (d : ℝ) := Real.log_pos hdGt1
    have hZero : mhcpPageEnvelope N d 0 = 0 := by unfold mhcpPageEnvelope; simp
    have hEnd : mhcpPageEnvelope N d N = 0 := by unfold mhcpPageEnvelope; simp
    have hSym : ∀ t : ℕ, t ≤ N → mhcpPageEnvelope N d (N - t) = mhcpPageEnvelope N d t := by
      intro t ht
      unfold mhcpPageEnvelope
      have hMin : Nat.min (N - t) (N - (N - t)) = Nat.min t (N - t) := by
        simp only [Nat.min_def]
        split <;> split <;> omega
      rw [hMin]
    have hPeak : ∀ t : ℕ, t ≤ N → mhcpPageEnvelope N d t ≤ mhcpPageEnvelope N d (N / 2) := by
      intro t ht
      unfold mhcpPageEnvelope
      have hMinLe : Nat.min t (N - t) ≤ Nat.min (N / 2) (N - N / 2) := by
        simp only [Nat.min_def]
        split <;> split <;> omega
      have hMinR : ((Nat.min t (N - t) : ℕ) : ℝ) ≤ ((Nat.min (N / 2) (N - N / 2) : ℕ) : ℝ) := by
        exact_mod_cast hMinLe
      exact mul_le_mul_of_nonneg_right hMinR (le_of_lt hLogPos)
    have hPeakPos : 0 < mhcpPageEnvelope N d (N / 2) := by
      unfold mhcpPageEnvelope
      have hMinPos : 0 < Nat.min (N / 2) (N - N / 2) := by
        simp only [Nat.min_def]
        split <;> omega
      have hMinPosR : (0 : ℝ) < ((Nat.min (N / 2) (N - N / 2) : ℕ) : ℝ) := by
        exact_mod_cast hMinPos
      exact mul_pos hMinPosR hLogPos
    have hGap : mhcpHawkingCurve d N - mhcpPageEnvelope N d N = (N : ℝ) * Real.log (d : ℝ) := by
      unfold mhcpHawkingCurve
      rw [hEnd, sub_zero]
    have hGapPos : 0 < mhcpHawkingCurve d N - mhcpPageEnvelope N d N := by
      rw [hGap]
      have hNPos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast (by omega : 0 < N)
      exact mul_pos hNPos hLogPos
    exact ⟨hZero, hEnd, hSym, hPeak, hPeakPos, hGap, hGapPos⟩
  · intro n
    unfold mhcpVnEntropy mhcpPureBasisSpec
    have hSum : (∑ i : Fin (n + 1),
        (if i.val = 0 then (1 : ℝ) else 0) * Real.log (if i.val = 0 then (1 : ℝ) else 0)) = 0 := by
      refine Finset.sum_eq_zero fun i _ => ?_
      by_cases hi : i.val = 0
      · simp [hi, Real.log_one]
      · simp [hi]
    rw [hSum, neg_zero]
  · intro m n hmn p
    exact mhcp_vnEntropy_pad_eq hmn p

/-! ## Section 5: Matrix-Level Rotated Petz CPTP Channel, Entanglement Fidelity & JRSW Kernel Calculus -/

/-- Universal Junge-Renner-Sutter-Wilde-Winter (2018) twirling probability density
    `β₀(t) = (π / 2) / (cosh(π t) + 1)`. -/
noncomputable def mhcpJrswBeta0 (t : ℝ) : ℝ :=
  (Real.pi / 2) / (Real.cosh (Real.pi * t) + 1)

/-- Exact JRSW cumulative antiderivative `F_β(t) = (1 / 2) tanh(π t / 2)` satisfying
    `F_β'(t) = β₀(t)` everywhere on `ℝ` and `F_β(T) - F_β(-T) = tanh(π T / 2) → 1`. -/
noncomputable def mhcpJrswAntideriv (t : ℝ) : ℝ :=
  (1 / 2) * Real.tanh (Real.pi * t / 2)

/-- Exponential decoupling recovery lower bound `F_lb(I) = exp(-I)`. -/
noncomputable def mhcpExpRecoveryBound (I : ℝ) : ℝ :=
  Real.exp (-I)

/-- Rotated Petz modular weight `λ^{-(1 - i t) / 2} = λ^{-1/2} · (cos((t/2) ln λ) + i sin((t/2) ln λ))`. -/
noncomputable def mhcpRotPetzWeight (lam t : ℝ) : ℂ :=
  ⟨lam.sqrt⁻¹ * Real.cos ((t / 2) * Real.log lam),
   lam.sqrt⁻¹ * Real.sin ((t / 2) * Real.log lam)⟩

/-- Matrix-level rotated Petz recovery Kraus operator `L_b^{(t)} = (1 / √dM) K_bᴴ σ_R^{-(1 - i t)/2}`
    for a channel `N(X) = ∑_b K_b X K_bᴴ` with diagonal positive reference output
    `σ_R = N(I_M / dM) = diag(lam)`. -/
noncomputable def mhcpRotPetzKraus {dM dR : ℕ}
    (lam : Fin dR → ℝ) (t : ℝ) (K : Matrix (Fin dR) (Fin dM) ℂ) :
    Matrix (Fin dM) (Fin dR) ℂ :=
  (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ) • (Kᴴ * Matrix.diagonal fun i => mhcpRotPetzWeight (lam i) t)

/-- Exact channel entanglement fidelity `F_e(N) = (1 / dM²) ∑_b |Tr(K_b)|²` for a Kraus family
    `K : α → Matrix (Fin dM) (Fin dM) ℂ` on a `dM`-dimensional diary Hilbert space. -/
noncomputable def mhcpEntanglementFidelity {dM : ℕ} {α : Type} [Fintype α]
    (K : α → Matrix (Fin dM) (Fin dM) ℂ) : ℝ :=
  (∑ b : α, Complex.normSq (Matrix.trace (K b))) / ((dM : ℝ) ^ 2)

/-- Completely depolarizing Kraus operator `(1 / √dM) |a⟩⟨b|` indexed by `(a, b) : Fin dM × Fin dM`. -/
noncomputable def mhcpDepolKraus (dM : ℕ) (ab : Fin dM × Fin dM) : Matrix (Fin dM) (Fin dM) ℂ :=
  Matrix.of fun r c =>
    if r = ab.1 ∧ c = ab.2 then (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ) else 0

private theorem mhcp_rotPetzWeight_norm_mul (lam t : ℝ) (hLam : 0 < lam) :
    Complex.normSq (mhcpRotPetzWeight lam t) * lam = 1 := by
  unfold mhcpRotPetzWeight
  rw [Complex.normSq_apply]
  have hTrig :
      Real.cos ((t / 2) * Real.log lam) * Real.cos ((t / 2) * Real.log lam) +
        Real.sin ((t / 2) * Real.log lam) * Real.sin ((t / 2) * Real.log lam) = 1 := by
    have h := Real.cos_sq_add_sin_sq ((t / 2) * Real.log lam)
    simpa [sq] using h
  have hFactor :
      (lam.sqrt⁻¹ * Real.cos ((t / 2) * Real.log lam) *
          (lam.sqrt⁻¹ * Real.cos ((t / 2) * Real.log lam)) +
        lam.sqrt⁻¹ * Real.sin ((t / 2) * Real.log lam) *
          (lam.sqrt⁻¹ * Real.sin ((t / 2) * Real.log lam))) * lam =
      (lam.sqrt⁻¹ * lam.sqrt⁻¹ * lam) *
        (Real.cos ((t / 2) * Real.log lam) * Real.cos ((t / 2) * Real.log lam) +
          Real.sin ((t / 2) * Real.log lam) * Real.sin ((t / 2) * Real.log lam)) := by
    ring
  rw [hFactor, hTrig, mul_one]
  have hSqrtPos : 0 < Real.sqrt lam := Real.sqrt_pos.mpr hLam
  have hSqrtNe : Real.sqrt lam ≠ 0 := ne_of_gt hSqrtPos
  have hSq : Real.sqrt lam * Real.sqrt lam = lam := Real.mul_self_sqrt (le_of_lt hLam)
  calc
    (Real.sqrt lam)⁻¹ * (Real.sqrt lam)⁻¹ * lam
        = (Real.sqrt lam)⁻¹ * (Real.sqrt lam)⁻¹ * (Real.sqrt lam * Real.sqrt lam) := by rw [hSq]
    _ = ((Real.sqrt lam)⁻¹ * Real.sqrt lam) * ((Real.sqrt lam)⁻¹ * Real.sqrt lam) := by ring
    _ = 1 * 1 := by rw [inv_mul_cancel₀ hSqrtNe]
    _ = 1 := by ring

private theorem mhcp_rotPetz_cptp {dM dR r : ℕ} (hdM : 1 ≤ dM)
    (lam : Fin dR → ℝ) (hLam : ∀ i, 0 < lam i) (t : ℝ)
    (K : Fin r → Matrix (Fin dR) (Fin dM) ℂ)
    (hRef : (∑ b : Fin r, K b * (K b)ᴴ) =
      ((dM : ℝ) : ℂ) • Matrix.diagonal (fun i => ((lam i : ℝ) : ℂ))) :
    (∑ b : Fin r, (mhcpRotPetzKraus lam t (K b))ᴴ * mhcpRotPetzKraus lam t (K b)) = 1 := by
  let D : Matrix (Fin dR) (Fin dR) ℂ := Matrix.diagonal fun i => mhcpRotPetzWeight (lam i) t
  let s : ℂ := (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ)
  have hEach : ∀ b : Fin r,
      (mhcpRotPetzKraus lam t (K b))ᴴ * mhcpRotPetzKraus lam t (K b) =
        (starRingEnd ℂ s * s) • (Dᴴ * ((K b * (K b)ᴴ) * D)) := by
    intro b
    unfold mhcpRotPetzKraus
    change (s • ((K b)ᴴ * D))ᴴ * (s • ((K b)ᴴ * D)) = _
    rw [Matrix.conjTranspose_smul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
    simp only [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.mul_assoc]
    congr 1
    change s * starRingEnd ℂ s = starRingEnd ℂ s * s
    ring
  simp only [hEach, ← Finset.smul_sum, ← Matrix.mul_sum, ← Matrix.sum_mul, hRef]
  have hdMPos : (0 : ℝ) < (dM : ℝ) := by exact_mod_cast (by omega : 0 < dM)
  have hScalar : starRingEnd ℂ s * s * ((dM : ℝ) : ℂ) = 1 := by
    have hReal : starRingEnd ℂ s = s := Complex.conj_ofReal _
    rw [hReal]
    have hSqrtNe : Real.sqrt (dM : ℝ) ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr hdMPos)
    have hSq : Real.sqrt (dM : ℝ) * Real.sqrt (dM : ℝ) = (dM : ℝ) :=
      Real.mul_self_sqrt (le_of_lt hdMPos)
    change (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ) * (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ) *
      ((dM : ℝ) : ℂ) = 1
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul]
    have hR : (Real.sqrt (dM : ℝ))⁻¹ * (Real.sqrt (dM : ℝ))⁻¹ * (dM : ℝ) = 1 := by
      calc
        (Real.sqrt (dM : ℝ))⁻¹ * (Real.sqrt (dM : ℝ))⁻¹ * (dM : ℝ)
            = (Real.sqrt (dM : ℝ))⁻¹ * (Real.sqrt (dM : ℝ))⁻¹ *
                (Real.sqrt (dM : ℝ) * Real.sqrt (dM : ℝ)) := by rw [hSq]
        _ = ((Real.sqrt (dM : ℝ))⁻¹ * Real.sqrt (dM : ℝ)) *
              ((Real.sqrt (dM : ℝ))⁻¹ * Real.sqrt (dM : ℝ)) := by ring
        _ = 1 * 1 := by rw [inv_mul_cancel₀ hSqrtNe]
        _ = 1 := by ring
    rw [hR, Complex.ofReal_one]
  simp only [Matrix.smul_mul, Matrix.mul_smul, smul_smul, hScalar, one_smul]
  change Dᴴ * (Matrix.diagonal (fun i => ((lam i : ℝ) : ℂ)) * D) = 1
  rw [Matrix.diagonal_conjTranspose, Matrix.diagonal_mul_diagonal, Matrix.diagonal_mul_diagonal]
  apply Matrix.ext
  intro i j
  by_cases hij : i = j
  · subst hij
    simp only [Matrix.diagonal_apply_eq, Matrix.one_apply_eq, Pi.star_apply]
    have hConj :
        star (mhcpRotPetzWeight (lam i) t) * (((lam i : ℝ) : ℂ) * mhcpRotPetzWeight (lam i) t) =
          (((Complex.normSq (mhcpRotPetzWeight (lam i) t) * lam i) : ℝ) : ℂ) := by
      have hMul := Complex.mul_conj (mhcpRotPetzWeight (lam i) t)
      change starRingEnd ℂ (mhcpRotPetzWeight (lam i) t) * (((lam i : ℝ) : ℂ) * mhcpRotPetzWeight (lam i) t) = _
      calc
        starRingEnd ℂ (mhcpRotPetzWeight (lam i) t) * (((lam i : ℝ) : ℂ) * mhcpRotPetzWeight (lam i) t)
            = (mhcpRotPetzWeight (lam i) t * starRingEnd ℂ (mhcpRotPetzWeight (lam i) t)) *
                ((lam i : ℝ) : ℂ) := by ring
        _ = ((Complex.normSq (mhcpRotPetzWeight (lam i) t) : ℝ) : ℂ) * ((lam i : ℝ) : ℂ) := by
              rw [hMul]
        _ = (((Complex.normSq (mhcpRotPetzWeight (lam i) t) * lam i) : ℝ) : ℂ) := by
              rw [Complex.ofReal_mul]
    rw [hConj, mhcp_rotPetzWeight_norm_mul (lam i) t (hLam i), Complex.ofReal_one]
  · simp [hij]

private theorem mhcp_entanglement_fidelity_id {dM : ℕ} (hdM : 1 ≤ dM) :
    mhcpEntanglementFidelity (fun _ : Fin 1 => (1 : Matrix (Fin dM) (Fin dM) ℂ)) = 1 := by
  unfold mhcpEntanglementFidelity
  have hTr : Matrix.trace (1 : Matrix (Fin dM) (Fin dM) ℂ) = ((dM : ℝ) : ℂ) := by
    simp [Matrix.trace]
  rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, one_smul, hTr, Complex.normSq_ofReal]
  have hdMNe : (dM : ℝ) ≠ 0 := by exact_mod_cast (by omega : dM ≠ 0)
  field_simp [hdMNe]

private theorem mhcp_entanglement_fidelity_depol {dM : ℕ} (hdM : 1 ≤ dM) :
    mhcpEntanglementFidelity (mhcpDepolKraus dM) = 1 / ((dM : ℝ) ^ 2) := by
  unfold mhcpEntanglementFidelity
  have hdMPos : (0 : ℝ) < (dM : ℝ) := by exact_mod_cast (by omega : 0 < dM)
  have hdMNe : (dM : ℝ) ≠ 0 := ne_of_gt hdMPos
  have hTr : ∀ ab : Fin dM × Fin dM,
      Matrix.trace (mhcpDepolKraus dM ab) =
        if ab.1 = ab.2 then (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ) else 0 := by
    intro ⟨a, b⟩
    unfold mhcpDepolKraus Matrix.trace Matrix.diag
    by_cases hab : a = b
    · subst hab
      simp [Finset.sum_ite_eq']
    · have hZero :
          (∑ i : Fin dM,
            if i = a ∧ i = b then (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ) else 0) = 0 := by
        refine Finset.sum_eq_zero fun i _ => ?_
        have hNot : ¬(i = a ∧ i = b) := fun ⟨h1, h2⟩ => hab (h1.symm.trans h2)
        simp [hNot]
      simpa [hab] using hZero
  have hSum :
      (∑ ab : Fin dM × Fin dM, Complex.normSq (Matrix.trace (mhcpDepolKraus dM ab))) = 1 := by
    simp only [hTr]
    rw [Fintype.sum_prod_type]
    have hInner : ∀ a : Fin dM,
        (∑ b : Fin dM, Complex.normSq (if a = b then (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ) else 0)) =
          (dM : ℝ)⁻¹ := by
      intro a
      have hSq : Complex.normSq (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ) = (dM : ℝ)⁻¹ := by
        rw [Complex.normSq_ofReal, ← mul_inv, Real.mul_self_sqrt (le_of_lt hdMPos)]
      have hSimp :
          (∑ b : Fin dM, Complex.normSq (if a = b then (((Real.sqrt (dM : ℝ))⁻¹ : ℝ) : ℂ) else 0)) =
          ∑ b : Fin dM, if a = b then (dM : ℝ)⁻¹ else 0 := by
        refine Finset.sum_congr rfl fun b _ => ?_
        by_cases hab : a = b
        · simp [hab]
        · simp [hab]
      rw [hSimp, Finset.sum_ite_eq]
      simp
    simp only [hInner, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    exact mul_inv_cancel₀ hdMNe
  rw [hSum]

private theorem mhcp_hasDerivAt_sinh (u : ℝ) :
    HasDerivAt Real.sinh (Real.cosh u) u := by
  have h1 : HasDerivAt Real.exp (Real.exp u) u := Real.hasDerivAt_exp u
  have h2 : HasDerivAt (fun x : ℝ => Real.exp (-x)) (Real.exp (-u) * (-1)) u :=
    (Real.hasDerivAt_exp (-u)).comp u (hasDerivAt_neg u)
  have hSub : HasDerivAt (fun x : ℝ => (Real.exp x - Real.exp (-x)) / 2)
      ((Real.exp u - Real.exp (-u) * (-1)) / 2) u := (h1.sub h2).div_const 2
  have hFn : (fun x : ℝ => (Real.exp x - Real.exp (-x)) / 2) = Real.sinh := by
    funext x; exact (Real.sinh_eq x).symm
  have hDer : (Real.exp u - Real.exp (-u) * (-1)) / 2 = Real.cosh u := by
    rw [Real.cosh_eq]; ring
  rwa [hFn, hDer] at hSub

private theorem mhcp_hasDerivAt_cosh (u : ℝ) :
    HasDerivAt Real.cosh (Real.sinh u) u := by
  have h1 : HasDerivAt Real.exp (Real.exp u) u := Real.hasDerivAt_exp u
  have h2 : HasDerivAt (fun x : ℝ => Real.exp (-x)) (Real.exp (-u) * (-1)) u :=
    (Real.hasDerivAt_exp (-u)).comp u (hasDerivAt_neg u)
  have hAdd : HasDerivAt (fun x : ℝ => (Real.exp x + Real.exp (-x)) / 2)
      ((Real.exp u + Real.exp (-u) * (-1)) / 2) u := (h1.add h2).div_const 2
  have hFn : (fun x : ℝ => (Real.exp x + Real.exp (-x)) / 2) = Real.cosh := by
    funext x; exact (Real.cosh_eq x).symm
  have hDer : (Real.exp u + Real.exp (-u) * (-1)) / 2 = Real.sinh u := by
    rw [Real.sinh_eq]; ring
  rwa [hFn, hDer] at hAdd

private theorem mhcp_jrsw_hasDerivAt (t : ℝ) :
    HasDerivAt mhcpJrswAntideriv (mhcpJrswBeta0 t) t := by
  unfold mhcpJrswAntideriv mhcpJrswBeta0
  have hLin : HasDerivAt (fun x : ℝ => Real.pi * x / 2) (Real.pi / 2) t := by
    have h1 : HasDerivAt (fun x : ℝ => x) 1 t := hasDerivAt_id t
    have h2 : HasDerivAt (fun x : ℝ => Real.pi * x) (Real.pi * 1) t := h1.const_mul Real.pi
    have h3 : HasDerivAt (fun x : ℝ => Real.pi * x / 2) ((Real.pi * 1) / 2) t := h2.div_const 2
    simpa [mul_one] using h3
  have hCoshPos : 0 < Real.cosh (Real.pi * t / 2) := Real.cosh_pos _
  have hCoshNe : Real.cosh (Real.pi * t / 2) ≠ 0 := ne_of_gt hCoshPos
  have hTanhDeriv :
      HasDerivAt (fun u : ℝ => Real.sinh u / Real.cosh u)
        (1 / (Real.cosh (Real.pi * t / 2) ^ 2)) (Real.pi * t / 2) := by
    have hDiv : HasDerivAt (fun u : ℝ => Real.sinh u / Real.cosh u)
        ((Real.cosh (Real.pi * t / 2) * Real.cosh (Real.pi * t / 2) -
          Real.sinh (Real.pi * t / 2) * Real.sinh (Real.pi * t / 2)) /
          (Real.cosh (Real.pi * t / 2) ^ 2)) (Real.pi * t / 2) :=
      (mhcp_hasDerivAt_sinh (Real.pi * t / 2)).div
        (mhcp_hasDerivAt_cosh (Real.pi * t / 2)) hCoshNe
    have hId :
        Real.cosh (Real.pi * t / 2) * Real.cosh (Real.pi * t / 2) -
          Real.sinh (Real.pi * t / 2) * Real.sinh (Real.pi * t / 2) = 1 := by
      have h := Real.cosh_sq_sub_sinh_sq (Real.pi * t / 2)
      simpa [sq] using h
    rwa [hId] at hDiv
  have hComp :
      HasDerivAt (fun x : ℝ => Real.tanh (Real.pi * x / 2))
        ((1 / (Real.cosh (Real.pi * t / 2) ^ 2)) * (Real.pi / 2)) t := by
    have hEq : (fun x : ℝ => Real.tanh (Real.pi * x / 2)) =
        (fun u : ℝ => Real.sinh u / Real.cosh u) ∘ (fun x : ℝ => Real.pi * x / 2) := by
      funext x; exact Real.tanh_eq_sinh_div_cosh _
    rw [hEq]
    exact hTanhDeriv.comp t hLin
  have hScaled := hComp.const_mul (1 / 2 : ℝ)
  have hDouble : Real.cosh (Real.pi * t) + 1 = 2 * Real.cosh (Real.pi * t / 2) ^ 2 := by
    have hArg : Real.pi * t = 2 * (Real.pi * t / 2) := by ring
    have hSqId := Real.cosh_sq_sub_sinh_sq (Real.pi * t / 2)
    conv_lhs => rw [hArg, Real.cosh_two_mul]
    linarith
  have hVal :
      (1 / 2 : ℝ) * ((1 / (Real.cosh (Real.pi * t / 2) ^ 2)) * (Real.pi / 2)) =
        (Real.pi / 2) / (Real.cosh (Real.pi * t) + 1) := by
    rw [hDouble]
    field_simp [hCoshNe]
  rwa [hVal] at hScaled

/-- Headline Theorem 5: Proves the matrix-level quantum recovery algebra and JRSW twirling calculus
    underpinning Hayden-Preskill rotated Petz decoding:
    (1) Matrix-level CPTP trace preservation `∑_b (L_b^{(t)})ᴴ L_b^{(t)} = I_{dR}` of the rotated
    Petz Kraus family `L_b^{(t)} = (1 / √dM) K_bᴴ σ_R^{-(1 - i t)/2}` for arbitrary Kraus rank `r`,
    arbitrary dimensions `dM ≥ 1, dR`, positive diagonal reference state `σ_R`, and all `t : ℝ`;
    (2) Exact Kraus entanglement fidelity `F_e = (1 / dM²) ∑_b |Tr(K_b)|²`, achieving `1` on the
    identity channel and exact random-guess floor `1 / dM²` on the full `dM²` depolarizing channel
    for all `dM ≥ 1`;
    (3) Exact JRSW twirling density calculus: `HasDerivAt mhcpJrswAntideriv (mhcpJrswBeta0 t) t`
    everywhere on `ℝ`, exact symmetric integral `F_β(T) - F_β(-T) = tanh(π T / 2) ∈ (0, 1)` for
    all `T > 0`, strict positivity, parity symmetry, and global maximum `π / 4` at `t = 0`;
    (4) Strict monotonicity and unit-decoupling saturation of the exponential recovery lower bound
    `F_lb(I) = exp(-I)`. -/
theorem thm_mhcp_hayden_preskill_petz_fidelity_and_decoupling_bound :
    (∀ {dM dR r : ℕ}, 1 ≤ dM →
      ∀ (lam : Fin dR → ℝ), (∀ i, 0 < lam i) → ∀ t : ℝ,
      ∀ (K : Fin r → Matrix (Fin dR) (Fin dM) ℂ),
      (∑ b : Fin r, K b * (K b)ᴴ) =
        ((dM : ℝ) : ℂ) • Matrix.diagonal (fun i => ((lam i : ℝ) : ℂ)) →
      (∑ b : Fin r, (mhcpRotPetzKraus lam t (K b))ᴴ * mhcpRotPetzKraus lam t (K b)) = 1) ∧
    (∀ dM : ℕ, 1 ≤ dM →
      mhcpEntanglementFidelity (fun _ : Fin 1 => (1 : Matrix (Fin dM) (Fin dM) ℂ)) = 1 ∧
      mhcpEntanglementFidelity (mhcpDepolKraus dM) = 1 / ((dM : ℝ) ^ 2)) ∧
    (∀ t : ℝ,
      HasDerivAt mhcpJrswAntideriv (mhcpJrswBeta0 t) t ∧
      0 < mhcpJrswBeta0 t ∧
      mhcpJrswBeta0 (-t) = mhcpJrswBeta0 t ∧
      mhcpJrswBeta0 0 = Real.pi / 4 ∧
      mhcpJrswBeta0 t ≤ Real.pi / 4) ∧
    (∀ T : ℝ, 0 < T →
      mhcpJrswAntideriv T - mhcpJrswAntideriv (-T) = Real.tanh (Real.pi * T / 2) ∧
      0 < mhcpJrswAntideriv T - mhcpJrswAntideriv (-T) ∧
      mhcpJrswAntideriv T - mhcpJrswAntideriv (-T) < 1) ∧
    ((∀ I : ℝ, 0 ≤ I →
      0 < mhcpExpRecoveryBound I ∧
      mhcpExpRecoveryBound I ≤ 1 ∧
      mhcpExpRecoveryBound 0 = 1) ∧
     (∀ Ipost Ipre : ℝ, Ipost < Ipre →
      mhcpExpRecoveryBound Ipre < mhcpExpRecoveryBound Ipost)) := by
  refine ⟨fun hdM lam hLam t K hRef => mhcp_rotPetz_cptp hdM lam hLam t K hRef, ?_, ?_, ?_, ?_, ?_⟩
  · intro dM hdM
    exact ⟨mhcp_entanglement_fidelity_id hdM, mhcp_entanglement_fidelity_depol hdM⟩
  · intro t
    have hpi : 0 < Real.pi := Real.pi_pos
    have hCoshGe1 : 1 ≤ Real.cosh (Real.pi * t) := by
      rw [Real.cosh_eq, Real.exp_neg]
      have hPos : 0 < Real.exp (Real.pi * t) := Real.exp_pos (Real.pi * t)
      have hSq : 0 ≤ (Real.exp (Real.pi * t) - 1) ^ 2 := sq_nonneg _
      have hMul : 2 * Real.exp (Real.pi * t) ≤ Real.exp (Real.pi * t) * Real.exp (Real.pi * t) + 1 := by
        nlinarith
      have hDiv : (2 * Real.exp (Real.pi * t)) / Real.exp (Real.pi * t) ≤
          (Real.exp (Real.pi * t) * Real.exp (Real.pi * t) + 1) / Real.exp (Real.pi * t) :=
        div_le_div_of_nonneg_right hMul (le_of_lt hPos)
      have hL : (2 * Real.exp (Real.pi * t)) / Real.exp (Real.pi * t) = 2 := by field_simp
      have hR : (Real.exp (Real.pi * t) * Real.exp (Real.pi * t) + 1) / Real.exp (Real.pi * t) =
          Real.exp (Real.pi * t) + (Real.exp (Real.pi * t))⁻¹ := by field_simp
      linarith
    have hDenPos : 0 < Real.cosh (Real.pi * t) + 1 := by linarith
    refine ⟨mhcp_jrsw_hasDerivAt t, ?_, ?_, ?_, ?_⟩
    · unfold mhcpJrswBeta0
      exact div_pos (by linarith) hDenPos
    · unfold mhcpJrswBeta0
      have hArg : Real.pi * (-t) = -(Real.pi * t) := by ring
      rw [hArg, Real.cosh_neg]
    · unfold mhcpJrswBeta0
      rw [mul_zero, Real.cosh_zero]
      ring
    · unfold mhcpJrswBeta0
      have hDenGe2 : (2 : ℝ) ≤ Real.cosh (Real.pi * t) + 1 := by linarith
      have hPiHalfNonneg : 0 ≤ Real.pi / 2 := by linarith
      have hDiv : (Real.pi / 2) / (Real.cosh (Real.pi * t) + 1) ≤ (Real.pi / 2) / 2 :=
        div_le_div_of_nonneg_left hPiHalfNonneg (by norm_num) hDenGe2
      linarith
  · intro T hT
    have hDiff : mhcpJrswAntideriv T - mhcpJrswAntideriv (-T) = Real.tanh (Real.pi * T / 2) := by
      unfold mhcpJrswAntideriv
      have hArg : Real.pi * (-T) / 2 = -(Real.pi * T / 2) := by ring
      rw [hArg, Real.tanh_neg]
      ring
    rw [hDiff]
    have hu : 0 < Real.pi * T / 2 := by
      have hpi : 0 < Real.pi := Real.pi_pos
      positivity
    rw [Real.tanh_eq_sinh_div_cosh]
    have hSinhPos : 0 < Real.sinh (Real.pi * T / 2) := by
      rw [Real.sinh_eq]
      have hExpGt : Real.exp (-(Real.pi * T / 2)) < Real.exp (Real.pi * T / 2) :=
        Real.exp_lt_exp.mpr (by linarith)
      linarith
    have hCoshPos : 0 < Real.cosh (Real.pi * T / 2) := Real.cosh_pos _
    have hSinhLtCosh : Real.sinh (Real.pi * T / 2) < Real.cosh (Real.pi * T / 2) := by
      rw [Real.sinh_eq, Real.cosh_eq]
      have hExpPos : 0 < Real.exp (-(Real.pi * T / 2)) := Real.exp_pos _
      linarith
    exact ⟨rfl, div_pos hSinhPos hCoshPos, (div_lt_one hCoshPos).mpr hSinhLtCosh⟩
  · intro I hI
    unfold mhcpExpRecoveryBound
    refine ⟨Real.exp_pos (-I), ?_, by simp⟩
    exact Real.exp_le_one_iff.mpr (by linarith)
  · intro Ipost Ipre hLt
    unfold mhcpExpRecoveryBound
    exact Real.exp_lt_exp.mpr (by linarith)

end MultiHingeCurvedEPRLAndPageDynamics
end Vibe

end
