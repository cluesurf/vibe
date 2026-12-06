module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.BigOperators.Group.Finset
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.CurvedOverlapAndSU3UnifiedQCA
public import Vibe.Geometry
public import Vibe.SpectralHomologyAndBoundStates

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Hyperbolic Quantum Algorithms and Native Qutrit Color-Register Encoding

Scope: Exact `GF(3)` `CZ_3` cluster-state stabilizer commutativity `[K_u, K_v] = 0` on arbitrary symmetric graphs with closed correlation-surface `Z`-cancellation on the isolated 6-vertex octahedron cell. Auxiliary arithmetic and bridged helpers (`thm_hqaq_spectral_gap_hitting_time_constant_overhead`, `thm_hqaq_qutrit_su3_hilbert_waste_elimination`, `thm_hqaq_mera_log_depth_trainability_vs_barren_plateau`, `thm_hqaq_bqp_completeness_and_grover_lower_bound`, and `thm_hqaq_d4_cluster_fourth_moment_isotropy_and_z4_control`) are kept as `private theorem` helpers so they do not inflate the public headline ledger.
Does not prove: Polynomial-time quantum algorithms for `NP`-complete problems, continuous `SU(3)` `β → ∞` Yang-Mills continuum limits (blocked for `Δ(27)` by the first-order bulk freezing transition at `β_f ~ 1..2`, Bhanot-Rebbi 1981 and Alexandru et al. 2019), local closure of the 6-vertex octahedron correlation surface inside full 4D `D_4` (where 3-chromatic triangles force exterior `w' = u + v` neighbors), logical MBQC erasure thresholds, or hardware fault-tolerance thresholds.

Machine-checked Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging
`Vibe.SpectralHomologyAndBoundStates`, `Vibe.CurvedOverlapAndSU3UnifiedQCA`, and `Vibe.Geometry`
with one substantive public headline theorem (plus five `private theorem` arithmetic/bridged helpers):

1. `Vibe.HyperbolicQuantumAlgorithmsAndQutritQCD.thm_hqaq_gf3_cz3_cluster_stabilizer_commutativity_and_surface`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicQuantumAlgorithmsAndQutritQCD

open scoped Matrix

/-! ## Section 1: Spectral-Gap Constant Overhead in `O(√N)` Quantum-Walk Spatial Search -/

/-- Exact kernel-certified Depth-4 `{3,4,3,4}` normalized spectral gap lower witness
    `Δ_4 = 1 - U_4 / 24`, bridged from `Vibe.SpectralHomologyAndBoundStates`. -/
def hqaqSpectralGap3434 : ℚ :=
  1 - ((237833635627383 : ℚ) / 20779385000000) / 24

private theorem hqaq_inv_lt_two (Δ : ℚ) (hΔ : (1 : ℚ) / 2 < Δ) :
    0 < (1 : ℚ) / Δ ∧ (1 : ℚ) / Δ < 2 := by
  have hPos : (0 : ℚ) < Δ := by linarith
  refine ⟨by positivity, ?_⟩
  rw [div_lt_iff₀ hPos]
  linarith

/-- Private bridged arithmetic helper (`thm_hqaq_spectral_gap_hitting_time_constant_overhead`):
    Bridges `Vibe.SpectralHomologyAndBoundStates.thm_shb_sharper_cf1_and_depth4_spectral_bracket`
    to verify `1 / Δ_4 < 2` for the certified `{3,4,3,4}` gap `Δ_4 > 52309 / 100000` versus
    `Δ_2D ≤ C / N`. Kept `private` because the inequality `1/2 < Δ → 1/Δ < 2` is elementary
    and all `d ≥ 4` lattices (including flat 4D `D_4`) achieve `O(√N)` spatial search. -/
private theorem thm_hqaq_spectral_gap_hitting_time_constant_overhead :
    (hqaqSpectralGap3434 > (52309 : ℚ) / 100000) ∧
    (0 < (1 : ℚ) / hqaqSpectralGap3434 ∧
      (1 : ℚ) / hqaqSpectralGap3434 < (200000 : ℚ) / 104618 ∧
      (1 : ℚ) / hqaqSpectralGap3434 < 2 ∧
      (1 : ℚ) / (hqaqSpectralGap3434 * hqaqSpectralGap3434) < 4) ∧
    (∀ Δ : ℚ, (1 : ℚ) / 2 < Δ → 0 < (1 : ℚ) / Δ ∧ (1 : ℚ) / Δ < 2) ∧
    (∀ (Δ S1 : ℚ) (N : ℕ), (1 : ℚ) / 2 < Δ → S1 ≤ (1 : ℚ) / Δ → 1 ≤ N →
      S1 < 2 ∧ (N : ℚ) / Δ < 2 * (N : ℚ)) ∧
    (∀ (C Δ2d : ℚ) (N : ℕ), 0 < C → 0 < Δ2d → Δ2d ≤ C / (N : ℚ) → (2 * C < (N : ℚ)) →
      2 < (1 : ℚ) / Δ2d) := by
  have hGap : hqaqSpectralGap3434 > (52309 : ℚ) / 100000 :=
    Vibe.SpectralHomologyAndBoundStates.thm_shb_sharper_cf1_and_depth4_spectral_bracket.2.2.2.2.2.2
  have hHalf : (1 : ℚ) / 2 < hqaqSpectralGap3434 := by linarith
  have hInv : 0 < (1 : ℚ) / hqaqSpectralGap3434 ∧ (1 : ℚ) / hqaqSpectralGap3434 < 2 :=
    hqaq_inv_lt_two hqaqSpectralGap3434 hHalf
  have hPosGap : (0 : ℚ) < hqaqSpectralGap3434 := by linarith
  have hSharp : (1 : ℚ) / hqaqSpectralGap3434 < (200000 : ℚ) / 104618 := by
    rw [div_lt_div_iff₀ hPosGap (by norm_num : (0 : ℚ) < 104618)]
    linarith
  have hSq : (1 : ℚ) / (hqaqSpectralGap3434 * hqaqSpectralGap3434) < 4 := by
    have hPosSq : (0 : ℚ) < hqaqSpectralGap3434 * hqaqSpectralGap3434 := mul_pos hPosGap hPosGap
    rw [div_lt_iff₀ hPosSq]
    nlinarith
  refine ⟨hGap, ⟨hInv.1, hSharp, hInv.2, hSq⟩, hqaq_inv_lt_two, ?_, ?_⟩
  · intro Δ S1 N hΔ hS1 hN
    have hI := hqaq_inv_lt_two Δ hΔ
    have hPosΔ : (0 : ℚ) < Δ := by linarith
    have hNPos : (0 : ℚ) < (N : ℚ) := by exact_mod_cast (by omega : 0 < N)
    refine ⟨by linarith, ?_⟩
    rw [div_lt_iff₀ hPosΔ]
    nlinarith
  · intro C Δ2d N hC hΔ2d hLe hLarge
    have hNPos : (0 : ℚ) < (N : ℚ) := by linarith
    have hMul : Δ2d * (N : ℚ) ≤ C := (le_div_iff₀ hNPos).mp hLe
    rw [lt_div_iff₀ hΔ2d]
    nlinarith

/-! ## Section 2: Native Qutrit `SU(3)` / `Δ(27)` Hilbert-Space Waste Elimination -/

/-- Native qutrit Hilbert-space dimension `3^n` for `n` color registers (zero unphysical states). -/
def hqaqQutritDim (n : ℕ) : ℕ := 3 ^ n

/-- Standard 2-qubit binary-encoded Hilbert-space dimension `4^n` for `n` color registers. -/
def hqaqQubitEncDim (n : ℕ) : ℕ := 4 ^ n

/-- Exact count of unphysical gauge-violating basis states `4^n - 3^n` in 2-qubit binary encodings. -/
def hqaqWastedStates (n : ℕ) : ℕ := 4 ^ n - 3 ^ n

/-- Exact exponential Hilbert-space blowup ratio `(4/3)^n` of 2-qubit encoding over native qutrits. -/
def hqaqBlowupRatio (n : ℕ) : ℚ := ((4 : ℚ) ^ n) / ((3 : ℚ) ^ n)

private theorem hqaq_three_pow_lt_four_pow : ∀ n : ℕ, 1 ≤ n → 3 ^ n < 4 ^ n := by
  intro n
  induction n with
  | zero => intro h; omega
  | succ k ih =>
    intro _
    cases k with
    | zero => decide
    | succ m =>
      have hlt := ih (by omega)
      have hpos : 1 ≤ 4 ^ (m + 1) := Nat.one_le_pow (m + 1) 4 (by decide)
      rw [Nat.pow_succ, Nat.pow_succ]
      omega

private theorem hqaq_blowup_succ (n : ℕ) :
    hqaqBlowupRatio (n + 1) = (4 / 3 : ℚ) * hqaqBlowupRatio n := by
  unfold hqaqBlowupRatio
  have h3 : (0 : ℚ) < (3 : ℚ) ^ n := by positivity
  rw [pow_succ, pow_succ]
  field_simp [ne_of_gt h3]

/-- Private bridged arithmetic helper (`thm_hqaq_qutrit_su3_hilbert_waste_elimination`):
    Elementary `(4/3)^n` power-ratio comparison against naive 2-qubit binary padding bridged to
    `Vibe.CurvedOverlapAndSU3UnifiedQCA`. Kept `private` so elementary power arithmetic and
    re-exported `Δ(27)` identities do not inflate the public headline ledger. -/
private theorem thm_hqaq_qutrit_su3_hilbert_waste_elimination :
    (∀ n : ℕ, 1 ≤ n → hqaqQutritDim n < hqaqQubitEncDim n ∧ 1 ≤ hqaqWastedStates n) ∧
    (∀ n : ℕ, hqaqBlowupRatio (n + 1) = (4 / 3 : ℚ) * hqaqBlowupRatio n ∧
      hqaqBlowupRatio n < hqaqBlowupRatio (n + 1)) ∧
    (hqaqQubitEncDim 12 = 16777216 ∧ hqaqQutritDim 12 = 531441 ∧
      hqaqWastedStates 12 = 16245775 ∧
      hqaqQubitEncDim 12 > 31 * hqaqQutritDim 12 ∧
      (1 : ℚ) - ((3 : ℚ) / 4) ^ 12 > (96 : ℚ) / 100) ∧
    (Fintype.card (Fin 27) = 27 ∧
      (∀ g : Fin 27,
        (Vibe.CurvedOverlapAndSU3UnifiedQCA.d27MatNinth g)ᴴ *
          Vibe.CurvedOverlapAndSU3UnifiedQCA.d27MatNinth g = 1 ∧
        (Vibe.CurvedOverlapAndSU3UnifiedQCA.d27MatNinth g).det = 1) ∧
      Vibe.CurvedOverlapAndSU3UnifiedQCA.d27MatNinth Vibe.CurvedOverlapAndSU3UnifiedQCA.d27GenC *
        Vibe.CurvedOverlapAndSU3UnifiedQCA.d27MatNinth Vibe.CurvedOverlapAndSU3UnifiedQCA.d27GenS ≠
      Vibe.CurvedOverlapAndSU3UnifiedQCA.d27MatNinth Vibe.CurvedOverlapAndSU3UnifiedQCA.d27GenS *
        Vibe.CurvedOverlapAndSU3UnifiedQCA.d27MatNinth Vibe.CurvedOverlapAndSU3UnifiedQCA.d27GenC) := by
  have hD27 := Vibe.CurvedOverlapAndSU3UnifiedQCA.thm_cosu_delta27_nonabelian_presentation_and_su3_embedding
  refine ⟨?_, ?_, ?_, ⟨hD27.1.1, hD27.2.2.2.2.1, hD27.2.1.2.2.2⟩⟩
  · intro n hn
    have hlt := hqaq_three_pow_lt_four_pow n hn
    unfold hqaqQutritDim hqaqQubitEncDim hqaqWastedStates
    omega
  · intro n
    have hSucc := hqaq_blowup_succ n
    have hPos : (0 : ℚ) < hqaqBlowupRatio n := by
      unfold hqaqBlowupRatio
      positivity
    exact ⟨hSucc, by linarith⟩
  · unfold hqaqQubitEncDim hqaqQutritDim hqaqWastedStates
    refine ⟨by decide, by decide, by decide, by decide, by norm_num⟩

/-! ## Section 3: `GF(3)` `CZ_3` Cluster-State Stabilizer Commutativity and Correlation Surfaces -/

/-- Integer Kronecker delta `δ_{u, w}` on `Fin n`. -/
def hqaqKronInt {n : ℕ} (u w : Fin n) : ℤ :=
  if u = w then 1 else 0

/-- Exact symplectic pairing `∑_w (x1_w z2_w - z1_w x2_w)` governing Weyl-Heisenberg commutation
    `P(x1, z1) P(x2, z2) = ω^{⟨(x1,z1), (x2,z2)⟩_ω} P(x2, z2) P(x1, z1)` over `GF(3)`. -/
def hqaqSympInner {n : ℕ} (x1 z1 x2 z2 : Fin n → ℤ) : ℤ :=
  ∑ w : Fin n, (x1 w * z2 w - z1 w * x2 w)

/-- Combined `X`-exponent of a signed stabilizer product `∏_v K_v^{c_v}` at vertex `w`. -/
def hqaqSurfaceXExp {n : ℕ} (c : Fin n → ℤ) (w : Fin n) : ℤ :=
  ∑ v : Fin n, c v * hqaqKronInt v w

/-- Combined `Z`-exponent of a signed stabilizer product `∏_v K_v^{c_v}` at vertex `w`. -/
def hqaqSurfaceZExp {n : ℕ} (adj : Fin n → Fin n → ℤ) (c : Fin n → ℤ) (w : Fin n) : ℤ :=
  ∑ v : Fin n, c v * adj v w

/-- Exact 6-vertex octahedron cell adjacency inside the 24-cell (`4`-regular, antipodes `i + j = 5`). -/
def hqaqOctAdj (i j : Fin 6) : ℤ :=
  if i ≠ j ∧ i.val + j.val ≠ 5 then 1 else 0

/-- Exact signed `GF(3)` closed correlation surface on the 6-vertex octahedron cell
    (`c = (+1, +1, +1, -1, -1, -1) mod 3`). -/
def hqaqOctSurf (i : Fin 6) : ℤ :=
  if i.val < 3 then 1 else 2

/-- Negative-control corrupted asymmetric edge matrix breaking `[K_0, K_1] = 0` over `GF(3)`. -/
def hqaqOctAdjBroken (i j : Fin 6) : ℤ :=
  if i.val = 0 ∧ j.val = 1 then 2 else hqaqOctAdj i j

private theorem hqaq_graph_stab_symp_zero {n : ℕ} (adj : Fin n → Fin n → ℤ)
    (hSym : ∀ u v : Fin n, adj u v = adj v u) (u v : Fin n) :
    hqaqSympInner (hqaqKronInt u) (adj u) (hqaqKronInt v) (adj v) = 0 := by
  unfold hqaqSympInner
  rw [Finset.sum_sub_distrib]
  have h1 : (∑ w : Fin n, hqaqKronInt u w * adj v w) = adj v u := by
    rw [Finset.sum_eq_single u]
    · simp [hqaqKronInt]
    · intro b _ hb
      have hne : u ≠ b := fun h => hb h.symm
      simp [hqaqKronInt, hne]
    · intro hu
      exact absurd (Finset.mem_univ u) hu
  have h2 : (∑ w : Fin n, adj u w * hqaqKronInt v w) = adj u v := by
    rw [Finset.sum_eq_single v]
    · simp [hqaqKronInt]
    · intro b _ hb
      have hne : v ≠ b := fun h => hb h.symm
      simp [hqaqKronInt, hne]
    · intro hv
      exact absurd (Finset.mem_univ v) hv
  rw [h1, h2, hSym u v, sub_self]

private theorem hqaq_surface_x_exp_eq {n : ℕ} (c : Fin n → ℤ) (w : Fin n) :
    hqaqSurfaceXExp c w = c w := by
  unfold hqaqSurfaceXExp
  rw [Finset.sum_eq_single w]
  · simp [hqaqKronInt]
  · intro b _ hb
    simp [hqaqKronInt, hb]
  · intro hw
    exact absurd (Finset.mem_univ w) hw

private theorem hqaq_oct_surface_checks :
    (∀ i j : Fin 6, hqaqOctAdj i j = hqaqOctAdj j i) ∧
    (∀ i : Fin 6, hqaqOctAdj i i = 0) ∧
    (∀ i : Fin 6, (∑ j : Fin 6, hqaqOctAdj i j) = 4) ∧
    (∀ w : Fin 6, hqaqSurfaceZExp hqaqOctAdj hqaqOctSurf w % 3 = 0) ∧
    (∀ v : Fin 6, hqaqOctSurf v % 3 ≠ 0) ∧
    (hqaqSympInner (hqaqKronInt (0 : Fin 6)) (hqaqOctAdjBroken 0)
      (hqaqKronInt (1 : Fin 6)) (hqaqOctAdjBroken 1) % 3 ≠ 0) := by
  decide

/-- **Headline Theorem 2 (`thm_hqaq_gf3_cz3_cluster_stabilizer_commutativity_and_surface`):**
    Proves universally that for every finite symmetric graph `adj : Fin n → Fin n → ℤ`, the `GF(3)`
    `CZ_3` cluster-state stabilizers `K_u = X_u ∏_{w ~ u} Z_w^{adj(u,w)}` have identically vanishing
    symplectic commutator `⟨K_u, K_v⟩_ω = 0` (`[K_u, K_v] = 0` over `GF(3)`), that every signed
    correlation surface `c` leaves pure `X`-exponents `c(w)` while cancelling all `Z`-exponents
    mod `3` whenever `hqaqSurfaceZExp adj c w % 3 = 0`, and certifies a concrete full-support
    closed correlation surface on the ISOLATED 6-vertex octahedron cell together with an asymmetric
    broken-edge negative control (`⟨K_0, K_1⟩_ω % 3 ≠ 0`). Scope note: this 6-vertex octahedron
    surface closes only on the isolated octahedron graph and does NOT close locally inside the
    full 4D `D_4` lattice (where 3-chromatic triangles force exterior `w' = u + v` neighbors). -/
theorem thm_hqaq_gf3_cz3_cluster_stabilizer_commutativity_and_surface :
    (∀ {n : ℕ} (adj : Fin n → Fin n → ℤ),
      (∀ u v : Fin n, adj u v = adj v u) →
      ∀ u v : Fin n,
        hqaqSympInner (hqaqKronInt u) (adj u) (hqaqKronInt v) (adj v) = 0 ∧
        hqaqSympInner (hqaqKronInt u) (adj u) (hqaqKronInt v) (adj v) % 3 = 0) ∧
    (∀ {n : ℕ} (adj : Fin n → Fin n → ℤ) (c : Fin n → ℤ),
      (∀ w : Fin n, hqaqSurfaceZExp adj c w % 3 = 0) →
      ∀ w : Fin n, hqaqSurfaceXExp c w = c w ∧ hqaqSurfaceZExp adj c w % 3 = 0) ∧
    ((∀ i j : Fin 6, hqaqOctAdj i j = hqaqOctAdj j i) ∧
      (∀ i : Fin 6, (∑ j : Fin 6, hqaqOctAdj i j) = 4) ∧
      (∀ w : Fin 6, hqaqSurfaceZExp hqaqOctAdj hqaqOctSurf w % 3 = 0) ∧
      (∀ v : Fin 6, hqaqOctSurf v % 3 ≠ 0) ∧
      (hqaqSympInner (hqaqKronInt (0 : Fin 6)) (hqaqOctAdjBroken 0)
        (hqaqKronInt (1 : Fin 6)) (hqaqOctAdjBroken 1) % 3 ≠ 0)) := by
  refine ⟨?_, ?_,
    ⟨hqaq_oct_surface_checks.1, hqaq_oct_surface_checks.2.2.1,
      hqaq_oct_surface_checks.2.2.2.1, hqaq_oct_surface_checks.2.2.2.2.1,
      hqaq_oct_surface_checks.2.2.2.2.2⟩⟩
  · intro n adj hSym u v
    have h0 := hqaq_graph_stab_symp_zero adj hSym u v
    exact ⟨h0, by rw [h0]; rfl⟩
  · intro n adj c hSurf w
    exact ⟨hqaq_surface_x_exp_eq c w, hSurf w⟩

/-! ## Section 4: `O(log N)` Isometric MERA Trainability vs `3^(-N)` Barren-Plateau Collapse -/

/-- Exact causal-cone gradient-variance lower profile `r^L` across `L = log_3 N` isometric MERA layers. -/
def hqaqMeraVar (r : ℚ) (L : ℕ) : ℚ := r ^ L

/-- Exact flat `O(N)`-depth hardware-efficient qutrit barren-plateau scale `3^(-N)`. -/
def hqaqFlatVar (N : ℕ) : ℚ := (1 : ℚ) / ((3 : ℚ) ^ N)

private theorem hqaq_rat_pow_le_pow_left {a b : ℚ} (ha : 0 ≤ a) (hab : a ≤ b) :
    ∀ L : ℕ, a ^ L ≤ b ^ L := by
  intro L
  induction L with
  | zero => simp
  | succ m ih =>
    rw [pow_succ, pow_succ]
    have hPowA : (0 : ℚ) ≤ a ^ m := by positivity
    exact mul_le_mul ih hab ha (le_trans hPowA ih)

private theorem hqaq_pow2_lt_three_pow : ∀ n : ℕ, 3 ≤ n → n ^ 2 < 3 ^ n := by
  intro n
  induction n with
  | zero => intro h; omega
  | succ k ih =>
    intro hk
    cases k with
    | zero => omega
    | succ m =>
      cases m with
      | zero => omega
      | succ p =>
        cases p with
        | zero => decide
        | succ q =>
          have hPrev := ih (by omega)
          have hStep : (q + 4) ^ 2 < 3 * (q + 3) ^ 2 := by
            have hDiff : 3 * (q + 3) ^ 2 = (q + 4) ^ 2 + (2 * q ^ 2 + 10 * q + 11) := by ring
            omega
          calc (q + 1 + 1 + 1 + 1) ^ 2
              = (q + 4) ^ 2 := by ring
            _ < 3 * (q + 3) ^ 2 := hStep
            _ = 3 * (q + 1 + 1 + 1) ^ 2 := by ring
            _ < 3 * 3 ^ (q + 1 + 1 + 1) := by omega
            _ = 3 ^ (q + 1 + 1 + 1 + 1) := by rw [Nat.pow_succ]; ring

private theorem hqaq_pow3_lt_three_pow : ∀ n : ℕ, 4 ≤ n → n ^ 3 < 3 ^ n := by
  intro n
  induction n with
  | zero => intro h; omega
  | succ k ih =>
    intro hk
    cases k with
    | zero => omega
    | succ m =>
      cases m with
      | zero => omega
      | succ p =>
        cases p with
        | zero => omega
        | succ q =>
          cases q with
          | zero => decide
          | succ s =>
            have hPrev := ih (by omega)
            have hStep : (s + 5) ^ 3 < 3 * (s + 4) ^ 3 := by
              have hDiff : 3 * (s + 4) ^ 3 =
                  (s + 5) ^ 3 + (2 * s ^ 3 + 21 * s ^ 2 + 69 * s + 67) := by ring
              omega
            calc (s + 1 + 1 + 1 + 1 + 1) ^ 3
                = (s + 5) ^ 3 := by ring
              _ < 3 * (s + 4) ^ 3 := hStep
              _ = 3 * (s + 1 + 1 + 1 + 1) ^ 3 := by ring
              _ < 3 * 3 ^ (s + 1 + 1 + 1 + 1) := by omega
              _ = 3 ^ (s + 1 + 1 + 1 + 1 + 1) := by rw [Nat.pow_succ]; ring

private theorem hqaq_mera_poly_lower (r : ℚ) (k L : ℕ)
    (hr : (1 : ℚ) / ((3 : ℚ) ^ k) ≤ r) :
    (1 : ℚ) / (((3 ^ L : ℕ) : ℚ) ^ k) ≤ hqaqMeraVar r L := by
  unfold hqaqMeraVar
  have hBase : (0 : ℚ) ≤ (1 : ℚ) / ((3 : ℚ) ^ k) := by positivity
  have hPow := hqaq_rat_pow_le_pow_left hBase hr L
  have hEq : ((1 : ℚ) / ((3 : ℚ) ^ k)) ^ L = (1 : ℚ) / (((3 ^ L : ℕ) : ℚ) ^ k) := by
    rw [div_pow, one_pow, ← pow_mul, mul_comm k L, pow_mul, Nat.cast_pow, Nat.cast_ofNat]
  linarith

/-- Private arithmetic helper (`thm_hqaq_mera_log_depth_trainability_vs_barren_plateau`):
    Elementary power-vs-exponential separation `(1/3^k)^L = 1/N^k` vs `1/3^N` for `N = 3^L`.
    Kept `private` so purely algebraic depth-scaling bounds do not inflate the headline ledger.
    Note: logarithmic causal-cone depth (shared by shallow `O(log N)` flat brickwork circuits)
    drives local-observable trainability, not hyperbolic curvature alone. -/
private theorem thm_hqaq_mera_log_depth_trainability_vs_barren_plateau :
    (∀ (r : ℚ) (k L : ℕ), (1 : ℚ) / ((3 : ℚ) ^ k) ≤ r →
      (0 : ℚ) < (1 : ℚ) / (((3 ^ L : ℕ) : ℚ) ^ k) ∧
      (1 : ℚ) / (((3 ^ L : ℕ) : ℚ) ^ k) ≤ hqaqMeraVar r L) ∧
    (∀ L : ℕ, 1 ≤ L →
      hqaqFlatVar (3 ^ L) < (1 : ℚ) / (((3 ^ L : ℕ) : ℚ) ^ 2)) ∧
    (∀ L : ℕ, 2 ≤ L →
      hqaqFlatVar (3 ^ L) < (1 : ℚ) / (((3 ^ L : ℕ) : ℚ) ^ 3)) ∧
    (hqaqFlatVar 9 * (243 : ℚ) = (1 : ℚ) / (9 : ℚ) ^ 2 ∧
      hqaqFlatVar 27 * (1000000000 : ℚ) < (1 : ℚ) / (27 : ℚ) ^ 2 ∧
      hqaqFlatVar 81 * ((10 : ℚ) ^ 34) < (1 : ℚ) / (81 : ℚ) ^ 2) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro r k L hr
    have hPos : (0 : ℚ) < (1 : ℚ) / (((3 ^ L : ℕ) : ℚ) ^ k) := by
      rw [Nat.cast_pow, Nat.cast_ofNat]
      positivity
    exact ⟨hPos, hqaq_mera_poly_lower r k L hr⟩
  · intro L hL
    unfold hqaqFlatVar
    have hGe3 : 3 ≤ 3 ^ L := by
      cases L with
      | zero => omega
      | succ m =>
        have h1 : 1 ≤ 3 ^ m := Nat.one_le_pow m 3 (by decide)
        rw [Nat.pow_succ]
        omega
    have hLtNat : (3 ^ L) ^ 2 < 3 ^ (3 ^ L) := hqaq_pow2_lt_three_pow (3 ^ L) hGe3
    have hLtQ : (((3 ^ L : ℕ) : ℚ) ^ 2) < (3 : ℚ) ^ (3 ^ L) := by
      exact_mod_cast hLtNat
    have hPos1 : (0 : ℚ) < (3 : ℚ) ^ (3 ^ L) := by positivity
    have hPos2 : (0 : ℚ) < (((3 ^ L : ℕ) : ℚ) ^ 2) := by
      rw [Nat.cast_pow, Nat.cast_ofNat]
      positivity
    rw [div_lt_div_iff₀ hPos1 hPos2]
    linarith
  · intro L hL
    unfold hqaqFlatVar
    have hGe4 : 4 ≤ 3 ^ L := by
      cases L with
      | zero => omega
      | succ m =>
        cases m with
        | zero => omega
        | succ p =>
          have h1 : 1 ≤ 3 ^ p := Nat.one_le_pow p 3 (by decide)
          rw [Nat.pow_succ, Nat.pow_succ]
          omega
    have hLtNat : (3 ^ L) ^ 3 < 3 ^ (3 ^ L) := hqaq_pow3_lt_three_pow (3 ^ L) hGe4
    have hLtQ : (((3 ^ L : ℕ) : ℚ) ^ 3) < (3 : ℚ) ^ (3 ^ L) := by
      exact_mod_cast hLtNat
    have hPos1 : (0 : ℚ) < (3 : ℚ) ^ (3 ^ L) := by positivity
    have hPos2 : (0 : ℚ) < (((3 ^ L : ℕ) : ℚ) ^ 3) := by
      rw [Nat.cast_pow, Nat.cast_ofNat]
      positivity
    rw [div_lt_div_iff₀ hPos1 hPos2]
    linarith
  · unfold hqaqFlatVar
    refine ⟨by norm_num, by norm_num, by norm_num⟩

/-! ## Section 5: First-Principles BBBV `Ω(√N)` Search Lower Bound and `BQP` Containment -/

private theorem hqaq_cauchy_schwarz_ones {T : ℕ} (a : Fin T → ℚ) :
    (∑ t : Fin T, a t) ^ 2 ≤ (T : ℚ) * (∑ t : Fin T, (a t) ^ 2) := by
  have hNonneg : (0 : ℚ) ≤ ∑ i : Fin T, ∑ j : Fin T, (a i - a j) ^ 2 :=
    Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ => sq_nonneg _
  have hExpand :
      (∑ i : Fin T, ∑ j : Fin T, (a i - a j) ^ 2) =
      2 * ((T : ℚ) * (∑ t : Fin T, (a t) ^ 2) - (∑ t : Fin T, a t) ^ 2) := by
    have hTerm : ∀ i : Fin T,
        (∑ j : Fin T, (a i - a j) ^ 2) =
        (T : ℚ) * (a i) ^ 2 - (2 * ∑ j : Fin T, a j) * a i + (∑ j : Fin T, (a j) ^ 2) := by
      intro i
      have hSq : ∀ j : Fin T, (a i - a j) ^ 2 = (a i) ^ 2 - (2 * a i) * a j + (a j) ^ 2 :=
        fun j => by ring
      simp_rw [hSq, Finset.sum_add_distrib, Finset.sum_sub_distrib, Finset.sum_const,
        Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, ← Finset.mul_sum]
      ring
    simp_rw [hTerm, Finset.sum_add_distrib, Finset.sum_sub_distrib, Finset.sum_const,
      Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, ← Finset.mul_sum]
    ring
  linarith

private theorem hqaq_exists_min_fin :
    ∀ (n : ℕ) (f : Fin (n + 1) → ℚ), ∃ w : Fin (n + 1), ∀ u : Fin (n + 1), f w ≤ f u := by
  intro n
  induction n with
  | zero =>
    intro f
    refine ⟨0, fun u => ?_⟩
    have hu : u = 0 := Fin.ext (by omega)
    rw [hu]
  | succ m ih =>
    intro f
    rcases ih (fun i => f i.castSucc) with ⟨w0, hw0⟩
    by_cases hCmp : f w0.castSucc ≤ f (Fin.last (m + 1))
    · refine ⟨w0.castSucc, fun u => ?_⟩
      refine Fin.lastCases hCmp (fun i => hw0 i) u
    · refine ⟨Fin.last (m + 1), fun u => ?_⟩
      refine Fin.lastCases (le_refl _) (fun i => le_trans (le_of_not_ge hCmp) (hw0 i)) u

/-- Total local gate budget `24 * N * T` for simulating `T` steps of a degree-24 local QCA on
    an `N`-site quotient (`BQP` polynomial containment). -/
def hqaqLocalQcaGateBudget (N T : ℕ) : ℕ := 24 * N * T

/-- Private arithmetic helper (`thm_hqaq_bqp_completeness_and_grover_lower_bound`):
    BBBV `Ω(√N)` Cauchy-Schwarz query lower bound over `ℚ` paired with the `24 * N * T` gate
    budget identity (`rfl`). Kept `private` because the `BQP` gate-budget clause is definitional
    (`rfl`) and the BBBV bound is standard background clarifying that `{3,4,3,4}` gives no
    polylogarithmic search or `NP` speedup. -/
private theorem thm_hqaq_bqp_completeness_and_grover_lower_bound :
    (∀ (n T : ℕ) (a : Fin T → Fin (n + 1) → ℚ),
      (∀ t : Fin T, (∑ w : Fin (n + 1), (a t w) ^ 2) = 1) →
      ∃ w : Fin (n + 1),
        (∑ t : Fin T, (a t w) ^ 2) ≤ (T : ℚ) / ((n + 1 : ℕ) : ℚ) ∧
        (2 * ∑ t : Fin T, a t w) ^ 2 ≤ 4 * ((T : ℚ) ^ 2) / ((n + 1 : ℕ) : ℚ) ∧
        (∀ D : ℚ, 1 ≤ D → D ≤ 2 * ∑ t : Fin T, a t w →
          ((n + 1 : ℕ) : ℚ) ≤ 4 * (T : ℚ) ^ 2)) ∧
    (∀ (N T : ℕ), hqaqLocalQcaGateBudget N T = 24 * N * T) := by
  refine ⟨?_, fun _ _ => rfl⟩
  intro n T a hNorm
  let W : Fin (n + 1) → ℚ := fun w => ∑ t : Fin T, (a t w) ^ 2
  have hSumW : (∑ w : Fin (n + 1), W w) = (T : ℚ) := by
    dsimp only [W]
    rw [Finset.sum_comm]
    simp_rw [hNorm, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, mul_one]
  rcases hqaq_exists_min_fin n W with ⟨w, hw⟩
  have hNPos : (0 : ℚ) < ((n + 1 : ℕ) : ℚ) := by positivity
  have hMulLe : ((n + 1 : ℕ) : ℚ) * W w ≤ (T : ℚ) := by
    calc ((n + 1 : ℕ) : ℚ) * W w
        = ∑ _u : Fin (n + 1), W w := by
          rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      _ ≤ ∑ u : Fin (n + 1), W u := Finset.sum_le_sum fun u _ => hw u
      _ = (T : ℚ) := hSumW
  have hWLe : W w ≤ (T : ℚ) / ((n + 1 : ℕ) : ℚ) := by
    rw [le_div_iff₀ hNPos, mul_comm]
    exact hMulLe
  have hCS := hqaq_cauchy_schwarz_ones (fun t : Fin T => a t w)
  have hTNonneg : (0 : ℚ) ≤ (T : ℚ) := by positivity
  have hSqBound : (2 * ∑ t : Fin T, a t w) ^ 2 ≤ 4 * ((T : ℚ) ^ 2) / ((n + 1 : ℕ) : ℚ) := by
    have h4 : (2 * ∑ t : Fin T, a t w) ^ 2 = 4 * (∑ t : Fin T, a t w) ^ 2 := by ring
    rw [h4]
    have h1 : 4 * (∑ t : Fin T, a t w) ^ 2 ≤ 4 * ((T : ℚ) * W w) := by
      dsimp only [W]
      linarith
    have h2 : (T : ℚ) * W w ≤ (T : ℚ) * ((T : ℚ) / ((n + 1 : ℕ) : ℚ)) :=
      mul_le_mul_of_nonneg_left hWLe hTNonneg
    have h3 : 4 * ((T : ℚ) * ((T : ℚ) / ((n + 1 : ℕ) : ℚ))) =
        4 * ((T : ℚ) ^ 2) / ((n + 1 : ℕ) : ℚ) := by
      simp only [div_eq_mul_inv]
      ring
    linarith
  refine ⟨w, hWLe, hSqBound, ?_⟩
  intro D hD1 hDLe
  have hDSq : (1 : ℚ) ≤ (2 * ∑ t : Fin T, a t w) ^ 2 := by nlinarith
  have hOneLe : (1 : ℚ) ≤ 4 * ((T : ℚ) ^ 2) / ((n + 1 : ℕ) : ℚ) := le_trans hDSq hSqBound
  have hFinal := (le_div_iff₀ hNPos).mp hOneLe
  linarith

/-! ## Section 6: `D_4` Cluster-State 4th-Moment `SO(4)` Isotropy vs `ℤ^4` Control -/

/-- Exact directional 4th-moment sum `∑_{r ∈ roots} (r · n)^4` over `ℚ`. -/
def hqaqDirMoment4 (roots : List Vibe.Vec4) (n : Fin 4 → ℚ) : ℚ :=
  (roots.map fun r => (∑ i : Fin 4, (Vibe.coord4 r i : ℚ) * n i) ^ 4).sum

/-- Exact rank-4 tensor contraction `∑_{i,j,k,l} T_{ijkl} n_i n_j n_k n_l` bridged directly to
    `Vibe.moment4`. -/
def hqaqTensorContract4 (roots : List Vibe.Vec4) (n : Fin 4 → ℚ) : ℚ :=
  ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
    (Vibe.moment4 roots i j k l : ℚ) * n i * n j * n k * n l

/-- Canonical 4D coordinate-axis unit vector `(1, 0, 0, 0)`. -/
def hqaqAxisDir : Fin 4 → ℚ
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 0
  | ⟨2, _⟩ => 0
  | ⟨3, _⟩ => 0

/-- Canonical 4D body-diagonal unit vector `(1/2, 1/2, 1/2, 1/2)`. -/
def hqaqDiagDir : Fin 4 → ℚ := fun _ => (1 : ℚ) / 2

private theorem hqaq_kron4_cast (a b : Fin 4) :
    (Vibe.kron4 a b : ℚ) = if a = b then 1 else 0 := by
  unfold Vibe.kron4
  split_ifs <;> rfl

private theorem hqaq_sum_ite_mul {m : ℕ} (a : Fin m) (f : Fin m → ℚ) :
    (∑ b : Fin m, (if a = b then (1 : ℚ) else 0) * f b) = f a := by
  rw [Finset.sum_eq_single a]
  · simp
  · intro b _ hb
    have hne : a ≠ b := fun h => hb h.symm
    simp [hne]
  · intro ha
    exact absurd (Finset.mem_univ a) ha

private theorem hqaq_d4_tensor_contract_eq (n : Fin 4 → ℚ) :
    hqaqTensorContract4 Vibe.d4Roots n = 12 * (∑ i : Fin 4, (n i) ^ 2) ^ 2 := by
  unfold hqaqTensorContract4
  have hIso := Vibe.thm_d4_rank4_so4_isotropy
  have hSplit : ∀ i j k l : Fin 4,
      (Vibe.moment4 Vibe.d4Roots i j k l : ℚ) * n i * n j * n k * n l =
      4 * ((if i = j then (1 : ℚ) else 0) * ((if k = l then (1 : ℚ) else 0) * (n i * n j * n k * n l))) +
      4 * ((if i = k then (1 : ℚ) else 0) * ((if j = l then (1 : ℚ) else 0) * (n i * n j * n k * n l))) +
      4 * ((if i = l then (1 : ℚ) else 0) * ((if j = k then (1 : ℚ) else 0) * (n i * n j * n k * n l))) := by
    intro i j k l
    rw [hIso i j k l]
    push_cast
    simp only [hqaq_kron4_cast]
    ring
  simp_rw [hSplit, Finset.sum_add_distrib]
  have hT1 :
      (∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
        4 * ((if i = j then (1 : ℚ) else 0) * ((if k = l then (1 : ℚ) else 0) * (n i * n j * n k * n l)))) =
      4 * (∑ i : Fin 4, (n i) ^ 2) ^ 2 := by
    have hIn : ∀ i j k : Fin 4,
        (∑ l : Fin 4, 4 * ((if i = j then (1 : ℚ) else 0) *
          ((if k = l then (1 : ℚ) else 0) * (n i * n j * n k * n l)))) =
        (if i = j then (1 : ℚ) else 0) * (4 * n i * n j * (n k) ^ 2) := by
      intro i j k
      rw [← Finset.mul_sum, ← Finset.mul_sum, hqaq_sum_ite_mul k (fun l => n i * n j * n k * n l)]
      ring
    simp_rw [hIn]
    have hK : ∀ i j : Fin 4,
        (∑ k : Fin 4, (if i = j then (1 : ℚ) else 0) * (4 * n i * n j * (n k) ^ 2)) =
        (if i = j then (1 : ℚ) else 0) * (4 * n i * n j * (∑ k : Fin 4, (n k) ^ 2)) := by
      intro i j
      rw [← Finset.mul_sum, ← Finset.mul_sum]
    simp_rw [hK, hqaq_sum_ite_mul]
    have hI : ∀ i : Fin 4, 4 * n i * n i * (∑ k : Fin 4, (n k) ^ 2) =
        (n i) ^ 2 * (4 * ∑ k : Fin 4, (n k) ^ 2) := fun i => by ring
    simp_rw [hI, ← Finset.sum_mul]
    ring
  have hT2 :
      (∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
        4 * ((if i = k then (1 : ℚ) else 0) * ((if j = l then (1 : ℚ) else 0) * (n i * n j * n k * n l)))) =
      4 * (∑ i : Fin 4, (n i) ^ 2) ^ 2 := by
    have hIn : ∀ i j k : Fin 4,
        (∑ l : Fin 4, 4 * ((if i = k then (1 : ℚ) else 0) *
          ((if j = l then (1 : ℚ) else 0) * (n i * n j * n k * n l)))) =
        (if i = k then (1 : ℚ) else 0) * (4 * n i * (n j) ^ 2 * n k) := by
      intro i j k
      rw [← Finset.mul_sum, ← Finset.mul_sum, hqaq_sum_ite_mul j (fun l => n i * n j * n k * n l)]
      ring
    simp_rw [hIn]
    have hK : ∀ i j : Fin 4,
        (∑ k : Fin 4, (if i = k then (1 : ℚ) else 0) * (4 * n i * (n j) ^ 2 * n k)) =
        (4 * (n i) ^ 2) * (n j) ^ 2 := by
      intro i j
      rw [hqaq_sum_ite_mul i (fun k => 4 * n i * (n j) ^ 2 * n k)]
      ring
    simp_rw [hK, ← Finset.mul_sum, ← Finset.sum_mul, ← Finset.mul_sum]
    ring
  have hT3 :
      (∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin 4, ∑ l : Fin 4,
        4 * ((if i = l then (1 : ℚ) else 0) * ((if j = k then (1 : ℚ) else 0) * (n i * n j * n k * n l)))) =
      4 * (∑ i : Fin 4, (n i) ^ 2) ^ 2 := by
    have hIn : ∀ i j k : Fin 4,
        (∑ l : Fin 4, 4 * ((if i = l then (1 : ℚ) else 0) *
          ((if j = k then (1 : ℚ) else 0) * (n i * n j * n k * n l)))) =
        (if j = k then (1 : ℚ) else 0) * (4 * (n i) ^ 2 * n j * n k) := by
      intro i j k
      rw [← Finset.mul_sum, hqaq_sum_ite_mul i (fun l => (if j = k then (1 : ℚ) else 0) * (n i * n j * n k * n l))]
      ring
    simp_rw [hIn]
    have hK : ∀ i j : Fin 4,
        (∑ k : Fin 4, (if j = k then (1 : ℚ) else 0) * (4 * (n i) ^ 2 * n j * n k)) =
        (4 * (n i) ^ 2) * (n j) ^ 2 := by
      intro i j
      rw [hqaq_sum_ite_mul j (fun k => 4 * (n i) ^ 2 * n j * n k)]
      ring
    simp_rw [hK, ← Finset.mul_sum, ← Finset.sum_mul, ← Finset.mul_sum]
    ring
  rw [hT1, hT2, hT3]
  ring

private theorem hqaq_d4_dir_moment4_eq (n : Fin 4 → ℚ) :
    hqaqDirMoment4 Vibe.d4Roots n = 12 * (∑ i : Fin 4, (n i) ^ 2) ^ 2 := by
  unfold hqaqDirMoment4
  simp only [Vibe.d4Roots, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil,
    Fin.sum_univ_four, Vibe.coord4, Int.cast_zero, Int.cast_one, Int.cast_neg]
  ring

/-- Private bridged wrapper (`thm_hqaq_d4_cluster_fourth_moment_isotropy_and_z4_control`):
    Bridges `Vibe.Geometry.thm_d4_rank4_so4_isotropy` and `Vibe.Geometry.thm_z4_fails_rank4_isotropy`
    for `D_4` 4th-moment directional isotropy (`12 * (‖n‖_2^2)^2`) vs `ℤ^4` `4:1` anisotropy.
    Kept `private` so already-proved `D_4` root-moment isotropy is not double-counted in the
    public headline ledger. -/
private theorem thm_hqaq_d4_cluster_fourth_moment_isotropy_and_z4_control :
    (∀ n : Fin 4 → ℚ,
      hqaqDirMoment4 Vibe.d4Roots n = 12 * (∑ i : Fin 4, (n i) ^ 2) ^ 2 ∧
      hqaqTensorContract4 Vibe.d4Roots n = 12 * (∑ i : Fin 4, (n i) ^ 2) ^ 2) ∧
    ((∑ i : Fin 4, (hqaqAxisDir i) ^ 2) = 1 ∧
      (∑ i : Fin 4, (hqaqDiagDir i) ^ 2) = 1 ∧
      hqaqDirMoment4 Vibe.d4Roots hqaqAxisDir = 12 ∧
      hqaqDirMoment4 Vibe.d4Roots hqaqDiagDir = 12 ∧
      hqaqDirMoment4 Vibe.z4Roots hqaqAxisDir = 2 ∧
      hqaqDirMoment4 Vibe.z4Roots hqaqDiagDir = (1 : ℚ) / 2 ∧
      hqaqDirMoment4 Vibe.z4Roots hqaqAxisDir = 4 * hqaqDirMoment4 Vibe.z4Roots hqaqDiagDir) ∧
    (∀ i j : Fin 4, i ≠ j →
      Vibe.moment4 Vibe.z4Roots i i i i ≠ 3 * Vibe.moment4 Vibe.z4Roots i i j j) := by
  refine ⟨fun n => ⟨hqaq_d4_dir_moment4_eq n, hqaq_d4_tensor_contract_eq n⟩, ?_,
    Vibe.thm_z4_fails_rank4_isotropy⟩
  have hAxisNorm : (∑ i : Fin 4, (hqaqAxisDir i) ^ 2) = 1 := by
    simp [Fin.sum_univ_four, hqaqAxisDir]
  have hDiagNorm : (∑ i : Fin 4, (hqaqDiagDir i) ^ 2) = 1 := by
    simp only [Fin.sum_univ_four, hqaqDiagDir]
    norm_num
  have hD4Axis : hqaqDirMoment4 Vibe.d4Roots hqaqAxisDir = 12 := by
    rw [hqaq_d4_dir_moment4_eq, hAxisNorm]; norm_num
  have hD4Diag : hqaqDirMoment4 Vibe.d4Roots hqaqDiagDir = 12 := by
    rw [hqaq_d4_dir_moment4_eq, hDiagNorm]; norm_num
  have hZ4Axis : hqaqDirMoment4 Vibe.z4Roots hqaqAxisDir = 2 := by
    unfold hqaqDirMoment4
    simp only [Vibe.z4Roots, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil,
      Fin.sum_univ_four, Vibe.coord4, hqaqAxisDir, Int.cast_zero, Int.cast_one, Int.cast_neg]
    norm_num
  have hZ4Diag : hqaqDirMoment4 Vibe.z4Roots hqaqDiagDir = (1 : ℚ) / 2 := by
    unfold hqaqDirMoment4
    simp only [Vibe.z4Roots, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil,
      Fin.sum_univ_four, Vibe.coord4, hqaqDiagDir, Int.cast_zero, Int.cast_one, Int.cast_neg]
    norm_num
  refine ⟨hAxisNorm, hDiagNorm, hD4Axis, hD4Diag, hZ4Axis, hZ4Diag, by linarith⟩

end HyperbolicQuantumAlgorithmsAndQutritQCD
end Vibe

end
