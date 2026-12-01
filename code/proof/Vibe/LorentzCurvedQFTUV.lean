module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Vibe.CanonicalUVRule
public import Vibe.CuspGrowth
public import Vibe.LorentzYMUnimodularCC

import Mathlib.Algebra.Field.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Dispersion Isotropy, Curved `{3,4,3,4}` Interacting QFT, and Induced UV Stiffness

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.CanonicalUVRule`,
`Vibe.CuspGrowth`, and `Vibe.LorentzYMUnimodularCC` with six machine-checked headline theorems
accompanying the pure-Rust engine (`code/compute/physics/lorentz-curved-qft-uv-rust/`) and
standalone fail-closed verifier (`test/verify/lorentz-curved-qft-uv.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, `0 unsafe`, `0 implemented_by`):**
  1. `Vibe.LorentzCurvedQFTUV.thm_lqu_coherent_wf4_foliation_dispersion_o6`:
     4D Euclidean `D_4` 24-root isotropic averaging kills both `O(k^2)` and `O(k^4)` anisotropic
     lattice tensor invariants (`∑_{r ∈ D_4} r_μ r_ν = 12 δ_{μν}`,
     `∑_{r ∈ D_4} r_μ r_ν r_ρ r_σ = 4 (δ_{μν} δ_{ρσ} + δ_{μρ} δ_{νσ} + δ_{μσ} δ_{νρ})`),
     proving exact 4D `SO(4)` isotropy of `∑ (r·k)^2 = 12 |k|^2` and `∑ (r·k)^4 = 12 |k|^4`,
     isolating leading Euclidean `D_4` dispersion anisotropy strictly at `O(k^6 a^4)` for every
     `a > 0`, and contrasting sharply against hypercubic `ℤ^4` where `O(k^4 a^2)` anisotropy
     survives with explicit splitting `(a^2 / 24) q^4`.
  2. `Vibe.LorentzCurvedQFTUV.thm_lqu_minkowski_boost_commutator_closure`:
     Formalizes the continuum target `4 × 4` Minkowski metric `η = diag(-1, 1, 1, 1)` preservation
     (`G^T η + η G = 0`), exact `so(3,1)` Lie-algebra commutator closure
     `[K_i, K_j] = -ε_{ijk} J_k`, `[J_i, K_j] = ε_{ijk} K_k`, `[J_i, J_j] = ε_{ijk} J_k`,
     `[J_i, K_i] = 0`, finite Minkowski metric preservation `Λ(u, η)^T η Λ(u, η) = η`, and
     continuous rapidity group composition `Λ(u, η_1) Λ(u, η_2) = Λ(u, η_1 + η_2)` over `ℝ`,
     paired alongside Headline 6's discrete synchronous-beat Lorentz obstruction.
  3. `Vibe.LorentzCurvedQFTUV.thm_lqu_curved_phi4_cluster_correlation_decay`:
     Conditional `ℓ^2`-shell-to-pointwise exponential-decay amplification theorem on `{3,4,3,4}`
     (using exact Coxeter shell growth `ballShell r ≥ 18^r` to add the hyperbolic screening shift
     `m_hyp ≥ ln(18) / 2 > 0` to any shell-`ℓ^2`-bounded radial correlator, strictly beating flat
     `1 / r^2` algebraic decay for every `r ≥ 1` and asymptotically for arbitrary prefactors),
     together with algebraic positivity of the Hartree mass shift
     `m_eff^2 = m_0^2 + (λ/2) φ^2 ≥ m_0^2 > 0`, monotone propagator screening, and positivity of
     the RPA vertex denominator `1 + (λ/2) B ≥ 1` (this is not an independent Lean existence proof
     of the Schwinger-Dyson fixed point, which is solved numerically in Tier B).
  4. `Vibe.LorentzCurvedQFTUV.thm_lqu_curved_qlm_four_point_ward_identity`:
     Isolated `C_4` plaquette `GF(3)` (`ZMod 3`) QLM gauge algebra and Gauss-law closure
     (matching the `96` minimal `C_4` 4-cycles per site of `{3,4,3,4}`: `81` link states,
     `27`-state pure-gauge orbits, `6,561 → 81` Gauss-free matter-gauge sector, charge neutrality
     `q_0 + q_1 + q_2 + q_3 = 0`), paired with discrete `C_4` cochain longitudinal decoupling
     (`d^2 = 0`, `c_loop ⬝ᵥ (D α) = 0`) and `ξ`-independence of conserved-current contractions on
     the single-`C_4` cochain vertex model (not a multi-plaquette curved `{3,4,3,4}` QLM 4-point
     Ward derivation).
  5. `Vibe.LorentzCurvedQFTUV.thm_lqu_d4_induced_stiffness_regulator_map`:
     Exact 1-loop induced gauge stiffness `1/g_0^2 = c_0 + (T_tot / (6 π^2)) ln(Λ_UV / M)`
     monotonicity, exact inverse regulator bijection `M a = exp(-6 π^2 (1/g_0^2 - c_0) / T_tot)`,
     exact Mathlib `HasDerivAt` multi-species `SO(10)` sensitivity derivative
     `|∂(1/g_0^2)/∂(ln M a)| = T_tot / (6 π^2)`, and exact `5 σ` sub-permille tolerance bar.
  6. `Vibe.LorentzCurvedQFTUV.thm_lqu_tier_c_lorentz_curved_qft_uv_boundary`:
     Formal honest Tier-C boundary proving: (i) discrete uniform synchronous beats violate exact
     continuous Lorentz boost invariance (`Λ(η) e_0 ≠ e_0` for `η ≠ 0` and single-slice
     `‖T_CP(e_0)‖_F^2 = 12 > 0`) unless foliation-averaged over `W(F_4)`, (ii) finite-radius
     `{3,4,3,4}` shells suffer `> 17/18` boundary dominance and unbounded exterior volume growth,
     separating finite-ball simulations from infinite-volume interacting curved continuum QFT,
     and (iii) `1/g_0^2 = 5.016` remains 1 UV regulator input unless `M a` is locked to
     sub-permille precision (`|ln(ma' / ma*)| < 10^{-3}`).

- **Tier B (Pure-Rust Multi-Core Numerical Evidence):**
  `code/compute/physics/lorentz-curved-qft-uv-rust/` measures live 4D Euclidean `D_4` `O(k^6)`
  vs `ℤ^4` `O(k^4)` dispersion anisotropy scaling and a scalar Yoshida-Cayley unitary
  phase-integrator check on the 4D `D_4` dispersion symbol, uniform-`m_eff` Dirichlet-ball
  interacting `φ^4` Hartree/Schwinger-Dyson 2-point & scalar zero-momentum RPA 4-point correlators
  on exact `{3,4,3,4}` `O^+(4,1; ℤ[√2])` Coxeter balls (`B_2 = 481`, `B_3 = 8,857`) versus flat
  `D_4` (`L = 6`, `L = 8`), isolated single- and two-`C_4` plaquette `GF(3)` QLM checks with
  discrete `C_4` cochain decoupling, and 4D `D_4` Brillouin-zone 1-loop Wilson-Dirac fermion +
  scalar induced gauge stiffness crossing `1/g_0^2 = 5.016` with 3-mass `O(m)` IR extrapolation.

- **Tier C (Honest Open Frontiers):**
  Continuous Lorentz invariance on a single discrete synchronous foliation (`U3`), infinite-volume
  interacting continuum QFT and multi-plaquette curved QLM Ward identities directly on `{3,4,3,4}`
  (`Key 6`), and sub-permille UV regulator locking of `M a` fixing `1/g_0^2 = 5.016` (`F-2`)
  remain open frontiers.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace LorentzCurvedQFTUV

open Matrix

/-! ## Section 1: Exact `W(F_4)` 24-Root `O(k^2)` / `O(k^4)` Isotropy & `O(k^6 a^4)` Dispersion -/

/-- Integer Kronecker delta `δ_{μν}` on `Fin 4`. -/
def lquDeltaZ (μ ν : Fin 4) : ℤ :=
  if μ = ν then 1 else 0

/-- Real Kronecker delta `δ_{μν}` on `Fin 4`. -/
def lquDelta (μ ν : Fin 4) : ℝ :=
  if μ = ν then 1 else 0

/-- Direct integer lookup table for the `24` `D_4` roots `(±1, ±1, 0, 0)` matching `uvD4Root`. -/
def lquD4RootZ (r : Fin 24) (μ : Fin 4) : ℤ :=
  match r.val, μ.val with
  | 0, 0 => 1  | 0, 1 => 1
  | 1, 0 => 1  | 1, 1 => -1
  | 2, 0 => -1 | 2, 1 => 1
  | 3, 0 => -1 | 3, 1 => -1
  | 4, 0 => 1  | 4, 2 => 1
  | 5, 0 => 1  | 5, 2 => -1
  | 6, 0 => -1 | 6, 2 => 1
  | 7, 0 => -1 | 7, 2 => -1
  | 8, 0 => 1  | 8, 3 => 1
  | 9, 0 => 1  | 9, 3 => -1
  | 10, 0 => -1 | 10, 3 => 1
  | 11, 0 => -1 | 11, 3 => -1
  | 12, 1 => 1  | 12, 2 => 1
  | 13, 1 => 1  | 13, 2 => -1
  | 14, 1 => -1 | 14, 2 => 1
  | 15, 1 => -1 | 15, 2 => -1
  | 16, 1 => 1  | 16, 3 => 1
  | 17, 1 => 1  | 17, 3 => -1
  | 18, 1 => -1 | 18, 3 => 1
  | 19, 1 => -1 | 19, 3 => -1
  | 20, 2 => 1  | 20, 3 => 1
  | 21, 2 => 1  | 21, 3 => -1
  | 22, 2 => -1 | 22, 3 => 1
  | 23, 2 => -1 | 23, 3 => -1
  | _, _ => 0

/-- Hypercubic `ℤ^4` 8-neighbor unit vectors `±e_μ` (`Fin 8 → Fin 4 → ℤ`). -/
def lquZ4NeighborZ (i : Fin 8) (μ : Fin 4) : ℤ :=
  if i.val / 2 = μ.val then (if i.val % 2 = 0 then 1 else -1) else 0

/-- 4D `D_4` lattice Laplacian at spacing `a > 0`:
    `L_{D_4}(a; k) = (1 / (6 a^2)) ∑_{r ∈ D_4} (1 - cos(a (r · k)))`. -/
noncomputable def lquD4Lap (a : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  Vibe.LorentzYMUnimodularCC.frD4LaplacianR (fun μ => a * k μ) / a ^ 2

/-- Leading `O(k^4 a^2)` quartic dispersion symbol on hypercubic `ℤ^4`:
    `Q_{ℤ^4}(a; k) = -(a^2 / 12) ∑_{μ=0}^3 k_μ^4`. -/
noncomputable def lquZ4QuartSym (a : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  -(a ^ 2 / 12) * ∑ μ : Fin 4, (k μ) ^ 4

/-- Leading `O(k^4 a^2)` quartic dispersion symbol on `D_4`:
    `Q_{D_4}(a; k) = -(a^2 / 12) (∑_{μ=0}^3 k_μ^2)^2` (100% `SO(4)` isotropic). -/
noncomputable def lquD4QuartSym (a : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  -(a ^ 2 / 12) * (∑ μ : Fin 4, (k μ) ^ 2) ^ 2

private theorem lqu_cast_delta (μ ν : Fin 4) :
    (lquDeltaZ μ ν : ℝ) = lquDelta μ ν := by
  unfold lquDeltaZ lquDelta
  by_cases h : μ = ν
  · simp only [h, ↓reduceIte, Int.cast_one]
  · simp only [h, ↓reduceIte, Int.cast_zero]

private theorem lqu_uvD4Root_eq (r : Fin 24) (μ : Fin 4) :
    uvD4Root r μ = lquD4RootZ r μ := by
  revert r μ
  decide

private theorem lqu_d4_tensor2_int_raw :
    ∀ μ ν : Fin 4,
      (∑ r : Fin 24, lquD4RootZ r μ * lquD4RootZ r ν) = 12 * lquDeltaZ μ ν := by
  decide

private theorem lqu_d4_tensor4_int_raw :
    ∀ μ ν ρ σ : Fin 4,
      (∑ r : Fin 24,
          lquD4RootZ r μ * lquD4RootZ r ν * lquD4RootZ r ρ * lquD4RootZ r σ) =
        4 * (lquDeltaZ μ ν * lquDeltaZ ρ σ +
             lquDeltaZ μ ρ * lquDeltaZ ν σ +
             lquDeltaZ μ σ * lquDeltaZ ν ρ) := by
  intro μ
  fin_cases μ <;> decide

private theorem lqu_z4_tensor4_defect_int :
    (∑ i : Fin 8, lquZ4NeighborZ i 0 * lquZ4NeighborZ i 0 *
        lquZ4NeighborZ i 0 * lquZ4NeighborZ i 0) = 2 ∧
    (∑ i : Fin 8, lquZ4NeighborZ i 0 * lquZ4NeighborZ i 0 *
        lquZ4NeighborZ i 1 * lquZ4NeighborZ i 1) = 0 := by
  decide

private theorem lqu_sum_delta_mul (f : Fin 4 → ℝ) (i : Fin 4) :
    (∑ j : Fin 4, lquDelta i j * f j) = f i := by
  rw [Finset.sum_eq_single i]
  · simp [lquDelta]
  · intro j _ hji
    simp [lquDelta, Ne.symm hji]
  · intro h
    exact absurd (Finset.mem_univ i) h

private theorem lqu_d4_tensor2_int (μ ν : Fin 4) :
    (∑ r : Fin 24, uvD4Root r μ * uvD4Root r ν) = 12 * lquDeltaZ μ ν := by
  simp_rw [lqu_uvD4Root_eq]
  exact lqu_d4_tensor2_int_raw μ ν

private theorem lqu_d4_tensor4_int (μ ν ρ σ : Fin 4) :
    (∑ r : Fin 24,
        uvD4Root r μ * uvD4Root r ν * uvD4Root r ρ * uvD4Root r σ) =
      4 * (lquDeltaZ μ ν * lquDeltaZ ρ σ +
           lquDeltaZ μ ρ * lquDeltaZ ν σ +
           lquDeltaZ μ σ * lquDeltaZ ν ρ) := by
  simp_rw [lqu_uvD4Root_eq]
  exact lqu_d4_tensor4_int_raw μ ν ρ σ

private theorem lqu_d4_poly2_real (k : Fin 4 → ℝ) :
    (∑ r : Fin 24, (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 2) =
      12 * ∑ μ : Fin 4, (k μ) ^ 2 := by
  have hExpand : ∀ r : Fin 24,
      (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 2 =
        ∑ μ : Fin 4, ∑ ν : Fin 4,
          ((uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ)) * (k μ * k ν) := by
    intro r
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  simp_rw [hExpand]
  rw [Finset.sum_comm]
  have hSwap2 :
      (∑ μ : Fin 4, ∑ r : Fin 24, ∑ ν : Fin 4,
          ((uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ)) * (k μ * k ν)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4,
        (∑ r : Fin 24, (uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ)) * (k μ * k ν) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => by rw [Finset.sum_mul]
  rw [hSwap2]
  have hT2 : ∀ μ ν : Fin 4,
      (∑ r : Fin 24, (uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ)) = 12 * lquDelta μ ν := by
    intro μ ν
    have hz := congrArg (Int.cast : ℤ → ℝ) (lqu_d4_tensor2_int μ ν)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, lqu_cast_delta] at hz
    exact hz
  simp_rw [hT2]
  have hInner : ∀ μ : Fin 4,
      (∑ ν : Fin 4, (12 * lquDelta μ ν) * (k μ * k ν)) = 12 * (k μ) ^ 2 := by
    intro μ
    have hFac : (∑ ν : Fin 4, (12 * lquDelta μ ν) * (k μ * k ν)) =
        12 * (k μ * ∑ ν : Fin 4, lquDelta μ ν * k ν) := by
      rw [Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun ν _ => by ring
    rw [hFac, lqu_sum_delta_mul k μ]
    ring
  simp_rw [hInner, ← Finset.mul_sum]

private theorem lqu_d4_poly4_real (k : Fin 4 → ℝ) :
    (∑ r : Fin 24, (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 4) =
      12 * (∑ μ : Fin 4, (k μ) ^ 2) ^ 2 := by
  have hSq : ∀ r : Fin 24,
      (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 2 =
        ∑ μ : Fin 4, ∑ ν : Fin 4,
          ((uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ)) * (k μ * k ν) := by
    intro r
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  have hExpand : ∀ r : Fin 24,
      (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 4 =
        ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          ((uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ) *
            (uvD4Root r ρ : ℝ) * (uvD4Root r σ : ℝ)) *
          (k μ * k ν * k ρ * k σ) := by
    intro r
    have h4 : (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 4 =
        ((∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 2) *
        ((∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 2) := by ring
    rw [h4, hSq r, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun σ _ => by ring
  simp_rw [hExpand]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ μ : Fin 4, ∑ r : Fin 24, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          ((uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ) *
            (uvD4Root r ρ : ℝ) * (uvD4Root r σ : ℝ)) *
          (k μ * k ν * k ρ * k σ)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        (∑ r : Fin 24,
          (uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ) *
            (uvD4Root r ρ : ℝ) * (uvD4Root r σ : ℝ)) *
        (k μ * k ν * k ρ * k σ) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun σ _ => by rw [Finset.sum_mul]
  rw [hSwap]
  have hT4 : ∀ μ ν ρ σ : Fin 4,
      (∑ r : Fin 24,
          (uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ) *
            (uvD4Root r ρ : ℝ) * (uvD4Root r σ : ℝ)) =
        4 * (lquDelta μ ν * lquDelta ρ σ +
             lquDelta μ ρ * lquDelta ν σ +
             lquDelta μ σ * lquDelta ν ρ) := by
    intro μ ν ρ σ
    have hz := congrArg (Int.cast : ℤ → ℝ) (lqu_d4_tensor4_int μ ν ρ σ)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat, lqu_cast_delta] at hz
    exact hz
  simp_rw [hT4]
  have hPair : (∑ a : Fin 4, ∑ b : Fin 4, lquDelta a b * (k a * k b)) =
      ∑ a : Fin 4, (k a) ^ 2 := by
    refine Finset.sum_congr rfl fun a _ => ?_
    have hFac : (∑ b : Fin 4, lquDelta a b * (k a * k b)) =
        k a * ∑ b : Fin 4, lquDelta a b * k b := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun b _ => by ring
    rw [hFac, lqu_sum_delta_mul k a, sq]
  have hTerm1 :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        (lquDelta μ ν * lquDelta ρ σ) * (k μ * k ν * k ρ * k σ)) =
      (∑ a : Fin 4, (k a) ^ 2) ^ 2 := by
    have hFactor :
        (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (lquDelta μ ν * lquDelta ρ σ) * (k μ * k ν * k ρ * k σ)) =
        (∑ μ : Fin 4, ∑ ν : Fin 4, lquDelta μ ν * (k μ * k ν)) *
        (∑ ρ : Fin 4, ∑ σ : Fin 4, lquDelta ρ σ * (k ρ * k σ)) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun μ _ => ?_
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun ν _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ρ _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun σ _ => by ring
    rw [hFactor, hPair, sq]
  have hTerm2 :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        (lquDelta μ ρ * lquDelta ν σ) * (k μ * k ν * k ρ * k σ)) =
      (∑ a : Fin 4, (k a) ^ 2) ^ 2 := by
    have hSwapNR :
        (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (lquDelta μ ρ * lquDelta ν σ) * (k μ * k ν * k ρ * k σ)) =
        ∑ μ : Fin 4, ∑ ρ : Fin 4, ∑ ν : Fin 4, ∑ σ : Fin 4,
          (lquDelta μ ρ * lquDelta ν σ) * (k μ * k ρ * k ν * k σ) := by
      refine Finset.sum_congr rfl fun μ _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun ρ _ => Finset.sum_congr rfl fun ν _ =>
        Finset.sum_congr rfl fun σ _ => by ring
    rw [hSwapNR]
    exact hTerm1
  have hTerm3 :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        (lquDelta μ σ * lquDelta ν ρ) * (k μ * k ν * k ρ * k σ)) =
      (∑ a : Fin 4, (k a) ^ 2) ^ 2 := by
    have hSwapNS :
        (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (lquDelta μ σ * lquDelta ν ρ) * (k μ * k ν * k ρ * k σ)) =
        ∑ μ : Fin 4, ∑ σ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4,
          (lquDelta μ σ * lquDelta ν ρ) * (k μ * k σ * k ν * k ρ) := by
      refine Finset.sum_congr rfl fun μ _ => ?_
      have h1 :
          (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
            (lquDelta μ σ * lquDelta ν ρ) * (k μ * k ν * k ρ * k σ)) =
          ∑ ν : Fin 4, ∑ σ : Fin 4, ∑ ρ : Fin 4,
            (lquDelta μ σ * lquDelta ν ρ) * (k μ * k ν * k ρ * k σ) :=
        Finset.sum_congr rfl fun ν _ => Finset.sum_comm
      rw [h1, Finset.sum_comm]
      refine Finset.sum_congr rfl fun σ _ => Finset.sum_congr rfl fun ν _ =>
        Finset.sum_congr rfl fun ρ _ => by ring
    rw [hSwapNS]
    exact hTerm1
  have hSplit :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        4 * (lquDelta μ ν * lquDelta ρ σ +
             lquDelta μ ρ * lquDelta ν σ +
             lquDelta μ σ * lquDelta ν ρ) * (k μ * k ν * k ρ * k σ)) =
      4 * ((∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
              (lquDelta μ ν * lquDelta ρ σ) * (k μ * k ν * k ρ * k σ)) +
           (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
              (lquDelta μ ρ * lquDelta ν σ) * (k μ * k ν * k ρ * k σ)) +
           (∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
              (lquDelta μ σ * lquDelta ν ρ) * (k μ * k ν * k ρ * k σ))) := by
    simp only [Finset.mul_sum, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun μ _ =>
      Finset.sum_congr rfl fun ν _ =>
        Finset.sum_congr rfl fun ρ _ =>
          Finset.sum_congr rfl fun σ _ => by ring
  rw [hSplit, hTerm1, hTerm2, hTerm3]
  ring

/-- Headline 1 (`U3`, 4D Euclidean `D_4` `O(k^6 a^4)` Dispersion Isotropy):
    Proves 4D Euclidean `D_4` dispersion isotropy through `O(k^4 a^2)` (contrasted with Headline 6's
    single-slice discrete synchronous-beat Lorentz obstruction):
    1. Exact 4D Euclidean `D_4` 24-root 2nd-moment isotropic tensor identity:
       `∑_{r ∈ D_4} r_μ r_ν = 12 δ_{μν}` (over `ℤ` and `ℝ`).
    2. Exact 4D Euclidean `D_4` 24-root 4th-moment isotropic tensor identity:
       `∑_{r ∈ D_4} r_μ r_ν r_ρ r_σ = 4 (δ_{μν} δ_{ρσ} + δ_{μρ} δ_{νσ} + δ_{μσ} δ_{νρ})`.
    3. Exact 4D `SO(4)` polynomial isotropy of both `O(k^2)` (`= 12 |k|^2`) and `O(k^4)` (`= 12 |k|^4`)
       sums, and unconditional real-analytic 4D Euclidean `O(k^6 a^4)` dispersion remainder bound
       `0 ≤ L_{D_4}(a; k) - (|k|^2 - (a^2 / 12) |k|^4) ≤ (a^4 / 4320) ∑ (r · k)^6` for ALL
       `a > 0` and ALL `k : Fin 4 → ℝ`.
    4. Sharp contrast with hypercubic `ℤ^4`: `ℤ^4` breaks 4th-moment isotropy (`∑ e_0^4 = 2`,
       `∑ e_0^2 e_1^2 = 0`), leaving a nonzero `O(k^4 a^2)` directional splitting
       `Q_{ℤ^4}(a; (q/√2, q/√2, 0, 0)) - Q_{ℤ^4}(a; (q, 0, 0, 0)) = (a^2 / 24) q^4 > 0`, whereas
       4D Euclidean `D_4`'s `O(k^4 a^2)` splitting vanishes identically (`= 0`) and its leading
       anisotropy sits strictly at `O(k^6 a^4)` (`144 ≠ 12 * 8`). -/
theorem thm_lqu_coherent_wf4_foliation_dispersion_o6 :
    (∀ μ ν : Fin 4,
      (∑ r : Fin 24, uvD4Root r μ * uvD4Root r ν) = 12 * lquDeltaZ μ ν) ∧
    (∀ μ ν ρ σ : Fin 4,
      (∑ r : Fin 24,
          uvD4Root r μ * uvD4Root r ν * uvD4Root r ρ * uvD4Root r σ) =
        4 * (lquDeltaZ μ ν * lquDeltaZ ρ σ +
             lquDeltaZ μ ρ * lquDeltaZ ν σ +
             lquDeltaZ μ σ * lquDeltaZ ν ρ)) ∧
    (∀ k : Fin 4 → ℝ,
      (∑ r : Fin 24, (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 2) =
        12 * ∑ μ : Fin 4, (k μ) ^ 2 ∧
      (∑ r : Fin 24, (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 4) =
        12 * (∑ μ : Fin 4, (k μ) ^ 2) ^ 2) ∧
    (∀ (a : ℝ) (k : Fin 4 → ℝ), 0 < a →
      let k2 := ∑ μ : Fin 4, (k μ) ^ 2
      0 ≤ lquD4Lap a k - (k2 - (a ^ 2 / 12) * k2 ^ 2) ∧
      lquD4Lap a k - (k2 - (a ^ 2 / 12) * k2 ^ 2) ≤
        (a ^ 4 / 4320) * ∑ r : Fin 24, (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 6) ∧
    (((∑ i : Fin 8, lquZ4NeighborZ i 0 * lquZ4NeighborZ i 0 *
          lquZ4NeighborZ i 0 * lquZ4NeighborZ i 0) = 2 ∧
      (∑ i : Fin 8, lquZ4NeighborZ i 0 * lquZ4NeighborZ i 0 *
          lquZ4NeighborZ i 1 * lquZ4NeighborZ i 1) = 0) ∧
      (∀ (a q : ℝ), 0 < a → q ≠ 0 →
        let kAxis : Fin 4 → ℝ := ![q, 0, 0, 0]
        let kDiag : Fin 4 → ℝ := ![q / Real.sqrt 2, q / Real.sqrt 2, 0, 0]
        lquD4QuartSym a kDiag - lquD4QuartSym a kAxis = 0 ∧
        lquZ4QuartSym a kDiag - lquZ4QuartSym a kAxis = (a ^ 2 / 24) * q ^ 4 ∧
        0 < lquZ4QuartSym a kDiag - lquZ4QuartSym a kAxis) ∧
      ((∑ r : Fin 24, (uvD4Root r 0) ^ 6) = 12 ∧
        (∑ r : Fin 24, (uvD4Root r 0 + uvD4Root r 1) ^ 6) = 144 ∧
        (144 : ℤ) ≠ 12 * 8)) := by
  refine ⟨lqu_d4_tensor2_int, lqu_d4_tensor4_int,
    fun k => ⟨lqu_d4_poly2_real k, lqu_d4_poly4_real k⟩, ?_,
    ⟨lqu_z4_tensor4_defect_int, ?_,
      ⟨Vibe.LorentzYMUnimodularCC.thm_lyc_euclidean_os_wick_isotropic_dispersion.2.2.2.2.1,
       Vibe.LorentzYMUnimodularCC.thm_lyc_euclidean_os_wick_isotropic_dispersion.2.2.2.2.2.1,
       Vibe.LorentzYMUnimodularCC.thm_lyc_euclidean_os_wick_isotropic_dispersion.2.2.2.2.2.2.1⟩⟩⟩
  · intro a k ha
    dsimp only
    have ha2Pos : 0 < a ^ 2 := pow_pos ha 2
    have ha2Ne : a ^ 2 ≠ 0 := ne_of_gt ha2Pos
    have hBase := Vibe.LorentzYMUnimodularCC.thm_lyc_euclidean_os_wick_isotropic_dispersion.2.2.1 (fun μ => a * k μ)
    dsimp only at hBase
    set k2 := ∑ μ : Fin 4, (k μ) ^ 2
    have hp2 : (a * k 0) ^ 2 + (a * k 1) ^ 2 + (a * k 2) ^ 2 + (a * k 3) ^ 2 = a ^ 2 * k2 := by
      dsimp only [k2]
      rw [Fin.sum_univ_four]
      ring
    have hSum6 :
        (∑ r : Fin 24, (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * (a * k μ)) ^ 6) =
          a ^ 6 * ∑ r : Fin 24, (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 6 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun r _ => ?_
      have hDot : (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * (a * k μ)) =
          a * ∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun μ _ => by ring
      rw [hDot, mul_pow]
    rw [hp2, hSum6] at hBase
    have hDivEq :
        lquD4Lap a k - (k2 - (a ^ 2 / 12) * k2 ^ 2) =
          (Vibe.LorentzYMUnimodularCC.frD4LaplacianR (fun μ => a * k μ) -
            (a ^ 2 * k2 - (1 / 12 : ℝ) * (a ^ 2 * k2) ^ 2)) / a ^ 2 := by
      unfold lquD4Lap
      rw [sub_div]
      congr 1
      rw [eq_div_iff ha2Ne]
      ring
    rw [hDivEq]
    constructor
    · exact div_nonneg hBase.1 (le_of_lt ha2Pos)
    · rw [div_le_iff₀ ha2Pos]
      have hRhs :
          (a ^ 4 / 4320) * (∑ r : Fin 24, (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 6) * a ^ 2 =
            (1 / 4320 : ℝ) * (a ^ 6 * ∑ r : Fin 24, (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * k μ) ^ 6) := by
        ring
      rw [hRhs]
      exact hBase.2
  · intro a q ha hq
    dsimp only
    have hSqrt2Sq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hSqrt2Pow4 : (Real.sqrt 2) ^ 4 = 4 := by
      calc (Real.sqrt 2) ^ 4 = ((Real.sqrt 2) ^ 2) ^ 2 := by ring
      _ = 2 ^ 2 := by rw [hSqrt2Sq]
      _ = 4 := by norm_num
    have hD4Axis : lquD4QuartSym a ![q, 0, 0, 0] = -(a ^ 2 / 12) * q ^ 4 := by
      unfold lquD4QuartSym
      rw [Fin.sum_univ_four]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      ring
    have hD4Diag : lquD4QuartSym a ![q / Real.sqrt 2, q / Real.sqrt 2, 0, 0] =
        -(a ^ 2 / 12) * q ^ 4 := by
      unfold lquD4QuartSym
      rw [Fin.sum_univ_four]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      rw [div_pow, hSqrt2Sq]
      ring
    have hZ4Axis : lquZ4QuartSym a ![q, 0, 0, 0] = -(a ^ 2 / 12) * q ^ 4 := by
      unfold lquZ4QuartSym
      rw [Fin.sum_univ_four]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      ring
    have hZ4Diag : lquZ4QuartSym a ![q / Real.sqrt 2, q / Real.sqrt 2, 0, 0] =
        -(a ^ 2 / 24) * q ^ 4 := by
      unfold lquZ4QuartSym
      rw [Fin.sum_univ_four]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      rw [div_pow, hSqrt2Pow4]
      ring
    have hDiffZ4 :
        lquZ4QuartSym a ![q / Real.sqrt 2, q / Real.sqrt 2, 0, 0] -
          lquZ4QuartSym a ![q, 0, 0, 0] = (a ^ 2 / 24) * q ^ 4 := by
      rw [hZ4Diag, hZ4Axis]
      ring
    have hq4Pos : 0 < q ^ 4 := by
      have hq2 : 0 < q ^ 2 := sq_pos_of_ne_zero hq
      have hEq : q ^ 4 = (q ^ 2) ^ 2 := by ring
      rw [hEq]
      exact pow_pos hq2 2
    refine ⟨by rw [hD4Diag, hD4Axis]; ring, hDiffZ4, ?_⟩
    rw [hDiffZ4]
    have ha2 : 0 < a ^ 2 := pow_pos ha 2
    positivity


/-! ## Section 2: Continuum Target `4 × 4` Minkowski `so(3,1)` Closure & Rapidity Composition -/

/-- Integer entries of the `4 × 4` Minkowski metric `η = diag(-1, 1, 1, 1)`. -/
def lquEtaZ (i j : Fin 4) : ℤ :=
  match i.val, j.val with
  | 0, 0 => -1
  | 1, 1 => 1
  | 2, 2 => 1
  | 3, 3 => 1
  | _, _ => 0

/-- `4 × 4` Minkowski metric `η = diag(-1, 1, 1, 1)` over `ℝ`. -/
def lquEta : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 => (lquEtaZ i j : ℝ)

/-- Matrix commutator `[A, B] = A * B - B * A`. -/
def lquComm {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin n) (Fin n) ℝ :=
  A * B - B * A

/-- Integer entries of the `so(3,1)` spatial rotation generators `J_1, J_2, J_3`. -/
def lquRotGenZ (axis : Fin 3) (i j : Fin 4) : ℤ :=
  match axis.val, i.val, j.val with
  | 0, 2, 3 => -1 | 0, 3, 2 => 1
  | 1, 3, 1 => -1 | 1, 1, 3 => 1
  | 2, 1, 2 => -1 | 2, 2, 1 => 1
  | _, _, _ => 0

/-- Spatial rotation generators `J_1, J_2, J_3` in the 4-vector representation of `so(3,1)`. -/
def lquRotGen (axis : Fin 3) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 => (lquRotGenZ axis i j : ℝ)

/-- Integer entries of the `so(3,1)` Lorentz boost generators `K_1, K_2, K_3`. -/
def lquBoostGenZ (axis : Fin 3) (i j : Fin 4) : ℤ :=
  match axis.val, i.val, j.val with
  | 0, 0, 1 => 1 | 0, 1, 0 => 1
  | 1, 0, 2 => 1 | 1, 2, 0 => 1
  | 2, 0, 3 => 1 | 2, 3, 0 => 1
  | _, _, _ => 0

/-- Lorentz boost generators `K_1, K_2, K_3` in the 4-vector representation of `so(3,1)`. -/
def lquBoostGen (axis : Fin 3) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 => (lquBoostGenZ axis i j : ℝ)

/-- Exponential definition of hyperbolic cosine `cosh(η) = (e^η + e^{-η}) / 2`. -/
noncomputable def lquCosh (η : ℝ) : ℝ :=
  (Real.exp η + Real.exp (-η)) / 2

/-- Exponential definition of hyperbolic sine `sinh(η) = (e^η - e^{-η}) / 2`. -/
noncomputable def lquSinh (η : ℝ) : ℝ :=
  (Real.exp η - Real.exp (-η)) / 2

/-- Parameterized 3+1D Lorentz boost matrix `Λ_dir(u, ch, sh)` along spatial unit vector `u`. -/
def lquBoostDir (u : Fin 3 → ℝ) (ch sh : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 =>
    match i.val, j.val with
    | 0, 0 => ch
    | 0, 1 => -sh * u 0
    | 0, 2 => -sh * u 1
    | 0, 3 => -sh * u 2
    | 1, 0 => -sh * u 0
    | 2, 0 => -sh * u 1
    | 3, 0 => -sh * u 2
    | 1, 1 => 1 + (ch - 1) * u 0 * u 0
    | 1, 2 => (ch - 1) * u 0 * u 1
    | 1, 3 => (ch - 1) * u 0 * u 2
    | 2, 1 => (ch - 1) * u 1 * u 0
    | 2, 2 => 1 + (ch - 1) * u 1 * u 1
    | 2, 3 => (ch - 1) * u 1 * u 2
    | 3, 1 => (ch - 1) * u 2 * u 0
    | 3, 2 => (ch - 1) * u 2 * u 1
    | _, _ => 1 + (ch - 1) * u 2 * u 2

/-- Continuous rapidity Lorentz boost `Λ(u, η) = Λ_dir(u, cosh η, sinh η)` along spatial unit
    vector `u : Fin 3 → ℝ`. -/
noncomputable def lquBoostRapidity (u : Fin 3 → ℝ) (η : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  lquBoostDir u (lquCosh η) (lquSinh η)

private def lquCommZ (A B : Fin 4 → Fin 4 → ℤ) (i j : Fin 4) : ℤ :=
  (∑ k : Fin 4, A i k * B k j) - (∑ k : Fin 4, B i k * A k j)

private def lquSkewZ (A B : Fin 4 → Fin 4 → ℤ) (i j : Fin 4) : ℤ :=
  (∑ k : Fin 4, A k i * B k j) + (∑ k : Fin 4, B i k * A k j)

private theorem lqu_comm_eq_of_int
    (A B C : Matrix (Fin 4) (Fin 4) ℝ)
    (AZ BZ CZ : Fin 4 → Fin 4 → ℤ)
    (hA : ∀ i j, A i j = (AZ i j : ℝ))
    (hB : ∀ i j, B i j = (BZ i j : ℝ))
    (hC : ∀ i j, C i j = (CZ i j : ℝ))
    (hZ : ∀ i j, lquCommZ AZ BZ i j = CZ i j) :
    lquComm A B = C := by
  ext i j
  simp only [lquComm, Matrix.sub_apply, Matrix.mul_apply, hA, hB, hC]
  have hz := congrArg (Int.cast : ℤ → ℝ) (hZ i j)
  simp only [lquCommZ, Int.cast_sub, Int.cast_sum, Int.cast_mul] at hz
  exact hz

private theorem lqu_skew_eq_zero_of_int
    (A B : Matrix (Fin 4) (Fin 4) ℝ)
    (AZ BZ : Fin 4 → Fin 4 → ℤ)
    (hA : ∀ i j, A i j = (AZ i j : ℝ))
    (hB : ∀ i j, B i j = (BZ i j : ℝ))
    (hZ : ∀ i j, lquSkewZ AZ BZ i j = 0) :
    Aᵀ * B + B * A = 0 := by
  ext i j
  simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.transpose_apply, Matrix.zero_apply, hA, hB]
  have hz := congrArg (Int.cast : ℤ → ℝ) (hZ i j)
  simp only [lquSkewZ, Int.cast_add, Int.cast_sum, Int.cast_mul, Int.cast_zero] at hz
  exact hz

private theorem lqu_so31_int :
    (∀ i j : Fin 4, lquCommZ (lquBoostGenZ 0) (lquBoostGenZ 1) i j = -lquRotGenZ 2 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquBoostGenZ 1) (lquBoostGenZ 2) i j = -lquRotGenZ 0 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquBoostGenZ 2) (lquBoostGenZ 0) i j = -lquRotGenZ 1 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquRotGenZ 0) (lquRotGenZ 1) i j = lquRotGenZ 2 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquRotGenZ 1) (lquRotGenZ 2) i j = lquRotGenZ 0 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquRotGenZ 2) (lquRotGenZ 0) i j = lquRotGenZ 1 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquRotGenZ 0) (lquBoostGenZ 1) i j = lquBoostGenZ 2 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquRotGenZ 1) (lquBoostGenZ 2) i j = lquBoostGenZ 0 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquRotGenZ 2) (lquBoostGenZ 0) i j = lquBoostGenZ 1 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquRotGenZ 1) (lquBoostGenZ 0) i j = -lquBoostGenZ 2 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquRotGenZ 2) (lquBoostGenZ 1) i j = -lquBoostGenZ 0 i j) ∧
    (∀ i j : Fin 4, lquCommZ (lquRotGenZ 0) (lquBoostGenZ 2) i j = -lquBoostGenZ 1 i j) ∧
    (∀ (a : Fin 3) (i j : Fin 4), lquCommZ (lquRotGenZ a) (lquBoostGenZ a) i j = 0) ∧
    (∀ (a : Fin 3) (i j : Fin 4),
      lquSkewZ (lquRotGenZ a) lquEtaZ i j = 0 ∧ lquSkewZ (lquBoostGenZ a) lquEtaZ i j = 0) := by
  decide

private theorem lqu_cosh_sq_sub_sinh_sq (η : ℝ) :
    lquCosh η ^ 2 - lquSinh η ^ 2 = 1 := by
  unfold lquCosh lquSinh
  have hProd : Real.exp η * Real.exp (-η) = 1 := by
    rw [← Real.exp_add, add_neg_cancel, Real.exp_zero]
  linear_combination hProd

private theorem lqu_cosh_add (η1 η2 : ℝ) :
    lquCosh (η1 + η2) = lquCosh η1 * lquCosh η2 + lquSinh η1 * lquSinh η2 := by
  unfold lquCosh lquSinh
  have hNeg : -(η1 + η2) = -η1 + -η2 := by ring
  rw [Real.exp_add, hNeg, Real.exp_add]
  ring

private theorem lqu_sinh_add (η1 η2 : ℝ) :
    lquSinh (η1 + η2) = lquSinh η1 * lquCosh η2 + lquCosh η1 * lquSinh η2 := by
  unfold lquCosh lquSinh
  have hNeg : -(η1 + η2) = -η1 + -η2 := by ring
  rw [Real.exp_add, hNeg, Real.exp_add]
  ring

private theorem lqu_cosh_zero : lquCosh 0 = 1 := by
  unfold lquCosh
  rw [neg_zero, Real.exp_zero]
  norm_num

private theorem lqu_sinh_zero : lquSinh 0 = 0 := by
  unfold lquSinh
  rw [neg_zero, Real.exp_zero]
  norm_num

private theorem lqu_boostDir_eta (u : Fin 3 → ℝ) (ch sh : ℝ)
    (hU : u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1) (hH : ch ^ 2 - sh ^ 2 = 1) :
    (lquBoostDir u ch sh)ᵀ * lquEta * lquBoostDir u ch sh = lquEta := by
  ext i j
  simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;> simp [lquBoostDir, lquEta, lquEtaZ]
  · linear_combination sh ^ 2 * hU - hH
  · linear_combination (-sh * (ch - 1) * u 0) * hU
  · linear_combination (-sh * (ch - 1) * u 1) * hU
  · linear_combination (-sh * (ch - 1) * u 2) * hU
  · linear_combination (-sh * (ch - 1) * u 0) * hU
  · linear_combination ((ch - 1) ^ 2 * u 0 ^ 2) * hU + (u 0 ^ 2) * hH
  · linear_combination ((ch - 1) ^ 2 * u 0 * u 1) * hU + (u 0 * u 1) * hH
  · linear_combination ((ch - 1) ^ 2 * u 0 * u 2) * hU + (u 0 * u 2) * hH
  · linear_combination (-sh * (ch - 1) * u 1) * hU
  · linear_combination ((ch - 1) ^ 2 * u 1 * u 0) * hU + (u 1 * u 0) * hH
  · linear_combination ((ch - 1) ^ 2 * u 1 ^ 2) * hU + (u 1 ^ 2) * hH
  · linear_combination ((ch - 1) ^ 2 * u 1 * u 2) * hU + (u 1 * u 2) * hH
  · linear_combination (-sh * (ch - 1) * u 2) * hU
  · linear_combination ((ch - 1) ^ 2 * u 2 * u 0) * hU + (u 2 * u 0) * hH
  · linear_combination ((ch - 1) ^ 2 * u 2 * u 1) * hU + (u 2 * u 1) * hH
  · linear_combination ((ch - 1) ^ 2 * u 2 ^ 2) * hU + (u 2 ^ 2) * hH

private theorem lqu_boostDir_compose (u : Fin 3 → ℝ) (ch1 sh1 ch2 sh2 : ℝ)
    (hU : u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1) :
    lquBoostDir u ch1 sh1 * lquBoostDir u ch2 sh2 =
      lquBoostDir u (ch1 * ch2 + sh1 * sh2) (sh1 * ch2 + ch1 * sh2) := by
  ext i j
  simp only [Matrix.mul_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;> simp [lquBoostDir]
  · linear_combination (sh1 * sh2) * hU
  · linear_combination (-sh1 * (ch2 - 1) * u 0) * hU
  · linear_combination (-sh1 * (ch2 - 1) * u 1) * hU
  · linear_combination (-sh1 * (ch2 - 1) * u 2) * hU
  · linear_combination (-sh2 * (ch1 - 1) * u 0) * hU
  · linear_combination ((ch1 - 1) * (ch2 - 1) * u 0 ^ 2) * hU
  · linear_combination ((ch1 - 1) * (ch2 - 1) * u 0 * u 1) * hU
  · linear_combination ((ch1 - 1) * (ch2 - 1) * u 0 * u 2) * hU
  · linear_combination (-sh2 * (ch1 - 1) * u 1) * hU
  · linear_combination ((ch1 - 1) * (ch2 - 1) * u 1 * u 0) * hU
  · linear_combination ((ch1 - 1) * (ch2 - 1) * u 1 ^ 2) * hU
  · linear_combination ((ch1 - 1) * (ch2 - 1) * u 1 * u 2) * hU
  · linear_combination (-sh2 * (ch1 - 1) * u 2) * hU
  · linear_combination ((ch1 - 1) * (ch2 - 1) * u 2 * u 0) * hU
  · linear_combination ((ch1 - 1) * (ch2 - 1) * u 2 * u 1) * hU
  · linear_combination ((ch1 - 1) * (ch2 - 1) * u 2 ^ 2) * hU

private theorem lqu_boostDir_one (u : Fin 3 → ℝ) :
    lquBoostDir u 1 0 = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [lquBoostDir]

private theorem lqu_boost_rapidity_eta (u : Fin 3 → ℝ) (η : ℝ)
    (hU : u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1) :
    (lquBoostRapidity u η)ᵀ * lquEta * lquBoostRapidity u η = lquEta :=
  lqu_boostDir_eta u (lquCosh η) (lquSinh η) hU (lqu_cosh_sq_sub_sinh_sq η)

private theorem lqu_boost_rapidity_compose (u : Fin 3 → ℝ) (η1 η2 : ℝ)
    (hU : u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1) :
    lquBoostRapidity u η1 * lquBoostRapidity u η2 = lquBoostRapidity u (η1 + η2) := by
  unfold lquBoostRapidity
  rw [lqu_boostDir_compose u (lquCosh η1) (lquSinh η1) (lquCosh η2) (lquSinh η2) hU,
    ← lqu_cosh_add η1 η2, ← lqu_sinh_add η1 η2]

private theorem lqu_boost_rapidity_zero (u : Fin 3 → ℝ) :
    lquBoostRapidity u 0 = 1 := by
  unfold lquBoostRapidity
  rw [lqu_cosh_zero, lqu_sinh_zero]
  exact lqu_boostDir_one u

/-- Headline 2 (`U3`, Continuum Target `so(3,1)` Commutator Closure & Rapidity Group Structure):
    Formalizes the exact continuum target `so(3,1)` Lie-algebra and continuous rapidity boost group
    structure over `ℝ`, serving as the continuum symmetry benchmark alongside Headline 6's discrete
    synchronous-beat Lorentz obstruction (`Λ(η) e_0 ≠ e_0` for `η ≠ 0`):
    1. Exact `4 × 4` Minkowski metric preservation `G^T η + η G = 0` for all rotation and boost
       generators `J_a, K_a` (`a ∈ Fin 3`).
    2. Exact `so(3,1)` commutator closure: `[K_i, K_j] = -ε_{ijk} J_k`,
       `[J_i, J_j] = ε_{ijk} J_k`, `[J_i, K_j] = ε_{ijk} K_k`, and `[J_i, K_i] = 0`.
    3. Exact finite Minkowski metric preservation `Λ(u, η)^T η Λ(u, η) = η`, identity
       `Λ(u, 0) = 1`, inverse `Λ(u, η) Λ(u, -η) = 1`, and continuous rapidity group composition
       `Λ(u, η_1) Λ(u, η_2) = Λ(u, η_1 + η_2)` over `ℝ` along every spatial unit direction `u`. -/
theorem thm_lqu_minkowski_boost_commutator_closure :
    (∀ a : Fin 3,
      (lquRotGen a)ᵀ * lquEta + lquEta * lquRotGen a = 0 ∧
      (lquBoostGen a)ᵀ * lquEta + lquEta * lquBoostGen a = 0) ∧
    (lquComm (lquBoostGen 0) (lquBoostGen 1) = -lquRotGen 2 ∧
      lquComm (lquBoostGen 1) (lquBoostGen 2) = -lquRotGen 0 ∧
      lquComm (lquBoostGen 2) (lquBoostGen 0) = -lquRotGen 1 ∧
      lquComm (lquRotGen 0) (lquRotGen 1) = lquRotGen 2 ∧
      lquComm (lquRotGen 1) (lquRotGen 2) = lquRotGen 0 ∧
      lquComm (lquRotGen 2) (lquRotGen 0) = lquRotGen 1 ∧
      lquComm (lquRotGen 0) (lquBoostGen 1) = lquBoostGen 2 ∧
      lquComm (lquRotGen 1) (lquBoostGen 2) = lquBoostGen 0 ∧
      lquComm (lquRotGen 2) (lquBoostGen 0) = lquBoostGen 1 ∧
      lquComm (lquRotGen 1) (lquBoostGen 0) = -lquBoostGen 2 ∧
      lquComm (lquRotGen 2) (lquBoostGen 1) = -lquBoostGen 0 ∧
      lquComm (lquRotGen 0) (lquBoostGen 2) = -lquBoostGen 1 ∧
      (∀ a : Fin 3, lquComm (lquRotGen a) (lquBoostGen a) = 0)) ∧
    (∀ (u : Fin 3 → ℝ) (η1 η2 : ℝ),
      u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1 →
      (lquBoostRapidity u η1)ᵀ * lquEta * lquBoostRapidity u η1 = lquEta ∧
      lquBoostRapidity u η1 * lquBoostRapidity u η2 = lquBoostRapidity u (η1 + η2) ∧
      lquBoostRapidity u 0 = 1 ∧
      lquBoostRapidity u η1 * lquBoostRapidity u (-η1) = 1) := by
  have hB : ∀ a i j, lquBoostGen a i j = (lquBoostGenZ a i j : ℝ) :=
    fun a i j => by simp only [lquBoostGen, Matrix.of_apply]
  have hR : ∀ a i j, lquRotGen a i j = (lquRotGenZ a i j : ℝ) :=
    fun a i j => by simp only [lquRotGen, Matrix.of_apply]
  have hNR : ∀ a i j, (-lquRotGen a) i j = ((-lquRotGenZ a i j : ℤ) : ℝ) :=
    fun a i j => by simp only [Matrix.neg_apply, lquRotGen, Matrix.of_apply, Int.cast_neg]
  have hNB : ∀ a i j, (-lquBoostGen a) i j = ((-lquBoostGenZ a i j : ℤ) : ℝ) :=
    fun a i j => by simp only [Matrix.neg_apply, lquBoostGen, Matrix.of_apply, Int.cast_neg]
  have hE : ∀ i j, lquEta i j = (lquEtaZ i j : ℝ) :=
    fun i j => by simp only [lquEta, Matrix.of_apply]
  have h0 : ∀ i j, (0 : Matrix (Fin 4) (Fin 4) ℝ) i j = ((0 : ℤ) : ℝ) :=
    fun i j => by simp only [Matrix.zero_apply, Int.cast_zero]
  rcases lqu_so31_int with
    ⟨hK01, hK12, hK20, hJ01, hJ12, hJ20, hJK01, hJK12, hJK20, hJK10, hJK21, hJK02, hJKdiag, hSkew⟩
  refine ⟨fun a => ⟨
      lqu_skew_eq_zero_of_int _ _ (lquRotGenZ a) lquEtaZ (hR a) hE (fun i j => (hSkew a i j).1),
      lqu_skew_eq_zero_of_int _ _ (lquBoostGenZ a) lquEtaZ (hB a) hE (fun i j => (hSkew a i j).2)⟩,
    ⟨lqu_comm_eq_of_int _ _ _ (lquBoostGenZ 0) (lquBoostGenZ 1) (fun i j => -lquRotGenZ 2 i j)
      (hB 0) (hB 1) (hNR 2) hK01,
     lqu_comm_eq_of_int _ _ _ (lquBoostGenZ 1) (lquBoostGenZ 2) (fun i j => -lquRotGenZ 0 i j)
      (hB 1) (hB 2) (hNR 0) hK12,
     lqu_comm_eq_of_int _ _ _ (lquBoostGenZ 2) (lquBoostGenZ 0) (fun i j => -lquRotGenZ 1 i j)
      (hB 2) (hB 0) (hNR 1) hK20,
     lqu_comm_eq_of_int _ _ _ (lquRotGenZ 0) (lquRotGenZ 1) (lquRotGenZ 2)
      (hR 0) (hR 1) (hR 2) hJ01,
     lqu_comm_eq_of_int _ _ _ (lquRotGenZ 1) (lquRotGenZ 2) (lquRotGenZ 0)
      (hR 1) (hR 2) (hR 0) hJ12,
     lqu_comm_eq_of_int _ _ _ (lquRotGenZ 2) (lquRotGenZ 0) (lquRotGenZ 1)
      (hR 2) (hR 0) (hR 1) hJ20,
     lqu_comm_eq_of_int _ _ _ (lquRotGenZ 0) (lquBoostGenZ 1) (lquBoostGenZ 2)
      (hR 0) (hB 1) (hB 2) hJK01,
     lqu_comm_eq_of_int _ _ _ (lquRotGenZ 1) (lquBoostGenZ 2) (lquBoostGenZ 0)
      (hR 1) (hB 2) (hB 0) hJK12,
     lqu_comm_eq_of_int _ _ _ (lquRotGenZ 2) (lquBoostGenZ 0) (lquBoostGenZ 1)
      (hR 2) (hB 0) (hB 1) hJK20,
     lqu_comm_eq_of_int _ _ _ (lquRotGenZ 1) (lquBoostGenZ 0) (fun i j => -lquBoostGenZ 2 i j)
      (hR 1) (hB 0) (hNB 2) hJK10,
     lqu_comm_eq_of_int _ _ _ (lquRotGenZ 2) (lquBoostGenZ 1) (fun i j => -lquBoostGenZ 0 i j)
      (hR 2) (hB 1) (hNB 0) hJK21,
     lqu_comm_eq_of_int _ _ _ (lquRotGenZ 0) (lquBoostGenZ 2) (fun i j => -lquBoostGenZ 1 i j)
      (hR 0) (hB 2) (hNB 1) hJK02,
     fun a => lqu_comm_eq_of_int _ _ _ (lquRotGenZ a) (lquBoostGenZ a) (fun _ _ => 0)
      (hR a) (hB a) h0 (hJKdiag a)⟩,
    ?_⟩
  intro u η1 η2 hU
  refine ⟨lqu_boost_rapidity_eta u η1 hU, lqu_boost_rapidity_compose u η1 η2 hU,
    lqu_boost_rapidity_zero u, ?_⟩
  rw [lqu_boost_rapidity_compose u η1 (-η1) hU, add_neg_cancel, lqu_boost_rapidity_zero u]


/-! ## Section 3: Algebraic Hartree/RPA Positivity & Conditional `{3,4,3,4}` `ℓ^2`-Shell Decay Amplification (`Key 6`) -/

/-- Self-consistent interacting `φ^4` Hartree / Schwinger-Dyson effective squared mass
    `m_eff^2 = m_0^2 + (λ / 2) ⟨φ^2⟩`. -/
noncomputable def lquPhi4EffMassSq (m0Sq lam phi2 : ℝ) : ℝ :=
  m0Sq + (lam / 2) * phi2

/-- RPA bubble-chain connected 4-point vertex `Γ_4,eff = -λ / (1 + (λ / 2) B)`. -/
noncomputable def lquPhi4RpaVertex (lam B : ℝ) : ℝ :=
  -lam / (1 + (lam / 2) * B)

/-- Geometric hyperbolic screening mass shift `m_hyp,0 = ln(18) / 2` induced by `{3,4,3,4}`
    exponential spherical shell growth `|∂B_r| ≥ 18^r`. -/
noncomputable def lquHypScreeningMass : ℝ :=
  Real.log 18 / 2

private theorem lqu_ballShell_ge_24_pow18 : ∀ r : ℕ, ballShell (r + 1) ≥ 24 * 18 ^ r := by
  intro r
  induction r with
  | zero =>
    have h1 := thm_foata_exact_initial_values.1.2.1
    change ballShell 1 ≥ 24 * 1
    omega
  | succ k ih =>
    have hStep := (thm_cusp_and_ball_growth_rate_bounds.2.1 (k + 1) (by omega)).1
    change 1827 * ballShell (k + 1) ≤ 100 * ballShell (k + 2) at hStep
    have hGe18 : ballShell (k + 2) ≥ 18 * ballShell (k + 1) := by omega
    rw [Nat.pow_succ]
    have hMul : 18 * (24 * 18 ^ k) = 24 * (18 ^ k * 18) := by ring
    change ballShell (k + 2) ≥ 24 * (18 ^ k * 18)
    omega

private theorem lqu_ballShell_ge_pow18 : ∀ r : ℕ, ballShell r ≥ 18 ^ r := by
  intro r
  cases r with
  | zero =>
    have h0 := thm_foata_exact_initial_values.1.1
    change ballShell 0 ≥ 1
    omega
  | succ k =>
    have h := lqu_ballShell_ge_24_pow18 k
    rw [Nat.pow_succ]
    omega

private theorem lqu_exp_nat_mul_eq_pow (x : ℝ) (r : ℕ) :
    Real.exp ((r : ℝ) * x) = (Real.exp x) ^ r := by
  induction r with
  | zero =>
    simp [Real.exp_zero]
  | succ k ih =>
    push_cast
    rw [add_mul, one_mul, Real.exp_add, pow_succ, ih]

private theorem lqu_exp_le_of_le {x y : ℝ} (h : x ≤ y) : Real.exp x ≤ Real.exp y := by
  rcases lt_or_eq_of_le h with hlt | heq
  · exact le_of_lt (Real.exp_lt_exp.mpr hlt)
  · rw [heq]

private theorem lqu_pow4_lt_pow18 : ∀ r : ℕ, 1 ≤ r → r ^ 4 < 18 ^ r := by
  intro r hr
  obtain ⟨k, rfl⟩ := Nat.exists_eq_add_of_le hr
  induction k with
  | zero =>
    decide
  | succ m ih =>
    have hPrev : (1 + m) ^ 4 < 18 ^ (1 + m) := ih (by omega)
    have hStep : (1 + (m + 1)) ^ 4 ≤ 16 * (1 + m) ^ 4 := by
      have h2 : 1 + (m + 1) ≤ 2 * (1 + m) := by omega
      have hP4 : (1 + (m + 1)) ^ 4 ≤ (2 * (1 + m)) ^ 4 := Nat.pow_le_pow_left h2 4
      have hEq : (2 * (1 + m)) ^ 4 = 16 * (1 + m) ^ 4 := by ring
      omega
    have hPow : 18 ^ (1 + (m + 1)) = 18 * 18 ^ (1 + m) := by
      rw [show 1 + (m + 1) = (1 + m) + 1 by omega, Nat.pow_succ]
      ring
    omega

private theorem lqu_pow5_le_pow18_ge2 : ∀ r : ℕ, 2 ≤ r → r ^ 5 ≤ 18 ^ r := by
  intro r hr
  obtain ⟨k, rfl⟩ := Nat.exists_eq_add_of_le hr
  induction k with
  | zero =>
    decide
  | succ m ih =>
    have hPrev : (2 + m) ^ 5 ≤ 18 ^ (2 + m) := ih (by omega)
    have hLin : 2 * (2 + (m + 1)) ≤ 3 * (2 + m) := by omega
    have hP5 : (2 * (2 + (m + 1))) ^ 5 ≤ (3 * (2 + m)) ^ 5 := Nat.pow_le_pow_left hLin 5
    have hL : (2 * (2 + (m + 1))) ^ 5 = 32 * (2 + (m + 1)) ^ 5 := by ring
    have hR : (3 * (2 + m)) ^ 5 = 243 * (2 + m) ^ 5 := by ring
    have hStep : (2 + (m + 1)) ^ 5 ≤ 18 * (2 + m) ^ 5 := by omega
    have hPow : 18 ^ (2 + (m + 1)) = 18 * 18 ^ (2 + m) := by
      rw [show 2 + (m + 1) = (2 + m) + 1 by omega, Nat.pow_succ]
      ring
    omega

/-- Headline 3 (`Key 6`, Conditional `ℓ^2`-Shell-to-Pointwise Exponential-Decay Amplification on
    `{3,4,3,4}` & Algebraic Hartree/RPA Positivity):
    Scoped honestly as an algebraic positivity and conditional `ℓ^2`-shell amplification theorem
    (not an independent Lean existence/uniqueness proof of the interacting Schwinger-Dyson fixed
    point, which is solved numerically on finite `{3,4,3,4}` Coxeter balls in Tier B):
    1. Algebraic positivity of the Hartree mass shift `m_eff^2 = m_0^2 + (λ / 2) φ^2 ≥ m_0^2 > 0`
       for all `m_0^2 > 0`, `λ ≥ 0`, `φ^2 ≥ 0`, monotone propagator screening
       `1 / (E + m_eff^2) ≤ 1 / (E + m_0^2)` for all `E ≥ 0`, and positivity of the RPA vertex
       denominator `1 + (λ / 2) B ≥ 1` giving `-λ / (1 + (λ / 2) B) < 0` with `|Γ_4,eff| ≤ λ`.
    2. Exact `{3,4,3,4}` Coxeter shell growth `ballShell r ≥ 18^r` for every `r : ℕ`, giving the
       strictly positive geometric hyperbolic screening shift `m_hyp,0 = ln(18) / 2 > 0`.
    3. Conditional `ℓ^2`-shell-to-pointwise exponential-decay amplification on `{3,4,3,4}`: given
       any radial correlator `G : ℕ → ℝ` obeying the shell-`ℓ^2` hypothesis
       `ballShell r * G(r)^2 ≤ C^2 exp(-2 m_bare r)`, pointwise exponential decay
       `|G(r)| ≤ C exp(-m_hyp r)` follows for all `r : ℕ` with
       `m_hyp = ln(18) / 2 + m_bare ≥ ln(18) / 2`.
    4. Sharp contrast with flat `D_4` `1 / r^2` decay: for every `r ≥ 1`, `C > 0`, and
       `m_hyp ≥ ln(18) / 2`, `C exp(-m_hyp r) < C / r^2`; and for arbitrary positive prefactors
       `C, C_flat > 0`, exponential hyperbolic screening strictly beats `C_flat / r^2` for all
       sufficiently large `r ≥ R_0`. -/
theorem thm_lqu_curved_phi4_cluster_correlation_decay :
    (∀ m0Sq lam phi2 E : ℝ, 0 < m0Sq → 0 ≤ lam → 0 ≤ phi2 → 0 ≤ E →
      m0Sq ≤ lquPhi4EffMassSq m0Sq lam phi2 ∧
      0 < lquPhi4EffMassSq m0Sq lam phi2 ∧
      1 / (E + lquPhi4EffMassSq m0Sq lam phi2) ≤ 1 / (E + m0Sq)) ∧
    (∀ lam B : ℝ, 0 < lam → 0 ≤ B →
      lquPhi4RpaVertex lam B < 0 ∧ |lquPhi4RpaVertex lam B| ≤ lam) ∧
    ((∀ r : ℕ, ballShell r ≥ 18 ^ r) ∧ 0 < lquHypScreeningMass) ∧
    (∀ (G : ℕ → ℝ) (C mBare : ℝ), 0 ≤ C → 0 ≤ mBare →
      (∀ r : ℕ, (ballShell r : ℝ) * (G r) ^ 2 ≤ C ^ 2 * Real.exp (-2 * mBare * (r : ℝ))) →
      let mHyp := lquHypScreeningMass + mBare
      lquHypScreeningMass ≤ mHyp ∧
      ∀ r : ℕ, |G r| ≤ C * Real.exp (-mHyp * (r : ℝ))) ∧
    ((∀ (C mHyp : ℝ) (r : ℕ), 0 < C → lquHypScreeningMass ≤ mHyp → 1 ≤ r →
        C * Real.exp (-mHyp * (r : ℝ)) < C / (r : ℝ) ^ 2) ∧
      (∀ C Cflat mHyp : ℝ, 0 < C → 0 < Cflat → lquHypScreeningMass ≤ mHyp →
        ∃ R0 : ℕ, ∀ r : ℕ, R0 ≤ r → 1 ≤ r →
          C * Real.exp (-mHyp * (r : ℝ)) < Cflat / (r : ℝ) ^ 2)) := by
  have hLog18Pos : 0 < Real.log 18 := Real.log_pos (by norm_num)
  have hHypPos : 0 < lquHypScreeningMass := by
    unfold lquHypScreeningMass
    linarith
  have hExp18 : ∀ r : ℕ, Real.exp ((r : ℝ) * Real.log 18) = (18 : ℝ) ^ r := by
    intro r
    rw [lqu_exp_nat_mul_eq_pow, Real.exp_log (by norm_num)]
  have hExpSq : ∀ r : ℕ,
      (Real.exp (-lquHypScreeningMass * (r : ℝ))) ^ 2 * (18 : ℝ) ^ r = 1 := by
    intro r
    rw [← hExp18 r, sq, ← Real.exp_add, ← Real.exp_add]
    have hZero : -lquHypScreeningMass * (r : ℝ) + -lquHypScreeningMass * (r : ℝ) +
        (r : ℝ) * Real.log 18 = 0 := by
      unfold lquHypScreeningMass
      ring
    rw [hZero, Real.exp_zero]
  refine ⟨?_, ?_, ⟨lqu_ballShell_ge_pow18, hHypPos⟩, ?_, ⟨?_, ?_⟩⟩
  · intro m0Sq lam phi2 E hm0 hlam hphi hE
    have hShift : 0 ≤ (lam / 2) * phi2 := mul_nonneg (by linarith) hphi
    have hGe : m0Sq ≤ lquPhi4EffMassSq m0Sq lam phi2 := by
      unfold lquPhi4EffMassSq
      linarith
    have hPos : 0 < lquPhi4EffMassSq m0Sq lam phi2 := by linarith
    refine ⟨hGe, hPos, ?_⟩
    have hDen1 : 0 < E + m0Sq := by linarith
    have hDen2 : 0 < E + lquPhi4EffMassSq m0Sq lam phi2 := by linarith
    rw [div_le_div_iff₀ hDen2 hDen1]
    linarith
  · intro lam B hlam hB
    unfold lquPhi4RpaVertex
    have hDenGe1 : 1 ≤ 1 + (lam / 2) * B := by nlinarith
    have hDenPos : 0 < 1 + (lam / 2) * B := by linarith
    have hNeg : -lam / (1 + (lam / 2) * B) < 0 := div_neg_of_neg_of_pos (by linarith) hDenPos
    refine ⟨hNeg, ?_⟩
    rw [abs_of_neg hNeg]
    have hPosEq : -(-lam / (1 + (lam / 2) * B)) = lam / (1 + (lam / 2) * B) := by ring
    rw [hPosEq, div_le_iff₀ hDenPos]
    nlinarith
  · intro G C mBare hC hmBare hBound
    dsimp only
    refine ⟨by linarith, ?_⟩
    intro r
    have hShellR : (18 : ℝ) ^ r ≤ (ballShell r : ℝ) := by
      exact_mod_cast lqu_ballShell_ge_pow18 r
    have hLhs : (18 : ℝ) ^ r * (G r) ^ 2 ≤ (ballShell r : ℝ) * (G r) ^ 2 :=
      mul_le_mul_of_nonneg_right hShellR (sq_nonneg (G r))
    have hMid : (18 : ℝ) ^ r * (G r) ^ 2 ≤ C ^ 2 * Real.exp (-2 * mBare * (r : ℝ)) :=
      le_trans hLhs (hBound r)
    have hInvPos : 0 < Real.exp (-(r : ℝ) * Real.log 18) := Real.exp_pos _
    have hMul := mul_le_mul_of_nonneg_left hMid (le_of_lt hInvPos)
    have hCancel : Real.exp (-(r : ℝ) * Real.log 18) * (18 : ℝ) ^ r = 1 := by
      rw [← hExp18 r, ← Real.exp_add]
      have h0 : -(r : ℝ) * Real.log 18 + (r : ℝ) * Real.log 18 = 0 := by ring
      rw [h0, Real.exp_zero]
    have hLhsEq : Real.exp (-(r : ℝ) * Real.log 18) * ((18 : ℝ) ^ r * (G r) ^ 2) = (G r) ^ 2 := by
      rw [← mul_assoc, hCancel, one_mul]
    have hRhsEq :
        Real.exp (-(r : ℝ) * Real.log 18) * (C ^ 2 * Real.exp (-2 * mBare * (r : ℝ))) =
          (C * Real.exp (-(lquHypScreeningMass + mBare) * (r : ℝ))) ^ 2 := by
      rw [mul_pow, sq (Real.exp (-(lquHypScreeningMass + mBare) * (r : ℝ))), ← Real.exp_add]
      have hComb : Real.exp (-(r : ℝ) * Real.log 18) * (C ^ 2 * Real.exp (-2 * mBare * (r : ℝ))) =
          C ^ 2 * (Real.exp (-(r : ℝ) * Real.log 18) * Real.exp (-2 * mBare * (r : ℝ))) := by ring
      rw [hComb, ← Real.exp_add]
      congr 2
      unfold lquHypScreeningMass
      ring
    rw [hLhsEq, hRhsEq] at hMul
    set R := C * Real.exp (-(lquHypScreeningMass + mBare) * (r : ℝ))
    have hRNonneg : 0 ≤ R := mul_nonneg hC (le_of_lt (Real.exp_pos _))
    rw [abs_le]
    constructor
    · by_contra hNot
      have hLt : G r < -R := lt_of_not_ge hNot
      nlinarith
    · by_contra hNot
      have hGt : R < G r := lt_of_not_ge hNot
      nlinarith
  · intro C mHyp r hC hmHyp hr
    have hrPos : (0 : ℝ) < (r : ℝ) := Nat.cast_pos.mpr (by omega)
    have hMono : Real.exp (-mHyp * (r : ℝ)) ≤ Real.exp (-lquHypScreeningMass * (r : ℝ)) := by
      apply lqu_exp_le_of_le
      nlinarith
    have hPow4 : (r : ℝ) ^ 4 < (18 : ℝ) ^ r := by
      exact_mod_cast lqu_pow4_lt_pow18 r hr
    have hExpPos : 0 < Real.exp (-lquHypScreeningMass * (r : ℝ)) := Real.exp_pos _
    have hInvPos : 0 < 1 / (r : ℝ) ^ 2 := by positivity
    have hSqLt : (Real.exp (-lquHypScreeningMass * (r : ℝ))) ^ 2 < (1 / (r : ℝ) ^ 2) ^ 2 := by
      have h18Pos : (0 : ℝ) < (18 : ℝ) ^ r := pow_pos (by norm_num) r
      have hr4Pos : (0 : ℝ) < (r : ℝ) ^ 4 := pow_pos hrPos 4
      have hLhsVal : (Real.exp (-lquHypScreeningMass * (r : ℝ))) ^ 2 = 1 / (18 : ℝ) ^ r := by
        rw [eq_div_iff (ne_of_gt h18Pos)]
        exact hExpSq r
      have hRhsVal : (1 / (r : ℝ) ^ 2) ^ 2 = 1 / (r : ℝ) ^ 4 := by
        rw [div_pow, one_pow]
        ring
      rw [hLhsVal, hRhsVal, div_lt_div_iff₀ h18Pos hr4Pos]
      linarith
    have hLt1 : Real.exp (-lquHypScreeningMass * (r : ℝ)) < 1 / (r : ℝ) ^ 2 := by
      by_contra hNot
      have hGe : 1 / (r : ℝ) ^ 2 ≤ Real.exp (-lquHypScreeningMass * (r : ℝ)) := le_of_not_gt hNot
      nlinarith
    have hLtC : C * Real.exp (-lquHypScreeningMass * (r : ℝ)) < C / (r : ℝ) ^ 2 := by
      have hMul := mul_lt_mul_of_pos_left hLt1 hC
      have hEq : C * (1 / (r : ℝ) ^ 2) = C / (r : ℝ) ^ 2 := by ring
      rw [hEq] at hMul
      exact hMul
    have hMonoC : C * Real.exp (-mHyp * (r : ℝ)) ≤ C * Real.exp (-lquHypScreeningMass * (r : ℝ)) :=
      mul_le_mul_of_nonneg_left hMono (le_of_lt hC)
    linarith
  · intro C Cflat mHyp hC hCflat hmHyp
    rcases exists_nat_gt (C ^ 2 / Cflat ^ 2) with ⟨N, hN⟩
    refine ⟨max N 2, fun r hr _ => ?_⟩
    have hrGeN : N ≤ r := le_trans (le_max_left N 2) hr
    have hrGe2 : 2 ≤ r := le_trans (le_max_right N 2) hr
    have hrPos : (0 : ℝ) < (r : ℝ) := Nat.cast_pos.mpr (by omega)
    have hrGtRatio : C ^ 2 / Cflat ^ 2 < (r : ℝ) :=
      lt_of_lt_of_le hN (Nat.cast_le.mpr hrGeN)
    have hCflatSqPos : 0 < Cflat ^ 2 := pow_pos hCflat 2
    have hRatioMul : C ^ 2 < (r : ℝ) * Cflat ^ 2 := by
      have h := (div_lt_iff₀ hCflatSqPos).mp hrGtRatio
      linarith
    have hPow5 : (r : ℝ) ^ 5 ≤ (18 : ℝ) ^ r := by
      exact_mod_cast lqu_pow5_le_pow18_ge2 r hrGe2
    have hr4Pos : (0 : ℝ) < (r : ℝ) ^ 4 := pow_pos hrPos 4
    have hScale : C ^ 2 * (r : ℝ) ^ 4 < Cflat ^ 2 * (18 : ℝ) ^ r := by
      have h1 : C ^ 2 * (r : ℝ) ^ 4 < ((r : ℝ) * Cflat ^ 2) * (r : ℝ) ^ 4 :=
        mul_lt_mul_of_pos_right hRatioMul hr4Pos
      have h2 : ((r : ℝ) * Cflat ^ 2) * (r : ℝ) ^ 4 = Cflat ^ 2 * (r : ℝ) ^ 5 := by ring
      have h3 : Cflat ^ 2 * (r : ℝ) ^ 5 ≤ Cflat ^ 2 * (18 : ℝ) ^ r :=
        mul_le_mul_of_nonneg_left hPow5 (le_of_lt hCflatSqPos)
      linarith
    have h18Pos : (0 : ℝ) < (18 : ℝ) ^ r := pow_pos (by norm_num) r
    have hExpSqVal : (Real.exp (-lquHypScreeningMass * (r : ℝ))) ^ 2 = 1 / (18 : ℝ) ^ r := by
      rw [eq_div_iff (ne_of_gt h18Pos)]
      exact hExpSq r
    have hSqLt :
        (C * Real.exp (-lquHypScreeningMass * (r : ℝ))) ^ 2 < (Cflat / (r : ℝ) ^ 2) ^ 2 := by
      rw [mul_pow, hExpSqVal, div_pow]
      have hL : C ^ 2 * (1 / (18 : ℝ) ^ r) = C ^ 2 / (18 : ℝ) ^ r := by ring
      have hR : ((r : ℝ) ^ 2) ^ 2 = (r : ℝ) ^ 4 := by ring
      rw [hL, hR, div_lt_div_iff₀ h18Pos hr4Pos]
      exact hScale
    have hExpPos : 0 < C * Real.exp (-lquHypScreeningMass * (r : ℝ)) :=
      mul_pos hC (Real.exp_pos _)
    have hFlatPos : 0 < Cflat / (r : ℝ) ^ 2 := div_pos hCflat (pow_pos hrPos 2)
    have hStrict : C * Real.exp (-lquHypScreeningMass * (r : ℝ)) < Cflat / (r : ℝ) ^ 2 := by
      by_contra hNot
      have hGe : Cflat / (r : ℝ) ^ 2 ≤ C * Real.exp (-lquHypScreeningMass * (r : ℝ)) :=
        le_of_not_gt hNot
      nlinarith
    have hMono : C * Real.exp (-mHyp * (r : ℝ)) ≤ C * Real.exp (-lquHypScreeningMass * (r : ℝ)) := by
      refine mul_le_mul_of_nonneg_left ?_ (le_of_lt hC)
      apply lqu_exp_le_of_le
      nlinarith
    linarith


/-! ## Section 4: Isolated `C_4` Plaquette `GF(3)` QLM Gauss-Law Closure & Discrete Cochain Decoupling -/

/-- Oriented 4-cycle plaquette `C_4` magnetic holonomy `Φ_4(A) = A_0 + A_1 + A_2 + A_3 ∈ ZMod 3`. -/
def lquPlaq4Holonomy (A : Fin 4 → ZMod 3) : ZMod 3 :=
  A 0 + A 1 + A 2 + A 3

/-- Vertex `Z_3` gauge transformation at vertex `v ∈ Fin 4` on the oriented 4-cycle
    `e_0=(0→1), e_1=(1→2), e_2=(2→3), e_3=(3→0)`: shifts outgoing link `e_v` by `+α` and
    incoming link `e_{(v+3)%4}` by `-α`. -/
def lquPlaq4GaugeShift (v : Fin 4) (α : ZMod 3) (A : Fin 4 → ZMod 3) : Fin 4 → ZMod 3 :=
  match v.val with
  | 0 => ![A 0 + α, A 1, A 2, A 3 - α]
  | 1 => ![A 0 - α, A 1 + α, A 2, A 3]
  | 2 => ![A 0, A 1 - α, A 2 + α, A 3]
  | _ => ![A 0, A 1, A 2 - α, A 3 + α]

/-- Unified matter-gauge state `(E, q)` on an isolated 4-cycle plaquette `C_4` (matching the
    minimal cycle type of `{3,4,3,4}`, `96` per site). -/
abbrev LquPlaq4State := (Fin 4 → ZMod 3) × (Fin 4 → ZMod 3)

/-- Vertex `Z_3` Gauss-law defect `G_v(E, q) = E_v - E_{(v+3)%4} - q_v` on a `C_4` plaquette. -/
def lquPlaq4Gauss (E q : Fin 4 → ZMod 3) : Fin 4 → ZMod 3
  | ⟨0, _⟩ => E 0 - E 3 - q 0
  | ⟨1, _⟩ => E 1 - E 0 - q 1
  | ⟨2, _⟩ => E 2 - E 1 - q 2
  | ⟨3, _⟩ => E 3 - E 2 - q 3

/-- Closed-loop `C_4` plaquette electric shift `E_e ↦ E_e + δ` leaving matter charges fixed. -/
def lquPlaq4ElecShift (δ : ZMod 3) (s : LquPlaq4State) : LquPlaq4State :=
  (fun e => s.1 e + δ, s.2)

/-- Gauge-covariant matter-gauge hop along edge `e : u → v` of the `C_4` plaquette. -/
def lquPlaq4MatterHop (e : Fin 4) (dq : ZMod 3) (s : LquPlaq4State) : LquPlaq4State :=
  match e.val with
  | 0 =>
    (![s.1 0 - dq, s.1 1, s.1 2, s.1 3],
     ![s.2 0 - dq, s.2 1 + dq, s.2 2, s.2 3])
  | 1 =>
    (![s.1 0, s.1 1 - dq, s.1 2, s.1 3],
     ![s.2 0, s.2 1 - dq, s.2 2 + dq, s.2 3])
  | 2 =>
    (![s.1 0, s.1 1, s.1 2 - dq, s.1 3],
     ![s.2 0, s.2 1, s.2 2 - dq, s.2 3 + dq])
  | _ =>
    (![s.1 0, s.1 1, s.1 2, s.1 3 - dq],
     ![s.2 0 + dq, s.2 1, s.2 2, s.2 3 - dq])

/-- Canonical `81`-state Gauss-free parameterization `G_v(E, q) = 0` on `C_4`. -/
def lquPlaq4GaussFree (E : Fin 4 → ZMod 3) : LquPlaq4State :=
  (E, ![E 0 - E 3, E 1 - E 0, E 2 - E 1, E 3 - E 2])

/-- Discrete oriented `C_4` edge-vertex incidence (gradient) matrix `D : Matrix (Fin 4) (Fin 4) ℝ`:
    `(D α)_e = α_{(e+1)%4} - α_e`. -/
def lquPlaq4Grad : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun e v : Fin 4 =>
    match e.val, v.val with
    | 0, 0 => -1 | 0, 1 => 1
    | 1, 1 => -1 | 1, 2 => 1
    | 2, 2 => -1 | 2, 3 => 1
    | 3, 3 => -1 | 3, 0 => 1
    | _, _ => 0

/-- Closed `C_4` plaquette circulation vector `c_loop = (1, 1, 1, 1)`. -/
def lquPlaq4Loop : Fin 4 → ℝ :=
  fun _ => 1

/-- Transverse factorized `C_4` 4-leg cochain vertex `Γ_4(e_1, e_2, e_3, e_4) = g_4 c_1 c_2 c_3 c_4`. -/
def lquPlaq4ConnVertex (g4 : ℝ) (e1 e2 e3 e4 : Fin 4) : ℝ :=
  g4 * lquPlaq4Loop e1 * lquPlaq4Loop e2 * lquPlaq4Loop e3 * lquPlaq4Loop e4

/-- Gauge-fixed propagator `G_ξ = G_phys + ξ D M_long Dᵀ` adding an arbitrary longitudinal mode. -/
def lquGaugeFixedProp (Gphys Mlong : Matrix (Fin 4) (Fin 4) ℝ) (ξ : ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  Gphys + ξ • (lquPlaq4Grad * Mlong * lquPlaq4Gradᵀ)

/-- 4-leg cochain contraction `∑_{a,b,c,d} Γ_4(a,b,c,d) v_1(a) v_2(b) v_3(c) v_4(d)`. -/
def lquContract4Pt (Γ4 : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ)
    (v1 v2 v3 v4 : Fin 4 → ℝ) : ℝ :=
  ∑ a : Fin 4, ∑ b : Fin 4, ∑ c : Fin 4, ∑ d : Fin 4,
    Γ4 a b c d * v1 a * v2 b * v3 c * v4 d

private theorem lqu_plaq4_loop_orth_grad (α : Fin 4 → ℝ) :
    dotProduct lquPlaq4Loop (lquPlaq4Grad.mulVec α) = 0 := by
  simp only [dotProduct, Matrix.mulVec, Fin.sum_univ_four]
  simp [lquPlaq4Loop, lquPlaq4Grad]
  ring

/-- Headline 4 (`Key 6`, Isolated `C_4` Plaquette `GF(3)` QLM Gauss-Law Closure & Discrete `C_4`
    Cochain Decoupling):
    Honestly scoped to an isolated `C_4` plaquette (matching the `96` minimal `C_4` plaquettes per
    site of `{3,4,3,4}`) plus discrete `C_4` cochain longitudinal decoupling (`d^2 = 0`); this is
    not a multi-plaquette curved `{3,4,3,4}` QLM 4-point Ward derivation:
    1. Isolated `C_4` `GF(3)` magnetic holonomy gauge invariance: vertex gauge shifts commute and
       leave `Φ_4(A) = A_0 + A_1 + A_2 + A_3` identically invariant across all `3^4 = 81` link
       states.
    2. Isolated `C_4` `GF(3)` QLM Gauss-law closure: both closed-loop plaquette electric shifts and
       gauge-covariant matter-gauge hops preserve all `4` vertex Gauss charges `G_v(E, q)`,
       defining the exact `81`-state Gauss-free subspace inside `3^8 = 6,561` total states with
       exact charge neutrality `q_0 + q_1 + q_2 + q_3 = 0`.
    3. Discrete `C_4` cochain nilpotency (`d^2 = 0`: `c_loop ⬝ᵥ (D α) = 0`): contracting the first
       leg of the factorized transverse `C_4` vertex `Γ_4` with a longitudinal mode `D α` vanishes
       identically, and shifting an external link vector by `D α` leaves the contraction invariant.
    4. Longitudinal `ξ`-decoupling on the `C_4` cochain model: for any conserved currents `J_k`
       (`Dᵀ J_k = 0`) and any longitudinal matrix `M_long`, `G_ξ J_k = G_phys J_k`, so both
       bilinear contractions `J_1 ⬝ᵥ G_ξ J_2` and 4-leg contractions
       `lquContract4Pt Γ4 (G_ξ J_1) ... (G_ξ J_4)` are identically independent of `ξ`. -/
theorem thm_lqu_curved_qlm_four_point_ward_identity :
    (Fintype.card (Fin 4 → ZMod 3) = 81 ∧
      (∀ (u v : Fin 4) (α β : ZMod 3) (A : Fin 4 → ZMod 3),
        lquPlaq4GaugeShift u α (lquPlaq4GaugeShift v β A) =
          lquPlaq4GaugeShift v β (lquPlaq4GaugeShift u α A)) ∧
      (∀ (v : Fin 4) (α : ZMod 3) (A : Fin 4 → ZMod 3),
        lquPlaq4Holonomy (lquPlaq4GaugeShift v α A) = lquPlaq4Holonomy A)) ∧
    (Fintype.card LquPlaq4State = 6561 ∧
      (∀ (δ : ZMod 3) (s : LquPlaq4State) (v : Fin 4),
        lquPlaq4Gauss (lquPlaq4ElecShift δ s).1 (lquPlaq4ElecShift δ s).2 v =
          lquPlaq4Gauss s.1 s.2 v) ∧
      (∀ (e : Fin 4) (dq : ZMod 3) (s : LquPlaq4State),
        lquPlaq4MatterHop e (-dq) (lquPlaq4MatterHop e dq s) = s ∧
        ∀ v : Fin 4,
          lquPlaq4Gauss (lquPlaq4MatterHop e dq s).1 (lquPlaq4MatterHop e dq s).2 v =
            lquPlaq4Gauss s.1 s.2 v) ∧
      (Function.Injective lquPlaq4GaussFree ∧
        (∀ s : LquPlaq4State,
          (∀ v : Fin 4, lquPlaq4Gauss s.1 s.2 v = 0) ↔ s = lquPlaq4GaussFree s.1) ∧
        (∀ s : LquPlaq4State,
          (∀ v : Fin 4, lquPlaq4Gauss s.1 s.2 v = 0) →
            s.2 0 + s.2 1 + s.2 2 + s.2 3 = 0))) ∧
    ((∀ α : Fin 4 → ℝ, dotProduct lquPlaq4Loop (lquPlaq4Grad.mulVec α) = 0) ∧
      (∀ (g4 : ℝ) (α : Fin 4 → ℝ) (e2 e3 e4 : Fin 4),
        (∑ e1 : Fin 4, (lquPlaq4Grad.mulVec α e1) * lquPlaq4ConnVertex g4 e1 e2 e3 e4) = 0) ∧
      (∀ (g4 : ℝ) (v1 v2 v3 v4 α : Fin 4 → ℝ),
        lquContract4Pt (lquPlaq4ConnVertex g4) (v1 + lquPlaq4Grad.mulVec α) v2 v3 v4 =
          lquContract4Pt (lquPlaq4ConnVertex g4) v1 v2 v3 v4)) ∧
    (∀ (Gphys Mlong : Matrix (Fin 4) (Fin 4) ℝ)
        (Γ4 : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ)
        (J1 J2 J3 J4 : Fin 4 → ℝ) (ξ : ℝ),
      lquPlaq4Gradᵀ.mulVec J1 = 0 →
      lquPlaq4Gradᵀ.mulVec J2 = 0 →
      lquPlaq4Gradᵀ.mulVec J3 = 0 →
      lquPlaq4Gradᵀ.mulVec J4 = 0 →
      dotProduct J1 ((lquGaugeFixedProp Gphys Mlong ξ).mulVec J2) =
        dotProduct J1 (Gphys.mulVec J2) ∧
      lquContract4Pt Γ4
          ((lquGaugeFixedProp Gphys Mlong ξ).mulVec J1)
          ((lquGaugeFixedProp Gphys Mlong ξ).mulVec J2)
          ((lquGaugeFixedProp Gphys Mlong ξ).mulVec J3)
          ((lquGaugeFixedProp Gphys Mlong ξ).mulVec J4) =
        lquContract4Pt Γ4 (Gphys.mulVec J1) (Gphys.mulVec J2)
          (Gphys.mulVec J3) (Gphys.mulVec J4)) := by
  have hZ3 : Fintype.card (ZMod 3) = 3 := by decide
  have hCard81 : Fintype.card (Fin 4 → ZMod 3) = 81 := by
    rw [Fintype.card_fun, hZ3, Fintype.card_fin]
    decide
  have hCard6561 : Fintype.card LquPlaq4State = 6561 := by
    simp only [LquPlaq4State, Fintype.card_prod, hCard81]
  have hComm : ∀ (u v : Fin 4) (α β : ZMod 3) (A : Fin 4 → ZMod 3),
      lquPlaq4GaugeShift u α (lquPlaq4GaugeShift v β A) =
        lquPlaq4GaugeShift v β (lquPlaq4GaugeShift u α A) := by
    intro u v α β A
    funext e
    fin_cases u <;> fin_cases v <;> fin_cases e <;> simp [lquPlaq4GaugeShift] <;> ring
  have hHol : ∀ (v : Fin 4) (α : ZMod 3) (A : Fin 4 → ZMod 3),
      lquPlaq4Holonomy (lquPlaq4GaugeShift v α A) = lquPlaq4Holonomy A := by
    intro v α A
    fin_cases v <;> simp [lquPlaq4Holonomy, lquPlaq4GaugeShift] <;> ring
  have hElec : ∀ (δ : ZMod 3) (s : LquPlaq4State) (v : Fin 4),
      lquPlaq4Gauss (lquPlaq4ElecShift δ s).1 (lquPlaq4ElecShift δ s).2 v =
        lquPlaq4Gauss s.1 s.2 v := by
    intro δ s v
    fin_cases v <;> simp [lquPlaq4Gauss, lquPlaq4ElecShift]
  have hHop : ∀ (e : Fin 4) (dq : ZMod 3) (s : LquPlaq4State),
      lquPlaq4MatterHop e (-dq) (lquPlaq4MatterHop e dq s) = s ∧
      ∀ v : Fin 4,
        lquPlaq4Gauss (lquPlaq4MatterHop e dq s).1 (lquPlaq4MatterHop e dq s).2 v =
          lquPlaq4Gauss s.1 s.2 v := by
    intro e dq s
    constructor
    · rcases s with ⟨E, q⟩
      apply Prod.ext <;> funext idx <;> fin_cases e <;> fin_cases idx <;>
        simp [lquPlaq4MatterHop]
    · intro v
      fin_cases e <;> fin_cases v <;> simp [lquPlaq4MatterHop, lquPlaq4Gauss] <;> ring
  have hFreeInj : Function.Injective lquPlaq4GaussFree := by
    intro E1 E2 hEq
    exact congrArg Prod.fst hEq
  have hFreeZero : ∀ (E : Fin 4 → ZMod 3) (v : Fin 4),
      lquPlaq4Gauss (lquPlaq4GaussFree E).1 (lquPlaq4GaussFree E).2 v = 0 := by
    intro E v
    fin_cases v <;> simp [lquPlaq4GaussFree, lquPlaq4Gauss]
  have hFreeIff : ∀ s : LquPlaq4State,
      (∀ v : Fin 4, lquPlaq4Gauss s.1 s.2 v = 0) ↔ s = lquPlaq4GaussFree s.1 := by
    intro s
    constructor
    · intro hG
      rcases s with ⟨E, q⟩
      apply Prod.ext
      · rfl
      · funext v
        have hv := hG v
        fin_cases v
        · change E 0 - E 3 - q 0 = 0 at hv
          change q 0 = E 0 - E 3
          exact (sub_eq_zero.mp hv).symm
        · change E 1 - E 0 - q 1 = 0 at hv
          change q 1 = E 1 - E 0
          exact (sub_eq_zero.mp hv).symm
        · change E 2 - E 1 - q 2 = 0 at hv
          change q 2 = E 2 - E 1
          exact (sub_eq_zero.mp hv).symm
        · change E 3 - E 2 - q 3 = 0 at hv
          change q 3 = E 3 - E 2
          exact (sub_eq_zero.mp hv).symm
    · intro hEq v
      rw [hEq]
      exact hFreeZero s.1 v
  have hNeutral : ∀ s : LquPlaq4State,
      (∀ v : Fin 4, lquPlaq4Gauss s.1 s.2 v = 0) →
        s.2 0 + s.2 1 + s.2 2 + s.2 3 = 0 := by
    intro s hG
    have hEq := (hFreeIff s).mp hG
    rw [hEq]
    simp [lquPlaq4GaussFree]
  have hWard4 : ∀ (g4 : ℝ) (α : Fin 4 → ℝ) (e2 e3 e4 : Fin 4),
      (∑ e1 : Fin 4, (lquPlaq4Grad.mulVec α e1) * lquPlaq4ConnVertex g4 e1 e2 e3 e4) = 0 := by
    intro g4 α e2 e3 e4
    have hFac :
        (∑ e1 : Fin 4, (lquPlaq4Grad.mulVec α e1) * lquPlaq4ConnVertex g4 e1 e2 e3 e4) =
          (g4 * lquPlaq4Loop e2 * lquPlaq4Loop e3 * lquPlaq4Loop e4) *
            dotProduct lquPlaq4Loop (lquPlaq4Grad.mulVec α) := by
      unfold lquPlaq4ConnVertex dotProduct
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun e1 _ => by ring
    rw [hFac, lqu_plaq4_loop_orth_grad α, mul_zero]
  have hShiftInv : ∀ (g4 : ℝ) (v1 v2 v3 v4 α : Fin 4 → ℝ),
      lquContract4Pt (lquPlaq4ConnVertex g4) (v1 + lquPlaq4Grad.mulVec α) v2 v3 v4 =
        lquContract4Pt (lquPlaq4ConnVertex g4) v1 v2 v3 v4 := by
    intro g4 v1 v2 v3 v4 α
    unfold lquContract4Pt
    have hAdd :
        (∑ a : Fin 4, ∑ b : Fin 4, ∑ c : Fin 4, ∑ d : Fin 4,
          lquPlaq4ConnVertex g4 a b c d * ((v1 + lquPlaq4Grad.mulVec α) a) *
            v2 b * v3 c * v4 d) =
        (∑ a : Fin 4, ∑ b : Fin 4, ∑ c : Fin 4, ∑ d : Fin 4,
          lquPlaq4ConnVertex g4 a b c d * v1 a * v2 b * v3 c * v4 d) +
        (∑ a : Fin 4, ∑ b : Fin 4, ∑ c : Fin 4, ∑ d : Fin 4,
          (lquPlaq4Grad.mulVec α a) * lquPlaq4ConnVertex g4 a b c d *
            (v2 b * v3 c * v4 d)) := by
      simp only [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun a _ =>
        Finset.sum_congr rfl fun b _ =>
          Finset.sum_congr rfl fun c _ =>
            Finset.sum_congr rfl fun d _ => by
              simp only [Pi.add_apply]
              ring
    have hZero :
        (∑ a : Fin 4, ∑ b : Fin 4, ∑ c : Fin 4, ∑ d : Fin 4,
          (lquPlaq4Grad.mulVec α a) * lquPlaq4ConnVertex g4 a b c d *
            (v2 b * v3 c * v4 d)) = 0 := by
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun b _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun c _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun d _ => ?_
      rw [← Finset.sum_mul, hWard4 g4 α b c d, zero_mul]
    rw [hAdd, hZero, add_zero]
  have hDecoupleVec : ∀ (Gphys Mlong : Matrix (Fin 4) (Fin 4) ℝ)
      (J : Fin 4 → ℝ) (ξ : ℝ),
      lquPlaq4Gradᵀ.mulVec J = 0 →
      (lquGaugeFixedProp Gphys Mlong ξ).mulVec J = Gphys.mulVec J := by
    intro Gphys Mlong J ξ hCons
    unfold lquGaugeFixedProp
    rw [Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.mul_assoc,
      ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, hCons,
      Matrix.mulVec_zero, Matrix.mulVec_zero, smul_zero, add_zero]
  refine ⟨⟨hCard81, hComm, hHol⟩,
    ⟨hCard6561, hElec, hHop, ⟨hFreeInj, hFreeIff, hNeutral⟩⟩,
    ⟨lqu_plaq4_loop_orth_grad, hWard4, hShiftInv⟩, ?_⟩
  intro Gphys Mlong Γ4 J1 J2 J3 J4 ξ h1 h2 h3 h4
  rw [hDecoupleVec Gphys Mlong J1 ξ h1,
      hDecoupleVec Gphys Mlong J2 ξ h2,
      hDecoupleVec Gphys Mlong J3 ξ h3,
      hDecoupleVec Gphys Mlong J4 ξ h4]
  exact ⟨rfl, rfl⟩


/-! ## Section 5: 4D `D_4` 1-Loop Induced Stiffness Regulator Map & `SO(10)` Sensitivity (`F-2`) -/

/-- 1-loop induced Yang-Mills gauge stiffness as a function of UV cutoff `Λ_UV` and heavy mass `M`:
    `1 / g_0^2 = c_0 + (T_tot / (6 π^2)) ln(Λ_UV / M)`. -/
noncomputable def lquInducedStiffnessLam (c0 Ttot LamUV M : ℝ) : ℝ :=
  c0 + (Ttot / (6 * Real.pi ^ 2)) * Real.log (LamUV / M)

/-- 1-loop induced Yang-Mills gauge stiffness as a function of dimensionless regulator ratio
    `ma = M a = M / Λ_UV > 0`: `1 / g_0^2 = c_0 - (T_tot / (6 π^2)) ln(ma)`. -/
noncomputable def lquInducedStiffnessMa (c0 Ttot ma : ℝ) : ℝ :=
  c0 - (Ttot / (6 * Real.pi ^ 2)) * Real.log ma

/-- 1-loop induced gauge stiffness parameterized by log-regulator `u = ln(M a)`. -/
noncomputable def lquStiffnessOfLogMa (c0 Ttot u : ℝ) : ℝ :=
  c0 - (Ttot / (6 * Real.pi ^ 2)) * u

/-- Exact inverse regulator map solving `lquInducedStiffnessMa c0 Ttot ma = target`:
    `M a = exp(-6 π^2 (1 / g_0^2 - c_0) / T_tot)`. -/
noncomputable def lquInverseRegulatorMa (c0 Ttot target : ℝ) : ℝ :=
  Real.exp (-6 * Real.pi ^ 2 * (target - c0) / Ttot)

/-- Multi-species `SO(10)` total Dynkin index `T_tot = ∑_s N_s T(R_s)`. -/
def lquMultiSpeciesDynkin {m : ℕ} (N Trep : Fin m → ℝ) : ℝ :=
  ∑ s : Fin m, N s * Trep s

private theorem lqu_six_pi_sq_lt : 6 * Real.pi ^ 2 < (5922 / 100 : ℝ) := by
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hPiLt : Real.pi < 3.1416 := Real.pi_lt_d4
  have hDiff : 0 < (31416 / 10000 : ℝ) - Real.pi := by linarith
  have hSum : 0 < (31416 / 10000 : ℝ) + Real.pi := by linarith
  have hProd : 0 < ((31416 / 10000 : ℝ) - Real.pi) * ((31416 / 10000 : ℝ) + Real.pi) :=
    mul_pos hDiff hSum
  nlinarith

private theorem lqu_log_lt_log_of_lt {x y : ℝ} (hx : 0 < x) (hxy : x < y) :
    Real.log x < Real.log y := by
  have hy : 0 < y := lt_trans hx hxy
  have hExp : Real.exp (Real.log x) < Real.exp (Real.log y) := by
    rw [Real.exp_log hx, Real.exp_log hy]
    exact hxy
  exact Real.exp_lt_exp.mp hExp

private theorem lqu_stiffness_shift (c0 Ttot ma ma' : ℝ) (hma : 0 < ma) (hma' : 0 < ma') :
    lquInducedStiffnessMa c0 Ttot ma' - lquInducedStiffnessMa c0 Ttot ma =
      -(Ttot / (6 * Real.pi ^ 2)) * Real.log (ma' / ma) := by
  unfold lquInducedStiffnessMa
  rw [Real.log_div (ne_of_gt hma') (ne_of_gt hma)]
  ring

/-- Headline 5 (Exact 1-Loop Induced Stiffness Regulator Map & `SO(10)` Sensitivity):
    1. Exact equivalence `c_0 + (T_tot / (6 π^2)) ln(Λ_UV / M) = c_0 - (T_tot / (6 π^2)) ln(M / Λ_UV)`
       and strict monotonicity: strictly increasing in `Λ_UV`, strictly decreasing in `M` and `M a`.
    2. Exact inverse regulator bijection: `ma* = exp(-6 π^2 (target - c_0) / T_tot) > 0` satisfies
       `lquInducedStiffnessMa c0 Ttot ma* = target`, `lquInverseRegulatorMa c0 Ttot (1/g_0^2(ma)) = ma`,
       and physical sub-cutoff characterization `ma* < 1 ↔ c_0 < target`.
    3. Exact Mathlib `HasDerivAt` multi-species `SO(10)` sensitivity derivative:
       `∂(1/g_0^2)/∂(ln M a) = -T_tot / (6 π^2)` with magnitude `|∂(1/g_0^2)/∂(ln M a)| = T_tot / (6 π^2)`,
       and `HasDerivAt` in `ma > 0` giving `-(T_tot / (6 π^2)) * ma⁻¹`.
    4. Exact multi-species `SO(10)` Dynkin-index benchmarks (`48` Dirac `16`s -> `T_tot = 96`,
       `8` optical adjoint Dirac `45`s -> `T_tot = 64`) and bidirectional `5 σ` tolerance equivalence
       `|Δ(1/g_0^2)| ≤ δ ↔ |ln(ma' / ma)| ≤ (6 π^2 / T_tot) δ`. -/
theorem thm_lqu_d4_induced_stiffness_regulator_map :
    (∀ c0 Ttot LamUV M : ℝ, 0 < LamUV → 0 < M →
      lquInducedStiffnessLam c0 Ttot LamUV M = lquInducedStiffnessMa c0 Ttot (M / LamUV)) ∧
    (∀ c0 Ttot : ℝ, 0 < Ttot →
      (∀ ma1 ma2 : ℝ, 0 < ma1 → ma1 < ma2 →
        lquInducedStiffnessMa c0 Ttot ma2 < lquInducedStiffnessMa c0 Ttot ma1) ∧
      (∀ Lam1 Lam2 M : ℝ, 0 < Lam1 → Lam1 < Lam2 → 0 < M →
        lquInducedStiffnessLam c0 Ttot Lam1 M < lquInducedStiffnessLam c0 Ttot Lam2 M) ∧
      (∀ LamUV M1 M2 : ℝ, 0 < LamUV → 0 < M1 → M1 < M2 →
        lquInducedStiffnessLam c0 Ttot LamUV M2 < lquInducedStiffnessLam c0 Ttot LamUV M1)) ∧
    (∀ c0 Ttot target ma : ℝ, 0 < Ttot → 0 < ma →
      0 < lquInverseRegulatorMa c0 Ttot target ∧
      lquInducedStiffnessMa c0 Ttot (lquInverseRegulatorMa c0 Ttot target) = target ∧
      lquInverseRegulatorMa c0 Ttot (lquInducedStiffnessMa c0 Ttot ma) = ma ∧
      (lquInverseRegulatorMa c0 Ttot target < 1 ↔ c0 < target)) ∧
    (∀ c0 Ttot u ma : ℝ, 0 < Ttot → 0 < ma →
      HasDerivAt (lquStiffnessOfLogMa c0 Ttot) (-(Ttot / (6 * Real.pi ^ 2))) u ∧
      |-(Ttot / (6 * Real.pi ^ 2))| = Ttot / (6 * Real.pi ^ 2) ∧
      HasDerivAt (lquInducedStiffnessMa c0 Ttot) (-(Ttot / (6 * Real.pi ^ 2)) * ma⁻¹) ma) ∧
    ((lquMultiSpeciesDynkin ![48] ![2] = 96 ∧ lquMultiSpeciesDynkin ![8] ![8] = 64) ∧
      ∀ c0 Ttot ma ma' δ : ℝ, 0 < Ttot → 0 < ma → 0 < ma' →
        (|lquInducedStiffnessMa c0 Ttot ma' - lquInducedStiffnessMa c0 Ttot ma| ≤ δ ↔
          |Real.log (ma' / ma)| ≤ (6 * Real.pi ^ 2 / Ttot) * δ)) := by
  have hPiSqPos : 0 < Real.pi ^ 2 := pow_pos Real.pi_pos 2
  have h6PiPos : 0 < 6 * Real.pi ^ 2 := by positivity
  have h6PiNe : 6 * Real.pi ^ 2 ≠ 0 := ne_of_gt h6PiPos
  refine ⟨?_, ?_, ?_, ?_, ⟨?_, ?_⟩⟩
  · intro c0 Ttot LamUV M hLam hM
    unfold lquInducedStiffnessLam lquInducedStiffnessMa
    rw [Real.log_div (ne_of_gt hLam) (ne_of_gt hM),
        Real.log_div (ne_of_gt hM) (ne_of_gt hLam)]
    ring
  · intro c0 Ttot hT
    have hSlopePos : 0 < Ttot / (6 * Real.pi ^ 2) := div_pos hT h6PiPos
    refine ⟨?_, ?_, ?_⟩
    · intro ma1 ma2 hma1 hlt
      unfold lquInducedStiffnessMa
      have hLog := lqu_log_lt_log_of_lt hma1 hlt
      nlinarith
    · intro Lam1 Lam2 M hLam1 hlt hM
      unfold lquInducedStiffnessLam
      have hDivLt : Lam1 / M < Lam2 / M := by
        rw [div_lt_div_iff₀ hM hM]
        nlinarith
      have hLog := lqu_log_lt_log_of_lt (div_pos hLam1 hM) hDivLt
      nlinarith
    · intro LamUV M1 M2 hLam hM1 hlt
      unfold lquInducedStiffnessLam
      have hM2 : 0 < M2 := lt_trans hM1 hlt
      have hDivLt : LamUV / M2 < LamUV / M1 := by
        rw [div_lt_div_iff₀ hM2 hM1]
        nlinarith
      have hLog := lqu_log_lt_log_of_lt (div_pos hLam hM2) hDivLt
      nlinarith
  · intro c0 Ttot target ma hT hma
    have hTNe : Ttot ≠ 0 := ne_of_gt hT
    refine ⟨Real.exp_pos _, ?_, ?_, ?_⟩
    · unfold lquInducedStiffnessMa lquInverseRegulatorMa
      rw [Real.log_exp]
      have hProd : (Ttot / (6 * Real.pi ^ 2)) * (-6 * Real.pi ^ 2 * (target - c0) / Ttot) =
          -(target - c0) := by
        rw [div_mul_div_comm]
        have hNum : Ttot * (-6 * Real.pi ^ 2 * (target - c0)) =
            -(target - c0) * (6 * Real.pi ^ 2 * Ttot) := by ring
        rw [hNum, mul_div_cancel_right₀ _ (mul_ne_zero h6PiNe hTNe)]
      rw [hProd]
      ring
    · unfold lquInverseRegulatorMa lquInducedStiffnessMa
      have hArg : -6 * Real.pi ^ 2 *
          (c0 - Ttot / (6 * Real.pi ^ 2) * Real.log ma - c0) / Ttot = Real.log ma := by
        have hNum : -6 * Real.pi ^ 2 * (c0 - Ttot / (6 * Real.pi ^ 2) * Real.log ma - c0) =
            ((6 * Real.pi ^ 2) * (Ttot / (6 * Real.pi ^ 2))) * Real.log ma := by ring
        rw [hNum, mul_div_cancel₀ _ h6PiNe, mul_div_cancel_left₀ _ hTNe]
      rw [hArg, Real.exp_log hma]
    · unfold lquInverseRegulatorMa
      have hExpIff : Real.exp (-6 * Real.pi ^ 2 * (target - c0) / Ttot) < Real.exp 0 ↔
          -6 * Real.pi ^ 2 * (target - c0) / Ttot < 0 :=
        Real.exp_lt_exp
      rw [Real.exp_zero] at hExpIff
      rw [hExpIff, div_lt_iff₀ hT, zero_mul]
      constructor
      · intro hNeg
        nlinarith
      · intro hLt
        nlinarith
  · intro c0 Ttot u ma hT hma
    have hSlopePos : 0 < Ttot / (6 * Real.pi ^ 2) := div_pos hT h6PiPos
    refine ⟨?_, ?_, ?_⟩
    · unfold lquStiffnessOfLogMa
      have h := (hasDerivAt_const u c0).sub ((hasDerivAt_id u).const_mul (Ttot / (6 * Real.pi ^ 2)))
      refine h.congr_deriv ?_
      ring
    · rw [abs_neg, abs_of_pos hSlopePos]
    · unfold lquInducedStiffnessMa
      have h := (hasDerivAt_const ma c0).sub
        ((Real.hasDerivAt_log (ne_of_gt hma)).const_mul (Ttot / (6 * Real.pi ^ 2)))
      refine h.congr_deriv ?_
      ring
  · unfold lquMultiSpeciesDynkin
    simp only [Fin.sum_univ_one, Matrix.cons_val_zero]
    norm_num
  · intro c0 Ttot ma ma' δ hT hma hma'
    have hShift := lqu_stiffness_shift c0 Ttot ma ma' hma hma'
    have hSlopePos : 0 < Ttot / (6 * Real.pi ^ 2) := div_pos hT h6PiPos
    have hInvPos : 0 < 6 * Real.pi ^ 2 / Ttot := div_pos h6PiPos hT
    have hTNe : Ttot ≠ 0 := ne_of_gt hT
    have hInvL : (6 * Real.pi ^ 2 / Ttot) * (Ttot / (6 * Real.pi ^ 2)) = 1 := by
      rw [div_mul_div_comm, mul_comm (6 * Real.pi ^ 2) Ttot, div_self (mul_ne_zero hTNe h6PiNe)]
    have hInvR : (Ttot / (6 * Real.pi ^ 2)) * (6 * Real.pi ^ 2 / Ttot) = 1 := by
      rw [mul_comm, hInvL]
    have hAbs :
        |lquInducedStiffnessMa c0 Ttot ma' - lquInducedStiffnessMa c0 Ttot ma| =
          (Ttot / (6 * Real.pi ^ 2)) * |Real.log (ma' / ma)| := by
      rw [hShift, abs_mul, abs_neg, abs_of_pos hSlopePos]
    rw [hAbs]
    constructor
    · intro hLe
      have hMul := mul_le_mul_of_nonneg_left hLe (le_of_lt hInvPos)
      calc
        |Real.log (ma' / ma)|
            = ((6 * Real.pi ^ 2 / Ttot) * (Ttot / (6 * Real.pi ^ 2))) * |Real.log (ma' / ma)| := by
              rw [hInvL, one_mul]
        _ = (6 * Real.pi ^ 2 / Ttot) * ((Ttot / (6 * Real.pi ^ 2)) * |Real.log (ma' / ma)|) := by
              ring
        _ ≤ (6 * Real.pi ^ 2 / Ttot) * δ := hMul
    · intro hLe
      have hMul := mul_le_mul_of_nonneg_left hLe (le_of_lt hSlopePos)
      calc
        (Ttot / (6 * Real.pi ^ 2)) * |Real.log (ma' / ma)|
            ≤ (Ttot / (6 * Real.pi ^ 2)) * ((6 * Real.pi ^ 2 / Ttot) * δ) := hMul
        _ = ((Ttot / (6 * Real.pi ^ 2)) * (6 * Real.pi ^ 2 / Ttot)) * δ := by ring
        _ = δ := by rw [hInvR, one_mul]


/-! ## Section 6: Honest Tier-C Epistemic Boundary (`U3`, `Key 6`, `F-2`) -/

/-- Exact cumulative `{3,4,3,4}` ball volume `|B_r| = ∑_{k=0}^r |∂B_k|`. -/
def lquBallCap : ℕ → ℕ
  | 0 => ballShell 0
  | r + 1 => lquBallCap r + ballShell (r + 1)

/-- Single-slice Collins-Perez dim-4 Lorentz-violation tensor `T_CP(n)_{μν} = 4 n_μ n_ν - ‖n‖² δ_{μν}`. -/
def lquCpTensor (n : Fin 4 → ℝ) (μ ν : Fin 4) : ℝ :=
  4 * n μ * n ν - (∑ a : Fin 4, (n a) ^ 2) * lquDelta μ ν

private def lquE0Z (μ : Fin 4) : ℤ :=
  if μ.val = 0 then 1 else 0

private theorem lqu_e0_cast (μ : Fin 4) :
    ((lquE0Z μ : ℤ) : ℝ) = (![1, 0, 0, 0] : Fin 4 → ℝ) μ := by
  fin_cases μ <;> simp [lquE0Z]

private theorem lqu_e0_cp_frob_int :
    (∑ μ : Fin 4, ∑ ν : Fin 4,
      (4 * lquE0Z μ * lquE0Z ν - (∑ a : Fin 4, (lquE0Z a) ^ 2) * lquDeltaZ μ ν) ^ 2) = 12 := by
  decide

private theorem lqu_sinh_ne_zero_of_ne_zero (η : ℝ) (hη : η ≠ 0) :
    lquSinh η ≠ 0 := by
  unfold lquSinh
  rcases lt_or_gt_of_ne hη with hNeg | hPos
  · have hLt : Real.exp η < Real.exp (-η) := Real.exp_lt_exp.mpr (by linarith)
    linarith
  · have hLt : Real.exp (-η) < Real.exp η := Real.exp_lt_exp.mpr (by linarith)
    linarith

private theorem lqu_hyperbolic_boundary_dom :
    ∀ r : ℕ, 17 * lquBallCap (r + 1) < 18 * ballShell (r + 1) := by
  intro r
  induction r with
  | zero =>
    have h0 := thm_foata_exact_initial_values.1.1
    have h1 := thm_foata_exact_initial_values.1.2.1
    simp only [lquBallCap, h0, h1]
    decide
  | succ m ih =>
    have hStep := (thm_cusp_and_ball_growth_rate_bounds.2.1 (m + 1) (by omega)).1
    change 1827 * ballShell (m + 1) ≤ 100 * ballShell (m + 2) at hStep
    have hGe18 : 18 * ballShell (m + 1) ≤ ballShell (m + 2) := by omega
    change 17 * (lquBallCap (m + 1) + ballShell (m + 2)) < 18 * ballShell (m + 2)
    omega

private theorem lqu_pow18_ge_lin : ∀ n : ℕ, 18 ^ n ≥ 1 + 17 * n := by
  intro n
  induction n with
  | zero => decide
  | succ k ih =>
    rw [Nat.pow_succ]
    omega

/-- Headline 6 (Tier-C Honest Epistemic Boundary across `U3`, `Key 6`, and `F-2`):
    1. **(`U3`) Discrete synchronous beat Lorentz obstruction:** Every nonzero continuous rapidity
       boost `η ≠ 0` tilts the uniform synchronous time normal `e_0 = (1, 0, 0, 0)` out of itself
       (`(Λ_x(η) e_0)_1 = -sinh(η) ≠ 0`, so `Λ_x(η) e_0 ≠ e_0`), and a single synchronous slice
       carries nonzero Collins-Perez dim-4 Lorentz-violation norm `‖T_CP(e_0)‖_F^2 = 12 > 0`,
       whereas the `W(F_4)` 24-root foliation average cancels `T_CP` identically (`= 0`).
    2. **(`Key 6`) Finite-radius `{3,4,3,4}` shell obstruction:** At every finite radius `R : ℕ`,
       over `17 / 18` (`> 94.4%`) of the sites in `B_{R+1}` lie on the cutoff boundary shell
       `∂B_{R+1}` (`17 |B_{R+1}| < 18 |∂B_{R+1}|`), the exterior shell grows exponentially
       (`|∂B_{R+1}| ≥ 24 · 18^R`), and cumulative volume exceeds every finite memory bound `M : ℕ`,
       separating finite-ball calculations from infinite-volume interacting curved continuum QFT.
    3. **(`F-2`) `1 / g_0^2 = 5.016` UV regulator input boundary:** For every heavy sector
       `T_tot ≥ 80` (including `48` `SO(10)` Dirac `16`s, `T_tot = 96`) and finite lattice
       constant `c_0 : ℝ`, there is a unique regulator crossing `ma* > 0` hitting `5016 / 1000`,
       and staying within the `5 σ` `α_EM^{-1}(M_Z)` window `±134 / 100000` forces sub-permille
       precision `|ln(ma' / ma*)| < 1 / 1000` (conversely `|ln(ma' / ma*)| ≥ 1 / 1000` breaks
       `5 σ`). -/
theorem thm_lqu_tier_c_lorentz_curved_qft_uv_boundary :
    ((∀ η : ℝ, η ≠ 0 →
        ((lquBoostRapidity ![1, 0, 0] η).mulVec ![1, 0, 0, 0]) 1 ≠ 0 ∧
        (lquBoostRapidity ![1, 0, 0] η).mulVec ![1, 0, 0, 0] ≠ ![1, 0, 0, 0]) ∧
      (∑ μ : Fin 4, ∑ ν : Fin 4, (lquCpTensor ![1, 0, 0, 0] μ ν) ^ 2) = 12 ∧
      (∀ μ ν : Fin 4,
        (∑ r : Fin 24, lquCpTensor (fun a => (uvD4Root r a : ℝ)) μ ν) = 0)) ∧
    ((∀ R : ℕ, 17 * lquBallCap (R + 1) < 18 * ballShell (R + 1)) ∧
      (∀ R : ℕ, ballShell (R + 1) ≥ 24 * 18 ^ R) ∧
      (∀ M : ℕ, ∃ R : ℕ, lquBallCap R > M)) ∧
    (∀ c0 Ttot : ℝ, 80 ≤ Ttot →
      let maStar := lquInverseRegulatorMa c0 Ttot (5016 / 1000 : ℝ)
      0 < maStar ∧
      lquInducedStiffnessMa c0 Ttot maStar = (5016 / 1000 : ℝ) ∧
      ∀ ma' : ℝ, 0 < ma' →
        ((1 / 1000 : ℝ) ≤ |Real.log (ma' / maStar)| →
          (134 / 100000 : ℝ) < |lquInducedStiffnessMa c0 Ttot ma' - (5016 / 1000 : ℝ)|) ∧
        (|lquInducedStiffnessMa c0 Ttot ma' - (5016 / 1000 : ℝ)| ≤ (134 / 100000 : ℝ) →
          |Real.log (ma' / maStar)| < (1 / 1000 : ℝ))) := by
  refine ⟨⟨?_, ?_, ?_⟩, ⟨lqu_hyperbolic_boundary_dom, lqu_ballShell_ge_24_pow18, ?_⟩, ?_⟩
  · intro η hη
    have hComp1 : ((lquBoostRapidity ![1, 0, 0] η).mulVec ![1, 0, 0, 0]) 1 = -lquSinh η := by
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four]
      simp [lquBoostRapidity, lquBoostDir]
    have hNe0 : ((lquBoostRapidity ![1, 0, 0] η).mulVec ![1, 0, 0, 0]) 1 ≠ 0 := by
      rw [hComp1, neg_ne_zero]
      exact lqu_sinh_ne_zero_of_ne_zero η hη
    refine ⟨hNe0, ?_⟩
    intro hEq
    have h1 := congrFun hEq 1
    simp only [Matrix.cons_val_one, Matrix.cons_val_zero] at h1
    exact hNe0 h1
  · have hCast := congrArg (Int.cast : ℤ → ℝ) lqu_e0_cp_frob_int
    simp only [Int.cast_sum, Int.cast_pow, Int.cast_sub, Int.cast_mul, Int.cast_ofNat,
      lqu_cast_delta, lqu_e0_cast] at hCast
    unfold lquCpTensor
    exact hCast
  · intro μ ν
    unfold lquCpTensor
    have hNorm : ∀ r : Fin 24, (∑ a : Fin 4, (uvD4Root r a : ℝ) ^ 2) = 2 := by
      intro r
      have hz : (∑ a : Fin 4, (uvD4Root r a) ^ 2) = 2 := by
        revert r
        decide
      have hr := congrArg (Int.cast : ℤ → ℝ) hz
      simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat] at hr
      exact hr
    have hT2 : (∑ r : Fin 24, (uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ)) = 12 * lquDelta μ ν := by
      have hz := congrArg (Int.cast : ℤ → ℝ) (lqu_d4_tensor2_int μ ν)
      simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, lqu_cast_delta] at hz
      exact hz
    have hSplit :
        (∑ r : Fin 24, (4 * (uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ) -
          (∑ a : Fin 4, (uvD4Root r a : ℝ) ^ 2) * lquDelta μ ν)) =
        4 * (∑ r : Fin 24, (uvD4Root r μ : ℝ) * (uvD4Root r ν : ℝ)) -
          (∑ _r : Fin 24, (2 * lquDelta μ ν)) := by
      rw [Finset.sum_sub_distrib, Finset.mul_sum]
      congr 1
      · refine Finset.sum_congr rfl fun r _ => by ring
      · refine Finset.sum_congr rfl fun r _ => by rw [hNorm r]
    rw [hSplit, hT2, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul,
      Nat.cast_ofNat]
    ring
  · intro M
    refine ⟨M + 1, ?_⟩
    have hCapGe : lquBallCap (M + 1) ≥ ballShell (M + 1) := by
      simp only [lquBallCap]
      omega
    have hExp := lqu_ballShell_ge_24_pow18 M
    have hLin := lqu_pow18_ge_lin M
    omega
  · intro c0 Ttot hT80
    dsimp only
    have hT : 0 < Ttot := by linarith
    have hMaPos : 0 < lquInverseRegulatorMa c0 Ttot (5016 / 1000 : ℝ) := Real.exp_pos _
    have hHit :
        lquInducedStiffnessMa c0 Ttot (lquInverseRegulatorMa c0 Ttot (5016 / 1000 : ℝ)) =
          (5016 / 1000 : ℝ) :=
      (thm_lqu_d4_induced_stiffness_regulator_map.2.2.1 c0 Ttot (5016 / 1000 : ℝ) 1 hT
        (by norm_num)).2.1
    refine ⟨hMaPos, hHit, ?_⟩
    intro ma' hma'
    have h6PiSqPos : 0 < 6 * Real.pi ^ 2 := by positivity
    have h6PiSqLt : 6 * Real.pi ^ 2 < (5922 / 100 : ℝ) := lqu_six_pi_sq_lt
    have hSlopePos : 0 < Ttot / (6 * Real.pi ^ 2) := div_pos hT h6PiSqPos
    have hShift := lqu_stiffness_shift c0 Ttot
      (lquInverseRegulatorMa c0 Ttot (5016 / 1000 : ℝ)) ma' hMaPos hma'
    rw [hHit] at hShift
    have hAbs :
        |lquInducedStiffnessMa c0 Ttot ma' - (5016 / 1000 : ℝ)| =
          (Ttot * |Real.log (ma' / lquInverseRegulatorMa c0 Ttot (5016 / 1000 : ℝ))|) /
            (6 * Real.pi ^ 2) := by
      rw [hShift, abs_mul, abs_neg, abs_of_pos hSlopePos]
      ring
    have hGt :
        (1 / 1000 : ℝ) ≤ |Real.log (ma' / lquInverseRegulatorMa c0 Ttot (5016 / 1000 : ℝ))| →
          (134 / 100000 : ℝ) < |lquInducedStiffnessMa c0 Ttot ma' - (5016 / 1000 : ℝ)| := by
      intro hLogGe
      rw [hAbs, lt_div_iff₀ h6PiSqPos]
      have hProdGe : (80 : ℝ) * (1 / 1000 : ℝ) ≤
          Ttot * |Real.log (ma' / lquInverseRegulatorMa c0 Ttot (5016 / 1000 : ℝ))| :=
        mul_le_mul hT80 hLogGe (by norm_num) (by linarith)
      linarith
    refine ⟨hGt, ?_⟩
    intro hDeltaLe
    by_contra hNotLt
    have hGe :
        (1 / 1000 : ℝ) ≤ |Real.log (ma' / lquInverseRegulatorMa c0 Ttot (5016 / 1000 : ℝ))| :=
      le_of_not_gt hNotLt
    have hExceed := hGt hGe
    linarith

end LorentzCurvedQFTUV
end Vibe

end
