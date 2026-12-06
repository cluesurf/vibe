import Vibe.Base.Q8
import Vibe.Base.LinearAlgebra
import Vibe.Base.RealAnalysis
import Vibe.Base.MathlibBridges
import Vibe.Fock.Ring
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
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
# Vibe Theory: Genuine 3D Cubic Local Weight-4 Plaquette Gauge QCA and Wall-Free Open-Space 3D Collimated Bell Transport

Scope: Exact 3D cubic 6-face Bianchi and weight-4 plaquette commutation, local Gauss and light-cone witnesses, 7-state meson binding, Fresnel transverse aperture bounds, and Z[zeta_9] 3D brickwork reversibility.
Does not prove: Emergence of 3D gauge links from zero-link bare U or macroscopic room-temperature loophole-free Bell experiments.

Plain (non-`module`) Lean `4.35.0` + Mathlib `v4.35.0` formal verification module built on shared
`Vibe.Base.{Q8, LinearAlgebra, RealAnalysis, MathlibBridges}` and `Vibe.Fock.Ring`. Establishes
six machine-checked headline theorems governing genuine 3D cubic local weight-4 plaquette
brickwork dynamical gauge QCAs (`GF(3)` and non-Abelian `Q_8 < SU(2)`) and wall-free open-space
3D Fresnel-collimated composite-meson Bell transport with dynamical spin dephasing:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_cube_six_face_bianchi_and_plaquette_commutation`**:
     On the 3D closed unit cube `Q_3` (`2 x 2 x 2`: 8 vertices, 12 edges, 6 square weight-4
     plaquettes across `xy`, `yz`, `zx`), proves the exact integer and `ZMod 3` 6-face Bianchi
     identity `∑ f : Fin 6, B_f = 0` contrasted against an explicit open-5-face nonzero defect,
     proves exact non-Abelian `Q_8 < SU(2)` 6-face path-ordered Bianchi closure `B_0 ... B_5 = 1`,
     local 8-vertex `Q_8` Wilson-trace invariance, `‖[mat i, mat j]‖_F^2 = 8`, mis-ordered and
     broken-5-face negative controls (`= -I_2 ≠ +I_2`), and exact unitarity and opposite-face
     commutation `[U_{f0}, U_{f3}] = [U_{f4}, U_{f1}] = [U_{f2}, U_{f5}] = 0` of `U_3D` on the
     531,441-dimensional `GF(3)` edge Hilbert space `Cube1State`.
  2. **`Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_local_gauss_and_spatial_lightcone_witness`**:
     Proves exact all-8-vertex 3D local Gauss commutation `[U_3D, G_v] = 0` on `Cube1State` AND
     constructs the 3D 2-cube brick `Cube2State` (`3 x 2 x 2`: 12 vertices, 20 edges, 11 weight-4
     plaquettes, `3^20 = 3,486,784,401` states) with disjoint separated faces `P_left` (`x = 0`)
     and `P_right` (`x = 2`): proves exact unitarity, exact all-12-vertex local Gauss commutation,
     strict outside-cone vanishing `[(U_brick g_sq β)ᴴ E_8 U_brick g_sq β, E_10] = 0` for all
     `(g_sq, β)` at separated `P_right` edge `E_10`, AND an explicit non-commuting inside-cone
     matrix witness `[(U_brick 0 (π/2))ᴴ E_8 U_brick 0 (π/2), E_9] ≠ 0` at adjacent `E_mid = E_9`.
  3. **`Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_seven_state_meson_3d_dispersion_and_binding`**:
     Constructs the exact 7-relative-state 3D confining meson Hamiltonian `g3dMeson3dRelH` on
     `{|0⟩, |X+⟩, |X-⟩, |Y+⟩, |Y-⟩, |Z+⟩, |Z-⟩}`: proves the exact ground eigenpair
     `H_3D *ᵥ v_0 = E_0 • v_0`, strict positive binding energy
     `Δ_3D = (√(Δ^2 + 4 c^2) - Δ)/2 > 0` and excitation gap `Δ - E_0 > Δ > 0`, genuine Mathlib
     `Matrix.PosDef` certification via `Vibe.Base.MathlibBridges.posDef_fromBlocks11`, exact
     isotropic 3D Schur hopping `J_eff_schur = 4 J^2 / g^2` and dispersion
     `-2 J_eff_schur (3 + cos Kx + cos Ky + cos Kz)`, exact `K = (π/2, 0, 0)` coupling
     `c^2 = 20 J^2`, quantitative bound-fraction lower bound `1 - c^2 / Δ^2 < P_bound < 1`, and
     unconfined `g^2 = 0` control `P_bound = 1/2`.
  4. **`Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_fresnel_transverse_spread_and_aperture_bound`**:
     Proves the exact 2D transverse `(y, z)` Fresnel diffraction width identities
     `σ_j(t)^2 = σ_j0^2 + (J_eff t / σ_j0)^2 = σ_j0^2 (1 + F_j^{-2})`, collimation equivalence
     `√(σ_j(t)^2) ≤ √2 σ_j0 ↔ F_j ≥ 1`, 3D cross-sectional area collimation vs Fraunhofer blowup,
     and the constructive 3D transverse box/cylindrical aperture concentration inequality
     `1 - (Var_y / R_y^2 + Var_z / R_z^2) ≤ P(|Y| < R_y ∧ |Z| < R_z)`.
  5. **`Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_spin_entangled_chsh_and_eberhard_threshold`**:
     Constructs the explicit `9 x 9` partial-trace dephased bipartite Bell and Eberhard density
     matrices and complex equatorial `3 x 3` observable `g3dObs3XY`: proves unit trace, symmetry,
     Hermiticity, involutivity, exact no-signaling `Tr((O_A(a) ⊗ I_3) ρ) = 1 - η`, exact `9 x 9`
     complex-trace formulas for `S_ZX`, `S_XY`, and `J`, positive 3D collimated Bell clearance
     (`V = 1, η > 0.85 → S_ZX > 2, S_XY > 2, J > 0`), and dynamical spin-dephasing collapse
     (`V ≤ 0.3 → S_XY < 2, S_ZX < 2, J < 0` for all `0 < η ≤ 1`).
  6. **`Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_zeta9_3d_brickwork_reversibility_and_isotropic_dilution`**:
     Over `Vibe.Fock.Ring.NinthLoc6 = ℤ[ζ_9][1/6]`, proves exact two-sided reversibility, exact
     cyclotomic norm preservation, and all-8-vertex Gauss invariance of the 3D cube `Q_3` local
     plaquette brickwork beat `g3dCycU3d` with explicit non-Eisenstein `ζ_9^5` witness, AND proves
     the exact 3D 6-direction isotropic dilution ceiling (`η_iso ≤ 1/6 < 2/3 → S_ZX < 2, S_XY < 2,
     J < 0` for all `0 ≤ V ≤ 1, r > 0`).

- **Tier B (Zero-Dependency Zero-PRNG Rust Engine):**
  `code/compute/physics/open3d-gauge-bell-qca-rust/` verifying the 3D `GF(3)` cube (`531,441` full
  / `243` physical), `3 x 2 x 2` brick (`3^20` full) spatial light cone, `32,768`-dim `Q_8 < SU(2)`
  maximal-tree 3D gauge QCA, exact arbitrary-precision `BigInt` `ℤ[ζ_9][1/6]` 6+6 beat reversal,
  wall-free open-space `13 x 15 x 15` (`20,475`-dim) 7-relative-state 3D collimated meson Bell
  transport with live spin dephasing, unrestricted `5 x 5 x 5` (`15,625`-dim) 2-body binding, and
  four sharp 3D negative controls.
- **Tier C (Explicit Open Boundary):**
  Continuum 3+1D `L^2(SU(3))` QCD hadron scattering, multi-meson scattering beyond the 7-state
  strong-coupling sector, 4D `{3,4,3,4}` open-bulk Bell transport, and unmodified 0-link bare `U`.
-/

set_option autoImplicit false

namespace Vibe
namespace Open3DGaugeQCAAndCollimatedBell

open scoped Matrix

/-! ## Section 1: 3D Unit Cube `Q_3` (`2 x 2 x 2`) Bianchi, `Q_8 < SU(2)` Closure & `GF(3)` QCA -/

/-- Exact 12-edge `GF(3)` basis state on the 3D unit cube `Q_3` (`dim = 3^12 = 531,441`).
    Vertices `v = x + 2 y + 4 z ∈ {0..7}` and oriented edges:
    `e0: 0→1, e1: 1→3, e2: 2→3, e3: 0→2, e4: 0→4, e5: 1→5, e6: 2→6, e7: 3→7,
     e8: 4→5, e9: 5→7, e10: 6→7, e11: 4→6`. -/
structure Cube1State where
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
  e10 : ZMod 3
  e11 : ZMod 3
  deriving DecidableEq

private def cube1StateEquiv :
    Cube1State ≃
      ((ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3)) ×
      ((ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3)) ×
      ((ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3)) where
  toFun s := (((s.e0, s.e1), (s.e2, s.e3)), ((s.e4, s.e5), (s.e6, s.e7)), ((s.e8, s.e9), (s.e10, s.e11)))
  invFun x :=
    ⟨x.1.1.1, x.1.1.2, x.1.2.1, x.1.2.2,
     x.2.1.1.1, x.2.1.1.2, x.2.1.2.1, x.2.1.2.2,
     x.2.2.1.1, x.2.2.1.2, x.2.2.2.1, x.2.2.2.2⟩
  left_inv s := by cases s; rfl
  right_inv x := by
    rcases x with ⟨⟨⟨_, _⟩, ⟨_, _⟩⟩, ⟨⟨_, _⟩, ⟨_, _⟩⟩, ⟨⟨_, _⟩, ⟨_, _⟩⟩⟩
    rfl

instance : Fintype Cube1State :=
  Fintype.ofEquiv _ cube1StateEquiv.symm

/-- Outward-oriented integer face flux `B_f(A)` on the 6 square faces of `Q_3`:
    `0 = xy bot, 1 = yz right, 2 = zx front, 3 = xy top, 4 = yz left, 5 = zx back`. -/
def g3dCubeFaceFluxZ (A : Fin 12 → ℤ) (f : Fin 6) : ℤ :=
  match f.val with
  | 0 => A ⟨3, by decide⟩ + A ⟨2, by decide⟩ - A ⟨1, by decide⟩ - A ⟨0, by decide⟩
  | 1 => A ⟨1, by decide⟩ + A ⟨7, by decide⟩ - A ⟨9, by decide⟩ - A ⟨5, by decide⟩
  | 2 => A ⟨0, by decide⟩ + A ⟨5, by decide⟩ - A ⟨8, by decide⟩ - A ⟨4, by decide⟩
  | 3 => A ⟨8, by decide⟩ + A ⟨9, by decide⟩ - A ⟨10, by decide⟩ - A ⟨11, by decide⟩
  | 4 => A ⟨4, by decide⟩ + A ⟨11, by decide⟩ - A ⟨6, by decide⟩ - A ⟨3, by decide⟩
  | _ => A ⟨6, by decide⟩ + A ⟨10, by decide⟩ - A ⟨7, by decide⟩ - A ⟨2, by decide⟩

/-- Outward-oriented `ZMod 3` face flux `B_f(A)` on the 6 square faces of `Q_3`. -/
def g3dCubeFaceFluxZ3 (A : Fin 12 → ZMod 3) (f : Fin 6) : ZMod 3 :=
  match f.val with
  | 0 => A ⟨3, by decide⟩ + A ⟨2, by decide⟩ - A ⟨1, by decide⟩ - A ⟨0, by decide⟩
  | 1 => A ⟨1, by decide⟩ + A ⟨7, by decide⟩ - A ⟨9, by decide⟩ - A ⟨5, by decide⟩
  | 2 => A ⟨0, by decide⟩ + A ⟨5, by decide⟩ - A ⟨8, by decide⟩ - A ⟨4, by decide⟩
  | 3 => A ⟨8, by decide⟩ + A ⟨9, by decide⟩ - A ⟨10, by decide⟩ - A ⟨11, by decide⟩
  | 4 => A ⟨4, by decide⟩ + A ⟨11, by decide⟩ - A ⟨6, by decide⟩ - A ⟨3, by decide⟩
  | _ => A ⟨6, by decide⟩ + A ⟨10, by decide⟩ - A ⟨7, by decide⟩ - A ⟨2, by decide⟩

/-- Source vertex of each of the 12 oriented edges of `Q_3`. -/
def g3dCubeSrc (e : Fin 12) : Fin 8 :=
  match e.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨1, by decide⟩
  | 2 => ⟨2, by decide⟩
  | 3 => ⟨0, by decide⟩
  | 4 => ⟨0, by decide⟩
  | 5 => ⟨1, by decide⟩
  | 6 => ⟨2, by decide⟩
  | 7 => ⟨3, by decide⟩
  | 8 => ⟨4, by decide⟩
  | 9 => ⟨5, by decide⟩
  | 10 => ⟨6, by decide⟩
  | _ => ⟨4, by decide⟩

/-- Target vertex of each of the 12 oriented edges of `Q_3`. -/
def g3dCubeDst (e : Fin 12) : Fin 8 :=
  match e.val with
  | 0 => ⟨1, by decide⟩
  | 1 => ⟨3, by decide⟩
  | 2 => ⟨3, by decide⟩
  | 3 => ⟨2, by decide⟩
  | 4 => ⟨4, by decide⟩
  | 5 => ⟨5, by decide⟩
  | 6 => ⟨6, by decide⟩
  | 7 => ⟨7, by decide⟩
  | 8 => ⟨5, by decide⟩
  | 9 => ⟨7, by decide⟩
  | 10 => ⟨7, by decide⟩
  | _ => ⟨6, by decide⟩

/-- Local `Q_8` gauge transformation of edge matrix `L e` on `Q_3`. -/
noncomputable def g3dCubeGaugeLink (g : Fin 8 → Fin 8)
    (L : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ) (e : Fin 12) : Matrix (Fin 2) (Fin 2) ℂ :=
  Vibe.Base.Q8.mat (g (g3dCubeSrc e)) * L e * (Vibe.Base.Q8.mat (g (g3dCubeDst e)))ᴴ

/-- Outward square face Wilson holonomies of `Q_3` over `SU(2)`. -/
noncomputable def g3dCubeFaceMat (L : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 6) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  match f.val with
  | 0 => L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * (L ⟨1, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ
  | 1 => L ⟨1, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ
  | 2 => L ⟨0, by decide⟩ * L ⟨5, by decide⟩ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ
  | 3 => L ⟨8, by decide⟩ * L ⟨9, by decide⟩ * (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ
  | 4 => L ⟨4, by decide⟩ * L ⟨11, by decide⟩ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ
  | _ => L ⟨6, by decide⟩ * L ⟨10, by decide⟩ * (L ⟨7, by decide⟩)ᴴ * (L ⟨2, by decide⟩)ᴴ

/-- Parallel-transported square face holonomies of `Q_3`, all based at vertex `0`. -/
noncomputable def g3dCubeBasedFaceMat (L : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 6) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  match f.val with
  | 0 => g3dCubeFaceMat L ⟨0, by decide⟩
  | 1 => L ⟨0, by decide⟩ * g3dCubeFaceMat L ⟨1, by decide⟩ * (L ⟨0, by decide⟩)ᴴ
  | 2 => g3dCubeFaceMat L ⟨2, by decide⟩
  | 3 => L ⟨4, by decide⟩ * g3dCubeFaceMat L ⟨3, by decide⟩ * (L ⟨4, by decide⟩)ᴴ
  | 4 => g3dCubeFaceMat L ⟨4, by decide⟩
  | _ => L ⟨3, by decide⟩ * g3dCubeFaceMat L ⟨5, by decide⟩ * (L ⟨3, by decide⟩)ᴴ

/-- Lift of `U : Fin 12 → Fin 8` (`Q_8`) to `SU(2)` link matrices. -/
noncomputable def g3dCubeQ8Links (U : Fin 12 → Fin 8) (e : Fin 12) : Matrix (Fin 2) (Fin 2) ℂ :=
  Vibe.Base.Q8.mat (U e)

/-- Non-Abelian `Q_8` mis-ordering control link assignment (`e7 = +i, e8 = +j, e10 = +k`). -/
def g3dCubeQ8MisorderCtrl (e : Fin 12) : Fin 8 :=
  match e.val with
  | 7 => ⟨2, by decide⟩
  | 8 => ⟨4, by decide⟩
  | 10 => ⟨6, by decide⟩
  | _ => ⟨0, by decide⟩

/-- Non-Abelian `Q_8` broken-5-face control link assignment (`e2 = -1`, all other 11 links `+1`). -/
def g3dCubeQ8Broken5Ctrl (e : Fin 12) : Fin 8 :=
  if e.val = 2 then ⟨1, by decide⟩ else ⟨0, by decide⟩

/-- Exact `ZMod 3` local Gauss-law eigenvalue at vertex `v : Fin 8` on `Cube1State`. -/
def g3dCube1GaussZ3 (v : Fin 8) (s : Cube1State) : ZMod 3 :=
  match v.val with
  | 0 => s.e0 + s.e3 + s.e4
  | 1 => s.e1 + s.e5 - s.e0
  | 2 => s.e2 + s.e6 - s.e3
  | 3 => s.e7 - s.e1 - s.e2
  | 4 => s.e8 + s.e11 - s.e4
  | 5 => s.e9 - s.e5 - s.e8
  | 6 => s.e10 - s.e6 - s.e11
  | _ => -s.e7 - s.e9 - s.e10

/-- Local weight-4 plaquette shift `P_f` on `Cube1State` (`f : Fin 6`). -/
def g3dCube1PlaqShift (f : Fin 6) (s : Cube1State) : Cube1State :=
  match f.val with
  | 0 => ⟨s.e0 - 1, s.e1 - 1, s.e2 + 1, s.e3 + 1, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9, s.e10, s.e11⟩
  | 1 => ⟨s.e0, s.e1 + 1, s.e2, s.e3, s.e4, s.e5 - 1, s.e6, s.e7 + 1, s.e8, s.e9 - 1, s.e10, s.e11⟩
  | 2 => ⟨s.e0 + 1, s.e1, s.e2, s.e3, s.e4 - 1, s.e5 + 1, s.e6, s.e7, s.e8 - 1, s.e9, s.e10, s.e11⟩
  | 3 => ⟨s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8 + 1, s.e9 + 1, s.e10 - 1, s.e11 - 1⟩
  | 4 => ⟨s.e0, s.e1, s.e2, s.e3 - 1, s.e4 + 1, s.e5, s.e6 - 1, s.e7, s.e8, s.e9, s.e10, s.e11 + 1⟩
  | _ => ⟨s.e0, s.e1, s.e2 - 1, s.e3, s.e4, s.e5, s.e6 + 1, s.e7 - 1, s.e8, s.e9, s.e10 + 1, s.e11⟩

/-- Inverse local weight-4 plaquette shift `P_f⁻¹` on `Cube1State` (`f : Fin 6`). -/
def g3dCube1PlaqShiftInv (f : Fin 6) (s : Cube1State) : Cube1State :=
  match f.val with
  | 0 => ⟨s.e0 + 1, s.e1 + 1, s.e2 - 1, s.e3 - 1, s.e4, s.e5, s.e6, s.e7, s.e8, s.e9, s.e10, s.e11⟩
  | 1 => ⟨s.e0, s.e1 - 1, s.e2, s.e3, s.e4, s.e5 + 1, s.e6, s.e7 - 1, s.e8, s.e9 + 1, s.e10, s.e11⟩
  | 2 => ⟨s.e0 - 1, s.e1, s.e2, s.e3, s.e4 + 1, s.e5 - 1, s.e6, s.e7, s.e8 + 1, s.e9, s.e10, s.e11⟩
  | 3 => ⟨s.e0, s.e1, s.e2, s.e3, s.e4, s.e5, s.e6, s.e7, s.e8 - 1, s.e9 - 1, s.e10 + 1, s.e11 + 1⟩
  | 4 => ⟨s.e0, s.e1, s.e2, s.e3 + 1, s.e4 - 1, s.e5, s.e6 + 1, s.e7, s.e8, s.e9, s.e10, s.e11 - 1⟩
  | _ => ⟨s.e0, s.e1, s.e2 + 1, s.e3, s.e4, s.e5, s.e6 - 1, s.e7 + 1, s.e8, s.e9, s.e10 - 1, s.e11⟩

/-- Sparse permutation matrix `P_f` with `(P_f) i j = δ_{j, f i}` over `ℂ`. -/
def g3dPermMat {α : Type*} [DecidableEq α] (f : α → α) : Matrix α α ℂ :=
  Matrix.of fun i j => if j = f i then (1 : ℂ) else 0

/-- Real `GF(3)` link electric-flux squared (`0 ↦ 0`, `±1 ↦ 1`). -/
def g3dElecSqR (e : ZMod 3) : ℝ :=
  if e = 0 then 0 else 1

/-- Total electric-flux squared energy on `Cube1State`. -/
def g3dCube1TotalElecSqR (s : Cube1State) : ℝ :=
  g3dElecSqR s.e0 + g3dElecSqR s.e1 + g3dElecSqR s.e2 + g3dElecSqR s.e3 +
  g3dElecSqR s.e4 + g3dElecSqR s.e5 + g3dElecSqR s.e6 + g3dElecSqR s.e7 +
  g3dElecSqR s.e8 + g3dElecSqR s.e9 + g3dElecSqR s.e10 + g3dElecSqR s.e11

/-- Complex diagonal local Gauss-law operator `G_v` on `Cube1State`. -/
noncomputable def g3dCube1Gauss (v : Fin 8) : Matrix Cube1State Cube1State ℂ :=
  Matrix.diagonal fun s => ((g3dCube1GaussZ3 v s).val : ℂ)

/-- Exact unitary electric-flux layer on `Cube1State`. -/
noncomputable def g3dCube1UElec (g_sq : ℝ) : Matrix Cube1State Cube1State ℂ :=
  Matrix.diagonal fun s => Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dCube1TotalElecSqR s)

/-- Local weight-4 plaquette Fourier projector `Π_{0,f} = (1/3)(I + P_f + P_f⁻¹)` on `Cube1State`. -/
noncomputable def g3dCube1PlaqProj0 (f : Fin 6) : Matrix Cube1State Cube1State ℂ :=
  ((1 / 3 : ℝ) : ℂ) •
    ((1 : Matrix Cube1State Cube1State ℂ) +
      g3dPermMat (g3dCube1PlaqShift f) + g3dPermMat (g3dCube1PlaqShiftInv f))

/-- Exact unitary local weight-4 plaquette gate `U_f(β) = exp(-i β (P_f + P_f⁻¹))` on `Cube1State`. -/
noncomputable def g3dCube1UPlaq (f : Fin 6) (β : ℝ) : Matrix Cube1State Cube1State ℂ :=
  Vibe.Base.RealAnalysis.phaseC (-2 * β) • g3dCube1PlaqProj0 f +
  Vibe.Base.RealAnalysis.phaseC β •
    ((1 : Matrix Cube1State Cube1State ℂ) - g3dCube1PlaqProj0 f)

/-- Full 3D cubic brickwork QCA beat `U_3D = U_zx * U_yz * U_xy * U_elec` on `Cube1State`. -/
noncomputable def g3dCube1U3d (g_sq β : ℝ) : Matrix Cube1State Cube1State ℂ :=
  (g3dCube1UPlaq 5 β * g3dCube1UPlaq 2 β) *
  (g3dCube1UPlaq 1 β * g3dCube1UPlaq 4 β) *
  (g3dCube1UPlaq 3 β * g3dCube1UPlaq 0 β) *
  g3dCube1UElec g_sq

private theorem g3d_sum_fin5_Z (f : Fin 5 → ℤ) :
    (∑ i : Fin 5, f i) = f 0 + f 1 + f 2 + f 3 + f 4 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + f 4))) = _
  ring

private theorem g3d_sum_fin5_Z3 (f : Fin 5 → ZMod 3) :
    (∑ i : Fin 5, f i) = f 0 + f 1 + f 2 + f 3 + f 4 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + f 4))) = _
  ring

private theorem g3d_sum_fin6_Z (f : Fin 6 → ℤ) :
    (∑ i : Fin 6, f i) = f 0 + f 1 + f 2 + f 3 + f 4 + f 5 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + f 5)))) = _
  ring

private theorem g3d_sum_fin6_Z3 (f : Fin 6 → ZMod 3) :
    (∑ i : Fin 6, f i) = f 0 + f 1 + f 2 + f 3 + f 4 + f 5 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + f 5)))) = _
  ring

private theorem g3d_sum_fin6_R (f : Fin 6 → ℝ) :
    (∑ i : Fin 6, f i) = f 0 + f 1 + f 2 + f 3 + f 4 + f 5 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + f 5)))) = _
  ring

private theorem g3d_sum_fin7_R (f : Fin 7 → ℝ) :
    (∑ i : Fin 7, f i) = f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + f 6))))) = _
  ring

private theorem g3d_sum_fin9_R (f : Fin 9 → ℝ) :
    (∑ i : Fin 9, f i) = f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + f 8))))))) = _
  ring

private theorem g3d_sum_fin9_C (f : Fin 9 → ℂ) :
    (∑ i : Fin 9, f i) = f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + f 8))))))) = _
  ring

private theorem g3d_permMat_mul {α : Type*} [Fintype α] [DecidableEq α]
    (f : α → α) (A : Matrix α α ℂ) (i j : α) :
    (g3dPermMat f * A) i j = A (f i) j := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (f i)]
  · simp only [g3dPermMat, Matrix.of_apply, ↓reduceIte, one_mul]
  · intro k _ hkf
    simp only [g3dPermMat, Matrix.of_apply, hkf, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (f i)) h

private theorem g3d_mul_permMat_bij {α : Type*} [Fintype α] [DecidableEq α]
    (f g : α → α) (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x)
    (A : Matrix α α ℂ) (i j : α) :
    (A * g3dPermMat f) i j = A i (g j) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (g j)]
  · simp only [g3dPermMat, Matrix.of_apply, hR j, ↓reduceIte, mul_one]
  · intro k _ hkg
    have hNe : j ≠ f k := by
      intro heq; apply hkg; rw [heq, hL k]
    simp only [g3dPermMat, Matrix.of_apply, hNe, ↓reduceIte, mul_zero]
  · intro h
    exact absurd (Finset.mem_univ (g j)) h

private theorem g3d_permMat_mul_permMat {α : Type*} [Fintype α] [DecidableEq α]
    (f g : α → α) :
    g3dPermMat f * g3dPermMat g = g3dPermMat (fun x => g (f x)) := by
  ext i j
  rw [g3d_permMat_mul]
  rfl

private theorem g3d_permMat_id {α : Type*} [DecidableEq α] :
    g3dPermMat (fun x : α => x) = (1 : Matrix α α ℂ) := by
  ext i j
  simp only [g3dPermMat, Matrix.of_apply, Matrix.one_apply]
  by_cases h : i = j
  · subst h; simp only [↓reduceIte]
  · have h' : j ≠ i := Ne.symm h; simp only [h, h', ↓reduceIte]

private theorem g3d_permMat_conjTranspose {α : Type*} [DecidableEq α]
    (f g : α → α) (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x) :
    (g3dPermMat f)ᴴ = g3dPermMat g := by
  ext i j
  simp only [Matrix.conjTranspose_apply, g3dPermMat, Matrix.of_apply]
  by_cases h : j = g i
  · have h' : i = f j := by rw [h, hR]
    have hLhs : (if i = f j then (1 : ℂ) else 0) = 1 := by rw [h']; simp only [↓reduceIte]
    have hRhs : (if j = g i then (1 : ℂ) else 0) = 1 := by rw [h]; simp only [↓reduceIte]
    rw [hLhs, hRhs, star_one]
  · have h' : i ≠ f j := fun heq => h (by rw [heq, hL])
    have hLhs : (if i = f j then (1 : ℂ) else 0) = 0 := by simp only [h', ↓reduceIte]
    have hRhs : (if j = g i then (1 : ℂ) else 0) = 0 := by simp only [h, ↓reduceIte]
    rw [hLhs, hRhs, star_zero]

private theorem g3d_permMat_comm_diag {α : Type*} [Fintype α] [DecidableEq α]
    (f : α → α) (d : α → ℂ) (hInv : ∀ x, d (f x) = d x) :
    g3dPermMat f * Matrix.diagonal d = Matrix.diagonal d * g3dPermMat f := by
  ext i j
  rw [g3d_permMat_mul, Matrix.diagonal_mul, Matrix.diagonal_apply]
  simp only [g3dPermMat, Matrix.of_apply]
  by_cases h : j = f i
  · subst h; simp only [↓reduceIte, mul_one, hInv i]
  · have h' : f i ≠ j := Ne.symm h; simp only [h, h', ↓reduceIte, mul_zero]

private theorem g3d_diag_conjTranspose {α : Type*} [DecidableEq α] (d : α → ℂ) :
    (Matrix.diagonal d)ᴴ = Matrix.diagonal fun i => star (d i) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, Matrix.diagonal_apply]
  by_cases h : i = j
  · subst h; simp only [↓reduceIte]
  · have h' : j ≠ i := Ne.symm h; simp only [h, h', ↓reduceIte, star_zero]

private theorem g3d_diag_comm {α : Type*} [Fintype α] [DecidableEq α] (d₁ d₂ : α → ℂ) :
    Matrix.diagonal d₁ * Matrix.diagonal d₂ = Matrix.diagonal d₂ * Matrix.diagonal d₁ := by
  rw [Matrix.diagonal_mul_diagonal, Matrix.diagonal_mul_diagonal]
  congr 1; funext i; exact mul_comm (d₁ i) (d₂ i)

private theorem g3d_unitary_mul {α : Type*} [Fintype α] [DecidableEq α]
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

private theorem g3d_comm_mul {α : Type*} [Fintype α] [DecidableEq α]
    (A B G : Matrix α α ℂ) (hA : A * G = G * A) (hB : B * G = G * B) :
    (A * B) * G = G * (A * B) := by
  calc A * B * G = A * (B * G) := by simp only [Matrix.mul_assoc]
    _ = A * (G * B) := by rw [hB]
    _ = (A * G) * B := by simp only [Matrix.mul_assoc]
    _ = (G * A) * B := by rw [hA]
    _ = G * (A * B) := by simp only [Matrix.mul_assoc]

private theorem g3d_comm_diag_of_preserve {α : Type*} [Fintype α] [DecidableEq α]
    (M : Matrix α α ℂ) (d : α → ℂ) (hZero : ∀ s t : α, d s ≠ d t → M s t = 0) :
    M * Matrix.diagonal d = Matrix.diagonal d * M := by
  ext s t
  rw [Matrix.mul_diagonal, Matrix.diagonal_mul]
  by_cases h : d s = d t
  · rw [h, mul_comm]
  · rw [hZero s t h, zero_mul, mul_zero]

private theorem g3d_z3_cycle_uplaq_unitary {α : Type*} [Fintype α] [DecidableEq α]
    (f fi : α → α)
    (hL : ∀ s, fi (f s) = s) (hR : ∀ s, f (fi s) = s)
    (hSq : ∀ s, f (f s) = fi s) (hSqI : ∀ s, fi (fi s) = f s) (β : ℝ) :
    let P0 : Matrix α α ℂ :=
      ((1 / 3 : ℝ) : ℂ) • ((1 : Matrix α α ℂ) + g3dPermMat f + g3dPermMat fi)
    let U : Matrix α α ℂ :=
      Vibe.Base.RealAnalysis.phaseC (-2 * β) • P0 +
      Vibe.Base.RealAnalysis.phaseC β • ((1 : Matrix α α ℂ) - P0)
    Uᴴ * U = 1 ∧ U * Uᴴ = 1 := by
  intro P0 U
  have hPdag : (g3dPermMat f)ᴴ = g3dPermMat fi := g3d_permMat_conjTranspose f fi hL hR
  have hP2dag : (g3dPermMat fi)ᴴ = g3dPermMat f := g3d_permMat_conjTranspose fi f hR hL
  have hPP : g3dPermMat f * g3dPermMat f = g3dPermMat fi := by
    rw [g3d_permMat_mul_permMat]; congr 1; funext s; exact hSq s
  have hP2P2 : g3dPermMat fi * g3dPermMat fi = g3dPermMat f := by
    rw [g3d_permMat_mul_permMat]; congr 1; funext s; exact hSqI s
  have hPP2 : g3dPermMat f * g3dPermMat fi = 1 := by
    rw [g3d_permMat_mul_permMat, ← g3d_permMat_id]; congr 1; funext s; exact hL s
  have hP2P : g3dPermMat fi * g3dPermMat f = 1 := by
    rw [g3d_permMat_mul_permMat, ← g3d_permMat_id]; congr 1; funext s; exact hR s
  have hStar3 : star (((1 / 3 : ℝ) : ℂ)) = ((1 / 3 : ℝ) : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hH : P0ᴴ = P0 := by
    dsimp only [P0]
    simp only [Matrix.conjTranspose_smul, Matrix.conjTranspose_add, Matrix.conjTranspose_one,
      hStar3, hPdag, hP2dag]
    congr 1; ext i j; simp only [Matrix.add_apply]; ring
  have hSqP : P0 * P0 = P0 := by
    dsimp only [P0]
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    have hExp :
        ((1 : Matrix α α ℂ) + g3dPermMat f + g3dPermMat fi) *
        (1 + g3dPermMat f + g3dPermMat fi) =
        (3 : ℂ) • (1 + g3dPermMat f + g3dPermMat fi) := by
      simp only [add_mul, mul_add, Matrix.one_mul, Matrix.mul_one, hPP, hP2P2, hPP2, hP2P]
      ext i j; simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]; ring
    rw [hExp, smul_smul]; congr 1; push_cast; norm_num
  have hQ1 : P0 * (1 - P0) = 0 := by rw [mul_sub, Matrix.mul_one, hSqP, sub_self]
  have hQ2 : (1 - P0) * P0 = 0 := by rw [sub_mul, Matrix.one_mul, hSqP, sub_self]
  have hQ3 : (1 - P0) * (1 - P0) = 1 - P0 := by
    rw [mul_sub, Matrix.mul_one, hQ2, sub_zero]
  have hDag :
      Uᴴ = star (Vibe.Base.RealAnalysis.phaseC (-2 * β)) • P0 +
           star (Vibe.Base.RealAnalysis.phaseC β) • (1 - P0) := by
    dsimp only [U]
    simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_sub, Matrix.conjTranspose_smul,
      Matrix.conjTranspose_one, hH]
  have hPh0L : star (Vibe.Base.RealAnalysis.phaseC (-2 * β)) *
      Vibe.Base.RealAnalysis.phaseC (-2 * β) = 1 := by
    rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj_mul]
  have hPh0R : Vibe.Base.RealAnalysis.phaseC (-2 * β) *
      star (Vibe.Base.RealAnalysis.phaseC (-2 * β)) = 1 := by
    rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_mul_conj]
  have hPh1L : star (Vibe.Base.RealAnalysis.phaseC β) *
      Vibe.Base.RealAnalysis.phaseC β = 1 := by
    rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj_mul]
  have hPh1R : Vibe.Base.RealAnalysis.phaseC β *
      star (Vibe.Base.RealAnalysis.phaseC β) = 1 := by
    rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_mul_conj]
  constructor
  · rw [hDag]; dsimp only [U]
    simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
      hSqP, hQ1, hQ2, hQ3, smul_zero, add_zero, zero_add, hPh0R, hPh1R, one_smul]
    rw [add_comm, sub_add_cancel]
  · rw [hDag]; dsimp only [U]
    simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
      hSqP, hQ1, hQ2, hQ3, smul_zero, add_zero, zero_add, hPh0L, hPh1L, one_smul]
    rw [add_comm, sub_add_cancel]

private theorem g3d_z3_uplaq_comm_uplaq {α : Type*} [Fintype α] [DecidableEq α]
    (f₁ f₁i f₂ f₂i : α → α)
    (hSS : ∀ s, f₂ (f₁ s) = f₁ (f₂ s))
    (hSI : ∀ s, f₂i (f₁ s) = f₁ (f₂i s))
    (hIS : ∀ s, f₂ (f₁i s) = f₁i (f₂ s))
    (hII : ∀ s, f₂i (f₁i s) = f₁i (f₂i s)) (β₁ β₂ : ℝ) :
    let P₁ : Matrix α α ℂ :=
      ((1 / 3 : ℝ) : ℂ) • ((1 : Matrix α α ℂ) + g3dPermMat f₁ + g3dPermMat f₁i)
    let P₂ : Matrix α α ℂ :=
      ((1 / 3 : ℝ) : ℂ) • ((1 : Matrix α α ℂ) + g3dPermMat f₂ + g3dPermMat f₂i)
    let U₁ : Matrix α α ℂ :=
      Vibe.Base.RealAnalysis.phaseC (-2 * β₁) • P₁ +
      Vibe.Base.RealAnalysis.phaseC β₁ • ((1 : Matrix α α ℂ) - P₁)
    let U₂ : Matrix α α ℂ :=
      Vibe.Base.RealAnalysis.phaseC (-2 * β₂) • P₂ +
      Vibe.Base.RealAnalysis.phaseC β₂ • ((1 : Matrix α α ℂ) - P₂)
    U₁ * U₂ = U₂ * U₁ := by
  intro P₁ P₂ U₁ U₂
  have hC : ∀ a b : α → α, (∀ s, b (a s) = a (b s)) →
      g3dPermMat a * g3dPermMat b = g3dPermMat b * g3dPermMat a := by
    intro a b h; rw [g3d_permMat_mul_permMat, g3d_permMat_mul_permMat]
    congr 1; funext s; exact h s
  have hProj : P₁ * P₂ = P₂ * P₁ := by
    dsimp only [P₁, P₂]
    simp only [Matrix.smul_mul, Matrix.mul_smul, add_mul, mul_add, Matrix.one_mul, Matrix.mul_one]
    rw [hC f₁ f₂ hSS, hC f₁ f₂i hSI, hC f₁i f₂ hIS, hC f₁i f₂i hII]
    ext i j; simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]; ring
  dsimp only [U₁, U₂]
  simp only [add_mul, mul_add, sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
    Matrix.one_mul, Matrix.mul_one, hProj]
  ext i j; simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]; ring

private theorem g3d_z3_uplaq_comm_diag {α : Type*} [Fintype α] [DecidableEq α]
    (f fi : α → α) (β : ℝ) (d : α → ℂ)
    (h1 : ∀ s, d (f s) = d s) (h2 : ∀ s, d (fi s) = d s) :
    let P0 : Matrix α α ℂ :=
      ((1 / 3 : ℝ) : ℂ) • ((1 : Matrix α α ℂ) + g3dPermMat f + g3dPermMat fi)
    let U : Matrix α α ℂ :=
      Vibe.Base.RealAnalysis.phaseC (-2 * β) • P0 +
      Vibe.Base.RealAnalysis.phaseC β • ((1 : Matrix α α ℂ) - P0)
    U * Matrix.diagonal d = Matrix.diagonal d * U := by
  intro P0 U
  have hC1 := g3d_permMat_comm_diag f d h1
  have hC2 := g3d_permMat_comm_diag fi d h2
  have hProj : P0 * Matrix.diagonal d = Matrix.diagonal d * P0 := by
    dsimp only [P0]
    simp only [Matrix.smul_mul, Matrix.mul_smul, add_mul, mul_add,
      Matrix.one_mul, Matrix.mul_one, hC1, hC2]
  dsimp only [U]
  simp only [add_mul, mul_add, sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul,
    Matrix.one_mul, Matrix.mul_one, hProj]

private def g3dCube1Add (s t : Cube1State) : Cube1State :=
  ⟨s.e0 + t.e0, s.e1 + t.e1, s.e2 + t.e2, s.e3 + t.e3,
   s.e4 + t.e4, s.e5 + t.e5, s.e6 + t.e6, s.e7 + t.e7,
   s.e8 + t.e8, s.e9 + t.e9, s.e10 + t.e10, s.e11 + t.e11⟩

private def g3dCube1Neg (s : Cube1State) : Cube1State :=
  ⟨-s.e0, -s.e1, -s.e2, -s.e3, -s.e4, -s.e5, -s.e6, -s.e7, -s.e8, -s.e9, -s.e10, -s.e11⟩

private def g3dCube1PlaqDelta (f : Fin 6) : Cube1State :=
  match f.val with
  | 0 => ⟨-1, -1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0⟩
  | 1 => ⟨0, 1, 0, 0, 0, -1, 0, 1, 0, -1, 0, 0⟩
  | 2 => ⟨1, 0, 0, 0, -1, 1, 0, 0, -1, 0, 0, 0⟩
  | 3 => ⟨0, 0, 0, 0, 0, 0, 0, 0, 1, 1, -1, -1⟩
  | 4 => ⟨0, 0, 0, -1, 1, 0, -1, 0, 0, 0, 0, 1⟩
  | _ => ⟨0, 0, -1, 0, 0, 0, 1, -1, 0, 0, 1, 0⟩

private theorem g3d_zmod3_add_neg_cancel (a d : ZMod 3) : a + d + -d = a := by ring
private theorem g3d_zmod3_neg_add_cancel (a d : ZMod 3) : a + -d + d = a := by ring
private theorem g3d_zmod3_add_twice (a d : ZMod 3) : a + d + d = a + -d := by revert a d; decide
private theorem g3d_zmod3_neg_twice (a d : ZMod 3) : a + -d + -d = a + d := by revert a d; decide
private theorem g3d_zmod3_add_right_comm (a b c : ZMod 3) : a + b + c = a + c + b := by ring

private theorem g3d_cube1_plaq_eq_add (f : Fin 6) (s : Cube1State) :
    g3dCube1PlaqShift f s = g3dCube1Add s (g3dCube1PlaqDelta f) := by
  rcases f with ⟨v, hv⟩
  match v, hv with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ =>
    rcases s with ⟨e0, e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11⟩
    simp [g3dCube1PlaqShift, g3dCube1Add, g3dCube1PlaqDelta, sub_eq_add_neg]

private theorem g3d_cube1_plaqInv_eq_add (f : Fin 6) (s : Cube1State) :
    g3dCube1PlaqShiftInv f s = g3dCube1Add s (g3dCube1Neg (g3dCube1PlaqDelta f)) := by
  rcases f with ⟨v, hv⟩
  match v, hv with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ =>
    rcases s with ⟨e0, e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11⟩
    simp [g3dCube1PlaqShiftInv, g3dCube1Add, g3dCube1Neg, g3dCube1PlaqDelta, sub_eq_add_neg]

private theorem g3d_cube1_add_right_comm (s a b : Cube1State) :
    g3dCube1Add (g3dCube1Add s a) b = g3dCube1Add (g3dCube1Add s b) a := by
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _⟩
  rcases a with ⟨_, _, _, _, _, _, _, _, _, _, _, _⟩
  rcases b with ⟨_, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dCube1Add, g3d_zmod3_add_right_comm]

private theorem g3d_cube1_plaq_inv_left (f : Fin 6) (s : Cube1State) :
    g3dCube1PlaqShiftInv f (g3dCube1PlaqShift f s) = s := by
  rw [g3d_cube1_plaqInv_eq_add, g3d_cube1_plaq_eq_add]
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dCube1Add, g3dCube1Neg, g3d_zmod3_add_neg_cancel]

private theorem g3d_cube1_plaq_inv_right (f : Fin 6) (s : Cube1State) :
    g3dCube1PlaqShift f (g3dCube1PlaqShiftInv f s) = s := by
  rw [g3d_cube1_plaq_eq_add, g3d_cube1_plaqInv_eq_add]
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dCube1Add, g3dCube1Neg, g3d_zmod3_neg_add_cancel]

private theorem g3d_cube1_plaq_sq (f : Fin 6) (s : Cube1State) :
    g3dCube1PlaqShift f (g3dCube1PlaqShift f s) = g3dCube1PlaqShiftInv f s := by
  rw [g3d_cube1_plaq_eq_add, g3d_cube1_plaq_eq_add, g3d_cube1_plaqInv_eq_add]
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dCube1Add, g3dCube1Neg, g3d_zmod3_add_twice]

private theorem g3d_cube1_plaq_inv_sq (f : Fin 6) (s : Cube1State) :
    g3dCube1PlaqShiftInv f (g3dCube1PlaqShiftInv f s) = g3dCube1PlaqShift f s := by
  rw [g3d_cube1_plaqInv_eq_add, g3d_cube1_plaqInv_eq_add, g3d_cube1_plaq_eq_add]
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dCube1Add, g3dCube1Neg, g3d_zmod3_neg_twice]

private theorem g3d_cube1_uplaq_unitary (f : Fin 6) (β : ℝ) :
    (g3dCube1UPlaq f β)ᴴ * g3dCube1UPlaq f β = 1 ∧
    g3dCube1UPlaq f β * (g3dCube1UPlaq f β)ᴴ = 1 :=
  g3d_z3_cycle_uplaq_unitary (g3dCube1PlaqShift f) (g3dCube1PlaqShiftInv f)
    (g3d_cube1_plaq_inv_left f) (g3d_cube1_plaq_inv_right f)
    (g3d_cube1_plaq_sq f) (g3d_cube1_plaq_inv_sq f) β

private theorem g3d_cube1_uelec_unitary (g_sq : ℝ) :
    (g3dCube1UElec g_sq)ᴴ * g3dCube1UElec g_sq = 1 ∧
    g3dCube1UElec g_sq * (g3dCube1UElec g_sq)ᴴ = 1 := by
  constructor
  · unfold g3dCube1UElec
    rw [g3d_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 : (fun s : Cube1State =>
        star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dCube1TotalElecSqR s)) *
        Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dCube1TotalElecSqR s)) = fun _ => 1 := by
      funext s; rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj_mul]
    rw [h1, Matrix.diagonal_one]
  · unfold g3dCube1UElec
    rw [g3d_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 : (fun s : Cube1State =>
        Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dCube1TotalElecSqR s) *
        star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dCube1TotalElecSqR s))) = fun _ => 1 := by
      funext s; rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_mul_conj]
    rw [h1, Matrix.diagonal_one]

private theorem g3d_cube1_uplaq_comm (f₁ f₂ : Fin 6) (β₁ β₂ : ℝ) :
    g3dCube1UPlaq f₁ β₁ * g3dCube1UPlaq f₂ β₂ = g3dCube1UPlaq f₂ β₂ * g3dCube1UPlaq f₁ β₁ := by
  apply g3d_z3_uplaq_comm_uplaq
  · intro s; simp only [g3d_cube1_plaq_eq_add]; exact g3d_cube1_add_right_comm s _ _
  · intro s; simp only [g3d_cube1_plaq_eq_add, g3d_cube1_plaqInv_eq_add]; exact g3d_cube1_add_right_comm s _ _
  · intro s; simp only [g3d_cube1_plaq_eq_add, g3d_cube1_plaqInv_eq_add]; exact g3d_cube1_add_right_comm s _ _
  · intro s; simp only [g3d_cube1_plaqInv_eq_add]; exact g3d_cube1_add_right_comm s _ _

private theorem g3d_cube1_gauss_add (v : Fin 8) (s d : Cube1State) :
    g3dCube1GaussZ3 v (g3dCube1Add s d) = g3dCube1GaussZ3 v s + g3dCube1GaussZ3 v d := by
  rcases v with ⟨k, hk⟩
  match k, hk with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ | 6, _ | 7, _ =>
    simp only [g3dCube1GaussZ3, g3dCube1Add]; ring

private theorem g3d_cube1_gauss_neg (v : Fin 8) (d : Cube1State) :
    g3dCube1GaussZ3 v (g3dCube1Neg d) = -g3dCube1GaussZ3 v d := by
  rcases v with ⟨k, hk⟩
  match k, hk with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ | 6, _ | 7, _ =>
    simp only [g3dCube1GaussZ3, g3dCube1Neg]; ring

private theorem g3d_cube1_gauss_delta_zero :
    ∀ (f : Fin 6) (v : Fin 8), g3dCube1GaussZ3 v (g3dCube1PlaqDelta f) = 0 := by
  decide

private theorem g3d_cube1_gauss_plaq (f : Fin 6) (v : Fin 8) (s : Cube1State) :
    g3dCube1GaussZ3 v (g3dCube1PlaqShift f s) = g3dCube1GaussZ3 v s := by
  rw [g3d_cube1_plaq_eq_add, g3d_cube1_gauss_add, g3d_cube1_gauss_delta_zero, add_zero]

private theorem g3d_cube1_gauss_plaq_inv (f : Fin 6) (v : Fin 8) (s : Cube1State) :
    g3dCube1GaussZ3 v (g3dCube1PlaqShiftInv f s) = g3dCube1GaussZ3 v s := by
  rw [g3d_cube1_plaqInv_eq_add, g3d_cube1_gauss_add, g3d_cube1_gauss_neg,
    g3d_cube1_gauss_delta_zero, neg_zero, add_zero]

private theorem g3d_q8_comm_frobSq :
    Vibe.Base.LA.frobSqC
      (Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4 - Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2) = 8 := by
  have h24 : Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4 = Vibe.Base.Q8.mat 6 := by
    rw [← Vibe.Base.Q8.mat_mul]; rfl
  have h42 : Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2 = Vibe.Base.Q8.mat 7 := by
    rw [← Vibe.Base.Q8.mat_mul]; rfl
  have h600 : Vibe.Base.Q8.matInt 6 0 0 = (0, 0) := rfl
  have h601 : Vibe.Base.Q8.matInt 6 0 1 = (0, 1) := rfl
  have h610 : Vibe.Base.Q8.matInt 6 1 0 = (0, 1) := rfl
  have h611 : Vibe.Base.Q8.matInt 6 1 1 = (0, 0) := rfl
  have h700 : Vibe.Base.Q8.matInt 7 0 0 = (0, 0) := rfl
  have h701 : Vibe.Base.Q8.matInt 7 0 1 = (0, -1) := rfl
  have h710 : Vibe.Base.Q8.matInt 7 1 0 = (0, -1) := rfl
  have h711 : Vibe.Base.Q8.matInt 7 1 1 = (0, 0) := rfl
  rw [h24, h42]
  unfold Vibe.Base.LA.frobSqC
  rw [Fin.sum_univ_two, Fin.sum_univ_two, Fin.sum_univ_two]
  simp only [Matrix.sub_apply, Vibe.Base.Q8.mat, Matrix.of_apply,
    h600, h601, h610, h611, h700, h701, h710, h711, Vibe.Base.Q8.gToC,
    Int.cast_zero, Int.cast_one, Int.cast_neg, zero_mul, one_mul, neg_mul, zero_add, sub_zero,
    Complex.sub_re, Complex.sub_im, Complex.neg_re, Complex.neg_im, Complex.I_re, Complex.I_im,
    Complex.zero_re, Complex.zero_im]
  norm_num

private def g3dCubeFaceQ8 (U : Fin 12 → Fin 8) (f : Fin 6) : Fin 8 :=
  match f.val with
  | 0 => Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (U ⟨3, by decide⟩) (U ⟨2, by decide⟩))
           (Vibe.Base.Q8.inv (U ⟨1, by decide⟩))) (Vibe.Base.Q8.inv (U ⟨0, by decide⟩))
  | 1 => Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (U ⟨1, by decide⟩) (U ⟨7, by decide⟩))
           (Vibe.Base.Q8.inv (U ⟨9, by decide⟩))) (Vibe.Base.Q8.inv (U ⟨5, by decide⟩))
  | 2 => Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (U ⟨0, by decide⟩) (U ⟨5, by decide⟩))
           (Vibe.Base.Q8.inv (U ⟨8, by decide⟩))) (Vibe.Base.Q8.inv (U ⟨4, by decide⟩))
  | 3 => Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (U ⟨8, by decide⟩) (U ⟨9, by decide⟩))
           (Vibe.Base.Q8.inv (U ⟨10, by decide⟩))) (Vibe.Base.Q8.inv (U ⟨11, by decide⟩))
  | 4 => Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (U ⟨4, by decide⟩) (U ⟨11, by decide⟩))
           (Vibe.Base.Q8.inv (U ⟨6, by decide⟩))) (Vibe.Base.Q8.inv (U ⟨3, by decide⟩))
  | _ => Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (U ⟨6, by decide⟩) (U ⟨10, by decide⟩))
           (Vibe.Base.Q8.inv (U ⟨7, by decide⟩))) (Vibe.Base.Q8.inv (U ⟨2, by decide⟩))

private def g3dCubeBasedFaceQ8 (U : Fin 12 → Fin 8) (f : Fin 6) : Fin 8 :=
  match f.val with
  | 0 => g3dCubeFaceQ8 U ⟨0, by decide⟩
  | 1 => Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (U ⟨0, by decide⟩) (g3dCubeFaceQ8 U ⟨1, by decide⟩))
           (Vibe.Base.Q8.inv (U ⟨0, by decide⟩))
  | 2 => g3dCubeFaceQ8 U ⟨2, by decide⟩
  | 3 => Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (U ⟨4, by decide⟩) (g3dCubeFaceQ8 U ⟨3, by decide⟩))
           (Vibe.Base.Q8.inv (U ⟨4, by decide⟩))
  | 4 => g3dCubeFaceQ8 U ⟨4, by decide⟩
  | _ => Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (U ⟨3, by decide⟩) (g3dCubeFaceQ8 U ⟨5, by decide⟩))
           (Vibe.Base.Q8.inv (U ⟨3, by decide⟩))

private theorem g3d_cube_basedFaceMat_q8 (U : Fin 12 → Fin 8) (f : Fin 6) :
    g3dCubeBasedFaceMat (g3dCubeQ8Links U) f = Vibe.Base.Q8.mat (g3dCubeBasedFaceQ8 U f) := by
  have hF : ∀ g : Fin 6, g3dCubeFaceMat (g3dCubeQ8Links U) g = Vibe.Base.Q8.mat (g3dCubeFaceQ8 U g) := by
    intro g
    rcases g with ⟨v, hv⟩
    match v, hv with
    | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ =>
      simp only [g3dCubeFaceMat, g3dCubeFaceQ8, g3dCubeQ8Links,
        Vibe.Base.Q8.mat_conjTranspose, ← Vibe.Base.Q8.mat_mul]
  rcases f with ⟨v, hv⟩
  match v, hv with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ =>
    simp only [g3dCubeBasedFaceMat, g3dCubeBasedFaceQ8, g3dCubeQ8Links, hF,
      Vibe.Base.Q8.mat_conjTranspose, ← Vibe.Base.Q8.mat_mul]

private theorem g3d_q8_mat_one_ne_one :
    Vibe.Base.Q8.mat ⟨1, by decide⟩ ≠ (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  intro hEq
  have hRe := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => (M 0 0).re) hEq
  have hInt : Vibe.Base.Q8.matInt ⟨1, by decide⟩ 0 0 = (-1, 0) := rfl
  simp only [Vibe.Base.Q8.mat, Matrix.of_apply, hInt, Vibe.Base.Q8.gToC, Matrix.one_apply_eq,
    Int.cast_neg, Int.cast_one, Int.cast_zero, zero_mul, add_zero, Complex.neg_re, Complex.one_re] at hRe
  norm_num at hRe

private theorem g3d_cube_bianchi_q8 (U : Fin 12 → Fin 8) :
    let L := g3dCubeQ8Links U
    g3dCubeBasedFaceMat L ⟨0, by decide⟩ *
    g3dCubeBasedFaceMat L ⟨1, by decide⟩ *
    g3dCubeBasedFaceMat L ⟨2, by decide⟩ *
    g3dCubeBasedFaceMat L ⟨3, by decide⟩ *
    g3dCubeBasedFaceMat L ⟨4, by decide⟩ *
    g3dCubeBasedFaceMat L ⟨5, by decide⟩ = 1 := by
  intro L
  have hL : ∀ e : Fin 12, (L e)ᴴ * L e = 1 := fun e => Vibe.Base.Q8.mat_unit_left (U e)
  have hR : ∀ e : Fin 12, L e * (L e)ᴴ = 1 := fun e => Vibe.Base.Q8.mat_unit_right (U e)
  have h01 :
      g3dCubeBasedFaceMat L ⟨0, by decide⟩ * g3dCubeBasedFaceMat L ⟨1, by decide⟩ =
        L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ := by
    simp only [g3dCubeBasedFaceMat, g3dCubeFaceMat]
    calc L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * (L ⟨1, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ *
          (L ⟨0, by decide⟩ * (L ⟨1, by decide⟩ * L ⟨7, by decide⟩ *
            (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ) * (L ⟨0, by decide⟩)ᴴ)
        = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * (L ⟨1, by decide⟩)ᴴ *
          ((L ⟨0, by decide⟩)ᴴ * L ⟨0, by decide⟩) * L ⟨1, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ := by
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * ((L ⟨1, by decide⟩)ᴴ * L ⟨1, by decide⟩) *
          L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ := by
            rw [hL ⟨0, by decide⟩, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ := by
            rw [hL ⟨1, by decide⟩, Matrix.mul_one]
  have h012 :
      g3dCubeBasedFaceMat L ⟨0, by decide⟩ * g3dCubeBasedFaceMat L ⟨1, by decide⟩ *
      g3dCubeBasedFaceMat L ⟨2, by decide⟩ =
        L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        (L ⟨9, by decide⟩)ᴴ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
    rw [h01]; simp only [g3dCubeBasedFaceMat, g3dCubeFaceMat]
    calc L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ *
          (L ⟨0, by decide⟩ * L ⟨5, by decide⟩ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ)
        = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ *
          (L ⟨5, by decide⟩)ᴴ * ((L ⟨0, by decide⟩)ᴴ * L ⟨0, by decide⟩) * L ⟨5, by decide⟩ *
          (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ *
          ((L ⟨5, by decide⟩)ᴴ * L ⟨5, by decide⟩) * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            rw [hL ⟨0, by decide⟩, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨9, by decide⟩)ᴴ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            rw [hL ⟨5, by decide⟩, Matrix.mul_one]
  have h0123 :
      g3dCubeBasedFaceMat L ⟨0, by decide⟩ * g3dCubeBasedFaceMat L ⟨1, by decide⟩ *
      g3dCubeBasedFaceMat L ⟨2, by decide⟩ * g3dCubeBasedFaceMat L ⟨3, by decide⟩ =
        L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
    rw [h012]; simp only [g3dCubeBasedFaceMat, g3dCubeFaceMat]
    calc L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨9, by decide⟩)ᴴ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ *
          (L ⟨4, by decide⟩ * (L ⟨8, by decide⟩ * L ⟨9, by decide⟩ *
            (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ) * (L ⟨4, by decide⟩)ᴴ)
        = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ *
          (L ⟨8, by decide⟩)ᴴ * ((L ⟨4, by decide⟩)ᴴ * L ⟨4, by decide⟩) * L ⟨8, by decide⟩ *
          L ⟨9, by decide⟩ * (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ *
          ((L ⟨8, by decide⟩)ᴴ * L ⟨8, by decide⟩) * L ⟨9, by decide⟩ *
          (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            rw [hL ⟨4, by decide⟩, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          ((L ⟨9, by decide⟩)ᴴ * L ⟨9, by decide⟩) *
          (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            rw [hL ⟨8, by decide⟩, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            rw [hL ⟨9, by decide⟩, Matrix.mul_one]
  have h01234 :
      g3dCubeBasedFaceMat L ⟨0, by decide⟩ * g3dCubeBasedFaceMat L ⟨1, by decide⟩ *
      g3dCubeBasedFaceMat L ⟨2, by decide⟩ * g3dCubeBasedFaceMat L ⟨3, by decide⟩ *
      g3dCubeBasedFaceMat L ⟨4, by decide⟩ =
        L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        (L ⟨10, by decide⟩)ᴴ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
    rw [h0123]; simp only [g3dCubeBasedFaceMat, g3dCubeFaceMat]
    calc L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ *
          (L ⟨4, by decide⟩ * L ⟨11, by decide⟩ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ)
        = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨10, by decide⟩)ᴴ *
          (L ⟨11, by decide⟩)ᴴ * ((L ⟨4, by decide⟩)ᴴ * L ⟨4, by decide⟩) * L ⟨11, by decide⟩ *
          (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨10, by decide⟩)ᴴ *
          ((L ⟨11, by decide⟩)ᴴ * L ⟨11, by decide⟩) * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
            rw [hL ⟨4, by decide⟩, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨10, by decide⟩)ᴴ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
            rw [hL ⟨11, by decide⟩, Matrix.mul_one]
  rw [h01234]; simp only [g3dCubeBasedFaceMat, g3dCubeFaceMat]
  calc L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        (L ⟨10, by decide⟩)ᴴ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ *
        (L ⟨3, by decide⟩ * (L ⟨6, by decide⟩ * L ⟨10, by decide⟩ *
          (L ⟨7, by decide⟩)ᴴ * (L ⟨2, by decide⟩)ᴴ) * (L ⟨3, by decide⟩)ᴴ)
      = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨10, by decide⟩)ᴴ *
        (L ⟨6, by decide⟩)ᴴ * ((L ⟨3, by decide⟩)ᴴ * L ⟨3, by decide⟩) * L ⟨6, by decide⟩ *
        L ⟨10, by decide⟩ * (L ⟨7, by decide⟩)ᴴ * (L ⟨2, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
          simp only [Matrix.mul_assoc]
    _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨10, by decide⟩)ᴴ *
        ((L ⟨6, by decide⟩)ᴴ * L ⟨6, by decide⟩) * L ⟨10, by decide⟩ *
        (L ⟨7, by decide⟩)ᴴ * (L ⟨2, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
          rw [hL ⟨3, by decide⟩, Matrix.mul_one]; simp only [Matrix.mul_assoc]
    _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        ((L ⟨10, by decide⟩)ᴴ * L ⟨10, by decide⟩) *
        (L ⟨7, by decide⟩)ᴴ * (L ⟨2, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
          rw [hL ⟨6, by decide⟩, Matrix.mul_one]; simp only [Matrix.mul_assoc]
    _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * (L ⟨7, by decide⟩ * (L ⟨7, by decide⟩)ᴴ) *
        (L ⟨2, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
          rw [hL ⟨10, by decide⟩, Matrix.mul_one]; simp only [Matrix.mul_assoc]
    _ = L ⟨3, by decide⟩ * (L ⟨2, by decide⟩ * (L ⟨2, by decide⟩)ᴴ) * (L ⟨3, by decide⟩)ᴴ := by
          rw [hR ⟨7, by decide⟩, Matrix.mul_one]; simp only [Matrix.mul_assoc]
    _ = L ⟨3, by decide⟩ * (L ⟨3, by decide⟩)ᴴ := by
          rw [hR ⟨2, by decide⟩, Matrix.mul_one]
    _ = 1 := hR ⟨3, by decide⟩

/-- Headline Theorem 1 (3D Unit Cube `Q_3` Six-Face Bianchi Closure, Non-Abelian `Q_8 < SU(2)`
    Path-Ordered Bianchi & Local Gauge Invariance, and Weight-4 Plaquette Unitarity/Commutation):
    1. Exact Abelian 6-face Bianchi identity `∑ f : Fin 6, B_f(A) = 0` over both `ℤ` and `ZMod 3`,
       contrasted against an explicit open-5-face nonzero defect over both `ℤ` and `ZMod 3`.
    2. Exact non-Abelian `Q_8 < SU(2)` 3D cube 6-face path-ordered Bianchi closure
       `B_0 B_1 B_2 B_3 B_4 B_5 = 1`, simultaneous 8-vertex local `Q_8` gauge invariance of all
       6 square face Wilson traces, `‖[mat i, mat j]‖_F^2 = 8`, explicit mis-ordered control
       `B_0 B_2 B_1 B_3 B_4 B_5 = mat 1 ≠ 1`, and broken-5-face control `B_0 ... B_4 = mat 1 ≠ 1`.
    3. Exact unitarity and Mathlib `Matrix.unitaryGroup` membership of `g3dCube1U3d g_sq β`, plus
       pairwise commutativity of all 3 disjoint opposite-face pairs (`xy`, `yz`, `zx`). -/
theorem thm_g3d_cube_six_face_bianchi_and_plaquette_commutation :
    ((∀ A : Fin 12 → ℤ, (∑ f : Fin 6, g3dCubeFaceFluxZ A f) = 0) ∧
     (∀ A : Fin 12 → ZMod 3, (∑ f : Fin 6, g3dCubeFaceFluxZ3 A f) = 0) ∧
     (∃ A : Fin 12 → ℤ, (∑ f : Fin 5, g3dCubeFaceFluxZ A f.castSucc) ≠ 0) ∧
     (∃ A : Fin 12 → ZMod 3, (∑ f : Fin 5, g3dCubeFaceFluxZ3 A f.castSucc) ≠ 0)) ∧
    ((∀ U : Fin 12 → Fin 8,
        let L := g3dCubeQ8Links U
        g3dCubeBasedFaceMat L ⟨0, by decide⟩ * g3dCubeBasedFaceMat L ⟨1, by decide⟩ *
        g3dCubeBasedFaceMat L ⟨2, by decide⟩ * g3dCubeBasedFaceMat L ⟨3, by decide⟩ *
        g3dCubeBasedFaceMat L ⟨4, by decide⟩ * g3dCubeBasedFaceMat L ⟨5, by decide⟩ = 1) ∧
     (∀ (g : Fin 8 → Fin 8) (L : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 6),
        Matrix.trace (g3dCubeFaceMat (g3dCubeGaugeLink g L) f) = Matrix.trace (g3dCubeFaceMat L f)) ∧
     Vibe.Base.LA.frobSqC
       (Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4 - Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2) = 8 ∧
     (let Lm := g3dCubeQ8Links g3dCubeQ8MisorderCtrl
      g3dCubeBasedFaceMat Lm ⟨0, by decide⟩ * g3dCubeBasedFaceMat Lm ⟨2, by decide⟩ *
      g3dCubeBasedFaceMat Lm ⟨1, by decide⟩ * g3dCubeBasedFaceMat Lm ⟨3, by decide⟩ *
      g3dCubeBasedFaceMat Lm ⟨4, by decide⟩ * g3dCubeBasedFaceMat Lm ⟨5, by decide⟩ ≠ 1) ∧
     (let Lb := g3dCubeQ8Links g3dCubeQ8Broken5Ctrl
      g3dCubeBasedFaceMat Lb ⟨0, by decide⟩ * g3dCubeBasedFaceMat Lb ⟨1, by decide⟩ *
      g3dCubeBasedFaceMat Lb ⟨2, by decide⟩ * g3dCubeBasedFaceMat Lb ⟨3, by decide⟩ *
      g3dCubeBasedFaceMat Lb ⟨4, by decide⟩ ≠ 1)) ∧
    ((∀ g_sq β : ℝ,
        (g3dCube1U3d g_sq β)ᴴ * g3dCube1U3d g_sq β = 1 ∧
        g3dCube1U3d g_sq β * (g3dCube1U3d g_sq β)ᴴ = 1 ∧
        g3dCube1U3d g_sq β ∈ Matrix.unitaryGroup Cube1State ℂ) ∧
     (∀ β₁ β₂ : ℝ,
        g3dCube1UPlaq 0 β₁ * g3dCube1UPlaq 3 β₂ = g3dCube1UPlaq 3 β₂ * g3dCube1UPlaq 0 β₁ ∧
        g3dCube1UPlaq 4 β₁ * g3dCube1UPlaq 1 β₂ = g3dCube1UPlaq 1 β₂ * g3dCube1UPlaq 4 β₁ ∧
        g3dCube1UPlaq 2 β₁ * g3dCube1UPlaq 5 β₂ = g3dCube1UPlaq 5 β₂ * g3dCube1UPlaq 2 β₁)) := by
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ⟨g3d_cube_bianchi_q8, ?_, g3d_q8_comm_frobSq, ?_, ?_⟩, ⟨?_, ?_⟩⟩
  · intro A
    rw [g3d_sum_fin6_Z]
    simp only [g3dCubeFaceFluxZ, Fin.val_zero, Fin.val_one, Fin.val_two]
    change (A ⟨3, by decide⟩ + A ⟨2, by decide⟩ - A ⟨1, by decide⟩ - A ⟨0, by decide⟩) +
      (A ⟨1, by decide⟩ + A ⟨7, by decide⟩ - A ⟨9, by decide⟩ - A ⟨5, by decide⟩) +
      (A ⟨0, by decide⟩ + A ⟨5, by decide⟩ - A ⟨8, by decide⟩ - A ⟨4, by decide⟩) +
      (A ⟨8, by decide⟩ + A ⟨9, by decide⟩ - A ⟨10, by decide⟩ - A ⟨11, by decide⟩) +
      (A ⟨4, by decide⟩ + A ⟨11, by decide⟩ - A ⟨6, by decide⟩ - A ⟨3, by decide⟩) +
      (A ⟨6, by decide⟩ + A ⟨10, by decide⟩ - A ⟨7, by decide⟩ - A ⟨2, by decide⟩) = 0
    ring
  · intro A
    rw [g3d_sum_fin6_Z3]
    simp only [g3dCubeFaceFluxZ3, Fin.val_zero, Fin.val_one, Fin.val_two]
    change (A ⟨3, by decide⟩ + A ⟨2, by decide⟩ - A ⟨1, by decide⟩ - A ⟨0, by decide⟩) +
      (A ⟨1, by decide⟩ + A ⟨7, by decide⟩ - A ⟨9, by decide⟩ - A ⟨5, by decide⟩) +
      (A ⟨0, by decide⟩ + A ⟨5, by decide⟩ - A ⟨8, by decide⟩ - A ⟨4, by decide⟩) +
      (A ⟨8, by decide⟩ + A ⟨9, by decide⟩ - A ⟨10, by decide⟩ - A ⟨11, by decide⟩) +
      (A ⟨4, by decide⟩ + A ⟨11, by decide⟩ - A ⟨6, by decide⟩ - A ⟨3, by decide⟩) +
      (A ⟨6, by decide⟩ + A ⟨10, by decide⟩ - A ⟨7, by decide⟩ - A ⟨2, by decide⟩) = 0
    ring
  · refine ⟨fun e => if e.val = 2 then 1 else 0, ?_⟩
    rw [g3d_sum_fin5_Z]
    decide
  · refine ⟨fun e => if e.val = 2 then 1 else 0, ?_⟩
    rw [g3d_sum_fin5_Z3]
    decide
  · intro g L f
    have hAdj : ∀ (a b : Fin 8) (U : Matrix (Fin 2) (Fin 2) ℂ),
        (Vibe.Base.Q8.mat a * U * (Vibe.Base.Q8.mat b)ᴴ)ᴴ =
          Vibe.Base.Q8.mat b * Uᴴ * (Vibe.Base.Q8.mat a)ᴴ := by
      intro a b U
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose,
        Matrix.mul_assoc]
    rcases f with ⟨v, hv⟩
    match v, hv with
    | 0, _ =>
      simp only [g3dCubeFaceMat, g3dCubeGaugeLink, g3dCubeSrc, g3dCubeDst]
      rw [hAdj (g ⟨1, by decide⟩) (g ⟨3, by decide⟩), hAdj (g ⟨0, by decide⟩) (g ⟨1, by decide⟩)]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨0, by decide⟩) (g ⟨2, by decide⟩)
        (g ⟨3, by decide⟩) (g ⟨1, by decide⟩) _ _ _ _
    | 1, _ =>
      simp only [g3dCubeFaceMat, g3dCubeGaugeLink, g3dCubeSrc, g3dCubeDst]
      rw [hAdj (g ⟨5, by decide⟩) (g ⟨7, by decide⟩), hAdj (g ⟨1, by decide⟩) (g ⟨5, by decide⟩)]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨1, by decide⟩) (g ⟨3, by decide⟩)
        (g ⟨7, by decide⟩) (g ⟨5, by decide⟩) _ _ _ _
    | 2, _ =>
      simp only [g3dCubeFaceMat, g3dCubeGaugeLink, g3dCubeSrc, g3dCubeDst]
      rw [hAdj (g ⟨4, by decide⟩) (g ⟨5, by decide⟩), hAdj (g ⟨0, by decide⟩) (g ⟨4, by decide⟩)]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨0, by decide⟩) (g ⟨1, by decide⟩)
        (g ⟨5, by decide⟩) (g ⟨4, by decide⟩) _ _ _ _
    | 3, _ =>
      simp only [g3dCubeFaceMat, g3dCubeGaugeLink, g3dCubeSrc, g3dCubeDst]
      rw [hAdj (g ⟨6, by decide⟩) (g ⟨7, by decide⟩), hAdj (g ⟨4, by decide⟩) (g ⟨6, by decide⟩)]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨4, by decide⟩) (g ⟨5, by decide⟩)
        (g ⟨7, by decide⟩) (g ⟨6, by decide⟩) _ _ _ _
    | 4, _ =>
      simp only [g3dCubeFaceMat, g3dCubeGaugeLink, g3dCubeSrc, g3dCubeDst]
      rw [hAdj (g ⟨2, by decide⟩) (g ⟨6, by decide⟩), hAdj (g ⟨0, by decide⟩) (g ⟨2, by decide⟩)]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨0, by decide⟩) (g ⟨4, by decide⟩)
        (g ⟨6, by decide⟩) (g ⟨2, by decide⟩) _ _ _ _
    | 5, _ =>
      simp only [g3dCubeFaceMat, g3dCubeGaugeLink, g3dCubeSrc, g3dCubeDst]
      rw [hAdj (g ⟨3, by decide⟩) (g ⟨7, by decide⟩), hAdj (g ⟨2, by decide⟩) (g ⟨3, by decide⟩)]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨2, by decide⟩) (g ⟨6, by decide⟩)
        (g ⟨7, by decide⟩) (g ⟨3, by decide⟩) _ _ _ _
  · dsimp only
    rw [g3d_cube_basedFaceMat_q8, g3d_cube_basedFaceMat_q8, g3d_cube_basedFaceMat_q8,
      g3d_cube_basedFaceMat_q8, g3d_cube_basedFaceMat_q8, g3d_cube_basedFaceMat_q8]
    simp only [← Vibe.Base.Q8.mat_mul]
    have hIdx :
        Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul
          (g3dCubeBasedFaceQ8 g3dCubeQ8MisorderCtrl ⟨0, by decide⟩)
          (g3dCubeBasedFaceQ8 g3dCubeQ8MisorderCtrl ⟨2, by decide⟩))
          (g3dCubeBasedFaceQ8 g3dCubeQ8MisorderCtrl ⟨1, by decide⟩))
          (g3dCubeBasedFaceQ8 g3dCubeQ8MisorderCtrl ⟨3, by decide⟩))
          (g3dCubeBasedFaceQ8 g3dCubeQ8MisorderCtrl ⟨4, by decide⟩))
          (g3dCubeBasedFaceQ8 g3dCubeQ8MisorderCtrl ⟨5, by decide⟩) = ⟨1, by decide⟩ := by decide
    rw [hIdx]
    exact g3d_q8_mat_one_ne_one
  · dsimp only
    rw [g3d_cube_basedFaceMat_q8, g3d_cube_basedFaceMat_q8, g3d_cube_basedFaceMat_q8,
      g3d_cube_basedFaceMat_q8, g3d_cube_basedFaceMat_q8]
    simp only [← Vibe.Base.Q8.mat_mul]
    have hIdx :
        Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul
          (g3dCubeBasedFaceQ8 g3dCubeQ8Broken5Ctrl ⟨0, by decide⟩)
          (g3dCubeBasedFaceQ8 g3dCubeQ8Broken5Ctrl ⟨1, by decide⟩))
          (g3dCubeBasedFaceQ8 g3dCubeQ8Broken5Ctrl ⟨2, by decide⟩))
          (g3dCubeBasedFaceQ8 g3dCubeQ8Broken5Ctrl ⟨3, by decide⟩))
          (g3dCubeBasedFaceQ8 g3dCubeQ8Broken5Ctrl ⟨4, by decide⟩) = ⟨1, by decide⟩ := by decide
    rw [hIdx]
    exact g3d_q8_mat_one_ne_one
  · intro g_sq β
    have hzx := g3d_unitary_mul (g3dCube1UPlaq 5 β) (g3dCube1UPlaq 2 β)
      (g3d_cube1_uplaq_unitary 5 β).1 (g3d_cube1_uplaq_unitary 5 β).2
      (g3d_cube1_uplaq_unitary 2 β).1 (g3d_cube1_uplaq_unitary 2 β).2
    have hyz := g3d_unitary_mul (g3dCube1UPlaq 1 β) (g3dCube1UPlaq 4 β)
      (g3d_cube1_uplaq_unitary 1 β).1 (g3d_cube1_uplaq_unitary 1 β).2
      (g3d_cube1_uplaq_unitary 4 β).1 (g3d_cube1_uplaq_unitary 4 β).2
    have hxy := g3d_unitary_mul (g3dCube1UPlaq 3 β) (g3dCube1UPlaq 0 β)
      (g3d_cube1_uplaq_unitary 3 β).1 (g3d_cube1_uplaq_unitary 3 β).2
      (g3d_cube1_uplaq_unitary 0 β).1 (g3d_cube1_uplaq_unitary 0 β).2
    have h1 := g3d_unitary_mul _ _ hzx.1 hzx.2 hyz.1 hyz.2
    have h2 := g3d_unitary_mul _ _ h1.1 h1.2 hxy.1 hxy.2
    have h3 := g3d_unitary_mul _ _ h2.1 h2.2
      (g3d_cube1_uelec_unitary g_sq).1 (g3d_cube1_uelec_unitary g_sq).2
    exact ⟨h3.1, h3.2, Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul _ h3.1⟩
  · intro β₁ β₂
    exact ⟨g3d_cube1_uplaq_comm 0 3 β₁ β₂,
      g3d_cube1_uplaq_comm 4 1 β₁ β₂,
      g3d_cube1_uplaq_comm 2 5 β₁ β₂⟩

/-! ## Section 2: 3D 2-Cube Brick (`3 x 2 x 2`) Local Gauss Invariance & Spatial Light Cone -/

/-- Exact 20-edge `GF(3)` basis state on the 3D 2-cube brick (`3 x 2 x 2`, `dim = 3^20`).
    Vertices `v = x + 3 y + 6 z ∈ {0..11}` (`x ∈ {0, 1, 2}`, `y, z ∈ {0, 1}`).
    `e8: 0→3` lies on left face `P_left` (`x = 0`), `e9: 1→4` lies on middle face `P_mid` (`x = 1`),
    and `e10: 2→5` lies on right face `P_right` (`x = 2`). -/
structure Cube2State where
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
  e10 : ZMod 3
  e11 : ZMod 3
  e12 : ZMod 3
  e13 : ZMod 3
  e14 : ZMod 3
  e15 : ZMod 3
  e16 : ZMod 3
  e17 : ZMod 3
  e18 : ZMod 3
  e19 : ZMod 3
  deriving DecidableEq

private def cube2StateEquiv :
    Cube2State ≃
      (((ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3)) × ((ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3))) ×
      (((ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3)) × ((ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3))) ×
      ((ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3)) where
  toFun s :=
    ((((s.e0, s.e1), (s.e2, s.e3)), ((s.e4, s.e5), (s.e6, s.e7))),
     (((s.e8, s.e9), (s.e10, s.e11)), ((s.e12, s.e13), (s.e14, s.e15))),
     ((s.e16, s.e17), (s.e18, s.e19)))
  invFun x :=
    ⟨x.1.1.1.1, x.1.1.1.2, x.1.1.2.1, x.1.1.2.2,
     x.1.2.1.1, x.1.2.1.2, x.1.2.2.1, x.1.2.2.2,
     x.2.1.1.1.1, x.2.1.1.1.2, x.2.1.1.2.1, x.2.1.1.2.2,
     x.2.1.2.1.1, x.2.1.2.1.2, x.2.1.2.2.1, x.2.1.2.2.2,
     x.2.2.1.1, x.2.2.1.2, x.2.2.2.1, x.2.2.2.2⟩
  left_inv s := by cases s; rfl
  right_inv x := by
    rcases x with
      ⟨⟨⟨⟨_, _⟩, ⟨_, _⟩⟩, ⟨⟨_, _⟩, ⟨_, _⟩⟩⟩,
       ⟨⟨⟨_, _⟩, ⟨_, _⟩⟩, ⟨⟨_, _⟩, ⟨_, _⟩⟩⟩,
       ⟨⟨_, _⟩, ⟨_, _⟩⟩⟩
    rfl

instance : Fintype Cube2State :=
  Fintype.ofEquiv _ cube2StateEquiv.symm

/-- Read the `e`-th `GF(3)` link flux on `Cube2State`. -/
def g3dBrick2LinkGet (s : Cube2State) (e : Fin 20) : ZMod 3 :=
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
  | 9 => s.e9
  | 10 => s.e10
  | 11 => s.e11
  | 12 => s.e12
  | 13 => s.e13
  | 14 => s.e14
  | 15 => s.e15
  | 16 => s.e16
  | 17 => s.e17
  | 18 => s.e18
  | _ => s.e19

/-- Exact `ZMod 3` local Gauss-law eigenvalue at vertex `v : Fin 12` on `Cube2State`. -/
def g3dBrick2GaussZ3 (v : Fin 12) (s : Cube2State) : ZMod 3 :=
  match v.val with
  | 0 => s.e0 + s.e8 + s.e14
  | 1 => s.e1 + s.e9 + s.e15 - s.e0
  | 2 => s.e10 + s.e16 - s.e1
  | 3 => s.e2 + s.e17 - s.e8
  | 4 => s.e3 + s.e18 - s.e2 - s.e9
  | 5 => s.e19 - s.e3 - s.e10
  | 6 => s.e4 + s.e11 - s.e14
  | 7 => s.e5 + s.e12 - s.e4 - s.e15
  | 8 => s.e13 - s.e5 - s.e16
  | 9 => s.e6 - s.e11 - s.e17
  | 10 => s.e7 - s.e6 - s.e12 - s.e18
  | _ => -s.e7 - s.e13 - s.e19

/-- Local weight-4 plaquette shift `P_p` (`p : Fin 11`) on the 3D 2-cube brick `Cube2State`. -/
def g3dBrick2PlaqShift (p : Fin 11) (s : Cube2State) : Cube2State :=
  match p.val with
  | 0 => { s with e0 := s.e0 + 1, e9 := s.e9 + 1, e2 := s.e2 - 1, e8 := s.e8 - 1 }
  | 1 => { s with e1 := s.e1 + 1, e10 := s.e10 + 1, e3 := s.e3 - 1, e9 := s.e9 - 1 }
  | 2 => { s with e4 := s.e4 + 1, e12 := s.e12 + 1, e6 := s.e6 - 1, e11 := s.e11 - 1 }
  | 3 => { s with e5 := s.e5 + 1, e13 := s.e13 + 1, e7 := s.e7 - 1, e12 := s.e12 - 1 }
  | 4 => { s with e8 := s.e8 + 1, e17 := s.e17 + 1, e11 := s.e11 - 1, e14 := s.e14 - 1 }
  | 5 => { s with e9 := s.e9 + 1, e18 := s.e18 + 1, e12 := s.e12 - 1, e15 := s.e15 - 1 }
  | 6 => { s with e10 := s.e10 + 1, e19 := s.e19 + 1, e13 := s.e13 - 1, e16 := s.e16 - 1 }
  | 7 => { s with e0 := s.e0 + 1, e15 := s.e15 + 1, e4 := s.e4 - 1, e14 := s.e14 - 1 }
  | 8 => { s with e1 := s.e1 + 1, e16 := s.e16 + 1, e5 := s.e5 - 1, e15 := s.e15 - 1 }
  | 9 => { s with e2 := s.e2 + 1, e18 := s.e18 + 1, e6 := s.e6 - 1, e17 := s.e17 - 1 }
  | _ => { s with e3 := s.e3 + 1, e19 := s.e19 + 1, e7 := s.e7 - 1, e18 := s.e18 - 1 }

/-- Inverse local weight-4 plaquette shift `P_p⁻¹` (`p : Fin 11`) on `Cube2State`. -/
def g3dBrick2PlaqShiftInv (p : Fin 11) (s : Cube2State) : Cube2State :=
  match p.val with
  | 0 => { s with e0 := s.e0 - 1, e9 := s.e9 - 1, e2 := s.e2 + 1, e8 := s.e8 + 1 }
  | 1 => { s with e1 := s.e1 - 1, e10 := s.e10 - 1, e3 := s.e3 + 1, e9 := s.e9 + 1 }
  | 2 => { s with e4 := s.e4 - 1, e12 := s.e12 - 1, e6 := s.e6 + 1, e11 := s.e11 + 1 }
  | 3 => { s with e5 := s.e5 - 1, e13 := s.e13 - 1, e7 := s.e7 + 1, e12 := s.e12 + 1 }
  | 4 => { s with e8 := s.e8 - 1, e17 := s.e17 - 1, e11 := s.e11 + 1, e14 := s.e14 + 1 }
  | 5 => { s with e9 := s.e9 - 1, e18 := s.e18 - 1, e12 := s.e12 + 1, e15 := s.e15 + 1 }
  | 6 => { s with e10 := s.e10 - 1, e19 := s.e19 - 1, e13 := s.e13 + 1, e16 := s.e16 + 1 }
  | 7 => { s with e0 := s.e0 - 1, e15 := s.e15 - 1, e4 := s.e4 + 1, e14 := s.e14 + 1 }
  | 8 => { s with e1 := s.e1 - 1, e16 := s.e16 - 1, e5 := s.e5 + 1, e15 := s.e15 + 1 }
  | 9 => { s with e2 := s.e2 - 1, e18 := s.e18 - 1, e6 := s.e6 + 1, e17 := s.e17 + 1 }
  | _ => { s with e3 := s.e3 - 1, e19 := s.e19 - 1, e7 := s.e7 + 1, e18 := s.e18 + 1 }

/-- Total electric-flux squared energy on `Cube2State`. -/
def g3dBrick2TotalElecSqR (s : Cube2State) : ℝ :=
  g3dElecSqR s.e0 + g3dElecSqR s.e1 + g3dElecSqR s.e2 + g3dElecSqR s.e3 +
  g3dElecSqR s.e4 + g3dElecSqR s.e5 + g3dElecSqR s.e6 + g3dElecSqR s.e7 +
  g3dElecSqR s.e8 + g3dElecSqR s.e9 + g3dElecSqR s.e10 + g3dElecSqR s.e11 +
  g3dElecSqR s.e12 + g3dElecSqR s.e13 + g3dElecSqR s.e14 + g3dElecSqR s.e15 +
  g3dElecSqR s.e16 + g3dElecSqR s.e17 + g3dElecSqR s.e18 + g3dElecSqR s.e19

/-- Complex diagonal local Gauss-law operator `G_v` on `Cube2State`. -/
noncomputable def g3dBrick2Gauss (v : Fin 12) : Matrix Cube2State Cube2State ℂ :=
  Matrix.diagonal fun s => ((g3dBrick2GaussZ3 v s).val : ℂ)

/-- Complex diagonal local electric-link observable `E_e` on `Cube2State`. -/
noncomputable def g3dBrick2LinkObs (e : Fin 20) : Matrix Cube2State Cube2State ℂ :=
  Matrix.diagonal fun s => ((g3dBrick2LinkGet s e).val : ℂ)

/-- Exact unitary electric-flux layer on `Cube2State`. -/
noncomputable def g3dBrick2UElec (g_sq : ℝ) : Matrix Cube2State Cube2State ℂ :=
  Matrix.diagonal fun s => Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dBrick2TotalElecSqR s)

/-- Local weight-4 plaquette projector `Π_{0,p}` on `Cube2State`. -/
noncomputable def g3dBrick2PlaqProj0 (p : Fin 11) : Matrix Cube2State Cube2State ℂ :=
  ((1 / 3 : ℝ) : ℂ) •
    ((1 : Matrix Cube2State Cube2State ℂ) +
      g3dPermMat (g3dBrick2PlaqShift p) + g3dPermMat (g3dBrick2PlaqShiftInv p))

/-- Exact unitary local weight-4 plaquette gate `U_p(β)` on `Cube2State`. -/
noncomputable def g3dBrick2UPlaq (p : Fin 11) (β : ℝ) : Matrix Cube2State Cube2State ℂ :=
  Vibe.Base.RealAnalysis.phaseC (-2 * β) • g3dBrick2PlaqProj0 p +
  Vibe.Base.RealAnalysis.phaseC β •
    ((1 : Matrix Cube2State Cube2State ℂ) - g3dBrick2PlaqProj0 p)

/-- Complete 11-plaquette 3D 2-cube brick brickwork QCA beat `U_brick = U_zx * U_yz * U_xy * U_elec`. -/
noncomputable def g3dBrick2U (g_sq β : ℝ) : Matrix Cube2State Cube2State ℂ :=
  (g3dBrick2UPlaq 10 β * g3dBrick2UPlaq 9 β * g3dBrick2UPlaq 8 β * g3dBrick2UPlaq 7 β) *
  (g3dBrick2UPlaq 6 β * g3dBrick2UPlaq 5 β * g3dBrick2UPlaq 4 β) *
  (g3dBrick2UPlaq 3 β * g3dBrick2UPlaq 2 β * g3dBrick2UPlaq 1 β * g3dBrick2UPlaq 0 β) *
  g3dBrick2UElec g_sq

private def g3dBrick2Add (s t : Cube2State) : Cube2State :=
  ⟨s.e0 + t.e0, s.e1 + t.e1, s.e2 + t.e2, s.e3 + t.e3,
   s.e4 + t.e4, s.e5 + t.e5, s.e6 + t.e6, s.e7 + t.e7,
   s.e8 + t.e8, s.e9 + t.e9, s.e10 + t.e10, s.e11 + t.e11,
   s.e12 + t.e12, s.e13 + t.e13, s.e14 + t.e14, s.e15 + t.e15,
   s.e16 + t.e16, s.e17 + t.e17, s.e18 + t.e18, s.e19 + t.e19⟩

private def g3dBrick2Neg (s : Cube2State) : Cube2State :=
  ⟨-s.e0, -s.e1, -s.e2, -s.e3, -s.e4, -s.e5, -s.e6, -s.e7,
   -s.e8, -s.e9, -s.e10, -s.e11, -s.e12, -s.e13, -s.e14, -s.e15,
   -s.e16, -s.e17, -s.e18, -s.e19⟩

private def g3dBrick2PlaqDelta (p : Fin 11) : Cube2State :=
  match p.val with
  | 0 => ⟨1, 0, -1, 0, 0, 0, 0, 0, -1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0⟩
  | 1 => ⟨0, 1, 0, -1, 0, 0, 0, 0, 0, -1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0⟩
  | 2 => ⟨0, 0, 0, 0, 1, 0, -1, 0, 0, 0, 0, -1, 1, 0, 0, 0, 0, 0, 0, 0⟩
  | 3 => ⟨0, 0, 0, 0, 0, 1, 0, -1, 0, 0, 0, 0, -1, 1, 0, 0, 0, 0, 0, 0⟩
  | 4 => ⟨0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, 1, 0, 0⟩
  | 5 => ⟨0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, 1, 0⟩
  | 6 => ⟨0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, 1⟩
  | 7 => ⟨1, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 1, 0, 0, 0, 0⟩
  | 8 => ⟨0, 1, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 1, 0, 0, 0⟩
  | 9 => ⟨0, 0, 1, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 1, 0⟩
  | _ => ⟨0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 1⟩

private theorem g3d_brick2_plaq_eq_add (p : Fin 11) (s : Cube2State) :
    g3dBrick2PlaqShift p s = g3dBrick2Add s (g3dBrick2PlaqDelta p) := by
  rcases p with ⟨v, hv⟩
  match v, hv with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ | 6, _ | 7, _ | 8, _ | 9, _ | 10, _ =>
    rcases s with ⟨e0, e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11, e12, e13, e14, e15, e16, e17, e18, e19⟩
    simp [g3dBrick2PlaqShift, g3dBrick2Add, g3dBrick2PlaqDelta, sub_eq_add_neg]

private theorem g3d_brick2_plaqInv_eq_add (p : Fin 11) (s : Cube2State) :
    g3dBrick2PlaqShiftInv p s = g3dBrick2Add s (g3dBrick2Neg (g3dBrick2PlaqDelta p)) := by
  rcases p with ⟨v, hv⟩
  match v, hv with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ | 6, _ | 7, _ | 8, _ | 9, _ | 10, _ =>
    rcases s with ⟨e0, e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11, e12, e13, e14, e15, e16, e17, e18, e19⟩
    simp [g3dBrick2PlaqShiftInv, g3dBrick2Add, g3dBrick2Neg, g3dBrick2PlaqDelta, sub_eq_add_neg]

private theorem g3d_brick2_add_right_comm (s a b : Cube2State) :
    g3dBrick2Add (g3dBrick2Add s a) b = g3dBrick2Add (g3dBrick2Add s b) a := by
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _⟩
  rcases a with ⟨_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _⟩
  rcases b with ⟨_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dBrick2Add, g3d_zmod3_add_right_comm]

private theorem g3d_brick2_plaq_inv_left (p : Fin 11) (s : Cube2State) :
    g3dBrick2PlaqShiftInv p (g3dBrick2PlaqShift p s) = s := by
  rw [g3d_brick2_plaqInv_eq_add, g3d_brick2_plaq_eq_add]
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dBrick2Add, g3dBrick2Neg, g3d_zmod3_add_neg_cancel]

private theorem g3d_brick2_plaq_inv_right (p : Fin 11) (s : Cube2State) :
    g3dBrick2PlaqShift p (g3dBrick2PlaqShiftInv p s) = s := by
  rw [g3d_brick2_plaq_eq_add, g3d_brick2_plaqInv_eq_add]
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dBrick2Add, g3dBrick2Neg, g3d_zmod3_neg_add_cancel]

private theorem g3d_brick2_plaq_sq (p : Fin 11) (s : Cube2State) :
    g3dBrick2PlaqShift p (g3dBrick2PlaqShift p s) = g3dBrick2PlaqShiftInv p s := by
  rw [g3d_brick2_plaq_eq_add, g3d_brick2_plaq_eq_add, g3d_brick2_plaqInv_eq_add]
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dBrick2Add, g3dBrick2Neg, g3d_zmod3_add_twice]

private theorem g3d_brick2_plaq_inv_sq (p : Fin 11) (s : Cube2State) :
    g3dBrick2PlaqShiftInv p (g3dBrick2PlaqShiftInv p s) = g3dBrick2PlaqShift p s := by
  rw [g3d_brick2_plaqInv_eq_add, g3d_brick2_plaqInv_eq_add, g3d_brick2_plaq_eq_add]
  rcases s with ⟨_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _⟩
  simp only [g3dBrick2Add, g3dBrick2Neg, g3d_zmod3_neg_twice]

private theorem g3d_brick2_uplaq_unitary (p : Fin 11) (β : ℝ) :
    (g3dBrick2UPlaq p β)ᴴ * g3dBrick2UPlaq p β = 1 ∧
    g3dBrick2UPlaq p β * (g3dBrick2UPlaq p β)ᴴ = 1 :=
  g3d_z3_cycle_uplaq_unitary (g3dBrick2PlaqShift p) (g3dBrick2PlaqShiftInv p)
    (g3d_brick2_plaq_inv_left p) (g3d_brick2_plaq_inv_right p)
    (g3d_brick2_plaq_sq p) (g3d_brick2_plaq_inv_sq p) β

private theorem g3d_brick2_uelec_unitary (g_sq : ℝ) :
    (g3dBrick2UElec g_sq)ᴴ * g3dBrick2UElec g_sq = 1 ∧
    g3dBrick2UElec g_sq * (g3dBrick2UElec g_sq)ᴴ = 1 := by
  constructor
  · unfold g3dBrick2UElec
    rw [g3d_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 : (fun s : Cube2State =>
        star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dBrick2TotalElecSqR s)) *
        Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dBrick2TotalElecSqR s)) = fun _ => 1 := by
      funext s; rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj_mul]
    rw [h1, Matrix.diagonal_one]
  · unfold g3dBrick2UElec
    rw [g3d_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 : (fun s : Cube2State =>
        Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dBrick2TotalElecSqR s) *
        star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * g3dBrick2TotalElecSqR s))) = fun _ => 1 := by
      funext s; rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_mul_conj]
    rw [h1, Matrix.diagonal_one]

private theorem g3d_brick2_gauss_add (v : Fin 12) (s d : Cube2State) :
    g3dBrick2GaussZ3 v (g3dBrick2Add s d) = g3dBrick2GaussZ3 v s + g3dBrick2GaussZ3 v d := by
  rcases v with ⟨k, hk⟩
  match k, hk with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ | 6, _ | 7, _ | 8, _ | 9, _ | 10, _ | 11, _ =>
    simp only [g3dBrick2GaussZ3, g3dBrick2Add]; ring

private theorem g3d_brick2_gauss_neg (v : Fin 12) (d : Cube2State) :
    g3dBrick2GaussZ3 v (g3dBrick2Neg d) = -g3dBrick2GaussZ3 v d := by
  rcases v with ⟨k, hk⟩
  match k, hk with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ | 6, _ | 7, _ | 8, _ | 9, _ | 10, _ | 11, _ =>
    simp only [g3dBrick2GaussZ3, g3dBrick2Neg]; ring

private theorem g3d_brick2_gauss_delta_zero :
    ∀ (p : Fin 11) (v : Fin 12), g3dBrick2GaussZ3 v (g3dBrick2PlaqDelta p) = 0 := by
  decide

private theorem g3d_brick2_gauss_plaq (p : Fin 11) (v : Fin 12) (s : Cube2State) :
    g3dBrick2GaussZ3 v (g3dBrick2PlaqShift p s) = g3dBrick2GaussZ3 v s := by
  rw [g3d_brick2_plaq_eq_add, g3d_brick2_gauss_add, g3d_brick2_gauss_delta_zero, add_zero]

private theorem g3d_brick2_gauss_plaq_inv (p : Fin 11) (v : Fin 12) (s : Cube2State) :
    g3dBrick2GaussZ3 v (g3dBrick2PlaqShiftInv p s) = g3dBrick2GaussZ3 v s := by
  rw [g3d_brick2_plaqInv_eq_add, g3d_brick2_gauss_add, g3d_brick2_gauss_neg,
    g3d_brick2_gauss_delta_zero, neg_zero, add_zero]

private theorem g3d_brick2_uplaq_comm (p q : Fin 11) (β₁ β₂ : ℝ) :
    g3dBrick2UPlaq p β₁ * g3dBrick2UPlaq q β₂ = g3dBrick2UPlaq q β₂ * g3dBrick2UPlaq p β₁ := by
  apply g3d_z3_uplaq_comm_uplaq
  · intro s; simp only [g3d_brick2_plaq_eq_add]; exact g3d_brick2_add_right_comm s _ _
  · intro s; simp only [g3d_brick2_plaq_eq_add, g3d_brick2_plaqInv_eq_add]; exact g3d_brick2_add_right_comm s _ _
  · intro s; simp only [g3d_brick2_plaq_eq_add, g3d_brick2_plaqInv_eq_add]; exact g3d_brick2_add_right_comm s _ _
  · intro s; simp only [g3d_brick2_plaqInv_eq_add]; exact g3d_brick2_add_right_comm s _ _

private theorem g3d_brick2_uplaq_cancel_e8 (p : Fin 11) (β : ℝ)
    (h1 : ∀ s, (g3dBrick2PlaqShift p s).e8 = s.e8)
    (h2 : ∀ s, (g3dBrick2PlaqShiftInv p s).e8 = s.e8) :
    (g3dBrick2UPlaq p β)ᴴ * g3dBrick2LinkObs 8 * g3dBrick2UPlaq p β = g3dBrick2LinkObs 8 := by
  have hC : g3dBrick2UPlaq p β * g3dBrick2LinkObs 8 = g3dBrick2LinkObs 8 * g3dBrick2UPlaq p β :=
    g3d_z3_uplaq_comm_diag (g3dBrick2PlaqShift p) (g3dBrick2PlaqShiftInv p) β _
      (fun s => by change ((g3dBrick2PlaqShift p s).e8.val : ℂ) = (s.e8.val : ℂ); rw [h1 s])
      (fun s => by change ((g3dBrick2PlaqShiftInv p s).e8.val : ℂ) = (s.e8.val : ℂ); rw [h2 s])
  calc (g3dBrick2UPlaq p β)ᴴ * g3dBrick2LinkObs 8 * g3dBrick2UPlaq p β
      = (g3dBrick2UPlaq p β)ᴴ * (g3dBrick2LinkObs 8 * g3dBrick2UPlaq p β) := by simp only [Matrix.mul_assoc]
    _ = (g3dBrick2UPlaq p β)ᴴ * (g3dBrick2UPlaq p β * g3dBrick2LinkObs 8) := by rw [← hC]
    _ = ((g3dBrick2UPlaq p β)ᴴ * g3dBrick2UPlaq p β) * g3dBrick2LinkObs 8 := by simp only [Matrix.mul_assoc]
    _ = 1 * g3dBrick2LinkObs 8 := by rw [(g3d_brick2_uplaq_unitary p β).1]
    _ = g3dBrick2LinkObs 8 := Matrix.one_mul _

private theorem g3d_brick2_heis_e8_reduce (g_sq β : ℝ) :
    (g3dBrick2U g_sq β)ᴴ * g3dBrick2LinkObs 8 * g3dBrick2U g_sq β =
      (g3dBrick2UElec g_sq)ᴴ *
        ((g3dBrick2UPlaq 0 β)ᴴ *
          ((g3dBrick2UPlaq 4 β)ᴴ * g3dBrick2LinkObs 8 * g3dBrick2UPlaq 4 β) *
          g3dBrick2UPlaq 0 β) *
        g3dBrick2UElec g_sq := by
  let U := fun p : Fin 11 => g3dBrick2UPlaq p β
  have hComm : ∀ p q : Fin 11, U p * U q = U q * U p := fun p q => g3d_brick2_uplaq_comm p q β β
  have hCommR : ∀ (p q : Fin 11) (X : Matrix Cube2State Cube2State ℂ),
      U p * (U q * X) = U q * (U p * X) := by
    intro p q X
    rw [← Matrix.mul_assoc, hComm p q, Matrix.mul_assoc]
  have hRearrFull :
      ((U 10 * U 9 * U 8 * U 7) * (U 6 * U 5 * U 4) * (U 3 * U 2 * U 1 * U 0)) *
          g3dBrick2UElec g_sq =
        U 10 * (U 9 * (U 8 * (U 7 * (U 6 * (U 5 *
          (U 3 * (U 2 * (U 1 * (U 4 * (U 0 * g3dBrick2UElec g_sq)))))))))) := by
    simp only [Matrix.mul_assoc]
    rw [hCommR 4 3, hCommR 4 2, hCommR 4 1]
  have hStep : ∀ (p : Fin 11) (B : Matrix Cube2State Cube2State ℂ),
      (U p)ᴴ * g3dBrick2LinkObs 8 * U p = g3dBrick2LinkObs 8 →
      (U p * B)ᴴ * g3dBrick2LinkObs 8 * (U p * B) = Bᴴ * g3dBrick2LinkObs 8 * B := by
    intro p B hp
    rw [Matrix.conjTranspose_mul]
    calc Bᴴ * (U p)ᴴ * g3dBrick2LinkObs 8 * (U p * B)
        = Bᴴ * ((U p)ᴴ * g3dBrick2LinkObs 8 * U p) * B := by simp only [Matrix.mul_assoc]
      _ = Bᴴ * g3dBrick2LinkObs 8 * B := by rw [hp]
  have hc10 : (U 10)ᴴ * g3dBrick2LinkObs 8 * U 10 = g3dBrick2LinkObs 8 :=
    g3d_brick2_uplaq_cancel_e8 10 β (fun _ => rfl) (fun _ => rfl)
  have hc9 : (U 9)ᴴ * g3dBrick2LinkObs 8 * U 9 = g3dBrick2LinkObs 8 :=
    g3d_brick2_uplaq_cancel_e8 9 β (fun _ => rfl) (fun _ => rfl)
  have hc8 : (U 8)ᴴ * g3dBrick2LinkObs 8 * U 8 = g3dBrick2LinkObs 8 :=
    g3d_brick2_uplaq_cancel_e8 8 β (fun _ => rfl) (fun _ => rfl)
  have hc7 : (U 7)ᴴ * g3dBrick2LinkObs 8 * U 7 = g3dBrick2LinkObs 8 :=
    g3d_brick2_uplaq_cancel_e8 7 β (fun _ => rfl) (fun _ => rfl)
  have hc6 : (U 6)ᴴ * g3dBrick2LinkObs 8 * U 6 = g3dBrick2LinkObs 8 :=
    g3d_brick2_uplaq_cancel_e8 6 β (fun _ => rfl) (fun _ => rfl)
  have hc5 : (U 5)ᴴ * g3dBrick2LinkObs 8 * U 5 = g3dBrick2LinkObs 8 :=
    g3d_brick2_uplaq_cancel_e8 5 β (fun _ => rfl) (fun _ => rfl)
  have hc3 : (U 3)ᴴ * g3dBrick2LinkObs 8 * U 3 = g3dBrick2LinkObs 8 :=
    g3d_brick2_uplaq_cancel_e8 3 β (fun _ => rfl) (fun _ => rfl)
  have hc2 : (U 2)ᴴ * g3dBrick2LinkObs 8 * U 2 = g3dBrick2LinkObs 8 :=
    g3d_brick2_uplaq_cancel_e8 2 β (fun _ => rfl) (fun _ => rfl)
  have hc1 : (U 1)ᴴ * g3dBrick2LinkObs 8 * U 1 = g3dBrick2LinkObs 8 :=
    g3d_brick2_uplaq_cancel_e8 1 β (fun _ => rfl) (fun _ => rfl)
  unfold g3dBrick2U
  change (((U 10 * U 9 * U 8 * U 7) * (U 6 * U 5 * U 4) * (U 3 * U 2 * U 1 * U 0)) *
      g3dBrick2UElec g_sq)ᴴ * g3dBrick2LinkObs 8 *
    (((U 10 * U 9 * U 8 * U 7) * (U 6 * U 5 * U 4) * (U 3 * U 2 * U 1 * U 0)) *
      g3dBrick2UElec g_sq) = _
  rw [hRearrFull]
  rw [hStep 10 _ hc10, hStep 9 _ hc9, hStep 8 _ hc8, hStep 7 _ hc7,
    hStep 6 _ hc6, hStep 5 _ hc5, hStep 3 _ hc3, hStep 2 _ hc2, hStep 1 _ hc1]
  simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
  rfl

private theorem g3d_brick2_uplaq_expand (p : Fin 11) (β : ℝ) :
    ∃ a b : ℂ,
      g3dBrick2UPlaq p β =
        a • (1 : Matrix Cube2State Cube2State ℂ) +
        b • g3dPermMat (g3dBrick2PlaqShift p) +
        b • g3dPermMat (g3dBrick2PlaqShiftInv p) ∧
      (g3dBrick2UPlaq p β)ᴴ =
        star a • (1 : Matrix Cube2State Cube2State ℂ) +
        star b • g3dPermMat (g3dBrick2PlaqShift p) +
        star b • g3dPermMat (g3dBrick2PlaqShiftInv p) := by
  let p0 : ℂ := Vibe.Base.RealAnalysis.phaseC (-2 * β)
  let p1 : ℂ := Vibe.Base.RealAnalysis.phaseC β
  let a : ℂ := p0 * ((1 / 3 : ℝ) : ℂ) + p1 * (1 - ((1 / 3 : ℝ) : ℂ))
  let b : ℂ := (p0 - p1) * ((1 / 3 : ℝ) : ℂ)
  have hEq :
      g3dBrick2UPlaq p β =
        a • (1 : Matrix Cube2State Cube2State ℂ) +
        b • g3dPermMat (g3dBrick2PlaqShift p) +
        b • g3dPermMat (g3dBrick2PlaqShiftInv p) := by
    unfold g3dBrick2UPlaq g3dBrick2PlaqProj0
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, a, b, p0, p1]
    ring
  have hPdag : (g3dPermMat (g3dBrick2PlaqShift p))ᴴ = g3dPermMat (g3dBrick2PlaqShiftInv p) :=
    g3d_permMat_conjTranspose _ _ (g3d_brick2_plaq_inv_left p) (g3d_brick2_plaq_inv_right p)
  have hP2dag : (g3dPermMat (g3dBrick2PlaqShiftInv p))ᴴ = g3dPermMat (g3dBrick2PlaqShift p) :=
    g3d_permMat_conjTranspose _ _ (g3d_brick2_plaq_inv_right p) (g3d_brick2_plaq_inv_left p)
  refine ⟨a, b, hEq, ?_⟩
  rw [hEq]
  simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
    hPdag, hP2dag]
  ext i j; simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]; ring

private theorem g3d_brick2_conj_uplaq_preserve_e10 (p : Fin 11) (β : ℝ)
    (h1 : ∀ x, (g3dBrick2PlaqShift p x).e10 = x.e10)
    (h2 : ∀ x, (g3dBrick2PlaqShiftInv p x).e10 = x.e10)
    (M : Matrix Cube2State Cube2State ℂ)
    (hM : ∀ s t : Cube2State, s.e10 ≠ t.e10 → M s t = 0) :
    ∀ s t : Cube2State, s.e10 ≠ t.e10 →
      ((g3dBrick2UPlaq p β)ᴴ * M * g3dBrick2UPlaq p β) s t = 0 := by
  obtain ⟨a, b, hU, hUd⟩ := g3d_brick2_uplaq_expand p β
  intro s t hNe
  rw [hUd, hU]
  simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one,
    smul_smul, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, g3d_permMat_mul,
    g3d_mul_permMat_bij (g3dBrick2PlaqShift p) (g3dBrick2PlaqShiftInv p)
      (g3d_brick2_plaq_inv_left p) (g3d_brick2_plaq_inv_right p),
    g3d_mul_permMat_bij (g3dBrick2PlaqShiftInv p) (g3dBrick2PlaqShift p)
      (g3d_brick2_plaq_inv_right p) (g3d_brick2_plaq_inv_left p)]
  rw [hM s t hNe,
    hM s (g3dBrick2PlaqShiftInv p t) (by rw [h2 t]; exact hNe),
    hM s (g3dBrick2PlaqShift p t) (by rw [h1 t]; exact hNe),
    hM (g3dBrick2PlaqShift p s) t (by rw [h1 s]; exact hNe),
    hM (g3dBrick2PlaqShift p s) (g3dBrick2PlaqShiftInv p t) (by rw [h1 s, h2 t]; exact hNe),
    hM (g3dBrick2PlaqShift p s) (g3dBrick2PlaqShift p t) (by rw [h1 s, h1 t]; exact hNe),
    hM (g3dBrick2PlaqShiftInv p s) t (by rw [h2 s]; exact hNe),
    hM (g3dBrick2PlaqShiftInv p s) (g3dBrick2PlaqShiftInv p t) (by rw [h2 s, h2 t]; exact hNe),
    hM (g3dBrick2PlaqShiftInv p s) (g3dBrick2PlaqShift p t) (by rw [h2 s, h1 t]; exact hNe)]
  ring

private def g3dBrick2Zero : Cube2State :=
  ⟨0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0⟩

private theorem g3d_phaseC_neg_pi :
    Vibe.Base.RealAnalysis.phaseC (-2 * (Real.pi / 2)) = -1 := by
  have hArg : -2 * (Real.pi / 2) = -Real.pi := by ring
  rw [hArg, Vibe.Base.RealAnalysis.phaseC_eq, Real.cos_neg, Real.sin_neg,
    Real.cos_pi, Real.sin_pi]
  simp only [Complex.ofReal_neg, Complex.ofReal_one, Complex.ofReal_zero, neg_zero, zero_mul,
    add_zero]

private theorem g3d_phaseC_pi_div_two :
    Vibe.Base.RealAnalysis.phaseC (Real.pi / 2) = Complex.I := by
  rw [Vibe.Base.RealAnalysis.phaseC_eq, Real.cos_pi_div_two, Real.sin_pi_div_two]
  simp only [Complex.ofReal_zero, Complex.ofReal_one, zero_add, one_mul]

private theorem g3d_brick2_uplaq_pi2 (p : Fin 11) :
    let a : ℂ := ((-1 : ℂ) + (2 : ℂ) * Complex.I) / 3
    let b : ℂ := ((-1 : ℂ) - Complex.I) / 3
    g3dBrick2UPlaq p (Real.pi / 2) =
      a • (1 : Matrix Cube2State Cube2State ℂ) +
      b • g3dPermMat (g3dBrick2PlaqShift p) +
      b • g3dPermMat (g3dBrick2PlaqShiftInv p) ∧
    (g3dBrick2UPlaq p (Real.pi / 2))ᴴ =
      star a • (1 : Matrix Cube2State Cube2State ℂ) +
      star b • g3dPermMat (g3dBrick2PlaqShift p) +
      star b • g3dPermMat (g3dBrick2PlaqShiftInv p) := by
  intro a b
  have hEq :
      g3dBrick2UPlaq p (Real.pi / 2) =
        a • (1 : Matrix Cube2State Cube2State ℂ) +
        b • g3dPermMat (g3dBrick2PlaqShift p) +
        b • g3dPermMat (g3dBrick2PlaqShiftInv p) := by
    unfold g3dBrick2UPlaq g3dBrick2PlaqProj0
    rw [g3d_phaseC_neg_pi, g3d_phaseC_pi_div_two]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, a, b]
    push_cast; ring
  have hPdag : (g3dPermMat (g3dBrick2PlaqShift p))ᴴ = g3dPermMat (g3dBrick2PlaqShiftInv p) :=
    g3d_permMat_conjTranspose _ _ (g3d_brick2_plaq_inv_left p) (g3d_brick2_plaq_inv_right p)
  have hP2dag : (g3dPermMat (g3dBrick2PlaqShiftInv p))ᴴ = g3dPermMat (g3dBrick2PlaqShift p) :=
    g3d_permMat_conjTranspose _ _ (g3d_brick2_plaq_inv_right p) (g3d_brick2_plaq_inv_left p)
  refine ⟨hEq, ?_⟩
  rw [hEq]
  simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
    hPdag, hP2dag]
  ext i j; simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]; ring

private theorem g3d_brick2_inside_cone_witness :
    ((g3dBrick2U 0 (Real.pi / 2))ᴴ * g3dBrick2LinkObs 8 * g3dBrick2U 0 (Real.pi / 2)) *
        g3dBrick2LinkObs 9 ≠
      g3dBrick2LinkObs 9 *
        ((g3dBrick2U 0 (Real.pi / 2))ᴴ * g3dBrick2LinkObs 8 * g3dBrick2U 0 (Real.pi / 2)) := by
  rw [g3d_brick2_heis_e8_reduce]
  have hE0 : g3dBrick2UElec 0 = 1 := by
    unfold g3dBrick2UElec
    have h1 : (fun s : Cube2State =>
        Vibe.Base.RealAnalysis.phaseC (-(0 / 2) * g3dBrick2TotalElecSqR s)) = fun _ => 1 := by
      funext s; simp only [zero_div, neg_zero, zero_mul, Vibe.Base.RealAnalysis.phaseC_zero]
    rw [h1, Matrix.diagonal_one]
  rw [hE0, Matrix.conjTranspose_one, Matrix.one_mul, Matrix.mul_one]
  set M1 : Matrix Cube2State Cube2State ℂ :=
    (g3dBrick2UPlaq 4 (Real.pi / 2))ᴴ * g3dBrick2LinkObs 8 * g3dBrick2UPlaq 4 (Real.pi / 2)
  set M2 : Matrix Cube2State Cube2State ℂ :=
    (g3dBrick2UPlaq 0 (Real.pi / 2))ᴴ * M1 * g3dBrick2UPlaq 0 (Real.pi / 2)
  intro hComm
  let a : ℂ := ((-1 : ℂ) + (2 : ℂ) * Complex.I) / 3
  let b : ℂ := ((-1 : ℂ) - Complex.I) / 3
  have hStar3 : starRingEnd ℂ (3 : ℂ) = 3 := by
    rw [← Complex.ofReal_ofNat, Complex.conj_ofReal, Complex.ofReal_ofNat]
  have hStarA : star a = ((-1 : ℂ) - (2 : ℂ) * Complex.I) / 3 := by
    dsimp only [a]
    rw [Complex.star_def, map_div₀, map_add, map_neg, map_one, map_mul,
      show starRingEnd ℂ (2 : ℂ) = 2 by rw [← Complex.ofReal_ofNat, Complex.conj_ofReal, Complex.ofReal_ofNat],
      Complex.conj_I, hStar3]
    ring
  have hStarB : star b = ((-1 : ℂ) + Complex.I) / 3 := by
    dsimp only [b]
    rw [Complex.star_def, map_div₀, map_sub, map_neg, map_one, Complex.conj_I, hStar3]
    ring
  have hU4 := g3d_brick2_uplaq_pi2 4
  have hU0 := g3d_brick2_uplaq_pi2 0
  have hM1Expand : ∀ x y : Cube2State,
      M1 x y =
        (star a * a) * g3dBrick2LinkObs 8 x y +
        (star a * b) * g3dBrick2LinkObs 8 x (g3dBrick2PlaqShiftInv 4 y) +
        (star a * b) * g3dBrick2LinkObs 8 x (g3dBrick2PlaqShift 4 y) +
        (star b * a) * g3dBrick2LinkObs 8 (g3dBrick2PlaqShift 4 x) y +
        (star b * b) * g3dBrick2LinkObs 8 (g3dBrick2PlaqShift 4 x) (g3dBrick2PlaqShiftInv 4 y) +
        (star b * b) * g3dBrick2LinkObs 8 (g3dBrick2PlaqShift 4 x) (g3dBrick2PlaqShift 4 y) +
        (star b * a) * g3dBrick2LinkObs 8 (g3dBrick2PlaqShiftInv 4 x) y +
        (star b * b) * g3dBrick2LinkObs 8 (g3dBrick2PlaqShiftInv 4 x) (g3dBrick2PlaqShiftInv 4 y) +
        (star b * b) * g3dBrick2LinkObs 8 (g3dBrick2PlaqShiftInv 4 x) (g3dBrick2PlaqShift 4 y) := by
    intro x y
    dsimp only [M1]; rw [hU4.2, hU4.1]
    simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one,
      smul_smul, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, g3d_permMat_mul,
      g3d_mul_permMat_bij (g3dBrick2PlaqShift 4) (g3dBrick2PlaqShiftInv 4)
        (g3d_brick2_plaq_inv_left 4) (g3d_brick2_plaq_inv_right 4),
      g3d_mul_permMat_bij (g3dBrick2PlaqShiftInv 4) (g3dBrick2PlaqShift 4)
        (g3d_brick2_plaq_inv_right 4) (g3d_brick2_plaq_inv_left 4)]
    ring
  have hObsNe : ∀ x y : Cube2State, x ≠ y → g3dBrick2LinkObs 8 x y = 0 := by
    intro x y hne; unfold g3dBrick2LinkObs; rw [Matrix.diagonal_apply]; simp only [hne, ↓reduceIte]
  have hZ3NeSub : ∀ z : ZMod 3, z ≠ z - 1 := by decide
  have hZ3NeAdd : ∀ z : ZMod 3, z ≠ z + 1 := by decide
  have hZ3NeSubAdd : ∀ z : ZMod 3, z - 1 ≠ z + 1 := by decide
  have hNe14_s : ∀ x : Cube2State, x.e14 ≠ (g3dBrick2PlaqShift 4 x).e14 := fun x => hZ3NeSub x.e14
  have hNe14_i : ∀ x : Cube2State, x.e14 ≠ (g3dBrick2PlaqShiftInv 4 x).e14 := fun x => hZ3NeAdd x.e14
  have hNe14_si : ∀ x : Cube2State, (g3dBrick2PlaqShift 4 x).e14 ≠ (g3dBrick2PlaqShiftInv 4 x).e14 :=
    fun x => hZ3NeSubAdd x.e14
  have hGet8 : ∀ y : Cube2State, g3dBrick2LinkGet y 8 = y.e8 := fun _ => rfl
  have hShift4e8 : ∀ y : Cube2State, (g3dBrick2PlaqShift 4 y).e8 = y.e8 + 1 := fun _ => rfl
  have hShiftInv4e8 : ∀ y : Cube2State, (g3dBrick2PlaqShiftInv 4 y).e8 = y.e8 - 1 := fun _ => rfl
  have hM1Off : ∀ x y : Cube2State, x ≠ y → x.e14 = y.e14 → M1 x y = 0 := by
    intro x y hne he14
    rw [hM1Expand x y]
    have h1 : x ≠ g3dBrick2PlaqShiftInv 4 y := fun h =>
      hNe14_i y (he14.symm.trans (congrArg Cube2State.e14 h))
    have h2 : x ≠ g3dBrick2PlaqShift 4 y := fun h =>
      hNe14_s y (he14.symm.trans (congrArg Cube2State.e14 h))
    have h3 : g3dBrick2PlaqShift 4 x ≠ y := fun h =>
      hNe14_s x (he14.trans (congrArg Cube2State.e14 h).symm)
    have h4 : g3dBrick2PlaqShift 4 x ≠ g3dBrick2PlaqShiftInv 4 y := fun h => by
      have hc := congrArg Cube2State.e14 h
      change x.e14 - 1 = y.e14 + 1 at hc
      rw [he14] at hc; exact hNe14_si y hc
    have h5 : g3dBrick2PlaqShift 4 x ≠ g3dBrick2PlaqShift 4 y := fun h => by
      apply hne; have := congrArg (g3dBrick2PlaqShiftInv 4) h
      rwa [g3d_brick2_plaq_inv_left 4, g3d_brick2_plaq_inv_left 4] at this
    have h6 : g3dBrick2PlaqShiftInv 4 x ≠ y := fun h =>
      hNe14_i x (he14.trans (congrArg Cube2State.e14 h).symm)
    have h7 : g3dBrick2PlaqShiftInv 4 x ≠ g3dBrick2PlaqShiftInv 4 y := fun h => by
      apply hne; have := congrArg (g3dBrick2PlaqShift 4) h
      rwa [g3d_brick2_plaq_inv_right 4, g3d_brick2_plaq_inv_right 4] at this
    have h8 : g3dBrick2PlaqShiftInv 4 x ≠ g3dBrick2PlaqShift 4 y := fun h => by
      have hc := congrArg Cube2State.e14 h
      change x.e14 + 1 = y.e14 - 1 at hc
      rw [he14] at hc; exact hNe14_si y hc.symm
    rw [hObsNe _ _ hne, hObsNe _ _ h1, hObsNe _ _ h2, hObsNe _ _ h3,
      hObsNe _ _ h4, hObsNe _ _ h5, hObsNe _ _ h6, hObsNe _ _ h7, hObsNe _ _ h8]
    ring
  have hM1Diag : ∀ x : Cube2State,
      M1 x x =
        (star a * a) * ((x.e8.val : ℂ)) +
        (star b * b) * (((x.e8 + 1).val : ℂ)) +
        (star b * b) * (((x.e8 - 1).val : ℂ)) := by
    intro x
    rw [hM1Expand x x]
    have h1 : x ≠ g3dBrick2PlaqShiftInv 4 x := fun h => hNe14_i x (congrArg Cube2State.e14 h)
    have h2 : x ≠ g3dBrick2PlaqShift 4 x := fun h => hNe14_s x (congrArg Cube2State.e14 h)
    have h3 : g3dBrick2PlaqShift 4 x ≠ x := Ne.symm h2
    have h4 : g3dBrick2PlaqShift 4 x ≠ g3dBrick2PlaqShiftInv 4 x := fun h =>
      hNe14_si x (congrArg Cube2State.e14 h)
    have h5 : g3dBrick2PlaqShiftInv 4 x ≠ x := Ne.symm h1
    have h6 : g3dBrick2PlaqShiftInv 4 x ≠ g3dBrick2PlaqShift 4 x := Ne.symm h4
    rw [hObsNe _ _ h1, hObsNe _ _ h2, hObsNe _ _ h3, hObsNe _ _ h4, hObsNe _ _ h5, hObsNe _ _ h6]
    unfold g3dBrick2LinkObs
    simp only [Matrix.diagonal_apply, ↓reduceIte, hGet8, hShift4e8, hShiftInv4e8]
    ring
  set s0 := g3dBrick2Zero
  set t0 := g3dBrick2PlaqShift 0 s0
  set u0 := g3dBrick2PlaqShiftInv 0 s0
  have hM2Entry :
      M2 s0 t0 =
        (star a * b) * M1 s0 s0 +
        (star b * a) * M1 t0 t0 +
        (star b * b) * M1 u0 u0 := by
    have hRaw :
        M2 s0 t0 =
          (star a * a) * M1 s0 t0 +
          (star a * b) * M1 s0 (g3dBrick2PlaqShiftInv 0 t0) +
          (star a * b) * M1 s0 (g3dBrick2PlaqShift 0 t0) +
          (star b * a) * M1 (g3dBrick2PlaqShift 0 s0) t0 +
          (star b * b) * M1 (g3dBrick2PlaqShift 0 s0) (g3dBrick2PlaqShiftInv 0 t0) +
          (star b * b) * M1 (g3dBrick2PlaqShift 0 s0) (g3dBrick2PlaqShift 0 t0) +
          (star b * a) * M1 (g3dBrick2PlaqShiftInv 0 s0) t0 +
          (star b * b) * M1 (g3dBrick2PlaqShiftInv 0 s0) (g3dBrick2PlaqShiftInv 0 t0) +
          (star b * b) * M1 (g3dBrick2PlaqShiftInv 0 s0) (g3dBrick2PlaqShift 0 t0) := by
      dsimp only [M2]; rw [hU0.2, hU0.1]
      simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one,
        smul_smul, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, g3d_permMat_mul,
        g3d_mul_permMat_bij (g3dBrick2PlaqShift 0) (g3dBrick2PlaqShiftInv 0)
          (g3d_brick2_plaq_inv_left 0) (g3d_brick2_plaq_inv_right 0),
        g3d_mul_permMat_bij (g3dBrick2PlaqShiftInv 0) (g3dBrick2PlaqShift 0)
          (g3d_brick2_plaq_inv_right 0) (g3d_brick2_plaq_inv_left 0)]
      ring
    have hInvT : g3dBrick2PlaqShiftInv 0 t0 = s0 := g3d_brick2_plaq_inv_left 0 s0
    have hShT : g3dBrick2PlaqShift 0 t0 = u0 := g3d_brick2_plaq_sq 0 s0
    rw [hRaw, hInvT, hShT]
    change (star a * a) * M1 s0 t0 + (star a * b) * M1 s0 s0 + (star a * b) * M1 s0 u0 +
      (star b * a) * M1 t0 t0 + (star b * b) * M1 t0 s0 + (star b * b) * M1 t0 u0 +
      (star b * a) * M1 u0 t0 + (star b * b) * M1 u0 s0 + (star b * b) * M1 u0 u0 = _
    have hNeST : s0 ≠ t0 := by decide
    have hNeSU : s0 ≠ u0 := by decide
    have hNeTS : t0 ≠ s0 := by decide
    have hNeTU : t0 ≠ u0 := by decide
    have hNeUT : u0 ≠ t0 := by decide
    have hNeUS : u0 ≠ s0 := by decide
    rw [hM1Off s0 t0 hNeST rfl, hM1Off s0 u0 hNeSU rfl, hM1Off t0 s0 hNeTS rfl,
      hM1Off t0 u0 hNeTU rfl, hM1Off u0 t0 hNeUT rfl, hM1Off u0 s0 hNeUS rfl]
    ring
  have hS0Val : M1 s0 s0 = (2 / 3 : ℂ) := by
    rw [hM1Diag s0]
    have h0 : (s0.e8.val : ℂ) = 0 := by change ((0 : ℕ) : ℂ) = 0; exact Nat.cast_zero
    have h1 : ((s0.e8 + 1).val : ℂ) = 1 := by change ((1 : ℕ) : ℂ) = 1; exact Nat.cast_one
    have h2 : ((s0.e8 - 1).val : ℂ) = 2 := by change ((2 : ℕ) : ℂ) = 2; norm_num
    rw [h0, h1, h2, hStarA, hStarB]; dsimp only [a, b]
    linear_combination -(1 / 3 : ℂ) * Complex.I_mul_I
  have hT0Val : M1 t0 t0 = (4 / 3 : ℂ) := by
    rw [hM1Diag t0]
    have h0 : (t0.e8.val : ℂ) = 2 := by change ((2 : ℕ) : ℂ) = 2; norm_num
    have h1 : ((t0.e8 + 1).val : ℂ) = 0 := by change ((0 : ℕ) : ℂ) = 0; exact Nat.cast_zero
    have h2 : ((t0.e8 - 1).val : ℂ) = 1 := by change ((1 : ℕ) : ℂ) = 1; exact Nat.cast_one
    rw [h0, h1, h2, hStarA, hStarB]; dsimp only [a, b]
    linear_combination -(1 : ℂ) * Complex.I_mul_I
  have hU0Val : M1 u0 u0 = 1 := by
    rw [hM1Diag u0]
    have h0 : (u0.e8.val : ℂ) = 1 := by change ((1 : ℕ) : ℂ) = 1; exact Nat.cast_one
    have h1 : ((u0.e8 + 1).val : ℂ) = 2 := by change ((2 : ℕ) : ℂ) = 2; norm_num
    have h2 : ((u0.e8 - 1).val : ℂ) = 0 := by change ((0 : ℕ) : ℂ) = 0; exact Nat.cast_zero
    rw [h0, h1, h2, hStarA, hStarB]; dsimp only [a, b]
    linear_combination -(2 / 3 : ℂ) * Complex.I_mul_I
  have hM2Val : M2 s0 t0 = (((-2 / 9 : ℝ) : ℂ)) * Complex.I := by
    rw [hM2Entry, hS0Val, hT0Val, hU0Val, hStarA, hStarB]
    dsimp only [a, b]; push_cast
    linear_combination (1 / 3 : ℂ) * Complex.I_mul_I
  have hEnt := congrArg (fun M : Matrix Cube2State Cube2State ℂ => M s0 t0) hComm
  unfold g3dBrick2LinkObs at hEnt
  rw [Matrix.mul_diagonal, Matrix.diagonal_mul, hM2Val] at hEnt
  have hL9t : ((g3dBrick2LinkGet t0 9).val : ℂ) = 1 := by
    change ((1 : ℕ) : ℂ) = 1; exact Nat.cast_one
  have hL9s : ((g3dBrick2LinkGet s0 9).val : ℂ) = 0 := by
    change ((0 : ℕ) : ℂ) = 0; exact Nat.cast_zero
  rw [hL9t, hL9s, mul_one, zero_mul] at hEnt
  have hIm := congrArg Complex.im hEnt
  simp only [Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im,
    Complex.zero_im] at hIm
  norm_num at hIm

/-- Headline Theorem 2 (3D Local Gauss Invariance on `Q_3` and `3 x 2 x 2` Brick, Exact Outside-Cone
    Spatial Light Cone Between Separated Opposite Faces `P_left`/`P_right`, and Nonzero Inside-Cone
    Matrix Witness):
    1. Exact all-8-vertex 3D local Gauss commutation `[g3dCube1U3d g_sq β, g3dCube1Gauss v] = 0` on
       `Cube1State` (`531,441` states).
    2. On `Cube2State` (`3 x 2 x 2`, `3^20` states): exact unitarity and Mathlib `Matrix.unitaryGroup`
       membership of `g3dBrick2U g_sq β`, and exact all-12-vertex local Gauss commutation
       `[g3dBrick2U g_sq β, g3dBrick2Gauss v] = 0`.
    3. Strict 3D spatial light cone after 1 full 11-plaquette brickwork beat:
       `[(g3dBrick2U g_sq β)ᴴ E_8 (g3dBrick2U g_sq β), E_10] = 0` identically for ALL `(g_sq, β)`
       (zero leakage to `P_right`), contrasted against the explicit nonzero inside-cone witness
       `[(g3dBrick2U 0 (π/2))ᴴ E_8 (g3dBrick2U 0 (π/2)), E_9] ≠ 0` at adjacent `E_mid = E_9`. -/
theorem thm_g3d_local_gauss_and_spatial_lightcone_witness :
    (∀ (g_sq β : ℝ) (v : Fin 8),
      g3dCube1U3d g_sq β * g3dCube1Gauss v = g3dCube1Gauss v * g3dCube1U3d g_sq β) ∧
    ((∀ g_sq β : ℝ,
        (g3dBrick2U g_sq β)ᴴ * g3dBrick2U g_sq β = 1 ∧
        g3dBrick2U g_sq β * (g3dBrick2U g_sq β)ᴴ = 1 ∧
        g3dBrick2U g_sq β ∈ Matrix.unitaryGroup Cube2State ℂ) ∧
     (∀ (g_sq β : ℝ) (v : Fin 12),
        g3dBrick2U g_sq β * g3dBrick2Gauss v = g3dBrick2Gauss v * g3dBrick2U g_sq β)) ∧
    ((∀ g_sq β : ℝ,
        ((g3dBrick2U g_sq β)ᴴ * g3dBrick2LinkObs 8 * g3dBrick2U g_sq β) * g3dBrick2LinkObs 10 =
          g3dBrick2LinkObs 10 *
            ((g3dBrick2U g_sq β)ᴴ * g3dBrick2LinkObs 8 * g3dBrick2U g_sq β)) ∧
     (((g3dBrick2U 0 (Real.pi / 2))ᴴ * g3dBrick2LinkObs 8 * g3dBrick2U 0 (Real.pi / 2)) *
          g3dBrick2LinkObs 9 ≠
        g3dBrick2LinkObs 9 *
          ((g3dBrick2U 0 (Real.pi / 2))ᴴ * g3dBrick2LinkObs 8 * g3dBrick2U 0 (Real.pi / 2)))) := by
  refine ⟨?_, ⟨?_, ?_⟩, ⟨?_, g3d_brick2_inside_cone_witness⟩⟩
  · intro g_sq β v
    have hP : ∀ f : Fin 6, g3dCube1UPlaq f β * g3dCube1Gauss v = g3dCube1Gauss v * g3dCube1UPlaq f β :=
      fun f => g3d_z3_uplaq_comm_diag (g3dCube1PlaqShift f) (g3dCube1PlaqShiftInv f) β _
        (fun s => by simp only [g3d_cube1_gauss_plaq])
        (fun s => by simp only [g3d_cube1_gauss_plaq_inv])
    have hE : g3dCube1UElec g_sq * g3dCube1Gauss v = g3dCube1Gauss v * g3dCube1UElec g_sq :=
      g3d_diag_comm _ _
    unfold g3dCube1U3d
    exact g3d_comm_mul _ _ _ (g3d_comm_mul _ _ _ (g3d_comm_mul _ _ _
      (g3d_comm_mul _ _ _ (hP 5) (hP 2))
      (g3d_comm_mul _ _ _ (hP 1) (hP 4)))
      (g3d_comm_mul _ _ _ (hP 3) (hP 0))) hE
  · intro g_sq β
    have hU := fun p : Fin 11 => g3d_brick2_uplaq_unitary p β
    have hzx1 := g3d_unitary_mul _ _ (hU 10).1 (hU 10).2 (hU 9).1 (hU 9).2
    have hzx2 := g3d_unitary_mul _ _ hzx1.1 hzx1.2 (hU 8).1 (hU 8).2
    have hzx := g3d_unitary_mul _ _ hzx2.1 hzx2.2 (hU 7).1 (hU 7).2
    have hyz1 := g3d_unitary_mul _ _ (hU 6).1 (hU 6).2 (hU 5).1 (hU 5).2
    have hyz := g3d_unitary_mul _ _ hyz1.1 hyz1.2 (hU 4).1 (hU 4).2
    have hxy1 := g3d_unitary_mul _ _ (hU 3).1 (hU 3).2 (hU 2).1 (hU 2).2
    have hxy2 := g3d_unitary_mul _ _ hxy1.1 hxy1.2 (hU 1).1 (hU 1).2
    have hxy := g3d_unitary_mul _ _ hxy2.1 hxy2.2 (hU 0).1 (hU 0).2
    have h1 := g3d_unitary_mul _ _ hzx.1 hzx.2 hyz.1 hyz.2
    have h2 := g3d_unitary_mul _ _ h1.1 h1.2 hxy.1 hxy.2
    have h3 := g3d_unitary_mul _ _ h2.1 h2.2
      (g3d_brick2_uelec_unitary g_sq).1 (g3d_brick2_uelec_unitary g_sq).2
    exact ⟨h3.1, h3.2, Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul _ h3.1⟩
  · intro g_sq β v
    have hP : ∀ p : Fin 11,
        g3dBrick2UPlaq p β * g3dBrick2Gauss v = g3dBrick2Gauss v * g3dBrick2UPlaq p β :=
      fun p => g3d_z3_uplaq_comm_diag (g3dBrick2PlaqShift p) (g3dBrick2PlaqShiftInv p) β _
        (fun s => by simp only [g3d_brick2_gauss_plaq])
        (fun s => by simp only [g3d_brick2_gauss_plaq_inv])
    have hE : g3dBrick2UElec g_sq * g3dBrick2Gauss v = g3dBrick2Gauss v * g3dBrick2UElec g_sq :=
      g3d_diag_comm _ _
    unfold g3dBrick2U
    exact g3d_comm_mul _ _ _ (g3d_comm_mul _ _ _ (g3d_comm_mul _ _ _
      (g3d_comm_mul _ _ _ (g3d_comm_mul _ _ _ (g3d_comm_mul _ _ _ (hP 10) (hP 9)) (hP 8)) (hP 7))
      (g3d_comm_mul _ _ _ (g3d_comm_mul _ _ _ (hP 6) (hP 5)) (hP 4)))
      (g3d_comm_mul _ _ _ (g3d_comm_mul _ _ _ (g3d_comm_mul _ _ _ (hP 3) (hP 2)) (hP 1)) (hP 0))) hE
  · intro g_sq β
    rw [g3d_brick2_heis_e8_reduce]
    have hE8Zero : ∀ s t : Cube2State, s.e10 ≠ t.e10 → g3dBrick2LinkObs 8 s t = 0 := by
      intro s t hNe
      unfold g3dBrick2LinkObs
      rw [Matrix.diagonal_apply]
      have hst : s ≠ t := fun h => hNe (by rw [h])
      simp only [hst, ↓reduceIte]
    have hM1 : ∀ s t : Cube2State, s.e10 ≠ t.e10 →
        ((g3dBrick2UPlaq 4 β)ᴴ * g3dBrick2LinkObs 8 * g3dBrick2UPlaq 4 β) s t = 0 :=
      g3d_brick2_conj_uplaq_preserve_e10 4 β (fun _ => rfl) (fun _ => rfl) _ hE8Zero
    have hM2 : ∀ s t : Cube2State, s.e10 ≠ t.e10 →
        ((g3dBrick2UPlaq 0 β)ᴴ *
          ((g3dBrick2UPlaq 4 β)ᴴ * g3dBrick2LinkObs 8 * g3dBrick2UPlaq 4 β) *
          g3dBrick2UPlaq 0 β) s t = 0 :=
      g3d_brick2_conj_uplaq_preserve_e10 0 β (fun _ => rfl) (fun _ => rfl) _ hM1
    apply g3d_comm_diag_of_preserve
    intro s t hd
    have hNe : s.e10 ≠ t.e10 := by
      intro heq; apply hd; change (s.e10.val : ℂ) = (t.e10.val : ℂ); rw [heq]
    unfold g3dBrick2UElec
    rw [g3d_diag_conjTranspose, Matrix.mul_diagonal, Matrix.diagonal_mul, hM2 s t hNe]
    ring

/-! ## Section 3: Exact 7-Relative-State 3D Meson Dispersion, Schur `Matrix.PosDef` & Binding -/

/-- Directional Bloch coupling `c(K, J) = 2 J cos(K / 2)` along one cubic axis. -/
noncomputable def g3dMesonCoupling (K J : ℝ) : ℝ :=
  2 * J * Real.cos (K / 2)

/-- Total squared 3D coupling `c^2 = 2 c_x^2 + 2 c_y^2 + 2 c_z^2` of the 7-state 3D meson. -/
noncomputable def g3dMeson3dCSq (Kx Ky Kz J : ℝ) : ℝ :=
  2 * (g3dMesonCoupling Kx J) ^ 2 +
  2 * (g3dMesonCoupling Ky J) ^ 2 +
  2 * (g3dMesonCoupling Kz J) ^ 2

/-- Exact `7 x 7` relative-coordinate 3D confining meson Hamiltonian `H_3D(Kx, Ky, Kz)` on
    `{|0⟩, |X+⟩, |X-⟩, |Y+⟩, |Y-⟩, |Z+⟩, |Z-⟩}` with link-excitation energy `Δ = g^2 / 2`. -/
noncomputable def g3dMeson3dRelH (Kx Ky Kz J g_sq : ℝ) : Matrix (Fin 7) (Fin 7) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => -(g3dMesonCoupling Kx J)
    | 1, 0 => -(g3dMesonCoupling Kx J)
    | 0, 2 => -(g3dMesonCoupling Kx J)
    | 2, 0 => -(g3dMesonCoupling Kx J)
    | 0, 3 => -(g3dMesonCoupling Ky J)
    | 3, 0 => -(g3dMesonCoupling Ky J)
    | 0, 4 => -(g3dMesonCoupling Ky J)
    | 4, 0 => -(g3dMesonCoupling Ky J)
    | 0, 5 => -(g3dMesonCoupling Kz J)
    | 5, 0 => -(g3dMesonCoupling Kz J)
    | 0, 6 => -(g3dMesonCoupling Kz J)
    | 6, 0 => -(g3dMesonCoupling Kz J)
    | 1, 1 => g_sq / 2
    | 2, 2 => g_sq / 2
    | 3, 3 => g_sq / 2
    | 4, 4 => g_sq / 2
    | 5, 5 => g_sq / 2
    | 6, 6 => g_sq / 2
    | _, _ => 0

/-- Exact 3D ground eigenvalue `E_0 = (Δ - √(Δ^2 + 4 c^2)) / 2` with `Δ = g^2 / 2`. -/
noncomputable def g3dMeson3dE0 (Kx Ky Kz J g_sq : ℝ) : ℝ :=
  (g_sq / 2 - Real.sqrt ((g_sq / 2) ^ 2 + 4 * g3dMeson3dCSq Kx Ky Kz J)) / 2

/-- Positive 3D binding energy `Δ_3D = (√(Δ^2 + 4 c^2) - Δ) / 2 = -E_0 > 0`. -/
noncomputable def g3dMeson3dBindEnergy (Kx Ky Kz J g_sq : ℝ) : ℝ :=
  (Real.sqrt ((g_sq / 2) ^ 2 + 4 * g3dMeson3dCSq Kx Ky Kz J) - g_sq / 2) / 2

/-- Unnormalized `r = 0` contact amplitude `R_3D = (Δ + √(Δ^2 + 4 c^2)) / 2 = Δ - E_0`. -/
noncomputable def g3dMeson3dR (Kx Ky Kz J g_sq : ℝ) : ℝ :=
  (g_sq / 2 + Real.sqrt ((g_sq / 2) ^ 2 + 4 * g3dMeson3dCSq Kx Ky Kz J)) / 2

/-- Exact unnormalized 7-state 3D ground eigenvector `(R_3D, c_x, c_x, c_y, c_y, c_z, c_z)`. -/
noncomputable def g3dMeson3dGroundVec (Kx Ky Kz J g_sq : ℝ) (i : Fin 7) : ℝ :=
  match i.val with
  | 0 => g3dMeson3dR Kx Ky Kz J g_sq
  | 1 => g3dMesonCoupling Kx J
  | 2 => g3dMesonCoupling Kx J
  | 3 => g3dMesonCoupling Ky J
  | 4 => g3dMesonCoupling Ky J
  | 5 => g3dMesonCoupling Kz J
  | _ => g3dMesonCoupling Kz J

/-- Exact 3D contact-meson bound fraction `P_bound = R_3D^2 / (R_3D^2 + c^2)`. -/
noncomputable def g3dMeson3dBoundProb (Kx Ky Kz J g_sq : ℝ) : ℝ :=
  g3dMeson3dR Kx Ky Kz J g_sq ^ 2 /
    (g3dMeson3dR Kx Ky Kz J g_sq ^ 2 + g3dMeson3dCSq Kx Ky Kz J)

/-- Isotropic 3D Schur-complement effective meson hopping `J_eff_schur = 4 J^2 / g^2`. -/
noncomputable def g3dMeson3dJEffSchur (J g_sq : ℝ) : ℝ :=
  4 * J ^ 2 / g_sq

private theorem g3d_posDef_fin1_real (S : Matrix (Fin 1) (Fin 1) ℝ) (h : 0 < S 0 0) :
    S.PosDef := by
  have hEq : S = Matrix.diagonal (fun _ : Fin 1 => S 0 0) := by
    ext i j; fin_cases i; fin_cases j; simp [Matrix.diagonal]
  rw [hEq, Matrix.posDef_diagonal_iff]
  intro _; exact h

private theorem g3d_coupling_pi_div_two_sq (J : ℝ) :
    (g3dMesonCoupling (Real.pi / 2) J) ^ 2 = 2 * J ^ 2 := by
  have hDiv : (Real.pi / 2) / 2 = Real.pi / 4 := by ring
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  unfold g3dMesonCoupling
  rw [hDiv, Real.cos_pi_div_four]
  linear_combination J ^ 2 * hSq2

private theorem g3d_coupling_zero_sq (J : ℝ) :
    (g3dMesonCoupling 0 J) ^ 2 = 4 * J ^ 2 := by
  unfold g3dMesonCoupling
  simp only [zero_div, Real.cos_zero, mul_one]
  ring

/-- Headline Theorem 3 (Exact 7-Relative-State 3D Confining Meson Dispersion, Mathlib `Matrix.PosDef`
    Schur Complement, Positive Binding Gap, and Quantitative `1 - c^2 / Δ^2` Bound Fraction):
    1. For all `Kx, Ky, Kz, J, g_sq : ℝ` with `J > 0`, `g_sq > 0`, `c^2 > 0`:
       - Exact eigenpair `H_3D *ᵥ v_0 = E_0 • v_0` with strict positive binding energy
         `Δ_3D = (√(Δ^2 + 4 c^2) - Δ)/2 > 0` and excitation gap `Δ - E_0 > Δ > 0`.
       - Genuine Mathlib `Matrix.PosDef` certification via `posDef_fromBlocks11` for
         `H_3D + (c^2 / Δ) • I_7`, proving `-(c^2 / Δ) < E_0 < 0`.
       - Exact isotropic 3D Schur dispersion
         `-(c^2 / Δ) = -2 * J_eff_schur * (3 + cos Kx + cos Ky + cos Kz)`.
       - Exact quantitative bound-fraction lower bound `1 - c^2 / Δ^2 < P_bound < 1`.
    2. Exact collimated 3D beam point `K = (π/2, 0, 0)`: `c^2 = 20 J^2`,
       `1 - 80 J^2 / g^4 < P_bound(π/2, 0, 0) < 1`, and unconfined control `P_bound(g^2 = 0) = 1/2`. -/
theorem thm_g3d_seven_state_meson_3d_dispersion_and_binding :
    (∀ Kx Ky Kz J g_sq : ℝ, 0 < J → 0 < g_sq → 0 < g3dMeson3dCSq Kx Ky Kz J →
      let Δ := g_sq / 2
      let c2 := g3dMeson3dCSq Kx Ky Kz J
      g3dMeson3dRelH Kx Ky Kz J g_sq *ᵥ g3dMeson3dGroundVec Kx Ky Kz J g_sq =
        g3dMeson3dE0 Kx Ky Kz J g_sq • g3dMeson3dGroundVec Kx Ky Kz J g_sq ∧
      0 < g3dMeson3dBindEnergy Kx Ky Kz J g_sq ∧
      Δ < Δ - g3dMeson3dE0 Kx Ky Kz J g_sq ∧
      (g3dMeson3dRelH Kx Ky Kz J g_sq + (c2 / Δ) • (1 : Matrix (Fin 7) (Fin 7) ℝ)).PosDef ∧
      -(c2 / Δ) < g3dMeson3dE0 Kx Ky Kz J g_sq ∧
      g3dMeson3dE0 Kx Ky Kz J g_sq < 0 ∧
      -(c2 / Δ) = -2 * g3dMeson3dJEffSchur J g_sq * (3 + Real.cos Kx + Real.cos Ky + Real.cos Kz) ∧
      1 - c2 / Δ ^ 2 < g3dMeson3dBoundProb Kx Ky Kz J g_sq ∧
      g3dMeson3dBoundProb Kx Ky Kz J g_sq < 1) ∧
    (∀ J g_sq : ℝ, 0 < J → 0 < g_sq →
      g3dMeson3dCSq (Real.pi / 2) 0 0 J = 20 * J ^ 2 ∧
      1 - 80 * J ^ 2 / g_sq ^ 2 < g3dMeson3dBoundProb (Real.pi / 2) 0 0 J g_sq ∧
      g3dMeson3dBoundProb (Real.pi / 2) 0 0 J g_sq < 1 ∧
      g3dMeson3dBoundProb (Real.pi / 2) 0 0 J 0 = 1 / 2) := by
  have hDiscSq : ∀ Kx Ky Kz J g_sq : ℝ,
      (Real.sqrt ((g_sq / 2) ^ 2 + 4 * g3dMeson3dCSq Kx Ky Kz J)) ^ 2 =
        (g_sq / 2) ^ 2 + 4 * g3dMeson3dCSq Kx Ky Kz J := by
    intro Kx Ky Kz J g_sq
    apply Real.sq_sqrt; unfold g3dMeson3dCSq; positivity
  have hRE0 : ∀ Kx Ky Kz J g_sq : ℝ,
      g3dMeson3dE0 Kx Ky Kz J g_sq * g3dMeson3dR Kx Ky Kz J g_sq = -(g3dMeson3dCSq Kx Ky Kz J) := by
    intro Kx Ky Kz J g_sq
    unfold g3dMeson3dE0 g3dMeson3dR
    linear_combination -(1 / 4 : ℝ) * hDiscSq Kx Ky Kz J g_sq
  have hMain : ∀ Kx Ky Kz J g_sq : ℝ, 0 < J → 0 < g_sq → 0 < g3dMeson3dCSq Kx Ky Kz J →
      let Δ := g_sq / 2
      let c2 := g3dMeson3dCSq Kx Ky Kz J
      g3dMeson3dRelH Kx Ky Kz J g_sq *ᵥ g3dMeson3dGroundVec Kx Ky Kz J g_sq =
        g3dMeson3dE0 Kx Ky Kz J g_sq • g3dMeson3dGroundVec Kx Ky Kz J g_sq ∧
      0 < g3dMeson3dBindEnergy Kx Ky Kz J g_sq ∧
      Δ < Δ - g3dMeson3dE0 Kx Ky Kz J g_sq ∧
      (g3dMeson3dRelH Kx Ky Kz J g_sq + (c2 / Δ) • (1 : Matrix (Fin 7) (Fin 7) ℝ)).PosDef ∧
      -(c2 / Δ) < g3dMeson3dE0 Kx Ky Kz J g_sq ∧
      g3dMeson3dE0 Kx Ky Kz J g_sq < 0 ∧
      -(c2 / Δ) = -2 * g3dMeson3dJEffSchur J g_sq * (3 + Real.cos Kx + Real.cos Ky + Real.cos Kz) ∧
      1 - c2 / Δ ^ 2 < g3dMeson3dBoundProb Kx Ky Kz J g_sq ∧
      g3dMeson3dBoundProb Kx Ky Kz J g_sq < 1 := by
    intro Kx Ky Kz J g_sq _hJ hg hC2Pos
    set cx : ℝ := g3dMesonCoupling Kx J
    set cy : ℝ := g3dMesonCoupling Ky J
    set cz : ℝ := g3dMesonCoupling Kz J
    set c2 : ℝ := g3dMeson3dCSq Kx Ky Kz J
    set Δ : ℝ := g_sq / 2
    set s : ℝ := c2 / Δ
    have hΔPos : 0 < Δ := by dsimp only [Δ]; linarith
    have hsPos : 0 < s := by dsimp only [s]; positivity
    have hΔsPos : 0 < Δ + s := by linarith
    have hGNe : g_sq ≠ 0 := ne_of_gt hg
    have hV3 : (3 : Fin 7).val = 3 := rfl
    have hV4 : (4 : Fin 7).val = 4 := rfl
    have hV5 : (5 : Fin 7).val = 5 := rfl
    have hV6 : (6 : Fin 7).val = 6 := rfl
    have hEig :
        g3dMeson3dRelH Kx Ky Kz J g_sq *ᵥ g3dMeson3dGroundVec Kx Ky Kz J g_sq =
          g3dMeson3dE0 Kx Ky Kz J g_sq • g3dMeson3dGroundVec Kx Ky Kz J g_sq := by
      funext i
      fin_cases i
      · simp only [Matrix.mulVec, dotProduct, g3d_sum_fin7_R, g3dMeson3dRelH,
          g3dMeson3dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hV3, hV4, hV5, hV6]
        change 0 * g3dMeson3dR Kx Ky Kz J g_sq + (-cx) * cx + (-cx) * cx +
          (-cy) * cy + (-cy) * cy + (-cz) * cz + (-cz) * cz =
          g3dMeson3dE0 Kx Ky Kz J g_sq * g3dMeson3dR Kx Ky Kz J g_sq
        have hEq := hRE0 Kx Ky Kz J g_sq
        unfold g3dMeson3dCSq at hEq
        change g3dMeson3dE0 Kx Ky Kz J g_sq * g3dMeson3dR Kx Ky Kz J g_sq =
          -(2 * cx ^ 2 + 2 * cy ^ 2 + 2 * cz ^ 2) at hEq
        linarith
      · simp only [Matrix.mulVec, dotProduct, g3d_sum_fin7_R, g3dMeson3dRelH,
          g3dMeson3dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hV3, hV4, hV5, hV6]
        unfold g3dMeson3dR g3dMeson3dE0; ring
      · simp only [Matrix.mulVec, dotProduct, g3d_sum_fin7_R, g3dMeson3dRelH,
          g3dMeson3dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hV3, hV4, hV5, hV6]
        unfold g3dMeson3dR g3dMeson3dE0; ring
      · simp only [Matrix.mulVec, dotProduct, g3d_sum_fin7_R, g3dMeson3dRelH,
          g3dMeson3dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hV3, hV4, hV5, hV6]
        unfold g3dMeson3dR g3dMeson3dE0; ring
      · simp only [Matrix.mulVec, dotProduct, g3d_sum_fin7_R, g3dMeson3dRelH,
          g3dMeson3dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hV3, hV4, hV5, hV6]
        unfold g3dMeson3dR g3dMeson3dE0; ring
      · simp only [Matrix.mulVec, dotProduct, g3d_sum_fin7_R, g3dMeson3dRelH,
          g3dMeson3dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hV3, hV4, hV5, hV6]
        unfold g3dMeson3dR g3dMeson3dE0; ring
      · simp only [Matrix.mulVec, dotProduct, g3d_sum_fin7_R, g3dMeson3dRelH,
          g3dMeson3dGroundVec, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
          Fin.val_zero, Fin.val_one, Fin.val_two, hV3, hV4, hV5, hV6]
        unfold g3dMeson3dR g3dMeson3dE0; ring
    have hSqrtGt : Δ < Real.sqrt (Δ ^ 2 + 4 * c2) :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by positivity) (by nlinarith)
    have hBindPos : 0 < g3dMeson3dBindEnergy Kx Ky Kz J g_sq := by
      unfold g3dMeson3dBindEnergy
      change 0 < (Real.sqrt (Δ ^ 2 + 4 * c2) - Δ) / 2
      linarith
    have hE0Lt : g3dMeson3dE0 Kx Ky Kz J g_sq < 0 := by
      unfold g3dMeson3dE0
      change (Δ - Real.sqrt (Δ ^ 2 + 4 * c2)) / 2 < 0
      linarith
    have hGapGt : Δ < Δ - g3dMeson3dE0 Kx Ky Kz J g_sq := by linarith
    let M : Matrix (Fin 7) (Fin 7) ℝ :=
      g3dMeson3dRelH Kx Ky Kz J g_sq + s • (1 : Matrix (Fin 7) (Fin 7) ℝ)
    let e : Fin 6 ⊕ Fin 1 ≃ Fin 7 :=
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
    let A : Matrix (Fin 6) (Fin 6) ℝ := Matrix.diagonal fun _ => Δ + s
    let Ainv : Matrix (Fin 6) (Fin 6) ℝ := Matrix.diagonal fun _ => (Δ + s)⁻¹
    let B : Matrix (Fin 6) (Fin 1) ℝ :=
      Matrix.of fun i _ =>
        match i.val with
        | 0 => -cx
        | 1 => -cx
        | 2 => -cy
        | 3 => -cy
        | 4 => -cz
        | _ => -cz
    let D : Matrix (Fin 1) (Fin 1) ℝ := Matrix.of fun _ _ => s
    have hHsucc : ∀ i j : Fin 6,
        g3dMeson3dRelH Kx Ky Kz J g_sq i.succ j.succ = if i = j then Δ else 0 := by
      intro i j
      by_cases hij : i = j
      · subst hij
        simp only [↓reduceIte]
        fin_cases i <;> rfl
      · simp only [hij, ↓reduceIte]
        have hne : i.val ≠ j.val := fun h => hij (Fin.ext h)
        fin_cases i <;> fin_cases j <;> first | exact absurd rfl hne | rfl
    have heInl : ∀ i : Fin 6, e (Sum.inl i) = i.succ := fun _ => rfl
    have heInr : ∀ j : Fin 1, e (Sum.inr j) = (0 : Fin 7) := fun _ => rfl
    have hSub : M.submatrix e e = Matrix.fromBlocks A B Bᴴ D := by
      ext x y
      rcases x with i | i <;> rcases y with j | j
      · simp only [Matrix.submatrix_apply, Matrix.fromBlocks_apply₁₁, heInl, M, A,
          Matrix.add_apply, Matrix.smul_apply, Matrix.one_apply, Matrix.diagonal_apply, smul_eq_mul]
        rw [hHsucc i j]
        by_cases hij : i = j
        · subst hij; simp only [↓reduceIte, mul_one]
        · have hsne : i.succ ≠ j.succ := fun h => hij (Fin.succ_injective _ h)
          simp only [hij, hsne, ↓reduceIte, mul_zero, add_zero]
      · rw [Fin.eq_zero j]
        have hne : i.succ ≠ (0 : Fin 7) := Fin.succ_ne_zero i
        simp only [Matrix.submatrix_apply, Matrix.fromBlocks_apply₁₂, heInl, heInr, M, B,
          Matrix.add_apply, Matrix.smul_apply, Matrix.one_apply, Matrix.of_apply, smul_eq_mul,
          hne, ↓reduceIte, mul_zero, add_zero]
        fin_cases i <;> rfl
      · rw [Fin.eq_zero i]
        have hne : (0 : Fin 7) ≠ j.succ := (Fin.succ_ne_zero j).symm
        simp only [Matrix.submatrix_apply, Matrix.fromBlocks_apply₂₁, heInl, heInr, M, B,
          Matrix.add_apply, Matrix.smul_apply, Matrix.one_apply, Matrix.of_apply,
          Matrix.conjTranspose_apply, smul_eq_mul, star_trivial, hne, ↓reduceIte, mul_zero, add_zero]
        fin_cases j <;> rfl
      · rw [Fin.eq_zero i, Fin.eq_zero j]
        simp only [Matrix.submatrix_apply, Matrix.fromBlocks_apply₂₂, heInr, M, D,
          Matrix.add_apply, Matrix.smul_apply, Matrix.one_apply, Matrix.of_apply, smul_eq_mul,
          ↓reduceIte, mul_one]
        change (0 : ℝ) + s = s
        ring
    have hA : A.PosDef := Matrix.posDef_diagonal_iff.mpr (fun _ => hΔsPos)
    have hAAinv : A * Ainv = 1 := by
      dsimp only [A, Ainv]; rw [Matrix.diagonal_mul_diagonal]
      have h1 : (fun _ : Fin 6 => (Δ + s) * (Δ + s)⁻¹) = fun _ => (1 : ℝ) := by
        funext _; exact mul_inv_cancel₀ (ne_of_gt hΔsPos)
      rw [h1, Matrix.diagonal_one]
    have hAinvA : Ainv * A = 1 := by
      dsimp only [A, Ainv]; rw [Matrix.diagonal_mul_diagonal]
      have h1 : (fun _ : Fin 6 => (Δ + s)⁻¹ * (Δ + s)) = fun _ => (1 : ℝ) := by
        funext _; exact inv_mul_cancel₀ (ne_of_gt hΔsPos)
      rw [h1, Matrix.diagonal_one]
    let _ : Invertible A :=
      { invOf := Ainv
        invOf_mul_self := hAinvA
        mul_invOf_self := hAAinv }
    have hInvEq : A⁻¹ = Ainv := by rw [← Matrix.invOf_eq_nonsing_inv]; rfl
    have hB0 : B 0 0 = -cx := rfl
    have hB1 : B 1 0 = -cx := rfl
    have hB2 : B 2 0 = -cy := rfl
    have hB3 : B 3 0 = -cy := rfl
    have hB4 : B 4 0 = -cz := rfl
    have hB5 : B 5 0 = -cz := rfl
    have hBAinvB : (Bᴴ * Ainv * B) 0 0 = c2 * (Δ + s)⁻¹ := by
      rw [Matrix.mul_apply, g3d_sum_fin6_R]
      simp only [Ainv, Matrix.mul_diagonal, Matrix.conjTranspose_apply, star_trivial,
        hB0, hB1, hB2, hB3, hB4, hB5]
      change (-cx) * (Δ + s)⁻¹ * (-cx) + (-cx) * (Δ + s)⁻¹ * (-cx) +
        (-cy) * (Δ + s)⁻¹ * (-cy) + (-cy) * (Δ + s)⁻¹ * (-cy) +
        (-cz) * (Δ + s)⁻¹ * (-cz) + (-cz) * (Δ + s)⁻¹ * (-cz) =
        (2 * cx ^ 2 + 2 * cy ^ 2 + 2 * cz ^ 2) * (Δ + s)⁻¹
      ring
    have hS00 : (D - Bᴴ * A⁻¹ * B) 0 0 = c2 ^ 2 / (Δ ^ 2 * (Δ + s)) := by
      rw [Matrix.sub_apply, hInvEq, hBAinvB]
      have hD00 : D 0 0 = s := rfl
      rw [hD00]
      have hΔNe : Δ ≠ 0 := ne_of_gt hΔPos
      have hNumNe : Δ ^ 2 + c2 ≠ 0 := by positivity
      have hSumEq : Δ + s = (Δ ^ 2 + c2) / Δ := by dsimp only [s]; field_simp [hΔNe]
      rw [hSumEq]; dsimp only [s]; field_simp [hΔNe, hNumNe]; ring
    have hSPos : (D - Bᴴ * A⁻¹ * B).PosDef :=
      g3d_posDef_fin1_real _ (by rw [hS00]; positivity)
    have hSubPD : (M.submatrix e e).PosDef := by
      rw [hSub]; exact Vibe.Base.MathlibBridges.posDef_fromBlocks11 B D hA hSPos
    have hMPosDef : M.PosDef := by
      simpa only [Matrix.submatrix_submatrix, Equiv.self_comp_symm, Matrix.submatrix_id_id] using
        hSubPD.submatrix e.symm.injective
    have hNormPos : 0 < g3dMeson3dGroundVec Kx Ky Kz J g_sq ⬝ᵥ g3dMeson3dGroundVec Kx Ky Kz J g_sq := by
      simp only [dotProduct, g3d_sum_fin7_R, g3dMeson3dGroundVec, Fin.val_zero, Fin.val_one,
        Fin.val_two, hV3, hV4, hV5, hV6]
      change 0 < g3dMeson3dR Kx Ky Kz J g_sq * g3dMeson3dR Kx Ky Kz J g_sq +
        cx * cx + cx * cx + cy * cy + cy * cy + cz * cz + cz * cz
      have hC2Eq : cx * cx + cx * cx + cy * cy + cy * cy + cz * cz + cz * cz = c2 := by
        dsimp only [cx, cy, cz, c2, g3dMeson3dCSq]; ring
      nlinarith [sq_nonneg (g3dMeson3dR Kx Ky Kz J g_sq)]
    have hVecNe : g3dMeson3dGroundVec Kx Ky Kz J g_sq ≠ 0 := by
      intro hZ; rw [hZ, dotProduct_zero] at hNormPos; exact lt_irrefl 0 hNormPos
    have hRayPos := hMPosDef.dotProduct_mulVec_pos hVecNe
    simp only [star_trivial, M, Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec,
      dotProduct_add, dotProduct_smul, smul_eq_mul, hEig] at hRayPos
    have hE0Gt : -s < g3dMeson3dE0 Kx Ky Kz J g_sq := by
      by_contra hNot
      have hLe : g3dMeson3dE0 Kx Ky Kz J g_sq + s ≤ 0 := by linarith
      have hProdLe :
          (g3dMeson3dE0 Kx Ky Kz J g_sq + s) *
            (g3dMeson3dGroundVec Kx Ky Kz J g_sq ⬝ᵥ g3dMeson3dGroundVec Kx Ky Kz J g_sq) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg hLe (le_of_lt hNormPos)
      rw [add_mul] at hProdLe; linarith
    have hDispEq :
        -(c2 / Δ) = -2 * g3dMeson3dJEffSchur J g_sq * (3 + Real.cos Kx + Real.cos Ky + Real.cos Kz) := by
      have hCosX : Real.cos Kx = 2 * Real.cos (Kx / 2) ^ 2 - 1 := by
        have h := Real.cos_two_mul (Kx / 2); rw [show 2 * (Kx / 2) = Kx by ring] at h; exact h
      have hCosY : Real.cos Ky = 2 * Real.cos (Ky / 2) ^ 2 - 1 := by
        have h := Real.cos_two_mul (Ky / 2); rw [show 2 * (Ky / 2) = Ky by ring] at h; exact h
      have hCosZ : Real.cos Kz = 2 * Real.cos (Kz / 2) ^ 2 - 1 := by
        have h := Real.cos_two_mul (Kz / 2); rw [show 2 * (Kz / 2) = Kz by ring] at h; exact h
      unfold g3dMeson3dJEffSchur
      rw [hCosX, hCosY, hCosZ]
      dsimp only [c2, Δ, g3dMeson3dCSq, g3dMesonCoupling]
      field_simp [hGNe]; ring
    have hRGt : Δ < g3dMeson3dR Kx Ky Kz J g_sq := by
      unfold g3dMeson3dR; change Δ < (Δ + Real.sqrt (Δ ^ 2 + 4 * c2)) / 2; linarith
    have hR2Gt : Δ ^ 2 < g3dMeson3dR Kx Ky Kz J g_sq ^ 2 := by nlinarith only [hΔPos, hRGt]
    have hDenPos : 0 < g3dMeson3dR Kx Ky Kz J g_sq ^ 2 + c2 :=
      add_pos (sq_pos_of_pos (lt_trans hΔPos hRGt)) hC2Pos
    have hPBLo : 1 - c2 / Δ ^ 2 < g3dMeson3dBoundProb Kx Ky Kz J g_sq := by
      unfold g3dMeson3dBoundProb
      change 1 - c2 / Δ ^ 2 < g3dMeson3dR Kx Ky Kz J g_sq ^ 2 / (g3dMeson3dR Kx Ky Kz J g_sq ^ 2 + c2)
      rw [lt_div_iff₀ hDenPos]
      have h1 : c2 < (c2 / Δ ^ 2) * (g3dMeson3dR Kx Ky Kz J g_sq ^ 2 + c2) := by
        rw [div_mul_eq_mul_div, lt_div_iff₀ (sq_pos_of_pos hΔPos)]
        have hMul : c2 * Δ ^ 2 < c2 * g3dMeson3dR Kx Ky Kz J g_sq ^ 2 :=
          mul_lt_mul_of_pos_left hR2Gt hC2Pos
        have hC2Sq : 0 < c2 * c2 := mul_pos hC2Pos hC2Pos
        linarith only [hMul, hC2Sq]
      rw [sub_mul, one_mul]; linarith only [h1]
    have hPBHi : g3dMeson3dBoundProb Kx Ky Kz J g_sq < 1 := by
      unfold g3dMeson3dBoundProb
      change g3dMeson3dR Kx Ky Kz J g_sq ^ 2 / (g3dMeson3dR Kx Ky Kz J g_sq ^ 2 + c2) < 1
      rw [div_lt_one hDenPos]; linarith only [hC2Pos]
    exact ⟨hEig, hBindPos, hGapGt, hMPosDef, hE0Gt, hE0Lt, hDispEq, hPBLo, hPBHi⟩
  refine ⟨hMain, ?_⟩
  intro J g_sq hJ hg
  have hC20 : g3dMeson3dCSq (Real.pi / 2) 0 0 J = 20 * J ^ 2 := by
    unfold g3dMeson3dCSq
    rw [g3d_coupling_pi_div_two_sq J, g3d_coupling_zero_sq J]
    ring
  have hInst := hMain (Real.pi / 2) 0 0 J g_sq hJ hg (by rw [hC20]; positivity)
  have hLo : 1 - 80 * J ^ 2 / g_sq ^ 2 < g3dMeson3dBoundProb (Real.pi / 2) 0 0 J g_sq := by
    have h1 := hInst.2.2.2.2.2.2.2.1
    rw [hC20] at h1
    have hEq : 20 * J ^ 2 / (g_sq / 2) ^ 2 = 80 * J ^ 2 / g_sq ^ 2 := by
      field_simp [ne_of_gt hg]; ring
    linarith
  have hZero : g3dMeson3dBoundProb (Real.pi / 2) 0 0 J 0 = 1 / 2 := by
    have hSq : Real.sqrt ((0 / 2 : ℝ) ^ 2 + 4 * g3dMeson3dCSq (Real.pi / 2) 0 0 J) ^ 2 = 80 * J ^ 2 := by
      rw [Real.sq_sqrt (by rw [hC20]; positivity), hC20]; ring
    unfold g3dMeson3dBoundProb g3dMeson3dR
    have hR2 :
        ((0 / 2 + Real.sqrt ((0 / 2 : ℝ) ^ 2 + 4 * g3dMeson3dCSq (Real.pi / 2) 0 0 J)) / 2) ^ 2 =
          20 * J ^ 2 := by
      linear_combination (1 / 4 : ℝ) * hSq
    rw [hR2, hC20]
    have hJ2Ne : J ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hJ)
    field_simp [hJ2Ne]; ring
  exact ⟨hC20, hLo, hInst.2.2.2.2.2.2.2.2, hZero⟩

/-! ## Section 4: 2D Transverse `(y, z)` Fresnel Diffraction Width & 3D Aperture Concentration -/

/-- Exact Fresnel transverse variance `σ(t)^2 = σ_0^2 + (J_eff t / σ_0)^2` along one transverse axis. -/
noncomputable def g3dFresnelSigmaSq (σ₀ J_eff t : ℝ) : ℝ :=
  σ₀ ^ 2 + (J_eff * t / σ₀) ^ 2

/-- Dimensionless Fresnel number `F = σ_0^2 / (J_eff t)` along one transverse axis. -/
noncomputable def g3dFresnelNum (σ₀ J_eff t : ℝ) : ℝ :=
  σ₀ ^ 2 / (J_eff * t)

private theorem g3d_fresnel_1d (σ₀ J_eff t : ℝ) (hσ : 0 < σ₀) (hJ : 0 < J_eff) (ht : 0 < t) :
    g3dFresnelSigmaSq σ₀ J_eff t = σ₀ ^ 2 * (1 + 1 / (g3dFresnelNum σ₀ J_eff t) ^ 2) ∧
    (Real.sqrt (g3dFresnelSigmaSq σ₀ J_eff t) ≤ Real.sqrt 2 * σ₀ ↔
      1 ≤ g3dFresnelNum σ₀ J_eff t) ∧
    (g3dFresnelNum σ₀ J_eff t < 1 / 2 → 2 * σ₀ < Real.sqrt (g3dFresnelSigmaSq σ₀ J_eff t)) := by
  have hσNe : σ₀ ≠ 0 := ne_of_gt hσ
  have hJtPos : 0 < J_eff * t := mul_pos hJ ht
  have hJtNe : J_eff * t ≠ 0 := ne_of_gt hJtPos
  have hFPos : 0 < g3dFresnelNum σ₀ J_eff t := by unfold g3dFresnelNum; positivity
  have hScale :
      g3dFresnelSigmaSq σ₀ J_eff t = σ₀ ^ 2 * (1 + 1 / (g3dFresnelNum σ₀ J_eff t) ^ 2) := by
    unfold g3dFresnelSigmaSq g3dFresnelNum
    field_simp [hσNe, hJtNe]
  have hSigNonneg : 0 ≤ g3dFresnelSigmaSq σ₀ J_eff t := by unfold g3dFresnelSigmaSq; positivity
  have hSqrtSq : Real.sqrt (g3dFresnelSigmaSq σ₀ J_eff t) ^ 2 = g3dFresnelSigmaSq σ₀ J_eff t :=
    Real.sq_sqrt hSigNonneg
  have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  refine ⟨hScale, ?_, ?_⟩
  · constructor
    · intro hLe
      have hSqLe : g3dFresnelSigmaSq σ₀ J_eff t ≤ 2 * σ₀ ^ 2 := by
        have h1 : Real.sqrt (g3dFresnelSigmaSq σ₀ J_eff t) ^ 2 ≤ (Real.sqrt 2 * σ₀) ^ 2 := by
          have hLhsNonneg : 0 ≤ Real.sqrt (g3dFresnelSigmaSq σ₀ J_eff t) := Real.sqrt_nonneg _
          nlinarith
        have hRhs : (Real.sqrt 2 * σ₀) ^ 2 = 2 * σ₀ ^ 2 := by
          calc (Real.sqrt 2 * σ₀) ^ 2 = Real.sqrt 2 ^ 2 * σ₀ ^ 2 := by ring
            _ = 2 * σ₀ ^ 2 := by rw [hSqrt2Sq]
        linarith [hSqrtSq, h1, hRhs]
      rw [hScale] at hSqLe
      have hInvLe : 1 / (g3dFresnelNum σ₀ J_eff t) ^ 2 ≤ 1 := by
        have hσ2Pos : 0 < σ₀ ^ 2 := sq_pos_of_pos hσ; nlinarith
      have hF2Ge : 1 ≤ (g3dFresnelNum σ₀ J_eff t) ^ 2 := by
        rwa [div_le_one (sq_pos_of_pos hFPos)] at hInvLe
      nlinarith
    · intro hFGe1
      have hF2Ge : 1 ≤ (g3dFresnelNum σ₀ J_eff t) ^ 2 := by nlinarith
      have hInvLe : 1 / (g3dFresnelNum σ₀ J_eff t) ^ 2 ≤ 1 :=
        (div_le_one (sq_pos_of_pos hFPos)).mpr hF2Ge
      have hSqLe : g3dFresnelSigmaSq σ₀ J_eff t ≤ (Real.sqrt 2 * σ₀) ^ 2 := by
        rw [hScale]
        have hRhs : (Real.sqrt 2 * σ₀) ^ 2 = 2 * σ₀ ^ 2 := by
          calc (Real.sqrt 2 * σ₀) ^ 2 = Real.sqrt 2 ^ 2 * σ₀ ^ 2 := by ring
            _ = 2 * σ₀ ^ 2 := by rw [hSqrt2Sq]
        rw [hRhs]; nlinarith [sq_pos_of_pos hσ]
      have hRhsNonneg : 0 ≤ Real.sqrt 2 * σ₀ := by positivity
      nlinarith [hSqrtSq, Real.sqrt_nonneg (g3dFresnelSigmaSq σ₀ J_eff t), hRhsNonneg]
  · intro hFLt
    have hF2Lt : (g3dFresnelNum σ₀ J_eff t) ^ 2 < 1 / 4 := by nlinarith
    have hInvGt : 4 < 1 / (g3dFresnelNum σ₀ J_eff t) ^ 2 := by
      rw [lt_div_iff₀ (sq_pos_of_pos hFPos)]; linarith
    have hSqGt : (2 * σ₀) ^ 2 < g3dFresnelSigmaSq σ₀ J_eff t := by
      rw [hScale]; nlinarith [sq_pos_of_pos hσ]
    have hRhsNonneg : 0 ≤ Real.sqrt (g3dFresnelSigmaSq σ₀ J_eff t) := Real.sqrt_nonneg _
    nlinarith [hSqrtSq, hRhsNonneg]

/-- Headline Theorem 4 (Exact 2D Transverse `(y, z)` Fresnel Diffraction Widths, Collimation Area
    Bound, and Constructive 3D Aperture Concentration Inequality):
    1. Exact 2-axis Fresnel width scaling `σ_y(t)^2 = σ_y0^2 (1 + F_y^{-2})` and
       `σ_z(t)^2 = σ_z0^2 (1 + F_z^{-2})`, with collimation iff `√(σ_j(t)^2) ≤ √2 σ_j0 ↔ F_j ≥ 1`.
    2. Exact 3D transverse cross-sectional area collimation (`F_y ≥ 1 ∧ F_z ≥ 1 →
       σ_y(t) σ_z(t) ≤ 2 σ_y0 σ_z0`) contrasted against 2-axis Fraunhofer blowup
       (`F_y < 1/2 ∧ F_z < 1/2 → 4 σ_y0 σ_z0 < σ_y(t) σ_z(t)`).
    3. Constructive 3D aperture concentration inequality: for any probability distribution `p` on a
       finite spatial set `S` and any aperture `A ⊆ S` whose complement obeys
       `|Y| ≥ R_y ∨ |Z| ≥ R_z`, the captured aperture probability satisfies
       `1 - (Var_y / R_y^2 + Var_z / R_z^2) ≤ ∑ i ∈ A, p i`. -/
theorem thm_g3d_fresnel_transverse_spread_and_aperture_bound :
    (∀ σ_y0 σ_z0 J_eff t : ℝ, 0 < σ_y0 → 0 < σ_z0 → 0 < J_eff → 0 < t →
      g3dFresnelSigmaSq σ_y0 J_eff t = σ_y0 ^ 2 * (1 + 1 / (g3dFresnelNum σ_y0 J_eff t) ^ 2) ∧
      g3dFresnelSigmaSq σ_z0 J_eff t = σ_z0 ^ 2 * (1 + 1 / (g3dFresnelNum σ_z0 J_eff t) ^ 2) ∧
      (Real.sqrt (g3dFresnelSigmaSq σ_y0 J_eff t) ≤ Real.sqrt 2 * σ_y0 ↔
        1 ≤ g3dFresnelNum σ_y0 J_eff t) ∧
      (Real.sqrt (g3dFresnelSigmaSq σ_z0 J_eff t) ≤ Real.sqrt 2 * σ_z0 ↔
        1 ≤ g3dFresnelNum σ_z0 J_eff t) ∧
      (1 ≤ g3dFresnelNum σ_y0 J_eff t → 1 ≤ g3dFresnelNum σ_z0 J_eff t →
        Real.sqrt (g3dFresnelSigmaSq σ_y0 J_eff t) * Real.sqrt (g3dFresnelSigmaSq σ_z0 J_eff t) ≤
          2 * σ_y0 * σ_z0) ∧
      (g3dFresnelNum σ_y0 J_eff t < 1 / 2 → g3dFresnelNum σ_z0 J_eff t < 1 / 2 →
        4 * σ_y0 * σ_z0 <
          Real.sqrt (g3dFresnelSigmaSq σ_y0 J_eff t) * Real.sqrt (g3dFresnelSigmaSq σ_z0 J_eff t))) ∧
    (∀ {α : Type*} [DecidableEq α] (S A : Finset α) (p y z : α → ℝ) (R_y R_z : ℝ),
      A ⊆ S → 0 < R_y → 0 < R_z →
      (∀ i ∈ S, 0 ≤ p i) → (∑ i ∈ S, p i) = 1 →
      (∀ i ∈ S \ A, R_y ≤ |y i| ∨ R_z ≤ |z i|) →
      1 - ((∑ i ∈ S, p i * y i ^ 2) / R_y ^ 2 + (∑ i ∈ S, p i * z i ^ 2) / R_z ^ 2) ≤
        ∑ i ∈ A, p i) := by
  constructor
  · intro σ_y0 σ_z0 J_eff t hσy hσz hJ ht
    have hy := g3d_fresnel_1d σ_y0 J_eff t hσy hJ ht
    have hz := g3d_fresnel_1d σ_z0 J_eff t hσz hJ ht
    have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    refine ⟨hy.1, hz.1, hy.2.1, hz.2.1, ?_, ?_⟩
    · intro hFy hFz
      have hLy := hy.2.1.mpr hFy
      have hLz := hz.2.1.mpr hFz
      have hProd :
          Real.sqrt (g3dFresnelSigmaSq σ_y0 J_eff t) * Real.sqrt (g3dFresnelSigmaSq σ_z0 J_eff t) ≤
            (Real.sqrt 2 * σ_y0) * (Real.sqrt 2 * σ_z0) :=
        mul_le_mul hLy hLz (Real.sqrt_nonneg _) (by positivity)
      have hRhs : (Real.sqrt 2 * σ_y0) * (Real.sqrt 2 * σ_z0) = 2 * σ_y0 * σ_z0 := by
        calc (Real.sqrt 2 * σ_y0) * (Real.sqrt 2 * σ_z0) = (Real.sqrt 2 ^ 2) * (σ_y0 * σ_z0) := by ring
          _ = 2 * σ_y0 * σ_z0 := by rw [hSqrt2Sq]; ring
      linarith
    · intro hFy hFz
      have hLy := hy.2.2 hFy
      have hLz := hz.2.2 hFz
      have hProd :
          (2 * σ_y0) * (2 * σ_z0) <
            Real.sqrt (g3dFresnelSigmaSq σ_y0 J_eff t) * Real.sqrt (g3dFresnelSigmaSq σ_z0 J_eff t) :=
        mul_lt_mul'' hLy hLz (by positivity) (by positivity)
      linarith
  · intro α _ S A p y z R_y R_z hSub hRy hRz hp hSum1 hOut
    have hRy2Pos : 0 < R_y ^ 2 := sq_pos_of_pos hRy
    have hRz2Pos : 0 < R_z ^ 2 := sq_pos_of_pos hRz
    have hTerm : ∀ i ∈ S \ A, p i ≤ p i * y i ^ 2 / R_y ^ 2 + p i * z i ^ 2 / R_z ^ 2 := by
      intro i hi
      have hpi : 0 ≤ p i := hp i (Finset.mem_sdiff.mp hi).1
      rcases hOut i hi with hY | hZ
      · have hY2 : R_y ^ 2 ≤ y i ^ 2 := by
          rw [← sq_abs (y i)]
          nlinarith [abs_nonneg (y i)]
        have h1 : 1 ≤ y i ^ 2 / R_y ^ 2 := (one_le_div hRy2Pos).mpr hY2
        have hZnn : 0 ≤ p i * z i ^ 2 / R_z ^ 2 := by positivity
        have hP : p i * 1 ≤ p i * (y i ^ 2 / R_y ^ 2) := mul_le_mul_of_nonneg_left h1 hpi
        rw [mul_one, ← mul_div_assoc] at hP
        linarith
      · have hZ2 : R_z ^ 2 ≤ z i ^ 2 := by
          rw [← sq_abs (z i)]
          nlinarith [abs_nonneg (z i)]
        have h1 : 1 ≤ z i ^ 2 / R_z ^ 2 := (one_le_div hRz2Pos).mpr hZ2
        have hYnn : 0 ≤ p i * y i ^ 2 / R_y ^ 2 := by positivity
        have hP : p i * 1 ≤ p i * (z i ^ 2 / R_z ^ 2) := mul_le_mul_of_nonneg_left h1 hpi
        rw [mul_one, ← mul_div_assoc] at hP
        linarith
    have hSdiff :
        ∑ i ∈ S \ A, p i ≤
          ∑ i ∈ S \ A, (p i * y i ^ 2 / R_y ^ 2 + p i * z i ^ 2 / R_z ^ 2) :=
      Finset.sum_le_sum hTerm
    have hEnlarge :
        ∑ i ∈ S \ A, (p i * y i ^ 2 / R_y ^ 2 + p i * z i ^ 2 / R_z ^ 2) ≤
          ∑ i ∈ S, (p i * y i ^ 2 / R_y ^ 2 + p i * z i ^ 2 / R_z ^ 2) := by
      apply Finset.sum_le_sum_of_subset_of_nonneg Finset.sdiff_subset
      intro i hi _
      have hpi : 0 ≤ p i := hp i hi
      positivity
    have hSplit :
        ∑ i ∈ S, (p i * y i ^ 2 / R_y ^ 2 + p i * z i ^ 2 / R_z ^ 2) =
          (∑ i ∈ S, p i * y i ^ 2) / R_y ^ 2 + (∑ i ∈ S, p i * z i ^ 2) / R_z ^ 2 := by
      simp only [div_eq_mul_inv, Finset.sum_add_distrib, Finset.sum_mul]
    have hPart : ∑ i ∈ S \ A, p i + ∑ i ∈ A, p i = ∑ i ∈ S, p i :=
      Finset.sum_sdiff hSub
    linarith

/-! ## Section 5: `9 x 9` Complex-Trace Spin-Entangled CHSH (`S_ZX`, `S_XY`) & Eberhard Thresholds -/

/-- Canonical `Fin 3` map from `Nat`. -/
def g3dFin3OfNat (k : ℕ) : Fin 3 :=
  match k with
  | 0 => 0
  | 1 => 1
  | _ => 2

/-- Real `3 x 3` unconditioned Z-X plane observable `|∅⟩⟨∅| + cos θ σ_z + sin θ σ_x`. -/
noncomputable def g3dObs3ZX (θ : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => Real.cos θ
    | 1, 2 => Real.sin θ
    | 2, 1 => Real.sin θ
    | 2, 2 => -Real.cos θ
    | _, _ => 0

/-- Complex `3 x 3` unconditioned equatorial X-Y plane observable `|∅⟩⟨∅| + cos φ σ_x + sin φ σ_y`. -/
noncomputable def g3dObs3XY (φ : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 2 => (Real.cos φ : ℂ) - (Real.sin φ : ℂ) * Complex.I
    | 2, 1 => (Real.cos φ : ℂ) + (Real.sin φ : ℂ) * Complex.I
    | _, _ => 0

/-- Real `3 x 3` Eberhard click projector on Arm A. -/
noncomputable def g3dClickProjA (x : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 1, 1 => x ^ 2 / (1 + x ^ 2)
    | 1, 2 => x / (1 + x ^ 2)
    | 2, 1 => x / (1 + x ^ 2)
    | 2, 2 => 1 / (1 + x ^ 2)
    | _, _ => 0

/-- Real `3 x 3` Eberhard click projector on Arm B. -/
noncomputable def g3dClickProjB (y : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 1, 1 => 1 / (1 + y ^ 2)
    | 1, 2 => y / (1 + y ^ 2)
    | 2, 1 => y / (1 + y ^ 2)
    | 2, 2 => y ^ 2 / (1 + y ^ 2)
    | _, _ => 0

/-- Real `9 x 9` Kronecker product `A ⊗ B` on `Fin 9 = Fin 3 × Fin 3`. -/
def g3dKron3 (A B : Matrix (Fin 3) (Fin 3) ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  Matrix.of fun i j =>
    A (g3dFin3OfNat (i.val / 3)) (g3dFin3OfNat (j.val / 3)) *
    B (g3dFin3OfNat (i.val % 3)) (g3dFin3OfNat (j.val % 3))

/-- Complex `9 x 9` Kronecker product `A ⊗ B` on `Fin 9 = Fin 3 × Fin 3`. -/
def g3dKron3C (A B : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 9) (Fin 9) ℂ :=
  Matrix.of fun i j =>
    A (g3dFin3OfNat (i.val / 3)) (g3dFin3OfNat (j.val / 3)) *
    B (g3dFin3OfNat (i.val % 3)) (g3dFin3OfNat (j.val % 3))

/-- Real `9 x 9` Clauser-Horne / Eberhard Bell operator. -/
noncomputable def g3dChOp (a1 a2 b1 b2 : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  g3dKron3 (g3dClickProjA a1) (g3dClickProjB b1) +
  g3dKron3 (g3dClickProjA a1) (g3dClickProjB b2) +
  g3dKron3 (g3dClickProjA a2) (g3dClickProjB b1) -
  g3dKron3 (g3dClickProjA a2) (g3dClickProjB b2) -
  g3dKron3 (g3dClickProjA a1) (1 : Matrix (Fin 3) (Fin 3) ℝ) -
  g3dKron3 (1 : Matrix (Fin 3) (Fin 3) ℝ) (g3dClickProjB b1)

/-- Explicit `9 x 9` partial-trace dephased bipartite Bell density matrix `ρ_Bell(η, V_coh)`. -/
noncomputable def g3dBellRho (η V_coh : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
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

/-- Complex lift of `g3dBellRho η V_coh`. -/
noncomputable def g3dBellRhoC (η V_coh : ℝ) : Matrix (Fin 9) (Fin 9) ℂ :=
  Matrix.of fun i j => (g3dBellRho η V_coh i j : ℂ)

/-- Explicit `9 x 9` partial-trace dephased Eberhard density matrix `ρ_Eb(η, V_coh, r)`. -/
noncomputable def g3dEberhardRho (η V_coh r : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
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

/-- Exact unconditioned `9 x 9` Z-X CHSH value `S_ZX(η, V_coh)`. -/
noncomputable def g3dChshZX (η V_coh : ℝ) : ℝ :=
  Matrix.trace (g3dKron3 (g3dObs3ZX 0) (g3dObs3ZX (5 * Real.pi / 4)) * g3dBellRho η V_coh) +
  Matrix.trace (g3dKron3 (g3dObs3ZX 0) (g3dObs3ZX (3 * Real.pi / 4)) * g3dBellRho η V_coh) +
  Matrix.trace (g3dKron3 (g3dObs3ZX (Real.pi / 2)) (g3dObs3ZX (5 * Real.pi / 4)) * g3dBellRho η V_coh) -
  Matrix.trace (g3dKron3 (g3dObs3ZX (Real.pi / 2)) (g3dObs3ZX (3 * Real.pi / 4)) * g3dBellRho η V_coh)

/-- Exact unconditioned `9 x 9` complex-trace X-Y equatorial CHSH value `S_XY(η, V_coh)`. -/
noncomputable def g3dChshXY (η V_coh : ℝ) : ℝ :=
  (Matrix.trace (g3dKron3C (g3dObs3XY 0) (g3dObs3XY (5 * Real.pi / 4)) * g3dBellRhoC η V_coh)).re +
  (Matrix.trace (g3dKron3C (g3dObs3XY 0) (g3dObs3XY (3 * Real.pi / 4)) * g3dBellRhoC η V_coh)).re +
  (Matrix.trace (g3dKron3C (g3dObs3XY (Real.pi / 2)) (g3dObs3XY (5 * Real.pi / 4)) * g3dBellRhoC η V_coh)).re -
  (Matrix.trace (g3dKron3C (g3dObs3XY (Real.pi / 2)) (g3dObs3XY (3 * Real.pi / 4)) * g3dBellRhoC η V_coh)).re

/-- Exact unconditioned `9 x 9` Eberhard Bell quantity `J(η, V_coh, r)`. -/
noncomputable def g3dEberhardJ (η V_coh r : ℝ) : ℝ :=
  Matrix.trace (g3dChOp 0 (Real.sqrt r) 0 (Real.sqrt r) * g3dEberhardRho η V_coh r)

private theorem g3d_obs3XY_props (φ : ℝ) :
    (g3dObs3XY φ)ᴴ = g3dObs3XY φ ∧ g3dObs3XY φ * g3dObs3XY φ = 1 := by
  have hStarC : star (Real.cos φ : ℂ) = (Real.cos φ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarS : star (Real.sin φ : ℂ) = (Real.sin φ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarI : star Complex.I = -Complex.I := by
    rw [Complex.star_def, Complex.conj_I]
  have hTrigC : (Real.cos φ : ℂ) ^ 2 + (Real.sin φ : ℂ) ^ 2 = 1 := by
    rw [← Complex.ofReal_pow, ← Complex.ofReal_pow, ← Complex.ofReal_add]
    have hR : Real.cos φ ^ 2 + Real.sin φ ^ 2 = 1 := by
      have h := Real.sin_sq_add_cos_sq φ; linarith
    rw [hR, Complex.ofReal_one]
  constructor
  · ext i j
    fin_cases i <;> fin_cases j <;>
      (dsimp only [Matrix.conjTranspose_apply, g3dObs3XY, Matrix.of_apply];
       simp only [star_zero, star_one, star_add, star_sub, star_mul, hStarC, hStarS, hStarI];
       try ring)
  · ext i j
    fin_cases i <;> fin_cases j
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
      simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
      simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
      linear_combination hTrigC - (Real.sin φ : ℂ) ^ 2 * Complex.I_mul_I
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
      simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
      linear_combination hTrigC - (Real.sin φ : ℂ) ^ 2 * Complex.I_mul_I

private theorem g3d_trace_kron_bell (A B : Matrix (Fin 3) (Fin 3) ℝ) (η V_coh : ℝ) :
    Matrix.trace (g3dKron3 A B * g3dBellRho η V_coh) =
      A 0 0 * B 0 0 * (1 - η) ^ 2 +
      (A 0 0 * B 1 1 + A 0 0 * B 2 2) * ((1 - η) * η / 2) +
      (A 1 1 * B 0 0 + A 2 2 * B 0 0) * (η * (1 - η) / 2) +
      (A 1 1 * B 2 2 + A 2 2 * B 1 1) * (η ^ 2 / 2) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * (η ^ 2 * V_coh / 2) := by
  unfold Matrix.trace Matrix.diag
  rw [g3d_sum_fin9_R]
  simp [Matrix.mul_apply, g3d_sum_fin9_R, g3dKron3, g3dBellRho, g3dFin3OfNat]
  ring

private theorem g3d_trace_kron_bell_C (A B : Matrix (Fin 3) (Fin 3) ℂ) (η V_coh : ℝ) :
    Matrix.trace (g3dKron3C A B * g3dBellRhoC η V_coh) =
      A 0 0 * B 0 0 * (((1 - η) ^ 2 : ℝ) : ℂ) +
      (A 0 0 * B 1 1 + A 0 0 * B 2 2) * (((1 - η) * η / 2 : ℝ) : ℂ) +
      (A 1 1 * B 0 0 + A 2 2 * B 0 0) * ((η * (1 - η) / 2 : ℝ) : ℂ) +
      (A 1 1 * B 2 2 + A 2 2 * B 1 1) * ((η ^ 2 / 2 : ℝ) : ℂ) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * ((η ^ 2 * V_coh / 2 : ℝ) : ℂ) := by
  unfold Matrix.trace Matrix.diag
  rw [g3d_sum_fin9_C]
  simp [Matrix.mul_apply, g3d_sum_fin9_C, g3dKron3C, g3dBellRhoC, g3dBellRho, g3dFin3OfNat]
  ring

private theorem g3d_trace_kron_eberhard (A B : Matrix (Fin 3) (Fin 3) ℝ) (η V_coh r : ℝ) :
    Matrix.trace (g3dKron3 A B * g3dEberhardRho η V_coh r) =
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
  rw [g3d_sum_fin9_R]
  simp [Matrix.mul_apply, g3d_sum_fin9_R, g3dKron3, g3dEberhardRho, g3dFin3OfNat]
  field_simp [hDen]; ring

private theorem g3d_chshZX_formula (η V_coh : ℝ) :
    g3dChshZX η V_coh = Real.sqrt 2 * (1 + V_coh) * η ^ 2 + 2 * (1 - η) ^ 2 := by
  have hCos3 : Real.cos (3 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 3 * Real.pi / 4 = Real.pi - Real.pi / 4 by ring, Real.cos_pi_sub, Real.cos_pi_div_four]
  have hSin3 : Real.sin (3 * Real.pi / 4) = Real.sqrt 2 / 2 := by
    rw [show 3 * Real.pi / 4 = Real.pi - Real.pi / 4 by ring, Real.sin_pi_sub, Real.sin_pi_div_four]
  have hCos5 : Real.cos (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 5 * Real.pi / 4 = Real.pi / 4 + Real.pi by ring, Real.cos_add_pi, Real.cos_pi_div_four]
  have hSin5 : Real.sin (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 5 * Real.pi / 4 = Real.pi / 4 + Real.pi by ring, Real.sin_add_pi, Real.sin_pi_div_four]
  unfold g3dChshZX
  rw [g3d_trace_kron_bell, g3d_trace_kron_bell, g3d_trace_kron_bell, g3d_trace_kron_bell]
  simp only [g3dObs3ZX, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
    Real.cos_zero, Real.sin_zero, Real.cos_pi_div_two, Real.sin_pi_div_two,
    hCos3, hSin3, hCos5, hSin5]
  ring

private theorem g3d_chshXY_formula (η V_coh : ℝ) :
    g3dChshXY η V_coh = 2 * Real.sqrt 2 * V_coh * η ^ 2 + 2 * (1 - η) ^ 2 := by
  have hCos3 : Real.cos (3 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 3 * Real.pi / 4 = Real.pi - Real.pi / 4 by ring, Real.cos_pi_sub, Real.cos_pi_div_four]
  have hSin3 : Real.sin (3 * Real.pi / 4) = Real.sqrt 2 / 2 := by
    rw [show 3 * Real.pi / 4 = Real.pi - Real.pi / 4 by ring, Real.sin_pi_sub, Real.sin_pi_div_four]
  have hCos5 : Real.cos (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 5 * Real.pi / 4 = Real.pi / 4 + Real.pi by ring, Real.cos_add_pi, Real.cos_pi_div_four]
  have hSin5 : Real.sin (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 5 * Real.pi / 4 = Real.pi / 4 + Real.pi by ring, Real.sin_add_pi, Real.sin_pi_div_four]
  have hCorr : ∀ φ₁ φ₂ : ℝ,
      (Matrix.trace (g3dKron3C (g3dObs3XY φ₁) (g3dObs3XY φ₂) * g3dBellRhoC η V_coh)).re =
      (1 - η) ^ 2 - (Real.cos φ₁ * Real.cos φ₂ + Real.sin φ₁ * Real.sin φ₂) * η ^ 2 * V_coh := by
    intro φ₁ φ₂
    rw [g3d_trace_kron_bell_C]
    simp only [g3dObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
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
  unfold g3dChshXY
  rw [hCorr 0 (5 * Real.pi / 4), hCorr 0 (3 * Real.pi / 4),
    hCorr (Real.pi / 2) (5 * Real.pi / 4), hCorr (Real.pi / 2) (3 * Real.pi / 4)]
  simp only [Real.cos_zero, Real.sin_zero, Real.cos_pi_div_two, Real.sin_pi_div_two,
    hCos3, hSin3, hCos5, hSin5]
  ring

private theorem g3d_eberhardJ_formula (η V_coh r : ℝ) (hr : 0 < r) :
    g3dEberhardJ η V_coh r =
      (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) *
        (η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_coh) / (1 + r)) := by
  have hSq : Real.sqrt r ^ 2 = r := Real.sq_sqrt (le_of_lt hr)
  have hSqMul : Real.sqrt r * Real.sqrt r = r := Real.mul_self_sqrt (le_of_lt hr)
  have hDen1 : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  have hDen2 : (1 + r : ℝ) ≠ 0 := by positivity
  have hMulR : (Real.sqrt r / (1 + r)) * (Real.sqrt r / (1 + r)) = r / (1 + r) ^ 2 := by
    rw [div_mul_div_comm, hSqMul, ← sq]
  unfold g3dEberhardJ g3dChOp
  simp only [add_mul, sub_mul, Matrix.trace_add, Matrix.trace_sub]
  rw [g3d_trace_kron_eberhard, g3d_trace_kron_eberhard, g3d_trace_kron_eberhard,
    g3d_trace_kron_eberhard, g3d_trace_kron_eberhard, g3d_trace_kron_eberhard]
  simp only [g3dClickProjA, g3dClickProjB, Matrix.of_apply, Matrix.one_apply,
    Fin.val_zero, Fin.val_one, Fin.val_two, hSq, hMulR]
  norm_num
  field_simp [hDen1, hDen2]
  ring

/-- Headline Theorem 5 (Exact `9 x 9` Complex-Trace Spin-Entangled CHSH `S_ZX`/`S_XY` & Eberhard
    `J` Thresholds, No-Signaling, and Dynamical Spin-Dephasing Collapse):
    1. Exact `9 x 9` matrix traces, Hermiticity and involutivity of `g3dObs3XY`, unit trace,
       symmetry, exact no-signaling `Tr((O_A(a) ⊗ I_3) ρ) = 1 - η`, and exact formulas for
       `S_ZX(η, V_coh)`, `S_XY(η, V_coh)`, and `J(η, V_coh, r)`.
    2. Positive 3D collimated clearance: for ALL `η ∈ (85 / 100, 1]` at `V_coh = 1`,
       `2 < S_ZX`, `2 < S_XY`, AND `0 < J(η, 1, 1/4)`.
    3. Dynamical spin-dephasing collapse: for ALL `0 < η ≤ 1` and `0 ≤ V_coh ≤ 3 / 10`,
       `S_XY(η, V_coh) < 2`, `S_ZX(η, V_coh) < 2`, AND `∀ r > 0, J(η, V_coh, r) < 0`. -/
theorem thm_g3d_spin_entangled_chsh_and_eberhard_threshold :
    ((∀ φ : ℝ, (g3dObs3XY φ)ᴴ = g3dObs3XY φ ∧ g3dObs3XY φ * g3dObs3XY φ = 1) ∧
     (∀ η V_coh : ℝ,
        Matrix.trace (g3dBellRho η V_coh) = 1 ∧
        (g3dBellRho η V_coh)ᵀ = g3dBellRho η V_coh ∧
        (∀ a : ℝ, Matrix.trace (g3dKron3 (g3dObs3ZX a) (1 : Matrix (Fin 3) (Fin 3) ℝ) * g3dBellRho η V_coh) = 1 - η) ∧
        g3dChshZX η V_coh = Real.sqrt 2 * (1 + V_coh) * η ^ 2 + 2 * (1 - η) ^ 2 ∧
        g3dChshXY η V_coh = 2 * Real.sqrt 2 * V_coh * η ^ 2 + 2 * (1 - η) ^ 2) ∧
     (∀ η V_coh r : ℝ, 0 < r →
        Matrix.trace (g3dEberhardRho η V_coh r) = 1 ∧
        g3dEberhardJ η V_coh r =
          (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) *
            (η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_coh) / (1 + r)))) ∧
    (∀ η : ℝ, 85 / 100 < η → η ≤ 1 →
      2 < g3dChshZX η 1 ∧ 2 < g3dChshXY η 1 ∧ 0 < g3dEberhardJ η 1 (1 / 4)) ∧
    (∀ η V_coh : ℝ, 0 < η → η ≤ 1 → 0 ≤ V_coh → V_coh ≤ 3 / 10 →
      g3dChshXY η V_coh < 2 ∧ g3dChshZX η V_coh < 2 ∧
      ∀ r : ℝ, 0 < r → g3dEberhardJ η V_coh r < 0) := by
  have hSqrt2Gt : (14142 / 10000 : ℝ) < Real.sqrt 2 :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  refine ⟨⟨g3d_obs3XY_props, ?_, ?_⟩, ?_, ?_⟩
  · intro η V_coh
    refine ⟨?_, ?_, ?_, g3d_chshZX_formula η V_coh, g3d_chshXY_formula η V_coh⟩
    · unfold Matrix.trace Matrix.diag; rw [g3d_sum_fin9_R]
      simp only [g3dBellRho, Matrix.of_apply]; norm_num; ring
    · ext i j; fin_cases i <;> fin_cases j <;> rfl
    · intro a
      rw [g3d_trace_kron_bell]
      simp only [g3dObs3ZX, Matrix.of_apply, Matrix.one_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
      norm_num; ring
  · intro η V_coh r hr
    have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
    refine ⟨?_, g3d_eberhardJ_formula η V_coh r hr⟩
    unfold Matrix.trace Matrix.diag; rw [g3d_sum_fin9_R]
    simp only [g3dEberhardRho, Matrix.of_apply]; norm_num; field_simp [hDen]; ring
  · intro η hηLo _hηHi
    have hηPos : 0 < η := by linarith
    have hQuad : 2 < 2 * (14142 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 := by
      have hFac :
          2 * (14142 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
            2 * η * (((14142 / 10000 : ℝ) + 1) * η - 2) := by ring
      nlinarith
    refine ⟨?_, ?_, ?_⟩
    · rw [g3d_chshZX_formula η 1]; nlinarith [sq_pos_of_pos hηPos]
    · rw [g3d_chshXY_formula η 1]; nlinarith [sq_pos_of_pos hηPos]
    · rw [g3d_eberhardJ_formula η 1 (1 / 4) (by norm_num)]
      have hPrePos : 0 < (1 / 4 : ℝ) ^ 2 * η / ((1 + (1 / 4 : ℝ) ^ 2) * (1 + 1 / 4)) := by positivity
      have hIn : 0 < η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - 1) / (1 + 1 / 4) := by
        have hEq : η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - 1) / (1 + 1 / 4) =
            (13 / 4 : ℝ) * η - 5 / 2 := by ring
        rw [hEq]; linarith
      exact mul_pos hPrePos hIn
  · intro η V_coh hηPos hηLe1 hV0 hV3
    have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
    refine ⟨?_, ?_, ?_⟩
    · rw [g3d_chshXY_formula η V_coh]
      have hSV : 2 * Real.sqrt 2 * V_coh ≤ 2 * (14143 / 10000 : ℝ) * (3 / 10) := by
        nlinarith [Real.sqrt_nonneg 2]
      have h1 : 2 * Real.sqrt 2 * V_coh * η ^ 2 ≤ 2 * (14143 / 10000 : ℝ) * (3 / 10) * η ^ 2 :=
        mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
      have h2 : 2 * (14143 / 10000 : ℝ) * (3 / 10) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          η * (((284858 / 100000 : ℝ)) * η - 4) := by ring
      nlinarith
    · rw [g3d_chshZX_formula η V_coh]
      have hSV : Real.sqrt 2 * (1 + V_coh) ≤ (14143 / 10000 : ℝ) * (13 / 10) := by
        nlinarith [Real.sqrt_nonneg 2]
      have h1 : Real.sqrt 2 * (1 + V_coh) * η ^ 2 ≤ (14143 / 10000 : ℝ) * (13 / 10) * η ^ 2 :=
        mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
      have h2 : (14143 / 10000 : ℝ) * (13 / 10) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          η * (((383859 / 100000 : ℝ)) * η - 4) := by ring
      nlinarith
    · intro r hr
      rw [g3d_eberhardJ_formula η V_coh r hr]
      have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
      have h1rPos : 0 < 1 + r := by linarith
      have hFrac : 2 * η * (7 / 10) / (1 + r) ≤ 2 * η * (1 - V_coh) / (1 + r) :=
        div_le_div_of_nonneg_right (by nlinarith) (le_of_lt h1rPos)
      have hNum : (η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η * (7 / 10) < 0 := by
        have hEq :
            (η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η * (7 / 10) =
              -(2 - 8 / 5 * η) - (4 - 4 * η) * r - (2 - η) * r ^ 2 := by ring
        have hT2 : 0 ≤ (4 - 4 * η) * r := by nlinarith
        have hT3 : 0 < (2 - η) * r ^ 2 := mul_pos (by linarith) (sq_pos_of_pos hr)
        rw [hEq]; linarith
      have hInNeg : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_coh) / (1 + r) < 0 := by
        have hSub : η * (3 + r) - 2 * (1 + r) - 2 * η * (7 / 10) / (1 + r) < 0 := by
          have hDiv :
              η * (3 + r) - 2 * (1 + r) - 2 * η * (7 / 10) / (1 + r) =
                ((η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η * (7 / 10)) / (1 + r) := by
            field_simp [ne_of_gt h1rPos]
          rw [hDiv]; exact div_neg_of_neg_of_pos hNum h1rPos
        linarith
      exact mul_neg_of_pos_of_neg hPrePos hInNeg

/-! ## Section 6: Exact `ℤ[ζ_9][1/6]` 3D Brickwork Reversibility & 3D Isotropic Dilution Ceiling -/

/-- Exact `ZMod 3` electric-flux squared (`0 ↦ 0`, `1, 2 ↦ 1`). -/
def g3dElecSqZ3 (e : ZMod 3) : ZMod 3 :=
  if e = 0 then 0 else 1

/-- Total electric-flux squared in `ZMod 3` on `Cube1State`. -/
def g3dCube1TotalElecSqZ3 (s : Cube1State) : ZMod 3 :=
  g3dElecSqZ3 s.e0 + g3dElecSqZ3 s.e1 + g3dElecSqZ3 s.e2 + g3dElecSqZ3 s.e3 +
  g3dElecSqZ3 s.e4 + g3dElecSqZ3 s.e5 + g3dElecSqZ3 s.e6 + g3dElecSqZ3 s.e7 +
  g3dElecSqZ3 s.e8 + g3dElecSqZ3 s.e9 + g3dElecSqZ3 s.e10 + g3dElecSqZ3 s.e11

/-- Exact `NinthLoc6` cube-root link phase `ω^k` (`k : ZMod 3`). -/
def g3dLinkPhaseCyc (k : ZMod 3) : NinthLoc6 :=
  match k.val with
  | 0 => NinthLoc6.one
  | 1 => NinthLoc6.omega
  | _ => NinthLoc6.conj NinthLoc6.omega

/-- Exact `NinthLoc6` magnetic plaquette diagonal coefficient `(2 + ω) / 3`. -/
def g3dPlaqACyc : NinthLoc6 :=
  NinthLoc6.mul (NinthLoc6.ofNinth ⟨2, 0, 0, 1, 0, 0⟩) NinthLoc6.inv3

/-- Exact `NinthLoc6` magnetic plaquette off-diagonal coefficient `(ω - 1) / 3`. -/
def g3dPlaqBCyc : NinthLoc6 :=
  NinthLoc6.mul (NinthLoc6.ofNinth ⟨-1, 0, 0, 1, 0, 0⟩) NinthLoc6.inv3

/-- Explicit degree-6 non-Eisenstein amplitude `1 + ζ_9 - ζ_9^2 + ζ_9^5` in `ℤ[ζ_9]`. -/
def g3dNonEisAmp : Ninth := ⟨1, 1, -1, 0, 0, 1⟩

/-- Exact `NinthLoc6` electric phase layer on `Cube1State`. -/
def g3dCycUElec (p : ZMod 3) (ψ : Cube1State → NinthLoc6) : Cube1State → NinthLoc6 :=
  fun s => g3dLinkPhaseCyc (p * g3dCube1TotalElecSqZ3 s) * ψ s

/-- Exact `NinthLoc6` inverse electric phase layer on `Cube1State`. -/
def g3dCycUElecInv (p : ZMod 3) (ψ : Cube1State → NinthLoc6) : Cube1State → NinthLoc6 :=
  fun s => g3dLinkPhaseCyc ((-p) * g3dCube1TotalElecSqZ3 s) * ψ s

/-- Exact `NinthLoc6` local weight-4 plaquette layer `U_{f,cyc}` on `Cube1State`. -/
def g3dCycUPlaq (f : Fin 6) (ψ : Cube1State → NinthLoc6) : Cube1State → NinthLoc6 :=
  fun s =>
    g3dPlaqACyc * ψ s +
    g3dPlaqBCyc * ψ (g3dCube1PlaqShift f s) +
    g3dPlaqBCyc * ψ (g3dCube1PlaqShiftInv f s)

/-- Exact `NinthLoc6` inverse local weight-4 plaquette layer `U_{f,cyc}ᴴ` on `Cube1State`. -/
def g3dCycUPlaqInv (f : Fin 6) (ψ : Cube1State → NinthLoc6) : Cube1State → NinthLoc6 :=
  fun s =>
    star g3dPlaqACyc * ψ s +
    star g3dPlaqBCyc * ψ (g3dCube1PlaqShift f s) +
    star g3dPlaqBCyc * ψ (g3dCube1PlaqShiftInv f s)

/-- Complete exact `NinthLoc6` 3D cube `Q_3` brickwork QCA beat (`U_zx U_yz U_xy U_elec`). -/
def g3dCycU3d (p : ZMod 3) (ψ : Cube1State → NinthLoc6) : Cube1State → NinthLoc6 :=
  g3dCycUPlaq 5 (g3dCycUPlaq 2 (g3dCycUPlaq 1 (g3dCycUPlaq 4
    (g3dCycUPlaq 3 (g3dCycUPlaq 0 (g3dCycUElec p ψ))))))

/-- Exact two-sided inverse of `g3dCycU3d p` over `ℤ[ζ_9][1/6]`. -/
def g3dCycU3dInv (p : ZMod 3) (ψ : Cube1State → NinthLoc6) : Cube1State → NinthLoc6 :=
  g3dCycUElecInv p (g3dCycUPlaqInv 0 (g3dCycUPlaqInv 3
    (g3dCycUPlaqInv 4 (g3dCycUPlaqInv 1 (g3dCycUPlaqInv 2 (g3dCycUPlaqInv 5 ψ))))))

/-- Exact squared cyclotomic norm `∑_{s : Cube1State} star(ψ s) * ψ s` in `ℤ[ζ_9][1/6]`. -/
def g3dCycNormSq (ψ : Cube1State → NinthLoc6) : NinthLoc6 :=
  ∑ s : Cube1State, star (ψ s) * ψ s

private def g3dCube1PlaqEquiv (f : Fin 6) : Cube1State ≃ Cube1State :=
  ⟨g3dCube1PlaqShift f, g3dCube1PlaqShiftInv f,
   g3d_cube1_plaq_inv_left f, g3d_cube1_plaq_inv_right f⟩

private def g3dCube1PlaqInvEquiv (f : Fin 6) : Cube1State ≃ Cube1State :=
  ⟨g3dCube1PlaqShiftInv f, g3dCube1PlaqShift f,
   g3d_cube1_plaq_inv_right f, g3d_cube1_plaq_inv_left f⟩

private theorem g3d_linkPhaseCyc_unit (k : ZMod 3) :
    star (g3dLinkPhaseCyc k) * g3dLinkPhaseCyc k = 1 ∧
    g3dLinkPhaseCyc (-k) * g3dLinkPhaseCyc k = 1 ∧
    g3dLinkPhaseCyc k * g3dLinkPhaseCyc (-k) = 1 := by
  fin_cases k <;>
    exact ⟨Quot.sound (by decide), Quot.sound (by decide), Quot.sound (by decide)⟩

private theorem g3d_plaqCyc_unit :
    star g3dPlaqACyc * g3dPlaqACyc + star g3dPlaqBCyc * g3dPlaqBCyc + star g3dPlaqBCyc * g3dPlaqBCyc = 1 ∧
    star g3dPlaqACyc * g3dPlaqBCyc + star g3dPlaqBCyc * g3dPlaqACyc + star g3dPlaqBCyc * g3dPlaqBCyc = 0 :=
  ⟨Quot.sound (by decide), Quot.sound (by decide)⟩

private theorem g3d_cyc_plaq_norm (f : Fin 6) (ψ : Cube1State → NinthLoc6) :
    g3dCycNormSq (g3dCycUPlaq f ψ) = g3dCycNormSq ψ := by
  have hP1 := g3d_plaqCyc_unit.1
  have hP2 := g3d_plaqCyc_unit.2
  set a := g3dPlaqACyc
  set b := g3dPlaqBCyc
  have hTerm : ∀ s : Cube1State,
      star (g3dCycUPlaq f ψ s) * g3dCycUPlaq f ψ s =
      (star a * a) * (star (ψ s) * ψ s) +
      (star b * b) * (star (ψ (g3dCube1PlaqShift f s)) * ψ (g3dCube1PlaqShift f s)) +
      (star b * b) * (star (ψ (g3dCube1PlaqShiftInv f s)) * ψ (g3dCube1PlaqShiftInv f s)) +
      (star a * b) * (star (ψ s) * ψ (g3dCube1PlaqShift f s)) +
      (star b * a) * (star (ψ (g3dCube1PlaqShiftInv f s)) * ψ s) +
      (star b * b) * (star (ψ (g3dCube1PlaqShift f s)) * ψ (g3dCube1PlaqShiftInv f s)) +
      (star a * b) * (star (ψ s) * ψ (g3dCube1PlaqShiftInv f s)) +
      (star b * a) * (star (ψ (g3dCube1PlaqShift f s)) * ψ s) +
      (star b * b) * (star (ψ (g3dCube1PlaqShiftInv f s)) * ψ (g3dCube1PlaqShift f s)) := by
    intro s; unfold g3dCycUPlaq; simp only [star_add, star_mul]; ring
  have hD1 : (∑ s : Cube1State, star (ψ (g3dCube1PlaqShift f s)) * ψ (g3dCube1PlaqShift f s)) =
      ∑ s : Cube1State, star (ψ s) * ψ s :=
    Equiv.sum_comp (g3dCube1PlaqEquiv f) (fun s => star (ψ s) * ψ s)
  have hD2 : (∑ s : Cube1State, star (ψ (g3dCube1PlaqShiftInv f s)) * ψ (g3dCube1PlaqShiftInv f s)) =
      ∑ s : Cube1State, star (ψ s) * ψ s :=
    Equiv.sum_comp (g3dCube1PlaqInvEquiv f) (fun s => star (ψ s) * ψ s)
  have hA1 : (∑ s : Cube1State, star (ψ (g3dCube1PlaqShiftInv f s)) * ψ s) =
      ∑ s : Cube1State, star (ψ s) * ψ (g3dCube1PlaqShift f s) := by
    calc (∑ s : Cube1State, star (ψ (g3dCube1PlaqShiftInv f s)) * ψ s)
        = ∑ s : Cube1State, star (ψ (g3dCube1PlaqShiftInv f s)) *
            ψ (g3dCube1PlaqShift f (g3dCube1PlaqShiftInv f s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_; rw [g3d_cube1_plaq_inv_right f s]
      _ = ∑ s : Cube1State, star (ψ s) * ψ (g3dCube1PlaqShift f s) :=
            Equiv.sum_comp (g3dCube1PlaqInvEquiv f) (fun s => star (ψ s) * ψ (g3dCube1PlaqShift f s))
  have hA2 : (∑ s : Cube1State, star (ψ (g3dCube1PlaqShift f s)) * ψ (g3dCube1PlaqShiftInv f s)) =
      ∑ s : Cube1State, star (ψ s) * ψ (g3dCube1PlaqShift f s) := by
    calc (∑ s : Cube1State, star (ψ (g3dCube1PlaqShift f s)) * ψ (g3dCube1PlaqShiftInv f s))
        = ∑ s : Cube1State, star (ψ (g3dCube1PlaqShift f s)) *
            ψ (g3dCube1PlaqShift f (g3dCube1PlaqShift f s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_; rw [g3d_cube1_plaq_sq f s]
      _ = ∑ s : Cube1State, star (ψ s) * ψ (g3dCube1PlaqShift f s) :=
            Equiv.sum_comp (g3dCube1PlaqEquiv f) (fun s => star (ψ s) * ψ (g3dCube1PlaqShift f s))
  have hB1 : (∑ s : Cube1State, star (ψ (g3dCube1PlaqShift f s)) * ψ s) =
      ∑ s : Cube1State, star (ψ s) * ψ (g3dCube1PlaqShiftInv f s) := by
    calc (∑ s : Cube1State, star (ψ (g3dCube1PlaqShift f s)) * ψ s)
        = ∑ s : Cube1State, star (ψ (g3dCube1PlaqShift f s)) *
            ψ (g3dCube1PlaqShiftInv f (g3dCube1PlaqShift f s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_; rw [g3d_cube1_plaq_inv_left f s]
      _ = ∑ s : Cube1State, star (ψ s) * ψ (g3dCube1PlaqShiftInv f s) :=
            Equiv.sum_comp (g3dCube1PlaqEquiv f) (fun s => star (ψ s) * ψ (g3dCube1PlaqShiftInv f s))
  have hB2 : (∑ s : Cube1State, star (ψ (g3dCube1PlaqShiftInv f s)) * ψ (g3dCube1PlaqShift f s)) =
      ∑ s : Cube1State, star (ψ s) * ψ (g3dCube1PlaqShiftInv f s) := by
    calc (∑ s : Cube1State, star (ψ (g3dCube1PlaqShiftInv f s)) * ψ (g3dCube1PlaqShift f s))
        = ∑ s : Cube1State, star (ψ (g3dCube1PlaqShiftInv f s)) *
            ψ (g3dCube1PlaqShiftInv f (g3dCube1PlaqShiftInv f s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_; rw [g3d_cube1_plaq_inv_sq f s]
      _ = ∑ s : Cube1State, star (ψ s) * ψ (g3dCube1PlaqShiftInv f s) :=
            Equiv.sum_comp (g3dCube1PlaqInvEquiv f) (fun s => star (ψ s) * ψ (g3dCube1PlaqShiftInv f s))
  unfold g3dCycNormSq
  simp_rw [hTerm, Finset.sum_add_distrib, ← Finset.mul_sum]
  rw [hD1, hD2, hA1, hA2, hB1, hB2]
  calc (star a * a) * (∑ s, star (ψ s) * ψ s) +
        (star b * b) * (∑ s, star (ψ s) * ψ s) +
        (star b * b) * (∑ s, star (ψ s) * ψ s) +
        (star a * b) * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShift f s)) +
        (star b * a) * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShift f s)) +
        (star b * b) * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShift f s)) +
        (star a * b) * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShiftInv f s)) +
        (star b * a) * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShiftInv f s)) +
        (star b * b) * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShiftInv f s))
      = (star a * a + star b * b + star b * b) * (∑ s, star (ψ s) * ψ s) +
        (star a * b + star b * a + star b * b) * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShift f s)) +
        (star a * b + star b * a + star b * b) * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShiftInv f s)) := by ring
    _ = 1 * (∑ s, star (ψ s) * ψ s) + 0 * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShift f s)) +
        0 * (∑ s, star (ψ s) * ψ (g3dCube1PlaqShiftInv f s)) := by rw [hP1, hP2]
    _ = ∑ s, star (ψ s) * ψ s := by ring

/-- Headline Theorem 6 (Exact Non-Eisenstein `ℤ[ζ_9][1/6]` 3D Brickwork Reversibility & 3D
    Six-Direction Isotropic Dilution Obstruction):
    1. Exact two-sided memoryless reversal `g3dCycU3dInv p (g3dCycU3d p ψ) = ψ` and
       `g3dCycU3d p (g3dCycU3dInv p ψ) = ψ`, exact `NinthLoc6` norm preservation, and exact
       all-8-vertex `ZMod 3` Gauss invariance on `Cube1State`, plus explicit non-Eisenstein
       `ℤ[ζ_9]` witness `g3dNonEisAmp = 1 + ζ_9 - ζ_9^2 + ζ_9^5` (`conj(ζ_9^5) = ζ_9^4`,
       `c1 ≠ 0`, `c5 ≠ 0`, nonzero norm).
    2. Exact 3D 6-direction isotropic dilution ceiling: `1 / (2 * 3) = 1/6 < 2/3`, and EVERY
       isotropic arrival `0 < η_iso ≤ 1/6` strictly fails BOTH CHSH (`S_ZX < 2`, `S_XY < 2`) AND
       Eberhard (`J < 0`) for all `0 ≤ V_coh ≤ 1` and all `r > 0`. -/
theorem thm_g3d_zeta9_3d_brickwork_reversibility_and_isotropic_dilution :
    ((∀ (p : ZMod 3) (ψ : Cube1State → NinthLoc6),
        g3dCycU3dInv p (g3dCycU3d p ψ) = ψ ∧ g3dCycU3d p (g3dCycU3dInv p ψ) = ψ) ∧
     (∀ (p : ZMod 3) (ψ : Cube1State → NinthLoc6),
        g3dCycNormSq (g3dCycU3d p ψ) = g3dCycNormSq ψ) ∧
     (∀ (p : ZMod 3) (v : Fin 8) (g : ZMod 3) (ψ : Cube1State → NinthLoc6),
        (∀ s : Cube1State, g3dCube1GaussZ3 v s ≠ g → ψ s = 0) →
        ∀ s : Cube1State, g3dCube1GaussZ3 v s ≠ g → g3dCycU3d p ψ s = 0) ∧
     (Ninth.conj (Ninth.pow Ninth.zeta9 5) = Ninth.pow Ninth.zeta9 4 ∧
      g3dNonEisAmp.c1 ≠ 0 ∧ g3dNonEisAmp.c5 ≠ 0 ∧
      Ninth.mul (Ninth.conj g3dNonEisAmp) g3dNonEisAmp ≠ Ninth.zero)) ∧
    (((1 : ℝ) / (2 * 3) = 1 / 6 ∧ (1 / 6 : ℝ) < 2 / 3) ∧
     (∀ η_iso V_coh : ℝ, 0 < η_iso → η_iso ≤ 1 / 6 → 0 ≤ V_coh → V_coh ≤ 1 →
        g3dChshZX η_iso V_coh < 2 ∧ g3dChshXY η_iso V_coh < 2 ∧
        ∀ r : ℝ, 0 < r → g3dEberhardJ η_iso V_coh r < 0)) := by
  have hP1 := g3d_plaqCyc_unit.1
  have hP2 := g3d_plaqCyc_unit.2
  have hElecL : ∀ p ψ, g3dCycUElecInv p (g3dCycUElec p ψ) = ψ := by
    intro p ψ; funext s; unfold g3dCycUElecInv g3dCycUElec
    rw [neg_mul p (g3dCube1TotalElecSqZ3 s), ← mul_assoc, (g3d_linkPhaseCyc_unit _).2.1, one_mul]
  have hElecR : ∀ p ψ, g3dCycUElec p (g3dCycUElecInv p ψ) = ψ := by
    intro p ψ; funext s; unfold g3dCycUElec g3dCycUElecInv
    rw [neg_mul p (g3dCube1TotalElecSqZ3 s), ← mul_assoc, (g3d_linkPhaseCyc_unit _).2.2, one_mul]
  have hPlaqL : ∀ (f : Fin 6) ψ, g3dCycUPlaqInv f (g3dCycUPlaq f ψ) = ψ := by
    intro f ψ; funext s; unfold g3dCycUPlaqInv g3dCycUPlaq
    rw [g3d_cube1_plaq_sq f s, g3d_cube1_plaq_inv_left f s, g3d_cube1_plaq_inv_right f s,
      g3d_cube1_plaq_inv_sq f s]
    set a := g3dPlaqACyc
    set b := g3dPlaqBCyc
    calc star a * (a * ψ s + b * ψ (g3dCube1PlaqShift f s) + b * ψ (g3dCube1PlaqShiftInv f s)) +
         star b * (a * ψ (g3dCube1PlaqShift f s) + b * ψ (g3dCube1PlaqShiftInv f s) + b * ψ s) +
         star b * (a * ψ (g3dCube1PlaqShiftInv f s) + b * ψ s + b * ψ (g3dCube1PlaqShift f s))
        = (star a * a + star b * b + star b * b) * ψ s +
          (star a * b + star b * a + star b * b) * ψ (g3dCube1PlaqShift f s) +
          (star a * b + star b * a + star b * b) * ψ (g3dCube1PlaqShiftInv f s) := by ring
      _ = 1 * ψ s + 0 * ψ (g3dCube1PlaqShift f s) + 0 * ψ (g3dCube1PlaqShiftInv f s) := by rw [hP1, hP2]
      _ = ψ s := by ring
  have hPlaqR : ∀ (f : Fin 6) ψ, g3dCycUPlaq f (g3dCycUPlaqInv f ψ) = ψ := by
    intro f ψ; funext s; unfold g3dCycUPlaq g3dCycUPlaqInv
    rw [g3d_cube1_plaq_sq f s, g3d_cube1_plaq_inv_left f s, g3d_cube1_plaq_inv_right f s,
      g3d_cube1_plaq_inv_sq f s]
    set a := g3dPlaqACyc
    set b := g3dPlaqBCyc
    calc a * (star a * ψ s + star b * ψ (g3dCube1PlaqShift f s) + star b * ψ (g3dCube1PlaqShiftInv f s)) +
         b * (star a * ψ (g3dCube1PlaqShift f s) + star b * ψ (g3dCube1PlaqShiftInv f s) + star b * ψ s) +
         b * (star a * ψ (g3dCube1PlaqShiftInv f s) + star b * ψ s + star b * ψ (g3dCube1PlaqShift f s))
        = (star a * a + star b * b + star b * b) * ψ s +
          (star a * b + star b * a + star b * b) * ψ (g3dCube1PlaqShift f s) +
          (star a * b + star b * a + star b * b) * ψ (g3dCube1PlaqShiftInv f s) := by ring
      _ = 1 * ψ s + 0 * ψ (g3dCube1PlaqShift f s) + 0 * ψ (g3dCube1PlaqShiftInv f s) := by rw [hP1, hP2]
      _ = ψ s := by ring
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  refine ⟨⟨?_, ?_, ?_, ⟨by decide, by decide, by decide, by decide⟩⟩, ⟨⟨by norm_num, by norm_num⟩, ?_⟩⟩
  · intro p ψ
    constructor
    · unfold g3dCycU3dInv g3dCycU3d
      rw [hPlaqL 5, hPlaqL 2, hPlaqL 1, hPlaqL 4, hPlaqL 3, hPlaqL 0, hElecL]
    · unfold g3dCycU3d g3dCycU3dInv
      rw [hElecR, hPlaqR 0, hPlaqR 3, hPlaqR 4, hPlaqR 1, hPlaqR 2, hPlaqR 5]
  · intro p ψ
    unfold g3dCycU3d
    rw [g3d_cyc_plaq_norm 5, g3d_cyc_plaq_norm 2, g3d_cyc_plaq_norm 1,
      g3d_cyc_plaq_norm 4, g3d_cyc_plaq_norm 3, g3d_cyc_plaq_norm 0]
    unfold g3dCycNormSq g3dCycUElec
    refine Finset.sum_congr rfl fun s _ => ?_
    rw [star_mul]
    calc star (ψ s) * star (g3dLinkPhaseCyc (p * g3dCube1TotalElecSqZ3 s)) *
          (g3dLinkPhaseCyc (p * g3dCube1TotalElecSqZ3 s) * ψ s)
        = (star (g3dLinkPhaseCyc (p * g3dCube1TotalElecSqZ3 s)) *
            g3dLinkPhaseCyc (p * g3dCube1TotalElecSqZ3 s)) * (star (ψ s) * ψ s) := by ring
      _ = 1 * (star (ψ s) * ψ s) := by rw [(g3d_linkPhaseCyc_unit _).1]
      _ = star (ψ s) * ψ s := by ring
  · intro p v g ψ hSupp s hNe
    have hStepP : ∀ (f : Fin 6) (φ : Cube1State → NinthLoc6),
        (∀ x, g3dCube1GaussZ3 v x ≠ g → φ x = 0) →
        ∀ x, g3dCube1GaussZ3 v x ≠ g → g3dCycUPlaq f φ x = 0 := by
      intro f φ hφ x hx; unfold g3dCycUPlaq
      rw [hφ x hx, hφ (g3dCube1PlaqShift f x) (by rw [g3d_cube1_gauss_plaq]; exact hx),
        hφ (g3dCube1PlaqShiftInv f x) (by rw [g3d_cube1_gauss_plaq_inv]; exact hx)]
      ring
    have hE : ∀ x, g3dCube1GaussZ3 v x ≠ g → g3dCycUElec p ψ x = 0 := by
      intro x hx; unfold g3dCycUElec; rw [hSupp x hx, mul_zero]
    exact hStepP 5 _ (hStepP 2 _ (hStepP 1 _ (hStepP 4 _ (hStepP 3 _ (hStepP 0 _ hE))))) s hNe
  · intro η_iso V_coh hηPos hηLe _hV0 hV1
    have h1mV : 0 ≤ 1 - V_coh := by linarith
    have hFacNeg : (Real.sqrt 2 + 1) * η_iso - 2 < 0 := by nlinarith
    have hProdNeg : 2 * η_iso * ((Real.sqrt 2 + 1) * η_iso - 2) < 0 :=
      mul_neg_of_pos_of_neg (by linarith) hFacNeg
    refine ⟨?_, ?_, ?_⟩
    · rw [g3d_chshZX_formula η_iso V_coh]
      have h1 : Real.sqrt 2 * (1 + V_coh) * η_iso ^ 2 ≤ 2 * Real.sqrt 2 * η_iso ^ 2 := by
        have hEq : 2 * Real.sqrt 2 * η_iso ^ 2 - Real.sqrt 2 * (1 + V_coh) * η_iso ^ 2 =
            Real.sqrt 2 * (1 - V_coh) * η_iso ^ 2 := by ring
        have hNn : 0 ≤ Real.sqrt 2 * (1 - V_coh) * η_iso ^ 2 := by positivity
        linarith
      have h2 : 2 * Real.sqrt 2 * η_iso ^ 2 + 2 * (1 - η_iso) ^ 2 - 2 =
          2 * η_iso * ((Real.sqrt 2 + 1) * η_iso - 2) := by ring
      linarith
    · rw [g3d_chshXY_formula η_iso V_coh]
      have h1 : 2 * Real.sqrt 2 * V_coh * η_iso ^ 2 ≤ 2 * Real.sqrt 2 * η_iso ^ 2 := by
        have hEq : 2 * Real.sqrt 2 * η_iso ^ 2 - 2 * Real.sqrt 2 * V_coh * η_iso ^ 2 =
            2 * Real.sqrt 2 * (1 - V_coh) * η_iso ^ 2 := by ring
        have hNn : 0 ≤ 2 * Real.sqrt 2 * (1 - V_coh) * η_iso ^ 2 := by positivity
        linarith
      have h2 : 2 * Real.sqrt 2 * η_iso ^ 2 + 2 * (1 - η_iso) ^ 2 - 2 =
          2 * η_iso * ((Real.sqrt 2 + 1) * η_iso - 2) := by ring
      linarith
    · intro r hr
      rw [g3d_eberhardJ_formula η_iso V_coh r hr]
      have hPrePos : 0 < r ^ 2 * η_iso / ((1 + r ^ 2) * (1 + r)) := by positivity
      have h1rPos : 0 < 1 + r := by linarith
      have hNn : 0 ≤ 2 * η_iso * (1 - V_coh) / (1 + r) := by
        apply div_nonneg <;> nlinarith
      have hNeg : η_iso * (3 + r) - 2 * (1 + r) < 0 := by nlinarith
      exact mul_neg_of_pos_of_neg hPrePos (by linarith)

end Open3DGaugeQCAAndCollimatedBell
end Vibe
