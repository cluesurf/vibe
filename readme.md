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
relative to diagonals (leading O(a²) directional distortion), and
strictly reversible update rules trap leftover ripples inside finite
boxes.

Vibe Theory replaces a flat grid with a fixed, infinite 4D curved
honeycomb tiled by identical 24-faced 4D blocks (24-cells). Each block
connects directly to 24 neighbors along symmetric directions that
cancel leading O(a²) directional distortion down to O(a⁴) at long
wavelengths (ka ≪ 1) in 4D space. At the same time, outward shells
carry exponentially more blocks (1, 24, 456 in ball shells and at
least 18ᴰ blocks at cusp depth D), giving reversible processes an
open hyperbolic sink where leftover computational ripples (scratch wake)
drain outward without deleting information or injecting randomness.

One fixed 8-step rule updates every block strictly from its 24
neighbors using exact integer-backed arithmetic, with zero
floating-point rounding and zero random numbers in the base automaton.
Running those steps in reverse recovers the prior state from the current
state alone, with no stored history log.

Vibe Theory treats local valenced information (−1, 0, +1) as the
4D interior (the bulk) and reads ordinary 3D physics on flat
cross-sections of that curved interior (the husk). The present is the
whole quantum amplitude state, where individual subjects correspond to
record branches weighted by squared amplitude under a posited Born
probability rule. Both the experience-first interior view and the Born
rule are stated upfront as explicit starting postulates rather than
derived from inert matter, and subject valence is a sign-flipping
(C-odd under polarity reversal) reading belonging to the subject
rather than conserved net electric charge.

That 4D {3,4,3,4} honeycomb is not an isolated geometric choice. It
sits as an exact index-1 hyperplane slice inside the 5D hyperbolic
orthoplex honeycomb {3,3,3,4,3}, which folds primitively out of the
even unimodular lattice E₁₀ with transverse complement D₄, organizes
32-facet Spin(10) matter and golden-ratio warped funnels, and pairs
with an integer Lorentzian O(4,2;ℤ) causal dual inside one rank-7
parent lattice L₅,₂.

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

- **Exact microscopic kernel (< 0.2 s, zero install).**
  [`test/universe.ts`](test/universe.ts) runs exact `BigInt` arithmetic
  over the localized cyclotomic ring ℤ[ζ₉][1/6] and confirms D₄
  O(a⁴) long-wavelength 4D isotropy, exponential {3,4,3,4} ball
  shell counts (1, 24, 456), empty-space stability, exact memoryless
  reversal, W(F₄)⁺ rotational covariance, and discrete T, CP, and
  CPT symmetry.
- **Anti-cheat Lean `4.35.0` verification.** Active Lean modules compile
  with `0 sorry`, 0 custom axioms, and `0 native_decide`, guarded by a
  transitive definition-AST freeze
  ([`comparator.json`](code/proof/comparator.json)), a 0-cycle
  dependency DAG
  ([`assumption-dag.json`](code/proof/assumption-dag.json)), and
  deliberately broken negative-control mutants and live definition
  perturbations
  ([`check-lean-mutants.ts`](task/check-lean-mutants.ts),
  [`check-lean-refuto.ts`](task/check-lean-refuto.ts),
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
  links (U₀, 0-link) is formally proved unable to produce dynamical
  spin-1 gauge bosons, spin-1/2 spinors, or Bell violation, which
  require adding link registers ($`U_*`$). Beyond that, the hard unsolved
  problems of theoretical physics remain explicitly open here too:
  non-perturbative real-time Lorentz protection, the continuum
  Yang-Mills mass gap, infinite-volume chiral gauge theory, dynamical
  nonlinear 4D quantum gravity, zero-parameter Standard Model constants,
  and single-shot Born actualization. See
  [Known Obstructions and Open Walls](#known-obstructions-and-open-walls)
  and the [Master Closure Ledger](note/master-closure-ledger.md).

## 5-Second Quick Start

Run the standalone zero-import `BigInt` kernel directly with Node
22.18+ or 24+ (no `pnpm install` or network download required,
finishes in under 0.2 s, or use
`node --experimental-strip-types test/universe.ts` on Node 22.6 to
22.17 and `npx -y tsx test/universe.ts` on older Node):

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

This verifies isotropic 24-direction wave spread at long wavelengths
(`defect=0n`), exponential ball shell counts (1, 24, 456), empty-space
stability (`U|V1> = |V1>`), exact memoryless reversal
(`normErr=0n, revDiff=0`), 576-way rotational symmetry (`covDiff=0`),
handedness turning on at k* = 4 interacting ripples, and exact T,
CP, and CPT symmetry alongside individual C and P breaking.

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
fixed, infinite 4D spatial {3,4,3,4} hyperbolic honeycomb of identical
24-cell blocks (regular 4D polytopes with 24 octahedral facets).
Unlike flat cubic grids (which suffer O(a²) axis distortion and r³
boundary scaling) or ad-hoc graph rewriting, every block connects along
the D₄ root directions, canceling leading grid-spacing a distortion
down to O(a⁴) at long wavelengths in 4D space. Each of a block's 24
directional ports carries a ternary tone in {-1, 0, +1}, and each
nonzero (±1) excitation carries a globally conserved role tag (2
roles in the base Fock kernel, expanding to 9 in multi-role
scattering).

Each beat applies 8 local layers (6 distinct unitary gates) in
palindromic order over the localized cyclotomic ring ℤ[ζ₉][1/6],
updating every block strictly from its own 24 ports and immediate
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
for the canonical link-bearing base $`U_*`$.

## Five-Dimensional Parent and Lorentzian Dual

Flat lattices break O(4) rotation at O(a²), carry no intrinsic
radial warping between high-energy and electroweak scales, separate
Euclidean geometry from Lorentzian lightcones, and attach fermion
multiplets as external labels. Lifting the 4D {3,4,3,4} base into its
5D paracompact orthoplex parent {3,3,3,4,3} connects unimodular
embeddings, Lorentzian causality, chiral matter, warped hierarchies,
continuum gravity, and fractal renormalization inside one integer
lattice architecture (kept explicitly in Tier B scoped extensions
alongside open continuum walls):

- **Unimodular E₁₀ embedding and index-1 {3,4,3,4} slice.** Inside
  the integer Gram lattice of {3,3,3,4,3} (signature (5, 1),
  unfitted cell-to-cell geodesic step $`e^{d_{\mathrm{cell}}} = \varphi^2`$), the short-root
  hyperplane v₀⊥ cuts out the 4D 24-cell honeycomb {3,4,3,4} with
  exact index 1. Upward, {3,3,3,4,3} embeds primitively into the
  even unimodular lattice $`E_{10} = \mathrm{II}_{9,1}`$ via ℤ₂ diagram folding of
  E₆⁺⁺ with unique transverse complement D₄, tying 24-cell
  horospheres directly to E₈ and Borcherds modular gluing
  ([`FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean`](code/proof/Vibe/FiveOrthoplex33343Spin10AndIndexOneEmbedding.lean),
  [`E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean`](code/proof/Vibe/E10UnimodularParentE6A2FoldingAndBorcherdsGluing.lean)).
- **Lorentzian O(4,2;ℤ) causal dual, L₅,₂ parent, $`\mathrm{SO}^+(3,1;\mathbb{Z})`$ boost rigidity, and interacting 4D causal nets.**
  Switching from signature (5, 1) to conformal signature (4, 2) on
  the identical even parity lattice yields $`L_{4,2} = D_{3,1} \oplus U`$, slicing
  the 24 minimal D₄ vectors into 6 future c = 1 null rays, 12
  spacelike links, and 6 past null rays with infinite-order integer
  Lorentz boosts, constructive SU(2,2) Penrose twistors, and strictly
  causal unitary Dirac and Weyl walks with zero Wick rotation. Inside
  D₃,₁, W(B₃) plus the integer boost $`\lambda_1 \in \mathrm{SO}^+(3,1;\mathbb{Z})`$ collapses
  rank-1/2/3/4/6 invariant counts from 1, 2, 2, 4, 7 to
  0, 1, 0, 1, 1 (c η and $`A (-x_0^2 + x_1^2 + x_2^2 + x_3^2)^2`$), while
  exponential 4 · 5ᵐ hyperboloid orbits prove a finite-stencil
  no-go. Interacting 2-body bound states on 4D D₄ obey
  $`E = \sqrt{M_{\mathrm{bound}}^2 + P^2}`$ and 1/γ contraction with O(a⁴) anisotropy
  (16,413× below 4D ℤ⁴), an 8-site 4D D₄ QCA keeps exact 0
  spacelike commutators, a 1+1D Margolus QCA verifies interacting
  scattering ($`|S - 1|`$ up to 1.8218), and 4D continuum
  Rieffel-warped Buchholz-Lechner-Summers wedges achieve boost-invariant
  interacting scattering ($`|S - 1|`$ up to 1.994, double-cone
  intersection open) alongside Type I vs III entropy scaling. Both
  signatures coexist inside $`L_{5,2} = D_4 \oplus U \oplus \langle-2\rangle \subset \mathrm{II}_{10,2}`$, where a
  four-test operational sieve isolates (3, 1) signature uniquely, free
  Sp(2, ℝ) gauge reduction removes two-time ghosts, curved
  conformal-dilaton coupling preserves Weyl compensator decoupling with
  zero Stelle ghosts, negative 2-planes form the 8D
  Bargmann-Hall-Wightman forward tube $`T_+`$ with compact D₄
  stabilizer, and Euclidean W(F₄) symmetry together with $`T_+`$ protects
  dimension-four and dimension-six operators to all loops. Inside the
  minimal unifying conductor-360 cyclotomic ring $`\mathbb{Z}[\zeta_{360}][1/30]`$
  (φ(360) = 96, with prime p = 73 proving $`\sqrt{5} \notin \mathbb{Q}(\zeta_{72})`$), one local
  reversible 3+1D FCC QCA $`U_*`$ combines LPS(S₅) link generators, 3D
  Weyl-FCC coins, the 12-frame A₄ sector, exact 0 outside-cone
  leakage, and nontrivial two-body elastic scattering ($`|S_0 - 1|`$ up to
  1.9958, optical theorem $`\le 4.44 \times 10^{-14}`$, real-space L = 16
  wavepacket collision matching 3-point Gauss-Hermite Lippmann-Schwinger
  within 7.22%). Directly on $`D_{3,1} \subset L_{4,2}`$, four fixed-clock operators
  (288-dim dense $`U_{\dagger}`$ with 2T/SU(2) covariance $`\le 5.92 \times 10^{-15}`$ vs
  0-link violation 18.76, 96-dim non-static 2T quantum-link
  $`U_{\mathrm{dyn}} = U_E U_{\mathrm{hop}}`$ commuting with both site Gauss generators to
  1.80 × 10⁻¹⁴, 4,116-dim 3D SU(2) light-cone walk with 0.000 × 10⁺⁰
  spacelike leakage, and 128-site 1D 2-body scattering with optical
  theorem $`\le 4.44 \times 10^{-16}`$) break the 0-link B-23 lock while keeping
  single-spinor 2T 2π double-cover monodromy (−1 vs A₄ +1)
  strictly separate from many-body B-45 exchange. Exact `BigInt` and
  Lean `4.35.0` proofs confirm that any finite-degree D₃,₁ stencil
  leaves a 1D Oₕ-invariant traceless rank-2 Lorentz tensor
  $`\mathrm{diag}(-3/4, 1/4, 1/4, 1/4)`$ (collapsed to $`\dim = 0`$ by $`\Lambda_{xy}`$, with
  Wick-rotated 1-loop splittings on non-W(F₄) finite-degree rules
  including coupled R = 1× D₃ +5.65 × 10⁻⁴ and single-species
  R = 2, 3 shells $`+7.96 \times 10^{-5} / +3.09 \times 10^{-4}`$), whereas foliation-free
  Poisson-sprinkled 3+1D causal sets (N = 200–2,000) preserve the
  intrinsic Johnston-type causal-matrix resolvent $`K_R(C)`$ to $`\le 2.43 \times 10^{-17}`$
  under $`\Lambda_{xy}`$/Λ₁₁₁ ($`d_{\mathrm{MM}} = 3.983`$, RMS scaling $`N^{-0.4751}`$ vs
  53.48%–59.20% preferred-frame shift), and warped 5D {3,3,3,4,3}
  $`N_{\mathrm{cells}} = 41`$ ($`z_{\mathrm{IR}} = 1.371 \times 10^{17}`$) IR-RG suppresses O(10⁻²) UV
  splitting below Crab ($`7.57 \times 10^{-18} < 10^{-15}`$) for $`\gamma_{\mathrm{LV}} \ge 15/17`$ and
  IR-localized modes c ≤ 1/17 while exposing UV-localized modes
  c > 1/2 at an O(1) floor (2c - 1)
  ([`LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean`](code/proof/Vibe/LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.lean),
  [`UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean`](code/proof/Vibe/UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean),
  [`TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.lean`](code/proof/Vibe/TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.lean),
  [`RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.lean`](code/proof/Vibe/RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.lean),
  [`L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.lean`](code/proof/Vibe/L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.lean),
  [`IntegerBoostRigidityAndInteracting4DCausalNet.lean`](code/proof/Vibe/IntegerBoostRigidityAndInteracting4DCausalNet.lean),
  [`Unified3DD4ScatteringBLKTAndCyclotomicFlavor.lean`](code/proof/Vibe/Unified3DD4ScatteringBLKTAndCyclotomicFlavor.lean),
  [`L42UnifiedCausalDynamicsAndLorentzBoundary.lean`](code/proof/Vibe/L42UnifiedCausalDynamicsAndLorentzBoundary.lean)).
- **Chiral Spin(10) facets, FRG-safe Pati-Salam unification, composite Higgs, flavor, and sequestering.**
  The 32 facets of one 5-orthoplex cell realize the anomaly-free
  Spin(10) Dirac spinor $`16_L \oplus 16_R`$ ($`\sin^2\theta_W = 3/8`$), a canonical
  S₃ cell coloring organizes three generations, warped curved-bulk
  orbifold walls trap mirror-free chiral zero modes above the hyperbolic
  branching threshold, and crystallographic T⁶/ℤ₁₂-I shifts satisfy
  exact modular invariance and Green-Schwarz anomaly cancellation across
  mirror-free 3 × 27 models, with ℤ₃ Wilson-line Kac classification
  yielding a unique three-family $`\mathrm{SU}(6) \times U(1)`$ branch alongside direct
  non-E₆ breaking to $`\mathrm{SU}(3)_C \times \mathrm{SU}(2)_L`$. On the shallow warped
  AdS₅ funnel, real $`54_H`$ $`(20', 1, 1)_R`$ scalars lower Pati-Salam
  unification to $`N_S = 44`$ (below the uniform all-λ < 1/2 Litim
  ceiling 47.65625, τₚ = 30× Super-Kamiokande at depths
  (Δ D = 4, 10)), and two-loop Machacek-Vaughn L₅ = 34 (3,459.5 GeV)
  split-adjoint plus EW-doublet thresholds reach $`\Delta_{\mathrm{unif}} = 0.1247`$ under exact
  PDG 5-flavor top decoupling ($`b_{\mathrm{em}}^{(5f)} = 17/9`$,
  $`\tau_p = 4.54 \times 10^{35}\,\mathrm{yr} = 18.9\times`$ Super-Kamiokande, −3.36σ propagated residual,
  with 9/9 untuned $`\alpha_{\mathrm{GUT}}^{-1}`$ candidates ruled out past 28σ and complete
  $`\mathrm{Spin}(7)/\mathrm{SU}(5)`$ KK shells widening the gap). Sign-corrected warped IR-BLKT
  electroweak KK mass splitting at r/L₅ = 1/32 ($`M_{\mathrm{KK},\mathrm{EW}} = 1{,}982.5\,\mathrm{GeV}`$)
  cuts $`\Delta_{\mathrm{unif}}`$ more than in half to 0.0578 (+1.56σ propagated,
  $`\tau_p = 4.01 \times 10^{35}\,\mathrm{yr}`$), while sub-percent continuous BLKT shifts
  (0.288% to 0.611%) put all three PDG couplings inside 1σ, while
  dynamical 5D warped orbifold one-loop UV brane-kinetic counterterms
  combined with exact modified-Bessel KK thresholds at L₅ = 34
  ($`M_{\mathrm{KK}} = 3{,}459.47\,\mathrm{GeV}`$, first KK gauge boson 8,486.44 GeV, removing
  the 1.98 TeV IR-BLKT LHC resonance tension) close all three
  couplings inside propagated 1σ across $`\Lambda_{\mathrm{UV}}/k \in [2.836, 7.321]`$ and
  inside bare 1σ at the reduced-Planck cutoff
  $`\Lambda_{\mathrm{UV}} = M_{\mathrm{Pl},\mathrm{red}} = 4.329 k`$ ($`\Delta_{\mathrm{unif}} = 0.0035`$, $`\sin^2\theta_W = 0.23131`$ at
  +0.5σ bare and +0.09σ propagated, $`\tau_p = 3.72 \times 10^{37}\,\mathrm{yr}`$, while
  disclosing $`M_{\mathrm{GUT}} = k / 15.44`$ and 5D 8.32 TeV X, Y KK
  localization). Extending that UV audit across L₅ ∈ [28, 38] shows
  M1 at L₅ = 34 closes unification strictly below 5D strong coupling
  ($`\Lambda_{\mathrm{UV}} \le M_5 = 2.656 k`$) with $`L_\infty`$-minimal traceless UV splitting
  $`\Delta\delta_{\mathrm{UV}} = 0.0425`$ (0.53× single-mode 1-loop NDA 1/(4π)), whereas
  direct μ = k matching fails NDA ($`9.2\times\text{–}10.5\times \mathrm{SU}(5)`$ NDA) and
  lowering $`k = M_{\mathrm{GUT}}`$ raises the true gravity cutoff to
  M₅/k = 16.47 ($`\mathrm{spread} = 1.42\text{–}1.72`$ at LHC-safe L₅ = 30, 31).
  Simultaneously, unprotected 5D (-,+) 8.32 TeV X, Y KK exchange
  falsifies realistic warped flavor localization c(10₁) = 0.625 even
  at θ₁₃ = 0 ($`\tau_p = 0.809\,\mathrm{yr}`$ conservative, requiring unmixed
  c(10₁) ≥ 0.97194), and even UV-pinned c(10₁) = 1.15 fails
  Super-Kamiokande for any $`\theta_{13} > 5.998 \times 10^{-7}`$ into c(10₃) = 0,
  proving TeV-KK 5D SU(5) requires $`\mathbb{Z}_3^B`$ baryon-number parity or
  bulk-split 10. On the deep electroweak funnel,
  opposite-sign $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ MCHM₅ double-tuning suppression lowers
  electroweak tuning to $`\Delta_{\mathrm{BG}} = 30.3`$ (2.45 TeV two-funnel) and
  63.8 (3.46 TeV canonical) while clearing LHC Run-3 and electroweak
  precision bounds via 1-loop $`\Delta T_{\mathrm{ferm}} > 0`$ (whereas all MCHM₁₄
  14-plets remain > 160). Off-diagonal ℤ₁₂ WL7 mixing (E₂₁,
  k = 1) collapses 18-observable PDG flavor χ² to 4.89
  ($`\delta_{\mathrm{CKM}} = 65.71^{\circ}`$) and modular $`\tau = \omega + \varepsilon`$ hits 3.94, whereas
  strictly under-parameterized predictive ($`k_{\mathrm{continuous}} = 0`$,
  $`k_{\mathrm{discrete}} \in \{6, 9, 12\} < 18`$, dof ∈ {12, 9, 6}) ℤ/24 bulk-flux
  ($`\lambda_{24} = e^{-k L_{\mathrm{EW}} / 24} = 0.21787`$) and native ℤ[ζ₉] unitary
  textures cut all-18 RMS to 0.1943 dex (P12, 16/18 within 2×,
  empirical $`p = 2.00 \times 10^{-4}`$ across 5,000 random trials, beating
  SM₁₈ factor-of-2 BIC 40.02–44.38 vs 52.03 with out-of-sample
  generalization on CV_P6/CV_P9, while candidly retaining an
  irreducible sub-percent χ²/dof = 1,925.8 precision floor below
  SM₁₈ exact PDG $`BIC_\chi^2`$). Mapping the discrete-to-continuous flavor
  Pareto frontier ($`\mathbb{Z}/17 \to \mathbb{Z}/24 \to \mathbb{Z}/48 \to \mathbb{Z}/72`$ drops P12 RMS
  $`0.3306 \to 0.1943 \to 0.1638 \to 0.1602\,\mathrm{dex}`$) under zero-leakage CV
  exposes P12 split overfitting (1.14–1.17 dex vs 0.55–0.57 dex on
  H6_P8/P5), shows matched stars-and-bars nulls saturating in-sample
  $`p_{\mathrm{adj}} = 1.00`$ while held-out P9 CV retains $`p = 1.80 \times 10^{-2}`$ to
  4.00 × 10⁻³, and proves even over-parameterized continuous fluxes
  (kₜₒₜ = 19) cannot beat SM₁₈ $`BIC_\chi^2 = 52.03`$ under rigid
  $`|F_{ij}| = 1/\sqrt{3}`$ UV textures. Unimodular
  Fibonacci KNP 2-axion alignment achieves $`R_{\mathrm{CH}} = 1.0000`$ and DESI DR2
  95% CL χ² = 3.85 (contrasted against Strong WGC and non-phantom
  w ≥ -1 walls), while discrete global Kaloper-Padilla sequestering
  cancels radiative vacuum shifts across 120 orders of magnitude
  alongside exact Lucas-number $`\varphi^{16} + \varphi^{-16} = 2{,}207`$ seesaw step rigidity
  ([`BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo.lean`](code/proof/Vibe/BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo.lean),
  [`T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy.lean`](code/proof/Vibe/T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy.lean),
  [`FRGSafePatiSalam20PrimeAndGaugeHiggsUnification.lean`](code/proof/Vibe/FRGSafePatiSalam20PrimeAndGaugeHiggsUnification.lean),
  [`TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification.lean`](code/proof/Vibe/TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification.lean),
  [`RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases.lean`](code/proof/Vibe/RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases.lean),
  [`ComplexWL7CKMMCHM14NaturalnessAndKNPWGC.lean`](code/proof/Vibe/ComplexWL7CKMMCHM14NaturalnessAndKNPWGC.lean),
  [`DiscreteOrthoplexUnificationYukawaAndSequestering.lean`](code/proof/Vibe/DiscreteOrthoplexUnificationYukawaAndSequestering.lean),
  [`Unified3DD4ScatteringBLKTAndCyclotomicFlavor.lean`](code/proof/Vibe/Unified3DD4ScatteringBLKTAndCyclotomicFlavor.lean),
  [`FiveDBraneLoopUnificationAndPredictiveZ24Flavor.lean`](code/proof/Vibe/FiveDBraneLoopUnificationAndPredictiveZ24Flavor.lean),
  [`UVBraneThresholdMatchingAndSubpercentFlavorBridge.lean`](code/proof/Vibe/UVBraneThresholdMatchingAndSubpercentFlavorBridge.lean)).
- **5D BKLS fluid-gravity, Picard-Lefschetz thimbles, inhomogeneous perfect Regge gravity, Faddeev-Popov measure, and horizon entanglement.**
  Projecting the 24 D₄ roots onto three dimensions produces
  isotropic D3Q19 lattice hydrodynamics whose deterministic flows
  close the 5D Bredberg-Keeler-Lysov-Strominger (BKLS) cutoff vacuum
  Einstein equations with zero fitted parameters, paired with Busemann
  Weyl-flattening identities and periodic 4D D₄ Regge and first-order
  Cartan-Palatini / Holst complexes verifying exact flat-space
  diffeomorphism zero modes ($`\le 1.21 \times 10^{-14}`$), exact GL(4) / O(4)
  bivector Hodge covariance, nonlinear discrete Bianchi identities
  (7.88 × 10⁻¹⁵), and quadratic O(a²) Einstein-Hilbert convergence.
  Bahr-Dittrich block Schur-complement elimination suppresses curved
  O(ε₀²) diffeomorphism breaking 2.84× (Level 1) to 3.73×
  (Level 2), Picard-Lefschetz thimbles cure curved D₄
  Gibbons-Hawking-Perry modes and multi-variable 4D Lorentzian Regge
  sign oscillations (4.69× to 5.60×, explicit Aₕ = 0 / V₄ = 0
  branch-cut safe radius $`R_{\mathrm{safe}} = 0.2458`$) with holomorphic
  Faddeev-Popov Jacobian cancellation (8.01 × 10⁻¹³ vs 6.10% to
  10.99% error without $`\Delta_{\mathrm{FP}}`$), periodic D₄ torus linearization
  confirms Ward identity 1.03 × 10⁻¹⁵ with strictly 2 positive-norm
  massless spin-2 helicities and zero trace ghost at a = 1/2, curved
  D₄ Pauli-Villars horizon entanglement achieves 7.26× anisotropy
  suppression with Gaussian modular first law $`\le 1.55 \times 10^{-11}`$ and
  unitary Page-Petz recovery $`F_{\mathrm{Petz}} = 0.9963`$ to 0.9988, and
  compact-Brillouin-zone running at the finite {3,3,3,4,3} cutoff
  keeps zero-mode gravity weakly coupled
  ($`g_N(k_{\mathrm{UV}}) = 0.00211`$ to 0.00212 ≪ 1). Pushing refinement to
  Level 3 via conforming 4D Kuhn-Freudenthal on-shell radial domes
  (m = 1–4, S = 16–4,096, $`N_z = 0\text{–}128`$) suppresses curved
  diffeomorphism breaking 12.134× on S⁴(K) and 13.398× on an
  inhomogeneous Weyl star (contrasted against barycenter 1-5 pancake
  collapse 0.842×), curved off-center S⁴(K = 4s) harmonic slices
  resolve the discrete Faddeev-Popov Gribov horizon $`s_G = 1.2450`$
  ($`K_G = 4.9802`$, raw orbit $`W_{\mathrm{signed}} = 1`$ vs $`W_{\mathrm{unsigned}} = 3`$,
  inside-Ω FP error $`\le 3.71 \times 10^{-13}`$ vs 18.42% omitted),
  zero-regulator (α = 0) multi-sheet R₂ Riemann continuation
  carries Lorentzian Regge thimbles past Aₕ = 0 and V₄ = 0 through
  Λ = 30 (dual error $`\le 1.48 \times 10^{-9}`$ vs 437% to 1,184%
  principal-branch failure), and a 10-qubit backreacting D₄/ℤ[ζ₉]
  unitary Page circuit advances $`t_{\mathrm{Page}}`$ by 10.91% alongside
  Hayden-Preskill recovery (1.968 → 2.000 bits), Planck-cell echo
  combs (19.2× to 24.1×), bare D₄ spherical $`c_{\mathrm{log}} = -0.010662`$
  plus Sen 1-loop Schwarzschild traces, and exact 4D 2-loop lattice
  vacuum sunsets ($`I_{\mathrm{sunset}}(L = 16) = 0.00622203`$). Spectral projection
  proves that 99.9937% of the m = 4 Kuhn-Freudenthal physical-mode
  softening is the GHP conformal breathing mode (0.06216, flipping to
  −0.44394 at Weyl = 0.02) while all three TT modes stiffen
  (17.52× $`|\lambda_g|/|\lambda_{\mathrm{TT}}|`$ decay), and adding the integrated
  Starobinsky R² counterterm restores strict monotonic dimensionless
  ratio decay through m = 4 (12.434× on S⁴, 13.931× on
  Weyl = 0.02 at $`c_R = 0.25`$, 0 spin-2 ghosts, vs 40× to 1,076×
  positive local hinge-R² degradation). On a coupled 2-vertex
  24-simplex curved S⁴ complex with strictly zero external quartic
  (κ₄ = 0), intrinsic pure-Regge orbits cross on-shell horizons
  ($`s_H = 0.2919`$ 1-vertex, 0.5971 2-vertex), and the 8 × 8 harmonic
  Faddeev-Popov operator crosses sequential horizons $`s_{G,1} = 0.3004`$
  and $`s_{G,2} = 0.3279`$ with $`\le 9.27 \times 10^{-13}`$ 2D gauge invariance
  inside Ω, unfiltered northern-hemisphere 3-, 5-, and 9-copy
  cascades ($`W_{\mathrm{signed}} = +1`$), 0.028% signed across-horizon restoration
  (vs 15.76% unsigned and 457.74% single-branch), and an exact
  compact S¹ Neuberger 0/0 witness ($`W_{\mathrm{signed}} = 0`$ vs 4).
  Adding explicit tangential gauge fixing $`+(\mu_{\mathrm{gf}} / 2) \sum \lVert \tau_z \rVert^2`$
  converges 200-DOF m = 3 `full_spatial_5N` ($`|g_z| \le 3.0 \times 10^{-13}`$,
  $`\mathrm{SchurFD} \le 3.41 \times 10^{-8}`$, lifting $`\min |\lambda(H_{zz})|`$ from
  2.27 × 10⁻⁵/1.57 × 10⁻⁵ to 2.68) and matches Householder-QL
  projection within 0.05%–0.52% at $`\mu_{\mathrm{gf}} = 10^{-1}`$ (while disclosing
  16.80%–18.05% conf drift across [10⁻², 10⁻¹]). On an exact
  O(5)-reflected B₄-regular 2-star with dynamically unfrozen shared
  seam vertices (seam DOFs 4, 10, 20, 0 non-manifold tets,
  Hartle-Sorkin < 10⁻¹³, monotone bare $`|\lambda_g|`$
  $`1.972 \times 10^{-3} \to 5.482 \times 10^{-4} \to 2.730 \times 10^{-4}`$, bare
  $`\lVert H_{12} \rVert_F \in [2.24 \times 10^{-2}, 3.51 \times 10^{-1}]`$), `global_rank1_r2` leaves
  k ≠ 0 unlifted ($`\le 5.11 \times 10^{-15}`$), whereas `local_star_r2` lifts
  both k = 0 and k ≠ 0 cleanly ($`\min |\mathrm{TT}|`$ untouched < 0.02%,
  $`|\lambda_g| \le 1.003\times`$ bare, beating `local_hinge_r2` by 12.7× to
  920.9×). Coupled 3-vertex (12 × 12 $`\Delta_{\mathrm{FP}}`$, κ₄ = 0) curved S⁴
  Neumann graph-Laplacian cascades resolve sequential horizons
  $`s_{G,1} = 0.300370`$, $`s_{G,2} = 0.310245`$, and $`s_{G,3} = 0.330421`$
  (1 : 2 gap ratio, inertia 12 → 11 → 10 → 9), inside-Gribov 3D
  invariance $`\le 2.41 \times 10^{-8}`$ (vs 42.00% without $`|\det \Delta_{\mathrm{FP}}|`$),
  unfiltered 3-, 5-, and 27-copy ([8, 12, 6, 1],
  $`W_{\mathrm{signed}} = +1`$, raw 3D GL (0.9987, 26.930)) cascades, and matched
  6-node across-$`s_{G,1}`$ signed restoration 0.008%–0.017% (vs
  11.33% unsigned and 716.07% naive-1)
  ([`FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge.lean`](code/proof/Vibe/FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge.lean),
  [`UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean`](code/proof/Vibe/UnifiedTubeDomainO52AndNonlinearD4ReggeGravity.lean),
  [`TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.lean`](code/proof/Vibe/TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.lean),
  [`RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.lean`](code/proof/Vibe/RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.lean),
  [`L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.lean`](code/proof/Vibe/L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi.lean),
  [`PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.lean`](code/proof/Vibe/PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.lean),
  [`CurvedD4HorizonEntanglementAreaAndModularFlow.lean`](code/proof/Vibe/CurvedD4HorizonEntanglementAreaAndModularFlow.lean),
  [`Interacting4DD4ReggePicardLefschetzThimbleFlow.lean`](code/proof/Vibe/Interacting4DD4ReggePicardLefschetzThimbleFlow.lean),
  [`InhomogeneousPerfectReggeFaddeevPopovMeasure.lean`](code/proof/Vibe/InhomogeneousPerfectReggeFaddeevPopovMeasure.lean),
  [`BackreactingD4HorizonAndLevel3ReggeGribov.lean`](code/proof/Vibe/BackreactingD4HorizonAndLevel3ReggeGribov.lean),
  [`MultivertexCurvedGribovAndReggeSofteningCounterterm.lean`](code/proof/Vibe/MultivertexCurvedGribovAndReggeSofteningCounterterm.lean),
  [`GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov.lean`](code/proof/Vibe/GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov.lean)).
- **Hurwitz fractal blocking, warped hard-wall YM and Tomboulis bounds, curved AdS₅ Hodge calibration, and unquenched chiral orbifolds.**
  Left quaternion multiplication by π = 1 + i generates a
  bidirectional $`\lambda = \sqrt{2}`$ self-similar blocking tower on D₄ preserving
  exact W(F₄) spherical 5-design isotropy at every scale, suppressing
  directional Widom area-law anisotropy to $`O(k_F^4)`$ (778× over ℤ⁴
  at small $`k_F`$) and gaining an exact +12.5% (9/8) un-gauged
  Dobrushin DLR window from D₄'s 8 triangles and 16 neighbors per
  link versus ℤ⁴'s 6 squares and 18 neighbors while confirming
  that non-amenable {3,4,3,4} breaks amenable swap bounds
  ($`|\partial_E B_R| / |B_R| \ge 21.51`$). On {3,3,3,4,3}, 192-cell and
  384-cell closed congruence quotients eliminate 100% of spurious
  triangles, prove the extensive $`b_1^{(4)} - b_1^{(3)} \ge V - 2`$ four-cycle
  zero-mode obstruction, collapse curved AdS₅ Maxwell Hodge-star
  uncertainty to ±1.72% ($`\beta_{\mathrm{phys}}(\mathrm{SU}(3)) = 8.8764`$, +18.8% above
  $`\beta_c = 7.471`$), and verify unquenched $`|\mathrm{Pf}|`$-weighted S³ ⊂ S⁶
  chiral rotor sampling (pure $`\mathrm{SU}(2)_L`$ Kramers positivity
  $`\le 3.51 \times 10^{-14}`$, 28/28 zero bilinears, Smit-Swift FM ordering at
  $`\beta_{\mathrm{rotor}} = 0`$), dynamical 5D radial gauge links $`U_y`$
  (3.39 × 10⁻¹⁶ covariance), and mixed fundamental-adjoint
  SU(2)/SU(3) scans on Q₃⁽¹⁹²⁾ ruling out a continuous UV
  critical endpoint before the classical positivity walls. On the
  warped hard-wall interval ($`\cosh(2 \ln \varphi) = 3/2`$), exact Neumann zero
  modes separate from Hardy-Poincaré Robin/Dirichlet gaps, unrescaled
  pure-SU(3) 2-loop running requires $`\beta_{\mathrm{UV}}^{(\mathbb{Z}^4)} = 38.3841`$ at
  $`y_{\mathrm{IR}} = 45`$ (1.803 GeV), and deterministic 4D Tomboulis decimation
  confines SU(2)/SU(3) across β ∈ [0.1, 14.0] versus U(1)
  Coulomb and 5D Q₃⁽¹⁹²⁾ SU(2) deconfinement ($`\beta_c \approx 1.028`$),
  while O(β) p → 1⁺ interpolation spread overwhelms $`\sigma_{\mathrm{dec}}`$ and
  pins the flat-ℝ⁴ Clay continuum obstruction. Replacing the sharp
  hard wall with a quadratic soft-wall dilaton Φ(z) = c z² restores
  exact linear glueball Regge trajectories (R² = 1.00000000,
  $`2++/0++ = \sqrt{2} = 1.4142`$ under BF/dilaton split, surviving {3,3,3,4,3}
  metric modulation at R² ≥ 0.999988), exact D₄ plaquette conflict
  combinatorics ($`I_{N_{\mathrm{edge}}[p_0]}(\mu) = 1 + 22 \mu + 138 \mu^2 + 286 \mu^3`$)
  lift single-plaquette monomer radii 1.2646× (0.021146) and
  unconditional multi-plaquette Haar-closed Yang-Mills thresholds to
  0.03128 (SU(2)) and 0.04989 (SU(3)) alongside heat-kernel
  reach 0.30923/0.68088 and $`B_2 \circ D_4 \circ B_2`$ decimation matching
  $`\Delta\beta_{\mathrm{MK}} = N^2/8`$ (595/458 steps across [0.337, 298]/[0.633, 516]).
  On branching hyperbolic radial complexes, cumulative branching above
  $`b_c = \varphi^2 = 2.618034`$ cuts IR disorder 1 - u₅ from 0.9888 to
  0.0316 and 1D chain chiral violation 7.4× (vs 0.9554 on the
  non-cumulative control), direct 14-quartet Spin(7) four-fermion
  pairing ($`g_{\mathrm{4f}} \ge 1.0`$) plus frustrated $`\beta_{\mathrm{rotor}} < 0`$ on an 8-site D₄
  torus drives a zero-Goldstone paramagnetic SMG phase
  ($`\chi_\varphi: 1.738 \to 0.997 \to 0.591`$, finite-L₅ = 6 Shamir residual
  1.75 × 10⁻⁹), and Parlett-Reid/LU/QR factorization verifies general
  2n × 2n (2n ≤ 24) Kramers Pfaffian positivity
  $`\det(M) = \mathrm{Pf}(J M)^2 \ge 0`$ to 5.68 × 10⁻¹⁴ against Kramers-breaking
  sign-problem controls. Replacing the ℤ⁴ proxy and external soft-wall
  ansatz, native 4D D₄ tetrahedral blocking proves exact tree-level
  matching $`\beta^{(\mathbb{Z}^4)} = 2 \beta^{(D_4)}`$, planar $`q_{\mathrm{tri}} = 4`$ / transverse
  $`\zeta_{D_4} = 4`$, and a 4-family link-disjoint A₂ cover ($`\eta_{D_4} = 1/4`$)
  while candidly showing $`\Delta f_{D_4} / \sigma_{\mathrm{dec}}`$ still diverges exponentially
  (2.01× to 2.93× wider per unit 4-volume than ℤ⁴), and coupled
  dynamical 5D Einstein-dilaton (IHQCD) gravity generates Φ(z) ~ c z²
  (R² = 0.999592), 0++/2++ splitting (1.0730 at c₁ = 1.0,
  1.3985 at c₁ = 18), and linear Regge trajectories (R² ≥ 0.9989,
  ≤ 0.33% shift under {3,3,3,4,3} modulation $`\varepsilon_{\mathrm{cell}} \le 0.30`$). On
  exact isometric {3,3,3,4,3} radial complexes, free-leaf trees stay
  Haar-disordered independent of b (1 - u₅ = 0.981954) while
  horizontal D₄ horosphere rigidity sharpens an exact Bethe-Peierls
  cavity Z₂ ordering threshold at $`\beta_{\mathrm{horiz},c}(D_4) = 0.859335`$ (tree
  lower bound, $`W_{\mathrm{IR}}(6) \to 0.97511`$, verified on 1,093-node zₕ = 4
  MC), periodic 4D D₄ Spin(7) SMG stays
  O(1) paramagnetic through N = 32 ($`\beta_{\mathrm{rotor}} \in [-1.0, 0.0]`$,
  $`g_{\mathrm{4f}} \ge 1.0`$) and survives dynamical $`\mathrm{SU}(2)_L`$ gauge links on N = 16
  while exposing an antiferromagnetic Néel boundary at
  $`\beta_{\mathrm{rotor}} \le -2.0`$, and generic $`U(1)_Y`$ Pfaffian dispersion confirms
  anomaly cancellation (O(g₁⁵) pure $`U(1)_Y`$, O(g₁³) in
  $`\mathrm{SU}(2)_L \times U(1)_Y`$) yet quantifies an O(1) non-perturbative sign
  obstruction ($`\langle \cos \theta\rangle = 0.097\text{–}0.666`$) on strong and Haar links.
  Testing real loopy D₄ 3-cycles on the strictly simple 2-cycle-free
  [4, 4, 4, 4] N = 128 quotient (4,096 simple triangles, 0
  2-cycles) against a simple triangle-free N = 128 zₕ = 24
  bipartite control (Wolff + overrelaxation, $`\mathrm{hot\text{–}cold} \le 0.0212`$)
  places the 64v128 Binder crossing at 0.8574 ± 0.0155 (within
  0.12σ of Bethe-Peierls 0.859335, with small `~1–2%` 3-cycle
  suppression $`|m| = 0.1640`$ vs 0.1917). Root-triangle-weighted
  dynamical $`\mathrm{SU}(2)_L`$-gauged N = 8, 16, 32 Spin(7) SMG FSS keeps
  all 18/18 SMG rows O(1) paramagnetic ($`|\alpha_L| \le 0.08`$,
  $`|\alpha_{\mathrm{sL}}| \le 0.06`$, converged overrelaxed Landau fixing < 10⁻⁷,
  5-copy orbit spread $`\le 1.21 \times 10^{-7}`$), cleanly separated from Higgs FM
  (+0.39–+0.58) and AF Néel (+0.39–+0.70), while exact massless
  Ginsparg-Wilson Neuberger overlap ($`\mathrm{GW} \le 7.99 \times 10^{-14}`$ on
  [2, 2, 1, 1] and [3, 3, 1, 1]) eliminates O(g₁¹) tadpoles,
  verifies $`\mathrm{SM} 16_L`$ g₁⁴.71 and curved Lüscher s⁴.99 vs anomalous
  s³.03, confirms gauge-covariant $`K_C(U)`$ and $`K_{\mathrm{VL}}(U)`$ Kramers
  reality ($`\langle \cos\rangle = 1.000000000000`$), and candidly confirms
  volume-growing rough-Haar $`U(1)_Y`$ phase dispersion (RMS = 0.0843
  at V = 4 to 0.315 at V = 9). Pushing both fronts further in
  compiled Rust, exact W(F₄) orbit enumeration through perimeter
  L = 8 (171,068,016 raw loops to 10,887 unoriented orbits,
  15,713.1× compression vs 1,157.8× on ℤ⁴) paired with
  unconditional H₂₃ = {x₂ = x₃} diagonal link-hyperplane reflection
  positivity tightens L ≤ 8 D₄ Makeenko-Migdal + RP SDP brackets by
  11.8%–23.2% across all 10/10 crossover couplings
  β ∈ [0.35, 6.00] (SU(2), SU(3), SU(∞)), kernel-certifies 9/9
  sparse rational LDLᵀ dual witnesses in Lean `4.35.0` (with
  constructive feasibility on all 6/6 kernel systems plus 6/6 full
  62-variable `BigInt` certificates), and agrees with all 40/40 live
  L = 4, 6 D₄ SU(2)/SU(3) Monte Carlo measurements while proving
  that finite-perimeter L ≤ Lₘₐₓ brackets do not imply a continuum
  mass gap. In parallel, strictly simple 2-cycle-free 4D D₄ horosphere
  Binder crossings (N = 128, 256, 648, up to 20,736 simple
  triangles) resolve an upward 3-cycle shift
  $`\Delta\beta_c(D_4 - \mathrm{Rnd}) = +0.00775 \pm 0.00285`$ (+2.72σ, +0.01267 above
  Bethe-Peierls 0.859335) on the same-shape orthogonal pair 128v648,
  strictly simple unit-multiplicity N = 128 → 256 $`\mathrm{SU}(2)_L`$-gauged
  Spin(7) SMG keeps all 15/15 SMG rows O(1) paramagnetic
  ($`|\alpha_L| \le 0.14`$, converged Landau $`\le 4.000 \times 10^{-8}`$) cleanly separated
  from O(N)-growing Higgs FM and AF Néel controls, and true native 4D
  D₄ massless Neuberger overlap achieves 3.00× Wilson doubler
  compression ([0, 8/3]), exact GW/Lüscher algebra, and O(g₁⁵) vs
  O(g₁³) anomaly separation on self-loop-free N = 32 while candidly
  refuting rough-Haar $`U(1)_Y`$ phase suppression (D₄ RMS is
  2.26×–6.24× larger than matched-volume ℤ⁴ at m₀ = 1.0 due to
  D₄'s 3× smaller on-site diagonal shift $`2 r_W - m_0 = 1.0`$)
  ([`FractalHurwitzD4TowerAndBranching5DSU3RG.lean`](code/proof/Vibe/FractalHurwitzD4TowerAndBranching5DSU3RG.lean),
  [`FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.lean`](code/proof/Vibe/FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness.lean),
  [`D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps.lean`](code/proof/Vibe/D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps.lean),
  [`FiveDQ3QuotientCurvedHodgeStarAndGaugedChiralOrbifold.lean`](code/proof/Vibe/FiveDQ3QuotientCurvedHodgeStarAndGaugedChiralOrbifold.lean),
  [`UnquenchedSpin7PfaffianRadial5DChiralAndMixedQ3.lean`](code/proof/Vibe/UnquenchedSpin7PfaffianRadial5DChiralAndMixedQ3.lean),
  [`WarpedHardWallYMConfinementAndTomboulisBounds.lean`](code/proof/Vibe/WarpedHardWallYMConfinementAndTomboulisBounds.lean),
  [`SoftWallDilatonGlueballsAndFPPolymerBridge.lean`](code/proof/Vibe/SoftWallDilatonGlueballsAndFPPolymerBridge.lean),
  [`BranchingOrthoplexChiralSMGAndKramersPfaffian.lean`](code/proof/Vibe/BranchingOrthoplexChiralSMGAndKramersPfaffian.lean),
  [`NativeD4TetrahedralRGAndDynamicalIHQCDDilaton.lean`](code/proof/Vibe/NativeD4TetrahedralRGAndDynamicalIHQCDDilaton.lean),
  [`IsometricBranchingGaugeAndThermodynamicD4SMG.lean`](code/proof/Vibe/IsometricBranchingGaugeAndThermodynamicD4SMG.lean),
  [`LoopyD4HorosphereGaugedSMGAndOverlapPfaffian.lean`](code/proof/Vibe/LoopyD4HorosphereGaugedSMGAndOverlapPfaffian.lean),
  [`D4HighOrderLoopBootstrapSDP.lean`](code/proof/Vibe/D4HighOrderLoopBootstrapSDP.lean),
  [`D4LargeScaleGaugeAndChiralOverlap.lean`](code/proof/Vibe/D4LargeScaleGaugeAndChiralOverlap.lean)).
- **Real-data GWOSC O1-O4b gravitational-wave stack and physical optical-tweezer qLDPC shootout.**
  A SHA-256-pinned offline stack of 26 coincident H1+L1 binary black
  hole mergers across GWOSC O1 through O4b sets a power-constrained
  stacked Kerr echo upper limit A₉₅ = 0.02562 (Z = -0.2699,
  p = 0.6064, 0.02616 on 20 comb-complete events, GW250114
  A₉₅ = 0.02676, 49.90σ injection recovery) and a strict
  inspiral-valid ($`f \le f_{\mathrm{ISCO}}`$, 14/26 BBHs) TaylorF2 quartic
  dispersion bound $`E_{\mathrm{QG},4} \ge 2.5593 \times 10^{-8}\,\mathrm{eV}`$ (Q₄/dof = 1.025,
  1.65× over O1-O2), refined under full 6-parameter
  $`(\varphi_c, t_c, \ln M_c, \eta, \chi_{\mathrm{eff}}, c_p)`$ Bayesian marginalization to
  $`E_{\mathrm{QG},4} = 1.9660 \times 10^{-8}\,\mathrm{eV}`$ (Laplace) and $`1.9706 \times 10^{-8}\,\mathrm{eV}`$ (4-chain
  MCMC, $`\hat{R} \le 1.0170`$, 1.88× widening, flat-prior floor
  $`1.2324 \times 10^{-8}\,\mathrm{eV}`$, with aligned-spin C¹ IMR on the 12 heavy
  mergers candidly rejected at $`Q_4/\mathrm{df} = 10.816`$). On neutral-atom Rb-87
  optical-tweezer hardware,
  a 48-point shared-ancilla sequential X+Z sweep governed by the exact
  sextic minimum-jerk optimum $`T_s^* = (6 C_h T_2)^{1/7}`$ shows 4D
  single-shot ternary qLDPC winning all 24/48 optimal-shuttle clocked
  cycles/atom points (up to 18.76× vs 2D surface codes and 15.13×
  vs IBM bivariate-bicycle [[144, 12, 12]] at 8.98× to 17.14×
  logical clock speed), while explicitly falsifying the 4D advantage on
  all 24/48 rushed 0.4× hot shuttles and on 45/48 sub-threshold
  passive idle memory points below 1,000 atoms. Circuit-level
  simulations with exact primal-dual Edmonds Blossom MWPM (0.0 vs
  Bitmask DP on 32 graphs), sliding-window 3D space-time GF(2)
  BP-OSD-2 on IBM BB [[144, 12, 12]] (0/160, $`p_1 < 1.56 \times 10^{-3}`$,
  $`> 1.65\,\mathrm{s}/atom`$), and two-stage GF(3) BP-OSD-2 on explicit direct 4D
  D₄ {3,3,4,3} 16-cell honeycombs (V = 9, 16, 25,
  $`f = (V, 12V, 32V, 24V, 3V)`$, k = 6, weight-4 $`H_Z`$ X-error sector)
  confirm 0/180 failures ($`p_1 < 4.37 \times 10^{-4}`$) in ideal and qutrit
  leakage regimes and 0/160 ($`p_1 < 4.92 \times 10^{-4}`$) under nonzero atom
  loss $`p_{\mathrm{loss}} \in \{10^{-3}, 3 \times 10^{-3}\}`$ on V = 9 at 221–259 Hz
  (10.6×–12.0× faster clock than IBM BB12 while IBM BB12 retains
  higher passive idle τ/atom). Exact algorithmic minimum-distance
  certification locks direct 4D D₄ {3,3,4,3} at **[[288, 6, 6]]₃**
  (V = 9, $`d_Z = 6`$ exact, $`d_X \in [11, 18]`$) and **[[512, 6, 8]]₃**
  (V = 16, $`d_Z = 8`$ exact, $`d_X \in [11, 24]`$), while joint CSS
  ($`H_X + H_Z`$) circuit-level GF(3) BP-OSD-2 exposes weight-8 $`H_X`$
  as the physical bottleneck (2/120 ideal, 17/120 under 1.5×
  qutrit penalty + leakage vs 0/120 $`H_Z`$, with IBM BB12 0/80
  beating D₄ on passive lifetime and cycles/atom while D₄ retains
  10.6× logical clock speed, and 3-arm $`H_X`$ ablation isolating
  Stage-2 $`[H_X | I]`$ slack on girth-2 V = 9). Upgrading the 12
  heavy GWOSC mergers to a causal `+atan` 9-parameter IMRPhenomD-style
  + (3,3) model ($`\max split \hat{R} = 1.0082`$, $`\min \mathrm{ESS} = 2{,}520`$) cuts
  heavy-merger Q₄/df from 10.816 to 5.378 (Q₄ = 59.15, combined
  26-BBH $`Q_4/\mathrm{df} = 3.101`$) yet remains candidly uncalibrated
  ($`\tau_{\mathrm{excess}} / \mathrm{SE} = 8.54 \ge 7.25`$), keeping the 14 inspiral-valid BBHs
  ($`E_{\mathrm{QG},4} = 1.9660 \times 10^{-8}\,\mathrm{eV}`$) as the sole calibrated headline bound.
  Directly resolving the weight-8 $`H_X`$ and girth-2 $`M_X`$ bottleneck
  below 1,000 physical atoms, non-Abelian 2T × ℤₘ two-block
  group-algebra weight-6 codes break Abelian 6-cycles to reach strict
  Tanner girth g = (8, 8) in both GF(2) and GF(3), while 4D
  (2 D₂ + 2 D₂)-twisted cubical toric single-shot weight-6 codes
  ([[384, 6, 8]]₂,₃, $`g_H = 6`$, $`g_M = 4`$, 896 dedicated atoms)
  cut Regime 2 failures 66.0× vs direct D₄ V = 9 (3/2,000 vs
  198/2,000) at an idealized 230.2 Hz clock (13.3× faster than
  IBM BB12 while still trailing BB12 on R = 1 passive memory lifetime).
  In 2,000-shot near-threshold Regime 3 stress + atom loss
  ($`p_{\mathrm{2q}} = 4.0 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 8.0 \times 10^{-3}`$, $`p_{\mathrm{loss}} = 1.0 \times 10^{-3}`$)
  under matched damped Sum-Product BP-OSD-2, girth-8 2T × ℤ₈ GF(2)
  [[384, 8, [13, 16]]]₂ (768 dedicated atoms) records 0/2,000
  failures vs IBM BB12 79/2,000 (> 17.9× lower p₁, > 4.48×
  longer $`> 3.32\,\mathrm{s}/atom`$ passive lifetime at matched 16.8 Hz idealized
  parallel clock, subject to crossed-AOD routing decomposition caveats),
  girth-8 2T × ℤ₈ GF(3) records 29/2,000 (2.91× lower p₁,
  1.27× longer 0.941 s/atom despite the 1.5× qutrit penalty,
  trailing on clock 15.2 vs 16.8 Hz), while equal-288-atom
  2T × ℤ₃ codes candidly trail IBM BB12 on per-logical metrics
  ([`GWOSCO4StackAndTweezerQLDPCShootout.lean`](code/proof/Vibe/GWOSCO4StackAndTweezerQLDPCShootout.lean),
  [`BPOSDBlossomD4QLDPCAndBayesianGWOSCDispersion.lean`](code/proof/Vibe/BPOSDBlossomD4QLDPCAndBayesianGWOSCDispersion.lean),
  [`D4HXQLDPCExactDistanceAndMultimodeGWOSCDispersion.lean`](code/proof/Vibe/D4HXQLDPCExactDistanceAndMultimodeGWOSCDispersion.lean),
  [`D4LiftedQLDPCBB12Shootout.lean`](code/proof/Vibe/D4LiftedQLDPCBB12Shootout.lean)).

## Interactive Playgrounds

Open [`view/index.html`](view/index.html) locally in any browser (zero
external CDN dependencies) to inspect standalone visual labs directly
from the repository:

- [Lorentz Clock Lab](view/lorentz-clock-lab.html) and
  [Hyperbolic Husk Explorer](view/hyperbolic-husk-explorer.html)
- [$`U_*`$ Universe Sandbox](view/u-star-universe-sandbox.html) and
  [D₄ Reversible FDTD Lab](view/d4-reversible-fdtd-lab.html)
- [3D D₄ Atomic Orbitals](view/multiscale-3d-d4-atoms-playground.html)
  and
  [2,048-Atom D₄ Crystal](view/multiscale-many-atom-d4-playground.html)
- [Live Lean Epistemic Map](view/epistemic-map.html) exploring the
  active proof dependency DAG

## Scope and Open Problems

Every claim in this repository is partitioned into three strict tiers so
bare-rule theorems are never conflated with added effective-theory
bridges or unsolved physics walls:

- **Tier A (bare rule).** Results proved from the fixed {3,4,3,4}
  honeycomb and unmodified 8-layer beat U alone, including {3,4,3,4}
  uniqueness, D₄ O(a⁴) long-wavelength 4D isotropy (including unique
  24-cell shell isotropy inside the ternary 4-cube in
  [`TernaryHypercube24CellIsotropyAndSpectrum.lean`](code/proof/Vibe/TernaryHypercube24CellIsotropyAndSpectrum.lean)),
  exact ℤ[ζ₉][1/6] unitarity, ≥ 18ᴰ cusp shell counts, ternary QEC
  geometry, and ballistic compacton obstructions.
- **Tier B (scoped extensions).** Results proved when explicit local
  rules, gauge links, 5D parent lattices, or continuum bridges are
  added. These include reversible Turing universality, 4D D₄
  reflection positivity and strong-coupling mass gaps,
  $`(\mathrm{SU}(3) \times \mathrm{SU}(2) \times U(1))/\mathbb{Z}_6 \subseteq \mathrm{SU}(5) \subseteq \mathrm{Spin}(10)`$ anomaly cancellation,
  compact 4D hyperbolic qutrit qLDPC codes, reversible agency rollouts
  venting scratch wake into ≥ 18ᴰ cusp shells, and the 5D
  {3,3,3,4,3} parent architecture (E₁₀ ℤ₂ folding, O(4,2;ℤ)
  causal walks and L₅,₂ dual unification, branched two-funnel
  hierarchies with WGC no-go bounds, 5D BKLS fluid-gravity, periodic
  D₄ Regge convergence, and Hurwitz π = 1 + i fractal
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
  Lorentz violation, dynamical (3, 1) signature selection, the
  continuum Yang-Mills mass gap, larger-quotient 5D gauge fixed points,
  dynamical chiral gauge theory, and non-perturbative 4D quantum
  gravity.

### Known Obstructions and Open Walls

The hardest walls in discrete physics remain explicitly tracked here
alongside what has been proved or narrowed so far. Each area below
explains the physical obstruction in plain terms, summarizes the
verified milestones, and states what remains open.

#### Relativistic Symmetry and Spacetime Signature

**Status.** Open wall.

Any fixed discrete grid introduces a preferred rest frame and preferred
lattice axes. In standard physics, light and matter must share one
limiting speed in every direction and every boosted frame, with quantum
radiative corrections staying well below astrophysical bounds such as
Crab Nebula synchrotron limits.

- **Signature selection and tensor protection.** A four-test operational
  sieve isolates (3, 1) signature uniquely inside the rank-7 parent
  lattice L₅,₂. Inside D₃,₁, octahedral symmetry W(B₃) plus the
  integer boost $`\lambda_1 \in \mathrm{SO}^+(3, 1; \mathbb{Z})`$ collapses rank-2 and rank-4 tensors
  uniquely to the Minkowski metric c η and its square
  $`A (-x_0^2 + x_1^2 + x_2^2 + x_3^2)^2`$, while Euclidean W(F₄) symmetry plus
  the forward tube $`T_+`$ protects dimension-4 and dimension-6 operators
  to all loops.
- **Bound states and causal scattering.** Interacting 4D D₄ two-body
  bound states obey relativistic dispersion $`E = \sqrt{M_{\mathrm{bound}}^2 + P^2}`$ and
  1/γ length contraction with 16,413× lower directional distortion
  than cubic ℤ⁴. The conductor-360 $`\mathbb{Z}[\zeta_{360}][1/30]`$ local 3+1D FCC QCA
  $`U_*`$ verifies strict-lightcone two-body scattering ($`|S_0 - 1|`$ up to
  1.9958, optical theorem $`\le 4.44 \times 10^{-14}`$), and 4D Rieffel-BLS wedges
  verify boost-invariant interacting scattering ($`|S - 1|`$ up to
  1.994).
- **Foliation-free causal sets at one loop.** Poisson-sprinkled 3+1D
  causal sets (N = 200–2,000) keep the intrinsic Johnston resolvent
  $`K_R(C)`$ boost-invariant to $`\le 2.43 \times 10^{-17}`$ under $`\Lambda_{xy}`$ and Λ₁₁₁
  ($`N^{-0.4751}`$ scaling versus 53.48%–59.20% preferred-frame shifts).
  On flat 4D Minkowski diamonds ($`N = 512\text{–}32{,}768`$), one-loop massive
  φ⁴ Epstein-Glaser timelike splitting with double Pauli-Villars
  (PV2) smoothing and Γ(n + 1/2, 1) order-interval averaging
  preserves active x¹-axis SO⁺(3, 1) boost invariance to
  4.55 × 10⁻¹⁷ (8.3×–36.9× cleaner than ablations) and
  elastic-window sequential-limit unitarity $`\le 4.44 \times 10^{-16}`$.
- **Warped IR suppression and gravitational-wave bounds.** Warped 5D
  {3,3,3,4,3} renormalization ($`N_{\mathrm{cells}} = 41`$) suppresses O(10⁻²) UV
  speed splitting to 7.57 × 10⁻¹⁸ for $`\gamma_{\mathrm{LV}} \ge 15/17`$ and IR-localized
  modes c ≤ 1/17. Across 14 inspiral-valid GWOSC O1-O4b binary black
  hole mergers, 6-parameter Bayesian marginalization sets the calibrated
  quartic dispersion limit $`E_{\mathrm{QG},4} = 1.9660 \times 10^{-8}\,\mathrm{eV}`$ (Laplace) and
  $`1.9706 \times 10^{-8}\,\mathrm{eV}`$ (4-chain MCMC, flat-prior floor
  $`1.2324 \times 10^{-8}\,\mathrm{eV}`$, fixed-catalog $`2.5593 \times 10^{-8}\,\mathrm{eV}`$), while causal
  `+atan` 9-parameter IMRPhenomD-style + (3, 3) cuts heavy-merger
  Q₄/df from 10.816 to 5.378 (combined 3.101) yet stays
  uncalibrated at $`\tau_{\mathrm{excess}} / \mathrm{SE} = 8.54 \ge 7.25`$.
- **What remains open.** Infinite 4 · 5ᵐ hyperboloid orbits forbid
  finite-degree exact $`\mathrm{SO}^+(3, 1; \mathbb{Z})`$ stencils and leave a 1D Oₕ
  traceless rank-2 radiative floor more than 10 orders of magnitude
  above Crab Nebula bounds on fixed-clock $`O_h \times \mathbb{Z}_t`$ stepping (and
  expose warped UV-localized modes c > 1/2 12–13 decades above
  Crab). Multi-loop L ≥ 2 causal-set renormalization, coordinate-free
  external states, intrinsic poset vacua, curved dynamical causal sets,
  double-cone intersection for 4D interacting AQFT, recoil-coupled
  12-frame A₄ nucleation from bare U₀, and nonperturbative dynamical
  (3, 1) slicing inside L₅,₂ remain open.

#### Bare Automaton Limits for Forces and Spinors

**Status.** Proved obstruction.

Before adding extra structure, a discrete model must establish what its
bare update rule can and cannot generate on its own. Three exact
algebraic no-go theorems rule out deriving gauge forces, fermions, or
Bell violations from the unmodified 0-link automaton U₀.

- **What is proved.** Unmodified 0-link U₀ hits ℤ₂²¹⁶ line-parity
  conservation (blocking dynamical spin-1 gauge bosons), odd-dimension
  3ᵏ determinant parity (blocking spin-1/2 spinors), and isotropic
  port dilution ($`\mathrm{CHSH} \le 1.8417 < 2`$, blocking Bell violation).
- **What this forces.** Dynamical gauge fields, spin-1/2 matter, and
  Bell violations require link-bearing rules ($`U_*`$) and guided channels
  rather than the bare 0-link kernel alone.

#### Yang-Mills Mass Gap

**Status.** Open frontier.

Non-Abelian gauge fields such as the strong force confine color charges
and generate a positive mass gap even though their bare quanta are
massless. On a lattice, strong-coupling expansions prove a gap at coarse
spacing while weak-coupling renormalization controls short distances,
yet no proof bridges the two regimes across the intermediate crossover
into the a → 0 continuum limit.

- **Strong-coupling and high-order bootstrap bounds.** Strong-coupling
  D₄ Dobrushin bounds ($`\mathrm{SU}(2) \beta \le 0.346`$, $`\mathrm{SU}(3) \beta \le 0.635`$) and exact
  D₄ Fernández-Procacci multi-plaquette bounds (0.03128 / 0.04989,
  heat-kernel 0.30923 / 0.68088) anchor the strong-coupling side.
  Using W(F₄)'s 15,713.1× loop-orbit compression (versus 1,157.8×
  on ℤ⁴), L ≤ 8 Makeenko-Migdal plus H₂₃ reflection-positivity SDP
  brackets strictly tighten all 10/10 crossover couplings
  $`\beta \in [0.35, 6.00]`$ by 11.8%–23.2% (9/9 Lean-kernel and 6/6 full
  62-variable `BigInt` rational LDLᵀ certificates, matching 40/40
  live L = 4, 6 SU(2) and SU(3) Monte Carlo measurements, while
  finite-perimeter $`L \le L_{\mathrm{max}}`$ brackets do not imply a continuum gap).
- **Reflection positivity on triangular D₄.** Single-step shifted
  transfer matrices $`T_{\mathrm{shift}}`$ are proved indefinite on the minimal
  Lₛ = 2 K₄/Q₃ ℤ₂ slab ($`v^T K v = -4{,}147{,}200 < 0`$ in Lean),
  whereas paired two-slice $`T_2 = T^{\dagger} T \ge 0`$ certifies unconditional
  even-lag $`3 \times 3 H_{\mathrm{even}}^{(0)}`$ and $`2 \times 2 H_{\mathrm{even}}^{(1)}`$ Hankel SDP bounds
  across SU(2) and SU(3) with 100% [8, 4, 4, 4] Monte Carlo
  containment.
- **Single-slab purity contraction and quotient curvature.** Single-slab
  purity doubling widens the numerical contraction basin 94.7× in
  matched 4D ($`u_*^{(4)} = 0.02313`$, Lean 1/60) and 306.8× in 3D
  ($`u_*^{(3)} = 0.07489`$, Lean 1/18), with antipodal
  common-random-number interface-swap Monte Carlo clearing the
  contraction basin up to $`\beta = 2.50 = 4.80\times \beta_D`$ in 3D at n₀ = 3
  (with zero +3σ clearances in 4D). Exact Lott-O'Neill quotient
  Bakry-Emery curvature on A/G proves a linear-in-β horizontal
  constant-flux obstruction (0/8 positive at β = 12.0, ruling out
  pointwise weak-coupling quotient convexity), while hyperbolic
  Karabali-Nair H³ variables exhibit positive geodesic convexity
  paired with finite-box jₘₐₓ = 5 ($`\dim = 381`$) Kogut-Susskind
  spectra.
- **Native blocking and holographic glueball spectra.** Native 4D D₄
  tetrahedral blocking ($`\beta^{(\mathbb{Z}^4)} = 2 \beta^{(D_4)}`$, $`q_{\mathrm{tri}} = 4`$, $`\zeta_{D_4} = 4`$,
  4-family A₂ cover $`\eta_{D_4} = 1/4`$) replaces the ℤ⁴ proxy while
  candidly showing $`\Delta f_{D_4} / \sigma_{\mathrm{dec}}`$ still diverges exponentially
  (2.01×–2.93× wider per 4-volume). On the 5D holographic side,
  dynamical Einstein-dilaton (IHQCD) gravity generates Φ(z) ~ c z²
  (R² = 0.9996), 0++/2++ splitting (1.0730 at c₁ = 1.0,
  1.3985 at c₁ = 18), and linear Regge trajectories (R² ≥ 0.9989)
  surviving {3,3,3,4,3} modulation within 0.33%.
- **What remains open.** A deterministic, Monte-Carlo-free bridge
  joining strong-coupling Dobrushin and purity contraction to
  weak-coupling Balaban UV bounds across intermediate coupling, and the
  Clay continuum a → 0 4D Yang-Mills existence and mass gap proof
  remain open.

#### Chiral Gauge Theory on the Lattice

**Status.** Open frontier.

The Standard Model couples left-handed and right-handed fermions
asymmetrically to the weak interaction. Putting a chiral gauge theory on
a discrete lattice without breaking gauge invariance, introducing
mirror-fermion doublers, or losing locality in the fermion measure phase
remains one of the deepest unsolved problems in lattice field theory.

- **Horosphere ordering and symmetric mass generation.** Strictly simple
  2-cycle-free N = 128, 256, 648 D₄ horospheres resolve an upward
  3-cycle critical shift $`\Delta\beta_c(D_4 - \mathrm{Rnd}) = +0.00775 \pm 0.00285`$
  (+2.72σ on 128v648, +0.01267 above Bethe-Peierls 0.859335). On
  strictly simple unit-multiplicity N = 128 → 256 lattices,
  $`\mathrm{SU}(2)_L`$-gauged Spin(7) SMG keeps all 15/15 SMG rows O(1)
  paramagnetic ($`|\alpha_L| \le 0.14`$, converged Landau fixing
  $`\le 4.000 \times 10^{-8}`$), cleanly separated from O(N) Higgs ferromagnetic
  and antiferromagnetic Néel controls.
- **Overlap isotropy and measure cohomology.** Comparing strictly simple
  matched-site-count V = 81 D₄/(3 D₄) against $`\mathbb{Z}^4/(3 \mathbb{Z}^4)`$, W(F₄)
  spherical 5-design isotropy improves massless Ginsparg-Wilson
  Neuberger overlap dispersion anisotropy from O(a²) to O(a⁴)
  (801.9× cleaner at p = 0.15), cuts Landau-gauge polar $`\mathrm{SM} 16_L`$
  determinant phase RMS 14.7×–53.6× across flux-matched admissible
  ensembles, widens fixed-order GL₈ radial-homotopy quadrature
  stability 106,058× under nonlocal finite-torus discrete
  Hodge-Poisson counterterms, and widens Q = +1 conformal instanton
  spectral gaps 1.64× (canceling Q = +1 $`\mathrm{SM} 16_L`$ torus Hodge
  variation to 6.66 × 10⁻¹⁵).
- **Rough-link and non-Abelian obstructions.** The D₄ overlap
  advantage reverses cleanly on uncontrolled rough Haar links because
  D₄'s smaller on-site diagonal shift lowers $`\min |H_W|`$ below ℤ⁴.
  Turning on hypercharge in $`\mathrm{SU}(2)_L \times U(1)_Y`$ breaks exact W₈ real
  structure and exposes a strictly nonzero O(ε³) finite-a orbit
  obstruction on $`\mathrm{SM} 16_L`$ (versus O(ε¹) on anomalous 14-Weyl),
  direct spatial locality retains 10.3%–47.7% far-shell finite-volume
  tails, and bare π₄(SU(2)) Hopf-suspension holonomy drifts off ℤ₂
  at O(g₁³) without an explicit non-Abelian measure current.
- **What remains open.** Analytic D₄ admissibility thresholds
  $`\varepsilon_c(D_4)`$, infinite-volume local 24-cell measure cochains, full
  many-body V₄ → ∞ chiral SMG continuum limits, and a
  sign-problem-free local non-Abelian lattice chiral gauge measure
  remain open.

#### Four-Dimensional Quantum Gravity and Black Holes

**Status.** Open frontier.

Quantizing geometry in four dimensions confronts three major hazards at
once. Discrete triangulations break smooth coordinate invariance, the
conformal mode makes the Euclidean Einstein-Hilbert action unbounded
below, and horizon formation couples strong nonlinearity with unitary
quantum information recovery.

- **Curved Regge geometry and Gribov horizons.** Conforming 4D
  Kuhn-Freudenthal Level-3 radial domes cut curved diffeomorphism
  breaking 12.134× (S⁴) and 13.398× (Weyl), with tangential gauge
  fixing $`+(\mu_{\mathrm{gf}} / 2) \sum \lVert \tau_z \rVert^2`$ converging 200-DOF m = 3
  `full_spatial_5N` ($`|g_z| \le 3.0 \times 10^{-13}`$, lifting $`\min |\lambda(H_{zz})|`$ from
  2.27 × 10⁻⁵ to 2.68 and matching Householder-QL projection within
  0.05%–0.52%, while disclosing 16.80%–18.05% conformal drift across
  [10⁻², 10⁻¹]). On dynamically coupled O(5)-reflected 2-star
  manifolds (seam DOFs 4, 10, 20, bare
  $`\lVert H_{12} \rVert_F \in [2.24 \times 10^{-2}, 3.51 \times 10^{-1}]`$, monotone bare $`|\lambda_g|`$
  $`1.972 \times 10^{-3} \to 2.730 \times 10^{-4}`$), `local_star_r2` lifts both k = 0 and
  k ≠ 0 GHP conformal modes (< 0.02% TT shift, $`|\lambda_g| \le 1.003\times`$
  bare, 12.7×–920.9× better than `local_hinge_r2`, whereas
  `global_rank1_r2` leaves k ≠ 0 unlifted $`\le 5.11 \times 10^{-15}`$). Coupled
  3-vertex (12 × 12 $`\Delta_{\mathrm{FP}}`$, κ₄ = 0) curved S⁴ cascades resolve
  sequential Gribov horizons (0.300370, 0.310245, 0.330421, 1 : 2
  gap ratio, inertia 12 → 11 → 10 → 9), verify inside-Gribov 3D
  invariance $`\le 2.41 \times 10^{-8}`$ (versus 42.00% without $`|\det \Delta_{\mathrm{FP}}|`$),
  restore signed across-$`s_{G,1}`$ invariance to 0.008%–0.017%
  ($`W_{\mathrm{signed}} = +1`$ across 3/5/27-copy cascades versus 11.33%
  unsigned and 716.07% naive-1), and witness compact S¹ Neuberger
  0/0, alongside zero-regulator multi-sheet R₂ thimble continuation
  ($`\le 1.48 \times 10^{-9}`$) and periodic D₄ torus Ward identities
  (1.03 × 10⁻¹⁵).
- **Four-dimensional 24-cell causal dynamical triangulations.** A
  pure-Rust S³ × S¹ 24-cell CDT engine certifies exact six-equation
  simplicial closure (χ₄ = 0), the joint positive-volume Wick
  threshold α > 7/12, 5/5 micro-reversible local Pachner move pairs
  with exact small-system Boltzmann cross-checks ($`|z| \le 0.67`$), a
  56-point map resolving all four canonical phases (A, B, C,
  $`C_b`$), exact diagnosis of 24-cell versus 16-cell vertex-density
  relaxation via $`N_{41} - 6 N_0 = +48 T`$ versus −16 T, and live Phase C
  spectral-dimension flow (2.200(9) → 3.158(24) versus flat D₄
  4.078), while five-volume finite-size scaling up to V = 16,000
  remains finite-volume inconclusive.
- **Dynamical horizons and black hole echoes.** Constrained 1+1D
  spherical Einstein-Klein-Gordon hyperboloidal scri⁺ collapse with
  trapped-interior outflow-only excision evolves cleanly out to
  $`\sim 206 M_{\mathrm{AH}}`$ (exterior Misner-Sharp energy match 6.51 × 10⁻¹⁶, local
  Price-tail exponent 2.356 unshifted / 2.154 shifted approaching
  p = 2). A 10-qubit backreacting D₄/ℤ[ζ₉] unitary Page circuit
  models Page-time turnover, and 26 real GWOSC O1-O4b binary black
  hole mergers set a stacked echo upper bound A₉₅ = 0.02562.
- **What remains open.** General multi-modulus multi-sheet Regge
  continuation, macroscopic N-vertex Faddeev-Popov censuses, CDT
  global ergodicity, continuum UV fixed-point existence, asymptotic
  dₛ → 2/4 renormalization-group flow, spin-2 graviton scattering,
  coupled 3+1D Kerr excision and black hole evaporation, and deriving
  the exact 1/4 Bekenstein-Hawking entropy coefficient directly from
  unitary beats remain open.

#### Single-Shot Measurement Actualization

**Status.** Explicit postulate and no-go boundary.

Unitary quantum evolution is linear and reversible, so every branch with
nonzero amplitude remains present in the global state. Deriving why an
observer registers one definite single-shot outcome with exact
squared-amplitude probability $`|\psi|^2`$ without introducing a postulate is
a fundamental boundary of unitary quantum theory.

- **What is proved.** Finite-ring unitary evolution over ℤ[ζ₉][1/6]
  preserves strictly positive survival weight on atypical branches and
  cannot derive single-outcome collapse or unweighted Born sampling from
  branch counting or typicality alone.
- **What remains posited.** The Born probability rule and single-outcome
  actualization remain explicit starting postulates rather than theorems
  of the unitary beat.

#### Standard Model Scales and Dark Energy

**Status.** Open frontier.

Even with the right gauge group and three fermion generations, a unified
discrete model must account for proton stability, electroweak symmetry
breaking without extreme fine-tuning, six orders of magnitude in fermion
mass hierarchies, dark matter evading direct-detection bounds, and a
small cosmological constant.

- **Gauge unification and proton stability.** On the shallow warped
  {3,3,3,4,3} funnel, $`54_H`$ $`(20', 1, 1)_R`$ scalars achieve FRG-safe
  Pati-Salam unification ($`N_S = 44 < 47.65625`$, τₚ = 30× Super-K at
  depths (4, 10)), and M1 at L₅ = 34 ($`M_{\mathrm{KK}} = 3.46\,\mathrm{TeV}`$,
  $`m_1^{(+,+)} = 8.49\,\mathrm{TeV}`$) closes two-loop unification strictly below 5D
  strong coupling ($`\Lambda_{\mathrm{UV}} \le M_5 = 2.656 k`$) with $`L_\infty`$-minimal traceless
  UV spread $`\Delta\delta_{\mathrm{UV}} = 0.0425`$ (0.53× single-mode 1/(4π) NDA, whereas
  direct μ = k fails NDA at 9.2×–10.5× and lowered $`k = M_{\mathrm{GUT}}`$ true
  M₅/k = 16.47 spreads 1.42–1.72 at LHC-safe L₅ = 30, 31). Because
  unprotected 5D (-,+) 8.32 TeV X, Y KK exchange falsifies
  c(10₁) = 0.625 even at θ₁₃ = 0 ($`\tau_p = 0.809\,\mathrm{yr}`$, requiring
  c(10₁) ≥ 0.97194 or $`\theta_{13} \le 5.998 \times 10^{-7}`$ at c(10₁) = 1.15), TeV-KK
  5D SU(5) requires $`\mathbb{Z}_3^B`$ baryon-number parity. An explicit
  five-multiplet $`\mathbb{Z}_3^B`$ bulk-split 10 completion forbids Δ B = 1, 2
  proton decay at 3.46 TeV.
- **Electroweak precision and dark matter.** Canonical $`\kappa_X = 1.0`$
  custodial $`\mathrm{SO}(5) \times U(1)_X`$ plus $`P_{LR}`$ and exact 1-loop
  $`\Delta T_{\mathrm{top}}`$/$`\Delta S_{\mathrm{top}}`$ clears 95% CL (S, T) precision limits at
  $`M_X = 2.0 M_{\mathrm{KK}}`$ ($`M_{\mathrm{KK}}^{\mathrm{min}} = 2.38 / 1.98\,\mathrm{TeV}`$, while compressed
  $`M_X = 1.05 M_{\mathrm{KK}}`$ fails at Δχ² = 29.70), and opposite-sign MCHM₅
  lowers electroweak tuning to $`\Delta_{\mathrm{BG}} = 30.3`$ (2.45 TeV) and 63.8
  (3.46 TeV). For dark matter, L₅ = 34 has sub-unity
  $`N_{\mathrm{KK}}^{M_5} = 0.845 < 1`$ and fails $`1_N`$ LZ 2024 (9.56×–14.71×),
  whereas stepping to L₅ = 32 opens a sterile $`1_N`$ corridor clearing
  LZ 2024 (0.452× at $`N_{\mathrm{KK}} = 2`$, 6.52 TeV, borderline 1.20× UTfit
  anarchic $`\varepsilon_K`$ without alignment, and 0.002× at $`N_{\mathrm{KK}} = 1`$,
  18.43 TeV, while $`\mathbb{Z}_3^B`$ forbids $`\bar{5}_d`$ Majorana splitting and leaves
  $`\bar{5}_d`$ excluded by ~10⁶×).
- **Flavor hierarchies and vacuum energy.** Off-diagonal WL7 E₂₁
  (k = 1) reaches 18-observable PDG flavor χ² = 4.89
  ($`\delta_{\mathrm{CKM}} = 65.71^{\circ}`$) and modular $`\tau = \omega + \varepsilon`$ hits 3.94. Mapping the
  discrete-to-continuous flavor Pareto frontier
  ($`\mathbb{Z}/17 \to \mathbb{Z}/24 \to \mathbb{Z}/48 \to \mathbb{Z}/72`$, dropping P12 RMS
  $`0.3306 \to 0.1943 \to 0.1638 \to 0.1602\,\mathrm{dex}`$) candidly exposes P12 split
  overfitting under zero-leakage cross-validation (1.14–1.17 dex
  versus 0.55–0.57 dex on H6_P8/P5), saturates in-sample matched
  stars-and-bars nulls ($`p_{\mathrm{adj}} = 1.00`$), and proves rigid
  $`|F_{ij}| = 1/\sqrt{3}`$ UV textures cannot beat SM₁₈ $`BIC_\chi^2 = 52.03`$ even
  at kₜₒₜ = 19, while held-out P9 cross-validation retains
  $`p = 1.80 \times 10^{-2}`$ to 4.00 × 10⁻³. Unimodular KNP axion alignment
  achieves $`R_{\mathrm{CH}} = 1.0000`$ and DESI DR2 χ² = 3.85, and discrete
  Kaloper-Padilla sequestering cancels radiative vacuum shifts across
  120 orders of magnitude.
- **What remains open.** Minimal down-sector flavor alignment, relaxing
  fixed-3.5 TeV-QCD and per-point $`c(1_N)`$ tuning, microscopic
  UV-brane matching, relaxed continuous O(1) Yukawa textures,
  dynamical E₂₁ VEV selection, zero-parameter derivations of the
  fine-structure constant α and bare cosmological constant Λ, Strong
  WGC tension, and non-phantom DESI DR2 dark-energy walls remain open.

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
Lean `4.35.0` module is verified with `0 sorry`, 0 custom axioms, and
`0 native_decide`, backed by five fail-closed anti-cheat controls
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
  enforces 0-cycle layer ordering across active Lean modules, paired
  with LaTeX paper backward-DAG checks (`pnpm check:paper-dag`) and the
  interactive dependency explorer in
  [`view/epistemic-map.html`](view/epistemic-map.html).
- **Negative-control mutants and definition-perturbation auditing.**
  [`task/check-lean-mutants.ts`](task/check-lean-mutants.ts),
  [`task/check-lean-refuto.ts`](task/check-lean-refuto.ts)
  (`pnpm check:lean-refuto`), and
  [`code/verify/mutant.ts`](code/verify/mutant.ts) deliberately break
  Lean proofs, perturb underlying Lean definitions, and corrupt
  TypeScript verifiers and external oracles to confirm every gate
  catches real regressions and vacuous definitions.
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

Standalone mathematical physics preprints with full LaTeX
sources under [`text/`](text/) and automated backward-DAG verification
via `pnpm check:paper-dag`:

- _Non-Perturbative Phase Structure and Finite-Size Scaling in
  Four-Dimensional 24-Cell Causal Dynamical Triangulations_
  ([source](text/0061-four-d-causal-triangulation-phase-diagram/),
  [PDF](text/0061-four-d-causal-triangulation-phase-diagram/paper.pdf)).
  Exact six-equation causal simplicial closure on S³ × S¹ (χ₄ = 0
  versus χ₄ = 2 on $`\partial\Delta^5 \cong S^4`$), algebraic reduction of the nine-count
  Regge gravitational action to the three-coupling CDT action, and
  bordered Cayley-Menger determinants fixing the joint positive-volume
  Wick threshold at α > 7/12, paired with triangulated 24-cell
  ((24, 120, 192, 96)) and 16-cell ((8, 24, 32, 16)) causal prism
  seeds and five foliation-preserving local CDT Pachner move pairs
  satisfying exact canonical micro-reversibility (5/5), zero drift
  over 250,000 mixed moves, and exact small-system Boltzmann
  partition-sum cross-checks ($`|z| = 0.37, 0.34, 0.67`$ over 400,000
  steps). A 56-point 24-cell (κ₀, Δ) phase scan (T = 12,
  V = 3,600, 56/56 audits passing) resolves all four canonical
  phases (A, B, C, and $`C_b`$ at (2.2, -0.32) with
  $`O_4 = 0.1776 \pm 0.0815`$, O₂ = 0.665 ± 0.237, $`f_{\mathrm{max}} = 0.493`$), an
  unweighted hinge-variance stability probe
  ($`\lambda_{R^2} \in \{0, 0.02, 0.05\}`$) preserves Phase C under a monotonic
  κ₄ shift (0.9659 → 0.8359 → 0.6828), and the 24-cell versus
  16-cell vertex-density gap (0.0624 versus 0.0755) is diagnosed
  exactly through initial topological excess $`N_{41} - 6 N_0 = +48 T`$
  versus −16 T relaxing solely via the low-acceptance (~0.49%)
  (4,6)/(6,4) move channel. Live dynamical lazy dual-graph spectral
  dimension (σ = 2–280) flows smoothly in Phase C (V = 8,000,
  2.200(9) → 3.158(24), peak 3.258 at σ = 170, fit a = 3.726)
  and Phase $`C_b`$ (2.253 → 2.858, peak 3.225), stalls in Phase B
  (2.338), and drops to 1.447 (a = 1.384) in Phase A against
  the static flat D₄ four-torus control (recovering from single-step
  startup 2.29 at σ = 2 to 4.06 by σ = 4 and holding 4.078
  over [22, 48]), alongside centered Phase C volume profile fits
  (T = 16, V = 8,000, 768 consecutive sweeps after an 883-sweep
  (833 tuning plus 50 post-freeze) Phase-B pre-droplet warmup,
  R² = 0.652, $`v_{\mathrm{stalk}} = 224.38`$, secondary shoulder 276.5, leading-mode
  overlap 0.132, top-3 overlap 0.258 versus T = 10 smoke R² = 0.840,
  exposing slow stalk relaxation) and five-volume finite-size scaling
  ($`V = 2{,}400\text{–}16{,}000`$: both C–A and $`C\text{–}C_b\text{–}B`$ remain finite-volume
  inconclusive because C–A stays inside Phase C for V ≤ 6,400 and
  hits opposite-end extrema κ₀ = 6.80 vs 3.80 at V = 16,000,
  while $`C\text{–}C_b\text{–}B`$ shows flat χₘₐₓ across $`V = 4{,}000\text{–}16{,}000`$ with
  4/5 boundary peaks and deep-Phase-B χₘₐₓ decoupled from the
  11× $`B/C_b \to C`$ B₄ minimum), backed by four custom-axiom-free
  Lean `4.35.0` theorems (60/60 live Refuto perturbation kills,
  18/18 Rust unit tests, 4,354 independent verifier assertions,
  20/20 target-gate-guarded payload mutants, explicitly keeping
  global ergodicity, continuum UV fixed-point existence, asymptotic
  dₛ → 2/4 RG flow, and spin-2 graviton scattering open).
- *Chiral Gauge Measure Cohomology and Non-Abelian Obstructions on the
  Four-Dimensional D₄ Lattice*
  ([source](text/0060-chiral-d4-gauge-measure-cohomology/),
  [PDF](text/0060-chiral-d4-gauge-measure-cohomology/paper.pdf)).
  Explicit chiral fermion measure currents, nonlocal finite-torus
  discrete Hodge-Poisson orbit counterterms (gated on Q = 0 by the
  analytic Q = +1 anomaly sum and distinct from infinite-volume local
  cochains), nonzero topological sectors, and non-Abelian gauge-orbit
  obstructions comparing strictly simple matched-site-count D₄/(3 D₄)
  against hypercubic $`\mathbb{Z}^4/(3 \mathbb{Z}^4)`$ (V = 81 sites, zero self-loops, zero
  two-cycles, ambient Dirac-metric 4-volume 2V versus V) alongside
  2D ℤ² (4 × 4). Exact W(F₄) spherical 5-design isotropy
  (12 : 4 = 3 : 1 rank-4 tensor ratio), threefold Wilson
  Brillouin-zone bandwidth compression (8/3 versus 8, ninefold
  above the doubler floor), and 1/3 on-site diagonal shift ratio
  shift dispersion anisotropy from O(a²) (slope 1.981) to O(a⁴)
  (slope 3.957, 801.9× suppression at p = 0.15 with exact
  axis-diagonal triality $`\le 6.67 \times 10^{-16}`$) and cut real-space V = 81
  $`\mathrm{SM} 16_L`$ anomaly RMS by 2.62×. Across flux-matched
  admissible-to-rough-Haar ensembles ($`\varepsilon_{D_4} = (\sqrt{3}/2) \varepsilon_{\mathbb{Z}^4}`$), D₄
  suppresses Landau-gauge polar $`\mathrm{SM} 16_L`$ determinant phase RMS
  14.7×–53.6× (and raw gauge-orbit variation 1.53×–3.25× across
  $`\varepsilon_{\mathbb{Z}^4} \in [0.30, 1.80]`$, with 0.54× at 0.10), preserves a wider
  spectral gap up to near-criticality (0.5494 versus 0.3583 at
  $`\varepsilon_{\mathbb{Z}^4} = 1.80`$), and maintains a 106,058× tighter fixed-order
  GL₈ radial-homotopy quadrature stability margin (2.33 × 10⁻¹⁴
  versus 2.47 × 10⁻⁹) before reversing cleanly on uncontrolled rough
  Haar links ($`\min |H_W| = 0.2566`$ versus 0.3962). Inside nonzero
  topological sectors, D₄ resolves constant-flux U(1) Q = +1, +2
  on V = 32 (versus V = 64, 128 on ℤ⁴) and conformal quaternionic
  Hopf SU(2) instantons Q = +1 at canonical m₀ = 1.0 across the
  tested stereographic pullback grid (8 D₄ versus 5 fixed-$`r_{\mathrm{cut}}`$
  ℤ⁴ candidates), widens the matched m₀ = 1.5 spectral gap 1.64×
  (single-ray per-link perturbation distance 2.39× under unit-RMS
  link normalization, where D₄'s hopping scale lowers per-site
  $`\lVert \Delta H_W \rVert`$ RMS by `2√2`), and cancels Q = +1 $`\mathrm{SM} 16_L`$ torus Hodge
  variation to 6.66 × 10⁻¹⁵. In non-Abelian $`\mathrm{SU}(2)_L \times U(1)_Y`$,
  turning on hypercharge breaks exact W₈ real structure
  ($`\le 6.94 \times 10^{-18}`$ at ε = 0) and exposes a strictly nonzero
  finite-a orbit obstruction scaling as O(ε³) on $`\mathrm{SM} 16_L`$ (slope 2.9995)
  versus O(ε¹) (1.0000) on anomalous 14-Weyl (on single
  V = 32 two-cycle-bearing non-flux-matched backgrounds), direct
  spatial locality retains 10.3%–47.7% far-shell finite-volume tails,
  and the bare D₄ Hopf-suspension π₄(SU(2)) parallel-transport
  holonomy (−1 single doublet, +1 SM 4-doublet at g₁ = 0)
  drifts off ℤ₂ at O(g₁³) (3.0219, 9,076× smaller for SM
  4-doublet relative to a single doublet on D₄ at g₁ = 0.30) versus
  O(g₁¹) (1.0000) because no measure current is subtracted, backed
  by four custom-axiom-free Lean `4.35.0` theorems (45/45 live Refuto
  kills, 20/20 Rust unit tests, 3,353 independent verifier
  assertions, 20/20 target-gate-guarded payload mutants, keeping
  analytic D₄ admissibility thresholds, infinite-volume local
  cochains, and the non-Abelian local chiral measure problem explicitly
  open).
- _Single-Slab Purity Contraction and Quotient Curvature Obstructions in
  Non-Abelian Lattice Yang-Mills Theory_
  ([source](text/0059-yang-mills-3d-crossover-mass-gap/),
  [PDF](text/0059-yang-mills-3d-crossover-mass-gap/paper.pdf)).
  Sharp 1D reflection-positivity purity squaring ($`\Psi(p) \sim (1/2) p^2`$,
  8× tighter than 4 p²) and closed single-slab doubling recursion
  widening the numerical contraction basin 94.7× in matched 4D
  ($`u_*^{(4)} = 0.02313`$, Lean rational basin 1/60) and 306.8× in 3D
  (including 3.24× from 4D → 3D, $`u_*^{(3)} = 0.07489`$, Lean rational
  basin 1/18 certifying $`(7/8)^{(2^k)}`$ double-exponential collapse)
  relative to the prior 4D hypercube threshold 2⁻¹², paired with an
  antipodal common-random-number interface-swap Monte Carlo estimator
  canceling mean local O(Area) interface energy identically (+3.93σ
  to +22.33σ across $`\beta \in [0.50, 1.80]`$, with +3.93σ to +10.34σ
  strictly past $`\beta_D = 0.521`$ up to $`3.45\times \beta_D`$, under strict physical
  non-negative $`\max(C_{\mathrm{hat}}, 0) + 3 \mathrm{SE}`$ at n₀ = 2, and at n₀ = 3
  clearing $`u_*^{(3)}`$ at +4.58σ to +6.57σ and the tighter Lean basin
  1/18 at +3.40σ to +4.63σ up to $`\beta = 2.50 = 4.80\times \beta_D`$,
  cross-checked at n₀ = 2 by exact GL12 within 0.74σ and 0.70σ
  and hot start within 0.11σ, alongside a 5.1 × 4D SU(2) crossover
  drop at β = 2.20 vs $`433\times\text{–}545\times u_*^{(4)}`$ 4D U(1) gapless Coulomb
  negative control, with zero 4D +3σ clearances), exact Lott-O'Neill
  quotient Bakry-Emery curvature on A/G canceling indefinite -f''/f
  into $`2 A*A + T*T \ge 0`$ (quotient dual-method error $`\le 1.68 \times 10^{-6}`$ on
  thermal L = 2 and 1.07 × 10⁻⁵ on perturbed toron, Levi-Civita
  Wilson Hessian unit-tested to < 10⁻⁵, Haar-random β = 0 U(1)
  boost 0.0 / 8.73 × 10⁻²⁵, canonical minimum boost rising
  $`1.14\text{–}1.33 \to 1.65\text{–}1.85`$ from L = 2 → 3 toward isotropic
  Green-function scale 1.8069, ensemble range 1.16–2.24, flipping
  8/8 thermal snapshots positive at $`\beta = 0.50 \ge 3 \beta_{\mathrm{BE}}`$ still below
  $`\beta_D = 0.521`$ before breaking down by β = 1.00 with 1/8 positive
  at L = 2, while a smooth irreducible H = 48 center-flipped
  frustrated torus gives $`B_{\mathrm{Lott}} = -1.315 < 0`$ with dual error
  1.22 × 10⁻⁶ at β = 0.50) alongside the ambient four-link
  commutator curvature ($`f''(0) = -4 \sin \theta`$) and genuinely horizontal
  periodic-torus constant-flux modes giving an exact linear-in-β
  obstruction (0/8 positive at β = 12.0, ruling out pointwise
  weak-coupling quotient convexity), hyperbolic Karabali-Nair H³
  single-endpoint geodesic convexity (f'' = f ≥ 1, stiffening a 3×3
  Dirichlet proxy omitting the Wess-Zumino 3-form and magnetic potential
  +0.44 → +54.38 vs compact S³ concavity down to −3.83 at
  A = 1.5) with residual-checked finite-box jₘₐₓ = 5 ($`\dim = 381`$,
  Ritz residual $`\le 2.87 \times 10^{-12}`$, interior commutator
  $`\le 1.10 \times 10^{-14}`$) 2-plaquette 2+1D Kogut-Susskind spectra across the
  crossover, and custom-axiom-free Lean `4.35.0` algebraic formalization
  audited by live definition perturbation (30/30 kills, 0 survivors,
  21/21 Rust tests, 16/16 payload mutants, explicitly separating
  finite-box statistical clearances and algebraic proxies from
  deterministic zero-MC proofs and the open continuum mass gap).
- _Lorentz-Invariant One-Loop Renormalization on Four-Dimensional Causal
  Sets_
  ([source](text/0058-causal-set-covariant-1loop-renormalization/),
  [PDF](text/0058-causal-set-covariant-1loop-renormalization/paper.pdf)).
  Resolving the Lorentzian lightcone phase divergence and diagnosing and
  bypassing Johnston's massive matrix-resolvent near-lightcone link hole
  and finite-diamond Sorkin-Johnston cavity distortion at one loop in 4D
  massive scalar φ⁴ theory on flat Minkowski diamonds via
  Epstein-Glaser timelike causal splitting ($`W(x)^2 - W(-x)^2 = -2 i A_1 \Delta`$,
  i(-2 i) = +2), double Pauli-Villars (PV2) lightcone smoothing,
  and continuum-calibrated order-interval single-particle propagators
  averaged over the asymptotic 4D lightcone conjugate posterior
  Γ(n + 1/2, 1) (presupposing flat-4D Minkowski Bessel kernels
  (J₁, Y₁) on internal legs and flat plane-wave phases at p ≠ 0;
  $`N = 512\text{–}32{,}768`$, beating volume-prior α = 1 by 11.5×, plug-in by
  8.3×, and single-PV by 36.9× while unregulated controls diverge as
  $`N^{+0.596}`$), with active x¹-axis SO⁺(3, 1) boost invariance on
  N = 8,192 to 4.55 × 10⁻¹⁷ ($`1.5 \times 10^{12}\times`$ cleaner than fixed-clock
  controls), elastic-window resummed unitarity below (m + M₁)²
  ($`\le 4.44 \times 10^{-16}`$ in the infinite-volume sequential limit alongside
  finite-diamond $`|S_{\mathrm{dia}}|^2 - 1`$ of +0.0378 at s = 3.2 and +0.0514
  at s = 4.0 plus wrong-sign -iε controls), controlled N = 1,024
  Johnston/SJ cavity diagnostics (99× cleaner half-retarded Kₛ RMS
  and 5.5× Fewster-Verch PV1 cavity gap isolation), and four
  custom-axiom-free Lean `4.35.0` theorems (12/12 audited Refuto
  probes killed, explicitly keeping multi-loop L ≥ 2, coordinate-free
  external states, intrinsic poset vacua, non-perturbative AQFT, and
  curved dynamical causal sets open).
- [*Two-Slice Positivity and Dynamical Boundaries on the Four-Dimensional
  D₄ Lattice*](https://zenodo.org/records/25523829)
  ([source](text/0057-two-slice-positivity-and-dynamical-boundaries-on-d4/),
  [PDF](text/0057-two-slice-positivity-and-dynamical-boundaries-on-d4/paper.pdf)).
  Single-step vs paired two-slice reflection positivity on the 4D
  triangular D₄ lattice (single-step $`T_{\mathrm{shift}}`$ indefiniteness across
  tested β ≠ 0 on the minimal Lₛ = 2 K₄/Q₃ ℤ₂ slab with
  $`v^T K v = -4{,}147{,}200 < 0`$ and Sylvester congruence bridge proved in
  Lean `4.35.0` from the externally verified 4,096-term ℤ₂ Boltzmann
  sum, contrasting Tᵢₙᵥ vs PSD $`T_{R_1}`$ on the strictly simple 5-site
  pyramid while keeping arbitrary Lₛ ≥ 4 periodic slabs, non-Abelian
  $`T_{\mathrm{shift}}|_{k=0}`$, and the Clay continuum Yang-Mills mass gap separate,
  and certifying unconditional even-lag $`T_2 = T^{\dagger} T \ge 0`$ $`3 \times 3 H_{\mathrm{even}}^{(0)}`$
  and $`2 \times 2 H_{\mathrm{even}}^{(1)}`$ primal-enforced `BigInt` LDLᵀ
  bounds across coupled 27-variable SU(2) and 4-block SU(3) with
  100% [8, 4, 4, 4] MC containment alongside decoupled 4-block Lean
  SU(2) bounds), dynamical metric-backreacting 1+1D spherical
  Einstein-Klein-Gordon hyperboloidal scri⁺ collapse with
  trapped-interior outflow-only excision out to $`\tau_{\mathrm{end}} = 18.0 \approx 206 M_{\mathrm{AH}}`$
  (running local tail index $`p_{\mathrm{loc}}(17.5) = 2.356`$ unshifted /
  2.154 shifted approaching p = 2, non-tautological radial exterior
  energy agreement 6.51 × 10⁻¹⁶, 6th-order KO6 SBP dissipation,
  pointwise finite-R₀ CMC metric positivity at r = 3M/2 for 0 < M/R₀ ≤ 1/5,
  769.8× nonlinear vs fixed-Schwarzschild amplification,
  and paired super-horizon/unexcised/subcritical controls, explicitly
  separated from 3+1D Kerr ringdown and quantum gravity), exact
  massive 4D Johnston Kₘ causal-set scattering (+563.6% N-growth
  persisting alongside one-sided vs two-sided +i ε² lightcone-collar
  ablation showing real spacelike K₁ contributes 0.0 bit-for-bit)
  paired with 30-dim j ≤ 3/2 SU(2) Peter-Weyl link truncations
  ($`30 > |2T| = 24`$, with $`D^{(3/2)}|_{2T} \cong 2' \oplus 2''`$ reducible over
  2T) carrying faithful $`2T = Q_8 \rtimes \mathbb{Z}_3`$ ($`\det = 1`$, j = 1 sum rule
  restored to 2 and j = 3/2 ceiling 3/4 on diagonal entries in
  Lean with off-diagonal vanishing < 10⁻¹³ in Rust/TS, and
  step-by-step $`5 \to 13/3 \to 3 \to 1`$ gluon screening) plus unprojected
  j ≤ 1 (14-dim link) 3-link / 4-site staggered ED revealing the
  R = 2 baryon-number selection rule (keeping finite-N causal sets
  and truncated links separate from continuum j → ∞ Yang-Mills and
  Type III₁ AQFT nets), canonical $`\kappa_X = 1.0`$ custodial $`\mathrm{SO}(5) \times U(1)_X`$
  + $`P_{LR}`$ + exact 1-loop Lavoura-Silva $`\Delta T_{\mathrm{top}}`$ and $`\Delta S_{\mathrm{top}}`$
  EWPT ($`M_X = 1.05 M_{\mathrm{KK}}`$ failure at Δχ² = 29.70 vs $`M_X / M_{\mathrm{KK}} = 1.485`$
  crossover and $`M_X = 2.0 M_{\mathrm{KK}}`$ clearing 95% CL 1-loop (S, T)
  EWPT down to $`M_{\mathrm{KK}}^{\mathrm{min}} = 2.38 / 1.98\,\mathrm{TeV}`$), minimal flavor alignment
  under fixed 3.5 TeV QCD inputs, exact $`\mathbb{Z}_3^B`$ Dirac rigidity
  forbidding $`\bar{5}_d`$ Majorana splitting (~10⁶× LZ 2024 exclusion), and
  exact 5D Bessel-overlap $`1_N`$ s-wave freeze-out (with per-point
  continuous $`c(1_N)`$ tuning) showing L₅ = 34 fails both $`N_{\mathrm{KK}}^{M_5} = 0.845 < 1`$
  and LZ 2024 (9.56×–14.71×) while L₅ = 32 clears LZ 2024
  (0.452× at $`N_{\mathrm{KK}} = 2`$, 6.52 TeV, borderline 1.20× UTfit anarchic
  $`\varepsilon_K`$ without alignment, and 0.002× at $`N_{\mathrm{KK}} = 1`$, 18.43 TeV,
  noting $`2 m / m_{\mathrm{grav}}^{(1)} = 0.729`$), plus Refuto
  definition-perturbation auditing across 15 modules (44/44 live
  probes killed, 0 survived, 0 malformed, surfacing 7 legacy
  static errors and 13 advisories on `--flagships`).
- [*Zero-Momentum Correlators and Finite-Cutoff Boundaries on the
  Four-Dimensional D₄ Lattice*](https://zenodo.org/records/25518259)
  ([source](text/0056-zero-momentum-correlators-renormalized-scattering-and-hardware-boundaries-on-d4/),
  [PDF](text/0056-zero-momentum-correlators-renormalized-scattering-and-hardware-boundaries-on-d4/paper.pdf)).
  Zero-momentum 0++ time-slice 3 × 3 H⁽⁰⁾ site-hyperplane (H₀)
  reflection-positivity Hankel SDP bounds (with shifted 2 × 2 H⁽¹⁾
  omitted from the SDP since T ≥ 0 is unproved on triangular D₄ and
  audited empirically on live MC, 15/15 exact `BigInt` LDLᵀ
  certificates across $`\beta \in \{0.5, 1.0, 2.0\}`$, 100% containment across
  all 8/8 couplings for both SU(2) and SU(3) (16/16 live
  [8,4,4,4] MC runs), 32/32 raw and APE-smeared H⁽⁰⁾ PSD within
  3 jackknife SE) paired with strictly simple 2-cycle-free
  Vₗₐₜ = 81 D₄/(3 D₄) vs $`\mathbb{Z}^4/(3 \mathbb{Z}^4)`$ Abelian $`U(1)_Y`$ massless
  overlap fermions resolving the small-torus 2-cycle Lüscher artifact
  at $`\varepsilon_{\mathrm{adm}} = 0.05`$ ($`21.07\times \to 2.37\times`$ raw matched-ε, O(1) parity at
  matched continuum field strength $`\mathrm{Area}(D_4) = \sqrt{3}/2`$ while $`\mathrm{SM} 16_L`$
  phase RMS and Berry holonomy stay 12×–330× smaller on D₄ in the
  matched-flux sweep and rough-Haar penalties persist at 2.01× GV /
  2.31× phase RMS / 3.31× Berry), BPHZ momentum-subtracted 4D
  causal-set two-body scattering ($`B_{\mathrm{ren}}`$ sprinkling RMS decaying 31.3% → 9.7%
  across $`N = 128\text{–}1{,}024`$, exact SO⁺(3,1) boost invariance
  $`\le 4.86 \times 10^{-17}`$ on $`B_{\mathrm{ren}}`$ and $`\le 1.36 \times 10^{-13}`$ on σₘₐₜ vs
  44.90% fixed-clock D₃,₁ σₘₐₜ shift, single-channel optical
  theorem $`\le 3.56 \times 10^{-15}`$ / matrix $`\le 1.11 \times 10^{-12}`$, while disclosing
  timelike Hasse-link density growth at matched $`g_R = 40.0`$), unitary
  j ∈ {0, 1/2, 1} 14-dim Peter-Weyl 2T quantum links
  (537,824-dim 2-plaquette hinge, spin-color-locked 3D T-junction
  −1.0 vs independent 148,176-dim j = 1 two-boson +1.0,
  strong-coupling Casimir 8/3 convergence, effective spin-channel
  string breaking), fixed-Schwarzschild minimal-gauge hyperboloidal
  trapped-interior excision ($`\sigma_{\mathrm{exc}} = 4/3`$, 0 lapse clamps, ℓ = 2
  QNM 1.07%/0.60% vs Leaver, Bondi balance p = 4.995 to
  9.85 × 10⁻¹⁰, separated from dynamical metric backreaction),
  coupled auxiliary two-vertex (X₀, X₅) four-parameter $`\Delta_{\mathrm{FP}}`$ Regge
  thimbles ($`\le 1.45 \times 10^{-5}`$ gauge invariance vs 8.37%–260.98% without
  $`\Delta_{\mathrm{FP}}`$, distinct from a dynamical multi-simplex Regge action), 5D
  covering-circle bulk Casimir ($`3 \zeta(5)/(64 \pi^2 L^4) \cdot (15/16)(N_F - N_B)`$
  with $`N_F = 16, N_B = 4`$) + non-circular 64-mode physical KK Schur
  complement in a semiclassical phenomenological 4D Einstein-frame toy
  EFT (V → 0⁺, two per-shell tuned couplings, Newton-verified barrier
  peak), collision-free 4-segment separated-lane Dual-AOD routing
  (150 slots / 10,272 moves, 0 collisions, $`min_{\mathrm{clear}} = 2.00 \mu m`$)
  vs IBM BB288 ([[288, 12, 18]]₂ leading $`2T \times \mathbb{Z}_8`$ on clock
  2.15×/2.65× and rate 2.00× over 𝔽₂), quantitative RS1 $`\mathbb{Z}_3^B`$
  SU(5) phenomenology at 3.46 TeV (LHC KK-gluon and proton stability
  pass while bare EWPT, anarchic $`\varepsilon_K`$, and colored $`10_u`$ LZP require
  custodial protection, alignment, or low $`T_{\mathrm{RH}}`$), and bounded
  fail-closed Lean `4.35.0` definition-perturbation auditing
  (`check:lean-refuto`: 6/6 self-tests, 23/23 perturbations killed
  across 8 modules, 0 survived, 1 static advisory on
  `isFutureTimelike`).
- [*Nonperturbative Interacting Dynamics on the Four-Dimensional D₄ Lattice*](https://zenodo.org/records/25512538)
  ([source](text/0055-nonperturbative-interacting-dynamics-on-d4/),
  [PDF](text/0055-nonperturbative-interacting-dynamics-on-d4/paper.pdf)).
  Assumption-free semidefinite Makeenko-Migdal local-plaquette Schur
  variance contraction across the 4D D₄ SU(2) and SU(3) crossover
  (full 23-var SU(2) and 14-var SU(3) rational LDLᵀ dual
  certificates, 100% MC containment, explicitly distinct from the
  zero-momentum 0++ glueball gap with O(10⁻⁸) SU(3) local floor)
  and plaquette-admissible Landau-fixed massless Neuberger overlap
  fermions ($`\mathrm{SM} 16_L`$ phase dispersion and Berry holonomy reversing
  rough-D₄ penalties at matched small flux while candidly exposing a
  25.74× Lüscher curvature penalty at $`N = 32, \varepsilon_{\mathrm{adm}} = 0.05`$),
  multi-plaquette 3D 2T quantum-link QCA with exact local ℤ₂ CKR
  fermionic braiding (−1 vs +1 bosonic control) and strong-coupling
  linear string tension alongside boost-invariant two-body causal-set
  Lippmann-Schwinger scattering ($`\le 1.41 \times 10^{-14}`$ across SO⁺(3,1)
  boosts vs 7.07% / 72.00% fixed-clock shifts, candidly disclosing
  $`k_{\mathrm{IR}} = 16`$ spectral truncation and +46% 4D mean drift),
  zero-regulator coupled d = 2, 3 multi-sheet Lorentzian D₄ Regge
  thimbles ($`\le 1.37 \times 10^{-5}`$ dual-method agreement across Λ = 5–30,
  2-parameter 4D vertex-translation $`\Delta_{\mathrm{FP}}`$ invariance 1.44 × 10⁻¹⁰
  vs 193.91% without) paired with fourth-order hyperboloidal scri⁺
  spherical collapse (2.00 × 10⁻⁶ supercritical Bondi balance at
  future AH onset $`1 - v = 9.94 \times 10^{-4}`$, zero lapse clamps, external
  10-qubit ℤ[ζ₉][1/6] Page register), and physical crossed-AOD
  no-crossing Rb-87 neutral-atom routing (8,544 moves, 0 crossings,
  0 bystanders; exact d = 16 for $`2T \times \mathbb{Z}_8`$ 𝔽₂ and (18, 6) for
  direct 4D D₄ 𝔽₃) plus $`\mathbb{Z}_3^B`$ baryon-parity bulk-split 10 5D
  SU(5) orbifold unification (τₚ clearing Super-K, $`k_d = 11`$ O(1)
  texture scan cutting GJ RMS 2.40× to 0.1981 dex with flat held-out
  0.5903 dex).
- [*Nonperturbative Bootstrap and Code Boundaries on the Four-Dimensional D₄ Lattice*](https://zenodo.org/records/25512532)
  ([source](text/0054-nonperturbative-bootstrap-and-code-boundaries-on-d4/),
  [PDF](text/0054-nonperturbative-bootstrap-and-code-boundaries-on-d4/paper.pdf)).
  Fixed-clock $`D_{3,1} \subset L_{4,2}`$ gauge-covariant dynamics (288-dim $`U_{\dagger}`$,
  96-dim non-static 2T quantum-link $`U_{\mathrm{dyn}}`$, 4,116-dim 3D SU(2)
  light-cone walk, 128-site 1D 2-body scattering, single-spinor 2T
  2π monodromy separated from many-body B-45), universal
  finite-degree Oₕ radiative Lorentz tensor floor versus
  foliation-free Poisson causal-set Johnston poset escape and warped 5D
  {3,3,3,4,3} IR-RG suppression versus UV-localized exposure,
  high-order L ≤ 8 D₄ Makeenko-Migdal and H₂₃ multi-plane
  reflection-positivity SDP bootstrap (W(F₄) 15,713.1× compression,
  11.8%–23.2% tightening across 10/10 crossover couplings, 9/9
  Lean-kernel + 6/6 full 62-var `BigInt` rational LDLᵀ
  certificates, 40/40 live L = 4, 6 SU(2)/SU(3) MC agreement),
  weight-6 girth-8 non-Abelian $`2T \times \mathbb{Z}_m`$ 2BGA and 4D (2 D₂ + 2 D₂)-twisted
  single-shot qLDPC codes evaluated at 2,000 shots/point against IBM
  BB12 under matched damped BP-OSD-2 and physical Rb-87 tweezer noise,
  and strictly simple 2-cycle-free N = 128, 256, 648 D₄ horosphere
  Binder crossings (+2.72σ on same-shape 128v648), simple
  N = 128 → 256 $`\mathrm{SU}(2)_L`$-gauged Spin(7) SMG scaling, and native 4D
  D₄ massless Neuberger overlap (3.00× doubler compression and
  candid rough-Haar $`U(1)_Y`$ suppression refutation).
- [_Finite-Cutoff Boundaries on the Five-Dimensional Hyperbolic Orthoplex Honeycomb_](https://zenodo.org/records/25477819)
  ([source](text/0053-finite-cutoff-boundaries-on-hyperbolic-orthoplex-honeycomb/),
  [PDF](text/0053-finite-cutoff-boundaries-on-hyperbolic-orthoplex-honeycomb/paper.pdf)).
  Native 4D D₄ tetrahedral blocking versus dynamical 5D
  Einstein-dilaton glueball Regge trajectories, strictly simple
  2-cycle-free N = 128 loopy D₄ horosphere ordering versus
  Bethe-Peierls bounds, root-triangle-weighted dynamical $`\mathrm{SU}(2)_L`$-gauged
  Spin(7) SMG finite-size scaling (N = 8, 16, 32) and massless
  Ginsparg-Wilson Neuberger overlap chiral determinants with
  volume-growing rough-Haar $`U(1)_Y`$ phase dispersion, tangential
  gauge-fixed 200-DOF full-spatial Kuhn-Freudenthal Regge refinement,
  dynamically coupled 2-star local star-averaged $`R_{\mathrm{star}}^2`$ stabilization
  of k = 0 and k ≠ 0 conformal modes, coupled 3-vertex 12 × 12
  zero-quartic curved S⁴ Gribov cascades through 27 signed copies,
  exact [[288, 6, 6]]₃ and [[512, 6, 8]]₃ direct D₄ qLDPC
  distances and weight-8 $`H_X`$ joint CSS bottlenecks, causal `+atan`
  9-parameter IMRPhenomD-style + (3,3) GWOSC heavy-merger
  heterogeneity bounds, sub-M₅ minimal non-universal UV-brane matching
  versus 5D (-,+) 8.32 TeV X, Y KK proton-decay falsification, and
  the discrete-to-continuous flavor precision Pareto frontier.
- [_Nonperturbative Closure Tests on the Five-Dimensional Hyperbolic Orthoplex Honeycomb_](https://zenodo.org/records/25466275)
  ([source](text/0052-nonperturbative-closure-tests-on-hyperbolic-orthoplex-honeycomb/)).
  Super-critical b > φ² branching hyperbolic radial gauge complexes,
  frustrated $`\beta_{\mathrm{rotor}} < 0`$ plus direct 14-quartet Spin(7)
  four-fermion paramagnetic symmetric mass generation, general 2n × 2n
  quaternionic Kramers Pfaffian positivity, quadratic soft-wall dilaton
  linear glueball Regge trajectories and exact D₄ Fernández-Procacci
  polymer bounds, conforming 4D Kuhn-Freudenthal Level-3 on-shell Regge
  refinement, curved off-center Faddeev-Popov Gribov horizons,
  zero-regulator multi-sheet Lorentzian Regge continuation past Aₕ = 0
  and V₄ = 0, dynamical backreacting D₄ Page curves and bare 2-loop
  lattice sunsets, unified conductor-360 $`\mathbb{Z}[\zeta_{360}][1/30]`$ 3+1D FCC local
  QCA two-body scattering, sign-corrected warped IR-BLKT electroweak
  unification and native ℤ[ζ₉] triality flavor phases, and 26-BBH
  GWOSC O1-O4b coherent echo and quartic dispersion bounds alongside
  physical Rb-87 optical-tweezer 4D single-shot ternary qLDPC versus IBM
  bivariate-bicycle shootouts.
- [_Nonperturbative Dynamics on the Five-Dimensional Hyperbolic Orthoplex Honeycomb_](https://zenodo.org/records/25442829)
  ([source](text/0051-nonperturbative-dynamics-on-hyperbolic-orthoplex-honeycomb/)).
  Unquenched S³ ⊂ S⁶ chiral Pfaffian sampling, 5D dynamical radial
  gauge links, mixed fundamental-adjoint SU(2) and SU(3) phase
  scans on Q₃⁽¹⁹²⁾, off-diagonal ℤ₁₂ vector-like mixing and
  modular flavor fits, opposite-sign five-plet composite Higgs
  naturalness under LHC Run-3 and electroweak bounds, unimodular KNP
  axion alignment versus Strong WGC and DESI DR2 walls, symmetry-reduced
  4D D₄ Lorentzian Regge Picard-Lefschetz thimbles with branch-cut
  radii, and curved D₄ Pauli-Villars horizon entanglement with
  modular flow and {3,4,3,4} single-particle dispersion.
- [_Five-Dimensional Hyperbolic Orthoplex Geometry for Four-Dimensional Gauge Gravity_](https://zenodo.org/records/25413623)
  ([source](text/0050-five-dimensional-hyperbolic-orthoplex-geometry/)).
  Self-contained synthesis of the 5D paracompact orthoplex honeycomb
  {3,3,3,4,3}, covering exact index-1 {3,4,3,4} slicing, primitive
  ℤ₂-folded E₁₀ embedding with transverse D₄ and Borcherds gluing,
  the Lorentzian O(4,2;ℤ) causal dual and rank-7 $`L_{5,2} \subset \mathrm{II}_{10,2}`$
  parent with Sp(2, ℝ) ghost removal and W(F₄) + $`T_+`$ radiative
  Lorentz protection, chiral Spin(10) orbifolds and FRG-safe $`N_S = 44`$
  ℤ/24 flavor closure, branched two-funnel warping with WGC no-go
  bounds, 5D BKLS fluid-gravity, finite-cutoff D₄ Regge Bianchi and
  CDT positivity with compact-BZ weak coupling, Hurwitz π = 1 + i
  fractal blocking, and non-hierarchical 5D gauge Monte Carlo.
- _Hurwitz Prime-Orbit Decomposition on the Four-Dimensional Root
  Lattice_ ([source](text/0049-hurwitz-prime-orbit-blocking/)). Exact
  kernel unification equating the distance-2 25-coloring with norm-5
  Hurwitz blocking on D₄, Bézout strictly free 2T-orbit
  decomposition for $`\gcd(N(q), 6) = 1`$, prime-scale irrational SO(4)
  rotations, multiscale D₄ vs ℤ⁴ isotropy, and anti-numerology scope
  boundaries.
- [*Chiral SU(5) Lattice Overlap Fermions on the Four-Dimensional Root Lattice_](https://zenodo.org/records/25111713)
  ([source](text/0048-chiral-su5-overlap-fermions-on-d4/)). Independent
  Lean 4 and live numerical audit of $`10 \oplus \bar{5}`$ chiral SU(5) lattice
  overlap fermions on D₄ vs ℤ⁴, covering ninefold Wilson doubler
  compression, coarsened-link admissibility cliffs, instanton staging
  singularities, reflection positivity, and heat-kernel mirror leakage.
- [*Discrete Quantum Models on the Four-Dimensional {3,4,3,4} Hyperbolic Honeycomb_](https://zenodo.org/records/25051178)
  ([source](text/0047-single-shot-qldpc-quotients-and-dmrg/)).
  Mixed-C₂ 4D ternary qLDPC single-shot decoding, $`O^+(5, \mathbb{F}_{11})`$ and
  $`O^+(5, \mathbb{F}_{23})`$ congruence quotients up to radius 4, order-12 loopy
  {3,4,3,4} spin-glass and Q₃ Kikuchi CVM thermodynamics, and
  matrix-free 24-qutrit MPO/DMRG with unitary A₄ recoil locking.
- [_Constructive Discrete Boundaries for Four-Dimensional Gravity and Chiral Fermions_](https://zenodo.org/records/25051152)
  ([source](text/0046-eprl-thimbles-scri-plus-and-overlap/)).
  Non-factorized 24D $`\mathrm{SL}(2, \mathbb{C})^4`$ EPRL Lefschetz-thimble quadrature and
  closed-interior Δ₃ flatness suppression, nonlinear hyperboloidal
  scri⁺ Bondi-Sachs backreaction and blind Schwarzschild l = 2
  ringdown, and unimodular curved D₄ overlap fermions with 4D chiral
  gauge and SMG audits.
- [_Modular Yukawa Rigidity and Quotiented Flux Landscapes on the Discrete Hyperbolic Honeycomb_](https://zenodo.org/records/25050367)
  ([source](text/0045-modular-rigidity-and-flux-landscapes/)). Orbifold
  fixed-point Yukawa rigidity, $`2T = \mathrm{SL}(2, 3)`$ covariant quark-lepton
  flavor at a dynamically stabilized de Sitter modulus, $`2^J`$-quotiented
  Bousso-Polchinski M₆₄₀ flux neutralization, and Pell warp anchor
  sensitivity.
- [_Coarse Blocking and Bidirectional Yang-Mills Bounds on the Four-Dimensional Root Lattice_](https://zenodo.org/records/25052034)
  ([source](text/0044-balaban-ghost-and-yang-mills/)). Exact 16-to-1
  D₄ blocking, Hermitian and non-Hermitian Faddeev-Popov Gribov
  horizons, nonlinear polar block Jacobians, two-step Balaban RG,
  super-logarithmic UV existence with random-tag kernels and D₄
  tree-gauge peeling, and strong-coupling Dobrushin/cluster mass-gap
  bounds.
- [*Constructive E₈ Transformer Quantization Alongside Φ₇₂₉ Cyclotomic Lattice Security_](https://zenodo.org/records/24954646)
  ([source](text/0042-multilayer-e8-transformer-quantization-and-phi729-security/)).
  Constructive E₈ Voronoi lattice quantization on a four-layer causal
  Transformer, `aarch64` NEON codecs, and Φ₇₂₉ cyclotomic module-LWE
  primal uSVP security bounds.
- [_Falsifiability Boundaries of Discrete Spacetime Models_](https://zenodo.org/records/24954642)
  ([source](text/0041-modular-locality-multi-hinge-eprl-and-observational-bounds/)).
  Perturbative modular locality on D₄ slabs, wide-dihedral Δ₄
  Lorentzian EPRL interference, dynamical BH+bath Page/Petz recovery,
  dark-sector UV bounds, GW150914 echo audits, and OpenNeuro cortical
  asymmetry.
- [*Spectral Radius Collapse Driving Bound-State Excision on* {3,4,3,4} ](https://zenodo.org/records/24954636)
  ([source](text/0040-spectral-radius-collapse-and-hyperbolic-bound-state-excision/)).
  Tightened {3,4,3,4} Coxeter spectral bracket, universal degree-2
  through degree-6 algebraic eliminations, Birman-Schwinger $`M_{\mathrm{pair}}`$
  pole excision, and ℤ₃ link-mediated corner turns.
- [*Constructive D₄ Lattice Gauge Certification with Chiral Mirrors*](https://zenodo.org/records/24954632)
  ([source](text/0039-d4-reflection-positivity-pure-interval-su3-and-chiral-mirrors/)).
  Finite-volume full N-point D₄ Osterwalder-Schrader reflection
  positivity, pure-interval SU(3) B₁₇ mass-gap certification, and
  Golterman-Shamir chiral mirror audits.
- [_Cyclotomic Qutrit Synthesis for Four-Dimensional Hyperbolic qLDPC Surgery_](https://zenodo.org/records/24954626)
  ([source](text/0038-cyclotomic-pu3-synthesis-and-hyperbolic-qldpc-surgery/)).
  Exact ℤ[ζ₉][1/6] PU(3) synthesis with $`O(\log(1/\varepsilon))`$ T₃-count,
  constant-weight 𝔽₃ homological bridge surgery, and circuit-level 4D
  hyperbolic single-shot thresholds.
- [_Microscopic Obstructions on Four-Dimensional Hyperbolic Honeycombs_](https://zenodo.org/records/24954622)
  ([source](text/0037-quenched-multiframe-lorentz-and-nonamenable-thermodynamics/)).
  Quenched multi-frame W(F₄) Lorentz schedules, open-sink 𝔽₃ ternary
  persistence, finite-subgroup gauge freezing, and non-amenable
  {3,4,3,4} KMS/FDT thermodynamics.
- [_Foliation-Free Multi-Frame Quantum Cellular Automata_](https://zenodo.org/records/24952543)
  ([source](text/0036-foliation-free-multi-frame-qca-and-empirical-bounds/)).
  Annealed 12-frame W(F₄) O(a⁴) restoration, 4D D₄ toric memory,
  open-sink [[24, 18, 3]]₃ persistence, Planck PR3/LZ 2024 bounds, and
  3-shell cortical dipole attenuation.
- [_Curved-Overlap Induced Gravity and Interior-Hinge Lorentzian Spin Foams_](https://zenodo.org/records/24952538)
  ([source](text/0035-curved-overlap-induced-gravity-and-delta3-eprl/)).
  Ghost-free D₄ overlap and domain-wall induced gravity,
  interior-hinge Δ₃ Lorentzian EPRL spin foams, D₄ tensor inversion,
  modular nonlocality, and macroscopic relativistic tests.
- [_Formalized Algebraic Foundations of Quantum Field Theory_](https://zenodo.org/records/24915879)
  ([source](text/0034-formalized-brst-cohomology-and-algebraic-qft-in-lean4/)).
  Machine-checked scattering positivity, off-shell su(3) BRST
  cohomology, OPE and trace anomalies, finite-volume algebraic QFT, and
  on-shell double copy.
- [_Cyclotomic Qutrit Gates and Ternary Quantum Singular Value Transformation_](https://zenodo.org/records/24915873)
  ([source](text/0033-universal-cyclotomic-qutrit-gates-and-ternary-qsvt/)).
  Exact ℤ[ζ₉][1/3] qutrit universality, ternary Golay distillation,
  QSVT, hyperbolic qRAM, and Φ₉ lattice cryptography.
- [*Exact Lattice Quantization and Hyperbolic Routing on* {3,4,3,4} ](https://zenodo.org/records/24915871)
  ([source](text/0032-d4-e8-lattice-quantization-and-zero-table-hyperbolic-routing/)).
  Constructive D₄/E₈ nearest-point quantization, open-shell
  Cartier-Foata routing, Cayley expanders, and half-edge interaction
  combinators.
- [*Coupled Block Dobrushin Mass Gaps on the 4D D₄ Lattice*](https://zenodo.org/records/24915869)
  ([source](text/0031-coupled-b17-dobrushin-mass-gap-bounds-on-d4/)).
  Zero-truncation 17-link Dobrushin SU(2)/SU(3) mass-gap bounds,
  exact L²(Haar) Witten-Schrödinger perturbation, and 73-link Balaban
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
  Born q = 2 uniqueness from fine-graining, cyclotomic rigidity, and
  countermodels.
- [*Reversible Agency Architectures on the 4D {3,4,3,4} Hyperbolic Honeycomb_](https://zenodo.org/records/24861642)
  ([source](text/0027-reversible-agency-architectures-on-3434/)). Five
  reversible agency architectures and Gisin-Polchinski no-signaling
  bounds.
- [_Ballistic Compacton Obstructions in Cyclotomic Quantum Walks_](https://zenodo.org/records/24845598)
  ([source](text/0026-ballistic-compacton-obstructions-and-cyclotomic-bound-states/)).
  Finite-support compacton exclusion alongside cyclotomic ℓ² bound
  states.
- [_Ternary 24-Cell Holographic Codes and 4D Toric Memory_](https://zenodo.org/records/24845596)
  ([source](text/0025-ternary-holographic-codes-and-4d-toric-memory/)).
  W(F₄)-covariant [[24, 1, 8]]₃ codes, [[768, 111, 8]]₃ qLDPC, and
  4D toric memory.
- [*All-Order W(F₄) Invariant Collapse and Lattice Dispersion*](https://zenodo.org/records/24845592)
  ([source](text/0024-wf4-invariant-collapse-and-lattice-lorentz-protection/)).
  W(F₄) invariant collapse canceling leading lattice anisotropy to
  O(a⁴).
- [*Osterwalder-Schrader Mass Gap Bounds on the 4D D₄ Lattice*](https://zenodo.org/records/24845589)
  ([source](text/0023-d4-yang-mills-reflection-positivity-and-mass-gap/)).
  Unconditional 4D D₄ reflection positivity and strong-coupling
  Dobrushin mass gaps.
- [*Spectral Radius Brackets on the {3,4,3,4} Coxeter Graph_](https://zenodo.org/records/24845587)
  ([source](text/0022-spectral-radius-brackets-3434-coxeter-graph/)).
  Outward-rounded rational spectral brackets eliminating low-height
  algebraic candidates.
- [*Uniqueness of the 4D {3,4,3,4} Hyperbolic Honeycomb_](https://zenodo.org/records/24845581)
  ([source](text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/)).
  Exact $`\mathbb{Z}[\sqrt{5}]`$ uniqueness of {3,4,3,4} with flat 3D cubic
  horospheres.
- [*Reversible Computation on the 4D {3,4,3,4} Hyperbolic Honeycomb_](https://zenodo.org/records/24625871)
  ([source](text/0020-reversible-cellular-automata-on-the-4d-honeycomb/)).
  Reversible Turing universality and hyperbolic associative memory via
  added rules.
- [*Quantum Dynamics on the Fixed 4D {3,4,3,4} Hyperbolic Honeycomb_](https://zenodo.org/records/24568984)
  ([source](text/0019-exact-holography-and-dynamics-on-the-honeycomb/)).
  Exact holography, ternary QEC, spectral brackets, and unitary
  dynamics.
- [*A Reversible Ternary Quantum Cellular Automaton on the 4D {3,4,3,4} Honeycomb_](https://zenodo.org/records/24503628)
  ([source](text/0018-emergent-physics-on-the-fixed-honeycomb/)).
  Foundational introduction to the 24-port cyclotomic beat and effective
  bridges.

## Repository Layout

- [`test/universe.ts`](test/universe.ts) runs the standalone zero-import
  `BigInt` base QCA kernel (< 0.2 s).
- [`code/rule/`](code/rule/) and [`code/algebra/`](code/algebra/) hold
  the exact ℤ[ζ₉][1/6] 0-link base
  [`bare-beat.ts`](code/rule/bare-beat.ts), canonical link-bearing base
  [`canonical-link-beat.ts`](code/rule/canonical-link-beat.ts), and
  Coxeter {3,4,3,4} geometry engine.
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

# Lean 4.35.0 proof suite, transitive freeze, DAG, paper backward DAG, mutants, Refuto auditor, and external kernels
pnpm check:lean
pnpm check:dag
pnpm check:paper-dag
pnpm check:lean-mutants
pnpm check:lean-refuto --self-test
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
