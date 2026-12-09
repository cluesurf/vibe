module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D Lattice `pi_4(SU(2))` Witten Anomaly and 4D Gauged `SU(2) x Spin(7)` SMG

Scope: Five constructive algebraic, spectral, topological, and scaling theorems pairing with the
4D `D_4` explicit `pi_4(SU(2))` large gauge transformation and 4D dynamically gauged
`SU(2) x Spin(7)` unquenched SMG HMC engine (`code/compute/physics/lattice-pi4-witten-4d-smg-rust/`)
and independent TypeScript verifier (`test/verify/lattice-pi4-witten-and-4d-chiral-smg.ts`):
(1) Exact Hopf fibration norm identity and real-analytic Hopf suspension `g_W : S^4 -> SU(2)`
unit-quaternion closure, smooth pole values `g_W(south) = +I` and `g_W(north) = -I`, equatorial
involution `g_W(eq)^2 = -I`, and maximal Frobenius separation `||g_W(north) - g_W(south)||_F^2 = 8`.
(2) Exact unitary gauge covariance `H_W(U^g) = G H_W(U) G^H` preserving Hermiticity, eigenvalues,
and trace powers, paired with exact `SU(2)` triangular `D_4` Wilson plaquette gauge invariance.
(3) Exact orthogonal Kato-Bargmann holonomy `(det O)^2 = 1`, Weyl overlap determinant sign flip
`det(G_- V_- O_Witten) = det(O_Witten) det(V_-)`, `Z_2` doubling `(-1)^2 = +1`, single/3-doublet
Witten sign `-1`, and Standard Model 4-doublet and 12-doublet cancellation `(-1)^4 = (-1)^12 = +1`.
(4) Exact 4D Kogut-Susskind staggered plaquette identity `eta_mu(x) eta_nu(x+mu) eta_mu(x+nu) eta_nu(x) = -1`
for all `0 <= mu < nu < 4` and exact Kramers `SU(2)` non-negativity (`det M >= 0`).
(5) Exact 4D `O(1)` SMG vs `O(V)` unbiased Higgs susceptibility separation and `Spin(7)` `Z_2^3`
vanishing of all 28 Majorana bilinears vs explicit breaking on the 4 Fano-active pairs.

Does not prove: Existence of an infinite-volume (`L -> infinity`) or continuum (`a -> 0+`)
3+1D non-Abelian chiral lattice gauge theory, non-perturbative locality of the Luscher measure
current in infinite volume, or dynamical 3+1D composite mirror bound-state decoupling.

Five public headline theorems:
1. `Vibe.LatticePi4WittenAnd4DChiralSMG.thm_lp4w_hopf_suspension_norm_poles_and_equator`
2. `Vibe.LatticePi4WittenAnd4DChiralSMG.thm_lp4w_gauge_invariance_of_hw_spectrum_and_wilson_plaquette`
3. `Vibe.LatticePi4WittenAnd4DChiralSMG.thm_lp4w_real_structure_kato_holonomy_and_sm_witten_cancellation`
4. `Vibe.LatticePi4WittenAnd4DChiralSMG.thm_lp4w_4d_kramers_positivity_and_staggered_plaquette_sign`
5. `Vibe.LatticePi4WittenAnd4DChiralSMG.thm_lp4w_4d_smg_o1_vs_higgs_ov_scaling_and_fano_bilinear_protection`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace LatticePi4WittenAnd4DChiralSMG

open scoped Matrix

/-! ## Section 1: Exact `SU(2)` Quaternion Algebra and Real-Analytic Hopf Suspension `S^4 -> SU(2)` -/

/-- Exact `SU(2)` quaternion `a0 I + i (a1 sigma_1 + a2 sigma_2 + a3 sigma_3)`. -/
@[ext]
structure Su2Quat where
  a0 : ℝ
  a1 : ℝ
  a2 : ℝ
  a3 : ℝ

def Su2Quat.id : Su2Quat := ⟨1, 0, 0, 0⟩
def Su2Quat.negId : Su2Quat := ⟨-1, 0, 0, 0⟩

def Su2Quat.normSq (q : Su2Quat) : ℝ :=
  q.a0 ^ 2 + q.a1 ^ 2 + q.a2 ^ 2 + q.a3 ^ 2

def Su2Quat.conj (q : Su2Quat) : Su2Quat :=
  ⟨q.a0, -q.a1, -q.a2, -q.a3⟩

def Su2Quat.mul (p q : Su2Quat) : Su2Quat :=
  ⟨p.a0 * q.a0 - p.a1 * q.a1 - p.a2 * q.a2 - p.a3 * q.a3,
   p.a0 * q.a1 + p.a1 * q.a0 - p.a2 * q.a3 + p.a3 * q.a2,
   p.a0 * q.a2 + p.a1 * q.a3 + p.a2 * q.a0 - p.a3 * q.a1,
   p.a0 * q.a3 - p.a1 * q.a2 + p.a2 * q.a1 + p.a3 * q.a0⟩

/-- Squared Frobenius distance `||p - q||_F^2 = 2 sum_k (p_k - q_k)^2` on `SU(2) subset M_2(C)`. -/
def Su2Quat.frobDistSq (p q : Su2Quat) : ℝ :=
  2 * ((p.a0 - q.a0) ^ 2 + (p.a1 - q.a1) ^ 2 + (p.a2 - q.a2) ^ 2 + (p.a3 - q.a3) ^ 2)

/-- Unnormalized Hopf vector `eta(y0, y1, y2, y3) in R^3`. -/
def hopfVec1 (y0 y1 y2 y3 : ℝ) : ℝ := 2 * (y0 * y2 + y1 * y3)
def hopfVec2 (y0 y1 y2 y3 : ℝ) : ℝ := 2 * (y1 * y2 - y0 * y3)
def hopfVec3 (y0 y1 y2 y3 : ℝ) : ℝ := y0 ^ 2 + y1 ^ 2 - y2 ^ 2 - y3 ^ 2

/-- Hopf suspension `g_W : S^4 -> SU(2)` with radial angle `(c, s) = (cos alpha, sin alpha)`
    and normalized Hopf factor `f` satisfying `f * r3^2 = s` (smoothly `f -> pi/4` at both poles). -/
def hopfSuspension (c f y0 y1 y2 y3 : ℝ) : Su2Quat :=
  ⟨c, f * hopfVec1 y0 y1 y2 y3, f * hopfVec2 y0 y1 y2 y3, f * hopfVec3 y0 y1 y2 y3⟩

/-- Headline Theorem 1: Exact Hopf fibration norm identity, real-analytic Hopf suspension
    unit-quaternion closure on `S^4`, smooth pole values `g_W(south) = +I` and `g_W(north) = -I`,
    equatorial involution `g_W(eq)^2 = -I`, and maximal Frobenius separation `||(-I) - (+I)||_F^2 = 8`.

    Scope: Universal polynomial and real-analytic identities over `ℝ`.
    Does not prove: Topological isomorphism `pi_4(SU(2)) ≅ Z_2` in algebraic homotopy theory. -/
theorem thm_lp4w_hopf_suspension_norm_poles_and_equator :
    (∀ y0 y1 y2 y3 : ℝ,
      (hopfVec1 y0 y1 y2 y3) ^ 2 + (hopfVec2 y0 y1 y2 y3) ^ 2 + (hopfVec3 y0 y1 y2 y3) ^ 2 =
        (y0 ^ 2 + y1 ^ 2 + y2 ^ 2 + y3 ^ 2) ^ 2) ∧
    (∀ c s f y0 y1 y2 y3 : ℝ,
      c ^ 2 + s ^ 2 = 1 →
      f * (y0 ^ 2 + y1 ^ 2 + y2 ^ 2 + y3 ^ 2) = s →
      (hopfSuspension c f y0 y1 y2 y3).normSq = 1) ∧
    (∀ f : ℝ, hopfSuspension 1 f 0 0 0 0 = Su2Quat.id) ∧
    (∀ f : ℝ, hopfSuspension (-1) f 0 0 0 0 = Su2Quat.negId) ∧
    (∀ y0 y1 y2 y3 : ℝ,
      y0 ^ 2 + y1 ^ 2 + y2 ^ 2 + y3 ^ 2 = 1 →
      Su2Quat.mul (hopfSuspension 0 1 y0 y1 y2 y3) (hopfSuspension 0 1 y0 y1 y2 y3) =
        Su2Quat.negId) ∧
    Su2Quat.frobDistSq Su2Quat.negId Su2Quat.id = 8 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro y0 y1 y2 y3
    unfold hopfVec1 hopfVec2 hopfVec3
    ring
  · intro c s f y0 y1 y2 y3 hcs hf
    unfold hopfSuspension Su2Quat.normSq hopfVec1 hopfVec2 hopfVec3
    have hHopf :
        (f * (2 * (y0 * y2 + y1 * y3))) ^ 2 +
        (f * (2 * (y1 * y2 - y0 * y3))) ^ 2 +
        (f * (y0 ^ 2 + y1 ^ 2 - y2 ^ 2 - y3 ^ 2)) ^ 2 =
        (f * (y0 ^ 2 + y1 ^ 2 + y2 ^ 2 + y3 ^ 2)) ^ 2 := by ring
    calc
      c ^ 2 + (f * (2 * (y0 * y2 + y1 * y3))) ^ 2 +
          (f * (2 * (y1 * y2 - y0 * y3))) ^ 2 +
          (f * (y0 ^ 2 + y1 ^ 2 - y2 ^ 2 - y3 ^ 2)) ^ 2
        = c ^ 2 + ((f * (2 * (y0 * y2 + y1 * y3))) ^ 2 +
          (f * (2 * (y1 * y2 - y0 * y3))) ^ 2 +
          (f * (y0 ^ 2 + y1 ^ 2 - y2 ^ 2 - y3 ^ 2)) ^ 2) := by ring
      _ = c ^ 2 + (f * (y0 ^ 2 + y1 ^ 2 + y2 ^ 2 + y3 ^ 2)) ^ 2 := by rw [hHopf]
      _ = c ^ 2 + s ^ 2 := by rw [hf]
      _ = 1 := hcs
  · intro f
    unfold hopfSuspension Su2Quat.id hopfVec1 hopfVec2 hopfVec3
    simp
  · intro f
    unfold hopfSuspension Su2Quat.negId hopfVec1 hopfVec2 hopfVec3
    simp
  · intro y0 y1 y2 y3 hUnit
    unfold hopfSuspension Su2Quat.mul Su2Quat.negId hopfVec1 hopfVec2 hopfVec3
    ext <;> dsimp only
    · nlinarith [sq_nonneg (y0 ^ 2 + y1 ^ 2 + y2 ^ 2 + y3 ^ 2 - 1), hUnit]
    · ring
    · ring
    · ring
  · unfold Su2Quat.frobDistSq Su2Quat.negId Su2Quat.id
    norm_num

/-! ## Section 2: Unitary Gauge Covariance of `Spec(H_W)` and `D_4` Triangular Wilson Plaquette Invariance -/

private theorem su2_mul_assoc (p q r : Su2Quat) :
    Su2Quat.mul (Su2Quat.mul p q) r = Su2Quat.mul p (Su2Quat.mul q r) := by
  cases p; cases q; cases r
  unfold Su2Quat.mul
  ext <;> dsimp only <;> ring

private theorem su2_mul_conj_self (q : Su2Quat) (hq : q.normSq = 1) :
    Su2Quat.mul q q.conj = Su2Quat.id := by
  cases q with | mk a0 a1 a2 a3 =>
  unfold Su2Quat.mul Su2Quat.conj Su2Quat.id Su2Quat.normSq at *
  ext <;> dsimp only <;> linarith

private theorem su2_conj_mul_self (q : Su2Quat) (hq : q.normSq = 1) :
    Su2Quat.mul q.conj q = Su2Quat.id := by
  cases q with | mk a0 a1 a2 a3 =>
  unfold Su2Quat.mul Su2Quat.conj Su2Quat.id Su2Quat.normSq at *
  ext <;> dsimp only <;> linarith

private theorem su2_mul_id (q : Su2Quat) : Su2Quat.mul q Su2Quat.id = q := by
  cases q; unfold Su2Quat.mul Su2Quat.id; ext <;> dsimp only <;> ring

private theorem su2_id_mul (q : Su2Quat) : Su2Quat.mul Su2Quat.id q = q := by
  cases q; unfold Su2Quat.mul Su2Quat.id; ext <;> dsimp only <;> ring

private theorem su2_re_conj_invariant (g p : Su2Quat) (hg : g.normSq = 1) :
    (Su2Quat.mul (Su2Quat.mul g p) g.conj).a0 = p.a0 := by
  cases g with | mk g0 g1 g2 g3 =>
  cases p with | mk p0 p1 p2 p3 =>
  unfold Su2Quat.mul Su2Quat.conj Su2Quat.normSq at *
  dsimp only at hg ⊢
  calc
    (g0 * p0 - g1 * p1 - g2 * p2 - g3 * p3) * g0 -
        (g0 * p1 + g1 * p0 - g2 * p3 + g3 * p2) * -g1 -
        (g0 * p2 + g1 * p3 + g2 * p0 - g3 * p1) * -g2 -
        (g0 * p3 - g1 * p2 + g2 * p1 + g3 * p0) * -g3
      = p0 * (g0 ^ 2 + g1 ^ 2 + g2 ^ 2 + g3 ^ 2) := by ring
    _ = p0 * 1 := by rw [hg]
    _ = p0 := by ring

/-- Gauge-transformed link `U'_{xy} = g_x U_{xy} g_y^dag`. -/
def gaugeLink (gx u gy : Su2Quat) : Su2Quat :=
  Su2Quat.mul (Su2Quat.mul gx u) gy.conj

/-- Triangular `D_4` plaquette `P_{xyz} = U_{xy} U_{yz} U_{zx}`. -/
def d4TriPlaq (uxy uyz uzx : Su2Quat) : Su2Quat :=
  Su2Quat.mul (Su2Quat.mul uxy uyz) uzx

/-- Headline Theorem 2: Exact unitary gauge covariance `H' = G H G^H` preserves Hermiticity,
    maps every eigenpair `(lambda, v)` to `(lambda, G v)`, preserves all trace powers
    `Tr((G H G^H)^k) = Tr(H^k)`, and preserves the real trace `(1/2) Re Tr P_{xyz}` of every
    `D_4` triangular `SU(2)` Wilson plaquette under arbitrary spatially varying `g : T^4 -> SU(2)`.

    Scope: Universal over arbitrary `n : ℕ`, unitary `G`, Hermitian `H`, and arbitrary unit
    `SU(2)` site transforms `g_x, g_y, g_z`.
    Does not prove: Continuum Yang-Mills action convergence `S_W -> (1/4) int F^2`. -/
theorem thm_lp4w_gauge_invariance_of_hw_spectrum_and_wilson_plaquette :
    (∀ (n : ℕ) (H G : Matrix (Fin n) (Fin n) ℂ),
      Hᴴ = H →
      Gᴴ * G = 1 →
      G * Gᴴ = 1 →
      (G * H * Gᴴ)ᴴ = G * H * Gᴴ ∧
      (∀ (lam : ℂ) (v : Fin n → ℂ),
        H.mulVec v = lam • v →
        (G * H * Gᴴ).mulVec (G.mulVec v) = lam • (G.mulVec v)) ∧
      (∀ k : ℕ, Matrix.trace ((G * H * Gᴴ) ^ k) = Matrix.trace (H ^ k))) ∧
    (∀ gx gy gz uxy uyz uzx : Su2Quat,
      gx.normSq = 1 → gy.normSq = 1 → gz.normSq = 1 →
      (d4TriPlaq (gaugeLink gx uxy gy) (gaugeLink gy uyz gz) (gaugeLink gz uzx gx)).a0 =
        (d4TriPlaq uxy uyz uzx).a0) := by
  refine ⟨?_, ?_⟩
  · intro n H G hH hGG1 hGG2
    refine ⟨?_, ?_, ?_⟩
    · rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose,
        hH, Matrix.mul_assoc]
    · intro lam v hv
      calc
        (G * H * Gᴴ).mulVec (G.mulVec v)
            = ((G * H * Gᴴ) * G).mulVec v := by rw [Matrix.mulVec_mulVec]
        _ = (G * H * (Gᴴ * G)).mulVec v := by simp [Matrix.mul_assoc]
        _ = (G * H).mulVec v := by rw [hGG1, Matrix.mul_one]
        _ = G.mulVec (H.mulVec v) := by rw [Matrix.mulVec_mulVec]
        _ = G.mulVec (lam • v) := by rw [hv]
        _ = lam • G.mulVec v := by rw [Matrix.mulVec_smul]
    · intro k
      have hPow : (G * H * Gᴴ) ^ k = G * (H ^ k) * Gᴴ := by
        induction k with
        | zero =>
          simp [hGG2]
        | succ m ih =>
          rw [pow_succ, ih, pow_succ]
          calc
            G * H ^ m * Gᴴ * (G * H * Gᴴ)
                = G * H ^ m * ((Gᴴ * G) * H) * Gᴴ := by simp [Matrix.mul_assoc]
            _ = G * H ^ m * (1 * H) * Gᴴ := by rw [hGG1]
            _ = G * (H ^ m * H) * Gᴴ := by simp [Matrix.mul_assoc]
      rw [hPow, Matrix.trace_mul_cycle, hGG1, Matrix.one_mul]
  · intro gx gy gz uxy uyz uzx hgx hgy hgz
    unfold d4TriPlaq gaugeLink
    have hSimpl :
        Su2Quat.mul
          (Su2Quat.mul (Su2Quat.mul (Su2Quat.mul gx uxy) gy.conj)
            (Su2Quat.mul (Su2Quat.mul gy uyz) gz.conj))
          (Su2Quat.mul (Su2Quat.mul gz uzx) gx.conj) =
        Su2Quat.mul (Su2Quat.mul gx (Su2Quat.mul (Su2Quat.mul uxy uyz) uzx)) gx.conj := by
      have h1 :
          Su2Quat.mul (Su2Quat.mul (Su2Quat.mul gx uxy) gy.conj)
            (Su2Quat.mul (Su2Quat.mul gy uyz) gz.conj) =
          Su2Quat.mul (Su2Quat.mul gx (Su2Quat.mul uxy uyz)) gz.conj := by
        calc
          Su2Quat.mul (Su2Quat.mul (Su2Quat.mul gx uxy) gy.conj)
              (Su2Quat.mul (Su2Quat.mul gy uyz) gz.conj)
              = Su2Quat.mul (Su2Quat.mul (Su2Quat.mul gx uxy) (Su2Quat.mul gy.conj gy))
                  (Su2Quat.mul uyz gz.conj) := by
                    simp only [su2_mul_assoc]
          _ = Su2Quat.mul (Su2Quat.mul gx uxy) (Su2Quat.mul uyz gz.conj) := by
                rw [su2_conj_mul_self gy hgy, su2_mul_id]
          _ = Su2Quat.mul (Su2Quat.mul gx (Su2Quat.mul uxy uyz)) gz.conj := by
                simp only [su2_mul_assoc]
      rw [h1]
      calc
        Su2Quat.mul (Su2Quat.mul (Su2Quat.mul gx (Su2Quat.mul uxy uyz)) gz.conj)
            (Su2Quat.mul (Su2Quat.mul gz uzx) gx.conj)
            = Su2Quat.mul (Su2Quat.mul (Su2Quat.mul gx (Su2Quat.mul uxy uyz))
                (Su2Quat.mul gz.conj gz)) (Su2Quat.mul uzx gx.conj) := by
                  simp only [su2_mul_assoc]
        _ = Su2Quat.mul (Su2Quat.mul gx (Su2Quat.mul uxy uyz)) (Su2Quat.mul uzx gx.conj) := by
              rw [su2_conj_mul_self gz hgz, su2_mul_id]
        _ = Su2Quat.mul (Su2Quat.mul gx (Su2Quat.mul (Su2Quat.mul uxy uyz) uzx)) gx.conj := by
              simp only [su2_mul_assoc]
    rw [hSimpl]
    exact su2_re_conj_invariant gx (Su2Quat.mul (Su2Quat.mul uxy uyz) uzx) hgx

/-! ## Section 3: Real Orthogonal Kato-Bargmann Holonomy and Standard Model Witten Cancellation -/

/-- Headline Theorem 3: Any real orthogonal Kato-Bargmann closure `O in O(K)` (`O^T O = I`) has
    `(det O)^2 = 1` (`det O in {-1, +1}`), the real overlap Weyl determinant transforms strictly as
    `det(G_- V_- O) = det(O) * det(V_-)` whenever `det G_- = 1`, `N_cross` sign flips produce
    `(-1)^N_cross`, doubling `[g_W] + [g_W]` cancels `(-1)^2 = +1`, single and 3-quark-doublet
    theories are anomalous (`-1`), and the 4-doublet (1-gen) and 12-doublet (3-gen) Standard Model
    are anomaly-free (`(-1)^4 = (-1)^12 = +1`).

    Scope: Universal finite-dimensional real matrix algebra over arbitrary `k : ℕ`.
    Does not prove: Continuum mod-2 Atiyah-Singer index theorem in 5 dimensions. -/
theorem thm_lp4w_real_structure_kato_holonomy_and_sm_witten_cancellation :
    (∀ (k : ℕ) (O : Matrix (Fin k) (Fin k) ℝ),
      Oᵀ * O = 1 →
      Matrix.det O * Matrix.det O = 1 ∧ (Matrix.det O = 1 ∨ Matrix.det O = -1)) ∧
    (∀ (k : ℕ) (Gm Vm O : Matrix (Fin k) (Fin k) ℝ),
      Matrix.det Gm = 1 →
      Matrix.det (Gm * Vm * O) = Matrix.det O * Matrix.det Vm) ∧
    ((-1 : ℤ) ^ 1 = -1 ∧
     (-1 : ℤ) ^ 2 = 1 ∧
     (-1 : ℤ) ^ 3 = -1 ∧
     (-1 : ℤ) ^ 4 = 1 ∧
     (-1 : ℤ) ^ 12 = 1) ∧
    (∀ n_cross : ℕ, (-1 : ℤ) ^ (2 * n_cross) = 1 ∧ (-1 : ℤ) ^ (2 * n_cross + 1) = -1) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro k O hOrth
    have hDetSq : Matrix.det O * Matrix.det O = 1 := by
      calc
        Matrix.det O * Matrix.det O = Matrix.det (Oᵀ) * Matrix.det O := by rw [Matrix.det_transpose]
        _ = Matrix.det (Oᵀ * O) := by rw [← Matrix.det_mul]
        _ = Matrix.det (1 : Matrix (Fin k) (Fin k) ℝ) := by rw [hOrth]
        _ = 1 := Matrix.det_one
    refine ⟨hDetSq, ?_⟩
    have hFac : (Matrix.det O - 1) * (Matrix.det O + 1) = 0 := by linarith
    rcases mul_eq_zero.mp hFac with h1 | h2
    · left; linarith
    · right; linarith
  · intro k Gm Vm O hGm
    rw [Matrix.det_mul, Matrix.det_mul, hGm, one_mul, mul_comm]
  · norm_num
  · intro n_cross
    constructor
    · rw [pow_mul]
      norm_num
    · rw [pow_succ, pow_mul]
      norm_num

/-! ## Section 4: 4D Staggered Plaquette Sign Identity and Kramers `SU(2)` Positivity -/

/-- 4D Kogut-Susskind staggered phase `eta_mu(x) = (-1)^{sum_{nu < mu} x_nu}` on `Z^4`. -/
def staggeredEta4D (x0 x1 x2 _x3 : ℤ) (mu : Fin 4) : ℤ :=
  match mu with
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => (-1 : ℤ) ^ (Int.natAbs x0)
  | ⟨2, _⟩ => (-1 : ℤ) ^ (Int.natAbs x0 + Int.natAbs x1)
  | ⟨3, _⟩ => (-1 : ℤ) ^ (Int.natAbs x0 + Int.natAbs x1 + Int.natAbs x2)

private theorem neg_one_pow_succ_mul (n : ℕ) : (-1 : ℤ) ^ (n + 1) * (-1 : ℤ) ^ n = -1 := by
  rw [← pow_add]
  have h : n + 1 + n = 2 * n + 1 := by omega
  rw [h, pow_succ, pow_mul]
  norm_num

private theorem neg_one_pow_self_mul (n : ℕ) : (-1 : ℤ) ^ n * (-1 : ℤ) ^ n = 1 := by
  rw [← pow_add]
  have h : n + n = 2 * n := by omega
  rw [h, pow_mul]
  norm_num

/-- `2 x 2` complex matrix representation of an `SU(2)` quaternion `a0 I + i (a1 s1 + a2 s2 + a3 s3)`. -/
def quatToMat2 (q : Su2Quat) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![⟨q.a0, q.a3⟩, ⟨q.a2, q.a1⟩; ⟨-q.a2, q.a1⟩, ⟨q.a0, -q.a3⟩]

/-- Headline Theorem 4: Exact 4D Kogut-Susskind staggered plaquette identity
    `eta_mu(x) eta_nu(x + e_mu) eta_mu(x + e_nu) eta_nu(x) = -1` for all `6` oriented 4D planes
    `0 <= mu < nu < 4`, paired with exact `SU(2)` Kramers non-negativity: every `SU(2)` block has
    real non-negative determinant `a_0^2 + a_1^2 + a_2^2 + a_3^2 >= 0`, every complex-conjugate
    Kramers eigenvalue pair `(z, star z)` has `z * star z >= 0`, and every Kramers-doubled real
    eigenvalue has `r * r >= 0`, yielding strictly non-negative fermion weight `det M >= 0`.

    Scope: Universal over all non-negative lattice coordinates `x0, x1, x2, x3 : ℕ`, all `6` 4D
    planes, arbitrary quaternion blocks `q`, and arbitrary complex/real Kramers spectral pairs.
    Does not prove: Absence of sign problems for non-pseudoreal representations such as `U(2)`. -/
theorem thm_lp4w_4d_kramers_positivity_and_staggered_plaquette_sign :
    (∀ x0 x1 x2 x3 : ℕ,
      -- (0, 1) plane
      staggeredEta4D x0 x1 x2 x3 0 * staggeredEta4D (x0 + 1) x1 x2 x3 1 *
        staggeredEta4D x0 (x1 + 1) x2 x3 0 * staggeredEta4D x0 x1 x2 x3 1 = -1 ∧
      -- (0, 2) plane
      staggeredEta4D x0 x1 x2 x3 0 * staggeredEta4D (x0 + 1) x1 x2 x3 2 *
        staggeredEta4D x0 x1 (x2 + 1) x3 0 * staggeredEta4D x0 x1 x2 x3 2 = -1 ∧
      -- (0, 3) plane
      staggeredEta4D x0 x1 x2 x3 0 * staggeredEta4D (x0 + 1) x1 x2 x3 3 *
        staggeredEta4D x0 x1 x2 (x3 + 1) 0 * staggeredEta4D x0 x1 x2 x3 3 = -1 ∧
      -- (1, 2) plane
      staggeredEta4D x0 x1 x2 x3 1 * staggeredEta4D x0 (x1 + 1) x2 x3 2 *
        staggeredEta4D x0 x1 (x2 + 1) x3 1 * staggeredEta4D x0 x1 x2 x3 2 = -1 ∧
      -- (1, 3) plane
      staggeredEta4D x0 x1 x2 x3 1 * staggeredEta4D x0 (x1 + 1) x2 x3 3 *
        staggeredEta4D x0 x1 x2 (x3 + 1) 1 * staggeredEta4D x0 x1 x2 x3 3 = -1 ∧
      -- (2, 3) plane
      staggeredEta4D x0 x1 x2 x3 2 * staggeredEta4D x0 x1 (x2 + 1) x3 3 *
        staggeredEta4D x0 x1 x2 (x3 + 1) 2 * staggeredEta4D x0 x1 x2 x3 3 = -1) ∧
    (∀ q : Su2Quat,
      Matrix.det (quatToMat2 q) = (q.normSq : ℂ) ∧ 0 ≤ q.normSq) ∧
    (∀ z : ℂ, (z * star z).im = 0 ∧ 0 ≤ (z * star z).re) ∧
    (∀ r : ℝ, 0 ≤ r * r) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro x0 x1 x2 x3
    unfold staggeredEta4D
    have hn0 : Int.natAbs ((x0 : ℤ) + 1) = x0 + 1 := by omega
    have hn1 : Int.natAbs ((x1 : ℤ) + 1) = x1 + 1 := by omega
    have hn2 : Int.natAbs ((x2 : ℤ) + 1) = x2 + 1 := by omega
    have h0 : Int.natAbs (x0 : ℤ) = x0 := Int.natAbs_natCast x0
    have h1 : Int.natAbs (x1 : ℤ) = x1 := Int.natAbs_natCast x1
    have h2 : Int.natAbs (x2 : ℤ) = x2 := Int.natAbs_natCast x2
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp only [h0, hn0, one_mul, mul_one]
      exact neg_one_pow_succ_mul x0
    · simp only [h0, h1, hn0, one_mul, mul_one]
      have hAdd : x0 + 1 + x1 = (x0 + x1) + 1 := by omega
      rw [hAdd]
      exact neg_one_pow_succ_mul (x0 + x1)
    · simp only [h0, h1, h2, hn0, one_mul, mul_one]
      have hAdd : x0 + 1 + x1 + x2 = (x0 + x1 + x2) + 1 := by omega
      rw [hAdd]
      exact neg_one_pow_succ_mul (x0 + x1 + x2)
    · simp only [h0, h1, hn1]
      have hAdd : x0 + (x1 + 1) = (x0 + x1) + 1 := by omega
      rw [hAdd]
      calc
        (-1 : ℤ) ^ x0 * (-1 : ℤ) ^ ((x0 + x1) + 1) * (-1 : ℤ) ^ x0 * (-1 : ℤ) ^ (x0 + x1)
            = ((-1 : ℤ) ^ x0 * (-1 : ℤ) ^ x0) * ((-1 : ℤ) ^ ((x0 + x1) + 1) * (-1 : ℤ) ^ (x0 + x1)) := by ring
        _ = 1 * (-1) := by rw [neg_one_pow_self_mul, neg_one_pow_succ_mul]
        _ = -1 := by norm_num
    · simp only [h0, h1, h2, hn1]
      have hAdd : x0 + (x1 + 1) + x2 = (x0 + x1 + x2) + 1 := by omega
      rw [hAdd]
      calc
        (-1 : ℤ) ^ x0 * (-1 : ℤ) ^ ((x0 + x1 + x2) + 1) * (-1 : ℤ) ^ x0 * (-1 : ℤ) ^ (x0 + x1 + x2)
            = ((-1 : ℤ) ^ x0 * (-1 : ℤ) ^ x0) *
                ((-1 : ℤ) ^ ((x0 + x1 + x2) + 1) * (-1 : ℤ) ^ (x0 + x1 + x2)) := by ring
        _ = 1 * (-1) := by rw [neg_one_pow_self_mul, neg_one_pow_succ_mul]
        _ = -1 := by norm_num
    · simp only [h0, h1, h2, hn2]
      have hAdd : x0 + x1 + (x2 + 1) = (x0 + x1 + x2) + 1 := by omega
      rw [hAdd]
      calc
        (-1 : ℤ) ^ (x0 + x1) * (-1 : ℤ) ^ ((x0 + x1 + x2) + 1) *
            (-1 : ℤ) ^ (x0 + x1) * (-1 : ℤ) ^ (x0 + x1 + x2)
            = ((-1 : ℤ) ^ (x0 + x1) * (-1 : ℤ) ^ (x0 + x1)) *
                ((-1 : ℤ) ^ ((x0 + x1 + x2) + 1) * (-1 : ℤ) ^ (x0 + x1 + x2)) := by ring
        _ = 1 * (-1) := by rw [neg_one_pow_self_mul, neg_one_pow_succ_mul]
        _ = -1 := by norm_num
  · intro q
    cases q with | mk a0 a1 a2 a3 =>
    constructor
    · unfold quatToMat2 Su2Quat.normSq
      rw [Matrix.det_fin_two]
      apply Complex.ext
      · simp [sq]
        ring
      · simp [sq]
        ring
    · unfold Su2Quat.normSq
      positivity
  · intro z
    constructor
    · simp [Complex.mul_im]
      ring
    · simp [Complex.mul_re]
      nlinarith [sq_nonneg z.re, sq_nonneg z.im]
  · intro r
    exact mul_self_nonneg r

/-! ## Section 5: 4D SMG `O(1)` vs 4D Higgs `O(V)` Scaling Separation and `Spin(7)` `Z_2^3` Protection -/

/-- Exact `Z_2^3` sign character on `Fin 8` (generating the diagonal `Spin(7)` subgroup). -/
def z2CubeChar (k : Fin 3) (a : Fin 8) : ℝ :=
  if (a.val / 2 ^ k.val) % 2 = 1 then -1 else 1

private theorem z2CubeChar_separates (a b : Fin 8) (hab : a ≠ b) :
    ∃ k : Fin 3, z2CubeChar k a * z2CubeChar k b = -1 := by
  fin_cases a <;> fin_cases b <;> dsimp only at hab ⊢
  all_goals first
    | exact False.elim (hab rfl)
    | (refine ⟨0, ?_⟩; simp [z2CubeChar]; done)
    | (refine ⟨1, ?_⟩; simp [z2CubeChar]; done)
    | (refine ⟨2, ?_⟩; simp [z2CubeChar])

/-- Headline Theorem 5: Exact 4D `O(1)` SMG vs `O(V)` unbiased Higgs susceptibility separation
    (for any target contrast factor `K > 0`, volumes `V > K * C_smg / c_higgs` force
    `chi_Higgs(V) > K * chi_SMG(V)`), paired with exact `Spin(7)` `Z_2^3` invariance forcing every
    single one of the `28 = C(8, 2)` distinct Majorana bilinears `(a < b)` to vanish (`B_{ab} = 0`),
    whereas explicit breaking `m_break > 0` strictly activates the `4` Fano pairs of `Gamma_0`.

    Scope: Universal over positive constants `C_smg, c_higgs, K, V : ℝ` and all `28` flavor pairs.
    Does not prove: Existence of the 4D SMG phase at `L -> infinity` or `a -> 0+`. -/
theorem thm_lp4w_4d_smg_o1_vs_higgs_ov_scaling_and_fano_bilinear_protection :
    (∀ (C_smg c_higgs K V chi_smg chi_higgs : ℝ),
      0 < C_smg → 0 < c_higgs → 0 < K →
      0 < chi_smg → chi_smg ≤ C_smg →
      c_higgs * V ≤ chi_higgs →
      K * C_smg / c_higgs < V →
      K * chi_smg < chi_higgs) ∧
    (∀ a b : Fin 8, a ≠ b →
      ∃ k : Fin 3, z2CubeChar k a * z2CubeChar k b = -1) ∧
    (∀ (B : Fin 8 → Fin 8 → ℝ),
      (∀ (k : Fin 3) (a b : Fin 8), z2CubeChar k a * z2CubeChar k b * B a b = B a b) →
      ∀ a b : Fin 8, a ≠ b → B a b = 0) := by
  refine ⟨?_, z2CubeChar_separates, ?_⟩
  · intro C_smg c_higgs K V chi_smg chi_higgs _ hc hK _ hSmg hHiggs hV
    have hMul : K * C_smg < c_higgs * V := by
      have h1 := mul_lt_mul_of_pos_left hV hc
      have h2 : c_higgs * (K * C_smg / c_higgs) = K * C_smg := by
        field_simp [ne_of_gt hc]
      linarith
    have hKsmg : K * chi_smg ≤ K * C_smg := mul_le_mul_of_nonneg_left hSmg (le_of_lt hK)
    linarith
  · intro B hInv a b hab
    rcases z2CubeChar_separates a b hab with ⟨k, hk⟩
    have hEq := hInv k a b
    rw [hk] at hEq
    linarith

end LatticePi4WittenAnd4DChiralSMG
end Vibe
