# Circuit-Level BP-OSD and Exact Blossom MWPM on Direct 4D D4 qLDPC Codes and Bayesian Marginalized GWOSC Dispersion Audit

**Scope:** This note documents two strictly deterministic, offline-reproducible hardware and astrophysical audits implemented in `code/physics/bposd-blossom-d4-qldpc-and-bayesian-gwosc-dispersion-lab.ts` and verified in `test/verify/bposd-blossom-d4-qldpc-and-bayesian-gwosc-dispersion-lab.ts`. Part A replaces proxy matching and greedy flip decoders with exact primal-dual Edmonds Weighted Blossom minimum-weight perfect matching (MWPM) on 2D rotated surface codes (`d = 3, 5, 7`), sliding-window 3D space-time `GF(2)` BP-OSD-2 on IBM Bivariate-Bicycle codes (`[[72, 12, 6]]`, `[[144, 12, 12]]`), and two-stage `GF(3)` BP-OSD-2 (`M_Z` meta-check repair plus joint single-shot `[H_Z | I_{m_Z}]` decoding) on both 4D ternary toric codes `T^4_3` and explicit direct 4D `D_4` / `{3, 3, 4, 3}` 16-cell honeycomb complexes (`V = 9, 16, 25`) under explicit two-phase CSS circuit hook faults, qutrit leakage, 3-level readout overhead, and atom loss with reservoir reload. Part B loads the SHA-256-pinned 26-BBH GWOSC O1-O4b strain archive and replaces fixed-catalog dispersion fits with full 6-parameter `(phi_c, t_c, ln M_c, eta, chi_eff, c_p)` Bayesian marginalization (cross-checked via `6 x 6` Fisher/Laplace Schur complement versus 4-chain deterministic Metropolis-Hastings MCMC with split Gelman-Rubin `R-hat < 1.02`), flat-prior and physically bounded `eta <= 0.25` sensitivity audits, and a smooth `C^1` phenomenological inspiral-merger-ringdown (IMR) phase audit on the 12 heavy mergers (`f_ISCO < 48 Hz`).

## Reproducibility and Verification Gate

Run the strictly offline verifier twice back-to-back:

```bash
npx tsx --tsconfig tsconfig.json test/verify/bposd-blossom-d4-qldpc-and-bayesian-gwosc-dispersion-lab.ts
```

Verified live gate metrics:

- Assertions: `43 passed, 0 failed` (substantive mathematical, decoder, Bayesian, control, and single aggregate finiteness checks)
- Determinism: bit-identical stdout across two back-to-back fresh processes (`17,010` bytes, SHA-256 `1a9701864b8e533e4d35cf6bb813a81f40fa147e09077864849b166580a88ff8`, zero `Math.random()`, zero `Date.now()`, zero volatile timing digits in stdout)
- Wall runtime budget: `< 15.0 s` locally (Run 1: `11.42 s`, Run 2: `13.37 s`)
- TypeScript strict check (`--strict --strictNullChecks --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters --noEmit` and `tsc -p tsconfig.build.json --noEmit`): `0` errors

## Part A: Exact Blossom MWPM and Direct 4D D4 Circuit BP-OSD

### A1. Dual-Method Edmonds Blossom Verification

The `O(V^3)` primal-dual Edmonds Weighted Blossom MWPM solver was cross-checked against an independent exact `O(V^2 2^V)` Bitmask Dynamic Programming solver across `32` adversarial graphs including odd-cycle triangle stems, nested double-blossom Petersen graphs (`N = 10`), and `30` non-metric random complete graphs (`N in {4, 6, 8, 10}`):

- Graphs verified: `32`
- Max weight discrepancy vs exact Bitmask DP: `0.00e+0` (exact `0.0`)
- Max primal-dual optimality gap: `0.00e+0`

### A2. Exact Algebraic Complexes Over GF(2) and GF(3)

Three explicit periodic quotients of the 4D `D_4` / `{3, 3, 4, 3}` regular 16-cell honeycomb were constructed directly from the three right-handed deep-hole 16-cell orientations per `D_4` vertex (`M_3 = 1 + i + j` with `V = 9`, `2 D_4` with `V = 16`, and `M_5 = 2 + i` with `V = 25`). Every quotient obeys the exact `f`-vector `(V, 12V, 32V, 24V, 3V)`, Euler characteristic `V - 12V + 32V - 24V + 3V = 0`, exact integer boundary nilpotency `d_1 d_2 = 0`, `d_2 d_3 = 0`, `d_3 d_4 = 0`, exact CSS orthogonality `H_X H_Z^T = 0 (mod 3)`, exact single-shot meta-checks `M_X H_X = 0` and `M_Z H_Z = 0 (mod 3)`, exact `GF(3)` ranks `(V - 1, 11V - 3, 21V - 3, 3V - 1)`, and exact torus homology `k = 6` (`9.51` logical qubit-equivalents). Because `M_5(D_4)` has minimum nonzero squared norm `10 > 8`, the `V = 25` quotient (`[[800, 6, <=20]]_3`) is a strictly simple simplicial 16-cell honeycomb with zero parallel edges. Notice the structural asymmetry of `{3, 3, 4, 3}`: tetrahedral Z-checks have ultra-low weight `4` (`wt(H_Z) = 4`), whereas edge X-checks have weight `8` (`wt(H_X) = 8`), yielding `4 + 8 = 12` sequential `X + Z` shuttle layers per round (identical to `6 + 6 = 12` on both `T^4_3` and IBM BB).

| Code ID | q | nData | mX | mZ | rX | rZ | nPhys | k_q | k_eq | d | rkHX | rkHZ | CSS | mXd | mZd | wtX | wtZ | D_rms (um) | Simple |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `surface_2d_d3` | 2 | 9 | 4 | 4 | 0 | 0 | 13 | 1 | 1.00 | 3 | 4 | 4 | 0 | 0 | 0 | 2-4 | 2-4 | 5.66 | n/a |
| `surface_2d_d5` | 2 | 25 | 12 | 12 | 0 | 0 | 37 | 1 | 1.00 | 5 | 12 | 12 | 0 | 0 | 0 | 2-4 | 2-4 | 5.66 | n/a |
| `surface_2d_d7` | 2 | 49 | 24 | 24 | 0 | 0 | 73 | 1 | 1.00 | 7 | 24 | 24 | 0 | 0 | 0 | 2-4 | 2-4 | 5.66 | n/a |
| `ibm_bb_72_12_6_r6` | 2 | 72 | 36 | 36 | 0 | 0 | 108 | 12 | 12.00 | 6 | 30 | 30 | 0 | 0 | 0 | 6 | 6 | 22.84 | n/a |
| `ibm_bb_144_12_12_r6` | 2 | 144 | 72 | 72 | 0 | 0 | 216 | 12 | 12.00 | 12 | 66 | 66 | 0 | 0 | 0 | 6 | 6 | 26.38 | n/a |
| `ibm_bb_144_12_12_r12` | 2 | 144 | 72 | 72 | 0 | 0 | 216 | 12 | 12.00 | 12 | 66 | 66 | 0 | 0 | 0 | 6 | 6 | 26.38 | n/a |
| `qldpc_4d_toric_3x2x2x2` | 3 | 144 | 96 | 96 | 24 | 24 | 240 | 6 | 9.51 | 4 | 69 | 69 | 0 | 0 | 0 | 6 | 6 | 21.12 | n/a |
| `qldpc_4d_toric_3x3x2x2` | 3 | 216 | 144 | 144 | 36 | 36 | 360 | 6 | 9.51 | 4 | 105 | 105 | 0 | 0 | 0 | 6 | 6 | 25.26 | n/a |
| `qldpc_4d_d4_16cell_v9` | 3 | 288 | 108 | 216 | 9 | 27 | 504 | 6 | 9.51 | <=16 | 96 | 186 | 0 | 0 | 0 | 8 | 4 | 31.38 | false |
| `qldpc_4d_d4_16cell_v16` | 3 | 512 | 192 | 384 | 16 | 48 | 896 | 6 | 9.51 | <=16 | 173 | 333 | 0 | 0 | 0 | 8 | 4 | 40.82 | false |
| `qldpc_4d_d4_16cell_v25` | 3 | 800 | 300 | 600 | 25 | 75 | 1400 | 6 | 9.51 | <=20 | 272 | 522 | 0 | 0 | 0 | 8 | 4 | 41.76 | true |

### A3. Regime 1: Ideal Equal-Error Circuit-Level Monte Carlo

Operating point: `p_2q = 1.5e-3`, `p_meas = 3.0e-3`, `p_leak = 0`, `p_loss = 0`, exact two-phase CSS gate schedule (`q`-ary 2-qudit depolarizing Pauli channel with forward-propagating X-ancilla hooks along `H_X` and Z-ancilla readout flips along `H_Z`), Rb-87 minimum-jerk QHO shuttle heating (`f_trap = 50 kHz`, `T_2 = 1.5 s`, `2%` trap inhomogeneity). Single-shot 4D codes run `T = 4` sustained noisy cycles per trial with two-stage `GF(3)` BP-OSD-2 (`M_Z` meta-check repair followed by joint `[H_Z | I_{m_Z}]` syndrome-and-data decoding, eliminating the classical OSD inconsistency blow-up on residual measurement errors). IBM BB codes run open-top-boundary sliding-window 3D space-time `GF(2)` BP-OSD-2 (`W <= 6`, commit `<= 3`). Rotated surface codes run exact 2k-vertex boundary-twin Edmonds Blossom MWPM.

| Code ID | Decoder | nPhys | T_cyc (ms) | Clk (Hz) | Fail/Tr | RawFail | p_1 MC (95% CP CI) | Proxy p_1 | MC/Prx | Cyc/atom | tau/at (s) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `surface_2d_d3` | `Edmonds-Blossom-MWPM` | 13 | 4.775 | 209.4 | 2/400 | 37/400 | `5.00e-3 [6.1e-4, 1.8e-2]` | `1.29e-2` | 0.39 | `1.54e+1` | `7.35e-2` |
| `surface_2d_d5` | `Edmonds-Blossom-MWPM` | 37 | 7.958 | 125.7 | 0/400 | 171/400 | `<7.46e-3 [0, 9.18e-3]` | `6.64e-3` | 1.12 | `>3.62e+0` | `>2.88e-2` |
| `surface_2d_d7` | `Edmonds-Blossom-MWPM` | 73 | 11.141 | 89.8 | 0/320 | 255/320 | `<9.32e-3 [0, 1.15e-2]` | `2.89e-3` | 3.23 | `>1.47e+0` | `>1.64e-2` |
| `ibm_bb_72_12_6_r6` | `GF(2)-ST-BP-OSD-2` | 108 | 23.157 | 43.2 | 0/240 | 235/240 | `<1.04e-3 [0, 1.28e-3]` | `1.68e-2` | 0.06 | `>1.07e+2` | `>2.47e+0` |
| `ibm_bb_144_12_12_r6` | `GF(2)-ST-BP-OSD-2` | 216 | 23.164 | 43.2 | 0/200 | 199/200 | `<1.25e-3 [0, 1.54e-3]` | `1.70e-2` | 0.07 | `>4.45e+1` | `>1.03e+0` |
| `ibm_bb_144_12_12_r12` | `GF(2)-ST-BP-OSD-2` | 216 | 46.328 | 21.6 | 0/160 | 160/160 | `<1.56e-3 [0, 1.92e-3]` | `2.84e-3` | 0.55 | `>3.56e+1` | `>1.65e+0` |
| `qldpc_4d_toric_3x2x2x2` | `GF(3)-2Stage-BP-OSD-2` | 240 | 3.377 | 296.1 | 27/200 | 200/200 | `3.81e-3 [2.5e-3, 5.5e-3]` | `2.56e-3` | 1.48 | `1.04e+1` | `3.52e-2` |
| `qldpc_4d_toric_3x3x2x2` | `GF(3)-2Stage-BP-OSD-2` | 360 | 3.860 | 259.0 | 14/160 | 160/160 | `2.40e-3 [1.3e-3, 4.0e-3]` | `2.76e-3` | 0.87 | `1.10e+1` | `4.24e-2` |
| `qldpc_4d_d4_16cell_v9` | `GF(3)-2Stage-BP-OSD-2` | 504 | 3.862 | 259.0 | 0/180 | 180/180 | `<4.37e-4 [0, 5.39e-4]` | `3.11e-3` | 0.14 | `>4.31e+1` | `>1.67e-1` |
| `qldpc_4d_d4_16cell_v16` | `GF(3)-2Stage-BP-OSD-2` | 896 | 4.344 | 230.2 | 0/100 | 100/100 | `<7.87e-4 [0, 9.69e-4]` | `1.36e-3` | 0.58 | `>1.35e+1` | `>5.86e-2` |

Key findings in Regime 1:
- Replacing the weak confirmed-syndrome greedy-flip decoder with genuine 3D space-time `GF(2)` BP-OSD-2 transforms IBM BB `[[144, 12, 12]]` from `9.05e-3` down to `0/160` (`p_1 < 1.56e-3` at 95% CL, `> 35.6` cycles/atom, `> 1.65 s/atom` passive memory lifetime).
- Direct 4D `D_4` / `{3, 3, 4, 3}` `V = 9` (`[[288, 6, <=16]]_3`) with weight-4 tetrahedral Z-checks achieves `0/180` across `720` sustained single-shot cycles (`p_1 < 4.37e-4` at 95% CL, `259.0 Hz` logical clock, `> 43.1` cycles/atom), outperforming `T^4_3(3,2,2,2)` (`3.81e-3`) and `T^4_3(3,3,2,2)` (`2.40e-3`) by `> 5.5x` and clocking `12.0x` faster than IBM BB12.

### A4. Regime 2: Realistic Qutrit Leakage and 3-Level Readout Penalty

Applies realistic neutral-atom qutrit hardware penalties on all `q = 3` codes (`1.5x` 2-qutrit gate error `p_2q = 2.25e-3`, `1.5x` readout error `p_meas = 4.5e-3`, `1.5x` sequential 3-level readout duration `t_meas = 750 us`, and persistent qutrit leakage `p_leak = 0.5 * p_2q_qubit = 7.5e-4` with `70%` repump per cycle and `50%` ancilla corruption on leaked atoms), while keeping `q = 2` qubit codes at nominal `1.0x`:

| Code ID | Decoder | nPhys | T_cyc (ms) | Clk (Hz) | Fail/Tr | RawFail | p_1 MC (95% CP CI) | Proxy p_1 | MC/Prx | Cyc/atom | tau/at (s) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `surface_2d_d5` | `Edmonds-Blossom-MWPM` | 37 | 7.958 | 125.7 | 0/320 | 119/320 | `<9.32e-3 [0, 1.15e-2]` | `6.64e-3` | 1.40 | `>2.90e+0` | `>2.31e-2` |
| `surface_2d_d7` | `Edmonds-Blossom-MWPM` | 73 | 11.141 | 89.8 | 0/240 | 183/240 | `<1.24e-2 [0, 1.53e-2]` | `2.89e-3` | 4.30 | `>1.10e+0` | `>1.23e-2` |
| `ibm_bb_144_12_12_r6` | `GF(2)-ST-BP-OSD-2` | 216 | 23.164 | 43.2 | 0/180 | 180/180 | `<1.39e-3 [0, 1.71e-3]` | `1.70e-2` | 0.08 | `>4.01e+1` | `>9.29e-1` |
| `ibm_bb_144_12_12_r12` | `GF(2)-ST-BP-OSD-2` | 216 | 46.328 | 21.6 | 0/160 | 160/160 | `<1.56e-3 [0, 1.92e-3]` | `2.84e-3` | 0.55 | `>3.56e+1` | `>1.65e+0` |
| `qldpc_4d_toric_3x2x2x2` | `GF(3)-2Stage-BP-OSD-2` | 240 | 3.877 | 257.9 | 50/180 | 180/180 | `8.52e-3 [6.3e-3, 1.1e-2]` | `5.71e-3` | 1.49 | `4.65e+0` | `1.80e-2` |
| `qldpc_4d_toric_3x3x2x2` | `GF(3)-2Stage-BP-OSD-2` | 360 | 4.360 | 229.3 | 29/140 | 140/140 | `6.08e-3 [4.1e-3, 8.7e-3]` | `6.00e-3` | 1.01 | `4.34e+0` | `1.89e-2` |
| `qldpc_4d_d4_16cell_v9` | `GF(3)-2Stage-BP-OSD-2` | 504 | 4.362 | 229.3 | 0/180 | 180/180 | `<4.37e-4 [0, 5.39e-4]` | `6.63e-3` | 0.07 | `>4.31e+1` | `>1.88e-1` |
| `qldpc_4d_d4_16cell_v16` | `GF(3)-2Stage-BP-OSD-2` | 896 | 4.844 | 206.4 | 0/100 | 100/100 | `<7.87e-4 [0, 9.69e-4]` | `4.05e-3` | 0.19 | `>1.35e+1` | `>6.53e-2` |

Under realistic qutrit penalties, distance-4 `T^4_3` degrades markedly (`3.81e-3 -> 8.52e-3` on `3x2x2x2`, `2.40e-3 -> 6.08e-3` on `3x3x2x2`), whereas direct 4D `D_4` `{3,3,4,3}` `V = 9` retains `0/180` failures (`p_1 < 4.37e-4`) and clocks at `229.3 Hz` (`10.6x` faster than IBM BB12 `21.6 Hz`).

### A5. Regime 3: Atom Loss and Reservoir Reload Sweep

Sweeps `p_loss in {0, 1e-3, 3e-3}` per atom per round on top of Regime 2 with `150 us` reservoir reload overhead and heralded erasure priors (`p = 0.5` for qubits, `p = 2/3` for qutrits) supplied directly into BP-OSD:

| Code ID | p_loss | T_cyc (ms) | Clk (Hz) | Fail/Tr | p_1 MC (95% CP CI) | Cyc/atom | tau/at (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `surface_2d_d7` | `0.0e+0` | 11.141 | 89.8 | 0/240 | `<1.24e-2 [0, 1.53e-2]` | `>1.10e+0` | `>1.23e-2` |
| `surface_2d_d7` | `1.0e-3` | 12.191 | 82.0 | 0/240 | `<1.24e-2 [0, 1.53e-2]` | `>1.10e+0` | `>1.35e-2` |
| `surface_2d_d7` | `3.0e-3` | 12.191 | 82.0 | 0/240 | `<1.24e-2 [0, 1.53e-2]` | `>1.10e+0` | `>1.35e-2` |
| `ibm_bb_144_12_12_r12` | `0.0e+0` | 46.328 | 21.6 | 0/160 | `<1.56e-3 [0, 1.92e-3]` | `>3.56e+1` | `>1.65e+0` |
| `ibm_bb_144_12_12_r12` | `1.0e-3` | 48.128 | 20.8 | 0/140 | `<1.78e-3 [0, 2.19e-3]` | `>3.12e+1` | `>1.50e+0` |
| `ibm_bb_144_12_12_r12` | `3.0e-3` | 48.128 | 20.8 | 0/140 | `<1.78e-3 [0, 2.19e-3]` | `>3.12e+1` | `>1.50e+0` |
| `qldpc_4d_toric_3x3x2x2` | `0.0e+0` | 4.360 | 229.3 | 29/140 | `6.08e-3 [4.1e-3, 8.7e-3]` | `4.34e+0` | `1.89e-2` |
| `qldpc_4d_toric_3x3x2x2` | `1.0e-3` | 4.510 | 221.7 | 19/140 | `3.83e-3 [2.3e-3, 6.0e-3]` | `6.90e+0` | `3.11e-2` |
| `qldpc_4d_toric_3x3x2x2` | `3.0e-3` | 4.510 | 221.7 | 28/140 | `5.85e-3 [3.9e-3, 8.5e-3]` | `4.52e+0` | `2.04e-2` |
| `qldpc_4d_d4_16cell_v9` | `0.0e+0` | 4.362 | 229.3 | 0/180 | `<4.37e-4 [0, 5.39e-4]` | `>4.31e+1` | `>1.88e-1` |
| `qldpc_4d_d4_16cell_v9` | `1.0e-3` | 4.512 | 221.6 | 0/160 | `<4.92e-4 [0, 6.06e-4]` | `>3.83e+1` | `>1.73e-1` |
| `qldpc_4d_d4_16cell_v9` | `3.0e-3` | 4.512 | 221.6 | 0/160 | `<4.92e-4 [0, 6.06e-4]` | `>3.83e+1` | `>1.73e-1` |

### A6. Part A Paired Negative and Decoder Controls

All decoder pairs run on identical SplitMix64 circuit noise streams:

- Un-decoded raw error control: every code in Regimes 1 and 2 suppresses logical failures sharply below its paired raw physical failure count (`37/400 -> 2/400` on `surface_2d_d3`, `160/160 -> 0/160` on `ibm_bb_144_12_12_r12`, `180/180 -> 0/180` on `qldpc_4d_d4_16cell_v9`).
- IBM BB12 nominal (`p_2q = 1.5e-3`): Greedy-Flip = `45/160` (`2.81e-1`) vs `GF(2)` ST-BP-OSD-0 = `0/160` vs `GF(2)` ST-BP-OSD-2 = `0/160` (`>= 12.34x` improvement at 95% CL).
- IBM BB12 stress (`p_2q = 2.5e-3`, `p_meas = 5.0e-3`): Greedy-Flip = `76/180` (`4.22e-1`) vs `GF(2)` ST-BP-OSD-2 = `0/180` (`>= 20.81x` improvement at 95% CL).
- Rotated surface `d = 5` stress (`p_2q = 4.5e-3`, `p_meas = 9.0e-3`): Greedy-3D = `26/480` (`5.42e-2`) vs Exact Edmonds Blossom MWPM = `3/480` (`6.25e-3`, `8.67x` improvement).
- Direct `D_4` `{3,3,4,3}` `V = 9` meta-check ablation (`p_meas = 1.5e-2`): `M_Z` plus `[H_Z | I_{m_Z}]` ON = `0/160` vs ablated direct `H_Z` OFF = `160/160` (`173.99x` single-shot protection at 95% CL).

## Part B: Full 6-Parameter Bayesian Marginalized and IMR Dispersion Audit on the Real 26-BBH GWOSC Archive

### B1. Archive Provenance and Dual-Method Numerical Guards

- Archive: `code/compute/physics/gwosc-o4-stack-data/gwosc-o1-o4-bbh-stack.json`
- Exact size: `4,932,621` bytes (`26` coincident H1+L1 BBH mergers: `14` inspiral-valid with `f_ISCO >= 48 Hz`, `12` heavy mergers with `f_ISCO < 48 Hz`)
- Verified SHA-256: `8e140af4458767d2d3e0eca4bcf6f46300da77cf533d569b0200ea242267bd3f`
- Max analytical vs 4th-order Richardson central-FD TaylorF2 gradient relative error across all 14 inspiral events: `9.87e-11` (`< 1e-9`)
- Max `6 x 6` Schur complement vs full Jacobi-equilibrated matrix inverse relative error: `5.60e-11` (`< 1e-9`)
- 4-chain deterministic Metropolis-Hastings MCMC (`4 x (1500 burn-in + 12000 post-burn-in) = 48,000` draws per event, symmetric 2-scale Cholesky proposal):
  - Max split Gelman-Rubin `R-hat` across all `14` events and all `6` parameters: `1.0170` (`< 1.02`)
  - Min autocorrelation effective sample size (`ESS`) for `c_4`: `1,465` (`> 200`)
  - Max Laplace vs 4-chain MCMC posterior SD discrepancy across all `14` events: `2.07%` (`< 5%`)

### B2. Per-Event 6-Parameter Bayesian Marginalized Inspiral Audit

GWTC Gaussian priors: `sigma_{ln M_c} = 0.03`, `sigma_eta = 0.015`, `sigma_{chi_eff} = 0.12`. `WidenGW` reports the exact covariance widening factor `SE_marg(alpha_4) / SE_fixed(alpha_4)` under GWTC priors, and `WidenFlat` reports the uninformative flat-prior (`P_prior = 0`) degeneracy ceiling on the finite inspiral band `[36 Hz, f_ISCO]`.

| Event | Run | z | f_ISCO (Hz) | Bins | Fixed SE alpha_4 | MargLap SE | MargMCMC SE | Diff (%) | R-hat | ESS | WidenGW | WidenFlat | Marg E_QG,4 (eV) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `GW150914` | O1 | 0.09 | 60.9 | 13 | `1.59e+144` | `1.64e+144` | `1.63e+144` | 0.76 | 1.0046 | 2034 | 1.03x | 140.5x | `8.026e-9` |
| `GW170104` | O2 | 0.20 | 72.1 | 19 | `1.98e+143` | `2.30e+143` | `2.25e+143` | 2.07 | 1.0037 | 2023 | 1.16x | 77.8x | `1.345e-8` |
| `GW170809` | O2 | 0.20 | 62.3 | 14 | `8.51e+143` | `8.66e+143` | `8.66e+143` | 0.09 | 1.0025 | 2103 | 1.02x | 147.5x | `9.841e-9` |
| `GW170814` | O2 | 0.12 | 70.4 | 18 | `3.37e+143` | `3.91e+143` | `3.98e+143` | 1.76 | 1.0072 | 1674 | 1.16x | 78.8x | `1.229e-8` |
| `GW170818` | O2 | 0.21 | 58.5 | 12 | `1.37e+144` | `1.37e+144` | `1.35e+144` | 1.63 | 1.0041 | 2295 | 1.01x | 263.7x | `9.232e-9` |
| `GW190412` | O3a | 0.15 | 104.2 | 35 | `1.97e+142` | `3.79e+142` | `3.81e+142` | 0.44 | 1.0170 | 1465 | 1.93x | 22.6x | `1.911e-8` |
| `GW190828_063405` | O3a | 0.38 | 55.2 | 10 | `6.11e+143` | `6.16e+143` | `6.15e+143` | 0.15 | 1.0018 | 2158 | 1.01x | 332.5x | `1.066e-8` |
| `GW200129_065458` | O3b | 0.18 | 58.7 | 12 | `6.51e+143` | `6.86e+143` | `6.87e+143` | 0.13 | 1.0036 | 1951 | 1.05x | 209.8x | `9.600e-9` |
| `GW200311_115853` | O3b | 0.23 | 57.8 | 11 | `1.42e+144` | `1.43e+144` | `1.43e+144` | 0.23 | 1.0034 | 2103 | 1.01x | 222.3x | `8.717e-9` |
| `GW231206_233901` | O4a | 0.28 | 52.0 | 8 | `6.61e+143` | `6.86e+143` | `6.83e+143` | 0.45 | 1.0111 | 1645 | 1.04x | 682.0x | `9.771e-9` |
| `GW240615_113620` | O4b | 0.29 | 56.4 | 11 | `2.14e+143` | `2.37e+143` | `2.40e+143` | 1.39 | 1.0120 | 1483 | 1.11x | 267.4x | `1.372e-8` |
| `GW240621_195059` | O4b | 0.23 | 53.8 | 9 | `1.01e+144` | `1.02e+144` | `1.04e+144` | 1.24 | 1.0031 | 1996 | 1.02x | 698.4x | `1.019e-8` |
| `GW240920_124024` | O4b | 0.21 | 52.7 | 9 | `8.16e+143` | `8.45e+143` | `8.58e+143` | 1.53 | 1.0062 | 1734 | 1.03x | 520.0x | `9.916e-9` |
| `GW250114_082203` | O4b | 0.09 | 61.1 | 13 | `6.84e+143` | `8.02e+143` | `7.97e+143` | 0.57 | 1.0095 | 1511 | 1.17x | 150.8x | `1.009e-8` |

### B3. Pooled 14-BBH Marginalized Dispersion Bounds (Primary Calibrated Stack)

- Fixed-catalog 3-parameter baseline: `alpha_4 = 1.373e+142 +/- 1.942e+142`, `Q_4 / df = 1.025`, `E_QG,4 = 2.5593e-8 eV` (reproduces the prior fixed-catalog stack identically)
- GWTC-prior 6-parameter Laplace: `alpha_4 = -7.727e+142 +/- 3.645e+142` (`Z = -2.120`, `Q_4 / df = 1.064`, `df = 13`), `E_QG,4 = 1.9660e-8 eV` (`1.88x` pooled SE widening driven primarily by `GW190412` widening `1.93x`, giving `0.7682x = (1 / 2.871)^{1/4}` on `E_QG,4`, which combines the `1.88x` SE widening with the `-2.12 sigma` pooled-mean shift relative to the fixed-zero-mean `1.88^{-1/4} = 0.854x` scaling in Lean Theorem 3)
- GWTC-prior 6-parameter 4-chain MCMC: `alpha_4 = -7.561e+142 +/- 3.660e+142`, `E_QG,4 = 1.9706e-8 eV` (`0.23%` agreement with Laplace)
- Physically bounded (`eta <= 0.25`, `|chi_eff| <= 0.99`) 4-chain MCMC sensitivity: `E_QG,4 = 1.9744e-8 eV`
- Uninformative flat-prior (`P_prior = 0`) 6-parameter sensitivity: `22.89x` SE widening -> `E_QG,4 = 1.2324e-8 eV` (retains `> 1.2e-8 eV` because `E_QG,4` scales as `|alpha_4|^{-1/4}`)
- Companion marginalized `n = 2` quadratic stack: `alpha_2 = -9.141e+61 +/- 9.203e+61`, `E_QG,2 = 7.4057e-4 eV`

### B4. Phenomenological C1 IMR Phase Audit on the 12 Heavy Mergers (f_ISCO < 48 Hz)

A smooth `C^1` Ajith/Phenom-style phase continuation blends 3.5PN TaylorF2 at `f_ISCO` through `f_merg` into the exact Kerr `(2, 2, 0)` Lorentzian ringdown phase up to `min(1.15 f_220, 340 Hz)`:

- Paired synthetic injection control (`c_4_inj = 0.150 rad` across all 12 heavy mergers): recovered `0.1506 +/- 0.0009 rad` (`0.37%` relative error, `Z_bias = 0.64`, `Q_4 / df = 1.730`, `passed = true`), confirming unbiased recovery whenever the IMR waveform matches the signal.
- Real 12 heavy GWOSC mergers: `Q_4 = 118.98` (`df = 11`, `Q_4 / df = 10.816`, `calibrated = false`, diagnostic `E_QG,4 = 8.0872e-8 eV`), and combined 26-BBH diagnostic `Q_4 = 137.34` (`df = 25`, `Q_4 / df = 5.493`, diagnostic `E_QG,4 = 8.0911e-8 eV`).

| Event | Run | z | f_ISCO (Hz) | f_220 (Hz) | BandHi (Hz) | Bins | IMR alpha_4 hat | IMR alpha_4 SE | Z_imr | IMR E_QG,4 (eV) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `GW170823` | O2 | 0.35 | 47.5 | 199.0 | 228.8 | 97 | `3.55e+140` | `1.81e+140` | 1.96 | `7.480e-8` |
| `GW190519_153544` | O3a | 0.45 | 28.6 | 129.1 | 148.5 | 57 | `8.59e+140` | `1.30e+141` | 0.66 | `5.056e-8` |
| `GW190521` | O3a | 0.56 | 18.1 | 70.9 | 81.5 | 23 | `7.68e+142` | `2.49e+142` | 3.09 | `2.051e-8` |
| `GW190521_074359` | O3a | 0.21 | 47.3 | 198.4 | 228.1 | 97 | `-6.30e+140` | `4.12e+140` | -1.53 | `6.271e-8` |
| `GW190602_175927` | O3a | 0.49 | 25.3 | 106.7 | 122.7 | 44 | `-3.96e+141` | `3.41e+141` | -1.16 | `3.801e-8` |
| `GW190706_222641` | O3a | 0.60 | 24.2 | 108.0 | 124.2 | 45 | `-1.98e+141` | `1.83e+141` | -1.08 | `4.469e-8` |
| `GW191109_010717` | O3b | 0.25 | 31.4 | 121.0 | 139.1 | 52 | `-1.21e+141` | `4.21e+141` | -0.29 | `3.915e-8` |
| `GW200224_222234` | O3b | 0.32 | 45.8 | 195.4 | 224.7 | 95 | `1.16e+140` | `2.47e+140` | 0.47 | `7.801e-8` |
| `GW231028_153006` | O4a | 0.68 | 17.1 | 78.5 | 90.3 | 28 | `3.66e+142` | `5.25e+141` | 6.97 | `2.624e-8` |
| `GW231123_135430` | O4a | 0.40 | 13.2 | 59.3 | 68.1 | 17 | `3.38e+143` | `5.61e+142` | 6.02 | `1.492e-8` |
| `GW231226_101520` | O4a | 0.23 | 47.5 | 190.2 | 218.8 | 92 | `8.36e+140` | `5.63e+140` | 1.48 | `5.817e-8` |
| `GW241127_061008` | O4b | 0.21 | 43.0 | 146.9 | 168.9 | 67 | `7.59e+141` | `1.85e+141` | 4.11 | `3.752e-8` |

The large positive `Z_imr` excursions on `GW231028_153006` (`+6.97`), `GW231123_135430` (`+6.02`), `GW241127_061008` (`+4.11`), and `GW190521` (`+3.09`) expose genuine aligned-spin single-mode waveform mismatch (omitted spin precession, higher multipoles `(3,3)/(4,4)`, and NR merger phase tuning). Consequently, the `12`-heavy-merger and `26`-event IMR rows are strictly labeled diagnostic and excluded from the calibrated headline bound (`1.9660e-8 eV` Laplace / `1.9706e-8 eV` MCMC from the `14` inspiral-valid BBHs).

## Parameter and Regulator Disclosure

- `k_continuous = 0`
- `k_discrete = 5` (11 exact algebraic codes, 3 hardware/noise regimes plus `p_loss` grid, BP-OSD and Blossom solver settings, GWTC prior widths `(0.03, 0.015, 0.12)`, and 26 preregistered GWOSC BBHs split at `f_ISCO = 48 Hz`)
- `independent_observables = 93` (`11` exact algebraic code complexes + `30` circuit-level MC hardware rows + `52` GWOSC per-event dispersion observables)
- Regulators and cutoffs:
  - Edmonds Weighted Blossom MWPM: exact `O(V^3)` primal-dual with `100x` quantized log-likelihood weights and `2k`-vertex boundary-twin reduction, verified to `0.0` discrepancy against independent `O(V^2 2^V)` Bitmask DP across `32` adversarial graphs
  - `GF(2)` BP-OSD-2 (IBM BB): layered normalized min-sum BP (`alpha = 0.625`, `maxIters = 24`) plus bit-packed reliability-ordered OSD-2 (`lambda = 16`) on sliding-window 3D space-time detector matrices `H_ST` (`W <= 6`, commit `<= 3`)
  - `GF(3)` BP-OSD-2 (Direct 4D `D_4` `{3,3,4,3}` and `T^4_3`): damped circular-convolution sum-product BP (`damping = 0.65`, `maxIters = 20`) plus `GF(3)` OSD-2 (`lambda = 8`) in 2 stages (`M_Z` meta-check repair plus joint single-shot `[H_Z | I_{m_Z}]` data and residual-syndrome decoding with heralded `2/3` erasure priors)
  - Circuit-level noise: exact two-phase CSS gate schedule (`q`-ary 2-qudit depolarizing Pauli channel: `4/15` per class for `q = 2`, `18/80`, `18/80`, `36/80` for `q = 3`) with forward-propagating X-ancilla hooks along `H_X` and Z-ancilla readout flips along `H_Z`, Rb-87 minimum-jerk QHO shuttle heating (`2%` trap inhomogeneity), persistent qutrit leakage (`p_leak = 0.5 * p_2q`, `70%` repump/cycle) plus `1.5x` qutrit gate/readout/time penalty, and atom loss `p_loss in {0, 1e-3, 3e-3}` with `150 us` reservoir reload
  - GWOSC archive: SHA-256 `8e140af4458767d2d3e0eca4bcf6f46300da77cf533d569b0200ea242267bd3f` (`4,932,621` bytes, `26` BBH events, `1024 Hz` / `2 Hz` FFT `36-360 Hz`), Planck 2018 FRW distances (`H_0 = 67.4 km/s/Mpc`, `Omega_m = 0.315`, `Omega_Lambda = 0.685`)
  - GWOSC 6-parameter Bayesian marginalization: `(phi_c, t_c, ln M_c, eta, chi_eff, c_p)` with GWTC Gaussian priors (`sigma_{ln M_c} = 0.03`, `sigma_eta = 0.015`, `sigma_{chi_eff} = 0.12`) plus flat-prior sensitivity and physically bounded `eta <= 0.25` MCMC, `4 chains x (1500 burn-in + 12000 post-burn-in) = 48,000` draws per event, split Gelman-Rubin `R-hat < 1.02`
  - Phenomenological IMR continuation (`12` heavy mergers, `f_ISCO < 48 Hz`): smooth `C^1` tanh transition from 3.5PN TaylorF2 at `f_ISCO` through `f_merg` to Kerr `(2, 2, 0)` Lorentzian ringdown phase up to `min(1.15 f_220, 340 Hz)`, audited via paired synthetic `c_4 = 0.15 rad` injection recovery and real-data Cochran `Q_4 / df` calibration

## Does Not Prove and Open Boundaries

- Part A simulates the X-error sector detected by `H_Z` (with exact `H_X` hook propagation and `H_Z` readout faults). Because `{3, 3, 4, 3}` is asymmetric (`wt(H_Z) = 4` vs `wt(H_X) = 8`, `wt(M_Z) = 16` vs `wt(M_X) = 24`), an analogous dedicated circuit-level BP-OSD benchmark of the complementary Z-error sector detected by weight-8 `H_X` checks (and exact algorithmic distance proof for `d_X, d_Z` on `V = 9, 16, 25` beyond the `<= 16` / `<= 20` stabilizer-reduced upper bounds) remains open.
- At `p_2q = 1.5e-3`, both IBM BB12 (`0/160`) and direct 4D `D_4` `{3,3,4,3}` `V = 9` (`0/180`) hit zero observed failures inside the `< 15 s` interactive trial budget, so their relative error floor below `~10^{-3}` is bounded by Clopper-Pearson 95% CL intervals rather than resolved point estimates (deep sub-threshold separation requires multi-million-shot dedicated compute runs).
- Under passive idle quantum memory lifetime per physical atom (`tau / atom`), IBM BB `[[144, 12, 12]]` (`> 1.65 s/atom` at `216` atoms) still outperforms direct 4D `D_4` `{3,3,4,3}` `V = 9` (`> 0.167-0.188 s/atom` at `504` atoms) under `1,000` atoms, while the 4D single-shot advantage remains specifically in logical clock speed (`221-259 Hz` vs `20.8-21.6 Hz`, `10.6x-12.0x`) and clocked logical gate-cycles per atom.
- Part B establishes that smooth aligned-spin `C^1` phenomenological IMR phase continuation fails statistical calibration on the `12` heavy GWOSC mergers (`Q_4 / df = 10.816`), proving that extending calibrated quartic dispersion bounds beyond the `14` inspiral-valid BBHs (`E_QG,4 = 1.9660e-8 eV` Laplace / `1.9706e-8 eV` MCMC) requires full multi-detector precessing higher-mode numerical-relativity surrogate or `IMRPhenomXPHM` parameter estimation.
- Part B's `6`-parameter marginalization uses Gaussian catalog priors `(0.03, 0.015, 0.12)` around GWOSC point estimates rather than full joint sky-location, inclination, and PSD marginalization across raw time-series strain. Under an uninformative flat prior on `(ln M_c, eta, chi_eff)`, the inspiral-only bound weakens to `1.2324e-8 eV`.
