# Dynamical Entanglement and ER = EPR Bulk-Chord Transport

This note presents an exact algebraic and dynamical analysis of bipartite and multipartite quantum nonlocality on the 4D hyperbolic honeycomb `{3,4,3,4}`, its flat 3D `{4,3,4}` horosphere husk, and its flat 4D `D₄` Euclidean lattice (`{3,3,4,3}`). The central physical result is an exact coexistence theorem backed by live 3D/4D unitary simulations, zero-float `ℤ[ζ₉][1/6]` arithmetic, and five machine-checked Lean 4 theorems: loophole-free Bell nonlocality (`CHSH > 2`, Eberhard `J > 0`, qutrit `CGLMP₃ > 2`), `O(log R)` deep bulk `ER = EPR` entanglement swapping, exact qutrit teleportation, superdense coding, and 4-qutrit `AME(4, 3)` multipartite entanglement all operate strictly inside a local `1`-hop `c = 1` causal light cone with zero superluminal signaling and zero retro-causality.

Every result below is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/dynamical-entanglement-and-er-epr.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/dynamical-entanglement-er-epr-rust/`
- Standalone zero-CDN browser playground: `view/entanglement-er-epr-playground.html`
- Constructive Lean 4 proof module: `code/proof/Vibe/DynamicalEntanglementAndEREPR.lean`
- Fail-closed mutated verification suite: `test/verify/dynamical-entanglement-and-er-epr.ts`

## Epistemic Scope Boundaries

The analysis separates three epistemic tiers without blending them.

1. **Tier A (Unmodified Bare `U` and Exact Algebraic Identities):** Every exact `ℤ[ζ₉][1/6]` identity (partial-trace no-signaling, qutrit Bell orthonormality, `9`-outcome teleportation with exact `I₃ / 3` failure when classical feed-forward is omitted, `9/9` superdense coding, `81`-dimensional entanglement swapping and unitary delayed-choice order commutation, `AME(4, 3)` balanced bipartitions, universal CKW 3-qubit tangle monogamy, and exact `O^+(4,1; ℤ)` horosphere orbits bridged to `{3,4,3,4}` cusp shell growth `N_D ≥ 18^D`) holds unconditionally. Equally, unmodified 0-link bare `U` still obeys the isotropic dilution wall (`η = 1/12` yields `CHSH = 1.7002 < 2`, `η = 1/24` yields `CHSH = 1.8417 < 2`, and Eberhard `J < 0` for all `r > 0`).
2. **Tier B (Link-Bearing Confining Waveguide Channel `U_*`):** Overcoming the 3D/4D `1/12` and `1/24` bare-`U` dilution wall uses a link-bearing confining flux-tube channel (`U_*`) on the 3D `{4,3,4}` cubic horosphere (`6` ports per site) and 4D `D₄` lattice (`24` ports per site), paired with native local `(X, Y, Z)` SU(2) and `3×3` `CGLMP₃` Fourier-phase role-mixing analyzer gates at the detector stations. This closes the detector-basis rotation caveat of `note/canonical-unified-qca.md` inside `U_*`, while remaining an explicit link-bearing channel rather than adopted 0-link bare-`U` base dynamics.
3. **Tier C (Open Continuum Extensions):** Full dynamical flux-tube formation from non-Abelian `SU(3)` confinement at continuum scaling (`β → ∞`), backreacting bulk entanglement-wedge reconstruction beyond discrete `{3,4,3,4}` geodesic chords, and continuous-time Lorentzian QFT entanglement entropy remain open.

## Three-Regime 3D and 4D Dynamical Bell Transport

An entangled pair (qubit Bell `|Φ⁺⟩`, Eberhard tilted `|ψ_r⟩` at `r = 0.25`, maximally entangled qutrit `|Φ₃⁺⟩`, or `CGLMP₃`-optimal tilted qutrit `|ψ_γ⟩` with `γ = (√11 − √3) / 2 ≈ 0.7923`) is created locally at the origin and evolved strictly unitarily by `1`-hop local QCA beats on both a `15 × 5 × 5` 3D `{4,3,4}` lattice (`375` sites, `6` ports/site, `2R = 10` hops separation) and a radius-`4` 4D `D₄` lattice (`1,681` sites, `24` ports/site, `2R = 8` hops separation). Spin branches carry nonzero transverse leakage detuning (`θ_leak = 0.055 + s × 0.018` rad) and spin-link phase dispersion (`0.012` rad/hop), so arrival efficiency `η`, exact spatial-window joint arrival weights (`p_both, p_onlyA, p_onlyB, p_none` without assuming `p_both ≈ η_A η_B`), and visibility `V_dyn` are measured directly from the evolved wavefunctions inside spacelike-separated detector windows `W_A` and `W_B`.

Exhaustive deterministic enumeration confirms the exact classical local hidden variable ceiling `≤ 2` across all `16` CHSH strategies and all `81` qutrit `CGLMP₃` strategies, while the closed-form Eberhard POVM functional agrees with exact `4 × 4` quantum POVM evaluation to `< 10⁻¹²` across both guided regimes and the near-threshold tilted window `r = 0.1, η = 0.70, V = 1` (`J = +0.000176 > 0`, `thm_deer_chsh_lhv_bound_vs_tsirelson_and_dilution_wall`).

| Lattice and Regime | Arrival `η` | Dynamic `V` | `CHSH S_ZX` | `CHSH S_XY` | Eberhard `J` | `CGLMP₃` Max | `CGLMP₃` Tilt | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bare `U` 12-line isotropic (`η = 1/12`) | `0.0833` | `1.0000` | `1.7002` | `1.7002` | `−0.01071` | `1.7005` | `1.7008` | Fail (dilution wall) |
| Bare `U` 24-port isotropic (`η = 1/24`) | `0.0417` | `1.0000` | `1.8417` | `1.8417` | `−0.00569` | `1.8418` | `1.8419` | Fail (dilution wall) |
| 3D `{4,3,4}` unguided Grover walk (`2R = 10`) | `0.0065` | `1.0000` | `1.9742` | `1.9742` | `−0.00093` | `1.9742` | `1.9742` | Fail (unguided) |
| 3D `{4,3,4}` guided flux tube (`2R = 10`, Tier B) | `0.9793` | `0.9928` | `2.6854` | `2.6940` | `+0.04325` | `2.7246` | `2.7674` | Pass (all Bell gates) |
| 3D `{4,3,4}` dephased control (`V = 0.25`) | `0.9793` | `0.2482` | `1.6755` | `0.6742` | `−0.03852` | `0.6818` | `0.6925` | Fail (dephased) |
| 4D `D₄` unguided 24-port Grover walk (`2R = 8`) | `0.0247` | `1.0000` | `1.9041` | `1.9041` | `−0.00346` | `1.9041` | `1.9041` | Fail (unguided) |
| 4D `D₄` guided flux tube (`2R = 8`, Tier B) | `0.9834` | `0.9954` | `2.7148` | `2.7234` | `+0.04472` | `2.7592` | `2.8017` | Pass (all Bell gates) |
| 4D `D₄` dephased control (`V = 0.25`) | `0.9834` | `0.2488` | `1.6937` | `0.6813` | `−0.03795` | `0.6902` | `0.7008` | Fail (dephased) |

Across every 3D and 4D run, global unitarity holds to `< 1.8 × 10⁻¹⁴`, local analyzer unitarity holds to `8.65 × 10⁻¹⁶`, and amplitude outside the `1`-hop `c = 1` causal light cone is identically `0.0`.

## Hyperbolic Bulk Chords and Entanglement Swapping

On the 3D `{4,3,4}` horosphere anchored at the ideal cusp `v = (1, 0, 0, 0, 1)`, the parabolic translation `T = F_0 ∘ F_1` built from the two cusp-fixing mirrors `n_0 = (1, 1, 0, 0, 1)` and `n_1 = (1, −1, 0, 0, 1)` advances linearly by `R = 2k` horosphere mirrors. Exact induction in `O^+(4,1; ℤ)` (`thm_deer_hyperbolic_bulk_chord_log_vs_husk_linear`) proves for every `k ∈ ℕ`:

```text
T^k c_0 = (8 k^2, 4 k, 0, 0, 8 k^2 + 1),   B(T^k c_0, T^k c_0) = −1,   −B(T^k c_0, c_0) = 8 k^2 + 1
```

Because adjacent 24-cells in `{3,4,3,4}` satisfy `−B(F_a c_0, c_0) = 3` (`d_cell = arccosh(3) ≈ 1.7627`), the hyperbolic bulk geodesic chord length grows only logarithmically as `d_H(R) = arccosh(8 k^2 + 1) = 2 arsinh(2k) = O(log R)`, while `{3,4,3,4}` cusp shells expand exponentially (`N_D ≥ 18^D`, exact sequence `1, 18, 330, 6034, 110298, ...`).

| Parabolic Step `k` | Husk Mirrors `R = 2k` | Exact `−B(T^k c_0, c_0)` | Exact Bulk Chord `d_H` | Discrete Bulk Hops | Compression `R / d_H` |
| --- | --- | --- | --- | --- | --- |
| `1` | `2` | `9` | `2.8873` | `2` | `0.693×` |
| `4` | `8` | `129` | `5.5529` | `4` | `1.441×` |
| `16` | `32` | `2,049` | `8.3183` | `5` | `3.847×` |
| `64` | `128` | `32,769` | `11.0904` | `7` | `11.542×` |
| `128` | `256` | `131,073` | `12.4767` | `8` | `20.518×` |
| `256` | `512` | `524,289` | `13.8629` | `8` | `36.933×` |

To splice an `O(log R)` bulk chord across distant stations `(A, B)` that never interacted on the 3D husk, two local pairs `(A, C)` and `(D, B)` start in the exact `81`-dimensional `ℤ[ζ₉][1/6]` state `|Ψ_{0,0}⟩_{AC} ⊗ |Ψ_{0,0}⟩_{DB}` where `α = i / √3 = (1 + 2 ω) / 3 ∈ ℤ[ζ₉][1/6]` and `|Ψ_{m,n}⟩ = α ∑_j ω^{n j} |j, j + m mod 3⟩`:

1. **Unconditional Separability:** Tracing out junction `(C, D)` yields `ρ_{AB} = I₉ / 9` identically (`I(A:B) = 0`, `CGLMP₃ = 0`), establishing zero superluminal correlation prior to classical communication.
2. **Exact 9-Branch Splicing:** Projecting `(C, D)` onto any of the `9` qutrit Bell states `⟨Ψ_{m,n}|_{CD}` yields `(1/3) |Ψ_{m, −n mod 3}⟩_{AB}` with exact `0` integer error (`thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap`). Applying Bob's `c = 1` local Pauli-Weyl correction `Z₃^n X₃^{−m}` restores canonical `|Ψ_{0,0}⟩_{AB}`, violating `CGLMP₃ = (12 + 8√3) / 9 ≈ 2.8729 > 2` and qubit-subspace `CHSH = 2√2 ≈ 2.8284 > 2`.
3. **Unitary Wheeler Delayed-Choice Branch Sorting:** Inside the exact `81`-dimensional unitary space (with zero collapse postulate), executing local `(A, B)` analyzer unitaries before `(C, D)` Bell disentangling produces the exact same amplitudes (`0` diffs in `ℤ[ζ₉][1/6]`) and joint probabilities (`max diff = 1.39 × 10⁻¹⁷` in `f64`) as executing `(C, D)` first. Alice and Bob's marginal distribution `P(a, b)` changes by `< 2.8 × 10⁻¹⁷` whether or not Victor swaps, ruling out retro-causality.

## Exact Cyclotomic Qutrit Protocols and Multipartite Monogamy

All qutrit communication, multipartite entanglement, and no-signaling invariants are verified identically in `BigInt` TypeScript, `i128` Rust (`7.08 ms` full runtime), and Lean `4.35.0`:

| Protocol or Invariant | Exact Algebraic / Measured Verification | Lean Theorem |
| --- | --- | --- |
| Qutrit Teleportation (`9/9` outcomes) | `3 · (Z₃^n X₃^{−m}) |ϕ_{m,n}⟩ = |ψ⟩` (`0` integer error), `p_{m,n} = 1/9` | `thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap` |
| Uncorrected Teleportation Control | `∑_{m,n} |ϕ_{m,n}⟩⟨ϕ_{m,n}| = I₃ / 3` identically (zero FTL state transfer) | `thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap` |
| Qutrit Superdense Coding (`9/9` pairs) | Exact `9×9` `U_Bell ∈ ℤ[ζ₉][1/6]`, `9/9` exact orthogonal decoding from `1` qutrit | Verified in TS, Rust, and mutated suite |
| 4-Qutrit `AME(4, 3)` State | `(1/3) ∑_{i,j} |i, j, i+j, i+2j⟩`: exact unit norm and `I₉ / 9` (`2 log₂ 3 = 3.1699` bits) on all `3/3` balanced 2-vs-2 cuts | `thm_deer_ame43_maximal_bipartite_entanglement_and_monogamy` |
| CKW 3-Qubit Tangle Monogamy | Derived directly from the `8`-amplitude Acin pure state via `2×2` `4 det(ρ_A)`, explicit `4×4` Wootters matrix `M = ρ (σ_y ⊗ σ_y) ρ (σ_y ⊗ σ_y)`, and Cayley hyperdeterminant `τ₃` (`GHZ`, `W`, `181`-point sweep `min slack = 0`) | `thm_deer_ame43_maximal_bipartite_entanglement_and_monogamy` |
| Partial-Trace No-Signaling | Universal `Tr_A((U_A ⊗ I) ρ (U_A† ⊗ I)) = Tr_A(ρ)` over any commutative star-ring with `0` drift across `12` exact `ℤ[ζ₉][1/6]` gates and `2.22 × 10⁻¹⁶` across `360` float64 angles | `thm_deer_partial_trace_no_signaling_exact` |

## Verification Summary

Running `test/verify/dynamical-entanglement-and-er-epr.ts` executes all `8` fail-closed gates (`TS` physics + exact `< 10⁻¹²` Eberhard POVM check, `O^+(4,1; ℤ)` bulk chords, exact `ℤ[ζ₉][1/6]` protocols, `AME(4, 3)` + CKW + no-signaling, Rust smoke/full `< 10⁻¹²` parity, zero-CDN HTML playground live `vm.Script` + mock DOM execution across all four regimes with exact curve-to-card parity and zero static lookup tables, Lean `4.35.0` static hygiene + open-source leak check, and `10/10` live perturbed-computation negative-control mutants killed via `runMutantSuite`).
