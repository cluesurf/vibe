module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Vibe.Base.D4Roots

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Relativistic Spin-Orbit, Crystal Bloch Bands, Heisenberg Magnons & Effective Nuclear Binding

Machine-checked Lean `4.35.0` formalization covering five concrete physical regimes on `D_4` and
its 3D `{4,3,4}` / `D_3` sublattices:

1. **`thm_rsbm_thomas_precession_and_dirac_spin_orbit_half`**:
   Constructs exact 4x4 integer `so(3, 1)` boost and rotation generators (`K_x, K_y, K_z, J_x, J_y, J_z`),
   proves metric skew-symmetry `X^T eta + eta X = 0` and exact boost non-commutativity
   `[K_x, K_y] = -J_z`, proves exact finite orthogonal Lorentz boost composition
   `B_y(cy, sy) * B_x(cx, sx) = B_pure(cx * cy, sx, sy * cx) * R_z(cos theta_T, sin theta_T)`
   with closed-form Wigner/Thomas angle `cos theta_T = (cx + cy) / (1 + cx * cy)` and
   `sin theta_T = sx * sy / (1 + cx * cy)` (giving the exact `1/2` Thomas precession factor
   `g_s - 1 = 1 = g_s / 2` for `g_s = 2`), and proves the exact `L . S = (1/2) (J^2 - L^2 - S^2)`
   fine-structure doublet eigenvalues `l / 2` vs `-(l + 1) / 2` with exact degeneracy-weighted
   center-of-gravity cancellation `(2 l + 2) * (l / 2) + (2 l) * (-(l + 1) / 2) = 0`.

2. **`thm_rsbm_d3_d4_bloch_band_and_peierls_gap`**:
   Proves exact tight-binding Bloch band dispersions and sharp global bandwidth bounds for 3D
   cubic `{4,3,4}` (`-6 t <= E <= 6 t`), 3D `D_3` FCC (`-12 t <= E <= 4 t`), and 4D `D_4`
   (`-24 t <= E <= 8 t`, directly from `Vibe.Base.D4.root24`), together with the exact dimerized
   Peierls / SSH two-band spectrum `E_pm(k) = +- sqrt(t_1^2 + t_2^2 + 2 t_1 t_2 cos k)`, proving
   exact band gap `Delta E = 2 |t_1 - t_2| > 0` for `t_1 != t_2`, metallic closure `Delta E = 0`
   at `t_1 = t_2`, and exact topological edge-mode decay criterion `|t_1 / t_2| < 1` iff `t_1 < t_2`.

3. **`thm_rsbm_heisenberg_fm_afm_magnon_dispersion`**:
   Proves exact Heisenberg ferromagnet magnon dispersion `omega_FM(k) = 2 J S (1 - cos k) = 4 J S sin^2(k / 2) >= 0`
   and Neel antiferromagnet Bogoliubov dispersion `omega_AFM(k) = sqrt((2 J S)^2 - (2 J S cos k)^2) = 2 J S |sin k|`,
   establishes the exact quadratic-vs-linear separation `omega_FM(k) * |cos(k / 2)| = |sin(k / 2)| * omega_AFM(k)`
   and `omega_FM(k) <= J S k^2`, proves non-negativity of 3D `{4,3,4}` and 4D `D_4` FM dispersions,
   and proves exact algebraic Mermin-Wagner infrared divergence in `d = 1` (`2^N - 1`) and `d = 2` (`N`)
   versus uniform convergence in `d = 3` (`< 2`) and `d = 4` (`< 4 / 3`).

4. **`thm_rsbm_weizsacker_binding_peak_and_fissility_threshold`**:
   Explicit Tier-C effective nuclear liquid-drop model (semi-empirical Bethe-Weizsacker functional
   on top of `Q_8` / `SU(2)` nucleon isospin, not claimed as an ab-initio lattice QCD derivation):
   proves exact global maximum factorization `b(r_*) - b(r) = a_C f^2 (r - r_*)^2 (r + 2 r_*) / r >= 0`
   of binding energy per nucleon `B(A, Z) / A` at `A_* = r_*^3 = a_S / (2 a_C f^2)` (near `A = 56..62`),
   proves strict exothermic light fusion (`r_1 < r_2 <= r_*`) and heavy fission (`r_* <= r_1 < r_2`),
   proves the Coulomb-off negative control (`a_C = 0` eliminates the peak and makes fission endothermic),
   and proves the exact Bohr-Wheeler quadrupole fissility stability threshold `x = E_C / (2 E_S) < 1`
   vs spontaneous fission instability `x > 1` with `Fe-56` and `U-235` subcritical and `(Z=120, A=280)`
   supercritical.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace RelativisticSpinOrbitBandsMagnetismD4

open Vibe.Base.D4
open scoped Matrix

/-! ## Section 0: Small Finite-Sum Helpers -/

private theorem rsbm_sum_fin3 {α : Type*} [AddCommMonoid α] (f : Fin 3 → α) :
    (∑ i : Fin 3, f i) = f 0 + f 1 + f 2 := by
  have hU : (Finset.univ : Finset (Fin 3)) = {0, 1, 2} := by decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_insert (by decide), Finset.sum_singleton,
    add_assoc]

private theorem rsbm_sum_fin4 {α : Type*} [AddCommMonoid α] (f : Fin 4 → α) :
    (∑ i : Fin 4, f i) = f 0 + f 1 + f 2 + f 3 := by
  have hU : (Finset.univ : Finset (Fin 4)) = {0, 1, 2, 3} := by decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_singleton, add_assoc, add_assoc]

private theorem rsbm_sum_fin12 {α : Type*} [AddCommMonoid α] (f : Fin 12 → α) :
    (∑ i : Fin 12, f i) =
      (f 0 + f 1 + f 2 + f 3) +
      (f 4 + f 5 + f 6 + f 7) +
      (f 8 + f 9 + f 10 + f 11) := by
  have hU : (Finset.univ : Finset (Fin 12)) =
      {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11} := by decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_singleton]
  simp only [add_assoc]

private theorem rsbm_sum_fin24 {α : Type*} [AddCommMonoid α] (f : Fin 24 → α) :
    (∑ i : Fin 24, f i) =
      (f 0 + f 1 + f 2 + f 3) +
      (f 4 + f 5 + f 6 + f 7) +
      (f 8 + f 9 + f 10 + f 11) +
      (f 12 + f 13 + f 14 + f 15) +
      (f 16 + f 17 + f 18 + f 19) +
      (f 20 + f 21 + f 22 + f 23) := by
  have hU : (Finset.univ : Finset (Fin 24)) =
      {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23} := by
    decide
  rw [hU, Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_singleton]
  simp only [add_assoc]

/-! ## Section 1: Exact `so(3, 1)` Lorentz Algebra, Wigner-Thomas Rotation & Dirac `L . S` -/

/-- Minkowski metric `eta = diag(-1, 1, 1, 1)` on `Fin 4`. -/
def minkEtaZ : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j => if i = j then (if i = 0 then -1 else 1) else 0

/-- Real Minkowski metric `eta = diag(-1, 1, 1, 1)` on `Fin 4`. -/
def minkEtaR : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j => if i = j then (if i = 0 then -1 else 1) else 0

/-- Matrix commutator `[A, B] = A * B - B * A`. -/
def matComm {R : Type*} [Ring R] (A B : Matrix (Fin 4) (Fin 4) R) : Matrix (Fin 4) (Fin 4) R :=
  A * B - B * A

/-- Boost generator `K_x = E_{01} + E_{10}` in `so(3, 1)`. -/
def genKx : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j => if (i = 0 ∧ j = 1) ∨ (i = 1 ∧ j = 0) then 1 else 0

/-- Boost generator `K_y = E_{02} + E_{20}` in `so(3, 1)`. -/
def genKy : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j => if (i = 0 ∧ j = 2) ∨ (i = 2 ∧ j = 0) then 1 else 0

/-- Boost generator `K_z = E_{03} + E_{30}` in `so(3, 1)`. -/
def genKz : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j => if (i = 0 ∧ j = 3) ∨ (i = 3 ∧ j = 0) then 1 else 0

/-- Spatial rotation generator `J_x = E_{32} - E_{23}` in `so(3, 1)`. -/
def genJx : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j => if i = 3 ∧ j = 2 then 1 else if i = 2 ∧ j = 3 then -1 else 0

/-- Spatial rotation generator `J_y = E_{13} - E_{31}` in `so(3, 1)`. -/
def genJy : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j => if i = 1 ∧ j = 3 then 1 else if i = 3 ∧ j = 1 then -1 else 0

/-- Spatial rotation generator `J_z = E_{21} - E_{12}` in `so(3, 1)`. -/
def genJz : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j => if i = 2 ∧ j = 1 then 1 else if i = 1 ∧ j = 2 then -1 else 0

/-- Exact `so(3, 1)` metric skew-symmetry and Lie bracket relations, including boost-boost
    non-commutativity `[K_x, K_y] = -J_z`. -/
-- [helper]
theorem so31_lie_algebra_exact :
    (genKxᵀ * minkEtaZ + minkEtaZ * genKx = 0 ∧
     genKyᵀ * minkEtaZ + minkEtaZ * genKy = 0 ∧
     genKzᵀ * minkEtaZ + minkEtaZ * genKz = 0 ∧
     genJxᵀ * minkEtaZ + minkEtaZ * genJx = 0 ∧
     genJyᵀ * minkEtaZ + minkEtaZ * genJy = 0 ∧
     genJzᵀ * minkEtaZ + minkEtaZ * genJz = 0) ∧
    (matComm genKx genKy = -genJz ∧
     matComm genKy genKz = -genJx ∧
     matComm genKz genKx = -genJy) ∧
    (matComm genJx genJy = genJz ∧
     matComm genJy genJz = genJx ∧
     matComm genJz genJx = genJy) ∧
    (matComm genJz genKx = genKy ∧
     matComm genJz genKy = -genKx ∧
     matComm genJz genKz = 0) := by
  decide

/-- Pure x-boost matrix `B_x(cx, sx)` parameterized by `(cx, sx)` with `cx^2 - sx^2 = 1`. -/
def boostXMat (cx sx : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => cx | 0, 1 => sx
    | 1, 0 => sx | 1, 1 => cx
    | 2, 2 => 1
    | 3, 3 => 1
    | _, _ => 0

/-- Pure y-boost matrix `B_y(cy, sy)` parameterized by `(cy, sy)` with `cy^2 - sy^2 = 1`. -/
def boostYMat (cy sy : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => cy | 0, 2 => sy
    | 1, 1 => 1
    | 2, 0 => sy | 2, 2 => cy
    | 3, 3 => 1
    | _, _ => 0

/-- Pure symmetric planar boost `B_pure(gamma, ux, uy)` in the `xy`-plane with `gamma^2 - ux^2 - uy^2 = 1`. -/
noncomputable def pureBoostXY (gamma ux uy : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => gamma | 0, 1 => ux | 0, 2 => uy
    | 1, 0 => ux    | 1, 1 => 1 + ux ^ 2 / (gamma + 1) | 1, 2 => ux * uy / (gamma + 1)
    | 2, 0 => uy    | 2, 1 => ux * uy / (gamma + 1)    | 2, 2 => 1 + uy ^ 2 / (gamma + 1)
    | 3, 3 => 1
    | _, _ => 0

/-- Pure spatial `z`-rotation `R_z(c, s)` in `SO(3) subset SO^+(3, 1)`. -/
def rotZMat (c s : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => c | 1, 2 => -s
    | 2, 1 => s | 2, 2 => c
    | 3, 3 => 1
    | _, _ => 0

/-- Exact polar decomposition of two orthogonal Lorentz boosts into a pure symmetric boost times
    the closed-form Wigner/Thomas rotation `cos theta_T = (cx + cy) / (1 + cx * cy)`,
    `sin theta_T = sx * sy / (1 + cx * cy)`. -/
-- [helper]
theorem orthogonal_boosts_wigner_thomas_exact
    (cx sx cy sy : ℝ) (hx : cx ^ 2 - sx ^ 2 = 1) (hy : cy ^ 2 - sy ^ 2 = 1)
    (hden : 1 + cx * cy ≠ 0) :
    let cT := (cx + cy) / (1 + cx * cy)
    let sT := sx * sy / (1 + cx * cy)
    cT ^ 2 + sT ^ 2 = 1 ∧
    (boostXMat cx sx)ᵀ * minkEtaR * boostXMat cx sx = minkEtaR ∧
    (boostYMat cy sy)ᵀ * minkEtaR * boostYMat cy sy = minkEtaR ∧
    boostYMat cy sy * boostXMat cx sx = pureBoostXY (cx * cy) sx (sy * cx) * rotZMat cT sT := by
  dsimp only
  have hsx : sx ^ 2 = cx ^ 2 - 1 := by linarith
  have hsy : sy ^ 2 = cy ^ 2 - 1 := by linarith
  have hUnit : ((cx + cy) / (1 + cx * cy)) ^ 2 + (sx * sy / (1 + cx * cy)) ^ 2 = 1 := by
    field_simp [hden]
    ring_nf
    rw [hsx, hsy]
    ring
  have hBx : (boostXMat cx sx)ᵀ * minkEtaR * boostXMat cx sx = minkEtaR := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.transpose_apply, rsbm_sum_fin4]
    fin_cases i <;> fin_cases j <;> simp only [boostXMat, minkEtaR, Matrix.of_apply] <;>
      norm_num <;> linarith [hx]
  have hBy : (boostYMat cy sy)ᵀ * minkEtaR * boostYMat cy sy = minkEtaR := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.transpose_apply, rsbm_sum_fin4]
    fin_cases i <;> fin_cases j <;> simp only [boostYMat, minkEtaR, Matrix.of_apply] <;>
      norm_num <;> linarith [hy]
  have hDecomp :
      boostYMat cy sy * boostXMat cx sx =
        pureBoostXY (cx * cy) sx (sy * cx) *
          rotZMat ((cx + cy) / (1 + cx * cy)) (sx * sy / (1 + cx * cy)) := by
    have hden' : cx * cy + 1 ≠ 0 := fun h => hden (by linarith)
    have hden'' : 1 + cy * cx ≠ 0 := fun h => hden (by linarith)
    ext i j
    simp only [Matrix.mul_apply, rsbm_sum_fin4]
    fin_cases i <;> fin_cases j <;>
      simp only [boostYMat, boostXMat, pureBoostXY, rotZMat, Matrix.of_apply] <;>
      norm_num
    · -- (0, 0)
      ring
    · -- (0, 1)
      field_simp [hden, hden', hden'']; linear_combination (cx * sx) * hy
    · -- (0, 2)
      field_simp [hden, hden', hden'']; linear_combination (-sy) * hx
    · -- (1, 1)
      field_simp [hden, hden', hden'']; linear_combination (cx * cy ^ 2 + cy) * hx + (cx * sx ^ 2) * hy
    · -- (1, 2)
      field_simp [hden, hden', hden'']; linear_combination (-sx * sy) * hx
    · -- (2, 1)
      field_simp [hden, hden', hden'']; linear_combination (sx * sy * cx ^ 2) * hy
    · -- (2, 2)
      have hcomm : cx * cy + 1 = 1 + cx * cy := by ring
      rw [hcomm]
      field_simp [hden]
      linear_combination (-cx * sy ^ 2) * hx + (cx ^ 2 * cy + cx) * hy
  exact ⟨hUnit, hBx, hBy, hDecomp⟩

/-- Exact spin-orbit expectation value `L . S = (1/2) (j (j + 1) - l (l + 1) - s (s + 1))`. -/
noncomputable def spinOrbitDot (j l s : ℝ) : ℝ :=
  (j * (j + 1) - l * (l + 1) - s * (s + 1)) / 2

/-- Headline Theorem 1 (`thm_rsbm_thomas_precession_and_dirac_spin_orbit_half`):
    Exact `so(3, 1)` boost non-commutativity `[K_x, K_y] = -J_z`, exact finite orthogonal boost
    polar decomposition yielding the closed-form Wigner/Thomas rotation
    `sin theta_T = sx * sy / (1 + cx * cy)` (with exact Thomas `1/2` factor `g_s - 1 = 1 = g_s / 2`
    at `g_s = 2` and collinear boost control `s_T = 0` when `sy = 0`), and exact Dirac `L . S`
    doublet splitting `l / 2` vs `-(l + 1) / 2` with zero degeneracy-weighted center of gravity. -/
theorem thm_rsbm_thomas_precession_and_dirac_spin_orbit_half :
    (matComm genKx genKy = -genJz ∧
     matComm genKy genKz = -genJx ∧
     matComm genKz genKx = -genJy ∧
     genKxᵀ * minkEtaZ + minkEtaZ * genKx = 0 ∧
     genKyᵀ * minkEtaZ + minkEtaZ * genKy = 0) ∧
    (∀ cx sx cy sy : ℝ, cx ^ 2 - sx ^ 2 = 1 → cy ^ 2 - sy ^ 2 = 1 → 1 + cx * cy ≠ 0 →
      let cT := (cx + cy) / (1 + cx * cy)
      let sT := sx * sy / (1 + cx * cy)
      cT ^ 2 + sT ^ 2 = 1 ∧
      boostYMat cy sy * boostXMat cx sx = pureBoostXY (cx * cy) sx (sy * cx) * rotZMat cT sT) ∧
    (let gs : ℝ := 2
     (gs - 1) / 2 = (1 / 2 : ℝ) ∧
     (gs - 1) = gs / 2) ∧
    (∀ l : ℝ,
      spinOrbitDot (l + 1 / 2) l (1 / 2) = l / 2 ∧
      spinOrbitDot (l - 1 / 2) l (1 / 2) = -(l + 1) / 2 ∧
      spinOrbitDot (l + 1 / 2) l (1 / 2) - spinOrbitDot (l - 1 / 2) l (1 / 2) = (2 * l + 1) / 2 ∧
      (2 * (l + 1 / 2) + 1) * spinOrbitDot (l + 1 / 2) l (1 / 2) +
        (2 * (l - 1 / 2) + 1) * spinOrbitDot (l - 1 / 2) l (1 / 2) = 0) := by
  refine ⟨⟨so31_lie_algebra_exact.2.1.1, so31_lie_algebra_exact.2.1.2.1,
      so31_lie_algebra_exact.2.1.2.2, so31_lie_algebra_exact.1.1, so31_lie_algebra_exact.1.2.1⟩,
    ?_, ?_, ?_⟩
  · intro cx sx cy sy hx hy hden
    have h := orthogonal_boosts_wigner_thomas_exact cx sx cy sy hx hy hden
    exact ⟨h.1, h.2.2.2⟩
  · norm_num
  · intro l
    unfold spinOrbitDot
    refine ⟨by ring, by ring, by ring, by ring⟩

/-! ## Section 2: Tight-Binding Bloch Bands on `{4,3,4}`, `D_3`, `D_4` & Peierls / SSH Band Gap -/

/-- Exact integer coordinates of the 12 3D `D_3` (FCC) nearest-neighbor root vectors `(+-1, +-1, 0)`. -/
def d3RootVec (r : Fin 12) (μ : Fin 3) : ℤ :=
  match r.val, μ.val with
  |  0, 0 =>  1 |  0, 1 =>  1
  |  1, 0 =>  1 |  1, 1 => -1
  |  2, 0 => -1 |  2, 1 =>  1
  |  3, 0 => -1 |  3, 1 => -1
  |  4, 0 =>  1 |  4, 2 =>  1
  |  5, 0 =>  1 |  5, 2 => -1
  |  6, 0 => -1 |  6, 2 =>  1
  |  7, 0 => -1 |  7, 2 => -1
  |  8, 1 =>  1 |  8, 2 =>  1
  |  9, 1 =>  1 |  9, 2 => -1
  | 10, 1 => -1 | 10, 2 =>  1
  | 11, 1 => -1 | 11, 2 => -1
  | _, _ => 0

/-- 3D simple cubic `{4,3,4}` tight-binding Bloch dispersion (`z = 6`). -/
noncomputable def blochCubic3D (t : ℝ) (k : Fin 3 → ℝ) : ℝ :=
  -2 * t * (Real.cos (k 0) + Real.cos (k 1) + Real.cos (k 2))

/-- 3D `D_3` FCC tight-binding Bloch dispersion (`z = 12`). -/
noncomputable def blochD3 (t : ℝ) (k : Fin 3 → ℝ) : ℝ :=
  -t * ∑ r : Fin 12, Real.cos (∑ μ : Fin 3, (d3RootVec r μ : ℝ) * k μ)

/-- 4D `D_4` tight-binding Bloch dispersion (`z = 24`) directly from `Vibe.Base.D4.root24`. -/
noncomputable def blochD4 (t : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  -t * ∑ r : Fin 24, Real.cos (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ)

/-- Squared eigenvalue of the dimerized Peierls / SSH two-band Bloch Hamiltonian. -/
noncomputable def sshBandSq (t1 t2 k : ℝ) : ℝ :=
  t1 ^ 2 + t2 ^ 2 + 2 * t1 * t2 * Real.cos k

/-- Upper (`+1`) and lower (`-1`) dimerized Peierls / SSH Bloch bands. -/
noncomputable def sshBandUpper (t1 t2 k : ℝ) : ℝ :=
  Real.sqrt (sshBandSq t1 t2 k)

noncomputable def sshBandLower (t1 t2 k : ℝ) : ℝ :=
  -Real.sqrt (sshBandSq t1 t2 k)

private theorem four_cos_pair (a b : ℝ) :
    Real.cos (a + b) + Real.cos (a - b) + Real.cos (-a + b) + Real.cos (-a - b) =
      4 * Real.cos a * Real.cos b := by
  have h1 : Real.cos (a + b) = Real.cos a * Real.cos b - Real.sin a * Real.sin b := Real.cos_add a b
  have h2 : Real.cos (a - b) = Real.cos a * Real.cos b + Real.sin a * Real.sin b := Real.cos_sub a b
  have h3 : Real.cos (-a + b) = Real.cos (a - b) := by
    have : -a + b = -(a - b) := by ring
    rw [this, Real.cos_neg]
  have h4 : Real.cos (-a - b) = Real.cos (a + b) := by
    have : -a - b = -(a + b) := by ring
    rw [this, Real.cos_neg]
  rw [h3, h4, h1, h2]
  ring

private theorem d3Dot_eval (r : Fin 12) (a b c : ℤ)
    (h0 : d3RootVec r 0 = a) (h1 : d3RootVec r 1 = b) (h2 : d3RootVec r 2 = c)
    (k : Fin 3 → ℝ) :
    (∑ μ : Fin 3, (d3RootVec r μ : ℝ) * k μ) = (a : ℝ) * k 0 + (b : ℝ) * k 1 + (c : ℝ) * k 2 := by
  rw [rsbm_sum_fin3, h0, h1, h2]

private theorem d4Dot_eval (r : Fin 24) (a b c d : ℤ)
    (h0 : root24 r 0 = a) (h1 : root24 r 1 = b) (h2 : root24 r 2 = c) (h3 : root24 r 3 = d)
    (k : Fin 4 → ℝ) :
    (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ) =
      (a : ℝ) * k 0 + (b : ℝ) * k 1 + (c : ℝ) * k 2 + (d : ℝ) * k 3 := by
  rw [rsbm_sum_fin4, h0, h1, h2, h3]

/-- Exact closed form and sharp bandwidth `-12 t <= E_D3 <= 4 t` for 3D `D_3` FCC Bloch bands. -/
-- [helper]
theorem blochD3_closed_form_and_bounds (t : ℝ) (ht : 0 ≤ t) (k : Fin 3 → ℝ) :
    blochD3 t k =
      -4 * t * (Real.cos (k 0) * Real.cos (k 1) +
                Real.cos (k 0) * Real.cos (k 2) +
                Real.cos (k 1) * Real.cos (k 2)) ∧
    -12 * t ≤ blochD3 t k ∧ blochD3 t k ≤ 4 * t := by
  have hForm :
      blochD3 t k =
        -4 * t * (Real.cos (k 0) * Real.cos (k 1) +
                  Real.cos (k 0) * Real.cos (k 2) +
                  Real.cos (k 1) * Real.cos (k 2)) := by
    unfold blochD3
    rw [rsbm_sum_fin12]
    have r0 := d3Dot_eval 0 1 1 0 rfl rfl rfl k
    have r1 := d3Dot_eval 1 1 (-1) 0 rfl rfl rfl k
    have r2 := d3Dot_eval 2 (-1) 1 0 rfl rfl rfl k
    have r3 := d3Dot_eval 3 (-1) (-1) 0 rfl rfl rfl k
    have r4 := d3Dot_eval 4 1 0 1 rfl rfl rfl k
    have r5 := d3Dot_eval 5 1 0 (-1) rfl rfl rfl k
    have r6 := d3Dot_eval 6 (-1) 0 1 rfl rfl rfl k
    have r7 := d3Dot_eval 7 (-1) 0 (-1) rfl rfl rfl k
    have r8 := d3Dot_eval 8 0 1 1 rfl rfl rfl k
    have r9 := d3Dot_eval 9 0 1 (-1) rfl rfl rfl k
    have r10 := d3Dot_eval 10 0 (-1) 1 rfl rfl rfl k
    have r11 := d3Dot_eval 11 0 (-1) (-1) rfl rfl rfl k
    rw [r0, r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11]
    norm_num
    have h01 :
        Real.cos (k 0 + k 1) + Real.cos (k 0 + -k 1) +
        Real.cos (-k 0 + k 1) + Real.cos (-k 0 + -k 1) = 4 * Real.cos (k 0) * Real.cos (k 1) := by
      simpa [sub_eq_add_neg] using four_cos_pair (k 0) (k 1)
    have h02 :
        Real.cos (k 0 + k 2) + Real.cos (k 0 + -k 2) +
        Real.cos (-k 0 + k 2) + Real.cos (-k 0 + -k 2) = 4 * Real.cos (k 0) * Real.cos (k 2) := by
      simpa [sub_eq_add_neg] using four_cos_pair (k 0) (k 2)
    have h12 :
        Real.cos (k 1 + k 2) + Real.cos (k 1 + -k 2) +
        Real.cos (-k 1 + k 2) + Real.cos (-k 1 + -k 2) = 4 * Real.cos (k 1) * Real.cos (k 2) := by
      simpa [sub_eq_add_neg] using four_cos_pair (k 1) (k 2)
    rw [h01, h02, h12]
    ring
  have hc0l : -1 ≤ Real.cos (k 0) := Real.neg_one_le_cos (k 0)
  have hc0u : Real.cos (k 0) ≤ 1 := Real.cos_le_one (k 0)
  have hc1l : -1 ≤ Real.cos (k 1) := Real.neg_one_le_cos (k 1)
  have hc1u : Real.cos (k 1) ≤ 1 := Real.cos_le_one (k 1)
  have hc2l : -1 ≤ Real.cos (k 2) := Real.neg_one_le_cos (k 2)
  have hc2u : Real.cos (k 2) ≤ 1 := Real.cos_le_one (k 2)
  have hPairHi :
      Real.cos (k 0) * Real.cos (k 1) + Real.cos (k 0) * Real.cos (k 2) +
        Real.cos (k 1) * Real.cos (k 2) ≤ 3 := by
    have h01 : Real.cos (k 0) * Real.cos (k 1) ≤ 1 := by nlinarith
    have h02 : Real.cos (k 0) * Real.cos (k 2) ≤ 1 := by nlinarith
    have h12 : Real.cos (k 1) * Real.cos (k 2) ≤ 1 := by nlinarith
    linarith
  have hPairLo :
      -1 ≤ Real.cos (k 0) * Real.cos (k 1) + Real.cos (k 0) * Real.cos (k 2) +
        Real.cos (k 1) * Real.cos (k 2) := by
    have ap : 0 ≤ 1 + Real.cos (k 0) := by linarith
    have bp : 0 ≤ 1 + Real.cos (k 1) := by linarith
    have cp : 0 ≤ 1 + Real.cos (k 2) := by linarith
    have am : 0 ≤ 1 - Real.cos (k 0) := by linarith
    have bm : 0 ≤ 1 - Real.cos (k 1) := by linarith
    have cm : 0 ≤ 1 - Real.cos (k 2) := by linarith
    have hp : 0 ≤ (1 + Real.cos (k 0)) * (1 + Real.cos (k 1)) * (1 + Real.cos (k 2)) := by
      positivity
    have hm : 0 ≤ (1 - Real.cos (k 0)) * (1 - Real.cos (k 1)) * (1 - Real.cos (k 2)) := by
      positivity
    nlinarith
  rw [hForm]
  exact ⟨rfl, by nlinarith, by nlinarith⟩

/-- Exact closed form and sharp bandwidth `-24 t <= E_D4 <= 8 t` for 4D `D_4` Bloch bands. -/
-- [helper]
theorem blochD4_closed_form_and_bounds (t : ℝ) (ht : 0 ≤ t) (k : Fin 4 → ℝ) :
    blochD4 t k =
      -4 * t * (Real.cos (k 0) * Real.cos (k 1) + Real.cos (k 0) * Real.cos (k 2) +
                Real.cos (k 0) * Real.cos (k 3) + Real.cos (k 1) * Real.cos (k 2) +
                Real.cos (k 1) * Real.cos (k 3) + Real.cos (k 2) * Real.cos (k 3)) ∧
    -24 * t ≤ blochD4 t k ∧ blochD4 t k ≤ 8 * t := by
  have hForm :
      blochD4 t k =
        -4 * t * (Real.cos (k 0) * Real.cos (k 1) + Real.cos (k 0) * Real.cos (k 2) +
                  Real.cos (k 0) * Real.cos (k 3) + Real.cos (k 1) * Real.cos (k 2) +
                  Real.cos (k 1) * Real.cos (k 3) + Real.cos (k 2) * Real.cos (k 3)) := by
    unfold blochD4
    rw [rsbm_sum_fin24]
    have r0 := d4Dot_eval 0 1 1 0 0 rfl rfl rfl rfl k
    have r1 := d4Dot_eval 1 1 (-1) 0 0 rfl rfl rfl rfl k
    have r2 := d4Dot_eval 2 (-1) 1 0 0 rfl rfl rfl rfl k
    have r3 := d4Dot_eval 3 (-1) (-1) 0 0 rfl rfl rfl rfl k
    have r4 := d4Dot_eval 4 1 0 1 0 rfl rfl rfl rfl k
    have r5 := d4Dot_eval 5 1 0 (-1) 0 rfl rfl rfl rfl k
    have r6 := d4Dot_eval 6 (-1) 0 1 0 rfl rfl rfl rfl k
    have r7 := d4Dot_eval 7 (-1) 0 (-1) 0 rfl rfl rfl rfl k
    have r8 := d4Dot_eval 8 1 0 0 1 rfl rfl rfl rfl k
    have r9 := d4Dot_eval 9 1 0 0 (-1) rfl rfl rfl rfl k
    have r10 := d4Dot_eval 10 (-1) 0 0 1 rfl rfl rfl rfl k
    have r11 := d4Dot_eval 11 (-1) 0 0 (-1) rfl rfl rfl rfl k
    have r12 := d4Dot_eval 12 0 1 1 0 rfl rfl rfl rfl k
    have r13 := d4Dot_eval 13 0 1 (-1) 0 rfl rfl rfl rfl k
    have r14 := d4Dot_eval 14 0 (-1) 1 0 rfl rfl rfl rfl k
    have r15 := d4Dot_eval 15 0 (-1) (-1) 0 rfl rfl rfl rfl k
    have r16 := d4Dot_eval 16 0 1 0 1 rfl rfl rfl rfl k
    have r17 := d4Dot_eval 17 0 1 0 (-1) rfl rfl rfl rfl k
    have r18 := d4Dot_eval 18 0 (-1) 0 1 rfl rfl rfl rfl k
    have r19 := d4Dot_eval 19 0 (-1) 0 (-1) rfl rfl rfl rfl k
    have r20 := d4Dot_eval 20 0 0 1 1 rfl rfl rfl rfl k
    have r21 := d4Dot_eval 21 0 0 1 (-1) rfl rfl rfl rfl k
    have r22 := d4Dot_eval 22 0 0 (-1) 1 rfl rfl rfl rfl k
    have r23 := d4Dot_eval 23 0 0 (-1) (-1) rfl rfl rfl rfl k
    rw [r0, r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11,
        r12, r13, r14, r15, r16, r17, r18, r19, r20, r21, r22, r23]
    norm_num
    have h01 :
        Real.cos (k 0 + k 1) + Real.cos (k 0 + -k 1) +
        Real.cos (-k 0 + k 1) + Real.cos (-k 0 + -k 1) = 4 * Real.cos (k 0) * Real.cos (k 1) := by
      simpa [sub_eq_add_neg] using four_cos_pair (k 0) (k 1)
    have h02 :
        Real.cos (k 0 + k 2) + Real.cos (k 0 + -k 2) +
        Real.cos (-k 0 + k 2) + Real.cos (-k 0 + -k 2) = 4 * Real.cos (k 0) * Real.cos (k 2) := by
      simpa [sub_eq_add_neg] using four_cos_pair (k 0) (k 2)
    have h03 :
        Real.cos (k 0 + k 3) + Real.cos (k 0 + -k 3) +
        Real.cos (-k 0 + k 3) + Real.cos (-k 0 + -k 3) = 4 * Real.cos (k 0) * Real.cos (k 3) := by
      simpa [sub_eq_add_neg] using four_cos_pair (k 0) (k 3)
    have h12 :
        Real.cos (k 1 + k 2) + Real.cos (k 1 + -k 2) +
        Real.cos (-k 1 + k 2) + Real.cos (-k 1 + -k 2) = 4 * Real.cos (k 1) * Real.cos (k 2) := by
      simpa [sub_eq_add_neg] using four_cos_pair (k 1) (k 2)
    have h13 :
        Real.cos (k 1 + k 3) + Real.cos (k 1 + -k 3) +
        Real.cos (-k 1 + k 3) + Real.cos (-k 1 + -k 3) = 4 * Real.cos (k 1) * Real.cos (k 3) := by
      simpa [sub_eq_add_neg] using four_cos_pair (k 1) (k 3)
    have h23 :
        Real.cos (k 2 + k 3) + Real.cos (k 2 + -k 3) +
        Real.cos (-k 2 + k 3) + Real.cos (-k 2 + -k 3) = 4 * Real.cos (k 2) * Real.cos (k 3) := by
      simpa [sub_eq_add_neg] using four_cos_pair (k 2) (k 3)
    rw [h01, h02, h03, h12, h13, h23]
    ring
  have hc0l : -1 ≤ Real.cos (k 0) := Real.neg_one_le_cos (k 0)
  have hc0u : Real.cos (k 0) ≤ 1 := Real.cos_le_one (k 0)
  have hc1l : -1 ≤ Real.cos (k 1) := Real.neg_one_le_cos (k 1)
  have hc1u : Real.cos (k 1) ≤ 1 := Real.cos_le_one (k 1)
  have hc2l : -1 ≤ Real.cos (k 2) := Real.neg_one_le_cos (k 2)
  have hc2u : Real.cos (k 2) ≤ 1 := Real.cos_le_one (k 2)
  have hc3l : -1 ≤ Real.cos (k 3) := Real.neg_one_le_cos (k 3)
  have hc3u : Real.cos (k 3) ≤ 1 := Real.cos_le_one (k 3)
  have hSumSq :
      Real.cos (k 0) ^ 2 + Real.cos (k 1) ^ 2 + Real.cos (k 2) ^ 2 + Real.cos (k 3) ^ 2 ≤ 4 := by
    have s0 : Real.cos (k 0) ^ 2 ≤ 1 := by nlinarith
    have s1 : Real.cos (k 1) ^ 2 ≤ 1 := by nlinarith
    have s2 : Real.cos (k 2) ^ 2 ≤ 1 := by nlinarith
    have s3 : Real.cos (k 3) ^ 2 ≤ 1 := by nlinarith
    linarith
  have hPairLo :
      -2 ≤ Real.cos (k 0) * Real.cos (k 1) + Real.cos (k 0) * Real.cos (k 2) +
           Real.cos (k 0) * Real.cos (k 3) + Real.cos (k 1) * Real.cos (k 2) +
           Real.cos (k 1) * Real.cos (k 3) + Real.cos (k 2) * Real.cos (k 3) := by
    have hSq : 0 ≤ (Real.cos (k 0) + Real.cos (k 1) + Real.cos (k 2) + Real.cos (k 3)) ^ 2 :=
      sq_nonneg _
    nlinarith
  have hPairHi :
      Real.cos (k 0) * Real.cos (k 1) + Real.cos (k 0) * Real.cos (k 2) +
      Real.cos (k 0) * Real.cos (k 3) + Real.cos (k 1) * Real.cos (k 2) +
      Real.cos (k 1) * Real.cos (k 3) + Real.cos (k 2) * Real.cos (k 3) ≤ 6 := by
    have p01 : Real.cos (k 0) * Real.cos (k 1) ≤ 1 := by nlinarith
    have p02 : Real.cos (k 0) * Real.cos (k 2) ≤ 1 := by nlinarith
    have p03 : Real.cos (k 0) * Real.cos (k 3) ≤ 1 := by nlinarith
    have p12 : Real.cos (k 1) * Real.cos (k 2) ≤ 1 := by nlinarith
    have p13 : Real.cos (k 1) * Real.cos (k 3) ≤ 1 := by nlinarith
    have p23 : Real.cos (k 2) * Real.cos (k 3) ≤ 1 := by nlinarith
    linarith
  rw [hForm]
  exact ⟨rfl, by nlinarith, by nlinarith⟩

/-- Headline Theorem 2 (`thm_rsbm_d3_d4_bloch_band_and_peierls_gap`):
    Exact tight-binding Bloch band bounds for 3D `{4,3,4}` (`[-6t, 6t]`), 3D `D_3` (`[-12t, 4t]`),
    and 4D `D_4` (`[-24t, 8t]`, using `Vibe.Base.D4.root24`), together with the exact Peierls / SSH
    dimerized band dispersion `E_pm(k) = +- sqrt(t_1^2 + t_2^2 + 2 t_1 t_2 cos k)`, proving exact
    insulating band gap `Delta E = 2 |t_1 - t_2| > 0` for `t_1 != t_2`, metallic closure `Delta E = 0`
    at `t_1 = t_2`, and topological edge zero-mode normalizability `|t_1 / t_2| < 1` iff `t_1 < t_2`. -/
theorem thm_rsbm_d3_d4_bloch_band_and_peierls_gap :
    (∀ t : ℝ, 0 ≤ t → ∀ k : Fin 3 → ℝ,
      |blochCubic3D t k| ≤ 6 * t ∧ -12 * t ≤ blochD3 t k ∧ blochD3 t k ≤ 4 * t) ∧
    (∀ t : ℝ, 0 ≤ t → ∀ k : Fin 4 → ℝ,
      -24 * t ≤ blochD4 t k ∧ blochD4 t k ≤ 8 * t) ∧
    (∀ t1 t2 k : ℝ, 0 ≤ t1 → 0 ≤ t2 →
      sshBandSq t1 t2 k = (t1 - t2) ^ 2 + 2 * t1 * t2 * (1 + Real.cos k) ∧
      (t1 - t2) ^ 2 ≤ sshBandSq t1 t2 k ∧
      |t1 - t2| ≤ sshBandUpper t1 t2 k ∧
      sshBandUpper t1 t2 Real.pi - sshBandLower t1 t2 Real.pi = 2 * |t1 - t2| ∧
      sshBandUpper t1 t2 0 - sshBandLower t1 t2 0 = 2 * (t1 + t2)) ∧
    (∀ t1 t2 : ℝ, 0 ≤ t1 → 0 ≤ t2 →
      (t1 ≠ t2 → 0 < sshBandUpper t1 t2 Real.pi - sshBandLower t1 t2 Real.pi) ∧
      (t1 = t2 → sshBandUpper t1 t2 Real.pi - sshBandLower t1 t2 Real.pi = 0)) ∧
    (∀ t1 t2 : ℝ, 0 ≤ t1 → 0 < t2 → (|t1 / t2| < 1 ↔ t1 < t2)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro t ht k
    have hc0l : -1 ≤ Real.cos (k 0) := Real.neg_one_le_cos (k 0)
    have hc0u : Real.cos (k 0) ≤ 1 := Real.cos_le_one (k 0)
    have hc1l : -1 ≤ Real.cos (k 1) := Real.neg_one_le_cos (k 1)
    have hc1u : Real.cos (k 1) ≤ 1 := Real.cos_le_one (k 1)
    have hc2l : -1 ≤ Real.cos (k 2) := Real.neg_one_le_cos (k 2)
    have hc2u : Real.cos (k 2) ≤ 1 := Real.cos_le_one (k 2)
    have hCub : |blochCubic3D t k| ≤ 6 * t := by
      unfold blochCubic3D
      rw [abs_le]
      exact ⟨by nlinarith, by nlinarith⟩
    have hD3 := blochD3_closed_form_and_bounds t ht k
    exact ⟨hCub, hD3.2.1, hD3.2.2⟩
  · intro t ht k
    have hD4 := blochD4_closed_form_and_bounds t ht k
    exact ⟨hD4.2.1, hD4.2.2⟩
  · intro t1 t2 k ht1 ht2
    have hId : sshBandSq t1 t2 k = (t1 - t2) ^ 2 + 2 * t1 * t2 * (1 + Real.cos k) := by
      unfold sshBandSq; ring
    have hCos : 0 ≤ 1 + Real.cos k := by linarith [Real.neg_one_le_cos k]
    have hTerm : 0 ≤ 2 * t1 * t2 * (1 + Real.cos k) := by positivity
    have hGe : (t1 - t2) ^ 2 ≤ sshBandSq t1 t2 k := by
      rw [hId]; linarith
    have hUpGe : |t1 - t2| ≤ sshBandUpper t1 t2 k := by
      unfold sshBandUpper
      calc
        |t1 - t2| = Real.sqrt ((t1 - t2) ^ 2) := (Real.sqrt_sq_eq_abs (t1 - t2)).symm
        _ ≤ Real.sqrt (sshBandSq t1 t2 k) := Real.sqrt_le_sqrt hGe
    have hPi : sshBandUpper t1 t2 Real.pi - sshBandLower t1 t2 Real.pi = 2 * |t1 - t2| := by
      unfold sshBandUpper sshBandLower sshBandSq
      rw [Real.cos_pi]
      have hEq : t1 ^ 2 + t2 ^ 2 + 2 * t1 * t2 * (-1) = (t1 - t2) ^ 2 := by ring
      rw [hEq, Real.sqrt_sq_eq_abs]
      ring
    have hZero : sshBandUpper t1 t2 0 - sshBandLower t1 t2 0 = 2 * (t1 + t2) := by
      unfold sshBandUpper sshBandLower sshBandSq
      rw [Real.cos_zero]
      have hEq : t1 ^ 2 + t2 ^ 2 + 2 * t1 * t2 * 1 = (t1 + t2) ^ 2 := by ring
      rw [hEq, Real.sqrt_sq (by linarith)]
      ring
    exact ⟨hId, hGe, hUpGe, hPi, hZero⟩
  · intro t1 t2 ht1 ht2
    have hPi : sshBandUpper t1 t2 Real.pi - sshBandLower t1 t2 Real.pi = 2 * |t1 - t2| := by
      unfold sshBandUpper sshBandLower sshBandSq
      rw [Real.cos_pi]
      have hEq : t1 ^ 2 + t2 ^ 2 + 2 * t1 * t2 * (-1) = (t1 - t2) ^ 2 := by ring
      rw [hEq, Real.sqrt_sq_eq_abs]
      ring
    refine ⟨fun hNe => ?_, fun hEq => ?_⟩
    · rw [hPi]
      have hPos : 0 < |t1 - t2| := abs_pos.mpr (sub_ne_zero.mpr hNe)
      linarith
    · rw [hPi, hEq, sub_self, abs_zero, mul_zero]
  · intro t1 t2 ht1 ht2
    rw [abs_of_nonneg (div_nonneg ht1 (le_of_lt ht2)), div_lt_one ht2]

/-! ## Section 3: Heisenberg FM/AFM Magnon Dispersion & Mermin-Wagner Dimensional Separation -/

/-- 1D Heisenberg ferromagnet magnon dispersion `omega_FM(J, S, k) = 2 J S (1 - cos k)`. -/
noncomputable def omegaFM1 (J S k : ℝ) : ℝ :=
  2 * J * S * (1 - Real.cos k)

/-- 1D Neel antiferromagnet Bogoliubov magnon dispersion `omega_AFM(J, S, k) = 2 J S |sin k|`. -/
noncomputable def omegaAFM1 (J S k : ℝ) : ℝ :=
  2 * J * S * |Real.sin k|

/-- 3D `{4,3,4}` Heisenberg ferromagnet magnon dispersion. -/
noncomputable def omegaFM3 (J S : ℝ) (k : Fin 3 → ℝ) : ℝ :=
  2 * J * S * ((1 - Real.cos (k 0)) + (1 - Real.cos (k 1)) + (1 - Real.cos (k 2)))

/-- 4D `D_4` Heisenberg ferromagnet magnon dispersion directly from `Vibe.Base.D4.root24`. -/
noncomputable def omegaFMD4 (J S : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  J * S * ∑ r : Fin 24, (1 - Real.cos (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ))

/-- Dyadic-shell discrete thermal magnon fluctuation integral `I_d(N) = sum_{m < N} (2^(-(d-2)))^m`
    capturing the exact IR scaling of `int d^d k / k^2` across `d = 1, 2, 3, 4`. -/
noncomputable def merminWagnerDyadic (d N : ℕ) : ℝ :=
  match d with
  | 1 => ∑ m ∈ Finset.range N, (2 : ℝ) ^ m
  | 2 => ∑ _m ∈ Finset.range N, (1 : ℝ)
  | 3 => ∑ m ∈ Finset.range N, ((1 / 2 : ℝ) ^ m)
  | _ => ∑ m ∈ Finset.range N, ((1 / 4 : ℝ) ^ m)

private theorem geom_sum_two (N : ℕ) :
    (∑ m ∈ Finset.range N, (2 : ℝ) ^ m) = (2 : ℝ) ^ N - 1 := by
  induction N with
  | zero => simp
  | succ n ih =>
    rw [Finset.sum_range_succ, ih]
    ring

private theorem geom_sum_half (N : ℕ) :
    (∑ m ∈ Finset.range N, ((1 / 2 : ℝ) ^ m)) = 2 - 2 * ((1 / 2 : ℝ) ^ N) := by
  induction N with
  | zero => simp
  | succ n ih =>
    rw [Finset.sum_range_succ, ih]
    ring

private theorem geom_sum_quarter (N : ℕ) :
    (∑ m ∈ Finset.range N, ((1 / 4 : ℝ) ^ m)) = (4 / 3 : ℝ) * (1 - ((1 / 4 : ℝ) ^ N)) := by
  induction N with
  | zero => simp
  | succ n ih =>
    rw [Finset.sum_range_succ, ih]
    ring

/-- Headline Theorem 3 (`thm_rsbm_heisenberg_fm_afm_magnon_dispersion`):
    Exact Heisenberg FM quadratic dispersion `omega_FM(k) = 4 J S sin^2(k / 2) <= J S k^2` vs
    Neel AFM Bogoliubov linear dispersion `omega_AFM(k) = sqrt((2 J S)^2 - (2 J S cos k)^2) = 2 J S |sin k|`,
    exact ratio identity `omega_FM(k) * |cos(k / 2)| = |sin(k / 2)| * omega_AFM(k)`, exact
    non-negativity on 3D `{4,3,4}` and 4D `D_4`, and exact algebraic Mermin-Wagner IR divergence
    in `d = 1` (`2^N - 1`) and `d = 2` (`N`) versus uniform convergence in `d = 3` (`< 2`) and
    `d = 4` (`< 4 / 3`). -/
theorem thm_rsbm_heisenberg_fm_afm_magnon_dispersion :
    (∀ J S k : ℝ, 0 ≤ J → 0 ≤ S →
      0 ≤ omegaFM1 J S k ∧
      omegaFM1 J S k = 4 * J * S * Real.sin (k / 2) ^ 2 ∧
      omegaFM1 J S k ≤ J * S * k ^ 2 ∧
      Real.sqrt ((2 * J * S) ^ 2 - (2 * J * S * Real.cos k) ^ 2) = omegaAFM1 J S k ∧
      omegaFM1 J S k * |Real.cos (k / 2)| = |Real.sin (k / 2)| * omegaAFM1 J S k) ∧
    (∀ J S : ℝ, 0 ≤ J → 0 ≤ S →
      (∀ k : Fin 3 → ℝ, 0 ≤ omegaFM3 J S k) ∧
      (∀ k : Fin 4 → ℝ, 0 ≤ omegaFMD4 J S k)) ∧
    (∀ N : ℕ,
      merminWagnerDyadic 1 N = (2 : ℝ) ^ N - 1 ∧
      merminWagnerDyadic 2 N = (N : ℝ) ∧
      merminWagnerDyadic 3 N = 2 - 2 * ((1 / 2 : ℝ) ^ N) ∧
      merminWagnerDyadic 3 N < 2 ∧
      merminWagnerDyadic 4 N = (4 / 3 : ℝ) * (1 - ((1 / 4 : ℝ) ^ N)) ∧
      merminWagnerDyadic 4 N < 4 / 3) := by
  refine ⟨?_, ?_, ?_⟩
  · intro J S k hJ hS
    have hHalf : 1 - Real.cos k = 2 * Real.sin (k / 2) ^ 2 := by
      have hk : k = 2 * (k / 2) := by ring
      have hCos2 : Real.cos k = Real.cos (k / 2) ^ 2 - Real.sin (k / 2) ^ 2 := by
        conv_lhs => rw [hk, Real.cos_two_mul']
      have hPyth : Real.sin (k / 2) ^ 2 + Real.cos (k / 2) ^ 2 = 1 := Real.sin_sq_add_cos_sq (k / 2)
      linarith
    have hFmEq : omegaFM1 J S k = 4 * J * S * Real.sin (k / 2) ^ 2 := by
      unfold omegaFM1
      rw [hHalf]
      ring
    have hFmGe : 0 ≤ omegaFM1 J S k := by
      rw [hFmEq]
      positivity
    have hSinLe : |Real.sin (k / 2)| ≤ |k / 2| := Real.abs_sin_le_abs
    have hSinSqLe : Real.sin (k / 2) ^ 2 ≤ (k / 2) ^ 2 := by
      have h1 : |Real.sin (k / 2)| ^ 2 ≤ |k / 2| ^ 2 :=
        sq_le_sq.mpr (by rw [abs_abs, abs_abs]; exact hSinLe)
      rwa [sq_abs, sq_abs] at h1
    have hFmQuad : omegaFM1 J S k ≤ J * S * k ^ 2 := by
      rw [hFmEq]
      have hJS : 0 ≤ J * S := mul_nonneg hJ hS
      nlinarith
    have hAfm :
        Real.sqrt ((2 * J * S) ^ 2 - (2 * J * S * Real.cos k) ^ 2) = omegaAFM1 J S k := by
      unfold omegaAFM1
      have hTrig : Real.sin k ^ 2 + Real.cos k ^ 2 = 1 := Real.sin_sq_add_cos_sq k
      have hFactor :
          (2 * J * S) ^ 2 - (2 * J * S * Real.cos k) ^ 2 = (2 * J * S * |Real.sin k|) ^ 2 := by
        have hAbs : |Real.sin k| ^ 2 = Real.sin k ^ 2 := sq_abs (Real.sin k)
        nlinarith [hTrig, hAbs]
      rw [hFactor, Real.sqrt_sq (by positivity)]
    have hRatio :
        omegaFM1 J S k * |Real.cos (k / 2)| = |Real.sin (k / 2)| * omegaAFM1 J S k := by
      rw [hFmEq]
      unfold omegaAFM1
      have hk : k = 2 * (k / 2) := by ring
      have hSin2 : Real.sin k = 2 * Real.sin (k / 2) * Real.cos (k / 2) := by
        conv_lhs => rw [hk, Real.sin_two_mul]
      rw [hSin2, abs_mul, abs_mul, abs_of_pos (by norm_num : (0 : ℝ) < 2)]
      have hSq : Real.sin (k / 2) ^ 2 = |Real.sin (k / 2)| * |Real.sin (k / 2)| := by
        rw [← sq, sq_abs]
      rw [hSq]
      ring
    exact ⟨hFmGe, hFmEq, hFmQuad, hAfm, hRatio⟩
  · intro J S hJ hS
    refine ⟨fun k => ?_, fun k => ?_⟩
    · unfold omegaFM3
      have c0 : Real.cos (k 0) ≤ 1 := Real.cos_le_one (k 0)
      have c1 : Real.cos (k 1) ≤ 1 := Real.cos_le_one (k 1)
      have c2 : Real.cos (k 2) ≤ 1 := Real.cos_le_one (k 2)
      have hJS : 0 ≤ J * S := mul_nonneg hJ hS
      nlinarith
    · unfold omegaFMD4
      have hJS : 0 ≤ J * S := mul_nonneg hJ hS
      have hSum : 0 ≤ ∑ r : Fin 24, (1 - Real.cos (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ)) := by
        refine Finset.sum_nonneg fun r _ => ?_
        linarith [Real.cos_le_one (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ)]
      exact mul_nonneg hJS hSum
  · intro N
    have h1 : merminWagnerDyadic 1 N = (2 : ℝ) ^ N - 1 := geom_sum_two N
    have h2 : merminWagnerDyadic 2 N = (N : ℝ) := by
      unfold merminWagnerDyadic
      simp
    have h3 : merminWagnerDyadic 3 N = 2 - 2 * ((1 / 2 : ℝ) ^ N) := geom_sum_half N
    have h3Lt : merminWagnerDyadic 3 N < 2 := by
      rw [h3]
      have hPos : (0 : ℝ) < (1 / 2 : ℝ) ^ N := by positivity
      linarith
    have h4 : merminWagnerDyadic 4 N = (4 / 3 : ℝ) * (1 - ((1 / 4 : ℝ) ^ N)) := geom_sum_quarter N
    have h4Lt : merminWagnerDyadic 4 N < 4 / 3 := by
      rw [h4]
      have hPos : (0 : ℝ) < (1 / 4 : ℝ) ^ N := by positivity
      linarith
    exact ⟨h1, h2, h3, h3Lt, h4, h4Lt⟩

/-! ## Section 4: Effective Nuclear Binding Peak, Fusion & Bohr-Wheeler Fissility (Tier-C) -/

/-- Explicit Tier-C scope tag (`3` = effective liquid-drop semi-empirical model on top of `Q_8`/`SU(2)`
    nucleon isospin, NOT claimed as an ab-initio lattice QCD derivation of `Fe-56`). -/
def nuclearLiquidDropScopeTier : ℕ := 3

/-- Smooth Bethe-Weizsacker binding energy per nucleon `b(r) = B / A` in nuclear radius `r = A^(1/3) > 0`
    at charge fraction `f = Z / A`. -/
noncomputable def bindingPerNucleonRadius (aV aS aC aA f r : ℝ) : ℝ :=
  aV - aS / r - aC * f ^ 2 * r ^ 2 - aA * (1 - 2 * f) ^ 2

/-- Quadrupole deformation energy change `Delta E(eps) = (2/5) E_S (1 - x) eps^2` where
    `x = E_C / (2 E_S)` is the Bohr-Wheeler fissility parameter. -/
noncomputable def bohrWheelerQuadrupoleDelta (E_S E_C eps : ℝ) : ℝ :=
  (2 / 5 : ℝ) * E_S * eps ^ 2 - (1 / 5 : ℝ) * E_C * eps ^ 2

/-- Bohr-Wheeler fissility parameter `x(A, Z) = (Z^2 / A) / (2 a_S / a_C)`. -/
noncomputable def fissilityParam (aS aC Z A : ℝ) : ℝ :=
  (Z ^ 2 / A) / (2 * aS / aC)

/-- Headline Theorem 4 (`thm_rsbm_weizsacker_binding_peak_and_fissility_threshold`):
    Explicit Tier-C effective nuclear liquid-drop theorem: proves the exact global-maximum
    factorization `b(r_*) - b(r) = a_C f^2 (r - r_*)^2 (r + 2 r_*) / r >= 0` at
    `a_S = 2 a_C f^2 r_*^3`, proves strict exothermic light fusion (`0 < r_1 < r_2 <= r_*`) and
    heavy fission (`r_* <= r_1 < r_2`), proves the Coulomb-off negative control (`a_C = 0` gives
    strictly increasing `b(r)` with no peak and endothermic fission), and proves the exact
    Bohr-Wheeler quadrupole stability boundary `x < 1` vs instability `x > 1` with `Fe-56` and
    `U-235` subcritical and `(Z=120, A=280)` supercritical at standard liquid-drop parameters. -/
theorem thm_rsbm_weizsacker_binding_peak_and_fissility_threshold :
    nuclearLiquidDropScopeTier = 3 ∧
    (∀ aV aS aC aA f r_star r : ℝ,
      0 < aC → 0 < f → 0 < r_star → 0 < r →
      aS = 2 * aC * f ^ 2 * r_star ^ 3 →
      bindingPerNucleonRadius aV aS aC aA f r_star -
        bindingPerNucleonRadius aV aS aC aA f r =
          aC * f ^ 2 * (r - r_star) ^ 2 * (r + 2 * r_star) / r ∧
      bindingPerNucleonRadius aV aS aC aA f r ≤
        bindingPerNucleonRadius aV aS aC aA f r_star) ∧
    (∀ aV aS aC aA f r_star r1 r2 : ℝ,
      0 < aC → 0 < f → 0 < r_star →
      aS = 2 * aC * f ^ 2 * r_star ^ 3 →
      (0 < r1 → r1 < r2 → r2 ≤ r_star →
        bindingPerNucleonRadius aV aS aC aA f r1 <
          bindingPerNucleonRadius aV aS aC aA f r2) ∧
      (r_star ≤ r1 → r1 < r2 →
        bindingPerNucleonRadius aV aS aC aA f r2 <
          bindingPerNucleonRadius aV aS aC aA f r1)) ∧
    (∀ aV aS aA f r1 r2 : ℝ,
      0 < aS → 0 < r1 → r1 < r2 →
      bindingPerNucleonRadius aV aS 0 aA f r1 <
        bindingPerNucleonRadius aV aS 0 aA f r2) ∧
    (∀ E_S E_C eps : ℝ, 0 < E_S → eps ≠ 0 →
      bohrWheelerQuadrupoleDelta E_S E_C eps =
        (2 / 5 : ℝ) * E_S * (1 - E_C / (2 * E_S)) * eps ^ 2 ∧
      (E_C / (2 * E_S) < 1 → 0 < bohrWheelerQuadrupoleDelta E_S E_C eps) ∧
      (1 < E_C / (2 * E_S) → bohrWheelerQuadrupoleDelta E_S E_C eps < 0)) ∧
    (let aS : ℝ := 178 / 10
     let aC : ℝ := 711 / 1000
     50 < 2 * aS / aC ∧ 2 * aS / aC < 51 ∧
     fissilityParam aS aC 26 56 < 1 / 4 ∧
     7 / 10 < fissilityParam aS aC 92 235 ∧ fissilityParam aS aC 92 235 < 3 / 4 ∧
     1 < fissilityParam aS aC 120 280) := by
  refine ⟨rfl, ?_, ?_, ?_, ?_, ?_⟩
  · intro aV aS aC aA f r_star r haC hf hrS hr hPeak
    have hDiff :
        bindingPerNucleonRadius aV aS aC aA f r_star -
          bindingPerNucleonRadius aV aS aC aA f r =
            aC * f ^ 2 * (r - r_star) ^ 2 * (r + 2 * r_star) / r := by
      unfold bindingPerNucleonRadius
      rw [hPeak]
      have hrS_ne : r_star ≠ 0 := ne_of_gt hrS
      have hr_ne : r ≠ 0 := ne_of_gt hr
      field_simp [hrS_ne, hr_ne]
      ring
    have hNonneg : 0 ≤ aC * f ^ 2 * (r - r_star) ^ 2 * (r + 2 * r_star) / r := by
      positivity
    exact ⟨hDiff, by linarith⟩
  · intro aV aS aC aA f r_star r1 r2 haC hf hrS hPeak
    refine ⟨fun hr1 h12 h2S => ?_, fun hS1 h12 => ?_⟩
    · have hr2 : 0 < r2 := lt_trans hr1 h12
      have hDiff :
          bindingPerNucleonRadius aV aS aC aA f r2 -
            bindingPerNucleonRadius aV aS aC aA f r1 =
              aC * f ^ 2 * (r2 - r1) * (2 * r_star ^ 3 - r1 * r2 * (r1 + r2)) / (r1 * r2) := by
        unfold bindingPerNucleonRadius
        rw [hPeak]
        have h1ne : r1 ≠ 0 := ne_of_gt hr1
        have h2ne : r2 ≠ 0 := ne_of_gt hr2
        field_simp [h1ne, h2ne]
        ring
      have hProd : r1 * r2 * (r1 + r2) < 2 * r_star ^ 3 := by
        have h1ltS : r1 < r_star := lt_of_lt_of_le h12 h2S
        have h12_sq : r1 * r2 < r_star ^ 2 := by nlinarith
        have hSum : r1 + r2 < 2 * r_star := by linarith
        nlinarith
      have hPos :
          0 < aC * f ^ 2 * (r2 - r1) * (2 * r_star ^ 3 - r1 * r2 * (r1 + r2)) / (r1 * r2) := by
        have hGap : 0 < r2 - r1 := by linarith
        have hCub : 0 < 2 * r_star ^ 3 - r1 * r2 * (r1 + r2) := by linarith
        positivity
      linarith
    · have hr1 : 0 < r1 := lt_of_lt_of_le hrS hS1
      have hr2 : 0 < r2 := lt_trans hr1 h12
      have hDiff :
          bindingPerNucleonRadius aV aS aC aA f r1 -
            bindingPerNucleonRadius aV aS aC aA f r2 =
              aC * f ^ 2 * (r2 - r1) * (r1 * r2 * (r1 + r2) - 2 * r_star ^ 3) / (r1 * r2) := by
        unfold bindingPerNucleonRadius
        rw [hPeak]
        have h1ne : r1 ≠ 0 := ne_of_gt hr1
        have h2ne : r2 ≠ 0 := ne_of_gt hr2
        field_simp [h1ne, h2ne]
        ring
      have hProd : 2 * r_star ^ 3 < r1 * r2 * (r1 + r2) := by
        have hSlt2 : r_star < r2 := lt_of_le_of_lt hS1 h12
        have h12_sq : r_star ^ 2 < r1 * r2 := by nlinarith
        have hSum : 2 * r_star < r1 + r2 := by linarith
        nlinarith
      have hPos :
          0 < aC * f ^ 2 * (r2 - r1) * (r1 * r2 * (r1 + r2) - 2 * r_star ^ 3) / (r1 * r2) := by
        have hGap : 0 < r2 - r1 := by linarith
        have hCub : 0 < r1 * r2 * (r1 + r2) - 2 * r_star ^ 3 := by linarith
        positivity
      linarith
  · intro aV aS aA f r1 r2 haS hr1 h12
    have hr2 : 0 < r2 := lt_trans hr1 h12
    unfold bindingPerNucleonRadius
    have hInv : aS / r2 < aS / r1 := by
      have h1ne : r1 ≠ 0 := ne_of_gt hr1
      have h2ne : r2 ≠ 0 := ne_of_gt hr2
      have hDiff : aS / r1 - aS / r2 = aS * (r2 - r1) / (r1 * r2) := by
        field_simp [h1ne, h2ne]
      have hPos : 0 < aS * (r2 - r1) / (r1 * r2) := by
        have hGap : 0 < r2 - r1 := by linarith
        positivity
      linarith
    linarith
  · intro E_S E_C eps hES hEps
    have hES_ne : E_S ≠ 0 := ne_of_gt hES
    have hForm :
        bohrWheelerQuadrupoleDelta E_S E_C eps =
          (2 / 5 : ℝ) * E_S * (1 - E_C / (2 * E_S)) * eps ^ 2 := by
      unfold bohrWheelerQuadrupoleDelta
      field_simp [hES_ne]
    have hEpsSq : 0 < eps ^ 2 := sq_pos_of_ne_zero hEps
    refine ⟨hForm, fun hLt => ?_, fun hGt => ?_⟩
    · rw [hForm]
      have h1 : 0 < 1 - E_C / (2 * E_S) := by linarith
      positivity
    · rw [hForm]
      have h1 : 1 - E_C / (2 * E_S) < 0 := by linarith
      have hFac : 0 < (2 / 5 : ℝ) * E_S * eps ^ 2 := by positivity
      nlinarith
  · unfold fissilityParam
    norm_num

end RelativisticSpinOrbitBandsMagnetismD4
end Vibe
