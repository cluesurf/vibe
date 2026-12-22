module

public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Gamma.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Data.Matrix.Mul
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Lorentz-Invariant 4D Causal-Set 1-Loop UV Renormalization

Scope: Four custom-axiom-free Lean 4.35.0 public headline theorems pairing with
`causal-set-covariant-1loop-renormalization-rust`, its TS verifier, and research note:
(1) Epstein-Glaser causal splitting `(A_1 - i Delta/2)^2 - (A_1 + i Delta/2)^2 = -2 i A_1 Delta`
    and `i * (-2 i A_1 Delta) = +2 A_1 Delta` (`Delta = K_R - K_A`), `x^1`-axis `SO^+(3,1)` boost
    preservation, and order-isomorphism + inner-product invariance of `causalBubbleSum`;
(2) Johnston resolvent factorizations `K_m - K_M = (b_M - b_m) K_M K_m` (`PV1`) and `PV2`
    `K_m + c_1 K_{M_1} + c_2 K_{M_2} = (b_1 - b_0)(b_2 - b_0) K_{M_2} K_{M_1} K_m` over any
    `CommRing R`, bridged via `StrictlyCausal` to `orderIntervalCount` (exact Hasse-link vanishing
    at `|I| = 0` and 2-chain vanishing at `|I| <= 1`), plus 4D `PV2` sum rules and quartic positivity;
(3) Algebraic 4D diamond-overlap null factorization & `[0, 1]` bounds, exact `Real.Gamma` moment
    identities (`gammaMean = gammaVariance = alpha`, relative variance `2/(2n+1)`), resummed
    `s`-channel elastic unitarity `|S|^2 = 1` / optical theorem (`g_R = 0` free boundary), and
    wrong-sign `-i*eps` violation `|S_bad|^2 = 1 + 8 rho_PS^2 |T_bad|^2 > 1`;
(4) Lightcone subtraction obstruction `(cos(omega t) - 1) * w = -2 sin^2(omega t/2) * w < 0`
    (`cos(pi) - 1 = -2`), negative-norm PV ghost sign `pv2Weight1 < 0`, and 4D linear scale
    compression `(T / l_0)^4 = 24 N / pi`.

Does not prove: Coordinate-free external states at `p != 0` (`causalBubbleSum` uses flat Minkowski
embedding coordinates `x` for `e^{-i p . (x_i - x_j)}`; only `B_0` and internal `A_1(n), K_R(n)`
are purely order-theoretic), ordered continuum limits `N, T, M_1, M_2 -> infinity`, removal of
negative-norm PV ghosts above `s >= (m + M_1)^2` or `O(s/M_1^2)` regulator artifacts, finite-`T`
`S`-matrix unitarity (fixed-`D_T` `O(1/T)` boundary effects break boost invariance, smear `4 m^2`,
and shift `|S_dia|^2`), curved-background propagator derivation (internal `A_1, K_R` presuppose
flat 4D Minkowski Bessel kernels and `V_4(tau) = (pi/24) tau^4`), geometric 4D diamond intersection
or Lebesgue integral derivations of Gamma moments and `Im B_F = rho_PS`, `t`- or `u`-channel
crossing symmetry, `s >= 16 m^2` inelastic channels, all-orders `L >= 2` overlapping BPHZ,
non-perturbative interacting 4D AQFT / Type `III_1` nets, spacelike Wightman positivity without
Minkowski embedding, or dynamical causal-set quantum gravity backreaction.

Headline theorems:
1. `Vibe.CausalSetCovariantOneLoopRenormalization.thm_cs1l_epstein_glaser_causal_splitting_and_order_equivariance`
2. `Vibe.CausalSetCovariantOneLoopRenormalization.thm_cs1l_pauli_villars_uv_pole_and_link_annihilation`
3. `Vibe.CausalSetCovariantOneLoopRenormalization.thm_cs1l_diamond_overlap_and_elastic_unitarity`
4. `Vibe.CausalSetCovariantOneLoopRenormalization.thm_cs1l_lightcone_obstruction_and_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

namespace Vibe
namespace CausalSetCovariantOneLoopRenormalization

/-! ## Section 1: Epstein-Glaser Causal Splitting & Active `SO^+(3, 1)` Order Equivariance -/

/-- Minkowski 4-vector inner product in signature `(-, +, +, +)`. -/
def minkDot (p v : Fin 4 → ℝ) : ℝ :=
  -(p 0 * v 0) + p 1 * v 1 + p 2 * v 2 + p 3 * v 3

/-- Minkowski squared interval `sigma(v) = -v_0^2 + v_1^2 + v_2^2 + v_3^2`. -/
def minkNormSq (v : Fin 4 → ℝ) : ℝ :=
  minkDot v v

/-- Pointwise subtraction of 4-vectors in `R^(1, 3)`. -/
def sub4 (x y : Fin 4 → ℝ) : Fin 4 → ℝ :=
  fun mu => x mu - y mu

/-- Active 4D `SO^+(3, 1)` Lorentz boost along the `x^1`-axis with `(c, s) = (cosh eta, sinh eta)`. -/
def lorentzBoost4 (c s : ℝ) (v : Fin 4 → ℝ) : Fin 4 → ℝ :=
  fun mu =>
    match mu.val with
    | 0 => c * v 0 + s * v 1
    | 1 => s * v 0 + c * v 1
    | 2 => v 2
    | _ => v 3

/-- Intrinsic Alexandrov order-interval cardinality `|I(j, i)| = |{k | j < k < i}|` on a finite
    causal set `(Fin n, rel)` (purely combinatorial, zero coordinates). -/
def orderIntervalCount {n : ℕ} (rel : Fin n → Fin n → Prop) [DecidableRel rel]
    (j i : Fin n) : ℕ :=
  (Finset.univ.filter (fun k : Fin n => rel j k ∧ rel k i)).card

/-- Intrinsic causal-set 1-loop bubble sum over causal pairs `rel j i`, weighted by a pure
    order-interval kernel `kernel : ℕ → ℝ` and an external phase function `phase : ℝ → ℂ`. -/
def causalBubbleSum {n : ℕ} (rel : Fin n → Fin n → Prop) [DecidableRel rel]
    (x : Fin n → Fin 4 → ℝ) (p : Fin 4 → ℝ)
    (kernel : ℕ → ℝ) (phase : ℝ → ℂ) : ℂ :=
  ∑ i : Fin n, ∑ j : Fin n,
    if rel j i then
      phase (-(minkDot p (sub4 (x i) (x j)))) * (kernel (orderIntervalCount rel j i) : ℂ)
    else 0

private theorem epstein_glaser_commutator_identity (a1 delta : ℝ) :
    ((a1 : ℂ) - Complex.I * ((delta : ℂ) / 2)) ^ 2 -
      ((a1 : ℂ) + Complex.I * ((delta : ℂ) / 2)) ^ 2 =
    -(2 * Complex.I * (a1 : ℂ) * (delta : ℂ)) ∧
    Complex.I * (((a1 : ℂ) - Complex.I * ((delta : ℂ) / 2)) ^ 2 -
      ((a1 : ℂ) + Complex.I * ((delta : ℂ) / 2)) ^ 2) =
    2 * (a1 : ℂ) * (delta : ℂ) := by
  refine ⟨by ring, ?_⟩
  have h1 : ((a1 : ℂ) - Complex.I * ((delta : ℂ) / 2)) ^ 2 -
      ((a1 : ℂ) + Complex.I * ((delta : ℂ) / 2)) ^ 2 =
      -(2 * Complex.I * (a1 : ℂ) * (delta : ℂ)) := by ring
  rw [h1]
  have hI2 : Complex.I * Complex.I = -1 := Complex.I_mul_I
  calc Complex.I * -(2 * Complex.I * (a1 : ℂ) * (delta : ℂ))
      = -(2 * (Complex.I * Complex.I) * (a1 : ℂ) * (delta : ℂ)) := by ring
    _ = -(2 * (-1 : ℂ) * (a1 : ℂ) * (delta : ℂ)) := by rw [hI2]
    _ = 2 * (a1 : ℂ) * (delta : ℂ) := by ring

private theorem lorentzBoost4_preserves_minkDot {c s : ℝ} (hcs : c ^ 2 - s ^ 2 = 1)
    (p v : Fin 4 → ℝ) :
    minkDot (lorentzBoost4 c s p) (lorentzBoost4 c s v) = minkDot p v := by
  unfold minkDot lorentzBoost4
  dsimp only [Fin.val_zero, Fin.val_one, Fin.val_two]
  have h3 : (3 : Fin 4).val = 3 := rfl
  rw [h3]
  calc
    -((c * p 0 + s * p 1) * (c * v 0 + s * v 1)) +
        (s * p 0 + c * p 1) * (s * v 0 + c * v 1) + p 2 * v 2 + p 3 * v 3
      = -(c ^ 2 - s ^ 2) * (p 0 * v 0) + (c ^ 2 - s ^ 2) * (p 1 * v 1) +
        p 2 * v 2 + p 3 * v 3 := by ring
    _ = -(p 0 * v 0) + p 1 * v 1 + p 2 * v 2 + p 3 * v 3 := by rw [hcs]; ring

private theorem lorentzBoost4_preserves_future_timelike {c s : ℝ}
    (hc : 0 < c) (hcs : c ^ 2 - s ^ 2 = 1)
    (v : Fin 4 → ℝ) (hv0 : 0 < v 0) (htl : minkNormSq v < 0) :
    0 < lorentzBoost4 c s v 0 := by
  change 0 < c * v 0 + s * v 1
  have h1 : v 1 ^ 2 < v 0 ^ 2 := by
    unfold minkNormSq minkDot at htl
    nlinarith [sq_nonneg (v 2), sq_nonneg (v 3)]
  have hs2 : s ^ 2 < c ^ 2 := by linarith
  have hprod : (s * v 1) ^ 2 < (c * v 0) ^ 2 := by
    have hmul : s ^ 2 * v 1 ^ 2 < c ^ 2 * v 0 ^ 2 := by
      have h_nonneg_s : 0 ≤ s ^ 2 := sq_nonneg s
      have h_pos_v0 : 0 < v 0 ^ 2 := sq_pos_of_pos hv0
      nlinarith
    linarith [show (s * v 1) ^ 2 = s ^ 2 * v 1 ^ 2 by ring,
              show (c * v 0) ^ 2 = c ^ 2 * v 0 ^ 2 by ring]
  have hcv : 0 < c * v 0 := mul_pos hc hv0
  nlinarith

private theorem orderIntervalCount_equiv {n : ℕ}
    (rel rel' : Fin n → Fin n → Prop) [DecidableRel rel] [DecidableRel rel']
    (e : Fin n ≃ Fin n)
    (hiso : ∀ a b : Fin n, rel' (e a) (e b) ↔ rel a b)
    (j i : Fin n) :
    orderIntervalCount rel' (e j) (e i) = orderIntervalCount rel j i := by
  unfold orderIntervalCount
  refine Finset.card_bij (fun k _ => e.symm k) ?_ ?_ ?_
  · intro k hk
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hk ⊢
    have hjk : rel' (e j) (e (e.symm k)) := by simpa using hk.1
    have hki : rel' (e (e.symm k)) (e i) := by simpa using hk.2
    exact ⟨(hiso j (e.symm k)).mp hjk, (hiso (e.symm k) i).mp hki⟩
  · intro a _ b _ hab
    exact e.symm.injective hab
  · intro k hk
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hk
    refine ⟨e k, ?_, by simp⟩
    simp only [Finset.mem_filter, Finset.mem_univ, true_and]
    exact ⟨(hiso j k).mpr hk.1, (hiso k i).mpr hk.2⟩

private theorem causalBubbleSum_equiv {n : ℕ}
    (rel rel' : Fin n → Fin n → Prop) [DecidableRel rel] [DecidableRel rel']
    (e : Fin n ≃ Fin n)
    (hiso : ∀ a b : Fin n, rel' (e a) (e b) ↔ rel a b)
    (x x' : Fin n → Fin 4 → ℝ) (p p' : Fin 4 → ℝ)
    (hdot : ∀ i j : Fin n, minkDot p' (sub4 (x' (e i)) (x' (e j))) = minkDot p (sub4 (x i) (x j)))
    (kernel : ℕ → ℝ) (phase : ℝ → ℂ) :
    causalBubbleSum rel' x' p' kernel phase = causalBubbleSum rel x p kernel phase := by
  symm
  unfold causalBubbleSum
  refine Fintype.sum_equiv e _ _ ?_
  intro i
  refine Fintype.sum_equiv e _ _ ?_
  intro j
  by_cases hji : rel j i
  · have hji' : rel' (e j) (e i) := (hiso j i).mpr hji
    simp only [hji, hji', ↓reduceIte, hdot i j, orderIntervalCount_equiv rel rel' e hiso j i]
  · have hji' : ¬ rel' (e j) (e i) := fun h => hji ((hiso j i).mp h)
    simp only [hji, hji', ↓reduceIte]

private theorem lorentzBoost4_sub4 (c s : ℝ) (u v : Fin 4 → ℝ) :
    lorentzBoost4 c s (sub4 u v) = sub4 (lorentzBoost4 c s u) (lorentzBoost4 c s v) := by
  funext mu
  fin_cases mu
  · change c * (u 0 - v 0) + s * (u 1 - v 1) = (c * u 0 + s * u 1) - (c * v 0 + s * v 1)
    ring
  · change s * (u 0 - v 0) + c * (u 1 - v 1) = (s * u 0 + c * u 1) - (s * v 0 + c * v 1)
    ring
  · change u 2 - v 2 = u 2 - v 2
    rfl
  · change u 3 - v 3 = u 3 - v 3
    rfl

private theorem sub4_unit_timelike_norm :
    minkNormSq (sub4 (fun mu : Fin 4 => if mu.val = 0 then (1 : ℝ) else 0) (fun _ => 0)) = -1 := by
  unfold minkNormSq minkDot sub4
  norm_num

/-- Headline Theorem 1: Exact Epstein-Glaser causal splitting eliminates spacelike pairs
    (`Delta = 0`), active 4D `x^1`-axis `SO^+(3,1)` boosts preserve Minkowski inner products,
    displacement differences (`sub4`), and future timelike cones, and every causal 1-loop bubble
    sum with order-interval internal kernel `K(|I(j, i)|)` is strictly invariant under
    causal-order isomorphisms paired with Minkowski inner-product preservation on external
    plane-wave phases. -/
theorem thm_cs1l_epstein_glaser_causal_splitting_and_order_equivariance :
    (∀ a1 delta : ℝ,
      ((a1 : ℂ) - Complex.I * ((delta : ℂ) / 2)) ^ 2 -
        ((a1 : ℂ) + Complex.I * ((delta : ℂ) / 2)) ^ 2 =
      -(2 * Complex.I * (a1 : ℂ) * (delta : ℂ)) ∧
      Complex.I * (((a1 : ℂ) - Complex.I * ((delta : ℂ) / 2)) ^ 2 -
        ((a1 : ℂ) + Complex.I * ((delta : ℂ) / 2)) ^ 2) =
      2 * (a1 : ℂ) * (delta : ℂ)) ∧
    (∀ a1 : ℝ,
      ((a1 : ℂ) - Complex.I * ((0 : ℂ) / 2)) ^ 2 -
        ((a1 : ℂ) + Complex.I * ((0 : ℂ) / 2)) ^ 2 = 0) ∧
    (∀ c s : ℝ, 0 < c → c ^ 2 - s ^ 2 = 1 →
      (∀ p v : Fin 4 → ℝ,
        minkDot (lorentzBoost4 c s p) (lorentzBoost4 c s v) = minkDot p v) ∧
      (∀ u v : Fin 4 → ℝ,
        lorentzBoost4 c s (sub4 u v) = sub4 (lorentzBoost4 c s u) (lorentzBoost4 c s v)) ∧
      (∀ v : Fin 4 → ℝ, 0 < v 0 → minkNormSq v < 0 → 0 < lorentzBoost4 c s v 0)) ∧
    minkNormSq (sub4 (fun mu : Fin 4 => if mu.val = 0 then (1 : ℝ) else 0) (fun _ => 0)) = -1 ∧
    (∀ (n : ℕ) (rel rel' : Fin n → Fin n → Prop) [DecidableRel rel] [DecidableRel rel']
      (e : Fin n ≃ Fin n),
      (∀ a b : Fin n, rel' (e a) (e b) ↔ rel a b) →
      ∀ (x x' : Fin n → Fin 4 → ℝ) (p p' : Fin 4 → ℝ),
      (∀ i j : Fin n, minkDot p' (sub4 (x' (e i)) (x' (e j))) = minkDot p (sub4 (x i) (x j))) →
      ∀ (kernel : ℕ → ℝ) (phase : ℝ → ℂ),
        causalBubbleSum rel' x' p' kernel phase = causalBubbleSum rel x p kernel phase) := by
  refine ⟨epstein_glaser_commutator_identity, ?_, ?_, sub4_unit_timelike_norm, ?_⟩
  · intro a1
    ring
  · intro c s hc hcs
    exact ⟨lorentzBoost4_preserves_minkDot hcs,
      lorentzBoost4_sub4 c s,
      lorentzBoost4_preserves_future_timelike hc hcs⟩
  · intro n rel rel' _ _ e hiso x x' p p' hdot kernel phase
    exact causalBubbleSum_equiv rel rel' e hiso x x' p p' hdot kernel phase

/-! ## Section 2: Johnston Resolvent Link/2-Chain Annihilation & 4D Double Pauli-Villars (`PV2`) -/

/-- Double Pauli-Villars (`PV2`) ghost weight `c_1 = -(M_2^2 - m^2) / (M_2^2 - M_1^2)`. -/
noncomputable def pv2Weight1 (m m1 m2 : ℝ) : ℝ :=
  -((m2 ^ 2 - m ^ 2) / (m2 ^ 2 - m1 ^ 2))

/-- Double Pauli-Villars (`PV2`) ghost weight `c_2 = (M_1^2 - m^2) / (M_2^2 - M_1^2)`. -/
noncomputable def pv2Weight2 (m m1 m2 : ℝ) : ℝ :=
  (m1 ^ 2 - m ^ 2) / (m2 ^ 2 - m1 ^ 2)

/-- Exact matrix resolvent identity for Johnston's retarded propagator `K_m = K_0 - beta_m K_0 K_m`:
    when `(1 + beta_m K_0) K_m = K_0` and `K_M (1 + beta_M K_0) = K_0`, the PV1 difference
    annihilates `K_0` identically: `K_m - K_M = (beta_M - beta_m) (K_m * K_M)`. -/
private theorem johnston_resolvent_pv1_annihilation
    {R : Type*} [CommRing R] {n : ℕ}
    (K0 Km KM : Matrix (Fin n) (Fin n) R) (bm bM : R)
    (hm : Km + bm • (K0 * Km) = K0)
    (hM : KM + bM • (KM * K0) = K0) :
    Km - KM = (bM - bm) • (KM * Km) := by
  have h1 : KM * (Km + bm • (K0 * Km)) = KM * K0 := congrArg (fun X => KM * X) hm
  have h2 : (KM + bM • (KM * K0)) * Km = K0 * Km := congrArg (fun X => X * Km) hM
  simp only [Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul,
    Matrix.mul_assoc] at h1 h2
  -- From h1: KM * Km + bm • (KM * K0 * Km) = KM * K0
  -- From h2: KM * Km + bM • (KM * K0 * Km) = K0 * Km
  have hdiff : Km - KM = bM • (KM * K0) - bm • (K0 * Km) := by
    have h_eq : (Km + bm • (K0 * Km)) - (KM + bM • (KM * K0)) = K0 - K0 := by rw [hm, hM]
    simp only [sub_self] at h_eq
    calc Km - KM
        = (Km + bm • (K0 * Km)) - (KM + bM • (KM * K0)) +
          (bM • (KM * K0) - bm • (K0 * Km)) := by abel
      _ = 0 + (bM • (KM * K0) - bm • (K0 * Km)) := by rw [h_eq]
      _ = bM • (KM * K0) - bm • (K0 * Km) := by simp
  have hsub : bM • (KM * K0) - bm • (K0 * Km) =
      bM • (KM * Km + bm • (KM * (K0 * Km))) - bm • (KM * Km + bM • (KM * (K0 * Km))) := by
    rw [h1, h2]
  rw [hdiff, hsub]
  ext i j
  simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  ring

/-- Exact double-Pauli-Villars (`PV2`) 2-chain annihilation for arbitrary `n x n` resolvent
    matrices: `K_m + c_1 K_{M_1} + c_2 K_{M_2} = (b_1 - b_0)(b_2 - b_0) K_{M_2} K_{M_1} K_m`
    when `1 + c_1 + c_2 = 0` and `b_0 + c_1 b_1 + c_2 b_2 = 0`! -/
private theorem johnston_resolvent_pv2_annihilation
    {R : Type*} [CommRing R] {n : ℕ}
    (K0 Km K1 K2 : Matrix (Fin n) (Fin n) R) (b0 b1 b2 c1 c2 : R)
    (hm : Km + b0 • (K0 * Km) = K0)
    (h1r : K1 + b1 • (K1 * K0) = K0)
    (h1l : K1 + b1 • (K0 * K1) = K0)
    (h2r : K2 + b2 • (K2 * K0) = K0)
    (hc0 : (1 : R) + c1 + c2 = 0)
    (hc2 : b0 + c1 * b1 + c2 * b2 = 0) :
    Km + c1 • K1 + c2 • K2 = ((b1 - b0) * (b2 - b0)) • (K2 * K1 * Km) := by
  have h_m1 : Km - K1 = (b1 - b0) • (K1 * Km) :=
    johnston_resolvent_pv1_annihilation K0 Km K1 b0 b1 hm h1r
  have h_m2 : Km - K2 = (b2 - b0) • (K2 * Km) :=
    johnston_resolvent_pv1_annihilation K0 Km K2 b0 b2 hm h2r
  have h_12 : K1 - K2 = (b2 - b1) • (K2 * K1) :=
    johnston_resolvent_pv1_annihilation K0 K1 K2 b1 b2 h1l h2r
  have hc1_eq : c1 = -(1 + c2) := by
    calc c1 = (1 + c1 + c2) - (1 + c2) := by ring
      _ = 0 - (1 + c2) := by rw [hc0]
      _ = -(1 + c2) := by ring
  have hc2_rel : c2 * (b2 - b1) = b1 - b0 := by
    have h_sub : b0 + -(1 + c2) * b1 + c2 * b2 = 0 := by rw [← hc1_eq]; exact hc2
    have h_lin : c2 * (b2 - b1) - (b1 - b0) = b0 + -(1 + c2) * b1 + c2 * b2 := by ring
    have : c2 * (b2 - b1) - (b1 - b0) = 0 := by rw [h_lin, h_sub]
    exact sub_eq_zero.mp this
  have hcomb2 : Km + c1 • K1 + c2 • K2 =
      (-c1) • (Km - K1) + (-c2) • (Km - K2) := by
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    have h0 : 1 + c1 + c2 = 0 := hc0
    calc Km i j + c1 * K1 i j + c2 * K2 i j
        = (1 + c1 + c2) * Km i j + -c1 * (Km i j - K1 i j) + -c2 * (Km i j - K2 i j) := by ring
      _ = 0 * Km i j + -c1 * (Km i j - K1 i j) + -c2 * (Km i j - K2 i j) := by rw [h0]
      _ = -c1 * (Km i j - K1 i j) + -c2 * (Km i j - K2 i j) := by ring
  rw [hcomb2, h_m1, h_m2]
  have hcoeff : -c1 * (b1 - b0) = c2 * (b2 - b0) := by
    have h_alg : -c1 * (b1 - b0) - c2 * (b2 - b0) =
        -(b0 + c1 * b1 + c2 * b2) + b0 * (1 + c1 + c2) := by ring
    have : -c1 * (b1 - b0) - c2 * (b2 - b0) = 0 := by rw [h_alg, hc2, hc0]; ring
    exact sub_eq_zero.mp this
  have hstep :
      (-c1) • ((b1 - b0) • (K1 * Km)) + (-c2) • ((b2 - b0) • (K2 * Km)) =
      (c2 * (b2 - b0)) • ((K1 - K2) * Km) := by
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
      Matrix.sub_mul]
    rw [← mul_assoc, hcoeff]
    ring
  rw [hstep, h_12, Matrix.smul_mul, smul_smul]
  have hprod : c2 * (b2 - b0) * (b2 - b1) = (b1 - b0) * (b2 - b0) := by
    calc c2 * (b2 - b0) * (b2 - b1)
        = (c2 * (b2 - b1)) * (b2 - b0) := by ring
      _ = (b1 - b0) * (b2 - b0) := by rw [hc2_rel]
  rw [hprod]

/-- A matrix `X` is strictly causal with respect to `rel` if `X i j ≠ 0` implies `rel j i`. -/
def StrictlyCausal {R : Type} [Zero R] {n : ℕ}
    (rel : Fin n → Fin n → Prop) (X : Matrix (Fin n) (Fin n) R) : Prop :=
  ∀ i j : Fin n, X i j ≠ 0 → rel j i

private theorem strictlyCausal_mul_vanishes_on_link
    {R : Type} [CommRing R] {n : ℕ}
    (rel : Fin n → Fin n → Prop) [DecidableRel rel]
    (A B : Matrix (Fin n) (Fin n) R)
    (hA : StrictlyCausal rel A) (hB : StrictlyCausal rel B)
    (i j : Fin n) (hlink : orderIntervalCount rel j i = 0) :
    (A * B) i j = 0 := by
  rw [Matrix.mul_apply]
  apply Finset.sum_eq_zero
  intro k _
  by_cases hAk : A i k = 0
  · rw [hAk, zero_mul]
  · by_cases hBk : B k j = 0
    · rw [hBk, mul_zero]
    · exfalso
      have hki : rel k i := hA i k hAk
      have hjk : rel j k := hB k j hBk
      have hmem : k ∈ Finset.univ.filter (fun m : Fin n => rel j m ∧ rel m i) := by
        simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        exact ⟨hjk, hki⟩
      have hpos : 0 < orderIntervalCount rel j i := Finset.card_pos.mpr ⟨k, hmem⟩
      omega

private theorem strictlyCausal_mul3_vanishes_on_two_chain
    {R : Type} [CommRing R] {n : ℕ}
    (rel : Fin n → Fin n → Prop) [DecidableRel rel]
    (hirrefl : ∀ a : Fin n, ¬ rel a a)
    (htrans : ∀ a b c : Fin n, rel a b → rel b c → rel a c)
    (A B C : Matrix (Fin n) (Fin n) R)
    (hA : StrictlyCausal rel A) (hB : StrictlyCausal rel B) (hC : StrictlyCausal rel C)
    (i j : Fin n) (hcard : orderIntervalCount rel j i ≤ 1) :
    (A * B * C) i j = 0 := by
  rw [Matrix.mul_apply]
  apply Finset.sum_eq_zero
  intro k2 _
  rw [Matrix.mul_apply, Finset.sum_mul]
  apply Finset.sum_eq_zero
  intro k1 _
  by_cases hA1 : A i k1 = 0
  · simp [hA1]
  · by_cases hB12 : B k1 k2 = 0
    · simp [hB12]
    · by_cases hC2 : C k2 j = 0
      · simp [hC2]
      · exfalso
        have h1i : rel k1 i := hA i k1 hA1
        have h21 : rel k2 k1 := hB k1 k2 hB12
        have hj2 : rel j k2 := hC k2 j hC2
        have hj1 : rel j k1 := htrans j k2 k1 hj2 h21
        have h2i : rel k2 i := htrans k2 k1 i h21 h1i
        have hne : k1 ≠ k2 := fun heq => hirrefl k2 (heq ▸ h21)
        have hS : ({k1, k2} : Finset (Fin n)) ⊆
            Finset.univ.filter (fun m : Fin n => rel j m ∧ rel m i) := by
          intro m hm
          simp only [Finset.mem_insert, Finset.mem_singleton] at hm
          simp only [Finset.mem_filter, Finset.mem_univ, true_and]
          rcases hm with rfl | rfl
          · exact ⟨hj1, h1i⟩
          · exact ⟨hj2, h2i⟩
        have hle : ({k1, k2} : Finset (Fin n)).card ≤ orderIntervalCount rel j i :=
          Finset.card_le_card hS
        rw [Finset.card_pair hne] at hle
        omega

/-- Headline Theorem 2: Exact Johnston resolvent matrix factorizations (`K_m - K_M =
    (b_M - b_m) K_M K_m` and `K_m + c_1 K_{M_1} + c_2 K_{M_2} = (b_1 - b_0)(b_2 - b_0)
    K_{M_2} K_{M_1} K_m`) over any commutative ring, bridged directly to `StrictlyCausal`
    support and `orderIntervalCount` (exact Hasse-link vanishing at `|I(j, i)| = 0` for `PV1`
    and exact link/2-chain vanishing at `|I(j, i)| <= 1` for `PV2`), plus 4D `PV2` UV-pole
    (`sum c = 0`), log-tail (`sum c m^2 = 0`), and quartic non-vacuity (`sum c m^4 > 0`). -/
theorem thm_cs1l_pauli_villars_uv_pole_and_link_annihilation :
    (∀ {R : Type} [CommRing R] {n : ℕ}
      (rel : Fin n → Fin n → Prop) [DecidableRel rel]
      (K0 Km KM : Matrix (Fin n) (Fin n) R) (bm bM : R),
      Km + bm • (K0 * Km) = K0 →
      KM + bM • (KM * K0) = K0 →
      Km - KM = (bM - bm) • (KM * Km) ∧
      (StrictlyCausal rel KM → StrictlyCausal rel Km →
        ∀ i j : Fin n, orderIntervalCount rel j i = 0 → (Km - KM) i j = 0)) ∧
    (∀ {R : Type} [CommRing R] {n : ℕ}
      (rel : Fin n → Fin n → Prop) [DecidableRel rel]
      (K0 Km K1 K2 : Matrix (Fin n) (Fin n) R) (b0 b1 b2 c1 c2 : R),
      Km + b0 • (K0 * Km) = K0 →
      K1 + b1 • (K1 * K0) = K0 →
      K1 + b1 • (K0 * K1) = K0 →
      K2 + b2 • (K2 * K0) = K0 →
      (1 : R) + c1 + c2 = 0 →
      b0 + c1 * b1 + c2 * b2 = 0 →
      Km + c1 • K1 + c2 • K2 = ((b1 - b0) * (b2 - b0)) • (K2 * K1 * Km) ∧
      ((∀ a : Fin n, ¬ rel a a) →
        (∀ a b c : Fin n, rel a b → rel b c → rel a c) →
        StrictlyCausal rel K2 → StrictlyCausal rel K1 → StrictlyCausal rel Km →
        ∀ i j : Fin n, orderIntervalCount rel j i ≤ 1 →
          (Km + c1 • K1 + c2 • K2) i j = 0)) ∧
    (∀ m m1 m2 : ℝ, 0 ≤ m → m < m1 → m1 < m2 →
      1 + pv2Weight1 m m1 m2 + pv2Weight2 m m1 m2 = 0 ∧
      m ^ 2 + pv2Weight1 m m1 m2 * m1 ^ 2 + pv2Weight2 m m1 m2 * m2 ^ 2 = 0 ∧
      m ^ 4 + pv2Weight1 m m1 m2 * m1 ^ 4 + pv2Weight2 m m1 m2 * m2 ^ 4 =
        (m1 ^ 2 - m ^ 2) * (m2 ^ 2 - m ^ 2) ∧
      0 < m ^ 4 + pv2Weight1 m m1 m2 * m1 ^ 4 + pv2Weight2 m m1 m2 * m2 ^ 4) := by
  refine ⟨?_, ?_, ?_⟩
  · intro R _ n rel _ K0 Km KM bm bM hm hM
    have hfac := johnston_resolvent_pv1_annihilation K0 Km KM bm bM hm hM
    refine ⟨hfac, fun hKM hKm i j hlink => ?_⟩
    rw [hfac, Matrix.smul_apply, smul_eq_mul,
      strictlyCausal_mul_vanishes_on_link rel KM Km hKM hKm i j hlink, mul_zero]
  · intro R _ n rel _ K0 Km K1 K2 b0 b1 b2 c1 c2 hm h1r h1l h2r hc0 hc2
    have hfac := johnston_resolvent_pv2_annihilation K0 Km K1 K2 b0 b1 b2 c1 c2 hm h1r h1l h2r hc0 hc2
    refine ⟨hfac, fun hirrefl htrans hK2 hK1 hKm i j hcard => ?_⟩
    rw [hfac, Matrix.smul_apply, smul_eq_mul,
      strictlyCausal_mul3_vanishes_on_two_chain rel hirrefl htrans K2 K1 Km hK2 hK1 hKm i j hcard,
      mul_zero]
  · intro m m1 m2 hm0 hm1 hm2
    have h12 : m2 ^ 2 - m1 ^ 2 ≠ 0 := by nlinarith
    have hpos1 : 0 < m1 ^ 2 - m ^ 2 := by nlinarith
    have hpos2 : 0 < m2 ^ 2 - m ^ 2 := by nlinarith
    unfold pv2Weight1 pv2Weight2
    refine ⟨?_, ?_, ?_, ?_⟩
    · field_simp [h12]; ring
    · field_simp [h12]; ring
    · field_simp [h12]; ring
    · have hq : m ^ 4 + -((m2 ^ 2 - m ^ 2) / (m2 ^ 2 - m1 ^ 2)) * m1 ^ 4 +
          (m1 ^ 2 - m ^ 2) / (m2 ^ 2 - m1 ^ 2) * m2 ^ 4 =
          (m1 ^ 2 - m ^ 2) * (m2 ^ 2 - m ^ 2) := by field_simp [h12]; ring
      rw [hq]
      exact mul_pos hpos1 hpos2

/-! ## Section 3: 4D Alexandrov Diamond Overlap, Gamma Posterior & Resummed Elastic Unitarity -/

/-- Exact resummed `s`-channel 1-loop scattering amplitude `T(g_R, B) = -g_R / (1 + g_R B)`. -/
noncomputable def resummedT (gR : ℝ) (B : ℂ) : ℂ :=
  -(gR : ℂ) / (1 + (gR : ℂ) * B)

/-- Partial-wave `s`-channel `S`-matrix `S = 1 + 2 i rho_PS T`. -/
noncomputable def resummedS (rhoPs gR : ℝ) (B : ℂ) : ℂ :=
  1 + 2 * Complex.I * (rhoPs : ℂ) * resummedT gR B

private theorem resummed_optical_and_unitarity (gR bRe rhoPs : ℝ)
    (hden : 0 < (1 + gR * bRe) ^ 2 + (gR * rhoPs) ^ 2) :
    let B : ℂ := (bRe : ℂ) + Complex.I * (rhoPs : ℂ)
    (resummedT gR B).im = rhoPs * Complex.normSq (resummedT gR B) ∧
    Complex.normSq (resummedS rhoPs gR B) = 1 := by
  intro B
  set Z : ℂ := 1 + (gR : ℂ) * B
  have hZre : Z.re = 1 + gR * bRe := by simp [Z, B]
  have hZim : Z.im = gR * rhoPs := by simp [Z, B]
  have hZns : Complex.normSq Z = (1 + gR * bRe) ^ 2 + (gR * rhoPs) ^ 2 := by
    rw [Complex.normSq_apply, hZre, hZim]; ring
  have hZne : Z ≠ 0 := by
    intro h0
    rw [h0, map_zero] at hZns
    linarith
  have hT : resummedT gR B = -(gR : ℂ) / Z := rfl
  have hT_im : (resummedT gR B).im = gR ^ 2 * rhoPs / Complex.normSq Z := by
    rw [hT, Complex.div_im, hZre, hZim]; simp; ring
  have hT_ns : Complex.normSq (resummedT gR B) = gR ^ 2 / Complex.normSq Z := by
    rw [hT, map_div₀, Complex.normSq_neg, Complex.normSq_ofReal]; ring
  have hopt : (resummedT gR B).im = rhoPs * Complex.normSq (resummedT gR B) := by
    rw [hT_im, hT_ns]; ring
  have hS_ns : Complex.normSq (resummedS rhoPs gR B) = 1 := by
    have hS : resummedS rhoPs gR B = ((1 + gR * bRe : ℝ) - Complex.I * (gR * rhoPs : ℝ)) / Z := by
      unfold resummedS resummedT
      change 1 + 2 * Complex.I * (rhoPs : ℂ) * (-(gR : ℂ) / Z) =
        ((1 + gR * bRe : ℝ) - Complex.I * (gR * rhoPs : ℝ)) / Z
      field_simp [hZne]
      apply Complex.ext
      · simp [Z, B]
      · simp [Z, B]; ring
    rw [hS, map_div₀]
    have hnum : Complex.normSq ((1 + gR * bRe : ℝ) - Complex.I * (gR * rhoPs : ℝ)) =
        Complex.normSq Z := by
      rw [hZns, Complex.normSq_apply]
      simp
      ring
    rw [hnum, div_self (by linarith)]
  exact ⟨hopt, hS_ns⟩

private theorem wrong_sign_unitarity_violation (gR bRe rhoPs : ℝ)
    (hg : gR ≠ 0) (hrho : 0 < rhoPs)
    (hden : 0 < (1 + gR * bRe) ^ 2 + (gR * rhoPs) ^ 2) :
    let Bbad : ℂ := (bRe : ℂ) - Complex.I * (rhoPs : ℂ)
    Complex.normSq (resummedS rhoPs gR Bbad) =
      1 + 8 * rhoPs ^ 2 * Complex.normSq (resummedT gR Bbad) ∧
    1 < Complex.normSq (resummedS rhoPs gR Bbad) := by
  intro Bbad
  set Z : ℂ := 1 + (gR : ℂ) * Bbad
  have hZre : Z.re = 1 + gR * bRe := by simp [Z, Bbad]
  have hZim : Z.im = -(gR * rhoPs) := by simp [Z, Bbad]
  have hZns : Complex.normSq Z = (1 + gR * bRe) ^ 2 + (gR * rhoPs) ^ 2 := by
    rw [Complex.normSq_apply, hZre, hZim]; ring
  have hZne : Z ≠ 0 := by
    intro h0; rw [h0, map_zero] at hZns; linarith
  have hT_ns : Complex.normSq (resummedT gR Bbad) = gR ^ 2 / Complex.normSq Z := by
    change Complex.normSq (-(gR : ℂ) / Z) = gR ^ 2 / Complex.normSq Z
    rw [map_div₀, Complex.normSq_neg, Complex.normSq_ofReal]; ring
  have hS : resummedS rhoPs gR Bbad =
      ((1 + gR * bRe : ℝ) - Complex.I * (3 * gR * rhoPs : ℝ)) / Z := by
    unfold resummedS resummedT
    change 1 + 2 * Complex.I * (rhoPs : ℂ) * (-(gR : ℂ) / Z) =
      ((1 + gR * bRe : ℝ) - Complex.I * (3 * gR * rhoPs : ℝ)) / Z
    field_simp [hZne]
    apply Complex.ext
    · simp [Z, Bbad]
    · simp [Z, Bbad]; ring
  have heq : Complex.normSq (resummedS rhoPs gR Bbad) =
      1 + 8 * rhoPs ^ 2 * Complex.normSq (resummedT gR Bbad) := by
    rw [hS, map_div₀, hT_ns]
    have hnum : Complex.normSq ((1 + gR * bRe : ℝ) - Complex.I * (3 * gR * rhoPs : ℝ)) =
        Complex.normSq Z + 8 * rhoPs ^ 2 * gR ^ 2 := by
      rw [hZns, Complex.normSq_apply]; simp; ring
    rw [hnum]
    have hpos : Complex.normSq Z ≠ 0 := by linarith
    field_simp [hpos]
  refine ⟨heq, ?_⟩
  rw [heq, hT_ns]
  have hg2 : 0 < gR ^ 2 := sq_pos_of_ne_zero hg
  have hr2 : 0 < rhoPs ^ 2 := sq_pos_of_pos hrho
  have hpos_term : 0 < 8 * rhoPs ^ 2 * (gR ^ 2 / Complex.normSq Z) := by
    apply mul_pos (mul_pos (by norm_num) hr2) (div_pos hg2 (by linarith))
  linarith

/-- First moment `E[lambda] = Gamma(alpha + 1) / Gamma(alpha)` of `Gamma(alpha, 1)`. -/
noncomputable def gammaMean (alpha : ℝ) : ℝ :=
  Real.Gamma (alpha + 1) / Real.Gamma alpha

/-- Second raw moment `E[lambda^2] = Gamma(alpha + 2) / Gamma(alpha)` of `Gamma(alpha, 1)`. -/
noncomputable def gammaSecondMoment (alpha : ℝ) : ℝ :=
  Real.Gamma (alpha + 2) / Real.Gamma alpha

/-- Variance `Var(lambda) = E[lambda^2] - E[lambda]^2` of `Gamma(alpha, 1)`. -/
noncomputable def gammaVariance (alpha : ℝ) : ℝ :=
  gammaSecondMoment alpha - (gammaMean alpha) ^ 2

private theorem gamma_moments_exact (alpha : ℝ) (ha : 0 < alpha) :
    gammaMean alpha = alpha ∧
    gammaSecondMoment alpha = alpha * (alpha + 1) ∧
    gammaVariance alpha = alpha := by
  have hne : alpha ≠ 0 := ne_of_gt ha
  have ha1 : alpha + 1 ≠ 0 := by linarith
  have hGpos : 0 < Real.Gamma alpha := Real.Gamma_pos_of_pos ha
  have hGne : Real.Gamma alpha ≠ 0 := ne_of_gt hGpos
  have hmean : gammaMean alpha = alpha := by
    unfold gammaMean
    rw [Real.Gamma_add_one hne, mul_div_cancel_right₀ _ hGne]
  have hsec : gammaSecondMoment alpha = alpha * (alpha + 1) := by
    unfold gammaSecondMoment
    have h2 : alpha + 2 = (alpha + 1) + 1 := by ring
    rw [h2, Real.Gamma_add_one ha1, Real.Gamma_add_one hne]
    field_simp [hGne]
  have hvar : gammaVariance alpha = alpha := by
    unfold gammaVariance
    rw [hsec, hmean]
    ring
  exact ⟨hmean, hsec, hvar⟩

/-- Headline Theorem 3: Exact algebraic null-coordinate factorization and `[0, 1]` bounds of the
    4D diamond overlap ratio, exact `Real.Gamma` moment identities (`gammaMean = alpha`,
    `gammaSecondMoment = alpha (alpha + 1)`, `gammaVariance = alpha`, and relative variance
    `2 / (2 n + 1)` at `alpha = n + 1/2`), exact resummed `s`-channel elastic unitarity `|S|^2 = 1`
    and optical theorem `Im T = rho_PS |T|^2` (with free boundary `g_R = 0`), and exact wrong-sign
    `-i*eps` unitarity violation `|S_bad|^2 = 1 + 8 rho_PS^2 |T_bad|^2 > 1`. -/
theorem thm_cs1l_diamond_overlap_and_elastic_unitarity :
    (∀ T t r : ℝ,
      ((T - t) ^ 2 - r ^ 2) ^ 2 = (T - (t + r)) ^ 2 * (T - (t - r)) ^ 2) ∧
    (∀ T u w : ℝ, 0 < T → 0 ≤ w → w ≤ u → u ≤ T →
      0 ≤ (1 - u / T) ^ 2 * (1 - w / T) ^ 2 ∧ (1 - u / T) ^ 2 * (1 - w / T) ^ 2 ≤ 1) ∧
    (∀ n : ℕ,
      let alpha : ℝ := (n : ℝ) + (1 / 2 : ℝ)
      gammaMean alpha = alpha ∧
      gammaSecondMoment alpha = alpha * (alpha + 1) ∧
      gammaVariance alpha = alpha ∧
      gammaVariance alpha / (gammaMean alpha) ^ 2 = 2 / (2 * (n : ℝ) + 1)) ∧
    (∀ gR bRe rhoPs : ℝ, 0 < (1 + gR * bRe) ^ 2 + (gR * rhoPs) ^ 2 →
      let B : ℂ := (bRe : ℂ) + Complex.I * (rhoPs : ℂ)
      (resummedT gR B).im = rhoPs * Complex.normSq (resummedT gR B) ∧
      Complex.normSq (resummedS rhoPs gR B) = 1) ∧
    (∀ rhoPs : ℝ, ∀ B : ℂ, resummedT 0 B = 0 ∧ resummedS rhoPs 0 B = 1) ∧
    (∀ gR bRe rhoPs : ℝ, gR ≠ 0 → 0 < rhoPs →
      0 < (1 + gR * bRe) ^ 2 + (gR * rhoPs) ^ 2 →
      let Bbad : ℂ := (bRe : ℂ) - Complex.I * (rhoPs : ℂ)
      Complex.normSq (resummedS rhoPs gR Bbad) =
        1 + 8 * rhoPs ^ 2 * Complex.normSq (resummedT gR Bbad) ∧
      1 < Complex.normSq (resummedS rhoPs gR Bbad)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro T t r; ring
  · intro T u w hT hw hwu huT
    have hu0 : 0 ≤ 1 - u / T := by
      have : u / T ≤ 1 := (div_le_one hT).mpr huT
      linarith
    have hu1 : 1 - u / T ≤ 1 := by
      have : 0 ≤ u / T := div_nonneg (by linarith) (le_of_lt hT)
      linarith
    have hw0 : 0 ≤ 1 - w / T := by
      have : w / T ≤ 1 := (div_le_one hT).mpr (by linarith)
      linarith
    have hw1 : 1 - w / T ≤ 1 := by
      have : 0 ≤ w / T := div_nonneg hw (le_of_lt hT)
      linarith
    refine ⟨mul_nonneg (sq_nonneg _) (sq_nonneg _), ?_⟩
    have hsu : (1 - u / T) ^ 2 ≤ 1 := by nlinarith
    have hsw : (1 - w / T) ^ 2 ≤ 1 := by nlinarith
    nlinarith [sq_nonneg (1 - u / T), sq_nonneg (1 - w / T)]
  · intro n
    dsimp only
    have ha : (0 : ℝ) < (n : ℝ) + 1 / 2 := by positivity
    have ⟨hmean, hsec, hvar⟩ := gamma_moments_exact ((n : ℝ) + 1 / 2) ha
    refine ⟨hmean, hsec, hvar, ?_⟩
    rw [hvar, hmean]
    have hne : (n : ℝ) + 1 / 2 ≠ 0 := ne_of_gt ha
    have hne2 : 2 * (n : ℝ) + 1 ≠ 0 := by positivity
    field_simp [hne, hne2]
  · intro gR bRe rhoPs hden
    exact resummed_optical_and_unitarity gR bRe rhoPs hden
  · intro rhoPs B
    unfold resummedS resummedT
    simp
  · intro gR bRe rhoPs hg hrho hden
    exact wrong_sign_unitarity_violation gR bRe rhoPs hg hrho hden

/-! ## Section 4: Lightcone Phase Obstruction, PV Ghost Sign & 4D `N^(1/4)` Scale Compression -/

/-- Headline Theorem 4: Exact lightcone phase obstruction (`(cos(omega t) - 1) * w =
    -2 sin^2(omega t / 2) * w < 0` for positive lightcone weights `w > 0` whenever
    `sin(omega t / 2) != 0`, plus concrete witness `cos(pi) - 1 = -2`), exact Pauli-Villars
    negative-norm ghost weight witness (`pv2Weight1 m M_1 M_2 < 0` and `0 < pv2Weight2 m M_1 M_2`
    delineating the `s < (m + M_1)^2` elastic window), and exact 4D linear scale-compression
    identity `(T / l_0)^4 = 24 N / pi` from `rho * l_0^4 = 1` and `rho * (pi T^4 / 24) = N`. -/
theorem thm_cs1l_lightcone_obstruction_and_scope_boundary :
    (∀ omega t w : ℝ, 0 < w → Real.sin (omega * t / 2) ≠ 0 →
      (Real.cos (omega * t) - 1) * w = -2 * (Real.sin (omega * t / 2)) ^ 2 * w ∧
      (Real.cos (omega * t) - 1) * w < 0) ∧
    (Real.cos Real.pi - 1 = -2) ∧
    (∀ m m1 m2 : ℝ, 0 ≤ m → m < m1 → m1 < m2 →
      pv2Weight1 m m1 m2 < 0 ∧ 0 < pv2Weight2 m m1 m2) ∧
    (∀ (N : ℕ) (T rho l0 : ℝ), 0 < T → 0 < l0 →
      rho * l0 ^ 4 = 1 →
      rho * (Real.pi * T ^ 4 / 24) = (N : ℝ) →
      (T / l0) ^ 4 = 24 * (N : ℝ) / Real.pi) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro omega t w hw hsin
    have h2 : omega * t = 2 * (omega * t / 2) := by ring
    have htrig : Real.cos (omega * t) - 1 = -2 * (Real.sin (omega * t / 2)) ^ 2 := by
      conv_lhs => rw [h2, Real.cos_two_mul', Real.cos_sq']
      ring
    have hmul : (Real.cos (omega * t) - 1) * w = -2 * (Real.sin (omega * t / 2)) ^ 2 * w := by
      rw [htrig]
    have hsq : 0 < Real.sin (omega * t / 2) ^ 2 := sq_pos_of_ne_zero hsin
    exact ⟨hmul, by nlinarith⟩
  · rw [Real.cos_pi]; norm_num
  · intro m m1 m2 hm0 hm1 hm2
    have hnum1 : 0 < m2 ^ 2 - m ^ 2 := by nlinarith
    have hnum2 : 0 < m1 ^ 2 - m ^ 2 := by nlinarith
    have hden : 0 < m2 ^ 2 - m1 ^ 2 := by nlinarith
    unfold pv2Weight1 pv2Weight2
    exact ⟨neg_lt_zero.mpr (div_pos hnum1 hden), div_pos hnum2 hden⟩
  · intro N T rho l0 _ hl0 hl0_eq hN_eq
    have hl04 : l0 ^ 4 ≠ 0 := pow_ne_zero 4 (ne_of_gt hl0)
    have hrho : rho = 1 / l0 ^ 4 := by
      calc rho = rho * l0 ^ 4 / l0 ^ 4 := by field_simp [hl04]
        _ = 1 / l0 ^ 4 := by rw [hl0_eq]
    have hpi : Real.pi ≠ 0 := Real.pi_ne_zero
    rw [hrho] at hN_eq
    rw [div_pow]
    have hstep : T ^ 4 / l0 ^ 4 * (Real.pi / 24) = (N : ℝ) := by
      have hre : 1 / l0 ^ 4 * (Real.pi * T ^ 4 / 24) = T ^ 4 / l0 ^ 4 * (Real.pi / 24) := by
        ring
      rw [← hre]
      exact hN_eq
    calc T ^ 4 / l0 ^ 4 = (T ^ 4 / l0 ^ 4 * (Real.pi / 24)) * (24 / Real.pi) := by
          field_simp [hpi]
      _ = (N : ℝ) * (24 / Real.pi) := by rw [hstep]
      _ = 24 * (N : ℝ) / Real.pi := by ring

end CausalSetCovariantOneLoopRenormalization
end Vibe
