import Vibe.Base.Q8
import Vibe.Base.LinearAlgebra
import Vibe.Base.RealAnalysis
import Vibe.Base.MathlibBridges
import Vibe.Fock.Ring
import Vibe.DynamicalFermionGaugeBinding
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
# Vibe Theory: Unified Link-Bearing QCA Beat and Anchored Flux-Tube Unconditioned Bell Transport

Scope: Link-bearing QCA beat unitarity and local Gauss invariance, dynamical flux-channeling Schur bounds, unconditioned CHSH/Eberhard/Garg-Mermin thresholds, Q_8 and Delta(27) link upgrades, and exact cyclotomic preservation.
Does not prove: Emergence of dynamical links from zero-link bare U or continuum 3+1D non-Abelian gauge transport.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module establishing five machine-checked
headline theorems governing the minimal covariant link-bearing QCA beat, dynamical flux-tube
branching suppression without pre-carved waveguides, unconditioned Garg-Mermin CHSH and Eberhard
Bell inequalities derived directly from explicit `9 x 9` arrival-loss density matrices and `3 x 3`
click projectors with zero post-selection, non-Abelian `Q_8 < SU(2)` and `Δ(27) < SU(3)` link
upgrades, exact `ℤ[ζ_9][1/6]` cyclotomic link reversibility, and the epistemic boundary separating
0-link bare `U`, finite quantum-link QCA, and continuum `L^2(SU(3))` 4D Yang-Mills:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_link_beat_unitarity_and_local_gauss`**:
     Explicit `12 x 12` 2-vertex 1-link covariant QCA beat `U_link(θ, g^2) = U_hop_cov(θ) * U_elec(g^2)`
     pairing 2-site Jordan-Wigner fermions (`Vibe.DynamicalFermionGaugeBinding.dfbFermionCInt`) with
     a unitary `GF(3)` quantum link: proves exact unitarity (`U_linkᴴ * U_link = 1`, `U_link * U_linkᴴ = 1`,
     and Mathlib `Matrix.unitaryGroup` membership), exact local Gauss-law commutation
     `[U_link, G_0] = 0` and `[U_link, G_1] = 0` across the ENTIRE `12`-dimensional Hilbert space
     (including explicit non-singlet sectors `G_0 = 1, 2`), explicit bare-hop negative control
     proving `[U_bare(θ), G_0] ≠ 0` and `[U_bare(θ), G_1] ≠ 0` whenever `sin θ ≠ 0`, exact
     decoupled reduction `U_link(0, 0) = 1` preserving site parity `P_0` at `θ = 0`, and strict
     breaking of 0-link `ℤ_2` line-parity freezing (`[U_link, P_0] ≠ 0` with `|U_link 7 3|^2 = |U_link 8 4|^2 = sin^2 θ > 0`)
     as soon as `sin θ ≠ 0`.
  2. **`Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_dynamical_flux_channeling_schur_bound`**:
     Minimal 3-path branching junction `H_junc(J, ΔE)` coupling `|main⟩` to two transverse vacuum
     branches `|side_1⟩, |side_2⟩` penalized purely by dynamical electric flux energy
     `ΔE = (g^2 / 2) C_2 > 0` (uniform hopping `J`, zero static site detuning, zero pre-carved
     waveguide): proves genuine Mathlib `Matrix.PosDef` via `Vibe.Base.MathlibBridges.posDef_fin3_sylvester`
     for `H_junc(J, ΔE) + (2 J^2 / ΔE) I_3`, exact ground eigenpair certification, strict transverse
     leakage bound `|a_side|^2 = J^2 / (R^2 + 2 J^2) ≤ J^2 / (ΔE^2 + 4 J^2) < J^2 / (ΔE^2 + J^2) ≤ (J / ΔE)^2`,
     strict monotone suppression as `g^2` grows, and exact unconfined `g^2 = 0` negative controls
     (`|a_side|^2 = 1/4` total transverse `1/2` on the 3-path junction, and uniform `1/3` exit-port
     splitting across all 3 open ports on the symmetric 4-port junction).
  3. **`Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_unconditioned_chsh_eberhard_garg_mermin`**:
     Explicit `9 x 9` unconditioned arrival-loss Bell density matrices `ulbBellRho η V` and
     `ulbEberhardRho η r` on `{|∅⟩, |↑⟩, |↓⟩}^{⊗ 2}` with explicit `3 x 3` observables `ulbObs3`
     and `3 x 3` click projectors `ulbClickProjA`, `ulbClickProjB` (zero post-selection): proves
     exact unit trace, symmetry, exact no-signaling marginals `Tr_B(ρ_AB)` independent of Bob's
     angle, exact correlator `E(a, b) = -V η^2 cos(a - b) + (1 - η)^2`, exact Garg-Mermin CHSH
     formula `S_uncond(η, V) = 2 √2 V η^2 + 2 (1 - η)^2` with sharp threshold
     `S_uncond(η, 1) > 2 ↔ η > 2 (√2 - 1)`, exact `9 x 9` Clauser-Horne / Eberhard operator trace
     evaluation (`P(a2, b2) = 0`, `Tr(CH_opt * ρ_Eberhard) = (r^2 η / ((1 + r^2)(1 + r))) (η(3 + r) - 2(1 + r))`),
     deterministic LHV bound `CH ≤ 0`, universal no-signaling Eberhard necessity `J_CH(η) ≤ 0` for
     `η ≤ 2/3`, constructive threshold `(∃ r > 0, J_CH(η, r) > 0) ↔ η > 2/3`, strict
     Eberhard-positive / CHSH-negative window on `67/100 < η < 82/100`, and bare-`U` negative
     control at `η = 1/16` failing both CHSH (`< 2`) and Eberhard (`< 0`).
  4. **`Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_nonabelian_q8_delta27_link_upgrade`**:
     Upgrades the link register to non-Abelian `Q_8 < SU(2)` (`Vibe.Base.Q8`, `Vibe.Base.MathlibBridges`)
     and Eisenstein `Δ(27) < SU(3)` (`Vibe.DynamicalGauge3D4DSU3`): proves exact block-unitarity
     and local gauge covariance `G(g_u, g_v) * U_link^{NA}(θ, U_e) = U_link^{NA}(θ, g_u U_e g_vᴴ) * G(g_u, g_v)`
     plus closed plaquette Wilson-trace invariance, strictly nonzero non-Abelian commutators
     (`‖[i, j]‖_F^2 = 8 > 0` in `Q_8`, `X Z = ω Z X` and `‖[X, Z]‖_F^2 = 9 > 0` in `Δ(27)`), and
     exact non-Abelian Gauss-protected flux-tube energy `ΔE = (g^2 / 2) C_2` with
     `C_2(SU(2)) = 3/4 < C_2(SU(3)) = 4/3` yielding strictly stronger transverse suppression for `SU(3)`.
  5. **`Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_exact_cyclotomic_bigint_link_preservation`**:
     Direct bridge to `Vibe.Fock.Ring` (`NinthLoc6 = ℤ[ζ_9][1/6]`): proves exact closure of
     `GF(3)` and `Δ(27)` link phases `ω^k = ζ_9^{3k}` inside `ℤ[ζ_9][1/6]`, exact reversibility
     `U_cyc^{-1} ∘ U_cyc = id` and `U_cyc ∘ U_cyc^{-1} = id`, exact cyclotomic norm preservation
     `∑ star(c) * c`, exact all-sector `ZMod 3` Gauss invariance, breaking of single-site freezing on
     non-singlet states, and exact `Δ(27)` relation `X Z = ω Z X` over `NinthLoc6` with zero float drift.
  6. **`Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_tier_c_zero_link_and_continuum_boundary`**:
     Direct bridge to `Vibe.DynamicalQECAndGaugeClosure.thm_dqg_k_ge_3_and_finite_density_bare_u_obstruction`
     and `Vibe.DynamicalGauge3D4DSU3.thm_g34_tier_c_continuum_su3_boundary`, establishing the sharp
     epistemic separation between 0-link bare `U` (`d_link = 1`, `ℤ_2^{216}` frozen, `η = 1/16`),
     minimal link-bearing `U_link` (`d_link ≥ 3`), and continuum infinite-dimensional `L^2(SU(3))`
     4D Yang-Mills scaling.

- **Tier B (Zero-Dependency Zero-PRNG Rust Engine):**
  `code/compute/physics/unified-link-bell-qca-rust/` (exact `i128` `ℤ[ζ_9][1/6]` link beat,
  dynamical flux-tube Bell/CHSH and Eberhard channeling along a geodesic electric string anchored
  between pinned static emitter-receiver Gauss charges `q_bg[src] = q_bg[dst] = +1` on a
  uniform-hopping `J = 1`, zero-site-potential `V(x) = 0` 2D multi-plaquette lattice contrasted
  against both `g^2 = 0` and the source-only receiver-free trapping control, plus non-Abelian `Q_8`
  and `Δ(27)` plaquette upgrades).
- **Tier C (Explicit Open Frontier):**
  Infinite-dimensional continuum `L^2(SU(3))` 4D Yang-Mills scaling, autonomous receiver-free
  flux-string formation without pinned static emitter-receiver anchor charges, and formal
  architectural adoption of link registers into the minimal base rule.
-/

set_option autoImplicit false

namespace Vibe
namespace UnifiedLinkBeatAndBellTransport

open scoped Matrix

/-! ## Section 1: `12 x 12` Covariant `GF(3)` Link-Bearing QCA Beat and Local Gauss Commutation -/

private def ulbLinkShiftUpInt (i j : Fin 3) : ℤ :=
  if i.val = (j.val + 1) % 3 then 1 else 0

private def ulbLinkShiftDnInt (i j : Fin 3) : ℤ :=
  if j.val = (i.val + 1) % 3 then 1 else 0

private def ulbMat4IntMul (A B : Fin 4 → Fin 4 → ℤ) (i j : Fin 4) : ℤ :=
  A i 0 * B 0 j + A i 1 * B 1 j + A i 2 * B 2 j + A i 3 * B 3 j

private def ulbMat12IntMul (A B : Fin 12 → Fin 12 → ℤ) (i j : Fin 12) : ℤ :=
  A i 0 * B 0 j + A i 1 * B 1 j + A i 2 * B 2 j + A i 3 * B 3 j +
  A i 4 * B 4 j + A i 5 * B 5 j + A i 6 * B 6 j + A i 7 * B 7 j +
  A i 8 * B 8 j + A i 9 * B 9 j + A i 10 * B 10 j + A i 11 * B 11 j

private def ulbMat12IntToC (A : Fin 12 → Fin 12 → ℤ) : Matrix (Fin 12) (Fin 12) ℂ :=
  Matrix.of fun i j => (A i j : ℂ)

private theorem ulb_sum_fin12_C (f : Fin 12 → ℂ) :
    (∑ k : Fin 12, f k) =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 + f 9 + f 10 + f 11 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + (f 8 + (f 9 + (f 10 + f 11)))))))))) = _
  ring

private theorem ulb_mat12_mul_lift (A B : Fin 12 → Fin 12 → ℤ) :
    ulbMat12IntToC A * ulbMat12IntToC B = ulbMat12IntToC (ulbMat12IntMul A B) := by
  ext i j
  rw [Matrix.mul_apply, ulb_sum_fin12_C]
  simp only [ulbMat12IntToC, ulbMat12IntMul, Matrix.of_apply, Int.cast_add, Int.cast_mul]

/-- Exact integer covariant hopping generator `K_cov = c_0^H c_1 ⊗ U_3^+ + c_1^H c_0 ⊗ U_3^-`
    on `Fin 12` (`idx = 3 * f + e`, `f : Fin 4` Jordan-Wigner Fock state, `e : Fin 3` `GF(3)` link). -/
def ulbKCovInt (a b : Fin 12) : ℤ :=
  ulbMat4IntMul (DynamicalFermionGaugeBinding.dfbFermionCDagInt 0)
      (DynamicalFermionGaugeBinding.dfbFermionCInt 1)
      ⟨a.val / 3, by omega⟩ ⟨b.val / 3, by omega⟩ *
    ulbLinkShiftUpInt ⟨a.val % 3, by omega⟩ ⟨b.val % 3, by omega⟩ +
  ulbMat4IntMul (DynamicalFermionGaugeBinding.dfbFermionCDagInt 1)
      (DynamicalFermionGaugeBinding.dfbFermionCInt 0)
      ⟨a.val / 3, by omega⟩ ⟨b.val / 3, by omega⟩ *
    ulbLinkShiftDnInt ⟨a.val % 3, by omega⟩ ⟨b.val % 3, by omega⟩

/-- Non-covariant bare-hop control generator `K_bare = (c_0^H c_1 + c_1^H c_0) ⊗ I_3` on `Fin 12`. -/
def ulbKBareInt (a b : Fin 12) : ℤ :=
  (ulbMat4IntMul (DynamicalFermionGaugeBinding.dfbFermionCDagInt 0)
      (DynamicalFermionGaugeBinding.dfbFermionCInt 1)
      ⟨a.val / 3, by omega⟩ ⟨b.val / 3, by omega⟩ +
   ulbMat4IntMul (DynamicalFermionGaugeBinding.dfbFermionCDagInt 1)
      (DynamicalFermionGaugeBinding.dfbFermionCInt 0)
      ⟨a.val / 3, by omega⟩ ⟨b.val / 3, by omega⟩) *
  (if a.val % 3 = b.val % 3 then 1 else 0)

/-- Complex `12 x 12` covariant hopping generator `K_cov`. -/
noncomputable def ulbKCov : Matrix (Fin 12) (Fin 12) ℂ :=
  ulbMat12IntToC ulbKCovInt

/-- Complex `12 x 12` non-covariant bare hopping control generator `K_bare`. -/
noncomputable def ulbKBare : Matrix (Fin 12) (Fin 12) ℂ :=
  ulbMat12IntToC ulbKBareInt

/-- Exact `Z_3` local Gauss-law eigenvalue at site `0`: `g_0(f, e) = (e - n_0) mod 3`. -/
def ulbGauss0DiagInt (a : Fin 12) : ℤ :=
  (((a.val % 3) + 3 - (a.val / 6)) % 3 : ℕ)

/-- Exact `Z_3` local Gauss-law eigenvalue at site `1`: `g_1(f, e) = (-e - n_1) mod 3`. -/
def ulbGauss1DiagInt (a : Fin 12) : ℤ :=
  (((3 - (a.val % 3)) + 3 - ((a.val / 3) % 2)) % 3 : ℕ)

/-- Complex `12 x 12` diagonal site-0 local Gauss-law operator `G_0`. -/
noncomputable def ulbGauss0 : Matrix (Fin 12) (Fin 12) ℂ :=
  Matrix.diagonal fun a : Fin 12 => (ulbGauss0DiagInt a : ℂ)

/-- Complex `12 x 12` diagonal site-1 local Gauss-law operator `G_1`. -/
noncomputable def ulbGauss1 : Matrix (Fin 12) (Fin 12) ℂ :=
  Matrix.diagonal fun a : Fin 12 => (ulbGauss1DiagInt a : ℂ)

/-- Site-0 `ℤ_2` occupation parity operator `P_0 = diag(1 - 2 n_0)` on `Fin 12`. -/
noncomputable def ulbSite0Parity : Matrix (Fin 12) (Fin 12) ℂ :=
  Matrix.diagonal fun a : Fin 12 => if a.val / 6 = 0 then (1 : ℂ) else -1

/-- Exact `GF(3)` electric flux energy `E^2(0) = 0`, `E^2(±1) = 1`. -/
def ulbElecSq (e : Fin 3) : ℝ :=
  if e.val = 0 then 0 else 1

/-- Exact unitary covariant hopping layer `U_hop_cov(θ) = exp(-i θ K_cov) = I + (cos θ - 1) K_cov^2 - i sin θ K_cov`. -/
noncomputable def ulbUHopCov (θ : ℝ) : Matrix (Fin 12) (Fin 12) ℂ :=
  (1 : Matrix (Fin 12) (Fin 12) ℂ) +
    (((Real.cos θ : ℂ) - 1) • (ulbKCov * ulbKCov)) -
    (Complex.I * (Real.sin θ : ℂ)) • ulbKCov

/-- Exact unitary non-covariant bare-hop control `U_bare(θ) = exp(-i θ K_bare)`. -/
noncomputable def ulbUBare (θ : ℝ) : Matrix (Fin 12) (Fin 12) ℂ :=
  (1 : Matrix (Fin 12) (Fin 12) ℂ) +
    (((Real.cos θ : ℂ) - 1) • (ulbKBare * ulbKBare)) -
    (Complex.I * (Real.sin θ : ℂ)) • ulbKBare

/-- Exact unitary electric-flux phase layer `U_elec(g^2) = diag(exp(-i (g^2 / 2) E^2))`. -/
noncomputable def ulbUElec (g_sq : ℝ) : Matrix (Fin 12) (Fin 12) ℂ :=
  Matrix.diagonal fun a : Fin 12 =>
    Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * ulbElecSq ⟨a.val % 3, by omega⟩)

/-- Unified 1-hop link-bearing covariant QCA beat `U_link(θ, g^2) = U_hop_cov(θ) * U_elec(g^2)`. -/
noncomputable def ulbULink (θ g_sq : ℝ) : Matrix (Fin 12) (Fin 12) ℂ :=
  ulbUHopCov θ * ulbUElec g_sq

private def ulbDiagIntMat (d : Fin 12 → ℤ) (a b : Fin 12) : ℤ :=
  if a = b then d a else 0

private theorem ulb_diag_eq_int (d : Fin 12 → ℤ) :
    Matrix.diagonal (fun a : Fin 12 => (d a : ℂ)) = ulbMat12IntToC (ulbDiagIntMat d) := by
  ext i j
  simp only [Matrix.diagonal, ulbMat12IntToC, ulbDiagIntMat, Matrix.of_apply]
  by_cases h : i = j
  · simp only [h, ↓reduceIte]
  · simp only [h, ↓reduceIte, Int.cast_zero]

private theorem ulb_kcov_sym_int : ∀ i j : Fin 12, ulbKCovInt j i = ulbKCovInt i j := by
  decide

private theorem ulb_kbare_sym_int : ∀ i j : Fin 12, ulbKBareInt j i = ulbKBareInt i j := by
  decide

private theorem ulb_kcov_cube_int :
    ∀ i j : Fin 12,
      ulbMat12IntMul (ulbMat12IntMul ulbKCovInt ulbKCovInt) ulbKCovInt i j = ulbKCovInt i j := by
  decide

private theorem ulb_kbare_cube_int :
    ∀ i j : Fin 12,
      ulbMat12IntMul (ulbMat12IntMul ulbKBareInt ulbKBareInt) ulbKBareInt i j = ulbKBareInt i j := by
  decide

private theorem ulb_kcov_comm_g0_int :
    ∀ i j : Fin 12,
      ulbMat12IntMul ulbKCovInt (ulbDiagIntMat ulbGauss0DiagInt) i j =
      ulbMat12IntMul (ulbDiagIntMat ulbGauss0DiagInt) ulbKCovInt i j := by
  decide

private theorem ulb_kcov_comm_g1_int :
    ∀ i j : Fin 12,
      ulbMat12IntMul ulbKCovInt (ulbDiagIntMat ulbGauss1DiagInt) i j =
      ulbMat12IntMul (ulbDiagIntMat ulbGauss1DiagInt) ulbKCovInt i j := by
  decide

private theorem ulb_kcov_herm : ulbKCovᴴ = ulbKCov := by
  ext i j
  simp only [Matrix.conjTranspose_apply, ulbKCov, ulbMat12IntToC, Matrix.of_apply,
    Complex.star_def, map_intCast, ulb_kcov_sym_int]

private theorem ulb_kbare_herm : ulbKBareᴴ = ulbKBare := by
  ext i j
  simp only [Matrix.conjTranspose_apply, ulbKBare, ulbMat12IntToC, Matrix.of_apply,
    Complex.star_def, map_intCast, ulb_kbare_sym_int]

private theorem ulb_kcov_cube : ulbKCov * ulbKCov * ulbKCov = ulbKCov := by
  change ulbMat12IntToC ulbKCovInt * ulbMat12IntToC ulbKCovInt * ulbMat12IntToC ulbKCovInt =
    ulbMat12IntToC ulbKCovInt
  rw [ulb_mat12_mul_lift, ulb_mat12_mul_lift]
  ext i j
  simp only [ulbMat12IntToC, Matrix.of_apply, ulb_kcov_cube_int]

private theorem ulb_kbare_cube : ulbKBare * ulbKBare * ulbKBare = ulbKBare := by
  change ulbMat12IntToC ulbKBareInt * ulbMat12IntToC ulbKBareInt * ulbMat12IntToC ulbKBareInt =
    ulbMat12IntToC ulbKBareInt
  rw [ulb_mat12_mul_lift, ulb_mat12_mul_lift]
  ext i j
  simp only [ulbMat12IntToC, Matrix.of_apply, ulb_kbare_cube_int]

private theorem ulb_exp_unitary_of_herm_cube (K : Matrix (Fin 12) (Fin 12) ℂ)
    (hH : Kᴴ = K) (hCube : K * K * K = K) (θ : ℝ) :
    let U : Matrix (Fin 12) (Fin 12) ℂ :=
      1 + (((Real.cos θ : ℂ) - 1) • (K * K)) - (Complex.I * (Real.sin θ : ℂ)) • K
    Uᴴ * U = 1 ∧ U * Uᴴ = 1 := by
  intro U
  have hK4 : (K * K) * (K * K) = K * K := by
    calc (K * K) * (K * K) = (K * K * K) * K := by simp only [Matrix.mul_assoc]
      _ = K * K := by rw [hCube]
  have hK2K : (K * K) * K = K := hCube
  have hKK2 : K * (K * K) = K := by
    rw [← Matrix.mul_assoc, hCube]
  have hTrig : (Real.cos θ : ℂ) * (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * (Real.sin θ : ℂ) = 1 := by
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add]
    have hR : Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ = 1 := by
      have h := Real.sin_sq_add_cos_sq θ
      nlinarith
    rw [hR, Complex.ofReal_one]
  have hUdag :
      Uᴴ = 1 + (((Real.cos θ : ℂ) - 1) • (K * K)) + (Complex.I * (Real.sin θ : ℂ)) • K := by
    simp only [U, Matrix.conjTranspose_sub, Matrix.conjTranspose_add, Matrix.conjTranspose_one,
      Matrix.conjTranspose_smul, Matrix.conjTranspose_mul, hH]
    have hStarC : star ((Real.cos θ : ℂ) - 1) = (Real.cos θ : ℂ) - 1 := by
      rw [star_sub, star_one, Complex.star_def, Complex.conj_ofReal]
    have hStarS : star (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ)) := by
      rw [star_mul, Complex.star_def, Complex.conj_ofReal, Complex.conj_I]
      ring
    rw [hStarC, hStarS, neg_smul, sub_neg_eq_add]
  have hLeft : Uᴴ * U = 1 := by
    rw [hUdag]
    dsimp only [U]
    simp only [add_mul, mul_add, sub_mul, mul_sub, Matrix.one_mul, Matrix.mul_one,
      Matrix.smul_mul, Matrix.mul_smul, smul_smul, hK4, hK2K, hKK2]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    have hI2 : Complex.I * Complex.I = -1 := Complex.I_mul_I
    linear_combination
      ((K * K) i j) * (hTrig - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
  have hRight : U * Uᴴ = 1 := by
    rw [hUdag]
    dsimp only [U]
    simp only [add_mul, mul_add, sub_mul, mul_sub, Matrix.one_mul, Matrix.mul_one,
      Matrix.smul_mul, Matrix.mul_smul, smul_smul, hK4, hK2K, hKK2]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    have hI2 : Complex.I * Complex.I = -1 := Complex.I_mul_I
    linear_combination
      ((K * K) i j) * (hTrig - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
  exact ⟨hLeft, hRight⟩

private theorem ulb_diag_conjTranspose {n : ℕ} (d : Fin n → ℂ) :
    (Matrix.diagonal d)ᴴ = Matrix.diagonal (fun i => star (d i)) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, Matrix.diagonal_apply]
  by_cases h : i = j
  · simp only [h, ↓reduceIte]
  · have h' : j ≠ i := Ne.symm h
    simp only [h, h', ↓reduceIte, star_zero]

private theorem ulb_uelec_unitary (g_sq : ℝ) :
    (ulbUElec g_sq)ᴴ * ulbUElec g_sq = 1 ∧ ulbUElec g_sq * (ulbUElec g_sq)ᴴ = 1 := by
  constructor
  · unfold ulbUElec
    rw [ulb_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 :
        (fun a : Fin 12 =>
          star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * ulbElecSq ⟨a.val % 3, by omega⟩)) *
          Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * ulbElecSq ⟨a.val % 3, by omega⟩)) =
        fun _ => (1 : ℂ) := by
      funext a
      rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj_mul]
    rw [h1, Matrix.diagonal_one]
  · unfold ulbUElec
    rw [ulb_diag_conjTranspose, Matrix.diagonal_mul_diagonal]
    have h1 :
        (fun a : Fin 12 =>
          Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * ulbElecSq ⟨a.val % 3, by omega⟩) *
          star (Vibe.Base.RealAnalysis.phaseC (-(g_sq / 2) * ulbElecSq ⟨a.val % 3, by omega⟩))) =
        fun _ => (1 : ℂ) := by
      funext a
      rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_mul_conj]
    rw [h1, Matrix.diagonal_one]

private theorem ulb_kcov_comm_g0 : ulbKCov * ulbGauss0 = ulbGauss0 * ulbKCov := by
  unfold ulbKCov ulbGauss0
  rw [ulb_diag_eq_int ulbGauss0DiagInt, ulb_mat12_mul_lift, ulb_mat12_mul_lift]
  ext i j
  simp only [ulbMat12IntToC, Matrix.of_apply, ulb_kcov_comm_g0_int]

private theorem ulb_kcov_comm_g1 : ulbKCov * ulbGauss1 = ulbGauss1 * ulbKCov := by
  unfold ulbKCov ulbGauss1
  rw [ulb_diag_eq_int ulbGauss1DiagInt, ulb_mat12_mul_lift, ulb_mat12_mul_lift]
  ext i j
  simp only [ulbMat12IntToC, Matrix.of_apply, ulb_kcov_comm_g1_int]

private theorem ulb_uhop_comm_of_k_comm (G : Matrix (Fin 12) (Fin 12) ℂ)
    (hK : ulbKCov * G = G * ulbKCov) (θ : ℝ) :
    ulbUHopCov θ * G = G * ulbUHopCov θ := by
  have hK2 : (ulbKCov * ulbKCov) * G = G * (ulbKCov * ulbKCov) := by
    calc (ulbKCov * ulbKCov) * G = ulbKCov * (ulbKCov * G) := by simp only [Matrix.mul_assoc]
      _ = ulbKCov * (G * ulbKCov) := by rw [hK]
      _ = (ulbKCov * G) * ulbKCov := by simp only [Matrix.mul_assoc]
      _ = (G * ulbKCov) * ulbKCov := by rw [hK]
      _ = G * (ulbKCov * ulbKCov) := by simp only [Matrix.mul_assoc]
  unfold ulbUHopCov
  simp only [sub_mul, add_mul, mul_sub, mul_add, Matrix.one_mul, Matrix.mul_one,
    Matrix.smul_mul, Matrix.mul_smul, hK, hK2]

private theorem ulb_diag_comm {n : ℕ} (d₁ d₂ : Fin n → ℂ) :
    Matrix.diagonal d₁ * Matrix.diagonal d₂ = Matrix.diagonal d₂ * Matrix.diagonal d₁ := by
  rw [Matrix.diagonal_mul_diagonal, Matrix.diagonal_mul_diagonal]
  congr 1
  funext i
  exact mul_comm (d₁ i) (d₂ i)

private theorem ulb_kcov_entry_73 : ulbKCov ⟨7, by decide⟩ ⟨3, by decide⟩ = 1 := by
  have h : ulbKCovInt ⟨7, by decide⟩ ⟨3, by decide⟩ = 1 := by decide
  unfold ulbKCov ulbMat12IntToC
  rw [Matrix.of_apply, h, Int.cast_one]

private theorem ulb_kcov_sq_entry_73 : (ulbKCov * ulbKCov) ⟨7, by decide⟩ ⟨3, by decide⟩ = 0 := by
  change (ulbMat12IntToC ulbKCovInt * ulbMat12IntToC ulbKCovInt) ⟨7, by decide⟩ ⟨3, by decide⟩ = 0
  rw [ulb_mat12_mul_lift]
  have h : ulbMat12IntMul ulbKCovInt ulbKCovInt ⟨7, by decide⟩ ⟨3, by decide⟩ = 0 := by decide
  unfold ulbMat12IntToC
  rw [Matrix.of_apply, h, Int.cast_zero]

private theorem ulb_kcov_entry_84 : ulbKCov ⟨8, by decide⟩ ⟨4, by decide⟩ = 1 := by
  have h : ulbKCovInt ⟨8, by decide⟩ ⟨4, by decide⟩ = 1 := by decide
  unfold ulbKCov ulbMat12IntToC
  rw [Matrix.of_apply, h, Int.cast_one]

private theorem ulb_kcov_sq_entry_84 : (ulbKCov * ulbKCov) ⟨8, by decide⟩ ⟨4, by decide⟩ = 0 := by
  change (ulbMat12IntToC ulbKCovInt * ulbMat12IntToC ulbKCovInt) ⟨8, by decide⟩ ⟨4, by decide⟩ = 0
  rw [ulb_mat12_mul_lift]
  have h : ulbMat12IntMul ulbKCovInt ulbKCovInt ⟨8, by decide⟩ ⟨4, by decide⟩ = 0 := by decide
  unfold ulbMat12IntToC
  rw [Matrix.of_apply, h, Int.cast_zero]

private theorem ulb_kbare_entry_63 : ulbKBare ⟨6, by decide⟩ ⟨3, by decide⟩ = 1 := by
  have h : ulbKBareInt ⟨6, by decide⟩ ⟨3, by decide⟩ = 1 := by decide
  unfold ulbKBare ulbMat12IntToC
  rw [Matrix.of_apply, h, Int.cast_one]

private theorem ulb_kbare_sq_entry_63 : (ulbKBare * ulbKBare) ⟨6, by decide⟩ ⟨3, by decide⟩ = 0 := by
  change (ulbMat12IntToC ulbKBareInt * ulbMat12IntToC ulbKBareInt) ⟨6, by decide⟩ ⟨3, by decide⟩ = 0
  rw [ulb_mat12_mul_lift]
  have h : ulbMat12IntMul ulbKBareInt ulbKBareInt ⟨6, by decide⟩ ⟨3, by decide⟩ = 0 := by decide
  unfold ulbMat12IntToC
  rw [Matrix.of_apply, h, Int.cast_zero]

/-- Headline Theorem 1 (Unified `12 x 12` Link-Bearing QCA Beat Unitarity, Full-Space Local Gauss
    Commutation Including Non-Singlet Sectors, Bare-Hop Control Violation, and Parity-Freeze Break):
    1. Exact unitarity (`U_linkᴴ * U_link = 1`, `U_link * U_linkᴴ = 1`, and Mathlib
       `Matrix.unitaryGroup` membership) for ALL `θ, g_sq : ℝ`.
    2. Exact local Gauss-law commutation `[U_link(θ, g_sq), G_0] = 0` and
       `[U_link(θ, g_sq), G_1] = 0` (with zero commutator Frobenius norm) across the ENTIRE
       `12`-dimensional Hilbert space, including explicit non-singlet sectors `G_0 4 4 = 1 ≠ 0`
       and `G_0 5 5 = 2 ≠ 0`.
    3. Explicit non-covariant bare-hop negative control `U_bare(θ)` strictly violating BOTH
       `[U_bare(θ), G_0] ≠ 0` and `[U_bare(θ), G_1] ≠ 0` whenever `sin θ ≠ 0`.
    4. Exact decoupled bare reduction `U_link(0, 0) = 1` preserving 0-link site parity `P_0` at
       `θ = 0`, while turning on covariant hopping (`sin θ ≠ 0`) breaks `P_0` freezing
       (`[U_link(θ, g_sq), P_0] ≠ 0`) with strictly positive hopping probability `sin^2 θ > 0` in
       BOTH singlet (`3 → 7`) and non-singlet (`4 → 8`, `G_0 = 1`) sectors. -/
theorem thm_ulb_link_beat_unitarity_and_local_gauss :
    (∀ θ g_sq : ℝ,
      (ulbULink θ g_sq)ᴴ * ulbULink θ g_sq = 1 ∧
      ulbULink θ g_sq * (ulbULink θ g_sq)ᴴ = 1 ∧
      ulbULink θ g_sq ∈ Matrix.unitaryGroup (Fin 12) ℂ) ∧
    (∀ θ g_sq : ℝ,
      ulbULink θ g_sq * ulbGauss0 = ulbGauss0 * ulbULink θ g_sq ∧
      ulbULink θ g_sq * ulbGauss1 = ulbGauss1 * ulbULink θ g_sq ∧
      Vibe.Base.LA.frobSqC (ulbULink θ g_sq * ulbGauss0 - ulbGauss0 * ulbULink θ g_sq) = 0 ∧
      ulbGauss0 ⟨4, by decide⟩ ⟨4, by decide⟩ = 1 ∧
      ulbGauss0 ⟨5, by decide⟩ ⟨5, by decide⟩ = 2) ∧
    (∀ θ : ℝ, Real.sin θ ≠ 0 →
      (ulbUBare θ)ᴴ * ulbUBare θ = 1 ∧
      ulbUBare θ * ulbGauss0 ≠ ulbGauss0 * ulbUBare θ ∧
      ulbUBare θ * ulbGauss1 ≠ ulbGauss1 * ulbUBare θ ∧
      0 < Vibe.Base.LA.frobSqC (ulbUBare θ * ulbGauss0 - ulbGauss0 * ulbUBare θ)) ∧
    (ulbULink 0 0 = 1 ∧
      (∀ g_sq : ℝ, ulbULink 0 g_sq * ulbSite0Parity = ulbSite0Parity * ulbULink 0 g_sq) ∧
      (∀ θ g_sq : ℝ, Real.sin θ ≠ 0 →
        ulbULink θ g_sq * ulbSite0Parity ≠ ulbSite0Parity * ulbULink θ g_sq ∧
        Complex.normSq (ulbULink θ g_sq ⟨7, by decide⟩ ⟨3, by decide⟩) = Real.sin θ ^ 2 ∧
        Complex.normSq (ulbULink θ g_sq ⟨8, by decide⟩ ⟨4, by decide⟩) = Real.sin θ ^ 2 ∧
        0 < Complex.normSq (ulbULink θ g_sq ⟨8, by decide⟩ ⟨4, by decide⟩))) := by
  have hHopUnit : ∀ θ : ℝ,
      (ulbUHopCov θ)ᴴ * ulbUHopCov θ = 1 ∧ ulbUHopCov θ * (ulbUHopCov θ)ᴴ = 1 :=
    fun θ => ulb_exp_unitary_of_herm_cube ulbKCov ulb_kcov_herm ulb_kcov_cube θ
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro θ g_sq
    have hL : (ulbULink θ g_sq)ᴴ * ulbULink θ g_sq = 1 := by
      unfold ulbULink
      rw [Matrix.conjTranspose_mul]
      calc (ulbUElec g_sq)ᴴ * (ulbUHopCov θ)ᴴ * (ulbUHopCov θ * ulbUElec g_sq)
          = (ulbUElec g_sq)ᴴ * ((ulbUHopCov θ)ᴴ * ulbUHopCov θ) * ulbUElec g_sq := by
              simp only [Matrix.mul_assoc]
        _ = (ulbUElec g_sq)ᴴ * 1 * ulbUElec g_sq := by rw [(hHopUnit θ).1]
        _ = (ulbUElec g_sq)ᴴ * ulbUElec g_sq := by rw [Matrix.mul_one]
        _ = 1 := (ulb_uelec_unitary g_sq).1
    have hR : ulbULink θ g_sq * (ulbULink θ g_sq)ᴴ = 1 := by
      unfold ulbULink
      rw [Matrix.conjTranspose_mul]
      calc ulbUHopCov θ * ulbUElec g_sq * ((ulbUElec g_sq)ᴴ * (ulbUHopCov θ)ᴴ)
          = ulbUHopCov θ * (ulbUElec g_sq * (ulbUElec g_sq)ᴴ) * (ulbUHopCov θ)ᴴ := by
              simp only [Matrix.mul_assoc]
        _ = ulbUHopCov θ * 1 * (ulbUHopCov θ)ᴴ := by rw [(ulb_uelec_unitary g_sq).2]
        _ = ulbUHopCov θ * (ulbUHopCov θ)ᴴ := by rw [Matrix.mul_one]
        _ = 1 := (hHopUnit θ).2
    exact ⟨hL, hR, Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul _ hL⟩
  · intro θ g_sq
    have hC0 : ulbULink θ g_sq * ulbGauss0 = ulbGauss0 * ulbULink θ g_sq := by
      unfold ulbULink
      calc ulbUHopCov θ * ulbUElec g_sq * ulbGauss0
          = ulbUHopCov θ * (ulbUElec g_sq * ulbGauss0) := by simp only [Matrix.mul_assoc]
        _ = ulbUHopCov θ * (ulbGauss0 * ulbUElec g_sq) := by
              rw [ulbUElec, ulbGauss0, ulb_diag_comm]
        _ = (ulbUHopCov θ * ulbGauss0) * ulbUElec g_sq := by simp only [Matrix.mul_assoc]
        _ = (ulbGauss0 * ulbUHopCov θ) * ulbUElec g_sq := by
              rw [ulb_uhop_comm_of_k_comm ulbGauss0 ulb_kcov_comm_g0 θ]
        _ = ulbGauss0 * (ulbUHopCov θ * ulbUElec g_sq) := by simp only [Matrix.mul_assoc]
    have hC1 : ulbULink θ g_sq * ulbGauss1 = ulbGauss1 * ulbULink θ g_sq := by
      unfold ulbULink
      calc ulbUHopCov θ * ulbUElec g_sq * ulbGauss1
          = ulbUHopCov θ * (ulbUElec g_sq * ulbGauss1) := by simp only [Matrix.mul_assoc]
        _ = ulbUHopCov θ * (ulbGauss1 * ulbUElec g_sq) := by
              rw [ulbUElec, ulbGauss1, ulb_diag_comm]
        _ = (ulbUHopCov θ * ulbGauss1) * ulbUElec g_sq := by simp only [Matrix.mul_assoc]
        _ = (ulbGauss1 * ulbUHopCov θ) * ulbUElec g_sq := by
              rw [ulb_uhop_comm_of_k_comm ulbGauss1 ulb_kcov_comm_g1 θ]
        _ = ulbGauss1 * (ulbUHopCov θ * ulbUElec g_sq) := by simp only [Matrix.mul_assoc]
    have hG4 : ulbGauss0 ⟨4, by decide⟩ ⟨4, by decide⟩ = 1 := by
      have h : ulbGauss0DiagInt ⟨4, by decide⟩ = 1 := by decide
      unfold ulbGauss0
      rw [Matrix.diagonal_apply]
      simp only [↓reduceIte, h, Int.cast_one]
    have hG5 : ulbGauss0 ⟨5, by decide⟩ ⟨5, by decide⟩ = 2 := by
      have h : ulbGauss0DiagInt ⟨5, by decide⟩ = 2 := by decide
      unfold ulbGauss0
      rw [Matrix.diagonal_apply]
      simp only [↓reduceIte, h, Int.cast_ofNat]
    refine ⟨hC0, hC1, ?_, hG4, hG5⟩
    rw [sub_eq_zero.mpr hC0]
    exact Vibe.Base.LA.frobSqC_zero
  · intro θ hSin
    have hBareUnit : (ulbUBare θ)ᴴ * ulbUBare θ = 1 :=
      (ulb_exp_unitary_of_herm_cube ulbKBare ulb_kbare_herm ulb_kbare_cube θ).1
    have hBare63 : ulbUBare θ ⟨6, by decide⟩ ⟨3, by decide⟩ = -(Complex.I * (Real.sin θ : ℂ)) := by
      unfold ulbUBare
      simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
        Matrix.one_apply, ulb_kbare_entry_63, ulb_kbare_sq_entry_63]
      have hNe : (⟨6, by decide⟩ : Fin 12) ≠ ⟨3, by decide⟩ := by decide
      simp only [hNe, ↓reduceIte, mul_zero, add_zero, zero_sub, mul_one]
    have hNe0 : ulbUBare θ * ulbGauss0 ≠ ulbGauss0 * ulbUBare θ := by
      intro hEq
      have h63 := congrArg (fun M : Matrix (Fin 12) (Fin 12) ℂ => M ⟨6, by decide⟩ ⟨3, by decide⟩) hEq
      unfold ulbGauss0 at h63
      rw [Matrix.mul_diagonal, Matrix.diagonal_mul] at h63
      have hG0_3 : ulbGauss0DiagInt ⟨3, by decide⟩ = 0 := by decide
      have hG0_6 : ulbGauss0DiagInt ⟨6, by decide⟩ = 2 := by decide
      rw [hBare63, hG0_3, hG0_6, Int.cast_zero, Int.cast_ofNat] at h63
      have hZ : (Real.sin θ : ℂ) = 0 := by
        have hMul : (2 : ℂ) * (Real.sin θ : ℂ) = 0 := by
          linear_combination (-Complex.I) * h63 + (2 : ℂ) * (Real.sin θ : ℂ) * Complex.I_mul_I
        exact (mul_eq_zero.mp hMul).resolve_left (by norm_num)
      exact hSin (Complex.ofReal_eq_zero.mp hZ)
    have hNe1 : ulbUBare θ * ulbGauss1 ≠ ulbGauss1 * ulbUBare θ := by
      intro hEq
      have h63 := congrArg (fun M : Matrix (Fin 12) (Fin 12) ℂ => M ⟨6, by decide⟩ ⟨3, by decide⟩) hEq
      unfold ulbGauss1 at h63
      rw [Matrix.mul_diagonal, Matrix.diagonal_mul] at h63
      have hG1_3 : ulbGauss1DiagInt ⟨3, by decide⟩ = 2 := by decide
      have hG1_6 : ulbGauss1DiagInt ⟨6, by decide⟩ = 0 := by decide
      rw [hBare63, hG1_3, hG1_6, Int.cast_zero, Int.cast_ofNat] at h63
      have hZ : (Real.sin θ : ℂ) = 0 := by
        have hMul : (2 : ℂ) * (Real.sin θ : ℂ) = 0 := by
          linear_combination Complex.I * h63 + (2 : ℂ) * (Real.sin θ : ℂ) * Complex.I_mul_I
        exact (mul_eq_zero.mp hMul).resolve_left (by norm_num)
      exact hSin (Complex.ofReal_eq_zero.mp hZ)
    have hFrobPos : 0 < Vibe.Base.LA.frobSqC (ulbUBare θ * ulbGauss0 - ulbGauss0 * ulbUBare θ) := by
      have hGe := Vibe.Base.LA.frobSqC_nonneg (ulbUBare θ * ulbGauss0 - ulbGauss0 * ulbUBare θ)
      have hNeZ : Vibe.Base.LA.frobSqC (ulbUBare θ * ulbGauss0 - ulbGauss0 * ulbUBare θ) ≠ 0 := by
        intro hZ
        exact hNe0 (sub_eq_zero.mp ((Vibe.Base.LA.frobSqC_eq_zero_iff _).mp hZ))
      exact lt_of_le_of_ne hGe (Ne.symm hNeZ)
    exact ⟨hBareUnit, hNe0, hNe1, hFrobPos⟩
  · have hHopZero : ulbUHopCov 0 = 1 := by
      unfold ulbUHopCov
      simp
    have hElecZero : ulbUElec 0 = 1 := by
      unfold ulbUElec
      have h1 :
          (fun a : Fin 12 =>
            Vibe.Base.RealAnalysis.phaseC (-(0 / 2 : ℝ) * ulbElecSq ⟨a.val % 3, by omega⟩)) =
          fun _ => (1 : ℂ) := by
        funext a
        have hz : -(0 / 2 : ℝ) * ulbElecSq ⟨a.val % 3, by omega⟩ = 0 := by ring
        rw [hz, Vibe.Base.RealAnalysis.phaseC_zero]
      rw [h1, Matrix.diagonal_one]
    have hLink00 : ulbULink 0 0 = 1 := by
      unfold ulbULink
      rw [hHopZero, hElecZero, Matrix.one_mul]
    have hFrozen : ∀ g_sq : ℝ,
        ulbULink 0 g_sq * ulbSite0Parity = ulbSite0Parity * ulbULink 0 g_sq := by
      intro g_sq
      unfold ulbULink
      rw [hHopZero, Matrix.one_mul, ulbUElec, ulbSite0Parity, ulb_diag_comm]
    refine ⟨hLink00, hFrozen, ?_⟩
    intro θ g_sq hSin
    have hHop73 : ulbUHopCov θ ⟨7, by decide⟩ ⟨3, by decide⟩ = -(Complex.I * (Real.sin θ : ℂ)) := by
      unfold ulbUHopCov
      simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
        Matrix.one_apply, ulb_kcov_entry_73, ulb_kcov_sq_entry_73]
      have hNe : (⟨7, by decide⟩ : Fin 12) ≠ ⟨3, by decide⟩ := by decide
      simp only [hNe, ↓reduceIte, mul_zero, add_zero, zero_sub, mul_one]
    have hHop84 : ulbUHopCov θ ⟨8, by decide⟩ ⟨4, by decide⟩ = -(Complex.I * (Real.sin θ : ℂ)) := by
      unfold ulbUHopCov
      simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
        Matrix.one_apply, ulb_kcov_entry_84, ulb_kcov_sq_entry_84]
      have hNe : (⟨8, by decide⟩ : Fin 12) ≠ ⟨4, by decide⟩ := by decide
      simp only [hNe, ↓reduceIte, mul_zero, add_zero, zero_sub, mul_one]
    have hEntry73 :
        ulbULink θ g_sq ⟨7, by decide⟩ ⟨3, by decide⟩ =
          -(Complex.I * (Real.sin θ : ℂ)) *
            Vibe.Base.RealAnalysis.phaseC
              (-(g_sq / 2) * ulbElecSq ⟨(⟨3, by decide⟩ : Fin 12).val % 3, by omega⟩) := by
      unfold ulbULink ulbUElec
      rw [Matrix.mul_diagonal, hHop73]
    have hEntry84 :
        ulbULink θ g_sq ⟨8, by decide⟩ ⟨4, by decide⟩ =
          -(Complex.I * (Real.sin θ : ℂ)) *
            Vibe.Base.RealAnalysis.phaseC
              (-(g_sq / 2) * ulbElecSq ⟨(⟨4, by decide⟩ : Fin 12).val % 3, by omega⟩) := by
      unfold ulbULink ulbUElec
      rw [Matrix.mul_diagonal, hHop84]
    have hNormSin : Complex.normSq (-(Complex.I * (Real.sin θ : ℂ))) = Real.sin θ ^ 2 := by
      rw [Complex.normSq_neg, Complex.normSq_mul, Complex.normSq_I, one_mul,
        Complex.normSq_ofReal]
      ring
    have hN73 : Complex.normSq (ulbULink θ g_sq ⟨7, by decide⟩ ⟨3, by decide⟩) = Real.sin θ ^ 2 := by
      rw [hEntry73, Complex.normSq_mul, hNormSin, Vibe.Base.RealAnalysis.phaseC_normSq, mul_one]
    have hN84 : Complex.normSq (ulbULink θ g_sq ⟨8, by decide⟩ ⟨4, by decide⟩) = Real.sin θ ^ 2 := by
      rw [hEntry84, Complex.normSq_mul, hNormSin, Vibe.Base.RealAnalysis.phaseC_normSq, mul_one]
    have hN84Pos : 0 < Complex.normSq (ulbULink θ g_sq ⟨8, by decide⟩ ⟨4, by decide⟩) := by
      rw [hN84]
      exact sq_pos_of_ne_zero hSin
    have hBreakP : ulbULink θ g_sq * ulbSite0Parity ≠ ulbSite0Parity * ulbULink θ g_sq := by
      intro hEq
      have h84 := congrArg (fun M : Matrix (Fin 12) (Fin 12) ℂ => M ⟨8, by decide⟩ ⟨4, by decide⟩) hEq
      unfold ulbSite0Parity at h84
      rw [Matrix.mul_diagonal, Matrix.diagonal_mul] at h84
      have h4div : (⟨4, by decide⟩ : Fin 12).val / 6 = 0 := by decide
      have h8div : (⟨8, by decide⟩ : Fin 12).val / 6 ≠ 0 := by decide
      simp only [h4div, h8div, ↓reduceIte, mul_one, neg_one_mul] at h84
      have hZ : ulbULink θ g_sq ⟨8, by decide⟩ ⟨4, by decide⟩ = 0 := by
        have h2 : (2 : ℂ) * ulbULink θ g_sq ⟨8, by decide⟩ ⟨4, by decide⟩ = 0 := by
          linear_combination h84
        exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
      rw [hZ, Complex.normSq_zero] at hN84Pos
      exact lt_irrefl 0 hN84Pos
    exact ⟨hBreakP, hN73, hN84, hN84Pos⟩

/-! ## Section 2: 3-Path Branching Junction Dynamical Flux-Tube Channeling & Schur `PosDef` Bound -/

/-- Exact `3 x 3` symmetric branching-junction Hamiltonian `H_junc(J, ΔE)` coupling `|main⟩` (`0`)
    to two transverse vacuum branches `|side_1⟩` (`1`) and `|side_2⟩` (`2`) penalized purely by
    dynamical electric-flux excitation energy `ΔE = (g^2 / 2) C_2` (zero static potential). -/
def ulbJuncH (J ΔE : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => J
    | 1, 0 => J
    | 0, 2 => J
    | 2, 0 => J
    | 1, 1 => ΔE
    | 2, 2 => ΔE
    | _, _ => 0

/-- Exact symmetric 4-port isotropic branching junction at `g^2 = 0` (`ΔE = 0`) coupling `|in⟩` (`0`)
    uniformly to `|out⟩` (`1`), `|side_1⟩` (`2`), and `|side_2⟩` (`3`). -/
def ulbIso4H (J : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => J
    | 1, 0 => J
    | 0, 2 => J
    | 2, 0 => J
    | 0, 3 => J
    | 3, 0 => J
    | _, _ => 0

/-- Exact unnormalized main-branch amplitude `R(J, ΔE) = (ΔE + √(ΔE^2 + 8 J^2)) / 2`. -/
noncomputable def ulbJuncR (J ΔE : ℝ) : ℝ :=
  (ΔE + Real.sqrt (ΔE ^ 2 + 8 * J ^ 2)) / 2

/-- Exact ground eigenvalue `λ_-(J, ΔE) = (ΔE - √(ΔE^2 + 8 J^2)) / 2` of `ulbJuncH J ΔE`. -/
noncomputable def ulbJuncLamMin (J ΔE : ℝ) : ℝ :=
  (ΔE - Real.sqrt (ΔE ^ 2 + 8 * J ^ 2)) / 2

/-- Exact unnormalized ground eigenvector `(R(J, ΔE), -J, -J)` of `ulbJuncH J ΔE`. -/
noncomputable def ulbJuncGroundVec (J ΔE : ℝ) (i : Fin 3) : ℝ :=
  match i.val with
  | 0 => ulbJuncR J ΔE
  | _ => -J

/-- Exact normalized per-side transverse leakage probability `|a_side|^2 = J^2 / (R^2 + 2 J^2)`. -/
noncomputable def ulbJuncSideProb (J ΔE : ℝ) : ℝ :=
  J ^ 2 / (ulbJuncR J ΔE ^ 2 + 2 * J ^ 2)

/-- Exact ground eigenvector `(√3, -1, -1, -1)` of the unconfined symmetric 4-port junction `ulbIso4H J`. -/
noncomputable def ulbIso4GroundVec (i : Fin 4) : ℝ :=
  match i.val with
  | 0 => Real.sqrt 3
  | _ => -1

private theorem ulb_junc_shift_herm (J ΔE shift : ℝ) :
    (ulbJuncH J ΔE + shift • (1 : Matrix (Fin 3) (Fin 3) ℝ)).IsHermitian := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [ulbJuncH]

/-- Headline Theorem 2 (3-Path Dynamical Flux-Tube Channeling, Sylvester `Matrix.PosDef` Schur
    Floor, Strict `O((J / ΔE)^2)` Transverse Leakage Bound, and Unconfined `g^2 = 0` Control):
    For every hopping `J > 0` and dynamical electric flux gap `ΔE > 0` (zero pre-carved waveguide):
    1. Exact ground eigenpair `H_junc *ᵥ v_- = λ_- • v_-` with `‖v_-‖^2 = R^2 + 2 J^2 > 0` and
       exact per-side transverse probability `|a_side|^2 = ulbJuncSideProb J ΔE`.
    2. Genuine Mathlib `Matrix.PosDef` certification via `Vibe.Base.MathlibBridges.posDef_fin3_sylvester`:
       `H_junc(J, ΔE) + (2 J^2 / ΔE) I_3` is strictly positive definite, proving the exact
       Schur-complement spectral floor `-(2 J^2 / ΔE) < λ_- < 0`.
    3. Strict transverse leakage suppression:
       `ulbJuncSideProb J ΔE ≤ J^2 / (ΔE^2 + 4 J^2) < J^2 / (ΔE^2 + J^2) < (J / ΔE)^2`.
    4. Strict monotone suppression with increasing gap `ΔE` (and increasing gauge coupling `g^2`
       under `ΔE = (g^2 / 2) C_2` for any Casimir `C_2 > 0`).
    5. Exact unconfined negative control `g^2 = 0` (`ΔE = 0`): on the 3-path junction
       `ulbJuncSideProb J 0 = 1/4` (`50%` total transverse leakage), and on the symmetric 4-port
       junction `ulbIso4H J` the ground eigenstate `(√3, -1, -1, -1)` branches identically across
       all 3 open exit ports (`1/3` of total exit probability on each port). -/
theorem thm_ulb_dynamical_flux_channeling_schur_bound :
    (∀ J ΔE : ℝ, 0 < J → 0 < ΔE →
      ulbJuncH J ΔE *ᵥ ulbJuncGroundVec J ΔE = ulbJuncLamMin J ΔE • ulbJuncGroundVec J ΔE ∧
      0 < ulbJuncGroundVec J ΔE ⬝ᵥ ulbJuncGroundVec J ΔE ∧
      (ulbJuncGroundVec J ΔE 1) ^ 2 / (ulbJuncGroundVec J ΔE ⬝ᵥ ulbJuncGroundVec J ΔE) =
        ulbJuncSideProb J ΔE ∧
      (ulbJuncH J ΔE + (2 * J ^ 2 / ΔE) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosDef ∧
      -(2 * J ^ 2 / ΔE) < ulbJuncLamMin J ΔE ∧
      ulbJuncLamMin J ΔE < 0) ∧
    (∀ J ΔE : ℝ, 0 < J → 0 < ΔE →
      ulbJuncSideProb J ΔE ≤ J ^ 2 / (ΔE ^ 2 + 4 * J ^ 2) ∧
      ulbJuncSideProb J ΔE < J ^ 2 / (ΔE ^ 2 + J ^ 2) ∧
      ulbJuncSideProb J ΔE < (J / ΔE) ^ 2) ∧
    (∀ J ΔE₁ ΔE₂ : ℝ, 0 < J → 0 ≤ ΔE₁ → ΔE₁ < ΔE₂ →
      ulbJuncSideProb J ΔE₂ < ulbJuncSideProb J ΔE₁) ∧
    (∀ J C₂ g₁ g₂ : ℝ, 0 < J → 0 < C₂ → 0 ≤ g₁ → g₁ < g₂ →
      ulbJuncSideProb J ((g₂ / 2) * C₂) < ulbJuncSideProb J ((g₁ / 2) * C₂)) ∧
    (∀ J : ℝ, 0 < J →
      ulbJuncSideProb J 0 = 1 / 4 ∧
      ulbIso4H J *ᵥ ulbIso4GroundVec = (-Real.sqrt 3 * J) • ulbIso4GroundVec ∧
      ulbIso4GroundVec ⬝ᵥ ulbIso4GroundVec = 6 ∧
      (ulbIso4GroundVec 1) ^ 2 = (ulbIso4GroundVec 2) ^ 2 ∧
      (ulbIso4GroundVec 2) ^ 2 = (ulbIso4GroundVec 3) ^ 2 ∧
      (ulbIso4GroundVec 1) ^ 2 /
        ((ulbIso4GroundVec 1) ^ 2 + (ulbIso4GroundVec 2) ^ 2 + (ulbIso4GroundVec 3) ^ 2) = 1 / 3) := by
  have hDiscSq : ∀ J ΔE : ℝ, (Real.sqrt (ΔE ^ 2 + 8 * J ^ 2)) ^ 2 = ΔE ^ 2 + 8 * J ^ 2 :=
    fun J ΔE => Real.sq_sqrt (by positivity)
  have hRLam : ∀ J ΔE : ℝ, ulbJuncLamMin J ΔE * ulbJuncR J ΔE = -(2 * J ^ 2) := by
    intro J ΔE
    unfold ulbJuncLamMin ulbJuncR
    linear_combination -(1 / 4 : ℝ) * hDiscSq J ΔE
  have hRSq : ∀ J ΔE : ℝ, ulbJuncR J ΔE ^ 2 = ΔE * ulbJuncR J ΔE + 2 * J ^ 2 := by
    intro J ΔE
    unfold ulbJuncR
    linear_combination (1 / 4 : ℝ) * hDiscSq J ΔE
  have hMono : ∀ J ΔE₁ ΔE₂ : ℝ, 0 < J → 0 ≤ ΔE₁ → ΔE₁ < ΔE₂ →
      ulbJuncSideProb J ΔE₂ < ulbJuncSideProb J ΔE₁ := by
    intro J ΔE₁ ΔE₂ hJ hE1 hLt
    have hD1 : 0 < ΔE₁ ^ 2 + 8 * J ^ 2 := by positivity
    have hD2 : 0 < ΔE₂ ^ 2 + 8 * J ^ 2 := by positivity
    have hSqLt : ΔE₁ ^ 2 + 8 * J ^ 2 < ΔE₂ ^ 2 + 8 * J ^ 2 := by nlinarith
    have hSqrtLt : Real.sqrt (ΔE₁ ^ 2 + 8 * J ^ 2) < Real.sqrt (ΔE₂ ^ 2 + 8 * J ^ 2) :=
      Real.sqrt_lt_sqrt (le_of_lt hD1) hSqLt
    have hRLt : ulbJuncR J ΔE₁ < ulbJuncR J ΔE₂ := by
      unfold ulbJuncR
      linarith
    have hR1Pos : 0 < ulbJuncR J ΔE₁ := by
      unfold ulbJuncR
      have hS := Real.sqrt_pos.mpr hD1
      linarith
    have hDen1 : 0 < ulbJuncR J ΔE₁ ^ 2 + 2 * J ^ 2 := by positivity
    have hDen2 : 0 < ulbJuncR J ΔE₂ ^ 2 + 2 * J ^ 2 := by positivity
    have hDenLt : ulbJuncR J ΔE₁ ^ 2 + 2 * J ^ 2 < ulbJuncR J ΔE₂ ^ 2 + 2 * J ^ 2 := by
      nlinarith
    unfold ulbJuncSideProb
    have hJ2Pos : 0 < J ^ 2 := sq_pos_of_pos hJ
    rw [div_lt_div_iff₀ hDen2 hDen1]
    nlinarith
  refine ⟨?_, ?_, hMono, ?_, ?_⟩
  · intro J ΔE hJ hE
    have hEig : ulbJuncH J ΔE *ᵥ ulbJuncGroundVec J ΔE =
        ulbJuncLamMin J ΔE • ulbJuncGroundVec J ΔE := by
      funext i
      fin_cases i
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three, ulbJuncH, ulbJuncGroundVec,
          Matrix.of_apply, Pi.smul_apply, smul_eq_mul, Fin.val_zero, Fin.val_one, Fin.val_two]
        linear_combination -(hRLam J ΔE)
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three, ulbJuncH, ulbJuncGroundVec,
          Matrix.of_apply, Pi.smul_apply, smul_eq_mul, Fin.val_zero, Fin.val_one, Fin.val_two]
        unfold ulbJuncR ulbJuncLamMin
        ring
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three, ulbJuncH, ulbJuncGroundVec,
          Matrix.of_apply, Pi.smul_apply, smul_eq_mul, Fin.val_zero, Fin.val_one, Fin.val_two]
        unfold ulbJuncR ulbJuncLamMin
        ring
    have hNorm : ulbJuncGroundVec J ΔE ⬝ᵥ ulbJuncGroundVec J ΔE = ulbJuncR J ΔE ^ 2 + 2 * J ^ 2 := by
      simp only [dotProduct, Fin.sum_univ_three, ulbJuncGroundVec, Fin.val_zero, Fin.val_one,
        Fin.val_two]
      ring
    have hNormPos : 0 < ulbJuncGroundVec J ΔE ⬝ᵥ ulbJuncGroundVec J ΔE := by
      rw [hNorm]
      positivity
    have hSideEq :
        (ulbJuncGroundVec J ΔE 1) ^ 2 / (ulbJuncGroundVec J ΔE ⬝ᵥ ulbJuncGroundVec J ΔE) =
          ulbJuncSideProb J ΔE := by
      rw [hNorm]
      unfold ulbJuncSideProb ulbJuncGroundVec
      simp only [Fin.val_one, neg_sq]
    let M : Matrix (Fin 3) (Fin 3) ℝ :=
      ulbJuncH J ΔE + (2 * J ^ 2 / ΔE) • (1 : Matrix (Fin 3) (Fin 3) ℝ)
    have hENe : ΔE ≠ 0 := ne_of_gt hE
    have hM00 : M 0 0 = 2 * J ^ 2 / ΔE := by
      simp [M, ulbJuncH]
    have hM2 : M 0 0 * M 1 1 - M 0 1 * M 1 0 = J ^ 2 + 4 * J ^ 4 / ΔE ^ 2 := by
      simp only [M, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, ulbJuncH, Matrix.of_apply,
        Matrix.one_apply]
      norm_num
      field_simp [hENe]
      ring
    have hMDet : M.det = (ΔE + 2 * J ^ 2 / ΔE) * (4 * J ^ 4 / ΔE ^ 2) := by
      rw [Matrix.det_fin_three]
      simp only [M, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, ulbJuncH, Matrix.of_apply,
        Matrix.one_apply]
      norm_num
      field_simp [hENe]
      ring
    have hMPosDef : M.PosDef := by
      apply Vibe.Base.MathlibBridges.posDef_fin3_sylvester M
        (ulb_junc_shift_herm J ΔE (2 * J ^ 2 / ΔE))
      · rw [hM00]; positivity
      · rw [hM2]; positivity
      · rw [hMDet]; positivity
    have hVecNe : ulbJuncGroundVec J ΔE ≠ 0 := by
      intro hZ
      have h1 := congrFun hZ 1
      simp only [ulbJuncGroundVec, Fin.val_one, Pi.zero_apply] at h1
      linarith
    have hRayPos := hMPosDef.dotProduct_mulVec_pos hVecNe
    simp only [star_trivial, M, Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec,
      dotProduct_add, dotProduct_smul, smul_eq_mul, hEig] at hRayPos
    have hLamGt : -(2 * J ^ 2 / ΔE) < ulbJuncLamMin J ΔE := by
      by_contra hNot
      have hLe : ulbJuncLamMin J ΔE + 2 * J ^ 2 / ΔE ≤ 0 := by linarith
      have hProdLe :
          (ulbJuncLamMin J ΔE + 2 * J ^ 2 / ΔE) *
            (ulbJuncGroundVec J ΔE ⬝ᵥ ulbJuncGroundVec J ΔE) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg hLe (le_of_lt hNormPos)
      linarith
    have hLamLt : ulbJuncLamMin J ΔE < 0 := by
      have hGt : ΔE < Real.sqrt (ΔE ^ 2 + 8 * J ^ 2) :=
        Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by positivity) (by nlinarith [sq_pos_of_pos hJ])
      unfold ulbJuncLamMin
      linarith
    exact ⟨hEig, hNormPos, hSideEq, hMPosDef, hLamGt, hLamLt⟩
  · intro J ΔE hJ hE
    have hGtE : ΔE < Real.sqrt (ΔE ^ 2 + 8 * J ^ 2) :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by positivity) (by nlinarith [sq_pos_of_pos hJ])
    have hRGtE : ΔE < ulbJuncR J ΔE := by
      unfold ulbJuncR
      linarith
    have hR2Ge : ΔE ^ 2 + 2 * J ^ 2 < ulbJuncR J ΔE ^ 2 := by
      rw [hRSq J ΔE]
      nlinarith
    have hDenPos : 0 < ulbJuncR J ΔE ^ 2 + 2 * J ^ 2 := by positivity
    have hDen4Pos : 0 < ΔE ^ 2 + 4 * J ^ 2 := by positivity
    have hDen1Pos : 0 < ΔE ^ 2 + J ^ 2 := by positivity
    have hE2Pos : 0 < ΔE ^ 2 := sq_pos_of_pos hE
    have hJ2Pos : 0 < J ^ 2 := sq_pos_of_pos hJ
    have hB1 : ulbJuncSideProb J ΔE ≤ J ^ 2 / (ΔE ^ 2 + 4 * J ^ 2) := by
      unfold ulbJuncSideProb
      rw [div_le_div_iff₀ hDenPos hDen4Pos]
      nlinarith
    have hB2 : J ^ 2 / (ΔE ^ 2 + 4 * J ^ 2) < J ^ 2 / (ΔE ^ 2 + J ^ 2) := by
      rw [div_lt_div_iff₀ hDen4Pos hDen1Pos]
      nlinarith
    have hB3 : J ^ 2 / (ΔE ^ 2 + J ^ 2) < (J / ΔE) ^ 2 := by
      rw [div_pow, div_lt_div_iff₀ hDen1Pos hE2Pos]
      nlinarith
    exact ⟨hB1, lt_of_le_of_lt hB1 hB2, lt_trans (lt_of_le_of_lt hB1 hB2) hB3⟩
  · intro J C₂ g₁ g₂ hJ hC2 hg1 hlt
    exact hMono J ((g₁ / 2) * C₂) ((g₂ / 2) * C₂) hJ (by positivity) (by nlinarith)
  · intro J hJ
    have hSide0 : ulbJuncSideProb J 0 = 1 / 4 := by
      unfold ulbJuncSideProb ulbJuncR
      have hSq : Real.sqrt (0 ^ 2 + 8 * J ^ 2) ^ 2 = 8 * J ^ 2 := by
        rw [Real.sq_sqrt (by positivity)]; ring
      have hDen : ((0 + Real.sqrt (0 ^ 2 + 8 * J ^ 2)) / 2) ^ 2 + 2 * J ^ 2 = 4 * J ^ 2 := by
        linear_combination (1 / 4 : ℝ) * hSq
      rw [hDen]
      have hJ2Ne : J ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hJ)
      field_simp [hJ2Ne]
    have hSqrt3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hIsoEig : ulbIso4H J *ᵥ ulbIso4GroundVec = (-Real.sqrt 3 * J) • ulbIso4GroundVec := by
      funext i
      fin_cases i
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, ulbIso4H, ulbIso4GroundVec]
        linear_combination J * hSqrt3Sq
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, ulbIso4H, ulbIso4GroundVec]
        ring
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, ulbIso4H, ulbIso4GroundVec]
        ring
      · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, ulbIso4H, ulbIso4GroundVec]
        ring
    have hIsoNorm : ulbIso4GroundVec ⬝ᵥ ulbIso4GroundVec = 6 := by
      simp [dotProduct, Fin.sum_univ_four, ulbIso4GroundVec]
      norm_num
    refine ⟨hSide0, hIsoEig, hIsoNorm, ?_, ?_, ?_⟩
    · simp [ulbIso4GroundVec]
    · simp [ulbIso4GroundVec]
    · simp [ulbIso4GroundVec]
      norm_num

/-! ## Section 3: Unconditioned Arrival-Loss Bell Channel, Garg-Mermin CHSH, and Eberhard Threshold -/

/-- Exact `9 x 9` real symmetric unconditioned arrival-loss Bell density matrix
    `ρ_AB(η, V) = (Λ_η ⊗ Λ_η)(V |Ψ^-⟩⟨Ψ^-| + (1 - V) I_4 / 4)` on `{|∅⟩, |↑⟩, |↓⟩}^{⊗ 2}`
    (`idx = 3 * a + b`). -/
noncomputable def ulbBellRho (η V : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (1 - η) ^ 2
    | 1, 1 => (1 - η) * η / 2
    | 2, 2 => (1 - η) * η / 2
    | 3, 3 => η * (1 - η) / 2
    | 6, 6 => η * (1 - η) / 2
    | 4, 4 => η ^ 2 * (1 - V) / 4
    | 8, 8 => η ^ 2 * (1 - V) / 4
    | 5, 5 => η ^ 2 * (1 + V) / 4
    | 7, 7 => η ^ 2 * (1 + V) / 4
    | 5, 7 => -(η ^ 2 * V / 2)
    | 7, 5 => -(η ^ 2 * V / 2)
    | _, _ => 0

/-- Exact `3 x 3` unconditioned Bell observable assigning `+1` deterministically to non-detection
    `|∅⟩` (`0`) and `cos θ σ_z + sin θ σ_x` to the qubit arrival subspace `{|↑⟩, |↓⟩}` (`1, 2`). -/
noncomputable def ulbObs3 (θ : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => Real.cos θ
    | 1, 2 => Real.sin θ
    | 2, 1 => Real.sin θ
    | 2, 2 => -Real.cos θ
    | _, _ => 0

/-- Canonical `ℕ → Fin 3` index projection for `3 x 3` Kronecker blocks. -/
def ulbFin3OfNat : ℕ → Fin 3
  | 0 => 0
  | 1 => 1
  | _ => 2

/-- Kronecker product `A ⊗ B` of two `3 x 3` real matrices on `Fin 9` (`idx = 3 * a + b`). -/
def ulbKron3 (A B : Matrix (Fin 3) (Fin 3) ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  Matrix.of fun i j =>
    A (ulbFin3OfNat (i.val / 3)) (ulbFin3OfNat (j.val / 3)) *
    B (ulbFin3OfNat (i.val % 3)) (ulbFin3OfNat (j.val % 3))

/-- Exact unconditioned CHSH value `E(0, 5π/4) + E(0, 3π/4) + E(π/2, 5π/4) - E(π/2, 3π/4)`
    evaluated directly on `ulbBellRho η V` (zero post-selection). -/
noncomputable def ulbChshUncond (η V : ℝ) : ℝ :=
  Matrix.trace (ulbKron3 (ulbObs3 0) (ulbObs3 (5 * Real.pi / 4)) * ulbBellRho η V) +
  Matrix.trace (ulbKron3 (ulbObs3 0) (ulbObs3 (3 * Real.pi / 4)) * ulbBellRho η V) +
  Matrix.trace (ulbKron3 (ulbObs3 (Real.pi / 2)) (ulbObs3 (5 * Real.pi / 4)) * ulbBellRho η V) -
  Matrix.trace (ulbKron3 (ulbObs3 (Real.pi / 2)) (ulbObs3 (3 * Real.pi / 4)) * ulbBellRho η V)

/-- Exact `9 x 9` real symmetric unconditioned arrival-loss density matrix
    `ρ_Eberhard(η, r) = (Λ_η ⊗ Λ_η)(|ψ_r⟩⟨ψ_r|)` for the non-maximally entangled state
    `|ψ_r⟩ = (|↑↓⟩ - r |↓↑⟩) / √(1 + r^2)` on `{|∅⟩, |↑⟩, |↓⟩}^{⊗ 2}` (`idx = 3 * a + b`),
    retaining all 2-click (`η^2`), 1-click (`η (1 - η)`), and 0-click (`(1 - η)^2`) blocks. -/
noncomputable def ulbEberhardRho (η r : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (1 - η) ^ 2
    | 1, 1 => (1 - η) * η * (r ^ 2 / (1 + r ^ 2))
    | 2, 2 => (1 - η) * η * (1 / (1 + r ^ 2))
    | 3, 3 => η * (1 - η) * (1 / (1 + r ^ 2))
    | 6, 6 => η * (1 - η) * (r ^ 2 / (1 + r ^ 2))
    | 5, 5 => η ^ 2 * (1 / (1 + r ^ 2))
    | 7, 7 => η ^ 2 * (r ^ 2 / (1 + r ^ 2))
    | 5, 7 => -(η ^ 2 * r / (1 + r ^ 2))
    | 7, 5 => -(η ^ 2 * r / (1 + r ^ 2))
    | _, _ => 0

/-- Exact `3 x 3` Alice click projector onto `(x |↑⟩ + |↓⟩) / √(1 + x^2)` supported on the arrived
    qubit subspace `{1, 2}` and identically zero on the no-click port `0`. -/
noncomputable def ulbClickProjA (x : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 1, 1 => x ^ 2 / (1 + x ^ 2)
    | 1, 2 => x / (1 + x ^ 2)
    | 2, 1 => x / (1 + x ^ 2)
    | 2, 2 => 1 / (1 + x ^ 2)
    | _, _ => 0

/-- Exact `3 x 3` Bob click projector onto `(|↑⟩ + y |↓⟩) / √(1 + y^2)` supported on the arrived
    qubit subspace `{1, 2}` and identically zero on the no-click port `0`. -/
noncomputable def ulbClickProjB (y : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 1, 1 => 1 / (1 + y ^ 2)
    | 1, 2 => y / (1 + y ^ 2)
    | 2, 1 => y / (1 + y ^ 2)
    | 2, 2 => y ^ 2 / (1 + y ^ 2)
    | _, _ => 0

/-- Exact `9 x 9` unconditioned Clauser-Horne / Eberhard Bell operator built directly from
    Kronecker products of Alice and Bob `3 x 3` click projectors. -/
noncomputable def ulbChOp (a1 a2 b1 b2 : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  ulbKron3 (ulbClickProjA a1) (ulbClickProjB b1) +
  ulbKron3 (ulbClickProjA a1) (ulbClickProjB b2) +
  ulbKron3 (ulbClickProjA a2) (ulbClickProjB b1) -
  ulbKron3 (ulbClickProjA a2) (ulbClickProjB b2) -
  ulbKron3 (ulbClickProjA a1) (1 : Matrix (Fin 3) (Fin 3) ℝ) -
  ulbKron3 (1 : Matrix (Fin 3) (Fin 3) ℝ) (ulbClickProjB b1)

/-- Exact unconditioned Clauser-Horne / Eberhard Bell quantity `Tr(CH_opt * ρ_Eberhard(η, r))`
    evaluated directly from the `9 x 9` arrival-loss density matrix and `3 x 3` click projectors
    at optimal settings `a1 = b1 = 0`, `a2 = b2 = √r` (zero post-selection). -/
noncomputable def ulbEberhardJ (η r : ℝ) : ℝ :=
  Matrix.trace (ulbChOp 0 (Real.sqrt r) 0 (Real.sqrt r) * ulbEberhardRho η r)

private theorem ulb_sum_fin9_R (f : Fin 9 → ℝ) :
    (∑ i : Fin 9, f i) =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + f 8))))))) = _
  ring

private theorem ulb_trace_kron_rho (A B : Matrix (Fin 3) (Fin 3) ℝ) (η V : ℝ) :
    Matrix.trace (ulbKron3 A B * ulbBellRho η V) =
      A 0 0 * B 0 0 * (1 - η) ^ 2 +
      (A 0 0 * B 1 1 + A 0 0 * B 2 2) * ((1 - η) * η / 2) +
      (A 1 1 * B 0 0 + A 2 2 * B 0 0) * (η * (1 - η) / 2) +
      (A 1 1 * B 1 1 + A 2 2 * B 2 2) * (η ^ 2 * (1 - V) / 4) +
      (A 1 1 * B 2 2 + A 2 2 * B 1 1) * (η ^ 2 * (1 + V) / 4) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * (η ^ 2 * V / 2) := by
  unfold Matrix.trace Matrix.diag
  rw [ulb_sum_fin9_R]
  simp [Matrix.mul_apply, ulb_sum_fin9_R, ulbKron3, ulbBellRho, ulbFin3OfNat]
  ring

private theorem ulb_trace_kron_eberhard_rho (A B : Matrix (Fin 3) (Fin 3) ℝ) (η r : ℝ) :
    Matrix.trace (ulbKron3 A B * ulbEberhardRho η r) =
      A 0 0 * B 0 0 * (1 - η) ^ 2 +
      A 0 0 * B 1 1 * ((1 - η) * η * (r ^ 2 / (1 + r ^ 2))) +
      A 0 0 * B 2 2 * ((1 - η) * η * (1 / (1 + r ^ 2))) +
      A 1 1 * B 0 0 * (η * (1 - η) * (1 / (1 + r ^ 2))) +
      A 2 2 * B 0 0 * (η * (1 - η) * (r ^ 2 / (1 + r ^ 2))) +
      A 1 1 * B 2 2 * (η ^ 2 * (1 / (1 + r ^ 2))) +
      A 2 2 * B 1 1 * (η ^ 2 * (r ^ 2 / (1 + r ^ 2))) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * (η ^ 2 * r / (1 + r ^ 2)) := by
  have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  unfold Matrix.trace Matrix.diag
  rw [ulb_sum_fin9_R]
  simp [Matrix.mul_apply, ulb_sum_fin9_R, ulbKron3, ulbEberhardRho, ulbFin3OfNat]
  field_simp [hDen]
  ring

private theorem ulb_clickProjA_props (x : ℝ) :
    (ulbClickProjA x)ᵀ = ulbClickProjA x ∧
    ulbClickProjA x * ulbClickProjA x = ulbClickProjA x ∧
    (∀ i : Fin 3, ulbClickProjA x 0 i = 0 ∧ ulbClickProjA x i 0 = 0) := by
  have hDen : (1 + x ^ 2 : ℝ) ≠ 0 := by positivity
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;> rfl
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_three, ulbClickProjA] <;>
      (field_simp [hDen]; ring)
  · intro i
    fin_cases i <;> simp [ulbClickProjA]

private theorem ulb_clickProjB_props (y : ℝ) :
    (ulbClickProjB y)ᵀ = ulbClickProjB y ∧
    ulbClickProjB y * ulbClickProjB y = ulbClickProjB y ∧
    (∀ i : Fin 3, ulbClickProjB y 0 i = 0 ∧ ulbClickProjB y i 0 = 0) := by
  have hDen : (1 + y ^ 2 : ℝ) ≠ 0 := by positivity
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;> rfl
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_three, ulbClickProjB] <;>
      field_simp [hDen]
  · intro i
    fin_cases i <;> simp [ulbClickProjB]

private theorem ulb_bellRho_props (η V : ℝ) :
    Matrix.trace (ulbBellRho η V) = 1 ∧ (ulbBellRho η V)ᵀ = ulbBellRho η V := by
  constructor
  · unfold Matrix.trace Matrix.diag
    rw [ulb_sum_fin9_R]
    simp only [ulbBellRho, Matrix.of_apply]
    norm_num
    ring
  · ext i j
    fin_cases i <;> fin_cases j <;> rfl

private theorem ulb_eberhardRho_props (η r : ℝ) :
    Matrix.trace (ulbEberhardRho η r) = 1 ∧ (ulbEberhardRho η r)ᵀ = ulbEberhardRho η r := by
  have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  constructor
  · unfold Matrix.trace Matrix.diag
    rw [ulb_sum_fin9_R]
    simp only [ulbEberhardRho, Matrix.of_apply]
    norm_num
    field_simp [hDen]
    ring
  · ext i j
    fin_cases i <;> fin_cases j <;> rfl

private theorem ulb_eberhard_p11 (η r : ℝ) :
    Matrix.trace (ulbKron3 (ulbClickProjA 0) (ulbClickProjB 0) * ulbEberhardRho η r) =
      η ^ 2 * r ^ 2 / (1 + r ^ 2) := by
  have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  rw [ulb_trace_kron_eberhard_rho]
  simp only [ulbClickProjA, ulbClickProjB, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
  norm_num
  field_simp [hDen]

private theorem ulb_eberhard_p12 (η r : ℝ) (hr : 0 < r) :
    Matrix.trace (ulbKron3 (ulbClickProjA 0) (ulbClickProjB (Real.sqrt r)) * ulbEberhardRho η r) =
      η ^ 2 * r ^ 2 / ((1 + r ^ 2) * (1 + r)) := by
  have hSq : Real.sqrt r ^ 2 = r := Real.sq_sqrt (le_of_lt hr)
  have hDen1 : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  have hDen2 : (1 + r : ℝ) ≠ 0 := by positivity
  rw [ulb_trace_kron_eberhard_rho]
  simp only [ulbClickProjA, ulbClickProjB, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
    hSq]
  norm_num
  field_simp [hDen1, hDen2]

private theorem ulb_eberhard_p21 (η r : ℝ) (hr : 0 < r) :
    Matrix.trace (ulbKron3 (ulbClickProjA (Real.sqrt r)) (ulbClickProjB 0) * ulbEberhardRho η r) =
      η ^ 2 * r ^ 2 / ((1 + r ^ 2) * (1 + r)) := by
  have hSq : Real.sqrt r ^ 2 = r := Real.sq_sqrt (le_of_lt hr)
  have hDen1 : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  have hDen2 : (1 + r : ℝ) ≠ 0 := by positivity
  rw [ulb_trace_kron_eberhard_rho]
  simp only [ulbClickProjA, ulbClickProjB, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
    hSq]
  norm_num
  field_simp [hDen1, hDen2]

private theorem ulb_eberhard_p22 (η r : ℝ) (hr : 0 < r) :
    Matrix.trace (ulbKron3 (ulbClickProjA (Real.sqrt r)) (ulbClickProjB (Real.sqrt r)) *
      ulbEberhardRho η r) = 0 := by
  have hSq : Real.sqrt r ^ 2 = r := Real.sq_sqrt (le_of_lt hr)
  have hSqMul : Real.sqrt r * Real.sqrt r = r := Real.mul_self_sqrt (le_of_lt hr)
  have hDen1 : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  have hDen2 : (1 + r : ℝ) ≠ 0 := by positivity
  have hMulR : (Real.sqrt r / (1 + r)) * (Real.sqrt r / (1 + r)) = r / (1 + r) ^ 2 := by
    rw [div_mul_div_comm, hSqMul, ← sq]
  rw [ulb_trace_kron_eberhard_rho]
  simp only [ulbClickProjA, ulbClickProjB, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
    hSq, hMulR]
  field_simp [hDen1, hDen2]
  ring

private theorem ulb_eberhard_pa1 (η r : ℝ) :
    Matrix.trace (ulbKron3 (ulbClickProjA 0) (1 : Matrix (Fin 3) (Fin 3) ℝ) * ulbEberhardRho η r) =
      η * r ^ 2 / (1 + r ^ 2) := by
  have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  rw [ulb_trace_kron_eberhard_rho]
  simp only [ulbClickProjA, Matrix.of_apply, Matrix.one_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
  norm_num
  field_simp [hDen]
  ring

private theorem ulb_eberhard_pb1 (η r : ℝ) :
    Matrix.trace (ulbKron3 (1 : Matrix (Fin 3) (Fin 3) ℝ) (ulbClickProjB 0) * ulbEberhardRho η r) =
      η * r ^ 2 / (1 + r ^ 2) := by
  have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  rw [ulb_trace_kron_eberhard_rho]
  simp only [ulbClickProjB, Matrix.of_apply, Matrix.one_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
  norm_num
  field_simp [hDen]
  ring

private theorem ulb_eberhard_eval (η r : ℝ) (hr : 0 < r) :
    ulbEberhardJ η r =
      (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) * (η * (3 + r) - 2 * (1 + r)) := by
  have hDen1 : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  have hDen2 : (1 + r : ℝ) ≠ 0 := by positivity
  unfold ulbEberhardJ ulbChOp
  simp only [add_mul, sub_mul, Matrix.trace_add, Matrix.trace_sub]
  rw [ulb_eberhard_p11, ulb_eberhard_p12 η r hr, ulb_eberhard_p21 η r hr,
    ulb_eberhard_p22 η r hr, ulb_eberhard_pa1, ulb_eberhard_pb1]
  field_simp [hDen1, hDen2]
  ring

private theorem ulb_cos_5pi4 : Real.cos (0 - 5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
  have h1 : (0 : ℝ) - 5 * Real.pi / 4 = -(Real.pi / 4 + Real.pi) := by ring
  rw [h1, Real.cos_neg, Real.cos_add_pi, Real.cos_pi_div_four]

private theorem ulb_cos_3pi4 : Real.cos (0 - 3 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
  have h1 : (0 : ℝ) - 3 * Real.pi / 4 = -(-(Real.pi / 4) + Real.pi) := by ring
  rw [h1, Real.cos_neg, Real.cos_add_pi, Real.cos_neg, Real.cos_pi_div_four]

private theorem ulb_cos_pi2_5pi4 : Real.cos (Real.pi / 2 - 5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
  have h1 : Real.pi / 2 - 5 * Real.pi / 4 = -(-(Real.pi / 4) + Real.pi) := by ring
  rw [h1, Real.cos_neg, Real.cos_add_pi, Real.cos_neg, Real.cos_pi_div_four]

private theorem ulb_cos_pi2_3pi4 : Real.cos (Real.pi / 2 - 3 * Real.pi / 4) = Real.sqrt 2 / 2 := by
  have h1 : Real.pi / 2 - 3 * Real.pi / 4 = -(Real.pi / 4) := by ring
  rw [h1, Real.cos_neg, Real.cos_pi_div_four]

/-- Headline Theorem 3 (Unconditioned Arrival-Loss Bell Channel, No-Signaling, Garg-Mermin CHSH,
    Explicit `9 x 9` Eberhard Operator Trace Derivation, Universal `2/3` Threshold, Window, and
    Bare-`U` `η = 1/16` Negative Control):
    1. Exact unit trace (`Tr(ρ_AB) = 1`), exact symmetry, and exact no-signaling: Alice's marginal
       `Tr((A(a) ⊗ (P_+(b) + P_-(b))) ρ_AB) = 1 - η` is identically independent of Bob's angle `b`.
    2. Exact unconditioned correlator `Tr((A(a) ⊗ B(b)) ρ_AB(η, V)) = -V η^2 cos(a - b) + (1 - η)^2`
       and exact Garg-Mermin CHSH value `ulbChshUncond η V = 2 √2 V η^2 + 2 (1 - η)^2`, certifying
       the sharp threshold `ulbChshUncond η 1 > 2 ↔ 2 (√2 - 1) < η` for all `η > 0`.
    3. Exact `9 x 9` Eberhard / Clauser-Horne operator construction and evaluation: `ulbClickProjA`
       and `ulbClickProjB` are symmetric idempotent `3 x 3` click projectors vanishing on the
       no-click port `0`, `ulbEberhardRho η r` is a symmetric unit-trace `9 x 9` arrival-loss
       density matrix for `(|↑↓⟩ - r |↓↑⟩) / √(1 + r^2)`, the optimal double-click probability
       vanishes identically (`P(√r, √r) = 0`), `Tr(CH_opt * ρ_Eberhard)` evaluates identically to
       `(r^2 η / ((1 + r^2) (1 + r))) (η (3 + r) - 2 (1 + r))`, every deterministic LHV assignment
       obeys `CH ≤ 0`, every no-signaling box obeys `J_CH(η) ≤ 0` for `0 ≤ η ≤ 2/3`,
       `(∃ r > 0, ulbEberhardJ η r > 0) ↔ 2/3 < η`, and the entire window `67/100 < η < 82/100`
       strictly violates Eberhard while remaining below the Garg-Mermin CHSH threshold (`< 2`).
    4. Explicit bare-`U` negative control at `η = 1/16`: strictly fails BOTH Garg-Mermin CHSH
       (`ulbChshUncond (1/16) 1 < 2`) AND Eberhard (`ulbEberhardJ (1/16) r < 0` for all `r > 0`). -/
theorem thm_ulb_unconditioned_chsh_eberhard_garg_mermin :
    (∀ η V : ℝ,
      Matrix.trace (ulbBellRho η V) = 1 ∧
      (ulbBellRho η V)ᵀ = ulbBellRho η V ∧
      (∀ a b : ℝ,
        Matrix.trace (ulbKron3 (ulbObs3 a) (1 : Matrix (Fin 3) (Fin 3) ℝ) * ulbBellRho η V) = 1 - η ∧
        Matrix.trace (ulbKron3 (ulbObs3 a) ((1 / 2 : ℝ) • ((1 : Matrix (Fin 3) (Fin 3) ℝ) + ulbObs3 b)) * ulbBellRho η V) +
        Matrix.trace (ulbKron3 (ulbObs3 a) ((1 / 2 : ℝ) • ((1 : Matrix (Fin 3) (Fin 3) ℝ) - ulbObs3 b)) * ulbBellRho η V) =
          1 - η)) ∧
    (∀ a b η V : ℝ,
      Matrix.trace (ulbKron3 (ulbObs3 a) (ulbObs3 b) * ulbBellRho η V) =
        -V * η ^ 2 * Real.cos (a - b) + (1 - η) ^ 2) ∧
    ((∀ η V : ℝ, ulbChshUncond η V = 2 * Real.sqrt 2 * V * η ^ 2 + 2 * (1 - η) ^ 2) ∧
     (∀ η : ℝ, 0 < η → (2 < ulbChshUncond η 1 ↔ 2 * (Real.sqrt 2 - 1) < η))) ∧
    ((∀ x : ℝ,
        (ulbClickProjA x)ᵀ = ulbClickProjA x ∧
        ulbClickProjA x * ulbClickProjA x = ulbClickProjA x ∧
        (∀ i : Fin 3, ulbClickProjA x 0 i = 0 ∧ ulbClickProjA x i 0 = 0) ∧
        (ulbClickProjB x)ᵀ = ulbClickProjB x ∧
        ulbClickProjB x * ulbClickProjB x = ulbClickProjB x ∧
        (∀ i : Fin 3, ulbClickProjB x 0 i = 0 ∧ ulbClickProjB x i 0 = 0)) ∧
     (∀ η r : ℝ,
        Matrix.trace (ulbEberhardRho η r) = 1 ∧
        (ulbEberhardRho η r)ᵀ = ulbEberhardRho η r) ∧
     (∀ η r : ℝ, 0 < r →
        Matrix.trace (ulbKron3 (ulbClickProjA (Real.sqrt r)) (ulbClickProjB (Real.sqrt r)) *
          ulbEberhardRho η r) = 0 ∧
        ulbEberhardJ η r =
          (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) * (η * (3 + r) - 2 * (1 + r))) ∧
     (∀ a1 a2 b1 b2 : Fin 2,
        ((a1.val : ℤ) * b1.val + a1.val * b2.val + a2.val * b1.val -
          a2.val * b2.val - a1.val - b1.val) ≤ 0) ∧
     (∀ η pA1 pB1 p11 p12 p21 p22 : ℝ,
        0 ≤ η → η ≤ 2 / 3 → 0 ≤ pA1 → 0 ≤ pB1 →
        p11 ≤ pA1 → p11 ≤ pB1 → p12 ≤ pA1 → p21 ≤ pB1 → 0 ≤ p22 →
        η ^ 2 * (p11 + p12 + p21 - p22) - η * (pA1 + pB1) ≤ 0) ∧
     (∀ η : ℝ, 0 < η → η ≤ 1 →
        ((∃ r : ℝ, 0 < r ∧ 0 < ulbEberhardJ η r) ↔ 2 / 3 < η)) ∧
     (∀ η : ℝ, (67 / 100 : ℝ) < η → η < (82 / 100 : ℝ) →
        ulbChshUncond η 1 < 2 ∧ ∃ r : ℝ, 0 < r ∧ 0 < ulbEberhardJ η r)) ∧
    (ulbChshUncond (1 / 16) 1 < 2 ∧
      ∀ r : ℝ, 0 < r → ulbEberhardJ (1 / 16) r < 0) := by
  have hCorr : ∀ a b η V : ℝ,
      Matrix.trace (ulbKron3 (ulbObs3 a) (ulbObs3 b) * ulbBellRho η V) =
        -V * η ^ 2 * Real.cos (a - b) + (1 - η) ^ 2 := by
    intro a b η V
    rw [ulb_trace_kron_rho]
    simp only [ulbObs3, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
    linear_combination -V * η ^ 2 * (Real.cos_sub a b).symm
  have hChshEq : ∀ η V : ℝ, ulbChshUncond η V = 2 * Real.sqrt 2 * V * η ^ 2 + 2 * (1 - η) ^ 2 := by
    intro η V
    unfold ulbChshUncond
    rw [hCorr 0 (5 * Real.pi / 4) η V, hCorr 0 (3 * Real.pi / 4) η V,
        hCorr (Real.pi / 2) (5 * Real.pi / 4) η V, hCorr (Real.pi / 2) (3 * Real.pi / 4) η V,
        ulb_cos_5pi4, ulb_cos_3pi4, ulb_cos_pi2_5pi4, ulb_cos_pi2_3pi4]
    ring
  have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSqrt2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hGargIff : ∀ η : ℝ, 0 < η → (2 < ulbChshUncond η 1 ↔ 2 * (Real.sqrt 2 - 1) < η) := by
    intro η hη
    rw [hChshEq η 1]
    have hFactor :
        2 * Real.sqrt 2 * 1 * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          2 * η * ((Real.sqrt 2 + 1) * η - 2) := by ring
    have hConj : (Real.sqrt 2 + 1) * (2 * (Real.sqrt 2 - 1)) = 2 := by
      linear_combination 2 * hSqrt2Sq
    have hSumPos : 0 < Real.sqrt 2 + 1 := by linarith
    constructor
    · intro hGt
      have hProdPos : 0 < 2 * η * ((Real.sqrt 2 + 1) * η - 2) := by linarith
      have hLinPos : 0 < (Real.sqrt 2 + 1) * η - 2 := by nlinarith
      have hMul : (Real.sqrt 2 + 1) * (2 * (Real.sqrt 2 - 1)) < (Real.sqrt 2 + 1) * η := by
        linarith
      exact lt_of_mul_lt_mul_left hMul (le_of_lt hSumPos)
    · intro hGt
      have hMul : (Real.sqrt 2 + 1) * (2 * (Real.sqrt 2 - 1)) < (Real.sqrt 2 + 1) * η :=
        mul_lt_mul_of_pos_left hGt hSumPos
      have hLinPos : 0 < (Real.sqrt 2 + 1) * η - 2 := by linarith
      have hProdPos : 0 < 2 * η * ((Real.sqrt 2 + 1) * η - 2) := by nlinarith
      linarith
  have hProjAll : ∀ x : ℝ,
      (ulbClickProjA x)ᵀ = ulbClickProjA x ∧
      ulbClickProjA x * ulbClickProjA x = ulbClickProjA x ∧
      (∀ i : Fin 3, ulbClickProjA x 0 i = 0 ∧ ulbClickProjA x i 0 = 0) ∧
      (ulbClickProjB x)ᵀ = ulbClickProjB x ∧
      ulbClickProjB x * ulbClickProjB x = ulbClickProjB x ∧
      (∀ i : Fin 3, ulbClickProjB x 0 i = 0 ∧ ulbClickProjB x i 0 = 0) := by
    intro x
    have hA := ulb_clickProjA_props x
    have hB := ulb_clickProjB_props x
    exact ⟨hA.1, hA.2.1, hA.2.2, hB.1, hB.2.1, hB.2.2⟩
  have hLhv : ∀ a1 a2 b1 b2 : Fin 2,
      ((a1.val : ℤ) * b1.val + a1.val * b2.val + a2.val * b1.val -
        a2.val * b2.val - a1.val - b1.val) ≤ 0 := by
    decide
  have hNsBound : ∀ η pA1 pB1 p11 p12 p21 p22 : ℝ,
      0 ≤ η → η ≤ 2 / 3 → 0 ≤ pA1 → 0 ≤ pB1 →
      p11 ≤ pA1 → p11 ≤ pB1 → p12 ≤ pA1 → p21 ≤ pB1 → 0 ≤ p22 →
      η ^ 2 * (p11 + p12 + p21 - p22) - η * (pA1 + pB1) ≤ 0 := by
    intro η pA1 pB1 p11 p12 p21 p22 hη0 hηLe hpA hpB h11a h11b h12a h21b h22
    have hSumLe : p11 + p12 + p21 - p22 ≤ (3 / 2 : ℝ) * (pA1 + pB1) := by linarith
    have hQuad : η ^ 2 * (p11 + p12 + p21 - p22) ≤ η ^ 2 * ((3 / 2 : ℝ) * (pA1 + pB1)) :=
      mul_le_mul_of_nonneg_left hSumLe (sq_nonneg η)
    have hFac : η ^ 2 * ((3 / 2 : ℝ) * (pA1 + pB1)) - η * (pA1 + pB1) =
        η * ((3 / 2 : ℝ) * η - 1) * (pA1 + pB1) := by ring
    have hNeg : η * ((3 / 2 : ℝ) * η - 1) ≤ 0 := by nlinarith
    have hProdNeg : η * ((3 / 2 : ℝ) * η - 1) * (pA1 + pB1) ≤ 0 :=
      mul_nonpos_of_nonpos_of_nonneg hNeg (by linarith)
    linarith
  have hEbIff : ∀ η : ℝ, 0 < η → η ≤ 1 →
      ((∃ r : ℝ, 0 < r ∧ 0 < ulbEberhardJ η r) ↔ 2 / 3 < η) := by
    intro η hηPos _hηLe1
    constructor
    · rintro ⟨r, hrPos, hJPos⟩
      rw [ulb_eberhard_eval η r hrPos] at hJPos
      have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
      have hLinPos : 0 < η * (3 + r) - 2 * (1 + r) := by nlinarith
      by_contra hLe
      have hLe' : η ≤ 2 / 3 := not_lt.mp hLe
      nlinarith
    · intro hGt
      let r : ℝ := (3 * η - 2) / 4
      have hrPos : 0 < r := by dsimp only [r]; linarith
      refine ⟨r, hrPos, ?_⟩
      rw [ulb_eberhard_eval η r hrPos]
      have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
      have hLinEq : η * (3 + r) - 2 * (1 + r) = (3 * η - 2) * (2 + η) / 4 := by
        dsimp only [r]; ring
      have hLinPos : 0 < η * (3 + r) - 2 * (1 + r) := by
        rw [hLinEq]
        have h1 : 0 < 3 * η - 2 := by linarith
        have h2 : 0 < 2 + η := by linarith
        positivity
      exact mul_pos hPrePos hLinPos
  have hEbWindow : ∀ η : ℝ, (67 / 100 : ℝ) < η → η < (82 / 100 : ℝ) →
      ulbChshUncond η 1 < 2 ∧ ∃ r : ℝ, 0 < r ∧ 0 < ulbEberhardJ η r := by
    intro η hLo hHi
    have hηPos : 0 < η := by linarith
    have hηLe1 : η ≤ 1 := by linarith
    have hSqrt2Lt : Real.sqrt 2 < 142 / 100 :=
      Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
    have hChshLt : ulbChshUncond η 1 < 2 := by
      rw [hChshEq η 1]
      have hFac :
          2 * Real.sqrt 2 * 1 * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
            2 * η * ((Real.sqrt 2 + 1) * η - 2) := by ring
      have hLinNeg : (Real.sqrt 2 + 1) * η - 2 < 0 := by nlinarith
      nlinarith
    have hEbPos : ∃ r : ℝ, 0 < r ∧ 0 < ulbEberhardJ η r :=
      (hEbIff η hηPos hηLe1).mpr (by linarith)
    exact ⟨hChshLt, hEbPos⟩
  refine ⟨?_, hCorr, ⟨hChshEq, hGargIff⟩,
    ⟨hProjAll, ulb_eberhardRho_props,
      fun η r hr => ⟨ulb_eberhard_p22 η r hr, ulb_eberhard_eval η r hr⟩,
      hLhv, hNsBound, hEbIff, hEbWindow⟩, ?_⟩
  · intro η V
    have hBP := ulb_bellRho_props η V
    refine ⟨hBP.1, hBP.2, ?_⟩
    intro a b
    have hId : Matrix.trace (ulbKron3 (ulbObs3 a) (1 : Matrix (Fin 3) (Fin 3) ℝ) * ulbBellRho η V) =
        1 - η := by
      rw [ulb_trace_kron_rho]
      simp [ulbObs3]
      ring
    have hSumPovm :
        ulbKron3 (ulbObs3 a) ((1 / 2 : ℝ) • ((1 : Matrix (Fin 3) (Fin 3) ℝ) + ulbObs3 b)) +
        ulbKron3 (ulbObs3 a) ((1 / 2 : ℝ) • ((1 : Matrix (Fin 3) (Fin 3) ℝ) - ulbObs3 b)) =
        ulbKron3 (ulbObs3 a) (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
      ext i j
      simp only [Matrix.add_apply, ulbKron3, Matrix.of_apply, Matrix.smul_apply, Matrix.sub_apply,
        smul_eq_mul]
      ring
    refine ⟨hId, ?_⟩
    rw [← Matrix.trace_add, ← add_mul, hSumPovm, hId]
  · refine ⟨?_, ?_⟩
    · rw [hChshEq (1 / 16) 1]
      have hSqrt2Lt : Real.sqrt 2 < 2 :=
        Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
      nlinarith
    · intro r hr
      rw [ulb_eberhard_eval (1 / 16) r hr]
      have hPrePos : 0 < r ^ 2 * (1 / 16 : ℝ) / ((1 + r ^ 2) * (1 + r)) := by positivity
      have hNeg : (1 / 16 : ℝ) * (3 + r) - 2 * (1 + r) < 0 := by linarith
      exact mul_neg_of_pos_of_neg hPrePos hNeg

/-! ## Section 4: Non-Abelian `Q_8 < SU(2)` and Eisenstein `Δ(27) < SU(3)` Link Upgrade -/

/-- Generic `2n x 2n` block-unitary covariant link hopping beat
    `[[cos θ I_n, -i sin θ U_e], [-i sin θ U_eᴴ, cos θ I_n]]` on `Fin n ⊕ Fin n`. -/
noncomputable def ulbCovLinkBeat {n : ℕ} (θ : ℝ) (Ue : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ :=
  Matrix.fromBlocks
    ((Real.cos θ : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ))
    (-(Complex.I * (Real.sin θ : ℂ)) • Ue)
    (-(Complex.I * (Real.sin θ : ℂ)) • Ueᴴ)
    ((Real.cos θ : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ))

/-- Generic `2n x 2n` local vertex gauge transformation `diag(G_u, G_v)` on `Fin n ⊕ Fin n`. -/
def ulbBlockGauge {n : ℕ} (Gu Gv : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ :=
  Matrix.fromBlocks Gu 0 0 Gv

private theorem ulb_fromBlocks_mul {n : ℕ}
    (A B C D E F G H : Matrix (Fin n) (Fin n) ℂ) :
    Matrix.fromBlocks A B C D * Matrix.fromBlocks E F G H =
      Matrix.fromBlocks (A * E + B * G) (A * F + B * H)
                        (C * E + D * G) (C * F + D * H) := by
  ext x y
  rw [Matrix.mul_apply, Fintype.sum_sum_type]
  rcases x with i | i <;> rcases y with j | j <;>
    simp [Matrix.fromBlocks, Matrix.mul_apply]

private theorem ulb_fromBlocks_conjTranspose {n : ℕ}
    (A B C D : Matrix (Fin n) (Fin n) ℂ) :
    (Matrix.fromBlocks A B C D)ᴴ = Matrix.fromBlocks Aᴴ Cᴴ Bᴴ Dᴴ := by
  ext x y
  rcases x with i | i <;> rcases y with j | j <;>
    simp [Matrix.fromBlocks, Matrix.conjTranspose_apply]

private theorem ulb_fromBlocks_one {n : ℕ} :
    Matrix.fromBlocks (1 : Matrix (Fin n) (Fin n) ℂ) 0 0 (1 : Matrix (Fin n) (Fin n) ℂ) =
      (1 : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ) := by
  ext x y
  rcases x with i | i <;> rcases y with j | j
  · by_cases h : i = j
    · subst h; simp [Matrix.fromBlocks]
    · simp [Matrix.fromBlocks, h]
  · simp [Matrix.fromBlocks]
  · simp [Matrix.fromBlocks]
  · by_cases h : i = j
    · subst h; simp [Matrix.fromBlocks]
    · simp [Matrix.fromBlocks, h]

private theorem ulb_covLinkBeat_unitary {n : ℕ} (θ : ℝ) (Ue : Matrix (Fin n) (Fin n) ℂ)
    (hL : Ueᴴ * Ue = 1) (hR : Ue * Ueᴴ = 1) :
    (ulbCovLinkBeat θ Ue)ᴴ * ulbCovLinkBeat θ Ue = 1 ∧
    ulbCovLinkBeat θ Ue * (ulbCovLinkBeat θ Ue)ᴴ = 1 := by
  have hStarC : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarNegIS : star (-(Complex.I * (Real.sin θ : ℂ))) = Complex.I * (Real.sin θ : ℂ) := by
    rw [star_neg, star_mul, Complex.star_def, Complex.conj_ofReal, Complex.conj_I]
    ring
  have hI2 : Complex.I * Complex.I = -1 := Complex.I_mul_I
  have hRTrig : Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ = 1 := by
    have h := Real.sin_sq_add_cos_sq θ
    nlinarith
  have hC : (Real.cos θ : ℂ) * (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * (Real.sin θ : ℂ) = 1 := by
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add, hRTrig, Complex.ofReal_one]
  have hDag :
      (ulbCovLinkBeat θ Ue)ᴴ =
        Matrix.fromBlocks
          ((Real.cos θ : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ))
          ((Complex.I * (Real.sin θ : ℂ)) • Ue)
          ((Complex.I * (Real.sin θ : ℂ)) • Ueᴴ)
          ((Real.cos θ : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ)) := by
    unfold ulbCovLinkBeat
    rw [ulb_fromBlocks_conjTranspose]
    simp only [Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
      Matrix.conjTranspose_conjTranspose, hStarC, hStarNegIS]
  constructor
  · rw [hDag]
    unfold ulbCovLinkBeat
    rw [ulb_fromBlocks_mul, ← ulb_fromBlocks_one]
    simp only [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul, Matrix.mul_one,
      hL, hR, ← add_smul]
    congr 1
    · trans ((1 : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ))
      · exact congrArg (fun x : ℂ => x • (1 : Matrix (Fin n) (Fin n) ℂ))
          (by linear_combination hC - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
      · rw [one_smul]
    · trans ((0 : ℂ) • Ue)
      · exact congrArg (fun x : ℂ => x • Ue) (by ring)
      · rw [zero_smul]
    · trans ((0 : ℂ) • Ueᴴ)
      · exact congrArg (fun x : ℂ => x • Ueᴴ) (by ring)
      · rw [zero_smul]
    · trans ((1 : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ))
      · exact congrArg (fun x : ℂ => x • (1 : Matrix (Fin n) (Fin n) ℂ))
          (by linear_combination hC - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
      · rw [one_smul]
  · rw [hDag]
    unfold ulbCovLinkBeat
    rw [ulb_fromBlocks_mul, ← ulb_fromBlocks_one]
    simp only [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.one_mul, Matrix.mul_one,
      hL, hR, ← add_smul]
    congr 1
    · trans ((1 : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ))
      · exact congrArg (fun x : ℂ => x • (1 : Matrix (Fin n) (Fin n) ℂ))
          (by linear_combination hC - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
      · rw [one_smul]
    · trans ((0 : ℂ) • Ue)
      · exact congrArg (fun x : ℂ => x • Ue) (by ring)
      · rw [zero_smul]
    · trans ((0 : ℂ) • Ueᴴ)
      · exact congrArg (fun x : ℂ => x • Ueᴴ) (by ring)
      · rw [zero_smul]
    · trans ((1 : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ))
      · exact congrArg (fun x : ℂ => x • (1 : Matrix (Fin n) (Fin n) ℂ))
          (by linear_combination hC - (Real.sin θ : ℂ) * (Real.sin θ : ℂ) * hI2)
      · rw [one_smul]

private theorem ulb_covLinkBeat_gauge_cov {n : ℕ} (θ : ℝ)
    (Gu Gv Ue : Matrix (Fin n) (Fin n) ℂ)
    (hGu : Guᴴ * Gu = 1) (hGv : Gvᴴ * Gv = 1) :
    ulbBlockGauge Gu Gv * ulbCovLinkBeat θ Ue =
      ulbCovLinkBeat θ (Gu * Ue * Gvᴴ) * ulbBlockGauge Gu Gv := by
  unfold ulbBlockGauge ulbCovLinkBeat
  rw [ulb_fromBlocks_mul, ulb_fromBlocks_mul]
  simp only [Matrix.mul_zero, Matrix.zero_mul, smul_zero, add_zero, zero_add, Matrix.mul_smul,
    Matrix.smul_mul, Matrix.mul_one, Matrix.one_mul, Matrix.conjTranspose_mul,
    Matrix.conjTranspose_conjTranspose]
  congr 1
  · apply congrArg (fun M : Matrix (Fin n) (Fin n) ℂ => -(Complex.I * (Real.sin θ : ℂ)) • M)
    calc Gu * Ue = Gu * Ue * 1 := by rw [Matrix.mul_one]
      _ = Gu * Ue * (Gvᴴ * Gv) := by rw [hGv]
      _ = Gu * Ue * Gvᴴ * Gv := by simp only [Matrix.mul_assoc]
  · apply congrArg (fun M : Matrix (Fin n) (Fin n) ℂ => -(Complex.I * (Real.sin θ : ℂ)) • M)
    calc Gv * Ueᴴ = Gv * Ueᴴ * 1 := by rw [Matrix.mul_one]
      _ = Gv * Ueᴴ * (Guᴴ * Gu) := by rw [hGu]
      _ = Gv * (Ueᴴ * Guᴴ) * Gu := by simp only [Matrix.mul_assoc]

private theorem ulb_q8_comm_frobSq :
    Vibe.Base.LA.frobSqC
      (Vibe.Base.Q8.mat ⟨2, by decide⟩ * Vibe.Base.Q8.mat ⟨4, by decide⟩ -
       Vibe.Base.Q8.mat ⟨4, by decide⟩ * Vibe.Base.Q8.mat ⟨2, by decide⟩) = 8 := by
  have hM24 : Vibe.Base.Q8.mul ⟨2, by decide⟩ ⟨4, by decide⟩ = ⟨6, by decide⟩ := by decide
  have hM42 : Vibe.Base.Q8.mul ⟨4, by decide⟩ ⟨2, by decide⟩ = ⟨7, by decide⟩ := by decide
  have h24 : Vibe.Base.Q8.mat ⟨2, by decide⟩ * Vibe.Base.Q8.mat ⟨4, by decide⟩ =
      Vibe.Base.Q8.mat ⟨6, by decide⟩ := by
    rw [← Vibe.Base.Q8.mat_mul, hM24]
  have h42 : Vibe.Base.Q8.mat ⟨4, by decide⟩ * Vibe.Base.Q8.mat ⟨2, by decide⟩ =
      Vibe.Base.Q8.mat ⟨7, by decide⟩ := by
    rw [← Vibe.Base.Q8.mat_mul, hM42]
  have h7eq : Vibe.Base.Q8.mat ⟨7, by decide⟩ = -(Vibe.Base.Q8.mat ⟨6, by decide⟩) := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Vibe.Base.Q8.mat, Vibe.Base.Q8.matInt, Vibe.Base.Q8.gToC]
  have hDiff :
      Vibe.Base.Q8.mat ⟨2, by decide⟩ * Vibe.Base.Q8.mat ⟨4, by decide⟩ -
      Vibe.Base.Q8.mat ⟨4, by decide⟩ * Vibe.Base.Q8.mat ⟨2, by decide⟩ =
        ((2 : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ)) * Vibe.Base.Q8.mat ⟨6, by decide⟩ := by
    rw [h24, h42, h7eq, sub_neg_eq_add, Matrix.smul_mul, Matrix.one_mul, two_smul]
  rw [hDiff, Vibe.Base.LA.frobSqC_mul_right_unitary _ _ (Vibe.Base.Q8.mat_unit_right ⟨6, by decide⟩)]
  unfold Vibe.Base.LA.frobSqC
  rw [Fin.sum_univ_two, Fin.sum_univ_two, Fin.sum_univ_two]
  simp
  norm_num

private theorem ulb_d27_comm_frobSq :
    Vibe.Base.LA.frobSqC
      (DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩ *
         DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ -
       DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ *
         DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩) = 9 := by
  rcases DynamicalGauge3D4DSU3.thm_g34_delta27_su3_eisenstein_plaquette_qca with
    ⟨⟨hMul, hUnit⟩, ⟨hXZ, _⟩, _, _⟩
  have hZXUnit :
      (DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ *
        DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩) *
      (DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ *
        DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩)ᴴ = 1 := by
    rw [← hMul ⟨3, by decide⟩ ⟨9, by decide⟩]
    exact (hUnit _).2.1
  have hDiff :
      DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩ *
        DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ -
      DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ *
        DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩ =
      ((DynamicalGauge3D4DSU3.g34OmegaC - 1) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) *
        (DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ *
          DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩) := by
    rw [hXZ, Matrix.smul_mul, Matrix.one_mul, sub_smul, one_smul]
  rw [hDiff, Vibe.Base.LA.frobSqC_mul_right_unitary _ _ hZXUnit]
  have hOm1 :
      (DynamicalGauge3D4DSU3.g34OmegaC - 1).re ^ 2 +
      (DynamicalGauge3D4DSU3.g34OmegaC - 1).im ^ 2 = 3 := by
    have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hRe : (DynamicalGauge3D4DSU3.g34OmegaC - 1).re = -3 / 2 := by
      unfold DynamicalGauge3D4DSU3.g34OmegaC DynamicalGauge3D4DSU3.g34Sqrt3C
      simp
      norm_num
    have hIm : (DynamicalGauge3D4DSU3.g34OmegaC - 1).im = Real.sqrt 3 / 2 := by
      unfold DynamicalGauge3D4DSU3.g34OmegaC DynamicalGauge3D4DSU3.g34Sqrt3C
      simp
      ring
    rw [hRe, hIm]
    linear_combination (1 / 4 : ℝ) * hSq3
  have hDiag3 : ∀ z : ℂ,
      Vibe.Base.LA.frobSqC (z • (1 : Matrix (Fin 3) (Fin 3) ℂ)) = 3 * (z.re ^ 2 + z.im ^ 2) := by
    intro z
    unfold Vibe.Base.LA.frobSqC
    rw [Fin.sum_univ_three, Fin.sum_univ_three, Fin.sum_univ_three, Fin.sum_univ_three]
    simp
    ring
  rw [hDiag3, hOm1]
  norm_num

/-- Headline Theorem 4 (Non-Abelian `Q_8 < SU(2)` and Eisenstein `Δ(27) < SU(3)` Link Upgrade,
    Plaquette Covariance, Non-Abelian Commutators, and Casimir Flux-Tube Energy Ordering):
    1. **`Q_8 < SU(2)` Link Upgrade:** Exact block-unitarity of `ulbCovLinkBeat θ (Q8.mat e)`,
       exact local vertex gauge covariance `G(g_u, g_v) * U_link(θ, U_e) = U_link(θ, g_u U_e g_vᴴ) * G(g_u, g_v)`
       and closed plaquette trace invariance, Mathlib `specialUnitaryGroup` membership, and strictly
       nonzero non-Abelian commutator `‖[i, j]‖_F^2 = 8 > 0`.
    2. **`Δ(27) < SU(3)` Link Upgrade:** Exact block-unitarity and local vertex gauge covariance of
       `ulbCovLinkBeat θ (g34Delta27Mat e)`, closed triangular and square plaquette trace invariance,
       exact Weyl-Heisenberg relation `X * Z = ω • (Z * X)`, and strictly nonzero non-Abelian
       commutator `‖[X, Z]‖_F^2 = 9 > 0`.
    3. **Non-Abelian Flux-Tube Energy & Channeling Ordering:** Exact fundamental Casimirs
       `C_2(SU(2)) = 3/4` (`dfbSu2Casimir 1`) and `C_2(SU(3)) = 4/3` (`g34Su3Casimir 1 0`),
       strict energy ordering `0 < (g^2 / 2) C_2(SU(2)) < (g^2 / 2) C_2(SU(3))`, and strictly
       stronger transverse suppression `ulbJuncSideProb J ((g^2/2) C_2(SU(3))) < ulbJuncSideProb J ((g^2/2) C_2(SU(2)))`
       for all `J > 0, g^2 > 0`. -/
theorem thm_ulb_nonabelian_q8_delta27_link_upgrade :
    ((∀ (θ : ℝ) (e gu gv : Fin 8),
        (ulbCovLinkBeat θ (Vibe.Base.Q8.mat e))ᴴ * ulbCovLinkBeat θ (Vibe.Base.Q8.mat e) = 1 ∧
        ulbCovLinkBeat θ (Vibe.Base.Q8.mat e) * (ulbCovLinkBeat θ (Vibe.Base.Q8.mat e))ᴴ = 1 ∧
        ulbBlockGauge (Vibe.Base.Q8.mat gu) (Vibe.Base.Q8.mat gv) *
            ulbCovLinkBeat θ (Vibe.Base.Q8.mat e) =
          ulbCovLinkBeat θ (Vibe.Base.Q8.mat gu * Vibe.Base.Q8.mat e * (Vibe.Base.Q8.mat gv)ᴴ) *
            ulbBlockGauge (Vibe.Base.Q8.mat gu) (Vibe.Base.Q8.mat gv) ∧
        Vibe.Base.Q8.mat e ∈ Matrix.specialUnitaryGroup (Fin 2) ℂ) ∧
     (∀ (g h k : Fin 8) (U1 U2 U3 : Matrix (Fin 2) (Fin 2) ℂ),
        Matrix.trace
          ((Vibe.Base.Q8.mat g * U1 * (Vibe.Base.Q8.mat h)ᴴ) *
           (Vibe.Base.Q8.mat h * U2 * (Vibe.Base.Q8.mat k)ᴴ) *
           (Vibe.Base.Q8.mat k * U3 * (Vibe.Base.Q8.mat g)ᴴ)) =
        Matrix.trace (U1 * U2 * U3)) ∧
     Vibe.Base.Q8.mat ⟨2, by decide⟩ * Vibe.Base.Q8.mat ⟨4, by decide⟩ ≠
       Vibe.Base.Q8.mat ⟨4, by decide⟩ * Vibe.Base.Q8.mat ⟨2, by decide⟩ ∧
     Vibe.Base.LA.frobSqC
       (Vibe.Base.Q8.mat ⟨2, by decide⟩ * Vibe.Base.Q8.mat ⟨4, by decide⟩ -
        Vibe.Base.Q8.mat ⟨4, by decide⟩ * Vibe.Base.Q8.mat ⟨2, by decide⟩) = 8) ∧
    ((∀ (θ : ℝ) (e gu gv : Fin 27),
        (ulbCovLinkBeat θ (DynamicalGauge3D4DSU3.g34Delta27Mat e))ᴴ *
          ulbCovLinkBeat θ (DynamicalGauge3D4DSU3.g34Delta27Mat e) = 1 ∧
        ulbCovLinkBeat θ (DynamicalGauge3D4DSU3.g34Delta27Mat e) *
          (ulbCovLinkBeat θ (DynamicalGauge3D4DSU3.g34Delta27Mat e))ᴴ = 1 ∧
        ulbBlockGauge (DynamicalGauge3D4DSU3.g34Delta27Mat gu)
            (DynamicalGauge3D4DSU3.g34Delta27Mat gv) *
            ulbCovLinkBeat θ (DynamicalGauge3D4DSU3.g34Delta27Mat e) =
          ulbCovLinkBeat θ
            (DynamicalGauge3D4DSU3.g34Delta27Mat gu *
             DynamicalGauge3D4DSU3.g34Delta27Mat e *
             (DynamicalGauge3D4DSU3.g34Delta27Mat gv)ᴴ) *
            ulbBlockGauge (DynamicalGauge3D4DSU3.g34Delta27Mat gu)
              (DynamicalGauge3D4DSU3.g34Delta27Mat gv) ∧
        DynamicalGauge3D4DSU3.g34Delta27Mat e ∈ Matrix.specialUnitaryGroup (Fin 3) ℂ) ∧
     (∀ (g0 g1 g2 g3 : Fin 27) (U1 U2 U3 U4 : Matrix (Fin 3) (Fin 3) ℂ),
        Matrix.trace
          ((DynamicalGauge3D4DSU3.g34Delta27Mat g0 * U1 * (DynamicalGauge3D4DSU3.g34Delta27Mat g1)ᴴ) *
           (DynamicalGauge3D4DSU3.g34Delta27Mat g1 * U2 * (DynamicalGauge3D4DSU3.g34Delta27Mat g2)ᴴ) *
           (DynamicalGauge3D4DSU3.g34Delta27Mat g2 * U3 * (DynamicalGauge3D4DSU3.g34Delta27Mat g3)ᴴ) *
           (DynamicalGauge3D4DSU3.g34Delta27Mat g3 * U4 * (DynamicalGauge3D4DSU3.g34Delta27Mat g0)ᴴ)) =
        Matrix.trace (U1 * U2 * U3 * U4)) ∧
     DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩ *
       DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ =
       DynamicalGauge3D4DSU3.g34OmegaC •
         (DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ *
          DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩) ∧
     Vibe.Base.LA.frobSqC
       (DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩ *
          DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ -
        DynamicalGauge3D4DSU3.g34Delta27Mat ⟨3, by decide⟩ *
          DynamicalGauge3D4DSU3.g34Delta27Mat ⟨9, by decide⟩) = 9) ∧
    (DynamicalFermionGaugeBinding.dfbSu2Casimir 1 = 3 / 4 ∧
     DynamicalGauge3D4DSU3.g34Su3Casimir 1 0 = 4 / 3 ∧
     ∀ J g_sq : ℝ, 0 < J → 0 < g_sq →
       0 < (g_sq / 2) * DynamicalFermionGaugeBinding.dfbSu2Casimir 1 ∧
       (g_sq / 2) * DynamicalFermionGaugeBinding.dfbSu2Casimir 1 <
         (g_sq / 2) * DynamicalGauge3D4DSU3.g34Su3Casimir 1 0 ∧
       ulbJuncSideProb J ((g_sq / 2) * DynamicalGauge3D4DSU3.g34Su3Casimir 1 0) <
         ulbJuncSideProb J ((g_sq / 2) * DynamicalFermionGaugeBinding.dfbSu2Casimir 1)) := by
  rcases DynamicalGauge3D4DSU3.thm_g34_delta27_su3_eisenstein_plaquette_qca with
    ⟨⟨_, hD27Unit⟩, ⟨hD27XZ, _⟩, ⟨_, hD27Plaq4⟩, _⟩
  have hC2Su2 : DynamicalFermionGaugeBinding.dfbSu2Casimir 1 = 3 / 4 := by
    unfold DynamicalFermionGaugeBinding.dfbSu2Casimir
    norm_num
  have hC2Su3 : DynamicalGauge3D4DSU3.g34Su3Casimir 1 0 = 4 / 3 :=
    DynamicalGauge3D4DSU3.thm_g34_tier_c_continuum_su3_boundary.1.2.1.2
  refine ⟨⟨?_, Vibe.Base.Q8.plaq3_trace_inv, Vibe.Base.Q8.mat_nonabelian, ulb_q8_comm_frobSq⟩,
    ⟨?_, hD27Plaq4, hD27XZ, ulb_d27_comm_frobSq⟩, ⟨hC2Su2, hC2Su3, ?_⟩⟩
  · intro θ e gu gv
    have hU := ulb_covLinkBeat_unitary θ (Vibe.Base.Q8.mat e)
      (Vibe.Base.Q8.mat_unit_left e) (Vibe.Base.Q8.mat_unit_right e)
    have hCov := ulb_covLinkBeat_gauge_cov θ (Vibe.Base.Q8.mat gu) (Vibe.Base.Q8.mat gv)
      (Vibe.Base.Q8.mat e) (Vibe.Base.Q8.mat_unit_left gu) (Vibe.Base.Q8.mat_unit_left gv)
    exact ⟨hU.1, hU.2, hCov, Vibe.Base.MathlibBridges.q8Mat_mem_specialUnitaryGroup e⟩
  · intro θ e gu gv
    have hU := ulb_covLinkBeat_unitary θ (DynamicalGauge3D4DSU3.g34Delta27Mat e)
      (hD27Unit e).1 (hD27Unit e).2.1
    have hCov := ulb_covLinkBeat_gauge_cov θ (DynamicalGauge3D4DSU3.g34Delta27Mat gu)
      (DynamicalGauge3D4DSU3.g34Delta27Mat gv) (DynamicalGauge3D4DSU3.g34Delta27Mat e)
      (hD27Unit gu).1 (hD27Unit gv).1
    exact ⟨hU.1, hU.2, hCov, (hD27Unit e).2.2.2⟩
  · intro J g_sq hJ hg
    rw [hC2Su2, hC2Su3]
    refine ⟨by positivity, by linarith, ?_⟩
    exact thm_ulb_dynamical_flux_channeling_schur_bound.2.2.1 J
      ((g_sq / 2) * (3 / 4)) ((g_sq / 2) * (4 / 3)) hJ (by positivity) (by linarith)

/-! ## Section 5: Exact `ℤ[ζ_9][1/6]` Cyclotomic Link Closure, Norm Preservation & Reversibility -/

/-- Exact `GF(3)` / `Δ(27)` cube-root link phase `ω^k = ζ_9^{3k}` inside `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def ulbLinkPhaseCyc (k : ZMod 3) : NinthLoc6 :=
  match k.val with
  | 0 => NinthLoc6.one
  | 1 => NinthLoc6.omega
  | _ => NinthLoc6.conj NinthLoc6.omega

/-- Exact `ZMod 3` electric-flux squared energy (`0 ↦ 0`, `1, 2 ↦ 1`). -/
def ulbElecSqZ3 (e : ZMod 3) : ZMod 3 :=
  if e = 0 then 0 else 1

/-- Exact `ZMod 3` local Gauss-law sector `G(m, e) = e - m` on `Fin 2 × ZMod 3`. -/
def ulbCycGauss (x : Fin 2 × ZMod 3) : ZMod 3 :=
  x.2 - (x.1.val : ZMod 3)

/-- Exact `ℤ[ζ_9][1/6]` covariant 2-site `GF(3)`-link beat `U_cyc(p) = U_hop_cyc ∘ U_elec_cyc(p)`
    pairing the exact half-coin `(coinDiag, coinOff)` with covariant link shifts and `ω^{p E^2}`. -/
def ulbCycLinkBeat (p : ZMod 3) (ψ : Fin 2 × ZMod 3 → NinthLoc6) : Fin 2 × ZMod 3 → NinthLoc6 :=
  let φ : Fin 2 × ZMod 3 → NinthLoc6 := fun x => ulbLinkPhaseCyc (p * ulbElecSqZ3 x.2) * ψ x
  fun x =>
    if x.1.val = 0 then
      NinthLoc6.coinDiag * φ (0, x.2) + NinthLoc6.coinOff * φ (1, x.2 + 1)
    else
      NinthLoc6.coinOff * φ (0, x.2 - 1) + NinthLoc6.coinDiag * φ (1, x.2)

/-- Exact `ℤ[ζ_9][1/6]` inverse beat `U_cyc(p)⁻¹ = U_elec_cyc(-p) ∘ U_hop_cycᴴ`. -/
def ulbCycLinkBeatInv (p : ZMod 3) (ψ : Fin 2 × ZMod 3 → NinthLoc6) : Fin 2 × ZMod 3 → NinthLoc6 :=
  let φ : Fin 2 × ZMod 3 → NinthLoc6 := fun x =>
    if x.1.val = 0 then
      star NinthLoc6.coinDiag * ψ (0, x.2) +
      star NinthLoc6.coinOff * ψ (1, x.2 + 1)
    else
      star NinthLoc6.coinOff * ψ (0, x.2 - 1) +
      star NinthLoc6.coinDiag * ψ (1, x.2)
  fun x => ulbLinkPhaseCyc ((-p) * ulbElecSqZ3 x.2) * φ x

/-- Exact squared cyclotomic norm `∑_{x : Fin 2 × ZMod 3} star(ψ x) * ψ x` in `NinthLoc6`. -/
def ulbCycNormSq (ψ : Fin 2 × ZMod 3 → NinthLoc6) : NinthLoc6 :=
  ∑ x : Fin 2 × ZMod 3, star (ψ x) * ψ x

/-- Basis ket `|x_0⟩` over `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def ulbCycBasis (x₀ : Fin 2 × ZMod 3) (x : Fin 2 × ZMod 3) : NinthLoc6 :=
  if x = x₀ then 1 else 0

/-- Native `Δ(27)` generator `X` inside `Matrix (Fin 3) (Fin 3) NinthLoc6`. -/
def ulbDelta27XCyc : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j => if (i.val + 1) % 3 = j.val then 1 else 0

/-- Native `Δ(27)` generator `Z` inside `Matrix (Fin 3) (Fin 3) NinthLoc6`. -/
def ulbDelta27ZCyc : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j =>
    if i = j then
      match i.val with
      | 0 => NinthLoc6.one
      | 1 => NinthLoc6.omega
      | _ => NinthLoc6.conj NinthLoc6.omega
    else 0

private theorem ulb_linkPhaseCyc_pow_zeta9 (k : ZMod 3) :
    ulbLinkPhaseCyc k = (NinthLoc6.ofNinth Ninth.zeta9) ^ (3 * k.val) := by
  fin_cases k
  · exact Quot.sound (by decide)
  · exact Quot.sound (by decide)
  · exact Quot.sound (by decide)

private theorem ulb_linkPhaseCyc_unit (k : ZMod 3) :
    star (ulbLinkPhaseCyc k) * ulbLinkPhaseCyc k = 1 ∧
    ulbLinkPhaseCyc (-k) * ulbLinkPhaseCyc k = 1 ∧
    ulbLinkPhaseCyc k * ulbLinkPhaseCyc (-k) = 1 := by
  fin_cases k <;>
    exact ⟨Quot.sound (by decide), Quot.sound (by decide), Quot.sound (by decide)⟩

private theorem ulb_coinOff_ne_zero : NinthLoc6.coinOff ≠ 0 := by
  intro hZ
  have hIso : NinthLoc6.isZero NinthLoc6.coinOff := by
    rw [hZ]
    rfl
  change Ninth.mul ⟨0, 0, 0, -1, 0, 0⟩ (Ninth.ofInt 3) = Ninth.zero at hIso
  exact absurd hIso (by decide)

private theorem ulb_cyc_sum_zmod3 (f : ZMod 3 → NinthLoc6) :
    (∑ e : ZMod 3, f e) = f 0 + f 1 + f 2 := by
  have hUniv : (Finset.univ : Finset (ZMod 3)) = {0, 1, 2} := by decide
  have h0 : (0 : ZMod 3) ∉ ({1, 2} : Finset (ZMod 3)) := by decide
  have h1 : (1 : ZMod 3) ∉ ({2} : Finset (ZMod 3)) := by decide
  rw [hUniv, Finset.sum_insert h0, Finset.sum_insert h1, Finset.sum_singleton]
  ring

/-- Headline Theorem 5 (Exact `ℤ[ζ_9][1/6]` Cyclotomic Link Closure, Norm Preservation,
    Reversibility, All-Sector Gauss Conservation, and Native `Δ(27)` Algebra):
    1. Every `GF(3)` / `Δ(27)` link phase obeys `ω^k = ζ_9^{3k}` and `star(ω^k) * ω^k = 1`
       identically inside `NinthLoc6 = ℤ[ζ_9][1/6]` (zero floating-point approximation).
    2. Exact two-sided reversibility `U_cyc(p)⁻¹ (U_cyc(p) ψ) = ψ` and
       `U_cyc(p) (U_cyc(p)⁻¹ ψ) = ψ` for ALL `p : ZMod 3` and ALL `ψ : Fin 2 × ZMod 3 → NinthLoc6`.
    3. Exact cyclotomic norm preservation `∑ star(U_cyc(p) ψ x) * (U_cyc(p) ψ x) = ∑ star(ψ x) * ψ x`
       inside `ℤ[ζ_9][1/6]`.
    4. Exact local `ZMod 3` Gauss-sector preservation across ALL sectors `g : ZMod 3` (including
       non-singlet `g = 1, 2`) together with explicit nonzero non-singlet hopping
       `U_cyc(p) |0, 1⟩ (1, 2) ≠ 0` breaking 0-link single-site freezing.
    5. Exact native `Δ(27)` relation `X_cyc * Z_cyc = ω • (Z_cyc * X_cyc)` inside
       `Matrix (Fin 3) (Fin 3) NinthLoc6`. -/
theorem thm_ulb_exact_cyclotomic_bigint_link_preservation :
    (∀ k : ZMod 3,
      ulbLinkPhaseCyc k = (NinthLoc6.ofNinth Ninth.zeta9) ^ (3 * k.val) ∧
      star (ulbLinkPhaseCyc k) * ulbLinkPhaseCyc k = 1) ∧
    (∀ (p : ZMod 3) (ψ : Fin 2 × ZMod 3 → NinthLoc6),
      ulbCycLinkBeatInv p (ulbCycLinkBeat p ψ) = ψ ∧
      ulbCycLinkBeat p (ulbCycLinkBeatInv p ψ) = ψ) ∧
    (∀ (p : ZMod 3) (ψ : Fin 2 × ZMod 3 → NinthLoc6),
      ulbCycNormSq (ulbCycLinkBeat p ψ) = ulbCycNormSq ψ) ∧
    ((∀ (p g : ZMod 3) (ψ : Fin 2 × ZMod 3 → NinthLoc6),
        (∀ x, ulbCycGauss x ≠ g → ψ x = 0) →
        ∀ x, ulbCycGauss x ≠ g → ulbCycLinkBeat p ψ x = 0) ∧
     (∀ p : ZMod 3,
        ulbCycGauss ((0 : Fin 2), (1 : ZMod 3)) = 1 ∧
        ulbCycLinkBeat p (ulbCycBasis ((0 : Fin 2), (1 : ZMod 3))) ((1 : Fin 2), (2 : ZMod 3)) ≠ 0)) ∧
    (ulbDelta27XCyc * ulbDelta27ZCyc = NinthLoc6.omega • (ulbDelta27ZCyc * ulbDelta27XCyc)) := by
  have hCoinUnit1 :
      star NinthLoc6.coinDiag * NinthLoc6.coinDiag +
      star NinthLoc6.coinOff * NinthLoc6.coinOff = 1 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.1
  have hCoinUnit2 :
      star NinthLoc6.coinDiag * NinthLoc6.coinOff +
      star NinthLoc6.coinOff * NinthLoc6.coinDiag = 0 :=
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.2.1
  have hRev : ∀ (p : ZMod 3) (ψ : Fin 2 × ZMod 3 → NinthLoc6),
      ulbCycLinkBeatInv p (ulbCycLinkBeat p ψ) = ψ ∧
      ulbCycLinkBeat p (ulbCycLinkBeatInv p ψ) = ψ := by
    intro p ψ
    constructor
    · funext ⟨m, e⟩
      fin_cases m
      · unfold ulbCycLinkBeatInv ulbCycLinkBeat
        simp only [Fin.val_zero, Fin.val_one, ↓reduceIte, one_ne_zero]
        have hSub : e + 1 - 1 = e := by ring
        rw [hSub]
        have hPhase : ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (p * ulbElecSqZ3 e) = 1 := by
          have hNeg : -p * ulbElecSqZ3 e = -(p * ulbElecSqZ3 e) := by ring
          rw [hNeg]
          exact (ulb_linkPhaseCyc_unit _).2.1
        calc ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) *
              (star NinthLoc6.coinDiag * (NinthLoc6.coinDiag * (ulbLinkPhaseCyc (p * ulbElecSqZ3 e) * ψ (0, e)) +
                NinthLoc6.coinOff * (ulbLinkPhaseCyc (p * ulbElecSqZ3 (e + 1)) * ψ (1, e + 1))) +
               star NinthLoc6.coinOff * (NinthLoc6.coinOff * (ulbLinkPhaseCyc (p * ulbElecSqZ3 e) * ψ (0, e)) +
                NinthLoc6.coinDiag * (ulbLinkPhaseCyc (p * ulbElecSqZ3 (e + 1)) * ψ (1, e + 1))))
            = (ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (p * ulbElecSqZ3 e)) *
              (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ (0, e) +
              ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (p * ulbElecSqZ3 (e + 1)) *
              (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (1, e + 1) := by ring
          _ = 1 * 1 * ψ (0, e) + ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (p * ulbElecSqZ3 (e + 1)) * 0 * ψ (1, e + 1) := by
                rw [hPhase, hCoinUnit1, hCoinUnit2]
          _ = ψ (0, e) := by ring
      · unfold ulbCycLinkBeatInv ulbCycLinkBeat
        simp only [Fin.val_zero, Fin.val_one, ↓reduceIte, one_ne_zero]
        have hAdd : e - 1 + 1 = e := by ring
        rw [hAdd]
        have hPhase : ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (p * ulbElecSqZ3 e) = 1 := by
          have hNeg : -p * ulbElecSqZ3 e = -(p * ulbElecSqZ3 e) := by ring
          rw [hNeg]
          exact (ulb_linkPhaseCyc_unit _).2.1
        calc ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) *
              (star NinthLoc6.coinOff * (NinthLoc6.coinDiag * (ulbLinkPhaseCyc (p * ulbElecSqZ3 (e - 1)) * ψ (0, e - 1)) +
                NinthLoc6.coinOff * (ulbLinkPhaseCyc (p * ulbElecSqZ3 e) * ψ (1, e))) +
               star NinthLoc6.coinDiag * (NinthLoc6.coinOff * (ulbLinkPhaseCyc (p * ulbElecSqZ3 (e - 1)) * ψ (0, e - 1)) +
                NinthLoc6.coinDiag * (ulbLinkPhaseCyc (p * ulbElecSqZ3 e) * ψ (1, e))))
            = (ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (p * ulbElecSqZ3 e)) *
              (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ (1, e) +
              ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (p * ulbElecSqZ3 (e - 1)) *
              (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (0, e - 1) := by ring
          _ = 1 * 1 * ψ (1, e) + ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (p * ulbElecSqZ3 (e - 1)) * 0 * ψ (0, e - 1) := by
                rw [hPhase, hCoinUnit1, hCoinUnit2]
          _ = ψ (1, e) := by ring
    · funext ⟨m, e⟩
      fin_cases m
      · unfold ulbCycLinkBeat ulbCycLinkBeatInv
        simp only [Fin.val_zero, Fin.val_one, ↓reduceIte, one_ne_zero]
        have hSub : e + 1 - 1 = e := by ring
        rw [hSub]
        have hP0 : ulbLinkPhaseCyc (p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) = 1 := by
          have hNeg : -p * ulbElecSqZ3 e = -(p * ulbElecSqZ3 e) := by ring
          rw [hNeg]
          exact (ulb_linkPhaseCyc_unit _).2.2
        have hP1 : ulbLinkPhaseCyc (p * ulbElecSqZ3 (e + 1)) * ulbLinkPhaseCyc (-p * ulbElecSqZ3 (e + 1)) = 1 := by
          have hNeg : -p * ulbElecSqZ3 (e + 1) = -(p * ulbElecSqZ3 (e + 1)) := by ring
          rw [hNeg]
          exact (ulb_linkPhaseCyc_unit _).2.2
        calc NinthLoc6.coinDiag *
              (ulbLinkPhaseCyc (p * ulbElecSqZ3 e) *
                (ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) *
                  (star NinthLoc6.coinDiag * ψ (0, e) + star NinthLoc6.coinOff * ψ (1, e + 1)))) +
             NinthLoc6.coinOff *
              (ulbLinkPhaseCyc (p * ulbElecSqZ3 (e + 1)) *
                (ulbLinkPhaseCyc (-p * ulbElecSqZ3 (e + 1)) *
                  (star NinthLoc6.coinOff * ψ (0, e) + star NinthLoc6.coinDiag * ψ (1, e + 1))))
            = (ulbLinkPhaseCyc (p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (-p * ulbElecSqZ3 e)) *
                (NinthLoc6.coinDiag * (star NinthLoc6.coinDiag * ψ (0, e) + star NinthLoc6.coinOff * ψ (1, e + 1))) +
              (ulbLinkPhaseCyc (p * ulbElecSqZ3 (e + 1)) * ulbLinkPhaseCyc (-p * ulbElecSqZ3 (e + 1))) *
                (NinthLoc6.coinOff * (star NinthLoc6.coinOff * ψ (0, e) + star NinthLoc6.coinDiag * ψ (1, e + 1))) := by ring
          _ = 1 * (NinthLoc6.coinDiag * (star NinthLoc6.coinDiag * ψ (0, e) + star NinthLoc6.coinOff * ψ (1, e + 1))) +
              1 * (NinthLoc6.coinOff * (star NinthLoc6.coinOff * ψ (0, e) + star NinthLoc6.coinDiag * ψ (1, e + 1))) := by
                rw [hP0, hP1]
          _ = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ (0, e) +
              (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (1, e + 1) := by ring
          _ = 1 * ψ (0, e) + 0 * ψ (1, e + 1) := by rw [hCoinUnit1, hCoinUnit2]
          _ = ψ (0, e) := by ring
      · unfold ulbCycLinkBeat ulbCycLinkBeatInv
        simp only [Fin.val_zero, Fin.val_one, ↓reduceIte, one_ne_zero]
        have hAdd : e - 1 + 1 = e := by ring
        rw [hAdd]
        have hP0 : ulbLinkPhaseCyc (p * ulbElecSqZ3 (e - 1)) * ulbLinkPhaseCyc (-p * ulbElecSqZ3 (e - 1)) = 1 := by
          have hNeg : -p * ulbElecSqZ3 (e - 1) = -(p * ulbElecSqZ3 (e - 1)) := by ring
          rw [hNeg]
          exact (ulb_linkPhaseCyc_unit _).2.2
        have hP1 : ulbLinkPhaseCyc (p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) = 1 := by
          have hNeg : -p * ulbElecSqZ3 e = -(p * ulbElecSqZ3 e) := by ring
          rw [hNeg]
          exact (ulb_linkPhaseCyc_unit _).2.2
        calc NinthLoc6.coinOff *
              (ulbLinkPhaseCyc (p * ulbElecSqZ3 (e - 1)) *
                (ulbLinkPhaseCyc (-p * ulbElecSqZ3 (e - 1)) *
                  (star NinthLoc6.coinDiag * ψ (0, e - 1) + star NinthLoc6.coinOff * ψ (1, e)))) +
             NinthLoc6.coinDiag *
              (ulbLinkPhaseCyc (p * ulbElecSqZ3 e) *
                (ulbLinkPhaseCyc (-p * ulbElecSqZ3 e) *
                  (star NinthLoc6.coinOff * ψ (0, e - 1) + star NinthLoc6.coinDiag * ψ (1, e))))
            = (ulbLinkPhaseCyc (p * ulbElecSqZ3 (e - 1)) * ulbLinkPhaseCyc (-p * ulbElecSqZ3 (e - 1))) *
                (NinthLoc6.coinOff * (star NinthLoc6.coinDiag * ψ (0, e - 1) + star NinthLoc6.coinOff * ψ (1, e))) +
              (ulbLinkPhaseCyc (p * ulbElecSqZ3 e) * ulbLinkPhaseCyc (-p * ulbElecSqZ3 e)) *
                (NinthLoc6.coinDiag * (star NinthLoc6.coinOff * ψ (0, e - 1) + star NinthLoc6.coinDiag * ψ (1, e))) := by ring
          _ = 1 * (NinthLoc6.coinOff * (star NinthLoc6.coinDiag * ψ (0, e - 1) + star NinthLoc6.coinOff * ψ (1, e))) +
              1 * (NinthLoc6.coinDiag * (star NinthLoc6.coinOff * ψ (0, e - 1) + star NinthLoc6.coinDiag * ψ (1, e))) := by
                rw [hP0, hP1]
          _ = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) * ψ (1, e) +
              (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) * ψ (0, e - 1) := by ring
          _ = 1 * ψ (1, e) + 0 * ψ (0, e - 1) := by rw [hCoinUnit1, hCoinUnit2]
          _ = ψ (1, e) := by ring
  have hNorm : ∀ (p : ZMod 3) (ψ : Fin 2 × ZMod 3 → NinthLoc6),
      ulbCycNormSq (ulbCycLinkBeat p ψ) = ulbCycNormSq ψ := by
    intro p ψ
    let φ : Fin 2 × ZMod 3 → NinthLoc6 := fun x => ulbLinkPhaseCyc (p * ulbElecSqZ3 x.2) * ψ x
    have hPair : ∀ e : ZMod 3,
        star (ulbCycLinkBeat p ψ (0, e)) * ulbCycLinkBeat p ψ (0, e) +
        star (ulbCycLinkBeat p ψ (1, e + 1)) * ulbCycLinkBeat p ψ (1, e + 1) =
        star (φ (0, e)) * φ (0, e) +
        star (φ (1, e + 1)) * φ (1, e + 1) := by
      intro e
      have hSub : e + 1 - 1 = e := by ring
      have h0 : ulbCycLinkBeat p ψ (0, e) =
          NinthLoc6.coinDiag * φ (0, e) + NinthLoc6.coinOff * φ (1, e + 1) := by
        unfold ulbCycLinkBeat
        simp only [Fin.val_zero, ↓reduceIte, φ]
      have h1 : ulbCycLinkBeat p ψ (1, e + 1) =
          NinthLoc6.coinOff * φ (0, e) + NinthLoc6.coinDiag * φ (1, e + 1) := by
        unfold ulbCycLinkBeat
        simp only [Fin.val_one, one_ne_zero, ↓reduceIte, hSub, φ]
      rw [h0, h1]
      simp only [star_add, star_mul]
      calc (star (φ (0, e)) * star NinthLoc6.coinDiag + star (φ (1, e + 1)) * star NinthLoc6.coinOff) *
            (NinthLoc6.coinDiag * φ (0, e) + NinthLoc6.coinOff * φ (1, e + 1)) +
           (star (φ (0, e)) * star NinthLoc6.coinOff + star (φ (1, e + 1)) * star NinthLoc6.coinDiag) *
            (NinthLoc6.coinOff * φ (0, e) + NinthLoc6.coinDiag * φ (1, e + 1))
          = (star NinthLoc6.coinDiag * NinthLoc6.coinDiag + star NinthLoc6.coinOff * NinthLoc6.coinOff) *
              (star (φ (0, e)) * φ (0, e) + star (φ (1, e + 1)) * φ (1, e + 1)) +
            (star NinthLoc6.coinDiag * NinthLoc6.coinOff + star NinthLoc6.coinOff * NinthLoc6.coinDiag) *
              (star (φ (0, e)) * φ (1, e + 1) + star (φ (1, e + 1)) * φ (0, e)) := by ring
        _ = 1 * (star (φ (0, e)) * φ (0, e) + star (φ (1, e + 1)) * φ (1, e + 1)) +
            0 * (star (φ (0, e)) * φ (1, e + 1) + star (φ (1, e + 1)) * φ (0, e)) := by
              rw [hCoinUnit1, hCoinUnit2]
        _ = star (φ (0, e)) * φ (0, e) + star (φ (1, e + 1)) * φ (1, e + 1) := by ring
    have hPhi : ∀ x : Fin 2 × ZMod 3, star (φ x) * φ x = star (ψ x) * ψ x := by
      intro x
      dsimp only [φ]
      rw [star_mul]
      calc star (ψ x) * star (ulbLinkPhaseCyc (p * ulbElecSqZ3 x.2)) *
            (ulbLinkPhaseCyc (p * ulbElecSqZ3 x.2) * ψ x)
          = (star (ulbLinkPhaseCyc (p * ulbElecSqZ3 x.2)) * ulbLinkPhaseCyc (p * ulbElecSqZ3 x.2)) *
            (star (ψ x) * ψ x) := by ring
        _ = 1 * (star (ψ x) * ψ x) := by rw [(ulb_linkPhaseCyc_unit _).1]
        _ = star (ψ x) * ψ x := by ring
    unfold ulbCycNormSq
    rw [Fintype.sum_prod_type, Fin.sum_univ_two, ulb_cyc_sum_zmod3, ulb_cyc_sum_zmod3]
    rw [Fintype.sum_prod_type, Fin.sum_univ_two, ulb_cyc_sum_zmod3, ulb_cyc_sum_zmod3]
    have hp0 := hPair 0
    have hp1 := hPair 1
    have hp2 := hPair 2
    have hz0 : (0 : ZMod 3) + 1 = 1 := by decide
    have hz1 : (1 : ZMod 3) + 1 = 2 := by decide
    have hz2 : (2 : ZMod 3) + 1 = 0 := by decide
    rw [hz0] at hp0
    rw [hz1] at hp1
    rw [hz2] at hp2
    calc (star (ulbCycLinkBeat p ψ (0, 0)) * ulbCycLinkBeat p ψ (0, 0) +
          star (ulbCycLinkBeat p ψ (0, 1)) * ulbCycLinkBeat p ψ (0, 1) +
          star (ulbCycLinkBeat p ψ (0, 2)) * ulbCycLinkBeat p ψ (0, 2)) +
         (star (ulbCycLinkBeat p ψ (1, 0)) * ulbCycLinkBeat p ψ (1, 0) +
          star (ulbCycLinkBeat p ψ (1, 1)) * ulbCycLinkBeat p ψ (1, 1) +
          star (ulbCycLinkBeat p ψ (1, 2)) * ulbCycLinkBeat p ψ (1, 2))
        = (star (ulbCycLinkBeat p ψ (0, 0)) * ulbCycLinkBeat p ψ (0, 0) +
           star (ulbCycLinkBeat p ψ (1, 1)) * ulbCycLinkBeat p ψ (1, 1)) +
          (star (ulbCycLinkBeat p ψ (0, 1)) * ulbCycLinkBeat p ψ (0, 1) +
           star (ulbCycLinkBeat p ψ (1, 2)) * ulbCycLinkBeat p ψ (1, 2)) +
          (star (ulbCycLinkBeat p ψ (0, 2)) * ulbCycLinkBeat p ψ (0, 2) +
           star (ulbCycLinkBeat p ψ (1, 0)) * ulbCycLinkBeat p ψ (1, 0)) := by ring
      _ = (star (φ (0, 0)) * φ (0, 0) + star (φ (1, 1)) * φ (1, 1)) +
          (star (φ (0, 1)) * φ (0, 1) + star (φ (1, 2)) * φ (1, 2)) +
          (star (φ (0, 2)) * φ (0, 2) + star (φ (1, 0)) * φ (1, 0)) := by rw [hp0, hp1, hp2]
      _ = (star (ψ (0, 0)) * ψ (0, 0) + star (ψ (1, 1)) * ψ (1, 1)) +
          (star (ψ (0, 1)) * ψ (0, 1) + star (ψ (1, 2)) * ψ (1, 2)) +
          (star (ψ (0, 2)) * ψ (0, 2) + star (ψ (1, 0)) * ψ (1, 0)) := by
            rw [hPhi (0, 0), hPhi (1, 1), hPhi (0, 1), hPhi (1, 2), hPhi (0, 2), hPhi (1, 0)]
      _ = (star (ψ (0, 0)) * ψ (0, 0) + star (ψ (0, 1)) * ψ (0, 1) + star (ψ (0, 2)) * ψ (0, 2)) +
          (star (ψ (1, 0)) * ψ (1, 0) + star (ψ (1, 1)) * ψ (1, 1) + star (ψ (1, 2)) * ψ (1, 2)) := by ring
  refine ⟨fun k => ⟨ulb_linkPhaseCyc_pow_zeta9 k, (ulb_linkPhaseCyc_unit k).1⟩, hRev, hNorm, ⟨?_, ?_⟩, ?_⟩
  · intro p g ψ hSupp ⟨m, e⟩ hNe
    fin_cases m
    · have hG0 : ulbCycGauss ((0 : Fin 2), e) ≠ g := hNe
      have hG1 : ulbCycGauss ((1 : Fin 2), e + 1) ≠ g := by
        unfold ulbCycGauss at hNe ⊢
        simpa [Fin.val_zero, Fin.val_one] using hNe
      unfold ulbCycLinkBeat
      simp only [↓reduceIte, hSupp _ hG0, hSupp _ hG1, mul_zero, add_zero]
    · have hG1 : ulbCycGauss ((1 : Fin 2), e) ≠ g := hNe
      have hG0 : ulbCycGauss ((0 : Fin 2), e - 1) ≠ g := by
        unfold ulbCycGauss at hNe ⊢
        simpa [Fin.val_zero, Fin.val_one] using hNe
      unfold ulbCycLinkBeat
      simp only [one_ne_zero, ↓reduceIte, hSupp _ hG0, hSupp _ hG1, mul_zero, add_zero]
  · intro p
    refine ⟨by unfold ulbCycGauss; decide, ?_⟩
    have hVal :
        ulbCycLinkBeat p (ulbCycBasis ((0 : Fin 2), (1 : ZMod 3))) ((1 : Fin 2), (2 : ZMod 3)) =
          NinthLoc6.coinOff * ulbLinkPhaseCyc (p * ulbElecSqZ3 1) := by
      unfold ulbCycLinkBeat ulbCycBasis
      have hSub : (2 : ZMod 3) - 1 = 1 := by decide
      have hNePair : ((1 : Fin 2), (2 : ZMod 3)) ≠ ((0 : Fin 2), (1 : ZMod 3)) := by decide
      simp only [Fin.val_one, one_ne_zero, hSub, hNePair, ↓reduceIte,
        mul_one, mul_zero, add_zero]
    rw [hVal]
    intro hZero
    have hMulInv := congrArg (fun x => x * ulbLinkPhaseCyc (-(p * ulbElecSqZ3 1))) hZero
    simp only [zero_mul] at hMulInv
    rw [mul_assoc, (ulb_linkPhaseCyc_unit _).2.2, mul_one] at hMulInv
    exact ulb_coinOff_ne_zero hMulInv
  · ext i j
    rw [Matrix.mul_apply, Matrix.smul_apply, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;>
      simp [ulbDelta27XCyc, ulbDelta27ZCyc, smul_eq_mul] <;>
      exact Quot.sound (by decide)

/-! ## Section 6: Tier-C Epistemic Boundary (0-Link Bare `U` vs Minimal Link Beat vs Continuum `L^2(SU(3))`) -/

/-- Headline Theorem 6 (Sharp Epistemic Separation: 0-Link Bare `U` vs Minimal Link-Bearing QCA vs
    Continuum `L^2(SU(3))` 4D Yang-Mills):
    1. **0-Link Bare `U` (`d_link = 1`, Bridged to `DynamicalQECAndGaugeClosure`):**
       Every dock with occupancy `k ≥ 3` freezes `M_pair`, all `216` line-species parities
       `ℤ_2^{216}` remain conserved for all `t : ℕ` under `fockBeat9`, single-particle transverse
       transport vanishes identically under `fockBeat`, and bare-`U` efficiency `η = 1/16` fails
       BOTH Garg-Mermin CHSH (`< 2`) and Eberhard (`< 0`).
    2. **Minimal Link-Bearing `U_link` (`d_link ≥ 3`, Theorems 1-3):**
       Exact unitarity, full-space local Gauss conservation across singlet and non-singlet sectors,
       breaking of 0-link parity freezing, dynamical flux-tube transverse suppression
       `< J^2 / (ΔE^2 + J^2)`, and unconditioned Bell violation past both Eberhard (`2/3`) and
       Garg-Mermin (`2 (√2 - 1)`).
    3. **Tier-C Continuum `L^2(SU(3))`, Receiver-Free String Formation, & Minimal-Base Adoption
       Boundary (Bridged to `DynamicalGauge3D4DSU3`):**
       For every finite link dimension `d_link : ℕ` and every Casimir ceiling `M : ℝ`, continuum
       `L^2(SU(3))` admits irreps with `(dim(p, 0))^2 > d_link` and `C_2(p, 0) > M`, while finite
       subgroups `Δ(27)` and `Q_8` cap irrep dimensions at `d ≤ 3` and `d ≤ 2` respectively.
       Geodesic flux-tube channeling in the 2D multi-plaquette simulation relies on pinned static
       emitter-receiver Gauss charges (`q_bg[src] = q_bg[dst] = +1`) anchoring an initial electric
       string on a uniform-hopping (`J = 1`), zero-site-potential (`V(x) = 0`) lattice (whereas the
       source-only receiver-free control traps the excitation at the emitter). Continuum 4D
       Yang-Mills scaling, autonomous receiver-free string formation, and formal adoption of link
       registers into the minimal base rule remain explicit open boundaries. -/
-- [helper] Demoted from headline ledger: pure cross-module re-export boundary summary.
theorem thm_ulb_tier_c_zero_link_and_continuum_boundary :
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
     ulbChshUncond (1 / 16) 1 < 2 ∧
     (∀ r : ℝ, 0 < r → ulbEberhardJ (1 / 16) r < 0)) ∧
    ((∀ θ g_sq : ℝ,
        (ulbULink θ g_sq)ᴴ * ulbULink θ g_sq = 1 ∧
        ulbULink θ g_sq * ulbGauss0 = ulbGauss0 * ulbULink θ g_sq) ∧
     (∀ J ΔE : ℝ, 0 < J → 0 < ΔE → ulbJuncSideProb J ΔE < J ^ 2 / (ΔE ^ 2 + J ^ 2)) ∧
     (∀ η : ℝ, 0 < η → η ≤ 1 →
        ((∃ r : ℝ, 0 < r ∧ 0 < ulbEberhardJ η r) ↔ 2 / 3 < η)) ∧
     (∀ η : ℝ, 0 < η → (2 < ulbChshUncond η 1 ↔ 2 * (Real.sqrt 2 - 1) < η))) ∧
    ((∀ M : ℝ, ∃ p : ℕ, M < DynamicalGauge3D4DSU3.g34Su3Casimir p 0) ∧
     (∀ dLink : ℕ, ∃ p : ℕ, dLink < (DynamicalGauge3D4DSU3.g34Su3IrrepDim p 0) ^ 2) ∧
     (∀ d : ℕ, d ∣ 27 → d ^ 2 ≤ 27 - Fintype.card (Fin 3 × Fin 3) → d ≤ 3) ∧
     (∀ d : ℕ, d ∣ 8 → d ^ 2 ≤ 8 - 4 → d = 1 ∨ d = 2) ∧
     (1 < (3 : ℕ) ∧ (3 : ℕ) < 8 ∧ (8 : ℕ) < 27)) := by
  rcases DynamicalQECAndGaugeClosure.thm_dqg_k_ge_3_and_finite_density_bare_u_obstruction with
    ⟨⟨hOcc3, _, _, _⟩, ⟨_, _, hPar216, _, hCard216⟩, ⟨_, _, hZeroTrans⟩⟩
  rcases DynamicalGauge3D4DSU3.thm_g34_tier_c_continuum_su3_boundary with
    ⟨_, ⟨hUnbCas, hUnbDim⟩, ⟨_, _, _, hD27Cap⟩, ⟨_, _, hQ8Cap, _⟩⟩
  refine ⟨⟨hOcc3, hPar216, hCard216, hZeroTrans,
      thm_ulb_unconditioned_chsh_eberhard_garg_mermin.2.2.2.2.1,
      thm_ulb_unconditioned_chsh_eberhard_garg_mermin.2.2.2.2.2⟩,
    ⟨fun θ g_sq => ⟨(thm_ulb_link_beat_unitarity_and_local_gauss.1 θ g_sq).1,
        (thm_ulb_link_beat_unitarity_and_local_gauss.2.1 θ g_sq).1⟩,
      fun J ΔE hJ hE => (thm_ulb_dynamical_flux_channeling_schur_bound.2.1 J ΔE hJ hE).2.1,
      thm_ulb_unconditioned_chsh_eberhard_garg_mermin.2.2.2.1.2.2.2.2.2.1,
      thm_ulb_unconditioned_chsh_eberhard_garg_mermin.2.2.1.2⟩,
    ⟨hUnbCas, hUnbDim, hD27Cap, hQ8Cap, by decide⟩⟩

end UnifiedLinkBeatAndBellTransport
end Vibe
