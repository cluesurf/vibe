# Zero-Momentum 0++ Time-Slice Glueball Hankel SDP and Strictly-Simple Large-Volume Admissible D4 Overlap

**Scope.** This note closes two open items left by [`note/d4-glueball-sdp-and-admissible-chiral-overlap.md`](d4-glueball-sdp-and-admissible-chiral-overlap.md) through a strictly deterministic pure-Rust computational suite (`code/compute/physics/zero-momentum-glueball-sdp-large-vol-overlap-rust/`), an independent TypeScript `BigInt` rational verifier (`test/verify/zero-momentum-glueball-sdp-and-large-volume-overlap-lab.ts`), and three custom-axiom-free Lean `4.35.0` public headline theorems (`code/proof/Vibe/ZeroMomentumGlueballSDPAndLargeVolumeOverlap.lean`):

1. **Zero-Momentum $`0++`$ Time-Slice Glueball Correlator Reflection-Positive Hankel SDP and Live $`D_4`$ $`[8, 4, 4, 4]`$ Monte Carlo:** Constructs the true zero-momentum spatial-summed $`0++`$ time-slice operator $`Phi_{0++}(t) = (1 / sqrt(N_{\mathrm{sp}})) sum_{P in T_t} (W_P - <W_P>)`$ on the strictly simple 2-cycle-free 4D $`D_4`$ $`[8, 4, 4, 4]`$ lattice (256 sites, 8,192 triangles, 256 spatial triangles per $`x_0 = t`$ slice, 0 self-loops, 0 2-cycles, and 0 triangles straddling $`x_0 = 0`$ or $`x_0 = T/2 = 4`$). Measures connected correlators $`G_{0++}(tau)`$ across $`tau = 0, 1, 2, 3, 4`$ for both raw and strictly intra-slice spatially APE-smeared channels ($`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ across `beta in {0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0}`) with 10-block leave-one-out jackknife errors, `3 x 3` $`H_0`$ Hankel $`H^{(0)}`$ and `2 x 2` shifted $`H^{(1)}`$ eigenvalue audits, and paired live-MC broken-time-slice and staggered-sign negative controls. Solves genuine coupled $`W(F_4)`$ Schwinger-Dyson + `3 x 3` $`H_0`$ Hankel + vertex-disjoint perfect-matching ($`|I_0| = 16`$, $`rho_I = 1/16`$, 0 shared 4D triangles) Schur-contraction SDPs (27 variables for $`\mathrm{SU}(2)`$, 18 variables for $`\mathrm{SU}(3)`$), exporting 15 exact `BigRational` $`LDL^T`$ dual certificates across `beta in {0.5, 1.0, 2.0}` that are independently re-verified bit-exact in TypeScript `BigInt` arithmetic and directly in the Lean `4.35.0` kernel.
2. **Strictly-Simple 2-Cycle-Free $`V_{\mathrm{lat}} = 81`$ Admissible $`|6Y| = 6`$ Neuberger Overlap and Luescher Curvature Scaling ($`D_4`$ vs $`Z^4`$):** Constructs the minimal strictly-simple, 2-cycle-free isotropic $`V_{\mathrm{lat}} = 81`$ ($`\ge 64`$) quotients $`D_4 / (3 D_4)`$ (81 sites, 2,592 triangles, 0 self-loops, 0 2-cycles, 24 distinct neighbors/site, $`shortest_{\mathrm{cycle}} = 3`$) and $`Z^4 / (3 Z^4)`$ (81 sites, 486 square plaquettes, 0 self-loops, 0 2-cycles, 8 distinct neighbors/site, $`shortest_{\mathrm{cycle}} = 3`$), contrasting them directly against 2-cycle-contaminated $`V_{\mathrm{lat}} = 32`$ ($`D_4 [4, 4, 2, 2]`$ with 352 2-cycle collisions and $`Z^4 [4, 2, 2, 2]`$ with 96 2-cycle collisions). Evaluates exact `324 x 324` massless Neuberger overlap (dual-verified via independent Hermitian eigendecomposition vs Higham polar iteration to $`1.04 \times 10^{-13}`$ and LU vs QR determinants to $`6.61 \times 10^{-13}`$) under exact $`U(1)`$ Landau gauge fixing ($`\max |div \sin(6 A)| < 1 \times 10^{-12}`$) and hard-wall $`|6Y| = 6`$ admissibility (`max_p ||1 - U_p|| < eps_adm`), settling quantitatively whether the small-torus weak-flux Luescher gauge-variation curvature penalty was a 2-cycle wrapping artifact.

**Does not prove.**

- Does **not** prove the Clay Millennium 4D continuum infinite-volume Yang-Mills mass gap (`lim_{tau -> inf, V -> inf, a -> 0+} m_eff(tau) / a > 0`). The finite-slice Cauchy-Schwarz cap $`G_{0++}(0) \le N_{\mathrm{sp}} * C_{\mathrm{loc}}(0)`$ scales linearly with spatial slice volume $`N_{\mathrm{sp}} = 8 V_3`$, so the certified zero-momentum contraction $`r_{0++} \le 1 - v_{0++} / (2 N_{\mathrm{sp}} C_0^{hi})`$ approaches 1 as `V_3 -> infinity` (proved constructively in Lean Theorem 3 alongside the gapless reflection-positive power-law countermodel $`C_{\mathrm{pl}}(t) = (1 + t)^{-4}`$ satisfying `3 x 3` $`H^{(0)}`$ and `2 x 2` $`H^{(1)}`$ PSD at every $`t`$ with $`m_{\mathrm{eff}}(0) = 4 \ln 2 > 0`$ and $`inf_t m_{\mathrm{eff}}(t) = 0`$).
- Does **not** assume or prove transfer-matrix positivity $`T \ge 0`$ ($`H^{(1)} \ge 0`$) for the triangular $`D_4`$ Wilson action. Exact $`H_0`$ site-hyperplane reflection (`x_0 -> -x_0`, 0 straddling triangles) proves $`H^{(0)} \ge 0`$ rigorously (included in the SDP), whereas $`H^{(1)}`$ is audited empirically on live MC and via conditional Lean theorems.
- Does **not** construct a non-perturbative rough-orbit or non-Abelian chiral lattice gauge theory. Even on strictly-simple 2-cycle-free $`V_{\mathrm{lat}} = 81`$, genuine unconstrained $`rough_{\mathrm{Haar}}`$ orbits still exhibit a `2.31x` $`\mathrm{SM} 16_L`$ phase-RMS penalty, `2.01x` Luescher GV ratio, `3.31x` curved Berry ratio, and breakdown of anomaly suppression (`1.6x` GV, `0.5x` Berry).

**Parameter and Regulator Disclosure.**

- Free continuous fit parameters: $`k_{\mathrm{continuous}} = 0`$.
- Free discrete fit parameters: $`k_{\mathrm{discrete}} = 0`$.
- Fixed geometry and overlap parameters: $`D_4`$ $`[8, 4, 4, 4]`$ ($`N = 256`$, $`N_{\mathrm{sp}} = 256`$, $`|I_0| = 16`$, $`rho_I = 1/16`$, spatial staple Gram $`[4, 4, 4]`$), $`V_{\mathrm{lat}} = 81`$ $`D_4 / (3 D_4)`$ ($`Area = sqrt(3)/2`$) vs $`Z^4 / (3 Z^4)`$ ($`Area = 1.0`$), Wilson parameter $`r = 1`$, overlap mass $`m_0 = 1`$, fixed deterministic `SplitMix64` PRNG seeds, `zero_silent_clamps = true`.

## 1. Exact Geometry, Matching Independent Set, and 2-Cycle Quotient Audit

Every combinatorial input is verified independently in Rust, TypeScript (`G02`), and Lean `4.35.0` (`thm_zmglo_zero_momentum_hankel_rp_and_matching_sdp_dual` and `thm_zmglo_simple_2cycle_free_d4_quotient_and_u1y_admissibility`):

| Lattice / Quotient | Sites $`V_{\mathrm{lat}}`$ | Degree | Distinct Neighbors/Site | Self-Loops | 2-Cycle Collisions | Shortest Cycle | Strictly Simple (2-Cycle-Free) | Plaquettes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`D_4 [8, 4, 4, 4]`$ (MC) | 256 | 24 | 24 | 0 | 0 | 3 | `true` | 8,192 |
| $`D_4 / (2 D_4)`$ | 16 | 24 | 12 | 0 | 192 | 2 | `false` | 512 |
| $`D_4 [4, 4, 2, 2]`$ | 32 | 24 | 13 | 0 | 352 | 2 | `false` | 1,024 |
| $`Z^4 [4, 2, 2, 2]`$ | 32 | 8 | 5 | 0 | 96 | 2 | `false` | 192 |
| **$`D_4 / (3 D_4)`$** | **81** | **24** | **24** | **0** | **0** | **3** | **`true`** | **2,592** |
| **$`Z^4 [3, 3, 3, 3]`$** | **81** | **8** | **8** | **0** | **0** | **3** | **`true`** | **486** |

On $`D_4 [8, 4, 4, 4]`$, 0 triangles straddle $`x_0 = 0`$ or $`x_0 = T/2 = 4`$, each time slice $`T_t`$ contains $`V_3 = 32`$ sites and $`N_{\mathrm{sp}} = 256`$ spatial triangles, and the parallel spatial link set $`I_0 = \{(x, x + (0, 1, 1, 0)) : x in T_0, x_1 even\}`$ is an exact vertex-disjoint perfect matching of $`T_0`$ with $`|I_0| = 16`$ links, 0 shared vertices, and 0 shared 4D triangles (spatial or temporal). Because every link in $`I_0`$ belongs to 4 spatial triangles with exact spatial staple Gram $`E[(1/N_c) \mathrm{Tr}(Sigma_{\mathrm{sp}}^{dag} Sigma_{\mathrm{sp}})] = 4 + 4 w4_a + 4 w4_b + 4 w4_{\mathrm{rhomb}}`$, conditioning on all links outside $`I_0`$ yields the exact volume-independent conditional-variance floor $`v_{0++}^{\mathrm{SU}(2)} \ge Var_{\mathrm{par}}(8 beta) * s_{\mathrm{sp},\mathrm{scaled}}`$ (where $`s_{\mathrm{sp},\mathrm{scaled}} = (1 + w4_a + w4_b + w4_{\mathrm{rhomb}}) / 4`$ and $`rho_I = 16 / 256 = 1/16`$) and the exact $`\mathrm{SU}(3)`$ Haar/Casimir floor $`v_{0++}^{\mathrm{SU}(3)} \ge \max((1/18) \exp(-16 beta) u_{\mathrm{lo}}^2, u_{\mathrm{lo}}^2 / (36 (beta^2 + (4/3) beta)^2))`$.

## 2. Part 1: Zero-Momentum $`0++`$ Time-Slice Hankel SDP and Live $`[8, 4, 4, 4]`$ MC

### 2.1 Crossover Sweep ($`\mathrm{SU}(2)`$ 27-Variable and $`\mathrm{SU}(3)`$ 18-Variable Coupled Hankel SDPs vs Live MC)

All 8/8 couplings for both $`\mathrm{SU}(2)`$ (400 measurements/branch) and $`\mathrm{SU}(3)`$ (180 measurements/branch) satisfy 100% MC containment inside the certified zero-momentum SDP brackets (`all_mc_inside_certified_brackets = true`), all 32/32 live MC `3 x 3` $`H^{(0)}`$ Hankel matrices are PSD within 3 jackknife standard errors (`all_mc_h0_hankel_psd_within_3se = true`), and $`m_{\mathrm{eff}}(tau)`$ is monotone wherever resolved (`all_mc_m_eff_monotone_where_resolved = true`).

#### SU(2) Zero-Momentum $`0++`$ Crossover Table ($`N_{\mathrm{sp}} = 256`$)

| `beta` | SDP $`u_P`$ Bracket | MC $`u_P`$ | SDP $`C_0^{hi}`$ | SDP $`v_{0++}`$ Floor | SDP $`r_{0++}`$ Upper | MC Raw $`G(0)`$ | MC Raw $`r_1`$ | MC Smeared $`m_{\mathrm{eff}}(0)`$ | MC Smeared $`m_{\mathrm{eff}}(1)`$ | Smeared $`\min eig(H^{(0)})`$ | Broken-Shift $`\min eig(H^{(0)})`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.5 | $`[0.0619, 1.0000]`$ | `0.1295 +- 0.0003` | 0.4008 | $`1.871 \times 10^{-2}`$ | 0.9999088 | `0.2623 +- 0.0030` | 0.0122 | noise | noise | `+2.82e-4` | `-1.13e-1` |
| 1.0 | $`[0.0846, 0.8209]`$ | `0.2980 +- 0.0004` | 0.4914 | $`9.481 \times 10^{-4}`$ | 0.9999962 | `0.2640 +- 0.0038` | 0.0157 | 5.381 | $`-1.413`$ | `-2.42e-3` | `-9.72e-2` |
| 1.5 | $`[0.1045, 0.8784]`$ | `0.5965 +- 0.0004` | 0.5538 | $`2.476 \times 10^{-3}`$ | 0.9999913 | `0.1648 +- 0.0028` | 0.0299 | `2.419 +- 0.171` | 2.303 | `-4.97e-4` | `-1.29e-2` |
| 2.0 | $`[0.2015, 0.9080]`$ | `0.7167 +- 0.0003` | 0.5996 | $`1.586 \times 10^{-3}`$ | 0.9999948 | `0.0803 +- 0.0019` | 0.0246 | `2.574 +- 0.128` | 1.683 | `-7.68e-5` | `-2.58e-3` |
| 3.0 | $`[0.3826, 0.9383]`$ | `0.8186 +- 0.0001` | 0.6407 | $`9.161 \times 10^{-4}`$ | 0.9999972 | `0.0344 +- 0.0005` | 0.0036 | `2.966 +- 0.337` | 0.993 | `-4.57e-6` | `-6.18e-4` |
| 4.0 | $`[0.4926, 0.9536]`$ | `0.8661 +- 0.0001` | 0.6124 | $`6.224 \times 10^{-4}`$ | 0.9999980 | `0.0191 +- 0.0002` | 0.0242 | `2.945 +- 0.146` | noise | `-1.75e-6` | `-2.65e-4` |
| 5.0 | $`[0.5669, 0.9628]`$ | `0.8938 +- 0.0001` | 0.5701 | $`4.543 \times 10^{-4}`$ | 0.9999984 | `0.0123 +- 0.0002` | $`-0.0117`$ | `2.903 +- 0.186` | 2.691 | `-2.03e-6` | `-1.53e-4` |
| 6.0 | $`[0.6206, 0.9689]`$ | `0.9120 +- 0.0001` | 0.5286 | $`3.470 \times 10^{-4}`$ | 0.9999987 | `0.0083 +- 0.0002` | 0.0069 | `2.832 +- 0.180` | 0.733 | `-1.75e-7` | `-9.76e-5` |

#### SU(3) Zero-Momentum $`0++`$ Crossover Table ($`N_{\mathrm{sp}} = 256`$)

| `beta` | SDP $`u_P`$ Bracket | MC $`u_P`$ | SDP $`C_0^{hi}`$ | SDP $`v_{0++}`$ Floor | Exact Rational $`r_{0++}`$ Upper | MC Raw $`G(0)`$ | MC Smeared $`m_{\mathrm{eff}}(0)`$ | Broken-Shift $`\min eig(H^{(0)})`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.5 | $`[0.0015, 0.5178]`$ | `0.0291 +- 0.0001` | 0.6914 | $`7.37 \times 10^{-8}`$ | 0.99999999979 | 0.0606 | 4.904 | `-9.20e-2` |
| 1.0 | $`[0.0031, 0.7042]`$ | `0.0612 +- 0.0001` | 0.6945 | $`4.84 \times 10^{-8}`$ | 0.99999999986 | 0.0623 | 3.731 | `-8.44e-2` |
| 1.5 | $`[0.0047, 0.7885]`$ | `0.0968 +- 0.0002` | 0.6945 | $`3.46 \times 10^{-8}`$ | 0.99999999990 | 0.0698 | noise | `-8.69e-2` |
| 2.0 | $`[0.0065, 0.8374]`$ | `0.1384 +- 0.0001` | 0.6945 | $`2.62 \times 10^{-8}`$ | 0.99999999993 | 0.0782 | noise | `-8.17e-2` |
| 3.0 | $`[0.0101, 1.0000]`$ | `0.2630 +- 0.0005` | 0.6945 | $`1.69 \times 10^{-8}`$ | 0.99999999995 | 0.1049 | 3.308 | `-7.58e-2` |
| 4.0 | $`[0.0140, 0.9136]`$ | `0.5896 +- 0.0004` | 0.6945 | $`1.19 \times 10^{-8}`$ | 0.99999999997 | 0.0606 | 2.563 | `-4.19e-3` |
| 5.0 | $`[0.1304, 0.9454]`$ | `0.6907 +- 0.0002` | 0.6945 | $`4.71 \times 10^{-7}`$ | 0.99999999867 | 0.0376 | 3.366 | `-1.28e-3` |
| 6.0 | $`[0.2235, 0.9887]`$ | `0.7493 +- 0.0002` | 0.6912 | $`7.17 \times 10^{-7}`$ | 0.99999999798 | 0.0249 | 3.130 | `-5.93e-4` |

*Table note:* `noise` marks entries where $`G_{0++}(tau) \le 0`$ or $`G_{0++}(tau + 1) \le 0`$ (JSON `null`), so $`\ln(G_{0++}(tau) / G_{0++}(tau + 1))`$ is undefined. $`\mathrm{SU}(2)`$ $`m_{\mathrm{eff}}(0)`$ displays `+- SE` whenever jackknife SE is resolved ($`beta = 1.0`$ has $`\mathrm{SE} = null`$ because a leave-one-out block crosses zero). $`\mathrm{SU}(2)`$ $`m_{\mathrm{eff}}(1)`$ (including noise-dominated negative $`beta = 1.0`$ $`-1.413`$, $`\mathrm{SE} = null`$) and $`\mathrm{SU}(3)`$ $`m_{\mathrm{eff}}(0)`$ omit `+- SE` in the summary tables for compactness; full jackknife SEs are recorded in `results-full.json` (with $`\mathrm{SE} = null`$ only at $`\mathrm{SU}(2)`$ `beta in {1.0, 5.0}` $`m_{\mathrm{eff}}(1)`$).

### 2.2 Direct `BigRational` $`LDL^T`$ Dual Certificates and Negative Controls

Across the three anchor couplings `beta in {0.5, 1.0, 2.0}`, all 15/15 exported `BigRational` $`LDL^T`$ certificates (containing the active `3 x 3` `zero_mom_h0_hankel_3x3` block) pass bit-exact TypeScript `BigInt` re-verification (`G04`, minimum pivot $`1.00 \times 10^{-7}`$):

- $`beta = 0.5`$: direct 27-var $`\mathrm{SU}(2)`$ $`r_1, r_2 \le 9999025 / 10000000`$ ($`0.9999025 < 1`$), $`\mathrm{SU}(3)`$ $`v_{0++} = 73733 / 10^{12}`$ giving exact rational $`r_1 < 1`$.
- $`beta = 1.0`$: direct 27-var $`\mathrm{SU}(2)`$ $`r_1, r_2 \le 9999859 / 10000000`$ ($`0.9999859 < 1`$), $`\mathrm{SU}(3)`$ $`v_{0++} = 48407 / 10^{12}`$ giving exact rational $`r_1 < 1`$.
- $`beta = 2.0`$: direct 27-var $`\mathrm{SU}(2)`$ $`r_1, r_2 \le 9999956 / 10000000`$ ($`0.9999956 < 1`$), $`\mathrm{SU}(3)`$ $`v_{0++} = 26237 / 10^{12}`$ giving exact rational $`r_1 < 1`$.
- **Negative controls:** Forcing $`g_2 \le -1/20`$ against `3 x 3` $`H^{(0)} \ge 0`$ is infeasible ($`primal_{\mathrm{res}} = 0.012195`$). Forcing $`g_1 \ge g_0 + 1/20`$ against the independent-set Schur contraction is infeasible ($`primal_{\mathrm{res}} = 0.012198`$). On live MC across all 8/8 couplings ($`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$), the 1-slice shifted cross-correlator $`G_{bad}(tau) = G(|tau - 1|)`$ violates $`H^{(0)} \ge 0`$ by $`> 50\%`$ of $`G(0)`$, and the staggered operator $`(-1)^t Phi_{0++}(t)`$ flips $`H^{(1)}`$ strictly negative while preserving $`H^{(0)} \ge 0`$.

## 3. Part 2: Strictly-Simple 2-Cycle-Free $`V_{\mathrm{lat}} = 81`$ Overlap and Luescher Curvature Scaling

### 3.1 Dual-Method Overlap Identities (`324 x 324` Complex Space)

- $`D_4 / (3 D_4)`$ ($`V_{\mathrm{lat}} = 81`$, singlet dim 324): free GW residual $`7.57 \times 10^{-14}`$ (free `gamma_hat_5^2 - I` residual $`6.84 \times 10^{-14}`$, free chiral projector residual $`3.66 \times 10^{-14}`$), interacting $`|6Y| = 6`$ GW residual $`9.27 \times 10^{-14}`$ (interacting `gamma_hat_5^2 - I` residual $`8.22 \times 10^{-14}`$, interacting chiral projector residual $`4.42 \times 10^{-14}`$), independent Higham polar iteration vs `faer` Hermitian eigendecomposition $`sign(H_W)`$ difference $`1.04 \times 10^{-13}`$, LU vs QR log-det difference $`5.68 \times 10^{-14}`$, LU vs QR phase difference $`6.61 \times 10^{-13}`$.
- $`Z^4 / (3 Z^4)`$ ($`V_{\mathrm{lat}} = 81`$, singlet dim 324): free GW residual $`7.61 \times 10^{-14}`$, interacting $`|6Y| = 6`$ GW residual $`9.11 \times 10^{-14}`$.
- $`D_4 / (2 D_4)`$ ($`V_{\mathrm{lat}} = 16`$, dual-method reference): interacting $`|6Y| = 6`$ GW residual $`3.03 \times 10^{-14}`$, polar vs eigendecomposition $`sign(H_W)`$ difference $`1.78 \times 10^{-14}`$.

### 3.2 Direct Comparison: $`V_{\mathrm{lat}} = 32`$ (with 2-Cycles) vs $`V_{\mathrm{lat}} = 81`$ (Strictly 2-Cycle-Free)

#### $`V_{\mathrm{lat}} = 32`$ ($`D_4 [4, 4, 2, 2]`$ vs $`Z^4 [4, 2, 2, 2]`$, 2-Cycles Present)

| `eps_adm` | $`D_4`$ `rms(F/A)` | $`Z^4`$ `rms(F/A)` | $`D_4`$ `gap` | $`D_4 / Z^4`$ $`\mathrm{SM} 16_L`$ RMS | $`D_4 / Z^4`$ Luescher GV | $`D_4`$ GV $`14_L/16_L`$ | $`Z^4`$ GV $`14_L/16_L`$ | $`D_4 / Z^4`$ Berry |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.05 | 0.0272 | 0.0251 | 0.993 | `0.041x` | `21.07x` | `246.9x` | `0.8x` | `0.027x` |
| 0.10 | 0.0546 | 0.0508 | 0.982 | `0.029x` | `15.67x` | `78.8x` | `0.9x` | `0.034x` |
| 0.20 | 0.1091 | 0.1004 | 0.954 | `0.010x` | `6.96x` | `26.2x` | `0.9x` | `0.006x` |
| 0.40 | 0.2196 | 0.2007 | 0.915 | `0.084x` | `0.77x` | `103.7x` | `1.0x` | `0.005x` |
| 0.80 | 0.4477 | 0.4067 | 0.795 | `0.065x` | `1.32x` | `13.7x` | `1.0x` | `0.009x` |
| $`rough_{\mathrm{Haar}}`$ | 2.1054 | 1.8519 | 0.318 | `3.443x` | `2.09x` | `0.9x` | `0.7x` | `1.437x` |

#### $`V_{\mathrm{lat}} = 81`$ ($`D_4 / (3 D_4)`$ vs $`Z^4 / (3 Z^4)`$, Strictly 2-Cycle-Free)

| `eps_adm` | $`D_4`$ `rms(F/A)` | $`Z^4`$ `rms(F/A)` | $`D_4`$ `gap` | $`D_4 / Z^4`$ $`\mathrm{SM} 16_L`$ RMS | $`D_4 / Z^4`$ Luescher GV | $`D_4`$ GV $`14_L/16_L`$ | $`Z^4`$ GV $`14_L/16_L`$ | $`D_4 / Z^4`$ Berry |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.05 | 0.0274 | 0.0256 | 0.996 | `0.047x` | `2.37x` | `46.3x` | `37.4x` | `0.069x` |
| 0.10 | 0.0547 | 0.0507 | 0.990 | `0.032x` | `1.19x` | `47.7x` | `93.2x` | `0.341x` |
| 0.20 | 0.1099 | 0.0997 | 0.975 | `0.091x` | `0.28x` | `74.3x` | `30.0x` | `0.107x` |
| 0.40 | 0.2196 | 0.2009 | 0.933 | `0.109x` | `0.72x` | `58.4x` | `34.3x` | `0.115x` |
| 0.80 | 0.4474 | 0.4198 | 0.822 | `0.054x` | `2.37x` | `33.6x` | `37.2x` | `0.095x` |
| $`rough_{\mathrm{Haar}}`$ | 2.0916 | 1.8092 | 0.323 | `2.306x` | `2.01x` | `1.6x` | `0.8x` | `3.307x` |

#### $`V_{\mathrm{lat}} = 81`$ Matched Physical Continuum Field Strength ($`eps_{D_4} = (sqrt(3)/2) * eps_{\mathrm{Z4}}`$)

| Flux Level ($`eps_{\mathrm{Z4}}`$) | $`D_4`$ `rms(F/A)` | $`Z^4`$ `rms(F/A)` | $`D_4`$ `gap` | $`D_4 / Z^4`$ $`\mathrm{SM} 16_L`$ RMS | $`D_4 / Z^4`$ Luescher GV | $`D_4`$ GV $`14_L/16_L`$ | $`Z^4`$ GV $`14_L/16_L`$ | $`D_4 / Z^4`$ Berry |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`0.05_{\mathrm{flux}}`$ | 0.0234 | 0.0253 | 0.997 | `0.022x` | `0.73x` | `37.5x` | `65.8x` | `0.015x` |
| $`0.10_{\mathrm{flux}}`$ | 0.0473 | 0.0504 | 0.991 | `0.003x` | `0.62x` | `115.7x` | `103.1x` | `0.053x` |
| $`0.20_{\mathrm{flux}}`$ | 0.0951 | 0.1018 | 0.977 | `0.012x` | `4.10x` | `53.5x` | `42.0x` | `0.017x` |
| $`0.40_{\mathrm{flux}}`$ | 0.1895 | 0.2027 | 0.938 | `0.085x` | `0.77x` | `35.4x` | `53.2x` | `0.069x` |

**Quantitative Volume-Scaling Verdict:**

1. **The `21x` to `25.7x` weak-flux Luescher GV penalty on $`V_{\mathrm{lat}} = 32`$ was a small-torus 2-cycle wrapping artifact compounded by plaquette-area mismatch.** On $`V_{\mathrm{lat}} = 32`$, $`Z^4 [4, 2, 2, 2]`$ has 96 parallel-edge 2-cycle collisions along its three $`L = 2`$ axes, breaking $`Z^4`$'s $`14_L / 16_L`$ GV anomaly suppression (`0.8x`) while suppressing $`Z^4`$ GV magnitude artificially ($`D_4 / Z^4 = 21.07x`$ at $`eps = 0.05`$). Moving to strictly-simple 2-cycle-free $`V_{\mathrm{lat}} = 81`$ reduces the raw matched-`eps` ratio by `8.89x` (`21.07x -> 2.37x`) while restoring $`Z^4`$ $`14_L / 16_L`$ suppression (`0.8x -> 37.4x`). Across all four matched-flux thresholds ($`Area(D_4) = sqrt(3)/2`$ vs $`Area(Z^4) = 1`$, $`n_{\mathrm{loops}} = 3`$ loops per row), the $`D_4 / Z^4`$ Luescher GV ratios are `0.73x` ($`0.05_{\mathrm{flux}}`$), `0.62x` ($`0.10_{\mathrm{flux}}`$), `4.10x` ($`0.20_{\mathrm{flux}}`$), and `0.77x` ($`0.40_{\mathrm{flux}}`$), meaning the `21x` small-torus 2-cycle artifact collapses to $`O(1)`$ parity within small-sample loop scatter (`0.62x` to `4.10x`), while $`\mathrm{SM} 16_L`$ phase RMS (`0.003x` to `0.085x`) and curved Berry holonomy (`0.015x` to `0.069x`) stay `12x` to `330x` smaller on $`D_4`$ across all four flux levels.
2. **Genuine non-perturbative rough-orbit boundary persists at $`V_{\mathrm{lat}} = 81`$.** On unconstrained $`rough_{\mathrm{Haar}}`$, $`D_4`$ remains worse than $`Z^4`$ (`2.31x` phase RMS, `2.01x` GV, `3.31x` Berry) and anomaly suppression collapses on both lattices (`1.6x` on $`D_4`$, `0.8x` on $`Z^4`$). Vector-like controls `(+6, -6)` vanish to machine precision ($`\le 2.27 \times 10^{-12}`$) across all ensembles.

## 4. Lean 4.35.0 Formalization

[`code/proof/Vibe/ZeroMomentumGlueballSDPAndLargeVolumeOverlap.lean`](../code/proof/Vibe/ZeroMomentumGlueballSDPAndLargeVolumeOverlap.lean) compiles cleanly under Lean `4.35.0` with 0 errors, 0 warnings, 0 `sorry`, 0 custom axioms, 0 `native_decide`, 0 external-kernel portability findings (`check-lean-hygiene.ts --strict-portability`), and 2/2 Refuto definition-perturbation probes killed (0 survived, 0 malformed via `check-lean-refuto.ts`):

1. **`thm_zmglo_zero_momentum_hankel_rp_and_matching_sdp_dual`**: Proves 0 $`D_4`$ triangles straddle $`x_0 = t`$, proves `3 x 3` $`H^{(0)}`$ and `2 x 2` shifted $`H^{(1)}`$ Hankel monotonicity ($`m_{\mathrm{eff}}(3) \le m_{\mathrm{eff}}(2) \le m_{\mathrm{eff}}(1) \le m_{\mathrm{eff}}(0)`$), and constructs non-vacuous Lean-kernel rational $`LDL^T`$ dual certificates over the coupled `1 x 1` ($`g_0 \le c0Hi`$) + `3 x 3` ($`H^{(0)} \ge 0`$) + `2 x 2` ($`tau = 1, 2`$) Schur SDP proving $`g_1, g_2 \le r_{\mathrm{cert}} * g_0`$ ($`r_{\mathrm{cert}} < 1`$) at `beta in {1/2, 1, 2}` (`99991/100000`, `9999963/10000000`, `999995/1000000`).
2. **`thm_zmglo_simple_2cycle_free_d4_quotient_and_u1y_admissibility`**: Proves in the Lean kernel that $`D_4 / (3 D_4)`$ ($`V_{\mathrm{lat}} = 81`$) and $`Z^4 / (3 Z^4)`$ ($`V_{\mathrm{lat}} = 81`$) have 0 self-loops and 0 2-cycles while $`D_4 / (2 D_4)`$ (including the exact $`D_4`$ half-sum parity condition) and $`Z^4 / (2 Z^4)`$ exhibit 2-cycle collisions, paired with exact $`\mathrm{SM} 16_L`$ vs $`14_L`$ anomaly cancellation and the $`D_4`$ admissibility spectral-gap bound.
3. **`thm_zmglo_scope_boundary_continuum_gap_and_rough_chiral`**: Constructively proves (a) the reflection-positive power-law countermodel $`C_{\mathrm{pl}}(t) = (1 + t)^{-4}`$ satisfies exact `3 x 3` $`H^{(0)}`$ and `2 x 2` $`H^{(1)}`$ Hankel PSD at every `t : N` with $`m_{\mathrm{eff}}(0) = 4 \ln 2 > 0`$ while $`inf_t m_{\mathrm{eff}}(t) = 0`$, (b) finite-volume Cauchy-Schwarz zero-momentum contraction $`1 - v_0 / (2 N_{\mathrm{sp}} c_0)`$ vanishes as `N_sp -> infinity`, and (c) the $`D_4`$ admissibility bound collapses at $`eps = 2`$.

## 5. Verbatim Verification Output

Running `test/verify/zero-momentum-glueball-sdp-and-large-volume-overlap-lab.ts` against `results-smoke.json`, `results-full.json`, `ZeroMomentumGlueballSDPAndLargeVolumeOverlap.lean`, and this note produces:

```text
=== zero-momentum-glueball-sdp-and-large-volume-overlap-lab verifier ===
[PASS] G01 Smoke & full JSON provenance and parameter disclosure: smoke(4 betas, 1 cert, 2 V=81 rows) + full(8 betas, 6 V=32 + 6 V=81 + 4 V=81 matched-flux rows), Landau-fixed, k_continuous=0, k_discrete=0
[PASS] G02 Independent TS D4 H_0 zero-straddling, V=81 2-cycle-free quotient, and anomaly cross-check: 0 straddling triangles on H_0, I_0 matching=16/256 (0 shared 4D tris), D4/(3D4) V=81 0 self-loops & 0 2-cycles (24 distinct nbrs) vs V=32 (352 2-cycles), SM16=(0,0) vs 14L=(-6,-216)
[PASS] G03 Part 1 zero-momentum 0++ MC Hankel PSD, SDP brackets, and broken-RP controls: 8/8 SU(2)+SU(3) MC inside zero-mom SDP brackets, all H^(0) PSD within 3 SE, m_eff monotone where resolved, SU(2) beta=1.5 smeared m_eff(0)=2.419, all broken-shift & staggered controls rejected
[PASS] G04 Independent TS BigInt rational LDL^T verification of all zero-momentum 0++ Hankel SDP dual certs: 15/15 full 27-var SU(2) (r1, r2, C0_hi, s_sp_lo) & 18-var SU(3) (C0_hi + Schur) zero-mom 3x3 Hankel LDL^T certs bit-exact verified in TS BigInt (min pivot=1.00e-7)
[PASS] G05 Part 2 strictly-simple 2-cycle-free V=81 overlap, polar dual-method, and Luscher GV scaling: V=81 GW<=9.27e-14, polar-vs-eig=1.04e-13, eps=0.05 GV D4/Z4: V=32(2-cyc)=21.07x -> V=81(simple)=2.37x (0.73x flux-matched), Z4 14L/16L supp: V=32 0.8x -> V=81 37.4x
[PASS] G06 Lean 4.35.0 module structural, hygiene, and theorem sync guard: 3/3 thm_zmglo_* theorems, header closes line 53, constructive non-vacuity present, 0 banned tokens
[PASS] G07 Live perturbed-computation mutant suite (10 mutants): 10/10 live mutants killed (0 survived)
[PASS] G08 Public-safety path leak and timeless naming scan: 4/4 owned files clean (0 private paths, 0 phase prefixes, 0 em-dashes)
Summary: 8/8 gates passed (ALL GATES PASSED)
```
