import Vibe.CuspGrowth
import Vibe.NoContraction
import Vibe.Compute.Associative3434
import Vibe.Compute.Boundary
import Vibe.Fock.NineRoleState
import Mathlib.Data.Rat.Defs
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Set.Card
import Mathlib.Logic.Equiv.Defs
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.NormNum

/-!
# Vibe Theory: Multi-Body Bare-`U` Persistence, Active Building, Value Arrow & Non-Amenable Thermodynamics on `{3,4,3,4}`

Formal Lean 4 + Mathlib derivation of six structural theorems governing multi-body dynamics,
persistence, repair, value-arrow asymmetry, non-amenable boundary dominance, hierarchical
viability regulation, and exact all-time conservation laws on the hyperbolic `{3,4,3,4}` honeycomb:

1. **`thm_mbp_hyperbolic_ballistic_dilution_bound`**: Uniform-shell geometric dilution envelope
   bridged unconditionally to `Vibe.CuspGrowth.thm_cusp_growth_ge_18` and
   `thm_unconditional_cusp_shell_exp`, proving `1 / cuspShell D ≤ 1 / 18 ^ D = (18⁻¹) ^ D`, strict
   exponential envelope decay across every depth `D`, single-step attenuation `≤ 1 / 18`, and exact
   concrete bounds at `D = 2` (`≤ 1 / 324`, `cuspShell 2 = 330`) and `D = 3` (`≤ 1 / 5832`,
   `cuspShell 3 = 6034`). This is a geometric shell-volume envelope (lone vibes propagate along 1D
   geodesic lines and collinear `Sym²` `M_meet` doublons stay bound rather than diluting as `18⁻ᴰ`).
2. **`thm_mbp_active_building_open_sink_necessity`**: Bridged to `Vibe.NoContraction` and
   `Vibe.Compute.thm_cmp_export_injective`, proving closed-box no-contraction for any finite
   reversible bijection together with exact discrete Landauer open-sink cardinality and monotone
   entropy balance (`ΔS_env ≥ ΔI_erased`) for `k`-to-1 error-correction merges on `Fin n × Fin m`.
3. **`thm_mbp_c_odd_value_arrow_equilibrium_zero`**: Proves that on ANY finite state space `Fin N`
   with a `C`-involution (`C (C x) = x`) and `C`-symmetric stationary distribution (`p (C x) = p x`),
   every `C`-odd observable (`J (C x) = -J x`) has exact zero expectation `∑ x, p x * J x = 0`,
   AND constructs an explicit 4-state `C`-breaking open-pump Markov chain (`cSwap4`, `jOdd4`,
   `pChiral4`, `tChiral4`, aligned to the live bare-`U` scattering routing probability `p_route = 7/8`)
   with broken detailed balance, strictly positive stationary mean `⟨J_C⟩ = 3 / 4 > 0`, and dynamical
   `C`-conjugate stationarity of `pChiral4 ∘ cSwap4` under `tChiral4Conj x y := tChiral4 (cSwap4 x) (cSwap4 y)`
   with exact sign flip `⟨J_C⟩_C = -3 / 4`.
4. **`thm_mbp_nonamenable_boundary_dominance`**: Bridged to `Vibe.CuspGrowth` and
   `Vibe.Compute.Associative3434.cuspBallCapacity`, proving exact non-amenable boundary-to-volume
   dominance `17 * cuspBallCapacity D < 18 * cuspShell D` (`cuspShell D / cuspBallCapacity D > 17 / 18`
   for every `D : Nat`, in particular all `D ≥ 1`, plus the spherical witness
   `|∂B_3| / |B_3| = 8376 / 8857 > 17 / 18`), together with general finite Markov detailed-balance
   algebra for nonnegative row-stochastic matrices (Gibbs stationarity, KMS transition-rate ratio
   `P i j / P j i = w j / w i`, and zero equilibrium edge current).
5. **`thm_mbp_hierarchical_macro_micro_viability`**: Abstract constant-rate discrete error-budget
   viability threshold lemma for `e_{t+1} = max(0, e_t + d - u)` on `Nat`, proving the exact
   perpetual-viability threshold `(∀ t, e_t ≤ E_max) ↔ d ≤ u`, finite-time viability failure when
   `u < d`, and finite-time complete error clearance when `d < u`.
6. **`thm_mbp_multibody_conservation_on_3434`**: Bridged directly to `Vibe.Fock.NineRoleState`,
   proving exact decomposition `totalOcc9 c = ∑_{r : Fin 9} (speciesCount9 .pos r c + speciesCount9 .neg r c)`
   and exact all-time (`∀ t : Nat`) conservation of `totalCharge9`, `totalOcc9` (`N_occ` for every
   finite-support `n`-body quantum superposition on `{3,4,3,4}`), all 18 `(sign, role)` species
   counts, and the 1-hop quantum Lieb-Robinson causal ball radius `R₀ + t`.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `unsafe`, zero `open Classical`.
-/

set_option autoImplicit false

namespace Vibe

namespace MultiBodyPersistence

/-! ## Section 1: Hyperbolic Ballistic Dilution Bound on `{3,4,3,4}` -/

private theorem cuspShell_pos (D : Nat) : 0 < cuspShell D := by
  have hExp : 18 ^ D ≤ cuspShell D := thm_unconditional_cusp_shell_exp D
  have hPow : 1 ≤ 18 ^ D := Nat.one_le_pow D 18 (by decide)
  omega

private theorem inv18_pow_eq (D : Nat) :
    ((18 : ℚ)⁻¹) ^ D = (1 : ℚ) / ((18 ^ D : Nat) : ℚ) := by
  induction D with
  | zero => norm_num
  | succ k ih =>
    rw [pow_succ, ih, Nat.pow_succ, Nat.cast_mul]
    have h18Cast : ((18 : Nat) : ℚ) = (18 : ℚ) := by norm_num
    rw [h18Cast, div_eq_mul_inv, div_eq_mul_inv, mul_inv_rev]
    ring

/-- Headline Theorem 1 (Uniform-Shell Geometric Dilution Envelope on `{3,4,3,4}`):
    Bridged unconditionally to `Vibe.CuspGrowth.thm_cusp_growth_ge_18` and
    `thm_unconditional_cusp_shell_exp`. Scope: pure uniform-shell geometric dilution envelope
    (`1 / cuspShell D ≤ 18⁻ᴰ`) for isotropic shell spreading; it does NOT claim every bare-`U`
    sector dilutes at `18⁻ᴰ` (lone vibes propagate along 1D geodesic lines and collinear `Sym²`
    `M_meet` doublons stay bound along a line):
    1. Every cusp shell is strictly positive (`0 < cuspShell D`).
    2. Uniform shell density decays at least as fast as `1 / cuspShell D ≤ 1 / 18 ^ D = (18⁻¹) ^ D`.
    3. The exponential envelope `(18⁻¹) ^ D` decays strictly at every depth increment.
    4. Each outward shell step attenuates uniform density by at least a factor `1 / 18`.
    5. Concrete witnesses at `D = 2` (`1 / 330 ≤ 1 / 324`) and `D = 3` (`1 / 6034 ≤ 1 / 5832`). -/
theorem thm_mbp_hyperbolic_ballistic_dilution_bound :
    (∀ D : Nat, 0 < cuspShell D) ∧
    (∀ D : Nat, (1 : ℚ) / (cuspShell D : ℚ) ≤ (1 : ℚ) / ((18 ^ D : Nat) : ℚ)) ∧
    (∀ D : Nat, (1 : ℚ) / (cuspShell D : ℚ) ≤ ((18 : ℚ)⁻¹) ^ D) ∧
    (∀ D : Nat, ((18 : ℚ)⁻¹) ^ (D + 1) < ((18 : ℚ)⁻¹) ^ D) ∧
    (∀ D : Nat, (1 : ℚ) / (cuspShell (D + 1) : ℚ) ≤
      (1 : ℚ) / 18 * ((1 : ℚ) / (cuspShell D : ℚ))) ∧
    ((1 : ℚ) / (cuspShell 2 : ℚ) ≤ 1 / 324 ∧
     (1 : ℚ) / (cuspShell 3 : ℚ) ≤ 1 / 5832 ∧
     cuspShell 2 = 330 ∧ cuspShell 3 = 6034) := by
  have hDivLe : ∀ D : Nat, (1 : ℚ) / (cuspShell D : ℚ) ≤ (1 : ℚ) / ((18 ^ D : Nat) : ℚ) := by
    intro D
    have hExp : 18 ^ D ≤ cuspShell D := thm_unconditional_cusp_shell_exp D
    have h1 : 1 ≤ 18 ^ D := Nat.one_le_pow D 18 (by decide)
    have h18Pos : (0 : ℚ) < ((18 ^ D : Nat) : ℚ) := by exact_mod_cast (by omega : 0 < 18 ^ D)
    have hShellPos : (0 : ℚ) < (cuspShell D : ℚ) := by exact_mod_cast cuspShell_pos D
    have hExpQ : ((18 ^ D : Nat) : ℚ) ≤ (cuspShell D : ℚ) := by exact_mod_cast hExp
    rw [div_le_div_iff₀ hShellPos h18Pos]
    linarith
  refine ⟨cuspShell_pos, hDivLe, ?_, ?_, ?_, ?_⟩
  · intro D
    rw [inv18_pow_eq D]
    exact hDivLe D
  · intro D
    rw [pow_succ]
    have hPowPos : (0 : ℚ) < ((18 : ℚ)⁻¹) ^ D := by positivity
    have hLt : (18 : ℚ)⁻¹ < 1 := by norm_num
    nlinarith
  · intro D
    have hStepN : 18 * cuspShell D ≤ cuspShell (D + 1) := thm_cusp_growth_ge_18.2 D
    have hStepQ : (18 : ℚ) * (cuspShell D : ℚ) ≤ (cuspShell (D + 1) : ℚ) := by exact_mod_cast hStepN
    have hDPos : (0 : ℚ) < (cuspShell D : ℚ) := by exact_mod_cast cuspShell_pos D
    have hD1Pos : (0 : ℚ) < (cuspShell (D + 1) : ℚ) := by exact_mod_cast cuspShell_pos (D + 1)
    have hProdPos : (0 : ℚ) < 18 * (cuspShell D : ℚ) := by linarith
    have hEq : (1 : ℚ) / 18 * ((1 : ℚ) / (cuspShell D : ℚ)) = 1 / (18 * (cuspShell D : ℚ)) := by
      rw [div_eq_mul_inv, div_eq_mul_inv, div_eq_mul_inv, mul_inv_rev]
      ring
    rw [hEq, div_le_div_iff₀ hD1Pos hProdPos]
    linarith
  · have h2 : cuspShell 2 = 330 := thm_foata_exact_initial_values.2.1.2.2.1
    have h3 : cuspShell 3 = 6034 := thm_foata_exact_initial_values.2.1.2.2.2.1
    refine ⟨?_, ?_, h2, h3⟩
    · rw [h2]; norm_num
    · rw [h3]; norm_num


/-! ## Section 2: Active Building, Closed-Box No-Contraction & Open-Sink Landauer Balance -/

/-- Headline Theorem 2 (Closed-Box No-Contraction & Discrete Landauer Open-Sink Entropy Balance):
    Bridged to `Vibe.NoContraction` and `Vibe.Compute.thm_cmp_export_injective`:
    1. On any finite metric space `Fin n` (`n ≥ 2`), no closed reversible bijection strictly
       contracts every distinct pair, and some distinct pair keeps or grows its distance.
    2. For any injective coupled core-plus-bath dynamics `g : Fin n × Fin m → Fin n × Fin m`
       acting on an ensemble `S` of starts:
       - Phase-space volume conservation: `S.card ≤ |Core_out| * |Bath_out|`.
       - Full `k`-to-1 error-correction merge on the core forces injective bath export
         `|Bath_out| = S.card` and bath capacity lower bound `S.card ≤ m`.
       - Clean initial bath states share at most 1 bath microstate (`|Bath_in| ≤ 1`).
       - For ANY monotone subadditive entropy functional `H : Nat → ℚ` (e.g. `log_2` or `ln`)
         with `H 1 = 0`, every merge obeys the discrete Landauer inequality
         `H |Bath_out| - H |Bath_in| ≥ H S.card - H |Core_out|` (`ΔS_env ≥ ΔI_erased`). -/
theorem thm_mbp_active_building_open_sink_necessity :
    (∀ {n : Nat} (_hn : 2 ≤ n) (d : Fin n → Fin n → Int) (_hd : MsFinMetric d)
      (f : Fin n → Fin n),
      (∀ x y, f x = f y → x = y) → (∀ y, ∃ x, f x = y) →
      (¬ ∀ x y, x ≠ y → d (f x) (f y) < d x y) ∧
      (∃ x y, x ≠ y ∧ d x y ≤ d (f x) (f y))) ∧
    (∀ {n m : Nat} (g : Fin n × Fin m → Fin n × Fin m),
      Function.Injective g →
      ∀ (S : Finset (Fin n × Fin m)),
        S.card ≤ ((Prod.fst ∘ g) '' (S : Set (Fin n × Fin m))).ncard *
                 ((Prod.snd ∘ g) '' (S : Set (Fin n × Fin m))).ncard ∧
        ((∀ a ∈ S, ∀ b ∈ S, (g a).1 = (g b).1) →
          Set.InjOn (Prod.snd ∘ g) (S : Set (Fin n × Fin m)) ∧
          ((Prod.snd ∘ g) '' (S : Set (Fin n × Fin m))).ncard = S.card ∧
          S.card ≤ m) ∧
        ((∀ a ∈ S, ∀ b ∈ S, a.2 = b.2) →
          (Prod.snd '' (S : Set (Fin n × Fin m))).ncard ≤ 1) ∧
        (∀ (H : Nat → ℚ),
          (∀ a b : Nat, a ≤ b → H a ≤ H b) →
          (∀ a b : Nat, H (a * b) ≤ H a + H b) →
          H 1 = 0 →
          (∀ a ∈ S, ∀ b ∈ S, a.2 = b.2) →
          H S.card - H ((Prod.fst ∘ g) '' (S : Set (Fin n × Fin m))).ncard ≤
            H ((Prod.snd ∘ g) '' (S : Set (Fin n × Fin m))).ncard -
            H (Prod.snd '' (S : Set (Fin n × Fin m))).ncard)) := by
  refine ⟨fun hn d hd f hinj hsurj =>
    ⟨thm_ms_reversible_no_global_contraction hn d hd f hinj hsurj,
     thm_ms_reversible_some_pair_not_shrunk hn d hd f hinj hsurj⟩, ?_⟩
  intro n m g hg S
  obtain ⟨hProd, hMerge, hClean⟩ :=
    Vibe.Compute.thm_cmp_export_injective g hg Prod.fst Prod.snd
      (fun a b h1 h2 => Prod.ext h1 h2) (S : Set (Fin n × Fin m)) S.finite_toSet
  rw [Set.ncard_coe_finset] at hProd
  have hClean' : (∀ a ∈ S, ∀ b ∈ S, a.2 = b.2) →
      (Prod.snd '' (S : Set (Fin n × Fin m))).ncard ≤ 1 := by
    intro hSame
    exact hClean (fun a ha b hb => hSame a (Finset.mem_coe.mp ha) b (Finset.mem_coe.mp hb))
  refine ⟨hProd, ?_, hClean', ?_⟩
  · intro hAllCore
    obtain ⟨hInj, hEq⟩ :=
      hMerge (fun a ha b hb => hAllCore a (Finset.mem_coe.mp ha) b (Finset.mem_coe.mp hb))
    rw [Set.ncard_coe_finset] at hEq
    have hCardImg : (S.image (Prod.snd ∘ g)).card = S.card := Finset.card_image_of_injOn hInj
    have hLeM : S.card ≤ m := by
      rw [← hCardImg]
      exact (Finset.card_le_univ (S.image (Prod.snd ∘ g))).trans_eq (Fintype.card_fin m)
    exact ⟨hInj, hEq, hLeM⟩
  · intro H hMono hSub hH1 hSame
    have hInLe : (Prod.snd '' (S : Set (Fin n × Fin m))).ncard ≤ 1 := hClean' hSame
    have hHIn : H (Prod.snd '' (S : Set (Fin n × Fin m))).ncard ≤ 0 := by
      calc H (Prod.snd '' (S : Set (Fin n × Fin m))).ncard
          ≤ H 1 := hMono _ _ hInLe
        _ = 0 := hH1
    have hHCard : H S.card ≤
        H ((Prod.fst ∘ g) '' (S : Set (Fin n × Fin m))).ncard +
        H ((Prod.snd ∘ g) '' (S : Set (Fin n × Fin m))).ncard :=
      le_trans (hMono _ _ hProd) (hSub _ _)
    linarith


/-! ## Section 3: `C`-Odd Value-Arrow Equilibrium Vanishing & Minimal Chiral Steady Cycle -/

/-- Minimal 4-state charge-conjugation involution `C` on `Fin 4` (`0 ↔ 2`, `1 ↔ 3`). -/
def cSwap4 (x : Fin 4) : Fin 4 :=
  if x.val = 0 then 2 else if x.val = 1 then 3 else if x.val = 2 then 0 else 1

/-- Minimal `C`-odd value-arrow observable on `Fin 4`: `+1` on `{0, 1}`, `-1` on `{2, 3}`. -/
def jOdd4 (x : Fin 4) : ℚ :=
  if x.val = 0 then 1 else if x.val = 1 then 1 else if x.val = 2 then -1 else -1

/-- Non-equilibrium chiral stationary distribution on `Fin 4` at the live bare-`U` scattering
    routing probability `p_route = 7 / 8`: `(7/15, 49/120, 1/9, 1/72)`. -/
def pChiral4 (x : Fin 4) : ℚ :=
  if x.val = 0 then 7 / 15 else if x.val = 1 then 49 / 120 else if x.val = 2 then 1 / 9 else 1 / 72

/-- Effective 4-state `C`-breaking open-pump Markov transition matrix `T(x → y)` on `Fin 4`
    parameterized directly by the live bare-`U` scattering routing probability `p_route = 7 / 8`
    (`q_route = 1 / 8`):
    `0 → 1 (7/8), 0 → 2 (1/8)`, `1 → 0 (7/8), 1 → 2 (1/8)`,
    `2 → 0 (7/8), 2 → 3 (1/8)`, `3 → 0 (7/8), 3 → 2 (1/8)`. -/
def tChiral4 (x y : Fin 4) : ℚ :=
  if x.val = 0 ∧ y.val = 1 then 7 / 8
  else if x.val = 0 ∧ y.val = 2 then 1 / 8
  else if x.val = 1 ∧ y.val = 0 then 7 / 8
  else if x.val = 1 ∧ y.val = 2 then 1 / 8
  else if x.val = 2 ∧ y.val = 0 then 7 / 8
  else if x.val = 2 ∧ y.val = 3 then 1 / 8
  else if x.val = 3 ∧ y.val = 0 then 7 / 8
  else if x.val = 3 ∧ y.val = 2 then 1 / 8
  else 0

/-- `C`-conjugated 4-state open-pump Markov transition matrix `T_C(x → y) = T(C x → C y)`,
    corresponding to live bare-`U` routing probability `1 - p_route = 1 / 8`. -/
def tChiral4Conj (x y : Fin 4) : ℚ :=
  tChiral4 (cSwap4 x) (cSwap4 y)

private theorem fin4_cases {P : Fin 4 → Prop}
    (h0 : P 0) (h1 : P 1) (h2 : P 2) (h3 : P 3) : ∀ x : Fin 4, P x := by
  rintro ⟨v, hv⟩
  match v, hv with
  | 0, _ => exact h0
  | 1, _ => exact h1
  | 2, _ => exact h2
  | 3, _ => exact h3
  | _ + 4, hv => omega

/-- Headline Theorem 3 (`C`-Odd Value Arrow Equilibrium Vanishing & `C`-Breaking Open-Pump Witness):
    1. On ANY finite state space `Fin N` with a `C`-involution (`C (C x) = x`) and `C`-symmetric
       equilibrium distribution (`p (C x) = p x`), every `C`-odd observable (`J (C x) = -J x`) has
       exact zero expectation `∑ x : Fin N, p x * J x = 0`.
    2. Explicit 4-state `C`-breaking effective open-pump Markov chain
       `(cSwap4, jOdd4, pChiral4, tChiral4)` aligned to the live bare-`U` routing probability
       `p_route = 7 / 8`: `cSwap4` is an involution, `jOdd4` is `C`-odd, `pChiral4` is a strictly
       positive normalized stationary distribution of the row-stochastic kernel `tChiral4`,
       detailed balance is broken (`p(1) T(1→2) ≠ p(2) T(2→1)`), `C`-breaking in the open pump
       kernel yields strictly positive steady mean `∑ x, pChiral4 x * jOdd4 x = 3 / 4 > 0`, and
       under the `C`-conjugated kernel `tChiral4Conj x y := tChiral4 (cSwap4 x) (cSwap4 y)` the
       conjugated distribution `pChiral4 ∘ cSwap4` is dynamically stationary with exact sign-flipped
       mean `-(3 / 4)`. -/
theorem thm_mbp_c_odd_value_arrow_equilibrium_zero :
    (∀ {N : Nat} (C : Fin N → Fin N) (p J : Fin N → ℚ),
      (∀ x, C (C x) = x) →
      (∀ x, p (C x) = p x) →
      (∀ x, J (C x) = -J x) →
      ∑ x : Fin N, p x * J x = 0) ∧
    ((∀ x : Fin 4, cSwap4 (cSwap4 x) = x) ∧
     (∀ x : Fin 4, jOdd4 (cSwap4 x) = -jOdd4 x) ∧
     (∀ x : Fin 4, 0 < pChiral4 x) ∧
     (∑ x : Fin 4, pChiral4 x = 1) ∧
     (∀ x y : Fin 4, 0 ≤ tChiral4 x y) ∧
     (∀ x : Fin 4, ∑ y : Fin 4, tChiral4 x y = 1) ∧
     (∀ y : Fin 4, ∑ x : Fin 4, pChiral4 x * tChiral4 x y = pChiral4 y) ∧
     (pChiral4 1 * tChiral4 1 2 ≠ pChiral4 2 * tChiral4 2 1) ∧
     (∑ x : Fin 4, pChiral4 x * jOdd4 x = 3 / 4) ∧
     (0 < ∑ x : Fin 4, pChiral4 x * jOdd4 x) ∧
     (∀ x y : Fin 4, 0 ≤ tChiral4Conj x y) ∧
     (∀ x : Fin 4, ∑ y : Fin 4, tChiral4Conj x y = 1) ∧
     (∀ y : Fin 4, ∑ x : Fin 4, pChiral4 (cSwap4 x) * tChiral4Conj x y = pChiral4 (cSwap4 y)) ∧
     (∑ x : Fin 4, pChiral4 (cSwap4 x) * jOdd4 x = -(3 / 4))) := by
  have hInv4 : ∀ x : Fin 4, cSwap4 (cSwap4 x) = x := fin4_cases rfl rfl rfl rfl
  let eC4 : Equiv.Perm (Fin 4) :=
    { toFun := cSwap4
      invFun := cSwap4
      left_inv := hInv4
      right_inv := hInv4 }
  have hNonneg4 : ∀ x y : Fin 4, 0 ≤ tChiral4 x y := by
    intro x y
    unfold tChiral4
    split_ifs <;> norm_num
  have hRow4 : ∀ x : Fin 4, ∑ y : Fin 4, tChiral4 x y = 1 := by
    refine fin4_cases ?_ ?_ ?_ ?_
    · rw [Fin.sum_univ_four]; change (0 : ℚ) + 7 / 8 + 1 / 8 + 0 = 1; norm_num
    · rw [Fin.sum_univ_four]; change (7 / 8 : ℚ) + 0 + 1 / 8 + 0 = 1; norm_num
    · rw [Fin.sum_univ_four]; change (7 / 8 : ℚ) + 0 + 0 + 1 / 8 = 1; norm_num
    · rw [Fin.sum_univ_four]; change (7 / 8 : ℚ) + 0 + 1 / 8 + 0 = 1; norm_num
  have hStat4 : ∀ y : Fin 4, ∑ x : Fin 4, pChiral4 x * tChiral4 x y = pChiral4 y := by
    refine fin4_cases ?_ ?_ ?_ ?_
    · rw [Fin.sum_univ_four]
      change (7 / 15 : ℚ) * 0 + 49 / 120 * (7 / 8) + 1 / 9 * (7 / 8) + 1 / 72 * (7 / 8) = 7 / 15
      norm_num
    · rw [Fin.sum_univ_four]
      change (7 / 15 : ℚ) * (7 / 8) + 49 / 120 * 0 + 1 / 9 * 0 + 1 / 72 * 0 = 49 / 120
      norm_num
    · rw [Fin.sum_univ_four]
      change (7 / 15 : ℚ) * (1 / 8) + 49 / 120 * (1 / 8) + 1 / 9 * 0 + 1 / 72 * (1 / 8) = 1 / 9
      norm_num
    · rw [Fin.sum_univ_four]
      change (7 / 15 : ℚ) * 0 + 49 / 120 * 0 + 1 / 9 * (1 / 8) + 1 / 72 * 0 = 1 / 72
      norm_num
  refine ⟨?_, ⟨hInv4, ?_, ?_, ?_, hNonneg4, hRow4, hStat4, ?_, ?_, ?_,
    fun x y => hNonneg4 (cSwap4 x) (cSwap4 y), ?_, ?_, ?_⟩⟩
  · intro N C p J hInv hSym hOdd
    let eC : Equiv.Perm (Fin N) :=
      { toFun := C
        invFun := C
        left_inv := hInv
        right_inv := hInv }
    have hFlip : (∑ x : Fin N, p x * J x) = -(∑ x : Fin N, p x * J x) := by
      calc ∑ x : Fin N, p x * J x
          = ∑ x : Fin N, p (eC x) * J (eC x) := (Equiv.sum_comp eC (fun x => p x * J x)).symm
        _ = ∑ x : Fin N, -(p x * J x) := by
              refine Finset.sum_congr rfl fun x _ => ?_
              change p (C x) * J (C x) = -(p x * J x)
              rw [hSym x, hOdd x]
              ring
        _ = -(∑ x : Fin N, p x * J x) := Finset.sum_neg_distrib (f := fun x => p x * J x)
    linarith
  · refine fin4_cases ?_ ?_ ?_ ?_
    · change (-1 : ℚ) = -(1); norm_num
    · change (-1 : ℚ) = -(1); norm_num
    · change (1 : ℚ) = -(-1); norm_num
    · change (1 : ℚ) = -(-1); norm_num
  · intro x
    unfold pChiral4
    split_ifs <;> norm_num
  · rw [Fin.sum_univ_four]
    change (7 / 15 : ℚ) + 49 / 120 + 1 / 9 + 1 / 72 = 1
    norm_num
  · change (49 / 120 : ℚ) * (1 / 8) ≠ 1 / 9 * 0
    norm_num
  · rw [Fin.sum_univ_four]
    change (7 / 15 : ℚ) * 1 + 49 / 120 * 1 + 1 / 9 * (-1) + 1 / 72 * (-1) = 3 / 4
    norm_num
  · rw [Fin.sum_univ_four]
    change (0 : ℚ) < (7 / 15 : ℚ) * 1 + 49 / 120 * 1 + 1 / 9 * (-1) + 1 / 72 * (-1)
    norm_num
  · intro x
    exact (Equiv.sum_comp eC4 (fun y => tChiral4 (cSwap4 x) y)).trans (hRow4 (cSwap4 x))
  · intro y
    exact (Equiv.sum_comp eC4 (fun x => pChiral4 x * tChiral4 x (cSwap4 y))).trans (hStat4 (cSwap4 y))
  · rw [Fin.sum_univ_four]
    change (1 / 9 : ℚ) * 1 + 1 / 72 * 1 + 7 / 15 * (-1) + 49 / 120 * (-1) = -(3 / 4)
    norm_num


/-! ## Section 4: Non-Amenable `{3,4,3,4}` Boundary Dominance & Finite Markov Detailed Balance -/

private theorem cuspBallCapacity_pos (D : Nat) :
    0 < Vibe.Compute.Associative3434.cuspBallCapacity D := by
  cases D with
  | zero =>
    unfold Vibe.Compute.Associative3434.cuspBallCapacity
    rw [thm_cusp_growth_ge_18.1]
    decide
  | succ k =>
    have hShellPos : 0 < cuspShell (k + 1) := cuspShell_pos (k + 1)
    change 0 < Vibe.Compute.Associative3434.cuspBallCapacity k + cuspShell (k + 1)
    omega

private theorem nonamenable_boundary_nat :
    ∀ D : Nat, 17 * Vibe.Compute.Associative3434.cuspBallCapacity D < 18 * cuspShell D := by
  intro D
  induction D with
  | zero =>
    unfold Vibe.Compute.Associative3434.cuspBallCapacity
    rw [thm_cusp_growth_ge_18.1]
    decide
  | succ k ih =>
    have hStep : 18 * cuspShell k ≤ cuspShell (k + 1) := thm_cusp_growth_ge_18.2 k
    change 17 * (Vibe.Compute.Associative3434.cuspBallCapacity k + cuspShell (k + 1)) <
      18 * cuspShell (k + 1)
    omega

/-- Headline Theorem 4 (Non-Amenable `{3,4,3,4}` Boundary Dominance & Finite Markov Detailed Balance):
    Bridged unconditionally to `Vibe.CuspGrowth` and `Vibe.Compute.Associative3434.cuspBallCapacity`:
    1. Exact integer non-amenable boundary dominance `17 * cuspBallCapacity D < 18 * cuspShell D`
       for every depth `D : Nat`.
    2. Exact cusp shell-to-capacity ratio `cuspShell D / cuspBallCapacity D > 17 / 18` for all
       `D : Nat` (in particular for all `D ≥ 1` where the outer shell is proper), plus the exact
       spherical `B_3` ball witness
       `17 * (ballShell 0 + ballShell 1 + ballShell 2 + ballShell 3) < 18 * ballShell 3`
       (`|∂B_3| / |B_3| = 8376 / 8857 > 17 / 18`).
    3. General finite Markov detailed-balance algebra on any finite state space `Fin M` (`M ≥ 1`):
       positive weights `w i > 0` and any nonnegative row-stochastic matrix `P` (`0 ≤ P i j`,
       `∑_j P i j = 1`) satisfying `w i * P i j = w j * P j i` yield positive partition function
       `Z > 0`, normalized stationary Gibbs distribution `π i = w i / Z`, exact transition-rate
       ratio `P i j / P j i = w j / w i`, and zero equilibrium edge current (a general finite
       Markov identity, not a derivation of thermalization from bare `U`). -/
theorem thm_mbp_nonamenable_boundary_dominance :
    (∀ D : Nat, 17 * Vibe.Compute.Associative3434.cuspBallCapacity D < 18 * cuspShell D) ∧
    (∀ D : Nat,
      (17 : ℚ) / 18 <
        (cuspShell D : ℚ) / (Vibe.Compute.Associative3434.cuspBallCapacity D : ℚ)) ∧
    (ballShell 0 + ballShell 1 + ballShell 2 + ballShell 3 = 8857 ∧
     ballShell 3 = 8376 ∧
     17 * (ballShell 0 + ballShell 1 + ballShell 2 + ballShell 3) < 18 * ballShell 3) ∧
    (∀ {M : Nat} (_hM : 1 ≤ M) (w : Fin M → ℚ) (P : Fin M → Fin M → ℚ),
      (∀ i, 0 < w i) →
      (∀ i j, 0 ≤ P i j) →
      (∀ i, ∑ j : Fin M, P i j = 1) →
      (∀ i j, w i * P i j = w j * P j i) →
      (0 < ∑ i : Fin M, w i) ∧
      (∑ i : Fin M, w i / (∑ k : Fin M, w k) = 1) ∧
      (∀ j : Fin M,
        ∑ i : Fin M, (w i / (∑ k : Fin M, w k)) * P i j = w j / (∑ k : Fin M, w k)) ∧
      (∀ i j : Fin M, P j i ≠ 0 → P i j / P j i = w j / w i) ∧
      (∀ i j : Fin M,
        (w i / (∑ k : Fin M, w k)) * P i j - (w j / (∑ k : Fin M, w k)) * P j i = 0)) := by
  refine ⟨nonamenable_boundary_nat, ?_, ?_, ?_⟩
  · intro D
    have hNat := nonamenable_boundary_nat D
    have hBallPos : (0 : ℚ) < (Vibe.Compute.Associative3434.cuspBallCapacity D : ℚ) := by
      exact_mod_cast cuspBallCapacity_pos D
    have hNatQ : (17 : ℚ) * (Vibe.Compute.Associative3434.cuspBallCapacity D : ℚ) <
        (18 : ℚ) * (cuspShell D : ℚ) := by exact_mod_cast hNat
    rw [div_lt_div_iff₀ (by norm_num : (0 : ℚ) < 18) hBallPos]
    linarith
  · obtain ⟨h0, h1, h2, h3, _⟩ := thm_foata_exact_initial_values.1
    rw [h0, h1, h2, h3]
    decide
  · intro M hM w P hw _hPnonneg hRow hDB
    have h0 : 0 < M := by omega
    have hZpos : 0 < ∑ i : Fin M, w i :=
      lt_of_lt_of_le (hw ⟨0, h0⟩)
        (Finset.single_le_sum (fun i _ => le_of_lt (hw i)) (Finset.mem_univ (⟨0, h0⟩ : Fin M)))
    have hZne : (∑ k : Fin M, w k) ≠ 0 := ne_of_gt hZpos
    refine ⟨hZpos, ?_, ?_, ?_, ?_⟩
    · calc ∑ i : Fin M, w i / (∑ k : Fin M, w k)
          = ∑ i : Fin M, w i * (∑ k : Fin M, w k)⁻¹ := by simp_rw [div_eq_mul_inv]
        _ = (∑ i : Fin M, w i) * (∑ k : Fin M, w k)⁻¹ := (Finset.sum_mul _ _ _).symm
        _ = 1 := mul_inv_cancel₀ hZne
    · intro j
      calc ∑ i : Fin M, (w i / (∑ k : Fin M, w k)) * P i j
          = ∑ i : Fin M, (w i * P i j) * (∑ k : Fin M, w k)⁻¹ := by
              refine Finset.sum_congr rfl fun i _ => ?_
              rw [div_eq_mul_inv]; ring
        _ = (∑ i : Fin M, w i * P i j) * (∑ k : Fin M, w k)⁻¹ := (Finset.sum_mul _ _ _).symm
        _ = (∑ i : Fin M, w j * P j i) * (∑ k : Fin M, w k)⁻¹ := by
              rw [Finset.sum_congr rfl fun i _ => hDB i j]
        _ = (w j * ∑ i : Fin M, P j i) * (∑ k : Fin M, w k)⁻¹ := by
              rw [← Finset.mul_sum]
        _ = (w j * 1) * (∑ k : Fin M, w k)⁻¹ := by rw [hRow j]
        _ = w j / (∑ k : Fin M, w k) := by rw [mul_one, ← div_eq_mul_inv]
    · intro i j hPji
      have hwi : w i ≠ 0 := ne_of_gt (hw i)
      rw [div_eq_div_iff hPji hwi, mul_comm, hDB i j]
    · intro i j
      have h := hDB i j
      rw [div_eq_mul_inv, div_eq_mul_inv]
      calc w i * (∑ k : Fin M, w k)⁻¹ * P i j - w j * (∑ k : Fin M, w k)⁻¹ * P j i
          = (w i * P i j - w j * P j i) * (∑ k : Fin M, w k)⁻¹ := by ring
        _ = 0 := by rw [h]; ring


/-! ## Section 5: Abstract Constant-Rate Discrete Error-Budget Viability Threshold Lemma -/

/-- Abstract constant-rate discrete error-budget recursion on `Nat`:
    `e_{t+1} = max(0, e_t + d - u)` (exact truncated subtraction on `Nat`). -/
def microErrorBudget (e0 dEnv uRepair : Nat) : Nat → Nat
  | 0 => e0
  | t + 1 => microErrorBudget e0 dEnv uRepair t + dEnv - uRepair

private theorem microErrorBudget_le_init (e0 dEnv uRepair : Nat) (hRep : dEnv ≤ uRepair) :
    ∀ t : Nat, microErrorBudget e0 dEnv uRepair t ≤ e0 := by
  intro t
  induction t with
  | zero => exact Nat.le_refl e0
  | succ k ih =>
    change microErrorBudget e0 dEnv uRepair k + dEnv - uRepair ≤ e0
    omega

private theorem microErrorBudget_exact_growth (e0 dEnv uRepair : Nat) (hDef : uRepair < dEnv) :
    ∀ t : Nat, microErrorBudget e0 dEnv uRepair t = e0 + t * (dEnv - uRepair) := by
  intro t
  induction t with
  | zero => simp [microErrorBudget]
  | succ k ih =>
    change microErrorBudget e0 dEnv uRepair k + dEnv - uRepair = e0 + (k + 1) * (dEnv - uRepair)
    rw [ih, Nat.add_mul, Nat.one_mul]
    omega

private theorem microErrorBudget_drain_bound (e0 dEnv uRepair : Nat) (hSpare : dEnv < uRepair) :
    ∀ t : Nat, microErrorBudget e0 dEnv uRepair t ≤ e0 - t * (uRepair - dEnv) := by
  intro t
  induction t with
  | zero => simp [microErrorBudget]
  | succ k ih =>
    change microErrorBudget e0 dEnv uRepair k + dEnv - uRepair ≤ e0 - (k + 1) * (uRepair - dEnv)
    rw [Nat.add_mul, Nat.one_mul]
    omega

/-- Headline Theorem 5 (Abstract Constant-Rate Discrete Error-Budget Viability Threshold Lemma):
    Scope: pure abstract constant-rate discrete recursion `e_{t+1} = max(0, e_t + d - u)` on `Nat`
    (independent of microscopic `{3,4,3,4}` geometry):
    1. Exact perpetual viability biconditional (for any `e0 ≤ E_max`):
       `(∀ t, e_t ≤ E_max) ↔ d ≤ u`.
    2. Exact finite-time collapse when `u < d`: closed-form linear drift
       `e_t = e0 + t * (d - u)` breaches any ceiling `E_max` by `T = E_max + 1`.
    3. Exact finite-time error clearance when `d < u`: `e_t ≤ e0 - t * (u - d)`
       and `e_{e0} = 0`. -/
theorem thm_mbp_hierarchical_macro_micro_viability (e0 dEnv uRepair E_max : Nat) :
    (e0 ≤ E_max →
      ((∀ t : Nat, microErrorBudget e0 dEnv uRepair t ≤ E_max) ↔ dEnv ≤ uRepair)) ∧
    (uRepair < dEnv →
      (∀ t : Nat, microErrorBudget e0 dEnv uRepair t = e0 + t * (dEnv - uRepair)) ∧
      E_max < microErrorBudget e0 dEnv uRepair (E_max + 1)) ∧
    (dEnv < uRepair →
      (∀ t : Nat, microErrorBudget e0 dEnv uRepair t ≤ e0 - t * (uRepair - dEnv)) ∧
      microErrorBudget e0 dEnv uRepair e0 = 0) := by
  have hFail : uRepair < dEnv →
      (∀ t : Nat, microErrorBudget e0 dEnv uRepair t = e0 + t * (dEnv - uRepair)) ∧
      E_max < microErrorBudget e0 dEnv uRepair (E_max + 1) := by
    intro hDef
    have hEq := microErrorBudget_exact_growth e0 dEnv uRepair hDef
    refine ⟨hEq, ?_⟩
    rw [hEq (E_max + 1)]
    have hGe1 : 1 ≤ dEnv - uRepair := by omega
    have hMul : (E_max + 1) * 1 ≤ (E_max + 1) * (dEnv - uRepair) :=
      Nat.mul_le_mul_left (E_max + 1) hGe1
    omega
  refine ⟨?_, hFail, ?_⟩
  · intro he0
    constructor
    · intro hAll
      by_contra hNotLe
      have hDef : uRepair < dEnv := by omega
      have hBreach := (hFail hDef).2
      have hBound := hAll (E_max + 1)
      omega
    · intro hRep t
      exact Nat.le_trans (microErrorBudget_le_init e0 dEnv uRepair hRep t) he0
  · intro hSpare
    have hDrain := microErrorBudget_drain_bound e0 dEnv uRepair hSpare
    refine ⟨hDrain, ?_⟩
    have hAt := hDrain e0
    have hGe1 : 1 ≤ uRepair - dEnv := by omega
    have hMul : e0 * 1 ≤ e0 * (uRepair - dEnv) := Nat.mul_le_mul_left e0 hGe1
    omega


/-! ## Section 6: Exact All-Time Multi-Body Conservation & Causal Light-Cone on `{3,4,3,4}` -/

/-- Single-slot particle occupation indicator (`0` if empty, `1` if occupied by any sign and role). -/
def slotOcc9 : SlotState9 → Int
  | .empty => 0
  | .occ _ _ => 1

/-- Total particle occupation count on a single 24-slot 9-role dock. -/
def fullDock9Occ (d : FullDock9) : Int :=
  fockSumInt (List.finRange 24) (fun a => slotOcc9 (d a))

/-- Total particle occupation number `N_occ` on a finite-excitation 9-role honeycomb configuration. -/
def totalOcc9 (c : HoneycombConfig9) : Int :=
  sumActiveDock9 fullDock9Occ c

private theorem mbp_fockSumInt_add {α : Type} (xs : List α) (f g : α → Int) :
    fockSumInt xs (fun x => f x + g x) = fockSumInt xs f + fockSumInt xs g := by
  induction xs with
  | nil => rfl
  | cons x rest ih => simp only [fockSumInt, ih]; omega

private theorem mbp_fockSumInt_swap {α β : Type} (xs : List α) (ys : List β) (f : α → β → Int) :
    fockSumInt xs (fun x => fockSumInt ys (fun y => f x y)) =
      fockSumInt ys (fun y => fockSumInt xs (fun x => f x y)) := by
  induction xs with
  | nil => exact (fockSumInt_zero_of_all_zero ys (fun _ => 0) (fun _ _ => rfl)).symm
  | cons x rest ih => simp only [fockSumInt, ih, ← mbp_fockSumInt_add]

private theorem mbp_fockSumInt_nonneg {α : Type} (xs : List α) (f : α → Int)
    (h : ∀ x, x ∈ xs → 0 ≤ f x) : 0 ≤ fockSumInt xs f := by
  induction xs with
  | nil => exact Int.le_refl 0
  | cons x rest ih =>
    simp only [fockSumInt]
    have hx := h x (List.Mem.head rest)
    have hr := ih (fun y hy => h y (List.Mem.tail x hy))
    omega

private theorem mbp_fockSumInt_bijection {α : Type} [DecidableEq α] (u : List α)
    (g gInv : α → α) (f : α → Int)
    (hInv1 : ∀ x : α, gInv (g x) = x) (hInv2 : ∀ x : α, g (gInv x) = x)
    (hnd : IsNodup u) (hCl : ∀ x : α, x ∈ u → g x ∈ u) (hClInv : ∀ x : α, x ∈ u → gInv x ∈ u) :
    fockSumInt u (fun x => f (g x)) = fockSumInt u f := by
  rw [← fockSumInt_map u g f]
  have hMapNd : IsNodup (u.map g) :=
    isNodup_map_inj g (fun x y h => by have := congrArg gInv h; rw [hInv1, hInv1] at this; exact this) hnd
  refine fockSumInt_subset_eq (u.map g) u f hMapNd hnd ?_ ?_
  · intro x hx
    obtain ⟨y, hy, hgy⟩ := List.mem_map.mp hx
    rw [← hgy]
    exact hCl y hy
  · intro x hx hxnot
    exact absurd (List.mem_map.mpr ⟨gInv x, hClInv x hx, hInv2 x⟩) hxnot

private theorem slotOcc9_eq_sum_species (x : SlotState9) :
    slotOcc9 x =
      fockSumInt (List.finRange 9) (fun r => x.speciesInd .pos r + x.speciesInd .neg r) := by
  cases x with
  | empty => decide
  | occ s r =>
    cases s with
    | pos =>
      exact (by decide : ∀ k : Fin 9,
        slotOcc9 (.occ .pos k) =
          fockSumInt (List.finRange 9)
            (fun r' => (SlotState9.occ .pos k).speciesInd .pos r' +
                       (SlotState9.occ .pos k).speciesInd .neg r')) r
    | neg =>
      exact (by decide : ∀ k : Fin 9,
        slotOcc9 (.occ .neg k) =
          fockSumInt (List.finRange 9)
            (fun r' => (SlotState9.occ .neg k).speciesInd .pos r' +
                       (SlotState9.occ .neg k).speciesInd .neg r')) r

private theorem fullDock9Occ_eq_sum_species (d : FullDock9) :
    fullDock9Occ d =
      fockSumInt (List.finRange 9)
        (fun r => fullDock9SpeciesCount .pos r d + fullDock9SpeciesCount .neg r d) := by
  unfold fullDock9Occ fullDock9SpeciesCount
  calc fockSumInt (List.finRange 24) (fun a => slotOcc9 (d a))
      = fockSumInt (List.finRange 24)
          (fun a => fockSumInt (List.finRange 9)
            (fun r => (d a).speciesInd .pos r + (d a).speciesInd .neg r)) :=
        fockSumInt_congr _ _ _ (fun a _ => slotOcc9_eq_sum_species (d a))
    _ = fockSumInt (List.finRange 9)
          (fun r => fockSumInt (List.finRange 24)
            (fun a => (d a).speciesInd .pos r + (d a).speciesInd .neg r)) :=
        mbp_fockSumInt_swap _ _ _
    _ = fockSumInt (List.finRange 9)
          (fun r => fockSumInt (List.finRange 24) (fun a => (d a).speciesInd .pos r) +
                    fockSumInt (List.finRange 24) (fun a => (d a).speciesInd .neg r)) :=
        fockSumInt_congr _ _ _ (fun r _ => mbp_fockSumInt_add _ _ _)

private theorem totalOcc9_eq_sum_species (c : HoneycombConfig9) :
    totalOcc9 c =
      fockSumInt (List.finRange 9) (fun r => speciesCount9 .pos r c + speciesCount9 .neg r c) := by
  unfold totalOcc9 speciesCount9 sumActiveDock9
  calc fockSumInt c.activeDocks (fun g => fullDock9Occ (c.lookup g))
      = fockSumInt c.activeDocks
          (fun g => fockSumInt (List.finRange 9)
            (fun r => fullDock9SpeciesCount .pos r (c.lookup g) +
                      fullDock9SpeciesCount .neg r (c.lookup g))) :=
        fockSumInt_congr _ _ _ (fun g _ => fullDock9Occ_eq_sum_species (c.lookup g))
    _ = fockSumInt (List.finRange 9)
          (fun r => fockSumInt c.activeDocks
            (fun g => fullDock9SpeciesCount .pos r (c.lookup g) +
                      fullDock9SpeciesCount .neg r (c.lookup g))) :=
        mbp_fockSumInt_swap _ _ _
    _ = fockSumInt (List.finRange 9)
          (fun r => fockSumInt c.activeDocks (fun g => fullDock9SpeciesCount .pos r (c.lookup g)) +
                    fockSumInt c.activeDocks (fun g => fullDock9SpeciesCount .neg r (c.lookup g))) :=
        fockSumInt_congr _ _ _ (fun r _ => mbp_fockSumInt_add _ _ _)

private theorem totalOcc9_nonneg (c : HoneycombConfig9) : 0 ≤ totalOcc9 c := by
  unfold totalOcc9 sumActiveDock9 fullDock9Occ
  refine mbp_fockSumInt_nonneg _ _ fun g _ => ?_
  refine mbp_fockSumInt_nonneg _ _ fun a _ => ?_
  cases c.lookup g a <;> simp [slotOcc9]

private theorem mbp_stream9_slotSum_eq (w : SlotState9 → Int) (hw0 : w .empty = 0)
    (c : HoneycombConfig9) (a : Fin 24) :
    fockSumInt (streamConfig9 c).activeDocks (fun g => w ((streamConfig9 c).lookup g a)) =
      fockSumInt c.activeDocks (fun g => w (c.lookup g a)) := by
  let shifted := c.activeDocks.map (fun g => mat5Mul g (transport a))
  have hShNd : IsNodup shifted :=
    isNodup_map_inj (fun g => mat5Mul g (transport a))
      (fun x y hxy => by
        have := congrArg (fun m => mat5Mul m (transport (oppSlot a))) hxy
        rw [fb_mat5Mul_assoc, fb_mat5Mul_assoc, transport_inv_right a, fb_mat5Mul_id_right,
            fb_mat5Mul_id_right] at this
        exact this)
      (activeDocks9_nodup c)
  have hSup : fockSumInt (streamConfig9 c).activeDocks (fun g => w ((streamConfig9 c).lookup g a)) =
      fockSumInt shifted (fun g => w ((streamConfig9 c).lookup g a)) := by
    let u := nodupUnion (streamConfig9 c).activeDocks shifted
    have hu := isNodup_nodupUnion (activeDocks9_nodup (streamConfig9 c)) shifted
    rw [fockSumInt_subset_eq _ u _ (activeDocks9_nodup _) hu
          (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inl hx)) (fun g _ hg => by
            have h0 : (streamConfig9 c).lookup g = v1FullDock9 :=
              if h : (streamConfig9 c).lookup g = v1FullDock9 then h
              else absurd ((mem_activeDocks9_iff _ g).mpr h) hg
            rw [h0]; exact hw0),
        fockSumInt_subset_eq shifted u _ hShNd hu
          (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inr hx)) (fun g _ hg => by
            rw [lookup_streamConfig9]
            have h0 : c.lookup (mat5Mul g (transport (oppSlot a))) = v1FullDock9 := by
              if h : c.lookup (mat5Mul g (transport (oppSlot a))) = v1FullDock9 then exact h
              else
                have hBack : mat5Mul (mat5Mul g (transport (oppSlot a))) (transport a) = g := by
                  rw [fb_mat5Mul_assoc, transport_inv_left a, fb_mat5Mul_id_right]
                exact absurd (List.mem_map.mpr ⟨_, (mem_activeDocks9_iff c _).mpr h, hBack⟩) hg
            rw [h0]; exact hw0)]
  rw [hSup, fockSumInt_map]
  exact fockSumInt_congr _ _ _ fun g _ => by
    rw [lookup_streamConfig9, fb_mat5Mul_assoc, transport_inv_right a, fb_mat5Mul_id_right]

private theorem speciesCount9_stream (s : Sign) (r : Fin 9) (c : HoneycombConfig9) :
    speciesCount9 s r (streamConfig9 c) = speciesCount9 s r c := by
  unfold speciesCount9 sumActiveDock9 fullDock9SpeciesCount
  rw [mbp_fockSumInt_swap (streamConfig9 c).activeDocks, mbp_fockSumInt_swap c.activeDocks]
  exact fockSumInt_congr _ _ _ fun a _ => mbp_stream9_slotSum_eq (SlotState9.speciesInd s r) rfl c a

private theorem fullDock9SpeciesCount_rev (s : Sign) (r : Fin 9) (d : FullDock9) :
    fullDock9SpeciesCount s r (revFullDock9 d) = fullDock9SpeciesCount s r d := by
  unfold fullDock9SpeciesCount revFullDock9
  exact mbp_fockSumInt_bijection (List.finRange 24) oppSlot oppSlot
    (fun a => (d a).speciesInd s r)
    (fun a => (thm_24_facets_geometry.2.1 a).1)
    (fun a => (thm_24_facets_geometry.2.1 a).1)
    finRange24_nodup
    (fun a _ => mem_finRange24 (oppSlot a))
    (fun a _ => mem_finRange24 (oppSlot a))

private theorem speciesCount9_rev (s : Sign) (r : Fin 9) (c : HoneycombConfig9) :
    speciesCount9 s r (revConfig9 c) = speciesCount9 s r c := by
  unfold speciesCount9 sumActiveDock9
  have hf0 : fullDock9SpeciesCount s r v1FullDock9 = 0 :=
    fockSumInt_zero_of_all_zero _ _ (fun _ _ => rfl)
  let u := nodupUnion (revConfig9 c).activeDocks c.activeDocks
  have hu : IsNodup u := isNodup_nodupUnion (activeDocks9_nodup (revConfig9 c)) c.activeDocks
  rw [fockSumInt_subset_eq (revConfig9 c).activeDocks u _ (activeDocks9_nodup _) hu
        (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inl hx))
        (fun g _ hg => by
          have h0 : (revConfig9 c).lookup g = v1FullDock9 :=
            if h : (revConfig9 c).lookup g = v1FullDock9 then h
            else absurd ((mem_activeDocks9_iff _ g).mpr h) hg
          rw [h0, hf0]),
      fockSumInt_subset_eq c.activeDocks u _ (activeDocks9_nodup c) hu
        (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inr hx))
        (fun g _ hg => by
          have h0 : c.lookup g = v1FullDock9 :=
            if h : c.lookup g = v1FullDock9 then h
            else absurd ((mem_activeDocks9_iff c g).mpr h) hg
          rw [h0, hf0])]
  exact fockSumInt_congr u _ _ fun g _ => by
    rw [lookup_revConfig9, fullDock9SpeciesCount_rev]

private theorem nloc_conj_zero : NinthLoc6.conj NinthLoc6.zero = NinthLoc6.zero :=
  Quot.sound (by decide)

private theorem fockT9_preserves_species (s : Sign) (r : Fin 9) (n : Int)
    (φ : FockVec NinthLoc6 HoneycombConfig9) (hφ : InObsSector9 (speciesCount9 s r) n φ) :
    InObsSector9 (speciesCount9 s r) n (fockT9 φ) := by
  intro c hc
  unfold fockT9 fockTau9
  change NinthLoc6.conj (φ (revConfig9 (streamConfigInv9 c))) = NinthLoc6.zero
  have hS : speciesCount9 s r (streamConfigInv9 c) = speciesCount9 s r c := by
    have h := speciesCount9_stream s r (streamConfigInv9 c)
    rw [(config9_symmetries c).2.1] at h
    exact h.symm
  have hEq : speciesCount9 s r (revConfig9 (streamConfigInv9 c)) = speciesCount9 s r c := by
    rw [speciesCount9_rev, hS]
  have hNe : speciesCount9 s r (revConfig9 (streamConfigInv9 c)) ≠ n := by
    rw [hEq]
    exact hc
  rw [hφ _ hNe, nloc_conj_zero]

private theorem fockT9_iter_beat9 (χ : ChiralInvariant9) (t : Nat)
    (φ : FockVec NinthLoc6 HoneycombConfig9) :
    fockT9 (iter (fockBeat9 χ) t (fockT9 φ)) = iter (fockBeat9Dag χ) t φ := by
  have hT2 := (thm_fock9_lieb_robinson_and_tcpt χ).2.1
  have hTBeat := (thm_fock9_lieb_robinson_and_tcpt χ).2.2.1
  induction t with
  | zero => exact hT2 φ
  | succ k ih =>
    simp only [iter]
    calc fockT9 (fockBeat9 χ (iter (fockBeat9 χ) k (fockT9 φ)))
        = fockT9 (fockBeat9 χ (fockT9 (fockT9 (iter (fockBeat9 χ) k (fockT9 φ))))) := by
            rw [hT2]
      _ = fockBeat9Dag χ (fockT9 (iter (fockBeat9 χ) k (fockT9 φ))) := hTBeat _
      _ = fockBeat9Dag χ (iter (fockBeat9Dag χ) k φ) := by rw [ih]

private theorem iter_beat9Dag_preservesSupp (χ : ChiralInvariant9) (t : Nat)
    (φ : FockVec NinthLoc6 HoneycombConfig9) (s : List HoneycombConfig9) (hs : SuppIn s φ) :
    ∃ s' : List HoneycombConfig9, SuppIn s' (iter (fockBeat9Dag χ) t φ) := by
  induction t with
  | zero => exact ⟨s, hs⟩
  | succ k ih =>
    obtain ⟨sk, hsk⟩ := ih
    exact (fockBeat9Unit χ).preservesDagSupp (iter (fockBeat9Dag χ) k φ) sk hsk

private theorem ket9_suppIn (c : HoneycombConfig9) :
    SuppIn [c] (ket (R := NinthLoc6) c) := by
  refine ⟨IsNodup.cons (by simp) IsNodup.nil, fun x hx => ?_⟩
  have hne : x ≠ c := fun h => hx (by rw [h]; exact List.Mem.head [])
  unfold ket
  simp [hne]

private theorem innerOn_ket_singleton (c : HoneycombConfig9)
    (φ : FockVec NinthLoc6 HoneycombConfig9) :
    innerOn [c] (ket (R := NinthLoc6) c) φ = φ c := by
  unfold innerOn sumList ket
  change NinthLoc6.add
    (NinthLoc6.mul (NinthLoc6.conj (if c = c then NinthLoc6.one else NinthLoc6.zero)) (φ c))
    NinthLoc6.zero = φ c
  simp [NinthLoc6.conj_one, NinthLoc6.one_mul, NinthLoc6.add_zero]

private theorem exists_diff_species_of_ne (x c : HoneycombConfig9)
    (hne : totalOcc9 x ≠ totalOcc9 c) :
    ∃ s : Sign, ∃ r : Fin 9, speciesCount9 s r x ≠ speciesCount9 s r c := by
  by_contra hAll
  apply hne
  rw [totalOcc9_eq_sum_species x, totalOcc9_eq_sum_species c]
  refine fockSumInt_congr (List.finRange 9) _ _ fun r _ => ?_
  have hPos : speciesCount9 .pos r x = speciesCount9 .pos r c := by
    by_contra hp; exact hAll ⟨.pos, r, hp⟩
  have hNeg : speciesCount9 .neg r x = speciesCount9 .neg r c := by
    by_contra hn; exact hAll ⟨.neg, r, hn⟩
  rw [hPos, hNeg]

private theorem fockBeat9_preserves_totalOcc9 (χ : ChiralInvariant9)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) (s : List HoneycombConfig9) (n : Int)
    (hSupp : SuppIn s ψ) (hN : InObsSector9 totalOcc9 n ψ) (t : Nat) :
    InObsSector9 totalOcc9 n (iter (fockBeat9 χ) t ψ) := by
  intro c hc
  let φ₀ : FockVec NinthLoc6 HoneycombConfig9 := iter (fockBeat9Dag χ) t (ket (R := NinthLoc6) c)
  have hU := (thm_fock9_beat_unitary_all_time χ).2.2.2.1 t
  have hRight : iter (fockBeat9 χ) t φ₀ = ket (R := NinthLoc6) c := hU.2.1 (ket (R := NinthLoc6) c)
  obtain ⟨s0, hs0⟩ := iter_beat9Dag_preservesSupp χ t (ket (R := NinthLoc6) c) [c] (ket9_suppIn c)
  obtain ⟨st, hst⟩ := hU.2.2.1 ψ s hSupp
  let sIn := nodupUnion s0 s
  have hsIn0 : SuppIn sIn φ₀ :=
    ⟨isNodup_nodupUnion hs0.1 s,
     fun x hx => hs0.2 x (fun hm => hx ((mem_nodupUnion s0 s x).mpr (Or.inl hm)))⟩
  have hsInψ : SuppIn sIn ψ :=
    ⟨isNodup_nodupUnion hs0.1 s,
     fun x hx => hSupp.2 x (fun hm => hx ((mem_nodupUnion s0 s x).mpr (Or.inr hm)))⟩
  let sOut := nodupUnion [c] st
  have hsOutKet : SuppIn sOut (ket (R := NinthLoc6) c) :=
    ⟨isNodup_nodupUnion (ket9_suppIn c).1 st,
     fun x hx => (ket9_suppIn c).2 x (fun hm => hx ((mem_nodupUnion [c] st x).mpr (Or.inl hm)))⟩
  have hsOut0 : SuppIn sOut (iter (fockBeat9 χ) t φ₀) := by
    rw [hRight]
    exact hsOutKet
  have hsOutψ : SuppIn sOut (iter (fockBeat9 χ) t ψ) :=
    ⟨isNodup_nodupUnion (ket9_suppIn c).1 st,
     fun x hx => hst.2 x (fun hm => hx ((mem_nodupUnion [c] st x).mpr (Or.inr hm)))⟩
  have hInnerEq : (iter (fockBeat9 χ) t ψ) c = innerOn sIn φ₀ ψ := by
    calc (iter (fockBeat9 χ) t ψ) c
        = innerOn [c] (ket (R := NinthLoc6) c) (iter (fockBeat9 χ) t ψ) :=
            (innerOn_ket_singleton c _).symm
      _ = innerOn sOut (ket (R := NinthLoc6) c) (iter (fockBeat9 χ) t ψ) :=
            (thm_fock_inner_support_indep [c] sOut (ket (R := NinthLoc6) c) _
              (ket9_suppIn c) hsOutKet).1
      _ = innerOn sOut (iter (fockBeat9 χ) t φ₀) (iter (fockBeat9 χ) t ψ) := by
            rw [hRight]
      _ = innerOn sIn φ₀ ψ := (hU.2.2.2 φ₀ ψ sIn sOut hsIn0 hsInψ hsOut0 hsOutψ).1
  have hSpec0 : ∀ (sg : Sign) (r : Fin 9),
      InObsSector9 (speciesCount9 sg r) (speciesCount9 sg r c) φ₀ := by
    intro sg r
    have hKetSpec : InObsSector9 (speciesCount9 sg r) (speciesCount9 sg r c) (ket (R := NinthLoc6) c) := by
      intro x hx
      have hne : x ≠ c := fun h => hx (by rw [h])
      unfold ket
      simp [hne]
      rfl
    have hT1 := fockT9_preserves_species sg r (speciesCount9 sg r c) _ hKetSpec
    have hEvol := (thm_fock9_charge_and_role_conservation χ (fockT9 (ket (R := NinthLoc6) c))).2.1
      sg r (speciesCount9 sg r c) hT1 t
    have hT2 := fockT9_preserves_species sg r (speciesCount9 sg r c) _ hEvol
    rw [fockT9_iter_beat9 χ t (ket (R := NinthLoc6) c)] at hT2
    exact hT2
  rw [hInnerEq]
  unfold innerOn
  refine sumList_zero_of_all_zero sIn _ fun x _ => ?_
  by_cases hxN : totalOcc9 x = n
  · obtain ⟨sg, r, hDiff⟩ := exists_diff_species_of_ne x c (by omega)
    have hφx : φ₀ x = NinthLoc6.zero := hSpec0 sg r x hDiff
    rw [hφx]
    change NinthLoc6.mul (NinthLoc6.conj NinthLoc6.zero) (ψ x) = NinthLoc6.zero
    rw [nloc_conj_zero, NinthLoc6.mul_comm, NinthLoc6.mul_zero]
  · have hψx : ψ x = NinthLoc6.zero := hN x hxN
    rw [hψx]
    exact NinthLoc6.mul_zero _

/-- Headline Theorem 6 (Exact All-Time Multi-Body Conservation & Causal Ball Radius on `{3,4,3,4}`):
    Bridged directly to `Vibe.Fock.NineRoleState` (`thm_fock9_charge_and_role_conservation`,
    `thm_fock9_beat_unitary_all_time`, `thm_fock9_lieb_robinson_and_tcpt`), for ANY chiral
    invariant `χ : ChiralInvariant9` and ANY `n`-body wavefunction `ψ`:
    1. Total occupation decomposes identically as
       `totalOcc9 c = ∑_{r : Fin 9} (speciesCount9 .pos r c + speciesCount9 .neg r c)` and is `≥ 0`.
    2. Total electric charge `totalCharge9` is conserved for all `t : Nat`.
    3. Total particle occupation `totalOcc9` (`N_occ`) is conserved for all `t : Nat` across EVERY
       finite-support `n`-body quantum superposition (`SuppIn s ψ`), including arbitrary
       superpositions mixing all 18 `(sign, role)` species.
    4. All 18 per-`(sign, role)` species counts `speciesCount9 sg r` are conserved for all `t : Nat`.
    5. Exact 1-hop causal light-cone: support inside `{3,4,3,4}` Coxeter ball `B_{R₀}` remains
       strictly inside `B_{R₀ + t}` for every `t : Nat`. -/
theorem thm_mbp_multibody_conservation_on_3434 (χ : ChiralInvariant9)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (∀ c : HoneycombConfig9,
      totalOcc9 c =
        fockSumInt (List.finRange 9) (fun r => speciesCount9 .pos r c + speciesCount9 .neg r c) ∧
      0 ≤ totalOcc9 c) ∧
    (∀ q : Int, InObsSector9 totalCharge9 q ψ →
      ∀ t : Nat, InObsSector9 totalCharge9 q (iter (fockBeat9 χ) t ψ)) ∧
    (∀ (s : List HoneycombConfig9) (n : Int),
      SuppIn s ψ → InObsSector9 totalOcc9 n ψ →
      ∀ t : Nat, InObsSector9 totalOcc9 n (iter (fockBeat9 χ) t ψ)) ∧
    (∀ (sg : Sign) (r : Fin 9) (k : Int), InObsSector9 (speciesCount9 sg r) k ψ →
      ∀ t : Nat, InObsSector9 (speciesCount9 sg r) k (iter (fockBeat9 χ) t ψ)) ∧
    (∀ R₀ : Nat, QuantumInBall9 R₀ ψ →
      ∀ t : Nat, QuantumInBall9 (R₀ + t) (iter (fockBeat9 χ) t ψ)) :=
  ⟨fun c => ⟨totalOcc9_eq_sum_species c, totalOcc9_nonneg c⟩,
   (thm_fock9_charge_and_role_conservation χ ψ).1,
   fun s n hSupp hN t => fockBeat9_preserves_totalOcc9 χ ψ s n hSupp hN t,
   (thm_fock9_charge_and_role_conservation χ ψ).2.1,
   fun R₀ hR t => (thm_fock9_lieb_robinson_and_tcpt χ).1 R₀ ψ hR t⟩

end MultiBodyPersistence

end Vibe
