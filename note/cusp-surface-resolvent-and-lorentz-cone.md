# Cusp Surface Resolvent, Turning-Coin Leakage, and Two-Species Lorentz-Cone Audit

## Scope and Candid Summary

This dossier records the formal proofs, exact cyclotomic calculations, compressed Schur-complement resolvent experiments (including an explicit absorbing-bulk boundary control and a genuine $`Z_3`$ Gauss-constrained link-matter resolvent), and two-species Lorentz-cone diagnostics addressing open problems OP-01 (one unified infinite rule), OP-10 (horosphere transport and persistent carriers), and OP-06 (universal emergent Lorentz cone across species) on the $`\{3,4,3,4\}`$ 24-cell honeycomb.

Five results are established rigorously in Lean 4.35.0 (`code/proof/Vibe/CuspSurfaceResolventAndLorentzCone.lean`) and reproduced numerically by independent Rust (`code/compute/physics/cusp-surface-resolvent-rust/`) and TypeScript (`code/compute/physics/cusp-surface-resolvent.ts`) engines:

1. **One-particle Coxeter retraction cusp lock (`thm_csrl_coxeter_retraction_one_particle_cusp_lock`).** Under the unmodified bare rule $`U_0`$, single-particle histories stay on one antipodal geodesic line $`\{a, opp(a)\}`$. Deleting reflections outside the six cusp-incident facets $`J = \{0, 1, 4, 5, 8, 9\}`$ reduces every forward or backward geodesic walk to word length at most 1. Combined with honeycomb bipartiteness, single-particle horosphere distance is locked to 0 at even beats and 1 at odd beats for all $`t \ge 0`$, forbidding one-particle detection at any horosphere distance ≥ 2.
2. **Individual-line parity and `3n`-beat identical-pair ceiling (`thm_csrl_individual_line_parity_and_3n_pair_ceiling`).** Line-preserving slot permutations and identical-pair line transfers preserve every individual line's mod-2 occupancy parity. On a straight cubic ray, the earliest identical-pair contact arrival occurs at beat `3n` with exact amplitude `A_n(3n) = (-3 omega / 16)^n (1 + h) h^(n-1)` where $`h = (zeta_{18} - 1) / 12`$ and $`q = |h|^2`$. The exact cyclotomic identity $`|1 + h|^2 = 1 - 11 q`$ holds identically in $`Z[zeta_9][1/6]`$, giving $`p_4(12) = 8.89414241 \times 10^{-16}`$ and coherent Schur-test front ceiling $`P_{\mathrm{front}}(4) = 1.40263309 \times 10^{-11} < 10^-10`$ across all docks at cubic distance 4.
3. **Universal turning-coin leakage bound (`thm_csrl_universal_turning_coin_leakage_bound`).** From the exact 24-cell facet-to-cusp incidence (24 $`D_4`$ roots against 24 dual vertices via `<f, c> = 2`), every facet hits 6 cusps, every cusp touches 6 facets, distinct facets share at most 3 cusps, and antipodal facets share 0. For every outgoing probability vector $`p`$ after arrival through facet $`f`$, the cusp-averaged one-step retention satisfies $`P_{\mathrm{bar},\mathrm{stay}}(f, p) \le (1 + p_f) / 2`$, with equality 1 if and only if $`p_f = 1`$ (pure backtracking). Swapping the bare coin for an unmarked turning coin such as the 24-port Grover reflection $`J_{24} / 12 - I`$ ($`P_{\mathrm{bar},\mathrm{stay}} = 7/8 = 0.875`$ at $`p_f = 121/144`$) cannot eliminate bulk leakage without breaking cusp symmetry.
4. **Exact Schur-complement compressed contact resolvent (`thm_csrl_schur_compressed_resolvent_identity`).** When $`P U P = 0`$ ($`P + Q = 1`$), the exact compressed contact resolvent $`G_P(z) = [z I_P - Sigma(z)]^{-1}`$ with $`Sigma(z) = P U Q (z I_Q - Q U Q)^{-1} Q U P`$ equals $`P (z I - U)^{-1} P`$ identically, retaining all multi-beat bulk excursions without repeated projection. Under an absorbing-bulk boundary control that eliminates finite-depth periodic wrap-around echoes (`||K_{D+2}||_F`), bare $`U_0`$ broadens heavily ($`Gamma_{\mathrm{abs}} = 0.6175`$, $`peak_{\mathrm{density}} = 0.3234`$, $`W_P = 0.1878`$), whereas breaking $`W(F_4)`$ cusp symmetry via a marked order parameter ($`kappa = 0.94`$, $`Gamma_{\mathrm{abs}} = 0.0384`$, $`peak_{\mathrm{density}} = 1.5909`$) or imposing dynamical $`Z_3`$ Gauss-constrained electric-string tension ($`div E = q mod 3`$, $`[U, G_v] = 0.0`$) sharpens the horosphere contact mode while preserving causal group velocity $`|v_g| \le 1`$.
5. **Two-species generalized-eigenvalue Lorentz-cone diagnostic (`thm_csrl_two_species_generalized_lorentz_cone`).** For symmetric positive-definite dispersion tensors $`C_1, C_2`$ ($`E_s^2(p) = m_s^2 + p^T C_s p + O(|p|^4)`$), the generalized eigenproblem $`C_2 v = lambda C_1 v`$ is strictly invariant under simultaneous invertible spatial rescalings $`S`$ and time-unit rescalings `alpha` ($`\max \mathrm{err} = 7.77 \times 10^{-16}`$ across 12 $`\mathrm{GL}(3, R)`$ transforms). Equality $`C_1 = C_2`$ holds if and only if all three generalized eigenvalues equal 1. Lean proves an exact rational $`O(3)`$/$`O_h`$-isotropic speed-split countermodel at $`C_1 = I_3`$, $`C_2 = (1/4) I_3`$ ($`c_2 = 0.5 c_1`$, spectrum $`\{1/4, 1/4, 1/4\}`$), while Rust tests $`C_1 = I_3`$, $`C_2 = 0.49 I_3`$ ($`c_2 = 0.7 c_1`$, spectrum $`\{0.49, 0.49, 0.49\}`$) and extracts a live $`O_h`$-isotropic speed split (`[0.9375, 0.9375, 0.9375]`, isotropy defect $`1.44 \times 10^{-15}`$) directly from two absorbing-bulk marked-cusp resolvent branches ($`kappa = 0.96`$ vs 0.88).

## 1. Exact 24-Cell Incidence and Turning-Coin Leakage

The 24 octahedral facets are indexed by the canonical $`D_4`$ roots `(+-1, +-1, 0, 0)` and the 24 ideal-vertex cusps by the dual 24-cell vertices (8 axis vertices `(+-2, 0, 0, 0)` and 16 hypercube vertices `(+-1, +-1, +-1, +-1)`). Facet $`f`$ touches cusp $`c`$ if and only if `<f, c> = 2`. From arrival facet $`f_0 = (1, 1, 0, 0)`$, the shared-cusp distribution across all 24 facets is 1 facet sharing 6 cusps (self), 8 facets sharing 3 cusps, 6 facets sharing 1 cusp, and 9 facets sharing 0 cusps (including antipode $`opp(f_0) = 3`$). Cusp $`0 = (2, 0, 0, 0)`$ selects $`J = \{0, 1, 4, 5, 8, 9\}`$, which is strictly disjoint from $`opp(J) = \{3, 2, 7, 6, 11, 10\}`$.

| Turning Coin | Return $`p_f`$ | `P_bar_stay` | Upper Bound $`(1 + p_f) / 2`$ | Actual Leakage | Bound Saturated |
| --- | ---: | ---: | ---: | ---: | :---: |
| `bare_u0_one_particle` | 0.750000 | 0.750000 | 0.875000 | 0.250000 | No |
| `grover_24_unmarked` | 0.840278 | 0.875000 | 0.920139 | 0.125000 | No |
| $`uniform_{24}`$ | 0.041667 | 0.250000 | 0.520833 | 0.750000 | No |
| `forward_3shared_8_saturating` | 0.000000 | 0.500000 | 0.500000 | 0.500000 | Yes |
| `mixed_half_return_3shared_saturating` | 0.500000 | 0.750000 | 0.750000 | 0.250000 | Yes |
| `pure_backtrack` | 1.000000 | 1.000000 | 1.000000 | 0.000000 | Yes |

Across 1,000 deterministic simplex probability probes over all 24 arrival facets, the maximum violation of $`P_{\mathrm{bar},\mathrm{stay}}(f, p) \le (1 + p_f) / 2`$ is 0.0. Every unmarked coin that scatters forward away from $`f`$ leaks at least half of its non-return probability off the chosen horosphere on average.

## 2. Exact $`Z[zeta_9][1/6]`$ Identical-Pair `3n`-Beat Front Law

This section evaluates the exact closed-form $`Z[zeta_9][1/6]`$ recurrence (`A_n(3n) = (-3 omega / 16)^n (1 + h) h^(n-1)` and Schur-test operator-norm ceiling $`P_{\mathrm{front}}(n) = (9/256)(225 q / 256)^{(n-1)}`$, matching `vibe-cusp-check.mjs`) rather than running a full 12-beat microscopic two-particle lattice simulation on $`\{3,4,3,4\}`$. In exact $`Z[zeta_9][1/6]`$ arithmetic ($`zeta_9^6 + zeta_9^3 + 1 = 0`$, $`zeta_{18} = -zeta_9^5`$, $`omega = zeta_9^3`$), setting $`h = (zeta_{18} - 1) / 12`$ and $`q = |h|^2 = 4 \sin^2(pi/18) / 144 = 8.37602489 \times 10^{-4}`$, the identity $`|1 + h|^2 = 1 - 11 q`$ holds with zero algebraic remainder (0.9907863726).

| Cubic Distance $`n`$ | First Beat `3n` | Exact $`Z[zeta_9][1/6]`$ `p_n(3n)` | Closed-Form Error | Coherent Ceiling $`P_{\mathrm{front}}(n)`$ |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 3 | $`3.48323334 \times 10^{-2}`$ | $`0.00 \times 10^{+0}`$ | $`3.51562500 \times 10^{-2}`$ |
| 2 | 6 | $`1.02570642 \times 10^{-6}`$ | $`1.91 \times 10^{-21}`$ | $`2.58811194 \times 10^{-5}`$ |
| 3 | 9 | $`3.02039384 \times 10^{-11}`$ | $`7.75 \times 10^{-26}`$ | $`1.90530088 \times 10^{-8}`$ |
| 4 | 12 | $`8.89414241 \times 10^{-16}`$ | $`1.97 \times 10^{-31}`$ | $`1.40263309 \times 10^{-11}`$ |

The per-step ceiling factor $`225 q / 256 = 7.36174063 \times 10^{-4}`$ forces the entire earliest contact front at distance 4 below $`1.41 \times 10^{-11}`$ even under arbitrary coherent superpositions of the 12 input contact lines.

## 3. Schur-Complement Compressed Resolvent Across Four Regimes and Absorbing Bulk Control

We construct $`O_h`$-symmetric horosphere-plus-bulk operators $`U(k)`$ on $`H = H_P (+) H_Q`$ across bulk depths $`D = 2, 3, 4`$ ($`N = 72, 96, 120`$ for $`bare_{\mathrm{u0}}`$, `unmarked_grover_j24`, and `marked_cusp_order_param`, and $`N = 108, 144, 180`$ for the genuine $`Z_3`$ Gauss-constrained link-matter model `dynamical_z3_gauss_resolvent`). Every unitary operator satisfies exact unitarity ($`unitarity_{\mathrm{err}} \le 3.29 \times 10^{-15}`$, observed max $`3.2808 \times 10^{-15}`$), exact vanishing contact block $`P U(k) P = 0`$ (0.0), exact Schur-complement identity `max ||G_P(z) - P(z I - U)^{-1} P||_F <= 7.32e-15` (observed max $`7.3103 \times 10^{-15}`$), exact Herglotz-Poisson sum rule $`integral rho_{\mathrm{trace6}} d omega = 6.0000`$, and causal branch tracking ($`|v_g| \le 1.0`$; in periodic-depth mode `branch_continuity_maintained` is `false` for `marked_cusp_order_param` at $`D = 3, 4`$ and `unmarked_grover_j24` at $`D = 3`$ due to finite-depth cavity crossings, while absorbing-bulk control removes the cavity echoes).

**Periodic-bulk wrap-around disclosure and absorbing-bulk control.** The unitary finite-depth models for $`bare_{\mathrm{u0}}`$, `unmarked_grover_j24`, and `marked_cusp_order_param` use a periodic-depth toy bulk (`B_D -> B_1`), which creates a wrap-around echo `||K_{D+2}||_F ~ 2.45 - 2.64` at step `D + 2`. In $`bare_{\mathrm{u0}}`$, that small finite-ring echo creates an artificial standing cavity spike ($`Gamma_{\mathrm{periodic}} = 0.0186`$ at $`D = 4`$). Turning on the **absorbing-bulk boundary control** (damping outward transitions leaving the deepest bulk shell $`d = D - 1`$ inside `Q U Q` while preserving exact Schur-complement identity to $`\le 2.56 \times 10^{-15}`$) suppresses the `D + 2` echo and exposes the true open-bulk behavior:

| Regime ($`D = 4`$, Absorbing Bulk Control) | Periodic Echo $`\Vert \Vert K_{echo}\Vert \Vert _F`$ | Absorbing Echo $`\Vert \Vert K_{echo}\Vert \Vert _F`$ | Peak Density ($`k = 0`$) | Linear-Interp `Gamma_abs` | Peak Weight $`W_P`$ | Causal $`\max \vert v_g\vert`$ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| $`bare_{\mathrm{u0}}`$ | 2.6414 | 0.2298 | 0.3234 | 0.6175 | 0.1878 | 0.6866 |
| `unmarked_grover_j24` | 2.5084 | 0.0830 | 0.8495 | 0.1786 | 0.3214 | 0.9259 |
| `dynamical_z3_gauss_resolvent` ($`g_{\mathrm{conf}} = 1.15`$) | 0.3836 | 0.3501 | 0.8458 | 0.1728 | 0.3212 | 0.7828 |
| `marked_cusp_order_param` ($`kappa = 0.94`$) | 2.4529 | 0.0156 | 1.5909 | 0.0384 | 0.4066 | 0.8020 |

Under the absorbing bulk, $`bare_{\mathrm{u0}}`$ retains zero narrow surface band ($`Gamma_{\mathrm{abs}} = 0.6175`$, `16.1x` wider than `marked_cusp_order_param` at 0.0384, with `4.9x` lower peak density). Sweeping the marked cusp retention parameter `kappa` at $`D = 4`$ (with linear half-maximum interpolation eliminating discrete grid staircasing) yields strictly monotonic narrowing: `kappa = 0.70 -> Gamma = 0.1832`, `0.85 -> 0.0941`, `0.94 -> 0.0384`, and `0.98 -> 0.0148` (with peak density climbing `0.8358 -> 1.1993 -> 1.5909 -> 1.8436`).

**Genuine dynamical $`Z_3`$ Gauss-constrained link-matter resolvent.** Rather than re-using an ad-hoc retention parameter, `dynamical_z3_gauss_resolvent` evolves a coupled mobile +1 charge and dynamical $`Z_3`$ link register $`(E_{\mathrm{plaq}}, E_1, \text{–}., E_D)`$ on the 180-state physical Hilbert space ($`D = 4`$, $`dim_p = 18 = 3`$ closed-loop plaquette flux sectors times 6 horosphere ports) obeying $`div E(v) = q(v) (mod 3)`$ at every vertex $`v = 0\text{–}4`$. Bulk excursions use the unmarked 50/50 bare-geometry radial splitter ($`r_{\mathrm{geom}} = 1 / sqrt(2)`$) while dynamically laying down a $`Z_3`$ electric flux string ($`E_1 = \text{–}. = E_d = 2 = -1 mod 3`$) with electric confinement phase $`\exp(i g_{\mathrm{conf}} (sum E_j^2 + E_{\mathrm{plaq}}^2))`$ and magnetic plaquette mixing $`U_B(g_{\mathrm{mag}} = 0.35)`$. Explicit augmentation by an illegal $`G_v = 1`$ spectator sector verifies `max ||[U_ext, G_v]||_F = 0.0`, 0 Gauss-law violations, and `max_schur_identity_err = 4.22e-15`. Sweeping `g_conf` from 0.00 to 0.50, 1.15, and 1.80 at fixed unmarked $`r_{\mathrm{geom}} = 1 / sqrt(2)`$ under absorbing bulk raises horosphere peak density monotonically from 0.6342 to 0.7677, 0.8458, and 0.8862 (`W_P: 0.2359 -> 0.3343`). In parallel, the companion 4-site oriented-ring $`Z_3`$ Gauss circuit (81 legal states) confirms $`unitarity_{\mathrm{err}} = 0.0`$, `vacuum_fixed_err = 0.0`, 0 Gauss violations, and reversible charge-hopping amplitude 0.5810.

## 4. Two-Species Generalized-Eigenvalue Lorentz-Cone Diagnostic

Solving $`C_2 v = lambda C_1 v`$ via Cholesky reduction of $`C_1`$ separates spatial isotropy ($`\max|lambda_i - lambda_j| = 0`$) from causal-cone universality ($`\max|lambda_i - 1| = 0`$). Note that the Lean theorem proves the exact rational $`O(3)`$/$`O_h`$-isotropic speed-split countermodel at $`C_2 = (1/4) I_3`$ ($`c_2 = 0.5 c_1`$), whereas the Rust numerical control tests $`C_2 = 0.49 I_3`$ ($`c_2 = 0.7 c_1`$):

| Diagnostic Case | Generalized Spectrum $`(lambda_1, lambda_2, lambda_3)`$ | Isotropy Defect | Universal Cone Defect | Passes Isotropy | Passes Universal Cone |
| --- | --- | ---: | ---: | :---: | :---: |
| `control_a_isotropic_speed_split` ($`c_2 = 0.7 c_1`$) | `(0.49000, 0.49000, 0.49000)` | $`0.00 \times 10^{+0}`$ | $`5.10 \times 10^{-1}`$ | Yes | No |
| `control_b_anisotropic_axis_broken` | `(0.64000, 0.84422, 1.00578)` | $`3.66 \times 10^{-1}`$ | $`3.60 \times 10^{-1}`$ | No | No |
| `matched_d4_common_cone` | `(1.00000, 1.00000, 1.00000)` | $`0.00 \times 10^{+0}`$ | $`2.50 \times 10^{-7}`$ | Yes | Yes |
| `live_marked_cusp_kappa_096_vs_088` ($`D = 3`$, absorbing) | `(0.93750, 0.93750, 0.93750)` | $`1.44 \times 10^{-15}`$ | $`6.25 \times 10^{-2}`$ | Yes | No |

Across 12 invertible spatial rescalings $`S`$ and time-unit scalings `alpha`, the generalized eigenvalues remain invariant to $`7.77 \times 10^{-16}`$. In the $`O_h`$-symmetric live absorbing-bulk extraction (subtracting the live measured $`peak_{\mathrm{omega}}(0)`$ with causal branch tracking), both $`kappa = 0.96`$ ($`C_1 = 0.6416 I_3`$) and $`kappa = 0.88`$ ($`C_2 = 0.6015 I_3`$) achieve exact spatial isotropy ($`1.44 \times 10^{-15}`$) yet exhibit a 6.25% speed-squared split ($`lambda = 0.9375`$), directly demonstrating live from the Schur resolvent that spatial isotropy alone does not lock different bulk-coupled species to a single universal causal cone.

## 5. Honest Boundary Ledger

What is proved and verified:
- Exact single-particle Coxeter cusp lock ($`d \le 1`$) under bare $`U_0`$.
- Exact $`Z[zeta_9][1/6]`$ `3n`-beat identical-pair recurrence evaluation and $`< 10^-10`$ distance-4 front ceiling.
- Universal turning-coin leakage bound $`P_{\mathrm{bar},\mathrm{stay}} \le (1 + p_f) / 2`$ on the 24-cell.
- Exact algebraic and numerical Schur-complement compressed contact resolvent identity across both periodic-toy and absorbing-bulk controls, plus a genuine 180-state $`Z_3`$ Gauss-constrained link-matter resolvent ($`[U, G_v] = 0.0`$, 0 violations).
- Coordinate/time-rescaling invariance of $`C_2 v = lambda C_1 v`$, the exact $`O(3)`$/$`O_h`$-isotropic speed-split countermodel ($`(1/4) I_3`$ in Lean, $`0.49 I_3`$ in Rust), and the live $`O_h`$-isotropic speed-split extraction ($`0.9375 I_3`$) from two marked-cusp resolvent branches.

What remains candidly open (`false` in `honest_boundary_flags`):
- No narrow late-time propagating horosphere bound band has been demonstrated in the unmodified bare rule $`U_0`$ (`narrow_surface_band_exists_in_bare_u0 = false`).
- Spontaneous symmetry breaking selecting one physical cusp layer without an explicit marking parameter or dynamical gauge-link mechanism remains open (`spontaneous_cusp_selection_without_mark_proved = false`).
- Universal interacting continuum Lorentz-cone locking across multiple dynamical species remains open (`interacting_continuum_lorentz_cone_proved = false`).
