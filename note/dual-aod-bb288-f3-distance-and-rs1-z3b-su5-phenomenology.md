# Dual-AOD qLDPC Shootout Against IBM [[288, 12, 18]]_2, 2T x Z_8 F_3 Minimum Distance, and Quantitative RS1 Z_3^B Bulk-Split SU(5) Phenomenology

**Scope:** Compiled Rust (`code/compute/physics/dual-aod-bb288-f3-distance-rs1-z3b-su5-rust/src/main.rs`), fail-closed TypeScript cross-verification (`test/verify/dual-aod-bb288-f3-distance-and-rs1-z3b-su5-phenomenology-lab.ts`), and custom-axiom-free Lean 4.35.0 formalization (`code/proof/Vibe/DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology.lean`) closing three open hardware and phenomenology questions: (1) deterministic distance certification for the qutrit code `2T x Z_8 F_3` (`[[384, 8, d]]_3`) alongside IBM's Abelian `12 x 12` bivariate-bicycle code `[[288, 12, 18]]_2`, (2) hardware-aware 2T layout optimization and Dual-AOD (two independent crossed-AOD arrays with verified zero intra-AOD crossings, zero bystander pickups, and zero inter-AOD collisions) neutral-atom shootout comparing `[[384, 8, 16]]_2`, `[[288, 12, 18]]_2`, `[[144, 12, 12]]_2`, `[[384, 8, d]]_3`, and 4D single-shot `[[384, 6, 8]]_2`, and (3) a quantitative RS1 electroweak precision (`S`, `T`, `delta g_{b_L}`), kaon FCNC (`eps_K`), LHC KK-gluon/KK-graviton, 5D NDA perturbativity, and `Z_3^B` exotic LZP stability audit across `M_KK = 3.46` to `25.0 TeV`.

**Does not prove:** Asymptotic `n -> infinity` qLDPC fault-tolerance thresholds, continuous-time Rydberg master-equation dynamics, exact finite-field matrix distances inside Lean (certified in compiled Rust and cross-checked in TypeScript), or a UV-complete 5D strong-coupling or flavor-aligned completion of the Standard Model.

## Reproducibility and Parameter Disclosure

- **Rust full artifact:** `code/compute/physics/dual-aod-bb288-f3-distance-rs1-z3b-su5-rust/results-full.json`
- **Full payload SHA-256:** `1252d5b0b68a323ec97594295b4cd5a1cf7e76a986ed6bcbf2245307d5c1ae1e`
- **Smoke artifact:** `code/compute/physics/dual-aod-bb288-f3-distance-rs1-z3b-su5-rust/results-smoke.json` (SHA-256 `bd5fdb5143b2f371bbd172dd15cb5c2ab450529bb6101fd7b5246bc467cb9f06`, 25 shots/point)
- **Full run budget:** 300 matched Monte Carlo shots per point across all 5 codes, 2 hardware regimes, and both Single-AOD and Dual-AOD schedules (20 shootout rows), 160 parallel 2-row Stern ISD permutations over `F_3` and 32 over `F_2`, plus dynamic-degree and disjoint-check MRV Branch-and-Bound lower bounds.
- **Parameter count:** `k_continuous = 6`, `k_discrete = 4`.
  - Continuous physical inputs: `m_Rb87 = 1.443160895e-25 kg`, optical-tweezer pitch `4.0 um`, trap depth `1.0 mK`, nominal trap frequency `50 kHz`, `T_2 = 1.5 s`, Regime 2 (`p_2q = 1.5e-3`, `p_meas = 3.0e-3`, `p_loss = 0`) and Regime 3 (`p_2q = 4.0e-3`, `p_meas = 8.0e-3`, `p_loss = 1.0e-3`) noise points, PDG 2024 EWPT (`v = 246.22 GeV`, `M_Z = 91.188 GeV`, `sin^2 theta_W = 0.23129`, `S = -0.01 +- 0.07`, `T = +0.04 +- 0.06`, `rho = +0.92`), UTfit high-scale kaon bound (`|Im C_4^K(M_KK)| <= 3.906e-11 TeV^-2`, `alpha_s(3.5 TeV) = 0.0802`, `m_d = 2.2 MeV`, `m_s = 45 MeV`), and warped 5D `SU(5)` geometry (`k / M_Pl_red = 0.231`, `L_5 = 34`, `M_KK(L_5 = 34) = 3.4595 TeV`, `Lambda_UV = M_5 = 2.656 k`).
  - Discrete algorithmic and model choices: 48-start swap-plus-insertion 2T layout optimization, Dual-AOD two-array scheduling, code family generators (`IBM BB144`, `IBM BB288`, `2T x Z_8 GF(2)`, `2T x Z_8 GF(3)`, `4D twisted single-shot`), and 8-point `M_KK` bare-vs-custodial RS1 scan with `Z_3^B` `SPLIT10_P11` exotic spectrum.

## Part 1A: Exact Code Verification and Distance Certification (`2T x Z_8 F_3` and IBM `[[288, 12, 18]]_2`)

Both newly audited codes are constructed directly from their exact group-algebra generators, verified for exact CSS orthogonality (`H_X H_Z^T = 0`), exact logical dimension `k`, exact check weights, and exact Tanner girth in both Rust and TypeScript:

- **IBM `[[288, 12, 18]]_2` (`ell = 12, m = 12`, `A = x^3 + y^2 + y^7`, `B = y^3 + x + x^2`):** verified `n = 288`, `m_X = m_Z = 144`, `n_atoms_dedicated = 576`, exact `k = 12`, weight-6 checks, exact Tanner girth `6`, and `0` `H_X H_Z^T (mod 2)` defects.
- **`2T x Z_8 F_3` (`a = [(0,0,1), (2,4,1), (10,3,1)]`, `b = [(0,0,1), (9,4,1), (10,4,2)]`):** verified `n = 384`, `m_X = m_Z = 192`, `n_atoms_dedicated = 768`, exact `k = 8` (`k_qubit_equiv = 12.68`), weight-6 checks, exact Tanner girth `8`, and `0` `H_X H_Z^T (mod 3)` defects.

Every reported upper-bound logical codeword witness `w_X` and `w_Z` is verified in both Rust and TypeScript to satisfy `H_perp w = 0 (mod q)` with `0` defects and to lie strictly outside `rowspace(H_stab)` by full finite-field Gaussian elimination.

| Code | Field | `[n, k]` | `d_X` Bracket `[lb, ub]` | `d_X` BnB Nodes | `d_Z` Bracket `[lb, ub]` | `d_Z` BnB Nodes | Exact Certified (`lb == ub`) |
| --- | --- | --- | --- | ---: | --- | ---: | --- |
| `lifted_2t_z8_n384_k8_gf3_r12` | `GF(3)` | `[384, 8]` | `[10, 22]` | 9,337,385 | `[10, 22]` | 7,446,141 | `false` (honest deterministic bracket) |
| `ibm_bb_288_12_18_r12` | `GF(2)` | `[288, 12]` | `[12, 18]` | 7,413,644 | `[12, 18]` | 10,562,007 | `false` (recovers known `d = 18` witnesses) |
| `lifted_2t_z8_n384_k8_gf2_r12` | `GF(2)` | `[384, 8]` | `[12, 16]` | 6,061,316 | `[12, 16]` | 5,598,679 | `false` in fast budget (exact `d = 16` certified in baseline) |

**Honest status on `2T x Z_8 F_3`:** Under the fast reproducible `< 30 s` budget, dynamic-degree MRV Branch-and-Bound exhausts all weights `<= 9` (`d_X, d_Z >= 10`) while parallel 2-row Stern ISD finds explicit verified weight-`22` logical codewords on both `X` and `Z` sectors (`d in [10, 22]`). A deeper exploratory run (`1.5M` nodes/task, `968M` total nodes) further raised the deterministic lower bound to `d_X, d_Z >= 14` (`d in [14, 22]`) without finding any logical codeword below weight `22`. Full exact closure (`d_lb == d_ub`) over `F_3` at weight `14..21` remains computationally open because ternary branching adds a `2^w` factor over binary codes.

## Part 1B: Hardware-Aware Layout Optimization and Dual-AOD Neutral-Atom Shootout

Using a 48-start swap-plus-insertion 2T layout optimizer targeting Dual-AOD slot count, single-AOD batch counts on `2T x Z_8 GF(2)` drop from `68` to `64` and on `2T x Z_8 GF(3)` drop from `68` to `60`. Pairing disjoint batches within each matching layer onto two independent crossed-AOD arrays (`AOD-0` and `AOD-1`) reduces sequential slots per round by `1.88x` to `2.00x` while preserving exact `0` intra-AOD crossings, `0` stationary bystander pickups, and `0` inter-AOD source or destination collisions across all `150` Dual-AOD slots and `10,272` trap moves (100% independently re-verified in TypeScript).

| Code | `[n, k]` | Atoms | Girth | Single-AOD Batches (`X + Z`) | Dual-AOD Slots (`X + Z`) | Slot Ratio | RMS Shuttle `X / Z` (um) | Max Shuttle (um) | Crossings / Bystanders / Collisions |
| --- | --- | ---: | ---: | --- | --- | ---: | --- | ---: | --- |
| `ibm_bb_144_12_12_r12` | `[144, 12]` | 288 | 6 | 24 (`12 + 12`) | 12 (`6 + 6`) | `2.00x` | `29.62 / 29.62` | 88.09 | `0 / 0 / 0` |
| `ibm_bb_288_12_18_r12` | `[288, 12]` | 576 | 6 | 24 (`12 + 12`) | 12 (`6 + 6`) | `2.00x` | `38.95 / 38.95` | 88.09 | `0 / 0 / 0` |
| `lifted_2t_z8_n384_k8_gf2_r12` | `[384, 8]` | 768 | 8 | 64 (`32 + 32`) | 34 (`17 + 17`) | `1.88x` | `54.54 / 54.54` | 140.46 | `0 / 0 / 0` |
| `lifted_2t_z8_n384_k8_gf3_r12` | `[384, 8]` | 768 | 8 | 60 (`30 + 30`) | 32 (`16 + 16`) | `1.88x` | `49.50 / 49.50` | 136.82 | `0 / 0 / 0` |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | `[384, 6]` | 896 | 6 | 115 (`60 + 55`) | 60 (`31 + 29`) | `1.92x` | `41.09 / 41.47` | 108.07 | `0 / 0 / 0` |

**Paired Dual-AOD negative controls:** Deliberately injecting an intra-AOD crossing (`45` violations detected), dropping one occupied trap from a rectangular subgrid (`1` bystander pickup detected), colliding an `AOD-1` source with `AOD-0` (`1` source collision detected), and colliding an `AOD-1` destination with `AOD-0` (`1` destination collision detected) are all caught with zero escapes.

### Matched 300-Shot Damped BP-OSD-2 Shootout (Regime 2 Realistic Hardware)

Noise inputs: `p_2q = 1.5e-3`, `p_meas = 3.0e-3`, `p_loss = 0`, with `1.5x` qutrit gate/meas factor and `p_leak = 7.5e-4` on `GF(3)`.

| Code | Mode | Slots | `f_phys` (Hz) | `p_trans` / rd | Failures (`HX / HZ / Joint`) | `p_1` / Cycle | Cycles / Atom | Lifetime / Atom (s) |
| --- | --- | ---: | ---: | ---: | --- | --- | ---: | ---: |
| `ibm_bb_144_12_12_r12` | Single-AOD | 24 | 16.74 | `3.87e-3` | `0 / 0 / 0` | `< 8.32e-4` | `> 50.09` | `> 2.992` |
| `ibm_bb_144_12_12_r12` | Dual-AOD | 12 | 25.94 | `2.63e-3` | `0 / 0 / 0` | `< 8.32e-4` | `> 50.09` | `> 1.931` |
| `ibm_bb_288_12_18_r12` | Single-AOD | 24 | 15.60 | `4.43e-3` | `0 / 0 / 0` | `< 8.32e-4` | `> 25.05` | `> 1.605` |
| `ibm_bb_288_12_18_r12` | Dual-AOD | 12 | 21.61 | `3.06e-3` | `0 / 0 / 0` | `< 8.32e-4` | `> 25.05` | `> 1.159` |
| `lifted_2t_z8_n384_k8_gf2_r12` | Single-AOD | 64 | 7.31 | `9.66e-3` | `0 / 0 / 0` | `< 1.25e-3` | `> 8.35` | `> 1.142` |
| `lifted_2t_z8_n384_k8_gf2_r12` | Dual-AOD | 34 | 10.91 | `6.32e-3` | `0 / 0 / 0` | `< 1.25e-3` | `> 8.35` | `> 0.766` |
| `lifted_2t_z8_n384_k8_gf3_r12` | Single-AOD | 60 | 7.40 | `9.18e-3` | `0 / 0 / 0` | `< 7.87e-4` | `> 20.97` | `> 2.836` |
| `lifted_2t_z8_n384_k8_gf3_r12` | Dual-AOD | 32 | 11.11 | `6.03e-3` | `0 / 0 / 0` | `< 7.87e-4` | `> 20.97` | `> 1.888` |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Single-AOD | 115 | 58.52 | `1.29e-2` | `0 / 1 / 1` | `1.39e-4` | 48.14 | 0.823 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Dual-AOD | 60 | 101.75 | `7.92e-3` | `0 / 0 / 0` | `< 4.16e-4` | `> 16.10` | `> 0.158` |

### Matched 300-Shot Damped BP-OSD-2 Shootout (Regime 3 Stress with Atom Loss)

Noise inputs: `p_2q = 4.0e-3`, `p_meas = 8.0e-3`, `p_loss = 1.0e-3`.

| Code | Mode | Slots | Round (us) | `f_phys` (Hz) | `p_heat / p_idle / p_trans` | Failures (`HX / HZ / Joint`) | `p_1` / Cycle (Wilson 95% CI) | Cycles / Atom | Lifetime / Atom (s) |
| --- | --- | ---: | ---: | ---: | --- | --- | --- | ---: | ---: |
| `ibm_bb_144_12_12_r12` | Single-AOD | 24 | 5128.2 | 16.25 | `5.55e-4 / 3.41e-3 / 3.97e-3` | `7 / 5 / 12` | `3.40e-3` (`[1.94e-3, 5.91e-3]`) | 12.27 | 0.755 |
| `ibm_bb_144_12_12_r12` | Dual-AOD | 12 | 3362.4 | 24.78 | `4.87e-4 / 2.24e-3 / 2.73e-3` | `8 / 6 / 14` | `3.97e-3` (`[2.36e-3, 6.64e-3]`) | 10.48 | 0.423 |
| `ibm_bb_288_12_18_r12` | Single-AOD | 24 | 5491.6 | 15.17 | `8.82e-4 / 3.65e-3 / 4.53e-3` | `1 / 2 / 3` | `8.37e-4` (`[2.84e-4, 2.45e-3]`) | 24.89 | 1.640 |
| `ibm_bb_288_12_18_r12` | Dual-AOD | 12 | 4006.9 | 20.80 | `4.96e-4 / 2.67e-3 / 3.16e-3` | `0 / 1 / 1` | `2.78e-4` (`[4.91e-5, 1.57e-3]`) | 74.89 | 3.601 |
| `lifted_2t_z8_n384_k8_gf2_r12` | Single-AOD | 64 | 11548.4 | 7.22 | `2.11e-3 / 7.67e-3 / 9.76e-3` | `1 / 0 / 1` | `4.17e-4` (`[7.36e-5, 2.35e-3]`) | 24.96 | 3.459 |
| `lifted_2t_z8_n384_k8_gf2_r12` | Dual-AOD | 34 | 7790.7 | 10.70 | `1.24e-3 / 5.18e-3 / 6.42e-3` | `0 / 0 / 0` | `< 1.25e-3` (`[0.00, 1.59e-3]`) | `> 8.35` | `> 0.781` |
| `lifted_2t_z8_n384_k8_gf3_r12` | Single-AOD | 60 | 11417.5 | 7.30 | `1.71e-3 / 7.58e-3 / 9.28e-3` | `4 / 0 / 4` | `1.06e-3` (`[4.11e-4, 2.71e-3]`) | 15.60 | 2.138 |
| `lifted_2t_z8_n384_k8_gf3_r12` | Dual-AOD | 32 | 7653.6 | 10.89 | `1.05e-3 / 5.09e-3 / 6.13e-3` | `1 / 2 / 3` | `7.92e-4` (`[2.69e-4, 2.32e-3]`) | 20.84 | 1.914 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Single-AOD | 115 | 17236.9 | 58.02 | `1.61e-3 / 1.14e-2 / 1.30e-2` | `13 / 14 / 26` | `3.77e-3` (`[2.57e-3, 5.50e-3]`) | 1.78 | 0.031 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Dual-AOD | 60 | 9978.2 | 100.22 | `1.39e-3 / 6.63e-3 / 8.01e-3` | `10 / 17 / 27` | `3.92e-3` (`[2.69e-3, 5.68e-3]`) | 1.71 | 0.017 |

### Candid Head-to-Head Hardware Verdict (`2T x Z_8` vs IBM `[[288, 12, 18]]_2`)

1. **Where IBM `[[288, 12, 18]]_2` wins decisively:** IBM `[[288, 12, 18]]_2` beats `2T x Z_8 GF(2)` on **physical logical clock speed by `1.94x` under Dual-AOD (`20.80 Hz` vs `10.70 Hz`) and `2.10x` under Single-AOD (`15.17 Hz` vs `7.22 Hz`)**, on **encoding rate `k / n` by `2.00x` (`12 / 288` vs `8 / 384`)**, and on **dedicated atom footprint (`576` vs `768` atoms)**, while closing the Regime 3 error gap to `1/300` (`p_1 = 2.78e-4`, `74.89` cycles/atom, `3.601 s/atom`) under Dual-AOD.
2. **Where `2T x Z_8 GF(2)` `[[384, 8, 16]]_2` wins:** Dual-AOD boosts `2T x Z_8 GF(2)` clock from `7.22 Hz` to `10.70 Hz` (`1.48x` faster) and cuts per-round transport noise from `9.76e-3` to `6.42e-3`, achieving `0/300` failures in Regime 3 Dual-AOD (`1/300` in Single-AOD, `3.459 s/atom`, vs `3/300` for BB288 Single-AOD and `12/300` for BB144 Single-AOD) and exact Tanner girth `8` versus `6` on IBM bivariate-bicycle codes. At 300 shots, the Dual-AOD Regime 3 error-rate difference between `2T x Z_8 GF(2)` (`0/300`, 95% CI `[0, 1.59e-3]`) and `IBM BB288` (`1/300`, 95% CI `[4.91e-5, 1.57e-3]`) is statistically indistinguishable.
3. **Where 4D single-shot `[[384, 6, 8]]_2` wins and loses:** Dual-AOD pushes 4D single-shot to `100.22 Hz` (`4.82x` faster than BB288 Dual-AOD and `9.37x` faster than `2T x Z_8 GF(2)` Dual-AOD) with `0/300` failures in Regime 2, at the cost of a `14x` higher Regime 3 error rate (`3.92e-3`) than BB288 Dual-AOD.
4. **Qutrit `2T x Z_8 GF(3)`:** Dual-AOD cuts slots from `60` to `32`, boosts clock from `7.30 Hz` to `10.89 Hz`, and reduces Regime 3 failures from `4/300` (`p_1 = 1.06e-3`) to `3/300` (`p_1 = 7.92e-4`), beating `BB144` (`3.97e-3`) by `5.0x` on `p_1` while trailing `BB288` (`2.78e-4`, `20.80 Hz`) on both error rate and clock.

## Part 2: Quantitative RS1 `Z_3^B` Bulk-Split `SU(5)` Phenomenology Audit

Using exact closed-form AdS_5 Neumann Green's function integrals cross-checked against composite 16-point Gauss-Legendre quadrature (max relative error `6.55e-14` on `Z -> b_L bbar_L` and `2.29e-14` on kaon `R_4`), we audit bare non-custodial `SU(2)_L x U(1)_Y` versus custodial `SO(5) x U(1)_X` (`P_{LR}`) RS1 from `M_KK = 3.4595 TeV` (`L_5 = 34`, `k pi r_c = 32.7224`) to `25.0 TeV`.

| `M_KK` (TeV) | `m_{g^{(1)}}` (TeV) | `S_tree` | `T_bare` | Bare `Delta chi^2` | Cust `T=0` `Delta chi^2` | Cust `+0.05` `Delta chi^2` | Bare `delta g_{b_L}` (`c=7/24` / `c=0`) | `eps_K` / Bound (`Y_*=3`) | `eps_K` / Bound (`Y_*=1`) | `eps_K` / Bound (`P11`) | `m_{LZP}` (TeV) | Clears All (`Cust, Y_*=3`) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | --- |
| **3.46** | **8.49** | **0.0309** | **0.329** | **119.1 (FAIL)** | **9.77 (TENS)** | **1.23 (PASS)** | `1.91e-3 / 3.69e-3` | **4.51x (FAIL)** | **40.63x (FAIL)** | **556.8x (FAIL)** | **6.70** | **No** |
| 5.00 | 12.27 | 0.0148 | 0.155 | 16.8 (FAIL) | 6.53 (TENS) | 0.29 (PASS) | `9.01e-4 / 1.75e-3` | 2.14x (FAIL) | 19.23x (FAIL) | 307.6x (FAIL) | 9.68 | No |
| **7.50** | **18.41** | **0.0066** | **0.068** | **0.5 (PASS)** | **5.15 (PASS)** | **0.07 (PASS)** | `3.95e-4 / 7.67e-4` | **0.94x (PASS)** | 8.44x (FAIL) | 160.1x (FAIL) | 14.53 | **Yes** |
| 10.00 | 24.54 | 0.0037 | 0.038 | 0.3 (PASS) | 4.70 (PASS) | 0.04 (PASS) | `2.20e-4 / 4.27e-4` | 0.52x (PASS) | 4.70x (FAIL) | 100.7x (FAIL) | 19.37 | Yes |
| 12.00 | 29.45 | 0.0026 | 0.026 | 1.0 (PASS) | 4.54 (PASS) | 0.03 (PASS) | `1.52e-4 / 2.95e-4` | 0.36x (PASS) | 3.25x (FAIL) | 75.0x (FAIL) | 23.24 | Yes |
| 15.00 | 36.81 | 0.0016 | 0.017 | 1.9 (PASS) | 4.40 (PASS) | 0.03 (PASS) | `9.67e-5 / 1.87e-4` | 0.23x (PASS) | 2.06x (FAIL) | 52.4x (FAIL) | 29.05 | Yes |
| 20.00 | 49.08 | 0.0009 | 0.009 | 2.8 (PASS) | 4.30 (PASS) | 0.03 (PASS) | `5.39e-5 / 1.04e-4` | 0.13x (PASS) | 1.15x (FAIL) | 32.9x (FAIL) | 38.74 | Yes |
| 25.00 | 61.35 | 0.0006 | 0.006 | 3.3 (PASS) | 4.25 (PASS) | 0.03 (PASS) | `3.42e-5 / 6.63e-5` | 0.08x (PASS) | 0.73x (PASS) | 23.0x (FAIL) | 48.42 | Yes |

### Exact Minimum `M_KK` Thresholds and `Z_3^B` Exotic LZP Spectrum (`M_KK = 3.46 TeV`)

| Constraint | Exact Minimum `M_KK` (TeV) | Corresponding `m_{g^{(1)}}` (TeV) | Status at `M_KK = 3.46 TeV` |
| --- | ---: | ---: | --- |
| Custodial `S` alone (`S <= +0.127`) | `1.70` | `4.18` | **PASS** (`S = 0.0309`) |
| LHC Run-2/Run-3 KK-gluon (`m_{g^{(1)}} >= 5.5 TeV`) | `2.24` | `5.50` | **PASS** (`8.49 TeV`) |
| Bare `Z -> b_L bbar_L` (`c_{Q3} = 0`, `<= 2.5e-3`) | `4.19` | `10.29` | **FAIL** (`3.69e-3`; `P_{LR}` custodial = `0` PASS) |
| Custodial strict `T = 0` correlated 2D `(S, T)` (`Delta chi^2 <= 5.99`) | `5.62` | `13.79` | **TENSION** (`Delta chi^2 = 9.77`; `+0.05` 1-loop `Delta T` -> `1.23` PASS) |
| Bare non-custodial `(S, T)` (`Delta chi^2 <= 5.99`) | `5.84` | `14.32` | **FALSIFIED** (`T_bare = 0.329`, `Delta chi^2 = 119.1`) |
| Minimal anarchic kaon `eps_K` (`Y_* = 3`, `sin phi = 0.5`) | **`7.27`** | **`17.83`** | **FALSIFIED** (`4.51x` over UTfit bound; needs `>= 4.51x` alignment at `3.46 TeV`) |
| Minimal anarchic kaon `eps_K` (`Y_* = 1`, `sin phi = 0.5`) | `21.43` | `52.58` | **FALSIFIED** (`40.63x` over bound) |
| Bare `SPLIT10_P11` profiles at `L_5 = 34` with anarchic `O(1)` phase | `174.61` | `428.50` | **FALSIFIED** without flavor alignment (`556.8x` over bound) |
| **Simultaneous custodial EWPT + LHC + anarchic `eps_K` (`Y_* = 3`)** | **`7.27`** | **`17.83`** | Requires either `M_KK >= 7.27 TeV` or `>= 4.51x` alignment (`Y_* = 3`) |

**Exotic `Z_3^B` `(-,+)` spectrum and LZP cosmology constraint at `M_KK = 3.46 TeV`:** Exact `Z_3^B` (`3B mod 9`) combined with `SU(3)_c` color conservation forces every Standard Model color-singlet final state to satisfy `3B = 0 (mod 3)`, so any `(-,+)` exotic carrying `3B = +-1 (mod 9)` (or colored baryon-neutral `3B = 0`) is strictly stable if it is the lightest exotic (LZP). Solving exact Bessel roots `J_{c - 1/2}(x) = 0` for our `SPLIT10_P11_UNIF_SAFE` third-generation localizations gives:

| Bulk Multiplet | `(-,+)` Exotic States | `c_3` | `3B mod 9` | Root `x_1` | Mass at `3.46 TeV` (TeV) | Relic Nature if Lightest |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `10_u` | `Q'`, `e^{c'}` | `5/24` | `8` | 1.9369 | **6.70** | Colored/charged (CHAMP constraint -> requires `T_RH <= 223 GeV` or brane-mass shift) |
| `10_Q` | `u^{c'}`, `e^{c'}` | `7/24` | `1` | 2.0747 | 7.18 | Colored/charged |
| `10_e` | `Q''`, `u^{c''}` | `12/24` | `0` | 2.4048 | 8.32 | Colored baryon-neutral |
| `5bar_d` | `L' = (nu_L', e_L')` | `14/24` | `8` | 2.5322 | 8.76 | Color-singlet doublet containing neutral `nu_L'` (viable LZP DM if made lightest) |
| `5bar_L` | `d^{c'}` | `14/24` | `0` | 2.5322 | 8.76 | Colored baryon-neutral |

**5D NDA perturbativity:** At `L_5 = 34`, the 5D `SU(5)` gauge loop factor is `5 g_5^2 k / (24 pi^3) = 0.0780`, giving `Lambda_NDA = 12.82 k > M_5 = 2.656 k` (`N_KK = 0.845` below `M_5`), so the gauge sector remains perturbative. However, raising the 5D Yukawa coupling to `Y_* = 3` to reduce `M_KK^{min}(eps_K)` from `21.4 TeV` to `7.27 TeV` pushes the Yukawa sector close to its 5D NDA ceiling (`Y_max ~ 4 pi / sqrt(N_KK)`).

## Part 3: Lean 4.35.0 Formal Theorems

Module: `code/proof/Vibe/DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology.lean` (compiled with Lean 4.35.0, `0` errors, `0` warnings, `0 sorry`, `0` custom axioms, `check-lean-hygiene.ts --strict-portability` `CLEAN PASS`):

1. **`thm_dabfp_bb288_commutation_f3_css_and_dual_aod_schedule`**: Proves shift distinctness and exact `F_2[Z_12 x Z_12]` polynomial commutation `A B = B A` for IBM `[[288, 12, 18]]_2`, exact left-right group-algebra commutation `(a^-1 g) b^-1 = a^-1 (g b^-1)` for `2T x Z_8 F_3` CSS orthogonality plus the exact `F_3` dual-pairing non-triviality theorem (`l in ker H_X`, `l . w != 0 mod 3` implies `w not in rowspace H_X`), and Dual-AOD slot packing (`(B + 1) / 2` slots) with explicit intra-AOD crossing and inter-AOD destination-collision negative-control exclusions.
2. **`thm_dabfp_rs1_custodial_ewpt_kaon_fcnc_and_z3b_lzp_stability`**: Proves exact custodial `SO(5) x U(1)_X` (`P_{LR}`) protection (`T_tree = 0`, `delta g_{b_L} = 0`) versus bare RS1 `T_bare > 0`, exact `1 / M_KK^2` lower-bound equivalences for `S_RS1`, `T_bare`, and `|Im C_4^K|` with simultaneous clearance `M_KK^2 >= max(M_S^2, M_K^2)`, `Z_3^B` proton stability, and the exact `Z_3^B` color-triality LZP stability theorem (`3 | (nQ - nU - nD)` implies `(nQ - nU - nD) % 9 not in {1, 8}`).
3. **`thm_dabfp_hardware_and_rs1_phenomenology_scope_boundary`**: Bounds Dual-AOD batch speedup at `<= 2x` (`B <= 2 * ((B + 1) / 2)`) and separates finite-size (`n <= 384`) neutral-atom benchmarks and tree/anarchic RS1 phenomenology from asymptotic `n -> infinity` thresholds and flavor-aligned UV completions.

## Verification Command and Verbatim Gate Summary

```sh
tsx test/verify/dual-aod-bb288-f3-distance-and-rs1-z3b-su5-phenomenology-lab.ts
```

Verbatim verified output (`7/7` PASS, `10/10` live mutants killed, bit-identical stdout across back-to-back runs):

```text
[PASS] G01 Cryptographic SHA-256 & finiteness integrity (smoke + full) :: smoke SHA=bd5fdb5143b2 | active(full) SHA=1252d5b0b68a | 0 non-finite
[PASS] G02 Independent TS GF(2)/GF(3) matrix, CSS & logical witness check (BB288, 2TxZ8 F_3/F_2) :: 2TxZ8_F3 d_X=[10,22] d_Z=[10,22] (exact=false) | BB288 d=[12,18] | 2TxZ8_F2 d=[12,16]
[PASS] G03 Independent TS 100%-layer Dual-AOD 0-crossing, 0-bystander & 0-collision check :: 100% layers verified: 150 Dual-AOD slots / 10272 moves (0 crossings, 0 bystanders, 0 collisions) | BB288 24->12, 2TxZ8_GF2 64->34
[PASS] G04 Independent TS Rb-87 timing & Single-vs-Dual AOD shootout cross-check :: maxRelErr=2.45e-16 | R3 Dual-AOD: BB288=1/300 (20.80Hz) vs 2TxZ8_GF2=0/300 (10.70Hz)
[PASS] G05 Independent TS RS1 EWPT (S/T/ZbL), kaon eps_K, LHC, NDA & Z_3^B LZP check :: maxRelErr=1.80e-16 | @3.46TeV: S=0.0309 T_bare=0.329 (FAIL) | epsK(Y=3)=4.51x (min M_KK=7.27TeV) | m_g1=8.49TeV (PASS)
[PASS] G06 Lean 4.35.0 static hygiene & private-path / phase-token leak scan :: Lean 4.35.0 module hygiene clean (3 public thm_dabfp_* theorems, 0 banned tokens, 0 leaks)
[PASS] G07 Live perturbed-computation mutant suite (10 mutants via runMutantSuite) :: 10/10 live mutants killed (0 survived)
ALL GATES PASSED (7/7)
```
