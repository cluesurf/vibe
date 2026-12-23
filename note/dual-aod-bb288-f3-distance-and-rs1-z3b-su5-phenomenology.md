# Dual-AOD qLDPC Shootout Against IBM [[288, 12, 18]]_2, 2T x Z_8 F_3 Minimum Distance, and Quantitative RS1 Z_3^B Bulk-Split SU(5) Phenomenology

**Scope:** Compiled Rust (`code/compute/physics/dual-aod-bb288-f3-distance-rs1-z3b-su5-rust/src/main.rs`), fail-closed TypeScript cross-verification (`test/verify/dual-aod-bb288-f3-distance-and-rs1-z3b-su5-phenomenology-lab.ts`), and custom-axiom-free Lean 4.35.0 formalization (`code/proof/Vibe/DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology.lean`) closing three open hardware and phenomenology questions: (1) deterministic distance certification for the qutrit code $`2T x Z_8 F_3`$ ($`[[384, 8, d]]_3`$) alongside IBM's Abelian `12 x 12` bivariate-bicycle code $`[[288, 12, 18]]_2`$, (2) hardware-aware 2T layout optimization and 4-segment Separated-Lane Manhattan Dual-AOD (two independent crossed-AOD arrays on disjoint $`+0.25`$ and $`-0.25`$ grid-pitch lanes with verified zero intra-AOD crossings, zero bystander pickups, zero endpoint collisions, and zero continuous-time mid-flight collisions at $`\ge 2.00 um`$ clearance) neutral-atom shootout comparing $`[[384, 8, 16]]_2`$, $`[[288, 12, 18]]_2`$, $`[[144, 12, 12]]_2`$, $`[[384, 8, d]]_3`$, and 4D single-shot $`[[384, 6, 8]]_2`$, and (3) a quantitative RS1 electroweak precision ($`S`$, $`T`$, $`delta g_{b_L}`$), kaon FCNC ($`eps_K`$), LHC KK-gluon/KK-graviton, 5D NDA perturbativity, and $`Z_3^B`$ exotic LZP stability audit across $`M_{\mathrm{KK}} = 3.46`$ to $`25.0\,\mathrm{TeV}`$.

**Does not prove:** Asymptotic `n -> infinity` qLDPC fault-tolerance thresholds, continuous-time Rydberg master-equation dynamics, corner-blended continuous 2D RF chirp trajectories, exact finite-field matrix distances inside Lean (certified in compiled Rust and cross-checked in TypeScript), or a UV-complete 5D strong-coupling or flavor-aligned completion of the Standard Model.

## Reproducibility and Parameter Disclosure

- **Rust full artifact:** `code/compute/physics/dual-aod-bb288-f3-distance-rs1-z3b-su5-rust/results-full.json`
- **Full payload SHA-256:** `294965dbde557fc11dd075898129a4673ddb0df100fea00798177746f615c8d3`
- **Smoke artifact:** `code/compute/physics/dual-aod-bb288-f3-distance-rs1-z3b-su5-rust/results-smoke.json` (SHA-256 `ff54f37710d417db4c56bb0551874bfe9b977186d98219a0657714518c9069fe`, 25 shots/point)
- **Full run budget:** 300 matched Monte Carlo shots per point across all 5 codes, 2 hardware regimes, and both Single-AOD and Separated-Lane Dual-AOD schedules (20 shootout rows), 160 parallel 2-row Stern ISD permutations over $`F_3`$ and 32 over $`F_2`$, plus dynamic-degree and disjoint-check MRV Branch-and-Bound lower bounds.
- **Parameter count:** $`k_{\mathrm{continuous}} = 6`$, $`k_{\mathrm{discrete}} = 4`$.
  - Continuous physical inputs: $`m_{\mathrm{Rb87}} = 1.443160895 \times 10^{-25} kg`$, optical-tweezer pitch `4.0 um`, trap depth `1.0 mK`, nominal trap frequency $`50\,\mathrm{kHz}`$, $`T_2 = 1.5 s`$, Regime 2 ($`p_{\mathrm{2q}} = 1.5 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 3.0 \times 10^{-3}`$, $`p_{\mathrm{loss}} = 0`$, `1.5x` qutrit multiplier, $`p_{\mathrm{leak}} = 7.5 \times 10^{-4}`$) and Regime 3 ($`p_{\mathrm{2q}} = 4.0 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 8.0 \times 10^{-3}`$, $`p_{\mathrm{loss}} = 1.0 \times 10^{-3}`$, `1.5x` qutrit multiplier, $`p_{\mathrm{leak}} = 2.0 \times 10^{-3}`$) noise points, PDG 2024 EWPT ($`v = 246.22\,\mathrm{GeV}`$, $`M_Z = 91.188\,\mathrm{GeV}`$, $`\sin^2 theta_W = 0.23129`$, $`S = -0.01 +- 0.07`$, $`T = +0.04 +- 0.06`$, $`rho = +0.92`$), UTfit high-scale kaon bound ($`|\mathrm{Im} C_4^K(M_{\mathrm{KK}})| \le 3.906 \times 10^{-11}\,\mathrm{TeV}^-2`$, $`alpha_s(3.5\,\mathrm{TeV}) = 0.0802`$, $`m_d = 2.2\,\mathrm{MeV}`$, $`m_s = 45\,\mathrm{MeV}`$), and warped 5D $`\mathrm{SU}(5)`$ geometry ($`k / M_{\mathrm{Pl},\mathrm{red}} = 0.231`$, $`L_5 = 34`$, $`M_{\mathrm{KK}}(L_5 = 34) = 3.4595\,\mathrm{TeV}`$, $`Lambda_{\mathrm{UV}} = M_5 = 2.656 k`$).
  - Discrete algorithmic and model choices: 48-start swap-plus-insertion 2T layout optimization, 4-segment Separated-Lane Manhattan Dual-AOD scheduling (`+-0.25` pitch lanes), code family generators (`IBM BB144`, `IBM BB288`, $`2T x Z_8 \mathrm{GF}(2)`$, $`2T x Z_8 \mathrm{GF}(3)`$, `4D twisted single-shot`), and 8-point $`M_{\mathrm{KK}}`$ bare-vs-custodial RS1 scan with $`Z_3^B`$ $`SPLIT10_{\mathrm{P11}}`$ exotic spectrum.

## Part 1A: Exact Code Verification and Distance Certification ($`2T x Z_8 F_3`$ and IBM $`[[288, 12, 18]]_2`$)

Both newly audited codes are constructed directly from their exact group-algebra generators, verified for exact CSS orthogonality ($`H_X H_Z^T = 0`$), exact logical dimension $`k`$, exact check weights, and exact Tanner girth in both Rust and TypeScript:

- **IBM $`[[288, 12, 18]]_2`$ ($`ell = 12, m = 12`$, $`A = x^3 + y^2 + y^7`$, $`B = y^3 + x + x^2`$):** verified $`n = 288`$, $`m_X = m_Z = 144`$, $`n_{\mathrm{atoms},\mathrm{dedicated}} = 576`$, exact $`k = 12`$, weight-6 checks, exact Tanner girth 6, and 0 $`H_X H_Z^T (mod 2)`$ defects.
- **$`2T x Z_8 F_3`$ ($`a = [(0,0,1), (2,4,1), (10,3,1)]`$, $`b = [(0,0,1), (9,4,1), (10,4,2)]`$):** verified $`n = 384`$, $`m_X = m_Z = 192`$, $`n_{\mathrm{atoms},\mathrm{dedicated}} = 768`$, exact $`k = 8`$ ($`k_{\mathrm{qubit},\mathrm{equiv}} = 12.68`$), weight-6 checks, exact Tanner girth 8, and 0 $`H_X H_Z^T (mod 3)`$ defects.

Every reported upper-bound logical codeword witness $`w_X`$ and $`w_Z`$ is verified in both Rust and TypeScript to satisfy $`H_{\mathrm{perp}} w = 0 (mod q)`$ with 0 defects and to lie strictly outside $`rowspace(H_{\mathrm{stab}})`$ by full finite-field Gaussian elimination.

| Code | Field | `[n, k]` | $`d_X`$ Bracket `[lb, ub]` | $`d_X`$ BnB Nodes | $`d_Z`$ Bracket `[lb, ub]` | $`d_Z`$ BnB Nodes | Exact Certified ($`lb == ub`$) |
| --- | --- | --- | --- | ---: | --- | ---: | --- |
| `lifted_2t_z8_n384_k8_gf3_r12` | $`\mathrm{GF}(3)`$ | $`[384, 8]`$ | $`[10, 22]`$ | 9,337,385 | $`[10, 22]`$ | 7,446,141 | `false` (honest deterministic bracket) |
| `ibm_bb_288_12_18_r12` | $`\mathrm{GF}(2)`$ | $`[288, 12]`$ | $`[12, 18]`$ | 7,413,644 | $`[12, 18]`$ | 10,562,007 | `false` (recovers known $`d = 18`$ witnesses) |
| `lifted_2t_z8_n384_k8_gf2_r12` | $`\mathrm{GF}(2)`$ | $`[384, 8]`$ | $`[12, 16]`$ | 6,061,316 | $`[12, 16]`$ | 5,598,679 | `false` in fast budget (exact $`d = 16`$ certified in baseline) |

**Honest status on $`2T x Z_8 F_3`$:** Under the fast reproducible $`< 10 s`$ budget (`results-full.json`), dynamic-degree MRV Branch-and-Bound exhausts all weights $`\le 9`$ ($`d_X, d_Z \ge 10`$) while parallel 2-row Stern ISD finds explicit verified weight-22 logical codewords on both $`X`$ and $`Z`$ sectors (`d in [10, 22]`). Full exact closure ($`d_{\mathrm{lb}} == d_{\mathrm{ub}}`$) over $`F_3`$ across weights `10..21` remains computationally open because ternary branching adds a $`2^w`$ factor over binary codes.

## Part 1B: Hardware-Aware Layout Optimization and Separated-Lane Dual-AOD Shootout

Using a 48-start swap-plus-insertion 2T layout optimizer targeting Dual-AOD slot count, single-AOD batch counts on $`2T x Z_8 \mathrm{GF}(2)`$ drop from 68 to 64 and on $`2T x Z_8 \mathrm{GF}(3)`$ drop from 68 to 60. Pairing disjoint batches within each matching layer onto two independent crossed-AOD arrays (`AOD-0` on $`+0.25`$ pitch lanes and `AOD-1` on $`-0.25`$ pitch lanes) reduces sequential slots per round by `1.88x` to `2.00x`.

**Collision-free 4-segment Separated-Lane Manhattan protocol:** Checking only source and destination endpoints allows straight-line mid-flight head-on collisions between `AOD-0` and `AOD-1`. To eliminate every continuous-time `(x, y, t)` mid-flight collision across all 150 Dual-AOD slots, every 2-array slot executes four synchronized segments: (1) diagonal lane entry `(sx, sy) -> (sx +- 0.25, sy +- 0.25)`, (2) X-transit in disjoint horizontal lanes `Z + 0.25` versus `Z - 0.25`, (3) Y-transit in disjoint vertical lanes `Z + 0.25` versus `Z - 0.25`, and (4) diagonal lane exit onto integer destinations `(dx, dy)`. Both Rust and TypeScript independently verify continuous-time minimum Euclidean clearance across all 4 segments for every `(AOD-0, AOD-1)` atom pair (0 crossings, 0 bystander pickups, 0 endpoint collisions, 0 mid-flight collisions, and exact minimum clearance $`2.00 um = 0.50`$ grid pitch across all 150 Dual-AOD slots and 10,272 scheduled moves, matching 100% of parity-check edges on all 5 codes). Every nonzero segment is charged its full $`50\,\mathrm{kHz}`$ minimum-jerk shuttle duration and round-trip motional heating with zero free detours.

| Code | `[n, k]` | Atoms | Girth | Single-AOD Batches (`X + Z`) | Dual-AOD Slots (`X + Z`) | Slot Ratio | RMS Shuttle `X / Z` (um) | Max Shuttle (um) | Cross / Byst / End / Midflight (Min Clear) |
| --- | --- | ---: | ---: | --- | --- | ---: | --- | ---: | --- |
| `ibm_bb_144_12_12_r12` | $`[144, 12]`$ | 288 | 6 | 24 (`12 + 12`) | 12 (`6 + 6`) | `2.00x` | `29.62 / 29.62` | 88.09 | `0 / 0 / 0 / 0 (2.00 um)` |
| `ibm_bb_288_12_18_r12` | $`[288, 12]`$ | 576 | 6 | 24 (`12 + 12`) | 12 (`6 + 6`) | `2.00x` | `38.95 / 38.95` | 88.09 | `0 / 0 / 0 / 0 (2.00 um)` |
| `lifted_2t_z8_n384_k8_gf2_r12` | $`[384, 8]`$ | 768 | 8 | 64 (`32 + 32`) | 34 (`17 + 17`) | `1.88x` | `54.54 / 54.54` | 140.46 | `0 / 0 / 0 / 0 (2.00 um)` |
| `lifted_2t_z8_n384_k8_gf3_r12` | $`[384, 8]`$ | 768 | 8 | 60 (`30 + 30`) | 32 (`16 + 16`) | `1.88x` | `49.50 / 49.50` | 136.82 | `0 / 0 / 0 / 0 (2.00 um)` |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | $`[384, 6]`$ | 896 | 6 | 115 (`60 + 55`) | 60 (`31 + 29`) | `1.92x` | `41.09 / 41.47` | 108.07 | `0 / 0 / 0 / 0 (2.00 um)` |

**Paired Dual-AOD negative controls (5/5 caught):** Deliberately injecting an intra-AOD crossing (45 violations detected), dropping one occupied trap from a rectangular subgrid (1 bystander pickup detected), colliding an `AOD-1` source with `AOD-0` (1 source collision detected), colliding an `AOD-1` destination with `AOD-0` (1 destination collision detected), and running a disjoint-endpoint head-on swap `(0, 0) -> (2, 0)` versus `(2, 0) -> (0, 0)` on unseparated lanes ($`delta = 0`$, 1 mid-flight collision detected with exact minimum clearance `0.00 um` at $`s = 0.5`$) are all caught with zero escapes.

### Matched 300-Shot Damped BP-OSD-2 Shootout (Regime 2 Realistic Hardware)

Noise inputs: $`p_{\mathrm{2q}} = 1.5 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 3.0 \times 10^{-3}`$, $`p_{\mathrm{loss}} = 0`$, with `1.5x` qutrit gate/measurement/readout multiplier and $`p_{\mathrm{leak}} = 7.5 \times 10^{-4}`$ on $`\mathrm{GF}(3)`$.

| Code | Mode | Slots | `f_phys` (Hz) | `p_trans` / rd | Failures (`HX / HZ / Joint`) | $`p_1`$ / Cycle | Cycles / Atom | Lifetime / Atom (s) |
| --- | --- | ---: | ---: | ---: | --- | --- | ---: | ---: |
| `ibm_bb_144_12_12_r12` | Single-AOD | 24 | 12.64 | $`4.50 \times 10^{-3}`$ | `0 / 1 / 1` | $`2.78 \times 10^{-4}`$ | 149.77 | 11.845 |
| `ibm_bb_144_12_12_r12` | Dual-AOD (4-seg) | 12 | 11.74 | $`4.90 \times 10^{-3}`$ | `0 / 0 / 0` | $`< 8.32 \times 10^{-4}`$ | $`> 50.09`$ | $`> 4.267`$ |
| `ibm_bb_288_12_18_r12` | Single-AOD | 24 | 11.39 | $`5.00 \times 10^{-3}`$ | `0 / 0 / 0` | $`< 8.32 \times 10^{-4}`$ | $`> 25.05`$ | $`> 2.199`$ |
| `ibm_bb_288_12_18_r12` | Dual-AOD (4-seg) | 12 | 10.99 | $`5.23 \times 10^{-3}`$ | `0 / 0 / 0` | $`< 8.32 \times 10^{-4}`$ | $`> 25.05`$ | $`> 2.278`$ |
| `lifted_2t_z8_n384_k8_gf2_r12` | Single-AOD | 64 | 5.24 | $`1.10 \times 10^{-2}`$ | `0 / 0 / 0` | $`< 1.25 \times 10^{-3}`$ | $`> 8.35`$ | $`> 1.595`$ |
| `lifted_2t_z8_n384_k8_gf2_r12` | Dual-AOD (4-seg) | 34 | 4.10 | $`1.38 \times 10^{-2}`$ | `0 / 0 / 0` | $`< 1.25 \times 10^{-3}`$ | $`> 8.35`$ | $`> 2.036`$ |
| `lifted_2t_z8_n384_k8_gf3_r12` | Single-AOD | 60 | 5.58 | $`1.03 \times 10^{-2}`$ | `0 / 0 / 0` | $`< 7.87 \times 10^{-4}`$ | $`> 20.97`$ | $`> 3.760`$ |
| `lifted_2t_z8_n384_k8_gf3_r12` | Dual-AOD (4-seg) | 32 | 4.42 | $`1.29 \times 10^{-2}`$ | `0 / 0 / 0` | $`< 7.87 \times 10^{-4}`$ | $`> 20.97`$ | $`> 4.745`$ |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Single-AOD | 115 | 43.43 | $`1.57 \times 10^{-2}`$ | `1 / 1 / 2` | $`2.79 \times 10^{-4}`$ | 24.03 | 0.553 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Dual-AOD (4-seg) | 60 | 34.02 | $`1.99 \times 10^{-2}`$ | `0 / 0 / 0` | $`< 4.16 \times 10^{-4}`$ | $`> 16.10`$ | $`> 0.473`$ |

### Matched 300-Shot Damped BP-OSD-2 Shootout (Regime 3 Stress with Atom Loss)

Noise inputs: $`p_{\mathrm{2q}} = 4.0 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 8.0 \times 10^{-3}`$, $`p_{\mathrm{loss}} = 1.0 \times 10^{-3}`$, with `1.5x` qutrit gate/measurement/readout multiplier and $`p_{\mathrm{leak}} = 2.0 \times 10^{-3}`$ on $`\mathrm{GF}(3)`$.

| Code | Mode | Slots | Round (us) | `f_phys` (Hz) | $`p_{\mathrm{heat}} / p_{\mathrm{idle}} / p_{\mathrm{trans}}`$ | Failures (`HX / HZ / Joint`) | $`p_1`$ / Cycle (Wilson 95% CI) | Cycles / Atom | Lifetime / Atom (s) |
| --- | --- | ---: | ---: | ---: | --- | --- | --- | ---: | ---: |
| `ibm_bb_144_12_12_r12` | Single-AOD | 24 | 6740.8 | 12.36 | `1.16e-4 / 4.48e-3 / 4.60e-3` | `9 / 8 / 17` | $`4.85 \times 10^{-3}`$ (`[3.02e-3, 7.73e-3]`) | 8.59 | 0.695 |
| `ibm_bb_144_12_12_r12` | Dual-AOD (4-seg) | 12 | 7248.0 | 11.50 | `1.81e-4 / 4.82e-3 / 5.00e-3` | `7 / 9 / 16` | $`4.56 \times 10^{-3}`$ (`[2.80e-3, 7.36e-3]`) | 9.14 | 0.795 |
| `ibm_bb_288_12_18_r12` | Single-AOD | 24 | 7465.0 | 11.16 | `1.36e-4 / 4.96e-3 / 5.10e-3` | `2 / 5 / 7` | $`1.97 \times 10^{-3}`$ (`[9.51e-4, 4.04e-3]`) | 10.60 | 0.949 |
| `ibm_bb_288_12_18_r12` | Dual-AOD (4-seg) | 12 | 7729.8 | 10.78 | `1.86e-4 / 5.14e-3 / 5.33e-3` | `0 / 0 / 0` | $`< 8.32 \times 10^{-4}`$ (`[0.00e+0, 1.06e-3]`) | $`> 25.05`$ | $`> 2.323`$ |
| `lifted_2t_z8_n384_k8_gf2_r12` | Single-AOD | 64 | 16068.2 | 5.19 | `4.13e-4 / 1.07e-2 / 1.11e-2` | `1 / 0 / 1` | $`4.17 \times 10^{-4}`$ (`[7.36e-5, 2.35e-3]`) | 24.96 | 4.813 |
| `lifted_2t_z8_n384_k8_gf2_r12` | Dual-AOD (4-seg) | 34 | 20467.5 | 4.07 | `3.94e-4 / 1.36e-2 / 1.39e-2` | `1 / 1 / 2` | $`8.36 \times 10^{-4}`$ (`[2.29e-4, 3.03e-3]`) | 12.46 | 3.061 |
| `lifted_2t_z8_n384_k8_gf3_r12` | Single-AOD | 60 | 15092.0 | 5.52 | `3.82e-4 / 1.00e-2 / 1.04e-2` | `2 / 2 / 4` | $`1.06 \times 10^{-3}`$ (`[4.11e-4, 2.71e-3]`) | 15.60 | 2.826 |
| `lifted_2t_z8_n384_k8_gf3_r12` | Dual-AOD (4-seg) | 32 | 19003.7 | 4.39 | `3.92e-4 / 1.26e-2 / 1.30e-2` | `6 / 6 / 12` | $`3.21 \times 10^{-3}`$ (`[1.84e-3, 5.59e-3]`) | 5.14 | 1.171 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Single-AOD | 115 | 23173.1 | 43.15 | `4.56e-4 / 1.53e-2 / 1.58e-2` | `12 / 19 / 30` | $`4.38 \times 10^{-3}`$ (`[3.06e-3, 6.22e-3]`) | 1.53 | 0.035 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Dual-AOD (4-seg) | 60 | 29548.1 | 33.84 | `5.15e-4 / 1.95e-2 / 2.00e-2` | `16 / 26 / 41` | $`6.10 \times 10^{-3}`$ (`[4.49e-3, 8.24e-3]`) | 1.10 | 0.032 |

### Candid Head-to-Head Hardware Verdict ($`2T x Z_8`$ vs IBM $`[[288, 12, 18]]_2`$ and Stop-and-Go Dual-AOD Trade-Off)

1. **Key collision-free Dual-AOD physics finding (zero free detours):** Eliminating all mid-flight collisions via 4-segment stop-and-go Separated-Lane Manhattan routing halves the sequential slot count (`1.88x` to `2.00x`) with provable $`\ge 2.00 um`$ clearance everywhere, **but** at $`f_{\mathrm{trap}} = 50\,\mathrm{kHz}`$ the four adiabatic minimum-jerk start/stop segments (entry + X + Y + exit) cost more total shuttle time than two sequential 1-segment straight Single-AOD batches! Consequently, stop-and-go 4-segment Separated-Lane Dual-AOD runs at `0.78x` to `0.97x` the wall-clock speed of Single-AOD ($`10.78\,\mathrm{Hz}`$ vs $`11.16\,\mathrm{Hz}`$ on BB288, $`4.07\,\mathrm{Hz}`$ vs $`5.19\,\mathrm{Hz}`$ on $`2T x Z_8 \mathrm{GF}(2)`$, $`33.84\,\mathrm{Hz}`$ vs $`43.15\,\mathrm{Hz}`$ on 4D single-shot) and increases `p_trans` by 4.4% to 27.0% across Regimes 2 and 3 (4.4% to 26.8% in Regime 3). Achieving a net wall-clock Dual-AOD speedup without mid-flight collisions requires either smooth corner-blended 2D RF chirps (eliminating intermediate $`v = 0`$ stops), higher trap frequencies ($`f_{\mathrm{trap}} >> 50\,\mathrm{kHz}`$), or pairing only batches that are already straight-line collision-free (trading away part of the `2x` slot reduction).
2. **Where IBM $`[[288, 12, 18]]_2`$ wins decisively:** IBM $`[[288, 12, 18]]_2`$ beats $`2T x Z_8 \mathrm{GF}(2)`$ on **physical logical clock speed by `2.15x` under Single-AOD ($`11.16\,\mathrm{Hz}`$ vs $`5.19\,\mathrm{Hz}`$) and `2.65x` under 4-segment Dual-AOD ($`10.78\,\mathrm{Hz}`$ vs $`4.07\,\mathrm{Hz}`$)**, on **encoding rate `k / n` by `2.00x` (`12 / 288` vs `8 / 384`)**, and on **dedicated atom footprint (576 vs 768 atoms)**, while achieving 0/300 failures ($`< 8.32 \times 10^{-4}`$, $`> 2.323 s/atom`$) in Regime 3 Dual-AOD.
3. **Where $`2T x Z_8 \mathrm{GF}(2)`$ $`[[384, 8, 16]]_2`$ wins:** Under the physically faster Single-AOD schedule in Regime 3, $`2T x Z_8 \mathrm{GF}(2)`$ achieves 1/300 failures ($`p_1 = 4.17 \times 10^{-4}`$, `4.813 s/atom`, vs 7/300 / $`1.97 \times 10^{-3}`$ / `0.949 s/atom` for BB288 Single-AOD and 17/300 / $`4.85 \times 10^{-3}`$ / `0.695 s/atom` for BB144 Single-AOD) and carries exact Tanner girth 8 versus 6 on IBM bivariate-bicycle codes. At 300 shots, the Regime 3 Dual-AOD failure difference between `IBM BB288` (0/300, 95% CI `[0, 1.06e-3]`) and $`2T x Z_8 \mathrm{GF}(2)`$ (2/300, 95% CI `[2.29e-4, 3.03e-3]`) has overlapping confidence intervals.
4. **Where 4D single-shot $`[[384, 6, 8]]_2`$ and qutrit $`2T x Z_8 \mathrm{GF}(3)`$ stand:** Single-AOD 4D single-shot reaches $`43.15\,\mathrm{Hz}`$ (`3.87x` faster than BB288 Single-AOD and `8.32x` faster than $`2T x Z_8 \mathrm{GF}(2)`$ Single-AOD) at the cost of a $`4.38 \times 10^{-3}`$ Regime 3 error rate. Qutrit $`2T x Z_8 \mathrm{GF}(3)`$ Single-AOD ($`5.52\,\mathrm{Hz}`$, 4/300, $`p_1 = 1.06 \times 10^{-3}`$, `2.826 s/atom`) beats `BB144` ($`4.85 \times 10^{-3}`$) by `4.6x` on $`p_1`$ while trailing `BB288` on clock (`2.02x` slower) and suffering under the extra 26% idle overhead of 4-segment Dual-AOD (12/300, $`p_1 = 3.21 \times 10^{-3}`$).

## Part 2: Quantitative RS1 $`Z_3^B`$ Bulk-Split $`\mathrm{SU}(5)`$ Phenomenology Audit

Using exact closed-form AdS_5 Neumann Green's function integrals cross-checked against composite 16-point Gauss-Legendre quadrature (max relative error $`6.55 \times 10^{-14}`$ on `Z -> b_L bbar_L`) and genuine 2D nested tensor-product composite 16-point Gauss-Legendre integration directly over $`(u, v) in (0, 1]^2`$ split along the diagonal $`u = v`$ in smooth log coordinates $`(y_1, y_2) = (-\ln u, -\ln v)`$ (max relative error $`2.83 \times 10^{-15}`$ on kaon $`R_4`$), we audit bare non-custodial $`\mathrm{SU}(2)_L x U(1)_Y`$ versus custodial $`\mathrm{SO}(5) x U(1)_X`$ ($`P_{LR}`$) RS1 from $`M_{\mathrm{KK}} = 3.4595\,\mathrm{TeV}`$ ($`L_5 = 34`$, $`k pi r_c = 32.7224`$) to $`25.0\,\mathrm{TeV}`$.

**Fixed-scale RG matching disclosure:** Throughout the $`M_{\mathrm{KK}} = 3.46`$ to $`25.0\,\mathrm{TeV}`$ scan, the SM matching inputs in $`|\mathrm{Im} C_4^K(M_{\mathrm{KK}})|`$ are held fixed at their $`3.5\,\mathrm{TeV}`$ running values ($`alpha_s(3.5\,\mathrm{TeV}) = 0.0802`$, $`m_d(3.5\,\mathrm{TeV}) = 2.2\,\mathrm{MeV}`$, $`m_s(3.5\,\mathrm{TeV}) = 45\,\mathrm{MeV}`$, and UTfit bound $`3.906 \times 10^{-11}\,\mathrm{TeV}^-2`$). Because QCD running suppresses $`alpha_s(M_{\mathrm{KK}})`$ and $`m_d(M_{\mathrm{KK}}) m_s(M_{\mathrm{KK}})`$ mildly as $`M_{\mathrm{KK}}`$ rises above $`3.5\,\mathrm{TeV}`$, the `10..25 TeV` scan points are conservative by roughly 15% to 25% relative to a full scale-dependent RG match.

| $`M_{\mathrm{KK}}`$ (TeV) | $`m_{g^{(1)}}`$ (TeV) | `S_tree` | `T_bare` | Bare $`Delta chi^2`$ | Cust `T=0` $`Delta chi^2`$ | Cust $`+0.05`$ $`Delta chi^2`$ | Bare $`delta g_{b_L} / g_{b_L}`$ ($`c=7/24`$ / `c=0`) | $`eps_K`$ / Bound ($`Y_*=3`$) | $`eps_K`$ / Bound ($`Y_*=1`$) | $`eps_K`$ / Bound (`P11`) | $`m_{LZP}`$ (TeV) | Clears All ($`Cust, Y_*=3`$) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | --- |
| **3.46** | **8.49** | **0.0309** | **0.329** | **119.1 (FAIL)** | **9.77 (TENS)** | **1.23 (PASS)** | `-1.91e-3 / -3.69e-3` | **4.51x (FAIL)** | **40.63x (FAIL)** | **556.8x (FAIL)** | **6.70** | **No** |
| 5.00 | 12.27 | 0.0148 | 0.155 | 16.8 (FAIL) | 6.53 (TENS) | 0.29 (PASS) | `-9.01e-4 / -1.75e-3` | 2.14x (FAIL) | 19.23x (FAIL) | 307.6x (FAIL) | 9.68 | No |
| **7.50** | **18.41** | **0.0066** | **0.068** | **0.5 (PASS)** | **5.15 (PASS)** | **0.07 (PASS)** | `-3.95e-4 / -7.67e-4` | **0.94x (PASS)** | 8.44x (FAIL) | 160.1x (FAIL) | 14.53 | **Yes** |
| 10.00 | 24.54 | 0.0037 | 0.038 | 0.3 (PASS) | 4.70 (PASS) | 0.04 (PASS) | `-2.20e-4 / -4.27e-4` | 0.52x (PASS) | 4.70x (FAIL) | 100.7x (FAIL) | 19.37 | Yes |
| 12.00 | 29.45 | 0.0026 | 0.026 | 1.0 (PASS) | 4.54 (PASS) | 0.03 (PASS) | `-1.52e-4 / -2.95e-4` | 0.36x (PASS) | 3.25x (FAIL) | 75.0x (FAIL) | 23.24 | Yes |
| 15.00 | 36.81 | 0.0016 | 0.017 | 1.9 (PASS) | 4.40 (PASS) | 0.03 (PASS) | `-9.67e-5 / -1.87e-4` | 0.23x (PASS) | 2.06x (FAIL) | 52.4x (FAIL) | 29.05 | Yes |
| 20.00 | 49.08 | 0.0009 | 0.009 | 2.8 (PASS) | 4.30 (PASS) | 0.03 (PASS) | `-5.39e-5 / -1.04e-4` | 0.13x (PASS) | 1.15x (FAIL) | 32.9x (FAIL) | 38.74 | Yes |
| 25.00 | 61.35 | 0.0006 | 0.006 | 3.3 (PASS) | 4.25 (PASS) | 0.03 (PASS) | `-3.42e-5 / -6.63e-5` | 0.08x (PASS) | 0.73x (PASS) | 23.0x (FAIL) | 48.42 | Yes |

### Exact Minimum $`M_{\mathrm{KK}}`$ Thresholds and $`Z_3^B`$ Exotic LZP Spectrum ($`M_{\mathrm{KK}} = 3.46\,\mathrm{TeV}`$)

| Constraint | Exact Minimum $`M_{\mathrm{KK}}`$ (TeV) | Corresponding $`m_{g^{(1)}}`$ (TeV) | Status at $`M_{\mathrm{KK}} = 3.46\,\mathrm{TeV}`$ |
| --- | ---: | ---: | --- |
| Custodial $`S`$ alone ($`S \le +0.127`$) | 1.70 | 4.18 | **PASS** ($`S = 0.0309`$) |
| LHC Run-2/Run-3 KK-gluon ($`m_{g^{(1)}} \ge 5.5\,\mathrm{TeV}`$) | 2.24 | 5.50 | **PASS** ($`8.49\,\mathrm{TeV}`$) |
| Bare `Z -> b_L bbar_L` ($`c_{Q3} = 0`$, $`\vert delta g_{b_L} / g_{b_L}\vert \le 2.5 \times 10^{-3}`$) | 4.19 | 10.29 | **FAIL** (`-3.69e-3`, $`P_{LR}`$ custodial = 0 PASS) |
| Custodial strict $`T = 0`$ correlated 2D `(S, T)` ($`Delta chi^2 \le 5.99`$) | 5.62 | 13.79 | **TENSION** ($`Delta chi^2 = 9.77`$, $`+0.05`$ 1-loop `Delta T` -> 1.23 PASS) |
| Bare non-custodial `(S, T)` (`min_m_kk_bare_st_95cl_tev`, $`Delta chi^2 \le 5.99`$) | 5.84 | 14.32 | **FALSIFIED** ($`T_{\mathrm{bare}} = 0.329`$, $`Delta chi^2 = 119.1`$) |
| Minimal anarchic kaon $`eps_K`$ ($`Y_* = 3`$, $`\sin phi = 0.5`$) | **7.27** | **17.83** | **FALSIFIED** (`4.51x` over UTfit bound, needs $`\ge 4.51x`$ alignment at $`3.46\,\mathrm{TeV}`$) |
| Minimal anarchic kaon $`eps_K`$ ($`Y_* = 1`$, $`\sin phi = 0.5`$) | 21.43 | 52.58 | **FALSIFIED** (`40.63x` over bound) |
| Bare $`SPLIT10_{\mathrm{P11}}`$ profiles at $`L_5 = 34`$ with anarchic $`O(1)`$ phase | 174.61 | 428.50 | **FALSIFIED** without flavor alignment (`556.8x` over bound) |
| **Simultaneous custodial EWPT + LHC + anarchic $`eps_K`$ ($`Y_* = 3`$)** | **7.27** | **17.83** | Requires either $`M_{\mathrm{KK}} \ge 7.27\,\mathrm{TeV}`$ or $`\ge 4.51x`$ alignment ($`Y_* = 3`$) |

**Exotic $`Z_3^B`$ `(-,+)` spectrum and LZP cosmology constraint at $`M_{\mathrm{KK}} = 3.46\,\mathrm{TeV}`$:** Exact $`Z_3^B`$ (`3B mod 9`) combined with $`\mathrm{SU}(3)_c`$ color conservation forces every Standard Model color-singlet final state to satisfy $`3B = 0 (mod 3)`$, so any `(-,+)` exotic carrying $`3B = +-1 (mod 9)`$ (or colored baryon-neutral $`3B = 0`$) is strictly stable if it is the lightest exotic (LZP). Solving exact Bessel roots $`J_{c - 1/2}(x) = 0`$ for our $`SPLIT10_{\mathrm{P11},\mathrm{UNIF},\mathrm{SAFE}}`$ third-generation localizations gives:

| Bulk Multiplet | `(-,+)` Exotic States | $`c_3`$ | `3B mod 9` | Root $`x_1`$ | Mass at $`3.46\,\mathrm{TeV}`$ (TeV) | Relic Nature if Lightest |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| $`10_u`$ | `Q'`, $`e^{c'}`$ | $`5/24`$ | 8 | 1.9369 | **6.70** | Colored/charged (CHAMP constraint -> requires $`T_{\mathrm{RH}} \le 223\,\mathrm{GeV}`$ or brane-mass shift) |
| $`10_Q`$ | $`u^{c'}`$, $`e^{c'}`$ | $`7/24`$ | 1 | 2.0747 | 7.18 | Colored/charged |
| $`10_e`$ | `Q''`, $`u^{c''}`$ | $`12/24`$ | 0 | 2.4048 | 8.32 | Colored baryon-neutral |
| $`5bar_d`$ | $`L' = (nu_L', e_L')`$ | $`14/24`$ | 8 | 2.5322 | 8.76 | Color-singlet doublet containing neutral $`nu_L'`$ (viable LZP DM if made lightest) |
| $`5bar_L`$ | $`d^{c'}`$ | $`14/24`$ | 0 | 2.5322 | 8.76 | Colored baryon-neutral |

**5D NDA perturbativity:** At $`L_5 = 34`$, the 5D $`\mathrm{SU}(5)`$ gauge loop factor is $`5 g_5^2 k / (24 pi^3) = 0.0780`$, giving $`Lambda_{\mathrm{NDA}} = 12.82 k > M_5 = 2.656 k`$ ($`N_{\mathrm{KK}}^{M_5} = 2.656 / pi = 0.845`$ below $`M_5`$, and $`N_{\mathrm{KK}}^{NDA} = 12.82 / pi = 4.08`$ below $`Lambda_{\mathrm{NDA}}`$), so the gauge sector remains perturbative. Raising the 5D Yukawa coupling to $`Y_* = 3`$ to reduce $`M_{\mathrm{KK}}^{\min}(eps_K)`$ from $`21.43\,\mathrm{TeV}`$ to $`7.27\,\mathrm{TeV}`$ pushes the Yukawa sector right up against its 5D NDA ceiling $`Y_*^{\max} \sim 4 pi / sqrt(N_c N_{\mathrm{KK}})`$ (which evaluates to `~ 3.6` for $`N_c = 3`$ colors and $`N_{\mathrm{KK}}^{NDA} = 4.08`$, or `~ 4.4` at the effective IR cutoff $`Lambda_{\mathrm{IR}} / M_{\mathrm{KK}} = 2.66`$).

## Part 3: Lean 4.35.0 Formal Theorems

Module: `code/proof/Vibe/DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology.lean` (compiled with Lean 4.35.0, 0 errors, 0 warnings, `0 sorry`, 0 custom axioms, `check-lean-hygiene.ts --strict-portability` `CLEAN PASS`, and `check-lean-refuto.ts` 3/3 probes killed with 0 survived and 0 malformed):

1. **`thm_dabfp_bb288_commutation_f3_css_and_dual_aod_schedule`**: Proves shift distinctness and exact $`F_2[Z_{12} x Z_{12}]`$ polynomial commutation $`A B = B A`$ for IBM $`[[288, 12, 18]]_2`$, genuine finite-group $`F_3[G]`$ lifted-product CSS orthogonality $`H_X H_Z^T = 0 (mod 3)`$ for $`H_X = [L(p) | R(q)]`$ and $`H_Z = [R(q)^T | 2 L(p)^T]`$ (using `mul_assoc` and $`(1 : ZMod 3) + 2 = 0`$) plus the exact $`F_3`$ dual-pairing non-triviality bridge, and substantive Separated-Lane Dual-AOD scheduling theorems (`(B + 1) / 2` slot packing, grid-coherence preservation `srcX i = srcX j <-> dstX i = dstX j`, continuous-time $`\ge 1/2`$-pitch clearance across all 4 segments from disjoint integer endpoints alone, a non-vacuous positive `IsValidDualAODSlot` witness for head-on swapped traps, and three explicit negative controls for intra-AOD crossings, destination collisions, and unseparated mid-flight head-on collision $`sqDist2D = 0`$ at $`s = 1/2`$).
2. **`thm_dabfp_rs1_custodial_ewpt_kaon_fcnc_and_z3b_lzp_stability`**: Proves genuine algebraic custodial $`\mathrm{SO}(5) x U(1)_X`$ ($`P_{LR}`$) cancellations ($`rs1TFromGaugeGF = 0`$ when $`gIR_L = gIR_R`$, and $`rs1DeltaGbLFromLR = 0`$ when $`g_L = g_R`$, $`T_L^3(b_L) = T_R^3(b_L)`$, $`T_L^3(H) + T_R^3(H) = 0`$) paired with bare non-custodial negative controls ($`T_{\mathrm{bare}} > 0`$ and bare $`delta g_{b_L} < 0`$), exact positivity and $`1 / M_{\mathrm{KK}}^2`$ lower-bound equivalences for $`S_{\mathrm{RS1}}`$, `T_bare`, and $`|\mathrm{Im} C_4^K| > 0`$ with simultaneous clearance $`M_{\mathrm{KK}}^2 \ge \max(M_S^2, M_K^2)`$, $`Z_3^B`$ proton stability, and all three $`\mathrm{SU}(3)_c`$ color-triality residue theorems ($`\% 3 = 0, 1, 2`$) for LZP stability.
3. **`thm_dabfp_hardware_and_rs1_phenomenology_scope_boundary`**: Bounds Dual-AOD batch speedup at $`\le 2x`$ ($`B \le 2 * ((B + 1) / 2)`$), separates finite-size ($`n \le 384`$) neutral-atom benchmarks from asymptotic `n -> infinity` thresholds, and proves that any fixed positive `(piVal, v, mKK, lWarp, cMax)` with $`S_{\mathrm{RS1}} > 0`$ admits both aligned and anarchic UV completions with opposite $`eps_K`$ verdicts.

## Verification Command and Verbatim Gate Summary

```sh
tsx test/verify/dual-aod-bb288-f3-distance-and-rs1-z3b-su5-phenomenology-lab.ts
```

Verbatim verified output (7/7 PASS, 11/11 live mutants killed, bit-identical stdout across back-to-back runs):

```text
[PASS] G01 Cryptographic SHA-256 & finiteness integrity (smoke + full) :: smoke SHA=ff54f37710d4 | active(full) SHA=294965dbde55 | 0 non-finite
[PASS] G02 Independent TS GF(2)/GF(3) matrix, CSS & logical witness check (BB288, 2TxZ8 F_3/F_2) :: 2TxZ8_F3 d_X=[10,22] d_Z=[10,22] (exact=false) | BB288 d=[12,18] | 2TxZ8_F2 d=[12,16]
[PASS] G03 Independent TS 100%-layer Separated-Lane Dual-AOD clearance & edge-coverage check :: 100% layers verified: 150 Dual-AOD slots / 10272 moves (0 crossings, 0 bystanders, 0 endpoint/midflight collisions, minClear=2.00um) | BB288 24->12, 2TxZ8_GF2 64->34
[PASS] G04 Independent TS Rb-87 16-pt GL heating, timing & Single-vs-Dual AOD shootout cross-check :: maxRelErr=1.53e-16 | R3 Single/Dual: BB288=7/300(11.16Hz)/0/300(10.78Hz) vs 2TxZ8_GF2=1/300(5.19Hz)/2/300(4.07Hz)
[PASS] G05 Independent TS RS1 EWPT (S/T/ZbL), kaon eps_K, LHC, NDA & Z_3^B LZP check :: maxRelErr=1.80e-16 | @3.46TeV: S=0.0309 T_bare=0.329 (FAIL) | dg_bL(c=0)=-3.69e-3 | epsK(Y=3)=4.51x (min M_KK=7.27TeV) | m_g1=8.49TeV (PASS)
[PASS] G06 Lean 4.35.0 static hygiene & private-path / phase-token leak scan :: Lean 4.35.0 module hygiene clean (3 public thm_dabfp_* theorems, 0 banned tokens, 0 leaks)
[PASS] G07 Live perturbed-computation mutant suite (11 mutants via runMutantSuite) :: 11/11 live mutants killed (0 survived)
ALL GATES PASSED (7/7)
```
