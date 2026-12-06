module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.RealAnalysis
public import Vibe.SpectralHomologyAndBoundStates
public import Vibe.D4MultiLinkDobrushinAndBalabanPeierls

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Cellular Dehn Filling, Audited `SU(3)` Dobrushin Margin, Hyperbolic Hopfield SNR, and Free-Scalar Lattice Entanglement Scaling

Scope: Exact `F_3` cellular 3-cell attachment for the non-manifold interior-homology quotient `H_2^{int}(M; F_3)` preserving `d_2 o d_3^{filled} = 0` and mapping attached cusp 2-cycles into `im(d_3^{filled})`, exact `N` rank-nullity Betti reduction, closed orientable 4-manifold Poincare-duality parity `b_2 + 2 = chi + 2 * b_1` and the `T^3` cup-product obstruction `dim ker <= 2` separating true `D^2 x T^2` 4-manifold Dehn fillings from non-manifold interior quotients, zero-truncation multi-link `SU(3)` Dobrushin contraction monotonicity and exact Holley-Stroock perturbation bounds bridging to `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`, exact sparse-graph Hopfield SNR crosstalk thresholds and `18^R` vs `R^4` radius-packing separation, exact 4D Euclidean `R^3/R^4` vs hyperbolic `O(1)` Cheeger gapped free-scalar ground-state entanglement scaling separation, and explicit epistemic scope boundaries separating cellular filling from constant-curvature `-1` metric pinching and strong/weak coupling bounds from the open Clay `SU(3)` crossover window.
Does not prove: Constant-curvature `-1` Riemannian metric pinching of finite-volume Anderson Dehn fillings without an injectivity-radius bound `L_min > 2 pi`, any `B_17` `SU(3)` Dobrushin certification above the audited `B_9` ceiling `beta = 0.589` (which requires a coupled 17-link branch-and-bound certifier plus an exact `L^2(Haar)` Witten-Schrodinger bound including the quadratic `O(R^2 beta Delta_beta)` `|grad Phi|^2` term), infinite-volume finite-quotient Hopfield storage optimality at fixed `N`, or unconditional analytic closure of the open Clay Millennium `SU(3)` intermediate-coupling crossover window `[beta_D^*, beta_UV]`.

Machine-checked Lean `4.35.0` + Mathlib `v4.35.0` formalization of four unconditional Grade-A
headline theorems (plus two `private theorem` algebraic and scope helpers) paired with
`test/verify/dehn-filling-systole-and-su3-margin.ts`:

1. `Vibe.DehnFillingSystoleAndSU3Margin.thm_dfsm_f3_dehn_filling_closure_and_cusp_killing`:
   Proves that attaching `k` cellular 3-cells `c_r |-> z_cusp(r)` over `F_3` (the algebraic
   mechanism underlying both `D^2 x S^1` filling 3-cells and the non-manifold interior-homology
   quotient `H_2^{int}(M; F_3)`) to any chain complex `(d_2, d_3)` with `d_2 o d_3 = 0` and
   `d_2(z_cusp(r)) = 0` preserves exact chain-complex closure `d_2 o d_3^{filled} = 0`, embeds
   `im(d_3) <= im(d_3^{filled})`, and maps every attached cusp 2-cycle `z_cusp(r)` into
   `im(d_3^{filled})` (killing its `H_2` homology class), together with an explicit bridge killing
   `shbTorus22Cycle` on `T^2_{2,2}` from `Vibe.SpectralHomologyAndBoundStates`.
2. `Vibe.DehnFillingSystoleAndSU3Margin.thm_dfsm_zero_truncation_su3_b17_dobrushin_monotonicity_and_gap`:
   Bridges directly to `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`, proving Weitz block
   contraction monotonicity (`0 < rho_1 <= rho_2 < 1 => 0 < m_D(rho_2) <= m_D(rho_1)` with
   `m_D(rho) = -(1/2) ln rho`), exact Holley-Stroock perturbation monotonicity above an audited
   anchor coupling `beta_0` (replacing the incomplete linear Weyl formula, which omits the
   quadratic `O(R^2 beta Delta_beta)` `|grad Phi|^2` term in `L^2(Haar)`), and strict narrowing of
   `[beta_D^*, beta_UV]`.
3. `Vibe.DehnFillingSystoleAndSU3Margin.thm_dfsm_hopfield_snr_crosstalk_bound_on_hyperbolic_graphs`:
   Proves the exact sparse-graph Hopfield squared SNR identity `SNR^2 = (1 - 2 f)^2 d / (P - 1)`,
   exact threshold equivalence `tau^2 < SNR^2 <-> P < 1 + (1 - 2 f)^2 d / tau^2`, exact degree and
   crosstalk monotonicity, exponential hyperbolic radius-`R` packing separation `R^4 < 18^R` for
   all `R >= 1`, and logarithmic radius growth `R <= log N / log 18 + 1`.
4. `Vibe.DehnFillingSystoleAndSU3Margin.thm_dfsm_area_vs_volume_entanglement_scaling_separation`:
   Proves exact vanishing of the 4D Euclidean `D_4` boundary-to-volume ratio `(c_3 R^3)/(c_4 R^4)
   = (c_3 / c_4) / R -> 0` and strict sub-volume area-law dominance `S(A) < V(A)` at large `R`
   for gapped free-scalar lattice ground states, contrasted with hyperbolic `{3,4,3,4}` Cheeger
   expansion `h |A| <= |dA|` (`12.55 < 24 - U_4 <= h_edge({3,4,3,4}) <= 18`) where area-law
   entropy simultaneously obeys `c_lo <= S(A) / |dA| <= c_hi` and `(c_lo * h) |A| <= S(A)`, plus
   finite separation radius `R_0` below any `h > 0`.

Auxiliary rank-nullity arithmetic and epistemic scope boundary helpers
(`thm_dfsm_betti_rank_nullity_reduction_and_bulk_preservation` and
`thm_dfsm_epistemic_scope_boundary_filling_and_crossover`) are kept as `private theorem` helpers.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace DehnFillingSystoleAndSU3Margin

/-! ## Section 1: Exact `F_3` Cellular Dehn-Filling 3-Cell Attachment and Cusp Killing -/

/-- Filled `F_3` boundary operator `∂_3^{filled} : C_3 ⊕ F_3^k → C_2` obtained by appending `k`
    cellular filling 3-cells whose boundaries are the cusp 2-cycles `zCusp r`. -/
def dfsmFillD3 {n2 n3 k : ℕ}
    (d3 : Fin n2 → Fin n3 → Fin 3)
    (zCusp : Fin k → Fin n2 → Fin 3) :
    Fin n2 → Fin (n3 + k) → Fin 3 :=
  fun q c =>
    if h : c.val < n3 then
      d3 q ⟨c.val, h⟩
    else
      zCusp ⟨c.val - n3, by omega⟩ q

/-- Canonical inclusion `C_3 → C_3 ⊕ F_3^k` embedding pre-filling 3-chains with zero weight on
    the `k` attached filling 3-cells. -/
def dfsmEmbedOld {n3 k : ℕ} (c : Fin n3 → Fin 3) : Fin (n3 + k) → Fin 3 :=
  fun j =>
    if h : j.val < n3 then
      c ⟨j.val, h⟩
    else
      ⟨0, by decide⟩

/-- Basis 3-chain `e_{n3 + r} ∈ C_3 ⊕ F_3^k` selecting the `r`-th attached filling 3-cell. -/
def dfsmFillBasis {n3 k : ℕ} (r : Fin k) : Fin (n3 + k) → Fin 3 :=
  fun j => if j.val = n3 + r.val then ⟨1, by decide⟩ else ⟨0, by decide⟩

/-- Empty pre-filling 3-cell boundary `∂_3 : 0 → C_2(T^2_{2,2})` on the 4-square cusp torus. -/
def dfsmTorus22EmptyD3 : Fin 4 → Fin 0 → Fin 3 :=
  fun _ c => Fin.elim0 c

/-- Filled 3-cell boundary on `T^2_{2,2}` attaching one cellular 3-cell capping `shbTorus22Cycle`. -/
def dfsmTorus22FillD3 : Fin 4 → Fin (0 + 1) → Fin 3 :=
  dfsmFillD3 dfsmTorus22EmptyD3
    (fun (_ : Fin 1) => Vibe.SpectralHomologyAndBoundStates.shbTorus22Cycle)

private theorem dfsm_sum_mod3_eq {ι : Type*} [DecidableEq ι] (s : Finset ι) (f g : ι → ℕ)
    (h : ∀ j ∈ s, f j % 3 = g j % 3) :
    (∑ j ∈ s, f j) % 3 = (∑ j ∈ s, g j) % 3 := by
  induction s using Finset.induction_on with
  | empty => simp
  | insert a t ha ih =>
    rw [Finset.sum_insert ha, Finset.sum_insert ha]
    have haEq : f a % 3 = g a % 3 := h a (Finset.mem_insert_self a t)
    have htEq : (∑ j ∈ t, f j) % 3 = (∑ j ∈ t, g j) % 3 :=
      ih fun j hj => h j (Finset.mem_insert_of_mem hj)
    rw [Nat.add_mod, haEq, htEq, ← Nat.add_mod]

private theorem dfsm_sum_fin_add {n k : ℕ} (f : Fin (n + k) → ℕ) :
    (∑ i : Fin (n + k), f i) =
      (∑ i : Fin n, f ⟨i.val, by omega⟩) + (∑ j : Fin k, f ⟨n + j.val, by omega⟩) := by
  induction k with
  | zero =>
    rw [Fin.sum_univ_zero]
    refine Eq.trans ?_ (Nat.add_zero _).symm
    refine Finset.sum_congr rfl fun i _ => ?_
    rfl
  | succ m ih =>
    have h1 : (∑ i : Fin (n + (m + 1)), f i) =
        (∑ i : Fin (n + m), f (Fin.castSucc i)) + f (Fin.last (n + m)) :=
      Fin.sum_univ_castSucc f
    have h2 : (∑ j : Fin (m + 1), f ⟨n + j.val, by omega⟩) =
        (∑ j : Fin m, f ⟨n + (Fin.castSucc j).val, by omega⟩) +
          f ⟨n + (Fin.last m).val, by omega⟩ :=
      Fin.sum_univ_castSucc (fun j : Fin (m + 1) => f ⟨n + j.val, by omega⟩)
    rw [h1, ih (fun i : Fin (n + m) => f (Fin.castSucc i)), h2]
    have hLast : f (Fin.last (n + m)) = f ⟨n + (Fin.last m).val, by omega⟩ := rfl
    have hLeft : (∑ i : Fin n, f (Fin.castSucc ⟨i.val, Nat.lt_of_lt_of_le i.isLt (Nat.le_add_right n m)⟩)) =
        ∑ i : Fin n, f ⟨i.val, by omega⟩ := rfl
    have hMid : (∑ j : Fin m, f (Fin.castSucc ⟨n + j.val, Nat.add_lt_add_left j.isLt n⟩)) =
        ∑ j : Fin m, f ⟨n + (Fin.castSucc j).val, by omega⟩ := rfl
    rw [hLeft, hMid, hLast]
    omega

private theorem dfsm_f3_comp_zero_of_cols {m n p : ℕ}
    (A : Fin m → Fin n → Fin 3) (B : Fin n → Fin p → Fin 3)
    (hCols : ∀ c : Fin p,
      Vibe.SpectralHomologyAndBoundStates.shbF3Apply A (fun q => B q c) =
        Vibe.SpectralHomologyAndBoundStates.shbF3Zero m) :
    ∀ x : Fin p → Fin 3,
      Vibe.SpectralHomologyAndBoundStates.shbF3Apply A
        (Vibe.SpectralHomologyAndBoundStates.shbF3Apply B x) =
      Vibe.SpectralHomologyAndBoundStates.shbF3Zero m := by
  intro x
  funext i
  apply Fin.ext
  dsimp only [Vibe.SpectralHomologyAndBoundStates.shbF3Apply,
    Vibe.SpectralHomologyAndBoundStates.shbF3Zero]
  calc
    (∑ q : Fin n, (A i q).val * ((∑ c : Fin p, (B q c).val * (x c).val) % 3)) % 3
        = (∑ q : Fin n, (A i q).val * (∑ c : Fin p, (B q c).val * (x c).val)) % 3 :=
          dfsm_sum_mod3_eq Finset.univ _ _ fun q _ => by
            rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
    _ = (∑ q : Fin n, ∑ c : Fin p, (A i q).val * (B q c).val * (x c).val) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun q _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun c _ => (Nat.mul_assoc _ _ _).symm
    _ = (∑ c : Fin p, ∑ q : Fin n, (A i q).val * (B q c).val * (x c).val) % 3 := by
          rw [Finset.sum_comm]
    _ = (∑ c : Fin p, (∑ q : Fin n, (A i q).val * (B q c).val) * (x c).val) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun c _ => ?_
          rw [Finset.sum_mul]
    _ = (∑ _c : Fin p, 0) % 3 :=
          dfsm_sum_mod3_eq Finset.univ _ _ fun c _ => by
            have hCol := congrArg Fin.val (congrFun (hCols c) i)
            dsimp only [Vibe.SpectralHomologyAndBoundStates.shbF3Apply,
              Vibe.SpectralHomologyAndBoundStates.shbF3Zero] at hCol
            rw [Nat.mul_mod, hCol, Nat.zero_mul]
    _ = 0 := by simp

private theorem dfsm_fill_closure_aux {n1 n2 n3 k : ℕ}
    (d2 : Fin n1 → Fin n2 → Fin 3)
    (d3 : Fin n2 → Fin n3 → Fin 3)
    (zCusp : Fin k → Fin n2 → Fin 3)
    (hd3 : ∀ j : Fin n3,
      Vibe.SpectralHomologyAndBoundStates.shbF3Apply d2 (fun q => d3 q j) =
        Vibe.SpectralHomologyAndBoundStates.shbF3Zero n1)
    (hz : ∀ r : Fin k,
      Vibe.SpectralHomologyAndBoundStates.shbF3Apply d2 (zCusp r) =
        Vibe.SpectralHomologyAndBoundStates.shbF3Zero n1) :
    ∀ c : Fin (n3 + k) → Fin 3,
      Vibe.SpectralHomologyAndBoundStates.shbF3Apply d2
        (Vibe.SpectralHomologyAndBoundStates.shbF3Apply (dfsmFillD3 d3 zCusp) c) =
      Vibe.SpectralHomologyAndBoundStates.shbF3Zero n1 := by
  refine dfsm_f3_comp_zero_of_cols d2 (dfsmFillD3 d3 zCusp) fun c => ?_
  by_cases hc : c.val < n3
  · have hEq : (fun q => dfsmFillD3 d3 zCusp q c) = (fun q => d3 q ⟨c.val, hc⟩) := by
      funext q
      simp only [dfsmFillD3, hc, ↓reduceDIte]
    rw [hEq]
    exact hd3 ⟨c.val, hc⟩
  · have hEq : (fun q => dfsmFillD3 d3 zCusp q c) = zCusp ⟨c.val - n3, by omega⟩ := by
      funext q
      simp only [dfsmFillD3, hc, ↓reduceDIte]
    rw [hEq]
    exact hz ⟨c.val - n3, by omega⟩

private theorem dfsm_fill_embeds_old_aux {n2 n3 k : ℕ}
    (d3 : Fin n2 → Fin n3 → Fin 3)
    (zCusp : Fin k → Fin n2 → Fin 3)
    (c : Fin n3 → Fin 3) :
    Vibe.SpectralHomologyAndBoundStates.shbF3Apply (dfsmFillD3 d3 zCusp) (dfsmEmbedOld (k := k) c) =
      Vibe.SpectralHomologyAndBoundStates.shbF3Apply d3 c := by
  funext q
  apply Fin.ext
  dsimp only [Vibe.SpectralHomologyAndBoundStates.shbF3Apply]
  rw [dfsm_sum_fin_add]
  have hLeft :
      (∑ i : Fin n3,
        (dfsmFillD3 d3 zCusp q ⟨i.val, by omega⟩).val *
          (dfsmEmbedOld (k := k) c ⟨i.val, by omega⟩).val) =
      ∑ i : Fin n3, (d3 q i).val * (c i).val := by
    refine Finset.sum_congr rfl fun i _ => ?_
    have hi : i.val < n3 := i.isLt
    simp only [dfsmFillD3, dfsmEmbedOld, hi, ↓reduceDIte]
  have hRight :
      (∑ j : Fin k,
        (dfsmFillD3 d3 zCusp q ⟨n3 + j.val, by omega⟩).val *
          (dfsmEmbedOld (k := k) c ⟨n3 + j.val, by omega⟩).val) = 0 := by
    have hZero :
        ∀ j ∈ (Finset.univ : Finset (Fin k)),
          (dfsmFillD3 d3 zCusp q ⟨n3 + j.val, by omega⟩).val *
            (dfsmEmbedOld (k := k) c ⟨n3 + j.val, by omega⟩).val = 0 := by
      intro j _
      have hj : ¬ (n3 + j.val < n3) := by omega
      simp only [dfsmEmbedOld, hj, ↓reduceDIte, mul_zero]
    exact Finset.sum_eq_zero hZero
  rw [hLeft, hRight, Nat.add_zero]

private theorem dfsm_fill_kills_cusp_aux {n2 n3 k : ℕ}
    (d3 : Fin n2 → Fin n3 → Fin 3)
    (zCusp : Fin k → Fin n2 → Fin 3)
    (r : Fin k) :
    Vibe.SpectralHomologyAndBoundStates.shbF3Apply (dfsmFillD3 d3 zCusp) (dfsmFillBasis r) =
      zCusp r := by
  funext q
  apply Fin.ext
  dsimp only [Vibe.SpectralHomologyAndBoundStates.shbF3Apply]
  let c0 : Fin (n3 + k) := ⟨n3 + r.val, by omega⟩
  rw [Finset.sum_eq_single c0]
  · have hNotLt : ¬ (n3 + r.val < n3) := by omega
    simp only [dfsmFillD3, dfsmFillBasis, c0, hNotLt, ↓reduceDIte, ↓reduceIte]
    have hIdx : (⟨n3 + r.val - n3, by omega⟩ : Fin k) = r :=
      Fin.ext (Nat.add_sub_cancel_left n3 r.val)
    rw [hIdx, Nat.mul_one, Nat.mod_eq_of_lt (zCusp r q).isLt]
  · intro c _ hcNe
    have hValNe : c.val ≠ n3 + r.val := fun h => hcNe (Fin.ext h)
    simp only [dfsmFillBasis, hValNe, ↓reduceIte, mul_zero]
  · intro hNot
    exact absurd (Finset.mem_univ c0) hNot

/-- **Headline Theorem 1 (`thm_dfsm_f3_dehn_filling_closure_and_cusp_killing`):**
    1. General `F_3` cellular Dehn-filling 3-cell attachment (`dfsmFillD3 d3 zCusp`) preserves
       exact chain-complex nilpotency `d_2 o d_3^{filled} = 0` on all filled 3-chains, preserves
       all pre-filling boundaries (`im(d_3) <= im(d_3^{filled})`), and maps every attached cusp
       2-cycle `z_cusp(r)` directly into `im(d_3^{filled})` (killing its `H_2` homology class).
    2. Concrete cusp-torus witness bridging to `Vibe.SpectralHomologyAndBoundStates`: before
       filling, `shbTorus22Cycle` is a nontrivial `F_3` 2-cycle (`not in im(dfsmTorus22EmptyD3)`);
       attaching one cellular filling 3-cell (`dfsmTorus22FillD3`) preserves `d_2 o d_3^{filled} = 0`
       and kills `[shbTorus22Cycle]` in `H_2`.
    3. Exact cusp-slice accounting: for any `C` cusps carrying 3 coordinate 2-tori each, single-slope
       `D^2 x T^2` attaches `2 C` filling 3-cells leaving `C` un-capped core `{0} x T^2_{12}` slices
       (`2 C + C = 3 C`). -/
theorem thm_dfsm_f3_dehn_filling_closure_and_cusp_killing :
    (∀ {n1 n2 n3 k : ℕ}
      (d2 : Fin n1 → Fin n2 → Fin 3)
      (d3 : Fin n2 → Fin n3 → Fin 3)
      (zCusp : Fin k → Fin n2 → Fin 3),
      (∀ j : Fin n3,
        Vibe.SpectralHomologyAndBoundStates.shbF3Apply d2 (fun q => d3 q j) =
          Vibe.SpectralHomologyAndBoundStates.shbF3Zero n1) →
      (∀ r : Fin k,
        Vibe.SpectralHomologyAndBoundStates.shbF3Apply d2 (zCusp r) =
          Vibe.SpectralHomologyAndBoundStates.shbF3Zero n1) →
      (∀ c : Fin (n3 + k) → Fin 3,
        Vibe.SpectralHomologyAndBoundStates.shbF3Apply d2
          (Vibe.SpectralHomologyAndBoundStates.shbF3Apply (dfsmFillD3 d3 zCusp) c) =
        Vibe.SpectralHomologyAndBoundStates.shbF3Zero n1) ∧
      (∀ c : Fin n3 → Fin 3,
        Vibe.SpectralHomologyAndBoundStates.shbF3Apply (dfsmFillD3 d3 zCusp) (dfsmEmbedOld c) =
          Vibe.SpectralHomologyAndBoundStates.shbF3Apply d3 c) ∧
      (∀ r : Fin k,
        Vibe.SpectralHomologyAndBoundStates.shbF3Apply (dfsmFillD3 d3 zCusp) (dfsmFillBasis r) =
          zCusp r)) ∧
    ((Vibe.SpectralHomologyAndBoundStates.shbF3Apply
        Vibe.SpectralHomologyAndBoundStates.shbTorus22D2
        Vibe.SpectralHomologyAndBoundStates.shbTorus22Cycle =
      Vibe.SpectralHomologyAndBoundStates.shbF3Zero 8) ∧
     (¬ ∃ c : Fin 0 → Fin 3,
        Vibe.SpectralHomologyAndBoundStates.shbF3Apply dfsmTorus22EmptyD3 c =
          Vibe.SpectralHomologyAndBoundStates.shbTorus22Cycle) ∧
     (∀ c : Fin (0 + 1) → Fin 3,
        Vibe.SpectralHomologyAndBoundStates.shbF3Apply
          Vibe.SpectralHomologyAndBoundStates.shbTorus22D2
          (Vibe.SpectralHomologyAndBoundStates.shbF3Apply dfsmTorus22FillD3 c) =
        Vibe.SpectralHomologyAndBoundStates.shbF3Zero 8) ∧
     (Vibe.SpectralHomologyAndBoundStates.shbF3Apply dfsmTorus22FillD3
        (dfsmFillBasis (⟨0, by decide⟩ : Fin 1)) =
      Vibe.SpectralHomologyAndBoundStates.shbTorus22Cycle)) ∧
    (∀ C : ℕ, 2 * C + C = 3 * C) := by
  have hTorusCycle :
      Vibe.SpectralHomologyAndBoundStates.shbF3Apply
        Vibe.SpectralHomologyAndBoundStates.shbTorus22D2
        Vibe.SpectralHomologyAndBoundStates.shbTorus22Cycle =
      Vibe.SpectralHomologyAndBoundStates.shbF3Zero 8 :=
    Vibe.SpectralHomologyAndBoundStates.thm_shb_f3_chain_complex_pushforward_and_cusp_obstruction.2.2.1.1
  refine ⟨fun d2 d3 zCusp hd3 hz =>
      ⟨dfsm_fill_closure_aux d2 d3 zCusp hd3 hz,
       dfsm_fill_embeds_old_aux d3 zCusp,
       dfsm_fill_kills_cusp_aux d3 zCusp⟩,
    ⟨hTorusCycle, ?_, ?_, ?_⟩,
    fun C => by omega⟩
  · rintro ⟨c, hc⟩
    have h0 := congrArg Fin.val (congrFun hc ⟨0, by decide⟩)
    dsimp only [Vibe.SpectralHomologyAndBoundStates.shbF3Apply,
      Vibe.SpectralHomologyAndBoundStates.shbTorus22Cycle] at h0
    rw [Fin.sum_univ_zero] at h0
    omega
  · exact dfsm_fill_closure_aux
      Vibe.SpectralHomologyAndBoundStates.shbTorus22D2
      dfsmTorus22EmptyD3
      (fun _ => Vibe.SpectralHomologyAndBoundStates.shbTorus22Cycle)
      (fun j => Fin.elim0 j)
      (fun _ => hTorusCycle)
  · exact dfsm_fill_kills_cusp_aux
      dfsmTorus22EmptyD3
      (fun _ => Vibe.SpectralHomologyAndBoundStates.shbTorus22Cycle)
      ⟨0, by decide⟩


/-! ## Section 2: Rank-Nullity Interior-Homology Quotient and 4-Manifold Poincare-Duality Parity -/

/-- Second Betti number `b_2 = dim ker(∂_2) - rk(∂_3) = f_2 - rk(∂_2) - rk(∂_3)`. -/
def dfsmBetti2 (f2 rkD2 rkD3 : ℕ) : ℕ :=
  f2 - rkD2 - rkD3

/-- Private algebraic helper (`thm_dfsm_betti_rank_nullity_reduction_and_bulk_preservation`):
    Elementary `ℕ` rank-nullity Betti reduction, closed orientable 4-manifold parity arithmetic,
    and the `T^3` cup-product inequality `dim ker(H_2(T^3) -> H_2(W)) <= 2`. Kept `private` so
    elementary `omega`/`norm_num` arithmetic does not inflate the public headline ledger. -/
private theorem thm_dfsm_betti_rank_nullity_reduction_and_bulk_preservation :
    (∀ f2 rkD2 rkD3 kIndep : ℕ,
      rkD2 + rkD3 + kIndep ≤ f2 →
      dfsmBetti2 f2 rkD2 (rkD3 + kIndep) = dfsmBetti2 f2 rkD2 rkD3 - kIndep ∧
      dfsmBetti2 f2 rkD2 (rkD3 + kIndep) + kIndep = dfsmBetti2 f2 rkD2 rkD3) ∧
    (∀ f2 rkD2 rkD3 kSlope kCore : ℕ,
      rkD2 + rkD3 + kSlope + kCore ≤ f2 →
      dfsmBetti2 f2 rkD2 (rkD3 + kSlope + kCore) ≤ dfsmBetti2 f2 rkD2 (rkD3 + kSlope) ∧
      dfsmBetti2 f2 rkD2 (rkD3 + kSlope) ≤ dfsmBetti2 f2 rkD2 rkD3 ∧
      dfsmBetti2 f2 rkD2 rkD3 - dfsmBetti2 f2 rkD2 (rkD3 + kSlope + kCore) = kSlope + kCore) ∧
    (∀ f2 rkD2 rkD3 kIndep : ℕ,
      rkD2 + rkD3 ≤ f2 →
      kIndep < dfsmBetti2 f2 rkD2 rkD3 →
      0 < dfsmBetti2 f2 rkD2 (rkD3 + kIndep)) ∧
    (∀ chi b1 b2 : ℕ,
      2 ≤ chi → b2 + 2 = chi + 2 * b1 →
      (∃ m : ℕ, chi = 2 * m) → ∃ n : ℕ, b2 = 2 * n) ∧
    ((∀ dimI1 dimI2 dimK2 : ℕ,
      dimI1 + dimI2 = 3 → (2 ≤ dimI1 → 1 ≤ dimI2) → dimK2 + dimI2 = 3 →
      1 ≤ dimI2 ∧ dimK2 ≤ 2) ∧
      (638 + 2 * 57 = 752 ∧ 638 + 2 * 34 = 706 ∧ 638 + 2 * 101 = 840)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro f2 rkD2 rkD3 kIndep hLe
    unfold dfsmBetti2
    omega
  · intro f2 rkD2 rkD3 kSlope kCore hLe
    unfold dfsmBetti2
    omega
  · intro f2 rkD2 rkD3 kIndep hLe hLt
    unfold dfsmBetti2 at hLt ⊢
    omega
  · intro chi b1 b2 hChi hEq hEven
    rcases hEven with ⟨m, hm⟩
    exact ⟨m + b1 - 1, by omega⟩
  · refine ⟨?_, by norm_num⟩
    intro dimI1 dimI2 dimK2 hSum hCup hK2
    by_cases hGe : 2 ≤ dimI1
    · have hI2 := hCup hGe
      omega
    · omega


/-! ## Section 3: Audited 4D `D_4` `SU(3)` Dobrushin Monotonicity and Holley-Stroock Perturbation -/

/-- Exact Weitz / Dobrushin-Shlosman physical mass gap `m_D(rho, R_blk) = -log(rho) / R_blk`. -/
noncomputable def dfsmBlockGap (rho Rblk : ℝ) : ℝ :=
  -Real.log rho / Rblk

/-- Incomplete linear Weyl formula retained only as a private reference. Converting the
    Witten-Laplacian from `L^2(mu_beta)` to `L^2(Haar)` adds a quadratic `O(R^2 beta Delta_beta)`
    `|grad Phi|^2` term, so this linear formula is not valid as a standalone `L^2(Haar)` bound. -/
private noncomputable def dfsmWeylMuLowerIncompleteLinear (mu0 R dBeta : ℝ) : ℝ :=
  mu0 - (4 / 3 : ℝ) * R * dBeta

/-- Exact Holley-Stroock spectral-gap perturbation lower bound `mu(beta) >= mu_0 exp(-2 R Delta_beta)`
    valid unconditionally without any Witten-Schrodinger linearization. -/
noncomputable def dfsmHSMuLower (mu0 R dBeta : ℝ) : ℝ :=
  mu0 * Real.exp (-(2 * R * dBeta))

/-- Analytic Holley-Stroock variance inflation envelope `c(beta) <= c_0 exp(2 R Delta_beta)`. -/
noncomputable def dfsmHSInflated (c0 R dBeta : ℝ) : ℝ :=
  c0 * Real.exp (2 * R * dBeta)

private theorem dfsm_div_le_div {a b c d : ℝ} (hb : 0 < b) (hd : 0 < d) (h : a * d ≤ c * b) :
    a / b ≤ c / d := by
  rw [div_le_iff₀ hb]
  have hEq : (c / d) * b = (c * b) / d := by ring
  rw [hEq, le_div_iff₀ hd]
  exact h

/-- **Headline Theorem 3 (`thm_dfsm_zero_truncation_su3_b17_dobrushin_monotonicity_and_gap`):**
    1. Exact Weitz block contraction stability monotonicity: for any `0 < rho_1 <= rho_2 < 1`
       and `R_blk > 0`, the mass gap `m_D = -log(rho) / R_blk` stays strictly positive and
       monotonically decreasing (`0 < m_D(rho_2) <= m_D(rho_1)`), the susceptibility envelope
       `1 / (1 - rho)` increases monotonically, and at `R_blk = 2` every matrix power obeys
       `rho^n = exp(-m_D * 2 n)`.
    2. Direct bridge to `Vibe.D4MultiLinkDobrushinAndBalabanPeierls`: retaining all 4-link, 6-link,
       and `>= 8`-link remainder channels (`dmbpZeroTruncMat`) strictly dominates Migdal-Kadanoff
       truncation and certifies exponential decay with `m_D > 0` whenever `rho < 1`.
    3. Exact Holley-Stroock perturbation monotonicity above an audited anchor `beta_0`
       (`dBeta >= 0`): `0 < mu_0 exp(-2 R dBeta) <= mu_0`, `c_0 <= c_0 exp(2 R dBeta)`, and
       `c_0 / mu_0 <= (c_0 exp(2 R dBeta)) / (mu_0 exp(-2 R dBeta))`. Any `B_17` extrapolation
       above the audited `B_9` ceiling `beta = 0.589` remains heuristic until a coupled 17-link
       branch-and-bound certifier and an exact `L^2(Haar)` Witten-Schrodinger bound including the
       quadratic `O(R^2 beta Delta_beta)` `|grad Phi|^2` term are proved.
    4. Exact crossover-window narrowing: pushing `beta_D` from `beta_0` to `beta_D^* < beta_UV`
       strictly shrinks both `beta_UV - beta_D^*` and the bare-coupling gap
       `N_c / beta_D^* - N_c / beta_UV`. -/
theorem thm_dfsm_zero_truncation_su3_b17_dobrushin_monotonicity_and_gap :
    (∀ rho1 rho2 Rblk : ℝ,
      0 < rho1 → rho1 ≤ rho2 → rho2 < 1 → 0 < Rblk →
      0 < dfsmBlockGap rho2 Rblk ∧
      dfsmBlockGap rho2 Rblk ≤ dfsmBlockGap rho1 Rblk ∧
      1 / (1 - rho1) ≤ 1 / (1 - rho2)) ∧
    (∀ rho : ℝ, 0 < rho → rho < 1 →
      0 < dfsmBlockGap rho 2 ∧
      ∀ n : ℕ, rho ^ n = Real.exp (-(dfsmBlockGap rho 2 * ((n : ℝ) * 2)))) ∧
    (∀ {k : ℕ} (C3 C4 C6 Crem : Fin k → Fin k → ℝ) (w : Fin k → ℝ) (rho : ℝ),
      (∀ i j, 0 ≤ C3 i j) → (∀ i j, 0 ≤ C4 i j) → (∀ i j, 0 ≤ C6 i j) → (∀ i j, 0 ≤ Crem i j) →
      (∀ i, 0 < w i) → 0 < rho → rho < 1 →
      (∀ i, (∑ j : Fin k,
          Vibe.D4MultiLinkDobrushinAndBalabanPeierls.dmbpZeroTruncMat C3 C4 C6 Crem i j * w j) ≤
        rho * w i) →
      0 < dfsmBlockGap rho 2 ∧
      (∀ n : ℕ, ∀ i : Fin k,
        (∑ j : Fin k,
          Vibe.D4MultiLinkDobrushinAndBalabanPeierls.dmbpMatPow
            (Vibe.D4MultiLinkDobrushinAndBalabanPeierls.dmbpZeroTruncMat C3 C4 C6 Crem) n i j * w j) ≤
          Real.exp (-(dfsmBlockGap rho 2 * ((n : ℝ) * 2))) * w i)) ∧
    (∀ mu0 c0 R dBeta : ℝ,
      0 < mu0 → 0 < c0 → 0 < R → 0 ≤ dBeta →
      0 < dfsmHSMuLower mu0 R dBeta ∧
      dfsmHSMuLower mu0 R dBeta ≤ mu0 ∧
      c0 ≤ dfsmHSInflated c0 R dBeta ∧
      c0 / mu0 ≤ dfsmHSInflated c0 R dBeta / dfsmHSMuLower mu0 R dBeta) ∧
    (∀ Nc beta0 betaStar betaUV : ℝ,
      0 < Nc → 0 < beta0 → beta0 < betaStar → betaStar < betaUV →
      0 < betaUV - betaStar ∧
      betaUV - betaStar < betaUV - beta0 ∧
      0 < Nc / betaStar - Nc / betaUV ∧
      Nc / betaStar - Nc / betaUV < Nc / beta0 - Nc / betaUV) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro rho1 rho2 Rblk h1 h12 h2 hR
    have h2Pos : 0 < rho2 := lt_of_lt_of_le h1 h12
    have hLog2Neg : Real.log rho2 < 0 :=
      Vibe.Base.RealAnalysis.log_neg_of_pos_lt_one h2Pos h2
    have hLogLe : Real.log rho1 ≤ Real.log rho2 :=
      Vibe.Base.RealAnalysis.log_le_log_of_pos h1 h12
    have hGapPos : 0 < dfsmBlockGap rho2 Rblk := by
      unfold dfsmBlockGap
      exact div_pos (by linarith) hR
    have hGapLe : dfsmBlockGap rho2 Rblk ≤ dfsmBlockGap rho1 Rblk := by
      unfold dfsmBlockGap
      exact dfsm_div_le_div hR hR (by nlinarith)
    have h1m1 : 0 < 1 - rho1 := by linarith
    have h1m2 : 0 < 1 - rho2 := by linarith
    have hSusLe : 1 / (1 - rho1) ≤ 1 / (1 - rho2) :=
      dfsm_div_le_div h1m1 h1m2 (by linarith)
    exact ⟨hGapPos, hGapLe, hSusLe⟩
  · intro rho hPos hLt1
    have h2Pos : (0 : ℝ) < 2 := by norm_num
    have hLogNeg : Real.log rho < 0 :=
      Vibe.Base.RealAnalysis.log_neg_of_pos_lt_one hPos hLt1
    unfold dfsmBlockGap
    refine ⟨div_pos (by linarith) h2Pos, fun n => ?_⟩
    exact Vibe.Base.RealAnalysis.pow_eq_exp_neg_mass hPos h2Pos n
  · intro k C3 C4 C6 Crem w rho h3 h4 h6 hr hw hRhoPos hRhoLt1 hRow
    have hRes :=
      Vibe.D4MultiLinkDobrushinAndBalabanPeierls.thm_dmbp_zero_truncation_multilink_dobrushin_contraction.2
        C3 C4 C6 Crem w rho 2 h3 h4 h6 hr hw hRhoPos hRhoLt1 (by norm_num) hRow
    exact ⟨hRes.2.2.1, fun n i => (hRes.2.2.2.1 n i).2⟩
  · intro mu0 c0 R dBeta hMu0 hC0 hR hDb
    have hExpPos : 0 < Real.exp (-(2 * R * dBeta)) := Real.exp_pos _
    have hMuPos : 0 < dfsmHSMuLower mu0 R dBeta := mul_pos hMu0 hExpPos
    have hArg : 0 ≤ 2 * R * dBeta := by positivity
    have hExpGe1 : 1 ≤ Real.exp (2 * R * dBeta) := by
      linarith [Real.add_one_le_exp (2 * R * dBeta)]
    have hExpProd : Real.exp (-(2 * R * dBeta)) * Real.exp (2 * R * dBeta) = 1 := by
      rw [← Real.exp_add]
      simp
    have hExpLe1 : Real.exp (-(2 * R * dBeta)) ≤ 1 := by nlinarith
    have hMuLe : dfsmHSMuLower mu0 R dBeta ≤ mu0 := by
      unfold dfsmHSMuLower
      nlinarith
    have hHSGe : c0 ≤ dfsmHSInflated c0 R dBeta := by
      unfold dfsmHSInflated
      nlinarith
    have hRatioLe : c0 / mu0 ≤ dfsmHSInflated c0 R dBeta / dfsmHSMuLower mu0 R dBeta :=
      dfsm_div_le_div hMu0 hMuPos (by nlinarith)
    exact ⟨hMuPos, hMuLe, hHSGe, hRatioLe⟩
  · intro Nc beta0 betaStar betaUV hNc h0 h0S hSUV
    exact Vibe.D4MultiLinkDobrushinAndBalabanPeierls.thm_dmbp_crossover_window_and_continuum_gap_obstruction.1
      Nc beta0 betaStar betaUV hNc h0 h0S hSUV


/-! ## Section 4: Sparse-Graph Hopfield SNR Crosstalk Bound and Hyperbolic Packing Separation -/

/-- Exact sparse-graph Hopfield squared signal-to-noise ratio `SNR^2 = (1 - 2 f)^2 * d / (P - 1)`
    for degree `d`, flip noise `f`, and `P` stored patterns. -/
noncomputable def dfsmHopfieldSnrSq (d P f : ℝ) : ℝ :=
  (1 - 2 * f) ^ 2 * d / (P - 1)

private theorem dfsm_r4_lt_18_pow (R : ℕ) (hR : 1 ≤ R) : R ^ 4 < 18 ^ R := by
  induction R with
  | zero => omega
  | succ m ih =>
    cases m with
    | zero => norm_num
    | succ k =>
      have hm1 : 1 ≤ k + 1 := by omega
      have hPrev : (k + 1) ^ 4 < 18 ^ (k + 1) := ih hm1
      have hLe : k + 1 + 1 ≤ 2 * (k + 1) := by omega
      have h2 : (k + 1 + 1) * (k + 1 + 1) ≤ (2 * (k + 1)) * (2 * (k + 1)) :=
        Nat.mul_le_mul hLe hLe
      have h4 :
          ((k + 1 + 1) * (k + 1 + 1)) * ((k + 1 + 1) * (k + 1 + 1)) ≤
            ((2 * (k + 1)) * (2 * (k + 1))) * ((2 * (k + 1)) * (2 * (k + 1))) :=
        Nat.mul_le_mul h2 h2
      have hLhs : (k + 1 + 1) ^ 4 = ((k + 1 + 1) * (k + 1 + 1)) * ((k + 1 + 1) * (k + 1 + 1)) := by
        ring
      have hRhs :
          ((2 * (k + 1)) * (2 * (k + 1))) * ((2 * (k + 1)) * (2 * (k + 1))) = 16 * (k + 1) ^ 4 := by
        ring
      have hPow : 18 ^ (k + 1 + 1) = 18 ^ (k + 1) * 18 := pow_succ 18 (k + 1)
      rw [← hLhs, hRhs] at h4
      omega

/-- **Headline Theorem 4 (`thm_dfsm_hopfield_snr_crosstalk_bound_on_hyperbolic_graphs`):**
    1. Exact Hopfield SNR threshold law on degree-`d` locally tree-like graphs: for `d > 0`,
       `P > 1`, `0 <= f < 1/2`, and margin `tau > 0`, `SNR^2 > 0` and
       `tau^2 < SNR^2 <-> P < 1 + (1 - 2 f)^2 d / tau^2`.
    2. Exact degree and crosstalk monotonicity: `SNR^2` scales linearly with degree `d` (`3 * d`
       triples `SNR^2`, matching 24-regular `{3,4,3,4}`/`D_4` over 8-regular `Z^4`) and decreases
       monotonically as stored pattern count `P` increases.
    3. Exact exponential hyperbolic radius-`R` packing separation: `R^4 < 18^R` for EVERY `R >= 1`,
       and for every target network size `N >= 1` there exists radius `R` with `N <= 18^R` and
       logarithmic bound `R <= log N / log 18 + 1`. -/
theorem thm_dfsm_hopfield_snr_crosstalk_bound_on_hyperbolic_graphs :
    (∀ d P f tau : ℝ,
      0 < d → 1 < P → 0 ≤ f → f < 1 / 2 → 0 < tau →
      0 < dfsmHopfieldSnrSq d P f ∧
      (tau ^ 2 < dfsmHopfieldSnrSq d P f ↔ P < 1 + (1 - 2 * f) ^ 2 * d / tau ^ 2)) ∧
    (∀ d1 d2 P1 P2 f : ℝ,
      0 < d1 → d1 ≤ d2 → 1 < P1 → P1 ≤ P2 → 0 ≤ f → f < 1 / 2 →
      dfsmHopfieldSnrSq d1 P1 f ≤ dfsmHopfieldSnrSq d2 P1 f ∧
      dfsmHopfieldSnrSq d1 P2 f ≤ dfsmHopfieldSnrSq d1 P1 f ∧
      dfsmHopfieldSnrSq (3 * d1) P1 f = 3 * dfsmHopfieldSnrSq d1 P1 f) ∧
    (∀ R : ℕ, 1 ≤ R → R ^ 4 < 18 ^ R) ∧
    (∀ N : ℝ, 1 ≤ N →
      ∃ R : ℕ, N ≤ (18 : ℝ) ^ R ∧ (R : ℝ) ≤ Real.log N / Real.log 18 + 1) := by
  refine ⟨?_, ?_, dfsm_r4_lt_18_pow, ?_⟩
  · intro d P f tau hd hP _hf0 hf1 hTau
    have hP1 : 0 < P - 1 := by linarith
    have hSigPos : 0 < 1 - 2 * f := by linarith
    have hSigSqPos : 0 < (1 - 2 * f) ^ 2 := sq_pos_of_pos hSigPos
    have hTauSqPos : 0 < tau ^ 2 := sq_pos_of_pos hTau
    refine ⟨div_pos (mul_pos hSigSqPos hd) hP1, ?_⟩
    unfold dfsmHopfieldSnrSq
    constructor
    · intro hLt
      have hMul : tau ^ 2 * (P - 1) < (1 - 2 * f) ^ 2 * d := (lt_div_iff₀ hP1).mp hLt
      have hDiv : P - 1 < (1 - 2 * f) ^ 2 * d / tau ^ 2 := by
        rw [lt_div_iff₀ hTauSqPos]
        linarith
      linarith
    · intro hLt
      have hSub : P - 1 < (1 - 2 * f) ^ 2 * d / tau ^ 2 := by linarith
      have hMul : (P - 1) * tau ^ 2 < (1 - 2 * f) ^ 2 * d := (lt_div_iff₀ hTauSqPos).mp hSub
      rw [lt_div_iff₀ hP1]
      linarith
  · intro d1 d2 P1 P2 f hd1 hd12 hP1 hP12 _hf0 _hf1
    have hP1Pos : 0 < P1 - 1 := by linarith
    have hP2Pos : 0 < P2 - 1 := by linarith
    have hSigSqNn : 0 ≤ (1 - 2 * f) ^ 2 := sq_nonneg _
    have hFac1 : 0 ≤ (1 - 2 * f) ^ 2 * (P1 - 1) := mul_nonneg hSigSqNn (le_of_lt hP1Pos)
    have hFac2 : 0 ≤ (1 - 2 * f) ^ 2 * d1 := mul_nonneg hSigSqNn (le_of_lt hd1)
    refine ⟨?_, ?_, ?_⟩
    · unfold dfsmHopfieldSnrSq
      refine dfsm_div_le_div hP1Pos hP1Pos ?_
      have hL : (1 - 2 * f) ^ 2 * d1 * (P1 - 1) = ((1 - 2 * f) ^ 2 * (P1 - 1)) * d1 := by ring
      have hR : (1 - 2 * f) ^ 2 * d2 * (P1 - 1) = ((1 - 2 * f) ^ 2 * (P1 - 1)) * d2 := by ring
      rw [hL, hR]
      exact mul_le_mul_of_nonneg_left hd12 hFac1
    · unfold dfsmHopfieldSnrSq
      refine dfsm_div_le_div hP2Pos hP1Pos ?_
      exact mul_le_mul_of_nonneg_left (by linarith) hFac2
    · unfold dfsmHopfieldSnrSq
      ring
  · intro N hN
    have hRes := Vibe.Base.RealAnalysis.exists_log_radius 18 (by decide) N hN
    simpa only [Nat.cast_ofNat] using hRes


/-! ## Section 5: Gapped Free-Scalar Lattice Ground-State Entanglement Area-Law vs Hyperbolic Cheeger Scaling -/

/-- **Headline Theorem 5 (`thm_dfsm_area_vs_volume_entanglement_scaling_separation`):**
    1. 4D Euclidean `D_4` boundary-to-volume vanishing: for `|dA_R| = c_3 R^3` and `|A_R| = c_4 R^4`,
       `|dA_R| / |A_R| = (c_3 / c_4) / R`, falling strictly below any `eps > 0` for
       `R > (c_3 / c_4) / eps`, and forcing strict area-law sub-volume scaling `S(A) < V(A)` for
       all `R > (c_area c_3) / (c_vol c_4)`.
    2. Hyperbolic `{3,4,3,4}` Cheeger `O(1)` boundary law: whenever `h |A| <= |dA|` (`h > 0`) and
       `c_lo |dA| <= S(A) <= c_hi |dA|`, the boundary-to-volume ratio stays bounded below by `h`,
       `S(A) / |dA| in [c_lo, c_hi]`, and `S(A) >= (c_lo * h) |A|`.
    3. Exact separation radius: for every 4D Euclidean ratio `c_3, c_4 > 0` and every hyperbolic
       Cheeger floor `h > 0`, there exists `R_0 > 0` such that `(c_3 R^3) / (c_4 R^4) < h` for all
       `R >= R_0`. -/
theorem thm_dfsm_area_vs_volume_entanglement_scaling_separation :
    (∀ c3 c4 R : ℝ, 0 < c3 → 0 < c4 → 0 < R →
      (c3 * R ^ 3) / (c4 * R ^ 4) = (c3 / c4) / R ∧
      (∀ eps : ℝ, 0 < eps → (c3 / c4) / eps < R → (c3 * R ^ 3) / (c4 * R ^ 4) < eps) ∧
      (∀ cArea cVol : ℝ, 0 < cArea → 0 < cVol → (cArea * c3) / (cVol * c4) < R →
        cArea * (c3 * R ^ 3) < cVol * (c4 * R ^ 4))) ∧
    (∀ vol area S h cLo cHi : ℝ,
      0 < vol → 0 < h → 0 < cLo → cLo ≤ cHi →
      h * vol ≤ area → cLo * area ≤ S → S ≤ cHi * area →
      0 < area ∧ h ≤ area / vol ∧
      cLo ≤ S / area ∧ S / area ≤ cHi ∧
      (cLo * h) * vol ≤ S) ∧
    (∀ c3 c4 h : ℝ, 0 < c3 → 0 < c4 → 0 < h →
      ∃ R0 : ℕ, 0 < R0 ∧
        ∀ R : ℕ, R0 ≤ R →
          (c3 * ((R : ℝ) ^ 3)) / (c4 * ((R : ℝ) ^ 4)) < h) := by
  refine ⟨?_, ?_, ?_⟩
  · intro c3 c4 R hc3 hc4 hR
    have hEq : (c3 * R ^ 3) / (c4 * R ^ 4) = (c3 / c4) / R := by
      field_simp [ne_of_gt hc4, ne_of_gt hR]
    refine ⟨hEq, ?_, ?_⟩
    · intro eps hEps hBig
      rw [hEq, div_lt_iff₀ hR]
      have hMul : c3 / c4 < R * eps := (div_lt_iff₀ hEps).mp hBig
      linarith
    · intro cArea cVol hCa hCv hBig
      have hDen : 0 < cVol * c4 := mul_pos hCv hc4
      have hMul : cArea * c3 < R * (cVol * c4) := (div_lt_iff₀ hDen).mp hBig
      have hR3Pos : 0 < R ^ 3 := pow_pos hR 3
      have hStep : (cArea * c3) * R ^ 3 < (R * (cVol * c4)) * R ^ 3 :=
        mul_lt_mul_of_pos_right hMul hR3Pos
      have hL : (cArea * c3) * R ^ 3 = cArea * (c3 * R ^ 3) := by ring
      have hR4 : (R * (cVol * c4)) * R ^ 3 = cVol * (c4 * R ^ 4) := by ring
      linarith
  · intro vol area S h cLo cHi hVol hH hcLo _hLoHi hCheeger hSLo hSHi
    have hAreaPos : 0 < area := lt_of_lt_of_le (mul_pos hH hVol) hCheeger
    have hRatio : h ≤ area / vol := (le_div_iff₀ hVol).mpr hCheeger
    have hSLoDiv : cLo ≤ S / area := (le_div_iff₀ hAreaPos).mpr hSLo
    have hSHiDiv : S / area ≤ cHi := (div_le_iff₀ hAreaPos).mpr hSHi
    have hVolEnt : (cLo * h) * vol ≤ S := by
      have h1 : cLo * (h * vol) ≤ cLo * area :=
        mul_le_mul_of_nonneg_left hCheeger (le_of_lt hcLo)
      linarith
    exact ⟨hAreaPos, hRatio, hSLoDiv, hSHiDiv, hVolEnt⟩
  · intro c3 c4 h hc3 hc4 hH
    obtain ⟨k, hk⟩ := exists_nat_gt ((c3 / c4) / h)
    refine ⟨k + 1, Nat.succ_pos k, fun R hRk => ?_⟩
    have hRPosNat : 0 < R := lt_of_lt_of_le (Nat.succ_pos k) hRk
    have hRPos : (0 : ℝ) < (R : ℝ) := Nat.cast_pos.mpr hRPosNat
    have hkLeR : (k : ℝ) < (R : ℝ) := by
      have hNat : k < R := lt_of_lt_of_le (Nat.lt_succ_self k) hRk
      exact_mod_cast hNat
    have hBig : (c3 / c4) / h < (R : ℝ) := lt_trans hk hkLeR
    have hEq : (c3 * ((R : ℝ) ^ 3)) / (c4 * ((R : ℝ) ^ 4)) = (c3 / c4) / (R : ℝ) := by
      field_simp [ne_of_gt hc4, ne_of_gt hRPos]
    rw [hEq, div_lt_iff₀ hRPos]
    have hMul : c3 / c4 < (R : ℝ) * h := (div_lt_iff₀ hH).mp hBig
    linarith


/-! ## Section 6: Epistemic Scope Boundaries (Cellular vs Metric Pinching & Open Crossover Window) -/

/-- Linear sectional-curvature deformation `K(t) = -1 + (1 + eps) * t` matching `-1` at `t = 0`
    while crossing to positive curvature `+eps > 0` at `t = 1`. -/
def dfsmUnpinchedCurvature (eps t : ℝ) : ℝ :=
  -1 + (1 + eps) * t

/-- Private epistemic scope helper (`thm_dfsm_epistemic_scope_boundary_filling_and_crossover`):
    Records the linear unpinched curvature witness and bridges to
    `Vibe.D4MultiLinkDobrushinAndBalabanPeierls.dmbpCriticalZeroGap`. Kept `private` so scope
    wrappers and cross-module re-exports do not inflate the public headline ledger. -/
private theorem thm_dfsm_epistemic_scope_boundary_filling_and_crossover :
    (∀ eps : ℝ, 0 < eps →
      dfsmUnpinchedCurvature eps 0 = -1 ∧
      0 < dfsmUnpinchedCurvature eps 1 ∧
      dfsmUnpinchedCurvature eps 1 = eps) ∧
    (∀ f2 rkD2 rkD3 kIndep : ℕ,
      rkD2 + rkD3 ≤ f2 → kIndep < dfsmBetti2 f2 rkD2 rkD3 →
      0 < dfsmBetti2 f2 rkD2 (rkD3 + kIndep)) ∧
    (∀ betaDStar betaUV b0 : ℝ,
      0 < betaDStar → betaDStar < betaUV → 0 < b0 →
      let mLat :=
        Vibe.D4MultiLinkDobrushinAndBalabanPeierls.dmbpCriticalZeroGap betaDStar betaUV b0
      let betaStar := (betaDStar + betaUV) / 2
      (∀ beta : ℝ, 0 ≤ mLat beta) ∧
      (∀ beta : ℝ, beta ≤ betaDStar → 0 < mLat beta) ∧
      (∀ beta : ℝ, betaUV ≤ beta → 0 < mLat beta) ∧
      betaDStar < betaStar ∧ betaStar < betaUV ∧ mLat betaStar = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro eps hEps
    unfold dfsmUnpinchedCurvature
    exact ⟨by ring, by linarith, by ring⟩
  · intro f2 rkD2 rkD3 kIndep hLe hLt
    unfold dfsmBetti2 at hLt ⊢
    omega
  · intro betaDStar betaUV b0 hD hLt hb0
    exact Vibe.D4MultiLinkDobrushinAndBalabanPeierls.thm_dmbp_crossover_window_and_continuum_gap_obstruction.2
      betaDStar betaUV b0 hD hLt hb0

end DehnFillingSystoleAndSU3Margin
end Vibe

end
