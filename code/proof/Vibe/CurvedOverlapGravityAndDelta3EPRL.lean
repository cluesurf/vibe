module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.Norm
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Ghost-Free Curved-Space Overlap Induced Gravity and Delta_3 Interior-Hinge EPRL

Scope: Exact Sakharov-Visser one-loop induced-gravity sign classification, repulsive-fermion minimal-Higgs no-go, and multi-species scalar or non-minimal curvature restoration; exact ghost-free Pauli-Villars mass ordering M_PV > sqrt(16/3) on the 4D D_4 bosonic spectrum, curved-space Lichnerowicz kernel sign invariance under heavy Pauli-Villars subtraction, IR upper bound, and Shamir/Mobius domain-wall squared-radius and polar-tanh bounds; exact Fin 6 simplicial combinatorics of the three-simplex Delta_3 triangulation proving a unique interior bulk triangle hinge (contrasted with zero interior hinges in two-simplex gluing), additive compact and Lorentzian bulk deficit angles, and exact coupled bulk-spin non-factorizability and squared-norm flatness resonance peak theorem versus gamma = 0 Barrett-Crane degeneracy.
Does not prove: 4D Brillouin-zone numerical quadrature inside Lean, 4D Lorentzian Gauss-Legendre rapidity integration inside Lean, full unconstrained 24-dimensional SL(2, C)^4 spin-foam integration or free boundary-spinor integration, continuum 4D quantum-gravity renormalization-group fixed points, or microscopic derivation of Einstein-Hilbert dynamics directly from unmodified bare U.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying the standalone deterministic
verification suite `test/verify/curved-overlap-gravity-and-delta3-eprl.ts` and pure-Rust engine
`code/compute/physics/curved-overlap-delta3-eprl-rust/` with four machine-checked public headline
theorems:

1. `Vibe.CurvedOverlapGravityAndDelta3EPRL.thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance`:
   Proves exact `N = 4` SYM simultaneous cancellation, bidirectional positivity of
   `N_eff(N₀, N_Weyl, N₁, ξ, r_f) = N₀ (1 - 6 ξ) + N_Weyl r_f - 4 N₁`, the sharp minimal-Higgs
   no-go for any repulsive curved-overlap fermion ratio `r_f < 0` with `ξ ≥ 0` and `N₀ ≤ 4 N₁`,
   and exact multi-species scalar (`Spin(10)` `N₀ = 307`) and non-minimal `ξ` restoration bounds.
2. `Vibe.CurvedOverlapGravityAndDelta3EPRL.thm_cogd_ghost_free_pv_mass_ordering_and_curved_lichnerowicz_sign_invariance`:
   Proves exact ghost-free bosonic Pauli-Villars mass ordering `M > √(16 / 3)` on the 4D `D₄`
   spectrum `[0, 16 / 3]` (with explicit sub-cutoff ghost pole at `M = 2`, `λ = 4`), strict
   pointwise sign invariance of the heavy-PV-subtracted curved Lichnerowicz kernel for every
   `M² > 0`, the strict IR upper bound `K_lich < (-b) / (r S²) < 1 / S²`, the exact Shamir/Möbius
   domain-wall squared-radius identity, and exact finite-`L_s` polar tanh bounds `0 < ε_L(x) < 1`.
3. `Vibe.CurvedOverlapGravityAndDelta3EPRL.thm_cogd_delta3_combinatorial_incidence_and_bulk_hinge_deficit`:
   Constructs `Δ₃` explicitly over `Fin 6`, proving kernel-decidably the exact `f`-vector
   `(6, 15, 19, 12, 3)`, Euler characteristics `χ(Δ₃) = 1` and `χ(∂Δ₃) = 0`, unique interior
   bulk triangle `t_bulk = {0, 1, 2}` (3 incident 4-simplices, 0 boundary tetrahedra) versus
   0 interior triangles in 2-simplex gluing, additive compact `2 π - (θ₁ + θ₂ + θ₃)` and
   Lorentzian `Θ₀ + Θ₁ + Θ₂` deficit flatness criteria, and `γ > 0` oscillation versus `γ = 0`
   Barrett-Crane blindness.
4. `Vibe.CurvedOverlapGravityAndDelta3EPRL.thm_cogd_coupled_bulk_sum_non_factorizability_and_flatness_peak`:
   Proves the exact general `N`-spin squared-norm identity
   `(∑ w_k)² - normSq(∑ w_k exp(i γ j_k ε)) = ∑_a ∑_b w_a w_b (1 - cos(γ (j_a - j_b) ε))`,
   deriving the global flatness peak at `ε = 0`, strict curvature suppression whenever any two
   positive-weight spins have `cos(γ (j_a - j_b) ε) < 1`, exact `γ = 0` Barrett-Crane constancy,
   and strict non-factorizability of coupled three-simplex bulk-spin sums.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CurvedOverlapGravityAndDelta3EPRL

/-! ## Section 1: Sakharov-Visser One-Loop Induced Gravity & Multi-Species Dominance -/

/-- Effective cosmological-constant degree-of-freedom count `a₀ = N₀ - 2 N_Weyl + 2 N₁`. -/
def cogdA0 (n0 nWeyl n1 : ℝ) : ℝ :=
  n0 - 2 * nWeyl + 2 * n1

/-- Effective one-loop Sakharov-Visser Einstein-Hilbert coefficient in minimally coupled real-scalar
    units with discrete lattice fermion dispersion ratio `r_f = I_f / I₀`:
    `N_eff(N₀, N_Weyl, N₁, ξ, r_f) = N₀ (1 - 6 ξ) + N_Weyl r_f - 4 N₁`. -/
def cogdNeff (n0 nWeyl n1 xi rf : ℝ) : ℝ :=
  n0 * (1 - 6 * xi) + nWeyl * rf - 4 * n1

/-- Headline Theorem 1: Exact Sakharov-Visser one-loop induced-gravity sign classification,
    `N = 4` SYM simultaneous cancellation, sharp repulsive-fermion minimal-Higgs no-go
    (`r_f < 0`, `ξ ≥ 0`, `N₀ ≤ 4 N₁` forces `N_eff < 0`), and exact multi-species scalar
    dominance (`Spin(10)` `N₀ = 307` stays positive down to `r_f > -127 / 48`) and non-minimal
    `ξ` restoration thresholds. -/
theorem thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance :
    (cogdA0 6 4 1 = 0 ∧ cogdNeff 6 4 1 (1 / 6) 1 = 0) ∧
    (∀ n0 nWeyl n1 xi rf : ℝ,
      0 < cogdNeff n0 nWeyl n1 xi rf ↔ 4 * n1 - nWeyl * rf < n0 * (1 - 6 * xi)) ∧
    (∀ n0 nWeyl n1 xi rf : ℝ,
      0 ≤ n0 → 0 ≤ xi → 0 < nWeyl → rf < 0 → n0 ≤ 4 * n1 →
      cogdNeff n0 nWeyl n1 xi rf < 0) ∧
    (∀ rf : ℝ,
      (0 < cogdNeff 307 48 45 0 rf ↔ -(127 / 48 : ℝ) < rf) ∧
      (0 < cogdNeff 220 48 45 0 rf ↔ -(5 / 6 : ℝ) < rf)) ∧
    (∀ n0 nWeyl n1 xi rf : ℝ, 0 < n0 →
      (0 < cogdNeff n0 nWeyl n1 xi rf ↔ xi < (n0 + nWeyl * rf - 4 * n1) / (6 * n0))) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · constructor
    · unfold cogdA0; norm_num
    · unfold cogdNeff; norm_num
  · intro n0 nWeyl n1 xi rf
    unfold cogdNeff
    exact ⟨by intro h; linarith, by intro h; linarith⟩
  · intro n0 nWeyl n1 xi rf hn0 hxi hnw hrf hle
    unfold cogdNeff
    have hFerm : nWeyl * rf < 0 := mul_neg_of_pos_of_neg hnw hrf
    have hScal : n0 * (1 - 6 * xi) ≤ n0 := by nlinarith
    linarith
  · intro rf
    unfold cogdNeff
    exact ⟨⟨by intro h; linarith, by intro h; linarith⟩,
      ⟨by intro h; linarith, by intro h; linarith⟩⟩
  · intro n0 nWeyl n1 xi rf hn0
    unfold cogdNeff
    have h6n : (0 : ℝ) < 6 * n0 := by linarith
    rw [lt_div_iff₀ h6n]
    exact ⟨by intro h; linarith, by intro h; linarith⟩

/-! ## Section 2: Ghost-Free Pauli-Villars Mass Ordering, Curved `K_lich` Sign & Möbius/Shamir DWF -/

/-- Exact 4D `D₄` bosonic lattice UV cutoff squared `Λ_UV² = max_{k ∈ BZ} Δ₀(k) = 16 / 3`. -/
noncomputable def cogdD4UvCutoffSq : ℝ :=
  16 / 3

/-- Squared Neuberger overlap chordal eigenvalue `Δ_ov(m₀, b, S²) = 2 m₀² (1 + b / √(b² + S²))`. -/
noncomputable def cogdChordEig (m0 b s2 : ℝ) : ℝ :=
  2 * m0 ^ 2 * (1 + b / Real.sqrt (b ^ 2 + s2))

/-- Bare curved-space overlap Lichnerowicz kernel
    `K_lich(b, S²) = ∂/∂(S²) ln Δ_ov = -b / (2 (b² + S²) (√(b² + S²) + b))`. -/
noncomputable def cogdLichKernel (b s2 : ℝ) : ℝ :=
  -b / (2 * (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b))

/-- Heavy Pauli-Villars subtracted curved Lichnerowicz kernel
    `∂/∂(S²) ln (Δ_ov / (Δ_ov + M²)) = (M² / (Δ_ov + M²)) K_lich(b, S²)`. -/
noncomputable def cogdSubLichKernel (m0 b s2 M2 : ℝ) : ℝ :=
  (M2 / (cogdChordEig m0 b s2 + M2)) * cogdLichKernel b s2

/-- Exact finite-`L_s` domain-wall polar tanh sign-function rational approximation
    `ε_L(x) = ((1 + x)^L - (1 - x)^L) / ((1 + x)^L + (1 - x)^L)`. -/
noncomputable def cogdPolarTanh (L : ℕ) (x : ℝ) : ℝ :=
  ((1 + x) ^ L - (1 - x) ^ L) / ((1 + x) ^ L + (1 - x) ^ L)

private theorem cogd_abs_lt_sqrt (b s2 : ℝ) (hs2 : 0 < s2) :
    |b| < Real.sqrt (b ^ 2 + s2) := by
  have h1 : |b| ^ 2 < b ^ 2 + s2 := by
    rw [sq_abs]
    linarith
  have h2 : Real.sqrt (|b| ^ 2) < Real.sqrt (b ^ 2 + s2) :=
    Real.sqrt_lt_sqrt (sq_nonneg |b|) h1
  rwa [Real.sqrt_sq (abs_nonneg b)] at h2

/-- Headline Theorem 2: Exact ghost-free Pauli-Villars mass ordering `M² > 16 / 3` on the 4D `D₄`
    bosonic spectrum `[0, 16 / 3]` (with explicit sub-cutoff ghost mode `λ = 4` at `M = 2`),
    pointwise sign invariance of heavy-PV-subtracted curved `K_lich` for every `M² > 0`, strict
    IR upper bound `K_lich < (-b) / (r S²) < 1 / S²` on `b < 0`, exact Shamir/Möbius squared-radius
    algebraic identity, and strict finite-`L_s` polar tanh bounds `0 < ε_L(x) < 1` on `(0, 1)`. -/
theorem thm_cogd_ghost_free_pv_mass_ordering_and_curved_lichnerowicz_sign_invariance :
    (∀ M : ℝ, 0 < M →
      ((∀ lam : ℝ, 0 ≤ lam → lam ≤ cogdD4UvCutoffSq → lam ≠ M ^ 2) ↔
        cogdD4UvCutoffSq < M ^ 2)) ∧
    (0 ≤ (4 : ℝ) ∧ (4 : ℝ) ≤ cogdD4UvCutoffSq ∧ (4 : ℝ) = (2 : ℝ) ^ 2) ∧
    (∀ m0 b s2 M2 : ℝ, 0 < m0 → 0 < s2 → 0 < M2 →
      (b < 0 → 0 < cogdLichKernel b s2 ∧ 0 < cogdSubLichKernel m0 b s2 M2) ∧
      (0 < b → cogdLichKernel b s2 < 0 ∧ cogdSubLichKernel m0 b s2 M2 < 0)) ∧
    (∀ b s2 : ℝ, b < 0 → 0 < s2 →
      cogdLichKernel b s2 < (-b) / (Real.sqrt (b ^ 2 + s2) * s2) ∧
      (-b) / (Real.sqrt (b ^ 2 + s2) * s2) < 1 / s2) ∧
    (∀ b s2 : ℝ,
      (b * (2 + b) + s2) ^ 2 + 4 * s2 = (b ^ 2 + s2) * ((2 + b) ^ 2 + s2)) ∧
    (∀ (L : ℕ) (x : ℝ), 1 ≤ L → 0 < x → x < 1 →
      0 < cogdPolarTanh L x ∧ cogdPolarTanh L x < 1) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro M _hM
    unfold cogdD4UvCutoffSq
    constructor
    · intro hNoPole
      by_contra hLe
      have hM2Le : M ^ 2 ≤ 16 / 3 := le_of_not_gt hLe
      exact hNoPole (M ^ 2) (sq_nonneg M) hM2Le rfl
    · intro hGt lam _h0 hLe hEq
      linarith
  · unfold cogdD4UvCutoffSq
    norm_num
  · intro m0 b s2 M2 hm0 hs2 hM2
    have hAbsLt := cogd_abs_lt_sqrt b s2 hs2
    have hR2Pos : 0 < b ^ 2 + s2 := by positivity
    have hRPos : 0 < Real.sqrt (b ^ 2 + s2) := Real.sqrt_pos.mpr hR2Pos
    have hRPlusB : 0 < Real.sqrt (b ^ 2 + s2) + b := by
      have hNeg : -|b| ≤ b := neg_abs_le b
      linarith
    have hChordPos : 0 < cogdChordEig m0 b s2 := by
      unfold cogdChordEig
      have hFracGt : -1 < b / Real.sqrt (b ^ 2 + s2) := by
        rw [lt_div_iff₀ hRPos]
        have hNeg : -|b| ≤ b := neg_abs_le b
        linarith
      have hOnePlus : 0 < 1 + b / Real.sqrt (b ^ 2 + s2) := by linarith
      positivity
    have hFacPos : 0 < M2 / (cogdChordEig m0 b s2 + M2) := by positivity
    constructor
    · intro hbNeg
      have hKPos : 0 < cogdLichKernel b s2 := by
        unfold cogdLichKernel
        have hNum : 0 < -b := by linarith
        exact div_pos hNum (by positivity)
      exact ⟨hKPos, mul_pos hFacPos hKPos⟩
    · intro hbPos
      have hKNeg : cogdLichKernel b s2 < 0 := by
        unfold cogdLichKernel
        have hDen : 0 < 2 * (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b) := by positivity
        exact div_neg_of_neg_of_pos (by linarith) hDen
      exact ⟨hKNeg, mul_neg_of_pos_of_neg hFacPos hKNeg⟩
  · intro b s2 hbNeg hs2
    have hAbsLt := cogd_abs_lt_sqrt b s2 hs2
    have hR2Pos : 0 < b ^ 2 + s2 := by positivity
    have hRPos : 0 < Real.sqrt (b ^ 2 + s2) := Real.sqrt_pos.mpr hR2Pos
    have hSqR : Real.sqrt (b ^ 2 + s2) ^ 2 = b ^ 2 + s2 := Real.sq_sqrt (le_of_lt hR2Pos)
    have hAbsEq : |b| = -b := abs_of_neg hbNeg
    have hNegBLtR : -b < Real.sqrt (b ^ 2 + s2) := by rwa [← hAbsEq]
    have hRPlusB : 0 < Real.sqrt (b ^ 2 + s2) + b := by linarith
    have hDiffSq : (Real.sqrt (b ^ 2 + s2) + b) * (Real.sqrt (b ^ 2 + s2) - b) = s2 := by
      nlinarith [hSqR]
    constructor
    · unfold cogdLichKernel
      have hDen1 : 0 < 2 * (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b) := by positivity
      have hDen2 : 0 < Real.sqrt (b ^ 2 + s2) * s2 := mul_pos hRPos hs2
      rw [div_lt_div_iff₀ hDen1 hDen2]
      have hNumPos : 0 < -b := by linarith
      have hComp : Real.sqrt (b ^ 2 + s2) * s2 < 2 * (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b) := by
        have hSub : Real.sqrt (b ^ 2 + s2) - b < 2 * Real.sqrt (b ^ 2 + s2) := by linarith
        have h1 : (Real.sqrt (b ^ 2 + s2) + b) * (Real.sqrt (b ^ 2 + s2) - b) <
            (Real.sqrt (b ^ 2 + s2) + b) * (2 * Real.sqrt (b ^ 2 + s2)) :=
          mul_lt_mul_of_pos_left hSub hRPlusB
        have h2 : s2 < 2 * Real.sqrt (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b) := by
          linarith [hDiffSq, h1]
        have h3 : Real.sqrt (b ^ 2 + s2) * s2 <
            Real.sqrt (b ^ 2 + s2) * (2 * Real.sqrt (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b)) :=
          mul_lt_mul_of_pos_left h2 hRPos
        have h4 : Real.sqrt (b ^ 2 + s2) * (2 * Real.sqrt (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b)) =
            2 * (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b) := by
          calc
            Real.sqrt (b ^ 2 + s2) * (2 * Real.sqrt (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b))
                = 2 * (Real.sqrt (b ^ 2 + s2) ^ 2) * (Real.sqrt (b ^ 2 + s2) + b) := by ring
            _ = 2 * (b ^ 2 + s2) * (Real.sqrt (b ^ 2 + s2) + b) := by rw [hSqR]
        linarith
      exact mul_lt_mul_of_pos_left hComp hNumPos
    · have hDen1 : 0 < Real.sqrt (b ^ 2 + s2) * s2 := mul_pos hRPos hs2
      rw [div_lt_div_iff₀ hDen1 hs2]
      nlinarith
  · intro b s2
    ring
  · intro L x hL hx0 hx1
    unfold cogdPolarTanh
    have hp : 0 < 1 + x := by linarith
    have hm : 0 < 1 - x := by linarith
    have hlt : 1 - x < 1 + x := by linarith
    have hLne : L ≠ 0 := by omega
    have hPowLt : (1 - x) ^ L < (1 + x) ^ L := pow_lt_pow_left₀ hlt (le_of_lt hm) hLne
    have hPowPosM : 0 < (1 - x) ^ L := pow_pos hm L
    have hPowPosP : 0 < (1 + x) ^ L := pow_pos hp L
    have hDenPos : 0 < (1 + x) ^ L + (1 - x) ^ L := by linarith
    constructor
    · exact div_pos (by linarith) hDenPos
    · rw [div_lt_one hDenPos]
      linarith

/-! ## Section 3: Exact `Fin 6` Combinatorics of `Δ₃` & Additive Bulk-Hinge Deficit Angles -/

/-- Exact subset relation on 6-vertex bitmasks `Fin 64` (`m₁ ⊆ m₂` iff `m₁ &&& m₂ = m₁`). -/
def cogdMaskSub (m1 m2 : Nat) : Bool :=
  (m1 &&& m2) == m1

/-- Exact vertex count (popcount over the 6 vertices `0..5`) of a bitmask `m < 64`. -/
def cogdMaskPop (m : Nat) : Nat :=
  (List.range 6).countP fun i => (m >>> i) &&& 1 == 1

/-- The three 4-simplices of `Δ₃` as 6-bit masks on `{0, 1, 2, 3, 4, 5}`:
    `{0,1,2}` (mask `7`) is the interior bulk triangle `t_bulk`;
    `{3,4,5}` (bits `3, 4, 5`) are the three outer link vertices:
    `σ₀ = {0,1,2,3,4} = 31`, `σ₁ = {0,1,2,4,5} = 55`, `σ₂ = {0,1,2,5,3} = 47`. -/
def cogdDelta3Simplices : List Nat :=
  [31, 55, 47]

/-- Two-simplex gluing (`σ₀ = {0,1,2,3,4}` and `σ₁ = {0,1,2,4,5}` sharing tetrahedron `{0,1,2,4}`),
    included to prove it has zero interior bulk triangles. -/
def cogdTwoSimplexComplex : List Nat :=
  [31, 55]

/-- Number of 4-simplices in a simplicial complex `K` containing the face mask `f`. -/
def cogdIncidenceCount (K : List Nat) (f : Nat) : Nat :=
  K.countP fun s => cogdMaskSub f s

/-- All `k`-vertex faces (`(k - 1)`-simplices) of `K` on `Fin 6`. -/
def cogdFacesOfCard (K : List Nat) (k : Nat) : List Nat :=
  (List.range 64).filter fun f => cogdMaskPop f == k && 0 < cogdIncidenceCount K f

/-- Boundary tetrahedra of `K` (4-vertex faces incident to exactly 1 four-simplex). -/
def cogdBoundaryTets (K : List Nat) : List Nat :=
  (cogdFacesOfCard K 4).filter fun t => cogdIncidenceCount K t == 1

/-- Interior tetrahedra of `K` (4-vertex faces shared by exactly 2 four-simplices). -/
def cogdInteriorTets (K : List Nat) : List Nat :=
  (cogdFacesOfCard K 4).filter fun t => cogdIncidenceCount K t == 2

/-- Boundary triangles of `K` (3-vertex faces contained in at least one boundary tetrahedron). -/
def cogdBoundaryTris (K : List Nat) : List Nat :=
  let bTets := cogdBoundaryTets K
  (cogdFacesOfCard K 3).filter fun f => bTets.any fun t => cogdMaskSub f t

/-- Interior bulk triangles of `K` (3-vertex faces contained in ZERO boundary tetrahedra). -/
def cogdInteriorTris (K : List Nat) : List Nat :=
  let bTets := cogdBoundaryTets K
  (cogdFacesOfCard K 3).filter fun f => !(bTets.any fun t => cogdMaskSub f t)

/-- Canonical interior bulk triangle bitmask `t_bulk = {0, 1, 2}` (`2^0 + 2^1 + 2^2 = 7`). -/
def cogdBulkTri : Nat :=
  7

/-- Compact / timelike-hinge `Δ₃` interior bulk deficit angle `ε_E = 2 π - (θ₁ + θ₂ + θ₃)`. -/
noncomputable def cogdCompactDeficit (θ₁ θ₂ θ₃ : ℝ) : ℝ :=
  2 * Real.pi - (θ₁ + θ₂ + θ₃)

/-- Lorentzian spacelike-hinge `Δ₃` signed boost deficit angle `ε_L = Θ₀ + Θ₁ + Θ₂`
    (with thin wedge `Θ₀ > 0` and two thick wedges `Θ₁, Θ₂ < 0`). -/
def cogdLorentzDeficit (Θ₀ Θ₁ Θ₂ : ℝ) : ℝ :=
  Θ₀ + Θ₁ + Θ₂

/-- Total `Δ₃` Regge action `S_Regge = j_bulk · ε_bulk + S_∂`. -/
def cogdDelta3Regge (jBulk epsBulk sBdry : ℝ) : ℝ :=
  jBulk * epsBulk + sBdry

/-- Headline Theorem 3: Kernel-decidable 6-vertex simplicial combinatorics of `Δ₃` proving exact
    `f`-vector `(6, 15, 19, 12, 3)`, Euler characteristics `χ(Δ₃) = 1` and `χ(∂Δ₃) = 0`, unique
    interior bulk triangle `t_bulk = {0, 1, 2}` (mask `7`, 3 incident 4-simplices, 0 boundary
    tetrahedra) versus 0 interior triangles in two-simplex gluing, additive compact and Lorentzian
    bulk deficit flatness criteria, and `γ > 0` EPRL phase oscillation contrasted with `γ = 0`
    Barrett-Crane degeneracy. -/
theorem thm_cogd_delta3_combinatorial_incidence_and_bulk_hinge_deficit :
    ((cogdFacesOfCard cogdDelta3Simplices 1).length = 6 ∧
      (cogdFacesOfCard cogdDelta3Simplices 2).length = 15 ∧
      (cogdFacesOfCard cogdDelta3Simplices 3).length = 19 ∧
      (cogdFacesOfCard cogdDelta3Simplices 4).length = 12 ∧
      (cogdFacesOfCard cogdDelta3Simplices 5).length = 3) ∧
    ((cogdInteriorTets cogdDelta3Simplices).length = 3 ∧
      (cogdBoundaryTets cogdDelta3Simplices).length = 9 ∧
      (cogdInteriorTris cogdDelta3Simplices) = [cogdBulkTri] ∧
      (cogdBoundaryTris cogdDelta3Simplices).length = 18 ∧
      cogdIncidenceCount cogdDelta3Simplices cogdBulkTri = 3 ∧
      (cogdInteriorTris cogdTwoSimplexComplex).length = 0) ∧
    ((((cogdFacesOfCard cogdDelta3Simplices 1).length : ℤ) -
        ((cogdFacesOfCard cogdDelta3Simplices 2).length : ℤ) +
        ((cogdFacesOfCard cogdDelta3Simplices 3).length : ℤ) -
        ((cogdFacesOfCard cogdDelta3Simplices 4).length : ℤ) +
        ((cogdFacesOfCard cogdDelta3Simplices 5).length : ℤ) = 1) ∧
      (((cogdFacesOfCard cogdDelta3Simplices 1).length : ℤ) -
        ((cogdFacesOfCard cogdDelta3Simplices 2).length : ℤ) +
        ((cogdBoundaryTris cogdDelta3Simplices).length : ℤ) -
        ((cogdBoundaryTets cogdDelta3Simplices).length : ℤ) = 0)) ∧
    (∀ θ₁ θ₂ θ₃ : ℝ,
      (cogdCompactDeficit θ₁ θ₂ θ₃ = 0 ↔ θ₁ + θ₂ + θ₃ = 2 * Real.pi) ∧
      (0 < cogdCompactDeficit θ₁ θ₂ θ₃ ↔ θ₁ + θ₂ + θ₃ < 2 * Real.pi)) ∧
    (∀ Θ₀ Θ₁ Θ₂ : ℝ,
      (cogdLorentzDeficit Θ₀ Θ₁ Θ₂ = 0 ↔ Θ₀ = -(Θ₁ + Θ₂)) ∧
      (∀ jBulk sBdry : ℝ,
        jBulk * Θ₀ + jBulk * Θ₁ + jBulk * Θ₂ + sBdry =
          cogdDelta3Regge jBulk (cogdLorentzDeficit Θ₀ Θ₁ Θ₂) sBdry)) ∧
    (∀ γ j₁ j₂ epsBulk sBdry : ℝ,
      (Real.cos (0 * cogdDelta3Regge j₁ epsBulk sBdry) = 1 ∧
        Real.cos (0 * cogdDelta3Regge j₁ epsBulk sBdry) =
          Real.cos (0 * cogdDelta3Regge j₂ epsBulk sBdry)) ∧
      (0 < γ → epsBulk ≠ 0 → j₁ ≠ j₂ →
        γ * cogdDelta3Regge j₁ epsBulk sBdry ≠ γ * cogdDelta3Regge j₂ epsBulk sBdry)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · decide
  · decide
  · decide
  · intro θ₁ θ₂ θ₃
    unfold cogdCompactDeficit
    exact ⟨⟨by intro h; linarith, by intro h; linarith⟩,
      ⟨by intro h; linarith, by intro h; linarith⟩⟩
  · intro Θ₀ Θ₁ Θ₂
    unfold cogdLorentzDeficit cogdDelta3Regge
    refine ⟨⟨by intro h; linarith, by intro h; linarith⟩, ?_⟩
    intro jBulk sBdry
    ring
  · intro γ j₁ j₂ epsBulk sBdry
    refine ⟨⟨by rw [zero_mul, Real.cos_zero], by rw [zero_mul, zero_mul]⟩, ?_⟩
    intro hγ hEps hNe hEq
    unfold cogdDelta3Regge at hEq
    have hDiff : γ * epsBulk * (j₁ - j₂) = 0 := by linarith
    have hGeNe : γ * epsBulk ≠ 0 := mul_ne_zero (ne_of_gt hγ) hEps
    have hSub : j₁ - j₂ = 0 := (mul_eq_zero.mp hDiff).resolve_left hGeNe
    exact hNe (by linarith)

/-! ## Section 4: Coupled Dynamical Bulk-Spin Non-Factorizability & Flatness-Peak Theorem -/

/-- General coupled three-simplex bulk-spin sum `∑_k w_k f₀(k) f₁(k) f₂(k)`. -/
def cogdCoupledTriple {N : ℕ} (w : Fin N → ℝ) (f0 f1 f2 : Fin N → ℂ) : ℂ :=
  ∑ k : Fin N, (w k : ℂ) * f0 k * f1 k * f2 k

/-- Coupled oscillatory bulk-spin phase sum
    `Z(w, j; γ, ε) = ∑_k w_k (cos(γ j_k ε) + i sin(γ j_k ε))`. -/
noncomputable def cogdCoupledPhaseSum {N : ℕ} (w j : Fin N → ℝ) (γ ε : ℝ) : ℂ :=
  ∑ k : Fin N,
    ⟨w k * Real.cos (γ * j k * ε), w k * Real.sin (γ * j k * ε)⟩

private theorem cogd_phase_sum_re {N : ℕ} (w j : Fin N → ℝ) (γ ε : ℝ) :
    (cogdCoupledPhaseSum w j γ ε).re = ∑ k : Fin N, w k * Real.cos (γ * j k * ε) := by
  unfold cogdCoupledPhaseSum
  simp [Complex.re_sum]

private theorem cogd_phase_sum_im {N : ℕ} (w j : Fin N → ℝ) (γ ε : ℝ) :
    (cogdCoupledPhaseSum w j γ ε).im = ∑ k : Fin N, w k * Real.sin (γ * j k * ε) := by
  unfold cogdCoupledPhaseSum
  simp [Complex.im_sum]

private theorem cogd_phase_sum_normSq_deficit {N : ℕ} (w j : Fin N → ℝ) (γ ε : ℝ) :
    (∑ k : Fin N, w k) ^ 2 - Complex.normSq (cogdCoupledPhaseSum w j γ ε) =
      ∑ a : Fin N, ∑ b : Fin N,
        w a * w b * (1 - Real.cos (γ * (j a - j b) * ε)) := by
  rw [Complex.normSq_apply, cogd_phase_sum_re, cogd_phase_sum_im]
  rw [sq, Finset.sum_mul_sum, Finset.sum_mul_sum, Finset.sum_mul_sum]
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  have hSub : γ * (j a - j b) * ε = γ * j a * ε - γ * j b * ε := by ring
  rw [hSub, Real.cos_sub]
  ring

/-- Headline Theorem 4: Exact general `N`-spin squared-norm flatness-peak identity for the coupled
    three-simplex bulk-spin sum, proving global maximum at flat bulk curvature `ε = 0`, strict
    curvature suppression whenever any two positive-weight spins satisfy
    `cos(γ (j_a - j_b) ε) < 1`, exact `γ = 0` Barrett-Crane constancy, and exact non-factorizability
    against both independently-summed and single-spin frozen products. -/
theorem thm_cogd_coupled_bulk_sum_non_factorizability_and_flatness_peak :
    (∀ (N : ℕ) (w j : Fin N → ℝ) (γ ε : ℝ),
      (∑ k : Fin N, w k) ^ 2 - Complex.normSq (cogdCoupledPhaseSum w j γ ε) =
        ∑ a : Fin N, ∑ b : Fin N,
          w a * w b * (1 - Real.cos (γ * (j a - j b) * ε))) ∧
    (∀ (N : ℕ) (w j : Fin N → ℝ) (γ ε : ℝ),
      (∀ k : Fin N, 0 ≤ w k) →
      Complex.normSq (cogdCoupledPhaseSum w j γ ε) ≤ (∑ k : Fin N, w k) ^ 2 ∧
      Complex.normSq (cogdCoupledPhaseSum w j γ 0) = (∑ k : Fin N, w k) ^ 2 ∧
      Complex.normSq (cogdCoupledPhaseSum w j 0 ε) = (∑ k : Fin N, w k) ^ 2) ∧
    (∀ (N : ℕ) (w j : Fin N → ℝ) (γ ε : ℝ) (a b : Fin N),
      (∀ k : Fin N, 0 ≤ w k) →
      0 < w a → 0 < w b →
      Real.cos (γ * (j a - j b) * ε) < 1 →
      Complex.normSq (cogdCoupledPhaseSum w j γ ε) < (∑ k : Fin N, w k) ^ 2) ∧
    (∃ (w : Fin 2 → ℝ) (f0 f1 f2 : Fin 2 → ℂ),
      cogdCoupledTriple w f0 f1 f2 ≠
        (∑ k : Fin 2, (w k : ℂ) * f0 k) *
        (∑ k : Fin 2, (w k : ℂ) * f1 k) *
        (∑ k : Fin 2, (w k : ℂ) * f2 k) ∧
      cogdCoupledTriple w f0 f1 f2 ≠
        (w 0 : ℂ) * f0 0 * f1 0 * f2 0) := by
  refine ⟨fun _ w j γ ε => cogd_phase_sum_normSq_deficit w j γ ε, ?_, ?_, ?_⟩
  · intro N w j γ ε hw
    have hDef := cogd_phase_sum_normSq_deficit w j γ ε
    have hTermNonneg : ∀ a b : Fin N,
        0 ≤ w a * w b * (1 - Real.cos (γ * (j a - j b) * ε)) := by
      intro a b
      have hCosLe : Real.cos (γ * (j a - j b) * ε) ≤ 1 := Real.cos_le_one _
      exact mul_nonneg (mul_nonneg (hw a) (hw b)) (by linarith)
    have hSumNonneg :
        0 ≤ ∑ a : Fin N, ∑ b : Fin N, w a * w b * (1 - Real.cos (γ * (j a - j b) * ε)) :=
      Finset.sum_nonneg fun a _ => Finset.sum_nonneg fun b _ => hTermNonneg a b
    have hZeroEps : Complex.normSq (cogdCoupledPhaseSum w j γ 0) = (∑ k : Fin N, w k) ^ 2 := by
      have h0 := cogd_phase_sum_normSq_deficit w j γ 0
      have hRhs0 :
          (∑ a : Fin N, ∑ b : Fin N, w a * w b * (1 - Real.cos (γ * (j a - j b) * 0))) = 0 := by
        refine Finset.sum_eq_zero fun a _ => Finset.sum_eq_zero fun b _ => ?_
        rw [mul_zero, Real.cos_zero]
        ring
      linarith
    have hZeroGam : Complex.normSq (cogdCoupledPhaseSum w j 0 ε) = (∑ k : Fin N, w k) ^ 2 := by
      have h0 := cogd_phase_sum_normSq_deficit w j 0 ε
      have hRhs0 :
          (∑ a : Fin N, ∑ b : Fin N, w a * w b * (1 - Real.cos (0 * (j a - j b) * ε))) = 0 := by
        refine Finset.sum_eq_zero fun a _ => Finset.sum_eq_zero fun b _ => ?_
        rw [zero_mul, zero_mul, Real.cos_zero]
        ring
      linarith
    exact ⟨by linarith, hZeroEps, hZeroGam⟩
  · intro N w j γ ε a b hw hwa hwb hCosLt
    have hDef := cogd_phase_sum_normSq_deficit w j γ ε
    have hTermNonneg : ∀ x y : Fin N,
        0 ≤ w x * w y * (1 - Real.cos (γ * (j x - j y) * ε)) := by
      intro x y
      have hCosLe : Real.cos (γ * (j x - j y) * ε) ≤ 1 := Real.cos_le_one _
      exact mul_nonneg (mul_nonneg (hw x) (hw y)) (by linarith)
    have hPosAB : 0 < w a * w b * (1 - Real.cos (γ * (j a - j b) * ε)) :=
      mul_pos (mul_pos hwa hwb) (by linarith)
    have hInnerGe :
        w a * w b * (1 - Real.cos (γ * (j a - j b) * ε)) ≤
          ∑ y : Fin N, w a * w y * (1 - Real.cos (γ * (j a - j y) * ε)) :=
      Finset.single_le_sum (fun y _ => hTermNonneg a y) (Finset.mem_univ b)
    have hOuterGe :
        (∑ y : Fin N, w a * w y * (1 - Real.cos (γ * (j a - j y) * ε))) ≤
          ∑ x : Fin N, ∑ y : Fin N, w x * w y * (1 - Real.cos (γ * (j x - j y) * ε)) :=
      Finset.single_le_sum
        (fun x _ => Finset.sum_nonneg fun y _ => hTermNonneg x y)
        (Finset.mem_univ a)
    linarith
  · refine ⟨fun _ => 1, fun _ => 1, fun _ => 1, fun _ => 1, ?_, ?_⟩
    · unfold cogdCoupledTriple
      simp
      norm_num
    · unfold cogdCoupledTriple
      simp

end CurvedOverlapGravityAndDelta3EPRL
end Vibe

end
