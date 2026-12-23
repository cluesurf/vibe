# Direct 4D D4 Weight-8 H_X Joint CSS BP-OSD-2, Exact Distance Certification, and Multi-Mode IMRPhenomD-Style GWOSC Dispersion Audit

**Scope:** This note documents the strictly deterministic, offline-reproducible hardware and astrophysical audits implemented in `code/physics/d4-hx-qldpc-exact-distance-and-multimode-gwosc-dispersion-lab.ts` and verified in `test/verify/d4-hx-qldpc-exact-distance-and-multimode-gwosc-dispersion-lab.ts`. Part A closes two open walls on the direct 4D $`D_4`$ / $`\{3, 3, 4, 3\}`$ regular 16-cell honeycomb $`\mathrm{GF}(3)`$ qLDPC family ($`V = 9, 16, 25`$): exact algorithmic minimum-distance certification ($`d_X`$, $`d_Z`$, and $`d_{\mathrm{min}} = \min(d_X, d_Z)`$) plus full joint two-sector CSS ($`H_X`$ weight-8 Z-error sector and $`H_Z`$ weight-4 X-error sector simultaneously) circuit-level two-stage $`\mathrm{GF}(3)`$ BP-OSD-2 simulation under the exact 80-element 2-qutrit depolarizing channel, qutrit leakage, 3-level readout penalties, and atom loss, benchmarked directly against exact joint CSS IBM Bivariate-Bicycle $`[[144, 12, 12]]`$ ($`R = 6, 12`$). Part B diagnoses the $`Q_4 / \mathrm{df} = 10.816`$ heavy-merger dispersion wall on the SHA-256-pinned 26-BBH GWOSC O1-O4b strain archive, upgrades the heavy-merger model to an exact closed-form $`C^1`$ 3-region `IMRPhenomD`-style phase ansatz (using the standard $`M f_1 = 0.018`$ and $`M f_2 = 0.5 M f_{\mathrm{RD}}`$ region joins and functional forms with a causal `+atan` Kerr $`(2, 2, 0)`$ Lorentzian ringdown so $`t_g(f_{\mathrm{RD}}) = t_0 + tau > t_0`$, without full Khan et al. NR-calibrated polynomial fits) under 9-parameter Bayesian marginalization (cross-checked via `9 x 9` Laplace Schur complement versus 4-chain exact Collapsed Metropolis-within-Gibbs MCMC) plus an explicit mass-asymmetry-scaled $`(3, 3)`$ higher-mode variance envelope, validates blind recovery across four paired synthetic controls, and reports the candid real-data calibration verdict using scale-normalized DerSimonian-Laird heterogeneity statistics.

## Reproducibility and Verification Gate

Run the strictly offline verifier twice back-to-back:

```bash
npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/d4-hx-qldpc-exact-distance-and-multimode-gwosc-dispersion-lab.ts
```

Verified live gate metrics:

- Assertions: `33 passed, 0 failed` (exact dual-sector algebra, exact minimum-distance certification with basis-matched $`Pack_{\mathrm{LB}} = ceil(\mathrm{Tr} / Ov)`$, joint CSS circuit benchmarks, 3-arm $`H_X`$ metacheck ablation and paired negative controls, 9-parameter `IMRPhenomD`-style numerical guards, blind synthetic injection controls, scale-normalized DerSimonian-Laird Cauchy-Schwarz bounds, aggregate finiteness, and runtime budget)
- Determinism: bit-identical stdout across two back-to-back fresh processes (12,391 bytes, SHA-256 `8f8f57ae5bc18f7a3af79d54b90345189e340923a1bf47394b86ee44a8bbaa96`, zero `Math.random()`, zero `Date.now()`, zero volatile timing digits on stdout)
- Wall runtime budget: $`< 20.0 s`$ (Run 1: $`18.02 s`$, Run 2: $`18.46 s`$ standalone including process startup)
- TypeScript build check (`npx tsc -p tsconfig.build.json --noEmit`): 0 errors
- Lean 4.35.0 formal module (`code/proof/Vibe/D4HXQLDPCExactDistanceAndMultimodeGWOSCDispersion.lean`): `lake build` clean (0 errors, 0 warnings, 0 `sorry`), `#print axioms` strictly `[propext, Classical.choice, Quot.sound]`, `check-lean-hygiene.ts --strict-portability` 0 findings

## Part A: Direct 4D D4 Weight-8 H_X, Exact Distance Certification, and Joint CSS BP-OSD-2

### A1. Exact Dual-Sector GF(3) Chain Complex and Metacheck Structure

On the 4-chain complex `C_4 -> C_3 -> C_2 -> C_1 -> C_0` of the periodic 4D $`D_4`$ / $`\{3, 3, 4, 3\}`$ 16-cell honeycomb ($`V = 9, 16, 25`$), data qutrits live on the `32V` triangles ($`C_2`$), Z-checks live on the `24V` tetrahedra ($`H_Z = d_3^T`$, row weight 4), X-checks live on the `12V` minimal-root edges ($`H_X = d_2`$, row weight 8), Z-metachecks live on the `3V` 16-cells ($`M_Z = d_4^T`$, row weight 16, column weight 2), and X-metachecks live on the $`V`$ vertices ($`M_X = d_1`$, row weight 24, column weight 2). Every quotient satisfies exact CSS orthogonality ($`H_X H_Z^T = 0`$), exact metacheck nilpotency ($`M_X H_X = 0`$, $`M_Z H_Z = 0`$), exact torus Betti numbers ($`b_1 = \dim(ker M_X / im H_X) = 4`$, $`b_3 = \dim(ker M_Z / im H_Z) = 4`$, $`b_2 = k = 6`$), and exact symplectically paired logical bases ($`L_X L_Z^T = I_6 (mod 3)`$). Crucially, exact incidence-graph girth analysis exposes a structural asymmetry: $`M_X = d_1`$ has only `V - 1` independent checks of weight 24 with graph girth 2 (parallel edges) on $`V = 9, 16`$ and girth 3 on strictly simple $`V = 25`$, whereas $`M_Z = d_4^T`$ has `3V - 1` independent checks of weight 16 and girth 3 on all three quotients.

| Code ID | V | nData | mX | mZ | rX | rZ | rkMX | rkHX | rkHZ | rkMZ | wX | wZ | wMX | wMZ | b1 | b3 | gMX | gMZ | Symp |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `qldpc_4d_d4_16cell_v9` | 9 | 288 | 108 | 216 | 9 | 27 | 8 | 96 | 186 | 26 | 8 | 4 | 24 | 16 | 4 | 4 | 2 | 3 | true |
| `qldpc_4d_d4_16cell_v16` | 16 | 512 | 192 | 384 | 16 | 48 | 15 | 173 | 333 | 47 | 8 | 4 | 24 | 16 | 4 | 4 | 2 | 3 | true |
| `qldpc_4d_d4_16cell_v25` | 25 | 800 | 300 | 600 | 25 | 75 | 24 | 272 | 522 | 74 | 8 | 4 | 24 | 16 | 4 | 4 | 3 | 3 | true |

### A2. Exact Algorithmic Minimum Distance Certification

Minimum distances $`d_X = \min \{ wt(v) : v in ker(H_Z) \ im(H_X^T) \}`$ and $`d_Z = \min \{ wt(v) : v in ker(H_X) \ im(H_Z^T) \}`$ were certified using two exact lower-bound proofs paired against two independent witness-finding algorithms (with fail-closed contradiction detection if $`\max(BnB_{\mathrm{LB}}, Pack_{\mathrm{LB}}) > witnessWeight`$):

1. **Exact MRV unsatisfied-check branch-and-bound with lossless $`V`$-fold translational orbit exclusion:** exploits the exact $`V`$-element translation automorphism group on the 32 triangle orbits plus the exact admissibility bound $`curWeight + ceil(unsatChecks / maxColWeight) \le targetWeight`$.
2. **Exact Bravyi-Terhal dual-logical translate packing:** verifies algebraically that all $`V`$ lattice translates of each symplectically paired dual basis witness lie in the same homology class ($`T_g(z) - z in im(H_{\mathrm{stab}}^T)`$), tracking `(Tr, Ov)` at $`argmin_i lb_i`$ so $`Pack_{\mathrm{LB}} = ceil(\mathrm{Tr} / Ov)`$ holds identically on every row.
3. **Dual-method witness upper bounds:** permuted $`\mathrm{GF}(3)`$ Information-Set Decoding RREF with weight-1/2 row combinations and stabilizer reduction cross-checked against an independent $`\mathrm{GF}(3)`$ BP-OSD-2 codeword finder on $`[H_{\mathrm{check}} | L_{\mathrm{dual}}]`$. Every witness is verified fail-closed ($`H_{\mathrm{check}} v = 0`$, $`L_{\mathrm{dual}} v \neq 0`$).

| Code ID | Sec | BnB LB (Exh<=w, Nodes) | Pack LB (Tr/Ov) | Cert LB | ISD UB | BPOSD UB | Cert UB | Bracket | Exact |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `qldpc_4d_d4_16cell_v9` | $`d_X`$ | $`11 (\le 10, 41701)`$ | `3 (9/3)` | 11 | 18 | 24 | 18 | $`[11, 18]`$ | false |
| `qldpc_4d_d4_16cell_v9` | $`d_Z`$ | $`6 (\le 5, 9392)`$ | `3 (9/3)` | 6 | 6 | 12 | 6 | $`[6, 6]`$ | true |
| `qldpc_4d_d4_16cell_v16` | $`d_X`$ | $`11 (\le 10, 41598)`$ | `6 (16/3)` | 11 | 24 | 30 | 24 | $`[11, 24]`$ | false |
| `qldpc_4d_d4_16cell_v16` | $`d_Z`$ | $`8 (\le 7, 126711)`$ | `4 (16/4)` | 8 | 8 | 14 | 8 | $`[8, 8]`$ | true |

Because $`d_X \ge 11 > 6 = d_Z`$ on $`V = 9`$ and $`d_X \ge 11 > 8 = d_Z`$ on $`V = 16`$, the overall CSS minimum distances of both codes are mathematically certified:

- `qldpc_4d_d4_16cell_v9`: exact **$`[[288, 6, 6]]_3`$** ($`d_Z = 6`$ exact, $`d_X in [11, 18]`$)
- `qldpc_4d_d4_16cell_v16`: exact **$`[[512, 6, 8]]_3`$** ($`d_Z = 8`$ exact, $`d_X in [11, 24]`$)

### A3. Joint CSS Circuit-Level BP-OSD-2 Benchmarks ($`H_X`$ + $`H_Z`$ Simultaneously)

Both X-errors ($`H_Z`$) and Z-errors ($`H_X`$) are evolved simultaneously on the same physical two-phase CSS circuit under the exact uniform 80-element 2-qutrit depolarizing channel (for $`q = 3`$) and 15-element 2-qubit depolarizing channel (for IBM BB $`[[144, 12, 12]]`$). On $`D_4`$, each sustained single-shot cycle ($`T = 4`$ consecutive noisy cycles) runs two-stage $`\mathrm{GF}(3)`$ BP-OSD-2 on both sectors: $`M_X`$ + $`[H_X | I_{m_X}]`$ for Z-errors and $`M_Z`$ + $`[H_Z | I_{m_Z}]`$ for X-errors. On IBM BB12, both sectors run sliding-window 3D space-time $`\mathrm{GF}(2)`$ BP-OSD-2 ($`W \le 6`$, commit $`\le 3`$), with the closed final $`H_X`$ window explicitly modeling the final half-round Phase-2 `errZ` data epoch. In the Rb-87 shuttle heating model, both the `parallelShuttleLayersX` and `parallelShuttleLayersZ` layers use the matched $`H_Z`$ 2D vertex-patch RMS shuttle distance (`code.rmsShuttleDistanceUm`) for uniform cycle timing comparison with prior benchmarks (while the `rmsShuttleDistXUm` summary field records the diagnostic $`sqrt(w_X / w_Z)`$ upper estimate for weight-8 X-check routing).

#### Regime 1: Ideal Equal-Error Circuit Noise ($`p_{\mathrm{2q}} = 1.5 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 3.0 \times 10^{-3}`$, $`p_{\mathrm{leak}} = 0`$, $`p_{\mathrm{loss}} = 0`$)

| Code ID | p_loss | Clk (Hz) | H_X Fail | H_Z Fail | JointFail | RawFail | H_X p_1 | H_Z p_1 | Joint p_1 (95% CP CI) | Cyc/at | tau/at (s) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `qldpc_4d_d4_16cell_v9` | $`0.0 \times 10^{+0}`$ | 259.0 | 2/120 | 0/120 | 2/120 | 120/120 | $`4.42 \times 10^{-4}`$ | `<6.56e-4` | `4.42e-4 [5.3e-5, 1.6e-3]` | $`4.27 \times 10^{+1}`$ | $`1.65 \times 10^{-1}`$ |
| `qldpc_4d_d4_16cell_v16` | $`0.0 \times 10^{+0}`$ | 230.2 | 2/64 | 0/64 | 2/64 | 64/64 | $`8.34 \times 10^{-4}`$ | `<1.23e-3` | `8.34e-4 [1.0e-4, 3.0e-3]` | $`1.27 \times 10^{+1}`$ | $`5.53 \times 10^{-2}`$ |
| `ibm_bb_144_12_12_r6` | $`0.0 \times 10^{+0}`$ | 43.2 | 0/100 | 0/100 | 0/100 | 100/100 | `<2.49e-3` | `<2.49e-3` | `<2.49e-3 [0, 3.07e-3]` | $`>2.23 \times 10^{+1}`$ | $`>5.16 \times 10^{-1}`$ |
| `ibm_bb_144_12_12_r12` | $`0.0 \times 10^{+0}`$ | 21.6 | 0/80 | 0/80 | 0/80 | 80/80 | `<3.12e-3` | `<3.12e-3` | `<3.12e-3 [0, 3.84e-3]` | $`>1.78 \times 10^{+1}`$ | $`>8.26 \times 10^{-1}`$ |

#### Regime 2: Realistic Qutrit Penalty (`1.5x` qutrit gate/readout/time, $`p_{\mathrm{leak}} = 7.5 \times 10^{-4}`$, $`p_{\mathrm{loss}} = 0`$)

| Code ID | p_loss | Clk (Hz) | H_X Fail | H_Z Fail | JointFail | RawFail | H_X p_1 | H_Z p_1 | Joint p_1 (95% CP CI) | Cyc/at | tau/at (s) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `qldpc_4d_d4_16cell_v9` | $`0.0 \times 10^{+0}`$ | 229.3 | 17/120 | 0/120 | 17/120 | 120/120 | $`4.01 \times 10^{-3}`$ | `<6.56e-4` | `4.01e-3 [2.3e-3, 6.4e-3]` | $`4.71 \times 10^{+0}`$ | $`2.05 \times 10^{-2}`$ |
| `qldpc_4d_d4_16cell_v16` | $`0.0 \times 10^{+0}`$ | 206.4 | 10/64 | 0/64 | 10/64 | 64/64 | $`4.46 \times 10^{-3}`$ | `<1.23e-3` | `4.46e-3 [2.1e-3, 8.2e-3]` | $`2.38 \times 10^{+0}`$ | $`1.15 \times 10^{-2}`$ |
| `ibm_bb_144_12_12_r6` | $`0.0 \times 10^{+0}`$ | 43.2 | 0/100 | 0/100 | 0/100 | 100/100 | `<2.49e-3` | `<2.49e-3` | `<2.49e-3 [0, 3.07e-3]` | $`>2.23 \times 10^{+1}`$ | $`>5.16 \times 10^{-1}`$ |
| `ibm_bb_144_12_12_r12` | $`0.0 \times 10^{+0}`$ | 21.6 | 0/80 | 0/80 | 0/80 | 80/80 | `<3.12e-3` | `<3.12e-3` | `<3.12e-3 [0, 3.84e-3]` | $`>1.78 \times 10^{+1}`$ | $`>8.26 \times 10^{-1}`$ |

#### Regime 3: Nonzero Atom Loss Sweep ($`p_{\mathrm{loss}} in \{1 \times 10^{-3}, 3 \times 10^{-3}\}`$ on Realistic Qutrit Regime)

| Code ID | p_loss | Clk (Hz) | H_X Fail | H_Z Fail | JointFail | RawFail | H_X p_1 | H_Z p_1 | Joint p_1 (95% CP CI) | Cyc/at | tau/at (s) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `qldpc_4d_d4_16cell_v9` | $`1.0 \times 10^{-3}`$ | 221.6 | 13/100 | 0/100 | 13/100 | 100/100 | $`3.65 \times 10^{-3}`$ | `<7.87e-4` | `3.65e-3 [1.9e-3, 6.2e-3]` | $`5.16 \times 10^{+0}`$ | $`2.33 \times 10^{-2}`$ |
| `qldpc_4d_d4_16cell_v9` | $`3.0 \times 10^{-3}`$ | 221.6 | 11/100 | 1/100 | 12/100 | 100/100 | $`3.06 \times 10^{-3}`$ | $`2.64 \times 10^{-4}`$ | `3.35e-3 [1.7e-3, 5.9e-3]` | $`5.62 \times 10^{+0}`$ | $`2.54 \times 10^{-2}`$ |
| `qldpc_4d_d4_16cell_v16` | $`1.0 \times 10^{-3}`$ | 200.2 | 5/56 | 0/56 | 5/56 | 56/56 | $`2.46 \times 10^{-3}`$ | `<1.41e-3` | `2.46e-3 [7.9e-4, 5.7e-3]` | $`4.32 \times 10^{+0}`$ | $`2.16 \times 10^{-2}`$ |
| `qldpc_4d_d4_16cell_v16` | $`3.0 \times 10^{-3}`$ | 200.2 | 5/56 | 0/56 | 5/56 | 56/56 | $`2.46 \times 10^{-3}`$ | `<1.41e-3` | `2.46e-3 [7.9e-4, 5.7e-3]` | $`4.32 \times 10^{+0}`$ | $`2.16 \times 10^{-2}`$ |
| `ibm_bb_144_12_12_r12` | $`1.0 \times 10^{-3}`$ | 20.8 | 0/80 | 0/80 | 0/80 | 80/80 | `<3.12e-3` | `<3.12e-3` | `<3.12e-3 [0, 3.84e-3]` | $`>1.78 \times 10^{+1}`$ | $`>8.58 \times 10^{-1}`$ |
| `ibm_bb_144_12_12_r12` | $`3.0 \times 10^{-3}`$ | 20.8 | 0/80 | 0/80 | 0/80 | 80/80 | `<3.12e-3` | `<3.12e-3` | `<3.12e-3 [0, 3.84e-3]` | $`>1.78 \times 10^{+1}`$ | $`>8.58 \times 10^{-1}`$ |

**Regime 3 Statistical and Erasure-Reset Caveat:** All Regime 3 $`D_4`$ counts (13/100, 12/100 on $`V = 9`$ and $`5/56`$, $`5/56`$ on $`V = 16`$) have wide, heavily overlapping 95% Clopper-Pearson confidence intervals (`[1.9e-3, 6.2e-3]` vs `[1.7e-3, 5.9e-3]` on $`V = 9`$, `[7.9e-4, 5.7e-3]` vs `[2.1e-3, 8.2e-3]` in Regime 2 on $`V = 16`$), so the slight apparent decrease relative to $`p_{\mathrm{loss}} = 0`$ reflects finite-sample Monte Carlo variance combined with the physical heralded-erasure reload model (a detected atom loss reloads a fresh reservoir atom, resetting any persistent leakage flag $`leaked[q] = 0`$ and supplying a heralded $`2/3`$ erasure prior to BP-OSD-2).

#### Hardware Verdict on Weight-8 $`H_X`$ vs Weight-4 $`H_Z`$

- Across every regime, **the weight-8 $`H_X`$ Z-error sector dominates the joint CSS failure budget** on direct 4D $`D_4`$ $`\{3, 3, 4, 3\}`$ (producing 17/120 vs 0/120 on $`V = 9`$ and $`10/64`$ vs 0/64 on $`V = 16`$ in Regime 2). Three exact algebraic properties drive this asymmetry: lower Z-distance ($`d_Z = 6`$ vs $`d_X \ge 11`$ on $`V = 9`$, $`d_Z = 8`$ vs $`d_X \ge 11`$ on $`V = 16`$), doubled check-circuit gate count ($`wt(H_X) = 8`$ vs $`wt(H_Z) = 4`$), and coarser girth-2 $`M_X`$ vertex metachecks (`V - 1` checks of weight 24).
- Under ideal equal-error noise (Regime 1), $`D_4`$ $`V = 9`$ sustains $`p_1 = 4.42 \times 10^{-4}`$ across both sectors simultaneously (2/120 Joint), achieving $`259.0\,\mathrm{Hz}`$ logical clock (`12.0x` faster than IBM BB12 $`21.6\,\mathrm{Hz}`$) and 42.7 cycles/atom.
- Under realistic `1.5x` qutrit gate/readout penalties and $`p_{\mathrm{leak}} = 7.5 \times 10^{-4}`$ (Regime 2), $`H_X`$ lifts $`D_4`$ $`V = 9`$ to $`p_1 = 4.01 \times 10^{-3}`$ (4.71 cycles/atom, `0.0205 s/atom`), so IBM BB12 ($`R = 12`$, 0/80 Joint, $`> 17.8`$ cycles/atom, $`> 0.826 s/atom`$) outperforms $`D_4`$ $`V = 9`$ on both passive memory lifetime and cycles/atom while $`D_4`$ retains its `10.6x` single-shot logical clock advantage ($`229.3\,\mathrm{Hz}`$ vs $`21.6\,\mathrm{Hz}`$).

### A4. Part A Paired Negative Controls (Direct 4D $`D_4`$ $`V = 9`$, Identical Noise Streams)

- **Rushed $`0.4x T_s^*`$ hot shuttling:** Optimal shuttle ($`T_s = 119.0 us`$, $`Delta n_{\mathrm{bar}} = 6.04 \times 10^{-1}`$) gives $`H_X = 2/100`$, $`Joint = 2/100`$, whereas rushed `0.4x` shuttling ($`T_s = 47.6 us`$, $`Delta n_{\mathrm{bar}} = 3.44 \times 10^{+3}`$, `5.70e+3x` phonon heating) saturates to $`H_X = 100/100`$, $`Joint = 100/100`$.
- **Weight-8 $`H_X`$ 3-arm metacheck ablation ($`p_{\mathrm{meas}} = 1.5 \times 10^{-2}`$):**
  - $`M_X ON + [H_X | I_{m_X}] ON`$ (full two-stage): $`H_X = 4/100`$ ($`Joint = 4/100`$)
  - $`M_X OFF + [H_X | I_{m_X}] ON`$ (pure Stage-2 slack, isolating Stage-1 $`M_X`$): $`H_X = 0/100`$ ($`Joint = 0/100`$, `0.00x` pure $`M_X`$ gain)
  - $`M_X OFF + [H_X | I_{m_X}] OFF`$ (direct $`H_X`$ without slack): $`H_X = 97/100`$ ($`Joint = 97/100`$, `82.10x` total protection vs direct $`H_X`$)
  - **Candid finding:** Isolating the pure $`M_X OFF + [H_X | I_{m_X}] ON`$ arm proves that on the girth-2 $`V = 9`$ quotient, essentially all of the `82.10x` single-shot syndrome-error protection comes from the Stage-2 augmented $`[H_X | I_{m_X}]`$ slack matrix, whereas Stage-1 BP-OSD pre-filtering on the 8-row weight-24 girth-2 matrix $`M_X`$ actually introduces slight mis-correction overhead (4/100 vs 0/100).
- **Super-threshold noise saturation ($`p_{\mathrm{2q}} = 1.8 \times 10^{-2}`$, $`p_{\mathrm{meas}} = 3.5 \times 10^{-2}`$):** Joint failures climb cleanly from 2/120 (nominal) to $`H_X = 80/80`$, $`H_Z = 79/80`$, $`Joint = 80/80`$.

## Part B: Multi-Mode IMRPhenomD-Style Heavy-Merger Audit on the Real 26-BBH GWOSC Archive

### B1. Archive Provenance and Dual-Method Numerical Guards

- Archive: `code/compute/physics/gwosc-o4-stack-data/gwosc-o1-o4-bbh-stack.json` (4,932,621 bytes, SHA-256 `8e140af4458767d2d3e0eca4bcf6f46300da77cf533d569b0200ea242267bd3f`, 26 coincident H1+L1 BBHs: 14 inspiral-valid $`f_{\mathrm{ISCO}} \ge 48\,\mathrm{Hz}`$, 12 heavy mergers $`f_{\mathrm{ISCO}} < 48\,\mathrm{Hz}`$)
- Closed-form 3-region $`C^1`$ `IMRPhenomD`-style phase ansatz ($`M f_1 = 0.018`$, $`M f_2 = 0.5 M f_{\mathrm{RD}}`$, causal `+atan` Kerr $`(2, 2, 0)`$ Lorentzian ringdown with $`dPsi / \mathrm{df} = +gamma / ((f - f_{\mathrm{RD}})^2 + gamma^2)`$ so $`t_g(f_{\mathrm{RD}}) = t_0 + tau > t_0`$, without full Khan et al. NR-calibrated polynomials): max relative $`C^1`$ slope jump across both joins $`2.83 \times 10^{-5}`$
- Analytical vs 4th-order Richardson central-FD nuisance derivative error ($`beta_2, beta_3, alpha_2`$): $`2.05 \times 10^{-12}`$ ($`< 1 \times 10^{-11}`$)
- `9 x 9` Schur complement vs full Jacobi-equilibrated inverse error: $`8.13 \times 10^{-11}`$ ($`< 1 \times 10^{-8}`$)
- 4-chain exact Collapsed Metropolis-within-Gibbs MCMC ($`4 x (600 burn + 3500 keep) = 14{,}000`$ exact 9D post-burn-in draws per event, analytically integrating the 6 conditionally-linear parameters via `6 x 6` Cholesky and sampling the exact 3D nonlinear marginal $`(\ln M_c, eta, chi_{\mathrm{eff}})`$):
  - Max split Gelman-Rubin `R-hat` across all 12 heavy mergers and all 9 parameters: 1.0082 ($`< 1.03`$)
  - Min autocorrelation `ESS` for $`c_4`$: 2,520 ($`> 200`$)
  - Laplace vs 4-chain MCMC $`\mathrm{SE}(c_4)`$ relative discrepancy: $`\le 2.1\%`$ across all 11 heavy mergers with $`f_{\mathrm{ISCO}} \ge 17\,\mathrm{Hz}`$, and 14.0% on the sole ultra-heavy 17-bin merger $`GW231123_{135430}`$ ($`f_{\mathrm{ISCO}} = 13.2\,\mathrm{Hz}`$, $`f_{220} = 59.3\,\mathrm{Hz}`$ sitting directly inside the narrow `[36 Hz, 68.1 Hz]` causal `+atan` ringdown window, $`R-hat = 1.0054`$, $`\mathrm{ESS} = 2{,}520`$), documenting genuine non-Gaussian posterior broadening at the ringdown peak

### B2. Root-Cause Correlation Breakdown of Baseline Heavy-Merger Excess Dispersion

Correlating baseline $`|Z_{\mathrm{legacy}}|`$ across the 12 heavy GWOSC BBHs ($`Q_4 / \mathrm{df} = 10.816`$) against physical binary parameters isolates the empirical drivers:

- $`r(|Z_{\mathrm{legacy}}|, 1 / f_{\mathrm{ISCO}})`$ (depth of $`[36\,\mathrm{Hz}, 1.15 f_{220}]`$ into the post-ISCO merger-ringdown band): **$`+0.685`$**
- $`r(|Z_{\mathrm{legacy}}|, |chi_{\mathrm{eff}}|)`$ (spin magnitude / precession-coupling proxy): **$`+0.497`$**
- $`r(|Z_{\mathrm{legacy}}|, mass asymmetry delta)`$: $`+0.273`$
- $`r(|Z_{\mathrm{legacy}}|, network SNR)`$: $`+0.266`$

### B3. Per-Event 12 Heavy-Merger Diagnostic and 9-Parameter IMRPhenomD-Style + (3,3) Table

| Event | Run | q | delta | chi | SNR | f_ISCO | Z_leg | Z_ph9 | R-hat9 | Diff% | Z_ph9HM | Ph9HM E_QG,4 (eV) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `GW170823` | O2 | 0.73 | 0.153 | 0.09 | 11.5 | 47.5 | 1.96 | 1.42 | 1.0066 | 1.0 | 1.42 | $`7.445 \times 10^{-8}`$ |
| $`GW190519_{153544}`$ | O3a | 0.63 | 0.229 | 0.33 | 15.9 | 28.6 | 0.66 | -0.80 | 1.0035 | 0.3 | -0.80 | $`4.805 \times 10^{-8}`$ |
| `GW190521` | O3a | 0.58 | 0.265 | -0.14 | 14.3 | 18.1 | 3.09 | 3.39 | 1.0049 | 0.9 | 3.32 | $`2.218 \times 10^{-8}`$ |
| $`GW190521_{074359}`$ | O3a | 0.77 | 0.130 | 0.10 | 25.9 | 47.3 | -1.53 | -1.43 | 1.0082 | 0.0 | -1.42 | $`6.211 \times 10^{-8}`$ |
| $`GW190602_{175927}`$ | O3a | 0.62 | 0.232 | 0.12 | 13.2 | 25.3 | -1.16 | 0.89 | 1.0050 | 0.1 | 0.89 | $`3.827 \times 10^{-8}`$ |
| $`GW190706_{222641}`$ | O3a | 0.53 | 0.305 | 0.28 | 13.4 | 24.2 | -1.08 | 3.55 | 1.0038 | 2.1 | 3.52 | $`3.901 \times 10^{-8}`$ |
| $`GW191109_{010717}`$ | O3b | 0.72 | 0.161 | -0.29 | 17.3 | 31.4 | -0.29 | 3.87 | 1.0073 | 1.0 | 3.85 | $`3.280 \times 10^{-8}`$ |
| $`GW200224_{222234}`$ | O3b | 0.82 | 0.100 | 0.10 | 20.0 | 45.8 | 0.47 | 0.66 | 1.0055 | 0.2 | 0.66 | $`7.565 \times 10^{-8}`$ |
| $`GW231028_{153006}`$ | O4a | 0.63 | 0.229 | 0.45 | 22.4 | 17.1 | 6.97 | 2.10 | 1.0053 | 1.3 | 2.09 | $`3.092 \times 10^{-8}`$ |
| $`GW231123_{135430}`$ | O4a | 0.74 | 0.151 | 0.32 | 21.8 | 13.2 | 6.02 | 2.53 | 1.0054 | 14.0 | 2.53 | $`1.686 \times 10^{-8}`$ |
| $`GW231226_{101520}`$ | O4a | 0.87 | 0.068 | -0.08 | 34.7 | 47.5 | 1.48 | 2.24 | 1.0044 | 0.2 | 2.24 | $`5.614 \times 10^{-8}`$ |
| $`GW241127_{061008}`$ | O4b | 0.33 | 0.508 | -0.16 | 31.3 | 43.0 | 4.11 | 1.97 | 1.0049 | 0.1 | 1.95 | $`4.155 \times 10^{-8}`$ |

### B4. Paired Synthetic Injection Controls

- **Blind positive $`c_4 = +0.150 rad`$ injection (9-param `IMRPhenomD`-style, initialized blindly at 0.0):** recovered `0.1473 +/- 0.0022 rad` ($`Z_{\mathrm{bias}} = -1.25`$, $`Q_4 / \mathrm{df} = 0.752`$, `passed = true`).
- **Null $`c_4 = 0.000 rad`$ injection (9-param `IMRPhenomD`-style):** recovered `-0.0009 +/- 0.0022 rad` ($`Z_{\mathrm{bias}} = -0.42`$, $`Q_4 / \mathrm{df} = 0.562`$, `passed = true`).
- **Mismatched `(2,2) + (3,3)` multimodal null under naive 6-param model (negative control):** $`recovered = -0.0003 +/- 0.0008 rad`$, $`Z_{\mathrm{bias}} = -0.33`$, $`Q_4 / \mathrm{df} = 3.735`$ (fails calibration as predicted, `passed = true`).
- **Mismatched `(2,2) + (3,3)` multimodal null under upgraded 9-param `IMRPhenomD`-style + HM33:** $`recovered = -0.0013 +/- 0.0026 rad`$, $`Z_{\mathrm{bias}} = -0.53`$, $`Q_4 / \mathrm{df} = 0.321`$ (`passed = true`).

### B5. Honest Real-Data Heavy-Merger and Combined 26-BBH Calibration Verdict (Causal `+atan` Kerr Ringdown)

All pooled DerSimonian-Laird heterogeneity statistics are computed with scale-normalized weights $`u_i = s_0 / se_i in (0, 1]`$ ($`s_0 = min_i se_i`$, $`w_i = u_i^2`$) to prevent IEEE-754 float64 underflow of $`w_i^2`$ at $`se_i \sim 1 \times 10^{140}`$, satisfying $`sumW2_n > 0`$, $`C_{\mathrm{DL},n} > 0`$, and the exact Cauchy-Schwarz lower bound $`tau_{\mathrm{excess}} / \mathrm{SE} \ge sqrt((Q - \mathrm{df}) * m / (m - 1))`$.

- **Baseline 6-param $`C^1`$ IMR (12 heavy):** $`Q_4 = 118.98`$, $`Q_4 / \mathrm{df} = 10.816`$ (`calibrated = false`, reproduces the prior 6-parameter baseline verbatim).
- **Upgraded 9-param `IMRPhenomD`-style only (12 heavy):** $`Q_4 = 60.04`$, $`Q_4 / \mathrm{df} = 5.458`$, diagnostic $`E_{\mathrm{QG},4} = 7.7936 \times 10^{-8}\,\mathrm{eV}`$.
- **Upgraded 9-param `IMRPhenomD`-style + $`(3,3)`$ higher-mode envelope (12 heavy):** $`Q_4 = 59.15`$, $`Q_4 / \mathrm{df} = 5.378`$, $`Z = +2.149`$, **`calibrated = false`**, scale-normalized DerSimonian-Laird excess heterogeneity $`tau_{\mathrm{excess}} / \mathrm{SE} = 8.54`$ ($`sumW2_n = 1.5455`$, $`C_{\mathrm{DL},n} = 1.4086`$, exceeding Cauchy-Schwarz floor 7.25), diagnostic $`E_{\mathrm{QG},4} = 7.7955 \times 10^{-8}\,\mathrm{eV}`$.
- **Primary 14-BBH inspiral-valid stack:** $`E_{\mathrm{QG},4} = 1.9660 \times 10^{-8}\,\mathrm{eV}`$ (sole calibrated headline bound).
- **Combined 26-BBH stack (14 inspiral + 12 PhenomD-style+HM33):** $`Q_4 = 77.52`$ ($`\mathrm{df} = 25`$, $`Q_4 / \mathrm{df} = 3.101`$), **`calibrated = false`**, scale-normalized $`tau_{\mathrm{excess}} / \mathrm{SE} = 8.92`$ (exceeding Cauchy-Schwarz floor 7.39), diagnostic $`E_{\mathrm{QG},4} = 7.7996 \times 10^{-8}\,\mathrm{eV}`$.

Enforcing the causal `+atan` Kerr $`(2, 2, 0)`$ ringdown sign cuts heavy-merger $`Q_4`$ in half relative to the legacy baseline (`118.98 -> 59.15`), dropping $`GW231028_{153006}`$ (`6.97 -> 2.09`), $`GW231123_{135430}`$ (`6.02 -> 2.53`), and $`GW241127_{061008}`$ (`4.11 -> 1.95`). However, large excess phase residuals remain across $`GW191109_{010717}`$ ($`Z = +3.85`$), $`GW190706_{222641}`$ ($`Z = +3.52`$), and `GW190521` ($`Z = +3.32`$), leaving $`Q_4 / \mathrm{df} = 5.378`$ and $`tau_{\mathrm{excess}} / \mathrm{SE} = 8.54`$. This candidly falsifies calibrated fixed-effect dispersion inference on the heavy-merger cohort without full raw-strain sky-location, inclination, spin-precession, and eccentricity modeling (`IMRPhenomXPHM` / `NRSur7dq4`).

## Parameter and Regulator Disclosure

- $`k_{\mathrm{continuous}} = 0`$
- $`k_{\mathrm{discrete}} = 6`$ (3 $`D_4`$ quotients $`V = 9, 16, 25`$, distance search budgets and ISD/BP-OSD settings, 3 joint CSS hardware regimes plus $`p_{\mathrm{loss}}`$ grid, `IMRPhenomD`-style join frequencies $`M f_1 = 0.018`$ and $`M f_2 = 0.5 M f_{\mathrm{RD}}`$, GWTC + nuisance Gaussian prior widths `(0.03, 0.015, 0.12; 1.5, 1.5, 1.5 rad)`, and higher-mode $`(3,3)`$ coupling $`kappa_{33} = 0.65 rad`$)
- $`independent_{\mathrm{observables}} = 61`$ (3 dual-sector 4D $`D_4`$ complexes + 4 algorithmic distance sector brackets + 14 joint CSS circuit MC rows + 40 GWOSC heavy-merger and synthetic dispersion observables)
- Regulators and cutoffs:
  - Exact $`\mathrm{GF}(3)`$ dual-sector chain complex `C_4 -> C_3 -> C_2 -> C_1 -> C_0` on $`D_4`$ / $`\{3, 3, 4, 3\}`$ ($`V = 9, 16, 25`$): exact $`H_X H_Z^T = 0`$, $`M_X H_X = 0`$ (wt 24, girth 2 on $`V = 9, 16`$ and girth 3 on $`V = 25`$), $`M_Z H_Z = 0`$ (wt 16), symplectically paired logicals $`L_X L_Z^T = I_6 (mod 3)`$.
  - Algorithmic distance certification ($`V = 9, 16`$): exact MRV unsatisfied-check branch-and-bound with $`V`$-fold translational symmetry breaking plus exact Bravyi-Terhal homologically verified translate-packing lower bound, paired against two independent upper-bound witness finders (permuted $`\mathrm{GF}(3)`$ ISD RREF and $`\mathrm{GF}(3)`$ BP-OSD-2 codeword finder).
  - Joint CSS circuit-level simulator over $`\mathrm{GF}(3)`$: exact uniform 80-element 2-qutrit depolarizing Pauli channel on both X-check (weight-8 $`H_X`$, forward X-ancilla hooks plus 8-gate X-ancilla readout accumulation) and Z-check (weight-4 $`H_Z`$, backward Z-ancilla hooks plus 4-gate Z-ancilla readout accumulation) phases, Rb-87 minimum-jerk QHO shuttle heating (2% trap inhomogeneity, matched $`H_Z`$ vertex-patch RMS shuttle distance across both X and Z layers), persistent qutrit leakage ($`p_{\mathrm{leak}} = 7.5 \times 10^{-4}`$, 70% repump), and atom loss $`p_{\mathrm{loss}} in \{0, 1 \times 10^{-3}, 3 \times 10^{-3}\}`$.
  - Joint CSS decoders: two-stage $`\mathrm{GF}(3)`$ BP-OSD-2 on both sectors simultaneously ($`M_X + [H_X | I_{m_X}]`$ for Z-errors and $`M_Z + [H_Z | I_{m_Z}]`$ for X-errors, damping 0.65, $`maxIters = 20`$, OSD-2 $`lambda = 8`$), benchmarked side-by-side against exact 15-element 2-qubit joint CSS IBM BB $`[[144, 12, 12]]`$ ($`R = 6, 12`$) 3D space-time $`\mathrm{GF}(2)`$ BP-OSD-2.
  - GWOSC O1-O4b archive: SHA-256 `8e140af4458767d2d3e0eca4bcf6f46300da77cf533d569b0200ea242267bd3f` (4,932,621 bytes, 26 BBH mergers: 14 inspiral-valid plus 12 heavy mergers $`f_{\mathrm{ISCO}} < 48\,\mathrm{Hz}`$).
  - 3-region $`C^1`$ `IMRPhenomD`-style phase ansatz ($`M f_1 = 0.018`$, $`M f_2 = 0.5 M f_{\mathrm{RD}}`$, causal `+atan` Kerr $`(2, 2, 0)`$ ringdown): 9-parameter Bayesian marginalization $`(dPhi, dTc, dLnMc, dEta, dChi, beta_2, beta_3, alpha_2, c_4)`$ with GWTC priors `(0.03, 0.015, 0.12)` plus nuisance priors `(1.5, 1.5, 1.5 rad)` cross-checked via `9 x 9` Laplace Schur complement vs 4-chain exact Collapsed Metropolis-within-Gibbs MCMC ($`4 x (600 + 3500) = 14{,}000`$ exact 9D post-burn-in draws/event) plus `delta`-scaled $`(3, 3)`$ higher-mode variance envelope ($`kappa_{33} = 0.65 rad`$).

## Does Not Prove and Open Boundaries

- On $`V = 9`$ and $`V = 16`$, $`d_Z`$ and therefore $`d_{\mathrm{min}} = \min(d_X, d_Z)`$ are exact-certified ($`d_{\mathrm{min}}(V=9) = 6`$, $`d_{\mathrm{min}}(V=16) = 8`$), whereas the much larger complementary X-distances remain bracketed ($`d_X(V=9) in [11, 18]`$, $`d_X(V=16) in [11, 24]`$). Closing those upper-sector brackets and certifying exact distances on the strictly simple $`V = 25`$ quotient ($`[[800, 6, d]]_3`$, where $`M_X`$ has girth 3 and no parallel edges) requires larger branch-and-bound or integer-linear-programming compute beyond an interactive local budget.
- Under realistic `1.5x` qutrit penalties and $`p_{\mathrm{leak}} = 7.5 \times 10^{-4}`$, the weight-8 $`H_X`$ Z-error sector degrades $`D_4`$ $`V = 9`$ from $`4.42 \times 10^{-4}`$ (ideal) to $`4.01 \times 10^{-3}`$, so IBM BB $`[[144, 12, 12]]`$ (0/80 Joint, $`> 0.826 s/atom`$) outperforms $`D_4`$ $`V = 9`$ (`0.0205 s/atom`) on both passive idle lifetime and logical cycles per atom. Moreover, the 3-arm ablation proves that girth-2 $`M_X`$ pre-filtering on $`V = 9`$ adds no gain over Stage-2 $`[H_X | I_{m_X}]`$ alone at $`p_{\mathrm{meas}} = 1.5 \times 10^{-2}`$ (4/100 vs 0/100). Evaluating whether the strictly simple girth-3 $`M_X`$ quotient $`V = 25`$ (1,400 atoms) or specialized $`H_X`$ flag/schedule engineering closes this $`H_X`$ gap under realistic qutrit penalties remains open.
- Part B demonstrates that even under the causal `+atan` 9-parameter `IMRPhenomD`-style phase ansatz plus a mass-asymmetry-scaled $`(3, 3)`$ higher-mode variance envelope, real-data overdispersion on the 12 heavy GWOSC mergers remains severe ($`Q_4 = 59.15`$, $`Q_4 / \mathrm{df} = 5.378`$, scale-normalized $`tau_{\mathrm{excess}} / \mathrm{SE} = 8.54`$), and ultra-heavy 17-bin $`GW231123_{135430}`$ exhibits 14.0% non-Gaussian MCMC broadening at its ringdown peak. Extending calibrated quartic dispersion bounds beyond the 14 inspiral-valid BBHs ($`E_{\mathrm{QG},4} = 1.9660 \times 10^{-8}\,\mathrm{eV}`$) remains open and requires full joint multi-detector raw-strain Bayesian parameter estimation with precessing, eccentric, higher-mode waveforms (`IMRPhenomXPHM` / `NRSur7dq4`).
