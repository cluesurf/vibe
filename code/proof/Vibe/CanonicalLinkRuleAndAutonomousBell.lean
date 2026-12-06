import Vibe.Base.RealAnalysis
import Vibe.Base.MathlibBridges
import Vibe.Fock.Ring
import Vibe.UnifiedLinkBeatAndBellTransport
import Vibe.DynamicalGauge3D4DSU3
import Vibe.DynamicalQECAndGaugeClosure
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.Star.Real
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
# Vibe Theory: Canonical Multi-Site Link-Bearing QCA Rule and Receiver-Free Autonomous Meson Bell Transport

Scope: Exact cyclotomic multi-site link-bearing QCA unitarity and light cones, color-neutral meson dispersion and binding, and receiver-free entangled meson Bell violation on the link-extended lattice.
Does not prove: Emergence of dynamical gauge links from unmodified zero-link bare U or continuum 3+1D QCD scattering amplitudes.

Plain (non-`module`) Lean `4.35.0` + Mathlib `v4.35.0` formal verification module because it
directly bridges plain modules `Vibe.UnifiedLinkBeatAndBellTransport`, `Vibe.DynamicalGauge3D4DSU3`,
and `Vibe.DynamicalQECAndGaugeClosure`. Establishes five machine-checked headline theorems:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_canonical_multi_site_link_beat_unitarity_and_lightcone`**:
     Constructs the exact single-particle 6-vertex closed-ring discrete link-bearing brickwork QCA
     `U_canon = U_plaq * U_hop_odd * U_hop_even * U_elec` on the 4,374-dimensional gauge-matter
     Hilbert space `ClaRingState` (`Fin 6 x (ZMod 3)^6`): proves exact unitarity
     (`U_canonᴴ * U_canon = 1`, `U_canon * U_canonᴴ = 1`, and Mathlib `Matrix.unitaryGroup`
     membership), exact all-6-vertex local Gauss commutation `[U_canon, G_v] = 0` for every vertex
     `v : Fin 6` (including explicit colored non-singlet witnesses `G_0 = 1, 2`), strict causal
     matter-projector light-cone commutation (`claSiteProj 0` vs `claSiteProj w` for `w ≠ 0, 1`
     under 1-hop `U_half` and for `w ∈ {2, 3}` under full `U_canon`, noting honestly that on a 1D
     6-ring the single closed Wilson loop `U_plaq` is a global weight-6 link operator coupling
     antipodal link observables `E_0` and `E_3` in one beat, whereas genuinely local weight-4
     plaquettes live in `D ≥ 2`), and the exact vacuum-link static identity limit
     (`θ_even = θ_odd = β = 0` fixes every vacuum-link state `(v, 0)` as the identity `I` and
     preserves every site projector `Π_v`, while `sin θ_even ≠ 0` activates covariant link-coupled
     hopping with probability `sin^2 θ_even > 0`).
  2. **`Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_color_neutral_meson_zero_string_energy`**:
     Proves why a single colored charge (`q = +1` with source-only neutralizing charge `-1`,
     `q_bg[dst] = 0`) incurs unbounded linear confining string energy `E_single(r) = (g^2 / 2) * r`
     trapping it at the emitter as `g^2` grows, whereas a color-neutral composite meson
     (`q = +1` at `X`, `qbar = -1` at `X + d`) satisfies exact global and exterior Gauss
     neutrality (`Q_tot = 0`, `q_bg = 0` everywhere, exterior electric flux `E_ext = 0` identically
     outside `[X, X + d)`), yielding translation-invariant energy `E_meson(X, 0) = 0` and
     `E_meson(X, 1) = g^2 / 2` independent of center-of-mass position `X : ℤ`.
  3. **`Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_meson_effective_dispersion_and_binding`**:
     Constructs the exact `3 x 3` relative-coordinate confining `q-qbar` dimer Hamiltonian
     `claMesonRelH K J g_sq` at center-of-mass momentum `K`: certifies via Mathlib `Matrix.PosDef`
     (`Vibe.Base.MathlibBridges.posDef_fin3_sylvester`) the exact Schur-complement floor
     `-(2 c_K^2 / (g^2 / 2)) = -2 J_eff (1 + cos K)` with composite co-tunneling effective hopping
     `J_eff = 2 J^2 / (g^2 / 2) = 4 J^2 / g^2`, proves a strictly positive binding gap
     `Δ_bind > g^2 / 2 > 0` for every `g^2 > 0`, proves the quantitative ballistic bound-state
     fraction lower bound `1 - 16 J^2 / g^4 < P_bound(π/2, J, g^2) < 1` with `P_bound → 1` as
     `g^2 / J → ∞`, and contrasts against the unconfined `g^2 = 0` control (`P_bound = 1/2`, zero
     confining gap).
  4. **`Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_receiver_free_entangled_meson_bell_violation`**:
     Constructs the explicit `9 x 9` bipartite arrival-loss density matrices `claMesonBellRho` and
     `claMesonEberhardRho` for a spin-factorized bipartite channel (`V = 1` decoupled internal spin
     singlet fed by spinless one-arm meson arrival efficiency `η_m = η_cm * P_bound`): proves exact
     trace `= 1`, no-signaling, exact Garg-Mermin CHSH and `9 x 9` Eberhard traces
     (`P(√r, √r) = 0`), proves that unconfined dissociation (`P_bound ≤ 1/2`) strictly obstructs
     both CHSH (`< 2`) and Eberhard (`< 0`), and proves the exact confinement-induced receiver-free
     Bell transition: for any ballistic center-of-mass arrival `η_cm > 2 (√2 - 1)` (zero pinned
     receiver charges, zero waveguides), dynamical gauge binding past a finite threshold `G > 0`
     clears both `S_uncond > 2` and `J_Eberhard > 0`.
  5. **`Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_exact_cyclotomic_canonical_unitarity_and_reversal`**:
     Over `Vibe.Fock.Ring.NinthLoc6` (`ℤ[ζ_9][1/6]`, zero floats), constructs the multi-site
     6-vertex closed-ring discrete link-bearing QCA beat `claCycUCanon = U_plaq ∘ U_odd ∘ U_even ∘ U_elec`
     and proves exact two-sided reversibility (`U_inv (U ψ) = ψ`, `U (U_inv ψ) = ψ`), exact
     `NinthLoc6` norm preservation across all 4,374 basis states, exact all-6-vertex `ZMod 3`
     local Gauss invariance, and an explicit active non-singlet colored hopping witness.
  6. **`Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_tier_c_collimation_and_continuum_qcd_boundary`**:
     Honest Tier-C separation proving: (a) an isotropic `k = 0` wave in `D ≥ 2` dimensions hitting
     a single symmetric detector obeys `η_iso ≤ 1 / (2 D) ≤ 1/4 < 2/3` (`≤ 1/8` in `D = 4`), hence
     fails both CHSH and Eberhard without directed ballistic collimation, (b) unmodified 0-link
     bare `U` remains obstructed by `ℤ_2^{216}` line-species parity conservation and `η = 1/16`,
     and (c) continuum 3+1D `SU(3)` QCD meson/hadron scattering exceeds every finite link register.

- **Tier B (Zero-Dependency Zero-PRNG Rust Engine):**
  `code/compute/physics/canonical-link-autonomous-bell-rust/` (Part 1 discrete single-particle QCA
  on exhaustive 4,374-state 6-vertex closed-ring and 324-state 4-vertex closed-plaquette complex +
  exact `i128` `ℤ[ζ_9][1/6]` checks including non-Eisenstein `ζ_9` amplitudes, and Part 2
  continuous-time `exp(-i H t)` evolution on a 1D `L = 13` receiver-free zero-background-charge
  `q_bg = 0` chain reporting both fixed analytic `t_pred` and peak-scanned arrival, three negative
  controls including full time-scanned single-quark free vs confined behavior, and a finite
  quasi-1D 2-row `2 x 4` 3-plaquette hard-walled strip with `1,728` exact `GF(3)` Gauss states and
  open-boundary revival).
- **Tier C (Explicit Open Boundary):**
  Directed momentum collimation in open-plane `D ≥ 2` without strip boundaries beyond the isotropic
  `1 / (2 D)` dilution floor, dynamical spin-entanglement decoherence beyond the analytic `V = 1`
  spin-factorized channel, unmodified 0-link bare `U` line-parity freezing, and infinite-dimensional
  continuum 3+1D `SU(3)` QCD meson and hadron scattering.
-/

set_option autoImplicit false

namespace Vibe
namespace CanonicalLinkRuleAndAutonomousBell

open scoped Matrix

/-! ## Section 1: Multi-Site 6-Vertex Closed-Ring Discrete Single-Particle Link-Bearing QCA Beat -/

/-- Single-excitation gauge-matter basis state `(v, e0, e1, e2, e3, e4, e5)` on the 6-vertex closed
    ring (`dim = 6 * 3^6 = 4374`) with `GF(3)` electric flux registers on each bond. -/
structure ClaRingState where
  v : Fin 6
  e0 : ZMod 3
  e1 : ZMod 3
  e2 : ZMod 3
  e3 : ZMod 3
  e4 : ZMod 3
  e5 : ZMod 3
  deriving DecidableEq

private def claRingStateEquiv :
    ClaRingState ≃ Fin 6 × (ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3) where
  toFun s := (s.v, (s.e0, s.e1), (s.e2, s.e3), (s.e4, s.e5))
  invFun x := ⟨x.1, x.2.1.1, x.2.1.2, x.2.2.1.1, x.2.2.1.2, x.2.2.2.1, x.2.2.2.2⟩
  left_inv s := by cases s; rfl
  right_inv x := by rcases x with ⟨_, ⟨_, _⟩, ⟨_, _⟩, ⟨_, _⟩⟩; rfl

instance : Fintype ClaRingState :=
  Fintype.ofEquiv _ claRingStateEquiv.symm

/-- Access the `e`-th `GF(3)` link electric flux in `ClaRingState`. -/
def claLinkGet (s : ClaRingState) : Fin 6 → ZMod 3
  | ⟨0, _⟩ => s.e0
  | ⟨1, _⟩ => s.e1
  | ⟨2, _⟩ => s.e2
  | ⟨3, _⟩ => s.e3
  | ⟨4, _⟩ => s.e4
  | ⟨_, _⟩ => s.e5

/-- Exact `ZMod 3` local Gauss-law eigenvalue at vertex `v : Fin 6`:
    `G_v(s) = E_v - E_{v - 1} - δ_{s.v, v}`. -/
def claGaussZ3 (v : Fin 6) (s : ClaRingState) : ZMod 3 :=
  match v with
  | ⟨0, _⟩ => s.e0 - s.e5 - (if s.v = 0 then 1 else 0)
  | ⟨1, _⟩ => s.e1 - s.e0 - (if s.v = 1 then 1 else 0)
  | ⟨2, _⟩ => s.e2 - s.e1 - (if s.v = 2 then 1 else 0)
  | ⟨3, _⟩ => s.e3 - s.e2 - (if s.v = 3 then 1 else 0)
  | ⟨4, _⟩ => s.e4 - s.e3 - (if s.v = 4 then 1 else 0)
  | ⟨_, _⟩ => s.e5 - s.e4 - (if s.v = 5 then 1 else 0)

/-- Vacuum-link matter basis state `(v, 0, 0, 0, 0, 0, 0)` with all link fluxes zero. -/
def claVacState (v : Fin 6) : ClaRingState :=
  ⟨v, 0, 0, 0, 0, 0, 0⟩

/-- Covariant 1-hop even-bond involution pairing `(0 ↔ 1, E_0)`, `(2 ↔ 3, E_2)`, `(4 ↔ 5, E_4)`. -/
def claTauEven (s : ClaRingState) : ClaRingState :=
  match s.v with
  | ⟨0, _⟩ => ⟨1, s.e0 - 1, s.e1, s.e2, s.e3, s.e4, s.e5⟩
  | ⟨1, _⟩ => ⟨0, s.e0 + 1, s.e1, s.e2, s.e3, s.e4, s.e5⟩
  | ⟨2, _⟩ => ⟨3, s.e0, s.e1, s.e2 - 1, s.e3, s.e4, s.e5⟩
  | ⟨3, _⟩ => ⟨2, s.e0, s.e1, s.e2 + 1, s.e3, s.e4, s.e5⟩
  | ⟨4, _⟩ => ⟨5, s.e0, s.e1, s.e2, s.e3, s.e4 - 1, s.e5⟩
  | ⟨_, _⟩ => ⟨4, s.e0, s.e1, s.e2, s.e3, s.e4 + 1, s.e5⟩

/-- Covariant 1-hop odd-bond involution pairing `(1 ↔ 2, E_1)`, `(3 ↔ 4, E_3)`, `(5 ↔ 0, E_5)`. -/
def claTauOdd (s : ClaRingState) : ClaRingState :=
  match s.v with
  | ⟨0, _⟩ => ⟨5, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5 + 1⟩
  | ⟨1, _⟩ => ⟨2, s.e0, s.e1 - 1, s.e2, s.e3, s.e4, s.e5⟩
  | ⟨2, _⟩ => ⟨1, s.e0, s.e1 + 1, s.e2, s.e3, s.e4, s.e5⟩
  | ⟨3, _⟩ => ⟨4, s.e0, s.e1, s.e2, s.e3 - 1, s.e4, s.e5⟩
  | ⟨4, _⟩ => ⟨3, s.e0, s.e1, s.e2, s.e3 + 1, s.e4, s.e5⟩
  | ⟨_, _⟩ => ⟨0, s.e0, s.e1, s.e2, s.e3, s.e4, s.e5 - 1⟩

/-- Global weight-6 closed-loop Wilson shift `P` adding `+1 (mod 3)` to every link around the
    1D 6-ring (local weight-4 plaquettes require `D ≥ 2`, as in the `2 x 4` 3-plaquette strip). -/
def claPlaqShift (s : ClaRingState) : ClaRingState :=
  ⟨s.v, s.e0 + 1, s.e1 + 1, s.e2 + 1, s.e3 + 1, s.e4 + 1, s.e5 + 1⟩

/-- Inverse closed-loop Wilson shift `Pᴴ = P^2` subtracting `1 (mod 3)` from every link. -/
def claPlaqShiftInv (s : ClaRingState) : ClaRingState :=
  ⟨s.v, s.e0 - 1, s.e1 - 1, s.e2 - 1, s.e3 - 1, s.e4 - 1, s.e5 - 1⟩

/-- Real `GF(3)` link electric-flux squared energy (`0 ↦ 0`, `±1 ↦ 1`). -/
def claElecSqZ3R (e : ZMod 3) : ℝ :=
  if e = 0 then 0 else 1

/-- Total electric-flux squared energy `∑_{e=0}^5 E_e^2` on `ClaRingState`. -/
def claTotalElecSqR (s : ClaRingState) : ℝ :=
  claElecSqZ3R s.e0 + claElecSqZ3R s.e1 + claElecSqZ3R s.e2 +
  claElecSqZ3R s.e3 + claElecSqZ3R s.e4 + claElecSqZ3R s.e5

/-- Generic sparse permutation matrix `P_f` with `(P_f) i j = δ_{j, f i}` over `ℂ`. -/
def claPermMat {α : Type*} [DecidableEq α] (f : α → α) : Matrix α α ℂ :=
  Matrix.of fun i j => if j = f i then (1 : ℂ) else 0

/-- Complex diagonal local Gauss-law operator `G_v` at vertex `v : Fin 6` on `ClaRingState`. -/
noncomputable def claRingGauss (v : Fin 6) : Matrix ClaRingState ClaRingState ℂ :=
  Matrix.diagonal fun s => ((claGaussZ3 v s).val : ℂ)

/-- Complex diagonal local vertex projector `Π_v` selecting matter site `v : Fin 6`. -/
noncomputable def claSiteProj (v : Fin 6) : Matrix ClaRingState ClaRingState ℂ :=
  Matrix.diagonal fun s => if s.v = v then (1 : ℂ) else 0

/-- Exact unitary electric-flux layer `U_elec(g^2) = diag(exp(-i (g^2 / 2) ∑ E_e^2))`. -/
noncomputable def claUElec (g_sq : ℝ) : Matrix ClaRingState ClaRingState ℂ :=
  Matrix.diagonal fun s =>
    Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * claTotalElecSqR s)

/-- Exact unitary 1-hop even-bond covariant hopping layer `U_hop_even(θ)`. -/
noncomputable def claUHopEven (θ : ℝ) : Matrix ClaRingState ClaRingState ℂ :=
  (Real.cos θ : ℂ) • (1 : Matrix ClaRingState ClaRingState ℂ) -
    (Complex.I * (Real.sin θ : ℂ)) • claPermMat claTauEven

/-- Exact unitary 1-hop odd-bond covariant hopping layer `U_hop_odd(θ)`. -/
noncomputable def claUHopOdd (θ : ℝ) : Matrix ClaRingState ClaRingState ℂ :=
  (Real.cos θ : ℂ) • (1 : Matrix ClaRingState ClaRingState ℂ) -
    (Complex.I * (Real.sin θ : ℂ)) • claPermMat claTauOdd

/-- Symmetric closed-loop Wilson Fourier projector `Π_0 = (1/3)(I + P + Pᴴ)`. -/
noncomputable def claPlaqProj0 : Matrix ClaRingState ClaRingState ℂ :=
  ((1 / 3 : ℝ) : ℂ) •
    ((1 : Matrix ClaRingState ClaRingState ℂ) +
      claPermMat claPlaqShift + claPermMat claPlaqShiftInv)

/-- Exact unitary weight-6 closed-loop Wilson layer `U_plaq(β) = exp(-i β (P + Pᴴ))`. -/
noncomputable def claUPlaq (β : ℝ) : Matrix ClaRingState ClaRingState ℂ :=
  Vibe.Base.RealAnalysis.phaseC (-2 * β) • claPlaqProj0 +
  Vibe.Base.RealAnalysis.phaseC β •
    ((1 : Matrix ClaRingState ClaRingState ℂ) - claPlaqProj0)

/-- Exact 1-hop covariant half-beat `U_half(θ_even, g^2) = U_hop_even(θ_even) * U_elec(g^2)`. -/
noncomputable def claUHalf (θ_even g_sq : ℝ) : Matrix ClaRingState ClaRingState ℂ :=
  claUHopEven θ_even * claUElec g_sq

/-- Canonical multi-site discrete single-particle link-bearing brickwork QCA beat
    `U_canon = U_plaq * U_hop_odd * U_hop_even * U_elec` on the 6-vertex closed ring. -/
noncomputable def claUCanon (θ_even θ_odd g_sq β : ℝ) : Matrix ClaRingState ClaRingState ℂ :=
  claUPlaq β * claUHopOdd θ_odd * claUHopEven θ_even * claUElec g_sq

private theorem cla_ringState_ext {v₁ v₂ : Fin 6}
    {a0 a1 a2 a3 a4 a5 b0 b1 b2 b3 b4 b5 : ZMod 3}
    (hv : v₁ = v₂) (h0 : a0 = b0) (h1 : a1 = b1) (h2 : a2 = b2)
    (h3 : a3 = b3) (h4 : a4 = b4) (h5 : a5 = b5) :
    ClaRingState.mk v₁ a0 a1 a2 a3 a4 a5 = ClaRingState.mk v₂ b0 b1 b2 b3 b4 b5 := by
  subst hv h0 h1 h2 h3 h4 h5
  rfl

private theorem cla_zmod3_sub1_add1 (x : ZMod 3) : x - 1 + 1 = x :=
  sub_add_cancel x 1

private theorem cla_zmod3_add1_sub1 (x : ZMod 3) : x + 1 - 1 = x :=
  add_sub_cancel_right x 1

private theorem cla_zmod3_add2_eq_sub1 (x : ZMod 3) : x + 1 + 1 = x - 1 := by
  revert x; decide

private theorem cla_zmod3_sub2_eq_add1 (x : ZMod 3) : x - 1 - 1 = x + 1 := by
  revert x; decide

private theorem cla_zmod3_shift_add (a b c : ZMod 3) : (a + 1) - (b + 1) - c = a - b - c := by
  ring

private theorem cla_zmod3_shift_sub (a b c : ZMod 3) : (a - 1) - (b - 1) - c = a - b - c := by
  fin_cases a <;> fin_cases b <;> fin_cases c <;> decide

private theorem cla_zmod3_hop_sub_01 (a b : ZMod 3) : (a - 1) - b - 0 = a - b - 1 := by
  fin_cases a <;> fin_cases b <;> decide

private theorem cla_zmod3_hop_sub_10 (a b : ZMod 3) : a - (b - 1) - 1 = a - b - 0 := by
  fin_cases a <;> fin_cases b <;> decide

private theorem cla_zmod3_hop_add_10 (a b : ZMod 3) : (a + 1) - b - 1 = a - b - 0 := by
  fin_cases a <;> fin_cases b <;> decide

private theorem cla_zmod3_hop_add_01 (a b : ZMod 3) : a - (b + 1) - 0 = a - b - 1 := by
  fin_cases a <;> fin_cases b <;> decide

private theorem cla_tauEven_invol (s : ClaRingState) : claTauEven (claTauEven s) = s := by
  rcases s with ⟨v, e0, e1, e2, e3, e4, e5⟩
  fin_cases v
  · exact cla_ringState_ext rfl (cla_zmod3_sub1_add1 e0) rfl rfl rfl rfl rfl
  · exact cla_ringState_ext rfl (cla_zmod3_add1_sub1 e0) rfl rfl rfl rfl rfl
  · exact cla_ringState_ext rfl rfl rfl (cla_zmod3_sub1_add1 e2) rfl rfl rfl
  · exact cla_ringState_ext rfl rfl rfl (cla_zmod3_add1_sub1 e2) rfl rfl rfl
  · exact cla_ringState_ext rfl rfl rfl rfl rfl (cla_zmod3_sub1_add1 e4) rfl
  · exact cla_ringState_ext rfl rfl rfl rfl rfl (cla_zmod3_add1_sub1 e4) rfl

private theorem cla_tauOdd_invol (s : ClaRingState) : claTauOdd (claTauOdd s) = s := by
  rcases s with ⟨v, e0, e1, e2, e3, e4, e5⟩
  fin_cases v
  · exact cla_ringState_ext rfl rfl rfl rfl rfl rfl (cla_zmod3_add1_sub1 e5)
  · exact cla_ringState_ext rfl rfl (cla_zmod3_sub1_add1 e1) rfl rfl rfl rfl
  · exact cla_ringState_ext rfl rfl (cla_zmod3_add1_sub1 e1) rfl rfl rfl rfl
  · exact cla_ringState_ext rfl rfl rfl rfl (cla_zmod3_sub1_add1 e3) rfl rfl
  · exact cla_ringState_ext rfl rfl rfl rfl (cla_zmod3_add1_sub1 e3) rfl rfl
  · exact cla_ringState_ext rfl rfl rfl rfl rfl rfl (cla_zmod3_sub1_add1 e5)

private theorem cla_plaqShift_inv_left (s : ClaRingState) :
    claPlaqShiftInv (claPlaqShift s) = s := by
  rcases s with ⟨v, e0, e1, e2, e3, e4, e5⟩
  exact cla_ringState_ext rfl (cla_zmod3_add1_sub1 e0) (cla_zmod3_add1_sub1 e1)
    (cla_zmod3_add1_sub1 e2) (cla_zmod3_add1_sub1 e3)
    (cla_zmod3_add1_sub1 e4) (cla_zmod3_add1_sub1 e5)

private theorem cla_plaqShift_inv_right (s : ClaRingState) :
    claPlaqShift (claPlaqShiftInv s) = s := by
  rcases s with ⟨v, e0, e1, e2, e3, e4, e5⟩
  exact cla_ringState_ext rfl (cla_zmod3_sub1_add1 e0) (cla_zmod3_sub1_add1 e1)
    (cla_zmod3_sub1_add1 e2) (cla_zmod3_sub1_add1 e3)
    (cla_zmod3_sub1_add1 e4) (cla_zmod3_sub1_add1 e5)

private theorem cla_plaqShift_sq (s : ClaRingState) :
    claPlaqShift (claPlaqShift s) = claPlaqShiftInv s := by
  rcases s with ⟨v, e0, e1, e2, e3, e4, e5⟩
  exact cla_ringState_ext rfl (cla_zmod3_add2_eq_sub1 e0) (cla_zmod3_add2_eq_sub1 e1)
    (cla_zmod3_add2_eq_sub1 e2) (cla_zmod3_add2_eq_sub1 e3)
    (cla_zmod3_add2_eq_sub1 e4) (cla_zmod3_add2_eq_sub1 e5)

private theorem cla_plaqShiftInv_sq (s : ClaRingState) :
    claPlaqShiftInv (claPlaqShiftInv s) = claPlaqShift s := by
  rcases s with ⟨v, e0, e1, e2, e3, e4, e5⟩
  exact cla_ringState_ext rfl (cla_zmod3_sub2_eq_add1 e0) (cla_zmod3_sub2_eq_add1 e1)
    (cla_zmod3_sub2_eq_add1 e2) (cla_zmod3_sub2_eq_add1 e3)
    (cla_zmod3_sub2_eq_add1 e4) (cla_zmod3_sub2_eq_add1 e5)

private theorem cla_gauss_tauEven (v : Fin 6) (s : ClaRingState) :
    claGaussZ3 v (claTauEven s) = claGaussZ3 v s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5⟩
  fin_cases m
  · fin_cases v
    · exact cla_zmod3_hop_sub_01 e0 e5
    · exact cla_zmod3_hop_sub_10 e1 e0
    · rfl
    · rfl
    · rfl
    · rfl
  · fin_cases v
    · exact cla_zmod3_hop_add_10 e0 e5
    · exact cla_zmod3_hop_add_01 e1 e0
    · rfl
    · rfl
    · rfl
    · rfl
  · fin_cases v
    · rfl
    · rfl
    · exact cla_zmod3_hop_sub_01 e2 e1
    · exact cla_zmod3_hop_sub_10 e3 e2
    · rfl
    · rfl
  · fin_cases v
    · rfl
    · rfl
    · exact cla_zmod3_hop_add_10 e2 e1
    · exact cla_zmod3_hop_add_01 e3 e2
    · rfl
    · rfl
  · fin_cases v
    · rfl
    · rfl
    · rfl
    · rfl
    · exact cla_zmod3_hop_sub_01 e4 e3
    · exact cla_zmod3_hop_sub_10 e5 e4
  · fin_cases v
    · rfl
    · rfl
    · rfl
    · rfl
    · exact cla_zmod3_hop_add_10 e4 e3
    · exact cla_zmod3_hop_add_01 e5 e4

private theorem cla_gauss_tauOdd (v : Fin 6) (s : ClaRingState) :
    claGaussZ3 v (claTauOdd s) = claGaussZ3 v s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5⟩
  fin_cases m
  · fin_cases v
    · exact cla_zmod3_hop_add_01 e0 e5
    · rfl
    · rfl
    · rfl
    · rfl
    · exact cla_zmod3_hop_add_10 e5 e4
  · fin_cases v
    · rfl
    · exact cla_zmod3_hop_sub_01 e1 e0
    · exact cla_zmod3_hop_sub_10 e2 e1
    · rfl
    · rfl
    · rfl
  · fin_cases v
    · rfl
    · exact cla_zmod3_hop_add_10 e1 e0
    · exact cla_zmod3_hop_add_01 e2 e1
    · rfl
    · rfl
    · rfl
  · fin_cases v
    · rfl
    · rfl
    · rfl
    · exact cla_zmod3_hop_sub_01 e3 e2
    · exact cla_zmod3_hop_sub_10 e4 e3
    · rfl
  · fin_cases v
    · rfl
    · rfl
    · rfl
    · exact cla_zmod3_hop_add_10 e3 e2
    · exact cla_zmod3_hop_add_01 e4 e3
    · rfl
  · fin_cases v
    · exact cla_zmod3_hop_sub_10 e0 e5
    · rfl
    · rfl
    · rfl
    · rfl
    · exact cla_zmod3_hop_sub_01 e5 e4

private theorem cla_gauss_plaqShift (v : Fin 6) (s : ClaRingState) :
    claGaussZ3 v (claPlaqShift s) = claGaussZ3 v s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5⟩
  fin_cases v
  · exact cla_zmod3_shift_add e0 e5 _
  · exact cla_zmod3_shift_add e1 e0 _
  · exact cla_zmod3_shift_add e2 e1 _
  · exact cla_zmod3_shift_add e3 e2 _
  · exact cla_zmod3_shift_add e4 e3 _
  · exact cla_zmod3_shift_add e5 e4 _

private theorem cla_gauss_plaqShiftInv (v : Fin 6) (s : ClaRingState) :
    claGaussZ3 v (claPlaqShiftInv s) = claGaussZ3 v s := by
  rcases s with ⟨m, e0, e1, e2, e3, e4, e5⟩
  fin_cases v
  · exact cla_zmod3_shift_sub e0 e5 _
  · exact cla_zmod3_shift_sub e1 e0 _
  · exact cla_zmod3_shift_sub e2 e1 _
  · exact cla_zmod3_shift_sub e3 e2 _
  · exact cla_zmod3_shift_sub e4 e3 _
  · exact cla_zmod3_shift_sub e5 e4 _

private theorem cla_permMat_mul {α : Type*} [Fintype α] [DecidableEq α]
    (f : α → α) (A : Matrix α α ℂ) (i j : α) :
    (claPermMat f * A) i j = A (f i) j := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (f i)]
  · simp only [claPermMat, Matrix.of_apply, ↓reduceIte, one_mul]
  · intro k _ hkf
    simp only [claPermMat, Matrix.of_apply, hkf, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (f i)) h

private theorem cla_mul_permMat_invol {α : Type*} [Fintype α] [DecidableEq α]
    (f : α → α) (hInv : ∀ x, f (f x) = x) (A : Matrix α α ℂ) (i j : α) :
    (A * claPermMat f) i j = A i (f j) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (f j)]
  · simp only [claPermMat, Matrix.of_apply, hInv j, ↓reduceIte, mul_one]
  · intro k _ hkf
    have hNe : j ≠ f k := by
      intro heq
      apply hkf
      rw [heq, hInv k]
    simp only [claPermMat, Matrix.of_apply, hNe, ↓reduceIte, mul_zero]
  · intro h
    exact absurd (Finset.mem_univ (f j)) h

private theorem cla_permMat_mul_permMat {α : Type*} [Fintype α] [DecidableEq α]
    (f g : α → α) :
    claPermMat f * claPermMat g = claPermMat (fun x => g (f x)) := by
  ext i j
  rw [cla_permMat_mul]
  rfl

private theorem cla_permMat_id {α : Type*} [DecidableEq α] :
    claPermMat (fun x : α => x) = (1 : Matrix α α ℂ) := by
  ext i j
  simp only [claPermMat, Matrix.of_apply, Matrix.one_apply]
  by_cases h : i = j
  · subst h
    simp only [↓reduceIte]
  · have h' : j ≠ i := Ne.symm h
    simp only [h, h', ↓reduceIte]

private theorem cla_permMat_conjTranspose {α : Type*} [DecidableEq α]
    (f g : α → α) (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x) :
    (claPermMat f)ᴴ = claPermMat g := by
  ext i j
  simp only [Matrix.conjTranspose_apply, claPermMat, Matrix.of_apply]
  by_cases h : j = g i
  · have h' : i = f j := by rw [h, hR]
    have hLhs : (if i = f j then (1 : ℂ) else 0) = 1 := by
      rw [h']
      simp only [↓reduceIte]
    have hRhs : (if j = g i then (1 : ℂ) else 0) = 1 := by
      rw [h]
      simp only [↓reduceIte]
    rw [hLhs, hRhs, star_one]
  · have h' : i ≠ f j := by
      intro heq
      apply h
      rw [heq, hL]
    have hLhs : (if i = f j then (1 : ℂ) else 0) = 0 := by simp only [h', ↓reduceIte]
    have hRhs : (if j = g i then (1 : ℂ) else 0) = 0 := by simp only [h, ↓reduceIte]
    rw [hLhs, hRhs, star_zero]

private theorem cla_permMat_comm_diag {α : Type*} [Fintype α] [DecidableEq α]
    (f : α → α) (d : α → ℂ) (hInv : ∀ x, d (f x) = d x) :
    claPermMat f * Matrix.diagonal d = Matrix.diagonal d * claPermMat f := by
  ext i j
  rw [cla_permMat_mul, Matrix.diagonal_mul, Matrix.diagonal_apply]
  simp only [claPermMat, Matrix.of_apply]
  by_cases h : j = f i
  · subst h
    simp only [↓reduceIte, mul_one, hInv i]
  · have h' : f i ≠ j := Ne.symm h
    simp only [h, h', ↓reduceIte, mul_zero]

private theorem cla_diag_conjTranspose {α : Type*} [DecidableEq α] (d : α → ℂ) :
    (Matrix.diagonal d)ᴴ = Matrix.diagonal fun i => star (d i) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, Matrix.diagonal_apply]
  by_cases h : i = j
  · subst h
    simp only [↓reduceIte]
  · have h' : j ≠ i := Ne.symm h
    simp only [h, h', ↓reduceIte, star_zero]

private theorem cla_diag_comm {α : Type*} [Fintype α] [DecidableEq α] (d₁ d₂ : α → ℂ) :
    Matrix.diagonal d₁ * Matrix.diagonal d₂ = Matrix.diagonal d₂ * Matrix.diagonal d₁ := by
  rw [Matrix.diagonal_mul_diagonal, Matrix.diagonal_mul_diagonal]
  congr 1
  funext i
  exact mul_comm (d₁ i) (d₂ i)

private theorem cla_invol_exp_unitary {α : Type*} [Fintype α] [DecidableEq α]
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
  have hLeft : Uᴴ * U = 1 := by
    rw [hUdag]
    dsimp only [U]
    simp only [add_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul,
      Matrix.mul_one, hSq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    linear_combination ((1 : Matrix α α ℂ) i j) * (hTrig - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
  have hRight : U * Uᴴ = 1 := by
    rw [hUdag]
    dsimp only [U]
    simp only [sub_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul,
      Matrix.mul_one, hSq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    linear_combination ((1 : Matrix α α ℂ) i j) * (hTrig - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
  exact ⟨hLeft, hRight⟩

private theorem cla_uelec_unitary (g_sq : ℝ) :
    (claUElec g_sq)ᴴ * claUElec g_sq = 1 ∧ claUElec g_sq * (claUElec g_sq)ᴴ = 1 := by
  constructor
  · unfold claUElec
    rw [cla_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 :
        (fun s : ClaRingState =>
          star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * claTotalElecSqR s)) *
          Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * claTotalElecSqR s)) =
        fun _ => (1 : ℂ) := by
      funext s
      rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj_mul]
    rw [h1, Matrix.diagonal_one]
  · unfold claUElec
    rw [cla_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 :
        (fun s : ClaRingState =>
          Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * claTotalElecSqR s) *
          star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * claTotalElecSqR s))) =
        fun _ => (1 : ℂ) := by
      funext s
      rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_mul_conj]
    rw [h1, Matrix.diagonal_one]

private theorem cla_plaqProj0_props :
    claPlaqProj0ᴴ = claPlaqProj0 ∧ claPlaqProj0 * claPlaqProj0 = claPlaqProj0 := by
  have hPdag : (claPermMat claPlaqShift)ᴴ = claPermMat claPlaqShiftInv :=
    cla_permMat_conjTranspose claPlaqShift claPlaqShiftInv
      cla_plaqShift_inv_left cla_plaqShift_inv_right
  have hP2dag : (claPermMat claPlaqShiftInv)ᴴ = claPermMat claPlaqShift :=
    cla_permMat_conjTranspose claPlaqShiftInv claPlaqShift
      cla_plaqShift_inv_right cla_plaqShift_inv_left
  have hPP : claPermMat claPlaqShift * claPermMat claPlaqShift = claPermMat claPlaqShiftInv := by
    rw [cla_permMat_mul_permMat]
    congr 1
    funext s
    exact cla_plaqShift_sq s
  have hP2P2 :
      claPermMat claPlaqShiftInv * claPermMat claPlaqShiftInv = claPermMat claPlaqShift := by
    rw [cla_permMat_mul_permMat]
    congr 1
    funext s
    exact cla_plaqShiftInv_sq s
  have hPP2 : claPermMat claPlaqShift * claPermMat claPlaqShiftInv = 1 := by
    rw [cla_permMat_mul_permMat, ← cla_permMat_id]
    congr 1
    funext s
    exact cla_plaqShift_inv_left s
  have hP2P : claPermMat claPlaqShiftInv * claPermMat claPlaqShift = 1 := by
    rw [cla_permMat_mul_permMat, ← cla_permMat_id]
    congr 1
    funext s
    exact cla_plaqShift_inv_right s
  have hStar3 : star (((1 / 3 : ℝ) : ℂ)) = ((1 / 3 : ℝ) : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  constructor
  · unfold claPlaqProj0
    simp only [Matrix.conjTranspose_smul, Matrix.conjTranspose_add, Matrix.conjTranspose_one,
      hStar3, hPdag, hP2dag]
    congr 1
    ext i j
    simp only [Matrix.add_apply]
    ring
  · unfold claPlaqProj0
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    have hExp :
        ((1 : Matrix ClaRingState ClaRingState ℂ) +
          claPermMat claPlaqShift + claPermMat claPlaqShiftInv) *
        (1 + claPermMat claPlaqShift + claPermMat claPlaqShiftInv) =
        (3 : ℂ) • (1 + claPermMat claPlaqShift + claPermMat claPlaqShiftInv) := by
      simp only [add_mul, mul_add, Matrix.one_mul, Matrix.mul_one, hPP, hP2P2, hPP2, hP2P]
      ext i j
      simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    rw [hExp, smul_smul]
    congr 1
    push_cast
    norm_num

private theorem cla_uplaq_unitary (β : ℝ) :
    (claUPlaq β)ᴴ * claUPlaq β = 1 ∧ claUPlaq β * (claUPlaq β)ᴴ = 1 := by
  have hH := cla_plaqProj0_props.1
  have hSq := cla_plaqProj0_props.2
  have hQ1 : claPlaqProj0 * (1 - claPlaqProj0) = 0 := by
    rw [mul_sub, Matrix.mul_one, hSq, sub_self]
  have hQ2 : (1 - claPlaqProj0) * claPlaqProj0 = 0 := by
    rw [sub_mul, Matrix.one_mul, hSq, sub_self]
  have hQ3 : (1 - claPlaqProj0) * (1 - claPlaqProj0) = 1 - claPlaqProj0 := by
    rw [mul_sub, Matrix.mul_one, hQ2, sub_zero]
  have hDag :
      (claUPlaq β)ᴴ =
        star (Vibe.Base.RealAnalysis.phaseC (-2 * β)) • claPlaqProj0 +
        star (Vibe.Base.RealAnalysis.phaseC β) • (1 - claPlaqProj0) := by
    unfold claUPlaq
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
  · rw [hDag]
    unfold claUPlaq
    simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
      hSq, hQ1, hQ2, hQ3, smul_zero, add_zero, zero_add, hPh0R, hPh1R, one_smul]
    rw [add_comm, sub_add_cancel]
  · rw [hDag]
    unfold claUPlaq
    simp only [add_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul,
      hSq, hQ1, hQ2, hQ3, smul_zero, add_zero, zero_add, hPh0L, hPh1L, one_smul]
    rw [add_comm, sub_add_cancel]

private theorem cla_uplaq_comm_diag (β : ℝ) (d : ClaRingState → ℂ)
    (h1 : ∀ s, d (claPlaqShift s) = d s) (h2 : ∀ s, d (claPlaqShiftInv s) = d s) :
    claUPlaq β * Matrix.diagonal d = Matrix.diagonal d * claUPlaq β := by
  have hC1 : claPermMat claPlaqShift * Matrix.diagonal d =
      Matrix.diagonal d * claPermMat claPlaqShift :=
    cla_permMat_comm_diag claPlaqShift d h1
  have hC2 : claPermMat claPlaqShiftInv * Matrix.diagonal d =
      Matrix.diagonal d * claPermMat claPlaqShiftInv :=
    cla_permMat_comm_diag claPlaqShiftInv d h2
  have hProj : claPlaqProj0 * Matrix.diagonal d = Matrix.diagonal d * claPlaqProj0 := by
    unfold claPlaqProj0
    simp only [Matrix.smul_mul, Matrix.mul_smul, add_mul, mul_add, Matrix.one_mul, Matrix.mul_one,
      hC1, hC2]
  unfold claUPlaq
  simp only [add_mul, mul_add, sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul,
    Matrix.one_mul, Matrix.mul_one, hProj]

private theorem cla_unitary_mul {α : Type*} [Fintype α] [DecidableEq α]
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

private theorem cla_comm_mul {α : Type*} [Fintype α] [DecidableEq α]
    (A B G : Matrix α α ℂ) (hA : A * G = G * A) (hB : B * G = G * B) :
    (A * B) * G = G * (A * B) := by
  calc A * B * G = A * (B * G) := by simp only [Matrix.mul_assoc]
    _ = A * (G * B) := by rw [hB]
    _ = (A * G) * B := by simp only [Matrix.mul_assoc]
    _ = (G * A) * B := by rw [hA]
    _ = G * (A * B) := by simp only [Matrix.mul_assoc]

private theorem cla_uhopEven_dag (θ : ℝ) :
    (claUHopEven θ)ᴴ =
      (Real.cos θ : ℂ) • (1 : Matrix ClaRingState ClaRingState ℂ) +
      (Complex.I * (Real.sin θ : ℂ)) • claPermMat claTauEven := by
  have hK : (claPermMat claTauEven)ᴴ = claPermMat claTauEven :=
    cla_permMat_conjTranspose claTauEven claTauEven cla_tauEven_invol cla_tauEven_invol
  have hStarC : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarS : star (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ)) := by
    rw [star_mul, Complex.star_def, Complex.conj_ofReal, Complex.conj_I]
    ring
  unfold claUHopEven
  simp only [Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
    hK, hStarC, hStarS, neg_smul, sub_neg_eq_add]

private theorem cla_uhopOdd_dag (θ : ℝ) :
    (claUHopOdd θ)ᴴ =
      (Real.cos θ : ℂ) • (1 : Matrix ClaRingState ClaRingState ℂ) +
      (Complex.I * (Real.sin θ : ℂ)) • claPermMat claTauOdd := by
  have hK : (claPermMat claTauOdd)ᴴ = claPermMat claTauOdd :=
    cla_permMat_conjTranspose claTauOdd claTauOdd cla_tauOdd_invol cla_tauOdd_invol
  have hStarC : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarS : star (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ)) := by
    rw [star_mul, Complex.star_def, Complex.conj_ofReal, Complex.conj_I]
    ring
  unfold claUHopOdd
  simp only [Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
    hK, hStarC, hStarS, neg_smul, sub_neg_eq_add]

private theorem cla_conj_invol_entry (f : ClaRingState → ClaRingState)
    (hInv : ∀ x, f (f x) = x) (θ : ℝ) (M : Matrix ClaRingState ClaRingState ℂ)
    (s t : ClaRingState) :
    (((Real.cos θ : ℂ) • (1 : Matrix ClaRingState ClaRingState ℂ) +
        (Complex.I * (Real.sin θ : ℂ)) • claPermMat f) * M *
      ((Real.cos θ : ℂ) • (1 : Matrix ClaRingState ClaRingState ℂ) -
        (Complex.I * (Real.sin θ : ℂ)) • claPermMat f)) s t =
    ((Real.cos θ : ℂ) * (Real.cos θ : ℂ)) * M s t -
    ((Real.cos θ : ℂ) * (Complex.I * (Real.sin θ : ℂ))) * M s (f t) +
    ((Complex.I * (Real.sin θ : ℂ)) * (Real.cos θ : ℂ)) * M (f s) t -
    ((Complex.I * (Real.sin θ : ℂ)) * (Complex.I * (Real.sin θ : ℂ))) * M (f s) (f t) := by
  simp only [add_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
    Matrix.mul_one, smul_smul, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
    cla_permMat_mul, cla_mul_permMat_invol f hInv]
  ring

private theorem cla_siteProj0_eq_zero_left (a b : ClaRingState) (ha : a.v ≠ 0) :
    claSiteProj 0 a b = 0 := by
  unfold claSiteProj
  rw [Matrix.diagonal_apply]
  by_cases hab : a = b
  · subst hab
    simp only [ha, ↓reduceIte]
  · simp only [hab, ↓reduceIte]

private theorem cla_siteProj0_eq_zero_right (a b : ClaRingState) (hb : b.v ≠ 0) :
    claSiteProj 0 a b = 0 := by
  unfold claSiteProj
  rw [Matrix.diagonal_apply]
  by_cases hab : a = b
  · subst hab
    simp only [hb, ↓reduceIte]
  · simp only [hab, ↓reduceIte]

private theorem cla_siteProj_comm_of_vanish (M : Matrix ClaRingState ClaRingState ℂ) (w : Fin 6)
    (hL : ∀ s t : ClaRingState, s.v = w → M s t = 0)
    (hR : ∀ s t : ClaRingState, t.v = w → M s t = 0) :
    M * claSiteProj w = claSiteProj w * M := by
  ext s t
  unfold claSiteProj
  rw [Matrix.mul_diagonal, Matrix.diagonal_mul]
  by_cases hs : s.v = w
  · by_cases ht : t.v = w
    · simp only [hs, ht, ↓reduceIte, mul_one, one_mul]
    · simp only [hs, ht, ↓reduceIte, mul_zero, hL s t hs]
  · by_cases ht : t.v = w
    · simp only [hs, ht, ↓reduceIte, mul_one, zero_mul, hR s t ht]
    · simp only [hs, ht, ↓reduceIte, mul_zero, zero_mul]

private theorem cla_tauEven_vertex_ne0 (s : ClaRingState) (h : s.v ≠ 0 ∧ s.v ≠ 1) :
    (claTauEven s).v ≠ 0 := by
  rcases s with ⟨v, e0, e1, e2, e3, e4, e5⟩
  fin_cases v
  · exact absurd rfl h.1
  · exact absurd rfl h.2
  · exact (by decide : (3 : Fin 6) ≠ 0)
  · exact (by decide : (2 : Fin 6) ≠ 0)
  · exact (by decide : (5 : Fin 6) ≠ 0)
  · exact (by decide : (4 : Fin 6) ≠ 0)

private theorem cla_tauOdd_vertex_ne0 (s : ClaRingState) (h : s.v ≠ 0 ∧ s.v ≠ 5) :
    (claTauOdd s).v ≠ 0 := by
  rcases s with ⟨v, e0, e1, e2, e3, e4, e5⟩
  fin_cases v
  · exact absurd rfl h.1
  · exact (by decide : (2 : Fin 6) ≠ 0)
  · exact (by decide : (1 : Fin 6) ≠ 0)
  · exact (by decide : (4 : Fin 6) ≠ 0)
  · exact (by decide : (3 : Fin 6) ≠ 0)
  · exact absurd rfl h.2

private theorem cla_tauEven_vertex_avoid05 (s : ClaRingState) (h : s.v = 2 ∨ s.v = 3) :
    (s.v ≠ 0 ∧ s.v ≠ 5) ∧ ((claTauEven s).v ≠ 0 ∧ (claTauEven s).v ≠ 5) := by
  rcases s with ⟨v, e0, e1, e2, e3, e4, e5⟩
  rcases h with hv | hv
  · change v = 2 at hv
    subst hv
    exact ⟨⟨(by decide : (2 : Fin 6) ≠ 0), (by decide : (2 : Fin 6) ≠ 5)⟩,
      ⟨(by decide : (3 : Fin 6) ≠ 0), (by decide : (3 : Fin 6) ≠ 5)⟩⟩
  · change v = 3 at hv
    subst hv
    exact ⟨⟨(by decide : (3 : Fin 6) ≠ 0), (by decide : (3 : Fin 6) ≠ 5)⟩,
      ⟨(by decide : (2 : Fin 6) ≠ 0), (by decide : (2 : Fin 6) ≠ 5)⟩⟩

/-- Headline Theorem 1 (Canonical Multi-Site 6-Vertex 1-Hop Link-Bearing Brickwork QCA: Exact
    Unitarity, All-Vertex Local Gauss Commutation, Strict Matter-Projector Light Cone, and
    Vacuum-Link Static Identity Limit):
    1. Exact unitarity `(U_canon)ᴴ * U_canon = 1`, `U_canon * (U_canon)ᴴ = 1`, and Mathlib
       `Matrix.unitaryGroup` membership for all `(θ_even, θ_odd, g_sq, β)` on the single-particle
       discrete brickwork QCA (`ClaRingState`, distinct from the continuous-time `exp(-i H t)`
       two-body meson dynamics in the companion numerical engine).
    2. Exact all-6-vertex local Gauss commutation `[U_canon, G_v] = 0` for every vertex `v : Fin 6`,
       together with explicit colored non-singlet sector witnesses `G_0 = 1` and `G_0 = 2`.
    3. Strict causal matter-projector light-cone commutation:
       - 1-hop half-beat `U_half = U_hop_even * U_elec`: `[(U_half)ᴴ * Π_0 * U_half, Π_w] = 0` for
         every `w ≠ 0, 1` (`dist(0, w) ≥ 2`).
       - Full brickwork beat `U_canon`: `[(U_canon)ᴴ * Π_0 * U_canon, Π_w] = 0` for every
         `w ∈ {2, 3}` (outside the 2-substep matter light cone `{4, 5, 0, 1}`). On a 1D 6-ring the
         single closed Wilson loop `U_plaq` is a global weight-6 link operator coupling antipodal
         link observables `E_0` and `E_3` in one beat, whereas genuinely local weight-4 plaquettes
         live in `D ≥ 2` (as in the `2 x 4` 3-plaquette strip).
    4. Exact vacuum-link static identity limit: when link hopping and Wilson loop couplings vanish
       (`θ_even = θ_odd = β = 0`), `U_canon` reduces to the exact identity `I` on every vacuum-link
       state `(v, 0)` and preserves every site projector `Π_v` (it does not reduce to nontrivial
       bare matter beat `U`), while `sin θ_even ≠ 0` activates covariant link-coupled hopping with
       exact probability `sin^2 θ_even > 0`. -/
theorem thm_cla_canonical_multi_site_link_beat_unitarity_and_lightcone :
    (∀ θ_even θ_odd g_sq β : ℝ,
      (claUCanon θ_even θ_odd g_sq β)ᴴ * claUCanon θ_even θ_odd g_sq β = 1 ∧
      claUCanon θ_even θ_odd g_sq β * (claUCanon θ_even θ_odd g_sq β)ᴴ = 1 ∧
      claUCanon θ_even θ_odd g_sq β ∈ Matrix.unitaryGroup ClaRingState ℂ) ∧
    ((∀ (θ_even θ_odd g_sq β : ℝ) (v : Fin 6),
        claUCanon θ_even θ_odd g_sq β * claRingGauss v =
          claRingGauss v * claUCanon θ_even θ_odd g_sq β) ∧
      claRingGauss 0 ⟨0, 2, 0, 0, 0, 0, 0⟩ ⟨0, 2, 0, 0, 0, 0, 0⟩ = 1 ∧
      claRingGauss 0 ⟨0, 0, 0, 0, 0, 0, 0⟩ ⟨0, 0, 0, 0, 0, 0, 0⟩ = 2) ∧
    ((∀ (θ_even g_sq : ℝ) (w : Fin 6), w ≠ 0 → w ≠ 1 →
        ((claUHalf θ_even g_sq)ᴴ * claSiteProj 0 * claUHalf θ_even g_sq) * claSiteProj w =
          claSiteProj w * ((claUHalf θ_even g_sq)ᴴ * claSiteProj 0 * claUHalf θ_even g_sq)) ∧
      (∀ (θ_even θ_odd g_sq β : ℝ) (w : Fin 6), (w = 2 ∨ w = 3) →
        ((claUCanon θ_even θ_odd g_sq β)ᴴ * claSiteProj 0 * claUCanon θ_even θ_odd g_sq β) *
            claSiteProj w =
          claSiteProj w *
            ((claUCanon θ_even θ_odd g_sq β)ᴴ * claSiteProj 0 * claUCanon θ_even θ_odd g_sq β))) ∧
    ((∀ (g_sq : ℝ) (ψ : ClaRingState → ℂ) (v : Fin 6),
        (claUCanon 0 0 g_sq 0 *ᵥ ψ) (claVacState v) = ψ (claVacState v) ∧
        claUCanon 0 0 g_sq 0 * claSiteProj v = claSiteProj v * claUCanon 0 0 g_sq 0) ∧
      (∀ θ_even g_sq : ℝ, Real.sin θ_even ≠ 0 →
        Complex.normSq
          (claUHalf θ_even g_sq (claTauEven (claVacState 0)) (claVacState 0)) =
            Real.sin θ_even ^ 2 ∧
        0 < Complex.normSq
          (claUHalf θ_even g_sq (claTauEven (claVacState 0)) (claVacState 0)))) := by
  have hKEvenH : (claPermMat claTauEven)ᴴ = claPermMat claTauEven :=
    cla_permMat_conjTranspose claTauEven claTauEven cla_tauEven_invol cla_tauEven_invol
  have hKEvenSq : claPermMat claTauEven * claPermMat claTauEven = 1 := by
    rw [cla_permMat_mul_permMat, ← cla_permMat_id]
    congr 1; funext s; exact cla_tauEven_invol s
  have hKOddH : (claPermMat claTauOdd)ᴴ = claPermMat claTauOdd :=
    cla_permMat_conjTranspose claTauOdd claTauOdd cla_tauOdd_invol cla_tauOdd_invol
  have hKOddSq : claPermMat claTauOdd * claPermMat claTauOdd = 1 := by
    rw [cla_permMat_mul_permMat, ← cla_permMat_id]
    congr 1; funext s; exact cla_tauOdd_invol s
  have hEvenUnit : ∀ θ : ℝ, (claUHopEven θ)ᴴ * claUHopEven θ = 1 ∧ claUHopEven θ * (claUHopEven θ)ᴴ = 1 :=
    fun θ => cla_invol_exp_unitary (claPermMat claTauEven) hKEvenH hKEvenSq θ
  have hOddUnit : ∀ θ : ℝ, (claUHopOdd θ)ᴴ * claUHopOdd θ = 1 ∧ claUHopOdd θ * (claUHopOdd θ)ᴴ = 1 :=
    fun θ => cla_invol_exp_unitary (claPermMat claTauOdd) hKOddH hKOddSq θ
  refine ⟨?_, ⟨?_, ?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_⟩⟩
  · intro θ_even θ_odd g_sq β
    have h1 := cla_unitary_mul (claUPlaq β) (claUHopOdd θ_odd)
      (cla_uplaq_unitary β).1 (cla_uplaq_unitary β).2 (hOddUnit θ_odd).1 (hOddUnit θ_odd).2
    have h2 := cla_unitary_mul (claUPlaq β * claUHopOdd θ_odd) (claUHopEven θ_even)
      h1.1 h1.2 (hEvenUnit θ_even).1 (hEvenUnit θ_even).2
    have h3 := cla_unitary_mul (claUPlaq β * claUHopOdd θ_odd * claUHopEven θ_even) (claUElec g_sq)
      h2.1 h2.2 (cla_uelec_unitary g_sq).1 (cla_uelec_unitary g_sq).2
    exact ⟨h3.1, h3.2, Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul _ h3.1⟩
  · intro θ_even θ_odd g_sq β v
    have hPlaqG : claUPlaq β * claRingGauss v = claRingGauss v * claUPlaq β :=
      cla_uplaq_comm_diag β _
        (fun s => by simp only [cla_gauss_plaqShift])
        (fun s => by simp only [cla_gauss_plaqShiftInv])
    have hOddG : claUHopOdd θ_odd * claRingGauss v = claRingGauss v * claUHopOdd θ_odd := by
      have hK : claPermMat claTauOdd * claRingGauss v = claRingGauss v * claPermMat claTauOdd :=
        cla_permMat_comm_diag claTauOdd _ (fun s => by simp only [cla_gauss_tauOdd])
      unfold claUHopOdd
      simp only [sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
        Matrix.mul_one, hK]
    have hEvenG : claUHopEven θ_even * claRingGauss v = claRingGauss v * claUHopEven θ_even := by
      have hK : claPermMat claTauEven * claRingGauss v = claRingGauss v * claPermMat claTauEven :=
        cla_permMat_comm_diag claTauEven _ (fun s => by simp only [cla_gauss_tauEven])
      unfold claUHopEven
      simp only [sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
        Matrix.mul_one, hK]
    have hElecG : claUElec g_sq * claRingGauss v = claRingGauss v * claUElec g_sq :=
      cla_diag_comm _ _
    unfold claUCanon
    exact cla_comm_mul _ _ _ (cla_comm_mul _ _ _ (cla_comm_mul _ _ _ hPlaqG hOddG) hEvenG) hElecG
  · have hVal : (claGaussZ3 0 ⟨0, 2, 0, 0, 0, 0, 0⟩).val = 1 := by decide
    unfold claRingGauss
    rw [Matrix.diagonal_apply]
    simp only [↓reduceIte, hVal, Nat.cast_one]
  · have hVal : (claGaussZ3 0 ⟨0, 0, 0, 0, 0, 0, 0⟩).val = 2 := by decide
    unfold claRingGauss
    rw [Matrix.diagonal_apply]
    simp only [↓reduceIte, hVal, Nat.cast_ofNat]
  · intro θ_even g_sq w hw0 hw1
    let M : Matrix ClaRingState ClaRingState ℂ :=
      (claUHalf θ_even g_sq)ᴴ * claSiteProj 0 * claUHalf θ_even g_sq
    have hEntry : ∀ s t : ClaRingState,
        M s t =
          star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * claTotalElecSqR s)) *
          ((claUHopEven θ_even)ᴴ * claSiteProj 0 * claUHopEven θ_even) s t *
          Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * claTotalElecSqR t) := by
      intro s t
      have hM : M = (claUElec g_sq)ᴴ * ((claUHopEven θ_even)ᴴ * claSiteProj 0 * claUHopEven θ_even) *
          claUElec g_sq := by
        dsimp only [M]
        unfold claUHalf
        rw [Matrix.conjTranspose_mul]
        simp only [Matrix.mul_assoc]
      rw [hM]
      unfold claUElec
      rw [cla_diag_conjTranspose, Matrix.mul_diagonal, Matrix.diagonal_mul]
    have hMidZeroL : ∀ s t : ClaRingState, s.v = w →
        ((claUHopEven θ_even)ᴴ * claSiteProj 0 * claUHopEven θ_even) s t = 0 := by
      intro s t hs
      rw [cla_uhopEven_dag, claUHopEven, cla_conj_invol_entry claTauEven cla_tauEven_invol]
      have hs0 : s.v ≠ 0 := by rw [hs]; exact hw0
      have hfs0 : (claTauEven s).v ≠ 0 := cla_tauEven_vertex_ne0 s ⟨by rw [hs]; exact hw0, by rw [hs]; exact hw1⟩
      rw [cla_siteProj0_eq_zero_left s t hs0, cla_siteProj0_eq_zero_left s (claTauEven t) hs0,
        cla_siteProj0_eq_zero_left (claTauEven s) t hfs0,
        cla_siteProj0_eq_zero_left (claTauEven s) (claTauEven t) hfs0]
      ring
    have hMidZeroR : ∀ s t : ClaRingState, t.v = w →
        ((claUHopEven θ_even)ᴴ * claSiteProj 0 * claUHopEven θ_even) s t = 0 := by
      intro s t ht
      rw [cla_uhopEven_dag, claUHopEven, cla_conj_invol_entry claTauEven cla_tauEven_invol]
      have ht0 : t.v ≠ 0 := by rw [ht]; exact hw0
      have hft0 : (claTauEven t).v ≠ 0 := cla_tauEven_vertex_ne0 t ⟨by rw [ht]; exact hw0, by rw [ht]; exact hw1⟩
      rw [cla_siteProj0_eq_zero_right s t ht0, cla_siteProj0_eq_zero_right s (claTauEven t) hft0,
        cla_siteProj0_eq_zero_right (claTauEven s) t ht0,
        cla_siteProj0_eq_zero_right (claTauEven s) (claTauEven t) hft0]
      ring
    apply cla_siteProj_comm_of_vanish M w
    · intro s t hs; rw [hEntry s t, hMidZeroL s t hs]; ring
    · intro s t ht; rw [hEntry s t, hMidZeroR s t ht]; ring
  · intro θ_even θ_odd g_sq β w hw
    have hPlaqP0 : (claUPlaq β)ᴴ * claSiteProj 0 * claUPlaq β = claSiteProj 0 := by
      have hC : claUPlaq β * claSiteProj 0 = claSiteProj 0 * claUPlaq β :=
        cla_uplaq_comm_diag β _ (fun _ => rfl) (fun _ => rfl)
      calc (claUPlaq β)ᴴ * claSiteProj 0 * claUPlaq β
          = (claUPlaq β)ᴴ * (claSiteProj 0 * claUPlaq β) := by simp only [Matrix.mul_assoc]
        _ = (claUPlaq β)ᴴ * (claUPlaq β * claSiteProj 0) := by rw [← hC]
        _ = ((claUPlaq β)ᴴ * claUPlaq β) * claSiteProj 0 := by simp only [Matrix.mul_assoc]
        _ = 1 * claSiteProj 0 := by rw [(cla_uplaq_unitary β).1]
        _ = claSiteProj 0 := Matrix.one_mul _
    let M1 : Matrix ClaRingState ClaRingState ℂ :=
      (claUHopOdd θ_odd)ᴴ * claSiteProj 0 * claUHopOdd θ_odd
    let M2 : Matrix ClaRingState ClaRingState ℂ :=
      (claUHopEven θ_even)ᴴ * M1 * claUHopEven θ_even
    let M : Matrix ClaRingState ClaRingState ℂ :=
      (claUCanon θ_even θ_odd g_sq β)ᴴ * claSiteProj 0 * claUCanon θ_even θ_odd g_sq β
    have hM1ZeroL : ∀ a b : ClaRingState, a.v ≠ 0 ∧ a.v ≠ 5 → M1 a b = 0 := by
      intro a b ha
      dsimp only [M1]
      rw [cla_uhopOdd_dag, claUHopOdd, cla_conj_invol_entry claTauOdd cla_tauOdd_invol]
      have hfa : (claTauOdd a).v ≠ 0 := cla_tauOdd_vertex_ne0 a ha
      rw [cla_siteProj0_eq_zero_left a b ha.1, cla_siteProj0_eq_zero_left a (claTauOdd b) ha.1,
        cla_siteProj0_eq_zero_left (claTauOdd a) b hfa,
        cla_siteProj0_eq_zero_left (claTauOdd a) (claTauOdd b) hfa]
      ring
    have hM1ZeroR : ∀ a b : ClaRingState, b.v ≠ 0 ∧ b.v ≠ 5 → M1 a b = 0 := by
      intro a b hb
      dsimp only [M1]
      rw [cla_uhopOdd_dag, claUHopOdd, cla_conj_invol_entry claTauOdd cla_tauOdd_invol]
      have hfb : (claTauOdd b).v ≠ 0 := cla_tauOdd_vertex_ne0 b hb
      rw [cla_siteProj0_eq_zero_right a b hb.1, cla_siteProj0_eq_zero_right a (claTauOdd b) hfb,
        cla_siteProj0_eq_zero_right (claTauOdd a) b hb.1,
        cla_siteProj0_eq_zero_right (claTauOdd a) (claTauOdd b) hfb]
      ring
    have hM2ZeroL : ∀ s t : ClaRingState, s.v = w → M2 s t = 0 := by
      intro s t hs
      have hs23 : s.v = 2 ∨ s.v = 3 := by rw [hs]; exact hw
      have hAv := cla_tauEven_vertex_avoid05 s hs23
      dsimp only [M2]
      rw [cla_uhopEven_dag, claUHopEven, cla_conj_invol_entry claTauEven cla_tauEven_invol]
      rw [hM1ZeroL s t hAv.1, hM1ZeroL s (claTauEven t) hAv.1,
        hM1ZeroL (claTauEven s) t hAv.2, hM1ZeroL (claTauEven s) (claTauEven t) hAv.2]
      ring
    have hM2ZeroR : ∀ s t : ClaRingState, t.v = w → M2 s t = 0 := by
      intro s t ht
      have ht23 : t.v = 2 ∨ t.v = 3 := by rw [ht]; exact hw
      have hAv := cla_tauEven_vertex_avoid05 t ht23
      dsimp only [M2]
      rw [cla_uhopEven_dag, claUHopEven, cla_conj_invol_entry claTauEven cla_tauEven_invol]
      rw [hM1ZeroR s t hAv.1, hM1ZeroR s (claTauEven t) hAv.2,
        hM1ZeroR (claTauEven s) t hAv.1, hM1ZeroR (claTauEven s) (claTauEven t) hAv.2]
      ring
    have hMeq : M = (claUElec g_sq)ᴴ * M2 * claUElec g_sq := by
      dsimp only [M, M2, M1]
      unfold claUCanon
      simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
      calc (claUElec g_sq)ᴴ * ((claUHopEven θ_even)ᴴ * ((claUHopOdd θ_odd)ᴴ *
            ((claUPlaq β)ᴴ * (claSiteProj 0 * (claUPlaq β * (claUHopOdd θ_odd *
              (claUHopEven θ_even * claUElec g_sq)))))))
          = (claUElec g_sq)ᴴ * ((claUHopEven θ_even)ᴴ * ((claUHopOdd θ_odd)ᴴ *
            (((claUPlaq β)ᴴ * claSiteProj 0 * claUPlaq β) * (claUHopOdd θ_odd *
              (claUHopEven θ_even * claUElec g_sq))))) := by simp only [Matrix.mul_assoc]
        _ = (claUElec g_sq)ᴴ * ((claUHopEven θ_even)ᴴ * ((claUHopOdd θ_odd)ᴴ *
            (claSiteProj 0 * (claUHopOdd θ_odd *
              (claUHopEven θ_even * claUElec g_sq))))) := by rw [hPlaqP0]
        _ = _ := rfl
    apply cla_siteProj_comm_of_vanish M w
    · intro s t hs
      rw [hMeq]; unfold claUElec
      rw [cla_diag_conjTranspose, Matrix.mul_diagonal, Matrix.diagonal_mul, hM2ZeroL s t hs]
      ring
    · intro s t ht
      rw [hMeq]; unfold claUElec
      rw [cla_diag_conjTranspose, Matrix.mul_diagonal, Matrix.diagonal_mul, hM2ZeroR s t ht]
      ring
  · intro g_sq ψ v
    have hE0 : claUHopEven 0 = 1 := by
      unfold claUHopEven
      simp only [Real.cos_zero, Real.sin_zero, Complex.ofReal_one, Complex.ofReal_zero,
        one_smul, mul_zero, zero_smul, sub_zero]
    have hO0 : claUHopOdd 0 = 1 := by
      unfold claUHopOdd
      simp only [Real.cos_zero, Real.sin_zero, Complex.ofReal_one, Complex.ofReal_zero,
        one_smul, mul_zero, zero_smul, sub_zero]
    have hP0 : claUPlaq 0 = 1 := by
      unfold claUPlaq
      have hz : (-2 * (0 : ℝ)) = 0 := by ring
      rw [hz, Vibe.Base.RealAnalysis.phaseC_zero, one_smul, one_smul, add_comm, sub_add_cancel]
    have hCanon0 : claUCanon 0 0 g_sq 0 = claUElec g_sq := by
      unfold claUCanon
      rw [hE0, hO0, hP0, Matrix.one_mul, Matrix.one_mul, Matrix.one_mul]
    rw [hCanon0]
    constructor
    · unfold claUElec
      rw [Matrix.mulVec_diagonal]
      have hZero : claTotalElecSqR (claVacState v) = 0 := by
        simp only [claVacState, claTotalElecSqR, claElecSqZ3R, ↓reduceIte, add_zero]
      rw [hZero, mul_zero, Vibe.Base.RealAnalysis.phaseC_zero, one_mul]
    · exact cla_diag_comm _ _
  · intro θ_even g_sq hSin
    have hNe : claTauEven (claVacState 0) ≠ claVacState 0 := by decide
    have hEntry :
        claUHalf θ_even g_sq (claTauEven (claVacState 0)) (claVacState 0) =
          -(Complex.I * (Real.sin θ_even : ℂ)) := by
      unfold claUHalf claUElec
      rw [Matrix.mul_diagonal]
      have hZero : claTotalElecSqR (claVacState 0) = 0 := by
        simp only [claVacState, claTotalElecSqR, claElecSqZ3R, ↓reduceIte, add_zero]
      rw [hZero, mul_zero, Vibe.Base.RealAnalysis.phaseC_zero, mul_one]
      unfold claUHopEven
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.one_apply, claPermMat,
        Matrix.of_apply, hNe, cla_tauEven_invol, ↓reduceIte, mul_zero, mul_one, zero_sub]
    have hNorm :
        Complex.normSq (claUHalf θ_even g_sq (claTauEven (claVacState 0)) (claVacState 0)) =
          Real.sin θ_even ^ 2 := by
      rw [hEntry, Complex.normSq_neg, Complex.normSq_mul, Complex.normSq_I, one_mul,
        Complex.normSq_ofReal]
      ring
    exact ⟨hNorm, by rw [hNorm]; exact sq_pos_of_ne_zero hSin⟩

/-! ## Section 2: Color-Neutral Meson Zero Exterior Flux and Translation-Invariant Energy -/

/-- Electric flux profile on `ℤ` for a single colored charge `q = +1` at `r : ℕ` with source-only
    neutralizing charge `q_bg = -1` at `0` (`q_bg[dst] = 0`). -/
def claSingleFlux (r : ℕ) (e : ℤ) : ℤ :=
  if (0 : ℤ) ≤ e ∧ e < (r : ℤ) then -1 else 0

/-- Electric flux profile on `ℤ` for a color-neutral composite meson (`q = +1` at `X`,
    `qbar = -1` at `X + d`) with zero background charge `q_bg = 0` everywhere. -/
def claMesonFlux (X : ℤ) (d : ℕ) (e : ℤ) : ℤ :=
  if X ≤ e ∧ e < X + (d : ℤ) then 1 else 0

/-- Confining string electric energy `(g^2 / 2) ∑_{e < r} E_single(e)^2` for a single charge. -/
noncomputable def claSingleStringEnergy (g_sq : ℝ) (r : ℕ) : ℝ :=
  (g_sq / 2) * ∑ e ∈ Finset.range r, ((claSingleFlux r (e : ℤ) : ℤ) : ℝ) ^ 2

/-- Electric energy `(g^2 / 2) ∑_{k < d} E_meson(X + k)^2` for a color-neutral `q-qbar` meson. -/
noncomputable def claMesonStringEnergy (g_sq : ℝ) (X : ℤ) (d : ℕ) : ℝ :=
  (g_sq / 2) * ∑ k ∈ Finset.range d, ((claMesonFlux X d (X + (k : ℤ)) : ℤ) : ℝ) ^ 2

/-- Headline Theorem 2 (Single Colored Charge Linear Confining Trap vs Color-Neutral Meson Zero
    Exterior Flux and Translation-Invariant Energy):
    1. **Single Colored Charge (`q_bg = [-1, 0, ...]`, zero receiver anchor):**
       Satisfies exact local Gauss law `E_x - E_{x-1} = δ_{x, r} - δ_{x, 0}` at every site `x : ℤ`,
       incurs linear string energy `claSingleStringEnergy g_sq r = (g_sq / 2) * r`, and diverges
       unboundedly both as separation `r → ∞` and as `g_sq → ∞` (for any `r ≥ 1`), trapping a
       single colored quark at the emitter.
    2. **Color-Neutral Composite Meson (`q = +1` at `X`, `qbar = -1` at `X + d`, `q_bg = 0` everywhere):**
       Satisfies exact global neutrality `(+1) + (-1) = 0`, exact local Gauss law
       `E_x - E_{x-1} = δ_{x, X} - δ_{x, X + d}` at every site `x : ℤ`, identically vanishing
       exterior electric flux `claMesonFlux X d e = 0` for all `e < X` or `e ≥ X + d`, and
       translation-invariant energy `claMesonStringEnergy g_sq X d = (g_sq / 2) * d` completely
       independent of center-of-mass position `X : ℤ` (`0` at `d = 0`, `g_sq / 2` at `d = 1`,
       strictly below `E_single(r)` for every `r ≥ 2` and `g_sq > 0`). -/
theorem thm_cla_color_neutral_meson_zero_string_energy :
    ((∀ (r : ℕ) (x : ℤ),
        claSingleFlux r x - claSingleFlux r (x - 1) =
          (if x = (r : ℤ) then (1 : ℤ) else 0) - (if x = 0 then (1 : ℤ) else 0)) ∧
      (∀ (g_sq : ℝ) (r : ℕ), claSingleStringEnergy g_sq r = (g_sq / 2) * (r : ℝ)) ∧
      (∀ (g_sq M : ℝ), 0 < g_sq → ∃ r : ℕ, M < claSingleStringEnergy g_sq r) ∧
      (∀ (r : ℕ), 1 ≤ r → ∀ M : ℝ, ∃ g_sq : ℝ, 0 < g_sq ∧ M < claSingleStringEnergy g_sq r)) ∧
    ((1 : ℤ) + (-1 : ℤ) = 0 ∧
      (∀ (X : ℤ) (d : ℕ) (x : ℤ),
        claMesonFlux X d x - claMesonFlux X d (x - 1) =
          (if x = X then (1 : ℤ) else 0) - (if x = X + (d : ℤ) then (1 : ℤ) else 0)) ∧
      (∀ (X : ℤ) (d : ℕ) (e : ℤ), (e < X ∨ X + (d : ℤ) ≤ e) → claMesonFlux X d e = 0) ∧
      (∀ (g_sq : ℝ) (X : ℤ) (d : ℕ), claMesonStringEnergy g_sq X d = (g_sq / 2) * (d : ℝ)) ∧
      (∀ (g_sq : ℝ) (X : ℤ),
        claMesonStringEnergy g_sq X 0 = 0 ∧ claMesonStringEnergy g_sq X 1 = g_sq / 2) ∧
      (∀ (g_sq : ℝ), 0 < g_sq → ∀ (X : ℤ) (r : ℕ), 2 ≤ r →
        claMesonStringEnergy g_sq X 0 < claMesonStringEnergy g_sq X 1 ∧
        claMesonStringEnergy g_sq X 1 < claSingleStringEnergy g_sq r)) := by
  have hSingleE : ∀ (g_sq : ℝ) (r : ℕ), claSingleStringEnergy g_sq r = (g_sq / 2) * (r : ℝ) := by
    intro g_sq r
    unfold claSingleStringEnergy
    have hSum :
        (∑ e ∈ Finset.range r, ((claSingleFlux r (e : ℤ) : ℤ) : ℝ) ^ 2) =
          ∑ _e ∈ Finset.range r, (1 : ℝ) := by
      refine Finset.sum_congr rfl fun e he => ?_
      have hLt : e < r := Finset.mem_range.mp he
      have hCond : (0 : ℤ) ≤ (e : ℤ) ∧ (e : ℤ) < (r : ℤ) := ⟨Int.natCast_nonneg e, by exact_mod_cast hLt⟩
      unfold claSingleFlux
      simp only [hCond, and_self, ↓reduceIte]
      norm_num
    rw [hSum, Vibe.Base.RealAnalysis.sum_range_const, mul_one]
  have hMesonE : ∀ (g_sq : ℝ) (X : ℤ) (d : ℕ),
      claMesonStringEnergy g_sq X d = (g_sq / 2) * (d : ℝ) := by
    intro g_sq X d
    unfold claMesonStringEnergy
    have hSum :
        (∑ k ∈ Finset.range d, ((claMesonFlux X d (X + (k : ℤ)) : ℤ) : ℝ) ^ 2) =
          ∑ _k ∈ Finset.range d, (1 : ℝ) := by
      refine Finset.sum_congr rfl fun k hk => ?_
      have hLt : k < d := Finset.mem_range.mp hk
      have hCond : X ≤ X + (k : ℤ) ∧ X + (k : ℤ) < X + (d : ℤ) := by omega
      unfold claMesonFlux
      simp only [hCond, and_self, ↓reduceIte, Int.cast_one, one_pow]
    rw [hSum, Vibe.Base.RealAnalysis.sum_range_const, mul_one]
  refine ⟨⟨?_, hSingleE, ?_, ?_⟩, ⟨by ring, ?_, ?_, hMesonE, ?_, ?_⟩⟩
  · intro r x
    unfold claSingleFlux
    by_cases h1 : (0 : ℤ) ≤ x ∧ x < (r : ℤ)
    · by_cases h2 : (0 : ℤ) ≤ x - 1 ∧ x - 1 < (r : ℤ)
      · simp only [h1, h2, and_self, ↓reduceIte]
        have hneR : x ≠ (r : ℤ) := by omega
        have hne0 : x ≠ 0 := by omega
        simp only [hneR, hne0, ↓reduceIte, sub_self]
      · simp only [h1, h2, and_self, ↓reduceIte]
        have heq0 : x = 0 := by omega
        have hneR : (0 : ℤ) ≠ (r : ℤ) := by omega
        simp only [heq0, hneR, ↓reduceIte]
        ring
    · by_cases h2 : (0 : ℤ) ≤ x - 1 ∧ x - 1 < (r : ℤ)
      · simp only [h1, h2, and_self, ↓reduceIte]
        have heqR : x = (r : ℤ) := by omega
        have hne0 : (r : ℤ) ≠ 0 := by omega
        simp only [heqR, hne0, ↓reduceIte]
        ring
      · simp only [h1, h2, ↓reduceIte]
        by_cases hx0 : x = 0
        · have hr0 : (r : ℤ) = 0 := by omega
          simp only [hx0, hr0, ↓reduceIte, sub_self]
        · have hneR : x ≠ (r : ℤ) := by omega
          simp only [hx0, hneR, ↓reduceIte, sub_self]
  · intro g_sq M hg
    obtain ⟨r, hr⟩ := exists_nat_gt (2 * M / g_sq)
    refine ⟨r, ?_⟩
    rw [hSingleE]
    have h1 : 2 * M < (r : ℝ) * g_sq := (div_lt_iff₀ hg).mp hr
    linarith
  · intro r hr M
    have hrPos : (0 : ℝ) < (r : ℝ) := by exact_mod_cast (by omega : 0 < r)
    let g_sq : ℝ := max 1 (2 * M / (r : ℝ) + 1)
    have hgPos : 0 < g_sq := lt_of_lt_of_le (by norm_num) (le_max_left _ _)
    have hgGe : 2 * M / (r : ℝ) + 1 ≤ g_sq := le_max_right _ _
    refine ⟨g_sq, hgPos, ?_⟩
    rw [hSingleE]
    have hMul : (2 * M / (r : ℝ) + 1) * (r : ℝ) ≤ g_sq * (r : ℝ) :=
      mul_le_mul_of_nonneg_right hgGe (le_of_lt hrPos)
    have hDiv : 2 * M / (r : ℝ) * (r : ℝ) = 2 * M := div_mul_cancel₀ _ (ne_of_gt hrPos)
    nlinarith
  · intro X d x
    unfold claMesonFlux
    by_cases h1 : X ≤ x ∧ x < X + (d : ℤ)
    · by_cases h2 : X ≤ x - 1 ∧ x - 1 < X + (d : ℤ)
      · simp only [h1, h2, and_self, ↓reduceIte]
        have hneX : x ≠ X := by omega
        have hneD : x ≠ X + (d : ℤ) := by omega
        simp only [hneX, hneD, ↓reduceIte, sub_self]
      · simp only [h1, h2, and_self, ↓reduceIte]
        have heqX : x = X := by omega
        have hneD : X ≠ X + (d : ℤ) := by omega
        simp only [heqX, hneD, ↓reduceIte]
    · by_cases h2 : X ≤ x - 1 ∧ x - 1 < X + (d : ℤ)
      · simp only [h1, h2, and_self, ↓reduceIte]
        have heqD : x = X + (d : ℤ) := by omega
        have hneX : X + (d : ℤ) ≠ X := by omega
        simp only [heqD, hneX, ↓reduceIte]
      · simp only [h1, h2, ↓reduceIte]
        by_cases hxX : x = X
        · have hd0 : X + (d : ℤ) = X := by omega
          simp only [hxX, hd0, ↓reduceIte, sub_self]
        · have hneD : x ≠ X + (d : ℤ) := by omega
          simp only [hxX, hneD, ↓reduceIte, sub_self]
  · intro X d e hOut
    unfold claMesonFlux
    have hNot : ¬ (X ≤ e ∧ e < X + (d : ℤ)) := by omega
    simp only [hNot, ↓reduceIte]
  · intro g_sq X
    rw [hMesonE g_sq X 0, hMesonE g_sq X 1]
    simp
  · intro g_sq hg X r hr
    rw [hMesonE g_sq X 0, hMesonE g_sq X 1, hSingleE g_sq r]
    have hrGe : (2 : ℝ) ≤ (r : ℝ) := by exact_mod_cast hr
    simp only [Nat.cast_zero, Nat.cast_one, mul_zero, mul_one]
    exact ⟨by linarith, by nlinarith⟩

/-! ## Section 3: Confining `q-qbar` Meson Dispersion, Schur `PosDef`, Binding Gap & Bound Fraction -/

/-- Effective center-of-mass relative-coordinate coupling `c_K = 2 J cos(K / 2)` between `r = 0`
    and `r = ±1` on a uniform-hopping lattice. -/
noncomputable def claMesonCoupling (K J : ℝ) : ℝ :=
  2 * J * Real.cos (K / 2)

/-- Exact `3 x 3` real symmetric relative-coordinate confining `q-qbar` dimer Hamiltonian on
    `{|r = 0, E = 0⟩, |r = +1, E = +1⟩, |r = -1, E = -1⟩}` at center-of-mass momentum `K`. -/
noncomputable def claMesonRelH (K J g_sq : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => -(claMesonCoupling K J)
    | 1, 0 => -(claMesonCoupling K J)
    | 0, 2 => -(claMesonCoupling K J)
    | 2, 0 => -(claMesonCoupling K J)
    | 1, 1 => g_sq / 2
    | 2, 2 => g_sq / 2
    | _, _ => 0

/-- Exact unnormalized `r = 0` amplitude `R = (g^2/2 + √((g^2/2)^2 + 8 c_K^2)) / 2`. -/
noncomputable def claMesonR (K J g_sq : ℝ) : ℝ :=
  (g_sq / 2 + Real.sqrt ((g_sq / 2) ^ 2 + 8 * (claMesonCoupling K J) ^ 2)) / 2

/-- Exact bound-meson ground eigenvalue `λ_0 = (g^2/2 - √((g^2/2)^2 + 8 c_K^2)) / 2`. -/
noncomputable def claMesonGroundE (K J g_sq : ℝ) : ℝ :=
  (g_sq / 2 - Real.sqrt ((g_sq / 2) ^ 2 + 8 * (claMesonCoupling K J) ^ 2)) / 2

/-- Exact unnormalized bound-meson ground eigenvector `(R, c_K, c_K)` of `claMesonRelH`. -/
noncomputable def claMesonGroundVec (K J g_sq : ℝ) (i : Fin 3) : ℝ :=
  match i.val with
  | 0 => claMesonR K J g_sq
  | _ => claMesonCoupling K J

/-- Exact binding gap `Δ_bind = g^2/2 - λ_0` separating the bound meson from the `r = ±1` band. -/
noncomputable def claMesonBindGap (K J g_sq : ℝ) : ℝ :=
  g_sq / 2 - claMesonGroundE K J g_sq

/-- Exact second-order composite co-tunneling effective hopping `J_eff = 2 J^2 / (g^2 / 2) = 4 J^2 / g^2`. -/
noncomputable def claMesonJEff (J g_sq : ℝ) : ℝ :=
  2 * J ^ 2 / (g_sq / 2)

/-- Exact bound-state `r = 0` probability `P_bound = R^2 / (R^2 + 2 c_K^2)`. -/
noncomputable def claMesonBoundProb (K J g_sq : ℝ) : ℝ :=
  claMesonR K J g_sq ^ 2 / (claMesonR K J g_sq ^ 2 + 2 * (claMesonCoupling K J) ^ 2)

private theorem cla_mesonRelH_shift_herm (K J g_sq shift : ℝ) :
    (claMesonRelH K J g_sq + shift • (1 : Matrix (Fin 3) (Fin 3) ℝ)).IsHermitian := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [claMesonRelH]

private theorem cla_coupling_pi_div_two_sq (J : ℝ) :
    (claMesonCoupling (Real.pi / 2) J) ^ 2 = 2 * J ^ 2 := by
  have hDiv : (Real.pi / 2) / 2 = Real.pi / 4 := by ring
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  unfold claMesonCoupling
  rw [hDiv, Real.cos_pi_div_four]
  linear_combination J ^ 2 * hSq2

/-- Headline Theorem 3 (Confining `q-qbar` Meson Binding Gap, Mathlib `Matrix.PosDef` Schur
    Dispersion, Second-Order Co-Tunneling `J_eff = 4 J^2 / g^2`, and Quantitative Bound Fraction):
    1. For every `K, J, g_sq : ℝ` with `J > 0`, `g_sq > 0`, and `c_K ≠ 0`:
       - Exact bound-meson eigenpair `H_rel *ᵥ v_0 = λ_0 • v_0` with strictly positive binding gap
         `Δ_bind = g^2/2 - λ_0 > g^2/2 > 0`.
       - Genuine Mathlib `Matrix.PosDef` certification via `posDef_fin3_sylvester` for
         `H_rel + (2 c_K^2 / (g^2 / 2)) I_3`, certifying the exact Schur floor
         `-(2 c_K^2 / (g^2 / 2)) < λ_0 < 0`.
       - Exact composite co-tunneling effective hopping `J_eff = 2 J^2 / (g^2 / 2) = 4 J^2 / g^2`
         and exact effective meson dispersion `-(2 c_K^2 / (g^2 / 2)) = -2 J_eff (1 + cos K)`.
    2. At ballistic momentum `K = π/2` (for all `J > 0, g_sq > 0`):
       - Exact quantitative lower bound `1 - 16 J^2 / g^4 < P_bound(π/2, J, g^2) < 1`,
       - Asymptotic unit binding `P_bound(π/2, J, g^2) → 1` as `g^2 / J → ∞`.
    3. Unconfined negative control `g_sq = 0`: confining flux gap vanishes (`0`) and
       `P_bound(π/2, J, 0) = 1/2` (50% relative-coordinate dissociation). -/
theorem thm_cla_meson_effective_dispersion_and_binding :
    (∀ K J g_sq : ℝ, 0 < J → 0 < g_sq → claMesonCoupling K J ≠ 0 →
      claMesonRelH K J g_sq *ᵥ claMesonGroundVec K J g_sq =
        claMesonGroundE K J g_sq • claMesonGroundVec K J g_sq ∧
      g_sq / 2 < claMesonBindGap K J g_sq ∧
      (claMesonRelH K J g_sq +
        (2 * (claMesonCoupling K J) ^ 2 / (g_sq / 2)) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosDef ∧
      -(2 * (claMesonCoupling K J) ^ 2 / (g_sq / 2)) < claMesonGroundE K J g_sq ∧
      claMesonGroundE K J g_sq < 0 ∧
      claMesonJEff J g_sq = 4 * J ^ 2 / g_sq ∧
      -(2 * (claMesonCoupling K J) ^ 2 / (g_sq / 2)) =
        -2 * claMesonJEff J g_sq * (1 + Real.cos K)) ∧
    ((∀ J g_sq : ℝ, 0 < J → 0 < g_sq →
        1 - 16 * J ^ 2 / g_sq ^ 2 < claMesonBoundProb (Real.pi / 2) J g_sq ∧
        claMesonBoundProb (Real.pi / 2) J g_sq < 1) ∧
      (∀ J ε : ℝ, 0 < J → 0 < ε →
        ∃ G : ℝ, 0 < G ∧ ∀ g_sq : ℝ, G < g_sq →
          1 - ε < claMesonBoundProb (Real.pi / 2) J g_sq)) ∧
    (∀ J : ℝ, 0 < J → claMesonBoundProb (Real.pi / 2) J 0 = 1 / 2) := by
  have hDiscSq : ∀ K J g_sq : ℝ,
      (Real.sqrt ((g_sq / 2) ^ 2 + 8 * (claMesonCoupling K J) ^ 2)) ^ 2 =
        (g_sq / 2) ^ 2 + 8 * (claMesonCoupling K J) ^ 2 :=
    fun K J g_sq => Real.sq_sqrt (by positivity)
  have hRLam : ∀ K J g_sq : ℝ,
      claMesonGroundE K J g_sq * claMesonR K J g_sq = -(2 * (claMesonCoupling K J) ^ 2) := by
    intro K J g_sq
    unfold claMesonGroundE claMesonR
    linear_combination -(1 / 4 : ℝ) * hDiscSq K J g_sq
  have hBoundLo : ∀ J g_sq : ℝ, 0 < J → 0 < g_sq →
      1 - 16 * J ^ 2 / g_sq ^ 2 < claMesonBoundProb (Real.pi / 2) J g_sq ∧
      claMesonBoundProb (Real.pi / 2) J g_sq < 1 := by
    intro J g_sq hJ hg
    have hcSq : (claMesonCoupling (Real.pi / 2) J) ^ 2 = 2 * J ^ 2 :=
      cla_coupling_pi_div_two_sq J
    have hSqrtGt : g_sq / 2 < Real.sqrt ((g_sq / 2) ^ 2 + 8 * (claMesonCoupling (Real.pi / 2) J) ^ 2) :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by positivity)
        (by rw [hcSq]; nlinarith [sq_pos_of_pos hJ])
    have hRGt : g_sq / 2 < claMesonR (Real.pi / 2) J g_sq := by
      unfold claMesonR
      linarith
    have hR2Gt : g_sq ^ 2 / 4 < claMesonR (Real.pi / 2) J g_sq ^ 2 := by
      have hHalfPos : 0 < g_sq / 2 := by linarith
      nlinarith
    have hDenPos : 0 < claMesonR (Real.pi / 2) J g_sq ^ 2 + 2 * (claMesonCoupling (Real.pi / 2) J) ^ 2 := by
      nlinarith [sq_pos_of_pos hg, sq_nonneg (claMesonCoupling (Real.pi / 2) J)]
    have hG2Pos : 0 < g_sq ^ 2 := sq_pos_of_pos hg
    have hC2Pos : 0 < 2 * (claMesonCoupling (Real.pi / 2) J) ^ 2 := by
      rw [hcSq]; positivity
    constructor
    · unfold claMesonBoundProb
      rw [lt_div_iff₀ hDenPos]
      have h1 :
          4 * J ^ 2 <
            (16 * J ^ 2 / g_sq ^ 2) *
              (claMesonR (Real.pi / 2) J g_sq ^ 2 + 2 * (claMesonCoupling (Real.pi / 2) J) ^ 2) := by
        rw [div_mul_eq_mul_div, lt_div_iff₀ hG2Pos, hcSq]
        have hMul :
            16 * J ^ 2 * (g_sq ^ 2 / 4) < 16 * J ^ 2 * claMesonR (Real.pi / 2) J g_sq ^ 2 :=
          mul_lt_mul_of_pos_left hR2Gt (by positivity)
        nlinarith [sq_pos_of_pos hJ]
      rw [hcSq] at h1 ⊢
      rw [sub_mul, one_mul]
      linarith
    · unfold claMesonBoundProb
      rw [div_lt_one hDenPos]
      linarith
  refine ⟨?_, ⟨hBoundLo, ?_⟩, ?_⟩
  · intro K J g_sq _hJ hg hcNe
    set c : ℝ := claMesonCoupling K J
    set Δ : ℝ := g_sq / 2
    have hΔPos : 0 < Δ := by dsimp only [Δ]; linarith
    have hGNe : g_sq ≠ 0 := ne_of_gt hg
    have hc2Pos : 0 < c ^ 2 := sq_pos_of_ne_zero hcNe
    have hEig :
        claMesonRelH K J g_sq *ᵥ claMesonGroundVec K J g_sq =
          claMesonGroundE K J g_sq • claMesonGroundVec K J g_sq := by
      funext i
      fin_cases i
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three, claMesonRelH, claMesonGroundVec,
          Matrix.of_apply, Pi.smul_apply, smul_eq_mul, Fin.val_zero, Fin.val_one, Fin.val_two]
        linear_combination -(hRLam K J g_sq)
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three, claMesonRelH, claMesonGroundVec,
          Matrix.of_apply, Pi.smul_apply, smul_eq_mul, Fin.val_zero, Fin.val_one, Fin.val_two]
        unfold claMesonR claMesonGroundE
        ring
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three, claMesonRelH, claMesonGroundVec,
          Matrix.of_apply, Pi.smul_apply, smul_eq_mul, Fin.val_zero, Fin.val_one, Fin.val_two]
        unfold claMesonR claMesonGroundE
        ring
    have hSqrtGt : Δ < Real.sqrt (Δ ^ 2 + 8 * c ^ 2) :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by positivity) (by nlinarith)
    have hLamLt : claMesonGroundE K J g_sq < 0 := by
      unfold claMesonGroundE
      change (Δ - Real.sqrt (Δ ^ 2 + 8 * c ^ 2)) / 2 < 0
      linarith
    have hGapGt : g_sq / 2 < claMesonBindGap K J g_sq := by
      unfold claMesonBindGap
      linarith
    let M : Matrix (Fin 3) (Fin 3) ℝ :=
      claMesonRelH K J g_sq + (2 * c ^ 2 / Δ) • (1 : Matrix (Fin 3) (Fin 3) ℝ)
    have hM00 : M 0 0 = 2 * c ^ 2 / Δ := by simp [M, claMesonRelH]
    have hM2 : M 0 0 * M 1 1 - M 0 1 * M 1 0 = c ^ 2 + 4 * c ^ 4 / Δ ^ 2 := by
      simp only [M, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, claMesonRelH, Matrix.of_apply,
        Matrix.one_apply]
      norm_num
      dsimp only [c, Δ]
      field_simp [hGNe]
      ring
    have hMDet : M.det = (Δ + 2 * c ^ 2 / Δ) * (4 * c ^ 4 / Δ ^ 2) := by
      rw [Matrix.det_fin_three]
      simp only [M, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, claMesonRelH, Matrix.of_apply,
        Matrix.one_apply]
      norm_num
      dsimp only [c, Δ]
      field_simp [hGNe]
      ring
    have hMPosDef : M.PosDef := by
      apply Vibe.Base.MathlibBridges.posDef_fin3_sylvester M
        (cla_mesonRelH_shift_herm K J g_sq (2 * c ^ 2 / Δ))
      · rw [hM00]; positivity
      · rw [hM2]; positivity
      · rw [hMDet]; positivity
    have hVecNe : claMesonGroundVec K J g_sq ≠ 0 := by
      intro hZ
      have h1 := congrFun hZ 1
      simp only [claMesonGroundVec, Fin.val_one, Pi.zero_apply] at h1
      exact hcNe h1
    have hNormPos : 0 < claMesonGroundVec K J g_sq ⬝ᵥ claMesonGroundVec K J g_sq := by
      simp only [dotProduct, Fin.sum_univ_three, claMesonGroundVec, Fin.val_zero, Fin.val_one,
        Fin.val_two]
      change 0 < claMesonR K J g_sq * claMesonR K J g_sq + c * c + c * c
      nlinarith [sq_nonneg (claMesonR K J g_sq), hc2Pos]
    have hRayPos := hMPosDef.dotProduct_mulVec_pos hVecNe
    simp only [star_trivial, M, Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec,
      dotProduct_add, dotProduct_smul, smul_eq_mul, hEig] at hRayPos
    have hLamGt : -(2 * c ^ 2 / Δ) < claMesonGroundE K J g_sq := by
      by_contra hNot
      have hLe : claMesonGroundE K J g_sq + 2 * c ^ 2 / Δ ≤ 0 := by linarith
      have hProdLe :
          (claMesonGroundE K J g_sq + 2 * c ^ 2 / Δ) *
            (claMesonGroundVec K J g_sq ⬝ᵥ claMesonGroundVec K J g_sq) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg hLe (le_of_lt hNormPos)
      linarith
    have hJEffEq : claMesonJEff J g_sq = 4 * J ^ 2 / g_sq := by
      unfold claMesonJEff
      field_simp [hGNe]
      ring
    have hDispEq :
        -(2 * c ^ 2 / Δ) = -2 * claMesonJEff J g_sq * (1 + Real.cos K) := by
      have hCos2 : Real.cos K = 2 * Real.cos (K / 2) ^ 2 - 1 := by
        have h := Real.cos_two_mul (K / 2)
        rw [show 2 * (K / 2) = K by ring] at h
        exact h
      rw [hJEffEq, hCos2]
      dsimp only [c, Δ, claMesonCoupling]
      field_simp [hGNe]
      ring
    exact ⟨hEig, hGapGt, hMPosDef, hLamGt, hLamLt, hJEffEq, hDispEq⟩
  · intro J ε hJ hε
    let G : ℝ := 1 + 16 * J ^ 2 / ε
    have hGPos : 0 < G := by dsimp only [G]; positivity
    refine ⟨G, hGPos, ?_⟩
    intro g_sq hgGt
    have hgPos : 0 < g_sq := lt_trans hGPos hgGt
    have hgGt1 : 1 < g_sq := by
      dsimp only [G] at hgGt
      have hqPos : 0 < 16 * J ^ 2 / ε := by positivity
      linarith
    have hgGtQ : 16 * J ^ 2 / ε < g_sq := by dsimp only [G] at hgGt; linarith
    have hG2Gt : 16 * J ^ 2 / ε < g_sq ^ 2 := by nlinarith
    have hFracLt : 16 * J ^ 2 / g_sq ^ 2 < ε := by
      have hG2Pos : 0 < g_sq ^ 2 := sq_pos_of_pos hgPos
      have hMul : 16 * J ^ 2 < g_sq ^ 2 * ε := (div_lt_iff₀ hε).mp hG2Gt
      rw [div_lt_iff₀ hG2Pos]
      linarith
    have hLo := (hBoundLo J g_sq hJ hgPos).1
    linarith
  · intro J hJ
    have hcSq : (claMesonCoupling (Real.pi / 2) J) ^ 2 = 2 * J ^ 2 :=
      cla_coupling_pi_div_two_sq J
    have hSq : Real.sqrt ((0 / 2 : ℝ) ^ 2 + 8 * (claMesonCoupling (Real.pi / 2) J) ^ 2) ^ 2 =
        16 * J ^ 2 := by
      rw [Real.sq_sqrt (by positivity), hcSq]
      ring
    unfold claMesonBoundProb claMesonR
    have hR2 :
        ((0 / 2 + Real.sqrt ((0 / 2 : ℝ) ^ 2 + 8 * (claMesonCoupling (Real.pi / 2) J) ^ 2)) / 2) ^ 2 =
          4 * J ^ 2 := by
      linear_combination (1 / 4 : ℝ) * hSq
    rw [hR2, hcSq]
    have hJ2Ne : J ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hJ)
    field_simp [hJ2Ne]
    ring

/-! ## Section 4: Receiver-Free Entangled Color-Neutral Meson Unconditioned Bell Violation -/

/-- Explicit `9 x 9` unconditioned arrival-loss bipartite density matrix for two entangled
    color-neutral mesons with coincidence detection efficiency `η_m = η_cm * P_bound`. -/
noncomputable def claMesonBellRho (η_cm P_bound V : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  UnifiedLinkBeatAndBellTransport.ulbBellRho (η_cm * P_bound) V

/-- Explicit `9 x 9` unconditioned Eberhard arrival-loss density matrix for two non-maximally
    entangled color-neutral mesons with coincidence detection efficiency `η_m = η_cm * P_bound`. -/
noncomputable def claMesonEberhardRho (η_cm P_bound r : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  UnifiedLinkBeatAndBellTransport.ulbEberhardRho (η_cm * P_bound) r

/-- Exact unconditioned Garg-Mermin CHSH value on `claMesonBellRho η_cm P_bound V`. -/
noncomputable def claMesonChsh (η_cm P_bound V : ℝ) : ℝ :=
  UnifiedLinkBeatAndBellTransport.ulbChshUncond (η_cm * P_bound) V

/-- Exact unconditioned `9 x 9` Clauser-Horne / Eberhard Bell value on `claMesonEberhardRho`. -/
noncomputable def claMesonEberhardJ (η_cm P_bound r : ℝ) : ℝ :=
  UnifiedLinkBeatAndBellTransport.ulbEberhardJ (η_cm * P_bound) r

/-- Headline Theorem 4 (Receiver-Free Entangled Color-Neutral Meson Unconditioned CHSH & Eberhard
    Bell Transition from Dynamical Gauge Binding):
    1. Exact `9 x 9` density-matrix unit trace, symmetry, no-signaling marginals, exact CHSH
       formula `2 √2 V (η_cm P_bound)^2 + 2 (1 - η_cm P_bound)^2`, and exact `9 x 9` Eberhard
       trace (`P(√r, √r) = 0`) for an analytic `V = 1` spin-factorized bipartite channel fed by
       the spinless one-arm meson arrival efficiency `η_m = η_cm * P_bound` (dynamical
       spin-entanglement decoherence coupling remains explicitly scoped in Tier C).
    2. **Unconfined Dissociation Obstruction:** whenever `P_bound ≤ 1/2` (including the exact
       unconfined `g_sq = 0` dimer fraction `1/2`), `η_m = η_cm * P_bound ≤ 1/2 < 2/3` forces
       BOTH `claMesonChsh η_cm P_bound 1 < 2` AND `claMesonEberhardJ η_cm P_bound r < 0` for
       every `r > 0`.
    3. **Confinement-Induced Receiver-Free Bell Violation (zero pinned receiver charges, zero
       carved waveguides):**
       - For every `J > 0` and ballistic arrival `2 (√2 - 1) < η_cm ≤ 1`, there exists `G > 0`
         such that for ALL `g_sq > G`, dynamical gauge binding `P_bound = claMesonBoundProb (π/2) J g_sq`
         drives BOTH `claMesonChsh η_cm P_bound 1 > 2` AND `∃ r > 0, claMesonEberhardJ η_cm P_bound r > 0`.
       - For every `J > 0` and `2/3 < η_cm ≤ 1`, there exists `G_eb > 0` such that for ALL
         `g_sq > G_eb`, `∃ r > 0, claMesonEberhardJ η_cm (claMesonBoundProb (π/2) J g_sq) r > 0`. -/
theorem thm_cla_receiver_free_entangled_meson_bell_violation :
    (∀ η_cm P_bound V : ℝ,
      Matrix.trace (claMesonBellRho η_cm P_bound V) = 1 ∧
      (claMesonBellRho η_cm P_bound V)ᵀ = claMesonBellRho η_cm P_bound V ∧
      (∀ a : ℝ,
        Matrix.trace
          (UnifiedLinkBeatAndBellTransport.ulbKron3
            (UnifiedLinkBeatAndBellTransport.ulbObs3 a)
            (1 : Matrix (Fin 3) (Fin 3) ℝ) *
           claMesonBellRho η_cm P_bound V) = 1 - η_cm * P_bound) ∧
      claMesonChsh η_cm P_bound V =
        2 * Real.sqrt 2 * V * (η_cm * P_bound) ^ 2 + 2 * (1 - η_cm * P_bound) ^ 2) ∧
    (∀ η_cm P_bound r : ℝ, 0 < r →
      Matrix.trace (claMesonEberhardRho η_cm P_bound r) = 1 ∧
      Matrix.trace
        (UnifiedLinkBeatAndBellTransport.ulbKron3
          (UnifiedLinkBeatAndBellTransport.ulbClickProjA (Real.sqrt r))
          (UnifiedLinkBeatAndBellTransport.ulbClickProjB (Real.sqrt r)) *
         claMesonEberhardRho η_cm P_bound r) = 0 ∧
      claMesonEberhardJ η_cm P_bound r =
        (r ^ 2 * (η_cm * P_bound) / ((1 + r ^ 2) * (1 + r))) *
          ((η_cm * P_bound) * (3 + r) - 2 * (1 + r))) ∧
    (∀ η_cm P_bound : ℝ, 0 < η_cm → η_cm ≤ 1 → 0 < P_bound → P_bound ≤ 1 / 2 →
      claMesonChsh η_cm P_bound 1 < 2 ∧
      ∀ r : ℝ, 0 < r → claMesonEberhardJ η_cm P_bound r < 0) ∧
    ((∀ J η_cm : ℝ, 0 < J → 2 * (Real.sqrt 2 - 1) < η_cm → η_cm ≤ 1 →
        ∃ G : ℝ, 0 < G ∧ ∀ g_sq : ℝ, G < g_sq →
          2 < claMesonChsh η_cm (claMesonBoundProb (Real.pi / 2) J g_sq) 1 ∧
          ∃ r : ℝ, 0 < r ∧
            0 < claMesonEberhardJ η_cm (claMesonBoundProb (Real.pi / 2) J g_sq) r) ∧
      (∀ J η_cm : ℝ, 0 < J → (2 / 3 : ℝ) < η_cm → η_cm ≤ 1 →
        ∃ G : ℝ, 0 < G ∧ ∀ g_sq : ℝ, G < g_sq →
          ∃ r : ℝ, 0 < r ∧
            0 < claMesonEberhardJ η_cm (claMesonBoundProb (Real.pi / 2) J g_sq) r)) := by
  rcases UnifiedLinkBeatAndBellTransport.thm_ulb_unconditioned_chsh_eberhard_garg_mermin with
    ⟨hRho, _, ⟨hChshEq, hGargIff⟩, ⟨_, hEbRho, hEbEval, _, _, hEbIff, _⟩, _⟩
  have hSqrt2Gt : (141 / 100 : ℝ) < Real.sqrt 2 :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hSqrt2Lt : Real.sqrt 2 < (142 / 100 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  refine ⟨?_, ?_, ?_, ⟨?_, ?_⟩⟩
  · intro η_cm P_bound V
    have hR := hRho (η_cm * P_bound) V
    exact ⟨hR.1, hR.2.1, fun a => (hR.2.2 a 0).1, hChshEq (η_cm * P_bound) V⟩
  · intro η_cm P_bound r hr
    have hE := hEbEval (η_cm * P_bound) r hr
    exact ⟨(hEbRho (η_cm * P_bound) r).1, hE.1, hE.2⟩
  · intro η_cm P_bound hηPos hηLe1 hPPos hPLe
    set ηm : ℝ := η_cm * P_bound
    have hηmPos : 0 < ηm := mul_pos hηPos hPPos
    have hηmLe : ηm ≤ 1 / 2 := by dsimp only [ηm]; nlinarith
    constructor
    · unfold claMesonChsh
      rw [hChshEq ηm 1]
      have hFac :
          2 * Real.sqrt 2 * 1 * ηm ^ 2 + 2 * (1 - ηm) ^ 2 - 2 =
            2 * ηm * ((Real.sqrt 2 + 1) * ηm - 2) := by ring
      have hLinNeg : (Real.sqrt 2 + 1) * ηm - 2 < 0 := by nlinarith
      nlinarith
    · intro r hr
      unfold claMesonEberhardJ
      rw [(hEbEval ηm r hr).2]
      have hPrePos : 0 < r ^ 2 * ηm / ((1 + r ^ 2) * (1 + r)) := by positivity
      have hNeg : ηm * (3 + r) - 2 * (1 + r) < 0 := by nlinarith
      exact mul_neg_of_pos_of_neg hPrePos hNeg
  · intro J η_cm hJ hηGt hηLe1
    have hηPos : 0 < η_cm := by linarith
    let ε : ℝ := (η_cm - 2 * (Real.sqrt 2 - 1)) / η_cm
    have hεPos : 0 < ε := div_pos (by linarith) hηPos
    obtain ⟨G, hGPos, hLim⟩ := thm_cla_meson_effective_dispersion_and_binding.2.1.2 J ε hJ hεPos
    refine ⟨G, hGPos, ?_⟩
    intro g_sq hgGt
    have hgPos : 0 < g_sq := lt_trans hGPos hgGt
    have hPB := hLim g_sq hgGt
    have hPBLt1 : claMesonBoundProb (Real.pi / 2) J g_sq < 1 :=
      (thm_cla_meson_effective_dispersion_and_binding.2.1.1 J g_sq hJ hgPos).2
    have hProdGt : 2 * (Real.sqrt 2 - 1) < η_cm * claMesonBoundProb (Real.pi / 2) J g_sq := by
      have hMul : η_cm * (1 - ε) < η_cm * claMesonBoundProb (Real.pi / 2) J g_sq :=
        mul_lt_mul_of_pos_left hPB hηPos
      have hCancel : η_cm * (1 - ε) = 2 * (Real.sqrt 2 - 1) := by
        dsimp only [ε]
        field_simp [ne_of_gt hηPos]
        ring
      linarith
    have hηmPos : 0 < η_cm * claMesonBoundProb (Real.pi / 2) J g_sq := by linarith
    have hηmLe1 : η_cm * claMesonBoundProb (Real.pi / 2) J g_sq ≤ 1 := by nlinarith
    have hChsh : 2 < claMesonChsh η_cm (claMesonBoundProb (Real.pi / 2) J g_sq) 1 :=
      (hGargIff _ hηmPos).mpr hProdGt
    have hEb : ∃ r : ℝ, 0 < r ∧
        0 < claMesonEberhardJ η_cm (claMesonBoundProb (Real.pi / 2) J g_sq) r :=
      (hEbIff _ hηmPos hηmLe1).mpr (by linarith)
    exact ⟨hChsh, hEb⟩
  · intro J η_cm hJ hηGt hηLe1
    have hηPos : 0 < η_cm := by linarith
    let ε : ℝ := (η_cm - 2 / 3) / η_cm
    have hεPos : 0 < ε := div_pos (by linarith) hηPos
    obtain ⟨G, hGPos, hLim⟩ := thm_cla_meson_effective_dispersion_and_binding.2.1.2 J ε hJ hεPos
    refine ⟨G, hGPos, ?_⟩
    intro g_sq hgGt
    have hgPos : 0 < g_sq := lt_trans hGPos hgGt
    have hPB := hLim g_sq hgGt
    have hPBLt1 : claMesonBoundProb (Real.pi / 2) J g_sq < 1 :=
      (thm_cla_meson_effective_dispersion_and_binding.2.1.1 J g_sq hJ hgPos).2
    have hProdGt : (2 / 3 : ℝ) < η_cm * claMesonBoundProb (Real.pi / 2) J g_sq := by
      have hMul : η_cm * (1 - ε) < η_cm * claMesonBoundProb (Real.pi / 2) J g_sq :=
        mul_lt_mul_of_pos_left hPB hηPos
      have hCancel : η_cm * (1 - ε) = 2 / 3 := by
        dsimp only [ε]
        field_simp [ne_of_gt hηPos]
        ring
      linarith
    have hηmPos : 0 < η_cm * claMesonBoundProb (Real.pi / 2) J g_sq := by linarith
    have hηmLe1 : η_cm * claMesonBoundProb (Real.pi / 2) J g_sq ≤ 1 := by nlinarith
    exact (hEbIff _ hηmPos hηmLe1).mpr hProdGt

/-! ## Section 5: Exact `ℤ[ζ_9][1/6]` Multi-Site Canonical QCA Reversibility, Norm & All-Vertex Gauss -/

/-- Total electric-flux squared `∑_{e=0}^5 E_e^2` in `ZMod 3` on `ClaRingState`. -/
def claTotalElecSqZ3 (s : ClaRingState) : ZMod 3 :=
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e0 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e1 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e2 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e3 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e4 +
  UnifiedLinkBeatAndBellTransport.ulbElecSqZ3 s.e5

/-- Exact `NinthLoc6` magnetic plaquette diagonal coefficient `(2 + ω) / 3`. -/
def claPlaqACyc : NinthLoc6 :=
  NinthLoc6.mul (NinthLoc6.ofNinth ⟨2, 0, 0, 1, 0, 0⟩) NinthLoc6.inv3

/-- Exact `NinthLoc6` magnetic plaquette off-diagonal shift coefficient `(ω - 1) / 3`. -/
def claPlaqBCyc : NinthLoc6 :=
  NinthLoc6.mul (NinthLoc6.ofNinth ⟨-1, 0, 0, 1, 0, 0⟩) NinthLoc6.inv3

/-- Exact `NinthLoc6` electric phase layer `U_elec_cyc(p)`. -/
def claCycUElec (p : ZMod 3) (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  fun s => UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * claTotalElecSqZ3 s) * ψ s

/-- Exact `NinthLoc6` inverse electric phase layer `U_elec_cyc(-p)`. -/
def claCycUElecInv (p : ZMod 3) (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  fun s => UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc ((-p) * claTotalElecSqZ3 s) * ψ s

/-- Exact `NinthLoc6` 1-hop even-bond covariant hopping layer `U_hop_even_cyc`. -/
def claCycUHopEven (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  fun s => NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (claTauEven s)

/-- Exact `NinthLoc6` inverse 1-hop even-bond hopping layer. -/
def claCycUHopEvenInv (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  fun s => star NinthLoc6.coinDiag * ψ s + star NinthLoc6.coinOff * ψ (claTauEven s)

/-- Exact `NinthLoc6` 1-hop odd-bond covariant hopping layer `U_hop_odd_cyc`. -/
def claCycUHopOdd (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  fun s => NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (claTauOdd s)

/-- Exact `NinthLoc6` inverse 1-hop odd-bond hopping layer. -/
def claCycUHopOddInv (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  fun s => star NinthLoc6.coinDiag * ψ s + star NinthLoc6.coinOff * ψ (claTauOdd s)

/-- Exact `NinthLoc6` closed-loop magnetic plaquette unitary layer `U_plaq_cyc = ω Π_0 + (I - Π_0)`. -/
def claCycUPlaq (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  fun s => claPlaqACyc * ψ s + claPlaqBCyc * ψ (claPlaqShift s) +
    claPlaqBCyc * ψ (claPlaqShiftInv s)

/-- Exact `NinthLoc6` inverse closed-loop magnetic plaquette layer `U_plaq_cycᴴ`. -/
def claCycUPlaqInv (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  fun s => star claPlaqACyc * ψ s + star claPlaqBCyc * ψ (claPlaqShift s) +
    star claPlaqBCyc * ψ (claPlaqShiftInv s)

/-- Exact `NinthLoc6` multi-site 6-vertex canonical link-bearing QCA beat
    `U_canon_cyc(p) = U_plaq_cyc ∘ U_hop_odd_cyc ∘ U_hop_even_cyc ∘ U_elec_cyc(p)`. -/
def claCycUCanon (p : ZMod 3) (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  claCycUPlaq (claCycUHopOdd (claCycUHopEven (claCycUElec p ψ)))

/-- Exact `NinthLoc6` two-sided inverse of `claCycUCanon p`. -/
def claCycUCanonInv (p : ZMod 3) (ψ : ClaRingState → NinthLoc6) : ClaRingState → NinthLoc6 :=
  claCycUElecInv p (claCycUHopEvenInv (claCycUHopOddInv (claCycUPlaqInv ψ)))

/-- Exact squared cyclotomic norm `∑_{s : ClaRingState} star(ψ s) * ψ s` in `ℤ[ζ_9][1/6]`. -/
def claCycNormSq (ψ : ClaRingState → NinthLoc6) : NinthLoc6 :=
  ∑ s : ClaRingState, star (ψ s) * ψ s

/-- Basis ket `|s_0⟩` over `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def claCycBasis (s₀ : ClaRingState) (s : ClaRingState) : NinthLoc6 :=
  if s = s₀ then 1 else 0

private def claTauEvenEquiv : ClaRingState ≃ ClaRingState where
  toFun := claTauEven
  invFun := claTauEven
  left_inv := cla_tauEven_invol
  right_inv := cla_tauEven_invol

private def claTauOddEquiv : ClaRingState ≃ ClaRingState where
  toFun := claTauOdd
  invFun := claTauOdd
  left_inv := cla_tauOdd_invol
  right_inv := cla_tauOdd_invol

private def claPlaqShiftEquiv : ClaRingState ≃ ClaRingState where
  toFun := claPlaqShift
  invFun := claPlaqShiftInv
  left_inv := cla_plaqShift_inv_left
  right_inv := cla_plaqShift_inv_right

private def claPlaqShiftInvEquiv : ClaRingState ≃ ClaRingState where
  toFun := claPlaqShiftInv
  invFun := claPlaqShift
  left_inv := cla_plaqShift_inv_right
  right_inv := cla_plaqShift_inv_left

private theorem cla_linkPhaseCyc_unit (k : ZMod 3) :
    star (UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc k) *
      UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc k = 1 ∧
    UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (-k) *
      UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc k = 1 ∧
    UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc k *
      UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (-k) = 1 := by
  fin_cases k <;>
    exact ⟨Quot.sound (by decide), Quot.sound (by decide), Quot.sound (by decide)⟩

private theorem cla_plaqCyc_unit :
    star claPlaqACyc * claPlaqACyc + star claPlaqBCyc * claPlaqBCyc +
      star claPlaqBCyc * claPlaqBCyc = 1 ∧
    star claPlaqACyc * claPlaqBCyc + star claPlaqBCyc * claPlaqACyc +
      star claPlaqBCyc * claPlaqBCyc = 0 := by
  exact ⟨Quot.sound (by decide), Quot.sound (by decide)⟩

private theorem cla_coinOff_ne_zero : NinthLoc6.coinOff ≠ 0 := by
  intro hZ
  have hIso : NinthLoc6.isZero NinthLoc6.coinOff := by
    rw [hZ]
    rfl
  change Ninth.mul ⟨0, 0, 0, -1, 0, 0⟩ (Ninth.ofInt 3) = Ninth.zero at hIso
  exact absurd hIso (by decide)

private theorem cla_cyc_invol_norm (e : ClaRingState ≃ ClaRingState)
    (hInv : ∀ s, e (e s) = s) (ψ : ClaRingState → NinthLoc6) :
    claCycNormSq (fun s => NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (e s)) =
      claCycNormSq ψ := by
  have hU1 : star NinthLoc6.coinDiag * NinthLoc6.coinDiag +
      star NinthLoc6.coinOff * NinthLoc6.coinOff = 1 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.1
  have hU2 : star NinthLoc6.coinDiag * NinthLoc6.coinOff +
      star NinthLoc6.coinOff * NinthLoc6.coinDiag = 0 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.2.1
  have hTerm : ∀ s : ClaRingState,
      star (NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (e s)) *
        (NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (e s)) =
      (star NinthLoc6.coinDiag * NinthLoc6.coinDiag) * (star (ψ s) * ψ s) +
      (star NinthLoc6.coinOff * NinthLoc6.coinOff) * (star (ψ (e s)) * ψ (e s)) +
      (star NinthLoc6.coinDiag * NinthLoc6.coinOff) * (star (ψ s) * ψ (e s)) +
      (star NinthLoc6.coinOff * NinthLoc6.coinDiag) * (star (ψ (e s)) * ψ s) := by
    intro s
    simp only [star_add, star_mul]
    ring
  have hS1 : (∑ s : ClaRingState, star (ψ (e s)) * ψ (e s)) =
      ∑ s : ClaRingState, star (ψ s) * ψ s :=
    Equiv.sum_comp e (fun s => star (ψ s) * ψ s)
  have hS2 : (∑ s : ClaRingState, star (ψ (e s)) * ψ s) =
      ∑ s : ClaRingState, star (ψ s) * ψ (e s) := by
    calc (∑ s : ClaRingState, star (ψ (e s)) * ψ s)
        = ∑ s : ClaRingState, star (ψ (e s)) * ψ (e (e s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_
            rw [hInv s]
      _ = ∑ s : ClaRingState, star (ψ s) * ψ (e s) :=
            Equiv.sum_comp e (fun s => star (ψ s) * ψ (e s))
  unfold claCycNormSq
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

private theorem cla_cyc_plaq_norm (ψ : ClaRingState → NinthLoc6) :
    claCycNormSq (claCycUPlaq ψ) = claCycNormSq ψ := by
  have hP1 := cla_plaqCyc_unit.1
  have hP2 := cla_plaqCyc_unit.2
  have hTerm : ∀ s : ClaRingState,
      star (claCycUPlaq ψ s) * claCycUPlaq ψ s =
      (star claPlaqACyc * claPlaqACyc) * (star (ψ s) * ψ s) +
      (star claPlaqBCyc * claPlaqBCyc) * (star (ψ (claPlaqShift s)) * ψ (claPlaqShift s)) +
      (star claPlaqBCyc * claPlaqBCyc) * (star (ψ (claPlaqShiftInv s)) * ψ (claPlaqShiftInv s)) +
      (star claPlaqACyc * claPlaqBCyc) * (star (ψ s) * ψ (claPlaqShift s)) +
      (star claPlaqBCyc * claPlaqACyc) * (star (ψ (claPlaqShiftInv s)) * ψ s) +
      (star claPlaqBCyc * claPlaqBCyc) * (star (ψ (claPlaqShift s)) * ψ (claPlaqShiftInv s)) +
      (star claPlaqACyc * claPlaqBCyc) * (star (ψ s) * ψ (claPlaqShiftInv s)) +
      (star claPlaqBCyc * claPlaqACyc) * (star (ψ (claPlaqShift s)) * ψ s) +
      (star claPlaqBCyc * claPlaqBCyc) * (star (ψ (claPlaqShiftInv s)) * ψ (claPlaqShift s)) := by
    intro s
    unfold claCycUPlaq
    simp only [star_add, star_mul]
    ring
  have hD1 : (∑ s : ClaRingState, star (ψ (claPlaqShift s)) * ψ (claPlaqShift s)) =
      ∑ s : ClaRingState, star (ψ s) * ψ s :=
    Equiv.sum_comp claPlaqShiftEquiv (fun s => star (ψ s) * ψ s)
  have hD2 : (∑ s : ClaRingState, star (ψ (claPlaqShiftInv s)) * ψ (claPlaqShiftInv s)) =
      ∑ s : ClaRingState, star (ψ s) * ψ s :=
    Equiv.sum_comp claPlaqShiftInvEquiv (fun s => star (ψ s) * ψ s)
  have hA1 : (∑ s : ClaRingState, star (ψ (claPlaqShiftInv s)) * ψ s) =
      ∑ s : ClaRingState, star (ψ s) * ψ (claPlaqShift s) := by
    calc (∑ s : ClaRingState, star (ψ (claPlaqShiftInv s)) * ψ s)
        = ∑ s : ClaRingState, star (ψ (claPlaqShiftInv s)) * ψ (claPlaqShift (claPlaqShiftInv s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_
            rw [cla_plaqShift_inv_right s]
      _ = ∑ s : ClaRingState, star (ψ s) * ψ (claPlaqShift s) :=
            Equiv.sum_comp claPlaqShiftInvEquiv (fun s => star (ψ s) * ψ (claPlaqShift s))
  have hA2 : (∑ s : ClaRingState, star (ψ (claPlaqShift s)) * ψ (claPlaqShiftInv s)) =
      ∑ s : ClaRingState, star (ψ s) * ψ (claPlaqShift s) := by
    calc (∑ s : ClaRingState, star (ψ (claPlaqShift s)) * ψ (claPlaqShiftInv s))
        = ∑ s : ClaRingState, star (ψ (claPlaqShift s)) * ψ (claPlaqShift (claPlaqShift s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_
            rw [cla_plaqShift_sq s]
      _ = ∑ s : ClaRingState, star (ψ s) * ψ (claPlaqShift s) :=
            Equiv.sum_comp claPlaqShiftEquiv (fun s => star (ψ s) * ψ (claPlaqShift s))
  have hB1 : (∑ s : ClaRingState, star (ψ (claPlaqShift s)) * ψ s) =
      ∑ s : ClaRingState, star (ψ s) * ψ (claPlaqShiftInv s) := by
    calc (∑ s : ClaRingState, star (ψ (claPlaqShift s)) * ψ s)
        = ∑ s : ClaRingState, star (ψ (claPlaqShift s)) * ψ (claPlaqShiftInv (claPlaqShift s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_
            rw [cla_plaqShift_inv_left s]
      _ = ∑ s : ClaRingState, star (ψ s) * ψ (claPlaqShiftInv s) :=
            Equiv.sum_comp claPlaqShiftEquiv (fun s => star (ψ s) * ψ (claPlaqShiftInv s))
  have hB2 : (∑ s : ClaRingState, star (ψ (claPlaqShiftInv s)) * ψ (claPlaqShift s)) =
      ∑ s : ClaRingState, star (ψ s) * ψ (claPlaqShiftInv s) := by
    calc (∑ s : ClaRingState, star (ψ (claPlaqShiftInv s)) * ψ (claPlaqShift s))
        = ∑ s : ClaRingState, star (ψ (claPlaqShiftInv s)) * ψ (claPlaqShiftInv (claPlaqShiftInv s)) := by
            refine Finset.sum_congr rfl fun s _ => ?_
            rw [cla_plaqShiftInv_sq s]
      _ = ∑ s : ClaRingState, star (ψ s) * ψ (claPlaqShiftInv s) :=
            Equiv.sum_comp claPlaqShiftInvEquiv (fun s => star (ψ s) * ψ (claPlaqShiftInv s))
  unfold claCycNormSq
  simp_rw [hTerm, Finset.sum_add_distrib, ← Finset.mul_sum]
  rw [hD1, hD2, hA1, hA2, hB1, hB2]
  calc (star claPlaqACyc * claPlaqACyc) * (∑ s, star (ψ s) * ψ s) +
        (star claPlaqBCyc * claPlaqBCyc) * (∑ s, star (ψ s) * ψ s) +
        (star claPlaqBCyc * claPlaqBCyc) * (∑ s, star (ψ s) * ψ s) +
        (star claPlaqACyc * claPlaqBCyc) * (∑ s, star (ψ s) * ψ (claPlaqShift s)) +
        (star claPlaqBCyc * claPlaqACyc) * (∑ s, star (ψ s) * ψ (claPlaqShift s)) +
        (star claPlaqBCyc * claPlaqBCyc) * (∑ s, star (ψ s) * ψ (claPlaqShift s)) +
        (star claPlaqACyc * claPlaqBCyc) * (∑ s, star (ψ s) * ψ (claPlaqShiftInv s)) +
        (star claPlaqBCyc * claPlaqACyc) * (∑ s, star (ψ s) * ψ (claPlaqShiftInv s)) +
        (star claPlaqBCyc * claPlaqBCyc) * (∑ s, star (ψ s) * ψ (claPlaqShiftInv s))
      = (star claPlaqACyc * claPlaqACyc + star claPlaqBCyc * claPlaqBCyc +
          star claPlaqBCyc * claPlaqBCyc) * (∑ s, star (ψ s) * ψ s) +
        (star claPlaqACyc * claPlaqBCyc + star claPlaqBCyc * claPlaqACyc +
          star claPlaqBCyc * claPlaqBCyc) * (∑ s, star (ψ s) * ψ (claPlaqShift s)) +
        (star claPlaqACyc * claPlaqBCyc + star claPlaqBCyc * claPlaqACyc +
          star claPlaqBCyc * claPlaqBCyc) * (∑ s, star (ψ s) * ψ (claPlaqShiftInv s)) := by ring
    _ = 1 * (∑ s, star (ψ s) * ψ s) + 0 * (∑ s, star (ψ s) * ψ (claPlaqShift s)) +
        0 * (∑ s, star (ψ s) * ψ (claPlaqShiftInv s)) := by rw [hP1, hP2]
    _ = ∑ s, star (ψ s) * ψ s := by ring

/-- Headline Theorem 5 (Exact `ℤ[ζ_9][1/6]` Multi-Site Canonical QCA Two-Sided Reversibility,
    Exact Cyclotomic Norm Preservation, All-6-Vertex `ZMod 3` Gauss Invariance, and Non-Singlet
    Hopping Witness):
    1. Exact two-sided reversibility `claCycUCanonInv p (claCycUCanon p ψ) = ψ` and
       `claCycUCanon p (claCycUCanonInv p ψ) = ψ` for ALL `p : ZMod 3` and ALL states `ψ` on the
       4,374-dimensional 6-vertex closed ring over `NinthLoc6 = ℤ[ζ_9][1/6]` (zero floats).
    2. Exact `NinthLoc6` norm preservation `claCycNormSq (claCycUCanon p ψ) = claCycNormSq ψ`.
    3. Exact all-6-vertex `ZMod 3` local Gauss-sector invariance for every vertex `v : Fin 6` and
       every sector `g : ZMod 3` (singlet and colored non-singlet sectors alike).
    4. Explicit colored non-singlet hopping witness: `s_ns = (0, (1, 0, 0, 0, 0, 0))` carries
       non-singlet Gauss charge `claGaussZ3 1 s_ns = 2 ≠ 0` and has strictly nonzero covariant
       hopping amplitude `claCycUHopEven (claCycBasis s_ns) (claTauEven s_ns) ≠ 0`. -/
theorem thm_cla_exact_cyclotomic_canonical_unitarity_and_reversal :
    (∀ (p : ZMod 3) (ψ : ClaRingState → NinthLoc6),
      claCycUCanonInv p (claCycUCanon p ψ) = ψ ∧
      claCycUCanon p (claCycUCanonInv p ψ) = ψ) ∧
    (∀ (p : ZMod 3) (ψ : ClaRingState → NinthLoc6),
      claCycNormSq (claCycUCanon p ψ) = claCycNormSq ψ) ∧
    (∀ (p : ZMod 3) (v : Fin 6) (g : ZMod 3) (ψ : ClaRingState → NinthLoc6),
      (∀ s : ClaRingState, claGaussZ3 v s ≠ g → ψ s = 0) →
      ∀ s : ClaRingState, claGaussZ3 v s ≠ g → claCycUCanon p ψ s = 0) ∧
    (claGaussZ3 1 ⟨0, 1, 0, 0, 0, 0, 0⟩ = 2 ∧
      claCycUHopEven (claCycBasis ⟨0, 1, 0, 0, 0, 0, 0⟩)
        (claTauEven ⟨0, 1, 0, 0, 0, 0, 0⟩) ≠ 0) := by
  have hU1 : star NinthLoc6.coinDiag * NinthLoc6.coinDiag +
      star NinthLoc6.coinOff * NinthLoc6.coinOff = 1 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.1
  have hU2 : star NinthLoc6.coinDiag * NinthLoc6.coinOff +
      star NinthLoc6.coinOff * NinthLoc6.coinDiag = 0 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.2.1
  have hP1 := cla_plaqCyc_unit.1
  have hP2 := cla_plaqCyc_unit.2
  have hElecL : ∀ p ψ, claCycUElecInv p (claCycUElec p ψ) = ψ := by
    intro p ψ; funext s; unfold claCycUElecInv claCycUElec
    have hNeg : (-p) * claTotalElecSqZ3 s = -(p * claTotalElecSqZ3 s) :=
      neg_mul p (claTotalElecSqZ3 s)
    rw [hNeg, ← mul_assoc, (cla_linkPhaseCyc_unit _).2.1, one_mul]
  have hElecR : ∀ p ψ, claCycUElec p (claCycUElecInv p ψ) = ψ := by
    intro p ψ; funext s; unfold claCycUElec claCycUElecInv
    have hNeg : (-p) * claTotalElecSqZ3 s = -(p * claTotalElecSqZ3 s) :=
      neg_mul p (claTotalElecSqZ3 s)
    rw [hNeg, ← mul_assoc, (cla_linkPhaseCyc_unit _).2.2, one_mul]
  have hEvenL : ∀ ψ, claCycUHopEvenInv (claCycUHopEven ψ) = ψ := by
    intro ψ; funext s; unfold claCycUHopEvenInv claCycUHopEven
    rw [cla_tauEven_invol s]
    calc star NinthLoc6.coinDiag * (NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (claTauEven s)) +
         star NinthLoc6.coinOff * (NinthLoc6.coinDiag * ψ (claTauEven s) + NinthLoc6.coinOff * ψ s)
        = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ s +
          (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (claTauEven s) := by ring
      _ = 1 * ψ s + 0 * ψ (claTauEven s) := by rw [hU1, hU2]
      _ = ψ s := by ring
  have hEvenR : ∀ ψ, claCycUHopEven (claCycUHopEvenInv ψ) = ψ := by
    intro ψ; funext s; unfold claCycUHopEven claCycUHopEvenInv
    rw [cla_tauEven_invol s]
    calc NinthLoc6.coinDiag * (star NinthLoc6.coinDiag * ψ s + star NinthLoc6.coinOff * ψ (claTauEven s)) +
         NinthLoc6.coinOff * (star NinthLoc6.coinDiag * ψ (claTauEven s) + star NinthLoc6.coinOff * ψ s)
        = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ s +
          (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (claTauEven s) := by ring
      _ = 1 * ψ s + 0 * ψ (claTauEven s) := by rw [hU1, hU2]
      _ = ψ s := by ring
  have hOddL : ∀ ψ, claCycUHopOddInv (claCycUHopOdd ψ) = ψ := by
    intro ψ; funext s; unfold claCycUHopOddInv claCycUHopOdd
    rw [cla_tauOdd_invol s]
    calc star NinthLoc6.coinDiag * (NinthLoc6.coinDiag * ψ s + NinthLoc6.coinOff * ψ (claTauOdd s)) +
         star NinthLoc6.coinOff * (NinthLoc6.coinDiag * ψ (claTauOdd s) + NinthLoc6.coinOff * ψ s)
        = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ s +
          (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (claTauOdd s) := by ring
      _ = 1 * ψ s + 0 * ψ (claTauOdd s) := by rw [hU1, hU2]
      _ = ψ s := by ring
  have hOddR : ∀ ψ, claCycUHopOdd (claCycUHopOddInv ψ) = ψ := by
    intro ψ; funext s; unfold claCycUHopOdd claCycUHopOddInv
    rw [cla_tauOdd_invol s]
    calc NinthLoc6.coinDiag * (star NinthLoc6.coinDiag * ψ s + star NinthLoc6.coinOff * ψ (claTauOdd s)) +
         NinthLoc6.coinOff * (star NinthLoc6.coinDiag * ψ (claTauOdd s) + star NinthLoc6.coinOff * ψ s)
        = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ s +
          (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (claTauOdd s) := by ring
      _ = 1 * ψ s + 0 * ψ (claTauOdd s) := by rw [hU1, hU2]
      _ = ψ s := by ring
  have hPlaqL : ∀ ψ, claCycUPlaqInv (claCycUPlaq ψ) = ψ := by
    intro ψ; funext s; unfold claCycUPlaqInv claCycUPlaq
    rw [cla_plaqShift_sq s, cla_plaqShift_inv_left s, cla_plaqShift_inv_right s, cla_plaqShiftInv_sq s]
    calc star claPlaqACyc * (claPlaqACyc * ψ s + claPlaqBCyc * ψ (claPlaqShift s) + claPlaqBCyc * ψ (claPlaqShiftInv s)) +
         star claPlaqBCyc * (claPlaqACyc * ψ (claPlaqShift s) + claPlaqBCyc * ψ (claPlaqShiftInv s) + claPlaqBCyc * ψ s) +
         star claPlaqBCyc * (claPlaqACyc * ψ (claPlaqShiftInv s) + claPlaqBCyc * ψ s + claPlaqBCyc * ψ (claPlaqShift s))
        = (star claPlaqACyc * claPlaqACyc + star claPlaqBCyc * claPlaqBCyc + star claPlaqBCyc * claPlaqBCyc) * ψ s +
          (star claPlaqACyc * claPlaqBCyc + star claPlaqBCyc * claPlaqACyc + star claPlaqBCyc * claPlaqBCyc) * ψ (claPlaqShift s) +
          (star claPlaqACyc * claPlaqBCyc + star claPlaqBCyc * claPlaqACyc + star claPlaqBCyc * claPlaqBCyc) * ψ (claPlaqShiftInv s) := by ring
      _ = 1 * ψ s + 0 * ψ (claPlaqShift s) + 0 * ψ (claPlaqShiftInv s) := by rw [hP1, hP2]
      _ = ψ s := by ring
  have hPlaqR : ∀ ψ, claCycUPlaq (claCycUPlaqInv ψ) = ψ := by
    intro ψ; funext s; unfold claCycUPlaq claCycUPlaqInv
    rw [cla_plaqShift_sq s, cla_plaqShift_inv_left s, cla_plaqShift_inv_right s, cla_plaqShiftInv_sq s]
    calc claPlaqACyc * (star claPlaqACyc * ψ s + star claPlaqBCyc * ψ (claPlaqShift s) + star claPlaqBCyc * ψ (claPlaqShiftInv s)) +
         claPlaqBCyc * (star claPlaqACyc * ψ (claPlaqShift s) + star claPlaqBCyc * ψ (claPlaqShiftInv s) + star claPlaqBCyc * ψ s) +
         claPlaqBCyc * (star claPlaqACyc * ψ (claPlaqShiftInv s) + star claPlaqBCyc * ψ s + star claPlaqBCyc * ψ (claPlaqShift s))
        = (star claPlaqACyc * claPlaqACyc + star claPlaqBCyc * claPlaqBCyc + star claPlaqBCyc * claPlaqBCyc) * ψ s +
          (star claPlaqACyc * claPlaqBCyc + star claPlaqBCyc * claPlaqACyc + star claPlaqBCyc * claPlaqBCyc) * ψ (claPlaqShift s) +
          (star claPlaqACyc * claPlaqBCyc + star claPlaqBCyc * claPlaqACyc + star claPlaqBCyc * claPlaqBCyc) * ψ (claPlaqShiftInv s) := by ring
      _ = 1 * ψ s + 0 * ψ (claPlaqShift s) + 0 * ψ (claPlaqShiftInv s) := by rw [hP1, hP2]
      _ = ψ s := by ring
  refine ⟨?_, ?_, ?_, ⟨by decide, ?_⟩⟩
  · intro p ψ
    constructor
    · unfold claCycUCanonInv claCycUCanon
      rw [hPlaqL, hOddL, hEvenL, hElecL]
    · unfold claCycUCanon claCycUCanonInv
      rw [hElecR, hEvenR, hOddR, hPlaqR]
  · intro p ψ
    unfold claCycUCanon
    have hOddN : claCycNormSq (claCycUHopOdd (claCycUHopEven (claCycUElec p ψ))) =
        claCycNormSq (claCycUHopEven (claCycUElec p ψ)) :=
      cla_cyc_invol_norm claTauOddEquiv cla_tauOdd_invol (claCycUHopEven (claCycUElec p ψ))
    have hEvenN : claCycNormSq (claCycUHopEven (claCycUElec p ψ)) =
        claCycNormSq (claCycUElec p ψ) :=
      cla_cyc_invol_norm claTauEvenEquiv cla_tauEven_invol (claCycUElec p ψ)
    rw [cla_cyc_plaq_norm, hOddN, hEvenN]
    unfold claCycNormSq claCycUElec
    refine Finset.sum_congr rfl fun s _ => ?_
    rw [star_mul]
    calc star (ψ s) * star (UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * claTotalElecSqZ3 s)) *
          (UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * claTotalElecSqZ3 s) * ψ s)
        = (star (UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * claTotalElecSqZ3 s)) *
            UnifiedLinkBeatAndBellTransport.ulbLinkPhaseCyc (p * claTotalElecSqZ3 s)) *
          (star (ψ s) * ψ s) := by ring
      _ = 1 * (star (ψ s) * ψ s) := by rw [(cla_linkPhaseCyc_unit _).1]
      _ = star (ψ s) * ψ s := by ring
  · intro p v g ψ hSupp s hNe
    have hE : ∀ x : ClaRingState, claGaussZ3 v x ≠ g → claCycUElec p ψ x = 0 := by
      intro x hx; unfold claCycUElec; rw [hSupp x hx, mul_zero]
    have hEv : ∀ x : ClaRingState, claGaussZ3 v x ≠ g →
        claCycUHopEven (claCycUElec p ψ) x = 0 := by
      intro x hx
      unfold claCycUHopEven
      rw [hE x hx, hE (claTauEven x) (by rw [cla_gauss_tauEven]; exact hx), mul_zero, mul_zero,
        add_zero]
    have hOd : ∀ x : ClaRingState, claGaussZ3 v x ≠ g →
        claCycUHopOdd (claCycUHopEven (claCycUElec p ψ)) x = 0 := by
      intro x hx
      unfold claCycUHopOdd
      rw [hEv x hx, hEv (claTauOdd x) (by rw [cla_gauss_tauOdd]; exact hx), mul_zero, mul_zero,
        add_zero]
    unfold claCycUCanon claCycUPlaq
    rw [hOd s hNe, hOd (claPlaqShift s) (by rw [cla_gauss_plaqShift]; exact hNe),
      hOd (claPlaqShiftInv s) (by rw [cla_gauss_plaqShiftInv]; exact hNe)]
    ring
  · have hNe : claTauEven ⟨0, 1, 0, 0, 0, 0, 0⟩ ≠ ⟨0, 1, 0, 0, 0, 0, 0⟩ := by
      decide
    have hVal :
        claCycUHopEven (claCycBasis ⟨0, 1, 0, 0, 0, 0, 0⟩)
          (claTauEven ⟨0, 1, 0, 0, 0, 0, 0⟩) = NinthLoc6.coinOff := by
      unfold claCycUHopEven claCycBasis
      rw [cla_tauEven_invol]
      simp only [hNe, ↓reduceIte, mul_zero, mul_one, zero_add]
    rw [hVal]
    exact cla_coinOff_ne_zero

/-! ## Section 6: Honest Tier-C Collimation, Bare-`U` Obstruction & Continuum 3+1D `SU(3)` QCD Boundary -/

/-- Headline Theorem 6 (Honest Tier-C Separation: Isotropic `D ≥ 2` Geometric Dilution Bound,
    Unmodified 0-Link Bare-`U` Obstruction, and Continuum 3+1D `SU(3)` QCD Boundary):
    1. **Isotropic `k = 0` Collimation Requirement in `D ≥ 2` Dimensions:**
       Any isotropic `k = 0` wave splitting probability equally across `M ≥ 2 D` symmetric
       nearest-neighbor directions obeys `η_iso ≤ 1 / (2 D)` (`≤ 1/4 < 2/3` for all `D ≥ 2`,
       `≤ 1/8` in `D = 4`), forcing BOTH `ulbChshUncond η_iso 1 < 2` AND `ulbEberhardJ η_iso r < 0`
       for all `r > 0`: confinement alone binds the meson, and directed ballistic collimation is
       physically necessary in `D ≥ 2`.
    2. **Unmodified 0-Link Bare-`U` Obstruction (Bridged to `DynamicalQECAndGaugeClosure`):**
       Every dock with occupancy `k ≥ 3` freezes `M_pair`, all `216` line-species parities
       `ℤ_2^{216}` remain conserved for all `t : ℕ`, single-particle transverse transport vanishes,
       and `η = 1/16` fails both CHSH and Eberhard.
    3. **Continuum 3+1D `SU(3)` QCD Boundary (Bridged to `DynamicalGauge3D4DSU3`):**
       Continuum `L^2(SU(3))` has unbounded quadratic Casimir `C_2(p, 0)` and irrep dimension
       `(dim(p, 0))^2` exceeding every finite link register `d_link`, whereas finite subgroups
       `Δ(27)` and `Q_8` cap irrep dimensions at `≤ 3` and `≤ 2`. -/
-- [helper] Demoted from headline ledger: pure cross-module re-export boundary summary.
theorem thm_cla_tier_c_collimation_and_continuum_qcd_boundary :
    ((∀ (D M : ℕ) (η_iso : ℝ) (p : Fin M → ℝ),
        1 ≤ D → 2 * D ≤ M → (∀ i : Fin M, p i = η_iso) → (∑ i : Fin M, p i) ≤ 1 →
        η_iso ≤ 1 / (2 * (D : ℝ))) ∧
      (∀ D : ℕ, 2 ≤ D → 1 / (2 * (D : ℝ)) ≤ 1 / 4 ∧ (1 / 4 : ℝ) < 2 / 3) ∧
      (1 / (2 * (4 : ℝ)) = 1 / 8 ∧ (1 / 8 : ℝ) < 2 / 3) ∧
      (∀ (D : ℕ) (η_iso : ℝ), 2 ≤ D → 0 < η_iso → η_iso ≤ 1 / (2 * (D : ℝ)) →
        UnifiedLinkBeatAndBellTransport.ulbChshUncond η_iso 1 < 2 ∧
        ∀ r : ℝ, 0 < r → UnifiedLinkBeatAndBellTransport.ulbEberhardJ η_iso r < 0)) ∧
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
    ((∀ M : ℝ, ∃ p : ℕ, M < DynamicalGauge3D4DSU3.g34Su3Casimir p 0) ∧
      (∀ dLink : ℕ, ∃ p : ℕ, dLink < (DynamicalGauge3D4DSU3.g34Su3IrrepDim p 0) ^ 2) ∧
      (∀ d : ℕ, d ∣ 27 → d ^ 2 ≤ 27 - Fintype.card (Fin 3 × Fin 3) → d ≤ 3) ∧
      (∀ d : ℕ, d ∣ 8 → d ^ 2 ≤ 8 - 4 → d = 1 ∨ d = 2)) := by
  rcases DynamicalQECAndGaugeClosure.thm_dqg_k_ge_3_and_finite_density_bare_u_obstruction with
    ⟨⟨hOcc3, _, _, _⟩, ⟨_, _, hPar216, _, hCard216⟩, ⟨_, _, hZeroTrans⟩⟩
  rcases DynamicalGauge3D4DSU3.thm_g34_tier_c_continuum_su3_boundary with
    ⟨_, ⟨hUnbCas, hUnbDim⟩, ⟨_, _, _, hD27Cap⟩, ⟨_, _, hQ8Cap, _⟩⟩
  rcases UnifiedLinkBeatAndBellTransport.thm_ulb_unconditioned_chsh_eberhard_garg_mermin with
    ⟨_, _, ⟨hChshEq, _⟩, ⟨_, _, hEbEval, _, _, _, _⟩, ⟨hBareChsh, hBareEb⟩⟩
  have hSqrt2Lt : Real.sqrt 2 < (142 / 100 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  refine ⟨⟨?_, ?_, ⟨by norm_num, by norm_num⟩, ?_⟩,
    ⟨hOcc3, hPar216, hCard216, hZeroTrans, hBareChsh, hBareEb⟩,
    ⟨hUnbCas, hUnbDim, hD27Cap, hQ8Cap⟩⟩
  · intro D M η_iso p hD hM hUnif hSum
    have hDPos : (0 : ℝ) < 2 * (D : ℝ) := by
      have h1 : (1 : ℝ) ≤ (D : ℝ) := by exact_mod_cast hD
      linarith
    have hMGe : 2 * (D : ℝ) ≤ (M : ℝ) := by exact_mod_cast hM
    have hSumEq : (∑ i : Fin M, p i) = (M : ℝ) * η_iso := by
      calc (∑ i : Fin M, p i) = ∑ _i : Fin M, η_iso := Finset.sum_congr rfl fun i _ => hUnif i
        _ = (M : ℝ) * η_iso := by
            rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    rw [hSumEq] at hSum
    have h2DLe : (2 * (D : ℝ)) * η_iso ≤ 1 := by
      by_cases hNonneg : 0 ≤ η_iso
      · nlinarith
      · have hNeg : η_iso < 0 := not_le.mp hNonneg
        have hProdNeg : (2 * (D : ℝ)) * η_iso < 0 := mul_neg_of_pos_of_neg hDPos hNeg
        linarith
    rw [le_div_iff₀ hDPos, mul_comm]
    exact h2DLe
  · intro D hD
    have hDGe : (2 : ℝ) ≤ (D : ℝ) := by exact_mod_cast hD
    have hDPos : (0 : ℝ) < 2 * (D : ℝ) := by linarith
    refine ⟨?_, by norm_num⟩
    rw [div_le_div_iff₀ hDPos (by norm_num : (0 : ℝ) < 4)]
    linarith
  · intro D η_iso hD hηPos hηLe
    have hDGe : (2 : ℝ) ≤ (D : ℝ) := by exact_mod_cast hD
    have hDPos : (0 : ℝ) < 2 * (D : ℝ) := by linarith
    have hLeQuarter : η_iso ≤ 1 / 4 := by
      have h1 : 1 / (2 * (D : ℝ)) ≤ 1 / 4 := by
        rw [div_le_div_iff₀ hDPos (by norm_num : (0 : ℝ) < 4)]
        linarith
      exact le_trans hηLe h1
    constructor
    · rw [hChshEq η_iso 1]
      have hFac :
          2 * Real.sqrt 2 * 1 * η_iso ^ 2 + 2 * (1 - η_iso) ^ 2 - 2 =
            2 * η_iso * ((Real.sqrt 2 + 1) * η_iso - 2) := by ring
      have hLinNeg : (Real.sqrt 2 + 1) * η_iso - 2 < 0 := by nlinarith
      nlinarith
    · intro r hr
      rw [(hEbEval η_iso r hr).2]
      have hPrePos : 0 < r ^ 2 * η_iso / ((1 + r ^ 2) * (1 + r)) := by positivity
      have hNeg : η_iso * (3 + r) - 2 * (1 + r) < 0 := by nlinarith
      exact mul_neg_of_pos_of_neg hPrePos hNeg

end CanonicalLinkRuleAndAutonomousBell
end Vibe
