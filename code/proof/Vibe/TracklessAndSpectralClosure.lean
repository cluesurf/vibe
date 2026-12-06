import Mathlib.Data.Rat.Defs
import Mathlib.Data.Int.Interval
import Mathlib.Data.Finset.Card
import Mathlib.Data.Finset.Prod
import Mathlib.Data.Matrix.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Group.Units.Basic
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Vibe.TracklessEmergence
import Vibe.SpectralAndContours
import Vibe.SpectralSharpExt
import Vibe.QuantumBoundary
import Vibe.QuantumMemory
import Vibe.DynamicalHolography
import Vibe.FockBeat
import Vibe.LineScattering
import Vibe.Compute.QuantumCoarse
import Vibe.Compute.LineEmbedding3434
import Vibe.Compute.FiniteInteraction3434
import Vibe.Compute.FiniteInteractionSpecies
import Vibe.Compute.FiniteInteractionWire

/-!
# Vibe Theory: Trackless Simulation Contract, Spectral Survivor, 2-PDA Contours & Structural Closures

Lean `4.35.0` + Mathlib `v4.35.0` formalization of six headline theorems:

1. **`thm_tsc_trackless_simulation_contract`:**
   Constructs an explicit infinite-`{3,4,3,4}` `Vibe.SimulationContract.Contract` directly over
   `Vibe.Trackless.globalPCA Vibe.Trackless.coxeterStep Vibe.Trackless.localTrackless5` on the
   16-state `(barIdx, pulseIdx) : Fin 4 × Fin 4` Morita RE + glider-wire cell surrounded by four
   static catalyst mirrors, certifying exact 2-beat (`τ = 2`) and all-time (`τ = 2n`) deterministic
   simulation (`F ∘ σ = id`, `φ^(2n) ∘ σ = σ ∘ G^n`), with both a period-4 Morita RE bar-rotation
   cycle and a period-2 straight wire-toggle cycle.

2. **`thm_tsc_spectral_quadratic_survivor_test`:**
   Certifies exact real-analytic bounds on the unique positive root `y_* = (-5 + √73)/8` of the
   `H = 5` shifted quadratic survivor `4 y^2 + 5 y - 3 = 0` (`y = ρ(A) - 11`), proving
   `4430004/10^7 < y_* < 4430005/10^7` and proving that `11 + y_*` lies strictly inside Lean's
   kernel-proved Depth-3 bracket `[913/80, 1004723003981/87717000000]` as well as the external
   BigInt computational Depth-6 brackets `[11441928/10^6, 11443219/10^6]` (Tier A) and
   `[11442368/10^6, 11443219/10^6]` (Tier B, imported external constants not kernel-derived inside
   Lean); also proves the general exact rational Rayleigh-Ritz and Schur bracket theorem over `ℚ`
   (zero `sqrt`) for finite symmetric nonnegative matrices and certifies a sharper rational upper
   bound on the kernel-proved Depth-3 bracket width (`< 4165/100000` vs `< 42/1000`).

3. **`thm_tsc_two_pda_horosphere_contour`:**
   Formalizes a genuine deterministic 2-stack pushdown automaton (`TwoStackPDA`) deciding the
   standard non-context-free 2-PDA benchmark language `{a^n b^n c^n | n ≥ 1}` over ALL words
   `w : List ContourSym` (`pdaAccepts w = true ↔ ∃ n ≥ 1, w = abcWord n n n`; note that
   `{a^n b^n c^n}` is a standard non-CFL 2-PDA benchmark, not a literal `{4,3,4}` geometric
   contour language), together with the actual `ℤ^3` `L^1`-sphere finset `horoSphere3D r`
   (`(horoSphere3D r).card = if r = 0 then 1 else 4 * r^2 + 2`), even parity, exact cumulative ball
   `3 * |B_r| = 4 r^3 + 6 r^2 + 8 r + 3`, exact slice decomposition, and direct bridge to
   `Vibe.thm_sc_d0l_contour_systems`.

4. **`thm_tsc_honeycomb_t4_t5_and_antipodal_lines`:**
   Closes the honeycomb embedded-line (`lineSchedule a b`) and antipodal-family follow-ups (note:
   this covers the **2-color embedded line schedule `lineSchedule a b`**, while the **24-color
   generator schedule `forwardOrder`** remains open for `T4`, `T5`, and the 8 one-sided-wire cells):
   - Pullback of `T4` mirror bouncing (confined cavity witness + finite outside-cavity honeycomb
     interaction bound `2 t + 2 ≤ w` directly on `round (prTable c.1) (lineSchedule a b)`),
     `T5` pushed frozen excitation (`thm_line_embedding_counter` `ADD`/`SUB` register push `c ± n`
     in `4n + 8` rounds), `T0`/`T1` eternal static-meet separation under `forwardOrder`, and all
     8 one-sided-wire reactive cells to `{3,4,3,4}` under `lineSchedule a b`;
   - Antipodal-pair parallel disjoint-line family: completes `thm_line_embedding_many_lines` for all
     24 antipodal pairs (`dot4 a b = -2`) using the exact `⟨s_a, s_b⟩`-invariant vector `n_c - n_{opp c}`;
   - Depth-2 disjoint-line circuit composition (`neg ∘ neg = id`) on `{3,4,3,4}` across a unique
     color-`1` bridge edge linking two provably disjoint antipodal lines, explicitly switching the
     pair rule from `genTable 9` (`id.CAB.swap`) to `fullSwap` on color `1` during the single
     inter-line transfer step.

5. **`thm_tsc_open_models_structural_closure`:**
   Three structural theorems grounding resolved rows of the 227-model classification table:
   (a) finite confluent abstract rewriting system (diamond property implies confluence and unique
       normal forms, instantiated on a terminating confluent `{3,4,3,4}` tone-pair cancellation ARS),
   (b) Yang-Baxter braid relation on 3 strands (`thm_line_yang_baxter_one_tone`), explicit distinction
       between involutive `S_3` transpositions (`braidGen1`, `braidGen2`) and an explicit
       non-involutive non-commuting `2 × 2` `SL(2, ℤ)` Artin `B_3` representation (`A B A = B A B`,
       `A B ≠ B A`, `A^2 ≠ I`, `B^2 ≠ I`), plus the `B_3` 1D abelianization collapse theorem proving
       that ANY invertible 1D representation `ρ : Fin 2 → R` into a commutative ring satisfying
       `ρ 0 * ρ 1 * ρ 0 = ρ 1 * ρ 0 * ρ 1` forces `ρ 0 = ρ 1`,
   (c) exact finite-speed causal-cone horizon bound on bounded-degree local QCA graphs (cardinality
       `≤ (d + 1)^T`, instantiated on degree-24 `{3,4,3,4}` and bridged to
       `thm_fock_lieb_robinson_light_cone`, excluding infinite-oracle super-recursive hypercomputation).

6. **`thm_tsc_bare_u_q3c_and_q4_bounds`:**
   Directly bridges `Vibe.Compute.thm_qc_lone_split` and `Vibe.QuantumBoundary.thm_q_dephased_line_coin`
   (bare-`U` lone-vibe dephased forward transmission weight `|fullCoinDiag|^2 = 1/4` and turn-back
   weight `|fullCoinOff|^2 = 3/4` in `ℤ[ζ_9][1/6]`) to exact rational powers `w(d) = (1/4)^{2d} = 16^{-d}`
   (`Q3c`) and 24-leg bare-`U` retention `(1/4)^24 < 1/10^6` (`Q4`), paired with `Vibe.QuantumMemory`
   and `Vibe.DynamicalHolography` contrasting `M_pair`'s code triviality and DFS break against the
   zero-leakage all-time symplectic boundary Clifford lift `dhBdyLift`.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `unsafe`, zero `implemented_by`, zero
`open Classical`.
-/

set_option autoImplicit false

namespace Vibe
namespace TracklessSpectral

/-- `f` applied `n` times. -/
def tscIter {X : Type} (f : X → X) : Nat → X → X
  | 0, x => x
  | n + 1, x => tscIter f n (f x)

/-- Exact simulation contract: `F` reads `σ` back and `τ` fine steps of `φ` on the image of `σ`
    equal one step of `G`. -/
structure TscContract {X A : Type} (φ : X → X) (τ : Nat) (σ : A → X) (F : X → A) (G : A → A) : Prop where
  readsBack : ∀ a, F (σ a) = a
  commutes : ∀ a, tscIter φ τ (σ a) = σ (G a)

private theorem tsc_iter_add {X : Type} (f : X → X) (m n : Nat) (x : X) :
    tscIter f (m + n) x = tscIter f m (tscIter f n x) := by
  induction n generalizing x with
  | zero => rfl
  | succ n ih =>
    show tscIter f (m + n) (f x) = tscIter f m (tscIter f n (f x))
    exact ih (f x)

private theorem tsc_contract_power {X A : Type} (φ : X → X) (τ : Nat) (σ : A → X)
    (F : X → A) (G : A → A) (c : TscContract φ τ σ F G) (n : Nat) :
    TscContract φ (τ * n) σ F (tscIter G n) where
  readsBack := c.readsBack
  commutes := by
    induction n with
    | zero => intro a; rfl
    | succ n ih =>
      intro a
      rw [Nat.mul_succ, tsc_iter_add, c.commutes, ih]
      rfl

/-! ============================================================================================
    SECTION 1: Machine-Checked `SimulationContract` for `L_trackless^(5)` on Infinite `{3,4,3,4}`
    ============================================================================================ -/

section TracklessContract

open Vibe.Trackless

/-- Computable exact equality on `Mat5` (all `25` `ZSqrt2` entries), avoiding classical decidability. -/
def tscMat5Eq (A B : Mat5) : Bool :=
  (List.finRange 5).all fun i => (List.finRange 5).all fun j => decide (A i j = B i j)

private theorem tsc_mat5Eq_iff (A B : Mat5) : tscMat5Eq A B = true ↔ A = B := by
  unfold tscMat5Eq
  simp only [List.all_eq_true, List.mem_finRange, true_implies, decide_eq_true_eq]
  constructor
  · intro h; funext i j; exact h i j
  · intro h; subst h; intro _ _; rfl

/-- The 4 `P`-shell slots around `(canonA, canonB)` ordered by `rotP`. -/
def tscPSlot : Fin 4 → Fin 24
  | ⟨0, _⟩ => ⟨20, by decide⟩
  | ⟨1, _⟩ => rotP canonA canonB ⟨20, by decide⟩
  | ⟨2, _⟩ => rotP canonA canonB (rotP canonA canonB ⟨20, by decide⟩)
  | ⟨3, _⟩ => rotP canonA canonB (rotP canonA canonB (rotP canonA canonB ⟨20, by decide⟩))

/-- The 4 `Q`-shell slots around `(canonA, canonB)` ordered by `rotQ` starting at `qNorth 0 1 20`. -/
def tscQSlot : Fin 4 → Fin 24
  | ⟨0, _⟩ => qNorth canonA canonB ⟨20, by decide⟩
  | ⟨1, _⟩ => rotQ canonA canonB (qNorth canonA canonB ⟨20, by decide⟩)
  | ⟨2, _⟩ => rotQ canonA canonB (rotQ canonA canonB (qNorth canonA canonB ⟨20, by decide⟩))
  | ⟨3, _⟩ => rotQ canonA canonB (rotQ canonA canonB (rotQ canonA canonB (qNorth canonA canonB ⟨20, by decide⟩)))

/-- Mirror tile `M_j = F_{q_j} F_{opp(q_j)}` holding the static catalyst mirror `rotR@opp(q_j)` at even beats. -/
def tscMirrorTile (j : Fin 4) : Mat5 :=
  coxeterStep (coxeterStep mat5Id (tscQSlot j)) (oppSlot (tscQSlot j))

/-- Beat-0 local cell at `mat5Id` encoding coarse state `(r, q) : Fin 4 × Fin 4`. -/
def tscCenterCell (st : Fin 4 × Fin 4) : Fin 24 → Sym5 :=
  fun s =>
    if s = canonA then .ancA
    else if s = canonB then .ancB
    else if s = tscPSlot st.1 then .rotR
    else if s = tscQSlot st.2 then .pulse
    else .empty

/-- Beat-0 local cell at mirror tile `M_j` (`j : Fin 4`). -/
def tscMirrorCell (j : Fin 4) : Fin 24 → Sym5 :=
  fun s => if s = oppSlot (tscQSlot j) then .rotR else .empty

/-- Coarse 2-beat transition `G : Fin 4 × Fin 4 → Fin 4 × Fin 4` of the Morita RE / glider-wire cell. -/
def tscCoarseRule (st : Fin 4 × Fin 4) : Fin 4 × Fin 4 :=
  if isPerpQ canonA canonB (tscPSlot st.1) (tscQSlot st.2) then
    (⟨(st.1.val + 1) % 4, Nat.mod_lt _ (by decide)⟩,
     ⟨(st.2.val + 1) % 4, Nat.mod_lt _ (by decide)⟩)
  else
    (st.1, ⟨(st.2.val + 2) % 4, Nat.mod_lt _ (by decide)⟩)

/-- Exact section `σ : (Fin 4 × Fin 4) → (Mat5 → Fin 24 → Sym5)` on infinite `{3,4,3,4}`. -/
def tscSection (st : Fin 4 × Fin 4) : Mat5 → Fin 24 → Sym5 :=
  fun w =>
    if tscMat5Eq w mat5Id then tscCenterCell st
    else if tscMat5Eq w (tscMirrorTile ⟨0, by decide⟩) then tscMirrorCell ⟨0, by decide⟩
    else if tscMat5Eq w (tscMirrorTile ⟨1, by decide⟩) then tscMirrorCell ⟨1, by decide⟩
    else if tscMat5Eq w (tscMirrorTile ⟨2, by decide⟩) then tscMirrorCell ⟨2, by decide⟩
    else if tscMat5Eq w (tscMirrorTile ⟨3, by decide⟩) then tscMirrorCell ⟨3, by decide⟩
    else fun _ => .empty

/-- Exact readback `F : (Mat5 → Fin 24 → Sym5) → (Fin 4 × Fin 4)` inspecting `mat5Id`. -/
def tscRead (cfg : Mat5 → Fin 24 → Sym5) : Fin 4 × Fin 4 :=
  let c := cfg mat5Id
  let r : Fin 4 :=
    if c (tscPSlot ⟨0, by decide⟩) = .rotR then ⟨0, by decide⟩
    else if c (tscPSlot ⟨1, by decide⟩) = .rotR then ⟨1, by decide⟩
    else if c (tscPSlot ⟨2, by decide⟩) = .rotR then ⟨2, by decide⟩
    else ⟨3, by decide⟩
  let q : Fin 4 :=
    if c (tscQSlot ⟨0, by decide⟩) = .pulse then ⟨0, by decide⟩
    else if c (tscQSlot ⟨1, by decide⟩) = .pulse then ⟨1, by decide⟩
    else if c (tscQSlot ⟨2, by decide⟩) = .pulse then ⟨2, by decide⟩
    else ⟨3, by decide⟩
  (r, q)

/-- Exact beat-1 intermediate global configuration on infinite `{3,4,3,4}` for target coarse state `st'`. -/
def tscMidConfig (st' : Fin 4 × Fin 4) : Mat5 → Fin 24 → Sym5 :=
  fun w s =>
    if tscMat5Eq w (coxeterStep mat5Id canonA) && decide (s = canonA) then .ancA
    else if tscMat5Eq w (coxeterStep mat5Id canonB) && decide (s = canonB) then .ancB
    else if tscMat5Eq w (coxeterStep mat5Id (tscPSlot st'.1)) && decide (s = tscPSlot st'.1) then .rotR
    else if tscMat5Eq w (coxeterStep mat5Id (tscQSlot st'.2)) && decide (s = tscQSlot st'.2) then .pulse
    else if (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨0, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨0, by decide⟩))) ||
            (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨1, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨1, by decide⟩))) ||
            (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨2, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨2, by decide⟩))) ||
            (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨3, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨3, by decide⟩))) then .rotR
    else .empty

private theorem tsc_coxeterStep_invol (w : Mat5) (s : Fin 24) :
    coxeterStep (coxeterStep w s) s = w := by
  unfold coxeterStep
  apply Matrix.of.injective
  have hRefl : mat5Mul (facetRefl s) (facetRefl s) = mat5Id :=
    thm_reflection_involution (facetNormal s) (thm_24_facets_geometry.2.2.1 s)
  rw [toMat5_mul, toMat5_mul, Matrix.mul_assoc, ← toMat5_mul, hRefl, toMat5_id, mul_one]

private theorem tsc_coxeterStep_eq_iff (w u : Mat5) (s : Fin 24) :
    coxeterStep w s = u ↔ w = coxeterStep u s :=
  ⟨fun h => by rw [← h, tsc_coxeterStep_invol], fun h => by rw [h, tsc_coxeterStep_invol]⟩

private theorem tsc_local_center_step :
    ∀ (st : Fin 4 × Fin 4) (s : Fin 24),
      localTrackless5 (tscCenterCell st) s = tscCenterCell (tscCoarseRule st) s := by
  decide

private theorem tsc_local_mirror_fix :
    ∀ (j : Fin 4) (s : Fin 24),
      localTrackless5 (tscMirrorCell j) s = tscMirrorCell j s := by
  decide

private theorem tsc_mid_cells_fixed :
    (∀ s : Fin 24, localTrackless5 (fun t => if t = canonA then .ancA else .empty) s =
      (if s = canonA then .ancA else .empty)) ∧
    (∀ s : Fin 24, localTrackless5 (fun t => if t = canonB then .ancB else .empty) s =
      (if s = canonB then .ancB else .empty)) ∧
    (∀ (r : Fin 4) (s : Fin 24), localTrackless5 (fun t => if t = tscPSlot r then .rotR else .empty) s =
      (if s = tscPSlot r then .rotR else .empty)) ∧
    (∀ (j : Fin 4) (s : Fin 24), localTrackless5 (fun t => if t = oppSlot (tscQSlot j) then .rotR else .empty) s =
      (if s = oppSlot (tscQSlot j) then .rotR else .empty)) ∧
    (∀ (j : Fin 4) (s : Fin 24),
      localTrackless5 (fun t => if t = tscQSlot j then .pulse else if t = oppSlot (tscQSlot j) then .rotR else .empty) s =
      (if s = tscQSlot j then .pulse else if s = oppSlot (tscQSlot j) then .rotR else .empty)) := by
  decide

private theorem tsc_coxeterStep_id (a : Fin 24) :
    coxeterStep mat5Id a = facetRefl a := by
  unfold coxeterStep
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_id, one_mul]

private theorem tsc_mat5Vec_mul (A B : Mat5) (v : Vec5) :
    mat5Vec (mat5Mul A B) v = mat5Vec A (mat5Vec B v) := by
  rw [mat5Vec_eq_mulVec, toMat5_mul, ← Matrix.mulVec_mulVec, ← mat5Vec_eq_mulVec, ← mat5Vec_eq_mulVec]

private theorem tsc_mirrorTile_center (j : Fin 4) :
    mat5Vec (tscMirrorTile j) baseCenter =
      mat5Vec (facetRefl (tscQSlot j)) (mat5Vec (facetRefl (oppSlot (tscQSlot j))) baseCenter) := by
  unfold tscMirrorTile coxeterStep
  rw [tsc_mat5Vec_mul, tsc_mat5Vec_mul, mat5Vec_eq_mulVec, toMat5_id, Matrix.one_mulVec]

private theorem tsc_refl_baseCenter (s : Fin 24) :
    mat5Vec (facetRefl s) baseCenter = baseCenter + ((2 : ℤ) : ZSqrt2) • facetNormal s := by
  have hF : ∀ a : Fin 24, twiceForm (facetNormal a) baseCenter = ((-2 : ℤ) : ZSqrt2) := by decide
  rw [mat5Vec_eq_mulVec]
  change (Vibe.Compute.Coxeter3434.gen s).mulVec baseCenter = _
  rw [Vibe.Compute.CoxeterOrbit3434.gen_mulVec]
  have hForm : Vibe.Compute.CoxeterOrbit3434.form (facetNormal s) baseCenter = ((-2 : ℤ) : ZSqrt2) := by
    unfold Vibe.Compute.CoxeterOrbit3434.form
    rw [← mat5Vec_eq_mulVec, ← dot5_eq_dot]
    exact hF s
  rw [hForm]
  funext k; simp only [Pi.add_apply, Pi.sub_apply, Pi.smul_apply, smul_eq_mul]; push_cast; ring

private theorem tsc_antipodal_baseCenter (a : Fin 24) :
    mat5Vec (facetRefl a) (mat5Vec (facetRefl (oppSlot a)) baseCenter) =
      ((5 : ℤ) : ZSqrt2) • baseCenter + ((12 : ℤ) : ZSqrt2) • facetNormal a := by
  have hOppSum : ∀ (x : Fin 24) (i : Fin 5),
      facetNormal x i + facetNormal (oppSlot x) i = ((2 : ℤ) : ZSqrt2) * baseCenter i := by decide
  have hF : ∀ s : Fin 24, twiceForm (facetNormal s) baseCenter = ((-2 : ℤ) : ZSqrt2) := by decide
  have hN : ∀ s : Fin 24, twiceForm (facetNormal s) (facetNormal s) = ((2 : ℤ) : ZSqrt2) := by decide
  have hV1 : mat5Vec (facetRefl (oppSlot a)) baseCenter =
      ((5 : ℤ) : ZSqrt2) • baseCenter - ((2 : ℤ) : ZSqrt2) • facetNormal a := by
    rw [tsc_refl_baseCenter (oppSlot a)]
    funext k
    have hk := hOppSum a k
    simp only [Pi.add_apply, Pi.sub_apply, Pi.smul_apply, smul_eq_mul]
    have hM : facetNormal (oppSlot a) k = ((2 : ℤ) : ZSqrt2) * baseCenter k - facetNormal a k := by
      calc facetNormal (oppSlot a) k = facetNormal a k + facetNormal (oppSlot a) k - facetNormal a k := by ring
        _ = ((2 : ℤ) : ZSqrt2) * baseCenter k - facetNormal a k := by rw [hk]
    rw [hM]; push_cast; ring
  rw [hV1, mat5Vec_eq_mulVec]
  change (Vibe.Compute.Coxeter3434.gen a).mulVec _ = _
  rw [Vibe.Compute.CoxeterOrbit3434.gen_mulVec]
  have hForm : Vibe.Compute.CoxeterOrbit3434.form (facetNormal a)
      (((5 : ℤ) : ZSqrt2) • baseCenter - ((2 : ℤ) : ZSqrt2) • facetNormal a) = ((-14 : ℤ) : ZSqrt2) := by
    unfold Vibe.Compute.CoxeterOrbit3434.form
    rw [Matrix.mulVec_sub, Matrix.mulVec_smul, Matrix.mulVec_smul,
        dotProduct_sub, dotProduct_smul, dotProduct_smul,
        ← mat5Vec_eq_mulVec, ← mat5Vec_eq_mulVec, ← dot5_eq_dot, ← dot5_eq_dot]
    change (((5 : ℤ) : ZSqrt2)) * twiceForm (facetNormal a) baseCenter -
           (((2 : ℤ) : ZSqrt2)) * twiceForm (facetNormal a) (facetNormal a) = ((-14 : ℤ) : ZSqrt2)
    rw [hF a, hN a]; push_cast; ring
  rw [hForm]
  funext k; simp only [Pi.add_apply, Pi.sub_apply, Pi.smul_apply, smul_eq_mul]; push_cast; ring

private theorem tsc_facetNormal_inj (a b : Fin 24) (h : facetNormal a = facetNormal b) : a = b := by
  have hD : ∀ x y : Fin 24, x ≠ y →
      (List.finRange 5).all (fun k => decide (facetNormal x k = facetNormal y k)) = false := by decide
  by_contra hab
  have hT : (List.finRange 5).all (fun k => decide (facetNormal a k = facetNormal b k)) = true := by simp [h]
  rw [hD a b hab] at hT; cases hT

private theorem tsc_zsqrt2_intCast (c : ℤ) : (c : ZSqrt2) = ⟨c, 0⟩ := by
  induction c using Int.induction_on with
  | zero => rfl
  | succ n ih =>
    change ((n : ℤ) : ZSqrt2) + 1 = ⟨(n : ℤ) + 1, 0⟩
    rw [ih]; ext <;> rfl
  | pred n ih =>
    change ((-(n : ℤ) : ℤ) : ZSqrt2) - 1 = ⟨-(n : ℤ) - 1, 0⟩
    rw [ih]; ext <;> rfl

private theorem tsc_zsqrt2_scale_inj (c : ℤ) (hc : c ≠ 0) (u v : ZSqrt2)
    (h : (c : ZSqrt2) * u = (c : ZSqrt2) * v) : u = v := by
  rw [tsc_zsqrt2_intCast c] at h
  have ha := congrArg ZSqrt2.a h
  have hb := congrArg ZSqrt2.b h
  change c * u.a + 2 * 0 * u.b = c * v.a + 2 * 0 * v.b at ha
  change c * u.b + 0 * u.a = c * v.b + 0 * v.a at hb
  simp only [mul_zero, zero_mul, add_zero] at ha hb
  exact ZSqrt2.ext (Int.eq_of_mul_eq_mul_left hc ha) (Int.eq_of_mul_eq_mul_left hc hb)

private theorem tsc_tiles_distinct :
    (∀ j : Fin 4, mat5Id ≠ tscMirrorTile j) ∧
    (∀ i j : Fin 4, i ≠ j → tscMirrorTile i ≠ tscMirrorTile j) ∧
    (∀ a b : Fin 24, a ≠ b → coxeterStep mat5Id a ≠ coxeterStep mat5Id b) := by
  have hQInj : ∀ x y : Fin 4, tscQSlot x = tscQSlot y → x = y := by decide
  have hN4 : ∀ s : Fin 24, facetNormal s ⟨4, by decide⟩ = 1 := by decide
  refine ⟨?_, ?_, ?_⟩
  · intro j hEq
    have hV := congrArg (fun M => mat5Vec M baseCenter ⟨4, by decide⟩) hEq
    rw [tsc_mirrorTile_center j, tsc_antipodal_baseCenter (tscQSlot j)] at hV
    have hId4 : mat5Vec mat5Id baseCenter ⟨4, by decide⟩ = 1 := by decide
    rw [hId4] at hV
    simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul, hN4] at hV
    have hB4 : baseCenter ⟨4, by decide⟩ = 1 := rfl
    rw [hB4] at hV
    have h17 : (1 : ZSqrt2) = ((5 : ℤ) : ZSqrt2) * 1 + ((12 : ℤ) : ZSqrt2) * 1 := hV
    have hNe : (1 : ZSqrt2) ≠ ((5 : ℤ) : ZSqrt2) * 1 + ((12 : ℤ) : ZSqrt2) * 1 := by decide
    exact hNe h17
  · intro i j hij hEq
    have hV := congrArg (fun M => mat5Vec M baseCenter) hEq
    rw [tsc_mirrorTile_center i, tsc_mirrorTile_center j,
        tsc_antipodal_baseCenter (tscQSlot i), tsc_antipodal_baseCenter (tscQSlot j)] at hV
    have hFN : facetNormal (tscQSlot i) = facetNormal (tscQSlot j) := by
      funext k
      have hk := congrFun hV k
      simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul] at hk
      have h12 : ((12 : ℤ) : ZSqrt2) * facetNormal (tscQSlot i) k =
          ((12 : ℤ) : ZSqrt2) * facetNormal (tscQSlot j) k := add_left_cancel hk
      exact tsc_zsqrt2_scale_inj 12 (by omega) _ _ h12
    exact hij (hQInj i j (tsc_facetNormal_inj _ _ hFN))
  · intro a b hab hEq
    rw [tsc_coxeterStep_id, tsc_coxeterStep_id] at hEq
    have hV := congrArg (fun M => mat5Vec M baseCenter) hEq
    rw [tsc_refl_baseCenter a, tsc_refl_baseCenter b] at hV
    have hFN : facetNormal a = facetNormal b := by
      funext k
      have hk := congrFun hV k
      simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul] at hk
      have h2 : ((2 : ℤ) : ZSqrt2) * facetNormal a k = ((2 : ℤ) : ZSqrt2) * facetNormal b k := add_left_cancel hk
      exact tsc_zsqrt2_scale_inj 2 (by omega) _ _ h2
    exact hab (tsc_facetNormal_inj a b hFN)

private theorem tsc_slots_disjoint :
    (canonA ≠ canonB) ∧
    (∀ r : Fin 4, tscPSlot r ≠ canonA ∧ tscPSlot r ≠ canonB) ∧
    (∀ q : Fin 4, tscQSlot q ≠ canonA ∧ tscQSlot q ≠ canonB) ∧
    (∀ r q : Fin 4, tscPSlot r ≠ tscQSlot q) ∧
    (∀ j : Fin 4, oppSlot (tscQSlot j) ≠ canonA ∧ oppSlot (tscQSlot j) ≠ canonB) ∧
    (∀ r j : Fin 4, oppSlot (tscQSlot j) ≠ tscPSlot r) ∧
    (∀ q j : Fin 4, oppSlot (tscQSlot j) ≠ tscQSlot q) ∧
    (∀ i j : Fin 4, i ≠ j → tscPSlot i ≠ tscPSlot j ∧ tscQSlot i ≠ tscQSlot j ∧ oppSlot (tscQSlot i) ≠ oppSlot (tscQSlot j)) := by
  decide

private theorem tsc_mat5Eq_refl (A : Mat5) : tscMat5Eq A A = true :=
  (tsc_mat5Eq_iff A A).mpr rfl

private theorem tsc_mat5Eq_false_of_ne {A B : Mat5} (h : A ≠ B) : tscMat5Eq A B = false := by
  cases hB : tscMat5Eq A B with
  | false => rfl
  | true => exact absurd ((tsc_mat5Eq_iff A B).mp hB) h

private theorem tsc_section_at_id (st : Fin 4 × Fin 4) :
    tscSection st mat5Id = tscCenterCell st := by
  unfold tscSection; simp [tsc_mat5Eq_refl]

private theorem tsc_readsBack (st : Fin 4 × Fin 4) : tscRead (tscSection st) = st := by
  unfold tscRead
  rw [tsc_section_at_id]
  revert st
  decide

private theorem tsc_mirror_step_back (j : Fin 4) :
    coxeterStep (tscMirrorTile j) (oppSlot (tscQSlot j)) = coxeterStep mat5Id (tscQSlot j) := by
  unfold tscMirrorTile
  exact tsc_coxeterStep_invol _ _

private theorem tsc_section_cases (st : Fin 4 × Fin 4) (u : Mat5) :
    (u = mat5Id → tscSection st u = tscCenterCell st) ∧
    (∀ j : Fin 4, u = tscMirrorTile j → tscSection st u = tscMirrorCell j) ∧
    (u ≠ mat5Id → (∀ j : Fin 4, u ≠ tscMirrorTile j) → tscSection st u = fun _ => .empty) := by
  have hNe0 : ∀ j : Fin 4, tscMirrorTile j ≠ mat5Id :=
    fun j h => tsc_tiles_distinct.1 j h.symm
  have hNeM : ∀ i j : Fin 4, i ≠ j → tscMirrorTile i ≠ tscMirrorTile j :=
    tsc_tiles_distinct.2.1
  refine ⟨fun h => by rw [h, tsc_section_at_id], ?_, ?_⟩
  · intro j hj; subst hj; unfold tscSection
    fin_cases j
    · rw [tsc_mat5Eq_false_of_ne (hNe0 ⟨0, by decide⟩), tsc_mat5Eq_refl]; rfl
    · rw [tsc_mat5Eq_false_of_ne (hNe0 ⟨1, by decide⟩),
          tsc_mat5Eq_false_of_ne (hNeM ⟨1, by decide⟩ ⟨0, by decide⟩ (by decide)), tsc_mat5Eq_refl]; rfl
    · rw [tsc_mat5Eq_false_of_ne (hNe0 ⟨2, by decide⟩),
          tsc_mat5Eq_false_of_ne (hNeM ⟨2, by decide⟩ ⟨0, by decide⟩ (by decide)),
          tsc_mat5Eq_false_of_ne (hNeM ⟨2, by decide⟩ ⟨1, by decide⟩ (by decide)), tsc_mat5Eq_refl]; rfl
    · rw [tsc_mat5Eq_false_of_ne (hNe0 ⟨3, by decide⟩),
          tsc_mat5Eq_false_of_ne (hNeM ⟨3, by decide⟩ ⟨0, by decide⟩ (by decide)),
          tsc_mat5Eq_false_of_ne (hNeM ⟨3, by decide⟩ ⟨1, by decide⟩ (by decide)),
          tsc_mat5Eq_false_of_ne (hNeM ⟨3, by decide⟩ ⟨2, by decide⟩ (by decide)), tsc_mat5Eq_refl]; rfl
  · intro h0 hM; unfold tscSection
    rw [tsc_mat5Eq_false_of_ne h0,
        tsc_mat5Eq_false_of_ne (hM ⟨0, by decide⟩),
        tsc_mat5Eq_false_of_ne (hM ⟨1, by decide⟩),
        tsc_mat5Eq_false_of_ne (hM ⟨2, by decide⟩),
        tsc_mat5Eq_false_of_ne (hM ⟨3, by decide⟩)]
    rfl

private theorem tsc_midConfig_spec (st' : Fin 4 × Fin 4) (w : Mat5) (s : Fin 24) :
    tscMidConfig st' w s =
      if w = coxeterStep mat5Id s then tscCenterCell st' s
      else if ∃ j : Fin 4, w = coxeterStep mat5Id (tscQSlot j) ∧ s = oppSlot (tscQSlot j) then .rotR
      else .empty := by
  have hStepNe : ∀ a b : Fin 24, a ≠ b → coxeterStep mat5Id a ≠ coxeterStep mat5Id b :=
    tsc_tiles_distinct.2.2
  have hSD := tsc_slots_disjoint
  unfold tscMidConfig
  by_cases h1 : w = coxeterStep mat5Id canonA ∧ s = canonA
  · rcases h1 with ⟨rfl, rfl⟩
    have hA : tscMat5Eq (coxeterStep mat5Id canonA) (coxeterStep mat5Id canonA) = true := tsc_mat5Eq_refl _
    simp [hA, tscCenterCell]
  · have hB1 : (tscMat5Eq w (coxeterStep mat5Id canonA) && decide (s = canonA)) = false := by
      cases hEq : tscMat5Eq w (coxeterStep mat5Id canonA) with
      | false => rfl
      | true =>
        have hw := (tsc_mat5Eq_iff _ _).mp hEq
        have hs : s ≠ canonA := fun hs => h1 ⟨hw, hs⟩
        simp [hs]
    rw [hB1]; simp only [Bool.false_eq_true, ite_false]
    by_cases h2 : w = coxeterStep mat5Id canonB ∧ s = canonB
    · rcases h2 with ⟨rfl, rfl⟩
      simp [tsc_mat5Eq_refl, tscCenterCell, hSD.1.symm]
    · have hB2 : (tscMat5Eq w (coxeterStep mat5Id canonB) && decide (s = canonB)) = false := by
        cases hEq : tscMat5Eq w (coxeterStep mat5Id canonB) with
        | false => rfl
        | true =>
          have hw := (tsc_mat5Eq_iff _ _).mp hEq
          have hs : s ≠ canonB := fun hs => h2 ⟨hw, hs⟩
          simp [hs]
      rw [hB2]; simp only [Bool.false_eq_true, ite_false]
      by_cases h3 : w = coxeterStep mat5Id (tscPSlot st'.1) ∧ s = tscPSlot st'.1
      · rcases h3 with ⟨rfl, rfl⟩
        simp [tsc_mat5Eq_refl, tscCenterCell, (hSD.2.1 st'.1).1, (hSD.2.1 st'.1).2]
      · have hB3 : (tscMat5Eq w (coxeterStep mat5Id (tscPSlot st'.1)) && decide (s = tscPSlot st'.1)) = false := by
          cases hEq : tscMat5Eq w (coxeterStep mat5Id (tscPSlot st'.1)) with
          | false => rfl
          | true =>
            have hw := (tsc_mat5Eq_iff _ _).mp hEq
            have hs : s ≠ tscPSlot st'.1 := fun hs => h3 ⟨hw, hs⟩
            simp [hs]
        rw [hB3]; simp only [Bool.false_eq_true, ite_false]
        by_cases h4 : w = coxeterStep mat5Id (tscQSlot st'.2) ∧ s = tscQSlot st'.2
        · rcases h4 with ⟨rfl, rfl⟩
          simp [tsc_mat5Eq_refl, tscCenterCell, (hSD.2.2.1 st'.2).1, (hSD.2.2.1 st'.2).2,
                (hSD.2.2.2.1 st'.1 st'.2).symm]
        · have hB4 : (tscMat5Eq w (coxeterStep mat5Id (tscQSlot st'.2)) && decide (s = tscQSlot st'.2)) = false := by
            cases hEq : tscMat5Eq w (coxeterStep mat5Id (tscQSlot st'.2)) with
            | false => rfl
            | true =>
              have hw := (tsc_mat5Eq_iff _ _).mp hEq
              have hs : s ≠ tscQSlot st'.2 := fun hs => h4 ⟨hw, hs⟩
              simp [hs]
          rw [hB4]; simp only [Bool.false_eq_true, ite_false]
          have hCenterEmpty : w = coxeterStep mat5Id s → tscCenterCell st' s = .empty := by
            intro hw; unfold tscCenterCell
            have hsA : s ≠ canonA := fun hs => h1 ⟨by rw [← hs]; exact hw, hs⟩
            have hsB : s ≠ canonB := fun hs => h2 ⟨by rw [← hs]; exact hw, hs⟩
            have hsP : s ≠ tscPSlot st'.1 := fun hs => h3 ⟨by rw [← hs]; exact hw, hs⟩
            have hsQ : s ≠ tscQSlot st'.2 := fun hs => h4 ⟨by rw [← hs]; exact hw, hs⟩
            simp [hsA, hsB, hsP, hsQ]
          have hOrIff :
              (((tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨0, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨0, by decide⟩))) ||
                (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨1, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨1, by decide⟩))) ||
                (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨2, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨2, by decide⟩))) ||
                (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨3, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨3, by decide⟩)))) = true) ↔
              (∃ j : Fin 4, w = coxeterStep mat5Id (tscQSlot j) ∧ s = oppSlot (tscQSlot j)) := by
            simp only [Bool.or_eq_true, Bool.and_eq_true, tsc_mat5Eq_iff, decide_eq_true_eq]
            constructor
            · rintro (((h | h) | h) | h)
              · exact ⟨⟨0, by decide⟩, h⟩
              · exact ⟨⟨1, by decide⟩, h⟩
              · exact ⟨⟨2, by decide⟩, h⟩
              · exact ⟨⟨3, by decide⟩, h⟩
            · rintro ⟨j, hj⟩; fin_cases j
              · exact Or.inl (Or.inl (Or.inl hj))
              · exact Or.inl (Or.inl (Or.inr hj))
              · exact Or.inl (Or.inr hj)
              · exact Or.inr hj
          by_cases hMir : ∃ j : Fin 4, w = coxeterStep mat5Id (tscQSlot j) ∧ s = oppSlot (tscQSlot j)
          · have hNotSame : w ≠ coxeterStep mat5Id s := by
              rcases hMir with ⟨j, rfl, rfl⟩
              exact hStepNe (tscQSlot j) (oppSlot (tscQSlot j)) (hSD.2.2.2.2.2.2.1 j j).symm
            rw [hOrIff.mpr hMir]; simp only [ite_true, ite_eq_right hNotSame, ite_eq_left hMir]
          · have hOrF :
                ((tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨0, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨0, by decide⟩))) ||
                 (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨1, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨1, by decide⟩))) ||
                 (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨2, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨2, by decide⟩))) ||
                 (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨3, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨3, by decide⟩)))) = false := by
              cases hB : ((tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨0, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨0, by decide⟩))) ||
                          (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨1, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨1, by decide⟩))) ||
                          (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨2, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨2, by decide⟩))) ||
                          (tscMat5Eq w (coxeterStep mat5Id (tscQSlot ⟨3, by decide⟩)) && decide (s = oppSlot (tscQSlot ⟨3, by decide⟩)))) with
              | false => rfl
              | true => exact absurd (hOrIff.mp hB) hMir
            rw [hOrF]; simp only [Bool.false_eq_true, ite_false, ite_eq_right hMir]
            by_cases hw : w = coxeterStep mat5Id s
            · rw [ite_eq_left hw, hCenterEmpty hw]
            · rw [ite_eq_right hw]

private theorem tsc_beat1 (st : Fin 4 × Fin 4) :
    globalPCA coxeterStep localTrackless5 (tscSection st) = tscMidConfig (tscCoarseRule st) := by
  funext w s
  unfold globalPCA streamExch liftLocal
  rw [tsc_midConfig_spec]
  by_cases hId : coxeterStep w s = mat5Id
  · have hw : w = coxeterStep mat5Id s := (tsc_coxeterStep_eq_iff w mat5Id s).mp hId
    rw [hId, tsc_section_at_id, tsc_local_center_step, ite_eq_left hw]
  · have hwNe : w ≠ coxeterStep mat5Id s := fun h => hId ((tsc_coxeterStep_eq_iff w mat5Id s).mpr h)
    rw [ite_eq_right hwNe]
    by_cases hMir : ∃ j : Fin 4, coxeterStep w s = tscMirrorTile j
    · obtain ⟨j, hj⟩ := hMir
      rw [(tsc_section_cases st (coxeterStep w s)).2.1 j hj, tsc_local_mirror_fix]
      unfold tscMirrorCell
      by_cases hs : s = oppSlot (tscQSlot j)
      · subst hs
        have hw : w = coxeterStep mat5Id (tscQSlot j) := by
          have h1 := (tsc_coxeterStep_eq_iff w (tscMirrorTile j) (oppSlot (tscQSlot j))).mp hj
          rwa [tsc_mirror_step_back] at h1
        rw [ite_eq_left rfl, ite_eq_left ⟨j, hw, rfl⟩]
      · rw [ite_eq_right hs]
        have hNoEx : ¬ ∃ k : Fin 4, w = coxeterStep mat5Id (tscQSlot k) ∧ s = oppSlot (tscQSlot k) := by
          rintro ⟨k, rfl, rfl⟩
          have hEq : tscMirrorTile k = tscMirrorTile j := hj
          have hkj : k = j := by
            by_contra hne
            exact tsc_tiles_distinct.2.1 k j hne hEq
          subst hkj; exact hs rfl
        rw [ite_eq_right hNoEx]
    · push Not at hMir
      rw [(tsc_section_cases st (coxeterStep w s)).2.2 hId hMir,
          thm_trackless5_bijective_equivariant_conservative.2.2.2.2]
      have hNoEx : ¬ ∃ k : Fin 4, w = coxeterStep mat5Id (tscQSlot k) ∧ s = oppSlot (tscQSlot k) := by
        rintro ⟨k, rfl, rfl⟩
        exact hMir k rfl
      rw [ite_eq_right hNoEx]

private theorem tsc_local_fixes_mid (st' : Fin 4 × Fin 4) (w : Mat5) :
    localTrackless5 (tscMidConfig st' w) = tscMidConfig st' w := by
  have hStepNe : ∀ a b : Fin 24, a ≠ b → coxeterStep mat5Id a ≠ coxeterStep mat5Id b :=
    tsc_tiles_distinct.2.2
  have hSD := tsc_slots_disjoint
  have hCell : ∀ f : Fin 24 → Sym5, (∀ s, tscMidConfig st' w s = f s) →
      (∀ s, localTrackless5 f s = f s) → localTrackless5 (tscMidConfig st' w) = tscMidConfig st' w := by
    intro f hf hfix; have hEq : tscMidConfig st' w = f := funext hf; rw [hEq]; exact funext hfix
  by_cases hA : w = coxeterStep mat5Id canonA
  · subst hA
    apply hCell (fun t => if t = canonA then .ancA else .empty) _ tsc_mid_cells_fixed.1
    intro s; rw [tsc_midConfig_spec]
    by_cases hs : s = canonA
    · subst hs; simp [tscCenterCell]
    · have h1 : coxeterStep mat5Id canonA ≠ coxeterStep mat5Id s := hStepNe _ _ (Ne.symm hs)
      have h2 : ¬ ∃ j : Fin 4, coxeterStep mat5Id canonA = coxeterStep mat5Id (tscQSlot j) ∧ s = oppSlot (tscQSlot j) := by
        rintro ⟨j, hj, _⟩; exact hStepNe _ _ (hSD.2.2.1 j).1.symm hj
      simp [h1, h2, hs]
  · by_cases hB : w = coxeterStep mat5Id canonB
    · subst hB
      apply hCell (fun t => if t = canonB then .ancB else .empty) _ tsc_mid_cells_fixed.2.1
      intro s; rw [tsc_midConfig_spec]
      by_cases hs : s = canonB
      · subst hs; simp [tscCenterCell, hSD.1.symm]
      · have h1 : coxeterStep mat5Id canonB ≠ coxeterStep mat5Id s := hStepNe _ _ (Ne.symm hs)
        have h2 : ¬ ∃ j : Fin 4, coxeterStep mat5Id canonB = coxeterStep mat5Id (tscQSlot j) ∧ s = oppSlot (tscQSlot j) := by
          rintro ⟨j, hj, _⟩; exact hStepNe _ _ (hSD.2.2.1 j).2.symm hj
        simp [h1, h2, hs]
    · by_cases hP : w = coxeterStep mat5Id (tscPSlot st'.1)
      · subst hP
        apply hCell (fun t => if t = tscPSlot st'.1 then .rotR else .empty) _ (tsc_mid_cells_fixed.2.2.1 st'.1)
        intro s; rw [tsc_midConfig_spec]
        by_cases hs : s = tscPSlot st'.1
        · subst hs; simp [tscCenterCell, (hSD.2.1 st'.1).1, (hSD.2.1 st'.1).2]
        · have h1 : coxeterStep mat5Id (tscPSlot st'.1) ≠ coxeterStep mat5Id s := hStepNe _ _ (Ne.symm hs)
          have h2 : ¬ ∃ j : Fin 4, coxeterStep mat5Id (tscPSlot st'.1) = coxeterStep mat5Id (tscQSlot j) ∧ s = oppSlot (tscQSlot j) := by
            rintro ⟨j, hj, _⟩; exact hStepNe _ _ (hSD.2.2.2.1 st'.1 j) hj
          simp [h1, h2, hs]
      · by_cases hQ : ∃ j : Fin 4, w = coxeterStep mat5Id (tscQSlot j)
        · obtain ⟨j, rfl⟩ := hQ
          by_cases hjq : j = st'.2
          · subst hjq
            apply hCell (fun t => if t = tscQSlot st'.2 then .pulse else if t = oppSlot (tscQSlot st'.2) then .rotR else .empty)
              _ (tsc_mid_cells_fixed.2.2.2.2 st'.2)
            intro s; rw [tsc_midConfig_spec]
            by_cases hs : s = tscQSlot st'.2
            · subst hs; simp [tscCenterCell, (hSD.2.2.1 st'.2).1, (hSD.2.2.1 st'.2).2, (hSD.2.2.2.1 st'.1 st'.2).symm]
            · have h1 : coxeterStep mat5Id (tscQSlot st'.2) ≠ coxeterStep mat5Id s := hStepNe _ _ (Ne.symm hs)
              rw [ite_eq_right h1, ite_eq_right hs]
              by_cases hso : s = oppSlot (tscQSlot st'.2)
              · subst hso; simp [show ∃ k : Fin 4, coxeterStep mat5Id (tscQSlot st'.2) = coxeterStep mat5Id (tscQSlot k) ∧
                  oppSlot (tscQSlot st'.2) = oppSlot (tscQSlot k) from ⟨st'.2, rfl, rfl⟩]
              · have h2 : ¬ ∃ k : Fin 4, coxeterStep mat5Id (tscQSlot st'.2) = coxeterStep mat5Id (tscQSlot k) ∧ s = oppSlot (tscQSlot k) := by
                  rintro ⟨k, hk, rfl⟩
                  have hjk : st'.2 = k := by
                    by_contra hne
                    exact hStepNe _ _ (hSD.2.2.2.2.2.2.2 st'.2 k hne).2.1 hk
                  rw [hjk] at hso; exact hso rfl
                rw [ite_eq_right h2, ite_eq_right hso]
          · apply hCell (fun t => if t = oppSlot (tscQSlot j) then .rotR else .empty) _ (tsc_mid_cells_fixed.2.2.2.1 j)
            intro s; rw [tsc_midConfig_spec]
            by_cases hs : s = tscQSlot j
            · subst hs
              have hNeQ : tscQSlot j ≠ tscQSlot st'.2 := (hSD.2.2.2.2.2.2.2 j st'.2 hjq).2.1
              have hNeO : tscQSlot j ≠ oppSlot (tscQSlot j) := (hSD.2.2.2.2.2.2.1 j j).symm
              simp [tscCenterCell, (hSD.2.2.1 j).1, (hSD.2.2.1 j).2, (hSD.2.2.2.1 st'.1 j).symm, hNeQ, hNeO]
            · have h1 : coxeterStep mat5Id (tscQSlot j) ≠ coxeterStep mat5Id s := hStepNe _ _ (Ne.symm hs)
              rw [ite_eq_right h1]
              by_cases hso : s = oppSlot (tscQSlot j)
              · subst hso; simp [show ∃ k : Fin 4, coxeterStep mat5Id (tscQSlot j) = coxeterStep mat5Id (tscQSlot k) ∧
                  oppSlot (tscQSlot j) = oppSlot (tscQSlot k) from ⟨j, rfl, rfl⟩]
              · have h2 : ¬ ∃ k : Fin 4, coxeterStep mat5Id (tscQSlot j) = coxeterStep mat5Id (tscQSlot k) ∧ s = oppSlot (tscQSlot k) := by
                  rintro ⟨k, hk, rfl⟩
                  have hjk : j = k := by
                    by_contra hne
                    exact hStepNe _ _ (hSD.2.2.2.2.2.2.2 j k hne).2.1 hk
                  subst hjk; exact hso rfl
                rw [ite_eq_right h2, ite_eq_right hso]
        · push Not at hQ
          apply hCell (fun _ => .empty) _ (fun s => congrFun thm_trackless5_bijective_equivariant_conservative.2.2.2.2 s)
          intro s; rw [tsc_midConfig_spec]
          have h2 : ¬ ∃ j : Fin 4, w = coxeterStep mat5Id (tscQSlot j) ∧ s = oppSlot (tscQSlot j) :=
            fun ⟨j, hj, _⟩ => hQ j hj
          rw [ite_eq_right h2]
          by_cases hw : w = coxeterStep mat5Id s
          · rw [ite_eq_left hw]; unfold tscCenterCell
            have hsA : s ≠ canonA := fun hs => hA (by rw [← hs]; exact hw)
            have hsB : s ≠ canonB := fun hs => hB (by rw [← hs]; exact hw)
            have hsP : s ≠ tscPSlot st'.1 := fun hs => hP (by rw [← hs]; exact hw)
            have hsQ : s ≠ tscQSlot st'.2 := fun hs => hQ st'.2 (by rw [← hs]; exact hw)
            simp [hsA, hsB, hsP, hsQ]
          · rw [ite_eq_right hw]

private theorem tsc_beat2 (st' : Fin 4 × Fin 4) :
    globalPCA coxeterStep localTrackless5 (tscMidConfig st') = tscSection st' := by
  funext w s
  unfold globalPCA streamExch liftLocal
  rw [tsc_local_fixes_mid, tsc_midConfig_spec]
  by_cases hId : w = mat5Id
  · subst hId
    rw [tsc_section_at_id, ite_eq_left rfl]
  · have hStepNe : coxeterStep w s ≠ coxeterStep mat5Id s :=
      fun h => hId (by have := congrArg (fun m => coxeterStep m s) h; simpa [tsc_coxeterStep_invol] using this)
    rw [ite_eq_right hStepNe]
    by_cases hMir : ∃ j : Fin 4, w = tscMirrorTile j
    · obtain ⟨j, rfl⟩ := hMir
      rw [(tsc_section_cases st' (tscMirrorTile j)).2.1 j rfl]
      unfold tscMirrorCell
      by_cases hs : s = oppSlot (tscQSlot j)
      · subst hs
        rw [ite_eq_left rfl, ite_eq_left ⟨j, tsc_mirror_step_back j, rfl⟩]
      · rw [ite_eq_right hs]
        have hNoEx : ¬ ∃ k : Fin 4, coxeterStep (tscMirrorTile j) s = coxeterStep mat5Id (tscQSlot k) ∧ s = oppSlot (tscQSlot k) := by
          rintro ⟨k, hk, rfl⟩
          have hEq : tscMirrorTile j = tscMirrorTile k := by
            have h1 := (tsc_coxeterStep_eq_iff (tscMirrorTile j) (coxeterStep mat5Id (tscQSlot k)) (oppSlot (tscQSlot k))).mp hk
            exact h1
          have hjk : j = k := by
            by_contra hne
            exact tsc_tiles_distinct.2.1 j k hne hEq
          subst hjk; exact hs rfl
        rw [ite_eq_right hNoEx]
    · push Not at hMir
      rw [(tsc_section_cases st' w).2.2 hId hMir]
      have hNoEx : ¬ ∃ k : Fin 4, coxeterStep w s = coxeterStep mat5Id (tscQSlot k) ∧ s = oppSlot (tscQSlot k) := by
        rintro ⟨k, hk, rfl⟩
        exact hMir k ((tsc_coxeterStep_eq_iff w (coxeterStep mat5Id (tscQSlot k)) (oppSlot (tscQSlot k))).mp hk)
      rw [ite_eq_right hNoEx]

private theorem tsc_two_beat_commutes (st : Fin 4 × Fin 4) :
    tscIter (globalPCA coxeterStep localTrackless5) 2 (tscSection st) =
      tscSection (tscCoarseRule st) := by
  change globalPCA coxeterStep localTrackless5 (globalPCA coxeterStep localTrackless5 (tscSection st)) = _
  rw [tsc_beat1, tsc_beat2]

private theorem tsc_coarse_orbits :
    (tscCoarseRule (⟨0, by decide⟩, ⟨0, by decide⟩) = (⟨1, by decide⟩, ⟨1, by decide⟩) ∧
     tscIter tscCoarseRule 4 (⟨0, by decide⟩, ⟨0, by decide⟩) = (⟨0, by decide⟩, ⟨0, by decide⟩) ∧
     tscCoarseRule (⟨0, by decide⟩, ⟨1, by decide⟩) = (⟨0, by decide⟩, ⟨3, by decide⟩) ∧
     tscIter tscCoarseRule 2 (⟨0, by decide⟩, ⟨1, by decide⟩) = (⟨0, by decide⟩, ⟨1, by decide⟩)) := by
  decide

/-- **Headline Theorem 1 (Machine-Checked `TscContract` for `L_trackless^(5)` on Infinite `{3,4,3,4}`):**
    Certifies an exact `TscContract` directly over
    `φ = globalPCA coxeterStep localTrackless5` with `τ = 2` (and all multiples `2 * n` via
    `tsc_contract_power`) on all `16` states of the `(barIdx, pulseIdx)` Morita RE +
    glider-wire cell surrounded by four static catalyst mirrors:
    1. Exact 2-beat contract `TscContract φ 2 tscSection tscRead tscCoarseRule`;
    2. Exact all-time multi-beat contract `∀ n, TscContract φ (2 * n) tscSection tscRead (tscIter tscCoarseRule n)`;
    3. Exact period-4 Morita RE bar-rotation cycle (`(0,0) → (1,1) → (2,2) → (3,3) → (0,0)` in 8 beats)
       and period-2 straight glider-wire toggle (`(0,1) → (0,3) → (0,1)` in 4 beats, bar fixed). -/
theorem thm_tsc_trackless_simulation_contract :
    TscContract
      (globalPCA coxeterStep localTrackless5) 2 tscSection tscRead tscCoarseRule ∧
    (∀ n : Nat, TscContract
      (globalPCA coxeterStep localTrackless5) (2 * n) tscSection tscRead
      (tscIter tscCoarseRule n)) ∧
    (tscCoarseRule (⟨0, by decide⟩, ⟨0, by decide⟩) = (⟨1, by decide⟩, ⟨1, by decide⟩) ∧
     tscIter tscCoarseRule 4 (⟨0, by decide⟩, ⟨0, by decide⟩) = (⟨0, by decide⟩, ⟨0, by decide⟩) ∧
     tscCoarseRule (⟨0, by decide⟩, ⟨1, by decide⟩) = (⟨0, by decide⟩, ⟨3, by decide⟩) ∧
     tscIter tscCoarseRule 2 (⟨0, by decide⟩, ⟨1, by decide⟩) = (⟨0, by decide⟩, ⟨1, by decide⟩)) := by
  have hC : TscContract
      (globalPCA coxeterStep localTrackless5) 2 tscSection tscRead tscCoarseRule :=
    ⟨tsc_readsBack, tsc_two_beat_commutes⟩
  exact ⟨hC, fun n => tsc_contract_power _ 2 _ _ _ hC n, tsc_coarse_orbits⟩

end TracklessContract


/-! ============================================================================================
    SECTION 2: `H = 5` Spectral Quadratic Survivor Test & Exact Rational Rayleigh-Ritz / Schur Bracket
    ============================================================================================ -/

section SpectralSurvivor

/-- Unique positive root `y_* = (-5 + √73)/8` of the `H = 5` shifted quadratic `4 y^2 + 5 y - 3 = 0`. -/
noncomputable def quadSurvivorY : ℝ := (-5 + Real.sqrt 73) / 8

/-- Corresponding adjacency spectral-radius candidate `x_* = 11 + y_* ≈ 11.443000468164691`. -/
noncomputable def quadSurvivorX : ℝ := 11 + quadSurvivorY

private theorem tsc_sqrt73_bounds :
    (85440032 : ℝ) / 10000000 < Real.sqrt 73 ∧ Real.sqrt 73 < (85440040 : ℝ) / 10000000 := by
  have h1 : ((85440032 : ℝ) / 10000000) ^ 2 < 73 := by norm_num
  have h2 : (73 : ℝ) < ((85440040 : ℝ) / 10000000) ^ 2 := by norm_num
  constructor
  · exact (Real.lt_sqrt (by norm_num)).mpr h1
  · exact (Real.sqrt_lt' (by norm_num)).mpr h2

private theorem tsc_quad_root_spec :
    4 * quadSurvivorY ^ 2 + 5 * quadSurvivorY - 3 = 0 ∧
    0 < quadSurvivorY ∧
    (∀ y : ℝ, 0 < y → 4 * y ^ 2 + 5 * y - 3 = 0 → y = quadSurvivorY) := by
  have hSq : (Real.sqrt 73) ^ 2 = 73 := Real.sq_sqrt (by norm_num)
  have hB := tsc_sqrt73_bounds
  refine ⟨?_, ?_, ?_⟩
  · unfold quadSurvivorY; nlinarith
  · unfold quadSurvivorY; linarith [hB.1]
  · intro y hy hEq
    have hFac : (y - quadSurvivorY) * (4 * y + 4 * quadSurvivorY + 5) = 0 := by
      unfold quadSurvivorY; nlinarith
    have hPos : 0 < 4 * y + 4 * quadSurvivorY + 5 := by unfold quadSurvivorY; linarith [hB.1]
    rcases mul_eq_zero.mp hFac with h0 | h1
    · linarith
    · linarith

/-- Exact rational Schur upper bound (zero `sqrt`) for any symmetric nonnegative matrix `A` on `Fin n`. -/
private theorem tsc_rat_schur_upper {n : Nat} (A : Fin n → Fin n → ℚ)
    (hSym : ∀ i j, A i j = A j i) (hNonneg : ∀ i j, 0 ≤ A i j)
    (p : Fin n → ℚ) (hp : ∀ i, 0 < p i) (U : ℚ)
    (hRow : ∀ i, (∑ j : Fin n, A i j * p j) / p i ≤ U)
    (x : Fin n → ℚ) :
    (∑ i : Fin n, ∑ j : Fin n, A i j * x i * x j) ≤ U * ∑ i : Fin n, x i ^ 2 := by
  have hPair : ∀ i j : Fin n,
      A i j * x i * x j ≤ (1 / 2 : ℚ) * (A i j * (p j / p i) * x i ^ 2 + A i j * (p i / p j) * x j ^ 2) := by
    intro i j
    have hpi : 0 < p i := hp i
    have hpj : 0 < p j := hp j
    have hpi0 : p i ≠ 0 := ne_of_gt hpi
    have hpj0 : p j ≠ 0 := ne_of_gt hpj
    have hDiff : 0 ≤ A i j * (p j * x i - p i * x j) ^ 2 / (2 * p i * p j) :=
      div_nonneg (mul_nonneg (hNonneg i j) (sq_nonneg _)) (by positivity)
    have hId : (1 / 2 : ℚ) * (A i j * (p j / p i) * x i ^ 2 + A i j * (p i / p j) * x j ^ 2) - A i j * x i * x j =
        A i j * (p j * x i - p i * x j) ^ 2 / (2 * p i * p j) := by
      field_simp [hpi0, hpj0]; ring
    linarith
  have hSum1 : (∑ i : Fin n, ∑ j : Fin n, A i j * x i * x j) ≤
      (1 / 2 : ℚ) * (∑ i : Fin n, ∑ j : Fin n, A i j * (p j / p i) * x i ^ 2) +
      (1 / 2 : ℚ) * (∑ i : Fin n, ∑ j : Fin n, A i j * (p i / p j) * x j ^ 2) := by
    calc (∑ i : Fin n, ∑ j : Fin n, A i j * x i * x j)
        ≤ ∑ i : Fin n, ∑ j : Fin n, (1 / 2 : ℚ) * (A i j * (p j / p i) * x i ^ 2 + A i j * (p i / p j) * x j ^ 2) :=
            Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => hPair i j
      _ = (1 / 2 : ℚ) * (∑ i : Fin n, ∑ j : Fin n, A i j * (p j / p i) * x i ^ 2) +
          (1 / 2 : ℚ) * (∑ i : Fin n, ∑ j : Fin n, A i j * (p i / p j) * x j ^ 2) := by
            simp_rw [mul_add, Finset.sum_add_distrib, ← Finset.mul_sum]
  have hSwap : (∑ i : Fin n, ∑ j : Fin n, A i j * (p i / p j) * x j ^ 2) =
      (∑ i : Fin n, ∑ j : Fin n, A i j * (p j / p i) * x i ^ 2) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    rw [hSym j i]
  have hTerm : (∑ i : Fin n, ∑ j : Fin n, A i j * (p j / p i) * x i ^ 2) ≤ U * ∑ i : Fin n, x i ^ 2 := by
    rw [Finset.mul_sum]
    refine Finset.sum_le_sum fun i _ => ?_
    have hFactor : (∑ j : Fin n, A i j * (p j / p i) * x i ^ 2) =
        ((∑ j : Fin n, A i j * p j) / p i) * x i ^ 2 := by
      have h1 : ∀ j : Fin n, A i j * (p j / p i) * x i ^ 2 = (A i j * p j) * (x i ^ 2 / p i) := fun j => by
        have hpi0 : p i ≠ 0 := ne_of_gt (hp i)
        field_simp [hpi0]
      simp_rw [h1, ← Finset.sum_mul]
      have hpi0 : p i ≠ 0 := ne_of_gt (hp i)
      field_simp [hpi0]
    rw [hFactor]
    exact mul_le_mul_of_nonneg_right (hRow i) (sq_nonneg _)
  linarith

/-- Exact rational Rayleigh-Ritz lower bound (zero `sqrt`) for any matrix `A` on `Fin n`. -/
private theorem tsc_rat_rayleigh_lower {n : Nat} (A : Fin n → Fin n → ℚ)
    (p : Fin n → ℚ) (hp : ∀ i, 0 ≤ p i) (L : ℚ)
    (hRow : ∀ i, L * p i ≤ ∑ j : Fin n, A i j * p j) :
    L * (∑ i : Fin n, p i ^ 2) ≤ ∑ i : Fin n, ∑ j : Fin n, A i j * p i * p j := by
  rw [Finset.mul_sum]
  refine Finset.sum_le_sum fun i _ => ?_
  have h1 : (∑ j : Fin n, A i j * p i * p j) = p i * ∑ j : Fin n, A i j * p j := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun j _ => by ring
  rw [h1]
  have h2 := mul_le_mul_of_nonneg_left (hRow i) (hp i)
  linarith

/-- **Headline Theorem 2 (`H = 5` Spectral Quadratic Survivor Test & Exact Rational Rayleigh-Ritz / Schur Bracket):**
    1. Certifies `y_* = (-5 + √73)/8` is the unique positive root of `4 y^2 + 5 y - 3 = 0` (`y = ρ(A) - 11`),
       with exact bounds `4430004/10^7 < y_* < 4430005/10^7` and `114430004/10^7 < 11 + y_* < 114430005/10^7`;
    2. Proves `11 + y_*` lies strictly inside Lean's kernel-proved Depth-3 bracket `[913/80, 1004723003981/87717000000]`
       AND strictly inside the external BigInt computational Depth-6 brackets `[11441928/10^6, 11443219/10^6]`
       (Tier A) and `[11442368/10^6, 11443219/10^6]` (Tier B) — where the Depth-6 endpoints are external BigInt
       computational constants (not kernel-derived inside Lean), whereas the Depth-3 endpoints are kernel-proved in
       `Vibe.SpectralAndContours.thm_sc_combined_spectral_bracket` (margin `> 218/10^6` below the external Depth-6
       upper bound and `> 632/10^6` above the external Tier-B lower bound, so `4 y^2 + 5 y - 3 = 0` survives Depth 6);
    3. Proves the general exact rational Rayleigh-Ritz lower + Schur upper bracket theorem over `ℚ` (zero `sqrt`)
       for arbitrary finite symmetric nonnegative matrices, and tightens Lean's kernel-proved Depth-3 bracket width
       bound from `< 42/1000` (`thm_sc_combined_spectral_bracket`) strictly down to `< 4165/100000`
       (`1004723003981/87717000000 - 913/80 < 4165/100000`). -/
theorem thm_tsc_spectral_quadratic_survivor_test :
    (4 * quadSurvivorY ^ 2 + 5 * quadSurvivorY - 3 = 0 ∧
     0 < quadSurvivorY ∧
     (∀ y : ℝ, 0 < y → 4 * y ^ 2 + 5 * y - 3 = 0 → y = quadSurvivorY)) ∧
    ((4430004 : ℝ) / 10000000 < quadSurvivorY ∧ quadSurvivorY < (4430005 : ℝ) / 10000000 ∧
     (114430004 : ℝ) / 10000000 < quadSurvivorX ∧ quadSurvivorX < (114430005 : ℝ) / 10000000) ∧
    ((913 : ℝ) / 80 < quadSurvivorX ∧ quadSurvivorX < (1004723003981 : ℝ) / 87717000000 ∧
     (11441928 : ℝ) / 1000000 < quadSurvivorX ∧ quadSurvivorX < (11443219 : ℝ) / 1000000 ∧
     (11442368 : ℝ) / 1000000 < quadSurvivorX ∧
     (632 : ℝ) / 1000000 < quadSurvivorX - (11442368 : ℝ) / 1000000 ∧
     (218 : ℝ) / 1000000 < (11443219 : ℝ) / 1000000 - quadSurvivorX) ∧
    (∀ {n : Nat} (A : Fin n → Fin n → ℚ),
      (∀ i j, A i j = A j i) → (∀ i j, 0 ≤ A i j) →
      ∀ (p : Fin n → ℚ), (∀ i, 0 < p i) →
      ∀ (L U : ℚ),
        (∀ i, L * p i ≤ ∑ j : Fin n, A i j * p j) →
        (∀ i, (∑ j : Fin n, A i j * p j) / p i ≤ U) →
        L * (∑ i : Fin n, p i ^ 2) ≤ (∑ i : Fin n, ∑ j : Fin n, A i j * p i * p j) ∧
        (∀ x : Fin n → ℚ, (∑ i : Fin n, ∑ j : Fin n, A i j * x i * x j) ≤ U * ∑ i : Fin n, x i ^ 2)) ∧
    ((80 * (48 * sseCFExactUp0Quad 120 sseCF1Win sseCF1Om sseCF1V) >
       913 * sseCFExactNormSq 120 sseCF1Win sseCF1Om sseCF1V) ∧
     (∀ u : Fin 169, scD3RowSumRat u ≤ (1004723003981 : ℚ) / (87717000000 : ℚ)) ∧
     ((1004723003981 : ℚ) / (87717000000 : ℚ) - (913 : ℚ) / 80 < (4165 : ℚ) / 100000)) := by
  have hB := tsc_sqrt73_bounds
  have hYLo : (4430004 : ℝ) / 10000000 < quadSurvivorY := by unfold quadSurvivorY; linarith [hB.1]
  have hYHi : quadSurvivorY < (4430005 : ℝ) / 10000000 := by unfold quadSurvivorY; linarith [hB.2]
  have hXLo : (114430004 : ℝ) / 10000000 < quadSurvivorX := by unfold quadSurvivorX; linarith
  have hXHi : quadSurvivorX < (114430005 : ℝ) / 10000000 := by unfold quadSurvivorX; linarith
  refine ⟨tsc_quad_root_spec, ⟨hYLo, hYHi, hXLo, hXHi⟩,
    ⟨by linarith, by linarith, by linarith, by linarith, by linarith, by linarith, by linarith⟩,
    fun A hSym hNN p hp L U hL hU =>
      ⟨tsc_rat_rayleigh_lower A p (fun i => le_of_lt (hp i)) L hL,
       tsc_rat_schur_upper A hSym hNN p hp U hU⟩,
    ⟨thm_sc_combined_spectral_bracket.1, thm_sc_combined_spectral_bracket.2.1, by norm_num⟩⟩

end SpectralSurvivor


/-! ============================================================================================
    SECTION 3: Deterministic 2-Stack PDA for `{a^n b^n c^n}` & 3D `{4,3,4}` Horosphere Contour
    ============================================================================================ -/

section TwoPDAHorosphere

/-- Input alphabet for the non-context-free contour-ratio language `{a^n b^n c^n | n ≥ 1}`. -/
inductive ContourSym where
  | a
  | b
  | c
  deriving DecidableEq

/-- Finite control states of the deterministic 2-stack pushdown automaton. -/
inductive PDAState where
  | qA
  | qB
  | qC
  | qAcc
  | qRej
  deriving DecidableEq

/-- Full configuration of the deterministic 2-stack pushdown automaton (`input`, `stack1`, `stack2`). -/
structure PDAConfig where
  state : PDAState
  input : List ContourSym
  s1 : List Unit
  s2 : List Unit
  deriving DecidableEq

/-- Single deterministic transition of the 2-stack PDA. -/
def pdaStep (cfg : PDAConfig) : PDAConfig :=
  match cfg.state, cfg.input, cfg.s1, cfg.s2 with
  | .qA, .a :: rest, s1, s2 => ⟨.qA, rest, () :: s1, s2⟩
  | .qA, .b :: rest, () :: s1, s2 => ⟨.qB, rest, s1, () :: s2⟩
  | .qB, .b :: rest, () :: s1, s2 => ⟨.qB, rest, s1, () :: s2⟩
  | .qB, .c :: rest, [], () :: s2 => ⟨.qC, rest, [], s2⟩
  | .qC, .c :: rest, [], () :: s2 => ⟨.qC, rest, [], s2⟩
  | .qC, [], [], [] => ⟨.qAcc, [], [], []⟩
  | .qAcc, _, _, _ => ⟨.qAcc, [], [], []⟩
  | _, _, _, _ => ⟨.qRej, [], [], []⟩

/-- Iterate `pdaStep` for `steps` transitions. -/
def pdaRun : Nat → PDAConfig → PDAConfig
  | 0, cfg => cfg
  | n + 1, cfg => pdaRun n (pdaStep cfg)

/-- Exact acceptance predicate for a word `w` under the 2-stack PDA. -/
def pdaAccepts (w : List ContourSym) : Bool :=
  (pdaRun (w.length + 1) ⟨.qA, w, [], []⟩).state == .qAcc

/-- Word `a^n b^m c^k`. -/
def abcWord (n m k : Nat) : List ContourSym :=
  List.replicate n .a ++ List.replicate m .b ++ List.replicate k .c

private theorem pdaRun_add (a b : Nat) (cfg : PDAConfig) :
    pdaRun (a + b) cfg = pdaRun b (pdaRun a cfg) := by
  induction a generalizing cfg with
  | zero => simp [pdaRun]
  | succ a ih =>
    rw [Nat.succ_add]
    exact ih (pdaStep cfg)

private theorem pdaRun_rej (t : Nat) :
    pdaRun t ⟨.qRej, [], [], []⟩ = ⟨.qRej, [], [], []⟩ := by
  induction t with
  | zero => rfl
  | succ t ih => exact ih

private theorem rep_append_one (n : Nat) : List.replicate n () ++ [()] = () :: List.replicate n () := by
  induction n with
  | zero => rfl
  | succ k ih => simp [List.replicate_succ, ih]

private theorem pdaRun_qA_a (n : Nat) (rest : List ContourSym) (s1 s2 : List Unit) :
    pdaRun n ⟨.qA, List.replicate n .a ++ rest, s1, s2⟩ =
      ⟨.qA, rest, List.replicate n () ++ s1, s2⟩ := by
  induction n generalizing s1 with
  | zero => simp [pdaRun]
  | succ n ih =>
    simp only [List.replicate_succ, List.cons_append, pdaRun, pdaStep]
    rw [ih (() :: s1)]
    congr 1
    calc List.replicate n () ++ () :: s1 = (List.replicate n () ++ [()]) ++ s1 := by simp
      _ = (() :: List.replicate n ()) ++ s1 := by rw [rep_append_one]
      _ = () :: (List.replicate n () ++ s1) := rfl

private theorem pdaRun_qB_b (m : Nat) (rest : List ContourSym) (s1 s2 : List Unit) :
    pdaRun m ⟨.qB, List.replicate m .b ++ rest, List.replicate m () ++ s1, s2⟩ =
      ⟨.qB, rest, s1, List.replicate m () ++ s2⟩ := by
  induction m generalizing s2 with
  | zero => simp [pdaRun]
  | succ m ih =>
    simp only [List.replicate_succ, List.cons_append, pdaRun, pdaStep]
    rw [ih (() :: s2)]
    congr 1
    calc List.replicate m () ++ () :: s2 = (List.replicate m () ++ [()]) ++ s2 := by simp
      _ = (() :: List.replicate m ()) ++ s2 := by rw [rep_append_one]
      _ = () :: (List.replicate m () ++ s2) := rfl

private theorem pdaRun_qC_c (k : Nat) (rest : List ContourSym) (s2 : List Unit) :
    pdaRun k ⟨.qC, List.replicate k .c ++ rest, [], List.replicate k () ++ s2⟩ =
      ⟨.qC, rest, [], s2⟩ := by
  induction k with
  | zero => simp [pdaRun]
  | succ k ih =>
    simp only [List.replicate_succ, List.cons_append, pdaRun, pdaStep]
    exact ih

private theorem pdaRun_one (cfg : PDAConfig) : pdaRun 1 cfg = pdaStep cfg := rfl

private theorem pdaState_beq_acc (s : PDAState) : (s == .qAcc) = true ↔ s = .qAcc := by
  cases s <;> decide

private theorem pdaRun_qC_acc (w : List ContourSym) :
    ∀ s1 s2 : List Unit,
      (pdaRun (w.length + 1) ⟨.qC, w, s1, s2⟩).state = .qAcc →
      s1 = [] ∧ w = List.replicate s2.length .c := by
  induction w with
  | nil =>
    intro s1 s2 h
    cases s1 with
    | nil =>
      cases s2 with
      | nil => exact ⟨rfl, rfl⟩
      | cons u s2' => cases u; cases h
    | cons u s1' => cases u; cases h
  | cons sym rest ih =>
    intro s1 s2 h
    cases sym with
    | a =>
      change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
      rw [pdaRun_rej] at h; cases h
    | b =>
      change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
      rw [pdaRun_rej] at h; cases h
    | c =>
      cases s1 with
      | cons u s1' =>
        cases u
        change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
        rw [pdaRun_rej] at h; cases h
      | nil =>
        cases s2 with
        | nil =>
          change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
          rw [pdaRun_rej] at h; cases h
        | cons u s2' =>
          cases u
          change (pdaRun (rest.length + 1) ⟨.qC, rest, [], s2'⟩).state = .qAcc at h
          obtain ⟨_, hRest⟩ := ih [] s2' h
          exact ⟨rfl, by simp only [List.length_cons, List.replicate_succ, hRest]⟩

private theorem pdaRun_qB_acc (w : List ContourSym) :
    ∀ s1 s2 : List Unit,
      (pdaRun (w.length + 1) ⟨.qB, w, s1, s2⟩).state = .qAcc →
      w = List.replicate s1.length .b ++ List.replicate (s1.length + s2.length) .c ∧
      s1.length + s2.length ≥ 1 := by
  induction w with
  | nil =>
    intro s1 s2 h
    change (pdaStep ⟨.qB, [], s1, s2⟩).state = .qAcc at h
    cases h
  | cons sym rest ih =>
    intro s1 s2 h
    cases sym with
    | a =>
      change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
      rw [pdaRun_rej] at h; cases h
    | b =>
      cases s1 with
      | nil =>
        change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
        rw [pdaRun_rej] at h; cases h
      | cons u s1' =>
        cases u
        change (pdaRun (rest.length + 1) ⟨.qB, rest, s1', () :: s2⟩).state = .qAcc at h
        obtain ⟨hRest, hGe⟩ := ih s1' (() :: s2) h
        have hSum : s1'.length + (() :: s2).length = (() :: s1').length + s2.length := by
          simp only [List.length_cons]; omega
        refine ⟨?_, by simp only [List.length_cons] at hGe ⊢; omega⟩
        rw [hRest, hSum]
        simp only [List.length_cons, List.replicate_succ, List.cons_append]
    | c =>
      cases s1 with
      | cons u s1' =>
        cases u
        change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
        rw [pdaRun_rej] at h; cases h
      | nil =>
        cases s2 with
        | nil =>
          change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
          rw [pdaRun_rej] at h; cases h
        | cons u s2' =>
          cases u
          change (pdaRun (rest.length + 1) ⟨.qC, rest, [], s2'⟩).state = .qAcc at h
          obtain ⟨_, hRest⟩ := pdaRun_qC_acc rest [] s2' h
          refine ⟨?_, by simp only [List.length_nil, List.length_cons]; omega⟩
          simp only [List.length_nil, List.length_cons, Nat.zero_add, List.replicate_zero,
            List.nil_append, List.replicate_succ, hRest]

private theorem pdaRun_qA_acc (w : List ContourSym) :
    ∀ s1 : List Unit,
      (pdaRun (w.length + 1) ⟨.qA, w, s1, []⟩).state = .qAcc →
      ∃ n : Nat, n ≥ s1.length ∧ n ≥ 1 ∧
        w = List.replicate (n - s1.length) .a ++ List.replicate n .b ++ List.replicate n .c := by
  induction w with
  | nil =>
    intro s1 h
    change (pdaStep ⟨.qA, [], s1, []⟩).state = .qAcc at h
    cases h
  | cons sym rest ih =>
    intro s1 h
    cases sym with
    | a =>
      change (pdaRun (rest.length + 1) ⟨.qA, rest, () :: s1, []⟩).state = .qAcc at h
      obtain ⟨n, hGeS, hGe1, hRest⟩ := ih (() :: s1) h
      have hSub : n - s1.length = (n - (() :: s1).length) + 1 := by
        simp only [List.length_cons] at hGeS ⊢; omega
      refine ⟨n, by simp only [List.length_cons] at hGeS; omega, hGe1, ?_⟩
      rw [hSub, List.replicate_succ, List.cons_append, List.cons_append, hRest]
    | b =>
      cases s1 with
      | nil =>
        change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
        rw [pdaRun_rej] at h; cases h
      | cons u s1' =>
        cases u
        change (pdaRun (rest.length + 1) ⟨.qB, rest, s1', [()]⟩).state = .qAcc at h
        obtain ⟨hRest, _⟩ := pdaRun_qB_acc rest s1' [()] h
        refine ⟨s1'.length + 1, by simp only [List.length_cons]; omega, by omega, ?_⟩
        have hSub0 : s1'.length + 1 - (() :: s1').length = 0 := by simp only [List.length_cons]; omega
        have hSum : s1'.length + [()].length = s1'.length + 1 := rfl
        rw [hSub0, List.replicate_zero, List.nil_append, List.replicate_succ, List.cons_append, hRest, hSum]
    | c =>
      change (pdaRun (rest.length + 1) ⟨.qRej, [], [], []⟩).state = .qAcc at h
      rw [pdaRun_rej] at h; cases h

private theorem tsc_pda_accepts_abc (n : Nat) (hn : n ≥ 1) :
    pdaAccepts (abcWord n n n) = true := by
  obtain ⟨n', rfl⟩ : ∃ n', n = n' + 1 := ⟨n - 1, by omega⟩
  unfold pdaAccepts abcWord
  have hLen : (List.replicate (n' + 1) ContourSym.a ++ List.replicate (n' + 1) ContourSym.b ++
      List.replicate (n' + 1) ContourSym.c).length + 1 =
      (n' + 1) + (1 + (n' + (1 + (n' + 1)))) := by
    simp only [List.length_append, List.length_replicate]; omega
  rw [hLen, List.append_assoc, pdaRun_add, pdaRun_qA_a]
  simp only [List.append_nil]
  rw [pdaRun_add, pdaRun_one]
  have hB1 : pdaStep ⟨.qA, List.replicate (n' + 1) .b ++ List.replicate (n' + 1) .c,
      List.replicate (n' + 1) (), []⟩ =
      ⟨.qB, List.replicate n' .b ++ List.replicate (n' + 1) .c, List.replicate n' (), [()]⟩ := rfl
  rw [hB1, pdaRun_add]
  have hRunB := pdaRun_qB_b n' (List.replicate (n' + 1) .c) [] [()]
  simp only [List.append_nil] at hRunB
  rw [hRunB, ← List.replicate_succ', pdaRun_add, pdaRun_one]
  have hC1 : pdaStep ⟨.qB, List.replicate (n' + 1) .c, [], List.replicate (n' + 1) ()⟩ =
      ⟨.qC, List.replicate n' .c, [], List.replicate n' ()⟩ := rfl
  rw [hC1, pdaRun_add]
  have hRunC := pdaRun_qC_c n' [] []
  simp only [List.append_nil] at hRunC
  rw [hRunC]
  rfl

private theorem tsc_pda_accepts_iff (w : List ContourSym) :
    pdaAccepts w = true ↔ ∃ n : Nat, n ≥ 1 ∧ w = abcWord n n n := by
  constructor
  · intro h
    unfold pdaAccepts at h
    rw [pdaState_beq_acc] at h
    obtain ⟨n, _, hn1, hw⟩ := pdaRun_qA_acc w [] h
    simp only [List.length_nil, Nat.sub_zero] at hw
    exact ⟨n, hn1, hw⟩
  · rintro ⟨n, hn, rfl⟩
    exact tsc_pda_accepts_abc n hn

/-- Exact 2D `L^1`-circle finset `{(x, y) ∈ [-m, m]^2 | |x| + |y| = m}`. -/
def horoCircle2D (m : Nat) : Finset (ℤ × ℤ) :=
  let box := Finset.Icc (-(m : ℤ)) (m : ℤ)
  (box ×ˢ box).filter (fun p => p.1.natAbs + p.2.natAbs = m)

/-- Exact 3D `L^1`-sphere finset `S_r(ℤ^3) = {(x, y, z) ∈ [-r, r]^3 | |x| + |y| + |z| = r}`. -/
def horoSphere3D (r : Nat) : Finset (ℤ × ℤ × ℤ) :=
  let box := Finset.Icc (-(r : ℤ)) (r : ℤ)
  (box ×ˢ (box ×ˢ box)).filter (fun p => p.1.natAbs + p.2.1.natAbs + p.2.2.natAbs = r)

/-- Quadrant parametrization of `horoCircle2D m` (`m ≥ 1`) by `Fin 4 × Finset.range m`. -/
def horoCirclePt (m : Nat) (p : Fin 4 × Nat) : ℤ × ℤ :=
  match p.1.val with
  | 0 => ((m : ℤ) - (p.2 : ℤ), (p.2 : ℤ))
  | 1 => (-(p.2 : ℤ), (m : ℤ) - (p.2 : ℤ))
  | 2 => ((p.2 : ℤ) - (m : ℤ), -(p.2 : ℤ))
  | _ => ((p.2 : ℤ), (p.2 : ℤ) - (m : ℤ))

/-- Exact 3D `{4,3,4}` horosphere octahedral shell size `|S_r(ℤ^3)| = 4 r^2 + 2` for `r ≥ 1` (`1` at `r = 0`). -/
def horoShell3D (r : Nat) : Nat :=
  if r = 0 then 1 else 4 * r ^ 2 + 2

/-- Cumulative 3D `{4,3,4}` horosphere octahedral ball cardinality `|B_r(ℤ^3)| = ∑_{k=0}^r |S_k|`. -/
def horoBall3D : Nat → Nat
  | 0 => 1
  | r + 1 => horoBall3D r + horoShell3D (r + 1)

/-- Exact slice decomposition of the 3D `L^1` octahedral shell `|x| + |y| + |z| = r` (`r ≥ 1`) by `|z| = k`. -/
def horoShellSliceSum (r : Nat) : Nat :=
  4 * r + 2 + ∑ k ∈ Finset.range (r - 1), 8 * (r - 1 - k)

private theorem tsc_horoShellSliceSum_eq (r : Nat) (hr : 1 ≤ r) :
    horoShellSliceSum r = 4 * r ^ 2 + 2 := by
  obtain ⟨m, rfl⟩ : ∃ m, r = m + 1 := ⟨r - 1, by omega⟩
  induction m with
  | zero => simp [horoShellSliceSum]
  | succ k ih =>
    unfold horoShellSliceSum at ih ⊢
    simp only [Nat.add_sub_cancel] at ih ⊢
    have hShift : ∑ j ∈ Finset.range (k + 1), 8 * (k + 1 - j) =
        8 * (k + 1) + ∑ j ∈ Finset.range k, 8 * (k - j) := by
      rw [Finset.sum_range_succ']
      simp only [Nat.sub_zero, Nat.add_sub_add_right]
      omega
    rw [hShift]
    have hSum : ∑ j ∈ Finset.range k, 8 * (k - j) = 4 * (k + 1) ^ 2 - 4 * (k + 1) := by omega
    have hQuad : 4 * (k + 1) ≤ 4 * (k + 1) ^ 2 := by nlinarith
    have hGoal : 4 * (k + 1 + 1) + 2 + (8 * (k + 1) + (4 * (k + 1) ^ 2 - 4 * (k + 1))) =
        4 * (k + 1 + 1) ^ 2 + 2 := by
      have : 4 * (k + 1) ^ 2 - 4 * (k + 1) + 4 * (k + 1) = 4 * (k + 1) ^ 2 := Nat.sub_add_cancel hQuad
      nlinarith
    rw [hSum]; exact hGoal

private theorem tsc_mem_horoCircle2D (m : Nat) (x y : ℤ) :
    (x, y) ∈ horoCircle2D m ↔ x.natAbs + y.natAbs = m := by
  unfold horoCircle2D
  simp only [Finset.mem_filter, Finset.mem_product, Finset.mem_Icc]
  omega

private theorem tsc_mem_horoSphere3D (r : Nat) (x y z : ℤ) :
    (x, y, z) ∈ horoSphere3D r ↔ x.natAbs + y.natAbs + z.natAbs = r := by
  unfold horoSphere3D
  simp only [Finset.mem_filter, Finset.mem_product, Finset.mem_Icc]
  omega

private theorem tsc_horoCircle2D_card (m : Nat) :
    (horoCircle2D m).card = if m = 0 then 1 else 4 * m := by
  by_cases hm : m = 0
  · subst hm
    have hEq : horoCircle2D 0 = {((0 : ℤ), (0 : ℤ))} := by
      ext ⟨x, y⟩
      rw [tsc_mem_horoCircle2D, Finset.mem_singleton, Prod.mk.injEq]
      omega
    rw [hEq, Finset.card_singleton]; rfl
  · rw [ite_eq_right hm]
    let dom : Finset (Fin 4 × Nat) := (Finset.univ : Finset (Fin 4)) ×ˢ Finset.range m
    have hImg : horoCircle2D m = dom.image (horoCirclePt m) := by
      ext ⟨x, y⟩
      rw [tsc_mem_horoCircle2D, Finset.mem_image]
      constructor
      · intro hxy
        by_cases c0 : 0 < x ∧ 0 ≤ y
        · refine ⟨(⟨0, by decide⟩, y.toNat), ?_, ?_⟩
          · exact Finset.mem_product.mpr ⟨Finset.mem_univ _, Finset.mem_range.mpr (by omega)⟩
          · simp only [horoCirclePt, Prod.mk.injEq]; omega
        · by_cases c1 : x ≤ 0 ∧ 0 < y
          · refine ⟨(⟨1, by decide⟩, (-x).toNat), ?_, ?_⟩
            · exact Finset.mem_product.mpr ⟨Finset.mem_univ _, Finset.mem_range.mpr (by omega)⟩
            · simp only [horoCirclePt, Prod.mk.injEq]; omega
          · by_cases c2 : x < 0 ∧ y ≤ 0
            · refine ⟨(⟨2, by decide⟩, (-y).toNat), ?_, ?_⟩
              · exact Finset.mem_product.mpr ⟨Finset.mem_univ _, Finset.mem_range.mpr (by omega)⟩
              · simp only [horoCirclePt, Prod.mk.injEq]; omega
            · refine ⟨(⟨3, by decide⟩, x.toNat), ?_, ?_⟩
              · exact Finset.mem_product.mpr ⟨Finset.mem_univ _, Finset.mem_range.mpr (by omega)⟩
              · simp only [horoCirclePt, Prod.mk.injEq]; omega
      · rintro ⟨⟨⟨qv, hqv⟩, k⟩, hk, hEq⟩
        have hkm : k < m := Finset.mem_range.mp (Finset.mem_product.mp hk).2
        match qv, hqv with
        | 0, _ | 1, _ | 2, _ | 3, _ =>
          simp only [horoCirclePt, Prod.mk.injEq] at hEq
          omega
        | _ + 4, h => exact absurd h (by omega)
    have hInj : Set.InjOn (horoCirclePt m) (dom : Set (Fin 4 × Nat)) := by
      rintro ⟨⟨v1, hv1⟩, k1⟩ hp1 ⟨⟨v2, hv2⟩, k2⟩ hp2 hEq
      have hk1 : k1 < m := Finset.mem_range.mp (Finset.mem_product.mp (Finset.mem_coe.mp hp1)).2
      have hk2 : k2 < m := Finset.mem_range.mp (Finset.mem_product.mp (Finset.mem_coe.mp hp2)).2
      match v1, hv1, v2, hv2 with
      | 0, _, 0, _ | 1, _, 1, _ | 2, _, 2, _ | 3, _, 3, _ =>
        simp only [horoCirclePt, Prod.mk.injEq] at hEq
        exact Prod.ext rfl (by omega)
      | 0, _, 1, _ | 0, _, 2, _ | 0, _, 3, _
      | 1, _, 0, _ | 1, _, 2, _ | 1, _, 3, _
      | 2, _, 0, _ | 2, _, 1, _ | 2, _, 3, _
      | 3, _, 0, _ | 3, _, 1, _ | 3, _, 2, _ =>
        simp only [horoCirclePt, Prod.mk.injEq] at hEq
        omega
      | _ + 4, h, _, _ => exact absurd h (by omega)
      | _, _, _ + 4, h => exact absurd h (by omega)
    rw [hImg, Finset.card_image_of_injOn hInj, Finset.card_product, Finset.card_univ, Fintype.card_fin, Finset.card_range]

private theorem tsc_horoSphere3D_card (r : Nat) :
    (horoSphere3D r).card = if r = 0 then 1 else 4 * r ^ 2 + 2 := by
  by_cases hr0 : r = 0
  · subst hr0
    have hEq : horoSphere3D 0 = {((0 : ℤ), (0 : ℤ), (0 : ℤ))} := by
      ext ⟨x, y, z⟩
      rw [tsc_mem_horoSphere3D, Finset.mem_singleton, Prod.mk.injEq, Prod.mk.injEq]
      omega
    rw [hEq, Finset.card_singleton]; rfl
  · rw [ite_eq_right hr0]
    have hr1 : 1 ≤ r := by omega
    have hBi : horoSphere3D r =
        (Finset.Icc (-(r : ℤ)) (r : ℤ)).biUnion
          (fun z => (horoCircle2D (r - z.natAbs)).image (fun p => (p.1, p.2, z))) := by
      ext ⟨x, y, z⟩
      rw [tsc_mem_horoSphere3D, Finset.mem_biUnion]
      constructor
      · intro hxyz
        refine ⟨z, Finset.mem_Icc.mpr (by omega), Finset.mem_image.mpr ⟨(x, y), ?_, rfl⟩⟩
        exact (tsc_mem_horoCircle2D (r - z.natAbs) x y).mpr (by omega)
      · rintro ⟨z', hz', hp⟩
        rcases Finset.mem_image.mp hp with ⟨⟨px, py⟩, hpc, hEq⟩
        simp only [Prod.mk.injEq] at hEq
        rcases hEq with ⟨rfl, rfl, rfl⟩
        have hzB := Finset.mem_Icc.mp hz'
        have hpc' := (tsc_mem_horoCircle2D (r - z'.natAbs) px py).mp hpc
        omega
    rw [hBi, Finset.card_biUnion]
    · have hCardFiber : ∀ z : ℤ,
          ((horoCircle2D (r - z.natAbs)).image (fun p => (p.1, p.2, z))).card =
            (if r - z.natAbs = 0 then 1 else 4 * (r - z.natAbs)) := by
        intro z
        rw [Finset.card_image_of_injective _ (by
          rintro ⟨a, b⟩ ⟨c, d⟩ h
          simp only [Prod.mk.injEq] at h
          exact Prod.ext h.1 h.2.1), tsc_horoCircle2D_card]
      simp_rw [hCardFiber]
      let f : ℤ → Nat := fun z => if r - z.natAbs = 0 then 1 else 4 * (r - z.natAbs)
      change ∑ z ∈ Finset.Icc (-(r : ℤ)) (r : ℤ), f z = 4 * r ^ 2 + 2
      let poles : Finset ℤ := {-(r : ℤ), (r : ℤ)}
      let eqZ : Finset ℤ := {(0 : ℤ)}
      let posZ : Finset ℤ := (Finset.range (r - 1)).image (fun k => ((k + 1 : Nat) : ℤ))
      let negZ : Finset ℤ := (Finset.range (r - 1)).image (fun k => -((k + 1 : Nat) : ℤ))
      have hPart : Finset.Icc (-(r : ℤ)) (r : ℤ) = poles ∪ (eqZ ∪ (posZ ∪ negZ)) := by
        ext z
        simp only [poles, eqZ, posZ, negZ, Finset.mem_Icc, Finset.mem_union, Finset.mem_insert,
          Finset.mem_singleton, Finset.mem_image, Finset.mem_range]
        constructor
        · intro hz
          by_cases h1 : z = -(r : ℤ) ∨ z = (r : ℤ)
          · exact Or.inl h1
          · by_cases h0 : z = 0
            · exact Or.inr (Or.inl h0)
            · by_cases hp : 0 < z
              · exact Or.inr (Or.inr (Or.inl ⟨(z - 1).toNat, by omega, by omega⟩))
              · exact Or.inr (Or.inr (Or.inr ⟨(-z - 1).toNat, by omega, by omega⟩))
        · rintro ((rfl | rfl) | rfl | ⟨k, hk, rfl⟩ | ⟨k, hk, rfl⟩) <;> omega
      have hDisjPN : Disjoint posZ negZ := by
        rw [Finset.disjoint_left]
        intro z h1 h2
        rcases Finset.mem_image.mp h1 with ⟨k1, _, rfl⟩
        rcases Finset.mem_image.mp h2 with ⟨k2, _, hEq⟩
        omega
      have hDisjE : Disjoint eqZ (posZ ∪ negZ) := by
        rw [Finset.disjoint_left]
        intro z h1 h2
        have hz0 : z = 0 := Finset.mem_singleton.mp h1
        subst hz0
        rcases Finset.mem_union.mp h2 with hp | hn
        · rcases Finset.mem_image.mp hp with ⟨k, _, hEq⟩; omega
        · rcases Finset.mem_image.mp hn with ⟨k, _, hEq⟩; omega
      have hDisjPoles : Disjoint poles (eqZ ∪ (posZ ∪ negZ)) := by
        rw [Finset.disjoint_left]
        intro z h1 h2
        have hzr : z = -(r : ℤ) ∨ z = (r : ℤ) := by simpa [poles] using h1
        rcases Finset.mem_union.mp h2 with he | hpn
        · have hz0 : z = 0 := Finset.mem_singleton.mp he; omega
        · rcases Finset.mem_union.mp hpn with hp | hn
          · rcases Finset.mem_image.mp hp with ⟨k, hk, hEq⟩
            have hkr := Finset.mem_range.mp hk; omega
          · rcases Finset.mem_image.mp hn with ⟨k, hk, hEq⟩
            have hkr := Finset.mem_range.mp hk; omega
      have hSumPoles : ∑ z ∈ poles, f z = 2 := by
        have hNe : -(r : ℤ) ∉ ({(r : ℤ)} : Finset ℤ) := by
          rw [Finset.mem_singleton]; omega
        rw [show poles = insert (-(r : ℤ)) {(r : ℤ)} from rfl,
            Finset.sum_insert hNe, Finset.sum_singleton]
        have hfNeg : f (-(r : ℤ)) = 1 := by
          dsimp only [f]; rw [ite_eq_left (by omega)]
        have hfPos : f (r : ℤ) = 1 := by
          dsimp only [f]; rw [ite_eq_left (by omega)]
        rw [hfNeg, hfPos]
      have hSumEq : ∑ z ∈ eqZ, f z = 4 * r := by
        rw [show eqZ = {(0 : ℤ)} from rfl, Finset.sum_singleton]
        dsimp only [f]; rw [ite_eq_right (by omega)]; omega
      have hSumPos : ∑ z ∈ posZ, f z = ∑ k ∈ Finset.range (r - 1), 4 * (r - 1 - k) := by
        rw [show posZ = (Finset.range (r - 1)).image (fun k => ((k + 1 : Nat) : ℤ)) from rfl,
            Finset.sum_image (fun a _ b _ h => by omega)]
        refine Finset.sum_congr rfl fun k hk => ?_
        have hkr := Finset.mem_range.mp hk
        dsimp only [f]; rw [ite_eq_right (by omega)]; omega
      have hSumNeg : ∑ z ∈ negZ, f z = ∑ k ∈ Finset.range (r - 1), 4 * (r - 1 - k) := by
        rw [show negZ = (Finset.range (r - 1)).image (fun k => -((k + 1 : Nat) : ℤ)) from rfl,
            Finset.sum_image (fun a _ b _ h => by omega)]
        refine Finset.sum_congr rfl fun k hk => ?_
        have hkr := Finset.mem_range.mp hk
        dsimp only [f]; rw [ite_eq_right (by omega)]; omega
      rw [hPart, Finset.sum_union hDisjPoles, Finset.sum_union hDisjE, Finset.sum_union hDisjPN,
          hSumPoles, hSumEq, hSumPos, hSumNeg, ← Finset.sum_add_distrib]
      have hSum8 : (∑ k ∈ Finset.range (r - 1), (4 * (r - 1 - k) + 4 * (r - 1 - k))) =
          ∑ k ∈ Finset.range (r - 1), 8 * (r - 1 - k) :=
        Finset.sum_congr rfl fun k _ => by omega
      rw [hSum8]
      have hSlice := tsc_horoShellSliceSum_eq r hr1
      unfold horoShellSliceSum at hSlice
      omega
    · intro z1 _ z2 _ hne
      rw [Function.onFun, Finset.disjoint_left]
      intro p hp1 hp2
      rcases Finset.mem_image.mp hp1 with ⟨_, _, rfl⟩
      rcases Finset.mem_image.mp hp2 with ⟨_, _, hEq⟩
      exact hne (congrArg (fun t : ℤ × ℤ × ℤ => t.2.2) hEq).symm

private theorem tsc_horoBall3D_formula (r : Nat) :
    3 * horoBall3D r = 4 * r ^ 3 + 6 * r ^ 2 + 8 * r + 3 := by
  induction r with
  | zero => rfl
  | succ k ih =>
    unfold horoBall3D horoShell3D
    simp only [Nat.succ_ne_zero, ite_false]
    nlinarith

/-- **Headline Theorem 3 (Deterministic 2-Stack PDA Benchmark & Exact `ℤ^3` `L^1`-Sphere Horosphere Contour):**
    1. Exact all-word deterministic 2-stack PDA decision of the standard non-context-free 2-PDA benchmark
       language `{a^n b^n c^n | n ≥ 1}` over ALL input strings `w : List ContourSym`:
       `∀ w : List ContourSym, pdaAccepts w = true ↔ ∃ n ≥ 1, w = abcWord n n n`
       (note: `{a^n b^n c^n}` is a standard non-CFL 2-PDA benchmark, not a literal `{4,3,4}` geometric
       contour language);
    2. Exact `ℤ^3` `L^1`-sphere finset cardinality: for EVERY `r : Nat`,
       `(horoSphere3D r).card = if r = 0 then 1 else 4 * r^2 + 2` (matching `horoShell3D r`), with
       even boundary parity (`horoShell3D r % 2 = 0` for `r ≥ 1`) and exact `|z|`-slice sum identity
       `horoShellSliceSum r = horoShell3D r`;
    3. Exact all-`r` cumulative octahedral ball formula `3 * horoBall3D r = 4 r^3 + 6 r^2 + 8 r + 3`;
    4. Direct bridge to `Vibe.thm_sc_d0l_contour_systems`: for all `r : Nat`,
       `horoShell3D (r + 1) = scHoroShell r = (Vibe.iter scHoroD0L r [.P, .P, .Q, .Q, .Q, .Q]).length`,
       plus explicit `r = 1..8` contour values `[6, 18, 38, 66, 102, 146, 198, 258]`. -/
theorem thm_tsc_two_pda_horosphere_contour :
    (∀ w : List ContourSym, pdaAccepts w = true ↔ ∃ n : Nat, n ≥ 1 ∧ w = abcWord n n n) ∧
    (∀ r : Nat, (horoSphere3D r).card = if r = 0 then 1 else 4 * r ^ 2 + 2) ∧
    (∀ r : Nat, 1 ≤ r → horoShell3D r = 4 * r ^ 2 + 2 ∧ horoShell3D r % 2 = 0 ∧
      horoShellSliceSum r = horoShell3D r) ∧
    (∀ r : Nat, 3 * horoBall3D r = 4 * r ^ 3 + 6 * r ^ 2 + 8 * r + 3) ∧
    (∀ r : Nat, horoShell3D (r + 1) = scHoroShell r ∧
      (Vibe.iter scHoroD0L r [.P, .P, .Q, .Q, .Q, .Q]).length = horoShell3D (r + 1)) ∧
    ([1, 2, 3, 4, 5, 6, 7, 8].map horoShell3D = [6, 18, 38, 66, 102, 146, 198, 258]) := by
  refine ⟨tsc_pda_accepts_iff, tsc_horoSphere3D_card, ?_, tsc_horoBall3D_formula, ?_, by decide⟩
  · intro r hr
    have hSh : horoShell3D r = 4 * r ^ 2 + 2 := by unfold horoShell3D; simp [show r ≠ 0 by omega]
    refine ⟨hSh, by omega, ?_⟩
    rw [hSh]; exact tsc_horoShellSliceSum_eq r hr
  · intro r
    have hEq : horoShell3D (r + 1) = scHoroShell r := by unfold horoShell3D scHoroShell; simp; ring
    exact ⟨hEq, by rw [hEq]; exact (thm_sc_d0l_contour_systems.2.2.2 r).2.2.2.2.2⟩

end TwoPDAHorosphere


/-! ============================================================================================
    SECTION 4: `T4`/`T5`/Wire Honeycomb Pullback, Antipodal Parallel Lines & Depth-2 Composition
    ============================================================================================ -/

section HoneycombFollowups

open Vibe.Compute
open Vibe.Compute.Coxeter3434
open Vibe.Compute.LineEmbedding3434
open Vibe.Compute.Kleene
open Vibe.RuleCensus

abbrev tileOne : Tile := FiniteInteraction3434.one

/-- Exact `(gen c * gen d)^t` action on `v = n_c - n_d` for antipodal `d = oppSlot c` (`m = 6`). -/
def antipodalAB : Nat → ℤ × ℤ
  | 0 => (1, -1)
  | t + 1 =>
    let (a, b) := antipodalAB t
    (35 * a - 6 * b, 6 * a - b)

private theorem tsc_form_eq (u v : Vec5) : CoxeterOrbit3434.form u v = twiceForm u v := by
  unfold CoxeterOrbit3434.form twiceForm
  rw [dot5_eq_dot, mat5Vec_eq_mulVec]

private theorem tsc_gen_nrm (g : Fin 24) : (gen g).mulVec (facetNormal g) = -facetNormal g := by
  rw [CoxeterOrbit3434.gen_mulVec, tsc_form_eq, thm_24_facets_geometry.2.2.1 g]
  have e : ZSqrt2.two = 2 := by decide
  rw [e, two_smul]; abel

private theorem tsc_nrm_last : ∀ g : Fin 24, facetNormal g 4 = 1 := by decide +kernel

private theorem tsc_antipodal_ab_pos (t : Nat) (ht : 0 < t) :
    0 < (antipodalAB t).2 ∧ (antipodalAB t).2 < (antipodalAB t).1 := by
  induction t with
  | zero => omega
  | succ k ih =>
    cases k with
    | zero => decide
    | succ m =>
      obtain ⟨h1, h2⟩ := ih (by omega)
      change 0 < 6 * (antipodalAB (m + 1)).1 - (antipodalAB (m + 1)).2 ∧
        6 * (antipodalAB (m + 1)).1 - (antipodalAB (m + 1)).2 <
        35 * (antipodalAB (m + 1)).1 - 6 * (antipodalAB (m + 1)).2
      omega

private theorem tsc_antipodal_dihedral_vec (c : Fin 24) (t : Nat) :
    let d := oppSlot c
    ((gen c * gen d) ^ t).mulVec (facetNormal c - facetNormal d) =
      ((antipodalAB t).1 : ZSqrt2) • facetNormal c + ((antipodalAB t).2 : ZSqrt2) • facetNormal d := by
  intro d
  have hcd : twiceForm (facetNormal c) (facetNormal d) = ((-6 : ℤ) : ZSqrt2) := by
    have hD : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf (oppSlot x)) = -2 := by decide
    rw [thm_coxeter_gen_gram.1, hD c]; decide
  have hdc : twiceForm (facetNormal d) (facetNormal c) = ((-6 : ℤ) : ZSqrt2) := by
    have hD : ∀ x : Fin 24, dot4 (d4RootOf (oppSlot x)) (d4RootOf x) = -2 := by decide
    rw [thm_coxeter_gen_gram.1, hD c]; decide
  have hgc : (gen c * gen d).mulVec (facetNormal c) =
      ((35 : ℤ) : ZSqrt2) • facetNormal c + ((6 : ℤ) : ZSqrt2) • facetNormal d := by
    rw [← Matrix.mulVec_mulVec, CoxeterOrbit3434.gen_mulVec d, tsc_form_eq, hdc,
        Matrix.mulVec_sub, Matrix.mulVec_smul, tsc_gen_nrm,
        CoxeterOrbit3434.gen_mulVec c (facetNormal d), tsc_form_eq, hcd]
    funext q; simp only [Pi.add_apply, Pi.sub_apply, Pi.neg_apply, Pi.smul_apply, smul_eq_mul]
    push_cast; ring
  have hgd : (gen c * gen d).mulVec (facetNormal d) =
      ((-6 : ℤ) : ZSqrt2) • facetNormal c + ((-1 : ℤ) : ZSqrt2) • facetNormal d := by
    rw [← Matrix.mulVec_mulVec, tsc_gen_nrm, Matrix.mulVec_neg,
        CoxeterOrbit3434.gen_mulVec c (facetNormal d), tsc_form_eq, hcd]
    funext q; simp only [Pi.add_apply, Pi.sub_apply, Pi.neg_apply, Pi.smul_apply, smul_eq_mul]
    push_cast; ring
  induction t with
  | zero =>
    simp only [pow_zero, Matrix.one_mulVec, antipodalAB]
    funext q; simp only [Pi.add_apply, Pi.sub_apply, Pi.smul_apply, smul_eq_mul]; push_cast; ring
  | succ k ih =>
    rw [pow_succ', ← Matrix.mulVec_mulVec, ih, Matrix.mulVec_add, Matrix.mulVec_smul, Matrix.mulVec_smul, hgc, hgd]
    simp only [antipodalAB]
    funext q; simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul]; push_cast; ring

private theorem tsc_fix_diff {a c : Fin 24} (h : dot4 (d4RootOf a) (d4RootOf c) = 0) :
    (gen a).mulVec (facetNormal c - facetNormal (oppSlot c)) = facetNormal c - facetNormal (oppSlot c) := by
  have ho : dot4 (d4RootOf a) (d4RootOf (oppSlot c)) = 0 := by
    have hAll : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = 0 → dot4 (d4RootOf x) (d4RootOf (oppSlot y)) = 0 := by decide
    exact hAll a c h
  rw [Matrix.mulVec_sub, CoxeterOrbit3434.gen_mulVec, CoxeterOrbit3434.gen_mulVec,
      tsc_form_eq, tsc_form_eq, thm_coxeter_gen_gram.1, thm_coxeter_gen_gram.1, h, ho]
  abel

private theorem tsc_pow_fix {A : M5} {v : Vec5} (h : A.mulVec v = v) (t : Nat) : (A ^ t).mulVec v = v := by
  induction t with
  | zero => rw [pow_zero, Matrix.one_mulVec]
  | succ t ih => rw [pow_succ, ← Matrix.mulVec_mulVec, h, ih]

private theorem tsc_lineWord_fix (a b : Fin 24) {v : Vec5}
    (ha : (gen a).mulVec v = v) (hb : (gen b).mulVec v = v) (n : Int) :
    (lineWord a b n).mulVec v = v := by
  have hab : (gen a * gen b).mulVec v = v := by rw [← Matrix.mulVec_mulVec, hb, ha]
  have hba : (gen b * gen a).mulVec v = v := by rw [← Matrix.mulVec_mulVec, ha, hb]
  have hpw : ∀ k, (pw a b k).mulVec v = v := by
    intro k; unfold pw; split_ifs
    · exact tsc_pow_fix hab _
    · exact tsc_pow_fix hba _
  unfold lineWord; split_ifs
  · rw [mul_one, hpw]
  · rw [← Matrix.mulVec_mulVec, ha, hpw]

private theorem tsc_antipodal_orth_exists :
    ∀ a b : Fin 24, dot4 (d4RootOf a) (d4RootOf b) = -2 →
      ∃ c : Fin 24, dot4 (d4RootOf a) (d4RootOf c) = 0 ∧ dot4 (d4RootOf b) (d4RootOf c) = 0 := by
  decide +kernel

private theorem tsc_gen_sq (g : Fin 24) : gen g * gen g = 1 :=
  (thm_coxeter_gen_relations).1 g

private theorem tsc_gen_det (g : Fin 24) : (gen g).det = -1 :=
  (thm_coxeter_tile_det).1 g

private theorem tsc_antipodal_many_lines (a b : Fin 24) (hopp : dot4 (d4RootOf a) (d4RootOf b) = -2) :
    ∃ rep : Nat → Tile, (∀ i, (rep i).1.det = 1) ∧ ∀ i j, i ≠ j → ¬ OnLine a b (rep i) (rep j) := by
  obtain ⟨c, hac, hbc⟩ := tsc_antipodal_orth_exists a b hopp
  let d := oppSlot c
  refine ⟨lineRep c d, fun i => ?_, ?_⟩
  · show ((gen c * gen d) ^ i).det = 1
    rw [Matrix.det_pow, Matrix.det_mul, tsc_gen_det, tsc_gen_det]; norm_num
  · intro i j hij
    rintro ⟨n, hn⟩
    let v : Vec5 := facetNormal c - facetNormal d
    have e : (gen c * gen d) ^ i * lineWord a b n = (gen c * gen d) ^ j := congrArg Subtype.val hn
    have hv : ((gen c * gen d) ^ i).mulVec v = ((gen c * gen d) ^ j).mulVec v := by
      rw [← e, ← Matrix.mulVec_mulVec, tsc_lineWord_fix a b (tsc_fix_diff hac) (tsc_fix_diff hbc) n]
    have hInvStep : (gen d * gen c) * (gen c * gen d) = 1 := by
      calc (gen d * gen c) * (gen c * gen d) = gen d * (gen c * gen c) * gen d := by simp only [mul_assoc]
        _ = gen d * gen d := by rw [tsc_gen_sq, mul_one]
        _ = 1 := tsc_gen_sq d
    have hPowInv : ∀ t : Nat, (gen d * gen c) ^ t * (gen c * gen d) ^ t = 1 := by
      intro t; induction t with
      | zero => simp
      | succ k ih =>
        calc (gen d * gen c) ^ (k + 1) * (gen c * gen d) ^ (k + 1)
            = (gen d * gen c) ^ k * ((gen d * gen c) * (gen c * gen d)) * (gen c * gen d) ^ k := by
                rw [pow_succ, pow_succ']; simp only [mul_assoc]
          _ = 1 := by rw [hInvStep, mul_one, ih]
    have cancel : ∀ (t : Nat) {u w : Vec5},
        ((gen c * gen d) ^ t).mulVec u = ((gen c * gen d) ^ t).mulVec w → u = w := by
      intro t u w h
      have h' := congrArg (Matrix.mulVec ((gen d * gen c) ^ t)) h
      rwa [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, hPowInv t, Matrix.one_mulVec, Matrix.one_mulVec] at h'
    have hMoves : ∀ t : Nat, 0 < t → ((gen c * gen d) ^ t).mulVec v ≠ v := by
      intro t ht hFix
      have hVec := tsc_antipodal_dihedral_vec c t
      change ((gen c * gen d) ^ t).mulVec v = _ at hVec
      rw [hFix] at hVec
      have h4 := congrFun hVec 4
      simp only [v, Pi.sub_apply, Pi.add_apply, Pi.smul_apply, smul_eq_mul, tsc_nrm_last, mul_one, sub_self] at h4
      have hQ := congrArg CoxeterOrbit3434.toQ h4
      simp only [map_zero, map_add, map_intCast] at hQ
      have hZ : (0 : ℤ) = (antipodalAB t).1 + (antipodalAB t).2 := by exact_mod_cast hQ
      obtain ⟨h1, h2⟩ := tsc_antipodal_ab_pos t ht
      omega
    rcases Nat.lt_or_gt_of_ne hij with h | h
    · obtain ⟨t, rfl⟩ : ∃ t, j = i + t := ⟨j - i, by omega⟩
      rw [pow_add, ← Matrix.mulVec_mulVec] at hv
      exact hMoves t (by omega) (cancel i hv).symm
    · obtain ⟨t, rfl⟩ : ∃ t, i = j + t := ⟨i - j, by omega⟩
      rw [pow_add, ← Matrix.mulVec_mulVec] at hv
      exact hMoves t (by omega) (cancel j hv)

/-! ### Depth-2 Disjoint-Line Composition on `{3,4,3,4}` (`neg ∘ neg = id` via Color-1 Bridge) -/

/-- Exact `E-CMP-0058` width-9 `neg` layout for `id.CAB.swap` (`rule = 9`, `bg = 1`, `inPos = 3`, `readPos = 4`, `readRound = 3`). -/
def tscNegLayout : Layout :=
  { rule := 9, bg := 1, start := 1, window := [-1, 0, 2, 0, -1, 1, 0, 1, -1], readPos := 4, readRound := 3 }

private theorem tsc_negLayout_cfg_indep (x y1 y2 : Tone) :
    tscNegLayout.config x y1 = tscNegLayout.config x y2 := by
  funext v
  unfold tscNegLayout Layout.config
  split_ifs with h
  · have hIdx : (v - 1).toNat < 9 := by simp only [List.length_cons, List.length_nil] at h; omega
    match (v - 1).toNat, hIdx with
    | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ | 6, _ | 7, _ | 8, _ => rfl
  · rfl

private theorem tsc_read_transfer (a b : Fin 24) (r : Tile) (hr : r.1.det = 1) (L : Layout) (x y : Tone)
    (X : Config Tile) (hX : X ∘ embed a b r = L.config x y) :
    (round (genTable L.rule) (lineSchedule a b))^[L.readRound] X (embed a b r L.readPos) = L.out x y := by
  have h := congrFun (thm_line_embedding_round a b r hr (genTable L.rule) L.readRound X).2.2 L.readPos
  rw [hX] at h
  exact h

private theorem tsc_negLayout_ok :
    ∀ x : Tone, tscNegLayout.out x .pos = x.dual := by
  have hRow0 : ("E-CMP-0058", 9, "id.CAB.swap", (1 : Int), (1 : Int),
      ([-1, 0, 2, 0, -1, 1, 0, 1, -1] : List Int), (4 : Int), 3, "neg", ([1, 0, -1] : List Int)) ∈
      Vibe.Generated.kleeneLayouts := List.mem_cons_self
  have hTbl := (Kleene.gen_kleene_layouts_eq _ hRow0).2.2.1
  change [(tscNegLayout.out .neg .zero).value,
          (tscNegLayout.out .zero .zero).value,
          (tscNegLayout.out .pos .zero).value] = [1, 0, -1] at hTbl
  have hValInj : ∀ a b : Tone, a.value = b.value → a = b := by
    intro a b h; cases a <;> cases b <;> first | rfl | cases h
  intro x
  have hIndep : tscNegLayout.out x .pos = tscNegLayout.out x .zero := by
    unfold Layout.out; rw [tsc_negLayout_cfg_indep x .pos .zero]
  rw [hIndep]
  cases x
  · exact hValInj _ _ (List.cons.inj hTbl).1
  · exact hValInj _ _ (List.cons.inj (List.cons.inj hTbl).2).1
  · exact hValInj _ _ (List.cons.inj (List.cons.inj (List.cons.inj hTbl).2).2).1

private theorem tsc_negLayout_in3 :
    ∀ (x : Tone) (v : Int), v ≠ 3 → tscNegLayout.config x .pos v = tscNegLayout.config .pos .pos v := by
  intro x v hv
  unfold tscNegLayout Layout.config
  split_ifs with h
  · have hIdx : (v - 1).toNat < 9 := by simp only [List.length_cons, List.length_nil] at h; omega
    have hNe2 : (v - 1).toNat ≠ 2 := by omega
    match hK : (v - 1).toNat, hIdx, hNe2 with
    | 0, _, _ | 1, _, _ | 3, _, _ | 4, _, _ | 5, _, _ | 6, _, _ | 7, _, _ | 8, _, _ =>
      rfl
  · rfl

private theorem tsc_negLayout_at3 :
    ∀ x : Tone, tscNegLayout.config x .pos 3 = x := by
  intro x; cases x <;> rfl

private theorem tsc_fullSwap_step {W : Type*} [DecidableEq W] (M : Matching W) (X : Config W) (z : W) :
    M.step fullSwap X z = X (M.mate z) := by
  show (if M.mate z = z then X z else if M.lead z = true then (fullSwap (X z, X (M.mate z))).1 else (fullSwap (X (M.mate z), X z)).2) = _
  split_ifs with h1 _
  · rw [h1]
  · rfl
  · rfl

private theorem tsc_wordMat_append (u v : List (Fin 24)) : wordMat (u ++ v) = wordMat u * wordMat v := by
  unfold wordMat; rw [List.map_append, List.prod_append]

private theorem tsc_lineWord_in_group (a b : Fin 24) (n : Int) :
    ∃ w : List (Fin 24), lineWord a b n = wordMat w := by
  have hT := (embed a b tileOne n).2
  obtain ⟨w, hw⟩ := hT
  refine ⟨w, ?_⟩
  have h1 : (embed a b tileOne n).1 = lineWord a b n := by
    change tileOne.1 * lineWord a b n = lineWord a b n
    exact one_mul _
  rw [← h1, hw]

/-- Concrete base tile `r₂ = lineWord 0 3 4 * gen 1 * lineWord 0 3 3` for Gate 2 on a disjoint antipodal line. -/
def tscGate2Base : Tile :=
  ⟨lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 4 * gen ⟨1, by decide⟩ * lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 3, by
    obtain ⟨w1, hw1⟩ := tsc_lineWord_in_group ⟨0, by decide⟩ ⟨3, by decide⟩ 4
    obtain ⟨w2, hw2⟩ := tsc_lineWord_in_group ⟨0, by decide⟩ ⟨3, by decide⟩ 3
    refine ⟨w1 ++ [⟨1, by decide⟩] ++ w2, ?_⟩
    rw [tsc_wordMat_append, tsc_wordMat_append, hw1, hw2]
    simp [wordMat]⟩

private theorem tsc_lineWord03_3_sq :
    lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 3 * lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 3 = 1 := by
  have h3 : lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 3 =
      gen ⟨0, by decide⟩ * gen ⟨3, by decide⟩ * gen ⟨0, by decide⟩ := by
    unfold lineWord pw; simp
  rw [h3]
  calc (gen ⟨0, by decide⟩ * gen ⟨3, by decide⟩ * gen ⟨0, by decide⟩) *
       (gen ⟨0, by decide⟩ * gen ⟨3, by decide⟩ * gen ⟨0, by decide⟩)
      = gen ⟨0, by decide⟩ * gen ⟨3, by decide⟩ * (gen ⟨0, by decide⟩ * gen ⟨0, by decide⟩) *
        gen ⟨3, by decide⟩ * gen ⟨0, by decide⟩ := by simp only [mul_assoc]
    _ = gen ⟨0, by decide⟩ * (gen ⟨3, by decide⟩ * gen ⟨3, by decide⟩) * gen ⟨0, by decide⟩ := by
        rw [tsc_gen_sq, mul_one]; simp only [mul_assoc]
    _ = 1 := by rw [tsc_gen_sq, mul_one, tsc_gen_sq]

private theorem tsc_gate2Base_det : tscGate2Base.1.det = 1 := by
  have h3 : lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 3 =
      gen ⟨0, by decide⟩ * gen ⟨3, by decide⟩ * gen ⟨0, by decide⟩ := by
    unfold lineWord pw; simp
  have h4 : lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 4 =
      (gen ⟨0, by decide⟩ * gen ⟨3, by decide⟩) ^ 2 := by
    unfold lineWord pw; simp
  change (lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 4 * gen ⟨1, by decide⟩ *
          lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 3).det = 1
  rw [h4, h3, Matrix.det_mul, Matrix.det_mul, Matrix.det_pow, Matrix.det_mul,
      Matrix.det_mul, Matrix.det_mul, tsc_gen_det, tsc_gen_det, tsc_gen_det]
  norm_num

private theorem tsc_gate2_bridge_at3 :
    neighbor ⟨1, by decide⟩ (embed ⟨0, by decide⟩ ⟨3, by decide⟩ tscGate2Base 3) =
      embed ⟨0, by decide⟩ ⟨3, by decide⟩ tileOne 4 := by
  apply Subtype.ext
  change (lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 4 * gen ⟨1, by decide⟩ *
          lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 3 * lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 3) *
          gen ⟨1, by decide⟩ =
         (1 : M5) * lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 4
  rw [one_mul, mul_assoc (lineWord ⟨0, by decide⟩ ⟨3, by decide⟩ 4 * gen ⟨1, by decide⟩),
      tsc_lineWord03_3_sq, mul_one, mul_assoc, tsc_gen_sq, mul_one]

/-- Coefficient recurrence showing every nontrivial `⟨s_0, s_3⟩`-word strictly expands `w₀ = 7 n₁ + n_{opp 1}`. -/
private theorem tsc_word03_moves_w0 :
    let a0 : Fin 24 := ⟨0, by decide⟩
    let a3 : Fin 24 := ⟨3, by decide⟩
    let c1 : Fin 24 := ⟨1, by decide⟩
    let d1 : Fin 24 := oppSlot c1
    let w0 : Vec5 := ((7 : ℤ) : ZSqrt2) • facetNormal c1 + facetNormal d1
    ∀ n : Int, n ≠ 0 →
      ∃ α β : ℤ, 0 ≤ α ∧ 0 ≤ β ∧ 0 < α + β ∧
        (lineWord a0 a3 n).mulVec w0 = (α : ZSqrt2) • facetNormal a0 + (β : ZSqrt2) • facetNormal a3 + w0 := by
  intro a0 a3 c1 d1 w0
  have hf03 : twiceForm (facetNormal a0) (facetNormal a3) = ((-6 : ℤ) : ZSqrt2) := by decide
  have hf30 : twiceForm (facetNormal a3) (facetNormal a0) = ((-6 : ℤ) : ZSqrt2) := by decide
  have hf0c : twiceForm (facetNormal a0) (facetNormal c1) = ((-2 : ℤ) : ZSqrt2) := by decide
  have hf0d : twiceForm (facetNormal a0) (facetNormal d1) = ((-2 : ℤ) : ZSqrt2) := by decide
  have hf3c : twiceForm (facetNormal a3) (facetNormal c1) = ((-2 : ℤ) : ZSqrt2) := by decide
  have hf3d : twiceForm (facetNormal a3) (facetNormal d1) = ((-2 : ℤ) : ZSqrt2) := by decide
  have hS0 : ∀ α β : ℤ,
      (gen a0).mulVec ((α : ZSqrt2) • facetNormal a0 + (β : ZSqrt2) • facetNormal a3 + w0) =
      (((6 * β + 16 - α : ℤ) : ZSqrt2) • facetNormal a0 + (β : ZSqrt2) • facetNormal a3 + w0) := by
    intro α β
    dsimp only [w0]
    rw [Matrix.mulVec_add, Matrix.mulVec_add, Matrix.mulVec_add,
        Matrix.mulVec_smul, Matrix.mulVec_smul, Matrix.mulVec_smul, tsc_gen_nrm,
        CoxeterOrbit3434.gen_mulVec a0 (facetNormal a3),
        CoxeterOrbit3434.gen_mulVec a0 (facetNormal c1),
        CoxeterOrbit3434.gen_mulVec a0 (facetNormal d1),
        tsc_form_eq, tsc_form_eq, tsc_form_eq, hf03, hf0c, hf0d]
    funext q; simp only [Pi.add_apply, Pi.sub_apply, Pi.neg_apply, Pi.smul_apply, smul_eq_mul]
    push_cast; ring
  have hS3 : ∀ α β : ℤ,
      (gen a3).mulVec ((α : ZSqrt2) • facetNormal a0 + (β : ZSqrt2) • facetNormal a3 + w0) =
      ((α : ZSqrt2) • facetNormal a0 + ((6 * α + 16 - β : ℤ) : ZSqrt2) • facetNormal a3 + w0) := by
    intro α β
    dsimp only [w0]
    rw [Matrix.mulVec_add, Matrix.mulVec_add, Matrix.mulVec_add,
        Matrix.mulVec_smul, Matrix.mulVec_smul, Matrix.mulVec_smul, tsc_gen_nrm,
        CoxeterOrbit3434.gen_mulVec a3 (facetNormal a0),
        CoxeterOrbit3434.gen_mulVec a3 (facetNormal c1),
        CoxeterOrbit3434.gen_mulVec a3 (facetNormal d1),
        tsc_form_eq, tsc_form_eq, tsc_form_eq, hf30, hf3c, hf3d]
    funext q; simp only [Pi.add_apply, Pi.sub_apply, Pi.neg_apply, Pi.smul_apply, smul_eq_mul]
    push_cast; ring
  have hPos03 : ∀ k : Nat, ∃ α β : ℤ, 0 ≤ β ∧ β ≤ α ∧ (0 < k → 0 < α) ∧
      ((gen a0 * gen a3) ^ k).mulVec w0 = (α : ZSqrt2) • facetNormal a0 + (β : ZSqrt2) • facetNormal a3 + w0 := by
    intro k; induction k with
    | zero =>
      refine ⟨0, 0, le_refl 0, le_refl 0, fun h => absurd h (by omega), ?_⟩
      simp only [pow_zero, Matrix.one_mulVec]; funext q
      simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul, Int.cast_zero, zero_mul, zero_add]
    | succ k ih =>
      obtain ⟨α, β, hβ, hβα, _, hEq⟩ := ih
      rw [pow_succ', ← Matrix.mulVec_mulVec, hEq, ← Matrix.mulVec_mulVec, hS3, hS0]
      refine ⟨6 * (6 * α + 16 - β) + 16 - α, 6 * α + 16 - β, by omega, by omega, fun _ => by omega, rfl⟩
  have hPos30 : ∀ k : Nat, ∃ α β : ℤ, 0 ≤ α ∧ α ≤ β ∧ (0 < k → 0 < β) ∧
      ((gen a3 * gen a0) ^ k).mulVec w0 = (α : ZSqrt2) • facetNormal a0 + (β : ZSqrt2) • facetNormal a3 + w0 := by
    intro k; induction k with
    | zero =>
      refine ⟨0, 0, le_refl 0, le_refl 0, fun h => absurd h (by omega), ?_⟩
      simp only [pow_zero, Matrix.one_mulVec]; funext q
      simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul, Int.cast_zero, zero_mul, zero_add]
    | succ k ih =>
      obtain ⟨α, β, hα, hαβ, _, hEq⟩ := ih
      rw [pow_succ', ← Matrix.mulVec_mulVec, hEq, ← Matrix.mulVec_mulVec, hS0, hS3]
      refine ⟨6 * β + 16 - α, 6 * (6 * β + 16 - α) + 16 - β, by omega, by omega, fun _ => by omega, rfl⟩
  intro n hn
  unfold lineWord pw
  by_cases hev : n % 2 = 0
  · rw [ite_eq_left hev, mul_one]
    by_cases hge : 0 ≤ n / 2
    · rw [ite_eq_left hge]
      have hk : 0 < (n / 2).toNat := by omega
      obtain ⟨α, β, hβ, hβα, hPos, hEq⟩ := hPos03 (n / 2).toNat
      exact ⟨α, β, by omega, hβ, by have := hPos hk; omega, hEq⟩
    · rw [ite_eq_right hge]
      have hk : 0 < (-(n / 2)).toNat := by omega
      obtain ⟨α, β, hα, hαβ, hPos, hEq⟩ := hPos30 (-(n / 2)).toNat
      exact ⟨α, β, hα, by omega, by have := hPos hk; omega, hEq⟩
  · rw [ite_eq_right hev, ← Matrix.mulVec_mulVec]
    have hW0 : (gen a0).mulVec w0 = ((16 : ℤ) : ZSqrt2) • facetNormal a0 + ((0 : ℤ) : ZSqrt2) • facetNormal a3 + w0 := by
      have h0 := hS0 0 0
      have hZ : ((0 : ℤ) : ZSqrt2) • facetNormal a0 + ((0 : ℤ) : ZSqrt2) • facetNormal a3 + w0 = w0 := by
        funext q; simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul, Int.cast_zero, zero_mul, zero_add]
      rw [hZ] at h0; simpa using h0
    by_cases hge : 0 ≤ n / 2
    · rw [ite_eq_left hge, hW0]
      have hInd : ∀ k : Nat, ∃ α β : ℤ, 0 ≤ β ∧ β < α ∧ 16 ≤ α ∧
          ((gen a0 * gen a3) ^ k).mulVec (((16 : ℤ) : ZSqrt2) • facetNormal a0 + ((0 : ℤ) : ZSqrt2) • facetNormal a3 + w0) =
          (α : ZSqrt2) • facetNormal a0 + (β : ZSqrt2) • facetNormal a3 + w0 := by
        intro k; induction k with
        | zero => refine ⟨16, 0, by omega, by omega, by omega, by simp⟩
        | succ k ih =>
          obtain ⟨α, β, hβ, hβα, h16, hEq⟩ := ih
          rw [pow_succ', ← Matrix.mulVec_mulVec, hEq, ← Matrix.mulVec_mulVec, hS3, hS0]
          refine ⟨6 * (6 * α + 16 - β) + 16 - α, 6 * α + 16 - β, by omega, by omega, by omega, rfl⟩
      obtain ⟨α, β, hβ, hβα, h16, hEq⟩ := hInd (n / 2).toNat
      exact ⟨α, β, by omega, hβ, by omega, hEq⟩
    · rw [ite_eq_right hge]
      have hk : 1 ≤ (-(n / 2)).toNat := by omega
      obtain ⟨m, hm⟩ : ∃ m, (-(n / 2)).toNat = m + 1 := ⟨(-(n / 2)).toNat - 1, by omega⟩
      rw [hm, Matrix.mulVec_mulVec, pow_succ, mul_assoc, mul_assoc, tsc_gen_sq, mul_one, ← Matrix.mulVec_mulVec]
      have hW3 : (gen a3).mulVec w0 = ((0 : ℤ) : ZSqrt2) • facetNormal a0 + ((16 : ℤ) : ZSqrt2) • facetNormal a3 + w0 := by
        have h3 := hS3 0 0
        have hZ : ((0 : ℤ) : ZSqrt2) • facetNormal a0 + ((0 : ℤ) : ZSqrt2) • facetNormal a3 + w0 = w0 := by
          funext q; simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul, Int.cast_zero, zero_mul, zero_add]
        rw [hZ] at h3; simpa using h3
      rw [hW3]
      have hInd : ∀ k : Nat, ∃ α β : ℤ, 0 ≤ α ∧ α < β ∧ 16 ≤ β ∧
          ((gen a3 * gen a0) ^ k).mulVec (((0 : ℤ) : ZSqrt2) • facetNormal a0 + ((16 : ℤ) : ZSqrt2) • facetNormal a3 + w0) =
          (α : ZSqrt2) • facetNormal a0 + (β : ZSqrt2) • facetNormal a3 + w0 := by
        intro k; induction k with
        | zero => refine ⟨0, 16, by omega, by omega, by omega, by simp⟩
        | succ k ih =>
          obtain ⟨α, β, hα, hαβ, h16, hEq⟩ := ih
          rw [pow_succ', ← Matrix.mulVec_mulVec, hEq, ← Matrix.mulVec_mulVec, hS0, hS3]
          refine ⟨6 * β + 16 - α, 6 * (6 * β + 16 - α) + 16 - β, by omega, by omega, by omega, rfl⟩
      obtain ⟨α, β, hα, hαβ, h16, hEq⟩ := hInd m
      exact ⟨α, β, hα, by omega, by omega, hEq⟩

/-- The lines of `tileOne` and `tscGate2Base` are disjoint, and share ONLY the single color-1 bridge edge at `4 ↔ 3`. -/
private theorem tsc_gate2_disjoint_and_unique_bridge :
    (¬ OnLine ⟨0, by decide⟩ ⟨3, by decide⟩ tileOne tscGate2Base) ∧
    (∀ v : Int, v ≠ 3 →
      ¬ OnLine ⟨0, by decide⟩ ⟨3, by decide⟩ tileOne
          (neighbor ⟨1, by decide⟩ (embed ⟨0, by decide⟩ ⟨3, by decide⟩ tscGate2Base v))) := by
  let a0 : Fin 24 := ⟨0, by decide⟩
  let a3 : Fin 24 := ⟨3, by decide⟩
  let c1 : Fin 24 := ⟨1, by decide⟩
  let d1 : Fin 24 := oppSlot c1
  let v0 : Vec5 := facetNormal c1 - facetNormal d1
  let w0 : Vec5 := ((7 : ℤ) : ZSqrt2) • facetNormal c1 + facetNormal d1
  have hFix0 : (gen a0).mulVec v0 = v0 := tsc_fix_diff (by decide)
  have hFix3 : (gen a3).mulVec v0 = v0 := tsc_fix_diff (by decide)
  have hS1v0 : (gen c1).mulVec v0 = -w0 := by
    have hcd : twiceForm (facetNormal c1) (facetNormal d1) = ((-6 : ℤ) : ZSqrt2) := by decide
    dsimp only [v0, w0]
    rw [Matrix.mulVec_sub, tsc_gen_nrm, CoxeterOrbit3434.gen_mulVec c1 (facetNormal d1), tsc_form_eq, hcd]
    funext q; simp only [Pi.add_apply, Pi.sub_apply, Pi.neg_apply, Pi.smul_apply, smul_eq_mul]; push_cast; ring
  have hS1w0 : (gen c1).mulVec w0 = -v0 := by
    have h1 := congrArg (Matrix.mulVec (gen c1)) hS1v0
    rw [Matrix.mulVec_mulVec, tsc_gen_sq, Matrix.one_mulVec, Matrix.mulVec_neg] at h1
    funext q; have hq := congrFun h1 q; simp only [Pi.neg_apply] at hq ⊢; exact neg_inj.mp (by simpa using hq.symm)
  have hS1a0 : (gen c1).mulVec (facetNormal a0) = facetNormal a0 + ((2 : ℤ) : ZSqrt2) • facetNormal c1 := by
    have hf : twiceForm (facetNormal c1) (facetNormal a0) = ((-2 : ℤ) : ZSqrt2) := by decide
    rw [CoxeterOrbit3434.gen_mulVec c1, tsc_form_eq, hf]
    funext q; simp only [Pi.add_apply, Pi.sub_apply, Pi.smul_apply, smul_eq_mul]; push_cast; ring
  have hS1a3 : (gen c1).mulVec (facetNormal a3) = facetNormal a3 + ((2 : ℤ) : ZSqrt2) • facetNormal c1 := by
    have hf : twiceForm (facetNormal c1) (facetNormal a3) = ((-2 : ℤ) : ZSqrt2) := by decide
    rw [CoxeterOrbit3434.gen_mulVec c1, tsc_form_eq, hf]
    funext q; simp only [Pi.add_apply, Pi.sub_apply, Pi.smul_apply, smul_eq_mul]; push_cast; ring
  constructor
  · rintro ⟨n, hn⟩
    have hEq : lineWord a0 a3 n = lineWord a0 a3 4 * gen c1 * lineWord a0 a3 3 := by
      have h1 := congrArg Subtype.val hn
      change (1 : M5) * lineWord a0 a3 n = _ at h1
      rwa [one_mul] at h1
    have hAct := congrArg (fun M => M.mulVec v0) hEq
    rw [tsc_lineWord_fix a0 a3 hFix0 hFix3 n, ← Matrix.mulVec_mulVec,
        tsc_lineWord_fix a0 a3 hFix0 hFix3 3, ← Matrix.mulVec_mulVec, hS1v0,
        Matrix.mulVec_neg] at hAct
    obtain ⟨α, β, hα, hβ, hPos, hW⟩ := tsc_word03_moves_w0 4 (by decide)
    rw [hW] at hAct
    have h4 := congrFun hAct 4
    simp only [v0, Pi.sub_apply, Pi.add_apply, Pi.neg_apply, Pi.smul_apply, smul_eq_mul,
               tsc_nrm_last, mul_one, sub_self] at h4
    have hQ := congrArg CoxeterOrbit3434.toQ h4
    simp only [map_zero, map_neg, map_add, map_intCast, map_one] at hQ
    have hZ : (0 : ℤ) = -(α + β + (7 + 1)) := by exact_mod_cast hQ
    omega
  · intro v hv
    rintro ⟨u, hu⟩
    have hEq : lineWord a0 a3 u =
        lineWord a0 a3 4 * gen c1 * (lineWord a0 a3 3 * lineWord a0 a3 v) * gen c1 := by
      have h1 := congrArg Subtype.val hu
      change (1 : M5) * lineWord a0 a3 u =
        lineWord a0 a3 4 * gen c1 * lineWord a0 a3 3 * lineWord a0 a3 v * gen c1 at h1
      rw [one_mul] at h1
      simpa only [mul_assoc] using h1
    have hProd : ∃ d : Int, d ≠ 0 ∧ lineWord a0 a3 3 * lineWord a0 a3 v = lineWord a0 a3 d := by
      have hOn : OnLine a0 a3 tileOne (embed a0 a3 (embed a0 a3 tileOne 3) v) := by
        have hIso := thm_line_embedding_iso a0 a3
        exact (hIso.2.2.2.2.1 tileOne (embed a0 a3 tileOne 3) ⟨3, rfl⟩ _).mpr ⟨v, rfl⟩
      obtain ⟨d, hd⟩ := hOn
      have hdVal : lineWord a0 a3 d = lineWord a0 a3 3 * lineWord a0 a3 v := by
        have h1 := congrArg Subtype.val hd
        change (1 : M5) * lineWord a0 a3 d = (1 : M5) * lineWord a0 a3 3 * lineWord a0 a3 v at h1
        simpa only [one_mul] using h1
      refine ⟨d, ?_, hdVal.symm⟩
      intro hd0
      rw [hd0] at hdVal
      have hLw0 : lineWord a0 a3 0 = 1 := by unfold lineWord pw; simp
      rw [hLw0] at hdVal
      have hV3 : lineWord a0 a3 v = lineWord a0 a3 3 := by
        calc lineWord a0 a3 v = (lineWord a0 a3 3 * lineWord a0 a3 3) * lineWord a0 a3 v := by
              rw [tsc_lineWord03_3_sq, one_mul]
          _ = lineWord a0 a3 3 * (lineWord a0 a3 3 * lineWord a0 a3 v) := mul_assoc _ _ _
          _ = lineWord a0 a3 3 := by rw [← hdVal, mul_one]
      have hInj := (thm_line_embedding_iso a0 a3).2.2.1 (by decide) (by decide) tileOne
      have hEmb : embed a0 a3 tileOne v = embed a0 a3 tileOne 3 := by
        apply Subtype.ext; change (1 : M5) * lineWord a0 a3 v = (1 : M5) * lineWord a0 a3 3; rw [hV3]
      exact hv (hInj hEmb)
    obtain ⟨d, hd0, hProdEq⟩ := hProd
    rw [hProdEq] at hEq
    have h4Inv : pw a3 a0 2 * lineWord a0 a3 4 = 1 := by
      have h4 : lineWord a0 a3 4 = (gen a0 * gen a3) ^ 2 := by unfold lineWord pw; simp
      have hI : pw a3 a0 2 = (gen a3 * gen a0) ^ 2 := by unfold pw; simp
      rw [h4, hI]
      have hStep : (gen a3 * gen a0) * (gen a0 * gen a3) = 1 := by
        calc (gen a3 * gen a0) * (gen a0 * gen a3) = gen a3 * (gen a0 * gen a0) * gen a3 := by simp only [mul_assoc]
          _ = 1 := by rw [tsc_gen_sq, mul_one, tsc_gen_sq]
      calc (gen a3 * gen a0) ^ 2 * (gen a0 * gen a3) ^ 2
          = (gen a3 * gen a0) * ((gen a3 * gen a0) * (gen a0 * gen a3)) * (gen a0 * gen a3) := by
              simp only [pow_two, mul_assoc]
        _ = 1 := by rw [hStep, mul_one, hStep]
    have hConj : pw a3 a0 2 * lineWord a0 a3 u = gen c1 * lineWord a0 a3 d * gen c1 := by
      calc pw a3 a0 2 * lineWord a0 a3 u
          = pw a3 a0 2 * (lineWord a0 a3 4 * gen c1 * lineWord a0 a3 d * gen c1) := by rw [hEq]
        _ = (pw a3 a0 2 * lineWord a0 a3 4) * (gen c1 * lineWord a0 a3 d * gen c1) := by simp only [mul_assoc]
        _ = gen c1 * lineWord a0 a3 d * gen c1 := by rw [h4Inv, one_mul]
    have hPwFix : (pw a3 a0 2).mulVec v0 = v0 := by
      unfold pw; simp only [show (0 : Int) ≤ 2 by decide, ite_true]
      exact tsc_pow_fix (by rw [← Matrix.mulVec_mulVec, hFix0, hFix3]) 2
    have hAct := congrArg (fun M => M.mulVec v0) hConj
    rw [← Matrix.mulVec_mulVec, tsc_lineWord_fix a0 a3 hFix0 hFix3 u, hPwFix,
        ← Matrix.mulVec_mulVec, hS1v0, Matrix.mulVec_neg, ← Matrix.mulVec_mulVec] at hAct
    obtain ⟨α, β, hα, hβ, hPos, hW⟩ := tsc_word03_moves_w0 d hd0
    rw [hW, Matrix.mulVec_add, Matrix.mulVec_add, Matrix.mulVec_smul, Matrix.mulVec_smul,
        hS1a0, hS1a3, hS1w0] at hAct
    have h4 := congrFun hAct 4
    simp only [v0, Pi.sub_apply, Pi.add_apply, Pi.neg_apply, Pi.smul_apply, smul_eq_mul,
               tsc_nrm_last, mul_one, sub_self] at h4
    have hQ := congrArg CoxeterOrbit3434.toQ h4
    simp only [map_zero, map_neg, map_add, map_mul, map_intCast, map_one, neg_zero, add_zero] at hQ
    have hZ : (0 : ℤ) = -(α * (1 + 2) + β * (1 + 2)) := by exact_mod_cast hQ
    omega

/-- Concrete `T4` mirror-cavity witness on `{3,4,3,4}`: `genTable 12` (`swap.ABC.id`, background `.zero`, mirror `.pos`, mover `.neg`). -/
def tscT4CavityLine : Config Int :=
  fun v => if v = 0 ∨ v = 4 then .pos else if v = 2 then .neg else .zero

private theorem tsc_t4_cell_and_cavity :
    (cellType (genTable 12) .zero = some .t4) ∧
    (staticOf (genTable 12) .zero = .pos) ∧
    (∀ t : Nat,
      (round (genTable 12) SpeciesLine.brick)^[t] tscT4CavityLine 0 = .pos ∧
      (round (genTable 12) SpeciesLine.brick)^[t] tscT4CavityLine 4 = .pos ∧
      ((round (genTable 12) SpeciesLine.brick)^[t] tscT4CavityLine 2 = .neg ∨
       (round (genTable 12) SpeciesLine.brick)^[t] tscT4CavityLine 1 = .neg ∨
       (round (genTable 12) SpeciesLine.brick)^[t] tscT4CavityLine 3 = .neg)) := by
  have hT4 : cellType (genTable 12) .zero = some .t4 ∧ staticOf (genTable 12) .zero = .pos := by decide
  refine ⟨hT4.1, hT4.2, ?_⟩
  let s0 := tscT4CavityLine
  let s1 := round (genTable 12) SpeciesLine.brick s0
  let s2 := round (genTable 12) SpeciesLine.brick s1
  let s3 := round (genTable 12) SpeciesLine.brick s2
  have hStep :
      (∀ v : Int, (v < 0 ∨ 4 < v) → s0 v = .zero) ∧
      (∀ v : Int, s1 v = if v = 0 ∨ v = 4 then .pos else if v = 3 then .neg else .zero) ∧
      (∀ v : Int, s2 v = if v = 0 ∨ v = 4 then .pos else if v = 1 then .neg else .zero) ∧
      (∀ v : Int, s3 v = s0 v) := by
    have hEval : ∀ (x : Config Int) (v : Int),
        round (genTable 12) SpeciesLine.brick x v =
          SpeciesLine.brick1.step (genTable 12) (SpeciesLine.brick0.step (genTable 12) x) v := fun _ _ => rfl
    have hB0 : ∀ (x : Config Int) (v : Int),
        SpeciesLine.brick0.step (genTable 12) x v =
          if v % 2 = 0 then (genTable 12 (x v, x (v + 1))).1 else (genTable 12 (x (v - 1), x v)).2 := by
      intro x v
      show (if SpeciesLine.mate0 v = v then _ else if decide (v % 2 = 0) = true then _ else _) = _
      have hNe : SpeciesLine.mate0 v ≠ v := by unfold SpeciesLine.mate0; omega
      rw [ite_eq_right hNe]
      by_cases hv : v % 2 = 0
      · have hm : SpeciesLine.brick0.mate v = v + 1 := by change SpeciesLine.mate0 v = v + 1; unfold SpeciesLine.mate0; omega
        simp only [hv, decide_true, ite_true, hm]
      · have hm : SpeciesLine.brick0.mate v = v - 1 := by change SpeciesLine.mate0 v = v - 1; unfold SpeciesLine.mate0; omega
        simp only [hv, decide_false, Bool.false_eq_true, ite_false, hm]
    have hB1 : ∀ (x : Config Int) (v : Int),
        SpeciesLine.brick1.step (genTable 12) x v =
          if v % 2 = 1 then (genTable 12 (x v, x (v + 1))).1 else (genTable 12 (x (v - 1), x v)).2 := by
      intro x v
      show (if SpeciesLine.mate1 v = v then _ else if decide (v % 2 = 1) = true then _ else _) = _
      have hNe : SpeciesLine.mate1 v ≠ v := by unfold SpeciesLine.mate1; omega
      rw [ite_eq_right hNe]
      by_cases hv : v % 2 = 1
      · have hm : SpeciesLine.brick1.mate v = v + 1 := by change SpeciesLine.mate1 v = v + 1; unfold SpeciesLine.mate1; omega
        simp only [hv, decide_true, ite_true, hm]
      · have hm : SpeciesLine.brick1.mate v = v - 1 := by change SpeciesLine.mate1 v = v - 1; unfold SpeciesLine.mate1; omega
        simp only [hv, decide_false, Bool.false_eq_true, ite_false, hm]
    let t12 : Pair → Pair
      | (.neg, .neg) => (.neg, .neg)
      | (.neg, .zero) => (.zero, .neg)
      | (.zero, .neg) => (.neg, .zero)
      | (.neg, .pos) => (.neg, .pos)
      | (.zero, .zero) => (.zero, .zero)
      | (.pos, .neg) => (.pos, .neg)
      | (.pos, .zero) => (.pos, .zero)
      | (.zero, .pos) => (.zero, .pos)
      | (.pos, .pos) => (.pos, .pos)
    have h12 : genTable 12 = t12 := by
      funext ⟨a, b⟩; cases a <;> cases b <;> decide
    have hVac : genTable 12 (.zero, .zero) = (.zero, .zero) := by rw [h12]
    have hStepEq : ∀ (f g : Config Int),
        (∀ v : Int, (v < 0 ∨ 4 < v) → f v = .zero) →
        (∀ v : Int, (v < 0 ∨ 4 < v) → g v = .zero) →
        (∀ k : Fin 9,
          (if (((k.val : Int) - 2) % 2 = 1) then
            (t12 ((if (((k.val : Int) - 2) % 2 = 0) then (t12 (f ((k.val : Int) - 2), f (((k.val : Int) - 2) + 1))).1
                   else (t12 (f (((k.val : Int) - 2) - 1), f ((k.val : Int) - 2))).2),
                  (if ((((k.val : Int) - 2) + 1) % 2 = 0) then (t12 (f (((k.val : Int) - 2) + 1), f ((((k.val : Int) - 2) + 1) + 1))).1
                   else (t12 (f ((((k.val : Int) - 2) + 1) - 1), f (((k.val : Int) - 2) + 1))).2))).1
           else
            (t12 ((if ((((k.val : Int) - 2) - 1) % 2 = 0) then (t12 (f (((k.val : Int) - 2) - 1), f ((((k.val : Int) - 2) - 1) + 1))).1
                   else (t12 (f ((((k.val : Int) - 2) - 1) - 1), f (((k.val : Int) - 2) - 1))).2),
                  (if (((k.val : Int) - 2) % 2 = 0) then (t12 (f ((k.val : Int) - 2), f (((k.val : Int) - 2) + 1))).1
                   else (t12 (f (((k.val : Int) - 2) - 1), f ((k.val : Int) - 2))).2))).2) = g ((k.val : Int) - 2)) →
        ∀ v : Int, round (genTable 12) SpeciesLine.brick f v = g v := by
      intro f g hf hg hFin v
      by_cases hIn : -2 ≤ v ∧ v ≤ 6
      · have hIdx : (v + 2).toNat < 9 := by omega
        have hEq := hFin ⟨(v + 2).toNat, hIdx⟩
        have hV : ((v + 2).toNat : Int) - 2 = v := by omega
        rw [hV] at hEq
        simp only [hEval, hB1, hB0]
        simp only [h12]
        exact hEq
      · rw [hEval, hB1, hg v (by omega)]
        by_cases hv1 : v % 2 = 1
        · rw [ite_eq_left hv1, hB0, hB0]
          have hv0 : v % 2 ≠ 0 := by omega
          have hvp0 : (v + 1) % 2 = 0 := by omega
          rw [ite_eq_right hv0, ite_eq_left hvp0,
              hf (v - 1) (by omega), hf v (by omega), hf (v + 1) (by omega), hf (v + 1 + 1) (by omega), hVac]
          rw [h12]
        · rw [ite_eq_right hv1, hB0, hB0]
          have hv0 : v % 2 = 0 := by omega
          have hvm0 : (v - 1) % 2 ≠ 0 := by omega
          rw [ite_eq_right hvm0, ite_eq_left hv0,
              hf (v - 1 - 1) (by omega), hf (v - 1) (by omega), hf v (by omega), hf (v + 1) (by omega), hVac]
          rw [h12]
    let f1 : Config Int := fun v => if v = 0 ∨ v = 4 then .pos else if v = 3 then .neg else .zero
    let f2 : Config Int := fun v => if v = 0 ∨ v = 4 then .pos else if v = 1 then .neg else .zero
    have h1 : ∀ v, s1 v = f1 v := hStepEq s0 f1
      (fun v hv => by unfold s0 tscT4CavityLine; split_ifs <;> first | rfl | omega)
      (fun v hv => by unfold f1; split_ifs <;> first | rfl | omega)
      (by decide)
    have h2 : ∀ v, s2 v = f2 v := by
      have hS1Eq : s1 = f1 := funext h1
      show ∀ v, round (genTable 12) SpeciesLine.brick s1 v = f2 v
      rw [hS1Eq]
      exact hStepEq f1 f2
        (fun v hv => by unfold f1; split_ifs <;> first | rfl | omega)
        (fun v hv => by unfold f2; split_ifs <;> first | rfl | omega)
        (by decide)
    have h3 : ∀ v, s3 v = s0 v := by
      have hS2Eq : s2 = f2 := funext h2
      show ∀ v, round (genTable 12) SpeciesLine.brick s2 v = s0 v
      rw [hS2Eq]
      exact hStepEq f2 s0
        (fun v hv => by unfold f2; split_ifs <;> first | rfl | omega)
        (fun v hv => by unfold s0 tscT4CavityLine; split_ifs <;> first | rfl | omega)
        (by decide)
    exact ⟨fun v hv => by unfold s0 tscT4CavityLine; split_ifs <;> first | rfl | omega, h1, h2, h3⟩
  have hPer3 : ∀ k : Nat, (round (genTable 12) SpeciesLine.brick)^[3 * k] s0 = s0 := by
    intro k; induction k with
    | zero => rfl
    | succ k ih =>
      rw [show 3 * (k + 1) = 3 + 3 * k by omega, Function.iterate_add_apply, ih]
      exact funext hStep.2.2.2
  intro t
  have hMod : t = t % 3 + 3 * (t / 3) := by omega
  rw [hMod, Function.iterate_add_apply, hPer3 (t / 3)]
  have hLt : t % 3 < 3 := Nat.mod_lt t (by decide)
  match t % 3, hLt with
  | 0, _ => refine ⟨by decide, by decide, Or.inl (by decide)⟩
  | 1, _ =>
    change s1 0 = .pos ∧ s1 4 = .pos ∧ (s1 2 = .neg ∨ s1 1 = .neg ∨ s1 3 = .neg)
    rw [hStep.2.1 0, hStep.2.1 4, hStep.2.1 3]; exact ⟨by decide, by decide, Or.inr (Or.inr (by decide))⟩
  | 2, _ =>
    change s2 0 = .pos ∧ s2 4 = .pos ∧ (s2 2 = .neg ∨ s2 1 = .neg ∨ s2 3 = .neg)
    rw [hStep.2.2.1 0, hStep.2.2.1 4, hStep.2.2.1 1]; exact ⟨by decide, by decide, Or.inr (Or.inl (by decide))⟩

private theorem tsc_half0_eq_brick0 : half 0 = SpeciesLine.brick0 := by
  unfold half SpeciesLine.brick0
  congr 1
  · funext v; unfold brickMate SpeciesLine.mate0; split_ifs <;> omega
  · funext v; simp

private theorem tsc_half1_eq_brick1 : half 1 = SpeciesLine.brick1 := by
  unfold half SpeciesLine.brick1
  congr 1
  · funext v; unfold brickMate SpeciesLine.mate1; split_ifs <;> omega
  · funext v; apply decide_eq_decide.mpr; omega

private theorem tsc_brick_eq_speciesBrick :
    brick = SpeciesLine.brick := by
  unfold brick SpeciesLine.brick; rw [tsc_half0_eq_brick0, tsc_half1_eq_brick1]

private theorem tsc_lineMatching_mate (a : Fin 24) (p : Bool) (z : Tile) :
    (lineMatching a p).mate z = neighbor a z := rfl

private theorem tsc_brick_eq_wireBrick :
    brick = WireLine.brick := rfl

/-- Honeycomb half-step state under the 2-color embedded line schedule `lineSchedule a b`. -/
noncomputable def tscLineHalfState (f : Pair → Pair) (a b : Fin 24) (X : Config Tile) (t : Nat) :
    Bool → Config Tile
  | false => (round f (lineSchedule a b))^[t] X
  | true => (lineMatching a true).step f ((round f (lineSchedule a b))^[t] X)

/-- Honeycomb half-step matching of the 2-color embedded line schedule `lineSchedule a b`. -/
noncomputable def tscLineHalfMatch (a b : Fin 24) : Bool → Matching Tile
  | false => lineMatching a true
  | true => lineMatching b false

/-- Honeycomb interaction along the embedded line `embed a b r` directly under the 2-color schedule
    `lineSchedule a b` (excluding `T4` in-cavity bounces). -/
def tscLineInteraction (f : Pair → Pair) (b : Tone) (a bFac : Fin 24) (r : Tile)
    (X : Config Tile) (t : Nat) (h : Bool) (v : Int) : Prop :=
  FiniteInteraction3434.Meets b (tscLineHalfMatch a bFac h)
    (tscLineHalfState f a bFac X t h) (embed a bFac r v) ∧
  (cellType f b = some .t4 →
    ¬ SpeciesLine.InCavity (X ∘ embed a bFac r) (staticOf f b) v ((SpeciesLine.lineMatching h).mate v))

private theorem tsc_lineInteraction_to_species (f : Pair → Pair) (b : Tone) (a bFac : Fin 24)
    (r : Tile) (hr : r.1.det = 1) (X : Config Tile) (t : Nat) (h : Bool) (v : Int)
    (hI : tscLineInteraction f b a bFac r X t h v) :
    SpeciesLine.Interaction f b (X ∘ embed a bFac r) t h v := by
  obtain ⟨⟨hm1, hm2, hm3⟩, hCav⟩ := hI
  have hRnd := thm_line_embedding_round a bFac r hr f t X
  have hHom0 : IsHom (embed a bFac r) (half 0) (lineMatching a true) := hRnd.1
  have hHom1 : IsHom (embed a bFac r) (half 1) (lineMatching bFac false) := hRnd.2.1
  have hIter : (round f (lineSchedule a bFac))^[t] X ∘ embed a bFac r =
      (round f SpeciesLine.brick)^[t] (X ∘ embed a bFac r) := by
    rw [hRnd.2.2, tsc_brick_eq_speciesBrick]
  refine ⟨?_, hCav⟩
  cases h with
  | false =>
    have hMate : (lineMatching a true).mate (embed a bFac r v) =
        embed a bFac r (SpeciesLine.brick0.mate v) := by
      rw [hHom0.1 v, tsc_half0_eq_brick0]
    have hVal1 : tscLineHalfState f a bFac X t false (embed a bFac r v) =
        SpeciesLine.lineState f (X ∘ embed a bFac r) t false v :=
      congrFun hIter v
    have hVal2 : tscLineHalfState f a bFac X t false ((tscLineHalfMatch a bFac false).mate (embed a bFac r v)) =
        SpeciesLine.lineState f (X ∘ embed a bFac r) t false (SpeciesLine.brick0.mate v) := by
      change tscLineHalfState f a bFac X t false ((lineMatching a true).mate (embed a bFac r v)) = _
      rw [hMate]
      exact congrFun hIter (SpeciesLine.brick0.mate v)
    rw [hVal1] at hm1 hm3
    rw [hVal2] at hm2 hm3
    exact ⟨hm1, hm2, hm3⟩
  | true =>
    have hStep : (lineMatching a true).step f ((round f (lineSchedule a bFac))^[t] X) ∘ embed a bFac r =
        (half 0).step f ((round f (lineSchedule a bFac))^[t] X ∘ embed a bFac r) :=
      thm_line_embedding_pullback (embed a bFac r) f [lineMatching a true] [half 0]
        (List.Forall₂.cons hHom0 List.Forall₂.nil) 1 ((round f (lineSchedule a bFac))^[t] X)
    rw [hIter, tsc_half0_eq_brick0] at hStep
    have hMate : (lineMatching bFac false).mate (embed a bFac r v) =
        embed a bFac r (SpeciesLine.brick1.mate v) := by
      rw [hHom1.1 v, tsc_half1_eq_brick1]
    have hVal1 : tscLineHalfState f a bFac X t true (embed a bFac r v) =
        SpeciesLine.lineState f (X ∘ embed a bFac r) t true v :=
      congrFun hStep v
    have hVal2 : tscLineHalfState f a bFac X t true ((tscLineHalfMatch a bFac true).mate (embed a bFac r v)) =
        SpeciesLine.lineState f (X ∘ embed a bFac r) t true (SpeciesLine.brick1.mate v) := by
      change tscLineHalfState f a bFac X t true ((lineMatching bFac false).mate (embed a bFac r v)) = _
      rw [hMate]
      exact congrFun hStep (SpeciesLine.brick1.mate v)
    rw [hVal1] at hm1 hm3
    rw [hVal2] at hm2 hm3
    exact ⟨hm1, hm2, hm3⟩

/-- **Headline Theorem 4 (`T4`/`T5`/Wire 2-Color Embedded-Line Pullback, Antipodal Parallel Lines & Depth-2 Composition):**
    **Schedule scope:** Items 1, 2, 3, and 5 govern the **2-color embedded line schedule (`lineSchedule a b`)** on
    `{3,4,3,4}`, while the **24-color generator schedule (`forwardOrder`)** remains open for `T4`, `T5`, and the 8
    one-sided-wire cells (only `T0`/`T1` eternal static meetings in item 4 use `forwardOrder`).
    1. **`T4` Mirror Bouncing on `{3,4,3,4}` under `lineSchedule a b`:** For any `(a, b)` and determinant-1 base `r`,
       the `T4` cavity configuration (`genTable 12 = swap.ABC.id`, mirrors at `0, 4`, mover at `2`) pulled onto
       `embed a b r` confines the mover inside `[0, 4]` and preserves both mirrors for ALL rounds `t : Nat`, while
       for all `T2, T3, T4, T5` species cells every honeycomb interaction `tscLineInteraction` directly under
       `round (prTable c.1) (lineSchedule a b)` (outside any `T4` cavity) satisfies `2 t + 2 ≤ w`;
    2. **`T5` Pushed Frozen Excitation (`thm_line_embedding_counter`) under `lineSchedule a b`:** For any non-adjacent
       `(a, b)`, `r.1.det = 1`, register position `c : Int`, and `n : Nat` movers, `4 n + 8` rounds of
       `round t5Rule (lineSchedule a b)` move the unique `-1` register to `embed a b r (c + n)` (`ADD`) or
       `embed a b r (c - n)` (`SUB`) while every off-line tile stays vacuum;
    3. **`T0`/`T1` Separation under 24-Color `forwardOrder`:** Bridges `thm_fi3434_static_cells` (eternal `T0`/`T1`
       meeting at color `0` of every round under `Coxeter3434.forwardOrder`);
    4. **All 8 One-Sided-Wire Reactive Cells under `lineSchedule a b`:** Pulled back along `embed a b r` via
       `thm_line_embedding_round`, every finite-support start on the line reaches free flight `round prSwap brick`;
    5. **Antipodal-Pair Parallel Disjoint-Line Family (completing `thm_line_embedding_many_lines`):**
       For ALL non-adjacent pairs `(a, b)` INCLUDING all 24 antipodal pairs (`dot4 a b = -2`), there exists an
       infinite family `rep : Nat → Tile` with `(rep i).1.det = 1` and `∀ i ≠ j, ¬ OnLine a b (rep i) (rep j)`;
    6. **Depth-2 Disjoint-Line Circuit Composition (`neg ∘ neg = id`) on `{3,4,3,4}`:**
       Stage 1 (`3` rounds of `genTable 9` under `lineSchedule 0 3` on line `tileOne`) computes `neg x` at
       `embed 0 3 tileOne 4`; Stage 2 **explicitly switches the pair rule from `genTable 9` to `fullSwap` on color `1`**
       (`(lineMatching 1 true).step fullSwap`) across the UNIQUE color-`1` bridge edge linking `tileOne` to the disjoint
       line `tscGate2Base` to load `neg x` onto input slot `3` of Gate 2; Stage 3 (`3` rounds of `genTable 9` under
       `lineSchedule 0 3` on `tscGate2Base`) outputs `x.dual.dual = x` at `embed 0 3 tscGate2Base 4`. -/
theorem thm_tsc_honeycomb_t4_t5_and_antipodal_lines :
    (∀ (a b : Fin 24) (r : Tile), r.1.det = 1 → ∀ (X : Config Tile),
      X ∘ embed a b r = tscT4CavityLine →
      ∀ t : Nat,
        (round (genTable 12) (lineSchedule a b))^[t] X (embed a b r 0) = .pos ∧
        (round (genTable 12) (lineSchedule a b))^[t] X (embed a b r 4) = .pos ∧
        ((round (genTable 12) (lineSchedule a b))^[t] X (embed a b r 2) = .neg ∨
         (round (genTable 12) (lineSchedule a b))^[t] X (embed a b r 1) = .neg ∨
         (round (genTable 12) (lineSchedule a b))^[t] X (embed a b r 3) = .neg)) ∧
    (∀ c ∈ cells, ∀ T : CellType, cellType (prTable c.1) c.2 = some T → T ≠ .t0 → T ≠ .t1 →
      ∀ (a b : Fin 24) (r : Tile), r.1.det = 1 → ∀ (X : Config Tile) (lo w : Int),
        SpeciesLine.InWindow c.2 (X ∘ embed a b r) lo w →
        ∀ (t : Nat) (h : Bool) (v : Int),
          tscLineInteraction (prTable c.1) c.2 a b r X t h v →
          2 * (t : Int) + 2 ≤ w) ∧
    (∀ (a b : Fin 24), a ≠ b → dot4 (d4RootOf a) (d4RootOf b) ≠ 1 →
      ∀ (r : Tile), r.1.det = 1 → ∀ (c : Int) (n : Nat),
        (∀ z : Tile,
          ((round t5Rule (lineSchedule a b))^[4 * n + 8] (counterStart a b r c n true) z = .neg ↔
            z = embed a b r (c + n)) ∧
          ((round t5Rule (lineSchedule a b))^[4 * n + 8] (counterStart a b r c n false) z = .neg ↔
            z = embed a b r (c - n))) ∧
        (∀ (side : Bool) (z : Tile), ¬ OnLine a b r z →
          (round t5Rule (lineSchedule a b))^[4 * n + 8] (counterStart a b r c n side) z = .zero)) ∧
    (∀ c ∈ cells, (cellType (prTable c.1) c.2 = some .t0 ∨ cellType (prTable c.1) c.2 = some .t1) →
      ∀ x : Config Tile, x tileOne = (excitations c.2).1 → x (neighbor 0 tileOne) = (excitations c.2).2 →
        (∀ v, v ≠ tileOne → v ≠ neighbor 0 tileOne → x v = c.2) →
        ∀ t : Nat, (t, (0 : Fin 24), tileOne) ∈ FiniteInteraction3434.interactions (prTable c.1) c.2 Coxeter3434.forwardOrder x) ∧
    (∀ c ∈ cells, (wireSide (prTable c.1) c.2).isSome = true →
      ∀ (a b : Fin 24) (r : Tile), r.1.det = 1 → ∀ (X : Config Tile),
        {v | (X ∘ embed a b r) v ≠ c.2}.Finite →
        ∃ N : Nat, ∀ n, N ≤ n →
          (round (prTable c.1) (lineSchedule a b))^[n + 1] X ∘ embed a b r =
            round prSwap brick ((round (prTable c.1) (lineSchedule a b))^[n] X ∘ embed a b r)) ∧
    (∀ a b : Fin 24, a ≠ b → dot4 (d4RootOf a) (d4RootOf b) ≠ 1 →
      ∃ rep : Nat → Tile, (∀ i, (rep i).1.det = 1) ∧ ∀ i j, i ≠ j → ¬ OnLine a b (rep i) (rep j)) ∧
    (tscGate2Base.1.det = 1 ∧
     ¬ OnLine ⟨0, by decide⟩ ⟨3, by decide⟩ tileOne tscGate2Base ∧
     (∀ v : Int, v ≠ 3 → ¬ OnLine ⟨0, by decide⟩ ⟨3, by decide⟩ tileOne
       (neighbor ⟨1, by decide⟩ (embed ⟨0, by decide⟩ ⟨3, by decide⟩ tscGate2Base v))) ∧
     (tscNegLayout.rule = 9 ∧ tscNegLayout.readRound = 3 ∧ tscNegLayout.readPos = 4) ∧
     ∀ x : Tone,
       let f := genTable tscNegLayout.rule
       let S := lineSchedule ⟨0, by decide⟩ ⟨3, by decide⟩
       ∀ X0 : Config Tile,
         X0 ∘ embed ⟨0, by decide⟩ ⟨3, by decide⟩ tileOne = tscNegLayout.config x .pos →
         (∀ v : Int, v ≠ 3 →
           (round f S)^[tscNegLayout.readRound] X0 (neighbor ⟨1, by decide⟩ (embed ⟨0, by decide⟩ ⟨3, by decide⟩ tscGate2Base v)) =
             tscNegLayout.config .pos .pos v) →
         (round f S)^[tscNegLayout.readRound] ((lineMatching ⟨1, by decide⟩ true).step fullSwap ((round f S)^[tscNegLayout.readRound] X0))
           (embed ⟨0, by decide⟩ ⟨3, by decide⟩ tscGate2Base tscNegLayout.readPos) = x) := by
  refine ⟨?_, ?_, ?_, FiniteInteraction3434.thm_fi3434_static_cells, ?_, ?_, ?_⟩
  · intro a b r hr X hX t
    have hR := (thm_line_embedding_round a b r hr (genTable 12) t X).2.2
    rw [hX, tsc_brick_eq_speciesBrick] at hR
    have h0 := congrFun hR 0
    have h4 := congrFun hR 4
    have h2 := congrFun hR 2
    have h1 := congrFun hR 1
    have h3 := congrFun hR 3
    have hC := tsc_t4_cell_and_cavity.2.2 t
    simp only [Function.comp_apply] at h0 h4 h2 h1 h3
    rw [h0, h4, h2, h1, h3]
    exact hC
  · intro c hc T hT h0 h1 a b r hr X lo w hWin t h v hInt
    have hSp := tsc_lineInteraction_to_species (prTable c.1) c.2 a b r hr X t h v hInt
    exact (SpeciesLine.thm_fis_species_cells c hc T hT h0 h1 (X ∘ embed a b r) lo w hWin t h v hSp).2.1
  · intro a b hab hd r hr c n
    have hCnt := thm_line_embedding_counter a b hab hd r hr c n
    exact ⟨fun z => ⟨(hCnt.1 z).1, (hCnt.2.1 z).1⟩, hCnt.2.2⟩
  · intro c hc hW a b r hr X hFin
    obtain ⟨_, _, hLine⟩ := WireLine.thm_fiw_wire_cells c hc hW
    obtain ⟨_, N, hN⟩ := hLine (X ∘ embed a b r) hFin
    refine ⟨N, fun n hn => ?_⟩
    have h1 := (thm_line_embedding_round a b r hr (prTable c.1) (n + 1) X).2.2
    have h2 := (thm_line_embedding_round a b r hr (prTable c.1) n X).2.2
    rw [h1, h2, Function.iterate_succ_apply', tsc_brick_eq_wireBrick]
    exact hN n hn
  · intro a b hab hd
    by_cases hopp : dot4 (d4RootOf a) (d4RootOf b) = -2
    · exact tsc_antipodal_many_lines a b hopp
    · exact thm_line_embedding_many_lines a b hab hd hopp
  · refine ⟨tsc_gate2Base_det, tsc_gate2_disjoint_and_unique_bridge.1, tsc_gate2_disjoint_and_unique_bridge.2,
            ⟨rfl, rfl, rfl⟩, ?_⟩
    intro x f S X0 hLine1 hScaf
    have hOut1 : (round f S)^[tscNegLayout.readRound] X0 (embed ⟨0, by decide⟩ ⟨3, by decide⟩ tileOne 4) = x.dual :=
      (tsc_read_transfer ⟨0, by decide⟩ ⟨3, by decide⟩ tileOne Matrix.det_one tscNegLayout x .pos X0 hLine1).trans
        (tsc_negLayout_ok x)
    -- Step 2: Explicitly switch pair rule to `fullSwap` along color `1` to route `x.dual` into slot `3` of `tscGate2Base`
    have hPull2 : ((lineMatching ⟨1, by decide⟩ true).step fullSwap ((round f S)^[tscNegLayout.readRound] X0)) ∘
        embed ⟨0, by decide⟩ ⟨3, by decide⟩ tscGate2Base = tscNegLayout.config x.dual .pos := by
      funext v
      simp only [Function.comp_apply, tsc_fullSwap_step, tsc_lineMatching_mate]
      by_cases hv : v = 3
      · subst hv
        rw [tsc_gate2_bridge_at3, hOut1, tsc_negLayout_at3]
      · rw [hScaf v hv, tsc_negLayout_in3 x.dual v hv]
    -- Step 3: Gate 2 on disjoint line `tscGate2Base` computes `neg (neg x) = x` at `embed 0 3 tscGate2Base 4`
    have hDual : x.dual.dual = x := by cases x <;> rfl
    exact (tsc_read_transfer ⟨0, by decide⟩ ⟨3, by decide⟩ tscGate2Base tsc_gate2Base_det tscNegLayout x.dual .pos
      ((lineMatching ⟨1, by decide⟩ true).step fullSwap ((round f S)^[tscNegLayout.readRound] X0)) hPull2).trans
      ((tsc_negLayout_ok x.dual).trans hDual)

end HoneycombFollowups


/-! ============================================================================================
    SECTION 5: Structural Closures for Resolved 227-Model Table Rows (`#25`, `#152/#171`, `#225`)
    ============================================================================================ -/

section OpenModelsClosure

/-- Reflexive-transitive closure of an abstract rewriting relation `R`. -/
inductive Star {α : Type} (R : α → α → Prop) : α → α → Prop where
  | refl (a : α) : Star R a a
  | step {a b c : α} : R a b → Star R b c → Star R a c

/-- Joinability, Diamond property, Confluence, and Normal Form for an ARS. -/
def Joinable {α : Type} (R : α → α → Prop) (b c : α) : Prop :=
  ∃ d, Star R b d ∧ Star R c d

def Diamond {α : Type} (R : α → α → Prop) : Prop :=
  ∀ a b c, R a b → R a c → ∃ d, R b d ∧ R c d

def Confluent {α : Type} (R : α → α → Prop) : Prop :=
  ∀ a b c, Star R a b → Star R a c → Joinable R b c

def NormalForm {α : Type} (R : α → α → Prop) (a : α) : Prop :=
  ∀ b, ¬ R a b

private theorem star_trans {α : Type} {R : α → α → Prop} {a b c : α}
    (h1 : Star R a b) (h2 : Star R b c) : Star R a c := by
  induction h1 with
  | refl _ => exact h2
  | step hab _ ih => exact Star.step hab (ih h2)

private theorem diamond_strip {α : Type} {R : α → α → Prop} (hD : Diamond R)
    {a b c : α} (hab : R a b) (hac : Star R a c) :
    ∃ d, Star R b d ∧ (c = d ∨ R c d) := by
  induction hac generalizing b with
  | refl _ => exact ⟨b, Star.refl b, Or.inr hab⟩
  | step ha1 _ ih =>
    obtain ⟨e, hbe, h1e⟩ := hD _ _ _ hab ha1
    obtain ⟨d, hed, hcd⟩ := ih h1e
    exact ⟨d, Star.step hbe hed, hcd⟩

private theorem diamond_implies_confluent {α : Type} {R : α → α → Prop} (hD : Diamond R) :
    Confluent R := by
  intro a b c hab hac
  induction hab generalizing c with
  | refl _ => exact ⟨c, hac, Star.refl c⟩
  | step ha1 _ ih =>
    obtain ⟨e, h1e, hce⟩ := diamond_strip hD ha1 hac
    obtain ⟨d, hbd, hed⟩ := ih _ h1e
    refine ⟨d, hbd, ?_⟩
    rcases hce with rfl | hce
    · exact hed
    · exact Star.step hce hed

private theorem confluent_unique_nf {α : Type} {R : α → α → Prop} (hC : Confluent R)
    {a b c : α} (hab : Star R a b) (hac : Star R a c) (hnb : NormalForm R b) (hnc : NormalForm R c) :
    b = c := by
  obtain ⟨d, hbd, hcd⟩ := hC a b c hab hac
  have hEq : ∀ x y, Star R x y → NormalForm R x → x = y := by
    intro x y hxy hnx
    cases hxy with
    | refl _ => rfl
    | step hstep _ => exact absurd hstep (hnx _)
  exact (hEq b d hbd hnb).trans (hEq c d hcd hnc).symm

/-- Concrete terminating confluent ARS on `{3,4,3,4}` charge-pair multisets `(nPos, nNeg) : Nat × Nat`:
    each step annihilates one opposite-tone `(+1, -1)` pair `(p + 1, m + 1) → (p, m)`. -/
def toneCancelStep (x y : Nat × Nat) : Prop :=
  x.1 = y.1 + 1 ∧ x.2 = y.2 + 1

private theorem det_confluent {α : Type} {R : α → α → Prop}
    (hDet : ∀ a b c, R a b → R a c → b = c) : Confluent R := by
  intro a b c hab hac
  induction hab generalizing c with
  | refl _ => exact ⟨c, hac, Star.refl c⟩
  | step ha1 _ ih =>
    cases hac with
    | refl _ => exact ⟨_, Star.refl _, Star.step ha1 ‹_›⟩
    | step ha2 h2c =>
      have hEq := hDet _ _ _ ha1 ha2
      subst hEq
      exact ih _ h2c

private theorem toneCancel_confluent : Confluent toneCancelStep :=
  det_confluent fun _ _ _ ⟨hb1, hb2⟩ ⟨hc1, hc2⟩ => Prod.ext (by omega) (by omega)

/-- Concrete involutive `S_3` adjacent transpositions acting on `Fin 3` strand orderings.
    Note: `braidGen1` and `braidGen2` satisfy `σ_i^2 = id` (`S_3` quotient of `B_3`), distinct
    from the non-involutive infinite-order Artin braid generators `braidMatA, braidMatB ∈ SL(2, ℤ)`
    defined below. -/
def braidGen1 (x : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 := (x.2.1, x.1, x.2.2)
def braidGen2 (x : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 := (x.1, x.2.2, x.2.1)

/-- Explicit `2 × 2` `SL(2, ℤ)` Artin braid group `B_3` representation (`A = [[1,1],[0,1]]`,
    `B = [[1,0],[-1,1]]`), verifying `A B A = B A B`, non-commutation `A B ≠ B A`,
    non-involutivity `A^2 ≠ I, B^2 ≠ I`, and exact invertibility in `SL(2, ℤ)`. -/
def braidMatA : Matrix (Fin 2) (Fin 2) ℤ :=
  Matrix.of fun i j => if i = j then 1 else if i = 0 ∧ j = 1 then 1 else 0

def braidMatB : Matrix (Fin 2) (Fin 2) ℤ :=
  Matrix.of fun i j => if i = j then 1 else if i = 1 ∧ j = 0 then -1 else 0

def braidMatAInv : Matrix (Fin 2) (Fin 2) ℤ :=
  Matrix.of fun i j => if i = j then 1 else if i = 0 ∧ j = 1 then -1 else 0

def braidMatBInv : Matrix (Fin 2) (Fin 2) ℤ :=
  Matrix.of fun i j => if i = j then 1 else if i = 1 ∧ j = 0 then 1 else 0

private theorem fin2_forall {P : Fin 2 → Fin 2 → Prop}
    (h00 : P 0 0) (h01 : P 0 1) (h10 : P 1 0) (h11 : P 1 1) (i j : Fin 2) : P i j := by
  match i, j with
  | ⟨0, _⟩, ⟨0, _⟩ => exact h00
  | ⟨0, _⟩, ⟨1, _⟩ => exact h01
  | ⟨1, _⟩, ⟨0, _⟩ => exact h10
  | ⟨1, _⟩, ⟨1, _⟩ => exact h11
  | ⟨_ + 2, h⟩, _ => exact absurd h (by omega)
  | _, ⟨_ + 2, h⟩ => exact absurd h (by omega)

private theorem tsc_braidMat_laws :
    braidMatA * braidMatB * braidMatA = braidMatB * braidMatA * braidMatB ∧
    braidMatA * braidMatB ≠ braidMatB * braidMatA ∧
    braidMatA * braidMatA ≠ 1 ∧
    braidMatB * braidMatB ≠ 1 ∧
    braidMatA * braidMatAInv = 1 ∧ braidMatAInv * braidMatA = 1 ∧
    braidMatB * braidMatBInv = 1 ∧ braidMatBInv * braidMatB = 1 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
    · simp only [Matrix.mul_apply, Fin.sum_univ_two, braidMatA, braidMatB, Matrix.of_apply]; decide
  · intro h
    have hL : (braidMatA * braidMatB) 0 0 = 0 := by
      simp only [Matrix.mul_apply, Fin.sum_univ_two, braidMatA, braidMatB, Matrix.of_apply]; decide
    have hR : (braidMatB * braidMatA) 0 0 = 1 := by
      simp only [Matrix.mul_apply, Fin.sum_univ_two, braidMatA, braidMatB, Matrix.of_apply]; decide
    have hEq : (braidMatA * braidMatB) 0 0 = (braidMatB * braidMatA) 0 0 :=
      congrArg (fun M => M 0 0) h
    rw [hL, hR] at hEq
    omega
  · intro h
    have hL : (braidMatA * braidMatA) 0 1 = 2 := by
      simp only [Matrix.mul_apply, Fin.sum_univ_two, braidMatA, Matrix.of_apply]; decide
    have hR : (1 : Matrix (Fin 2) (Fin 2) ℤ) 0 1 = 0 := by
      simp only [Matrix.one_apply]; decide
    have hEq : (braidMatA * braidMatA) 0 1 = (1 : Matrix (Fin 2) (Fin 2) ℤ) 0 1 :=
      congrArg (fun M => M 0 1) h
    rw [hL, hR] at hEq
    omega
  · intro h
    have hL : (braidMatB * braidMatB) 1 0 = -2 := by
      simp only [Matrix.mul_apply, Fin.sum_univ_two, braidMatB, Matrix.of_apply]; decide
    have hR : (1 : Matrix (Fin 2) (Fin 2) ℤ) 1 0 = 0 := by
      simp only [Matrix.one_apply]; decide
    have hEq : (braidMatB * braidMatB) 1 0 = (1 : Matrix (Fin 2) (Fin 2) ℤ) 1 0 :=
      congrArg (fun M => M 1 0) h
    rw [hL, hR] at hEq
    omega
  · ext i j
    fin_cases i <;> fin_cases j <;>
    · simp only [Matrix.mul_apply, Fin.sum_univ_two, braidMatA, braidMatAInv, Matrix.of_apply, Matrix.one_apply]; decide
  · ext i j
    fin_cases i <;> fin_cases j <;>
    · simp only [Matrix.mul_apply, Fin.sum_univ_two, braidMatA, braidMatAInv, Matrix.of_apply, Matrix.one_apply]; decide
  · ext i j
    fin_cases i <;> fin_cases j <;>
    · simp only [Matrix.mul_apply, Fin.sum_univ_two, braidMatB, braidMatBInv, Matrix.of_apply, Matrix.one_apply]; decide
  · ext i j
    fin_cases i <;> fin_cases j <;>
    · simp only [Matrix.mul_apply, Fin.sum_univ_two, braidMatB, braidMatBInv, Matrix.of_apply, Matrix.one_apply]; decide

/-- Abelianization collapse (`B_3^{ab} ≅ ℤ`): ANY 1D invertible representation `ρ : Fin 2 → R`
    into a commutative ring satisfying the Artin braid relation `ρ 0 * ρ 1 * ρ 0 = ρ 1 * ρ 0 * ρ 1`
    must collapse to identical scalars `ρ 0 = ρ 1`, proving non-Abelian braiding requires matrix
    dimension `≥ 2`. -/
private theorem braid3_1d_rep_collapse {R : Type} [CommRing R] (ρ : Fin 2 → R)
    (h0 : IsUnit (ρ 0)) (h1 : IsUnit (ρ 1))
    (hArtin : ρ 0 * ρ 1 * ρ 0 = ρ 1 * ρ 0 * ρ 1) : ρ 0 = ρ 1 := by
  have hProd : ρ 0 * (ρ 1 * ρ 0) = ρ 0 * (ρ 1 * ρ 1) := by
    calc ρ 0 * (ρ 1 * ρ 0) = ρ 0 * ρ 1 * ρ 0 := by ring
      _ = ρ 1 * ρ 0 * ρ 1 := hArtin
      _ = ρ 0 * (ρ 1 * ρ 1) := by ring
  exact h1.mul_left_cancel (h0.mul_left_cancel hProd)

/-- Graph neighborhood reachability within `r` hops on any degree-`d` graph `(V, nbrs)`. -/
def WithinDist {V : Type} {d : Nat} (nbrs : V → Fin d → V) : Nat → V → V → Prop
  | 0, u, v => u = v
  | r + 1, u, v => WithinDist nbrs r u v ∨ ∃ k : Fin d, WithinDist nbrs r (nbrs u k) v

/-- Concrete finite list enumerating the causal `T`-ball around `u` on a degree-`d` graph. -/
def causalBallList {V : Type} {d : Nat} (nbrs : V → Fin d → V) : Nat → V → List V
  | 0, u => [u]
  | r + 1, u => causalBallList nbrs r u ++ ((List.finRange d).flatMap fun k => causalBallList nbrs r (nbrs u k))

private theorem causalBallList_covers {V : Type} {d : Nat} (nbrs : V → Fin d → V)
    (T : Nat) (u v : V) (h : WithinDist nbrs T u v) : v ∈ causalBallList nbrs T u := by
  induction T generalizing u with
  | zero =>
    unfold WithinDist at h; subst h; simp [causalBallList]
  | succ r ih =>
    unfold causalBallList
    rcases h with h0 | ⟨k, hk⟩
    · exact List.mem_append_left _ (ih u h0)
    · exact List.mem_append_right _ (List.mem_flatMap.mpr ⟨k, List.mem_finRange k, ih (nbrs u k) hk⟩)

private theorem flatMap_length_le {α β : Type} (l : List α) (f : α → List β) (B : Nat)
    (hB : ∀ x ∈ l, (f x).length ≤ B) : (l.flatMap f).length ≤ l.length * B := by
  induction l with
  | nil => simp
  | cons a as ih =>
    simp only [List.flatMap_cons, List.length_append, List.length_cons, Nat.add_mul, Nat.one_mul]
    have h1 := hB a List.mem_cons_self
    have h2 := ih (fun x hx => hB x (List.mem_cons_of_mem a hx))
    omega

private theorem causalBallList_length_le {V : Type} {d : Nat} (nbrs : V → Fin d → V) (T : Nat) (u : V) :
    (causalBallList nbrs T u).length ≤ (d + 1) ^ T := by
  induction T generalizing u with
  | zero => simp [causalBallList]
  | succ r ih =>
    unfold causalBallList
    rw [List.length_append]
    have hF := flatMap_length_le (List.finRange d) (fun k => causalBallList nbrs r (nbrs u k))
      ((d + 1) ^ r) (fun k _ => ih (nbrs u k))
    rw [List.length_finRange] at hF
    have hU := ih u
    have hPow : (d + 1) ^ (r + 1) = (d + 1) ^ r + d * (d + 1) ^ r := by
      rw [Nat.pow_succ]; ring
    omega

private theorem local_qca_causal_cone {V α : Type} {d : Nat} (nbrs : V → Fin d → V)
    (localRule : α → (Fin d → α) → α) :
    let Φ : (V → α) → (V → α) := fun x u => localRule (x u) (fun k => x (nbrs u k))
    ∀ (T : Nat) (x y : V → α) (u : V),
      (∀ v, WithinDist nbrs T u v → x v = y v) →
      tscIter Φ T x u = tscIter Φ T y u := by
  intro Φ T
  induction T with
  | zero =>
    intro x y u h; exact h u rfl
  | succ r ih =>
    intro x y u h
    have hStep : ∀ (z : V → α), tscIter Φ (r + 1) z u =
        Φ (tscIter Φ r z) u := by
      intro z
      have hComm : ∀ m (w : V → α), tscIter Φ (m + 1) w =
          Φ (tscIter Φ m w) := by
        intro m; induction m with
        | zero => intro w; rfl
        | succ m' ihm => intro w; exact ihm (Φ w)
      exact congrFun (hComm r z) u
    rw [hStep x, hStep y]
    dsimp only [Φ]
    have hCenter : tscIter Φ r x u = tscIter Φ r y u :=
      ih x y u (fun v hv => h v (Or.inl hv))
    have hNbrs : (fun k : Fin d => tscIter Φ r x (nbrs u k)) =
        (fun k : Fin d => tscIter Φ r y (nbrs u k)) := by
      funext k
      exact ih x y (nbrs u k) (fun v hv => h v (Or.inr ⟨k, hv⟩))
    rw [hCenter, hNbrs]

/-- **Headline Theorem 5 (Structural Closures Grounding Resolved 227-Model Table Rows `#25`, `#152/#171`, `#225`):**
    1. **Abstract Rewriting Confluence (`#25`):** `Diamond R → Confluent R`, `Confluent R` guarantees unique
       normal forms, and the `{3,4,3,4}` opposite-tone cancellation ARS `toneCancelStep` is confluent;
    2. **Yang-Baxter, `S_3` vs `B_3` Representations & 1D Abelianization Collapse (`#152`, `#171`):**
       - One-tone Yang-Baxter identity (`Vibe.LineScattering.thm_line_yang_baxter_one_tone`);
       - Explicit separation of involutive `S_3` transpositions (`braidGen1, braidGen2`, `σ_i^2 = id`) from
         a genuine non-involutive, non-commuting `2 × 2` `SL(2, ℤ)` Artin `B_3` representation
         (`braidMatA * braidMatB * braidMatA = braidMatB * braidMatA * braidMatB`, `A B ≠ B A`,
         `A^2 ≠ 1`, `B^2 ≠ 1`, exact inverses);
       - Exact Abelianization collapse (`B_3^{ab} ≅ ℤ`): ANY 1D invertible representation `ρ : Fin 2 → R`
         into a commutative ring satisfying `ρ 0 * ρ 1 * ρ 0 = ρ 1 * ρ 0 * ρ 1` forces `ρ 0 = ρ 1`,
         proving non-Abelian braiding requires matrix dimension `≥ 2` (and hence circuit-level encoding);
    3. **Finite-Speed Causal-Cone Horizon Bound (`#225 super_recursive_algorithms` -> `excluded`):**
       - On ANY degree-`d` graph under ANY radius-1 local rule `Φ`, the state at `(u, T)` depends solely on
         initial sites inside the finite causal ball `causalBallList nbrs T u` of cardinality `≤ (d + 1)^T`
         (on `{3,4,3,4}` with `d = 24`, at most `25^T` initial tiles);
       - Direct quantum Fock bridge to `thm_fock_lieb_robinson_light_cone` (`∀ t, QuantumInBall (R₀ + t)`),
         certifying that no finite-beat evolution reads an infinite oracle or completes transfinite steps. -/
theorem thm_tsc_open_models_structural_closure :
    ((∀ {α : Type} (R : α → α → Prop), Diamond R → Confluent R) ∧
     (∀ {α : Type} (R : α → α → Prop), Confluent R →
       ∀ a b c, Star R a b → Star R a c → NormalForm R b → NormalForm R c → b = c) ∧
     Confluent toneCancelStep) ∧
    ((∀ {α β : Type} [CommRing α] (i x y : α) (f : β × β × β → α) (w : β × β × β),
        Vibe.LineScattering.firstOrder (fun _ => true) i x y f w =
          Vibe.LineScattering.secondOrder (fun _ => true) i x y f w) ∧
     (∀ w : Fin 3 × Fin 3 × Fin 3,
        braidGen1 (braidGen2 (braidGen1 w)) = braidGen2 (braidGen1 (braidGen2 w)) ∧
        braidGen1 (braidGen1 w) = w ∧ braidGen2 (braidGen2 w) = w) ∧
     (braidMatA * braidMatB * braidMatA = braidMatB * braidMatA * braidMatB ∧
      braidMatA * braidMatB ≠ braidMatB * braidMatA ∧
      braidMatA * braidMatA ≠ 1 ∧ braidMatB * braidMatB ≠ 1 ∧
      braidMatA * braidMatAInv = 1 ∧ braidMatAInv * braidMatA = 1 ∧
      braidMatB * braidMatBInv = 1 ∧ braidMatBInv * braidMatB = 1) ∧
     (∀ {R : Type} [CommRing R] (ρ : Fin 2 → R),
        IsUnit (ρ 0) → IsUnit (ρ 1) → ρ 0 * ρ 1 * ρ 0 = ρ 1 * ρ 0 * ρ 1 → ρ 0 = ρ 1)) ∧
    ((∀ {V α : Type} {d : Nat} (nbrs : V → Fin d → V) (localRule : α → (Fin d → α) → α)
        (T : Nat) (x y : V → α) (u : V),
        (∀ v ∈ causalBallList nbrs T u, x v = y v) →
        tscIter (fun cfg w => localRule (cfg w) (fun k => cfg (nbrs w k))) T x u =
          tscIter (fun cfg w => localRule (cfg w) (fun k => cfg (nbrs w k))) T y u) ∧
     (∀ {V : Type} {d : Nat} (nbrs : V → Fin d → V) (T : Nat) (u : V),
        (causalBallList nbrs T u).length ≤ (d + 1) ^ T) ∧
     (∀ (T : Nat) (u : Mat5), (causalBallList Vibe.Trackless.coxeterStep T u).length ≤ 25 ^ T) ∧
     (∀ (χ : ChiralInvariant) (R₀ : Nat) (ψ : FockVec NinthLoc6 HoneycombConfig),
        QuantumInBall R₀ ψ → ∀ t : Nat, QuantumInBall (R₀ + t) (Vibe.iter (fockBeat χ) t ψ))) := by
  refine ⟨⟨fun _ hD => diamond_implies_confluent hD, fun _ hC _ _ _ h1 h2 hb hc => confluent_unique_nf hC h1 h2 hb hc,
           toneCancel_confluent⟩,
          ⟨fun i x y f w => Vibe.LineScattering.thm_line_yang_baxter_one_tone i x y f w,
           by decide, tsc_braidMat_laws, fun ρ h0 h1 hA => braid3_1d_rep_collapse ρ h0 h1 hA⟩,
          ⟨fun nbrs localRule T x y u hEq =>
             local_qca_causal_cone nbrs localRule T x y u (fun v hv => hEq v (causalBallList_covers nbrs T u v hv)),
           fun nbrs T u => causalBallList_length_le nbrs T u,
           fun T u => causalBallList_length_le Vibe.Trackless.coxeterStep T u,
           fun χ R₀ ψ h0 => thm_fock_lieb_robinson_light_cone χ R₀ ψ h0⟩⟩

end OpenModelsClosure


/-! ============================================================================================
    SECTION 6: Bare-`U` `Q3c` Spectator Attenuation `16^{-d}` & `Q4` Code / DFS / Clifford Bridge
    ============================================================================================ -/

section BareUQ3cQ4

/-- Rational `c0 / 6^exp` coordinate of a raw localization element `NinthRaw6`.
    On rational elements of `ℤ[ζ_9][1/6]` (including the bare-`U` dephased coin weights
    `QuantumBoundary.quarter`, `QuantumBoundary.threeQuarters`, and all their powers), this
    extracts the exact rational probability in `ℚ`. -/
def tscNinthRaw6Rat (x : NinthRaw6) : ℚ := (x.num.c0 : ℚ) / (pow6 x.exp : ℚ)

private theorem tsc_pow6_pos (n : Nat) : (0 : Int) < pow6 n := by
  induction n with
  | zero => decide
  | succ k ih => unfold pow6; omega

private theorem tsc_ninthRaw6Rat_resp (x y : NinthRaw6) (h : NinthRaw6.equiv x y) :
    tscNinthRaw6Rat x = tscNinthRaw6Rat y := by
  unfold NinthRaw6.equiv Ninth.scale at h
  have hc0 : pow6 y.exp * x.num.c0 = pow6 x.exp * y.num.c0 := congrArg Ninth.c0 h
  have hx : (pow6 x.exp : ℚ) ≠ 0 := by exact_mod_cast (ne_of_gt (tsc_pow6_pos x.exp))
  have hy : (pow6 y.exp : ℚ) ≠ 0 := by exact_mod_cast (ne_of_gt (tsc_pow6_pos y.exp))
  have hq : (pow6 y.exp : ℚ) * (x.num.c0 : ℚ) = (pow6 x.exp : ℚ) * (y.num.c0 : ℚ) := by
    exact_mod_cast hc0
  unfold tscNinthRaw6Rat
  rw [div_eq_div_iff hx hy, mul_comm (x.num.c0 : ℚ), mul_comm (y.num.c0 : ℚ)]
  exact hq

/-- Well-defined quotient lift of the rational real-part coordinate `NinthLoc6 → ℚ`. -/
def tscNinthLoc6Rat : NinthLoc6 → ℚ :=
  Quot.lift tscNinthRaw6Rat tsc_ninthRaw6Rat_resp

/-- Exact dephased forward-keep weight `|fullCoinDiag|²` of a bare-`U` lone-vibe step in `ℤ[ζ_9][1/6]`. -/
def tscBareULoneKeepWeight : NinthLoc6 :=
  NinthLoc6.mul (NinthLoc6.conj NinthLoc6.fullCoinDiag) NinthLoc6.fullCoinDiag

/-- Exact dephased turn-back weight `|fullCoinOff|²` of a bare-`U` lone-vibe step in `ℤ[ζ_9][1/6]`. -/
def tscBareULoneFlipWeight : NinthLoc6 :=
  NinthLoc6.mul (NinthLoc6.conj NinthLoc6.fullCoinOff) NinthLoc6.fullCoinOff

private theorem tsc_ninth_mul_ofInt (a b : Int) :
    Ninth.mul (Ninth.ofInt a) (Ninth.ofInt b) = Ninth.ofInt (a * b) := by
  ext <;> dsimp [Ninth.mul, Ninth.ofInt] <;> ring

private theorem tsc_quarter_pow (k : Nat) :
    QuantumBoundary.quarter ^ k = NinthLoc6.mk (Ninth.ofInt ((9 : Int) ^ k)) (2 * k) := by
  induction k with
  | zero => rfl
  | succ k ih =>
    rw [pow_succ, ih]
    change NinthLoc6.mk (Ninth.mul (Ninth.ofInt ((9 : Int) ^ k)) (Ninth.ofInt 9)) (2 * k + 2) =
      NinthLoc6.mk (Ninth.ofInt ((9 : Int) ^ (k + 1))) (2 * (k + 1))
    have hExp : 2 * k + 2 = 2 * (k + 1) := by omega
    rw [tsc_ninth_mul_ofInt, ← pow_succ, hExp]

private theorem tsc_pow6_two_mul (k : Nat) : pow6 (2 * k) = (36 : Int) ^ k := by
  induction k with
  | zero => rfl
  | succ k ih =>
    have hExp : 2 * (k + 1) = (2 * k + 1) + 1 := by omega
    rw [hExp]
    simp only [pow6, ih, pow_succ]
    ring

private theorem tsc_bareU_keep_pow_rat (k : Nat) :
    tscNinthLoc6Rat (tscBareULoneKeepWeight ^ k) = ((1 : ℚ) / 4) ^ k := by
  have hEq : tscBareULoneKeepWeight = QuantumBoundary.quarter :=
    QuantumBoundary.thm_q_dephased_line_coin.2.2.1
  rw [hEq, tsc_quarter_pow]
  change ((((9 : Int) ^ k : Int) : ℚ) / (pow6 (2 * k) : ℚ)) = ((1 : ℚ) / 4) ^ k
  rw [tsc_pow6_two_mul]
  push_cast
  rw [← div_pow]
  have h936 : (9 : ℚ) / 36 = 1 / 4 := by norm_num
  rw [h936]

private theorem tsc_bareU_keep_rat :
    tscNinthLoc6Rat tscBareULoneKeepWeight = 1 / 4 := by
  have h1 := tsc_bareU_keep_pow_rat 1
  simpa using h1

private theorem tsc_bareU_flip_rat :
    tscNinthLoc6Rat tscBareULoneFlipWeight = 3 / 4 := by
  have hEq : tscBareULoneFlipWeight = QuantumBoundary.threeQuarters :=
    QuantumBoundary.thm_q_dephased_line_coin.2.2.2.1
  rw [hEq]
  change ((27 : Int) : ℚ) / (pow6 2 : ℚ) = 3 / 4
  norm_num [pow6]

/-- Exact geometric spectator-gate attenuation weight `w(d) = 16^{-d}` across `d` hops (`Q3c`),
    formally bridged to `tscNinthLoc6Rat (tscBareULoneKeepWeight ^ (2 * d))`. -/
def spectatorWeight (d : Nat) : ℚ := (1 : ℚ) / (16 ^ d)

private theorem tsc_spectatorWeight_laws (d : Nat) :
    0 < spectatorWeight d ∧
    spectatorWeight d ≤ 1 ∧
    spectatorWeight (d + 1) = spectatorWeight d / 16 ∧
    spectatorWeight (d + 1) < spectatorWeight d ∧
    spectatorWeight d = tscNinthLoc6Rat (tscBareULoneKeepWeight ^ (2 * d)) := by
  unfold spectatorWeight
  have hPos : (0 : ℚ) < (16 : ℚ) ^ d := by positivity
  have hGe1 : (1 : ℚ) ≤ (16 : ℚ) ^ d := one_le_pow₀ (by norm_num)
  have hStep : (1 : ℚ) / (16 : ℚ) ^ (d + 1) = ((1 : ℚ) / (16 : ℚ) ^ d) / 16 := by
    rw [pow_succ]; field_simp
  have hLt : (1 : ℚ) / (16 : ℚ) ^ (d + 1) < (1 : ℚ) / (16 : ℚ) ^ d := by
    rw [hStep]; linarith [div_pos (by norm_num : (0 : ℚ) < 1) hPos]
  have hQuarter : (1 : ℚ) / (16 : ℚ) ^ d = ((1 : ℚ) / 4) ^ (2 * d) := by
    rw [pow_mul, one_div_pow]
    have h16 : ((4 : ℚ) ^ 2) = 16 := by norm_num
    rw [one_div_pow, h16]
  rw [← tsc_bareU_keep_pow_rat (2 * d)] at hQuarter
  refine ⟨div_pos (by norm_num) hPos, (div_le_one hPos).mpr hGe1, hStep, hLt, hQuarter⟩

/-- **Headline Theorem 6 (Bare-`U` `Q3c` `16^{-d}` Spectator Attenuation & `Q4` Memory / Clifford Bridge):**
    1. **`Q3c` Bare-`U` Lone-Vibe Coin Split & Geometric Attenuation `w(d) = 16^{-d}`:**
       - Directly bridges `Vibe.Compute.thm_qc_lone_split` and `Vibe.QuantumBoundary.thm_q_dephased_line_coin`:
         for every silent `χ`, slot `a : Fin 24`, sign `σ`, and role `r`, one full bare-`U` beat `fockBeat χ`
         splits a lone vibe onto forward slot `a` with amplitude `fullCoinDiag` (dephased weight
         `tscBareULoneKeepWeight = QuantumBoundary.quarter`, rational value `1/4`) and turn-back slot `oppSlot a`
         with amplitude `fullCoinOff` (dephased weight `tscBareULoneFlipWeight = QuantumBoundary.threeQuarters`,
         rational value `3/4`), summing to `NinthLoc6.one`;
       - Derives `spectatorWeight d = tscNinthLoc6Rat (tscBareULoneKeepWeight ^ (2 * d)) = 16^{-d}` for all
         `d : Nat`, with `0 < w(d) ≤ 1`, `w(d + 1) = w(d) / 16 < w(d)`, `w(d₁ + d₂) = w(d₁) * w(d₂)`,
         and exact table `d = 0..4` (`1, 1/16, 1/256, 1/4096, 1/65536`);
    2. **`Q4` `M_pair` Code Triviality vs DFS Break (`Vibe.QuantumMemory` + `Vibe.DynamicalHolography`):**
       - Every `M_pair` antipodal pair configuration has nonzero `Z^{⊗24}` charge syndrome (`≠ 0`) and lies
         strictly outside `[[24, 1, 8]]_3`'s code support (`¬ dhInCodeSupport`);
       - `M_pair`'s equal-role projector fails to commute with the collective role-spin raising operator
         (`prodNat equalRoleNat raiseNat 3 1 = 1 ≠ 0 = prodNat raiseNat equalRoleNat 3 1`), breaking the DFS;
    3. **`Q4` Bare-`U` 1-Beat 24-Leg Coin Leakage vs All-Time Symplectic Clifford Lift Preservation:**
       - Directly from `tscBareULoneKeepWeight` and `tscBareULoneFlipWeight`, the 1-step dephased weights sum
         to `1` (`3/4 + 1/4 = 1`) while 24 independent lone-slot legs retain only
         `tscNinthLoc6Rat (tscBareULoneKeepWeight ^ 24) = (1/4)^24 < 1/10^6`, giving 1-beat leakage
         `1 - tscNinthLoc6Rat (tscBareULoneKeepWeight ^ 24) > 999999/1000000`;
       - By contrast, the symplectic boundary Clifford lift `dhBdyLift L U` (`dh_floquet_and_boundary_lift_algebra`)
         is exact symplectic and fixes EVERY stabilizer `h ∈ L^⊥` with `0` leakage for ALL `t : Nat`. -/
theorem thm_tsc_bare_u_q3c_and_q4_bounds :
    ((∀ (χ : ChiralInvariant), Compute.BlSilent χ → ∀ (a : Fin 24) (σ : Sign) (r : Bool),
        fockBeat χ (ket (v1Config.setDock mat5Id (Compute.qcDock a σ r)))
          (v1Config.setDock (transport a) (Compute.qcDock a σ r)) = NinthLoc6.fullCoinDiag ∧
        fockBeat χ (ket (v1Config.setDock mat5Id (Compute.qcDock a σ r)))
          (v1Config.setDock (transport (oppSlot a)) (Compute.qcDock (oppSlot a) σ r)) = NinthLoc6.fullCoinOff ∧
        tscBareULoneKeepWeight = QuantumBoundary.quarter ∧
        tscBareULoneFlipWeight = QuantumBoundary.threeQuarters ∧
        NinthLoc6.add tscBareULoneKeepWeight tscBareULoneFlipWeight = NinthLoc6.one) ∧
     (∀ d : Nat, 0 < spectatorWeight d ∧ spectatorWeight d ≤ 1 ∧
        spectatorWeight (d + 1) = spectatorWeight d / 16 ∧
        spectatorWeight (d + 1) < spectatorWeight d ∧
        spectatorWeight d = tscNinthLoc6Rat (tscBareULoneKeepWeight ^ (2 * d))) ∧
     (∀ d₁ d₂ : Nat, spectatorWeight (d₁ + d₂) = spectatorWeight d₁ * spectatorWeight d₂) ∧
     (spectatorWeight 0 = 1 ∧ spectatorWeight 1 = 1 / 16 ∧ spectatorWeight 2 = 1 / 256 ∧
      spectatorWeight 3 = 1 / 4096 ∧ spectatorWeight 4 = 1 / 65536)) ∧
    ((∀ l : Fin 12,
        Vibe.QuantumMemory.chargeSyndrome (Vibe.QuantumMemory.pairConfig l 1) ≠ 0 ∧
        Vibe.QuantumMemory.chargeSyndrome (Vibe.QuantumMemory.pairConfig l 2) ≠ 0) ∧
     (∀ (l : Fin 12) (t : Fin 2), ¬ dhInCodeSupport (dhMPairState l t)) ∧
     (Vibe.QuantumMemory.prodNat Vibe.QuantumMemory.equalRoleNat Vibe.QuantumMemory.raiseNat 3 1 = 1 ∧
      Vibe.QuantumMemory.prodNat Vibe.QuantumMemory.raiseNat Vibe.QuantumMemory.equalRoleNat 3 1 = 0 ∧
      ¬ (∀ i j : Fin 4,
          Vibe.QuantumMemory.prodNat Vibe.QuantumMemory.equalRoleNat Vibe.QuantumMemory.raiseNat i j =
          Vibe.QuantumMemory.prodNat Vibe.QuantumMemory.raiseNat Vibe.QuantumMemory.equalRoleNat i j))) ∧
    ((tscNinthLoc6Rat tscBareULoneFlipWeight + tscNinthLoc6Rat tscBareULoneKeepWeight = 1 ∧
      1 - tscNinthLoc6Rat (tscBareULoneKeepWeight ^ 24) > (999999 : ℚ) / 1000000) ∧
     (∀ (n k : Nat) (L : Fin (2 * k) → DhVec n) (U : Fin (2 * k) → Fin (2 * k) → Nat),
        (∀ i j : Fin (2 * k), dhSympN (L i) (L j) = dhOmega2K k i j) →
        (∀ a b : Fin (2 * k),
          hcSumFin (fun i : Fin (2 * k) => hcSumFin (fun j : Fin (2 * k) => U i a * dhOmega2K k i j * U j b)) % 3 =
            dhOmega2K k a b) →
        (∀ u v : DhVec n, dhSympN (dhBdyLift L U u) (dhBdyLift L U v) = dhSympN u v) ∧
        (∀ h : DhVec n, (∀ i : Fin (2 * k), dhSympN h (L i) = 0) →
          ∀ t : Nat, ∀ p r, dhIter (dhBdyLift L U) t h p r % 3 = h p r % 3))) := by
  refine ⟨⟨?_, tsc_spectatorWeight_laws, ?_, ?_⟩,
          ⟨Vibe.QuantumMemory.thm_q_code_space_invariant.1,
           dh_mpair_trivial_on_code.2.2.1,
           Vibe.QuantumMemory.thm_q_pair_mixer_breaks_dfs⟩,
          ⟨?_, fun n k L U hD hU =>
             let h := dh_floquet_and_boundary_lift_algebra.2.2.2 n k L U hD hU
             ⟨h.1, h.2.1⟩⟩⟩
  · intro χ hχ a σ r
    have hSplit := Compute.thm_qc_lone_split χ hχ a σ r
    have hCoin := QuantumBoundary.thm_q_dephased_line_coin
    refine ⟨hSplit.1, hSplit.2.1, hSplit.2.2.2.2.1, hSplit.2.2.2.2.2, ?_⟩
    unfold tscBareULoneKeepWeight tscBareULoneFlipWeight
    rw [hSplit.2.2.2.2.1, hSplit.2.2.2.2.2]
    exact hCoin.2.2.2.2
  · intro d₁ d₂; unfold spectatorWeight; rw [pow_add]; field_simp
  · unfold spectatorWeight; norm_num
  · rw [tsc_bareU_flip_rat, tsc_bareU_keep_rat, tsc_bareU_keep_pow_rat]
    norm_num

end BareUQ3cQ4

end TracklessSpectral
end Vibe
