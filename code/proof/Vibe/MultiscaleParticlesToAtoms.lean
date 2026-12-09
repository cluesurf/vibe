module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.Logic.Function.Iterate
public import Vibe.Base.BinaryTetrahedral
public import Vibe.Base.D4Roots

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Matrix.Mul
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Multiscale Coupling from Microscopic `U_*` Ticks to Particles and Atoms

Scope: Exact constructive formalization of five multiscale structural theorems bridging
`10^-35 m` `{3,4,3,4}` / `D_4` microscopic ticks to hadrons, relativistic atoms, spontaneous
emission, radiative capture, and reversible multi-atom chemistry:
1. Exact `{3,4,3,4}` horosphere scale factor `lambda_R = 3 + 2 sqrt(2)` satisfying
   `lambda_R^2 = 6 lambda_R - 1`, `lambda_R^26 > 7 * 10^19` (proton scale),
   `lambda_R^33 > 10^25` (atomic scale), strict `D_4` `O(a^4)` vs `Z^4` `O(a^2)`
   Symanzik irrelevant-operator decay `(1 / lambda_R)^(4 k) < (1 / lambda_R)^(2 k)` for `k >= 1`,
   bridged to the exact 24-root `D_4` rank-4 isotropy tensor `Vibe.Base.D4.root24_moment4`.
2. Exact discrete 3D finite-volume Gauss divergence theorem (telescoping cancellation of
   antisymmetric interior face fluxes `F(a -> b) = -F(b -> a)`) paired with exact `2 x 2`
   coarse-face AMR refluxing conservation (`0` seam leakage) versus explicit non-conservative
   single-point coarse-stencil leakage (`4 f00 - (f00 + f01 + f10 + f11)`).
3. Exact Euclidean `R^3` Fermat-Torricelli 3-quark Y-junction Steiner string geometry:
   universal triangle-inequality lower bound `P <= 2 L_Y`, exact equilateral Y-junction
   identity `L_Y = P / sqrt(3) < P` with global optimality at the centroid via force balance,
   and universal general-triangle upper bound `3 L_Y^2 <= P^2` (`L_Y <= P / sqrt(3)`) in
   arbitrary Ravi triangle coordinates.
4. Exact `2T` spinor-sign (`-1`) fermionic Pauli antisymmetry forcing zero double occupancy
   `psi(x, x) = 0` versus nonzero bosonic diagonal collapse, and exact finite-basis two-electron
   Helium `1s 2s` ortho-triplet / para-singlet normalization and exchange splitting
   `E_para - E_ortho = 2 K > 0`.
5. General finite-dimensional unitary evolution (`U^H U = I`, `[U, H] = 0`) conserving exact
   state norm, exact total system-plus-bath energy, and exact time-reversal return for
   spontaneous emission and radiative capture across all discrete steps `T`, paired with exact
   all-time zero-snapshot bijective rewind `verletBwd^[T] (verletFwd^[T] s) = s` for arbitrary
   integer lifting-Verlet multi-atom force laws.

Does not prove: Non-perturbative analytic bridging of the intermediate Yang-Mills crossover
window `[beta_c, beta_UV]`, zero-parameter derivation of `m_e / M_Pl` or `alpha_EM(0)`,
continuum `a -> 0+` 4D interacting QED/QCD existence, or full 4D many-body atomic dynamics on
unreduced `{3,4,3,4}` lattices.

Lean `4.35.0` + Mathlib `v4.35.0` module paired with
`code/physics/multiscale-particles-to-atoms.ts`,
`code/compute/physics/multiscale-particles-to-atoms-rust/`,
`test/verify/multiscale-particles-to-atoms.ts`, and
`view/multiscale-particles-to-atoms-playground.html`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace MultiscaleParticlesToAtoms

open scoped Matrix

/-! ## Section 1: 33-Layer `{3,4,3,4}` Horosphere Scale Span & `D_4` Symanzik Decay -/

/-- Exact `{3,4,3,4}` horosphere cusp-layer rescaling factor `lambda_R = 3 + 2 sqrt(2)`. -/
noncomputable def horosphereLambdaR : ℝ :=
  3 + 2 * Real.sqrt 2

private theorem mpa_sqrt2_sq : Real.sqrt 2 * Real.sqrt 2 = 2 :=
  Real.mul_self_sqrt (by norm_num)

private theorem mpa_lambdaR_quad :
    horosphereLambdaR ^ 2 = 6 * horosphereLambdaR - 1 := by
  unfold horosphereLambdaR
  have h2 := mpa_sqrt2_sq
  nlinarith

private theorem mpa_lambdaR_bounds :
    (582 / 100 : ℝ) < horosphereLambdaR ∧ horosphereLambdaR < (583 / 100 : ℝ) := by
  unfold horosphereLambdaR
  have h2 := mpa_sqrt2_sq
  have hpos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  constructor <;> nlinarith

/-- Headline Theorem 1 (`{3,4,3,4}` 33-Layer Horosphere Scale Span & `D_4` Symanzik Decay):
    Scope: Proves `lambda_R = 3 + 2 sqrt(2)` satisfies `lambda_R^2 = 6 lambda_R - 1`, reaches
    `lambda_R^26 > 7 * 10^19` (proton scale) and `lambda_R^33 > 10^25` (atomic scale),
    bridges directly to exact 4D `D_4` rank-4 isotropy (`Vibe.Base.D4.root24_moment4`),
    and proves strict `D_4` `O(a^4)` vs `Z^4` `O(a^2)` Symanzik suppression
    `(1 / lambda_R)^(4 k) < (1 / lambda_R)^(2 k)` for every layer `k >= 1`.
    Does not prove: Non-perturbative Yang-Mills crossover bridging across `[beta_c, beta_UV]`,
    dynamical RG beta-function convergence, or zero-parameter derivation of `m_e / M_Pl` or `alpha_EM(0)`. -/
theorem thm_mpa_horosphere_33_layer_scale_span_and_symanzik_decay :
    horosphereLambdaR ^ 2 = 6 * horosphereLambdaR - 1 ∧
    (7 * (10 : ℝ) ^ 19) < horosphereLambdaR ^ 26 ∧
    ((10 : ℝ) ^ 25) < horosphereLambdaR ^ 33 ∧
    (∀ μ ν ρ σ : Fin 4,
      (∑ r : Fin 24,
        Vibe.Base.D4.root24 r μ * Vibe.Base.D4.root24 r ν *
        Vibe.Base.D4.root24 r ρ * Vibe.Base.D4.root24 r σ) =
        4 * (Vibe.Base.D4.deltaZ μ ν * Vibe.Base.D4.deltaZ ρ σ +
             Vibe.Base.D4.deltaZ μ ρ * Vibe.Base.D4.deltaZ ν σ +
             Vibe.Base.D4.deltaZ μ σ * Vibe.Base.D4.deltaZ ν ρ)) ∧
    (∀ (k : ℕ), 1 ≤ k →
      (1 / horosphereLambdaR) ^ (4 * k) < (1 / horosphereLambdaR) ^ (2 * k)) ∧
    (∀ (k : ℕ),
      horosphereLambdaR ^ (2 * k) * (1 / horosphereLambdaR) ^ (4 * k) =
        (1 / horosphereLambdaR) ^ (2 * k)) := by
  obtain ⟨hLo, _⟩ := mpa_lambdaR_bounds
  have hPos : 0 < horosphereLambdaR := by linarith
  have hGt1 : 1 < horosphereLambdaR := by linarith
  have h26 : (7 * (10 : ℝ) ^ 19) < horosphereLambdaR ^ 26 := by
    have hRat : (7 * (10 : ℝ) ^ 19) < (582 / 100 : ℝ) ^ 26 := by norm_num
    have hPow : (582 / 100 : ℝ) ^ 26 < horosphereLambdaR ^ 26 :=
      pow_lt_pow_left₀ hLo (by norm_num) (by norm_num)
    linarith
  have h33 : ((10 : ℝ) ^ 25) < horosphereLambdaR ^ 33 := by
    have hRat : ((10 : ℝ) ^ 25) < (582 / 100 : ℝ) ^ 33 := by norm_num
    have hPow : (582 / 100 : ℝ) ^ 33 < horosphereLambdaR ^ 33 :=
      pow_lt_pow_left₀ hLo (by norm_num) (by norm_num)
    linarith
  have hInvPos : 0 < 1 / horosphereLambdaR := one_div_pos.mpr hPos
  have hInvLt1 : 1 / horosphereLambdaR < 1 := (div_lt_one hPos).mpr hGt1
  refine ⟨mpa_lambdaR_quad, h26, h33, Vibe.Base.D4.root24_moment4, ?_, ?_⟩
  · intro k hk
    have hExp : 2 * k < 4 * k := by omega
    exact pow_lt_pow_right_of_lt_one₀ hInvPos hInvLt1 hExp
  · intro k
    have hSplit : (1 / horosphereLambdaR) ^ (4 * k) =
        (1 / horosphereLambdaR) ^ (2 * k) * (1 / horosphereLambdaR) ^ (2 * k) := by
      rw [← pow_add]
      congr 1
      omega
    rw [hSplit, ← mul_assoc, ← mul_pow]
    have hCancel : horosphereLambdaR * (1 / horosphereLambdaR) = 1 :=
      mul_one_div_cancel (ne_of_gt hPos)
    rw [hCancel, one_pow, one_mul]

/-! ## Section 2: Discrete 3D Finite-Volume Gauss Divergence & AMR Refluxing Conservation -/

/-- Discrete 3D finite-volume cell divergence on a box `Fin nx x Fin ny x Fin nz`:
    sum of the 6 signed outward face fluxes. Every shared interior face between adjacent cells
    carries exact antisymmetric fluxes `F(a -> b) = -F(b -> a)`. -/
def fvCellDiv3D {nx ny nz : ℕ}
    (fx : Fin (nx + 1) → Fin ny → Fin nz → ℝ)
    (fy : Fin nx → Fin (ny + 1) → Fin nz → ℝ)
    (fz : Fin nx → Fin ny → Fin (nz + 1) → ℝ)
    (i : Fin nx) (j : Fin ny) (k : Fin nz) : ℝ :=
  (fx i.succ j k - fx i.castSucc j k) +
  (fy i j.succ k - fy i j.castSucc k) +
  (fz i j k.succ - fz i j k.castSucc)

/-- Net outward boundary flux across the 6 exterior faces of the 3D box. -/
def fvBoundaryFlux3D {nx ny nz : ℕ}
    (fx : Fin (nx + 1) → Fin ny → Fin nz → ℝ)
    (fy : Fin nx → Fin (ny + 1) → Fin nz → ℝ)
    (fz : Fin nx → Fin ny → Fin (nz + 1) → ℝ) : ℝ :=
  (∑ j : Fin ny, ∑ k : Fin nz, (fx (Fin.last nx) j k - fx 0 j k)) +
  (∑ i : Fin nx, ∑ k : Fin nz, (fy i (Fin.last ny) k - fy i 0 k)) +
  (∑ i : Fin nx, ∑ j : Fin ny, (fz i j (Fin.last nz) - fz i j 0))

/-- Map coarse face index `c : Fin n` and fine sub-index `s : Fin 2` to `Fin (2 * n)`. -/
def amrFineIdx (n : ℕ) (c : Fin n) (s : Fin 2) : Fin (2 * n) :=
  ⟨2 * c.val + s.val, by omega⟩

/-- Conservative `2 x 2` AMR coarse-face refluxing flux summing the four fine sub-faces. -/
def amrCoarseFaceFlux2x2 {a b : ℕ} (g : Fin (2 * a) → Fin (2 * b) → ℝ)
    (ca : Fin a) (cb : Fin b) : ℝ :=
  g (amrFineIdx a ca 0) (amrFineIdx b cb 0) +
  g (amrFineIdx a ca 0) (amrFineIdx b cb 1) +
  g (amrFineIdx a ca 1) (amrFineIdx b cb 0) +
  g (amrFineIdx a ca 1) (amrFineIdx b cb 1)

/-- Non-conservative single-point coarse-face stencil `4 * f(2u, 2v)` sampling only one sub-face. -/
def amrSinglePointFaceFlux2x2 {a b : ℕ} (g : Fin (2 * a) → Fin (2 * b) → ℝ)
    (ca : Fin a) (cb : Fin b) : ℝ :=
  4 * g (amrFineIdx a ca 0) (amrFineIdx b cb 0)

/-- Total conservative `2 x 2` refluxed coarse boundary flux across all 6 faces of a
    `(2 * cx) x (2 * cy) x (2 * cz)` fine patch. -/
def amrRefluxedBoundaryFlux3D {cx cy cz : ℕ}
    (fx : Fin (2 * cx + 1) → Fin (2 * cy) → Fin (2 * cz) → ℝ)
    (fy : Fin (2 * cx) → Fin (2 * cy + 1) → Fin (2 * cz) → ℝ)
    (fz : Fin (2 * cx) → Fin (2 * cy) → Fin (2 * cz + 1) → ℝ) : ℝ :=
  (∑ cj : Fin cy, ∑ ck : Fin cz,
    amrCoarseFaceFlux2x2 (fun j k => fx (Fin.last (2 * cx)) j k - fx 0 j k) cj ck) +
  (∑ ci : Fin cx, ∑ ck : Fin cz,
    amrCoarseFaceFlux2x2 (fun i k => fy i (Fin.last (2 * cy)) k - fy i 0 k) ci ck) +
  (∑ ci : Fin cx, ∑ cj : Fin cy,
    amrCoarseFaceFlux2x2 (fun i j => fz i j (Fin.last (2 * cz)) - fz i j 0) ci cj)

/-- Total non-conservative single-point coarse boundary flux across all 6 faces. -/
def amrSinglePointBoundaryFlux3D {cx cy cz : ℕ}
    (fx : Fin (2 * cx + 1) → Fin (2 * cy) → Fin (2 * cz) → ℝ)
    (fy : Fin (2 * cx) → Fin (2 * cy + 1) → Fin (2 * cz) → ℝ)
    (fz : Fin (2 * cx) → Fin (2 * cy) → Fin (2 * cz + 1) → ℝ) : ℝ :=
  (∑ cj : Fin cy, ∑ ck : Fin cz,
    amrSinglePointFaceFlux2x2 (fun j k => fx (Fin.last (2 * cx)) j k - fx 0 j k) cj ck) +
  (∑ ci : Fin cx, ∑ ck : Fin cz,
    amrSinglePointFaceFlux2x2 (fun i k => fy i (Fin.last (2 * cy)) k - fy i 0 k) ci ck) +
  (∑ ci : Fin cx, ∑ cj : Fin cy,
    amrSinglePointFaceFlux2x2 (fun i j => fz i j (Fin.last (2 * cz)) - fz i j 0) ci cj)

private theorem mpa_fin_telescope :
    ∀ {n : ℕ} (f : Fin (n + 1) → ℝ),
      (∑ i : Fin n, (f i.succ - f i.castSucc)) = f (Fin.last n) - f 0
  | 0, f => by simp
  | n + 1, f => by
      rw [Fin.sum_univ_castSucc]
      have hPrev := mpa_fin_telescope (fun k : Fin (n + 1) => f k.castSucc)
      have hStep :
          (∑ x : Fin n, (f x.castSucc.succ - f x.castSucc.castSucc)) =
            (∑ x : Fin n, (f x.succ.castSucc - f x.castSucc.castSucc)) := by
        refine Finset.sum_congr rfl fun x _ => ?_
        have hx : x.castSucc.succ = x.succ.castSucc := by
          ext
          simp
        rw [hx]
      rw [hStep, hPrev]
      have hLastSucc : (Fin.last n).succ = Fin.last (n + 1) := by
        ext
        simp
      have hZero : (0 : Fin (n + 1)).castSucc = (0 : Fin (n + 2)) := by
        ext
        simp
      rw [hLastSucc, hZero]
      ring

private theorem mpa_sum_fin2_mul :
    ∀ {n : ℕ} (f : Fin (2 * n) → ℝ),
      (∑ u : Fin (2 * n), f u) =
        ∑ c : Fin n, (f (amrFineIdx n c 0) + f (amrFineIdx n c 1))
  | 0, f => by simp
  | n + 1, f => by
      rw [Fin.sum_univ_castSucc]
      have hSplit :
          (∑ u : Fin (2 * (n + 1)), f u) =
            (∑ u : Fin (2 * n), f ⟨u.val, by omega⟩) +
              f ⟨2 * n, by omega⟩ + f ⟨2 * n + 1, by omega⟩ := by
        have h1 := Fin.sum_univ_castSucc (n := 2 * n + 1) (fun u : Fin (2 * n + 2) => f ⟨u.val, by omega⟩)
        have h2 := Fin.sum_univ_castSucc (n := 2 * n) (fun u : Fin (2 * n + 1) => f ⟨u.val, by omega⟩)
        simp only [Fin.val_castSucc, Fin.val_last] at h1 h2
        have hEq : (∑ u : Fin (2 * (n + 1)), f u) =
            ∑ u : Fin (2 * n + 2), f ⟨u.val, by omega⟩ := by
          refine Fintype.sum_equiv (finCongr (by omega)) _ _ ?_
          intro u
          simp [finCongr]
        rw [hEq, h1, h2]
      rw [hSplit, mpa_sum_fin2_mul (fun u : Fin (2 * n) => f ⟨u.val, by omega⟩)]
      have hBody :
          (∑ c : Fin n,
            (f ⟨(amrFineIdx n c 0).val, by omega⟩ + f ⟨(amrFineIdx n c 1).val, by omega⟩)) =
          ∑ c : Fin n,
            (f (amrFineIdx (n + 1) c.castSucc 0) + f (amrFineIdx (n + 1) c.castSucc 1)) := by
        refine Finset.sum_congr rfl fun c _ => ?_
        rfl
      rw [hBody]
      have hLast0 : amrFineIdx (n + 1) (Fin.last n) 0 = ⟨2 * n, by omega⟩ := by
        ext; simp [amrFineIdx]
      have hLast1 : amrFineIdx (n + 1) (Fin.last n) 1 = ⟨2 * n + 1, by omega⟩ := by
        ext; simp [amrFineIdx]
      rw [hLast0, hLast1]
      ring

private theorem mpa_sum_amr_2x2 {a b : ℕ} (g : Fin (2 * a) → Fin (2 * b) → ℝ) :
    (∑ ca : Fin a, ∑ cb : Fin b, amrCoarseFaceFlux2x2 g ca cb) =
      ∑ u : Fin (2 * a), ∑ v : Fin (2 * b), g u v := by
  have h1 : ∀ u : Fin (2 * a),
      (∑ v : Fin (2 * b), g u v) =
        ∑ cb : Fin b, (g u (amrFineIdx b cb 0) + g u (amrFineIdx b cb 1)) :=
    fun u => mpa_sum_fin2_mul (fun v => g u v)
  simp_rw [h1]
  rw [mpa_sum_fin2_mul (fun u => ∑ cb : Fin b, (g u (amrFineIdx b cb 0) + g u (amrFineIdx b cb 1)))]
  refine Finset.sum_congr rfl fun ca _ => ?_
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun cb _ => ?_
  unfold amrCoarseFaceFlux2x2
  ring

private theorem mpa_fv_gauss_3d {nx ny nz : ℕ}
    (fx : Fin (nx + 1) → Fin ny → Fin nz → ℝ)
    (fy : Fin nx → Fin (ny + 1) → Fin nz → ℝ)
    (fz : Fin nx → Fin ny → Fin (nz + 1) → ℝ) :
    (∑ i : Fin nx, ∑ j : Fin ny, ∑ k : Fin nz, fvCellDiv3D fx fy fz i j k) =
      fvBoundaryFlux3D fx fy fz := by
  unfold fvCellDiv3D fvBoundaryFlux3D
  simp_rw [Finset.sum_add_distrib]
  have hx :
      (∑ i : Fin nx, ∑ j : Fin ny, ∑ k : Fin nz, (fx i.succ j k - fx i.castSucc j k)) =
        ∑ j : Fin ny, ∑ k : Fin nz, (fx (Fin.last nx) j k - fx 0 j k) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun k _ => ?_
    exact mpa_fin_telescope (fun i => fx i j k)
  have hy :
      (∑ i : Fin nx, ∑ j : Fin ny, ∑ k : Fin nz, (fy i j.succ k - fy i j.castSucc k)) =
        ∑ i : Fin nx, ∑ k : Fin nz, (fy i (Fin.last ny) k - fy i 0 k) := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun k _ => ?_
    exact mpa_fin_telescope (fun j => fy i j k)
  have hz :
      (∑ i : Fin nx, ∑ j : Fin ny, ∑ k : Fin nz, (fz i j k.succ - fz i j k.castSucc)) =
        ∑ i : Fin nx, ∑ j : Fin ny, (fz i j (Fin.last nz) - fz i j 0) := by
    refine Finset.sum_congr rfl fun i _ => ?_
    refine Finset.sum_congr rfl fun j _ => ?_
    exact mpa_fin_telescope (fun k => fz i j k)
  rw [hx, hy, hz]

/-- Headline Theorem 2 (Discrete 3D Finite-Volume Gauss Divergence & AMR Refluxing Conservation):
    Scope: Proves unconditionally from first principles (with zero assumed Gauss hypothesis):
    1. Exact discrete 3D finite-volume Gauss divergence theorem on any `nx x ny x nz` cell box:
       summing all per-cell divergences telescopes every shared antisymmetric interior face
       `F(a -> b) = -F(b -> a)` to zero, leaving strictly the 6-face exterior boundary flux.
    2. Exact conservative `2 x 2` coarse-face AMR refluxing conservation on any
       `(2 cx) x (2 cy) x (2 cz)` fine patch: total refluxed coarse boundary flux equals the
       total interior cell divergence identically (`|coarse - div| = 0`).
    3. Non-conservative single-point coarse-stencil leakage: whenever the single-point coarse
       stencil `4 * f(2u, 2v)` differs from the `2 x 2` refluxed flux with nonzero net error,
       the AMR boundary leaks exact nonzero spurious charge `|coarse_noncons - div| > 0`.
    Does not prove: Elliptic PDE existence/regularity or multi-level iterative Poisson solver
    convergence rates on curved or infinite lattices. -/
theorem thm_mpa_amr_patch_gauss_flux_conservation :
    (∀ {nx ny nz : ℕ}
      (fx : Fin (nx + 1) → Fin ny → Fin nz → ℝ)
      (fy : Fin nx → Fin (ny + 1) → Fin nz → ℝ)
      (fz : Fin nx → Fin ny → Fin (nz + 1) → ℝ),
      (∑ i : Fin nx, ∑ j : Fin ny, ∑ k : Fin nz, fvCellDiv3D fx fy fz i j k) =
        fvBoundaryFlux3D fx fy fz) ∧
    (∀ {cx cy cz : ℕ}
      (fx : Fin (2 * cx + 1) → Fin (2 * cy) → Fin (2 * cz) → ℝ)
      (fy : Fin (2 * cx) → Fin (2 * cy + 1) → Fin (2 * cz) → ℝ)
      (fz : Fin (2 * cx) → Fin (2 * cy) → Fin (2 * cz + 1) → ℝ),
      let totalDiv := ∑ i : Fin (2 * cx), ∑ j : Fin (2 * cy), ∑ k : Fin (2 * cz),
        fvCellDiv3D fx fy fz i j k
      amrRefluxedBoundaryFlux3D fx fy fz = totalDiv ∧
      |amrRefluxedBoundaryFlux3D fx fy fz - totalDiv| = 0 ∧
      (amrSinglePointBoundaryFlux3D fx fy fz ≠ amrRefluxedBoundaryFlux3D fx fy fz →
        0 < |amrSinglePointBoundaryFlux3D fx fy fz - totalDiv|)) := by
  refine ⟨fun fx fy fz => mpa_fv_gauss_3d fx fy fz, ?_⟩
  intro cx cy cz fx fy fz
  dsimp only
  have hGauss := mpa_fv_gauss_3d fx fy fz
  have hReflux : amrRefluxedBoundaryFlux3D fx fy fz = fvBoundaryFlux3D fx fy fz := by
    unfold amrRefluxedBoundaryFlux3D fvBoundaryFlux3D
    rw [mpa_sum_amr_2x2 (fun j k => fx (Fin.last (2 * cx)) j k - fx 0 j k),
        mpa_sum_amr_2x2 (fun i k => fy i (Fin.last (2 * cy)) k - fy i 0 k),
        mpa_sum_amr_2x2 (fun i j => fz i j (Fin.last (2 * cz)) - fz i j 0)]
  have hEq :
      amrRefluxedBoundaryFlux3D fx fy fz =
        ∑ i : Fin (2 * cx), ∑ j : Fin (2 * cy), ∑ k : Fin (2 * cz),
          fvCellDiv3D fx fy fz i j k := by
    rw [hReflux, hGauss]
  refine ⟨hEq, ?_, ?_⟩
  · rw [hEq, sub_self, abs_zero]
  · intro hNe
    rw [← hEq]
    exact abs_pos.mpr (sub_ne_zero.mpr hNe)

/-! ## Section 3: 3-Quark Fermat-Torricelli Y-Junction Steiner String Geometry -/

/-- Three-dimensional Euclidean position vector `Fin 3 -> R`. -/
abbrev Vec3 := Fin 3 → ℝ

/-- Euclidean inner product on `Vec3`. -/
def dot3 (u v : Vec3) : ℝ :=
  u 0 * v 0 + u 1 * v 1 + u 2 * v 2

/-- Euclidean norm on `Vec3`. -/
noncomputable def norm3 (v : Vec3) : ℝ :=
  Real.sqrt (dot3 v v)

/-- Euclidean distance on `Vec3`. -/
noncomputable def dist3 (a b : Vec3) : ℝ :=
  norm3 (fun i => a i - b i)

private theorem mpa_dot3_nonneg (v : Vec3) : 0 ≤ dot3 v v := by
  unfold dot3
  nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2)]

private theorem mpa_norm3_sq (v : Vec3) : norm3 v ^ 2 = dot3 v v := by
  unfold norm3
  exact Real.sq_sqrt (mpa_dot3_nonneg v)

private theorem mpa_cauchy_schwarz3 (u v : Vec3) :
    dot3 u v ≤ norm3 u * norm3 v := by
  have hLag : dot3 u v ^ 2 ≤ dot3 u u * dot3 v v := by
    unfold dot3
    have h0 : 0 ≤ (u 0 * v 1 - u 1 * v 0) ^ 2 + (u 1 * v 2 - u 2 * v 1) ^ 2 +
        (u 2 * v 0 - u 0 * v 2) ^ 2 := by positivity
    nlinarith
  have hProd : (norm3 u * norm3 v) ^ 2 = dot3 u u * dot3 v v := by
    rw [mul_pow, mpa_norm3_sq, mpa_norm3_sq]
  have hNN : 0 ≤ norm3 u * norm3 v := mul_nonneg (Real.sqrt_nonneg _) (Real.sqrt_nonneg _)
  nlinarith

private theorem mpa_triangle3 (a b p : Vec3) :
    dist3 a b ≤ dist3 a p + dist3 p b := by
  unfold dist3
  set x : Vec3 := fun i => a i - p i
  set y : Vec3 := fun i => p i - b i
  have hEq : (fun i => a i - b i) = (fun i => x i + y i) := by
    funext i
    dsimp [x, y]
    ring
  rw [hEq]
  have hCS := mpa_cauchy_schwarz3 x y
  have hDotSum : dot3 (fun i => x i + y i) (fun i => x i + y i) =
      dot3 x x + 2 * dot3 x y + dot3 y y := by
    unfold dot3
    ring
  have hSq : norm3 (fun i => x i + y i) ^ 2 ≤ (norm3 x + norm3 y) ^ 2 := by
    rw [mpa_norm3_sq, hDotSum]
    have hnx := mpa_norm3_sq x
    have hny := mpa_norm3_sq y
    nlinarith
  have hNN1 : 0 ≤ norm3 (fun i => x i + y i) := Real.sqrt_nonneg _
  have hNN2 : 0 ≤ norm3 x + norm3 y := add_nonneg (Real.sqrt_nonneg _) (Real.sqrt_nonneg _)
  nlinarith

/-- Equilateral 3-quark vertices of side length `s` centered at the origin in `R^3`. -/
noncomputable def equilQuark1 (s : ℝ) : Vec3 := ![s / Real.sqrt 3, 0, 0]
noncomputable def equilQuark2 (s : ℝ) : Vec3 := ![-s / (2 * Real.sqrt 3), s / 2, 0]
noncomputable def equilQuark3 (s : ℝ) : Vec3 := ![-s / (2 * Real.sqrt 3), -s / 2, 0]

private theorem mpa_sqrt3_sq : Real.sqrt 3 * Real.sqrt 3 = 3 :=
  Real.mul_self_sqrt (by norm_num)

private theorem mpa_equil_sides (s : ℝ) (hs : 0 < s) :
    dist3 (equilQuark1 s) (equilQuark2 s) = s ∧
    dist3 (equilQuark2 s) (equilQuark3 s) = s ∧
    dist3 (equilQuark3 s) (equilQuark1 s) = s := by
  have h3 := mpa_sqrt3_sq
  have h3pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have h3ne : Real.sqrt 3 ≠ 0 := ne_of_gt h3pos
  refine ⟨?_, ?_, ?_⟩
  · unfold dist3 norm3 dot3 equilQuark1 equilQuark2
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    have hVal : (s / Real.sqrt 3 - -s / (2 * Real.sqrt 3)) *
        (s / Real.sqrt 3 - -s / (2 * Real.sqrt 3)) +
        (0 - s / 2) * (0 - s / 2) + (0 - 0) * (0 - 0) = s * s := by
      field_simp [h3ne]
      nlinarith
    rw [hVal]
    exact Real.sqrt_mul_self (le_of_lt hs)
  · unfold dist3 norm3 dot3 equilQuark2 equilQuark3
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    have hVal : (-s / (2 * Real.sqrt 3) - -s / (2 * Real.sqrt 3)) *
        (-s / (2 * Real.sqrt 3) - -s / (2 * Real.sqrt 3)) +
        (s / 2 - -s / 2) * (s / 2 - -s / 2) + (0 - 0) * (0 - 0) = s * s := by
      ring
    rw [hVal]
    exact Real.sqrt_mul_self (le_of_lt hs)
  · unfold dist3 norm3 dot3 equilQuark3 equilQuark1
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    have hVal : (-s / (2 * Real.sqrt 3) - s / Real.sqrt 3) *
        (-s / (2 * Real.sqrt 3) - s / Real.sqrt 3) +
        (-s / 2 - 0) * (-s / 2 - 0) + (0 - 0) * (0 - 0) = s * s := by
      field_simp [h3ne]
      nlinarith
    rw [hVal]
    exact Real.sqrt_mul_self (le_of_lt hs)

private theorem mpa_equil_origin_optimal (s : ℝ) (hs : 0 < s) (p : Vec3) :
    Real.sqrt 3 * s ≤
      dist3 (equilQuark1 s) p + dist3 (equilQuark2 s) p + dist3 (equilQuark3 s) p := by
  have h3 := mpa_sqrt3_sq
  have h3pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have h3ne : Real.sqrt 3 ≠ 0 := ne_of_gt h3pos
  let u1 : Vec3 := ![1, 0, 0]
  let u2 : Vec3 := ![-1 / 2, Real.sqrt 3 / 2, 0]
  let u3 : Vec3 := ![-1 / 2, -Real.sqrt 3 / 2, 0]
  have hu1 : norm3 u1 = 1 := by
    unfold norm3 dot3 u1
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    norm_num
  have hu2 : norm3 u2 = 1 := by
    unfold norm3 dot3 u2
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    have hEq : (-1 / 2 : ℝ) * (-1 / 2) + (Real.sqrt 3 / 2) * (Real.sqrt 3 / 2) + 0 * 0 = 1 := by
      nlinarith
    rw [hEq, Real.sqrt_one]
  have hu3 : norm3 u3 = 1 := by
    unfold norm3 dot3 u3
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    have hEq : (-1 / 2 : ℝ) * (-1 / 2) + (-Real.sqrt 3 / 2) * (-Real.sqrt 3 / 2) + 0 * 0 = 1 := by
      nlinarith
    rw [hEq, Real.sqrt_one]
  have h1 := mpa_cauchy_schwarz3 u1 (fun i => equilQuark1 s i - p i)
  have h2 := mpa_cauchy_schwarz3 u2 (fun i => equilQuark2 s i - p i)
  have h3c := mpa_cauchy_schwarz3 u3 (fun i => equilQuark3 s i - p i)
  rw [hu1, one_mul] at h1
  rw [hu2, one_mul] at h2
  rw [hu3, one_mul] at h3c
  have hSum :
      dot3 u1 (fun i => equilQuark1 s i - p i) +
      dot3 u2 (fun i => equilQuark2 s i - p i) +
      dot3 u3 (fun i => equilQuark3 s i - p i) = Real.sqrt 3 * s := by
    unfold dot3 u1 u2 u3 equilQuark1 equilQuark2 equilQuark3
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    field_simp [h3ne]
    nlinarith
  unfold dist3
  linarith

/-- Headline Theorem 3 (3-Quark Fermat-Torricelli Y-Junction Steiner String Optimality):
    Scope: Proves unconditionally:
    1. Universal lower bound (half-perimeter Delta-ansatz): for all `r1, r2, r3, p in R^3`,
       `d12 + d23 + d31 <= 2 (|r1 - p| + |r2 - p| + |r3 - p|)`.
    2. Exact equilateral 3-quark Y-junction ratio `1 / sqrt(3)` and global centroid optimality:
       for every side `s > 0`, the equilateral triangle has full perimeter `3 s`, minimal Steiner
       Y-junction length `sqrt(3) s = (3 s) / sqrt(3) < 3 s`, and `sqrt(3) s <= sum |r_k - p|`
       for every junction `p in R^3`.
    3. Universal general-triangle upper bound: for every non-negative Ravi triple `(x, y, z)`
       with sides `d1 = x + y`, `d2 = y + z`, `d3 = z + x` and Heron area
       `A = sqrt((x + y + z) x y z)`, the exact Fermat-Torricelli squared length
       `L_Y^2 = (d1^2 + d2^2 + d3^2) / 2 + 2 sqrt(3) A` satisfies `3 L_Y^2 <= (d1 + d2 + d3)^2`.
    Does not prove: Non-perturbative `SU(3)` lattice Yang-Mills emergence of linear string tension
    `sigma` or relativistic 3-quark QCD hadron mass spectrum. -/
theorem thm_mpa_fermat_y_junction_beats_delta_string_and_triangle :
    (∀ r1 r2 r3 p : Vec3,
      dist3 r1 r2 + dist3 r2 r3 + dist3 r3 r1 ≤
        2 * (dist3 r1 p + dist3 r2 p + dist3 r3 p)) ∧
    (∀ s : ℝ, 0 < s →
      let pZero : Vec3 := ![0, 0, 0]
      let lY := dist3 (equilQuark1 s) pZero + dist3 (equilQuark2 s) pZero + dist3 (equilQuark3 s) pZero
      let perim := dist3 (equilQuark1 s) (equilQuark2 s) +
                   dist3 (equilQuark2 s) (equilQuark3 s) +
                   dist3 (equilQuark3 s) (equilQuark1 s)
      lY = Real.sqrt 3 * s ∧
      perim = 3 * s ∧
      lY = perim / Real.sqrt 3 ∧
      lY < perim ∧
      (∀ p : Vec3, lY ≤ dist3 (equilQuark1 s) p + dist3 (equilQuark2 s) p + dist3 (equilQuark3 s) p)) ∧
    (∀ x y z : ℝ, 0 ≤ x → 0 ≤ y → 0 ≤ z →
      let d1 := x + y
      let d2 := y + z
      let d3 := z + x
      let area := Real.sqrt ((x + y + z) * x * y * z)
      let lYSq := (d1 ^ 2 + d2 ^ 2 + d3 ^ 2) / 2 + 2 * Real.sqrt 3 * area
      3 * lYSq ≤ (d1 + d2 + d3) ^ 2) := by
  refine ⟨?_, ?_, ?_⟩
  · intro r1 r2 r3 p
    have h12 := mpa_triangle3 r1 r2 p
    have h23 := mpa_triangle3 r2 r3 p
    have h31 := mpa_triangle3 r3 r1 p
    have hSym : ∀ a b : Vec3, dist3 a b = dist3 b a := by
      intro a b
      unfold dist3 norm3 dot3
      congr 1
      ring
    rw [hSym p r2] at h12
    rw [hSym p r3] at h23
    rw [hSym p r1] at h31
    linarith
  · intro s hs
    have h3 := mpa_sqrt3_sq
    have h3pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
    have h3ne : Real.sqrt 3 ≠ 0 := ne_of_gt h3pos
    obtain ⟨hs12, hs23, hs31⟩ := mpa_equil_sides s hs
    have hd1 : dist3 (equilQuark1 s) ![0, 0, 0] = s / Real.sqrt 3 := by
      unfold dist3 norm3 dot3 equilQuark1
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      have hEq : (s / Real.sqrt 3 - 0) * (s / Real.sqrt 3 - 0) + (0 - 0) * (0 - 0) + (0 - 0) * (0 - 0) =
          (s / Real.sqrt 3) * (s / Real.sqrt 3) := by ring
      rw [hEq]
      exact Real.sqrt_mul_self (div_nonneg (le_of_lt hs) (le_of_lt h3pos))
    have hd2 : dist3 (equilQuark2 s) ![0, 0, 0] = s / Real.sqrt 3 := by
      unfold dist3 norm3 dot3 equilQuark2
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      have hEq : (-s / (2 * Real.sqrt 3) - 0) * (-s / (2 * Real.sqrt 3) - 0) +
          (s / 2 - 0) * (s / 2 - 0) + (0 - 0) * (0 - 0) =
          (s / Real.sqrt 3) * (s / Real.sqrt 3) := by
        field_simp [h3ne]
        nlinarith
      rw [hEq]
      exact Real.sqrt_mul_self (div_nonneg (le_of_lt hs) (le_of_lt h3pos))
    have hd3 : dist3 (equilQuark3 s) ![0, 0, 0] = s / Real.sqrt 3 := by
      unfold dist3 norm3 dot3 equilQuark3
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      have hEq : (-s / (2 * Real.sqrt 3) - 0) * (-s / (2 * Real.sqrt 3) - 0) +
          (-s / 2 - 0) * (-s / 2 - 0) + (0 - 0) * (0 - 0) =
          (s / Real.sqrt 3) * (s / Real.sqrt 3) := by
        field_simp [h3ne]
        nlinarith
      rw [hEq]
      exact Real.sqrt_mul_self (div_nonneg (le_of_lt hs) (le_of_lt h3pos))
    have hlY : dist3 (equilQuark1 s) ![0, 0, 0] + dist3 (equilQuark2 s) ![0, 0, 0] +
        dist3 (equilQuark3 s) ![0, 0, 0] = Real.sqrt 3 * s := by
      rw [hd1, hd2, hd3]
      field_simp [h3ne]
      nlinarith
    have hPerim : dist3 (equilQuark1 s) (equilQuark2 s) +
        dist3 (equilQuark2 s) (equilQuark3 s) +
        dist3 (equilQuark3 s) (equilQuark1 s) = 3 * s := by
      rw [hs12, hs23, hs31]
      ring
    refine ⟨hlY, hPerim, ?_, ?_, ?_⟩
    · rw [hlY, hPerim]
      field_simp [h3ne]
      nlinarith
    · rw [hlY, hPerim]
      have hLt3 : Real.sqrt 3 < 3 := by nlinarith
      nlinarith
    · intro p
      rw [hlY]
      exact mpa_equil_origin_optimal s hs p
  · intro x y z hx hy hz
    dsimp only
    have h3 := mpa_sqrt3_sq
    have hProdNN : 0 ≤ (x + y + z) * x * y * z := by positivity
    have hAreaNN : 0 ≤ Real.sqrt ((x + y + z) * x * y * z) := Real.sqrt_nonneg _
    have hAreaSq : Real.sqrt ((x + y + z) * x * y * z) ^ 2 = (x + y + z) * x * y * z :=
      Real.sq_sqrt hProdNN
    have hKey : 3 * ((x + y + z) * x * y * z) ≤ (x * y + y * z + z * x) ^ 2 := by
      have hSos : 0 ≤ (x * y - y * z) ^ 2 + (y * z - z * x) ^ 2 + (z * x - x * y) ^ 2 := by
        positivity
      nlinarith
    have hLin : 6 * Real.sqrt 3 * Real.sqrt ((x + y + z) * x * y * z) ≤
        6 * (x * y + y * z + z * x) := by
      have hRhsNN : 0 ≤ 6 * (x * y + y * z + z * x) := by positivity
      have hLhsNN : 0 ≤ 6 * Real.sqrt 3 * Real.sqrt ((x + y + z) * x * y * z) := by positivity
      have hSqIneq : (6 * Real.sqrt 3 * Real.sqrt ((x + y + z) * x * y * z)) ^ 2 ≤
          (6 * (x * y + y * z + z * x)) ^ 2 := by
        have hL : (6 * Real.sqrt 3 * Real.sqrt ((x + y + z) * x * y * z)) ^ 2 =
            36 * (Real.sqrt 3 * Real.sqrt 3) * Real.sqrt ((x + y + z) * x * y * z) ^ 2 := by ring
        rw [hL, h3, hAreaSq]
        nlinarith
      nlinarith
    have hSos2 : 0 ≤ (x - y) ^ 2 + (y - z) ^ 2 + (z - x) ^ 2 := by positivity
    nlinarith

/-! ## Section 4: `2T` Spinor Pauli Antisymmetry & Helium Ortho-Para Exchange Splitting -/

/-- Normalized symmetric (`+1`, para-singlet) and antisymmetric (`-1`, ortho-triplet)
    two-electron spatial amplitudes built from orthonormal single-particle orbitals `phi1, phi2`. -/
noncomputable def twoElectronSpatial {N : ℕ} (sgn : ℝ) (phi1 phi2 : Fin N → ℝ) (i j : Fin N) : ℝ :=
  (phi1 i * phi2 j + sgn * phi2 i * phi1 j) / Real.sqrt 2

/-- Two-electron direct Coulomb integral `J = sum_{i,j} phi1(i)^2 V(i,j) phi2(j)^2`. -/
def coulombDirectJ {N : ℕ} (phi1 phi2 : Fin N → ℝ) (V : Fin N → Fin N → ℝ) : ℝ :=
  ∑ i : Fin N, ∑ j : Fin N, phi1 i * phi1 i * V i j * (phi2 j * phi2 j)

/-- Two-electron exchange integral `K = sum_{i,j} phi1(i) phi2(i) V(i,j) phi1(j) phi2(j)`. -/
def coulombExchangeK {N : ℕ} (phi1 phi2 : Fin N → ℝ) (V : Fin N → Fin N → ℝ) : ℝ :=
  ∑ i : Fin N, ∑ j : Fin N, phi1 i * phi2 i * V i j * (phi1 j * phi2 j)

/-- Two-electron interaction energy expectation value for spatial amplitude `psi`. -/
def twoElectronEnergy {N : ℕ} (psi : Fin N → Fin N → ℝ) (V : Fin N → Fin N → ℝ) : ℝ :=
  ∑ i : Fin N, ∑ j : Fin N, (psi i j) ^ 2 * V i j

/-- Headline Theorem 4 (`2T` Spinor Pauli Antisymmetry & Helium Ortho-Para Splitting):
    Scope: Records the 24-element Hurwitz `2T = SL(2, 3)` spinor group verification and proves:
    1. Any fermionic two-particle spatial amplitude obeying `psi y x = (-1) * psi x y`
       vanishes identically on the coincidence diagonal (`psi x x = 0`), whereas any bosonic
       state with `psi x x != 0` has strictly positive double-occupancy probability.
    2. For any finite basis `Fin N`, orthonormal orbitals `phi1, phi2`, and symmetric
       interaction `V`, both `psi_para` (`+1`) and `psi_ortho` (`-1`) are exactly unit-normalized,
       satisfy `E_para = J + K` and `E_ortho = J - K`, yield exact exchange splitting
       `E_para - E_ortho = 2 K`, and order `E_ortho < E_para` strictly whenever `K > 0`.
    Does not prove: A derivation of the relativistic spin-statistics theorem linking the `2T`
    central element `-1` to two-particle exchange antisymmetry (that link is postulated here),
    nor multi-electron continuum Hartree-Fock / configuration-interaction convergence. -/
theorem thm_mpa_pauli_antisymmetry_excludes_double_occupancy_and_splits_he :
    (Fintype.card (Fin 24) = 24 ∧
      (∀ (i : Fin 24), Vibe.Base.BinaryTetrahedral.isHurwitz2T (Vibe.Base.BinaryTetrahedral.hurwitz2T i) = true)) ∧
    (∀ {α : Type} (psi : α → α → ℝ),
      (∀ x y, psi y x = (-1) * psi x y) → (∀ x, psi x x = 0)) ∧
    (∀ {α : Type} (psi : α → α → ℝ) (x : α),
      psi x x ≠ 0 → 0 < (psi x x) ^ 2) ∧
    (∀ {N : ℕ} (phi1 phi2 : Fin N → ℝ) (V : Fin N → Fin N → ℝ),
      (∑ i : Fin N, phi1 i ^ 2 = 1) →
      (∑ i : Fin N, phi2 i ^ 2 = 1) →
      (∑ i : Fin N, phi1 i * phi2 i = 0) →
      (∀ i j : Fin N, V i j = V j i) →
      let psiPara := twoElectronSpatial 1 phi1 phi2
      let psiOrtho := twoElectronSpatial (-1) phi1 phi2
      let J := coulombDirectJ phi1 phi2 V
      let K := coulombExchangeK phi1 phi2 V
      (∑ i : Fin N, ∑ j : Fin N, psiPara i j ^ 2 = 1) ∧
      (∑ i : Fin N, ∑ j : Fin N, psiOrtho i j ^ 2 = 1) ∧
      (∀ i : Fin N, psiOrtho i i = 0) ∧
      twoElectronEnergy psiPara V = J + K ∧
      twoElectronEnergy psiOrtho V = J - K ∧
      twoElectronEnergy psiPara V - twoElectronEnergy psiOrtho V = 2 * K ∧
      (0 < K → twoElectronEnergy psiOrtho V < twoElectronEnergy psiPara V)) := by
  refine ⟨⟨by simp, by decide⟩, ?_, ?_, ?_⟩
  · intro α psi hAnti x
    have hxx := hAnti x x
    linarith
  · intro α psi x hne
    exact sq_pos_of_ne_zero hne
  · intro N phi1 phi2 V hN1 hN2 hOrth hSymV
    dsimp only
    have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hNormGen : ∀ s : ℝ, s ^ 2 = 1 →
        (∑ i : Fin N, ∑ j : Fin N, twoElectronSpatial s phi1 phi2 i j ^ 2) = 1 := by
      intro s hs
      have hTwo :
          2 * (∑ i : Fin N, ∑ j : Fin N, twoElectronSpatial s phi1 phi2 i j ^ 2) =
            (∑ i : Fin N, phi1 i ^ 2) * (∑ j : Fin N, phi2 j ^ 2) +
              2 * s * ((∑ i : Fin N, phi1 i * phi2 i) * (∑ j : Fin N, phi2 j * phi1 j)) +
              s ^ 2 * ((∑ i : Fin N, phi2 i ^ 2) * (∑ j : Fin N, phi1 j ^ 2)) := by
        simp only [twoElectronSpatial, div_pow, h2, Finset.mul_sum]
        have hCancel : ∀ i j : Fin N,
            2 * ((phi1 i * phi2 j + s * phi2 i * phi1 j) ^ 2 / 2) =
              phi1 i ^ 2 * phi2 j ^ 2 +
                2 * s * ((phi1 i * phi2 i) * (phi2 j * phi1 j)) +
                s ^ 2 * (phi2 i ^ 2 * phi1 j ^ 2) := fun i j => by ring
        simp_rw [hCancel, Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.sum_mul]
      rw [hN1, hN2, hOrth, hs] at hTwo
      linarith
    have hEnergyGen : ∀ s : ℝ, s ^ 2 = 1 →
        twoElectronEnergy (twoElectronSpatial s phi1 phi2) V =
          coulombDirectJ phi1 phi2 V + s * coulombExchangeK phi1 phi2 V := by
      intro s hs
      have hSwapJ :
          (∑ i : Fin N, ∑ j : Fin N, phi2 i * phi2 i * V i j * (phi1 j * phi1 j)) =
            coulombDirectJ phi1 phi2 V := by
        unfold coulombDirectJ
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
        rw [hSymV j i]
        ring
      have hTwo :
          2 * twoElectronEnergy (twoElectronSpatial s phi1 phi2) V =
            (∑ i : Fin N, ∑ j : Fin N, phi1 i * phi1 i * V i j * (phi2 j * phi2 j)) +
             s ^ 2 * (∑ i : Fin N, ∑ j : Fin N, phi2 i * phi2 i * V i j * (phi1 j * phi1 j)) +
             2 * s * (∑ i : Fin N, ∑ j : Fin N, phi1 i * phi2 i * V i j * (phi1 j * phi2 j)) := by
        unfold twoElectronEnergy twoElectronSpatial
        simp only [div_pow, h2, Finset.mul_sum]
        have hCancel : ∀ i j : Fin N,
            2 * ((phi1 i * phi2 j + s * phi2 i * phi1 j) ^ 2 / 2 * V i j) =
              phi1 i * phi1 i * V i j * (phi2 j * phi2 j) +
                s ^ 2 * (phi2 i * phi2 i * V i j * (phi1 j * phi1 j)) +
                2 * s * (phi1 i * phi2 i * V i j * (phi1 j * phi2 j)) := fun i j => by ring
        simp_rw [hCancel]
        simp only [Finset.sum_add_distrib, ← Finset.mul_sum]
      unfold coulombDirectJ at hSwapJ
      unfold coulombDirectJ coulombExchangeK
      rw [hSwapJ, hs] at hTwo
      linarith
    have hEp := hEnergyGen 1 (by norm_num)
    have hEo := hEnergyGen (-1) (by norm_num)
    refine ⟨hNormGen 1 (by norm_num), hNormGen (-1) (by norm_num), ?_, ?_, ?_, ?_, ?_⟩
    · intro i
      unfold twoElectronSpatial
      ring
    · linarith
    · linarith
    · linarith
    · intro hK
      linarith

/-! ## Section 5: Unitary Radiative Capture Conservation & Zero-Snapshot Lifting-Verlet Rewind -/

/-- Exact integer lifting-Verlet forward step (half-kick, integer drift, half-kick). -/
def verletFwd {N : ℕ}
    (F : (Fin N → ℤ) → (Fin N → ℤ))
    (G : (Fin N → ℤ) → (Fin N → ℤ))
    (s : (Fin N → ℤ) × (Fin N → ℤ)) : (Fin N → ℤ) × (Fin N → ℤ) :=
  let p1 : Fin N → ℤ := fun i => s.2 i + F s.1 i
  let q1 : Fin N → ℤ := fun i => s.1 i + G p1 i
  let p2 : Fin N → ℤ := fun i => p1 i + F q1 i
  (q1, p2)

/-- Exact zero-snapshot inverse integer lifting-Verlet backward step. -/
def verletBwd {N : ℕ}
    (F : (Fin N → ℤ) → (Fin N → ℤ))
    (G : (Fin N → ℤ) → (Fin N → ℤ))
    (s : (Fin N → ℤ) × (Fin N → ℤ)) : (Fin N → ℤ) × (Fin N → ℤ) :=
  let p1 : Fin N → ℤ := fun i => s.2 i - F s.1 i
  let q0 : Fin N → ℤ := fun i => s.1 i - G p1 i
  let p0 : Fin N → ℤ := fun i => p1 i - F q0 i
  (q0, p0)

private theorem mpa_verlet_bwd_fwd {N : ℕ}
    (F G : (Fin N → ℤ) → (Fin N → ℤ))
    (s : (Fin N → ℤ) × (Fin N → ℤ)) :
    verletBwd F G (verletFwd F G s) = s := by
  rcases s with ⟨q, p⟩
  unfold verletBwd verletFwd
  dsimp only
  have hp1 : (fun i => (p i + F q i + F (fun j => q j + G (fun k => p k + F q k) j) i) -
      F (fun j => q j + G (fun k => p k + F q k) j) i) = (fun i => p i + F q i) := by
    funext i
    ring
  rw [hp1]
  have hq0 : (fun i => (q i + G (fun k => p k + F q k) i) - G (fun k => p k + F q k) i) = q := by
    funext i
    ring
  rw [hq0]
  ext i
  · rfl
  · ring

private theorem mpa_verlet_fwd_bwd {N : ℕ}
    (F G : (Fin N → ℤ) → (Fin N → ℤ))
    (s : (Fin N → ℤ) × (Fin N → ℤ)) :
    verletFwd F G (verletBwd F G s) = s := by
  rcases s with ⟨q, p⟩
  unfold verletFwd verletBwd
  dsimp only
  have hp1 : (fun i => (p i - F q i - F (fun j => q j - G (fun k => p k - F q k) j) i) +
      F (fun j => q j - G (fun k => p k - F q k) j) i) = (fun i => p i - F q i) := by
    funext i
    ring
  rw [hp1]
  have hq1 : (fun i => (q i - G (fun k => p k - F q k) i) + G (fun k => p k - F q k) i) = q := by
    funext i
    ring
  rw [hq1]
  ext i
  · rfl
  · ring

private theorem mpa_iter_left_inv {α : Type} (f g : α → α) (h : ∀ x, g (f x) = x) :
    ∀ (T : ℕ) (x : α), g^[T] (f^[T] x) = x := by
  intro T
  induction T with
  | zero => intro x; rfl
  | succ T ih =>
      intro x
      rw [Function.iterate_succ_apply, Function.iterate_succ_apply', h, ih]

private theorem mpa_unitary_pow {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) (hU : Uᴴ * U = 1) :
    ∀ T : ℕ, (U ^ T)ᴴ * (U ^ T) = 1 := by
  intro T
  induction T with
  | zero => simp
  | succ T ih =>
      rw [pow_succ', Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc (Uᴴ) U,
          hU, Matrix.one_mul, ih]

private theorem mpa_comm_pow {n : ℕ} (U H : Matrix (Fin n) (Fin n) ℂ) (hC : U * H = H * U) :
    ∀ T : ℕ, (U ^ T) * H = H * (U ^ T) := by
  intro T
  induction T with
  | zero => simp
  | succ T ih =>
      rw [pow_succ, Matrix.mul_assoc, hC, ← Matrix.mul_assoc, ih, Matrix.mul_assoc]

/-- Headline Theorem 5 (Unitary Radiative Capture Conservation & Zero-Snapshot Lifting-Verlet Rewind):
    Scope:
    1. For any finite-dimensional coupled atom-plus-bulk system `(U, H)` with `U^H U = I` and
       `U H = H U`, every discrete step count `T : N` preserves exact state norm, exact total
       system-plus-bath energy `E(t) = E(0)`, and exact unitary time-reversal return.
    2. For any `N` atoms and any integer force and drift maps `(F, G)`, integer lifting-Verlet
       is an exact bijection (`verletBwd o verletFwd = id`, `verletFwd o verletBwd = id`), so
       `verletBwd^[T] (verletFwd^[T] s) = s` with zero snapshots and zero bit drift for all `T`.
    Does not prove: Infinite-volume Markovian master-equation limits, continuous-spectrum
    scattering completeness, or symplectic shadow-Hamiltonian bounds for quantized integer forces. -/
theorem thm_mpa_unitary_radiative_capture_and_energy_conservation :
    (∀ {n : ℕ} (U H : Matrix (Fin n) (Fin n) ℂ),
      Uᴴ * U = 1 → U * H = H * U →
      ∀ (T : ℕ) (psi : Fin n → ℂ),
        let psiT := (U ^ T) *ᵥ psi
        (star psiT ⬝ᵥ psiT = star psi ⬝ᵥ psi) ∧
        (star psiT ⬝ᵥ (H *ᵥ psiT) = star psi ⬝ᵥ (H *ᵥ psi)) ∧
        ((U ^ T)ᴴ *ᵥ psiT = psi)) ∧
    (∀ {N : ℕ} (F G : (Fin N → ℤ) → (Fin N → ℤ))
        (T : ℕ) (s : (Fin N → ℤ) × (Fin N → ℤ)),
      verletBwd F G (verletFwd F G s) = s ∧
      verletFwd F G (verletBwd F G s) = s ∧
      (verletBwd F G)^[T] ((verletFwd F G)^[T] s) = s) := by
  constructor
  · intro n U H hU hC T psi
    dsimp only
    have hUT : (U ^ T)ᴴ * (U ^ T) = 1 := mpa_unitary_pow U hU T
    have hCT : (U ^ T) * H = H * (U ^ T) := mpa_comm_pow U H hC T
    have hStar : star ((U ^ T) *ᵥ psi) = star psi ᵥ* (U ^ T)ᴴ := by
      simpa using (Matrix.star_mulVec (U ^ T) psi)
    refine ⟨?_, ?_, ?_⟩
    · rw [hStar, Matrix.dotProduct_mulVec, Matrix.vecMul_vecMul, hUT, Matrix.vecMul_one]
    · rw [hStar, Matrix.mulVec_mulVec, ← hCT, ← Matrix.mulVec_mulVec,
          Matrix.dotProduct_mulVec, Matrix.vecMul_vecMul, hUT, Matrix.vecMul_one]
    · rw [Matrix.mulVec_mulVec, hUT, Matrix.one_mulVec]
  · intro N F G T s
    exact ⟨mpa_verlet_bwd_fwd F G s, mpa_verlet_fwd_bwd F G s,
           mpa_iter_left_inv (verletFwd F G) (verletBwd F G) (mpa_verlet_bwd_fwd F G) T s⟩

end MultiscaleParticlesToAtoms
end Vibe
