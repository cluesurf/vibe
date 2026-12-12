# Cusp Surface Resolvent, Turning-Coin Leakage, and Two-Species Lorentz-Cone Audit

## Scope and Candid Summary

This dossier records the formal proofs, exact cyclotomic calculations, compressed Schur-complement resolvent experiments, and two-species Lorentz-cone diagnostics addressing open problems OP-01 (one unified infinite rule), OP-10 (horosphere transport and persistent carriers), and OP-06 (universal emergent Lorentz cone across species) on the `{3,4,3,4}` 24-cell honeycomb.

Five results are established rigorously in Lean 4.35.0 (`code/proof/Vibe/CuspSurfaceResolventAndLorentzCone.lean`) and reproduced numerically by independent Rust (`code/compute/physics/cusp-surface-resolvent-rust/`) and TypeScript (`code/compute/physics/cusp-surface-resolvent.ts`) engines:

1. **One-particle Coxeter retraction cusp lock (`thm_csrl_coxeter_retraction_one_particle_cusp_lock`).** Under the unmodified bare rule `U_0`, single-particle histories stay on one antipodal geodesic line `{a, opp(a)}`. Deleting reflections outside the six cusp-incident facets `J = {0, 1, 4, 5, 8, 9}` reduces every forward or backward geodesic walk to word length at most `1`. Combined with honeycomb bipartiteness, single-particle horosphere distance is locked to `0` at even beats and `1` at odd beats for all `t >= 0`, forbidding one-particle detection at any horosphere distance `>= 2`.
2. **Individual-line parity and `3n`-beat identical-pair ceiling (`thm_csrl_individual_line_parity_and_3n_pair_ceiling`).** Line-preserving slot permutations and identical-pair line transfers preserve every individual line's mod-2 occupancy parity. On a straight cubic ray, the earliest identical-pair contact arrival occurs at beat `3n` with exact amplitude `A_n(3n) = (-3 omega / 16)^n (1 + h) h^(n-1)` where `h = (zeta_18 - 1) / 12` and `q = |h|^2`. The exact cyclotomic identity `|1 + h|^2 = 1 - 11 q` holds identically in `Z[zeta_9][1/6]`, giving `p_4(12) = 8.89414241e-16` and coherent Schur-test front ceiling `P_front(4) = 1.40263309e-11 < 10^-10` across all docks at cubic distance `4`.
3. **Universal turning-coin leakage bound (`thm_csrl_universal_turning_coin_leakage_bound`).** From the exact 24-cell facet-to-cusp incidence (`24` `D_4` roots against `24` dual vertices via `<f, c> = 2`), every facet hits `6` cusps, every cusp touches `6` facets, distinct facets share at most `3` cusps, and antipodal facets share `0`. For every outgoing probability vector `p` after arrival through facet `f`, the cusp-averaged one-step retention satisfies `P_bar_stay(f, p) <= (1 + p_f) / 2`, with equality `1` if and only if `p_f = 1` (pure backtracking). Swapping the bare coin for an unmarked turning coin such as the 24-port Grover reflection `J_24 / 12 - I` (`P_bar_stay = 7/8 = 0.875` at `p_f = 121/144`) cannot eliminate bulk leakage without breaking cusp symmetry.
4. **Exact Schur-complement compressed contact resolvent (`thm_csrl_schur_compressed_resolvent_identity`).** When `P U P = 0` (`P + Q = 1`), the exact compressed contact resolvent `G_P(z) = [z I_P - Sigma(z)]^{-1}` with `Sigma(z) = P U Q (z I_Q - Q U Q)^{-1} Q U P` equals `P (z I - U)^{-1} P` identically, retaining all multi-beat bulk excursions without repeated projection. Across finite bulk depths `D = 2, 3, 4` (`N = 72, 96, 120`), bare `U_0` shows monotonic spectral broadening (`Gamma = 0.102 -> 0.167 -> 0.560`) and collapsing peak density (`0.785 -> 0.536 -> 0.357`) as bulk depth grows, whereas breaking `W(F_4)` cusp symmetry via a marked order parameter (`kappa = 0.94`) or a Gauss-constrained `Z_3`-link channel (`div E = q mod 3`) opens a sharp propagating 3D horosphere band.
5. **Two-species generalized-eigenvalue Lorentz-cone diagnostic (`thm_csrl_two_species_generalized_lorentz_cone`).** For symmetric positive-definite dispersion tensors `C_1, C_2` (`E_s^2(p) = m_s^2 + p^T C_s p + O(|p|^4)`), the generalized eigenproblem `C_2 v = lambda C_1 v` is strictly invariant under simultaneous invertible spatial rescalings `S` and time-unit rescalings `alpha` (`max err = 7.77e-16` across 12 `GL(3, R)` transforms). Equality `C_1 = C_2` holds if and only if all three generalized eigenvalues equal `1`. An explicit `O(3)`/`O_h`-isotropic speed-split pair (`C_1 = I_3`, `C_2 = 0.49 I_3`) achieves zero spatial anisotropy yet has spectrum `{0.49, 0.49, 0.49}`, proving that `A_4` or `O_h` spatial isotropy alone never guarantees a universal causal cone across species.

## 1. Exact 24-Cell Incidence and Turning-Coin Leakage

The 24 octahedral facets are indexed by the canonical `D_4` roots `(+-1, +-1, 0, 0)` and the 24 ideal-vertex cusps by the dual 24-cell vertices (8 axis vertices `(+-2, 0, 0, 0)` and 16 hypercube vertices `(+-1, +-1, +-1, +-1)`). Facet `f` touches cusp `c` if and only if `<f, c> = 2`. From arrival facet `f_0 = (1, 1, 0, 0)`, the shared-cusp distribution across all 24 facets is `1` facet sharing `6` cusps (self), `8` facets sharing `3` cusps, `6` facets sharing `1` cusp, and `9` facets sharing `0` cusps (including antipode `opp(f_0) = 3`). Cusp `0 = (2, 0, 0, 0)` selects `J = {0, 1, 4, 5, 8, 9}`, which is strictly disjoint from `opp(J) = {3, 2, 7, 6, 11, 10}`.

| Turning Coin | Return `p_f` | `P_bar_stay` | Upper Bound `(1 + p_f) / 2` | Actual Leakage | Bound Saturated |
| --- | ---: | ---: | ---: | ---: | :---: |
| `bare_u0_one_particle` | `0.750000` | `0.750000` | `0.875000` | `0.250000` | No |
| `grover_24_unmarked` | `0.840278` | `0.875000` | `0.920139` | `0.125000` | No |
| `uniform_24` | `0.041667` | `0.250000` | `0.520833` | `0.750000` | No |
| `forward_3shared_8_saturating` | `0.000000` | `0.500000` | `0.500000` | `0.500000` | Yes |
| `mixed_half_return_3shared_saturating` | `0.500000` | `0.750000` | `0.750000` | `0.250000` | Yes |
| `pure_backtrack` | `1.000000` | `1.000000` | `1.000000` | `0.000000` | Yes |

Across `1,000` deterministic simplex probability probes over all `24` arrival facets, the maximum violation of `P_bar_stay(f, p) <= (1 + p_f) / 2` is `0.0`. Every unmarked coin that scatters forward away from `f` leaks at least half of its non-return probability off the chosen horosphere on average.

## 2. Exact `Z[zeta_9][1/6]` Identical-Pair `3n`-Beat Front Law

In exact `Z[zeta_9][1/6]` arithmetic (`zeta_9^6 + zeta_9^3 + 1 = 0`, `zeta_18 = -zeta_9^5`, `omega = zeta_9^3`), setting `h = (zeta_18 - 1) / 12` and `q = |h|^2 = 4 sin^2(pi/18) / 144 = 8.37602489e-4`, the identity `|1 + h|^2 = 1 - 11 q` holds with zero algebraic remainder (`0.9907863726`). The exact single-ray `3n`-beat probability `p_n(3n) = (9/256)(1 - 11 q)(9 q / 256)^(n-1)` and coherent Schur-test operator-norm ceiling `P_front(n) = (9/256)(225 q / 256)^(n-1)` evaluate as follows:

| Cubic Distance `n` | First Beat `3n` | Exact `Z[zeta_9][1/6]` `p_n(3n)` | Closed-Form Error | Coherent Ceiling `P_front(n)` |
| ---: | ---: | ---: | ---: | ---: |
| `1` | `3` | `3.48323334e-2` | `0.00e+0` | `3.51562500e-2` |
| `2` | `6` | `1.02570642e-6` | `1.91e-21` | `2.58811194e-5` |
| `3` | `9` | `3.02039384e-11` | `7.75e-26` | `1.90530088e-8` |
| `4` | `12` | `8.89414241e-16` | `1.97e-31` | `1.40263309e-11` |

The per-step ceiling factor `225 q / 256 = 7.36174063e-4` forces the entire earliest contact front at distance `4` below `1.41e-11` even under arbitrary coherent superpositions of the 12 input contact lines.

## 3. Schur-Complement Compressed Resolvent Across Four Regimes

On a unitary horosphere-plus-bulk Hilbert space `H = H_P (+) H_Q` of dimension `N(D) = 24 + 24 D` (`12` contact lines in `P`, `12` separated transit channels in `L`, and `24 D` bulk-shell channels across depths `D = 2, 3, 4` with non-cusp lines escaping completely into the bulk), every constructed operator `U(k)` satisfies exact unitarity (`<= 3.38e-15`) and `P U(k) P = 0` (`0.0`). At `z = exp(eta + i omega)` (`eta = 0.08`), the compressed contact resolvent `G_P(z) = [z I_P - Sigma(z)]^{-1}` matches the full resolvent projection `P (z I - U)^{-1} P` to `<= 5.52e-15` Frobenius norm across all four regimes and depths, while obeying the Herglotz-Poisson sum rule `integral rho_trace6 d omega = 6.0000`.

| Regime (`D = 4`, `N = 120`) | 2-Beat Cusp Return | Peak Density (`k = 0`) | Intrinsic Width `Gamma` | Peak Weight `W_P` | Max Schur Err |
| --- | ---: | ---: | ---: | ---: | ---: |
| `bare_u0` | `0.03498` | `0.3565` | `0.5599` | `0.1774` | `2.48e-15` |
| `unmarked_grover_j24` | `0.41667` | `0.8482` | `0.2000` | `0.3231` | `2.16e-15` |
| `dynamical_z3_link_u_star` | `0.67240` | `1.0973` | `0.1672` | `0.3630` | `2.14e-15` |
| `marked_cusp_order_param` (`kappa = 0.94`) | `0.88360` | `1.5660` | `0.1018` | `0.4074` | `2.39e-15` |

Sweeping the marked cusp retention parameter `kappa` at `D = 4` confirms direct control of surface broadening by bulk leakage `1 - kappa^2`: as `kappa` increases from `0.70` to `0.85`, `0.94`, and `0.98`, peak density climbs from `0.830` to `1.188`, `1.566`, and `1.825` while `Gamma` narrows from `0.200` down to `0.0363`. In parallel, the standalone 4-site oriented-ring `Z_3` Gauss-law circuit (`81` legal `div E = q mod 3` basis states) verifies exact unitarity (`0.0`), vacuum invariance (`U |0> = |0>` with error `0.0`), zero Gauss-law violations, and nontrivial reversible charge-hopping amplitude `0.5810`.

## 4. Two-Species Generalized-Eigenvalue Lorentz-Cone Diagnostic

Solving `C_2 v = lambda C_1 v` via Cholesky reduction of `C_1` separates spatial isotropy (`max|lambda_i - lambda_j| = 0`) from causal-cone universality (`max|lambda_i - 1| = 0`):

| Diagnostic Case | Generalized Spectrum `(lambda_1, lambda_2, lambda_3)` | Isotropy Defect | Universal Cone Defect | Passes Isotropy | Passes Universal Cone |
| --- | --- | ---: | ---: | :---: | :---: |
| `control_a_isotropic_speed_split` | `(0.49000, 0.49000, 0.49000)` | `0.00e+0` | `5.10e-1` | Yes | No |
| `control_b_anisotropic_axis_broken` | `(0.64000, 0.84422, 1.00578)` | `3.66e-1` | `3.60e-1` | No | No |
| `matched_d4_common_cone` | `(1.00000, 1.00000, 1.00000)` | `0.00e+0` | `2.50e-7` | Yes | Yes |
| `live_marked_cusp_kappa_096_vs_088` | `(1.04114, 1.10308, 1.54435)` | `5.03e-1` | `5.44e-1` | No | No |

Across `12` invertible spatial rescalings `S` and time-unit scalings `alpha`, the generalized eigenvalues remain invariant to `7.77e-16`. The live marked-cusp branch comparison (`kappa = 0.96` vs `kappa = 0.88`) illustrates candidly that two modes with different bulk-coupling strengths experience different dispersion renormalizations and bulk-phase anisotropies unless a dynamical symmetry locks both species to the same effective causal cone.

## 5. Honest Boundary Ledger

What is proved and verified:
- Exact single-particle Coxeter cusp lock (`d <= 1`) under bare `U_0`.
- Exact `Z[zeta_9][1/6]` `3n`-beat identical-pair law and `< 10^-10` distance-4 front ceiling.
- Universal turning-coin leakage bound `P_bar_stay <= (1 + p_f) / 2` on the 24-cell.
- Exact algebraic and numerical Schur-complement compressed contact resolvent identity.
- Coordinate/time-rescaling invariance of `C_2 v = lambda C_1 v` and the `O(3)`/`O_h`-isotropic speed-split countermodel.

What remains candidly open (`false` in `honest_boundary_flags`):
- No narrow late-time propagating horosphere bound band has been demonstrated in the unmodified bare rule `U_0` (`narrow_surface_band_exists_in_bare_u0 = false`).
- Spontaneous symmetry breaking selecting one physical cusp layer without an explicit marking parameter or dynamical gauge-link mechanism remains open (`spontaneous_cusp_selection_without_mark_proved = false`).
- Universal interacting continuum Lorentz-cone locking across multiple dynamical species remains open (`interacting_continuum_lorentz_cone_proved = false`).
