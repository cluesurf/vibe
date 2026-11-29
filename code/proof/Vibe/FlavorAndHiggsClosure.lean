module

public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.StandardModelCore
public import Vibe.StandardModelMathlib

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Flavor, Cabibbo Wall, Koide `2''` Splitting, Dilute `U_*` Dephasing, `SO(10)` Hessian, Sakharov/Nelson-Barr & Spin-Statistics Bridge

Lean `4.35.0` + Mathlib `v4.35.0` formalization of the six exact algebraic pillars underlying
Standard Model flavor precision, dynamical Higgs / radion stability, baryogenesis / strong-CP
protection, and the dynamical spin-statistics lock (`test/verify/sm-flavor-cabibbo-neutrino-higgs-quench.ts`):

Headline theorems (`0 sorry`, `0 axiom`, `0 native_decide`, `0 open Classical`, `#print axioms` clean):
1. `thm_fhc_cabibbo_diagonal_wall_and_offdiag_gst`:
   - Proves the exact diagonal-Yukawa Cabibbo wall `(225 / 1000 : ℝ)^2 < 1 / 3` and
     `(5 / 2) * (225 / 1000) < 1 / √3` (`1 / √3 > 0.225` by a factor `> 2.5×`).
   - Proves the exact `2 × 2` symmetric Fritzsch/Gatto-Sartori-Tonin (GST) off-diagonal texture
     theorem for ALL real `b > 0, c > 0`: `M = !![0, b; b, c]` has eigenvalues `-m_d < 0 < m_s`
     satisfying `m_d * m_s = b^2` and `m_s - m_d = c`, and is diagonalized by an exact orthogonal
     `SO(2)` rotation `R` (`Rᵀ R = 1`, `det R = 1`, `Rᵀ M R = !![-m_d, 0; 0, m_s]`) satisfying
     `tan^2 θ_C = m_d / m_s` and `sin^2 θ_C = m_d / (m_d + m_s)`.
2. `thm_fhc_koide_two_thirds_and_2pp_splitting`:
   - Proves the exact algebraic Koide equivalence `Q(a, b, c) = 2/3 ↔ a^2 + b^2 + c^2 = 4(ab + bc + ca)`
     and exact invariance `Q(√m_0, √m_1, √m_2) = 2/3` on the Brannen/`2T_R` parameterization
     `√m_k = μ (1 + √2 cos(δ + 2 π k / 3))` for ALL `μ ≠ 0` and `δ : ℝ`.
   - Links `V_{q=1} = 1 ⊕ 2''` directly to `Vibe.StandardModelMathlib.mlChiV1`, proves the exact
     `2 × 2` symmetric `2''` trace/determinant discriminant `(Tr M)^2 - 4 det M = (u - w)^2 + 4 v^2 ≥ 0`,
     and proves the exact sharp Koide hierarchy bracket for ALL `0 < s_e ≤ s_μ < s_τ` with
     `Q(s_e, s_μ, s_τ) = 2/3`: `(7 + 4 √3) s_μ^2 < s_τ^2 ≤ (34 + 24 √2) s_μ^2` with upper-bound
     equality IF AND ONLY IF `2''` is unbroken (`s_e = s_μ`), forcing `2''` breaking for physical
     `m_τ / m_μ ≈ 16.82 < 67.94`.
3. `thm_fhc_dilute_ustar_z3_dephasing_and_radion`:
   - Proves the exact `Z_3` phase-averaging / dilute-`U_*` dephasing norm identity
     `|(1 - ρ) + ρ ω|^2 = (1 - 3 ρ / 2)^2 + 3 (ρ / 2)^2 = 1 - 3 ρ + 3 ρ^2`, proving it equals
     `1` at `ρ = 0`, attains its exact global minimum `1/4` at `ρ = 1/2`, and equals `343/400`
     at `ρ = 1/20` with `√(343/400) > 9/10`.
   - Proves the exact `> 14×` zero-veto `U_*` radion ceiling relief over bare-`U`'s sole-pair veto
     and exact positive radion stability in the `D_* = 13` window `r ∈ [261/100, 298/100]`
     (including rational witness `r = 8/3`).
4. `thm_fhc_so10_higgs_hessian_psd_certificate`:
   - Certifies the exact `592 = 472 + 120` (`10 + 252 + 210 + 120`) real-component and
     `36 = 45 - 9 = 24 + 9 + 3` broken-Goldstone (`556` physical scalar) mode census of the
     `SO(10) → PS → SM → SU(3)_C × U(1)_em` Higgs sector.
   - Proves exact algebraic Gram / block-diagonal positive-semidefiniteness for the custodial
     `SO(5)`-invariant Hessian, the coupled `2 × 2` radial-singlet portal block (`λ_{HS}^2 < λ_H λ_S`),
     and the broken-phase effective 7-physical-sector + 36-Goldstone Hessian template (`Q ≥ 0`
     everywhere with exact nullspace equal to the Goldstone subspace), plus a tachyonic negative
     control at `λ_H < 0`. Full `SO(10)` gauge-invariant quartic tensor assembly and dynamical
     doublet-triplet splitting remain Tier C open.
5. `thm_fhc_sakharov_equilibrium_and_nb_theta`:
   - Proves the exact `CP`-even / equilibrium zero baryon-asymmetry no-go for arbitrary involutions
     `ι`, symmetric energy pairs `(E, -E)`, and baryon-conserving transitions `T`, certifying why
     all three Sakharov conditions are algebraically necessary.
   - Proves the exact arbitrary-dimension `(n, q)` complex Nelson-Barr block-triangular determinant
     theorem `det(fromBlocks M_q 0 B M_Q) = (M_q.det * M_Q.det : ℂ)` (`im = 0`, `re > 0` whenever
     `M_q.det * M_Q.det > 0`, hence `θ̄_tree = 0` identically for arbitrary complex `B`), paired
     with an explicit `4 × 4` complex CP-violating `B` witness (`det = 7`, `Im((Bᴴ B)_{0,2}) = 1 ≠ 0`).
6. `thm_fhc_dynamical_spin_statistics_wp1_bridge`:
   - Proves the exact `Q_8 < 2T = SL(2, 3)` spinor `2π` rotation theorem (`J_2^2 = -I_2`, `J_2^4 = I_2`
     over `ℤ`, plus faithful `mlRep2 q^2 = -1` vs `mlRep3 q^2 = +1` for all `Q_8` generators),
   - Bridges exact 2-particle antisymmetric exchange (`-1`), bosonic symmetric exchange (`+1`),
     and 3D CKR fermionic exchange (`-1`) + 27-cube Bianchi identity (`+I`) from `Vibe.StandardModelCore`,
   - Contrasts sharply with bare qutrit tensor-space exchange (`SWAP_3` has `+1` on all diagonal
     `3` states and `Tr = 3`, while odd `3^k` forbids full-space Clifford involutions via
     `Vibe.StandardModelMathlib`), cleanly documenting the dynamical spin-statistics lock boundary.

**Honest Epistemic Scope:** All six theorems below are exact Tier A algebraic/analytic theorems
proved inside Lean `4.35.0`. 1D `Z_3` Potts/clock spin-chain ED/MPS proxy simulations, 2-loop RGE
running, `592 × 592` broken-phase effective Hessian template verification, and 24-cell Boltzmann
Sakharov quench transport live at Tier B in
`test/verify/sm-flavor-cabibbo-neutrino-higgs-quench.ts`; reducing the remaining continuous UV
Yukawa moduli, dynamically fixing the radion boundary ratio `r` from bare `U`, full `SO(10)`
gauge-invariant quartic tensor assembly + doublet-triplet splitting, and bare-`U` quantum
baryogenesis remain Tier C open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe

open Matrix

/-! ## Section 1: Diagonal-Yukawa Cabibbo Wall & Exact `2 × 2` Off-Diagonal Fritzsch / GST Texture -/

/-- Exact `2 × 2` symmetric off-diagonal Fritzsch / GST quark mass block `[[0, b], [b, c]]`. -/
def fhcGstMat (b c : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![0, b;
     b, c]

/-- Positive discriminant `√(c^2 + 4 b^2)` of the `2 × 2` GST mass block. -/
noncomputable def fhcGstDisc (b c : ℝ) : ℝ :=
  Real.sqrt (c ^ 2 + 4 * b ^ 2)

/-- Heavier positive eigenvalue `m_s = (√(c^2 + 4 b^2) + c) / 2` of `fhcGstMat b c`. -/
noncomputable def fhcGstMs (b c : ℝ) : ℝ :=
  (fhcGstDisc b c + c) / 2

/-- Lighter eigenvalue magnitude `m_d = (√(c^2 + 4 b^2) - c) / 2` of `fhcGstMat b c`
    (corresponding to signed eigenvalue `-m_d < 0`). -/
noncomputable def fhcGstMd (b c : ℝ) : ℝ :=
  (fhcGstDisc b c - c) / 2

/-- Exact cosine `cos θ_C = √(m_s / (m_d + m_s))` of the GST diagonalizing rotation. -/
noncomputable def fhcGstCos (b c : ℝ) : ℝ :=
  Real.sqrt (fhcGstMs b c / (fhcGstMd b c + fhcGstMs b c))

/-- Exact sine `sin θ_C = √(m_d / (m_d + m_s))` of the GST diagonalizing rotation. -/
noncomputable def fhcGstSin (b c : ℝ) : ℝ :=
  Real.sqrt (fhcGstMd b c / (fhcGstMd b c + fhcGstMs b c))

/-- Exact `SO(2)` rotation matrix `R(θ_C) = [[cos θ_C, sin θ_C], [-sin θ_C, cos θ_C]]`
    diagonalizing `fhcGstMat b c` to `diag(-m_d, m_s)`. -/
noncomputable def fhcGstRot (b c : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![fhcGstCos b c, fhcGstSin b c;
    -(fhcGstSin b c), fhcGstCos b c]

/-- Headline 1 (Diagonal-Yukawa Cabibbo Wall & Exact Off-Diagonal Fritzsch / GST Texture):
    (a) Exact diagonal-Yukawa Cabibbo wall: `(225 / 1000)^2 < 1 / 3` and
        `(5 / 2) * (225 / 1000) < 1 / √3` (`1 / √3` exceeds `|V_us| = 0.225` by `> 2.5×`).
    (b) Exact `2 × 2` symmetric off-diagonal Fritzsch/GST texture theorem for ALL `b > 0, c > 0`:
        the eigenvalues `-m_d < 0 < m_s` satisfy `m_d * m_s = b^2` and `m_s - m_d = c`; the exact
        orthogonal rotation `R` satisfies `Rᵀ * R = 1`, `R.det = 1`,
        `Rᵀ * M * R = !![-m_d, 0; 0, m_s]`, `tan^2 θ_C = (sin θ_C / cos θ_C)^2 = m_d / m_s`,
        and `sin^2 θ_C = m_d / (m_d + m_s)`. -/
theorem thm_fhc_cabibbo_diagonal_wall_and_offdiag_gst :
    ((225 / 1000 : ℝ) ^ 2 < 1 / 3 ∧
      (5 / 2 : ℝ) * (225 / 1000) < 1 / Real.sqrt 3 ∧
      (225 / 1000 : ℝ) < 1 / Real.sqrt 3) ∧
    (∀ b c : ℝ, 0 < b → 0 < c →
      let md := fhcGstMd b c
      let ms := fhcGstMs b c
      let cs := fhcGstCos b c
      let sn := fhcGstSin b c
      let R := fhcGstRot b c
      0 < md ∧ 0 < ms ∧
      md * ms = b ^ 2 ∧
      ms - md = c ∧
      Rᵀ * R = 1 ∧
      R.det = 1 ∧
      Rᵀ * fhcGstMat b c * R = !![-md, 0; 0, ms] ∧
      (sn / cs) ^ 2 = md / ms ∧
      sn ^ 2 = md / (md + ms)) := by
  have hWall :
      (225 / 1000 : ℝ) ^ 2 < 1 / 3 ∧
      (5 / 2 : ℝ) * (225 / 1000) < 1 / Real.sqrt 3 ∧
      (225 / 1000 : ℝ) < 1 / Real.sqrt 3 := by
    have hSq3Pos : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
    have hSq3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hProdLt : (5 / 2 : ℝ) * (225 / 1000) * Real.sqrt 3 < 1 := by
      have hSqLt : ((5 / 2 : ℝ) * (225 / 1000) * Real.sqrt 3) ^ 2 < 1 ^ 2 := by
        have hExp : ((5 / 2 : ℝ) * (225 / 1000) * Real.sqrt 3) ^ 2 =
            ((5 / 2 : ℝ) * (225 / 1000)) ^ 2 * Real.sqrt 3 ^ 2 := by ring
        rw [hExp, hSq3Sq]
        norm_num
      nlinarith
    have hGt25 : (5 / 2 : ℝ) * (225 / 1000) < 1 / Real.sqrt 3 :=
      (lt_div_iff₀ hSq3Pos).mpr hProdLt
    exact ⟨by norm_num, hGt25, by linarith⟩
  refine ⟨hWall, ?_⟩
  intro b c hb hc md ms cs sn R
  have hDiscArgPos : 0 < c ^ 2 + 4 * b ^ 2 := by positivity
  have hDiscNonneg : 0 ≤ fhcGstDisc b c := Real.sqrt_nonneg _
  have hDiscSq : fhcGstDisc b c ^ 2 = c ^ 2 + 4 * b ^ 2 :=
    Real.sq_sqrt (le_of_lt hDiscArgPos)
  have hDiscGtC : c < fhcGstDisc b c := by nlinarith
  have hMdPos : 0 < md := by
    change 0 < (fhcGstDisc b c - c) / 2
    linarith
  have hMsPos : 0 < ms := by
    change 0 < (fhcGstDisc b c + c) / 2
    linarith
  have hSumPos : 0 < md + ms := by linarith
  have hSumNe : md + ms ≠ 0 := ne_of_gt hSumPos
  have hProd : md * ms = b ^ 2 := by
    change ((fhcGstDisc b c - c) / 2) * ((fhcGstDisc b c + c) / 2) = b ^ 2
    linear_combination hDiscSq / 4
  have hDiff : ms - md = c := by
    change (fhcGstDisc b c + c) / 2 - (fhcGstDisc b c - c) / 2 = c
    ring
  have hCsNonneg : 0 ≤ cs := Real.sqrt_nonneg _
  have hSnNonneg : 0 ≤ sn := Real.sqrt_nonneg _
  have hCsSq : cs ^ 2 = ms / (md + ms) :=
    Real.sq_sqrt (le_of_lt (div_pos hMsPos hSumPos))
  have hSnSq : sn ^ 2 = md / (md + ms) :=
    Real.sq_sqrt (le_of_lt (div_pos hMdPos hSumPos))
  have hSumTrig : cs ^ 2 + sn ^ 2 = 1 := by
    rw [hCsSq, hSnSq, ← add_div, add_comm, div_self hSumNe]
  have hCsSn : cs * sn = b / (md + ms) := by
    have hSqEq : (cs * sn) ^ 2 = (b / (md + ms)) ^ 2 := by
      calc (cs * sn) ^ 2 = cs ^ 2 * sn ^ 2 := by ring
        _ = (ms / (md + ms)) * (md / (md + ms)) := by rw [hCsSq, hSnSq]
        _ = (md * ms) / (md + ms) ^ 2 := by
            apply mul_right_cancel₀ (pow_ne_zero 2 hSumNe)
            calc (ms / (md + ms)) * (md / (md + ms)) * (md + ms) ^ 2
                = ((ms / (md + ms)) * (md + ms)) * ((md / (md + ms)) * (md + ms)) := by ring
              _ = ms * md := by rw [div_mul_cancel₀ _ hSumNe, div_mul_cancel₀ _ hSumNe]
              _ = md * ms := by ring
              _ = (md * ms) / (md + ms) ^ 2 * (md + ms) ^ 2 := by
                  rw [div_mul_cancel₀ _ (pow_ne_zero 2 hSumNe)]
        _ = b ^ 2 / (md + ms) ^ 2 := by rw [hProd]
        _ = (b / (md + ms)) ^ 2 := by rw [div_pow]
    have hRhsPos : 0 < b / (md + ms) := div_pos hb hSumPos
    have hLhsNonneg : 0 ≤ cs * sn := mul_nonneg hCsNonneg hSnNonneg
    nlinarith
  have hMulSumB : (b / (md + ms)) * (md + ms) = b := div_mul_cancel₀ b hSumNe
  have hMulSumMd : (md / (md + ms)) * (md + ms) = md := div_mul_cancel₀ md hSumNe
  have hMulSumMs : (ms / (md + ms)) * (md + ms) = ms := div_mul_cancel₀ ms hSumNe
  have hSumTrigDef : fhcGstCos b c ^ 2 + fhcGstSin b c ^ 2 = 1 := hSumTrig
  have hOrth : Rᵀ * R = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [R, fhcGstRot, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two]
    · linear_combination hSumTrigDef
    · ring
    · ring
    · linear_combination hSumTrigDef
  have hDet : R.det = 1 := by
    rw [Matrix.det_fin_two]
    simp [R, fhcGstRot]
    linear_combination hSumTrigDef
  have h00Poly : (Rᵀ * fhcGstMat b c * R) 0 0 = -2 * b * (cs * sn) + c * sn ^ 2 := by
    simp [R, cs, sn, fhcGstRot, fhcGstMat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two]
    ring
  have h01Poly : (Rᵀ * fhcGstMat b c * R) 0 1 = b * (cs ^ 2 - sn ^ 2) - c * (cs * sn) := by
    simp [R, cs, sn, fhcGstRot, fhcGstMat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two]
    ring
  have h10Poly : (Rᵀ * fhcGstMat b c * R) 1 0 = b * (cs ^ 2 - sn ^ 2) - c * (cs * sn) := by
    simp [R, cs, sn, fhcGstRot, fhcGstMat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two]
    ring
  have h11Poly : (Rᵀ * fhcGstMat b c * R) 1 1 = 2 * b * (cs * sn) + c * cs ^ 2 := by
    simp [R, cs, sn, fhcGstRot, fhcGstMat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two]
    ring
  have hDiag : Rᵀ * fhcGstMat b c * R = !![-md, 0; 0, ms] := by
    ext i j
    fin_cases i <;> fin_cases j
    · change (Rᵀ * fhcGstMat b c * R) 0 0 = -md
      rw [h00Poly, hCsSn, hSnSq]
      apply mul_right_cancel₀ hSumNe
      calc (-2 * b * (b / (md + ms)) + c * (md / (md + ms))) * (md + ms)
          = -2 * b * ((b / (md + ms)) * (md + ms)) + c * ((md / (md + ms)) * (md + ms)) := by ring
        _ = -2 * b ^ 2 + c * md := by rw [hMulSumB, hMulSumMd]; ring
        _ = -md * (md + ms) := by linear_combination 2 * hProd - md * hDiff
    · change (Rᵀ * fhcGstMat b c * R) 0 1 = 0
      rw [h01Poly, hCsSq, hSnSq, hCsSn]
      apply mul_right_cancel₀ hSumNe
      calc (b * (ms / (md + ms) - md / (md + ms)) - c * (b / (md + ms))) * (md + ms)
          = b * ((ms / (md + ms)) * (md + ms) - (md / (md + ms)) * (md + ms)) -
              c * ((b / (md + ms)) * (md + ms)) := by ring
        _ = b * (ms - md) - c * b := by rw [hMulSumMs, hMulSumMd, hMulSumB]
        _ = 0 * (md + ms) := by rw [hDiff]; ring
    · change (Rᵀ * fhcGstMat b c * R) 1 0 = 0
      rw [h10Poly, hCsSq, hSnSq, hCsSn]
      apply mul_right_cancel₀ hSumNe
      calc (b * (ms / (md + ms) - md / (md + ms)) - c * (b / (md + ms))) * (md + ms)
          = b * ((ms / (md + ms)) * (md + ms) - (md / (md + ms)) * (md + ms)) -
              c * ((b / (md + ms)) * (md + ms)) := by ring
        _ = b * (ms - md) - c * b := by rw [hMulSumMs, hMulSumMd, hMulSumB]
        _ = 0 * (md + ms) := by rw [hDiff]; ring
    · change (Rᵀ * fhcGstMat b c * R) 1 1 = ms
      rw [h11Poly, hCsSn, hCsSq]
      apply mul_right_cancel₀ hSumNe
      calc (2 * b * (b / (md + ms)) + c * (ms / (md + ms))) * (md + ms)
          = 2 * b * ((b / (md + ms)) * (md + ms)) + c * ((ms / (md + ms)) * (md + ms)) := by ring
        _ = 2 * b ^ 2 + c * ms := by rw [hMulSumB, hMulSumMs]; ring
        _ = ms * (md + ms) := by linear_combination -2 * hProd - ms * hDiff
  have hTanSq : (sn / cs) ^ 2 = md / ms := by
    rw [div_pow, hSnSq, hCsSq]
    have hMsNe : ms ≠ 0 := ne_of_gt hMsPos
    field_simp [hSumNe, hMsNe]
  exact ⟨hMdPos, hMsPos, hProd, hDiff, hOrth, hDet, hDiag, hTanSq, hSnSq⟩


/-! ## Section 2: Exact Brannen / `2T_R` Koide `Q = 2/3` Invariant & `1 ⊕ 2''` Splitting Bounds -/

/-- Exact Koide ratio `Q(a, b, c) = (a^2 + b^2 + c^2) / (a + b + c)^2` over `ℝ`. -/
noncomputable def fhcKoideQ (a b c : ℝ) : ℝ :=
  (a ^ 2 + b ^ 2 + c ^ 2) / (a + b + c) ^ 2

/-- Exact Brannen / `2T_R` square-root mass parameterization
    `√m_k = μ (1 + √2 cos(δ + 2 π k / 3))` (`k ∈ {0, 1, 2}`). -/
noncomputable def fhcBrannenRoot (μ δ : ℝ) (k : Fin 3) : ℝ :=
  μ * (1 + Real.sqrt 2 * Real.cos (δ + 2 * Real.pi * (k.val : ℝ) / 3))

private theorem fhc_cos_two_pi_div_three : Real.cos (2 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have h1 : (2 * Real.pi / 3 : ℝ) = 2 * (Real.pi / 3) := by ring
  have hsq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  rw [h1, Real.cos_two_mul', Real.cos_pi_div_three, Real.sin_pi_div_three, div_pow, div_pow, hsq]
  norm_num

private theorem fhc_sin_two_pi_div_three : Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
  have h1 : (2 * Real.pi / 3 : ℝ) = 2 * (Real.pi / 3) := by ring
  rw [h1, Real.sin_two_mul, Real.sin_pi_div_three, Real.cos_pi_div_three]
  ring

private theorem fhc_cos_four_pi_div_three : Real.cos (4 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have h1 : (4 * Real.pi / 3 : ℝ) = Real.pi / 3 + Real.pi := by ring
  rw [h1, Real.cos_add_pi, Real.cos_pi_div_three]

private theorem fhc_sin_four_pi_div_three : Real.sin (4 * Real.pi / 3) = -(Real.sqrt 3 / 2) := by
  have h1 : (4 * Real.pi / 3 : ℝ) = Real.pi / 3 + Real.pi := by ring
  rw [h1, Real.sin_add_pi, Real.sin_pi_div_three]

/-- Headline 2 (Exact Koide `Q = 2/3` Invariant & `1 ⊕ 2''` Charged-Lepton Splitting Bounds):
    1. Exact algebraic Koide characterization: for `a + b + c ≠ 0`,
       `Q(a, b, c) = 2/3 ↔ a^2 + b^2 + c^2 = 4(ab + bc + ca)`.
    2. Exact Brannen/`2T_R` identity for ALL `μ ≠ 0` and ALL `δ : ℝ`:
       `∑ √m_k = 3 μ`, `∑ m_k = 6 μ^2`, and `Q(√m_0, √m_1, √m_2) = 2/3`.
    3. Direct link to `Vibe.StandardModelMathlib`: `V_{q=1} = 1 ⊕ 2''` (`dim = 1 + 2 = 3`).
    4. Exact `2 × 2` symmetric `2''` splitting trace/determinant discriminant identity:
       `(Tr M)^2 - 4 det M = (M_00 - M_11)^2 + 4 M_01^2 ≥ 0` (vanishing iff `2''` is unbroken).
    5. Exact sharp Koide `1 ⊕ 2''` splitting bounds for EVERY `0 < s_e ≤ s_μ < s_τ` satisfying
       `Q(s_e, s_μ, s_τ) = 2/3`:
       `(s_τ - 2(s_e + s_μ))^2 = 3((s_e + s_μ)^2 + 2 s_e s_μ)`,
       `(7 + 4 √3) s_μ^2 < s_τ^2 ≤ (34 + 24 √2) s_μ^2`,
       and equality `s_τ^2 = (34 + 24 √2) s_μ^2 ↔ s_e = s_μ` (unbroken `2''` forces
       `m_τ / m_μ > 67`, proving `2''` MUST be broken for physical `m_τ / m_μ ≈ 16.82`). -/
theorem thm_fhc_koide_two_thirds_and_2pp_splitting :
    (∀ a b c : ℝ, a + b + c ≠ 0 →
      (fhcKoideQ a b c = 2 / 3 ↔ a ^ 2 + b ^ 2 + c ^ 2 = 4 * (a * b + b * c + c * a))) ∧
    (∀ μ δ : ℝ, μ ≠ 0 →
      let r0 := fhcBrannenRoot μ δ 0
      let r1 := fhcBrannenRoot μ δ 1
      let r2 := fhcBrannenRoot μ δ 2
      r0 + r1 + r2 = 3 * μ ∧
      r0 ^ 2 + r1 ^ 2 + r2 ^ 2 = 6 * μ ^ 2 ∧
      fhcKoideQ r0 r1 r2 = 2 / 3) ∧
    (mlChiV1 0 = 3 ∧ mlChar2T 0 0 = 1 ∧ mlChar2T 6 0 = 2 ∧
      ∀ c : Fin 7, mlChiV1 c = mlChar2T 0 c + mlChar2T 6 c) ∧
    (∀ M : Matrix (Fin 2) (Fin 2) ℝ, M 0 1 = M 1 0 →
      (Matrix.trace M) ^ 2 - 4 * M.det = (M 0 0 - M 1 1) ^ 2 + 4 * (M 0 1) ^ 2 ∧
      0 ≤ (Matrix.trace M) ^ 2 - 4 * M.det ∧
      ((Matrix.trace M) ^ 2 - 4 * M.det = 0 ↔ M 0 0 = M 1 1 ∧ M 0 1 = 0)) ∧
    (∀ se sm st : ℝ, 0 < se → se ≤ sm → sm < st → fhcKoideQ se sm st = 2 / 3 →
      (st - 2 * (se + sm)) ^ 2 = 3 * ((se + sm) ^ 2 + 2 * (se * sm)) ∧
      (7 + 4 * Real.sqrt 3) * sm ^ 2 < st ^ 2 ∧
      st ^ 2 ≤ (34 + 24 * Real.sqrt 2) * sm ^ 2 ∧
      (st ^ 2 = (34 + 24 * Real.sqrt 2) * sm ^ 2 ↔ se = sm)) := by
  have hEquiv : ∀ a b c : ℝ, a + b + c ≠ 0 →
      (fhcKoideQ a b c = 2 / 3 ↔ a ^ 2 + b ^ 2 + c ^ 2 = 4 * (a * b + b * c + c * a)) := by
    intro a b c hne
    have hsqNe : (a + b + c) ^ 2 ≠ 0 := pow_ne_zero 2 hne
    unfold fhcKoideQ
    constructor
    · intro h
      have hMul : (a ^ 2 + b ^ 2 + c ^ 2) / (a + b + c) ^ 2 * (3 * (a + b + c) ^ 2) =
          (2 / 3) * (3 * (a + b + c) ^ 2) := congrArg (fun x => x * (3 * (a + b + c) ^ 2)) h
      have hL : (a ^ 2 + b ^ 2 + c ^ 2) / (a + b + c) ^ 2 * (3 * (a + b + c) ^ 2) =
          3 * (a ^ 2 + b ^ 2 + c ^ 2) := by
        calc (a ^ 2 + b ^ 2 + c ^ 2) / (a + b + c) ^ 2 * (3 * (a + b + c) ^ 2)
            = 3 * (((a ^ 2 + b ^ 2 + c ^ 2) / (a + b + c) ^ 2) * (a + b + c) ^ 2) := by ring
          _ = 3 * (a ^ 2 + b ^ 2 + c ^ 2) := by rw [div_mul_cancel₀ _ hsqNe]
      have hR : (2 / 3 : ℝ) * (3 * (a + b + c) ^ 2) = 2 * (a + b + c) ^ 2 := by ring
      rw [hL, hR] at hMul
      linarith
    · intro h
      have h3 : 3 * (a ^ 2 + b ^ 2 + c ^ 2) = 2 * (a + b + c) ^ 2 := by linarith
      apply mul_right_cancel₀ hsqNe
      rw [div_mul_cancel₀ _ hsqNe]
      linarith
  have hBrannen : ∀ μ δ : ℝ, μ ≠ 0 →
      let r0 := fhcBrannenRoot μ δ 0
      let r1 := fhcBrannenRoot μ δ 1
      let r2 := fhcBrannenRoot μ δ 2
      r0 + r1 + r2 = 3 * μ ∧
      r0 ^ 2 + r1 ^ 2 + r2 ^ 2 = 6 * μ ^ 2 ∧
      fhcKoideQ r0 r1 r2 = 2 / 3 := by
    intro μ δ hμ r0 r1 r2
    have hc0 : Real.cos (δ + 2 * Real.pi * ((0 : Fin 3).val : ℝ) / 3) = Real.cos δ := by
      have hArg : δ + 2 * Real.pi * ((0 : Fin 3).val : ℝ) / 3 = δ := by
        change δ + 2 * Real.pi * ((0 : ℕ) : ℝ) / 3 = δ
        simp
      rw [hArg]
    have hc1 : Real.cos (δ + 2 * Real.pi * ((1 : Fin 3).val : ℝ) / 3) =
        -(1 / 2 : ℝ) * Real.cos δ - (Real.sqrt 3 / 2) * Real.sin δ := by
      have hArg : δ + 2 * Real.pi * ((1 : Fin 3).val : ℝ) / 3 = δ + 2 * Real.pi / 3 := by
        change δ + 2 * Real.pi * ((1 : ℕ) : ℝ) / 3 = δ + 2 * Real.pi / 3
        push_cast
        ring
      rw [hArg, Real.cos_add, fhc_cos_two_pi_div_three, fhc_sin_two_pi_div_three]
      ring
    have hc2 : Real.cos (δ + 2 * Real.pi * ((2 : Fin 3).val : ℝ) / 3) =
        -(1 / 2 : ℝ) * Real.cos δ + (Real.sqrt 3 / 2) * Real.sin δ := by
      have hArg : δ + 2 * Real.pi * ((2 : Fin 3).val : ℝ) / 3 = δ + 4 * Real.pi / 3 := by
        change δ + 2 * Real.pi * ((2 : ℕ) : ℝ) / 3 = δ + 4 * Real.pi / 3
        push_cast
        ring
      rw [hArg, Real.cos_add, fhc_cos_four_pi_div_three, fhc_sin_four_pi_div_three]
      ring
    have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hTrig : Real.cos δ ^ 2 + Real.sin δ ^ 2 = 1 := Real.cos_sq_add_sin_sq δ
    have hSum : r0 + r1 + r2 = 3 * μ := by
      simp only [r0, r1, r2, fhcBrannenRoot, hc0, hc1, hc2]
      ring
    have hSqSum : r0 ^ 2 + r1 ^ 2 + r2 ^ 2 = 6 * μ ^ 2 := by
      simp only [r0, r1, r2, fhcBrannenRoot, hc0, hc1, hc2]
      have hExp :
          (μ * (1 + Real.sqrt 2 * Real.cos δ)) ^ 2 +
          (μ * (1 + Real.sqrt 2 * (-(1 / 2) * Real.cos δ - Real.sqrt 3 / 2 * Real.sin δ))) ^ 2 +
          (μ * (1 + Real.sqrt 2 * (-(1 / 2) * Real.cos δ + Real.sqrt 3 / 2 * Real.sin δ))) ^ 2 =
          μ ^ 2 * (3 + Real.sqrt 2 ^ 2 * ((3 / 2) * Real.cos δ ^ 2 + (Real.sqrt 3 ^ 2 / 2) * Real.sin δ ^ 2)) := by
        ring
      rw [hExp, hSq2, hSq3]
      have hInner : (3 / 2 : ℝ) * Real.cos δ ^ 2 + (3 / 2) * Real.sin δ ^ 2 = 3 / 2 := by
        linarith
      rw [hInner]
      ring
    have hQ : fhcKoideQ r0 r1 r2 = 2 / 3 := by
      unfold fhcKoideQ
      rw [hSqSum, hSum]
      have hMu2Ne : (3 * μ) ^ 2 ≠ 0 := pow_ne_zero 2 (mul_ne_zero (by norm_num) hμ)
      apply mul_right_cancel₀ hMu2Ne
      rw [div_mul_cancel₀ _ hMu2Ne]
      ring
    exact ⟨hSum, hSqSum, hQ⟩
  have h2TR : mlChiV1 0 = 3 ∧ mlChar2T 0 0 = 1 ∧ mlChar2T 6 0 = 2 ∧
      ∀ c : Fin 7, mlChiV1 c = mlChar2T 0 c + mlChar2T 6 c := by
    have h2T := thm_ml_2tr_character_table_and_rank1_origin
    exact ⟨h2T.2.2.2.2.1.1.1, by simp [mlChar2T], by simp [mlChar2T], h2T.2.2.2.2.1.2.1⟩
  have hDisc2 : ∀ M : Matrix (Fin 2) (Fin 2) ℝ, M 0 1 = M 1 0 →
      (Matrix.trace M) ^ 2 - 4 * M.det = (M 0 0 - M 1 1) ^ 2 + 4 * (M 0 1) ^ 2 ∧
      0 ≤ (Matrix.trace M) ^ 2 - 4 * M.det ∧
      ((Matrix.trace M) ^ 2 - 4 * M.det = 0 ↔ M 0 0 = M 1 1 ∧ M 0 1 = 0) := by
    intro M hSym
    have hId : (Matrix.trace M) ^ 2 - 4 * M.det = (M 0 0 - M 1 1) ^ 2 + 4 * (M 0 1) ^ 2 := by
      rw [Matrix.det_fin_two]
      simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_two, hSym]
      ring
    refine ⟨hId, ?_, ?_⟩
    · rw [hId]; positivity
    · rw [hId]
      constructor
      · intro h0
        have h1 : M 0 0 - M 1 1 = 0 := by nlinarith [sq_nonneg (M 0 0 - M 1 1), sq_nonneg (M 0 1)]
        have h2 : M 0 1 = 0 := by nlinarith [sq_nonneg (M 0 0 - M 1 1), sq_nonneg (M 0 1)]
        exact ⟨by linarith, h2⟩
      · rintro ⟨hD, hO⟩
        rw [hD, hO]
        ring
  have hSplit : ∀ se sm st : ℝ, 0 < se → se ≤ sm → sm < st → fhcKoideQ se sm st = 2 / 3 →
      (st - 2 * (se + sm)) ^ 2 = 3 * ((se + sm) ^ 2 + 2 * (se * sm)) ∧
      (7 + 4 * Real.sqrt 3) * sm ^ 2 < st ^ 2 ∧
      st ^ 2 ≤ (34 + 24 * Real.sqrt 2) * sm ^ 2 ∧
      (st ^ 2 = (34 + 24 * Real.sqrt 2) * sm ^ 2 ↔ se = sm) := by
    intro se sm st hse hle hlt hQ
    have hsm : 0 < sm := lt_of_lt_of_le hse hle
    have hst : 0 < st := lt_trans hsm hlt
    have hSumNe : se + sm + st ≠ 0 := ne_of_gt (by linarith only [hse, hsm, hst])
    have hAlg := (hEquiv se sm st hSumNe).mp hQ
    have hQuad : (st - 2 * (se + sm)) ^ 2 = 3 * ((se + sm) ^ 2 + 2 * (se * sm)) := by
      linear_combination hAlg
    have hSq3Pos : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
    have hSq3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hSq2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
    have hSq2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hStGt : 2 * (se + sm) < st := by
      have hDiscBig : (2 * (se + sm) - sm) ^ 2 < 3 * ((se + sm) ^ 2 + 2 * (se * sm)) := by
        have hDiff : 3 * ((se + sm) ^ 2 + 2 * (se * sm)) - (2 * (se + sm) - sm) ^ 2 =
            sm ^ 2 + (sm - se) * (sm + se) + 8 * se * sm := by ring
        have h1 : 0 ≤ (sm - se) * (sm + se) :=
          mul_nonneg (by linarith only [hle]) (by linarith only [hse, hsm])
        have h2 : 0 < sm ^ 2 := sq_pos_of_ne_zero (ne_of_gt hsm)
        have h3 : 0 < 8 * se * sm := mul_pos (mul_pos (by norm_num) hse) hsm
        linarith only [hDiff, h1, h2, h3]
      by_contra hNot
      have hLe : st ≤ 2 * (se + sm) := le_of_not_gt hNot
      have hBound : (st - 2 * (se + sm)) ^ 2 < (2 * (se + sm) - sm) ^ 2 := by
        have hFac : (2 * (se + sm) - sm) ^ 2 - (st - 2 * (se + sm)) ^ 2 =
            (st - sm) * (4 * (se + sm) - sm - st) := by ring
        have hA : 0 < st - sm := by linarith only [hlt]
        have hB : 0 < 4 * (se + sm) - sm - st := by linarith only [hse, hsm, hLe]
        have hProd : 0 < (st - sm) * (4 * (se + sm) - sm - st) := mul_pos hA hB
        linarith only [hFac, hProd]
      linarith only [hQuad, hDiscBig, hBound]
    have hLoLin : (2 + Real.sqrt 3) * sm < st := by
      have hRhsGt : (Real.sqrt 3 * sm) ^ 2 < (st - 2 * (se + sm)) ^ 2 := by
        have hL : (Real.sqrt 3 * sm) ^ 2 = 3 * sm ^ 2 := by
          rw [mul_pow, hSq3Sq]
        have hDiff : 3 * ((se + sm) ^ 2 + 2 * (se * sm)) - 3 * sm ^ 2 =
            3 * se ^ 2 + 12 * se * sm := by ring
        have hPos : 0 < 3 * se ^ 2 + 12 * se * sm := by positivity
        linarith only [hL, hQuad, hDiff, hPos]
      have hFac : (st - 2 * (se + sm)) ^ 2 - (Real.sqrt 3 * sm) ^ 2 =
          (st - 2 * (se + sm) - Real.sqrt 3 * sm) *
            (st - 2 * (se + sm) + Real.sqrt 3 * sm) := by ring
      have hSumPos : 0 < st - 2 * (se + sm) + Real.sqrt 3 * sm := by
        have h1 : 0 < Real.sqrt 3 * sm := mul_pos hSq3Pos hsm
        linarith only [hStGt, h1]
      have hDiffGt : Real.sqrt 3 * sm < st - 2 * (se + sm) := by
        by_contra hLe
        have h1 : st - 2 * (se + sm) - Real.sqrt 3 * sm ≤ 0 := by
          linarith only [le_of_not_gt hLe]
        have h2 : (st - 2 * (se + sm) - Real.sqrt 3 * sm) *
            (st - 2 * (se + sm) + Real.sqrt 3 * sm) ≤ 0 :=
          mul_nonpos_of_nonpos_of_nonneg h1 (le_of_lt hSumPos)
        linarith only [hRhsGt, hFac, h2]
      have hExp : (2 + Real.sqrt 3) * sm = 2 * sm + Real.sqrt 3 * sm := by ring
      linarith only [hDiffGt, hse, hExp]
    have hLoExpand : ((2 + Real.sqrt 3) * sm) ^ 2 = (7 + 4 * Real.sqrt 3) * sm ^ 2 := by
      have h1 : (2 + Real.sqrt 3) ^ 2 = 4 + 4 * Real.sqrt 3 + Real.sqrt 3 ^ 2 := by ring
      rw [mul_pow, h1, hSq3Sq]
      ring
    have hLoSq : (7 + 4 * Real.sqrt 3) * sm ^ 2 < st ^ 2 := by
      rw [← hLoExpand]
      have hFac : st ^ 2 - ((2 + Real.sqrt 3) * sm) ^ 2 =
          (st - (2 + Real.sqrt 3) * sm) * (st + (2 + Real.sqrt 3) * sm) := by ring
      have hPosLo : 0 < (2 + Real.sqrt 3) * sm :=
        mul_pos (by linarith only [hSq3Pos]) hsm
      have hProdPos : 0 < (st - (2 + Real.sqrt 3) * sm) * (st + (2 + Real.sqrt 3) * sm) :=
        mul_pos (by linarith only [hLoLin]) (by linarith only [hst, hPosLo])
      linarith only [hFac, hProdPos]
    have hPos32 : 0 < 3 * Real.sqrt 2 * sm := mul_pos (mul_pos (by norm_num) hSq2Pos) hsm
    have h32Sq : (3 * Real.sqrt 2 * sm) ^ 2 = 18 * sm ^ 2 := by
      have h1 : (3 * Real.sqrt 2 * sm) ^ 2 = 9 * Real.sqrt 2 ^ 2 * sm ^ 2 := by ring
      rw [h1, hSq2Sq]
      ring
    have hHiExp : (4 + 3 * Real.sqrt 2) * sm = 4 * sm + 3 * Real.sqrt 2 * sm := by ring
    have hPosHi : 0 < (4 + 3 * Real.sqrt 2) * sm :=
      mul_pos (by linarith only [hSq2Pos]) hsm
    have hHiLin : st ≤ (4 + 3 * Real.sqrt 2) * sm := by
      have hRhsLe : (st - 2 * (se + sm)) ^ 2 ≤ (3 * Real.sqrt 2 * sm) ^ 2 := by
        have hDiff : 18 * sm ^ 2 - 3 * ((se + sm) ^ 2 + 2 * (se * sm)) =
            3 * (sm - se) * (se + 5 * sm) := by ring
        have hNonneg : 0 ≤ 3 * (sm - se) * (se + 5 * sm) :=
          mul_nonneg (by linarith only [hle]) (by linarith only [hse, hsm])
        linarith only [h32Sq, hQuad, hDiff, hNonneg]
      have hFac : (3 * Real.sqrt 2 * sm) ^ 2 - (st - 2 * (se + sm)) ^ 2 =
          (3 * Real.sqrt 2 * sm - (st - 2 * (se + sm))) *
            (3 * Real.sqrt 2 * sm + (st - 2 * (se + sm))) := by ring
      have hSumPos : 0 < 3 * Real.sqrt 2 * sm + (st - 2 * (se + sm)) := by
        linarith only [hPos32, hStGt]
      have hDiffLe : st - 2 * (se + sm) ≤ 3 * Real.sqrt 2 * sm := by
        by_contra hGt
        have h1 : 3 * Real.sqrt 2 * sm - (st - 2 * (se + sm)) < 0 := by
          linarith only [lt_of_not_ge hGt]
        have h2 : (3 * Real.sqrt 2 * sm - (st - 2 * (se + sm))) *
            (3 * Real.sqrt 2 * sm + (st - 2 * (se + sm))) < 0 :=
          mul_neg_of_neg_of_pos h1 hSumPos
        linarith only [hRhsLe, hFac, h2]
      linarith only [hDiffLe, hle, hHiExp]
    have hHiExpand : ((4 + 3 * Real.sqrt 2) * sm) ^ 2 = (34 + 24 * Real.sqrt 2) * sm ^ 2 := by
      have h1 : (4 + 3 * Real.sqrt 2) ^ 2 = 16 + 24 * Real.sqrt 2 + 9 * Real.sqrt 2 ^ 2 := by ring
      rw [mul_pow, h1, hSq2Sq]
      ring
    have hHiSq : st ^ 2 ≤ (34 + 24 * Real.sqrt 2) * sm ^ 2 := by
      rw [← hHiExpand]
      have hFac : ((4 + 3 * Real.sqrt 2) * sm) ^ 2 - st ^ 2 =
          ((4 + 3 * Real.sqrt 2) * sm - st) * ((4 + 3 * Real.sqrt 2) * sm + st) := by ring
      have hProdNonneg :
          0 ≤ ((4 + 3 * Real.sqrt 2) * sm - st) * ((4 + 3 * Real.sqrt 2) * sm + st) :=
        mul_nonneg (by linarith only [hHiLin]) (by linarith only [hst, hPosHi])
      linarith only [hFac, hProdNonneg]
    have hEqIff : st ^ 2 = (34 + 24 * Real.sqrt 2) * sm ^ 2 ↔ se = sm := by
      constructor
      · intro hEq
        rw [← hHiExpand] at hEq
        have hStEq : st = (4 + 3 * Real.sqrt 2) * sm := by
          have hFac : (st - (4 + 3 * Real.sqrt 2) * sm) *
              (st + (4 + 3 * Real.sqrt 2) * sm) = 0 := by
            linear_combination hEq
          have hSumNe0 : st + (4 + 3 * Real.sqrt 2) * sm ≠ 0 :=
            ne_of_gt (by linarith only [hst, hPosHi])
          have hDiff0 : st - (4 + 3 * Real.sqrt 2) * sm = 0 :=
            (mul_eq_zero.mp hFac).resolve_right hSumNe0
          linarith only [hDiff0]
        by_contra hNe
        have hStrict : se < sm := lt_of_le_of_ne hle hNe
        have hRhsLt : (st - 2 * (se + sm)) ^ 2 < (3 * Real.sqrt 2 * sm) ^ 2 := by
          have hDiff : 18 * sm ^ 2 - 3 * ((se + sm) ^ 2 + 2 * (se * sm)) =
              3 * (sm - se) * (se + 5 * sm) := by ring
          have hPos : 0 < 3 * (sm - se) * (se + 5 * sm) :=
            mul_pos (by linarith only [hStrict]) (by linarith only [hse, hsm])
          linarith only [h32Sq, hQuad, hDiff, hPos]
        have hFac : (3 * Real.sqrt 2 * sm) ^ 2 - (st - 2 * (se + sm)) ^ 2 =
            (3 * Real.sqrt 2 * sm - (st - 2 * (se + sm))) *
              (3 * Real.sqrt 2 * sm + (st - 2 * (se + sm))) := by ring
        have hSumPos : 0 < 3 * Real.sqrt 2 * sm + (st - 2 * (se + sm)) := by
          linarith only [hPos32, hStGt]
        have hDiffLt : st - 2 * (se + sm) < 3 * Real.sqrt 2 * sm := by
          by_contra hGe
          have h1 : 3 * Real.sqrt 2 * sm - (st - 2 * (se + sm)) ≤ 0 := by
            linarith only [le_of_not_gt hGe]
          have h2 : (3 * Real.sqrt 2 * sm - (st - 2 * (se + sm))) *
              (3 * Real.sqrt 2 * sm + (st - 2 * (se + sm))) ≤ 0 :=
            mul_nonpos_of_nonpos_of_nonneg h1 (le_of_lt hSumPos)
          linarith only [hRhsLt, hFac, h2]
        linarith only [hDiffLt, hStEq, hStrict, hHiExp]
      · intro hEqSe
        rw [hEqSe] at hQuad hStGt
        have hQuad2 : (st - 4 * sm) ^ 2 = (3 * Real.sqrt 2 * sm) ^ 2 := by
          rw [h32Sq]
          linear_combination hQuad
        have hStEq : st = (4 + 3 * Real.sqrt 2) * sm := by
          have hFac : (st - 4 * sm - 3 * Real.sqrt 2 * sm) *
              (st - 4 * sm + 3 * Real.sqrt 2 * sm) = 0 := by
            linear_combination hQuad2
          have hSumNe0 : st - 4 * sm + 3 * Real.sqrt 2 * sm ≠ 0 :=
            ne_of_gt (by linarith only [hStGt, hPos32])
          have hDiff0 : st - 4 * sm - 3 * Real.sqrt 2 * sm = 0 :=
            (mul_eq_zero.mp hFac).resolve_right hSumNe0
          linarith only [hDiff0, hHiExp]
        rw [hStEq, hHiExpand]
    exact ⟨hQuad, hLoSq, hHiSq, hEqIff⟩
  exact ⟨hEquiv, hBrannen, h2TR, hDisc2, hSplit⟩


/-! ## Section 3: Dilute-`U_*` `Z_3` Dephasing Norm & `D_* = 13` Radion Stability Window -/

/-- Exact `Z_3` phase-averaging / dilute-`U_*` squared dephasing norm
    `(1 - 3 ρ / 2)^2 + 3 (ρ / 2)^2 = |(1 - ρ) + ρ ω|^2`. -/
noncomputable def fhcZ3DephaseSq (ρ : ℝ) : ℝ :=
  (1 - 3 * ρ / 2) ^ 2 + 3 * (ρ / 2) ^ 2

/-- Goldberger-Wise radion effective potential `V_rad(u) = c u^2 (r u - 1)^2` around the
    `D_* = 13` IR/UV warp balance `u_* = 1 / r`. -/
def fhcRadionPot (c r u : ℝ) : ℝ :=
  c * u ^ 2 * (r * u - 1) ^ 2

/-- Headline 3 (Exact `Z_3` Dephasing Norm, Zero-Veto Ceiling Relief & `D_* = 13` Radion Stability):
    1. Exact algebraic and complex-norm identity
       `|(1 - ρ) + ρ ω|^2 = (1 - 3 ρ / 2)^2 + 3 (ρ / 2)^2 = 1 - 3 ρ + 3 ρ^2`.
    2. Exact values and global minimum: `1` at `ρ = 0`, global minimum `1/4` at `ρ = 1/2`,
       and sharp dilute value `343/400 = 0.8575` at `ρ = 1/20` proving `√(1 - 3ρ + 3ρ^2) > 9/10`.
    3. Exact zero-veto `U_*` radion ceiling relief over bare-`U`'s sole-pair veto:
       `(19/20)^21 < 2/5` and `1/4 > 14 * (1/22) * (21/22)^21`.
    4. Exact positive radion stability across the entire `D_* = 13` window `r ∈ [261/100, 298/100]`
       (containing the exact rational witness `r = 8/3`): `V_rad(u) ≥ 0`, `V_rad(1/r) = 0`,
       exact positive curvature expansion `V_rad(1/r + δ) = c (1 + r δ)^2 δ^2 > 0`. -/
theorem thm_fhc_dilute_ustar_z3_dephasing_and_radion :
    (∀ ρ : ℝ, fhcZ3DephaseSq ρ = 1 - 3 * ρ + 3 * ρ ^ 2) ∧
    (∀ ρ : ℝ, Complex.normSq (((1 - ρ : ℝ) : ℂ) + (ρ : ℂ) * mlOmegaC) = 1 - 3 * ρ + 3 * ρ ^ 2) ∧
    (fhcZ3DephaseSq 0 = 1 ∧
      fhcZ3DephaseSq (1 / 2) = 1 / 4 ∧
      (∀ ρ : ℝ, 1 / 4 ≤ fhcZ3DephaseSq ρ)) ∧
    (fhcZ3DephaseSq (1 / 20) = 343 / 400 ∧
      (9 / 10 : ℝ) < Real.sqrt (fhcZ3DephaseSq (1 / 20))) ∧
    ((19 / 20 : ℝ) ^ 21 < 2 / 5 ∧
      14 * ((1 / 22 : ℝ) * (21 / 22) ^ 21) < (1 / 2 : ℝ) * (1 - 1 / 2)) ∧
    (((261 / 100 : ℝ) ≤ 8 / 3 ∧ (8 / 3 : ℝ) ≤ 298 / 100) ∧
      ∀ c r : ℝ, 0 < c → 261 / 100 ≤ r → r ≤ 298 / 100 →
        (0 < 1 / r ∧ 1 / 3 < 1 / r ∧ 1 / r < 2 / 5) ∧
        fhcRadionPot c r (1 / r) = 0 ∧
        (∀ u : ℝ, 0 ≤ fhcRadionPot c r u) ∧
        (∀ δ : ℝ, fhcRadionPot c r (1 / r + δ) = c * (1 + r * δ) ^ 2 * δ ^ 2) ∧
        (∀ δ : ℝ, δ ≠ 0 → 1 + r * δ ≠ 0 → 0 < fhcRadionPot c r (1 / r + δ))) := by
  have hPoly : ∀ ρ : ℝ, fhcZ3DephaseSq ρ = 1 - 3 * ρ + 3 * ρ ^ 2 := by
    intro ρ
    unfold fhcZ3DephaseSq
    ring
  have hComplex : ∀ ρ : ℝ,
      Complex.normSq (((1 - ρ : ℝ) : ℂ) + (ρ : ℂ) * mlOmegaC) = 1 - 3 * ρ + 3 * ρ ^ 2 := by
    intro ρ
    have hSq3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
    simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im, Complex.mul_re, Complex.mul_im,
      Complex.ofReal_re, Complex.ofReal_im, mlOmegaC]
    linear_combination (ρ / 2) ^ 2 * hSq3
  have hMin : fhcZ3DephaseSq 0 = 1 ∧ fhcZ3DephaseSq (1 / 2) = 1 / 4 ∧
      (∀ ρ : ℝ, 1 / 4 ≤ fhcZ3DephaseSq ρ) := by
    refine ⟨by rw [hPoly]; norm_num, by rw [hPoly]; norm_num, ?_⟩
    intro ρ
    rw [hPoly]
    nlinarith [sq_nonneg (ρ - 1 / 2)]
  have hDilute : fhcZ3DephaseSq (1 / 20) = 343 / 400 ∧
      (9 / 10 : ℝ) < Real.sqrt (fhcZ3DephaseSq (1 / 20)) := by
    have hVal : fhcZ3DephaseSq (1 / 20) = 343 / 400 := by
      rw [hPoly]
      norm_num
    refine ⟨hVal, ?_⟩
    rw [hVal]
    have hSq : Real.sqrt (343 / 400 : ℝ) ^ 2 = 343 / 400 := Real.sq_sqrt (by norm_num)
    have hNn : 0 ≤ Real.sqrt (343 / 400 : ℝ) := Real.sqrt_nonneg _
    nlinarith
  have hCeil : (19 / 20 : ℝ) ^ 21 < 2 / 5 ∧
      14 * ((1 / 22 : ℝ) * (21 / 22) ^ 21) < (1 / 2 : ℝ) * (1 - 1 / 2) := by
    constructor <;> norm_num
  have hRad :
      ((261 / 100 : ℝ) ≤ 8 / 3 ∧ (8 / 3 : ℝ) ≤ 298 / 100) ∧
      ∀ c r : ℝ, 0 < c → 261 / 100 ≤ r → r ≤ 298 / 100 →
        (0 < 1 / r ∧ 1 / 3 < 1 / r ∧ 1 / r < 2 / 5) ∧
        fhcRadionPot c r (1 / r) = 0 ∧
        (∀ u : ℝ, 0 ≤ fhcRadionPot c r u) ∧
        (∀ δ : ℝ, fhcRadionPot c r (1 / r + δ) = c * (1 + r * δ) ^ 2 * δ ^ 2) ∧
        (∀ δ : ℝ, δ ≠ 0 → 1 + r * δ ≠ 0 → 0 < fhcRadionPot c r (1 / r + δ)) := by
    refine ⟨by norm_num, ?_⟩
    intro c r hc hrLo hrHi
    have hrPos : 0 < r := by linarith
    have hrNe : r ≠ 0 := ne_of_gt hrPos
    have hInvPos : 0 < 1 / r := div_pos (by norm_num) hrPos
    have hInvLo : 1 / 3 < 1 / r := (lt_div_iff₀ hrPos).mpr (by linarith)
    have hInvHi : 1 / r < 2 / 5 := (div_lt_iff₀ hrPos).mpr (by linarith)
    have hMin0 : fhcRadionPot c r (1 / r) = 0 := by
      unfold fhcRadionPot
      rw [mul_one_div_cancel hrNe]
      ring
    have hNonneg : ∀ u : ℝ, 0 ≤ fhcRadionPot c r u := by
      intro u
      unfold fhcRadionPot
      positivity
    have hTaylor : ∀ δ : ℝ, fhcRadionPot c r (1 / r + δ) = c * (1 + r * δ) ^ 2 * δ ^ 2 := by
      intro δ
      unfold fhcRadionPot
      have hMul : r * (1 / r + δ) - 1 = r * δ := by
        calc r * (1 / r + δ) - 1 = r * (1 / r) + r * δ - 1 := by ring
          _ = 1 + r * δ - 1 := by rw [mul_one_div_cancel hrNe]
          _ = r * δ := by ring
      have hFac : (1 / r + δ) * r = 1 + r * δ := by
        calc (1 / r + δ) * r = (1 / r) * r + r * δ := by ring
          _ = 1 + r * δ := by rw [one_div_mul_cancel hrNe]
      rw [hMul]
      calc c * (1 / r + δ) ^ 2 * (r * δ) ^ 2
          = c * ((1 / r + δ) * r) ^ 2 * δ ^ 2 := by ring
        _ = c * (1 + r * δ) ^ 2 * δ ^ 2 := by rw [hFac]
    have hStrict : ∀ δ : ℝ, δ ≠ 0 → 1 + r * δ ≠ 0 → 0 < fhcRadionPot c r (1 / r + δ) := by
      intro δ hδ h1r
      rw [hTaylor δ]
      have hA : 0 < (1 + r * δ) ^ 2 := sq_pos_of_ne_zero h1r
      have hB : 0 < δ ^ 2 := sq_pos_of_ne_zero hδ
      positivity
    exact ⟨⟨hInvPos, hInvLo, hInvHi⟩, hMin0, hNonneg, hTaylor, hStrict⟩
  exact ⟨hPoly, hComplex, hMin, hDilute, hCeil, hRad⟩


/-! ## Section 4: Custodial `SO(5)` & `SO(10)` Higgs Potential Hessian PSD Certificate -/

/-- Exact `5 × 5` custodial `SO(5)`-invariant quartic Higgs potential Hessian at vacuum
    `Φ_* = (0, 0, 0, 0, v)`: radial eigenvalue `2 λ v^2` on index `4` and `0` on Goldstones `0..3`. -/
def fhcSo5HiggsHess (lam v : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.of fun i j => if i = 4 ∧ j = 4 then 2 * lam * v ^ 2 else 0

/-- Radial Higgs basis vector `e_4 = (0, 0, 0, 0, 1) ∈ ℝ^5`. -/
def fhcRadialBasis5 : Fin 5 → ℝ :=
  fun i => if i = 4 then 1 else 0

/-- Exact coupled `2 × 2` radial-singlet portal Hessian block in the `SO(10)` Higgs sector. -/
def fhcRadialSingletHess (lamH lamS lamHS v vS : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![2 * lamH * v ^ 2, 2 * lamHS * v * vS;
     2 * lamHS * v * vS, 2 * lamS * vS ^ 2]

/-- Broken-phase effective `SO(10)` Higgs Hessian template (`592 = 472 + 120` mode census,
    `36` Goldstone zero directions, `556` physical modes) over the `7` physical scalar sectors
    (radial EW Higgs, PS/GUT singlet, `SU(2)_L` triplet, bidoublet, color triplet, heavy `210_H`,
    heavy `120_H`) and `36` broken Goldstone generators. Full `SO(10)` gauge-invariant quartic
    tensor assembly and dynamical doublet-triplet splitting remain Tier C open. -/
def fhcSo10BlockForm
    (lamH lamS lamHS v vS mT2 mBid2 mCol2 m2102 m1202 : ℝ)
    (xPhys : Fin 7 → ℝ) (_xGold : Fin 36 → ℝ) : ℝ :=
  (2 * lamH * v ^ 2 * (xPhys 0) ^ 2 + 4 * lamHS * v * vS * xPhys 0 * xPhys 1 +
    2 * lamS * vS ^ 2 * (xPhys 1) ^ 2) +
  mT2 * (xPhys 2) ^ 2 + mBid2 * (xPhys 3) ^ 2 + mCol2 * (xPhys 4) ^ 2 +
  m2102 * (xPhys 5) ^ 2 + m1202 * (xPhys 6) ^ 2

/-- Headline 4 (Custodial `SO(5)` & Broken-Phase Effective `SO(10)` Higgs Hessian Template PSD Certificate):
    1. Exact `592 = 472 + 120` (`10 + 252 + 210 + 120`) real-component mode census and exact
       `36 = 45 - 9 = 24 + 9 + 3` Goldstone / `556` physical-scalar decomposition.
    2. Exact custodial `SO(5)` Hessian symmetry, Gram factorization `2 λ (v x_4)^2 ≥ 0`,
       and exact Goldstone nullspace `Q = 0 ↔ x_4 = 0`.
    3. Exact coupled `2 × 2` radial-singlet Gram factorization, strict positive determinant
       `det = 4 v^2 v_S^2 (λ_H λ_S - λ_{HS}^2) > 0`, and positive trace when `λ_{HS}^2 < λ_H λ_S`.
    4. Exact PSD certificate for the broken-phase effective `SO(10)` 7-physical-sector +
       36-Goldstone Hessian template `fhcSo10BlockForm`: `Q(xPhys, xGold) ≥ 0` everywhere and
       `Q(xPhys, xGold) = 0 ↔ ∀ i, xPhys i = 0` (exact zero eigenvalues strictly restricted to
       the broken Goldstone directions). Full `SO(10)` gauge-invariant quartic tensor assembly
       and doublet-triplet splitting remain Tier C open.
    5. Exact tachyonic negative control: flipping `λ_H < 0` gives strictly negative curvature on
       the radial Higgs mode `fhcRadialBasis5`. -/
theorem thm_fhc_so10_higgs_hessian_psd_certificate :
    (10 + 252 + 210 = 472 ∧ 472 + 120 = 592 ∧
      45 - 9 = 36 ∧ 24 + 9 + 3 = 36 ∧ 592 - 36 = 556) ∧
    (∀ lam v : ℝ, 0 < lam → 0 < v →
      (fhcSo5HiggsHess lam v)ᵀ = fhcSo5HiggsHess lam v ∧
      (∀ x : Fin 5 → ℝ,
        dotProduct x ((fhcSo5HiggsHess lam v).mulVec x) = 2 * lam * (v * x 4) ^ 2 ∧
        0 ≤ dotProduct x ((fhcSo5HiggsHess lam v).mulVec x)) ∧
      (∀ x : Fin 5 → ℝ,
        dotProduct x ((fhcSo5HiggsHess lam v).mulVec x) = 0 ↔ x 4 = 0)) ∧
    (∀ lamH lamS lamHS v vS : ℝ,
      0 < lamH → 0 < lamS → lamHS ^ 2 < lamH * lamS → 0 < v → 0 < vS →
      let H := fhcRadialSingletHess lamH lamS lamHS v vS
      Hᵀ = H ∧
      H.det = 4 * v ^ 2 * vS ^ 2 * (lamH * lamS - lamHS ^ 2) ∧
      0 < H.det ∧
      0 < Matrix.trace H ∧
      (∀ x : Fin 2 → ℝ,
        dotProduct x (H.mulVec x) =
          2 * lamH * (v * x 0 + (lamHS / lamH) * vS * x 1) ^ 2 +
          2 * ((lamH * lamS - lamHS ^ 2) / lamH) * (vS * x 1) ^ 2)) ∧
    (∀ lamH lamS lamHS v vS mT2 mBid2 mCol2 m2102 m1202 : ℝ,
      0 < lamH → 0 < lamS → lamHS ^ 2 < lamH * lamS → 0 < v → 0 < vS →
      0 < mT2 → 0 < mBid2 → 0 < mCol2 → 0 < m2102 → 0 < m1202 →
      (∀ (xPhys : Fin 7 → ℝ) (xGold : Fin 36 → ℝ),
        0 ≤ fhcSo10BlockForm lamH lamS lamHS v vS mT2 mBid2 mCol2 m2102 m1202 xPhys xGold) ∧
      (∀ (xPhys : Fin 7 → ℝ) (xGold : Fin 36 → ℝ),
        fhcSo10BlockForm lamH lamS lamHS v vS mT2 mBid2 mCol2 m2102 m1202 xPhys xGold = 0 ↔
          ∀ i : Fin 7, xPhys i = 0)) ∧
    (∀ lamH v : ℝ, lamH < 0 → 0 < v →
      dotProduct fhcRadialBasis5 ((fhcSo5HiggsHess lamH v).mulVec fhcRadialBasis5) < 0) := by
  have hCount : 10 + 252 + 210 = 472 ∧ 472 + 120 = 592 ∧
      45 - 9 = 36 ∧ 24 + 9 + 3 = 36 ∧ 592 - 36 = 556 := by
    decide
  have hSo5 : ∀ lam v : ℝ, 0 < lam → 0 < v →
      (fhcSo5HiggsHess lam v)ᵀ = fhcSo5HiggsHess lam v ∧
      (∀ x : Fin 5 → ℝ,
        dotProduct x ((fhcSo5HiggsHess lam v).mulVec x) = 2 * lam * (v * x 4) ^ 2 ∧
        0 ≤ dotProduct x ((fhcSo5HiggsHess lam v).mulVec x)) ∧
      (∀ x : Fin 5 → ℝ,
        dotProduct x ((fhcSo5HiggsHess lam v).mulVec x) = 0 ↔ x 4 = 0) := by
    intro lam v hlam hv
    have hSym : (fhcSo5HiggsHess lam v)ᵀ = fhcSo5HiggsHess lam v := by
      ext i j
      fin_cases i <;> fin_cases j <;> simp [fhcSo5HiggsHess]
    have hQuad : ∀ x : Fin 5 → ℝ,
        dotProduct x ((fhcSo5HiggsHess lam v).mulVec x) = 2 * lam * (v * x 4) ^ 2 := by
      intro x
      simp [fhcSo5HiggsHess, dotProduct, Matrix.mulVec, Fin.sum_univ_five]
      ring
    refine ⟨hSym, fun x => ⟨hQuad x, by rw [hQuad x]; positivity⟩, ?_⟩
    intro x
    rw [hQuad x]
    constructor
    · intro h0
      have hMul0 : (2 * lam) * (v * x 4) ^ 2 = 0 := by linarith
      have hSq0 : (v * x 4) ^ 2 = 0 :=
        (mul_eq_zero.mp hMul0).resolve_left (ne_of_gt (by linarith))
      have hProd0 : v * x 4 = 0 := (pow_eq_zero_iff (by decide : 2 ≠ 0)).mp hSq0
      exact (mul_eq_zero.mp hProd0).resolve_left (ne_of_gt hv)
    · intro hx4
      rw [hx4]
      ring
  have hPortalId : ∀ lamH lamS lamHS v vS x0 x1 : ℝ, lamH ≠ 0 →
      2 * lamH * v ^ 2 * x0 ^ 2 + 4 * lamHS * v * vS * x0 * x1 + 2 * lamS * vS ^ 2 * x1 ^ 2 =
        2 * lamH * (v * x0 + (lamHS / lamH) * vS * x1) ^ 2 +
        2 * ((lamH * lamS - lamHS ^ 2) / lamH) * (vS * x1) ^ 2 := by
    intro lamH lamS lamHS v vS x0 x1 hNe
    field_simp [hNe]
    ring
  have hCoupled : ∀ lamH lamS lamHS v vS : ℝ,
      0 < lamH → 0 < lamS → lamHS ^ 2 < lamH * lamS → 0 < v → 0 < vS →
      let H := fhcRadialSingletHess lamH lamS lamHS v vS
      Hᵀ = H ∧
      H.det = 4 * v ^ 2 * vS ^ 2 * (lamH * lamS - lamHS ^ 2) ∧
      0 < H.det ∧
      0 < Matrix.trace H ∧
      (∀ x : Fin 2 → ℝ,
        dotProduct x (H.mulVec x) =
          2 * lamH * (v * x 0 + (lamHS / lamH) * vS * x 1) ^ 2 +
          2 * ((lamH * lamS - lamHS ^ 2) / lamH) * (vS * x 1) ^ 2) := by
    intro lamH lamS lamHS v vS hH hS hDetCond hv hvS H
    have hSym : Hᵀ = H := by
      ext i j
      fin_cases i <;> fin_cases j <;> simp [H, fhcRadialSingletHess]
    have hDet : H.det = 4 * v ^ 2 * vS ^ 2 * (lamH * lamS - lamHS ^ 2) := by
      rw [Matrix.det_fin_two]
      simp [H, fhcRadialSingletHess]
      ring
    have hDetPos : 0 < H.det := by
      rw [hDet]
      have hDiff : 0 < lamH * lamS - lamHS ^ 2 := by linarith
      positivity
    have hTrEq : Matrix.trace H = 2 * lamH * v ^ 2 + 2 * lamS * vS ^ 2 := by
      simp [H, fhcRadialSingletHess, Matrix.trace, Matrix.diag, Fin.sum_univ_two]
    have hTrPos : 0 < Matrix.trace H := by
      rw [hTrEq]
      positivity
    have hQuad : ∀ x : Fin 2 → ℝ,
        dotProduct x (H.mulVec x) =
          2 * lamH * (v * x 0 + (lamHS / lamH) * vS * x 1) ^ 2 +
          2 * ((lamH * lamS - lamHS ^ 2) / lamH) * (vS * x 1) ^ 2 := by
      intro x
      have hExp : dotProduct x (H.mulVec x) =
          2 * lamH * v ^ 2 * (x 0) ^ 2 + 4 * lamHS * v * vS * x 0 * x 1 +
          2 * lamS * vS ^ 2 * (x 1) ^ 2 := by
        simp [H, fhcRadialSingletHess, dotProduct, Matrix.mulVec, Fin.sum_univ_two]
        ring
      rw [hExp]
      exact hPortalId lamH lamS lamHS v vS (x 0) (x 1) (ne_of_gt hH)
    exact ⟨hSym, hDet, hDetPos, hTrPos, hQuad⟩
  have hBlock : ∀ lamH lamS lamHS v vS mT2 mBid2 mCol2 m2102 m1202 : ℝ,
      0 < lamH → 0 < lamS → lamHS ^ 2 < lamH * lamS → 0 < v → 0 < vS →
      0 < mT2 → 0 < mBid2 → 0 < mCol2 → 0 < m2102 → 0 < m1202 →
      (∀ (xPhys : Fin 7 → ℝ) (xGold : Fin 36 → ℝ),
        0 ≤ fhcSo10BlockForm lamH lamS lamHS v vS mT2 mBid2 mCol2 m2102 m1202 xPhys xGold) ∧
      (∀ (xPhys : Fin 7 → ℝ) (xGold : Fin 36 → ℝ),
        fhcSo10BlockForm lamH lamS lamHS v vS mT2 mBid2 mCol2 m2102 m1202 xPhys xGold = 0 ↔
          ∀ i : Fin 7, xPhys i = 0) := by
    intro lamH lamS lamHS v vS mT2 mBid2 mCol2 m2102 m1202
      hH hS hDetCond hv hvS hmT hmB hmC hm210 hm120
    have hC2Pos : 0 < (lamH * lamS - lamHS ^ 2) / lamH :=
      div_pos (by linarith) hH
    have hFormEq : ∀ (xPhys : Fin 7 → ℝ) (xGold : Fin 36 → ℝ),
        fhcSo10BlockForm lamH lamS lamHS v vS mT2 mBid2 mCol2 m2102 m1202 xPhys xGold =
          2 * lamH * (v * xPhys 0 + (lamHS / lamH) * vS * xPhys 1) ^ 2 +
          2 * ((lamH * lamS - lamHS ^ 2) / lamH) * (vS * xPhys 1) ^ 2 +
          mT2 * (xPhys 2) ^ 2 + mBid2 * (xPhys 3) ^ 2 + mCol2 * (xPhys 4) ^ 2 +
          m2102 * (xPhys 5) ^ 2 + m1202 * (xPhys 6) ^ 2 := by
      intro xPhys xGold
      unfold fhcSo10BlockForm
      rw [hPortalId lamH lamS lamHS v vS (xPhys 0) (xPhys 1) (ne_of_gt hH)]
    refine ⟨?_, ?_⟩
    · intro xPhys xGold
      rw [hFormEq xPhys xGold]
      positivity
    · intro xPhys xGold
      rw [hFormEq xPhys xGold]
      constructor
      · intro h0
        have ht0 : 0 ≤ 2 * lamH * (v * xPhys 0 + (lamHS / lamH) * vS * xPhys 1) ^ 2 := by positivity
        have ht1 : 0 ≤ 2 * ((lamH * lamS - lamHS ^ 2) / lamH) * (vS * xPhys 1) ^ 2 := by positivity
        have ht2 : 0 ≤ mT2 * (xPhys 2) ^ 2 := by positivity
        have ht3 : 0 ≤ mBid2 * (xPhys 3) ^ 2 := by positivity
        have ht4 : 0 ≤ mCol2 * (xPhys 4) ^ 2 := by positivity
        have ht5 : 0 ≤ m2102 * (xPhys 5) ^ 2 := by positivity
        have ht6 : 0 ≤ m1202 * (xPhys 6) ^ 2 := by positivity
        have ht0_0 : (2 * lamH) * (v * xPhys 0 + (lamHS / lamH) * vS * xPhys 1) ^ 2 = 0 := by linarith
        have ht1_0 : (2 * ((lamH * lamS - lamHS ^ 2) / lamH)) * (vS * xPhys 1) ^ 2 = 0 := by linarith
        have ht2_0 : mT2 * (xPhys 2) ^ 2 = 0 := by linarith
        have ht3_0 : mBid2 * (xPhys 3) ^ 2 = 0 := by linarith
        have ht4_0 : mCol2 * (xPhys 4) ^ 2 = 0 := by linarith
        have ht5_0 : m2102 * (xPhys 5) ^ 2 = 0 := by linarith
        have ht6_0 : m1202 * (xPhys 6) ^ 2 = 0 := by linarith
        have h1Sq : (vS * xPhys 1) ^ 2 = 0 :=
          (mul_eq_zero.mp ht1_0).resolve_left (ne_of_gt (by linarith))
        have hx1 : xPhys 1 = 0 :=
          (mul_eq_zero.mp ((pow_eq_zero_iff (by decide : 2 ≠ 0)).mp h1Sq)).resolve_left (ne_of_gt hvS)
        have h0Sq : (v * xPhys 0 + (lamHS / lamH) * vS * xPhys 1) ^ 2 = 0 :=
          (mul_eq_zero.mp ht0_0).resolve_left (ne_of_gt (by linarith))
        have hx0 : xPhys 0 = 0 := by
          have hp := (pow_eq_zero_iff (by decide : 2 ≠ 0)).mp h0Sq
          rw [hx1] at hp
          have hvx0 : v * xPhys 0 = 0 := by linarith
          exact (mul_eq_zero.mp hvx0).resolve_left (ne_of_gt hv)
        have hx2 : xPhys 2 = 0 :=
          (pow_eq_zero_iff (by decide : 2 ≠ 0)).mp ((mul_eq_zero.mp ht2_0).resolve_left (ne_of_gt hmT))
        have hx3 : xPhys 3 = 0 :=
          (pow_eq_zero_iff (by decide : 2 ≠ 0)).mp ((mul_eq_zero.mp ht3_0).resolve_left (ne_of_gt hmB))
        have hx4 : xPhys 4 = 0 :=
          (pow_eq_zero_iff (by decide : 2 ≠ 0)).mp ((mul_eq_zero.mp ht4_0).resolve_left (ne_of_gt hmC))
        have hx5 : xPhys 5 = 0 :=
          (pow_eq_zero_iff (by decide : 2 ≠ 0)).mp ((mul_eq_zero.mp ht5_0).resolve_left (ne_of_gt hm210))
        have hx6 : xPhys 6 = 0 :=
          (pow_eq_zero_iff (by decide : 2 ≠ 0)).mp ((mul_eq_zero.mp ht6_0).resolve_left (ne_of_gt hm120))
        intro i
        fin_cases i
        · exact hx0
        · exact hx1
        · exact hx2
        · exact hx3
        · exact hx4
        · exact hx5
        · exact hx6
      · intro hall
        rw [hall 0, hall 1, hall 2, hall 3, hall 4, hall 5, hall 6]
        ring
  have hTachyon : ∀ lamH v : ℝ, lamH < 0 → 0 < v →
      dotProduct fhcRadialBasis5 ((fhcSo5HiggsHess lamH v).mulVec fhcRadialBasis5) < 0 := by
    intro lamH v hNeg hv
    have hEval : dotProduct fhcRadialBasis5 ((fhcSo5HiggsHess lamH v).mulVec fhcRadialBasis5) =
        (2 * lamH) * v ^ 2 := by
      simp [fhcSo5HiggsHess, fhcRadialBasis5, dotProduct, Matrix.mulVec]
    rw [hEval]
    exact mul_neg_of_neg_of_pos (by linarith) (sq_pos_of_ne_zero (ne_of_gt hv))
  exact ⟨hCount, hSo5, hCoupled, hBlock, hTachyon⟩


/-! ## Section 5: Sakharov Equilibrium / `CP`-Even No-Go & Complex Nelson-Barr Real Determinant -/

/-- Explicit real `3 × 3` down-quark block for the complex Nelson-Barr witness (`det = 7`). -/
def fhcNbWitMq : Matrix (Fin 3) (Fin 3) ℝ :=
  !![1, 1, 0;
     0, 2, 1;
     1, 0, 3]

/-- Explicit real `1 × 1` heavy vector-like quark mass block (`det = 1`). -/
def fhcNbWitMQ : Matrix (Fin 1) (Fin 1) ℝ :=
  !![1]

/-- Explicit complex `1 × 3` Nelson-Barr mixing row `B = [1, ω, i]` carrying non-removable CP phases. -/
noncomputable def fhcNbWitB : Matrix (Fin 1) (Fin 3) ℂ :=
  Matrix.of fun _ j =>
    match j.val with
    | 0 => 1
    | 1 => mlOmegaC
    | _ => Complex.I

/-- Headline 5 (Sakharov Equilibrium / `CP` / `B`-Conservation No-Go & Complex Nelson-Barr Theorem):
    (a) Exact Sakharov necessity:
        (1) General involution no-go: for any `C`/`CP` involution `ι` (`ι (ι i) = i`), any odd
            baryon charge `q (ι i) = -q i`, and any `CP`-even/equilibrium density `f (ι i) = f i`,
            `∑ i, q i * f i = 0`.
        (2) Symmetric-energy equilibrium no-go: for any odd sign `s(-E) = -s(E)` and even thermal
            occupation `f(-E) = f(E)`, `∑ i, (s(E_i) f(E_i) + s(-E_i) f(-E_i)) = 0`.
        (3) Baryon-conservation no-go: any charge-conserving transition `T` (`∑_i q_i T_{ij} = q_j`)
            maps any `B = 0` initial state to `B = 0`.
    (b) Exact arbitrary-dimension `(n, q)` complex Nelson-Barr theorem:
        for EVERY real `M_q ∈ M_n(ℝ)`, EVERY real `M_Q ∈ M_q(ℝ)`, and EVERY complex mixing block
        `B ∈ M_{q×n}(ℂ)`, `M_d = fromBlocks M_q 0 B M_Q` satisfies
        `det M_d = (M_q.det * M_Q.det : ℂ)` (`(det M_d).im = 0`, and `0 < (det M_d).re` whenever
        `0 < M_q.det * M_Q.det`, i.e., `θ̄_tree = arg det M_d = 0` identically), together with an
        explicit `4 × 4` complex witness giving `det M_d = 7` (`θ̄_tree = 0`) AND strictly nonzero
        imaginary CP-violating Hermitian entries in `Bᴴ * B`! -/
theorem thm_fhc_sakharov_equilibrium_and_nb_theta :
    ((∀ (n : ℕ) (ι : Fin n → Fin n) (q f : Fin n → ℝ),
        (∀ i, ι (ι i) = i) →
        (∀ i, q (ι i) = -q i) →
        (∀ i, f (ι i) = f i) →
        (∑ i : Fin n, q i * f i) = 0) ∧
     (∀ (n : ℕ) (E : Fin n → ℝ) (s f : ℝ → ℝ),
        (∀ x, s (-x) = -s x) →
        (∀ x, f (-x) = f x) →
        (∑ i : Fin n, (s (E i) * f (E i) + s (-(E i)) * f (-(E i)))) = 0) ∧
     (∀ (n : ℕ) (q p : Fin n → ℝ) (T : Matrix (Fin n) (Fin n) ℝ),
        (∀ j : Fin n, ∑ i : Fin n, q i * T i j = q j) →
        (∑ i : Fin n, q i * p i) = 0 →
        (∑ i : Fin n, q i * (T.mulVec p) i) = 0)) ∧
    ((∀ (n q : ℕ) (Mq : Matrix (Fin n) (Fin n) ℝ) (MQ : Matrix (Fin q) (Fin q) ℝ)
        (B : Matrix (Fin q) (Fin n) ℂ),
        let Md : Matrix (Fin n ⊕ Fin q) (Fin n ⊕ Fin q) ℂ :=
          Matrix.fromBlocks (Complex.ofRealHom.mapMatrix Mq) 0 B (Complex.ofRealHom.mapMatrix MQ)
        Md.det = ((Mq.det * MQ.det : ℝ) : ℂ) ∧
        (Md.det).re = Mq.det * MQ.det ∧
        (Md.det).im = 0 ∧
        (0 < Mq.det * MQ.det → 0 < (Md.det).re ∧ (Md.det).im = 0)) ∧
     (let MdWit :=
        Matrix.fromBlocks (Complex.ofRealHom.mapMatrix fhcNbWitMq) 0
          fhcNbWitB (Complex.ofRealHom.mapMatrix fhcNbWitMQ)
      MdWit.det = (7 : ℂ) ∧
      (MdWit.det).re = 7 ∧
      (MdWit.det).im = 0 ∧
      ((fhcNbWitBᴴ * fhcNbWitB) 0 2).im = 1 ∧
      ((fhcNbWitBᴴ * fhcNbWitB) 0 2).im ≠ 0 ∧
      ((fhcNbWitBᴴ * fhcNbWitB) 0 1).im = Real.sqrt 3 / 2 ∧
      ((fhcNbWitBᴴ * fhcNbWitB) 0 1).im ≠ 0)) := by
  have hSakInv : ∀ (n : ℕ) (ι : Fin n → Fin n) (q f : Fin n → ℝ),
      (∀ i, ι (ι i) = i) →
      (∀ i, q (ι i) = -q i) →
      (∀ i, f (ι i) = f i) →
      (∑ i : Fin n, q i * f i) = 0 := by
    intro n ι q f hInvol hq hf
    let e : Fin n ≃ Fin n := ⟨ι, ι, hInvol, hInvol⟩
    have hSwap : (∑ i : Fin n, q (e i) * f (e i)) = ∑ i : Fin n, q i * f i :=
      Equiv.sum_comp e (fun i => q i * f i)
    have hNeg : (∑ i : Fin n, q (e i) * f (e i)) = -(∑ i : Fin n, q i * f i) := by
      calc (∑ i : Fin n, q (e i) * f (e i))
          = ∑ i : Fin n, -(q i * f i) := by
              refine Finset.sum_congr rfl fun i _ => ?_
              change q (ι i) * f (ι i) = -(q i * f i)
              rw [hq i, hf i]
              ring
        _ = -(∑ i : Fin n, q i * f i) := by rw [Finset.sum_neg_distrib]
    linarith
  have hSakPair : ∀ (n : ℕ) (E : Fin n → ℝ) (s f : ℝ → ℝ),
      (∀ x, s (-x) = -s x) →
      (∀ x, f (-x) = f x) →
      (∑ i : Fin n, (s (E i) * f (E i) + s (-(E i)) * f (-(E i)))) = 0 := by
    intro n E s f hs hf
    refine Finset.sum_eq_zero fun i _ => ?_
    rw [hs (E i), hf (E i)]
    ring
  have hSakCons : ∀ (n : ℕ) (q p : Fin n → ℝ) (T : Matrix (Fin n) (Fin n) ℝ),
      (∀ j : Fin n, ∑ i : Fin n, q i * T i j = q j) →
      (∑ i : Fin n, q i * p i) = 0 →
      (∑ i : Fin n, q i * (T.mulVec p) i) = 0 := by
    intro n q p T hCons hInit
    calc (∑ i : Fin n, q i * (T.mulVec p) i)
        = ∑ i : Fin n, ∑ j : Fin n, q i * (T i j * p j) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            simp only [Matrix.mulVec, dotProduct, Finset.mul_sum]
      _ = ∑ j : Fin n, ∑ i : Fin n, q i * (T i j * p j) := Finset.sum_comm
      _ = ∑ j : Fin n, (∑ i : Fin n, q i * T i j) * p j := by
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl fun i _ => by ring
      _ = ∑ j : Fin n, q j * p j := by
            refine Finset.sum_congr rfl fun j _ => by rw [hCons j]
      _ = 0 := hInit
  have hNbGen : ∀ (n q : ℕ) (Mq : Matrix (Fin n) (Fin n) ℝ) (MQ : Matrix (Fin q) (Fin q) ℝ)
      (B : Matrix (Fin q) (Fin n) ℂ),
      let Md : Matrix (Fin n ⊕ Fin q) (Fin n ⊕ Fin q) ℂ :=
        Matrix.fromBlocks (Complex.ofRealHom.mapMatrix Mq) 0 B (Complex.ofRealHom.mapMatrix MQ)
      Md.det = ((Mq.det * MQ.det : ℝ) : ℂ) ∧
      (Md.det).re = Mq.det * MQ.det ∧
      (Md.det).im = 0 ∧
      (0 < Mq.det * MQ.det → 0 < (Md.det).re ∧ (Md.det).im = 0) := by
    intro n q Mq MQ B Md
    have hDet : Md.det = ((Mq.det * MQ.det : ℝ) : ℂ) := by
      simp only [Md]
      rw [Matrix.det_fromBlocks_zero₁₂, ← Complex.ofRealHom.map_det Mq,
        ← Complex.ofRealHom.map_det MQ, ← map_mul, Complex.ofRealHom_eq_coe]
    have hRe : (Md.det).re = Mq.det * MQ.det := by
      rw [hDet, Complex.ofReal_re]
    have hIm : (Md.det).im = 0 := by
      rw [hDet, Complex.ofReal_im]
    exact ⟨hDet, hRe, hIm, fun hPos => ⟨by rw [hRe]; exact hPos, hIm⟩⟩
  have hNbWit :
      let MdWit :=
        Matrix.fromBlocks (Complex.ofRealHom.mapMatrix fhcNbWitMq) 0
          fhcNbWitB (Complex.ofRealHom.mapMatrix fhcNbWitMQ)
      MdWit.det = (7 : ℂ) ∧
      (MdWit.det).re = 7 ∧
      (MdWit.det).im = 0 ∧
      ((fhcNbWitBᴴ * fhcNbWitB) 0 2).im = 1 ∧
      ((fhcNbWitBᴴ * fhcNbWitB) 0 2).im ≠ 0 ∧
      ((fhcNbWitBᴴ * fhcNbWitB) 0 1).im = Real.sqrt 3 / 2 ∧
      ((fhcNbWitBᴴ * fhcNbWitB) 0 1).im ≠ 0 := by
    intro MdWit
    have hMqDet : fhcNbWitMq.det = 7 := by
      simp [fhcNbWitMq, Matrix.det_fin_three]
      norm_num
    have hMQDet : fhcNbWitMQ.det = 1 := by
      rw [fhcNbWitMQ, Matrix.det_fin_one_of]
    have hGen := hNbGen 3 1 fhcNbWitMq fhcNbWitMQ fhcNbWitB
    have hDet7 : MdWit.det = (7 : ℂ) := by
      have h1 : MdWit.det = ((fhcNbWitMq.det * fhcNbWitMQ.det : ℝ) : ℂ) := hGen.1
      rw [h1, hMqDet, hMQDet]
      norm_num
    have hIm02 : ((fhcNbWitBᴴ * fhcNbWitB) 0 2).im = 1 := by
      simp [fhcNbWitB, Matrix.mul_apply, Matrix.conjTranspose_apply]
    have hIm01 : ((fhcNbWitBᴴ * fhcNbWitB) 0 1).im = Real.sqrt 3 / 2 := by
      simp [fhcNbWitB, mlOmegaC, Matrix.mul_apply, Matrix.conjTranspose_apply]
    have hSq3Ne : Real.sqrt 3 / 2 ≠ 0 :=
      ne_of_gt (div_pos (Real.sqrt_pos.mpr (by norm_num)) (by norm_num))
    exact ⟨hDet7, by rw [hDet7]; simp, by rw [hDet7]; simp,
      hIm02, by rw [hIm02]; norm_num, hIm01, by rw [hIm01]; exact hSq3Ne⟩
  exact ⟨⟨hSakInv, hSakPair, hSakCons⟩, ⟨hNbGen, hNbWit⟩⟩


/-! ## Section 6: `Q_8 < 2T` Spinor `2π` Rotation, CKR 3D Fermionic Exchange & Bare-Qutrit No-Go -/

/-- Exact integer `π`-rotation spinor generator `J_2 = [[0, -1], [1, 0]] ∈ SL(2, ℤ)` (`Q_8 < 2T`):
    its square `J_2^2 = -I_2` realizes the `2π` spinor sign `-1`, and `J_2^4 = +I_2`. -/
def fhcSpinJ2 : Matrix (Fin 2) (Fin 2) ℤ :=
  !![0, -1;
     1,  0]

/-- Exact 2-particle exchange operator `U_ex` (`SWAP`) on 2 binary sites (`Fin 4`). -/
def fhcSwap4 : Matrix (Fin 4) (Fin 4) ℤ :=
  !![1, 0, 0, 0;
     0, 0, 1, 0;
     0, 1, 0, 0;
     0, 0, 0, 1]

/-- Exact antisymmetric 2-fermion state `|ψ_asym⟩ = |01⟩ - |10⟩`. -/
def fhcPsiAsym : Fin 4 → ℤ := ![0, 1, -1, 0]

/-- Exact symmetric 2-boson state `|ψ_sym⟩ = |01⟩ + |10⟩`. -/
def fhcPsiSym : Fin 4 → ℤ := ![0, 1, 1, 0]

/-- Exact 2-qutrit swap operator `SWAP_3` on `ℤ^3 ⊗ ℤ^3 ≅ ℤ^9`. -/
def fhcSwapQutrit : Matrix (Fin 9) (Fin 9) ℤ :=
  Matrix.of fun i j => if i.val / 3 = j.val % 3 ∧ i.val % 3 = j.val / 3 then 1 else 0

/-- Headline 6 (Dynamical Spin-Statistics Bridge: `Q_8 < 2T` Spinors, CKR 3D Exchange & Qutrit No-Go):
    1. Exact `Q_8 < 2T = SL(2, 3)` spinor `2π` rotation over `ℤ`:
       `J_2^2 = -I_2`, `J_2^4 = +I_2`, `J_2ᵀ J_2 = I_2`, `det J_2 = 1`.
    2. Direct bridge to faithful `2T = SL(2, 3)` representations in `Vibe.StandardModelMathlib`:
       every order-4 quaternion generator `q ∈ {I_Q, J_Q, K_Q}` (`indices 2, 4, 6`) satisfies
       `mlRep2 q * mlRep2 q = -1` (spinor `2π` sign `-1`) while `mlRep3 q * mlRep3 q = +1`
       (`SO(3)` vector `2π` sign `+1`).
    3. Exact 2-particle exchange involution: `U_ex^2 = +I`, `U_ex |ψ_asym⟩ = -|ψ_asym⟩` (`-1`),
       contrasted with symmetric bosonic `U_ex |ψ_sym⟩ = +|ψ_sym⟩` (`+1`).
    4. Direct bridge to 3D `{4,3,4}` Chen-Kapustin-Radicevic bosonization in `Vibe.StandardModelCore`:
       Levin-Wen fermionic `-I` vs bosonic `+I`, 6-step dynamical-phase-cancelled physical exchange
       `E_ex |1, 1, 0⟩ = -|1, 1, 0⟩`, and all 27 3D cube Bianchi identities `∏_{p ∈ ∂c} G_p = +I`.
    5. Sharp bare-qutrit negative control (`WP-1` dynamical lock boundary):
       `SWAP_3^2 = I_9`, `Tr(SWAP_3) = 3`, all 3 diagonal qutrit pairs `|a, a⟩` have `+1` exchange
       eigenvalue, and odd `3^k` forbids full-space anticommuting Clifford involutions `{X, Z} = 0`
       on `k` pure ternary qutrits for ALL `k : ℕ`. -/
theorem thm_fhc_dynamical_spin_statistics_wp1_bridge :
    (fhcSpinJ2 * fhcSpinJ2 = -(1 : Matrix (Fin 2) (Fin 2) ℤ) ∧
      (fhcSpinJ2 * fhcSpinJ2) * (fhcSpinJ2 * fhcSpinJ2) = 1 ∧
      fhcSpinJ2ᵀ * fhcSpinJ2 = 1 ∧
      fhcSpinJ2.det = 1) ∧
    (mlRep2 ⟨2, by decide⟩ * mlRep2 ⟨2, by decide⟩ = -1 ∧
      mlRep2 ⟨4, by decide⟩ * mlRep2 ⟨4, by decide⟩ = -1 ∧
      mlRep2 ⟨6, by decide⟩ * mlRep2 ⟨6, by decide⟩ = -1 ∧
      mlRep3 ⟨2, by decide⟩ * mlRep3 ⟨2, by decide⟩ = 1 ∧
      mlRep3 ⟨4, by decide⟩ * mlRep3 ⟨4, by decide⟩ = 1 ∧
      mlRep3 ⟨6, by decide⟩ * mlRep3 ⟨6, by decide⟩ = 1) ∧
    (fhcSwap4 * fhcSwap4 = 1 ∧
      fhcSwap4.mulVec fhcPsiAsym = -fhcPsiAsym ∧
      fhcSwap4.mulVec fhcPsiSym = fhcPsiSym) ∧
    (smLevinWen smTJunS1 smTJunS2 smTJunS3 = smPauli3NegId ∧
      smLevinWen smTJunB1 smTJunB2 smTJunB3 = smPauli3Id ∧
      (∀ i : Fin 8,
        smExchange6 smTJunS1 smTJunS2 smTJunS3 (smBasis8 ⟨3, by decide⟩) i =
          smVec8Neg (smBasis8 ⟨3, by decide⟩) i) ∧
      (∀ c : SMVert3, smCkrCubeBianchi c = smPauli81Id)) ∧
    (fhcSwapQutrit * fhcSwapQutrit = 1 ∧
      Matrix.trace fhcSwapQutrit = 3 ∧
      (∀ a : Fin 3,
        let idx : Fin 9 := ⟨3 * a.val + a.val, by omega⟩
        let e : Fin 9 → ℤ := fun i => if i = idx then 1 else 0
        fhcSwapQutrit.mulVec e = e) ∧
      (∀ k : ℕ, Odd (3 ^ k) ∧
        ∀ X Z : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ,
          X * X = 1 → Z * Z = 1 → X * Z + Z * X = 0 → False)) := by
  have hJ2 :
      fhcSpinJ2 * fhcSpinJ2 = -(1 : Matrix (Fin 2) (Fin 2) ℤ) ∧
      (fhcSpinJ2 * fhcSpinJ2) * (fhcSpinJ2 * fhcSpinJ2) = 1 ∧
      fhcSpinJ2ᵀ * fhcSpinJ2 = 1 ∧
      fhcSpinJ2.det = 1 := by
    refine ⟨by decide, by decide, by decide, ?_⟩
    rw [Matrix.det_fin_two]
    decide
  have h2TRep := thm_ml_sl23_explicit_reps_and_character_table
  have hRep2Mul : ∀ g h : Fin 24, mlRep2 (mlSL23Mul g h) = mlRep2 g * mlRep2 h :=
    h2TRep.2.2.1.2.2.2.2.1.2.1
  have hRep3Mul : ∀ g h : Fin 24, mlRep3 (mlSL23Mul g h) = mlRep3 g * mlRep3 h :=
    h2TRep.2.2.1.2.2.2.1.2
  have hRep2Neg1 : mlRep2 ⟨1, by decide⟩ = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [mlRep2, mlRep2Int, mlGaussC]
  have hRep3Int1 : mlRep3Int ⟨1, by decide⟩ = 1 := by decide
  have hRep3Neg1 : mlRep3 ⟨1, by decide⟩ = (1 : Matrix (Fin 3) (Fin 3) ℂ) := by
    rw [mlRep3, hRep3Int1]
    ext i j
    fin_cases i <;> fin_cases j <;> simp
  have hMul22 : mlSL23Mul ⟨2, by decide⟩ ⟨2, by decide⟩ = ⟨1, by decide⟩ := by decide
  have hMul44 : mlSL23Mul ⟨4, by decide⟩ ⟨4, by decide⟩ = ⟨1, by decide⟩ := by decide
  have hMul66 : mlSL23Mul ⟨6, by decide⟩ ⟨6, by decide⟩ = ⟨1, by decide⟩ := by decide
  have h2T :
      mlRep2 ⟨2, by decide⟩ * mlRep2 ⟨2, by decide⟩ = -1 ∧
      mlRep2 ⟨4, by decide⟩ * mlRep2 ⟨4, by decide⟩ = -1 ∧
      mlRep2 ⟨6, by decide⟩ * mlRep2 ⟨6, by decide⟩ = -1 ∧
      mlRep3 ⟨2, by decide⟩ * mlRep3 ⟨2, by decide⟩ = 1 ∧
      mlRep3 ⟨4, by decide⟩ * mlRep3 ⟨4, by decide⟩ = 1 ∧
      mlRep3 ⟨6, by decide⟩ * mlRep3 ⟨6, by decide⟩ = 1 := by
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · rw [← hRep2Mul, hMul22, hRep2Neg1]
    · rw [← hRep2Mul, hMul44, hRep2Neg1]
    · rw [← hRep2Mul, hMul66, hRep2Neg1]
    · rw [← hRep3Mul, hMul22, hRep3Neg1]
    · rw [← hRep3Mul, hMul44, hRep3Neg1]
    · rw [← hRep3Mul, hMul66, hRep3Neg1]
  have hSwap :
      fhcSwap4 * fhcSwap4 = 1 ∧
      fhcSwap4.mulVec fhcPsiAsym = -fhcPsiAsym ∧
      fhcSwap4.mulVec fhcPsiSym = fhcPsiSym := by
    refine ⟨by decide, ?_, ?_⟩
    · funext i
      fin_cases i <;> decide
    · funext i
      fin_cases i <;> decide
  have hCKRFull := thm_sm_ckr_3d_bosonization_and_fermion_exchange
  have hCKR :
      smLevinWen smTJunS1 smTJunS2 smTJunS3 = smPauli3NegId ∧
      smLevinWen smTJunB1 smTJunB2 smTJunB3 = smPauli3Id ∧
      (∀ i : Fin 8,
        smExchange6 smTJunS1 smTJunS2 smTJunS3 (smBasis8 ⟨3, by decide⟩) i =
          smVec8Neg (smBasis8 ⟨3, by decide⟩) i) ∧
      (∀ c : SMVert3, smCkrCubeBianchi c = smPauli81Id) :=
    ⟨hCKRFull.1.1, hCKRFull.1.2, hCKRFull.2.1.1, hCKRFull.2.2.2.2.2.2.2⟩
  have hQutrit :
      fhcSwapQutrit * fhcSwapQutrit = 1 ∧
      Matrix.trace fhcSwapQutrit = 3 ∧
      (∀ a : Fin 3,
        let idx : Fin 9 := ⟨3 * a.val + a.val, by omega⟩
        let e : Fin 9 → ℤ := fun i => if i = idx then 1 else 0
        fhcSwapQutrit.mulVec e = e) ∧
      (∀ k : ℕ, Odd (3 ^ k) ∧
        ∀ X Z : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ,
          X * X = 1 → Z * Z = 1 → X * Z + Z * X = 0 → False) := by
    refine ⟨by decide, by decide, ?_, fun k => thm_ml_ternary_qutrit_power_odd k⟩
    intro a
    funext i
    fin_cases a <;> fin_cases i <;> decide
  exact ⟨hJ2, h2T, hSwap, hCKR, hQutrit⟩

end Vibe

end
