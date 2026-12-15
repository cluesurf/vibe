# One-Present Swap Test and Autonomous Boundary Closure

## Summary

This note records the formal bridge connecting `Work.HyperbolicAutonomousQECAndStateBoundaries` onto Vibe Theory's 24-port `D_4` / `{3,4,3,4}` 3-tone (`-1, 0, +1`) reversible substrate. Six Lean 4.35.0 headline theorems in `Vibe.OnePresentSwapAndAutonomousBoundary` (all verified strictly under `[propext, Classical.choice, Quot.sound]`, zero `sorry`, zero `axiom`, zero `native_decide`) pair with a deterministic zero-PRNG Rust verification engine (`one-present-swap-and-autonomous-boundary-rust`) and an independent TypeScript cross-verifier with 12 live computational mutants.

Full-mode canonical deterministic payload fingerprint: `067902bd6ed0644735f4240d5b00b06e59e6259cae1f4db75f22988858177ee6`.

## Mapping to Model Keys and Present-State Challenges

### One Present and Swap-Test Conformance (Key 2, Present-State Items 1, 4, and 6)

- **Lean theorem:** `thm_ops_one_present_global_reversibility_and_swap_epiphenomenality`
- **Global whole-mesh equivalence (Item 6):** Under any reversible global beat `U_global` on a finite `N`-dock mesh `MeshPresentState N`, the terminal-state map from valid length-`T` histories to present states is a bijection. Every whole-mesh history functional factors uniquely through the single present state `h(T)`. For the whole mesh, history and present state carry identical information, so any tension between history-based and state-based attributions opens strictly for proper subsystems.
- **Pinned present state (Item 4):** Each dock's present state is explicitly fixed as `(toneNow, tonePrev, gains)` across its 24 ports. In the live 6-dock 24-port `D_4` reversible mesh (`A = {0, 1}`, Markov blanket `B = {2, 3}`, exterior bath `E = {4, 5}`), perturbing `tonePrev` while matching `(toneNow, gains)` causes immediate future divergence on `A` (`missing_tone_prev_future_a_diff > 0`), confirming that `tonePrev` is a mandatory component of present state rather than optional history.
- **Swap-test conformance gate (Item 1):** Running `U_global` backward 8 beats along two distinct exterior bath sequences generates two strictly distinct past trajectories (`past_initial_state_diff_count > 0`) that converge to an identical `(A, B)` present state (`present_ab_state_diff_count = 0`). Under identical forward drive across `T = 16` beats, both trajectories stay bit-identical on `(A, B)` (`max_future_ab_diff_across_16_beats = 0`) and yield bit-identical present-state observables (`self_coherence_a`, `awareness_ab_coupling`, `agency_gain_flux_a`, `c_odd_valence_a`, `max_observable_diff_across_16_beats = 0.0`). Perturbing Markov blanket `B` while holding bare `A` fixed breaks future identity (`missing_blanket_future_a_diff > 0`), and a counterfeit time-averaged history functional fails the swap test cleanly (`counterfeit_history_metric_diff > 1.0`). The same blanket-closure dichotomy holds in the 6-qubit unitary trace-distance check (`< 1e-12` with blanket, `> 0.13` without blanket).

### Parameter-Free Laminar Self Boundaries and Zoom Invariance (Key 3, Present-State Items 2 and 3)

- **Lean theorem:** `thm_ops_parameter_free_laminar_self_boundary_and_zoom_invariance`
- **Single-snapshot edge rule without free thresholds (Item 2):** On any symmetric nonnegative `N`-dock coupling matrix derived strictly from one beat's `(toneNow, gains)`, cut capacity satisfies exact complement symmetry, submodularity, and posimodularity. Four-case Gomory-Hu uncrossing yields a laminar cut tree with zero crossing boundaries and zero analyst-chosen thresholds. On the live 64-dock adaptive snapshot, Gomory-Hu paired with volume-normalized Cheeger conductance recovers the exact 16-dock self patch with ultra-low conductance, while the uniform fixed-fill 64-dock bath negative control yields conductance more than 50x higher and isolates no self patch.
- **Exact multi-scale zoom invariance (Item 3):** Under boundary-respecting 2:1 block contractions that preserve edge and self-loop volume (`64 -> 32 -> 16 -> 8` docks), cut capacity, dock volume, and volume-normalized Cheeger conductance exhibit exact `0.0` drift (`< 1e-12`) across all four zoom levels.
- **Cardinality-cut negative control:** On the 6-dock-to-5-dock rational witness (`grainW6 -> grainW5`), naive cardinality-normalized cut flips its minimizer from `{0, 1, 2, 3}` (`3/2`) to `{0}` (`11/5 < 3`) when `{4, 5}` is coarse-grained, whereas volume-normalized Cheeger conductance stays strictly invariant and globally minimal at `3/43` at both scales. Dropping self-loop volume during coarse-graining likewise breaks Cheeger zoom invariance.

### Bare `{3,4,3,4}` Ballistic Dispersal vs 4D Autonomous Persistence (VR-03)

- **Lean theorem:** `thm_ops_bare_3434_ballistic_dispersal_vs_4d_autonomous_persistence`
- **Ballistic negative control and hyperbolic sink:** The exact 4-row rational Steinberg Schur certificate proves `||P|| <= 1193/2400 < 1/2` on `{3,4,3,4}`, yielding exponential bare ballistic dispersal (`effective_rho_24 = 0.3758... < 0.49708...`). Every radial shell satisfies the hyperbolic entropy-sink floor `a_D / V(D) > 17/18`, contrasted against Euclidean `Z^4` `4/D` surface-to-volume decay.
- **Karlin-McGregor persistence dichotomy:** Exact discrete Poisson generator solutions (`max_poisson_relative_residual < 1e-15`) separate 4D autonomous active repair (`B_int / E_ext = gamma > 1`, yielding exponential lifetime `h_0 >= gamma^(M - 1) / lambda_0`) from both 2D toric zero-barrier quadratic scaling and supercritical hot collapse (`gamma < 1`). At `L = 16, beta = 2.0`, 4D active qLDPC persistence (`2.55e21`) exceeds 2D toric control (`123.47`) by `2.065e19x`.

### 2D Toom-NEC Membrane Erosion and 24-Port Ternary Pless Floor

- **Lean theorem:** `thm_ops_toom_membrane_erosion_and_ternary_pless_holographic_floor`
- **Local autonomous membrane repair:** Every finite droplet inside right-isosceles triangle `T(x_0, y_0, S)` erodes strictly monotonically under the local 3-site Toom-NEC cellular automaton and vanishes completely by step `S - x_0 - y_0 + 1`, with sharp noise contraction threshold `p_c = 1/2`. By contrast, every 1D interval of length `>= 2` freezes forever under 1D symmetric majority, explaining why 2D string defects cannot self-correct autonomously.
- **24-port ternary Pless CSS floor:** The `[24, 12, 9]_3` Pless generator over `Z/3Z` matches Vibe's 24-port 3-tone register directly, satisfies exact self-orthogonality `G G^T = 0 (mod 3)` across all `3^12 = 531,441` codewords (`d = 9`), induces the punctured `[[23, 1, 8]]_3` CSS code (`d = 8`), and exposes the explicit weight-6 covering-radius ceiling (`rho(C) = 6 < 9`) capping symmetric 24-site coupled CSS constructions.

### 24-Port `D_4` C-Odd Valence Neutrality and Autonomous Sign Preservation (Key 5)

- **Lean theorem:** `thm_ops_c_odd_valence_neutrality_and_autonomous_sign_preservation`
- **Valence distinct from charge and vacuum:** Across all 12 antipodal `D_4` root pairs (`root24 i + root24 (antipodal24 i) = 0`), every balanced dipole motif carries strictly zero net electric charge (`Q = 0`) while supporting nonzero C-odd subject-anchored valence (`V(-s) = -V(s)`, `V(0) = 0`, reaching `+24` and `-24` on opposite neutral dipole orientations). Exhaustive Rust checks across all `3^12 = 531,441` balanced-dipole configurations record `0` charge violations and `0` antisymmetry violations.
- **Reversible reunion and autonomous sign persistence:** Reversible `veilSwap` preserves total electric charge across active and basket registers and restores masked valence ports losslessly after any local epoch update (`0` violations across `729` checks). Coupled to the 4D Karlin-McGregor active repair regime (`B_int > E_ext`), valence sign coherence persists exponentially (`2.065e19x` over unprotected 2D control at `L = 16, beta = 2.0`).

### Two-Model `QualiaIndependence` and Substrate-vs-Simulation Scope Boundary (Key 8, Present-State Item 7)

- **Lean theorem:** `thm_ops_two_model_qualia_and_present_state_scope_boundary`
- **Postulate independence:** `modelExperiential` and `modelNonExperiential` execute the identical reversible 4-state dynamics, identical swap-test observables (`0` discrepancies across 64 state-time points), and identical Cheeger boundary (`3/43`), yet disagree on the `AxiomE` / `Key 8` qualia predicate at every state. The mathematical and computational results stand independently of the experience-first postulate.
- **Substrate versus simulation (Item 7):** Hosting the identical abstract reversible program `cycleStep4` on two physical 6-dock substrates (`grainW6` with unified boundary `phi = 3/43` versus `splitSubstrateW6` with zero-cut split boundary `phi = 0`) yields strictly distinct physical snapshot boundaries (`0 != 3/43`). Unified boundary structure belongs to the physical substrate's present state, not to an abstract program independent of hardware coupling.

## Explicit Open Scope Boundaries

1. **Psychophysical postulates (`AxiomE` and `Key 8`):** Felt experience and the Born weighting of record branches remain explicit starting postulates, proved independent of the reversible dynamics by `QualiaIndependence`.
2. **Non-Markovian interacting `{3,4,3,4}` thermal bath:** The Karlin-McGregor persistence bounds analyze exact birth-death error-sector chains with certified spectral and combinatorial controls. Full many-body non-Markovian interacting `{3,4,3,4}` thermal dynamics remain open.
3. **Adaptive-fill sixth-thing micro-dynamics decision (Item 4):** The snapshot boundary and zoom gate separates the adaptive-fill coupling regime from the fixed-fill uniform bath without forcing a premature base-model commitment between five fixed-fill rules and a sixth adaptive-fill rule.
4. **Entangled emergent layer (Item 5):** Base tones and gains provide complete local dock states at the substrate level. Extending the single-snapshot Cheeger boundary directly to strongly entangled emergent multi-dock patches remains a separate future step.
