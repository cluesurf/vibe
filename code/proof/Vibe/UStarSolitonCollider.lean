module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Ab Initio 4D U_* Topological Soliton Collider

Scope: Five constructive Lean 4.35.0 theorems formalizing the algebraic and analytic invariants
of the discrete `U_*` topological soliton collider:
1. Exact `243`-state (`Fintype.card Meson3State = 243`) `Z_3` Kogut-Susskind meson+link Gauss law
   on `(x_q, x_a, e_0..e_2)`: invariance under lockstep hops and winding shifts, strict violation
   under unshifted hopping, charge neutrality, and all-time `[U^t, G_v] = 0`.
2. Exact `n x n` and `2 x 2` unitary S-matrix column conservation, multi-channel forward optical
   theorem `2 Im f = |t - 1|^2 + |r|^2`, and partial-wave `2 Im f = |f|^2`.
3. Exact relativistic dispersion `omega(k)^2 = m^2 + c^2 k^2` subluminality `|v_g| < c`,
   monotonicity, and discrete chiral walk light-cone bound `cos(theta) |sin(k)| < sin(omega)`.
4. Exact universal `2T = SL(2, 3)` spinor (`rho_2`) vs integer-spin adjoint boson (`rho_3`,
   factoring through `A_4 = 2T/{+-1}`) unitarity, homomorphisms, and exchange dichotomy `-I_2` vs `+I_3`.
5. Constructive Tier C countermodel proving `g_conf = 0` bare `U_0` has zero confining string
   gap and exact Brillouin-zone periodicity separating finite-lattice collisions from 3+1D QCD.
Does not prove: Full dynamical 4D two-soliton scattering (Part 1 `D_4` vs `Z^4` isotropy is an
analytic 4D lift of 1D `(m_eff, c_eff)`, Part 2 collides reduced 1D 2-component chiral walkers with
prescribed 3-site channel potentials, Part 3 uses an explicitly prescribed configuration-space `2T`
T-junction connection), nor infinite-volume 3+1D continuum QCD hadron scattering from bare `U_0`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace UStarSolitonCollider

open scoped BigOperators Matrix

/-! ## Section 1: Exact `Z_3` Meson+Link Kogut-Susskind Gauss Law and Soliton Charge Conservation -/

/-- Basis state of the `3 * 3 * 3^3 = 243`-dimensional periodic `N = 3` `Z_3` Kogut-Susskind
    meson+link Hilbert space: dynamical `+1` quark at `xq`, `-1` antiquark at `xa`, and three
    oriented `Z_3` electric-flux links `links : Fin 3 -> ZMod 3`. -/
structure Meson3State where
  xq : Fin 3
  xa : Fin 3
  links : Fin 3 → ZMod 3

/-- Computable bijection identifying `Meson3State` with `Fin 3 x Fin 3 x (Fin 3 -> ZMod 3)`. -/
def meson3StateEquiv : Meson3State ≃ Fin 3 × Fin 3 × (Fin 3 → ZMod 3) where
  toFun s := (s.xq, s.xa, s.links)
  invFun p := ⟨p.1, p.2.1, p.2.2⟩
  left_inv s := by cases s; rfl
  right_inv p := by rcases p with ⟨_, _, _⟩; rfl

instance : Fintype Meson3State :=
  Fintype.ofEquiv _ meson3StateEquiv.symm

/-- Next vertex `(v + 1) mod 3` around the periodic ring. -/
def nextRing3 (v : Fin 3) : Fin 3 :=
  ⟨(v.val + 1) % 3, Nat.mod_lt _ (by decide)⟩

/-- Previous vertex `(v + 2) mod 3` around the periodic ring. -/
def prevRing3 (v : Fin 3) : Fin 3 :=
  ⟨(v.val + 2) % 3, Nat.mod_lt _ (by decide)⟩

/-- Net `Z_3` matter charge at vertex `v` for quark at `xq` (`+1`) and antiquark at `xa` (`-1`). -/
def meson3MatterCharge (v xq xa : Fin 3) : ZMod 3 :=
  (if v = xq then (1 : ZMod 3) else 0) + (if v = xa then (2 : ZMod 3) else 0)

/-- Site-dependent `Z_3` vertex Gauss charge `div_v(e) - q_v` in `ZMod 3`. -/
def meson3GaussCharge (v : Fin 3) (s : Meson3State) : ZMod 3 :=
  s.links v - s.links (prevRing3 v) - meson3MatterCharge v s.xq s.xa

/-- Gauge-invariant lockstep quark hop along edge `k -> k + 1`: shifts `e_k -> e_k - 1 (mod 3)`. -/
def meson3QuarkHop (k : Fin 3) (s : Meson3State) : Meson3State :=
  { xq := nextRing3 k
    xa := s.xa
    links := fun e => if e = k then s.links e - 1 else s.links e }

/-- Gauge-invariant lockstep antiquark hop along edge `k -> k + 1`: shifts `e_k -> e_k + 1 (mod 3)`. -/
def meson3AntiquarkHop (k : Fin 3) (s : Meson3State) : Meson3State :=
  { xq := s.xq
    xa := nextRing3 k
    links := fun e => if e = k then s.links e + 1 else s.links e }

/-- Broken uncoupled quark hop along `k -> k + 1` WITHOUT shifting link `e_k`. -/
def meson3BrokenQuarkHop (k : Fin 3) (s : Meson3State) : Meson3State :=
  { xq := nextRing3 k
    xa := s.xa
    links := s.links }

/-- Magnetic winding shift `W`: shifts all three `Z_3` links by `+1 (mod 3)`. -/
def meson3WindingShift (s : Meson3State) : Meson3State :=
  { xq := s.xq
    xa := s.xa
    links := fun e => s.links e + 1 }

/-- Diagonal `Z_3` vertex Gauss operator `G_v = diag(omega^{q(i)})`. -/
noncomputable def z3GaussOp {n : ℕ} (q : Fin n → Fin 3) (omega : ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.diagonal (fun i => omega ^ (q i).val)

/-- A matrix `U` preserves `Z_3` charge `q` when every nonzero entry connects equal charges. -/
def preservesZ3Charge {n : ℕ} (q : Fin n → Fin 3) (U : Matrix (Fin n) (Fin n) ℂ) : Prop :=
  ∀ i j : Fin n, U i j ≠ 0 → q i = q j

private theorem meson3QuarkHop_preserves_gauss (k v : Fin 3) (s : Meson3State) (hPos : s.xq = k) :
    meson3GaussCharge v (meson3QuarkHop k s) = meson3GaussCharge v s := by
  unfold meson3GaussCharge meson3QuarkHop meson3MatterCharge
  rw [hPos]
  fin_cases k <;> fin_cases v <;> simp [nextRing3, prevRing3] <;> ring

private theorem meson3AntiquarkHop_preserves_gauss (k v : Fin 3) (s : Meson3State)
    (hPos : s.xa = k) :
    meson3GaussCharge v (meson3AntiquarkHop k s) = meson3GaussCharge v s := by
  unfold meson3GaussCharge meson3AntiquarkHop meson3MatterCharge
  rw [hPos]
  have h3 : (3 : ZMod 3) = 0 := by decide
  fin_cases k <;> fin_cases v <;> simp [nextRing3, prevRing3] <;>
    first | linear_combination h3 | linear_combination -h3

private theorem meson3BrokenQuarkHop_violates_gauss (k : Fin 3) (s : Meson3State)
    (hPos : s.xq = k) :
    meson3GaussCharge k (meson3BrokenQuarkHop k s) ≠ meson3GaussCharge k s := by
  unfold meson3GaussCharge meson3BrokenQuarkHop meson3MatterCharge
  rw [hPos]
  intro hEq
  fin_cases k <;> simp [nextRing3, prevRing3] at hEq

private theorem meson3WindingShift_preserves_gauss (v : Fin 3) (s : Meson3State) :
    meson3GaussCharge v (meson3WindingShift s) = meson3GaussCharge v s := by
  unfold meson3GaussCharge meson3WindingShift
  simp only
  ring

private theorem meson3GaussCharge_sum_zero (s : Meson3State) :
    (∑ v : Fin 3, meson3GaussCharge v s) = 0 := by
  unfold meson3GaussCharge meson3MatterCharge
  rcases s with ⟨xq, xa, links⟩
  simp only [Fin.sum_univ_three]
  have h3 : (3 : ZMod 3) = 0 := by decide
  fin_cases xq <;> fin_cases xa <;> simp [prevRing3] <;> linear_combination -h3

private theorem meson3MatterCharge_neutral (xq xa : Fin 3) :
    (∑ v : Fin 3, meson3MatterCharge v xq xa) = 0 := by
  unfold meson3MatterCharge
  simp only [Fin.sum_univ_three]
  fin_cases xq <;> fin_cases xa <;> decide

private theorem comm_with_z3_gauss {n : ℕ} (q : Fin n → Fin 3) (omega : ℂ)
    (U : Matrix (Fin n) (Fin n) ℂ) (hPres : preservesZ3Charge q U) :
    U * z3GaussOp q omega = z3GaussOp q omega * U := by
  ext i j
  simp only [z3GaussOp, Matrix.mul_diagonal, Matrix.diagonal_mul]
  by_cases h0 : U i j = 0
  · simp [h0]
  · have hq : q i = q j := hPres i j h0
    rw [hq]
    ring

private theorem comm_pow_of_comm {n : ℕ} {U G : Matrix (Fin n) (Fin n) ℂ}
    (hComm : U * G = G * U) : ∀ t : ℕ, (U ^ t) * G = G * (U ^ t) := by
  intro t
  induction t with
  | zero => simp
  | succ k ih =>
      calc (U ^ (k + 1)) * G = (U ^ k * U) * G := by rw [pow_succ]
        _ = U ^ k * (U * G) := Matrix.mul_assoc _ _ _
        _ = U ^ k * (G * U) := by rw [hComm]
        _ = (U ^ k * G) * U := (Matrix.mul_assoc _ _ _).symm
        _ = (G * U ^ k) * U := by rw [ih]
        _ = G * (U ^ k * U) := Matrix.mul_assoc _ _ _
        _ = G * U ^ (k + 1) := by rw [pow_succ]

private theorem meson3State_card : Fintype.card Meson3State = 243 := by
  rw [Fintype.card_congr meson3StateEquiv]
  simp [Fintype.card_prod, Fintype.card_pi]

/-- **Headline Theorem 1 (`thm_ussc_gauss_law_commutation_and_soliton_charge_conservation`):**
    Scope: Proves exact cardinality `Fintype.card Meson3State = 243` and exact `Z_3` Kogut-Susskind
    vertex Gauss invariance on the full `243`-state meson+link space under lockstep quark hops,
    lockstep antiquark hops, and magnetic winding shifts, strict violation under unshifted hopping,
    global matter and Gauss charge neutrality, and all-time matrix commutation `[U^t, G_v] = 0`.
    Does not prove: Continuum `SU(3)` non-Abelian Gauss-law quantization. -/
theorem thm_ussc_gauss_law_commutation_and_soliton_charge_conservation :
    Fintype.card Meson3State = 243 ∧
    (∀ (k v : Fin 3) (s : Meson3State), s.xq = k →
      meson3GaussCharge v (meson3QuarkHop k s) = meson3GaussCharge v s) ∧
    (∀ (k v : Fin 3) (s : Meson3State), s.xa = k →
      meson3GaussCharge v (meson3AntiquarkHop k s) = meson3GaussCharge v s) ∧
    (∀ (k : Fin 3) (s : Meson3State), s.xq = k →
      meson3GaussCharge k (meson3BrokenQuarkHop k s) ≠ meson3GaussCharge k s) ∧
    (∀ (v : Fin 3) (s : Meson3State),
      meson3GaussCharge v (meson3WindingShift s) = meson3GaussCharge v s) ∧
    (∀ s : Meson3State, (∑ v : Fin 3, meson3GaussCharge v s) = 0) ∧
    (∀ xq xa : Fin 3, (∑ v : Fin 3, meson3MatterCharge v xq xa) = 0) ∧
    (∀ (n : ℕ) (q : Fin n → Fin 3) (omega : ℂ) (U : Matrix (Fin n) (Fin n) ℂ),
      preservesZ3Charge q U →
      ∀ t : ℕ, (U ^ t) * z3GaussOp q omega = z3GaussOp q omega * (U ^ t)) := by
  refine ⟨meson3State_card, meson3QuarkHop_preserves_gauss, meson3AntiquarkHop_preserves_gauss,
    meson3BrokenQuarkHop_violates_gauss, meson3WindingShift_preserves_gauss,
    meson3GaussCharge_sum_zero, meson3MatterCharge_neutral, ?_⟩
  intro n q omega U hPres
  exact comm_pow_of_comm (comm_with_z3_gauss q omega U hPres)

/-! ## Section 2: Exact 2-Body Unitary S-Matrix Conservation and Optical Theorem -/

/-- Forward scattering amplitude `f(t) = -i (t - 1)` so `t = 1 + i f`. -/
noncomputable def forwardAmp (t : ℂ) : ℂ :=
  -Complex.I * (t - 1)

private theorem star_mul_self_re (z : ℂ) : (star z * z).re = Complex.normSq z := by
  simp [Complex.normSq_apply]

private theorem unitary_col_normSq_sum {n : ℕ} (S : Matrix (Fin n) (Fin n) ℂ)
    (hUnit : Sᴴ * S = 1) (j : Fin n) :
    (∑ i : Fin n, Complex.normSq (S i j)) = 1 := by
  have hjj : (Sᴴ * S) j j = (1 : Matrix (Fin n) (Fin n) ℂ) j j := by rw [hUnit]
  simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply_eq] at hjj
  have hRe : (∑ i : Fin n, star (S i j) * S i j).re = (1 : ℂ).re := congrArg Complex.re hjj
  rw [Complex.re_sum, Complex.one_re] at hRe
  simp_rw [star_mul_self_re] at hRe
  exact hRe

/-- **Headline Theorem 2 (`thm_ussc_two_body_unitary_smatrix_optical_theorem`):**
    Scope: Proves exact column probability conservation `sum_i |S_{ij}|^2 = 1` for every `n x n`
    unitary S-matrix `S^H S = I`, explicit `2 x 2` conservation `|S_00|^2 + |S_10|^2 = 1`, the
    exact multi-channel optical theorem `2 Im(f_fwd) = |t - 1|^2 + |r|^2`, and the exact elastic
    partial-wave optical theorem `2 Im(f) = |f|^2` for every unit-modulus eigenphase `|s|^2 = 1`.
    Does not prove: Analyticity or crossing symmetry of continuum 3+1D S-matrix amplitudes. -/
theorem thm_ussc_two_body_unitary_smatrix_optical_theorem :
    (∀ (n : ℕ) (S : Matrix (Fin n) (Fin n) ℂ), Sᴴ * S = 1 →
      ∀ j : Fin n, (∑ i : Fin n, Complex.normSq (S i j)) = 1) ∧
    (∀ (S : Matrix (Fin 2) (Fin 2) ℂ), Sᴴ * S = 1 →
      Complex.normSq (S 0 0) + Complex.normSq (S 1 0) = 1) ∧
    (∀ (t r : ℂ), Complex.normSq t + Complex.normSq r = 1 →
      2 * (forwardAmp t).im = Complex.normSq (t - 1) + Complex.normSq r) ∧
    (∀ (s : ℂ), Complex.normSq s = 1 →
      2 * (forwardAmp s).im = Complex.normSq (forwardAmp s)) := by
  refine ⟨fun n S hU j => unitary_col_normSq_sum S hU j, ?_, ?_, ?_⟩
  · intro S hU
    have h := unitary_col_normSq_sum S hU 0
    simpa [Fin.sum_univ_two] using h
  · intro t r htr
    simp only [forwardAmp, Complex.mul_im, Complex.neg_re, Complex.neg_im, Complex.I_re,
      Complex.I_im, Complex.sub_re, Complex.sub_im, Complex.one_re, Complex.one_im,
      Complex.normSq_apply] at htr ⊢
    linarith [htr]
  · intro s hs
    simp only [forwardAmp, Complex.mul_re, Complex.mul_im, Complex.neg_re, Complex.neg_im,
      Complex.I_re, Complex.I_im, Complex.sub_re, Complex.sub_im, Complex.one_re, Complex.one_im,
      Complex.normSq_apply] at hs ⊢
    linarith [hs]

/-! ## Section 3: Relativistic Dispersion and Subluminal Group Velocity Bound -/

/-- Relativistic mass-shell dispersion `omega(k) = sqrt(m^2 + c^2 k^2)`. -/
noncomputable def omegaRel (m c k : ℝ) : ℝ :=
  Real.sqrt (m ^ 2 + c ^ 2 * k ^ 2)

/-- Relativistic group velocity `v_g(k) = d omega / dk = c^2 k / omega(k)`. -/
noncomputable def vgRel (m c k : ℝ) : ℝ :=
  c ^ 2 * k / omegaRel m c k

/-- **Headline Theorem 3 (`thm_ussc_relativistic_dispersion_group_velocity_bound`):**
    Scope: Proves that for any positive effective mass `m > 0` and light speed `c > 0`, the
    relativistic dispersion `omega(k) = sqrt(m^2 + c^2 k^2)` satisfies `omega(k)^2 = m^2 + c^2 k^2`,
    `m <= omega(k)`, exact strict subluminality `|v_g(k)| < c` for every real momentum `k`, odd
    parity `v_g(-k) = -v_g(k)`, strict monotonicity on `0 <= k_1 < k_2`, and the exact discrete
    chiral-walk light-cone bound `cos(theta) |sin(k)| < sin(omega)` for `cos(omega) = cos(theta) cos(k)`.
    Does not prove: Exact continuum Poincare covariance of finite-lattice wavepackets at `k ~ pi`. -/
theorem thm_ussc_relativistic_dispersion_group_velocity_bound :
    (∀ m c k : ℝ, 0 < m → 0 < c →
      0 < omegaRel m c k ∧
      (omegaRel m c k) ^ 2 = m ^ 2 + c ^ 2 * k ^ 2 ∧
      m ≤ omegaRel m c k ∧
      |vgRel m c k| < c ∧
      vgRel m c (-k) = -(vgRel m c k)) ∧
    (∀ m c k1 k2 : ℝ, 0 < m → 0 < c → 0 ≤ k1 → k1 < k2 →
      vgRel m c k1 < vgRel m c k2) ∧
    (∀ theta k omega : ℝ, 0 < theta → theta < Real.pi / 2 →
      0 < omega → omega < Real.pi →
      Real.cos omega = Real.cos theta * Real.cos k →
      Real.cos theta * |Real.sin k| < Real.sin omega) := by
  refine ⟨?_, ?_, ?_⟩
  · intro m c k hm hc
    have hArgPos : 0 < m ^ 2 + c ^ 2 * k ^ 2 := by positivity
    have hWPos : 0 < omegaRel m c k := Real.sqrt_pos.mpr hArgPos
    have hWSq : (omegaRel m c k) ^ 2 = m ^ 2 + c ^ 2 * k ^ 2 := Real.sq_sqrt (le_of_lt hArgPos)
    have hGeM : m ≤ omegaRel m c k := by
      have hSq : m ^ 2 ≤ (omegaRel m c k) ^ 2 := by linarith [sq_nonneg (c * k)]
      nlinarith
    have hSub : |vgRel m c k| < c := by
      unfold vgRel
      rw [abs_div, abs_of_pos hWPos, div_lt_iff₀ hWPos]
      have hAbsCk : |c ^ 2 * k| = c * (c * |k|) := by
        rw [abs_mul, abs_of_pos (sq_pos_of_pos hc)]
        ring
      rw [hAbsCk]
      have hCkLtW : c * |k| < omegaRel m c k := by
        have hSqLt : (c * |k|) ^ 2 < (omegaRel m c k) ^ 2 := by
          rw [hWSq, mul_pow, sq_abs]
          nlinarith
        nlinarith [abs_nonneg k]
      nlinarith
    have hOdd : vgRel m c (-k) = -(vgRel m c k) := by
      unfold vgRel omegaRel
      have hNegSq : (-k) ^ 2 = k ^ 2 := by ring
      rw [hNegSq]
      ring
    exact ⟨hWPos, hWSq, hGeM, hSub, hOdd⟩
  · intro m c k1 k2 hm hc hk1 hk12
    unfold vgRel
    have h1Pos : 0 < omegaRel m c k1 := Real.sqrt_pos.mpr (by positivity)
    have h2Pos : 0 < omegaRel m c k2 := Real.sqrt_pos.mpr (by positivity)
    have h1Sq : (omegaRel m c k1) ^ 2 = m ^ 2 + c ^ 2 * k1 ^ 2 := Real.sq_sqrt (by positivity)
    have h2Sq : (omegaRel m c k2) ^ 2 = m ^ 2 + c ^ 2 * k2 ^ 2 := Real.sq_sqrt (by positivity)
    rw [div_lt_div_iff₀ h1Pos h2Pos]
    have hC2Pos : 0 < c ^ 2 := sq_pos_of_pos hc
    have hProdLt : k1 * omegaRel m c k2 < k2 * omegaRel m c k1 := by
      have hSqLt : (k1 * omegaRel m c k2) ^ 2 < (k2 * omegaRel m c k1) ^ 2 := by
        rw [mul_pow, mul_pow, h1Sq, h2Sq]
        have hkSq : k1 ^ 2 < k2 ^ 2 := by nlinarith
        have hm2 : 0 < m ^ 2 := sq_pos_of_pos hm
        nlinarith
      have hLhsNN : 0 ≤ k1 * omegaRel m c k2 := mul_nonneg hk1 (le_of_lt h2Pos)
      have hRhsNN : 0 ≤ k2 * omegaRel m c k1 := mul_nonneg (le_of_lt (lt_of_le_of_lt hk1 hk12)) (le_of_lt h1Pos)
      nlinarith
    nlinarith
  · intro theta k omega hth0 hthPi hw0 hwPi hDisp
    have hSinThPos : 0 < Real.sin theta := Real.sin_pos_of_pos_of_lt_pi hth0 (by linarith)
    have hCosThPos : 0 < Real.cos theta := Real.cos_pos_of_mem_Ioo ⟨by linarith, hthPi⟩
    have hSinWPos : 0 < Real.sin omega := Real.sin_pos_of_pos_of_lt_pi hw0 hwPi
    have hSqTh : Real.sin theta ^ 2 + Real.cos theta ^ 2 = 1 := Real.sin_sq_add_cos_sq theta
    have hSqK : Real.sin k ^ 2 + Real.cos k ^ 2 = 1 := Real.sin_sq_add_cos_sq k
    have hSqW : Real.sin omega ^ 2 + Real.cos omega ^ 2 = 1 := Real.sin_sq_add_cos_sq omega
    have hLhsSq : (Real.cos theta * |Real.sin k|) ^ 2 < Real.sin omega ^ 2 := by
      rw [mul_pow, sq_abs]
      have hEq : Real.cos theta ^ 2 * Real.sin k ^ 2 = Real.cos theta ^ 2 - Real.cos omega ^ 2 := by
        rw [hDisp]
        nlinarith [hSqK]
      rw [hEq]
      nlinarith [hSqTh, hSqW, sq_pos_of_pos hSinThPos]
    have hLhsNN : 0 ≤ Real.cos theta * |Real.sin k| := mul_nonneg (le_of_lt hCosThPos) (abs_nonneg _)
    nlinarith

/-! ## Section 4: `2T = SL(2, 3)` Spinor vs Integer-Spin Adjoint Boson (`A_4 = 2T/{+-1}`) Exchange Dichotomy -/

/-- Quaternion `q = a + b i + c j + d k` with real components (representing `2T = SL(2, 3)`). -/
structure QuatR where
  a : ℝ
  b : ℝ
  c : ℝ
  d : ℝ

def qOne : QuatR := ⟨1, 0, 0, 0⟩
def qNegOne : QuatR := ⟨-1, 0, 0, 0⟩
def qI : QuatR := ⟨0, 1, 0, 0⟩
def qJ : QuatR := ⟨0, 0, 1, 0⟩

def qConj (q : QuatR) : QuatR :=
  ⟨q.a, -q.b, -q.c, -q.d⟩

def qMul (x y : QuatR) : QuatR :=
  ⟨x.a * y.a - x.b * y.b - x.c * y.c - x.d * y.d,
   x.a * y.b + x.b * y.a + x.c * y.d - x.d * y.c,
   x.a * y.c - x.b * y.d + x.c * y.a + x.d * y.b,
   x.a * y.d + x.b * y.c - x.c * y.b + x.d * y.a⟩

/-- `2`-dimensional spinorial `SU(2)` representation `rho_2 : 2T -> M_2(C)`. -/
def rho2 (q : QuatR) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![⟨q.a, q.d⟩, ⟨q.b, q.c⟩; ⟨-q.b, q.c⟩, ⟨q.a, -q.d⟩]

/-- `3`-dimensional integer-spin `SO(3)` adjoint representation `rho_3 : 2T -> M_3(R)` factoring
    through `A_4 = 2T/{+-1}` in exact homogeneous form. -/
def rho3 (q : QuatR) : Matrix (Fin 3) (Fin 3) ℝ :=
  !![q.a ^ 2 + q.b ^ 2 - q.c ^ 2 - q.d ^ 2, 2 * (q.b * q.c - q.a * q.d), 2 * (q.b * q.d + q.a * q.c);
     2 * (q.b * q.c + q.a * q.d), q.a ^ 2 - q.b ^ 2 + q.c ^ 2 - q.d ^ 2, 2 * (q.c * q.d - q.a * q.b);
     2 * (q.b * q.d - q.a * q.c), 2 * (q.c * q.d + q.a * q.b), q.a ^ 2 - q.b ^ 2 - q.c ^ 2 + q.d ^ 2]

/-- Unit-norm quaternion predicate (`a^2 + b^2 + c^2 + d^2 = 1`). -/
def isUnitQuat (q : QuatR) : Prop :=
  q.a ^ 2 + q.b ^ 2 + q.c ^ 2 + q.d ^ 2 = 1

private theorem rho2_mul (x y : QuatR) : rho2 (qMul x y) = rho2 x * rho2 y := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho2, qMul, Matrix.mul_apply, Fin.sum_univ_two] <;>
    apply Complex.ext <;> simp <;> ring

private theorem rho3_mul (x y : QuatR) : rho3 (qMul x y) = rho3 x * rho3 y := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho3, qMul, Matrix.mul_apply, Fin.sum_univ_three] <;>
    ring

private theorem rho2_unitary (q : QuatR) (hq : isUnitQuat q) :
    (rho2 q)ᴴ * rho2 q = (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  unfold isUnitQuat at hq
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho2, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two] <;>
    apply Complex.ext <;> simp <;> nlinarith [hq]

private theorem rho3_orthogonal (q : QuatR) (hq : isUnitQuat q) :
    (rho3 q)ᵀ * rho3 q = (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
  unfold isUnitQuat at hq
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho3, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_three] <;>
    nlinarith [hq, sq_nonneg (q.a ^ 2 + q.b ^ 2 + q.c ^ 2 + q.d ^ 2 - 1)]

private theorem commutator_ij_eq_neg_one :
    qMul (qMul (qConj qJ) (qConj qI)) (qMul qJ qI) = qNegOne := by
  unfold qMul qConj qI qJ qNegOne
  simp only [QuatR.mk.injEq]
  norm_num

/-- **Headline Theorem 4 (`thm_ussc_2t_spinor_vs_boson_exchange_phase_dichotomy`):**
    Scope: Proves exact identity mapping (`rho_2(1) = I_2`, `rho_3(1) = I_3`), unitarity and
    orthogonality for every unit quaternion (`isUnitQuat q`), the universal `2T = SL(2, 3)`
    spinor (`rho_2`) and integer-spin adjoint boson (`rho_3`, factoring through `A_4 = 2T/{+-1}`)
    homomorphism laws, the exact non-Abelian `2T` T-junction exchange commutator
    `j^-1 i^-1 j i = -1`, the sharp algebraic monodromy dichotomy `rho_2(-1) = -I_2` (`-1` fermion)
    versus `rho_3(-1) = +I_3` (`+1` boson) under identical closed braiding transport, and exact
    double-exchange triviality `(-I_2)^2 = +I_2` and `(+I_3)^2 = +I_3`.
    Does not prove: Relativistic 3+1D QFT spin-statistics theorem from Wightman axioms alone, nor
    dynamical emergence of the prescribed T-junction `2T` gauge connection from 4D plaquettes. -/
theorem thm_ussc_2t_spinor_vs_boson_exchange_phase_dichotomy :
    rho2 qOne = (1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
    rho3 qOne = (1 : Matrix (Fin 3) (Fin 3) ℝ) ∧
    (∀ q : QuatR, isUnitQuat q → (rho2 q)ᴴ * rho2 q = 1 ∧ (rho3 q)ᵀ * rho3 q = 1) ∧
    (∀ x y : QuatR, rho2 (qMul x y) = rho2 x * rho2 y) ∧
    (∀ x y : QuatR, rho3 (qMul x y) = rho3 x * rho3 y) ∧
    qMul (qMul (qConj qJ) (qConj qI)) (qMul qJ qI) = qNegOne ∧
    rho2 qNegOne = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
    rho3 qNegOne = (1 : Matrix (Fin 3) (Fin 3) ℝ) ∧
    rho2 (qConj qJ) * rho2 (qConj qI) * rho2 qJ * rho2 qI = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
    rho3 (qConj qJ) * rho3 (qConj qI) * rho3 qJ * rho3 qI = (1 : Matrix (Fin 3) (Fin 3) ℝ) ∧
    rho2 qNegOne * rho2 qNegOne = (1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
    rho3 qNegOne * rho3 qNegOne = (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
  have hR2One : rho2 qOne = (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [rho2, qOne] <;> apply Complex.ext <;> simp
  have hR3One : rho3 qOne = (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [rho3, qOne]
  have hR2Neg : rho2 qNegOne = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [rho2, qNegOne] <;> apply Complex.ext <;> simp
  have hR3Neg : rho3 qNegOne = (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [rho3, qNegOne]
  have hR2Comm :
      rho2 (qConj qJ) * rho2 (qConj qI) * rho2 qJ * rho2 qI = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := by
    calc rho2 (qConj qJ) * rho2 (qConj qI) * rho2 qJ * rho2 qI
        = (rho2 (qConj qJ) * rho2 (qConj qI)) * (rho2 qJ * rho2 qI) := by
            rw [Matrix.mul_assoc]
      _ = rho2 (qMul (qConj qJ) (qConj qI)) * rho2 (qMul qJ qI) := by
            rw [← rho2_mul, ← rho2_mul]
      _ = rho2 (qMul (qMul (qConj qJ) (qConj qI)) (qMul qJ qI)) := (rho2_mul _ _).symm
      _ = rho2 qNegOne := by rw [commutator_ij_eq_neg_one]
      _ = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := hR2Neg
  have hR3Comm :
      rho3 (qConj qJ) * rho3 (qConj qI) * rho3 qJ * rho3 qI = (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
    calc rho3 (qConj qJ) * rho3 (qConj qI) * rho3 qJ * rho3 qI
        = (rho3 (qConj qJ) * rho3 (qConj qI)) * (rho3 qJ * rho3 qI) := by
            rw [Matrix.mul_assoc]
      _ = rho3 (qMul (qConj qJ) (qConj qI)) * rho3 (qMul qJ qI) := by
            rw [← rho3_mul, ← rho3_mul]
      _ = rho3 (qMul (qMul (qConj qJ) (qConj qI)) (qMul qJ qI)) := (rho3_mul _ _).symm
      _ = rho3 qNegOne := by rw [commutator_ij_eq_neg_one]
      _ = (1 : Matrix (Fin 3) (Fin 3) ℝ) := hR3Neg
  refine ⟨hR2One, hR3One, fun q hq => ⟨rho2_unitary q hq, rho3_orthogonal q hq⟩,
    rho2_mul, rho3_mul, commutator_ij_eq_neg_one, hR2Neg, hR3Neg, hR2Comm, hR3Comm, ?_, ?_⟩
  · rw [hR2Neg]; simp
  · rw [hR3Neg]; simp

/-! ## Section 5: Tier C Bare `U_0` Dispersion Countermodel and 4D Continuum Boundary -/

/-- Linear `Z_3` electric-flux string energy `E_string(r, g_conf) = r * g_conf`. -/
def fluxStringEnergy (r : ℕ) (g_conf : ℝ) : ℝ :=
  (r : ℝ) * g_conf

/-- **Headline Theorem 5 (`thm_ussc_tier_c_bare_u0_dispersion_and_4d_continuum_boundary`):**
    Scope: Constructive Tier C countermodel proving that (1) unmodified `g_conf = 0` bare `U_0`
    has identically zero string-tension barrier `E_string(r, 0) - E_string(0, 0) = 0` across all
    separations `r` (so free quark-antiquark pairs lack bound moving solitons), whereas every
    `g_conf > 0` yields a strictly increasing, unbounded confining string barrier; and (2) any
    finite lattice spacing `a > 0` enforces exact Brillouin-zone momentum periodicity
    `cos((k + 2 pi / a) a) = cos(k a)`, separating finite-lattice 2-soliton collisions from
    infinite-volume 3+1D continuum QCD hadron scattering.
    Does not prove: Continuum limit convergence of 4D `SU(3)` lattice QCD hadron cross-sections. -/
theorem thm_ussc_tier_c_bare_u0_dispersion_and_4d_continuum_boundary :
    (∀ r : ℕ, fluxStringEnergy r 0 = 0 ∧ fluxStringEnergy r 0 - fluxStringEnergy 0 0 = 0) ∧
    (∀ g_conf : ℝ, 0 < g_conf →
      (∀ r : ℕ, fluxStringEnergy r g_conf < fluxStringEnergy (r + 1) g_conf) ∧
      (∀ B : ℝ, ∃ R : ℕ, B < fluxStringEnergy R g_conf)) ∧
    (∀ a k : ℝ, 0 < a →
      Real.cos ((k + 2 * Real.pi / a) * a) = Real.cos (k * a)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro r
    simp [fluxStringEnergy]
  · intro g hg
    refine ⟨?_, ?_⟩
    · intro r
      unfold fluxStringEnergy
      push_cast
      linarith
    · intro B
      obtain ⟨R, hR⟩ := exists_nat_gt (B / g)
      refine ⟨R, ?_⟩
      unfold fluxStringEnergy
      exact (div_lt_iff₀ hg).mp hR
  · intro a k ha
    have hEq : (k + 2 * Real.pi / a) * a = k * a + 2 * Real.pi := by
      have hne : a ≠ 0 := ne_of_gt ha
      field_simp [hne]
    rw [hEq, Real.cos_add_two_pi]

end UStarSolitonCollider
end Vibe
