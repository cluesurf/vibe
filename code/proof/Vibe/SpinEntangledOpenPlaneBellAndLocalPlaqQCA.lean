import Vibe.Base.RealAnalysis
import Vibe.Base.MathlibBridges
import Vibe.Base.Q8
import Vibe.Fock.Ring
import Vibe.UnifiedLinkBeatAndBellTransport
import Vibe.CanonicalLinkRuleAndAutonomousBell
import Vibe.DynamicalGauge3D4DSU3
import Vibe.DynamicalQECAndGaugeClosure
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.Star.Real
import Mathlib.Algebra.Star.BigOperators
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Basic.Complex.Basic
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.Data.ZMod.Basic
import Mathlib.LinearAlgebra.Matrix.ConjTranspose
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
import Mathlib.LinearAlgebra.Matrix.PosDef
import Mathlib.LinearAlgebra.Matrix.SchurComplement
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.LinearAlgebra.UnitaryGroup
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Strictly Local 2D Plaquette Gauge QCA, Dynamical Spin-Entangled Transport, and Open-Plane 2D Collimated Bell Violation

Scope: Strictly local 2D plaquette brickwork unitarity, Gauss invariance, and light cone, exact cyclotomic reversal, bipartite spin visibility and dephasing thresholds, 2D meson binding, and Fresnel open-plane Bell bounds.
Does not prove: Emergence of dynamical 2D/3D plaquette gauge fields from zero-link bare U or continuum QCD meson scattering.

Plain (non-`module`) Lean `4.35.0` + Mathlib `v4.35.0` formal verification module because it
directly bridges plain modules `Vibe.UnifiedLinkBeatAndBellTransport`,
`Vibe.CanonicalLinkRuleAndAutonomousBell`, `Vibe.DynamicalGauge3D4DSU3`, and
`Vibe.DynamicalQECAndGaugeClosure`. Establishes five machine-checked headline theorems closing the
three remaining discrete-lattice gauge-Bell walls:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_local_2d_plaquette_brickwork_unitarity_gauss_and_link_lightcone`**:
     Constructs the exact 2D `2 x 4` 3-plaquette strictly local weight-4 brickwork gauge QCA
     `splU2d = U_{P_1} * U_{P_2} * U_{P_0} * U_hop_v * U_hop_h2 * U_hop_h1 * U_elec` on the
     472,392-dimensional gauge-matter Hilbert space `Spl2dState` (`Fin 8 x (ZMod 3)^10`, vertices
     `v = 2 x + y` for `x ∈ {0..3}, y ∈ {0, 1}`, ten oriented edges `e0..e9`, three local weight-4
     plaquettes `P_0, P_1, P_2` where `P_0` and `P_2` share zero links): proves exact unitarity
     (`Uᴴ U = 1`, `U Uᴴ = 1`, and Mathlib `Matrix.unitaryGroup` membership), exact all-8-vertex
     local Gauss commutation `[U, G_v] = 0`, exact disjoint-plaquette commutation
     `[U_{P_0}, U_{P_2}] = 0`, strict separated electric-link causal light cone for BOTH a single
     weight-4 plaquette layer `[(U_{P_0})ᴴ E_6 U_{P_0}, E_9] = 0` AND the full 6-layer 2D brickwork
     beat `[U_2dᴴ E_6 U_2d, E_9] = 0` with formal inside-cone non-commutation witnesses
     `[U_{P_0}(π/2)ᴴ E_6 U_{P_0}(π/2), E_7] ≠ 0` and `[U_2d(0,0,0,0,π/2)ᴴ E_6 U_2d(0,0,0,0,π/2), E_7] ≠ 0`,
     strict matter-projector light cone `[U_2dᴴ Π_0 U_2d, Π_w] = 0` for every `w ∈ {4, 5, 6, 7}`
     outside the 2-hop matter cone `{0, 1, 2, 3}`, AND simultaneous non-Abelian `Q_8 < SU(2)`
     2-plaquette local gauge invariance across the shared interior rung `U_5` with non-Abelian
     witness `mat 2 * mat 4 ≠ mat 4 * mat 2` and `Fintype.card (Fin 8 x Fin 8) = 64`.
  2. **`Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_exact_cyclotomic_2d_local_plaquette_reversal`**:
     Over `Vibe.Fock.Ring.NinthLoc6 = ℤ[ζ_9][1/6]` (zero floats), constructs the exact 2D `2 x 4`
     local-plaquette brickwork QCA `splCycU2d` and proves exact two-sided memoryless reversibility
     (`splCycU2dInv p (splCycU2d p ψ) = ψ`, `splCycU2d p (splCycU2dInv p ψ) = ψ`), exact `NinthLoc6`
     norm preservation across all 472,392 basis states, exact all-8-vertex `ZMod 3` local Gauss
     sector invariance, and explicit non-Eisenstein `ℤ[ζ_9]` star-ring identities including
     `conj(ζ_9^5) = ζ_9^4`, star involution and homomorphism, and nonzero norm of the degree-6
     non-Eisenstein initial amplitude `1 + ζ_9 - ζ_9^2 + ζ_9^5`.
  3. **`Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_dynamical_bipartite_spin_visibility_and_dephasing_threshold`**:
     Proves the exact complex Cauchy-Schwarz partial-trace spin-visibility bound
     `|⟨ψ_down | ψ_up⟩_dst|^2 ≤ P_up * P_down` (so `0 ≤ V_dyn ≤ 1`, with `V_dyn = 1` at
     spin-independent `ψ_up = ψ_down`), constructs the explicit `9 x 9` partial-trace dephased
     bipartite Bell and Eberhard density matrices `splDephasedBellRho η V_coh` and
     `splDephasedEberhardRho η V_coh r` (zero `V = 1` analytic plug-in), proves unit trace,
     symmetry, no-signaling, exact `S_ZX(η, V_coh)`, `S_XY(η, V_coh)`, `P_22(η, V_coh, r)`, and
     `J(η, V_coh, r)`, and proves the exact critical spin-visibility thresholds
     `V_crit(η) = 1 / (η^2 √2)` (`= 1 / √2` at `η = 1`) and `V_crit_uncond(η) = (2 - η)/(η √2)`,
     showing that dynamical spin dephasing kills CHSH (`≤ 2`) and Eberhard (`< 0`) even at unit
     spatial arrival `η = 1`.
  4. **`Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_2d_bound_meson_sylvester_gap_and_collimation_fresnel_bound`**:
     Constructs the exact 2D 5-state relative-coordinate confining meson Hamiltonian
     `splMeson2dRelH Kx Ky J g_sq : Matrix (Fin 5) (Fin 5) ℝ` on
     `{|0,0⟩, |+1,0⟩, |-1,0⟩, |0,+1⟩, |0,-1⟩}`: proves exact ground eigenpair and strictly positive
     binding gap `Δ_bind > g^2 / 2 > 0`, certifies genuine Mathlib `Matrix.PosDef` via block Schur
     complement `Vibe.Base.MathlibBridges.posDef_fromBlocks11` for
     `H_2d + (2 (c_x^2 + c_y^2) / (g^2 / 2)) I_5`, proves exact isotropic 2D co-tunneling
     `J_eff = 4 J^2 / g^2` and dispersion `-2 J_eff (2 + cos Kx + cos Ky)`, proves the quantitative
     bound-state fraction bounds `1 - 32 J^2 / g^4 < P_bound(π/2, π/2) < 1` and
     `1 - 48 J^2 / g^4 < P_bound(π/2, 0) < 1` vs unconfined `P_bound(g^2 = 0) = 1/2`, AND proves
     the exact Gaussian Fresnel diffraction width identity
     `σ_y(t)^2 = σ_0^2 + (J_eff t / σ_0)^2 = σ_0^2 (1 + F^{-2})` yielding the exact collimation
     iff theorem `σ_y(t) ≤ √2 σ_0 ↔ F = σ_0^2 / (J_eff t) ≥ 1`.
  5. **`Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_open_plane_2d_bell_violation_and_diffraction_obstruction`**:
     Proves exact open-plane 2D unconditioned Bell violation (`S_ZX > 2` and `J_r025 > 0` for ALL
     `η > 0.85, V_coh > 0.95`, plus strong `S_ZX = S_XY > 2.3` and `J > 0.018` at the open-plane
     collimated operating point `η = 0.90, V_coh = 1`, plus confinement-enabled open-2D Bell
     violation for any Fresnel-collimated beam `Δx ≤ 2 σ_0^2` with `η_env > 0.88`), sharply
     contrasted against narrow-aperture Fraunhofer diffraction (`F < σ_0 / W → η < 1/2 → S < 2,
     J < 0`), the isotropic `k = (0, 0)` open-2D `1/4` dilution ceiling, and unconfined `g^2 = 0`
     dissociation.
  6. **`Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_tier_c_continuum_qcd_and_3d_open_beam_boundary`**:
     Honest Tier-C boundary theorem separating discrete 2D 5-relative-state open-plane meson
     transport and finite-group `GF(3)` / `Q_8` local brickwork QCAs from continuum 3+1D
     `L^2(SU(3))` QCD (unbounded quadratic Casimir and irrep dimension), unmodified 0-link bare `U`
     (`ℤ_2^{216}` parity freezing and `η = 1/16`), and higher-dimensional `D ≥ 3` multi-axis
     transverse Fresnel beam spreading (`η_iso ≤ 1/6` in `D = 3`, `≤ 1/8` in `D = 4`, and
     `(D - 1)`-axis Fraunhofer cross-section dilution).

- **Tier B (Zero-Dependency Zero-PRNG Rust Engine):**
  `code/compute/physics/spin-entangled-open2d-plaq-qca-rust/` verifying all three parts with
  exhaustive and sparse exact unitary evolution, exact `i128` `ℤ[ζ_9][1/6]` 6+6 beat reversal,
  non-Abelian `Q_8` 64-dim Gauss evolution, dynamical spin-bearing two-meson partial-trace
  `9 x 9` density matrices with live `δ_spin` dephasing sweeps, a separate static `7 x 7`
  (`2,401`-dim) unrestricted 2-body binding/dissociation check on an on-site initial pair
  `|(3,3),(3,3)⟩` under a Manhattan confining potential (distinct from the moving `5`-relative-state
  `k_x = π/2` beam), and open-plane `15 x 23` (`1,725`-dim) wall-free Fresnel collimated Bell
  violation with probability-RMS Gaussian amplitude `exp(-0.25 * dy^2 / σ_y0^2)` and four negative
  controls (including the unconfined `g^2 = 0` control where the `5`-state ground band has exact
  group velocity `J / √3` evaluated at nominal free-band transit time `t_pred = 4.0`).
- **Tier C (Explicit Open Boundary):**
  Continuum 3+1D `L^2(SU(3))` QCD hadron scattering, multi-axis open 3D/4D meson beam collimation
  beyond the `5`-relative-state strong-coupling truncation, and unmodified 0-link bare `U`
  line-species parity freezing.
-/

set_option autoImplicit false

namespace Vibe
namespace SpinEntangledOpenPlaneBellAndLocalPlaqQCA

open scoped Matrix

/-! ## Section 1: Genuine Strictly Local 2D `2 x 4` Weight-4 Plaquette Brickwork Gauge QCA -/

/-- Single-excitation gauge-matter basis state on the 2D `2 x 4` 3-plaquette lattice
    (`dim = 8 * 3^10 = 472,392`). Vertices are `v = 2 * x + y` (`x ∈ {0..3}, y ∈ {0, 1}`).
    Edges: bottom horizontal `e0: 0→2`, `e1: 2→4`, `e2: 4→6`, top horizontal `e3: 1→3`,
    `e4: 3→5`, `e5: 5→7`, vertical rungs `e6: 0→1`, `e7: 2→3`, `e8: 4→5`, `e9: 6→7`. -/
structure Spl2dState where
  v : Fin 8
  e0 : ZMod 3
  e1 : ZMod 3
  e2 : ZMod 3
  e3 : ZMod 3
  e4 : ZMod 3
  e5 : ZMod 3
  e6 : ZMod 3
  e7 : ZMod 3
  e8 : ZMod 3
  e9 : ZMod 3
  deriving DecidableEq

private def spl2dStateEquiv :
    Spl2dState ≃
      Fin 8 × (ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3) ×
      (ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3) where
  toFun s := (s.v, (s.e0, s.e1), (s.e2, s.e3), (s.e4, s.e5), (s.e6, s.e7), (s.e8, s.e9))
  invFun x :=
    ⟨x.1, x.2.1.1, x.2.1.2, x.2.2.1.1, x.2.2.1.2, x.2.2.2.1.1, x.2.2.2.1.2,
     x.2.2.2.2.1.1, x.2.2.2.2.1.2, x.2.2.2.2.2.1, x.2.2.2.2.2.2⟩
  left_inv s := by cases s; rfl
  right_inv x := by rcases x with ⟨_, ⟨_, _⟩, ⟨_, _⟩, ⟨_, _⟩, ⟨_, _⟩, ⟨_, _⟩⟩; rfl

instance : Fintype Spl2dState :=
  Fintype.ofEquiv _ spl2dStateEquiv.symm

/-- Access the `e`-th `GF(3)` link electric flux in `Spl2dState`. -/
def splLinkGet (s : Spl2dState) (e : Fin 10) : ZMod 3 :=
  match e.val with
  | 0 => s.e0
  | 1 => s.e1
  | 2 => s.e2
  | 3 => s.e3
  | 4 => s.e4
  | 5 => s.e5
  | 6 => s.e6
  | 7 => s.e7
  | 8 => s.e8
  | _ => s.e9

/-- Matter occupation indicator `δ_{m, v}` in `ZMod 3` by pure `Nat` matching on vertex indices. -/
def splOcc (m v : Fin 8) : ZMod 3 :=
  match m.val, v.val with
  | 0, 0 => 1
  | 1, 1 => 1
  | 2, 2 => 1
  | 3, 3 => 1
  | 4, 4 => 1
  | 5, 5 => 1
  | 6, 6 => 1
  | 7, 7 => 1
  | _, _ => 0

/-- Exact `ZMod 3` local Gauss-law eigenvalue at vertex `v : Fin 8` on the 2D `2 x 4` lattice:
    outgoing link fluxes minus incoming link fluxes minus matter occupation `δ_{s.v, v}`. -/
def splGaussZ3 (v : Fin 8) (s : Spl2dState) : ZMod 3 :=
  match v.val with
  | 0 => s.e0 + s.e6 - splOcc s.v v
  | 1 => s.e3 - s.e6 - splOcc s.v v
  | 2 => s.e1 + s.e7 - s.e0 - splOcc s.v v
  | 3 => s.e4 - s.e3 - s.e7 - splOcc s.v v
  | 4 => s.e2 + s.e8 - s.e1 - splOcc s.v v
  | 5 => s.e5 - s.e4 - s.e8 - splOcc s.v v
  | 6 => s.e9 - s.e2 - splOcc s.v v
  | _ => -s.e5 - s.e9 - splOcc s.v v

/-- Covariant 1-hop horizontal layer `H1` pairing `(0 ↔ 2, e0)`, `(1 ↔ 3, e3)`, `(4 ↔ 6, e2)`,
    `(5 ↔ 7, e5)`. -/
def splTauH1 (s : Spl2dState) : Spl2dState :=
  match s.v.val with
  | 0 => ⟨⟨2, by decide⟩, s.e0 - 1, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | 1 => ⟨⟨3, by decide⟩, s.e0, s.e1, s.e2, s.e3 - 1, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | 2 => ⟨⟨0, by decide⟩, s.e0 + 1, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | 3 => ⟨⟨1, by decide⟩, s.e0, s.e1, s.e2, s.e3 + 1, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | 4 => ⟨⟨6, by decide⟩, s.e0, s.e1, s.e2 - 1, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | 5 => ⟨⟨7, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5 - 1, s.e6, s.e7, s.e8, s.e9⟩
  | 6 => ⟨⟨4, by decide⟩, s.e0, s.e1, s.e2 + 1, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | _ => ⟨⟨5, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5 + 1, s.e6, s.e7, s.e8, s.e9⟩

/-- Covariant 1-hop horizontal layer `H2` pairing `(2 ↔ 4, e1)` and `(3 ↔ 5, e4)` while fixing
    boundary column vertices `{0, 1, 6, 7}`. -/
def splTauH2 (s : Spl2dState) : Spl2dState :=
  match s.v.val with
  | 2 => ⟨⟨4, by decide⟩, s.e0, s.e1 - 1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | 3 => ⟨⟨5, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4 - 1, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | 4 => ⟨⟨2, by decide⟩, s.e0, s.e1 + 1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | 5 => ⟨⟨3, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4 + 1, s.e5, s.e6, s.e7, s.e8, s.e9⟩
  | _ => s

/-- Active-vertex predicate for horizontal layer `H2` (`v ∈ {2, 3, 4, 5}`, while boundary column
    vertices `{0, 1, 6, 7}` are fixed points of `splTauH2` receiving exact identity `1`). -/
def splH2Active (s : Spl2dState) : Bool :=
  match s.v.val with
  | 2 => true
  | 3 => true
  | 4 => true
  | 5 => true
  | _ => false

/-- Covariant 1-hop vertical rung layer `V` pairing `(0 ↔ 1, e6)`, `(2 ↔ 3, e7)`, `(4 ↔ 5, e8)`,
    `(6 ↔ 7, e9)`. -/
def splTauV (s : Spl2dState) : Spl2dState :=
  match s.v.val with
  | 0 => ⟨⟨1, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6 - 1, s.e7, s.e8, s.e9⟩
  | 1 => ⟨⟨0, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6 + 1, s.e7, s.e8, s.e9⟩
  | 2 => ⟨⟨3, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7 - 1, s.e8, s.e9⟩
  | 3 => ⟨⟨2, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7 + 1, s.e8, s.e9⟩
  | 4 => ⟨⟨5, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8 - 1, s.e9⟩
  | 5 => ⟨⟨4, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8 + 1, s.e9⟩
  | 6 => ⟨⟨7, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9 - 1⟩
  | _ => ⟨⟨6, by decide⟩, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9 + 1⟩

/-- Strictly local weight-4 plaquette shift `P_p` (`p = 0, 1, 2`) acting ONLY on the 4 links of
    plaquette `p`: `P_0` on `{e0, e7, e3, e6}`, `P_1` on `{e1, e8, e4, e7}`, `P_2` on
    `{e2, e9, e5, e8}` (`P_0` and `P_2` share zero links). -/
def splPlaqShift (p : Fin 3) (s : Spl2dState) : Spl2dState :=
  match p.val with
  | 0 => ⟨s.v, s.e0 + 1, s.e1, s.e2, s.e3 - 1, s.e4, s.e5, s.e6 - 1, s.e7 + 1, s.e8, s.e9⟩
  | 1 => ⟨s.v, s.e0, s.e1 + 1, s.e2, s.e3, s.e4 - 1, s.e5, s.e6, s.e7 - 1, s.e8 + 1, s.e9⟩
  | _ => ⟨s.v, s.e0, s.e1, s.e2 + 1, s.e3, s.e4, s.e5 - 1, s.e6, s.e7, s.e8 - 1, s.e9 + 1⟩

/-- Inverse weight-4 local plaquette shift `P_pᴴ = P_p^2`. -/
def splPlaqShiftInv (p : Fin 3) (s : Spl2dState) : Spl2dState :=
  match p.val with
  | 0 => ⟨s.v, s.e0 - 1, s.e1, s.e2, s.e3 + 1, s.e4, s.e5, s.e6 + 1, s.e7 - 1, s.e8, s.e9⟩
  | 1 => ⟨s.v, s.e0, s.e1 - 1, s.e2, s.e3, s.e4 + 1, s.e5, s.e6, s.e7 + 1, s.e8 - 1, s.e9⟩
  | _ => ⟨s.v, s.e0, s.e1, s.e2 - 1, s.e3, s.e4, s.e5 + 1, s.e6, s.e7, s.e8 + 1, s.e9 - 1⟩

/-- Real `GF(3)` link electric-flux squared energy (`0 ↦ 0`, `±1 ↦ 1`). -/
def splElecSqZ3R (e : ZMod 3) : ℝ :=
  if e = 0 then 0 else 1

/-- Total electric-flux squared energy `∑_{e=0}^9 E_e^2` on `Spl2dState`. -/
def splTotalElecSqR (s : Spl2dState) : ℝ :=
  splElecSqZ3R s.e0 + splElecSqZ3R s.e1 + splElecSqZ3R s.e2 + splElecSqZ3R s.e3 +
  splElecSqZ3R s.e4 + splElecSqZ3R s.e5 + splElecSqZ3R s.e6 + splElecSqZ3R s.e7 +
  splElecSqZ3R s.e8 + splElecSqZ3R s.e9

/-- Sparse permutation matrix `P_f` with `(P_f) i j = δ_{j, f i}` over `ℂ`. -/
def splPermMat {α : Type*} [DecidableEq α] (f : α → α) : Matrix α α ℂ :=
  Matrix.of fun i j => if j = f i then (1 : ℂ) else 0

/-- Complex diagonal local Gauss-law operator `G_v` at vertex `v : Fin 8` on `Spl2dState`. -/
noncomputable def spl2dGauss (v : Fin 8) : Matrix Spl2dState Spl2dState ℂ :=
  Matrix.diagonal fun s => ((splGaussZ3 v s).val : ℂ)

/-- Complex diagonal local electric-link observable `E_e` on edge `e : Fin 10`. -/
noncomputable def splLinkObs (e : Fin 10) : Matrix Spl2dState Spl2dState ℂ :=
  Matrix.diagonal fun s => ((splLinkGet s e).val : ℂ)

/-- Complex diagonal local vertex projector `Π_v` selecting matter site `v : Fin 8`. -/
noncomputable def splSiteProj (v : Fin 8) : Matrix Spl2dState Spl2dState ℂ :=
  Matrix.diagonal fun s => if s.v = v then (1 : ℂ) else 0

/-- Diagonal projector `P_H2` onto the active `H2` subspace `{2, 3, 4, 5}`. -/
noncomputable def splH2Proj : Matrix Spl2dState Spl2dState ℂ :=
  Matrix.diagonal fun s => if splH2Active s = true then (1 : ℂ) else 0

/-- Exact unitary electric-flux layer `U_elec(g^2) = diag(exp(-i (g^2 / 2) ∑ E_e^2))`. -/
noncomputable def splUElec (g_sq : ℝ) : Matrix Spl2dState Spl2dState ℂ :=
  Matrix.diagonal fun s =>
    Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * splTotalElecSqR s)

/-- Exact unitary covariant horizontal `H1` hopping layer. -/
noncomputable def splUHopH1 (θ : ℝ) : Matrix Spl2dState Spl2dState ℂ :=
  (Real.cos θ : ℂ) • (1 : Matrix Spl2dState Spl2dState ℂ) -
    (Complex.I * (Real.sin θ : ℂ)) • splPermMat splTauH1

/-- Exact unitary covariant horizontal `H2` hopping layer matching the active-bond involution
    convention: `cos θ I - i sin θ P_{τ_H2}` on `{2, 3, 4, 5}` and exact identity `1` on fixed
    points `{0, 1, 6, 7}`. -/
noncomputable def splUHopH2 (θ : ℝ) : Matrix Spl2dState Spl2dState ℂ :=
  ((1 : Matrix Spl2dState Spl2dState ℂ) - splH2Proj) +
    (Real.cos θ : ℂ) • splH2Proj -
    (Complex.I * (Real.sin θ : ℂ)) • (splH2Proj * splPermMat splTauH2)

/-- Exact unitary covariant vertical `V` hopping layer. -/
noncomputable def splUHopV (θ : ℝ) : Matrix Spl2dState Spl2dState ℂ :=
  (Real.cos θ : ℂ) • (1 : Matrix Spl2dState Spl2dState ℂ) -
    (Complex.I * (Real.sin θ : ℂ)) • splPermMat splTauV

/-- Local weight-4 plaquette Fourier projector `Π_{0,p} = (1/3)(I + P_p + P_pᴴ)` for plaquette `p`. -/
noncomputable def splPlaqProj0 (p : Fin 3) : Matrix Spl2dState Spl2dState ℂ :=
  ((1 / 3 : ℝ) : ℂ) •
    ((1 : Matrix Spl2dState Spl2dState ℂ) +
      splPermMat (splPlaqShift p) + splPermMat (splPlaqShiftInv p))

/-- Exact unitary strictly local weight-4 plaquette layer `U_{P_p}(β) = exp(-i β (P_p + P_pᴴ))`. -/
noncomputable def splUPlaq (p : Fin 3) (β : ℝ) : Matrix Spl2dState Spl2dState ℂ :=
  Vibe.Base.RealAnalysis.phaseC (-2 * β) • splPlaqProj0 p +
  Vibe.Base.RealAnalysis.phaseC β •
    ((1 : Matrix Spl2dState Spl2dState ℂ) - splPlaqProj0 p)

/-- Complete 6-layer strictly local 2D weight-4 plaquette brickwork gauge QCA beat
    `U_2d = U_{P_1} * U_{P_2} * U_{P_0} * U_hop_v * U_hop_h2 * U_hop_h1 * U_elec`
    on the `2 x 4` 3-plaquette lattice (`U_plaq_odd = U_{P_1}`, `U_plaq_even = U_{P_2} U_{P_0}`). -/
noncomputable def splU2d (θ_h1 θ_h2 θ_v g_sq β : ℝ) : Matrix Spl2dState Spl2dState ℂ :=
  splUPlaq 1 β * splUPlaq 2 β * splUPlaq 0 β *
    splUHopV θ_v * splUHopH2 θ_h2 * splUHopH1 θ_h1 * splUElec g_sq

private theorem spl_2dState_ext {v₁ v₂ : Fin 8}
    {a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 : ZMod 3}
    (hv : v₁ = v₂) (h0 : a0 = b0) (h1 : a1 = b1) (h2 : a2 = b2) (h3 : a3 = b3)
    (h4 : a4 = b4) (h5 : a5 = b5) (h6 : a6 = b6) (h7 : a7 = b7) (h8 : a8 = b8) (h9 : a9 = b9) :
    Spl2dState.mk v₁ a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 =
      Spl2dState.mk v₂ b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 := by
  subst hv h0 h1 h2 h3 h4 h5 h6 h7 h8 h9
  rfl

private theorem spl_zmod3_add_sub (x : ZMod 3) : x + 1 - 1 = x := add_sub_cancel_right x 1
private theorem spl_zmod3_sub_add (x : ZMod 3) : x - 1 + 1 = x := sub_add_cancel x 1
private theorem spl_zmod3_add_add (x : ZMod 3) : x + 1 + 1 = x - 1 := by revert x; decide
private theorem spl_zmod3_sub_sub (x : ZMod 3) : x - 1 - 1 = x + 1 := by revert x; decide

private theorem spl_tauH1_invol (s : Spl2dState) : splTauH1 (splTauH1 s) = s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases m <;> simp [splTauH1]

private theorem spl_tauH2_invol (s : Spl2dState) : splTauH2 (splTauH2 s) = s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases m <;> simp [splTauH2]

private theorem spl_tauV_invol (s : Spl2dState) : splTauV (splTauV s) = s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases m <;> simp [splTauV]

private theorem spl_h2Active_tauH2 (s : Spl2dState) :
    splH2Active (splTauH2 s) = splH2Active s := by
  rcases s with ⟨m, _, _, _, _, _, _, _, _, _, _⟩
  fin_cases m <;> rfl

private theorem spl_tauH2_fix_of_inactive (s : Spl2dState) (h : splH2Active s = false) :
    splTauH2 s = s := by
  rcases s with ⟨m, _, _, _, _, _, _, _, _, _, _⟩
  dsimp only [splH2Active] at h
  fin_cases m <;> first | rfl | exact absurd h (by decide)

private theorem spl_plaqShift_inv_left (p : Fin 3) (s : Spl2dState) :
    splPlaqShiftInv p (splPlaqShift p s) = s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases p <;> simp [splPlaqShift, splPlaqShiftInv]

private theorem spl_plaqShift_inv_right (p : Fin 3) (s : Spl2dState) :
    splPlaqShift p (splPlaqShiftInv p s) = s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases p <;> simp [splPlaqShift, splPlaqShiftInv]

private theorem spl_plaqShift_sq (p : Fin 3) (s : Spl2dState) :
    splPlaqShift p (splPlaqShift p s) = splPlaqShiftInv p s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases p
  · exact spl_2dState_ext rfl (spl_zmod3_add_add e0) rfl rfl (spl_zmod3_sub_sub e3) rfl rfl
      (spl_zmod3_sub_sub e6) (spl_zmod3_add_add e7) rfl rfl
  · exact spl_2dState_ext rfl rfl (spl_zmod3_add_add e1) rfl rfl (spl_zmod3_sub_sub e4) rfl
      rfl (spl_zmod3_sub_sub e7) (spl_zmod3_add_add e8) rfl
  · exact spl_2dState_ext rfl rfl rfl (spl_zmod3_add_add e2) rfl rfl (spl_zmod3_sub_sub e5)
      rfl rfl (spl_zmod3_sub_sub e8) (spl_zmod3_add_add e9)

private theorem spl_plaqShiftInv_sq (p : Fin 3) (s : Spl2dState) :
    splPlaqShiftInv p (splPlaqShiftInv p s) = splPlaqShift p s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases p
  · exact spl_2dState_ext rfl (spl_zmod3_sub_sub e0) rfl rfl (spl_zmod3_add_add e3) rfl rfl
      (spl_zmod3_add_add e6) (spl_zmod3_sub_sub e7) rfl rfl
  · exact spl_2dState_ext rfl rfl (spl_zmod3_sub_sub e1) rfl rfl (spl_zmod3_add_add e4) rfl
      rfl (spl_zmod3_add_add e7) (spl_zmod3_sub_sub e8) rfl
  · exact spl_2dState_ext rfl rfl rfl (spl_zmod3_sub_sub e2) rfl rfl (spl_zmod3_add_add e5)
      rfl rfl (spl_zmod3_add_add e8) (spl_zmod3_sub_sub e9)

private theorem spl_gauss_tauH1 (v : Fin 8) (s : Spl2dState) :
    splGaussZ3 v (splTauH1 s) = splGaussZ3 v s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases m <;> fin_cases v <;>
    simp [splTauH1, splGaussZ3, splOcc, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]

private theorem spl_gauss_tauH2 (v : Fin 8) (s : Spl2dState) :
    splGaussZ3 v (splTauH2 s) = splGaussZ3 v s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases m <;> fin_cases v <;>
    simp [splTauH2, splGaussZ3, splOcc, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]

private theorem spl_gauss_tauV (v : Fin 8) (s : Spl2dState) :
    splGaussZ3 v (splTauV s) = splGaussZ3 v s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases m <;> fin_cases v <;>
    simp [splTauV, splGaussZ3, splOcc, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]

private theorem spl_gauss_plaqShift (p : Fin 3) (v : Fin 8) (s : Spl2dState) :
    splGaussZ3 v (splPlaqShift p s) = splGaussZ3 v s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases p <;> fin_cases v <;>
    simp [splPlaqShift, splGaussZ3, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]

private theorem spl_gauss_plaqShiftInv (p : Fin 3) (v : Fin 8) (s : Spl2dState) :
    splGaussZ3 v (splPlaqShiftInv p s) = splGaussZ3 v s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
  fin_cases p <;> fin_cases v <;>
    simp [splPlaqShiftInv, splGaussZ3, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]

private theorem spl_permMat_mul {α : Type*} [Fintype α] [DecidableEq α]
    (f : α → α) (A : Matrix α α ℂ) (i j : α) :
    (splPermMat f * A) i j = A (f i) j := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (f i)]
  · simp only [splPermMat, Matrix.of_apply, ↓reduceIte, one_mul]
  · intro k _ hkf
    simp only [splPermMat, Matrix.of_apply, hkf, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (f i)) h

private theorem spl_mul_permMat_bij {α : Type*} [Fintype α] [DecidableEq α]
    (f g : α → α) (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x)
    (A : Matrix α α ℂ) (i j : α) :
    (A * splPermMat f) i j = A i (g j) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (g j)]
  · simp only [splPermMat, Matrix.of_apply, hR j, ↓reduceIte, mul_one]
  · intro k _ hkg
    have hNe : j ≠ f k := by
      intro heq
      apply hkg
      rw [heq, hL k]
    simp only [splPermMat, Matrix.of_apply, hNe, ↓reduceIte, mul_zero]
  · intro h
    exact absurd (Finset.mem_univ (g j)) h

private theorem spl_permMat_mul_permMat {α : Type*} [Fintype α] [DecidableEq α]
    (f g : α → α) :
    splPermMat f * splPermMat g = splPermMat (fun x => g (f x)) := by
  ext i j
  rw [spl_permMat_mul]
  rfl

private theorem spl_permMat_id {α : Type*} [DecidableEq α] :
    splPermMat (fun x : α => x) = (1 : Matrix α α ℂ) := by
  ext i j
  simp only [splPermMat, Matrix.of_apply, Matrix.one_apply]
  by_cases h : i = j
  · subst h
    simp only [↓reduceIte]
  · have h' : j ≠ i := Ne.symm h
    simp only [h, h', ↓reduceIte]

private theorem spl_permMat_conjTranspose {α : Type*} [DecidableEq α]
    (f g : α → α) (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x) :
    (splPermMat f)ᴴ = splPermMat g := by
  ext i j
  simp only [Matrix.conjTranspose_apply, splPermMat, Matrix.of_apply]
  by_cases h : j = g i
  · have h' : i = f j := by rw [h, hR]
    have hLhs : (if i = f j then (1 : ℂ) else 0) = 1 := by rw [h']; simp only [↓reduceIte]
    have hRhs : (if j = g i then (1 : ℂ) else 0) = 1 := by rw [h]; simp only [↓reduceIte]
    rw [hLhs, hRhs, star_one]
  · have h' : i ≠ f j := by
      intro heq
      apply h
      rw [heq, hL]
    have hLhs : (if i = f j then (1 : ℂ) else 0) = 0 := by simp only [h', ↓reduceIte]
    have hRhs : (if j = g i then (1 : ℂ) else 0) = 0 := by simp only [h, ↓reduceIte]
    rw [hLhs, hRhs, star_zero]

private theorem spl_permMat_comm_diag {α : Type*} [Fintype α] [DecidableEq α]
    (f : α → α) (d : α → ℂ) (hInv : ∀ x, d (f x) = d x) :
    splPermMat f * Matrix.diagonal d = Matrix.diagonal d * splPermMat f := by
  ext i j
  rw [spl_permMat_mul, Matrix.diagonal_mul, Matrix.diagonal_apply]
  simp only [splPermMat, Matrix.of_apply]
  by_cases h : j = f i
  · subst h
    simp only [↓reduceIte, mul_one, hInv i]
  · have h' : f i ≠ j := Ne.symm h
    simp only [h, h', ↓reduceIte, mul_zero]

private theorem spl_diag_conjTranspose {α : Type*} [DecidableEq α] (d : α → ℂ) :
    (Matrix.diagonal d)ᴴ = Matrix.diagonal fun i => star (d i) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, Matrix.diagonal_apply]
  by_cases h : i = j
  · subst h
    simp only [↓reduceIte]
  · have h' : j ≠ i := Ne.symm h
    simp only [h, h', ↓reduceIte, star_zero]

private theorem spl_diag_comm {α : Type*} [Fintype α] [DecidableEq α] (d₁ d₂ : α → ℂ) :
    Matrix.diagonal d₁ * Matrix.diagonal d₂ = Matrix.diagonal d₂ * Matrix.diagonal d₁ := by
  rw [Matrix.diagonal_mul_diagonal, Matrix.diagonal_mul_diagonal]
  congr 1
  funext i
  exact mul_comm (d₁ i) (d₂ i)

private theorem spl_invol_exp_unitary {α : Type*} [Fintype α] [DecidableEq α]
    (K : Matrix α α ℂ) (hH : Kᴴ = K) (hSq : K * K = 1) (θ : ℝ) :
    let U : Matrix α α ℂ :=
      (Real.cos θ : ℂ) • (1 : Matrix α α ℂ) - (Complex.I * (Real.sin θ : ℂ)) • K
    Uᴴ * U = 1 ∧ U * Uᴴ = 1 := by
  intro U
  have hTrig :
      (Real.cos θ : ℂ) * (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * (Real.sin θ : ℂ) = 1 := by
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add]
    have hR : Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ = 1 := by
      have h := Real.sin_sq_add_cos_sq θ
      nlinarith
    rw [hR, Complex.ofReal_one]
  have hStarC : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarS : star (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ)) := by
    rw [star_mul, Complex.star_def, Complex.conj_ofReal, Complex.conj_I]
    ring
  have hUdag :
      Uᴴ = (Real.cos θ : ℂ) • (1 : Matrix α α ℂ) + (Complex.I * (Real.sin θ : ℂ)) • K := by
    simp only [U, Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
      hH, hStarC, hStarS, neg_smul, sub_neg_eq_add]
  have hI2 : Complex.I * Complex.I = -1 := Complex.I_mul_I
  constructor
  · rw [hUdag]
    dsimp only [U]
    simp only [add_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul,
      Matrix.mul_one, hSq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    linear_combination ((1 : Matrix α α ℂ) i j) * (hTrig - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
  · rw [hUdag]
    dsimp only [U]
    simp only [sub_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul,
      Matrix.mul_one, hSq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    linear_combination ((1 : Matrix α α ℂ) i j) * (hTrig - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)

private theorem spl_h2Proj_props :
    splH2Projᴴ = splH2Proj ∧
    splH2Proj * splH2Proj = splH2Proj ∧
    splPermMat splTauH2 * splH2Proj = splH2Proj * splPermMat splTauH2 := by
  refine ⟨?_, ?_, ?_⟩
  · unfold splH2Proj
    rw [spl_diag_conjTranspose]
    congr 1; funext s
    cases splH2Active s
    · simp only [Bool.false_eq_true, ↓reduceIte, star_zero]
    · simp only [↓reduceIte, star_one]
  · unfold splH2Proj
    rw [Matrix.diagonal_mul_diagonal]
    congr 1; funext s
    cases splH2Active s
    · simp only [Bool.false_eq_true, ↓reduceIte, mul_zero]
    · simp only [↓reduceIte, mul_one]
  · exact spl_permMat_comm_diag splTauH2 _ (fun s => by rw [spl_h2Active_tauH2 s])

private theorem spl_uhopH2_dag (θ : ℝ) :
    (splUHopH2 θ)ᴴ =
      ((1 : Matrix Spl2dState Spl2dState ℂ) - splH2Proj) +
        (Real.cos θ : ℂ) • splH2Proj +
        (Complex.I * (Real.sin θ : ℂ)) • (splH2Proj * splPermMat splTauH2) := by
  have hP := spl_h2Proj_props
  have hKH2H : (splPermMat splTauH2)ᴴ = splPermMat splTauH2 :=
    spl_permMat_conjTranspose _ _ spl_tauH2_invol spl_tauH2_invol
  have hKdag : (splH2Proj * splPermMat splTauH2)ᴴ = splH2Proj * splPermMat splTauH2 := by
    rw [Matrix.conjTranspose_mul, hKH2H, hP.1, hP.2.2]
  have hStarC : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarS : star (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ)) := by
    rw [star_mul, Complex.star_def, Complex.conj_ofReal, Complex.conj_I]; ring
  unfold splUHopH2
  simp only [Matrix.conjTranspose_sub, Matrix.conjTranspose_add, Matrix.conjTranspose_smul,
    Matrix.conjTranspose_one, hP.1, hKdag, hStarC, hStarS, neg_smul, sub_neg_eq_add]

private theorem spl_uhopH2_unitary (θ : ℝ) :
    (splUHopH2 θ)ᴴ * splUHopH2 θ = 1 ∧ splUHopH2 θ * (splUHopH2 θ)ᴴ = 1 := by
  have hP := spl_h2Proj_props
  have hKH2Sq : splPermMat splTauH2 * splPermMat splTauH2 = 1 := by
    rw [spl_permMat_mul_permMat, ← spl_permMat_id]; congr 1; funext s; exact spl_tauH2_invol s
  set P := splH2Proj
  set Q := (1 : Matrix Spl2dState Spl2dState ℂ) - P
  set K := P * splPermMat splTauH2
  have hPP : P * P = P := hP.2.1
  have hQP : Q * P = 0 := by dsimp only [Q]; rw [sub_mul, Matrix.one_mul, hPP, sub_self]
  have hPQ : P * Q = 0 := by dsimp only [Q]; rw [mul_sub, Matrix.mul_one, hPP, sub_self]
  have hQQ : Q * Q = Q := by dsimp only [Q]; rw [mul_sub, Matrix.mul_one, hQP, sub_zero]
  have hPK : P * K = K := by dsimp only [K]; rw [← Matrix.mul_assoc, hPP]
  have hKP : K * P = K := by dsimp only [K]; rw [Matrix.mul_assoc, hP.2.2, ← Matrix.mul_assoc, hPP]
  have hQK : Q * K = 0 := by
    dsimp only [Q, K]; rw [sub_mul, Matrix.one_mul, ← Matrix.mul_assoc, hPP, sub_self]
  have hKQ : K * Q = 0 := by
    dsimp only [Q, K]
    rw [mul_sub, Matrix.mul_one, Matrix.mul_assoc, hP.2.2, ← Matrix.mul_assoc, hPP, sub_self]
  have hKK : K * K = P := by
    dsimp only [K]
    calc P * splPermMat splTauH2 * (P * splPermMat splTauH2)
        = P * (splPermMat splTauH2 * P) * splPermMat splTauH2 := by simp only [Matrix.mul_assoc]
      _ = P * (P * splPermMat splTauH2) * splPermMat splTauH2 := by rw [hP.2.2]
      _ = (P * P) * (splPermMat splTauH2 * splPermMat splTauH2) := by simp only [Matrix.mul_assoc]
      _ = P * 1 := by rw [hPP, hKH2Sq]
      _ = P := Matrix.mul_one P
  have hTrig :
      (Real.cos θ : ℂ) * (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * (Real.sin θ : ℂ) = 1 := by
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add]
    have hR : Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ = 1 := by
      have h := Real.sin_sq_add_cos_sq θ
      nlinarith
    rw [hR, Complex.ofReal_one]
  have hI2 : Complex.I * Complex.I = -1 := Complex.I_mul_I
  have hQPsum : Q + P = 1 := sub_add_cancel _ _
  constructor
  · rw [spl_uhopH2_dag θ]; unfold splUHopH2
    change (Q + (Real.cos θ : ℂ) • P + (Complex.I * (Real.sin θ : ℂ)) • K) *
      (Q + (Real.cos θ : ℂ) • P - (Complex.I * (Real.sin θ : ℂ)) • K) = 1
    simp only [add_mul, mul_add, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
      hQQ, hQP, hPQ, hPP, hQK, hKQ, hPK, hKP, hKK, smul_zero, add_zero, zero_add]
    rw [← hQPsum]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    linear_combination (P i j) * (hTrig - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
  · rw [spl_uhopH2_dag θ]; unfold splUHopH2
    change (Q + (Real.cos θ : ℂ) • P - (Complex.I * (Real.sin θ : ℂ)) • K) *
      (Q + (Real.cos θ : ℂ) • P + (Complex.I * (Real.sin θ : ℂ)) • K) = 1
    simp only [sub_mul, add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
      hQQ, hQP, hPQ, hPP, hQK, hKQ, hPK, hKP, hKK, smul_zero, add_zero, zero_add, sub_zero]
    rw [← hQPsum]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    linear_combination (P i j) * (hTrig - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)

private theorem spl_conj_uhopH2_zero (θ : ℝ) (M : Matrix Spl2dState Spl2dState ℂ) (s t : Spl2dState)
    (h00 : M s t = 0) (h01 : M s (splTauH2 t) = 0)
    (h10 : M (splTauH2 s) t = 0) (h11 : M (splTauH2 s) (splTauH2 t) = 0) :
    ((splUHopH2 θ)ᴴ * M * splUHopH2 θ) s t = 0 := by
  let d : Spl2dState → ℂ := fun x => if splH2Active x = true then (Real.cos θ : ℂ) else 1
  let p : Spl2dState → ℂ := fun x => if splH2Active x = true then (1 : ℂ) else 0
  have hU : splUHopH2 θ =
      Matrix.diagonal d - (Complex.I * (Real.sin θ : ℂ)) • (Matrix.diagonal p * splPermMat splTauH2) := by
    unfold splUHopH2 splH2Proj
    ext i j
    simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, Matrix.one_apply,
      Matrix.diagonal_apply, smul_eq_mul, d, p]
    by_cases hij : i = j
    · subst hij
      cases splH2Active i
      · simp only [Bool.false_eq_true, ↓reduceIte]; ring
      · simp only [↓reduceIte]; ring
    · simp only [hij, ↓reduceIte]; ring
  have hUd : (splUHopH2 θ)ᴴ =
      Matrix.diagonal d + (Complex.I * (Real.sin θ : ℂ)) • (Matrix.diagonal p * splPermMat splTauH2) := by
    rw [spl_uhopH2_dag θ]
    unfold splH2Proj
    ext i j
    simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, Matrix.one_apply,
      Matrix.diagonal_apply, smul_eq_mul, d, p]
    by_cases hij : i = j
    · subst hij
      cases splH2Active i
      · simp only [Bool.false_eq_true, ↓reduceIte]; ring
      · simp only [↓reduceIte]; ring
    · simp only [hij, ↓reduceIte]; ring
  have hPermP : Matrix.diagonal p * splPermMat splTauH2 = splPermMat splTauH2 * Matrix.diagonal p :=
    spl_h2Proj_props.2.2.symm
  rw [hUd, hU]
  simp only [add_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
    Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
  have h1 : (Matrix.diagonal d * M * Matrix.diagonal d) s t = 0 := by
    rw [Matrix.mul_diagonal, Matrix.diagonal_mul, h00]; ring
  have h2 : (Matrix.diagonal d * M * (Matrix.diagonal p * splPermMat splTauH2)) s t = 0 := by
    rw [hPermP, ← Matrix.mul_assoc, Matrix.mul_diagonal,
      spl_mul_permMat_bij splTauH2 splTauH2 spl_tauH2_invol spl_tauH2_invol,
      Matrix.diagonal_mul, h01]; ring
  have h3 : (Matrix.diagonal p * splPermMat splTauH2 * M * Matrix.diagonal d) s t = 0 := by
    rw [Matrix.mul_diagonal, Matrix.mul_assoc, Matrix.diagonal_mul, spl_permMat_mul, h10]; ring
  have h4 : (Matrix.diagonal p * splPermMat splTauH2 * M *
      (Matrix.diagonal p * splPermMat splTauH2)) s t = 0 := by
    rw [hPermP, ← Matrix.mul_assoc, Matrix.mul_diagonal,
      spl_mul_permMat_bij splTauH2 splTauH2 spl_tauH2_invol spl_tauH2_invol,
      Matrix.mul_assoc, spl_permMat_mul, Matrix.diagonal_mul, h11]; ring
  rw [h1, h2, h3, h4]
  ring

private theorem spl_uelec_unitary (g_sq : ℝ) :
    (splUElec g_sq)ᴴ * splUElec g_sq = 1 ∧ splUElec g_sq * (splUElec g_sq)ᴴ = 1 := by
  constructor
  · unfold splUElec
    rw [spl_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 :
        (fun s : Spl2dState =>
          star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * splTotalElecSqR s)) *
          Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * splTotalElecSqR s)) =
        fun _ => (1 : ℂ) := by
      funext s
      rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj_mul]
    rw [h1, Matrix.diagonal_one]
  · unfold splUElec
    rw [spl_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 :
        (fun s : Spl2dState =>
          Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * splTotalElecSqR s) *
          star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * splTotalElecSqR s))) =
        fun _ => (1 : ℂ) := by
      funext s
      rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_mul_conj]
    rw [h1, Matrix.diagonal_one]

private theorem spl_plaqProj0_props (p : Fin 3) :
    (splPlaqProj0 p)ᴴ = splPlaqProj0 p ∧ splPlaqProj0 p * splPlaqProj0 p = splPlaqProj0 p := by
  have hPdag : (splPermMat (splPlaqShift p))ᴴ = splPermMat (splPlaqShiftInv p) :=
    spl_permMat_conjTranspose (splPlaqShift p) (splPlaqShiftInv p)
      (spl_plaqShift_inv_left p) (spl_plaqShift_inv_right p)
  have hP2dag : (splPermMat (splPlaqShiftInv p))ᴴ = splPermMat (splPlaqShift p) :=
    spl_permMat_conjTranspose (splPlaqShiftInv p) (splPlaqShift p)
      (spl_plaqShift_inv_right p) (spl_plaqShift_inv_left p)
  have hPP : splPermMat (splPlaqShift p) * splPermMat (splPlaqShift p) =
      splPermMat (splPlaqShiftInv p) := by
    rw [spl_permMat_mul_permMat]; congr 1; funext s; exact spl_plaqShift_sq p s
  have hP2P2 : splPermMat (splPlaqShiftInv p) * splPermMat (splPlaqShiftInv p) =
      splPermMat (splPlaqShift p) := by
    rw [spl_permMat_mul_permMat]; congr 1; funext s; exact spl_plaqShiftInv_sq p s
  have hPP2 : splPermMat (splPlaqShift p) * splPermMat (splPlaqShiftInv p) = 1 := by
    rw [spl_permMat_mul_permMat, ← spl_permMat_id]; congr 1; funext s
    exact spl_plaqShift_inv_left p s
  have hP2P : splPermMat (splPlaqShiftInv p) * splPermMat (splPlaqShift p) = 1 := by
    rw [spl_permMat_mul_permMat, ← spl_permMat_id]; congr 1; funext s
    exact spl_plaqShift_inv_right p s
  have hStar3 : star (((1 / 3 : ℝ) : ℂ)) = ((1 / 3 : ℝ) : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  constructor
  · unfold splPlaqProj0
    simp only [Matrix.conjTranspose_smul, Matrix.conjTranspose_add, Matrix.conjTranspose_one,
      hStar3, hPdag, hP2dag]
    congr 1; ext i j; simp only [Matrix.add_apply]; ring
  · unfold splPlaqProj0
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    have hExp :
        ((1 : Matrix Spl2dState Spl2dState ℂ) +
          splPermMat (splPlaqShift p) + splPermMat (splPlaqShiftInv p)) *
        (1 + splPermMat (splPlaqShift p) + splPermMat (splPlaqShiftInv p)) =
        (3 : ℂ) • (1 + splPermMat (splPlaqShift p) + splPermMat (splPlaqShiftInv p)) := by
      simp only [add_mul, mul_add, Matrix.one_mul, Matrix.mul_one, hPP, hP2P2, hPP2, hP2P]
      ext i j; simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]; ring
    rw [hExp, smul_smul]
    congr 1; push_cast; norm_num

private theorem spl_uplaq_unitary (p : Fin 3) (β : ℝ) :
    (splUPlaq p β)ᴴ * splUPlaq p β = 1 ∧ splUPlaq p β * (splUPlaq p β)ᴴ = 1 := by
  have hH := (spl_plaqProj0_props p).1
  have hSq := (spl_plaqProj0_props p).2
  have hQ1 : splPlaqProj0 p * (1 - splPlaqProj0 p) = 0 := by
    rw [mul_sub, Matrix.mul_one, hSq, sub_self]
  have hQ2 : (1 - splPlaqProj0 p) * splPlaqProj0 p = 0 := by
    rw [sub_mul, Matrix.one_mul, hSq, sub_self]
  have hQ3 : (1 - splPlaqProj0 p) * (1 - splPlaqProj0 p) = 1 - splPlaqProj0 p := by
    rw [mul_sub, Matrix.mul_one, hQ2, sub_zero]
  have hDag :
      (splUPlaq p β)ᴴ =
        star (Vibe.Base.RealAnalysis.phaseC (-2 * β)) • splPlaqProj0 p +
        star (Vibe.Base.RealAnalysis.phaseC β) • (1 - splPlaqProj0 p) := by
    unfold splUPlaq
    simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_sub,
      Matrix.conjTranspose_one, hH]
  have hPh0L :
      star (Vibe.Base.RealAnalysis.phaseC (-2 * β)) *
        Vibe.Base.RealAnalysis.phaseC (-2 * β) = 1 := by
    rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj_mul]
  have hPh0R :
      Vibe.Base.RealAnalysis.phaseC (-2 * β) *
        star (Vibe.Base.RealAnalysis.phaseC (-2 * β)) = 1 := by
    rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_mul_conj]
  have hPh1L :
      star (Vibe.Base.RealAnalysis.phaseC β) * Vibe.Base.RealAnalysis.phaseC β = 1 := by
    rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj_mul]
  have hPh1R :
      Vibe.Base.RealAnalysis.phaseC β * star (Vibe.Base.RealAnalysis.phaseC β) = 1 := by
    rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_mul_conj]
  constructor
  · rw [hDag]; unfold splUPlaq
    simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
      hSq, hQ1, hQ2, hQ3, smul_zero, add_zero, zero_add, hPh0R, hPh1R, one_smul]
    rw [add_comm, sub_add_cancel]
  · rw [hDag]; unfold splUPlaq
    simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
      hSq, hQ1, hQ2, hQ3, smul_zero, add_zero, zero_add, hPh0L, hPh1L, one_smul]
    rw [add_comm, sub_add_cancel]

private theorem spl_uplaq_comm_diag (p : Fin 3) (β : ℝ) (d : Spl2dState → ℂ)
    (h1 : ∀ s, d (splPlaqShift p s) = d s) (h2 : ∀ s, d (splPlaqShiftInv p s) = d s) :
    splUPlaq p β * Matrix.diagonal d = Matrix.diagonal d * splUPlaq p β := by
  have hC1 : splPermMat (splPlaqShift p) * Matrix.diagonal d =
      Matrix.diagonal d * splPermMat (splPlaqShift p) :=
    spl_permMat_comm_diag (splPlaqShift p) d h1
  have hC2 : splPermMat (splPlaqShiftInv p) * Matrix.diagonal d =
      Matrix.diagonal d * splPermMat (splPlaqShiftInv p) :=
    spl_permMat_comm_diag (splPlaqShiftInv p) d h2
  have hProj : splPlaqProj0 p * Matrix.diagonal d = Matrix.diagonal d * splPlaqProj0 p := by
    unfold splPlaqProj0
    simp only [Matrix.smul_mul, Matrix.mul_smul, add_mul, mul_add, Matrix.one_mul, Matrix.mul_one,
      hC1, hC2]
  unfold splUPlaq
  simp only [add_mul, mul_add, sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul,
    Matrix.one_mul, Matrix.mul_one, hProj]

private theorem spl_unitary_mul {α : Type*} [Fintype α] [DecidableEq α]
    (A B : Matrix α α ℂ) (hAL : Aᴴ * A = 1) (hAR : A * Aᴴ = 1)
    (hBL : Bᴴ * B = 1) (hBR : B * Bᴴ = 1) :
    (A * B)ᴴ * (A * B) = 1 ∧ (A * B) * (A * B)ᴴ = 1 := by
  constructor
  · rw [Matrix.conjTranspose_mul]
    calc Bᴴ * Aᴴ * (A * B) = Bᴴ * (Aᴴ * A) * B := by simp only [Matrix.mul_assoc]
      _ = Bᴴ * 1 * B := by rw [hAL]
      _ = Bᴴ * B := by rw [Matrix.mul_one]
      _ = 1 := hBL
  · rw [Matrix.conjTranspose_mul]
    calc A * B * (Bᴴ * Aᴴ) = A * (B * Bᴴ) * Aᴴ := by simp only [Matrix.mul_assoc]
      _ = A * 1 * Aᴴ := by rw [hBR]
      _ = A * Aᴴ := by rw [Matrix.mul_one]
      _ = 1 := hAR

private theorem spl_comm_mul {α : Type*} [Fintype α] [DecidableEq α]
    (A B G : Matrix α α ℂ) (hA : A * G = G * A) (hB : B * G = G * B) :
    (A * B) * G = G * (A * B) := by
  calc A * B * G = A * (B * G) := by simp only [Matrix.mul_assoc]
    _ = A * (G * B) := by rw [hB]
    _ = (A * G) * B := by simp only [Matrix.mul_assoc]
    _ = (G * A) * B := by rw [hA]
    _ = G * (A * B) := by simp only [Matrix.mul_assoc]

private theorem spl_uplaq_comm_uplaq (p q : Fin 3) (β₁ β₂ : ℝ) :
    splUPlaq p β₁ * splUPlaq q β₂ = splUPlaq q β₂ * splUPlaq p β₁ := by
  have hShiftComm : ∀ f₁ f₂ : Spl2dState → Spl2dState,
      (∀ s, f₂ (f₁ s) = f₁ (f₂ s)) →
      splPermMat f₁ * splPermMat f₂ = splPermMat f₂ * splPermMat f₁ := by
    intro f₁ f₂ hC
    rw [spl_permMat_mul_permMat, spl_permMat_mul_permMat]
    congr 1; funext s; exact hC s
  have hSS : ∀ s, splPlaqShift q (splPlaqShift p s) = splPlaqShift p (splPlaqShift q s) := by
    intro s; rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
    fin_cases p <;> fin_cases q <;>
      simp [splPlaqShift, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]
  have hSI : ∀ s, splPlaqShiftInv q (splPlaqShift p s) = splPlaqShift p (splPlaqShiftInv q s) := by
    intro s; rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
    fin_cases p <;> fin_cases q <;>
      simp [splPlaqShift, splPlaqShiftInv, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]
  have hIS : ∀ s, splPlaqShift q (splPlaqShiftInv p s) = splPlaqShiftInv p (splPlaqShift q s) := by
    intro s; rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
    fin_cases p <;> fin_cases q <;>
      simp [splPlaqShift, splPlaqShiftInv, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]
  have hII : ∀ s, splPlaqShiftInv q (splPlaqShiftInv p s) = splPlaqShiftInv p (splPlaqShiftInv q s) := by
    intro s; rcases s with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
    fin_cases p <;> fin_cases q <;>
      simp [splPlaqShiftInv, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]
  have hProj : splPlaqProj0 p * splPlaqProj0 q = splPlaqProj0 q * splPlaqProj0 p := by
    have hC_SS := hShiftComm (splPlaqShift p) (splPlaqShift q) hSS
    have hC_SI := hShiftComm (splPlaqShift p) (splPlaqShiftInv q) hSI
    have hC_IS := hShiftComm (splPlaqShiftInv p) (splPlaqShift q) hIS
    have hC_II := hShiftComm (splPlaqShiftInv p) (splPlaqShiftInv q) hII
    unfold splPlaqProj0
    simp only [Matrix.smul_mul, Matrix.mul_smul, add_mul, mul_add,
      Matrix.one_mul, Matrix.mul_one]
    rw [hC_SS, hC_SI, hC_IS, hC_II]
    ext i j
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
    ring
  unfold splUPlaq
  simp only [add_mul, mul_add, sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
    Matrix.one_mul, Matrix.mul_one, hProj]
  ext i j; simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]; ring

private theorem spl_conj_invol_entry (f : Spl2dState → Spl2dState)
    (hInv : ∀ x, f (f x) = x) (θ : ℝ) (M : Matrix Spl2dState Spl2dState ℂ)
    (s t : Spl2dState) :
    (((Real.cos θ : ℂ) • (1 : Matrix Spl2dState Spl2dState ℂ) +
        (Complex.I * (Real.sin θ : ℂ)) • splPermMat f) * M *
      ((Real.cos θ : ℂ) • (1 : Matrix Spl2dState Spl2dState ℂ) -
        (Complex.I * (Real.sin θ : ℂ)) • splPermMat f)) s t =
    ((Real.cos θ : ℂ) * (Real.cos θ : ℂ)) * M s t -
    ((Real.cos θ : ℂ) * (Complex.I * (Real.sin θ : ℂ))) * M s (f t) +
    ((Complex.I * (Real.sin θ : ℂ)) * (Real.cos θ : ℂ)) * M (f s) t -
    ((Complex.I * (Real.sin θ : ℂ)) * (Complex.I * (Real.sin θ : ℂ))) * M (f s) (f t) := by
  simp only [add_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
    Matrix.mul_one, smul_smul, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
    spl_permMat_mul, spl_mul_permMat_bij f f hInv hInv]
  ring

private theorem spl_uhop_dag (f : Spl2dState → Spl2dState) (hInv : ∀ x, f (f x) = x) (θ : ℝ) :
    ((Real.cos θ : ℂ) • (1 : Matrix Spl2dState Spl2dState ℂ) -
      (Complex.I * (Real.sin θ : ℂ)) • splPermMat f)ᴴ =
    (Real.cos θ : ℂ) • (1 : Matrix Spl2dState Spl2dState ℂ) +
      (Complex.I * (Real.sin θ : ℂ)) • splPermMat f := by
  have hK : (splPermMat f)ᴴ = splPermMat f := spl_permMat_conjTranspose f f hInv hInv
  have hStarC : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarS : star (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ)) := by
    rw [star_mul, Complex.star_def, Complex.conj_ofReal, Complex.conj_I]; ring
  simp only [Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
    hK, hStarC, hStarS, neg_smul, sub_neg_eq_add]

private theorem spl_comm_diag_of_preserve {α : Type*} [Fintype α] [DecidableEq α]
    (M : Matrix α α ℂ) (d : α → ℂ)
    (hZero : ∀ s t : α, d s ≠ d t → M s t = 0) :
    M * Matrix.diagonal d = Matrix.diagonal d * M := by
  ext s t
  rw [Matrix.mul_diagonal, Matrix.diagonal_mul]
  by_cases h : d s = d t
  · rw [h, mul_comm]
  · rw [hZero s t h, zero_mul, mul_zero]

private theorem spl_uplaq0_expand (β : ℝ) :
    ∃ a b : ℂ,
      splUPlaq 0 β =
        a • (1 : Matrix Spl2dState Spl2dState ℂ) +
        b • splPermMat (splPlaqShift 0) +
        b • splPermMat (splPlaqShiftInv 0) ∧
      (splUPlaq 0 β)ᴴ =
        star a • (1 : Matrix Spl2dState Spl2dState ℂ) +
        star b • splPermMat (splPlaqShift 0) +
        star b • splPermMat (splPlaqShiftInv 0) := by
  let p0 : ℂ := Vibe.Base.RealAnalysis.phaseC (-2 * β)
  let p1 : ℂ := Vibe.Base.RealAnalysis.phaseC β
  let a : ℂ := p0 * ((1 / 3 : ℝ) : ℂ) + p1 * (1 - ((1 / 3 : ℝ) : ℂ))
  let b : ℂ := (p0 - p1) * ((1 / 3 : ℝ) : ℂ)
  have hEq :
      splUPlaq 0 β =
        a • (1 : Matrix Spl2dState Spl2dState ℂ) +
        b • splPermMat (splPlaqShift 0) +
        b • splPermMat (splPlaqShiftInv 0) := by
    unfold splUPlaq splPlaqProj0
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, a, b, p0, p1]
    ring
  have hPdag : (splPermMat (splPlaqShift 0))ᴴ = splPermMat (splPlaqShiftInv 0) :=
    spl_permMat_conjTranspose _ _ (spl_plaqShift_inv_left 0) (spl_plaqShift_inv_right 0)
  have hP2dag : (splPermMat (splPlaqShiftInv 0))ᴴ = splPermMat (splPlaqShift 0) :=
    spl_permMat_conjTranspose _ _ (spl_plaqShift_inv_right 0) (spl_plaqShift_inv_left 0)
  refine ⟨a, b, hEq, ?_⟩
  rw [hEq]
  simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
    hPdag, hP2dag]
  ext i j
  simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  ring

private theorem spl_m1_props (β : ℝ) :
    let M1 : Matrix Spl2dState Spl2dState ℂ := (splUPlaq 0 β)ᴴ * splLinkObs 6 * splUPlaq 0 β
    (∀ s t : Spl2dState, s.v ≠ t.v → M1 s t = 0) ∧
    (∀ s t : Spl2dState, s.e9 ≠ t.e9 → M1 s t = 0) ∧
    (∀ s t : Spl2dState, (s.v = 6 ∨ s.v = 7) → (t.v = 6 ∨ t.v = 7) →
      M1 s (splTauV t) = M1 (splTauV s) t) := by
  intro M1
  obtain ⟨a, b, hU, hUd⟩ := spl_uplaq0_expand β
  have hEntry : ∀ s t : Spl2dState,
      M1 s t =
        (star a * a) * splLinkObs 6 s t +
        (star a * b) * splLinkObs 6 s (splPlaqShiftInv 0 t) +
        (star a * b) * splLinkObs 6 s (splPlaqShift 0 t) +
        (star b * a) * splLinkObs 6 (splPlaqShift 0 s) t +
        (star b * b) * splLinkObs 6 (splPlaqShift 0 s) (splPlaqShiftInv 0 t) +
        (star b * b) * splLinkObs 6 (splPlaqShift 0 s) (splPlaqShift 0 t) +
        (star b * a) * splLinkObs 6 (splPlaqShiftInv 0 s) t +
        (star b * b) * splLinkObs 6 (splPlaqShiftInv 0 s) (splPlaqShiftInv 0 t) +
        (star b * b) * splLinkObs 6 (splPlaqShiftInv 0 s) (splPlaqShift 0 t) := by
    intro s t
    dsimp only [M1]
    rw [hUd, hU]
    simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one,
      smul_smul, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, spl_permMat_mul,
      spl_mul_permMat_bij (splPlaqShift 0) (splPlaqShiftInv 0)
        (spl_plaqShift_inv_left 0) (spl_plaqShift_inv_right 0),
      spl_mul_permMat_bij (splPlaqShiftInv 0) (splPlaqShift 0)
        (spl_plaqShift_inv_right 0) (spl_plaqShift_inv_left 0)]
    ring
  have hDiagZero : ∀ x y : Spl2dState, x ≠ y → splLinkObs 6 x y = 0 := by
    intro x y hxy
    unfold splLinkObs
    rw [Matrix.diagonal_apply]
    simp only [hxy, ↓reduceIte]
  have hP0v : ∀ x : Spl2dState, (splPlaqShift 0 x).v = x.v := fun _ => rfl
  have hP0iv : ∀ x : Spl2dState, (splPlaqShiftInv 0 x).v = x.v := fun _ => rfl
  have hP0e9 : ∀ x : Spl2dState, (splPlaqShift 0 x).e9 = x.e9 := fun _ => rfl
  have hP0ie9 : ∀ x : Spl2dState, (splPlaqShiftInv 0 x).e9 = x.e9 := fun _ => rfl
  have hNeOfV : ∀ x y : Spl2dState, x.v ≠ y.v → x ≠ y := fun x y h heq => h (by rw [heq])
  have hNeOfE9 : ∀ x y : Spl2dState, x.e9 ≠ y.e9 → x ≠ y := fun x y h heq => h (by rw [heq])
  refine ⟨?_, ?_, ?_⟩
  · intro s t hv
    rw [hEntry s t]
    rw [hDiagZero _ _ (hNeOfV _ _ hv),
      hDiagZero _ _ (hNeOfV _ _ (by rw [hP0iv]; exact hv)),
      hDiagZero _ _ (hNeOfV _ _ (by rw [hP0v]; exact hv)),
      hDiagZero _ _ (hNeOfV _ _ (by rw [hP0v]; exact hv)),
      hDiagZero _ _ (hNeOfV _ _ (by rw [hP0v, hP0iv]; exact hv)),
      hDiagZero _ _ (hNeOfV _ _ (by rw [hP0v, hP0v]; exact hv)),
      hDiagZero _ _ (hNeOfV _ _ (by rw [hP0iv]; exact hv)),
      hDiagZero _ _ (hNeOfV _ _ (by rw [hP0iv, hP0iv]; exact hv)),
      hDiagZero _ _ (hNeOfV _ _ (by rw [hP0iv, hP0v]; exact hv))]
    ring
  · intro s t he9
    rw [hEntry s t]
    rw [hDiagZero _ _ (hNeOfE9 _ _ he9),
      hDiagZero _ _ (hNeOfE9 _ _ (by rw [hP0ie9]; exact he9)),
      hDiagZero _ _ (hNeOfE9 _ _ (by rw [hP0e9]; exact he9)),
      hDiagZero _ _ (hNeOfE9 _ _ (by rw [hP0e9]; exact he9)),
      hDiagZero _ _ (hNeOfE9 _ _ (by rw [hP0e9, hP0ie9]; exact he9)),
      hDiagZero _ _ (hNeOfE9 _ _ (by rw [hP0e9, hP0e9]; exact he9)),
      hDiagZero _ _ (hNeOfE9 _ _ (by rw [hP0ie9]; exact he9)),
      hDiagZero _ _ (hNeOfE9 _ _ (by rw [hP0ie9, hP0ie9]; exact he9)),
      hDiagZero _ _ (hNeOfE9 _ _ (by rw [hP0ie9, hP0e9]; exact he9))]
    ring
  · intro s t hs _ht
    have hTauP0 : ∀ x : Spl2dState, splTauV (splPlaqShift 0 x) = splPlaqShift 0 (splTauV x) := by
      intro x; rcases x with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
      fin_cases m <;>
        simp [splTauV, splPlaqShift, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]
    have hTauP0i : ∀ x : Spl2dState, splTauV (splPlaqShiftInv 0 x) = splPlaqShiftInv 0 (splTauV x) := by
      intro x; rcases x with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
      fin_cases m <;>
        simp [splTauV, splPlaqShiftInv, sub_eq_add_neg, add_assoc, add_comm, add_left_comm]
    have hTauE6 : ∀ x : Spl2dState, (x.v = 6 ∨ x.v = 7) → (splTauV x).e6 = x.e6 := by
      intro x hx; rcases x with ⟨m, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9⟩
      rcases hx with hm | hm
      · change m = 6 at hm; subst hm; rfl
      · change m = 7 at hm; subst hm; rfl
    have hObsSwap : ∀ x y : Spl2dState, (x.v = 6 ∨ x.v = 7) →
        splLinkObs 6 x (splTauV y) = splLinkObs 6 (splTauV x) y := by
      intro x y hx
      unfold splLinkObs
      rw [Matrix.diagonal_apply, Matrix.diagonal_apply]
      have hIff : x = splTauV y ↔ splTauV x = y := by
        constructor
        · intro h; rw [h, spl_tauV_invol]
        · intro h; rw [← h, spl_tauV_invol]
      by_cases hEq : x = splTauV y
      · have hE6 : (splTauV y).e6 = y.e6 := by
          have h1 := hTauE6 x hx
          rw [hEq, spl_tauV_invol] at h1
          exact h1.symm
        rw [hEq]
        simp only [spl_tauV_invol, ↓reduceIte]
        change ((splTauV y).e6.val : ℂ) = (y.e6.val : ℂ)
        rw [hE6]
      · have hNe2 : splTauV x ≠ y := fun h => hEq (hIff.mpr h)
        simp only [hEq, hNe2, ↓reduceIte]
    rw [hEntry s (splTauV t), hEntry (splTauV s) t]
    rw [← hTauP0i t, ← hTauP0 t, ← hTauP0 s, ← hTauP0i s]
    rw [hObsSwap s t hs,
      hObsSwap s (splPlaqShiftInv 0 t) hs,
      hObsSwap s (splPlaqShift 0 t) hs,
      hObsSwap (splPlaqShift 0 s) t (by rw [hP0v]; exact hs),
      hObsSwap (splPlaqShift 0 s) (splPlaqShiftInv 0 t) (by rw [hP0v]; exact hs),
      hObsSwap (splPlaqShift 0 s) (splPlaqShift 0 t) (by rw [hP0v]; exact hs),
      hObsSwap (splPlaqShiftInv 0 s) t (by rw [hP0iv]; exact hs),
      hObsSwap (splPlaqShiftInv 0 s) (splPlaqShiftInv 0 t) (by rw [hP0iv]; exact hs),
      hObsSwap (splPlaqShiftInv 0 s) (splPlaqShift 0 t) (by rw [hP0iv]; exact hs)]

private theorem spl_conj_preserves_e9_vanish (f : Spl2dState → Spl2dState)
    (hInv : ∀ x, f (f x) = x) (hE9 : ∀ x, (f x).e9 = x.e9) (θ : ℝ)
    (M : Matrix Spl2dState Spl2dState ℂ)
    (hM : ∀ s t : Spl2dState, s.e9 ≠ t.e9 → M s t = 0) :
    ∀ s t : Spl2dState, s.e9 ≠ t.e9 →
      (((Real.cos θ : ℂ) • (1 : Matrix Spl2dState Spl2dState ℂ) -
          (Complex.I * (Real.sin θ : ℂ)) • splPermMat f)ᴴ * M *
        ((Real.cos θ : ℂ) • (1 : Matrix Spl2dState Spl2dState ℂ) -
          (Complex.I * (Real.sin θ : ℂ)) • splPermMat f)) s t = 0 := by
  intro s t hNe
  rw [spl_uhop_dag f hInv θ, spl_conj_invol_entry f hInv θ M s t]
  rw [hM s t hNe,
    hM s (f t) (by rw [hE9 t]; exact hNe),
    hM (f s) t (by rw [hE9 s]; exact hNe),
    hM (f s) (f t) (by rw [hE9 s, hE9 t]; exact hNe)]
  ring

private theorem spl_tauV_mem67_iff (s : Spl2dState) :
    ((splTauV s).v = 6 ∨ (splTauV s).v = 7) ↔ (s.v = 6 ∨ s.v = 7) := by
  rcases s with ⟨m, _, _, _, _, _, _, _, _, _, _⟩
  fin_cases m <;> simp [splTauV, Fin.ext_iff]

private theorem spl_tauV_e9_of_not67 (s : Spl2dState) (h : ¬ (s.v = 6 ∨ s.v = 7)) :
    (splTauV s).e9 = s.e9 := by
  rcases s with ⟨m, _, _, _, _, _, _, _, _, _, _⟩
  dsimp only at h
  fin_cases m
  · rfl
  · rfl
  · rfl
  · rfl
  · rfl
  · rfl
  · exact absurd (Or.inl rfl) h
  · exact absurd (Or.inr rfl) h

private theorem spl_tauV_ne0_of_ge2 (s : Spl2dState) (h : 2 ≤ s.v.val) : (splTauV s).v ≠ 0 := by
  rcases s with ⟨m, _, _, _, _, _, _, _, _, _, _⟩
  dsimp only at h
  fin_cases m
  · exact absurd h (by decide)
  · exact absurd h (by decide)
  · simp [splTauV, Fin.ext_iff]
  · simp [splTauV, Fin.ext_iff]
  · simp [splTauV, Fin.ext_iff]
  · simp [splTauV, Fin.ext_iff]
  · simp [splTauV, Fin.ext_iff]
  · simp [splTauV, Fin.ext_iff]

private theorem spl_tauH2_ge2 (s : Spl2dState) (h : 2 ≤ s.v.val) : 2 ≤ (splTauH2 s).v.val := by
  rcases s with ⟨m, _, _, _, _, _, _, _, _, _, _⟩
  dsimp only at h
  fin_cases m
  · exact absurd h (by decide)
  · exact absurd h (by decide)
  · simp [splTauH2]
  · simp [splTauH2]
  · simp [splTauH2]
  · simp [splTauH2]
  · simp [splTauH2]
  · simp [splTauH2]

private theorem spl_tauH1_ge2_of_ge4 (s : Spl2dState) (h : 4 ≤ s.v.val) : 2 ≤ (splTauH1 s).v.val := by
  rcases s with ⟨m, _, _, _, _, _, _, _, _, _, _⟩
  dsimp only at h
  fin_cases m
  · exact absurd h (by decide)
  · exact absurd h (by decide)
  · exact absurd h (by decide)
  · exact absurd h (by decide)
  · simp [splTauH1]
  · simp [splTauH1]
  · simp [splTauH1]
  · simp [splTauH1]

private def splStateZero : Spl2dState :=
  ⟨⟨0, by decide⟩, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0⟩

private theorem spl_phaseC_neg_pi :
    Vibe.Base.RealAnalysis.phaseC (-2 * (Real.pi / 2)) = -1 := by
  have hArg : -2 * (Real.pi / 2) = -Real.pi := by ring
  rw [hArg, Vibe.Base.RealAnalysis.phaseC_eq, Real.cos_neg, Real.sin_neg,
    Real.cos_pi, Real.sin_pi]
  simp only [Complex.ofReal_neg, Complex.ofReal_one, Complex.ofReal_zero, neg_zero, zero_mul,
    add_zero]

private theorem spl_phaseC_pi_div_two :
    Vibe.Base.RealAnalysis.phaseC (Real.pi / 2) = Complex.I := by
  rw [Vibe.Base.RealAnalysis.phaseC_eq, Real.cos_pi_div_two, Real.sin_pi_div_two]
  simp only [Complex.ofReal_zero, Complex.ofReal_one, zero_add, one_mul]

private theorem spl_inside_cone_witness :
    let M1 := (splUPlaq 0 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 0 (Real.pi / 2)
    M1 * splLinkObs 7 ≠ splLinkObs 7 * M1 := by
  intro M1 hComm
  let a : ℂ := ((-1 : ℂ) + (2 : ℂ) * Complex.I) / 3
  let b : ℂ := ((-1 : ℂ) - Complex.I) / 3
  have hU :
      splUPlaq 0 (Real.pi / 2) =
        a • (1 : Matrix Spl2dState Spl2dState ℂ) +
        b • splPermMat (splPlaqShift 0) +
        b • splPermMat (splPlaqShiftInv 0) := by
    unfold splUPlaq splPlaqProj0
    rw [spl_phaseC_neg_pi, spl_phaseC_pi_div_two]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, a, b]
    push_cast
    ring
  have hPdag : (splPermMat (splPlaqShift 0))ᴴ = splPermMat (splPlaqShiftInv 0) :=
    spl_permMat_conjTranspose _ _ (spl_plaqShift_inv_left 0) (spl_plaqShift_inv_right 0)
  have hP2dag : (splPermMat (splPlaqShiftInv 0))ᴴ = splPermMat (splPlaqShift 0) :=
    spl_permMat_conjTranspose _ _ (spl_plaqShift_inv_right 0) (spl_plaqShift_inv_left 0)
  have hUd :
      (splUPlaq 0 (Real.pi / 2))ᴴ =
        star a • (1 : Matrix Spl2dState Spl2dState ℂ) +
        star b • splPermMat (splPlaqShift 0) +
        star b • splPermMat (splPlaqShiftInv 0) := by
    rw [hU]
    simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
      hPdag, hP2dag]
    ext i j
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
    ring
  have hEntry :
      M1 splStateZero (splPlaqShift 0 splStateZero) =
        (star a * a) * splLinkObs 6 splStateZero (splPlaqShift 0 splStateZero) +
        (star a * b) * splLinkObs 6 splStateZero (splPlaqShiftInv 0 (splPlaqShift 0 splStateZero)) +
        (star a * b) * splLinkObs 6 splStateZero (splPlaqShift 0 (splPlaqShift 0 splStateZero)) +
        (star b * a) * splLinkObs 6 (splPlaqShift 0 splStateZero) (splPlaqShift 0 splStateZero) +
        (star b * b) * splLinkObs 6 (splPlaqShift 0 splStateZero)
          (splPlaqShiftInv 0 (splPlaqShift 0 splStateZero)) +
        (star b * b) * splLinkObs 6 (splPlaqShift 0 splStateZero)
          (splPlaqShift 0 (splPlaqShift 0 splStateZero)) +
        (star b * a) * splLinkObs 6 (splPlaqShiftInv 0 splStateZero) (splPlaqShift 0 splStateZero) +
        (star b * b) * splLinkObs 6 (splPlaqShiftInv 0 splStateZero)
          (splPlaqShiftInv 0 (splPlaqShift 0 splStateZero)) +
        (star b * b) * splLinkObs 6 (splPlaqShiftInv 0 splStateZero)
          (splPlaqShift 0 (splPlaqShift 0 splStateZero)) := by
    dsimp only [M1]
    rw [hUd, hU]
    simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one,
      smul_smul, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, spl_permMat_mul,
      spl_mul_permMat_bij (splPlaqShift 0) (splPlaqShiftInv 0)
        (spl_plaqShift_inv_left 0) (spl_plaqShift_inv_right 0),
      spl_mul_permMat_bij (splPlaqShiftInv 0) (splPlaqShift 0)
        (spl_plaqShift_inv_right 0) (spl_plaqShift_inv_left 0)]
    ring
  rw [spl_plaqShift_inv_left 0 splStateZero, spl_plaqShift_sq 0 splStateZero] at hEntry
  have hDiag0 : ∀ x y : Spl2dState, x ≠ y → splLinkObs 6 x y = 0 := by
    intro x y hxy
    unfold splLinkObs; rw [Matrix.diagonal_apply]; simp only [hxy, ↓reduceIte]
  have hObsS : splLinkObs 6 splStateZero splStateZero = 0 := by
    unfold splLinkObs; rw [Matrix.diagonal_apply]; simp only [↓reduceIte]
    change ((0 : ℕ) : ℂ) = 0; exact Nat.cast_zero
  have hObsT : splLinkObs 6 (splPlaqShift 0 splStateZero) (splPlaqShift 0 splStateZero) = 2 := by
    unfold splLinkObs; rw [Matrix.diagonal_apply]; simp only [↓reduceIte]
    change ((2 : ℕ) : ℂ) = 2; norm_num
  have hObsU :
      splLinkObs 6 (splPlaqShiftInv 0 splStateZero) (splPlaqShiftInv 0 splStateZero) = 1 := by
    unfold splLinkObs; rw [Matrix.diagonal_apply]; simp only [↓reduceIte]
    change ((1 : ℕ) : ℂ) = 1; exact Nat.cast_one
  have hNeST : splStateZero ≠ splPlaqShift 0 splStateZero := by decide
  have hNeSU : splStateZero ≠ splPlaqShiftInv 0 splStateZero := by decide
  have hNeTS : splPlaqShift 0 splStateZero ≠ splStateZero := by decide
  have hNeTU : splPlaqShift 0 splStateZero ≠ splPlaqShiftInv 0 splStateZero := by decide
  have hNeUT : splPlaqShiftInv 0 splStateZero ≠ splPlaqShift 0 splStateZero := by decide
  have hNeUS : splPlaqShiftInv 0 splStateZero ≠ splStateZero := by decide
  rw [hDiag0 _ _ hNeST, hObsS, hDiag0 _ _ hNeSU, hObsT, hDiag0 _ _ hNeTS,
    hDiag0 _ _ hNeTU, hDiag0 _ _ hNeUT, hDiag0 _ _ hNeUS, hObsU] at hEntry
  have hStar3 : starRingEnd ℂ (3 : ℂ) = 3 := by
    rw [← Complex.ofReal_ofNat, Complex.conj_ofReal, Complex.ofReal_ofNat]
  have hStarB : star b = ((-1 : ℂ) + Complex.I) / 3 := by
    dsimp only [b]
    rw [Complex.star_def, map_div₀, map_sub, map_neg, map_one, Complex.conj_I, hStar3]
    ring
  have hM1Val :
      M1 splStateZero (splPlaqShift 0 splStateZero) = (((-2 / 3 : ℝ) : ℂ)) * Complex.I := by
    rw [hEntry, hStarB]
    dsimp only [a, b]
    push_cast
    linear_combination (1 / 3 : ℂ) * Complex.I_mul_I
  have hEnt := congrArg (fun M : Matrix Spl2dState Spl2dState ℂ =>
    M splStateZero (splPlaqShift 0 splStateZero)) hComm
  unfold splLinkObs at hEnt
  rw [Matrix.mul_diagonal, Matrix.diagonal_mul, hM1Val] at hEnt
  have hL7t : ((splLinkGet (splPlaqShift 0 splStateZero) 7).val : ℂ) = 1 := by
    change ((1 : ℕ) : ℂ) = 1; exact Nat.cast_one
  have hL7s : ((splLinkGet splStateZero 7).val : ℂ) = 0 := by
    change ((0 : ℕ) : ℂ) = 0; exact Nat.cast_zero
  rw [hL7t, hL7s, mul_one, zero_mul] at hEnt
  have hIm := congrArg Complex.im hEnt
  simp only [Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im,
    Complex.zero_im] at hIm
  norm_num at hIm

private theorem spl_siteProj_comm_of_vanish (M : Matrix Spl2dState Spl2dState ℂ) (w : Fin 8)
    (hL : ∀ s t : Spl2dState, s.v = w → M s t = 0)
    (hR : ∀ s t : Spl2dState, t.v = w → M s t = 0) :
    M * splSiteProj w = splSiteProj w * M := by
  ext s t
  unfold splSiteProj
  rw [Matrix.mul_diagonal, Matrix.diagonal_mul]
  by_cases hs : s.v = w
  · by_cases ht : t.v = w
    · simp only [hs, ht, ↓reduceIte, mul_one, one_mul]
    · simp only [hs, ht, ↓reduceIte, mul_zero, hL s t hs]
  · by_cases ht : t.v = w
    · simp only [hs, ht, ↓reduceIte, mul_one, zero_mul, hR s t ht]
    · simp only [hs, ht, ↓reduceIte, mul_zero, zero_mul]

/-- Headline Theorem 1 (Strictly Local 2D Weight-4 Plaquette Brickwork Gauge QCA: Exact Unitarity,
    All-Vertex Local Gauss Commutation, Disjoint-Plaquette Commutation, Strict Separated
    Electric-Link and Matter Light Cones, and Non-Abelian `Q_8 < SU(2)` 2-Plaquette Gauge Closure):
    1. Exact unitarity `(splU2d ...)ᴴ * splU2d ... = 1`, `splU2d ... * (splU2d ...)ᴴ = 1`, and
       Mathlib `Matrix.unitaryGroup Spl2dState ℂ` membership for all `(θ_h1, θ_h2, θ_v, g_sq, β)`.
    2. Exact all-8-vertex local Gauss commutation `[splU2d ..., spl2dGauss v] = 0` for every
       `v : Fin 8`, plus disjoint weight-4 plaquette commutation `[U_{P_0}, U_{P_2}] = 0`.
    3. Strict separated electric-link light cone AND matter-projector light cone on `2 x 4` with
       formal inside-cone non-commutation witnesses:
       - Single local weight-4 plaquette layer: `[(U_{P_0})ᴴ E_6 U_{P_0}, E_9] = 0` vs inside-cone
         non-commutation `[(U_{P_0}(π/2))ᴴ E_6 U_{P_0}(π/2), E_7] ≠ 0`.
       - Full 6-layer local brickwork beat: `[U_2dᴴ E_6 U_2d, E_9] = 0` identically across all
         472,392 states for all `(θ_h1, θ_h2, θ_v, g_sq, β)` vs inside-cone non-commutation
         `[(U_2d(0,0,0,0,π/2))ᴴ E_6 U_2d(0,0,0,0,π/2), E_7] ≠ 0`.
       - Full 6-layer matter-projector light cone: `[U_2dᴴ Π_0 U_2d, Π_w] = 0` for all `w : Fin 8`
         with `4 ≤ w.val` (`w ∈ {4, 5, 6, 7}`, outside the 2-hop matter cone `{0, 1, 2, 3}` since
         `H2` fixes `{0, 1}` identically).
    4. Non-Abelian `Q_8 < SU(2)` 2-plaquette local weight-4 gauge closure across the shared
       interior rung `U_5`: simultaneous invariance of both adjacent square Wilson traces
       `Tr(U_0 U_5 U_2ᴴ U_4ᴴ)` and `Tr(U_1 U_6 U_3ᴴ U_5ᴴ)` under the same 6-vertex `Q_8` gauge
       transformation, explicit non-Abelian witness `mat 2 * mat 4 ≠ mat 4 * mat 2`, and exact
       maximal-tree Gauss dimension `Fintype.card (Fin 8 x Fin 8) = 64`. -/
theorem thm_spl_local_2d_plaquette_brickwork_unitarity_gauss_and_link_lightcone :
    (∀ θ_h1 θ_h2 θ_v g_sq β : ℝ,
      (splU2d θ_h1 θ_h2 θ_v g_sq β)ᴴ * splU2d θ_h1 θ_h2 θ_v g_sq β = 1 ∧
      splU2d θ_h1 θ_h2 θ_v g_sq β * (splU2d θ_h1 θ_h2 θ_v g_sq β)ᴴ = 1 ∧
      splU2d θ_h1 θ_h2 θ_v g_sq β ∈ Matrix.unitaryGroup Spl2dState ℂ) ∧
    ((∀ (θ_h1 θ_h2 θ_v g_sq β : ℝ) (v : Fin 8),
        splU2d θ_h1 θ_h2 θ_v g_sq β * spl2dGauss v =
          spl2dGauss v * splU2d θ_h1 θ_h2 θ_v g_sq β) ∧
      (∀ β₁ β₂ : ℝ, splUPlaq 0 β₁ * splUPlaq 2 β₂ = splUPlaq 2 β₂ * splUPlaq 0 β₁)) ∧
    ((∀ β : ℝ,
        ((splUPlaq 0 β)ᴴ * splLinkObs 6 * splUPlaq 0 β) * splLinkObs 9 =
          splLinkObs 9 * ((splUPlaq 0 β)ᴴ * splLinkObs 6 * splUPlaq 0 β)) ∧
      (∀ θ_h1 θ_h2 θ_v g_sq β : ℝ,
        ((splU2d θ_h1 θ_h2 θ_v g_sq β)ᴴ * splLinkObs 6 * splU2d θ_h1 θ_h2 θ_v g_sq β) *
            splLinkObs 9 =
          splLinkObs 9 *
            ((splU2d θ_h1 θ_h2 θ_v g_sq β)ᴴ * splLinkObs 6 * splU2d θ_h1 θ_h2 θ_v g_sq β)) ∧
      (∀ (θ_h1 θ_h2 θ_v g_sq β : ℝ) (w : Fin 8), 4 ≤ w.val →
        ((splU2d θ_h1 θ_h2 θ_v g_sq β)ᴴ * splSiteProj 0 * splU2d θ_h1 θ_h2 θ_v g_sq β) *
            splSiteProj w =
          splSiteProj w *
            ((splU2d θ_h1 θ_h2 θ_v g_sq β)ᴴ * splSiteProj 0 * splU2d θ_h1 θ_h2 θ_v g_sq β)) ∧
      (((splUPlaq 0 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 0 (Real.pi / 2)) * splLinkObs 7 ≠
          splLinkObs 7 * ((splUPlaq 0 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 0 (Real.pi / 2)) ∧
        ((splU2d 0 0 0 0 (Real.pi / 2))ᴴ * splLinkObs 6 * splU2d 0 0 0 0 (Real.pi / 2)) *
            splLinkObs 7 ≠
          splLinkObs 7 *
            ((splU2d 0 0 0 0 (Real.pi / 2))ᴴ * splLinkObs 6 * splU2d 0 0 0 0 (Real.pi / 2)))) ∧
    ((∀ (g0 g1 g2 g3 g4 g5 : Fin 8)
        (U0 U1 U2 U3 U4 U5 U6 : Matrix (Fin 2) (Fin 2) ℂ),
        Matrix.trace
          ((Vibe.Base.Q8.mat g0 * U0 * (Vibe.Base.Q8.mat g2)ᴴ) *
           (Vibe.Base.Q8.mat g2 * U5 * (Vibe.Base.Q8.mat g3)ᴴ) *
           (Vibe.Base.Q8.mat g1 * U2 * (Vibe.Base.Q8.mat g3)ᴴ)ᴴ *
           (Vibe.Base.Q8.mat g0 * U4 * (Vibe.Base.Q8.mat g1)ᴴ)ᴴ) =
          Matrix.trace (U0 * U5 * U2ᴴ * U4ᴴ) ∧
        Matrix.trace
          ((Vibe.Base.Q8.mat g2 * U1 * (Vibe.Base.Q8.mat g4)ᴴ) *
           (Vibe.Base.Q8.mat g4 * U6 * (Vibe.Base.Q8.mat g5)ᴴ) *
           (Vibe.Base.Q8.mat g3 * U3 * (Vibe.Base.Q8.mat g5)ᴴ)ᴴ *
           (Vibe.Base.Q8.mat g2 * U5 * (Vibe.Base.Q8.mat g3)ᴴ)ᴴ) =
          Matrix.trace (U1 * U6 * U3ᴴ * U5ᴴ)) ∧
      Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4 ≠ Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2 ∧
      Fintype.card (Fin 8 × Fin 8) = 64) := by
  have hKH1H : (splPermMat splTauH1)ᴴ = splPermMat splTauH1 :=
    spl_permMat_conjTranspose _ _ spl_tauH1_invol spl_tauH1_invol
  have hKH1Sq : splPermMat splTauH1 * splPermMat splTauH1 = 1 := by
    rw [spl_permMat_mul_permMat, ← spl_permMat_id]; congr 1; funext s; exact spl_tauH1_invol s
  have hKVH : (splPermMat splTauV)ᴴ = splPermMat splTauV :=
    spl_permMat_conjTranspose _ _ spl_tauV_invol spl_tauV_invol
  have hKVSq : splPermMat splTauV * splPermMat splTauV = 1 := by
    rw [spl_permMat_mul_permMat, ← spl_permMat_id]; congr 1; funext s; exact spl_tauV_invol s
  have hH1Unit : ∀ θ : ℝ, (splUHopH1 θ)ᴴ * splUHopH1 θ = 1 ∧ splUHopH1 θ * (splUHopH1 θ)ᴴ = 1 :=
    fun θ => spl_invol_exp_unitary (splPermMat splTauH1) hKH1H hKH1Sq θ
  have hH2Unit : ∀ θ : ℝ, (splUHopH2 θ)ᴴ * splUHopH2 θ = 1 ∧ splUHopH2 θ * (splUHopH2 θ)ᴴ = 1 :=
    spl_uhopH2_unitary
  have hVUnit : ∀ θ : ℝ, (splUHopV θ)ᴴ * splUHopV θ = 1 ∧ splUHopV θ * (splUHopV θ)ᴴ = 1 :=
    fun θ => spl_invol_exp_unitary (splPermMat splTauV) hKVH hKVSq θ
  refine ⟨?_, ⟨?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, Vibe.Base.Q8.mat_nonabelian, by decide⟩⟩
  · intro θ_h1 θ_h2 θ_v g_sq β
    have h1 := spl_unitary_mul (splUPlaq 1 β) (splUPlaq 2 β)
      (spl_uplaq_unitary 1 β).1 (spl_uplaq_unitary 1 β).2
      (spl_uplaq_unitary 2 β).1 (spl_uplaq_unitary 2 β).2
    have h2 := spl_unitary_mul _ (splUPlaq 0 β) h1.1 h1.2
      (spl_uplaq_unitary 0 β).1 (spl_uplaq_unitary 0 β).2
    have h3 := spl_unitary_mul _ (splUHopV θ_v) h2.1 h2.2 (hVUnit θ_v).1 (hVUnit θ_v).2
    have h4 := spl_unitary_mul _ (splUHopH2 θ_h2) h3.1 h3.2 (hH2Unit θ_h2).1 (hH2Unit θ_h2).2
    have h5 := spl_unitary_mul _ (splUHopH1 θ_h1) h4.1 h4.2 (hH1Unit θ_h1).1 (hH1Unit θ_h1).2
    have h6 := spl_unitary_mul _ (splUElec g_sq) h5.1 h5.2
      (spl_uelec_unitary g_sq).1 (spl_uelec_unitary g_sq).2
    exact ⟨h6.1, h6.2, Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul _ h6.1⟩
  · intro θ_h1 θ_h2 θ_v g_sq β v
    have hPG : ∀ p : Fin 3, splUPlaq p β * spl2dGauss v = spl2dGauss v * splUPlaq p β := fun p =>
      spl_uplaq_comm_diag p β _
        (fun s => by simp only [spl_gauss_plaqShift])
        (fun s => by simp only [spl_gauss_plaqShiftInv])
    have hVG : splUHopV θ_v * spl2dGauss v = spl2dGauss v * splUHopV θ_v := by
      have hK : splPermMat splTauV * spl2dGauss v = spl2dGauss v * splPermMat splTauV :=
        spl_permMat_comm_diag splTauV _ (fun s => by simp only [spl_gauss_tauV])
      unfold splUHopV
      simp only [sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
        Matrix.mul_one, hK]
    have hH2G : splUHopH2 θ_h2 * spl2dGauss v = spl2dGauss v * splUHopH2 θ_h2 := by
      have hPG2 : splH2Proj * spl2dGauss v = spl2dGauss v * splH2Proj := spl_diag_comm _ _
      have hPerm : splPermMat splTauH2 * spl2dGauss v = spl2dGauss v * splPermMat splTauH2 :=
        spl_permMat_comm_diag splTauH2 _ (fun s => by simp only [spl_gauss_tauH2])
      have hK := spl_comm_mul splH2Proj (splPermMat splTauH2) (spl2dGauss v) hPG2 hPerm
      unfold splUHopH2
      simp only [sub_mul, mul_sub, add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul,
        Matrix.one_mul, Matrix.mul_one, hPG2, hK]
    have hH1G : splUHopH1 θ_h1 * spl2dGauss v = spl2dGauss v * splUHopH1 θ_h1 := by
      have hK : splPermMat splTauH1 * spl2dGauss v = spl2dGauss v * splPermMat splTauH1 :=
        spl_permMat_comm_diag splTauH1 _ (fun s => by simp only [spl_gauss_tauH1])
      unfold splUHopH1
      simp only [sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
        Matrix.mul_one, hK]
    have hEG : splUElec g_sq * spl2dGauss v = spl2dGauss v * splUElec g_sq := spl_diag_comm _ _
    unfold splU2d
    exact spl_comm_mul _ _ _ (spl_comm_mul _ _ _ (spl_comm_mul _ _ _
      (spl_comm_mul _ _ _ (spl_comm_mul _ _ _ (spl_comm_mul _ _ _ (hPG 1) (hPG 2)) (hPG 0))
        hVG) hH2G) hH1G) hEG
  · intro β₁ β₂
    exact spl_uplaq_comm_uplaq 0 2 β₁ β₂
  · intro β
    apply spl_comm_diag_of_preserve
    intro s t hd
    have hNe : s.e9 ≠ t.e9 := by
      intro heq
      apply hd
      change (s.e9.val : ℂ) = (t.e9.val : ℂ)
      rw [heq]
    exact (spl_m1_props β).2.1 s t hNe
  · intro θ_h1 θ_h2 θ_v g_sq β
    have hP1E6 : (splUPlaq 1 β)ᴴ * splLinkObs 6 * splUPlaq 1 β = splLinkObs 6 := by
      have hC : splUPlaq 1 β * splLinkObs 6 = splLinkObs 6 * splUPlaq 1 β :=
        spl_uplaq_comm_diag 1 β _ (fun _ => rfl) (fun _ => rfl)
      calc (splUPlaq 1 β)ᴴ * splLinkObs 6 * splUPlaq 1 β
          = (splUPlaq 1 β)ᴴ * (splLinkObs 6 * splUPlaq 1 β) := by simp only [Matrix.mul_assoc]
        _ = (splUPlaq 1 β)ᴴ * (splUPlaq 1 β * splLinkObs 6) := by rw [← hC]
        _ = ((splUPlaq 1 β)ᴴ * splUPlaq 1 β) * splLinkObs 6 := by simp only [Matrix.mul_assoc]
        _ = 1 * splLinkObs 6 := by rw [(spl_uplaq_unitary 1 β).1]
        _ = splLinkObs 6 := Matrix.one_mul _
    have hP2E6 : (splUPlaq 2 β)ᴴ * splLinkObs 6 * splUPlaq 2 β = splLinkObs 6 := by
      have hC : splUPlaq 2 β * splLinkObs 6 = splLinkObs 6 * splUPlaq 2 β :=
        spl_uplaq_comm_diag 2 β _ (fun _ => rfl) (fun _ => rfl)
      calc (splUPlaq 2 β)ᴴ * splLinkObs 6 * splUPlaq 2 β
          = (splUPlaq 2 β)ᴴ * (splLinkObs 6 * splUPlaq 2 β) := by simp only [Matrix.mul_assoc]
        _ = (splUPlaq 2 β)ᴴ * (splUPlaq 2 β * splLinkObs 6) := by rw [← hC]
        _ = ((splUPlaq 2 β)ᴴ * splUPlaq 2 β) * splLinkObs 6 := by simp only [Matrix.mul_assoc]
        _ = 1 * splLinkObs 6 := by rw [(spl_uplaq_unitary 2 β).1]
        _ = splLinkObs 6 := Matrix.one_mul _
    let A1 : Matrix Spl2dState Spl2dState ℂ := (splUPlaq 0 β)ᴴ * splLinkObs 6 * splUPlaq 0 β
    let A2 : Matrix Spl2dState Spl2dState ℂ := (splUHopV θ_v)ᴴ * A1 * splUHopV θ_v
    let A3 : Matrix Spl2dState Spl2dState ℂ := (splUHopH2 θ_h2)ᴴ * A2 * splUHopH2 θ_h2
    let A4 : Matrix Spl2dState Spl2dState ℂ := (splUHopH1 θ_h1)ᴴ * A3 * splUHopH1 θ_h1
    have hA1Props :
        (∀ s t : Spl2dState, s.v ≠ t.v → A1 s t = 0) ∧
        (∀ s t : Spl2dState, s.e9 ≠ t.e9 → A1 s t = 0) ∧
        (∀ s t : Spl2dState, (s.v = 6 ∨ s.v = 7) → (t.v = 6 ∨ t.v = 7) →
          A1 s (splTauV t) = A1 (splTauV s) t) := spl_m1_props β
    have hA2E9 : ∀ s t : Spl2dState, s.e9 ≠ t.e9 → A2 s t = 0 := by
      intro s t hNe
      dsimp only [A2]
      unfold splUHopV
      rw [spl_uhop_dag splTauV spl_tauV_invol θ_v, spl_conj_invol_entry splTauV spl_tauV_invol]
      rw [hA1Props.2.1 s t hNe]
      by_cases hs : s.v = 6 ∨ s.v = 7
      · by_cases ht : t.v = 6 ∨ t.v = 7
        · have hMid := hA1Props.2.2 s t hs ht
          have h4Zero : A1 (splTauV s) (splTauV t) = 0 := by
            by_cases hveq : s.v = t.v
            · apply hA1Props.2.1
              rcases s with ⟨ms, _, _, _, _, _, _, _, _, _, se9⟩
              rcases t with ⟨mt, _, _, _, _, _, _, _, _, _, te9⟩
              change ms = mt at hveq; subst hveq
              rcases hs with hm | hm
              · change ms = 6 at hm; subst hm
                intro heq
                change se9 - 1 = te9 - 1 at heq
                apply hNe
                have h1 := congrArg (fun z : ZMod 3 => z + 1) heq
                simpa only [spl_zmod3_sub_add] using h1
              · change ms = 7 at hm; subst hm
                intro heq
                change se9 + 1 = te9 + 1 at heq
                apply hNe
                have h1 := congrArg (fun z : ZMod 3 => z - 1) heq
                simpa only [spl_zmod3_add_sub] using h1
            · apply hA1Props.1
              rcases hs with h6 | h7 <;> rcases ht with t6 | t7
              · exact absurd (h6.trans t6.symm) hveq
              · rcases s with ⟨ms, _, _, _, _, _, _, _, _, _, _⟩
                rcases t with ⟨mt, _, _, _, _, _, _, _, _, _, _⟩
                change ms = 6 at h6; change mt = 7 at t7; subst h6; subst t7
                change (7 : Fin 8) ≠ (6 : Fin 8); decide
              · rcases s with ⟨ms, _, _, _, _, _, _, _, _, _, _⟩
                rcases t with ⟨mt, _, _, _, _, _, _, _, _, _, _⟩
                change ms = 7 at h7; change mt = 6 at t6; subst h7; subst t6
                change (6 : Fin 8) ≠ (7 : Fin 8); decide
              · exact absurd (h7.trans t7.symm) hveq
          rw [hMid, h4Zero]; ring
        · have hSv : (splTauV s).v = 6 ∨ (splTauV s).v = 7 := (spl_tauV_mem67_iff s).mpr hs
          have hTv : ¬ ((splTauV t).v = 6 ∨ (splTauV t).v = 7) := fun h => ht ((spl_tauV_mem67_iff t).mp h)
          have h1 : s.v ≠ (splTauV t).v := fun heq => hTv (by rw [← heq]; exact hs)
          have h2 : (splTauV s).v ≠ t.v := fun heq => ht (by rw [← heq]; exact hSv)
          have h3 : (splTauV s).v ≠ (splTauV t).v := fun heq => hTv (by rw [← heq]; exact hSv)
          rw [hA1Props.1 s (splTauV t) h1, hA1Props.1 (splTauV s) t h2,
            hA1Props.1 (splTauV s) (splTauV t) h3]
          ring
      · by_cases ht : t.v = 6 ∨ t.v = 7
        · have hSv : ¬ ((splTauV s).v = 6 ∨ (splTauV s).v = 7) := fun h => hs ((spl_tauV_mem67_iff s).mp h)
          have hTv : (splTauV t).v = 6 ∨ (splTauV t).v = 7 := (spl_tauV_mem67_iff t).mpr ht
          have h1 : s.v ≠ (splTauV t).v := fun heq => hs (by rw [heq]; exact hTv)
          have h2 : (splTauV s).v ≠ t.v := fun heq => hSv (by rw [heq]; exact ht)
          have h3 : (splTauV s).v ≠ (splTauV t).v := fun heq => hSv (by rw [heq]; exact hTv)
          rw [hA1Props.1 s (splTauV t) h1, hA1Props.1 (splTauV s) t h2,
            hA1Props.1 (splTauV s) (splTauV t) h3]
          ring
        · have hSe9 : (splTauV s).e9 = s.e9 := spl_tauV_e9_of_not67 s hs
          have hTe9 : (splTauV t).e9 = t.e9 := spl_tauV_e9_of_not67 t ht
          rw [hA1Props.2.1 s (splTauV t) (by rw [hTe9]; exact hNe),
            hA1Props.2.1 (splTauV s) t (by rw [hSe9]; exact hNe),
            hA1Props.2.1 (splTauV s) (splTauV t) (by rw [hSe9, hTe9]; exact hNe)]
          ring
    have hH2E9 : ∀ x : Spl2dState, (splTauH2 x).e9 = x.e9 := by
      intro x; rcases x with ⟨m, _, _, _, _, _, _, _, _, _, _⟩; fin_cases m <;> rfl
    have hA3E9 : ∀ s t : Spl2dState, s.e9 ≠ t.e9 → A3 s t = 0 := fun s t hNe =>
      spl_conj_uhopH2_zero θ_h2 A2 s t
        (hA2E9 s t hNe)
        (hA2E9 s (splTauH2 t) (by rw [hH2E9 t]; exact hNe))
        (hA2E9 (splTauH2 s) t (by rw [hH2E9 s]; exact hNe))
        (hA2E9 (splTauH2 s) (splTauH2 t) (by rw [hH2E9 s, hH2E9 t]; exact hNe))
    have hA4E9 : ∀ s t : Spl2dState, s.e9 ≠ t.e9 → A4 s t = 0 :=
      spl_conj_preserves_e9_vanish splTauH1 spl_tauH1_invol
        (fun x => by rcases x with ⟨m, _, _, _, _, _, _, _, _, _, _⟩; fin_cases m <;> rfl)
        θ_h1 A3 hA3E9
    have hFullEq :
        (splU2d θ_h1 θ_h2 θ_v g_sq β)ᴴ * splLinkObs 6 * splU2d θ_h1 θ_h2 θ_v g_sq β =
          (splUElec g_sq)ᴴ * A4 * splUElec g_sq := by
      dsimp only [A4, A3, A2, A1]
      unfold splU2d
      simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
      have hStep1 :
          (splUPlaq 2 β)ᴴ * ((splUPlaq 1 β)ᴴ * (splLinkObs 6 * (splUPlaq 1 β * splUPlaq 2 β))) =
            splLinkObs 6 := by
        calc (splUPlaq 2 β)ᴴ * ((splUPlaq 1 β)ᴴ * (splLinkObs 6 * (splUPlaq 1 β * splUPlaq 2 β)))
            = (splUPlaq 2 β)ᴴ * (((splUPlaq 1 β)ᴴ * splLinkObs 6 * splUPlaq 1 β) * splUPlaq 2 β) := by
                simp only [Matrix.mul_assoc]
          _ = (splUPlaq 2 β)ᴴ * splLinkObs 6 * splUPlaq 2 β := by
                rw [hP1E6]; simp only [Matrix.mul_assoc]
          _ = splLinkObs 6 := hP2E6
      calc (splUElec g_sq)ᴴ * ((splUHopH1 θ_h1)ᴴ * ((splUHopH2 θ_h2)ᴴ * ((splUHopV θ_v)ᴴ *
            ((splUPlaq 0 β)ᴴ * ((splUPlaq 2 β)ᴴ * ((splUPlaq 1 β)ᴴ *
              (splLinkObs 6 * (splUPlaq 1 β * (splUPlaq 2 β * (splUPlaq 0 β *
                (splUHopV θ_v * (splUHopH2 θ_h2 * (splUHopH1 θ_h1 * splUElec g_sq)))))))))))))
          = (splUElec g_sq)ᴴ * ((splUHopH1 θ_h1)ᴴ * ((splUHopH2 θ_h2)ᴴ * ((splUHopV θ_v)ᴴ *
            ((splUPlaq 0 β)ᴴ *
              (((splUPlaq 2 β)ᴴ * ((splUPlaq 1 β)ᴴ * (splLinkObs 6 * (splUPlaq 1 β * splUPlaq 2 β)))) *
                (splUPlaq 0 β * (splUHopV θ_v * (splUHopH2 θ_h2 *
                  (splUHopH1 θ_h1 * splUElec g_sq))))))))) := by simp only [Matrix.mul_assoc]
        _ = (splUElec g_sq)ᴴ * ((splUHopH1 θ_h1)ᴴ * ((splUHopH2 θ_h2)ᴴ * ((splUHopV θ_v)ᴴ *
            ((splUPlaq 0 β)ᴴ * (splLinkObs 6 * (splUPlaq 0 β * (splUHopV θ_v *
              (splUHopH2 θ_h2 * (splUHopH1 θ_h1 * splUElec g_sq))))))))) := by rw [hStep1]
        _ = _ := rfl
    rw [hFullEq]
    apply spl_comm_diag_of_preserve
    intro s t hd
    have hNe : s.e9 ≠ t.e9 := by
      intro heq
      apply hd
      change (s.e9.val : ℂ) = (t.e9.val : ℂ)
      rw [heq]
    unfold splUElec
    rw [spl_diag_conjTranspose, Matrix.mul_diagonal, Matrix.diagonal_mul, hA4E9 s t hNe]
    ring
  · intro θ_h1 θ_h2 θ_v g_sq β w hw
    have hPlaqP0 : ∀ p : Fin 3, (splUPlaq p β)ᴴ * splSiteProj 0 * splUPlaq p β = splSiteProj 0 := by
      intro p
      have hC : splUPlaq p β * splSiteProj 0 = splSiteProj 0 * splUPlaq p β :=
        spl_uplaq_comm_diag p β _ (fun _ => by fin_cases p <;> rfl) (fun _ => by fin_cases p <;> rfl)
      calc (splUPlaq p β)ᴴ * splSiteProj 0 * splUPlaq p β
          = (splUPlaq p β)ᴴ * (splSiteProj 0 * splUPlaq p β) := by simp only [Matrix.mul_assoc]
        _ = (splUPlaq p β)ᴴ * (splUPlaq p β * splSiteProj 0) := by rw [← hC]
        _ = ((splUPlaq p β)ᴴ * splUPlaq p β) * splSiteProj 0 := by simp only [Matrix.mul_assoc]
        _ = 1 * splSiteProj 0 := by rw [(spl_uplaq_unitary p β).1]
        _ = splSiteProj 0 := Matrix.one_mul _
    let K1 : Matrix Spl2dState Spl2dState ℂ := (splUHopV θ_v)ᴴ * splSiteProj 0 * splUHopV θ_v
    let K2 : Matrix Spl2dState Spl2dState ℂ := (splUHopH2 θ_h2)ᴴ * K1 * splUHopH2 θ_h2
    let K3 : Matrix Spl2dState Spl2dState ℂ := (splUHopH1 θ_h1)ᴴ * K2 * splUHopH1 θ_h1
    have hP0ZeroL : ∀ a b : Spl2dState, a.v ≠ 0 → splSiteProj 0 a b = 0 := by
      intro a b ha; unfold splSiteProj; rw [Matrix.diagonal_apply]
      by_cases h : a = b
      · subst h; simp only [ha, ↓reduceIte]
      · simp only [h, ↓reduceIte]
    have hP0ZeroR : ∀ a b : Spl2dState, b.v ≠ 0 → splSiteProj 0 a b = 0 := by
      intro a b hb; unfold splSiteProj; rw [Matrix.diagonal_apply]
      by_cases h : a = b
      · subst h; simp only [hb, ↓reduceIte]
      · simp only [h, ↓reduceIte]
    have hK1L : ∀ a b : Spl2dState, 2 ≤ a.v.val → K1 a b = 0 := by
      intro a b ha
      dsimp only [K1]; unfold splUHopV
      rw [spl_uhop_dag splTauV spl_tauV_invol θ_v, spl_conj_invol_entry splTauV spl_tauV_invol]
      have ha0 : a.v ≠ 0 := by intro h; rw [h] at ha; exact absurd ha (by decide)
      have hfa0 : (splTauV a).v ≠ 0 := spl_tauV_ne0_of_ge2 a ha
      rw [hP0ZeroL a b ha0, hP0ZeroL a (splTauV b) ha0,
        hP0ZeroL (splTauV a) b hfa0, hP0ZeroL (splTauV a) (splTauV b) hfa0]
      ring
    have hK1R : ∀ a b : Spl2dState, 2 ≤ b.v.val → K1 a b = 0 := by
      intro a b hb
      dsimp only [K1]; unfold splUHopV
      rw [spl_uhop_dag splTauV spl_tauV_invol θ_v, spl_conj_invol_entry splTauV spl_tauV_invol]
      have hb0 : b.v ≠ 0 := by intro h; rw [h] at hb; exact absurd hb (by decide)
      have hfb0 : (splTauV b).v ≠ 0 := spl_tauV_ne0_of_ge2 b hb
      rw [hP0ZeroR a b hb0, hP0ZeroR a (splTauV b) hfb0,
        hP0ZeroR (splTauV a) b hb0, hP0ZeroR (splTauV a) (splTauV b) hfb0]
      ring
    have hK2L : ∀ a b : Spl2dState, 2 ≤ a.v.val → K2 a b = 0 := fun a b ha =>
      spl_conj_uhopH2_zero θ_h2 K1 a b
        (hK1L a b ha) (hK1L a (splTauH2 b) ha)
        (hK1L (splTauH2 a) b (spl_tauH2_ge2 a ha))
        (hK1L (splTauH2 a) (splTauH2 b) (spl_tauH2_ge2 a ha))
    have hK2R : ∀ a b : Spl2dState, 2 ≤ b.v.val → K2 a b = 0 := fun a b hb =>
      spl_conj_uhopH2_zero θ_h2 K1 a b
        (hK1R a b hb) (hK1R a (splTauH2 b) (spl_tauH2_ge2 b hb))
        (hK1R (splTauH2 a) b hb)
        (hK1R (splTauH2 a) (splTauH2 b) (spl_tauH2_ge2 b hb))
    have hK3L : ∀ s t : Spl2dState, s.v = w → K3 s t = 0 := by
      intro s t hs
      have hs4 : 4 ≤ s.v.val := by rw [hs]; exact hw
      have hs2 : 2 ≤ s.v.val := le_trans (by decide : 2 ≤ 4) hs4
      dsimp only [K3]; unfold splUHopH1
      rw [spl_uhop_dag splTauH1 spl_tauH1_invol θ_h1, spl_conj_invol_entry splTauH1 spl_tauH1_invol]
      rw [hK2L s t hs2, hK2L s (splTauH1 t) hs2,
        hK2L (splTauH1 s) t (spl_tauH1_ge2_of_ge4 s hs4),
        hK2L (splTauH1 s) (splTauH1 t) (spl_tauH1_ge2_of_ge4 s hs4)]
      ring
    have hK3R : ∀ s t : Spl2dState, t.v = w → K3 s t = 0 := by
      intro s t ht
      have ht4 : 4 ≤ t.v.val := by rw [ht]; exact hw
      have ht2 : 2 ≤ t.v.val := le_trans (by decide : 2 ≤ 4) ht4
      dsimp only [K3]; unfold splUHopH1
      rw [spl_uhop_dag splTauH1 spl_tauH1_invol θ_h1, spl_conj_invol_entry splTauH1 spl_tauH1_invol]
      rw [hK2R s t ht2, hK2R s (splTauH1 t) (spl_tauH1_ge2_of_ge4 t ht4),
        hK2R (splTauH1 s) t ht2, hK2R (splTauH1 s) (splTauH1 t) (spl_tauH1_ge2_of_ge4 t ht4)]
      ring
    have hFullEq :
        (splU2d θ_h1 θ_h2 θ_v g_sq β)ᴴ * splSiteProj 0 * splU2d θ_h1 θ_h2 θ_v g_sq β =
          (splUElec g_sq)ᴴ * K3 * splUElec g_sq := by
      dsimp only [K3, K2, K1]
      unfold splU2d
      simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
      have hStep1 :
          (splUPlaq 0 β)ᴴ * ((splUPlaq 2 β)ᴴ * ((splUPlaq 1 β)ᴴ *
            (splSiteProj 0 * (splUPlaq 1 β * (splUPlaq 2 β * splUPlaq 0 β))))) = splSiteProj 0 := by
        calc (splUPlaq 0 β)ᴴ * ((splUPlaq 2 β)ᴴ * ((splUPlaq 1 β)ᴴ *
              (splSiteProj 0 * (splUPlaq 1 β * (splUPlaq 2 β * splUPlaq 0 β)))))
            = (splUPlaq 0 β)ᴴ * ((splUPlaq 2 β)ᴴ *
              (((splUPlaq 1 β)ᴴ * splSiteProj 0 * splUPlaq 1 β) *
                (splUPlaq 2 β * splUPlaq 0 β))) := by simp only [Matrix.mul_assoc]
          _ = (splUPlaq 0 β)ᴴ * (((splUPlaq 2 β)ᴴ * splSiteProj 0 * splUPlaq 2 β) *
                splUPlaq 0 β) := by rw [hPlaqP0 1]; simp only [Matrix.mul_assoc]
          _ = (splUPlaq 0 β)ᴴ * splSiteProj 0 * splUPlaq 0 β := by
                rw [hPlaqP0 2]; simp only [Matrix.mul_assoc]
          _ = splSiteProj 0 := hPlaqP0 0
      calc (splUElec g_sq)ᴴ * ((splUHopH1 θ_h1)ᴴ * ((splUHopH2 θ_h2)ᴴ * ((splUHopV θ_v)ᴴ *
            ((splUPlaq 0 β)ᴴ * ((splUPlaq 2 β)ᴴ * ((splUPlaq 1 β)ᴴ *
              (splSiteProj 0 * (splUPlaq 1 β * (splUPlaq 2 β * (splUPlaq 0 β *
                (splUHopV θ_v * (splUHopH2 θ_h2 * (splUHopH1 θ_h1 * splUElec g_sq)))))))))))))
          = (splUElec g_sq)ᴴ * ((splUHopH1 θ_h1)ᴴ * ((splUHopH2 θ_h2)ᴴ * ((splUHopV θ_v)ᴴ *
            (((splUPlaq 0 β)ᴴ * ((splUPlaq 2 β)ᴴ * ((splUPlaq 1 β)ᴴ *
              (splSiteProj 0 * (splUPlaq 1 β * (splUPlaq 2 β * splUPlaq 0 β)))))) *
              (splUHopV θ_v * (splUHopH2 θ_h2 * (splUHopH1 θ_h1 * splUElec g_sq))))))) := by
                simp only [Matrix.mul_assoc]
        _ = (splUElec g_sq)ᴴ * ((splUHopH1 θ_h1)ᴴ * ((splUHopH2 θ_h2)ᴴ * ((splUHopV θ_v)ᴴ *
            (splSiteProj 0 * (splUHopV θ_v * (splUHopH2 θ_h2 *
              (splUHopH1 θ_h1 * splUElec g_sq))))))) := by rw [hStep1]
        _ = _ := rfl
    rw [hFullEq]
    apply spl_siteProj_comm_of_vanish _ w
    · intro s t hs; unfold splUElec
      rw [spl_diag_conjTranspose, Matrix.mul_diagonal, Matrix.diagonal_mul, hK3L s t hs]; ring
    · intro s t ht; unfold splUElec
      rw [spl_diag_conjTranspose, Matrix.mul_diagonal, Matrix.diagonal_mul, hK3R s t ht]; ring
  · refine ⟨spl_inside_cone_witness, ?_⟩
    have hE0 : splUElec 0 = 1 := by
      unfold splUElec
      have h1 : (fun s : Spl2dState =>
          Vibe.Base.RealAnalysis.phaseC (-(0 / 2) * splTotalElecSqR s)) = fun _ => 1 := by
        funext s
        simp only [zero_div, neg_zero, zero_mul, Vibe.Base.RealAnalysis.phaseC_zero]
      rw [h1, Matrix.diagonal_one]
    have hH10 : splUHopH1 0 = 1 := by
      unfold splUHopH1
      simp only [Real.cos_zero, Real.sin_zero, Complex.ofReal_one, Complex.ofReal_zero,
        one_smul, mul_zero, zero_smul, sub_zero]
    have hH20 : splUHopH2 0 = 1 := by
      unfold splUHopH2
      simp only [Real.cos_zero, Real.sin_zero, Complex.ofReal_one, Complex.ofReal_zero,
        one_smul, mul_zero, zero_smul, sub_zero, sub_add_cancel]
    have hV0 : splUHopV 0 = 1 := by
      unfold splUHopV
      simp only [Real.cos_zero, Real.sin_zero, Complex.ofReal_one, Complex.ofReal_zero,
        one_smul, mul_zero, zero_smul, sub_zero]
    have hP1E6 : (splUPlaq 1 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 1 (Real.pi / 2) =
        splLinkObs 6 := by
      have hC : splUPlaq 1 (Real.pi / 2) * splLinkObs 6 =
          splLinkObs 6 * splUPlaq 1 (Real.pi / 2) :=
        spl_uplaq_comm_diag 1 (Real.pi / 2) _ (fun _ => rfl) (fun _ => rfl)
      calc (splUPlaq 1 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 1 (Real.pi / 2)
          = (splUPlaq 1 (Real.pi / 2))ᴴ * (splLinkObs 6 * splUPlaq 1 (Real.pi / 2)) := by
              simp only [Matrix.mul_assoc]
        _ = (splUPlaq 1 (Real.pi / 2))ᴴ * (splUPlaq 1 (Real.pi / 2) * splLinkObs 6) := by rw [← hC]
        _ = ((splUPlaq 1 (Real.pi / 2))ᴴ * splUPlaq 1 (Real.pi / 2)) * splLinkObs 6 := by
              simp only [Matrix.mul_assoc]
        _ = 1 * splLinkObs 6 := by rw [(spl_uplaq_unitary 1 (Real.pi / 2)).1]
        _ = splLinkObs 6 := Matrix.one_mul _
    have hP2E6 : (splUPlaq 2 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 2 (Real.pi / 2) =
        splLinkObs 6 := by
      have hC : splUPlaq 2 (Real.pi / 2) * splLinkObs 6 =
          splLinkObs 6 * splUPlaq 2 (Real.pi / 2) :=
        spl_uplaq_comm_diag 2 (Real.pi / 2) _ (fun _ => rfl) (fun _ => rfl)
      calc (splUPlaq 2 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 2 (Real.pi / 2)
          = (splUPlaq 2 (Real.pi / 2))ᴴ * (splLinkObs 6 * splUPlaq 2 (Real.pi / 2)) := by
              simp only [Matrix.mul_assoc]
        _ = (splUPlaq 2 (Real.pi / 2))ᴴ * (splUPlaq 2 (Real.pi / 2) * splLinkObs 6) := by rw [← hC]
        _ = ((splUPlaq 2 (Real.pi / 2))ᴴ * splUPlaq 2 (Real.pi / 2)) * splLinkObs 6 := by
              simp only [Matrix.mul_assoc]
        _ = 1 * splLinkObs 6 := by rw [(spl_uplaq_unitary 2 (Real.pi / 2)).1]
        _ = splLinkObs 6 := Matrix.one_mul _
    have hRed :
        (splU2d 0 0 0 0 (Real.pi / 2))ᴴ * splLinkObs 6 * splU2d 0 0 0 0 (Real.pi / 2) =
          (splUPlaq 0 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 0 (Real.pi / 2) := by
      unfold splU2d
      rw [hE0, hH10, hH20, hV0]
      simp only [Matrix.mul_one, Matrix.conjTranspose_mul, Matrix.mul_assoc]
      calc (splUPlaq 0 (Real.pi / 2))ᴴ * ((splUPlaq 2 (Real.pi / 2))ᴴ *
            ((splUPlaq 1 (Real.pi / 2))ᴴ * (splLinkObs 6 *
              (splUPlaq 1 (Real.pi / 2) * (splUPlaq 2 (Real.pi / 2) * splUPlaq 0 (Real.pi / 2))))))
          = (splUPlaq 0 (Real.pi / 2))ᴴ * ((splUPlaq 2 (Real.pi / 2))ᴴ *
            (((splUPlaq 1 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 1 (Real.pi / 2)) *
              (splUPlaq 2 (Real.pi / 2) * splUPlaq 0 (Real.pi / 2)))) := by
                simp only [Matrix.mul_assoc]
        _ = (splUPlaq 0 (Real.pi / 2))ᴴ *
            (((splUPlaq 2 (Real.pi / 2))ᴴ * splLinkObs 6 * splUPlaq 2 (Real.pi / 2)) *
              splUPlaq 0 (Real.pi / 2)) := by rw [hP1E6]; simp only [Matrix.mul_assoc]
        _ = (splUPlaq 0 (Real.pi / 2))ᴴ * (splLinkObs 6 * splUPlaq 0 (Real.pi / 2)) := by
              rw [hP2E6]
    rw [hRed]
    exact spl_inside_cone_witness
  · intro g0 g1 g2 g3 g4 g5 U0 U1 U2 U3 U4 U5 U6
    have hAdj : ∀ (a b : Fin 8) (U : Matrix (Fin 2) (Fin 2) ℂ),
        (Vibe.Base.Q8.mat a * U * (Vibe.Base.Q8.mat b)ᴴ)ᴴ =
          Vibe.Base.Q8.mat b * Uᴴ * (Vibe.Base.Q8.mat a)ᴴ := by
      intro a b U
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose,
        Matrix.mul_assoc]
    rw [hAdj g1 g3 U2, hAdj g0 g1 U4, hAdj g3 g5 U3, hAdj g2 g3 U5]
    exact ⟨Vibe.Base.Q8.plaq4_trace_inv g0 g2 g3 g1 U0 U5 U2ᴴ U4ᴴ,
      Vibe.Base.Q8.plaq4_trace_inv g2 g4 g5 g3 U1 U6 U3ᴴ U5ᴴ⟩

/-! ## Section 2: Exact `ℤ[ζ_9][1/6]` 2D Local-Plaquette Reversibility & Non-Eisenstein Star Ring -/

/-- Total electric-flux squared `∑_{e=0}^9 E_e^2` in `ZMod 3` on `Spl2dState`. -/
def splTotalElecSqZ3 (s : Spl2dState) : ZMod 3 :=
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e0 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e1 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e2 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e3 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e4 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e5 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e6 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e7 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e8 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e9

/-- Explicit degree-6 non-Eisenstein amplitude `1 + ζ_9 - ζ_9^2 + ζ_9^5` in `ℤ[ζ_9]`. -/
def splNonEisAmp : Ninth := ⟨1, 1, -1, 0, 0, 1⟩

/-- Exact `NinthLoc6` electric phase layer on `Spl2dState`. -/
def splCycUElec (p : ZMod 3) (ψ : Spl2dState → NinthLoc6) : Spl2dState → NinthLoc6 :=
  fun s => UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * splTotalElecSqZ3 s) * ψ s

/-- Exact `NinthLoc6` inverse electric phase layer on `Spl2dState`. -/
def splCycUElecInv (p : ZMod 3) (ψ : Spl2dState → NinthLoc6) : Spl2dState → NinthLoc6 :=
  fun s => UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc ((-p) * splTotalElecSqZ3 s) * ψ s

/-- Exact `NinthLoc6` involutive covariant hopping layer for an involution `τ` on `Spl2dState`. -/
def splCycUInvol (τ : Spl2dState → Spl2dState) (ψ : Spl2dState → NinthLoc6) :
    Spl2dState → NinthLoc6 :=
  fun s => NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (τ s)

/-- Exact `NinthLoc6` inverse involutive covariant hopping layer. -/
def splCycUInvolInv (τ : Spl2dState → Spl2dState) (ψ : Spl2dState → NinthLoc6) :
    Spl2dState → NinthLoc6 :=
  fun s => star NinthLoc6.coinDiag * ψ s + star NinthLoc6.coinOff * ψ (τ s)

/-- Exact `NinthLoc6` covariant horizontal `H2` layer fixing `{0, 1, 6, 7}` identically. -/
def splCycUHopH2 (ψ : Spl2dState → NinthLoc6) : Spl2dState → NinthLoc6 :=
  fun s =>
    if splH2Active s = true then
      NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (splTauH2 s)
    else
      ψ s

/-- Exact `NinthLoc6` inverse horizontal `H2` layer fixing `{0, 1, 6, 7}` identically. -/
def splCycUHopH2Inv (ψ : Spl2dState → NinthLoc6) : Spl2dState → NinthLoc6 :=
  fun s =>
    if splH2Active s = true then
      star NinthLoc6.coinDiag * ψ s + star NinthLoc6.coinOff * ψ (splTauH2 s)
    else
      ψ s

/-- Exact `NinthLoc6` local weight-4 plaquette layer `U_{P_p,cyc}` on `Spl2dState`. -/
def splCycUPlaq (p : Fin 3) (ψ : Spl2dState → NinthLoc6) : Spl2dState → NinthLoc6 :=
  fun s =>
    CanonicalLinkRuleAndAutonomousBell.claPlaqACyc * ψ s +
    CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc * ψ (splPlaqShift p s) +
    CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc * ψ (splPlaqShiftInv p s)

/-- Exact `NinthLoc6` inverse local weight-4 plaquette layer `U_{P_p,cyc}ᴴ`. -/
def splCycUPlaqInv (p : Fin 3) (ψ : Spl2dState → NinthLoc6) : Spl2dState → NinthLoc6 :=
  fun s =>
    star CanonicalLinkRuleAndAutonomousBell.claPlaqACyc * ψ s +
    star CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc * ψ (splPlaqShift p s) +
    star CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc * ψ (splPlaqShiftInv p s)

/-- Complete 6-layer exact `NinthLoc6` 2D `2 x 4` local-plaquette brickwork QCA beat. -/
def splCycU2d (p : ZMod 3) (ψ : Spl2dState → NinthLoc6) : Spl2dState → NinthLoc6 :=
  splCycUPlaq 1 (splCycUPlaq 2 (splCycUPlaq 0
    (splCycUInvol splTauV (splCycUHopH2 (splCycUInvol splTauH1 (splCycUElec p ψ))))))

/-- Exact two-sided inverse of `splCycU2d p` over `ℤ[ζ_9][1/6]`. -/
def splCycU2dInv (p : ZMod 3) (ψ : Spl2dState → NinthLoc6) : Spl2dState → NinthLoc6 :=
  splCycUElecInv p (splCycUInvolInv splTauH1 (splCycUHopH2Inv (splCycUInvolInv splTauV
    (splCycUPlaqInv 0 (splCycUPlaqInv 2 (splCycUPlaqInv 1 ψ))))))

/-- Exact squared cyclotomic norm `∑_{s : Spl2dState} star(ψ s) * ψ s` in `ℤ[ζ_9][1/6]`. -/
def splCycNormSq (ψ : Spl2dState → NinthLoc6) : NinthLoc6 :=
  ∑ s : Spl2dState, star (ψ s) * ψ s

private def splTauH1Equiv : Spl2dState ≃ Spl2dState :=
  ⟨splTauH1, splTauH1, spl_tauH1_invol, spl_tauH1_invol⟩

private def splTauH2Equiv : Spl2dState ≃ Spl2dState :=
  ⟨splTauH2, splTauH2, spl_tauH2_invol, spl_tauH2_invol⟩

private def splTauVEquiv : Spl2dState ≃ Spl2dState :=
  ⟨splTauV, splTauV, spl_tauV_invol, spl_tauV_invol⟩

private def splPlaqEquiv (p : Fin 3) : Spl2dState ≃ Spl2dState :=
  ⟨splPlaqShift p, splPlaqShiftInv p, spl_plaqShift_inv_left p, spl_plaqShift_inv_right p⟩

private def splPlaqInvEquiv (p : Fin 3) : Spl2dState ≃ Spl2dState :=
  ⟨splPlaqShiftInv p, splPlaqShift p, spl_plaqShift_inv_right p, spl_plaqShift_inv_left p⟩

private theorem spl_linkPhaseCyc_unit (k : ZMod 3) :
    star (UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc k) *
      UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc k = 1 ∧
    UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (-k) *
      UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc k = 1 ∧
    UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc k *
      UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (-k) = 1 := by
  fin_cases k <;>
    exact ⟨Quot.sound (by decide), Quot.sound (by decide), Quot.sound (by decide)⟩

private theorem spl_plaqCyc_unit :
    star CanonicalLinkRuleAndAutonomousBell.claPlaqACyc *
      CanonicalLinkRuleAndAutonomousBell.claPlaqACyc +
    star CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc *
      CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc +
    star CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc *
      CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc = 1 ∧
    star CanonicalLinkRuleAndAutonomousBell.claPlaqACyc *
      CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc +
    star CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc *
      CanonicalLinkRuleAndAutonomousBell.claPlaqACyc +
    star CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc *
      CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc = 0 := by
  exact ⟨Quot.sound (by decide), Quot.sound (by decide)⟩

private theorem spl_cyc_invol_norm (e : Spl2dState ≃ Spl2dState)
    (hInv : ∀ s, e (e s) = s) (ψ : Spl2dState → NinthLoc6) :
    splCycNormSq (splCycUInvol e ψ) = splCycNormSq ψ := by
  have hU1 : star NinthLoc6.coinDiag * NinthLoc6.coinDiag +
      star NinthLoc6.coinOff * NinthLoc6.coinOff = 1 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.1
  have hU2 : star NinthLoc6.coinDiag * NinthLoc6.coinOff +
      star NinthLoc6.coinOff * NinthLoc6.coinDiag = 0 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.2.1
  have hTerm : ∀ s : Spl2dState,
      star (splCycUInvol e ψ s) * splCycUInvol e ψ s =
      (star NinthLoc6.coinDiag * NinthLoc6.coinDiag) * (star (ψ s) * ψ s) +
      (star NinthLoc6.coinOff * NinthLoc6.coinOff) * (star (ψ (e s)) * ψ (e s)) +
      (star NinthLoc6.coinDiag * NinthLoc6.coinOff) * (star (ψ s) * ψ (e s)) +
      (star NinthLoc6.coinOff * NinthLoc6.coinDiag) * (star (ψ (e s)) * ψ s) := by
    intro s; unfold splCycUInvol; simp only [star_add, star_mul]; ring
  have hS1 : (∑ s : Spl2dState, star (ψ (e s)) * ψ (e s)) =
      ∑ s : Spl2dState, star (ψ s) * ψ s :=
    Equiv.sum_comp e (fun s => star (ψ s) * ψ s)
  have hS2 : (∑ s : Spl2dState, star (ψ (e s)) * ψ s) =
      ∑ s : Spl2dState, star (ψ s) * ψ (e s) := by
    calc (∑ s : Spl2dState, star (ψ (e s)) * ψ s)
        = ∑ s : Spl2dState, star (ψ (e s)) * ψ (e (e s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_; rw [hInv s]
      _ = ∑ s : Spl2dState, star (ψ s) * ψ (e s) :=
            Equiv.sum_comp e (fun s => star (ψ s) * ψ (e s))
  unfold splCycNormSq
  simp_rw [hTerm, Finset.sum_add_distrib, ← Finset.mul_sum]
  rw [hS1, hS2]
  calc (star NinthLoc6.coinDiag * NinthLoc6.coinDiag) * (∑ s, star (ψ s) * ψ s) +
        (star NinthLoc6.coinOff * NinthLoc6.coinOff) * (∑ s, star (ψ s) * ψ s) +
        (star NinthLoc6.coinDiag * NinthLoc6.coinOff) * (∑ s, star (ψ s) * ψ (e s)) +
        (star NinthLoc6.coinOff * NinthLoc6.coinDiag) * (∑ s, star (ψ s) * ψ (e s))
      = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag +
          star NinthLoc6.coinOff * NinthLoc6.coinOff) * (∑ s, star (ψ s) * ψ s) +
        (star NinthLoc6.coinDiag * NinthLoc6.coinOff +
          star NinthLoc6.coinOff * NinthLoc6.coinDiag) * (∑ s, star (ψ s) * ψ (e s)) := by ring
    _ = 1 * (∑ s, star (ψ s) * ψ s) + 0 * (∑ s, star (ψ s) * ψ (e s)) := by rw [hU1, hU2]
    _ = ∑ s, star (ψ s) * ψ s := by ring

private theorem spl_cyc_hopH2_norm (ψ : Spl2dState → NinthLoc6) :
    splCycNormSq (splCycUHopH2 ψ) = splCycNormSq ψ := by
  have hU1 : star NinthLoc6.coinDiag * NinthLoc6.coinDiag +
      star NinthLoc6.coinOff * NinthLoc6.coinOff = 1 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.1
  have hU2 : star NinthLoc6.coinDiag * NinthLoc6.coinOff +
      star NinthLoc6.coinOff * NinthLoc6.coinDiag = 0 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.2.1
  have hPoint : ∀ s : Spl2dState,
      star (splCycUHopH2 ψ s) * splCycUHopH2 ψ s =
        star (splCycUInvol splTauH2 ψ s) * splCycUInvol splTauH2 ψ s := by
    intro s
    unfold splCycUHopH2 splCycUInvol
    cases hAct : splH2Active s
    · have hFix : splTauH2 s = s := spl_tauH2_fix_of_inactive s hAct
      simp only [Bool.false_eq_true, ↓reduceIte, hFix, star_add, star_mul]
      calc star (ψ s) * ψ s
          = (1 + 0) * (star (ψ s) * ψ s) := by ring
        _ = ((star NinthLoc6.coinDiag * NinthLoc6.coinDiag +
               star NinthLoc6.coinOff * NinthLoc6.coinOff) +
              (star NinthLoc6.coinDiag * NinthLoc6.coinOff +
               star NinthLoc6.coinOff * NinthLoc6.coinDiag)) * (star (ψ s) * ψ s) := by
            rw [hU1, hU2]
        _ = _ := by ring
    · simp only [↓reduceIte]
  have hEq : splCycNormSq (splCycUHopH2 ψ) = splCycNormSq (splCycUInvol splTauH2 ψ) := by
    unfold splCycNormSq
    exact Finset.sum_congr rfl fun s _ => hPoint s
  rw [hEq]
  exact spl_cyc_invol_norm splTauH2Equiv spl_tauH2_invol ψ

private theorem spl_cyc_plaq_norm (p : Fin 3) (ψ : Spl2dState → NinthLoc6) :
    splCycNormSq (splCycUPlaq p ψ) = splCycNormSq ψ := by
  have hP1 := spl_plaqCyc_unit.1
  have hP2 := spl_plaqCyc_unit.2
  set a := CanonicalLinkRuleAndAutonomousBell.claPlaqACyc
  set b := CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc
  have hTerm : ∀ s : Spl2dState,
      star (splCycUPlaq p ψ s) * splCycUPlaq p ψ s =
      (star a * a) * (star (ψ s) * ψ s) +
      (star b * b) * (star (ψ (splPlaqShift p s)) * ψ (splPlaqShift p s)) +
      (star b * b) * (star (ψ (splPlaqShiftInv p s)) * ψ (splPlaqShiftInv p s)) +
      (star a * b) * (star (ψ s) * ψ (splPlaqShift p s)) +
      (star b * a) * (star (ψ (splPlaqShiftInv p s)) * ψ s) +
      (star b * b) * (star (ψ (splPlaqShift p s)) * ψ (splPlaqShiftInv p s)) +
      (star a * b) * (star (ψ s) * ψ (splPlaqShiftInv p s)) +
      (star b * a) * (star (ψ (splPlaqShift p s)) * ψ s) +
      (star b * b) * (star (ψ (splPlaqShiftInv p s)) * ψ (splPlaqShift p s)) := by
    intro s; unfold splCycUPlaq; simp only [star_add, star_mul]; ring
  have hD1 : (∑ s : Spl2dState, star (ψ (splPlaqShift p s)) * ψ (splPlaqShift p s)) =
      ∑ s : Spl2dState, star (ψ s) * ψ s :=
    Equiv.sum_comp (splPlaqEquiv p) (fun s => star (ψ s) * ψ s)
  have hD2 : (∑ s : Spl2dState, star (ψ (splPlaqShiftInv p s)) * ψ (splPlaqShiftInv p s)) =
      ∑ s : Spl2dState, star (ψ s) * ψ s :=
    Equiv.sum_comp (splPlaqInvEquiv p) (fun s => star (ψ s) * ψ s)
  have hA1 : (∑ s : Spl2dState, star (ψ (splPlaqShiftInv p s)) * ψ s) =
      ∑ s : Spl2dState, star (ψ s) * ψ (splPlaqShift p s) := by
    calc (∑ s : Spl2dState, star (ψ (splPlaqShiftInv p s)) * ψ s)
        = ∑ s : Spl2dState, star (ψ (splPlaqShiftInv p s)) * ψ (splPlaqShift p (splPlaqShiftInv p s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_; rw [spl_plaqShift_inv_right p s]
      _ = ∑ s : Spl2dState, star (ψ s) * ψ (splPlaqShift p s) :=
            Equiv.sum_comp (splPlaqInvEquiv p) (fun s => star (ψ s) * ψ (splPlaqShift p s))
  have hA2 : (∑ s : Spl2dState, star (ψ (splPlaqShift p s)) * ψ (splPlaqShiftInv p s)) =
      ∑ s : Spl2dState, star (ψ s) * ψ (splPlaqShift p s) := by
    calc (∑ s : Spl2dState, star (ψ (splPlaqShift p s)) * ψ (splPlaqShiftInv p s))
        = ∑ s : Spl2dState, star (ψ (splPlaqShift p s)) * ψ (splPlaqShift p (splPlaqShift p s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_; rw [spl_plaqShift_sq p s]
      _ = ∑ s : Spl2dState, star (ψ s) * ψ (splPlaqShift p s) :=
            Equiv.sum_comp (splPlaqEquiv p) (fun s => star (ψ s) * ψ (splPlaqShift p s))
  have hB1 : (∑ s : Spl2dState, star (ψ (splPlaqShift p s)) * ψ s) =
      ∑ s : Spl2dState, star (ψ s) * ψ (splPlaqShiftInv p s) := by
    calc (∑ s : Spl2dState, star (ψ (splPlaqShift p s)) * ψ s)
        = ∑ s : Spl2dState, star (ψ (splPlaqShift p s)) * ψ (splPlaqShiftInv p (splPlaqShift p s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_; rw [spl_plaqShift_inv_left p s]
      _ = ∑ s : Spl2dState, star (ψ s) * ψ (splPlaqShiftInv p s) :=
            Equiv.sum_comp (splPlaqEquiv p) (fun s => star (ψ s) * ψ (splPlaqShiftInv p s))
  have hB2 : (∑ s : Spl2dState, star (ψ (splPlaqShiftInv p s)) * ψ (splPlaqShift p s)) =
      ∑ s : Spl2dState, star (ψ s) * ψ (splPlaqShiftInv p s) := by
    calc (∑ s : Spl2dState, star (ψ (splPlaqShiftInv p s)) * ψ (splPlaqShift p s))
        = ∑ s : Spl2dState, star (ψ (splPlaqShiftInv p s)) * ψ (splPlaqShiftInv p (splPlaqShiftInv p s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_; rw [spl_plaqShiftInv_sq p s]
      _ = ∑ s : Spl2dState, star (ψ s) * ψ (splPlaqShiftInv p s) :=
            Equiv.sum_comp (splPlaqInvEquiv p) (fun s => star (ψ s) * ψ (splPlaqShiftInv p s))
  unfold splCycNormSq
  simp_rw [hTerm, Finset.sum_add_distrib, ← Finset.mul_sum]
  rw [hD1, hD2, hA1, hA2, hB1, hB2]
  calc (star a * a) * (∑ s, star (ψ s) * ψ s) +
        (star b * b) * (∑ s, star (ψ s) * ψ s) +
        (star b * b) * (∑ s, star (ψ s) * ψ s) +
        (star a * b) * (∑ s, star (ψ s) * ψ (splPlaqShift p s)) +
        (star b * a) * (∑ s, star (ψ s) * ψ (splPlaqShift p s)) +
        (star b * b) * (∑ s, star (ψ s) * ψ (splPlaqShift p s)) +
        (star a * b) * (∑ s, star (ψ s) * ψ (splPlaqShiftInv p s)) +
        (star b * a) * (∑ s, star (ψ s) * ψ (splPlaqShiftInv p s)) +
        (star b * b) * (∑ s, star (ψ s) * ψ (splPlaqShiftInv p s))
      = (star a * a + star b * b + star b * b) * (∑ s, star (ψ s) * ψ s) +
        (star a * b + star b * a + star b * b) * (∑ s, star (ψ s) * ψ (splPlaqShift p s)) +
        (star a * b + star b * a + star b * b) * (∑ s, star (ψ s) * ψ (splPlaqShiftInv p s)) := by ring
    _ = 1 * (∑ s, star (ψ s) * ψ s) + 0 * (∑ s, star (ψ s) * ψ (splPlaqShift p s)) +
        0 * (∑ s, star (ψ s) * ψ (splPlaqShiftInv p s)) := by rw [hP1, hP2]
    _ = ∑ s, star (ψ s) * ψ s := by ring

/-- Headline Theorem 2 (Exact `ℤ[ζ_9][1/6]` 2D Local-Plaquette Reversibility, Cyclotomic Norm
    Preservation, All-8-Vertex Gauss Invariance, and Non-Eisenstein `ζ_9^5` Star-Ring Identities):
    1. Exact two-sided memoryless reversal `splCycU2dInv p (splCycU2d p ψ) = ψ` and
       `splCycU2d p (splCycU2dInv p ψ) = ψ` for ALL `p : ZMod 3` and ALL states `ψ` on the
       472,392-dimensional 2D `2 x 4` 3-plaquette lattice over `NinthLoc6 = ℤ[ζ_9][1/6]`.
    2. Exact `NinthLoc6` norm preservation `splCycNormSq (splCycU2d p ψ) = splCycNormSq ψ`.
    3. Exact all-8-vertex `ZMod 3` local Gauss-sector invariance for every `v : Fin 8` and `g : ZMod 3`.
    4. Explicit non-Eisenstein `ℤ[ζ_9]` star-ring identities: `conj(ζ_9^5) = ζ_9^4`,
       `conj(conj x) = x`, `conj(x * y) = conj x * conj y`, and nonzero norm of the degree-6
       non-Eisenstein initial amplitude `splNonEisAmp = 1 + ζ_9 - ζ_9^2 + ζ_9^5`. -/
theorem thm_spl_exact_cyclotomic_2d_local_plaquette_reversal :
    (∀ (p : ZMod 3) (ψ : Spl2dState → NinthLoc6),
      splCycU2dInv p (splCycU2d p ψ) = ψ ∧
      splCycU2d p (splCycU2dInv p ψ) = ψ) ∧
    (∀ (p : ZMod 3) (ψ : Spl2dState → NinthLoc6),
      splCycNormSq (splCycU2d p ψ) = splCycNormSq ψ) ∧
    (∀ (p : ZMod 3) (v : Fin 8) (g : ZMod 3) (ψ : Spl2dState → NinthLoc6),
      (∀ s : Spl2dState, splGaussZ3 v s ≠ g → ψ s = 0) →
      ∀ s : Spl2dState, splGaussZ3 v s ≠ g → splCycU2d p ψ s = 0) ∧
    (Ninth.conj (Ninth.pow Ninth.zeta9 5) = Ninth.pow Ninth.zeta9 4 ∧
      (∀ x : Ninth, Ninth.conj (Ninth.conj x) = x) ∧
      (∀ x y : Ninth, Ninth.conj (Ninth.mul x y) = Ninth.mul (Ninth.conj x) (Ninth.conj y)) ∧
      splNonEisAmp.c1 ≠ 0 ∧ splNonEisAmp.c5 ≠ 0 ∧
      Ninth.mul (Ninth.conj splNonEisAmp) splNonEisAmp ≠ Ninth.zero) := by
  have hU1 : star NinthLoc6.coinDiag * NinthLoc6.coinDiag +
      star NinthLoc6.coinOff * NinthLoc6.coinOff = 1 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.1
  have hU2 : star NinthLoc6.coinDiag * NinthLoc6.coinOff +
      star NinthLoc6.coinOff * NinthLoc6.coinDiag = 0 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.2.1
  have hP1 := spl_plaqCyc_unit.1
  have hP2 := spl_plaqCyc_unit.2
  have hElecL : ∀ p ψ, splCycUElecInv p (splCycUElec p ψ) = ψ := by
    intro p ψ; funext s; unfold splCycUElecInv splCycUElec
    rw [neg_mul p (splTotalElecSqZ3 s), ← mul_assoc, (spl_linkPhaseCyc_unit _).2.1, one_mul]
  have hElecR : ∀ p ψ, splCycUElec p (splCycUElecInv p ψ) = ψ := by
    intro p ψ; funext s; unfold splCycUElec splCycUElecInv
    rw [neg_mul p (splTotalElecSqZ3 s), ← mul_assoc, (spl_linkPhaseCyc_unit _).2.2, one_mul]
  have hInvL : ∀ (τ : Spl2dState → Spl2dState), (∀ s, τ (τ s) = s) →
      ∀ ψ, splCycUInvolInv τ (splCycUInvol τ ψ) = ψ := by
    intro τ hτ ψ; funext s; unfold splCycUInvolInv splCycUInvol; rw [hτ s]
    calc star NinthLoc6.coinDiag * (NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (τ s)) +
         star NinthLoc6.coinOff * (NinthLoc6.coinDiag * ψ (τ s) + NinthLoc6.coinOff * ψ s)
        = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ s +
          (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (τ s) := by ring
      _ = 1 * ψ s + 0 * ψ (τ s) := by rw [hU1, hU2]
      _ = ψ s := by ring
  have hInvR : ∀ (τ : Spl2dState → Spl2dState), (∀ s, τ (τ s) = s) →
      ∀ ψ, splCycUInvol τ (splCycUInvolInv τ ψ) = ψ := by
    intro τ hτ ψ; funext s; unfold splCycUInvol splCycUInvolInv; rw [hτ s]
    calc NinthLoc6.coinDiag * (star NinthLoc6.coinDiag * ψ s + star NinthLoc6.coinOff * ψ (τ s)) +
         NinthLoc6.coinOff * (star NinthLoc6.coinDiag * ψ (τ s) + star NinthLoc6.coinOff * ψ s)
        = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ s +
          (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (τ s) := by ring
      _ = 1 * ψ s + 0 * ψ (τ s) := by rw [hU1, hU2]
      _ = ψ s := by ring
  have hPlaqL : ∀ (q : Fin 3) ψ, splCycUPlaqInv q (splCycUPlaq q ψ) = ψ := by
    intro q ψ; funext s; unfold splCycUPlaqInv splCycUPlaq
    rw [spl_plaqShift_sq q s, spl_plaqShift_inv_left q s, spl_plaqShift_inv_right q s,
      spl_plaqShiftInv_sq q s]
    set a := CanonicalLinkRuleAndAutonomousBell.claPlaqACyc
    set b := CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc
    calc star a * (a * ψ s + b * ψ (splPlaqShift q s) + b * ψ (splPlaqShiftInv q s)) +
         star b * (a * ψ (splPlaqShift q s) + b * ψ (splPlaqShiftInv q s) + b * ψ s) +
         star b * (a * ψ (splPlaqShiftInv q s) + b * ψ s + b * ψ (splPlaqShift q s))
        = (star a * a + star b * b + star b * b) * ψ s +
          (star a * b + star b * a + star b * b) * ψ (splPlaqShift q s) +
          (star a * b + star b * a + star b * b) * ψ (splPlaqShiftInv q s) := by ring
      _ = 1 * ψ s + 0 * ψ (splPlaqShift q s) + 0 * ψ (splPlaqShiftInv q s) := by rw [hP1, hP2]
      _ = ψ s := by ring
  have hPlaqR : ∀ (q : Fin 3) ψ, splCycUPlaq q (splCycUPlaqInv q ψ) = ψ := by
    intro q ψ; funext s; unfold splCycUPlaq splCycUPlaqInv
    rw [spl_plaqShift_sq q s, spl_plaqShift_inv_left q s, spl_plaqShift_inv_right q s,
      spl_plaqShiftInv_sq q s]
    set a := CanonicalLinkRuleAndAutonomousBell.claPlaqACyc
    set b := CanonicalLinkRuleAndAutonomousBell.claPlaqBCyc
    calc a * (star a * ψ s + star b * ψ (splPlaqShift q s) + star b * ψ (splPlaqShiftInv q s)) +
         b * (star a * ψ (splPlaqShift q s) + star b * ψ (splPlaqShiftInv q s) + star b * ψ s) +
         b * (star a * ψ (splPlaqShiftInv q s) + star b * ψ s + star b * ψ (splPlaqShift q s))
        = (star a * a + star b * b + star b * b) * ψ s +
          (star a * b + star b * a + star b * b) * ψ (splPlaqShift q s) +
          (star a * b + star b * a + star b * b) * ψ (splPlaqShiftInv q s) := by ring
      _ = 1 * ψ s + 0 * ψ (splPlaqShift q s) + 0 * ψ (splPlaqShiftInv q s) := by rw [hP1, hP2]
      _ = ψ s := by ring
  have hH2L : ∀ ψ, splCycUHopH2Inv (splCycUHopH2 ψ) = ψ := by
    intro ψ; funext s; unfold splCycUHopH2Inv splCycUHopH2
    cases hAct : splH2Active s
    · simp only [Bool.false_eq_true, ↓reduceIte]
    · have hActT : splH2Active (splTauH2 s) = true := by rw [spl_h2Active_tauH2, hAct]
      simp only [hActT, ↓reduceIte, spl_tauH2_invol]
      calc star NinthLoc6.coinDiag * (NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (splTauH2 s)) +
           star NinthLoc6.coinOff * (NinthLoc6.coinDiag * ψ (splTauH2 s) + NinthLoc6.coinOff * ψ s)
          = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ s +
            (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (splTauH2 s) := by ring
        _ = 1 * ψ s + 0 * ψ (splTauH2 s) := by rw [hU1, hU2]
        _ = ψ s := by ring
  have hH2R : ∀ ψ, splCycUHopH2 (splCycUHopH2Inv ψ) = ψ := by
    intro ψ; funext s; unfold splCycUHopH2 splCycUHopH2Inv
    cases hAct : splH2Active s
    · simp only [Bool.false_eq_true, ↓reduceIte]
    · have hActT : splH2Active (splTauH2 s) = true := by rw [spl_h2Active_tauH2, hAct]
      simp only [hActT, ↓reduceIte, spl_tauH2_invol]
      calc NinthLoc6.coinDiag * (star NinthLoc6.coinDiag * ψ s + star NinthLoc6.coinOff * ψ (splTauH2 s)) +
           NinthLoc6.coinOff * (star NinthLoc6.coinDiag * ψ (splTauH2 s) + star NinthLoc6.coinOff * ψ s)
          = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ s +
            (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (splTauH2 s) := by ring
        _ = 1 * ψ s + 0 * ψ (splTauH2 s) := by rw [hU1, hU2]
        _ = ψ s := by ring
  refine ⟨?_, ?_, ?_, ⟨by decide, ?_, ?_, by decide, by decide, by decide⟩⟩
  · intro p ψ
    constructor
    · unfold splCycU2dInv splCycU2d
      rw [hPlaqL 1, hPlaqL 2, hPlaqL 0, hInvL splTauV spl_tauV_invol,
        hH2L, hInvL splTauH1 spl_tauH1_invol, hElecL]
    · unfold splCycU2d splCycU2dInv
      rw [hElecR, hInvR splTauH1 spl_tauH1_invol, hH2R,
        hInvR splTauV spl_tauV_invol, hPlaqR 0, hPlaqR 2, hPlaqR 1]
  · intro p ψ
    unfold splCycU2d
    rw [spl_cyc_plaq_norm 1, spl_cyc_plaq_norm 2, spl_cyc_plaq_norm 0]
    have hVN := spl_cyc_invol_norm splTauVEquiv spl_tauV_invol
      (splCycUHopH2 (splCycUInvol splTauH1 (splCycUElec p ψ)))
    have hH1N := spl_cyc_invol_norm splTauH1Equiv spl_tauH1_invol (splCycUElec p ψ)
    change splCycNormSq (splCycUInvol splTauVEquiv _) = splCycNormSq ψ
    rw [hVN, spl_cyc_hopH2_norm]
    change splCycNormSq (splCycUInvol splTauH1Equiv _) = splCycNormSq ψ
    rw [hH1N]
    unfold splCycNormSq splCycUElec
    refine Finset.sum_congr rfl fun s _ => ?_
    rw [star_mul]
    calc star (ψ s) * star (UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * splTotalElecSqZ3 s)) *
          (UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * splTotalElecSqZ3 s) * ψ s)
        = (star (UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * splTotalElecSqZ3 s)) *
            UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * splTotalElecSqZ3 s)) *
          (star (ψ s) * ψ s) := by ring
      _ = 1 * (star (ψ s) * ψ s) := by rw [(spl_linkPhaseCyc_unit _).1]
      _ = star (ψ s) * ψ s := by ring
  · intro p v g ψ hSupp s hNe
    have hStepInvol : ∀ (τ : Spl2dState → Spl2dState),
        (∀ x, splGaussZ3 v (τ x) = splGaussZ3 v x) →
        ∀ φ : Spl2dState → NinthLoc6,
          (∀ x, splGaussZ3 v x ≠ g → φ x = 0) →
          ∀ x, splGaussZ3 v x ≠ g → splCycUInvol τ φ x = 0 := by
      intro τ hG φ hφ x hx
      unfold splCycUInvol
      rw [hφ x hx, hφ (τ x) (by rw [hG]; exact hx), mul_zero, mul_zero, add_zero]
    have hStepH2 : ∀ φ : Spl2dState → NinthLoc6,
        (∀ x, splGaussZ3 v x ≠ g → φ x = 0) →
        ∀ x, splGaussZ3 v x ≠ g → splCycUHopH2 φ x = 0 := by
      intro φ hφ x hx
      unfold splCycUHopH2
      cases splH2Active x
      · simp only [Bool.false_eq_true, ↓reduceIte]; exact hφ x hx
      · simp only [↓reduceIte]
        rw [hφ x hx, hφ (splTauH2 x) (by rw [spl_gauss_tauH2]; exact hx), mul_zero, mul_zero, add_zero]
    have hStepPlaq : ∀ (q : Fin 3) (φ : Spl2dState → NinthLoc6),
        (∀ x, splGaussZ3 v x ≠ g → φ x = 0) →
        ∀ x, splGaussZ3 v x ≠ g → splCycUPlaq q φ x = 0 := by
      intro q φ hφ x hx
      unfold splCycUPlaq
      rw [hφ x hx, hφ (splPlaqShift q x) (by rw [spl_gauss_plaqShift]; exact hx),
        hφ (splPlaqShiftInv q x) (by rw [spl_gauss_plaqShiftInv]; exact hx)]
      ring
    have hE : ∀ x, splGaussZ3 v x ≠ g → splCycUElec p ψ x = 0 := by
      intro x hx; unfold splCycUElec; rw [hSupp x hx, mul_zero]
    have h1 := hStepInvol splTauH1 (spl_gauss_tauH1 v) _ hE
    have h2 := hStepH2 _ h1
    have h3 := hStepInvol splTauV (spl_gauss_tauV v) _ h2
    have h4 := hStepPlaq 0 _ h3
    have h5 := hStepPlaq 2 _ h4
    exact hStepPlaq 1 _ h5 s hNe
  · intro x
    exact star_star x
  · intro x y
    change star (x * y) = star x * star y
    rw [star_mul, mul_comm]

/-! ## Section 3: Dynamical Bipartite Spin Partial-Trace Visibility & Dephasing Thresholds -/

/-- Arrival probability `P(ψ) = ∑_{x ∈ dst} |ψ(x)|^2` in destination window `dst`. -/
def splWinProb {α : Type*} (dst : Finset α) (ψ : α → ℂ) : ℝ :=
  ∑ x ∈ dst, Complex.normSq (ψ x)

/-- Partial-trace spin coherence overlap `⟨ψ_down | ψ_up⟩_dst = ∑_{x ∈ dst} star(ψ_down x) * ψ_up x`. -/
def splWinOverlap {α : Type*} (dst : Finset α) (ψ_down ψ_up : α → ℂ) : ℂ :=
  ∑ x ∈ dst, star (ψ_down x) * ψ_up x

/-- Dynamical partial-trace spin visibility `V_dyn = |⟨ψ_down | ψ_up⟩_dst| / ((P_up + P_down) / 2)`
    extracted directly from evolved spin-spatial wavefunctions (zero `V = 1` plug-in). -/
noncomputable def splDynVisibility {α : Type*} (dst : Finset α) (ψ_down ψ_up : α → ℂ) : ℝ :=
  2 * Real.sqrt (Complex.normSq (splWinOverlap dst ψ_down ψ_up)) /
    (splWinProb dst ψ_up + splWinProb dst ψ_down)

/-- Explicit `9 x 9` real symmetric partial-trace dephased bipartite Bell density matrix on
    `{|∅⟩, |↑⟩, |↓⟩}^{⊗ 2}` with symmetric arrival `η` and bipartite spin coherence `V_coh = V_A V_B`.
    Diagonal singlet populations `|↑↓⟩, |↓↑⟩` remain `η^2 / 2` while off-diagonal coherence
    attenuates as `-η^2 V_coh / 2`. -/
noncomputable def splDephasedBellRho (η V_coh : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (1 - η) ^ 2
    | 1, 1 => (1 - η) * η / 2
    | 2, 2 => (1 - η) * η / 2
    | 3, 3 => η * (1 - η) / 2
    | 6, 6 => η * (1 - η) / 2
    | 5, 5 => η ^ 2 / 2
    | 7, 7 => η ^ 2 / 2
    | 5, 7 => -(η ^ 2 * V_coh / 2)
    | 7, 5 => -(η ^ 2 * V_coh / 2)
    | _, _ => 0

/-- Exact `3 x 3` complex unconditioned equatorial X-Y plane Bell observable
    `O_XY(φ) = |∅⟩⟨∅| + cos φ σ_x + sin φ σ_y` (`+1` on `|∅⟩`, Hermitian, involutive `O_XY(φ)^2 = I`). -/
noncomputable def splObsXY (φ : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 2 => (Real.cos φ : ℂ) - (Real.sin φ : ℂ) * Complex.I
    | 2, 1 => (Real.cos φ : ℂ) + (Real.sin φ : ℂ) * Complex.I
    | _, _ => 0

/-- Complex `9 x 9` Kronecker product `A ⊗ B` on `Fin 9 = Fin 3 × Fin 3`. -/
def splKron3C (A B : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 9) (Fin 9) ℂ :=
  Matrix.of fun i j =>
    A (UnifiedLinkBeatAndBellTransport.ulbFin3OfNat (i.val / 3))
      (UnifiedLinkBeatAndBellTransport.ulbFin3OfNat (j.val / 3)) *
    B (UnifiedLinkBeatAndBellTransport.ulbFin3OfNat (i.val % 3))
      (UnifiedLinkBeatAndBellTransport.ulbFin3OfNat (j.val % 3))

/-- Complex lift of the `9 x 9` partial-trace dephased bipartite Bell density matrix `splDephasedBellRho`. -/
noncomputable def splDephasedBellRhoC (η V_coh : ℝ) : Matrix (Fin 9) (Fin 9) ℂ :=
  Matrix.of fun i j => (splDephasedBellRho η V_coh i j : ℂ)

/-- Exact unconditioned Z-X plane CHSH value computed directly from the `9 x 9` trace of
    `ulbObs3(θ_A) ⊗ ulbObs3(θ_B)` on `splDephasedBellRho η V_coh`. -/
noncomputable def splDephasedChshZX (η V_coh : ℝ) : ℝ :=
  Matrix.trace
    (UnifiedLinkBeatAndBellTransport.ulbKron3
      (UnifiedLinkBeatAndBellTransport.ulbObs3 0)
      (UnifiedLinkBeatAndBellTransport.ulbObs3 (5 * Real.pi / 4)) *
     splDephasedBellRho η V_coh) +
  Matrix.trace
    (UnifiedLinkBeatAndBellTransport.ulbKron3
      (UnifiedLinkBeatAndBellTransport.ulbObs3 0)
      (UnifiedLinkBeatAndBellTransport.ulbObs3 (3 * Real.pi / 4)) *
     splDephasedBellRho η V_coh) +
  Matrix.trace
    (UnifiedLinkBeatAndBellTransport.ulbKron3
      (UnifiedLinkBeatAndBellTransport.ulbObs3 (Real.pi / 2))
      (UnifiedLinkBeatAndBellTransport.ulbObs3 (5 * Real.pi / 4)) *
     splDephasedBellRho η V_coh) -
  Matrix.trace
    (UnifiedLinkBeatAndBellTransport.ulbKron3
      (UnifiedLinkBeatAndBellTransport.ulbObs3 (Real.pi / 2))
      (UnifiedLinkBeatAndBellTransport.ulbObs3 (3 * Real.pi / 4)) *
     splDephasedBellRho η V_coh)

/-- Exact unconditioned equatorial X-Y plane CHSH value computed directly from the `9 x 9` complex
    matrix trace of `splObsXY(φ_A) ⊗ splObsXY(φ_B)` on `splDephasedBellRhoC η V_coh`
    (zero analytic plug-in or alias): angles `a = 0, a' = π/2, b = 5π/4, b' = 3π/4`. -/
noncomputable def splDephasedChshXY (η V_coh : ℝ) : ℝ :=
  (Matrix.trace
    (splKron3C (splObsXY 0) (splObsXY (5 * Real.pi / 4)) *
     splDephasedBellRhoC η V_coh)).re +
  (Matrix.trace
    (splKron3C (splObsXY 0) (splObsXY (3 * Real.pi / 4)) *
     splDephasedBellRhoC η V_coh)).re +
  (Matrix.trace
    (splKron3C (splObsXY (Real.pi / 2)) (splObsXY (5 * Real.pi / 4)) *
     splDephasedBellRhoC η V_coh)).re -
  (Matrix.trace
    (splKron3C (splObsXY (Real.pi / 2)) (splObsXY (3 * Real.pi / 4)) *
     splDephasedBellRhoC η V_coh)).re

/-- Explicit `9 x 9` real symmetric partial-trace dephased Eberhard density matrix for
    `|ψ_r⟩ = (|↑↓⟩ - r |↓↑⟩) / √(1 + r^2)` with bipartite spin coherence `V_coh`. -/
noncomputable def splDephasedEberhardRho (η V_coh r : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (1 - η) ^ 2
    | 1, 1 => (1 - η) * η * (r ^ 2 / (1 + r ^ 2))
    | 2, 2 => (1 - η) * η * (1 / (1 + r ^ 2))
    | 3, 3 => η * (1 - η) * (1 / (1 + r ^ 2))
    | 6, 6 => η * (1 - η) * (r ^ 2 / (1 + r ^ 2))
    | 5, 5 => η ^ 2 * (1 / (1 + r ^ 2))
    | 7, 7 => η ^ 2 * (r ^ 2 / (1 + r ^ 2))
    | 5, 7 => -(η ^ 2 * V_coh * r / (1 + r ^ 2))
    | 7, 5 => -(η ^ 2 * V_coh * r / (1 + r ^ 2))
    | _, _ => 0

/-- Exact unconditioned `9 x 9` Eberhard Bell quantity on `splDephasedEberhardRho η V_coh r`. -/
noncomputable def splDephasedEberhardJ (η V_coh r : ℝ) : ℝ :=
  Matrix.trace
    (UnifiedLinkBeatAndBellTransport.ulbChOp 0 (Real.sqrt r) 0 (Real.sqrt r) *
     splDephasedEberhardRho η V_coh r)

/-- Coincidence-sector critical spin-visibility threshold `V_crit(η) = 1 / (η^2 √2)`. -/
noncomputable def splVisCrit (η : ℝ) : ℝ :=
  1 / (η ^ 2 * Real.sqrt 2)

/-- Unconditioned Garg-Mermin critical spin-visibility threshold `V_crit_uncond(η) = (2 - η)/(η √2)`. -/
noncomputable def splVisCritUncond (η : ℝ) : ℝ :=
  (2 - η) / (η * Real.sqrt 2)

private theorem spl_sum_fin9_R (f : Fin 9 → ℝ) :
    (∑ i : Fin 9, f i) =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + f 8))))))) = _
  ring

private theorem spl_sum_fin9_C (f : Fin 9 → ℂ) :
    (∑ i : Fin 9, f i) =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + f 8))))))) = _
  ring

private theorem spl_obsXY_props (φ : ℝ) :
    (splObsXY φ)ᴴ = splObsXY φ ∧ splObsXY φ * splObsXY φ = 1 := by
  have hStarC : star (Real.cos φ : ℂ) = (Real.cos φ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarS : star (Real.sin φ : ℂ) = (Real.sin φ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarI : star Complex.I = -Complex.I := by
    rw [Complex.star_def, Complex.conj_I]
  have hTrigC : (Real.cos φ : ℂ) ^ 2 + (Real.sin φ : ℂ) ^ 2 = 1 := by
    rw [← Complex.ofReal_pow, ← Complex.ofReal_pow, ← Complex.ofReal_add]
    have hR : Real.cos φ ^ 2 + Real.sin φ ^ 2 = 1 := by
      have h := Real.sin_sq_add_cos_sq φ
      linarith
    rw [hR, Complex.ofReal_one]
  constructor
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp only [Matrix.conjTranspose_apply, splObsXY, Matrix.of_apply,
        star_zero, star_one, star_add, star_sub, star_mul, hStarC, hStarS, hStarI] <;>
      ring
  · ext i j
    fin_cases i <;> fin_cases j
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
      simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne]
      · simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
      · decide
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne]
      · simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
      · decide
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne]
      · simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
      · decide
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
      simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
      linear_combination hTrigC - (Real.sin φ : ℂ) ^ 2 * Complex.I_mul_I
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne]
      · simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
      · decide
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne]
      · simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
      · decide
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne]
      · simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
      · decide
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
      simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
      linear_combination hTrigC - (Real.sin φ : ℂ) ^ 2 * Complex.I_mul_I

private theorem spl_cauchy_schwarz_complex {α : Type*} (dst : Finset α) (f g : α → ℂ) :
    Complex.normSq (∑ x ∈ dst, star (f x) * g x) ≤
      (∑ x ∈ dst, Complex.normSq (f x)) * (∑ x ∈ dst, Complex.normSq (g x)) := by
  have hNormC : ∀ z : ℂ, ((Complex.normSq z : ℝ) : ℂ) = star z * z := fun z => by
    rw [Complex.star_def, Complex.normSq_eq_conj_mul_self]
  have hDiffNonneg : 0 ≤ ∑ x ∈ dst, ∑ y ∈ dst, Complex.normSq (f x * g y - f y * g x) :=
    Finset.sum_nonneg fun x _ => Finset.sum_nonneg fun y _ => Complex.normSq_nonneg _
  have hStarOverlap :
      star (∑ x ∈ dst, star (f x) * g x) = ∑ x ∈ dst, star (g x) * f x := by
    rw [star_sum]
    refine Finset.sum_congr rfl fun x _ => ?_
    rw [star_mul, star_star]
  have hTerm : ∀ x y : α,
      star (f x * g y - f y * g x) * (f x * g y - f y * g x) =
        (star (f x) * f x) * (star (g y) * g y) +
        (star (f y) * f y) * (star (g x) * g x) -
        (star (f x) * g x) * (star (g y) * f y) -
        (star (f y) * g y) * (star (g x) * f x) := by
    intro x y
    simp only [star_sub, star_mul]
    ring
  have hLagC :
      ((∑ x ∈ dst, ∑ y ∈ dst, Complex.normSq (f x * g y - f y * g x) : ℝ) : ℂ) =
      ((2 * ((∑ x ∈ dst, Complex.normSq (f x)) * (∑ y ∈ dst, Complex.normSq (g y)) -
        Complex.normSq (∑ x ∈ dst, star (f x) * g x)) : ℝ) : ℂ) := by
    rw [Complex.ofReal_sum]
    simp_rw [Complex.ofReal_sum, hNormC, hTerm]
    simp only [Finset.sum_sub_distrib, Finset.sum_add_distrib]
    have hA : (∑ x ∈ dst, ∑ y ∈ dst, (star (f x) * f x) * (star (g y) * g y)) =
        (∑ x ∈ dst, star (f x) * f x) * (∑ y ∈ dst, star (g y) * g y) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun x _ => (Finset.mul_sum dst _ _).symm
    have hB : (∑ x ∈ dst, ∑ y ∈ dst, (star (f y) * f y) * (star (g x) * g x)) =
        (∑ y ∈ dst, star (f y) * f y) * (∑ x ∈ dst, star (g x) * g x) := by
      rw [Finset.sum_comm, Finset.sum_mul]
      refine Finset.sum_congr rfl fun y _ => (Finset.mul_sum dst _ _).symm
    have hC : (∑ x ∈ dst, ∑ y ∈ dst, (star (f x) * g x) * (star (g y) * f y)) =
        (∑ x ∈ dst, star (f x) * g x) * (∑ y ∈ dst, star (g y) * f y) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun x _ => (Finset.mul_sum dst _ _).symm
    have hD : (∑ x ∈ dst, ∑ y ∈ dst, (star (f y) * g y) * (star (g x) * f x)) =
        (∑ y ∈ dst, star (f y) * g y) * (∑ x ∈ dst, star (g x) * f x) := by
      rw [Finset.sum_comm, Finset.sum_mul]
      refine Finset.sum_congr rfl fun y _ => (Finset.mul_sum dst _ _).symm
    rw [hA, hB, hC, hD]
    rw [Complex.ofReal_mul, Complex.ofReal_ofNat, Complex.ofReal_sub, Complex.ofReal_mul,
      Complex.ofReal_sum, Complex.ofReal_sum, hNormC, hStarOverlap]
    simp_rw [hNormC]
    ring
  have hLagR := congrArg Complex.re hLagC
  simp only [Complex.ofReal_re] at hLagR
  linarith

private theorem spl_trace_kron_dephased_bell (A B : Matrix (Fin 3) (Fin 3) ℝ) (η V_coh : ℝ) :
    Matrix.trace (UnifiedLinkBeatAndBellTransport.ulbKron3 A B * splDephasedBellRho η V_coh) =
      A 0 0 * B 0 0 * (1 - η) ^ 2 +
      (A 0 0 * B 1 1 + A 0 0 * B 2 2) * ((1 - η) * η / 2) +
      (A 1 1 * B 0 0 + A 2 2 * B 0 0) * (η * (1 - η) / 2) +
      (A 1 1 * B 2 2 + A 2 2 * B 1 1) * (η ^ 2 / 2) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * (η ^ 2 * V_coh / 2) := by
  unfold Matrix.trace Matrix.diag
  rw [spl_sum_fin9_R]
  simp [Matrix.mul_apply, spl_sum_fin9_R, UnifiedLinkBeatAndBellTransport.ulbKron3,
    splDephasedBellRho, UnifiedLinkBeatAndBellTransport.ulbFin3OfNat]
  ring

private theorem spl_trace_kron_dephased_eberhard (A B : Matrix (Fin 3) (Fin 3) ℝ) (η V_coh r : ℝ) :
    Matrix.trace
      (UnifiedLinkBeatAndBellTransport.ulbKron3 A B * splDephasedEberhardRho η V_coh r) =
      A 0 0 * B 0 0 * (1 - η) ^ 2 +
      A 0 0 * B 1 1 * ((1 - η) * η * (r ^ 2 / (1 + r ^ 2))) +
      A 0 0 * B 2 2 * ((1 - η) * η * (1 / (1 + r ^ 2))) +
      A 1 1 * B 0 0 * (η * (1 - η) * (1 / (1 + r ^ 2))) +
      A 2 2 * B 0 0 * (η * (1 - η) * (r ^ 2 / (1 + r ^ 2))) +
      A 1 1 * B 2 2 * (η ^ 2 * (1 / (1 + r ^ 2))) +
      A 2 2 * B 1 1 * (η ^ 2 * (r ^ 2 / (1 + r ^ 2))) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * (η ^ 2 * V_coh * r / (1 + r ^ 2)) := by
  have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  unfold Matrix.trace Matrix.diag
  rw [spl_sum_fin9_R]
  simp [Matrix.mul_apply, spl_sum_fin9_R, UnifiedLinkBeatAndBellTransport.ulbKron3,
    splDephasedEberhardRho, UnifiedLinkBeatAndBellTransport.ulbFin3OfNat]
  field_simp [hDen]
  ring

private theorem spl_dephased_chshZX_formula (η V_coh : ℝ) :
    splDephasedChshZX η V_coh = Real.sqrt 2 * (1 + V_coh) * η ^ 2 + 2 * (1 - η) ^ 2 := by
  have hCos3 : Real.cos (3 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    have hEq : 3 * Real.pi / 4 = Real.pi - Real.pi / 4 := by ring
    rw [hEq, Real.cos_pi_sub, Real.cos_pi_div_four]
  have hSin3 : Real.sin (3 * Real.pi / 4) = Real.sqrt 2 / 2 := by
    have hEq : 3 * Real.pi / 4 = Real.pi - Real.pi / 4 := by ring
    rw [hEq, Real.sin_pi_sub, Real.sin_pi_div_four]
  have hCos5 : Real.cos (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    have hEq : 5 * Real.pi / 4 = Real.pi / 4 + Real.pi := by ring
    rw [hEq, Real.cos_add_pi, Real.cos_pi_div_four]
  have hSin5 : Real.sin (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    have hEq : 5 * Real.pi / 4 = Real.pi / 4 + Real.pi := by ring
    rw [hEq, Real.sin_add_pi, Real.sin_pi_div_four]
  unfold splDephasedChshZX
  rw [spl_trace_kron_dephased_bell, spl_trace_kron_dephased_bell,
    spl_trace_kron_dephased_bell, spl_trace_kron_dephased_bell]
  simp only [UnifiedLinkBeatAndBellTransport.ulbObs3, Matrix.of_apply,
    Fin.val_zero, Fin.val_one, Fin.val_two, Real.cos_zero, Real.sin_zero,
    Real.cos_pi_div_two, Real.sin_pi_div_two, hCos3, hSin3, hCos5, hSin5]
  ring

private theorem spl_trace_kron_dephased_bell_C (A B : Matrix (Fin 3) (Fin 3) ℂ) (η V_coh : ℝ) :
    Matrix.trace (splKron3C A B * splDephasedBellRhoC η V_coh) =
      A 0 0 * B 0 0 * (((1 - η) ^ 2 : ℝ) : ℂ) +
      (A 0 0 * B 1 1 + A 0 0 * B 2 2) * (((1 - η) * η / 2 : ℝ) : ℂ) +
      (A 1 1 * B 0 0 + A 2 2 * B 0 0) * ((η * (1 - η) / 2 : ℝ) : ℂ) +
      (A 1 1 * B 2 2 + A 2 2 * B 1 1) * ((η ^ 2 / 2 : ℝ) : ℂ) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * ((η ^ 2 * V_coh / 2 : ℝ) : ℂ) := by
  unfold Matrix.trace Matrix.diag
  rw [spl_sum_fin9_C]
  simp [Matrix.mul_apply, spl_sum_fin9_C, splKron3C, splDephasedBellRhoC,
    splDephasedBellRho, UnifiedLinkBeatAndBellTransport.ulbFin3OfNat]
  ring

private theorem spl_dephased_chshXY_formula (η V_coh : ℝ) :
    splDephasedChshXY η V_coh = 2 * Real.sqrt 2 * V_coh * η ^ 2 + 2 * (1 - η) ^ 2 := by
  have hCos3 : Real.cos (3 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    have hEq : 3 * Real.pi / 4 = Real.pi - Real.pi / 4 := by ring
    rw [hEq, Real.cos_pi_sub, Real.cos_pi_div_four]
  have hSin3 : Real.sin (3 * Real.pi / 4) = Real.sqrt 2 / 2 := by
    have hEq : 3 * Real.pi / 4 = Real.pi - Real.pi / 4 := by ring
    rw [hEq, Real.sin_pi_sub, Real.sin_pi_div_four]
  have hCos5 : Real.cos (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    have hEq : 5 * Real.pi / 4 = Real.pi / 4 + Real.pi := by ring
    rw [hEq, Real.cos_add_pi, Real.cos_pi_div_four]
  have hSin5 : Real.sin (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    have hEq : 5 * Real.pi / 4 = Real.pi / 4 + Real.pi := by ring
    rw [hEq, Real.sin_add_pi, Real.sin_pi_div_four]
  have hCorr : ∀ φ₁ φ₂ : ℝ,
      (Matrix.trace (splKron3C (splObsXY φ₁) (splObsXY φ₂) *
        splDephasedBellRhoC η V_coh)).re =
      (1 - η) ^ 2 - (Real.cos φ₁ * Real.cos φ₂ + Real.sin φ₁ * Real.sin φ₂) * η ^ 2 * V_coh := by
    intro φ₁ φ₂
    rw [spl_trace_kron_dephased_bell_C]
    simp only [splObsXY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
    have hEqC :
        (1 : ℂ) * 1 * (((1 - η) ^ 2 : ℝ) : ℂ) +
        ((1 : ℂ) * 0 + 1 * 0) * (((1 - η) * η / 2 : ℝ) : ℂ) +
        ((0 : ℂ) * 1 + 0 * 1) * ((η * (1 - η) / 2 : ℝ) : ℂ) +
        ((0 : ℂ) * 0 + 0 * 0) * ((η ^ 2 / 2 : ℝ) : ℂ) -
        (((Real.cos φ₁ : ℂ) - (Real.sin φ₁ : ℂ) * Complex.I) *
           ((Real.cos φ₂ : ℂ) + (Real.sin φ₂ : ℂ) * Complex.I) +
         ((Real.cos φ₁ : ℂ) + (Real.sin φ₁ : ℂ) * Complex.I) *
           ((Real.cos φ₂ : ℂ) - (Real.sin φ₂ : ℂ) * Complex.I)) *
          ((η ^ 2 * V_coh / 2 : ℝ) : ℂ) =
        (((1 - η) ^ 2 - (Real.cos φ₁ * Real.cos φ₂ + Real.sin φ₁ * Real.sin φ₂) *
            η ^ 2 * V_coh : ℝ) : ℂ) := by
      push_cast
      linear_combination
        (Complex.sin (φ₁ : ℂ) * Complex.sin (φ₂ : ℂ) * (η : ℂ) ^ 2 * (V_coh : ℂ)) * Complex.I_mul_I
    rw [hEqC, Complex.ofReal_re]
  unfold splDephasedChshXY
  rw [hCorr 0 (5 * Real.pi / 4), hCorr 0 (3 * Real.pi / 4),
    hCorr (Real.pi / 2) (5 * Real.pi / 4), hCorr (Real.pi / 2) (3 * Real.pi / 4)]
  simp only [Real.cos_zero, Real.sin_zero, Real.cos_pi_div_two, Real.sin_pi_div_two,
    hCos3, hSin3, hCos5, hSin5]
  ring

private theorem spl_dephased_eberhard_formulas (η V_coh r : ℝ) (hr : 0 < r) :
    Matrix.trace
      (UnifiedLinkBeatAndBellTransport.ulbKron3
        (UnifiedLinkBeatAndBellTransport.ulbClickProjA (Real.sqrt r))
        (UnifiedLinkBeatAndBellTransport.ulbClickProjB (Real.sqrt r)) *
       splDephasedEberhardRho η V_coh r) =
      2 * r ^ 2 * η ^ 2 * (1 - V_coh) / ((1 + r ^ 2) * (1 + r) ^ 2) ∧
    splDephasedEberhardJ η V_coh r =
      (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) *
        (η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_coh) / (1 + r)) := by
  have hSq : Real.sqrt r ^ 2 = r := Real.sq_sqrt (le_of_lt hr)
  have hSqMul : Real.sqrt r * Real.sqrt r = r := Real.mul_self_sqrt (le_of_lt hr)
  have hDen1 : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  have hDen2 : (1 + r : ℝ) ≠ 0 := by positivity
  have hMulR : (Real.sqrt r / (1 + r)) * (Real.sqrt r / (1 + r)) = r / (1 + r) ^ 2 := by
    rw [div_mul_div_comm, hSqMul, ← sq]
  have hP22 :
      Matrix.trace
        (UnifiedLinkBeatAndBellTransport.ulbKron3
          (UnifiedLinkBeatAndBellTransport.ulbClickProjA (Real.sqrt r))
          (UnifiedLinkBeatAndBellTransport.ulbClickProjB (Real.sqrt r)) *
         splDephasedEberhardRho η V_coh r) =
        2 * r ^ 2 * η ^ 2 * (1 - V_coh) / ((1 + r ^ 2) * (1 + r) ^ 2) := by
    rw [spl_trace_kron_dephased_eberhard]
    simp only [UnifiedLinkBeatAndBellTransport.ulbClickProjA,
      UnifiedLinkBeatAndBellTransport.ulbClickProjB, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Fin.val_two, hSq, hMulR]
    field_simp [hDen1, hDen2]
    ring
  refine ⟨hP22, ?_⟩
  unfold splDephasedEberhardJ UnifiedLinkBeatAndBellTransport.ulbChOp
  simp only [add_mul, sub_mul, Matrix.trace_add, Matrix.trace_sub]
  rw [hP22, spl_trace_kron_dephased_eberhard, spl_trace_kron_dephased_eberhard,
    spl_trace_kron_dephased_eberhard, spl_trace_kron_dephased_eberhard,
    spl_trace_kron_dephased_eberhard]
  simp only [UnifiedLinkBeatAndBellTransport.ulbClickProjA,
    UnifiedLinkBeatAndBellTransport.ulbClickProjB, Matrix.of_apply, Matrix.one_apply,
    Fin.val_zero, Fin.val_one, Fin.val_two, hSq]
  norm_num
  field_simp [hDen1, hDen2]
  ring

/-- Headline Theorem 3 (Dynamical Partial-Trace Spin Visibility, Exact `9 x 9` Dephased Bell &
    Eberhard Density Matrices, and Critical Spin-Dephasing Thresholds):
    1. **Exact Partial-Trace Cauchy-Schwarz Spin Visibility Bound:** For any finite spatial+relative
       Hilbert space `α`, destination window `dst`, and evolved spin wavefunctions `ψ_down, ψ_up`:
       `Complex.normSq ⟨ψ_down | ψ_up⟩_dst ≤ P_down * P_up`, hence whenever `0 < P_up + P_down`,
       `0 ≤ splDynVisibility dst ψ_down ψ_up ≤ 1`, and at spin-independent evolution
       `ψ_down = ψ_up` (`0 < P_up`), `splDynVisibility dst ψ_up ψ_up = 1`.
    2. **Exact `9 x 9` Partial-Trace Dephased Density Matrices (`splDephasedBellRho` &
       `splDephasedEberhardRho`) & Complex Equatorial Observable `splObsXY`:** unit trace `= 1`,
       symmetry, Hermiticity and involutivity `(splObsXY φ)ᴴ = splObsXY φ` and
       `splObsXY φ * splObsXY φ = 1`, exact no-signaling marginals `Tr((O_A(a) ⊗ I_3) ρ) = 1 - η`,
       exact Z-X CHSH `√2 (1 + V_coh) η^2 + 2 (1 - η)^2`, exact X-Y CHSH
       `2 √2 V_coh η^2 + 2 (1 - η)^2` computed directly from `Complex.re (Matrix.trace ...)` on
       `splKron3C (splObsXY φ_A) (splObsXY φ_B) * splDephasedBellRhoC η V_coh` (zero alias), and
       exact dephased Eberhard `P_22 = 2 r^2 η^2 (1 - V_coh) / ((1 + r^2)(1 + r)^2)` and
       `J(η, V_coh, r) = (r^2 η / ((1 + r^2)(1 + r))) (η(3 + r) - 2(1 + r) - 2 η(1 - V_coh)/(1 + r))`.
    3. **Critical Spin-Visibility Dephasing Thresholds (`V_crit(η) = 1 / (η^2 √2)`):**
       - At unit arrival `η = 1`: `splVisCrit 1 = 1 / √2` and `splVisCritUncond 1 = 1 / √2`.
       - For all `0 < η ≤ 1`: `splVisCritUncond η ≤ splVisCrit η`, `V_coh ≤ splVisCritUncond η`
         forces `splDephasedChshXY η V_coh ≤ 2`, `V_coh ≤ 1 / √2` kills `splDephasedChshXY η V_coh ≤ 2`
         for all `0 < η ≤ 1` (even at `η = 1`), `V_coh ≤ √2 - 1` kills `splDephasedChshZX η V_coh ≤ 2`
         for all `0 < η ≤ 1` (even at `η = 1`), and full spin dephasing `V_coh = 0` kills ALL
         THREE (`S_ZX < 2`, `S_XY < 2`, and `J(η, 0, r) < 0` for all `r > 0`) even at `η = 1`. -/
theorem thm_spl_dynamical_bipartite_spin_visibility_and_dephasing_threshold :
    ((∀ {α : Type*} (dst : Finset α) (ψ_down ψ_up : α → ℂ),
        Complex.normSq (splWinOverlap dst ψ_down ψ_up) ≤
          splWinProb dst ψ_down * splWinProb dst ψ_up) ∧
      (∀ {α : Type*} (dst : Finset α) (ψ_down ψ_up : α → ℂ),
        0 < splWinProb dst ψ_up + splWinProb dst ψ_down →
        0 ≤ splDynVisibility dst ψ_down ψ_up ∧ splDynVisibility dst ψ_down ψ_up ≤ 1) ∧
      (∀ {α : Type*} (dst : Finset α) (ψ : α → ℂ),
        0 < splWinProb dst ψ → splDynVisibility dst ψ ψ = 1)) ∧
    ((∀ φ : ℝ, (splObsXY φ)ᴴ = splObsXY φ ∧ splObsXY φ * splObsXY φ = 1) ∧
      (∀ η V_coh : ℝ,
        Matrix.trace (splDephasedBellRho η V_coh) = 1 ∧
        (splDephasedBellRho η V_coh)ᵀ = splDephasedBellRho η V_coh ∧
        (∀ a : ℝ,
          Matrix.trace
            (UnifiedLinkBeatAndBellTransport.ulbKron3
              (UnifiedLinkBeatAndBellTransport.ulbObs3 a)
              (1 : Matrix (Fin 3) (Fin 3) ℝ) *
             splDephasedBellRho η V_coh) = 1 - η) ∧
        splDephasedChshZX η V_coh = Real.sqrt 2 * (1 + V_coh) * η ^ 2 + 2 * (1 - η) ^ 2 ∧
        splDephasedChshXY η V_coh = 2 * Real.sqrt 2 * V_coh * η ^ 2 + 2 * (1 - η) ^ 2) ∧
      (∀ η V_coh r : ℝ, 0 < r →
        Matrix.trace (splDephasedEberhardRho η V_coh r) = 1 ∧
        Matrix.trace
          (UnifiedLinkBeatAndBellTransport.ulbKron3
            (UnifiedLinkBeatAndBellTransport.ulbClickProjA (Real.sqrt r))
            (UnifiedLinkBeatAndBellTransport.ulbClickProjB (Real.sqrt r)) *
           splDephasedEberhardRho η V_coh r) =
          2 * r ^ 2 * η ^ 2 * (1 - V_coh) / ((1 + r ^ 2) * (1 + r) ^ 2) ∧
        splDephasedEberhardJ η V_coh r =
          (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) *
            (η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_coh) / (1 + r)))) ∧
    ((splVisCrit 1 = 1 / Real.sqrt 2 ∧ splVisCritUncond 1 = 1 / Real.sqrt 2) ∧
      (∀ η : ℝ, 0 < η → η ≤ 1 →
        splVisCritUncond η ≤ splVisCrit η ∧
        (∀ V_coh : ℝ, V_coh ≤ splVisCritUncond η → splDephasedChshXY η V_coh ≤ 2) ∧
        (∀ V_coh : ℝ, V_coh ≤ 1 / Real.sqrt 2 → splDephasedChshXY η V_coh ≤ 2) ∧
        (∀ V_coh : ℝ, V_coh ≤ Real.sqrt 2 - 1 → splDephasedChshZX η V_coh ≤ 2) ∧
        splDephasedChshZX η 0 < 2 ∧
        splDephasedChshXY η 0 < 2 ∧
        (∀ r : ℝ, 0 < r → splDephasedEberhardJ η 0 r < 0))) := by
  have hChshXYEq : ∀ η V_coh : ℝ,
      splDephasedChshXY η V_coh = 2 * Real.sqrt 2 * V_coh * η ^ 2 + 2 * (1 - η) ^ 2 :=
    spl_dephased_chshXY_formula
  have hSqrt2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSqrt2Lt : Real.sqrt 2 < (142 / 100 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  refine ⟨⟨?_, ?_, ?_⟩, ⟨spl_obsXY_props, ?_, ?_⟩, ⟨?_, ?_⟩⟩
  · intro α dst ψ_down ψ_up
    exact spl_cauchy_schwarz_complex dst ψ_down ψ_up
  · intro α dst ψ_down ψ_up hSumPos
    have hCS : Complex.normSq (splWinOverlap dst ψ_down ψ_up) ≤
        splWinProb dst ψ_down * splWinProb dst ψ_up :=
      spl_cauchy_schwarz_complex dst ψ_down ψ_up
    have hAmGm : 4 * (splWinProb dst ψ_down * splWinProb dst ψ_up) ≤
        (splWinProb dst ψ_up + splWinProb dst ψ_down) ^ 2 := by
      nlinarith [sq_nonneg (splWinProb dst ψ_up - splWinProb dst ψ_down)]
    have hSqLe : (2 * Real.sqrt (Complex.normSq (splWinOverlap dst ψ_down ψ_up))) ^ 2 ≤
        (splWinProb dst ψ_up + splWinProb dst ψ_down) ^ 2 := by
      have hRtSq : Real.sqrt (Complex.normSq (splWinOverlap dst ψ_down ψ_up)) ^ 2 =
          Complex.normSq (splWinOverlap dst ψ_down ψ_up) :=
        Real.sq_sqrt (Complex.normSq_nonneg _)
      nlinarith
    have hNumLe : 2 * Real.sqrt (Complex.normSq (splWinOverlap dst ψ_down ψ_up)) ≤
        splWinProb dst ψ_up + splWinProb dst ψ_down := by
      have hNumNonneg : 0 ≤ 2 * Real.sqrt (Complex.normSq (splWinOverlap dst ψ_down ψ_up)) := by
        positivity
      nlinarith
    unfold splDynVisibility
    refine ⟨by positivity, (div_le_one hSumPos).mpr hNumLe⟩
  · intro α dst ψ hPos
    have hOv : splWinOverlap dst ψ ψ = ((splWinProb dst ψ : ℝ) : ℂ) := by
      unfold splWinOverlap splWinProb
      rw [Complex.ofReal_sum]
      refine Finset.sum_congr rfl fun x _ => ?_
      rw [Complex.star_def, Complex.normSq_eq_conj_mul_self]
    have hNorm : Complex.normSq (splWinOverlap dst ψ ψ) = (splWinProb dst ψ) ^ 2 := by
      rw [hOv, Complex.normSq_ofReal]
      ring
    unfold splDynVisibility
    rw [hNorm, Real.sqrt_sq (le_of_lt hPos)]
    have hNe : splWinProb dst ψ ≠ 0 := ne_of_gt hPos
    field_simp [hNe]
    ring
  · intro η V_coh
    refine ⟨?_, ?_, ?_, spl_dephased_chshZX_formula η V_coh, hChshXYEq η V_coh⟩
    · unfold Matrix.trace Matrix.diag
      rw [spl_sum_fin9_R]
      simp only [splDephasedBellRho, Matrix.of_apply]
      norm_num; ring
    · ext i j; fin_cases i <;> fin_cases j <;> rfl
    · intro a
      rw [spl_trace_kron_dephased_bell]
      simp only [UnifiedLinkBeatAndBellTransport.ulbObs3, Matrix.of_apply, Matrix.one_apply,
        Fin.val_zero, Fin.val_one, Fin.val_two]
      norm_num; ring
  · intro η V_coh r hr
    have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
    have hTr : Matrix.trace (splDephasedEberhardRho η V_coh r) = 1 := by
      unfold Matrix.trace Matrix.diag
      rw [spl_sum_fin9_R]
      simp only [splDephasedEberhardRho, Matrix.of_apply]
      norm_num; field_simp [hDen]; ring
    have hF := spl_dephased_eberhard_formulas η V_coh r hr
    exact ⟨hTr, hF.1, hF.2⟩
  · unfold splVisCrit splVisCritUncond
    constructor <;> norm_num
  · intro η hηPos hηLe1
    have hCritLe : splVisCritUncond η ≤ splVisCrit η := by
      unfold splVisCritUncond splVisCrit
      rw [div_le_div_iff₀ (by positivity) (by positivity)]
      have hDiff :
          1 * (η * Real.sqrt 2) - (2 - η) * (η ^ 2 * Real.sqrt 2) =
            η * Real.sqrt 2 * (1 - η) ^ 2 := by ring
      have hNonneg : 0 ≤ η * Real.sqrt 2 * (1 - η) ^ 2 := by positivity
      linarith
    have hXYCrit : ∀ V_coh : ℝ, V_coh ≤ splVisCritUncond η → splDephasedChshXY η V_coh ≤ 2 := by
      intro V_coh hV
      rw [hChshXYEq η V_coh]
      have hMul : V_coh * (η * Real.sqrt 2) ≤ 2 - η := (le_div_iff₀ (by positivity)).mp hV
      have hStep : 2 * Real.sqrt 2 * V_coh * η ^ 2 ≤ 2 * η * (2 - η) := by nlinarith
      nlinarith
    have hXYRoot : ∀ V_coh : ℝ, V_coh ≤ 1 / Real.sqrt 2 → splDephasedChshXY η V_coh ≤ 2 := by
      intro V_coh hV
      apply hXYCrit V_coh
      have h1Le : 1 / Real.sqrt 2 ≤ splVisCritUncond η := by
        unfold splVisCritUncond
        rw [div_le_div_iff₀ hSqrt2Pos (by positivity)]
        nlinarith
      exact le_trans hV h1Le
    have hZXCrit : ∀ V_coh : ℝ, V_coh ≤ Real.sqrt 2 - 1 → splDephasedChshZX η V_coh ≤ 2 := by
      intro V_coh hV
      rw [spl_dephased_chshZX_formula η V_coh]
      have hMul : Real.sqrt 2 * (1 + V_coh) ≤ 2 := by nlinarith [hSqrt2Sq]
      have hStep : Real.sqrt 2 * (1 + V_coh) * η ^ 2 ≤ 2 * η ^ 2 := by nlinarith [sq_nonneg η]
      have hQuad : 2 * η ^ 2 + 2 * (1 - η) ^ 2 - 2 = -4 * η * (1 - η) := by ring
      nlinarith
    have hZX0 : splDephasedChshZX η 0 < 2 := by
      rw [spl_dephased_chshZX_formula η 0]
      have hFac :
          Real.sqrt 2 * (1 + 0) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
            η * ((Real.sqrt 2 + 2) * η - 4) := by ring
      have hLin : (Real.sqrt 2 + 2) * η - 4 < 0 := by nlinarith
      nlinarith
    have hXY0 : splDephasedChshXY η 0 < 2 := by
      rw [hChshXYEq η 0]
      nlinarith [sq_pos_of_pos hηPos]
    have hEb0 : ∀ r : ℝ, 0 < r → splDephasedEberhardJ η 0 r < 0 := by
      intro r hr
      rw [(spl_dephased_eberhard_formulas η 0 r hr).2]
      have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
      have h1rPos : 0 < 1 + r := by linarith
      have hInner : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - 0) / (1 + r) < 0 := by
        have hNum :
            (η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η =
              η * (r ^ 2 + 4 * r + 1) - 2 * (1 + r) ^ 2 := by ring
        have hPosR : 0 < r ^ 2 + 4 * r + 1 := by positivity
        have hNeg : η * (r ^ 2 + 4 * r + 1) - 2 * (1 + r) ^ 2 < 0 := by nlinarith [hPosR, sq_nonneg r]
        have hEq :
            η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - 0) / (1 + r) =
              ((η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η) / (1 + r) := by
          field_simp [ne_of_gt h1rPos]
          ring
        rw [hEq]
        exact div_neg_of_neg_of_pos (by linarith) h1rPos
      exact mul_neg_of_pos_of_neg hPrePos hInner
    exact ⟨hCritLe, hXYCrit, hXYRoot, hZXCrit, hZX0, hXY0, hEb0⟩

/-! ## Section 4: 2D 5-State Bound Meson `Matrix.PosDef` Gap & Gaussian Fresnel Collimation -/

/-- Exact 2D 5-state relative-coordinate confining `q-qbar` meson Hamiltonian on
    `{|0,0⟩, |+1,0⟩, |-1,0⟩, |0,+1⟩, |0,-1⟩}` at center-of-mass momentum `(Kx, Ky)`. -/
noncomputable def splMeson2dRelH (Kx Ky J g_sq : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => -(CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Kx J)
    | 1, 0 => -(CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Kx J)
    | 0, 2 => -(CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Kx J)
    | 2, 0 => -(CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Kx J)
    | 0, 3 => -(CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Ky J)
    | 3, 0 => -(CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Ky J)
    | 0, 4 => -(CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Ky J)
    | 4, 0 => -(CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Ky J)
    | 1, 1 => g_sq / 2
    | 2, 2 => g_sq / 2
    | 3, 3 => g_sq / 2
    | 4, 4 => g_sq / 2
    | _, _ => 0

/-- Total squared 2D relative coupling `C^2(Kx, Ky) = c_x^2 + c_y^2`. -/
noncomputable def splMeson2dCSq (Kx Ky J : ℝ) : ℝ :=
  (CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Kx J) ^ 2 +
  (CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Ky J) ^ 2

/-- Unnormalized `r = (0, 0)` ground amplitude `R_2d = (g^2/2 + √((g^2/2)^2 + 8 C^2)) / 2`. -/
noncomputable def splMeson2dR (Kx Ky J g_sq : ℝ) : ℝ :=
  (g_sq / 2 + Real.sqrt ((g_sq / 2) ^ 2 + 8 * splMeson2dCSq Kx Ky J)) / 2

/-- Exact 2D bound-meson ground eigenvalue `λ_0 = (g^2/2 - √((g^2/2)^2 + 8 C^2)) / 2`. -/
noncomputable def splMeson2dGroundE (Kx Ky J g_sq : ℝ) : ℝ :=
  (g_sq / 2 - Real.sqrt ((g_sq / 2) ^ 2 + 8 * splMeson2dCSq Kx Ky J)) / 2

/-- Exact unnormalized 2D ground eigenvector `(R_2d, c_x, c_x, c_y, c_y)`. -/
noncomputable def splMeson2dGroundVec (Kx Ky J g_sq : ℝ) (i : Fin 5) : ℝ :=
  match i.val with
  | 0 => splMeson2dR Kx Ky J g_sq
  | 1 => CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Kx J
  | 2 => CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Kx J
  | 3 => CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Ky J
  | _ => CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Ky J

/-- Exact 2D binding gap `Δ_bind = g^2/2 - λ_0` separating the bound meson from the `|r| = 1` band. -/
noncomputable def splMeson2dBindGap (Kx Ky J g_sq : ℝ) : ℝ :=
  g_sq / 2 - splMeson2dGroundE Kx Ky J g_sq

/-- Exact 2D bound-state `r = (0, 0)` probability `P_bound = R_2d^2 / (R_2d^2 + 2 C^2)`. -/
noncomputable def splMeson2dBoundProb (Kx Ky J g_sq : ℝ) : ℝ :=
  splMeson2dR Kx Ky J g_sq ^ 2 / (splMeson2dR Kx Ky J g_sq ^ 2 + 2 * splMeson2dCSq Kx Ky J)

/-- Exact Gaussian Fresnel transverse variance `σ_y(t)^2 = σ_0^2 + (J_eff t / σ_0)^2`. -/
noncomputable def splFresnelSigmaSq (σ₀ J_eff t : ℝ) : ℝ :=
  σ₀ ^ 2 + (J_eff * t / σ₀) ^ 2

/-- Dimensionless Fresnel number `F = σ_0^2 / (J_eff t)` controlling open-plane 2D beam collimation. -/
noncomputable def splFresnelNum (σ₀ J_eff t : ℝ) : ℝ :=
  σ₀ ^ 2 / (J_eff * t)

private theorem spl_posDef_fin1_real (S : Matrix (Fin 1) (Fin 1) ℝ) (h : 0 < S 0 0) :
    S.PosDef := by
  have hEq : S = Matrix.diagonal (fun _ : Fin 1 => S 0 0) := by
    ext i j; fin_cases i; fin_cases j; simp [Matrix.diagonal]
  rw [hEq, Matrix.posDef_diagonal_iff]
  intro _; exact h

private theorem spl_coupling_pi_div_two_sq (J : ℝ) :
    (CanonicalLinkRuleAndAutonomousBell.claMesonCoupling (Real.pi / 2) J) ^ 2 = 2 * J ^ 2 := by
  have hDiv : (Real.pi / 2) / 2 = Real.pi / 4 := by ring
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  unfold CanonicalLinkRuleAndAutonomousBell.claMesonCoupling
  rw [hDiv, Real.cos_pi_div_four]
  linear_combination J ^ 2 * hSq2

private theorem spl_coupling_zero_sq (J : ℝ) :
    (CanonicalLinkRuleAndAutonomousBell.claMesonCoupling 0 J) ^ 2 = 4 * J ^ 2 := by
  unfold CanonicalLinkRuleAndAutonomousBell.claMesonCoupling
  simp only [zero_div, Real.cos_zero, mul_one]
  ring

private theorem spl_meson2d_bound_prob_lo (Kx Ky J g_sq : ℝ) (hg : 0 < g_sq)
    (hC2Pos : 0 < splMeson2dCSq Kx Ky J) :
    1 - 8 * splMeson2dCSq Kx Ky J / g_sq ^ 2 < splMeson2dBoundProb Kx Ky J g_sq ∧
    splMeson2dBoundProb Kx Ky J g_sq < 1 := by
  set C2 : ℝ := splMeson2dCSq Kx Ky J
  have hSqrtGt : g_sq / 2 < Real.sqrt ((g_sq / 2) ^ 2 + 8 * C2) :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by positivity) (by nlinarith)
  have hRGt : g_sq / 2 < splMeson2dR Kx Ky J g_sq := by
    unfold splMeson2dR; dsimp only [C2] at hSqrtGt; linarith
  have hR2Gt : g_sq ^ 2 / 4 < splMeson2dR Kx Ky J g_sq ^ 2 := by
    have hHalf : 0 < g_sq / 2 := by linarith
    nlinarith
  have hDenPos : 0 < splMeson2dR Kx Ky J g_sq ^ 2 + 2 * C2 := by nlinarith
  have hG2Pos : 0 < g_sq ^ 2 := sq_pos_of_pos hg
  constructor
  · unfold splMeson2dBoundProb
    change 1 - 8 * C2 / g_sq ^ 2 < splMeson2dR Kx Ky J g_sq ^ 2 / (splMeson2dR Kx Ky J g_sq ^ 2 + 2 * C2)
    rw [lt_div_iff₀ hDenPos]
    have h1 : 2 * C2 < (8 * C2 / g_sq ^ 2) * (splMeson2dR Kx Ky J g_sq ^ 2 + 2 * C2) := by
      rw [div_mul_eq_mul_div, lt_div_iff₀ hG2Pos]
      have hMul : 8 * C2 * (g_sq ^ 2 / 4) < 8 * C2 * splMeson2dR Kx Ky J g_sq ^ 2 :=
        mul_lt_mul_of_pos_left hR2Gt (by positivity)
      nlinarith [sq_pos_of_pos hC2Pos]
    rw [sub_mul, one_mul]
    linarith
  · unfold splMeson2dBoundProb
    change splMeson2dR Kx Ky J g_sq ^ 2 / (splMeson2dR Kx Ky J g_sq ^ 2 + 2 * C2) < 1
    rw [div_lt_one hDenPos]
    linarith

/-- Headline Theorem 4 (2D 5-State Confining Meson `Matrix.PosDef` Sylvester Gap, Isotropic
    Co-Tunneling `J_eff = 4 J^2 / g^2`, Quantitative Bound Fraction, and Exact Gaussian Fresnel
    Collimation Theorem):
    1. For every `Kx, Ky, J, g_sq : ℝ` with `J > 0`, `g_sq > 0`, and `C^2(Kx, Ky) > 0`:
       - Exact bound-meson eigenpair `H_2d *ᵥ v_0 = λ_0 • v_0` with strictly positive binding gap
         `Δ_bind = g^2/2 - λ_0 > g^2/2 > 0`.
       - Genuine Mathlib `Matrix.PosDef` certification via `posDef_fromBlocks11` for
         `H_2d + (2 C^2 / (g^2 / 2)) I_5`, proving the exact Schur floor `-(2 C^2 / (g^2/2)) < λ_0 < 0`.
       - Exact isotropic 2D co-tunneling `J_eff = 4 J^2 / g^2` and exact 2D cosine dispersion
         `-(2 C^2 / (g^2 / 2)) = -2 J_eff (2 + cos Kx + cos Ky)`.
    2. Quantitative 2D bound-state fractions (for all `J > 0, g_sq > 0`):
       - Diagonal `K = (π/2, π/2)`: `1 - 32 J^2 / g^4 < P_bound(π/2, π/2) < 1`.
       - Open-plane directed beam `K = (π/2, 0)`: `1 - 48 J^2 / g^4 < P_bound(π/2, 0) < 1`,
         with asymptotic unit binding `P_bound(π/2, 0) → 1` as `g^2 / J → ∞`.
       - Unconfined `g_sq = 0` negative control: `P_bound(π/2, 0, J, 0) = 1/2`.
    3. Exact Gaussian Fresnel Diffraction Width & Collimation Iff Theorem: for all `σ₀, J_eff, t > 0`:
       - `σ_y(t)^2 = σ_0^2 + (J_eff t / σ_0)^2 = σ_0^2 (1 + 1 / F^2)`.
       - `√(σ_y(t)^2) ≤ √2 * σ_0 ↔ 1 ≤ F` (Fresnel collimation criterion).
       - Fraunhofer narrow-aperture spreading: `F < 1 / 2 → 2 * σ_0 < √(σ_y(t)^2)`. -/
theorem thm_spl_2d_bound_meson_sylvester_gap_and_collimation_fresnel_bound :
    (∀ Kx Ky J g_sq : ℝ, 0 < J → 0 < g_sq → 0 < splMeson2dCSq Kx Ky J →
      splMeson2dRelH Kx Ky J g_sq *ᵥ splMeson2dGroundVec Kx Ky J g_sq =
        splMeson2dGroundE Kx Ky J g_sq • splMeson2dGroundVec Kx Ky J g_sq ∧
      g_sq / 2 < splMeson2dBindGap Kx Ky J g_sq ∧
      (splMeson2dRelH Kx Ky J g_sq +
        (2 * splMeson2dCSq Kx Ky J / (g_sq / 2)) • (1 : Matrix (Fin 5) (Fin 5) ℝ)).PosDef ∧
      -(2 * splMeson2dCSq Kx Ky J / (g_sq / 2)) < splMeson2dGroundE Kx Ky J g_sq ∧
      splMeson2dGroundE Kx Ky J g_sq < 0 ∧
      CanonicalLinkRuleAndAutonomousBell.claMesonJEff J g_sq = 4 * J ^ 2 / g_sq ∧
      -(2 * splMeson2dCSq Kx Ky J / (g_sq / 2)) =
        -2 * CanonicalLinkRuleAndAutonomousBell.claMesonJEff J g_sq *
          (2 + Real.cos Kx + Real.cos Ky)) ∧
    ((∀ J g_sq : ℝ, 0 < J → 0 < g_sq →
        1 - 32 * J ^ 2 / g_sq ^ 2 < splMeson2dBoundProb (Real.pi / 2) (Real.pi / 2) J g_sq ∧
        splMeson2dBoundProb (Real.pi / 2) (Real.pi / 2) J g_sq < 1 ∧
        1 - 48 * J ^ 2 / g_sq ^ 2 < splMeson2dBoundProb (Real.pi / 2) 0 J g_sq ∧
        splMeson2dBoundProb (Real.pi / 2) 0 J g_sq < 1) ∧
      (∀ J ε : ℝ, 0 < J → 0 < ε →
        ∃ G : ℝ, 0 < G ∧ ∀ g_sq : ℝ, G < g_sq →
          1 - ε < splMeson2dBoundProb (Real.pi / 2) 0 J g_sq) ∧
      (∀ J : ℝ, 0 < J → splMeson2dBoundProb (Real.pi / 2) 0 J 0 = 1 / 2)) ∧
    (∀ σ₀ J_eff t : ℝ, 0 < σ₀ → 0 < J_eff → 0 < t →
      splFresnelSigmaSq σ₀ J_eff t = σ₀ ^ 2 * (1 + 1 / (splFresnelNum σ₀ J_eff t) ^ 2) ∧
      (Real.sqrt (splFresnelSigmaSq σ₀ J_eff t) ≤ Real.sqrt 2 * σ₀ ↔
        1 ≤ splFresnelNum σ₀ J_eff t) ∧
      (splFresnelNum σ₀ J_eff t < 1 / 2 →
        2 * σ₀ < Real.sqrt (splFresnelSigmaSq σ₀ J_eff t))) := by
  have hDiscSq : ∀ Kx Ky J g_sq : ℝ,
      (Real.sqrt ((g_sq / 2) ^ 2 + 8 * splMeson2dCSq Kx Ky J)) ^ 2 =
        (g_sq / 2) ^ 2 + 8 * splMeson2dCSq Kx Ky J := by
    intro Kx Ky J g_sq
    apply Real.sq_sqrt
    unfold splMeson2dCSq
    positivity
  have hRLam : ∀ Kx Ky J g_sq : ℝ,
      splMeson2dGroundE Kx Ky J g_sq * splMeson2dR Kx Ky J g_sq =
        -(2 * splMeson2dCSq Kx Ky J) := by
    intro Kx Ky J g_sq
    unfold splMeson2dGroundE splMeson2dR
    linear_combination -(1 / 4 : ℝ) * hDiscSq Kx Ky J g_sq
  have hBoundBeam : ∀ J g_sq : ℝ, 0 < J → 0 < g_sq →
      1 - 32 * J ^ 2 / g_sq ^ 2 < splMeson2dBoundProb (Real.pi / 2) (Real.pi / 2) J g_sq ∧
      splMeson2dBoundProb (Real.pi / 2) (Real.pi / 2) J g_sq < 1 ∧
      1 - 48 * J ^ 2 / g_sq ^ 2 < splMeson2dBoundProb (Real.pi / 2) 0 J g_sq ∧
      splMeson2dBoundProb (Real.pi / 2) 0 J g_sq < 1 := by
    intro J g_sq hJ hg
    have hC2Diag : splMeson2dCSq (Real.pi / 2) (Real.pi / 2) J = 4 * J ^ 2 := by
      unfold splMeson2dCSq
      rw [spl_coupling_pi_div_two_sq J]
      ring
    have hC2Beam : splMeson2dCSq (Real.pi / 2) 0 J = 6 * J ^ 2 := by
      unfold splMeson2dCSq
      rw [spl_coupling_pi_div_two_sq J, spl_coupling_zero_sq J]
      ring
    have hDiag := spl_meson2d_bound_prob_lo (Real.pi / 2) (Real.pi / 2) J g_sq hg
      (by rw [hC2Diag]; positivity)
    have hBeam := spl_meson2d_bound_prob_lo (Real.pi / 2) 0 J g_sq hg
      (by rw [hC2Beam]; positivity)
    rw [hC2Diag] at hDiag
    rw [hC2Beam] at hBeam
    have hD1 : 8 * (4 * J ^ 2) / g_sq ^ 2 = 32 * J ^ 2 / g_sq ^ 2 := by ring
    have hB1 : 8 * (6 * J ^ 2) / g_sq ^ 2 = 48 * J ^ 2 / g_sq ^ 2 := by ring
    rw [hD1] at hDiag
    rw [hB1] at hBeam
    exact ⟨hDiag.1, hDiag.2, hBeam.1, hBeam.2⟩
  refine ⟨?_, ⟨hBoundBeam, ?_, ?_⟩, ?_⟩
  · intro Kx Ky J g_sq _hJ hg hC2Pos
    set cx : ℝ := CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Kx J
    set cy : ℝ := CanonicalLinkRuleAndAutonomousBell.claMesonCoupling Ky J
    set C2 : ℝ := splMeson2dCSq Kx Ky J
    set Δ : ℝ := g_sq / 2
    set s : ℝ := 2 * C2 / Δ
    have hΔPos : 0 < Δ := by dsimp only [Δ]; linarith
    have hsPos : 0 < s := by dsimp only [s]; positivity
    have hΔsPos : 0 < Δ + s := by linarith
    have hGNe : g_sq ≠ 0 := ne_of_gt hg
    have hVal3 : (3 : Fin 5).val = 3 := rfl
    have hVal4 : (4 : Fin 5).val = 4 := rfl
    have hEig :
        splMeson2dRelH Kx Ky J g_sq *ᵥ splMeson2dGroundVec Kx Ky J g_sq =
          splMeson2dGroundE Kx Ky J g_sq • splMeson2dGroundVec Kx Ky J g_sq := by
      funext i
      fin_cases i
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, splMeson2dRelH,
          splMeson2dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hVal3, hVal4]
        change 0 * splMeson2dR Kx Ky J g_sq + (-cx) * cx + (-cx) * cx + (-cy) * cy + (-cy) * cy =
          splMeson2dGroundE Kx Ky J g_sq * splMeson2dR Kx Ky J g_sq
        have hEq := hRLam Kx Ky J g_sq
        unfold splMeson2dCSq at hEq
        change splMeson2dGroundE Kx Ky J g_sq * splMeson2dR Kx Ky J g_sq = -(2 * (cx ^ 2 + cy ^ 2)) at hEq
        linarith
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, splMeson2dRelH,
          splMeson2dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hVal3, hVal4]
        unfold splMeson2dR splMeson2dGroundE; ring
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, splMeson2dRelH,
          splMeson2dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hVal3, hVal4]
        unfold splMeson2dR splMeson2dGroundE; ring
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, splMeson2dRelH,
          splMeson2dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hVal3, hVal4]
        unfold splMeson2dR splMeson2dGroundE; ring
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, splMeson2dRelH,
          splMeson2dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hVal3, hVal4]
        unfold splMeson2dR splMeson2dGroundE; ring
    have hSqrtGt : Δ < Real.sqrt (Δ ^ 2 + 8 * C2) :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by positivity) (by nlinarith)
    have hLamLt : splMeson2dGroundE Kx Ky J g_sq < 0 := by
      unfold splMeson2dGroundE
      change (Δ - Real.sqrt (Δ ^ 2 + 8 * C2)) / 2 < 0
      linarith
    have hGapGt : g_sq / 2 < splMeson2dBindGap Kx Ky J g_sq := by
      unfold splMeson2dBindGap; linarith
    let M : Matrix (Fin 5) (Fin 5) ℝ :=
      splMeson2dRelH Kx Ky J g_sq + s • (1 : Matrix (Fin 5) (Fin 5) ℝ)
    let e : Fin 4 ⊕ Fin 1 ≃ Fin 5 :=
      { toFun := Sum.elim Fin.succ (fun _ => 0)
        invFun := fun i =>
          match i with
          | ⟨0, _⟩ => Sum.inr 0
          | ⟨k + 1, hk⟩ => Sum.inl ⟨k, Nat.lt_of_succ_lt_succ hk⟩
        left_inv := fun x => by
          rcases x with i | i
          · fin_cases i <;> rfl
          · rw [Fin.eq_zero i]; rfl
        right_inv := fun i => by fin_cases i <;> rfl }
    let A : Matrix (Fin 4) (Fin 4) ℝ := Matrix.diagonal fun _ => Δ + s
    let Ainv : Matrix (Fin 4) (Fin 4) ℝ := Matrix.diagonal fun _ => (Δ + s)⁻¹
    let B : Matrix (Fin 4) (Fin 1) ℝ :=
      Matrix.of fun i _ =>
        match i.val with
        | 0 => -cx
        | 1 => -cx
        | 2 => -cy
        | _ => -cy
    let D : Matrix (Fin 1) (Fin 1) ℝ := Matrix.of fun _ _ => s
    have hSub : M.submatrix e e = Matrix.fromBlocks A B Bᴴ D := by
      ext x y
      rcases x with i | i <;> rcases y with j | j
      · fin_cases i <;> fin_cases j <;> simp [M, e, A, splMeson2dRelH, Δ]
      · rw [Fin.eq_zero j]
        fin_cases i
        · simp [M, e, B, splMeson2dRelH, cx]
        · simp [M, e, B, splMeson2dRelH, cx]
        · simp [M, e, B, splMeson2dRelH, cy]
        · simp [M, e, B, splMeson2dRelH, cy]
      · rw [Fin.eq_zero i]
        fin_cases j
        · simp [M, e, B, splMeson2dRelH, cx]
        · simp [M, e, B, splMeson2dRelH, cx]
        · simp [M, e, B, splMeson2dRelH, cy]
        · simp [M, e, B, splMeson2dRelH, cy]
      · rw [Fin.eq_zero i, Fin.eq_zero j]
        simp [M, e, D, splMeson2dRelH]
    have hA : A.PosDef := Matrix.posDef_diagonal_iff.mpr (fun _ => hΔsPos)
    have hAAinv : A * Ainv = 1 := by
      dsimp only [A, Ainv]
      rw [Matrix.diagonal_mul_diagonal]
      have h1 : (fun _ : Fin 4 => (Δ + s) * (Δ + s)⁻¹) = fun _ => (1 : ℝ) := by
        funext _; exact mul_inv_cancel₀ (ne_of_gt hΔsPos)
      rw [h1, Matrix.diagonal_one]
    have hAinvA : Ainv * A = 1 := by
      dsimp only [A, Ainv]
      rw [Matrix.diagonal_mul_diagonal]
      have h1 : (fun _ : Fin 4 => (Δ + s)⁻¹ * (Δ + s)) = fun _ => (1 : ℝ) := by
        funext _; exact inv_mul_cancel₀ (ne_of_gt hΔsPos)
      rw [h1, Matrix.diagonal_one]
    let _ : Invertible A :=
      { invOf := Ainv
        invOf_mul_self := hAinvA
        mul_invOf_self := hAAinv }
    have hInvEq : A⁻¹ = Ainv := by
      rw [← Matrix.invOf_eq_nonsing_inv]
      rfl
    have hB0 : B 0 0 = -cx := rfl
    have hB1 : B 1 0 = -cx := rfl
    have hB2 : B 2 0 = -cy := rfl
    have hB3 : B 3 0 = -cy := rfl
    have hBAinvB : (Bᴴ * Ainv * B) 0 0 = 2 * C2 * (Δ + s)⁻¹ := by
      rw [Matrix.mul_apply, Fin.sum_univ_four]
      simp only [Ainv, Matrix.mul_diagonal, Matrix.conjTranspose_apply, star_trivial,
        hB0, hB1, hB2, hB3]
      change (-cx) * (Δ + s)⁻¹ * (-cx) + (-cx) * (Δ + s)⁻¹ * (-cx) +
        (-cy) * (Δ + s)⁻¹ * (-cy) + (-cy) * (Δ + s)⁻¹ * (-cy) =
        2 * (cx ^ 2 + cy ^ 2) * (Δ + s)⁻¹
      ring
    have hS00 : (D - Bᴴ * A⁻¹ * B) 0 0 = 4 * C2 ^ 2 / (Δ ^ 2 * (Δ + s)) := by
      rw [Matrix.sub_apply, hInvEq, hBAinvB]
      have hD00 : D 0 0 = s := rfl
      rw [hD00]
      have hΔNe : Δ ≠ 0 := ne_of_gt hΔPos
      have hNumNe : Δ ^ 2 + 2 * C2 ≠ 0 := by positivity
      have hSumEq : Δ + s = (Δ ^ 2 + 2 * C2) / Δ := by
        dsimp only [s]; field_simp [hΔNe]
      rw [hSumEq]
      dsimp only [s]
      field_simp [hΔNe, hNumNe]
      ring
    have hSPos : (D - Bᴴ * A⁻¹ * B).PosDef :=
      spl_posDef_fin1_real _ (by rw [hS00]; positivity)
    have hSubPD : (M.submatrix e e).PosDef := by
      rw [hSub]
      exact Vibe.Base.MathlibBridges.posDef_fromBlocks11 B D hA hSPos
    have hMPosDef : M.PosDef := by
      simpa only [Matrix.submatrix_submatrix, Equiv.self_comp_symm, Matrix.submatrix_id_id] using
        hSubPD.submatrix e.symm.injective
    have hNormPos : 0 < splMeson2dGroundVec Kx Ky J g_sq ⬝ᵥ splMeson2dGroundVec Kx Ky J g_sq := by
      simp only [dotProduct, Fin.sum_univ_five, splMeson2dGroundVec, Fin.val_zero, Fin.val_one,
        Fin.val_two, hVal3, hVal4]
      change 0 < splMeson2dR Kx Ky J g_sq * splMeson2dR Kx Ky J g_sq + cx * cx + cx * cx + cy * cy + cy * cy
      have hC2Eq : cx * cx + cy * cy = C2 := by dsimp only [cx, cy, C2, splMeson2dCSq]; ring
      nlinarith [sq_nonneg (splMeson2dR Kx Ky J g_sq)]
    have hVecNe : splMeson2dGroundVec Kx Ky J g_sq ≠ 0 := by
      intro hZ
      rw [hZ, dotProduct_zero] at hNormPos
      exact lt_irrefl 0 hNormPos
    have hRayPos := hMPosDef.dotProduct_mulVec_pos hVecNe
    simp only [star_trivial, M, Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec,
      dotProduct_add, dotProduct_smul, smul_eq_mul, hEig] at hRayPos
    have hLamGt : -s < splMeson2dGroundE Kx Ky J g_sq := by
      by_contra hNot
      have hLe : splMeson2dGroundE Kx Ky J g_sq + s ≤ 0 := by linarith
      have hProdLe :
          (splMeson2dGroundE Kx Ky J g_sq + s) *
            (splMeson2dGroundVec Kx Ky J g_sq ⬝ᵥ splMeson2dGroundVec Kx Ky J g_sq) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg hLe (le_of_lt hNormPos)
      rw [add_mul] at hProdLe
      linarith
    have hJEffEq : CanonicalLinkRuleAndAutonomousBell.claMesonJEff J g_sq = 4 * J ^ 2 / g_sq := by
      unfold CanonicalLinkRuleAndAutonomousBell.claMesonJEff
      field_simp [hGNe]; ring
    have hDispEq :
        -(2 * C2 / Δ) =
          -2 * CanonicalLinkRuleAndAutonomousBell.claMesonJEff J g_sq *
            (2 + Real.cos Kx + Real.cos Ky) := by
      have hCosX : Real.cos Kx = 2 * Real.cos (Kx / 2) ^ 2 - 1 := by
        have h := Real.cos_two_mul (Kx / 2)
        rw [show 2 * (Kx / 2) = Kx by ring] at h; exact h
      have hCosY : Real.cos Ky = 2 * Real.cos (Ky / 2) ^ 2 - 1 := by
        have h := Real.cos_two_mul (Ky / 2)
        rw [show 2 * (Ky / 2) = Ky by ring] at h; exact h
      rw [hJEffEq, hCosX, hCosY]
      dsimp only [C2, Δ, splMeson2dCSq, CanonicalLinkRuleAndAutonomousBell.claMesonCoupling]
      field_simp [hGNe]; ring
    exact ⟨hEig, hGapGt, hMPosDef, hLamGt, hLamLt, hJEffEq, hDispEq⟩
  · intro J ε hJ hε
    let G : ℝ := 1 + 48 * J ^ 2 / ε
    have hGPos : 0 < G := by dsimp only [G]; positivity
    refine ⟨G, hGPos, ?_⟩
    intro g_sq hgGt
    have hgPos : 0 < g_sq := lt_trans hGPos hgGt
    have hgGt1 : 1 < g_sq := by
      dsimp only [G] at hgGt
      have hqPos : 0 < 48 * J ^ 2 / ε := by positivity
      linarith
    have hgGtQ : 48 * J ^ 2 / ε < g_sq := by dsimp only [G] at hgGt; linarith
    have hG2Gt : 48 * J ^ 2 / ε < g_sq ^ 2 := by nlinarith
    have hFracLt : 48 * J ^ 2 / g_sq ^ 2 < ε := by
      have hG2Pos : 0 < g_sq ^ 2 := sq_pos_of_pos hgPos
      have hMul : 48 * J ^ 2 < g_sq ^ 2 * ε := (div_lt_iff₀ hε).mp hG2Gt
      rw [div_lt_iff₀ hG2Pos]; linarith
    have hLo := (hBoundBeam J g_sq hJ hgPos).2.2.1
    linarith
  · intro J hJ
    have hC2Beam : splMeson2dCSq (Real.pi / 2) 0 J = 6 * J ^ 2 := by
      unfold splMeson2dCSq
      rw [spl_coupling_pi_div_two_sq J, spl_coupling_zero_sq J]; ring
    have hSq : Real.sqrt ((0 / 2 : ℝ) ^ 2 + 8 * splMeson2dCSq (Real.pi / 2) 0 J) ^ 2 =
        48 * J ^ 2 := by
      rw [Real.sq_sqrt (by rw [hC2Beam]; positivity), hC2Beam]; ring
    unfold splMeson2dBoundProb splMeson2dR
    have hR2 :
        ((0 / 2 + Real.sqrt ((0 / 2 : ℝ) ^ 2 + 8 * splMeson2dCSq (Real.pi / 2) 0 J)) / 2) ^ 2 =
          12 * J ^ 2 := by
      linear_combination (1 / 4 : ℝ) * hSq
    rw [hR2, hC2Beam]
    have hJ2Ne : J ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hJ)
    field_simp [hJ2Ne]; ring
  · intro σ₀ J_eff t hσ hJ ht
    have hσNe : σ₀ ≠ 0 := ne_of_gt hσ
    have hJtPos : 0 < J_eff * t := mul_pos hJ ht
    have hJtNe : J_eff * t ≠ 0 := ne_of_gt hJtPos
    have hFPos : 0 < splFresnelNum σ₀ J_eff t := by unfold splFresnelNum; positivity
    have hScale :
        splFresnelSigmaSq σ₀ J_eff t = σ₀ ^ 2 * (1 + 1 / (splFresnelNum σ₀ J_eff t) ^ 2) := by
      unfold splFresnelSigmaSq splFresnelNum
      field_simp [hσNe, hJtNe]
    have hSigNonneg : 0 ≤ splFresnelSigmaSq σ₀ J_eff t := by
      unfold splFresnelSigmaSq; positivity
    have hSqrtSq : Real.sqrt (splFresnelSigmaSq σ₀ J_eff t) ^ 2 = splFresnelSigmaSq σ₀ J_eff t :=
      Real.sq_sqrt hSigNonneg
    have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    refine ⟨hScale, ?_, ?_⟩
    · constructor
      · intro hLe
        have hSqLe : splFresnelSigmaSq σ₀ J_eff t ≤ 2 * σ₀ ^ 2 := by
          have h1 : Real.sqrt (splFresnelSigmaSq σ₀ J_eff t) ^ 2 ≤ (Real.sqrt 2 * σ₀) ^ 2 := by
            have hLhsNonneg : 0 ≤ Real.sqrt (splFresnelSigmaSq σ₀ J_eff t) := Real.sqrt_nonneg _
            nlinarith
          have hRhs : (Real.sqrt 2 * σ₀) ^ 2 = 2 * σ₀ ^ 2 := by
            calc (Real.sqrt 2 * σ₀) ^ 2 = Real.sqrt 2 ^ 2 * σ₀ ^ 2 := by ring
              _ = 2 * σ₀ ^ 2 := by rw [hSqrt2Sq]
          linarith [hSqrtSq, h1, hRhs]
        rw [hScale] at hSqLe
        have hInvLe : 1 / (splFresnelNum σ₀ J_eff t) ^ 2 ≤ 1 := by
          have hσ2Pos : 0 < σ₀ ^ 2 := sq_pos_of_pos hσ
          nlinarith
        have hF2Ge : 1 ≤ (splFresnelNum σ₀ J_eff t) ^ 2 := by
          rwa [div_le_one (sq_pos_of_pos hFPos)] at hInvLe
        nlinarith
      · intro hFGe1
        have hF2Ge : 1 ≤ (splFresnelNum σ₀ J_eff t) ^ 2 := by nlinarith
        have hInvLe : 1 / (splFresnelNum σ₀ J_eff t) ^ 2 ≤ 1 :=
          (div_le_one (sq_pos_of_pos hFPos)).mpr hF2Ge
        have hSqLe : splFresnelSigmaSq σ₀ J_eff t ≤ (Real.sqrt 2 * σ₀) ^ 2 := by
          rw [hScale]
          have hRhs : (Real.sqrt 2 * σ₀) ^ 2 = 2 * σ₀ ^ 2 := by
            calc (Real.sqrt 2 * σ₀) ^ 2 = Real.sqrt 2 ^ 2 * σ₀ ^ 2 := by ring
              _ = 2 * σ₀ ^ 2 := by rw [hSqrt2Sq]
          rw [hRhs]
          nlinarith [sq_pos_of_pos hσ]
        have hRhsNonneg : 0 ≤ Real.sqrt 2 * σ₀ := by positivity
        nlinarith [hSqrtSq, Real.sqrt_nonneg (splFresnelSigmaSq σ₀ J_eff t), hRhsNonneg]
    · intro hFLt
      have hF2Lt : (splFresnelNum σ₀ J_eff t) ^ 2 < 1 / 4 := by nlinarith
      have hInvGt : 4 < 1 / (splFresnelNum σ₀ J_eff t) ^ 2 := by
        rw [lt_div_iff₀ (sq_pos_of_pos hFPos)]; linarith
      have hSqGt : (2 * σ₀) ^ 2 < splFresnelSigmaSq σ₀ J_eff t := by
        rw [hScale]
        nlinarith [sq_pos_of_pos hσ]
      have hRhsNonneg : 0 ≤ Real.sqrt (splFresnelSigmaSq σ₀ J_eff t) := Real.sqrt_nonneg _
      nlinarith [hSqrtSq, hRhsNonneg]

/-! ## Section 5: Open-Plane 2D Bell Violation vs Fraunhofer Diffraction & Isotropic Ceiling -/

/-- Headline Theorem 5 (Open-Plane 2D Wall-Free Unconditioned Bell Violation in the Fresnel
    Collimated Regime Contrasted with Fraunhofer Spreading and Isotropic `1/4` Dilution):
    1. **Fresnel-Collimated Open-2D Unconditioned Bell Violation:**
       - For EVERY `η, V_coh : ℝ` with `85 / 100 < η ≤ 1` and `95 / 100 < V_coh ≤ 1`:
         BOTH `2 < splDephasedChshZX η V_coh` AND `0 < splDephasedEberhardJ η V_coh (1 / 4)`.
       - At the open-plane 2D collimated operating point `η = 9 / 10, V_coh = 1`:
         `23 / 10 < splDephasedChshZX (9 / 10) 1`, `23 / 10 < splDephasedChshXY (9 / 10) 1`, AND
         `splDephasedEberhardJ (9 / 10) 1 (1 / 4) = 18 / 1000`.
       - Confinement-enabled open-plane 2D Bell witness: for any `J > 0` and open-plane spatial
         envelope arrival `88 / 100 < η_env ≤ 1`, there exists `G > 0` such that for ALL `g_sq > G`,
         the 2D bound meson `η = η_env * splMeson2dBoundProb (π / 2) 0 J g_sq` clears ALL THREE
         (`S_ZX > 2`, `S_XY > 2`, and `J(η, 1, 1/4) > 0`).
    2. **Fraunhofer Narrow-Aperture Diffraction Obstruction:**
       Whenever a 2D beam captured by aperture width `W > 0` obeys
       `η ≤ W / (2 * √(splFresnelSigmaSq σ₀ J_eff t))` and narrow-aperture Fraunhofer spread
       `splFresnelNum σ₀ J_eff t < σ₀ / W`, then `η < 1 / 2`, which strictly obstructs ALL THREE
       (`S_ZX < 2`, `S_XY < 2`, and `J < 0` for all `0 ≤ V_coh ≤ 1, r > 0`).
    3. **Isotropic `k = (0, 0)` Open-2D `1/4` Dilution Ceiling & Unconfined `g^2 = 0` Control:**
       Any isotropic `k = (0, 0)` wave on `D ≥ 2` obeys `η_iso ≤ 1 / (2 D) ≤ 1 / 4`, and any
       unconfined `g^2 = 0` 2D dimer obeys `P_bound = 1 / 2`, both strictly obstructing CHSH (`< 2`)
       and Eberhard (`< 0`). -/
theorem thm_spl_open_plane_2d_bell_violation_and_diffraction_obstruction :
    ((∀ η V_coh : ℝ, 85 / 100 < η → η ≤ 1 → 95 / 100 < V_coh → V_coh ≤ 1 →
        2 < splDephasedChshZX η V_coh ∧ 0 < splDephasedEberhardJ η V_coh (1 / 4)) ∧
      (23 / 10 < splDephasedChshZX (9 / 10) 1 ∧
        23 / 10 < splDephasedChshXY (9 / 10) 1 ∧
        splDephasedEberhardJ (9 / 10) 1 (1 / 4) = 18 / 1000) ∧
      (∀ J η_env : ℝ, 0 < J → 88 / 100 < η_env → η_env ≤ 1 →
        ∃ G : ℝ, 0 < G ∧ ∀ g_sq : ℝ, G < g_sq →
          let η := η_env * splMeson2dBoundProb (Real.pi / 2) 0 J g_sq
          2 < splDephasedChshZX η 1 ∧
          2 < splDephasedChshXY η 1 ∧
          0 < splDephasedEberhardJ η 1 (1 / 4))) ∧
    (∀ σ₀ J_eff t W η V_coh : ℝ,
      0 < σ₀ → 0 < J_eff → 0 < t → 0 < W → 0 < η → 0 ≤ V_coh → V_coh ≤ 1 →
      η ≤ W / (2 * Real.sqrt (splFresnelSigmaSq σ₀ J_eff t)) →
      splFresnelNum σ₀ J_eff t < σ₀ / W →
      η < 1 / 2 ∧
      splDephasedChshZX η V_coh < 2 ∧
      splDephasedChshXY η V_coh < 2 ∧
      ∀ r : ℝ, 0 < r → splDephasedEberhardJ η V_coh r < 0) ∧
    ((∀ (D : ℕ) (η_iso V_coh : ℝ), 2 ≤ D → 0 < η_iso → η_iso ≤ 1 / (2 * (D : ℝ)) →
        0 ≤ V_coh → V_coh ≤ 1 →
        splDephasedChshZX η_iso V_coh < 2 ∧
        splDephasedChshXY η_iso V_coh < 2 ∧
        ∀ r : ℝ, 0 < r → splDephasedEberhardJ η_iso V_coh r < 0) ∧
      (∀ J η_env V_coh : ℝ, 0 < J → 0 < η_env → η_env ≤ 1 → 0 ≤ V_coh → V_coh ≤ 1 →
        let η_unconf := η_env * splMeson2dBoundProb (Real.pi / 2) 0 J 0
        η_unconf ≤ 1 / 2 ∧
        splDephasedChshZX η_unconf V_coh < 2 ∧
        splDephasedChshXY η_unconf V_coh < 2 ∧
        ∀ r : ℝ, 0 < r → splDephasedEberhardJ η_unconf V_coh r < 0)) := by
  have hSqrt2Gt : (14142 / 10000 : ℝ) < Real.sqrt 2 :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hChshXYEq : ∀ η V_coh : ℝ,
      splDephasedChshXY η V_coh = 2 * Real.sqrt 2 * V_coh * η ^ 2 + 2 * (1 - η) ^ 2 :=
    spl_dephased_chshXY_formula
  have hObstructHalf : ∀ η V_coh : ℝ, 0 < η → η ≤ 1 / 2 → 0 ≤ V_coh → V_coh ≤ 1 →
      splDephasedChshZX η V_coh < 2 ∧
      splDephasedChshXY η V_coh < 2 ∧
      ∀ r : ℝ, 0 < r → splDephasedEberhardJ η V_coh r < 0 := by
    intro η V_coh hηPos hηHalf hV0 hV1
    refine ⟨?_, ?_, ?_⟩
    · rw [spl_dephased_chshZX_formula η V_coh]
      have h1 : Real.sqrt 2 * (1 + V_coh) * η ^ 2 ≤ 2 * Real.sqrt 2 * η ^ 2 := by
        have hEq : 2 * Real.sqrt 2 * η ^ 2 - Real.sqrt 2 * (1 + V_coh) * η ^ 2 =
            Real.sqrt 2 * (1 - V_coh) * η ^ 2 := by ring
        have hNonneg : 0 ≤ Real.sqrt 2 * (1 - V_coh) * η ^ 2 := by
          have hS : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
          have hV : 0 ≤ 1 - V_coh := by linarith
          positivity
        linarith
      have h2 : 2 * Real.sqrt 2 * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          2 * η * ((Real.sqrt 2 + 1) * η - 2) := by ring
      have h3 : (Real.sqrt 2 + 1) * η - 2 < 0 := by nlinarith
      nlinarith
    · rw [hChshXYEq η V_coh]
      have h1 : 2 * Real.sqrt 2 * V_coh * η ^ 2 ≤ 2 * Real.sqrt 2 * η ^ 2 := by
        have hEq : 2 * Real.sqrt 2 * η ^ 2 - 2 * Real.sqrt 2 * V_coh * η ^ 2 =
            2 * Real.sqrt 2 * (1 - V_coh) * η ^ 2 := by ring
        have hNonneg : 0 ≤ 2 * Real.sqrt 2 * (1 - V_coh) * η ^ 2 := by
          have hS : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
          have hV : 0 ≤ 1 - V_coh := by linarith
          positivity
        linarith
      have h2 : 2 * Real.sqrt 2 * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          2 * η * ((Real.sqrt 2 + 1) * η - 2) := by ring
      have h3 : (Real.sqrt 2 + 1) * η - 2 < 0 := by nlinarith
      nlinarith
    · intro r hr
      rw [(spl_dephased_eberhard_formulas η V_coh r hr).2]
      have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
      have h1rPos : 0 < 1 + r := by linarith
      have hNonneg : 0 ≤ 2 * η * (1 - V_coh) / (1 + r) := by
        apply div_nonneg <;> nlinarith
      have hNeg : η * (3 + r) - 2 * (1 + r) < 0 := by nlinarith
      exact mul_neg_of_pos_of_neg hPrePos (by linarith)
  refine ⟨⟨?_, ?_, ?_⟩, ?_, ⟨?_, ?_⟩⟩
  · intro η V_coh hηLo hηHi hVLo hVHi
    constructor
    · rw [spl_dephased_chshZX_formula η V_coh]
      have hA : (14142 / 10000 : ℝ) * (1 + 95 / 100) < Real.sqrt 2 * (1 + V_coh) := by nlinarith
      have hFac :
          (14142 / 10000 : ℝ) * (1 + 95 / 100) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
            η * ((475769 / 100000 : ℝ) * η - 4) := by ring
      have hLin : 0 < (475769 / 100000 : ℝ) * η - 4 := by linarith
      have hQuad : 2 < (14142 / 10000 : ℝ) * (1 + 95 / 100) * η ^ 2 + 2 * (1 - η) ^ 2 := by
        nlinarith
      nlinarith [sq_pos_of_pos (by linarith : 0 < η)]
    · rw [(spl_dephased_eberhard_formulas η V_coh (1 / 4) (by norm_num)).2]
      have hPrePos : 0 < (1 / 4 : ℝ) ^ 2 * η / ((1 + (1 / 4 : ℝ) ^ 2) * (1 + 1 / 4)) := by
        positivity
      have hInner :
          0 < η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - V_coh) / (1 + 1 / 4) := by
        have hRew :
            η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - V_coh) / (1 + 1 / 4) =
              (13 / 4 : ℝ) * η - 5 / 2 - (8 / 5 : ℝ) * η * (1 - V_coh) := by ring
        rw [hRew]
        nlinarith
      exact mul_pos hPrePos hInner
  · refine ⟨?_, ?_, ?_⟩
    · rw [spl_dephased_chshZX_formula (9 / 10) 1]; nlinarith
    · rw [hChshXYEq (9 / 10) 1]; nlinarith
    · rw [(spl_dephased_eberhard_formulas (9 / 10) 1 (1 / 4) (by norm_num)).2]; norm_num
  · intro J η_env hJ hηLo hηLe1
    have hηPos : 0 < η_env := by linarith
    let ε : ℝ := (η_env - 85 / 100) / η_env
    have hεPos : 0 < ε := div_pos (by linarith) hηPos
    obtain ⟨G, hGPos, hLim⟩ :=
      thm_spl_2d_bound_meson_sylvester_gap_and_collimation_fresnel_bound.2.1.2.1 J ε hJ hεPos
    refine ⟨G, hGPos, ?_⟩
    intro g_sq hgGt
    have hgPos : 0 < g_sq := lt_trans hGPos hgGt
    have hPB := hLim g_sq hgGt
    have hPBLt1 : splMeson2dBoundProb (Real.pi / 2) 0 J g_sq < 1 :=
      (thm_spl_2d_bound_meson_sylvester_gap_and_collimation_fresnel_bound.2.1.1 J g_sq hJ hgPos).2.2.2
    set η : ℝ := η_env * splMeson2dBoundProb (Real.pi / 2) 0 J g_sq
    have hηGt85 : 85 / 100 < η := by
      have hMul : η_env * (1 - ε) < η := mul_lt_mul_of_pos_left hPB hηPos
      have hCancel : η_env * (1 - ε) = 85 / 100 := by
        dsimp only [ε]; field_simp [ne_of_gt hηPos]; ring
      linarith
    have hηLe : η ≤ 1 := by nlinarith
    refine ⟨?_, ?_, ?_⟩
    · rw [spl_dephased_chshZX_formula η 1]
      have hQuad : 2 * (14142 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 > 2 := by
        have hFac :
            2 * (14142 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
              2 * η * (((14142 / 10000 : ℝ) + 1) * η - 2) := by ring
        nlinarith
      nlinarith [sq_pos_of_pos (by linarith : 0 < η)]
    · rw [hChshXYEq η 1]
      have hQuad : 2 * (14142 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 > 2 := by
        have hFac :
            2 * (14142 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
              2 * η * (((14142 / 10000 : ℝ) + 1) * η - 2) := by ring
        nlinarith
      nlinarith [sq_pos_of_pos (by linarith : 0 < η)]
    · rw [(spl_dephased_eberhard_formulas η 1 (1 / 4) (by norm_num)).2]
      have hPrePos : 0 < (1 / 4 : ℝ) ^ 2 * η / ((1 + (1 / 4 : ℝ) ^ 2) * (1 + 1 / 4)) := by
        positivity
      have hInner :
          0 < η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - 1) / (1 + 1 / 4) := by
        have hRew :
            η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - 1) / (1 + 1 / 4) =
              (13 / 4 : ℝ) * η - 5 / 2 := by ring
        rw [hRew]
        linarith
      exact mul_pos hPrePos hInner
  · intro σ₀ J_eff t W η V_coh hσ hJ ht hW hηPos hV0 hV1 hηCap hFLt
    have hJtPos : 0 < J_eff * t := mul_pos hJ ht
    have hWGt : W < J_eff * t / σ₀ := by
      unfold splFresnelNum at hFLt
      have h1 : σ₀ ^ 2 * W < σ₀ * (J_eff * t) := by
        have hMul := (div_lt_div_iff₀ hJtPos hW).mp hFLt
        linarith
      rw [lt_div_iff₀ hσ]; nlinarith
    have hSigSqGt : W ^ 2 < splFresnelSigmaSq σ₀ J_eff t := by
      unfold splFresnelSigmaSq
      nlinarith [sq_pos_of_pos hσ]
    have hSigGtW : W < Real.sqrt (splFresnelSigmaSq σ₀ J_eff t) :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by unfold splFresnelSigmaSq; positivity) hSigSqGt
    have hSigPos : 0 < Real.sqrt (splFresnelSigmaSq σ₀ J_eff t) := lt_trans hW hSigGtW
    have hFracLt : W / (2 * Real.sqrt (splFresnelSigmaSq σ₀ J_eff t)) < 1 / 2 := by
      rw [div_lt_div_iff₀ (by positivity) (by norm_num : (0 : ℝ) < 2)]
      linarith
    have hηLtHalf : η < 1 / 2 := lt_of_le_of_lt hηCap hFracLt
    have hObs := hObstructHalf η V_coh hηPos (le_of_lt hηLtHalf) hV0 hV1
    exact ⟨hηLtHalf, hObs.1, hObs.2.1, hObs.2.2⟩
  · intro D η_iso V_coh hD hηPos hηLe hV0 hV1
    have hDGe : (2 : ℝ) ≤ (D : ℝ) := by exact_mod_cast hD
    have hDPos : (0 : ℝ) < 2 * (D : ℝ) := by linarith
    have hLeQuarter : η_iso ≤ 1 / 4 := by
      have h1 : 1 / (2 * (D : ℝ)) ≤ 1 / 4 := by
        rw [div_le_div_iff₀ hDPos (by norm_num : (0 : ℝ) < 4)]; linarith
      exact le_trans hηLe h1
    exact hObstructHalf η_iso V_coh hηPos (by linarith) hV0 hV1
  · intro J η_env V_coh hJ hηPos hηLe1 hV0 hV1
    have hPB0 : splMeson2dBoundProb (Real.pi / 2) 0 J 0 = 1 / 2 :=
      thm_spl_2d_bound_meson_sylvester_gap_and_collimation_fresnel_bound.2.1.2.2 J hJ
    dsimp only
    rw [hPB0]
    have hPos : 0 < η_env * (1 / 2) := by linarith
    have hHalf : η_env * (1 / 2) ≤ 1 / 2 := by linarith
    have hObs := hObstructHalf (η_env * (1 / 2)) V_coh hPos hHalf hV0 hV1
    exact ⟨hHalf, hObs.1, hObs.2.1, hObs.2.2⟩

/-! ## Section 6: Honest Tier-C Boundary (Continuum 3+1D `SU(3)` QCD, Bare `U`, & Open 3D/4D Beams) -/

/-- Headline Theorem 6 (Honest Tier-C Separation: Continuum 3+1D `L^2(SU(3))` QCD, Unmodified
    0-Link Bare-`U` Obstruction, and Multi-Axis Open 3D/4D Beam Spreading Boundary):
    1. **Continuum 3+1D `L^2(SU(3))` QCD Boundary (Bridged to `DynamicalGauge3D4DSU3`):**
       Continuum `L^2(SU(3))` carries unbounded quadratic Casimir `C_2(p, 0)` and irrep register
       dimension `(dim(p, 0))^2` exceeding every finite link register (`GF(3)`, `Q_8`, `Δ(27)`).
    2. **Unmodified 0-Link Bare-`U` Obstruction (Bridged to `DynamicalQECAndGaugeClosure`):**
       Occupancy `k ≥ 3` freezes `M_pair`, all `216` line-species parities `ℤ_2^{216}` stay
       conserved for all `t : ℕ`, single-particle transverse transport vanishes, and `η = 1/16`
       fails both CHSH and Eberhard.
    3. **Open 3D / 4D Multi-Axis Transverse Beam Boundary:**
       - Isotropic dilution deepens to `1 / (2 D) = 1/6 < 2/3` in `D = 3` and `1/8 < 2/3` in `D = 4`.
       - In `D ≥ 3` open space, `D - 1` independent transverse axes diffract simultaneously: when
         the Fresnel number obeys `F ≤ 1`, each transverse axis widens by `≥ √2` so the
         `(D - 1)`-dimensional transverse peak cross-section dilutes by
         `1 / (1 + 1 / F^2) ^ (D - 1) ≤ (1 / 2) ^ (D - 1)` (`≤ 1/4` in `D = 3`, `≤ 1/8` in
         `D = 4`), requiring `D - 1` simultaneous transverse collimation conditions (`F_j ≥ 1`)
         beyond the 2D single-transverse-axis `5`-relative-state regime. In the Tier-B engine,
         the unrestricted `7 x 7` (`2,401`-dim) 2-body validation tests a static on-site initial
         pair `|(3,3),(3,3)⟩` under a Manhattan confining potential (distinct from the moving
         `5`-relative-state `k_x = π/2` open-2D beam), and the unconfined `g^2 = 0` `5`-state
         ground band carries exact group velocity `J / √3` evaluated at nominal free-band transit
         time `t_pred = 4.0`. -/
-- [helper] Demoted from headline ledger: pure cross-module re-export boundary summary.
theorem thm_spl_tier_c_continuum_qcd_and_3d_open_beam_boundary :
    ((∀ M : ℝ, ∃ p : ℕ, M < DynamicalGauge3D4DSU3.g34Su3Casimir p 0) ∧
      (∀ dLink : ℕ, ∃ p : ℕ, dLink < (DynamicalGauge3D4DSU3.g34Su3IrrepDim p 0) ^ 2) ∧
      (∀ d : ℕ, d ∣ 27 → d ^ 2 ≤ 27 - Fintype.card (Fin 3 × Fin 3) → d ≤ 3) ∧
      (∀ d : ℕ, d ∣ 8 → d ^ 2 ≤ 8 - 4 → d = 1 ∨ d = 2)) ∧
    ((∀ d : FullDock, 3 ≤ DynamicalQECAndGaugeClosure.dqgDockOccupancy d →
        isSoleIdentPairDock d = false) ∧
      (∀ (χ : ChiralInvariant9) (ψ : FockVec NinthLoc6 HoneycombConfig9)
        (l : Fin 12) (s : Sign) (r : Fin 9) (b : Bool),
        InObsSector9 (lineSpeciesParity9 l s r) b ψ →
        ∀ t : ℕ, InObsSector9 (lineSpeciesParity9 l s r) b (iter (fockBeat9 χ) t ψ)) ∧
      (Fintype.card (Fin 12) * 2 * Fintype.card (Fin 9) = 216) ∧
      (∀ (χ : ChiralInvariant) (l₀ : Fin 12) (τ : Sign) (r : Bool) (c₀ : HoneycombConfig),
        univLineToneRoleParity l₀ τ r c₀ = true →
        ∀ (t : ℕ) (c : HoneycombConfig),
          univLineToneRoleCount l₀ τ r c = 0 →
          iter (fockBeat χ) t (ket (R := NinthLoc6) c₀) c = NinthLoc6.zero) ∧
      UnifiedLinkBeatAndBellTransport.ulbChshUncond (1 / 16) 1 < 2 ∧
      (∀ r : ℝ, 0 < r → UnifiedLinkBeatAndBellTransport.ulbEberhardJ (1 / 16) r < 0)) ∧
    ((1 / (2 * (3 : ℝ)) = 1 / 6 ∧ (1 / 6 : ℝ) < 2 / 3) ∧
      (1 / (2 * (4 : ℝ)) = 1 / 8 ∧ (1 / 8 : ℝ) < 2 / 3) ∧
      (∀ (D : ℕ) (F : ℝ), 1 ≤ D → 0 < F → F ≤ 1 →
        1 / (1 + 1 / F ^ 2) ^ (D - 1) ≤ (1 / 2 : ℝ) ^ (D - 1)) ∧
      ((1 / 2 : ℝ) ^ (3 - 1) = 1 / 4 ∧ (1 / 2 : ℝ) ^ (4 - 1) = 1 / 8)) := by
  rcases DynamicalQECAndGaugeClosure.thm_dqg_k_ge_3_and_finite_density_bare_u_obstruction with
    ⟨⟨hOcc3, _, _, _⟩, ⟨_, _, hPar216, _, hCard216⟩, ⟨_, _, hZeroTrans⟩⟩
  rcases DynamicalGauge3D4DSU3.thm_g34_tier_c_continuum_su3_boundary with
    ⟨_, ⟨hUnbCas, hUnbDim⟩, ⟨_, _, _, hD27Cap⟩, ⟨_, _, hQ8Cap, _⟩⟩
  rcases UnifiedLinkBeatAndBellTransport.thm_ulb_unconditioned_chsh_eberhard_garg_mermin with
    ⟨_, _, _, _, ⟨hBareChsh, hBareEb⟩⟩
  refine ⟨⟨hUnbCas, hUnbDim, hD27Cap, hQ8Cap⟩,
    ⟨hOcc3, hPar216, hCard216, hZeroTrans, hBareChsh, hBareEb⟩,
    ⟨⟨by norm_num, by norm_num⟩, ⟨by norm_num, by norm_num⟩, ?_, ⟨by norm_num, by norm_num⟩⟩⟩
  intro D F _hD hFPos hFLe1
  have hF2Le1 : F ^ 2 ≤ 1 := by nlinarith
  have hInvGe1 : 1 ≤ 1 / F ^ 2 := by
    rw [le_div_iff₀ (sq_pos_of_pos hFPos)]; linarith
  have hBaseGe2 : (2 : ℝ) ≤ 1 + 1 / F ^ 2 := by linarith
  have hPowGe : (2 : ℝ) ^ (D - 1) ≤ (1 + 1 / F ^ 2) ^ (D - 1) :=
    pow_le_pow_left₀ (by norm_num) hBaseGe2 (D - 1)
  have hPow2Pos : (0 : ℝ) < (2 : ℝ) ^ (D - 1) := by positivity
  have hPowDenPos : (0 : ℝ) < (1 + 1 / F ^ 2) ^ (D - 1) := lt_of_lt_of_le hPow2Pos hPowGe
  have hEq : (1 / 2 : ℝ) ^ (D - 1) = 1 / (2 : ℝ) ^ (D - 1) := by
    rw [div_pow, one_pow]
  rw [hEq, div_le_div_iff₀ hPowDenPos hPow2Pos]
  linarith

end SpinEntangledOpenPlaneBellAndLocalPlaqQCA
end Vibe
