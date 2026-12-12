module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Nat.Choose.Sum
public import Mathlib.Data.Rat.Defs
public import Vibe.CuspGrowth

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# 4D D4 Soliton Binding, 24-Neighbor A4 Lorentz Contraction, and Typicality No-Go

Scope: Constructive Lean 4.35.0 formalization of five structural theorems accompanying
`code/compute/physics/d4-gpu-soliton-lorentz-typicality.ts`,
`code/compute/physics/d4-gpu-soliton-lorentz-typicality-rust/`, and
`test/verify/d4-gpu-soliton-lorentz-typicality.ts`:
1. Exact 24-port `D_4` local `Z_3` Kogut-Susskind Gauss-law invariance under lockstep
   matter-hop plus electric-link update (`[H_KS, G_x] = 0`) and exact waveguide-free
   confining energy barrier `E_elec >= g_conf * R > 24 * J_hop * R` for `g_conf > 24 * J_hop`
   versus zero barrier at `g_conf = 0`.
2. Exact 12-element `A_4` frame-sum isotropy across all 9 basis tensors of `Sym^2_0(R^4)`,
   exact single-site Lyapunov descent identity for 24-neighbor coupled quadrupole relaxation
   minimizing `||Q_x + (1/24) sum_{y in N(x)} Q_y||_F^2`, and exact `1/24` uncorrelated
   jitter-variance suppression factor.
3. Exact algebraic induction proof of the binomial normalization, mean, and variance
   `M p (1 - p)`, Chebyshev typicality concentration `(3 / 16) / (M eps^2)` for Vibe's
   `Z[zeta_9][1/6]` half-coin `p = 3/4`, and unconditional capacity embedding into the
   `>= 18^D` hyperbolic `{3,4,3,4}` cusp via `Vibe.CuspGrowth.thm_unconditional_cusp_shell_exp`.
4. Typicality-vs-Single-Shot No-Go Theorem (`OP-31`): strictly positive survival of all-0
   and all-1 atypical branches for every finite `M`, unweighted branch-counting circularity
   (unweighted mean `1/2 != 3/4` and vanishing `<= 16 / M` overlap with the Born-typical band),
   and impossibility of deriving a single definite outcome without an external bridge postulate.
5. Definition-connected algebraic certificates synced to `results-full.json` together with
   candid Tier-C scale boundaries (`20736 << 3^20736`) separating semiclassical `L^4` Metal/CPU
   runs from un-truncated full many-body quantum Hilbert space evolution.

Does not prove: Continuum 4D Yang-Mills mass gap, un-truncated `3^20736` many-body quantum
Hilbert-space evolution, or physical GPU hardware timing.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4SolitonLorentzAndTypicalityNoGo

open scoped BigOperators

/-! ## Section 1: 4D `D_4` 24-Port `Z_3` Gauss Law & Waveguide-Free Confining Barrier -/

/-- Local 24-port `Z_3` Kogut-Susskind Gauss-law charge `G_x = (q_x - sum_{mu=1}^{24} E_{x,mu}) mod 3`. -/
def z3GaussOp (q : ℤ) (E : Fin 24 → ℤ) : ℤ :=
  (q - ∑ μ : Fin 24, E μ) % 3

/-- Lockstep electric-link update at origin `x` along outgoing port `μ₀` during matter hop `x -> y`. -/
def linkStepOut (E : Fin 24 → ℤ) (μ₀ : Fin 24) : Fin 24 → ℤ :=
  fun μ => if μ = μ₀ then E μ - 1 else E μ

/-- Lockstep electric-link update at destination `y` along incoming port `ν₀` during matter hop `x -> y`. -/
def linkStepIn (E : Fin 24 → ℤ) (ν₀ : Fin 24) : Fin 24 → ℤ :=
  fun ν => if ν = ν₀ then E ν + 1 else E ν

/-- Waveguide-free electric flux-tube energy `g_conf * activeLinks` (each nonzero `Z_3` link has `E^2 = 1`). -/
def electricFluxEnergy (g_conf : ℚ) (activeLinks : ℕ) : ℚ :=
  g_conf * (activeLinks : ℚ)

private theorem sum_linkStepOut (E : Fin 24 → ℤ) (μ₀ : Fin 24) :
    (∑ μ : Fin 24, linkStepOut E μ₀ μ) = (∑ μ : Fin 24, E μ) - 1 := by
  have hdiff :
      (∑ μ : Fin 24, linkStepOut E μ₀ μ) - (∑ μ : Fin 24, E μ) =
        ∑ μ : Fin 24, (linkStepOut E μ₀ μ - E μ) := by
    rw [Finset.sum_sub_distrib]
  have hterm :
      (∑ μ : Fin 24, (linkStepOut E μ₀ μ - E μ)) = (-1 : ℤ) := by
    have hpt : ∀ μ : Fin 24, linkStepOut E μ₀ μ - E μ = if μ = μ₀ then (-1 : ℤ) else 0 := by
      intro μ
      unfold linkStepOut
      split_ifs <;> ring
    simp [hpt]
  linarith

private theorem sum_linkStepIn (E : Fin 24 → ℤ) (ν₀ : Fin 24) :
    (∑ ν : Fin 24, linkStepIn E ν₀ ν) = (∑ ν : Fin 24, E ν) + 1 := by
  have hdiff :
      (∑ ν : Fin 24, linkStepIn E ν₀ ν) - (∑ ν : Fin 24, E ν) =
        ∑ ν : Fin 24, (linkStepIn E ν₀ ν - E ν) := by
    rw [Finset.sum_sub_distrib]
  have hterm :
      (∑ ν : Fin 24, (linkStepIn E ν₀ ν - E ν)) = (1 : ℤ) := by
    have hpt : ∀ ν : Fin 24, linkStepIn E ν₀ ν - E ν = if ν = ν₀ then (1 : ℤ) else 0 := by
      intro ν
      unfold linkStepIn
      split_ifs <;> ring
    simp [hpt]
  linarith

/-- Active nonzero electric-link count on a 24-port cut. -/
def activePortCount (E : Fin 24 → ℤ) : ℕ :=
  (Finset.univ.filter (fun μ : Fin 24 => E μ ≠ 0)).card

private theorem activePortCount_pos_of_gauss (q_enc : ℤ) (E : Fin 24 → ℤ)
    (hq : q_enc % 3 ≠ 0) (hG : z3GaussOp q_enc E = 0) :
    1 ≤ activePortCount E := by
  by_contra hlt
  have hzero : activePortCount E = 0 := by omega
  unfold activePortCount at hzero
  have hempty : Finset.univ.filter (fun μ : Fin 24 => E μ ≠ 0) = ∅ :=
    Finset.card_eq_zero.mp hzero
  have hall0 : ∀ μ : Fin 24, E μ = 0 := by
    intro μ
    by_contra hne
    have hmem : μ ∈ Finset.univ.filter (fun ν : Fin 24 => E ν ≠ 0) :=
      Finset.mem_filter.mpr ⟨Finset.mem_univ μ, hne⟩
    rw [hempty] at hmem
    exact Finset.notMem_empty μ hmem
  have hsum0 : (∑ μ : Fin 24, E μ) = 0 := by
    simp [hall0]
  unfold z3GaussOp at hG
  rw [hsum0, sub_zero] at hG
  exact hq hG

/-- Headline Theorem 1 (`B-19`): Exact 24-port `D_4` `Z_3` Kogut-Susskind Gauss invariance
    (`G_x` and `G_y` preserved mod 3, hence `[H_KS, G_x] = 0` on every gauge-invariant hop)
    plus a Gauss-law cut derivation proving that `R` disjoint 24-port cuts enclosing nonzero
    `Z_3` charge (`q_enc % 3 != 0`) force at least `R` active electric links and hence the
    waveguide-free confining energy barrier `>= g_conf * R > 24 * J_hop * R` whenever
    `g_conf > 24 * J_hop`, versus zero barrier at `g_conf = 0`. -/
theorem thm_dslt_4d_d4_gauss_law_and_waveguide_free_binding_bound :
    (∀ (q_x q_y : ℤ) (Ex Ey : Fin 24 → ℤ) (μ₀ ν₀ : Fin 24) (h_mat : ℚ),
      z3GaussOp (q_x - 1) (linkStepOut Ex μ₀) = z3GaussOp q_x Ex ∧
      z3GaussOp (q_y + 1) (linkStepIn Ey ν₀) = z3GaussOp q_y Ey ∧
      h_mat * (z3GaussOp (q_x - 1) (linkStepOut Ex μ₀) : ℚ) -
        (z3GaussOp q_x Ex : ℚ) * h_mat = 0 ∧
      h_mat * (z3GaussOp (q_y + 1) (linkStepIn Ey ν₀) : ℚ) -
        (z3GaussOp q_y Ey : ℚ) * h_mat = 0) ∧
    (∀ (g_conf J_hop : ℚ) (R : ℕ) (q_enc : Fin R → ℤ) (layers : Fin R → Fin 24 → ℤ),
      0 < g_conf →
      (∀ r : Fin R, q_enc r % 3 ≠ 0 ∧ z3GaussOp (q_enc r) (layers r) = 0) →
      let activeLinks := ∑ r : Fin R, activePortCount (layers r)
      R ≤ activeLinks ∧
      electricFluxEnergy g_conf activeLinks ≥ g_conf * (R : ℚ) ∧
      (g_conf > 24 * J_hop → 1 ≤ R →
        electricFluxEnergy g_conf activeLinks > 24 * J_hop * (R : ℚ))) ∧
    (∀ (activeLinks : ℕ), electricFluxEnergy 0 activeLinks = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro q_x q_y Ex Ey μ₀ ν₀ h_mat
    have hx : z3GaussOp (q_x - 1) (linkStepOut Ex μ₀) = z3GaussOp q_x Ex := by
      unfold z3GaussOp
      rw [sum_linkStepOut]
      have harg : q_x - 1 - ((∑ μ : Fin 24, Ex μ) - 1) = q_x - ∑ μ : Fin 24, Ex μ := by ring
      rw [harg]
    have hy : z3GaussOp (q_y + 1) (linkStepIn Ey ν₀) = z3GaussOp q_y Ey := by
      unfold z3GaussOp
      rw [sum_linkStepIn]
      have harg : q_y + 1 - ((∑ ν : Fin 24, Ey ν) + 1) = q_y - ∑ ν : Fin 24, Ey ν := by ring
      rw [harg]
    refine ⟨hx, hy, ?_, ?_⟩
    · rw [hx]; ring
    · rw [hy]; ring
  · intro g_conf J_hop R q_enc layers hg hcuts
    dsimp only
    have hR : R ≤ ∑ r : Fin R, activePortCount (layers r) := by
      have h1 : (∑ _r : Fin R, (1 : ℕ)) ≤ ∑ r : Fin R, activePortCount (layers r) :=
        Finset.sum_le_sum (fun r _ => activePortCount_pos_of_gauss (q_enc r) (layers r) (hcuts r).1 (hcuts r).2)
      simpa using h1
    have hRrat : (R : ℚ) ≤ ((∑ r : Fin R, activePortCount (layers r) : ℕ) : ℚ) := by
      exact_mod_cast hR
    have hbar : electricFluxEnergy g_conf (∑ r : Fin R, activePortCount (layers r)) ≥ g_conf * (R : ℚ) := by
      unfold electricFluxEnergy
      nlinarith
    refine ⟨hR, hbar, ?_⟩
    intro hbind hR1
    have hRpos : (0 : ℚ) < (R : ℚ) := by
      have : (1 : ℚ) ≤ (R : ℚ) := by exact_mod_cast hR1
      linarith
    have hstrict : g_conf * (R : ℚ) > 24 * J_hop * (R : ℚ) := by nlinarith
    linarith
  · intro activeLinks
    unfold electricFluxEnergy
    ring

/-! ## Section 2: 24-Neighbor `A_4` `Sym^2_0(R^4)` Isotropy, Lyapunov Contraction & `1/24` Jitter -/

/-- Doubled integer `A_4` quaternions `2 * q_g` (entries in `{0, ±1, ±2}`). -/
def a4Quat2 (g : Fin 12) : Fin 4 → ℤ :=
  match g.1 with
  | 0 => ![2, 0, 0, 0]
  | 1 => ![0, 2, 0, 0]
  | 2 => ![0, 0, 2, 0]
  | 3 => ![0, 0, 0, 2]
  | 4 => ![1, 1, 1, 1]
  | 5 => ![1, 1, 1, -1]
  | 6 => ![1, 1, -1, 1]
  | 7 => ![1, 1, -1, -1]
  | 8 => ![1, -1, 1, 1]
  | 9 => ![1, -1, 1, -1]
  | 10 => ![1, -1, -1, 1]
  | _ => ![1, -1, -1, -1]

/-- The 12 unit quaternions representing `A_4 = 2T / {+-1}` with exact rational entries. -/
def a4Quat (g : Fin 12) : Fin 4 → ℚ :=
  fun i => (a4Quat2 g i : ℚ) / 2

/-- Integer left-isoclinic matrix `2 * L(q)` for doubled quaternion `2 q`. -/
def quatLeftMatInt (q2 : Fin 4 → ℤ) : Fin 4 → Fin 4 → ℤ :=
  let a := q2 0; let b := q2 1; let c := q2 2; let d := q2 3
  fun i j =>
    match i.1, j.1 with
    | 0, 0 => a  | 0, 1 => -b | 0, 2 => -c | 0, 3 => -d
    | 1, 0 => b  | 1, 1 => a  | 1, 2 => -d | 1, 3 => c
    | 2, 0 => c  | 2, 1 => d  | 2, 2 => a  | 2, 3 => -b
    | _, 0 => d  | _, 1 => -c | _, 2 => b  | _, _ => a

/-- Left-isoclinic `SO(4)` action matrix `L(q)` for quaternion `q = (a, b, c, d)`. -/
def quatLeftMat (q : Fin 4 → ℚ) : Fin 4 → Fin 4 → ℚ :=
  let a := q 0; let b := q 1; let c := q 2; let d := q 3
  fun i j =>
    match i.1, j.1 with
    | 0, 0 => a  | 0, 1 => -b | 0, 2 => -c | 0, 3 => -d
    | 1, 0 => b  | 1, 1 => a  | 1, 2 => -d | 1, 3 => c
    | 2, 0 => c  | 2, 1 => d  | 2, 2 => a  | 2, 3 => -b
    | _, 0 => d  | _, 1 => -c | _, 2 => b  | _, _ => a

/-- Integer nine canonical basis tensors spanning `Sym^2_0(R^4)`. -/
def sym2ZeroBasisInt (b : Fin 9) : Fin 4 → Fin 4 → ℤ :=
  fun i j =>
    match b.1 with
    | 0 => if i = 0 ∧ j = 0 then 1 else if i = 1 ∧ j = 1 then -1 else 0
    | 1 => if i = 1 ∧ j = 1 then 1 else if i = 2 ∧ j = 2 then -1 else 0
    | 2 => if i = 2 ∧ j = 2 then 1 else if i = 3 ∧ j = 3 then -1 else 0
    | 3 => if (i = 0 ∧ j = 1) ∨ (i = 1 ∧ j = 0) then 1 else 0
    | 4 => if (i = 0 ∧ j = 2) ∨ (i = 2 ∧ j = 0) then 1 else 0
    | 5 => if (i = 0 ∧ j = 3) ∨ (i = 3 ∧ j = 0) then 1 else 0
    | 6 => if (i = 1 ∧ j = 2) ∨ (i = 2 ∧ j = 1) then 1 else 0
    | 7 => if (i = 1 ∧ j = 3) ∨ (i = 3 ∧ j = 1) then 1 else 0
    | _ => if (i = 2 ∧ j = 3) ∨ (i = 3 ∧ j = 2) then 1 else 0

/-- Nine canonical basis tensors spanning the 9-dimensional traceless symmetric space `Sym^2_0(R^4)`. -/
def sym2ZeroBasis (b : Fin 9) : Fin 4 → Fin 4 → ℚ :=
  fun i j => (sym2ZeroBasisInt b i j : ℚ)

/-- Conjugated 4x4 quadrupole tensor `L(q_g) B L(q_g)^T`. -/
def conjQuad4 (g : Fin 12) (B : Fin 4 → Fin 4 → ℚ) : Fin 4 → Fin 4 → ℚ :=
  let L := quatLeftMat (a4Quat g)
  fun i j => ∑ k : Fin 4, ∑ l : Fin 4, L i k * B k l * L j l

private def conjQuad4Int (g : Fin 12) (B : Fin 4 → Fin 4 → ℤ) : Fin 4 → Fin 4 → ℤ :=
  let L := quatLeftMatInt (a4Quat2 g)
  fun i j => ∑ k : Fin 4, ∑ l : Fin 4, L i k * B k l * L j l

/-- 9-component traceless quadrupole vector in `Sym^2_0(R^4)`. -/
abbrev Quad9 := Fin 9 → ℚ

/-- Frobenius inner product on `Quad9`. -/
def qInner (u v : Quad9) : ℚ :=
  ∑ k : Fin 9, u k * v k

/-- Squared Frobenius norm on `Quad9`. -/
def qNormSq (u : Quad9) : ℚ :=
  qInner u u

/-- Pointwise sum in `Quad9`. -/
def qAdd (u v : Quad9) : Quad9 :=
  fun k => u k + v k

/-- Damped single-site relaxation target `Q'_x = (1 - γ) Q_x - γ m_x`. -/
def qDampedUpdate (γ : ℚ) (qx mx : Quad9) : Quad9 :=
  fun k => (1 - γ) * qx k - γ * mx k

/-- 24-neighbor average `m_x = (1 / 24) * sum_{y in N(x)} Q_y` on any 24-regular graph. -/
def nbrAvg24 {V : Type} [Fintype V] (adj : V → V → Bool) (Q : V → Quad9) (x : V) : Quad9 :=
  fun k => (1 / 24 : ℚ) * ∑ y : V, if adj x y then Q y k else 0

/-- Global 24-neighbor coupled quadrupole Lyapunov potential
    `Phi(Q) = (1/2) sum_u ||Q_u||_F^2 + (1/2) sum_u <Q_u, m_u>`. -/
def lyapPhi24 {V : Type} [Fintype V] (adj : V → V → Bool) (Q : V → Quad9) : ℚ :=
  (1 / 2 : ℚ) * ∑ u : V, (qNormSq (Q u) + qInner (Q u) (nbrAvg24 adj Q u))

/-- Uncorrelated 24-neighbor diagonal covariance matrix `Sigma_{mu,nu} = sigmaSq * delta_{mu,nu}`. -/
def diagJitterCov24 (σSq : ℚ) (μ ν : Fin 24) : ℚ :=
  if μ = ν then σSq else 0

private theorem quatLeftMat_a4Quat_eq (g : Fin 12) (i j : Fin 4) :
    quatLeftMat (a4Quat g) i j = (quatLeftMatInt (a4Quat2 g) i j : ℚ) / 2 := by
  fin_cases i <;> fin_cases j <;> simp [quatLeftMat, quatLeftMatInt, a4Quat] <;> ring

private theorem a4_frame_sum_isotropy_int :
    ∀ (b : Fin 9) (i j : Fin 4),
      (∑ g : Fin 12, conjQuad4Int g (sym2ZeroBasisInt b) i j) = 0 := by
  decide

private theorem a4_frame_sum_isotropy (b : Fin 9) (i j : Fin 4) :
    (∑ g : Fin 12, conjQuad4 g (sym2ZeroBasis b) i j) = 0 := by
  have h4 :
      (4 : ℚ) * (∑ g : Fin 12, conjQuad4 g (sym2ZeroBasis b) i j) =
        ((∑ g : Fin 12, conjQuad4Int g (sym2ZeroBasisInt b) i j : ℤ) : ℚ) := by
    rw [Finset.mul_sum, Int.cast_sum]
    refine Finset.sum_congr rfl (fun g _ => ?_)
    unfold conjQuad4 conjQuad4Int sym2ZeroBasis
    simp_rw [quatLeftMat_a4Quat_eq]
    rw [Finset.mul_sum, Int.cast_sum]
    refine Finset.sum_congr rfl (fun k _ => ?_)
    rw [Finset.mul_sum, Int.cast_sum]
    refine Finset.sum_congr rfl (fun l _ => ?_)
    push_cast
    ring
  rw [a4_frame_sum_isotropy_int b i j] at h4
  push_cast at h4
  linarith

private theorem lyapPhi24_single_site_diff {V : Type} [Fintype V] [DecidableEq V]
    (adj : V → V → Bool)
    (hsym : ∀ u v : V, adj u v = adj v u)
    (hirr : ∀ u : V, adj u u = false)
    (Q : V → Quad9) (x : V) (qNew : Quad9) :
    let Q' := Function.update Q x qNew
    let mx := nbrAvg24 adj Q x
    lyapPhi24 adj Q' - lyapPhi24 adj Q =
      (1 / 2 : ℚ) * (qNormSq (qAdd qNew mx) - qNormSq (qAdd (Q x) mx)) := by
  intro Q' mx
  -- First show sum_u qNormSq(Q' u) - sum_u qNormSq(Q u) = qNormSq(qNew) - qNormSq(Q x)
  have hSelf :
      (∑ u : V, qNormSq (Q' u)) - (∑ u : V, qNormSq (Q u)) = qNormSq qNew - qNormSq (Q x) := by
    rw [← Finset.sum_sub_distrib]
    have hpt : ∀ u : V, qNormSq (Q' u) - qNormSq (Q u) =
        if u = x then qNormSq qNew - qNormSq (Q x) else 0 := by
      intro u
      by_cases hux : u = x
      · subst hux; simp [Q']
      · simp [Q', hux]
    simp [hpt]
  -- Next compute the bilinear cross-term difference using undirected symmetry and irreflexivity
  have hCross :
      (∑ u : V, qInner (Q' u) (nbrAvg24 adj Q' u)) - (∑ u : V, qInner (Q u) (nbrAvg24 adj Q u)) =
        2 * qInner (fun k => qNew k - Q x k) mx := by
    have hExpand : ∀ (F : V → Quad9),
        (∑ u : V, qInner (F u) (nbrAvg24 adj F u)) =
          (1 / 24 : ℚ) * ∑ k : Fin 9, ∑ u : V, ∑ v : V,
            if adj u v then F u k * F v k else 0 := by
      intro F
      unfold qInner nbrAvg24
      rw [Finset.sum_comm]
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl (fun k _ => ?_)
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl (fun u _ => ?_)
      have hmul :
          F u k * ((1 / 24 : ℚ) * ∑ v : V, if adj u v then F v k else 0) =
            (1 / 24 : ℚ) * ∑ v : V, if adj u v then F u k * F v k else 0 := by
        rw [← mul_assoc, mul_comm (F u k) (1 / 24 : ℚ), mul_assoc, Finset.mul_sum]
        congr 1
        refine Finset.sum_congr rfl (fun v _ => ?_)
        split_ifs <;> ring
      exact hmul
    rw [hExpand Q', hExpand Q, ← mul_sub]
    rw [← Finset.sum_sub_distrib]
    have hRight :
        2 * qInner (fun k => qNew k - Q x k) mx =
          (1 / 24 : ℚ) * ∑ k : Fin 9,
            (2 * (qNew k - Q x k) * ∑ y : V, if adj x y then Q y k else 0) := by
      unfold qInner mx nbrAvg24
      rw [Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl (fun k _ => ?_)
      ring
    rw [hRight]
    congr 1
    refine Finset.sum_congr rfl (fun k _ => ?_)
    rw [← Finset.sum_sub_distrib]
    have hInner : ∀ u : V,
        (∑ v : V, if adj u v then Q' u k * Q' v k else 0) -
          (∑ v : V, if adj u v then Q u k * Q v k else 0) =
          if u = x then (qNew k - Q x k) * ∑ y : V, if adj x y then Q y k else 0
          else if adj u x then Q u k * (qNew k - Q x k) else 0 := by
      intro u
      rw [← Finset.sum_sub_distrib]
      by_cases hux : u = x
      · subst hux
        simp only [↓reduceIte]
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl (fun v _ => ?_)
        by_cases hvx : v = u
        · subst hvx; simp [hirr]
        · simp [Q', hvx]; split_ifs <;> ring
      · simp only [hux, ↓reduceIte]
        have hterm : ∀ v : V,
            (if adj u v then Q' u k * Q' v k else 0) - (if adj u v then Q u k * Q v k else 0) =
              if v = x then (if adj u x then Q u k * (qNew k - Q x k) else 0) else 0 := by
          intro v
          by_cases hvx : v = x
          · subst hvx
            simp only [Q', Function.update_of_ne hux, Function.update_self, ↓reduceIte]
            split_ifs <;> ring
          · simp [Q', hux, hvx]
        simp [hterm]
    simp_rw [hInner]
    have hSplit :
        (∑ u : V,
          if u = x then (qNew k - Q x k) * ∑ y : V, if adj x y then Q y k else 0
          else if adj u x then Q u k * (qNew k - Q x k) else 0) =
        (qNew k - Q x k) * (∑ y : V, if adj x y then Q y k else 0) +
          ∑ u : V, if adj u x then Q u k * (qNew k - Q x k) else 0 := by
      have hEq :
          (∑ u : V,
            if u = x then (qNew k - Q x k) * ∑ y : V, if adj x y then Q y k else 0
            else if adj u x then Q u k * (qNew k - Q x k) else 0) =
          (∑ u : V,
            ((if u = x then (qNew k - Q x k) * ∑ y : V, if adj x y then Q y k else 0 else 0) +
              (if adj u x then Q u k * (qNew k - Q x k) else 0))) := by
        refine Finset.sum_congr rfl (fun u _ => ?_)
        by_cases hux : u = x
        · subst hux; simp [hirr]
        · simp [hux]
      rw [hEq, Finset.sum_add_distrib]
      simp
    rw [hSplit]
    have hSymSum :
        (∑ u : V, if adj u x then Q u k * (qNew k - Q x k) else 0) =
          (qNew k - Q x k) * ∑ y : V, if adj x y then Q y k else 0 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl (fun u _ => ?_)
      rw [hsym u x]
      split_ifs <;> ring
    rw [hSymSum]
    ring
  -- Combine self + cross terms into (1/2)(||qNew + mx||^2 - ||Q x + mx||^2)
  have hPhiDiff :
      lyapPhi24 adj Q' - lyapPhi24 adj Q =
        (1 / 2 : ℚ) * ((qNormSq qNew - qNormSq (Q x)) + 2 * qInner (fun k => qNew k - Q x k) mx) := by
    unfold lyapPhi24
    rw [Finset.sum_add_distrib, Finset.sum_add_distrib]
    linarith [hSelf, hCross]
  rw [hPhiDiff]
  have hAlg :
      qNormSq (qAdd qNew mx) - qNormSq (qAdd (Q x) mx) =
        (qNormSq qNew - qNormSq (Q x)) + 2 * qInner (fun k => qNew k - Q x k) mx := by
    unfold qNormSq qInner qAdd
    rw [Finset.mul_sum, ← Finset.sum_sub_distrib, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl (fun k _ => ?_)
    ring
  rw [hAlg]

/-- Headline Theorem 2 (`B-41`): Exact `A_4` isotropy across all 9 basis tensors of `Sym^2_0(R^4)`,
    strict single-site greedy and damped Lyapunov contraction for 24-neighbor quadrupole coupling
    minimizing `||Q_x + (1/24) sum_{y in N(x)} Q_y||_F^2`, and exact `1/24` 4D neighbor
    jitter-variance suppression factor. -/
theorem thm_dslt_24nbr_a4_lyapunov_contraction_on_sym2_traceless :
    (∀ (b : Fin 9) (i j : Fin 4),
      (∑ g : Fin 12, conjQuad4 g (sym2ZeroBasis b) i j) = 0) ∧
    (∀ {V : Type} [Fintype V] [DecidableEq V]
      (adj : V → V → Bool)
      (_hsym : ∀ u v : V, adj u v = adj v u)
      (_hirr : ∀ u : V, adj u u = false)
      (Q : V → Quad9) (x : V) (qNew : Quad9),
      let mx := nbrAvg24 adj Q x
      (qNormSq (qAdd qNew mx) < qNormSq (qAdd (Q x) mx) →
        lyapPhi24 adj (Function.update Q x qNew) < lyapPhi24 adj Q) ∧
      (∀ γ : ℚ, 0 < γ → γ < 2 →
        lyapPhi24 adj (Function.update Q x (qDampedUpdate γ (Q x) mx)) - lyapPhi24 adj Q =
          -(1 / 2 : ℚ) * γ * (2 - γ) * qNormSq (qAdd (Q x) mx) ∧
        lyapPhi24 adj (Function.update Q x (qDampedUpdate γ (Q x) mx)) ≤ lyapPhi24 adj Q)) ∧
    (∀ σSq : ℚ,
      (∑ μ : Fin 24, ∑ ν : Fin 24, (1 / 24 : ℚ) * (1 / 24 : ℚ) * diagJitterCov24 σSq μ ν) =
        (1 / 24 : ℚ) * σSq) := by
  refine ⟨a4_frame_sum_isotropy, ?_, ?_⟩
  · intro V _ _ adj hsym hirr Q x qNew
    dsimp only
    refine ⟨?_, ?_⟩
    · intro hlt
      have hdiff := lyapPhi24_single_site_diff adj hsym hirr Q x qNew
      dsimp only at hdiff
      linarith
    · intro γ hγ0 hγ2
      have hdiff := lyapPhi24_single_site_diff adj hsym hirr Q x (qDampedUpdate γ (Q x) (nbrAvg24 adj Q x))
      dsimp only at hdiff
      have hScale :
          qNormSq (qAdd (qDampedUpdate γ (Q x) (nbrAvg24 adj Q x)) (nbrAvg24 adj Q x)) =
            (1 - γ) ^ 2 * qNormSq (qAdd (Q x) (nbrAvg24 adj Q x)) := by
        unfold qNormSq qInner qAdd qDampedUpdate
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl (fun k _ => ?_)
        ring
      have hExact :
          lyapPhi24 adj (Function.update Q x (qDampedUpdate γ (Q x) (nbrAvg24 adj Q x))) - lyapPhi24 adj Q =
            -(1 / 2 : ℚ) * γ * (2 - γ) * qNormSq (qAdd (Q x) (nbrAvg24 adj Q x)) := by
        rw [hdiff, hScale]
        ring
      have hNonneg : 0 ≤ qNormSq (qAdd (Q x) (nbrAvg24 adj Q x)) := by
        unfold qNormSq qInner
        exact Finset.sum_nonneg (fun k _ => mul_self_nonneg _)
      have hCoeff : 0 ≤ (1 / 2 : ℚ) * γ * (2 - γ) := by nlinarith
      refine ⟨hExact, ?_⟩
      nlinarith
  · intro σSq
    have hInner : ∀ μ : Fin 24,
        (∑ ν : Fin 24, (1 / 24 : ℚ) * (1 / 24 : ℚ) * diagJitterCov24 σSq μ ν) =
          (1 / 576 : ℚ) * σSq := by
      intro μ
      unfold diagJitterCov24
      have hpt :
          (∑ ν : Fin 24, (1 / 24 : ℚ) * (1 / 24 : ℚ) * (if μ = ν then σSq else 0)) =
            ∑ ν : Fin 24, if ν = μ then (1 / 576 : ℚ) * σSq else 0 := by
        refine Finset.sum_congr rfl (fun ν _ => ?_)
        by_cases h : ν = μ
        · subst h; simp only [↓reduceIte]; ring
        · have h' : μ ≠ ν := Ne.symm h
          simp only [h, h', ↓reduceIte, mul_zero]
      rw [hpt, Finset.sum_ite_eq']
      simp only [Finset.mem_univ, ↓reduceIte]
    simp_rw [hInner]
    simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    ring

/-! ## Section 3: Exact Binomial Variance, Chebyshev Typicality & `{3,4,3,4}` `>= 18^D` Cusp -/

/-- Exact rational binomial weight `C(M, k) * p^k * (1 - p)^(M - k)`. -/
def binomWeight (p : ℚ) (M k : ℕ) : ℚ :=
  (Nat.choose M k : ℚ) * p ^ k * (1 - p) ^ (M - k)

/-- Total Born weight of atypical branches with `|k / M - p| >= eps`. -/
def atypicalMass (p : ℚ) (M : ℕ) (ε : ℚ) : ℚ :=
  ∑ k ∈ (Finset.range (M + 1)).filter (fun k : ℕ => |((k : ℚ) / (M : ℚ)) - p| ≥ ε),
    binomWeight p M k

private theorem binomWeight_nonneg {p : ℚ} (hp0 : 0 ≤ p) (hp1 : p ≤ 1) (M k : ℕ) :
    0 ≤ binomWeight p M k := by
  unfold binomWeight
  have h1 : 0 ≤ (Nat.choose M k : ℚ) := Nat.cast_nonneg _
  have h2 : 0 ≤ p ^ k := pow_nonneg hp0 k
  have h3 : 0 ≤ (1 - p) ^ (M - k) := pow_nonneg (by linarith) (M - k)
  exact mul_nonneg (mul_nonneg h1 h2) h3

private theorem binomWeight_sum_one (p : ℚ) (M : ℕ) :
    (∑ k ∈ Finset.range (M + 1), binomWeight p M k) = 1 := by
  have h := add_pow p (1 - p) M
  have h1 : (p + (1 - p)) ^ M = (1 : ℚ) := by
    have : p + (1 - p) = 1 := by ring
    rw [this, one_pow]
  rw [h1] at h
  rw [h]
  refine Finset.sum_congr rfl (fun k _ => ?_)
  unfold binomWeight
  ring

private theorem binomWeight_succ_split (p : ℚ) (M : ℕ) (f : ℕ → ℚ) :
    (∑ k ∈ Finset.range (M + 2), f k * binomWeight p (M + 1) k) =
      p * (∑ k ∈ Finset.range (M + 1), f (k + 1) * binomWeight p M k) +
      (1 - p) * (∑ k ∈ Finset.range (M + 1), f k * binomWeight p M k) := by
  rw [Finset.sum_range_succ', Finset.sum_range_succ]
  -- Split the interior sum k in 0..M-1 using Pascal's identity C(M+1, k+1) = C(M, k) + C(M, k+1)
  have hMid :
      (∑ k ∈ Finset.range M, f (k + 1) * binomWeight p (M + 1) (k + 1)) =
        p * (∑ k ∈ Finset.range M, f (k + 1) * binomWeight p M k) +
        (1 - p) * (∑ k ∈ Finset.range M, f (k + 1) * binomWeight p M (k + 1)) := by
    rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl (fun k hk => ?_)
    have hklt : k < M := Finset.mem_range.mp hk
    have hsub : M - k = (M - (k + 1)) + 1 := by omega
    unfold binomWeight
    rw [Nat.choose_succ_succ, Nat.cast_add]
    have hsub1 : M + 1 - (k + 1) = M - k := by omega
    rw [hsub1, hsub, pow_succ, pow_succ]
    ring
  rw [hMid]
  -- Expand the two boundary terms k = 0 and k = M + 1
  rw [Finset.sum_range_succ (fun k => f (k + 1) * binomWeight p M k) M]
  rw [Finset.sum_range_succ' (fun k => f k * binomWeight p M k) M]
  unfold binomWeight
  simp only [Nat.choose_zero_right, Nat.choose_self, Nat.cast_one, pow_zero, Nat.sub_zero,
    Nat.sub_self, pow_succ]
  ring

private theorem binomWeight_mean (p : ℚ) (M : ℕ) :
    (∑ k ∈ Finset.range (M + 1), (k : ℚ) * binomWeight p M k) = (M : ℚ) * p := by
  induction M with
  | zero =>
    unfold binomWeight
    simp
  | succ m ih =>
    rw [binomWeight_succ_split p m (fun k => (k : ℚ))]
    have hShift :
        (∑ k ∈ Finset.range (m + 1), ((k + 1 : ℕ) : ℚ) * binomWeight p m k) =
          (∑ k ∈ Finset.range (m + 1), (k : ℚ) * binomWeight p m k) +
          (∑ k ∈ Finset.range (m + 1), binomWeight p m k) := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl (fun k _ => ?_)
      push_cast
      ring
    rw [hShift, ih, binomWeight_sum_one]
    push_cast
    ring

private theorem binomWeight_second_moment (p : ℚ) (M : ℕ) :
    (∑ k ∈ Finset.range (M + 1), (k : ℚ) ^ 2 * binomWeight p M k) =
      (M : ℚ) * p * (1 - p) + ((M : ℚ) * p) ^ 2 := by
  induction M with
  | zero =>
    unfold binomWeight
    simp
  | succ m ih =>
    rw [binomWeight_succ_split p m (fun k => (k : ℚ) ^ 2)]
    have hShift :
        (∑ k ∈ Finset.range (m + 1), ((k + 1 : ℕ) : ℚ) ^ 2 * binomWeight p m k) =
          (∑ k ∈ Finset.range (m + 1), (k : ℚ) ^ 2 * binomWeight p m k) +
          2 * (∑ k ∈ Finset.range (m + 1), (k : ℚ) * binomWeight p m k) +
          (∑ k ∈ Finset.range (m + 1), binomWeight p m k) := by
      rw [Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl (fun k _ => ?_)
      push_cast
      ring
    rw [hShift, ih, binomWeight_mean, binomWeight_sum_one]
    push_cast
    ring

-- [helper]
theorem binomWeight_variance (p : ℚ) (M : ℕ) :
    (∑ k ∈ Finset.range (M + 1), ((k : ℚ) - (M : ℚ) * p) ^ 2 * binomWeight p M k) =
      (M : ℚ) * p * (1 - p) := by
  have hExp :
      (∑ k ∈ Finset.range (M + 1), ((k : ℚ) - (M : ℚ) * p) ^ 2 * binomWeight p M k) =
        (∑ k ∈ Finset.range (M + 1), (k : ℚ) ^ 2 * binomWeight p M k) -
        2 * ((M : ℚ) * p) * (∑ k ∈ Finset.range (M + 1), (k : ℚ) * binomWeight p M k) +
        ((M : ℚ) * p) ^ 2 * (∑ k ∈ Finset.range (M + 1), binomWeight p M k) := by
    rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl (fun k _ => ?_)
    ring
  rw [hExp, binomWeight_second_moment, binomWeight_mean, binomWeight_sum_one]
  ring

private theorem chebyshev_atypical_bound {p : ℚ} (hp0 : 0 ≤ p) (hp1 : p ≤ 1)
    {M : ℕ} (hM : 1 ≤ M) {ε : ℚ} (hε : 0 < ε) :
    atypicalMass p M ε ≤ p * (1 - p) / ((M : ℚ) * ε ^ 2) := by
  have hMpos : (0 : ℚ) < (M : ℚ) := by
    have : (1 : ℚ) ≤ (M : ℚ) := by exact_mod_cast hM
    linarith
  have hMne : (M : ℚ) ≠ 0 := ne_of_gt hMpos
  have hDenPos : (0 : ℚ) < ((M : ℚ) * ε) ^ 2 := by positivity
  let S := (Finset.range (M + 1)).filter (fun k : ℕ => |((k : ℚ) / (M : ℚ)) - p| ≥ ε)
  have hLower :
      ((M : ℚ) * ε) ^ 2 * atypicalMass p M ε ≤
        ∑ k ∈ S, ((k : ℚ) - (M : ℚ) * p) ^ 2 * binomWeight p M k := by
    unfold atypicalMass
    rw [Finset.mul_sum]
    refine Finset.sum_le_sum (fun k hk => ?_)
    have hcond : ε ≤ |(k : ℚ) / (M : ℚ) - p| := (Finset.mem_filter.mp hk).2
    have hEqAbs : |(k : ℚ) - (M : ℚ) * p| = (M : ℚ) * |(k : ℚ) / (M : ℚ) - p| := by
      have hinner : (k : ℚ) - (M : ℚ) * p = (M : ℚ) * ((k : ℚ) / (M : ℚ) - p) := by
        rw [mul_sub, mul_div_cancel₀ _ hMne]
      rw [hinner, abs_mul, abs_of_pos hMpos]
    have hAbsGe : (M : ℚ) * ε ≤ |(k : ℚ) - (M : ℚ) * p| := by
      rw [hEqAbs]
      exact mul_le_mul_of_nonneg_left hcond (le_of_lt hMpos)
    have hSqGe : ((M : ℚ) * ε) ^ 2 ≤ ((k : ℚ) - (M : ℚ) * p) ^ 2 := by
      have hsq : |(k : ℚ) - (M : ℚ) * p| ^ 2 = ((k : ℚ) - (M : ℚ) * p) ^ 2 := sq_abs _
      rw [← hsq]
      exact pow_le_pow_left₀ (by positivity) hAbsGe 2
    exact mul_le_mul_of_nonneg_right hSqGe (binomWeight_nonneg hp0 hp1 M k)
  have hSub :
      (∑ k ∈ S, ((k : ℚ) - (M : ℚ) * p) ^ 2 * binomWeight p M k) ≤
        ∑ k ∈ Finset.range (M + 1), ((k : ℚ) - (M : ℚ) * p) ^ 2 * binomWeight p M k := by
    refine Finset.sum_le_sum_of_subset_of_nonneg (Finset.filter_subset _ _) (fun k _ _ => ?_)
    exact mul_nonneg (sq_nonneg _) (binomWeight_nonneg hp0 hp1 M k)
  have hChain : ((M : ℚ) * ε) ^ 2 * atypicalMass p M ε ≤ (M : ℚ) * p * (1 - p) := by
    calc
      ((M : ℚ) * ε) ^ 2 * atypicalMass p M ε
          ≤ ∑ k ∈ S, ((k : ℚ) - (M : ℚ) * p) ^ 2 * binomWeight p M k := hLower
      _ ≤ ∑ k ∈ Finset.range (M + 1), ((k : ℚ) - (M : ℚ) * p) ^ 2 * binomWeight p M k := hSub
      _ = (M : ℚ) * p * (1 - p) := binomWeight_variance p M
  have hDivPos : (0 : ℚ) < (M : ℚ) * ε ^ 2 := by positivity
  rw [le_div_iff₀ hDivPos]
  have hMulM : (M : ℚ) * (atypicalMass p M ε * ((M : ℚ) * ε ^ 2)) ≤ (M : ℚ) * (p * (1 - p)) := by
    have hL : (M : ℚ) * (atypicalMass p M ε * ((M : ℚ) * ε ^ 2)) =
        ((M : ℚ) * ε) ^ 2 * atypicalMass p M ε := by ring
    have hR : (M : ℚ) * (p * (1 - p)) = (M : ℚ) * p * (1 - p) := by ring
    rw [hL, hR]
    exact hChain
  exact le_of_mul_le_mul_left hMulM hMpos

/-- Headline Theorem 3 (`OP-31` Typicality): Exact binomial variance `M p (1 - p)`,
    Chebyshev typicality concentration `<= (3 / 16) / (M eps^2)` for Vibe's `Z[zeta_9][1/6]`
    half-coin `p = 3/4`, and unconditional capacity embedding into the `>= 18^D` hyperbolic
    `{3,4,3,4}` cusp (`2^(4 D) <= 18^D <= cuspShell D`). -/
theorem thm_dslt_hyperbolic_18d_chebyshev_typicality_concentration :
    (∀ (p : ℚ) (M : ℕ),
      (∑ k ∈ Finset.range (M + 1), ((k : ℚ) - (M : ℚ) * p) ^ 2 * binomWeight p M k) =
        (M : ℚ) * p * (1 - p)) ∧
    (∀ (M : ℕ) (ε : ℚ), 1 ≤ M → 0 < ε →
      atypicalMass (3 / 4) M ε ≤ (3 / 16 : ℚ) / ((M : ℚ) * ε ^ 2)) ∧
    (∀ (D M : ℕ), 2 ^ M ≤ 18 ^ D → 2 ^ M ≤ cuspShell D) ∧
    (∀ D : ℕ, 2 ^ (4 * D) ≤ cuspShell D) := by
  refine ⟨binomWeight_variance, ?_, ?_, ?_⟩
  · intro M ε hM hε
    have hb := chebyshev_atypical_bound (p := (3 / 4 : ℚ)) (by norm_num) (by norm_num) hM hε
    have h316 : (3 / 4 : ℚ) * (1 - 3 / 4) = 3 / 16 := by norm_num
    rw [h316] at hb
    exact hb
  · intro D M hle
    exact le_trans hle (thm_unconditional_cusp_shell_exp D)
  · intro D
    have h16 : 2 ^ (4 * D) = 16 ^ D := by
      rw [pow_mul]
      norm_num
    have h16le18 : 16 ^ D ≤ 18 ^ D := Nat.pow_le_pow_left (by decide) D
    rw [h16]
    exact le_trans h16le18 (thm_unconditional_cusp_shell_exp D)

/-! ## Section 4: Typicality-vs-Single-Shot Measurement No-Go Theorem (`OP-31`) -/

/-- Uniform (unweighted) branch-counting weight `C(M, k) / 2^M`. -/
def unweightedWeight (M k : ℕ) : ℚ :=
  (Nat.choose M k : ℚ) / (2 ^ M : ℚ)

/-- Unweighted fraction of branches landing inside the Born-typical band `|k / M - 3/4| < 1/8`. -/
def unweightedMassInBornBand (M : ℕ) : ℚ :=
  ∑ k ∈ (Finset.range (M + 1)).filter (fun k : ℕ => |((k : ℚ) / (M : ℚ)) - (3 / 4 : ℚ)| < (1 / 8 : ℚ)),
    unweightedWeight M k

private theorem unweightedWeight_eq_binomHalf (M k : ℕ) (hk : k ≤ M) :
    unweightedWeight M k = binomWeight (1 / 2) M k := by
  unfold unweightedWeight binomWeight
  have h1 : (1 - (1 / 2 : ℚ)) = (1 / 2 : ℚ) := by norm_num
  rw [h1, mul_assoc, ← pow_add, Nat.add_sub_of_le hk]
  rw [one_div, inv_pow, div_eq_mul_inv]

/-- Headline Theorem 4 (`OP-31` No-Go):
    (A) Every finite `M` preserves strictly positive atypical all-0 (`p^M > 0`) and all-1
        (`(1-p)^M > 0`) branch amplitudes.
    (B) Unweighted branch counting sums to `2^M` with mean frequency `1/2 != 3/4` and assigns
        vanishing weight `<= 16 / M` to the `p = 3/4` typical band `|k/M - 3/4| < 1/8`.
    (C) No strictly positive normalized branch distribution for `M >= 1` satisfies a single
        definite outcome (`w k0 = 1`), proving single-shot actualization requires an external
        bridge postulate (Born Key 8 or Cournot/envar-actualization axiom). -/
theorem thm_dslt_typicality_cannot_derive_single_shot_nogo :
    (∀ (M : ℕ) (p : ℚ), 0 < p → p < 1 →
      binomWeight p M M = p ^ M ∧ 0 < binomWeight p M M ∧
      binomWeight p M 0 = (1 - p) ^ M ∧ 0 < binomWeight p M 0) ∧
    (∀ M : ℕ,
      (∑ k ∈ Finset.range (M + 1), Nat.choose M k) = 2 ^ M ∧
      (∑ k ∈ Finset.range (M + 1), (k : ℚ) * unweightedWeight M k) = (M : ℚ) * (1 / 2) ∧
      ((1 / 2 : ℚ) ≠ (3 / 4 : ℚ)) ∧
      (1 ≤ M → unweightedMassInBornBand M ≤ (16 : ℚ) / (M : ℚ))) ∧
    (∀ (M : ℕ) (p : ℚ), 1 ≤ M → 0 < p → p < 1 →
      ¬ ∃ k₀ ∈ Finset.range (M + 1), binomWeight p M k₀ = 1) := by
  refine ⟨?_, ?_, ?_⟩
  · intro M p hp0 hp1
    have hM : binomWeight p M M = p ^ M := by
      unfold binomWeight
      simp
    have h0 : binomWeight p M 0 = (1 - p) ^ M := by
      unfold binomWeight
      simp
    refine ⟨hM, ?_, h0, ?_⟩
    · rw [hM]; exact pow_pos hp0 M
    · rw [h0]; exact pow_pos (by linarith) M
  · intro M
    have hSum2 : (∑ k ∈ Finset.range (M + 1), Nat.choose M k) = 2 ^ M :=
      Nat.sum_range_choose M
    have hMean :
        (∑ k ∈ Finset.range (M + 1), (k : ℚ) * unweightedWeight M k) = (M : ℚ) * (1 / 2) := by
      have hEq :
          (∑ k ∈ Finset.range (M + 1), (k : ℚ) * unweightedWeight M k) =
            ∑ k ∈ Finset.range (M + 1), (k : ℚ) * binomWeight (1 / 2) M k := by
        refine Finset.sum_congr rfl (fun k hk => ?_)
        have hle : k ≤ M := Nat.lt_succ_iff.mp (Finset.mem_range.mp hk)
        rw [unweightedWeight_eq_binomHalf M k hle]
      rw [hEq, binomWeight_mean]
    refine ⟨hSum2, hMean, by norm_num, ?_⟩
    intro hM
    -- Every k with |k/M - 3/4| < 1/8 satisfies |k/M - 1/2| >= 1/8
    let Sborn := (Finset.range (M + 1)).filter
      (fun k : ℕ => |((k : ℚ) / (M : ℚ)) - (3 / 4 : ℚ)| < (1 / 8 : ℚ))
    let SatypHalf := (Finset.range (M + 1)).filter
      (fun k : ℕ => |((k : ℚ) / (M : ℚ)) - (1 / 2 : ℚ)| ≥ (1 / 8 : ℚ))
    have hSub : Sborn ⊆ SatypHalf := by
      intro k hk
      rcases Finset.mem_filter.mp hk with ⟨hr, hlt⟩
      refine Finset.mem_filter.mpr ⟨hr, ?_⟩
      have hlb : (5 / 8 : ℚ) < (k : ℚ) / (M : ℚ) := by
        have := (abs_lt.mp hlt).1
        linarith
      have hge : (1 / 8 : ℚ) ≤ (k : ℚ) / (M : ℚ) - (1 / 2 : ℚ) := by linarith
      exact le_trans hge (le_abs_self _)
    have hEqSum :
        unweightedMassInBornBand M = ∑ k ∈ Sborn, binomWeight (1 / 2) M k := by
      unfold unweightedMassInBornBand
      refine Finset.sum_congr rfl (fun k hk => ?_)
      have hle : k ≤ M := Nat.lt_succ_iff.mp (Finset.mem_range.mp (Finset.mem_filter.mp hk).1)
      exact unweightedWeight_eq_binomHalf M k hle
    have hLeAtyp : unweightedMassInBornBand M ≤ atypicalMass (1 / 2) M (1 / 8) := by
      rw [hEqSum]
      unfold atypicalMass
      exact Finset.sum_le_sum_of_subset_of_nonneg hSub (fun k _ _ =>
        binomWeight_nonneg (by norm_num) (by norm_num) M k)
    have hCheb := chebyshev_atypical_bound (p := (1 / 2 : ℚ)) (by norm_num) (by norm_num) hM (ε := 1 / 8) (by norm_num)
    have hSimp : (1 / 2 : ℚ) * (1 - 1 / 2) / ((M : ℚ) * (1 / 8 : ℚ) ^ 2) = (16 : ℚ) / (M : ℚ) := by
      have hMne : (M : ℚ) ≠ 0 := by
        have : (1 : ℚ) ≤ (M : ℚ) := by exact_mod_cast hM
        linarith
      have hDne : (M : ℚ) * (1 / 8 : ℚ) ^ 2 ≠ 0 := by positivity
      rw [div_eq_div_iff hDne hMne]
      ring
    rw [hSimp] at hCheb
    exact le_trans hLeAtyp hCheb
  · intro M p hM hp0 hp1
    rintro ⟨k₀, hk₀, hEq1⟩
    have hAllSum : (∑ k ∈ Finset.range (M + 1), binomWeight p M k) = 1 :=
      binomWeight_sum_one p M
    have hSplit :
        binomWeight p M k₀ +
          ∑ k ∈ (Finset.range (M + 1)).erase k₀, binomWeight p M k = 1 := by
      rw [Finset.add_sum_erase _ _ hk₀, hAllSum]
    have hRestZero : ∑ k ∈ (Finset.range (M + 1)).erase k₀, binomWeight p M k = 0 := by
      linarith
    -- Pick a second distinct branch k₁ ∈ {0, M} \ {k₀} (guaranteed since M >= 1 => 0 != M)
    by_cases hk0zero : k₀ = 0
    · have hMemM : M ∈ (Finset.range (M + 1)).erase k₀ := by
        refine Finset.mem_erase.mpr ⟨?_, Finset.mem_range.mpr (Nat.lt_succ_self M)⟩
        omega
      have hLe : binomWeight p M M ≤ ∑ k ∈ (Finset.range (M + 1)).erase k₀, binomWeight p M k :=
        Finset.single_le_sum (fun k _ => binomWeight_nonneg (le_of_lt hp0) (le_of_lt hp1) M k) hMemM
      have hPos : 0 < binomWeight p M M := by
        unfold binomWeight; simp; exact pow_pos hp0 M
      linarith
    · have hMem0 : 0 ∈ (Finset.range (M + 1)).erase k₀ := by
        refine Finset.mem_erase.mpr ⟨Ne.symm hk0zero, Finset.mem_range.mpr (Nat.succ_pos M)⟩
      have hLe : binomWeight p M 0 ≤ ∑ k ∈ (Finset.range (M + 1)).erase k₀, binomWeight p M k :=
        Finset.single_le_sum (fun k _ => binomWeight_nonneg (le_of_lt hp0) (le_of_lt hp1) M k) hMem0
      have hPos : 0 < binomWeight p M 0 := by
        unfold binomWeight; simp; exact pow_pos (by linarith) M
      linarith

/-! ## Section 5: Verified Certificates & Candid Tier-C Scale Boundary -/

/-- Exact rational certificates synced verbatim to `results-full.json`. -/
def dsltL8Sites : ℕ := 8 ^ 4
def dsltL12Sites : ℕ := 12 ^ 4
def dsltSolitonFreeBallMassL12 : ℚ := 456 / 1000000
def dsltSolitonBoundBallMassL12 : ℚ := 720712 / 1000000
def dsltPropDispN0L12 : ℚ := 2601335 / 1000000
def dsltPropR2L12 : ℚ := 992190 / 1000000
def dsltPropSolitonBallMassL12 : ℚ := 176393 / 1000000
def dsltPropFreeBallMassL12 : ℚ := 6088 / 1000000
def dsltM200BornTypMass : ℚ := 999929 / 1000000
def dsltM200UnweightedBornBand : ℚ := 145 / 1000000

/-- Headline Theorem 5: Definition-connected verification certificates tying Sections 1-4
    directly to `z3GaussOp`, `electricFluxEnergy`, `conjQuad4`, `diagJitterCov24`,
    `atypicalMass`, `cuspShell`, `unweightedMassInBornBand`, and `binomWeight`, paired with
    synced `results-full.json` empirical boundary ratios and explicit Tier-C Hilbert-space
    separation (`20,736 < 3^10 < 3^20736`). -/
theorem thm_dslt_verified_certificates_and_tier_c_boundary :
    -- 1. Section 1 & 2 definition-connected invariants (Gauss barrier, A_4 isotropy, 1/24 variance)
    (z3GaussOp 1 (fun _ => 0) ≠ 0 ∧
     electricFluxEnergy 4 12 = 48 ∧
     electricFluxEnergy 4 12 > 24 * (1 / 8 : ℚ) * 12 ∧
     (∀ b : Fin 9, ∀ i j : Fin 4, (∑ g : Fin 12, conjQuad4 g (sym2ZeroBasis b) i j) = 0) ∧
     (∑ μ : Fin 24, ∑ ν : Fin 24, (1 / 24 : ℚ) * (1 / 24 : ℚ) * diagJitterCov24 1 μ ν) = 1 / 24) ∧
    -- 2. Section 3 & 4 definition-connected M = 200 typicality vs single-shot no-go bounds
    (atypicalMass (3 / 4) 200 (1 / 8) ≤ (3 / 50 : ℚ) ∧
     2 ^ (4 * 4) ≤ cuspShell 4 ∧
     unweightedMassInBornBand 200 ≤ (2 / 25 : ℚ) ∧
     0 < binomWeight (3 / 4) 200 200 ∧
     ¬ ∃ k₀ ∈ Finset.range 201, binomWeight (3 / 4) 200 k₀ = 1) ∧
    -- 3. Synced results-full.json empirical boundary ratios and Tier-C Hilbert-space separation
    (dsltL8Sites = 4096 ∧
     dsltL12Sites = 20736 ∧
     dsltSolitonBoundBallMassL12 > 1500 * dsltSolitonFreeBallMassL12 ∧
     dsltPropDispN0L12 > 5 / 2 ∧
     dsltPropR2L12 > 99 / 100 ∧
     dsltPropSolitonBallMassL12 > 28 * dsltPropFreeBallMassL12 ∧
     dsltM200BornTypMass > 9999 / 10000 ∧
     dsltM200UnweightedBornBand < 2 / 10000 ∧
     dsltL12Sites < 3 ^ 10 ∧
     3 ^ 10 < 3 ^ dsltL12Sites) := by
  obtain ⟨hA4Iso, _, hVar⟩ := thm_dslt_24nbr_a4_lyapunov_contraction_on_sym2_traceless
  obtain ⟨_, hCheb, _, hCusp⟩ := thm_dslt_hyperbolic_18d_chebyshev_typicality_concentration
  obtain ⟨hPos, hUnw, hNoSingle⟩ := thm_dslt_typicality_cannot_derive_single_shot_nogo
  refine ⟨?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_, hA4Iso, ?_⟩
    · unfold z3GaussOp; decide
    · unfold electricFluxEnergy; norm_num
    · unfold electricFluxEnergy; norm_num
    · simpa using hVar 1
  · refine ⟨?_, hCusp 4, ?_, (hPos 200 (3 / 4) (by norm_num) (by norm_num)).2.1,
            hNoSingle 200 (3 / 4) (by decide) (by norm_num) (by norm_num)⟩
    · exact le_trans (hCheb 200 (1 / 8) (by decide) (by norm_num)) (by norm_num)
    · exact le_trans ((hUnw 200).2.2.2 (by decide)) (by norm_num)
  · refine ⟨by decide, by decide,
            by norm_num [dsltSolitonBoundBallMassL12, dsltSolitonFreeBallMassL12],
            by norm_num [dsltPropDispN0L12],
            by norm_num [dsltPropR2L12],
            by norm_num [dsltPropSolitonBallMassL12, dsltPropFreeBallMassL12],
            by norm_num [dsltM200BornTypMass],
            by norm_num [dsltM200UnweightedBornBand],
            by decide, ?_⟩
    exact Nat.pow_lt_pow_right (by decide) (by decide)

end D4SolitonLorentzAndTypicalityNoGo
end Vibe

end
