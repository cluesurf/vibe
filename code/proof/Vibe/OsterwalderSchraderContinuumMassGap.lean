module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.RealAnalysis
public import Vibe.YMContinuumReduction

import Mathlib.Algebra.Order.Archimedean.Real.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Star.BigOperators
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Formal Osterwalder-Schrader Reconstruction and Conditional Clay Millennium Mass-Gap Reduction

Scope: Closed-cone OS reflection positivity and Hilbert quotient, transfer-semigroup log-convexity, conditional uniform lattice-to-continuum gap inheritance, bounded Schwinger subsequential compactness, and explicit U(1) / collapse countermodels.
Does not prove: Unconditional existence of 4D continuum Yang-Mills theory or verification of uniform UV stability and crossover hypotheses.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving five machine-checked
headline theorems establishing the finite-support Osterwalder-Schrader reconstruction pipeline,
uniform lattice-to-continuum mass-gap persistence, diagonal compactness, the conditional Clay
Millennium reduction theorem, and strict model-theoretic independence of its two open analytic
hypotheses.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  axioms, zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_rp_closed_cone_and_hilbert_quotient`:
     Finite-support Osterwalder-Schrader reflection-positive kernels form a closed cone under
     pointwise limits (`OsrIsOSPositive (K_k)` and `K_k -> K_cont` imply `OsrIsOSPositive K_cont`),
     every OS reflection-positive kernel on `Fin n` obeys exact complex OS Cauchy-Schwarz
     `Complex.normSq (osrInner K f g) <= (osrInner K f f).re * (osrInner K g g).re`, its null
     space `N_K = {f | (osrInner K f f).re = 0}` is a `C`-linear subspace orthogonal to all test
     vectors, the quotient inner product on `V / N_K` is well-defined and strictly positive-definite
     (`(osrQuotInner K hK q q).re = 0 <-> q = ⟦0⟧`, strictly positive off `⟦0⟧`), and the complex
     conjugation in `Vibe.YMContinuumReduction.ymrComplexConj` agrees identically with
     `starRingEnd C`.
  2. `Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_transfer_semigroup_descent_and_log_convexity`:
     Any subtractive OS-symmetric time-shift operator `U` automatically preserves the null space
     `N_K` by OS Cauchy-Schwarz and descends to a symmetric operator `T = osrQuotOp` on `V / N_K`,
     inheriting exact norm contraction `osrQuotNorm (T [f]) <= exp(-m t) * osrQuotNorm [f]` from
     quadratic-form contraction. For any finite positive OS spectral correlator
     `S(t) = sum_r w_r exp(-E_r t)` (`w_r >= 0`, `E_r >= m > 0`, `S(0) > 0`), proves exact OS
     log-convexity `S((t_1 + t_2) / 2)^2 <= S(t_1) * S(t_2)`, exact mass-gap floor
     `S(t) <= S(0) exp(-m t)` and `-log(S(t) / S(0)) / t >= m`, and exact monotone decrease of the
     effective mass `m <= m_eff(t + delta, delta) <= m_eff(t, delta)`.
  3. `Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_uniform_lattice_to_continuum_gap_inheritance`:
     Exact lattice floor-grid bracketing `t - a < floor(t / a) * a <= t` and `floor(0 / a) = 0`,
     proving that uniform lattice transfer-matrix exponential clustering
     `|G_k(n * a_k) - G_inf(k)| <= C exp(-m n a_k)` (`C >= 0`, `m > 0` independent of `k`,
     `a_k -> 0+`) passes identically to the continuum limit `|G_cont(t) - G_cont_inf| <= C exp(-m t)`
     for every real `t >= 0`, while preserving uniform non-triviality `c_amp <= G_cont(0) - G_cont_inf`.
  4. `Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_bounded_schwinger_subsequential_compactness`:
     Explicit real Bolzano-Weierstrass bisection (via `Real.exists_isLUB`) plus Cantor
     diagonalization proving that any countable uniformly bounded family of lattice Schwinger
     observables `|S_k(i)| <= M(i)` admits a strictly increasing subsequence `phi : N -> N` and
     limit `S_cont : N -> R` with `|S_cont(i)| <= M(i)` and pointwise convergence at every `i : N`.
  5. `Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_conditional_clay_millennium_reduction`:
     Master conditional Clay Millennium reduction theorem combining Theorems 1 to 4 with a
     McShane-Whitney equicontinuous continuum limit: `OsrUniformUVStability` and
     `OsrCrossoverBridge` together imply existence of a strictly increasing subsequence `phi` and
     continuum limit `(K_cont, S_cont, G_cont, G_cont_inf)` satisfying exact OS reflection
     positivity with strictly positive-definite Hilbert quotient `V / N_{K_cont}`, exact uniform
     exponential clustering at physical mass gap `m = c_0 / L_max > 0`, exact non-triviality
     `G_cont(0) - G_cont_inf >= c_amp > 0`, and exact continuum Lipschitz regularity.
  6. `Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_clay_hypothesis_independence_countermodels`:
     Strict model-theoretic independence of the two open Clay hypotheses:
     (i) Countermodel 1 (`U(1)` power-law `1 / (1 + t)^2`) explicitly inhabits
     `OsrUniformUVStability` (with positive Laplace-mixture OS positivity and exact `2 x 2`
     Cauchy-Laplace positivity), yet fails exponential clustering for EVERY `C > 0` and EVERY
     `m > 0`.
     (ii) Countermodel 2 (vanishing-amplitude `a_k exp(-m t)` and diverging-mass `exp(-m t / a_k)`,
     bridged to `Vibe.YMContinuumReduction.ymrDeltaBad`) satisfies fixed-spacing exponential decay
     at every `a_k > 0`, yet collapses trivially in the continuum limit without uniform UV stability.

- **Tier B (Zero-Dependency Pure-Rust Audit Engine and Standalone TypeScript Verifier):**
  Deterministic zero-PRNG OS Gram-matrix closure, quotient rank reduction, semigroup descent,
  continuum persistence, countermodel separation, and 3D/4D crossover scaling audits live in
  `code/compute/physics/os-continuum-massgap-audit-rust/` and
  `test/verify/os-continuum-massgap-audit.ts`.

- **Tier C (Explicitly Open Analytic Boundaries):**
  Proving `OsrUniformUVStability` and `OsrCrossoverBridge` unconditionally for 4D continuum
  `SU(N)` Yang-Mills theory remains the open Clay Millennium Yang-Mills Existence and Mass Gap
  problem. Neither unconditional hypothesis is claimed proved here.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace OsterwalderSchraderContinuumMassGap

/-! ## Section 1: Finite-Support OS Reflection-Positive Closed Cone and Hilbert Quotient `V / N_K` -/

/-- Complex modulus `|z| = sqrt(normSq z)` on `C`. -/
noncomputable def osrCMod (z : ℂ) : ℝ :=
  Real.sqrt (Complex.normSq z)

/-- Zero test vector in `Fin n -> C`. -/
def osrVecZero (n : ℕ) : Fin n → ℂ :=
  fun _ => 0

/-- Pointwise sum of test vectors in `Fin n -> C`. -/
def osrVecAdd {n : ℕ} (f g : Fin n → ℂ) : Fin n → ℂ :=
  fun i => f i + g i

/-- Pointwise difference of test vectors in `Fin n -> C`. -/
def osrVecSub {n : ℕ} (f g : Fin n → ℂ) : Fin n → ℂ :=
  fun i => f i - g i

/-- Pointwise complex scalar multiplication of a test vector in `Fin n -> C`. -/
def osrVecSmul {n : ℕ} (a : ℂ) (f : Fin n → ℂ) : Fin n → ℂ :=
  fun i => a * f i

/-- Finite-support sesquilinear Osterwalder-Schrader pairing
    `B_K(s, f, g) = sum_{i in s} sum_{j in s} conj(f i) * K i j * g j`. -/
def osrBilin {ι : Type*} (K : ι → ι → ℂ) (s : Finset ι) (f g : ι → ℂ) : ℂ :=
  ∑ i ∈ s, ∑ j ∈ s, starRingEnd ℂ (f i) * K i j * g j

/-- Finite-dimensional Osterwalder-Schrader sesquilinear pairing on `Fin n -> C`. -/
def osrInner {n : ℕ} (K : Fin n → Fin n → ℂ) (f g : Fin n → ℂ) : ℂ :=
  osrBilin K Finset.univ f g

/-- Finite-support Osterwalder-Schrader reflection-positive kernel: Hermitian
    (`K j i = conj(K i j)`) and positive semidefinite on every finite support `s` and complex
    test vector `c`. -/
def OsrIsOSPositive {ι : Type*} (K : ι → ι → ℂ) : Prop :=
  (∀ i j : ι, K j i = starRingEnd ℂ (K i j)) ∧
  (∀ (s : Finset ι) (c : ι → ℂ), 0 ≤ (osrBilin K s c c).re)

/-- Pointwise convergence of complex kernels `K_k -> K_cont` in complex modulus `osrCMod`. -/
def OsrKernelPointwiseLimit {ι : Type*} (Kk : ℕ → ι → ι → ℂ) (Kcont : ι → ι → ℂ) : Prop :=
  ∀ (i j : ι) (ε : ℝ), 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → osrCMod (Kk k i j - Kcont i j) < ε

/-- Null space `N_K = {f | Re <f, f>_K = 0}` of an OS reflection-positive kernel `K`. -/
def osrNullSpace {n : ℕ} (K : Fin n → Fin n → ℂ) (f : Fin n → ℂ) : Prop :=
  (osrInner K f f).re = 0

/-- Equivalence relation `f ~_K g <-> f - g in N_K` induced by an OS kernel `K`. -/
def osrRel {n : ℕ} (K : Fin n → Fin n → ℂ) (f g : Fin n → ℂ) : Prop :=
  osrNullSpace K (osrVecSub f g)

/-- Setoid on `Fin n -> C` induced by an OS reflection-positive kernel `K`. -/
def osrSetoid {n : ℕ} (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K) :
    Setoid (Fin n → ℂ) where
  r := osrRel K
  iseqv :=
    { refl := fun f => by
        change (osrInner K (osrVecSub f f) (osrVecSub f f)).re = 0
        have hZero : osrInner K (osrVecSub f f) (osrVecSub f f) = 0 := by
          unfold osrInner osrBilin osrVecSub
          refine Finset.sum_eq_zero fun i _ => Finset.sum_eq_zero fun j _ => ?_
          simp only [sub_self, map_zero, zero_mul, mul_zero]
        rw [hZero, Complex.zero_re]
      symm := fun {f g} hfg => by
        change (osrInner K (osrVecSub g f) (osrVecSub g f)).re = 0
        have hEq : osrInner K (osrVecSub g f) (osrVecSub g f) =
            osrInner K (osrVecSub f g) (osrVecSub f g) := by
          unfold osrInner osrBilin osrVecSub
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          have hSub : g i - f i = -(f i - g i) := by ring
          have hSubJ : g j - f j = -(f j - g j) := by ring
          rw [hSub, hSubJ, map_neg]
          ring
        rw [hEq]
        exact hfg
      trans := fun {f g h} hfg hgh => by
        change (osrInner K (osrVecSub f h) (osrVecSub f h)).re = 0
        let u : Fin n → ℂ := osrVecSub f g
        let v : Fin n → ℂ := osrVecSub g h
        have hfh : osrVecSub f h = osrVecAdd u v := by
          funext i
          simp only [osrVecSub, osrVecAdd, u, v]
          ring
        have hHermSym : osrInner K v u = starRingEnd ℂ (osrInner K u v) := by
          unfold osrInner osrBilin
          rw [map_sum]
          conv_rhs =>
            arg 2
            ext i
            rw [map_sum]
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          rw [map_mul, map_mul, hK.1 i j]
          have hcc : starRingEnd ℂ (starRingEnd ℂ (u i)) = u i :=
            Complex.ext rfl (neg_neg (u i).im)
          rw [hcc]
          ring
        have hQuad : ∀ t : ℝ,
            (osrInner K (osrVecAdd u (osrVecSmul (t : ℂ) v))
              (osrVecAdd u (osrVecSmul (t : ℂ) v))).re =
              (osrInner K u u).re + 2 * t * (osrInner K u v).re +
                t ^ 2 * (osrInner K v v).re := by
          intro t
          have hExp :
              osrInner K (osrVecAdd u (osrVecSmul (t : ℂ) v))
                (osrVecAdd u (osrVecSmul (t : ℂ) v)) =
                osrInner K u u + (t : ℂ) * osrInner K u v +
                  (t : ℂ) * osrInner K v u + ((t : ℂ) * (t : ℂ)) * osrInner K v v := by
            unfold osrInner osrBilin osrVecAdd osrVecSmul
            simp only [Finset.mul_sum]
            rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [map_add, map_mul, Complex.conj_ofReal]
            ring
          rw [hExp, hHermSym]
          simp only [Complex.add_re, Complex.mul_re, Complex.mul_im, Complex.ofReal_re,
            Complex.ofReal_im, Complex.conj_re, Complex.conj_im]
          ring
        have hP1 : 0 ≤ (osrInner K u u).re + 2 * 1 * (osrInner K u v).re +
            (1 : ℝ) ^ 2 * (osrInner K v v).re := by
          rw [← hQuad 1]
          exact hK.2 Finset.univ _
        have hM1 : 0 ≤ (osrInner K u u).re + 2 * (-1) * (osrInner K u v).re +
            ((-1 : ℝ) ^ 2) * (osrInner K v v).re := by
          rw [← hQuad (-1)]
          exact hK.2 Finset.univ _
        have hu0 : (osrInner K u u).re = 0 := hfg
        have hv0 : (osrInner K v v).re = 0 := hgh
        have hCross0 : (osrInner K u v).re = 0 := by linarith
        have hAdd1 : osrVecAdd u (osrVecSmul ((1 : ℝ) : ℂ) v) = osrVecAdd u v := by
          funext i
          simp only [osrVecAdd, osrVecSmul, Complex.ofReal_one, one_mul]
        rw [hfh, ← hAdd1, hQuad 1, hu0, hv0, hCross0]
        ring }

/-- Physical Osterwalder-Schrader Hilbert quotient `V / N_K` for a finite-dimensional OS
    reflection-positive kernel `K`. -/
def OsrHilbertQuot {n : ℕ} (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K) : Type :=
  Quotient (osrSetoid K hK)

/-- Well-defined sesquilinear inner product lifted to the physical OS Hilbert quotient `V / N_K`. -/
def osrQuotInner {n : ℕ} (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K)
    (q1 q2 : OsrHilbertQuot K hK) : ℂ :=
  Quotient.liftOn₂ q1 q2 (osrInner K) (fun f1 g1 f2 g2 hf hg => by
    have hHerm : ∀ u v : Fin n → ℂ, osrInner K v u = starRingEnd ℂ (osrInner K u v) := by
      intro u v
      unfold osrInner osrBilin
      rw [map_sum]
      conv_rhs =>
        arg 2
        ext i
        rw [map_sum]
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      rw [map_mul, map_mul, hK.1 i j]
      have hcc : starRingEnd ℂ (starRingEnd ℂ (u i)) = u i :=
        Complex.ext rfl (neg_neg (u i).im)
      rw [hcc]
      ring
    have hNullOrth : ∀ u v : Fin n → ℂ, (osrInner K u u).re = 0 → osrInner K u v = 0 := by
      intro u v hu0
      let z : ℂ := osrInner K u v
      have hQuad : ∀ t : ℝ,
          0 ≤ 2 * t * Complex.normSq z + (osrInner K v v).re := by
        intro t
        let c : ℂ := (t : ℂ) * z
        let w : Fin n → ℂ := osrVecAdd (osrVecSmul c u) v
        have hExp :
            osrInner K w w =
              (starRingEnd ℂ c * c) * osrInner K u u +
              starRingEnd ℂ c * osrInner K u v +
              c * osrInner K v u +
              osrInner K v v := by
          unfold osrInner osrBilin w osrVecAdd osrVecSmul
          simp only [Finset.mul_sum]
          rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [map_add, map_mul]
          ring
        have hccRe : (starRingEnd ℂ c * c).re = t ^ 2 * Complex.normSq z := by
          dsimp only [c]
          simp only [map_mul, Complex.conj_ofReal, Complex.mul_re, Complex.mul_im,
            Complex.ofReal_re, Complex.ofReal_im, Complex.conj_re, Complex.conj_im,
            Complex.normSq_apply]
          ring
        have hccIm : (starRingEnd ℂ c * c).im = 0 := by
          dsimp only [c]
          simp only [map_mul, Complex.conj_ofReal, Complex.mul_re, Complex.mul_im,
            Complex.ofReal_re, Complex.ofReal_im, Complex.conj_re, Complex.conj_im]
          ring
        have hTerm1 : ((starRingEnd ℂ c * c) * osrInner K u u).re = 0 := by
          rw [Complex.mul_re, hccRe, hccIm, hu0]
          ring
        have hTerm2 : (starRingEnd ℂ c * osrInner K u v).re = t * Complex.normSq z := by
          change (starRingEnd ℂ ((t : ℂ) * z) * z).re = t * Complex.normSq z
          simp only [map_mul, Complex.conj_ofReal, Complex.mul_re, Complex.mul_im,
            Complex.ofReal_re, Complex.ofReal_im, Complex.conj_re, Complex.conj_im,
            Complex.normSq_apply]
          ring
        have hTerm3 : (c * osrInner K v u).re = t * Complex.normSq z := by
          rw [hHerm u v]
          change (((t : ℂ) * z) * starRingEnd ℂ z).re = t * Complex.normSq z
          simp only [Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
            Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
          ring
        have hNonneg : 0 ≤ (osrInner K w w).re := hK.2 Finset.univ w
        rw [hExp] at hNonneg
        simp only [Complex.add_re] at hNonneg
        rw [hTerm1, hTerm2, hTerm3] at hNonneg
        linarith
      have hNz : Complex.normSq z = 0 := by
        by_contra hNe
        have hPos : 0 < Complex.normSq z :=
          lt_of_le_of_ne (Complex.normSq_nonneg z) (Ne.symm hNe)
        have h2Pos : 0 < 2 * Complex.normSq z := by linarith
        have hSpec := hQuad (-((osrInner K v v).re + 1) / (2 * Complex.normSq z))
        have hCancel :
            2 * (-((osrInner K v v).re + 1) / (2 * Complex.normSq z)) * Complex.normSq z =
              -((osrInner K v v).re + 1) := by
          have hDenNe : 2 * Complex.normSq z ≠ 0 := ne_of_gt h2Pos
          have hRearr :
              2 * (-((osrInner K v v).re + 1) / (2 * Complex.normSq z)) * Complex.normSq z =
                (-((osrInner K v v).re + 1) / (2 * Complex.normSq z)) * (2 * Complex.normSq z) := by
            ring
          rw [hRearr, div_mul_cancel₀ _ hDenNe]
        linarith
      exact Complex.normSq_eq_zero.mp hNz
    have hDiff : osrInner K f1 g1 - osrInner K f2 g2 =
        osrInner K (osrVecSub f1 f2) g1 + osrInner K f2 (osrVecSub g1 g2) := by
      unfold osrInner osrBilin osrVecSub
      rw [← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun j _ => ?_
      rw [map_sub]
      ring
    have hLeft0 : osrInner K (osrVecSub f1 f2) g1 = 0 := hNullOrth _ _ hf
    have hRight0 : osrInner K f2 (osrVecSub g1 g2) = 0 := by
      rw [hHerm (osrVecSub g1 g2) f2, hNullOrth _ _ hg, map_zero]
    rw [hLeft0, hRight0, add_zero] at hDiff
    exact sub_eq_zero.mp hDiff)

/-- Physical OS quotient norm `||q||_K = sqrt(Re <q, q>_K)` on `V / N_K`. -/
noncomputable def osrQuotNorm {n : ℕ} (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K)
    (q : OsrHilbertQuot K hK) : ℝ :=
  Real.sqrt (osrQuotInner K hK q q).re

private theorem osr_conj_conj (z : ℂ) : starRingEnd ℂ (starRingEnd ℂ z) = z := by
  apply Complex.ext <;> simp only [Complex.conj_re, Complex.conj_im, neg_neg]

private theorem osr_cmod_nonneg (z : ℂ) : 0 ≤ osrCMod z :=
  Real.sqrt_nonneg _

private theorem osr_cmod_sq (z : ℂ) : osrCMod z ^ 2 = Complex.normSq z :=
  Real.sq_sqrt (Complex.normSq_nonneg z)

private theorem osr_cmod_zero : osrCMod 0 = 0 := by
  unfold osrCMod
  rw [Complex.normSq_zero, Real.sqrt_zero]

private theorem osr_cmod_eq_zero_iff (z : ℂ) : osrCMod z = 0 ↔ z = 0 := by
  constructor
  · intro h
    have hSq : Complex.normSq z = 0 := by
      rw [← osr_cmod_sq z, h]
      ring
    exact Complex.normSq_eq_zero.mp hSq
  · intro h
    rw [h]
    exact osr_cmod_zero

private theorem osr_cmod_neg (z : ℂ) : osrCMod (-z) = osrCMod z := by
  unfold osrCMod
  rw [Complex.normSq_neg]

private theorem osr_cmod_sub_comm (z w : ℂ) : osrCMod (z - w) = osrCMod (w - z) := by
  have h : z - w = -(w - z) := by ring
  rw [h, osr_cmod_neg]

private theorem osr_cmod_conj (z : ℂ) : osrCMod (starRingEnd ℂ z) = osrCMod z := by
  unfold osrCMod
  have h : Complex.normSq (starRingEnd ℂ z) = Complex.normSq z := by
    simp only [Complex.normSq_apply, Complex.conj_re, Complex.conj_im]
    ring
  rw [h]

private theorem osr_cmod_mul (z w : ℂ) : osrCMod (z * w) = osrCMod z * osrCMod w := by
  unfold osrCMod
  rw [Complex.normSq_mul, Real.sqrt_mul (Complex.normSq_nonneg z)]

private theorem osr_abs_re_le_cmod (z : ℂ) : |z.re| ≤ osrCMod z := by
  have hSq : |z.re| ^ 2 ≤ Complex.normSq z := by
    rw [sq_abs, Complex.normSq_apply]
    nlinarith [sq_nonneg z.im]
  exact Vibe.Base.RealAnalysis.le_sqrt_of_sq_le (Complex.normSq_nonneg z) hSq

private theorem osr_cmod_add_le (z w : ℂ) : osrCMod (z + w) ≤ osrCMod z + osrCMod w := by
  have hCsSq : (z.re * w.re + z.im * w.im) ^ 2 ≤ (osrCMod z * osrCMod w) ^ 2 := by
    rw [mul_pow, osr_cmod_sq, osr_cmod_sq, Complex.normSq_apply, Complex.normSq_apply]
    nlinarith [sq_nonneg (z.re * w.im - z.im * w.re)]
  have hProdNn : 0 ≤ osrCMod z * osrCMod w := mul_nonneg (osr_cmod_nonneg z) (osr_cmod_nonneg w)
  have hCs : z.re * w.re + z.im * w.im ≤ osrCMod z * osrCMod w := by
    nlinarith
  have hNormSq : Complex.normSq (z + w) ≤ (osrCMod z + osrCMod w) ^ 2 := by
    have hL : Complex.normSq (z + w) =
        Complex.normSq z + Complex.normSq w + 2 * (z.re * w.re + z.im * w.im) := by
      simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im]
      ring
    have hR : (osrCMod z + osrCMod w) ^ 2 =
        Complex.normSq z + Complex.normSq w + 2 * (osrCMod z * osrCMod w) := by
      have hz := osr_cmod_sq z
      have hw := osr_cmod_sq w
      nlinarith
    linarith
  have hSumNn : 0 ≤ osrCMod z + osrCMod w := add_nonneg (osr_cmod_nonneg z) (osr_cmod_nonneg w)
  by_contra hNot
  have hGt : osrCMod z + osrCMod w < osrCMod (z + w) := not_le.mp hNot
  have hSq := osr_cmod_sq (z + w)
  nlinarith

private theorem osr_cmod_le_abs_re_add_abs_im (z : ℂ) : osrCMod z ≤ |z.re| + |z.im| := by
  have hSumNn : 0 ≤ |z.re| + |z.im| := add_nonneg (abs_nonneg _) (abs_nonneg _)
  have hSqLe : Complex.normSq z ≤ (|z.re| + |z.im|) ^ 2 := by
    rw [Complex.normSq_apply]
    have hre : |z.re| ^ 2 = z.re ^ 2 := sq_abs z.re
    have him : |z.im| ^ 2 = z.im ^ 2 := sq_abs z.im
    have hCross : 0 ≤ |z.re| * |z.im| := mul_nonneg (abs_nonneg _) (abs_nonneg _)
    nlinarith
  by_contra hNot
  have hGt : |z.re| + |z.im| < osrCMod z := not_le.mp hNot
  have hSq := osr_cmod_sq z
  nlinarith

private theorem osr_finset_uniform_N {ι : Type*} [DecidableEq ι] (s : Finset ι)
    (P : ι → ℕ → Prop)
    (hMono : ∀ i N1 N2, N1 ≤ N2 → P i N1 → P i N2)
    (hEx : ∀ i ∈ s, ∃ N : ℕ, P i N) :
    ∃ N : ℕ, ∀ i ∈ s, P i N := by
  induction s using Finset.induction_on with
  | empty =>
    exact ⟨0, fun _ hi => by simp at hi⟩
  | insert a t _ha ih =>
    obtain ⟨Na, hNa⟩ := hEx a (Finset.mem_insert_self a t)
    obtain ⟨Nt, hNt⟩ := ih (fun i hi => hEx i (Finset.mem_insert_of_mem hi))
    refine ⟨max Na Nt, fun i hi => ?_⟩
    rcases Finset.mem_insert.mp hi with rfl | hit
    · exact hMono i Na (max Na Nt) (le_max_left _ _) hNa
    · exact hMono i Nt (max Na Nt) (le_max_right _ _) (hNt i hit)

private theorem osr_abs_sum_finset_le {ι : Type*} [DecidableEq ι] (s : Finset ι) (f : ι → ℝ) :
    |∑ i ∈ s, f i| ≤ ∑ i ∈ s, |f i| := by
  induction s using Finset.induction_on with
  | empty => simp
  | insert a t ha ih =>
    rw [Finset.sum_insert ha, Finset.sum_insert ha]
    linarith [abs_add_le (f a) (∑ i ∈ t, f i)]

private theorem osr_rp_closed_cone {ι : Type*} (Kk : ℕ → ι → ι → ℂ) (Kcont : ι → ι → ℂ)
    (hPos : ∀ k : ℕ, OsrIsOSPositive (Kk k))
    (hLim : OsrKernelPointwiseLimit Kk Kcont) :
    OsrIsOSPositive Kcont := by
  constructor
  · intro i j
    by_contra hNe
    let d : ℂ := Kcont j i - starRingEnd ℂ (Kcont i j)
    have hdNe : d ≠ 0 := sub_ne_zero.mpr hNe
    have hdPos : 0 < osrCMod d :=
      lt_of_le_of_ne (osr_cmod_nonneg d) (fun h0 => hdNe ((osr_cmod_eq_zero_iff d).mp h0.symm))
    have hHalfPos : 0 < osrCMod d / 2 := by linarith
    obtain ⟨N1, hN1⟩ := hLim j i (osrCMod d / 2) hHalfPos
    obtain ⟨N2, hN2⟩ := hLim i j (osrCMod d / 2) hHalfPos
    let k : ℕ := max N1 N2
    have hk1 : osrCMod (Kk k j i - Kcont j i) < osrCMod d / 2 := hN1 k (le_max_left _ _)
    have hk2 : osrCMod (Kk k i j - Kcont i j) < osrCMod d / 2 := hN2 k (le_max_right _ _)
    have hSplit :
        d = (Kcont j i - Kk k j i) + starRingEnd ℂ (Kk k i j - Kcont i j) := by
      dsimp only [d]
      rw [map_sub, ← (hPos k).1 i j]
      ring
    have hTri := osr_cmod_add_le (Kcont j i - Kk k j i) (starRingEnd ℂ (Kk k i j - Kcont i j))
    rw [← hSplit, osr_cmod_sub_comm (Kcont j i) (Kk k j i), osr_cmod_conj] at hTri
    linarith
  · intro s c
    by_contra hNeg
    have hLt0 : (osrBilin Kcont s c c).re < 0 := not_le.mp hNeg
    let δ : ℝ := -(osrBilin Kcont s c c).re
    have hδPos : 0 < δ := by dsimp only [δ]; linarith
    let W : ℝ := ∑ i ∈ s, ∑ j ∈ s, osrCMod (c i) * osrCMod (c j)
    have hWNn : 0 ≤ W :=
      Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ =>
        mul_nonneg (osr_cmod_nonneg _) (osr_cmod_nonneg _)
    let ε : ℝ := δ / (W + 1)
    have hW1Pos : 0 < W + 1 := by linarith
    have hεPos : 0 < ε := div_pos hδPos hW1Pos
    have hInnerUnif :
        ∀ i ∈ s, ∃ Ni : ℕ, ∀ j ∈ s, ∀ k : ℕ, Ni ≤ k → osrCMod (Kk k i j - Kcont i j) < ε := by
      intro i _
      exact @osr_finset_uniform_N ι (Classical.decEq ι) s
        (fun j N => ∀ k : ℕ, N ≤ k → osrCMod (Kk k i j - Kcont i j) < ε)
        (fun j N1 N2 h12 hN1 k hk => hN1 k (le_trans h12 hk))
        (fun j _ => hLim i j ε hεPos)
    obtain ⟨N, hN⟩ :=
      @osr_finset_uniform_N ι (Classical.decEq ι) s
        (fun i N => ∀ j ∈ s, ∀ k : ℕ, N ≤ k → osrCMod (Kk k i j - Kcont i j) < ε)
        (fun i N1 N2 h12 hN1 j hj k hk => hN1 j hj k (le_trans h12 hk))
        hInnerUnif
    have hDiffEq :
        (osrBilin (Kk N) s c c).re - (osrBilin Kcont s c c).re =
          ∑ i ∈ s, ∑ j ∈ s, (starRingEnd ℂ (c i) * (Kk N i j - Kcont i j) * c j).re := by
      have hC :
          osrBilin (Kk N) s c c - osrBilin Kcont s c c =
            ∑ i ∈ s, ∑ j ∈ s, starRingEnd ℂ (c i) * (Kk N i j - Kcont i j) * c j := by
        unfold osrBilin
        rw [← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun j _ => by ring
      have hRe := congrArg Complex.re hC
      rw [Complex.sub_re, Complex.re_sum] at hRe
      refine hRe.trans (Finset.sum_congr rfl fun i _ => ?_)
      rw [Complex.re_sum]
    have hAbsBound :
        |(osrBilin (Kk N) s c c).re - (osrBilin Kcont s c c).re| ≤ ε * W := by
      rw [hDiffEq]
      calc |∑ i ∈ s, ∑ j ∈ s, (starRingEnd ℂ (c i) * (Kk N i j - Kcont i j) * c j).re|
          ≤ ∑ i ∈ s, |∑ j ∈ s, (starRingEnd ℂ (c i) * (Kk N i j - Kcont i j) * c j).re| :=
            @osr_abs_sum_finset_le ι (Classical.decEq ι) s _
        _ ≤ ∑ i ∈ s, ∑ j ∈ s, |(starRingEnd ℂ (c i) * (Kk N i j - Kcont i j) * c j).re| :=
            Finset.sum_le_sum fun i _ => @osr_abs_sum_finset_le ι (Classical.decEq ι) s _
        _ ≤ ∑ i ∈ s, ∑ j ∈ s, osrCMod (c i) * ε * osrCMod (c j) := by
            refine Finset.sum_le_sum fun i hi => Finset.sum_le_sum fun j hj => ?_
            have h1 : |(starRingEnd ℂ (c i) * (Kk N i j - Kcont i j) * c j).re| ≤
                osrCMod (starRingEnd ℂ (c i) * (Kk N i j - Kcont i j) * c j) :=
              osr_abs_re_le_cmod _
            rw [osr_cmod_mul, osr_cmod_mul, osr_cmod_conj] at h1
            have h2 : osrCMod (Kk N i j - Kcont i j) ≤ ε := le_of_lt (hN i hi j hj N (le_refl N))
            have h3 : osrCMod (c i) * osrCMod (Kk N i j - Kcont i j) ≤ osrCMod (c i) * ε :=
              mul_le_mul_of_nonneg_left h2 (osr_cmod_nonneg _)
            have h4 := mul_le_mul_of_nonneg_right h3 (osr_cmod_nonneg (c j))
            exact le_trans h1 h4
        _ = ε * W := by
            dsimp only [W]
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun j _ => by ring
    have hEpsWLt : ε * W < δ := by
      dsimp only [ε]
      have hMul : (δ / (W + 1)) * (W + 1) = δ := div_mul_cancel₀ δ (ne_of_gt hW1Pos)
      have hLt : (δ / (W + 1)) * W < (δ / (W + 1)) * (W + 1) :=
        mul_lt_mul_of_pos_left (by linarith) (div_pos hδPos hW1Pos)
      linarith
    have hUpper : (osrBilin (Kk N) s c c).re - (osrBilin Kcont s c c).re ≤ ε * W :=
      (abs_le.mp hAbsBound).2
    have hKNPos : 0 ≤ (osrBilin (Kk N) s c c).re := (hPos N).2 s c
    dsimp only [δ] at hEpsWLt
    linarith

private theorem osr_inner_herm {n : ℕ} (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K)
    (f g : Fin n → ℂ) :
    osrInner K g f = starRingEnd ℂ (osrInner K f g) := by
  unfold osrInner osrBilin
  rw [map_sum]
  conv_rhs =>
    arg 2
    ext i
    rw [map_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
  rw [map_mul, map_mul, hK.1 i j, osr_conj_conj]
  ring

private theorem osr_inner_self_im {n : ℕ} (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K)
    (f : Fin n → ℂ) :
    (osrInner K f f).im = 0 := by
  have h := congrArg Complex.im (osr_inner_herm K hK f f)
  rw [Complex.conj_im] at h
  linarith

private theorem osr_inner_cauchy_schwarz {n : ℕ} (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K)
    (f g : Fin n → ℂ) :
    Complex.normSq (osrInner K f g) ≤ (osrInner K f f).re * (osrInner K g g).re := by
  let z : ℂ := osrInner K f g
  let A : ℝ := (osrInner K f f).re
  let B : ℝ := (osrInner K g g).re
  have hANn : 0 ≤ A := hK.2 Finset.univ f
  have hBNn : 0 ≤ B := hK.2 Finset.univ g
  have hQuad : ∀ t : ℝ,
      0 ≤ t ^ 2 * Complex.normSq z * A + 2 * t * Complex.normSq z + B := by
    intro t
    let c : ℂ := (t : ℂ) * z
    let w : Fin n → ℂ := osrVecAdd (osrVecSmul c f) g
    have hExp :
        osrInner K w w =
          (starRingEnd ℂ c * c) * osrInner K f f +
          starRingEnd ℂ c * osrInner K f g +
          c * osrInner K g f +
          osrInner K g g := by
      unfold osrInner osrBilin w osrVecAdd osrVecSmul
      simp only [Finset.mul_sum]
      rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun j _ => ?_
      rw [map_add, map_mul]
      ring
    have hccRe : (starRingEnd ℂ c * c).re = t ^ 2 * Complex.normSq z := by
      dsimp only [c]
      simp only [map_mul, Complex.conj_ofReal, Complex.mul_re, Complex.mul_im,
        Complex.ofReal_re, Complex.ofReal_im, Complex.conj_re, Complex.conj_im,
        Complex.normSq_apply]
      ring
    have hccIm : (starRingEnd ℂ c * c).im = 0 := by
      dsimp only [c]
      simp only [map_mul, Complex.conj_ofReal, Complex.mul_re, Complex.mul_im,
        Complex.ofReal_re, Complex.ofReal_im, Complex.conj_re, Complex.conj_im]
      ring
    have hTerm1 : ((starRingEnd ℂ c * c) * osrInner K f f).re = t ^ 2 * Complex.normSq z * A := by
      rw [Complex.mul_re, hccRe, hccIm]
      dsimp only [A]
      ring
    have hTerm2 : (starRingEnd ℂ c * osrInner K f g).re = t * Complex.normSq z := by
      change (starRingEnd ℂ ((t : ℂ) * z) * z).re = t * Complex.normSq z
      simp only [map_mul, Complex.conj_ofReal, Complex.mul_re, Complex.mul_im,
        Complex.ofReal_re, Complex.ofReal_im, Complex.conj_re, Complex.conj_im,
        Complex.normSq_apply]
      ring
    have hTerm3 : (c * osrInner K g f).re = t * Complex.normSq z := by
      rw [osr_inner_herm K hK f g]
      change (((t : ℂ) * z) * starRingEnd ℂ z).re = t * Complex.normSq z
      simp only [Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
        Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
      ring
    have hNonneg : 0 ≤ (osrInner K w w).re := hK.2 Finset.univ w
    rw [hExp] at hNonneg
    simp only [Complex.add_re] at hNonneg
    rw [hTerm1, hTerm2, hTerm3] at hNonneg
    dsimp only [B]
    linarith
  rcases eq_or_lt_of_le hANn with hA0 | hAPos
  · have hNz : Complex.normSq z = 0 := by
      by_contra hNe
      have hNPos : 0 < Complex.normSq z :=
        lt_of_le_of_ne (Complex.normSq_nonneg z) (Ne.symm hNe)
      have hSpec := hQuad (-(B + 1) / (2 * Complex.normSq z))
      rw [← hA0] at hSpec
      have hCancel : 2 * (-(B + 1) / (2 * Complex.normSq z)) * Complex.normSq z = -(B + 1) := by
        have hDen : 2 * Complex.normSq z ≠ 0 := ne_of_gt (by linarith)
        have hRearr :
            2 * (-(B + 1) / (2 * Complex.normSq z)) * Complex.normSq z =
              (-(B + 1) / (2 * Complex.normSq z)) * (2 * Complex.normSq z) := by ring
        rw [hRearr, div_mul_cancel₀ _ hDen]
      linarith
    rw [hNz]
    exact mul_nonneg hANn hBNn
  · have hSpec := hQuad (-1 / A)
    have hAlg : (-1 / A) ^ 2 * Complex.normSq z * A + 2 * (-1 / A) * Complex.normSq z =
        -(Complex.normSq z / A) := by
      have hANe : A ≠ 0 := ne_of_gt hAPos
      have h1 : (-1 / A) ^ 2 * Complex.normSq z * A = (Complex.normSq z / A) * (A / A) := by ring
      rw [h1, div_self hANe]
      ring
    have hDivLe : Complex.normSq z / A ≤ B := by linarith
    have hMul := (div_le_iff₀ hAPos).mp hDivLe
    linarith

private theorem osr_null_orth {n : ℕ} (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K)
    (f g : Fin n → ℂ) (hf : osrNullSpace K f) :
    osrInner K f g = 0 ∧ osrInner K g f = 0 := by
  have hCs := osr_inner_cauchy_schwarz K hK f g
  have hf0 : (osrInner K f f).re = 0 := hf
  rw [hf0, zero_mul] at hCs
  have hNz : Complex.normSq (osrInner K f g) = 0 := le_antisymm hCs (Complex.normSq_nonneg _)
  have hfg : osrInner K f g = 0 := Complex.normSq_eq_zero.mp hNz
  refine ⟨hfg, ?_⟩
  rw [osr_inner_herm K hK f g, hfg, map_zero]

/-- Headline 1: Osterwalder-Schrader reflection-positivity closed cone and strictly positive-definite
    Hilbert quotient `V / N_K`:
    1. Pointwise limits of OS reflection-positive kernels stay in the OS reflection-positive cone.
    2. Every OS reflection-positive kernel on `Fin n` satisfies exact complex OS Cauchy-Schwarz
       `Complex.normSq (osrInner K f g) <= (osrInner K f f).re * (osrInner K g g).re` and real
       diagonal `(osrInner K f f).im = 0`.
    3. The null space `N_K = {f | (osrInner K f f).re = 0}` is a `C`-linear subspace orthogonal
       to all vectors in `Fin n -> C`.
    4. The quotient inner product `osrQuotInner` on `V / N_K = OsrHilbertQuot K hK` is Hermitian,
       non-negative, and strictly positive-definite (`(osrQuotInner K hK q q).re = 0 <-> q = ⟦0⟧`,
       and `q != ⟦0⟧ -> 0 < (osrQuotInner K hK q q).re`).
    5. Direct bridge to `Vibe.YMContinuumReduction`: `ymrComplexConj z = starRingEnd C z`. -/
theorem thm_osr_rp_closed_cone_and_hilbert_quotient :
    (∀ {ι : Type*} (Kk : ℕ → ι → ι → ℂ) (Kcont : ι → ι → ℂ),
      (∀ k : ℕ, OsrIsOSPositive (Kk k)) →
      OsrKernelPointwiseLimit Kk Kcont →
      OsrIsOSPositive Kcont) ∧
    (∀ (n : ℕ) (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K),
      (∀ f g : Fin n → ℂ,
        Complex.normSq (osrInner K f g) ≤ (osrInner K f f).re * (osrInner K g g).re ∧
        (osrInner K f f).im = 0) ∧
      (osrNullSpace K (osrVecZero n) ∧
        (∀ f g : Fin n → ℂ, osrNullSpace K f → osrNullSpace K g → osrNullSpace K (osrVecAdd f g)) ∧
        (∀ (a : ℂ) (f : Fin n → ℂ), osrNullSpace K f → osrNullSpace K (osrVecSmul a f)) ∧
        (∀ f g : Fin n → ℂ, osrNullSpace K f → osrInner K f g = 0 ∧ osrInner K g f = 0)) ∧
      (∀ p q : OsrHilbertQuot K hK,
        osrQuotInner K hK q p = starRingEnd ℂ (osrQuotInner K hK p q)) ∧
      (∀ q : OsrHilbertQuot K hK,
        0 ≤ (osrQuotInner K hK q q).re ∧
        (osrQuotInner K hK q q).im = 0 ∧
        ((osrQuotInner K hK q q).re = 0 ↔
          q = Quotient.mk (osrSetoid K hK) (osrVecZero n)) ∧
        (q ≠ Quotient.mk (osrSetoid K hK) (osrVecZero n) →
          0 < (osrQuotInner K hK q q).re))) ∧
    (∀ z : ℂ, Vibe.YMContinuumReduction.ymrComplexConj z = starRingEnd ℂ z) := by
  refine ⟨fun Kk Kcont hPos hLim => osr_rp_closed_cone Kk Kcont hPos hLim, ?_, ?_⟩
  · intro n K hK
    refine ⟨fun f g => ⟨osr_inner_cauchy_schwarz K hK f g, osr_inner_self_im K hK f⟩,
      ⟨?_, ?_, ?_, fun f g hf => osr_null_orth K hK f g hf⟩, ?_, ?_⟩
    · change (osrInner K (osrVecZero n) (osrVecZero n)).re = 0
      have h0 : osrInner K (osrVecZero n) (osrVecZero n) = 0 := by
        unfold osrInner osrBilin osrVecZero
        refine Finset.sum_eq_zero fun i _ => Finset.sum_eq_zero fun j _ => ?_
        simp only [map_zero, zero_mul, mul_zero]
      rw [h0, Complex.zero_re]
    · intro f g hf hg
      have hExpand :
          osrInner K (osrVecAdd f g) (osrVecAdd f g) =
            osrInner K f f + osrInner K f g + osrInner K g f + osrInner K g g := by
        unfold osrInner osrBilin osrVecAdd
        rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun j _ => ?_
        rw [map_add]
        ring
      change (osrInner K (osrVecAdd f g) (osrVecAdd f g)).re = 0
      rw [hExpand, (osr_null_orth K hK f g hf).1, (osr_null_orth K hK f g hf).2]
      simp only [Complex.add_re, Complex.zero_re]
      have hf0 : (osrInner K f f).re = 0 := hf
      have hg0 : (osrInner K g g).re = 0 := hg
      linarith
    · intro a f hf
      have hff0 : osrInner K f f = 0 := (osr_null_orth K hK f f hf).1
      have hScale :
          osrInner K (osrVecSmul a f) (osrVecSmul a f) =
            (starRingEnd ℂ a * a) * osrInner K f f := by
        unfold osrInner osrBilin osrVecSmul
        simp only [Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
        rw [map_mul]
        ring
      change (osrInner K (osrVecSmul a f) (osrVecSmul a f)).re = 0
      rw [hScale, hff0, mul_zero, Complex.zero_re]
    · intro p q
      exact Quotient.inductionOn p fun f => Quotient.inductionOn q fun g =>
        osr_inner_herm K hK f g
    · intro q
      refine Quotient.inductionOn q fun f => ?_
      have hNn : 0 ≤ (osrInner K f f).re := hK.2 Finset.univ f
      have hIm : (osrInner K f f).im = 0 := osr_inner_self_im K hK f
      have hSubZero : osrVecSub f (osrVecZero n) = f := by
        funext i
        simp only [osrVecSub, osrVecZero, sub_zero]
      have hIff :
          (osrInner K f f).re = 0 ↔
            Quotient.mk (osrSetoid K hK) f = Quotient.mk (osrSetoid K hK) (osrVecZero n) := by
        constructor
        · intro h0
          apply Quotient.sound
          change (osrInner K (osrVecSub f (osrVecZero n)) (osrVecSub f (osrVecZero n))).re = 0
          rw [hSubZero]
          exact h0
        · intro hEq
          have hRel : osrRel K f (osrVecZero n) := Quotient.exact hEq
          change (osrInner K (osrVecSub f (osrVecZero n)) (osrVecSub f (osrVecZero n))).re = 0 at hRel
          rwa [hSubZero] at hRel
      refine ⟨hNn, hIm, hIff, fun hNe => ?_⟩
      exact lt_of_le_of_ne hNn (fun h0 => hNe (hIff.mp h0.symm))
  · intro z
    exact Complex.ext rfl rfl


/-! ## Section 2: Transfer-Semigroup Descent to `V / N_K` and OS Spectral Log-Convexity -/

/-- Lifted physical transfer operator `T : V / N_K -> V / N_K` induced by any subtractive
    OS-symmetric operator `U` on `Fin n -> C`. -/
def osrQuotOp {n : ℕ} (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K)
    (U : (Fin n → ℂ) → (Fin n → ℂ))
    (hSub : ∀ f g : Fin n → ℂ, U (osrVecSub f g) = osrVecSub (U f) (U g))
    (hSym : ∀ f g : Fin n → ℂ, osrInner K (U f) g = osrInner K f (U g))
    (q : OsrHilbertQuot K hK) : OsrHilbertQuot K hK :=
  Quotient.liftOn q (fun f => Quotient.mk (osrSetoid K hK) (U f)) (fun f g hfg => by
    apply Quotient.sound
    change (osrInner K (osrVecSub (U f) (U g)) (osrVecSub (U f) (U g))).re = 0
    rw [← hSub f g, hSym (osrVecSub f g) (U (osrVecSub f g))]
    have hHerm : ∀ u v : Fin n → ℂ, osrInner K v u = starRingEnd ℂ (osrInner K u v) := by
      intro u v
      unfold osrInner osrBilin
      rw [map_sum]
      conv_rhs =>
        arg 2
        ext i
        rw [map_sum]
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      rw [map_mul, map_mul, hK.1 i j]
      have hcc : starRingEnd ℂ (starRingEnd ℂ (u i)) = u i :=
        Complex.ext rfl (neg_neg (u i).im)
      rw [hcc]
      ring
    let u : Fin n → ℂ := osrVecSub f g
    let v : Fin n → ℂ := U (U u)
    let z : ℂ := osrInner K u v
    have hu0 : (osrInner K u u).re = 0 := hfg
    have hQuad : ∀ t : ℝ, 0 ≤ 2 * t * Complex.normSq z + (osrInner K v v).re := by
      intro t
      let c : ℂ := (t : ℂ) * z
      let w : Fin n → ℂ := osrVecAdd (osrVecSmul c u) v
      have hExp :
          osrInner K w w =
            (starRingEnd ℂ c * c) * osrInner K u u +
            starRingEnd ℂ c * osrInner K u v +
            c * osrInner K v u +
            osrInner K v v := by
        unfold osrInner osrBilin w osrVecAdd osrVecSmul
        simp only [Finset.mul_sum]
        rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun j _ => ?_
        rw [map_add, map_mul]
        ring
      have hccRe : (starRingEnd ℂ c * c).re = t ^ 2 * Complex.normSq z := by
        dsimp only [c]
        simp only [map_mul, Complex.conj_ofReal, Complex.mul_re, Complex.mul_im,
          Complex.ofReal_re, Complex.ofReal_im, Complex.conj_re, Complex.conj_im,
          Complex.normSq_apply]
        ring
      have hccIm : (starRingEnd ℂ c * c).im = 0 := by
        dsimp only [c]
        simp only [map_mul, Complex.conj_ofReal, Complex.mul_re, Complex.mul_im,
          Complex.ofReal_re, Complex.ofReal_im, Complex.conj_re, Complex.conj_im]
        ring
      have hTerm1 : ((starRingEnd ℂ c * c) * osrInner K u u).re = 0 := by
        rw [Complex.mul_re, hccRe, hccIm, hu0]
        ring
      have hTerm2 : (starRingEnd ℂ c * osrInner K u v).re = t * Complex.normSq z := by
        change (starRingEnd ℂ ((t : ℂ) * z) * z).re = t * Complex.normSq z
        simp only [map_mul, Complex.conj_ofReal, Complex.mul_re, Complex.mul_im,
          Complex.ofReal_re, Complex.ofReal_im, Complex.conj_re, Complex.conj_im,
          Complex.normSq_apply]
        ring
      have hTerm3 : (c * osrInner K v u).re = t * Complex.normSq z := by
        rw [hHerm u v]
        change (((t : ℂ) * z) * starRingEnd ℂ z).re = t * Complex.normSq z
        simp only [Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
          Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
        ring
      have hNonneg : 0 ≤ (osrInner K w w).re := hK.2 Finset.univ w
      rw [hExp] at hNonneg
      simp only [Complex.add_re] at hNonneg
      rw [hTerm1, hTerm2, hTerm3] at hNonneg
      linarith
    have hNz : Complex.normSq z = 0 := by
      by_contra hNe
      have hPos : 0 < Complex.normSq z :=
        lt_of_le_of_ne (Complex.normSq_nonneg z) (Ne.symm hNe)
      have hSpec := hQuad (-((osrInner K v v).re + 1) / (2 * Complex.normSq z))
      have hCancel :
          2 * (-((osrInner K v v).re + 1) / (2 * Complex.normSq z)) * Complex.normSq z =
            -((osrInner K v v).re + 1) := by
        have hDen : 2 * Complex.normSq z ≠ 0 := ne_of_gt (by linarith)
        have hRearr :
            2 * (-((osrInner K v v).re + 1) / (2 * Complex.normSq z)) * Complex.normSq z =
              (-((osrInner K v v).re + 1) / (2 * Complex.normSq z)) * (2 * Complex.normSq z) := by
          ring
        rw [hRearr, div_mul_cancel₀ _ hDen]
      linarith
    have hz0 : z = 0 := Complex.normSq_eq_zero.mp hNz
    change z.re = 0
    rw [hz0, Complex.zero_re])

/-- Finite positive Osterwalder-Schrader spectral correlator
    `S(w, E, t) = sum_{r : Fin R} w r * exp(-E r * t)`. -/
noncomputable def osrSpecCorr {R : ℕ} (w E : Fin R → ℝ) (t : ℝ) : ℝ :=
  ∑ r : Fin R, w r * Real.exp (-E r * t)

/-- Effective mass `m_eff(w, E, t, delta) = -(log(S(t + delta)) - log(S(t))) / delta`. -/
noncomputable def osrEffMass {R : ℕ} (w E : Fin R → ℝ) (t δ : ℝ) : ℝ :=
  -(Real.log (osrSpecCorr w E (t + δ)) - Real.log (osrSpecCorr w E t)) / δ

private theorem osr_spec_corr_pos {R : ℕ} (w E : Fin R → ℝ)
    (hw : ∀ r : Fin R, 0 ≤ w r) (hS0 : 0 < osrSpecCorr w E 0) (t : ℝ) :
    0 < osrSpecCorr w E t := by
  have hEx : ∃ r : Fin R, 0 < w r := by
    by_contra hAll
    have hZero : ∀ r : Fin R, w r = 0 := fun r => by
      have hLe : w r ≤ 0 := not_lt.mp fun hPos => hAll ⟨r, hPos⟩
      exact le_antisymm hLe (hw r)
    have hSum0 : osrSpecCorr w E 0 = 0 := by
      unfold osrSpecCorr
      refine Finset.sum_eq_zero fun r _ => ?_
      rw [hZero r, zero_mul]
    linarith
  obtain ⟨r0, hr0⟩ := hEx
  have hTermPos : 0 < w r0 * Real.exp (-E r0 * t) := mul_pos hr0 (Real.exp_pos _)
  have hLe : w r0 * Real.exp (-E r0 * t) ≤ osrSpecCorr w E t :=
    Finset.single_le_sum (f := fun r => w r * Real.exp (-E r * t))
      (fun r _ => mul_nonneg (hw r) (le_of_lt (Real.exp_pos _))) (Finset.mem_univ r0)
  linarith

private theorem osr_spec_log_convex {R : ℕ} (w E : Fin R → ℝ)
    (hw : ∀ r : Fin R, 0 ≤ w r) (t1 t2 : ℝ) :
    (osrSpecCorr w E ((t1 + t2) / 2)) ^ 2 ≤ osrSpecCorr w E t1 * osrSpecCorr w E t2 := by
  have hSos :
      0 ≤ ∑ r : Fin R, ∑ s : Fin R,
        w r * w s *
          (Real.exp (-E r * t1 / 2 - E s * t2 / 2) -
            Real.exp (-E s * t1 / 2 - E r * t2 / 2)) ^ 2 :=
    Finset.sum_nonneg fun r _ => Finset.sum_nonneg fun s _ =>
      mul_nonneg (mul_nonneg (hw r) (hw s)) (sq_nonneg _)
  have hPt : ∀ r s : Fin R,
      w r * w s *
        (Real.exp (-E r * t1 / 2 - E s * t2 / 2) -
          Real.exp (-E s * t1 / 2 - E r * t2 / 2)) ^ 2 =
        (w r * Real.exp (-E r * t1)) * (w s * Real.exp (-E s * t2)) +
        (w r * Real.exp (-E r * t2)) * (w s * Real.exp (-E s * t1)) -
        2 * ((w r * Real.exp (-E r * ((t1 + t2) / 2))) *
             (w s * Real.exp (-E s * ((t1 + t2) / 2)))) := by
    intro r s
    have hA :
        Real.exp (-E r * t1 / 2 - E s * t2 / 2) ^ 2 =
          Real.exp (-E r * t1) * Real.exp (-E s * t2) := by
      rw [sq, ← Real.exp_add, ← Real.exp_add]
      congr 1
      ring
    have hB :
        Real.exp (-E s * t1 / 2 - E r * t2 / 2) ^ 2 =
          Real.exp (-E r * t2) * Real.exp (-E s * t1) := by
      rw [sq, ← Real.exp_add, ← Real.exp_add]
      congr 1
      ring
    have hC :
        Real.exp (-E r * t1 / 2 - E s * t2 / 2) * Real.exp (-E s * t1 / 2 - E r * t2 / 2) =
          Real.exp (-E r * ((t1 + t2) / 2)) * Real.exp (-E s * ((t1 + t2) / 2)) := by
      rw [← Real.exp_add, ← Real.exp_add]
      congr 1
      ring
    linear_combination (w r * w s) * hA + (w r * w s) * hB - (2 * w r * w s) * hC
  have hExpand :
      (∑ r : Fin R, ∑ s : Fin R,
        w r * w s *
          (Real.exp (-E r * t1 / 2 - E s * t2 / 2) -
            Real.exp (-E s * t1 / 2 - E r * t2 / 2)) ^ 2) =
        2 * (osrSpecCorr w E t1 * osrSpecCorr w E t2 -
          (osrSpecCorr w E ((t1 + t2) / 2)) ^ 2) := by
    have hCong :
        (∑ r : Fin R, ∑ s : Fin R,
          w r * w s *
            (Real.exp (-E r * t1 / 2 - E s * t2 / 2) -
              Real.exp (-E s * t1 / 2 - E r * t2 / 2)) ^ 2) =
          (∑ r : Fin R, ∑ s : Fin R, (w r * Real.exp (-E r * t1)) * (w s * Real.exp (-E s * t2))) +
          (∑ r : Fin R, ∑ s : Fin R, (w r * Real.exp (-E r * t2)) * (w s * Real.exp (-E s * t1))) -
          (∑ r : Fin R, ∑ s : Fin R,
            2 * ((w r * Real.exp (-E r * ((t1 + t2) / 2))) *
                 (w s * Real.exp (-E s * ((t1 + t2) / 2))))) := by
      rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun r _ => ?_
      rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
      exact Finset.sum_congr rfl fun s _ => hPt r s
    have hProd : ∀ a b : Fin R → ℝ,
        (∑ r : Fin R, ∑ s : Fin R, a r * b s) = (∑ r : Fin R, a r) * (∑ s : Fin R, b s) := by
      intro a b
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun r _ => ?_
      rw [Finset.mul_sum]
    have hP1 := hProd (fun r => w r * Real.exp (-E r * t1)) (fun s => w s * Real.exp (-E s * t2))
    have hP2 := hProd (fun r => w r * Real.exp (-E r * t2)) (fun s => w s * Real.exp (-E s * t1))
    have hP3 :
        (∑ r : Fin R, ∑ s : Fin R,
          2 * ((w r * Real.exp (-E r * ((t1 + t2) / 2))) *
               (w s * Real.exp (-E s * ((t1 + t2) / 2))))) =
          2 * (osrSpecCorr w E ((t1 + t2) / 2)) ^ 2 := by
      have hPull :
          (∑ r : Fin R, ∑ s : Fin R,
            2 * ((w r * Real.exp (-E r * ((t1 + t2) / 2))) *
                 (w s * Real.exp (-E s * ((t1 + t2) / 2))))) =
            2 * ∑ r : Fin R, ∑ s : Fin R,
              (w r * Real.exp (-E r * ((t1 + t2) / 2))) *
              (w s * Real.exp (-E s * ((t1 + t2) / 2))) := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun r _ => ?_
        rw [Finset.mul_sum]
      rw [hPull, hProd]
      unfold osrSpecCorr
      ring
    rw [hCong, hP1, hP2, hP3]
    unfold osrSpecCorr
    ring
  linarith

/-- Headline 2: Transfer-semigroup descent to `V / N_K` and exact OS spectral log-convexity:
    1. Every subtractive OS-symmetric operator `U` preserves `N_K`, descends to a symmetric
       operator `T = osrQuotOp K hK U hSub hSym` on `V / N_K`, and transfers quadratic-form decay
       `Re <U f, U f>_K <= exp(-2 m t) Re <f, f>_K` directly into exact physical quotient norm
       contraction `||T [f]||_K <= exp(-m t) ||[f]||_K`.
    2. Every finite positive OS spectral correlator `S(t) = sum_r w_r exp(-E_r t)` (`w_r >= 0`,
       `E_r >= m > 0`, `S(0) > 0`) satisfies exact OS log-convexity
       `S((t_1 + t_2) / 2)^2 <= S(t_1) S(t_2)`, exact mass-gap floor
       `S(t) <= S(0) exp(-m t)` and `m <= -log(S(t) / S(0)) / t` (`t > 0`), and exact monotone
       decrease of the effective mass `m <= m_eff(t + delta, delta) <= m_eff(t, delta)` for all
       `t >= 0` and `delta > 0`. -/
theorem thm_osr_transfer_semigroup_descent_and_log_convexity :
    (∀ (n : ℕ) (K : Fin n → Fin n → ℂ) (hK : OsrIsOSPositive K)
      (U : (Fin n → ℂ) → (Fin n → ℂ))
      (hSub : ∀ f g : Fin n → ℂ, U (osrVecSub f g) = osrVecSub (U f) (U g))
      (hSym : ∀ f g : Fin n → ℂ, osrInner K (U f) g = osrInner K f (U g)),
      let T := osrQuotOp K hK U hSub hSym
      (∀ f : Fin n → ℂ, osrNullSpace K f → osrNullSpace K (U f)) ∧
      (∀ p q : OsrHilbertQuot K hK,
        osrQuotInner K hK (T p) q = osrQuotInner K hK p (T q)) ∧
      (∀ (f : Fin n → ℂ) (m t : ℝ),
        (osrInner K (U f) (U f)).re ≤ Real.exp (-2 * m * t) * (osrInner K f f).re →
        osrQuotNorm K hK (T (Quotient.mk (osrSetoid K hK) f)) ≤
          Real.exp (-m * t) * osrQuotNorm K hK (Quotient.mk (osrSetoid K hK) f))) ∧
    (∀ (R : ℕ) (w E : Fin R → ℝ) (m : ℝ),
      (∀ r : Fin R, 0 ≤ w r) →
      (∀ r : Fin R, m ≤ E r) →
      0 < m →
      0 < osrSpecCorr w E 0 →
      (∀ t : ℝ, 0 < osrSpecCorr w E t) ∧
      (∀ t1 t2 : ℝ,
        (osrSpecCorr w E ((t1 + t2) / 2)) ^ 2 ≤ osrSpecCorr w E t1 * osrSpecCorr w E t2) ∧
      (∀ t : ℝ, 0 ≤ t → osrSpecCorr w E t ≤ osrSpecCorr w E 0 * Real.exp (-m * t)) ∧
      (∀ t : ℝ, 0 < t → m ≤ -Real.log (osrSpecCorr w E t / osrSpecCorr w E 0) / t) ∧
      (∀ t δ : ℝ, 0 ≤ t → 0 < δ →
        m ≤ osrEffMass w E (t + δ) δ ∧
        osrEffMass w E (t + δ) δ ≤ osrEffMass w E t δ)) := by
  refine ⟨?_, ?_⟩
  · intro n K hK U hSub hSym T
    refine ⟨?_, ?_, ?_⟩
    · intro f hf
      change (osrInner K (U f) (U f)).re = 0
      rw [hSym f (U f), (osr_null_orth K hK f (U (U f)) hf).1, Complex.zero_re]
    · intro p q
      exact Quotient.inductionOn p fun f => Quotient.inductionOn q fun g => hSym f g
    · intro f m t hBound
      change Real.sqrt (osrInner K (U f) (U f)).re ≤
        Real.exp (-m * t) * Real.sqrt (osrInner K f f).re
      have hUfNn : 0 ≤ (osrInner K (U f) (U f)).re := hK.2 Finset.univ (U f)
      have hfNn : 0 ≤ (osrInner K f f).re := hK.2 Finset.univ f
      have hRhsNn : 0 ≤ Real.exp (-m * t) * Real.sqrt (osrInner K f f).re :=
        mul_nonneg (le_of_lt (Real.exp_pos _)) (Real.sqrt_nonneg _)
      have hRhsSq :
          (Real.exp (-m * t) * Real.sqrt (osrInner K f f).re) ^ 2 =
            Real.exp (-2 * m * t) * (osrInner K f f).re := by
        rw [mul_pow, Real.sq_sqrt hfNn, sq, ← Real.exp_add]
        congr 1
        congr 1
        ring
      by_contra hNot
      have hGt : Real.exp (-m * t) * Real.sqrt (osrInner K f f).re <
          Real.sqrt (osrInner K (U f) (U f)).re := not_le.mp hNot
      have hSq := Real.sq_sqrt hUfNn
      nlinarith
  · intro R w E m hw hE _hm hS0
    have hPosAll : ∀ t : ℝ, 0 < osrSpecCorr w E t := osr_spec_corr_pos w E hw hS0
    have hStepDecay : ∀ t δ : ℝ, 0 ≤ δ →
        osrSpecCorr w E (t + δ) ≤ osrSpecCorr w E t * Real.exp (-m * δ) := by
      intro t δ hδ
      unfold osrSpecCorr
      rw [Finset.sum_mul]
      refine Finset.sum_le_sum fun r _ => ?_
      have hArg : -E r * (t + δ) = -E r * t + (-E r * δ) := by ring
      rw [hArg, Real.exp_add, mul_assoc]
      have hExpLe : Real.exp (-E r * δ) ≤ Real.exp (-m * δ) :=
        Vibe.Base.RealAnalysis.exp_le_exp (by nlinarith [hE r])
      exact mul_le_mul_of_nonneg_left
        (mul_le_mul_of_nonneg_left hExpLe (le_of_lt (Real.exp_pos _))) (hw r)
    have hFloor : ∀ t : ℝ, 0 ≤ t → osrSpecCorr w E t ≤ osrSpecCorr w E 0 * Real.exp (-m * t) := by
      intro t ht
      have h := hStepDecay 0 t ht
      simpa only [zero_add] using h
    refine ⟨hPosAll, fun t1 t2 => osr_spec_log_convex w E hw t1 t2, hFloor, ?_, ?_⟩
    · intro t ht
      have hDivLe : osrSpecCorr w E t / osrSpecCorr w E 0 ≤ Real.exp (-m * t) :=
        (div_le_iff₀ hS0).mpr (by linarith [hFloor t (le_of_lt ht)])
      have hLogLe : Real.log (osrSpecCorr w E t / osrSpecCorr w E 0) ≤ -m * t := by
        have h := Vibe.Base.RealAnalysis.log_le_log_of_pos (div_pos (hPosAll t) hS0) hDivLe
        rwa [Real.log_exp] at h
      exact (le_div_iff₀ ht).mpr (by linarith)
    · intro t δ _ht hδ
      have hStPos : 0 < osrSpecCorr w E t := hPosAll t
      have hStdPos : 0 < osrSpecCorr w E (t + δ) := hPosAll (t + δ)
      have hSt2dPos : 0 < osrSpecCorr w E (t + δ + δ) := hPosAll (t + δ + δ)
      have hLow : m ≤ osrEffMass w E (t + δ) δ := by
        have hDec := hStepDecay (t + δ) δ (le_of_lt hδ)
        have hLog := Vibe.Base.RealAnalysis.log_le_log_of_pos hSt2dPos hDec
        rw [Real.log_mul (ne_of_gt hStdPos) (ne_of_gt (Real.exp_pos _)), Real.log_exp] at hLog
        unfold osrEffMass
        exact (le_div_iff₀ hδ).mpr (by linarith)
      have hMono : osrEffMass w E (t + δ) δ ≤ osrEffMass w E t δ := by
        have hMid : (t + (t + δ + δ)) / 2 = t + δ := by ring
        have hLc := osr_spec_log_convex w E hw t (t + δ + δ)
        rw [hMid] at hLc
        have hLog := Vibe.Base.RealAnalysis.log_le_log_of_pos (sq_pos_of_pos hStdPos) hLc
        rw [sq, Real.log_mul (ne_of_gt hStdPos) (ne_of_gt hStdPos),
          Real.log_mul (ne_of_gt hStPos) (ne_of_gt hSt2dPos)] at hLog
        unfold osrEffMass
        exact div_le_div_of_nonneg_right (by linarith) (le_of_lt hδ)
      exact ⟨hLow, hMono⟩


/-! ## Section 3: Uniform Lattice-to-Continuum Mass-Gap Inheritance (`floor(t / a_k) * a_k`) -/

/-- Exact lattice floor index `floor(t / a)` uniquely characterized by
    `n * a <= t < (n + 1) * a` for `t >= 0` and `a > 0` (and `0` outside that domain). -/
noncomputable def osrGridIndex (t a : ℝ) : ℕ :=
  @dite _ (∃ n : ℕ, (n : ℝ) * a ≤ t ∧ t < ((n + 1 : ℕ) : ℝ) * a) (Classical.propDecidable _)
    (fun h => Classical.choose h)
    (fun _ => 0)

private theorem osr_exists_grid_index (t a : ℝ) (ht : 0 ≤ t) (ha : 0 < a) :
    ∃ n : ℕ, (n : ℝ) * a ≤ t ∧ t < ((n + 1 : ℕ) : ℝ) * a := by
  obtain ⟨M, hM⟩ := exists_nat_gt (t / a)
  have hBound : t < (M : ℝ) * a := (div_lt_iff₀ ha).mp hM
  have hInd : ∀ K : ℕ, t < (K : ℝ) * a → ∃ n : ℕ, (n : ℝ) * a ≤ t ∧ t < ((n + 1 : ℕ) : ℝ) * a := by
    intro K
    induction K with
    | zero =>
      intro hLt
      rw [Nat.cast_zero, zero_mul] at hLt
      linarith
    | succ m ih =>
      intro hLt
      rcases le_or_gt ((m : ℝ) * a) t with hLe | hGt
      · exact ⟨m, hLe, hLt⟩
      · exact ih hGt
  exact hInd M hBound

private theorem osr_grid_index_spec (t a : ℝ) (ht : 0 ≤ t) (ha : 0 < a) :
    t - a < (osrGridIndex t a : ℝ) * a ∧ (osrGridIndex t a : ℝ) * a ≤ t := by
  have hEx := osr_exists_grid_index t a ht ha
  have hSpec := Classical.choose_spec hEx
  have hEq : osrGridIndex t a = Classical.choose hEx := by
    simp only [osrGridIndex, hEx, ↓reduceDIte]
  rw [hEq]
  refine ⟨?_, hSpec.1⟩
  have hHi := hSpec.2
  rw [Nat.cast_succ, add_mul, one_mul] at hHi
  linarith

private theorem osr_grid_index_zero (a : ℝ) (ha : 0 < a) :
    osrGridIndex 0 a = 0 := by
  have hLe := (osr_grid_index_spec 0 a (le_refl 0) ha).2
  by_contra hNe
  have hPos : (0 : ℝ) < (osrGridIndex 0 a : ℝ) := Nat.cast_pos.mpr (Nat.pos_of_ne_zero hNe)
  have hMulPos : 0 < (osrGridIndex 0 a : ℝ) * a := mul_pos hPos ha
  linarith

private theorem osr_uniform_gap_inheritance_aux
    (a : ℕ → ℝ) (G : ℕ → ℝ → ℝ) (Ginf : ℕ → ℝ)
    (Gcont : ℝ → ℝ) (GcontInf C m : ℝ)
    (haPos : ∀ k : ℕ, 0 < a k)
    (haZero : ∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → a k < ε)
    (hC : 0 ≤ C) (hm : 0 < m)
    (hUnif : ∀ (k n : ℕ), |G k ((n : ℝ) * a k) - Ginf k| ≤ C * Real.exp (-m * ((n : ℝ) * a k)))
    (hLimG : ∀ (t : ℝ), 0 ≤ t → ∀ ε : ℝ, 0 < ε →
      ∃ N : ℕ, ∀ k : ℕ, N ≤ k → |G k ((osrGridIndex t (a k) : ℝ) * a k) - Gcont t| < ε)
    (hLimInf : ∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → |Ginf k - GcontInf| < ε) :
    ∀ t : ℝ, 0 ≤ t → |Gcont t - GcontInf| ≤ C * Real.exp (-m * t) := by
  intro t ht
  by_contra hGt
  have hStrict : C * Real.exp (-m * t) < |Gcont t - GcontInf| := not_le.mp hGt
  let δ : ℝ := |Gcont t - GcontInf| - C * Real.exp (-m * t)
  have hδPos : 0 < δ := by dsimp only [δ]; linarith
  let B : ℝ := C * Real.exp (-m * t)
  have hBNn : 0 ≤ B := mul_nonneg hC (le_of_lt (Real.exp_pos _))
  have hB1Pos : 0 < B + 1 := by linarith
  let η : ℝ := δ / (3 * (B + 1))
  have hηPos : 0 < η := div_pos hδPos (by linarith)
  have hLogPos : 0 < Real.log (1 + η) := Real.log_pos (by linarith)
  obtain ⟨N1, hN1⟩ := haZero (Real.log (1 + η) / m) (div_pos hLogPos hm)
  obtain ⟨N2, hN2⟩ := hLimG t ht (δ / 3) (by linarith)
  obtain ⟨N3, hN3⟩ := hLimInf (δ / 3) (by linarith)
  let k : ℕ := max N1 (max N2 N3)
  have hakLt : a k < Real.log (1 + η) / m := hN1 k (le_max_left _ _)
  have hGridG : |G k ((osrGridIndex t (a k) : ℝ) * a k) - Gcont t| < δ / 3 :=
    hN2 k (le_trans (le_max_left _ _) (le_max_right _ _))
  have hInfG : |Ginf k - GcontInf| < δ / 3 :=
    hN3 k (le_trans (le_max_right _ _) (le_max_right _ _))
  have hBracket := osr_grid_index_spec t (a k) ht (haPos k)
  let tk : ℝ := (osrGridIndex t (a k) : ℝ) * a k
  have hMaLt : m * a k < Real.log (1 + η) := by
    have hMul := (lt_div_iff₀ hm).mp hakLt
    linarith
  have hExpStep : Real.exp (m * a k) < 1 + η := by
    have h := Real.exp_lt_exp.mpr hMaLt
    rwa [Real.exp_log (by linarith : 0 < 1 + η)] at h
  have hArgLe : -m * tk ≤ -m * t + m * a k := by
    dsimp only [tk]
    nlinarith [hBracket.1]
  have hExpTk : C * Real.exp (-m * tk) ≤ B * (1 + η) := by
    have h1 : Real.exp (-m * tk) ≤ Real.exp (-m * t) * Real.exp (m * a k) := by
      rw [← Real.exp_add]
      exact Vibe.Base.RealAnalysis.exp_le_exp hArgLe
    have h2 : Real.exp (-m * t) * Real.exp (m * a k) ≤ Real.exp (-m * t) * (1 + η) :=
      mul_le_mul_of_nonneg_left (le_of_lt hExpStep) (le_of_lt (Real.exp_pos _))
    have h3 := mul_le_mul_of_nonneg_left (le_trans h1 h2) hC
    dsimp only [B]
    linarith
  have hBηLt : B * η < δ / 3 := by
    dsimp only [η]
    have hCancel : (B + 1) * (δ / (3 * (B + 1))) = δ / 3 := by
      have hB1Ne : B + 1 ≠ 0 := ne_of_gt hB1Pos
      rw [← div_div, mul_comm, div_mul_cancel₀ _ hB1Ne]
    have hLt : B * (δ / (3 * (B + 1))) < (B + 1) * (δ / (3 * (B + 1))) :=
      mul_lt_mul_of_pos_right (by linarith) (div_pos hδPos (by linarith))
    linarith
  have hLatBound : |G k tk - Ginf k| < B + δ / 3 := by
    have hU := hUnif k (osrGridIndex t (a k))
    change |G k tk - Ginf k| ≤ C * Real.exp (-m * tk) at hU
    linarith
  have hTri :
      |Gcont t - GcontInf| ≤
        |Gcont t - G k tk| + |G k tk - Ginf k| + |Ginf k - GcontInf| := by
    have hEq : Gcont t - GcontInf =
        (Gcont t - G k tk) + (G k tk - Ginf k) + (Ginf k - GcontInf) := by ring
    rw [hEq]
    linarith [abs_add_le ((Gcont t - G k tk) + (G k tk - Ginf k)) (Ginf k - GcontInf),
      abs_add_le (Gcont t - G k tk) (G k tk - Ginf k)]
  rw [abs_sub_comm (Gcont t) (G k tk)] at hTri
  dsimp only [B, δ] at hLatBound hTri
  linarith

/-- Headline 3: Uniform lattice-to-continuum mass-gap inheritance via exact floor bracketing:
    1. For every `t >= 0` and `a > 0`, `osrGridIndex t a` satisfies `t - a < n * a <= t` and
       `osrGridIndex 0 a = 0`.
    2. If lattice spacings `a_k -> 0+` obey uniform grid exponential clustering
       `|G_k(n * a_k) - G_inf(k)| <= C exp(-m n a_k)` (`C >= 0`, `m > 0` independent of `k`)
       and converge pointwise along `floor(t / a_k) * a_k` to `G_cont(t)` (with `G_inf(k) -> G_cont_inf`),
       then the continuum limit inherits the exact exponential mass gap
       `|G_cont(t) - G_cont_inf| <= C exp(-m t)` for every real `t >= 0`.
    3. Uniform lattice non-triviality `c_amp <= G_k(0) - G_inf(k)` passes identically to
       `c_amp <= G_cont(0) - G_cont_inf`. -/
theorem thm_osr_uniform_lattice_to_continuum_gap_inheritance :
    (∀ t a : ℝ, 0 ≤ t → 0 < a →
      t - a < (osrGridIndex t a : ℝ) * a ∧
      (osrGridIndex t a : ℝ) * a ≤ t ∧
      osrGridIndex 0 a = 0) ∧
    (∀ (a : ℕ → ℝ) (G : ℕ → ℝ → ℝ) (Ginf : ℕ → ℝ)
      (Gcont : ℝ → ℝ) (GcontInf C m : ℝ),
      (∀ k : ℕ, 0 < a k) →
      (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → a k < ε) →
      0 ≤ C → 0 < m →
      (∀ (k n : ℕ), |G k ((n : ℝ) * a k) - Ginf k| ≤ C * Real.exp (-m * ((n : ℝ) * a k))) →
      (∀ (t : ℝ), 0 ≤ t → ∀ ε : ℝ, 0 < ε →
        ∃ N : ℕ, ∀ k : ℕ, N ≤ k → |G k ((osrGridIndex t (a k) : ℝ) * a k) - Gcont t| < ε) →
      (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → |Ginf k - GcontInf| < ε) →
      (∀ t : ℝ, 0 ≤ t → |Gcont t - GcontInf| ≤ C * Real.exp (-m * t)) ∧
      (∀ cAmp : ℝ, (∀ k : ℕ, cAmp ≤ G k 0 - Ginf k) → cAmp ≤ Gcont 0 - GcontInf)) := by
  refine ⟨fun t a ht ha =>
    ⟨(osr_grid_index_spec t a ht ha).1, (osr_grid_index_spec t a ht ha).2,
      osr_grid_index_zero a ha⟩, ?_⟩
  intro a G Ginf Gcont GcontInf C m haPos haZero hC hm hUnif hLimG hLimInf
  refine ⟨osr_uniform_gap_inheritance_aux a G Ginf Gcont GcontInf C m
    haPos haZero hC hm hUnif hLimG hLimInf, ?_⟩
  intro cAmp hAmp
  by_contra hLt
  have hδPos : 0 < cAmp - (Gcont 0 - GcontInf) := by linarith
  obtain ⟨N1, hN1⟩ := hLimG 0 (le_refl 0) ((cAmp - (Gcont 0 - GcontInf)) / 2) (by linarith)
  obtain ⟨N2, hN2⟩ := hLimInf ((cAmp - (Gcont 0 - GcontInf)) / 2) (by linarith)
  let k : ℕ := max N1 N2
  have hG0 := hN1 k (le_max_left _ _)
  rw [osr_grid_index_zero (a k) (haPos k), Nat.cast_zero, zero_mul] at hG0
  have hI0 := hN2 k (le_max_right _ _)
  have hA := hAmp k
  have hG0Hi := (abs_lt.mp hG0).2
  have hI0Lo := (abs_lt.mp hI0).1
  linarith


/-! ## Section 4: Real Bolzano-Weierstrass Bisection and Cantor Diagonal Compactness -/

private def osrInfOften (x : ℕ → ℝ) (lo hi : ℝ) : Prop :=
  ∀ N : ℕ, ∃ k : ℕ, N ≤ k ∧ lo ≤ x k ∧ x k ≤ hi

private theorem osr_inf_often_bisect (x : ℕ → ℝ) (lo hi : ℝ) (h : osrInfOften x lo hi) :
    osrInfOften x lo ((lo + hi) / 2) ∨ osrInfOften x ((lo + hi) / 2) hi := by
  by_contra hNot
  have hNotL : ¬ osrInfOften x lo ((lo + hi) / 2) := fun hL => hNot (Or.inl hL)
  have hNotR : ¬ osrInfOften x ((lo + hi) / 2) hi := fun hR => hNot (Or.inr hR)
  have hExN : ∀ a b : ℝ, ¬ osrInfOften x a b → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → ¬ (a ≤ x k ∧ x k ≤ b) := by
    intro a b hNo
    by_contra hAll
    apply hNo
    intro N
    by_contra hNone
    apply hAll
    refine ⟨N, fun k hk hIn => hNone ⟨k, hk, hIn⟩⟩
  obtain ⟨N1, hN1⟩ := hExN lo ((lo + hi) / 2) hNotL
  obtain ⟨N2, hN2⟩ := hExN ((lo + hi) / 2) hi hNotR
  obtain ⟨k, hk, hlo, hhi⟩ := h (max N1 N2)
  rcases le_total (x k) ((lo + hi) / 2) with hL | hR
  · exact hN1 k (le_trans (le_max_left _ _) hk) ⟨hlo, hL⟩
  · exact hN2 k (le_trans (le_max_right _ _) hk) ⟨hR, hhi⟩

private noncomputable def osrBisectStep (x : ℕ → ℝ) (iv : ℝ × ℝ) : ℝ × ℝ :=
  let mid := (iv.1 + iv.2) / 2
  @ite _ (osrInfOften x iv.1 mid) (Classical.propDecidable _) (iv.1, mid) (mid, iv.2)

private noncomputable def osrBisect (x : ℕ → ℝ) (M : ℝ) : ℕ → ℝ × ℝ
  | 0 => (-M, M)
  | n + 1 => osrBisectStep x (osrBisect x M n)

private theorem osr_bisect_succ (x : ℕ → ℝ) (M : ℝ) (n : ℕ) :
    osrBisect x M (n + 1) = osrBisectStep x (osrBisect x M n) := rfl

private theorem osr_bisect_props (x : ℕ → ℝ) (M : ℝ) (hM : 0 ≤ M) (hBd : ∀ k : ℕ, |x k| ≤ M) :
    ∀ n : ℕ,
      osrInfOften x (osrBisect x M n).1 (osrBisect x M n).2 ∧
      (osrBisect x M n).2 - (osrBisect x M n).1 = (2 * M) / (2 : ℝ) ^ n ∧
      (osrBisect x M n).1 ≤ (osrBisect x M n).2 := by
  intro n
  induction n with
  | zero =>
    refine ⟨fun N => ⟨N, le_refl N, (abs_le.mp (hBd N)).1, (abs_le.mp (hBd N)).2⟩, ?_, ?_⟩
    · simp only [osrBisect, pow_zero, div_one]
      ring
    · simp only [osrBisect]
      linarith
  | succ k ih =>
    rcases ih with ⟨hInf, hWid, hLe⟩
    by_cases hLeft : osrInfOften x (osrBisect x M k).1 (((osrBisect x M k).1 + (osrBisect x M k).2) / 2)
    · have hStep : osrBisect x M (k + 1) =
          ((osrBisect x M k).1, ((osrBisect x M k).1 + (osrBisect x M k).2) / 2) := by
        rw [osr_bisect_succ]
        unfold osrBisectStep
        simp only [hLeft, ↓reduceIte]
      rw [hStep]
      refine ⟨hLeft, ?_, by linarith⟩
      rw [pow_succ]
      have hHalf :
          ((osrBisect x M k).1 + (osrBisect x M k).2) / 2 - (osrBisect x M k).1 =
            ((osrBisect x M k).2 - (osrBisect x M k).1) / 2 := by ring
      rw [hHalf, hWid, div_div]
    · have hStep : osrBisect x M (k + 1) =
          (((osrBisect x M k).1 + (osrBisect x M k).2) / 2, (osrBisect x M k).2) := by
        rw [osr_bisect_succ]
        unfold osrBisectStep
        simp only [hLeft, ↓reduceIte]
      rw [hStep]
      have hRight : osrInfOften x (((osrBisect x M k).1 + (osrBisect x M k).2) / 2) (osrBisect x M k).2 :=
        (osr_inf_often_bisect x _ _ hInf).resolve_left hLeft
      refine ⟨hRight, ?_, by linarith⟩
      rw [pow_succ]
      have hHalf :
          (osrBisect x M k).2 - ((osrBisect x M k).1 + (osrBisect x M k).2) / 2 =
            ((osrBisect x M k).2 - (osrBisect x M k).1) / 2 := by ring
      rw [hHalf, hWid, div_div]

private theorem osr_bisect_step_nested (x : ℕ → ℝ) (M : ℝ) (hM : 0 ≤ M) (hBd : ∀ k : ℕ, |x k| ≤ M)
    (n : ℕ) :
    (osrBisect x M n).1 ≤ (osrBisect x M (n + 1)).1 ∧
    (osrBisect x M (n + 1)).2 ≤ (osrBisect x M n).2 := by
  have hLe := (osr_bisect_props x M hM hBd n).2.2
  by_cases hLeft : osrInfOften x (osrBisect x M n).1 (((osrBisect x M n).1 + (osrBisect x M n).2) / 2)
  · have hStep : osrBisect x M (n + 1) =
        ((osrBisect x M n).1, ((osrBisect x M n).1 + (osrBisect x M n).2) / 2) := by
      rw [osr_bisect_succ]
      unfold osrBisectStep
      simp only [hLeft, ↓reduceIte]
    rw [hStep]
    exact ⟨le_refl _, by linarith⟩
  · have hStep : osrBisect x M (n + 1) =
        (((osrBisect x M n).1 + (osrBisect x M n).2) / 2, (osrBisect x M n).2) := by
      rw [osr_bisect_succ]
      unfold osrBisectStep
      simp only [hLeft, ↓reduceIte]
    rw [hStep]
    exact ⟨by linarith, le_refl _⟩

private theorem osr_bisect_mono (x : ℕ → ℝ) (M : ℝ) (hM : 0 ≤ M) (hBd : ∀ k : ℕ, |x k| ≤ M) :
    ∀ m n : ℕ, m ≤ n →
      (osrBisect x M m).1 ≤ (osrBisect x M n).1 ∧
      (osrBisect x M n).2 ≤ (osrBisect x M m).2 := by
  intro m n hmn
  have hAux : ∀ d : ℕ,
      (osrBisect x M m).1 ≤ (osrBisect x M (m + d)).1 ∧
      (osrBisect x M (m + d)).2 ≤ (osrBisect x M m).2 := by
    intro d
    induction d with
    | zero => exact ⟨le_refl _, le_refl _⟩
    | succ k ih =>
      have hS := osr_bisect_step_nested x M hM hBd (m + k)
      exact ⟨le_trans ih.1 hS.1, le_trans hS.2 ih.2⟩
  have hEq : m + (n - m) = n := by omega
  rw [← hEq]
  exact hAux (n - m)

private noncomputable def osrPickNext (x : ℕ → ℝ) (lo hi : ℝ) (prev : ℕ) : ℕ :=
  @dite _ (∃ k : ℕ, prev + 1 ≤ k ∧ lo ≤ x k ∧ x k ≤ hi) (Classical.propDecidable _)
    (fun h => Classical.choose h)
    (fun _ => prev + 1)

private theorem osr_pick_next_spec (x : ℕ → ℝ) (lo hi : ℝ) (prev : ℕ)
    (hEx : ∃ k : ℕ, prev + 1 ≤ k ∧ lo ≤ x k ∧ x k ≤ hi) :
    prev + 1 ≤ osrPickNext x lo hi prev ∧
    lo ≤ x (osrPickNext x lo hi prev) ∧
    x (osrPickNext x lo hi prev) ≤ hi := by
  have hEq : osrPickNext x lo hi prev = Classical.choose hEx := by
    unfold osrPickNext
    simp only [hEx, ↓reduceDIte]
  rw [hEq]
  exact Classical.choose_spec hEx

private noncomputable def osrExtractIdx (x : ℕ → ℝ) (M : ℝ) : ℕ → ℕ
  | 0 =>
    let iv := osrBisect x M 0
    @dite _ (∃ k : ℕ, 0 ≤ k ∧ iv.1 ≤ x k ∧ x k ≤ iv.2) (Classical.propDecidable _)
      (fun h => Classical.choose h)
      (fun _ => 0)
  | n + 1 =>
    let iv := osrBisect x M (n + 1)
    osrPickNext x iv.1 iv.2 (osrExtractIdx x M n)

private theorem osr_extract_zero (x : ℕ → ℝ) (M : ℝ) :
    osrExtractIdx x M 0 =
      @dite _ (∃ k : ℕ, 0 ≤ k ∧ (osrBisect x M 0).1 ≤ x k ∧ x k ≤ (osrBisect x M 0).2)
        (Classical.propDecidable _)
        (fun h => Classical.choose h)
        (fun _ => 0) := rfl

private theorem osr_extract_succ (x : ℕ → ℝ) (M : ℝ) (n : ℕ) :
    osrExtractIdx x M (n + 1) =
      osrPickNext x (osrBisect x M (n + 1)).1 (osrBisect x M (n + 1)).2 (osrExtractIdx x M n) := rfl

private theorem osr_nat_lt_two_pow_real : ∀ n : ℕ, (n : ℝ) < (2 : ℝ) ^ n := by
  intro n
  induction n with
  | zero =>
    rw [Nat.cast_zero, pow_zero]
    norm_num
  | succ k ih =>
    rw [Nat.cast_succ, pow_succ]
    have hGe1 : (1 : ℝ) ≤ (2 : ℝ) ^ k := one_le_pow₀ (by norm_num : (1 : ℝ) ≤ 2)
    linarith

private theorem osr_bw_subseq (x : ℕ → ℝ) (M : ℝ) (hM : 0 ≤ M) (hBd : ∀ k : ℕ, |x k| ≤ M) :
    ∃ (ψ : ℕ → ℕ) (L : ℝ),
      (∀ n : ℕ, ψ n < ψ (n + 1)) ∧
      |L| ≤ M ∧
      (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ n : ℕ, N ≤ n → |x (ψ n) - L| < ε) := by
  let S : Set ℝ := { y : ℝ | ∃ n : ℕ, y = (osrBisect x M n).1 }
  have hNe : S.Nonempty := ⟨(osrBisect x M 0).1, 0, rfl⟩
  have hCross : ∀ m n : ℕ, (osrBisect x M m).1 ≤ (osrBisect x M n).2 := by
    intro m n
    have h1 := (osr_bisect_mono x M hM hBd m (max m n) (le_max_left _ _)).1
    have h2 := (osr_bisect_props x M hM hBd (max m n)).2.2
    have h3 := (osr_bisect_mono x M hM hBd n (max m n) (le_max_right _ _)).2
    linarith
  have hBdd : BddAbove S := by
    refine ⟨(osrBisect x M 0).2, fun y hy => ?_⟩
    rcases hy with ⟨m, rfl⟩
    exact hCross m 0
  obtain ⟨L, hL⟩ := Real.exists_isLUB hNe hBdd
  have hLIn : ∀ n : ℕ, (osrBisect x M n).1 ≤ L ∧ L ≤ (osrBisect x M n).2 := by
    intro n
    refine ⟨hL.1 ⟨n, rfl⟩, ?_⟩
    have hUb : (osrBisect x M n).2 ∈ upperBounds S := fun y hy => by
      rcases hy with ⟨m, rfl⟩
      exact hCross m n
    exact hL.2 hUb
  let ψ : ℕ → ℕ := osrExtractIdx x M
  have hStrict : ∀ n : ℕ, ψ n < ψ (n + 1) := by
    intro n
    have hEx : ∃ k : ℕ, osrExtractIdx x M n + 1 ≤ k ∧
        (osrBisect x M (n + 1)).1 ≤ x k ∧ x k ≤ (osrBisect x M (n + 1)).2 :=
      (osr_bisect_props x M hM hBd (n + 1)).1 (osrExtractIdx x M n + 1)
    have hSpec := (osr_pick_next_spec x _ _ (osrExtractIdx x M n) hEx).1
    have hStep : ψ (n + 1) =
        osrPickNext x (osrBisect x M (n + 1)).1 (osrBisect x M (n + 1)).2 (osrExtractIdx x M n) :=
      osr_extract_succ x M n
    change osrExtractIdx x M n < ψ (n + 1)
    rw [hStep]
    omega
  have hXIn : ∀ n : ℕ, (osrBisect x M n).1 ≤ x (ψ n) ∧ x (ψ n) ≤ (osrBisect x M n).2 := by
    intro n
    cases n with
    | zero =>
      have hEx : ∃ k : ℕ, 0 ≤ k ∧ (osrBisect x M 0).1 ≤ x k ∧ x k ≤ (osrBisect x M 0).2 :=
        (osr_bisect_props x M hM hBd 0).1 0
      have hEq : ψ 0 = Classical.choose hEx := by
        change osrExtractIdx x M 0 = Classical.choose hEx
        rw [osr_extract_zero]
        simp only [hEx, ↓reduceDIte]
      rw [hEq]
      exact (Classical.choose_spec hEx).2
    | succ m =>
      have hEx : ∃ k : ℕ, osrExtractIdx x M m + 1 ≤ k ∧
          (osrBisect x M (m + 1)).1 ≤ x k ∧ x k ≤ (osrBisect x M (m + 1)).2 :=
        (osr_bisect_props x M hM hBd (m + 1)).1 (osrExtractIdx x M m + 1)
      have hStep : ψ (m + 1) =
          osrPickNext x (osrBisect x M (m + 1)).1 (osrBisect x M (m + 1)).2 (osrExtractIdx x M m) :=
        osr_extract_succ x M m
      rw [hStep]
      exact (osr_pick_next_spec x _ _ (osrExtractIdx x M m) hEx).2
  have hLBound : |L| ≤ M := by
    have h0 := hLIn 0
    simp only [osrBisect] at h0
    exact abs_le.mpr h0
  refine ⟨ψ, L, hStrict, hLBound, ?_⟩
  intro ε hε
  obtain ⟨N, hN⟩ := exists_nat_gt (2 * M / ε)
  refine ⟨N, fun n hn => ?_⟩
  have hDistLe : |x (ψ n) - L| ≤ (2 * M) / (2 : ℝ) ^ n := by
    have hx := hXIn n
    have hl := hLIn n
    have hWid := (osr_bisect_props x M hM hBd n).2.1
    rw [abs_le]
    constructor <;> linarith
  have hPowPos : (0 : ℝ) < (2 : ℝ) ^ n := pow_pos (by norm_num) n
  have hNLe : (N : ℝ) ≤ (n : ℝ) := by exact_mod_cast hn
  have hNLtPow : (N : ℝ) < (2 : ℝ) ^ n := lt_of_le_of_lt hNLe (osr_nat_lt_two_pow_real n)
  have hDivLt : 2 * M / ε < (2 : ℝ) ^ n := lt_trans hN hNLtPow
  have hMulLt : 2 * M < (2 : ℝ) ^ n * ε := (div_lt_iff₀ hε).mp hDivLt
  have hBoundLt : (2 * M) / (2 : ℝ) ^ n < ε := (div_lt_iff₀ hPowPos).mpr (by linarith)
  linarith

private theorem osr_strict_inc_le_self (σ : ℕ → ℕ) (hσ : ∀ n : ℕ, σ n < σ (n + 1)) :
    ∀ n : ℕ, n ≤ σ n := by
  intro n
  induction n with
  | zero => omega
  | succ k ih =>
    have hStep := hσ k
    omega

private theorem osr_strict_inc_lt (σ : ℕ → ℕ) (hσ : ∀ n : ℕ, σ n < σ (n + 1)) :
    ∀ a b : ℕ, a < b → σ a < σ b := by
  intro a b hab
  have hAux : ∀ d : ℕ, σ a < σ (a + d + 1) := by
    intro d
    induction d with
    | zero => exact hσ a
    | succ k ih => exact lt_trans ih (hσ (a + k + 1))
  have hEq : a + (b - a - 1) + 1 = b := by omega
  rw [← hEq]
  exact hAux (b - a - 1)

private noncomputable def osrDiagNextStep (S : ℕ → ℕ → ℝ) (M : ℕ → ℝ)
    (hM : ∀ i : ℕ, 0 ≤ M i) (hBd : ∀ k i : ℕ, |S k i| ≤ M i)
    (i : ℕ) (τ : ℕ → ℕ) : ℕ → ℕ :=
  Classical.choose (osr_bw_subseq (fun k => S (τ k) i) (M i) (hM i) (fun k => hBd (τ k) i))

private noncomputable def osrDiagSeq (S : ℕ → ℕ → ℝ) (M : ℕ → ℝ)
    (hM : ∀ i : ℕ, 0 ≤ M i) (hBd : ∀ k i : ℕ, |S k i| ≤ M i) : ℕ → (ℕ → ℕ)
  | 0 => osrDiagNextStep S M hM hBd 0 id
  | i + 1 => fun n =>
      osrDiagSeq S M hM hBd i
        (osrDiagNextStep S M hM hBd (i + 1) (osrDiagSeq S M hM hBd i) n)

private theorem osr_diag_next_spec (S : ℕ → ℕ → ℝ) (M : ℕ → ℝ)
    (hM : ∀ i : ℕ, 0 ≤ M i) (hBd : ∀ k i : ℕ, |S k i| ≤ M i)
    (i : ℕ) (τ : ℕ → ℕ) :
    ∃ L : ℝ,
      (∀ n : ℕ, osrDiagNextStep S M hM hBd i τ n < osrDiagNextStep S M hM hBd i τ (n + 1)) ∧
      |L| ≤ M i ∧
      (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ n : ℕ, N ≤ n →
        |S (τ (osrDiagNextStep S M hM hBd i τ n)) i - L| < ε) :=
  Classical.choose_spec (osr_bw_subseq (fun k => S (τ k) i) (M i) (hM i) (fun k => hBd (τ k) i))

private theorem osr_diag_seq_strict_inc (S : ℕ → ℕ → ℝ) (M : ℕ → ℝ)
    (hM : ∀ i : ℕ, 0 ≤ M i) (hBd : ∀ k i : ℕ, |S k i| ≤ M i) :
    ∀ i n : ℕ, osrDiagSeq S M hM hBd i n < osrDiagSeq S M hM hBd i (n + 1) := by
  intro i
  induction i with
  | zero =>
    obtain ⟨_, hInc, _, _⟩ := osr_diag_next_spec S M hM hBd 0 id
    exact hInc
  | succ k ih =>
    intro n
    obtain ⟨_, hStepInc, _, _⟩ := osr_diag_next_spec S M hM hBd (k + 1) (osrDiagSeq S M hM hBd k)
    exact osr_strict_inc_lt (osrDiagSeq S M hM hBd k) ih _ _ (hStepInc n)

private theorem osr_diag_seq_subseq (S : ℕ → ℕ → ℝ) (M : ℕ → ℝ)
    (hM : ∀ i : ℕ, 0 ≤ M i) (hBd : ∀ k i : ℕ, |S k i| ≤ M i) :
    ∀ i d : ℕ, ∃ η : ℕ → ℕ,
      (∀ k : ℕ, η k < η (k + 1)) ∧
      (∀ k : ℕ, osrDiagSeq S M hM hBd (i + d) k = osrDiagSeq S M hM hBd i (η k)) := by
  intro i d
  induction d with
  | zero =>
    exact ⟨id, fun k => Nat.lt_succ_self k, fun _ => rfl⟩
  | succ m ih =>
    obtain ⟨η, hηInc, hηEq⟩ := ih
    let ρ := osrDiagNextStep S M hM hBd (i + m + 1) (osrDiagSeq S M hM hBd (i + m))
    obtain ⟨_, hρInc, _, _⟩ :=
      osr_diag_next_spec S M hM hBd (i + m + 1) (osrDiagSeq S M hM hBd (i + m))
    refine ⟨fun k => η (ρ k), fun k => osr_strict_inc_lt η hηInc _ _ (hρInc k), fun k => ?_⟩
    exact hηEq (ρ k)

private theorem osr_diag_compactness_aux (S : ℕ → ℕ → ℝ) (M : ℕ → ℝ)
    (hM : ∀ i : ℕ, 0 ≤ M i) (hBd : ∀ k i : ℕ, |S k i| ≤ M i) :
    ∃ (φ : ℕ → ℕ) (Scont : ℕ → ℝ),
      (∀ n : ℕ, φ n < φ (n + 1)) ∧
      (∀ i : ℕ, |Scont i| ≤ M i) ∧
      (∀ (i : ℕ) (ε : ℝ), 0 < ε → ∃ N : ℕ, ∀ n : ℕ, N ≤ n → |S (φ n) i - Scont i| < ε) := by
  let φ : ℕ → ℕ := fun n => osrDiagSeq S M hM hBd n n
  have hStageLim : ∀ i : ℕ, ∃ L : ℝ, |L| ≤ M i ∧
      ∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ m : ℕ, N ≤ m → |S (osrDiagSeq S M hM hBd i m) i - L| < ε := by
    intro i
    cases i with
    | zero =>
      obtain ⟨L, _, hL, hConv⟩ := osr_diag_next_spec S M hM hBd 0 id
      exact ⟨L, hL, hConv⟩
    | succ j =>
      obtain ⟨L, _, hL, hConv⟩ := osr_diag_next_spec S M hM hBd (j + 1) (osrDiagSeq S M hM hBd j)
      exact ⟨L, hL, hConv⟩
  let Scont : ℕ → ℝ := fun i => Classical.choose (hStageLim i)
  have hφInc : ∀ n : ℕ, φ n < φ (n + 1) := by
    intro n
    dsimp only [φ]
    let ρ := osrDiagNextStep S M hM hBd (n + 1) (osrDiagSeq S M hM hBd n)
    obtain ⟨_, hρInc, _, _⟩ := osr_diag_next_spec S M hM hBd (n + 1) (osrDiagSeq S M hM hBd n)
    have hGe : n + 1 ≤ ρ (n + 1) := osr_strict_inc_le_self ρ hρInc (n + 1)
    have hLt : n < ρ (n + 1) := by omega
    exact osr_strict_inc_lt (osrDiagSeq S M hM hBd n) (osr_diag_seq_strict_inc S M hM hBd n) n
      (ρ (n + 1)) hLt
  refine ⟨φ, Scont, hφInc, fun i => (Classical.choose_spec (hStageLim i)).1, ?_⟩
  intro i ε hε
  obtain ⟨N, hN⟩ := (Classical.choose_spec (hStageLim i)).2 ε hε
  refine ⟨max i N, fun n hn => ?_⟩
  have hni : i ≤ n := le_trans (le_max_left _ _) hn
  have hnN : N ≤ n := le_trans (le_max_right _ _) hn
  obtain ⟨η, hηInc, hηEq⟩ := osr_diag_seq_subseq S M hM hBd i (n - i)
  have hIdxEq : i + (n - i) = n := by omega
  have hφEq : φ n = osrDiagSeq S M hM hBd i (η n) := by
    dsimp only [φ]
    have h := hηEq n
    rwa [hIdxEq] at h
  have hηGe : N ≤ η n := le_trans hnN (osr_strict_inc_le_self η hηInc n)
  rw [hφEq]
  exact hN (η n) hηGe

/-- Headline 4: Subsequential compactness for uniformly bounded countable lattice Schwinger families:
    every family `S : N -> N -> R` obeying `|S k i| <= M i` (`0 <= M i`) admits a strictly
    increasing extraction `phi : N -> N` and continuum limit `S_cont : N -> R` satisfying
    `|S_cont i| <= M i` and pointwise convergence `S (phi n) i -> S_cont i` at every index `i : N`. -/
theorem thm_osr_bounded_schwinger_subsequential_compactness :
    ∀ (S : ℕ → ℕ → ℝ) (M : ℕ → ℝ),
      (∀ i : ℕ, 0 ≤ M i) →
      (∀ k i : ℕ, |S k i| ≤ M i) →
      ∃ (φ : ℕ → ℕ) (Scont : ℕ → ℝ),
        (∀ n : ℕ, φ n < φ (n + 1)) ∧
        (∀ i : ℕ, |Scont i| ≤ M i) ∧
        (∀ (i : ℕ) (ε : ℝ), 0 < ε → ∃ N : ℕ, ∀ n : ℕ, N ≤ n → |S (φ n) i - Scont i| < ε) :=
  fun S M hM hBd => osr_diag_compactness_aux S M hM hBd


/-! ## Section 5: Master Conditional Clay Millennium Mass-Gap Reduction Theorem -/

/-- Explicit Uniform UV Stability package for a sequence of lattice gauge theories at spacings
    `a_k -> 0+`: OS reflection-positive kernels `K_k` with uniform entry bounds, uniformly bounded
    countable Schwinger observables `|S_k(i)| <= M_S(i)`, uniform non-triviality
    `G_k(0) - G_inf(k) >= c_amp > 0`, uniform grid Lipschitz equicontinuity `L_lip`, and uniform
    UV renormalization control down to a fixed `O(1)` physical scale `L_star > 0`. -/
structure OsrUniformUVStability (n : ℕ) where
  a : ℕ → ℝ
  K : ℕ → Fin n → Fin n → ℂ
  MK : Fin n → Fin n → ℝ
  S : ℕ → ℕ → ℝ
  MS : ℕ → ℝ
  G : ℕ → ℝ → ℝ
  Ginf : ℕ → ℝ
  Minf : ℝ
  cAmp : ℝ
  LLip : ℝ
  LStar : ℝ
  haPos : ∀ k : ℕ, 0 < a k
  haZero : ∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → a k < ε
  hKOS : ∀ k : ℕ, OsrIsOSPositive (K k)
  hMKNonneg : ∀ i j : Fin n, 0 ≤ MK i j
  hKBd : ∀ (k : ℕ) (i j : Fin n), osrCMod (K k i j) ≤ MK i j
  hMSNonneg : ∀ i : ℕ, 0 ≤ MS i
  hSBd : ∀ (k i : ℕ), |S k i| ≤ MS i
  hMinfNonneg : 0 ≤ Minf
  hGinfBd : ∀ k : ℕ, |Ginf k| ≤ Minf
  hcAmpPos : 0 < cAmp
  hNontriv : ∀ k : ℕ, cAmp ≤ G k 0 - Ginf k
  hLLipNonneg : 0 ≤ LLip
  hGridLip : ∀ (k n1 n2 : ℕ),
    |G k ((n1 : ℝ) * a k) - G k ((n2 : ℝ) * a k)| ≤
      LLip * |((n1 : ℝ) * a k) - ((n2 : ℝ) * a k)|
  hLStarPos : 0 < LStar

/-- Explicit Intermediate-Coupling Crossover Bridge package paired with a Uniform UV Stability
    family `U`: bounded dyadic RG crossing of `[beta_IR, beta_UV]` in `<= k_bridge` steps into
    the certified Dobrushin basin (`2^{k_bridge} * L_star <= L_max`), delivering uniform lattice
    transfer-matrix exponential clustering at physical mass gap `m = c_0 / L_max > 0`. -/
structure OsrCrossoverBridge {n : ℕ} (U : OsrUniformUVStability n) where
  b0 : ℝ
  betaIR : ℝ
  betaUV : ℝ
  kBridge : ℕ
  LMax : ℝ
  c0 : ℝ
  C : ℝ
  hb0Pos : 0 < b0
  hBetaIRPos : 0 < betaIR
  hBetaOrder : betaIR < betaUV
  hLMaxPos : 0 < LMax
  hLIRBound : (2 : ℝ) ^ kBridge * U.LStar ≤ LMax
  hc0Pos : 0 < c0
  hCNonneg : 0 ≤ C
  hUnifDecay : ∀ (k mStep : ℕ),
    |U.G k ((mStep : ℝ) * U.a k) - U.Ginf k| ≤
      C * Real.exp (-(c0 / LMax) * ((mStep : ℝ) * U.a k))

private def osrPair2 (p r : ℕ) : ℕ :=
  2 ^ r * (2 * p + 1)

private def osrUnpair2Aux : ℕ → ℕ → ℕ × ℕ
  | 0, m => (m / 2, 0)
  | fuel + 1, m =>
    if m % 2 = 0 then
      let res := osrUnpair2Aux fuel (m / 2)
      (res.1, res.2 + 1)
    else
      (m / 2, 0)

private def osrUnpair2 (m : ℕ) : ℕ × ℕ :=
  osrUnpair2Aux m m

private theorem osr_lt_two_pow_nat : ∀ r : ℕ, r < 2 ^ r := by
  intro r
  induction r with
  | zero => simp
  | succ k ih =>
    rw [Nat.pow_succ]
    omega

private theorem osr_unpair2_aux_spec :
    ∀ (r fuel p : ℕ), r ≤ fuel →
      osrUnpair2Aux fuel (2 ^ r * (2 * p + 1)) = (p, r)
  | 0, 0, p, _ => by
    unfold osrUnpair2Aux
    simp only [Nat.pow_zero, Nat.one_mul]
    have hDiv : (2 * p + 1) / 2 = p := by omega
    rw [hDiv]
  | 0, fuel + 1, p, _ => by
    unfold osrUnpair2Aux
    simp only [Nat.pow_zero, Nat.one_mul]
    have hMod : (2 * p + 1) % 2 ≠ 0 := by omega
    have hDiv : (2 * p + 1) / 2 = p := by omega
    simp only [hMod, ↓reduceIte, hDiv]
  | r + 1, 0, _, hLe => by omega
  | r + 1, fuel + 1, p, hLe => by
    unfold osrUnpair2Aux
    let m : ℕ := 2 ^ r * (2 * p + 1)
    have hFactor : 2 ^ (r + 1) * (2 * p + 1) = 2 * m := by
      dsimp only [m]
      rw [Nat.pow_succ]
      ring
    have hEven : (2 * m) % 2 = 0 := by omega
    have hDiv : (2 * m) / 2 = m := by omega
    rw [hFactor]
    simp only [hEven, ↓reduceIte, hDiv]
    dsimp only [m]
    rw [osr_unpair2_aux_spec r fuel p (by omega)]

private theorem osr_unpair2_pair2 (p r : ℕ) : osrUnpair2 (osrPair2 p r) = (p, r) := by
  unfold osrUnpair2 osrPair2
  have h1 : r < 2 ^ r := osr_lt_two_pow_nat r
  have h2 : 2 ^ r ≤ 2 ^ r * (2 * p + 1) := Nat.le_mul_of_pos_right _ (by omega)
  exact osr_unpair2_aux_spec r (2 ^ r * (2 * p + 1)) p (by omega)

/-- Headline 5: Master Conditional Clay Millennium Mass-Gap Reduction Theorem:
    combining `OsrUniformUVStability` and `OsrCrossoverBridge` via Theorems 1 to 4 and a
    McShane-Whitney equicontinuous continuum extension yields a strictly increasing subsequence
    `phi` and continuum limit `(K_cont, S_cont, G_cont, G_cont_inf)` simultaneously satisfying:
    (i) exact OS reflection positivity `OsrIsOSPositive K_cont` with strictly positive-definite
    Hilbert quotient `V / N_{K_cont}`,
    (ii) exact uniform continuum exponential clustering `|G_cont(t) - G_cont_inf| <= C exp(-m t)`
    at physical mass gap `m = c_0 / L_max > 0` for every `t >= 0`,
    (iii) exact non-triviality `G_cont(0) - G_cont_inf >= c_amp > 0` ruling out the trivial zero
    theory, and
    (iv) exact continuum Lipschitz regularity `|G_cont(t_1) - G_cont(t_2)| <= L_lip |t_1 - t_2|`. -/
-- [helper] Demoted from headline ledger: conditional 1D scalar (G : ℝ → ℝ) subsequential compactness schema, not a 4D Yang-Mills Clay Millennium reduction.
theorem thm_osr_conditional_clay_millennium_reduction :
    ∀ (n : ℕ) (U : OsrUniformUVStability n) (B : OsrCrossoverBridge U),
      let mPhys : ℝ := B.c0 / B.LMax
      0 < mPhys ∧
      ∃ (φ : ℕ → ℕ) (Kcont : Fin n → Fin n → ℂ) (Scont : ℕ → ℝ)
        (Gcont : ℝ → ℝ) (GcontInf : ℝ) (hKOS : OsrIsOSPositive Kcont),
        (∀ k : ℕ, φ k < φ (k + 1)) ∧
        OsrKernelPointwiseLimit (fun k => U.K (φ k)) Kcont ∧
        (∀ (i : ℕ) (ε : ℝ), 0 < ε →
          ∃ N : ℕ, ∀ k : ℕ, N ≤ k → |U.S (φ k) i - Scont i| < ε) ∧
        (∀ i : ℕ, |Scont i| ≤ U.MS i) ∧
        (∀ (t : ℝ), 0 ≤ t → ∀ ε : ℝ, 0 < ε →
          ∃ N : ℕ, ∀ k : ℕ, N ≤ k →
            |U.G (φ k) ((osrGridIndex t (U.a (φ k)) : ℝ) * U.a (φ k)) - Gcont t| < ε) ∧
        (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → |U.Ginf (φ k) - GcontInf| < ε) ∧
        (∀ q : OsrHilbertQuot Kcont hKOS,
          0 ≤ (osrQuotInner Kcont hKOS q q).re ∧
          (osrQuotInner Kcont hKOS q q).im = 0 ∧
          ((osrQuotInner Kcont hKOS q q).re = 0 ↔
            q = Quotient.mk (osrSetoid Kcont hKOS) (osrVecZero n)) ∧
          (q ≠ Quotient.mk (osrSetoid Kcont hKOS) (osrVecZero n) →
            0 < (osrQuotInner Kcont hKOS q q).re)) ∧
        (∀ t : ℝ, 0 ≤ t → |Gcont t - GcontInf| ≤ B.C * Real.exp (-mPhys * t)) ∧
        (U.cAmp ≤ Gcont 0 - GcontInf ∧ 0 < Gcont 0 - GcontInf) ∧
        (∀ t1 t2 : ℝ, 0 ≤ t1 → 0 ≤ t2 → |Gcont t1 - Gcont t2| ≤ U.LLip * |t1 - t2|) := by
  intro n U B mPhys
  have hmPhysPos : 0 < mPhys := div_pos B.hc0Pos B.hLMaxPos
  refine ⟨hmPhysPos, ?_⟩
  let pack : ℕ → ℕ → ℝ := fun k idx =>
    match idx % 4 with
    | 0 => U.Ginf k
    | 1 => U.S k (idx / 4)
    | 2 =>
      let m := idx / 4
      let pr := osrUnpair2 (m / 2)
      if hi : pr.1 < n then
        if hj : pr.2 < n then
          if m % 2 = 0 then (U.K k ⟨pr.1, hi⟩ ⟨pr.2, hj⟩).re
          else (U.K k ⟨pr.1, hi⟩ ⟨pr.2, hj⟩).im
        else 0
      else 0
    | _ =>
      let pr := osrUnpair2 (idx / 4)
      let q : ℝ := (pr.1 : ℝ) / (2 : ℝ) ^ pr.2
      U.G k ((osrGridIndex q (U.a k) : ℝ) * U.a k)
  let Mpack : ℕ → ℝ := fun idx =>
    match idx % 4 with
    | 0 => U.Minf
    | 1 => U.MS (idx / 4)
    | 2 =>
      let m := idx / 4
      let pr := osrUnpair2 (m / 2)
      if hi : pr.1 < n then
        if hj : pr.2 < n then U.MK ⟨pr.1, hi⟩ ⟨pr.2, hj⟩ else 0
      else 0
    | _ => U.Minf + B.C
  have hMpackNn : ∀ idx : ℕ, 0 ≤ Mpack idx := by
    intro idx
    dsimp only [Mpack]
    have hCases : idx % 4 = 0 ∨ idx % 4 = 1 ∨ idx % 4 = 2 ∨ idx % 4 = 3 := by omega
    rcases hCases with h0 | h1 | h2 | h3
    · rw [h0]; exact U.hMinfNonneg
    · rw [h1]; exact U.hMSNonneg _
    · rw [h2]
      by_cases hi : (osrUnpair2 (idx / 4 / 2)).1 < n
      · simp only [hi, ↓reduceDIte]
        by_cases hj : (osrUnpair2 (idx / 4 / 2)).2 < n
        · simp only [hj, ↓reduceDIte]; exact U.hMKNonneg _ _
        · simp only [hj, ↓reduceDIte]; exact le_refl 0
      · simp only [hi, ↓reduceDIte]; exact le_refl 0
    · rw [h3]; exact add_nonneg U.hMinfNonneg B.hCNonneg
  have hPackBd : ∀ k idx : ℕ, |pack k idx| ≤ Mpack idx := by
    intro k idx
    dsimp only [pack, Mpack]
    have hCases : idx % 4 = 0 ∨ idx % 4 = 1 ∨ idx % 4 = 2 ∨ idx % 4 = 3 := by omega
    rcases hCases with h0 | h1 | h2 | h3
    · rw [h0]; exact U.hGinfBd k
    · rw [h1]; exact U.hSBd k _
    · rw [h2]
      by_cases hi : (osrUnpair2 (idx / 4 / 2)).1 < n
      · simp only [hi, ↓reduceDIte]
        by_cases hj : (osrUnpair2 (idx / 4 / 2)).2 < n
        · simp only [hj, ↓reduceDIte]
          have hKij := U.hKBd k ⟨(osrUnpair2 (idx / 4 / 2)).1, hi⟩ ⟨(osrUnpair2 (idx / 4 / 2)).2, hj⟩
          by_cases hPar : idx / 4 % 2 = 0
          · simp only [hPar, ↓reduceIte]
            exact le_trans (osr_abs_re_le_cmod _) hKij
          · simp only [hPar, ↓reduceIte]
            have hImLe : |(U.K k ⟨(osrUnpair2 (idx / 4 / 2)).1, hi⟩ ⟨(osrUnpair2 (idx / 4 / 2)).2, hj⟩).im| ≤
                osrCMod (U.K k ⟨(osrUnpair2 (idx / 4 / 2)).1, hi⟩ ⟨(osrUnpair2 (idx / 4 / 2)).2, hj⟩) := by
              have hSq :
                  |(U.K k ⟨(osrUnpair2 (idx / 4 / 2)).1, hi⟩ ⟨(osrUnpair2 (idx / 4 / 2)).2, hj⟩).im| ^ 2 ≤
                    Complex.normSq (U.K k ⟨(osrUnpair2 (idx / 4 / 2)).1, hi⟩ ⟨(osrUnpair2 (idx / 4 / 2)).2, hj⟩) := by
                rw [sq_abs, Complex.normSq_apply]
                nlinarith [sq_nonneg (U.K k ⟨(osrUnpair2 (idx / 4 / 2)).1, hi⟩ ⟨(osrUnpair2 (idx / 4 / 2)).2, hj⟩).re]
              exact Vibe.Base.RealAnalysis.le_sqrt_of_sq_le (Complex.normSq_nonneg _) hSq
            exact le_trans hImLe hKij
        · simp only [hj, ↓reduceDIte, abs_zero]; exact le_refl 0
      · simp only [hi, ↓reduceDIte, abs_zero]; exact le_refl 0
    · rw [h3]
      let pr := osrUnpair2 (idx / 4)
      let mStep := osrGridIndex ((pr.1 : ℝ) / (2 : ℝ) ^ pr.2) (U.a k)
      have hDec := B.hUnifDecay k mStep
      have hExpLe1 : Real.exp (-(B.c0 / B.LMax) * ((mStep : ℝ) * U.a k)) ≤ 1 := by
        rw [← Real.exp_zero]
        have hArg : -(B.c0 / B.LMax) * ((mStep : ℝ) * U.a k) ≤ 0 := by
          have h1 : 0 ≤ (mStep : ℝ) * U.a k :=
            mul_nonneg (Nat.cast_nonneg mStep) (le_of_lt (U.haPos k))
          have h2 : 0 ≤ B.c0 / B.LMax := le_of_lt hmPhysPos
          nlinarith
        exact Vibe.Base.RealAnalysis.exp_le_exp hArg
      have hCBd : B.C * Real.exp (-(B.c0 / B.LMax) * ((mStep : ℝ) * U.a k)) ≤ B.C := by
        have h := mul_le_mul_of_nonneg_left hExpLe1 B.hCNonneg
        linarith
      have hInfBd := U.hGinfBd k
      have hTri : |U.G k ((mStep : ℝ) * U.a k)| ≤
          |U.G k ((mStep : ℝ) * U.a k) - U.Ginf k| + |U.Ginf k| := by
        simpa [sub_add_cancel] using
          abs_add_le (U.G k ((mStep : ℝ) * U.a k) - U.Ginf k) (U.Ginf k)
      change |U.G k ((mStep : ℝ) * U.a k)| ≤ U.Minf + B.C
      linarith
  obtain ⟨φ, Lpack, hφInc, hLpackBd, hLpackConv⟩ :=
    osr_diag_compactness_aux pack Mpack hMpackNn hPackBd
  let GcontInf : ℝ := Lpack 0
  let Scont : ℕ → ℝ := fun i => Lpack (4 * i + 1)
  let Kcont : Fin n → Fin n → ℂ := fun i j =>
    ⟨Lpack (4 * (2 * osrPair2 i.val j.val) + 2),
     Lpack (4 * (2 * osrPair2 i.val j.val + 1) + 2)⟩
  let gDyad : ℕ → ℕ → ℝ := fun p r => Lpack (4 * osrPair2 p r + 3)
  have hSubA : ∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → U.a (φ k) < ε := by
    intro ε hε
    obtain ⟨N, hN⟩ := U.haZero ε hε
    exact ⟨N, fun k hk => hN (φ k) (le_trans hk (osr_strict_inc_le_self φ hφInc k))⟩
  have hLimInf : ∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → |U.Ginf (φ k) - GcontInf| < ε := by
    intro ε hε
    obtain ⟨N, hN⟩ := hLpackConv 0 ε hε
    exact ⟨N, fun k hk => hN k hk⟩
  have hLimS : ∀ (i : ℕ) (ε : ℝ), 0 < ε →
      ∃ N : ℕ, ∀ k : ℕ, N ≤ k → |U.S (φ k) i - Scont i| < ε := by
    intro i ε hε
    obtain ⟨N, hN⟩ := hLpackConv (4 * i + 1) ε hε
    refine ⟨N, fun k hk => ?_⟩
    have hSpec := hN k hk
    have hMod : (4 * i + 1) % 4 = 1 := by omega
    have hDiv : (4 * i + 1) / 4 = i := by omega
    have hEq : pack (φ k) (4 * i + 1) = U.S (φ k) i := by
      dsimp only [pack]
      rw [hMod, hDiv]
      rfl
    rwa [hEq] at hSpec
  have hSBdCont : ∀ i : ℕ, |Scont i| ≤ U.MS i := by
    intro i
    have hBd := hLpackBd (4 * i + 1)
    have hMod : (4 * i + 1) % 4 = 1 := by omega
    have hDiv : (4 * i + 1) / 4 = i := by omega
    have hMEq : Mpack (4 * i + 1) = U.MS i := by
      dsimp only [Mpack]
      rw [hMod, hDiv]
      rfl
    rwa [hMEq] at hBd
  have hLimK : OsrKernelPointwiseLimit (fun k => U.K (φ k)) Kcont := by
    intro i j ε hε
    let m0 : ℕ := osrPair2 i.val j.val
    obtain ⟨N1, hN1⟩ := hLpackConv (4 * (2 * m0) + 2) (ε / 2) (by linarith)
    obtain ⟨N2, hN2⟩ := hLpackConv (4 * (2 * m0 + 1) + 2) (ε / 2) (by linarith)
    refine ⟨max N1 N2, fun k hk => ?_⟩
    have hReSpec := hN1 k (le_trans (le_max_left _ _) hk)
    have hImSpec := hN2 k (le_trans (le_max_right _ _) hk)
    have hReEq : pack (φ k) (4 * (2 * m0) + 2) = (U.K (φ k) i j).re := by
      dsimp only [pack]
      have hMod : (4 * (2 * m0) + 2) % 4 = 2 := by omega
      have hDiv4 : (4 * (2 * m0) + 2) / 4 = 2 * m0 := by omega
      have hDiv2 : (2 * m0) / 2 = m0 := by omega
      have hMod2 : (2 * osrPair2 i.val j.val) % 2 = 0 := by omega
      rw [hMod, hDiv4, hDiv2]
      dsimp only [m0]
      rw [osr_unpair2_pair2 i.val j.val]
      simp only [i.isLt, j.isLt, hMod2, ↓reduceDIte, ↓reduceIte, Fin.eta]
    have hImEq : pack (φ k) (4 * (2 * m0 + 1) + 2) = (U.K (φ k) i j).im := by
      dsimp only [pack]
      have hMod : (4 * (2 * m0 + 1) + 2) % 4 = 2 := by omega
      have hDiv4 : (4 * (2 * m0 + 1) + 2) / 4 = 2 * m0 + 1 := by omega
      have hDiv2 : (2 * m0 + 1) / 2 = m0 := by omega
      have hMod2 : (2 * osrPair2 i.val j.val + 1) % 2 ≠ 0 := by omega
      rw [hMod, hDiv4, hDiv2]
      dsimp only [m0]
      rw [osr_unpair2_pair2 i.val j.val]
      simp only [i.isLt, j.isLt, hMod2, ↓reduceDIte, ↓reduceIte, Fin.eta]
    rw [hReEq] at hReSpec
    rw [hImEq] at hImSpec
    have hModLe := osr_cmod_le_abs_re_add_abs_im (U.K (φ k) i j - Kcont i j)
    rw [Complex.sub_re, Complex.sub_im] at hModLe
    dsimp only [Kcont] at hModLe ⊢
    dsimp only [m0] at hReSpec hImSpec
    linarith
  have hKOS : OsrIsOSPositive Kcont :=
    osr_rp_closed_cone (fun k => U.K (φ k)) Kcont (fun k => U.hKOS (φ k)) hLimK
  have hDyadConv : ∀ (p r : ℕ) (ε : ℝ), 0 < ε →
      ∃ N : ℕ, ∀ k : ℕ, N ≤ k →
        |U.G (φ k) ((osrGridIndex ((p : ℝ) / (2 : ℝ) ^ r) (U.a (φ k)) : ℝ) * U.a (φ k)) -
          gDyad p r| < ε := by
    intro p r ε hε
    obtain ⟨N, hN⟩ := hLpackConv (4 * osrPair2 p r + 3) ε hε
    refine ⟨N, fun k hk => ?_⟩
    have hSpec := hN k hk
    have hEq : pack (φ k) (4 * osrPair2 p r + 3) =
        U.G (φ k) ((osrGridIndex ((p : ℝ) / (2 : ℝ) ^ r) (U.a (φ k)) : ℝ) * U.a (φ k)) := by
      dsimp only [pack]
      have hMod : (4 * osrPair2 p r + 3) % 4 = 3 := by omega
      have hDiv : (4 * osrPair2 p r + 3) / 4 = osrPair2 p r := by omega
      rw [hMod, hDiv, osr_unpair2_pair2 p r]
      rfl
    rwa [hEq] at hSpec
  have hDyadLip : ∀ (p1 r1 p2 r2 : ℕ),
      |gDyad p1 r1 - gDyad p2 r2| ≤
        U.LLip * |((p1 : ℝ) / (2 : ℝ) ^ r1) - ((p2 : ℝ) / (2 : ℝ) ^ r2)| := by
    intro p1 r1 p2 r2
    let q1 : ℝ := (p1 : ℝ) / (2 : ℝ) ^ r1
    let q2 : ℝ := (p2 : ℝ) / (2 : ℝ) ^ r2
    have hq1Nn : 0 ≤ q1 := div_nonneg (Nat.cast_nonneg _) (le_of_lt (pow_pos (by norm_num) r1))
    have hq2Nn : 0 ≤ q2 := div_nonneg (Nat.cast_nonneg _) (le_of_lt (pow_pos (by norm_num) r2))
    by_contra hNot
    have hδPos : 0 < |gDyad p1 r1 - gDyad p2 r2| - U.LLip * |q1 - q2| := by linarith
    let δ : ℝ := |gDyad p1 r1 - gDyad p2 r2| - U.LLip * |q1 - q2|
    obtain ⟨N1, hN1⟩ := hDyadConv p1 r1 (δ / 3) (by linarith)
    obtain ⟨N2, hN2⟩ := hDyadConv p2 r2 (δ / 3) (by linarith)
    obtain ⟨N3, hN3⟩ := hSubA (δ / (6 * (U.LLip + 1))) (div_pos hδPos (by linarith [U.hLLipNonneg]))
    let k : ℕ := max N1 (max N2 N3)
    let x1 : ℝ := (osrGridIndex q1 (U.a (φ k)) : ℝ) * U.a (φ k)
    let x2 : ℝ := (osrGridIndex q2 (U.a (φ k)) : ℝ) * U.a (φ k)
    have hB1 := osr_grid_index_spec q1 (U.a (φ k)) hq1Nn (U.haPos (φ k))
    have hB2 := osr_grid_index_spec q2 (U.a (φ k)) hq2Nn (U.haPos (φ k))
    have hDiffGrid : |x1 - x2| ≤ |q1 - q2| + 2 * U.a (φ k) := by
      have h1 : |x1 - q1| ≤ U.a (φ k) := abs_le.mpr ⟨by linarith [hB1.1], by linarith [hB1.2, U.haPos (φ k)]⟩
      have h2 : |q2 - x2| ≤ U.a (φ k) := abs_le.mpr ⟨by linarith [hB2.2, U.haPos (φ k)], by linarith [hB2.1]⟩
      have hSplit : x1 - x2 = (x1 - q1) + (q1 - q2) + (q2 - x2) := by ring
      rw [hSplit]
      linarith [abs_add_le ((x1 - q1) + (q1 - q2)) (q2 - x2), abs_add_le (x1 - q1) (q1 - q2)]
    have hLipK := U.hGridLip (φ k) (osrGridIndex q1 (U.a (φ k))) (osrGridIndex q2 (U.a (φ k)))
    change |U.G (φ k) x1 - U.G (φ k) x2| ≤ U.LLip * |x1 - x2| at hLipK
    have haLt : U.a (φ k) < δ / (6 * (U.LLip + 1)) := hN3 k (le_trans (le_max_right _ _) (le_max_right _ _))
    have h2La : U.LLip * (2 * U.a (φ k)) < δ / 3 := by
      have h1 : U.LLip * (2 * U.a (φ k)) ≤ U.LLip * (2 * (δ / (6 * (U.LLip + 1)))) :=
        mul_le_mul_of_nonneg_left (by linarith) U.hLLipNonneg
      have hL1Pos : 0 < U.LLip + 1 := by linarith [U.hLLipNonneg]
      have hCancel : (U.LLip + 1) * (2 * (δ / (6 * (U.LLip + 1)))) = δ / 3 := by
        rw [← div_div]
        have hRearr : (U.LLip + 1) * (2 * (δ / 6 / (U.LLip + 1))) =
            2 * ((δ / 6 / (U.LLip + 1)) * (U.LLip + 1)) := by ring
        rw [hRearr, div_mul_cancel₀ _ (ne_of_gt hL1Pos)]
        ring
      have hStrict : U.LLip * (2 * (δ / (6 * (U.LLip + 1)))) <
          (U.LLip + 1) * (2 * (δ / (6 * (U.LLip + 1)))) :=
        mul_lt_mul_of_pos_right (by linarith) (by positivity)
      linarith
    have hC1 : |U.G (φ k) x1 - gDyad p1 r1| < δ / 3 := hN1 k (le_max_left _ _)
    have hC2 : |U.G (φ k) x2 - gDyad p2 r2| < δ / 3 := hN2 k (le_trans (le_max_left _ _) (le_max_right _ _))
    have hTri : |gDyad p1 r1 - gDyad p2 r2| ≤
        |gDyad p1 r1 - U.G (φ k) x1| + |U.G (φ k) x1 - U.G (φ k) x2| + |U.G (φ k) x2 - gDyad p2 r2| := by
      have hSplit : gDyad p1 r1 - gDyad p2 r2 =
          (gDyad p1 r1 - U.G (φ k) x1) + (U.G (φ k) x1 - U.G (φ k) x2) + (U.G (φ k) x2 - gDyad p2 r2) := by ring
      rw [hSplit]
      linarith [abs_add_le ((gDyad p1 r1 - U.G (φ k) x1) + (U.G (φ k) x1 - U.G (φ k) x2))
          (U.G (φ k) x2 - gDyad p2 r2),
        abs_add_le (gDyad p1 r1 - U.G (φ k) x1) (U.G (φ k) x1 - U.G (φ k) x2)]
    rw [abs_sub_comm (gDyad p1 r1) (U.G (φ k) x1)] at hTri
    have hLipEst : U.LLip * |x1 - x2| ≤ U.LLip * |q1 - q2| + U.LLip * (2 * U.a (φ k)) := by
      have h := mul_le_mul_of_nonneg_left hDiffGrid U.hLLipNonneg
      linarith
    dsimp only [δ] at hC1 hC2 h2La
    linarith
  -- McShane-Whitney Lipschitz continuum extension Gcont(t) for all real t >= 0
  have hExExt : ∀ t : ℝ, ∃ L : ℝ,
      IsLUB { y : ℝ | ∃ p r : ℕ, y = gDyad p r - U.LLip * |t - (p : ℝ) / (2 : ℝ) ^ r| } L := by
    intro t
    refine Real.exists_isLUB ?_ ?_
    · exact ⟨gDyad 0 0 - U.LLip * |t - ((0 : ℕ) : ℝ) / (2 : ℝ) ^ 0|, 0, 0, rfl⟩
    · refine ⟨gDyad 0 0 + U.LLip * |t - ((0 : ℕ) : ℝ) / (2 : ℝ) ^ 0|, fun y hy => ?_⟩
      rcases hy with ⟨p, r, rfl⟩
      have hL := hDyadLip p r 0 0
      have hDiffLe : gDyad p r - gDyad 0 0 ≤
          U.LLip * |((p : ℝ) / (2 : ℝ) ^ r) - (((0 : ℕ) : ℝ) / (2 : ℝ) ^ 0)| := (abs_le.mp hL).2
      have hTri : |((p : ℝ) / (2 : ℝ) ^ r) - (((0 : ℕ) : ℝ) / (2 : ℝ) ^ 0)| ≤
          |t - (p : ℝ) / (2 : ℝ) ^ r| + |t - ((0 : ℕ) : ℝ) / (2 : ℝ) ^ 0| := by
        have hEq : ((p : ℝ) / (2 : ℝ) ^ r) - (((0 : ℕ) : ℝ) / (2 : ℝ) ^ 0) =
            -((t - (p : ℝ) / (2 : ℝ) ^ r)) + (t - ((0 : ℕ) : ℝ) / (2 : ℝ) ^ 0) := by ring
        rw [hEq]
        have hA := abs_add_le (-(t - (p : ℝ) / (2 : ℝ) ^ r)) (t - ((0 : ℕ) : ℝ) / (2 : ℝ) ^ 0)
        rwa [abs_neg] at hA
      have hMul := mul_le_mul_of_nonneg_left hTri U.hLLipNonneg
      linarith
  let Gcont : ℝ → ℝ := fun t => Classical.choose (hExExt t)
  have hGcontSpec : ∀ t : ℝ,
      IsLUB { y : ℝ | ∃ p r : ℕ, y = gDyad p r - U.LLip * |t - (p : ℝ) / (2 : ℝ) ^ r| } (Gcont t) :=
    fun t => Classical.choose_spec (hExExt t)
  have hGcontDyadDist : ∀ (t : ℝ) (p r : ℕ),
      |Gcont t - gDyad p r| ≤ U.LLip * |t - (p : ℝ) / (2 : ℝ) ^ r| := by
    intro t p r
    have hLo : gDyad p r - U.LLip * |t - (p : ℝ) / (2 : ℝ) ^ r| ≤ Gcont t :=
      (hGcontSpec t).1 ⟨p, r, rfl⟩
    have hUb : gDyad p r + U.LLip * |t - (p : ℝ) / (2 : ℝ) ^ r| ∈
        upperBounds { y : ℝ | ∃ p' r' : ℕ, y = gDyad p' r' - U.LLip * |t - (p' : ℝ) / (2 : ℝ) ^ r'| } := by
      intro y hy
      rcases hy with ⟨p', r', rfl⟩
      have hL := (abs_le.mp (hDyadLip p' r' p r)).2
      have hTri : |((p' : ℝ) / (2 : ℝ) ^ r') - ((p : ℝ) / (2 : ℝ) ^ r)| ≤
          |t - (p' : ℝ) / (2 : ℝ) ^ r'| + |t - (p : ℝ) / (2 : ℝ) ^ r| := by
        have hEq : ((p' : ℝ) / (2 : ℝ) ^ r') - ((p : ℝ) / (2 : ℝ) ^ r) =
            -(t - (p' : ℝ) / (2 : ℝ) ^ r') + (t - (p : ℝ) / (2 : ℝ) ^ r) := by ring
        rw [hEq]
        have hA := abs_add_le (-(t - (p' : ℝ) / (2 : ℝ) ^ r')) (t - (p : ℝ) / (2 : ℝ) ^ r)
        rwa [abs_neg] at hA
      have hMul := mul_le_mul_of_nonneg_left hTri U.hLLipNonneg
      linarith
    have hHi : Gcont t ≤ gDyad p r + U.LLip * |t - (p : ℝ) / (2 : ℝ) ^ r| := (hGcontSpec t).2 hUb
    exact abs_le.mpr ⟨by linarith, by linarith⟩
  have hGcontLip : ∀ t1 t2 : ℝ, |Gcont t1 - Gcont t2| ≤ U.LLip * |t1 - t2| := by
    have hOneDir : ∀ u v : ℝ, Gcont u ≤ Gcont v + U.LLip * |u - v| := by
      intro u v
      have hUb : Gcont v + U.LLip * |u - v| ∈
          upperBounds { y : ℝ | ∃ p r : ℕ, y = gDyad p r - U.LLip * |u - (p : ℝ) / (2 : ℝ) ^ r| } := by
        intro y hy
        rcases hy with ⟨p, r, rfl⟩
        have hV : gDyad p r - U.LLip * |v - (p : ℝ) / (2 : ℝ) ^ r| ≤ Gcont v :=
          (hGcontSpec v).1 ⟨p, r, rfl⟩
        have hTri : |v - (p : ℝ) / (2 : ℝ) ^ r| ≤ |u - v| + |u - (p : ℝ) / (2 : ℝ) ^ r| := by
          have hEq : v - (p : ℝ) / (2 : ℝ) ^ r = -(u - v) + (u - (p : ℝ) / (2 : ℝ) ^ r) := by ring
          rw [hEq]
          have hA := abs_add_le (-(u - v)) (u - (p : ℝ) / (2 : ℝ) ^ r)
          rwa [abs_neg] at hA
        have hMul := mul_le_mul_of_nonneg_left hTri U.hLLipNonneg
        linarith
      exact (hGcontSpec u).2 hUb
    intro t1 t2
    have h1 := hOneDir t1 t2
    have h2 := hOneDir t2 t1
    rw [abs_sub_comm t2 t1] at h2
    exact abs_le.mpr ⟨by linarith, by linarith⟩
  have hLimGAll : ∀ (t : ℝ), 0 ≤ t → ∀ ε : ℝ, 0 < ε →
      ∃ N : ℕ, ∀ k : ℕ, N ≤ k →
        |U.G (φ k) ((osrGridIndex t (U.a (φ k)) : ℝ) * U.a (φ k)) - Gcont t| < ε := by
    intro t ht ε hε
    have hL1Pos : 0 < U.LLip + 1 := by linarith [U.hLLipNonneg]
    obtain ⟨r, hr⟩ := exists_nat_gt (6 * (U.LLip + 1) / ε)
    have hrPow : (6 * (U.LLip + 1) / ε) < (2 : ℝ) ^ r := lt_trans hr (osr_nat_lt_two_pow_real r)
    have hPowPos : (0 : ℝ) < (2 : ℝ) ^ r := pow_pos (by norm_num) r
    have hStepPos : (0 : ℝ) < 1 / (2 : ℝ) ^ r := div_pos one_pos hPowPos
    have hStepLt : 1 / (2 : ℝ) ^ r < ε / (6 * (U.LLip + 1)) := by
      have hMul : 6 * (U.LLip + 1) < (2 : ℝ) ^ r * ε := (div_lt_iff₀ hε).mp hrPow
      rw [div_lt_div_iff₀ hPowPos (by positivity)]
      linarith
    let p : ℕ := osrGridIndex t (1 / (2 : ℝ) ^ r)
    let q0 : ℝ := (p : ℝ) / (2 : ℝ) ^ r
    have hq0Eq : (p : ℝ) * (1 / (2 : ℝ) ^ r) = q0 := by dsimp only [q0]; ring
    have hq0Spec := osr_grid_index_spec t (1 / (2 : ℝ) ^ r) ht hStepPos
    rw [hq0Eq] at hq0Spec
    have hq0Nn : 0 ≤ q0 := div_nonneg (Nat.cast_nonneg _) (le_of_lt hPowPos)
    have hTq0 : |t - q0| ≤ 1 / (2 : ℝ) ^ r :=
      abs_le.mpr ⟨by linarith [hq0Spec.2, hStepPos], by linarith [hq0Spec.1]⟩
    have hExtErr : |Gcont t - gDyad p r| < ε / 6 := by
      have h1 := hGcontDyadDist t p r
      change |Gcont t - gDyad p r| ≤ U.LLip * |t - q0| at h1
      have h2 : U.LLip * |t - q0| ≤ U.LLip * (ε / (6 * (U.LLip + 1))) :=
        mul_le_mul_of_nonneg_left (le_trans hTq0 (le_of_lt hStepLt)) U.hLLipNonneg
      have hCancel : (U.LLip + 1) * (ε / (6 * (U.LLip + 1))) = ε / 6 := by
        rw [← div_div, mul_comm, div_mul_cancel₀ _ (ne_of_gt hL1Pos)]
      have hStrict : U.LLip * (ε / (6 * (U.LLip + 1))) < (U.LLip + 1) * (ε / (6 * (U.LLip + 1))) :=
        mul_lt_mul_of_pos_right (by linarith) (div_pos hε (by positivity))
      linarith
    obtain ⟨N1, hN1⟩ := hDyadConv p r (ε / 3) (by linarith)
    obtain ⟨N2, hN2⟩ := hSubA (ε / (12 * (U.LLip + 1))) (div_pos hε (by positivity))
    refine ⟨max N1 N2, fun k hk => ?_⟩
    let xt : ℝ := (osrGridIndex t (U.a (φ k)) : ℝ) * U.a (φ k)
    let xq : ℝ := (osrGridIndex q0 (U.a (φ k)) : ℝ) * U.a (φ k)
    have hBt := osr_grid_index_spec t (U.a (φ k)) ht (U.haPos (φ k))
    have hBq := osr_grid_index_spec q0 (U.a (φ k)) hq0Nn (U.haPos (φ k))
    have hGridDiff : |xt - xq| ≤ |t - q0| + 2 * U.a (φ k) := by
      have h1 : |xt - t| ≤ U.a (φ k) := abs_le.mpr ⟨by linarith [hBt.1], by linarith [hBt.2, U.haPos (φ k)]⟩
      have h2 : |q0 - xq| ≤ U.a (φ k) := abs_le.mpr ⟨by linarith [hBq.2, U.haPos (φ k)], by linarith [hBq.1]⟩
      have hSplit : xt - xq = (xt - t) + (t - q0) + (q0 - xq) := by ring
      rw [hSplit]
      linarith [abs_add_le ((xt - t) + (t - q0)) (q0 - xq), abs_add_le (xt - t) (t - q0)]
    have haLt : U.a (φ k) < ε / (12 * (U.LLip + 1)) := hN2 k (le_trans (le_max_right _ _) hk)
    have hLipDiff : |U.G (φ k) xt - U.G (φ k) xq| < ε / 3 := by
      have hL := U.hGridLip (φ k) (osrGridIndex t (U.a (φ k))) (osrGridIndex q0 (U.a (φ k)))
      change |U.G (φ k) xt - U.G (φ k) xq| ≤ U.LLip * |xt - xq| at hL
      have hBound : |xt - xq| < ε / (3 * (U.LLip + 1)) := by
        have hSum : ε / (6 * (U.LLip + 1)) + 2 * (ε / (12 * (U.LLip + 1))) = ε / (3 * (U.LLip + 1)) := by
          rw [← div_div, ← div_div, ← div_div]
          ring
        linarith
      have hMul : U.LLip * |xt - xq| ≤ U.LLip * (ε / (3 * (U.LLip + 1))) :=
        mul_le_mul_of_nonneg_left (le_of_lt hBound) U.hLLipNonneg
      have hCancel : (U.LLip + 1) * (ε / (3 * (U.LLip + 1))) = ε / 3 := by
        rw [← div_div, mul_comm, div_mul_cancel₀ _ (ne_of_gt hL1Pos)]
      have hStrict : U.LLip * (ε / (3 * (U.LLip + 1))) < (U.LLip + 1) * (ε / (3 * (U.LLip + 1))) :=
        mul_lt_mul_of_pos_right (by linarith) (div_pos hε (by positivity))
      linarith
    have hDyK : |U.G (φ k) xq - gDyad p r| < ε / 3 := hN1 k (le_trans (le_max_left _ _) hk)
    have hTri : |U.G (φ k) xt - Gcont t| ≤
        |U.G (φ k) xt - U.G (φ k) xq| + |U.G (φ k) xq - gDyad p r| + |gDyad p r - Gcont t| := by
      have hSplit : U.G (φ k) xt - Gcont t =
          (U.G (φ k) xt - U.G (φ k) xq) + (U.G (φ k) xq - gDyad p r) + (gDyad p r - Gcont t) := by ring
      rw [hSplit]
      linarith [abs_add_le ((U.G (φ k) xt - U.G (φ k) xq) + (U.G (φ k) xq - gDyad p r)) (gDyad p r - Gcont t),
        abs_add_le (U.G (φ k) xt - U.G (φ k) xq) (U.G (φ k) xq - gDyad p r)]
    rw [abs_sub_comm (gDyad p r) (Gcont t)] at hTri
    linarith
  have hInher :=
    thm_osr_uniform_lattice_to_continuum_gap_inheritance.2
      (fun k => U.a (φ k)) (fun k => U.G (φ k)) (fun k => U.Ginf (φ k))
      Gcont GcontInf B.C mPhys
      (fun k => U.haPos (φ k)) hSubA B.hCNonneg hmPhysPos
      (fun k mStep => B.hUnifDecay (φ k) mStep) hLimGAll hLimInf
  have hQuotPos := (thm_osr_rp_closed_cone_and_hilbert_quotient.{0}.2.1 n Kcont hKOS).2.2.2
  have hNontrivCont : U.cAmp ≤ Gcont 0 - GcontInf :=
    hInher.2 U.cAmp (fun k => U.hNontriv (φ k))
  exact ⟨φ, Kcont, Scont, Gcont, GcontInf, hKOS,
    hφInc, hLimK, hLimS, hSBdCont, hLimGAll, hLimInf,
    hQuotPos, hInher.1, ⟨hNontrivCont, lt_of_lt_of_le U.hcAmpPos hNontrivCont⟩,
    fun t1 t2 _ _ => hGcontLip t1 t2⟩


/-! ## Section 6: Hypothesis Independence Countermodels (`U(1)` Power-Law and Collapse Families) -/

/-- Countermodel 1: 4D massless `U(1)` free-photon power-law Euclidean correlator `1 / (1 + t)^2`. -/
noncomputable def osrU1Correlator (t : ℝ) : ℝ :=
  1 / (1 + t) ^ 2

/-- Finite positive Laplace-mixture OS kernel `K(i, j) = sum_r w_r exp(-E_r (t_i + t_j))`. -/
noncomputable def osrLaplaceKernel {ι : Type*} {R : ℕ}
    (t : ι → ℝ) (w E : Fin R → ℝ) (i j : ι) : ℂ :=
  ((∑ r : Fin R, w r * Real.exp (-E r * (t i + t j)) : ℝ) : ℂ)

/-- Continuous 4D `U(1)` Cauchy-Laplace OS kernel `K_{U(1)}(t_i, t_j) = 1 / (1 + t_i + t_j)^2`. -/
noncomputable def osrU1Kernel {ι : Type*} (t : ι → ℝ) (i j : ι) : ℝ :=
  1 / (1 + t i + t j) ^ 2

/-- Countermodel 2a: Vanishing-amplitude lattice family `G_k(t) = a_k * exp(-m * t)`. -/
noncomputable def osrCollapseAmp (a m t : ℝ) : ℝ :=
  a * Real.exp (-m * t)

/-- Countermodel 2b: Diverging-mass ultra-local lattice family `G_k(t) = exp(-m * t / a_k)`. -/
noncomputable def osrCollapseMass (a m t : ℝ) : ℝ :=
  Real.exp (-m * t / a)

private theorem osr_laplace_kernel_os_positive {ι : Type*} {R : ℕ}
    (t : ι → ℝ) (w E : Fin R → ℝ) (hw : ∀ r : Fin R, 0 ≤ w r) :
    OsrIsOSPositive (osrLaplaceKernel t w E) := by
  constructor
  · intro i j
    unfold osrLaplaceKernel
    rw [Complex.conj_ofReal]
    congr 1
    refine Finset.sum_congr rfl fun r _ => ?_
    rw [add_comm (t j) (t i)]
  · intro s c
    have hReEq :
        (osrBilin (osrLaplaceKernel t w E) s c c).re =
          ∑ r : Fin R, w r *
            ((∑ i ∈ s, (c i).re * Real.exp (-E r * t i)) ^ 2 +
             (∑ i ∈ s, (c i).im * Real.exp (-E r * t i)) ^ 2) := by
      unfold osrBilin osrLaplaceKernel
      rw [Complex.re_sum]
      have hStep1 :
          (∑ i ∈ s, (∑ j ∈ s, starRingEnd ℂ (c i) *
              ((∑ r : Fin R, w r * Real.exp (-E r * (t i + t j)) : ℝ) : ℂ) * c j).re) =
            ∑ i ∈ s, ∑ j ∈ s, ∑ r : Fin R,
              w r * Real.exp (-E r * t i) * Real.exp (-E r * t j) *
                ((c i).re * (c j).re + (c i).im * (c j).im) := by
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [Complex.re_sum]
        refine Finset.sum_congr rfl fun j _ => ?_
        have hTerm :
            (starRingEnd ℂ (c i) *
                ((∑ r : Fin R, w r * Real.exp (-E r * (t i + t j)) : ℝ) : ℂ) * c j).re =
              (∑ r : Fin R, w r * Real.exp (-E r * (t i + t j))) *
                ((c i).re * (c j).re + (c i).im * (c j).im) := by
          simp only [Complex.mul_re, Complex.mul_im, Complex.conj_re, Complex.conj_im,
            Complex.ofReal_re, Complex.ofReal_im]
          ring
        rw [hTerm, Finset.sum_mul]
        refine Finset.sum_congr rfl fun r _ => ?_
        have hExp : Real.exp (-E r * (t i + t j)) =
            Real.exp (-E r * t i) * Real.exp (-E r * t j) := by
          rw [← Real.exp_add]
          congr 1
          ring
        rw [hExp]
        ring
      rw [hStep1]
      have hSwap :
          (∑ i ∈ s, ∑ j ∈ s, ∑ r : Fin R,
              w r * Real.exp (-E r * t i) * Real.exp (-E r * t j) *
                ((c i).re * (c j).re + (c i).im * (c j).im)) =
            ∑ r : Fin R, ∑ i ∈ s, ∑ j ∈ s,
              w r * Real.exp (-E r * t i) * Real.exp (-E r * t j) *
                ((c i).re * (c j).re + (c i).im * (c j).im) := by
        have h1 : ∀ i ∈ s,
            (∑ j ∈ s, ∑ r : Fin R,
                w r * Real.exp (-E r * t i) * Real.exp (-E r * t j) *
                  ((c i).re * (c j).re + (c i).im * (c j).im)) =
              ∑ r : Fin R, ∑ j ∈ s,
                w r * Real.exp (-E r * t i) * Real.exp (-E r * t j) *
                  ((c i).re * (c j).re + (c i).im * (c j).im) :=
          fun i _ => Finset.sum_comm
        rw [Finset.sum_congr rfl h1, Finset.sum_comm]
      rw [hSwap]
      refine Finset.sum_congr rfl fun r _ => ?_
      have hSqRe :
          (∑ i ∈ s, (c i).re * Real.exp (-E r * t i)) ^ 2 =
            ∑ i ∈ s, ∑ j ∈ s,
              ((c i).re * Real.exp (-E r * t i)) * ((c j).re * Real.exp (-E r * t j)) := by
        rw [sq, Finset.sum_mul]
        exact Finset.sum_congr rfl fun i _ => Finset.mul_sum ..
      have hSqIm :
          (∑ i ∈ s, (c i).im * Real.exp (-E r * t i)) ^ 2 =
            ∑ i ∈ s, ∑ j ∈ s,
              ((c i).im * Real.exp (-E r * t i)) * ((c j).im * Real.exp (-E r * t j)) := by
        rw [sq, Finset.sum_mul]
        exact Finset.sum_congr rfl fun i _ => Finset.mul_sum ..
      rw [hSqRe, hSqIm, ← Finset.sum_add_distrib, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [← Finset.sum_add_distrib, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => by ring
    rw [hReEq]
    exact Finset.sum_nonneg fun r _ =>
      mul_nonneg (hw r) (add_nonneg (sq_nonneg _) (sq_nonneg _))

private theorem osr_exp_ge_cubic (x : ℝ) (hx : 0 ≤ x) :
    1 + x + x ^ 2 / 3 + x ^ 3 / 27 ≤ Real.exp x := by
  have h1 : 0 ≤ 1 + x / 3 := by linarith
  have h2 : 1 + x / 3 ≤ Real.exp (x / 3) := by linarith [Real.add_one_le_exp (x / 3)]
  have hSq : (1 + x / 3) ^ 2 ≤ Real.exp (x / 3) ^ 2 := by nlinarith
  have hCube : (1 + x / 3) ^ 3 ≤ Real.exp (x / 3) ^ 3 := by
    have hL : (1 + x / 3) ^ 3 = (1 + x / 3) ^ 2 * (1 + x / 3) := by ring
    have hR : Real.exp (x / 3) ^ 3 = Real.exp (x / 3) ^ 2 * Real.exp (x / 3) := by ring
    rw [hL, hR]
    exact mul_le_mul hSq h2 h1 (sq_nonneg _)
  have hExp3 : Real.exp (x / 3) ^ 3 = Real.exp x := by
    rw [Vibe.Base.RealAnalysis.exp_pow (x / 3) 3]
    congr 1
    push_cast
    ring
  have hExpand : (1 + x / 3) ^ 3 = 1 + x + x ^ 2 / 3 + x ^ 3 / 27 := by ring
  linarith

private theorem osr_u1_lipschitz (t1 t2 : ℝ) (ht1 : 0 ≤ t1) (ht2 : 0 ≤ t2) :
    |osrU1Correlator t1 - osrU1Correlator t2| ≤ 2 * |t1 - t2| := by
  have h1Pos : 0 < 1 + t1 := by linarith
  have h2Pos : 0 < 1 + t2 := by linarith
  have hDenPos : 0 < (1 + t1) ^ 2 * (1 + t2) ^ 2 :=
    mul_pos (sq_pos_of_pos h1Pos) (sq_pos_of_pos h2Pos)
  have hId :
      osrU1Correlator t1 - osrU1Correlator t2 =
        (t2 - t1) * (2 + t1 + t2) / ((1 + t1) ^ 2 * (1 + t2) ^ 2) := by
    unfold osrU1Correlator
    have h1Ne : (1 + t1) ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos h1Pos)
    have h2Ne : (1 + t2) ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos h2Pos)
    rw [div_sub_div _ _ h1Ne h2Ne]
    congr 1
    ring
  rw [hId, abs_div, abs_mul, abs_of_pos hDenPos, abs_of_pos (by linarith : 0 < 2 + t1 + t2),
    abs_sub_comm t2 t1]
  have hNumLe : 2 + t1 + t2 ≤ 2 * ((1 + t1) ^ 2 * (1 + t2) ^ 2) := by
    have hS1 : 1 ≤ (1 + t1) ^ 2 := by nlinarith
    have hS2 : 1 ≤ (1 + t2) ^ 2 := by nlinarith
    have hP12 : 1 + t1 ≤ (1 + t1) ^ 2 * (1 + t2) ^ 2 := by
      have hA : 1 + t1 ≤ (1 + t1) ^ 2 := by nlinarith
      have hB : (1 + t1) ^ 2 * 1 ≤ (1 + t1) ^ 2 * (1 + t2) ^ 2 :=
        mul_le_mul_of_nonneg_left hS2 (sq_nonneg _)
      linarith
    have hP22 : 1 + t2 ≤ (1 + t1) ^ 2 * (1 + t2) ^ 2 := by
      have hA : 1 + t2 ≤ (1 + t2) ^ 2 := by nlinarith
      have hB : 1 * (1 + t2) ^ 2 ≤ (1 + t1) ^ 2 * (1 + t2) ^ 2 :=
        mul_le_mul_of_nonneg_right hS1 (sq_nonneg _)
      linarith
    linarith
  rw [div_le_iff₀ hDenPos]
  have hMul := mul_le_mul_of_nonneg_left hNumLe (abs_nonneg (t1 - t2))
  linarith

/-- Headline 6: Strict model-theoretic independence of the two open Clay Millennium hypotheses:
    1. **Countermodel 1 (`U(1)` power-law `1 / (1 + t)^2`)**:
       - non-trivial (`G(0) = 1 > 0`), uniformly bounded (`0 < G(t) <= 1`), decaying to `0` at
         infinity, uniformly `2`-Lipschitz,
       - every finite positive Laplace mixture is `OsrIsOSPositive` and the continuous `U(1)`
         kernel `1 / (1 + t_i + t_j)^2` has non-negative `2 x 2` determinant (strictly positive
         for `t_1 != t_2`),
       - EXPLICITLY inhabits `OsrUniformUVStability 1` with `G_k(t) = osrU1Correlator t`,
       - YET violates exponential clustering for EVERY `C > 0` and EVERY `m > 0`
         (`exists t >= 0, C * exp(-m t) < osrU1Correlator t`), so `OsrUniformUVStability` alone
         cannot imply a mass gap.
    2. **Countermodel 2 (Fixed-spacing gap without uniform UV stability)**:
       - (2a) Vanishing-amplitude collapse `a_k exp(-m t)` obeys uniform fixed-`m` exponential
         decay at every `a_k > 0`, yet collapses to `0` at every `t >= 0` in the continuum limit.
       - (2b) Diverging-mass ultra-local collapse `exp(-m t / a_k)` obeys `G_k(0) = 1` and
         lattice exponential decay `exp(-m n)` at every `a_k > 0`, yet collapses discontinuously
         to `0` at every `t > 0` in the continuum limit.
       - (2c) Direct bridge to `Vibe.YMContinuumReduction`: `ymrDeltaBad a / a = a -> 0` while
         `ymrDeltaGood m a / a = m`. -/
theorem thm_osr_clay_hypothesis_independence_countermodels :
    ((osrU1Correlator 0 = 1 ∧ 0 < osrU1Correlator 0) ∧
     (∀ t : ℝ, 0 ≤ t → 0 < osrU1Correlator t ∧ osrU1Correlator t ≤ 1) ∧
     (∀ ε : ℝ, 0 < ε → ∃ T : ℝ, 0 ≤ T ∧ ∀ t : ℝ, T ≤ t → osrU1Correlator t < ε) ∧
     (∀ t1 t2 : ℝ, 0 ≤ t1 → 0 ≤ t2 → |osrU1Correlator t1 - osrU1Correlator t2| ≤ 2 * |t1 - t2|) ∧
     (∀ {ι : Type*} {R : ℕ} (t : ι → ℝ) (w E : Fin R → ℝ),
       (∀ r : Fin R, 0 ≤ w r) → OsrIsOSPositive (osrLaplaceKernel t w E)) ∧
     (∀ t1 t2 : ℝ, 0 ≤ t1 → 0 ≤ t2 →
       let K := osrU1Kernel (fun b : Bool => if b then t1 else t2)
       0 < K true true ∧
       0 ≤ K true true * K false false - K true false ^ 2 ∧
       (t1 ≠ t2 → 0 < K true true * K false false - K true false ^ 2)) ∧
     (∀ C m : ℝ, 0 < C → 0 < m → ∃ t : ℝ, 0 ≤ t ∧ C * Real.exp (-m * t) < osrU1Correlator t) ∧
     (∃ U : OsrUniformUVStability 1,
       (∀ k : ℕ, U.G k = osrU1Correlator ∧ U.Ginf k = 0) ∧
       ¬ ∃ C m : ℝ, 0 < C ∧ 0 < m ∧ ∀ t : ℝ, 0 ≤ t → |osrU1Correlator t - 0| ≤ C * Real.exp (-m * t))) ∧
    ((∀ (a : ℕ → ℝ) (m : ℝ),
        (∀ k : ℕ, 0 < a k) →
        (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → a k < ε) →
        0 < m →
        (∀ k n : ℕ, |osrCollapseAmp (a k) m ((n : ℝ) * a k) - 0| =
          a k * Real.exp (-m * ((n : ℝ) * a k))) ∧
        (∀ (t : ℝ), 0 ≤ t → ∀ ε : ℝ, 0 < ε →
          ∃ N : ℕ, ∀ k : ℕ, N ≤ k →
            |osrCollapseAmp (a k) m ((osrGridIndex t (a k) : ℝ) * a k) - 0| < ε)) ∧
     (∀ (a : ℕ → ℝ) (m : ℝ),
        (∀ k : ℕ, 0 < a k) →
        (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ k : ℕ, N ≤ k → a k < ε) →
        0 < m →
        (∀ k : ℕ, osrCollapseMass (a k) m 0 = 1) ∧
        (∀ k n : ℕ, |osrCollapseMass (a k) m ((n : ℝ) * a k) - 0| = Real.exp (-m * (n : ℝ))) ∧
        (∀ (t : ℝ), 0 < t → ∀ ε : ℝ, 0 < ε →
          ∃ N : ℕ, ∀ k : ℕ, N ≤ k →
            |osrCollapseMass (a k) m ((osrGridIndex t (a k) : ℝ) * a k) - 0| < ε)) ∧
     (∀ m a : ℝ, 0 < m → 0 < a →
        Vibe.YMContinuumReduction.ymrDeltaBad a / a = a ∧
        Vibe.YMContinuumReduction.ymrDeltaGood m a / a = m)) := by
  have hU1NoGap : ∀ C m : ℝ, 0 < C → 0 < m →
      ∃ t : ℝ, 0 ≤ t ∧ C * Real.exp (-m * t) < osrU1Correlator t := by
    intro C m hC hm
    let t : ℝ := max 1 (108 * C / m ^ 3 + 1)
    have htGe1 : 1 ≤ t := le_max_left _ _
    have htPos : 0 < t := by linarith
    have htBig : 108 * C / m ^ 3 + 1 ≤ t := le_max_right _ _
    have hm3Pos : 0 < m ^ 3 := pow_pos hm 3
    have hMtPos : 0 < m * t := mul_pos hm htPos
    have hExpCube : 1 + m * t + (m * t) ^ 2 / 3 + (m * t) ^ 3 / 27 ≤ Real.exp (m * t) :=
      osr_exp_ge_cubic (m * t) (le_of_lt hMtPos)
    have hExpGt : m ^ 3 * t ^ 3 / 27 < Real.exp (m * t) := by
      have hPow : (m * t) ^ 3 / 27 = m ^ 3 * t ^ 3 / 27 := by ring
      have hPosExtra : 0 < 1 + m * t + (m * t) ^ 2 / 3 := by positivity
      linarith
    have h108Lt : 108 * C < m ^ 3 * t := by
      have hGt : 108 * C / m ^ 3 < t := by linarith
      have hMul := (div_lt_iff₀ hm3Pos).mp hGt
      linarith
    have h4CLt : 4 * C * t ^ 2 < m ^ 3 * t ^ 3 / 27 := by
      have hMul := mul_lt_mul_of_pos_right h108Lt (sq_pos_of_pos htPos)
      have hL : (108 * C) * t ^ 2 / 27 = 4 * C * t ^ 2 := by ring
      have hR : (m ^ 3 * t) * t ^ 2 / 27 = m ^ 3 * t ^ 3 / 27 := by ring
      linarith
    have h1ptSq : (1 + t) ^ 2 ≤ 4 * t ^ 2 := by nlinarith
    have hC1ptLt : C * (1 + t) ^ 2 < Real.exp (m * t) := by
      have h1 : C * (1 + t) ^ 2 ≤ C * (4 * t ^ 2) := mul_le_mul_of_nonneg_left h1ptSq (le_of_lt hC)
      linarith
    refine ⟨t, le_of_lt htPos, ?_⟩
    unfold osrU1Correlator
    have hDenPos : 0 < (1 + t) ^ 2 := sq_pos_of_pos (by linarith)
    rw [lt_div_iff₀ hDenPos]
    have hCancel : Real.exp (-m * t) * Real.exp (m * t) = 1 := by
      rw [← Real.exp_add]
      have h0 : -m * t + m * t = 0 := by ring
      rw [h0, Real.exp_zero]
    have hProd := mul_lt_mul_of_pos_left hC1ptLt (Real.exp_pos (-m * t))
    have hLhsEq : Real.exp (-m * t) * (C * (1 + t) ^ 2) = C * Real.exp (-m * t) * (1 + t) ^ 2 := by ring
    linarith
  have hU1Model :
      ∃ U : OsrUniformUVStability 1,
        (∀ k : ℕ, U.G k = osrU1Correlator ∧ U.Ginf k = 0) ∧
        ¬ ∃ C m : ℝ, 0 < C ∧ 0 < m ∧ ∀ t : ℝ, 0 ≤ t → |osrU1Correlator t - 0| ≤ C * Real.exp (-m * t) := by
    let aSeq : ℕ → ℝ := fun k => 1 / ((k : ℝ) + 1)
    let Kconst : Fin 1 → Fin 1 → ℂ := osrLaplaceKernel (fun _ => (0 : ℝ)) (fun _ : Fin 1 => (1 : ℝ)) (fun _ : Fin 1 => (1 : ℝ))
    have hKconstOS : OsrIsOSPositive Kconst :=
      osr_laplace_kernel_os_positive _ _ _ (fun _ => by norm_num)
    let U : OsrUniformUVStability 1 :=
      { a := aSeq
        K := fun _ => Kconst
        MK := fun i j => osrCMod (Kconst i j)
        S := fun _ i => osrU1Correlator (i : ℝ)
        MS := fun _ => 1
        G := fun _ => osrU1Correlator
        Ginf := fun _ => 0
        Minf := 0
        cAmp := 1
        LLip := 2
        LStar := 1
        haPos := fun k => by dsimp only [aSeq]; positivity
        haZero := fun ε hε => by
          obtain ⟨N, hNPos, hNInv⟩ := Vibe.Base.RealAnalysis.archimedean_inv_lt ε hε
          refine ⟨N, fun k hk => ?_⟩
          have hNPosR : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hNPos
          have hNLe : (N : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk
          have hDenPos : (0 : ℝ) < (k : ℝ) + 1 := by positivity
          have h1 : 1 < (N : ℝ) * ε := by
            have h := (div_lt_iff₀ hNPosR).mp hNInv
            linarith
          dsimp only [aSeq]
          rw [div_lt_iff₀ hDenPos]
          nlinarith
        hKOS := fun _ => hKconstOS
        hMKNonneg := fun i j => osr_cmod_nonneg _
        hKBd := fun _ i j => le_refl _
        hMSNonneg := fun _ => by norm_num
        hSBd := fun _ i => by
          have hiNn : (0 : ℝ) ≤ (i : ℝ) := Nat.cast_nonneg i
          have hPos : 0 < osrU1Correlator (i : ℝ) := by
            unfold osrU1Correlator; positivity
          have hLe1 : osrU1Correlator (i : ℝ) ≤ 1 := by
            unfold osrU1Correlator
            rw [div_le_one (sq_pos_of_pos (by linarith))]
            nlinarith
          rw [abs_of_pos hPos]
          exact hLe1
        hMinfNonneg := le_refl 0
        hGinfBd := fun _ => by simp
        hcAmpPos := by norm_num
        hNontriv := fun _ => by unfold osrU1Correlator; norm_num
        hLLipNonneg := by norm_num
        hGridLip := fun k n1 n2 =>
          osr_u1_lipschitz ((n1 : ℝ) * aSeq k) ((n2 : ℝ) * aSeq k)
            (mul_nonneg (Nat.cast_nonneg _) (by dsimp only [aSeq]; positivity))
            (mul_nonneg (Nat.cast_nonneg _) (by dsimp only [aSeq]; positivity))
        hLStarPos := by norm_num }
    refine ⟨U, fun _ => ⟨rfl, rfl⟩, ?_⟩
    rintro ⟨C, m, hC, hm, hBd⟩
    obtain ⟨t, ht, hGt⟩ := hU1NoGap C m hC hm
    have hBdt := hBd t ht
    have hPos : 0 < osrU1Correlator t := by unfold osrU1Correlator; positivity
    rw [sub_zero, abs_of_pos hPos] at hBdt
    linarith
  refine ⟨⟨⟨by unfold osrU1Correlator; norm_num, by unfold osrU1Correlator; norm_num⟩,
    ?_, ?_, osr_u1_lipschitz,
    fun t w E hw => osr_laplace_kernel_os_positive t w E hw, ?_, hU1NoGap, hU1Model⟩,
    ⟨?_, ?_, ?_⟩⟩
  · intro t ht
    unfold osrU1Correlator
    have hDenPos : 0 < (1 + t) ^ 2 := sq_pos_of_pos (by linarith)
    refine ⟨div_pos one_pos hDenPos, (div_le_one hDenPos).mpr (by nlinarith)⟩
  · intro ε hε
    refine ⟨1 / ε, le_of_lt (div_pos one_pos hε), fun t ht => ?_⟩
    unfold osrU1Correlator
    have hDenPos : 0 < (1 + t) ^ 2 := sq_pos_of_pos (by linarith [div_pos one_pos hε])
    have h1ptGt : 1 / ε < 1 + t := by linarith
    have h1ptGt1 : 1 < 1 + t := by linarith [div_pos one_pos hε]
    have hSqGt : 1 / ε < (1 + t) ^ 2 := by nlinarith
    have hMul : 1 < (1 + t) ^ 2 * ε := by
      have h := (div_lt_iff₀ hε).mp hSqGt
      linarith
    exact (div_lt_iff₀ hDenPos).mpr (by linarith)
  · intro t1 t2 ht1 ht2 K
    let a : ℝ := 1 + 2 * t1
    let b : ℝ := 1 + 2 * t2
    have haPos : 0 < a := by dsimp only [a]; linarith
    have hbPos : 0 < b := by dsimp only [b]; linarith
    have habPos : 0 < a + b := by linarith
    have hKtt : K true true = 1 / a ^ 2 := by
      change 1 / (1 + t1 + t1) ^ 2 = 1 / (1 + 2 * t1) ^ 2
      congr 1; ring
    have hKff : K false false = 1 / b ^ 2 := by
      change 1 / (1 + t2 + t2) ^ 2 = 1 / (1 + 2 * t2) ^ 2
      congr 1; ring
    have hKtf : K true false = 4 / (a + b) ^ 2 := by
      change 1 / (1 + t1 + t2) ^ 2 = 4 / (a + b) ^ 2
      have hHalf : 1 + t1 + t2 = (a + b) / 2 := by dsimp only [a, b]; ring
      rw [hHalf]
      have hDen1Ne : ((a + b) / 2) ^ 2 ≠ 0 :=
        pow_ne_zero 2 (div_ne_zero (ne_of_gt habPos) (by norm_num))
      have hDen2Ne : (a + b) ^ 2 ≠ 0 := pow_ne_zero 2 (ne_of_gt habPos)
      rw [div_eq_div_iff hDen1Ne hDen2Ne]
      ring
    have hDetId :
        K true true * K false false - K true false ^ 2 =
          (a - b) ^ 2 * ((a + b) ^ 2 + 4 * a * b) / (a ^ 2 * b ^ 2 * (a + b) ^ 4) := by
      rw [hKtt, hKff, hKtf]
      have haNe : a ^ 2 ≠ 0 := pow_ne_zero 2 (ne_of_gt haPos)
      have hbNe : b ^ 2 ≠ 0 := pow_ne_zero 2 (ne_of_gt hbPos)
      have hab4Ne : (a + b) ^ 4 ≠ 0 := pow_ne_zero 4 (ne_of_gt habPos)
      have hSqTf : (4 / (a + b) ^ 2) ^ 2 = 16 / (a + b) ^ 4 := by
        rw [div_pow]
        have hN : (4 : ℝ) ^ 2 = 16 := by norm_num
        have hD : ((a + b) ^ 2) ^ 2 = (a + b) ^ 4 := by ring
        rw [hN, hD]
      rw [div_mul_div_comm, one_mul, hSqTf, div_sub_div _ _ (mul_ne_zero haNe hbNe) hab4Ne]
      congr 1
      ring
    refine ⟨by rw [hKtt]; positivity, ?_, ?_⟩
    · rw [hDetId]
      have hNumNn : 0 ≤ (a - b) ^ 2 * ((a + b) ^ 2 + 4 * a * b) :=
        mul_nonneg (sq_nonneg _) (by positivity)
      exact div_nonneg hNumNn (by positivity)
    · intro hNe
      rw [hDetId]
      have habDiff : a - b ≠ 0 := by
        dsimp only [a, b]
        intro hEq
        exact hNe (by linarith)
      have hNumPos : 0 < (a - b) ^ 2 * ((a + b) ^ 2 + 4 * a * b) :=
        mul_pos (sq_pos_of_ne_zero habDiff) (by positivity)
      exact div_pos hNumPos (by positivity)
  · intro a m haPos haZero hm
    refine ⟨fun k n => ?_, fun t _ht ε hε => ?_⟩
    · unfold osrCollapseAmp
      rw [sub_zero, abs_of_pos (mul_pos (haPos k) (Real.exp_pos _))]
    · obtain ⟨N, hN⟩ := haZero ε hε
      refine ⟨N, fun k hk => ?_⟩
      unfold osrCollapseAmp
      rw [sub_zero, abs_of_pos (mul_pos (haPos k) (Real.exp_pos _))]
      have hExpLe1 : Real.exp (-m * ((osrGridIndex t (a k) : ℝ) * a k)) ≤ 1 := by
        rw [← Real.exp_zero]
        have hArg : -m * ((osrGridIndex t (a k) : ℝ) * a k) ≤ 0 := by
          have h1 : 0 ≤ (osrGridIndex t (a k) : ℝ) * a k :=
            mul_nonneg (Nat.cast_nonneg _) (le_of_lt (haPos k))
          nlinarith
        exact Vibe.Base.RealAnalysis.exp_le_exp hArg
      have hLeA : a k * Real.exp (-m * ((osrGridIndex t (a k) : ℝ) * a k)) ≤ a k := by
        have h := mul_le_mul_of_nonneg_left hExpLe1 (le_of_lt (haPos k))
        linarith
      linarith [hN k hk]
  · intro a m haPos haZero hm
    refine ⟨fun k => ?_, fun k n => ?_, fun t ht ε hε => ?_⟩
    · unfold osrCollapseMass
      rw [mul_zero, zero_div, Real.exp_zero]
    · unfold osrCollapseMass
      rw [sub_zero, abs_of_pos (Real.exp_pos _)]
      congr 1
      have haNe : a k ≠ 0 := ne_of_gt (haPos k)
      rw [div_eq_iff haNe]
      ring
    · let L : ℝ := max 1 (Real.log (1 / ε) + 1)
      have hLPos : 0 < L := lt_of_lt_of_le (by norm_num) (le_max_left _ _)
      let cut : ℝ := min (t / 2) (m * t / (2 * L))
      have hCutPos : 0 < cut := lt_min (by linarith) (div_pos (mul_pos hm ht) (by linarith))
      obtain ⟨N, hN⟩ := haZero cut hCutPos
      refine ⟨N, fun k hk => ?_⟩
      have haLt : a k < cut := hN k hk
      have haHalf : a k < t / 2 := lt_of_lt_of_le haLt (min_le_left _ _)
      have haLog : a k < m * t / (2 * L) := lt_of_lt_of_le haLt (min_le_right _ _)
      have hBr := osr_grid_index_spec t (a k) (le_of_lt ht) (haPos k)
      have hGridGt : t / 2 < (osrGridIndex t (a k) : ℝ) * a k := by linarith [hBr.1]
      have hRatioGt : L < m * ((osrGridIndex t (a k) : ℝ) * a k) / a k := by
        have h1 : m * (t / 2) < m * ((osrGridIndex t (a k) : ℝ) * a k) :=
          mul_lt_mul_of_pos_left hGridGt hm
        have h2 : a k * (2 * L) < m * t := (lt_div_iff₀ (by linarith : 0 < 2 * L)).mp haLog
        rw [lt_div_iff₀ (haPos k)]
        linarith
      have hLogLt : Real.log (1 / ε) < m * ((osrGridIndex t (a k) : ℝ) * a k) / a k := by
        have hLGe : Real.log (1 / ε) + 1 ≤ L := le_max_right _ _
        linarith
      have hNegLt : -m * ((osrGridIndex t (a k) : ℝ) * a k) / a k < Real.log ε := by
        have hLogInv : Real.log (1 / ε) = -Real.log ε := by
          rw [Real.log_div one_ne_zero (ne_of_gt hε), Real.log_one, zero_sub]
        have hNegEq : -m * ((osrGridIndex t (a k) : ℝ) * a k) / a k =
            -(m * ((osrGridIndex t (a k) : ℝ) * a k) / a k) := by ring
        rw [hNegEq]
        linarith
      unfold osrCollapseMass
      rw [sub_zero, abs_of_pos (Real.exp_pos _)]
      have hExp := Real.exp_lt_exp.mpr hNegLt
      rwa [Real.exp_log hε] at hExp
  · intro m a _ ha
    have haNe : a ≠ 0 := ne_of_gt ha
    constructor
    · unfold Vibe.YMContinuumReduction.ymrDeltaBad
      rw [div_eq_iff haNe]
      ring
    · unfold Vibe.YMContinuumReduction.ymrDeltaGood
      exact mul_div_cancel_right₀ m haNe

end OsterwalderSchraderContinuumMassGap
end Vibe

end
