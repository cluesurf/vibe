<br/>
<br/>
<br/>
<br/>
<br/>
<br/>
<br/>

<p align='center'>
  <a href='https://clue.surf/vibe'><img src='https://github.com/cluesurf/vibe/blob/make/view/vibe-mesh-{7,3}.png?raw=true' alt='Vibe Theory hyperbolic mesh' height='256'/></a>
</p>

<h3 align='center'>Vibe Theory</h3>
<p align='center'>
  Valenced Information as Base Experience
</p>
<br/>
<br/>
<br/>

Vibe Theory is a discrete, reversible 4D curved-space cellular automaton where
waves spread smoothly in every direction and run backward from the current
state alone without storing past history. Every step runs in exact arithmetic
with zero floating-point rounding and zero randomness. Formally, it is a
quantum cellular automaton (QCA) on the fixed, infinite 4D spatial `{3,4,3,4}`
hyperbolic honeycomb of identical 24-cell blocks. Each block connects to `24`
immediate neighbors along `12` opposite-facing axes (`D₄` symmetry), canceling
leading grid-spacing `a` directional distortion from `O(a²)` down to `O(a⁴)`
rotational isotropy. Moving outward by hop distance `D` reaches exponentially
more blocks (`≥ 18^D` per cusp shell), while a single reversible 8-layer
unitary beat updates local amplitudes over the localized cyclotomic ring
`ℤ[ζ₉][1/6]`.

Each directional port holds a valenced ternary tone in `{−1, 0, +1}`, carrying
built-in contraction (pain), neutral rest (peace), or expansion (pleasure),
paired with a 9-state role index (a local internal flavor tag per port). Treating local valenced experience as the base 4D interior (the bulk)
while reading physical laws on flat 3D horospherical slices (flat 3D
cross-sections carved inside the curved 4D space, the husk) is stated upfront
as an explicit starting postulate rather than derived from inert matter.

The discrete automaton, fast `f64` Rust engine ([`code/kernel/`](code/kernel/)),
exact `BigInt` TypeScript verifier ([`code/rule/bare-beat.ts`](code/rule/bare-beat.ts)
built on [`code/algebra/ninth-field.ts`](code/algebra/ninth-field.ts), plus
standalone [`test/universe.ts`](test/universe.ts)), and Lean `4.35.0` proofs
stand completely on their own. Anyone can inspect, run, fork, or falsify every
line of the mathematics and open physics walls without adopting the
experience-first postulate.

## Start Here

- Explore the plain-language walkthrough and interactive browser simulations
  at [clue.surf/vibe](https://clue.surf/vibe).
- Run the live exact-arithmetic automaton in under `0.2 s` in
  [5-Second Quick Start](#5-second-quick-start).
- Read the [Papers](#papers) and inspect every proved claim, added extension,
  and unsolved physics frontier in
  [Verification and Open Problems](#verification-and-open-problems).

## 5-Second Quick Start

Run the standalone zero-import `BigInt` kernel directly without `pnpm install`
(finishes in under `0.2 s`):

```sh
git clone https://github.com/cluesurf/vibe.git && cd vibe
npx tsx test/universe.ts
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

These checks verify smooth circular wave spread across `24` directions
(`defect=0n`), exponential shell growth (`1, 24, 456`), empty-space stability
(`U|V1> = |V1>`), and exact forward-and-backward reversal with zero rounding
error (`normErr=0n, revDiff=0`). The remaining lines verify `576`-way
rotational symmetry (`covDiff=0`), left-right handedness turning on at
`k* = 4` interacting ripples (`4-vibe chiral`), and exact `T`, `CP`, and `CPT`
symmetry alongside individual `C` and `P` breaking.

Full test suite, verification gates, and Lean `4.35.0` proof check:

```sh
pnpm install
pnpm check:verify
pnpm check:lean
```

## Reading and Audit

### Papers

| Paper | Length and Date | Summary |
| --- | --- | --- |
| [*Boundaryless Ideal 24-Cell Hyperbolic 4-Manifolds*](text/0029-boundaryless-ideal-24-cell-4-manifolds-and-ternary-qldpc-codes/paper.pdf) ([source](text/0029-boundaryless-ideal-24-cell-4-manifolds-and-ternary-qldpc-codes/)) | 12 pp. (Dec 5, 2026) | Constructs smooth orientable boundaryless ideal 24-cell 4-manifolds (`M₆₄`, `M₅₁₂`, `M₆₅₅₃₆`), homological ternary qLDPC codes, wall-free `W(F₄)` quantum walks, and Bestvina-Brady Morse fibrations. |
| [*Born-Measure Uniqueness Beyond Unitary Basis Equivariance*](text/0028-born-measure-uniqueness-and-zero-axiom-impossibility/paper.pdf) ([source](text/0028-born-measure-uniqueness-and-zero-axiom-impossibility/)) | 8 pp. (Dec 5, 2026) | Proves Born `q = 2` uniqueness from orthogonal fine-graining, `S_M`-envariance, cyclotomic subgroup rigidity over `ℤ[ζ₉][1/6]`, and zero-axiom impossibility countermodels. |
| [*Reversible Agency Architectures on the 4D `{3,4,3,4}` Hyperbolic Honeycomb*](text/0027-reversible-agency-architectures-on-3434/paper.pdf) ([source](text/0027-reversible-agency-architectures-on-3434/)) | 12 pp. (Dec 5, 2026) | Classifies five reversible agency architectures on `{3,4,3,4}`, pairing open-sink counterfactual feedback with pre-decoherence cyclotomic steering and Gisin-Polchinski no-signaling bounds. |
| [*Ballistic Compacton Obstructions in Cyclotomic Quantum Walks*](https://zenodo.org/records/24845598) ([source](text/0026-ballistic-compacton-obstructions-and-cyclotomic-bound-states/)) | 8 pp. (Dec 4, 2026) | Proves unconditional finite-support compacton exclusion for all excitation counts and periods on `{3,4,3,4}` alongside exact cyclotomic `ℓ²` doublon and trion bound states. |
| [*Ternary 24-Cell Holographic Codes and 4D Toric Memory*](https://zenodo.org/records/24845596) ([source](text/0025-ternary-holographic-codes-and-4d-toric-memory/)) | 12 pp. (Dec 4, 2026) | Establishes the unique full-`W(F₄)`-covariant 5-uniform `[[24, 1, 8]]₃` holographic code, `[[768, 111, 8]]₃` qLDPC geometry, and 4D `D₄` 2-form toric thermal quantum memory. |
| [*All-Order `W(F₄)` Invariant Collapse and Lattice Dispersion*](https://zenodo.org/records/24845592) ([source](text/0024-wf4-invariant-collapse-and-lattice-lorentz-protection/)) | 8 pp. (Dec 4, 2026) | Proves exact degree-2 and degree-4 `W(F₄)` polynomial invariant collapse on `D₄`, canceling leading rotational anisotropy down to `O(a⁴)` and protecting lattice dispersion across two loops. |
| [*Osterwalder-Schrader Mass Gap Bounds on the 4D `D₄` Lattice*](https://zenodo.org/records/24845589) ([source](text/0023-d4-yang-mills-reflection-positivity-and-mass-gap/)) | 12 pp. (Dec 4, 2026) | Proves unconditional 4D `D₄` site-mirror and root-mirror Osterwalder-Schrader reflection positivity, strong-coupling `SU(2)` and `SU(3)` block-Dobrushin mass gaps, and 24-cell Balaban coercivity. |
| [*Spectral Radius Brackets on the `{3,4,3,4}` Coxeter Graph*](https://zenodo.org/records/24845587) ([source](text/0022-spectral-radius-brackets-3434-coxeter-graph/)) | 8 pp. (Dec 4, 2026) | Certifies outward-rounded exact rational Nagnibeda and Rayleigh-Ritz spectral radius brackets on the 24-regular `{3,4,3,4}` Coxeter graph and eliminates `17/17` low-height algebraic candidates. |
| [*Uniqueness of the 4D `{3,4,3,4}` Hyperbolic Honeycomb*](https://zenodo.org/records/24845581) ([source](text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/)) | 8 pp. (Dec 4, 2026) | Proves over `ℤ[√5]` that `{3,4,3,4}` is the unique regular 4D hyperbolic honeycomb combining finite regular 24-cells with flat 3D cubic horospheres and exact `O⁺(4,1; ℤ[√2])` transport. |
| [*Reversible Computation on the 4D `{3,4,3,4}` Hyperbolic Honeycomb*](https://zenodo.org/records/24625871) ([source](text/0020-reversible-cellular-automata-on-the-4d-honeycomb/)) | 28 pp. (Nov 28, 2026) | Proves reversible Turing universality, trackless gate self-assembly, and hyperbolic associative memory using added local rules on `{3,4,3,4}`. |
| [*Quantum Dynamics on the Fixed 4D `{3,4,3,4}` Hyperbolic Honeycomb*](https://zenodo.org/records/24568984) ([source](text/0019-exact-holography-and-dynamics-on-the-honeycomb/)) | 48 pp. (Nov 26, 2026) | Formalizes exact holography, ternary quantum error correction (QEC), spectral brackets, and unitary dynamics on the fixed honeycomb. |
| [*A Reversible Ternary Quantum Cellular Automaton on the 4D `{3,4,3,4}` Honeycomb*](https://zenodo.org/records/24503628) ([source](text/0018-emergent-physics-on-the-fixed-honeycomb/)) | 64 pp. (Nov 24, 2026) | Introduces the 24-port cyclotomic beat, `D₄` rotational isotropy, discrete symmetries, and effective-theory bridges across gauge theory and gravity. |

### Verification and Open Problems

- [Master Closure Ledger](note/master-closure-ledger.md) partitions all `41`
  tracked targets across `8` domains into `6` bare-rule theorems, `20`
  explicitly scoped minimal extensions, `11` open fundamental physics
  frontiers, and `4` postulates and laboratory boundaries (`spacetime`: `3`
  bare, `2` minimal extensions, `1` physics frontier).
- [Lean Proof Rigor Audit](note/lean-proof-rigor-audit.md) documents the
  internal blind five-seat audit of the Lean suite, the six proof-theater
  failure patterns scrubbed out, and the fail-closed verification gates.
- [Verification Discipline](note/verification-discipline.md) specifies the
  supersession tables, nuisance-projected Jacobian conditioning, version-locked
  external constants, and fail-closed negative-control mutant standards.
- [Planck Length to Mesh Spacing Ratio](note/planck-length-mesh-ratio.md)
  derives and cross-checks the dimensionless ratio `ℓ_P / a` across horizon
  entropy, Sakharov one-loop `D₄` heat kernels, and bare Regge geometry.
- [Cross-Sector Consistency Resolution](note/theory-consistency-resolution.md)
  resolves five cross-sector consistency walls spanning `D₄` Neuberger overlap
  fermions, multi-beat `BareBeat` entanglement, Dvali coarse-graining, and
  `O⁺(4,1; ℤ[√2])` `{3,4,3,4}` `arccosh(3)` geometry.
- [Chiral Walk and Curved Horizon Entanglement](note/chiral-walk-and-curved-horizon.md)
  unifies `2T = SL(2, 3)` spinors, `D₄` Ginsparg-Wilson walks, covariant `Q₈`
  and `2T` Gauss-law transport, and curved `{3,4,3,4}` port-horizon
  entanglement bounds.
- [Hyperbolic Systole and 25-Substrate Uniqueness](note/hyperbolic-systole-and-substrates.md)
  computes exact `|SO(5, 𝔽_p)|` congruence towers, `α_cusp = 1/5` ceilings,
  `E₈` and `600-cell` spherical-design benchmarks, and 25-substrate 4D
  selection (`4` no-cusp 4D hyperbolic winners when flat 3D cusps are dropped).
- [Physics Walls and Nuisance-Projected Identifiability](note/physics-walls-and-identifiability.md)
  audits nuisance-projected Fisher Jacobians, `D₄` Yang-Mills crossover
  windows, `{3,4,3,4}` double-horizon warp scaling, `Spin(10)` unification
  thresholds, and non-amenable time-reversal symmetry.
- [Observer-Patch Gluing and Regge Curvature](note/observer-patch-regge-equilibrium.md)
  links finite-port Jacobson entanglement equilibrium to positive 3D `D₃`
  spatial Regge deficit curvature (with 4D trace `R^(4) = −8 π G_eff T^μ_μ`),
  overlapping qutrit patch compatibility, and holographic screen-to-bulk
  crossover scaling.
- [Canonical Link-Bearing Unified QCA](note/canonical-unified-qca.md)
  closes arbitrary-`k` `ℤ₂²¹⁶` spin-1 obstructions on 0-link bare `U`, audits
  1D doublon Bell transport, and constructs one unified link-bearing step
  `U_*` uniting `2T` spinors, `Q₈`/`2T` gauge links, and 24-cell 2-form
  stabilizers.
- [Spectral Homology and Bound States](note/spectral-homology-and-bound-states.md)
  tightens the Lean `{3,4,3,4}` spectral radius bracket via Collatz-Wielandt
  and Depth-4 bounds, proves constructive `W(Γ₂₄) → O₁(5, 𝔽₅)` surjectivity,
  certifies `𝔽₃` cusp-torus nontriviality in `H₂(M₃; 𝔽₃)`, and audits `Sym⁴`
  tetron scaling.
- [Walk Induced Gravity and Horizon Entropy](note/walk-induced-gravity-and-horizon-entropy.md)
  resolves the chordal-versus-logarithmic Ginsparg-Wilson circle dispersion
  induced-gravity sign flip, pushes curved-horizon `BareBeat` entanglement to
  `12` qutrits (`dim = 34,650`), and reconciles `(s_link, m₀, κ_R)`.
- [Linearized Tensor Jacobson Gravity and Hyperbolic Bath](note/tensor-jacobson-and-hyperbolic-bath.md)
  reconstructs all `10` components of `G_μν = 8 π G_eff T_μν` across ten
  `D₄`-adapted timelike frames with contracted Bianchi conservation, audits
  microscopic modular first-law locality, and runs a 1-star
  shifted-graph-Laplacian (`4 I₂₄ − A₂₄`) Schur-elimination benchmark.
- [Cross-Sector Parameter Locks and QCA Foundations](note/cross-sector-locks-and-qca-foundations.md)
  locks Pati-Salam `M_R = M_PS` seesaw and leptogenesis, audits discrete
  `ℤ[2 cos(2π/9)]` Yukawa no-gos, isolates orthogonal additivity as the
  minimal QCA Born floor, and models 3-shell cortical sulcal dipole
  cancellation.
- [Multi-Link Dobrushin and Balaban Peierls on 4D `D₄`](note/d4-multi-link-dobrushin-and-balaban-peierls.md)
  proves audited `B₉` Dobrushin contractions (`SU(2)` `0.311`, `SU(3)`
  `0.589`, with heuristic `B₁₇` estimates explicitly uncertified), 73-link
  24-cell axial-gauge coercivity, multi-step Balaban Peierls bounds, and
  synthetic 4D `D₄` reflection-positivity controls alongside the crossover
  obstruction.
- [Live Non-Abelian Chiral Slab SMG](note/live-non-abelian-chiral-slab-smg.md)
  couples quenched 0+1D `Q₈` and `2T = SL(2, 3)` gauge proxies asymmetrically
  (`P_L ≠ P_R`) to an isolated `14`-term `Spin(7)` mirror-wall SMG self-energy
  and a vector-like 5D `D₄*` slab Ward check (`asymmetricLeftOnly = false`,
  keeping continuous dynamical chiral gauge theory open).
- [Asymmetric Lorentzian EPRL and Backreacting Vaidya-LTB](note/asymmetric-lorentzian-eprl-and-backreacting-ltb.md)
  evaluates 4-rapidity local saddle-neighborhood `SL(2, ℂ)` EPRL 1-simplex
  amplitudes and a 1D phenomenological horizon-gated holonomy-bounce ODE with
  root-derived three-horizon ordering.
- [Unquenched `D₄` Lorentz Protection and 4D Toric Thermal Memory](note/unquenched-d4-lorentz-and-4d-toric-thermal-memory.md)
  solves rainbow-ladder 4D Euclidean `D₄` Yukawa-QED Dyson-Schwinger
  dispersion, quantifies the `1.20 × 10¹²×` Crab Nebula violation of
  fixed-clock `O_h × ℤ_t` foliation splitting, and measures finite-size 4D
  `GF(3)` `D₄` `{3,3,4,3}` toric thermal lifetimes.
- [Curved Overlap Fermions and `SU(3)` Unified QCA](note/curved-overlap-and-su3-unified-qca.md)
  audits curved `{3,4,3,4}` overlap chiral anomalies, documents the repulsive
  Lichnerowicz kernel `K_lich` leaving one-loop curved-space overlap induced
  gravity sign open at `m₀ = 1`, and constructs the finite-prototype
  `Δ(27) × 2T` unified `SU(3) × SU(2)` link-bearing QCA.
- [Dehn Filling Systole and `SU(3)` Dobrushin Margin](note/dehn-filling-systole-and-su3-margin.md)
  constructs cellular 4-manifold `D² × T²` Dehn filling on `M₆₄₀`
  (`b' = (1, 57, 752, 57, 1)` on `coord0` and `(1, 34, 706, 34, 1)` on `basis0`)
  contrasted against interior-homology quotients (`H₂^{int} = 466`,
  coordinate-slice `= 576`), certifies the audited `B₉` `SU(3)` ceiling
  (`β_D = 0.589`, with heuristic `B₁₇` crossing `0.593..0.594` uncertified),
  and benchmarks hyperbolic Hopfield capacity and free-scalar area-law scaling.
- [Hyperbolic Interaction Combinators and Reversible Pebbling](note/hyperbolic-interaction-nets-and-pebbling.md)
  formalizes exact Lafont `CON`/`DUP`/`ERA` strong confluence, static `1`-hop
  `S₆` cusp embedding vs diverging flat `ℤ²`/`ℤ³` dilation, exact `(3/2)^k`
  open-sink pebbling separation over Bennett `3^k`, and the `{3,4,3,4}` Cheeger
  boundary-to-volume floor.
- [Exact `D₄` Lattice Quantization and Zero-Table `{3,4,3,4}` Hyperbolic Routing](note/d4-lattice-quantization-and-hyperbolic-routing.md)
  proves constructive Conway-Sloane `O(d)` `D₄` and `E₈` quantization
  optimality (`−8.08%` and `−13.98%` high-rate granular MSE, with `E₈` beating
  1D Lloyd-Max/NF4 at 2 to 4 bits), loop-free stretch-`1` zero-table
  Cartier-Foata routing, and degree-`24` `G₆₄₀_D5` (`7.00` bisection, `62.35`
  total 3D rack cable) collective AI interconnect benchmarks.
- [Holographic MERA Tensor Networks and Bethe Belief Propagation on `D₄` Systolic Arrays](note/holographic-mera-and-bethe-systolic-d4.md)
  stacks `[[24, 1, 8]]₃` isometric MERA tensors across `{3,4,3,4}` radial
  layers, isolates zero-4-cycle triality-frame high-girth Bethe factor graphs,
  and benchmarks `3×` `D₄` systolic operand reuse, `2×` tropical diagonal hop
  savings, and `1,125×` quartic PDE isotropy over `ℤ⁴`.
- [Hyperbolic Single-Shot Qutrit qLDPC Codes](note/hyperbolic-single-shot-qutrit-qldpc.md)
  audits the `M₆₄₀^{filled}` coordinate-slice quotient `[[15360, 576, d]]₃`
  (`3.75%` rate, exhaustive weight-4 proof of `d_Z ≥ 5`, `d_Z ∈ [5, 18]`),
  builds a weight-2 measurement-only genus-`10` hyperbolic Floquet qutrit code
  (`n = 432, k = 20`), and runs finite-size `L = 2, 3` 4D `{3,3,4,3}` ternary
  single-shot meta-check BP+OSD decoding with fair multi-round 2D controls.
- [Cyclotomic Qutrit Universal Gates and Hyperbolic Lattice Surgery](note/cyclotomic-qutrit-universal-gates-and-surgery.md)
  proves exact `ℤ[ζ₉]` `T₃ ∈ C₃ \ C₂` universality, `[[11, 1, 5]]₃` Golay magic
  distillation (`p_th = 1 − 1/√3 = 42.26%`, `83,198×` over binary 15-to-1 at
  `1%` under single-qudit dephasing), order-`6` `W(F₄)` fold-transversal
  Cliffords, a 1D-ring `GF(3)` addressable lattice-surgery prototype, and the
  statevector-verified OpenQASM 3.0 (`H₃†` ancilla-only readout, `12/12` exact)
  and 3-phase neutral-atom AOD compiler (`L = 3` `{4,3,3,4}` `648/648` unique
  meta-repairs) in
  [`code/hardware/hyperbolic-qutrit-compiler.ts`](code/hardware/hyperbolic-qutrit-compiler.ts).
- [Hyperbolic Quantum Algorithms and Native Qutrit QCD Simulation](note/hyperbolic-quantum-algorithms-and-qutrit-qcd.md)
  benchmarks constant-overhead `O(√N)` spatial search on `M₆₄₀` and 4D `D₄`,
  `(4/3)^n` Hilbert-space waste elimination for native qutrit `Δ(27) < SU(3)`
  color registers, classical 1D `D₄` site percolation (`1 − p_c = 0.916`),
  `O(log N)` TTN trainability vs matched log-depth controls, and the
  first-principles BBBV `Ω(√N)` lower bound respecting `BQP`.
- [Compact Zero-Cusp 4D Hyperbolic Qutrit qLDPC Towers](note/compact-hyperbolic-4d-qldpc.md)
  replaces cusped 24-cell quotients with closed zero-cusp 120-cell hyperbolic
  4-manifolds (`M_Davis {5,3,3,5}` covers up to `m = 32` including exact
  `[[720, 176, 6]]₃` and `[[1008, 228, d ∈ [7, 14]]]₃` at strict `O(1)` check
  weight `12`, plus right-angled `M_RA {5,3,3,4}` `[[5760, 270, d]]₃` with
  weight `6`/`12` and dual `M_X`/`M_Z` meta-checks).
- [Circuit-Level Qutrit Single-Shot Error Correction and Floquet Hook Auditing](note/circuit-level-qutrit-single-shot-and-floquet.md)
  simulates full 80-Pauli `SUM₃` circuit-level depolarizing noise on 4D `D₄`
  `{3,3,4,3}` (`L = 2, 3, 4` up to `8,192` qutrits) across both `M_X` and `M_Z`
  sectors against degrading 2D controls, proves exact order-2 symplectic
  monodromy `M₃² = I₄₀` and untruncated `d_hook ≥ 3` (`min_detector_weight = 2`,
  `0` weight-2 logical hook pairs, `29.09×` live `R = 6` suppression at
  `p = 0.0003`) on the genus-`10` `{4,6}` Floquet code, and adds
  statevector-verified (`24/24` exact) QuEra Bloqade, Quantinuum H-Series, and
  Qiskit emitters (`4D {4,3,3,4} L = 2`, `96` data qutrits) in
  [`code/hardware/hyperbolic-qutrit-compiler.ts`](code/hardware/hyperbolic-qutrit-compiler.ts).
- [Lattice Quantization and Hyperbolic Cryptography on `{3,4,3,4}`](note/lattice-quantization-and-hyperbolic-crypto.md)
  pairs 2D Walsh-Hadamard incoherence (weight kurtosis `150.35 → −0.186`) with
  Conway-Sloane `D₄`/`E₈` quantization on heavy-tailed Transformer KV-caches
  and SwiGLU layers, compares `G₆₄₀_D5` and injective non-backtracking
  `Ω(5, 𝔽₅)` / `Ω(5, 𝔽_{65521})` expanders (`0/256` 1-byte collisions, girth
  `5` / `≥ 7`), benchmarks live `Z9::mul_mod` algebraic Ring-LWE (`1.30×`
  power-basis vs `13.75×` spherical AWGN) and `+3.01 dB` `E₈ / 2 ℤ⁸` coding,
  and proves half-edge port-map interaction-net confluence across shared
  auxiliary wires and closed loops.
- [Certified `B₁₇` Yang-Mills Contraction and Witten-Schrödinger Bounds](note/certified-b17-yang-mills-and-witten-schrodinger.md)
  certifies zero-truncation coupled `B₁₇` Dobrushin ceilings for 4D `D₄`
  Yang-Mills (`SU(2)` `β_D = 0.317` pure outward-rounded interval including
  `2048`-bin `S³` Cholesky, `SU(3)` `β_D = 0.601` hybrid `f64`-anchored
  Schur/Peter-Weyl with Rump Cholesky residual `8.41 × 10⁻¹³ < 10⁻⁹` across
  `718,321` boxes feeding outward-rounded interval Dobrushin assembly) and
  proves exact `L²(Haar)` Witten-Schrödinger `±(1/4)|∇ dV|²` perturbation
  bounds with the `S¹` `c = 4` counterexample.
- [Ghost-Free Curved-Overlap Induced Gravity and Genuine `Δ₃` EPRL](note/curved-overlap-gravity-and-delta3-eprl.md)
  proves minimal-Higgs `SM` (`ξ = 0`) never achieves ghost-free `G_ind > 0`
  while `Spin(10)` scalar dominance (`N₀ = 307`, `N_eff = +104.583`) or
  `ξ < −2.767` restores it, and computes normalized non-factorizable coupled
  dynamical `j_bulk` flatness peaks (`4/44` real DOF per simplex disclosed) on
  the 3-simplex interior bulk hinge `Δ₃`.
- [Foliation-Free QCA Averaging and Real-Data Frontiers](note/foliation-free-qca-and-real-data-frontiers.md)
  analyzes annealed 12-frame `W(F₄)` 1-loop causal-diamond averaging
  (`3.89 × 10⁻¹²`, `O(a⁴)` `I₆` restoration requiring `|δw| < 6.25 × 10⁻¹³`,
  separated from open quenched single-realization QCA), live `[[24, 18, 3]]₃`
  open-sink self-maintenance (`20/20` distinct `𝔽₃¹⁸` codewords, `c(20) = 0.9957`),
  live Planck PR3 `ω_1D = 3.5644` and `ω_vol = 6.4870` null baselines, 2-flavor
  leptogenesis (`18.84×` total-CP / `25.74×` flavored DI headroom), LZ 2024
  light-radion IR-brane DM exclusion (`c_rad < 0.124` IR-brane vs `< 0.272`
  bulk-SM), and 3-shell tangential sEEG power (`N = 28` vs `11,711` scalp).
- [Ternary QSVT and Hyperbolic Quantum Algorithms](note/ternary-qsvt-and-hyperbolic-quantum-algos.md)
  builds 24-port block-encoded QSVT/QSP on `D₄` and `M₆₄₀`, exact
  `ℤ[ζ₉][1/3]` `QFT₃`/`QFT₉` with zero `3^k` leakage, non-Abelian Fourier
  sampling over `Δ(27)` and `2T`, and `{3,4,3,4}` ternary bucket-brigade qRAM
  (`O(p log₃² N)`).
- [Qutrit Quantum Cryptography and Cyclotomic Lattice Protocols](note/quantum-and-lattice-cryptography-3434.md)
  formalizes 4-MUB qutrit QKD (`19.14%` coherent / `22.67%` individual) and
  `CGLMP₃` device-independent certification, `ℤ[ζ₉]` blind delegated quantum
  computation, `[[24, 1, 8]]₃` quantum money (`(1/2)^m`), `Φ₉` NTT BGV leveled
  FHE, and `D₄`/`E₈` Fiat-Shamir-with-Aborts zero-knowledge proofs with explicit
  SVP security scaling.
- [Macro GR Kerr Echoes and Cosmology Frontiers](note/macro-gr-kerr-and-cosmology-frontiers.md)
  computes rotating Kerr spin-dependent horizon-echo delays (`EXP-09`), LISA
  mHz warped-throat phase-transition SNR (`23.1` to `3,639.2`), strictly
  NEC-preserving thawing `w(a) ≥ −1` BOSS/eBOSS `f σ₈`/`S₈` growth
  (`S₈ = 0.8237` / `0.8146`, `η = 1.00`), exact `2α/(1+α)` Yukawa PPN screening,
  and ultralight `ℤ₁₈` ALP cosmic birefringence (`0.2787°` half-period `π`).
- [Hyper-Optimized Ternary Quantum Algorithms](note/hyper-optimized-ternary-quantum-algorithms.md)
  benchmarks native qutrit Max-3-Cut QAOA (`0%` leakage), `D₄` 5-design
  split-step PDE simulation (charged for `2×` density and `3×` connectivity),
  exact zero-ancilla `7`-`T₃` `CCZ₃` and `4`-`T₃` `RCCX₃`, fault-tolerant
  compute-uncompute break-even error ratios (`4.13×` to `6.97×`, QAE `51.7×` at
  `1×`), and `C₁(3)` 2-design classical shadows.
- [Hyperbolic Data Structures and Model Ranking on `{3,4,3,4}`](note/hyperbolic-data-structures-and-model-ranking.md)
  ranks ten computation models on `{3,4,3,4}` (`CF-SIMD` `#1` at `71.32` vs
  Minsky `#10` at `13.82`) with a direct workload winner table, measures
  `VibeMachine.runParallelSort` bitonic comparator dilation (`max = 16.000`,
  `mean = 6.667` vs `1.000` SIMD radix/CAM) and balanced-thirds ternary depth
  `5` (`log₃ N`), and implements all six foundational data structures plus the
  programmable `VibeMachine` runner in
  [`code/compute/hyperbolic-runtime.ts`](code/compute/hyperbolic-runtime.ts).
- [Relativistic Scattering, Positivity Bounds, and Soft Theorems](note/relativistic-scattering-and-positivity.md)
  proves the optical theorem, Argand partial-wave unitarity, `W_L W_L` Higgs
  unitarization, LSZ amputation, all-orders Dyson unitarity, field-redefinition
  invariance, Adams `c₂ > 0` dispersion bounds, Bloch-Nordsieck IR cancellation,
  and Weinberg soft-photon/soft-graviton Ward theorems (`Vibe.RelativisticScatteringAndPositivity`).
- [Non-Abelian BRST Cohomology, Slavnov-Taylor Identities, and Gribov Horizon](note/non-abelian-brst-and-slavnov-taylor.md)
  formalizes arbitrary-dimension Grassmann algebra and Berezin determinants,
  off-shell non-Abelian `su(3)` BRST nilpotency (`s² = 0`), Kugo-Ojima quartet
  cohomology, Wess-Zumino consistency, 3-gluon Slavnov-Taylor Ward identities,
  Gribov-region convexity, and the Goldstone Boson Equivalence Theorem
  (`Vibe.NonAbelianBRSTAndSlavnovTaylor`).
- [Bound States, Callan-Symanzik Flow, Trace Anomaly, and `'t Hooft` Matching](note/bound-states-ope-and-trace-anomaly.md)
  formalizes the Wick-Cutkosky ladder Bethe-Salpeter spectrum, GMOR pion mass
  scaling, Callan-Symanzik PDEs, 1-loop `O(N)` Wilson-Fisher fixed points,
  Zamolodchikov `c`/`a`-theorem monotonicity, the QCD trace anomaly and Ji
  proton-mass sum rule, `'t Hooft` UV-to-IR anomaly matching, finite-mode
  Fujikawa Jacobians, and a 1+1D Lund string-fragmentation baseline
  (`Vibe.BoundStatesOPEAndTraceAnomaly`).
- [Algebraic QFT, Modular Theory, Wigner Little Groups, and Scattering Completeness](note/algebraic-qft-modular-and-wigner.md)
  proves Haag-Kastler net axioms and finite-dimensional GNS representations,
  Tomita-Takesaki modular conjugation, KMS periodicity, and Type I vs `III₁`
  scaling, Wigner `SO(3)`/`ISO(2)` little groups and free-field 3+1D
  spin-statistics obstructions, Schwinger-Keldysh Keldysh-rotation identities,
  Gross-Pitaevskii conservation, and Gelfand-triple Møller wave completeness
  (`Vibe.AlgebraicQFTModularAndWigner`).
- [Generalized Symmetries, On-Shell Double Copy, Knots, and Large-`N` Scaling](note/generalized-symmetries-and-double-copy.md)
  formalizes 1-form `ℤ₃` center symmetry and GKKS even-`N`/odd-`N` mixed `'t Hooft`
  `θ = π` anomalies, group Hopf algebras `ℝ[G]` and non-invertible `ℤ₃`
  Kramers-Wannier duality, 4D spinor-helicity `BCFW`/`BCJ`/`KLT` double copy,
  Penrose twistor incidence, Maxwell `SL(2, ℤ)` duality and `so(3, 1)` `BMS₄`
  boosts, Kauffman-Jones chirality, Bogomolny-Faddeev Skyrmion bounds, `1/N²`
  planar scaling, and 1D anharmonic Borel-Padé resurgence
  (`Vibe.GeneralizedSymmetriesAndDoubleCopy`).
- [QFT and Standard Model Coverage Inventory](note/open/qft-sm-master-coverage-inventory.md)
  audits all `484` textbook items across `20` sections (`44` Derived, `313`
  Constructed, `21` Emergent, `62` Compatible, `34` Unresolved, `10`
  Incompatible, with an exact `34/34` remaining open partition in Section 21)
  directly against active proofs and verifiers.
- [Complete Open Problems and Closure Roadmap](note/open/complete-closure-roadmap.md)
  organizes every engineering, mathematical, non-perturbative, and empirical
  closure wall into five concentric rings.
- [Testable Scientific Predictions and Experimental Program](note/open/testable-predictions-and-experiments.md)
  catalogs `40` concrete, falsifiable predictions and benchtop-to-astrophysical
  experimental protocols across `10` scientific domains.
- [Open Physics Problems Registry](note/data/physics-problems.json) tracks
  every unresolved continuous, non-perturbative, and single-rule unification
  frontier alongside external literature bounds.
- [Experiential Unity Boundary Formalism](note/experiential-unity-boundary.md)
  defines the strong-subadditivity quantum laminarity boundary, Petz recovery
  bounds, and cross-lab human EEG baselines.

## How the Rule Works

[`test/universe.ts`](test/universe.ts) is the standalone, zero-import base
kernel for the unmodified QCA in the trivial-gauge sector, while gauge links
and extended stores live in [`code/rule/`](code/rule/). Every amplitude lives
in the exact localized cyclotomic ring `ℤ[ζ₉][1/6]` represented with `BigInt`
tuples, with zero floating-point numbers and zero pseudo-random number
generators (PRNGs), so every machine reproduces bit-identical trajectories.

### Space

Each block (dock) on the fixed infinite 4D spatial `{3,4,3,4}` honeycomb has
`24` directional ports arranged as `12` opposite-facing axes along the roots
of `D₄`. Every port carries a valenced ternary tone in `{−1, 0, +1}` and a
9-state local role tag, where `0` is the calm neutral mesh. Unlike a flat
cubic grid where boundary area scales slowly as `r³` and grid spacing `a`
distorts circular waves at `O(a²)`, the `D₄` ports cancel directional error
down to `O(a⁴)` and each hop outward at distance `D` reaches at least `18`
times as many blocks, giving reversible processes an open hyperbolic sink for
scratch wake (temporary computation waste).

### One Beat

A single reversible beat applies `8` local layers (`6` distinct unitary gates)
in palindromic order, updating each block strictly from its own ports and
immediate neighbors. Running `applyBeatInverse` applies the exact adjoints
(exact reverse gates) in reverse order and recovers the prior state from the
current state alone with no stored history log.

### Self-Checks

Running `npx tsx test/universe.ts` directly verifies `D₄` rank-4 isotropy,
`{3,4,3,4}` Coxeter shell counts `[1, 24, 456]`, neutral mesh stationarity,
exact `W(F₄)⁺` rotational covariance, `k* = 4` chirality onset, exact `T`,
`CP`, and `CPT` invariance alongside `C` and `P` breaking, exact unit norm,
and exact memoryless reversal.

```ts
// One reversible beat (applied top to bottom):
const BEAT_LAYERS: readonly LayerOp[] = [
  applyOddChiralPhase,     // 1. Scale-4 chiral 4-body phase (Phi_odd)
  applyHalfCoinD,          // 2. First half-coin (Strang split)
  applyOppositeSignBounce, // 3. Opposite-sign bounce (K)
  applyPairLineMixer,      // 4. Pair line mixer (M_pair)
  applyRoleMeet,           // 5. Like-sign role meeting (M_meet)
  applyHalfCoinD,          // 6. Second half-coin
  applyOddChiralPhase,     // 7. Palindromic chiral phase (Phi_odd)
  applyStream,             // 8. Exact hyperbolic stream across docks (S)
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

## Scope and Domain Map

Every claim in this repository is partitioned into three strict tiers so bare
automaton theorems are never conflated with added effective-theory bridges or
unsolved physics problems. Full status across all `41` tracked targets lives
in [`note/master-closure-ledger.md`](note/master-closure-ledger.md).

### Three-Tier Boundary

| Tier | Scope | What Lives Here |
| --- | --- | --- |
| **Tier A** | Bare `{3,4,3,4}` honeycomb and unmodified 8-layer beat `U` with zero added fields | What follows from the raw geometry and bare rule alone: uniqueness of `{3,4,3,4}`, `D₄` spherical 5-design `O(a⁴)` isotropy, exact `ℤ[ζ₉][1/6]` unitarity and `W(F₄)⁺` covariance, `T`, `CP`, and `CPT` invariance with `C` and `P` breaking, `≥ 18^D` cusp shell growth, static ternary `[[24, 1, 8]]₃` and `[[768, 111, 8]]₃` QEC code geometry, and ballistic no-compacton bounds. |
| **Tier B** | Explicitly scoped minimal extensions and effective-theory bridges | What emerges when explicitly declared local rules, gauge links, or continuum bridges are added: reversible Turing universality via added `12`-symbol and `5`-symbol local rules on `{3,4,3,4}`, unconditional 4D `D₄` Osterwalder-Schrader reflection positivity, strong-coupling block Dobrushin mass gaps, `SU(2)` and `SU(3)` lattice universality checks, `Spin(10)/ℤ₆` anomaly cancellation and chiral mirror gapping, discrete Regge gravity and EPRL spin-foam tests, plus TypeScript and Rust real-data cosmology fits and cross-lab EEG baselines backed by Lean algebraic and statistical bounds. Every active Lean bridge module declares `Scope:` and `Does not prove:` lines at the top of the file. |
| **Tier C** | Negative controls, proved obstructions, and open physics frontiers | What is deliberately broken to test the harness or remains unsolved in physics: Lean, TypeScript, and external-oracle mutants (deliberately broken negative controls verified to fail), proved structural no-go walls (including discrete bare-`α` and bare-`U` line-parity obstructions), null Planck PR3 and human EEG baselines, the registered `N = 84` prospective TMS-EEG protocol, and all `11` open fundamental physics frontiers such as fixed-clock Lorentz violation, the continuum Yang-Mills mass gap, and non-perturbative 4D quantum gravity. |

### Eight-Domain Map

| Domain | Verified Coverage and Boundaries | Active Entry Points |
| --- | --- | --- |
| **Spacetime and Geometry** | Tests whether a fixed discrete lattice can stay smooth in every direction and obey relativistic kinematics: proves `{3,4,3,4}` uniqueness, 25-substrate 4D selection, `≥ 18^D` cusp shell growth, `D₄` `O(a⁴)` isotropy, Symanzik-slice Lorentz kinematics, two-loop Lorentzian dispersion protection, annealed 12-frame `W(F₄)` 1-loop isotropy restoration (`3.89 × 10⁻¹²`, separated from open quenched single-realization QCA), and 4D Euclidean `W(F₄)` Dyson-Schwinger isotropy vs the `1.20 × 10¹²×` fixed-clock `O_h × ℤ_t` foliation crisis. | [`Uniqueness4D.lean`](code/proof/Vibe/Uniqueness4D.lean), [`CuspGrowth.lean`](code/proof/Vibe/CuspGrowth.lean), [`HyperbolicSystoleAndSubstrates.lean`](code/proof/Vibe/HyperbolicSystoleAndSubstrates.lean), [`SpectralHomologyAndBoundStates.lean`](code/proof/Vibe/SpectralHomologyAndBoundStates.lean), [`BareSubstrateKinematicsAndIsotropy.lean`](code/proof/Vibe/BareSubstrateKinematicsAndIsotropy.lean), [`LorentzPoincare.lean`](code/proof/Vibe/LorentzPoincare.lean), [`UnquenchedD4LorentzAnd4DToricThermalMemory.lean`](code/proof/Vibe/UnquenchedD4LorentzAnd4DToricThermalMemory.lean), [`FoliationFreeQCAAndRealDataFrontiers.lean`](code/proof/Vibe/FoliationFreeQCAAndRealDataFrontiers.lean) |
| **Quantum Mechanics and QEC** | Tests exact quantum reversibility, handedness, and fault-tolerant ternary quantum computing on the honeycomb: proves exact `ℤ[ζ₉][1/6]` unitarity, `W(F₄)⁺` covariance, `k* = 4` chirality, QCA local-unitary Born additivity boundaries, static `[[24, 1, 8]]₃` and `[[768, 111, 8]]₃` qLDPC codes, closed zero-cusp compact 4D 120-cell qLDPC covers (`M_Davis` `[[720, 176, 6]]₃` and `[[1008, 228, d ∈ [7, 14]]]₃`, `M_RA` `[[5760, 270, d]]₃`), full 80-Pauli `SUM₃` circuit-level dual-sector single-shot decoding (`L = 2, 3, 4` up to `8,192` qutrits), genus-`10` Floquet symplectic involution (`M₃² = I₄₀`, `d_hook ≥ 3`, `29.09×` `R = 6` suppression), `ℤ[ζ₉]` `T₃` universal gates (`7`-`T₃` `CCZ₃`, `4`-`T₃` `RCCX₃`, `[[11, 1, 5]]₃` Golay distillation), 24-port ternary QSVT/QSP, exact `QFT₃`/`QFT₉`, qRAM, 4-MUB QKD + `CGLMP₃` + quantum money + UBQC, native Max-3-Cut QAOA, `C₁(3)` 2-design shadows, and statevector-verified OpenQASM 3.0, QuEra Bloqade, Quantinuum H-Series, and Qiskit compilation. | [`FockBeat.lean`](code/proof/Vibe/FockBeat.lean), [`Chirality.lean`](code/proof/Vibe/Chirality.lean), [`CanonicalUnifiedQCA.lean`](code/proof/Vibe/CanonicalUnifiedQCA.lean), [`CompactHyperbolic4DQLDPC.lean`](code/proof/Vibe/CompactHyperbolic4DQLDPC.lean), [`CircuitLevelQutritSingleShotAndFloquet.lean`](code/proof/Vibe/CircuitLevelQutritSingleShotAndFloquet.lean), [`HyperbolicSingleShotQutritQLDPC.lean`](code/proof/Vibe/HyperbolicSingleShotQutritQLDPC.lean), [`CyclotomicQutritUniversalGatesAndSurgery.lean`](code/proof/Vibe/CyclotomicQutritUniversalGatesAndSurgery.lean), [`HyperbolicQuantumAlgorithmsAndQutritQCD.lean`](code/proof/Vibe/HyperbolicQuantumAlgorithmsAndQutritQCD.lean), [`TernaryQSVTAndHyperbolicQuantumAlgos.lean`](code/proof/Vibe/TernaryQSVTAndHyperbolicQuantumAlgos.lean), [`QuantumAndLatticeCryptography3434.lean`](code/proof/Vibe/QuantumAndLatticeCryptography3434.lean), [`HyperOptimizedTernaryQuantumAlgorithms.lean`](code/proof/Vibe/HyperOptimizedTernaryQuantumAlgorithms.lean), [`hyperbolic-qutrit-compiler.ts`](code/hardware/hyperbolic-qutrit-compiler.ts) |
| **Gauge Theory and Yang-Mills** | Tests force-carrying gauge fields and strong-coupling mass gaps on `D₄`: proves unconditional 4D `D₄` site-mirror and root-mirror Osterwalder-Schrader reflection positivity, certified zero-truncation coupled `B₁₇` Dobrushin ceilings (`SU(2)` `β_D = 0.317` pure outward-rounded interval including `2048`-bin `S³` Cholesky, `SU(3)` `β_D = 0.601` hybrid `f64`-anchored Schur/Peter-Weyl with Rump Cholesky residual `8.41 × 10⁻¹³ < 10⁻⁹` across `718,321` boxes feeding outward-rounded interval Dobrushin assembly, advancing `+0.012` over `B₉` `0.589`), exact `L²(Haar)` Witten-Schrödinger `±(1/4)|∇ dV|²` perturbation bounds with `S¹` `c = 4` counterexample, 73-link 24-cell axial-gauge Balaban coercivity and Peierls polymers, finite-prototype `Δ(27) × 2T` unified `SU(3) × SU(2)` QCA Gauss commutation, and octahedral `GF(3)` gauge calculus while keeping the continuum Yang-Mills mass gap (`SU(2)` `[0.317, 18.563]`, `SU(3)` `[0.601, 49.500]`) open. | [`D4MassGap.lean`](code/proof/Vibe/D4MassGap.lean), [`CertifiedB17YangMillsAndWittenSchrodinger.lean`](code/proof/Vibe/CertifiedB17YangMillsAndWittenSchrodinger.lean), [`D4MultiLinkDobrushinAndBalabanPeierls.lean`](code/proof/Vibe/D4MultiLinkDobrushinAndBalabanPeierls.lean), [`DehnFillingSystoleAndSU3Margin.lean`](code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean), [`CurvedOverlapAndSU3UnifiedQCA.lean`](code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean), [`CanonicalUnifiedQCA.lean`](code/proof/Vibe/CanonicalUnifiedQCA.lean), [`OsterwalderSchraderContinuumMassGap.lean`](code/proof/Vibe/OsterwalderSchraderContinuumMassGap.lean) |
| **Standard Model and Flavor** | Tests how particle charges, three generations, flavor symmetries, and continuum QFT machinery fit the 24-cell: formalizes `Spin(10)/ℤ₆` charge quantization, five-anomaly cancellation, curved `{3,4,3,4}` overlap chiral anomalies, `2T = SL(2, 3)` spinor doubling resolution, quenched `Q₈`/`2T` + isolated `Spin(7)` mirror-wall SMG proxies, Pati-Salam `M_R = M_PS` seesaw locks, discrete `ℤ[2 cos(2π/9)]` Yukawa no-go audits, relativistic scattering positivity, non-Abelian `su(3)` BRST/Slavnov-Taylor identities, Bethe-Salpeter/Callan-Symanzik/trace-anomaly/`'t Hooft` matching, Haag-Kastler/Tomita-Takesaki/Wigner AQFT, generalized symmetries and `BCJ`/`KLT` double copy, and the 20-section `484`-item QFT/SM coverage inventory (`44` Derived, `313` Constructed, `21` Emergent, `62` Compatible, `34` Unresolved, `10` Incompatible) while leaving dynamical non-Abelian chiral gauge theory, continuous Yukawa ratios, and the electroweak scale open. | [`StandardModelCore.lean`](code/proof/Vibe/StandardModelCore.lean), [`RelativisticScatteringAndPositivity.lean`](code/proof/Vibe/RelativisticScatteringAndPositivity.lean), [`NonAbelianBRSTAndSlavnovTaylor.lean`](code/proof/Vibe/NonAbelianBRSTAndSlavnovTaylor.lean), [`BoundStatesOPEAndTraceAnomaly.lean`](code/proof/Vibe/BoundStatesOPEAndTraceAnomaly.lean), [`AlgebraicQFTModularAndWigner.lean`](code/proof/Vibe/AlgebraicQFTModularAndWigner.lean), [`GeneralizedSymmetriesAndDoubleCopy.lean`](code/proof/Vibe/GeneralizedSymmetriesAndDoubleCopy.lean), [`CurvedOverlapAndSU3UnifiedQCA.lean`](code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean), [`LiveNonAbelianChiralSlabSMG.lean`](code/proof/Vibe/LiveNonAbelianChiralSlabSMG.lean), [`CrossSectorLocksAndQCAFoundations.lean`](code/proof/Vibe/CrossSectorLocksAndQCAFoundations.lean), [`ChiralWalkAndCurvedHorizon.lean`](code/proof/Vibe/ChiralWalkAndCurvedHorizon.lean), [`ModularFlavorHiggs.lean`](code/proof/Vibe/ModularFlavorHiggs.lean), [`qft-sm-master-coverage-inventory.md`](note/open/qft-sm-master-coverage-inventory.md) |
| **Gravity and Black Holes** | Tests how discrete geometry recovers curved gravity, dimensionless `ℓ_P / a` scale matching, and black-hole dynamics: proves linearized Einstein-Hilbert spin-2 uniqueness, ghost-free `M_PV > √(16/3)` curved-overlap induced gravity (`Spin(10)` scalar dominance `N₀ = 307`, `N_eff = +104.583` or `ξ < −2.767` restoring `G_ind > 0`, whereas minimal-Higgs `SM` `ξ = 0` never achieves `G_ind > 0`), genuine 3-simplex interior bulk-hinge `Δ₃` `SL(2, ℂ)` EPRL (`4/44` real DOF per simplex disclosed, normalized non-factorizability, live 4D BDFGH `0.9896`), rotating Kerr spin-dependent echo delays (`EXP-09`), algebraic ten-frame linearized tensor Jacobson reconstruction (`G_μν = 8 π G_eff T_μν`, conditional on `B-41` and local modularity), 3D `D₃` spatial Regge deficit floors, 1-star shifted-Laplacian Schur benchmarks, and a 1D phenomenological holonomy-bounce ODE with root-derived three-horizon ordering, while keeping full 4D quantum gravity open. | [`PlebanskiDarkFlux.lean`](code/proof/Vibe/PlebanskiDarkFlux.lean), [`NonlinearGravityGR.lean`](code/proof/Vibe/NonlinearGravityGR.lean), [`PlanckLengthMeshRatio.lean`](code/proof/Vibe/PlanckLengthMeshRatio.lean), [`ObserverPatchReggeEquilibrium.lean`](code/proof/Vibe/ObserverPatchReggeEquilibrium.lean), [`CurvedOverlapAndSU3UnifiedQCA.lean`](code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean), [`CurvedOverlapGravityAndDelta3EPRL.lean`](code/proof/Vibe/CurvedOverlapGravityAndDelta3EPRL.lean), [`MacroGRKerrAndCosmologyFrontiers.lean`](code/proof/Vibe/MacroGRKerrAndCosmologyFrontiers.lean), [`TensorJacobsonAndHyperbolicBath.lean`](code/proof/Vibe/TensorJacobsonAndHyperbolicBath.lean), [`AsymmetricLorentzianEPRLAndBackreactingLTB.lean`](code/proof/Vibe/AsymmetricLorentzianEPRLAndBackreactingLTB.lean) |
| **Cosmology and Baryogenesis** | Tests vacuum-energy decoupling, matter-antimatter asymmetry, and sky observations: proves algebraic unimodular decoupling, 2-flavor Pati-Salam leptogenesis Davidson-Ibarra floors (`18.84×` total-CP / `25.74×` flavored), KK-DM vs `k_* = 20` Bessel locks, live LZ 2024 light-radion IR-brane DM exclusions (`c_rad < 0.124` IR-brane vs `< 0.272` bulk-SM), LISA mHz warped-throat phase-transition SNR, strictly NEC-preserving thawing `w(a) ≥ −1` BOSS/eBOSS growth (`S₈ = 0.8237` / `0.8146`, `η = 1.00`), `ℤ₁₈` ALP cosmic birefringence, nuisance-projected Fisher identifiability, and sphaleron bounds in Lean while disclosing the consistent-Planck-mass `k_Λ = 4 k_EW` mismatch and fitting Planck PR3, DESI DR2, Pantheon+, and LZ 2024 data, recording both viable regions and falsified models. | [`CosmologyRealDataAndBaryogenesis.lean`](code/proof/Vibe/CosmologyRealDataAndBaryogenesis.lean), [`LorentzYMUnimodularCC.lean`](code/proof/Vibe/LorentzYMUnimodularCC.lean), [`FoliationFreeQCAAndRealDataFrontiers.lean`](code/proof/Vibe/FoliationFreeQCAAndRealDataFrontiers.lean), [`MacroGRKerrAndCosmologyFrontiers.lean`](code/proof/Vibe/MacroGRKerrAndCosmologyFrontiers.lean), [`WalkInducedGravityAndHorizonEntropy.lean`](code/proof/Vibe/WalkInducedGravityAndHorizonEntropy.lean), [`CrossSectorLocksAndQCAFoundations.lean`](code/proof/Vibe/CrossSectorLocksAndQCAFoundations.lean), [`PhysicsWallsAndIdentifiability.lean`](code/proof/Vibe/PhysicsWallsAndIdentifiability.lean), [`external-oracle-cross-check.ts`](test/verify/external-oracle-cross-check.ts) |
| **Reversible Computation** | Tests whether reversible signals on `{3,4,3,4}` and `D₄` can build general computers, fast interconnects, post-quantum cryptography, and low-distortion memory: proves 3-counter Minsky universality via added local rules, trackless reversible gate assembly, half-edge port-map Lafont interaction-combinator strong confluence with open-sink pebbling, constructive Conway-Sloane `D₄`/`E₈` lattice quantization with 2D Walsh-Hadamard KV-cache incoherence (`150.35 → −0.186`), injective non-backtracking `Ω(5, 𝔽_p)` expander hashing, live `Z9::mul_mod` Ring-LWE, zero-table hyperbolic routing plus `G₆₄₀_D5` (`7.00` bisection, `62.35` 3D cable) benchmarks, holographic MERA tensor networks, high-girth Bethe belief propagation, `D₄` systolic arrays, logarithmic-diameter `H⁴` hyperbolic associative memory, and the 10-model ranking (`CF-SIMD` `#1` at `71.32`) with all six reusable data structures and `VibeMachine`. | [`CounterUniversality3434.lean`](code/proof/Vibe/Compute/CounterUniversality3434.lean), [`TracklessEmergence.lean`](code/proof/Vibe/TracklessEmergence.lean), [`HyperbolicInteractionNetsAndPebbling.lean`](code/proof/Vibe/HyperbolicInteractionNetsAndPebbling.lean), [`D4LatticeQuantizationAndHyperbolicRouting.lean`](code/proof/Vibe/D4LatticeQuantizationAndHyperbolicRouting.lean), [`LatticeQuantizationAndHyperbolicCrypto.lean`](code/proof/Vibe/LatticeQuantizationAndHyperbolicCrypto.lean), [`HolographicMERAAndBetheSystolicD4.lean`](code/proof/Vibe/HolographicMERAAndBetheSystolicD4.lean), [`HyperbolicDataStructuresAndModelRanking.lean`](code/proof/Vibe/HyperbolicDataStructuresAndModelRanking.lean), [`Associative3434.lean`](code/proof/Vibe/Compute/Associative3434.lean), [`hyperbolic-runtime.ts`](code/compute/hyperbolic-runtime.ts), [`reversible-pulse-sim.html`](view/reversible-pulse-sim.html) |
| **Matter and Mind** | Tests where a localized system draws a physical boundary and acts reversibly without erasing history: proves strong-subadditivity quantum laminarity, overlapping observer-patch partial-trace compatibility and SSA non-gluing obstructions, far-field sulcal dipole cancellation vs near-field stereo-EEG sensitivity (`N = 28` vs `11,711` scalp), live `[[24, 18, 3]]₃` open-sink Key-4 self-maintenance (`20/20` distinct `𝔽₃¹⁸` codewords, `c(20) = 0.9957`), balanced `2 × 2` valence-arousal nuisance projection, Markov-blanket Landauer open-sink export into `≥ 18^D` shells, pre-decoherence unitary valence steering over `ℤ[ζ₉][1/6]`, and Gisin-Polchinski no-signaling agency bounds in Lean, paired with TypeScript and Rust cross-lab EEG baselines while keeping the experience-first postulate and prospective `N = 84` trial explicit. | [`ExperientialUnityBoundary.lean`](code/proof/Vibe/ExperientialUnityBoundary.lean), [`ObserverPatchReggeEquilibrium.lean`](code/proof/Vibe/ObserverPatchReggeEquilibrium.lean), [`FoliationFreeQCAAndRealDataFrontiers.lean`](code/proof/Vibe/FoliationFreeQCAAndRealDataFrontiers.lean), [`CrossSectorLocksAndQCAFoundations.lean`](code/proof/Vibe/CrossSectorLocksAndQCAFoundations.lean), [`PhysicsWallsAndIdentifiability.lean`](code/proof/Vibe/PhysicsWallsAndIdentifiability.lean), [`MultiscaleHierarchies.lean`](code/proof/Vibe/MultiscaleHierarchies.lean), [`FreeWillArchitectures3434.lean`](code/proof/Vibe/FreeWillArchitectures3434.lean), [`experiential-unity-boundary.md`](note/experiential-unity-boundary.md) |

## Proof Rigor and Anti-Cheat Controls

Passing a typechecker only confirms syntactic validity, not that a theorem
matches its title or avoids hollow definitions. After an internal blind
five-seat audit documented in
[`note/lean-proof-rigor-audit.md`](note/lean-proof-rigor-audit.md), `54`
retired legacy modules were decoupled and removed from the active Lean corpus
(preserved in git history under tag `v2.9.0`), weak theorems inside surviving
files were demoted to helpers, and fail-closed structural checks were wired
into every gate.

| Control | Active Guarantee | Verification Entry Point |
| --- | --- | --- |
| **Active Lean `4.35.0` corpus** | `223` active modules on Mathlib `v4.35.0` (`137` Lean module-system), `1,296` audited headline theorems (`2,453` public declarations), `0 sorry`, `0` custom axioms, and `0 native_decide` (unchecked native shortcut). | [`code/proof/Vibe.lean`](code/proof/Vibe.lean), `pnpm check:lean` |
| **Transitive definition freeze** | Hashes `9,523` transitive `def` and `structure` kernel ASTs alongside theorem signatures so modifying an underlying definition fails closed. | [`code/proof/comparator.json`](code/proof/comparator.json) |
| **Epistemic dependency DAG** | Machine-checked `0`-cycle directed acyclic graph (DAG) enforcing strict layer ordering and zero imports from retired modules, plus LaTeX paper theorem-to-Lean backward-DAG checks across all `12` papers. | [`code/proof/assumption-dag.json`](code/proof/assumption-dag.json), `pnpm check:dag`, `pnpm check:paper-dag` |
| **Boundary scope contracts** | Mandatory `Scope:` and `Does not prove:` docstrings enforced across all `110` active boundary modules (`46` effective bridge and `64` frontier boundary). | `pnpm check:lean` |
| **Negative-control mutants** | `10/10` Lean compilation mutants (`LM1..LM10`), `11/11` in-memory TypeScript verification mutants across all `203` registered gated suites, and `6/6` external-oracle mutants verified to fail closed when deliberately broken. | [`task/check-lean-mutants.ts`](task/check-lean-mutants.ts), `pnpm check:verify`, [`external-oracle-cross-check.ts`](test/verify/external-oracle-cross-check.ts) |

### Repository Layout

[`test/registry.csv`](test/registry.csv), [`test/mesh.csv`](test/mesh.csv),
and [`test/catalog.csv`](test/catalog.csv) stay synchronized 1-to-1 as a
cumulative research archive (`1,845` canonical rows with `0` duplicates and
`0` orphans). Retired rules, failed self-keeping runs, negative controls, and
early flat-box explorations stay intact in git alongside the active Tier A, B,
and C verifiers.

- [`test/universe.ts`](test/universe.ts) runs the standalone zero-import
  `BigInt` base QCA kernel in under `0.2 s`.
- [`code/`](code/) holds the Coxeter `{3,4,3,4}` engine, the exact cyclotomic
  verifier [`code/rule/bare-beat.ts`](code/rule/bare-beat.ts), the fast `f64`
  Rust kernel [`code/kernel/`](code/kernel/), the reusable hyperbolic
  programming runtime
  [`code/compute/hyperbolic-runtime.ts`](code/compute/hyperbolic-runtime.ts),
  the OpenQASM 3.0, QuEra Bloqade, Quantinuum H-Series, and Qiskit hardware
  compiler
  [`code/hardware/hyperbolic-qutrit-compiler.ts`](code/hardware/hyperbolic-qutrit-compiler.ts),
  operators, and measurement tools.
- [`code/proof/`](code/proof/) holds the audited Lean `4.35.0` proof suite,
  transitive definition freeze, and assumption DAG.
- [`test/verify/`](test/verify/) holds the deterministic TypeScript
  verification suites backed by zero-dependency Rust physics crates registered
  in [`task/reproduce.sh`](task/reproduce.sh) and the standalone WebGPU pulse
  simulator [`view/reversible-pulse-sim.html`](view/reversible-pulse-sim.html).
- [`test/model-table/`](test/model-table/) holds the fail-closed `227`-model
  computation classification table (`201` `emerges_with_structure`, `26`
  `excluded`, `0` `open`, verified by `pnpm check:model-table`).
- [`test/experiment/`](test/experiment/) holds deterministic registered runs
  reproduced by code (`pnpm rerun E-GRV-0163`, `pnpm rerun E-FND-0190`).
- [`text/`](text/) holds the LaTeX sources and compiled PDFs for the papers,
  and [`note/experimental-methodology.md`](note/experimental-methodology.md)
  with [`note/architecture.md`](note/architecture.md) document the grading
  rubric, controls, and codebase map.

## Inspect or Falsify

Evaluating the whole archive is never required. Any single claim can be tested
in isolation in under a minute by inspecting [`test/universe.ts`](test/universe.ts)
for zero floats or PRNGs, auditing any active file in
[`code/proof/Vibe/`](code/proof/Vibe/) against
[`note/lean-proof-rigor-audit.md`](note/lean-proof-rigor-audit.md), running any
individual command below, or reviewing open falsification targets in
[`note/open-challenges.md`](note/open-challenges.md) and opening an issue on
any circular hypothesis, hidden assumption, or numerical discrepancy.

## External Verification Benchmarks

To ensure numbers and algebraic structures are never graded against internal
assumptions alone, the repository cross-checks its constants, fits, and Lean
definitions against independent public physics datasets, human EEG cohorts,
and third-party formal libraries. Canonical empirical constants live in
[`code/data/physical-constants.ts`](code/data/physical-constants.ts) with
explicit provenance tags (`EXACT`, `CODATA_EVAL`, `PDG_AVERAGE`, `PDG_EVAL`,
`PDG_FIT`, `PDG_LIMIT`, `DERIVED`) and are checked by the fail-closed 6-gate
suite [`test/verify/external-oracle-cross-check.ts`](test/verify/external-oracle-cross-check.ts)
in either standalone embedded mode (zero external downloads, `6/6` mutants) or
strict live-mirror mode (`pnpm check:oracles`, requiring `VIBE_ORACLE_ROOT` or
`--oracle-root`).

### Empirical Physics Datasets

| Dataset | Edition / Source | Verification Scope |
| --- | --- | --- |
| [**NIST CODATA**](https://physics.nist.gov/cuu/Constants/) | 2022 (`allascii.txt`) | Exact SI constants (`c`, `ℏ`, `ℏc`), `α_EM⁻¹(0)`, `G_N`, `M_Pl`, `l_P`, `G_F`, `v_Higgs`, `m_e`, `m_μ`, `m_p`, `m_n`, `r_e`, `a_e`, and `a_μ` (`EXO-1`). |
| [**Particle Data Group (PDG)**](https://pdg.lbl.gov/api) | 2026 (`pdgall-2026.0.sqlite`, `mass_width_2026.txt`) | All 17 Standard Model elementary particles (`m`, `Q = T₃ + Y`, spin `J`, `Γ_W`, `Γ_Z`, `Γ_t`, `m_π0`, photon mass limit), provenance classes, and Koide ratio `Q` (`EXO-2`). |
| [**DESI BAO (Cobaya)**](https://github.com/CobayaSampler/bao_data) | DR1 (`12` pts, 2024) and DR2 (`13` pts, 2025) | Cholesky-checked covariance matrices and `D_V/r_d`, `D_M/r_d`, `D_H/r_d` fits for flat `ΛCDM`, `{3,4,3,4}` Cheeger HDE, and CPL (`EXO-3`). |
| [**Pantheon+ SH0ES**](https://github.com/PantheonPlusSH0ES/DataRelease) | Brout et al. 2022 (`1,701` SNe, 20-bin `STAT+SYS` cov) | Catalog and covariance integrity plus flat-`ΛCDM` `Ω_m = 0.3327 ± 0.0182` and 4-probe joint fits with Planck CMB, DESI DR2, and SH0ES (`EXO-4`). |
| [**Planck 2018 PR3**](https://irsa.ipac.caltech.edu/data/Planck/release_3/) | NASA IRSA PR3 `TT`, `TE`, `EE` and Chen et al. 2019 distance priors | Joint `3×3` Knox `TT+TE+EE` test of `{3,4,3,4}` `ω_log = 2.162338` (`p = 0.850` null baseline, `2.48×` CMB-S4 tightening) plus 4-probe cosmology fits. |
| [**LZ 2024 (HEPData)**](https://www.hepdata.net/record/ins2841863) | HEPData `ins2841863` v2 (`4.2` tonne-yr WS2024 WIMP limit) | Direct spin-independent exclusion checks of KK WIMP, `ℤ₃` SIMP, `ℤ₁₈` axion, and perturbative `U(1)_{B-L}` inelastic dark candidates with Helm Xe-131 form factors. |
| [**PhysioNet Sleep-EDF Expanded**](https://physionet.org/content/sleep-edfx/1.0.0/) | Kemp et al. v1.0.0 (`N = 12` within-subject Wake, REM, N3) | Condition-blind sleep-stage complexity and unity audit (`180` 60 s epochs, exact Bluestein phase-randomized surrogates, Freedman-Lane ANCOVA, and `4/4` nonlinear LZC excess nulls). |
| [**OpenNeuro Human EEG**](https://openneuro.org/datasets/ds005620) | `ds005620` (TMS-EEG), `ds004541` (propofol), `ds002721` (music), `ds003751` (DENS) | Real human TMS-EEG `PCI_st`, cross-lab propofol LZC and `D_eff` replication, peripheral `VEOG`/`HEOG`/`EMG` confound audits, exact tied-rank Wilcoxon tests, and `C`-odd scalp null baselines. |
| **Empirical PCI and Valence Studies** | Casali 2013, Sarasso 2015, Casarotto 2016, DEAP 2012, DREAMER 2018 | Published cohort benchmarks (`PCI* = 0.31`, 10-cohort AUC, permutation controls, within-subject `N = 84` power) in [`note/registered-report-valence-pci.md`](note/registered-report-valence-pci.md). |

### Formal Verification Libraries

| Library | Repository | Cross-Check Scope |
| --- | --- | --- |
| [**Mathlib4**](https://github.com/leanprover-community/mathlib4) | `v4.35.0` (direct kernel dependency) | Full Lean `4.35.0` compilation with standard axioms only, native `D₄` `RootPairing`/`IsRootSystem`, `Polynomial.cyclotomic 3/9`, `SL(2, ZMod 3)`, `O⁺(4,1; ℤ[√2])`, and Sylvester `Matrix.PosDef`. |
| [**Physlib**](https://github.com/leanprover-community/physlib) | `leanprover-community/physlib` | Structural match on 16-Weyl hypercharges and anomaly polynomials, `ℤ₆` quotient exponents, `Spin(10)` signs, CKM Jarlskog quartet, all `6` Lorentz generators, and FLRW `3 M_Pl² H²` (`EXO-5`). |
| [**physicslib4**](https://github.com/physicslib/physicslib4) | `physicslib/physicslib4` | Minkowski signature `(−,+,+,+)` alignment and relativistic spacetime conventions (`EXO-5`). |
| [**QICLean**](https://github.com/LionSR/QICLean) | `LionSR/QICLean` | Quantum channel, instrument, and Bell-inequality formalism consistency (`EXO-5`). |
| [**Lean-QuantumInfo**](https://github.com/Timeroot/Lean-QuantumInfo) | `Timeroot/Lean-QuantumInfo` | Finite-dimensional density matrices, partial trace, and POVM measurement semantics. |
| [**CSLib**](https://github.com/leanprover/cslib) | `leanprover/cslib` | Circuit and abstract-machine simulation contracts compared with reversible CA lumpability contracts (`EXO-5`). |

## Running Experiments and Dev Workflow

```sh
# Base bare-rule kernel (< 0.2 s, without pnpm install)
npx tsx test/universe.ts

# Fast typecheck, base kernel, and library conformance checks (< 10 s)
pnpm test

# Full archival experiment suite (multi-minute)
pnpm test:archive
pnpm test:full

# Rerun any single registered experiment by code or inspect recorded metrics
pnpm rerun E-GRV-0163
pnpm result E-FND-0188

# Run any standalone verification script (zero imports)
npx tsx test/verify/combes-thomas-d4-mass-gap.ts
npx tsx test/verify/horizon-one-hop.ts

# Run all gated verification suites + 11/11 in-memory mutant controls
pnpm check:verify

# Run external-oracle cross-check + 6/6 oracle mutants
npx tsx test/verify/external-oracle-cross-check.ts  # standalone embedded mode (zero external downloads)
pnpm check:oracles                                  # strict live-mirror mode (requires VIBE_ORACLE_ROOT or --oracle-root)

# Verify the Lean 4.35.0 proof suite, transitive freeze, DAG, paper backward DAG, and Lean compilation mutants
pnpm check:lean
pnpm check:lean -- --no-build   # structural + boundary scope + BigInt audit without Lean installed (skips assumption DAG freeze, run pnpm check:dag separately)
pnpm check:dag                  # verify code/proof/assumption-dag.json (0 cycles, retired modules isolated)
pnpm check:paper-dag            # verify LaTeX theorem/equation acyclicity and Lean citations across all 12 papers (0018..0029)
pnpm check:lean-mutants         # 10/10 Lean negative-control mutants (LM1..LM10)

# Catalog, model table, build, and formatting
pnpm check:labels
pnpm check:constants
pnpm check:coverage
pnpm check:model-table
pnpm make
pnpm lint
pnpm format
```

Typical development loop:

1. Edit rules, geometry, or measurement helpers in [`code/`](code/) or update
   a deterministic experiment in [`test/experiment/`](test/experiment/).
2. Run `pnpm rerun <CODE>` to verify gates and negative controls, and run
   `pnpm test` to confirm `tsc --noEmit` and base tests pass.
3. For formal proofs in [`code/proof/`](code/proof/), run `pnpm check:lean` to
   verify `lake build` (`0` warnings), `#print axioms`, the `comparator.json`
   freeze, and `assumption-dag.json`, and run `pnpm check:verify` for the gated
   verification suites.
4. Rebuild any manuscript PDF under [`text/`](text/) with `make` inside its
   directory when figures or tables change.

## Reproducing in Docker

[`Dockerfile`](Dockerfile) builds a self-contained `ubuntu:24.04` image for
`linux/amd64` and `linux/arm64` with Node.js 24, `pnpm`, Rust stable, Lean
`4.35.0`, and cached Mathlib4 `.olean` files. Every mode runs through
[`task/reproduce.sh`](task/reproduce.sh).

```sh
docker build -t vibe-reproduce .
docker run --rm vibe-reproduce --mode=full
```

| Mode | What Runs |
| --- | --- |
| `--mode=quick` (default) | Checks toolchains, runs `check:layers`, `check:verify --group=base` (with all `11` mutants), and the Lean `4.35.0` static and `BigInt` audit (`0 sorry`, `0` custom axioms, `0 native_decide`). |
| `--mode=lean` | Runs `pnpm run check:lean` (`lake build`, `#print axioms`, `comparator.json` freeze, and exact `BigInt` certificates). |
| `--mode=verify` | Runs `pnpm run check:verify` across all gated TypeScript suites and `11/11` in-memory mutant controls. |
| `--mode=rust` | Builds, unit-tests, and runs release smoke checks on the zero-dependency Rust physics crates (pass `--crate=<name>` to run one crate). |
| `--mode=full` | Runs `check:layers`, `check:model-table`, `test/universe.ts`, `check:lean`, `check:verify`, and all Rust crates end-to-end. |

To write summary JSON and Rust smoke outputs to `out/reproduce/`, run
`docker compose run --rm reproduce --mode=full` via
[`docker-compose.yml`](docker-compose.yml), or open the repository in a
Devcontainer using [`.devcontainer/devcontainer.json`](.devcontainer/devcontainer.json).

## License

MIT. Open for science: use, modify, and build on it freely, with attribution.
See [LICENSE](LICENSE). Written results and figures are shared under CC-BY-4.0
(attribution).

## ClueSurf

Made by [ClueSurf](https://clue.surf) · Interactive explorer at
[clue.surf/vibe](https://clue.surf/vibe).
