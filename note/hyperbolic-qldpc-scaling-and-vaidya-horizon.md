# Compact 4D Hyperbolic qLDPC Scaling and Coupled Outgoing-Vaidya Horizon

This dossier records the closed zero-cusp 4D hyperbolic qutrit LDPC cover tower extending past `n = 8,208` up to `n = 22,320` physical qutrits and the coupled outgoing-Vaidya / Hayward regular black hole wired directly to a strictly unitary 24-port `{3,4,3,4}` Coxeter ball bath walk. Every algebraic, geometric, and dynamical claim is paired with a standalone Rust simulation (`code/compute/physics/hyperbolic-qldpc-vaidya-rust/`), five machine-checked Lean 4.35.0 headline theorems (`code/proof/Vibe/HyperbolicQLDPCScalingAndVaidyaHorizon.lean`), and a deterministic TypeScript verification suite (`test/verify/hyperbolic-qldpc-scaling-and-vaidya-horizon.ts`).

## Part A: Compact 4D Hyperbolic qLDPC Covers Beyond `n = 8,208`

The base manifold is the closed zero-cusp Davis 120-cell hyperbolic 4-manifold `M_Davis` (`{5,3,3,5}`) with face vector `(1, 60, 144, 60, 1)` and Euler characteristic `chi = 26`. Finite non-abelian covers whose deck group contains order-2 involutions (`S_3 = Z_3 |x| Z_2`) collapse the logical distance to `d_Z = d_X = 2`. Restricting to odd-order involution-free metabelian semidirect products `Z_p |x|_u Z_q` and odd-order Heisenberg groups `Heis(F_q)` eliminates all order-2 deck elements while preserving exact cellular Euler multiplicativity `chi(cover) = |G| * 26` and Poincare duality `b_0 = b_4 = 1`, `b_1 = b_3`.

All 14 audited covers in [`results-full.json`](../code/compute/physics/hyperbolic-qldpc-vaidya-rust/results-full.json) pass exact `0 / 0 / 0` integer (`Z`) and `GF(3)` chain-complex boundary composition checks (`d_1 d_2 = 0`, `d_2 d_3 = 0`, `d_3 d_4 = 0`), exact Euler characteristic multiplicativity, and exact Poincare duality.

| Cover | Deck group `G` | `inv` | `n` | `k` | `chi` | Rate `k/n` | `d_Z` bracket | `d_X` bracket | `alpha = log(d)/log(n)` |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| `M_Davis S_3` (control) | `Z_3 \|x\| Z_2` | 3 | 864 | 234 | 156 | 27.08% | `2` (exact) | `2` (exact) | `[0.103, 0.103]` |
| `M_Davis Z_5` | `Z_5` | 0 | 720 | 176 | 130 | 24.44% | `6` (exact) | `6` (exact) | `[0.272, 0.272]` |
| `M_Davis Z_7` | `Z_7` | 0 | 1,008 | 228 | 182 | 22.62% | `[7, 14]` | `[7, 14]` | `[0.281, 0.382]` |
| `M_Davis Z_7\|x\|Z_3` | `Z_7 \|x\|_2 Z_3` | 0 | 3,024 | 664 | 546 | 21.96% | `6` (exact) | `[6, 14]` | `[0.224, 0.224]` |
| `M_Davis Heis(F_3)` | `Heis(F_3)` (`27`) | 0 | 3,888 | 796 | 702 | 20.47% | `6` (exact) | `6` (exact) | `[0.217, 0.217]` |
| `M_Davis Z_13\|x\|Z_3` | `Z_13 \|x\|_3 Z_3` | 0 | 5,616 | 1,180 | 1,014 | 21.01% | `6` (exact) | `[6, 26]` | `[0.208, 0.208]` |
| `M_Davis Z_19\|x\|Z_3` | `Z_19 \|x\|_7 Z_3` | 0 | 8,208 | 1,696 | 1,482 | 20.66% | `[6, 38]` | `[6, 38]` | `[0.199, 0.404]` |
| `M_Davis Z_31\|x\|Z_3` | `Z_31 \|x\|_5 Z_3` | 0 | 13,392 | 2,728 | 2,418 | 20.37% | `[6, 62]` | `[6, 62]` | `[0.189, 0.434]` |
| `M_Davis Z_37\|x\|Z_3` | `Z_37 \|x\|_10 Z_3` | 0 | 15,984 | 3,244 | 2,886 | 20.30% | `[6, 74]` | `[6, 74]` | `[0.185, 0.445]` |
| `M_Davis Z_43\|x\|Z_3` | `Z_43 \|x\|_6 Z_3` | 0 | 18,576 | 3,760 | 3,354 | 20.24% | `[6, 86]` | `[6, 86]` | `[0.182, 0.453]` |
| `M_Davis Heis(F_5)` | `Heis(F_5)` (`125`) | 0 | 18,000 | 3,392 | 3,250 | 18.84% | `[6, 10]` | `[6, 10]` | `[0.183, 0.235]` |
| `M_Davis Z_31\|x\|Z_5` | `Z_31 \|x\|_2 Z_5` | 0 | 22,320 | 4,408 | 4,030 | 19.75% | `4` (exact) | `[5, 62]` | `[0.138, 0.138]` |
| `M_RA {5,3,3,4}` (`N=32`) | `F_2^5` | 31 | 5,760 | 270 | 272 | 4.69% | `[5, 912]` | `[5, 599]` | `[0.186, 0.739]` |
| `M_RA {5,3,3,4}` (`N=64`) | `F_2^6` | 63 | 11,520 | 548 | 544 | 4.76% | `[5, 2014]` | `[5, 120]` | `[0.172, 0.512]` |

An honest reading of the distance brackets is essential. Across the nine odd-order involution-free non-abelian Davis covers (`n = 3,024` through `n = 22,320`), the ordinary least-squares slope of `log d / log n` spans `-0.0760` on the certified exhaustive lower bounds and `+0.7483` on the structured upper bounds. For `Z_31 |x|_5 Z_3` (`13,392`), `Z_37 |x|_10 Z_3` (`15,984`), and `Z_43 |x|_6 Z_3` (`18,576`), orbit-reduced exhaustive `GF(3)` search certifies zero logical operators of weight `<= 5` (`d >= 6`), while lifted base-cycle upper bounds scale linearly with `p` (`62`, `74`, `86`). By contrast, `M_Davis Z_31 |x|_2 Z_5` (`n = 22,320`) exposes a genuine weight-4 `Z`-logical witness (`d_Z = 4`) even though its deck group has order `155` and zero involutions, showing that involution-freeness alone is necessary but not sufficient to guarantee monotonic distance growth on arbitrary metabelian homomorphisms.

### Circuit-Level Single-Shot Decoding Under 80-Pauli `SUM_3` Noise

Each code is scheduled with exact Konig bipartite edge-coloring (`0` simultaneous gate collisions across all five schedules) and simulated for `R = 5` noisy rounds under the full 80 non-identity two-qutrit Pauli noise model with ancilla-to-data hook propagation and single-shot meta-check syndrome repair (`0` post-repair meta-check violations across every trial, `0` logical failures at `p = 0`).

| `p_circ` | `M_Davis Z_5` (`720`, X / Z) | `M_Davis Z_7` (`1,008`, X / Z) | `M_Davis Z_7\|x\|Z_3` (`3,024`, X / Z) | `M_RA N=32` (`5,760`, X / Z) | `M_RA N=64` (`11,520`, X / Z) | 2D Toric X (`L=3 / 5 / 7`) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `0.0000` | `0.0% / 0.0%` | `0.0% / 0.0%` | `0.0% / 0.0%` | `0.0% / 0.0%` | `0.0% / 0.0%` | `0.0% / 0.0% / 0.0%` |
| `0.0004` | `23.8% / 28.7%` | `8.8% / 23.8%` | `91.7% / 88.9%` | `0.0% / 0.0%` | `0.0% / 0.0%` | `0.5% / 0.0% / 0.4%` |
| `0.0008` | `53.8% / 47.5%` | `35.0% / 37.5%` | `91.7% / 97.2%` | `0.0% / 7.5%` | `0.0% / 0.0%` | `0.4% / 0.8% / 1.5%` |
| `0.0012` | `65.0% / 72.5%` | `40.0% / 65.0%` | `100.0% / 100.0%` | `0.0% / 45.0%` | `0.0% / 25.0%` | `0.8% / 2.2% / 4.1%` |
| `0.0016` | `85.0% / 83.8%` | `77.5% / 85.0%` | `100.0% / 100.0%` | `5.0% / 92.5%` | `0.0% / 95.8%` | `2.5% / 3.8% / 8.8%` |
| `0.0022` | `100.0% / 100.0%` | `98.8% / 100.0%` | `100.0% / 100.0%` | `25.0% / 100.0%` | `0.0% / 100.0%` | `3.5% / 7.5% / 14.5%` |

Three clear physical behaviors separate these families. First, `M_Davis Z_7` (`n = 1,008`, `d >= 7`) strictly suppresses logical `X` errors below `M_Davis Z_5` (`n = 720`, `d = 6`) across the entire below-threshold sweep and crosses `Z_5` in the `Z` sector at `p_est = 0.00154` (bracket `[0.0012, 0.0016]`). Second, on right-angled `M_RA {5,3,3,4}` where `M_X` meta-checks have constant LDPC weight `8`, scaling from `N = 32` (`n = 5,760`) to `N = 64` (`n = 11,520`) drives `X` logical failure down to `0.0%` across the entire sweep (compared with `25.0%` on `N = 32` at `p = 0.0022`) while showing a finite-size `Z`-sector crossing at `p_est = 0.00154` under its dense weight-120 `M_Z` meta-checks. Third, the 2D toric single-shot negative control degrades monotonically with lattice size (`L = 3 < L = 5 < L = 7`) at every noise level `p >= 0.0008`, while `M_Davis Z_7 |x|_2 Z_3` (`d_Z = 6`, dense weight `92..114` meta-checks) suffers from fixed distance combined with dense meta-check weights.

## Part B: Coupled Outgoing-Vaidya / Hayward Horizon Wired to a `{3,4,3,4}` Unitary Bath

The spacetime metric in retarded Eddington-Finkelstein coordinates `(u, r, theta, phi)` is

```text
ds^2 = -f_H(u, r) du^2 - 2 du dr + r^2 dOmega^2
f_H(u, r) = 1 - 2 M(u) r^2 / (r^3 + 2 M(u) l_0^2)
```

Direct 4D numerical Christoffel symbols `Gamma^a_{bc} = (1/2) g^{ad} (d_b g_{dc} + d_c g_{bd} - d_d g_{bc})` computed purely from central finite differences of `metric_at(u, r, theta)` in `src/vaidya_bath.rs`, together with the full Riemann, Einstein, and Kretschmann tensor contractions and direct null-vector projection `G_{ab} k^a k^b` along the ingoing radial null vector `k = d_u - (f_H / 2) d_r`, match the closed-form Hayward-Vaidya Einstein tensor and Kretschmann invariant to `< 2.1e-9` absolute Einstein error (max `2.003e-9`) and `< 1.1e-9` relative Kretschmann error (max `1.033e-9`) across both regularized (`l_0 = 1`) and singular Schwarzschild-Vaidya (`l_0 = 0`) test points.

The horizon reservoir amplitude `psi_hor` (`M_dyn(u) = M_0 |psi_hor|^2`) is wired to dock `0` of the exact `O^+(4,1; Z[sqrt 2])` Coxeter ball `B_1..B_3` (`25`, `481`, `8,857` docks, shell counts `[1, 24]`, `[1, 24, 456]`, `[1, 24, 456, 8376]`) and of a centered connected Euclidean `D_4` finite box (`side = 3`, origin at `(1, 1, 1, 1)`, `41` reachable `D_4` docks, shell counts `[1, 24, 16]`). Every geometry connects all `24 / 24` ports of origin dock `0` to genuine interior shell-1 neighbors, so beat-1 origin reflection is identically `0.0%` across all runs (zero corner-dock artifact). On each beat, an exact unitary 2x2 Givens emitter `U_emit(theta, phi)` couples `|hor>` to the isotropic origin s-wave mode using the open-loop continuum RK4 emission angle `sin^2(theta_step) = (m_ode(u) - m_ode(u + du)) / m_ode(u)` driven by the regularized evaporation luminosity `L_H(M) = alpha_h M / (M^3 + m_reg^3)` (`m_0 = 3.0`, `l_0 = 1.0`, `M_crit = 3 sqrt(3) / 4 = 1.299038`, `alpha_h = 0.45`, `m_reg = 1.0`, `du = 0.8`, `40` beats) and deterministic Hawking phase chirp `d(hawk_phase) = du * pi / max(m_mid, 0.3)`, followed by the exact orthogonal 24-port `W(F_4)` branching coin (`orthogonality error <= 8.84e-16`) and graph shift.

To cleanly separate exponential `{3,4,3,4}` volume growth from boundary phase dephasing on finite truncated balls run for `t >> 2 R`, we evaluate a 2x2 matched-boundary design pairing both `B_3` and the centered `D_4` finite box under (a) unitary quadratic Gauss-phase boundary dephasing `exp(i phi_k)` (`phi_k = (pi / M_bdy) * (k^2 mod 2 M_bdy)` for even boundary port count `M_bdy`, which breaks finite-radius `r = R` spherical-mirror focusing on the `W(F_4)`-invariant radial mode) and (b) uniform `+1` boundary reflection. Each beat sample records both the analytic outer radiation flux `t_null_rad_outer` and the dynamical finite-difference flux `delta_m_dyn_du = (M_dyn(u) - M_dyn(u - du)) / du` with its corresponding dynamical Hayward null stress-energy `t_null_dyn_outer`, so echo-reabsorption beats visibly flip sign (`delta_m_dyn_du > 0`, `t_null_dyn_outer < 0`).

| Run | Boundary | Docks | Max norm err | Max energy err | Max ODE drift | Disappearance beat | Echo reabs beats | Mean origin return | Final outer shell energy |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `Hayward-Vaidya + {3,4,3,4} B_1` | Gauss-phase | 25 | `1.110e-15` | `3.553e-15` | `0.1759` | `25` | `2` | `4.56%` | `94.01%` |
| `Hayward-Vaidya + {3,4,3,4} B_2` | Gauss-phase | 481 | `1.110e-15` | `2.665e-15` | `0.1417` | `25` | `0` | `0.50%` | `91.33%` |
| `Hayward-Vaidya + {3,4,3,4} B_3` | Gauss-phase | 8,857 | `1.155e-14` | `3.464e-14` | `0.0636` | `25` | `0` | `0.10%` | `90.24%` |
| `Hayward-Vaidya + {3,4,3,4} B_3` | `+1` reflecting | 8,857 | `7.905e-14` | `2.367e-13` | `1.1926` | `26` | `10` | `10.41%` | `21.71%` |
| Static control (`dM/du = 0`) | Gauss-phase | 481 | `0.000e+0` | `0.000e+0` | `0.0000` | `none` | `0` | `0.00%` | `0.00%` |
| Centered `D_4` box (`side=3`) | Gauss-phase | 41 | `9.992e-16` | `3.109e-15` | `0.2145` | `26` | `1` | `2.93%` | `38.18%` |
| Centered `D_4` box (`side=3`) | `+1` reflecting | 41 | `8.882e-16` | `2.665e-15` | `1.6147` | `28` | `9` | `14.43%` | `9.63%` |

Every physical requirement and matched negative control separates cleanly:

- Exact unitarity (`|norm^2 - 1| <= 1.16e-14` across all Gauss-phase runs and `<= 8.0e-14` across all seven runs) and exact total-energy conservation (`|M_dyn(u) + E_bath(u) - M_0| <= 3.47e-14` across all Gauss-phase runs and `<= 2.4e-13` across all seven runs) hold on every beat, with `24 / 24` interior origin ports and `0.0%` beat-1 origin reflection on every geometry.
- Under the matched quadratic Gauss-phase boundary, growing the `{3,4,3,4}` Coxeter ball (`B_1 -> B_2 -> B_3`, `25 -> 481 -> 8,857` docks) reduces continuum ODE tracking drift monotonically (`0.1759 -> 0.1417 -> 0.0636`) and reduces mean origin return monotonically (`4.56% -> 0.50% -> 0.10%`). Compared against the matched Gauss-phase centered `D_4` finite box (`41` docks), `B_3` suppresses mean origin return by `28.6x` (`0.10%` vs `2.93%`), cuts ODE tracking drift by `3.37x` (`0.0636` vs `0.2145`), eliminates echo reabsorption (`0` vs `1` beat), and carries `90.24%` (vs `38.18%`) of emitted energy to the outer shell, isolating pure exponential volume growth from boundary phase dephasing.
- Under the matched `+1` reflecting boundary, both geometries behave identically on beat 1 (`0.0%` return) and beat 2 (`0.34%` shell-1 backscatter). During beats `1..6` (inside the `R = 3` causal light-cone before any shell-3 echo can return on `B_3`), `B_3 (+1 reflecting)` remains strictly monotonic (`delta_m_dyn_du < 0`, `t_null_dyn_outer > 0`, origin return `<= 0.41%`) whereas the centered `D_4` box (`+1 reflecting`) already reflects off its shell-1 boundary at beat `3` (`15.37%` return) and flips dynamical flux sign (`delta_m_dyn_du > 0`, `t_null_dyn_outer < 0`) on beats `4..6`. Beyond `t = 2 R = 6`, uniform `+1` reflection at fixed radius `R = 3` acts as a coherent `W(F_4)` spherical mirror refocusing the isotropic radial mode (`10` reabsorption beats, `10.41%` mean return on `B_3 (+1 reflecting)` vs `9` reabsorption beats, `14.43%` mean return, max kick `+0.6358`, and `ODE_drift = 1.6147` on the centered `D_4` `+1` reflecting box), showing explicitly why finite-ball truncation for `t > 2 R` requires non-focusing boundary dephasing to expose hyperbolic volume scaling.
- On `B_3` (Gauss-phase), every beat `1..40` satisfies `delta_m_dyn_du < 0` and `t_null_dyn_outer > 0`, all `25 / 25` supercritical beats (`beats 0..24`) satisfy exact Three-Horizon Admissibility (`0 < R_bounce = 1.0 < R_inner < R_outer < 2 M(u)`), the inner and outer horizons pinch smoothly toward `sqrt(3) l_0 = 1.7321`, and at beat `25` (`u = 20.0`, `M_dyn = 1.2977 < M_crit = 1.2990`) both trapping horizons disappear cleanly across all `16 / 16` remaining subcritical beats with core Kretschmann curvature pinned identically at `K_core = 24 / l_0^4 = 24.0`.
- On the singular Schwarzschild-Vaidya control (`l_0 = 0`, `M = 3.0`), the Kretschmann invariant blows up as `48 M^2 / r^6`, reaching `4.32e26` at `r = 1e-4` (a ratio of `1.80e25` above Hayward's `24.0`).
- On the static control (`dM/du = 0`), `M_dyn` remains `3.0` and `E_bath = 0` for all 41 beats with `0` horizon disappearance.

## Machine-Checked Lean 4.35.0 Theorems

[`HyperbolicQLDPCScalingAndVaidyaHorizon.lean`](../code/proof/Vibe/HyperbolicQLDPCScalingAndVaidyaHorizon.lean) typechecks with zero errors, zero warnings, and zero axioms or `sorry` across five unconditional headline theorems:

1. `thm_hqvh_higher_order_covers_involution_free_and_euler_multiplicativity` exposes full universal group laws (left and right identity, associativity, left and right inverses), strict non-commutativity, and involution-freeness directly in its public statement for odd-order `Z_p |x|_u Z_q` and `Heis(Z/qZ)`, instantiates all five higher-order covers beyond `n = 8,208` (`13,392`, `15,984`, `18,000`, `18,576`, `22,320`), proves `chi(cover) = m * chi(base)`, and establishes the Poincare logical-dimension floor `b_2 = 26 m + 2 b_1 - 2`.
2. `thm_hqvh_outgoing_vaidya_einstein_flux_conservation` proves `M(u) + E_bath(u) = M(0)` and monotonicity directly from `HasDerivAt`, exact outgoing-Vaidya Einstein identity `G_{uu} = -2 M' / r^2 = 8 pi T_{uu}`, null energy positivity `0 <= T_{uu} <-> M' <= 0`, exact nullness `g(k, k) = 0` and normalization `g(l, k) = -1` for the ingoing radial null vector `k = d_u - (f_H / 2) d_r` and outgoing vector `l = d_r` together with the contraction `G_{ab} k^a k^b = G_{uu} - f_H G_{ur} = -G^r_u`, and the Hayward null-flux generalization.
3. `thm_hqvh_hayward_regular_core_critical_mass_and_schwarzschild_limit` proves `f_H(0) = 1`, `HasDerivAt (haywardLapse M l_0) 0 0`, subcritical global positivity (`M < M_crit => f_H(r) > 0` for all `r >= 0`), extremal coalescence at `r = sqrt(3) l_0`, supercritical Three-Horizon Admissibility (`0 < l_0 < R_in < sqrt(3) l_0 < R_out < 2 M`) via IVT, and exact `l_0 = 0` Schwarzschild reduction.
4. `thm_hqvh_hayward_kretschmann_finiteness_vs_schwarzschild_blowup` proves `K_H(M, l_0, 0) = 24 / l_0^4`, the global uniform ceiling `0 < K_H(M, l_0, r) <= 24 / l_0^4` for all `r >= 0`, exact `l_0 = 0` reduction `48 M^2 / r^6`, and unbounded divergence above every real `B` as `r -> 0+`.
5. `thm_hqvh_hyperbolic_bath_return_suppression_bound` bridges directly to `Vibe.thm_unconditional_cusp_shell_exp` (`cuspShell D >= 18^D`), proving exact summability and the cumulative tail bound `sum_{k >= 0} 1 / cuspShell(D_0 + k) <= (18 / 17) * 18^{-D_0}` together with arbitrary `epsilon > 0` suppression. Note that `Vibe.cuspShell D >= 18^D` bounds parabolic horosphere cusp shells (`1, 18, 330, 6034`) and strictly lower-bounds the simulated spherical Coxeter ball shells (`1, 24, 456, 8376`), so the same geometric tail ceiling applies conservatively to spherical Coxeter shells.

## Verification and Open Boundaries

Running the standalone verifier [`test/verify/hyperbolic-qldpc-scaling-and-vaidya-horizon.ts`](../test/verify/hyperbolic-qldpc-scaling-and-vaidya-horizon.ts) executes 344 deterministic assertions across 7 independent gates in under `50 ms` (covering both `results-full.json` and `results-smoke.json`, zero-dependency `Cargo.toml`, deterministic Rust source, raw JSON `-0.0` / non-finite hygiene, and open-source file hygiene) and kills `10 / 10` live perturbed-computation negative-control mutants.

Four scientific boundaries remain explicitly open and are flagged `false` in `results-full.json`:

- An asymptotic non-abelian power-law distance theorem `d = Theta(n^alpha)` with strictly positive `alpha > 0` for closed 4D hyperbolic manifolds is not proved.
- An infinite-volume (`n -> infinity`) circuit-level single-shot threshold theorem is not proved.
- A dual-symmetric compact 4D hyperbolic complex with constant-weight LDPC meta-checks on both `M_X` and `M_Z` simultaneously has not yet been constructed.
- The coupled Hayward-Vaidya horizon backreaction uses a continuum effective Hawking luminosity coupled by a unitary Givens emitter to the exact `{3,4,3,4}` bath walk rather than deriving gravitational collapse and evaporation directly from unmodified bare `U`.
