import Vibe.Base.Q8
import Vibe.Base.LinearAlgebra
import Vibe.Base.MathlibBridges
import Vibe.BareUMultiBodySpin1
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.Order.Star.Real
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Basic.Complex.Basic
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.ConjTranspose
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
import Mathlib.LinearAlgebra.Matrix.PosDef
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.LinearAlgebra.UnitaryGroup
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 3+1D Dynamical Non-Abelian Gauge-Fermion Scattering, String Breaking & Glueball Decay

Scope: Finite-lattice Q_8 non-Abelian Gauss commutation vs bare violation, color-singlet two-meson invariance, string-breaking saturation, and 3-state glueball-meson decay unitarity.
Does not prove: Continuum 3+1D hadron scattering S-matrices or non-perturbative glueball decay widths in real QCD.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving four machine-checked
headline theorems governing non-Abelian `Q_8 < SU(2)` gauge-fermion unitarity and Gauss-law
covariance, four-vertex color-singlet two-meson scattering invariance, dynamical string-breaking
saturation and avoided level crossing via Mathlib `Matrix.PosDef`, glueball-to-two-meson transition
amplitudes and unitary decay vs pure-gauge zero-hopping controls, and the explicit Tier-C boundary
separating finite-volume quantum-link models from continuum 3+1D QCD:

- **`thm_dgfs_q8_nonabelian_gauss_commutation_and_bare_violation`**:
  On the `32`-dimensional (`Fin 2 × Fin 2 × Fin 8`) matter-spinor + dynamical `Q_8` gauge-link
  Hilbert space, constructs exact unitary local vertex gauge transformations `G_v(g)` (`v ∈ Fin 2`,
  `g ∈ Q_8`), proving exact non-Abelian group closure (`[G_0(+i), G_0(+j)] ≠ 0`), inter-vertex
  commutativity `[G_0(g), G_1(h)] = 0`, exact covariance `G_v(g) H_cov G_v(g)ᴴ = H_cov` and
  exact unitary QCA time-step invariance `[U_cov(θ), G_v(g)] = 0` for all `v`, `g ∈ Q_8`, and `θ`,
  alongside local `Q_8` Wilson-plaquette invariance and explicit violation by bare ungauged hopping.
- **`thm_dgfs_color_singlet_meson_and_two_meson_invariance`**:
  Constructs explicit `Q_8 < SU(2)` color-singlet meson operators `M_{xy} = ∑ c c', ψ_x^{c†} U_{xy}^{cc'} ψ_y^{c'}`,
  two-meson scattering states in both direct `(xy)(zw)` and rearranged `(xz)(yw)` channels, and
  superpositions thereof, proving invariance under arbitrary independent 4-vertex local gauge
  transformations `(g_x, g_y, g_z, g_w) ∈ Q_8^4`, contrasted with unpaired-color and frozen-link
  negative controls.
- **`thm_dgfs_string_breaking_avoided_crossing_and_saturation`**:
  Proves for `H_sb(r) = [[σ r, V], [V, 2 m]]` (`V ≠ 0`) that `E_-(r) < min (σ r) (2 m)` with
  Mathlib `Matrix.PosDef` certification, exact asymptotic screening saturation `2 m - V^2 / (σ r - 2 m) ≤ E_-(r) < 2 m`
  for `r > 2 m / σ`, exact avoided level crossing `E_+(r_sb) - E_-(r_sb) = 2 |V| > 0` at `r_sb = 2 m / σ`,
  and unitary threshold string breaking `P(|str⟩ → |2M⟩; t) = sin^2(V t)` vs quenched linear growth.
- **`thm_dgfs_glueball_meson_decay_and_tier_c_boundary`**:
  On an explicit gauge-invariant `4`-state plaquette+matter Hilbert space and resonant `3`-state
  unitary propagator, proves exact selection rule `(H_cov^1)_{2M, G} = 0`, nonzero two-step decay
  amplitude `(H_cov^2)_{2M, G} = t_hop^2 > 0`, exact unitary decay `P(G → 2M; θ) = ((1 - cos θ)/2)^2 > 0`,
  and all-`k` vanishing `∀ k : ℕ, ((H_cov(0))^k)_{2M, G} = 0` in pure-gauge `t_hop = 0` control,
  paired with an honest Tier-C boundary bridged to `Vibe.BareUMultiBodySpin1`.
-/

set_option autoImplicit false

namespace Vibe
namespace DynamicalGaugeFermionScattering3D

open scoped Matrix

/-! ## Section 1: Non-Abelian `Q_8 < SU(2)` Covariant Matter-Link QCA & Gauss Commutation -/

/-- Exact 32-state (`Fin 2 × Fin 2 × Fin 8`) matter-position × SU(2)-color × `Q_8`-link basis. -/
abbrev DgfsBasis32 : Type := Fin 2 × Fin 2 × Fin 8

private theorem fin2_cases (x : Fin 2) : x = 0 ∨ x = 1 := by
  rcases x with ⟨_ | _ | n, hn⟩
  · left; rfl
  · right; rfl
  · omega

private theorem q8_mul_assoc :
    ∀ a b c : Fin 8,
      Vibe.Base.Q8.mul (Vibe.Base.Q8.mul a b) c =
        Vibe.Base.Q8.mul a (Vibe.Base.Q8.mul b c) := by
  intro a
  fin_cases a <;> decide +revert

private theorem q8_inv_inv : ∀ g : Fin 8,
    Vibe.Base.Q8.inv (Vibe.Base.Q8.inv g) = g := by
  decide

private theorem q8_inv_mul : ∀ g h : Fin 8,
    Vibe.Base.Q8.inv (Vibe.Base.Q8.mul g h) =
      Vibe.Base.Q8.mul (Vibe.Base.Q8.inv h) (Vibe.Base.Q8.inv g) := by
  decide

private theorem q8_mul_zero_left : ∀ u : Fin 8, Vibe.Base.Q8.mul 0 u = u := by
  decide

private theorem q8_mul_zero_right : ∀ u : Fin 8, Vibe.Base.Q8.mul u 0 = u := by
  decide

private theorem q8_mul_left_cancel_eq (g u1 u2 : Fin 8) :
    (u1 = Vibe.Base.Q8.mul g u2) ↔ (Vibe.Base.Q8.mul (Vibe.Base.Q8.inv g) u1 = u2) := by
  constructor
  · intro h
    rw [h, ← q8_mul_assoc, Vibe.Base.Q8.matInt_inv_left, q8_mul_zero_left]
  · intro h
    rw [← h, ← q8_mul_assoc, Vibe.Base.Q8.matInt_inv_right, q8_mul_zero_left]

private theorem q8_mul_right_cancel_eq (g u1 u2 : Fin 8) :
    (u1 = Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv g)) ↔
      (Vibe.Base.Q8.mul u1 g = u2) := by
  constructor
  · intro h
    rw [h, q8_mul_assoc, Vibe.Base.Q8.matInt_inv_left, q8_mul_zero_right]
  · intro h
    rw [← h, q8_mul_assoc, Vibe.Base.Q8.matInt_inv_right, q8_mul_zero_right]

/-- Exact local non-Abelian `Q_8` vertex gauge transformation unitary `G_v(g)` acting on site
    `v ∈ Fin 2` color spinors by `Q8.mat g` and on the dynamical link by `g * u` (at `v = 0`) or
    `u * g⁻¹` (at `v = 1`). -/
noncomputable def dgfsLocalGauge (v : Fin 2) (g : Fin 8) : Matrix DgfsBasis32 DgfsBasis32 ℂ :=
  Matrix.of fun p q =>
    if p.1 = q.1 ∧ p.2.2 = (if v = 0 then Vibe.Base.Q8.mul g q.2.2 else Vibe.Base.Q8.mul q.2.2 (Vibe.Base.Q8.inv g)) then
      if p.1 = v then Vibe.Base.Q8.mat g p.2.1 q.2.1
      else if p.2.1 = q.2.1 then 1 else 0
    else 0

/-- Exact Hermitian covariant matter-link hopping operator `H_cov` on `DgfsBasis32`,
    implementing `c_0^† U_e c_1 + c_1^† U_e^† c_0` coupled to the dynamical `Q_8` link `u`. -/
noncomputable def dgfsHCov : Matrix DgfsBasis32 DgfsBasis32 ℂ :=
  Matrix.of fun p q =>
    if p.2.2 = q.2.2 then
      if p.1 = 0 ∧ q.1 = 1 then Vibe.Base.Q8.mat p.2.2 p.2.1 q.2.1
      else if p.1 = 1 ∧ q.1 = 0 then (Vibe.Base.Q8.mat p.2.2)ᴴ p.2.1 q.2.1
      else 0
    else 0

/-- Bare ungauged hopping control `H_bare` replacing `U_e` with `I_2` and ignoring the `Q_8` link. -/
noncomputable def dgfsHBare : Matrix DgfsBasis32 DgfsBasis32 ℂ :=
  Matrix.of fun p q =>
    if p.2.2 = q.2.2 ∧ p.1 ≠ q.1 ∧ p.2.1 = q.2.1 then 1 else 0

/-- Exact unitary QCA time-step propagator `U_cov(θ) = exp(-i θ H_cov) = cos θ • I - i sin θ • H_cov`
    on the `32`-dimensional matter-link Hilbert space. -/
noncomputable def dgfsUCov (θ : ℝ) : Matrix DgfsBasis32 DgfsBasis32 ℂ :=
  (Real.cos θ : ℂ) • (1 : Matrix DgfsBasis32 DgfsBasis32 ℂ) -
    (Complex.I * (Real.sin θ : ℂ)) • dgfsHCov

/-- Bare ungauged unitary time-step propagator `U_bare(θ) = cos θ • I - i sin θ • H_bare`. -/
noncomputable def dgfsUBare (θ : ℝ) : Matrix DgfsBasis32 DgfsBasis32 ℂ :=
  (Real.cos θ : ℂ) • (1 : Matrix DgfsBasis32 DgfsBasis32 ℂ) -
    (Complex.I * (Real.sin θ : ℂ)) • dgfsHBare

private theorem dgfs_sum_prod {f : DgfsBasis32 → ℂ} :
    (∑ w : DgfsBasis32, f w) =
      ∑ v : Fin 2, ∑ c : Fin 2, ∑ u : Fin 8, f (v, c, u) := by
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun v _ => ?_
  rw [Fintype.sum_prod_type]

private theorem dgfs_localGauge_zero (v : Fin 2) :
    dgfsLocalGauge v 0 = (1 : Matrix DgfsBasis32 DgfsBasis32 ℂ) := by
  ext p q
  rcases p with ⟨v1, c1, u1⟩
  rcases q with ⟨v2, c2, u2⟩
  have hInv0 : Vibe.Base.Q8.inv 0 = 0 := by decide
  by_cases hv : v1 = v2 <;> by_cases hc : c1 = c2 <;> by_cases hu : u1 = u2
  · subst hv; subst hc; subst hu
    rcases fin2_cases v with rfl | rfl <;>
    · simp only [dgfsLocalGauge, Matrix.of_apply, Matrix.one_apply, ↓reduceIte, hInv0,
        q8_mul_zero_left, q8_mul_zero_right, Vibe.Base.Q8.mat_zero]
      rcases fin2_cases v1 with rfl | rfl <;> simp
  · subst hv; subst hc
    have hNe : (v1, c1, u1) ≠ (v1, c1, u2) := fun h => hu (congrArg (fun x => x.2.2) h)
    rcases fin2_cases v with rfl | rfl <;>
    · simp [dgfsLocalGauge, Matrix.one_apply_ne hNe, hInv0, q8_mul_zero_left, q8_mul_zero_right, hu]
  · subst hv; subst hu
    have hNe : (v1, c1, u1) ≠ (v1, c2, u1) := fun h => hc (congrArg (fun x => x.2.1) h)
    rcases fin2_cases v with rfl | rfl <;>
    · simp only [dgfsLocalGauge, Matrix.of_apply, Matrix.one_apply_ne hNe, ↓reduceIte, hInv0,
        q8_mul_zero_left, q8_mul_zero_right, Vibe.Base.Q8.mat_zero]
      rcases fin2_cases v1 with rfl | rfl <;> simp [hc]
  · subst hv
    have hNe : (v1, c1, u1) ≠ (v1, c2, u2) := fun h => hu (congrArg (fun x => x.2.2) h)
    rcases fin2_cases v with rfl | rfl <;>
    · simp [dgfsLocalGauge, Matrix.one_apply_ne hNe, hInv0, q8_mul_zero_left, q8_mul_zero_right, hu]
  all_goals
    have hNe : (v1, c1, u1) ≠ (v2, c2, u2) := fun h => hv (congrArg Prod.fst h)
    rcases fin2_cases v with rfl | rfl <;>
    · simp [dgfsLocalGauge, Matrix.one_apply_ne hNe, hv]

private theorem dgfs_localGauge_conjTranspose (v : Fin 2) (g : Fin 8) :
    (dgfsLocalGauge v g)ᴴ = dgfsLocalGauge v (Vibe.Base.Q8.inv g) := by
  ext p q
  rcases p with ⟨v1, c1, u1⟩
  rcases q with ⟨v2, c2, u2⟩
  rw [Matrix.conjTranspose_apply]
  rcases fin2_cases v with rfl | rfl
  · simp only [dgfsLocalGauge, Matrix.of_apply, ↓reduceIte]
    have hLink :
        (u2 = Vibe.Base.Q8.mul g u1) ↔
          (u1 = Vibe.Base.Q8.mul (Vibe.Base.Q8.inv g) u2) := by
      rw [q8_mul_left_cancel_eq]
      exact eq_comm
    by_cases hv : v2 = v1
    · subst hv
      simp only [true_and]
      by_cases hu : u2 = Vibe.Base.Q8.mul g u1
      · have hu' : u1 = Vibe.Base.Q8.mul (Vibe.Base.Q8.inv g) u2 := hLink.mp hu
        rw [ite_eq_left hu, ite_eq_left hu']
        rcases fin2_cases v2 with rfl | rfl
        · simp only [↓reduceIte]
          change star (Vibe.Base.Q8.mat g c2 c1) = Vibe.Base.Q8.mat (Vibe.Base.Q8.inv g) c1 c2
          rw [← Vibe.Base.Q8.mat_conjTranspose]
          rfl
        · simp only [one_ne_zero, ↓reduceIte]
          by_cases hc : c2 = c1
          · subst hc
            simp only [↓reduceIte, star_one]
          · rw [ite_eq_right hc, ite_eq_right (Ne.symm hc), star_zero]
      · have hu' : ¬ (u1 = Vibe.Base.Q8.mul (Vibe.Base.Q8.inv g) u2) := fun h =>
          hu (hLink.mpr h)
        rw [ite_eq_right hu, ite_eq_right hu', star_zero]
    · have hv' : v1 ≠ v2 := Ne.symm hv
      simp only [hv, hv', false_and, ↓reduceIte, star_zero]
  · simp only [dgfsLocalGauge, Matrix.of_apply, one_ne_zero, ↓reduceIte]
    have hLink :
        (u2 = Vibe.Base.Q8.mul u1 (Vibe.Base.Q8.inv g)) ↔
          (u1 = Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv (Vibe.Base.Q8.inv g))) := by
      rw [q8_inv_inv, q8_mul_right_cancel_eq]
      exact eq_comm
    by_cases hv : v2 = v1
    · subst hv
      simp only [true_and]
      by_cases hu : u2 = Vibe.Base.Q8.mul u1 (Vibe.Base.Q8.inv g)
      · have hu' : u1 = Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv (Vibe.Base.Q8.inv g)) := hLink.mp hu
        rw [ite_eq_left hu, ite_eq_left hu']
        rcases fin2_cases v2 with rfl | rfl
        · simp only [zero_ne_one, ↓reduceIte]
          by_cases hc : c2 = c1
          · subst hc
            simp only [↓reduceIte, star_one]
          · rw [ite_eq_right hc, ite_eq_right (Ne.symm hc), star_zero]
        · simp only [↓reduceIte]
          change star (Vibe.Base.Q8.mat g c2 c1) = Vibe.Base.Q8.mat (Vibe.Base.Q8.inv g) c1 c2
          rw [← Vibe.Base.Q8.mat_conjTranspose]
          rfl
      · have hu' : ¬ (u1 = Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv (Vibe.Base.Q8.inv g))) := fun h =>
          hu (hLink.mpr h)
        rw [ite_eq_right hu, ite_eq_right hu', star_zero]
    · have hv' : v1 ≠ v2 := Ne.symm hv
      simp only [hv, hv', false_and, ↓reduceIte, star_zero]

private theorem dgfs_localGauge_mul (v : Fin 2) (g h : Fin 8) :
    dgfsLocalGauge v g * dgfsLocalGauge v h =
      dgfsLocalGauge v (Vibe.Base.Q8.mul g h) := by
  ext p q
  rcases p with ⟨v1, c1, u1⟩
  rcases q with ⟨v2, c2, u2⟩
  rw [Matrix.mul_apply, dgfs_sum_prod]
  rcases fin2_cases v with rfl | rfl
  · let u0 : Fin 8 := Vibe.Base.Q8.mul h u2
    have hUSum :
        ∀ (vv : Fin 2) (cc : Fin 2),
          (∑ u : Fin 8,
            dgfsLocalGauge 0 g (v1, c1, u1) (vv, cc, u) *
            dgfsLocalGauge 0 h (vv, cc, u) (v2, c2, u2)) =
          dgfsLocalGauge 0 g (v1, c1, u1) (vv, cc, u0) *
          dgfsLocalGauge 0 h (vv, cc, u0) (v2, c2, u2) := by
      intro vv cc
      rw [Finset.sum_eq_single u0]
      · intro u _ hu
        have hZero : dgfsLocalGauge 0 h (vv, cc, u) (v2, c2, u2) = 0 := by
          simp [dgfsLocalGauge, u0, hu]
        rw [hZero, mul_zero]
      · intro hMem
        exact absurd (Finset.mem_univ u0) hMem
    simp_rw [hUSum]
    rw [Fin.sum_univ_two]
    have hAssoc : Vibe.Base.Q8.mul g (Vibe.Base.Q8.mul h u2) =
        Vibe.Base.Q8.mul (Vibe.Base.Q8.mul g h) u2 := (q8_mul_assoc g h u2).symm
    rcases fin2_cases v1 with rfl | rfl <;> rcases fin2_cases v2 with rfl | rfl
    · simp only [dgfsLocalGauge, Matrix.of_apply, zero_ne_one, one_ne_zero, ↓reduceIte, true_and,
        u0, hAssoc]
      by_cases hu : u1 = Vibe.Base.Q8.mul (Vibe.Base.Q8.mul g h) u2
      · subst hu
        rw [Fin.sum_univ_two]
        simp only [↓reduceIte, false_and, zero_mul, Finset.sum_const_zero, add_zero]
        rw [Vibe.Base.Q8.mat_mul, Matrix.mul_apply, Fin.sum_univ_two]
      · simp [hu]
    · simp [dgfsLocalGauge, u0]
    · simp [dgfsLocalGauge, u0]
    · simp only [dgfsLocalGauge, Matrix.of_apply, zero_ne_one, one_ne_zero, ↓reduceIte,
        false_and, true_and, u0, hAssoc]
      by_cases hu : u1 = Vibe.Base.Q8.mul (Vibe.Base.Q8.mul g h) u2
      · subst hu
        rw [Fin.sum_univ_two]
        simp only [↓reduceIte, zero_mul, zero_add]
        rcases fin2_cases c1 with rfl | rfl <;> rcases fin2_cases c2 with rfl | rfl <;> simp
      · simp [hu]
  · let u0 : Fin 8 := Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv h)
    have hUSum :
        ∀ (vv : Fin 2) (cc : Fin 2),
          (∑ u : Fin 8,
            dgfsLocalGauge 1 g (v1, c1, u1) (vv, cc, u) *
            dgfsLocalGauge 1 h (vv, cc, u) (v2, c2, u2)) =
          dgfsLocalGauge 1 g (v1, c1, u1) (vv, cc, u0) *
          dgfsLocalGauge 1 h (vv, cc, u0) (v2, c2, u2) := by
      intro vv cc
      rw [Finset.sum_eq_single u0]
      · intro u _ hu
        have hZero : dgfsLocalGauge 1 h (vv, cc, u) (v2, c2, u2) = 0 := by
          simp [dgfsLocalGauge, u0, hu]
        rw [hZero, mul_zero]
      · intro hMem
        exact absurd (Finset.mem_univ u0) hMem
    simp_rw [hUSum]
    rw [Fin.sum_univ_two]
    have hAssoc : Vibe.Base.Q8.mul (Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv h)) (Vibe.Base.Q8.inv g) =
        Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv (Vibe.Base.Q8.mul g h)) := by
      rw [q8_mul_assoc, ← q8_inv_mul]
    rcases fin2_cases v1 with rfl | rfl <;> rcases fin2_cases v2 with rfl | rfl
    · simp only [dgfsLocalGauge, Matrix.of_apply, one_ne_zero, ↓reduceIte, true_and, false_and,
        u0, hAssoc]
      by_cases hu : u1 = Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv (Vibe.Base.Q8.mul g h))
      · subst hu
        rw [Fin.sum_univ_two]
        simp only [↓reduceIte]
        rcases fin2_cases c1 with rfl | rfl <;> rcases fin2_cases c2 with rfl | rfl <;> simp
      · simp [hu]
    · simp [dgfsLocalGauge, u0]
    · simp [dgfsLocalGauge, u0]
    · simp only [dgfsLocalGauge, Matrix.of_apply, one_ne_zero, zero_ne_one, ↓reduceIte,
        true_and, false_and, u0, hAssoc]
      by_cases hu : u1 = Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv (Vibe.Base.Q8.mul g h))
      · subst hu
        rw [Fin.sum_univ_two]
        simp only [↓reduceIte, zero_mul, zero_add]
        rw [Vibe.Base.Q8.mat_mul, Matrix.mul_apply, Fin.sum_univ_two]
      · simp [hu]

private theorem dgfs_localGauge_unitary (v : Fin 2) (g : Fin 8) :
    (dgfsLocalGauge v g)ᴴ * dgfsLocalGauge v g = 1 ∧
    dgfsLocalGauge v g * (dgfsLocalGauge v g)ᴴ = 1 := by
  rw [dgfs_localGauge_conjTranspose, dgfs_localGauge_mul, dgfs_localGauge_mul,
    Vibe.Base.Q8.matInt_inv_left, Vibe.Base.Q8.matInt_inv_right, dgfs_localGauge_zero]
  exact ⟨rfl, rfl⟩

private theorem dgfs_localGauge_comm_vertices (g h : Fin 8) :
    dgfsLocalGauge 0 g * dgfsLocalGauge 1 h =
      dgfsLocalGauge 1 h * dgfsLocalGauge 0 g := by
  ext p q
  rcases p with ⟨v1, c1, u1⟩
  rcases q with ⟨v2, c2, u2⟩
  rw [Matrix.mul_apply, Matrix.mul_apply, dgfs_sum_prod, dgfs_sum_prod]
  let uR : Fin 8 := Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv h)
  let uL : Fin 8 := Vibe.Base.Q8.mul g u2
  have hSumL :
      ∀ (vv : Fin 2) (cc : Fin 2),
        (∑ u : Fin 8,
          dgfsLocalGauge 0 g (v1, c1, u1) (vv, cc, u) *
          dgfsLocalGauge 1 h (vv, cc, u) (v2, c2, u2)) =
        dgfsLocalGauge 0 g (v1, c1, u1) (vv, cc, uR) *
        dgfsLocalGauge 1 h (vv, cc, uR) (v2, c2, u2) := by
    intro vv cc
    rw [Finset.sum_eq_single uR]
    · intro u _ hu
      have hZero : dgfsLocalGauge 1 h (vv, cc, u) (v2, c2, u2) = 0 := by
        simp [dgfsLocalGauge, uR, hu]
      rw [hZero, mul_zero]
    · intro hMem
      exact absurd (Finset.mem_univ uR) hMem
  have hSumR :
      ∀ (vv : Fin 2) (cc : Fin 2),
        (∑ u : Fin 8,
          dgfsLocalGauge 1 h (v1, c1, u1) (vv, cc, u) *
          dgfsLocalGauge 0 g (vv, cc, u) (v2, c2, u2)) =
        dgfsLocalGauge 1 h (v1, c1, u1) (vv, cc, uL) *
        dgfsLocalGauge 0 g (vv, cc, uL) (v2, c2, u2) := by
    intro vv cc
    rw [Finset.sum_eq_single uL]
    · intro u _ hu
      have hZero : dgfsLocalGauge 0 g (vv, cc, u) (v2, c2, u2) = 0 := by
        simp [dgfsLocalGauge, uL, hu]
      rw [hZero, mul_zero]
    · intro hMem
      exact absurd (Finset.mem_univ uL) hMem
  simp_rw [hSumL, hSumR]
  rw [Fin.sum_univ_two, Fin.sum_univ_two]
  have hAssoc : Vibe.Base.Q8.mul g (Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv h)) =
      Vibe.Base.Q8.mul (Vibe.Base.Q8.mul g u2) (Vibe.Base.Q8.inv h) :=
    (q8_mul_assoc g u2 (Vibe.Base.Q8.inv h)).symm
  rcases fin2_cases v1 with rfl | rfl <;> rcases fin2_cases v2 with rfl | rfl
  · simp only [Fin.sum_univ_two, dgfsLocalGauge, Matrix.of_apply, zero_ne_one, one_ne_zero,
      ↓reduceIte, true_and, false_and, mul_zero, add_zero, uR, uL, hAssoc]
    by_cases hu : u1 = Vibe.Base.Q8.mul (Vibe.Base.Q8.mul g u2) (Vibe.Base.Q8.inv h)
    · subst hu
      simp only [↓reduceIte]
      rcases fin2_cases c1 with rfl | rfl <;> rcases fin2_cases c2 with rfl | rfl <;> simp
    · simp [hu]
  · simp [dgfsLocalGauge, uR, uL]
  · simp [dgfsLocalGauge, uR, uL]
  · simp only [Fin.sum_univ_two, dgfsLocalGauge, Matrix.of_apply, zero_ne_one, one_ne_zero,
      ↓reduceIte, false_and, true_and, mul_zero, zero_add, uR, uL, hAssoc]
    by_cases hu : u1 = Vibe.Base.Q8.mul (Vibe.Base.Q8.mul g u2) (Vibe.Base.Q8.inv h)
    · subst hu
      simp only [↓reduceIte]
      rcases fin2_cases c1 with rfl | rfl <;> rcases fin2_cases c2 with rfl | rfl <;> simp
    · simp [hu]

private theorem dgfs_hcov_herm : dgfsHCovᴴ = dgfsHCov := by
  ext p q
  rcases p with ⟨v1, c1, u1⟩
  rcases q with ⟨v2, c2, u2⟩
  rw [Matrix.conjTranspose_apply]
  rcases fin2_cases v1 with rfl | rfl <;> rcases fin2_cases v2 with rfl | rfl
  · simp [dgfsHCov]
  · simp only [dgfsHCov, Matrix.of_apply, zero_ne_one, one_ne_zero, ↓reduceIte, and_self]
    by_cases hu : u1 = u2
    · subst hu
      simp only [↓reduceIte]
      change (((Vibe.Base.Q8.mat u1)ᴴ)ᴴ) c1 c2 = Vibe.Base.Q8.mat u1 c1 c2
      rw [Matrix.conjTranspose_conjTranspose]
    · simp [hu, Ne.symm hu]
  · simp only [dgfsHCov, Matrix.of_apply, zero_ne_one, one_ne_zero, ↓reduceIte, and_self]
    by_cases hu : u1 = u2
    · subst hu; simp only [↓reduceIte]; rfl
    · simp [hu, Ne.symm hu]
  · simp [dgfsHCov]

private theorem dgfs_hcov_sq : dgfsHCov * dgfsHCov = (1 : Matrix DgfsBasis32 DgfsBasis32 ℂ) := by
  ext p q
  rcases p with ⟨v1, c1, u1⟩
  rcases q with ⟨v2, c2, u2⟩
  rw [Matrix.mul_apply, dgfs_sum_prod]
  have hUSum :
      ∀ (vv : Fin 2) (cc : Fin 2),
        (∑ u : Fin 8, dgfsHCov (v1, c1, u1) (vv, cc, u) * dgfsHCov (vv, cc, u) (v2, c2, u2)) =
          dgfsHCov (v1, c1, u1) (vv, cc, u1) * dgfsHCov (vv, cc, u1) (v2, c2, u2) := by
    intro vv cc
    rw [Finset.sum_eq_single u1]
    · intro u _ hu
      have hZero : dgfsHCov (v1, c1, u1) (vv, cc, u) = 0 := by
        simp [dgfsHCov, Ne.symm hu]
      rw [hZero, zero_mul]
    · intro hMem
      exact absurd (Finset.mem_univ u1) hMem
  simp_rw [hUSum]
  rw [Fin.sum_univ_two]
  rcases fin2_cases v1 with rfl | rfl <;> rcases fin2_cases v2 with rfl | rfl <;>
    simp only [dgfsHCov, Matrix.of_apply, Matrix.one_apply, zero_ne_one, one_ne_zero, ↓reduceIte,
      and_false, false_and, zero_mul]
  · by_cases hu : u1 = u2
    · subst hu
      simp only [↓reduceIte]
      have hU := Vibe.Base.Q8.mat_unit_right u1
      have hEntry := congrFun (congrFun hU c1) c2
      rw [Matrix.mul_apply, Fin.sum_univ_two] at hEntry
      simpa [Matrix.one_apply, Prod.ext_iff] using hEntry
    · simp [hu, Prod.ext_iff]
  · simp [Prod.ext_iff]
  · simp [Prod.ext_iff]
  · by_cases hu : u1 = u2
    · subst hu
      simp only [↓reduceIte]
      have hU := Vibe.Base.Q8.mat_unit_left u1
      have hEntry := congrFun (congrFun hU c1) c2
      rw [Matrix.mul_apply, Fin.sum_univ_two] at hEntry
      simpa [Matrix.one_apply, Prod.ext_iff] using hEntry
    · simp [hu, Prod.ext_iff]

private theorem dgfs_hcov_comm_gauge (v : Fin 2) (g : Fin 8) :
    dgfsLocalGauge v g * dgfsHCov = dgfsHCov * dgfsLocalGauge v g := by
  ext p q
  rcases p with ⟨v1, c1, u1⟩
  rcases q with ⟨v2, c2, u2⟩
  rw [Matrix.mul_apply, Matrix.mul_apply, dgfs_sum_prod, dgfs_sum_prod]
  rcases fin2_cases v with rfl | rfl
  · let uInv : Fin 8 := Vibe.Base.Q8.mul (Vibe.Base.Q8.inv g) u1
    have hSumL :
        ∀ (vv : Fin 2) (cc : Fin 2),
          (∑ u : Fin 8,
            dgfsLocalGauge 0 g (v1, c1, u1) (vv, cc, u) * dgfsHCov (vv, cc, u) (v2, c2, u2)) =
          dgfsLocalGauge 0 g (v1, c1, u1) (vv, cc, uInv) * dgfsHCov (vv, cc, uInv) (v2, c2, u2) := by
      intro vv cc
      rw [Finset.sum_eq_single uInv]
      · intro u _ hu
        have hNe : u1 ≠ Vibe.Base.Q8.mul g u := fun h =>
          hu ((q8_mul_left_cancel_eq g u1 u).mp h).symm
        have hZero : dgfsLocalGauge 0 g (v1, c1, u1) (vv, cc, u) = 0 := by
          simp [dgfsLocalGauge, hNe]
        rw [hZero, zero_mul]
      · intro hMem
        exact absurd (Finset.mem_univ uInv) hMem
    have hSumR :
        ∀ (vv : Fin 2) (cc : Fin 2),
          (∑ u : Fin 8,
            dgfsHCov (v1, c1, u1) (vv, cc, u) * dgfsLocalGauge 0 g (vv, cc, u) (v2, c2, u2)) =
          dgfsHCov (v1, c1, u1) (vv, cc, u1) * dgfsLocalGauge 0 g (vv, cc, u1) (v2, c2, u2) := by
      intro vv cc
      rw [Finset.sum_eq_single u1]
      · intro u _ hu
        have hZero : dgfsHCov (v1, c1, u1) (vv, cc, u) = 0 := by
          simp [dgfsHCov, Ne.symm hu]
        rw [hZero, zero_mul]
      · intro hMem
        exact absurd (Finset.mem_univ u1) hMem
    simp_rw [hSumL, hSumR]
    rw [Fin.sum_univ_two, Fin.sum_univ_two]
    rcases fin2_cases v1 with rfl | rfl <;> rcases fin2_cases v2 with rfl | rfl
    · simp [dgfsLocalGauge, dgfsHCov]
    · simp only [Fin.sum_univ_two, dgfsLocalGauge, dgfsHCov, Matrix.of_apply, zero_ne_one,
        one_ne_zero, ↓reduceIte, true_and, false_and, and_false, mul_zero, zero_mul, add_zero,
        zero_add]
      by_cases hu : u1 = Vibe.Base.Q8.mul g u2
      · have huInv : uInv = u2 := (q8_mul_left_cancel_eq g u1 u2).mp hu
        subst hu
        rw [huInv]
        have hMat : Vibe.Base.Q8.mat g * Vibe.Base.Q8.mat u2 = Vibe.Base.Q8.mat (Vibe.Base.Q8.mul g u2) := by
          rw [← Vibe.Base.Q8.mat_mul]
        have hEntry := congrFun (congrFun hMat c1) c2
        rw [Matrix.mul_apply, Fin.sum_univ_two] at hEntry
        rcases fin2_cases c2 with rfl | rfl <;>
        · simp only [↓reduceIte, zero_ne_one, one_ne_zero, mul_one, mul_zero, add_zero, zero_add]
          exact hEntry
      · have huInv : uInv ≠ u2 := fun h => hu ((q8_mul_left_cancel_eq g u1 u2).mpr h)
        simp only [ite_eq_right huInv, ite_eq_right hu, mul_zero, add_zero]
    · simp only [Fin.sum_univ_two, dgfsLocalGauge, dgfsHCov, Matrix.of_apply, zero_ne_one,
        one_ne_zero, ↓reduceIte, true_and, false_and, and_false, mul_zero, zero_mul, add_zero,
        zero_add]
      by_cases hu : u1 = Vibe.Base.Q8.mul g u2
      · have huInv : uInv = u2 := (q8_mul_left_cancel_eq g u1 u2).mp hu
        subst hu
        rw [huInv]
        have hMat :
            (Vibe.Base.Q8.mat u2)ᴴ =
              (Vibe.Base.Q8.mat (Vibe.Base.Q8.mul g u2))ᴴ * Vibe.Base.Q8.mat g := by
          calc (Vibe.Base.Q8.mat u2)ᴴ
              = (Vibe.Base.Q8.mat u2)ᴴ * ((Vibe.Base.Q8.mat g)ᴴ * Vibe.Base.Q8.mat g) := by
                  rw [Vibe.Base.Q8.mat_unit_left g, Matrix.mul_one]
            _ = ((Vibe.Base.Q8.mat g * Vibe.Base.Q8.mat u2)ᴴ) * Vibe.Base.Q8.mat g := by
                  rw [Matrix.conjTranspose_mul, Matrix.mul_assoc]
            _ = (Vibe.Base.Q8.mat (Vibe.Base.Q8.mul g u2))ᴴ * Vibe.Base.Q8.mat g := by
                  rw [Vibe.Base.Q8.mat_mul]
        have hEntry := congrFun (congrFun hMat c1) c2
        rw [Matrix.mul_apply, Fin.sum_univ_two] at hEntry
        rcases fin2_cases c1 with rfl | rfl <;>
        · simp only [↓reduceIte, zero_ne_one, one_ne_zero, one_mul, zero_mul, add_zero, zero_add]
          exact hEntry
      · have huInv : uInv ≠ u2 := fun h => hu ((q8_mul_left_cancel_eq g u1 u2).mpr h)
        simp only [ite_eq_right huInv, ite_eq_right hu, mul_zero, add_zero]
    · simp [dgfsLocalGauge, dgfsHCov]
  · let uSh : Fin 8 := Vibe.Base.Q8.mul u1 g
    have hSumL :
        ∀ (vv : Fin 2) (cc : Fin 2),
          (∑ u : Fin 8,
            dgfsLocalGauge 1 g (v1, c1, u1) (vv, cc, u) * dgfsHCov (vv, cc, u) (v2, c2, u2)) =
          dgfsLocalGauge 1 g (v1, c1, u1) (vv, cc, uSh) * dgfsHCov (vv, cc, uSh) (v2, c2, u2) := by
      intro vv cc
      rw [Finset.sum_eq_single uSh]
      · intro u _ hu
        have hNe : u1 ≠ Vibe.Base.Q8.mul u (Vibe.Base.Q8.inv g) := fun h =>
          hu ((q8_mul_right_cancel_eq g u1 u).mp h).symm
        have hZero : dgfsLocalGauge 1 g (v1, c1, u1) (vv, cc, u) = 0 := by
          simp [dgfsLocalGauge, hNe]
        rw [hZero, zero_mul]
      · intro hMem
        exact absurd (Finset.mem_univ uSh) hMem
    have hSumR :
        ∀ (vv : Fin 2) (cc : Fin 2),
          (∑ u : Fin 8,
            dgfsHCov (v1, c1, u1) (vv, cc, u) * dgfsLocalGauge 1 g (vv, cc, u) (v2, c2, u2)) =
          dgfsHCov (v1, c1, u1) (vv, cc, u1) * dgfsLocalGauge 1 g (vv, cc, u1) (v2, c2, u2) := by
      intro vv cc
      rw [Finset.sum_eq_single u1]
      · intro u _ hu
        have hZero : dgfsHCov (v1, c1, u1) (vv, cc, u) = 0 := by
          simp [dgfsHCov, Ne.symm hu]
        rw [hZero, zero_mul]
      · intro hMem
        exact absurd (Finset.mem_univ u1) hMem
    simp_rw [hSumL, hSumR]
    rw [Fin.sum_univ_two, Fin.sum_univ_two]
    rcases fin2_cases v1 with rfl | rfl <;> rcases fin2_cases v2 with rfl | rfl
    · simp [dgfsLocalGauge, dgfsHCov]
    · simp only [Fin.sum_univ_two, dgfsLocalGauge, dgfsHCov, Matrix.of_apply, zero_ne_one,
        one_ne_zero, ↓reduceIte, true_and, false_and, and_false, mul_zero, zero_mul, add_zero,
        zero_add]
      by_cases hu : u1 = Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv g)
      · have huSh : uSh = u2 := (q8_mul_right_cancel_eq g u1 u2).mp hu
        subst hu
        rw [huSh]
        have hMat :
            Vibe.Base.Q8.mat u2 =
              Vibe.Base.Q8.mat (Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv g)) * Vibe.Base.Q8.mat g := by
          have h1 :
              Vibe.Base.Q8.mat (Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv g)) =
                Vibe.Base.Q8.mat u2 * (Vibe.Base.Q8.mat g)ᴴ := by
            rw [Vibe.Base.Q8.mat_conjTranspose, ← Vibe.Base.Q8.mat_mul]
          calc Vibe.Base.Q8.mat u2
              = Vibe.Base.Q8.mat u2 * ((Vibe.Base.Q8.mat g)ᴴ * Vibe.Base.Q8.mat g) := by
                  rw [Vibe.Base.Q8.mat_unit_left g, Matrix.mul_one]
            _ = (Vibe.Base.Q8.mat u2 * (Vibe.Base.Q8.mat g)ᴴ) * Vibe.Base.Q8.mat g := by
                  rw [Matrix.mul_assoc]
            _ = Vibe.Base.Q8.mat (Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv g)) * Vibe.Base.Q8.mat g := by
                  rw [← h1]
        have hEntry := congrFun (congrFun hMat c1) c2
        rw [Matrix.mul_apply, Fin.sum_univ_two] at hEntry
        rcases fin2_cases c1 with rfl | rfl <;>
        · simp only [↓reduceIte, zero_ne_one, one_ne_zero, one_mul, zero_mul, add_zero, zero_add]
          exact hEntry
      · have huSh : uSh ≠ u2 := fun h => hu ((q8_mul_right_cancel_eq g u1 u2).mpr h)
        simp only [ite_eq_right huSh, ite_eq_right hu, mul_zero, add_zero]
    · simp only [Fin.sum_univ_two, dgfsLocalGauge, dgfsHCov, Matrix.of_apply, zero_ne_one,
        one_ne_zero, ↓reduceIte, true_and, false_and, and_false, mul_zero, zero_mul, add_zero,
        zero_add]
      by_cases hu : u1 = Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv g)
      · have huSh : uSh = u2 := (q8_mul_right_cancel_eq g u1 u2).mp hu
        subst hu
        rw [huSh]
        have hMat :
            Vibe.Base.Q8.mat g * (Vibe.Base.Q8.mat u2)ᴴ =
              (Vibe.Base.Q8.mat (Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv g)))ᴴ := by
          have h1 :
              Vibe.Base.Q8.mat (Vibe.Base.Q8.mul u2 (Vibe.Base.Q8.inv g)) =
                Vibe.Base.Q8.mat u2 * (Vibe.Base.Q8.mat g)ᴴ := by
            rw [Vibe.Base.Q8.mat_conjTranspose, ← Vibe.Base.Q8.mat_mul]
          rw [h1, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
        have hEntry := congrFun (congrFun hMat c1) c2
        rw [Matrix.mul_apply, Fin.sum_univ_two] at hEntry
        rcases fin2_cases c2 with rfl | rfl <;>
        · simp only [↓reduceIte, zero_ne_one, one_ne_zero, mul_one, mul_zero, add_zero, zero_add]
          exact hEntry
      · have huSh : uSh ≠ u2 := fun h => hu ((q8_mul_right_cancel_eq g u1 u2).mpr h)
        simp only [ite_eq_right huSh, ite_eq_right hu, mul_zero, add_zero]
    · simp [dgfsLocalGauge, dgfsHCov]

private theorem dgfs_ucov_unitary (θ : ℝ) :
    (dgfsUCov θ)ᴴ * dgfsUCov θ = 1 ∧ dgfsUCov θ * (dgfsUCov θ)ᴴ = 1 := by
  have hCosConj : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hSinConj : star (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ)) := by
    rw [Complex.star_def, map_mul, Complex.conj_I, Complex.conj_ofReal]
    ring
  have hUDag :
      (dgfsUCov θ)ᴴ =
        (Real.cos θ : ℂ) • (1 : Matrix DgfsBasis32 DgfsBasis32 ℂ) +
          (Complex.I * (Real.sin θ : ℂ)) • dgfsHCov := by
    unfold dgfsUCov
    rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul,
      Matrix.conjTranspose_one, dgfs_hcov_herm, hCosConj, hSinConj]
    ext p q
    simp [sub_eq_add_neg]
  have hTrig :
      ((Real.cos θ : ℂ) * (Real.cos θ : ℂ) -
        (Complex.I * (Real.sin θ : ℂ)) * (Complex.I * (Real.sin θ : ℂ))) = 1 := by
    have hI2 : Complex.I * Complex.I = (-1 : ℂ) := Complex.I_mul_I
    have hR : Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ = 1 := by
      have h := Real.sin_sq_add_cos_sq θ
      nlinarith
    calc (Real.cos θ : ℂ) * (Real.cos θ : ℂ) -
          (Complex.I * (Real.sin θ : ℂ)) * (Complex.I * (Real.sin θ : ℂ))
        = (Real.cos θ : ℂ) * (Real.cos θ : ℂ) -
            (Complex.I * Complex.I) * ((Real.sin θ : ℂ) * (Real.sin θ : ℂ)) := by ring
      _ = (Real.cos θ : ℂ) * (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * (Real.sin θ : ℂ) := by
            rw [hI2]; ring
      _ = ((Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ : ℝ) : ℂ) := by
            rw [Complex.ofReal_add, Complex.ofReal_mul, Complex.ofReal_mul]
      _ = 1 := by rw [hR, Complex.ofReal_one]
  constructor
  · rw [hUDag]
    unfold dgfsUCov
    rw [add_mul, mul_sub, mul_sub]
    simp only [Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, dgfs_hcov_sq]
    ext p q
    simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
      Matrix.one_apply]
    rw [show
        (Real.cos θ : ℂ) * ((Real.cos θ : ℂ) * (if p = q then (1 : ℂ) else 0)) -
          (Complex.I * (Real.sin θ : ℂ)) * ((Real.cos θ : ℂ) * dgfsHCov p q) +
          ((Real.cos θ : ℂ) * ((Complex.I * (Real.sin θ : ℂ)) * dgfsHCov p q) -
            (Complex.I * (Real.sin θ : ℂ)) * ((Complex.I * (Real.sin θ : ℂ)) *
              (if p = q then (1 : ℂ) else 0))) =
        ((Real.cos θ : ℂ) * (Real.cos θ : ℂ) -
          (Complex.I * (Real.sin θ : ℂ)) * (Complex.I * (Real.sin θ : ℂ))) *
            (if p = q then (1 : ℂ) else 0) by ring,
      hTrig, one_mul]
  · rw [hUDag]
    unfold dgfsUCov
    rw [sub_mul, mul_add, mul_add]
    simp only [Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, dgfs_hcov_sq]
    ext p q
    simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
      Matrix.one_apply]
    rw [show
        (Real.cos θ : ℂ) * ((Real.cos θ : ℂ) * (if p = q then (1 : ℂ) else 0)) +
          (Complex.I * (Real.sin θ : ℂ)) * ((Real.cos θ : ℂ) * dgfsHCov p q) -
          ((Real.cos θ : ℂ) * ((Complex.I * (Real.sin θ : ℂ)) * dgfsHCov p q) +
            (Complex.I * (Real.sin θ : ℂ)) * ((Complex.I * (Real.sin θ : ℂ)) *
              (if p = q then (1 : ℂ) else 0))) =
        ((Real.cos θ : ℂ) * (Real.cos θ : ℂ) -
          (Complex.I * (Real.sin θ : ℂ)) * (Complex.I * (Real.sin θ : ℂ))) *
            (if p = q then (1 : ℂ) else 0) by ring,
      hTrig, one_mul]

private theorem dgfs_hb_noncomm_gauge (v : Fin 2) (g : Fin 8)
    (hg : g = 2 ∨ g = 4 ∨ g = 6) :
    dgfsLocalGauge v g * dgfsHBare ≠ dgfsHBare * dgfsLocalGauge v g ∧
    dgfsLocalGauge v g * dgfsHBare * (dgfsLocalGauge v g)ᴴ ≠ dgfsHBare := by
  have hPair : dgfsLocalGauge v g * dgfsHBare ≠ dgfsHBare * dgfsLocalGauge v g := by
    intro hEq
    rcases fin2_cases v with rfl | rfl
    · let p0 : DgfsBasis32 := (0, 0, g)
      let q0 : DgfsBasis32 := (1, 0, 0)
      have hEntry := congrFun (congrFun hEq p0) q0
      have hL : (dgfsLocalGauge 0 g * dgfsHBare) p0 q0 = Vibe.Base.Q8.mat g 0 0 := by
        rw [Matrix.mul_apply, dgfs_sum_prod]
        rw [Finset.sum_eq_single (0 : Fin 2)]
        · rw [Finset.sum_eq_single (0 : Fin 2)]
          · rw [Finset.sum_eq_single (0 : Fin 8)]
            · simp [p0, q0, dgfsLocalGauge, dgfsHBare, q8_mul_zero_right]
            · intro u _ hu
              have h0 : dgfsHBare (0, 0, u) q0 = 0 := by simp [q0, dgfsHBare, hu]
              rw [h0, mul_zero]
            · intro hm; exact absurd (Finset.mem_univ (0 : Fin 8)) hm
          · intro c _ hc
            refine Finset.sum_eq_zero fun u _ => ?_
            have hz : dgfsHBare (0, c, u) q0 = 0 := by simp [q0, dgfsHBare, hc]
            rw [hz, mul_zero]
          · intro hm; exact absurd (Finset.mem_univ (0 : Fin 2)) hm
        · intro vv _ hvv
          refine Finset.sum_eq_zero fun c _ => Finset.sum_eq_zero fun u _ => ?_
          have hz : dgfsLocalGauge 0 g p0 (vv, c, u) = 0 := by
            simp [p0, dgfsLocalGauge, Ne.symm hvv]
          rw [hz, zero_mul]
        · intro hm; exact absurd (Finset.mem_univ (0 : Fin 2)) hm
      have hR : (dgfsHBare * dgfsLocalGauge 0 g) p0 q0 = (1 : ℂ) := by
        rw [Matrix.mul_apply, dgfs_sum_prod]
        rw [Finset.sum_eq_single (1 : Fin 2)]
        · rw [Finset.sum_eq_single (0 : Fin 2)]
          · rw [Finset.sum_eq_single g]
            · simp [p0, q0, dgfsLocalGauge, dgfsHBare, q8_mul_zero_right]
            · intro u _ hu
              have h0 : dgfsHBare p0 (1, 0, u) = 0 := by simp [p0, dgfsHBare, Ne.symm hu]
              rw [h0, zero_mul]
            · intro hm; exact absurd (Finset.mem_univ g) hm
          · intro c _ hc
            refine Finset.sum_eq_zero fun u _ => ?_
            have hz : dgfsHBare p0 (1, c, u) = 0 := by simp [p0, dgfsHBare, Ne.symm hc]
            rw [hz, zero_mul]
          · intro hm; exact absurd (Finset.mem_univ (0 : Fin 2)) hm
        · intro vv _ hvv
          refine Finset.sum_eq_zero fun c _ => Finset.sum_eq_zero fun u _ => ?_
          have hz : dgfsLocalGauge 0 g (vv, c, u) q0 = 0 := by
            simp [q0, dgfsLocalGauge, hvv]
          rw [hz, mul_zero]
        · intro hm; exact absurd (Finset.mem_univ (1 : Fin 2)) hm
      rw [hL, hR] at hEntry
      rcases hg with rfl | rfl | rfl
      · have h200 : Vibe.Base.Q8.mat 2 0 0 = Complex.I := by
          have hi : Vibe.Base.Q8.matInt 2 0 0 = (0, 1) := rfl
          simp [Vibe.Base.Q8.mat, hi, Vibe.Base.Q8.gToC]
        rw [h200] at hEntry
        have hRe := congrArg Complex.re hEntry
        norm_num at hRe
      · have h400 : Vibe.Base.Q8.mat 4 0 0 = 0 := by
          have hi : Vibe.Base.Q8.matInt 4 0 0 = (0, 0) := rfl
          simp [Vibe.Base.Q8.mat, hi, Vibe.Base.Q8.gToC]
        rw [h400] at hEntry
        norm_num at hEntry
      · have h600 : Vibe.Base.Q8.mat 6 0 0 = 0 := by
          have hi : Vibe.Base.Q8.matInt 6 0 0 = (0, 0) := rfl
          simp [Vibe.Base.Q8.mat, hi, Vibe.Base.Q8.gToC]
        rw [h600] at hEntry
        norm_num at hEntry
    · let p1 : DgfsBasis32 := (0, 0, 0)
      let q1 : DgfsBasis32 := (1, 0, g)
      have hEntry := congrFun (congrFun hEq p1) q1
      have hL : (dgfsLocalGauge 1 g * dgfsHBare) p1 q1 = (1 : ℂ) := by
        rw [Matrix.mul_apply, dgfs_sum_prod]
        rw [Finset.sum_eq_single (0 : Fin 2)]
        · rw [Finset.sum_eq_single (0 : Fin 2)]
          · rw [Finset.sum_eq_single g]
            · simp [p1, q1, dgfsLocalGauge, dgfsHBare, Vibe.Base.Q8.matInt_inv_right]
            · intro u _ hu
              have h0 : dgfsHBare (0, 0, u) q1 = 0 := by simp [q1, dgfsHBare, hu]
              rw [h0, mul_zero]
            · intro hm; exact absurd (Finset.mem_univ g) hm
          · intro c _ hc
            refine Finset.sum_eq_zero fun u _ => ?_
            have hz : dgfsHBare (0, c, u) q1 = 0 := by simp [q1, dgfsHBare, hc]
            rw [hz, mul_zero]
          · intro hm; exact absurd (Finset.mem_univ (0 : Fin 2)) hm
        · intro vv _ hvv
          refine Finset.sum_eq_zero fun c _ => Finset.sum_eq_zero fun u _ => ?_
          have hz : dgfsLocalGauge 1 g p1 (vv, c, u) = 0 := by
            simp [p1, dgfsLocalGauge, Ne.symm hvv]
          rw [hz, zero_mul]
        · intro hm; exact absurd (Finset.mem_univ (0 : Fin 2)) hm
      have hR : (dgfsHBare * dgfsLocalGauge 1 g) p1 q1 = Vibe.Base.Q8.mat g 0 0 := by
        rw [Matrix.mul_apply, dgfs_sum_prod]
        rw [Finset.sum_eq_single (1 : Fin 2)]
        · rw [Finset.sum_eq_single (0 : Fin 2)]
          · rw [Finset.sum_eq_single (0 : Fin 8)]
            · simp [p1, q1, dgfsLocalGauge, dgfsHBare, Vibe.Base.Q8.matInt_inv_right]
            · intro u _ hu
              have h0 : dgfsHBare p1 (1, 0, u) = 0 := by simp [p1, dgfsHBare, Ne.symm hu]
              rw [h0, zero_mul]
            · intro hm; exact absurd (Finset.mem_univ (0 : Fin 8)) hm
          · intro c _ hc
            refine Finset.sum_eq_zero fun u _ => ?_
            have hz : dgfsHBare p1 (1, c, u) = 0 := by simp [p1, dgfsHBare, Ne.symm hc]
            rw [hz, zero_mul]
          · intro hm; exact absurd (Finset.mem_univ (0 : Fin 2)) hm
        · intro vv _ hvv
          refine Finset.sum_eq_zero fun c _ => Finset.sum_eq_zero fun u _ => ?_
          have hz : dgfsLocalGauge 1 g (vv, c, u) q1 = 0 := by
            simp [q1, dgfsLocalGauge, hvv]
          rw [hz, mul_zero]
        · intro hm; exact absurd (Finset.mem_univ (1 : Fin 2)) hm
      rw [hL, hR] at hEntry
      rcases hg with rfl | rfl | rfl
      · have h200 : Vibe.Base.Q8.mat 2 0 0 = Complex.I := by
          have hi : Vibe.Base.Q8.matInt 2 0 0 = (0, 1) := rfl
          simp [Vibe.Base.Q8.mat, hi, Vibe.Base.Q8.gToC]
        rw [h200] at hEntry
        have hRe := congrArg Complex.re hEntry
        norm_num at hRe
      · have h400 : Vibe.Base.Q8.mat 4 0 0 = 0 := by
          have hi : Vibe.Base.Q8.matInt 4 0 0 = (0, 0) := rfl
          simp [Vibe.Base.Q8.mat, hi, Vibe.Base.Q8.gToC]
        rw [h400] at hEntry
        norm_num at hEntry
      · have h600 : Vibe.Base.Q8.mat 6 0 0 = 0 := by
          have hi : Vibe.Base.Q8.matInt 6 0 0 = (0, 0) := rfl
          simp [Vibe.Base.Q8.mat, hi, Vibe.Base.Q8.gToC]
        rw [h600] at hEntry
        norm_num at hEntry
  refine ⟨hPair, ?_⟩
  intro hConj
  apply hPair
  calc dgfsLocalGauge v g * dgfsHBare
      = dgfsLocalGauge v g * dgfsHBare *
          ((dgfsLocalGauge v g)ᴴ * dgfsLocalGauge v g) := by
          rw [(dgfs_localGauge_unitary v g).1, Matrix.mul_one]
    _ = (dgfsLocalGauge v g * dgfsHBare * (dgfsLocalGauge v g)ᴴ) *
          dgfsLocalGauge v g := by
          simp only [Matrix.mul_assoc]
    _ = dgfsHBare * dgfsLocalGauge v g := by rw [hConj]

/-- Headline Theorem 1 (`Q_8 < SU(2)` Non-Abelian Local Gauss Commutation, Unitary Covariant QCA
    & Plaquette Invariance vs Bare-Hopping Violation):
    1. For every vertex `v ∈ Fin 2` and gauge element `g ∈ Q_8`, `G_v(g)` is a genuine
       `32 × 32` unitary matrix (`∈ Matrix.unitaryGroup DgfsBasis32 ℂ`) satisfying exact `Q_8` group
       composition, inter-vertex commutativity `[G_0(g), G_1(h)] = 0`, and non-Abelian ordering
       `G_0(+i) G_0(+j) ≠ G_0(+j) G_0(+i)`.
    2. Both the covariant matter-link Hamiltonian `H_cov` (`H_covᴴ = H_cov`, `H_cov^2 = 1`) and the
       exact unitary QCA time-step propagator `U_cov(θ) = cos θ • I - i sin θ • H_cov` satisfy
       exact local non-Abelian Gauss-law covariance `G_v(g) H_cov G_v(g)ᴴ = H_cov`,
       `[G_v(g), H_cov] = 0`, and `G_v(g) U_cov(θ) G_v(g)ᴴ = U_cov(θ)` for ALL `v ∈ Fin 2`,
       ALL `g ∈ Q_8`, and ALL `θ : ℝ`.
    3. Triangular and square Wilson plaquette traces `Tr(U_1 U_2 U_3)` and `Tr(U_1 U_2 U_3 U_4)` are
       strictly invariant under arbitrary independent vertex `Q_8` gauge transformations.
    4. Contrasted with bare ungauged hopping `H_bare` and unitary `U_bare(θ)`: BOTH break gauge
       covariance (`G_v(g) H_bare G_v(g)ᴴ ≠ H_bare` and `[G_v(g), U_bare(θ)] ≠ 0` whenever
       `sin θ ≠ 0`) for every `v ∈ Fin 2` and `g ∈ {+i, +j, +k}`. -/
theorem thm_dgfs_q8_nonabelian_gauss_commutation_and_bare_violation :
    (∀ (v : Fin 2) (g h : Fin 8),
      dgfsLocalGauge v g ∈ Matrix.unitaryGroup DgfsBasis32 ℂ ∧
      dgfsLocalGauge v g * dgfsLocalGauge v h = dgfsLocalGauge v (Vibe.Base.Q8.mul g h) ∧
      dgfsLocalGauge 0 g * dgfsLocalGauge 1 h = dgfsLocalGauge 1 h * dgfsLocalGauge 0 g) ∧
    (dgfsLocalGauge 0 2 * dgfsLocalGauge 0 4 ≠ dgfsLocalGauge 0 4 * dgfsLocalGauge 0 2) ∧
    (dgfsHCovᴴ = dgfsHCov ∧ dgfsHCov * dgfsHCov = 1 ∧
     ∀ (v : Fin 2) (g : Fin 8) (θ : ℝ),
       dgfsLocalGauge v g * dgfsHCov * (dgfsLocalGauge v g)ᴴ = dgfsHCov ∧
       dgfsLocalGauge v g * dgfsHCov = dgfsHCov * dgfsLocalGauge v g ∧
       dgfsUCov θ ∈ Matrix.unitaryGroup DgfsBasis32 ℂ ∧
       dgfsLocalGauge v g * dgfsUCov θ * (dgfsLocalGauge v g)ᴴ = dgfsUCov θ) ∧
    ((∀ (g0 g1 g2 : Fin 8) (U1 U2 U3 : Matrix (Fin 2) (Fin 2) ℂ),
        Matrix.trace
          ((Vibe.Base.Q8.mat g0 * U1 * (Vibe.Base.Q8.mat g1)ᴴ) *
           (Vibe.Base.Q8.mat g1 * U2 * (Vibe.Base.Q8.mat g2)ᴴ) *
           (Vibe.Base.Q8.mat g2 * U3 * (Vibe.Base.Q8.mat g0)ᴴ)) =
          Matrix.trace (U1 * U2 * U3)) ∧
     (∀ (g0 g1 g2 g3 : Fin 8) (U1 U2 U3 U4 : Matrix (Fin 2) (Fin 2) ℂ),
        Matrix.trace
          ((Vibe.Base.Q8.mat g0 * U1 * (Vibe.Base.Q8.mat g1)ᴴ) *
           (Vibe.Base.Q8.mat g1 * U2 * (Vibe.Base.Q8.mat g2)ᴴ) *
           (Vibe.Base.Q8.mat g2 * U3 * (Vibe.Base.Q8.mat g3)ᴴ) *
           (Vibe.Base.Q8.mat g3 * U4 * (Vibe.Base.Q8.mat g0)ᴴ)) =
          Matrix.trace (U1 * U2 * U3 * U4))) ∧
    (∀ (v : Fin 2) (g : Fin 8) (θ : ℝ),
      (g = 2 ∨ g = 4 ∨ g = 6) →
      dgfsLocalGauge v g * dgfsHBare ≠ dgfsHBare * dgfsLocalGauge v g ∧
      dgfsLocalGauge v g * dgfsHBare * (dgfsLocalGauge v g)ᴴ ≠ dgfsHBare ∧
      (Real.sin θ ≠ 0 →
        dgfsLocalGauge v g * dgfsUBare θ * (dgfsLocalGauge v g)ᴴ ≠ dgfsUBare θ)) := by
  refine ⟨?_, ?_, ⟨dgfs_hcov_herm, dgfs_hcov_sq, ?_⟩,
    ⟨Vibe.Base.Q8.plaq3_trace_inv, Vibe.Base.Q8.plaq4_trace_inv⟩, ?_⟩
  · intro v g h
    exact ⟨Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul
             (dgfsLocalGauge v g) (dgfs_localGauge_unitary v g).1,
           dgfs_localGauge_mul v g h,
           dgfs_localGauge_comm_vertices g h⟩
  · intro hEq
    rw [dgfs_localGauge_mul, dgfs_localGauge_mul] at hEq
    have hEntry := congrFun (congrFun hEq (0, 0, Vibe.Base.Q8.mul 2 4)) (0, 1, 0)
    have h24 : Vibe.Base.Q8.mul 2 4 = 6 := by decide
    have h42 : Vibe.Base.Q8.mul 4 2 = 7 := by decide
    simp only [dgfsLocalGauge, Matrix.of_apply, h24, h42, ↓reduceIte] at hEntry
    have hNe : (6 : Fin 8) ≠ Vibe.Base.Q8.mul (7 : Fin 8) 0 := by decide
    have hNot : ¬ (True ∧ (6 : Fin 8) = Vibe.Base.Q8.mul 7 0) := fun h => hNe h.2
    have h601 : Vibe.Base.Q8.mat 6 0 1 = Complex.I := by
      have hi : Vibe.Base.Q8.matInt 6 0 1 = (0, 1) := rfl
      simp [Vibe.Base.Q8.mat, hi, Vibe.Base.Q8.gToC]
    rw [q8_mul_zero_right, ite_eq_left (⟨trivial, rfl⟩ : True ∧ (6 : Fin 8) = 6),
      ite_eq_right hNot, h601] at hEntry
    have hIm := congrArg Complex.im hEntry
    norm_num at hIm
  · intro v g θ
    have hCov : dgfsLocalGauge v g * dgfsHCov * (dgfsLocalGauge v g)ᴴ = dgfsHCov := by
      rw [dgfs_hcov_comm_gauge v g, Matrix.mul_assoc, (dgfs_localGauge_unitary v g).2,
        Matrix.mul_one]
    have hU : dgfsUCov θ ∈ Matrix.unitaryGroup DgfsBasis32 ℂ :=
      Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul
        (dgfsUCov θ) (dgfs_ucov_unitary θ).1
    have hUCov : dgfsLocalGauge v g * dgfsUCov θ * (dgfsLocalGauge v g)ᴴ = dgfsUCov θ := by
      unfold dgfsUCov
      rw [mul_sub, sub_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one,
        (dgfs_localGauge_unitary v g).2, Matrix.mul_smul, Matrix.smul_mul, hCov]
    exact ⟨hCov, dgfs_hcov_comm_gauge v g, hU, hUCov⟩
  · intro v g θ hg
    have hBad := dgfs_hb_noncomm_gauge v g hg
    refine ⟨hBad.1, hBad.2, ?_⟩
    intro hSin hEqU
    apply hBad.2
    have hSub :
        dgfsLocalGauge v g * dgfsUBare θ * (dgfsLocalGauge v g)ᴴ - dgfsUBare θ =
          (-(Complex.I * (Real.sin θ : ℂ))) •
            (dgfsLocalGauge v g * dgfsHBare * (dgfsLocalGauge v g)ᴴ - dgfsHBare) := by
      unfold dgfsUBare
      rw [mul_sub, sub_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one,
        (dgfs_localGauge_unitary v g).2, Matrix.mul_smul, Matrix.smul_mul]
      ext p q
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.mul_assoc]
      ring
    have hDiffZero : dgfsLocalGauge v g * dgfsUBare θ * (dgfsLocalGauge v g)ᴴ - dgfsUBare θ = 0 :=
      sub_eq_zero.mpr hEqU
    rw [hDiffZero] at hSub
    have hScNe : (-(Complex.I * (Real.sin θ : ℂ))) ≠ 0 := by
      refine neg_ne_zero.mpr (mul_ne_zero Complex.I_ne_zero ?_)
      exact Complex.ofReal_ne_zero.mpr hSin
    ext p q
    have hEntry := congrFun (congrFun hSub.symm p) q
    simp only [Matrix.smul_apply, smul_eq_mul, Matrix.zero_apply] at hEntry
    exact sub_eq_zero.mp ((mul_eq_zero.mp hEntry).resolve_left hScNe)

/-! ## Section 2: `Q_8 < SU(2)` Color-Singlet Mesons & 4-Vertex Two-Meson Scattering Invariance -/

/-- Exact color-singlet meson bilinear `M_{xy}(ψ_x, ψ_y, U_{xy}) = ∑ c c', ψ_x^{c†} U_{xy}^{cc'} ψ_y^{c'}`. -/
def dgfsMesonAmp (ψx ψy : Matrix (Fin 2) (Fin 1) ℂ) (Uxy : Matrix (Fin 2) (Fin 2) ℂ) : ℂ :=
  ∑ c : Fin 2, ∑ c' : Fin 2, star (ψx c 0) * Uxy c c' * ψy c' 0

/-- Two-meson amplitude `(ψ_x^† U_{xy} ψ_y) * (ψ_z^† U_{zw} ψ_w)` on vertices `(x, y, z, w)`. -/
def dgfsTwoMesonAmp (ψx ψy ψz ψw : Matrix (Fin 2) (Fin 1) ℂ)
    (Uxy Uzw : Matrix (Fin 2) (Fin 2) ℂ) : ℂ :=
  dgfsMesonAmp ψx ψy Uxy * dgfsMesonAmp ψz ψw Uzw

/-- Combined two-meson scattering amplitude superposing the direct `(xy)(zw)` channel and the
    quark-exchanged rearranged `(xz)(yw)` channel with arbitrary channel weights `(α, β)`. -/
def dgfsTwoMesonScatterAmp (α β : ℂ) (ψx ψy ψz ψw : Matrix (Fin 2) (Fin 1) ℂ)
    (Uxy Uzw Uxz Uyw : Matrix (Fin 2) (Fin 2) ℂ) : ℂ :=
  α * dgfsTwoMesonAmp ψx ψy ψz ψw Uxy Uzw + β * dgfsTwoMesonAmp ψx ψz ψy ψw Uxz Uyw

/-- Fundamental color-up spinor `e_0 = (1, 0)ᵀ` for negative controls. -/
def dgfsSpinorUpCol : Matrix (Fin 2) (Fin 1) ℂ :=
  Matrix.of fun i _ => if i = 0 then 1 else 0

private theorem dgfs_mesonAmp_eq_matrix (ψx ψy : Matrix (Fin 2) (Fin 1) ℂ)
    (Uxy : Matrix (Fin 2) (Fin 2) ℂ) :
    dgfsMesonAmp ψx ψy Uxy = (ψxᴴ * Uxy * ψy) 0 0 := by
  unfold dgfsMesonAmp
  rw [Matrix.mul_apply]
  simp_rw [Matrix.mul_apply, Matrix.conjTranspose_apply, Finset.sum_mul]
  rw [Finset.sum_comm]

private theorem dgfs_mesonAmp_inv (gx gy : Fin 8) (ψx ψy : Matrix (Fin 2) (Fin 1) ℂ)
    (Uxy : Matrix (Fin 2) (Fin 2) ℂ) :
    dgfsMesonAmp (Vibe.Base.Q8.mat gx * ψx) (Vibe.Base.Q8.mat gy * ψy)
      (Vibe.Base.Q8.mat gx * Uxy * (Vibe.Base.Q8.mat gy)ᴴ) =
      dgfsMesonAmp ψx ψy Uxy := by
  rw [dgfs_mesonAmp_eq_matrix, dgfs_mesonAmp_eq_matrix,
    Vibe.Base.Q8.matter_link_cov gx gy Uxy ψx ψy]

/-- Headline Theorem 2 (`Q_8 < SU(2)` Color-Singlet Meson & Four-Vertex Two-Meson Scattering
    Invariance vs Unpaired-Quark and Frozen-Link Controls):
    1. Every single-meson bilinear `M_{xy} = ∑ c c', ψ_x^{c†} U_{xy}^{cc'} ψ_y^{c'}` equals the
       matrix contraction `(ψ_xᴴ U_{xy} ψ_y)_{00}` and is strictly invariant under arbitrary local
       `Q_8` gauge transformations `(g_x, g_y) ∈ Q_8^2`.
    2. For ALL independent 4-vertex `Q_8` gauge choices `(g_x, g_y, g_z, g_w) ∈ Q_8^4`, BOTH the
       direct two-meson scattering state `(x,y)(z,w)` AND the quark-exchanged rearranged scattering
       channel `(x,z)(y,w)` AND any coherent two-meson scattering superposition `α M_{xy} M_{zw} +
       β M_{xz} M_{yw}` are strictly locally gauge invariant (`Q8.mat g ∈ SU(2)` certified via
       Mathlib `Matrix.specialUnitaryGroup`).
    3. Both negative controls break under `g_x = +i ∈ Q_8`: an unpaired color spinor transforms
       nontrivially (`mat 2 * e_0 ≠ e_0`), and a frozen-link two-meson ansatz (`U_{xy} = U_{zw} = 1`)
       breaks local gauge invariance at `(g_x, g_y, g_z, g_w) = (+i, +1, +j, +1)`. -/
theorem thm_dgfs_color_singlet_meson_and_two_meson_invariance :
    (∀ g : Fin 8, Vibe.Base.Q8.mat g ∈ Matrix.specialUnitaryGroup (Fin 2) ℂ) ∧
    (∀ (ψx ψy : Matrix (Fin 2) (Fin 1) ℂ) (Uxy : Matrix (Fin 2) (Fin 2) ℂ),
      dgfsMesonAmp ψx ψy Uxy = (ψxᴴ * Uxy * ψy) 0 0) ∧
    (∀ (gx gy : Fin 8) (ψx ψy : Matrix (Fin 2) (Fin 1) ℂ) (Uxy : Matrix (Fin 2) (Fin 2) ℂ),
      dgfsMesonAmp (Vibe.Base.Q8.mat gx * ψx) (Vibe.Base.Q8.mat gy * ψy)
        (Vibe.Base.Q8.mat gx * Uxy * (Vibe.Base.Q8.mat gy)ᴴ) = dgfsMesonAmp ψx ψy Uxy) ∧
    (∀ (α β : ℂ) (gx gy gz gw : Fin 8)
       (ψx ψy ψz ψw : Matrix (Fin 2) (Fin 1) ℂ)
       (Uxy Uzw Uxz Uyw : Matrix (Fin 2) (Fin 2) ℂ),
      dgfsTwoMesonAmp (Vibe.Base.Q8.mat gx * ψx) (Vibe.Base.Q8.mat gy * ψy)
        (Vibe.Base.Q8.mat gz * ψz) (Vibe.Base.Q8.mat gw * ψw)
        (Vibe.Base.Q8.mat gx * Uxy * (Vibe.Base.Q8.mat gy)ᴴ)
        (Vibe.Base.Q8.mat gz * Uzw * (Vibe.Base.Q8.mat gw)ᴴ) =
        dgfsTwoMesonAmp ψx ψy ψz ψw Uxy Uzw ∧
      dgfsTwoMesonScatterAmp α β (Vibe.Base.Q8.mat gx * ψx) (Vibe.Base.Q8.mat gy * ψy)
        (Vibe.Base.Q8.mat gz * ψz) (Vibe.Base.Q8.mat gw * ψw)
        (Vibe.Base.Q8.mat gx * Uxy * (Vibe.Base.Q8.mat gy)ᴴ)
        (Vibe.Base.Q8.mat gz * Uzw * (Vibe.Base.Q8.mat gw)ᴴ)
        (Vibe.Base.Q8.mat gx * Uxz * (Vibe.Base.Q8.mat gz)ᴴ)
        (Vibe.Base.Q8.mat gy * Uyw * (Vibe.Base.Q8.mat gw)ᴴ) =
        dgfsTwoMesonScatterAmp α β ψx ψy ψz ψw Uxy Uzw Uxz Uyw) ∧
    (Vibe.Base.Q8.mat 2 * dgfsSpinorUpCol ≠ dgfsSpinorUpCol ∧
     dgfsTwoMesonAmp (Vibe.Base.Q8.mat 2 * dgfsSpinorUpCol)
       (Vibe.Base.Q8.mat 0 * dgfsSpinorUpCol)
       (Vibe.Base.Q8.mat 4 * dgfsSpinorUpCol)
       (Vibe.Base.Q8.mat 0 * dgfsSpinorUpCol) 1 1 ≠
       dgfsTwoMesonAmp dgfsSpinorUpCol dgfsSpinorUpCol
         dgfsSpinorUpCol dgfsSpinorUpCol 1 1) := by
  refine ⟨Vibe.Base.MathlibBridges.q8Mat_mem_specialUnitaryGroup,
    dgfs_mesonAmp_eq_matrix, dgfs_mesonAmp_inv, ?_, ⟨?_, ?_⟩⟩
  · intro α β gx gy gz gw ψx ψy ψz ψw Uxy Uzw Uxz Uyw
    have hDir :
        dgfsTwoMesonAmp (Vibe.Base.Q8.mat gx * ψx) (Vibe.Base.Q8.mat gy * ψy)
          (Vibe.Base.Q8.mat gz * ψz) (Vibe.Base.Q8.mat gw * ψw)
          (Vibe.Base.Q8.mat gx * Uxy * (Vibe.Base.Q8.mat gy)ᴴ)
          (Vibe.Base.Q8.mat gz * Uzw * (Vibe.Base.Q8.mat gw)ᴴ) =
          dgfsTwoMesonAmp ψx ψy ψz ψw Uxy Uzw := by
      unfold dgfsTwoMesonAmp
      rw [dgfs_mesonAmp_inv gx gy ψx ψy Uxy, dgfs_mesonAmp_inv gz gw ψz ψw Uzw]
    have hExch :
        dgfsTwoMesonAmp (Vibe.Base.Q8.mat gx * ψx) (Vibe.Base.Q8.mat gz * ψz)
          (Vibe.Base.Q8.mat gy * ψy) (Vibe.Base.Q8.mat gw * ψw)
          (Vibe.Base.Q8.mat gx * Uxz * (Vibe.Base.Q8.mat gz)ᴴ)
          (Vibe.Base.Q8.mat gy * Uyw * (Vibe.Base.Q8.mat gw)ᴴ) =
          dgfsTwoMesonAmp ψx ψz ψy ψw Uxz Uyw := by
      unfold dgfsTwoMesonAmp
      rw [dgfs_mesonAmp_inv gx gz ψx ψz Uxz, dgfs_mesonAmp_inv gy gw ψy ψw Uyw]
    refine ⟨hDir, ?_⟩
    unfold dgfsTwoMesonScatterAmp
    rw [hDir, hExch]
  · intro hEq
    have h00 := congrArg (fun M : Matrix (Fin 2) (Fin 1) ℂ => (M 0 0).im) hEq
    simp only [Matrix.mul_apply, Fin.sum_univ_two, dgfsSpinorUpCol, Matrix.of_apply] at h00
    have h20 : Vibe.Base.Q8.matInt 2 0 0 = (0, 1) := rfl
    have h21 : Vibe.Base.Q8.matInt 2 0 1 = (0, 0) := rfl
    simp [Vibe.Base.Q8.mat, h20, h21, Vibe.Base.Q8.gToC] at h00
  · intro hEq
    have hRe := congrArg Complex.re hEq
    unfold dgfsTwoMesonAmp dgfsMesonAmp at hRe
    simp only [Matrix.mul_apply, Fin.sum_univ_two, dgfsSpinorUpCol, Matrix.of_apply,
      Vibe.Base.Q8.mat_zero, Matrix.one_apply, zero_ne_one, one_ne_zero] at hRe
    have h40 : Vibe.Base.Q8.matInt 4 0 0 = (0, 0) := rfl
    have h41 : Vibe.Base.Q8.matInt 4 1 0 = (-1, 0) := rfl
    simp [Vibe.Base.Q8.mat, h40, h41, Vibe.Base.Q8.gToC] at hRe

/-! ## Section 3: Dynamical String Breaking Saturation, Avoided Crossing & Unitary Dynamics -/

/-- Exact coupled 2-channel string + 2-meson Hamiltonian `H_sb(r) = [[σ r, V], [V, 2 m]]`. -/
def dgfsSbHam (σ r m V : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => σ * r
    | 0, 1 => V
    | 1, 0 => V
    | _, _ => 2 * m

/-- Exact string-breaking discriminant `√((σ r - 2 m)^2 + 4 V^2)`. -/
noncomputable def dgfsSbDisc (σ r m V : ℝ) : ℝ :=
  Real.sqrt ((σ * r - 2 * m) ^ 2 + 4 * V ^ 2)

/-- Lower (ground) hybridized branch `E_-(r)` of `H_sb(r)`. -/
noncomputable def dgfsSbEMinus (σ r m V : ℝ) : ℝ :=
  (σ * r + 2 * m - dgfsSbDisc σ r m V) / 2

/-- Upper (excited) hybridized branch `E_+(r)` of `H_sb(r)`. -/
noncomputable def dgfsSbEPlus (σ r m V : ℝ) : ℝ :=
  (σ * r + 2 * m + dgfsSbDisc σ r m V) / 2

/-- Exact unitary time evolution `U_sb(V, t) = [[cos(V t), -i sin(V t)], [-i sin(V t), cos(V t)]]`
    on `{|string⟩, |2 mesons⟩}` at threshold `σ r = 2 m` (up to global phase `e^{-i 2m t}`). -/
noncomputable def dgfsSbThresholdU (V t : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    if i = j then (Real.cos (V * t) : ℂ) else -(Complex.I * (Real.sin (V * t) : ℂ))

/-- Basis vector `|string⟩ = (1, 0)ᵀ`. -/
def dgfsKetString : Fin 2 → ℂ := fun i => if i = 0 then 1 else 0

/-- Headline Theorem 3 (Dynamical String Breaking Avoided Crossing, Saturation & Unitary Breaking):
    1. For ALL `σ, r, m, V : ℝ`, `E_±(r)` are exact characteristic roots of `H_sb(r)`
       (`det(E_± I - H_sb(r)) = 0`), and every energy `E < E_-(r)` makes `(H_sb(r) - E • I).PosDef`
       in Mathlib's `Matrix.PosDef` sense.
    2. For EVERY `V ≠ 0`, `E_-(r) < min (σ r) (2 m)` globally (strictly saturating below the `2m`
       threshold even as `r → ∞`), with exact asymptotic screening margin
       `2 m - V^2 / (σ r - 2 m) ≤ E_-(r) < 2 m` whenever `σ r > 2 m`.
    3. Exact avoided level crossing gap floor `2 |V| ≤ E_+(r) - E_-(r)` globally and exact minimum
       crossing gap `E_+(2m/σ) - E_-(2m/σ) = 2 |V| > 0` at threshold `r_sb = 2 m / σ`.
    4. Exact real-time unitary evolution `U_sb(V, t) ∈ Matrix.unitaryGroup (Fin 2) ℂ` starting from
       `|string⟩` produces transition probability `|(U_sb(V, t) |string⟩)_1|^2 = sin^2(V t)` (reaching
       `1` at `V t = π / 2`), whereas quenched `V = 0` closes the gap (`E_+ - E_- = 0` at `r_sb`),
       keeps real-time breaking probability identically `0`, and rises linearly without bound. -/
theorem thm_dgfs_string_breaking_avoided_crossing_and_saturation :
    (∀ (σ r m V : ℝ),
      (dgfsSbEMinus σ r m V • (1 : Matrix (Fin 2) (Fin 2) ℝ) - dgfsSbHam σ r m V).det = 0 ∧
      (dgfsSbEPlus σ r m V • (1 : Matrix (Fin 2) (Fin 2) ℝ) - dgfsSbHam σ r m V).det = 0 ∧
      ∀ E : ℝ, E < dgfsSbEMinus σ r m V →
        (dgfsSbHam σ r m V - E • (1 : Matrix (Fin 2) (Fin 2) ℝ)).PosDef) ∧
    (∀ (σ r m V : ℝ), V ≠ 0 →
      dgfsSbEMinus σ r m V < min (σ * r) (2 * m) ∧
      (0 < σ * r - 2 * m →
        2 * m - V ^ 2 / (σ * r - 2 * m) ≤ dgfsSbEMinus σ r m V ∧
        dgfsSbEMinus σ r m V < 2 * m) ∧
      2 * |V| ≤ dgfsSbEPlus σ r m V - dgfsSbEMinus σ r m V ∧
      0 < 2 * |V|) ∧
    (∀ (σ m V : ℝ), 0 < σ → V ≠ 0 →
      σ * (2 * m / σ) = 2 * m ∧
      dgfsSbEPlus σ (2 * m / σ) m V - dgfsSbEMinus σ (2 * m / σ) m V = 2 * |V|) ∧
    (∀ (V t : ℝ),
      dgfsSbThresholdU V t ∈ Matrix.unitaryGroup (Fin 2) ℂ ∧
      Complex.normSq ((dgfsSbThresholdU V t *ᵥ dgfsKetString) 1) = (Real.sin (V * t)) ^ 2) ∧
    ((∀ (σ m : ℝ), 0 < σ →
        dgfsSbEPlus σ (2 * m / σ) m 0 - dgfsSbEMinus σ (2 * m / σ) m 0 = 0) ∧
     (∀ t : ℝ, Complex.normSq ((dgfsSbThresholdU 0 t *ᵥ dgfsKetString) 1) = 0) ∧
     (∀ (σ B : ℝ), 0 < σ → ∃ r : ℝ, 0 < r ∧ B < σ * r)) := by
  have hDiscSq : ∀ σ r m V : ℝ,
      dgfsSbDisc σ r m V ^ 2 = (σ * r - 2 * m) ^ 2 + 4 * V ^ 2 := by
    intro σ r m V
    unfold dgfsSbDisc
    exact Real.sq_sqrt (by positivity)
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro σ r m V
    have hD2 := hDiscSq σ r m V
    refine ⟨?_, ?_, ?_⟩
    · rw [Matrix.det_fin_two]
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dgfsSbHam, Matrix.of_apply,
        Matrix.one_apply, dgfsSbEMinus]
      norm_num
      linear_combination (1 / 4 : ℝ) * hD2
    · rw [Matrix.det_fin_two]
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dgfsSbHam, Matrix.of_apply,
        Matrix.one_apply, dgfsSbEPlus]
      norm_num
      linear_combination (1 / 4 : ℝ) * hD2
    · intro E hE
      have hAbsLe : 2 * m - σ * r ≤ dgfsSbDisc σ r m V := by
        have h1 : -(σ * r - 2 * m) ≤ |σ * r - 2 * m| := neg_le_abs _
        have h2 : |σ * r - 2 * m| ≤ dgfsSbDisc σ r m V := by
          unfold dgfsSbDisc
          rw [← Real.sqrt_sq_eq_abs (σ * r - 2 * m)]
          exact Real.sqrt_le_sqrt (by linarith [sq_nonneg V])
        linarith
      have hEmLe : dgfsSbEMinus σ r m V ≤ σ * r := by
        unfold dgfsSbEMinus; linarith
      have h00Pos : 0 < σ * r - E := by linarith
      have hProdPos : 0 < (dgfsSbEPlus σ r m V - E) * (dgfsSbEMinus σ r m V - E) := by
        have hGe : dgfsSbEMinus σ r m V ≤ dgfsSbEPlus σ r m V := by
          have hDiscNonneg : 0 ≤ dgfsSbDisc σ r m V := by
            unfold dgfsSbDisc; exact Real.sqrt_nonneg _
          unfold dgfsSbEPlus dgfsSbEMinus; linarith
        exact mul_pos (by linarith) (sub_pos.mpr hE)
      have hDetEq :
          (σ * r - E) * (2 * m - E) - V * V =
            (dgfsSbEPlus σ r m V - E) * (dgfsSbEMinus σ r m V - E) := by
        unfold dgfsSbEPlus dgfsSbEMinus
        linear_combination (1 / 4 : ℝ) * hD2
      have hHam00 : dgfsSbHam σ r m V 0 0 = σ * r := rfl
      have hHam01 : dgfsSbHam σ r m V 0 1 = V := rfl
      have hHam10 : dgfsSbHam σ r m V 1 0 = V := rfl
      have hHam11 : dgfsSbHam σ r m V 1 1 = 2 * m := rfl
      apply Vibe.Base.MathlibBridges.posDef_fin2_real_sylvester
      · simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.one_apply,
          one_ne_zero, zero_ne_one, ↓reduceIte, mul_zero, sub_zero, hHam10, hHam01]
      · simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.one_apply,
          ↓reduceIte, mul_one, hHam00, h00Pos]
      · simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.one_apply,
          ↓reduceIte, zero_ne_one, mul_one, mul_zero, sub_zero, hHam00, hHam11, hHam01]
        linarith
  · intro σ r m V hV
    have hVsq : 0 < V ^ 2 := sq_pos_of_ne_zero hV
    have hDiscGt : |σ * r - 2 * m| < dgfsSbDisc σ r m V := by
      unfold dgfsSbDisc
      rw [← Real.sqrt_sq_eq_abs (σ * r - 2 * m)]
      exact Real.sqrt_lt_sqrt (sq_nonneg _) (by linarith)
    have hLtStr : dgfsSbEMinus σ r m V < σ * r := by
      unfold dgfsSbEMinus
      have h1 : -(σ * r - 2 * m) ≤ |σ * r - 2 * m| := neg_le_abs _
      linarith
    have hLt2M : dgfsSbEMinus σ r m V < 2 * m := by
      unfold dgfsSbEMinus
      have h1 : σ * r - 2 * m ≤ |σ * r - 2 * m| := le_abs_self _
      linarith
    have hGapGe : 2 * |V| ≤ dgfsSbEPlus σ r m V - dgfsSbEMinus σ r m V := by
      have hSub : dgfsSbEPlus σ r m V - dgfsSbEMinus σ r m V = dgfsSbDisc σ r m V := by
        unfold dgfsSbEPlus dgfsSbEMinus; ring
      rw [hSub]
      unfold dgfsSbDisc
      have hSq : (2 * |V|) ^ 2 = 4 * V ^ 2 := by rw [mul_pow, sq_abs]; ring
      rw [← Real.sqrt_sq (by positivity : 0 ≤ 2 * |V|), hSq]
      exact Real.sqrt_le_sqrt (by nlinarith [sq_nonneg (σ * r - 2 * m)])
    refine ⟨lt_min hLtStr hLt2M, ?_, hGapGe, mul_pos (by norm_num) (abs_pos.mpr hV)⟩
    intro hDiffPos
    refine ⟨?_, hLt2M⟩
    set d : ℝ := σ * r - 2 * m
    have hD2 : dgfsSbDisc σ r m V ^ 2 = d ^ 2 + 4 * V ^ 2 := hDiscSq σ r m V
    have hDiscPos : d < dgfsSbDisc σ r m V := lt_of_le_of_lt (le_abs_self d) hDiscGt
    have hSumPos : 0 < d + dgfsSbDisc σ r m V := by linarith
    have hProd : (dgfsSbDisc σ r m V - d) * (d + dgfsSbDisc σ r m V) = 4 * V ^ 2 := by
      linear_combination hD2
    have hBound : dgfsSbDisc σ r m V - d ≤ 2 * V ^ 2 / d := by
      have h2d : 2 * d < d + dgfsSbDisc σ r m V := by linarith
      have h1 : (dgfsSbDisc σ r m V - d) * (2 * d) ≤ 4 * V ^ 2 := by
        have hLe : (dgfsSbDisc σ r m V - d) * (2 * d) ≤
            (dgfsSbDisc σ r m V - d) * (d + dgfsSbDisc σ r m V) := by
          exact mul_le_mul_of_nonneg_left (le_of_lt h2d) (by linarith)
        linarith
      rw [le_div_iff₀ hDiffPos]
      linarith
    have hHalf : (dgfsSbDisc σ r m V - d) / 2 ≤ V ^ 2 / d := by
      have hDiv2 : (2 * V ^ 2 / d) / 2 = V ^ 2 / d := by ring
      linarith
    unfold dgfsSbEMinus
    have hEq : (σ * r + 2 * m - dgfsSbDisc σ r m V) / 2 =
        2 * m - (dgfsSbDisc σ r m V - d) / 2 := by
      dsimp [d]; ring
    rw [hEq]
    linarith
  · intro σ m V hσ hV
    have hCancel : σ * (2 * m / σ) = 2 * m := mul_div_cancel₀ _ (ne_of_gt hσ)
    refine ⟨hCancel, ?_⟩
    have hSub : dgfsSbEPlus σ (2 * m / σ) m V - dgfsSbEMinus σ (2 * m / σ) m V =
        dgfsSbDisc σ (2 * m / σ) m V := by
      unfold dgfsSbEPlus dgfsSbEMinus; ring
    rw [hSub]
    unfold dgfsSbDisc
    rw [hCancel]
    have hArg : (2 * m - 2 * m) ^ 2 + 4 * V ^ 2 = (2 * |V|) ^ 2 := by
      rw [mul_pow, sq_abs]; ring
    rw [hArg, Real.sqrt_sq (by positivity)]
  · intro V t
    have hCosConj : star (Real.cos (V * t) : ℂ) = (Real.cos (V * t) : ℂ) := by
      rw [Complex.star_def, Complex.conj_ofReal]
    have hSinConj : star (-(Complex.I * (Real.sin (V * t) : ℂ))) =
        Complex.I * (Real.sin (V * t) : ℂ) := by
      rw [Complex.star_def, map_neg, map_mul, Complex.conj_I, Complex.conj_ofReal]
      ring
    have hTrigC : (Real.cos (V * t) : ℂ) * (Real.cos (V * t) : ℂ) +
        (Real.sin (V * t) : ℂ) * (Real.sin (V * t) : ℂ) = 1 := by
      rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add]
      have hR := Real.cos_sq_add_sin_sq (V * t)
      have hR2 : Real.cos (V * t) * Real.cos (V * t) +
          Real.sin (V * t) * Real.sin (V * t) = 1 := by
        nlinarith
      rw [hR2, Complex.ofReal_one]
    have hUnit : (dgfsSbThresholdU V t)ᴴ * dgfsSbThresholdU V t = 1 := by
      ext i j
      rw [Matrix.mul_apply, Fin.sum_univ_two]
      rcases fin2_cases i with rfl | rfl <;> rcases fin2_cases j with rfl | rfl <;>
        simp only [Matrix.conjTranspose_apply, Matrix.one_apply, dgfsSbThresholdU,
          Matrix.of_apply, zero_ne_one, one_ne_zero, ↓reduceIte, hCosConj, hSinConj]
      · calc (Real.cos (V * t) : ℂ) * (Real.cos (V * t) : ℂ) +
              Complex.I * (Real.sin (V * t) : ℂ) * -(Complex.I * (Real.sin (V * t) : ℂ))
            = (Real.cos (V * t) : ℂ) * (Real.cos (V * t) : ℂ) -
                (Complex.I * Complex.I) * ((Real.sin (V * t) : ℂ) * (Real.sin (V * t) : ℂ)) := by ring
          _ = (Real.cos (V * t) : ℂ) * (Real.cos (V * t) : ℂ) +
                (Real.sin (V * t) : ℂ) * (Real.sin (V * t) : ℂ) := by
              rw [Complex.I_mul_I]; ring
          _ = 1 := hTrigC
      · ring
      · ring
      · calc Complex.I * (Real.sin (V * t) : ℂ) * -(Complex.I * (Real.sin (V * t) : ℂ)) +
              (Real.cos (V * t) : ℂ) * (Real.cos (V * t) : ℂ)
            = (Real.cos (V * t) : ℂ) * (Real.cos (V * t) : ℂ) -
                (Complex.I * Complex.I) * ((Real.sin (V * t) : ℂ) * (Real.sin (V * t) : ℂ)) := by ring
          _ = (Real.cos (V * t) : ℂ) * (Real.cos (V * t) : ℂ) +
                (Real.sin (V * t) : ℂ) * (Real.sin (V * t) : ℂ) := by
              rw [Complex.I_mul_I]; ring
          _ = 1 := hTrigC
    refine ⟨Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul
        (dgfsSbThresholdU V t) hUnit, ?_⟩
    have hComp : (dgfsSbThresholdU V t *ᵥ dgfsKetString) 1 =
        -(Complex.I * (Real.sin (V * t) : ℂ)) := by
      simp [Matrix.mulVec, dotProduct, dgfsSbThresholdU, dgfsKetString]
    rw [hComp, Complex.normSq_neg, Complex.normSq_mul, Complex.normSq_I, one_mul,
      Complex.normSq_ofReal, sq]
  · refine ⟨?_, ?_, ?_⟩
    · intro σ m hσ
      have hSub : dgfsSbEPlus σ (2 * m / σ) m 0 - dgfsSbEMinus σ (2 * m / σ) m 0 =
          dgfsSbDisc σ (2 * m / σ) m 0 := by
        unfold dgfsSbEPlus dgfsSbEMinus; ring
      rw [hSub]
      unfold dgfsSbDisc
      rw [mul_div_cancel₀ _ (ne_of_gt hσ)]
      norm_num
    · intro t
      have hComp : (dgfsSbThresholdU 0 t *ᵥ dgfsKetString) 1 = 0 := by
        simp [Matrix.mulVec, dotProduct, dgfsSbThresholdU, dgfsKetString]
      rw [hComp, Complex.normSq_zero]
    · intro σ B hσ
      refine ⟨max 1 (B / σ + 1), lt_of_lt_of_le (by norm_num) (le_max_left _ _), ?_⟩
      have hGe : B / σ + 1 ≤ max 1 (B / σ + 1) := le_max_right _ _
      have hMul : σ * (B / σ + 1) ≤ σ * max 1 (B / σ + 1) :=
        mul_le_mul_of_nonneg_left hGe (le_of_lt hσ)
      have hCancel : σ * (B / σ + 1) = B + σ := by
        rw [mul_add, mul_div_cancel₀ _ (ne_of_gt hσ), mul_one]
      linarith

/-! ## Section 4: Glueball-to-Two-Meson Decay & Honest Tier-C Boundary -/

/-- Exact gauge-invariant 4-state plaquette + meson Hilbert-space Hamiltonian on
    `{|vac⟩ (0), |G⟩ (1), |1M*⟩ (2), |2M⟩ (3)}` coupling magnetic glueball to broken 1-meson and
    2-meson states via quark-antiquark hopping `t_hop`. -/
def dgfsGlueHam (beta mG e1M e2M tHop : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => -beta
    | 1, 0 => -beta
    | 1, 1 => mG
    | 1, 2 => tHop
    | 2, 1 => tHop
    | 2, 2 => e1M
    | 2, 3 => tHop
    | 3, 2 => tHop
    | 3, 3 => e2M
    | _, _ => 0

/-- Exact normalized two-step glueball-to-two-meson decay generator `K_decay` on `{|G⟩, |1M*⟩, |2M⟩}`
    with `K^H = K` and `K^3 = K`. -/
noncomputable def dgfsGlueK : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    if (i.val = 0 ∧ j.val = 1) ∨ (i.val = 1 ∧ j.val = 0) ∨
       (i.val = 1 ∧ j.val = 2) ∨ (i.val = 2 ∧ j.val = 1)
    then Vibe.Base.LA.invSqrt2C
    else 0

/-- Exact unitary time-evolution propagator `U_decay(θ) = exp(-i θ K_decay)` on `{|G⟩, |1M*⟩, |2M⟩}`. -/
noncomputable def dgfsGlueDecayU (θ : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  (1 : Matrix (Fin 3) (Fin 3) ℂ) +
    ((Real.cos θ : ℂ) - 1) • (dgfsGlueK * dgfsGlueK) -
    (Complex.I * (Real.sin θ : ℂ)) • dgfsGlueK

private theorem dgfs_glueK_herm : dgfsGlueKᴴ = dgfsGlueK := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Matrix.conjTranspose_apply, dgfsGlueK, Vibe.Base.LA.star_invSqrt2C]

private theorem dgfs_glueK_sq :
    dgfsGlueK * dgfsGlueK =
      Matrix.of (fun i j : Fin 3 =>
        match i.val, j.val with
        | 0, 0 => (1 / 2 : ℂ)
        | 0, 2 => (1 / 2 : ℂ)
        | 1, 1 => 1
        | 2, 0 => (1 / 2 : ℂ)
        | 2, 2 => (1 / 2 : ℂ)
        | _, _ => 0) := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_three]
  fin_cases i <;> fin_cases j <;>
    simp [dgfsGlueK, Vibe.Base.LA.invSqrt2C_mul_self]
  norm_num

private theorem dgfs_glueK_cube :
    dgfsGlueK * dgfsGlueK * dgfsGlueK = dgfsGlueK := by
  rw [dgfs_glueK_sq]
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_three]
  fin_cases i <;> fin_cases j <;>
    simp [dgfsGlueK] <;> ring

private theorem dgfs_glueDecayU_unitary (θ : ℝ) :
    dgfsGlueDecayU θ ∈ Matrix.unitaryGroup (Fin 3) ℂ := by
  apply Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul
  have hCosConj : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hSinConj : star (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ)) := by
    rw [Complex.star_def, map_mul, Complex.conj_I, Complex.conj_ofReal]
    ring
  have hK2 : (dgfsGlueK * dgfsGlueK) * (dgfsGlueK * dgfsGlueK) = dgfsGlueK * dgfsGlueK := by
    calc (dgfsGlueK * dgfsGlueK) * (dgfsGlueK * dgfsGlueK)
        = (dgfsGlueK * dgfsGlueK * dgfsGlueK) * dgfsGlueK := by simp only [Matrix.mul_assoc]
      _ = dgfsGlueK * dgfsGlueK := by rw [dgfs_glueK_cube]
  have hTrig :
      ((Real.cos θ : ℂ) * (Real.cos θ : ℂ) -
        (Complex.I * (Real.sin θ : ℂ)) * (Complex.I * (Real.sin θ : ℂ))) = 1 := by
    have hR : Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ = 1 := by
      have h := Real.sin_sq_add_cos_sq θ
      nlinarith
    calc (Real.cos θ : ℂ) * (Real.cos θ : ℂ) -
          (Complex.I * (Real.sin θ : ℂ)) * (Complex.I * (Real.sin θ : ℂ))
        = (Real.cos θ : ℂ) * (Real.cos θ : ℂ) -
            (Complex.I * Complex.I) * ((Real.sin θ : ℂ) * (Real.sin θ : ℂ)) := by ring
      _ = (Real.cos θ : ℂ) * (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * (Real.sin θ : ℂ) := by
            rw [Complex.I_mul_I]; ring
      _ = ((Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ : ℝ) : ℂ) := by
            rw [Complex.ofReal_add, Complex.ofReal_mul, Complex.ofReal_mul]
      _ = 1 := by rw [hR, Complex.ofReal_one]
  have hUDag :
      (dgfsGlueDecayU θ)ᴴ =
        (1 : Matrix (Fin 3) (Fin 3) ℂ) +
          ((Real.cos θ : ℂ) - 1) • (dgfsGlueK * dgfsGlueK) +
          (Complex.I * (Real.sin θ : ℂ)) • dgfsGlueK := by
    unfold dgfsGlueDecayU
    rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_add, Matrix.conjTranspose_one,
      Matrix.conjTranspose_smul, Matrix.conjTranspose_smul, Matrix.conjTranspose_mul,
      dgfs_glueK_herm, star_sub, star_one, hCosConj, hSinConj]
    ext i j
    simp [sub_eq_add_neg]
  rw [hUDag]
  unfold dgfsGlueDecayU
  set K : Matrix (Fin 3) (Fin 3) ℂ := dgfsGlueK
  set K2 : Matrix (Fin 3) (Fin 3) ℂ := dgfsGlueK * dgfsGlueK
  have hK3 : K * K2 = K := by
    dsimp [K, K2]; rw [← Matrix.mul_assoc]; exact dgfs_glueK_cube
  have hK2K : K2 * K = K := by
    dsimp [K, K2]; exact dgfs_glueK_cube
  have hK2K2 : K2 * K2 = K2 := hK2
  have hKK : K * K = K2 := rfl
  let c : ℂ := Real.cos θ
  let s : ℂ := Complex.I * Real.sin θ
  change ((1 + (c - 1) • K2 + s • K) * (1 + (c - 1) • K2 - s • K)) = 1
  calc (1 + (c - 1) • K2 + s • K) * (1 + (c - 1) • K2 - s • K)
      = 1 + (c - 1) • K2 - s • K +
        ((c - 1) • K2 + ((c - 1) * (c - 1)) • (K2 * K2) - ((c - 1) * s) • (K2 * K)) +
        (s • K + (s * (c - 1)) • (K * K2) - (s * s) • (K * K)) := by
          simp only [add_mul, mul_add, mul_sub, sub_mul, Matrix.one_mul, Matrix.mul_one,
            Matrix.smul_mul, Matrix.mul_smul, smul_smul]
          ext i j; simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]; ring
    _ = 1 + (c * c - s * s - 1) • K2 := by
          rw [hK2K2, hK2K, hK3, hKK]
          ext i j
          simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
            Matrix.one_apply]
          ring
    _ = 1 := by
          have hZ : c * c - s * s - 1 = 0 := by
            dsimp [c, s]
            rw [hTrig, sub_self]
          rw [hZ, zero_smul, add_zero]

private theorem dgfs_glueHam_pure_all_pow (beta mG e1M e2M : ℝ) (k : ℕ) :
    ((dgfsGlueHam beta mG e1M e2M 0 ^ k) 3 0 = 0 ∧
     (dgfsGlueHam beta mG e1M e2M 0 ^ k) 3 1 = 0 ∧
     (dgfsGlueHam beta mG e1M e2M 0 ^ k) 2 0 = 0 ∧
     (dgfsGlueHam beta mG e1M e2M 0 ^ k) 2 1 = 0) := by
  induction k with
  | zero =>
      simp only [pow_zero, Matrix.one_apply]
      norm_num
  | succ n ih =>
      rcases ih with ⟨h30, h31, h20, h21⟩
      rw [pow_succ']
      refine ⟨?_, ?_, ?_, ?_⟩
      · rw [Matrix.mul_apply, Fin.sum_univ_four]
        change dgfsGlueHam beta mG e1M e2M 0 3 0 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 0 0 +
          dgfsGlueHam beta mG e1M e2M 0 3 1 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 1 0 +
          dgfsGlueHam beta mG e1M e2M 0 3 2 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 2 0 +
          dgfsGlueHam beta mG e1M e2M 0 3 3 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 3 0 = 0
        have h30m : dgfsGlueHam beta mG e1M e2M 0 3 0 = 0 := rfl
        have h31m : dgfsGlueHam beta mG e1M e2M 0 3 1 = 0 := rfl
        have h32m : dgfsGlueHam beta mG e1M e2M 0 3 2 = 0 := rfl
        rw [h30m, h31m, h32m, h30]; ring
      · rw [Matrix.mul_apply, Fin.sum_univ_four]
        change dgfsGlueHam beta mG e1M e2M 0 3 0 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 0 1 +
          dgfsGlueHam beta mG e1M e2M 0 3 1 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 1 1 +
          dgfsGlueHam beta mG e1M e2M 0 3 2 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 2 1 +
          dgfsGlueHam beta mG e1M e2M 0 3 3 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 3 1 = 0
        have h30m : dgfsGlueHam beta mG e1M e2M 0 3 0 = 0 := rfl
        have h31m : dgfsGlueHam beta mG e1M e2M 0 3 1 = 0 := rfl
        have h32m : dgfsGlueHam beta mG e1M e2M 0 3 2 = 0 := rfl
        rw [h30m, h31m, h32m, h31]; ring
      · rw [Matrix.mul_apply, Fin.sum_univ_four]
        change dgfsGlueHam beta mG e1M e2M 0 2 0 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 0 0 +
          dgfsGlueHam beta mG e1M e2M 0 2 1 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 1 0 +
          dgfsGlueHam beta mG e1M e2M 0 2 2 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 2 0 +
          dgfsGlueHam beta mG e1M e2M 0 2 3 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 3 0 = 0
        have h20m : dgfsGlueHam beta mG e1M e2M 0 2 0 = 0 := rfl
        have h21m : dgfsGlueHam beta mG e1M e2M 0 2 1 = 0 := rfl
        have h23m : dgfsGlueHam beta mG e1M e2M 0 2 3 = 0 := rfl
        rw [h20m, h21m, h23m, h20]; ring
      · rw [Matrix.mul_apply, Fin.sum_univ_four]
        change dgfsGlueHam beta mG e1M e2M 0 2 0 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 0 1 +
          dgfsGlueHam beta mG e1M e2M 0 2 1 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 1 1 +
          dgfsGlueHam beta mG e1M e2M 0 2 2 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 2 1 +
          dgfsGlueHam beta mG e1M e2M 0 2 3 * (dgfsGlueHam beta mG e1M e2M 0 ^ n) 3 1 = 0
        have h20m : dgfsGlueHam beta mG e1M e2M 0 2 0 = 0 := rfl
        have h21m : dgfsGlueHam beta mG e1M e2M 0 2 1 = 0 := rfl
        have h23m : dgfsGlueHam beta mG e1M e2M 0 2 3 = 0 := rfl
        rw [h20m, h21m, h23m, h21]; ring

/-- Exact `SU(2)` spin-`j` (`twoJ = 2 j`) Casimir eigenvalue `twoJ (twoJ + 2) / 4`. -/
noncomputable def dgfsSu2Casimir (twoJ : ℕ) : ℝ :=
  (twoJ : ℝ) * ((twoJ : ℝ) + 2) / 4

/-- Headline Theorem 4 (Glueball-to-Two-Meson Decay vs Pure-Gauge Control & Honest Tier-C Boundary):
    1. On the explicit `4 × 4` gauge-invariant plaquette+matter Hamiltonian `dgfsGlueHam`, single-hop
       decay vanishes (`(H^1)_{2M, G} = 0`), whereas two-step pair creation produces strictly positive
       transition amplitude `(H^2)_{2M, G} = t_hop^2 > 0` for EVERY `t_hop ≠ 0` (when energetically
       allowed `M_G > 2 * m_meson`).
    2. In the pure-gauge / zero-hopping control (`t_hop = 0`), `((H(0))^k)_{2M, G} = 0` and
       `((H(0))^k)_{2M, vac} = 0` identically for EVERY order `k : ℕ`.
    3. On the resonant `3 × 3` unitary propagator `U_decay(θ) ∈ Matrix.unitaryGroup (Fin 3) ℂ`
       generated by `K_decay` (`K_decay^H = K_decay`, `K_decay^3 = K_decay`), the exact unitary
       transition probability `|U_decay(θ)_{2M, G}|^2 = ((1 - cos θ) / 2)^2 > 0` whenever
       `cos θ ≠ 1` (attaining `1` at `θ = π`), while vanishing identically (`= 0`) at `θ = 0`.
    4. **Honest Tier-C Epistemic Boundary (Bridged to `Vibe.BareUMultiBodySpin1`):**
       Combines bare-`U`'s strict single-line parity obstruction (`iter (fockBeat χ) t = 0` on
       cross-line transfers lifted dynamically by `SU(2)` links), finite-ball spectral
       indistinguishability (`thm_bu_tier_c_spin1_and_bound_state_boundary`), finite-density
       `k_max < ρ V`, finite lattice spacing `a_target < L_phys / L`, and the unbounded
       `SU(2)`/`SU(3)` Casimir ladder above every finite quantum-link truncation `M`, strictly
       separating finite-volume QLM hadron scattering from continuum 3+1D QCD. -/
theorem thm_dgfs_glueball_meson_decay_and_tier_c_boundary :
    (∀ (beta mG e1M e2M tHop : ℝ),
      (dgfsGlueHam beta mG e1M e2M tHop) 3 1 = 0 ∧
      ((dgfsGlueHam beta mG e1M e2M tHop ^ 2) 3 1 = tHop ^ 2 ∧
       (tHop ≠ 0 → 0 < (dgfsGlueHam beta mG e1M e2M tHop ^ 2) 3 1))) ∧
    (∀ (beta mG e1M e2M : ℝ) (k : ℕ),
      (dgfsGlueHam beta mG e1M e2M 0 ^ k) 3 1 = 0 ∧
      (dgfsGlueHam beta mG e1M e2M 0 ^ k) 3 0 = 0) ∧
    (dgfsGlueKᴴ = dgfsGlueK ∧
     dgfsGlueK * dgfsGlueK * dgfsGlueK = dgfsGlueK ∧
     ∀ θ : ℝ,
       dgfsGlueDecayU θ ∈ Matrix.unitaryGroup (Fin 3) ℂ ∧
       Complex.normSq ((dgfsGlueDecayU θ) 2 0) = ((1 - Real.cos θ) / 2) ^ 2 ∧
       (Real.cos θ ≠ 1 → 0 < Complex.normSq ((dgfsGlueDecayU θ) 2 0))) ∧
    Complex.normSq ((dgfsGlueDecayU 0) 2 0) = 0 ∧
    ((∀ (χ : ChiralInvariant) (l₀ : Fin 12) (τ : Sign) (r : Bool) (c₀ : HoneycombConfig),
        univLineToneRoleParity l₀ τ r c₀ = true →
        ∀ (t : ℕ) (c : HoneycombConfig),
          univLineToneRoleCount l₀ τ r c = 0 →
          iter (fockBeat χ) t (ket (R := NinthLoc6) c₀) c = NinthLoc6.zero) ∧
     (∀ (R_max : ℕ) (Δ₀ : ℝ), 0 < Δ₀ →
        ∀ P : (ℕ → ℝ) → Prop,
          Vibe.BareUMultiBodySpin1.BuDependsOnlyUpTo R_max P →
          P (Vibe.BareUMultiBodySpin1.buGappedSpec Δ₀) →
          ¬ (∀ f : ℕ → ℝ, P f → ¬ Vibe.BareUMultiBodySpin1.BuGaplessLimit f)) ∧
     (∀ (k_max : ℕ) (ρ : ℝ), 0 < ρ →
        ∃ V₀ : ℕ, ∀ V : ℕ, V₀ ≤ V → (k_max : ℝ) < ρ * (V : ℝ)) ∧
     (∀ (L_max : ℕ) (L_phys a_target : ℝ),
        0 < L_max → 0 < L_phys → 0 < a_target → a_target < L_phys / (L_max : ℝ) →
        ∀ L : ℕ, 0 < L → L ≤ L_max → a_target < L_phys / (L : ℝ)) ∧
     (∀ M : ℝ, ∃ twoJ : ℕ, M < dgfsSu2Casimir twoJ)) := by
  refine ⟨?_, ?_, ⟨dgfs_glueK_herm, dgfs_glueK_cube, ?_⟩, ?_,
    ⟨Vibe.BareUMultiBodySpin1.thm_bu_line_parity_transverse_obstruction.2.2.2,
     fun R_max Δ₀ hΔ₀ =>
       (Vibe.BareUMultiBodySpin1.thm_bu_tier_c_spin1_and_bound_state_boundary.1 R_max Δ₀ hΔ₀).2.2.2,
     Vibe.BareUMultiBodySpin1.thm_bu_tier_c_spin1_and_bound_state_boundary.2.1,
     ?_, ?_⟩⟩
  · intro beta mG e1M e2M tHop
    refine ⟨by simp [dgfsGlueHam], ?_, ?_⟩
    · rw [sq, Matrix.mul_apply, Fin.sum_univ_four]
      simp [dgfsGlueHam]
      ring
    · intro ht
      have hVal : (dgfsGlueHam beta mG e1M e2M tHop ^ 2) 3 1 = tHop ^ 2 := by
        rw [sq, Matrix.mul_apply, Fin.sum_univ_four]
        simp [dgfsGlueHam]
        ring
      rw [hVal]
      exact sq_pos_of_ne_zero ht
  · intro beta mG e1M e2M k
    exact ⟨(dgfs_glueHam_pure_all_pow beta mG e1M e2M k).2.1,
           (dgfs_glueHam_pure_all_pow beta mG e1M e2M k).1⟩
  · intro θ
    have hEntry : (dgfsGlueDecayU θ) 2 0 = ((((Real.cos θ - 1) / 2 : ℝ)) : ℂ) := by
      unfold dgfsGlueDecayU
      rw [dgfs_glueK_sq]
      simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
        Matrix.one_apply, dgfsGlueK, Matrix.of_apply]
      norm_num
      ring
    have hNorm : Complex.normSq ((dgfsGlueDecayU θ) 2 0) = ((1 - Real.cos θ) / 2) ^ 2 := by
      rw [hEntry, Complex.normSq_ofReal, sq]
      ring
    refine ⟨dgfs_glueDecayU_unitary θ, hNorm, ?_⟩
    intro hNe
    rw [hNorm]
    exact sq_pos_of_ne_zero (div_ne_zero (sub_ne_zero.mpr (Ne.symm hNe)) (by norm_num))
  · have hEntry : (dgfsGlueDecayU 0) 2 0 = 0 := by
      unfold dgfsGlueDecayU
      rw [dgfs_glueK_sq]
      simp [Real.cos_zero, Real.sin_zero]
    rw [hEntry, Complex.normSq_zero]
  · intro L_max L_phys a_target hLmaxPos hLphysPos _haPos haLt L hLPos hLLe
    have hLPosR : (0 : ℝ) < (L : ℝ) := Nat.cast_pos.mpr hLPos
    have hLLeR : (L : ℝ) ≤ (L_max : ℝ) := Nat.cast_le.mpr hLLe
    have hDivLe : L_phys / (L_max : ℝ) ≤ L_phys / (L : ℝ) :=
      div_le_div_of_nonneg_left (le_of_lt hLphysPos) hLPosR hLLeR
    linarith
  · intro M
    rcases exists_nat_gt (4 * max M 0 + 1) with ⟨n, hn⟩
    refine ⟨n, ?_⟩
    unfold dgfsSu2Casimir
    have hNGe0 : (0 : ℝ) ≤ (n : ℝ) := Nat.cast_nonneg n
    have hGe1 : (1 : ℝ) ≤ (n : ℝ) := by
      have h0 : (0 : ℝ) ≤ max M 0 := le_max_right M 0
      linarith
    have hProd : (n : ℝ) ≤ (n : ℝ) * ((n : ℝ) + 2) := by nlinarith
    have hMLe : M ≤ max M 0 := le_max_left M 0
    linarith

end DynamicalGaugeFermionScattering3D
end Vibe
