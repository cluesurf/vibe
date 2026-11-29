module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.Data.ZMod.Basic
public import Vibe.StandardModelMathlib

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Standard Model Precision QED, Electroweak, FCNC, Proton Stability & 4D `D_4` Perturbation Theory

Lean `4.35.0` + Mathlib `v4.35.0` formalization of six exact discrete, algebraic, and real-analytic
pillars supporting the Standard Model precision suite (`test/verify/sm-qed-atomic-g2.ts` and
`test/verify/sm-ew-decays-fcnc-proton.ts`):

Epistemic Tier Disclosure:
- **Tier A (Exact discrete lattice and algebraic identities):**
  1. `thm_smp_d4_symanzik_o_a4_isotropy`: Exact 2nd- and 4th-moment `SO(4)` isotropy of the 24 `D_4`
     roots (`12 δ_{ab}` and `4(δ_{ab}δ_{cd} + δ_{ac}δ_{bd} + δ_{ad}δ_{bc})`), vanishing of the `O(a^2)`
     rotational-breaking Symanzik operator for all `p : Fin 4 → ℝ`, and the sharp `ℤ^4` negative control.
  2. `thm_smp_qed_ward_and_charge_quantization`: Exact discrete `D_4` lattice Ward-Takahashi
     summation-by-parts, global divergence cancellation, and `U(1)` gauge covariance on any finite
     periodic Abelian lattice (instantiated on the ambient integer 4-torus `Fin 4 → ZMod (L + 1)`,
     which splits into two parity-preserving `D_4` sublattices for even `L + 1`), together with exact
     `Z_6`-consistent electric charge sum rules across all 16 Weyl fermions (`∑ Q = 0`, `∑ Q^3 = 0`,
     per-chirality Dirac sum `Tr_Dirac(Q^2) = (1/2) ∑_{16} Q^2 = 8/3`, chirality-averaged weak-isospin
     Dirac trace `(1/4) Tr_{4N}(T_{3L}^2 P_L) = (1/2) ∑_{16} T_{3L}^2 = 1`, GUT `sin^2 θ_W = 3/8`).
  4. `thm_smp_fcnc_gim_cancellation`: Exact `3 × 3` unitary GIM cancellation over `ℂ` (`Uᴴ * U = 1`)
     for arbitrary linear penguin amplitudes and genuine 2-index double-GIM box kernels
     `B_0 + f_i + g_j + dB_{ij}`, proving identical vanishing when `dB = 0` and exact double-difference
     factorization `(dB_{ij} - dB_{i0} - dB_{0j} + dB_{00})`.
  5. `thm_smp_proton_ps_vs_so10_stability` (Pati-Salam part): Exact `3 B + L` charge table over `ℤ`
     on the 16 Weyl states of `(4, 2, 1) ⊕ (4bar, 1, 2)`, proving Pati-Salam intra-multiplet gauge
     transitions preserve `3 B + L` and force every `B - L`-conserving four-fermion operator to
     preserve `B` and `L` separately (forbidding tree-level `d = 6` `p → e^+ π^0`), contrasted with
     `SO(10)` `X/Y` cross-multiplet transitions.
  6. `thm_smp_d4_tadpole_and_zv_za_identities` (combinatorics, Jensen inequality, and error ratio):
     Exact `D_4` link/triangle counts (`24` directed links, `96` unordered origin-incident triangle
     pairs, `32` distinct triangles/site, `8` triangles sharing each directed link via `2 × 96 / 24 = 8`
     with `96 / 24 = 4` unordered pairs per directed link), `SU(N)` Casimir positivity, exact discrete
     tadpole-moment Cauchy-Schwarz/Jensen bound `I · ⟨k̂²⟩ ≥ 1`, and algebraic scaling `(a p)^4 < (a p)^2`.
- **Tier B/C (Continuum electroweak, KK decoupling, and `SO(10)` EFT scaling identities):**
  3. `thm_smp_ew_custodial_and_delta_r_bounds`: Exact Sirlin `Δr` algebraic equivalence over `ℝ`,
     exact rational `Z`-pole neutral-current coupling formulas `g_V^2 + g_A^2`, and exact `1 / M_KK^2`
     decoupling + correlated 2D PDG `χ²_ST` bounds for both flat custodial `D_* = 13` GHU
     (`c_S = 13, c_T = 8`, compatible for `M_KK ≥ 3` TeV and `5` TeV) and warped RS (`c_S = 38, c_T = 8`,
     excluded at `500` GeV and `5` TeV, compatible for `M_KK ≥ 7` TeV).
  5. `thm_smp_proton_ps_vs_so10_stability` (`SO(10)` scaling part): Exact positive quartic scaling
     `τ_p(M_X) = C_p M_X^4 ≥ 2.4 × 10^{34}` yr for `M_X ≥ 10^{16}` GeV.
  6. `thm_smp_d4_tadpole_and_zv_za_identities` (tadpole and `Z_V`/`Z_A` part): Perturbative
     mean-link positivity `0 < u_0 < 1`, Ward-Takahashi `Z_1 = Z_2 ∧ Z_V Z_2 = Z_1 → Z_V = 1`,
     and 1-loop local renormalization splitting `Z_A^{loc} - Z_V^{loc} = (c_V - c_A)(α / (4π))`.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe

open Matrix

/-! ## Private Summation & Evaluation Helpers -/

private theorem smp_sum_fin24 {M : Type} [AddCommMonoid M] (f : Fin 24 → M) :
    (∑ i : Fin 24, f i) =
      (f ⟨0, by decide⟩ + f ⟨1, by decide⟩ + f ⟨2, by decide⟩ + f ⟨3, by decide⟩ +
       f ⟨4, by decide⟩ + f ⟨5, by decide⟩ + f ⟨6, by decide⟩ + f ⟨7, by decide⟩) +
      ((f ⟨8, by decide⟩ + f ⟨9, by decide⟩ + f ⟨10, by decide⟩ + f ⟨11, by decide⟩ +
        f ⟨12, by decide⟩ + f ⟨13, by decide⟩ + f ⟨14, by decide⟩ + f ⟨15, by decide⟩) +
       (f ⟨16, by decide⟩ + f ⟨17, by decide⟩ + f ⟨18, by decide⟩ + f ⟨19, by decide⟩ +
        f ⟨20, by decide⟩ + f ⟨21, by decide⟩ + f ⟨22, by decide⟩ + f ⟨23, by decide⟩)) := by
  have h1 := Fin.sum_univ_add (a := 8) (b := 16) f
  have h2 := Fin.sum_univ_add (a := 8) (b := 8) (fun i : Fin 16 => f (Fin.natAdd 8 i))
  rw [h1, h2, Fin.sum_univ_eight, Fin.sum_univ_eight, Fin.sum_univ_eight]
  rfl

private theorem smp_sum_fin8 {M : Type} [AddCommMonoid M] (f : Fin 8 → M) :
    (∑ i : Fin 8, f i) =
      f ⟨0, by decide⟩ + f ⟨1, by decide⟩ + f ⟨2, by decide⟩ + f ⟨3, by decide⟩ +
      f ⟨4, by decide⟩ + f ⟨5, by decide⟩ + f ⟨6, by decide⟩ + f ⟨7, by decide⟩ := by
  rw [Fin.sum_univ_eight]
  rfl


/-! ## Section 1: 4D `D_4` Symanzik `O(a^4)` Isotropy vs `ℤ^4` `O(a^2)` Anisotropy -/

/-- Exact 4D Kronecker delta `δ_{ab}` on `Fin 4`. -/
def smpKron4 (a b : Fin 4) : ℤ :=
  if a = b then 1 else 0

/-- Negative control: the 8 nearest-neighbor unit vectors `(±1, 0, 0, 0)` of hypercubic `ℤ^4`. -/
def smpZ4Root (i : Fin 8) : Fin 4 → ℤ :=
  match i.val with
  | 0 => ![ 1,  0,  0,  0]
  | 1 => ![-1,  0,  0,  0]
  | 2 => ![ 0,  1,  0,  0]
  | 3 => ![ 0, -1,  0,  0]
  | 4 => ![ 0,  0,  1,  0]
  | 5 => ![ 0,  0, -1,  0]
  | 6 => ![ 0,  0,  0,  1]
  | _ => ![ 0,  0,  0, -1]

/-- Exact 2nd moment tensor `M^{(2)}_{ab}(D_4) = ∑_{r ∈ D_4} r_a r_b`. -/
def smpD4Mom2 (a b : Fin 4) : ℤ :=
  ∑ i : Fin 24, mlD4Root i a * mlD4Root i b

/-- Exact 4th moment tensor `M^{(4)}_{abcd}(D_4) = ∑_{r ∈ D_4} r_a r_b r_c r_d`. -/
def smpD4Mom4 (a b c d : Fin 4) : ℤ :=
  ∑ i : Fin 24, mlD4Root i a * mlD4Root i b * mlD4Root i c * mlD4Root i d

/-- Exact 2nd moment tensor `M^{(2)}_{ab}(ℤ^4) = ∑_{r ∈ ℤ^4} r_a r_b`. -/
def smpZ4Mom2 (a b : Fin 4) : ℤ :=
  ∑ i : Fin 8, smpZ4Root i a * smpZ4Root i b

/-- Exact 4th moment tensor `M^{(4)}_{abcd}(ℤ^4) = ∑_{r ∈ ℤ^4} r_a r_b r_c r_d`. -/
def smpZ4Mom4 (a b c d : Fin 4) : ℤ :=
  ∑ i : Fin 8, smpZ4Root i a * smpZ4Root i b * smpZ4Root i c * smpZ4Root i d

/-- Real inner product `r · p` between an integer lattice root `r` and continuous momentum `p ∈ ℝ^4`. -/
def smpDotR (r : Fin 4 → ℤ) (p : Fin 4 → ℝ) : ℝ :=
  ∑ a : Fin 4, (r a : ℝ) * p a

/-- Continuous Euclidean norm squared `p^2 = ∑_a p_a^2`. -/
def smpNormSqR (p : Fin 4 → ℝ) : ℝ :=
  ∑ a : Fin 4, (p a) ^ 2

/-- Rotational-breaking quartic Symanzik invariant `∑_a p_a^4`. -/
def smpPow4SumR (p : Fin 4 → ℝ) : ℝ :=
  ∑ a : Fin 4, (p a) ^ 4

private theorem smp_dotR_eval (r : Fin 4 → ℤ) (c0 c1 c2 c3 : ℤ)
    (h0 : r 0 = c0) (h1 : r 1 = c1) (h2 : r 2 = c2) (h3 : r 3 = c3) (p : Fin 4 → ℝ) :
    smpDotR r p =
      (c0 : ℝ) * p 0 + (c1 : ℝ) * p 1 + (c2 : ℝ) * p 2 + (c3 : ℝ) * p 3 := by
  simp only [smpDotR, Fin.sum_univ_four, h0, h1, h2, h3]

private theorem smp_d4_dotR_table (p : Fin 4 → ℝ) :
    (smpDotR (mlD4Root ⟨0, by decide⟩) p = p 0 + p 1 ∧
     smpDotR (mlD4Root ⟨1, by decide⟩) p = p 0 - p 1 ∧
     smpDotR (mlD4Root ⟨2, by decide⟩) p = -p 0 + p 1 ∧
     smpDotR (mlD4Root ⟨3, by decide⟩) p = -p 0 - p 1 ∧
     smpDotR (mlD4Root ⟨4, by decide⟩) p = p 0 + p 2 ∧
     smpDotR (mlD4Root ⟨5, by decide⟩) p = p 0 - p 2 ∧
     smpDotR (mlD4Root ⟨6, by decide⟩) p = -p 0 + p 2 ∧
     smpDotR (mlD4Root ⟨7, by decide⟩) p = -p 0 - p 2) ∧
    (smpDotR (mlD4Root ⟨8, by decide⟩) p = p 0 + p 3 ∧
     smpDotR (mlD4Root ⟨9, by decide⟩) p = p 0 - p 3 ∧
     smpDotR (mlD4Root ⟨10, by decide⟩) p = -p 0 + p 3 ∧
     smpDotR (mlD4Root ⟨11, by decide⟩) p = -p 0 - p 3 ∧
     smpDotR (mlD4Root ⟨12, by decide⟩) p = p 1 + p 2 ∧
     smpDotR (mlD4Root ⟨13, by decide⟩) p = p 1 - p 2 ∧
     smpDotR (mlD4Root ⟨14, by decide⟩) p = -p 1 + p 2 ∧
     smpDotR (mlD4Root ⟨15, by decide⟩) p = -p 1 - p 2) ∧
    (smpDotR (mlD4Root ⟨16, by decide⟩) p = p 1 + p 3 ∧
     smpDotR (mlD4Root ⟨17, by decide⟩) p = p 1 - p 3 ∧
     smpDotR (mlD4Root ⟨18, by decide⟩) p = -p 1 + p 3 ∧
     smpDotR (mlD4Root ⟨19, by decide⟩) p = -p 1 - p 3 ∧
     smpDotR (mlD4Root ⟨20, by decide⟩) p = p 2 + p 3 ∧
     smpDotR (mlD4Root ⟨21, by decide⟩) p = p 2 - p 3 ∧
     smpDotR (mlD4Root ⟨22, by decide⟩) p = -p 2 + p 3 ∧
     smpDotR (mlD4Root ⟨23, by decide⟩) p = -p 2 - p 3) := by
  refine ⟨⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩,
          ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩,
          ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩⟩
  · rw [smp_dotR_eval (mlD4Root ⟨0, by decide⟩) 1 1 0 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨1, by decide⟩) 1 (-1) 0 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨2, by decide⟩) (-1) 1 0 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨3, by decide⟩) (-1) (-1) 0 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨4, by decide⟩) 1 0 1 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨5, by decide⟩) 1 0 (-1) 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨6, by decide⟩) (-1) 0 1 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨7, by decide⟩) (-1) 0 (-1) 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨8, by decide⟩) 1 0 0 1 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨9, by decide⟩) 1 0 0 (-1) rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨10, by decide⟩) (-1) 0 0 1 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨11, by decide⟩) (-1) 0 0 (-1) rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨12, by decide⟩) 0 1 1 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨13, by decide⟩) 0 1 (-1) 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨14, by decide⟩) 0 (-1) 1 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨15, by decide⟩) 0 (-1) (-1) 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨16, by decide⟩) 0 1 0 1 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨17, by decide⟩) 0 1 0 (-1) rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨18, by decide⟩) 0 (-1) 0 1 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨19, by decide⟩) 0 (-1) 0 (-1) rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨20, by decide⟩) 0 0 1 1 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨21, by decide⟩) 0 0 1 (-1) rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨22, by decide⟩) 0 0 (-1) 1 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (mlD4Root ⟨23, by decide⟩) 0 0 (-1) (-1) rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring

private theorem smp_z4_dotR_table (p : Fin 4 → ℝ) :
    smpDotR (smpZ4Root ⟨0, by decide⟩) p = p 0 ∧
    smpDotR (smpZ4Root ⟨1, by decide⟩) p = -p 0 ∧
    smpDotR (smpZ4Root ⟨2, by decide⟩) p = p 1 ∧
    smpDotR (smpZ4Root ⟨3, by decide⟩) p = -p 1 ∧
    smpDotR (smpZ4Root ⟨4, by decide⟩) p = p 2 ∧
    smpDotR (smpZ4Root ⟨5, by decide⟩) p = -p 2 ∧
    smpDotR (smpZ4Root ⟨6, by decide⟩) p = p 3 ∧
    smpDotR (smpZ4Root ⟨7, by decide⟩) p = -p 3 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [smp_dotR_eval (smpZ4Root ⟨0, by decide⟩) 1 0 0 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (smpZ4Root ⟨1, by decide⟩) (-1) 0 0 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (smpZ4Root ⟨2, by decide⟩) 0 1 0 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (smpZ4Root ⟨3, by decide⟩) 0 (-1) 0 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (smpZ4Root ⟨4, by decide⟩) 0 0 1 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (smpZ4Root ⟨5, by decide⟩) 0 0 (-1) 0 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring
  · rw [smp_dotR_eval (smpZ4Root ⟨6, by decide⟩) 0 0 0 1 rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one]; ring
  · rw [smp_dotR_eval (smpZ4Root ⟨7, by decide⟩) 0 0 0 (-1) rfl rfl rfl rfl p]; simp only [Int.cast_zero, Int.cast_one, Int.cast_neg]; ring

/-- Headline Theorem 1 (Tier A: Exact 4D `D_4` Symanzik `O(a^4)` Isotropy vs `ℤ^4` `O(a^2)` Violation):
    1. Exact 2nd-moment `SO(4)` isotropy on all 24 `D_4` roots: `M^{(2)}_{ab}(D_4) = 12 δ_{ab}`.
    2. Exact 4th-moment `SO(4)` isotropy on all 24 `D_4` roots:
       `M^{(4)}_{abcd}(D_4) = 4 (δ_{ab} δ_{cd} + δ_{ac} δ_{bd} + δ_{ad} δ_{bc})`.
    3. Exact continuous momentum contractions over `ℝ` for ALL `p : Fin 4 → ℝ`:
       `∑_{r ∈ D_4} (r · p)^2 = 12 p^2` and `∑_{r ∈ D_4} (r · p)^4 = 12 (p^2)^2`, proving the
       `O(a^2)` rotational-breaking Symanzik operator `∑_μ p_μ^4` vanishes identically on `D_4`.
    4. Sharp negative contrast on hypercubic `ℤ^4` (`8` roots `±e_i`):
       - `M^{(2)}_{ab}(ℤ^4) = 2 δ_{ab}`,
       - `M^{(4)}_{0000}(ℤ^4) = 2 ≠ 0 = 3 * M^{(4)}_{0011}(ℤ^4)` (and `a ≠ b → M^{(4)}_{aaaa} ≠ 3 M^{(4)}_{aabb}`),
       - `∑_{r ∈ ℤ^4} (r · p)^4 = 2 ∑_μ p_μ^4`, giving a nonzero `O(a^2)` rotational splitting
         between equal-norm vectors `vAxis = (2, 0, 0, 0)` and `vDiag = (1, 1, 1, 1)` (`32 ≠ 8`
         on `ℤ^4` versus `192 = 192` on `D_4`). -/
theorem thm_smp_d4_symanzik_o_a4_isotropy :
    (∀ a b : Fin 4, smpD4Mom2 a b = 12 * smpKron4 a b) ∧
    (∀ a b c d : Fin 4,
      smpD4Mom4 a b c d =
        4 * (smpKron4 a b * smpKron4 c d + smpKron4 a c * smpKron4 b d +
             smpKron4 a d * smpKron4 b c)) ∧
    (∀ p : Fin 4 → ℝ,
      (∑ i : Fin 24, (smpDotR (mlD4Root i) p) ^ 2) = 12 * smpNormSqR p ∧
      (∑ i : Fin 24, (smpDotR (mlD4Root i) p) ^ 4) = 12 * (smpNormSqR p) ^ 2) ∧
    ((∀ a b : Fin 4, smpZ4Mom2 a b = 2 * smpKron4 a b) ∧
     (smpZ4Mom4 0 0 0 0 = 2 ∧ smpZ4Mom4 0 0 1 1 = 0 ∧
      smpZ4Mom4 0 0 0 0 ≠ 3 * smpZ4Mom4 0 0 1 1) ∧
     (∀ a b : Fin 4, a ≠ b → smpZ4Mom4 a a a a ≠ 3 * smpZ4Mom4 a a b b) ∧
     (∀ p : Fin 4 → ℝ,
       (∑ i : Fin 8, (smpDotR (smpZ4Root i) p) ^ 2) = 2 * smpNormSqR p ∧
       (∑ i : Fin 8, (smpDotR (smpZ4Root i) p) ^ 4) = 2 * smpPow4SumR p) ∧
     (let vAxis : Fin 4 → ℝ := ![2, 0, 0, 0]
      let vDiag : Fin 4 → ℝ := ![1, 1, 1, 1]
      smpNormSqR vAxis = smpNormSqR vDiag ∧
      (∑ i : Fin 24, (smpDotR (mlD4Root i) vAxis) ^ 4) =
        (∑ i : Fin 24, (smpDotR (mlD4Root i) vDiag) ^ 4) ∧
      (∑ i : Fin 8, (smpDotR (smpZ4Root i) vAxis) ^ 4) ≠
        (∑ i : Fin 8, (smpDotR (smpZ4Root i) vDiag) ^ 4))) := by
  have hD4Poly : ∀ p : Fin 4 → ℝ,
      (∑ i : Fin 24, (smpDotR (mlD4Root i) p) ^ 2) = 12 * smpNormSqR p ∧
      (∑ i : Fin 24, (smpDotR (mlD4Root i) p) ^ 4) = 12 * (smpNormSqR p) ^ 2 := by
    intro p
    rcases smp_d4_dotR_table p with
      ⟨⟨e0, e1, e2, e3, e4, e5, e6, e7⟩,
       ⟨e8, e9, e10, e11, e12, e13, e14, e15⟩,
       ⟨e16, e17, e18, e19, e20, e21, e22, e23⟩⟩
    constructor
    · rw [smp_sum_fin24, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11,
          e12, e13, e14, e15, e16, e17, e18, e19, e20, e21, e22, e23]
      simp only [smpNormSqR, Fin.sum_univ_four]
      ring
    · rw [smp_sum_fin24, e0, e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11,
          e12, e13, e14, e15, e16, e17, e18, e19, e20, e21, e22, e23]
      simp only [smpNormSqR, Fin.sum_univ_four]
      ring
  have hZ4Poly : ∀ p : Fin 4 → ℝ,
      (∑ i : Fin 8, (smpDotR (smpZ4Root i) p) ^ 2) = 2 * smpNormSqR p ∧
      (∑ i : Fin 8, (smpDotR (smpZ4Root i) p) ^ 4) = 2 * smpPow4SumR p := by
    intro p
    rcases smp_z4_dotR_table p with ⟨z0, z1, z2, z3, z4, z5, z6, z7⟩
    constructor
    · rw [smp_sum_fin8, z0, z1, z2, z3, z4, z5, z6, z7]
      simp only [smpNormSqR, Fin.sum_univ_four]
      ring
    · rw [smp_sum_fin8, z0, z1, z2, z3, z4, z5, z6, z7]
      simp only [smpPow4SumR, Fin.sum_univ_four]
      ring
  have hContrast :
      let vAxis : Fin 4 → ℝ := ![2, 0, 0, 0]
      let vDiag : Fin 4 → ℝ := ![1, 1, 1, 1]
      smpNormSqR vAxis = smpNormSqR vDiag ∧
      (∑ i : Fin 24, (smpDotR (mlD4Root i) vAxis) ^ 4) =
        (∑ i : Fin 24, (smpDotR (mlD4Root i) vDiag) ^ 4) ∧
      (∑ i : Fin 8, (smpDotR (smpZ4Root i) vAxis) ^ 4) ≠
        (∑ i : Fin 8, (smpDotR (smpZ4Root i) vDiag) ^ 4) := by
    intro vAxis vDiag
    have hNorm : smpNormSqR vAxis = smpNormSqR vDiag := by
      rw [smpNormSqR, smpNormSqR, Fin.sum_univ_four, Fin.sum_univ_four]
      change (2 : ℝ) ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 = 1 ^ 2 + 1 ^ 2 + 1 ^ 2 + 1 ^ 2
      norm_num
    refine ⟨hNorm, ?_, ?_⟩
    · rw [(hD4Poly vAxis).2, (hD4Poly vDiag).2, hNorm]
    · rw [(hZ4Poly vAxis).2, (hZ4Poly vDiag).2, smpPow4SumR, smpPow4SumR,
          Fin.sum_univ_four, Fin.sum_univ_four]
      change 2 * ((2 : ℝ) ^ 4 + 0 ^ 4 + 0 ^ 4 + 0 ^ 4) ≠
        2 * ((1 : ℝ) ^ 4 + 1 ^ 4 + 1 ^ 4 + 1 ^ 4)
      norm_num
  have hMom2 : ∀ a b : Fin 4, smpD4Mom2 a b = 12 * smpKron4 a b := by
    intro a b
    rw [smpD4Mom2, smp_sum_fin24]
    revert a b
    decide
  have hMom4 : ∀ a b c d : Fin 4,
      smpD4Mom4 a b c d =
        4 * (smpKron4 a b * smpKron4 c d + smpKron4 a c * smpKron4 b d +
             smpKron4 a d * smpKron4 b c) := by
    intro a b c d
    rw [smpD4Mom4, smp_sum_fin24]
    revert a b c d
    decide
  have hZ4Mom2 : ∀ a b : Fin 4, smpZ4Mom2 a b = 2 * smpKron4 a b := by
    intro a b
    rw [smpZ4Mom2, smp_sum_fin8]
    revert a b
    decide
  have hZ4Mom4All : ∀ a b : Fin 4, a ≠ b → smpZ4Mom4 a a a a ≠ 3 * smpZ4Mom4 a a b b := by
    intro a b
    rw [smpZ4Mom4, smpZ4Mom4, smp_sum_fin8, smp_sum_fin8]
    revert a b
    decide
  exact ⟨hMom2, hMom4, hD4Poly,
    ⟨hZ4Mom2, ⟨by decide, by decide, by decide⟩, hZ4Mom4All, hZ4Poly, hContrast⟩⟩


/-! ## Section 2: Discrete `D_4` Lattice Ward-Takahashi Identity & 16-Weyl Charge Sum Rules -/

/-- Discrete forward difference `∇^+_r f(x) = f(x + δ_r) - f(x)` along link direction `r`. -/
def smpFwdDiff {G : Type} [AddCommGroup G] (δ : Fin 24 → G) (f : G → ℂ) (x : G) (r : Fin 24) : ℂ :=
  f (x + δ r) - f x

/-- Discrete backward current divergence `(∇^- · J)(x) = ∑_r (J(x, r) - J(x - δ_r, r))`. -/
def smpBwdDiv {G : Type} [AddCommGroup G] (δ : Fin 24 → G) (J : G → Fin 24 → ℂ) (x : G) : ℂ :=
  ∑ r : Fin 24, (J x r - J (x - δ r) r)

/-- Gauge-covariant forward difference `D^+_r(U, ψ)(x) = U(x, r) ψ(x + δ_r) - ψ(x)`. -/
def smpCovDiff {G : Type} [AddCommGroup G] (δ : Fin 24 → G)
    (U : G → Fin 24 → ℂ) (ψ : G → ℂ) (x : G) (r : Fin 24) : ℂ :=
  U x r * ψ (x + δ r) - ψ x

/-- Local `U(1)` gauge transformation of link variable `U'(x, r) = g(x) U(x, r) g^*(x + δ_r)`. -/
def smpGaugeLink {G : Type} [AddCommGroup G] (δ : Fin 24 → G)
    (g : G → ℂ) (U : G → Fin 24 → ℂ) (x : G) (r : Fin 24) : ℂ :=
  g x * U x r * star (g (x + δ r))

/-- Gauge-invariant lattice link bilinear `ψ^*(x) U(x, r) ψ(x + δ_r)`. -/
def smpLinkBilinear {G : Type} [AddCommGroup G] (δ : Fin 24 → G)
    (U : G → Fin 24 → ℂ) (ψ : G → ℂ) (x : G) (r : Fin 24) : ℂ :=
  star (ψ x) * U x r * ψ (x + δ r)

/-- Exact 24 `D_4` link shifts on the ambient finite periodic 4-torus `Fin 4 → ZMod (L + 1)`
    (for even `L + 1`, the ambient torus splits into two disjoint even/odd coordinate-sum `D_4`
    sublattices, and every `D_4` shift preserves sublattice parity). -/
def smpD4TorusShift (L : ℕ) (r : Fin 24) (μ : Fin 4) : ZMod (L + 1) :=
  (mlD4Root r μ : ZMod (L + 1))

private theorem smp_sum_sub_shift {G : Type} [AddCommGroup G] [Fintype G]
    (d : G) (f : G → ℂ) : (∑ x : G, f (x - d)) = ∑ x : G, f x := by
  let e : G ≃ G :=
    { toFun := fun x => x - d
      invFun := fun x => x + d
      left_inv := fun x => by
        dsimp only
        rw [sub_eq_add_neg, add_assoc, neg_add_cancel, add_zero]
      right_inv := fun x => by
        dsimp only
        rw [sub_eq_add_neg, add_assoc, add_comm d (-d), neg_add_cancel, add_zero] }
  exact Fintype.sum_equiv e (fun x => f (x - d)) f (fun _ => rfl)

/-- One left-handed Weyl fermion state in one Standard Model + `ν_R^c` generation. -/
structure SMPWeylState where
  sixY : ℤ
  twoT3 : ℤ
  triality : ℤ
  isDoublet : ℤ
  deriving DecidableEq, Repr

/-- Exact integer electric charge `6 Q = 3 (2 T_3) + 6 Y`. -/
def SMPWeylState.sixQ (s : SMPWeylState) : ℤ :=
  3 * s.twoT3 + s.sixY

/-- Exact 16-Weyl-fermion one-generation table (`Q_L(6), u_R^c(3), d_R^c(3), L_L(2), e_R^c(1), ν_R^c(1)`). -/
def smpWeyl16 (i : Fin 16) : SMPWeylState :=
  match i.val with
  | 0  => ⟨ 1,  1, 1, 1⟩
  | 1  => ⟨ 1,  1, 1, 1⟩
  | 2  => ⟨ 1,  1, 1, 1⟩
  | 3  => ⟨ 1, -1, 1, 1⟩
  | 4  => ⟨ 1, -1, 1, 1⟩
  | 5  => ⟨ 1, -1, 1, 1⟩
  | 6  => ⟨-4,  0, 2, 0⟩
  | 7  => ⟨-4,  0, 2, 0⟩
  | 8  => ⟨-4,  0, 2, 0⟩
  | 9  => ⟨ 2,  0, 2, 0⟩
  | 10 => ⟨ 2,  0, 2, 0⟩
  | 11 => ⟨ 2,  0, 2, 0⟩
  | 12 => ⟨-3,  1, 0, 1⟩
  | 13 => ⟨-3, -1, 0, 1⟩
  | 14 => ⟨ 6,  0, 0, 0⟩
  | _  => ⟨ 0,  0, 0, 0⟩

/-- Rational electric charge `Q_f = (6 Q_f) / 6` on `Fin 16`. -/
def smpWeylQ (i : Fin 16) : ℚ := ((smpWeyl16 i).sixQ : ℚ) / 6

/-- Rational weak isospin `T_{3,f} = (2 T_{3,f}) / 2` on `Fin 16`. -/
def smpWeylT3 (i : Fin 16) : ℚ := ((smpWeyl16 i).twoT3 : ℚ) / 2

/-- Headline Theorem 2 (Tier A: Discrete `D_4` Lattice Ward-Takahashi Identity & 16-Weyl Charge Sum Rules):
    1. On ANY finite Abelian lattice `G` with 24 link shifts `δ` (and specifically on the ambient
       periodic 4-torus `Fin 4 → ZMod (L + 1)` with `smpD4TorusShift L`, which decomposes into two
       parity-preserving `D_4` sublattices when `L + 1` is even):
       - Exact global current-divergence cancellation `∑_x (∇^- · J)(x) = 0`.
       - Exact summation-by-parts Ward identity:
         `∑_{x, r} (∇^+_r α)(x) J(x, r) = - ∑_x α(x) (∇^- · J)(x)`.
       - Exact `U(1)` gauge covariance of covariant forward differences `D^+_r(U', g ψ) = g D^+_r(U, ψ)`
         and exact `U(1)` gauge invariance of the link bilinear `ψ^* U ψ`.
    2. Exact Tong `Z_6` quotient congruence `(2 t + 3 d + 6 Y) = 0` in `ZMod 6` across all 16 Weyl
       fermions per generation, forcing `3 Q ∈ ℤ` on all states and `Q ∈ ℤ` on all color singlets.
    3. Exact electric charge and weak-isospin sum rules over `ℚ`:
       - `∑_{16} Q_f = 0`, `∑_{16} Q_f^3 = 0`,
       - `∑_{16} Q_f^2 = 16 / 3` (per-chirality Dirac sum `Tr_Dirac(Q^2) = (1/2) ∑_{16} Q_f^2 = 8 / 3`),
       - `∑_{16} T_{3L,f}^2 = 2` (chirality-averaged Dirac trace `(1/4) Tr_{4N}(T_{3L}^2 P_L) = (1/2) ∑_{16} T_{3L,f}^2 = 1`),
       - Exact GUT Weinberg angle `sin^2 θ_W = ∑_{16} T_{3L,f}^2 / ∑_{16} Q_f^2 = 3 / 8`. -/
theorem thm_smp_qed_ward_and_charge_quantization :
    (∀ (G : Type) [AddCommGroup G] [Fintype G] (δ : Fin 24 → G)
      (J : G → Fin 24 → ℂ) (α : G → ℂ),
      (∑ x : G, smpBwdDiv δ J x) = 0 ∧
      (∑ x : G, ∑ r : Fin 24, smpFwdDiff δ α x r * J x r) =
        -(∑ x : G, α x * smpBwdDiv δ J x)) ∧
    (∀ (G : Type) [AddCommGroup G] (δ : Fin 24 → G)
      (g ψ : G → ℂ) (U : G → Fin 24 → ℂ),
      (∀ x : G, g x * star (g x) = 1) →
      ∀ (x : G) (r : Fin 24),
        smpCovDiff δ (smpGaugeLink δ g U) (fun y => g y * ψ y) x r =
          g x * smpCovDiff δ U ψ x r ∧
        smpLinkBilinear δ (smpGaugeLink δ g U) (fun y => g y * ψ y) x r =
          smpLinkBilinear δ U ψ x r) ∧
    (∀ (L : ℕ) (J : (Fin 4 → ZMod (L + 1)) → Fin 24 → ℂ),
      (∑ x : Fin 4 → ZMod (L + 1), smpBwdDiv (smpD4TorusShift L) J x) = 0) ∧
    ((∀ f : Fin 16,
      ((2 * (smpWeyl16 f).triality + 3 * (smpWeyl16 f).isDoublet + (smpWeyl16 f).sixY : ℤ) : ZMod 6) = 0) ∧
     (∀ f : Fin 16, (smpWeyl16 f).sixQ % 2 = 0) ∧
     (∀ f : Fin 16, (smpWeyl16 f).triality = 0 → (smpWeyl16 f).sixQ % 6 = 0)) ∧
    ((∑ f : Fin 16, smpWeylQ f) = 0 ∧
     (∑ f : Fin 16, (smpWeylQ f) ^ 3) = 0 ∧
     (∑ f : Fin 16, (smpWeylQ f) ^ 2) = 16 / 3 ∧
     ((1 / 2 : ℚ) * (∑ f : Fin 16, (smpWeylQ f) ^ 2) = 8 / 3) ∧
     (∑ f : Fin 16, (smpWeylT3 f) ^ 2) = 2 ∧
     ((1 / 2 : ℚ) * (∑ f : Fin 16, (smpWeylT3 f) ^ 2) = 1) ∧
     ((∑ f : Fin 16, (smpWeylT3 f) ^ 2) / (∑ f : Fin 16, (smpWeylQ f) ^ 2) = 3 / 8)) := by
  have hWardGen : ∀ (G : Type) [AddCommGroup G] [Fintype G] (δ : Fin 24 → G)
      (J : G → Fin 24 → ℂ) (α : G → ℂ),
      (∑ x : G, smpBwdDiv δ J x) = 0 ∧
      (∑ x : G, ∑ r : Fin 24, smpFwdDiff δ α x r * J x r) =
        -(∑ x : G, α x * smpBwdDiv δ J x) := by
    intro G _ _ δ J α
    constructor
    · calc (∑ x : G, smpBwdDiv δ J x)
          = ∑ r : Fin 24, ∑ x : G, (J x r - J (x - δ r) r) := by
              unfold smpBwdDiv; exact Finset.sum_comm
        _ = ∑ r : Fin 24, ((∑ x : G, J x r) - (∑ x : G, J (x - δ r) r)) := by
              refine Finset.sum_congr rfl fun r _ => by rw [Finset.sum_sub_distrib]
        _ = ∑ r : Fin 24, ((∑ x : G, J x r) - (∑ x : G, J x r)) := by
              refine Finset.sum_congr rfl fun r _ => by rw [smp_sum_sub_shift (δ r) (fun x => J x r)]
        _ = 0 := by simp
    · have hShiftProd : ∀ r : Fin 24,
          (∑ x : G, α (x + δ r) * J x r) = ∑ x : G, α x * J (x - δ r) r := by
        intro r
        have hs := (smp_sum_sub_shift (δ r) (fun x => α (x + δ r) * J x r)).symm
        rw [hs]
        refine Finset.sum_congr rfl fun x _ => ?_
        have hx : (x - δ r) + δ r = x := by
          rw [sub_eq_add_neg, add_assoc, neg_add_cancel, add_zero]
        rw [hx]
      calc (∑ x : G, ∑ r : Fin 24, smpFwdDiff δ α x r * J x r)
          = ∑ r : Fin 24, ∑ x : G, (α (x + δ r) * J x r - α x * J x r) := by
              rw [Finset.sum_comm]
              refine Finset.sum_congr rfl fun r _ => Finset.sum_congr rfl fun x _ => ?_
              unfold smpFwdDiff; ring
        _ = ∑ r : Fin 24, ((∑ x : G, α (x + δ r) * J x r) - (∑ x : G, α x * J x r)) := by
              refine Finset.sum_congr rfl fun r _ => by rw [Finset.sum_sub_distrib]
        _ = ∑ r : Fin 24, ((∑ x : G, α x * J (x - δ r) r) - (∑ x : G, α x * J x r)) := by
              refine Finset.sum_congr rfl fun r _ => by rw [hShiftProd r]
        _ = ∑ r : Fin 24, ∑ x : G, -(α x * (J x r - J (x - δ r) r)) := by
              refine Finset.sum_congr rfl fun r _ => ?_
              rw [← Finset.sum_sub_distrib]
              refine Finset.sum_congr rfl fun x _ => by ring
        _ = -(∑ x : G, ∑ r : Fin 24, α x * (J x r - J (x - δ r) r)) := by
              rw [Finset.sum_comm]
              simp only [Finset.sum_neg_distrib]
        _ = -(∑ x : G, α x * smpBwdDiv δ J x) := by
              congr 1
              refine Finset.sum_congr rfl fun x _ => ?_
              unfold smpBwdDiv; rw [Finset.mul_sum]
  have hCov : ∀ (G : Type) [AddCommGroup G] (δ : Fin 24 → G)
      (g ψ : G → ℂ) (U : G → Fin 24 → ℂ),
      (∀ x : G, g x * star (g x) = 1) →
      ∀ (x : G) (r : Fin 24),
        smpCovDiff δ (smpGaugeLink δ g U) (fun y => g y * ψ y) x r =
          g x * smpCovDiff δ U ψ x r ∧
        smpLinkBilinear δ (smpGaugeLink δ g U) (fun y => g y * ψ y) x r =
          smpLinkBilinear δ U ψ x r := by
    intro G _ δ g ψ U hg x r
    have hgx : g x * star (g x) = 1 := hg x
    have hgy : g (x + δ r) * star (g (x + δ r)) = 1 := hg (x + δ r)
    constructor
    · unfold smpCovDiff smpGaugeLink
      calc g x * U x r * star (g (x + δ r)) * (g (x + δ r) * ψ (x + δ r)) - g x * ψ x
          = g x * U x r * (g (x + δ r) * star (g (x + δ r))) * ψ (x + δ r) - g x * ψ x := by ring
        _ = g x * U x r * 1 * ψ (x + δ r) - g x * ψ x := by rw [hgy]
        _ = g x * (U x r * ψ (x + δ r) - ψ x) := by ring
    · unfold smpLinkBilinear smpGaugeLink
      rw [star_mul]
      calc star (ψ x) * star (g x) * (g x * U x r * star (g (x + δ r))) * (g (x + δ r) * ψ (x + δ r))
          = star (ψ x) * (g x * star (g x)) * U x r * (g (x + δ r) * star (g (x + δ r))) * ψ (x + δ r) := by ring
        _ = star (ψ x) * 1 * U x r * 1 * ψ (x + δ r) := by rw [hgx, hgy]
        _ = star (ψ x) * U x r * ψ (x + δ r) := by ring
  have hTorus : ∀ (L : ℕ) (J : (Fin 4 → ZMod (L + 1)) → Fin 24 → ℂ),
      (∑ x : Fin 4 → ZMod (L + 1), smpBwdDiv (smpD4TorusShift L) J x) = 0 := by
    intro L J
    exact (hWardGen (Fin 4 → ZMod (L + 1)) (smpD4TorusShift L) J (fun _ => 0)).1
  have hSumQ1Int : (∑ f : Fin 16, (smpWeyl16 f).sixQ) = 0 := by decide
  have hSumQ3Int : (∑ f : Fin 16, (smpWeyl16 f).sixQ ^ 3) = 0 := by decide
  have hSumQ2Int : (∑ f : Fin 16, (smpWeyl16 f).sixQ ^ 2) = 192 := by decide
  have hSumT3Int : (∑ f : Fin 16, (smpWeyl16 f).twoT3 ^ 2) = 8 := by decide
  have hQ1 : (∑ f : Fin 16, smpWeylQ f) = 0 := by
    calc (∑ f : Fin 16, smpWeylQ f)
        = ∑ f : Fin 16, (((smpWeyl16 f).sixQ : ℤ) : ℚ) * (1 / 6) :=
            Finset.sum_congr rfl fun f _ => by unfold smpWeylQ; ring
      _ = (∑ f : Fin 16, (((smpWeyl16 f).sixQ : ℤ) : ℚ)) * (1 / 6) := by rw [← Finset.sum_mul]
      _ = ((∑ f : Fin 16, (smpWeyl16 f).sixQ : ℤ) : ℚ) * (1 / 6) := by rw [← Int.cast_sum]
      _ = 0 := by rw [hSumQ1Int]; norm_num
  have hQ3 : (∑ f : Fin 16, (smpWeylQ f) ^ 3) = 0 := by
    calc (∑ f : Fin 16, (smpWeylQ f) ^ 3)
        = ∑ f : Fin 16, (((smpWeyl16 f).sixQ ^ 3 : ℤ) : ℚ) * (1 / 216) :=
            Finset.sum_congr rfl fun f _ => by unfold smpWeylQ; rw [Int.cast_pow]; ring
      _ = (∑ f : Fin 16, (((smpWeyl16 f).sixQ ^ 3 : ℤ) : ℚ)) * (1 / 216) := by rw [← Finset.sum_mul]
      _ = ((∑ f : Fin 16, (smpWeyl16 f).sixQ ^ 3 : ℤ) : ℚ) * (1 / 216) := by rw [← Int.cast_sum]
      _ = 0 := by rw [hSumQ3Int]; norm_num
  have hQ2 : (∑ f : Fin 16, (smpWeylQ f) ^ 2) = 16 / 3 := by
    calc (∑ f : Fin 16, (smpWeylQ f) ^ 2)
        = ∑ f : Fin 16, (((smpWeyl16 f).sixQ ^ 2 : ℤ) : ℚ) * (1 / 36) :=
            Finset.sum_congr rfl fun f _ => by unfold smpWeylQ; rw [Int.cast_pow]; ring
      _ = (∑ f : Fin 16, (((smpWeyl16 f).sixQ ^ 2 : ℤ) : ℚ)) * (1 / 36) := by rw [← Finset.sum_mul]
      _ = ((∑ f : Fin 16, (smpWeyl16 f).sixQ ^ 2 : ℤ) : ℚ) * (1 / 36) := by rw [← Int.cast_sum]
      _ = 16 / 3 := by rw [hSumQ2Int]; norm_num
  have hT3 : (∑ f : Fin 16, (smpWeylT3 f) ^ 2) = 2 := by
    calc (∑ f : Fin 16, (smpWeylT3 f) ^ 2)
        = ∑ f : Fin 16, (((smpWeyl16 f).twoT3 ^ 2 : ℤ) : ℚ) * (1 / 4) :=
            Finset.sum_congr rfl fun f _ => by unfold smpWeylT3; rw [Int.cast_pow]; ring
      _ = (∑ f : Fin 16, (((smpWeyl16 f).twoT3 ^ 2 : ℤ) : ℚ)) * (1 / 4) := by rw [← Finset.sum_mul]
      _ = ((∑ f : Fin 16, (smpWeyl16 f).twoT3 ^ 2 : ℤ) : ℚ) * (1 / 4) := by rw [← Int.cast_sum]
      _ = 2 := by rw [hSumT3Int]; norm_num
  refine ⟨hWardGen, hCov, hTorus, ⟨by decide, by decide, by decide⟩,
    ⟨hQ1, hQ3, hQ2, ?_, hT3, ?_, ?_⟩⟩
  · rw [hQ2]; norm_num
  · rw [hT3]; norm_num
  · rw [hT3, hQ2]; norm_num


/-! ## Section 3: Electroweak Sirlin `Δr`, `Z`-Pole Couplings & `D_* = 13` KK Decoupling -/

/-- Neutral-current vector coupling `g_V(f) = T_3 - 2 Q sin^2 θ_W` over `ℚ`. -/
def smpZGV (t3 q s2 : ℚ) : ℚ := t3 - 2 * q * s2

/-- Neutral-current axial coupling `g_A(f) = T_3` over `ℚ`. -/
def smpZGA (t3 : ℚ) : ℚ := t3

/-- Neutral-current squared coupling combination `g_V^2 + g_A^2` entering `Γ(Z → f f̄)`. -/
def smpZCouplingSq (t3 q s2 : ℚ) : ℚ := (smpZGV t3 q s2) ^ 2 + (smpZGA t3) ^ 2

/-- Dimension-6 oblique scaling `c * (v / M_KK)^2` for `S`, `T`, and `δ g_{b_L}`. -/
noncomputable def smpDecoupleDim6 (c v mKK : ℝ) : ℝ := c * (v / mKK) ^ 2

/-- Dimension-8 oblique scaling `c * (v / M_KK)^4` for `U`. -/
noncomputable def smpDecoupleDim8 (c v mKK : ℝ) : ℝ := c * (v / mKK) ^ 4

/-- Exact PDG 2024 correlated 2D `(S, T)` electroweak oblique `χ²` quadratic form:
    `S_exp = -0.04 ± 0.10`, `T_exp = 0.01 ± 0.12`, correlation `ρ = +0.92`. -/
noncomputable def smpPdgChi2ST (S T : ℝ) : ℝ :=
  let ds := (S - (-4 / 100 : ℝ)) / (1 / 10 : ℝ)
  let dt := (T - (1 / 100 : ℝ)) / (12 / 100 : ℝ)
  (ds ^ 2 - 2 * (92 / 100 : ℝ) * ds * dt + dt ^ 2) / (1 - (92 / 100 : ℝ) ^ 2)

private theorem smp_pdg_chi2_ray_bound (cS cT v M_0 M_KK B : ℝ)
    (hv : 0 < v) (hM0 : 0 < M_0) (hLe : M_0 ≤ M_KK)
    (hZero : smpPdgChi2ST 0 0 < B)
    (hEnd : smpPdgChi2ST (smpDecoupleDim6 cS v M_0) (smpDecoupleDim6 cT v M_0) < B) :
    smpPdgChi2ST (smpDecoupleDim6 cS v M_KK) (smpDecoupleDim6 cT v M_KK) < B := by
  have hMKK : 0 < M_KK := lt_of_lt_of_le hM0 hLe
  have hDiv : v / M_KK ≤ v / M_0 := div_le_div_of_nonneg_left (le_of_lt hv) hM0 hLe
  have hDivNonneg : 0 ≤ v / M_KK := div_nonneg (le_of_lt hv) (le_of_lt hMKK)
  set ξ : ℝ := (v / M_KK) ^ 2
  set ξ0 : ℝ := (v / M_0) ^ 2
  have hXiNonneg : 0 ≤ ξ := sq_nonneg _
  have hXi0Pos : 0 < ξ0 := sq_pos_of_pos (div_pos hv hM0)
  have hXiLe : ξ ≤ ξ0 := by
    change (v / M_KK) ^ 2 ≤ (v / M_0) ^ 2
    rw [sq, sq]
    exact mul_le_mul hDiv hDiv hDivNonneg (le_trans hDivNonneg hDiv)
  let u : ℝ := 10 * cS
  let w : ℝ := (25 / 3 : ℝ) * cT
  let d0 : ℝ := (2 / 5 : ℝ)
  let t0 : ℝ := -(1 / 12 : ℝ)
  let den : ℝ := 1 - (92 / 100 : ℝ) ^ 2
  have hDenPos : 0 < den := by dsimp only [den]; norm_num
  have hDenNe : den ≠ 0 := ne_of_gt hDenPos
  let A : ℝ := (u ^ 2 - 2 * (92 / 100 : ℝ) * u * w + w ^ 2) / den
  let L : ℝ := (2 * u * d0 - 2 * (92 / 100 : ℝ) * (u * t0 + w * d0) + 2 * w * t0) / den
  let C0 : ℝ := (d0 ^ 2 - 2 * (92 / 100 : ℝ) * d0 * t0 + t0 ^ 2) / den
  have hQuad : ∀ t : ℝ, smpPdgChi2ST (cS * t) (cT * t) = A * t ^ 2 + L * t + C0 := by
    intro t
    have hds : (cS * t - (-4 / 100 : ℝ)) / (1 / 10 : ℝ) = u * t + d0 := by
      dsimp only [u, d0]
      rw [div_eq_iff (by norm_num : (1 / 10 : ℝ) ≠ 0)]
      ring
    have hdt : (cT * t - (1 / 100 : ℝ)) / (12 / 100 : ℝ) = w * t + t0 := by
      dsimp only [w, t0]
      rw [div_eq_iff (by norm_num : (12 / 100 : ℝ) ≠ 0)]
      ring
    unfold smpPdgChi2ST
    dsimp only
    rw [hds, hdt]
    change ((u * t + d0) ^ 2 - 2 * (92 / 100 : ℝ) * (u * t + d0) * (w * t + t0) + (w * t + t0) ^ 2) / den =
      A * t ^ 2 + L * t + C0
    rw [div_eq_iff hDenNe]
    dsimp only [A, L, C0]
    have h1 : (u ^ 2 - 2 * (92 / 100 : ℝ) * u * w + w ^ 2) / den * den =
        u ^ 2 - 2 * (92 / 100 : ℝ) * u * w + w ^ 2 := div_mul_cancel₀ _ hDenNe
    have h2 : (2 * u * d0 - 2 * (92 / 100 : ℝ) * (u * t0 + w * d0) + 2 * w * t0) / den * den =
        2 * u * d0 - 2 * (92 / 100 : ℝ) * (u * t0 + w * d0) + 2 * w * t0 := div_mul_cancel₀ _ hDenNe
    have h3 : (d0 ^ 2 - 2 * (92 / 100 : ℝ) * d0 * t0 + t0 ^ 2) / den * den =
        d0 ^ 2 - 2 * (92 / 100 : ℝ) * d0 * t0 + t0 ^ 2 := div_mul_cancel₀ _ hDenNe
    have hDist :
        (((u ^ 2 - 2 * (92 / 100 : ℝ) * u * w + w ^ 2) / den) * t ^ 2 +
         ((2 * u * d0 - 2 * (92 / 100 : ℝ) * (u * t0 + w * d0) + 2 * w * t0) / den) * t +
         (d0 ^ 2 - 2 * (92 / 100 : ℝ) * d0 * t0 + t0 ^ 2) / den) * den =
        ((u ^ 2 - 2 * (92 / 100 : ℝ) * u * w + w ^ 2) / den * den) * t ^ 2 +
        ((2 * u * d0 - 2 * (92 / 100 : ℝ) * (u * t0 + w * d0) + 2 * w * t0) / den * den) * t +
        (d0 ^ 2 - 2 * (92 / 100 : ℝ) * d0 * t0 + t0 ^ 2) / den * den := by ring
    rw [hDist, h1, h2, h3]
    ring
  have hANum : 0 ≤ u ^ 2 - 2 * (92 / 100 : ℝ) * u * w + w ^ 2 := by
    have hSq : u ^ 2 - 2 * (92 / 100 : ℝ) * u * w + w ^ 2 =
        (u - (92 / 100 : ℝ) * w) ^ 2 + (1 - (92 / 100 : ℝ) ^ 2) * w ^ 2 := by ring
    rw [hSq]
    have h1 : 0 ≤ (u - (92 / 100 : ℝ) * w) ^ 2 := sq_nonneg _
    have h2 : 0 ≤ (1 - (92 / 100 : ℝ) ^ 2) * w ^ 2 :=
      mul_nonneg (by norm_num) (sq_nonneg _)
    linarith only [h1, h2]
  have hA : 0 ≤ A := div_nonneg hANum (le_of_lt hDenPos)
  have hC0 : C0 = smpPdgChi2ST 0 0 := by
    have h := hQuad 0
    have h0 : A * (0 : ℝ) ^ 2 + L * 0 + C0 = C0 := by ring
    have hcS : cS * 0 = 0 := mul_zero cS
    have hcT : cT * 0 = 0 := mul_zero cT
    rw [hcS, hcT, h0] at h
    exact h.symm
  have hV1 : A * ξ0 ^ 2 + L * ξ0 + C0 =
      smpPdgChi2ST (smpDecoupleDim6 cS v M_0) (smpDecoupleDim6 cT v M_0) := by
    unfold smpDecoupleDim6
    exact (hQuad ξ0).symm
  have hV : smpPdgChi2ST (smpDecoupleDim6 cS v M_KK) (smpDecoupleDim6 cT v M_KK) =
      A * ξ ^ 2 + L * ξ + C0 := by
    unfold smpDecoupleDim6
    exact hQuad ξ
  have hDiff : (ξ0 - ξ) * C0 + ξ * (A * ξ0 ^ 2 + L * ξ0 + C0) -
      ξ0 * (A * ξ ^ 2 + L * ξ + C0) = A * ξ0 * ξ * (ξ0 - ξ) := by ring
  have hGap : 0 ≤ A * ξ0 * ξ * (ξ0 - ξ) :=
    mul_nonneg (mul_nonneg (mul_nonneg hA (le_of_lt hXi0Pos)) hXiNonneg) (sub_nonneg.mpr hXiLe)
  have hConv : ξ0 * (A * ξ ^ 2 + L * ξ + C0) ≤
      (ξ0 - ξ) * C0 + ξ * (A * ξ0 ^ 2 + L * ξ0 + C0) := by
    linarith only [hDiff, hGap]
  have hB0 : C0 < B := by rw [hC0]; exact hZero
  have hB1 : A * ξ0 ^ 2 + L * ξ0 + C0 < B := by rw [hV1]; exact hEnd
  have hStrict : (ξ0 - ξ) * C0 + ξ * (A * ξ0 ^ 2 + L * ξ0 + C0) < ξ0 * B := by
    rcases eq_or_lt_of_le hXiNonneg with hEq0 | hXiPos
    · rw [← hEq0, sub_zero, zero_mul, add_zero]
      exact mul_lt_mul_of_pos_left hB0 hXi0Pos
    · have hT1 : 0 ≤ (ξ0 - ξ) * (B - C0) :=
        mul_nonneg (sub_nonneg.mpr hXiLe) (le_of_lt (sub_pos.mpr hB0))
      have hT2 : 0 < ξ * (B - (A * ξ0 ^ 2 + L * ξ0 + C0)) :=
        mul_pos hXiPos (sub_pos.mpr hB1)
      have hExp : ξ0 * B - ((ξ0 - ξ) * C0 + ξ * (A * ξ0 ^ 2 + L * ξ0 + C0)) =
          (ξ0 - ξ) * (B - C0) + ξ * (B - (A * ξ0 ^ 2 + L * ξ0 + C0)) := by ring
      linarith only [hExp, hT1, hT2]
  rw [hV]
  exact lt_of_not_ge fun hGe =>
    not_lt_of_ge (mul_le_mul_of_nonneg_left hGe (le_of_lt hXi0Pos))
      (lt_of_le_of_lt hConv hStrict)

/-- Headline Theorem 3 (Tier B/C: Sirlin `Δr` Identity, `Z`-Pole Couplings & `D_* = 13` KK Bounds):
    1. Exact Sirlin tree-to-1-loop electroweak `Δr` equivalence over `ℝ`:
       `M_W^2 (1 - M_W^2 / M_Z^2) (1 - Δr) = A_0^2 ↔ (2 M_W^2 - M_Z^2)^2 = M_Z^4 - 4 M_Z^2 (A_0^2 / (1 - Δr))`,
       plus strict monotonicity `0 < Δr_1 < Δr_2 < 1 → A_0^2 / (1 - Δr_1) < A_0^2 / (1 - Δr_2)`.
    2. Exact `Z`-pole fermion coupling identities `g_V^2 + g_A^2` for `ν, e, u, d` for all rational
       `s2 : ℚ`, exact purely-axial points (`g_V(e) = 0` at `s2 = 1/4`, `g_V(u) = 0` at `s2 = 3/8`),
       and exact GUT benchmark values at `s2 = 3/8`.
    3. Exact monotone `1 / M_KK^2` (`1 / M_KK^4` for `U`) decoupling and correlated 2D PDG `χ²_ST`
       bounds (`S_exp = -0.04 ± 0.10, T_exp = 0.01 ± 0.12, ρ = +0.92`, 95% CL `χ² < 5.99`):
       - Flat custodial `D_* = 13` GHU (`c_S = 13` bounding `4 π`, `c_T = 8` bounding `7.55`):
         `χ²_ST < 5.99` for all `M_KK ≥ 3000` GeV, and for all `M_KK ≥ 5000` GeV:
         `S < 0.035`, `T < 0.025`, `U < 10^{-5}`, `δ g_{b_L} < 0.002`, `χ²_ST < 5.99`.
       - Warped RS upper bound (`c_S = 38` bounding `12 π`, `c_T = 8`): excluded at `M_KK = 500` GeV
         (`S > 9`) and `M_KK = 5000` GeV (`χ²_ST > 5.99`), compatible for all `M_KK ≥ 7000` GeV
         (`S < 0.05`, `T < 0.015`, `χ²_ST < 5.99`). -/
theorem thm_smp_ew_custodial_and_delta_r_bounds :
    (∀ M_W M_Z A_0 Δr : ℝ, M_Z ≠ 0 → 1 - Δr ≠ 0 →
      (M_W ^ 2 * (1 - M_W ^ 2 / M_Z ^ 2) * (1 - Δr) = A_0 ^ 2 ↔
        (2 * M_W ^ 2 - M_Z ^ 2) ^ 2 = M_Z ^ 4 - 4 * M_Z ^ 2 * (A_0 ^ 2 / (1 - Δr)))) ∧
    (∀ A_0 Δr₁ Δr₂ : ℝ, 0 < A_0 → 0 < Δr₁ → Δr₁ < Δr₂ → Δr₂ < 1 →
      A_0 ^ 2 / (1 - Δr₁) < A_0 ^ 2 / (1 - Δr₂)) ∧
    ((∀ s2 : ℚ,
        smpZCouplingSq (1 / 2) 0 s2 = 1 / 2 ∧
        smpZCouplingSq (-1 / 2) (-1) s2 = 1 / 2 - 2 * s2 + 4 * s2 ^ 2 ∧
        smpZCouplingSq (1 / 2) (2 / 3) s2 = 1 / 2 - (4 / 3) * s2 + (16 / 9) * s2 ^ 2 ∧
        smpZCouplingSq (-1 / 2) (-1 / 3) s2 = 1 / 2 - (2 / 3) * s2 + (4 / 9) * s2 ^ 2) ∧
     (smpZGV (-1 / 2) (-1) (1 / 4) = 0 ∧
      smpZGV (1 / 2) (2 / 3) (3 / 8) = 0 ∧
      smpZCouplingSq (-1 / 2) (-1) (3 / 8) = 5 / 16 ∧
      smpZCouplingSq (1 / 2) (2 / 3) (3 / 8) = 1 / 4 ∧
      smpZCouplingSq (-1 / 2) (-1 / 3) (3 / 8) = 5 / 16)) ∧
    ((∀ c v M_0 M_KK : ℝ, 0 ≤ c → 0 < v → 0 < M_0 → M_0 ≤ M_KK →
        smpDecoupleDim6 c v M_KK ≤ smpDecoupleDim6 c v M_0 ∧
        smpDecoupleDim8 c v M_KK ≤ smpDecoupleDim8 c v M_0) ∧
     (∀ M_KK : ℝ, (3000 : ℝ) ≤ M_KK →
        smpPdgChi2ST (smpDecoupleDim6 13 (24622 / 100) M_KK)
          (smpDecoupleDim6 8 (24622 / 100) M_KK) < 599 / 100) ∧
     (∀ M_KK : ℝ, (5000 : ℝ) ≤ M_KK →
        smpDecoupleDim6 13 (24622 / 100) M_KK < 35 / 1000 ∧
        smpDecoupleDim6 8 (24622 / 100) M_KK < 25 / 1000 ∧
        smpDecoupleDim8 1 (24622 / 100) M_KK < 1 / 100000 ∧
        smpDecoupleDim6 (1 / 10) (24622 / 100) M_KK < 2 / 1000 ∧
        smpPdgChi2ST (smpDecoupleDim6 13 (24622 / 100) M_KK)
          (smpDecoupleDim6 8 (24622 / 100) M_KK) < 599 / 100) ∧
     ((9 < smpDecoupleDim6 38 (24622 / 100) 500) ∧
      (599 / 100 < smpPdgChi2ST (smpDecoupleDim6 38 (24622 / 100) 5000)
        (smpDecoupleDim6 8 (24622 / 100) 5000)) ∧
      (∀ M_KK : ℝ, (7000 : ℝ) ≤ M_KK →
        smpDecoupleDim6 38 (24622 / 100) M_KK < 5 / 100 ∧
        smpDecoupleDim6 8 (24622 / 100) M_KK < 15 / 1000 ∧
        smpPdgChi2ST (smpDecoupleDim6 38 (24622 / 100) M_KK)
          (smpDecoupleDim6 8 (24622 / 100) M_KK) < 599 / 100))) := by
  have hSirlin : ∀ M_W M_Z A_0 Δr : ℝ, M_Z ≠ 0 → 1 - Δr ≠ 0 →
      (M_W ^ 2 * (1 - M_W ^ 2 / M_Z ^ 2) * (1 - Δr) = A_0 ^ 2 ↔
        (2 * M_W ^ 2 - M_Z ^ 2) ^ 2 = M_Z ^ 4 - 4 * M_Z ^ 2 * (A_0 ^ 2 / (1 - Δr))) := by
    intro M_W M_Z A_0 Δr hMZ hDr
    have hMZ2 : M_Z ^ 2 ≠ 0 := pow_ne_zero 2 hMZ
    have hEq1 : M_W ^ 2 * (1 - M_W ^ 2 / M_Z ^ 2) * (1 - Δr) = A_0 ^ 2 ↔
        M_W ^ 2 * (M_Z ^ 2 - M_W ^ 2) * (1 - Δr) = A_0 ^ 2 * M_Z ^ 2 := by
      have hLHS : M_W ^ 2 * (1 - M_W ^ 2 / M_Z ^ 2) * (1 - Δr) =
          (M_W ^ 2 * (M_Z ^ 2 - M_W ^ 2) * (1 - Δr)) / M_Z ^ 2 := by
        rw [eq_div_iff hMZ2]
        have hc : M_W ^ 2 / M_Z ^ 2 * M_Z ^ 2 = M_W ^ 2 := div_mul_cancel₀ (M_W ^ 2) hMZ2
        calc M_W ^ 2 * (1 - M_W ^ 2 / M_Z ^ 2) * (1 - Δr) * M_Z ^ 2
            = M_W ^ 2 * (1 - Δr) * M_Z ^ 2 -
                M_W ^ 2 * (1 - Δr) * (M_W ^ 2 / M_Z ^ 2 * M_Z ^ 2) := by ring
          _ = M_W ^ 2 * (1 - Δr) * M_Z ^ 2 - M_W ^ 2 * (1 - Δr) * M_W ^ 2 := by rw [hc]
          _ = M_W ^ 2 * (M_Z ^ 2 - M_W ^ 2) * (1 - Δr) := by ring
      rw [hLHS, div_eq_iff hMZ2]
    have hEq2 : (2 * M_W ^ 2 - M_Z ^ 2) ^ 2 = M_Z ^ 4 - 4 * M_Z ^ 2 * (A_0 ^ 2 / (1 - Δr)) ↔
        (2 * M_W ^ 2 - M_Z ^ 2) ^ 2 * (1 - Δr) = M_Z ^ 4 * (1 - Δr) - 4 * M_Z ^ 2 * A_0 ^ 2 := by
      have hRHS : M_Z ^ 4 - 4 * M_Z ^ 2 * (A_0 ^ 2 / (1 - Δr)) =
          (M_Z ^ 4 * (1 - Δr) - 4 * M_Z ^ 2 * A_0 ^ 2) / (1 - Δr) := by
        rw [eq_div_iff hDr]
        have hc : A_0 ^ 2 / (1 - Δr) * (1 - Δr) = A_0 ^ 2 := div_mul_cancel₀ (A_0 ^ 2) hDr
        calc (M_Z ^ 4 - 4 * M_Z ^ 2 * (A_0 ^ 2 / (1 - Δr))) * (1 - Δr)
            = M_Z ^ 4 * (1 - Δr) - 4 * M_Z ^ 2 * (A_0 ^ 2 / (1 - Δr) * (1 - Δr)) := by ring
          _ = M_Z ^ 4 * (1 - Δr) - 4 * M_Z ^ 2 * A_0 ^ 2 := by rw [hc]
      rw [hRHS, eq_div_iff hDr]
    rw [hEq1, hEq2]
    constructor
    · intro h
      calc (2 * M_W ^ 2 - M_Z ^ 2) ^ 2 * (1 - Δr)
          = M_Z ^ 4 * (1 - Δr) - 4 * (M_W ^ 2 * (M_Z ^ 2 - M_W ^ 2) * (1 - Δr)) := by ring
        _ = M_Z ^ 4 * (1 - Δr) - 4 * (A_0 ^ 2 * M_Z ^ 2) := by rw [h]
        _ = M_Z ^ 4 * (1 - Δr) - 4 * M_Z ^ 2 * A_0 ^ 2 := by ring
    · intro h
      have hId : (2 * M_W ^ 2 - M_Z ^ 2) ^ 2 * (1 - Δr) =
          M_Z ^ 4 * (1 - Δr) - 4 * (M_W ^ 2 * (M_Z ^ 2 - M_W ^ 2) * (1 - Δr)) := by ring
      have hComm : M_Z ^ 4 * (1 - Δr) - 4 * M_Z ^ 2 * A_0 ^ 2 =
          M_Z ^ 4 * (1 - Δr) - 4 * (A_0 ^ 2 * M_Z ^ 2) := by ring
      linarith
  have hMonoDr : ∀ A_0 Δr₁ Δr₂ : ℝ, 0 < A_0 → 0 < Δr₁ → Δr₁ < Δr₂ → Δr₂ < 1 →
      A_0 ^ 2 / (1 - Δr₁) < A_0 ^ 2 / (1 - Δr₂) := by
    intro A_0 Δr₁ Δr₂ hA _ hLt h1
    have hD2 : 0 < 1 - Δr₂ := by linarith
    have hA2 : 0 < A_0 ^ 2 := by positivity
    exact div_lt_div_of_pos_left hA2 hD2 (by linarith)
  have hZPoly : ∀ s2 : ℚ,
      smpZCouplingSq (1 / 2) 0 s2 = 1 / 2 ∧
      smpZCouplingSq (-1 / 2) (-1) s2 = 1 / 2 - 2 * s2 + 4 * s2 ^ 2 ∧
      smpZCouplingSq (1 / 2) (2 / 3) s2 = 1 / 2 - (4 / 3) * s2 + (16 / 9) * s2 ^ 2 ∧
      smpZCouplingSq (-1 / 2) (-1 / 3) s2 = 1 / 2 - (2 / 3) * s2 + (4 / 9) * s2 ^ 2 := by
    intro s2
    unfold smpZCouplingSq smpZGV smpZGA
    exact ⟨by ring, by ring, by ring, by ring⟩
  have hZBench :
      smpZGV (-1 / 2) (-1) (1 / 4) = 0 ∧
      smpZGV (1 / 2) (2 / 3) (3 / 8) = 0 ∧
      smpZCouplingSq (-1 / 2) (-1) (3 / 8) = 5 / 16 ∧
      smpZCouplingSq (1 / 2) (2 / 3) (3 / 8) = 1 / 4 ∧
      smpZCouplingSq (-1 / 2) (-1 / 3) (3 / 8) = 5 / 16 := by
    unfold smpZCouplingSq smpZGV smpZGA
    exact ⟨by norm_num, by norm_num, by norm_num, by norm_num, by norm_num⟩
  have hDecouple : ∀ c v M_0 M_KK : ℝ, 0 ≤ c → 0 < v → 0 < M_0 → M_0 ≤ M_KK →
      smpDecoupleDim6 c v M_KK ≤ smpDecoupleDim6 c v M_0 ∧
      smpDecoupleDim8 c v M_KK ≤ smpDecoupleDim8 c v M_0 := by
    intro c v M_0 M_KK hc hv hM0 hLe
    have hMKK : 0 < M_KK := lt_of_lt_of_le hM0 hLe
    have hDiv : v / M_KK ≤ v / M_0 := div_le_div_of_nonneg_left (le_of_lt hv) hM0 hLe
    have hNonneg : 0 ≤ v / M_KK := div_nonneg (le_of_lt hv) (le_of_lt hMKK)
    have hSq : (v / M_KK) ^ 2 ≤ (v / M_0) ^ 2 := by
      rw [sq, sq]
      exact mul_le_mul hDiv hDiv hNonneg (le_trans hNonneg hDiv)
    have hPow4 : (v / M_KK) ^ 4 ≤ (v / M_0) ^ 4 := by
      rw [show (v / M_KK) ^ 4 = (v / M_KK) ^ 2 * (v / M_KK) ^ 2 by ring,
          show (v / M_0) ^ 4 = (v / M_0) ^ 2 * (v / M_0) ^ 2 by ring]
      exact mul_le_mul hSq hSq (sq_nonneg _) (le_trans (sq_nonneg _) hSq)
    exact ⟨mul_le_mul_of_nonneg_left hSq hc, mul_le_mul_of_nonneg_left hPow4 hc⟩
  have hChi2Zero : smpPdgChi2ST 0 0 < 599 / 100 := by
    unfold smpPdgChi2ST; dsimp only; norm_num
  have hFlat3TeV : ∀ M_KK : ℝ, (3000 : ℝ) ≤ M_KK →
      smpPdgChi2ST (smpDecoupleDim6 13 (24622 / 100) M_KK)
        (smpDecoupleDim6 8 (24622 / 100) M_KK) < 599 / 100 := by
    intro M_KK hM
    exact smp_pdg_chi2_ray_bound 13 8 (24622 / 100) 3000 M_KK (599 / 100)
      (by norm_num) (by norm_num) hM hChi2Zero (by unfold smpPdgChi2ST smpDecoupleDim6; dsimp only; norm_num)
  have hFlat5TeV : ∀ M_KK : ℝ, (5000 : ℝ) ≤ M_KK →
      smpDecoupleDim6 13 (24622 / 100) M_KK < 35 / 1000 ∧
      smpDecoupleDim6 8 (24622 / 100) M_KK < 25 / 1000 ∧
      smpDecoupleDim8 1 (24622 / 100) M_KK < 1 / 100000 ∧
      smpDecoupleDim6 (1 / 10) (24622 / 100) M_KK < 2 / 1000 ∧
      smpPdgChi2ST (smpDecoupleDim6 13 (24622 / 100) M_KK)
        (smpDecoupleDim6 8 (24622 / 100) M_KK) < 599 / 100 := by
    intro M_KK hM
    have hS := (hDecouple 13 (24622 / 100) 5000 M_KK (by norm_num) (by norm_num) (by norm_num) hM).1
    have hT := (hDecouple 8 (24622 / 100) 5000 M_KK (by norm_num) (by norm_num) (by norm_num) hM).1
    have hU := (hDecouple 1 (24622 / 100) 5000 M_KK (by norm_num) (by norm_num) (by norm_num) hM).2
    have hB := (hDecouple (1 / 10) (24622 / 100) 5000 M_KK (by norm_num) (by norm_num) (by norm_num) hM).1
    have hChi := smp_pdg_chi2_ray_bound 13 8 (24622 / 100) 5000 M_KK (599 / 100)
      (by norm_num) (by norm_num) hM hChi2Zero (by unfold smpPdgChi2ST smpDecoupleDim6; dsimp only; norm_num)
    refine ⟨lt_of_le_of_lt hS ?_, lt_of_le_of_lt hT ?_, lt_of_le_of_lt hU ?_, lt_of_le_of_lt hB ?_, hChi⟩
    · unfold smpDecoupleDim6; norm_num
    · unfold smpDecoupleDim6; norm_num
    · unfold smpDecoupleDim8; norm_num
    · unfold smpDecoupleDim6; norm_num
  have hWarpNeg500 : (9 : ℝ) < smpDecoupleDim6 38 (24622 / 100) 500 := by
    unfold smpDecoupleDim6; norm_num
  have hWarpNeg5TeV : (599 / 100 : ℝ) <
      smpPdgChi2ST (smpDecoupleDim6 38 (24622 / 100) 5000)
        (smpDecoupleDim6 8 (24622 / 100) 5000) := by
    unfold smpPdgChi2ST smpDecoupleDim6; dsimp only; norm_num
  have hWarp7TeV : ∀ M_KK : ℝ, (7000 : ℝ) ≤ M_KK →
      smpDecoupleDim6 38 (24622 / 100) M_KK < 5 / 100 ∧
      smpDecoupleDim6 8 (24622 / 100) M_KK < 15 / 1000 ∧
      smpPdgChi2ST (smpDecoupleDim6 38 (24622 / 100) M_KK)
        (smpDecoupleDim6 8 (24622 / 100) M_KK) < 599 / 100 := by
    intro M_KK hM
    have hS := (hDecouple 38 (24622 / 100) 7000 M_KK (by norm_num) (by norm_num) (by norm_num) hM).1
    have hT := (hDecouple 8 (24622 / 100) 7000 M_KK (by norm_num) (by norm_num) (by norm_num) hM).1
    have hChi := smp_pdg_chi2_ray_bound 38 8 (24622 / 100) 7000 M_KK (599 / 100)
      (by norm_num) (by norm_num) hM hChi2Zero (by unfold smpPdgChi2ST smpDecoupleDim6; dsimp only; norm_num)
    refine ⟨lt_of_le_of_lt hS ?_, lt_of_le_of_lt hT ?_, hChi⟩
    · unfold smpDecoupleDim6; norm_num
    · unfold smpDecoupleDim6; norm_num
  exact ⟨hSirlin, hMonoDr, ⟨hZPoly, hZBench⟩,
    ⟨hDecouple, hFlat3TeV, hFlat5TeV, ⟨hWarpNeg500, hWarpNeg5TeV, hWarp7TeV⟩⟩⟩


/-! ## Section 4: Exact `3 × 3` Unitary GIM Cancellation over `ℂ` -/

/-- Headline Theorem 4 (Tier A: Exact `3 × 3` Unitary GIM Cancellation over `ℂ`):
    For ANY `3 × 3` complex unitary matrix `U` (`Uᴴ * U = 1`) and ANY distinct flavor indices `a ≠ b`:
    1. Exact column orthogonality `∑_i U_{ia}^* U_{ib} = 0`.
    2. Exact degenerate-mass GIM vanishing `∑_i U_{ia}^* U_{ib} m_0^2 = 0` for all `m_0 : ℂ`
       (and `∑_i U_{ia}^* U_{ib} c = 0` for any mass-independent constant `c : ℂ`).
    3. Exact 1-index mass-splitting factorization for ANY loop function `F : Fin 3 → ℂ`:
       `∑_i U_{ia}^* U_{ib} F_i = U_{1a}^* U_{1b} (F_1 - F_0) + U_{2a}^* U_{2b} (F_2 - F_0)`.
    4. Genuine 2-index double-GIM box cancellation for ANY constant `B_0 : ℂ`, 1-index functions
       `f g : Fin 3 → ℂ`, and non-factorizable 2-index box kernel `dB : Fin 3 → Fin 3 → ℂ`:
       letting `λ_i := U_{ia}^* U_{ib}`,
       - `∑_{i,j} λ_i λ_j (B_0 + f_i + g_j + dB_{ij}) = ∑_{i,j} λ_i λ_j dB_{ij}`,
       - `(∀ i j, dB_{ij} = 0) → ∑_{i,j} λ_i λ_j (B_0 + f_i + g_j + dB_{ij}) = 0`,
       - Exact double-difference reduction onto `i, j ∈ {1, 2}`:
         `∑_{i,j} λ_i λ_j dB_{ij} = ∑_{i,j ∈ {1,2}} λ_i λ_j (dB_{ij} - dB_{i0} - dB_{0j} + dB_{00})`. -/
theorem thm_smp_fcnc_gim_cancellation
    (U : Matrix (Fin 3) (Fin 3) ℂ) (hU : Uᴴ * U = 1)
    (a b : Fin 3) (hab : a ≠ b) :
    (∑ i : Fin 3, star (U i a) * U i b) = 0 ∧
    (∀ m0 : ℂ, (∑ i : Fin 3, star (U i a) * U i b * (m0 ^ 2)) = 0) ∧
    (∀ F : Fin 3 → ℂ,
      (∑ i : Fin 3, star (U i a) * U i b * F i) =
        star (U 1 a) * U 1 b * (F 1 - F 0) + star (U 2 a) * U 2 b * (F 2 - F 0)) ∧
    (∀ (B0 : ℂ) (f g : Fin 3 → ℂ) (dB : Fin 3 → Fin 3 → ℂ),
      let lam : Fin 3 → ℂ := fun i => star (U i a) * U i b
      (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * (B0 + f i + g j + dB i j)) =
        (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * dB i j) ∧
      ((∀ i j : Fin 3, dB i j = 0) →
        (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * (B0 + f i + g j + dB i j)) = 0) ∧
      (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * dB i j) =
        lam 1 * lam 1 * (dB 1 1 - dB 1 0 - dB 0 1 + dB 0 0) +
        lam 1 * lam 2 * (dB 1 2 - dB 1 0 - dB 0 2 + dB 0 0) +
        lam 2 * lam 1 * (dB 2 1 - dB 2 0 - dB 0 1 + dB 0 0) +
        lam 2 * lam 2 * (dB 2 2 - dB 2 0 - dB 0 2 + dB 0 0)) := by
  have hOrtho : (∑ i : Fin 3, star (U i a) * U i b) = 0 := by
    have h := congrFun (congrFun hU a) b
    simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply] at h
    split at h
    · next hEq => exact absurd hEq hab
    · exact h
  have hConst : ∀ c : ℂ, (∑ i : Fin 3, star (U i a) * U i b * c) = 0 := by
    intro c
    rw [← Finset.sum_mul, hOrtho, zero_mul]
  have hShift : ∀ (F : Fin 3 → ℂ) (c : ℂ),
      (∑ i : Fin 3, star (U i a) * U i b * F i) =
        ∑ i : Fin 3, star (U i a) * U i b * (F i - c) := by
    intro F c
    have hSub : (∑ i : Fin 3, star (U i a) * U i b * (F i - c)) =
        (∑ i : Fin 3, star (U i a) * U i b * F i) - (∑ i : Fin 3, star (U i a) * U i b * c) := by
      rw [← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => by ring
    rw [hSub, hConst c, sub_zero]
  have hSplitF : ∀ F : Fin 3 → ℂ,
      (∑ i : Fin 3, star (U i a) * U i b * F i) =
        star (U 1 a) * U 1 b * (F 1 - F 0) + star (U 2 a) * U 2 b * (F 2 - F 0) := by
    intro F
    rw [hShift F (F 0), Fin.sum_univ_three]
    ring
  refine ⟨hOrtho, fun m0 => hConst (m0 ^ 2), hSplitF, ?_⟩
  intro B0 f g dB lam
  have hLam0 : (∑ i : Fin 3, lam i) = 0 := hOrtho
  have hDrop : ∀ (c0 : ℂ) (u v : Fin 3 → ℂ) (K : Fin 3 → Fin 3 → ℂ),
      (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * (c0 + u i + v j + K i j)) =
        ∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * K i j := by
    intro c0 u v K
    have hSumC0 : (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * c0) = 0 := by
      calc (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * c0)
          = ∑ i : Fin 3, lam i * (∑ j : Fin 3, lam j * c0) := by
              refine Finset.sum_congr rfl fun i _ => ?_
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun j _ => by ring
        _ = (∑ i : Fin 3, lam i) * (∑ j : Fin 3, lam j * c0) := by rw [← Finset.sum_mul]
        _ = 0 := by rw [hLam0, zero_mul]
    have hSumU : (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * u i) = 0 := by
      calc (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * u i)
          = ∑ i : Fin 3, (lam i * u i) * (∑ j : Fin 3, lam j) := by
              refine Finset.sum_congr rfl fun i _ => ?_
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun j _ => by ring
        _ = ∑ i : Fin 3, (lam i * u i) * 0 := by
              refine Finset.sum_congr rfl fun i _ => by rw [hLam0]
        _ = 0 := by simp
    have hSumV : (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * v j) = 0 := by
      calc (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * v j)
          = ∑ i : Fin 3, lam i * (∑ j : Fin 3, lam j * v j) := by
              refine Finset.sum_congr rfl fun i _ => ?_
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun j _ => by ring
        _ = (∑ i : Fin 3, lam i) * (∑ j : Fin 3, lam j * v j) := by rw [← Finset.sum_mul]
        _ = 0 := by rw [hLam0, zero_mul]
    have hSplit :
        (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * (c0 + u i + v j + K i j)) =
          (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * c0) +
          (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * u i) +
          (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * v j) +
          (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * K i j) := by
      simp only [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by ring
    rw [hSplit, hSumC0, hSumU, hSumV, zero_add, zero_add, zero_add]
  have hMain := hDrop B0 f g dB
  have hZero : (∀ i j : Fin 3, dB i j = 0) →
      (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * (B0 + f i + g j + dB i j)) = 0 := by
    intro hdB0
    rw [hMain]
    simp [hdB0]
  have hFactor :
      (∑ i : Fin 3, ∑ j : Fin 3, lam i * lam j * dB i j) =
        lam 1 * lam 1 * (dB 1 1 - dB 1 0 - dB 0 1 + dB 0 0) +
        lam 1 * lam 2 * (dB 1 2 - dB 1 0 - dB 0 2 + dB 0 0) +
        lam 2 * lam 1 * (dB 2 1 - dB 2 0 - dB 0 1 + dB 0 0) +
        lam 2 * lam 2 * (dB 2 2 - dB 2 0 - dB 0 2 + dB 0 0) := by
    rw [← hDrop (dB 0 0) (fun i => -dB i 0) (fun j => -dB 0 j) dB]
    simp only [Fin.sum_univ_three]
    ring
  exact ⟨hMain, hZero, hFactor⟩


/-! ## Section 5: Pati-Salam `3 B + L` Proton Stability vs `SO(10)` `d = 6` Lifetime Scaling -/

/-- One Weyl fermion in the 16-spinor decomposed under Pati-Salam `(4, 2, 1) ⊕ (4bar, 1, 2)`. -/
structure SMPPSState where
  threeB : ℤ
  lep : ℤ
  isFourBar : Bool
  deriving DecidableEq, Repr

/-- Exact Pati-Salam `U(1)_F` charge `3 B + L` (`+1` on `4`, `-1` on `4bar`). -/
def SMPPSState.threeBPlusL (s : SMPPSState) : ℤ := s.threeB + s.lep

/-- Exact gauged `3 (B - L)` charge (`+1` on quarks, `-3` on leptons, opposite on conjugates). -/
def SMPPSState.threeBMinus3L (s : SMPPSState) : ℤ := s.threeB - 3 * s.lep

/-- Exact 16-Weyl-state table of `(4, 2, 1)` (`0..7`) and `(4bar, 1, 2)` (`8..15`). -/
def smpPS16 (i : Fin 16) : SMPPSState :=
  match i.val with
  | 0  => ⟨ 1,  0, false⟩
  | 1  => ⟨ 1,  0, false⟩
  | 2  => ⟨ 1,  0, false⟩
  | 3  => ⟨ 1,  0, false⟩
  | 4  => ⟨ 1,  0, false⟩
  | 5  => ⟨ 1,  0, false⟩
  | 6  => ⟨ 0,  1, false⟩
  | 7  => ⟨ 0,  1, false⟩
  | 8  => ⟨-1,  0, true⟩
  | 9  => ⟨-1,  0, true⟩
  | 10 => ⟨-1,  0, true⟩
  | 11 => ⟨-1,  0, true⟩
  | 12 => ⟨-1,  0, true⟩
  | 13 => ⟨-1,  0, true⟩
  | 14 => ⟨ 0, -1, true⟩
  | _  => ⟨ 0, -1, true⟩

/-- Quartic `SO(10)` `d = 6` `X/Y` proton lifetime scaling `τ_p(M_X) = C_p * M_X^4`. -/
def smpProtonLifetime (cP mX : ℝ) : ℝ := cP * mX ^ 4

/-- Headline Theorem 5 (Tier A/B: Pati-Salam Tree-Level Proton Stability vs `SO(10)` `d = 6` Scaling):
    1. Exact `3 B + L` charge table on `(4, 2, 1) ⊕ (4bar, 1, 2)`: every state in `(4, 2, 1)` has
       `3 B + L = +1`, every state in `(4bar, 1, 2)` has `3 B + L = -1`, and all four 16-state
       charge sums (`∑ 3(B - L)`, `∑ 3 B`, `∑ L`, `∑ (3 B + L)`) vanish identically.
    2. Exact Pati-Salam gauge-boson conservation: every intra-multiplet transition `i → j`
       (`isFourBar i = isFourBar j`, covering gluons, `B - L`, and all Pati-Salam vector
       leptoquarks) satisfies `Δ(3 B + L) = 0`, every tree-level `d = 6` four-fermion exchange
       satisfies `Δ(3 B + L) = 0`, and ANY `U(1)_{B-L}` gauge-invariant four-fermion operator
       built from two intra-multiplet currents (`Δ(3(B - L)) = 0`) MUST conserve baryon number
       (`Δ(3 B) = 0`) and lepton number (`ΔL = 0`) separately.
    3. Exact obstruction to `p → e^+ π^0`: the baryon-violating transition `u u d → e^+` has
       `Δ(3 B) = -3`, `ΔL = -1`, `Δ(3(B - L)) = 0`, and `Δ(3 B + L) = -4 ≠ 0`, forbidding
       tree-level `d = 6` proton decay in Pati-Salam while allowing it via `SO(10)` `X/Y` bosons
       linking `(4, 2, 1)` to `(4bar, 1, 2)` (`Δ(3 B + L) = -2` per vertex, `-4` per `d = 6` graph).
    4. Exact `SO(10)` `d = 6` quartic lifetime scaling `τ_p(M_X) = C_p M_X^4`: strict positivity,
       homogeneity `τ_p(k M_X) = k^4 τ_p(M_X)`, monotonicity `M_0 ≤ M_X → τ_p(M_0) ≤ τ_p(M_X)`,
       and Super-K bound certification `τ_p(M_X) ≥ 2.4 × 10^{34}` yr for all `M_X ≥ 10^{16}` GeV
       (for any prefactor `C_p ≥ 2.4 × 10^{-30}` yr/GeV^4). -/
theorem thm_smp_proton_ps_vs_so10_stability :
    ((∀ i : Fin 16, (smpPS16 i).isFourBar = false → (smpPS16 i).threeBPlusL = 1) ∧
     (∀ i : Fin 16, (smpPS16 i).isFourBar = true → (smpPS16 i).threeBPlusL = -1) ∧
     (∑ i : Fin 16, (smpPS16 i).threeBMinus3L) = 0 ∧
     (∑ i : Fin 16, (smpPS16 i).threeB) = 0 ∧
     (∑ i : Fin 16, (smpPS16 i).lep) = 0 ∧
     (∑ i : Fin 16, (smpPS16 i).threeBPlusL) = 0) ∧
    ((∀ i j : Fin 16, (smpPS16 i).isFourBar = (smpPS16 j).isFourBar →
        (smpPS16 j).threeBPlusL - (smpPS16 i).threeBPlusL = 0) ∧
     (∀ i₁ j₁ i₂ j₂ : Fin 16,
        (smpPS16 i₁).isFourBar = (smpPS16 j₁).isFourBar →
        (smpPS16 i₂).isFourBar = (smpPS16 j₂).isFourBar →
        ((smpPS16 j₁).threeBPlusL - (smpPS16 i₁).threeBPlusL) +
          ((smpPS16 j₂).threeBPlusL - (smpPS16 i₂).threeBPlusL) = 0) ∧
     (∀ i₁ j₁ i₂ j₂ : Fin 16,
        (smpPS16 i₁).isFourBar = (smpPS16 j₁).isFourBar →
        (smpPS16 i₂).isFourBar = (smpPS16 j₂).isFourBar →
        ((smpPS16 j₁).threeBMinus3L - (smpPS16 i₁).threeBMinus3L) +
          ((smpPS16 j₂).threeBMinus3L - (smpPS16 i₂).threeBMinus3L) = 0 →
        ((smpPS16 j₁).threeB - (smpPS16 i₁).threeB) +
          ((smpPS16 j₂).threeB - (smpPS16 i₂).threeB) = 0 ∧
        ((smpPS16 j₁).lep - (smpPS16 i₁).lep) +
          ((smpPS16 j₂).lep - (smpPS16 i₂).lep) = 0)) ∧
    ((let dThreeB : ℤ := (0 : ℤ) - (1 + 1 + 1)
      let dL : ℤ := (-1 : ℤ) - 0
      dThreeB = -3 ∧ dL = -1 ∧ dThreeB - 3 * dL = 0 ∧ dThreeB + dL = -4 ∧ dThreeB + dL ≠ 0) ∧
     (∀ i j : Fin 16,
        (smpPS16 i).isFourBar = false → (smpPS16 j).isFourBar = true →
        (smpPS16 j).threeBPlusL - (smpPS16 i).threeBPlusL = -2 ∧
        2 * ((smpPS16 j).threeBPlusL - (smpPS16 i).threeBPlusL) = -4)) ∧
    ((∀ cP M_0 M_X : ℝ, 0 < cP → 0 < M_0 → M_0 ≤ M_X →
        0 < smpProtonLifetime cP M_0 ∧ smpProtonLifetime cP M_0 ≤ smpProtonLifetime cP M_X) ∧
     (∀ cP M_X k : ℝ, smpProtonLifetime cP (k * M_X) = k ^ 4 * smpProtonLifetime cP M_X) ∧
     (∀ cP M_X : ℝ, (24 : ℝ) / (10 : ℝ) ^ 31 ≤ cP → (10 : ℝ) ^ 16 ≤ M_X →
        (24 : ℝ) * (10 : ℝ) ^ 33 ≤ smpProtonLifetime cP M_X)) := by
  have hIntra : ∀ i j : Fin 16, (smpPS16 i).isFourBar = (smpPS16 j).isFourBar →
      (smpPS16 j).threeBPlusL - (smpPS16 i).threeBPlusL = 0 := by decide
  have hIntra4F : ∀ i₁ j₁ i₂ j₂ : Fin 16,
      (smpPS16 i₁).isFourBar = (smpPS16 j₁).isFourBar →
      (smpPS16 i₂).isFourBar = (smpPS16 j₂).isFourBar →
      ((smpPS16 j₁).threeBPlusL - (smpPS16 i₁).threeBPlusL) +
        ((smpPS16 j₂).threeBPlusL - (smpPS16 i₂).threeBPlusL) = 0 := by
    intro i₁ j₁ i₂ j₂ h1 h2
    rw [hIntra i₁ j₁ h1, hIntra i₂ j₂ h2]
    rfl
  have hPSBL : ∀ i₁ j₁ i₂ j₂ : Fin 16,
      (smpPS16 i₁).isFourBar = (smpPS16 j₁).isFourBar →
      (smpPS16 i₂).isFourBar = (smpPS16 j₂).isFourBar →
      ((smpPS16 j₁).threeBMinus3L - (smpPS16 i₁).threeBMinus3L) +
        ((smpPS16 j₂).threeBMinus3L - (smpPS16 i₂).threeBMinus3L) = 0 →
      ((smpPS16 j₁).threeB - (smpPS16 i₁).threeB) +
        ((smpPS16 j₂).threeB - (smpPS16 i₂).threeB) = 0 ∧
      ((smpPS16 j₁).lep - (smpPS16 i₁).lep) +
        ((smpPS16 j₂).lep - (smpPS16 i₂).lep) = 0 := by
    intro i₁ j₁ i₂ j₂ h1 h2 hBmL
    have hP1 := hIntra i₁ j₁ h1
    have hP2 := hIntra i₂ j₂ h2
    simp only [SMPPSState.threeBPlusL, SMPPSState.threeBMinus3L] at hP1 hP2 hBmL
    exact ⟨by linarith only [hP1, hP2, hBmL], by linarith only [hP1, hP2, hBmL]⟩
  have hMono : ∀ cP M_0 M_X : ℝ, 0 < cP → 0 < M_0 → M_0 ≤ M_X →
      0 < smpProtonLifetime cP M_0 ∧ smpProtonLifetime cP M_0 ≤ smpProtonLifetime cP M_X := by
    intro cP M_0 M_X hcP hM0 hLe
    have hM2 : M_0 ^ 2 ≤ M_X ^ 2 := by
      rw [sq, sq]
      exact mul_le_mul hLe hLe (le_of_lt hM0) (le_trans (le_of_lt hM0) hLe)
    have hM4 : M_0 ^ 4 ≤ M_X ^ 4 := by
      rw [show M_0 ^ 4 = M_0 ^ 2 * M_0 ^ 2 by ring,
          show M_X ^ 4 = M_X ^ 2 * M_X ^ 2 by ring]
      exact mul_le_mul hM2 hM2 (sq_nonneg M_0) (le_trans (sq_nonneg M_0) hM2)
    unfold smpProtonLifetime
    exact ⟨by positivity, mul_le_mul_of_nonneg_left hM4 (le_of_lt hcP)⟩
  have hScale : ∀ cP M_X k : ℝ, smpProtonLifetime cP (k * M_X) = k ^ 4 * smpProtonLifetime cP M_X := by
    intro cP M_X k; unfold smpProtonLifetime; ring
  have hSuperK : ∀ cP M_X : ℝ, (24 : ℝ) / (10 : ℝ) ^ 31 ≤ cP → (10 : ℝ) ^ 16 ≤ M_X →
      (24 : ℝ) * (10 : ℝ) ^ 33 ≤ smpProtonLifetime cP M_X := by
    intro cP M_X hcP hMX
    have hcPos : (0 : ℝ) < cP := lt_of_lt_of_le (by norm_num) hcP
    have hStep1 := (hMono cP ((10 : ℝ) ^ 16) M_X hcPos (by norm_num) hMX).2
    have hStep2 : smpProtonLifetime ((24 : ℝ) / (10 : ℝ) ^ 31) ((10 : ℝ) ^ 16) ≤
        smpProtonLifetime cP ((10 : ℝ) ^ 16) := by
      unfold smpProtonLifetime
      exact mul_le_mul_of_nonneg_right hcP (by norm_num)
    have hBase : (24 : ℝ) * (10 : ℝ) ^ 33 =
        smpProtonLifetime ((24 : ℝ) / (10 : ℝ) ^ 31) ((10 : ℝ) ^ 16) := by
      unfold smpProtonLifetime; norm_num
    rw [hBase]
    exact le_trans hStep2 hStep1
  exact ⟨⟨by decide, by decide, by decide, by decide, by decide, by decide⟩,
    ⟨hIntra, hIntra4F, hPSBL⟩,
    ⟨by decide, by decide⟩,
    ⟨hMono, hScale, hSuperK⟩⟩


/-! ## Section 6: 4D `D_4` Combinatorics, Casimir/Tadpole Positivity, `Z_V`/`Z_A` & `O(a^4)/O(a^2)` -/

/-- Fundamental quadratic Casimir `C_F(SU(N)) = (N^2 - 1) / (2 N)` over `ℝ`. -/
noncomputable def smpCasimirF (N : ℕ) : ℝ := ((N : ℝ) ^ 2 - 1) / (2 * (N : ℝ))

private theorem smp_dot4_eq (u v : Fin 4 → ℤ) :
    mlDot4 u v = u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3 := by
  simp [mlDot4, Fin.sum_univ_four]

private theorem smp_casimir_bounds (N : ℕ) (hN2 : 2 ≤ N) :
    0 < smpCasimirF N ∧ smpCasimirF N < (N : ℝ) / 2 := by
  have hN : (2 : ℝ) ≤ (N : ℝ) := by simpa using (Nat.cast_le (α := ℝ)).2 hN2
  have hNPos : (0 : ℝ) < (N : ℝ) := by linarith only [hN]
  have hTwoN : (0 : ℝ) < 2 * (N : ℝ) := by linarith only [hN]
  have hN2Ge4 : (4 : ℝ) ≤ (N : ℝ) ^ 2 := by
    rw [sq]
    have hMul : (2 : ℝ) * 2 ≤ (N : ℝ) * (N : ℝ) :=
      mul_le_mul hN hN (by norm_num) (le_of_lt hNPos)
    linarith only [hMul]
  unfold smpCasimirF
  constructor
  · exact div_pos (by linarith only [hN2Ge4]) hTwoN
  · rw [div_lt_iff₀ hTwoN]
    have hEq : (N : ℝ) / 2 * (2 * (N : ℝ)) = (N : ℝ) ^ 2 := by ring
    linarith only [hEq]

private theorem smp_tadpole_jensen {ι : Type} [Fintype ι] [Nonempty ι]
    (k2 : ι → ℝ) (hk : ∀ x : ι, 0 < k2 x) :
    (1 : ℝ) ≤
      ((∑ x : ι, 1 / k2 x) / (Fintype.card ι : ℝ)) *
      ((∑ x : ι, k2 x) / (Fintype.card ι : ℝ)) := by
  have hCardPos : (0 : ℝ) < (Fintype.card ι : ℝ) :=
    Nat.cast_pos.mpr (Fintype.card_pos (α := ι))
  have hPair : ∀ x y : ι, (2 : ℝ) ≤ k2 x / k2 y + k2 y / k2 x := by
    intro x y
    have hx : 0 < k2 x := hk x
    have hy : 0 < k2 y := hk y
    have hProdPos : 0 < k2 x * k2 y := mul_pos hx hy
    have hSq : 0 ≤ (k2 x - k2 y) ^ 2 / (k2 x * k2 y) :=
      div_nonneg (sq_nonneg _) (le_of_lt hProdPos)
    have hId : (k2 x - k2 y) ^ 2 / (k2 x * k2 y) = k2 x / k2 y + k2 y / k2 x - 2 := by
      have hxNe : k2 x ≠ 0 := ne_of_gt hx
      have hyNe : k2 y ≠ 0 := ne_of_gt hy
      rw [div_eq_iff (ne_of_gt hProdPos)]
      have h1 : k2 x / k2 y * (k2 x * k2 y) = k2 x ^ 2 := by
        rw [show k2 x / k2 y * (k2 x * k2 y) = k2 x * (k2 x / k2 y * k2 y) by ring,
            div_mul_cancel₀ _ hyNe]
        ring
      have h2 : k2 y / k2 x * (k2 x * k2 y) = k2 y ^ 2 := by
        rw [show k2 y / k2 x * (k2 x * k2 y) = k2 y * (k2 y / k2 x * k2 x) by ring,
            div_mul_cancel₀ _ hxNe]
        ring
      have hDist : (k2 x / k2 y + k2 y / k2 x - 2) * (k2 x * k2 y) =
          k2 x / k2 y * (k2 x * k2 y) + k2 y / k2 x * (k2 x * k2 y) - 2 * (k2 x * k2 y) := by
        ring
      rw [hDist, h1, h2]
      ring
    linarith only [hSq, hId]
  have hSum2 : (∑ _x : ι, ∑ _y : ι, (2 : ℝ)) ≤
      ∑ x : ι, ∑ y : ι, (k2 x / k2 y + k2 y / k2 x) :=
    Finset.sum_le_sum fun x _ => Finset.sum_le_sum fun y _ => hPair x y
  have hLHS : (∑ _x : ι, ∑ _y : ι, (2 : ℝ)) = 2 * (Fintype.card ι : ℝ) ^ 2 := by
    simp only [Finset.sum_const, Finset.card_univ, nsmul_eq_mul]
    ring
  have hRHS1 : (∑ x : ι, ∑ y : ι, k2 x / k2 y) =
      (∑ x : ι, k2 x) * (∑ y : ι, 1 / k2 y) := by
    calc (∑ x : ι, ∑ y : ι, k2 x / k2 y)
        = ∑ x : ι, k2 x * (∑ y : ι, 1 / k2 y) := by
            refine Finset.sum_congr rfl fun x _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun y _ => by rw [div_eq_mul_inv, one_div]
      _ = (∑ x : ι, k2 x) * (∑ y : ι, 1 / k2 y) := by rw [← Finset.sum_mul]
  have hRHS2 : (∑ x : ι, ∑ y : ι, k2 y / k2 x) =
      (∑ x : ι, k2 x) * (∑ y : ι, 1 / k2 y) := by
    rw [Finset.sum_comm]
    exact hRHS1
  have hRHS : (∑ x : ι, ∑ y : ι, (k2 x / k2 y + k2 y / k2 x)) =
      2 * ((∑ x : ι, 1 / k2 x) * (∑ y : ι, k2 y)) := by
    have hSplit : (∑ x : ι, ∑ y : ι, (k2 x / k2 y + k2 y / k2 x)) =
        (∑ x : ι, ∑ y : ι, k2 x / k2 y) + (∑ x : ι, ∑ y : ι, k2 y / k2 x) := by
      simp only [← Finset.sum_add_distrib]
    rw [hSplit, hRHS1, hRHS2]
    ring
  rw [hLHS, hRHS] at hSum2
  have hDenPos : (0 : ℝ) < (Fintype.card ι : ℝ) ^ 2 := sq_pos_of_pos hCardPos
  have hRewrite :
      ((∑ x : ι, 1 / k2 x) / (Fintype.card ι : ℝ)) *
        ((∑ x : ι, k2 x) / (Fintype.card ι : ℝ)) =
      ((∑ x : ι, 1 / k2 x) * (∑ x : ι, k2 x)) / (Fintype.card ι : ℝ) ^ 2 := by
    rw [div_mul_div_comm, sq]
  rw [hRewrite, le_div_iff₀ hDenPos]
  linarith only [hSum2]

private theorem smp_symanzik_ratio (a p : ℝ) (hPos : 0 < a * p) (hLt : a * p < 1) :
    (a * p) ^ 4 < (a * p) ^ 2 ∧
    (a * p) ^ 4 / (a * p) ^ 2 = (a * p) ^ 2 ∧
    (a * p) ^ 4 / (a * p) ^ 2 < 1 := by
  set x : ℝ := a * p
  have hSqPos : 0 < x ^ 2 := sq_pos_of_pos hPos
  have hSqLt : x ^ 2 < 1 := by
    have h1 : x * x < x * 1 := mul_lt_mul_of_pos_left hLt hPos
    have h2 : x ^ 2 = x * x := sq x
    linarith only [h1, h2, hLt]
  have hSqNe : x ^ 2 ≠ 0 := ne_of_gt hSqPos
  have hRatio : x ^ 4 / x ^ 2 = x ^ 2 := by
    rw [div_eq_iff hSqNe]; ring
  have hPow4Lt : x ^ 4 < x ^ 2 := by
    have h1 : x ^ 2 * x ^ 2 < x ^ 2 * 1 := mul_lt_mul_of_pos_left hSqLt hSqPos
    have h2 : x ^ 4 = x ^ 2 * x ^ 2 := by ring
    linarith only [h1, h2]
  exact ⟨hPow4Lt, hRatio, by rw [hRatio]; exact hSqLt⟩

/-- Headline Theorem 6 (Tier A/B: `D_4` Combinatorics, Tadpole Jensen Bound, `Z_V`/`Z_A` & Symanzik Scaling):
    1. Exact 4D `D_4` lattice combinatorics directly on `mlD4Root` and `mlD4TriPairs`:
       - `24` distinct directed nearest-neighbor links per site (`12` unoriented links, norm² = `2`),
       - `96` unordered origin-incident equilateral triangle pairs `{r_i, r_j}` (`i < j`, `r_i · r_j = 1`),
         giving `96 / 3 = 32` distinct equilateral triangles per lattice site,
       - Since each origin-incident triangle uses `2` links from the origin, `2 × 96 / 24 = 8` triangles
         share every directed link (`(Finset.univ.filter fun j => r_i · r_j = 1).card = 8`), while
         `mlD4TriPairs.card / 24 = 96 / 24 = 4` equals half the per-link triangle multiplicity.
    2. Exact `SU(N)` fundamental Casimir positivity `0 < C_F(N) < N / 2` for all `N ≥ 2`
       (`C_F(2) = 3/4`, `C_F(3) = 4/3`, `C_F(4) = 15/8`).
    3. Exact discrete lattice tadpole-moment Cauchy-Schwarz/Jensen inequality `I_lat · ⟨k̂²⟩ ≥ 1` for
       every finite nonempty momentum grid and strictly positive dispersion `k̂² > 0`, perturbative
       Lepage-Mackenzie mean-link positivity `0 < u_0 < 1`, Ward-Takahashi renormalization identity
       `Z_1 = Z_2 ∧ Z_V Z_2 = Z_1 → Z_V = 1` (non-tautological), and 1-loop local renormalization
       splitting `Z_A^{loc} - Z_V^{loc} = (c_V - c_A) (α / (4 π)) > 0`.
    4. Algebraic `O(a^4)` vs `O(a^2)` Symanzik scaling bound: for all `a, p : ℝ` with `0 < a p < 1`,
       `(a p)^4 < (a p)^2` and `(a p)^4 / (a p)^2 = (a p)^2 < 1`. -/
theorem thm_smp_d4_tadpole_and_zv_za_identities :
    ((Fintype.card (Fin 24) = 24 ∧
      Function.Injective mlD4Root ∧
      (∀ i : Fin 24, mlDot4 (mlD4Root i) (mlD4Root i) = 2)) ∧
     (mlD4TriPairs.card = 96 ∧
      mlD4TriPairs.card / 3 = 32 ∧
      mlD4TriPairs.card / 24 = 4 ∧
      (∀ i : Fin 24,
        (Finset.univ.filter fun j : Fin 24 => mlDot4 (mlD4Root i) (mlD4Root j) = 1).card = 8))) ∧
    ((∀ N : ℕ, 2 ≤ N → 0 < smpCasimirF N ∧ smpCasimirF N < (N : ℝ) / 2) ∧
     (smpCasimirF 2 = 3 / 4 ∧ smpCasimirF 3 = 4 / 3 ∧ smpCasimirF 4 = 15 / 8)) ∧
    ((∀ (ι : Type) [Fintype ι] [Nonempty ι] (k2 : ι → ℝ),
        (∀ x : ι, 0 < k2 x) →
        (1 : ℝ) ≤
          ((∑ x : ι, 1 / k2 x) / (Fintype.card ι : ℝ)) *
          ((∑ x : ι, k2 x) / (Fintype.card ι : ℝ))) ∧
     (∀ g2 cTad : ℝ, 0 < g2 → 0 < cTad → cTad * g2 < 1 →
        let u0 := 1 - cTad * g2
        0 < u0 ∧ u0 < 1) ∧
     (∀ Z1 Z2 ZV : ℝ, Z2 ≠ 0 → Z1 = Z2 → ZV * Z2 = Z1 → ZV = 1) ∧
     (∀ α cV cA : ℝ, 0 < α → 0 < cA → cA < cV → cV * (α / (4 * Real.pi)) < 1 →
        let ZVLoc : ℝ := 1 - cV * (α / (4 * Real.pi))
        let ZALoc : ℝ := 1 - cA * (α / (4 * Real.pi))
        0 < ZVLoc ∧ ZVLoc < ZALoc ∧ ZALoc < 1 ∧
        ZALoc - ZVLoc = (cV - cA) * (α / (4 * Real.pi)))) ∧
    (∀ a p : ℝ, 0 < a * p → a * p < 1 →
      (a * p) ^ 4 < (a * p) ^ 2 ∧
      (a * p) ^ 4 / (a * p) ^ 2 = (a * p) ^ 2 ∧
      (a * p) ^ 4 / (a * p) ^ 2 < 1) := by
  have hInj : Function.Injective mlD4Root := by
    have hAll : ∀ i j : Fin 24, mlD4Root i = mlD4Root j → i = j := by decide
    exact fun i j hij => hAll i j hij
  have hNorm2 : ∀ i : Fin 24, mlDot4 (mlD4Root i) (mlD4Root i) = 2 := by
    intro i
    rw [smp_dot4_eq]
    revert i
    decide
  have hCard96 : mlD4TriPairs.card = 96 := thm_ml_d4_honeycomb_duality_and_villain_sd.1.1
  have hPerLink : ∀ i : Fin 24,
      (Finset.univ.filter fun j : Fin 24 => mlDot4 (mlD4Root i) (mlD4Root j) = 1).card = 8 := by
    intro i
    rw [Finset.card_filter, smp_sum_fin24]
    simp only [smp_dot4_eq]
    revert i
    decide
  have hCasBench : smpCasimirF 2 = 3 / 4 ∧ smpCasimirF 3 = 4 / 3 ∧ smpCasimirF 4 = 15 / 8 := by
    unfold smpCasimirF
    exact ⟨by norm_num, by norm_num, by norm_num⟩
  have hTad : ∀ g2 cTad : ℝ, 0 < g2 → 0 < cTad → cTad * g2 < 1 →
      let u0 := 1 - cTad * g2
      0 < u0 ∧ u0 < 1 := by
    intro g2 cTad hg2 hcTad hLt u0
    have hProd : 0 < cTad * g2 := mul_pos hcTad hg2
    exact ⟨by dsimp only [u0]; linarith only [hLt], by dsimp only [u0]; linarith only [hProd]⟩
  have hWardZV : ∀ Z1 Z2 ZV : ℝ, Z2 ≠ 0 → Z1 = Z2 → ZV * Z2 = Z1 → ZV = 1 := by
    intro Z1 Z2 ZV hZ2 hWard hRen
    have hMul : ZV * Z2 = 1 * Z2 := by rw [one_mul, hRen, hWard]
    exact mul_right_cancel₀ hZ2 hMul
  have hZVZA : ∀ α cV cA : ℝ, 0 < α → 0 < cA → cA < cV → cV * (α / (4 * Real.pi)) < 1 →
      let ZVLoc : ℝ := 1 - cV * (α / (4 * Real.pi))
      let ZALoc : ℝ := 1 - cA * (α / (4 * Real.pi))
      0 < ZVLoc ∧ ZVLoc < ZALoc ∧ ZALoc < 1 ∧
      ZALoc - ZVLoc = (cV - cA) * (α / (4 * Real.pi)) := by
    intro α cV cA hα hcA hLtV hBound ZVLoc ZALoc
    have hAPos : 0 < α / (4 * Real.pi) := div_pos hα (mul_pos (by norm_num) Real.pi_pos)
    have hShiftA : 0 < cA * (α / (4 * Real.pi)) := mul_pos hcA hAPos
    have hShiftDiff : 0 < (cV - cA) * (α / (4 * Real.pi)) := mul_pos (sub_pos.mpr hLtV) hAPos
    have hEqDiff : ZALoc - ZVLoc = (cV - cA) * (α / (4 * Real.pi)) := by
      dsimp only [ZALoc, ZVLoc]; ring
    exact ⟨by dsimp only [ZVLoc]; linarith only [hBound],
      by linarith only [hEqDiff, hShiftDiff],
      by dsimp only [ZALoc]; linarith only [hShiftA],
      hEqDiff⟩
  exact ⟨⟨⟨by decide, hInj, hNorm2⟩, ⟨hCard96, by rw [hCard96], by rw [hCard96], hPerLink⟩⟩,
    ⟨smp_casimir_bounds, hCasBench⟩,
    ⟨fun ι _ _ k2 hk => smp_tadpole_jensen k2 hk, hTad, hWardZV, hZVZA⟩,
    smp_symanzik_ratio⟩

end Vibe

end
