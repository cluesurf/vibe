<br/>
<br/>

<p align='center'>
  <img src='https://github.com/cluesurf/vibe/blob/make/view/vibe-mesh-{7,3}.png?raw=true' alt='Vibe Theory 2D {7,3} hyperbolic emblem' height='220'/>
</p>

<h3 align='center'>Vibe Theory</h3>
<p align='center'>
  A discrete possible universe Ω
</p>
<p align='center'>
  <b>A discrete, reversible 4D curved-space automaton with smooth long-wavelength waves and exact memoryless reversal from the present alone.</b>
</p>
<p align='center'>
  <a href='#5-second-quick-start'>Quick Start</a> ·
  <a href='#the-idea-in-plain-terms'>How It Works</a> ·
  <a href='#five-dimensional-parent-and-lorentzian-dual'>5D Parent</a> ·
  <a href='#interactive-playgrounds'>Playgrounds</a> ·
  <a href='#scope-and-open-problems'>Open Walls</a> ·
  <a href='#proof-rigor-and-external-cross-checks'>Lean Proofs</a> ·
  <a href='#papers'>Papers</a> ·
  <a href='https://clue.surf/vibe'>Site</a>
</p>
<p align='center'>
  <a href='https://github.com/cluesurf/vibe/actions/workflows/verify.yml'><img src='https://github.com/cluesurf/vibe/actions/workflows/verify.yml/badge.svg?branch=make' alt='Verification CI'/></a>
  <a href='https://github.com/cluesurf/vibe/actions/workflows/lean.yml'><img src='https://github.com/cluesurf/vibe/actions/workflows/lean.yml/badge.svg?branch=make' alt='Lean 4 Proof Verification'/></a>
</p>

<br/>

<p align='center'>
  <img src='https://github.com/cluesurf/vibe/blob/make/view/vibe-architecture-5d.png?raw=true' alt='Vibe Theory architecture: isotropic 24-cell D4 waves compared against a flat cubic grid, open 4D {3,4,3,4} hyperbolic bulk with flat 3D horosphere husk, and the 5D {3,3,3,4,3} orthoplex parent folded from E10 paired with its Lorentzian O(4,2) integer causal dual inside L5,2' width='100%'/>
</p>

## The Idea in Plain Terms

Most attempts to build physics on a discrete grid hit two immediate
walls. Ordinary square or cubic grids slow waves along grid axes
relative to diagonals (leading `O(a²)` directional distortion), and
strictly reversible update rules trap leftover ripples inside finite
boxes.

Vibe Theory replaces a flat grid with a fixed, infinite 4D curved
honeycomb tiled by identical 24-faced 4D blocks (24-cells). Each block
connects directly to `24` neighbors along symmetric directions that
cancel leading `O(a²)` directional distortion down to `O(a⁴)` at long
wavelengths (`ka ≪ 1`) in 4D space. At the same time, outward shells
carry exponentially more blocks (`1, 24, 456` in ball shells and at
least `18^D` blocks at cusp depth `D`), giving reversible processes an
open hyperbolic sink where leftover computational ripples (scratch wake)
drain outward without deleting information or injecting randomness.

One fixed 8-step rule updates every block strictly from its `24`
neighbors using exact integer-backed arithmetic, with zero
floating-point rounding and zero random numbers in the base automaton.
Running those steps in reverse recovers the prior state from the current
state alone, with no stored history log.

Vibe Theory treats local valenced information (`−1`, `0`, `+1`) as the
4D interior (the bulk) and reads ordinary 3D physics on flat
cross-sections of that curved interior (the husk). The present is the
whole quantum amplitude state, where individual subjects correspond to
record branches weighted by squared amplitude under a posited Born
probability rule. Both the experience-first interior view and the Born
rule are stated upfront as explicit starting postulates rather than
derived from inert matter, and subject valence is a sign-flipping
(`C`-odd under polarity reversal) reading belonging to the subject
rather than conserved net electric charge.

That 4D `{3,4,3,4}` honeycomb is not an isolated geometric choice. It
sits as an exact index-1 hyperplane slice inside the 5D hyperbolic
orthoplex honeycomb `{3,3,3,4,3}`, which folds primitively out of the
even unimodular lattice `E₁₀` with transverse complement `D₄`, organizes
`32`-facet `Spin(10)` matter and golden-ratio warped funnels, and pairs
with an integer Lorentzian `O(4,2;ℤ)` causal dual inside one rank-7
parent lattice `L₅,₂`.

The discrete automaton, fast `f64` Rust engine
([`code/kernel/`](code/kernel/)), exact `BigInt` TypeScript verifier
([`code/rule/bare-beat.ts`](code/rule/bare-beat.ts), standalone
[`test/universe.ts`](test/universe.ts)), offline playgrounds
([`view/index.html`](view/index.html)), and Lean `4.35.0` proofs
([`code/proof/Vibe/`](code/proof/Vibe/)) stand completely on their own.
Anyone can inspect, run, fork, or falsify every line of the mathematics
and open physics frontiers without adopting the experience-first
postulate.

## What Is Verified Today and Where the Hard Walls Remain

This repository separates exact theorems from optional extensions and
unsolved physics walls so every check is falsifiable on your own
machine.

- **Exact microscopic kernel (`< 0.2 s`, zero install).**
  [`test/universe.ts`](test/universe.ts) runs exact `BigInt` arithmetic
  over the localized cyclotomic ring `ℤ[ζ₉][1/6]` and confirms `D₄`
  `O(a⁴)` long-wavelength 4D isotropy, exponential `{3,4,3,4}` ball
  shell counts (`1, 24, 456`), empty-space stability, exact memoryless
  reversal, `W(F₄)^+` rotational covariance, and discrete `T`, `CP`, and
  `CPT` symmetry.
- **Anti-cheat Lean `4.35.0` verification.** Active Lean modules compile
  with `0 sorry`, `0` custom axioms, and `0 native_decide`, guarded by a
  transitive definition-AST freeze
  ([`comparator.json`](code/proof/comparator.json)), a `0`-cycle
  dependency DAG
  ([`assumption-dag.json`](code/proof/assumption-dag.json)), and
  deliberately broken negative-control mutants
  ([`check-lean-mutants.ts`](task/check-lean-mutants.ts),
  [`mutant.ts`](code/verify/mutant.ts)) that must fail closed.
- **Independent Rust checks and observational exclusion baselines.**
  Pinned Rust crates run fast `f64` and integer simulations (with
  fixed-seed deterministic sampling where lattice Monte Carlo audits
  apply), while [`test/verify/`](test/verify/) checks model predictions
  and null baselines against published particle, cosmological,
  gravitational-wave, and neural exclusion bounds (CODATA 2022, PDG
  2026, DESI DR1/DR2, Pantheon+ SH0ES, Planck 2018 PR3, LZ 2024, GWOSC
  O3/O4, Sleep-EDF, and OpenNeuro).
- **Open walls kept in plain sight.** The bare rule without edge gauge
  links (`U₀`, 0-link) is formally proved unable to produce dynamical
  spin-1 gauge bosons, spin-1/2 spinors, or Bell violation, which
  require adding link registers (`U_*`). Beyond that, the hard unsolved
  problems of theoretical physics remain explicitly open here too:
  non-perturbative real-time Lorentz protection, the continuum
  Yang-Mills mass gap, infinite-volume chiral gauge theory, dynamical
  nonlinear 4D quantum gravity, zero-parameter Standard Model constants,
  and single-shot Born actualization. See
  [Known Obstructions and Open Walls](#known-obstructions-and-open-walls)
  and the [Master Closure Ledger](note/master-closure-ledger.md).

## 5-Second Quick Start

Run the standalone zero-import `BigInt` kernel directly with Node
`22.18+` or `24+` (no `pnpm install` or network download required,
finishes in under `0.2 s`, or use
`node --experimental-strip-types test/universe.ts` on Node `22.6` to
`22.17` and `npx -y tsx test/universe.ts` on older Node):

```sh
git clone https://github.com/cluesurf/vibe.git && cd vibe
node test/universe.ts
```

Observed output:

```text
Core Tier A Microscopic QCA (zero-import, pure BigInt, Z[zeta_9][1/6] on {3,4,3,4})
  D_4 rank-4 SO(4) isotropy : sum r0^4=12 = 3*sum r0^2 r1^2=3*4 (defect=0n)
  {3,4,3,4} O^+(4,1;Z[s2])  : shells=[1, 24, 456], det(T_s)=-1 (24/24), parity=det(frame) (481/481), inconsistentSteps=0
  V1 neutral quiescent mesh : U|V1> = |V1> exact (diff=0, normErr=0n)
  1-vibe (T=4 fwd + 4 back) : 8 branches, 5 docks, max -2B=1154 (r=4 > R=3 max 198), normErr=0n, revDiff=0
  2-vibe pair (T=4 + back)  : 576 branches, 481 docks, M_pair 12-line scatter, max -2B=1154 (r=4 > R=3), normErr=0n, revDiff=0
  2-vibe neutral (T=2+back) : 4 branches, 3 docks, K-bounce exact (M_pair skipped), normErr=0n, revDiff=0
  chi_odd W(F_4)xZ_2^C      : |W(F_4)|=1152, k=1..3 orbits=[1,8,29] (0 chiral, k*=4), chi(mixed)=1, chi(X1)=1, chi(0184: [0,1,4,10]/[1,3,4,10])=0/1
  4-vibe chiral (T=1+back)  : mixed=16 branches, X1=16 branches (palindromic Phi_odd active), normErr=0n, revDiff=0
  W(F_4)^+ covariance       : 4 proper generators (|G|=576), 7 states, covDiff=0
  Discrete T, CP, CPT, C, P : tDiff=0, cpDiff=0, cptDiff=0, C-viol(mixed/X1)=12/8, P-viol(mixed/X1)=12/8
  elapsed                   : 72 ms  ALL CHECKS PASSED
```

This verifies isotropic `24`-direction wave spread at long wavelengths
(`defect=0n`), exponential ball shell counts (`1, 24, 456`), empty-space
stability (`U|V1> = |V1>`), exact memoryless reversal
(`normErr=0n, revDiff=0`), `576`-way rotational symmetry (`covDiff=0`),
handedness turning on at `k* = 4` interacting ripples, and exact `T`,
`CP`, and `CPT` symmetry alongside individual `C` and `P` breaking.

Run the epistemic dependency DAG, paper backward-DAG, and independent
Rust crates. First `cargo test` compiles workspace dependencies from
`Cargo.toml`, re-runs finish in seconds, and lattice Monte Carlo audit
crates use fixed-seed deterministic sampling:

```sh
pnpm install
pnpm check:dag
pnpm check:paper-dag
cargo test -p hurwitz-prime-orbit-blocking-rust -p chiral-su5-d4-independent-audit-rust
```

Run the full TypeScript verification suites and Lean `4.35.0` proof
check (requires `elan` with `leanprover/lean4:v4.35.0`, and running
`lake exe cache get` inside `code/proof/` before the first build fetches
cached Mathlib `.olean` artifacts):

```sh
pnpm check:verify
pnpm check:lean
```

## How the Rule Works

Formally, Vibe Theory is a quantum cellular automaton (QCA) on the
fixed, infinite 4D spatial `{3,4,3,4}` hyperbolic honeycomb of identical
24-cell blocks (regular 4D polytopes with `24` octahedral facets).
Unlike flat cubic grids (which suffer `O(a²)` axis distortion and `r³`
boundary scaling) or ad-hoc graph rewriting, every block connects along
the `D₄` root directions, canceling leading grid-spacing `a` distortion
down to `O(a⁴)` at long wavelengths in 4D space. Each of a block's `24`
directional ports carries a ternary tone in `{−1, 0, +1}`, and each
nonzero (`±1`) excitation carries a globally conserved role tag (`2`
roles in the base Fock kernel, expanding to `9` in multi-role
scattering).

Each beat applies `8` local layers (`6` distinct unitary gates) in
palindromic order over the localized cyclotomic ring `ℤ[ζ₉][1/6]`,
updating every block strictly from its own `24` ports and immediate
neighbors. Applying the exact adjoints in reverse order recovers the
prior state from the current state alone.

```ts
const BEAT_LAYERS: readonly LayerOp[] = [
  applyOddChiralPhase, // 1. Scale-4 chiral 4-body phase (Phi_odd)
  applyHalfCoinD, // 2. First half-coin (Strang split)
  applyOppositeSignBounce, // 3. Opposite-sign bounce (K)
  applyPairLineMixer, // 4. Pair line mixer (M_pair)
  applyRoleMeet, // 5. Like-sign role meeting (M_meet)
  applyHalfCoinD, // 6. Second half-coin
  applyOddChiralPhase, // 7. Palindromic chiral phase (Phi_odd)
  applyStream, // 8. Exact hyperbolic stream across docks (S)
]

function applyBeat(state: State): State {
  return BEAT_LAYERS.reduce((cur, layer) => layer(cur, false), state)
}

function applyBeatInverse(state: State): State {
  return [...BEAT_LAYERS]
    .reverse()
    .reduce((cur, layer) => layer(cur, true), state)
}
```

Inspect [`code/rule/bare-beat.ts`](code/rule/bare-beat.ts) and
[`code/proof/Vibe/FockBeat.lean`](code/proof/Vibe/FockBeat.lean) (built
on `Fock/Gates.lean` and `Fock/Beat.lean`, alongside local gate matrices
in [`code/proof/Vibe/Rule.lean`](code/proof/Vibe/Rule.lean)) for the
exact 0-link gate definitions and unitarity proofs, and
[`code/rule/canonical-link-beat.ts`](code/rule/canonical-link-beat.ts)
(verified by [`test/conformance-u-star.ts`](test/conformance-u-star.ts))
for the canonical link-bearing base `U_*`.

## Five-Dimensional Parent and Lorentzian Dual

Flat lattices break `O(4)` rotation at `O(a²)`, carry no intrinsic
radial warping between high-energy and electroweak scales, separate
Euclidean geometry from Lorentzian lightcones, and attach fermion
multiplets as external labels. Lifting the 4D `{3,4,3,4}` base into its
5D paracompact orthoplex parent `{3,3,3,4,3}` connects unimodular
embeddings, Lorentzian causality, chiral matter, warped hierarchies,
continuum gravity, and fractal renormalization inside one integer
lattice architecture (kept explicitly in Tier B scoped extensions
alongside open continuum walls):

- **Unimodular `E₁₀` embedding and index-1 `{3,4,3,4}` slice.** Inside
  the integer Gram lattice of `{3,3,3,4,3}` (signature `(5, 1)`,
  unfitted cell-to-cell geodesic step `e^{d_cell} = φ²`), the short-root
  hyperplane `v₀⊥` cuts out the 4D 24-cell honeycomb `{3,4,3,4}` with
  exact index `1`. Upward, `{3,3,3,4,3}` embeds primitively into the
  even unimodular lattice `E₁₀ = II₉,₁` via `ℤ₂` diagram folding of
  `E₆⁺⁺` with unique transverse complement `D₄`, tying 24-cell
  horospheres directly to `E₈` and Borcherds modular gluing
  ([`FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean`](code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean),
  [`E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean`](code/proof/Vibe/E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean)).
- **Lorentzian `O(4,2;ℤ)` causal dual, `L₅,₂` parent, and radiative Lorentz protection.**
  Switching from signature `(5, 1)` to conformal signature `(4, 2)` on
  the identical even parity lattice yields `L₄,₂ = D₃,₁ ⊕ U`, slicing
  the `24` minimal `D₄` vectors into `6` future `c = 1` null rays, `12`
  spacelike links, and `6` past null rays with infinite-order integer
  Lorentz boosts, constructive `SU(2,2)` Penrose twistors, and strictly
  causal unitary Dirac and Weyl walks with zero Wick rotation. Both
  signatures coexist inside the rank-7 arithmetic parent
  `L₅,₂ = D₄ ⊕ U ⊕ ⟨−2⟩ ⊂ II₁₀,₂`, where a four-test operational sieve
  isolates `(3, 1)` signature uniquely, free `Sp(2, ℝ)` gauge reduction
  removes two-time ghosts, curved conformal-dilaton coupling preserves
  Weyl compensator decoupling with zero Stelle ghosts, negative
  `2`-planes form the 8D Bargmann-Hall-Wightman forward tube `T₊` with
  compact `D₄` stabilizer, and Euclidean `W(F₄)` symmetry together with
  `T₊` protects dimension-four and dimension-six operators to all loops
  ([`LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean`](code/proof/Vibe/LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean),
  [`UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean`](code/proof/Vibe/UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean),
  [`TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.lean`](code/proof/Vibe/TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.lean),
  [`RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.lean`](code/proof/Vibe/RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.lean),
  [`L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.lean`](code/proof/Vibe/L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.lean)).
- **Chiral `Spin(10)` facets, FRG-safe Pati-Salam unification, and two-funnel warping.**
  The `32` facets of one 5-orthoplex cell realize the anomaly-free
  `Spin(10)` Dirac spinor `16_L ⊕ 16_R` (`sin²θ_W = 3/8`), a canonical
  `S₃` cell coloring organizes three generations, warped curved-bulk
  orbifold walls trap mirror-free chiral zero modes above the hyperbolic
  branching threshold, and crystallographic `T⁶/ℤ₁₂`-I shifts satisfy
  exact modular invariance and Green-Schwarz anomaly cancellation across
  mirror-free `3 × 27` models, with `ℤ₃` Wilson-line Kac classification
  yielding a unique three-family `SU(6) × U(1)` branch alongside direct
  non-`E₆` breaking to `SU(3)_C × SU(2)_L`. On the shallow warped
  `AdS₅` funnel, replacing complex `(\overline{10}, 1, 3)` scalars with
  real `54_H` `(20', 1, 1)_R` scalars lowers Pati-Salam unification to
  `N_S = 44` (strictly below the uniform all-`λ < 1/2` Type-II Litim
  pole-free ceiling `47.65625`) and locks onto exact discrete
  `{3,3,3,4,3}` depths `(ΔD = 4, 10)` with proton lifetime `30×` above
  Super-Kamiokande bounds. On the deep electroweak funnel, `SO(5)/SO(4)`
  `A₅` gauge-Higgs unification (`N_S = 0`, custodial `14 = 1 ⊕ 4 ⊕ 9`
  `MCHM₁₄`) combines with exact two-funnel `1/√2` Planck-mass matching
  to cut electroweak tuning to `Δ_BG = 156.4` with all top partners
  above `1.59 TeV`, while closing `18` PDG flavor observables on
  quantized `ℤ/24` bulk localizations (`SU(3)_C` color Casimir breaks
  the Abelian Georgi-Jarlskog syzygy across `97.75%` of variance,
  standard 2-loop `CAND_A14` running supplies `93%` to `97%` of a full
  `1/24` step while leaving `(y_d/y_e)/(y_s/y_μ)` RG-invariant, and
  universal brane-kinetic normalization plus `WL7` `5̄` `24_H`
  doublet-triplet mixing collapses `18`-observable `χ²` from `57.19` to
  `15.41` while proving all `36` discrete `ℤ₁₂` quark classes overshoot
  `δ_CKM`), alongside analytic Weak Gravity no-go bounds against
  rapid-turn and `N`-flation escapes
  ([`BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo.lean`](code/proof/Vibe/BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo.lean),
  [`T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy.lean`](code/proof/Vibe/T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy.lean),
  [`FRGSafePatiSalam20PrimeAndGaugeHiggsUnification.lean`](code/proof/Vibe/FRGSafePatiSalam20PrimeAndGaugeHiggsUnification.lean),
  [`TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification.lean`](code/proof/Vibe/TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification.lean),
  [`RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases.lean`](code/proof/Vibe/RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases.lean)).
- **5D BKLS fluid-gravity, Picard-Lefschetz conformal thimble cures, finite-cutoff `D₄` Regge gravity, and CDT positivity.**
  Projecting the `24` `D₄` roots onto three dimensions produces
  isotropic `D3Q19` lattice hydrodynamics whose deterministic flows
  close the 5D Bredberg-Keeler-Lysov-Strominger (BKLS) cutoff vacuum
  Einstein equations with zero fitted parameters, paired with Busemann
  Weyl-flattening identities and periodic 4D `D₄` Regge and first-order
  Cartan-Palatini / Holst complexes that verify exact flat-space
  diffeomorphism zero modes, exact `GL(4)` / `O(4)` bivector Hodge
  covariance, nonlinear discrete Bianchi identities, and quadratic
  `O(a²)` Einstein-Hilbert convergence. Picard-Lefschetz steepest-descent
  thimbles cure all curved `D₄` Gibbons-Hawking-Perry conformal negative
  modes alongside exact quartic Stokes rays, closed FLRW minisuperspace
  proves an explicit sub-horizon discrete-cutoff Feldbrugge-Lehners-Turok
  UV obstruction cured by either super-bounce initial radii (`Q₀ ≥ 1`)
  or Di Tucci-Lehners Robin momentum boundary conditions, complexified
  `6 × 6` Cayley-Menger Regge continuation and finite causal diamonds
  isolate `(3, 1)` uniquely against `(2, 2)` inside `L₅,₂`, and
  compact-Brillouin-zone running at the finite `{3,3,3,4,3}` cutoff
  keeps zero-mode gravity weakly coupled
  (`g_N(k_UV) = 0.00211` to `0.00212 ≪ 1`) without complex-plane
  Stokes-wedge blowups
  ([`FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge.lean`](code/proof/Vibe/FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge.lean),
  [`UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean`](code/proof/Vibe/UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean),
  [`TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.lean`](code/proof/Vibe/TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.lean),
  [`RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.lean`](code/proof/Vibe/RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.lean),
  [`L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.lean`](code/proof/Vibe/L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.lean),
  [`PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.lean`](code/proof/Vibe/PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.lean)).
- **Hurwitz fractal blocking, `D₄` entanglement and DLR bounds, curved `AdS₅` Hodge calibration, and gauged chiral orbifolds.**
  Left quaternion multiplication by `π = 1 + i` generates a
  bidirectional `λ = √2` self-similar blocking tower on `D₄` preserving
  exact `W(F₄)` spherical 5-design isotropy at every scale, suppressing
  directional Widom area-law anisotropy to `O(k_F⁴)` (`778×` over `ℤ⁴`
  at small `k_F`) and gaining an exact `+12.5%` (`9/8`) un-gauged
  Dobrushin DLR window from `D₄`'s `8` triangles and `16` neighbors per
  link versus `ℤ⁴`'s `6` squares and `18` neighbors while confirming
  that rational-normal slabs still jump on `D₄` and non-amenable
  `{3,4,3,4}` breaks amenable swap bounds (`|∂_E B_R| / |B_R| ≥ 21.51`).
  On `{3,3,3,4,3}`, clean `192`-cell and `384`-cell closed congruence
  quotients eliminate `100%` of spurious triangles, prove the extensive
  `b₁⁽⁴⁾ − b₁⁽³⁾ ≥ V − 2` four-cycle zero-mode obstruction, collapse
  curved `AdS₅` Maxwell Hodge-star uncertainty to `±1.72%`
  (`β_phys(SU(3)) = 8.8764`, `+18.8%` above `β_c = 7.471`), and verify
  that chiral `P_R`-only `Spin(7)` mirror gapping keeps dynamically
  gauged 4D `SU(2)_L × U(1)` `16_L` orbifold slabs mirror-free with a
  `~2.6×` disorder safety margin below the `[0.150, 0.214]` resurgence
  threshold
  ([`FractalHurwitzD4TowerAndBranching5DSU3RG.lean`](code/proof/Vibe/FractalHurwitzD4TowerAndBranching5DSU3RG.lean),
  [`FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.lean`](code/proof/Vibe/FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.lean),
  [`D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps.lean`](code/proof/Vibe/D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps.lean),
  [`FiveDQ3QuotientCurvedHodgeStarAndGaugedChiralOrbifold.lean`](code/proof/Vibe/FiveDQ3QuotientCurvedHodgeStarAndGaugedChiralOrbifold.lean)).

## Interactive Playgrounds

Open [`view/index.html`](view/index.html) locally in any browser (zero
external CDN dependencies) to inspect standalone visual labs directly
from the repository:

- [Lorentz Clock Lab](view/lorentz-clock-lab.html) and
  [Hyperbolic Husk Explorer](view/hyperbolic-husk-explorer.html)
- [`U_*` Universe Sandbox](view/u-star-universe-sandbox.html) and
  [`D₄` Reversible FDTD Lab](view/d4-reversible-fdtd-lab.html)
- [3D `D₄` Atomic Orbitals](view/multiscale-3d-d4-atoms-playground.html)
  and
  [2,048-Atom `D₄` Crystal](view/multiscale-many-atom-d4-playground.html)
- [Live Lean Epistemic Map](view/epistemic-map.html) exploring the
  active proof dependency DAG

## Scope and Open Problems

Every claim in this repository is partitioned into three strict tiers so
bare-rule theorems are never conflated with added effective-theory
bridges or unsolved physics walls:

- **Tier A (bare rule).** Results proved from the fixed `{3,4,3,4}`
  honeycomb and unmodified 8-layer beat `U` alone, including `{3,4,3,4}`
  uniqueness, `D₄` `O(a⁴)` long-wavelength 4D isotropy (including unique
  24-cell shell isotropy inside the ternary 4-cube in
  [`TernaryHypercube24CellIsotropyAndSpectrum.lean`](code/proof/Vibe/TernaryHypercube24CellIsotropyAndSpectrum.lean)),
  exact `ℤ[ζ₉][1/6]` unitarity, `≥ 18^D` cusp shell counts, ternary QEC
  geometry, and ballistic compacton obstructions.
- **Tier B (scoped extensions).** Results proved when explicit local
  rules, gauge links, 5D parent lattices, or continuum bridges are
  added. These include reversible Turing universality, 4D `D₄`
  reflection positivity and strong-coupling mass gaps,
  `(SU(3) × SU(2) × U(1))/ℤ₆ ⊆ SU(5) ⊆ Spin(10)` anomaly cancellation,
  compact 4D hyperbolic qutrit qLDPC codes, reversible agency rollouts
  venting scratch wake into `≥ 18^D` cusp shells, and the 5D
  `{3,3,3,4,3}` parent architecture (`E₁₀` `ℤ₂` folding, `O(4,2;ℤ)`
  causal walks and `L₅,₂` dual unification, branched two-funnel
  hierarchies with WGC no-go bounds, 5D BKLS fluid-gravity, periodic
  `D₄` Regge convergence, and Hurwitz `π = 1 + i` fractal
  renormalization). Quantum laminarity, Petz Markov-blanket recovery,
  and site-relabeling equivariance live in
  [`ExperientialUnityBoundary.lean`](code/proof/Vibe/ExperientialUnityBoundary.lean),
  keeping the experiential valence postulate `AxiomE` outside pure
  third-person math (see
  [`note/experiential-unity-boundary.md`](note/experiential-unity-boundary.md)).
  Every active Lean bridge module declares explicit `Scope:` and
  `Does not prove:` contracts at the top of the file.
- **Tier C (negative controls and open frontiers).** Deliberately broken
  mutants verified to fail closed, proved no-go obstructions, null
  real-data baselines, and open physics walls including fixed-clock
  Lorentz violation, dynamical `(3, 1)` signature selection, the
  continuum Yang-Mills mass gap, larger-quotient 5D gauge fixed points,
  dynamical chiral gauge theory, and non-perturbative 4D quantum
  gravity.

### Known Obstructions and Open Walls

| Boundary                                                            | Status             | Certified Fact or Open Target                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| :------------------------------------------------------------------ | :----------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fixed-clock 3+1D Lorentz symmetry and signature selection           | Open wall          | A four-test operational sieve isolates `(3, 1)` uniquely inside `L₅,₂`, Euclidean `W(F₄)` plus the forward tube `T₊` protects dim-4 and dim-6 operators to all loops, and curved conformal-dilaton coupling preserves Weyl decoupling with zero Stelle ghosts. Yet finite-degree local QCAs cannot stay exact `O⁺(3,1;ℤ)`-invariant on infinite `D_{3,1}` hyperboloids, fixed-clock `O_h × ℤ_t` stepping still leaves radiative speed splitting more than `10` orders of magnitude above Crab Nebula bounds, bare 0-frame `U₀` cannot nucleate an internal 12-frame `A₄` orbit without recoil coupling, and nonperturbative dynamical `(3, 1)` slicing inside `L₅,₂` remains open. |
| Bare 0-link gauge fields, spinors, and Bell violation               | Proved obstruction | Unmodified 0-link `U₀` hits `ℤ₂²¹⁶` line-parity (no dynamical spin-1 gauge bosons), odd-dimension `3^k` determinant parity (no spin-1/2 spinors), and isotropic port dilution (`CHSH ≤ 1.8417 < 2`). Gauge fields, spinors, and Bell violation require link-bearing `U_*` and guided channels. |
| Continuum Yang-Mills mass gap and chiral lattice gauge theory       | Open frontier      | Strong-coupling `D₄` Dobrushin mass-gap bounds (`+12.5%` un-gauged gain over `ℤ⁴` from `8` triangles and `16` neighbors per link) and weak-coupling Balaban UV bounds remain separated across intermediate coupling. On `{3,3,3,4,3}`, spurious-free `192`-cell and `384`-cell closed quotients, exact `b₁⁽⁴⁾ − b₁⁽³⁾ ≥ V − 2` four-cycle zero-mode proofs, and exact curved `AdS₅` Maxwell Hodge calibration (`±1.72%`, `β_phys = 8.8764`, `+18.8%` above `β_c = 7.471`) put physical `SU(3)` in the Coulomb window while gauged 4D `SU(2)_L × U(1)` `16_L` slabs stay mirror-free up to disorder `1 − u_p ∈ [0.150, 0.214]`, whereas larger-volume thermodynamic fixed points, unquenched dynamical `Spin(7)` fermion-determinant simulations, and continuum chiral gauge theory remain open. |
| Dynamical nonlinear 4D quantum gravity and black holes              | Open frontier      | Finite-cutoff `D₄` Regge and first-order Cartan-Palatini / Holst complexes verify exact flat-space diffeomorphism zero modes, `GL(4)` / `O(4)` bivector Hodge covariance, nonlinear discrete Bianchi identities, and `O(a²)` Einstein-Hilbert convergence, Picard-Lefschetz thimbles cure curved `D₄` GHP conformal negative modes alongside exact quartic Stokes rays and super-bounce / Robin FLT cures, complexified `6 × 6` Cayley-Menger Regge saddles isolate `(3, 1)` against `(2, 2)` inside `L₅,₂`, and compact-BZ running keeps zero-mode gravity at `g_N(k_UV) = 0.00211` to `0.00212 ≪ 1`. Non-perturbative 4D contour homology decompositions, an inhomogeneous continuum `a → 0` quantum gravity fixed point, quantum-backreacting evaporation, and exact `1/4` Bekenstein-Hawking entropy from unitary beats remain open. |
| Single-shot measurement actualization                               | Postulate / No-go  | Finite-ring unitary evolution over `ℤ[ζ₉][1/6]` preserves positive survival weight on atypical branches and cannot derive single-outcome collapse or unweighted Born sampling from typicality alone. The Born rule remains posited. |
| Standard Model UV parameters, little hierarchy, and dark energy WGC | Open frontier      | On the shallow warped funnel, `54_H` `(20', 1, 1)_R` scalars achieve FRG-safe Pati-Salam unification (`N_S = 44 < 47.65625` uniform all-`λ < 1/2` ceiling, `τ_p = 30×` Super-K at exact discrete `{3,3,3,4,3}` depths `(4, 10)`). On the deep funnel, custodial `MCHM₁₄` (`N_S = 0`) plus exact two-funnel `1/√2` matching cuts electroweak tuning to `Δ_BG = 156.4` (`m_{T'} ≥ 1.59 TeV`), standard 2-loop `CAND_A14` running supplies `93%` to `97%` of a `1/24` localization step, and universal brane-kinetic normalization plus `WL7` `5̄` `24_H` doublet-triplet mixing collapses `18`-observable PDG flavor `χ²` to `15.41` (`BIC = 50.1`). Residual discrete `ℤ₁₂` `δ_CKM` overshoot (`+4.8°`), residual electroweak tuning, zero-parameter `α`, bare `Λ`, and Strong Single-Dominant-Instanton WGC reconciliation remain open. |

Primary repository ledgers and inventories:

- [Master Closure Ledger](note/master-closure-ledger.md) partitions
  every tracked target into bare-rule theorems, scoped extensions, open
  physics frontiers, and laboratory boundaries, paired with
  [Formalization Metadata (`v0.4`)](formalization.yaml).
- [Complete Open Problems Catalog](note/open/complete-open-problems-catalog.md)
  and
  [Complete Open Problems and Closure Roadmap](note/open/complete-closure-roadmap.md)
  track every open wall across eight domains alongside completed sprints
  and substrate stresses.
- [QFT and Standard Model Coverage Inventory](note/open/qft-sm-master-coverage-inventory.md)
  audits standard QFT and Standard Model machinery item by item against
  active Lean modules and verifiers.
- [Testable Predictions and Experimental Program](note/open/testable-predictions-and-experiments.md)
  catalogs falsifiable predictions and experimental protocols across ten
  domains.
- [Open Challenges](note/open-challenges.md) and the
  [Open Physics Problems Registry](note/data/physics-problems.json) list
  falsification targets and literature bounds.
- [Citations and References](note/citations.md) catalogs every
  deduplicated empirical dataset, peer-reviewed paper, preprint, and
  verification tool cited across the repository.
- [Lean Proof Rigor Audit](note/lean-proof-rigor-audit.md) and
  [Rust Audit Receipts](note/rust-audit-receipts.md) document formal
  proof hygiene and independent Rust verification receipts across
  [`code/proof/Vibe/`](code/proof/Vibe/).

## Proof Rigor and External Cross-Checks

Passing a typechecker only confirms syntactic validity. Every active
Lean `4.35.0` module is verified with `0 sorry`, `0` custom axioms, and
`0 native_decide`, backed by four fail-closed anti-cheat controls
documented in
[`note/lean-proof-rigor-audit.md`](note/lean-proof-rigor-audit.md),
[`note/rust-audit-receipts.md`](note/rust-audit-receipts.md), and
[`note/verification-discipline.md`](note/verification-discipline.md):

- **Transitive definition freeze.**
  [`code/proof/comparator.json`](code/proof/comparator.json) hashes
  transitive `def` and `structure` kernel ASTs alongside theorem
  signatures so altering an underlying definition fails closed.
- **Epistemic dependency DAG.**
  [`code/proof/assumption-dag.json`](code/proof/assumption-dag.json)
  enforces `0`-cycle layer ordering across active Lean modules, paired
  with LaTeX paper backward-DAG checks (`pnpm check:paper-dag`) and the
  interactive dependency explorer in
  [`view/epistemic-map.html`](view/epistemic-map.html).
- **Negative-control mutants.**
  [`task/check-lean-mutants.ts`](task/check-lean-mutants.ts) and
  [`code/verify/mutant.ts`](code/verify/mutant.ts) deliberately break
  Lean proofs, TypeScript verifiers, and external oracles to confirm
  every gate catches real regressions.
- **Multi-kernel cross-checking and declaration metrics.**
  [`task/check-multi-kernel.ts`](task/check-multi-kernel.ts)
  (`pnpm check:kernels`) re-verifies a single deterministic `leanexport`
  stream across six checker binaries spanning four kernel families in
  C++, Lean, and Rust (`leanchecker`, `leanchecker-paranoid`,
  `lean4lean`, `nanoda`, `con-leche`, and `con-ron`), paired with
  declaration-level SCC/dominator analysis (`pnpm build:decl-metrics`)
  and external-kernel portability linting (`pnpm check:hygiene`).
- **Independent external benchmarks.**
  [`code/data/physical-constants.ts`](code/data/physical-constants.ts)
  and
  [`test/verify/external-oracle-cross-check.ts`](test/verify/external-oracle-cross-check.ts)
  cross-check empirical constants and fits against NIST CODATA 2022, PDG
  2026, DESI DR1/DR2, and Pantheon+ SH0ES, plus structural equivalences
  against Physlib, `physicslib4`, QICLean, and CSLib (while the Lean
  suite builds directly on Mathlib4). Dedicated suites in
  [`test/verify/`](test/verify/) audit Planck 2018 PR3 CMB spectra, LZ
  2024 dark-matter limits, GWOSC O3/O4 strain, PhysioNet Sleep-EDF, and
  OpenNeuro human EEG/ECoG cohorts.

## Papers

Standalone brand-free mathematical physics preprints with full LaTeX
sources under [`text/`](text/) and automated backward-DAG verification
via `pnpm check:paper-dag`:

- _Nonperturbative Dynamics on the Five-Dimensional Hyperbolic Orthoplex
  Honeycomb_
  ([source](text/0051-nonperturbative-dynamics-on-hyperbolic-orthoplex-honeycomb/)).
  Unquenched `S³ ⊂ S⁶` chiral Pfaffian sampling, 5D dynamical radial
  gauge links, mixed fundamental-adjoint `SU(2)` and `SU(3)` phase
  scans on `Q₃^(192)`, off-diagonal `ℤ₁₂` vector-like mixing and
  modular flavor fits, opposite-sign five-plet composite Higgs
  naturalness under LHC Run-3 and electroweak bounds, unimodular KNP
  axion alignment versus Strong WGC and DESI DR2 walls, symmetry-reduced
  4D `D₄` Lorentzian Regge Picard-Lefschetz thimbles with branch-cut
  radii, and curved `D₄` Pauli-Villars horizon entanglement with
  modular flow and `{3,4,3,4}` single-particle dispersion.
- [_Five-Dimensional Hyperbolic Orthoplex Geometry for Four-Dimensional Gauge Gravity_](https://zenodo.org/records/25413623)
  ([source](text/0050-five-dimensional-hyperbolic-orthoplex-geometry/)).
  Self-contained synthesis of the 5D paracompact orthoplex honeycomb
  `{3,3,3,4,3}`, covering exact index-1 `{3,4,3,4}` slicing, primitive
  `ℤ₂`-folded `E₁₀` embedding with transverse `D₄` and Borcherds gluing,
  the Lorentzian `O(4,2;ℤ)` causal dual and rank-7 `L₅,₂ ⊂ II₁₀,₂`
  parent with `Sp(2, ℝ)` ghost removal and `W(F₄)` + `T₊` radiative
  Lorentz protection, chiral `Spin(10)` orbifolds and FRG-safe `N_S = 4`
  `ℤ/24` flavor closure, branched two-funnel warping with WGC no-go
  bounds, 5D BKLS fluid-gravity, finite-cutoff `D₄` Regge Bianchi and
  CDT positivity with compact-BZ weak coupling, Hurwitz `π = 1 + i`
  fractal blocking, and non-hierarchical 5D gauge Monte Carlo.
- _Hurwitz Prime-Orbit Decomposition on the Four-Dimensional Root
  Lattice_ ([source](text/0049-hurwitz-prime-orbit-blocking/)). Exact
  kernel unification equating the distance-2 25-coloring with norm-5
  Hurwitz blocking on `D₄`, Bézout strictly free `2T`-orbit
  decomposition for `gcd(N(q), 6) = 1`, prime-scale irrational `SO(4)`
  rotations, multiscale `D₄` vs `ℤ⁴` isotropy, and anti-numerology scope
  boundaries.
- [_Chiral `SU(5)` Lattice Overlap Fermions on the Four-Dimensional Root Lattice_](https://zenodo.org/records/25111713)
  ([source](text/0048-chiral-su5-overlap-fermions-on-d4/)). Independent
  Lean 4 and live numerical audit of `10 ⊕ 5̄` chiral `SU(5)` lattice
  overlap fermions on `D₄` vs `ℤ⁴`, covering ninefold Wilson doubler
  compression, coarsened-link admissibility cliffs, instanton staging
  singularities, reflection positivity, and heat-kernel mirror leakage.
- [_Discrete Quantum Models on the Four-Dimensional `{3,4,3,4}` Hyperbolic Honeycomb_](https://zenodo.org/records/25051178)
  ([source](text/0047-single-shot-qldpc-quotients-and-dmrg/)).
  Mixed-`C₂` 4D ternary qLDPC single-shot decoding, `O⁺(5, 𝔽₁₁)` and
  `O⁺(5, 𝔽₂₃)` congruence quotients up to radius `4`, order-12 loopy
  `{3,4,3,4}` spin-glass and `Q₃` Kikuchi CVM thermodynamics, and
  matrix-free 24-qutrit MPO/DMRG with unitary `A₄` recoil locking.
- [_Constructive Discrete Boundaries for Four-Dimensional Gravity and Chiral Fermions_](https://zenodo.org/records/25051152)
  ([source](text/0046-eprl-thimbles-scri-plus-and-overlap/)).
  Non-factorized 24D `SL(2, ℂ)⁴` EPRL Lefschetz-thimble quadrature and
  closed-interior `Δ₃` flatness suppression, nonlinear hyperboloidal
  `scri⁺` Bondi-Sachs backreaction and blind Schwarzschild `l = 2`
  ringdown, and unimodular curved `D₄` overlap fermions with 4D chiral
  gauge and SMG audits.
- [_Modular Yukawa Rigidity and Quotiented Flux Landscapes on the Discrete Hyperbolic Honeycomb_](https://zenodo.org/records/25050367)
  ([source](text/0045-modular-rigidity-and-flux-landscapes/)). Orbifold
  fixed-point Yukawa rigidity, `2T = SL(2, 3)` covariant quark-lepton
  flavor at a dynamically stabilized de Sitter modulus, `2^J`-quotiented
  Bousso-Polchinski `M₆₄₀` flux neutralization, and Pell warp anchor
  sensitivity.
- [_Coarse Blocking and Bidirectional Yang-Mills Bounds on the Four-Dimensional Root Lattice_](https://zenodo.org/records/25052034)
  ([source](text/0044-balaban-ghost-and-yang-mills/)). Exact `16`-to-`1`
  `D₄` blocking, Hermitian and non-Hermitian Faddeev-Popov Gribov
  horizons, nonlinear polar block Jacobians, two-step Balaban RG,
  super-logarithmic UV existence with random-tag kernels and `D₄`
  tree-gauge peeling, and strong-coupling Dobrushin/cluster mass-gap
  bounds.
- [_Constructive `E₈` Transformer Quantization Alongside `Φ₇₂₉` Cyclotomic Lattice Security_](https://zenodo.org/records/24954646)
  ([source](text/0042-multilayer-e8-transformer-quantization-and-phi729-security/)).
  Constructive `E₈` Voronoi lattice quantization on a four-layer causal
  Transformer, `aarch64` NEON codecs, and `Φ₇₂₉` cyclotomic module-LWE
  primal uSVP security bounds.
- [_Falsifiability Boundaries of Discrete Spacetime Models_](https://zenodo.org/records/24954642)
  ([source](text/0041-modular-locality-multi-hinge-eprl-and-observational-bounds/)).
  Perturbative modular locality on `D₄` slabs, wide-dihedral `Δ₄`
  Lorentzian EPRL interference, dynamical BH+bath Page/Petz recovery,
  dark-sector UV bounds, GW150914 echo audits, and OpenNeuro cortical
  asymmetry.
- [_Spectral Radius Collapse Driving Bound-State Excision on `{3,4,3,4}`_](https://zenodo.org/records/24954636)
  ([source](text/0040-spectral-radius-collapse-and-hyperbolic-bound-state-excision/)).
  Tightened `{3,4,3,4}` Coxeter spectral bracket, universal degree-2
  through degree-6 algebraic eliminations, Birman-Schwinger `M_pair`
  pole excision, and `ℤ₃` link-mediated corner turns.
- [_Constructive `D₄` Lattice Gauge Certification with Chiral Mirrors_](https://zenodo.org/records/24954632)
  ([source](text/0039-d4-reflection-positivity-pure-interval-su3-and-chiral-mirrors/)).
  Finite-volume full `N`-point `D₄` Osterwalder-Schrader reflection
  positivity, pure-interval `SU(3)` `B₁₇` mass-gap certification, and
  Golterman-Shamir chiral mirror audits.
- [_Cyclotomic Qutrit Synthesis for Four-Dimensional Hyperbolic qLDPC Surgery_](https://zenodo.org/records/24954626)
  ([source](text/0038-cyclotomic-pu3-synthesis-and-hyperbolic-qldpc-surgery/)).
  Exact `ℤ[ζ₉][1/6]` `PU(3)` synthesis with `O(log(1/ε))` `T₃`-count,
  constant-weight `𝔽₃` homological bridge surgery, and circuit-level 4D
  hyperbolic single-shot thresholds.
- [_Microscopic Obstructions on Four-Dimensional Hyperbolic Honeycombs_](https://zenodo.org/records/24954622)
  ([source](text/0037-quenched-multiframe-lorentz-and-nonamenable-thermodynamics/)).
  Quenched multi-frame `W(F₄)` Lorentz schedules, open-sink `𝔽₃` ternary
  persistence, finite-subgroup gauge freezing, and non-amenable
  `{3,4,3,4}` KMS/FDT thermodynamics.
- [_Foliation-Free Multi-Frame Quantum Cellular Automata_](https://zenodo.org/records/24952543)
  ([source](text/0036-foliation-free-multi-frame-qca-and-empirical-bounds/)).
  Annealed 12-frame `W(F₄)` `O(a⁴)` restoration, 4D `D₄` toric memory,
  open-sink `[[24, 18, 3]]₃` persistence, Planck PR3/LZ 2024 bounds, and
  3-shell cortical dipole attenuation.
- [_Curved-Overlap Induced Gravity and Interior-Hinge Lorentzian Spin Foams_](https://zenodo.org/records/24952538)
  ([source](text/0035-curved-overlap-induced-gravity-and-delta3-eprl/)).
  Ghost-free `D₄` overlap and domain-wall induced gravity,
  interior-hinge `Δ₃` Lorentzian EPRL spin foams, `D₄` tensor inversion,
  modular nonlocality, and macroscopic relativistic tests.
- [_Formalized Algebraic Foundations of Quantum Field Theory_](https://zenodo.org/records/24915879)
  ([source](text/0034-formalized-brst-cohomology-and-algebraic-qft-in-lean4/)).
  Machine-checked scattering positivity, off-shell `su(3)` BRST
  cohomology, OPE and trace anomalies, finite-volume algebraic QFT, and
  on-shell double copy.
- [_Cyclotomic Qutrit Gates and Ternary Quantum Singular Value Transformation_](https://zenodo.org/records/24915873)
  ([source](text/0033-universal-cyclotomic-qutrit-gates-and-ternary-qsvt/)).
  Exact `ℤ[ζ₉][1/3]` qutrit universality, ternary Golay distillation,
  QSVT, hyperbolic qRAM, and `Φ₉` lattice cryptography.
- [_Exact Lattice Quantization and Hyperbolic Routing on `{3,4,3,4}`_](https://zenodo.org/records/24915871)
  ([source](text/0032-d4-e8-lattice-quantization-and-zero-table-hyperbolic-routing/)).
  Constructive `D₄`/`E₈` nearest-point quantization, open-shell
  Cartier-Foata routing, Cayley expanders, and half-edge interaction
  combinators.
- [_Coupled Block Dobrushin Mass Gaps on the 4D `D₄` Lattice_](https://zenodo.org/records/24915869)
  ([source](text/0031-coupled-b17-dobrushin-mass-gap-bounds-on-d4/)).
  Zero-truncation 17-link Dobrushin `SU(2)`/`SU(3)` mass-gap bounds,
  exact `L²(Haar)` Witten-Schrödinger perturbation, and 73-link Balaban
  coercivity.
- [_Compact 4D Hyperbolic Qutrit qLDPC Codes_](https://zenodo.org/records/24915867)
  ([source](text/0030-compact-zero-cusp-4d-hyperbolic-qutrit-qldpc-codes/)).
  Closed zero-cusp 120-cell qLDPC covers, circuit-level 4D single-shot
  decoding, weight-2 hyperbolic Floquet codes, and hardware compilation.
- [_Boundaryless Ideal 24-Cell Hyperbolic 4-Manifolds_](https://zenodo.org/records/24861646)
  ([source](text/0029-boundaryless-ideal-24-cell-4-manifolds-and-ternary-qldpc-codes/)).
  Smooth boundaryless 24-cell 4-manifolds and homological ternary qLDPC
  codes.
- [_Born-Measure Uniqueness Beyond Unitary Basis Equivariance_](https://zenodo.org/records/24861644)
  ([source](text/0028-born-measure-uniqueness-and-zero-axiom-impossibility/)).
  Born `q = 2` uniqueness from fine-graining, cyclotomic rigidity, and
  countermodels.
- [_Reversible Agency Architectures on the 4D `{3,4,3,4}` Hyperbolic Honeycomb_](https://zenodo.org/records/24861642)
  ([source](text/0027-reversible-agency-architectures-on-3434/)). Five
  reversible agency architectures and Gisin-Polchinski no-signaling
  bounds.
- [_Ballistic Compacton Obstructions in Cyclotomic Quantum Walks_](https://zenodo.org/records/24845598)
  ([source](text/0026-ballistic-compacton-obstructions-and-cyclotomic-bound-states/)).
  Finite-support compacton exclusion alongside cyclotomic `ℓ²` bound
  states.
- [_Ternary 24-Cell Holographic Codes and 4D Toric Memory_](https://zenodo.org/records/24845596)
  ([source](text/0025-ternary-holographic-codes-and-4d-toric-memory/)).
  `W(F₄)`-covariant `[[24, 1, 8]]₃` codes, `[[768, 111, 8]]₃` qLDPC, and
  4D toric memory.
- [_All-Order `W(F₄)` Invariant Collapse and Lattice Dispersion_](https://zenodo.org/records/24845592)
  ([source](text/0024-wf4-invariant-collapse-and-lattice-lorentz-protection/)).
  `W(F₄)` invariant collapse canceling leading lattice anisotropy to
  `O(a⁴)`.
- [_Osterwalder-Schrader Mass Gap Bounds on the 4D `D₄` Lattice_](https://zenodo.org/records/24845589)
  ([source](text/0023-d4-yang-mills-reflection-positivity-and-mass-gap/)).
  Unconditional 4D `D₄` reflection positivity and strong-coupling
  Dobrushin mass gaps.
- [_Spectral Radius Brackets on the `{3,4,3,4}` Coxeter Graph_](https://zenodo.org/records/24845587)
  ([source](text/0022-spectral-radius-brackets-3434-coxeter-graph/)).
  Outward-rounded rational spectral brackets eliminating low-height
  algebraic candidates.
- [_Uniqueness of the 4D `{3,4,3,4}` Hyperbolic Honeycomb_](https://zenodo.org/records/24845581)
  ([source](text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/)).
  Exact `ℤ[√5]` uniqueness of `{3,4,3,4}` with flat 3D cubic
  horospheres.
- [_Reversible Computation on the 4D `{3,4,3,4}` Hyperbolic Honeycomb_](https://zenodo.org/records/24625871)
  ([source](text/0020-reversible-cellular-automata-on-the-4d-honeycomb/)).
  Reversible Turing universality and hyperbolic associative memory via
  added rules.
- [_Quantum Dynamics on the Fixed 4D `{3,4,3,4}` Hyperbolic Honeycomb_](https://zenodo.org/records/24568984)
  ([source](text/0019-exact-holography-and-dynamics-on-the-honeycomb/)).
  Exact holography, ternary QEC, spectral brackets, and unitary
  dynamics.
- [_A Reversible Ternary Quantum Cellular Automaton on the 4D `{3,4,3,4}` Honeycomb_](https://zenodo.org/records/24503628)
  ([source](text/0018-emergent-physics-on-the-fixed-honeycomb/)).
  Foundational introduction to the 24-port cyclotomic beat and effective
  bridges.

## Repository Layout

- [`test/universe.ts`](test/universe.ts) runs the standalone zero-import
  `BigInt` base QCA kernel (`< 0.2 s`).
- [`code/rule/`](code/rule/) and [`code/algebra/`](code/algebra/) hold
  the exact `ℤ[ζ₉][1/6]` 0-link base
  [`bare-beat.ts`](code/rule/bare-beat.ts), canonical link-bearing base
  [`canonical-link-beat.ts`](code/rule/canonical-link-beat.ts), and
  Coxeter `{3,4,3,4}` geometry engine.
- [`code/kernel/`](code/kernel/) holds the standalone `f64` Rust/WASM
  QCA kernel (`code/kernel/crate`), while
  [`code/compute/`](code/compute/) holds the hyperbolic compute,
  associative-memory, and deterministic pure-Rust physics engines built
  in the pinned root Cargo workspace ([`Cargo.toml`](Cargo.toml),
  [`deny.toml`](deny.toml), [`task/reproduce.sh`](task/reproduce.sh),
  with shared crates pinned from `cluesurf/work`).
- [`code/physics/`](code/physics/) and
  [`code/hardware/`](code/hardware/) hold TypeScript physics frontier
  mirrors and fault-tolerant hyperbolic qutrit hardware compilers.
- [`code/proof/`](code/proof/) holds the audited Lean `4.35.0` proof
  suite, transitive definition freeze
  ([`comparator.json`](code/proof/comparator.json)), and epistemic
  dependency DAG
  ([`assumption-dag.json`](code/proof/assumption-dag.json)).
- [`test/verify/`](test/verify/),
  [`test/model-table/`](test/model-table/), and
  [`test/experiment/`](test/experiment/) hold the standalone
  deterministic verification suites, fail-closed model-table audits, and
  reproducible experiments (`pnpm rerun E-GRV-0163`).
- [`view/`](view/) holds [`view/index.html`](view/index.html) linking
  all standalone zero-CDN offline browser playgrounds and the live
  Lean-DAG explorer
  [`view/epistemic-map.html`](view/epistemic-map.html).
- [`note/`](note/) and [`text/`](text/) hold the closure ledgers,
  open-problem roadmaps, pinned open-data archives, methodology
  dossiers, and LaTeX manuscript sources.

## Verification and Reproduction

```sh
# Typecheck, base kernel, and library conformance
pnpm test

# All gated verification suites + in-memory mutant controls
pnpm check:verify

# External-oracle cross-check (standalone embedded or strict live-mirror)
npx tsx test/verify/external-oracle-cross-check.ts
pnpm check:oracles  # requires VIBE_ORACLE_ROOT pointing to a local mirror

# Lean 4.35.0 proof suite, transitive freeze, DAG, paper backward DAG, mutants, and external kernels
pnpm check:lean
pnpm check:dag
pnpm check:paper-dag
pnpm check:lean-mutants
pnpm check:hygiene
pnpm check:kernels -- --module Vibe.TernaryHypercube24CellIsotropyAndSpectrum
pnpm build:decl-metrics -- --module Vibe.TernaryHypercube24CellIsotropyAndSpectrum

# Catalog, constants, model table, private-leak check, and build
pnpm check:labels
pnpm check:constants
pnpm check:model-table
pnpm check:private
pnpm make
```

To reproduce inside a self-contained `ubuntu:24.04` container with
Node.js 24, `pnpm`, Rust stable, Lean `4.35.0`, and cached Mathlib4
`.olean` files (`--mode=quick`, `lean`, or `rust` run without external
mounts, while `--mode=verify` and `--mode=full` also run strict
`check:oracles` and expect `-e VIBE_ORACLE_ROOT=...` pointing to a
mounted local oracle mirror):

```sh
docker build -t vibe-reproduce .
docker run --rm vibe-reproduce --mode=quick
```

See [`Dockerfile`](Dockerfile),
[`docker-compose.yml`](docker-compose.yml), and
[`.devcontainer/devcontainer.json`](.devcontainer/devcontainer.json) for
container setup, and
[`note/experimental-methodology.md`](note/experimental-methodology.md)
with [`note/architecture.md`](note/architecture.md) for the grading
rubric and codebase map.

## License

MIT license. Use, modify, and build on it freely with attribution. See
[LICENSE](LICENSE). Written results and figures are shared under
CC-BY-4.0 (attribution).

## ClueSurf

Made by [ClueSurf](https://clue.surf).
