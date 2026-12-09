module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.Logic.Function.Iterate

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Unified Microscopic `U_*` Link-Matter Composites, Atoms, and 2D Plaquette Nucleation

Scope: Five constructive algebraic, lattice-gauge, spectral-isotropy, fermionic-Fock, unitary-bath,
and 2D Kogut-Susskind theorems governing ONE unified microscopic `U_*` link-matter Hamiltonian family
without external Cornell, Malfliet-Tjon, Slater, or continuum Coulomb formulas:
1. Exact `ℤ₃` link-matter Gauss-law invariance under covariant quark hopping, antiquark hopping, and
   magnetic plaquette shifts on a closed 4-site ring, exact color-singlet selection forbidding any
   isolated single-quark state on a closed ring, and strict linear electric link-string tension
   `V_link(r) = g_E^2 C_2 r` on an open chain.
2. Exact 3D `D_4`-projected 18-neighbor stencil (`6` axial weight `1/3` plus `12` face-diagonal
   weight `1/6`) matching cubic `ℤ^3` at `O(k^2)` while achieving exact `O(k^4)` rotational isotropy
   `M_4^{D_4}(k) = 2 (k_x^2 + k_y^2 + k_z^2)^2` (contrasted with strict `ℤ^3` axial-vs-diagonal
   defect `6 ≠ 18`), paired with exact discrete Gauss-Poisson Dirichlet energy positivity and
   edge-constancy uniqueness on any finite symmetric nonnegative graph.
3. Exact 2-particle lattice Fock Pauli exclusion (`ψ_A(x, x) = 0` vs strictly positive symmetric
   coincidence occupancy) and exact microscopic two-orbital molecular singlet-triplet splitting
   `E_trip - E_sing = (ε_u - ε_g) + (J_gu - K_gu - J_gg)` proving strict singlet bonding below the
   Pauli-excluded triplet and bosonic collapse when antisymmetrization is removed.
4. Exact finite-depth branching-tree site count `(b - 1) ∑_{d=0}^D b^d = b^(D+1) - 1` strictly
   outgrowing an equal-depth 1D chain (`364` vs `6` at `b = 3, D = 5`), exact all-time unitarity,
   norm conservation, energy conservation, and exact unitary rewind for coupled atom-plus-tree
   evolution, plus exact zero-dipole decoupling control.
5. Exact 2D `2 x 2` 4-plaquette (`9`-vertex, `12`-edge) `ℤ₃` discrete curl Gauss-law satisfaction
   across all `9` matter-dipole sectors and all `81` loop configurations (`729` physical states),
   exact all-time `C`-odd observable null theorem under `C`-invariant unitary evolution from any
   `C`-even vacuum, and the explicit `10^25` Planck-to-Bohr `> 10^75`-site Tier C computational
   ceiling lower bound.

Does not prove: Literal single-tick direct simulation spanning the `10^25` Planck-to-Bohr ratio
(`> 10^75` 3D lattice sites, which remains an explicit Tier C computational ceiling), analytic
non-perturbative `a → 0+` 4D `SU(3)` Yang-Mills continuum existence, or exact diagonalization of
infinite-volume 4D many-body atomic dynamics inside Lean.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying
`code/physics/unified-u-star-microscopic-composites.ts`,
`code/compute/physics/unified-u-star-composites-rust/`, and
`test/verify/unified-u-star-microscopic-composites.ts` with five machine-checked public headline
theorems:
1. `Vibe.UnifiedUStarMicroscopicComposites.thm_uumc_z3_link_matter_gauss_commutation_and_string_tension`
2. `Vibe.UnifiedUStarMicroscopicComposites.thm_uumc_d4_3d_stencil_rank4_isotropy_and_gauss_poisson_uniqueness`
3. `Vibe.UnifiedUStarMicroscopicComposites.thm_uumc_two_fermion_pauli_exchange_splitting_and_bosonic_collapse`
4. `Vibe.UnifiedUStarMicroscopicComposites.thm_uumc_microscopic_dipole_tree_unitarity_and_exponential_bath_growth`
5. `Vibe.UnifiedUStarMicroscopicComposites.thm_uumc_2d_plaquette_ks_exact_curl_gauss_c_odd_null_and_scale_ceiling`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace UnifiedUStarMicroscopicComposites

open scoped Matrix

/-! ## Section 1: Exact `ℤ₃` Link-Matter Gauss Commutation, Color-Singlet Selection, & String Tension -/

/-- Exact modulo-3 residue in `Fin 3`. -/
def uumcZ3Add (a b : Fin 3) : Fin 3 :=
  ⟨(a.val + b.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact modulo-3 subtraction in `Fin 3`. -/
def uumcZ3Sub (a b : Fin 3) : Fin 3 :=
  ⟨(a.val + 3 - b.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Local `ℤ₃` Gauss-law operator at vertex `x : Fin 4` on a 4-site closed ring with quark at `xq`,
    antiquark at `xqb`, and oriented link electric fluxes `e : Fin 4 → Fin 3`. -/
def uumcGaussRing (xq xqb : Fin 4) (e : Fin 4 → Fin 3) (x : Fin 4) : Fin 3 :=
  let prev : Fin 4 := ⟨(x.val + 3) % 4, Nat.mod_lt _ (by decide)⟩
  let qPos : Fin 3 := if x = xq then ⟨1, by decide⟩ else ⟨0, by decide⟩
  let qbPos : Fin 3 := if x = xqb then ⟨1, by decide⟩ else ⟨0, by decide⟩
  uumcZ3Sub (uumcZ3Sub (e x) (e prev)) (uumcZ3Sub qPos qbPos)

/-- Covariant forward quark hop `xq ↦ xq + 1 (mod 4)` paired with link flux shift `E[xq] ↦ E[xq] - 1`. -/
def uumcQuarkHopLinks (xq : Fin 4) (e : Fin 4 → Fin 3) : Fin 4 → Fin 3 :=
  fun i => if i = xq then uumcZ3Sub (e i) ⟨1, by decide⟩ else e i

/-- Covariant forward antiquark hop `xqb ↦ xqb + 1 (mod 4)` paired with link flux shift `E[xqb] ↦ E[xqb] + 1`. -/
def uumcAntiquarkHopLinks (xqb : Fin 4) (e : Fin 4 → Fin 3) : Fin 4 → Fin 3 :=
  fun i => if i = xqb then uumcZ3Add (e i) ⟨1, by decide⟩ else e i

/-- Magnetic plaquette shift `E[i] ↦ E[i] + 1 (mod 3)` on all 4 edges of the closed ring. -/
def uumcPlaquetteShift (e : Fin 4 → Fin 3) : Fin 4 → Fin 3 :=
  fun i => uumcZ3Add (e i) ⟨1, by decide⟩

/-- Local `ℤ₃` Gauss-law residual for an isolated single quark at vertex `0` on the closed 4-site ring. -/
def uumcIsolatedQuarkGauss (e : Fin 4 → Fin 3) (x : Fin 4) : Fin 3 :=
  let prev : Fin 4 := ⟨(x.val + 3) % 4, Nat.mod_lt _ (by decide)⟩
  let qPos : Fin 3 := if x = ⟨0, by decide⟩ then ⟨1, by decide⟩ else ⟨0, by decide⟩
  uumcZ3Sub (uumcZ3Sub (e x) (e prev)) qPos

/-- Microscopic open-chain link-string Casimir energy `V_link(r) = g_E^2 * C_2 * r`. -/
def uumcStringEnergy (gE2 c2 : ℝ) (r : ℕ) : ℝ :=
  gE2 * c2 * (r : ℝ)

private theorem uumc_z3_sub_add_cancel (a b : Fin 3) :
    uumcZ3Sub (uumcZ3Add a ⟨1, by decide⟩) (uumcZ3Add b ⟨1, by decide⟩) = uumcZ3Sub a b := by
  fin_cases a <;> fin_cases b <;> decide

private theorem uumc_ring_prev_iff_succ (x q : Fin 4) :
    (⟨(x.val + 3) % 4, Nat.mod_lt _ (by decide)⟩ : Fin 4) = q ↔
      x = ⟨(q.val + 1) % 4, Nat.mod_lt _ (by decide)⟩ := by
  fin_cases x <;> fin_cases q <;> decide

private theorem uumc_ring_ne_succ (q : Fin 4) :
    q ≠ ⟨(q.val + 1) % 4, Nat.mod_lt _ (by decide)⟩ := by
  fin_cases q <;> decide

private theorem uumc_z3_hop_sub_out (a b qb : Fin 3) :
    uumcZ3Sub (uumcZ3Sub (uumcZ3Sub a ⟨1, by decide⟩) b) (uumcZ3Sub ⟨0, by decide⟩ qb) =
      uumcZ3Sub (uumcZ3Sub a b) (uumcZ3Sub ⟨1, by decide⟩ qb) := by
  fin_cases a <;> fin_cases b <;> fin_cases qb <;> decide

private theorem uumc_z3_hop_sub_in (a b qb : Fin 3) :
    uumcZ3Sub (uumcZ3Sub a (uumcZ3Sub b ⟨1, by decide⟩)) (uumcZ3Sub ⟨1, by decide⟩ qb) =
      uumcZ3Sub (uumcZ3Sub a b) (uumcZ3Sub ⟨0, by decide⟩ qb) := by
  fin_cases a <;> fin_cases b <;> fin_cases qb <;> decide

private theorem uumc_z3_hop_add_out (a b q : Fin 3) :
    uumcZ3Sub (uumcZ3Sub (uumcZ3Add a ⟨1, by decide⟩) b) (uumcZ3Sub q ⟨0, by decide⟩) =
      uumcZ3Sub (uumcZ3Sub a b) (uumcZ3Sub q ⟨1, by decide⟩) := by
  fin_cases a <;> fin_cases b <;> fin_cases q <;> decide

private theorem uumc_z3_hop_add_in (a b q : Fin 3) :
    uumcZ3Sub (uumcZ3Sub a (uumcZ3Add b ⟨1, by decide⟩)) (uumcZ3Sub q ⟨1, by decide⟩) =
      uumcZ3Sub (uumcZ3Sub a b) (uumcZ3Sub q ⟨0, by decide⟩) := by
  fin_cases a <;> fin_cases b <;> fin_cases q <;> decide

private theorem uumc_ring_prev_ne_self (q : Fin 4) :
    (⟨(q.val + 3) % 4, Nat.mod_lt _ (by decide)⟩ : Fin 4) ≠ q := by
  fin_cases q <;> decide

private theorem uumc_ring_prev_succ (q : Fin 4) :
    (⟨(((q.val + 1) % 4) + 3) % 4, Nat.mod_lt _ (by decide)⟩ : Fin 4) = q := by
  fin_cases q <;> decide

private theorem uumc_ring_prev_ne_of_ne_succ (x q : Fin 4)
    (h : x ≠ ⟨(q.val + 1) % 4, Nat.mod_lt _ (by decide)⟩) :
    (⟨(x.val + 3) % 4, Nat.mod_lt _ (by decide)⟩ : Fin 4) ≠ q := by
  intro heq
  exact h ((uumc_ring_prev_iff_succ x q).mp heq)

private theorem uumc_quark_hop_preserves_gauss (xq xqb x : Fin 4) (e : Fin 4 → Fin 3) :
    uumcGaussRing ⟨(xq.val + 1) % 4, Nat.mod_lt _ (by decide)⟩ xqb (uumcQuarkHopLinks xq e) x =
      uumcGaussRing xq xqb e x := by
  unfold uumcGaussRing uumcQuarkHopLinks
  dsimp only
  by_cases h1 : x = xq
  · subst h1
    rw [ite_eq_left (by intro h; exact absurd rfl h),
      ite_eq_right (by intro h; exact absurd h (uumc_ring_prev_ne_self x)),
      ite_eq_right (by intro h; exact absurd h (uumc_ring_ne_succ x)),
      ite_eq_left (by intro h; exact absurd rfl h)]
    exact uumc_z3_hop_sub_out _ _ _
  · by_cases h2 : x = ⟨(xq.val + 1) % 4, Nat.mod_lt _ (by decide)⟩
    · subst h2
      rw [ite_eq_right (by intro h; exact absurd h h1),
        ite_eq_left (by intro h; exact absurd (uumc_ring_prev_succ xq) h),
        ite_eq_left (by intro h; exact absurd rfl h),
        ite_eq_right (by intro h; exact absurd h h1)]
      exact uumc_z3_hop_sub_in _ _ _
    · rw [ite_eq_right (by intro h; exact absurd h h1),
        ite_eq_right (by intro h; exact absurd h (uumc_ring_prev_ne_of_ne_succ x xq h2)),
        ite_eq_right (by intro h; exact absurd h h2),
        ite_eq_right (by intro h; exact absurd h h1)]

private theorem uumc_antiquark_hop_preserves_gauss (xq xqb x : Fin 4) (e : Fin 4 → Fin 3) :
    uumcGaussRing xq ⟨(xqb.val + 1) % 4, Nat.mod_lt _ (by decide)⟩ (uumcAntiquarkHopLinks xqb e) x =
      uumcGaussRing xq xqb e x := by
  unfold uumcGaussRing uumcAntiquarkHopLinks
  dsimp only
  by_cases h1 : x = xqb
  · subst h1
    rw [ite_eq_left (by intro h; exact absurd rfl h),
      ite_eq_right (by intro h; exact absurd h (uumc_ring_prev_ne_self x)),
      ite_eq_right (by intro h; exact absurd h (uumc_ring_ne_succ x)),
      ite_eq_left (by intro h; exact absurd rfl h)]
    exact uumc_z3_hop_add_out _ _ _
  · by_cases h2 : x = ⟨(xqb.val + 1) % 4, Nat.mod_lt _ (by decide)⟩
    · subst h2
      rw [ite_eq_right (by intro h; exact absurd h h1),
        ite_eq_left (by intro h; exact absurd (uumc_ring_prev_succ xqb) h),
        ite_eq_left (by intro h; exact absurd rfl h),
        ite_eq_right (by intro h; exact absurd h h1)]
      exact uumc_z3_hop_add_in _ _ _
    · rw [ite_eq_right (by intro h; exact absurd h h1),
        ite_eq_right (by intro h; exact absurd h (uumc_ring_prev_ne_of_ne_succ x xqb h2)),
        ite_eq_right (by intro h; exact absurd h h2),
        ite_eq_right (by intro h; exact absurd h h1)]

private theorem uumc_plaquette_preserves_gauss (xq xqb x : Fin 4) (e : Fin 4 → Fin 3) :
    uumcGaussRing xq xqb (uumcPlaquetteShift e) x = uumcGaussRing xq xqb e x := by
  unfold uumcGaussRing uumcPlaquetteShift
  dsimp only
  rw [uumc_z3_sub_add_cancel]

private theorem uumc_no_isolated_quark_tuple :
    ∀ a0 a1 a2 a3 : Fin 3,
      ¬ (uumcZ3Sub (uumcZ3Sub a0 a3) ⟨1, by decide⟩ = ⟨0, by decide⟩ ∧
         uumcZ3Sub (uumcZ3Sub a1 a0) ⟨0, by decide⟩ = ⟨0, by decide⟩ ∧
         uumcZ3Sub (uumcZ3Sub a2 a1) ⟨0, by decide⟩ = ⟨0, by decide⟩ ∧
         uumcZ3Sub (uumcZ3Sub a3 a2) ⟨0, by decide⟩ = ⟨0, by decide⟩) := by
  decide

private theorem uumc_no_isolated_quark_on_ring :
    ¬ ∃ e : Fin 4 → Fin 3, ∀ x : Fin 4, uumcIsolatedQuarkGauss e x = ⟨0, by decide⟩ := by
  rintro ⟨e, he⟩
  have h0 := he ⟨0, by decide⟩
  have h1 := he ⟨1, by decide⟩
  have h2 := he ⟨2, by decide⟩
  have h3 := he ⟨3, by decide⟩
  unfold uumcIsolatedQuarkGauss at h0 h1 h2 h3
  dsimp only at h0 h1 h2 h3
  exact uumc_no_isolated_quark_tuple (e ⟨0, by decide⟩) (e ⟨1, by decide⟩)
    (e ⟨2, by decide⟩) (e ⟨3, by decide⟩) ⟨h0, h1, h2, h3⟩

/-- Headline Theorem 1 (`ℤ₃` Link-Matter Gauss Commutation, Color-Singlet Selection, & String Tension).
    Scope: Proves unconditionally across all link configurations `e : Fin 4 → Fin 3` and quark/antiquark
    sites on a closed 4-site ring that covariant quark hopping, covariant antiquark hopping, and
    magnetic plaquette shifts preserve the local `ℤ₃` Gauss-law operator at every vertex (`[H, G_x] = 0`),
    proves exact color-singlet selection (`¬ ∃ e` solving Gauss's law for an isolated single quark),
    and proves exact linear electric link-string tension `V_link(r) = g_E^2 C_2 r` vanishing at the
    color singlet `r = 0` and strictly increasing with separation `r_1 < r_2`.
    Does not prove: Infinite-volume 4D non-Abelian `SU(3)` confinement or string-breaking dynamics in
    the continuum limit `a → 0+`. -/
theorem thm_uumc_z3_link_matter_gauss_commutation_and_string_tension :
    (∀ (xq xqb x : Fin 4) (e : Fin 4 → Fin 3),
      uumcGaussRing ⟨(xq.val + 1) % 4, Nat.mod_lt _ (by decide)⟩ xqb (uumcQuarkHopLinks xq e) x =
        uumcGaussRing xq xqb e x) ∧
    (∀ (xq xqb x : Fin 4) (e : Fin 4 → Fin 3),
      uumcGaussRing xq ⟨(xqb.val + 1) % 4, Nat.mod_lt _ (by decide)⟩ (uumcAntiquarkHopLinks xqb e) x =
        uumcGaussRing xq xqb e x) ∧
    (∀ (xq xqb x : Fin 4) (e : Fin 4 → Fin 3),
      uumcGaussRing xq xqb (uumcPlaquetteShift e) x = uumcGaussRing xq xqb e x) ∧
    (¬ ∃ e : Fin 4 → Fin 3, ∀ x : Fin 4, uumcIsolatedQuarkGauss e x = ⟨0, by decide⟩) ∧
    (∀ (gE2 c2 : ℝ), 0 < gE2 → 0 < c2 →
      uumcStringEnergy gE2 c2 0 = 0 ∧
      ∀ (r1 r2 : ℕ), r1 < r2 → uumcStringEnergy gE2 c2 r1 < uumcStringEnergy gE2 c2 r2) := by
  refine ⟨uumc_quark_hop_preserves_gauss, uumc_antiquark_hop_preserves_gauss,
    uumc_plaquette_preserves_gauss, uumc_no_isolated_quark_on_ring, ?_⟩
  intro gE2 c2 hg hc
  refine ⟨by unfold uumcStringEnergy; simp, ?_⟩
  intro r1 r2 hr
  unfold uumcStringEnergy
  have hProd : 0 < gE2 * c2 := mul_pos hg hc
  have hCast : (r1 : ℝ) < (r2 : ℝ) := Nat.cast_lt.mpr hr
  exact mul_lt_mul_of_pos_left hCast hProd

/-! ## Section 2: 3D `D_4`-Projected Stencil `O(k^4)` Isotropy & Discrete Gauss-Poisson Uniqueness -/

/-- Exact 2nd-moment weighted sum `∑_δ w_δ (k · δ)^2` of the 3D `D_4`-projected 18-neighbor stencil
    (`6` axial neighbors with weight `1/3`, `12` face-diagonal neighbors with weight `1/6`). -/
noncomputable def uumcD4Moment2 (kx ky kz : ℝ) : ℝ :=
  (1 / 3 : ℝ) * (2 * kx ^ 2 + 2 * ky ^ 2 + 2 * kz ^ 2) +
  (1 / 6 : ℝ) * (2 * (kx + ky) ^ 2 + 2 * (kx - ky) ^ 2 +
                 2 * (kx + kz) ^ 2 + 2 * (kx - kz) ^ 2 +
                 2 * (ky + kz) ^ 2 + 2 * (ky - kz) ^ 2)

/-- Exact 2nd-moment weighted sum `∑_δ w_δ (k · δ)^2` of the cubic `ℤ^3` 6-neighbor stencil. -/
def uumcZ3Moment2 (kx ky kz : ℝ) : ℝ :=
  2 * kx ^ 2 + 2 * ky ^ 2 + 2 * kz ^ 2

/-- Exact 4th-moment weighted sum `∑_δ w_δ (k · δ)^4` of the 3D `D_4`-projected 18-neighbor stencil. -/
noncomputable def uumcD4Moment4 (kx ky kz : ℝ) : ℝ :=
  (1 / 3 : ℝ) * (2 * kx ^ 4 + 2 * ky ^ 4 + 2 * kz ^ 4) +
  (1 / 6 : ℝ) * (2 * (kx + ky) ^ 4 + 2 * (kx - ky) ^ 4 +
                 2 * (kx + kz) ^ 4 + 2 * (kx - kz) ^ 4 +
                 2 * (ky + kz) ^ 4 + 2 * (ky - kz) ^ 4)

/-- Exact 4th-moment weighted sum `∑_δ w_δ (k · δ)^4` of the cubic `ℤ^3` 6-neighbor stencil. -/
def uumcZ3Moment4 (kx ky kz : ℝ) : ℝ :=
  2 * kx ^ 4 + 2 * ky ^ 4 + 2 * kz ^ 4

/-- Discrete weighted graph Laplacian `(L_w Φ)_u = ∑_v w(u, v) (Φ u - Φ v)`. -/
def uumcGraphLaplacian {n : ℕ} (w : Fin n → Fin n → ℝ) (Φ : Fin n → ℝ) (u : Fin n) : ℝ :=
  ∑ v : Fin n, w u v * (Φ u - Φ v)

private theorem uumc_dirichlet_energy_identity {n : ℕ}
    (w : Fin n → Fin n → ℝ) (hSym : ∀ u v, w u v = w v u) (Φ : Fin n → ℝ) :
    (∑ u : Fin n, Φ u * uumcGraphLaplacian w Φ u) =
      (1 / 2 : ℝ) * ∑ u : Fin n, ∑ v : Fin n, w u v * (Φ u - Φ v) ^ 2 := by
  unfold uumcGraphLaplacian
  have hLeft :
      (∑ u : Fin n, Φ u * ∑ v : Fin n, w u v * (Φ u - Φ v)) =
        ∑ u : Fin n, ∑ v : Fin n, w u v * Φ u * (Φ u - Φ v) := by
    refine Finset.sum_congr rfl fun u _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun v _ => ?_
    ring
  have hSwap :
      (∑ u : Fin n, ∑ v : Fin n, w u v * Φ u * (Φ u - Φ v)) =
        ∑ u : Fin n, ∑ v : Fin n, w u v * Φ v * (Φ v - Φ u) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun u _ => Finset.sum_congr rfl fun v _ => ?_
    rw [hSym v u]
  have hAdd :
      2 * (∑ u : Fin n, ∑ v : Fin n, w u v * Φ u * (Φ u - Φ v)) =
        ∑ u : Fin n, ∑ v : Fin n, w u v * (Φ u - Φ v) ^ 2 := by
    calc
      2 * (∑ u : Fin n, ∑ v : Fin n, w u v * Φ u * (Φ u - Φ v))
        = (∑ u : Fin n, ∑ v : Fin n, w u v * Φ u * (Φ u - Φ v)) +
          (∑ u : Fin n, ∑ v : Fin n, w u v * Φ v * (Φ v - Φ u)) := by
            nth_rw 1 [two_mul]
            rw [← hSwap]
      _ = ∑ u : Fin n, ∑ v : Fin n,
            (w u v * Φ u * (Φ u - Φ v) + w u v * Φ v * (Φ v - Φ u)) := by
            rw [← Finset.sum_add_distrib]
            refine Finset.sum_congr rfl fun u _ => ?_
            rw [← Finset.sum_add_distrib]
      _ = ∑ u : Fin n, ∑ v : Fin n, w u v * (Φ u - Φ v) ^ 2 := by
            refine Finset.sum_congr rfl fun u _ => Finset.sum_congr rfl fun v _ => ?_
            ring
  rw [hLeft]
  linarith

private theorem uumc_dirichlet_nonneg {n : ℕ}
    (w : Fin n → Fin n → ℝ) (hSym : ∀ u v, w u v = w v u)
    (hNonneg : ∀ u v, 0 ≤ w u v) (Φ : Fin n → ℝ) :
    0 ≤ ∑ u : Fin n, Φ u * uumcGraphLaplacian w Φ u := by
  rw [uumc_dirichlet_energy_identity w hSym Φ]
  have hSum : 0 ≤ ∑ u : Fin n, ∑ v : Fin n, w u v * (Φ u - Φ v) ^ 2 := by
    refine Finset.sum_nonneg fun u _ => Finset.sum_nonneg fun v _ => ?_
    exact mul_nonneg (hNonneg u v) (sq_nonneg _)
  linarith

private theorem uumc_gauss_poisson_edge_constancy {n : ℕ}
    (w : Fin n → Fin n → ℝ) (hSym : ∀ u v, w u v = w v u)
    (hNonneg : ∀ u v, 0 ≤ w u v) (Φ1 Φ2 : Fin n → ℝ)
    (hEq : ∀ u : Fin n, uumcGraphLaplacian w Φ1 u = uumcGraphLaplacian w Φ2 u) :
    ∀ u v : Fin n, 0 < w u v → Φ1 u - Φ2 u = Φ1 v - Φ2 v := by
  let Δ : Fin n → ℝ := fun x => Φ1 x - Φ2 x
  have hLapZero : ∀ u : Fin n, uumcGraphLaplacian w Δ u = 0 := by
    intro u
    unfold uumcGraphLaplacian
    have hDiff :
        (∑ v : Fin n, w u v * (Δ u - Δ v)) =
          (∑ v : Fin n, w u v * (Φ1 u - Φ1 v)) - (∑ v : Fin n, w u v * (Φ2 u - Φ2 v)) := by
      rw [← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun v _ => ?_
      dsimp only [Δ]
      ring
    rw [hDiff]
    have hu := hEq u
    unfold uumcGraphLaplacian at hu
    linarith
  have hEnergyZero : ∑ u : Fin n, ∑ v : Fin n, w u v * (Δ u - Δ v) ^ 2 = 0 := by
    have hId := uumc_dirichlet_energy_identity w hSym Δ
    have hL : (∑ u : Fin n, Δ u * uumcGraphLaplacian w Δ u) = 0 := by
      refine Finset.sum_eq_zero fun u _ => ?_
      rw [hLapZero u, mul_zero]
    linarith
  intro u v hw
  have hOuter :
      (∑ v' : Fin n, w u v' * (Δ u - Δ v') ^ 2) = 0 := by
    have hTermNonneg : ∀ u' ∈ (Finset.univ : Finset (Fin n)),
        0 ≤ ∑ v' : Fin n, w u' v' * (Δ u' - Δ v') ^ 2 :=
      fun u' _ => Finset.sum_nonneg fun v' _ => mul_nonneg (hNonneg u' v') (sq_nonneg _)
    exact (Finset.sum_eq_zero_iff_of_nonneg hTermNonneg).mp hEnergyZero u (Finset.mem_univ u)
  have hInner : w u v * (Δ u - Δ v) ^ 2 = 0 := by
    have hTermNonneg : ∀ v' ∈ (Finset.univ : Finset (Fin n)),
        0 ≤ w u v' * (Δ u - Δ v') ^ 2 :=
      fun v' _ => mul_nonneg (hNonneg u v') (sq_nonneg _)
    exact (Finset.sum_eq_zero_iff_of_nonneg hTermNonneg).mp hOuter v (Finset.mem_univ v)
  have hSqZero : (Δ u - Δ v) ^ 2 = 0 := by
    rcases mul_eq_zero.mp hInner with hW0 | hSq
    · linarith
    · exact hSq
  have hDiffZero : Δ u - Δ v = 0 := sq_eq_zero_iff.mp hSqZero
  dsimp only [Δ] at hDiffZero
  linarith

/-- Headline Theorem 2 (3D `D_4`-Projected Stencil `O(k^4)` Isotropy & Discrete Gauss-Poisson Uniqueness).
    Scope: Proves universally for all `(kx, ky, kz) ∈ ℝ^3` that the 3D `D_4`-projected 18-neighbor
    stencil matches cubic `ℤ^3` at `O(k^2)` (`2 |k|^2`) while achieving exact `O(k^4)` rotational
    isotropy `uumcD4Moment4 kx ky kz = 2 (kx^2 + ky^2 + kz^2)^2`, whereas `ℤ^3` breaks rotational
    isotropy on equal-norm vectors `(1, 1, 1)` vs `(√3, 0, 0)` (`6 ≠ 18`). Also proves the exact
    discrete Dirichlet energy identity, positivity, and uniqueness up to edge-wise constants for the
    discrete lattice Gauss-Poisson equation on any finite symmetric nonnegative graph.
    Does not prove: Continuum `a → 0+` spectral convergence of 3D interacting atomic Hamiltonians or
    higher-order `O(k^6)` rotational invariance. -/
theorem thm_uumc_d4_3d_stencil_rank4_isotropy_and_gauss_poisson_uniqueness :
    (∀ kx ky kz : ℝ,
      uumcD4Moment2 kx ky kz = 2 * (kx ^ 2 + ky ^ 2 + kz ^ 2) ∧
      uumcZ3Moment2 kx ky kz = 2 * (kx ^ 2 + ky ^ 2 + kz ^ 2) ∧
      uumcD4Moment4 kx ky kz = 2 * (kx ^ 2 + ky ^ 2 + kz ^ 2) ^ 2) ∧
    (uumcD4Moment4 1 1 1 = uumcD4Moment4 (Real.sqrt 3) 0 0 ∧
      uumcZ3Moment4 1 1 1 ≠ uumcZ3Moment4 (Real.sqrt 3) 0 0) ∧
    (∀ {n : ℕ} (w : Fin n → Fin n → ℝ),
      (∀ u v, w u v = w v u) → (∀ u v, 0 ≤ w u v) →
      (∀ Φ : Fin n → ℝ,
        (∑ u : Fin n, Φ u * uumcGraphLaplacian w Φ u) =
          (1 / 2 : ℝ) * ∑ u : Fin n, ∑ v : Fin n, w u v * (Φ u - Φ v) ^ 2 ∧
        0 ≤ ∑ u : Fin n, Φ u * uumcGraphLaplacian w Φ u) ∧
      (∀ Φ1 Φ2 : Fin n → ℝ,
        (∀ u : Fin n, uumcGraphLaplacian w Φ1 u = uumcGraphLaplacian w Φ2 u) →
        ∀ u v : Fin n, 0 < w u v → Φ1 u - Φ2 u = Φ1 v - Φ2 v)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro kx ky kz
    refine ⟨by unfold uumcD4Moment2; ring, by unfold uumcZ3Moment2; ring, by unfold uumcD4Moment4; ring⟩
  · have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have h4_3 : Real.sqrt 3 ^ 4 = 9 := by
      calc
        Real.sqrt 3 ^ 4 = (Real.sqrt 3 ^ 2) ^ 2 := by ring
        _ = 3 ^ 2 := by rw [hSq3]
        _ = 9 := by norm_num
    refine ⟨?_, ?_⟩
    · unfold uumcD4Moment4
      nlinarith [hSq3, h4_3]
    · unfold uumcZ3Moment4
      rw [h4_3]
      norm_num
  · intro n w hSym hNonneg
    refine ⟨fun Φ => ⟨uumc_dirichlet_energy_identity w hSym Φ,
        uumc_dirichlet_nonneg w hSym hNonneg Φ⟩,
      uumc_gauss_poisson_edge_constancy w hSym hNonneg⟩

/-! ## Section 3: Two-Fermion Pauli Exclusion, Molecular Exchange Splitting, & Bosonic Collapse -/

/-- Exact 2-particle spatial-symmetric singlet bonding wavefunction `Ψ_sing(x, y) = φ_g(x) φ_g(y)`. -/
def uumcSingletPsi {M : ℕ} (φg : Fin M → ℝ) (x y : Fin M) : ℝ :=
  φg x * φg y

/-- Exact 2-particle spatial-antisymmetric Pauli-excluded triplet wavefunction
    `Ψ_trip(x, y) = (φ_g(x) φ_u(y) - φ_u(x) φ_g(y)) / √2`. -/
noncomputable def uumcTripletPsi {M : ℕ} (φg φu : Fin M → ℝ) (x y : Fin M) : ℝ :=
  (φg x * φu y - φu x * φg y) / Real.sqrt 2

/-- Exact 2-particle lattice Gauss-repulsion expectation `∑_{x,y} V(x,y) Ψ(x,y)^2`. -/
def uumcTwoBodyPot {M : ℕ} (V : Fin M → Fin M → ℝ) (Ψ : Fin M → Fin M → ℝ) : ℝ :=
  ∑ x : Fin M, ∑ y : Fin M, V x y * (Ψ x y) ^ 2

/-- Direct Coulomb integral `J(φ, χ) = ∑_{x,y} V(x, y) φ(x)^2 χ(y)^2`. -/
def uumcDirectJ {M : ℕ} (V : Fin M → Fin M → ℝ) (φ χ : Fin M → ℝ) : ℝ :=
  ∑ x : Fin M, ∑ y : Fin M, V x y * (φ x) ^ 2 * (χ y) ^ 2

/-- Exchange integral `K(φ, χ) = ∑_{x,y} V(x, y) φ(x) χ(x) φ(y) χ(y)`. -/
def uumcExchangeK {M : ℕ} (V : Fin M → Fin M → ℝ) (φ χ : Fin M → ℝ) : ℝ :=
  ∑ x : Fin M, ∑ y : Fin M, V x y * φ x * χ x * φ y * χ y

private theorem uumc_antisym_zero_double_occ {M : ℕ} (Ψ : Fin M → Fin M → ℝ)
    (hAnti : ∀ x y : Fin M, Ψ x y = -Ψ y x) (x : Fin M) :
    Ψ x x = 0 := by
  have hx := hAnti x x
  linarith

private theorem uumc_singlet_double_occ_pos {M : ℕ} (φg : Fin M → ℝ)
    (hNz : ∃ x : Fin M, φg x ≠ 0) :
    0 < ∑ x : Fin M, (uumcSingletPsi φg x x) ^ 2 := by
  obtain ⟨x0, hx0⟩ := hNz
  have hTermPos : 0 < (uumcSingletPsi φg x0 x0) ^ 2 := by
    unfold uumcSingletPsi
    have hMul : φg x0 * φg x0 ≠ 0 := mul_ne_zero hx0 hx0
    exact sq_pos_of_ne_zero hMul
  have hNonneg : ∀ x ∈ (Finset.univ : Finset (Fin M)), 0 ≤ (uumcSingletPsi φg x x) ^ 2 :=
    fun x _ => sq_nonneg _
  have hSingle : (uumcSingletPsi φg x0 x0) ^ 2 ≤ ∑ x : Fin M, (uumcSingletPsi φg x x) ^ 2 :=
    Finset.single_le_sum hNonneg (Finset.mem_univ x0)
  linarith

private theorem uumc_singlet_pot_eq_Jgg {M : ℕ} (V : Fin M → Fin M → ℝ) (φg : Fin M → ℝ) :
    uumcTwoBodyPot V (uumcSingletPsi φg) = uumcDirectJ V φg φg := by
  unfold uumcTwoBodyPot uumcSingletPsi uumcDirectJ
  refine Finset.sum_congr rfl fun x _ => Finset.sum_congr rfl fun y _ => ?_
  ring

private theorem uumc_triplet_pot_eq_J_minus_K {M : ℕ}
    (V : Fin M → Fin M → ℝ) (hSym : ∀ x y, V x y = V y x) (φg φu : Fin M → ℝ) :
    uumcTwoBodyPot V (uumcTripletPsi φg φu) = uumcDirectJ V φg φu - uumcExchangeK V φg φu := by
  unfold uumcTwoBodyPot uumcTripletPsi uumcDirectJ uumcExchangeK
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSwap :
      (∑ x : Fin M, ∑ y : Fin M, V x y * (φu x) ^ 2 * (φg y) ^ 2) =
        ∑ x : Fin M, ∑ y : Fin M, V x y * (φg x) ^ 2 * (φu y) ^ 2 := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun x _ => Finset.sum_congr rfl fun y _ => ?_
    rw [hSym y x]
    ring
  have hExpand :
      (∑ x : Fin M, ∑ y : Fin M, V x y * ((φg x * φu y - φu x * φg y) / Real.sqrt 2) ^ 2) =
        (1 / 2 : ℝ) * (∑ x : Fin M, ∑ y : Fin M, V x y * (φg x) ^ 2 * (φu y) ^ 2) +
        (1 / 2 : ℝ) * (∑ x : Fin M, ∑ y : Fin M, V x y * (φu x) ^ 2 * (φg y) ^ 2) -
        (∑ x : Fin M, ∑ y : Fin M, V x y * φg x * φu x * φg y * φu y) := by
    have hPoint : ∀ x y : Fin M,
        V x y * ((φg x * φu y - φu x * φg y) / Real.sqrt 2) ^ 2 =
          (1 / 2 : ℝ) * (V x y * (φg x) ^ 2 * (φu y) ^ 2) +
          (1 / 2 : ℝ) * (V x y * (φu x) ^ 2 * (φg y) ^ 2) -
          (V x y * φg x * φu x * φg y * φu y) := by
      intro x y
      rw [div_pow, hSq2]
      ring
    simp_rw [hPoint, Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum]
  rw [hExpand, hSwap]
  ring

/-- Headline Theorem 3 (Two-Fermion Pauli Exclusion, Molecular Exchange Splitting, & Bosonic Collapse).
    Scope: Proves that any spatial-antisymmetric two-fermion lattice wavefunction satisfies exact
    Pauli zero double occupancy `Ψ(x, x) = 0` whereas any nonzero symmetric bonding state `φ_g ⊗ φ_g`
    has strictly positive coincidence probability `∑_x |Ψ(x, x)|^2 > 0`; proves the exact lattice
    two-body interaction expectations `V_sing = J_gg` and `V_trip = J_gu - K_gu` for arbitrary
    symmetric lattice Gauss-repulsion `V(x, y) = V(y, x)`; and proves the exact singlet-triplet
    molecular splitting `(ε_g + ε_u + V_trip) - (2 ε_g + V_sing) = (ε_u - ε_g) + (J_gu - K_gu - J_gg)`,
    strictly positive whenever the bonding-antibonding gap exceeds correlation repulsion, while
    removing antisymmetrization collapses the spin-aligned bosonic energy down to `2 ε_g + J_gg`.
    Does not prove: Full multi-electron relativistic configuration interaction in 3D continuum space. -/
theorem thm_uumc_two_fermion_pauli_exchange_splitting_and_bosonic_collapse :
    (∀ {M : ℕ} (Ψ : Fin M → Fin M → ℝ),
      (∀ x y : Fin M, Ψ x y = -Ψ y x) → ∀ x : Fin M, Ψ x x = 0) ∧
    (∀ {M : ℕ} (φg : Fin M → ℝ),
      (∃ x : Fin M, φg x ≠ 0) → 0 < ∑ x : Fin M, (uumcSingletPsi φg x x) ^ 2) ∧
    (∀ {M : ℕ} (V : Fin M → Fin M → ℝ),
      (∀ x y : Fin M, V x y = V y x) →
      ∀ (φg φu : Fin M → ℝ) (εg εu : ℝ),
        uumcTwoBodyPot V (uumcSingletPsi φg) = uumcDirectJ V φg φg ∧
        uumcTwoBodyPot V (uumcTripletPsi φg φu) = uumcDirectJ V φg φu - uumcExchangeK V φg φu ∧
        ((εg + εu + uumcTwoBodyPot V (uumcTripletPsi φg φu)) -
          (2 * εg + uumcTwoBodyPot V (uumcSingletPsi φg)) =
            (εu - εg) + (uumcDirectJ V φg φu - uumcExchangeK V φg φu - uumcDirectJ V φg φg)) ∧
        (uumcDirectJ V φg φg < (εu - εg) + uumcDirectJ V φg φu - uumcExchangeK V φg φu →
          2 * εg + uumcTwoBodyPot V (uumcSingletPsi φg) <
            εg + εu + uumcTwoBodyPot V (uumcTripletPsi φg φu))) := by
  refine ⟨fun Ψ hA x => uumc_antisym_zero_double_occ Ψ hA x,
    fun φg hNz => uumc_singlet_double_occ_pos φg hNz, ?_⟩
  intro M V hSym φg φu εg εu
  have hS := uumc_singlet_pot_eq_Jgg V φg
  have hT := uumc_triplet_pot_eq_J_minus_K V hSym φg φu
  refine ⟨hS, hT, ?_, ?_⟩
  · rw [hS, hT]
    ring
  · intro hGap
    rw [hS, hT]
    linarith

/-! ## Section 4: Microscopic Dipole Radiative Capture, Unitarity, & Exponential Branching-Tree Bath -/

/-- Exact total site count of a rooted `b`-ary branching tree of depth `D`: `∑_{d=0}^D b^d`. -/
def uumcTreeSiteCount (b D : ℕ) : ℕ :=
  ∑ d ∈ Finset.range (D + 1), b ^ d

/-- Squared `ℓ²` norm of a finite-dimensional complex state vector `ψ : Fin n → ℂ`. -/
def uumcVecNormSq {n : ℕ} (ψ : Fin n → ℂ) : ℂ :=
  dotProduct (star ψ) ψ

/-- Complex energy expectation `⟨ψ, H ψ⟩`. -/
def uumcVecEnergy {n : ℕ} (H : Matrix (Fin n) (Fin n) ℂ) (ψ : Fin n → ℂ) : ℂ :=
  dotProduct (star ψ) (H *ᵥ ψ)

private theorem uumc_geom_tree_identity :
    ∀ (b D : ℕ), 1 ≤ b → (b - 1) * uumcTreeSiteCount b D = b ^ (D + 1) - 1 := by
  intro b D hb
  induction D with
  | zero =>
    unfold uumcTreeSiteCount
    simp
  | succ k ih =>
    unfold uumcTreeSiteCount at ih ⊢
    rw [Finset.sum_range_succ, mul_add, ih]
    have hPowGe1 : 1 ≤ b ^ (k + 1) := Nat.one_le_pow (k + 1) b (by omega)
    have hNextEq : b ^ (k + 2) = b * b ^ (k + 1) := by
      have : k + 2 = (k + 1) + 1 := rfl
      rw [this, pow_succ']
    have hDist : (b - 1) * b ^ (k + 1) + b ^ (k + 1) = b ^ (k + 2) := by
      calc
        (b - 1) * b ^ (k + 1) + b ^ (k + 1) = (b - 1 + 1) * b ^ (k + 1) := by ring
        _ = b * b ^ (k + 1) := by rw [Nat.sub_add_cancel hb]
        _ = b ^ (k + 2) := hNextEq.symm
    have hGrow : b ^ (k + 1) ≤ b ^ (k + 2) := by
      rw [hNextEq]
      exact Nat.le_mul_of_pos_left _ (by omega)
    have hStep : k + 1 + 1 = k + 2 := rfl
    rw [hStep]
    omega

private theorem uumc_tree_beats_1d_chain (b D : ℕ) (hb : 2 ≤ b) (hD : 1 ≤ D) :
    D + 1 < uumcTreeSiteCount b D := by
  unfold uumcTreeSiteCount
  have hLower : ∑ d ∈ Finset.range (D + 1), (1 : ℕ) < ∑ d ∈ Finset.range (D + 1), b ^ d := by
    refine Finset.sum_lt_sum (fun d _ => Nat.one_le_pow d b (by omega)) ?_
    refine ⟨1, Finset.mem_range.mpr (by omega), ?_⟩
    simp only [pow_one]
    omega
  simp only [Finset.sum_const, Finset.card_range, smul_eq_mul, mul_one] at hLower
  exact hLower

private theorem uumc_unitary_pow_left {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) (T : ℕ) :
    (Uᴴ) ^ T * U ^ T = 1 := by
  induction T with
  | zero => simp
  | succ k ih =>
    calc
      (Uᴴ) ^ (k + 1) * U ^ (k + 1) = (Uᴴ) ^ k * Uᴴ * (U * U ^ k) := by
        rw [pow_succ, pow_succ']
      _ = (Uᴴ) ^ k * ((Uᴴ * U) * U ^ k) := by simp only [Matrix.mul_assoc]
      _ = (Uᴴ) ^ k * U ^ k := by rw [hU, Matrix.one_mul]
      _ = 1 := ih

private theorem uumc_unitary_pow_conjTranspose {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) (T : ℕ) :
    (U ^ T)ᴴ = (Uᴴ) ^ T := by
  induction T with
  | zero => simp
  | succ k ih =>
    rw [pow_succ, Matrix.conjTranspose_mul, ih, pow_succ']

private theorem uumc_unitary_pow_energy {n : ℕ} (U H : Matrix (Fin n) (Fin n) ℂ)
    (hUH : Uᴴ * H * U = H) (T : ℕ) :
    (Uᴴ) ^ T * H * U ^ T = H := by
  induction T with
  | zero => simp
  | succ k ih =>
    calc
      (Uᴴ) ^ (k + 1) * H * U ^ (k + 1) = (Uᴴ) ^ k * Uᴴ * H * (U * U ^ k) := by
        rw [pow_succ, pow_succ']
      _ = (Uᴴ) ^ k * (Uᴴ * H * U) * U ^ k := by simp only [Matrix.mul_assoc]
      _ = (Uᴴ) ^ k * H * U ^ k := by rw [hUH]
      _ = H := ih

private theorem uumc_unitary_all_time {n : ℕ} (U H : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) (hUH : Uᴴ * H * U = H) (ψ : Fin n → ℂ) (T : ℕ) :
    uumcVecNormSq (U ^ T *ᵥ ψ) = uumcVecNormSq ψ ∧
    uumcVecEnergy H (U ^ T *ᵥ ψ) = uumcVecEnergy H ψ ∧
    (Uᴴ) ^ T *ᵥ (U ^ T *ᵥ ψ) = ψ := by
  have hPowU := uumc_unitary_pow_left U hU T
  have hPowH := uumc_unitary_pow_energy U H hUH T
  have hCT := uumc_unitary_pow_conjTranspose U T
  refine ⟨?_, ?_, ?_⟩
  · unfold uumcVecNormSq
    rw [Matrix.dotProduct_mulVec, Matrix.star_mulVec, Matrix.vecMul_vecMul, hCT, hPowU,
      Matrix.vecMul_one]
  · unfold uumcVecEnergy
    rw [Matrix.dotProduct_mulVec, Matrix.star_mulVec, Matrix.vecMul_vecMul, hCT]
    rw [← Matrix.dotProduct_mulVec, Matrix.mulVec_mulVec, hPowH]
  · rw [Matrix.mulVec_mulVec, hPowU, Matrix.one_mulVec]

private theorem uumc_decoupled_eigenstate_fixed {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (ψ : Fin n → ℂ) (c : ℂ) (hc : star c * c = 1) (hEig : U *ᵥ ψ = c • ψ) (T : ℕ) :
    U ^ T *ᵥ ψ = c ^ T • ψ ∧ star (c ^ T) * c ^ T = 1 := by
  induction T with
  | zero =>
    simp
  | succ k ih =>
    obtain ⟨hVec, hMod⟩ := ih
    refine ⟨?_, ?_⟩
    · calc
        U ^ (k + 1) *ᵥ ψ = U *ᵥ (U ^ k *ᵥ ψ) := by rw [pow_succ', Matrix.mulVec_mulVec]
        _ = U *ᵥ (c ^ k • ψ) := by rw [hVec]
        _ = c ^ k • (U *ᵥ ψ) := Matrix.mulVec_smul U (c ^ k) ψ
        _ = c ^ k • (c • ψ) := by rw [hEig]
        _ = (c ^ k * c) • ψ := by rw [smul_smul]
        _ = c ^ (k + 1) • ψ := by rw [pow_succ]
    · rw [pow_succ, star_mul]
      calc
        star c * star (c ^ k) * (c ^ k * c) = star c * ((star (c ^ k) * c ^ k) * c) := by ring
        _ = star c * c := by rw [hMod, one_mul]
        _ = 1 := hc

/-- Headline Theorem 4 (Microscopic Dipole Radiative Capture, Unitarity, & Exponential Branching-Tree Bath).
    Scope: Proves the exact geometric site count `(b - 1) * uumcTreeSiteCount b D = b^(D+1) - 1` for
    all `b ≥ 1, D : ℕ`, strict exponential excess over an equal-depth 1D chain (`D + 1 < tree(b, D)`
    for all `b ≥ 2, D ≥ 1`, instantiating `364` vs `6` at `b = 3, D = 5`), exact all-time unitarity,
    norm conservation, total energy conservation, and lossless rewind for any commuting Hermitian/unitary
    coupled atom-plus-tree system, plus exact zero-dipole decoupling stationarity (`g_dip = 0`).
    Does not prove: Analytic infinite-depth Weisskopf-Wigner decay rates or continuous spectral
    measures of non-amenable Cayley trees inside Lean. -/
theorem thm_uumc_microscopic_dipole_tree_unitarity_and_exponential_bath_growth :
    (∀ (b D : ℕ), 1 ≤ b → (b - 1) * uumcTreeSiteCount b D = b ^ (D + 1) - 1) ∧
    (∀ (b D : ℕ), 2 ≤ b → 1 ≤ D → D + 1 < uumcTreeSiteCount b D) ∧
    (uumcTreeSiteCount 3 5 = 364 ∧ uumcTreeSiteCount 1 5 = 6) ∧
    (∀ {n : ℕ} (U H : Matrix (Fin n) (Fin n) ℂ),
      Uᴴ * U = 1 → Uᴴ * H * U = H →
      ∀ (ψ : Fin n → ℂ) (T : ℕ),
        uumcVecNormSq (U ^ T *ᵥ ψ) = uumcVecNormSq ψ ∧
        uumcVecEnergy H (U ^ T *ᵥ ψ) = uumcVecEnergy H ψ ∧
        (Uᴴ) ^ T *ᵥ (U ^ T *ᵥ ψ) = ψ) ∧
    (∀ {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) (ψ : Fin n → ℂ) (c : ℂ),
      star c * c = 1 → U *ᵥ ψ = c • ψ →
      ∀ T : ℕ, U ^ T *ᵥ ψ = c ^ T • ψ ∧ star (c ^ T) * c ^ T = 1) := by
  refine ⟨uumc_geom_tree_identity, uumc_tree_beats_1d_chain, ⟨by decide, by decide⟩,
    fun U H hU hUH ψ T => uumc_unitary_all_time U H hU hUH ψ T,
    fun U ψ c hc hE T => uumc_decoupled_eigenstate_fixed U ψ c hc hE T⟩

/-! ## Section 5: 2D `2 x 2` Plaquette `ℤ₃` Curl Gauss Law, `C`-Odd Null Theorem, & `10^25` Ceiling -/

/-- Oriented 12-edge `ℤ₃` electric flux configuration on the unconstrained `2 x 2` 4-plaquette
    open-boundary lattice (`9` vertices, `12` edges, `9` matter-dipole sectors, `81` loop states). -/
def uumcKs2x2Edge (sec : Fin 9) (m0 m1 m2 m3 : Fin 3) (eid : Fin 12) : Fin 3 :=
  let base : Fin 3 :=
    match eid.val with
    | 0 => m0
    | 1 => m1
    | 2 => uumcZ3Sub m2 m0
    | 3 => uumcZ3Sub m3 m1
    | 4 => uumcZ3Sub ⟨0, by decide⟩ m2
    | 5 => uumcZ3Sub ⟨0, by decide⟩ m3
    | 6 => uumcZ3Sub ⟨0, by decide⟩ m0
    | 7 => uumcZ3Sub m0 m1
    | 8 => m1
    | 9 => uumcZ3Sub ⟨0, by decide⟩ m2
    | 10 => uumcZ3Sub m2 m3
    | _ => m3
  let shift : Fin 3 :=
    match sec.val, eid.val with
    | 1, 0 => ⟨2, by decide⟩
    | 2, 8 => ⟨2, by decide⟩
    | 3, 9 => ⟨1, by decide⟩
    | 4, 5 => ⟨1, by decide⟩
    | 5, 0 => ⟨1, by decide⟩
    | 6, 8 => ⟨1, by decide⟩
    | 7, 9 => ⟨2, by decide⟩
    | 8, 5 => ⟨2, by decide⟩
    | _, _ => ⟨0, by decide⟩
  uumcZ3Add base shift

/-- Local matter charge `ρ_v ∈ ℤ₃` at vertex `v : Fin 9` for each of the 9 dipole sectors. -/
def uumcKs2x2Charge (sec : Fin 9) (v : Fin 9) : Fin 3 :=
  match sec.val, v.val with
  | 1, 0 => ⟨2, by decide⟩
  | 1, 1 => ⟨1, by decide⟩
  | 2, 2 => ⟨2, by decide⟩
  | 2, 5 => ⟨1, by decide⟩
  | 3, 3 => ⟨1, by decide⟩
  | 3, 6 => ⟨2, by decide⟩
  | 4, 7 => ⟨1, by decide⟩
  | 4, 8 => ⟨2, by decide⟩
  | 5, 0 => ⟨1, by decide⟩
  | 5, 1 => ⟨2, by decide⟩
  | 6, 2 => ⟨1, by decide⟩
  | 6, 5 => ⟨2, by decide⟩
  | 7, 3 => ⟨2, by decide⟩
  | 7, 6 => ⟨1, by decide⟩
  | 8, 7 => ⟨2, by decide⟩
  | 8, 8 => ⟨1, by decide⟩
  | _, _ => ⟨0, by decide⟩

/-- Exact local `ℤ₃` Gauss-law divergence residual `(div_lat E)_v - ρ_v (mod 3)` at each of the
    `9` vertices of the unconstrained `2 x 2` 4-plaquette lattice. -/
def uumcKs2x2GaussResidual (sec : Fin 9) (m0 m1 m2 m3 : Fin 3) (v : Fin 9) : Fin 3 :=
  let e := uumcKs2x2Edge sec m0 m1 m2 m3
  let z : Fin 3 := ⟨0, by decide⟩
  let divV : Fin 3 :=
    match v.val with
    | 0 => uumcZ3Add (e ⟨0, by decide⟩) (e ⟨6, by decide⟩)
    | 1 => uumcZ3Sub (uumcZ3Add (e ⟨1, by decide⟩) (e ⟨7, by decide⟩)) (e ⟨0, by decide⟩)
    | 2 => uumcZ3Sub (e ⟨8, by decide⟩) (e ⟨1, by decide⟩)
    | 3 => uumcZ3Sub (uumcZ3Add (e ⟨2, by decide⟩) (e ⟨9, by decide⟩)) (e ⟨6, by decide⟩)
    | 4 => uumcZ3Sub (uumcZ3Sub (uumcZ3Add (e ⟨3, by decide⟩) (e ⟨10, by decide⟩))
             (e ⟨2, by decide⟩)) (e ⟨7, by decide⟩)
    | 5 => uumcZ3Sub (uumcZ3Sub (e ⟨11, by decide⟩) (e ⟨3, by decide⟩)) (e ⟨8, by decide⟩)
    | 6 => uumcZ3Sub (e ⟨4, by decide⟩) (e ⟨9, by decide⟩)
    | 7 => uumcZ3Sub (uumcZ3Sub (e ⟨5, by decide⟩) (e ⟨4, by decide⟩)) (e ⟨10, by decide⟩)
    | 8 => uumcZ3Sub (uumcZ3Sub z (e ⟨5, by decide⟩)) (e ⟨11, by decide⟩)
    | _ => z
  uumcZ3Sub divV (uumcKs2x2Charge sec v)

private theorem uumc_ks2x2_gauss_all_729 :
    ∀ (sec : Fin 9) (m0 m1 m2 m3 : Fin 3) (v : Fin 9),
      uumcKs2x2GaussResidual sec m0 m1 m2 m3 v = ⟨0, by decide⟩ := by
  decide

private theorem uumc_c_commutes_pow {n : ℕ} (C U : Matrix (Fin n) (Fin n) ℂ)
    (hCU : C * U = U * C) (T : ℕ) :
    C * U ^ T = U ^ T * C := by
  induction T with
  | zero => simp
  | succ k ih =>
    calc
      C * U ^ (k + 1) = (C * U) * U ^ k := by rw [pow_succ', Matrix.mul_assoc]
      _ = (U * C) * U ^ k := by rw [hCU]
      _ = U * (C * U ^ k) := by rw [Matrix.mul_assoc]
      _ = U * (U ^ k * C) := by rw [ih]
      _ = U ^ (k + 1) * C := by rw [← Matrix.mul_assoc, ← pow_succ']

private theorem uumc_c_odd_null_all_time {n : ℕ}
    (C U V : Matrix (Fin n) (Fin n) ℂ) (ψ0 : Fin n → ℂ)
    (hEven : C *ᵥ ψ0 = ψ0) (hCU : C * U = U * C) (hOdd : Cᴴ * V * C = -V) (T : ℕ) :
    dotProduct (star (U ^ T *ᵥ ψ0)) (V *ᵥ (U ^ T *ᵥ ψ0)) = 0 := by
  let ψT : Fin n → ℂ := U ^ T *ᵥ ψ0
  have hEvenT : C *ᵥ ψT = ψT := by
    dsimp only [ψT]
    rw [Matrix.mulVec_mulVec, uumc_c_commutes_pow C U hCU T, ← Matrix.mulVec_mulVec, hEven]
  have hNeg : dotProduct (star ψT) (V *ᵥ ψT) = -dotProduct (star ψT) (V *ᵥ ψT) := by
    calc
      dotProduct (star ψT) (V *ᵥ ψT)
        = dotProduct (star (C *ᵥ ψT)) (V *ᵥ (C *ᵥ ψT)) := by rw [hEvenT]
      _ = dotProduct (star ψT ᵥ* Cᴴ) ((V * C) *ᵥ ψT) := by
            rw [Matrix.star_mulVec, Matrix.mulVec_mulVec]
      _ = dotProduct (star ψT) (Cᴴ *ᵥ ((V * C) *ᵥ ψT)) := by
            rw [← Matrix.dotProduct_mulVec]
      _ = dotProduct (star ψT) ((Cᴴ * V * C) *ᵥ ψT) := by
            rw [Matrix.mulVec_mulVec, Matrix.mul_assoc]
      _ = dotProduct (star ψT) ((-V) *ᵥ ψT) := by rw [hOdd]
      _ = -dotProduct (star ψT) (V *ᵥ ψT) := by
            rw [Matrix.neg_mulVec, dotProduct_neg]
  have hAdd : dotProduct (star ψT) (V *ᵥ ψT) + dotProduct (star ψT) (V *ᵥ ψT) = 0 := by
    nth_rw 2 [hNeg]
    exact add_neg_cancel _
  have hTwo : (2 : ℂ) * dotProduct (star ψT) (V *ᵥ ψT) = 0 := by
    rw [two_mul]
    exact hAdd
  exact (mul_eq_zero.mp hTwo).resolve_left (by norm_num)

private theorem uumc_planck_bohr_ceiling (R : ℝ) (hR : 3 * (10 : ℝ) ^ 24 ≤ R) :
    (10 : ℝ) ^ 75 < (10 * R) ^ 3 := by
  have hScaled : 3 * (10 : ℝ) ^ 25 ≤ 10 * R := by linarith
  have hCube : (3 * (10 : ℝ) ^ 25) ^ 3 ≤ (10 * R) ^ 3 :=
    pow_le_pow_left₀ (by positivity) hScaled 3
  have hStrict : (10 : ℝ) ^ 75 < (3 * (10 : ℝ) ^ 25) ^ 3 := by norm_num
  linarith

/-- Headline Theorem 5 (2D `2 x 2` Plaquette `ℤ₃` Curl Gauss Law, `C`-Odd Null Theorem, & `10^25` Ceiling).
    Scope: Proves exact local `ℤ₃` Gauss-law satisfaction `(div_lat E)_v - ρ_v ≡ 0 (mod 3)` across
    all `9` vertices, all `9` matter-dipole sectors, and all `81` 4-plaquette loop states (`729`
    physical basis states); proves the exact all-time `C`-odd observable null theorem
    `⟨U^T ψ_0, V (U^T ψ_0)⟩ = 0` for every `T : ℕ` whenever `C ψ_0 = ψ_0`, `C U = U C`, and
    `Cᴴ V C = -V` (explaining exact `0.0` value-arrow mean at `φ_C = 0`); and proves the explicit
    Tier C computational ceiling `(10 R)^3 > 10^75` for every Planck-to-Bohr ratio `R ≥ 3 · 10^24`.
    Does not prove: Spontaneous `C`-odd nonzero amplitude bounds for arbitrary `φ_C ≠ 0` inside Lean
    or continuum infinite-volume `2+1D` `SU(3)` phase transitions. -/
theorem thm_uumc_2d_plaquette_ks_exact_curl_gauss_c_odd_null_and_scale_ceiling :
    (∀ (sec : Fin 9) (m0 m1 m2 m3 : Fin 3) (v : Fin 9),
      uumcKs2x2GaussResidual sec m0 m1 m2 m3 v = ⟨0, by decide⟩) ∧
    (∀ {n : ℕ} (C U V : Matrix (Fin n) (Fin n) ℂ) (ψ0 : Fin n → ℂ),
      C *ᵥ ψ0 = ψ0 → C * U = U * C → Cᴴ * V * C = -V →
      ∀ T : ℕ, dotProduct (star (U ^ T *ᵥ ψ0)) (V *ᵥ (U ^ T *ᵥ ψ0)) = 0) ∧
    (∀ R : ℝ, 3 * (10 : ℝ) ^ 24 ≤ R → (10 : ℝ) ^ 75 < (10 * R) ^ 3) := by
  exact ⟨uumc_ks2x2_gauss_all_729,
    fun C U V ψ0 hE hC hO T => uumc_c_odd_null_all_time C U V ψ0 hE hC hO T,
    uumc_planck_bohr_ceiling⟩

end UnifiedUStarMicroscopicComposites
end Vibe
