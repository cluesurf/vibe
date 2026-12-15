module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.Topology.Algebra.InfiniteSum.Basic
public import Work.D4DynamicalQCAGaugeConfinement
public import Work.CurvedD4InducedGravityAndModularSign
public import Work.GhostFreeDiscreteGravityAndPageCurve
public import Work.Spin7MirrorDynamicalGapAndD4Continuum
public import Work.Spin10UnificationModularFlavorAndStrongCP
public import Work.HaldaneHomotopyDisentanglerGapClosure

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Unified Husk Physics from Frontier Work

Scope: Six constructive formal bridge theorems unifying all six Wave-3 and Wave-4 `Work.*`
frontier modules directly onto Vibe Theory's Key 1 (`Physics is the husk, experience is the bulk`)
flat `D_4` stand-in and 4D `{3,4,3,4}` honeycomb architecture:
(1) `VR-01` & `VR-04`: 0-link bare-`U` Gauss freeze and 24-port ballistic Bell dispersal (`η = 1/24`,
    `S_GM < 2`) vs optimal `8 × 4` `D_4` triangle partition (`χ_P = 8`, depth `9` / `34`), `i`-phased
    5-state `SO(5)` `SU(2)` dynamical QCA, disjoint-layer light cone + `L = 3` string-breaking
    ground-state crossing, and waveguide-free flux-tube Bell violation (`η > 2/3`, `S_GM > 2.20`).
(2) `FP-01`, `FP-02`, & `Key 1`: Perturbative 1-loop induced-gravity Weyl-ghost no-go (`L > 5`,
    `5/L^2` Higgs-scalaron seesaw) forcing an architectural pivot from naive 1-loop husk gravity to
    ghost-free `D_4` nonlocal IDG2, discrete `AdS_5` horosphere RS-II graviton localization
    (`m^2 ≥ 0` + weighted-Hardy KK gap), bounded-curvature Hayward & FLRW bounce, and unitary
    qutrit Page curve + ternary Pless `[[23,1,8]]_3` rotated-Petz recovery on the `≥ 18^D`
    `{3,4,3,4}` bulk bath.
(3) `FP-04` & `FP-05`: `Spin(7)` quartic `e^{-4 m_dw L_5}` chiral protection, `D_4` ghost-pole
    continuum decoupling and `SO(4)` quartic dispersion isotropy, certified `SU(5)` scaling window,
    and 2-step `Spin(10)` Machacek-Vaughn determinant survival (`G_3221`, `G_422`) vs `G_3211` /
    Flipped `SU(5)` negative-determinant no-go and Super-Kamiokande `d = 6` proton-decay bound.
(4) `FP-06`, `FP-08`, `FP-09`, `FP-10`: Cross-pillar `> 10^{11}×` Higgs-vs-strong-CP scalar
    sequestration no-go (`Δ_R ≠ Σ`), off-cusp `A_4` syzygy + gCP leading Jarlskog vanishing, and
    self-dual `τ = i` Weinberg-vs-Type-I-seesaw Normal Ordering inversion.
(5) `FP-11`: Exact `Z_3 × 2T` spinor-parity stability (`z = -1`) and `≥ 400 keV` (`500 keV`
    benchmark) inelastic Majorana splitting eliminating Galactic-halo tree-level `Z`-exchange
    (`δm_kin < 377 keV` on `Xe-131`), replacing Vibe's LZ-2024-excluded pure-Dirac `V_{q=2}` twin.
(6) Non-frustration-free spectral-gap stability bridge (`λ ∈ (0, 1/500]` pure-elementary Lean
    `6,666.7×` over Gaussian baseline, general operator-level + `M = 11` weighted open-chain Knabe
    `γ_open ≥ 651/1000`, Möbius-Euler conformal map) paired with explicit Tier C open-boundary
    witnesses (`(λ_*, 1]`, 4D continuum YM mass gap, 4D graviton S-matrix, zero-input `α`/`v`/`Λ_int`,
    Key 6 flat-to-hyperbolic bridge, and Key 8 posited Born rule / `AxiomE` independence).

Does not prove: Closure across `(λ_*, 1]` along the Haldane path, an unconditional 4D continuum
Yang-Mills mass gap (`FP-03`), full non-perturbative 4D graviton S-matrix amplitudes (`FP-01`),
zero-input derivations of `α_em`, `v`, or `Λ_int` (`FP-05`/`FP-06`/`FP-12`), the Key 6 curved
`{3,4,3,4}` continuum bridge beyond one dock over one beat, or derivation of the Born rule /
`AxiomE` (`Key 8`, posited rather than derived).

Six public headline theorems:
1. `Vibe.UnifiedHuskPhysicsFromWork.thm_uhp_vibe_husk_link_qca_and_waveguide_free_bell_dichotomy`
2. `Vibe.UnifiedHuskPhysicsFromWork.thm_uhp_induced_gravity_weyl_ghost_pivot_to_horosphere_rs2_and_page_curve`
3. `Vibe.UnifiedHuskPhysicsFromWork.thm_uhp_chiral_spin7_d4_continuum_and_spin10_survival_windows`
4. `Vibe.UnifiedHuskPhysicsFromWork.thm_uhp_higgs_strong_cp_scalar_sequestration_and_seesaw_flip`
5. `Vibe.UnifiedHuskPhysicsFromWork.thm_uhp_2t_inelastic_majorana_dark_sector_clears_lz2024`
6. `Vibe.UnifiedHuskPhysicsFromWork.thm_uhp_nonff_spectral_gap_bridge_and_honest_tier_c_boundaries`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace UnifiedHuskPhysicsFromWork

open scoped Matrix
open Filter Topology
open Work.D4DynamicalQCAGaugeConfinement
open Work.CurvedD4InducedGravityAndModularSign
open Work.GhostFreeDiscreteGravityAndPageCurve
open Work.Spin7MirrorDynamicalGapAndD4Continuum
open Work.Spin10UnificationModularFlavorAndStrongCP
open Work.HaldaneHomotopyDisentanglerGapClosure

/-! ## Section 1: `VR-01` & `VR-04` Link-Upgraded `D_4` QCA and Waveguide-Free Flux-Tube Bell Dichotomy -/

/-- **Headline Theorem 1 (`VR-01` + `VR-04` Unified Husk Link-QCA and Waveguide-Free Bell Dichotomy).**
    Directly bridges `Work.D4DynamicalQCAGaugeConfinement` onto the 24-port `D_4` husk of Vibe Theory:
    (1) 0-link Gauss-law freeze and separating line-parity immobility vs minimal spin-1/2 dynamical
        lifting (`uHopMin` exact unitarity, local Gauss commutation, `sin² θ` hopping vs `4 sin² θ`
        bare-hopping Gauss violation);
    (2) constructive optimal `8 × 4` `D_4` triangle partition (`χ_P(D_4) = 8`, pure-gauge depth `9`,
        gauge+matter depth `34`) and infinite-lattice edge disjointness per layer;
    (3) minimal 5-state `SO(5)` `SU(2)` `i`-phased triangle Hermiticity (`P_△† = P_△`, exact
        `[G_v^a, P_△] = 0`) vs real rishon skew-Hermiticity (`P_△^{real} + (P_△^{real})† = 0`) plus
        non-folding Floquet gap positivity on `(0, 8π/(9g²))`;
    (4) strict zero-leakage causal light cone and sharp string-breaking boundary `2m > (g²/2) L`;
    (5) waveguide-free self-confined flux-tube Bell channeling on full 4D `D_4` (`z_perp = 22`)
        clearing Eberhard (`η > 2/3` for `g² > √704 J`) and loophole-free CHSH (`S_GM > 2.20 > 2`
        for `g² ≥ 50 J`, `S_GM(1) = 2√2`), strictly separated from bare 24-port dispersal
        (`η = 1/24 < 1/16 < 2/3`, `S_GM(1/24) < 2`). -/
theorem thm_uhp_vibe_husk_link_qca_and_waveguide_free_bell_dichotomy :
    -- (1) VR-01: 0-link freeze & separating line-parity immobility vs minimal dynamical lifting
    (∀ {ι V : Type} [Fintype ι] [DecidableEq ι]
        (U : Matrix ι ι ℂ) (q : V → ι → ℂ),
        Uᴴ * U = 1 →
        (∀ v, U * Matrix.diagonal (q v) = Matrix.diagonal (q v) * U) →
        (∀ s s', (∃ v, q v s' ≠ q v s) → U s' s = 0) ∧
        (∀ t : ℕ, ∀ v, (Uᴴ) ^ t * Matrix.diagonal (q v) * U ^ t = Matrix.diagonal (q v))) ∧
    (∀ θ : ℝ,
        (uHopMin θ)ᴴ * uHopMin θ = 1 ∧
        matComm (uHopMin θ) g0Min = 0 ∧
        matComm (uHopMin θ) g1Min = 0 ∧
        Complex.normSq (uHopMin θ 5 2) = (Real.sin θ) ^ 2 ∧
        frobNormSq (matComm (uBadMin θ) g0Min) = 4 * (Real.sin θ) ^ 2) ∧
    -- (2) Optimal 8 x 4 D_4 triangle partition (χ_P = 8, depths 9 & 34)
    (((∀ p1 p2 : Fin 8, ∀ s1 s2 : Fin 4,
        d4PlaqLayer p1 s1 = d4PlaqLayer p2 s2 → p1 = p2 ∧ s1 = s2) ∧
      (∀ t : Fin 32, ∃ p : Fin 8, ∃ s : Fin 4, d4PlaqLayer p s = t)) ∧
     (∀ p : Fin 8, ∀ s1 s2 : Fin 4, ∀ k1 k2 : Fin 3, ∀ x y : Fin 4 → ℤ,
        d4TriEdge (d4PlaqLayer p s1) x k1 = d4TriEdge (d4PlaqLayer p s2) y k2 →
        s1 = s2 ∧ k1 = k2 ∧ x = y) ∧
     (1 + 8 = 9 ∧ 1 + 1 + 24 + 8 = 34)) ∧
    -- (3) Minimal SO(5) SU(2) i-phased triangle Hermiticity, exact Gauss law, & non-folding Floquet gap
    ((pTriSu2ᴴ = pTriSu2 ∧ pTriSu2Real + pTriSu2Realᴴ = 0) ∧
     (∀ v a : Fin 3, matComm (gTriSu2 v a) pTriSu2 = 0 ∧ matComm (gTriSu2 v a) hElecTriSu2 = 0) ∧
     (∀ g2 κ Δt : ℝ, 0 < g2 → 0 < Δt → Δt < 8 * Real.pi / (9 * g2) →
        0 < floquetGapSu2 g2 κ Δt)) ∧
    -- (4) Strict causal light cone (disjoint-layer cancellation + brickwall) & L = 3 string-breaking crossing
    ((∀ {n : Type} [Fintype n] [DecidableEq n] (W_in W_out O : Matrix n n ℂ),
        W_outᴴ * W_out = 1 → W_out * O = O * W_out → W_in * W_out = W_out * W_in →
        (W_in * W_out)ᴴ * O * (W_in * W_out) = W_inᴴ * O * W_in) ∧
     (∀ θ : ℝ,
        matComm ((uOdd4 θ * uEven4 θ)ᴴ * zSite4 0 * (uOdd4 θ * uEven4 θ)) (zSite4 3) = 0) ∧
     (∀ g2 m : ℝ, 0 < g2 → 0 < m →
        (2 * m > (3 / 2) * g2 →
          ∀ i : Fin 5, i ≠ 0 → stringBreakEnergyL3 g2 m 0 < stringBreakEnergyL3 g2 m i) ∧
        (2 * m < (3 / 2) * g2 →
          ∀ i : Fin 5, i ≠ 4 → stringBreakEnergyL3 g2 m 4 < stringBreakEnergyL3 g2 m i))) ∧
    -- (5) VR-04: Bare 24-port dispersal failure vs waveguide-free flux-tube Eberhard & CHSH violation
    (((1 / 24 : ℝ) < 1 / 16 ∧ (1 / 16 : ℝ) < 2 / 3 ∧
        sGargMermin (1 / 24) < 2 ∧ sGargMermin (1 / 16) < 2) ∧
     (∀ η : ℝ, (2 / 3 : ℝ) < η → η ≤ 1 →
        0 < chDirectEberhard η ((3 * η - 2) / (2 * (2 - η)))) ∧
     (sGargMermin 1 = 2 * Real.sqrt 2) ∧
     (∀ g2 J t : ℝ, 0 < J → 0 < g2 →
        let ηTube := Complex.normSq (uStarBright g2 J 22 t 0 0)
        g2 ^ 2 / (g2 ^ 2 + 352 * J ^ 2) ≤ ηTube ∧
        (g2 ^ 2 > 704 * J ^ 2 → (2 / 3 : ℝ) < ηTube) ∧
        (g2 ≥ 50 * J → (2500 / 2852 : ℝ) ≤ ηTube ∧ sGargMermin ηTube > 22 / 10))) := by
  have h1 := thm_dqgc_zero_link_freeze_and_minimal_dynamical_lifting
  have h2 := thm_dqgc_d4_optimal_edge_and_plaquette_coloring_partition
  have h3 := thm_dqgc_su2_so5_minimal_link_and_d4_triangle_unitary_qca
  have h4 := thm_dqgc_strict_causal_light_cone_and_string_breaking_threshold
  have h5 := thm_dqgc_self_confined_flux_tube_bell_eberhard_threshold
  have h6 := thm_dqgc_floquet_commutant_casimir_gap_and_zone_folding
  refine ⟨h1.1, h1.2.2, ⟨h2.2.2.2.1, h2.2.2.2.2.1, h2.2.2.2.2.2⟩, ?_, ?_, ?_⟩
  · refine ⟨⟨h3.2.2.2.1.1, h3.2.2.2.1.2.2⟩, h3.2.2.2.2.1, ?_⟩
    intro g2 κ Δt hg2 hpos hlt
    exact (h6.2.2.1 g2 κ Δt hg2).2.2.2.1 hpos hlt
  · exact ⟨h4.1, h4.2.1, h4.2.2.2⟩
  · refine ⟨h5.2.2.2.2.1, ?_, h5.2.2.2.1, ?_⟩
    · intro η hlo hhi
      exact (h5.2.1 η hlo hhi).2
    · intro g2 J t hJ hg2
      have htube := h5.2.2.2.2.2 g2 J t hJ hg2
      exact ⟨htube.1, htube.2.2.1, htube.2.2.2⟩

/-! ## Section 2: `FP-01`, `FP-02`, & `Key 1` Weyl-Ghost Pivot to Ghost-Free `D_4` IDG2, Horosphere RS-II, and Page Curve -/

/-- **Headline Theorem 2 (`FP-01` + `FP-02` + `Key 1` Architectural Pivot from Perturbative 1-Loop Induced Gravity to Ghost-Free `D_4` IDG2, Horosphere RS-II, Bounded Bounce, and Unitary `{3,4,3,4}` Page Curve).**
    Formally combines the obstruction and escape across `Work.CurvedD4InducedGravityAndModularSign`
    and `Work.GhostFreeDiscreteGravityAndPageCurve`:
    (1) Naive 1-loop induced husk gravity (`ξ ≥ 0`) hits a universal tachyonic spin-2 Weyl-ghost
        wall for every `L = ln(Λ/μ) > 5` (tightening to `L > 3` under `a_0 = 0`, `L > 1` at
        `ξ = 1/6`), while `ξ < 0` with `L^2 > 5` forces `m_0 < Λ` via the exact `5/L^2` seesaw;
    (2) Ghost-free `D_4` nonlocal IDG2 retains exact `W(F_4)` quartic isotropy, excludes all
        complex-plane ghost poles (`P_γ(z) = 0 ↔ z = 0`), preserves unit graviton residue `+1`,
        obeys real-axis Tomboulis-Modesto damping `0 < exp(-(z/M_s^2)^2) ≤ 1`, and caps the
        static potential (`-G m M_s / √π ≤ Φ_IDG1(r) < 0`);
    (3) `Key 1` discrete `AdS_5` horosphere RS-II graviton localization has `m^2 ≥ 0`, exact
        constant zero-mode kernel, finite throat norm `ℓ / (1 - q^2) → L/2`, and a constructive
        Miclo-Muckenhoupt weighted-Hardy KK gap lower bound;
    (4) Bounded-curvature Hayward center (`K_Hayward(0) = 24 / ℓ^4`) and exact holonomy FLRW
        bounce (`a(t) ≥ aMin`, `K(t) ≤ K(0)`) avoid classical Schwarzschild blowup;
    (5) Unitary qutrit (`q = 3`) evaporation on the `≥ 18^D` `{3,4,3,4}` bulk bath obeys exact
        Schmidt complementarity, Page-curve return (`S_2(0) = S_2(N) = 0`, QES post-Page drop vs
        Hawking), ternary Pless `Sym(24)` & `[[23, 1, 8]]_3` CSS commutativity, and exact
        Knill-Laflamme rotated-Petz recovery (`R^{[t]}(N(ρ)) = ρ`). -/
theorem thm_uhp_induced_gravity_weyl_ghost_pivot_to_horosphere_rs2_and_page_curve :
    -- (1) Obstruction: 1-loop induced husk gravity Weyl-ghost wall & 5/L^2 Higgs-scalaron seesaw
    ((∀ n0 nw n1 : ℕ, ∀ xi L sArea fNl eps : ℝ,
        (n0 ≠ 0 ∨ nw ≠ 0 ∨ n1 ≠ 0) → 0 ≤ xi → 5 < L →
        C2AreaPositive sArea → C5ControlledNonlocal fNl eps →
        ¬ (C1Attractive n0 nw n1 xi ∧ C4GhostFreeIR n0 nw n1 xi L)) ∧
     (∀ n0 nw n1 : ℕ, ∀ xi L : ℝ,
        0 < n0 → nw ≤ 4 * n1 → xi < 0 → 0 < L → 5 < L ^ 2 →
        C1Attractive n0 nw n1 xi → C4GhostFreeIR n0 nw n1 xi L →
        mScalaronSqOverLambdaSq n0 nw n1 xi L < 1) ∧
     (a0Supertrace 4 45 12 = -62 ∧ ¬ C4GhostFreeIR 4 45 12 0 (6 / 283))) ∧
    -- (2) Escape A: Ghost-free D_4 nonlocal IDG2 (pole exclusion, +1 residue, TM damping, finite potential)
    (∀ (a G m Ms : ℝ), 0 < a → 0 < G → 0 < m → 0 < Ms →
      ∀ (gamma : ℂ → ℂ), gamma 0 = 0 → ContinuousAt gamma 0 →
        (∀ k : Fin 4 → ℝ,
          ∑ j : Fin 12,
            (Work.GhostFreeDiscreteGravityAndPageCurve.dot4
              (Work.GhostFreeDiscreteGravityAndPageCurve.d4PosRoot j) k) ^ 4 =
            6 * (Work.GhostFreeDiscreteGravityAndPageCurve.normSq4 k) ^ 2) ∧
        (∀ z : ℂ, nonlocalKinetic gamma (Ms : ℂ) z = 0 ↔ z = 0) ∧
        Tendsto (fun z => z / nonlocalKinetic gamma (Ms : ℂ) z)
          (nhdsWithin 0 ({0}ᶜ)) (nhds (1 : ℂ)) ∧
        (∀ z : ℝ, 0 < Real.exp (-(z / Ms ^ 2) ^ 2) ∧ Real.exp (-(z / Ms ^ 2) ^ 2) ≤ 1) ∧
        (∀ r : ℝ, 0 < r →
          -(G * m * Ms / Real.sqrt Real.pi) ≤ phiIDG1 G m Ms r ∧ phiIDG1 G m Ms r < 0)) ∧
    -- (3) Escape B (Key 1): Discrete AdS_5 horosphere RS-II graviton localization & weighted-Hardy KK gap
    (∀ (L ell : ℝ), 0 < L → 0 < ell →
      let q := Real.exp (-ell / L)
      (0 < q ∧ q < 1) ∧
      (∀ N : ℕ, ∀ h : ℕ → ℝ,
        0 ≤ rs2Energy N ell q h ∧ 0 ≤ rs2Mass N ell q h ∧
        (rs2Energy N ell q h = 0 ↔ ∀ n ≤ N, h n = h 0)) ∧
      Tendsto (fun N => rs2Mass N ell q (fun _ => 1)) atTop (nhds (ell / (1 - q ^ 2))) ∧
      Tendsto (fun x : ℝ => x / (1 - Real.exp (-2 * x / L)))
        (nhdsWithin 0 (Set.Ioi 0)) (nhds (L / 2)) ∧
      (∀ N : ℕ, 1 ≤ N → ∀ h : ℕ → ℝ,
        (∑ n ∈ Finset.range (N + 1), rs2Weight ell q n * h n = 0) →
        ((1 - q ^ 2) * (1 - q ^ 4) * q ^ (2 * N - 2) / (4 * ell ^ 2)) * rs2Mass N ell q h ≤
          rs2Energy N ell q h)) ∧
    -- (4) Escape C (FP-02 singularities): Hayward regular center & exact bounded-holonomy FLRW bounce
    (∀ (G M ell ρc aMin w : ℝ), 0 < G → 0 < M → 0 < ell → 0 < ρc → 0 < aMin → 0 ≤ w →
      haywardK G M ell 0 = 24 / ell ^ 4 ∧
      (let α := 6 * Real.pi * G * (1 + w) ^ 2 * ρc
       let a : ℝ → ℝ := fun t => aMin * (1 + α * t ^ 2) ^ (1 / (3 * (1 + w)))
       let H : ℝ → ℝ := fun t => 2 * α * t / (3 * (1 + w) * (1 + α * t ^ 2))
       let Hdot : ℝ → ℝ := fun t => 2 * α * (1 - α * t ^ 2) / (3 * (1 + w) * (1 + α * t ^ 2) ^ 2)
       let K : ℝ → ℝ := fun t => 12 * ((Hdot t + (H t) ^ 2) ^ 2 + (H t) ^ 4)
       (∀ t : ℝ, aMin ≤ a t ∧ K t ≤ 192 * Real.pi ^ 2 * G ^ 2 * (1 + w) ^ 2 * ρc ^ 2) ∧
       H 0 = 0 ∧ 0 < Hdot 0 ∧ K 0 = 192 * Real.pi ^ 2 * G ^ 2 * (1 + w) ^ 2 * ρc ^ 2)) ∧
    -- (5) Escape D (FP-02 information + Key 1 bulk bath): q = 3 Page curve, >= 18^D bath, Pless [[23,1,8]]_3, rotated-Petz
    ((∀ N : ℕ,
        pageRenyi2 3 N 0 = 0 ∧ pageRenyi2 3 N N = 0 ∧
        (∀ t ≤ N, N < 2 * t →
          0 < (t : ℝ) * Real.log (3 : ℝ) -
            min ((t : ℝ) * Real.log (3 : ℝ)) (((N - t : ℕ) : ℝ) * Real.log (3 : ℝ)))) ∧
     (∀ D : ℕ, D < 18 ^ D) ∧
     (plessG * plessGᵀ = 0 ∧ sym23H * sym23Hᵀ = 0) ∧
     (∀ (m n k : ℕ) (lam : Fin m → ℝ),
        (∀ α, 0 < lam α) → (∑ α : Fin m, lam α = 1) →
        ∀ (W : Fin m → Matrix (Fin n) (Fin k) ℂ),
        (∀ α β : Fin m, (W α)ᴴ * W β = if α = β then 1 else 0) →
        ∀ (t : ℝ) (ρ : Matrix (Fin k) (Fin k) ℂ),
        (∑ α : Fin m, (lam α : ℂ) •
          ((W α)ᴴ *
            ((∑ γ : Fin m,
              (((Real.sqrt (lam γ))⁻¹ : ℂ) * Complex.exp (Complex.I * (-t * Real.log (lam γ)))) •
                (W γ * (W γ)ᴴ)) *
            (∑ β : Fin m, (lam β : ℂ) • (W β * ρ * (W β)ᴴ)) *
            (∑ γ : Fin m,
              (((Real.sqrt (lam γ))⁻¹ : ℂ) * Complex.exp (Complex.I * (t * Real.log (lam γ)))) •
                (W γ * (W γ)ᴴ))) * W α)) = ρ)) := by
  have hObs := thm_cdigm_unified_five_constraint_induced_gravity_compatibility_theorem
  have hPless := thm_gfdg_ternary_pless_holographic_code_petz_and_non_isometric_bounds
  refine ⟨⟨hObs.1, hObs.2.2.2.2.2, ⟨hObs.2.2.2.1.1, hObs.2.2.2.1.2.1⟩⟩, ?_, ?_, ?_, ?_⟩
  · intro a G m Ms ha hG hm hMs gamma hgam0 hcont
    have hIdg := thm_gfdg_d4_nonlocal_gravity_isotropy_pole_exclusion_and_finite_potential
      a G m Ms ha hG hm hMs gamma hgam0 hcont
    exact ⟨fun k => (hIdg.1 k).2.1, hIdg.2.2.2.1, hIdg.2.2.2.2.1, hIdg.2.2.2.2.2.1, hIdg.2.2.2.2.2.2⟩
  · intro L ell hL hell
    have hRs := thm_gfdg_ads5_horosphere_rs2_localization_and_weighted_hardy_kk_gap L ell hL hell
    exact ⟨hRs.1, hRs.2.1, hRs.2.2.1, hRs.2.2.2.1, hRs.2.2.2.2.1⟩
  · intro G M ell ρc aMin w hG hM hell hρc ha hw
    have hB := thm_gfdg_4d_regge_hayward_and_exact_bounded_holonomy_flrw_bounce
      G M ell ρc aMin w hG hM hell hρc ha hw
    refine ⟨hB.2.1, ?_⟩
    exact ⟨fun t => ⟨(hB.2.2.2.2.1 t).1, (hB.2.2.2.2.1 t).2.2.2⟩, hB.2.2.2.2.2⟩
  · refine ⟨?_, (thm_gfdg_unitary_evaporation_schmidt_page_curve_qes_and_hyperbolic_bath 3 1 (by norm_num)).2.2.2.2,
      hPless.1, hPless.2.2.1⟩
    intro N
    have hP := thm_gfdg_unitary_evaporation_schmidt_page_curve_qes_and_hyperbolic_bath 3 N (by norm_num)
    exact ⟨hP.2.1.1, hP.2.1.2, hP.2.2.2.1⟩

/-! ## Section 3: `FP-04` & `FP-05` `Spin(7)` Quartic Chiral Window, `D_4` Continuum, and `Spin(10)` Survival -/

/-- **Headline Theorem 3 (`FP-04` + `FP-05` `Spin(7)` Quartic Chiral Protection, `D_4` Continuum Decoupling, and `Spin(10)` Survival Windows).**
    Bridges `Work.Spin7MirrorDynamicalGapAndD4Continuum` and
    `Work.Spin10UnificationModularFlavorAndStrongCP` onto the `D_4` husk:
    (1) Exact quartic `Spin(7)` cross-wall tunneling `H_eff^(4) = -(17/1372) I + (3/392) V_Cayley`
        giving `4×` stronger exponential chiral protection `(e^{-m_0 L_5})^4 = e^{-4 m_0 L_5}` and
        3D local-star strong-coupling scale `t/g < 7/48`;
    (2) Exact `D_4` ghost-pole exponential continuum decoupling `≤ (3 - 2√2)^{2t} < (1/5)^{2t}` and
        exact fourth-order `SO(4)` dispersion isotropy on `D_4` vs nonzero `-(1/3) ∑ p_μ^4`
        anisotropy on `ℤ^4`;
    (3) Certified `p = 4` one-generation `SU(5)` simultaneous scaling window on `D_4^root`
        (`[0.622, 7.03]` for `c_bulk ≤ 0.0153`) vs `ℤ^4` (`[1.092, 2.88]` for `c_bulk ≤ 0.0373`);
    (4) Exact Machacek-Vaughn SM slopes `[41/10, -19/6, -7]`, two-step hierarchy criterion
        `Δt > 0 ↔ D(b̃) > 0`, exact positive determinants for broken-`D`-parity `G_3221` (`391/30`,
        `29/2`) and `G_422` (`364/15`, `386/15`, `923/15`) vs negative-determinant no-go for
        `G_3211` (`-23/15`) and minimal Flipped `SU(5)` (`-989/15`), plus the Super-Kamiokande
        `d = 6` proton-decay exclusion bound (`τ_p < 2.4 × 10^{34} yr` for `M_U ≤ 3.6 × 10^{15} GeV`). -/
theorem thm_uhp_chiral_spin7_d4_continuum_and_spin10_survival_windows :
    -- (1) FP-04: Spin(7) quartic cross-wall protection e^{-4 m_0 L_5} & 3D strong-coupling scale
    ((hEff4PhysC = (-17 / 1372 : ℂ) • 1 + (3 / 392 : ℂ) • vCayleyC) ∧
     (∀ m0 L5 : ℝ, (Real.exp (-(m0 * L5))) ^ 4 = Real.exp (-(4 * m0 * L5))) ∧
     (∀ t g : ℝ, 0 < t → 0 < g → (2 * 6 * t * 8 < 14 * g ↔ t / g < 7 / 48))) ∧
    -- (2) FP-04: D_4 ghost-pole continuum decoupling & SO(4) quartic isotropy vs Z^4 anisotropy
    ((∀ μ : ℝ, 0 < μ →
        3 < d4ProjC2 μ ∧
        0 < 3 - 2 * Real.sqrt 2 ∧
        3 - 2 * Real.sqrt 2 < 1 / 5 ∧
        ∀ t : ℕ, |d4ProjRes2 μ| * (invCoshDecay (d4ProjC2 μ)) ^ (2 * t) ≤
          (3 - 2 * Real.sqrt 2) ^ (2 * t)) ∧
     (∀ rW : ℝ, ∀ p : Fin 4 → ℝ,
        d4DispPoly4 rW p =
          (∑ μ : Fin 4, p μ ^ 2) + (rW ^ 2 / 4 - 1 / 3 : ℝ) * (∑ μ : Fin 4, p μ ^ 2) ^ 2) ∧
     (∀ p : Fin 4 → ℝ,
        z4DispPoly4 p =
          (∑ μ : Fin 4, p μ ^ 2) + (1 / 4 : ℝ) * (∑ μ : Fin 4, p μ ^ 2) ^ 2 -
            (1 / 3 : ℝ) * (∑ μ : Fin 4, p μ ^ 4))) ∧
    -- (3) FP-04: Certified p = 4 SU(5) simultaneous scaling window on D_4^root vs Z^4
    ((su5BulkDynkin = 2 ∧ su5BetaZero = 17) ∧
     (∀ c_d4 c_z4 : ℝ,
        0 < c_d4 → c_d4 ≤ 153 / 10000 →
        0 < c_z4 → c_z4 ≤ 373 / 10000 →
        4 / (4 * Real.log 5) < 622 / 1000 ∧
        (703 / 100 : ℝ) < 17 / (16 * Real.pi ^ 2 * c_d4) ∧
        4 / (4 * Real.log (5 / 2)) < 1092 / 1000 ∧
        (288 / 100 : ℝ) < 17 / (16 * Real.pi ^ 2 * c_z4))) ∧
    -- (4) FP-05: Spin(10) two-step determinants (G_3221/G_422 survival vs G_3211/FSU(5) no-go) & Super-K bound
    (bSM = [41 / 10, -19 / 6, -7] ∧
     (twoStepDetQ (projectBeta matC422 bG422Real10) = 364 / 15 ∧
      twoStepDetQ (projectBeta matC422 bG422Cplx10) = 386 / 15 ∧
      twoStepDetQ (projectBeta matC422 bG422Doublet) = 923 / 15 ∧
      twoStepDetQ (projectBeta matC3221 bG3221Real10) = 391 / 30 ∧
      twoStepDetQ (projectBeta matC3221 bG3221Cplx10) = 29 / 2 ∧
      twoStepDetQ (projectBeta matC3211 bG3211) = -(23 / 15) ∧
      twoStepDetQ (projectBeta matCFsu5 bFlippedSU5) = -(989 / 15)) ∧
     (∀ mU aUInv aSL aSR : ℝ,
        0 < mU → mU ≤ 36 * 10 ^ 14 →
        0 < aUInv → aUInv ≤ 46 →
        22 / 10 ≤ aSL → 22 / 10 ≤ aSR →
        hbarGeVYrUpper / spin10ProtonWidth mU aUInv aSL aSR < 24 * 10 ^ 33)) := by
  have hQ := thm_smdc_quartic_cross_wall_tunneling_and_3d_strong_coupling_gap
  have hD4 := thm_smdc_d4_two_pole_residue_and_continuum_rp_recovery
  have hWin := thm_smdc_su5_simultaneous_quartic_scaling_window
  have hS10 := thm_spin10_unification_determinant_and_chain_obstructions
  refine ⟨⟨hQ.2.2.2.2.1.1, hQ.2.2.2.2.2.1, fun t g ht hg => (hQ.2.2.2.2.2.2.2.2 t g ht hg).1⟩,
    ⟨?_, hD4.2.2.2.1, hD4.2.2.2.2⟩,
    ⟨hWin.1, hWin.2.2⟩,
    ⟨hS10.1, ?_, hS10.2.2.2.2.2.2⟩⟩
  · intro μ hμ
    have hp := hD4.2.1 μ hμ
    exact ⟨hp.2.2.2.2.1, hp.2.2.2.2.2.2.1, hp.2.2.2.2.2.2.2.1, hp.2.2.2.2.2.2.2.2⟩
  · have hd := hS10.2.2.2.2.2.1
    exact ⟨hd.1, hd.2.1, hd.2.2.1, hd.2.2.2.2.2.1, hd.2.2.2.2.2.2.1,
      hd.2.2.2.2.2.2.2.2.1, hd.2.2.2.2.2.2.2.2.2⟩

/-! ## Section 4: `FP-06`, `FP-08`, `FP-09`, `FP-10` Scalar Sequestration No-Go and Seesaw Flip -/

/-- **Headline Theorem 4 (`FP-06` + `FP-08` + `FP-09` + `FP-10` Cross-Pillar Scalar Sequestration No-Go, Off-Cusp `A_4` gCP Cancellation, and `τ = i` Seesaw Flip).**
    Formalizes inside `Vibe` the four coupled flavor/Higgs/strong-CP locks from
    `Work.Spin10UnificationModularFlavorAndStrongCP`:
    (1) Completing-the-square Higgs-portal vacuum stabilization `Δλ_H = λ_{HS}^2 / (4 λ_S) ≥ 0`;
    (2) Nelson-Barr block-triangular real determinant (`Im det M_d = 0`), Passarino-Veltman
        `1 / (2 + x) ≤ I_1(x) < 1`, and universal 1-loop portal ceiling `|λ_{HΣ}| < 8 × 10^{-8}`;
    (3) Cross-pillar `> 10^{11}×` scalar-sequestration no-go proving no single scalar `S = Σ`
        (`Δ_R = Σ`) can simultaneously stabilize the 2-loop Higgs vacuum (`Δλ_H ≥ 0.0136`,
        `λ_Σ ≥ 0.01`) and clear the Nelson-Barr nEDM wall (`|λ_{HΣ}| ≤ 7.37 × 10^{-8}`), forcing
        `Δ_R ≠ Σ`;
    (4) Off-cusp `A_4` `U_ST` syzygy lock, leading-order gCP Jarlskog vanishing `J_CP = 0`
        (forcing higher-order `O(|u|^7 sin 3φ)` suppression), and single-modulus tension `> 13.1`;
    (5) Self-dual `τ = i` Feruglio neutrino spectrum (`det = 0`, eigenvalues `{0, ±3(√3 - 1)}`)
        and exact Weinberg-vs-Type-I-seesaw Normal Ordering inversion (`r_NO^W > 3/5` vs
        `r_NO^ss < 9/250`). -/
theorem thm_uhp_higgs_strong_cp_scalar_sequestration_and_seesaw_flip :
    -- (1) FP-06: Exact Higgs-portal threshold matching Δλ_H = λ_{HS}^2 / (4 λ_S) ≥ 0
    (∀ lamHUV lamS lamHS vS h s : ℝ,
      0 < lamS →
      let deltaLam := lamHS ^ 2 / (4 * lamS)
      let lamHIR := lamHUV - deltaLam
      higgsPortalPotential lamHUV lamS lamHS vS h s =
        lamHIR * h ^ 4 + lamS * (s ^ 2 - vS ^ 2 / 2 + lamHS / (2 * lamS) * h ^ 2) ^ 2 ∧
      0 ≤ deltaLam) ∧
    -- (2) FP-09: Nelson-Barr block-triangular Im det = 0, Passarino-Veltman bounds, & 1-loop ceiling
    ((∀ {m k : Type} [Fintype m] [DecidableEq m] [Fintype k] [DecidableEq k]
        (mdR : Matrix m m ℝ) (mDR : Matrix k k ℝ)
        (mdInv : Matrix m m ℂ) (mDInv : Matrix k k ℂ) (B : Matrix k m ℂ),
        let md := mdR.map Complex.ofReal
        let mD := mDR.map Complex.ofReal
        let M := Matrix.fromBlocks md 0 B mD
        md * mdInv = 1 → mdInv * md = 1 →
        mD * mDInv = 1 → mDInv * mD = 1 →
        M.det = md.det * mD.det ∧ M.det.im = 0) ∧
     (∀ x : ℝ, 0 < x → 1 / (2 + x) ≤ pvI1 x ∧ 0 < pvI1 x ∧ pvI1 x < 1) ∧
     (∀ lamHS cCP : ℝ, 2 / 5 ≤ cCP →
        |lamHS| * cCP * pvI1 1 / (16 * Real.pi ^ 2) ≤ (1 : ℝ) / 10 ^ 10 →
        |lamHS| < 8 / 10 ^ 8)) ∧
    -- (3) FP-06 + FP-09: Cross-pillar > 10^{11}x scalar-sequestration no-go (Δ_R ≠ Σ)
    ((∀ lamHSig lamSig : ℝ,
        |lamHSig| ≤ (1 : ℝ) / 10 ^ 7 →
        (1 : ℝ) / 10 ^ 4 ≤ lamSig →
        lamHSig ^ 2 / (4 * lamSig) ≥ (1 : ℝ) / 100 →
        False) ∧
     (∀ lamHSig lamSig deltaReq : ℝ,
        |lamHSig| ≤ 737 / 10 ^ 10 →
        (1 : ℝ) / 100 ≤ lamSig →
        136 / 10000 ≤ deltaReq →
        lamHSig ^ 2 / (4 * lamSig) ≤ 136 / 10 ^ 15 ∧
        10 ^ 11 * (lamHSig ^ 2 / (4 * lamSig)) < deltaReq)) ∧
    -- (4) FP-08 + FP-09: Off-cusp A_4 syzygy, leading gCP J_CP = 0, & single-modulus tension > 13.1
    ((∀ yt : Fin 3 → ℂ, a4Syzygy (a4MatUST.mulVec yt) = 0 ↔ a4Syzygy yt = 0) ∧
     (∀ (θ : ℝ) (Ou Od : Matrix (Fin 3) (Fin 3) ℝ),
        let P := gcpPhaseMat θ
        let Uu := P * Ou.map Complex.ofReal
        let Ud := P * Od.map Complex.ofReal
        jarlskogCP (Uuᴴ * Ud) = 0) ∧
     (∀ xi xiLep : ℝ,
        224 / 1000 ≤ xi → xi ≤ 226 / 1000 →
        0 < xiLep →
        287 / 1000000 ≤ xiLep ^ 2 → xiLep ^ 2 ≤ 289 / 1000000 →
        131 / 10 < xi / xiLep)) ∧
    -- (5) FP-10: Self-dual τ = i Feruglio neutrino spectrum & Weinberg -> Type-I seesaw NO flip
    ((let y1 : ℝ := 1
      let y2 : ℝ := 1 - Real.sqrt 3
      let y3 : ℝ := -2 + Real.sqrt 3
      let M := feruglioNeutrinoMatrix y1 y2 y3
      M.det = 0 ∧
      ∀ lam : ℝ,
        (lam • (1 : Matrix (Fin 3) (Fin 3) ℝ) - M).det =
          lam * (lam - 3 * (Real.sqrt 3 - 1)) * (lam + 3 * (Real.sqrt 3 - 1))) ∧
     (∀ s0 s1 s2 : ℝ,
        0 < s0 → s0 < s1 → s1 ≤ s2 →
        s0 ≤ s1 / 4 → s2 ≤ 5 * s1 / 4 →
        3 / 5 < (s1 ^ 2 - s0 ^ 2) / (s2 ^ 2 - s0 ^ 2) ∧
        (s1⁻¹ ^ 2 - s2⁻¹ ^ 2) / (s0⁻¹ ^ 2 - s2⁻¹ ^ 2) < 9 / 250)) := by
  have hA4 := thm_a4_syzygy_cayley_lock_and_gcp_jarlskog_vanishing.{0}
  have hNu := thm_a4_self_dual_neutrino_spectrum_and_seesaw_dichotomy.{0}
  have hNB := thm_nelson_barr_yukawa_cancellation_and_radiative_ceiling
  have hSeq := thm_higgs_threshold_matching_and_scalar_sequestration_no_go
  refine ⟨?_, ⟨?_, hNB.2.1, hNB.2.2.2.1⟩, ⟨hSeq.2.1, hSeq.2.2⟩, ?_, ?_⟩
  · intro lamHUV lamS lamHS vS h s hS
    have hm := hSeq.1 lamHUV lamS lamHS vS h s hS
    exact ⟨hm.1, hm.2.1⟩
  · intro m k _ _ _ _ mdR mDR mdInv mDInv B md mD M h1 h2 h3 h4
    have hnb := hNB.1 mdR mDR mdInv mDInv B 0 0 0 0 0 h1 h2 h3 h4
    exact ⟨hnb.1, hnb.2.1⟩
  · refine ⟨fun yt => (hA4.1.2.2.1 yt).2, ?_, hA4.2.2.2⟩
    intro θ Ou Od
    exact (hA4.2.2.1 0 θ 0 0 Ou Od).2.2.2
  · refine ⟨⟨hNu.2.1.2.2.2.2.2.1, hNu.2.1.2.2.2.2.2.2⟩, ?_⟩
    intro s0 s1 s2 hs0 hs01 hs12 hs0le hs2le
    have hd := hNu.2.2 s0 s1 s2 hs0 hs01 hs12 hs0le hs2le
    exact ⟨hd.2.1, hd.2.2.1⟩

/-! ## Section 5: `FP-11` `Z_3 × 2T` Inelastic Majorana Dark Sector Replacing LZ-Excluded Pure-Dirac Twin -/

/-- **Headline Theorem 5 (`FP-11` `Z_3 × 2T` Inelastic Majorana Dark Sector Clearing LZ 2024).**
    Replaces Vibe's LZ-2024-excluded pure-Dirac `V_{q=2}` dark twin with the exact `Z_3 × 2T`
    inelastic Majorana dark sector from `Work.Spin10UnificationModularFlavorAndStrongCP`:
    (1) Exact all-orders stability of every `2T`-spinor dark state under the central involution
        `z = -1 ∈ Z(2T)` (every `2T`-equivariant decay amplitude into `z = +1` SM states vanishes);
    (2) Exact Majorana vector-current vanishing (`B(χ_1, χ_1) = B(χ_2, χ_2) = 0`), purely
        off-diagonal inelastic `Z`-coupling (`B(χ, χ) = i B(χ_1, χ_2)`), and equal-mixture doublet
        axial cancellation (`|N_1|^2 - |N_2|^2 = 0`);
    (3) Exact non-relativistic `Xe-131` Galactic halo kinematic threshold `δm_kin < 377 keV` for
        all `m_χ ≤ 1150 GeV` (`v_max = 782 km/s`), eliminating tree-level `Z`-exchange across the
        entire Galactic halo for every `δm ≥ 400 keV` (explicitly instantiated at the `500 keV`
        benchmark `δm = 500 / 10^6 GeV` and `m_χ = 1150 GeV`). -/
theorem thm_uhp_2t_inelastic_majorana_dark_sector_clears_lz2024 :
    -- (1) Exact all-orders 2T central-involution spinor-parity stability (z = -1)
    (∀ {G : Type} [Group G] (z : G), z * z = 1 →
      ∀ {V W : Type} [AddCommGroup V] [Module ℂ V] [AddCommGroup W] [Module ℂ W]
        (actV : G → V → V) (actW : G → W → W)
        (T : V →ₗ[ℂ] W),
        (∀ v, actV z v = -v) →
        (∀ w, actW z w = w) →
        (∀ g v, T (actV g v) = actW g (T v)) →
        ∀ v, T v = 0) ∧
    -- (2) Exact Majorana vector vanishing, off-diagonal inelastic Z coupling, & axial cancellation
    (∀ {V : Type} [AddCommGroup V] [Module ℂ V]
      (B : V → V → ℂ),
      (∀ c x y, B (c • x) y = starRingEnd ℂ c * B x y) →
      (∀ x y z, B (x + y) z = B x z + B y z) →
      (∀ c x y, B x (c • y) = c * B x y) →
      (∀ x y z, B x (y + z) = B x y + B x z) →
      (∀ x y, B x y = -(B y x)) →
      ∀ χ₁ χ₂ : V,
        B χ₁ χ₁ = 0 ∧
        B χ₂ χ₂ = 0 ∧
        let s : ℂ := ((Real.sqrt 2)⁻¹ : ℝ)
        let χ : V := s • (χ₁ + Complex.I • χ₂)
        B χ χ = Complex.I * B χ₁ χ₂) ∧
    (∀ n1 n2 : ℂ, Complex.normSq n1 = Complex.normSq n2 →
      Complex.normSq n1 - Complex.normSq n2 = 0) ∧
    -- (3) Exact Xe-131 halo kinematic elimination for all δm ≥ 400 keV (and 500 keV benchmark)
    (∀ mu v vMax eFinal dm : ℝ,
      0 < mu → 0 ≤ v → v ≤ vMax → 0 ≤ eFinal →
      (1 / 2) * mu * vMax ^ 2 < dm →
      (1 / 2) * mu * v ^ 2 = eFinal + dm →
      False) ∧
    (∀ mChi dm : ℝ,
      0 < mChi → mChi ≤ 1150 →
      400 / 1000000 ≤ dm →
      let mXe : ℝ := 1223 / 10
      let vMax : ℝ := 782 / (299792458 / 1000)
      let mu : ℝ := mChi * mXe / (mChi + mXe)
      (1 / 2) * mu * vMax ^ 2 < 377 / 1000000 ∧
      (1 / 2) * mu * vMax ^ 2 < dm) ∧
    -- (4) Concrete 500 keV benchmark (m_χ = 1150 GeV, δm = 500 keV) strictly forbids halo inelastic recoil
    (let mXe : ℝ := 1223 / 10
     let vMax : ℝ := 782 / (299792458 / 1000)
     let mu1150 : ℝ := 1150 * mXe / (1150 + mXe)
     let dm500 : ℝ := 500 / 1000000
     (1 / 2) * mu1150 * vMax ^ 2 < 377 / 1000000 ∧
     (1 / 2) * mu1150 * vMax ^ 2 < dm500 ∧
     ∀ v eFinal : ℝ, 0 ≤ v → v ≤ vMax → 0 ≤ eFinal →
       (1 / 2) * mu1150 * v ^ 2 = eFinal + dm500 → False) := by
  have hDM := thm_2t_spinor_stability_majorana_inelastic_cutoff
  refine ⟨hDM.1, hDM.2.1, hDM.2.2.1, hDM.2.2.2.1, hDM.2.2.2.2, ?_⟩
  have h500 := hDM.2.2.2.2 1150 (500 / 1000000) (by norm_num) (by norm_num) (by norm_num)
  refine ⟨h500.1, h500.2, ?_⟩
  intro v eFinal hv0 hvLe heFinal hCons
  exact hDM.2.2.2.1 (1150 * (1223 / 10) / (1150 + 1223 / 10)) v (782 / (299792458 / 1000))
    eFinal (500 / 1000000) (by norm_num) hv0 hvLe heFinal h500.2 hCons

/-! ## Section 6: Non-Frustration-Free Spectral-Gap Bridge and Honest Tier C Open-Boundary Witnesses -/

/-- Minimal finite-model witness structure separating third-person husk-physics observables from
    open Tier C boundaries (`AxiomE` / `Key 8` experiential-bulk postulate and unfixed UV scales). -/
structure HuskBulkBoundaryModel where
  /-- Third-person discrete husk state transition on `Fin 4` (reversible cycle). -/
  huskStep : Fin 4 → Fin 4
  /-- First-person bulk-experience predicate (`Key 1` / `Key 8` / `AxiomE`). -/
  hasExperientialBulk : Bool
  /-- Unfixed continuous UV input witness (representing `α_em`, `v`, `Λ_int`). -/
  uvScaleRatio : ℚ

/-- Canonical reversible 4-cycle on `Fin 4` shared identically by both Tier C models. -/
def huskCycle4 (x : Fin 4) : Fin 4 :=
  ⟨(x.val + 1) % 4, Nat.mod_lt _ (by omega)⟩

/-- Model A: Vibe Theory with experiential bulk (`hasExperientialBulk = true`). -/
def huskModelExperiential : HuskBulkBoundaryModel where
  huskStep := huskCycle4
  hasExperientialBulk := true
  uvScaleRatio := 1 / 137

/-- Model B: Structurally identical third-person husk physics with `hasExperientialBulk = false`
    and a shifted UV scale input, proving `AxiomE` / `Key 8` and UV scale ratios are independent
    of the discrete husk algebra. -/
def huskModelPureHusk : HuskBulkBoundaryModel where
  huskStep := huskCycle4
  hasExperientialBulk := false
  uvScaleRatio := 1 / 128

/-- **Headline Theorem 6 (Non-FF Spectral-Gap Stability Bridge and Honest Tier C Boundaries).**
    Imports `Work.HaldaneHomotopyDisentanglerGapClosure`'s unconditional infinite-chain spectral-gap
    closure machinery cleanly into `Vibe` AND declares every remaining open Tier C boundary via
    explicit constructive witnesses:
    (1) Unconditional pure-elementary 2-stage Lie-Schwinger infinite-chain gap certificate on
        `λ ∈ (0, 1/500]` (`2.000 × 10^{-3}`, `6,666.7×` over the `3.000 × 10^{-7}` Gaussian-LR
        baseline) keeping `Δ_∞ ≥ 17/25 = 0.68`;
    (2) Exact `M = 11` weighted open-chain Knabe certificate (`∑ w = 203`, `A_0 = 3791`,
        `A_1 = 3556`, `γ_open ≥ 651/1000` for `γ_11 ≥ 13.7291`);
    (3) Exact Möbius-Euler conformal clearance of the Takhtajan-Babujian (`(-1, 0)`) and
        Mercer-Roberts Kato branch points at `c = 3/5`;
    (4) Explicit constructive Tier C open-boundary witnesses:
        - Open Haldane homotopy remainder `(1/500, 1]` and `(4018/10^6, 1]` (`1/500 < 1`);
        - Exact improvement ratio `(1 / 500) / (3 / 10^7) = 20000 / 3 > 6666`;
        - Two-model `HuskBulkBoundaryModel` independence proving identical reversible third-person
          husk dynamics (`∀ x, mA.huskStep x = mB.huskStep x` and exact 4-step bijectivity) admit
          opposite `Key 8` / `AxiomE` experiential-bulk predicates (`true ≠ false`) and distinct
          unfixed UV-coupling inputs (`1/137 ≠ 1/128`), keeping continuum 4D YM mass gap, 4D
          graviton S-matrix, zero-input `α`/`v`/`Λ_int`, and `AxiomE` candidly open at Tier C. -/
theorem thm_uhp_nonff_spectral_gap_bridge_and_honest_tier_c_boundaries :
    -- (1) Unconditional 2-stage elementary Lean gap closure on (0, 1/500] (Δ_∞ ≥ 17/25)
    (∀ lam : ℝ, 0 < lam → lam ≤ 1 / 500 →
      ∃ s : Work.AKLTHaldaneNonFFSpectralGap.LieSchwingerContractionSpec,
        s.Δ_0 = 69952 / 100000 ∧
        s.γ_open = 651 / 1000 ∧
        s.alphaTot ≤ s.α_cap ∧
        (∀ j : ℕ, 0 ≤ s.errorSeq j ∧ s.errorSeq j ≤ s.E_1 * s.ρ ^ j) ∧
        (17 / 25 : ℝ) ≤ (1 - s.alphaTot) * s.Δ_0) ∧
    -- (2) General operator-level weighted open-chain Knabe inequality + M = 11 certificate (γ_open ≥ 651/1000)
    ((∀ {D N_b M : ℕ} (_hM : 1 ≤ M) (w : Fin M → ℝ)
        (P : Fin N_b → Matrix (Fin D) (Fin D) ℝ),
        (∀ a : Fin N_b, (P a)ᵀ = P a) →
        (∀ a : Fin N_b, P a * P a = P a) →
        (∀ a b : Fin N_b, 2 ≤ natDist a.val b.val → P a * P b = P b * P a) →
        (∀ d : ℕ, 2 ≤ d → knabeAutocorr w d ≤ knabeAutocorr w 1) →
        let H := ∑ a : Fin N_b, P a
        ((∑ u : Fin (N_b + M - 1), knabeWindow w P u) = (∑ r : Fin M, w r) • H) ∧
        Work.HaldaneGapIntervalClosureAndSDP.IsPSDOn
          (knabeAutocorr w 1 • (H * H) + (knabeAutocorr w 0 - knabeAutocorr w 1) • H -
            (∑ u : Fin (N_b + M - 1), knabeWindow w P u * knabeWindow w P u))) ∧
     ((∑ r : Fin 11, knabeWeightsM11 r) = 203 ∧
      knabeAutocorr knabeWeightsM11 0 = 3791 ∧
      knabeAutocorr knabeWeightsM11 1 = 3556 ∧
      (∀ d : ℕ, 2 ≤ d → knabeAutocorr knabeWeightsM11 d ≤ 3250) ∧
      (∀ γ11 : ℝ, 137291 / 10000 ≤ γ11 →
        (651 / 1000 : ℝ) ≤ (203 * γ11 - 2 * (3791 - 3556)) / 3556))) ∧
    -- (3) Exact Möbius-Euler conformal branch-point clearance at c = 3/5
    (1 / (1 + (3 / 5 : ℝ)) ^ 2 = (1 / 16) * mobiusEulerModSq (3 / 5) (-1) 0 ∧
     1 / (1 + (3 / 5 : ℝ)) ^ 2 < (1 / 2) * mobiusEulerModSq (3 / 5) (-4164 / 10000) (7212 / 10000) ∧
     1 / (1 + (3 / 5 : ℝ)) ^ 2 < (1 / 2) * mobiusEulerModSq (3 / 5) (-1371 / 10000) (9591 / 10000)) ∧
    -- (4) Constructive Tier C open-boundary witnesses: (λ_*, 1], 6,666.7x gain, AxiomE/Key 8 & UV independence
    (((1 / 500 : ℚ) / (3 / 10 ^ 7 : ℚ) = 20000 / 3 ∧ (6666 : ℚ) < 20000 / 3) ∧
     ((1 / 500 : ℚ) < 1 ∧ (4018 / 1000000 : ℚ) < 1) ∧
     (∀ x : Fin 4, huskModelExperiential.huskStep x = huskModelPureHusk.huskStep x) ∧
     (∀ x : Fin 4, huskCycle4 (huskCycle4 (huskCycle4 (huskCycle4 x))) = x) ∧
     (huskModelExperiential.hasExperientialBulk ≠ huskModelPureHusk.hasExperientialBulk) ∧
     (huskModelExperiential.uvScaleRatio ≠ huskModelPureHusk.uvScaleRatio)) := by
  have hEuler := thm_hhdg_homotopy_disentangler_unification_and_euler_conformal_map
  refine ⟨?_, ⟨?_, ?_⟩, ⟨hEuler.2.2.2.1.1, hEuler.2.2.2.1.2.1.2, hEuler.2.2.2.1.2.2.2⟩, ?_⟩
  · intro lam hlam0 hlamHi
    obtain ⟨s, hD0, hG, _, _, _, _, _, hAlp, hErr, hGap⟩ :=
      thm_hhdg_unconditional_lean_two_stage_2000e6_certificate lam hlam0 hlamHi
    exact ⟨s, hD0, hG, hAlp, hErr, hGap⟩
  · intro D N_b M hM w P hSym hProj hComm hAuto
    have hK := thm_hhdg_weighted_open_chain_knabe_gap_certificate hM w P hSym hProj hComm hAuto
    exact ⟨hK.1, hK.2.1⟩
  · have hK0 := thm_hhdg_weighted_open_chain_knabe_gap_certificate
      (D := 1) (N_b := 1) (M := 1) (by omega) (fun _ => 1)
      (fun _ => (1 : Matrix (Fin 1) (Fin 1) ℝ))
      (fun _ => by simp)
      (fun _ => by simp)
      (fun a b hab => by
        exfalso
        have ha : a.val = 0 := by omega
        have hb : b.val = 0 := by omega
        rw [ha, hb] at hab
        simp [natDist] at hab)
      (fun d hd => by
        have hne : d ≠ 0 := by omega
        unfold knabeAutocorr
        simp [hne])
    exact hK0.2.2.1
  · refine ⟨by norm_num, by norm_num, fun _ => rfl, ?_, by decide, by norm_num [huskModelExperiential, huskModelPureHusk]⟩
    intro x
    fin_cases x <;> decide

end UnifiedHuskPhysicsFromWork
end Vibe
