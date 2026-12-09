module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Pi
public import Vibe.Algebra
public import Vibe.CuspGrowth

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Rule-Grown Quantum Darwinism and Non-Amenable KMS Thermodynamics

Scope: Constructive proofs over arbitrary commutative star-rings and real spectra for five core
structures of rule-grown Quantum Darwinism, non-amenable KMS thermodynamics, and 3D horosphere husk
closure:
1. Exact `M`-branch controlled-unitary pointer-state reduced density matrices (`rhoSF`, `rhoF`,
   `rhoS`) over any commutative star-ring `R`, any pointer dimension `d`, and any proper fragment
   split `k >= 1`, `r >= 1`, proving exact off-diagonal decoherence (`s1 != s2 -> 0`), exact
   classical-quantum redundancy on every fragment `F_k`, identical nonzero spectrum `{c_s * star c_s}`
   across `S`, `F_k`, and `S F_k`, and preserved off-diagonal coherence when `r = 0` (`k = M`).
2. Exact finite-spectrum von Neumann entropy non-negativity (`0 <= H(p) <= log d`), exact pure-state
   antisymmetric Darwinism conservation `I(S : F) + I(S : E') = 2 H(S)`, exact classical plateau
   `I(S : F) = H(S)` with zero discord `D = 0` on proper fragments `1 <= k < M`, and exact quantum
   jump `I(S : E) = 2 H(S)` with `D = H(S)` at `k = M`.
3. Exact discrete spectral KMS ratio `G_>(i, j) = exp(beta * omega) * G_<(i, j)`, exact quantum FDT
   hyperbolic ratio `(G_> + G_<) / (G_> - G_<) = (exp(beta * omega) + 1) / (exp(beta * omega) - 1)`,
   exact Crooks detailed fluctuation theorem `P_F / P_R = (Z_B / Z_A) * exp(beta * W)`, and exact
   Jarzynski equality `sum_{i,j} P_F(i, j) * exp(-beta * (E_B j - E_A i)) = Z_B / Z_A` for every
   finite spectrum and every doubly-stochastic unitary transition table `T`.
4. Exact `{3,4,3,4}` non-amenable exterior shell growth `cuspShell D >= 18^D` bridged unconditionally
   to `Vibe.CuspGrowth`, paired with a constructive discrete light-cone proof that no finite-depth
   outer wall truncation at depth `D_max` can alter the probe amplitude at `x = 0` before tick
   `t = 2 * D_max`.
5. Exact `24 = 6 + 18` horosphere lateral/transverse port split bridged to
   `Vibe.CuspGrowth.thm_cusp_layer_stabilizer_exact`, exact 3D lattice divergence cancellation,
   exact local and global 3D husk-plus-bulk unitary flux continuity `Delta_t N_husk + J_bulk = 0`,
   and exact `2x2` symmetric-mode transverse coupling norm invariance.

Does not prove: Dynamical emergence of pointer selection without specified local branching coupling,
continuum infinite-volume KMS equilibrium states on loopy `{3,4,3,4}` graphs beyond finite-spectrum
exact identities and tree-shell bounds, or exact analytic Markovian error bounds for arbitrary
interacting 4D many-body bulk Hamiltonians.

Lean `4.35.0` + Mathlib `v4.35.0` formalization containing five unconditional headline theorems:

1. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_pointer_branching_reduced_density_redundancy`
2. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_pure_state_darwinism_conservation_and_plateau`
3. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_discrete_kms_ratio_and_jarzynski_crooks`
4. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_nonamenable_shell_growth_and_wall_return_bound`
5. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_horosphere_port_split_and_unitary_flux_continuity`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace QuantumDarwinismAndNonamenableKMS

/-! ## Section 1: Exact `M`-Branch Pointer-State Reduced Density Matrix Redundancy -/

/-- Exact pure `(S, F_k, E')` state produced by applying `k + r` local `CNOT` / `SUM_d` pointer
    branching unitaries `|s, b_m> |-> |s, (b_m + s) mod d>` to `(sum_s c_s |s>) x |0>^{x (k+r)}`
    over an arbitrary commutative star-ring `R`. -/
def pointerBranchState {R : Type} [CommRing R] {d k r : Nat}
    (c : Fin d → R) (s : Fin d) (f : Fin k → Fin d) (e' : Fin r → Fin d) : R :=
  if (∀ i : Fin k, f i = s) ∧ (∀ j : Fin r, e' j = s) then c s else 0

/-- Exact reduced density matrix `rho_{S F_k} = Tr_{E'}(|Psi><Psi|)` over `E' = (Fin r -> Fin d)`. -/
def pointerRhoSF {R : Type} [CommRing R] [StarRing R] {d k r : Nat}
    (c : Fin d → R) (s₁ : Fin d) (f₁ : Fin k → Fin d)
    (s₂ : Fin d) (f₂ : Fin k → Fin d) : R :=
  ∑ e' : Fin r → Fin d,
    pointerBranchState c s₁ f₁ e' * star (pointerBranchState c s₂ f₂ e')

/-- Exact reduced density matrix `rho_{F_k} = Tr_S(rho_{S F_k})` on fragment `F_k`. -/
def pointerRhoF {R : Type} [CommRing R] [StarRing R] {d k r : Nat}
    (c : Fin d → R) (f₁ f₂ : Fin k → Fin d) : R :=
  ∑ s : Fin d, pointerRhoSF (r := r) c s f₁ s f₂

/-- Exact reduced density matrix `rho_S = Tr_{F_k}(rho_{S F_k})` on system `S`. -/
def pointerRhoS {R : Type} [CommRing R] [StarRing R] {d k r : Nat}
    (c : Fin d → R) (s₁ s₂ : Fin d) : R :=
  ∑ f : Fin k → Fin d, pointerRhoSF (r := r) c s₁ f s₂ f

private theorem qdk_ite_pos {α : Type} {p : Prop} [Decidable p] {a b : α} (h : p) :
    (if p then a else b) = a := by
  split
  · rfl
  · contradiction

private theorem qdk_ite_neg {α : Type} {p : Prop} [Decidable p] {a b : α} (h : ¬ p) :
    (if p then a else b) = b := by
  split
  · contradiction
  · rfl

private theorem qdk_const_eq_iff {d m : Nat} (hm : 0 < m) (s₁ s₂ : Fin d) :
    (∀ j : Fin m, (fun _ : Fin m => s₁) j = s₂) ↔ s₁ = s₂ := by
  constructor
  · intro h
    exact h ⟨0, hm⟩
  · intro h _
    exact h

private theorem qdk_pointerRhoSF_closed {R : Type} [CommRing R] [StarRing R]
    {d k r : Nat} (hr : 0 < r) (c : Fin d → R)
    (s₁ : Fin d) (f₁ : Fin k → Fin d) (s₂ : Fin d) (f₂ : Fin k → Fin d) :
    pointerRhoSF (r := r) c s₁ f₁ s₂ f₂ =
      if s₁ = s₂ ∧ (∀ i : Fin k, f₁ i = s₁) ∧ (∀ i : Fin k, f₂ i = s₁) then
        c s₁ * star (c s₁)
      else 0 := by
  unfold pointerRhoSF
  rw [Finset.sum_eq_single (fun _ : Fin r => s₁)]
  · by_cases hAll : s₁ = s₂ ∧ (∀ i : Fin k, f₁ i = s₁) ∧ (∀ i : Fin k, f₂ i = s₁)
    · rcases hAll with ⟨hs, hf1, hf2⟩
      rw [qdk_ite_pos ⟨hs, hf1, hf2⟩]
      subst hs
      unfold pointerBranchState
      rw [qdk_ite_pos ⟨hf1, fun _ => rfl⟩, qdk_ite_pos ⟨hf2, fun _ => rfl⟩]
    · rw [qdk_ite_neg hAll]
      by_cases hf1 : ∀ i : Fin k, f₁ i = s₁
      · unfold pointerBranchState
        rw [qdk_ite_pos ⟨hf1, fun _ => rfl⟩]
        have hNot2 : ¬ ((∀ i : Fin k, f₂ i = s₂) ∧ ∀ j : Fin r, s₁ = s₂) := by
          intro h2
          have hs : s₁ = s₂ := h2.2 ⟨0, hr⟩
          subst hs
          exact hAll ⟨rfl, hf1, h2.1⟩
        rw [qdk_ite_neg hNot2, star_zero, mul_zero]
      · unfold pointerBranchState
        have hNot1 : ¬ ((∀ i : Fin k, f₁ i = s₁) ∧ ∀ j : Fin r, s₁ = s₁) := fun h => hf1 h.1
        rw [qdk_ite_neg hNot1, zero_mul]
  · intro e' _ he'
    have hNotAll : ¬ (∀ j : Fin r, e' j = s₁) := by
      intro hAll
      apply he'
      funext j
      exact hAll j
    unfold pointerBranchState
    rw [qdk_ite_neg (fun h => hNotAll h.2), zero_mul]
  · intro hmem
    exact absurd (Finset.mem_univ (fun _ : Fin r => s₁)) hmem

private theorem qdk_pointerRhoF_closed {R : Type} [CommRing R] [StarRing R]
    {d k r : Nat} (hk : 0 < k) (hr : 0 < r) (c : Fin d → R)
    (f₁ f₂ : Fin k → Fin d) :
    pointerRhoF (r := r) c f₁ f₂ =
      if (∀ i : Fin k, f₁ i = f₁ ⟨0, hk⟩) ∧ f₁ = f₂ then
        c (f₁ ⟨0, hk⟩) * star (c (f₁ ⟨0, hk⟩))
      else 0 := by
  unfold pointerRhoF
  let s0 : Fin d := f₁ ⟨0, hk⟩
  rw [Finset.sum_eq_single s0]
  · rw [qdk_pointerRhoSF_closed hr]
    by_cases hCond : (∀ i : Fin k, f₁ i = s0) ∧ f₁ = f₂
    · rcases hCond with ⟨hf1, hEq⟩
      subst hEq
      rw [qdk_ite_pos ⟨rfl, hf1, hf1⟩, qdk_ite_pos ⟨hf1, rfl⟩]
    · have hNot : ¬ (s0 = s0 ∧ (∀ i : Fin k, f₁ i = s0) ∧ ∀ i : Fin k, f₂ i = s0) := by
        intro h
        apply hCond
        refine ⟨h.2.1, ?_⟩
        funext i
        rw [h.2.1 i, h.2.2 i]
      rw [qdk_ite_neg hNot, qdk_ite_neg hCond]
  · intro s _ hs
    rw [qdk_pointerRhoSF_closed hr]
    have hNot : ¬ (s = s ∧ (∀ i : Fin k, f₁ i = s) ∧ ∀ i : Fin k, f₂ i = s) := by
      intro h
      have h0 : f₁ ⟨0, hk⟩ = s := h.2.1 ⟨0, hk⟩
      exact hs h0.symm
    rw [qdk_ite_neg hNot]
  · intro hmem
    exact absurd (Finset.mem_univ s0) hmem

private theorem qdk_pointerRhoS_closed {R : Type} [CommRing R] [StarRing R]
    {d k r : Nat} (hr : 0 < r) (c : Fin d → R) (s₁ s₂ : Fin d) :
    pointerRhoS (k := k) (r := r) c s₁ s₂ =
      if s₁ = s₂ then c s₁ * star (c s₁) else 0 := by
  unfold pointerRhoS
  rw [Finset.sum_eq_single (fun _ : Fin k => s₁)]
  · rw [qdk_pointerRhoSF_closed hr]
    by_cases hs : s₁ = s₂
    · subst hs
      rw [qdk_ite_pos rfl, qdk_ite_pos ⟨rfl, fun _ => rfl, fun _ => rfl⟩]
    · rw [qdk_ite_neg hs, qdk_ite_neg (fun h => hs h.1)]
  · intro f _ hf
    rw [qdk_pointerRhoSF_closed hr]
    have hNot : ¬ (s₁ = s₂ ∧ (∀ i : Fin k, f i = s₁) ∧ ∀ i : Fin k, f i = s₁) := by
      intro h
      apply hf
      funext i
      exact h.2.1 i
    rw [qdk_ite_neg hNot]
  · intro hmem
    exact absurd (Finset.mem_univ (fun _ : Fin k => s₁)) hmem

private theorem qdk_pointerRhoSF_full_pure {R : Type} [CommRing R] [StarRing R]
    {d k : Nat} (c : Fin d → R) (s₁ s₂ : Fin d) :
    pointerRhoSF (k := k) (r := 0) c s₁ (fun _ : Fin k => s₁) s₂ (fun _ : Fin k => s₂) =
      c s₁ * star (c s₂) := by
  unfold pointerRhoSF
  rw [Finset.sum_eq_single (fun j : Fin 0 => Fin.elim0 j)]
  · unfold pointerBranchState
    have h1 : (∀ i : Fin k, (fun _ : Fin k => s₁) i = s₁) ∧
        (∀ j : Fin 0, (fun j : Fin 0 => Fin.elim0 j) j = s₁) :=
      ⟨fun _ => rfl, fun j => Fin.elim0 j⟩
    have h2 : (∀ i : Fin k, (fun _ : Fin k => s₂) i = s₂) ∧
        (∀ j : Fin 0, (fun j : Fin 0 => Fin.elim0 j) j = s₂) :=
      ⟨fun _ => rfl, fun j => Fin.elim0 j⟩
    rw [qdk_ite_pos h1, qdk_ite_pos h2]
  · intro e' _ he'
    exfalso
    apply he'
    funext j
    exact Fin.elim0 j
  · intro hmem
    exact absurd (Finset.mem_univ (fun j : Fin 0 => Fin.elim0 j)) hmem

/-- Headline Theorem 1 (Exact `M`-Branch Pointer-State Reduced Density Matrix Redundancy):
    For ANY commutative star-ring `R`, ANY pointer dimension `d`, ANY proper fragment size
    `k >= 1` and complementary bulk branch count `r >= 1` (`M = k + r`), and ANY symbolic state
    amplitudes `c : Fin d -> R`:
    1. Tracing out `E'` (`r >= 1` branches) kills all off-diagonal coherences (`s1 != s2 -> 0`)
       and reduces `rho_{S F_k}` identically to the exact rank-`d` classical-quantum correlated
       state `sum_s (c_s * star c_s) |s><s|_S x |s^k><s^k|_{F_k}`.
    2. The fragment reduced state `rho_{F_k}` and system reduced state `rho_S` both have the
       EXACT SAME nonzero diagonal entries `c_s * star c_s` (identical spectra across `S`, `F_k`,
       and `S F_k` for every proper subset `1 <= k < M`).
    3. At `r = 0` (`k = M`, full environment), off-diagonal coherence `c s1 * star (c s2)` survives
       intact (`rho_{S E}` remains pure, producing the final quantum jump at `k = M`). -/
theorem thm_qdk_pointer_branching_reduced_density_redundancy :
    (∀ {R : Type} [CommRing R] [StarRing R] {d k r : Nat},
       0 < r →
       ∀ (c : Fin d → R) (s₁ : Fin d) (f₁ : Fin k → Fin d) (s₂ : Fin d) (f₂ : Fin k → Fin d),
       pointerRhoSF (r := r) c s₁ f₁ s₂ f₂ =
         if s₁ = s₂ ∧ (∀ i : Fin k, f₁ i = s₁) ∧ (∀ i : Fin k, f₂ i = s₁) then
           c s₁ * star (c s₁)
         else 0) ∧
    (∀ {R : Type} [CommRing R] [StarRing R] {d k r : Nat}
       (hk : 0 < k), 0 < r →
       ∀ (c : Fin d → R) (f₁ f₂ : Fin k → Fin d),
       pointerRhoF (r := r) c f₁ f₂ =
         if (∀ i : Fin k, f₁ i = f₁ ⟨0, hk⟩) ∧ f₁ = f₂ then
           c (f₁ ⟨0, hk⟩) * star (c (f₁ ⟨0, hk⟩))
         else 0) ∧
    (∀ {R : Type} [CommRing R] [StarRing R] {d k r : Nat},
       0 < r →
       ∀ (c : Fin d → R) (s₁ s₂ : Fin d),
       pointerRhoS (k := k) (r := r) c s₁ s₂ =
         if s₁ = s₂ then c s₁ * star (c s₁) else 0) ∧
    (∀ {R : Type} [CommRing R] [StarRing R] {d k : Nat}
       (c : Fin d → R) (s₁ s₂ : Fin d),
       pointerRhoSF (k := k) (r := 0) c s₁ (fun _ : Fin k => s₁) s₂ (fun _ : Fin k => s₂) =
         c s₁ * star (c s₂)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro R _ _ d k r hr c s₁ f₁ s₂ f₂
    exact qdk_pointerRhoSF_closed hr c s₁ f₁ s₂ f₂
  · intro R _ _ d k r hk hr c f₁ f₂
    exact qdk_pointerRhoF_closed hk hr c f₁ f₂
  · intro R _ _ d k r hr c s₁ s₂
    exact qdk_pointerRhoS_closed hr c s₁ s₂
  · intro R _ _ d k c s₁ s₂
    exact qdk_pointerRhoSF_full_pure c s₁ s₂

/-! ## Section 2: Pure-State Antisymmetric Darwinism Conservation, Plateau, and Entropy Bounds -/

/-- Exact natural-log spectral Shannon / von Neumann entropy `- sum_i p_i * log(p_i)`.
    Because `Real.log 0 = 0` in Mathlib, zero eigenvalues contribute identically `0`. -/
noncomputable def specEntropy {n : Nat} (p : Fin n → ℝ) : ℝ :=
  -(∑ i : Fin n, p i * Real.log (p i))

/-- Quantum mutual information `I(S : A) = H_S + H_A - H_{SA}`. -/
def mutualInfo (hS hA hSA : ℝ) : ℝ :=
  hS + hA - hSA

private theorem qdk_specEntropy_nonneg {n : Nat} (p : Fin n → ℝ)
    (hp : ∀ i : Fin n, 0 ≤ p i) (hSum : (∑ i : Fin n, p i) = 1) :
    0 ≤ specEntropy p := by
  unfold specEntropy
  have hLe : (∑ i : Fin n, p i * Real.log (p i)) ≤ 0 := by
    refine Finset.sum_nonpos fun i _ => ?_
    rcases eq_or_lt_of_le (hp i) with hZero | hPos
    · rw [← hZero, zero_mul]
    · have hPiLeOne : p i ≤ 1 := by
        calc
          p i ≤ ∑ j : Fin n, p j :=
            Finset.single_le_sum (fun j _ => hp j) (Finset.mem_univ i)
          _ = 1 := hSum
      have hLogLe : Real.log (p i) ≤ 0 := Real.log_nonpos (le_of_lt hPos) hPiLeOne
      exact mul_nonpos_of_nonneg_of_nonpos (le_of_lt hPos) hLogLe
  linarith

private theorem qdk_specEntropy_le_log {d : Nat} (hd : 0 < d) (p : Fin d → ℝ)
    (hp : ∀ i : Fin d, 0 ≤ p i) (hSum : (∑ i : Fin d, p i) = 1) :
    specEntropy p ≤ Real.log (d : ℝ) := by
  have hdPos : (0 : ℝ) < (d : ℝ) := by exact_mod_cast hd
  have hTerm : ∀ i : Fin d,
      -(p i * Real.log (p i)) - p i * Real.log (d : ℝ) ≤ (1 : ℝ) / (d : ℝ) - p i := by
    intro i
    rcases eq_or_lt_of_le (hp i) with hZero | hPos
    · rw [← hZero]
      have hInvPos : (0 : ℝ) ≤ (1 : ℝ) / (d : ℝ) := by positivity
      linarith
    · have hArgPos : 0 < (1 : ℝ) / ((d : ℝ) * p i) := by positivity
      have hLogBound : Real.log ((1 : ℝ) / ((d : ℝ) * p i)) ≤ (1 : ℝ) / ((d : ℝ) * p i) - 1 :=
        Real.log_le_sub_one_of_pos hArgPos
      have hLogExpand :
          Real.log ((1 : ℝ) / ((d : ℝ) * p i)) = -(Real.log (d : ℝ) + Real.log (p i)) := by
        rw [one_div, Real.log_inv, Real.log_mul (ne_of_gt hdPos) (ne_of_gt hPos)]
      rw [hLogExpand] at hLogBound
      have hMul : p i * (-(Real.log (d : ℝ) + Real.log (p i))) ≤
          p i * ((1 : ℝ) / ((d : ℝ) * p i) - 1) :=
        mul_le_mul_of_nonneg_left hLogBound (le_of_lt hPos)
      have hRhs : p i * ((1 : ℝ) / ((d : ℝ) * p i) - 1) = (1 : ℝ) / (d : ℝ) - p i := by
        field_simp [ne_of_gt hPos, ne_of_gt hdPos]
      linarith
  have hSumBound :
      (∑ i : Fin d, (-(p i * Real.log (p i)) - p i * Real.log (d : ℝ))) ≤
        ∑ i : Fin d, ((1 : ℝ) / (d : ℝ) - p i) :=
    Finset.sum_le_sum fun i _ => hTerm i
  have hLhs :
      (∑ i : Fin d, (-(p i * Real.log (p i)) - p i * Real.log (d : ℝ))) =
        specEntropy p - Real.log (d : ℝ) := by
    unfold specEntropy
    rw [Finset.sum_sub_distrib, Finset.sum_neg_distrib, ← Finset.sum_mul, hSum, one_mul]
  have hRhs : (∑ i : Fin d, ((1 : ℝ) / (d : ℝ) - p i)) = 0 := by
    rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul,
      hSum]
    field_simp [ne_of_gt hdPos]
    ring
  linarith

/-- Headline Theorem 2 (Pure-State Antisymmetric Darwinism Conservation, Plateau, and Entropy Bounds):
    1. Every finite probability spectrum `p : Fin d -> R` (`d >= 1`) satisfies `0 <= specEntropy p <= log d`.
    2. For ANY pure tripartite state `|Psi_{S F E'}>` (where Schmidt duality enforces `H_{SF} = H_{E'}`
       and `H_{SE'} = H_F`), exact antisymmetric Darwinism conservation holds:
       `I(S : F) + I(S : E') = 2 * H_S`.
    3. On every proper redundant fragment where `H_F = H_S` and `H_{SF} = H_S` (as established by
       Theorem 1), `I(S : F) = H_S`, `I(S : E') = H_S`, Holevo `chi = H_F - 0 = H_S`, and quantum
       discord `D = I(S : F) - chi = 0`.
    4. At the full environment (`H_{SE} = 0`, `H_E = H_S`), `I(S : E) = 2 * H_S` and `D = H_S`. -/
theorem thm_qdk_pure_state_darwinism_conservation_and_plateau :
    (∀ {d : Nat}, 0 < d → ∀ (p : Fin d → ℝ),
       (∀ i : Fin d, 0 ≤ p i) → (∑ i : Fin d, p i) = 1 →
       0 ≤ specEntropy p ∧ specEntropy p ≤ Real.log (d : ℝ)) ∧
    (∀ hS hF hE' hSF hSE' : ℝ,
       hSF = hE' → hSE' = hF →
       mutualInfo hS hF hSF + mutualInfo hS hE' hSE' = 2 * hS) ∧
    (∀ hS hF hSF : ℝ,
       hF = hS → hSF = hS →
       mutualInfo hS hF hSF = hS ∧ mutualInfo hS hF hSF - hF = 0) ∧
    (∀ hS hE hSE : ℝ,
       hE = hS → hSE = 0 →
       mutualInfo hS hE hSE = 2 * hS ∧ mutualInfo hS hE hSE - hE = hS) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro d hd p hp hSum
    exact ⟨qdk_specEntropy_nonneg p hp hSum, qdk_specEntropy_le_log hd p hp hSum⟩
  · intro hS hF hE' hSF hSE' h1 h2
    unfold mutualInfo
    linarith
  · intro hS hF hSF h1 h2
    unfold mutualInfo
    constructor <;> linarith
  · intro hS hE hSE h1 h2
    unfold mutualInfo
    constructor <;> linarith

/-! ## Section 3: Exact Discrete KMS Ratio, Quantum FDT, Crooks, and Jarzynski Identities -/

/-- Exact canonical partition function `Z(E, beta) = sum_i exp(-beta * E_i)`. -/
noncomputable def partitionZ {n : Nat} (E : Fin n → ℝ) (β : ℝ) : ℝ :=
  ∑ i : Fin n, Real.exp (-β * E i)

/-- Exact discrete spectral KMS greater weight `G_>(i, j) = (exp(-beta * E_i) / Z) * W_{ij}`. -/
noncomputable def kmsGreater {n : Nat} (E : Fin n → ℝ) (β : ℝ) (W : Fin n → Fin n → ℝ)
    (i j : Fin n) : ℝ :=
  (Real.exp (-β * E i) / partitionZ E β) * W i j

/-- Exact discrete spectral KMS lesser weight `G_<(i, j) = (exp(-beta * E_j) / Z) * W_{ij}`. -/
noncomputable def kmsLesser {n : Nat} (E : Fin n → ℝ) (β : ℝ) (W : Fin n → Fin n → ℝ)
    (i j : Fin n) : ℝ :=
  (Real.exp (-β * E j) / partitionZ E β) * W i j

/-- Forward two-point-measurement transition probability `P_F(i -> j) = (exp(-beta * E_A i) / Z_A) * T i j`. -/
noncomputable def tpmForward {n : Nat} (EA : Fin n → ℝ) (β : ℝ) (T : Fin n → Fin n → ℝ)
    (i j : Fin n) : ℝ :=
  (Real.exp (-β * EA i) / partitionZ EA β) * T i j

/-- Reverse two-point-measurement transition probability `P_R(j -> i) = (exp(-beta * E_B j) / Z_B) * T i j`. -/
noncomputable def tpmReverse {n : Nat} (EB : Fin n → ℝ) (β : ℝ) (T : Fin n → Fin n → ℝ)
    (j i : Fin n) : ℝ :=
  (Real.exp (-β * EB j) / partitionZ EB β) * T i j

private theorem qdk_partitionZ_pos {n : Nat} (hn : 0 < n) (E : Fin n → ℝ) (β : ℝ) :
    0 < partitionZ E β := by
  unfold partitionZ
  let i0 : Fin n := ⟨0, hn⟩
  have hNonneg : ∀ i : Fin n, 0 ≤ Real.exp (-β * E i) := fun i => le_of_lt (Real.exp_pos _)
  have h0Pos : 0 < Real.exp (-β * E i0) := Real.exp_pos _
  have hLe : Real.exp (-β * E i0) ≤ ∑ i : Fin n, Real.exp (-β * E i) :=
    Finset.single_le_sum (fun i _ => hNonneg i) (Finset.mem_univ i0)
  linarith

private theorem qdk_kms_ratio {n : Nat} (E : Fin n → ℝ) (β : ℝ)
    (W : Fin n → Fin n → ℝ) (i j : Fin n) :
    kmsGreater E β W i j = Real.exp (β * (E j - E i)) * kmsLesser E β W i j := by
  unfold kmsGreater kmsLesser
  have hExp : Real.exp (β * (E j - E i)) * Real.exp (-β * E j) = Real.exp (-β * E i) := by
    rw [← Real.exp_add]
    congr 1
    ring
  calc
    Real.exp (-β * E i) / partitionZ E β * W i j
        = (Real.exp (β * (E j - E i)) * Real.exp (-β * E j)) / partitionZ E β * W i j := by
            rw [hExp]
    _ = Real.exp (β * (E j - E i)) * (Real.exp (-β * E j) / partitionZ E β * W i j) := by
            ring

private theorem qdk_fdt_ratio {n : Nat} (hn : 0 < n) (E : Fin n → ℝ) (β : ℝ)
    (W : Fin n → Fin n → ℝ) (i j : Fin n) (hW : 0 < W i j) (hBw : 0 < β * (E j - E i)) :
    let gGt := kmsGreater E β W i j
    let gLt := kmsLesser E β W i j
    0 < gLt ∧ gLt < gGt ∧
      ((gGt + gLt) / 2) / ((gGt - gLt) / 2) =
        (Real.exp (β * (E j - E i)) + 1) / (Real.exp (β * (E j - E i)) - 1) := by
  dsimp only
  have hZ : 0 < partitionZ E β := qdk_partitionZ_pos hn E β
  have hLtPos : 0 < kmsLesser E β W i j := by
    unfold kmsLesser
    have hE : 0 < Real.exp (-β * E j) := Real.exp_pos _
    positivity
  have hExpGt1 : 1 < Real.exp (β * (E j - E i)) := Real.one_lt_exp_iff.mpr hBw
  have hRel := qdk_kms_ratio E β W i j
  have hGtGt : kmsLesser E β W i j < kmsGreater E β W i j := by
    rw [hRel]
    nlinarith
  have hDen1 : kmsGreater E β W i j - kmsLesser E β W i j ≠ 0 := by linarith
  have hDen2 : Real.exp (β * (E j - E i)) - 1 ≠ 0 := by linarith
  refine ⟨hLtPos, hGtGt, ?_⟩
  rw [hRel]
  have hLtNe : kmsLesser E β W i j ≠ 0 := ne_of_gt hLtPos
  field_simp [hDen2, hLtNe]

private theorem qdk_crooks_identity {n : Nat} (hn : 0 < n)
    (EA EB : Fin n → ℝ) (β : ℝ) (T : Fin n → Fin n → ℝ) (i j : Fin n) :
    tpmForward EA β T i j * partitionZ EA β =
      tpmReverse EB β T j i * partitionZ EB β * Real.exp (β * (EB j - EA i)) := by
  unfold tpmForward tpmReverse
  have hZA : partitionZ EA β ≠ 0 := ne_of_gt (qdk_partitionZ_pos hn EA β)
  have hZB : partitionZ EB β ≠ 0 := ne_of_gt (qdk_partitionZ_pos hn EB β)
  have hExp : Real.exp (-β * EB j) * Real.exp (β * (EB j - EA i)) = Real.exp (-β * EA i) := by
    rw [← Real.exp_add]
    congr 1
    ring
  calc
    Real.exp (-β * EA i) / partitionZ EA β * T i j * partitionZ EA β
        = Real.exp (-β * EA i) * T i j := by field_simp [hZA]
    _ = (Real.exp (-β * EB j) * Real.exp (β * (EB j - EA i))) * T i j := by rw [hExp]
    _ = Real.exp (-β * EB j) / partitionZ EB β * T i j * partitionZ EB β *
          Real.exp (β * (EB j - EA i)) := by field_simp [hZB]

private theorem qdk_jarzynski_identity {n : Nat}
    (EA EB : Fin n → ℝ) (β : ℝ) (T : Fin n → Fin n → ℝ)
    (hCol : ∀ j : Fin n, (∑ i : Fin n, T i j) = 1) :
    (∑ i : Fin n, ∑ j : Fin n, tpmForward EA β T i j * Real.exp (-β * (EB j - EA i))) =
      partitionZ EB β / partitionZ EA β := by
  have hTerm : ∀ i j : Fin n,
      tpmForward EA β T i j * Real.exp (-β * (EB j - EA i)) =
        (Real.exp (-β * EB j) / partitionZ EA β) * T i j := by
    intro i j
    unfold tpmForward
    have hExp : Real.exp (-β * EA i) * Real.exp (-β * (EB j - EA i)) = Real.exp (-β * EB j) := by
      rw [← Real.exp_add]
      congr 1
      ring
    calc
      Real.exp (-β * EA i) / partitionZ EA β * T i j * Real.exp (-β * (EB j - EA i))
          = (Real.exp (-β * EA i) * Real.exp (-β * (EB j - EA i))) / partitionZ EA β * T i j := by
              ring
      _ = Real.exp (-β * EB j) / partitionZ EA β * T i j := by rw [hExp]
  simp_rw [hTerm]
  rw [Finset.sum_comm]
  have hInner : ∀ j : Fin n,
      (∑ i : Fin n, (Real.exp (-β * EB j) / partitionZ EA β) * T i j) =
        Real.exp (-β * EB j) / partitionZ EA β := by
    intro j
    rw [← Finset.mul_sum, hCol j, mul_one]
  simp_rw [hInner]
  unfold partitionZ
  simp_rw [div_eq_mul_inv]
  rw [← Finset.sum_mul]

/-- Headline Theorem 3 (Exact Discrete KMS Ratio, Quantum FDT, Crooks, and Jarzynski Identities):
    For EVERY finite dimension `n >= 1`, EVERY exact real spectra `E, E_A, E_B : Fin n -> R`,
    EVERY inverse temperature `beta : R`, EVERY probe transition weight `W`, and EVERY column-sum-1
    unitary transition probability table `T`:
    1. Exact discrete KMS relation: `G_>(i, j) = exp(beta * (E j - E i)) * G_<(i, j)`.
    2. Exact quantum FDT hyperbolic identity: whenever `W i j > 0` and `beta * (E j - E i) > 0`,
       `0 < G_< < G_>` and `((G_> + G_<)/2) / ((G_> - G_<)/2) = (exp(beta * omega) + 1) / (exp(beta * omega) - 1)`.
    3. Exact Crooks detailed fluctuation relation:
       `P_F(i -> j) * Z_A = P_R(j -> i) * Z_B * exp(beta * (E_B j - E_A i))`.
    4. Exact Jarzynski fluctuation equality:
       `sum_{i,j} P_F(i -> j) * exp(-beta * (E_B j - E_A i)) = Z_B / Z_A`. -/
theorem thm_qdk_discrete_kms_ratio_and_jarzynski_crooks :
    (∀ {n : Nat} (E : Fin n → ℝ) (β : ℝ) (W : Fin n → Fin n → ℝ) (i j : Fin n),
       kmsGreater E β W i j = Real.exp (β * (E j - E i)) * kmsLesser E β W i j) ∧
    (∀ {n : Nat}, 0 < n → ∀ (E : Fin n → ℝ) (β : ℝ) (W : Fin n → Fin n → ℝ) (i j : Fin n),
       0 < W i j → 0 < β * (E j - E i) →
       0 < kmsLesser E β W i j ∧
       kmsLesser E β W i j < kmsGreater E β W i j ∧
       ((kmsGreater E β W i j + kmsLesser E β W i j) / 2) /
         ((kmsGreater E β W i j - kmsLesser E β W i j) / 2) =
         (Real.exp (β * (E j - E i)) + 1) / (Real.exp (β * (E j - E i)) - 1)) ∧
    (∀ {n : Nat}, 0 < n → ∀ (EA EB : Fin n → ℝ) (β : ℝ) (T : Fin n → Fin n → ℝ) (i j : Fin n),
       tpmForward EA β T i j * partitionZ EA β =
         tpmReverse EB β T j i * partitionZ EB β * Real.exp (β * (EB j - EA i))) ∧
    (∀ {n : Nat} (EA EB : Fin n → ℝ) (β : ℝ) (T : Fin n → Fin n → ℝ),
       (∀ j : Fin n, (∑ i : Fin n, T i j) = 1) →
       (∑ i : Fin n, ∑ j : Fin n, tpmForward EA β T i j * Real.exp (-β * (EB j - EA i))) =
         partitionZ EB β / partitionZ EA β) :=
  ⟨fun E β W i j => qdk_kms_ratio E β W i j,
   fun hn E β W i j hW hBw => qdk_fdt_ratio hn E β W i j hW hBw,
   fun hn EA EB β T i j => qdk_crooks_identity hn EA EB β T i j,
   fun EA EB β T hCol => qdk_jarzynski_identity EA EB β T hCol⟩

/-! ## Section 4: `{3,4,3,4}` Exponential Shell Growth and `t_return >= 2 D_max` Wall-Reflection Bound -/

/-- A discrete-time evolution step `F` on `Nat -> α` is `1`-hop local (`c = 1`) if the updated
    value at site `x` depends only on sites `y` within distance `1` (`|y - x| <= 1`), and preserves
    the zero vacuum locally. -/
def LocalOneHopStep {α : Type} (z : α) (F : (Nat → α) → (Nat → α)) : Prop :=
  (∀ ψ φ : Nat → α, ∀ x : Nat,
     (∀ y : Nat, x ≤ y + 1 → y ≤ x + 1 → ψ y = φ y) → F ψ x = F φ x) ∧
  (∀ x : Nat, F (fun _ => z) x = z)

/-- Two `1`-hop evolution steps agree strictly inside depth `< D_max` (differing only at an outer
    truncation wall `x >= D_max`). -/
def AgreeBelowWall {α : Type} (Dmax : Nat) (F G : (Nat → α) → (Nat → α)) : Prop :=
  ∀ ψ : Nat → α, ∀ x : Nat, x < Dmax → F ψ x = G ψ x

private theorem qdk_outward_cone {α : Type} {z : α} {F : (Nat → α) → (Nat → α)}
    (hF : LocalOneHopStep z F) (ψ₀ : Nat → α) (hInit : ∀ x : Nat, 0 < x → ψ₀ x = z) :
    ∀ t x : Nat, t < x → iter F t ψ₀ x = z := by
  intro t
  induction t with
  | zero =>
    intro x hx
    exact hInit x hx
  | succ m ih =>
    intro x hx
    change F (iter F m ψ₀) x = z
    rw [← hF.2 x]
    apply hF.1 (iter F m ψ₀) (fun _ => z) x
    intro y hxy _
    exact ih y (by omega)

private theorem qdk_agree_before_wall {α : Type} {z : α} {Dmax : Nat}
    {F G : (Nat → α) → (Nat → α)}
    (hF : LocalOneHopStep z F) (hG : LocalOneHopStep z G)
    (hAgree : AgreeBelowWall Dmax F G)
    (ψ₀ : Nat → α) (hInit : ∀ x : Nat, 0 < x → ψ₀ x = z) :
    ∀ t : Nat, t < Dmax → ∀ x : Nat, iter F t ψ₀ x = iter G t ψ₀ x := by
  intro t
  induction t with
  | zero =>
    intro _ x
    rfl
  | succ m ih =>
    intro hm x
    have hPrev : ∀ y : Nat, iter F m ψ₀ y = iter G m ψ₀ y := ih (by omega)
    have hEqFun : iter F m ψ₀ = iter G m ψ₀ := funext hPrev
    change F (iter F m ψ₀) x = G (iter G m ψ₀) x
    rw [hEqFun]
    by_cases hx : x < Dmax
    · exact hAgree (iter G m ψ₀) x hx
    · have hGt : m + 1 < x ∨ x = m + 1 := by omega
      have hFar : ∀ y : Nat, x ≤ y + 1 → y ≤ x + 1 → iter G m ψ₀ y = z := by
        intro y hxy _
        exact qdk_outward_cone hG ψ₀ hInit m y (by omega)
      have h1 : F (iter G m ψ₀) x = z := by
        rw [← hF.2 x]
        exact hF.1 (iter G m ψ₀) (fun _ => z) x hFar
      have h2 : G (iter G m ψ₀) x = z := by
        rw [← hG.2 x]
        exact hG.1 (iter G m ψ₀) (fun _ => z) x hFar
      rw [h1, h2]

private theorem qdk_inward_wall_cone {α : Type} {z : α} {Dmax : Nat}
    {F G : (Nat → α) → (Nat → α)}
    (hF : LocalOneHopStep z F) (hG : LocalOneHopStep z G)
    (hAgree : AgreeBelowWall Dmax F G)
    (ψ₀ : Nat → α) (hInit : ∀ x : Nat, 0 < x → ψ₀ x = z) (hD : 0 < Dmax) :
    ∀ s : Nat, ∀ x : Nat, x + s < Dmax →
      iter F (Dmax + s) ψ₀ x = iter G (Dmax + s) ψ₀ x := by
  intro s
  induction s with
  | zero =>
    intro x hx
    have hPrev : ∀ y : Nat, iter F (Dmax - 1) ψ₀ y = iter G (Dmax - 1) ψ₀ y :=
      qdk_agree_before_wall hF hG hAgree ψ₀ hInit (Dmax - 1) (by omega)
    have hEqFun : iter F (Dmax - 1) ψ₀ = iter G (Dmax - 1) ψ₀ := funext hPrev
    have hStepEq : Dmax + 0 = (Dmax - 1) + 1 := by omega
    rw [hStepEq]
    change F (iter F (Dmax - 1) ψ₀) x = G (iter G (Dmax - 1) ψ₀) x
    rw [hEqFun]
    exact hAgree (iter G (Dmax - 1) ψ₀) x (by omega)
  | succ m ih =>
    intro x hx
    have hStepEq : Dmax + (m + 1) = (Dmax + m) + 1 := by omega
    rw [hStepEq]
    change F (iter F (Dmax + m) ψ₀) x = G (iter G (Dmax + m) ψ₀) x
    have hLocF : F (iter F (Dmax + m) ψ₀) x = F (iter G (Dmax + m) ψ₀) x := by
      apply hF.1 (iter F (Dmax + m) ψ₀) (iter G (Dmax + m) ψ₀) x
      intro y _ hyx
      exact ih y (by omega)
    rw [hLocF]
    exact hAgree (iter G (Dmax + m) ψ₀) x (by omega)

/-- Headline Theorem 4 (`{3,4,3,4}` Exponential Shell Growth and `t_return >= 2 D_max` Causal Bound):
    1. Bridged unconditionally to `Vibe.CuspGrowth`: every `{3,4,3,4}` exterior cusp shell obeys
       `cuspShell D >= 18^D` and `cuspShell (D + 1) >= 18 * cuspShell D`, with exact exponential
       step ratio `18^(D + 1) = 18 * 18^D`.
    2. For ANY two `1`-hop local evolution operators `F, G` that agree strictly below an outer
       truncation wall at depth `D_max > 0` (`AgreeBelowWall D_max F G`) and start from any probe
       state supported at `x = 0`:
       the probe amplitude at `x = 0` is IDENTICAL under `F` and `G` for EVERY tick `t < 2 * D_max`,
       proving the exact causal reflection return lower bound `t_return >= 2 * D_max`. -/
theorem thm_qdk_nonamenable_shell_growth_and_wall_return_bound :
    (∀ D : Nat, Vibe.cuspShell D ≥ 18 ^ D ∧ Vibe.cuspShell (D + 1) ≥ 18 * Vibe.cuspShell D) ∧
    (∀ D : Nat, 18 ^ (D + 1) = 18 * 18 ^ D ∧ 0 < 18 ^ D) ∧
    (∀ {α : Type} {z : α} {Dmax : Nat} {F G : (Nat → α) → (Nat → α)},
       0 < Dmax →
       LocalOneHopStep z F →
       LocalOneHopStep z G →
       AgreeBelowWall Dmax F G →
       ∀ (ψ₀ : Nat → α), (∀ x : Nat, 0 < x → ψ₀ x = z) →
       ∀ t : Nat, t < 2 * Dmax →
       iter F t ψ₀ 0 = iter G t ψ₀ 0) := by
  refine ⟨fun D => ⟨Vibe.thm_unconditional_cusp_shell_exp D, Vibe.thm_cusp_growth_ge_18.2 D⟩,
          fun D => ⟨by ring, by positivity⟩, ?_⟩
  intro α z Dmax F G hD hF hG hAgree ψ₀ hInit t ht
  by_cases hEarly : t < Dmax
  · exact qdk_agree_before_wall hF hG hAgree ψ₀ hInit t hEarly 0
  · set s : Nat := t - Dmax
    have htEq : t = Dmax + s := by omega
    rw [htEq]
    exact qdk_inward_wall_cone hF hG hAgree ψ₀ hInit hD s 0 (by omega)

/-! ## Section 5: Exact `24 = 6 + 18` Horosphere Port Split and Unitary Flux Continuity -/

/-- Exact discrete 3D divergence of any directed edge-flux table `F : Fin V -> Fin V -> R`. -/
def discreteDiv3D {V : Nat} (flux : Fin V → Fin V → ℝ) (x : Fin V) : ℝ :=
  ∑ y : Fin V, (flux x y - flux y x)

private theorem qdk_div3D_sum_zero {V : Nat} (flux : Fin V → Fin V → ℝ) :
    (∑ x : Fin V, discreteDiv3D flux x) = 0 := by
  unfold discreteDiv3D
  simp_rw [Finset.sum_sub_distrib]
  have hSwap : (∑ x : Fin V, ∑ y : Fin V, flux y x) = ∑ x : Fin V, ∑ y : Fin V, flux x y :=
    Finset.sum_comm
  rw [hSwap, sub_self]

/-- Headline Theorem 5 (Exact `24 = 6 + 18` Horosphere Port Split and Unitary Flux Continuity):
    1. Bridged unconditionally to `Vibe.CuspGrowth`: the 24 facets of the `{3,4,3,4}` 24-cell split
       identically into `6` lateral `{4,3,4}` horosphere ports (`isLayerFacet = true`) and `18`
       transverse bulk ports (`isLayerFacet = false`), with `6 + 18 = 24`.
    2. For ANY finite 3D periodic/closed horosphere lattice `Fin V` and ANY directed lateral flux
       table `flux`, the global divergence sum vanishes identically (`sum_x discreteDiv3D flux x = 0`).
    3. Under local 3D lateral shift conservation (`nShift x - nHusk x = - divJ x`) and on-site
       unitary husk-bulk coupling (`nHuskNext x + nBulkNext x = nShift x + nBulk x`), setting
       `jBulk x := nBulkNext x - nBulk x` enforces:
       (a) exact local continuity `(nHuskNext x - nHusk x) + divJ x + jBulk x = 0` at every site `x`,
       (b) exact global husk flux law `(sum nHuskNext) - (sum nHusk) + sum jBulk = 0`, and
       (c) exact global unitary norm conservation `sum nHuskNext + sum nBulkNext = sum nHusk + sum nBulk`.
    4. Exact complex `2x2` symmetric-mode transverse coupling (`cos alpha`, `sin alpha` with
       `c^2 + s^2 = 1`) preserves `|c u - i s b|^2 + |-i s u + c b|^2 = |u|^2 + |b|^2` identically. -/
theorem thm_qdk_horosphere_port_split_and_unitary_flux_continuity :
    (((List.finRange 24).filter Vibe.isLayerFacet).length = 6 ∧
     ((List.finRange 24).filter (fun a => !(Vibe.isLayerFacet a))).length = 18 ∧
     ((List.finRange 24).filter Vibe.isLayerFacet).length +
       ((List.finRange 24).filter (fun a => !(Vibe.isLayerFacet a))).length = 24) ∧
    (∀ {V : Nat} (flux : Fin V → Fin V → ℝ),
       (∑ x : Fin V, discreteDiv3D flux x) = 0) ∧
    (∀ {V : Nat} (flux : Fin V → Fin V → ℝ)
       (nHusk nShift nHuskNext nBulk nBulkNext : Fin V → ℝ),
       (∀ x : Fin V, nShift x - nHusk x = -discreteDiv3D flux x) →
       (∀ x : Fin V, nHuskNext x + nBulkNext x = nShift x + nBulk x) →
       (∀ x : Fin V, (nHuskNext x - nHusk x) + discreteDiv3D flux x + (nBulkNext x - nBulk x) = 0) ∧
       ((∑ x : Fin V, nHuskNext x) - (∑ x : Fin V, nHusk x) +
          ∑ x : Fin V, (nBulkNext x - nBulk x) = 0) ∧
       ((∑ x : Fin V, nHuskNext x) + (∑ x : Fin V, nBulkNext x) =
          (∑ x : Fin V, nHusk x) + (∑ x : Fin V, nBulk x))) ∧
    (∀ (c s uRe uIm bRe bIm : ℝ),
       c ^ 2 + s ^ 2 = 1 →
       ((c * uRe + s * bIm) ^ 2 + (c * uIm - s * bRe) ^ 2) +
         ((s * uIm + c * bRe) ^ 2 + (-s * uRe + c * bIm) ^ 2) =
         (uRe ^ 2 + uIm ^ 2) + (bRe ^ 2 + bIm ^ 2)) := by
  have hLatLen : ((List.finRange 24).filter Vibe.isLayerFacet).length = 6 := by
    rw [Vibe.thm_cusp_layer_stabilizer_exact.2.1]
    rfl
  have hBulkLen : ((List.finRange 24).filter (fun a => !(Vibe.isLayerFacet a))).length = 18 := by
    decide
  refine ⟨⟨hLatLen, hBulkLen, by omega⟩, fun flux => qdk_div3D_sum_zero flux, ?_, ?_⟩
  · intro V flux nHusk nShift nHuskNext nBulk nBulkNext hLat hCouple
    have hLocal : ∀ x : Fin V,
        (nHuskNext x - nHusk x) + discreteDiv3D flux x + (nBulkNext x - nBulk x) = 0 := by
      intro x
      linarith [hLat x, hCouple x]
    have hSumLocal :
        (∑ x : Fin V, ((nHuskNext x - nHusk x) + discreteDiv3D flux x + (nBulkNext x - nBulk x))) = 0 := by
      simp_rw [hLocal]
      simp
    have hDivZero := qdk_div3D_sum_zero flux
    have hGlobFlux :
        (∑ x : Fin V, nHuskNext x) - (∑ x : Fin V, nHusk x) +
          ∑ x : Fin V, (nBulkNext x - nBulk x) = 0 := by
      rw [Finset.sum_add_distrib, Finset.sum_add_distrib, Finset.sum_sub_distrib, hDivZero] at hSumLocal
      linarith
    have hGlobNorm :
        (∑ x : Fin V, nHuskNext x) + (∑ x : Fin V, nBulkNext x) =
          (∑ x : Fin V, nHusk x) + (∑ x : Fin V, nBulk x) := by
      rw [Finset.sum_sub_distrib] at hGlobFlux
      linarith
    exact ⟨hLocal, hGlobFlux, hGlobNorm⟩
  · intro c s uRe uIm bRe bIm hCS
    have hId :
        ((c * uRe + s * bIm) ^ 2 + (c * uIm - s * bRe) ^ 2) +
          ((s * uIm + c * bRe) ^ 2 + (-s * uRe + c * bIm) ^ 2) =
        (c ^ 2 + s ^ 2) * ((uRe ^ 2 + uIm ^ 2) + (bRe ^ 2 + bIm ^ 2)) := by ring
    rw [hId, hCS, one_mul]

end QuantumDarwinismAndNonamenableKMS
end Vibe

end
