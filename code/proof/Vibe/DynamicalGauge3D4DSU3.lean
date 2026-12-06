import Vibe.Base.Q8
import Vibe.Base.LinearAlgebra
import Vibe.Base.MathlibBridges
import Vibe.Algebra
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Basic.Complex.Basic
import Mathlib.Basic.Complex.BigOperators
import Mathlib.Data.Finset.Basic
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.ConjTranspose
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.LinearAlgebra.UnitaryGroup
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 3D and 4D Non-Abelian `SU(2)` and `SU(3)` Dynamical Quantum-Link QCA

Scope: Exact 3D cube non-Abelian Bianchi and Gauss identities, 4D 5-cell spin-network dimensions, SU(3) Gell-Mann algebra and rishon baryon singlets, and Delta(27) Eisenstein plaquette QCA unitarity.
Does not prove: Continuum 4D SU(3) Yang-Mills scaling or escape from finite-subgroup freezing without infinite-dimensional continuous gauge links.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module establishing six machine-checked
headline theorems extending dynamical non-Abelian quantum-link gauge algebra to 3D closed cubes,
4D 5-cell spin networks, full `SU(3)` Gell-Mann and rishon color-singlet algebra, native
Eisenstein `Δ(27) < SU(3)` plaquette gauge dynamics, and the Tier-C continuum `L^2(SU(3))`
boundary:

1. **`Vibe.DynamicalGauge3D4DSU3.thm_g34_3d_cube_nonabelian_bianchi_and_gauss`**:
   On the 3D closed cube `Q_3` (`8` vertices, `12` edges, `6` square faces, `b_1 = 5`) over
   `Q_8 < SU(2)` (`Vibe.Base.Q8` and `Vibe.Base.MathlibBridges.q8Mat_mem_specialUnitaryGroup`),
   proves exact local gauge invariance of all `6` square face Wilson traces under arbitrary vertex
   gauge transforms `g : Fin 8 → Fin 8`, the exact 3D path-ordered non-Abelian lattice Bianchi
   identity `B_0 B_1 B_2 B_3 B_4 B_5 = I_2` for every link assignment `U : Fin 12 → Fin 8`,
   plus broken-face and non-Abelian face mis-ordering (`B_0 B_2 B_1 B_3 B_4 B_5 ≠ I_2`)
   negative controls.
2. **`Vibe.DynamicalGauge3D4DSU3.thm_g34_4d_five_cell_spin_network_dimension`**:
   On the 4D 5-cell `K_5` (`5` vertices, `10` edges, `10` triangular faces, `b_1 = 6`, every
   vertex 4-valent), proves exact local `Q_8` gauge invariance of all `10` triangular plaquettes
   (`Vibe.Base.Q8.plaq3_trace_inv`), exact 4-valent `SU(2)` singlet intertwiner multiplicity `2`
   via two explicit orthogonal linearly independent `SL(2, ℂ)`-invariant singlet tensors (versus
   multiplicity `≤ 1` at 3-valent vertices), and exact `j ∈ {0, 1/2}` physical gauge-invariant
   spin-network Hilbert dimension `140` (`1*2^5 + 10*2^2 + 15*2^1 + 38*2^0 = 140`, summed over
   all `2^10 = 1024` edge assignments), contrasted against the 3D cube `Q_3` (`32 = 2^5`, summed
   over all `2^12 = 4096` edge assignments).
3. **`Vibe.DynamicalGauge3D4DSU3.thm_g34_su3_gell_mann_algebra_and_casimir`**:
   Constructs the 8 exact `3 x 3` complex Gell-Mann generators `T^a = λ^a / 2` (`a : Fin 8`) and
   proves Hermiticity `(T^a)ᴴ = T^a`, tracelessness `Tr(T^a) = 0`, Killing normalization
   `Tr(T^a T^b) = (1/2) δ_{ab}`, full `su(3)` Lie-algebra closure
   `[T^a, T^b] = ∑ c, (i f_{abc}) T^c` together with explicit `[T_0, T_1] = i T_2`,
   `[T_3, T_4] = (i/2)(T_2 + √3 T_7)`, and `[T_5, T_6] = (i/2)(-T_2 + √3 T_7)`, and the exact
   fundamental quadratic Casimir `∑ a, T^a * T^a = (4/3) • I_3`.
4. **`Vibe.DynamicalGauge3D4DSU3.thm_g34_su3_rishon_link_and_baryon_singlet`**:
   Constructs the exact `SU(3)` quantum-link rishon generators `L^a = T^a ⊗ I_3`, anti-fundamental
   `3bar` generators `-(T^a)ᵀ` and `L̄^a = (-(T^a)ᵀ) ⊗ I_3`, right generators `R^a = I_3 ⊗ T^a`,
   unitary link swap `P_swap` on `Fin 3 × Fin 3`, and the 10-state single-link Fock lifts
   `L̄_fock^a`, `R_fock^a`, and rishon bilinear `U_{αβ}`: proves `[L^a, R^b] = [L̄^a, R^b] = 0`,
   `P_swap * L^a * P_swapᴴ = R^a`, `3bar` `su(3)` Lie-algebra closure, quadratic Casimirs
   `∑ L^a L^a = ∑ L̄^a L̄^a = ∑ R^a R^a = (4/3) • I`, exact quantum-link bilinear covariance
   `[L̄_fock^a, U_{αβ}] = -∑ γ, T^a_{αγ} • U_{γβ}` and `[R_fock^a, U_{αβ}] = +∑ γ, T^a_{γβ} • U_{αγ}`,
   exact `SU(3)` meson `ψᴴ U χ` local gauge invariance, and exact 3-quark antisymmetric baryon
   singlet invariance `ε(g v_1, g v_2, g v_3) = det(g) * ε(v_1, v_2, v_3)` (`= ε(v_1, v_2, v_3)`
   whenever `det g = 1`), contrasted against a `det = -1` negative control.
5. **`Vibe.DynamicalGauge3D4DSU3.thm_g34_delta27_su3_eisenstein_plaquette_qca`**:
   Realizes the 27-element non-Abelian subgroup `Δ(27) = ⟨X, Z, ω I_3⟩ < SU(3)` natively over
   `Vibe.Algebra.Eis` (`ℤ[ω]`) mapped into `Matrix (Fin 3) (Fin 3) ℂ`: proves exact group
   homomorphism closure, unitarity `(U g)ᴴ * U g = 1`, unit determinant `det(U g) = 1`, membership
   `U g ∈ Matrix.specialUnitaryGroup (Fin 3) ℂ` for all `g : Fin 27`, genuine non-Abelianness
   `U(X) * U(Z) = ω • (U(Z) * U(X))` and `U(X) * U(Z) ≠ U(Z) * U(X)`, exact triangular and
   square `Δ(27)` Wilson plaquette trace invariance under local `Δ(27)` vertex gauge transforms,
   and a broken-gauge negative control (`Tr ≠ 3`).
6. **`Vibe.DynamicalGauge3D4DSU3.thm_g34_tier_c_continuum_su3_boundary`**:
   Proves unboundedness of the `SU(3)` Peter-Weyl quadratic Casimir
   `C_2(p, q) = (p^2 + q^2 + p q + 3 p + 3 q) / 3` (`∀ M : ℝ, ∃ p : ℕ, M < C_2(p, 0)`), exact
   Burnside decomposition `27 = 9 * 1^2 + 2 * 3^2` for `Δ(27)` with divisor bound ruling out all
   irreps of dimension `> 3`, and sharp separation of `0`-link bare `U`, finite `Q_8` and `Δ(27)`
   quantum links, and infinite-dimensional continuum `L^2(SU(3))` 4D Yang-Mills.

Zero placeholders, zero custom axioms, zero kernel-bypass tactics, zero warnings.
-/

set_option autoImplicit false

namespace Vibe
namespace DynamicalGauge3D4DSU3

open scoped Matrix

/-! ## Section 1: 3D Closed Cube `Q_3` Non-Abelian `Q_8 < SU(2)` Bianchi Identity and Gauss Covariance -/

/-- Source vertex of each of the 12 oriented edges of the 3D cube `Q_3`
    (vertex `v = x + 2 y + 4 z` in `Fin 8`). -/
def g34CubeSrc (e : Fin 12) : Fin 8 :=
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

/-- Target vertex of each of the 12 oriented edges of the 3D cube `Q_3`. -/
def g34CubeDst (e : Fin 12) : Fin 8 :=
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

/-- Local `Q_8` gauge transformation of link matrix `L e` on edge `e : u → v`. -/
noncomputable def g34CubeGaugeLink (g : Fin 8 → Fin 8)
    (L : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ) (e : Fin 12) : Matrix (Fin 2) (Fin 2) ℂ :=
  Vibe.Base.Q8.mat (g (g34CubeSrc e)) * L e * (Vibe.Base.Q8.mat (g (g34CubeDst e)))ᴴ

/-- Outward-oriented square face Wilson holonomies of the 3D closed cube `Q_3`
    (`0 = bot, 1 = right, 2 = front, 3 = top, 4 = left, 5 = back`). -/
noncomputable def g34CubeFace (L : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 6) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  match f.val with
  | 0 => L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * (L ⟨1, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ
  | 1 => L ⟨1, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ
  | 2 => L ⟨0, by decide⟩ * L ⟨5, by decide⟩ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ
  | 3 => L ⟨8, by decide⟩ * L ⟨9, by decide⟩ * (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ
  | 4 => L ⟨4, by decide⟩ * L ⟨11, by decide⟩ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ
  | _ => L ⟨6, by decide⟩ * L ⟨10, by decide⟩ * (L ⟨7, by decide⟩)ᴴ * (L ⟨2, by decide⟩)ᴴ

/-- Parallel-transported square face holonomies of `Q_3`, all based at vertex `0`. -/
noncomputable def g34CubeBasedFace (L : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 6) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  match f.val with
  | 0 => g34CubeFace L ⟨0, by decide⟩
  | 1 => L ⟨0, by decide⟩ * g34CubeFace L ⟨1, by decide⟩ * (L ⟨0, by decide⟩)ᴴ
  | 2 => g34CubeFace L ⟨2, by decide⟩
  | 3 => L ⟨4, by decide⟩ * g34CubeFace L ⟨3, by decide⟩ * (L ⟨4, by decide⟩)ᴴ
  | 4 => g34CubeFace L ⟨4, by decide⟩
  | _ => L ⟨3, by decide⟩ * g34CubeFace L ⟨5, by decide⟩ * (L ⟨3, by decide⟩)ᴴ

/-- Lift of a `Q_8` edge assignment `U : Fin 12 → Fin 8` into `SU(2)` link matrices. -/
noncomputable def g34CubeMatLinks (U : Fin 12 → Fin 8) (e : Fin 12) : Matrix (Fin 2) (Fin 2) ℂ :=
  Vibe.Base.Q8.mat (U e)

/-- Broken-face negative-control link assignment (`U(e2) = +i`, all other 11 links `+1`). -/
def g34CubeBrokenCtrlLinks (e : Fin 12) : Fin 8 :=
  if e.val = 2 then ⟨2, by decide⟩ else ⟨0, by decide⟩

/-- Non-Abelian `Q_8` mis-ordering negative-control link assignment (`e7 = +i, e8 = +j, e10 = +k`,
    all other 9 links `+1`), where all 6 faces satisfy Bianchi in canonical order (`= +I_2`) while
    swapping faces `B_1` and `B_2` yields `-I_2 ≠ +I_2`. -/
def g34CubeNonAbelianCtrlLinks (e : Fin 12) : Fin 8 :=
  match e.val with
  | 7 => ⟨2, by decide⟩
  | 8 => ⟨4, by decide⟩
  | 10 => ⟨6, by decide⟩
  | _ => ⟨0, by decide⟩

private theorem g34_q8_gauge_rev (gu gv : Fin 8) (M : Matrix (Fin 2) (Fin 2) ℂ) :
    (Vibe.Base.Q8.mat gu * M * (Vibe.Base.Q8.mat gv)ᴴ)ᴴ =
      Vibe.Base.Q8.mat gv * Mᴴ * (Vibe.Base.Q8.mat gu)ᴴ := by
  rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose,
    Matrix.mul_assoc]

private theorem g34_q8_mat_two_ne_one :
    Vibe.Base.Q8.mat ⟨2, by decide⟩ ≠ (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  intro hEq
  have hIm := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => (M 0 0).im) hEq
  have hInt : Vibe.Base.Q8.matInt ⟨2, by decide⟩ 0 0 = (0, 1) := rfl
  simp only [Vibe.Base.Q8.mat, Matrix.of_apply, hInt, Vibe.Base.Q8.gToC, Matrix.one_apply_eq] at hIm
  simp at hIm

private theorem g34_q8_mat_one_ne_one :
    Vibe.Base.Q8.mat ⟨1, by decide⟩ ≠ (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  intro hEq
  have hRe := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => (M 0 0).re) hEq
  have hInt : Vibe.Base.Q8.matInt ⟨1, by decide⟩ 0 0 = (-1, 0) := rfl
  simp only [Vibe.Base.Q8.mat, Matrix.of_apply, hInt, Vibe.Base.Q8.gToC, Matrix.one_apply_eq,
    Int.cast_neg, Int.cast_one, Int.cast_zero, zero_mul, add_zero,
    Complex.neg_re, Complex.one_re] at hRe
  norm_num at hRe

private theorem g34_cube_bianchi_q8 (U : Fin 12 → Fin 8) :
    let L := g34CubeMatLinks U
    g34CubeBasedFace L ⟨0, by decide⟩ *
    g34CubeBasedFace L ⟨1, by decide⟩ *
    g34CubeBasedFace L ⟨2, by decide⟩ *
    g34CubeBasedFace L ⟨3, by decide⟩ *
    g34CubeBasedFace L ⟨4, by decide⟩ *
    g34CubeBasedFace L ⟨5, by decide⟩ = 1 := by
  intro L
  have hL : ∀ e : Fin 12, (L e)ᴴ * L e = 1 := fun e => Vibe.Base.Q8.mat_unit_left (U e)
  have hR : ∀ e : Fin 12, L e * (L e)ᴴ = 1 := fun e => Vibe.Base.Q8.mat_unit_right (U e)
  have h01 :
      g34CubeBasedFace L ⟨0, by decide⟩ * g34CubeBasedFace L ⟨1, by decide⟩ =
        L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ := by
    simp only [g34CubeBasedFace, g34CubeFace]
    calc L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * (L ⟨1, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ *
          (L ⟨0, by decide⟩ * (L ⟨1, by decide⟩ * L ⟨7, by decide⟩ *
            (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ) * (L ⟨0, by decide⟩)ᴴ)
        = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * (L ⟨1, by decide⟩)ᴴ *
          ((L ⟨0, by decide⟩)ᴴ * L ⟨0, by decide⟩) * L ⟨1, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ := by
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * ((L ⟨1, by decide⟩)ᴴ * L ⟨1, by decide⟩) *
          L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ := by
            rw [hL ⟨0, by decide⟩, Matrix.mul_one]
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ := by
            rw [hL ⟨1, by decide⟩, Matrix.mul_one]
  have h012 :
      g34CubeBasedFace L ⟨0, by decide⟩ * g34CubeBasedFace L ⟨1, by decide⟩ *
      g34CubeBasedFace L ⟨2, by decide⟩ =
        L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        (L ⟨9, by decide⟩)ᴴ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
    rw [h01]
    simp only [g34CubeBasedFace, g34CubeFace]
    calc L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ *
          (L ⟨0, by decide⟩ * L ⟨5, by decide⟩ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ)
        = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ *
          (L ⟨5, by decide⟩)ᴴ * ((L ⟨0, by decide⟩)ᴴ * L ⟨0, by decide⟩) * L ⟨5, by decide⟩ *
          (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ *
          ((L ⟨5, by decide⟩)ᴴ * L ⟨5, by decide⟩) * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            rw [hL ⟨0, by decide⟩, Matrix.mul_one]
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨9, by decide⟩)ᴴ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            rw [hL ⟨5, by decide⟩, Matrix.mul_one]
  have h0123 :
      g34CubeBasedFace L ⟨0, by decide⟩ * g34CubeBasedFace L ⟨1, by decide⟩ *
      g34CubeBasedFace L ⟨2, by decide⟩ * g34CubeBasedFace L ⟨3, by decide⟩ =
        L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
    rw [h012]
    simp only [g34CubeBasedFace, g34CubeFace]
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
            rw [hL ⟨4, by decide⟩, Matrix.mul_one]
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          ((L ⟨9, by decide⟩)ᴴ * L ⟨9, by decide⟩) *
          (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            rw [hL ⟨8, by decide⟩, Matrix.mul_one]
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ := by
            rw [hL ⟨9, by decide⟩, Matrix.mul_one]
  have h01234 :
      g34CubeBasedFace L ⟨0, by decide⟩ * g34CubeBasedFace L ⟨1, by decide⟩ *
      g34CubeBasedFace L ⟨2, by decide⟩ * g34CubeBasedFace L ⟨3, by decide⟩ *
      g34CubeBasedFace L ⟨4, by decide⟩ =
        L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        (L ⟨10, by decide⟩)ᴴ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
    rw [h0123]
    simp only [g34CubeBasedFace, g34CubeFace]
    calc L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ *
          (L ⟨4, by decide⟩ * L ⟨11, by decide⟩ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ)
        = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨10, by decide⟩)ᴴ *
          (L ⟨11, by decide⟩)ᴴ * ((L ⟨4, by decide⟩)ᴴ * L ⟨4, by decide⟩) * L ⟨11, by decide⟩ *
          (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨10, by decide⟩)ᴴ *
          ((L ⟨11, by decide⟩)ᴴ * L ⟨11, by decide⟩) * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
            rw [hL ⟨4, by decide⟩, Matrix.mul_one]
            simp only [Matrix.mul_assoc]
      _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
          (L ⟨10, by decide⟩)ᴴ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
            rw [hL ⟨11, by decide⟩, Matrix.mul_one]
  rw [h01234]
  simp only [g34CubeBasedFace, g34CubeFace]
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
          rw [hL ⟨3, by decide⟩, Matrix.mul_one]
          simp only [Matrix.mul_assoc]
    _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * L ⟨7, by decide⟩ *
        ((L ⟨10, by decide⟩)ᴴ * L ⟨10, by decide⟩) *
        (L ⟨7, by decide⟩)ᴴ * (L ⟨2, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
          rw [hL ⟨6, by decide⟩, Matrix.mul_one]
          simp only [Matrix.mul_assoc]
    _ = L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * (L ⟨7, by decide⟩ * (L ⟨7, by decide⟩)ᴴ) *
        (L ⟨2, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ := by
          rw [hL ⟨10, by decide⟩, Matrix.mul_one]
          simp only [Matrix.mul_assoc]
    _ = L ⟨3, by decide⟩ * (L ⟨2, by decide⟩ * (L ⟨2, by decide⟩)ᴴ) * (L ⟨3, by decide⟩)ᴴ := by
          rw [hR ⟨7, by decide⟩, Matrix.mul_one]
          simp only [Matrix.mul_assoc]
    _ = L ⟨3, by decide⟩ * (L ⟨3, by decide⟩)ᴴ := by
          rw [hR ⟨2, by decide⟩, Matrix.mul_one]
    _ = 1 := hR ⟨3, by decide⟩

/-- Headline Theorem 1 (3D Closed Cube `Q_3` Non-Abelian `Q_8 < SU(2)` Bianchi Identity and Local
    Gauss Covariance):
    1. Every `Q_8` link variable lies in Mathlib's `Matrix.specialUnitaryGroup (Fin 2) ℂ`, and the
       3D cube satisfies Euler characteristic `8 - 12 + 6 = 2` and 1-skeleton cycle rank
       `b_1 = 12 - 8 + 1 = 5`.
    2. For ALL vertex gauge transforms `g : Fin 8 → Fin 8`, ALL `12` `2 x 2` complex link matrices
       `L`, and ALL `6` square faces `f : Fin 6`, the Wilson plaquette trace is strictly invariant:
       `Tr(W_f(g · L)) = Tr(W_f(L))`.
    3. Exact 3D path-ordered non-Abelian lattice Bianchi identity: for EVERY `Q_8` link assignment
       `U : Fin 12 → Fin 8`, the ordered product of all 6 parallel-transported square face
       holonomies equals `1 : Matrix (Fin 2) (Fin 2) ℂ`.
    4. Negative controls: omitting the 6th face or inserting a non-identity `Q_8` holonomy defect
       on `g34CubeBrokenCtrlLinks` yields a product `≠ 1`, and swapping faces `B_1, B_2` on the
       non-commuting `Q_8` link configuration `g34CubeNonAbelianCtrlLinks` (`+i, +j, +k`) breaks
       the Bianchi identity (`B_0 B_2 B_1 B_3 B_4 B_5 = -I_2 ≠ +I_2`) even with all 6 faces present. -/
theorem thm_g34_3d_cube_nonabelian_bianchi_and_gauss :
    ((8 : ℤ) - 12 + 6 = 2 ∧ (12 : ℕ) - 8 + 1 = 5 ∧
      ∀ (U : Fin 12 → Fin 8) (e : Fin 12),
        g34CubeMatLinks U e ∈ Matrix.specialUnitaryGroup (Fin 2) ℂ) ∧
    (∀ (g : Fin 8 → Fin 8) (L : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 6),
      Matrix.trace (g34CubeFace (g34CubeGaugeLink g L) f) = Matrix.trace (g34CubeFace L f)) ∧
    (∀ U : Fin 12 → Fin 8,
      let L := g34CubeMatLinks U
      g34CubeBasedFace L ⟨0, by decide⟩ *
      g34CubeBasedFace L ⟨1, by decide⟩ *
      g34CubeBasedFace L ⟨2, by decide⟩ *
      g34CubeBasedFace L ⟨3, by decide⟩ *
      g34CubeBasedFace L ⟨4, by decide⟩ *
      g34CubeBasedFace L ⟨5, by decide⟩ = 1) ∧
    (let Lc := g34CubeMatLinks g34CubeBrokenCtrlLinks
     let Ln := g34CubeMatLinks g34CubeNonAbelianCtrlLinks
     g34CubeBasedFace Lc ⟨0, by decide⟩ *
     g34CubeBasedFace Lc ⟨1, by decide⟩ *
     g34CubeBasedFace Lc ⟨2, by decide⟩ *
     g34CubeBasedFace Lc ⟨3, by decide⟩ *
     g34CubeBasedFace Lc ⟨4, by decide⟩ ≠ 1 ∧
     g34CubeBasedFace Lc ⟨0, by decide⟩ *
     g34CubeBasedFace Lc ⟨1, by decide⟩ *
     g34CubeBasedFace Lc ⟨2, by decide⟩ *
     g34CubeBasedFace Lc ⟨3, by decide⟩ *
     g34CubeBasedFace Lc ⟨4, by decide⟩ *
     (Vibe.Base.Q8.mat ⟨2, by decide⟩ * g34CubeBasedFace Lc ⟨5, by decide⟩) ≠ 1 ∧
     g34CubeBasedFace Ln ⟨0, by decide⟩ *
     g34CubeBasedFace Ln ⟨2, by decide⟩ *
     g34CubeBasedFace Ln ⟨1, by decide⟩ *
     g34CubeBasedFace Ln ⟨3, by decide⟩ *
     g34CubeBasedFace Ln ⟨4, by decide⟩ *
     g34CubeBasedFace Ln ⟨5, by decide⟩ ≠ 1) := by
  have hFaceInv :
      ∀ (g : Fin 8 → Fin 8) (L : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 6),
        Matrix.trace (g34CubeFace (g34CubeGaugeLink g L) f) = Matrix.trace (g34CubeFace L f) := by
    intro g L f
    fin_cases f
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨3, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨2, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨2, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨1, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ)ᴴ *
           (Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨0, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨1, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨3, by decide⟩ * L ⟨2, by decide⟩ * (L ⟨1, by decide⟩)ᴴ * (L ⟨0, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev, g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨0, by decide⟩) (g ⟨2, by decide⟩)
        (g ⟨3, by decide⟩) (g ⟨1, by decide⟩) _ _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨1, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨3, by decide⟩) * L ⟨7, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨7, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨5, by decide⟩) * L ⟨9, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨7, by decide⟩))ᴴ)ᴴ *
           (Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨5, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨5, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨1, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨9, by decide⟩)ᴴ * (L ⟨5, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev, g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨1, by decide⟩) (g ⟨3, by decide⟩)
        (g ⟨7, by decide⟩) (g ⟨5, by decide⟩) _ _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨0, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨1, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨5, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨5, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨4, by decide⟩) * L ⟨8, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨5, by decide⟩))ᴴ)ᴴ *
           (Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨4, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨0, by decide⟩ * L ⟨5, by decide⟩ * (L ⟨8, by decide⟩)ᴴ * (L ⟨4, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev, g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨0, by decide⟩) (g ⟨1, by decide⟩)
        (g ⟨5, by decide⟩) (g ⟨4, by decide⟩) _ _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨4, by decide⟩) * L ⟨8, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨5, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨5, by decide⟩) * L ⟨9, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨7, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨6, by decide⟩) * L ⟨10, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨7, by decide⟩))ᴴ)ᴴ *
           (Vibe.Base.Q8.mat (g ⟨4, by decide⟩) * L ⟨11, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨6, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨8, by decide⟩ * L ⟨9, by decide⟩ * (L ⟨10, by decide⟩)ᴴ * (L ⟨11, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev, g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨4, by decide⟩) (g ⟨5, by decide⟩)
        (g ⟨7, by decide⟩) (g ⟨6, by decide⟩) _ _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨4, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨4, by decide⟩) * L ⟨11, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨6, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨6, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨6, by decide⟩))ᴴ)ᴴ *
           (Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨3, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨2, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨4, by decide⟩ * L ⟨11, by decide⟩ * (L ⟨6, by decide⟩)ᴴ * (L ⟨3, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev, g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨0, by decide⟩) (g ⟨4, by decide⟩)
        (g ⟨6, by decide⟩) (g ⟨2, by decide⟩) _ _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨6, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨6, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨6, by decide⟩) * L ⟨10, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨7, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨3, by decide⟩) * L ⟨7, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨7, by decide⟩))ᴴ)ᴴ *
           (Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨2, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨6, by decide⟩ * L ⟨10, by decide⟩ * (L ⟨7, by decide⟩)ᴴ * (L ⟨2, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev, g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq4_trace_inv (g ⟨2, by decide⟩) (g ⟨6, by decide⟩)
        (g ⟨7, by decide⟩) (g ⟨3, by decide⟩) _ _ _ _
  have hCtrlEval :
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨0, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨1, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨2, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨3, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨4, by decide⟩ =
        Vibe.Base.Q8.mat ⟨2, by decide⟩ := by
    have hE0 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨0, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE1 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨1, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE2 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨2, by decide⟩ =
        Vibe.Base.Q8.mat ⟨2, by decide⟩ := rfl
    have hE3 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨3, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE4 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨4, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE5 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨5, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE6 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨6, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE7 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨7, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE8 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨8, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE9 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨9, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE10 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨10, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE11 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨11, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    simp only [g34CubeBasedFace, g34CubeFace, hE0, hE1, hE2, hE3, hE4, hE5, hE6, hE7, hE8, hE9,
      hE10, hE11, Matrix.conjTranspose_one, Matrix.mul_one, Matrix.one_mul]
  have hCtrlFace5 :
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨5, by decide⟩ =
        (Vibe.Base.Q8.mat ⟨2, by decide⟩)ᴴ := by
    have hE2 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨2, by decide⟩ =
        Vibe.Base.Q8.mat ⟨2, by decide⟩ := rfl
    have hE3 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨3, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE6 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨6, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE7 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨7, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE10 : g34CubeMatLinks g34CubeBrokenCtrlLinks ⟨10, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    simp only [g34CubeBasedFace, g34CubeFace, hE2, hE3, hE6, hE7, hE10, Matrix.conjTranspose_one,
      Matrix.mul_one, Matrix.one_mul]
  have hDefect :
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨0, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨1, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨2, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨3, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨4, by decide⟩ *
      (Vibe.Base.Q8.mat ⟨2, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨5, by decide⟩) ≠ 1 := by
    have hEq :
        g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨0, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨1, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨2, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨3, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨4, by decide⟩ *
        (Vibe.Base.Q8.mat ⟨2, by decide⟩ *
          g34CubeBasedFace (g34CubeMatLinks g34CubeBrokenCtrlLinks) ⟨5, by decide⟩) =
        Vibe.Base.Q8.mat ⟨2, by decide⟩ := by
      rw [hCtrlEval, hCtrlFace5, Vibe.Base.Q8.mat_unit_right ⟨2, by decide⟩, Matrix.mul_one]
    rw [hEq]
    exact g34_q8_mat_two_ne_one
  have hMisorder :
      g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨0, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨2, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨1, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨3, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨4, by decide⟩ *
      g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨5, by decide⟩ ≠ 1 := by
    have hE0 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨0, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE1 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨1, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE2 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨2, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE3 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨3, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE4 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨4, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE5 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨5, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE6 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨6, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE7 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨7, by decide⟩ =
        Vibe.Base.Q8.mat ⟨2, by decide⟩ := rfl
    have hE8 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨8, by decide⟩ =
        Vibe.Base.Q8.mat ⟨4, by decide⟩ := rfl
    have hE9 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨9, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hE10 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨10, by decide⟩ =
        Vibe.Base.Q8.mat ⟨6, by decide⟩ := rfl
    have hE11 : g34CubeMatLinks g34CubeNonAbelianCtrlLinks ⟨11, by decide⟩ = 1 := Vibe.Base.Q8.mat_zero
    have hB0 : g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨0, by decide⟩ = 1 := by
      simp only [g34CubeBasedFace, g34CubeFace, hE0, hE1, hE2, hE3, Matrix.conjTranspose_one,
        Matrix.mul_one]
    have hB1 : g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨1, by decide⟩ =
        Vibe.Base.Q8.mat ⟨2, by decide⟩ := by
      simp only [g34CubeBasedFace, g34CubeFace, hE0, hE1, hE5, hE7, hE9, Matrix.conjTranspose_one,
        Matrix.mul_one, Matrix.one_mul]
    have hB2 : g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨2, by decide⟩ =
        Vibe.Base.Q8.mat ⟨5, by decide⟩ := by
      simp only [g34CubeBasedFace, g34CubeFace, hE0, hE4, hE5, hE8, Matrix.conjTranspose_one,
        Matrix.mul_one, Matrix.one_mul]
      rw [Vibe.Base.Q8.mat_conjTranspose]
      rfl
    have hB3 : g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨3, by decide⟩ =
        Vibe.Base.Q8.mat ⟨3, by decide⟩ := by
      simp only [g34CubeBasedFace, g34CubeFace, hE4, hE8, hE9, hE10, hE11, Matrix.conjTranspose_one,
        Matrix.mul_one, Matrix.one_mul]
      rw [Vibe.Base.Q8.mat_conjTranspose, ← Vibe.Base.Q8.mat_mul]
      have hM : Vibe.Base.Q8.mul ⟨4, by decide⟩ (Vibe.Base.Q8.inv ⟨6, by decide⟩) = ⟨3, by decide⟩ := by
        decide
      rw [hM]
    have hB4 : g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨4, by decide⟩ = 1 := by
      simp only [g34CubeBasedFace, g34CubeFace, hE3, hE4, hE6, hE11, Matrix.conjTranspose_one,
        Matrix.mul_one]
    have hB5 : g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨5, by decide⟩ =
        Vibe.Base.Q8.mat ⟨5, by decide⟩ := by
      simp only [g34CubeBasedFace, g34CubeFace, hE2, hE3, hE6, hE7, hE10, Matrix.conjTranspose_one,
        Matrix.mul_one, Matrix.one_mul]
      rw [Vibe.Base.Q8.mat_conjTranspose, ← Vibe.Base.Q8.mat_mul]
      have hM : Vibe.Base.Q8.mul ⟨6, by decide⟩ (Vibe.Base.Q8.inv ⟨2, by decide⟩) = ⟨5, by decide⟩ := by
        decide
      rw [hM]
    have hProdEq :
        g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨0, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨2, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨1, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨3, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨4, by decide⟩ *
        g34CubeBasedFace (g34CubeMatLinks g34CubeNonAbelianCtrlLinks) ⟨5, by decide⟩ =
        Vibe.Base.Q8.mat ⟨1, by decide⟩ := by
      rw [hB0, hB2, hB1, hB3, hB4, hB5, Matrix.one_mul, Matrix.mul_one,
        ← Vibe.Base.Q8.mat_mul, ← Vibe.Base.Q8.mat_mul, ← Vibe.Base.Q8.mat_mul]
      have hM : Vibe.Base.Q8.mul
          (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul ⟨5, by decide⟩ ⟨2, by decide⟩) ⟨3, by decide⟩)
          ⟨5, by decide⟩ = ⟨1, by decide⟩ := by
        decide
      rw [hM]
    rw [hProdEq]
    exact g34_q8_mat_one_ne_one
  refine ⟨⟨by decide, by decide, fun U e =>
      Vibe.Base.MathlibBridges.q8Mat_mem_specialUnitaryGroup (U e)⟩,
    hFaceInv, g34_cube_bianchi_q8, ?_, hDefect, hMisorder⟩
  rw [hCtrlEval]
  exact g34_q8_mat_two_ne_one

/-! ## Section 2: 4D 5-Cell `K_5` Plaquette Covariance, 4-Valent Intertwiners & Exact Spin-Network Dimension -/

/-- Source vertex of each of the 10 edges `(u < v)` of the 4D 5-cell `K_5`. -/
def g34K5Src (e : Fin 10) : Fin 5 :=
  match e.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨0, by decide⟩
  | 2 => ⟨0, by decide⟩
  | 3 => ⟨0, by decide⟩
  | 4 => ⟨1, by decide⟩
  | 5 => ⟨1, by decide⟩
  | 6 => ⟨1, by decide⟩
  | 7 => ⟨2, by decide⟩
  | 8 => ⟨2, by decide⟩
  | _ => ⟨3, by decide⟩

/-- Target vertex of each of the 10 edges `(u < v)` of the 4D 5-cell `K_5`. -/
def g34K5Dst (e : Fin 10) : Fin 5 :=
  match e.val with
  | 0 => ⟨1, by decide⟩
  | 1 => ⟨2, by decide⟩
  | 2 => ⟨3, by decide⟩
  | 3 => ⟨4, by decide⟩
  | 4 => ⟨2, by decide⟩
  | 5 => ⟨3, by decide⟩
  | 6 => ⟨4, by decide⟩
  | 7 => ⟨3, by decide⟩
  | 8 => ⟨4, by decide⟩
  | _ => ⟨4, by decide⟩

/-- Local `Q_8` vertex gauge transform of a link matrix on `K_5`. -/
noncomputable def g34K5GaugeLink (g : Fin 5 → Fin 8)
    (L : Fin 10 → Matrix (Fin 2) (Fin 2) ℂ) (e : Fin 10) : Matrix (Fin 2) (Fin 2) ℂ :=
  Vibe.Base.Q8.mat (g (g34K5Src e)) * L e * (Vibe.Base.Q8.mat (g (g34K5Dst e)))ᴴ

/-- All 10 triangular plaquette Wilson loops `U_{uv} U_{vw} U_{uw}ᴴ` of `K_5`. -/
noncomputable def g34K5Plaq (L : Fin 10 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 10) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  match f.val with
  | 0 => L ⟨0, by decide⟩ * L ⟨4, by decide⟩ * (L ⟨1, by decide⟩)ᴴ
  | 1 => L ⟨0, by decide⟩ * L ⟨5, by decide⟩ * (L ⟨2, by decide⟩)ᴴ
  | 2 => L ⟨0, by decide⟩ * L ⟨6, by decide⟩ * (L ⟨3, by decide⟩)ᴴ
  | 3 => L ⟨1, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨2, by decide⟩)ᴴ
  | 4 => L ⟨1, by decide⟩ * L ⟨8, by decide⟩ * (L ⟨3, by decide⟩)ᴴ
  | 5 => L ⟨2, by decide⟩ * L ⟨9, by decide⟩ * (L ⟨3, by decide⟩)ᴴ
  | 6 => L ⟨4, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨5, by decide⟩)ᴴ
  | 7 => L ⟨4, by decide⟩ * L ⟨8, by decide⟩ * (L ⟨6, by decide⟩)ᴴ
  | 8 => L ⟨5, by decide⟩ * L ⟨9, by decide⟩ * (L ⟨6, by decide⟩)ᴴ
  | _ => L ⟨7, by decide⟩ * L ⟨9, by decide⟩ * (L ⟨8, by decide⟩)ᴴ

/-- Canonical `2 x 2` antisymmetric `SL(2, ℂ)` singlet tensor `ε_{ab}`. -/
def g34Eps2 (a b : Fin 2) : ℂ :=
  match a.val, b.val with
  | 0, 1 => 1
  | 1, 0 => -1
  | _, _ => 0

/-- First 4-valent `SU(2)` singlet intertwiner `ι_0(a, b, c, d) = ε_{ab} ε_{cd}`
    (`(1/2 ⊗ 1/2 → 0) ⊗ (1/2 ⊗ 1/2 → 0) → 0`). -/
def g34Intertwiner0 (a b c d : Fin 2) : ℂ :=
  g34Eps2 a b * g34Eps2 c d

/-- Second 4-valent `SU(2)` singlet intertwiner `ι_1(a, b, c, d) = 2 ε_{ad} ε_{bc} + ε_{ab} ε_{cd}`
    (orthogonal `(1/2 ⊗ 1/2 → 1) ⊗ (1/2 ⊗ 1/2 → 1) → 0` channel). -/
def g34Intertwiner1 (a b c d : Fin 2) : ℂ :=
  2 * (g34Eps2 a d * g34Eps2 b c) + g34Eps2 a b * g34Eps2 c d

/-- Diagonal `GL(2, ℂ)` tensor action on a 4-valent spin-1/2 vertex tensor `T`. -/
noncomputable def g34Act4 (g : Matrix (Fin 2) (Fin 2) ℂ)
    (T : Fin 2 → Fin 2 → Fin 2 → Fin 2 → ℂ) (a b c d : Fin 2) : ℂ :=
  ∑ a' : Fin 2, ∑ b' : Fin 2, ∑ c' : Fin 2, ∑ d' : Fin 2,
    g a a' * g b b' * g c c' * g d d' * T a' b' c' d'

private theorem g34_eps2_sl2_inv (g : Matrix (Fin 2) (Fin 2) ℂ) (a b : Fin 2) :
    ∑ a' : Fin 2, ∑ b' : Fin 2, g a a' * g b b' * g34Eps2 a' b' = g.det * g34Eps2 a b := by
  rw [Matrix.det_fin_two]
  fin_cases a <;> fin_cases b <;> simp [Fin.sum_univ_two, g34Eps2] <;> ring

private theorem g34_act4_epsPair_ab_cd (g : Matrix (Fin 2) (Fin 2) ℂ) (a b c d : Fin 2) :
    g34Act4 g (fun a' b' c' d' => g34Eps2 a' b' * g34Eps2 c' d') a b c d =
      g.det ^ 2 * (g34Eps2 a b * g34Eps2 c d) := by
  unfold g34Act4
  have hFactor :
      (∑ a' : Fin 2, ∑ b' : Fin 2, ∑ c' : Fin 2, ∑ d' : Fin 2,
        g a a' * g b b' * g c c' * g d d' * (g34Eps2 a' b' * g34Eps2 c' d')) =
      (∑ a' : Fin 2, ∑ b' : Fin 2, g a a' * g b b' * g34Eps2 a' b') *
      (∑ c' : Fin 2, ∑ d' : Fin 2, g c c' * g d d' * g34Eps2 c' d') := by
    simp only [Fin.sum_univ_two]
    ring
  rw [hFactor, g34_eps2_sl2_inv g a b, g34_eps2_sl2_inv g c d]
  ring

private theorem g34_act4_epsPair_ad_bc (g : Matrix (Fin 2) (Fin 2) ℂ) (a b c d : Fin 2) :
    g34Act4 g (fun a' b' c' d' => g34Eps2 a' d' * g34Eps2 b' c') a b c d =
      g.det ^ 2 * (g34Eps2 a d * g34Eps2 b c) := by
  unfold g34Act4
  have hFactor :
      (∑ a' : Fin 2, ∑ b' : Fin 2, ∑ c' : Fin 2, ∑ d' : Fin 2,
        g a a' * g b b' * g c c' * g d d' * (g34Eps2 a' d' * g34Eps2 b' c')) =
      (∑ a' : Fin 2, ∑ d' : Fin 2, g a a' * g d d' * g34Eps2 a' d') *
      (∑ b' : Fin 2, ∑ c' : Fin 2, g b b' * g c c' * g34Eps2 b' c') := by
    simp only [Fin.sum_univ_two]
    ring
  rw [hFactor, g34_eps2_sl2_inv g a d, g34_eps2_sl2_inv g b c]
  ring

/-- `SU(2)` singlet intertwiner multiplicity at a vertex with `d` incident `j = 1/2` edges
    (`d = 0 → 1`, `d = 2 → 1`, `d = 4 → 2`, odd `d → 0`). -/
def g34IntertwinerDim (d : ℕ) : ℕ :=
  match d with
  | 0 => 1
  | 2 => 1
  | 4 => 2
  | _ => 0

private def g34BoolNat (b : Bool) : ℕ :=
  if b then 1 else 0

/-- Incident `j = 1/2` degree at vertex `v` of `K_5` for spin assignment `s : Fin 10 → Bool`. -/
def g34K5Deg (s : Fin 10 → Bool) (v : Fin 5) : ℕ :=
  match v.val with
  | 0 => g34BoolNat (s ⟨0, by decide⟩) + g34BoolNat (s ⟨1, by decide⟩) +
         g34BoolNat (s ⟨2, by decide⟩) + g34BoolNat (s ⟨3, by decide⟩)
  | 1 => g34BoolNat (s ⟨0, by decide⟩) + g34BoolNat (s ⟨4, by decide⟩) +
         g34BoolNat (s ⟨5, by decide⟩) + g34BoolNat (s ⟨6, by decide⟩)
  | 2 => g34BoolNat (s ⟨1, by decide⟩) + g34BoolNat (s ⟨4, by decide⟩) +
         g34BoolNat (s ⟨7, by decide⟩) + g34BoolNat (s ⟨8, by decide⟩)
  | 3 => g34BoolNat (s ⟨2, by decide⟩) + g34BoolNat (s ⟨5, by decide⟩) +
         g34BoolNat (s ⟨7, by decide⟩) + g34BoolNat (s ⟨9, by decide⟩)
  | _ => g34BoolNat (s ⟨3, by decide⟩) + g34BoolNat (s ⟨6, by decide⟩) +
         g34BoolNat (s ⟨8, by decide⟩) + g34BoolNat (s ⟨9, by decide⟩)

/-- Exact spin-network basis dimension contributed by spin assignment `s` on `K_5`. -/
def g34K5SpinWeight (s : Fin 10 → Bool) : ℕ :=
  g34IntertwinerDim (g34K5Deg s ⟨0, by decide⟩) *
  g34IntertwinerDim (g34K5Deg s ⟨1, by decide⟩) *
  g34IntertwinerDim (g34K5Deg s ⟨2, by decide⟩) *
  g34IntertwinerDim (g34K5Deg s ⟨3, by decide⟩) *
  g34IntertwinerDim (g34K5Deg s ⟨4, by decide⟩)

/-- Indicator `1` if `s` is an even-degree subgraph of `K_5` with exactly `k4` degree-4 vertices. -/
def g34K5StratumInd (k4 : ℕ) (s : Fin 10 → Bool) : ℕ :=
  let d0 := g34K5Deg s ⟨0, by decide⟩
  let d1 := g34K5Deg s ⟨1, by decide⟩
  let d2 := g34K5Deg s ⟨2, by decide⟩
  let d3 := g34K5Deg s ⟨3, by decide⟩
  let d4 := g34K5Deg s ⟨4, by decide⟩
  if d0 % 2 == 0 && d1 % 2 == 0 && d2 % 2 == 0 && d3 % 2 == 0 && d4 % 2 == 0 then
    let c4 := (if d0 == 4 then 1 else 0) + (if d1 == 4 then 1 else 0) +
              (if d2 == 4 then 1 else 0) + (if d3 == 4 then 1 else 0) +
              (if d4 == 4 then 1 else 0)
    if c4 == k4 then 1 else 0
  else 0

/-- Incident `j = 1/2` degree at vertex `v` of the 3D cube `Q_3` for `s : Fin 12 → Bool`. -/
def g34Q3Deg (s : Fin 12 → Bool) (v : Fin 8) : ℕ :=
  match v.val with
  | 0 => g34BoolNat (s ⟨0, by decide⟩) + g34BoolNat (s ⟨3, by decide⟩) + g34BoolNat (s ⟨4, by decide⟩)
  | 1 => g34BoolNat (s ⟨0, by decide⟩) + g34BoolNat (s ⟨1, by decide⟩) + g34BoolNat (s ⟨5, by decide⟩)
  | 2 => g34BoolNat (s ⟨2, by decide⟩) + g34BoolNat (s ⟨3, by decide⟩) + g34BoolNat (s ⟨6, by decide⟩)
  | 3 => g34BoolNat (s ⟨1, by decide⟩) + g34BoolNat (s ⟨2, by decide⟩) + g34BoolNat (s ⟨7, by decide⟩)
  | 4 => g34BoolNat (s ⟨4, by decide⟩) + g34BoolNat (s ⟨8, by decide⟩) + g34BoolNat (s ⟨11, by decide⟩)
  | 5 => g34BoolNat (s ⟨5, by decide⟩) + g34BoolNat (s ⟨8, by decide⟩) + g34BoolNat (s ⟨9, by decide⟩)
  | 6 => g34BoolNat (s ⟨6, by decide⟩) + g34BoolNat (s ⟨10, by decide⟩) + g34BoolNat (s ⟨11, by decide⟩)
  | _ => g34BoolNat (s ⟨7, by decide⟩) + g34BoolNat (s ⟨9, by decide⟩) + g34BoolNat (s ⟨10, by decide⟩)

/-- Exact spin-network basis dimension contributed by spin assignment `s` on `Q_3`. -/
def g34Q3SpinWeight (s : Fin 12 → Bool) : ℕ :=
  g34IntertwinerDim (g34Q3Deg s ⟨0, by decide⟩) *
  g34IntertwinerDim (g34Q3Deg s ⟨1, by decide⟩) *
  g34IntertwinerDim (g34Q3Deg s ⟨2, by decide⟩) *
  g34IntertwinerDim (g34Q3Deg s ⟨3, by decide⟩) *
  g34IntertwinerDim (g34Q3Deg s ⟨4, by decide⟩) *
  g34IntertwinerDim (g34Q3Deg s ⟨5, by decide⟩) *
  g34IntertwinerDim (g34Q3Deg s ⟨6, by decide⟩) *
  g34IntertwinerDim (g34Q3Deg s ⟨7, by decide⟩)

private def g34FinBoolSuccEquiv (n : ℕ) : Bool × (Fin n → Bool) ≃ (Fin (n + 1) → Bool) where
  toFun := fun ⟨b, y⟩ => Fin.cons b y
  invFun := fun x => (x 0, fun i => x i.succ)
  left_inv := fun ⟨_, _⟩ => by
    ext
    · rfl
    · simp [Fin.cons]
  right_inv := fun x => by
    funext i
    refine Fin.cases ?_ ?_ i
    · rfl
    · intro _; rfl

private theorem g34_sum_finBool_succ {n : ℕ} (f : (Fin (n + 1) → Bool) → ℕ) :
    (∑ x : Fin (n + 1) → Bool, f x) =
      (∑ y : Fin n → Bool, f (Fin.cons true y)) +
      (∑ y : Fin n → Bool, f (Fin.cons false y)) := by
  rw [← Equiv.sum_comp (g34FinBoolSuccEquiv n) f, Fintype.sum_prod_type]
  simp [g34FinBoolSuccEquiv]

private def g34SumBoolTree : (n : ℕ) → ((Fin n → Bool) → ℕ) → ℕ
  | 0, f => f Fin.elim0
  | n + 1, f =>
      g34SumBoolTree n (fun y => f (Fin.cons true y)) +
      g34SumBoolTree n (fun y => f (Fin.cons false y))

private theorem g34_sumBoolTree_eq_sum : ∀ (n : ℕ) (f : (Fin n → Bool) → ℕ),
    g34SumBoolTree n f = ∑ x : Fin n → Bool, f x := by
  intro n
  induction n with
  | zero =>
    intro f
    have hUniq : (Finset.univ : Finset (Fin 0 → Bool)) = {Fin.elim0} := by
      ext x
      simp only [Finset.mem_univ, Finset.mem_singleton, true_iff]
      funext i
      exact Fin.elim0 i
    rw [hUniq, Finset.sum_singleton]
    rfl
  | succ n ih =>
    intro f
    simp only [g34SumBoolTree]
    rw [ih, ih, g34_sum_finBool_succ]

private theorem g34_sumBoolTree_step2 (n : ℕ) (f : (Fin (n + 2) → Bool) → ℕ) :
    g34SumBoolTree (n + 2) f =
      (g34SumBoolTree n (fun y => f (Fin.cons true (Fin.cons true y))) +
       g34SumBoolTree n (fun y => f (Fin.cons true (Fin.cons false y)))) +
      (g34SumBoolTree n (fun y => f (Fin.cons false (Fin.cons true y))) +
       g34SumBoolTree n (fun y => f (Fin.cons false (Fin.cons false y)))) := rfl

private theorem g34_k5_spin_dim_exact :
    g34SumBoolTree 10 g34K5SpinWeight = 140 := by
  have hTT : g34SumBoolTree 8 (fun y => g34K5SpinWeight (Fin.cons true (Fin.cons true y))) = 67 := by
    decide
  have hTF : g34SumBoolTree 8 (fun y => g34K5SpinWeight (Fin.cons true (Fin.cons false y))) = 26 := by
    decide
  have hFT : g34SumBoolTree 8 (fun y => g34K5SpinWeight (Fin.cons false (Fin.cons true y))) = 26 := by
    decide
  have hFF : g34SumBoolTree 8 (fun y => g34K5SpinWeight (Fin.cons false (Fin.cons false y))) = 21 := by
    decide
  rw [g34_sumBoolTree_step2, hTT, hTF, hFT, hFF]

private theorem g34_k5_strata_exact :
    g34SumBoolTree 10 (g34K5StratumInd 5) = 1 ∧
    g34SumBoolTree 10 (g34K5StratumInd 4) = 0 ∧
    g34SumBoolTree 10 (g34K5StratumInd 3) = 0 ∧
    g34SumBoolTree 10 (g34K5StratumInd 2) = 10 ∧
    g34SumBoolTree 10 (g34K5StratumInd 1) = 15 ∧
    g34SumBoolTree 10 (g34K5StratumInd 0) = 38 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · have h1 : g34SumBoolTree 8 (fun y => g34K5StratumInd 5 (Fin.cons true (Fin.cons true y))) = 1 := by decide
    have h2 : g34SumBoolTree 8 (fun y => g34K5StratumInd 5 (Fin.cons true (Fin.cons false y))) = 0 := by decide
    have h3 : g34SumBoolTree 8 (fun y => g34K5StratumInd 5 (Fin.cons false (Fin.cons true y))) = 0 := by decide
    have h4 : g34SumBoolTree 8 (fun y => g34K5StratumInd 5 (Fin.cons false (Fin.cons false y))) = 0 := by decide
    rw [g34_sumBoolTree_step2, h1, h2, h3, h4]
  · have h1 : g34SumBoolTree 8 (fun y => g34K5StratumInd 4 (Fin.cons true (Fin.cons true y))) = 0 := by decide
    have h2 : g34SumBoolTree 8 (fun y => g34K5StratumInd 4 (Fin.cons true (Fin.cons false y))) = 0 := by decide
    have h3 : g34SumBoolTree 8 (fun y => g34K5StratumInd 4 (Fin.cons false (Fin.cons true y))) = 0 := by decide
    have h4 : g34SumBoolTree 8 (fun y => g34K5StratumInd 4 (Fin.cons false (Fin.cons false y))) = 0 := by decide
    rw [g34_sumBoolTree_step2, h1, h2, h3, h4]
  · have h1 : g34SumBoolTree 8 (fun y => g34K5StratumInd 3 (Fin.cons true (Fin.cons true y))) = 0 := by decide
    have h2 : g34SumBoolTree 8 (fun y => g34K5StratumInd 3 (Fin.cons true (Fin.cons false y))) = 0 := by decide
    have h3 : g34SumBoolTree 8 (fun y => g34K5StratumInd 3 (Fin.cons false (Fin.cons true y))) = 0 := by decide
    have h4 : g34SumBoolTree 8 (fun y => g34K5StratumInd 3 (Fin.cons false (Fin.cons false y))) = 0 := by decide
    rw [g34_sumBoolTree_step2, h1, h2, h3, h4]
  · have h1 : g34SumBoolTree 8 (fun y => g34K5StratumInd 2 (Fin.cons true (Fin.cons true y))) = 5 := by decide
    have h2 : g34SumBoolTree 8 (fun y => g34K5StratumInd 2 (Fin.cons true (Fin.cons false y))) = 2 := by decide
    have h3 : g34SumBoolTree 8 (fun y => g34K5StratumInd 2 (Fin.cons false (Fin.cons true y))) = 2 := by decide
    have h4 : g34SumBoolTree 8 (fun y => g34K5StratumInd 2 (Fin.cons false (Fin.cons false y))) = 1 := by decide
    rw [g34_sumBoolTree_step2, h1, h2, h3, h4]
  · have h1 : g34SumBoolTree 8 (fun y => g34K5StratumInd 1 (Fin.cons true (Fin.cons true y))) = 5 := by decide
    have h2 : g34SumBoolTree 8 (fun y => g34K5StratumInd 1 (Fin.cons true (Fin.cons false y))) = 4 := by decide
    have h3 : g34SumBoolTree 8 (fun y => g34K5StratumInd 1 (Fin.cons false (Fin.cons true y))) = 4 := by decide
    have h4 : g34SumBoolTree 8 (fun y => g34K5StratumInd 1 (Fin.cons false (Fin.cons false y))) = 2 := by decide
    rw [g34_sumBoolTree_step2, h1, h2, h3, h4]
  · have h1 : g34SumBoolTree 8 (fun y => g34K5StratumInd 0 (Fin.cons true (Fin.cons true y))) = 5 := by decide
    have h2 : g34SumBoolTree 8 (fun y => g34K5StratumInd 0 (Fin.cons true (Fin.cons false y))) = 10 := by decide
    have h3 : g34SumBoolTree 8 (fun y => g34K5StratumInd 0 (Fin.cons false (Fin.cons true y))) = 10 := by decide
    have h4 : g34SumBoolTree 8 (fun y => g34K5StratumInd 0 (Fin.cons false (Fin.cons false y))) = 13 := by decide
    rw [g34_sumBoolTree_step2, h1, h2, h3, h4]

private def g34Q3Cycle (b : Fin 5 → Bool) : Fin 12 → Bool := fun e =>
  match e.val with
  | 0 => b ⟨0, by decide⟩
  | 1 => b ⟨1, by decide⟩
  | 2 => b ⟨2, by decide⟩
  | 3 => b ⟨3, by decide⟩
  | 4 => xor (b ⟨0, by decide⟩) (b ⟨3, by decide⟩)
  | 5 => xor (b ⟨0, by decide⟩) (b ⟨1, by decide⟩)
  | 6 => xor (b ⟨2, by decide⟩) (b ⟨3, by decide⟩)
  | 7 => xor (b ⟨1, by decide⟩) (b ⟨2, by decide⟩)
  | 8 => b ⟨4, by decide⟩
  | 9 => xor (xor (b ⟨0, by decide⟩) (b ⟨1, by decide⟩)) (b ⟨4, by decide⟩)
  | 10 => xor (xor (b ⟨0, by decide⟩) (b ⟨2, by decide⟩)) (b ⟨4, by decide⟩)
  | _ => xor (xor (b ⟨0, by decide⟩) (b ⟨3, by decide⟩)) (b ⟨4, by decide⟩)

private def g34Q3Proj (s : Fin 12 → Bool) : Fin 5 → Bool := fun i =>
  match i.val with
  | 0 => s ⟨0, by decide⟩
  | 1 => s ⟨1, by decide⟩
  | 2 => s ⟨2, by decide⟩
  | 3 => s ⟨3, by decide⟩
  | _ => s ⟨8, by decide⟩

private theorem g34_q3_proj_cycle (b : Fin 5 → Bool) :
    g34Q3Proj (g34Q3Cycle b) = b := by
  funext i
  fin_cases i <;> rfl

private theorem g34_q3_cycle_inj : Function.Injective g34Q3Cycle := by
  intro b1 b2 hEq
  have h := congrArg g34Q3Proj hEq
  simpa only [g34_q3_proj_cycle] using h

private theorem g34_q3_weight_cycle (b : Fin 5 → Bool) :
    g34Q3SpinWeight (g34Q3Cycle b) = 1 := by
  have hBool : ∀ b0 b1 b2 b3 b4 : Bool,
      g34IntertwinerDim (g34BoolNat b0 + g34BoolNat b3 + g34BoolNat (xor b0 b3)) *
      g34IntertwinerDim (g34BoolNat b0 + g34BoolNat b1 + g34BoolNat (xor b0 b1)) *
      g34IntertwinerDim (g34BoolNat b2 + g34BoolNat b3 + g34BoolNat (xor b2 b3)) *
      g34IntertwinerDim (g34BoolNat b1 + g34BoolNat b2 + g34BoolNat (xor b1 b2)) *
      g34IntertwinerDim (g34BoolNat (xor b0 b3) + g34BoolNat b4 + g34BoolNat (xor (xor b0 b3) b4)) *
      g34IntertwinerDim (g34BoolNat (xor b0 b1) + g34BoolNat b4 + g34BoolNat (xor (xor b0 b1) b4)) *
      g34IntertwinerDim (g34BoolNat (xor b2 b3) + g34BoolNat (xor (xor b0 b2) b4) +
        g34BoolNat (xor (xor b0 b3) b4)) *
      g34IntertwinerDim (g34BoolNat (xor b1 b2) + g34BoolNat (xor (xor b0 b1) b4) +
        g34BoolNat (xor (xor b0 b2) b4)) = 1 := by
    decide
  exact hBool (b ⟨0, by decide⟩) (b ⟨1, by decide⟩) (b ⟨2, by decide⟩)
    (b ⟨3, by decide⟩) (b ⟨4, by decide⟩)

private theorem g34_q3_eq_cycle_of_ne_zero (s : Fin 12 → Bool)
    (hNe : g34Q3SpinWeight s ≠ 0) :
    s = g34Q3Cycle (g34Q3Proj s) := by
  have hPar : ∀ a b c : Bool,
      g34IntertwinerDim (g34BoolNat a + g34BoolNat b + g34BoolNat c) ≠ 0 →
      c = xor a b := by
    decide
  have hParMid : ∀ a b c : Bool,
      g34IntertwinerDim (g34BoolNat a + g34BoolNat b + g34BoolNat c) ≠ 0 →
      b = xor a c := by
    decide
  have hXor10 : ∀ b0 b2 b3 b8 : Bool,
      xor (xor b2 b3) (xor (xor b0 b3) b8) = xor (xor b0 b2) b8 := by
    decide
  unfold g34Q3SpinWeight at hNe
  have h0123456 :
      g34IntertwinerDim (g34Q3Deg s ⟨0, by decide⟩) *
      g34IntertwinerDim (g34Q3Deg s ⟨1, by decide⟩) *
      g34IntertwinerDim (g34Q3Deg s ⟨2, by decide⟩) *
      g34IntertwinerDim (g34Q3Deg s ⟨3, by decide⟩) *
      g34IntertwinerDim (g34Q3Deg s ⟨4, by decide⟩) *
      g34IntertwinerDim (g34Q3Deg s ⟨5, by decide⟩) *
      g34IntertwinerDim (g34Q3Deg s ⟨6, by decide⟩) ≠ 0 := left_ne_zero_of_mul hNe
  have h6 : g34IntertwinerDim (g34Q3Deg s ⟨6, by decide⟩) ≠ 0 := right_ne_zero_of_mul h0123456
  have h012345 := left_ne_zero_of_mul h0123456
  have h5 : g34IntertwinerDim (g34Q3Deg s ⟨5, by decide⟩) ≠ 0 := right_ne_zero_of_mul h012345
  have h01234 := left_ne_zero_of_mul h012345
  have h4 : g34IntertwinerDim (g34Q3Deg s ⟨4, by decide⟩) ≠ 0 := right_ne_zero_of_mul h01234
  have h0123 := left_ne_zero_of_mul h01234
  have h3 : g34IntertwinerDim (g34Q3Deg s ⟨3, by decide⟩) ≠ 0 := right_ne_zero_of_mul h0123
  have h012 := left_ne_zero_of_mul h0123
  have h2 : g34IntertwinerDim (g34Q3Deg s ⟨2, by decide⟩) ≠ 0 := right_ne_zero_of_mul h012
  have h01 := left_ne_zero_of_mul h012
  have h1 : g34IntertwinerDim (g34Q3Deg s ⟨1, by decide⟩) ≠ 0 := right_ne_zero_of_mul h01
  have h0 : g34IntertwinerDim (g34Q3Deg s ⟨0, by decide⟩) ≠ 0 := left_ne_zero_of_mul h01
  have hs4 : s ⟨4, by decide⟩ = xor (s ⟨0, by decide⟩) (s ⟨3, by decide⟩) := hPar _ _ _ h0
  have hs5 : s ⟨5, by decide⟩ = xor (s ⟨0, by decide⟩) (s ⟨1, by decide⟩) := hPar _ _ _ h1
  have hs6 : s ⟨6, by decide⟩ = xor (s ⟨2, by decide⟩) (s ⟨3, by decide⟩) := hPar _ _ _ h2
  have hs7 : s ⟨7, by decide⟩ = xor (s ⟨1, by decide⟩) (s ⟨2, by decide⟩) := hPar _ _ _ h3
  have hs11 : s ⟨11, by decide⟩ = xor (xor (s ⟨0, by decide⟩) (s ⟨3, by decide⟩)) (s ⟨8, by decide⟩) := by
    rw [hPar _ _ _ h4, hs4]
  have hs9 : s ⟨9, by decide⟩ = xor (xor (s ⟨0, by decide⟩) (s ⟨1, by decide⟩)) (s ⟨8, by decide⟩) := by
    rw [hPar _ _ _ h5, hs5]
  have hs10 : s ⟨10, by decide⟩ = xor (xor (s ⟨0, by decide⟩) (s ⟨2, by decide⟩)) (s ⟨8, by decide⟩) := by
    rw [hParMid _ _ _ h6, hs6, hs11, hXor10]
  funext e
  fin_cases e
  · rfl
  · rfl
  · rfl
  · rfl
  · exact hs4
  · exact hs5
  · exact hs6
  · exact hs7
  · rfl
  · exact hs9
  · exact hs10
  · exact hs11

private theorem g34_q3_spin_dim_sum :
    ∑ s : Fin 12 → Bool, g34Q3SpinWeight s = 32 := by
  have hImg : ∑ s : Fin 12 → Bool, g34Q3SpinWeight s =
      ∑ s ∈ Finset.univ.image g34Q3Cycle, g34Q3SpinWeight s := by
    symm
    refine Finset.sum_subset (Finset.subset_univ _) fun s _ hs => ?_
    by_contra hNe
    exact hs (Finset.mem_image.mpr
      ⟨g34Q3Proj s, Finset.mem_univ _, (g34_q3_eq_cycle_of_ne_zero s hNe).symm⟩)
  rw [hImg, Finset.sum_image (fun b1 _ b2 _ hEq => g34_q3_cycle_inj hEq)]
  have hOne : ∑ b : Fin 5 → Bool, g34Q3SpinWeight (g34Q3Cycle b) =
      ∑ _b : Fin 5 → Bool, (1 : ℕ) :=
    Finset.sum_congr rfl fun b _ => g34_q3_weight_cycle b
  rw [hOne, ← g34_sumBoolTree_eq_sum 5]
  decide

/-- Headline Theorem 2 (4D 5-Cell `K_5` Plaquette Covariance, 4-Valent `SU(2)` Intertwiner
    Multiplicity 2, and Exact `j ∈ {0, 1/2}` Spin-Network Dimension `140` vs 3D Cube `32`):
    1. Exact local `Q_8` gauge invariance of all `10` triangular Wilson plaquettes on `K_5` for all
       vertex gauge transforms `g : Fin 5 → Fin 8` and all `10` `2 x 2` complex link matrices `L`.
    2. Exact 4-valent `SU(2)` singlet intertwiner multiplicity `2`: both `g34Intertwiner0` and
       `g34Intertwiner1` are strictly invariant under every `g ∈ SL(2, ℂ)` (`g.det = 1`),
       mutually orthogonal with nonzero squared norms `4` and `12`, and linearly independent.
    3. Exact `j ∈ {0, 1/2}` physical gauge-invariant spin-network Hilbert dimension on the 4D
       5-cell `K_5` (`b_1 = 6`): summing over all `2^10 = 1024` spin assignments yields exact
       even-degree stratum counts `(k4=5: 1, k4=2: 10, k4=1: 15, k4=0: 38, k4∈{3,4}: 0)`
       (`1 + 10 + 15 + 38 = 64 = 2^6`) and total physical dimension
       `∑ s, g34K5SpinWeight s = 140 = 1*2^5 + 10*2^2 + 15*2^1 + 38*2^0`.
    4. Exact contrast with the 3D cube `Q_3` (`b_1 = 5`): every vertex is 3-valent with intertwiner
       multiplicity `≤ 1`, and summing over all `2^12 = 4096` spin assignments yields exact
       physical spin-network dimension `∑ s, g34Q3SpinWeight s = 32 = 2^5 < 140`. -/
theorem thm_g34_4d_five_cell_spin_network_dimension :
    (∀ (g : Fin 5 → Fin 8) (L : Fin 10 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 10),
      Matrix.trace (g34K5Plaq (g34K5GaugeLink g L) f) = Matrix.trace (g34K5Plaq L f)) ∧
    ((∀ (g : Matrix (Fin 2) (Fin 2) ℂ), g.det = 1 →
        (∀ a b c d : Fin 2, g34Act4 g g34Intertwiner0 a b c d = g34Intertwiner0 a b c d) ∧
        (∀ a b c d : Fin 2, g34Act4 g g34Intertwiner1 a b c d = g34Intertwiner1 a b c d)) ∧
     (∑ a : Fin 2, ∑ b : Fin 2, ∑ c : Fin 2, ∑ d : Fin 2,
        star (g34Intertwiner0 a b c d) * g34Intertwiner1 a b c d = 0) ∧
     (∑ a : Fin 2, ∑ b : Fin 2, ∑ c : Fin 2, ∑ d : Fin 2,
        star (g34Intertwiner0 a b c d) * g34Intertwiner0 a b c d = 4) ∧
     (∑ a : Fin 2, ∑ b : Fin 2, ∑ c : Fin 2, ∑ d : Fin 2,
        star (g34Intertwiner1 a b c d) * g34Intertwiner1 a b c d = 12) ∧
     (∀ c0 c1 : ℂ,
        (∀ a b c d : Fin 2, c0 * g34Intertwiner0 a b c d + c1 * g34Intertwiner1 a b c d = 0) →
          c0 = 0 ∧ c1 = 0)) ∧
    ((∑ s : Fin 10 → Bool, g34K5StratumInd 5 s = 1) ∧
     (∑ s : Fin 10 → Bool, g34K5StratumInd 4 s = 0) ∧
     (∑ s : Fin 10 → Bool, g34K5StratumInd 3 s = 0) ∧
     (∑ s : Fin 10 → Bool, g34K5StratumInd 2 s = 10) ∧
     (∑ s : Fin 10 → Bool, g34K5StratumInd 1 s = 15) ∧
     (∑ s : Fin 10 → Bool, g34K5StratumInd 0 s = 38) ∧
     (∑ s : Fin 10 → Bool, g34K5SpinWeight s = 140) ∧
     (1 * 2 ^ 5 + 10 * 2 ^ 2 + 15 * 2 ^ 1 + 38 * 2 ^ 0 = (140 : ℕ))) ∧
    ((∀ (s : Fin 12 → Bool) (v : Fin 8),
        g34Q3Deg s v ≤ 3 ∧ g34IntertwinerDim (g34Q3Deg s v) ≤ 1) ∧
     (∑ s : Fin 12 → Bool, g34Q3SpinWeight s = 32) ∧
     (32 < (140 : ℕ))) := by
  have hK5PlaqInv :
      ∀ (g : Fin 5 → Fin 8) (L : Fin 10 → Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 10),
        Matrix.trace (g34K5Plaq (g34K5GaugeLink g L) f) = Matrix.trace (g34K5Plaq L f) := by
    intro g L f
    fin_cases f
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨0, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨1, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨4, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨2, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨1, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨2, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨0, by decide⟩ * L ⟨4, by decide⟩ * (L ⟨1, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨0, by decide⟩) (g ⟨1, by decide⟩) (g ⟨2, by decide⟩) _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨0, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨1, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨5, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨2, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨0, by decide⟩ * L ⟨5, by decide⟩ * (L ⟨2, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨0, by decide⟩) (g ⟨1, by decide⟩) (g ⟨3, by decide⟩) _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨0, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨1, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨6, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨3, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨0, by decide⟩ * L ⟨6, by decide⟩ * (L ⟨3, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨0, by decide⟩) (g ⟨1, by decide⟩) (g ⟨4, by decide⟩) _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨1, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨2, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨7, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨2, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨1, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨2, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨0, by decide⟩) (g ⟨2, by decide⟩) (g ⟨3, by decide⟩) _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨1, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨2, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨8, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨3, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨1, by decide⟩ * L ⟨8, by decide⟩ * (L ⟨3, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨0, by decide⟩) (g ⟨2, by decide⟩) (g ⟨4, by decide⟩) _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨2, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨3, by decide⟩) * L ⟨9, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨0, by decide⟩) * L ⟨3, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨2, by decide⟩ * L ⟨9, by decide⟩ * (L ⟨3, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨0, by decide⟩) (g ⟨3, by decide⟩) (g ⟨4, by decide⟩) _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨4, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨2, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨7, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨5, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨4, by decide⟩ * L ⟨7, by decide⟩ * (L ⟨5, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨1, by decide⟩) (g ⟨2, by decide⟩) (g ⟨3, by decide⟩) _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨4, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨2, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨8, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨6, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨4, by decide⟩ * L ⟨8, by decide⟩ * (L ⟨6, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨1, by decide⟩) (g ⟨2, by decide⟩) (g ⟨4, by decide⟩) _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨5, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨3, by decide⟩) * L ⟨9, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨1, by decide⟩) * L ⟨6, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨5, by decide⟩ * L ⟨9, by decide⟩ * (L ⟨6, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨1, by decide⟩) (g ⟨3, by decide⟩) (g ⟨4, by decide⟩) _ _ _
    · change Matrix.trace
          ((Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨7, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨3, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨3, by decide⟩) * L ⟨9, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ) *
           (Vibe.Base.Q8.mat (g ⟨2, by decide⟩) * L ⟨8, by decide⟩ * (Vibe.Base.Q8.mat (g ⟨4, by decide⟩))ᴴ)ᴴ) =
        Matrix.trace (L ⟨7, by decide⟩ * L ⟨9, by decide⟩ * (L ⟨8, by decide⟩)ᴴ)
      rw [g34_q8_gauge_rev]
      exact Vibe.Base.Q8.plaq3_trace_inv (g ⟨2, by decide⟩) (g ⟨3, by decide⟩) (g ⟨4, by decide⟩) _ _ _
  have hSl2Inv : ∀ (g : Matrix (Fin 2) (Fin 2) ℂ), g.det = 1 →
      (∀ a b c d : Fin 2, g34Act4 g g34Intertwiner0 a b c d = g34Intertwiner0 a b c d) ∧
      (∀ a b c d : Fin 2, g34Act4 g g34Intertwiner1 a b c d = g34Intertwiner1 a b c d) := by
    intro g hDet
    constructor
    · intro a b c d
      change g34Act4 g (fun a' b' c' d' => g34Eps2 a' b' * g34Eps2 c' d') a b c d =
        g34Eps2 a b * g34Eps2 c d
      rw [g34_act4_epsPair_ab_cd, hDet]
      ring
    · intro a b c d
      have hLin :
          g34Act4 g g34Intertwiner1 a b c d =
            2 * g34Act4 g (fun a' b' c' d' => g34Eps2 a' d' * g34Eps2 b' c') a b c d +
            g34Act4 g (fun a' b' c' d' => g34Eps2 a' b' * g34Eps2 c' d') a b c d := by
        simp only [g34Act4, g34Intertwiner1, Fin.sum_univ_two]
        ring
      rw [hLin, g34_act4_epsPair_ad_bc, g34_act4_epsPair_ab_cd, hDet]
      unfold g34Intertwiner1
      ring
  have hOrth :
      ∑ a : Fin 2, ∑ b : Fin 2, ∑ c : Fin 2, ∑ d : Fin 2,
        star (g34Intertwiner0 a b c d) * g34Intertwiner1 a b c d = 0 := by
    simp [Fin.sum_univ_two, g34Intertwiner0, g34Intertwiner1, g34Eps2]
    norm_num
  have hNorm0 :
      ∑ a : Fin 2, ∑ b : Fin 2, ∑ c : Fin 2, ∑ d : Fin 2,
        star (g34Intertwiner0 a b c d) * g34Intertwiner0 a b c d = 4 := by
    simp [Fin.sum_univ_two, g34Intertwiner0, g34Eps2]
    norm_num
  have hNorm1 :
      ∑ a : Fin 2, ∑ b : Fin 2, ∑ c : Fin 2, ∑ d : Fin 2,
        star (g34Intertwiner1 a b c d) * g34Intertwiner1 a b c d = 12 := by
    simp [Fin.sum_univ_two, g34Intertwiner1, g34Eps2]
    norm_num
  have hLinInd : ∀ c0 c1 : ℂ,
      (∀ a b c d : Fin 2, c0 * g34Intertwiner0 a b c d + c1 * g34Intertwiner1 a b c d = 0) →
        c0 = 0 ∧ c1 = 0 := by
    intro c0 c1 hZero
    have h0011 := hZero 0 0 1 1
    simp only [g34Intertwiner0, g34Intertwiner1, g34Eps2, Fin.val_zero, Fin.val_one] at h0011
    have hc1 : c1 = 0 := by
      have h2c1 : (2 : ℂ) * c1 = 0 := by linear_combination h0011
      exact (mul_eq_zero.mp h2c1).resolve_left (by norm_num)
    have h0101 := hZero 0 1 0 1
    simp only [g34Intertwiner0, g34Intertwiner1, g34Eps2, Fin.val_zero, Fin.val_one, hc1] at h0101
    have hc0 : c0 = 0 := by linear_combination h0101
    exact ⟨hc0, hc1⟩
  have hQ3Bound : ∀ (s : Fin 12 → Bool) (v : Fin 8),
      g34Q3Deg s v ≤ 3 ∧ g34IntertwinerDim (g34Q3Deg s v) ≤ 1 := by
    have h3 : ∀ b1 b2 b3 : Bool,
        g34BoolNat b1 + g34BoolNat b2 + g34BoolNat b3 ≤ 3 ∧
        g34IntertwinerDim (g34BoolNat b1 + g34BoolNat b2 + g34BoolNat b3) ≤ 1 := by
      decide
    intro s v
    fin_cases v
    · exact h3 (s ⟨0, by decide⟩) (s ⟨3, by decide⟩) (s ⟨4, by decide⟩)
    · exact h3 (s ⟨0, by decide⟩) (s ⟨1, by decide⟩) (s ⟨5, by decide⟩)
    · exact h3 (s ⟨2, by decide⟩) (s ⟨3, by decide⟩) (s ⟨6, by decide⟩)
    · exact h3 (s ⟨1, by decide⟩) (s ⟨2, by decide⟩) (s ⟨7, by decide⟩)
    · exact h3 (s ⟨4, by decide⟩) (s ⟨8, by decide⟩) (s ⟨11, by decide⟩)
    · exact h3 (s ⟨5, by decide⟩) (s ⟨8, by decide⟩) (s ⟨9, by decide⟩)
    · exact h3 (s ⟨6, by decide⟩) (s ⟨10, by decide⟩) (s ⟨11, by decide⟩)
    · exact h3 (s ⟨7, by decide⟩) (s ⟨9, by decide⟩) (s ⟨10, by decide⟩)
  have hStrata := g34_k5_strata_exact
  refine ⟨hK5PlaqInv, ⟨hSl2Inv, hOrth, hNorm0, hNorm1, hLinInd⟩, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, by decide⟩
    · rw [← g34_sumBoolTree_eq_sum 10]; exact hStrata.1
    · rw [← g34_sumBoolTree_eq_sum 10]; exact hStrata.2.1
    · rw [← g34_sumBoolTree_eq_sum 10]; exact hStrata.2.2.1
    · rw [← g34_sumBoolTree_eq_sum 10]; exact hStrata.2.2.2.1
    · rw [← g34_sumBoolTree_eq_sum 10]; exact hStrata.2.2.2.2.1
    · rw [← g34_sumBoolTree_eq_sum 10]; exact hStrata.2.2.2.2.2
    · rw [← g34_sumBoolTree_eq_sum 10]; exact g34_k5_spin_dim_exact
  · exact ⟨hQ3Bound, g34_q3_spin_dim_sum, by decide⟩

/-! ## Section 3: Exact `SU(3)` Gell-Mann Algebra `T^a = λ^a / 2` and Fundamental Casimir `4/3` -/

/-- Exact ring `ℤ[i, √3]` representing `p + q * i + r * √3 + s * (i * √3)`. -/
structure ZIS3 where
  p : ℤ
  q : ℤ
  r : ℤ
  s : ℤ
  deriving DecidableEq, Repr

private def zis3Zero : ZIS3 := ⟨0, 0, 0, 0⟩
private def zis3Add (x y : ZIS3) : ZIS3 := ⟨x.p + y.p, x.q + y.q, x.r + y.r, x.s + y.s⟩
private def zis3Sub (x y : ZIS3) : ZIS3 := ⟨x.p - y.p, x.q - y.q, x.r - y.r, x.s - y.s⟩
private def zis3Neg (x : ZIS3) : ZIS3 := ⟨-x.p, -x.q, -x.r, -x.s⟩
private def zis3Scale (k : ℤ) (x : ZIS3) : ZIS3 := ⟨k * x.p, k * x.q, k * x.r, k * x.s⟩
private def zis3Conj (x : ZIS3) : ZIS3 := ⟨x.p, -x.q, x.r, -x.s⟩
private def zis3MulI (x : ZIS3) : ZIS3 := ⟨-x.q, x.p, -x.s, x.r⟩

private def zis3Mul (x y : ZIS3) : ZIS3 :=
  ⟨x.p * y.p - x.q * y.q + 3 * x.r * y.r - 3 * x.s * y.s,
   x.p * y.q + x.q * y.p + 3 * x.r * y.s + 3 * x.s * y.r,
   x.p * y.r - x.q * y.s + x.r * y.p - x.s * y.q,
   x.p * y.s + x.q * y.r + x.r * y.q + x.s * y.p⟩

/-- Complex square root of 3 `(Real.sqrt 3 : ℂ)`. -/
noncomputable def g34Sqrt3C : ℂ :=
  ((Real.sqrt 3 : ℝ) : ℂ)

/-- Canonical embedding `ℤ[i, √3] → ℂ`. -/
noncomputable def g34ZIS3ToC (x : ZIS3) : ℂ :=
  (x.p : ℂ) + (x.q : ℂ) * Complex.I + (x.r : ℂ) * g34Sqrt3C + (x.s : ℂ) * Complex.I * g34Sqrt3C

private theorem g34_sqrt3C_sq : g34Sqrt3C ^ 2 = 3 := by
  unfold g34Sqrt3C
  rw [← Complex.ofReal_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]
  norm_num

private theorem g34_zis3ToC_zero : g34ZIS3ToC zis3Zero = 0 := by
  simp [g34ZIS3ToC, zis3Zero]

private theorem g34_zis3ToC_add (x y : ZIS3) :
    g34ZIS3ToC (zis3Add x y) = g34ZIS3ToC x + g34ZIS3ToC y := by
  simp only [g34ZIS3ToC, zis3Add, Int.cast_add]
  ring

private theorem g34_zis3ToC_sub (x y : ZIS3) :
    g34ZIS3ToC (zis3Sub x y) = g34ZIS3ToC x - g34ZIS3ToC y := by
  simp only [g34ZIS3ToC, zis3Sub, Int.cast_sub]
  ring

private theorem g34_zis3ToC_scale (k : ℤ) (x : ZIS3) :
    g34ZIS3ToC (zis3Scale k x) = (k : ℂ) * g34ZIS3ToC x := by
  simp only [g34ZIS3ToC, zis3Scale, Int.cast_mul]
  ring

private theorem g34_zis3ToC_mulI (x : ZIS3) :
    g34ZIS3ToC (zis3MulI x) = Complex.I * g34ZIS3ToC x := by
  simp only [g34ZIS3ToC, zis3MulI, Int.cast_neg]
  linear_combination -((x.q : ℂ) + (x.s : ℂ) * g34Sqrt3C) * Complex.I_sq

private theorem g34_zis3ToC_conj (x : ZIS3) :
    g34ZIS3ToC (zis3Conj x) = star (g34ZIS3ToC x) := by
  rw [Complex.star_def]
  apply Complex.ext <;> simp [g34ZIS3ToC, zis3Conj, g34Sqrt3C]

private theorem g34_zis3ToC_mul (x y : ZIS3) :
    g34ZIS3ToC (zis3Mul x y) = g34ZIS3ToC x * g34ZIS3ToC y := by
  have hI0 : Complex.I ^ 2 + 1 = 0 := by linear_combination Complex.I_sq
  have hS0 : g34Sqrt3C ^ 2 - 3 = 0 := by linear_combination g34_sqrt3C_sq
  simp only [g34ZIS3ToC, zis3Mul, Int.cast_add, Int.cast_sub, Int.cast_mul, Int.cast_ofNat]
  linear_combination
    -((x.q : ℂ) * (y.q : ℂ) + (x.q : ℂ) * (y.s : ℂ) * g34Sqrt3C +
      (x.s : ℂ) * (y.q : ℂ) * g34Sqrt3C + (x.s : ℂ) * (y.s : ℂ) * g34Sqrt3C ^ 2) * hI0 -
    ((x.r : ℂ) * (y.r : ℂ) +
      ((x.r : ℂ) * (y.s : ℂ) + (x.s : ℂ) * (y.r : ℂ)) * Complex.I -
      (x.s : ℂ) * (y.s : ℂ)) * hS0

/-- Scaled `ℤ[i, √3]` table for `6 * T^a = 3 * λ^a` (`a : Fin 8`). -/
def g34GellMannInt (a : Fin 8) (i j : Fin 3) : ZIS3 :=
  match a.val, i.val, j.val with
  | 0, 0, 1 => ⟨3, 0, 0, 0⟩
  | 0, 1, 0 => ⟨3, 0, 0, 0⟩
  | 1, 0, 1 => ⟨0, -3, 0, 0⟩
  | 1, 1, 0 => ⟨0, 3, 0, 0⟩
  | 2, 0, 0 => ⟨3, 0, 0, 0⟩
  | 2, 1, 1 => ⟨-3, 0, 0, 0⟩
  | 3, 0, 2 => ⟨3, 0, 0, 0⟩
  | 3, 2, 0 => ⟨3, 0, 0, 0⟩
  | 4, 0, 2 => ⟨0, -3, 0, 0⟩
  | 4, 2, 0 => ⟨0, 3, 0, 0⟩
  | 5, 1, 2 => ⟨3, 0, 0, 0⟩
  | 5, 2, 1 => ⟨3, 0, 0, 0⟩
  | 6, 1, 2 => ⟨0, -3, 0, 0⟩
  | 6, 2, 1 => ⟨0, 3, 0, 0⟩
  | 7, 0, 0 => ⟨0, 0, 1, 0⟩
  | 7, 1, 1 => ⟨0, 0, 1, 0⟩
  | 7, 2, 2 => ⟨0, 0, -2, 0⟩
  | _, _, _ => zis3Zero

/-- Exact `3 x 3` complex Gell-Mann generators `T^a = λ^a / 2` (`a : Fin 8`). -/
noncomputable def g34GellMann (a : Fin 8) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j => (1 / 6 : ℂ) * g34ZIS3ToC (g34GellMannInt a i j)

private def g34Su3FOrd (a b c : ℕ) : ZIS3 :=
  match a, b, c with
  | 0, 1, 2 => ⟨2, 0, 0, 0⟩
  | 0, 3, 6 => ⟨1, 0, 0, 0⟩
  | 0, 4, 5 => ⟨-1, 0, 0, 0⟩
  | 1, 3, 5 => ⟨1, 0, 0, 0⟩
  | 1, 4, 6 => ⟨1, 0, 0, 0⟩
  | 2, 3, 4 => ⟨1, 0, 0, 0⟩
  | 2, 5, 6 => ⟨-1, 0, 0, 0⟩
  | 3, 4, 7 => ⟨0, 0, 1, 0⟩
  | 5, 6, 7 => ⟨0, 0, 1, 0⟩
  | _, _, _ => zis3Zero

/-- Scaled `ℤ[i, √3]` table for `2 * f_{abc}` (totally antisymmetric `su(3)` structure constants). -/
def g34Su3FInt (a b c : Fin 8) : ZIS3 :=
  if a.val < b.val then
    if b.val < c.val then g34Su3FOrd a.val b.val c.val
    else if a.val < c.val then zis3Neg (g34Su3FOrd a.val c.val b.val)
    else g34Su3FOrd c.val a.val b.val
  else
    if a.val < c.val then zis3Neg (g34Su3FOrd b.val a.val c.val)
    else if b.val < c.val then g34Su3FOrd b.val c.val a.val
    else zis3Neg (g34Su3FOrd c.val b.val a.val)

/-- Exact complex `su(3)` structure constants `f_{abc}`. -/
noncomputable def g34Su3F (a b c : Fin 8) : ℂ :=
  (1 / 2 : ℂ) * g34ZIS3ToC (g34Su3FInt a b c)

private def g34Mat3ZMul (A B : Fin 3 → Fin 3 → ZIS3) (i j : Fin 3) : ZIS3 :=
  zis3Add (zis3Add (zis3Mul (A i 0) (B 0 j)) (zis3Mul (A i 1) (B 1 j)))
    (zis3Mul (A i 2) (B 2 j))

private def g34Mat3ZTr (A : Fin 3 → Fin 3 → ZIS3) : ZIS3 :=
  zis3Add (zis3Add (A 0 0) (A 1 1)) (A 2 2)

private def g34Sum8Z (f : Fin 8 → ZIS3) : ZIS3 :=
  zis3Add
    (zis3Add (zis3Add (f 0) (f 1)) (zis3Add (f 2) (f 3)))
    (zis3Add (zis3Add (f 4) (f 5)) (zis3Add (f 6) (f 7)))

private theorem g34_sum8Z_toC (f : Fin 8 → ZIS3) :
    g34ZIS3ToC (g34Sum8Z f) = ∑ a : Fin 8, g34ZIS3ToC (f a) := by
  rw [Fin.sum_univ_eight]
  simp only [g34Sum8Z, g34_zis3ToC_add]
  ring

private theorem g34_gm_herm_int :
    ∀ (a : Fin 8) (i j : Fin 3), zis3Conj (g34GellMannInt a j i) = g34GellMannInt a i j := by
  decide

private theorem g34_gm_trace_int :
    ∀ a : Fin 8, g34Mat3ZTr (g34GellMannInt a) = zis3Zero := by
  decide

private theorem g34_gm_killing_int :
    ∀ a b : Fin 8,
      g34Mat3ZTr (g34Mat3ZMul (g34GellMannInt a) (g34GellMannInt b)) =
        if a = b then ⟨18, 0, 0, 0⟩ else zis3Zero := by
  decide

private theorem g34_gm_comm_int :
    ∀ (a b : Fin 8) (i j : Fin 3),
      zis3Sub (g34Mat3ZMul (g34GellMannInt a) (g34GellMannInt b) i j)
              (g34Mat3ZMul (g34GellMannInt b) (g34GellMannInt a) i j) =
      zis3Scale 3
        (g34Sum8Z fun c => zis3Mul (zis3MulI (g34Su3FInt a b c)) (g34GellMannInt c i j)) := by
  intro a
  fin_cases a <;> decide

private theorem g34_gm_casimir_int :
    ∀ i j : Fin 3,
      g34Sum8Z (fun a => g34Mat3ZMul (g34GellMannInt a) (g34GellMannInt a) i j) =
        if i = j then ⟨48, 0, 0, 0⟩ else zis3Zero := by
  decide

private theorem g34_gm_herm (a : Fin 8) : (g34GellMann a)ᴴ = g34GellMann a := by
  have hSixth : star (1 / 6 : ℂ) = (1 / 6 : ℂ) := by
    rw [show (1 / 6 : ℂ) = ((1 / 6 : ℝ) : ℂ) by norm_num, Complex.star_def, Complex.conj_ofReal]
  ext i j
  simp only [Matrix.conjTranspose_apply, g34GellMann, Matrix.of_apply]
  rw [star_mul, mul_comm, ← g34_zis3ToC_conj, g34_gm_herm_int, hSixth]

private theorem g34_gm_trace (a : Fin 8) : Matrix.trace (g34GellMann a) = 0 := by
  simp only [Matrix.trace, Matrix.diag_apply, Fin.sum_univ_three, g34GellMann, Matrix.of_apply]
  have hFactor :
      (1 / 6 : ℂ) * g34ZIS3ToC (g34GellMannInt a 0 0) +
      (1 / 6 : ℂ) * g34ZIS3ToC (g34GellMannInt a 1 1) +
      (1 / 6 : ℂ) * g34ZIS3ToC (g34GellMannInt a 2 2) =
      (1 / 6 : ℂ) * g34ZIS3ToC (g34Mat3ZTr (g34GellMannInt a)) := by
    simp only [g34Mat3ZTr, g34_zis3ToC_add]
    ring
  rw [hFactor, g34_gm_trace_int a, g34_zis3ToC_zero, mul_zero]

private theorem g34_gm_mul_entry (a b : Fin 8) (i j : Fin 3) :
    (g34GellMann a * g34GellMann b) i j =
      (1 / 36 : ℂ) * g34ZIS3ToC (g34Mat3ZMul (g34GellMannInt a) (g34GellMannInt b) i j) := by
  rw [Matrix.mul_apply, Fin.sum_univ_three]
  simp only [g34GellMann, Matrix.of_apply, g34Mat3ZMul, g34_zis3ToC_add, g34_zis3ToC_mul]
  ring

private theorem g34_gm_killing (a b : Fin 8) :
    Matrix.trace (g34GellMann a * g34GellMann b) = if a = b then (1 / 2 : ℂ) else 0 := by
  simp only [Matrix.trace, Matrix.diag_apply, Fin.sum_univ_three, g34_gm_mul_entry]
  have hFactor :
      (1 / 36 : ℂ) * g34ZIS3ToC (g34Mat3ZMul (g34GellMannInt a) (g34GellMannInt b) 0 0) +
      (1 / 36 : ℂ) * g34ZIS3ToC (g34Mat3ZMul (g34GellMannInt a) (g34GellMannInt b) 1 1) +
      (1 / 36 : ℂ) * g34ZIS3ToC (g34Mat3ZMul (g34GellMannInt a) (g34GellMannInt b) 2 2) =
      (1 / 36 : ℂ) * g34ZIS3ToC (g34Mat3ZTr (g34Mat3ZMul (g34GellMannInt a) (g34GellMannInt b))) := by
    simp only [g34Mat3ZTr, g34_zis3ToC_add]
    ring
  rw [hFactor, g34_gm_killing_int a b]
  by_cases h : a = b
  · simp only [h, ↓reduceIte, g34ZIS3ToC, Int.cast_ofNat, Int.cast_zero, zero_mul, add_zero]
    norm_num
  · simp only [h, ↓reduceIte, g34_zis3ToC_zero, mul_zero]

private theorem g34_gm_comm_closure (a b : Fin 8) :
    g34GellMann a * g34GellMann b - g34GellMann b * g34GellMann a =
      ∑ c : Fin 8, (Complex.I * g34Su3F a b c) • g34GellMann c := by
  ext i j
  rw [Matrix.sub_apply, g34_gm_mul_entry, g34_gm_mul_entry, ← mul_sub, ← g34_zis3ToC_sub,
    g34_gm_comm_int a b i j, g34_zis3ToC_scale, g34_sum8Z_toC]
  simp only [Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul, g34Su3F, g34GellMann,
    Matrix.of_apply, g34_zis3ToC_mul, g34_zis3ToC_mulI, Finset.mul_sum]
  refine Finset.sum_congr rfl fun c _ => ?_
  push_cast
  ring

private theorem g34_gm_casimir :
    ∑ a : Fin 8, g34GellMann a * g34GellMann a =
      (4 / 3 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ) := by
  ext i j
  rw [Matrix.sum_apply]
  simp_rw [g34_gm_mul_entry]
  rw [← Finset.mul_sum, ← g34_sum8Z_toC, g34_gm_casimir_int i j]
  simp only [Matrix.smul_apply, Matrix.one_apply, smul_eq_mul]
  by_cases h : i = j
  · simp only [h, ↓reduceIte, g34ZIS3ToC, Int.cast_ofNat, Int.cast_zero, zero_mul, add_zero, mul_one]
    norm_num
  · simp only [h, ↓reduceIte, g34_zis3ToC_zero, mul_zero]

/-- Headline Theorem 3 (Exact `SU(3)` Gell-Mann Lie Algebra and Fundamental Casimir `4 / 3`):
    For the 8 exact `3 x 3` complex Gell-Mann generators `T^a = g34GellMann a`:
    1. Exact Hermiticity `(T^a)ᴴ = T^a` and tracelessness `Tr(T^a) = 0` for all `a : Fin 8`.
    2. Exact Killing-form normalization `Tr(T^a * T^b) = (1/2) δ_{ab}` for all `a, b : Fin 8`.
    3. Exact full `su(3)` Lie-algebra closure `[T^a, T^b] = ∑ c, (i f_{abc}) • T^c` for all
       `a, b : Fin 8`, together with explicit key non-Abelian commutators:
       `[T^0, T^1] = i T^2`, `[T^3, T^4] = (i / 2) • (T^2 + √3 • T^7)`, and
       `[T^5, T^6] = (i / 2) • (-T^2 + √3 • T^7)`.
    4. Exact fundamental quadratic Casimir `∑ a : Fin 8, T^a * T^a = (4 / 3) • I_3`. -/
theorem thm_g34_su3_gell_mann_algebra_and_casimir :
    (∀ a : Fin 8, (g34GellMann a)ᴴ = g34GellMann a ∧ Matrix.trace (g34GellMann a) = 0) ∧
    (∀ a b : Fin 8, Matrix.trace (g34GellMann a * g34GellMann b) = if a = b then (1 / 2 : ℂ) else 0) ∧
    ((∀ a b : Fin 8,
        g34GellMann a * g34GellMann b - g34GellMann b * g34GellMann a =
          ∑ c : Fin 8, (Complex.I * g34Su3F a b c) • g34GellMann c) ∧
     (g34GellMann 0 * g34GellMann 1 - g34GellMann 1 * g34GellMann 0 =
        Complex.I • g34GellMann 2) ∧
     (g34GellMann 3 * g34GellMann 4 - g34GellMann 4 * g34GellMann 3 =
        (Complex.I / 2) • (g34GellMann 2 + g34Sqrt3C • g34GellMann 7)) ∧
     (g34GellMann 5 * g34GellMann 6 - g34GellMann 6 * g34GellMann 5 =
        (Complex.I / 2) • (-g34GellMann 2 + g34Sqrt3C • g34GellMann 7))) ∧
    (∑ a : Fin 8, g34GellMann a * g34GellMann a =
      (4 / 3 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) := by
  have h01 : g34GellMann 0 * g34GellMann 1 - g34GellMann 1 * g34GellMann 0 =
      Complex.I • g34GellMann 2 := by
    rw [g34_gm_comm_closure 0 1, Fin.sum_univ_eight]
    have h0 : g34Su3FInt 0 1 0 = zis3Zero := by decide
    have h1 : g34Su3FInt 0 1 1 = zis3Zero := by decide
    have h2 : g34Su3FInt 0 1 2 = ⟨2, 0, 0, 0⟩ := by decide
    have h3 : g34Su3FInt 0 1 3 = zis3Zero := by decide
    have h4 : g34Su3FInt 0 1 4 = zis3Zero := by decide
    have h5 : g34Su3FInt 0 1 5 = zis3Zero := by decide
    have h6 : g34Su3FInt 0 1 6 = zis3Zero := by decide
    have h7 : g34Su3FInt 0 1 7 = zis3Zero := by decide
    ext i j
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, g34Su3F,
      h0, h1, h2, h3, h4, h5, h6, h7, g34_zis3ToC_zero]
    simp only [g34ZIS3ToC, Int.cast_ofNat, Int.cast_zero]
    ring
  have h34 : g34GellMann 3 * g34GellMann 4 - g34GellMann 4 * g34GellMann 3 =
      (Complex.I / 2) • (g34GellMann 2 + g34Sqrt3C • g34GellMann 7) := by
    rw [g34_gm_comm_closure 3 4, Fin.sum_univ_eight]
    have h0 : g34Su3FInt 3 4 0 = zis3Zero := by decide
    have h1 : g34Su3FInt 3 4 1 = zis3Zero := by decide
    have h2 : g34Su3FInt 3 4 2 = ⟨1, 0, 0, 0⟩ := by decide
    have h3 : g34Su3FInt 3 4 3 = zis3Zero := by decide
    have h4 : g34Su3FInt 3 4 4 = zis3Zero := by decide
    have h5 : g34Su3FInt 3 4 5 = zis3Zero := by decide
    have h6 : g34Su3FInt 3 4 6 = zis3Zero := by decide
    have h7 : g34Su3FInt 3 4 7 = ⟨0, 0, 1, 0⟩ := by decide
    ext i j
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, g34Su3F,
      h0, h1, h2, h3, h4, h5, h6, h7, g34_zis3ToC_zero]
    simp only [g34ZIS3ToC, Int.cast_one, Int.cast_zero]
    ring
  have h56 : g34GellMann 5 * g34GellMann 6 - g34GellMann 6 * g34GellMann 5 =
      (Complex.I / 2) • (-g34GellMann 2 + g34Sqrt3C • g34GellMann 7) := by
    rw [g34_gm_comm_closure 5 6, Fin.sum_univ_eight]
    have h0 : g34Su3FInt 5 6 0 = zis3Zero := by decide
    have h1 : g34Su3FInt 5 6 1 = zis3Zero := by decide
    have h2 : g34Su3FInt 5 6 2 = ⟨-1, 0, 0, 0⟩ := by decide
    have h3 : g34Su3FInt 5 6 3 = zis3Zero := by decide
    have h4 : g34Su3FInt 5 6 4 = zis3Zero := by decide
    have h5 : g34Su3FInt 5 6 5 = zis3Zero := by decide
    have h6 : g34Su3FInt 5 6 6 = zis3Zero := by decide
    have h7 : g34Su3FInt 5 6 7 = ⟨0, 0, 1, 0⟩ := by decide
    ext i j
    simp only [Matrix.add_apply, Matrix.neg_apply, Matrix.smul_apply, smul_eq_mul, g34Su3F,
      h0, h1, h2, h3, h4, h5, h6, h7, g34_zis3ToC_zero]
    simp only [g34ZIS3ToC, Int.cast_neg, Int.cast_one, Int.cast_zero]
    ring
  exact ⟨fun a => ⟨g34_gm_herm a, g34_gm_trace a⟩, g34_gm_killing,
    ⟨g34_gm_comm_closure, h01, h34, h56⟩, g34_gm_casimir⟩

/-! ## Section 4: `SU(3)` Rishon Link Generators, Meson Bilinear & 3-Quark Baryon Singlet Invariance -/

/-- Left `SU(3)` rishon electric-flux generator `L^a = T^a ⊗ I_3` on `Fin 3 × Fin 3`. -/
noncomputable def g34Su3Left (a : Fin 8) : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ :=
  Matrix.of fun i j => if i.2 = j.2 then g34GellMann a i.1 j.1 else 0

/-- Right `SU(3)` rishon electric-flux generator `R^a = I_3 ⊗ T^a` on `Fin 3 × Fin 3`. -/
noncomputable def g34Su3Right (a : Fin 8) : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ :=
  Matrix.of fun i j => if i.1 = j.1 then g34GellMann a i.2 j.2 else 0

/-- Unitary `SU(3)` rishon-exchange intertwining operator `P_swap |c_1, c_2⟩ = |c_2, c_1⟩`. -/
def g34Su3Swap : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ :=
  Matrix.of fun i j => if i.1 = j.2 ∧ i.2 = j.1 then 1 else 0

/-- Column matrix `[v_1 | v_2 | v_3]` formed from three color-triplet vectors in `ℂ^3`. -/
def g34ColMat3 (v1 v2 v3 : Fin 3 → ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    match j.val with
    | 0 => v1 i
    | 1 => v2 i
    | _ => v3 i

/-- Exact 3-quark antisymmetric `SU(3)` color-singlet baryon form
    `ε(v_1, v_2, v_3) = det [v_1 | v_2 | v_3] = ∑ ε_{ijk} v_{1,i} v_{2,j} v_{3,k}`. -/
def g34BaryonForm (v1 v2 v3 : Fin 3 → ℂ) : ℂ :=
  (g34ColMat3 v1 v2 v3).det

/-- Standard color basis vector `e_k` in `ℂ^3`. -/
def g34ColorBasis (k : Fin 3) : Fin 3 → ℂ :=
  fun i => if i = k then 1 else 0

private theorem g34_su3_left_mul (a b : Fin 8) :
    g34Su3Left a * g34Su3Left b =
      Matrix.of fun i j : Fin 3 × Fin 3 =>
        if i.2 = j.2 then (g34GellMann a * g34GellMann b) i.1 j.1 else 0 := by
  ext ⟨i1, i2⟩ ⟨j1, j2⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  simp only [g34Su3Left, Matrix.of_apply]
  by_cases h2 : i2 = j2
  · subst h2
    simp only [↓reduceIte, Matrix.mul_apply]
    refine Finset.sum_congr rfl fun k1 _ => ?_
    rw [Finset.sum_eq_single i2]
    · simp
    · intro k2 _ hk2
      simp [Ne.symm hk2]
    · intro hAbs
      exact absurd (Finset.mem_univ i2) hAbs
  · simp only [h2, ↓reduceIte]
    refine Finset.sum_eq_zero fun k1 _ => Finset.sum_eq_zero fun k2 _ => ?_
    by_cases h1 : i2 = k2
    · subst h1
      simp [h2]
    · simp [h1]

private theorem g34_su3_right_mul (a b : Fin 8) :
    g34Su3Right a * g34Su3Right b =
      Matrix.of fun i j : Fin 3 × Fin 3 =>
        if i.1 = j.1 then (g34GellMann a * g34GellMann b) i.2 j.2 else 0 := by
  ext ⟨i1, i2⟩ ⟨j1, j2⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  simp only [g34Su3Right, Matrix.of_apply]
  by_cases h1 : i1 = j1
  · subst h1
    simp only [↓reduceIte, Matrix.mul_apply]
    rw [Finset.sum_eq_single i1]
    · refine Finset.sum_congr rfl fun k2 _ => by simp
    · intro k1 _ hk1
      refine Finset.sum_eq_zero fun k2 _ => by simp [Ne.symm hk1]
    · intro hAbs
      exact absurd (Finset.mem_univ i1) hAbs
  · simp only [h1, ↓reduceIte]
    refine Finset.sum_eq_zero fun k1 _ => Finset.sum_eq_zero fun k2 _ => ?_
    by_cases hk : i1 = k1
    · subst hk
      simp [h1]
    · simp [hk]

private theorem g34_su3_lr_comm (a b : Fin 8) :
    g34Su3Left a * g34Su3Right b - g34Su3Right b * g34Su3Left a = 0 := by
  have hEq : g34Su3Left a * g34Su3Right b = g34Su3Right b * g34Su3Left a := by
    ext ⟨i1, i2⟩ ⟨j1, j2⟩
    rw [Matrix.mul_apply, Matrix.mul_apply, Fintype.sum_prod_type, Fintype.sum_prod_type]
    simp only [g34Su3Left, g34Su3Right, Matrix.of_apply]
    have hL :
        (∑ k1 : Fin 3, ∑ k2 : Fin 3,
          (if i2 = k2 then g34GellMann a i1 k1 else 0) *
          (if k1 = j1 then g34GellMann b k2 j2 else 0)) =
        g34GellMann a i1 j1 * g34GellMann b i2 j2 := by
      rw [Finset.sum_eq_single j1]
      · rw [Finset.sum_eq_single i2]
        · simp
        · intro k2 _ hk2; simp [Ne.symm hk2]
        · intro hAbs; exact absurd (Finset.mem_univ i2) hAbs
      · intro k1 _ hk1
        refine Finset.sum_eq_zero fun k2 _ => by simp [hk1]
      · intro hAbs; exact absurd (Finset.mem_univ j1) hAbs
    have hR :
        (∑ k1 : Fin 3, ∑ k2 : Fin 3,
          (if i1 = k1 then g34GellMann b i2 k2 else 0) *
          (if k2 = j2 then g34GellMann a k1 j1 else 0)) =
        g34GellMann b i2 j2 * g34GellMann a i1 j1 := by
      rw [Finset.sum_eq_single i1]
      · rw [Finset.sum_eq_single j2]
        · simp
        · intro k2 _ hk2; simp [hk2]
        · intro hAbs; exact absurd (Finset.mem_univ j2) hAbs
      · intro k1 _ hk1
        refine Finset.sum_eq_zero fun k2 _ => by simp [Ne.symm hk1]
      · intro hAbs; exact absurd (Finset.mem_univ i1) hAbs
    rw [hL, hR, mul_comm]
  rw [hEq, sub_self]

private theorem g34_su3_swap_herm : g34Su3Swapᴴ = g34Su3Swap := by
  ext ⟨i1, i2⟩ ⟨j1, j2⟩
  simp only [Matrix.conjTranspose_apply, g34Su3Swap, Matrix.of_apply]
  by_cases h : i1 = j2 ∧ i2 = j1
  · have h' : j1 = i2 ∧ j2 = i1 := ⟨h.2.symm, h.1.symm⟩
    rw [ite_eq_left h', ite_eq_left h, star_one]
  · have h' : ¬(j1 = i2 ∧ j2 = i1) := fun ⟨h1, h2⟩ => h ⟨h2.symm, h1.symm⟩
    rw [ite_eq_right h', ite_eq_right h, star_zero]

private theorem g34_su3_swap_sq : g34Su3Swap * g34Su3Swap = 1 := by
  ext ⟨i1, i2⟩ ⟨j1, j2⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  simp only [g34Su3Swap, Matrix.of_apply, Matrix.one_apply, Prod.mk.injEq]
  rw [Finset.sum_eq_single i2]
  · rw [Finset.sum_eq_single i1]
    · by_cases h : i1 = j1 ∧ i2 = j2
      · simp [h.1, h.2]
      · have h' : ¬(i2 = j2 ∧ i1 = j1) := fun ⟨h2, h1⟩ => h ⟨h1, h2⟩
        simp [h, h']
    · intro k2 _ hk2
      simp [Ne.symm hk2]
    · intro hAbs; exact absurd (Finset.mem_univ i1) hAbs
  · intro k1 _ hk1
    refine Finset.sum_eq_zero fun k2 _ => by simp [Ne.symm hk1]
  · intro hAbs; exact absurd (Finset.mem_univ i2) hAbs

private theorem g34_su3_swap_intertwine (a : Fin 8) :
    g34Su3Swap * g34Su3Left a * g34Su3Swapᴴ = g34Su3Right a := by
  have hComm : g34Su3Swap * g34Su3Left a = g34Su3Right a * g34Su3Swap := by
    ext ⟨i1, i2⟩ ⟨j1, j2⟩
    rw [Matrix.mul_apply, Matrix.mul_apply, Fintype.sum_prod_type, Fintype.sum_prod_type]
    simp only [g34Su3Swap, g34Su3Left, g34Su3Right, Matrix.of_apply]
    have hL :
        (∑ k1 : Fin 3, ∑ k2 : Fin 3,
          (if i1 = k2 ∧ i2 = k1 then (1 : ℂ) else 0) *
          (if k2 = j2 then g34GellMann a k1 j1 else 0)) =
        if i1 = j2 then g34GellMann a i2 j1 else 0 := by
      rw [Finset.sum_eq_single i2]
      · rw [Finset.sum_eq_single i1]
        · simp
        · intro k2 _ hk2; simp [Ne.symm hk2]
        · intro hAbs; exact absurd (Finset.mem_univ i1) hAbs
      · intro k1 _ hk1
        refine Finset.sum_eq_zero fun k2 _ => by simp [Ne.symm hk1]
      · intro hAbs; exact absurd (Finset.mem_univ i2) hAbs
    have hR :
        (∑ k1 : Fin 3, ∑ k2 : Fin 3,
          (if i1 = k1 then g34GellMann a i2 k2 else 0) *
          (if k1 = j2 ∧ k2 = j1 then (1 : ℂ) else 0)) =
        if i1 = j2 then g34GellMann a i2 j1 else 0 := by
      rw [Finset.sum_eq_single i1]
      · rw [Finset.sum_eq_single j1]
        · simp
        · intro k2 _ hk2; simp [hk2]
        · intro hAbs; exact absurd (Finset.mem_univ j1) hAbs
      · intro k1 _ hk1
        refine Finset.sum_eq_zero fun k2 _ => by simp [Ne.symm hk1]
      · intro hAbs; exact absurd (Finset.mem_univ i1) hAbs
    rw [hL, hR]
  rw [hComm, Matrix.mul_assoc, g34_su3_swap_herm, g34_su3_swap_sq, Matrix.mul_one]

/-- Anti-fundamental `3bar` generators `-(T^a)ᵀ` of `su(3)` acting on the left rishon `r_L`. -/
noncomputable def g34Su3AntiFund (a : Fin 8) : Matrix (Fin 3) (Fin 3) ℂ :=
  -(g34GellMann a)ᵀ

/-- Left anti-fundamental `3bar` rishon generator `L̄^a = (-(T^a)ᵀ) ⊗ I_3` on `Fin 3 × Fin 3`. -/
noncomputable def g34Su3LeftBar (a : Fin 8) : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ :=
  Matrix.of fun i j => if i.2 = j.2 then g34Su3AntiFund a i.1 j.1 else 0

/-- Exact index embedding of a rishon pair `(i, j) : Fin 3 × Fin 3` into the 10-state single-link
    Fock basis `Fin 10` (`0 = |vac⟩`, `1 + 3 i + j = |i, j⟩`). -/
def g34FockIdx (i j : Fin 3) : Fin 10 :=
  ⟨1 + 3 * i.val + j.val, by omega⟩

/-- 10-state single-link Fock lift of the left anti-fundamental rishon generator `L̄^a`. -/
noncomputable def g34FockLeftBar (a : Fin 8) : Matrix (Fin 10) (Fin 10) ℂ :=
  Matrix.of fun p q =>
    if p.val = 0 ∨ q.val = 0 then 0
    else g34Su3LeftBar a
      (⟨(p.val - 1) / 3, by omega⟩, ⟨(p.val - 1) % 3, by omega⟩)
      (⟨(q.val - 1) / 3, by omega⟩, ⟨(q.val - 1) % 3, by omega⟩)

/-- 10-state single-link Fock lift of the right fundamental rishon generator `R^a`. -/
noncomputable def g34FockRight (a : Fin 8) : Matrix (Fin 10) (Fin 10) ℂ :=
  Matrix.of fun p q =>
    if p.val = 0 ∨ q.val = 0 then 0
    else g34Su3Right a
      (⟨(p.val - 1) / 3, by omega⟩, ⟨(p.val - 1) % 3, by omega⟩)
      (⟨(q.val - 1) / 3, by omega⟩, ⟨(q.val - 1) % 3, by omega⟩)

/-- Single-link `SU(3)` quantum-link rishon bilinear operator `U_{α β} = |α, β⟩⟨vac|` on `Fin 10`. -/
noncomputable def g34RishonU (α β : Fin 3) : Matrix (Fin 10) (Fin 10) ℂ :=
  Matrix.of fun p q => if p = g34FockIdx α β ∧ q = 0 then 1 else 0

private theorem g34_su3_antifund_herm (a : Fin 8) :
    (g34Su3AntiFund a)ᴴ = g34Su3AntiFund a := by
  ext i j
  simp only [Matrix.conjTranspose_apply, g34Su3AntiFund, Matrix.neg_apply,
    Matrix.transpose_apply, star_neg]
  have hH := congrArg (fun M : Matrix (Fin 3) (Fin 3) ℂ => M j i) (g34_gm_herm a)
  simp only [Matrix.conjTranspose_apply] at hH
  rw [hH]

private theorem g34_su3_antifund_trace (a : Fin 8) :
    Matrix.trace (g34Su3AntiFund a) = 0 := by
  have hEq : Matrix.trace (g34Su3AntiFund a) = -Matrix.trace (g34GellMann a) := by
    simp only [Matrix.trace, Matrix.diag_apply, g34Su3AntiFund, Matrix.neg_apply,
      Matrix.transpose_apply, Finset.sum_neg_distrib]
  rw [hEq, g34_gm_trace a, neg_zero]

private theorem g34_su3_antifund_comm (a b : Fin 8) :
    g34Su3AntiFund a * g34Su3AntiFund b - g34Su3AntiFund b * g34Su3AntiFund a =
      ∑ c : Fin 8, (Complex.I * g34Su3F a b c) • g34Su3AntiFund c := by
  ext i j
  have hComm := congrArg (fun M : Matrix (Fin 3) (Fin 3) ℂ => M j i) (g34_gm_comm_closure a b)
  simp only [Matrix.sub_apply, Matrix.mul_apply, Matrix.sum_apply, Matrix.smul_apply,
    smul_eq_mul, Fin.sum_univ_three] at hComm ⊢
  simp only [g34Su3AntiFund, Matrix.neg_apply, Matrix.transpose_apply, neg_mul, mul_neg, neg_neg,
    Finset.sum_neg_distrib]
  linear_combination -hComm

private theorem g34_su3_antifund_casimir :
    ∑ a : Fin 8, g34Su3AntiFund a * g34Su3AntiFund a =
      (4 / 3 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ) := by
  ext i j
  have hCas := congrArg (fun M : Matrix (Fin 3) (Fin 3) ℂ => M j i) g34_gm_casimir
  simp only [Matrix.sum_apply, Matrix.mul_apply, Matrix.smul_apply, Matrix.one_apply,
    smul_eq_mul, Fin.sum_univ_three] at hCas ⊢
  simp only [g34Su3AntiFund, Matrix.neg_apply, Matrix.transpose_apply, neg_mul, mul_neg, neg_neg]
  have hEqSum :
      (∑ a : Fin 8,
        (g34GellMann a 0 i * g34GellMann a j 0 +
         g34GellMann a 1 i * g34GellMann a j 1 +
         g34GellMann a 2 i * g34GellMann a j 2)) =
      (∑ a : Fin 8,
        (g34GellMann a j 0 * g34GellMann a 0 i +
         g34GellMann a j 1 * g34GellMann a 1 i +
         g34GellMann a j 2 * g34GellMann a 2 i)) :=
    Finset.sum_congr rfl fun a _ => by ring
  rw [hEqSum, hCas]
  by_cases h : i = j
  · subst h; rfl
  · have h' : j ≠ i := Ne.symm h
    rw [ite_eq_right h, ite_eq_right h']

private theorem g34_su3_leftBar_mul (a b : Fin 8) :
    g34Su3LeftBar a * g34Su3LeftBar b =
      Matrix.of fun i j => if i.2 = j.2 then (g34Su3AntiFund a * g34Su3AntiFund b) i.1 j.1 else 0 := by
  ext ⟨i1, i2⟩ ⟨j1, j2⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  simp only [g34Su3LeftBar, Matrix.of_apply]
  by_cases h2 : i2 = j2
  · subst h2
    simp only [↓reduceIte, Matrix.mul_apply]
    refine Finset.sum_congr rfl fun k1 _ => ?_
    rw [Finset.sum_eq_single i2]
    · simp
    · intro k2 _ hk2; simp [hk2]
    · intro hAbs; exact absurd (Finset.mem_univ i2) hAbs
  · simp only [h2, ↓reduceIte]
    refine Finset.sum_eq_zero fun k1 _ => Finset.sum_eq_zero fun k2 _ => ?_
    by_cases hk : i2 = k2
    · subst hk; simp [h2]
    · simp [hk]

private theorem g34_su3_leftBar_right_comm (a b : Fin 8) :
    g34Su3LeftBar a * g34Su3Right b - g34Su3Right b * g34Su3LeftBar a = 0 := by
  have hEq : g34Su3LeftBar a * g34Su3Right b = g34Su3Right b * g34Su3LeftBar a := by
    ext ⟨i1, i2⟩ ⟨j1, j2⟩
    rw [Matrix.mul_apply, Matrix.mul_apply, Fintype.sum_prod_type, Fintype.sum_prod_type]
    simp only [g34Su3LeftBar, g34Su3Right, Matrix.of_apply]
    have hL :
        (∑ k1 : Fin 3, ∑ k2 : Fin 3,
          (if i2 = k2 then g34Su3AntiFund a i1 k1 else 0) *
          (if k1 = j1 then g34GellMann b k2 j2 else 0)) =
        g34Su3AntiFund a i1 j1 * g34GellMann b i2 j2 := by
      rw [Finset.sum_eq_single j1]
      · rw [Finset.sum_eq_single i2]
        · simp
        · intro k2 _ hk2; simp [Ne.symm hk2]
        · intro hAbs; exact absurd (Finset.mem_univ i2) hAbs
      · intro k1 _ hk1
        refine Finset.sum_eq_zero fun k2 _ => by simp [hk1]
      · intro hAbs; exact absurd (Finset.mem_univ j1) hAbs
    have hR :
        (∑ k1 : Fin 3, ∑ k2 : Fin 3,
          (if i1 = k1 then g34GellMann b i2 k2 else 0) *
          (if k2 = j2 then g34Su3AntiFund a k1 j1 else 0)) =
        g34GellMann b i2 j2 * g34Su3AntiFund a i1 j1 := by
      rw [Finset.sum_eq_single i1]
      · rw [Finset.sum_eq_single j2]
        · simp
        · intro k2 _ hk2; simp [hk2]
        · intro hAbs; exact absurd (Finset.mem_univ j2) hAbs
      · intro k1 _ hk1
        refine Finset.sum_eq_zero fun k2 _ => by simp [Ne.symm hk1]
      · intro hAbs; exact absurd (Finset.mem_univ i1) hAbs
    rw [hL, hR, mul_comm]
  rw [hEq, sub_self]

private theorem g34_fockIdx_val_ne_zero (α β : Fin 3) : (g34FockIdx α β).val ≠ 0 := by
  simp only [g34FockIdx]
  omega

private theorem g34_fockIdx_div (α β : Fin 3) : ((g34FockIdx α β).val - 1) / 3 = α.val := by
  simp only [g34FockIdx]
  omega

private theorem g34_fockIdx_mod (α β : Fin 3) : ((g34FockIdx α β).val - 1) % 3 = β.val := by
  simp only [g34FockIdx]
  omega

private theorem g34_fockIdx_inj (α β γ δ : Fin 3) :
    g34FockIdx α β = g34FockIdx γ δ ↔ α = γ ∧ β = δ := by
  constructor
  · intro h
    have hv : (g34FockIdx α β).val = (g34FockIdx γ δ).val := congrArg Fin.val h
    simp only [g34FockIdx] at hv
    exact ⟨Fin.ext (by omega), Fin.ext (by omega)⟩
  · rintro ⟨rfl, rfl⟩
    rfl

private theorem g34_fockIdx_recover (p : Fin 10) (hp : p.val ≠ 0) :
    g34FockIdx ⟨(p.val - 1) / 3, by omega⟩ ⟨(p.val - 1) % 3, by omega⟩ = p := by
  exact Fin.ext (by simp only [g34FockIdx]; omega)

private theorem g34_fock_leftBar_comm_u (a : Fin 8) (α β : Fin 3) :
    g34FockLeftBar a * g34RishonU α β - g34RishonU α β * g34FockLeftBar a =
      -(∑ γ : Fin 3, g34GellMann a α γ • g34RishonU γ β) := by
  ext p q
  rw [Matrix.sub_apply, Matrix.neg_apply, Matrix.sum_apply, Matrix.mul_apply, Matrix.mul_apply]
  have hRL : (∑ r : Fin 10, g34RishonU α β p r * g34FockLeftBar a r q) = 0 := by
    refine Finset.sum_eq_zero fun r _ => ?_
    by_cases hr : r = 0
    · subst hr
      simp only [g34FockLeftBar, Matrix.of_apply]
      have hCond : (0 : Fin 10).val = 0 ∨ q.val = 0 := Or.inl rfl
      rw [ite_eq_left hCond, mul_zero]
    · simp only [g34RishonU, Matrix.of_apply]
      rw [ite_eq_right (fun h => hr h.2), zero_mul]
  have hLR : (∑ r : Fin 10, g34FockLeftBar a p r * g34RishonU α β r q) =
      if q = 0 then g34FockLeftBar a p (g34FockIdx α β) else 0 := by
    rw [Finset.sum_eq_single (g34FockIdx α β)]
    · simp only [g34RishonU, Matrix.of_apply]
      by_cases hq : q = 0
      · simp [hq]
      · rw [ite_eq_right (fun h => hq h.2), ite_eq_right hq, mul_zero]
    · intro r _ hr
      simp only [g34RishonU, Matrix.of_apply]
      rw [ite_eq_right (fun h => hr h.1), mul_zero]
    · intro hAbs
      exact absurd (Finset.mem_univ (g34FockIdx α β)) hAbs
  rw [hLR, hRL, sub_zero]
  by_cases hq : q = 0
  · subst hq
    rw [ite_eq_left (rfl : (0 : Fin 10) = 0)]
    by_cases hp : p.val = 0
    · have hp0 : p = 0 := Fin.ext hp
      subst hp0
      simp only [g34FockLeftBar, Matrix.of_apply]
      have hCond : (0 : Fin 10).val = 0 ∨ (g34FockIdx α β).val = 0 := Or.inl rfl
      rw [ite_eq_left hCond]
      symm
      rw [neg_eq_zero]
      refine Finset.sum_eq_zero fun γ _ => ?_
      simp only [Matrix.smul_apply, smul_eq_mul, g34RishonU, Matrix.of_apply]
      have hNe : (0 : Fin 10) ≠ g34FockIdx γ β := by
        intro hEq
        have hv := congrArg Fin.val hEq
        simp only [Fin.val_zero, g34FockIdx] at hv
        omega
      rw [ite_eq_right (fun h => hNe h.1), mul_zero]
    · let k : Fin 3 := ⟨(p.val - 1) / 3, by omega⟩
      let l : Fin 3 := ⟨(p.val - 1) % 3, by omega⟩
      have hpEq : p = g34FockIdx k l := (g34_fockIdx_recover p hp).symm
      have hQNe : (g34FockIdx α β).val ≠ 0 := g34_fockIdx_val_ne_zero α β
      have hLHS : g34FockLeftBar a p (g34FockIdx α β) =
          if l = β then -(g34GellMann a α k) else 0 := by
        simp only [g34FockLeftBar, Matrix.of_apply]
        rw [ite_eq_right (fun h => h.elim hp hQNe)]
        simp only [g34Su3LeftBar, Matrix.of_apply, g34Su3AntiFund, Matrix.neg_apply,
          Matrix.transpose_apply]
        have hDiv : (⟨((g34FockIdx α β).val - 1) / 3, by omega⟩ : Fin 3) = α :=
          Fin.ext (g34_fockIdx_div α β)
        have hMod : (⟨((g34FockIdx α β).val - 1) % 3, by omega⟩ : Fin 3) = β :=
          Fin.ext (g34_fockIdx_mod α β)
        rw [hDiv, hMod]
      have hRHS : (∑ γ : Fin 3, (g34GellMann a α γ • g34RishonU γ β) p 0) =
          if l = β then g34GellMann a α k else 0 := by
        rw [Finset.sum_eq_single k]
        · simp only [Matrix.smul_apply, smul_eq_mul, g34RishonU, Matrix.of_apply]
          by_cases hl : l = β
          · simp [hpEq, hl]
          · rw [ite_eq_right (fun h => hl (((g34_fockIdx_inj k l k β).mp (hpEq.symm.trans h.1)).2)),
              ite_eq_right hl, mul_zero]
        · intro γ _ hγ
          simp only [Matrix.smul_apply, smul_eq_mul, g34RishonU, Matrix.of_apply]
          rw [ite_eq_right (fun h => hγ (((g34_fockIdx_inj k l γ β).mp (hpEq.symm.trans h.1)).1).symm),
            mul_zero]
        · intro hAbs
          exact absurd (Finset.mem_univ k) hAbs
      rw [hLHS, hRHS]
      by_cases hl : l = β
      · rw [ite_eq_left hl, ite_eq_left hl]
      · rw [ite_eq_right hl, ite_eq_right hl, neg_zero]
  · rw [ite_eq_right hq]
    symm
    rw [neg_eq_zero]
    refine Finset.sum_eq_zero fun γ _ => ?_
    simp only [Matrix.smul_apply, smul_eq_mul, g34RishonU, Matrix.of_apply]
    rw [ite_eq_right (fun h => hq h.2), mul_zero]

private theorem g34_fock_right_comm_u (a : Fin 8) (α β : Fin 3) :
    g34FockRight a * g34RishonU α β - g34RishonU α β * g34FockRight a =
      ∑ γ : Fin 3, g34GellMann a γ β • g34RishonU α γ := by
  ext p q
  rw [Matrix.sub_apply, Matrix.sum_apply, Matrix.mul_apply, Matrix.mul_apply]
  have hRL : (∑ r : Fin 10, g34RishonU α β p r * g34FockRight a r q) = 0 := by
    refine Finset.sum_eq_zero fun r _ => ?_
    by_cases hr : r = 0
    · subst hr
      simp only [g34FockRight, Matrix.of_apply]
      have hCond : (0 : Fin 10).val = 0 ∨ q.val = 0 := Or.inl rfl
      rw [ite_eq_left hCond, mul_zero]
    · simp only [g34RishonU, Matrix.of_apply]
      rw [ite_eq_right (fun h => hr h.2), zero_mul]
  have hLR : (∑ r : Fin 10, g34FockRight a p r * g34RishonU α β r q) =
      if q = 0 then g34FockRight a p (g34FockIdx α β) else 0 := by
    rw [Finset.sum_eq_single (g34FockIdx α β)]
    · simp only [g34RishonU, Matrix.of_apply]
      by_cases hq : q = 0
      · simp [hq]
      · rw [ite_eq_right (fun h => hq h.2), ite_eq_right hq, mul_zero]
    · intro r _ hr
      simp only [g34RishonU, Matrix.of_apply]
      rw [ite_eq_right (fun h => hr h.1), mul_zero]
    · intro hAbs
      exact absurd (Finset.mem_univ (g34FockIdx α β)) hAbs
  rw [hLR, hRL, sub_zero]
  by_cases hq : q = 0
  · subst hq
    rw [ite_eq_left (rfl : (0 : Fin 10) = 0)]
    by_cases hp : p.val = 0
    · have hp0 : p = 0 := Fin.ext hp
      subst hp0
      simp only [g34FockRight, Matrix.of_apply]
      have hCond : (0 : Fin 10).val = 0 ∨ (g34FockIdx α β).val = 0 := Or.inl rfl
      rw [ite_eq_left hCond]
      symm
      refine Finset.sum_eq_zero fun γ _ => ?_
      simp only [Matrix.smul_apply, smul_eq_mul, g34RishonU, Matrix.of_apply]
      have hNe : (0 : Fin 10) ≠ g34FockIdx α γ := by
        intro hEq
        have hv := congrArg Fin.val hEq
        simp only [Fin.val_zero, g34FockIdx] at hv
        omega
      rw [ite_eq_right (fun h => hNe h.1), mul_zero]
    · let k : Fin 3 := ⟨(p.val - 1) / 3, by omega⟩
      let l : Fin 3 := ⟨(p.val - 1) % 3, by omega⟩
      have hpEq : p = g34FockIdx k l := (g34_fockIdx_recover p hp).symm
      have hQNe : (g34FockIdx α β).val ≠ 0 := g34_fockIdx_val_ne_zero α β
      have hLHS : g34FockRight a p (g34FockIdx α β) =
          if k = α then g34GellMann a l β else 0 := by
        simp only [g34FockRight, Matrix.of_apply]
        rw [ite_eq_right (fun h => h.elim hp hQNe)]
        simp only [g34Su3Right, Matrix.of_apply]
        have hDiv : (⟨((g34FockIdx α β).val - 1) / 3, by omega⟩ : Fin 3) = α :=
          Fin.ext (g34_fockIdx_div α β)
        have hMod : (⟨((g34FockIdx α β).val - 1) % 3, by omega⟩ : Fin 3) = β :=
          Fin.ext (g34_fockIdx_mod α β)
        rw [hDiv, hMod]
      have hRHS : (∑ γ : Fin 3, (g34GellMann a γ β • g34RishonU α γ) p 0) =
          if k = α then g34GellMann a l β else 0 := by
        rw [Finset.sum_eq_single l]
        · simp only [Matrix.smul_apply, smul_eq_mul, g34RishonU, Matrix.of_apply]
          by_cases hk : k = α
          · simp [hpEq, hk]
          · rw [ite_eq_right (fun h => hk (((g34_fockIdx_inj k l α l).mp (hpEq.symm.trans h.1)).1)),
              ite_eq_right hk, mul_zero]
        · intro γ _ hγ
          simp only [Matrix.smul_apply, smul_eq_mul, g34RishonU, Matrix.of_apply]
          rw [ite_eq_right (fun h => hγ (((g34_fockIdx_inj k l α γ).mp (hpEq.symm.trans h.1)).2).symm),
            mul_zero]
        · intro hAbs
          exact absurd (Finset.mem_univ l) hAbs
      rw [hLHS, hRHS]
  · rw [ite_eq_right hq]
    symm
    refine Finset.sum_eq_zero fun γ _ => ?_
    simp only [Matrix.smul_apply, smul_eq_mul, g34RishonU, Matrix.of_apply]
    rw [ite_eq_right (fun h => hq h.2), mul_zero]

private theorem g34_colMat3_mulVec (g : Matrix (Fin 3) (Fin 3) ℂ) (v1 v2 v3 : Fin 3 → ℂ) :
    g34ColMat3 (g.mulVec v1) (g.mulVec v2) (g.mulVec v3) = g * g34ColMat3 v1 v2 v3 := by
  ext i j
  fin_cases j <;> simp [g34ColMat3, Matrix.mul_apply, Matrix.mulVec, dotProduct]

/-- Headline Theorem 4 (`SU(3)` Quantum-Link Rishon Algebra, Anti-Fundamental `3bar` Covariance,
    Meson Bilinear & 3-Quark Baryon Singlet Invariance):
    1. Exact mutual commutativity `[L^a, R^b] = 0` and `[L̄^a, R^b] = 0` for all `a, b : Fin 8`.
    2. Exact unitarity and Hermiticity of `P_swap`, plus exact left-right intertwining
       `P_swap * L^a * P_swapᴴ = R^a` for all `a : Fin 8`.
    3. Exact anti-fundamental `3bar` Lie algebra (`-(T^a)ᵀ` Hermitian, traceless, closed with
       the same `su(3)` structure constants, Casimir `4/3`) and exact left/right/anti-fundamental
       quadratic Casimirs `∑ L^a L^a = ∑ L̄^a L̄^a = ∑ R^a R^a = (4 / 3) • I_9`.
    4. Exact quantum-link bilinear covariance algebra on the 10-state single-link rishon Fock
       space: `[L̄_fock^a, U_{αβ}] = -∑ γ, T^a_{αγ} • U_{γβ}` and
       `[R_fock^a, U_{αβ}] = +∑ γ, T^a_{γβ} • U_{αγ}` for all `a : Fin 8`, `α, β : Fin 3`.
    5. Exact local `SU(3)` gauge invariance of the covariant meson hopping bilinear
       `(g_u ψ)ᴴ (g_u U g_vᴴ) (g_v χ) = ψᴴ U χ` for all unitary `g_u, g_v`.
    6. Exact 3-quark antisymmetric baryon singlet invariance `ε(g v_1, g v_2, g v_3) = det(g) ε(v_1, v_2, v_3)`
       (equaling `ε(v_1, v_2, v_3)` whenever `g.det = 1`), explicit Levi-Civita expansion,
       antisymmetry, unit RGB normalization `= 1`, and a `det = -1` negative control (`≠ 1`). -/
theorem thm_g34_su3_rishon_link_and_baryon_singlet :
    ((∀ a b : Fin 8, g34Su3Left a * g34Su3Right b - g34Su3Right b * g34Su3Left a = 0) ∧
     (∀ a b : Fin 8, g34Su3LeftBar a * g34Su3Right b - g34Su3Right b * g34Su3LeftBar a = 0)) ∧
    ((g34Su3Swapᴴ = g34Su3Swap ∧ g34Su3Swapᴴ * g34Su3Swap = 1) ∧
     (∀ a : Fin 8, g34Su3Swap * g34Su3Left a * g34Su3Swapᴴ = g34Su3Right a)) ∧
    (((∀ a : Fin 8, (g34Su3AntiFund a)ᴴ = g34Su3AntiFund a ∧ Matrix.trace (g34Su3AntiFund a) = 0) ∧
      (∀ a b : Fin 8,
         g34Su3AntiFund a * g34Su3AntiFund b - g34Su3AntiFund b * g34Su3AntiFund a =
           ∑ c : Fin 8, (Complex.I * g34Su3F a b c) • g34Su3AntiFund c)) ∧
     (∑ a : Fin 8, g34Su3Left a * g34Su3Left a =
        (4 / 3 : ℂ) • (1 : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ)) ∧
     (∑ a : Fin 8, g34Su3LeftBar a * g34Su3LeftBar a =
        (4 / 3 : ℂ) • (1 : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ)) ∧
     (∑ a : Fin 8, g34Su3Right a * g34Su3Right a =
        (4 / 3 : ℂ) • (1 : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ))) ∧
    ((∀ (a : Fin 8) (α β : Fin 3),
        g34FockLeftBar a * g34RishonU α β - g34RishonU α β * g34FockLeftBar a =
          -(∑ γ : Fin 3, g34GellMann a α γ • g34RishonU γ β)) ∧
     (∀ (a : Fin 8) (α β : Fin 3),
        g34FockRight a * g34RishonU α β - g34RishonU α β * g34FockRight a =
          ∑ γ : Fin 3, g34GellMann a γ β • g34RishonU α γ)) ∧
    (∀ (gu gv U : Matrix (Fin 3) (Fin 3) ℂ) (psi chi : Matrix (Fin 3) (Fin 1) ℂ),
      guᴴ * gu = 1 → gvᴴ * gv = 1 →
      (gu * psi)ᴴ * (gu * U * gvᴴ) * (gv * chi) = psiᴴ * U * chi) ∧
    ((∀ (g : Matrix (Fin 3) (Fin 3) ℂ) (v1 v2 v3 : Fin 3 → ℂ),
        g34BaryonForm (g.mulVec v1) (g.mulVec v2) (g.mulVec v3) =
          g.det * g34BaryonForm v1 v2 v3) ∧
     (∀ (g : Matrix (Fin 3) (Fin 3) ℂ) (v1 v2 v3 : Fin 3 → ℂ), g.det = 1 →
        g34BaryonForm (g.mulVec v1) (g.mulVec v2) (g.mulVec v3) = g34BaryonForm v1 v2 v3) ∧
     (∀ v1 v2 v3 : Fin 3 → ℂ,
        g34BaryonForm v1 v2 v3 =
          v1 0 * v2 1 * v3 2 + v1 1 * v2 2 * v3 0 + v1 2 * v2 0 * v3 1 -
          v1 0 * v2 2 * v3 1 - v1 1 * v2 0 * v3 2 - v1 2 * v2 1 * v3 0) ∧
     (∀ v1 v2 v3 : Fin 3 → ℂ, g34BaryonForm v2 v1 v3 = -g34BaryonForm v1 v2 v3) ∧
     (g34BaryonForm (g34ColorBasis 0) (g34ColorBasis 1) (g34ColorBasis 2) = 1 ∧
      g34BaryonForm (((-1 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)).mulVec (g34ColorBasis 0))
                    (((-1 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)).mulVec (g34ColorBasis 1))
                    (((-1 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)).mulVec (g34ColorBasis 2)) ≠ 1)) := by
  have hCasL :
      ∑ a : Fin 8, g34Su3Left a * g34Su3Left a =
        (4 / 3 : ℂ) • (1 : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ) := by
    ext ⟨i1, i2⟩ ⟨j1, j2⟩
    rw [Matrix.sum_apply]
    simp_rw [g34_su3_left_mul, Matrix.of_apply]
    simp only [Matrix.smul_apply, Matrix.one_apply, Prod.mk.injEq, smul_eq_mul]
    by_cases h2 : i2 = j2
    · simp only [h2, ↓reduceIte, and_true]
      have hEntry := congrArg (fun M : Matrix (Fin 3) (Fin 3) ℂ => M i1 j1) g34_gm_casimir
      simpa only [Matrix.sum_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul] using hEntry
    · simp [h2]
  have hCasLBar :
      ∑ a : Fin 8, g34Su3LeftBar a * g34Su3LeftBar a =
        (4 / 3 : ℂ) • (1 : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ) := by
    ext ⟨i1, i2⟩ ⟨j1, j2⟩
    rw [Matrix.sum_apply]
    simp_rw [g34_su3_leftBar_mul, Matrix.of_apply]
    simp only [Matrix.smul_apply, Matrix.one_apply, Prod.mk.injEq, smul_eq_mul]
    by_cases h2 : i2 = j2
    · simp only [h2, ↓reduceIte, and_true]
      have hEntry := congrArg (fun M : Matrix (Fin 3) (Fin 3) ℂ => M i1 j1) g34_su3_antifund_casimir
      simpa only [Matrix.sum_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul] using hEntry
    · simp [h2]
  have hCasR :
      ∑ a : Fin 8, g34Su3Right a * g34Su3Right a =
        (4 / 3 : ℂ) • (1 : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ) := by
    ext ⟨i1, i2⟩ ⟨j1, j2⟩
    rw [Matrix.sum_apply]
    simp_rw [g34_su3_right_mul, Matrix.of_apply]
    simp only [Matrix.smul_apply, Matrix.one_apply, Prod.mk.injEq, smul_eq_mul]
    by_cases h1 : i1 = j1
    · simp only [h1, ↓reduceIte, true_and]
      have hEntry := congrArg (fun M : Matrix (Fin 3) (Fin 3) ℂ => M i2 j2) g34_gm_casimir
      simpa only [Matrix.sum_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul] using hEntry
    · simp [h1]
  have hMeson : ∀ (gu gv U : Matrix (Fin 3) (Fin 3) ℂ) (psi chi : Matrix (Fin 3) (Fin 1) ℂ),
      guᴴ * gu = 1 → gvᴴ * gv = 1 →
      (gu * psi)ᴴ * (gu * U * gvᴴ) * (gv * chi) = psiᴴ * U * chi := by
    intro gu gv U psi chi hgu hgv
    rw [Matrix.conjTranspose_mul]
    calc psiᴴ * guᴴ * (gu * U * gvᴴ) * (gv * chi)
        = psiᴴ * (guᴴ * gu) * U * (gvᴴ * gv) * chi := by simp only [Matrix.mul_assoc]
      _ = psiᴴ * (1 : Matrix (Fin 3) (Fin 3) ℂ) * U * (1 : Matrix (Fin 3) (Fin 3) ℂ) * chi := by
          rw [hgu, hgv]
      _ = psiᴴ * U * chi := by simp only [Matrix.mul_one]
  have hBaryonDet : ∀ (g : Matrix (Fin 3) (Fin 3) ℂ) (v1 v2 v3 : Fin 3 → ℂ),
      g34BaryonForm (g.mulVec v1) (g.mulVec v2) (g.mulVec v3) =
        g.det * g34BaryonForm v1 v2 v3 := by
    intro g v1 v2 v3
    unfold g34BaryonForm
    rw [g34_colMat3_mulVec, Matrix.det_mul]
  have hBaryonLC : ∀ v1 v2 v3 : Fin 3 → ℂ,
      g34BaryonForm v1 v2 v3 =
        v1 0 * v2 1 * v3 2 + v1 1 * v2 2 * v3 0 + v1 2 * v2 0 * v3 1 -
        v1 0 * v2 2 * v3 1 - v1 1 * v2 0 * v3 2 - v1 2 * v2 1 * v3 0 := by
    intro v1 v2 v3
    unfold g34BaryonForm
    rw [Matrix.det_fin_three]
    simp only [g34ColMat3, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
    ring
  have hBaryonAnti : ∀ v1 v2 v3 : Fin 3 → ℂ,
      g34BaryonForm v2 v1 v3 = -g34BaryonForm v1 v2 v3 := by
    intro v1 v2 v3
    rw [hBaryonLC, hBaryonLC]
    ring
  have hBaryonRGB : g34BaryonForm (g34ColorBasis 0) (g34ColorBasis 1) (g34ColorBasis 2) = 1 := by
    rw [hBaryonLC]
    simp [g34ColorBasis]
  have hBaryonCtrl :
      g34BaryonForm (((-1 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)).mulVec (g34ColorBasis 0))
                    (((-1 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)).mulVec (g34ColorBasis 1))
                    (((-1 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)).mulVec (g34ColorBasis 2)) ≠ 1 := by
    rw [hBaryonDet, hBaryonRGB, mul_one, Matrix.det_smul, Fintype.card_fin, Matrix.det_one]
    norm_num
  refine ⟨⟨g34_su3_lr_comm, g34_su3_leftBar_right_comm⟩,
    ⟨⟨g34_su3_swap_herm, by rw [g34_su3_swap_herm, g34_su3_swap_sq]⟩, g34_su3_swap_intertwine⟩,
    ⟨⟨fun a => ⟨g34_su3_antifund_herm a, g34_su3_antifund_trace a⟩, g34_su3_antifund_comm⟩,
      hCasL, hCasLBar, hCasR⟩,
    ⟨g34_fock_leftBar_comm_u, g34_fock_right_comm_u⟩,
    hMeson, hBaryonDet, ?_, hBaryonLC, hBaryonAnti, hBaryonRGB, hBaryonCtrl⟩
  intro g v1 v2 v3 hDet
  rw [hBaryonDet, hDet, one_mul]

/-! ## Section 5: Native Eisenstein `Δ(27) = ⟨X, Z, ω I_3⟩ < SU(3)` Subgroup and Plaquette Covariance -/

/-- Exact complex primitive cube root of unity `ω = -1/2 + i √3 / 2`. -/
noncomputable def g34OmegaC : ℂ :=
  (-1 / 2 : ℂ) + (1 / 2 : ℂ) * Complex.I * g34Sqrt3C

/-- Canonical `StarRing` embedding of Vibe's Eisenstein integers `Vibe.Eis` into `ℂ`. -/
noncomputable def g34EisToC (z : Eis) : ℂ :=
  (z.a : ℂ) + (z.b : ℂ) * g34OmegaC

private theorem g34_omegaC_sq : g34OmegaC ^ 2 = -1 - g34OmegaC := by
  have hI0 : Complex.I ^ 2 + 1 = 0 := by linear_combination Complex.I_sq
  have hS0 : g34Sqrt3C ^ 2 - 3 = 0 := by linear_combination g34_sqrt3C_sq
  unfold g34OmegaC
  linear_combination (1 / 4 : ℂ) * g34Sqrt3C ^ 2 * hI0 - (1 / 4 : ℂ) * hS0

private theorem g34_star_omegaC : star g34OmegaC = -1 - g34OmegaC := by
  have hHalf : star (1 / 2 : ℂ) = (1 / 2 : ℂ) := by
    rw [show (1 / 2 : ℂ) = ((1 / 2 : ℝ) : ℂ) by norm_num, Complex.star_def, Complex.conj_ofReal]
  have hNegHalf : star (-1 / 2 : ℂ) = (-1 / 2 : ℂ) := by
    rw [show (-1 / 2 : ℂ) = ((-1 / 2 : ℝ) : ℂ) by norm_num, Complex.star_def, Complex.conj_ofReal]
  have hSqrt3 : star g34Sqrt3C = g34Sqrt3C := by
    rw [g34Sqrt3C, Complex.star_def, Complex.conj_ofReal]
  unfold g34OmegaC
  rw [star_add, star_mul, star_mul, hNegHalf, hHalf, hSqrt3, Complex.star_def, Complex.conj_I]
  ring

private theorem g34_eisToC_zero : g34EisToC Eis.zero = 0 := by
  simp [g34EisToC, Eis.zero]

private theorem g34_eisToC_one : g34EisToC Eis.one = 1 := by
  simp [g34EisToC, Eis.one]

private theorem g34_eisToC_omega : g34EisToC Eis.omega = g34OmegaC := by
  simp [g34EisToC, Eis.omega]

private theorem g34_eisToC_add (x y : Eis) :
    g34EisToC (Eis.add x y) = g34EisToC x + g34EisToC y := by
  simp only [g34EisToC, Eis.add, Int.cast_add]
  ring

private theorem g34_eisToC_sub (x y : Eis) :
    g34EisToC (Eis.sub x y) = g34EisToC x - g34EisToC y := by
  simp only [g34EisToC, Eis.sub, Int.cast_sub]
  ring

private theorem g34_eisToC_mul (x y : Eis) :
    g34EisToC (Eis.mul x y) = g34EisToC x * g34EisToC y := by
  simp only [g34EisToC, Eis.mul, Int.cast_sub, Int.cast_add, Int.cast_mul]
  linear_combination -(x.b : ℂ) * (y.b : ℂ) * g34_omegaC_sq

private theorem g34_eisToC_conj (x : Eis) :
    g34EisToC (Eis.conj x) = star (g34EisToC x) := by
  have hInt : ∀ k : ℤ, star (k : ℂ) = (k : ℂ) := fun k => by
    rw [Complex.star_def]
    simp
  simp only [g34EisToC, Eis.conj, Int.cast_sub, Int.cast_neg]
  rw [star_add, star_mul, hInt x.a, hInt x.b, g34_star_omegaC]
  ring

/-- Eisenstein cube-root power `ω^(k mod 3)` in `Vibe.Eis`. -/
def g34EisOmegaPow (k : ℕ) : Eis :=
  match k % 3 with
  | 0 => Eis.one
  | 1 => Eis.omega
  | _ => Eis.omega2

/-- Exact `Δ(27)` group multiplication on `Fin 27` (`g = 9 a + 3 b + c` encodes `ω^c X^a Z^b`
    with `X Z = ω Z X` and `Z X = ω^2 X Z`). -/
def g34Delta27Mul (g h : Fin 27) : Fin 27 :=
  let a := g.val / 9
  let b := (g.val / 3) % 3
  let c := g.val % 3
  let a' := h.val / 9
  let b' := (h.val / 3) % 3
  let c' := h.val % 3
  let a2 := (a + a') % 3
  let b2 := (b + b') % 3
  let c2 := (c + c' + 2 * b * a') % 3
  ⟨9 * a2 + 3 * b2 + c2, by omega⟩

/-- Exact inverse map on `Δ(27)` (`(ω^c X^a Z^b)⁻¹ = ω^(-c + 2 a b) X^(-a) Z^(-b)`). -/
def g34Delta27Inv (g : Fin 27) : Fin 27 :=
  let a := g.val / 9
  let b := (g.val / 3) % 3
  let c := g.val % 3
  let a2 := (3 - a) % 3
  let b2 := (3 - b) % 3
  let c2 := (3 - c + 2 * a * b) % 3
  ⟨9 * a2 + 3 * b2 + c2, by omega⟩

/-- Native Eisenstein `3 x 3` matrix representation of `Δ(27) = ⟨X, Z, ω I_3⟩` over `Vibe.Eis`. -/
def g34Delta27MatEis (g : Fin 27) (i j : Fin 3) : Eis :=
  if (i.val + g.val / 9) % 3 = j.val then
    g34EisOmegaPow (g.val % 3 + (g.val / 3) % 3 * j.val)
  else Eis.zero

/-- Faithful unitary `3 x 3` complex matrix representation of `Δ(27) < SU(3)` obtained by
    embedding `g34Delta27MatEis` via `g34EisToC`. -/
noncomputable def g34Delta27Mat (g : Fin 27) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j => g34EisToC (g34Delta27MatEis g i j)

private def g34Mat3EisMul (A B : Fin 3 → Fin 3 → Eis) (i j : Fin 3) : Eis :=
  Eis.add (Eis.add (Eis.mul (A i 0) (B 0 j)) (Eis.mul (A i 1) (B 1 j)))
    (Eis.mul (A i 2) (B 2 j))

private def g34Mat3EisDet (A : Fin 3 → Fin 3 → Eis) : Eis :=
  Eis.sub
    (Eis.add
      (Eis.sub (Eis.mul (A 0 0) (Eis.sub (Eis.mul (A 1 1) (A 2 2)) (Eis.mul (A 1 2) (A 2 1))))
               (Eis.mul (A 0 1) (Eis.sub (Eis.mul (A 1 0) (A 2 2)) (Eis.mul (A 1 2) (A 2 0)))))
      (Eis.mul (A 0 2) (Eis.sub (Eis.mul (A 1 0) (A 2 1)) (Eis.mul (A 1 1) (A 2 0)))))
    Eis.zero

private theorem g34_d27_inv_left : ∀ g : Fin 27, g34Delta27Mul (g34Delta27Inv g) g = 0 := by
  decide

private theorem g34_d27_inv_right : ∀ g : Fin 27, g34Delta27Mul g (g34Delta27Inv g) = 0 := by
  decide

private theorem g34_d27_adj_eis :
    ∀ (g : Fin 27) (i j : Fin 3),
      Eis.conj (g34Delta27MatEis g j i) = g34Delta27MatEis (g34Delta27Inv g) i j := by
  decide

private theorem g34_d27_det_eis :
    ∀ g : Fin 27, g34Mat3EisDet (g34Delta27MatEis g) = Eis.one := by
  decide

private theorem g34_eisOmegaPow_mul (m n : ℕ) :
    Eis.mul (g34EisOmegaPow m) (g34EisOmegaPow n) = g34EisOmegaPow (m + n) := by
  have h3 : ∀ r1 r2 : Fin 3,
      Eis.mul (g34EisOmegaPow r1.val) (g34EisOmegaPow r2.val) =
        g34EisOmegaPow ((r1.val + r2.val) % 3) := by
    decide
  have hMod : (m + n) % 3 = (m % 3 + n % 3) % 3 := Nat.add_mod m n 3
  have hL : g34EisOmegaPow m = g34EisOmegaPow (m % 3) := by
    unfold g34EisOmegaPow
    rw [Nat.mod_mod]
  have hR : g34EisOmegaPow n = g34EisOmegaPow (n % 3) := by
    unfold g34EisOmegaPow
    rw [Nat.mod_mod]
  have hS : g34EisOmegaPow (m + n) = g34EisOmegaPow ((m % 3 + n % 3) % 3) := by
    unfold g34EisOmegaPow
    rw [hMod, Nat.mod_mod]
  rw [hL, hR, hS]
  exact h3 ⟨m % 3, Nat.mod_lt m (by decide)⟩ ⟨n % 3, Nat.mod_lt n (by decide)⟩

private theorem g34_d27_mul_eis (g h : Fin 27) (i j : Fin 3) :
    g34Mat3EisMul (g34Delta27MatEis g) (g34Delta27MatEis h) i j =
      g34Delta27MatEis (g34Delta27Mul g h) i j := by
  have hModEq :
      ∀ (a b c a' b' c' iv jv : ℕ),
        b < 3 → b' < 3 →
        (((iv + a) % 3 + a') % 3 = jv) →
        (c + b * ((iv + a) % 3) + (c' + b' * jv)) % 3 =
        ((c + c' + 2 * b * a') % 3 + (b + b') % 3 * jv) % 3 := by
    intro a b c a' b' c' iv jv hb hb' hMatch
    have hB : b = 0 ∨ b = 1 ∨ b = 2 := by omega
    have hB' : b' = 0 ∨ b' = 1 ∨ b' = 2 := by omega
    rcases hB with rfl | rfl | rfl <;> rcases hB' with rfl | rfl | rfl <;> omega
  have hb : (g.val / 3) % 3 < 3 := by omega
  have hb' : (h.val / 3) % 3 < 3 := by omega
  let k0 : ℕ := (i.val + g.val / 9) % 3
  have hMulA : (g34Delta27Mul g h).val / 9 = (g.val / 9 + h.val / 9) % 3 := by
    simp only [g34Delta27Mul]; omega
  have hMulB : ((g34Delta27Mul g h).val / 3) % 3 = ((g.val / 3) % 3 + (h.val / 3) % 3) % 3 := by
    simp only [g34Delta27Mul]; omega
  have hMulC : (g34Delta27Mul g h).val % 3 =
      (g.val % 3 + h.val % 3 + 2 * ((g.val / 3) % 3) * (h.val / 9)) % 3 := by
    simp only [g34Delta27Mul]; omega
  have hStep : (i.val + (g.val / 9 + h.val / 9) % 3) % 3 = (k0 + h.val / 9) % 3 := by
    dsimp only [k0]; omega
  unfold g34Mat3EisMul g34Delta27MatEis
  rw [hMulA, hMulB, hMulC, hStep]
  have hZeroL : ∀ x : Eis, Eis.mul Eis.zero x = Eis.zero := fun x => by
    cases x; simp [Eis.mul, Eis.zero]
  have hZeroAdd : ∀ x : Eis, Eis.add Eis.zero x = x := fun x => by
    cases x; simp [Eis.add, Eis.zero]
  have hAddZero : ∀ x : Eis, Eis.add x Eis.zero = x := fun x => by
    cases x; simp [Eis.add, Eis.zero]
  have hMulZero : ∀ x : Eis, Eis.mul x Eis.zero = Eis.zero := fun x => by
    cases x; simp [Eis.mul, Eis.zero]
  change Eis.add
      (Eis.add
        (Eis.mul (if k0 = (0 : Fin 3).val then g34EisOmegaPow (g.val % 3 + (g.val / 3) % 3 * 0) else Eis.zero)
                 (if (0 + h.val / 9) % 3 = j.val then g34EisOmegaPow (h.val % 3 + (h.val / 3) % 3 * j.val) else Eis.zero))
        (Eis.mul (if k0 = (1 : Fin 3).val then g34EisOmegaPow (g.val % 3 + (g.val / 3) % 3 * 1) else Eis.zero)
                 (if (1 + h.val / 9) % 3 = j.val then g34EisOmegaPow (h.val % 3 + (h.val / 3) % 3 * j.val) else Eis.zero)))
      (Eis.mul (if k0 = (2 : Fin 3).val then g34EisOmegaPow (g.val % 3 + (g.val / 3) % 3 * 2) else Eis.zero)
               (if (2 + h.val / 9) % 3 = j.val then g34EisOmegaPow (h.val % 3 + (h.val / 3) % 3 * j.val) else Eis.zero)) =
    if (k0 + h.val / 9) % 3 = j.val then
      g34EisOmegaPow
        ((g.val % 3 + h.val % 3 + 2 * ((g.val / 3) % 3) * (h.val / 9)) % 3 +
          ((g.val / 3) % 3 + (h.val / 3) % 3) % 3 * j.val)
    else Eis.zero
  have hK0Case : k0 = 0 ∨ k0 = 1 ∨ k0 = 2 := by omega
  rcases hK0Case with hk | hk | hk
  · simp only [hk, Fin.val_zero, Fin.val_one, Fin.val_two, ↓reduceIte,
      show (0 : ℕ) ≠ 1 by decide, show (0 : ℕ) ≠ 2 by decide, hZeroL, hAddZero]
    by_cases hJ : (0 + h.val / 9) % 3 = j.val
    · simp only [hJ, ↓reduceIte, g34_eisOmegaPow_mul]
      unfold g34EisOmegaPow
      have hExp :
          (g.val % 3 + (g.val / 3) % 3 * k0 + (h.val % 3 + (h.val / 3) % 3 * j.val)) % 3 =
          ((g.val % 3 + h.val % 3 + 2 * ((g.val / 3) % 3) * (h.val / 9)) % 3 +
            ((g.val / 3) % 3 + (h.val / 3) % 3) % 3 * j.val) % 3 :=
        hModEq (g.val / 9) ((g.val / 3) % 3) (g.val % 3)
          (h.val / 9) ((h.val / 3) % 3) (h.val % 3) i.val j.val hb hb'
          (by change (k0 + h.val / 9) % 3 = j.val; rw [hk]; exact hJ)
      rw [hk] at hExp
      rw [hExp]
    · simp only [hJ, ↓reduceIte, hMulZero]
  · simp only [hk, Fin.val_zero, Fin.val_one, Fin.val_two, ↓reduceIte,
      show (1 : ℕ) ≠ 0 by decide, show (1 : ℕ) ≠ 2 by decide, hZeroL, hZeroAdd, hAddZero]
    by_cases hJ : (1 + h.val / 9) % 3 = j.val
    · simp only [hJ, ↓reduceIte, g34_eisOmegaPow_mul]
      unfold g34EisOmegaPow
      have hExp :
          (g.val % 3 + (g.val / 3) % 3 * k0 + (h.val % 3 + (h.val / 3) % 3 * j.val)) % 3 =
          ((g.val % 3 + h.val % 3 + 2 * ((g.val / 3) % 3) * (h.val / 9)) % 3 +
            ((g.val / 3) % 3 + (h.val / 3) % 3) % 3 * j.val) % 3 :=
        hModEq (g.val / 9) ((g.val / 3) % 3) (g.val % 3)
          (h.val / 9) ((h.val / 3) % 3) (h.val % 3) i.val j.val hb hb'
          (by change (k0 + h.val / 9) % 3 = j.val; rw [hk]; exact hJ)
      rw [hk] at hExp
      rw [hExp]
    · simp only [hJ, ↓reduceIte, hMulZero]
  · simp only [hk, Fin.val_zero, Fin.val_one, Fin.val_two, ↓reduceIte,
      show (2 : ℕ) ≠ 0 by decide, show (2 : ℕ) ≠ 1 by decide, hZeroL, hZeroAdd]
    by_cases hJ : (2 + h.val / 9) % 3 = j.val
    · simp only [hJ, ↓reduceIte, g34_eisOmegaPow_mul]
      unfold g34EisOmegaPow
      have hExp :
          (g.val % 3 + (g.val / 3) % 3 * k0 + (h.val % 3 + (h.val / 3) % 3 * j.val)) % 3 =
          ((g.val % 3 + h.val % 3 + 2 * ((g.val / 3) % 3) * (h.val / 9)) % 3 +
            ((g.val / 3) % 3 + (h.val / 3) % 3) % 3 * j.val) % 3 :=
        hModEq (g.val / 9) ((g.val / 3) % 3) (g.val % 3)
          (h.val / 9) ((h.val / 3) % 3) (h.val % 3) i.val j.val hb hb'
          (by change (k0 + h.val / 9) % 3 = j.val; rw [hk]; exact hJ)
      rw [hk] at hExp
      rw [hExp]
    · simp only [hJ, ↓reduceIte, hMulZero]

private theorem g34_d27_mat_zero : g34Delta27Mat 0 = (1 : Matrix (Fin 3) (Fin 3) ℂ) := by
  have h0 : ∀ i j : Fin 3, g34Delta27MatEis 0 i j = if i = j then Eis.one else Eis.zero := by
    decide
  ext i j
  simp only [g34Delta27Mat, Matrix.of_apply, Matrix.one_apply, h0]
  by_cases h : i = j <;> simp [h, g34_eisToC_one, g34_eisToC_zero]

private theorem g34_d27_mat_mul (g h : Fin 27) :
    g34Delta27Mat (g34Delta27Mul g h) = g34Delta27Mat g * g34Delta27Mat h := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_three]
  simp only [g34Delta27Mat, Matrix.of_apply, ← g34_eisToC_mul, ← g34_eisToC_add]
  exact congrArg g34EisToC (g34_d27_mul_eis g h i j).symm

private theorem g34_d27_mat_conjTranspose (g : Fin 27) :
    (g34Delta27Mat g)ᴴ = g34Delta27Mat (g34Delta27Inv g) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, g34Delta27Mat, Matrix.of_apply]
  rw [← g34_eisToC_conj, g34_d27_adj_eis]

private theorem g34_d27_mat_unit_left (g : Fin 27) :
    (g34Delta27Mat g)ᴴ * g34Delta27Mat g = 1 := by
  rw [g34_d27_mat_conjTranspose, ← g34_d27_mat_mul, g34_d27_inv_left, g34_d27_mat_zero]

private theorem g34_d27_mat_unit_right (g : Fin 27) :
    g34Delta27Mat g * (g34Delta27Mat g)ᴴ = 1 := by
  rw [g34_d27_mat_conjTranspose, ← g34_d27_mat_mul, g34_d27_inv_right, g34_d27_mat_zero]

private theorem g34_d27_mat_det (g : Fin 27) : (g34Delta27Mat g).det = 1 := by
  have hDetEq : (g34Delta27Mat g).det = g34EisToC (g34Mat3EisDet (g34Delta27MatEis g)) := by
    rw [Matrix.det_fin_three]
    simp only [g34Delta27Mat, Matrix.of_apply, g34Mat3EisDet,
      g34_eisToC_sub, g34_eisToC_add, g34_eisToC_mul, g34_eisToC_zero]
    ring
  rw [hDetEq, g34_d27_det_eis g, g34_eisToC_one]

private theorem g34_d27_mem_su3 (g : Fin 27) :
    g34Delta27Mat g ∈ Matrix.specialUnitaryGroup (Fin 3) ℂ := by
  rw [Matrix.mem_specialUnitaryGroup_iff]
  refine ⟨Matrix.mem_unitaryGroup_iff'.mpr ?_, g34_d27_mat_det g⟩
  rw [Matrix.star_eq_conjTranspose]
  exact g34_d27_mat_unit_left g

/-- Headline Theorem 5 (Native Eisenstein `Δ(27) = ⟨X, Z, ω I_3⟩ < SU(3)` Plaquette Gauge QCA):
    1. Exact Eisenstein-integer group homomorphism closure, unitarity, unit determinant, and
       Mathlib `Matrix.specialUnitaryGroup (Fin 3) ℂ` membership for all `27` elements `g : Fin 27`.
    2. Genuine non-Abelianness of `X = g34Delta27Mat 9` and `Z = g34Delta27Mat 3`:
       `X * Z = ω • (Z * X)` and `X * Z ≠ Z * X`.
    3. Exact local `Δ(27)` gauge invariance of both triangular and square Wilson plaquette traces
       for all vertex gauge transforms in `Fin 27` and all `3 x 3` complex link matrices.
    4. Broken-gauge negative control: transforming a single link by `X = g34Delta27Mat 9` without
       compensating the adjacent vertex breaks the identity plaquette trace (`Tr(X * 1 * 1) = 0 ≠ 3`). -/
theorem thm_g34_delta27_su3_eisenstein_plaquette_qca :
    ((∀ g h : Fin 27, g34Delta27Mat (g34Delta27Mul g h) = g34Delta27Mat g * g34Delta27Mat h) ∧
     (∀ g : Fin 27, (g34Delta27Mat g)ᴴ * g34Delta27Mat g = 1 ∧
        g34Delta27Mat g * (g34Delta27Mat g)ᴴ = 1 ∧
        (g34Delta27Mat g).det = 1 ∧
        g34Delta27Mat g ∈ Matrix.specialUnitaryGroup (Fin 3) ℂ)) ∧
    ((g34Delta27Mat ⟨9, by decide⟩ * g34Delta27Mat ⟨3, by decide⟩ =
        g34OmegaC • (g34Delta27Mat ⟨3, by decide⟩ * g34Delta27Mat ⟨9, by decide⟩)) ∧
     (g34Delta27Mat ⟨9, by decide⟩ * g34Delta27Mat ⟨3, by decide⟩ ≠
        g34Delta27Mat ⟨3, by decide⟩ * g34Delta27Mat ⟨9, by decide⟩)) ∧
    ((∀ (g0 g1 g2 : Fin 27) (U1 U2 U3 : Matrix (Fin 3) (Fin 3) ℂ),
        Matrix.trace
          ((g34Delta27Mat g0 * U1 * (g34Delta27Mat g1)ᴴ) *
           (g34Delta27Mat g1 * U2 * (g34Delta27Mat g2)ᴴ) *
           (g34Delta27Mat g2 * U3 * (g34Delta27Mat g0)ᴴ)) =
        Matrix.trace (U1 * U2 * U3)) ∧
     (∀ (g0 g1 g2 g3 : Fin 27) (U1 U2 U3 U4 : Matrix (Fin 3) (Fin 3) ℂ),
        Matrix.trace
          ((g34Delta27Mat g0 * U1 * (g34Delta27Mat g1)ᴴ) *
           (g34Delta27Mat g1 * U2 * (g34Delta27Mat g2)ᴴ) *
           (g34Delta27Mat g2 * U3 * (g34Delta27Mat g3)ᴴ) *
           (g34Delta27Mat g3 * U4 * (g34Delta27Mat g0)ᴴ)) =
        Matrix.trace (U1 * U2 * U3 * U4))) ∧
    (Matrix.trace (g34Delta27Mat ⟨9, by decide⟩ *
        (1 : Matrix (Fin 3) (Fin 3) ℂ) * (1 : Matrix (Fin 3) (Fin 3) ℂ)) = 0 ∧
     Matrix.trace (g34Delta27Mat ⟨9, by decide⟩ *
        (1 : Matrix (Fin 3) (Fin 3) ℂ) * (1 : Matrix (Fin 3) (Fin 3) ℂ)) ≠
      Matrix.trace ((1 : Matrix (Fin 3) (Fin 3) ℂ) * 1 * 1)) := by
  have hXZRel :
      g34Delta27Mat ⟨9, by decide⟩ * g34Delta27Mat ⟨3, by decide⟩ =
        g34OmegaC • (g34Delta27Mat ⟨3, by decide⟩ * g34Delta27Mat ⟨9, by decide⟩) := by
    rw [← g34_d27_mat_mul, ← g34_d27_mat_mul]
    have hM1 : g34Delta27Mul ⟨9, by decide⟩ ⟨3, by decide⟩ = ⟨12, by decide⟩ := by decide
    have hM2 : g34Delta27Mul ⟨3, by decide⟩ ⟨9, by decide⟩ = ⟨14, by decide⟩ := by decide
    have hEisXZ : ∀ i j : Fin 3,
        g34Delta27MatEis ⟨12, by decide⟩ i j =
          Eis.mul Eis.omega (g34Delta27MatEis ⟨14, by decide⟩ i j) := by
      decide
    rw [hM1, hM2]
    ext i j
    simp only [g34Delta27Mat, Matrix.of_apply, Matrix.smul_apply, smul_eq_mul]
    rw [hEisXZ i j, g34_eisToC_mul, g34_eisToC_omega]
  have hXZNe :
      g34Delta27Mat ⟨9, by decide⟩ * g34Delta27Mat ⟨3, by decide⟩ ≠
        g34Delta27Mat ⟨3, by decide⟩ * g34Delta27Mat ⟨9, by decide⟩ := by
    intro hEq
    rw [← g34_d27_mat_mul, ← g34_d27_mat_mul] at hEq
    have hM1 : g34Delta27Mul ⟨9, by decide⟩ ⟨3, by decide⟩ = ⟨12, by decide⟩ := by decide
    have hM2 : g34Delta27Mul ⟨3, by decide⟩ ⟨9, by decide⟩ = ⟨14, by decide⟩ := by decide
    rw [hM1, hM2] at hEq
    have hRe := congrArg (fun M : Matrix (Fin 3) (Fin 3) ℂ => (M 0 1).re) hEq
    have h12 : g34Delta27MatEis ⟨12, by decide⟩ 0 1 = Eis.omega := by decide
    have h14 : g34Delta27MatEis ⟨14, by decide⟩ 0 1 = Eis.one := by decide
    simp only [g34Delta27Mat, Matrix.of_apply, h12, h14, g34_eisToC_omega, g34_eisToC_one,
      g34OmegaC, g34Sqrt3C] at hRe
    simp at hRe
    norm_num at hRe
  have hPlaq3 : ∀ (g0 g1 g2 : Fin 27) (U1 U2 U3 : Matrix (Fin 3) (Fin 3) ℂ),
      Matrix.trace
        ((g34Delta27Mat g0 * U1 * (g34Delta27Mat g1)ᴴ) *
         (g34Delta27Mat g1 * U2 * (g34Delta27Mat g2)ᴴ) *
         (g34Delta27Mat g2 * U3 * (g34Delta27Mat g0)ᴴ)) =
      Matrix.trace (U1 * U2 * U3) := by
    intro g0 g1 g2 U1 U2 U3
    have hProd :
        (g34Delta27Mat g0 * U1 * (g34Delta27Mat g1)ᴴ) *
        (g34Delta27Mat g1 * U2 * (g34Delta27Mat g2)ᴴ) *
        (g34Delta27Mat g2 * U3 * (g34Delta27Mat g0)ᴴ) =
        g34Delta27Mat g0 * (U1 * U2 * U3) * (g34Delta27Mat g0)ᴴ := by
      calc (g34Delta27Mat g0 * U1 * (g34Delta27Mat g1)ᴴ) *
           (g34Delta27Mat g1 * U2 * (g34Delta27Mat g2)ᴴ) *
           (g34Delta27Mat g2 * U3 * (g34Delta27Mat g0)ᴴ)
          = g34Delta27Mat g0 * U1 * ((g34Delta27Mat g1)ᴴ * g34Delta27Mat g1) * U2 *
            ((g34Delta27Mat g2)ᴴ * g34Delta27Mat g2) * U3 * (g34Delta27Mat g0)ᴴ := by
              simp only [Matrix.mul_assoc]
        _ = g34Delta27Mat g0 * U1 * 1 * U2 * 1 * U3 * (g34Delta27Mat g0)ᴴ := by
              rw [g34_d27_mat_unit_left g1, g34_d27_mat_unit_left g2]
        _ = g34Delta27Mat g0 * (U1 * U2 * U3) * (g34Delta27Mat g0)ᴴ := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    rw [hProd, Matrix.trace_mul_comm]
    calc Matrix.trace ((g34Delta27Mat g0)ᴴ * (g34Delta27Mat g0 * (U1 * U2 * U3)))
        = Matrix.trace (((g34Delta27Mat g0)ᴴ * g34Delta27Mat g0) * (U1 * U2 * U3)) := by
            simp only [Matrix.mul_assoc]
      _ = Matrix.trace (1 * (U1 * U2 * U3)) := by rw [g34_d27_mat_unit_left g0]
      _ = Matrix.trace (U1 * U2 * U3) := by rw [Matrix.one_mul]
  have hPlaq4 : ∀ (g0 g1 g2 g3 : Fin 27) (U1 U2 U3 U4 : Matrix (Fin 3) (Fin 3) ℂ),
      Matrix.trace
        ((g34Delta27Mat g0 * U1 * (g34Delta27Mat g1)ᴴ) *
         (g34Delta27Mat g1 * U2 * (g34Delta27Mat g2)ᴴ) *
         (g34Delta27Mat g2 * U3 * (g34Delta27Mat g3)ᴴ) *
         (g34Delta27Mat g3 * U4 * (g34Delta27Mat g0)ᴴ)) =
      Matrix.trace (U1 * U2 * U3 * U4) := by
    intro g0 g1 g2 g3 U1 U2 U3 U4
    have hProd :
        (g34Delta27Mat g0 * U1 * (g34Delta27Mat g1)ᴴ) *
        (g34Delta27Mat g1 * U2 * (g34Delta27Mat g2)ᴴ) *
        (g34Delta27Mat g2 * U3 * (g34Delta27Mat g3)ᴴ) *
        (g34Delta27Mat g3 * U4 * (g34Delta27Mat g0)ᴴ) =
        g34Delta27Mat g0 * (U1 * U2 * U3 * U4) * (g34Delta27Mat g0)ᴴ := by
      calc (g34Delta27Mat g0 * U1 * (g34Delta27Mat g1)ᴴ) *
           (g34Delta27Mat g1 * U2 * (g34Delta27Mat g2)ᴴ) *
           (g34Delta27Mat g2 * U3 * (g34Delta27Mat g3)ᴴ) *
           (g34Delta27Mat g3 * U4 * (g34Delta27Mat g0)ᴴ)
          = g34Delta27Mat g0 * U1 * ((g34Delta27Mat g1)ᴴ * g34Delta27Mat g1) * U2 *
            ((g34Delta27Mat g2)ᴴ * g34Delta27Mat g2) * U3 *
            ((g34Delta27Mat g3)ᴴ * g34Delta27Mat g3) * U4 * (g34Delta27Mat g0)ᴴ := by
              simp only [Matrix.mul_assoc]
        _ = g34Delta27Mat g0 * U1 * 1 * U2 * 1 * U3 * 1 * U4 * (g34Delta27Mat g0)ᴴ := by
              rw [g34_d27_mat_unit_left g1, g34_d27_mat_unit_left g2, g34_d27_mat_unit_left g3]
        _ = g34Delta27Mat g0 * (U1 * U2 * U3 * U4) * (g34Delta27Mat g0)ᴴ := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    rw [hProd, Matrix.trace_mul_comm]
    calc Matrix.trace ((g34Delta27Mat g0)ᴴ * (g34Delta27Mat g0 * (U1 * U2 * U3 * U4)))
        = Matrix.trace (((g34Delta27Mat g0)ᴴ * g34Delta27Mat g0) * (U1 * U2 * U3 * U4)) := by
            simp only [Matrix.mul_assoc]
      _ = Matrix.trace (1 * (U1 * U2 * U3 * U4)) := by rw [g34_d27_mat_unit_left g0]
      _ = Matrix.trace (U1 * U2 * U3 * U4) := by rw [Matrix.one_mul]
  have hTrX : Matrix.trace (g34Delta27Mat ⟨9, by decide⟩ *
      (1 : Matrix (Fin 3) (Fin 3) ℂ) * (1 : Matrix (Fin 3) (Fin 3) ℂ)) = 0 := by
    have h00 : g34Delta27MatEis ⟨9, by decide⟩ 0 0 = Eis.zero := by decide
    have h11 : g34Delta27MatEis ⟨9, by decide⟩ 1 1 = Eis.zero := by decide
    have h22 : g34Delta27MatEis ⟨9, by decide⟩ 2 2 = Eis.zero := by decide
    rw [Matrix.mul_one, Matrix.mul_one]
    simp only [Matrix.trace, Matrix.diag_apply, Fin.sum_univ_three, g34Delta27Mat, Matrix.of_apply,
      h00, h11, h22, g34_eisToC_zero, add_zero]
  have hTr1 : Matrix.trace ((1 : Matrix (Fin 3) (Fin 3) ℂ) * 1 * 1) = 3 := by
    rw [Matrix.mul_one, Matrix.mul_one]
    simp only [Matrix.trace, Matrix.diag_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
    norm_num
  refine ⟨⟨g34_d27_mat_mul, fun g => ⟨g34_d27_mat_unit_left g, g34_d27_mat_unit_right g,
      g34_d27_mat_det g, g34_d27_mem_su3 g⟩⟩,
    ⟨hXZRel, hXZNe⟩, ⟨hPlaq3, hPlaq4⟩, hTrX, ?_⟩
  rw [hTrX, hTr1]
  norm_num

/-! ## Section 6: Tier-C Continuum `L^2(SU(3))` Casimir Tower vs Finite Subgroup Burnside Boundary -/

/-- Exact `SU(3)` quadratic Casimir `C_2(p, q) = (p^2 + q^2 + p q + 3 p + 3 q) / 3`
    for Dynkin labels `(p, q)`. -/
noncomputable def g34Su3Casimir (p q : ℕ) : ℝ :=
  ((p : ℝ) ^ 2 + (q : ℝ) ^ 2 + (p : ℝ) * (q : ℝ) + 3 * (p : ℝ) + 3 * (q : ℝ)) / 3

/-- Exact `SU(3)` Weyl irrep dimension `dim(p, q) = (p + 1)(q + 1)(p + q + 2) / 2`. -/
def g34Su3IrrepDim (p q : ℕ) : ℕ :=
  (p + 1) * (q + 1) * (p + q + 2) / 2

/-- Exact commutator `[g, h] = g * h * g⁻¹ * h⁻¹` in `Δ(27)`. -/
def g34Delta27Comm (g h : Fin 27) : Fin 27 :=
  g34Delta27Mul (g34Delta27Mul (g34Delta27Mul g h) (g34Delta27Inv g)) (g34Delta27Inv h)

/-- Exact abelianization homomorphism `Δ(27) → Fin 3 × Fin 3` killing `[Δ(27), Δ(27)] = Z(Δ(27))`. -/
def g34Delta27AbProj (g : Fin 27) : Fin 3 × Fin 3 :=
  (⟨g.val / 9, by omega⟩, ⟨(g.val / 3) % 3, by omega⟩)

/-- Exact commutator `[g, h] = g * h * g⁻¹ * h⁻¹` in `Q_8`. -/
def g34Q8Comm (g h : Fin 8) : Fin 8 :=
  Vibe.Base.Q8.mul (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul g h) (Vibe.Base.Q8.inv g))
    (Vibe.Base.Q8.inv h)

private theorem g34_d27_mul_val (g h : Fin 27) :
    (g34Delta27Mul g h).val =
      9 * ((g.val / 9 + h.val / 9) % 3) +
      3 * (((g.val / 3) % 3 + (h.val / 3) % 3) % 3) +
      (g.val % 3 + h.val % 3 + 2 * ((g.val / 3) % 3) * (h.val / 9)) % 3 := rfl

private theorem g34_d27_center_iff (z : Fin 27) :
    (∀ g : Fin 27, g34Delta27Mul z g = g34Delta27Mul g z) ↔ z.val < 3 := by
  have hFwd : ∀ w : Fin 27,
      g34Delta27Mul w ⟨9, by decide⟩ = g34Delta27Mul ⟨9, by decide⟩ w →
      g34Delta27Mul w ⟨3, by decide⟩ = g34Delta27Mul ⟨3, by decide⟩ w →
      w.val < 3 := by
    decide
  constructor
  · intro hComm
    exact hFwd z (hComm ⟨9, by decide⟩) (hComm ⟨3, by decide⟩)
  · intro hz g
    have hza : z.val / 9 = 0 := by omega
    have hzb : (z.val / 3) % 3 = 0 := by omega
    apply Fin.ext
    rw [g34_d27_mul_val, g34_d27_mul_val, hza, hzb]
    simp only [mul_zero, zero_mul]
    omega

private theorem g34_d27_abProj_hom (g h : Fin 27) :
    g34Delta27AbProj (g34Delta27Mul g h) =
      ((g34Delta27AbProj g).1 + (g34Delta27AbProj h).1,
       (g34Delta27AbProj g).2 + (g34Delta27AbProj h).2) := by
  have hA : (g34Delta27Mul g h).val / 9 = (g.val / 9 + h.val / 9) % 3 := by
    rw [g34_d27_mul_val]; omega
  have hB : ((g34Delta27Mul g h).val / 3) % 3 = ((g.val / 3) % 3 + (h.val / 3) % 3) % 3 := by
    rw [g34_d27_mul_val]; omega
  apply Prod.ext
  · apply Fin.ext
    change (g34Delta27Mul g h).val / 9 = (g.val / 9 + h.val / 9) % 3
    exact hA
  · apply Fin.ext
    change ((g34Delta27Mul g h).val / 3) % 3 = ((g.val / 3) % 3 + (h.val / 3) % 3) % 3
    exact hB

private theorem g34_d27_abProj_ker (g : Fin 27) :
    g34Delta27AbProj g = (0, 0) ↔ g.val < 3 := by
  constructor
  · intro h
    have h1 : (g34Delta27AbProj g).1.val = 0 := congrArg (fun p => p.1.val) h
    have h2 : (g34Delta27AbProj g).2.val = 0 := congrArg (fun p => p.2.val) h
    simp only [g34Delta27AbProj] at h1 h2
    omega
  · intro hg
    apply Prod.ext
    · apply Fin.ext
      change g.val / 9 = 0
      omega
    · apply Fin.ext
      change (g.val / 3) % 3 = 0
      omega

private theorem g34_d27_abProj_surj (p : Fin 3 × Fin 3) :
    ∃ g : Fin 27, g34Delta27AbProj g = p := by
  rcases p with ⟨p1, p2⟩
  refine ⟨⟨9 * p1.val + 3 * p2.val, by omega⟩, ?_⟩
  apply Prod.ext
  · apply Fin.ext
    change (9 * p1.val + 3 * p2.val) / 9 = p1.val
    omega
  · apply Fin.ext
    change ((9 * p1.val + 3 * p2.val) / 3) % 3 = p2.val
    omega

private theorem g34_d27_comm_subset_center (g h : Fin 27) :
    (g34Delta27Comm g h).val < 3 := by
  rw [← g34_d27_abProj_ker]
  unfold g34Delta27Comm
  rw [g34_d27_abProj_hom, g34_d27_abProj_hom, g34_d27_abProj_hom]
  have hInvG : g34Delta27AbProj (g34Delta27Mul g (g34Delta27Inv g)) = (0, 0) := by
    rw [g34_d27_inv_right g]; decide
  have hInvH : g34Delta27AbProj (g34Delta27Mul h (g34Delta27Inv h)) = (0, 0) := by
    rw [g34_d27_inv_right h]; decide
  rw [g34_d27_abProj_hom] at hInvG hInvH
  have hG1 : (g34Delta27AbProj g).1 + (g34Delta27AbProj (g34Delta27Inv g)).1 = 0 :=
    congrArg Prod.fst hInvG
  have hG2 : (g34Delta27AbProj g).2 + (g34Delta27AbProj (g34Delta27Inv g)).2 = 0 :=
    congrArg Prod.snd hInvG
  have hH1 : (g34Delta27AbProj h).1 + (g34Delta27AbProj (g34Delta27Inv h)).1 = 0 :=
    congrArg Prod.fst hInvH
  have hH2 : (g34Delta27AbProj h).2 + (g34Delta27AbProj (g34Delta27Inv h)).2 = 0 :=
    congrArg Prod.snd hInvH
  apply Prod.ext
  · rw [add_right_comm (g34Delta27AbProj g).1 (g34Delta27AbProj h).1,
      add_assoc ((g34Delta27AbProj g).1 + (g34Delta27AbProj (g34Delta27Inv g)).1),
      hG1, hH1, add_zero]
  · rw [add_right_comm (g34Delta27AbProj g).2 (g34Delta27AbProj h).2,
      add_assoc ((g34Delta27AbProj g).2 + (g34Delta27AbProj (g34Delta27Inv g)).2),
      hG2, hH2, add_zero]

private theorem g34_d27_center_subset_comm (z : Fin 27) (hz : z.val < 3) :
    ∃ g h : Fin 27, g34Delta27Comm g h = z := by
  have hCases : z.val = 0 ∨ z.val = 1 ∨ z.val = 2 := by omega
  rcases hCases with h | h | h
  · refine ⟨⟨0, by decide⟩, ⟨0, by decide⟩, Fin.ext ?_⟩
    have hVal : (g34Delta27Comm ⟨0, by decide⟩ ⟨0, by decide⟩).val = 0 := by decide
    omega
  · refine ⟨⟨9, by decide⟩, ⟨3, by decide⟩, Fin.ext ?_⟩
    have hVal : (g34Delta27Comm ⟨9, by decide⟩ ⟨3, by decide⟩).val = 1 := by decide
    omega
  · refine ⟨⟨3, by decide⟩, ⟨9, by decide⟩, Fin.ext ?_⟩
    have hVal : (g34Delta27Comm ⟨3, by decide⟩ ⟨9, by decide⟩).val = 2 := by decide
    omega

private theorem g34_q8_center_iff :
    ∀ z : Fin 8, (∀ g : Fin 8, Vibe.Base.Q8.mul z g = Vibe.Base.Q8.mul g z) ↔ z.val < 2 := by
  decide

private theorem g34_q8_comm_subset_center :
    ∀ g h : Fin 8, (g34Q8Comm g h).val < 2 := by
  decide

/-- Headline Theorem 6 (Tier-C Continuum `L^2(SU(3))` Boundary vs Finite Subgroup `Δ(27)` and `Q_8`):
    1. Exact fundamental, anti-fundamental, adjoint, symmetric sextet, and decuplet `SU(3)`
       dimensions and quadratic Casimirs (`(0,0) → 0`, `(1,0) → 4/3`, `(0,1) → 4/3`, `(1,1) → 3`,
       `(2,0) → 10/3`, `(3,0) → 6`).
    2. Unbounded continuum `L^2(SU(3))` Peter-Weyl tower: for every real ceiling `M : ℝ`, there
       exists `p : ℕ` with `M < g34Su3Casimir p 0`, and for every finite link dimension `dLink : ℕ`,
       there exists `p : ℕ` whose Peter-Weyl block dimension `(dim(p, 0))^2` exceeds `dLink`.
    3. Exact group-theoretic commutator-subgroup and abelianization proof directly from `g34Delta27Mul`:
       `[Δ(27), Δ(27)] = Z(Δ(27)) = ⟨ω I_3⟩` has exact order `3`, the abelianization
       `Δ(27) / [Δ(27), Δ(27)] ≅ ℤ_3 × ℤ_3` has exact order `9` (giving `9` one-dimensional irreps
       and residual dimension `27 - 9 = 18 = 2 * 3^2`), so every irrep dimension `d ∣ 27` with
       `d^2 ≤ 27 - 9` satisfies `d = 1 ∨ d = 3` (hence `d ≤ 3`, admitting NO irrep of dimension `≥ 4`).
    4. Exact `Q_8` center-commutator order `2` (`8 = 4 * 1^2 + 1 * 2^2`, every `d ∣ 8` with
       `d^2 ≤ 8 - 4` satisfies `d = 1 ∨ d = 2`), strictly separated from Peter-Weyl `L^2(SU(3))`
       irreps of dimensions `6, 8, 10, 15`. -/
theorem thm_g34_tier_c_continuum_su3_boundary :
    ((g34Su3IrrepDim 0 0 = 1 ∧ g34Su3Casimir 0 0 = 0) ∧
     (g34Su3IrrepDim 1 0 = 3 ∧ g34Su3Casimir 1 0 = 4 / 3) ∧
     (g34Su3IrrepDim 0 1 = 3 ∧ g34Su3Casimir 0 1 = 4 / 3) ∧
     (g34Su3IrrepDim 1 1 = 8 ∧ g34Su3Casimir 1 1 = 3) ∧
     (g34Su3IrrepDim 2 0 = 6 ∧ g34Su3Casimir 2 0 = 10 / 3) ∧
     (g34Su3IrrepDim 3 0 = 10 ∧ g34Su3Casimir 3 0 = 6)) ∧
    ((∀ M : ℝ, ∃ p : ℕ, M < g34Su3Casimir p 0) ∧
     (∀ dLink : ℕ, ∃ p : ℕ, dLink < (g34Su3IrrepDim p 0) ^ 2)) ∧
    (((∀ z : Fin 27, (∀ g : Fin 27, g34Delta27Mul z g = g34Delta27Mul g z) ↔ z.val < 3) ∧
      (∀ g h : Fin 27, (g34Delta27Comm g h).val < 3) ∧
      (∀ z : Fin 27, z.val < 3 → ∃ g h : Fin 27, g34Delta27Comm g h = z) ∧
      (Finset.card (Finset.univ.filter (fun z : Fin 27 => z.val < 3)) = 3) ∧
      (∀ g h : Fin 27,
        g34Delta27AbProj (g34Delta27Mul g h) =
          ((g34Delta27AbProj g).1 + (g34Delta27AbProj h).1,
           (g34Delta27AbProj g).2 + (g34Delta27AbProj h).2)) ∧
      (∀ g : Fin 27, g34Delta27AbProj g = (0, 0) ↔ g.val < 3) ∧
      (∀ p : Fin 3 × Fin 3, ∃ g : Fin 27, g34Delta27AbProj g = p) ∧
      (Fintype.card (Fin 3 × Fin 3) = 9)) ∧
     (9 * 1 ^ 2 + 2 * 3 ^ 2 = (27 : ℕ)) ∧
     (∀ d : ℕ, d ∣ 27 → d ^ 2 ≤ 27 - Fintype.card (Fin 3 × Fin 3) → d = 1 ∨ d = 3) ∧
     (∀ d : ℕ, d ∣ 27 → d ^ 2 ≤ 27 - Fintype.card (Fin 3 × Fin 3) → d ≤ 3)) ∧
    (((∀ z : Fin 8, (∀ g : Fin 8, Vibe.Base.Q8.mul z g = Vibe.Base.Q8.mul g z) ↔ z.val < 2) ∧
      (∀ g h : Fin 8, (g34Q8Comm g h).val < 2) ∧
      (g34Q8Comm ⟨0, by decide⟩ ⟨0, by decide⟩ = ⟨0, by decide⟩ ∧
       g34Q8Comm ⟨2, by decide⟩ ⟨4, by decide⟩ = ⟨1, by decide⟩) ∧
      (Finset.card (Finset.univ.filter (fun z : Fin 8 => z.val < 2)) = 2)) ∧
     (4 * 1 ^ 2 + 1 * 2 ^ 2 = (8 : ℕ)) ∧
     (∀ d : ℕ, d ∣ 8 → d ^ 2 ≤ 8 - 4 → d = 1 ∨ d = 2) ∧
     (3 < g34Su3IrrepDim 2 0 ∧ 3 < g34Su3IrrepDim 1 1 ∧
      3 < g34Su3IrrepDim 3 0 ∧ 3 < g34Su3IrrepDim 2 1)) := by
  have hUnbCas : ∀ M : ℝ, ∃ p : ℕ, M < g34Su3Casimir p 0 := by
    intro M
    obtain ⟨n, hn⟩ := exists_nat_gt (max M 0 + 1)
    refine ⟨n, ?_⟩
    unfold g34Su3Casimir
    have hM : M ≤ max M 0 := le_max_left M 0
    have h0 : 0 ≤ max M 0 := le_max_right M 0
    have hnSq : 0 ≤ (n : ℝ) ^ 2 := sq_nonneg (n : ℝ)
    linarith
  have hUnbDim : ∀ dLink : ℕ, ∃ p : ℕ, dLink < (g34Su3IrrepDim p 0) ^ 2 := by
    intro dLink
    refine ⟨dLink + 1, ?_⟩
    have hGe : dLink + 1 ≤ g34Su3IrrepDim (dLink + 1) 0 := by
      unfold g34Su3IrrepDim
      have hNum : 2 * (dLink + 1) ≤ (dLink + 1 + 1) * (0 + 1) * (dLink + 1 + 0 + 2) := by nlinarith
      omega
    nlinarith
  have hAbCard : Fintype.card (Fin 3 × Fin 3) = 9 := by decide
  have hD27Div : ∀ d : ℕ, d ∣ 27 → d ^ 2 ≤ 27 - Fintype.card (Fin 3 × Fin 3) → d = 1 ∨ d = 3 := by
    intro d hDiv hSq
    rw [hAbCard] at hSq
    have hPos : 0 < d := Nat.pos_of_dvd_of_pos hDiv (by decide)
    have hLe : d ≤ 4 := by nlinarith
    have hCases : d = 1 ∨ d = 2 ∨ d = 3 ∨ d = 4 := by omega
    rcases hCases with rfl | rfl | rfl | rfl
    · exact Or.inl rfl
    · norm_num at hDiv
    · exact Or.inr rfl
    · norm_num at hDiv
  have hD27Bound : ∀ d : ℕ, d ∣ 27 → d ^ 2 ≤ 27 - Fintype.card (Fin 3 × Fin 3) → d ≤ 3 := by
    intro d hDiv hSq
    rcases hD27Div d hDiv hSq with rfl | rfl <;> omega
  have hQ8Div : ∀ d : ℕ, d ∣ 8 → d ^ 2 ≤ 8 - 4 → d = 1 ∨ d = 2 := by
    intro d hDiv hSq
    have hPos : 0 < d := Nat.pos_of_dvd_of_pos hDiv (by decide)
    have hLe : d ≤ 2 := by nlinarith
    omega
  refine ⟨?_, ⟨hUnbCas, hUnbDim⟩,
    ⟨⟨g34_d27_center_iff, g34_d27_comm_subset_center, g34_d27_center_subset_comm,
      by decide, g34_d27_abProj_hom, g34_d27_abProj_ker, g34_d27_abProj_surj, hAbCard⟩,
      by decide, hD27Div, hD27Bound⟩,
    ⟨⟨g34_q8_center_iff, g34_q8_comm_subset_center, by decide, by decide⟩,
      by decide, hQ8Div, by decide⟩⟩
  refine ⟨⟨by decide, by unfold g34Su3Casimir; norm_num⟩,
    ⟨by decide, by unfold g34Su3Casimir; norm_num⟩,
    ⟨by decide, by unfold g34Su3Casimir; norm_num⟩,
    ⟨by decide, by unfold g34Su3Casimir; norm_num⟩,
    ⟨by decide, by unfold g34Su3Casimir; norm_num⟩,
    ⟨by decide, by unfold g34Su3Casimir; norm_num⟩⟩

end DynamicalGauge3D4DSU3
end Vibe
