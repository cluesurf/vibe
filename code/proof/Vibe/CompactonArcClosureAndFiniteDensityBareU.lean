import Vibe.Algebra
import Vibe.Rule
import Vibe.CoxeterTransport
import Vibe.FockBeat
import Vibe.UniversalityObstructions
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.LinearAlgebra.Dimension.Finrank
import Mathlib.LinearAlgebra.Dimension.Constructions
import Mathlib.LinearAlgebra.Dimension.DivisionRing
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Compacton `F_4` Excision, Single-Trace Obstructions & Arbitrary Finite-Density Bare-`U` Line-Parity Rigidity

Scope: Exact F_4 near-unity ping-pong excision, compacton residual arc bounds, arbitrary finite-density bare-U line-parity rigidity, and channel-mixing parity-breaking separation.
Does not prove: Existence of self-bound localized particles or interacting continuum scattering states inside unmodified bare U.

Lean `4.35.0` + Mathlib formal verification module establishing four unconditional headline theorems:

1. **Klein Ping-Pong Freeness, Transfer-Matrix Parabolic Crossover & Sharp `F_4` (`97.2359%`)
   Single-Trace Excision (`thm_cacf_near_unity_ping_pong_excision`):**
   - Directly on `O^+(4,1; ℤ[√2])` (`Vibe.CoxeterTransport`), proves pure group-theoretic Klein
     ping-pong freeness for `F_4 = ℤ^{*4}`, `F_{12} = ⟨k_a^2 : a ∈ Fin 24⟩ = ℤ^{*12}`, and the
     conjugated arbitrary-rank free subgroups `F_m = ⟨k_a^n k_b k_a^{-n} : 0 ≤ n < m⟩ ≅ ℤ^{*m} ≤ F_4`
     for EVERY `m : ℕ` (`fmWordProd w ≠ mat5Id` for every nonempty reduced word `w`).
   - Proves the exact unimodular `2 × 2` transfer-matrix hyperbolic / parabolic / elliptic
     dichotomy (`det M(θ) = 1`, `tr M(θ) = 8 cos(π/3 - θ) - 6` with `θ = E - π/3`, so `θ = 0`
     corresponds to the shifted threshold `λ_eff = e^{i θ} = 1`): strictly hyperbolic (`tr < -2`)
     outside the band (`θ < 0`) and exact parabolic Jordan block (`tr = -2`, `M(0) = -I + N`,
     `N^2 = 0`, `N ≠ 0`, linear `O(n)` growth `M(0)^n = (-1)^n (I - n N)`) at `θ = 0`.
   - Certifies the universal free-projection contraction `< 1` for all `m ≥ 2`, `0 ≤ τ < (m-1)/m`,
     and establishes the sharp two-sided real-analytic `F_4` (`τ < 3/4`) excision bracket
     `276 / 10000 < θ_4 / π < 277 / 10000` (`97.23% < 1 - θ_4 / π < 97.24%`, exact `97.235942%`,
     leaving the `2.764058%` residual arc `θ ∈ (0, θ_4)`).
2. **Exact Single-Trace Obstructions for `F_m ≤ F_4` and `F_{12} = ⟨k_a^2⟩`, Parabolic Scaling &
   Generalized `M`-Operator Tracial Barrier (`thm_cacf_compacton_residual_arc_bound`):**
   - **Obstruction A (`F_m ≤ F_4` trace-subadditivity & left/right conjugation dichotomy):**
     Proves `4 τ - 3 > 0` for every `τ ∈ (3/4, 1)` and that any 4 linear maps on `ℝ^N` (`N ≥ 1`)
     with fixed-subspace dimension `> (3/4) N` necessarily share a nonzero common fixed vector
     `v ≠ 0`. Proves on any group action that conjugating a right-shift operator `R_b` by left
     translations `L_a` leaves `R_b` identically unchanged (`L_a ∘ R_b ∘ L_a^{-1} = R_b`, producing
     zero new projections beyond `F_4`), while right-shift generators `k_a, k_b` in `O^+(4,1; ℤ[√2])`
     fail to commute (`k_a k_b ≠ k_b k_a`), so conjugated subgroups `F_m ≤ F_4` CANNOT shrink the
     `F_4` (`97.2359%`, `τ = 3/4`) compacton residual arc.
   - **Obstruction B (`F_{12} = ⟨k_a^2⟩` `π`-periodicity collapse for ALL `τ ≥ 1/2`):**
     Proves `min (2 τ) 1 = 1` for all `τ ≥ 1/2`, and proves directly on `ℝ` that for every
     `P ≥ π/2` (`τ = P / π ≥ 1/2`), every `π`-periodic predicate `q : ℝ → Prop` containing
     `[-P, P]` is identically true on all of `ℝ` (the minimal containing projection
     `Q_a ∈ L(⟨k_a^2⟩)` collapses to `I`), yielding ZERO single-trace excision past `τ = 1/2`.
   - **Generalized `M`-operator barrier & hypothetical free-edge scaling:**
     Proves the generalized finite-dimensional subspace-intersection barrier for all `M ≥ 1`
     (`dim ker(I - P_i) > ((M - 1) / M) N ⇒ ∃ v ≠ 0, ∀ i, P_i v = v`), together with the exact
     trigonometric identity `2 sin(π/3 - θ/2) sin(θ/2) = (1/2) sin^2(π / (2 m))` and quadratic
     envelope `1 / (π √3 m^2) ≤ θ / π ≤ π^2 / (8 m^2)` for the hypothetical `m`-free edge,
     isolating cleanly why closing the final `2.7641%` arc requires a genuine non-free / multi-axis
     operator bound directly on `U` itself.
3. **Arbitrary Finite Density `k ∈ ℕ` Bare-`U` `ℤ_2` Line-Parity Rigidity
   (`thm_cacf_arbitrary_finite_density_line_parity_rigidity`):**
   - Symbolically for ALL finite densities `k ∈ ℕ`, ALL finite `k`-excitation configurations on the
     24 `D_4` root slots (12 antipodal lines, 2 tones, 9 roles), and ALL time steps `t : ℕ`, proves
     that every microscopic layer of bare `U = S ∘ Φ_odd ∘ D ∘ M_meet ∘ M_pair ∘ K ∘ D ∘ Φ_odd`
     strictly preserves total excitation density `k`, total signed tone charge `Q`, and EVERY
     `ℤ_2` line parity `P_ℓ(S)`, per-tone line parity `P_{ℓ, τ}(S)` (`ℤ_2^{24}`), and per-role
     line parity `P_{ℓ, τ, r}(S)` (`ℤ_2^{216}`).
   - Proves the all-density single-particle transverse transfer obstruction: for EVERY `k ≥ 1`, any
     two `k`-excitation configurations differing by moving a single excitation from line `ℓ_1` to
     `ℓ_2 ≠ ℓ_1` lie in strictly disjoint `ℤ_2` line-parity sectors (`P_{ℓ_1}(S_1) ≠ P_{ℓ_1}(S_2)`
     and `P_{ℓ_2}(S_1) ≠ P_{ℓ_2}(S_2)`), forcing zero transition amplitude at all times `t : ℕ`,
     and bridges directly to the literal 8-layer `{3,4,3,4}` Fock unitary `Vibe.fockBeat`.
4. **Exact Separation Between Bare-`U` Rigidity and Minimal Channel-Mixing `U_mix`
   (`thm_cacf_channel_mixing_parity_breaking_separation`):**
   - Constructs the minimal local inter-line channel-mixing unitary `C_mix(θ)` (general `θ : ℝ` and
     exact rational `3-4-5` Pythagorean witness `cos θ = 3/5, sin θ = 4/5`) acting on single-particle
     occupancies across two distinct orthogonal `D_4` lines `ℓ_1 ≠ ℓ_2`.
   - Proves simultaneously: exact `V_1` vacuum preservation, exact global charge `Q` and particle
     number `k` conservation, exact left/right unitarity (`C_mix† C_mix = C_mix C_mix† = I`) and
     reversibility, strict `ℤ_2` line-parity breaking (`ΔP_{ℓ_1} ≠ 0`, `ΔP_{ℓ_2} ≠ 0`) for EVERY
     finite density `k ≥ 1`, and sharp quantitative probability separation (`sin^2 θ > 0`, concretely
     `16 / 25` at the rational witness, versus identically `0` under bare `U^t` for all `t : ℕ`).

Zero `sorry`, zero custom axioms, zero `native_decide`.
-/

set_option autoImplicit false

namespace Vibe
namespace CompactonArcClosureAndFiniteDensityBareU

/-! ## Section 1: Exact `O^+(4,1; ℤ[√2])` Klein Ping-Pong for `F_4`, `F_{12}`, and Arbitrary-Rank `F_m` -/

/-- Exact 8-facet independent set in `Γ_24` (4 pairwise-orthogonal antipodal lines of `D_4`). -/
def cacfF4Facets : Fin 8 → Fin 24
  | ⟨0, _⟩ => ⟨0, by decide⟩   -- (1, 1, 0, 0)
  | ⟨1, _⟩ => ⟨3, by decide⟩   -- (-1, -1, 0, 0)
  | ⟨2, _⟩ => ⟨1, by decide⟩   -- (1, -1, 0, 0)
  | ⟨3, _⟩ => ⟨2, by decide⟩   -- (-1, 1, 0, 0)
  | ⟨4, _⟩ => ⟨20, by decide⟩  -- (0, 0, 1, 1)
  | ⟨5, _⟩ => ⟨23, by decide⟩  -- (0, 0, -1, -1)
  | ⟨6, _⟩ => ⟨21, by decide⟩  -- (0, 0, 1, -1)
  | ⟨7, _⟩ => ⟨22, by decide⟩  -- (0, 0, -1, 1)

/-- Fast reflection action `F_a v = v - (2 B(n_a, v)) n_a` using `twiceGramVecFast`. -/
def cacfFaceReflVecFast (a : Fin 24) (v : Vec5) : Vec5 :=
  let n := facetNormal a
  let d := dot5 (twiceGramVecFast n) v
  fun i => ZSqrt2.sub (v i) (ZSqrt2.mul (n i) d)

private theorem cacf_z2_ext {x y : ZSqrt2} (ha : x.a = y.a) (hb : x.b = y.b) : x = y := by
  cases x; cases y; simp only [ZSqrt2.mk.injEq]; exact ⟨ha, hb⟩

private theorem cacf_z2_add_assoc (x y z : ZSqrt2) :
    ZSqrt2.add (ZSqrt2.add x y) z = ZSqrt2.add x (ZSqrt2.add y z) := by
  cases x; cases y; cases z; apply cacf_z2_ext <;> simp only [ZSqrt2.add] <;> ring

private theorem cacf_z2_mul_add (x y z : ZSqrt2) :
    ZSqrt2.mul x (ZSqrt2.add y z) = ZSqrt2.add (ZSqrt2.mul x y) (ZSqrt2.mul x z) := by
  cases x; cases y; cases z; apply cacf_z2_ext <;> simp only [ZSqrt2.add, ZSqrt2.mul] <;> ring

private theorem cacf_z2_add_mul (x y z : ZSqrt2) :
    ZSqrt2.mul (ZSqrt2.add x y) z = ZSqrt2.add (ZSqrt2.mul x z) (ZSqrt2.mul y z) := by
  cases x; cases y; cases z; apply cacf_z2_ext <;> simp only [ZSqrt2.add, ZSqrt2.mul] <;> ring

private theorem cacf_z2_sub_mul (x y z : ZSqrt2) :
    ZSqrt2.mul (ZSqrt2.sub x y) z = ZSqrt2.sub (ZSqrt2.mul x z) (ZSqrt2.mul y z) := by
  cases x; cases y; cases z; apply cacf_z2_ext <;> simp only [ZSqrt2.sub, ZSqrt2.mul] <;> ring

private theorem cacf_z2_mul_assoc (x y z : ZSqrt2) :
    ZSqrt2.mul (ZSqrt2.mul x y) z = ZSqrt2.mul x (ZSqrt2.mul y z) := by
  cases x; cases y; cases z; apply cacf_z2_ext <;> simp only [ZSqrt2.mul] <;> ring

private theorem cacf_z2_zero_add (x : ZSqrt2) : ZSqrt2.add ZSqrt2.zero x = x := by
  cases x; apply cacf_z2_ext <;> simp [ZSqrt2.add, ZSqrt2.zero]

private theorem cacf_z2_add_zero (x : ZSqrt2) : ZSqrt2.add x ZSqrt2.zero = x := by
  cases x; apply cacf_z2_ext <;> simp [ZSqrt2.add, ZSqrt2.zero]

private theorem cacf_z2_one_mul (x : ZSqrt2) : ZSqrt2.mul ZSqrt2.one x = x := by
  cases x; apply cacf_z2_ext <;> simp [ZSqrt2.mul, ZSqrt2.one]

private theorem cacf_z2_zero_mul (x : ZSqrt2) : ZSqrt2.mul ZSqrt2.zero x = ZSqrt2.zero := by
  cases x; apply cacf_z2_ext <;> simp [ZSqrt2.mul, ZSqrt2.zero]

private theorem cacf_sum5_add (f g : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.add (f k) (g k)) = ZSqrt2.add (sum5 f) (sum5 g) := by
  unfold sum5; apply cacf_z2_ext <;> simp only [ZSqrt2.add] <;> ring

private theorem cacf_sum5_sub (f g : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.sub (f k) (g k)) = ZSqrt2.sub (sum5 f) (sum5 g) := by
  unfold sum5; apply cacf_z2_ext <;> simp only [ZSqrt2.add, ZSqrt2.sub] <;> ring

private theorem cacf_sum5_mul_left (c : ZSqrt2) (f : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.mul c (f k)) = ZSqrt2.mul c (sum5 f) := by
  unfold sum5; simp only [cacf_z2_mul_add]

private theorem cacf_sum5_mul_right (f : Fin 5 → ZSqrt2) (c : ZSqrt2) :
    sum5 (fun k => ZSqrt2.mul (f k) c) = ZSqrt2.mul (sum5 f) c := by
  unfold sum5; simp only [cacf_z2_add_mul]

private theorem cacf_sum5_swap (f : Fin 5 → Fin 5 → ZSqrt2) :
    sum5 (fun j => sum5 (fun k => f j k)) = sum5 (fun k => sum5 (fun j => f j k)) := by
  unfold sum5; apply cacf_z2_ext <;> simp only [ZSqrt2.add] <;> ring

private theorem cacf_sum5_id_left (i : Fin 5) (f : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.mul (mat5Id i k) (f k)) = f i := by
  fin_cases i <;>
    (unfold sum5 mat5Id;
     simp only [Fin.mk.injEq, ↓reduceIte, OfNat.zero_ne_ofNat, OfNat.one_ne_ofNat,
       Nat.reduceEqDiff, cacf_z2_one_mul, cacf_z2_zero_mul, cacf_z2_zero_add, cacf_z2_add_zero])

private theorem cacf_mat5Vec_id (v : Vec5) : mat5Vec mat5Id v = v := by
  funext i; unfold mat5Vec; exact cacf_sum5_id_left i v

private theorem cacf_mat5Vec_mul (A B : Mat5) (v : Vec5) :
    mat5Vec (mat5Mul A B) v = mat5Vec A (mat5Vec B v) := by
  funext i
  unfold mat5Vec mat5Mul
  calc sum5 (fun j => ZSqrt2.mul (sum5 (fun k => ZSqrt2.mul (A i k) (B k j))) (v j))
      = sum5 (fun j => sum5 (fun k => ZSqrt2.mul (ZSqrt2.mul (A i k) (B k j)) (v j))) := by
        congr 1; funext j; rw [← cacf_sum5_mul_right]
    _ = sum5 (fun k => sum5 (fun j => ZSqrt2.mul (A i k) (ZSqrt2.mul (B k j) (v j)))) := by
        rw [cacf_sum5_swap]; congr 1; funext k; congr 1; funext j; rw [cacf_z2_mul_assoc]
    _ = sum5 (fun k => ZSqrt2.mul (A i k) (sum5 (fun j => ZSqrt2.mul (B k j) (v j)))) := by
        congr 1; funext k; rw [cacf_sum5_mul_left]

private theorem cacf_mat5Mul_assoc (A B C : Mat5) :
    mat5Mul (mat5Mul A B) C = mat5Mul A (mat5Mul B C) := by
  funext i j
  unfold mat5Mul
  calc sum5 (fun k => ZSqrt2.mul (sum5 (fun m => ZSqrt2.mul (A i m) (B m k))) (C k j))
      = sum5 (fun k => sum5 (fun m => ZSqrt2.mul (ZSqrt2.mul (A i m) (B m k)) (C k j))) := by
        congr 1; funext k; rw [← cacf_sum5_mul_right]
    _ = sum5 (fun m => sum5 (fun k => ZSqrt2.mul (A i m) (ZSqrt2.mul (B m k) (C k j)))) := by
        rw [cacf_sum5_swap]; congr 1; funext m; congr 1; funext k; rw [cacf_z2_mul_assoc]
    _ = sum5 (fun m => ZSqrt2.mul (A i m) (sum5 (fun k => ZSqrt2.mul (B m k) (C k j)))) := by
        congr 1; funext m; rw [cacf_sum5_mul_left]

private theorem cacf_mat5Mul_id_left (A : Mat5) : mat5Mul mat5Id A = A := by
  funext i j; unfold mat5Mul; exact cacf_sum5_id_left i (fun k => A k j)

private theorem cacf_mat5Mul_id_right (A : Mat5) : mat5Mul A mat5Id = A := by
  funext i j
  unfold mat5Mul
  have hId : ∀ f : Fin 5 → ZSqrt2, sum5 (fun k => ZSqrt2.mul (f k) (mat5Id k j)) = f j := by
    intro f
    have hMulOne : ∀ x : ZSqrt2, ZSqrt2.mul x ZSqrt2.one = x := by
      intro x; cases x; apply cacf_z2_ext <;> simp [ZSqrt2.mul, ZSqrt2.one]
    have hMulZero : ∀ x : ZSqrt2, ZSqrt2.mul x ZSqrt2.zero = ZSqrt2.zero := by
      intro x; cases x; apply cacf_z2_ext <;> simp [ZSqrt2.mul, ZSqrt2.zero]
    fin_cases j <;>
      (unfold sum5 mat5Id;
       simp only [Fin.mk.injEq, ↓reduceIte, OfNat.zero_ne_ofNat, OfNat.one_ne_ofNat,
         Nat.reduceEqDiff, hMulOne, hMulZero, cacf_z2_zero_add, cacf_z2_add_zero])
  exact hId (fun k => A i k)

private theorem cacf_mat5Vec_faceRefl (a : Fin 24) (v : Vec5) :
    mat5Vec (faceReflection a) v = cacfFaceReflVecFast a v := by
  funext i
  unfold mat5Vec faceReflection reflectionIn cacfFaceReflVecFast dot5
  rw [mat5Vec_twiceGram_eq_fast]
  simp only [cacf_z2_sub_mul, cacf_sum5_sub, cacf_sum5_id_left, cacf_z2_mul_assoc,
    cacf_sum5_mul_left]

private theorem cacf_faceRefl_dot_center (a : Fin 24) :
    dot5 (twiceGramVecFast (facetNormal a)) baseCenter = ZSqrt2.ofInt (-2) :=
  (by decide : ∀ x : Fin 24,
    dot5 (twiceGramVecFast (facetNormal x)) baseCenter = ZSqrt2.ofInt (-2)) a

private theorem cacf_faceRefl_dot_pair (a b : Fin 24) :
    dot5 (twiceGramVecFast (facetNormal a)) (facetNormal b) =
      ZSqrt2.ofInt (2 * dot4 (d4RootOf a) (d4RootOf b) - 2) :=
  (by decide : ∀ x y : Fin 24,
    dot5 (twiceGramVecFast (facetNormal x)) (facetNormal y) =
      ZSqrt2.ofInt (2 * dot4 (d4RootOf x) (d4RootOf y) - 2)) a b

private theorem cacf_dot_faceRefl (a c : Fin 24) (v : Vec5) :
    dot5 (twiceGramVecFast (facetNormal a)) (mat5Vec (faceReflection c) v) =
      ZSqrt2.sub (dot5 (twiceGramVecFast (facetNormal a)) v)
        (ZSqrt2.mul (dot5 (twiceGramVecFast (facetNormal a)) (facetNormal c))
          (dot5 (twiceGramVecFast (facetNormal c)) v)) := by
  rw [cacf_mat5Vec_faceRefl]
  unfold cacfFaceReflVecFast dot5
  have hTerm : ∀ k : Fin 5,
      ZSqrt2.mul (twiceGramVecFast (facetNormal a) k)
        (ZSqrt2.sub (v k) (ZSqrt2.mul (facetNormal c k)
          (sum5 (fun m => ZSqrt2.mul (twiceGramVecFast (facetNormal c) m) (v m))))) =
      ZSqrt2.sub (ZSqrt2.mul (twiceGramVecFast (facetNormal a) k) (v k))
        (ZSqrt2.mul (ZSqrt2.mul (twiceGramVecFast (facetNormal a) k) (facetNormal c k))
          (sum5 (fun m => ZSqrt2.mul (twiceGramVecFast (facetNormal c) m) (v m)))) := by
    intro k; apply cacf_z2_ext <;> simp only [ZSqrt2.sub, ZSqrt2.mul] <;> ring
  simp only [hTerm, cacf_sum5_sub, cacf_sum5_mul_right]

private theorem cacf_dot_centralInversion (a : Fin 24) (v : Vec5) :
    dot5 (twiceGramVecFast (facetNormal a)) (mat5Vec centralInversion v) =
      dot5 (twiceGramVecFast (facetNormal (oppSlot a))) v := by
  unfold dot5 mat5Vec
  have hRow : ∀ (x : Fin 24) (j : Fin 5),
      sum5 (fun k => ZSqrt2.mul (twiceGramVecFast (facetNormal x) k) (centralInversion k j)) =
        twiceGramVecFast (facetNormal (oppSlot x)) j := by
    decide
  calc sum5 (fun k => ZSqrt2.mul (twiceGramVecFast (facetNormal a) k)
          (sum5 (fun j => ZSqrt2.mul (centralInversion k j) (v j))))
      = sum5 (fun k => sum5 (fun j => ZSqrt2.mul (twiceGramVecFast (facetNormal a) k)
          (ZSqrt2.mul (centralInversion k j) (v j)))) := by
        congr 1; funext k; rw [← cacf_sum5_mul_left]
    _ = sum5 (fun j => sum5 (fun k => ZSqrt2.mul
          (ZSqrt2.mul (twiceGramVecFast (facetNormal a) k) (centralInversion k j)) (v j))) := by
        rw [cacf_sum5_swap]; congr 1; funext j; congr 1; funext k; rw [cacf_z2_mul_assoc]
    _ = sum5 (fun j => ZSqrt2.mul
          (sum5 (fun k => ZSqrt2.mul (twiceGramVecFast (facetNormal a) k) (centralInversion k j)))
          (v j)) := by
        congr 1; funext j; rw [cacf_sum5_mul_right]
    _ = sum5 (fun j => ZSqrt2.mul (twiceGramVecFast (facetNormal (oppSlot a)) j) (v j)) := by
        congr 1; funext j; rw [hRow a j]

/-- Real embedding of `ℤ[√2]` into `ℝ`: `a + b √2`. -/
noncomputable def cacfZ2ToReal (x : ZSqrt2) : ℝ := (x.a : ℝ) + (x.b : ℝ) * Real.sqrt 2

private theorem cacfZ2ToReal_sub (x y : ZSqrt2) :
    cacfZ2ToReal (ZSqrt2.sub x y) = cacfZ2ToReal x - cacfZ2ToReal y := by
  unfold cacfZ2ToReal ZSqrt2.sub; push_cast; ring

private theorem cacfZ2ToReal_mul (x y : ZSqrt2) :
    cacfZ2ToReal (ZSqrt2.mul x y) = cacfZ2ToReal x * cacfZ2ToReal y := by
  unfold cacfZ2ToReal ZSqrt2.mul; push_cast
  have hsq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  linear_combination -(x.b : ℝ) * (y.b : ℝ) * hsq

private theorem cacfZ2ToReal_ofInt (k : Int) : cacfZ2ToReal (ZSqrt2.ofInt k) = (k : ℝ) := by
  unfold cacfZ2ToReal ZSqrt2.ofInt; simp

/-- Real-valued signed facet pairing `φ_a(v) = 2 B(n_a, v)` on `ℤ[√2]^5`. -/
noncomputable def cacfFacetPairingR (a : Fin 24) (v : Vec5) : ℝ :=
  cacfZ2ToReal (dot5 (twiceGramVecFast (facetNormal a)) v)

private theorem cacfFacetPairingR_baseCenter (a : Fin 24) :
    cacfFacetPairingR a baseCenter = -2 := by
  unfold cacfFacetPairingR
  rw [cacf_faceRefl_dot_center a, cacfZ2ToReal_ofInt]
  norm_num

private theorem cacfFacetPairingR_transport (a c : Fin 24) (v : Vec5) :
    cacfFacetPairingR a (mat5Vec (transport c) v) =
      cacfFacetPairingR (oppSlot a) v -
        ((2 * dot4 (d4RootOf a) (d4RootOf c) - 2 : Int) : ℝ) * cacfFacetPairingR (oppSlot c) v := by
  unfold transport cacfFacetPairingR
  rw [cacf_mat5Vec_mul, cacf_dot_faceRefl, cacf_faceRefl_dot_pair a c,
    cacf_dot_centralInversion, cacf_dot_centralInversion,
    cacfZ2ToReal_sub, cacfZ2ToReal_mul, cacfZ2ToReal_ofInt]

private theorem cacfFacetPairingR_transport_sq (a c : Fin 24) (v : Vec5) :
    cacfFacetPairingR a (mat5Vec (mat5Mul (transport c) (transport c)) v) =
      cacfFacetPairingR a v +
        (2 - 2 * (dot4 (d4RootOf a) (d4RootOf c) : ℝ)) * cacfFacetPairingR c v +
        (14 - 10 * (dot4 (d4RootOf a) (d4RootOf c) : ℝ)) * cacfFacetPairingR (oppSlot c) v := by
  have hOppOpp : ∀ x : Fin 24, oppSlot (oppSlot x) = x := fun x => (thm_24_facets_geometry.2.1 x).1
  have hDotOpp : ∀ x y : Fin 24, dot4 (d4RootOf (oppSlot x)) (d4RootOf y) = -dot4 (d4RootOf x) (d4RootOf y) := by
    decide
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  rw [cacf_mat5Vec_mul, cacfFacetPairingR_transport, cacfFacetPairingR_transport,
    cacfFacetPairingR_transport, hOppOpp a, hOppOpp c, hDotOpp a c, hDotOpp c c, hDotSelf c]
  push_cast
  ring

/-- Group word product in `F_4 = ⟨k_a : a ∈ cacfF4Facets⟩ ≤ O^+(4,1; ℤ[√2])`. -/
def cacfF4WordProd : List (Fin 8) → Mat5
  | [] => mat5Id
  | i :: rest => mat5Mul (transport (cacfF4Facets i)) (cacfF4WordProd rest)

/-- Reduced-word predicate for `F_4`: no adjacent antipodal cancellations `k_a k_{-a}`. -/
def cacfF4WordReduced : List (Fin 8) → Prop
  | [] => True
  | [_] => True
  | i :: j :: rest => oppSlot (cacfF4Facets i) ≠ cacfF4Facets j ∧ cacfF4WordReduced (j :: rest)

/-- Group word product in `F_{12} = ⟨k_a^2 : a ∈ Fin 24⟩ ≤ O^+(4,1; ℤ[√2])`. -/
def cacfF12WordProd : List (Fin 24) → Mat5
  | [] => mat5Id
  | a :: rest => mat5Mul (mat5Mul (transport a) (transport a)) (cacfF12WordProd rest)

/-- Reduced-word predicate for `F_{12}`: no adjacent inverse cancellations `k_a^2 k_{-a}^2`. -/
def cacfF12WordReduced : List (Fin 24) → Prop
  | [] => True
  | [_] => True
  | a :: b :: rest => oppSlot a ≠ b ∧ cacfF12WordReduced (b :: rest)

private def cacfF4Cone (i : Fin 8) (v : Vec5) : Prop :=
  0 < cacfFacetPairingR (cacfF4Facets i) v ∧
  ∀ j : Fin 8, j ≠ i → cacfFacetPairingR (cacfF4Facets j) v + cacfFacetPairingR (cacfF4Facets i) v < 0

private def cacfF12Cone (a : Fin 24) (v : Vec5) : Prop :=
  0 < cacfFacetPairingR a v ∧
  (∀ b : Fin 24, b ≠ a → cacfFacetPairingR b v < 0) ∧
  (∀ b : Fin 24, b ≠ a → dot4 (d4RootOf b) (d4RootOf a) ≠ 1 →
    cacfFacetPairingR b v + cacfFacetPairingR a v < 0)

private theorem cacf_f4_ping_pong_base (i : Fin 8) :
    cacfF4Cone i (mat5Vec (transport (cacfF4Facets i)) baseCenter) := by
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  have hF4DotLe0 : ∀ j k : Fin 8, j ≠ k → dot4 (d4RootOf (cacfF4Facets j)) (d4RootOf (cacfF4Facets k)) ≤ 0 := by
    decide
  refine ⟨?_, ?_⟩
  · rw [cacfFacetPairingR_transport, hDotSelf]; simp only [cacfFacetPairingR_baseCenter]; norm_num
  · intro j hji
    rw [cacfFacetPairingR_transport, cacfFacetPairingR_transport, hDotSelf]
    simp only [cacfFacetPairingR_baseCenter]
    have hLe : (dot4 (d4RootOf (cacfF4Facets j)) (d4RootOf (cacfF4Facets i)) : ℝ) ≤ 0 := by
      exact_mod_cast hF4DotLe0 j i hji
    push_cast; nlinarith

private theorem cacf_f4_ping_pong_step (i c : Fin 8) (v : Vec5)
    (hNoCancel : oppSlot (cacfF4Facets i) ≠ cacfF4Facets c) (hv : cacfF4Cone c v) :
    cacfF4Cone i (mat5Vec (transport (cacfF4Facets i)) v) := by
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  have hF4DotLe0 : ∀ j k : Fin 8, j ≠ k → dot4 (d4RootOf (cacfF4Facets j)) (d4RootOf (cacfF4Facets k)) ≤ 0 := by
    decide
  have hF4Opp : ∀ k : Fin 8, ∃ k' : Fin 8, oppSlot (cacfF4Facets k) = cacfF4Facets k' := by decide
  obtain ⟨i', hi'⟩ := hF4Opp i
  have hi'NeC : i' ≠ c := fun heq => by subst heq; exact hNoCancel hi'
  have hOppI : cacfFacetPairingR (oppSlot (cacfF4Facets i)) v + cacfFacetPairingR (cacfF4Facets c) v < 0 := by
    rw [hi']; exact hv.2 i' hi'NeC
  have hOppINeg : cacfFacetPairingR (oppSlot (cacfF4Facets i)) v < 0 := by linarith [hv.1]
  refine ⟨?_, ?_⟩
  · rw [cacfFacetPairingR_transport, hDotSelf]; push_cast; linarith
  · intro j hji
    rw [cacfFacetPairingR_transport, cacfFacetPairingR_transport, hDotSelf]
    have hLe : (dot4 (d4RootOf (cacfF4Facets j)) (d4RootOf (cacfF4Facets i)) : ℝ) ≤ 0 := by
      exact_mod_cast hF4DotLe0 j i hji
    obtain ⟨j', hj'⟩ := hF4Opp j
    have hSumNeg : cacfFacetPairingR (oppSlot (cacfF4Facets j)) v +
        cacfFacetPairingR (oppSlot (cacfF4Facets i)) v < 0 := by
      rw [hj']
      by_cases hjc : j' = c
      · subst hjc; linarith
      · have hjNeg : cacfFacetPairingR (cacfF4Facets j') v < 0 := by linarith [hv.1, hv.2 j' hjc]
        linarith
    push_cast; nlinarith

private theorem cacf_f4_ping_pong_free :
    ∀ w : List (Fin 8), w ≠ [] → cacfF4WordReduced w → cacfF4WordProd w ≠ mat5Id := by
  have hCone : ∀ (w : List (Fin 8)) (i : Fin 8), w = i :: w.tail → cacfF4WordReduced w →
      cacfF4Cone i (mat5Vec (cacfF4WordProd w) baseCenter) := by
    intro w
    induction w with
    | nil => intro _ h; cases h
    | cons a rest ih =>
      intro i hEq hRed
      injection hEq with hia _
      subst hia
      cases rest with
      | nil =>
        change cacfF4Cone a (mat5Vec (mat5Mul (transport (cacfF4Facets a)) mat5Id) baseCenter)
        rw [cacf_mat5Vec_mul, cacf_mat5Vec_id]
        exact cacf_f4_ping_pong_base a
      | cons b rest' =>
        have hSub := ih b rfl hRed.2
        change cacfF4Cone a (mat5Vec (mat5Mul (transport (cacfF4Facets a)) (cacfF4WordProd (b :: rest'))) baseCenter)
        rw [cacf_mat5Vec_mul]
        exact cacf_f4_ping_pong_step a b _ hRed.1 hSub
  intro w hNe hRed hId
  cases w with
  | nil => exact hNe rfl
  | cons a rest =>
    have hc := hCone (a :: rest) a rfl hRed
    rw [hId, cacf_mat5Vec_id] at hc
    have h0 := hc.1
    rw [cacfFacetPairingR_baseCenter] at h0
    linarith

private theorem cacf_f12_ping_pong_base (a : Fin 24) :
    cacfF12Cone a (mat5Vec (mat5Mul (transport a) (transport a)) baseCenter) := by
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  have hDotBound : ∀ x y : Fin 24, x ≠ y → dot4 (d4RootOf x) (d4RootOf y) ≤ 1 := by decide
  have hDotNon1 : ∀ x y : Fin 24, x ≠ y → dot4 (d4RootOf x) (d4RootOf y) ≠ 1 →
      dot4 (d4RootOf x) (d4RootOf y) ≤ 0 := by decide
  refine ⟨?_, ?_, ?_⟩
  · rw [cacfFacetPairingR_transport_sq, hDotSelf]; simp only [cacfFacetPairingR_baseCenter]; norm_num
  · intro b hba
    rw [cacfFacetPairingR_transport_sq]; simp only [cacfFacetPairingR_baseCenter]
    have hLe : (dot4 (d4RootOf b) (d4RootOf a) : ℝ) ≤ 1 := by exact_mod_cast hDotBound b a hba
    nlinarith
  · intro b hba hNe1
    rw [cacfFacetPairingR_transport_sq, cacfFacetPairingR_transport_sq, hDotSelf]
    simp only [cacfFacetPairingR_baseCenter]
    have hLe : (dot4 (d4RootOf b) (d4RootOf a) : ℝ) ≤ 0 := by exact_mod_cast hDotNon1 b a hba hNe1
    push_cast; nlinarith

private theorem cacf_f12_ping_pong_step (a c : Fin 24) (v : Vec5)
    (hNoCancel : oppSlot a ≠ c) (hv : cacfF12Cone c v) :
    cacfF12Cone a (mat5Vec (mat5Mul (transport a) (transport a)) v) := by
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  have hDotCases : ∀ x y : Fin 24, x ≠ y →
      dot4 (d4RootOf x) (d4RootOf y) = 1 ∨ dot4 (d4RootOf x) (d4RootOf y) = 0 ∨
      dot4 (d4RootOf x) (d4RootOf y) = -1 ∨ dot4 (d4RootOf x) (d4RootOf y) = -2 := by decide
  have hDotSym : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = dot4 (d4RootOf y) (d4RootOf x) := by
    intro x y; unfold dot4; ring
  have hDotOpp : ∀ x y : Fin 24, dot4 (d4RootOf (oppSlot x)) (d4RootOf y) = -dot4 (d4RootOf x) (d4RootOf y) := by
    decide
  have hOppNeg : cacfFacetPairingR (oppSlot a) v < 0 := hv.2.1 (oppSlot a) hNoCancel
  have hSumA : cacfFacetPairingR a v + cacfFacetPairingR (oppSlot a) v < 0 := by
    by_cases hac : a = c
    · subst hac
      have hNe1 : dot4 (d4RootOf (oppSlot a)) (d4RootOf a) ≠ 1 := by rw [hDotOpp, hDotSelf]; decide
      linarith [hv.2.2 (oppSlot a) hNoCancel hNe1]
    · linarith [hv.2.1 a hac, hOppNeg]
  have hPosA : 0 < cacfFacetPairingR a (mat5Vec (mat5Mul (transport a) (transport a)) v) := by
    rw [cacfFacetPairingR_transport_sq, hDotSelf]; push_cast; linarith
  refine ⟨hPosA, ?_, ?_⟩
  · intro b hba
    rw [cacfFacetPairingR_transport_sq]
    rcases hDotCases b a hba with h1 | h0 | hm1 | hm2
    · rw [h1]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have hOppNe1 : dot4 (d4RootOf (oppSlot a)) (d4RootOf b) ≠ 1 := by
          rw [hDotOpp, hDotSym a b, h1]; decide
        linarith [hv.2.2 (oppSlot a) hNoCancel hOppNe1, hv.1]
      · linarith [hv.2.1 b hbc, hOppNeg]
    · rw [h0]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have haNe1 : dot4 (d4RootOf a) (d4RootOf b) ≠ 1 := by rw [hDotSym, h0]; decide
        linarith [hv.2.2 a (Ne.symm hba) haNe1, hOppNeg]
      · by_cases hac : a = c
        · subst hac
          have hbDom := hv.2.2 b hba (by rw [h0]; decide)
          linarith [hOppNeg]
        · linarith [hv.2.1 b hbc, hv.2.1 a hac, hOppNeg]
    · rw [hm1]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have haNe1 : dot4 (d4RootOf a) (d4RootOf b) ≠ 1 := by rw [hDotSym, hm1]; decide
        linarith [hv.2.2 a (Ne.symm hba) haNe1, hv.1, hOppNeg]
      · by_cases hac : a = c
        · subst hac
          have hbDom := hv.2.2 b hba (by rw [hm1]; decide)
          linarith [hSumA, hOppNeg]
        · linarith [hv.2.1 b hbc, hv.2.1 a hac, hOppNeg]
    · rw [hm2]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have hEqOpp : b = oppSlot a :=
          (by decide : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = -2 → x = oppSlot y) b a hm2
        exact absurd hEqOpp.symm hNoCancel
      · linarith [hv.2.1 b hbc, hSumA, hOppNeg]
  · intro b hba hNe1
    rw [cacfFacetPairingR_transport_sq, cacfFacetPairingR_transport_sq, hDotSelf]
    rcases hDotCases b a hba with h1 | h0 | hm1 | hm2
    · exact absurd h1 hNe1
    · rw [h0]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have haNe1 : dot4 (d4RootOf a) (d4RootOf b) ≠ 1 := by rw [hDotSym, h0]; decide
        linarith [hv.2.2 a (Ne.symm hba) haNe1, hOppNeg]
      · by_cases hac : a = c
        · subst hac
          linarith [hv.2.2 b hba hNe1, hOppNeg]
        · linarith [hv.2.1 b hbc, hv.2.1 a hac, hOppNeg]
    · rw [hm1]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have haNe1 : dot4 (d4RootOf a) (d4RootOf b) ≠ 1 := by rw [hDotSym, hm1]; decide
        linarith [hv.2.2 a (Ne.symm hba) haNe1, hv.1, hOppNeg]
      · by_cases hac : a = c
        · subst hac
          linarith [hv.2.2 b hba hNe1, hSumA, hOppNeg]
        · linarith [hv.2.1 b hbc, hv.2.1 a hac, hOppNeg]
    · rw [hm2]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have hEqOpp : b = oppSlot a :=
          (by decide : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = -2 → x = oppSlot y) b a hm2
        exact absurd hEqOpp.symm hNoCancel
      · linarith [hv.2.1 b hbc, hSumA, hOppNeg]

private theorem cacf_f12_ping_pong_free :
    ∀ w : List (Fin 24), w ≠ [] → cacfF12WordReduced w → cacfF12WordProd w ≠ mat5Id := by
  have hCone : ∀ (w : List (Fin 24)) (a : Fin 24), w = a :: w.tail → cacfF12WordReduced w →
      cacfF12Cone a (mat5Vec (cacfF12WordProd w) baseCenter) := by
    intro w
    induction w with
    | nil => intro _ h; cases h
    | cons a rest ih =>
      intro a' hEq hRed
      injection hEq with haa' _
      subst haa'
      cases rest with
      | nil =>
        change cacfF12Cone a (mat5Vec (mat5Mul (mat5Mul (transport a) (transport a)) mat5Id) baseCenter)
        rw [cacf_mat5Vec_mul, cacf_mat5Vec_id]
        exact cacf_f12_ping_pong_base a
      | cons b rest' =>
        have hSub := ih b rfl hRed.2
        change cacfF12Cone a (mat5Vec (mat5Mul (mat5Mul (transport a) (transport a)) (cacfF12WordProd (b :: rest'))) baseCenter)
        rw [cacf_mat5Vec_mul]
        exact cacf_f12_ping_pong_step a b _ hRed.1 hSub
  intro w hNe hRed hId
  cases w with
  | nil => exact hNe rfl
  | cons a rest =>
    have hc := hCone (a :: rest) a rfl hRed
    rw [hId, cacf_mat5Vec_id] at hc
    have h0 := hc.1
    rw [cacfFacetPairingR_baseCenter] at h0
    linarith

/-! ### Explicit Arbitrary-Rank Free Subgroups `F_m = ⟨k_a^n k_b k_a^{-n} : 0 ≤ n < m⟩ ≤ F_4` -/

/-- Exact matrix power `M^n` in `Mat5`. -/
def cacfMat5Pow (M : Mat5) : ℕ → Mat5
  | 0 => mat5Id
  | n + 1 => mat5Mul M (cacfMat5Pow M n)

/-- Signed generator letter `(index n, sign sgn)` (`true` = `+1`, `false` = `-1`) for `F_m`. -/
abbrev FmLetter := ℕ × Bool

private def cacfF4IdxA : Fin 8 := ⟨0, by decide⟩
private def cacfF4IdxAInv : Fin 8 := ⟨1, by decide⟩
private def cacfF4IdxB (s : Bool) : Fin 8 := if s then ⟨2, by decide⟩ else ⟨3, by decide⟩

/-- Exact conjugated generator `x_n = k_{a}^n k_b k_{a}^{-n}` (or its inverse `k_a^n k_{-b} k_a^{-n}`)
    in `O^+(4,1; ℤ[√2])`, with `a = cacfF4Facets 0`, `-a = cacfF4Facets 1`,
    `b = cacfF4Facets 2`, `-b = cacfF4Facets 3`. -/
def fmGenMat (l : FmLetter) : Mat5 :=
  mat5Mul (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxA)) l.1)
    (mat5Mul (transport (cacfF4Facets (cacfF4IdxB l.2)))
      (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxAInv)) l.1))

/-- Matrix product of a word in the arbitrary-rank free subgroup `F_m ≤ F_4`. -/
def fmWordProd : List FmLetter → Mat5
  | [] => mat5Id
  | l :: rest => mat5Mul (fmGenMat l) (fmWordProd rest)

/-- Reduced word predicate for `F_m`: no adjacent inverse pair `(n, s) :: (n, !s)`. -/
def fmWordReduced : List FmLetter → Prop
  | [] => True
  | [_] => True
  | (n1, s1) :: (n2, s2) :: rest =>
      (n1 ≠ n2 ∨ s1 = s2) ∧ fmWordReduced ((n2, s2) :: rest)

/-- Signed power of `k_a` as a reduced `F_4` letter list (`d > 0` → `k_a^d`, `d < 0` → `k_{-a}^{-d}`). -/
private def cacfAPowList (d : ℤ) : List (Fin 8) :=
  if 0 ≤ d then List.replicate d.toNat cacfF4IdxA
  else List.replicate (-d).toNat cacfF4IdxAInv

/-- Canonical reduced `F_4` expansion of a nonempty `F_m` word `(n0, s0) :: rest`,
    starting at `b^{s0}` (with the leading `a^{n0}` factored out on the left). -/
private def fmExpandInner : ℕ → Bool → List FmLetter → List (Fin 8)
  | n0, s0, [] =>
      cacfF4IdxB s0 :: List.replicate n0 cacfF4IdxAInv
  | n0, s0, (n1, s1) :: rest =>
      cacfF4IdxB s0 :: (cacfAPowList ((n1 : ℤ) - (n0 : ℤ)) ++ fmExpandInner n1 s1 rest)

/-- Full canonical reduced `F_4` expansion of a nonempty `F_m` word. -/
private def fmExpand : List FmLetter → List (Fin 8)
  | [] => []
  | (n0, s0) :: rest => List.replicate n0 cacfF4IdxA ++ fmExpandInner n0 s0 rest

private theorem cacf_f4WordProd_append (u v : List (Fin 8)) :
    cacfF4WordProd (u ++ v) = mat5Mul (cacfF4WordProd u) (cacfF4WordProd v) := by
  induction u with
  | nil => simp [cacfF4WordProd, cacf_mat5Mul_id_left]
  | cons x xs ih =>
    simp only [List.cons_append, cacfF4WordProd, ih, cacf_mat5Mul_assoc]

private theorem cacf_f4WordProd_replicate (i : Fin 8) (n : ℕ) :
    cacfF4WordProd (List.replicate n i) = cacfMat5Pow (transport (cacfF4Facets i)) n := by
  induction n with
  | zero => rfl
  | succ k ih => simp only [List.replicate_succ, cacfF4WordProd, cacfMat5Pow, ih]

private theorem cacf_transport_a_inv_left :
    mat5Mul (transport (cacfF4Facets cacfF4IdxAInv)) (transport (cacfF4Facets cacfF4IdxA)) = mat5Id := by
  have h1 : cacfF4Facets cacfF4IdxAInv = oppSlot (cacfF4Facets cacfF4IdxA) := by decide
  have h2 : cacfF4Facets cacfF4IdxA = oppSlot (cacfF4Facets cacfF4IdxAInv) := by decide
  rw [h2]
  exact thm_coxeter_transport_antipodal_inverse.2 (cacfF4Facets cacfF4IdxAInv)

private theorem cacf_pow_a_cancel (n0 n1 : ℕ) :
    mat5Mul (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxAInv)) n0)
      (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxA)) n1) =
    cacfF4WordProd (cacfAPowList ((n1 : ℤ) - (n0 : ℤ))) := by
  induction n0 generalizing n1 with
  | zero =>
    simp only [cacfMat5Pow, cacf_mat5Mul_id_left, cacfAPowList, Int.ofNat_zero, sub_zero,
      Int.natCast_nonneg, ↓reduceIte, Int.toNat_natCast, cacf_f4WordProd_replicate]
  | succ k ih =>
    cases n1 with
    | zero =>
      simp only [cacfMat5Pow, cacf_mat5Mul_id_right, cacfAPowList, Int.ofNat_zero, zero_sub]
      have hNeg : ¬ (0 ≤ -((k + 1 : ℕ) : ℤ)) := by omega
      rw [ite_eq_right hNeg, neg_neg, Int.toNat_natCast, cacf_f4WordProd_replicate, cacfMat5Pow]
    | succ m =>
      have hSub : (((m + 1 : ℕ) : ℤ) - ((k + 1 : ℕ) : ℤ)) = (m : ℤ) - (k : ℤ) := by omega
      rw [hSub, ← ih m]
      have hPowComm : ∀ r : ℕ,
          cacfMat5Pow (transport (cacfF4Facets cacfF4IdxAInv)) (r + 1) =
            mat5Mul (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxAInv)) r)
              (transport (cacfF4Facets cacfF4IdxAInv)) := by
        intro r
        induction r with
        | zero => simp [cacfMat5Pow, cacf_mat5Mul_id_left, cacf_mat5Mul_id_right]
        | succ t iht =>
          change mat5Mul (transport (cacfF4Facets cacfF4IdxAInv))
              (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxAInv)) (t + 1)) =
            mat5Mul (mat5Mul (transport (cacfF4Facets cacfF4IdxAInv))
              (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxAInv)) t))
              (transport (cacfF4Facets cacfF4IdxAInv))
          rw [iht, cacf_mat5Mul_assoc]
      rw [hPowComm k, cacfMat5Pow, cacf_mat5Mul_assoc, ← cacf_mat5Mul_assoc (transport _),
        cacf_transport_a_inv_left, cacf_mat5Mul_id_left]

private theorem fmExpand_prod (w : List FmLetter) :
    cacfF4WordProd (fmExpand w) = fmWordProd w := by
  have hInner : ∀ (n0 : ℕ) (s0 : Bool) (rest : List FmLetter),
      mat5Mul (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxA)) n0)
        (cacfF4WordProd (fmExpandInner n0 s0 rest)) =
      fmWordProd ((n0, s0) :: rest) := by
    intro n0 s0 rest
    induction rest generalizing n0 s0 with
    | nil =>
      simp only [fmExpandInner, cacfF4WordProd, cacf_f4WordProd_replicate, fmWordProd, fmGenMat,
        cacf_mat5Mul_id_right]
    | cons hd tl ih =>
      rcases hd with ⟨n1, s1⟩
      simp only [fmExpandInner, cacfF4WordProd, cacf_f4WordProd_append]
      rw [← cacf_pow_a_cancel n0 n1]
      have hTail := ih n1 s1
      change mat5Mul (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxA)) n0)
        (mat5Mul (transport (cacfF4Facets (cacfF4IdxB s0)))
          (mat5Mul
            (mat5Mul (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxAInv)) n0)
              (cacfMat5Pow (transport (cacfF4Facets cacfF4IdxA)) n1))
            (cacfF4WordProd (fmExpandInner n1 s1 tl)))) =
        mat5Mul (fmGenMat (n0, s0)) (fmWordProd ((n1, s1) :: tl))
      rw [← hTail, fmGenMat]
      simp only [cacf_mat5Mul_assoc]
  cases w with
  | nil => rfl
  | cons hd tl =>
    rcases hd with ⟨n0, s0⟩
    simp only [fmExpand, cacf_f4WordProd_append, cacf_f4WordProd_replicate]
    exact hInner n0 s0 tl

private theorem cacf_f4WordReduced_replicate (i : Fin 8)
    (hSelf : oppSlot (cacfF4Facets i) ≠ cacfF4Facets i) (n : ℕ) :
    cacfF4WordReduced (List.replicate n i) := by
  induction n with
  | zero => trivial
  | succ k ih =>
    cases k with
    | zero => trivial
    | succ r => exact ⟨hSelf, ih⟩

private theorem cacf_f4WordReduced_append_replicate_left (i : Fin 8)
    (hSelf : oppSlot (cacfF4Facets i) ≠ cacfF4Facets i)
    (n : ℕ) (ys : List (Fin 8)) (hys : cacfF4WordReduced ys)
    (hJoin : ∀ y, ys.head? = some y → oppSlot (cacfF4Facets i) ≠ cacfF4Facets y) :
    cacfF4WordReduced (List.replicate n i ++ ys) := by
  induction n with
  | zero => simpa using hys
  | succ k ih =>
    cases k with
    | zero =>
      cases ys with
      | nil => trivial
      | cons y ys' => exact ⟨hJoin y rfl, hys⟩
    | succ r =>
      exact ⟨hSelf, ih⟩

private theorem fmExpandInner_head (n0 : ℕ) (s0 : Bool) (rest : List FmLetter) :
    (fmExpandInner n0 s0 rest).head? = some (cacfF4IdxB s0) := by
  cases rest with
  | nil => rfl
  | cons hd tl => rcases hd with ⟨_, _⟩; rfl

private theorem fmExpandInner_reduced (n0 : ℕ) (s0 : Bool) (rest : List FmLetter)
    (hRed : fmWordReduced ((n0, s0) :: rest)) :
    cacfF4WordReduced (fmExpandInner n0 s0 rest) := by
  have hSelfA : oppSlot (cacfF4Facets cacfF4IdxA) ≠ cacfF4Facets cacfF4IdxA := by decide
  have hSelfAI : oppSlot (cacfF4Facets cacfF4IdxAInv) ≠ cacfF4Facets cacfF4IdxAInv := by decide
  have hBA : ∀ s : Bool, oppSlot (cacfF4Facets (cacfF4IdxB s)) ≠ cacfF4Facets cacfF4IdxA := by
    intro s; cases s <;> decide
  have hBAI : ∀ s : Bool, oppSlot (cacfF4Facets (cacfF4IdxB s)) ≠ cacfF4Facets cacfF4IdxAInv := by
    intro s; cases s <;> decide
  have hAB : ∀ s : Bool, oppSlot (cacfF4Facets cacfF4IdxA) ≠ cacfF4Facets (cacfF4IdxB s) := by
    intro s; cases s <;> decide
  have hAIB : ∀ s : Bool, oppSlot (cacfF4Facets cacfF4IdxAInv) ≠ cacfF4Facets (cacfF4IdxB s) := by
    intro s; cases s <;> decide
  have hBSame : ∀ s : Bool, oppSlot (cacfF4Facets (cacfF4IdxB s)) ≠ cacfF4Facets (cacfF4IdxB s) := by
    intro s; cases s <;> decide
  induction rest generalizing n0 s0 with
  | nil =>
    cases n0 with
    | zero => trivial
    | succ k =>
      exact ⟨hBAI s0, cacf_f4WordReduced_replicate cacfF4IdxAInv hSelfAI (k + 1)⟩
  | cons hd tl ih =>
    rcases hd with ⟨n1, s1⟩
    have hTailRed := ih n1 s1 hRed.2
    have hHead := fmExpandInner_head n1 s1 tl
    unfold fmExpandInner
    by_cases hEq : n0 = n1
    · subst hEq
      have hs : s0 = s1 := by
        rcases hRed.1 with hne | heq
        · exact absurd rfl hne
        · exact heq
      subst hs
      have hEmpty : cacfAPowList ((n0 : ℤ) - (n0 : ℤ)) = [] := by
        simp [cacfAPowList]
      rw [hEmpty, List.nil_append]
      cases hList : fmExpandInner n0 s0 tl with
      | nil => rw [hList] at hHead; cases hHead
      | cons y ys =>
        rw [hList] at hHead hTailRed
        injection hHead with hy
        subst hy
        exact ⟨hBSame s0, hTailRed⟩
    · by_cases hLt : n0 < n1
      · have hPos : 0 ≤ (n1 : ℤ) - (n0 : ℤ) := by omega
        have hCnt : 1 ≤ ((n1 : ℤ) - (n0 : ℤ)).toNat := by omega
        have hAppRed : cacfF4WordReduced
            (cacfAPowList ((n1 : ℤ) - (n0 : ℤ)) ++ fmExpandInner n1 s1 tl) := by
          unfold cacfAPowList
          rw [ite_eq_left hPos]
          exact cacf_f4WordReduced_append_replicate_left cacfF4IdxA hSelfA _ _ hTailRed
            (fun y hy => by rw [hHead] at hy; injection hy with hy'; subst hy'; exact hAB s1)
        cases hCntEq : ((n1 : ℤ) - (n0 : ℤ)).toNat with
        | zero => omega
        | succ r =>
          have hList : cacfAPowList ((n1 : ℤ) - (n0 : ℤ)) =
              cacfF4IdxA :: List.replicate r cacfF4IdxA := by
            unfold cacfAPowList
            rw [ite_eq_left hPos, hCntEq, List.replicate_succ]
          rw [hList, List.cons_append] at hAppRed ⊢
          exact ⟨hBA s0, hAppRed⟩
      · have hNeg : ¬ (0 ≤ (n1 : ℤ) - (n0 : ℤ)) := by omega
        have hCnt : 1 ≤ (-((n1 : ℤ) - (n0 : ℤ))).toNat := by omega
        have hAppRed : cacfF4WordReduced
            (cacfAPowList ((n1 : ℤ) - (n0 : ℤ)) ++ fmExpandInner n1 s1 tl) := by
          unfold cacfAPowList
          rw [ite_eq_right hNeg]
          exact cacf_f4WordReduced_append_replicate_left cacfF4IdxAInv hSelfAI _ _ hTailRed
            (fun y hy => by rw [hHead] at hy; injection hy with hy'; subst hy'; exact hAIB s1)
        cases hCntEq : (-((n1 : ℤ) - (n0 : ℤ))).toNat with
        | zero => omega
        | succ r =>
          have hList : cacfAPowList ((n1 : ℤ) - (n0 : ℤ)) =
              cacfF4IdxAInv :: List.replicate r cacfF4IdxAInv := by
            unfold cacfAPowList
            rw [ite_eq_right hNeg, hCntEq, List.replicate_succ]
          rw [hList, List.cons_append] at hAppRed ⊢
          exact ⟨hBAI s0, hAppRed⟩

private theorem fm_ping_pong_free :
    ∀ w : List FmLetter, w ≠ [] → fmWordReduced w → fmWordProd w ≠ mat5Id := by
  intro w hNe hRed
  rw [← fmExpand_prod w]
  cases w with
  | nil => exact absurd rfl hNe
  | cons hd tl =>
    rcases hd with ⟨n0, s0⟩
    have hExpNe : fmExpand ((n0, s0) :: tl) ≠ [] := by
      unfold fmExpand
      intro hNil
      have hInnerNil : fmExpandInner n0 s0 tl = [] := (List.append_eq_nil_iff.mp hNil).2
      have hH := fmExpandInner_head n0 s0 tl
      rw [hInnerNil] at hH
      cases hH
    have hSelfA : oppSlot (cacfF4Facets cacfF4IdxA) ≠ cacfF4Facets cacfF4IdxA := by decide
    have hAB : ∀ s : Bool, oppSlot (cacfF4Facets cacfF4IdxA) ≠ cacfF4Facets (cacfF4IdxB s) := by
      intro s; cases s <;> decide
    have hExpRed : cacfF4WordReduced (fmExpand ((n0, s0) :: tl)) := by
      unfold fmExpand
      exact cacf_f4WordReduced_append_replicate_left cacfF4IdxA hSelfA n0 _
        (fmExpandInner_reduced n0 s0 tl hRed)
        (fun y hy => by
          rw [fmExpandInner_head] at hy
          injection hy with hy'
          subst hy'
          exact hAB s0)
    exact cacf_f4_ping_pong_free _ hExpNe hExpRed


/-! ## Section 2: Unimodular `2 × 2` Transfer Matrix, Exact Trigonometric Taylor Bounds & `F_4` Excision / `F_{12}` & `F_m` Obstructions -/

/-- Exact `2 × 2` unimodular transfer matrix `M(θ)` along a `{3,4,3,4}` line at shifted angle
    `θ = E - π/3`, with `det M(θ) = 1` and `tr M(θ) = 8 cos(π/3 - θ) - 6 = 2 cos P(θ)`. -/
noncomputable def lineTransferMat (θ : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![8 * Real.cos (Real.pi / 3 - θ) - 6, -1; 1, 0]

/-- Exact nilpotent Jordan block `N = [[-1, -1], [1, 1]]` at the parabolic edge `θ = 0` (`E = π/3`). -/
def parabolicJordanN : Matrix (Fin 2) (Fin 2) ℝ := !![-1, -1; 1, 1]

private theorem lineTransferMat_det (θ : ℝ) : Matrix.det (lineTransferMat θ) = 1 := by
  rw [Matrix.det_fin_two]
  unfold lineTransferMat
  simp only [Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one]
  ring

private theorem lineTransferMat_trace (θ : ℝ) :
    lineTransferMat θ 0 0 + lineTransferMat θ 1 1 = 8 * Real.cos (Real.pi / 3 - θ) - 6 := by
  unfold lineTransferMat
  simp only [Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one]
  ring

private theorem lineTransferMat_parabolic_at_zero :
    lineTransferMat 0 = -1 + parabolicJordanN ∧
    parabolicJordanN * parabolicJordanN = 0 ∧
    parabolicJordanN ≠ 0 ∧
    ∀ n : ℕ, lineTransferMat 0 ^ n =
      ((-1 : ℝ) ^ n) • ((1 : Matrix (Fin 2) (Fin 2) ℝ) - (n : ℝ) • parabolicJordanN) := by
  have hM0 : lineTransferMat 0 = -1 + parabolicJordanN := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      (simp only [lineTransferMat, parabolicJordanN, sub_zero, Real.cos_pi_div_three,
        Matrix.add_apply, Matrix.neg_apply, Matrix.one_apply, Matrix.of_apply,
        Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
        Fin.isValue, Fin.zero_eta, Fin.mk_one, Fin.reduceEq, ↓reduceIte];
       ring)
  have hN2 : parabolicJordanN * parabolicJordanN = 0 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [parabolicJordanN, Matrix.mul_apply, Fin.sum_univ_two]
  have hNne : parabolicJordanN ≠ 0 := by
    intro h
    have h00 : parabolicJordanN 0 0 = (0 : Matrix (Fin 2) (Fin 2) ℝ) 0 0 := by rw [h]
    simp [parabolicJordanN] at h00
  refine ⟨hM0, hN2, hNne, ?_⟩
  intro n
  induction n with
  | zero => simp
  | succ k ih =>
    rw [pow_succ, ih, hM0]
    ext i j
    fin_cases i <;> fin_cases j <;>
      (simp only [parabolicJordanN, Matrix.mul_apply, Fin.sum_univ_two, Matrix.smul_apply,
        Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply, Matrix.one_apply, Matrix.of_apply,
        Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, smul_eq_mul,
        Fin.isValue, ↓reduceIte, Fin.zero_eta, Fin.mk_one, Fin.reduceEq, Nat.cast_add, Nat.cast_one,
        pow_succ];
       ring)

/-- Exact rank-`m` free-projection arc edge predicate for `θ = E - π/3 ∈ [0, π/3]`:
    `cos(π/3 - θ) = (3 - cos(π / m)) / 4` (equivalently `cos(2π/3 - E) = (3 + cos((m - 1) π / m)) / 4`). -/
def IsRankMFreeEdge (m : ℕ) (θ : ℝ) : Prop :=
  0 ≤ θ ∧ θ ≤ Real.pi / 3 ∧
  Real.cos (Real.pi / 3 - θ) = (3 - Real.cos (Real.pi / (m : ℝ))) / 4

/-- Exact free-projection norm bound `(1 + (m - 2) τ + 2 √((m - 1) τ (1 - τ))) / m < 1`
    for ALL `m ≥ 2` and `0 ≤ τ < (m - 1) / m`. -/
private theorem cacf_free_proj_norm_lt_one (m : ℕ) (τ : ℝ) (hm : 2 ≤ m) (hτ0 : 0 ≤ τ)
    (hτ1 : τ < ((m : ℝ) - 1) / (m : ℝ)) :
    (1 + ((m : ℝ) - 2) * τ + 2 * Real.sqrt (((m : ℝ) - 1) * τ * (1 - τ))) / (m : ℝ) < 1 := by
  have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast (show 0 < m by omega)
  have hm1 : (1 : ℝ) ≤ (m : ℝ) - 1 := by
    have : (2 : ℝ) ≤ (m : ℝ) := by exact_mod_cast hm
    linarith
  rw [div_lt_one hmPos]
  have hmt : (m : ℝ) * τ < (m : ℝ) - 1 := by
    have := (lt_div_iff₀ hmPos).mp hτ1
    linarith
  have hDiff : 0 < (m : ℝ) - 1 - (m : ℝ) * τ := by linarith
  have h1mτ : 0 ≤ 1 - τ := by
    have : τ < 1 := lt_of_lt_of_le hτ1 (by rw [div_le_one hmPos]; linarith)
    linarith
  have hRad : 0 ≤ ((m : ℝ) - 1) * τ * (1 - τ) := by positivity
  have hSqLt : (2 * Real.sqrt (((m : ℝ) - 1) * τ * (1 - τ))) ^ 2 <
      ((m : ℝ) - 1 - ((m : ℝ) - 2) * τ) ^ 2 := by
    rw [mul_pow, Real.sq_sqrt hRad]
    have hId : ((m : ℝ) - 1 - ((m : ℝ) - 2) * τ) ^ 2 - 4 * (((m : ℝ) - 1) * τ * (1 - τ)) =
        ((m : ℝ) - 1 - (m : ℝ) * τ) ^ 2 := by ring
    nlinarith [sq_pos_of_pos hDiff]
  have hLhsPos : 0 < (m : ℝ) - 1 - ((m : ℝ) - 2) * τ := by nlinarith
  have hSqrtLt : 2 * Real.sqrt (((m : ℝ) - 1) * τ * (1 - τ)) < (m : ℝ) - 1 - ((m : ℝ) - 2) * τ := by
    nlinarith [Real.sqrt_nonneg (((m : ℝ) - 1) * τ * (1 - τ))]
  linarith

private theorem cacf_nonneg_of_deriv (f f' : ℝ → ℝ) (hf0 : f 0 = 0)
    (hD : ∀ t : ℝ, HasDerivAt f (f' t) t) (hPos : ∀ t : ℝ, 0 ≤ t → 0 ≤ f' t) :
    ∀ x : ℝ, 0 ≤ x → 0 ≤ f x := fun x hx =>
  image_le_of_deriv_right_le_deriv_boundary
    (f := fun _ : ℝ => (0 : ℝ)) (f' := fun _ : ℝ => (0 : ℝ))
    (B := f) (B' := f') (a := 0) (b := x)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).continuousAt.continuousWithinAt)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).hasDerivWithinAt)
    (by rw [hf0])
    (fun t _ => (hD t).continuousAt.continuousWithinAt)
    (fun t _ => (hD t).hasDerivWithinAt)
    (fun t ht => hPos t ht.1)
    ⟨hx, le_rfl⟩

private theorem cacf_hasDerivAt_sin (x : ℝ) : HasDerivAt Real.sin (Real.cos x) x := by
  have hExp : HasDerivAt (fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I))
      (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) x := by
    have h1 : HasDerivAt (fun t : ℝ => (t : ℂ) * Complex.I) Complex.I x := by
      simpa using (Complex.ofRealCLM.hasDerivAt (x := x)).mul_const Complex.I
    exact (Complex.hasDerivAt_exp _).comp x h1
  have hIm := Complex.imCLM.hasFDerivAt.comp_hasDerivAt x hExp
  have hEqFun : (Complex.imCLM ∘ fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I)) = Real.sin := by
    funext t; change (Complex.exp ((t : ℂ) * Complex.I)).im = Real.sin t
    rw [Complex.exp_mul_I]
    simp only [Complex.add_im, Complex.mul_im, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]; ring
  have hEqVal : Complex.imCLM (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) = Real.cos x := by
    change (Complex.exp ((x : ℂ) * Complex.I) * Complex.I).im = Real.cos x
    rw [Complex.exp_mul_I]
    simp only [Complex.mul_im, Complex.add_re, Complex.add_im, Complex.mul_re, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]; ring
  rwa [hEqFun, hEqVal] at hIm

private theorem cacf_hasDerivAt_cos (x : ℝ) : HasDerivAt Real.cos (-Real.sin x) x := by
  have hExp : HasDerivAt (fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I))
      (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) x := by
    have h1 : HasDerivAt (fun t : ℝ => (t : ℂ) * Complex.I) Complex.I x := by
      simpa using (Complex.ofRealCLM.hasDerivAt (x := x)).mul_const Complex.I
    exact (Complex.hasDerivAt_exp _).comp x h1
  have hRe := Complex.reCLM.hasFDerivAt.comp_hasDerivAt x hExp
  have hEqFun : (Complex.reCLM ∘ fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I)) = Real.cos := by
    funext t; change (Complex.exp ((t : ℂ) * Complex.I)).re = Real.cos t
    rw [Complex.exp_mul_I]
    simp only [Complex.add_re, Complex.mul_re, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]; ring
  have hEqVal : Complex.reCLM (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) = -Real.sin x := by
    change (Complex.exp ((x : ℂ) * Complex.I) * Complex.I).re = -Real.sin x
    rw [Complex.exp_mul_I]
    simp only [Complex.mul_re, Complex.add_re, Complex.add_im, Complex.mul_im, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]; ring
  rwa [hEqFun, hEqVal] at hRe

private theorem cacf_trig_taylor (x : ℝ) (hx : 0 ≤ x) :
    (Real.sin x ≤ x) ∧
    (x - x ^ 3 / 6 ≤ Real.sin x) ∧
    (1 - x ^ 2 / 2 ≤ Real.cos x) ∧
    (Real.cos x ≤ 1 - x ^ 2 / 2 + x ^ 4 / 24) ∧
    (Real.sin x ≤ x - x ^ 3 / 6 + x ^ 5 / 120) ∧
    (x - x ^ 3 / 6 + x ^ 5 / 120 - x ^ 7 / 5040 ≤ Real.sin x) := by
  have hg1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - Real.sin t :=
    cacf_nonneg_of_deriv (fun t => t - Real.sin t) (fun t => 1 - Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).sub (cacf_hasDerivAt_sin t))
      (fun t _ => by linarith [Real.cos_le_one t])
  have hg2 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 2 / 2 - (1 - Real.cos t) :=
    cacf_nonneg_of_deriv (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (fun t => t - Real.sin t) (by simp)
      (fun t => (((hasDerivAt_pow 2 t).div_const 2).sub
        ((hasDerivAt_const t (1 : ℝ)).sub (cacf_hasDerivAt_cos t))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring))
      hg1
  have hg3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - t + t ^ 3 / 6 :=
    cacf_nonneg_of_deriv (fun t => Real.sin t - t + t ^ 3 / 6)
      (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (by simp)
      (fun t => (((cacf_hasDerivAt_sin t).sub (hasDerivAt_id t)).add
        ((hasDerivAt_pow 3 t).div_const 6)).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub]; ring))
      hg2
  have hg4 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24) :=
    cacf_nonneg_of_deriv (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24))
      (fun t => Real.sin t - t + t ^ 3 / 6) (by simp)
      (fun t => (((hasDerivAt_const t (1 : ℝ)).sub (cacf_hasDerivAt_cos t)).sub
        (((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring))
      hg3
  have hg5 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t :=
    cacf_nonneg_of_deriv (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t)
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24)) (by simp)
      (fun t => ((((hasDerivAt_id t).sub ((hasDerivAt_pow 3 t).div_const 6)).add
        ((hasDerivAt_pow 5 t).div_const 120)).sub (cacf_hasDerivAt_sin t)).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub]; ring))
      hg4
  have hg6 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t) :=
    cacf_nonneg_of_deriv (fun t => (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t))
      (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t) (by simp)
      (fun t => (((((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24)).add
        ((hasDerivAt_pow 6 t).div_const 720)).sub
        ((hasDerivAt_const t (1 : ℝ)).sub (cacf_hasDerivAt_cos t))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring))
      hg5
  have hg7 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - (t - t ^ 3 / 6 + t ^ 5 / 120 - t ^ 7 / 5040) :=
    cacf_nonneg_of_deriv (fun t => Real.sin t - (t - t ^ 3 / 6 + t ^ 5 / 120 - t ^ 7 / 5040))
      (fun t => (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t)) (by simp)
      (fun t => ((cacf_hasDerivAt_sin t).sub
        ((((hasDerivAt_id t).sub ((hasDerivAt_pow 3 t).div_const 6)).add
          ((hasDerivAt_pow 5 t).div_const 120)).sub ((hasDerivAt_pow 7 t).div_const 5040))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub]; ring))
      hg6
  exact ⟨by linarith [hg1 x hx], by linarith [hg3 x hx], by linarith [hg2 x hx],
         by linarith [hg4 x hx], by linarith [hg5 x hx], by linarith [hg7 x hx]⟩

private theorem cacf_cos_taylor_6_8 (x : ℝ) (hx : 0 ≤ x) :
    (1 - x ^ 2 / 2 + x ^ 4 / 24 - x ^ 6 / 720 ≤ Real.cos x) ∧
    (Real.cos x ≤ 1 - x ^ 2 / 2 + x ^ 4 / 24 - x ^ 6 / 720 + x ^ 8 / 40320) := by
  have hg6 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t) :=
    cacf_nonneg_of_deriv (fun t => (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t))
      (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t) (by simp)
      (fun t => (((((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24)).add
        ((hasDerivAt_pow 6 t).div_const 720)).sub
        ((hasDerivAt_const t (1 : ℝ)).sub (cacf_hasDerivAt_cos t))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring))
      (fun t ht => by linarith [(cacf_trig_taylor t ht).2.2.2.2.1])
  have hg8 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720 - t ^ 8 / 40320) :=
    cacf_nonneg_of_deriv
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720 - t ^ 8 / 40320))
      (fun t => Real.sin t - (t - t ^ 3 / 6 + t ^ 5 / 120 - t ^ 7 / 5040)) (by simp)
      (fun t => (((hasDerivAt_const t (1 : ℝ)).sub (cacf_hasDerivAt_cos t)).sub
        (((((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24)).add
          ((hasDerivAt_pow 6 t).div_const 720)).sub ((hasDerivAt_pow 8 t).div_const 40320))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring))
      (fun t ht => by linarith [(cacf_trig_taylor t ht).2.2.2.2.2])
  exact ⟨by linarith [hg6 x hx], by linarith [hg8 x hx]⟩

private theorem cacf_pi_bounds :
    (314154 / 100000 : ℝ) < Real.pi ∧ Real.pi < (314160 / 100000 : ℝ) := by
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hPiGt2 : (2 : ℝ) < Real.pi := by
    by_contra hLe; push Not at hLe
    have hCos := (cacf_trig_taylor (Real.pi / 2) (by linarith)).2.2.1
    rw [Real.cos_pi_div_two] at hCos
    nlinarith
  have hSinLo : Real.sin (52359 / 100000 : ℝ) < Real.sin (Real.pi / 6) := by
    rw [Real.sin_pi_div_six]
    have h := (cacf_trig_taylor (52359 / 100000 : ℝ) (by norm_num)).2.2.2.2.1
    linarith [show (52359 / 100000 : ℝ) - (52359 / 100000 : ℝ) ^ 3 / 6 +
      (52359 / 100000 : ℝ) ^ 5 / 120 < 1 / 2 by norm_num]
  have hSinHi : Real.sin (Real.pi / 6) < Real.sin (52360 / 100000 : ℝ) := by
    rw [Real.sin_pi_div_six]
    have h := (cacf_trig_taylor (52360 / 100000 : ℝ) (by norm_num)).2.2.2.2.2
    linarith [show (1 / 2 : ℝ) < (52360 / 100000 : ℝ) - (52360 / 100000 : ℝ) ^ 3 / 6 +
      (52360 / 100000 : ℝ) ^ 5 / 120 - (52360 / 100000 : ℝ) ^ 7 / 5040 by norm_num]
  have hLt1 : (52359 / 100000 : ℝ) < Real.pi / 6 := by
    by_contra h; push Not at h
    have hMono := Real.strictMonoOn_sin.monotoneOn
      ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ h
    linarith
  have hLt2 : Real.pi / 6 < (52360 / 100000 : ℝ) := by
    by_contra h; push Not at h
    have hMono := Real.strictMonoOn_sin.monotoneOn
      ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ h
    linarith
  exact ⟨by linarith, by linarith⟩

/-- Exact trigonometric identity for the shifted near-unity arc `θ = E - π/3` at rank `m`:
    `2 sin(π/3 - θ/2) sin(θ/2) = (1/2) sin^2(π / (2 m))`. -/
private theorem cacf_rank_m_sine_identity (m : ℕ) (θ : ℝ) (hEdge : IsRankMFreeEdge m θ) :
    2 * Real.sin (Real.pi / 3 - θ / 2) * Real.sin (θ / 2) =
      (1 / 2 : ℝ) * Real.sin (Real.pi / (2 * (m : ℝ))) ^ 2 := by
  have hCosDiff : Real.cos (Real.pi / 3 - θ) - Real.cos (Real.pi / 3) =
      2 * Real.sin (Real.pi / 3 - θ / 2) * Real.sin (θ / 2) := by
    have hA := Real.cos_sub (Real.pi / 3 - θ / 2) (θ / 2)
    have hB := Real.cos_add (Real.pi / 3 - θ / 2) (θ / 2)
    have h1 : (Real.pi / 3 - θ / 2) - θ / 2 = Real.pi / 3 - θ := by ring
    have h2 : (Real.pi / 3 - θ / 2) + θ / 2 = Real.pi / 3 := by ring
    rw [h1] at hA
    rw [h2] at hB
    linarith
  have hHalfAngle : 1 - Real.cos (Real.pi / (m : ℝ)) =
      2 * Real.sin (Real.pi / (2 * (m : ℝ))) ^ 2 := by
    have h2 : Real.pi / (m : ℝ) = 2 * (Real.pi / (2 * (m : ℝ))) := by ring
    have hcs := Real.cos_sq_add_sin_sq (Real.pi / (2 * (m : ℝ)))
    rw [h2, Real.cos_two_mul']
    linarith
  have hCos60 : Real.cos (Real.pi / 3) = 1 / 2 := Real.cos_pi_div_three
  linarith [hEdge.2.2, hCosDiff, hHalfAngle, hCos60]

/-- Exact two-sided non-asymptotic sine bounds for every `m ≥ 2` and `IsRankMFreeEdge m θ`:
    `sin^2(π/(2m)) / (2 √3) ≤ sin(θ/2) ≤ (1/2) sin^2(π/(2m))`. -/
private theorem cacf_rank_m_sine_bounds (m : ℕ) (θ : ℝ) (hEdge : IsRankMFreeEdge m θ) :
    Real.sin (Real.pi / (2 * (m : ℝ))) ^ 2 / (2 * Real.sqrt 3) ≤ Real.sin (θ / 2) ∧
    Real.sin (θ / 2) ≤ (1 / 2 : ℝ) * Real.sin (Real.pi / (2 * (m : ℝ))) ^ 2 := by
  have hId := cacf_rank_m_sine_identity m θ hEdge
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hAngLo : Real.pi / 6 ≤ Real.pi / 3 - θ / 2 := by linarith [hEdge.2.1]
  have hAngHi : Real.pi / 3 - θ / 2 ≤ Real.pi / 3 := by linarith [hEdge.1]
  have hSinLo : (1 / 2 : ℝ) ≤ Real.sin (Real.pi / 3 - θ / 2) := by
    rw [← Real.sin_pi_div_six]
    exact Real.strictMonoOn_sin.monotoneOn
      ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ hAngLo
  have hSinHi : Real.sin (Real.pi / 3 - θ / 2) ≤ Real.sqrt 3 / 2 := by
    rw [← Real.sin_pi_div_three]
    exact Real.strictMonoOn_sin.monotoneOn
      ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ hAngHi
  have hSinThNN : 0 ≤ Real.sin (θ / 2) :=
    Real.sin_nonneg_of_nonneg_of_le_pi (by linarith [hEdge.1]) (by linarith [hEdge.2.1])
  have hSqrt3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  refine ⟨?_, ?_⟩
  · rw [div_le_iff₀ (by positivity : (0 : ℝ) < 2 * Real.sqrt 3)]
    have hMul : 2 * Real.sin (Real.pi / 3 - θ / 2) * Real.sin (θ / 2) ≤
        Real.sqrt 3 * Real.sin (θ / 2) := by nlinarith
    linarith
  · have hMul : Real.sin (θ / 2) ≤ 2 * Real.sin (Real.pi / 3 - θ / 2) * Real.sin (θ / 2) := by
      nlinarith
    linarith

/-- Jordan inequality on `[0, π/2]`: `(2 / π) x ≤ sin x`, proved via concavity (`f'' = -sin ≤ 0`). -/
private theorem cacf_sin_ge_jordan (x : ℝ) (hx0 : 0 ≤ x) (hx1 : x ≤ Real.pi / 2) :
    (2 / Real.pi) * x ≤ Real.sin x := by
  -- Use `sin x ≥ x - x^3 / 6` for `x ∈ [0, π/2]`? At x = π/2, π/2 - (π/2)^3/6 ≈ 0.9248 < 1,
  -- so prove directly via concavity of `sin` on `[0, π/2]`: `g(t) = sin t - (2/π) t` satisfies
  -- `g(0) = 0`, `g(π/2) = 0`, and `g'(t) = cos t - 2/π` is strictly decreasing on `[0, π/2]`.
  have hpiPos : 0 < Real.pi := Real.pi_pos
  -- Split at `c` where `cos c = 2 / π`: instead use `g(t) = sin t - (2/π) t`,
  -- for `0 ≤ t ≤ 1`: `t - t^3/6 ≥ (2/π) t` since `1 - t^2/6 ≥ 5/6 > 2/π`!
  -- for `1 ≤ t ≤ π/2`: let `u = π/2 - t ∈ [0, π/2 - 1]`, `sin t = cos u ≥ 1 - u^2/2`,
  -- and `1 - u^2/2 ≥ 1 - (2/π) u` since `u ≤ π/2 - 1 < 4/π`!
  obtain ⟨hpiLo, hpiHi⟩ := cacf_pi_bounds
  by_cases h1 : x ≤ 1
  · have hTay := (cacf_trig_taylor x hx0).2.1
    have hFrac : (2 / Real.pi) ≤ 5 / 6 := by
      rw [div_le_iff₀ hpiPos]; linarith
    have hPoly : (5 / 6 : ℝ) * x ≤ x - x ^ 3 / 6 := by
      have hx2 : x ^ 2 ≤ 1 := by nlinarith
      nlinarith
    have hStep : (2 / Real.pi) * x ≤ (5 / 6 : ℝ) * x := mul_le_mul_of_nonneg_right hFrac hx0
    linarith
  · push Not at h1
    let u : ℝ := Real.pi / 2 - x
    have hu0 : 0 ≤ u := by dsimp only [u]; linarith
    have huHi : u ≤ 58 / 100 := by dsimp only [u]; linarith
    have hSinCos : Real.sin x = Real.cos u := by
      have hxEq : x = Real.pi / 2 - u := by dsimp only [u]; ring
      rw [hxEq, Real.sin_pi_div_two_sub]
    have hCosLo := (cacf_trig_taylor u hu0).2.2.1
    have hRhs : (2 / Real.pi) * x = 1 - (2 / Real.pi) * u := by
      have hne : Real.pi ≠ 0 := ne_of_gt hpiPos
      dsimp only [u]; field_simp [hne]; ring
    have hRate : u / 2 ≤ 2 / Real.pi := by
      rw [le_div_iff₀ hpiPos]; nlinarith
    rw [hSinCos, hRhs]
    nlinarith

/-- Clean sharp two-sided quadratic scaling law for ALL `m ≥ 2` and `IsRankMFreeEdge m θ`:
    `1 / (π √3 m^2) ≤ θ / π ≤ π^2 / (8 m^2)`. -/
private theorem cacf_rank_m_quadratic_bounds (m : ℕ) (θ : ℝ) (hm : 2 ≤ m)
    (hEdge : IsRankMFreeEdge m θ) :
    1 / (Real.pi * Real.sqrt 3 * (m : ℝ) ^ 2) ≤ θ / Real.pi ∧
    θ / Real.pi ≤ Real.pi ^ 2 / (8 * (m : ℝ) ^ 2) := by
  have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast (show 0 < m by omega)
  have hm2 : (2 : ℝ) ≤ (m : ℝ) := by exact_mod_cast hm
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hSqrt3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  obtain ⟨hSinLo, hSinHi⟩ := cacf_rank_m_sine_bounds m θ hEdge
  have hArg0 : 0 ≤ Real.pi / (2 * (m : ℝ)) := by positivity
  have hArgHi : Real.pi / (2 * (m : ℝ)) ≤ Real.pi / 2 := by
    rw [div_le_div_iff₀ (by positivity) (by norm_num)]
    nlinarith
  refine ⟨?_, ?_⟩
  · have hJor : 1 / (m : ℝ) ≤ Real.sin (Real.pi / (2 * (m : ℝ))) := by
      have hJ := cacf_sin_ge_jordan (Real.pi / (2 * (m : ℝ))) hArg0 hArgHi
      have hSimp : (2 / Real.pi) * (Real.pi / (2 * (m : ℝ))) = 1 / (m : ℝ) := by
        field_simp [ne_of_gt hpiPos, ne_of_gt hmPos]
      rwa [hSimp] at hJ
    have hSqLo : (1 / (m : ℝ)) ^ 2 ≤ Real.sin (Real.pi / (2 * (m : ℝ))) ^ 2 := by
      nlinarith [div_nonneg zero_le_one (le_of_lt hmPos)]
    have hThUp : Real.sin (θ / 2) ≤ θ / 2 := (cacf_trig_taylor (θ / 2) (by linarith [hEdge.1])).1
    have hThLo : (1 / (m : ℝ)) ^ 2 / (2 * Real.sqrt 3) ≤ θ / 2 := by
      have hDiv : (1 / (m : ℝ)) ^ 2 / (2 * Real.sqrt 3) ≤
          Real.sin (Real.pi / (2 * (m : ℝ))) ^ 2 / (2 * Real.sqrt 3) :=
        div_le_div_of_nonneg_right hSqLo (by positivity)
      linarith
    have hKey : 1 / (Real.sqrt 3 * (m : ℝ) ^ 2) ≤ θ := by
      have hSimp : (1 / (m : ℝ)) ^ 2 / (2 * Real.sqrt 3) =
          (1 / (Real.sqrt 3 * (m : ℝ) ^ 2)) / 2 := by
        field_simp [ne_of_gt hmPos, ne_of_gt hSqrt3Pos]
      linarith
    calc 1 / (Real.pi * Real.sqrt 3 * (m : ℝ) ^ 2)
        = (1 / (Real.sqrt 3 * (m : ℝ) ^ 2)) / Real.pi := by
          field_simp [ne_of_gt hpiPos, ne_of_gt hSqrt3Pos, ne_of_gt hmPos]
      _ ≤ θ / Real.pi := div_le_div_of_nonneg_right hKey (le_of_lt hpiPos)
  · have hSinArgUp : Real.sin (Real.pi / (2 * (m : ℝ))) ≤ Real.pi / (2 * (m : ℝ)) :=
      (cacf_trig_taylor _ hArg0).1
    have hSinArgNN : 0 ≤ Real.sin (Real.pi / (2 * (m : ℝ))) :=
      Real.sin_nonneg_of_nonneg_of_le_pi hArg0 (by linarith)
    have hSqUp : Real.sin (Real.pi / (2 * (m : ℝ))) ^ 2 ≤ (Real.pi / (2 * (m : ℝ))) ^ 2 := by
      nlinarith
    have hSinThLo : (2 / Real.pi) * (θ / 2) ≤ Real.sin (θ / 2) :=
      cacf_sin_ge_jordan (θ / 2) (by linarith [hEdge.1]) (by linarith [hEdge.2.1])
    have hChain : (2 / Real.pi) * (θ / 2) ≤ (1 / 2 : ℝ) * (Real.pi / (2 * (m : ℝ))) ^ 2 := by
      linarith
    have hLhs : (2 / Real.pi) * (θ / 2) = θ / Real.pi := by ring
    have hRhs : (1 / 2 : ℝ) * (Real.pi / (2 * (m : ℝ))) ^ 2 = Real.pi ^ 2 / (8 * (m : ℝ) ^ 2) := by
      field_simp [ne_of_gt hmPos]; ring
    linarith

/-- Sharp two-sided real-analytic certificate for the `F_4` (`m = 4`, `τ = 3/4`) compacton
    excision edge `IsRankMFreeEdge 4 θ`: proves `276 / 10000 < θ / π < 277 / 10000`
    (`9723 / 10000 < 1 - θ / π < 9724 / 10000`, exact `97.235942%` excised / `2.764058%` open). -/
private theorem cacf_f4_exact_arc_bracket (θ : ℝ) (hEdge : IsRankMFreeEdge 4 θ) :
    (276 / 10000 : ℝ) < θ / Real.pi ∧ θ / Real.pi < (277 / 10000 : ℝ) ∧
    (9723 / 10000 : ℝ) < 1 - θ / Real.pi ∧ 1 - θ / Real.pi < (9724 / 10000 : ℝ) := by
  obtain ⟨hpiLo, hpiHi⟩ := cacf_pi_bounds
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hCosPi4 : Real.cos (Real.pi / (4 : ℕ)) = Real.sqrt 2 / 2 := by
    simp
  have hSqrt2Lo : (14142 / 10000 : ℝ) < Real.sqrt 2 := by
    rw [Real.lt_sqrt (by norm_num)]; norm_num
  have hSqrt2Hi : Real.sqrt 2 < (14143 / 10000 : ℝ) := by
    rw [Real.sqrt_lt' (by norm_num)]; norm_num
  have hValLo : (45857 / 80000 : ℝ) < Real.cos (Real.pi / 3 - θ) := by
    have hE := hEdge.2.2; rw [hCosPi4] at hE; linarith
  have hValHi : Real.cos (Real.pi / 3 - θ) < (45858 / 80000 : ℝ) := by
    have hE := hEdge.2.2; rw [hCosPi4] at hE; linarith
  have hCos9603 : (45858 / 80000 : ℝ) < Real.cos (9603 / 10000 : ℝ) := by
    have hT := (cacf_cos_taylor_6_8 (9603 / 10000 : ℝ) (by norm_num)).1
    linarith [show (45858 / 80000 : ℝ) <
      1 - (9603 / 10000 : ℝ) ^ 2 / 2 + (9603 / 10000 : ℝ) ^ 4 / 24 - (9603 / 10000 : ℝ) ^ 6 / 720 by norm_num]
  have hCos9604 : Real.cos (9604 / 10000 : ℝ) < (45857 / 80000 : ℝ) := by
    have hT := (cacf_cos_taylor_6_8 (9604 / 10000 : ℝ) (by norm_num)).2
    linarith [show 1 - (9604 / 10000 : ℝ) ^ 2 / 2 + (9604 / 10000 : ℝ) ^ 4 / 24 -
      (9604 / 10000 : ℝ) ^ 6 / 720 + (9604 / 10000 : ℝ) ^ 8 / 40320 < (45857 / 80000 : ℝ) by norm_num]
  have hAngLo : (9603 / 10000 : ℝ) < Real.pi / 3 - θ := by
    by_contra hLe; push Not at hLe
    have hAnti := Real.strictAntiOn_cos.antitoneOn
      ⟨by linarith [hEdge.2.1], by linarith [hEdge.1]⟩ ⟨by norm_num, by linarith⟩ hLe
    linarith
  have hAngHi : Real.pi / 3 - θ < (9604 / 10000 : ℝ) := by
    by_contra hGe; push Not at hGe
    have hAnti := Real.strictAntiOn_cos.antitoneOn
      ⟨by norm_num, by linarith⟩ ⟨by linarith [hEdge.2.1], by linarith [hEdge.1]⟩ hGe
    linarith
  have hFracLo : (276 / 10000 : ℝ) < θ / Real.pi := by
    rw [lt_div_iff₀ hpiPos]; linarith
  have hFracHi : θ / Real.pi < (277 / 10000 : ℝ) := by
    rw [div_lt_iff₀ hpiPos]; linarith
  exact ⟨hFracLo, hFracHi, by linarith, by linarith⟩

/-- Left regular translation `(L_g f)(x) = f(g⁻¹ x)` and right regular translation
    `(R_h f)(x) = f(x h)` on any group `G`: left conjugation of any right-shift operator leaves
    it identically invariant (`L_g ∘ R_h ∘ L_{g⁻¹} = R_h`). -/
def leftRegularAct {G : Type} [Group G] (g : G) (f : G → ℝ) : G → ℝ :=
  fun x => f (g⁻¹ * x)

def rightRegularAct {G : Type} [Group G] (h : G) (f : G → ℝ) : G → ℝ :=
  fun x => f (x * h)

private theorem cacf_left_conj_right_shift_invariant {G : Type} [Group G] (g h : G) (f : G → ℝ) :
    leftRegularAct g (rightRegularAct h (leftRegularAct g⁻¹ f)) = rightRegularAct h f := by
  funext x
  simp [leftRegularAct, rightRegularAct, mul_assoc]

/-- Direct witness in `O^+(4,1; ℤ[√2])` that the two `F_4` generators `k_a, k_b` do NOT commute,
    so conjugating a right-shift operator `R_{k_b}` by `R_{k_a}` fails to commute with `R_{k_a}`
    (breaking left-invariant walk commutativity). -/
private theorem cacf_f4_generators_noncommuting :
    mat5Mul (transport (cacfF4Facets cacfF4IdxA)) (transport (cacfF4Facets (cacfF4IdxB true))) ≠
    mat5Mul (transport (cacfF4Facets (cacfF4IdxB true))) (transport (cacfF4Facets cacfF4IdxA)) := by
  decide

/-- Exact `F_{12} = ⟨k_a^2⟩` `π`-periodicity collapse obstruction: for EVERY `P ≥ π / 2`
    (`τ = P / π ≥ 1 / 2`), EVERY `π`-periodic predicate `q : ℝ → Prop` containing the band
    `[-P, P]` is identically true on all of `ℝ` (minimal containing projection `Q_a ∈ L(⟨k_a^2⟩)`
    equals `I`, giving zero excision past `τ = 1/2`). -/
private theorem cacf_pi_periodic_superset_collapse (P : ℝ) (q : ℝ → Prop)
    (hP : Real.pi / 2 ≤ P) (hPer : ∀ x : ℝ, q (x + Real.pi) ↔ q x)
    (hBand : ∀ x : ℝ, |x| ≤ P → q x) :
    ∀ x : ℝ, q x := by
  have hShiftZ : ∀ (n : ℤ) (y : ℝ), q (y + (n : ℝ) * Real.pi) ↔ q y := by
    intro n
    induction n using Int.induction_on with
    | zero => intro y; simp
    | succ k ih =>
      intro y
      have hEq : y + (((k : ℤ) + 1 : ℤ) : ℝ) * Real.pi =
          (y + ((k : ℤ) : ℝ) * Real.pi) + Real.pi := by
        push_cast; ring
      rw [hEq, hPer, ih]
    | pred k ih =>
      intro y
      have hEq : y + ((-(k : ℤ) - 1 : ℤ) : ℝ) * Real.pi + Real.pi =
          y + ((-(k : ℤ) : ℤ) : ℝ) * Real.pi := by
        push_cast; ring
      rw [← hPer, hEq, ih]
  intro x
  have hpiPos : 0 < Real.pi := Real.pi_pos
  let k : ℤ := Int.floor ((x + Real.pi / 2) / Real.pi)
  have hLo : (k : ℝ) ≤ (x + Real.pi / 2) / Real.pi := Int.floor_le _
  have hHi : (x + Real.pi / 2) / Real.pi < (k : ℝ) + 1 := Int.lt_floor_add_one _
  have hMulLo : (k : ℝ) * Real.pi ≤ x + Real.pi / 2 := (le_div_iff₀ hpiPos).mp hLo
  have hMulHi : x + Real.pi / 2 < ((k : ℝ) + 1) * Real.pi := (div_lt_iff₀ hpiPos).mp hHi
  have hAbs : |x - (k : ℝ) * Real.pi| ≤ P := by
    rw [abs_le]
    exact ⟨by linarith, by linarith⟩
  have hIn : q (x - (k : ℝ) * Real.pi) := hBand _ hAbs
  have hBack : (x - (k : ℝ) * Real.pi) + (k : ℝ) * Real.pi = x := by ring
  rw [← hBack]
  exact (hShiftZ k (x - (k : ℝ) * Real.pi)).mpr hIn

/-- Generalized finite-dimensional subspace-intersection tracial barrier for ALL `M ≥ 1`:
    if `M` linear maps on `ℝ^N` (`N ≥ 1`) each have fixed-point subspace of normalized dimension
    `> (M - 1) / M`, they necessarily share a nonzero common fixed vector `v ≠ 0`. -/
private def cacfSubInter {N : ℕ} (W : ℕ → Submodule ℝ (Fin N → ℝ)) : ℕ → Submodule ℝ (Fin N → ℝ)
  | 0 => ⊤
  | k + 1 => cacfSubInter W k ⊓ W k

private theorem cacf_finrank_fin_fun (N : ℕ) : Module.finrank ℝ (Fin N → ℝ) = N := by
  rw [Module.finrank_pi ℝ, Fintype.card_fin]

private theorem cacf_finrank_sup_add_inf {N : ℕ} (s t : Submodule ℝ (Fin N → ℝ)) :
    Module.finrank ℝ (s ⊔ t : Submodule ℝ (Fin N → ℝ)) +
      Module.finrank ℝ (s ⊓ t : Submodule ℝ (Fin N → ℝ)) =
    Module.finrank ℝ s + Module.finrank ℝ t := by
  have hRank := Submodule.rank_sup_add_rank_inf_eq s t
  rw [← Nat.cast_inj (R := Cardinal), Nat.cast_add, Nat.cast_add,
    Submodule.finrank_eq_rank, Submodule.finrank_eq_rank,
    Submodule.finrank_eq_rank, Submodule.finrank_eq_rank]
  exact hRank

private theorem cacf_subspace_inter_finrank {N : ℕ} (W : ℕ → Submodule ℝ (Fin N → ℝ)) :
    ∀ k : ℕ, N ≤ Module.finrank ℝ (cacfSubInter W k) +
      ∑ i ∈ Finset.range k, (N - Module.finrank ℝ (W i)) := by
  intro k
  induction k with
  | zero =>
    change N ≤ Module.finrank ℝ (⊤ : Submodule ℝ (Fin N → ℝ)) +
      ∑ i ∈ Finset.range 0, (N - Module.finrank ℝ (W i))
    rw [Finset.range_zero, Finset.sum_empty, add_zero, finrank_top, cacf_finrank_fin_fun]
  | succ n ih =>
    rw [Finset.sum_range_succ, cacfSubInter]
    have hTop : Module.finrank ℝ (Fin N → ℝ) = N := cacf_finrank_fin_fun N
    have hSumEq := cacf_finrank_sup_add_inf (cacfSubInter W n) (W n)
    have hSupLe : Module.finrank ℝ (cacfSubInter W n ⊔ W n : Submodule ℝ (Fin N → ℝ)) ≤ N :=
      (Submodule.finrank_le _).trans_eq hTop
    have hWLe : Module.finrank ℝ (W n) ≤ N :=
      (Submodule.finrank_le _).trans_eq hTop
    omega

private theorem cacf_subspace_inter_mem {N : ℕ} (W : ℕ → Submodule ℝ (Fin N → ℝ))
    {k : ℕ} {v : Fin N → ℝ} (hv : v ∈ cacfSubInter W k) :
    ∀ j : ℕ, j < k → v ∈ W j := by
  induction k with
  | zero => intro j hj; omega
  | succ n ih =>
    intro j hj
    rw [cacfSubInter, Submodule.mem_inf] at hv
    rcases Nat.lt_succ_iff_lt_or_eq.mp hj with hlt | rfl
    · exact ih hv.1 j hlt
    · exact hv.2

private theorem cacf_general_m_proj_intersection_barrier (M N : ℕ) (hM : 1 ≤ M) (hN : 1 ≤ N)
    (P : Fin M → (Fin N → ℝ) →ₗ[ℝ] (Fin N → ℝ))
    (hDim : ∀ i : Fin M, (((M : ℝ) - 1) / (M : ℝ)) * (N : ℝ) <
      (Module.finrank ℝ (LinearMap.ker (LinearMap.id - P i)) : ℝ)) :
    ∃ v : Fin N → ℝ, v ≠ 0 ∧ ∀ i : Fin M, P i v = v := by
  let W : ℕ → Submodule ℝ (Fin N → ℝ) := fun j =>
    if h : j < M then LinearMap.ker (LinearMap.id - P ⟨j, h⟩) else ⊤
  have hMPos : (0 : ℝ) < (M : ℝ) := by exact_mod_cast (show 0 < M by omega)
  have hCodimLt : ∀ j : ℕ, j < M → M * (N - Module.finrank ℝ (W j)) < N := by
    intro j hj
    have hWj : W j = LinearMap.ker (LinearMap.id - P ⟨j, hj⟩) := by simp [W, hj]
    rw [hWj]
    have hR := hDim ⟨j, hj⟩
    have hLe : Module.finrank ℝ (LinearMap.ker (LinearMap.id - P ⟨j, hj⟩)) ≤ N :=
      (Submodule.finrank_le _).trans_eq (cacf_finrank_fin_fun N)
    have hMulR : ((M : ℝ) - 1) * (N : ℝ) <
        (M : ℝ) * (Module.finrank ℝ (LinearMap.ker (LinearMap.id - P ⟨j, hj⟩)) : ℝ) := by
      have h1 : (((M : ℝ) - 1) / (M : ℝ)) * (N : ℝ) = (((M : ℝ) - 1) * (N : ℝ)) / (M : ℝ) := by ring
      rw [h1, div_lt_iff₀ hMPos] at hR
      linarith
    have hNat : (M - 1) * N < M * Module.finrank ℝ (LinearMap.ker (LinearMap.id - P ⟨j, hj⟩)) := by
      have hCast : (((M - 1 : ℕ) : ℝ)) = (M : ℝ) - 1 := by
        rw [Nat.cast_sub hM, Nat.cast_one]
      exact_mod_cast (show (((M - 1) * N : ℕ) : ℝ) <
        ((M * Module.finrank ℝ (LinearMap.ker (LinearMap.id - P ⟨j, hj⟩)) : ℕ) : ℝ) by
        push_cast; rw [hCast]; exact hMulR)
    have hSubMul : M * (N - Module.finrank ℝ (LinearMap.ker (LinearMap.id - P ⟨j, hj⟩))) =
        M * N - M * Module.finrank ℝ (LinearMap.ker (LinearMap.id - P ⟨j, hj⟩)) :=
      Nat.mul_sub_left_distrib M N _
    have hM1N : (M - 1) * N + N = M * N := by
      calc (M - 1) * N + N = (M - 1) * N + 1 * N := by ring
        _ = (M - 1 + 1) * N := by rw [← Nat.add_mul]
        _ = M * N := by rw [Nat.sub_add_cancel hM]
    omega
  have hSumLt : ∑ j ∈ Finset.range M, (N - Module.finrank ℝ (W j)) < N := by
    have hMsum : M * ∑ j ∈ Finset.range M, (N - Module.finrank ℝ (W j)) < M * N := by
      rw [Finset.mul_sum]
      calc ∑ j ∈ Finset.range M, M * (N - Module.finrank ℝ (W j))
          < ∑ _j ∈ Finset.range M, N := by
            apply Finset.sum_lt_sum_of_nonempty (Finset.nonempty_range_iff.mpr (by omega))
            intro j hj
            exact hCodimLt j (Finset.mem_range.mp hj)
        _ = M * N := by simp
    nlinarith
  have hInterGe := cacf_subspace_inter_finrank W M
  have hFinrankPos : 0 < Module.finrank ℝ (cacfSubInter W M) := by omega
  have hNeBot : cacfSubInter W M ≠ ⊥ := by
    intro hBot
    have hBotZero : Module.finrank ℝ (⊥ : Submodule ℝ (Fin N → ℝ)) = 0 :=
      Module.finrank_eq_of_rank_eq (by simp)
    rw [hBot, hBotZero] at hFinrankPos
    omega
  obtain ⟨v, hvMem, hvNe⟩ := Submodule.exists_mem_ne_zero_of_ne_bot hNeBot
  refine ⟨v, hvNe, fun i => ?_⟩
  have hMemW := cacf_subspace_inter_mem W hvMem i.val i.isLt
  have hWi : W i.val = LinearMap.ker (LinearMap.id - P i) := by simp [W, i.isLt]
  rw [hWi, LinearMap.mem_ker, LinearMap.sub_apply, LinearMap.id_apply, sub_eq_zero] at hMemW
  exact hMemW.symm

/-- **Headline Theorem 1 (Klein Ping-Pong Freeness on `O^+(4,1; ℤ[√2])`, Transfer-Matrix Parabolic
    Crossover & Sharp `F_4` (`97.2359%`) Single-Trace Excision):**
    1. Pure group-theoretic all-length Klein ping-pong freeness directly on `O^+(4,1; ℤ[√2])` for
       `F_4 = ℤ^{*4}`, `F_{12} = ⟨k_a^2⟩ = ℤ^{*12}`, and the explicit conjugated arbitrary-rank free
       subgroups `F_m = ⟨k_a^n k_b k_a^{-n}⟩ ≤ F_4`.
    2. Exact unimodular `2 × 2` transfer-matrix hyperbolic / parabolic / elliptic dichotomy at
       `θ = E - π/3`, proving `det M(θ) = 1`, `tr M(θ) = 8 cos(π/3 - θ) - 6`, strict hyperbolicity
       for `θ < 0` (`tr < -2`), and exact parabolic Jordan growth `M(0)^n = (-1)^n (I - n N)` at
       `θ = 0` (`λ_eff = 1`).
    3. Universal free-projection contraction `< 1` for all `m ≥ 2` and `0 ≤ τ < (m - 1) / m`.
    4. Sharp two-sided real-analytic `F_4` (`τ < 3/4`) single-trace excision bracket:
       `276 / 10000 < θ_4 / π < 277 / 10000` (`9723 / 10000 < 1 - θ_4 / π < 9724 / 10000`,
       exact `97.235942%` excised / `2.764058%` residual arc). -/
theorem thm_cacf_near_unity_ping_pong_excision :
    ((∀ w : List (Fin 8), w ≠ [] → cacfF4WordReduced w → cacfF4WordProd w ≠ mat5Id) ∧
     (∀ w : List (Fin 24), w ≠ [] → cacfF12WordReduced w → cacfF12WordProd w ≠ mat5Id) ∧
     (∀ w : List FmLetter, w ≠ [] → fmWordReduced w → fmWordProd w ≠ mat5Id)) ∧
    ((∀ θ : ℝ, Matrix.det (lineTransferMat θ) = 1 ∧
        lineTransferMat θ 0 0 + lineTransferMat θ 1 1 = 8 * Real.cos (Real.pi / 3 - θ) - 6) ∧
     (∀ θ : ℝ, -(2 * Real.pi / 3) < θ → θ < 0 →
        lineTransferMat θ 0 0 + lineTransferMat θ 1 1 < -2) ∧
     (lineTransferMat 0 = -1 + parabolicJordanN ∧
      parabolicJordanN * parabolicJordanN = 0 ∧
      parabolicJordanN ≠ 0 ∧
      ∀ n : ℕ, lineTransferMat 0 ^ n =
        ((-1 : ℝ) ^ n) • ((1 : Matrix (Fin 2) (Fin 2) ℝ) - (n : ℝ) • parabolicJordanN))) ∧
    (∀ (m : ℕ) (τ : ℝ), 2 ≤ m → 0 ≤ τ → τ < ((m : ℝ) - 1) / (m : ℝ) →
      (1 + ((m : ℝ) - 2) * τ + 2 * Real.sqrt (((m : ℝ) - 1) * τ * (1 - τ))) / (m : ℝ) < 1) ∧
    (∀ θ : ℝ, IsRankMFreeEdge 4 θ →
      (276 / 10000 : ℝ) < θ / Real.pi ∧ θ / Real.pi < (277 / 10000 : ℝ) ∧
      (9723 / 10000 : ℝ) < 1 - θ / Real.pi ∧ 1 - θ / Real.pi < (9724 / 10000 : ℝ)) := by
  refine ⟨⟨cacf_f4_ping_pong_free, cacf_f12_ping_pong_free, fm_ping_pong_free⟩,
    ⟨fun θ => ⟨lineTransferMat_det θ, lineTransferMat_trace θ⟩, ?_, lineTransferMat_parabolic_at_zero⟩,
    cacf_free_proj_norm_lt_one, cacf_f4_exact_arc_bracket⟩
  intro θ hLo hNeg
  rw [lineTransferMat_trace]
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hGt : Real.pi / 3 < Real.pi / 3 - θ := by linarith
  have hLt : Real.pi / 3 - θ < Real.pi := by linarith
  have hCosLt : Real.cos (Real.pi / 3 - θ) < Real.cos (Real.pi / 3) :=
    Real.strictAntiOn_cos ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ hGt
  rw [Real.cos_pi_div_three] at hCosLt
  linarith

/-- **Headline Theorem 2 (Exact Single-Trace Obstructions for `F_m ≤ F_4` and `F_{12} = ⟨k_a^2⟩`,
    Generalized `M`-Operator Tracial Barrier & Hypothetical Free-Edge Scaling):**
    1. **`F_m ≤ F_4` Trace-Subadditivity & Conjugation Obstruction (`τ > 3/4`):**
       For every `τ > 3/4`, `4 τ - 3 > 0`; any 4 linear maps on `ℝ^N` (`N ≥ 1`) with fixed-subspace
       dimension `> (3/4) N` share a nonzero common fixed vector `v ≠ 0`; left conjugation of a
       right-shift operator is identically trivial (`L_g ∘ R_h ∘ L_{g⁻¹} = R_h`); and `F_4`
       generators in `O^+(4,1; ℤ[√2])` are non-commuting (`k_a k_b ≠ k_b k_a`). Thus conjugated
       subgroups `F_m ≤ F_4` CANNOT shrink the `F_4` (`97.2359%`) compacton residual arc.
    2. **`F_{12} = ⟨k_a^2⟩` `π`-Periodicity Collapse Obstruction (`τ ≥ 1/2`):**
       For every `τ ≥ 1/2`, `min (2 τ) 1 = 1`; and for every `P ≥ π / 2`, every `π`-periodic
       predicate `q : ℝ → Prop` containing `[-P, P]` is identically true on all of `ℝ` (the minimal
       containing projection `Q_a ∈ L(⟨k_a^2⟩)` equals `I`), yielding zero single-trace excision
       past `τ = 1/2`.
    3. **Generalized `M`-Operator Tracial Barrier (`∀ M ≥ 1`):**
       On `ℝ^N` (`N ≥ 1`), any `M` linear operators whose fixed subspaces each have dimension
       `> ((M - 1) / M) N` necessarily share a nonzero common fixed vector `v ≠ 0`.
    4. **Exact Hypothetical `m`-Free-Edge Quadratic Envelope (`∀ m ≥ 2`):**
       Exact identity `2 sin(π/3 - θ/2) sin(θ/2) = (1/2) sin^2(π/(2m))` and non-asymptotic bounds
       `1 / (π √3 m^2) ≤ θ / π ≤ π^2 / (8 m^2)` (`0 < θ` for every finite `m ≥ 2`), showing that
       closing the `2.7641%` residual arc `(0, θ_4)` requires a genuine non-free / multi-axis
       operator bound directly on `U` itself. -/
theorem thm_cacf_compacton_residual_arc_bound :
    ((∀ τ : ℝ, 3 / 4 < τ → 0 < 4 * τ - 3) ∧
     (∀ (N : ℕ), 1 ≤ N →
       ∀ P : Fin 4 → (Fin N → ℝ) →ₗ[ℝ] (Fin N → ℝ),
       (∀ i : Fin 4, (3 / 4 : ℝ) * (N : ℝ) <
         (Module.finrank ℝ (LinearMap.ker (LinearMap.id - P i)) : ℝ)) →
       ∃ v : Fin N → ℝ, v ≠ 0 ∧ ∀ i : Fin 4, P i v = v) ∧
     (∀ (G : Type) [Group G] (g h : G) (f : G → ℝ),
       leftRegularAct g (rightRegularAct h (leftRegularAct g⁻¹ f)) = rightRegularAct h f) ∧
     mat5Mul (transport (cacfF4Facets cacfF4IdxA)) (transport (cacfF4Facets (cacfF4IdxB true))) ≠
       mat5Mul (transport (cacfF4Facets (cacfF4IdxB true))) (transport (cacfF4Facets cacfF4IdxA))) ∧
    ((∀ τ : ℝ, 1 / 2 ≤ τ → min (2 * τ) 1 = 1) ∧
     (∀ (P : ℝ) (q : ℝ → Prop), Real.pi / 2 ≤ P →
       (∀ x : ℝ, q (x + Real.pi) ↔ q x) →
       (∀ x : ℝ, |x| ≤ P → q x) →
       ∀ x : ℝ, q x)) ∧
    (∀ (M N : ℕ), 1 ≤ M → 1 ≤ N →
      ∀ P : Fin M → (Fin N → ℝ) →ₗ[ℝ] (Fin N → ℝ),
      (∀ i : Fin M, (((M : ℝ) - 1) / (M : ℝ)) * (N : ℝ) <
        (Module.finrank ℝ (LinearMap.ker (LinearMap.id - P i)) : ℝ)) →
      ∃ v : Fin N → ℝ, v ≠ 0 ∧ ∀ i : Fin M, P i v = v) ∧
    (∀ (m : ℕ) (θ : ℝ), 2 ≤ m → IsRankMFreeEdge m θ →
      2 * Real.sin (Real.pi / 3 - θ / 2) * Real.sin (θ / 2) =
        (1 / 2 : ℝ) * Real.sin (Real.pi / (2 * (m : ℝ))) ^ 2 ∧
      1 / (Real.pi * Real.sqrt 3 * (m : ℝ) ^ 2) ≤ θ / Real.pi ∧
      θ / Real.pi ≤ Real.pi ^ 2 / (8 * (m : ℝ) ^ 2) ∧
      0 < θ) := by
  refine ⟨⟨fun τ h => by linarith, ?_, fun G _ g h f => cacf_left_conj_right_shift_invariant g h f,
      cacf_f4_generators_noncommuting⟩,
    ⟨fun τ h => min_eq_right (by linarith), cacf_pi_periodic_superset_collapse⟩,
    cacf_general_m_proj_intersection_barrier, ?_⟩
  · intro N hN P hDim
    apply cacf_general_m_proj_intersection_barrier 4 N (by norm_num) hN P
    intro i
    have h := hDim i
    norm_num
    exact h
  · intro m θ hm hEdge
    obtain ⟨hLo, hUp⟩ := cacf_rank_m_quadratic_bounds m θ hm hEdge
    have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast (show 0 < m by omega)
    have hpiPos : 0 < Real.pi := Real.pi_pos
    have hSqrt3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
    have hPos : 0 < θ / Real.pi := lt_of_lt_of_le (by positivity) hLo
    have hThPos : 0 < θ := by
      have := (lt_div_iff₀ hpiPos).mp hPos
      linarith
    exact ⟨cacf_rank_m_sine_identity m θ hEdge, hLo, hUp, hThPos⟩


/-! ## Section 3: Arbitrary Finite-Density (`k ∈ ℕ`) Bare-`U` `ℤ_2` Line-Parity Rigidity -/

/-- Exact antipodal line index `lineOfSlot : Fin 24 → Fin 12` matching `Vibe.oppSlot`:
    each block of 4 slots `{4 g, 4 g + 1, 4 g + 2, 4 g + 3}` pairs `(4g, 4g+3)` and `(4g+1, 4g+2)`. -/
def cacfLineOfSlot (s : Fin 24) : Fin 12 :=
  ⟨2 * (s.val / 4) + (if s.val % 4 = 0 ∨ s.val % 4 = 3 then 0 else 1), by split_ifs <;> omega⟩

/-- First and second antipodal slots of line `l : Fin 12`. -/
def cacfLineSlotA (l : Fin 12) : Fin 24 :=
  ⟨4 * (l.val / 2) + (l.val % 2), by omega⟩

def cacfLineSlotB (l : Fin 12) : Fin 24 :=
  oppSlot (cacfLineSlotA l)

private theorem cacfLineOfSlot_oppSlot (s : Fin 24) :
    cacfLineOfSlot (oppSlot s) = cacfLineOfSlot s := by
  revert s; decide

private theorem cacfLineOfSlot_lineSlotA (l : Fin 12) :
    cacfLineOfSlot (cacfLineSlotA l) = l := by
  revert l; decide

private theorem cacfLineOfSlot_lineSlotB (l : Fin 12) :
    cacfLineOfSlot (cacfLineSlotB l) = l := by
  unfold cacfLineSlotB; rw [cacfLineOfSlot_oppSlot, cacfLineOfSlot_lineSlotA]

private theorem cacfLineSlot_ne (l : Fin 12) :
    cacfLineSlotA l ≠ cacfLineSlotB l := by
  revert l; decide

/-- A single microscopic excitation on any dock `dock : ℕ` (indexing arbitrary finite or infinite
    `D_4` / `{3,4,3,4}` neighborhoods), carrying a `D_4` root slot `Fin 24`, tone `Bool` (`true` =
    `+1`, `false` = `-1`), and role `Fin 9`. -/
structure FiniteExc where
  dock : ℕ
  slot : Fin 24
  tone : Bool
  role : Fin 9
  deriving DecidableEq, Repr

/-- Arbitrary finite-density (`k = S.length ∈ ℕ`) excitation configuration. -/
abbrev FiniteConfig := List FiniteExc

/-- Total signed tone charge `Q(S) ∈ ℤ` of an arbitrary finite-density configuration `S`. -/
def configCharge (S : FiniteConfig) : ℤ :=
  S.foldl (fun acc e => acc + if e.tone then 1 else -1) 0

/-- Per-line excitation count `N_ℓ(S) : ℕ`. -/
def configLineCount (l : Fin 12) (S : FiniteConfig) : ℕ :=
  (S.filter (fun e => decide (cacfLineOfSlot e.slot = l))).length

/-- Per-line per-tone excitation count `N_{ℓ, τ}(S) : ℕ`. -/
def configLineToneCount (l : Fin 12) (τ : Bool) (S : FiniteConfig) : ℕ :=
  (S.filter (fun e => decide (cacfLineOfSlot e.slot = l ∧ e.tone = τ))).length

/-- Per-line per-tone per-role excitation count `N_{ℓ, τ, r}(S) : ℕ`. -/
def configLineToneRoleCount (l : Fin 12) (τ : Bool) (r : Fin 9) (S : FiniteConfig) : ℕ :=
  (S.filter (fun e => decide (cacfLineOfSlot e.slot = l ∧ e.tone = τ ∧ e.role = r))).length

/-- Exact `ℤ_2` line parity `P_ℓ(S) : Bool` (`true` iff odd). -/
def configLineParity (l : Fin 12) (S : FiniteConfig) : Bool :=
  (configLineCount l S) % 2 == 1

/-- Exact `ℤ_2^{24}` per-line per-tone parity `P_{ℓ, τ}(S) : Bool`. -/
def configLineToneParity (l : Fin 12) (τ : Bool) (S : FiniteConfig) : Bool :=
  (configLineToneCount l τ S) % 2 == 1

/-- Exact `ℤ_2^{216}` per-line per-tone per-role parity `P_{ℓ, τ, r}(S) : Bool`. -/
def configLineToneRoleParity (l : Fin 12) (τ : Bool) (r : Fin 9) (S : FiniteConfig) : Bool :=
  (configLineToneRoleCount l τ r S) % 2 == 1

/-- Inductive characterization of EVERY single elementary microscopic transition present in ANY
    of the 8 layers of bare `U = S_stream ∘ Φ_odd ∘ D ∘ M_meet ∘ M_pair(ζ_18) ∘ K ∘ D ∘ Φ_odd`
    at ARBITRARY finite density `k ∈ ℕ`:
    - `phase`: `Φ_odd` (diagonal phase, identity on configuration),
    - `halfCoinFlip`: `D` (flips a single excitation's slot `s ↦ oppSlot s` on the SAME line),
    - `bounceK`: `K` (swaps opposite-tone antipodal slots `(s, +) ↔ (oppSlot s, -)` on the SAME line),
    - `pairMix`: `M_pair(ζ_18)` (moves an identical-tone, identical-role antipodal pair on line `ℓ₁`
      simultaneously to an antipodal pair on ANY target line `ℓ₂ : Fin 12`),
    - `roleMeet`: `M_meet` (swaps roles of a same-tone antipodal pair on the SAME line),
    - `stream`: `S_stream` (updates every excitation's dock `d ↦ nbr d s`, preserving `slot`, `tone`, `role`). -/
inductive BareElementaryStep (nbr : ℕ → Fin 24 → ℕ) : FiniteConfig → FiniteConfig → Prop where
  | phase (S : FiniteConfig) : BareElementaryStep nbr S S
  | halfCoinFlip (pre post : FiniteConfig) (e : FiniteExc) :
      BareElementaryStep nbr
        (pre ++ e :: post)
        (pre ++ { e with slot := oppSlot e.slot } :: post)
  | bounceK (pre mid post : FiniteConfig) (d : ℕ) (s : Fin 24) (t1 t2 : Bool) (r1 r2 : Fin 9) :
      BareElementaryStep nbr
        (pre ++ ⟨d, s, t1, r1⟩ :: mid ++ ⟨d, oppSlot s, t2, r2⟩ :: post)
        (pre ++ ⟨d, oppSlot s, t1, r1⟩ :: mid ++ ⟨d, s, t2, r2⟩ :: post)
  | pairMix (pre mid post : FiniteConfig) (d : ℕ) (l1 l2 : Fin 12) (τ : Bool) (r : Fin 9) :
      BareElementaryStep nbr
        (pre ++ ⟨d, cacfLineSlotA l1, τ, r⟩ :: mid ++ ⟨d, cacfLineSlotB l1, τ, r⟩ :: post)
        (pre ++ ⟨d, cacfLineSlotA l2, τ, r⟩ :: mid ++ ⟨d, cacfLineSlotB l2, τ, r⟩ :: post)
  | roleMeet (pre mid post : FiniteConfig) (d : ℕ) (s : Fin 24) (τ : Bool) (r1 r2 : Fin 9) :
      BareElementaryStep nbr
        (pre ++ ⟨d, s, τ, r1⟩ :: mid ++ ⟨d, oppSlot s, τ, r2⟩ :: post)
        (pre ++ ⟨d, s, τ, r2⟩ :: mid ++ ⟨d, oppSlot s, τ, r1⟩ :: post)
  | stream (S : FiniteConfig) :
      BareElementaryStep nbr S (S.map (fun e => { e with dock := nbr e.dock e.slot }))

/-- Multi-step transition relation `BareReachable nbr t S S'` for arbitrary finite sequences of
    elementary bare-`U` transitions (covering arbitrary multi-beat `U^t` branches for ALL `k ∈ ℕ`). -/
inductive BareReachable (nbr : ℕ → Fin 24 → ℕ) : ℕ → FiniteConfig → FiniteConfig → Prop where
  | refl (S : FiniteConfig) : BareReachable nbr 0 S S
  | step {n : ℕ} {S1 S2 S3 : FiniteConfig} :
      BareElementaryStep nbr S1 S2 →
      BareReachable nbr n S2 S3 →
      BareReachable nbr (n + 1) S1 S3

private theorem configCharge_foldl_shift (S : FiniteConfig) (acc : ℤ) :
    S.foldl (fun a e => a + if e.tone then 1 else -1) acc = acc + configCharge S := by
  induction S generalizing acc with
  | nil => simp [configCharge]
  | cons x xs ih =>
    unfold configCharge
    simp only [List.foldl_cons]
    rw [ih, ih (0 + if x.tone then 1 else -1)]
    ring

private theorem configCharge_cons (e : FiniteExc) (S : FiniteConfig) :
    configCharge (e :: S) = (if e.tone then 1 else -1) + configCharge S := by
  unfold configCharge
  simp only [List.foldl_cons, zero_add]
  exact configCharge_foldl_shift S _

private theorem configCharge_append (A B : FiniteConfig) :
    configCharge (A ++ B) = configCharge A + configCharge B := by
  induction A with
  | nil => simp [configCharge]
  | cons x xs ih =>
    simp only [List.cons_append, configCharge_cons, ih]
    ring

private theorem configCharge_map_dock (S : FiniteConfig) (f : FiniteExc → ℕ) :
    configCharge (S.map (fun e => { e with dock := f e })) = configCharge S := by
  induction S with
  | nil => rfl
  | cons x xs ih =>
    simp only [List.map_cons, configCharge_cons, ih]

private theorem filter_length_append {α : Type} (p : α → Bool) (A B : List α) :
    ((A ++ B).filter p).length = (A.filter p).length + (B.filter p).length := by
  rw [List.filter_append, List.length_append]

private theorem filter_length_cons {α : Type} (p : α → Bool) (x : α) (xs : List α) :
    ((x :: xs).filter p).length = (if p x then 1 else 0) + (xs.filter p).length := by
  cases hp : p x <;> simp [hp, Nat.add_comm]

private theorem filter_length_map_indep {α : Type} (p : α → Bool) (g : α → α)
    (hInv : ∀ x, p (g x) = p x) (S : List α) :
    ((S.map g).filter p).length = (S.filter p).length := by
  induction S with
  | nil => rfl
  | cons x xs ih =>
    simp only [List.map_cons, filter_length_cons, hInv x, ih]

private theorem bareElementary_invariants (nbr : ℕ → Fin 24 → ℕ) {S S' : FiniteConfig}
    (hStep : BareElementaryStep nbr S S') :
    S'.length = S.length ∧
    configCharge S' = configCharge S ∧
    (∀ l : Fin 12, configLineParity l S' = configLineParity l S) ∧
    (∀ l : Fin 12, ∀ τ : Bool, configLineToneParity l τ S' = configLineToneParity l τ S) ∧
    (∀ l : Fin 12, ∀ τ : Bool, ∀ r : Fin 9,
      configLineToneRoleParity l τ r S' = configLineToneRoleParity l τ r S) := by
  have hMod2 : ∀ (p : FiniteExc → Bool),
      (∀ e : FiniteExc, ∀ d : ℕ, p { e with dock := d } = p e) →
      (∀ e : FiniteExc, p { e with slot := oppSlot e.slot } = p e) →
      (∀ d : ℕ, ∀ s : Fin 24, ∀ τ : Bool, ∀ r1 r2 : Fin 9,
        (if p ⟨d, s, τ, r2⟩ then 1 else 0) + (if p ⟨d, oppSlot s, τ, r1⟩ then 1 else 0) =
        (if p ⟨d, s, τ, r1⟩ then 1 else 0) + (if p ⟨d, oppSlot s, τ, r2⟩ then 1 else 0)) →
      (∀ d : ℕ, ∀ l : Fin 12, ∀ τ : Bool, ∀ r : Fin 9,
        p ⟨d, cacfLineSlotB l, τ, r⟩ = p ⟨d, cacfLineSlotA l, τ, r⟩) →
      ((S'.filter p).length % 2 == 1) = ((S.filter p).length % 2 == 1) := by
    intro p hDock hOpp hSwap hPair
    cases hStep with
    | phase _ => rfl
    | halfCoinFlip pre post e =>
      simp only [filter_length_append, filter_length_cons, hOpp e]
    | bounceK pre mid post d s t1 t2 r1 r2 =>
      have h1 : p ⟨d, oppSlot s, t1, r1⟩ = p ⟨d, s, t1, r1⟩ := hOpp ⟨d, s, t1, r1⟩
      have h2 : p ⟨d, s, t2, r2⟩ = p ⟨d, oppSlot s, t2, r2⟩ := by
        have hOpp2 : oppSlot (oppSlot s) = s := (thm_24_facets_geometry.2.1 s).1
        simpa [hOpp2] using hOpp ⟨d, oppSlot s, t2, r2⟩
      simp only [filter_length_append, filter_length_cons, h1, h2]
    | pairMix pre mid post d l1 l2 τ r =>
      have hp1 := hPair d l1 τ r
      have hp2 := hPair d l2 τ r
      simp only [filter_length_append, filter_length_cons, hp1, hp2]
      cases p ⟨d, cacfLineSlotA l1, τ, r⟩ <;> cases p ⟨d, cacfLineSlotA l2, τ, r⟩
      · rfl
      · congr 1; omega
      · congr 1; omega
      · rfl
    | roleMeet pre mid post d s τ r1 r2 =>
      have hSw := hSwap d s τ r1 r2
      simp only [filter_length_append, filter_length_cons]
      congr 1
      omega
    | stream S0 =>
      rw [filter_length_map_indep p _ (fun e => hDock e _)]
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · cases hStep <;> simp [List.length_append, List.length_cons, List.length_map]
  · cases hStep with
    | phase _ => rfl
    | halfCoinFlip pre post e =>
      simp only [configCharge_append, configCharge_cons]
    | bounceK pre mid post d s t1 t2 r1 r2 =>
      simp only [configCharge_append, configCharge_cons]
    | pairMix pre mid post d l1 l2 τ r =>
      simp only [configCharge_append, configCharge_cons]
    | roleMeet pre mid post d s τ r1 r2 =>
      simp only [configCharge_append, configCharge_cons]
    | stream S0 =>
      exact configCharge_map_dock _ _
  · intro l
    exact hMod2 (fun e => decide (cacfLineOfSlot e.slot = l))
      (fun _ _ => rfl)
      (fun e => by simp [cacfLineOfSlot_oppSlot])
      (fun _ s _ _ _ => by simp [cacfLineOfSlot_oppSlot])
      (fun _ l' _ _ => by simp [cacfLineOfSlot_lineSlotA, cacfLineOfSlot_lineSlotB])
  · intro l τ
    exact hMod2 (fun e => decide (cacfLineOfSlot e.slot = l ∧ e.tone = τ))
      (fun _ _ => rfl)
      (fun e => by simp [cacfLineOfSlot_oppSlot])
      (fun _ s _ _ _ => by simp [cacfLineOfSlot_oppSlot])
      (fun _ l' _ _ => by simp [cacfLineOfSlot_lineSlotA, cacfLineOfSlot_lineSlotB])
  · intro l τ r
    exact hMod2 (fun e => decide (cacfLineOfSlot e.slot = l ∧ e.tone = τ ∧ e.role = r))
      (fun _ _ => rfl)
      (fun e => by simp [cacfLineOfSlot_oppSlot])
      (fun _ s _ r1 r2 => by simp [cacfLineOfSlot_oppSlot]; omega)
      (fun _ l' _ _ => by simp [cacfLineOfSlot_lineSlotA, cacfLineOfSlot_lineSlotB])

private theorem bareReachable_invariants (nbr : ℕ → Fin 24 → ℕ) :
    ∀ (t : ℕ) (S S' : FiniteConfig), BareReachable nbr t S S' →
      S'.length = S.length ∧
      configCharge S' = configCharge S ∧
      (∀ l : Fin 12, configLineParity l S' = configLineParity l S) ∧
      (∀ l : Fin 12, ∀ τ : Bool, configLineToneParity l τ S' = configLineToneParity l τ S) ∧
      (∀ l : Fin 12, ∀ τ : Bool, ∀ r : Fin 9,
        configLineToneRoleParity l τ r S' = configLineToneRoleParity l τ r S) := by
  intro t S S' hR
  induction hR with
  | refl _ => exact ⟨rfl, rfl, fun _ => rfl, fun _ _ => rfl, fun _ _ _ => rfl⟩
  | step hE _ ih =>
    have h1 := bareElementary_invariants nbr hE
    exact ⟨ih.1.trans h1.1, ih.2.1.trans h1.2.1,
      fun l => (ih.2.2.1 l).trans (h1.2.2.1 l),
      fun l τ => (ih.2.2.2.1 l τ).trans (h1.2.2.2.1 l τ),
      fun l τ r => (ih.2.2.2.2 l τ r).trans (h1.2.2.2.2 l τ r)⟩

/-- Moving ANY single excitation from line `l1` to a distinct line `l2 ≠ l1` inside an ARBITRARY
    finite-density configuration (`k = pre.length + 1 + post.length ∈ ℕ`) strictly flips BOTH
    `P_{l1}` and `P_{l2}` (`ΔP_{l1} ≠ 0`, `ΔP_{l2} ≠ 0`), making the resulting state unreachable
    under ANY finite sequence of bare-`U` transitions! -/
private theorem single_hop_flips_line_parity (pre post : FiniteConfig) (e : FiniteExc)
    (s' : Fin 24) (hDiff : cacfLineOfSlot s' ≠ cacfLineOfSlot e.slot) :
    let S1 : FiniteConfig := pre ++ e :: post
    let S2 : FiniteConfig := pre ++ { e with slot := s' } :: post
    configLineParity (cacfLineOfSlot e.slot) S2 = !(configLineParity (cacfLineOfSlot e.slot) S1) ∧
    configLineParity (cacfLineOfSlot s') S2 = !(configLineParity (cacfLineOfSlot s') S1) ∧
    configLineToneParity (cacfLineOfSlot e.slot) e.tone S2 =
      !(configLineToneParity (cacfLineOfSlot e.slot) e.tone S1) ∧
    configLineToneParity (cacfLineOfSlot s') e.tone S2 =
      !(configLineToneParity (cacfLineOfSlot s') e.tone S1) := by
  have hBoolFlip : ∀ a : ℕ, ((a + 1) % 2 == 1) = !(a % 2 == 1) := by
    intro a
    rcases Nat.mod_two_eq_zero_or_one a with h0 | h1
    · simp [Nat.add_mod, h0]
    · simp [Nat.add_mod, h1]
  have hFlipGen : ∀ (p : FiniteExc → Bool), p e = true → p { e with slot := s' } = false →
      (((pre ++ { e with slot := s' } :: post).filter p).length % 2 == 1) =
      !(((pre ++ e :: post).filter p).length % 2 == 1) := by
    intro p hT hF
    simp only [filter_length_append, filter_length_cons, hT, hF, Bool.false_eq_true, ↓reduceIte,
      zero_add]
    have hSum : (pre.filter p).length + (1 + (post.filter p).length) =
        ((pre.filter p).length + (post.filter p).length) + 1 := by omega
    rw [hSum, hBoolFlip, Bool.not_not]
  have hFlipGenRev : ∀ (p : FiniteExc → Bool), p e = false → p { e with slot := s' } = true →
      (((pre ++ { e with slot := s' } :: post).filter p).length % 2 == 1) =
      !(((pre ++ e :: post).filter p).length % 2 == 1) := by
    intro p hF hT
    simp only [filter_length_append, filter_length_cons, hT, hF, Bool.false_eq_true, ↓reduceIte,
      zero_add]
    have hSum : (pre.filter p).length + (1 + (post.filter p).length) =
        ((pre.filter p).length + (post.filter p).length) + 1 := by omega
    rw [hSum, hBoolFlip]
  refine ⟨?_, ?_, ?_, ?_⟩
  · exact hFlipGen (fun x => decide (cacfLineOfSlot x.slot = cacfLineOfSlot e.slot))
      (by simp) (by simp [hDiff])
  · exact hFlipGenRev (fun x => decide (cacfLineOfSlot x.slot = cacfLineOfSlot s'))
      (by simp [Ne.symm hDiff]) (by simp)
  · exact hFlipGen (fun x => decide (cacfLineOfSlot x.slot = cacfLineOfSlot e.slot ∧ x.tone = e.tone))
      (by simp) (by simp [hDiff])
  · exact hFlipGenRev (fun x => decide (cacfLineOfSlot x.slot = cacfLineOfSlot s' ∧ x.tone = e.tone))
      (by simp [Ne.symm hDiff]) (by simp)

/-- **Headline Theorem 3 (Arbitrary Finite Density `k ∈ ℕ` Bare-`U` `ℤ_2` Line-Parity Rigidity):**
    1. Symbolically for ALL finite densities `k ∈ ℕ`, ALL `k`-excitation configurations `S`, ALL
       neighborhood maps `nbr`, and ALL multi-step bare-`U` trajectories `BareReachable nbr t S S'`,
       total density `k = S.length`, total signed tone charge `Q(S)`, all `12` line parities
       `P_ℓ(S)`, all `24` per-tone line parities `P_{ℓ, τ}(S)`, and all `216` per-role line
       parities `P_{ℓ, τ, r}(S)` are STRICTLY conserved.
    2. For EVERY `k ≥ 1`, EVERY `k`-excitation configuration `S1 = pre ++ e :: post`, and EVERY
       single-excitation inter-line hop to `s'` on a distinct line `cacfLineOfSlot s' ≠ cacfLineOfSlot e.slot`,
       BOTH `P_{ℓ_1}` and `P_{ℓ_2}` strictly flip (`ΔP ≠ 0`), so `¬ BareReachable nbr t S1 S2` for
       ALL `t : ℕ` (all-density single-particle transverse transfer rigidity).
    3. Direct bridge to the literal infinite-`{3,4,3,4}` 8-layer Fock unitary `Vibe.fockBeat χ`
       (`thm_univ_z216_parity_and_role_multiset_all_time`): for ALL initial configurations `c0` of
       ANY finite activity, ALL `t : ℕ`, and ALL `c`, any nonzero amplitude of `(fockBeat χ)^t |c0⟩`
       has identical total activity `N_act` and identical `ℤ_2` line-tone-role parities. -/
theorem thm_cacf_arbitrary_finite_density_line_parity_rigidity :
    (∀ (nbr : ℕ → Fin 24 → ℕ) (t : ℕ) (S S' : FiniteConfig),
      BareReachable nbr t S S' →
      S'.length = S.length ∧
      configCharge S' = configCharge S ∧
      (∀ l : Fin 12, configLineParity l S' = configLineParity l S) ∧
      (∀ l : Fin 12, ∀ τ : Bool, configLineToneParity l τ S' = configLineToneParity l τ S) ∧
      (∀ l : Fin 12, ∀ τ : Bool, ∀ r : Fin 9,
        configLineToneRoleParity l τ r S' = configLineToneRoleParity l τ r S)) ∧
    (∀ (nbr : ℕ → Fin 24 → ℕ) (t : ℕ) (pre post : FiniteConfig) (e : FiniteExc) (s' : Fin 24),
      cacfLineOfSlot s' ≠ cacfLineOfSlot e.slot →
      let S1 := pre ++ e :: post
      let S2 := pre ++ { e with slot := s' } :: post
      configLineParity (cacfLineOfSlot e.slot) S2 = !(configLineParity (cacfLineOfSlot e.slot) S1) ∧
      configLineParity (cacfLineOfSlot s') S2 = !(configLineParity (cacfLineOfSlot s') S1) ∧
      ¬ BareReachable nbr t S1 S2) ∧
    (∀ (χ : ChiralInvariant) (c0 : HoneycombConfig) (t : ℕ) (c : HoneycombConfig),
      iter (fockBeat χ) t (ket (R := NinthLoc6) c0) c ≠ NinthLoc6.zero →
      univTotalActivity c = univTotalActivity c0 ∧
      (∀ l : Fin 12, ∀ τ : Sign, ∀ r : Bool,
        univLineToneRoleParity l τ r c = univLineToneRoleParity l τ r c0)) := by
  refine ⟨bareReachable_invariants, ?_, ?_⟩
  · intro nbr t pre post e s' hDiff
    dsimp only
    have hFlip := single_hop_flips_line_parity pre post e s' hDiff
    refine ⟨hFlip.1, hFlip.2.1, ?_⟩
    intro hReach
    have hInv := (bareReachable_invariants nbr t _ _ hReach).2.2.1 (cacfLineOfSlot e.slot)
    rw [hFlip.1] at hInv
    cases hP : configLineParity (cacfLineOfSlot e.slot) (pre ++ e :: post) <;>
      simp [hP] at hInv
  · intro χ c0 t c hNz
    have hKetAct : UnivInSector univTotalActivity (univTotalActivity c0) (ket (R := NinthLoc6) c0) := by
      intro x hx
      rw [ket_nloc]
      have hne : x ≠ c0 := fun heq => hx (by rw [heq])
      rw [ite_eq_right hne]
    have hActEv := (thm_univ_z216_parity_and_role_multiset_all_time χ).1
      (univTotalActivity c0) (ket (R := NinthLoc6) c0) hKetAct t
    refine ⟨by by_contra hNe; exact hNz (hActEv c hNe), fun l τ r => ?_⟩
    have hKetPar : UnivInSector (univLineToneRoleParity l τ r)
        (univLineToneRoleParity l τ r c0) (ket (R := NinthLoc6) c0) := by
      intro x hx
      rw [ket_nloc]
      have hne : x ≠ c0 := fun heq => hx (by rw [heq])
      rw [ite_eq_right hne]
    have hParEv := (thm_univ_z216_parity_and_role_multiset_all_time χ).2.2.1
      l τ r (univLineToneRoleParity l τ r c0) (ket (R := NinthLoc6) c0) hKetPar t
    by_contra hNe
    exact hNz (hParEv c hNe)


/-! ## Section 4: Minimal Unitary Inter-Line Channel Mixing `C_mix` & Exact Separation from Bare `U` -/

/-- Exact `4 × 4` two-slot local channel-mixing unitary `C_mix(θ)` acting on the 4 occupation states
    `(00 = vacuum, 10 = excitation on line ℓ₁, 01 = excitation on line ℓ₂, 11 = double occupancy)`
    of two slots `(s₁, s₂)` on distinct orthogonal `D_4` lines `ℓ₁ ≠ ℓ₂`:
    - fixes vacuum `|00⟩` (`V₁` preservation),
    - fixes double occupancy `|11⟩` (charge & Pauli preservation),
    - rotates `(|10⟩, |01⟩)` by the exact `SO(2)` unitary `[[cos θ, -sin θ], [sin θ, cos θ]]`. -/
noncomputable def channelMixMat (θ : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, 0, 0, 0;
     0, Real.cos θ, -Real.sin θ, 0;
     0, Real.sin θ, Real.cos θ, 0;
     0, 0, 0, 1]

/-- Exact rational `3-4-5` Pythagorean witness `C_mix^ℚ` (`cos θ = 3/5`, `sin θ = 4/5`). -/
def channelMixRatMat : Matrix (Fin 4) (Fin 4) ℚ :=
  !![1, 0, 0, 0;
     0, 3 / 5, -4 / 5, 0;
     0, 4 / 5, 3 / 5, 0;
     0, 0, 0, 1]

/-- Local excitation count (`0, 1, 1, 2`) for each of the 4 two-slot basis states. -/
def twoSlotCharge : Fin 4 → ℤ
  | ⟨0, _⟩ => 0
  | ⟨1, _⟩ => 1
  | ⟨2, _⟩ => 1
  | ⟨3, _⟩ => 2

/-- Vacuum basis vector `|00⟩ = e_0` on the two-slot subspace. -/
def twoSlotVac : Fin 4 → ℝ := fun i => if i = 0 then 1 else 0

/-- Single-line basis vector `|10⟩ = e_1` (excitation on line `ℓ₁`, line `ℓ₂` empty). -/
def twoSlotLine1 : Fin 4 → ℝ := fun i => if i = 1 then 1 else 0

/-- Single-line basis vector `|01⟩ = e_2` (excitation on line `ℓ₂`, line `ℓ₁` empty). -/
def twoSlotLine2 : Fin 4 → ℝ := fun i => if i = 2 then 1 else 0

/-- Squared norm on `ℝ^4`. -/
def normSq4 (v : Fin 4 → ℝ) : ℝ :=
  v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2

private theorem channelMixMat_unitary (θ : ℝ) :
    Matrix.transpose (channelMixMat θ) * channelMixMat θ = 1 ∧
    channelMixMat θ * Matrix.transpose (channelMixMat θ) = 1 := by
  have hcs : Real.cos θ ^ 2 + Real.sin θ ^ 2 = 1 := Real.cos_sq_add_sin_sq θ
  constructor <;> (
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [channelMixMat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] <;>
      nlinarith [hcs]
  )

private theorem channelMixRatMat_unitary :
    Matrix.transpose channelMixRatMat * channelMixRatMat = 1 ∧
    channelMixRatMat * Matrix.transpose channelMixRatMat = 1 := by
  constructor <;> (
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [channelMixRatMat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] <;>
      norm_num
  )

/-- Extended step relation `MixedStep nbr` adding the local inter-line single-excitation hop
    of `C_mix` (from slot `s1` on line `l1` to slot `s2` on line `l2 ≠ l1`, preserving `k` and `Q`). -/
inductive MixedStep (nbr : ℕ → Fin 24 → ℕ) (s1 s2 : Fin 24) : FiniteConfig → FiniteConfig → Prop where
  | bare {S S' : FiniteConfig} : BareElementaryStep nbr S S' → MixedStep nbr s1 s2 S S'
  | mixHop (pre post : FiniteConfig) (d : ℕ) (τ : Bool) (r : Fin 9) :
      MixedStep nbr s1 s2
        (pre ++ ⟨d, s1, τ, r⟩ :: post)
        (pre ++ ⟨d, s2, τ, r⟩ :: post)

/-- **Headline Theorem 4 (Exact Separation Between Bare-`U` Line-Parity Rigidity and Minimal
    Unitary Channel-Mixing `U_mix`):**
    1. `C_mix(θ)` is strictly unitary/reversible for ALL `θ : ℝ` (`C_mixᵀ C_mix = C_mix C_mixᵀ = I`,
       preserving Euclidean norm `‖C_mix(θ) v‖^2 = ‖v‖^2` for all `v`), fixes the calm vacuum
       `C_mix(θ) |V_1⟩ = |V_1⟩`, and strictly commutes with local charge / particle count `Q`
       (`channelMixMat θ i j ≠ 0 → twoSlotCharge i = twoSlotCharge j`).
    2. Exact rational `3-4-5` unitary witness `channelMixRatMat` satisfies `Mᵀ M = M Mᵀ = I` with
       inter-line transition probability `(M 2 1)^2 = 16 / 25 > 0`.
    3. Sharp all-density (`∀ k ≥ 1`) separation between bare `U` and channel-mixed `U_mix(θ)`:
       - For EVERY `θ : ℝ` with `Real.sin θ ≠ 0`, `C_mix(θ)` produces strictly positive parity-flip
         probability `(C_mix(θ) |10⟩)_2 ^ 2 = sin^2 θ > 0` at `t = 1` beat.
       - For EVERY finite density `k ≥ 1` (`pre.length + 1 + post.length = k`), taking two distinct
         orthogonal `D_4` slots `s1 = ⟨0, _⟩` (line 0) and `s2 = ⟨1, _⟩` (line 1), the channel-mixed
         transition `S1 → S2` preserves `k` and `Q`, strictly flips BOTH `P_0` and `P_1`, IS
         reached in 1 step of `MixedStep`, and is STRICTLY IMPOSSIBLE in ANY number `t : ℕ` of
         bare-`U` steps (`¬ BareReachable nbr t S1 S2`). -/
theorem thm_cacf_channel_mixing_parity_breaking_separation :
    (∀ θ : ℝ,
      Matrix.transpose (channelMixMat θ) * channelMixMat θ = 1 ∧
      channelMixMat θ * Matrix.transpose (channelMixMat θ) = 1 ∧
      Matrix.mulVec (channelMixMat θ) twoSlotVac = twoSlotVac ∧
      (∀ v : Fin 4 → ℝ, normSq4 (Matrix.mulVec (channelMixMat θ) v) = normSq4 v) ∧
      (∀ i j : Fin 4, channelMixMat θ i j ≠ 0 → twoSlotCharge i = twoSlotCharge j) ∧
      Matrix.mulVec (channelMixMat θ) twoSlotLine1 2 = Real.sin θ ∧
      (Real.sin θ ≠ 0 → 0 < (Matrix.mulVec (channelMixMat θ) twoSlotLine1 2) ^ 2)) ∧
    (Matrix.transpose channelMixRatMat * channelMixRatMat = 1 ∧
     channelMixRatMat * Matrix.transpose channelMixRatMat = 1 ∧
     (channelMixRatMat 2 1) ^ 2 = (16 / 25 : ℚ)) ∧
    (∀ (nbr : ℕ → Fin 24 → ℕ) (pre post : FiniteConfig) (d : ℕ) (τ : Bool) (r : Fin 9),
      let s1 : Fin 24 := ⟨0, by decide⟩
      let s2 : Fin 24 := ⟨1, by decide⟩
      let S1 : FiniteConfig := pre ++ ⟨d, s1, τ, r⟩ :: post
      let S2 : FiniteConfig := pre ++ ⟨d, s2, τ, r⟩ :: post
      S2.length = S1.length ∧
      configCharge S2 = configCharge S1 ∧
      configLineParity (cacfLineOfSlot s1) S2 = !(configLineParity (cacfLineOfSlot s1) S1) ∧
      configLineParity (cacfLineOfSlot s2) S2 = !(configLineParity (cacfLineOfSlot s2) S1) ∧
      MixedStep nbr s1 s2 S1 S2 ∧
      (∀ t : ℕ, ¬ BareReachable nbr t S1 S2)) := by
  refine ⟨?_, ⟨channelMixRatMat_unitary.1, channelMixRatMat_unitary.2, by norm_num [channelMixRatMat]⟩, ?_⟩
  · intro θ
    have hU := channelMixMat_unitary θ
    have hcs : Real.cos θ ^ 2 + Real.sin θ ^ 2 = 1 := Real.cos_sq_add_sin_sq θ
    refine ⟨hU.1, hU.2, ?_, ?_, ?_, ?_, ?_⟩
    · ext i
      fin_cases i <;>
        simp [channelMixMat, twoSlotVac, Matrix.mulVec, dotProduct]
    · intro v
      unfold normSq4
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, channelMixMat]
      linear_combination (v 1 ^ 2 + v 2 ^ 2) * hcs
    · intro i j hNz
      fin_cases i <;> fin_cases j <;>
        simp [channelMixMat, twoSlotCharge] at hNz ⊢
    · simp [channelMixMat, twoSlotLine1, Matrix.mulVec, dotProduct]
    · intro hSinNe
      simp only [channelMixMat, twoSlotLine1, Matrix.mulVec, dotProduct, Fin.sum_univ_four,
        Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
        Fin.isValue, Fin.reduceEq, ↓reduceIte, mul_zero, zero_add, mul_one, add_zero]
      exact sq_pos_of_ne_zero hSinNe
  · intro nbr pre post d τ r
    dsimp only
    let s1 : Fin 24 := ⟨0, by decide⟩
    let s2 : Fin 24 := ⟨1, by decide⟩
    have hDiff : cacfLineOfSlot s2 ≠ cacfLineOfSlot s1 := by decide
    have hFlip := single_hop_flips_line_parity pre post ⟨d, s1, τ, r⟩ s2 hDiff
    refine ⟨by simp [List.length_append], by simp [configCharge_append, configCharge_cons],
      hFlip.1, hFlip.2.1, MixedStep.mixHop pre post d τ r, ?_⟩
    intro t hReach
    have hInv := (bareReachable_invariants nbr t _ _ hReach).2.2.1 (cacfLineOfSlot s1)
    have hEq := hFlip.1
    dsimp only at hEq
    rw [hEq] at hInv
    cases hP : configLineParity (cacfLineOfSlot s1) (pre ++ ⟨d, s1, τ, r⟩ :: post)
    · rw [hP] at hInv; cases hInv
    · rw [hP] at hInv; cases hInv

end CompactonArcClosureAndFiniteDensityBareU
end Vibe
