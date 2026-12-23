# Dynamical Entanglement and Hyperbolic Spatial Chords

This note separates and verifies three distinct calculations relevant to quantum nonlocality and discrete hyperbolic geometry on the 4D hyperbolic honeycomb $`\{3,4,3,4\}`$, its flat 3D $`\{4,3,4\}`$ horosphere slice, and the flat 4D $`D_4`$ Euclidean lattice ($`\{3,3,4,3\}`$):

1. **Flat-lattice dynamical Bell transport (Tier B $`U_*`$ vs. Tier A bare $`U`$):** Live unitary 1-hop $`c = 1`$ QCA transport of qubit and qutrit entangled pairs on flat 3D $`\{4,3,4\}`$ and flat 4D $`D_4`$ lattices. Unmodified 0-link bare $`U`$ fails Bell bounds through isotropic dilution ($`\eta = 1/12`$ and $`1/24`$), whereas a link-bearing confining waveguide channel ($`U_*`$) clears $`\mathrm{CHSH} > 2`$, Eberhard $`J > 0`$, and $`CGLMP_3 > 2`$ strictly inside its 1-hop causal light cone.
2. **Static $`O^+(4,1; \mathbb{Z})`$ hyperbolic spatial chords (Tier A):** Exact integer hyperboloid coordinate geometry proving that parabolic steps of linear length $`R = 2k`$ along a flat 3D $`\{4,3,4\}`$ horosphere inside $`\{3,4,3,4\}`$ are joined by ambient spatial hyperbolic chords of length $`d_H(R) = 2 arsinh(2k) = O(\log R)`$. This is a static Riemannian spatial metric identity on a constant-time slice ($`\mathbb{H}^4`$), not a dynamical bulk signaling channel and not a Lorentzian gravitational wormhole.
3. **Exact $`\mathbb{Z}[\zeta_9][1/6]`$ algebraic quantum-information protocols (Tier A):** Spaceless finite-dimensional identities for universal partial-trace no-signaling (the standard kinematical tensor-product identity formalized over arbitrary commutative star-rings), 9-outcome qutrit teleportation, superdense coding, 81-dimensional 4-qutrit entanglement swapping with unitary delayed-choice order commutation ($`\rho_{AB} = I_9 / 9`$ unconditionally until conditioned on the middle station's classical record), `AME(4, 3)` maximal bipartite entanglement, and CKW 3-qubit tangle monogamy.

All three calculations are verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/dynamical-entanglement-and-er-epr.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/dynamical-entanglement-er-epr-rust/`
- Standalone zero-CDN browser playground: `view/entanglement-er-epr-playground.html`
- Constructive Lean 4 proof module: `code/proof/Vibe/DynamicalEntanglementAndEREPR.lean`
- Fail-closed mutated verification suite: `test/verify/dynamical-entanglement-and-er-epr.ts`

## Epistemic Scope Boundaries

The analysis separates three epistemic tiers without blending them.

1. **Tier A (Unmodified Bare $`U`$, Static Geometry, and Exact Algebraic Identities):** Every exact $`\mathbb{Z}[\zeta_9][1/6]`$ finite-dimensional identity (partial-trace no-signaling, qutrit Bell orthonormality, 9-outcome teleportation with exact $`I_3 / 3`$ failure when classical feed-forward is omitted, 9/9 superdense coding, 81-dimensional entanglement swapping and unitary delayed-choice order commutation, `AME(4, 3)` balanced bipartitions, universal CKW 3-qubit tangle monogamy) and the static $`O^+(4,1; \mathbb{Z})`$ horosphere parabolic orbit identity bridged to $`\{3,4,3,4\}`$ cusp shell growth ($`N_D \ge 18^D`$) hold unconditionally. Equally, unmodified 0-link bare $`U`$ still obeys the isotropic dilution wall ($`\eta = 1/12`$ yields $`\mathrm{CHSH} = 1.7002 < 2`$, $`\eta = 1/24`$ yields $`\mathrm{CHSH} = 1.8417 < 2`$, and Eberhard $`J < 0`$ for all $`r > 0`$).
2. **Tier B (Link-Bearing Confining Waveguide Channel $`U_*`$):** Overcoming the 3D/4D $`1/12`$ and $`1/24`$ bare-$`U`$ dilution wall uses a link-bearing confining flux-tube channel ($`U_*`$) on the flat 3D $`\{4,3,4\}`$ cubic lattice (6 ports per site) and flat 4D $`D_4`$ lattice (24 ports per site), paired with native local `(X, Y, Z)` SU(2) and $`3\times3`$ $`CGLMP_3`$ Fourier-phase role-mixing analyzer gates at the detector stations. This closes the detector-basis rotation caveat of `note/canonical-unified-qca.md` inside $`U_*`$, while remaining an explicit flat-lattice link-bearing channel rather than adopted 0-link bare-$`U`$ base dynamics or dynamical 4D hyperbolic bulk transport.
3. **Tier C (Open Continuum and Gravitational Boundaries):** Full dynamical flux-tube formation from non-Abelian $`\mathrm{SU}(3)`$ confinement at continuum scaling ($`\beta \to \infty`$), Lorentzian bulk causal structure with gravitational redshift ($`g_{tt} \propto -1/z^2`$) and Gao-Wald / ANEC horizon causality, dynamical backreacting entanglement-wedge reconstruction and gravitational $`ER = EPR`$ wormhole dynamics, and continuous-time Lorentzian QFT entanglement entropy remain open. In particular, on a static hyperbolic tiling with a uniform global clock and no gravitational redshift, dynamical bulk propagation along $`O(\log R)`$ spatial chords would violate 3D slice causality. Accordingly, this note models dynamical transport strictly on flat 3D/4D slices and treats the $`\{3,4,3,4\}`$ hyperbolic chord calculation strictly as static constant-time geometry.

## Three-Regime 3D and 4D Dynamical Bell Transport

An entangled pair (qubit Bell $`|\Phi^+\rangle`$, Eberhard tilted $`|\psi_r\rangle`$ at $`r = 0.25`$, maximally entangled qutrit $`|\Phi_3^+\rangle`$, or $`CGLMP_3`$-optimal tilted qutrit $`|\psi_\gamma\rangle`$ with $`\gamma = (\sqrt{11} - \sqrt{3}) / 2 \approx 0.7923`$) is created locally at the origin and evolved strictly unitarily by 1-hop local QCA beats on both a $`15 \times 5 \times 5`$ 3D $`\{4,3,4\}`$ lattice (375 sites, 6 ports/site, $`2R = 10`$ hops separation) and a radius-4 4D $`D_4`$ lattice (1,681 sites, 24 ports/site, $`2R = 8`$ hops separation). Spin branches carry nonzero transverse leakage detuning ($`\theta_{\mathrm{leak}} = 0.055 + s \times 0.018`$ rad) and spin-link phase dispersion (0.012 rad/hop), so arrival efficiency $`\eta`$, exact spatial-window joint arrival weights ($`p_{\mathrm{both}}, p_{\mathrm{onlyA}}, p_{\mathrm{onlyB}}, p_{\mathrm{none}}`$ without assuming $`p_{\mathrm{both}} \approx \eta_A \eta_B`$), and visibility `V_dyn` are measured directly from the evolved wavefunctions inside spacelike-separated detector windows $`W_A`$ and $`W_B`$.

Exhaustive deterministic enumeration confirms the exact classical local hidden variable ceiling $`\le 2`$ across all 16 CHSH strategies and all 81 qutrit $`CGLMP_3`$ strategies, while the closed-form Eberhard POVM functional agrees with exact $`4 \times 4`$ quantum POVM evaluation to $`< 10^{-12}`$ across both guided regimes and the near-threshold tilted window $`r = 0.1, \eta = 0.70, V = 1`$ ($`J = +0.000176 > 0`$, `thm_deer_chsh_lhv_bound_vs_tsirelson_and_dilution_wall`).

| Lattice and Regime | Arrival $`\eta`$ | Dynamic $`V`$ | $`\mathrm{CHSH} S_{\mathrm{ZX}}`$ | $`\mathrm{CHSH} S_{\mathrm{XY}}`$ | Eberhard $`J`$ | $`CGLMP_3`$ Max | $`CGLMP_3`$ Tilt | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bare $`U`$ 12-line isotropic ($`\eta = 1/12`$) | 0.0833 | 1.0000 | 1.7002 | 1.7002 | $`-0.01071`$ | 1.7005 | 1.7008 | Fail (dilution wall) |
| Bare $`U`$ 24-port isotropic ($`\eta = 1/24`$) | 0.0417 | 1.0000 | 1.8417 | 1.8417 | $`-0.00569`$ | 1.8418 | 1.8419 | Fail (dilution wall) |
| 3D $`\{4,3,4\}`$ unguided Grover walk ($`2R = 10`$) | 0.0065 | 1.0000 | 1.9742 | 1.9742 | $`-0.00093`$ | 1.9742 | 1.9742 | Fail (unguided) |
| 3D $`\{4,3,4\}`$ guided flux tube ($`2R = 10`$, Tier B) | 0.9793 | 0.9928 | 2.6854 | 2.6940 | $`+0.04325`$ | 2.7246 | 2.7674 | Pass (all Bell gates) |
| 3D $`\{4,3,4\}`$ dephased control ($`V = 0.25`$) | 0.9793 | 0.2482 | 1.6755 | 0.6742 | $`-0.03852`$ | 0.6818 | 0.6925 | Fail (dephased) |
| 4D $`D_4`$ unguided 24-port Grover walk ($`2R = 8`$) | 0.0247 | 1.0000 | 1.9041 | 1.9041 | $`-0.00346`$ | 1.9041 | 1.9041 | Fail (unguided) |
| 4D $`D_4`$ guided flux tube ($`2R = 8`$, Tier B) | 0.9834 | 0.9954 | 2.7148 | 2.7234 | $`+0.04472`$ | 2.7592 | 2.8017 | Pass (all Bell gates) |
| 4D $`D_4`$ dephased control ($`V = 0.25`$) | 0.9834 | 0.2488 | 1.6937 | 0.6813 | $`-0.03795`$ | 0.6902 | 0.7008 | Fail (dephased) |

Across every 3D and 4D run, global unitarity holds to $`< 1.8 \times 10^{-14}`$, local analyzer unitarity holds to $`8.65 \times 10^{-16}`$, and amplitude outside the 1-hop $`c = 1`$ causal light cone is identically 0.0.

## Static Hyperbolic Spatial Chords on $`\{3,4,3,4\}`$

On the flat 3D $`\{4,3,4\}`$ horosphere anchored at the ideal cusp $`v = (1, 0, 0, 0, 1)`$, the parabolic translation $`T = F_0 \circ F_1`$ built from the two cusp-fixing mirrors $`n_0 = (1, 1, 0, 0, 1)`$ and $`n_1 = (1, -1, 0, 0, 1)`$ advances linearly by $`R = 2k`$ horosphere mirrors. Exact induction in $`O^+(4,1; \mathbb{Z})`$ (`thm_deer_hyperbolic_bulk_chord_log_vs_husk_linear`) proves for every $`k \in \mathbb{N}`$:

```text
T^k c_0 = (8 k^2, 4 k, 0, 0, 8 k^2 + 1),   B(T^k c_0, T^k c_0) = −1,   −B(T^k c_0, c_0) = 8 k^2 + 1
```

Because adjacent 24-cells in $`\{3,4,3,4\}`$ satisfy $`-B(F_a c_0, c_0) = 3`$ ($`d_{\mathrm{cell}} = arccosh(3) \approx 1.7627`$), the ambient spatial hyperbolic geodesic chord length grows only logarithmically as $`d_H(R) = arccosh(8 k^2 + 1) = 2 arsinh(2k) = O(\log R)`$, while $`\{3,4,3,4\}`$ cusp shells expand exponentially ($`N_D \ge 18^D`$, exact sequence `1, 18, 330, 6034, 110298, ...`). The table below records static Riemannian spatial distances on a constant-time hyperbolic slice rather than dynamical signal-transit times.

| Parabolic Step $`k`$ | Horosphere Mirrors $`R = 2k`$ | Exact $`-B(T^k c_0, c_0)`$ | Exact Spatial Chord $`d_H`$ | Min Spatial Hops ($`\lceil d_H / d_{\mathrm{cell}}\rceil`$) | Ratio $`R / d_H`$ |
| --- | --- | --- | --- | --- | --- |
| 1 | 2 | 9 | 2.8873 | 2 | $`0.693\times`$ |
| 4 | 8 | 129 | 5.5529 | 4 | $`1.441\times`$ |
| 16 | 32 | 2,049 | 8.3183 | 5 | $`3.847\times`$ |
| 64 | 128 | 32,769 | 11.0904 | 7 | $`11.542\times`$ |
| 128 | 256 | 131,073 | 12.4767 | 8 | $`20.518\times`$ |
| 256 | 512 | 524,289 | 13.8629 | 8 | $`36.933\times`$ |

## Exact Algebraic Entanglement Swapping and Delayed Choice

Separately from the static geometry above, exact 4-qutrit entanglement swapping is verified directly inside the 81-dimensional finite-dimensional Hilbert space over $`\mathbb{Z}[\zeta_9][1/6]`$. Two independent pairs `(A, C)` and `(D, B)` start in the exact state $`|\Psi_{0,0}\rangle_{AC} \otimes |\Psi_{0,0}\rangle_{DB}`$ where $`\alpha = i / \sqrt{3} = (1 + 2 \omega) / 3 \in \mathbb{Z}[\zeta_9][1/6]`$ and $`|\Psi_{m,n}\rangle = \alpha \sum_j \omega^{n j} |j, j + m mod 3\rangle`$:

1. **Unconditional Separability:** Tracing out junction `(C, D)` yields $`\rho_{AB} = I_9 / 9`$ identically ($`I(A:B) = 0`$, $`CGLMP_3 = 0`$), confirming zero superluminal correlation prior to classical communication.
2. **Exact 9-Branch Conditional Swapping:** Projecting `(C, D)` onto any of the 9 qutrit Bell states $`\langle\Psi_{m,n}|_{CD}`$ yields $`(1/3) |\Psi_{m, -n mod 3}\rangle_{AB}`$ with exact 0 integer error (`thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap`). Applying Bob's local Pauli-Weyl correction $`Z_3^n X_3^{-m}`$ after receiving the classical `(m, n)` record restores canonical $`|\Psi_{0,0}\rangle_{AB}`$, violating $`CGLMP_3 = (12 + 8\sqrt{3}) / 9 \approx 2.8729 > 2`$ and qubit-subspace $`\mathrm{CHSH} = 2\sqrt{2} \approx 2.8284 > 2`$.
3. **Unitary Delayed-Choice Order Commutation:** Inside the exact 81-dimensional unitary space (with zero collapse postulate), executing local `(A, B)` analyzer unitaries before `(C, D)` Bell disentangling produces the exact same amplitudes (0 diffs in $`\mathbb{Z}[\zeta_9][1/6]`$) and joint probabilities ($`\max diff = 1.39 \times 10^{-17}`$ in `f64`) as executing `(C, D)` first. Alice and Bob's marginal distribution $`P(a, b)`$ changes by $`< 2.8 \times 10^{-17}`$ whether or not Victor swaps, ruling out retro-causality.

## Exact Cyclotomic Qutrit Protocols and Multipartite Monogamy

All qutrit communication, multipartite entanglement, and no-signaling invariants are verified identically in `BigInt` TypeScript, `i128` Rust ($`7.08\,\mathrm{ms}`$ full runtime), and Lean `4.35.0`:

| Protocol or Invariant | Exact Algebraic / Measured Verification | Lean Theorem |
| --- | --- | --- |
| Qutrit Teleportation (9/9 outcomes) | $`3 \cdot (Z_3^n X_3^{-m}) \vert \phi_{m,n}\rangle = \vert \psi\rangle`$ (0 integer error), $`p_{m,n} = 1/9`$ | `thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap` |
| Uncorrected Teleportation Control | $`\sum_{m,n} \vert \phi_{m,n}\rangle\langle\phi_{m,n}\vert = I_3 / 3`$ identically (zero FTL state transfer) | `thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap` |
| Qutrit Superdense Coding (9/9 pairs) | Exact $`9\times9`$ $`U_{\mathrm{Bell}} \in \mathbb{Z}[\zeta_9][1/6]`$, 9/9 exact orthogonal decoding from 1 qutrit | Verified in TS, Rust, and mutated suite |
| 4-Qutrit `AME(4, 3)` State | $`(1/3) \sum_{i,j} \vert i, j, i+j, i+2j\rangle`$: exact unit norm and $`I_9 / 9`$ ($`2 log_2 3 = 3.1699`$ bits) on all 3/3 balanced 2-vs-2 cuts | `thm_deer_ame43_maximal_bipartite_entanglement_and_monogamy` |
| CKW 3-Qubit Tangle Monogamy | Derived directly from the 5-parameter real Acin canonical pure state via $`2\times2`$ $`4 \det(\rho_A)`$, explicit $`4\times4`$ Wootters matrix $`M = \rho (\sigma_y \otimes \sigma_y) \rho (\sigma_y \otimes \sigma_y)`$, and Cayley hyperdeterminant $`\tau_3`$ (`GHZ`, $`W`$, 181-point sweep $`\min slack = 0`$) | `thm_deer_ame43_maximal_bipartite_entanglement_and_monogamy` |
| Partial-Trace No-Signaling | Universal $`Tr_A((U_A \otimes I) \rho (U_A^{\dagger} \otimes I)) = Tr_A(\rho)`$ over any commutative star-ring with 0 drift across 12 exact $`\mathbb{Z}[\zeta_9][1/6]`$ gates and $`\le 3.98 \times 10^{-16}`$ ($`2.22 \times 10^{-16}`$ qubit, $`3.98 \times 10^{-16}`$ qutrit) across 360 float64 angles | `thm_deer_partial_trace_no_signaling_exact` |

## Verification Summary

Running `test/verify/dynamical-entanglement-and-er-epr.ts` executes all 8 fail-closed gates (`TS` physics + exact $`< 10^{-12}`$ Eberhard POVM check, $`O^+(4,1; \mathbb{Z})`$ bulk chords, exact $`\mathbb{Z}[\zeta_9][1/6]`$ protocols, `AME(4, 3)` + CKW + no-signaling, Rust smoke/full $`< 10^{-12}`$ parity, zero-CDN HTML playground live `vm.Script` + mock DOM execution across all four regimes with exact curve-to-card parity and zero static lookup tables, Lean `4.35.0` static hygiene + open-source leak check, and 10/10 live perturbed-computation negative-control mutants killed via `runMutantSuite`).
