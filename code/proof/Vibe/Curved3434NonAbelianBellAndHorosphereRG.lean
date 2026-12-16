module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Arctan
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Work.Base.Coxeter3434
public import Work.Coxeter3434SpectralAnalysis
public import Work.D4DynamicalQCAGaugeConfinement
public import Work.D4CurvedHodgeAndHorosphereGravity
public import Work.Curved3434ManyBodyQCAAndHorosphereContinuum
public import Work.Curved3434NonAbelianBellAndInteractingHorosphereRG
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Vibe.Curved3434GaugeBellAndHorosphereBridge

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Curved `{3,4,3,4}` Non-Abelian Bell and Interacting Horosphere RG

Scope: Six constructive closure theorems unifying `Work.Curved3434ManyBodyQCAAndHorosphereContinuum`
and `Work.Curved3434NonAbelianBellAndInteractingHorosphereRG` with Vibe's `{3,4,3,4}` architecture
(`Key 1`, `Key 6`, `Key 8`, `VR-04`):
(1) `SO(5)` `SU(2)` curved diamond-hinge Gauss closure (`800,000` bare, `3,200,000 -> 139` exact
    intertwiner sector, `[U_curved, G_v^a] = 0`) anchored on `Vibe.CoxeterTransport`'s all-word
    `O^+(4,1)` Lorentzian closure.
(2) Curved many-body `U(1)` (`32,768`) and `SU(2)` (`139`-intertwiner) Bell survival vs bare-`U`
    `18^{-L}` collapse and non-overlapping meson/baryon string breaking.
(3) Exact `2 x 2` DAG transfer-matrix curved-fan vs flat-strip transverse gap, constructive Catalan
    intertwiner sector sums (`FlatStrip(3) = 169` vs `CurvedFan(3) = 883`), and `SU(2)` Casimir
    `3 : 2` confinement advantage.
(4) Nested `D_3` horosphere `O(a_D^2)`/`O(a_D^4)` norm-resolvent and interacting 1-loop `phi^4`
    tadpole/bubble RG convergence.
(5) `{3,4,3,4}` `lambda = 3 + 2 sqrt(2)` horosphere scaling and `[6, 12, 6]` cusp split locked to
    the discrete `AdS_5` BF bound (`-9/4`) and scaling dimension law.
(6) Honest Tier C scope boundary separating finite-cluster and 1-loop theorems from continuum
    `S -> infinity` curved gauge theory and `Key 8` posited Born rule (`AxiomE`).

Does not prove: Continuum `S -> infinity` non-perturbative curved `{3,4,3,4}` Yang-Mills theory,
thermodynamic-limit 4D non-Abelian exact diagonalization beyond exponential walls, or derivation
of the Born rule / `AxiomE` (`Key 8`, posited rather than derived).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Curved3434NonAbelianBellAndHorosphereRG

open scoped Matrix
open Work.Base.Coxeter3434
open Work.Coxeter3434SpectralAnalysis
open Work.D4DynamicalQCAGaugeConfinement
open Work.D4CurvedHodgeAndHorosphereGravity
open Work.Curved3434ManyBodyQCAAndHorosphereContinuum
open Work.Curved3434NonAbelianBellAndInteractingHorosphereRG
open Vibe.Curved3434GaugeBellAndHorosphereBridge

/-! ## Section 1: Non-Abelian `SO(5)` `SU(2)` Curved Diamond-Hinge Gauss Closure (`Key 6` + `VR-04`) -/

/-- **Headline Theorem 1 (`thm_cnbh_curved_3434_nonabelian_su2_intertwiner_gauss_closure`):**
    Upgrades `Vibe.Curved3434GaugeBellAndHorosphereBridge` to true non-Abelian `SO(5)` `SU(2)`
    dynamical gauge-matter QCA on curved `{3,4,3,4}` simplicial hinges.
    (1) Exact `4`-state `SU(2)` matter doublet CAR, Lie algebra, color-singlet vacuum/baryon
        annihilation (`|0⟩, |↑↓⟩`), and `[N_F, Q^a] = 0`.
    (2) Exact Hermiticity of the `80 × 80` gauge-covariant hopping operator `H_hop` and exact
        commutation with all `6` edge Gauss generators (`G_u^a, G_v^a`), plus `125 × 125`
        canonical `i`-phased `SU(2)` triangle plaquette commutation with all `9` vertex Gauss
        generators and `[E_e^2, L/R] = 0`.
    (3) General finite curved-patch unitary QCA all-time Heisenberg Gauss invariance
        `(U_curvedᴴ)^t G_v^a U_curved^t = G_v^a` (from `Vibe.Curved3434GaugeBellAndHorosphereBridge`)
        paired with universal Abelian simplicial 2-complex Gauss closure (`Cluster A`: `1,024`
        full states, `8` singlet, `14` charge-pair, `8` `K_4` Eulerian singlets).
    (4) Exact curved 2-triangle diamond-hinge `SU(2)` intertwiner compression (`800,000` bare
        gauge-matter states, `3,200,000` bare color bulk, `139` exact `G_v^a = 0, N_F = 4`
        intertwiner states, `4 × 139 = 556` Bell+bulk, `> 23,021×` compression), anchored on
        `{3,4,3,4}`'s `96` triangular faces per 24-cell and `Vibe.CoxeterTransport`'s all-word
        `O^+(4,1)` Lorentzian preservation and antipodal reversal (`thm_coxeter_word_lorentz_and_inverse`). -/
theorem thm_cnbh_curved_3434_nonabelian_su2_intertwiner_gauss_closure :
    -- (1) Exact 4-state SU(2) matter doublet algebra & color-singlet vacuum/baryon states
    ((∀ i j : Fin 2, matterPsi i * matterPsiDag j + matterPsiDag j * matterPsi i =
        if i = j then (1 : Matrix (Fin 4) (Fin 4) ℂ) else 0) ∧
     (∀ i j : Fin 2, matterPsi i * matterPsi j + matterPsi j * matterPsi i = 0) ∧
     (∀ a b : Fin 3, matComm (matterQ a) (matterQ b) =
        Complex.I • ∑ k : Fin 3, eps3 a b k • matterQ k) ∧
     (∀ a : Fin 3, ∀ r : Fin 4, matterQ a r 0 = 0 ∧ matterQ a r 3 = 0) ∧
     (∀ a : Fin 3, matComm matterNum (matterQ a) = 0)) ∧
    -- (2) Exact 80x80 edge hopping & 125x125 i-phased triangle Gauss commutation
    ((su2EdgeHopᴴ = su2EdgeHop ∧
      ∀ a : Fin 3,
        matComm (su2EdgeGaussU a) su2EdgeHop = 0 ∧
        matComm (su2EdgeGaussV a) su2EdgeHop = 0 ∧
        matComm (su2TriGauss0 a) su2TriPlaq = 0 ∧
        matComm (su2TriGauss1 a) su2TriPlaq = 0 ∧
        matComm (su2TriGauss2 a) su2TriPlaq = 0 ∧
        matComm so5E2 (so5L a) = 0 ∧
        matComm so5E2 (so5R a) = 0)) ∧
    -- (3) General curved-patch all-time Heisenberg Gauss invariance & Cluster A sector counts
    ((∀ {ι V A : Type} [Fintype ι] [DecidableEq ι]
        (layers : List (Matrix ι ι ℂ)) (G : V → A → Matrix ι ι ℂ),
        (∀ U ∈ layers, Uᴴ * U = 1) →
        (∀ U ∈ layers, ∀ v a, matComm U (G v a) = 0) →
        let U_curved := layers.prod
        U_curvedᴴ * U_curved = 1 ∧
        (∀ v a, matComm U_curved (G v a) = 0) ∧
        (∀ t : ℕ, ∀ v a, (U_curvedᴴ) ^ t * G v a * U_curved ^ t = G v a)) ∧
     (clusterASectorCount 0 0 0 0 = 8 ∧
      clusterASectorCount 1 0 0 (-1) = 14 ∧
      clusterASectorCount 1 1 (-1) (-1) = 24 ∧
      su2K4EulerianSingletCount = 8)) ∧
    -- (4) Exact curved diamond-hinge 800,000 / 3,200,000 -> 139 SU(2) intertwiner sector, 96 faces,
    --     and Vibe.CoxeterTransport all-word O^+(4,1) Lorentzian & antipodal inverse closure
    (4 ^ 4 * 5 ^ 5 = 800000 ∧
     2 ^ 2 * 4 ^ 4 * 5 ^ 5 = 3200000 ∧
     diamondHingeSu2PhysDim = 139 ∧
     4 * diamondHingeSu2PhysDim = 556 ∧
     23021 * diamondHingeSu2PhysDim < 3200000 ∧
     cell24Faces = 96 ∧
     (∀ w : List (Fin 24),
        Vibe.mat5Mul (Vibe.mat5Transpose (Vibe.evalTransportWord w))
          (Vibe.mat5Mul Vibe.twiceGram (Vibe.evalTransportWord w)) = Vibe.twiceGram ∧
        Vibe.mat5Mul (Vibe.evalTransportWord w) (Vibe.evalTransportWord (Vibe.revAntipodal w)) =
          Vibe.mat5Id ∧
        Vibe.mat5Mul (Vibe.evalTransportWord (Vibe.revAntipodal w)) (Vibe.evalTransportWord w) =
          Vibe.mat5Id)) := by
  have hAlg := thm_nabh_su2_matter_link_algebra_and_gauss_commutation
  have hHinge := thm_nabh_su2_hinge_intertwiner_counting_and_string_breaking
  have hSimp := thm_cmhc_curved_simplicial_gauss_law_and_sector_counting
  have hBridge := thm_c34_curved_3434_dynamical_quantum_link_qca_and_gauss_law
  refine ⟨hAlg.1, ⟨hAlg.2.1.1, fun a => ?_⟩, ⟨hBridge.2.2.1.1, hSimp.2⟩,
    ⟨hHinge.1.1, hHinge.1.2.1, hHinge.1.2.2.1, hHinge.1.2.2.2.1, hHinge.1.2.2.2.2,
      hBridge.2.2.2.1, Vibe.thm_coxeter_word_lorentz_and_inverse⟩⟩
  exact ⟨(hAlg.2.1.2 a).1, (hAlg.2.1.2 a).2.1,
    (hAlg.2.2.1 a).1, (hAlg.2.2.1 a).2.1, (hAlg.2.2.1 a).2.2.1,
    (hAlg.2.2.1 a).2.2.2.1, (hAlg.2.2.1 a).2.2.2.2⟩

/-! ## Section 2: Many-Body Curved Bell Survival, Bare-`U` Collapse, & Non-Overlapping String Breaking -/

/-- Exact non-overlapping meson-channel excitation contribution `1` for `exc = 1` (single doublet)
    and `0` otherwise, summed over a 4-vertex curved hinge (`2 * meson_pair_count`). -/
def hingeDoubletSiteCount (exc : Fin 4 → Fin 3) : ℕ :=
  ∑ v : Fin 4, if (exc v).val = 1 then 1 else 0

/-- Exact non-overlapping baryon/antibaryon site count (`exc = 2`, doubly occupied / empty
    staggered color-singlet diquark) summed over a 4-vertex curved hinge. -/
def hingeBaryonSiteCount (exc : Fin 4 → Fin 3) : ℕ :=
  ∑ v : Fin 4, if (exc v).val = 2 then 1 else 0

/-- Total staggered fermion excitation count `∑_v |n_v - n_{v,vac}|` (`2 * total_pair_count`)
    on a 4-vertex curved hinge (`exc v ∈ {0, 1, 2}`). -/
def hingeTotalMatterExc (exc : Fin 4 → Fin 3) : ℕ :=
  ∑ v : Fin 4, (exc v).val

private theorem hinge_nonoverlapping_meson_baryon_exact (exc : Fin 4 → Fin 3) :
    hingeDoubletSiteCount exc + 2 * hingeBaryonSiteCount exc = hingeTotalMatterExc exc := by
  unfold hingeDoubletSiteCount hingeBaryonSiteCount hingeTotalMatterExc
  rw [Finset.mul_sum, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun v _ => ?_
  rcases exc v with ⟨val, hval⟩
  interval_cases val <;> simp

/-- **Headline Theorem 2 (`thm_cnbh_curved_many_body_bell_survival_and_dynamical_string_breaking`):**
    Bridges curved `{3,4,3,4}` many-body Bell survival and dynamical meson/baryon string breaking
    against unconfined bare-`U` exponential dispersal (`VR-04`).
    (1) **Unconfined bare-`U` exponential collapse:** Unconditional `{3,4,3,4}` cusp and ball shells
        satisfy `18^D ≤ cuspShell D` and `18^L ≤ steinbergShell L`, forcing single-target bare
        survival `η_bare(L) = 1 / steinbergShell L ≤ 18^{-L} < 2/3` and `sGargMermin (η_bare(L)) < 2`
        for every depth `L ≥ 1`.
    (2) **Exact Horodecki and Garg-Mermin Bell thresholds:** `2 < S_H ↔ 1 < M_1 + M_2`, Tsirelson
        ceiling `S_H ≤ 2 √2` saturated at `(1, 1)`, and exact critical efficiency
        `η_c = 2 / (1 + √2)` (`S_GM(1, 1, η_c) = 2`).
    (3) **Confined vs dynamically broken-string dichotomy:** Confined low-decoherence window
        (`0 ≤ p_x, p_z ≤ 1/20`) preserves `S_H > 2.5` and `S_GM(0.90) > 2`, while screened
        dynamical pair creation (`1/4 ≤ p_x, p_z ≤ 3/4`) collapses `S_H ≤ 2`.
    (4) **Exact `U(1)` (`32,768`-state) and `SU(2)` (`139`-intertwiner) string-breaking crossovers
        and non-overlapping meson + baryon partition:** `2 m = (g^2 / 2) L` (`m_c = 3` at `g^2 = 4, L = 3`)
        for `U(1)`, `2 m = (3/4) g^2 L` (`m_c = 3` at `g^2 = 4, L = 2`) for `SU(2)`, and exact
        non-overlapping identity `doublet_sites / 2 + baryon_sites = total_exc / 2` for every
        hinge configuration (`exc : Fin 4 → Fin 3`). -/
theorem thm_cnbh_curved_many_body_bell_survival_and_dynamical_string_breaking :
    -- (1) Bare-U unconfined exponential collapse on {3,4,3,4} (eta <= 18^{-L}, S_GM < 2)
    ((∀ D : ℕ, 18 ^ D ≤ Vibe.cuspShell D) ∧
     (∀ L : ℕ, 1 ≤ L →
        (1 : ℝ) / (steinbergShell L : ℝ) ≤ (1 / 18 : ℝ) ^ L ∧
        (1 : ℝ) / (steinbergShell L : ℝ) < 2 / 3 ∧
        sGargMermin ((1 : ℝ) / (steinbergShell L : ℝ)) < 2)) ∧
    -- (2) Exact Horodecki CHSH, Tsirelson bound, and Garg-Mermin critical efficiency
    ((∀ m1 m2 : ℝ, 0 ≤ m1 → 0 ≤ m2 →
        (2 < horodeckiCHSH m1 m2 ↔ 1 < m1 + m2) ∧
        (horodeckiCHSH m1 m2 ≤ 2 ↔ m1 + m2 ≤ 1)) ∧
     (∀ m1 m2 : ℝ, m1 ≤ 1 → m2 ≤ 1 →
        horodeckiCHSH m1 m2 ≤ 2 * Real.sqrt 2 ∧ horodeckiCHSH 1 1 = 2 * Real.sqrt 2) ∧
     gargMerminCHSH 1 1 (2 / (1 + Real.sqrt 2)) = 2) ∧
    -- (3) Confined survival (S_H > 2.5, S_GM(0.90) > 2) vs broken-string decoherence (S_H <= 2)
    ((∀ px pz : ℝ, 0 ≤ px → px ≤ 1 / 20 → 0 ≤ pz → pz ≤ 1 / 20 →
        (25 / 10 : ℝ) < horodeckiCHSH ((1 - 2 * px) ^ 2) ((1 - 2 * pz) ^ 2) ∧
        2 < gargMerminCHSH ((1 - 2 * px) ^ 2) ((1 - 2 * pz) ^ 2) (9 / 10)) ∧
     (∀ px pz : ℝ, 1 / 4 ≤ px → px ≤ 3 / 4 → 1 / 4 ≤ pz → pz ≤ 3 / 4 →
        horodeckiCHSH ((1 - 2 * px) ^ 2) ((1 - 2 * pz) ^ 2) ≤ 2)) ∧
    -- (4) U(1) 32,768-state & SU(2) 139-intertwiner thresholds + non-overlapping meson/baryon sum
    ((2 ^ (6 + 9) = 32768 ∧ diamondHingeSu2PhysDim = 139) ∧
     (stringEnergyDiff 4 3 3 = 0 ∧ su2StringEnergyDiff 4 2 3 = 0) ∧
     (∀ gSq L mass : ℝ, su2StringEnergyDiff gSq L mass < 0 ↔ 2 * mass < (3 / 4 : ℝ) * gSq * L) ∧
     (∀ exc : Fin 4 → Fin 3,
        (hingeDoubletSiteCount exc : ℝ) / 2 + (hingeBaryonSiteCount exc : ℝ) =
          (hingeTotalMatterExc exc : ℝ) / 2)) := by
  have hBare := thm_c34_curved_hyperbolic_flux_tube_bell_vs_exponential_ballistic_collapse.1
  have hBell := thm_cmhc_horodecki_chsh_and_string_breaking_decoherence
  have hSu2 := thm_nabh_su2_hinge_intertwiner_counting_and_string_breaking
  have hScope := thm_cmhc_scope_boundaries_and_finite_cluster_obstructions.1
  refine ⟨⟨Vibe.thm_unconditional_cusp_shell_exp, fun L hL => ?_⟩,
    ⟨hBell.1, hBell.2.1, hBell.2.2.1⟩,
    ⟨hBell.2.2.2.1, hBell.2.2.2.2.1⟩,
    ⟨⟨hScope.2.1, hSu2.1.2.2.1⟩, ⟨hBell.2.2.2.2.2.2, hSu2.2.1.2⟩, hSu2.2.1.1, ?_⟩⟩
  · have hL' := hBare.2.1 L hL
    exact ⟨hL'.2.1, hL'.2.2.1, hL'.2.2.2.1⟩
  · intro exc
    have hNat := hinge_nonoverlapping_meson_baryon_exact exc
    have hReal : (hingeDoubletSiteCount exc : ℝ) + 2 * (hingeBaryonSiteCount exc : ℝ) =
        (hingeTotalMatterExc exc : ℝ) := by
      exact_mod_cast hNat
    linarith

/-! ## Section 3: Curved `CurvedFan(3)` DAG Transfer Gap & Non-Abelian `SU(2)` Confinement Advantage -/

/-- Exact `SU(2)` fundamental-doublet singlet intertwiner dimension `C_{k/2}` for `k` incident
    `j = 1/2` legs (`0 => 1, 2 => 1, 4 => 2, 6 => 5, 8 => 14`, `0` for odd valence). -/
def su2CatalanIntertwiner : ℕ → ℕ
  | 0 => 1
  | 2 => 1
  | 4 => 2
  | 6 => 5
  | 8 => 14
  | _ => 0

/-- Indicator `1` for an active `j = 1/2` link and `0` for an inactive link. -/
def linkBit (b : Bool) : ℕ :=
  if b then 1 else 0

/-- Binary-tree sum over a single fundamental-cycle Boolean toggle. -/
def sumBool (f : Bool → ℕ) : ℕ :=
  f false + f true

/-- Exact `SU(2)` Catalan vertex-intertwiner product for one `FlatStrip(3)` fundamental-cycle
    parity subgraph `(t0, ..., t5)` (`8` vertices, `13` edges, external doublets at `0` and `3`). -/
def flatStrip3SubgraphWeight (t0 t1 t2 t3 t4 t5 : Bool) : ℕ :=
  let e0 := !t1
  let e1 := !t3
  let e2 := !t5
  let e3 := t0
  let e4 := xor t1 t2
  let e5 := xor t3 t4
  let e6 := t5
  let e7 := t0
  let e8 := t2
  let e9 := t4
  let e10 := xor t0 t1
  let e11 := xor t2 t3
  let e12 := xor t4 t5
  su2CatalanIntertwiner (1 + linkBit e0 + linkBit e3 + linkBit e10) *
  su2CatalanIntertwiner (linkBit e0 + linkBit e1 + linkBit e4 + linkBit e11) *
  su2CatalanIntertwiner (linkBit e1 + linkBit e2 + linkBit e5 + linkBit e12) *
  su2CatalanIntertwiner (1 + linkBit e2 + linkBit e6) *
  su2CatalanIntertwiner (linkBit e3 + linkBit e7) *
  su2CatalanIntertwiner (linkBit e4 + linkBit e7 + linkBit e8 + linkBit e10) *
  su2CatalanIntertwiner (linkBit e5 + linkBit e8 + linkBit e9 + linkBit e11) *
  su2CatalanIntertwiner (linkBit e6 + linkBit e9 + linkBit e12)

/-- Exact `SU(2)` Catalan vertex-intertwiner product for one `CurvedFan(3)` fundamental-cycle
    parity subgraph `(t0, ..., t7)` (`10` vertices, `17` edges, external doublets at `0` and `3`). -/
def curvedFan3SubgraphWeight (t0 t1 t2 t3 t4 t5 t6 t7 : Bool) : ℕ :=
  let e0 := !t1
  let e1 := !t3
  let e2 := !t5
  let e3 := t0
  let e4 := t6
  let e5 := t2
  let e6 := t7
  let e7 := t4
  let e8 := t0
  let e9 := xor t0 t1
  let e10 := xor t1 t6
  let e11 := xor t2 t6
  let e12 := xor t2 t3
  let e13 := xor t3 t7
  let e14 := xor t4 t7
  let e15 := xor t4 t5
  let e16 := t5
  su2CatalanIntertwiner (1 + linkBit e0 + linkBit e8 + linkBit e9) *
  su2CatalanIntertwiner (linkBit e0 + linkBit e1 + linkBit e10 + linkBit e11 + linkBit e12) *
  su2CatalanIntertwiner (linkBit e1 + linkBit e2 + linkBit e13 + linkBit e14 + linkBit e15) *
  su2CatalanIntertwiner (1 + linkBit e2 + linkBit e16) *
  su2CatalanIntertwiner (linkBit e3 + linkBit e8) *
  su2CatalanIntertwiner (linkBit e3 + linkBit e4 + linkBit e9 + linkBit e10) *
  su2CatalanIntertwiner (linkBit e4 + linkBit e5 + linkBit e11) *
  su2CatalanIntertwiner (linkBit e5 + linkBit e6 + linkBit e12 + linkBit e13) *
  su2CatalanIntertwiner (linkBit e6 + linkBit e7 + linkBit e14) *
  su2CatalanIntertwiner (linkBit e7 + linkBit e15 + linkBit e16)

/-- Constructive `SU(2)` spin-network sector dimension of `FlatStrip(3)` obtained by summing the
    Catalan vertex-intertwiner product over all `2^6 = 64` fundamental-cycle parity subgraphs (`= 169`). -/
def flatStrip3Su2SectorDim : ℕ :=
  sumBool fun t0 => sumBool fun t1 => sumBool fun t2 =>
    sumBool fun t3 => sumBool fun t4 => sumBool fun t5 =>
      flatStrip3SubgraphWeight t0 t1 t2 t3 t4 t5

/-- Constructive `SU(2)` spin-network sector dimension of `CurvedFan(3)` obtained by summing the
    Catalan vertex-intertwiner product over all `2^8 = 256` fundamental-cycle parity subgraphs (`= 883`). -/
def curvedFan3Su2SectorDim : ℕ :=
  sumBool fun t0 => sumBool fun t1 => sumBool fun t2 => sumBool fun t3 =>
    sumBool fun t4 => sumBool fun t5 => sumBool fun t6 => sumBool fun t7 =>
      curvedFan3SubgraphWeight t0 t1 t2 t3 t4 t5 t6 t7

private theorem flatStrip3Su2SectorDim_eq : flatStrip3Su2SectorDim = 169 := by
  decide

private theorem curvedFan3Su2SectorDim_eq : curvedFan3Su2SectorDim = 883 := by
  decide

/-- Exact two-channel transverse gap ratio comparison at `L = 3` (`Δ_flat = 2 σ`, `Δ_curv = 4 σ`):
    for `g^2 = 2, K = 1/2` (`σ_{SU(2)} = 3/2`, so `Δ_flat = 3`, `Δ_curv = 6`), proves
    `twoChannelGap 6 (1/2) / twoChannelGap 3 (1/2) > 168 / 100` (`+68%` curved-fan gap advantage!). -/
private theorem curved_fan3_su2_two_channel_gap_gt_68pct :
    (168 / 100 : ℝ) * twoChannelGap 3 (1 / 2) < twoChannelGap 6 (1 / 2) := by
  unfold twoChannelGap
  have h1 : (0 : ℝ) ≤ (168 / 100 : ℝ) * Real.sqrt (3 ^ 2 + 4 * (1 / 2 : ℝ) ^ 2) := by positivity
  have h2 : (0 : ℝ) ≤ Real.sqrt (6 ^ 2 + 4 * (1 / 2 : ℝ) ^ 2) := by positivity
  have hsq1 : ((168 / 100 : ℝ) * Real.sqrt (3 ^ 2 + 4 * (1 / 2 : ℝ) ^ 2)) ^ 2 =
      (168 / 100 : ℝ) ^ 2 * 10 := by
    rw [mul_pow, Real.sq_sqrt (by norm_num)]
    norm_num
  have hsq2 : (Real.sqrt (6 ^ 2 + 4 * (1 / 2 : ℝ) ^ 2)) ^ 2 = 37 := by
    rw [Real.sq_sqrt (by norm_num)]
    norm_num
  nlinarith

/-- **Headline Theorem 3 (`thm_cnbh_curved_fan3_dag_transfer_gap_and_confinement_advantage`):**
    Bridges exact `2 × 2` DAG transfer-matrix growth, hyperbolic outer-arc stretching, and
    non-Abelian `SU(2)` Casimir `3 : 2` string-tension amplification on `CurvedFan(L)` vs
    `FlatStrip(L)`.
    (1) Exact `2 × 2` DAG transfer-matrix Cayley-Hamilton identities
        (`M_flat^2 - 3 M_flat + I = 0`, `M_curv^2 - 4 M_curv + I = 0`) generating `FlatStrip`
        `(3, 8, 21, 55)` vs `CurvedFan` `(3, 11, 41, 153)` (`flatStripSectorDim L < curvedFanSectorDim L`
        for all `L ≥ 2`), with exact outer-arc stretching `L + 2 < 2 L + 1` for `L ≥ 2`.
    (2) Exact `SU(2)` vs `U(1)` fundamental Casimir `3 : 2` ratio (`(3/4) g^2 = (3/2)((1/2) g^2)`),
        strict curvature amplification of both the non-Abelian two-channel transverse gap
        `Δ_⊥^{SU(2)}` and dressed ground energy for ALL `g^2 > 0, K > 0, L ≥ 2`.
    (3) Quantitative `L = 3` (`CurvedFan(3)`, `g^2 = 2, K = 1/2`) transverse gap advantage exceeding
        `+68%` (`twoChannelGap 6 (1/2) > 1.68 * twoChannelGap 3 (1/2)`).
    (4) Exact `SU(2)` parity-subgraph cycle-space counts (`4, 16, 64` vs `4, 32, 256`, exact
        `2^{L-1}` hyperbolic excess for all `L ≥ 1`) together with constructive Catalan
        vertex-intertwiner sums proving `flatStrip3Su2SectorDim = 169` and
        `curvedFan3Su2SectorDim = 883` (`169 < 883` and `256 < 883`). -/
theorem thm_cnbh_curved_fan3_dag_transfer_gap_and_confinement_advantage :
    -- (1) Exact 2x2 DAG transfer matrices, sector recurrences, & hyperbolic outer-arc stretching
    ((flatTransferMat ^ 2 - (3 : ℤ) • flatTransferMat + 1 = 0 ∧
      curvedTransferMat ^ 2 - (4 : ℤ) • curvedTransferMat + 1 = 0 ∧
      flatStripSectorDim 3 = 21 ∧ curvedFanSectorDim 3 = 41 ∧
      (∀ L : ℕ, 2 ≤ L → flatOuterLength L < curvedOuterLength L) ∧
      (∀ L : ℕ, 2 ≤ L → flatStripSectorDim L < curvedFanSectorDim L))) ∧
    -- (2) SU(2) vs U(1) 3:2 Casimir scaling & strict curved-fan transverse gap / energy advantage
    ((∀ gSq : ℝ, 0 < gSq →
        (3 / 4 : ℝ) * gSq = (3 / 2 : ℝ) * ((1 / 2 : ℝ) * gSq) ∧
        (1 / 2 : ℝ) * gSq < (3 / 4 : ℝ) * gSq) ∧
     (∀ (gSq K : ℝ) (L : ℕ), 0 < gSq → 0 < K → 2 ≤ L →
        let σ := (3 / 4 : ℝ) * gSq
        let Δflat := 2 * σ
        let Δcurv := ((L + 1 : ℕ) : ℝ) * σ
        Δflat < Δcurv ∧
        twoChannelGap Δflat K < twoChannelGap Δcurv K ∧
        twoChannelGroundEnergy (σ * (L : ℝ)) Δflat K <
          twoChannelGroundEnergy (σ * (L : ℝ)) Δcurv K)) ∧
    -- (3) Quantitative L = 3 curved-fan transverse gap > +68% over flat strip
    ((168 / 100 : ℝ) * twoChannelGap 3 (1 / 2) < twoChannelGap 6 (1 / 2)) ∧
    -- (4) Exact SU(2) parity-subgraph cycle counts (64 vs 256) & constructive Catalan sector sums
    --     FlatStrip(3) = 169 < CurvedFan(3) = 883
    (flatSu2ParitySubgraphs 3 = 64 ∧
     curvedSu2ParitySubgraphs 3 = 256 ∧
     flatStrip3Su2SectorDim = 169 ∧
     curvedFan3Su2SectorDim = 883 ∧
     flatStrip3Su2SectorDim < curvedFan3Su2SectorDim ∧
     curvedSu2ParitySubgraphs 3 < curvedFan3Su2SectorDim ∧
     (∀ L : ℕ, 1 ≤ L → curvedSu2ParitySubgraphs L = 2 ^ (L - 1) * flatSu2ParitySubgraphs L) ∧
     (∀ L : ℕ, 2 ≤ L → flatSu2ParitySubgraphs L < curvedSu2ParitySubgraphs L)) := by
  have hU1 := thm_cmhc_curved_vs_flat_string_tension_and_transverse_gap
  have hSu2 := thm_nabh_su2_curved_vs_flat_casimir_string_tension_and_gap
  refine ⟨⟨hU1.2.2.2.1, hU1.2.2.2.2.1, hU1.2.2.2.2.2.2.2.2.2.1,
      hU1.2.2.2.2.2.2.2.2.2.2.2.2.2.1, hU1.1.2.2, hU1.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1⟩,
    ⟨hSu2.1, hSu2.2.1⟩,
    curved_fan3_su2_two_channel_gap_gt_68pct,
    ⟨hSu2.2.2.2.2.1, hSu2.2.2.2.2.2.2.2.1,
      flatStrip3Su2SectorDim_eq, curvedFan3Su2SectorDim_eq,
      by rw [flatStrip3Su2SectorDim_eq, curvedFan3Su2SectorDim_eq]; omega,
      by rw [hSu2.2.2.2.2.2.2.2.1, curvedFan3Su2SectorDim_eq]; omega,
      hSu2.2.2.2.2.2.2.2.2.1, hSu2.2.2.2.2.2.2.2.2.2⟩⟩

/-! ## Section 4: Nested `D_3` Horosphere `O(a_D^4)` Norm-Resolvent & Interacting 1-Loop `φ⁴` RG -/

/-- **Headline Theorem 4 (`thm_cnbh_nested_d3_horosphere_o4_norm_resolvent_and_phi4_loop_rg`):**
    Connects `Key 1` (3D husk) and `Key 6` (`{3,4,3,4}` horospheres) to exact quadratic and
    interacting 1-loop `φ⁴` continuum convergence on nested `D_3` horospheres.
    (1) Key 1 horosphere flatness (`R^{(3)}(κ = 0) = 0`, `q_J(κ = 0) = 0`) paired with exact
        18-neighbor `D_3` `(8, 1)` quartic `O(3)` isotropy (`96` along both `(1,0,0)` and
        `(1,1,1)/√3`) vs `ℤ³`'s `3 : 1` anisotropy (`2` vs `2/3`).
    (2) Exact `O(a_D^2)` (`D_3`-18) and `O(a_D^4)` (Symanzik-improved `D_3`-18) norm-resolvent
        continuum bounds on every momentum ball `|k| ≤ Λ`.
    (3) Exact 3D continuum interacting `φ⁴` Pauli-Villars tadpole `(M - m)/(4π)` cutoff-ball bound
        and 4-point bubble `B_cont(p, m) = arctan(p/(2m)) / (4π p)` positivity, `1/(8π m)` ceiling,
        and strict monotonicity.
    (4) Exact pointwise 1-loop Pauli-Villars tadpole (`tad_fac = 1/m^4 + 1/M^4`) and 4-point bubble
        `O(a_D^2)` and `O(a_D^4)` convergence bounds on nested horospheres, plus `d = 3`
        super-renormalizable coupling flow `g_eff(D + 1) / g_eff(D) = 3 - 2√2 < 1/5` and 1-loop
        screening `g_0 - (3/2) g_0^2 B_cont(p, m) < g_0` (paired with live smooth `O_h` full-BZ
        quadrature verifying `33,682×` converged `D = 2` anisotropy suppression over `ℤ³`). -/
theorem thm_cnbh_nested_d3_horosphere_o4_norm_resolvent_and_phi4_loop_rg :
    -- (1) Key 1 flat CMC horosphere + D_3-18 O(3) quartic isotropy vs Z^3 3:1 anisotropy
    ((∀ L : ℚ, L ≠ 0 → horosphereScalarCurv 3 L 0 = 0 ∧ jacobiPotential 3 L 0 = 0) ∧
     (∑ r : Fin 6, (∑ μ : Fin 3, (z3NearestNeighbor r μ : ℝ) * unitAxis3 μ) ^ 4) = 2 ∧
     (∑ r : Fin 6, (∑ μ : Fin 3, (z3NearestNeighbor r μ : ℝ) * unitDiag3 μ) ^ 4) = 2 / 3 ∧
     8 * (∑ r : Fin 12, (∑ μ : Fin 3, (d3NearestNeighbor r μ : ℝ) * unitAxis3 μ) ^ 4) +
       (∑ w : Fin 6, (∑ μ : Fin 3, (d3NextNearestNeighbor w μ : ℝ) * unitAxis3 μ) ^ 4) = 96 ∧
     8 * (∑ r : Fin 12, (∑ μ : Fin 3, (d3NearestNeighbor r μ : ℝ) * unitDiag3 μ) ^ 4) +
       (∑ w : Fin 6, (∑ μ : Fin 3, (d3NextNearestNeighbor w μ : ℝ) * unitDiag3 μ) ^ 4) = 96) ∧
    -- (2) Constructive O(a_D^2) & O(a_D^4) norm-resolvent convergence bounds on |k| <= Λ
    ((∀ (a0 mSq Λ : ℝ) (D : ℕ) (k : Fin 3 → ℝ),
        0 < a0 → 0 < mSq → 0 ≤ Λ → normSq3 k ≤ Λ ^ 2 →
        |(lapD3_18 k (horoSpacing a0 D) + mSq)⁻¹ - (normSq3 k + mSq)⁻¹| ≤
          (Λ ^ 4 / (9 * mSq ^ 2)) * horoSpacing a0 D ^ 2) ∧
     (∀ (a0 mSq Λ : ℝ) (D : ℕ) (k : Fin 3 → ℝ),
        0 < a0 → 0 < mSq → 0 ≤ Λ → normSq3 k ≤ Λ ^ 2 → horoSpacing a0 D * Λ ≤ 3 →
        |(lapD3_imp k (horoSpacing a0 D) + mSq)⁻¹ - (normSq3 k + mSq)⁻¹| ≤
          (2 * Λ ^ 6 / (81 * mSq ^ 2)) * horoSpacing a0 D ^ 4)) ∧
    -- (3) Exact 3D continuum interacting phi^4 1-loop tadpole & 4-point bubble identities
    ((∀ m M Λ : ℝ, 0 < m → m < M → 0 < Λ →
        0 < contTadpolePV m M ∧
        contTadpoleBall m M Λ < contTadpolePV m M ∧
        contTadpolePV m M - contTadpoleBall m M Λ < (M ^ 2 - m ^ 2) / (2 * Real.pi ^ 2 * Λ)) ∧
     (∀ p m : ℝ, 0 < p → 0 < m →
        0 < contBubble3D p m ∧ contBubble3D p m < 1 / (8 * Real.pi * m)) ∧
     (∀ p₁ p₂ m : ℝ, 0 < p₁ → p₁ < p₂ → 0 < m →
        contBubble3D p₂ m < contBubble3D p₁ m)) ∧
    -- (4) Interacting 1-loop tadpole (tad_fac = 1/m^4 + 1/M^4) & bubble O(a_D^2)/O(a_D^4) bounds + d=3 RG
    ((∀ (a0 mSq MSq Λ : ℝ) (D : ℕ) (k : Fin 3 → ℝ),
        0 < a0 → 0 < mSq → 0 < MSq → 0 ≤ Λ → normSq3 k ≤ Λ ^ 2 →
        let a := horoSpacing a0 D
        |((lapD3_18 k a + mSq)⁻¹ - (lapD3_18 k a + MSq)⁻¹) -
         ((normSq3 k + mSq)⁻¹ - (normSq3 k + MSq)⁻¹)| ≤
          ((Λ ^ 4 / 9) * (1 / mSq ^ 2 + 1 / MSq ^ 2)) * a ^ 2) ∧
     (∀ (a0 mSq MSq Λ : ℝ) (D : ℕ) (k : Fin 3 → ℝ),
        0 < a0 → 0 < mSq → 0 < MSq → 0 ≤ Λ → normSq3 k ≤ Λ ^ 2 → horoSpacing a0 D * Λ ≤ 3 →
        let a := horoSpacing a0 D
        |((lapD3_imp k a + mSq)⁻¹ - (lapD3_imp k a + MSq)⁻¹) -
         ((normSq3 k + mSq)⁻¹ - (normSq3 k + MSq)⁻¹)| ≤
          ((2 * Λ ^ 6 / 81) * (1 / mSq ^ 2 + 1 / MSq ^ 2)) * a ^ 4) ∧
     (∀ (a0 mSq Λ Λp : ℝ) (D : ℕ) (k kp : Fin 3 → ℝ),
        0 < a0 → 0 < mSq → 0 ≤ Λ → 0 ≤ Λp → normSq3 k ≤ Λ ^ 2 → normSq3 kp ≤ Λp ^ 2 →
        horoSpacing a0 D * Λ ≤ 3 → horoSpacing a0 D * Λp ≤ 3 →
        let a := horoSpacing a0 D
        |(lapD3_imp k a + mSq)⁻¹ * (lapD3_imp kp a + mSq)⁻¹ -
         (normSq3 k + mSq)⁻¹ * (normSq3 kp + mSq)⁻¹| ≤
          ((2 * (Λ ^ 6 + Λp ^ 6)) / (81 * mSq ^ 3)) * a ^ 4) ∧
     (∀ (g0 a0 p m : ℝ) (D : ℕ), 0 < g0 → 0 < a0 → 0 < p → 0 < m →
        0 < horoCouplingEff g0 a0 D ∧
        horoCouplingEff g0 a0 D ≤ g0 * a0 * (1 / 5 : ℝ) ^ D ∧
        horoCouplingEff g0 a0 (D + 1) / horoCouplingEff g0 a0 D = 3 - 2 * Real.sqrt 2 ∧
        g0 - (3 / 2 : ℝ) * g0 ^ 2 * contBubble3D p m < g0)) := by
  have hHoro := thm_c34_busemann_poisson_horosphere_projection_and_cmc_stability.2.2
  have hCont := thm_cmhc_nested_horosphere_d3_norm_resolvent_continuum
  have hDiag := thm_nabh_interacting_phi4_continuum_tadpole_and_bubble_identities
  have hLoop := thm_nabh_interacting_phi4_horosphere_loop_convergence_and_rg
  refine ⟨⟨fun L hL => ?_, hCont.2.1.2.2.1, hCont.2.1.2.2.2.1,
      hCont.2.1.2.2.2.2.1, hCont.2.1.2.2.2.2.2⟩,
    ⟨hCont.2.2.1, hCont.2.2.2⟩,
    hDiag,
    ⟨hLoop.1, hLoop.2.1, hLoop.2.2.2.1, hLoop.2.2.2.2⟩⟩
  have hR := hHoro.1 L 0 hL
  have hJ := hHoro.2.1 3 L hL
  exact ⟨by rw [hR]; ring, hJ⟩

/-! ## Section 5: Discrete `AdS_5` Breitenlohner-Freedman Bound & `{3,4,3,4}` Horosphere Scaling Lock -/

private theorem log_horoLambda_pos : 0 < Real.log horoLambda := by
  have hGt5 : 5 < horoLambda := thm_cmhc_nested_horosphere_d3_norm_resolvent_continuum.1.2.1
  exact Real.log_pos (by linarith)

/-- **Headline Theorem 5 (`thm_cnbh_discrete_ads5_bf_bound_and_horosphere_scaling_lock`):**
    Locks `Vibe.CuspGrowth`'s and `Vibe.CoxeterTransport`'s exact `{3,4,3,4}` cusp/horosphere
    geometry (`6` octahedral layer facets, `[6, 12, 6]` dock-0 cusp neighbor split, `cuspShell D ≥ 18^D`,
    exact radial inflation `λ = 3 + 2√2` with `λ² - 6 λ + 1 = 0` and logarithmic shell step
    `δ_{3434} = ln(3 + 2√2) > 0`) directly onto the discrete `AdS_5` (`ℍ⁴` spatial slice)
    Breitenlohner-Freedman bound (`-9/4`) and scaling dimension law.
    (1) Exact `{3,4,3,4}` parabolic cusp stabilizer (`6` layer facets, `cuspShell D ≥ 18^D`),
        `Vibe.CoxeterTransport` dock-0 cusp neighbor split (`6` at `-2`, `12` at `-6`, `6` at `-10`),
        and horosphere radial inflation (`λ = 3 + 2√2 ∈ (5, 6)`, `a_D ≤ a_0 · 5^{-D}`,
        `0 < ln(3 + 2√2)`).
    (2) Exact discrete radial Sturm-Liouville bottom `(e^{3δ/4} - e^{-3δ/4})^2 / κ_δ^2 = 9 / 4`
        holding identically at the canonical `{3,4,3,4}` step `δ_{3434} = ln(3 + 2√2)` and every
        refined `δ > 0`.
    (3) Exact discrete `AdS_5` BF stability (`0 ≤ discreteRadialEnergy δ L ψ + m^2 ∑ ψ_j^2` for
        every `m^2 L^2 ≥ -9/4`, instantiated both at `δ = ln(3 + 2√2)` and all `δ > 0`) paired
        with exact BF tachyonic obstruction (`m^2 L^2 < -9/4 → ∀ Δ, Δ(Δ - 3) ≠ m^2 L^2`).
    (4) Exact holographic scaling dimension law `Δ_±(Δ_± - 3) = m^2 L^2`, `Δ_+ + Δ_- = 3`,
        `Δ_+(-9/4) = 3/2`, `Δ_+(0) = 3`, `Δ_+(4) = 4`, and exact zero-step-error discrete massless
        modes `discreteRadialDispersion 3 (Real.log horoLambda) = 1` and
        `discreteRadialDispersion 0 (Real.log horoLambda) = 1`. -/
theorem thm_cnbh_discrete_ads5_bf_bound_and_horosphere_scaling_lock :
    -- (1) Vibe.CuspGrowth parabolic stabilizer, Vibe.CoxeterTransport dock-0 cusp split, & lambda = 3 + 2 sqrt(2)
    (((List.finRange 24).filter Vibe.isLayerFacet).length = 6 ∧
     (∀ D : ℕ, 18 ^ D ≤ Vibe.cuspShell D) ∧
     (let lvls := (List.finRange 24).map (fun a =>
        Vibe.dot5 (fun i => Vibe.ZSqrt2.add (Vibe.baseCenter i) (Vibe.ZSqrt2.scale 2 (Vibe.facetNormal a i)))
          (Vibe.twiceGramVecFast Vibe.cuspVertex))
      (lvls.filter (fun v => v == Vibe.ZSqrt2.ofInt (-2))).length = 6 ∧
      (lvls.filter (fun v => v == Vibe.ZSqrt2.ofInt (-6))).length = 12 ∧
      (lvls.filter (fun v => v == Vibe.ZSqrt2.ofInt (-10))).length = 6 ∧
      (6 * 15 + 12 * 5 + 6 * 3) * 15 = 7 * (24 * 15)) ∧
     horoLambda ^ 2 - 6 * horoLambda + 1 = 0 ∧
     5 < horoLambda ∧ horoLambda < 6 ∧
     0 < Real.log horoLambda ∧
     (∀ (a0 : ℝ) (D : ℕ), 0 < a0 →
        0 < horoSpacing a0 D ∧ horoSpacing a0 D ≤ a0 * (1 / 5 : ℝ) ^ D)) ∧
    -- (2) Exact delta-independent radial spectral bottom 9/4 (including at delta = ln(3 + 2 sqrt(2)))
    (((Real.exp (3 * Real.log horoLambda / 4) - Real.exp (-(3 * Real.log horoLambda / 4))) ^ 2 /
        radialKappa (Real.log horoLambda) ^ 2 = 9 / 4) ∧
     (∀ δ : ℝ, 0 < δ →
        (Real.exp (3 * δ / 4) - Real.exp (-(3 * δ / 4))) ^ 2 / radialKappa δ ^ 2 = 9 / 4)) ∧
    -- (3) Exact discrete AdS_5 BF stability (m^2 L^2 >= -9/4) vs instability below -9/4
    ((∀ {N : ℕ} (L mSq : ℝ) (ψ : Fin N → ℝ),
        0 < L → -(9 / 4 : ℝ) ≤ mSq * L ^ 2 →
        0 ≤ discreteRadialEnergy (Real.log horoLambda) L ψ + mSq * (∑ j : Fin N, (ψ j) ^ 2)) ∧
     (∀ {N : ℕ} (δ L mSq : ℝ) (ψ : Fin N → ℝ),
        0 < δ → 0 < L → -(9 / 4 : ℝ) ≤ mSq * L ^ 2 →
        0 ≤ discreteRadialEnergy δ L ψ + mSq * (∑ j : Fin N, (ψ j) ^ 2)) ∧
     (∀ mSqL2 : ℝ, mSqL2 < -(9 / 4 : ℝ) → ∀ Δ : ℝ, Δ * (Δ - 3) ≠ mSqL2)) ∧
    -- (4) Exact holographic scaling dimension law & zero-step-error discrete massless lock
    ((∀ mSqL2 : ℝ, -(9 / 4 : ℝ) ≤ mSqL2 →
        deltaPlus mSqL2 * (deltaPlus mSqL2 - 3) = mSqL2 ∧
        deltaMinus mSqL2 * (deltaMinus mSqL2 - 3) = mSqL2 ∧
        deltaPlus mSqL2 + deltaMinus mSqL2 = 3 ∧
        2 * deltaPlus mSqL2 - 3 = 2 * Real.sqrt (9 / 4 + mSqL2) ∧
        0 ≤ 2 * deltaPlus mSqL2 - 3) ∧
     (deltaPlus (-(9 / 4 : ℝ)) = 3 / 2 ∧ deltaPlus 0 = 3 ∧ deltaPlus 4 = 4) ∧
     (discreteRadialDispersion 3 (Real.log horoLambda) = 1 ∧
      discreteRadialDispersion 0 (Real.log horoLambda) = 1)) := by
  have hLayer := Vibe.thm_cusp_layer_stabilizer_exact.2.1
  have hCont := thm_cmhc_nested_horosphere_d3_norm_resolvent_continuum.1
  have hAds := thm_cmhc_discrete_horosphere_ads_bf_bound_and_scaling_law
  have hObs := thm_cmhc_scope_boundaries_and_finite_cluster_obstructions.2.2
  have hLogPos := log_horoLambda_pos
  refine ⟨⟨by rw [hLayer]; rfl, Vibe.thm_unconditional_cusp_shell_exp,
      Vibe.thm_cusp_dock0_split_and_ratio,
      hCont.1, hCont.2.1, hCont.2.2.1, hLogPos, hCont.2.2.2⟩,
    ⟨hAds.2.1 (Real.log horoLambda) hLogPos, hAds.2.1⟩,
    ⟨fun L mSq ψ hL hBF => hAds.2.2.1 (Real.log horoLambda) L mSq ψ hLogPos hL hBF,
      hAds.2.2.1, hObs⟩,
    ⟨hAds.2.2.2.1, hAds.2.2.2.2.1, hAds.2.2.2.2.2 (Real.log horoLambda) hLogPos⟩⟩

/-! ## Section 6: Honest Tier C Scope Boundary (`Key 6` Continuum & `Key 8` Born Rule / `AxiomE`) -/

/-- **Headline Theorem 6 (`thm_cnbh_key6_key8_continuum_and_born_scope_boundary`):**
    Candid Tier C scope boundary separating our proved curved finite-cluster `SU(2)` QCA and
    interacting 1-loop `φ⁴` horosphere RG theorems from open continuum and foundational boundaries.
    (1) **Quantitative finite-cluster exponential walls:** 4D Abelian `16^4` (`10^19660 < 2^65536`)
        and 4D non-Abelian `4^4` `SU(2)` (`10^2300 < 4^256 · 5^3072`) exceed exact diagonalization.
    (2) **Non-Abelian string-breaking length ceiling and 3D full-BZ UV-tail obstruction:**
        `L_c^{SU(2)} = 8 m / (3 g^2) = (2/3) L_c^{U(1)} < L_c^{U(1)}` (`L > L_c ↔ 2m < (3/4) g^2 L`),
        and `0 < contTadpolePV m M - contTadpoleBall m M Λ` for every finite cutoff `Λ > 0`.
    (3) **`Key 6` radius-2 separation and `Key 8` (`Born rule` / `AxiomE`) Tier C separation:**
        Flat `D_4` (`|B_2| = 169`) separates from curved `{3,4,3,4}` (`|B_2| = 481`) at radius 2,
        and structurally identical reversible curved-husk models (`curvedModelExperiential` vs
        `curvedModelPureHusk`) share identical bijective evolution (`order 4`) while carrying
        opposite `Key 8` / `AxiomE` predicates (`true ≠ false`), distinct infinite-volume continuum
        gauge couplings (`1/12 ≠ 1/10`), and distinct multi-site string-breaking ratios
        (`3/2 ≠ 5/2`). -/
theorem thm_cnbh_key6_key8_continuum_and_born_scope_boundary :
    -- (1) Finite-cluster exponential walls (Abelian 16^4 & Non-Abelian 4^4 SU(2))
    (10 ^ 19660 < 2 ^ 65536 ∧ 10 ^ 2300 < 4 ^ 256 * 5 ^ 3072) ∧
    -- (2) Non-Abelian string-breaking length ceiling & full-BZ UV-tail positivity
    ((∀ mass gSq L : ℝ, 0 < mass → 0 < gSq →
        su2StringCeiling mass gSq = (2 / 3 : ℝ) * u1StringCeiling mass gSq ∧
        su2StringCeiling mass gSq < u1StringCeiling mass gSq ∧
        (su2StringCeiling mass gSq < L ↔ su2StringEnergyDiff gSq L mass < 0)) ∧
     (∀ m M Λ : ℝ, 0 < m → m < M → 0 < Λ →
        0 < contTadpolePV m M - contTadpoleBall m M Λ)) ∧
    -- (3) Key 6 radius-2 separation & Key 8 (Born rule / AxiomE) Tier C boundary witness
    ((steinbergShell 1 = flatD4Shell1Card ∧
      flatD4Ball2Card < steinbergShell 0 + steinbergShell 1 + steinbergShell 2) ∧
     (∀ x : Fin 4, curvedModelExperiential.curvedStep x = curvedModelPureHusk.curvedStep x) ∧
     (∀ x : Fin 4, curvedCycle4 (curvedCycle4 (curvedCycle4 (curvedCycle4 x))) = x) ∧
     curvedModelExperiential.hasExperientialBulk ≠ curvedModelPureHusk.hasExperientialBulk ∧
     curvedModelExperiential.continuumGaugeCoupling ≠ curvedModelPureHusk.continuumGaugeCoupling ∧
     curvedModelExperiential.stringBreakingRatio ≠ curvedModelPureHusk.stringBreakingRatio) := by
  have hW1 := thm_cmhc_scope_boundaries_and_finite_cluster_obstructions.1
  have hW2 := thm_nabh_scope_boundaries_and_nonabelian_scaling_walls
  have hB := thm_c34_curved_key6_and_key8_tier_c_scope_boundary
  exact ⟨⟨hW1.2.2.2.2, hW2.1⟩, ⟨hW2.2.1, hW2.2.2⟩, hB⟩

end Curved3434NonAbelianBellAndHorosphereRG
end Vibe
