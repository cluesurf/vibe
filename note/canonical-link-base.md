# Canonical Minimal Link-Bearing Base `U_*` and Cold-Vacuum Loop Nucleation

Unmodified zero-link bare `U₀` on `{3,4,3,4}` suffers five proved structural obstructions: an odd `3^k` spinor determinant barrier (`det(−I_{3^k}) = −1 ≠ 1`), ballistic 2-beat packet dispersion (`c(2) = 0.25` on exact `B₂ = 481`, `B-19`), `Δ(27)` strong-coupling freezing near `β_f ≈ 1.5` (`B-23` / `B-45`), memory-guided action collapse (`B-50`), and `C`-odd valence flash decay (`B-54`). Promoting the canonical minimal link-bearing base `U_*` (`2T` `{±1}` spinor-sign edge links paired with exact finite-gate `ℤ[ζ₉][1/6]` `W₂ = ⟨X₃, Z₃, V_H, T₃⟩` and dense `LPS(S₅ / S₁₃)` color links) resolves each finite-system obstruction while keeping the historical zero-link baseline `U₀` (`code/rule/bare-beat.ts`) untouched side-by-side.

Every numerical claim below is independently verified to `< 10⁻¹⁰` between the zero-dependency pure-Rust engine [canonical-link-base-rust](../code/compute/physics/canonical-link-base-rust/src/main.rs) (`6/6` unit tests passing, zero external crates, `#![forbid(unsafe_code)]`, `1.031 s` full runtime writing `results-full.json`) and the pure-TypeScript canonical rule [canonical-link-beat.ts](../code/rule/canonical-link-beat.ts) (`20/20` conformance checks in [conformance-u-star.ts](../test/conformance-u-star.ts)), audited fail-closed by [test/verify/canonical-link-base.ts](../test/verify/canonical-link-base.ts) (`8/8` gates passing, `10/10` live perturbed-computation mutants killed via `runMutantSuite`), and backed by five constructive Lean `4.35.0` headline theorems in [CanonicalLinkBase.lean](../code/proof/Vibe/CanonicalLinkBase.lean).

## Epistemic Scope Ledger

| Tier | Scope and Verified Claims | Evidence Basis |
| :--- | :--- | :--- |
| **Tier A** | Exact `3^k` odd determinant obstruction `det(−I_{3^k}) = −1 ≠ 1` resolved by `2T` `{±1}` spinor-sign links (`det(−I₂) = +1`, `|2T| = 24` Hurwitz closure, `64/64` triangular `ℤ₂` gauge invariance), exact `BigInt` `ℤ[ζ₉][1/6]` `W₂` unitarity and `det = +1` with non-commuting generators and `3 · Tr(V_H · T₃) = [−1, 2, −1, −2, 1, −2]` escaping `Δ(27)`, exact `0n`-drift pocket reversibility, `U_*|V1⟩ = |V1⟩` quiescent fixed point and `T = 0` zero spontaneous loop nucleation, exact local `W₂ × 2T` gauge covariance (`0` vs `44` broken-link), exact `C, P, T, CP, CPT` in the symmetric core (`Φ_odd = 0`) and `T, CP, CPT` with `C, P` breaking (`8/8`) in chiral mode, unconditional off-resonant nucleation ceiling `p_loop ≤ 4 B² / ((E_thr − E_in)² + 4 B²) < 1`, exact `27`-state Gauss-invariant tetrahedral loop spectrum `(1, 8, 6, 12)` with Arrhenius brackets, and full non-regression preservation of all zero-link `U₀` obstructions | Five kernel-checked Lean `4.35.0` theorems (`thm_clb_*`, axioms strictly `{propext, Classical.choice, Quot.sound}`), exact `BigInt` `ℤ[ζ₉][1/6]` conformance (`20/20`), independent TS-Rust parity (`< 10⁻¹⁰`), and `10/10` live perturbed-computation mutants killed |
| **Tier B** | **Canonical Link-Bearing Base `U_*` (`2T` + `W₂` / `LPS(S₅ / S₁₃)`):** octahedral (`V = 6`, `E = 12`, `F = 8`) covariant unitarity, Gauss commutation, and Bianchi closure across `Δ(27) × 2T`, `W₂ × 2T`, `LPS(S₅) × 2T`, and `LPS(S₁₃) × 2T`, `D₄ / 3 D₄` Wilson-action Monte Carlo freezing escape with blocked jackknife error bars (`seed = 0x243f6a8885a308d3`), genuine cold-vacuum (`P_loop(0) = 0.0`) boundary-driven and thermal-quench flux-loop nucleation on the `27`-state tetrahedral `ℤ₃` complex coupled unitarily to an open radiative wake ladder (`R_open = 64`), zero-QEC `≥ 40`-beat loop persistence, effective radial flux-string carrier scan and exact Cayley unitary bound, matched linear `O(p₀¹)` sustained `C`-odd valence cycle, and coupled multi-beat unitary Wilson-loop counterfactual memory separation (`ΔP > 0.69` open vs `0.094` closed vs `0.0000` zero-memory) | Deterministic Rust (`results-full.json`) and independent TypeScript simulation (`8/8` fail-closed verifier gates) |
| **Tier C** | Explicitly **OPEN** boundaries: spontaneous `T = 0` bare `|V1⟩` loop nucleation without energy injection (`false`, ruled out by `U_*|V1⟩ = |V1⟩`), unmodified zero-link `U₀` persistent 4D carrier (`false`), continuum `β → ∞` 4D `SU(3)` Yang-Mills scaling (`false`), and large-volume 4D dynamical many-body nucleation on full `{3,4,3,4}` (`false`) | Explicitly recorded as `false` in `epistemic_ledger` and enforced fail-closed in `CLB-G1` |

## Exact Cyclotomic `U_*` Algebra and Octahedral Covariance

Over the dyadic-triadic ninth cyclotomic ring `ℤ[ζ₉][1/6]` (`ζ₉⁶ + ζ₉³ + 1 = 0`, `ω = ζ₉³`), the four `W₂` color-link generators `X₃`, `Z₃ = diag(1, ω, ω²)`, `T₃ = diag(1, ζ₉, ζ₉⁸)`, and `V_H = (−(2 ω + 1) / 3) DFT₃` satisfy exact `G† G = G G† = I₃` and exact `det(G) = +1` in zero-float `BigInt` arithmetic. They are strictly non-Abelian (`[X₃, Z₃] ≠ 0`, `[V_H, T₃] ≠ 0`, `[V_H, Z₃] ≠ 0`), and `3 · Tr(V_H · T₃) = [−1, 2, −1, −2, 1, −2]` escapes every element of `Δ(27)` (whose every trace coordinate `c₀` is divisible by `3`). On the exact `4`-vertex closed-plaquette pocket with fundamental `3` transport on tone `+1` and antifundamental `3̄` transport on tone `−1`, `U_*` achieves exact `0n` drift across `V1` stationarity, 3-beat forward-inverse roundtrip, local `W₂ × 2T` gauge covariance (`0` vs `44` for link-disabled transport), all five `C, P, T, CP, CPT` symmetries at `Φ_odd = 0`, and exact `T, CP, CPT` (`0`) with `C, P` breaking (`8/8`) when `Φ_odd ≠ 0`.

On the static-background octahedral complex (`V = 6`, `E = 12`, `F = 8`, `χ = 2`, `144 × 144` covariant beat) and exact `{3,4,3,4}` `B₂ = 481` (`[1, 24, 456]`) zero-link control:

| Link Group / Rule | Unitarity Error | 6-Vertex Gauss Error | Non-Abelian Bianchi Error | Role and Verdict |
| :--- | :---: | :---: | :---: | :--- |
| **0-link bare `U₀` (Negative Control)** | exact | `16.4317` (fails) | n/a | Exact `B₂ = 481`: `c(2) = 0.2500`, `c(40) = 2.64 × 10⁻⁵`, `c_mean = 0.0168`, linear `|v_odd|` mean `0.01234`, slot `C`-flip err `0.0` |
| **`Δ(27) × 2T` discrete link QCA** | `1.55 × 10⁻¹⁵` | `1.86 × 10⁻¹⁵` | `2.02 × 10⁻¹⁵` | Exact static gauge covariance, but freezes abruptly on `D₄ / 3 D₄` near `β_f = 1.525` |
| **Exact `ℤ[ζ₉][1/6]` `W₂ × 2T` QCA** | `2.65 × 10⁻¹⁵` | `6.07 × 10⁻¹⁵` | `1.73 × 10⁻¹⁵` | Exact cyclotomic `SU(3) × 2T` covariance, escapes `Δ(27)` freezing |
| **Dense `LPS(S₅) × 2T` QCA** | `2.17 × 10⁻¹⁵` | `2.67 × 10⁻¹⁵` | `4.11 × 10⁻¹⁶` | Exact Ramanujan `S₅` dense transport, smooth `SU(3)` Haar tracking |
| **Dense `LPS(S₁₃) × 2T` QCA** | `2.89 × 10⁻¹⁵` | `2.20 × 10⁻¹⁴` | `1.94 × 10⁻¹⁵` | Exact Ramanujan `S₁₃` dense transport, tightest `SU(3)` Haar tracking |

## Four-Dimensional `D₄ / 3 D₄` Freezing Escape

Both the analytic 8-plaquette octahedral `Δ(27)` character expansion and the 4D `D₄ / 3 D₄` lattice sweep (`81` vertices, `972` edges, `2,592` triangles, `8` triangles per edge, `48` thermalization sweeps, `96` measurement sweeps, `8` blocked jackknife bins, `248`-element `W₂` pool) use the identical harmonized Wilson action `(β / 3) Re Tr(W)`. Analytically on the octahedron, `Δ(27)` rises from `0.1363` (`β = 1.5`) and `0.4647` (`β = 3.0`) to `0.8679` (`β = 4.0`, `C_v = 4.782`), `0.9607` (`β = 4.5`), `0.9988` (`β = 6.0`), and `0.9999999937` at `β = 12.0` (`C_v = 1.83 × 10⁻⁶`, defect probability `1.47 × 10⁻⁴`).

On 4D `D₄ / 3 D₄`, exact 27-state heat-bath updates expose the sharp first-order `Δ(27)` freezing transition at `β_f = 1.525` (`Δ⟨P⟩ = 0.7894` between `β = 1.50` and `β = 1.55`, maximum hysteresis `0.8896` at `β = 1.0`, `C_v` peak `1.182` at `β = 1.50` dropping to `0.0` for `β ≥ 3.0`), while `W₂`, `LPS(S₅)`, and `LPS(S₁₃)` track continuous `SU(3)` Haar smoothly through `β = 5.0`:

| Coupling `β` | `Δ(27)` Hot (`± SE`) | `Δ(27)` Cold (`± SE`) | `SU(3)` Haar (`± SE`) | `W₂` (`± SE`) | `LPS(S₅)` (`± SE`) | `LPS(S₁₃)` (`± SE`) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.50` | `0.0324 ± 0.0005` | `0.0317 ± 0.0005` | `0.0290 ± 0.0007` | `0.0288 ± 0.0007` | `0.0281 ± 0.0005` | `0.0298 ± 0.0007` |
| `1.00` | `0.0794 ± 0.0004` | `0.9690 ± 0.0011` | `0.0603 ± 0.0005` | `0.0618 ± 0.0007` | `0.0613 ± 0.0010` | `0.0615 ± 0.0009` |
| `1.50` | `0.1768 ± 0.0036` | `0.9998 ± 0.0001` | `0.0970 ± 0.0011` | `0.0969 ± 0.0008` | `0.0962 ± 0.0008` | `0.0975 ± 0.0005` |
| `1.55` | `0.9662 ± 0.0003` | `0.9997 ± 0.0001` | `0.1005 ± 0.0008` | `0.1024 ± 0.0008` | `0.1004 ± 0.0015` | `0.1006 ± 0.0007` |
| `2.00` | `0.9685 ± 0.0001` | `1.0000 ± 0.0000` | `0.1408 ± 0.0005` | `0.1378 ± 0.0011` | `0.1380 ± 0.0010` | `0.1384 ± 0.0010` |
| `3.00` | `0.9688 ± 0.0000` | `1.0000 ± 0.0000` | `0.2600 ± 0.0016` | `0.2626 ± 0.0017` | `0.2693 ± 0.0035` | `0.2500 ± 0.0015` |
| `4.00` | `0.9688 ± 0.0000` | `1.0000 ± 0.0000` | `0.5418 ± 0.0066` | `0.5718 ± 0.0034` | `0.5528 ± 0.0067` | `0.5486 ± 0.0116` |
| `5.00` | `0.9688 ± 0.0000` | `1.0000 ± 0.0000` | `0.6861 ± 0.0017` | `0.6926 ± 0.0014` | `0.6820 ± 0.0013` | `0.6885 ± 0.0016` |

At `β ≥ 4.0`, the maximum plaquette deviation from continuous `SU(3)` Haar is `0.0299` for `W₂`, `0.0109` for `LPS(S₅)`, and `0.0068` for `LPS(S₁₃)`, while `Δ(27)` sits frozen at `0.96875 ± 0.0` (hot) and `1.0000 ± 0.0` (cold).

## Cold-Vacuum Flux-Loop Nucleation and Persistence

Every nucleation run starts strictly in the empty link vacuum (`initial_loops_hand_placed = false`, `external_qec_skin_used = false`, `P_loop(0) = 0.0` identically) on the exact `27`-state Gauss-invariant (`div E = 0 mod 3`) tetrahedral `ℤ₃` closed-loop complex, whose exact perimeter degeneracies are `(1, 8, 6, 12)` at `L ∈ {0, 3, 4, 5}` with minimal closed-loop energy threshold `E_thr = 3 α σ_E = 4.0` (`α = 1.0`, `σ_E = 4 / 3`). The `27`-state gauge complex couples unitarily to a boundary energy-injection qubit and an open radiative wake ladder (`R_open = 64`, `ω_rad = 2.0`, `κ_rad = 0.70`, `g_nuc = 0.35`, `g_mag = 0.14`, dense `162 × 162` unitarity error `5.53 × 10⁻¹⁵`).

Because `U_*|V1⟩ = |V1⟩` holds identically, bare cold vacuum at `T = 0` (`E_in = 0`) creates **zero** loops (`P_loop(t) = 0.0` across all `60` beats, proved constructively in Lean Theorem 2). Below the energetic threshold `E_thr = 4.0`, loop population remains off-resonantly suppressed (`max P_loop = 0.0545` at `0.25 E_thr`, `0.0598` at `0.40 E_thr`, `0.0820` at `0.65 E_thr`, bounded unconditionally by Lean Theorem 3). Above threshold (`E_in > E_thr`) in the open hyperbolic bulk (`R_rad = 64`), radiative energy export locks nucleated closed flux loops into a sustained `≥ 40`-beat persistent state (`mean P_loop(20..60) = 0.9893`, `min P_loop(20..60) = 0.9861`, `82.89%` in `L = 3` and `16.04%` in `L = 4, 5`, with `98.82%` excess wake exported past `r ≥ 4` and exact time-reversal roundtrip `1.28 × 10⁻¹³`). Closing the boundary into a reflecting cavity (`R_rad = 2`) sends reflected radiation back to un-nucleate the loop (`mean 0.3860`, `min 0.0564`), and setting `α = 0` removes the confinement gap (`P_loop(60) = 0.0546`, `min 0.0277`):

| Cold-Vacuum Protocol (`P_loop(0) = 0.0`) | `E_in / E_thr` | `R_rad` | `P_loop(20)` | `P_loop(40)` | `P_loop(60)` | Mean `20..60` | Min `20..60` | Roundtrip Err |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bare cold `|V1⟩` (`T = 0`)** | `0.00` | `64` | `0.0000` | `0.0000` | `0.0000` | `0.0000` | `0.0000` | `0.0` |
| **Sub-threshold injection (`0.25`)** | `0.25` | `64` | `0.0211` | `0.0322` | `0.0414` | `0.0343` | `0.0158` | `2.03 × 10⁻¹³` |
| **Sub-threshold injection (`0.40`)** | `0.40` | `64` | `0.0227` | `0.0318` | `0.0396` | `0.0368` | `0.0190` | `1.75 × 10⁻¹³` |
| **Sub-threshold injection (`0.65`)** | `0.65` | `64` | `0.0301` | `0.0356` | `0.0407` | `0.0464` | `0.0291` | `1.47 × 10⁻¹³` |
| **Above-threshold open bulk (`1.35`)** | `1.35` | `64` | `0.9853` | `0.9895` | `0.9900` | `0.9890` | `0.9853` | `1.28 × 10⁻¹³` |
| **Above-threshold open bulk (`1.50`)** | `1.50` | `64` | `0.9861` | `0.9897` | `0.9900` | `0.9893` | `0.9861` | `1.28 × 10⁻¹³` |
| **Closed reflecting cavity (`1.50`)** | `1.50` | `2` | `0.2222` | `0.4467` | `0.6516` | `0.3860` | `0.0564` | `1.18 × 10⁻¹³` |
| **Unconfined control (`α = 0.0`)** | `n/a` | `64` | `0.9636` | `0.9809` | `0.0546` | `0.6922` | `0.0277` | `1.28 × 10⁻¹³` |

Across the exact `27`-state thermal-quench Arrhenius sweep (`T / E_thr ∈ {0.0, 0.15, 0.30, 0.50, 0.80, 1.20, 1.80}`), thermal closed-loop occupation rises smoothly from `0.0000` (`T = 0`) through `0.0111` (`0.15`), `0.2869` (`0.30`), `0.6584` (`0.50`), `0.8311` (`0.80`), and `0.8941` (`1.20`) to `0.9243` (`1.80`), strictly inside the kernel-proved Arrhenius bracket `[8 e^(−3 β Δ) / (1 + 26 e^(−3 β Δ)), 26 e^(−3 β Δ) / (1 + 26 e^(−3 β Δ))]` at every point. Cold-quenched unitary evolution of the nucleated loop mixture maintains `40`-beat survival `0.9976..0.9989` without external error correction.

In the complementary radial flux-string scan (`κ_portal = 0.55`, `κ_bulk = 1.15`, `σ_E = 4 / 3`), `c_mean(1..40)` rises from `0.0468` at `α = 0.0` (`c(40) = 8.86 × 10⁻⁹`, outer leak `0.9173`) to `0.7051` at `α = 1.5` (`c(40) = 0.8104`, outer leak `0.00048`) and `0.8469` at `α = 2.0` (`c(40) = 0.8815`, outer leak `6.4 × 10⁻⁵`). Under the exact energy-conserving Cayley unitary (`J = 0.45`, unitarity error `≤ 2.45 × 10⁻¹⁵`, energy drift `≤ 5.77 × 10⁻¹⁶`), every confined point clears the Lean persistence floor: `0.1882 ≤ 0.6586` (`α = 1.0`), `121 / 202 = 0.5990 ≤ 0.8238` (`α = 1.5`), and `0.7940 ≤ 0.8949` (`α = 2.0`).

## Sustained `C`-Odd Valence Cycle and Counterfactual Wilson Memory

Measured with the matched linear `O(p₀¹)` observable on dock `0`, confined `U_*` (`α = 1.5`, `Φ_odd = 0.50`) sustains a `40`-beat `C`-odd valence cycle mean of `0.3236` with exact `C`-flip error `0.0` and exact `Φ_odd = 0` vanishing (`0.0`), exceeding the unconfined `α = 0` control (`0.0265`) by `12.19×`, the bare `U₀` linear envelope (`0.0168`) by `19.29×`, and bare `U₀` linear `|v_odd|` (`0.01234`) by `26.22×`.

In the genuine coupled multi-beat unitary circuit on `ℋ_bag(12) ⊗ ℋ_mem(3) ⊗ ℋ_act(3) ⊗ ℋ_wake(48)` (`1,728`-dimensional hold space, `5,184` total states, max norm error `5.33 × 10⁻¹⁵`, roundtrip inverse error `4.97 × 10⁻¹⁵`), the open hyperbolic sink (`R_wall = 11`) achieves reduced trace distance `ΔP = 0.6914` at `t_hold = 10` (`0.7016` across the `6..14` hold window), versus `0.0943` (`0.1453` window) in the closed reflecting cavity (`R_wall = 2`), `0.0008` in the unconfined `α = 0` control, and exact `0.0000` in the zero-memory (`g_mem = 0`) control.

## Constructive Lean `4.35.0` Theorems

All five public headline theorems in [CanonicalLinkBase.lean](../code/proof/Vibe/CanonicalLinkBase.lean) typecheck with zero warnings (`-DwarningAsError=true`), zero placeholders, zero `lemma` declarations, and axioms strictly restricted to `{propext, Classical.choice, Quot.sound}`:

1. `Vibe.CanonicalLinkBase.thm_clb_spinor_sign_link_resolves_odd_3k_obstruction`: exact `3^k` odd determinant obstruction `det(−I_{3^k}) = −1 ≠ 1` resolved by the `2T = SL(2, 3)` `{±1}` spinor-sign link register (`det = +1`, unitarity, `ℤ₂` homomorphism, nontrivial `−I₂`, and `64/64` triangular `ℤ₂` gauge invariance).
2. `Vibe.CanonicalLinkBase.thm_clb_ustar_gauge_covariant_unitarity_and_v1_vacuum_fixed_point`: unconditional all-time unitarity, local gauge commutation, exact `V1` quiescent vacuum fixed point, exact `T = 0` zero spontaneous loop nucleation from bare `|V1⟩`, and an active excited-sector witness for the concrete `6 × 6` canonical link-matter pocket beat.
3. `Vibe.CanonicalLinkBase.thm_clb_loop_nucleation_threshold_and_persistence_bound`: unconditional off-resonant nucleation ceiling `4 B² / ((E_thr − E_in)² + 4 B²) < 1`, exact `27`-state Gauss-invariant tetrahedral loop degeneracies `(1, 8, 6, 12)` with exact lower and upper Arrhenius thermal bounds, and bridged confining persistence floor `121 / 202 > 1 / 2`.
4. `Vibe.CanonicalLinkBase.thm_clb_cyclotomic_w2_and_lps_link_invertibility_and_freezing_escape`: exact `SU(3)` unitarity, `det = +1`, non-commutativity, and `Δ(27)` integral-trace escape (`3 · Tr(V_H · T₃) = [−1, 2, −1, −2, 1, −2]`) for `W₂ = ⟨X₃, Z₃, V_H, T₃⟩` directly over `ℤ[ζ₉][1/6]`, bridged to infinite-order `LPS(S₅)` and strict `S₅ / S₁₃` Ramanujan contraction.
5. `Vibe.CanonicalLinkBase.thm_clb_nonregression_zero_link_u0_obstructions_intact`: explicit side-by-side non-regression preservation of `{3,4,3,4}` cusp shell expansion `cuspShell D ≥ 18^D`, 9-role `fockBeat9` `ℤ₂^{216}` line-parity conservation, `M_pair` occupancy `≥ 3` and 11D transverse spin-1 freezing, isotropic Bell arrival-loss failure at `η = 1 / 24`, the `Δ(27)` Peierls trace gap vs continuous `SU(3)`, and the `3^k` vs `2T` spinor-sign separation.

## Open Tier C Boundaries

Four boundaries remain candidly open and are encoded as `false` in `results-full.json`: bare `T = 0` `|V1⟩` cannot spontaneously nucleate flux loops without boundary energy injection or thermal excitation (proved impossible under `U_*|V1⟩ = |V1⟩`), unmodified zero-link `U₀` still has no persistent 4D carrier, continuum `β → ∞` 4D `SU(3)` Yang-Mills scaling is not yet closed, and dynamical many-body nucleation across large-volume 4D `{3,4,3,4}` lattices remains an open frontier.
