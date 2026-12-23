# FRG-Safe Pati-Salam Unification and SO(5)/SO(4) Gauge-Higgs Unification

This note documents a deterministic, zero-PRNG numerical audit of two structural open walls in the $`\{3,3,3,4,3\}`$ warped hyperbolic unification program: (1) replacing the FRG-violating `(10bar, 1, 3) + (1, 2, 2)` Pati-Salam Higgs sector ($`N_S = 68 > N_S^{screen} = 58`$) on Throat 1 with FRG-safe ($`N_S < 50`$) fundamental-doublet or pure 5D orbifold breaking, and (2) realizing the Throat 2 electroweak Higgs doublet as the 5th gauge component $`A_5`$ of custodial $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ on $`S^1/(Z_2 x Z_2')`$ ($`N_S = 0`$ bulk fundamental scalars).

All numbers below are produced deterministically by `code/physics/frg-safe-patisalam-and-gauge-higgs-unification-lab.ts` and verified by `test/experiment/frg-safe-patisalam-and-gauge-higgs-unification-lab.ts` (32/32 fail-closed checks passing in ~2.4 s, zero TypeScript strict errors).

---

## 1. Throat 1 FRG-Safe Pati-Salam Unification ($`N_S < 50 < 58`$)

### 1.1 Exact 2-Loop RGE, Running Yukawas, and 6 -> 5 -> 4 -> 3 Quark Decoupling

All Standard Model and Pati-Salam evolutions use exact Machacek-Vaughn 2-loop gauge beta matrices coupled to running 1-loop $`(y_t, y_b, y_{\mathrm{tau}})`$ Yukawa couplings and exact 2-loop Chetyrkin-Kniehl-Steinhauser QCD matching ($`c_2 = -11/72`$) across heavy-quark thresholds, anchored to PDG inputs $`alpha_{\mathrm{EM}}^{-1}(M_Z) = 127.951`$, $`\sin^2 theta_W(M_Z) = 0.23122`$, and $`alpha_s(M_Z) = 0.1180 +- 0.0009`$.

| Verification Metric | Exact Computed Value |
|---|---:|
| SM 2-loop Machacek-Vaughn matrix max error vs exact fractions | $`6.22 \times 10^{-15}`$ |
| Upward 5 -> 6 match at $`m_t(m_t) = 162.5\,\mathrm{GeV}`$ | `alpha_s^{(5)} = 0.10856 -> alpha_s^{(6)} = 0.10854` ($`shift = -1.98 \times 10^{-5}`$) |
| Downward 5 -> 4 -> 3 QCD thresholds | $`alpha_s^{(4)}(m_b) = 0.2238`$, $`alpha_s^{(3)}(m_c) = 0.3756`$, $`alpha_s(m_{\mathrm{tau}}) = 0.3137`$ |
| 2-loop $`Lambda_{\mathrm{QCD}}`$ scales | $`Lambda^{(5)} = 211.9\,\mathrm{MeV}`$, $`Lambda^{(4)} = 302.5\,\mathrm{MeV}`$, $`Lambda^{(3)} = 358.9\,\mathrm{MeV}`$ |
| Discrete Throat 1 anchors (spectral UV) | `Delta D = 5 -> M_GUT = 7.388e15 GeV` ($`k L = 4.8121`$), `Delta D = 16 -> M_PS = 1.866e11 GeV` ($`k L = 15.3988`$) |

Proton lifetime `tau_p(p -> e^+ pi^0)` is audited against Super-Kamiokande (`2.4e34 yr`) under both the conservative $`\mathrm{Spin}(10)`$ calibration ($`2.4 \times 10^{34}\,\mathrm{yr} * ((M_{\mathrm{GUT}} / g_{\mathrm{GUT}}) / 9.75 \times 10^{15}\,\mathrm{GeV})^4`$) and the direct JLQCD lattice matrix element ($`|W_0| = 0.131\,\mathrm{GeV}^2`$, $`A_R = 2.5`$). Pati-Salam leptoquark flavor bounds require $`M_{\mathrm{PS}} > 1 \times 10^{6}\,\mathrm{GeV}`$ (`K_L -> mu e`).

In 4D Type-II Litim FRG with $`N_D = 24`$ Dirac fermions and $`N_V = 21`$ Pati-Salam gauge bosons, the exact scalar ceilings are $`N_S^{div} = 50`$ (asymptotic $`D(-infinity) = 0`$) and $`N_S^{screen} = 58`$ (flat-space graviton anti-screening sign flip $`B_1(0) = 0`$). For $`G_{421} = \mathrm{SU}(4)_C x \mathrm{SU}(2)_L x U(1)_R`$ ($`N_V = 19`$), the ceilings drop to $`N_S^{div} = 42`$ and $`N_S^{screen} = 50`$.

### 1.2 Baseline vs Candidate A (Fundamental Doublet and $`45_H`$ / $`54_H`$ Submultiplets)

| Candidate | $`N_S`$ | $`(b_4, b_{2L}, b_{2R})`$ | $`M_{\mathrm{PS}}`$ [GeV] | $`M_{\mathrm{GUT}}`$ [GeV] | $`alpha_{\mathrm{GUT}}^{-1}`$ | $`tau_p`$ (cons) [yr] | $`tau_p`$ (JLQCD) [yr] | $`M_R`$ (dim-5) [GeV] | $`B_1(0)`$ | $`g_*`$ | $`lambda_*`$ | $`theta_1`$ | FRG Status |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Baseline $`(10bar,1,3)+(1,2,2)_C`$ | 68 | `(-7.67, -3.00, +3.67)` | $`1.33 \times 10^{11}`$ | $`8.13 \times 10^{15}`$ | 45.25 | $`1.51 \times 10^{35}`$ | $`6.49 \times 10^{35}`$ | $`4.29 \times 10^{11}`$ (dim-4) | $`+0.53`$ | 0.382 | $`+0.303`$ | 4.05 | FAIL (pole artifact) |
| Baseline $`(10bar,1,3)+(1,2,2)_R`$ | 64 | `(-7.67, -3.17, +3.50)` | $`8.44 \times 10^{10}`$ | $`1.24 \times 10^{16}`$ | 45.76 | $`8.26 \times 10^{35}`$ | $`3.56 \times 10^{36}`$ | $`2.69 \times 10^{11}`$ (dim-4) | $`+0.32`$ | 0.432 | $`+0.291`$ | 3.43 | FAIL (pole artifact) |
| Cand A1: $`1x(4bar,1,2) + (1,2,2)_R`$ | 20 | `(-10.33, -3.17, -2.50)` | $`3.61 \times 10^{13}`$ | $`1.30 \times 10^{15}`$ | 44.67 | $`9.66 \times 10^{31}`$ | $`4.16 \times 10^{32}`$ | $`1.24 \times 10^{13}`$ | $`-2.02`$ | 1.363 | $`-1.020`$ | 3.69 | SAFE |
| Cand A1c: $`1x(4bar,1,2) + (1,2,2)_C`$ | 24 | `(-10.33, -3.00, -2.33)` | $`3.63 \times 10^{13}`$ | $`1.20 \times 10^{15}`$ | 44.53 | $`6.94 \times 10^{31}`$ | $`2.99 \times 10^{32}`$ | $`1.35 \times 10^{13}`$ | $`-1.80`$ | 1.594 | $`-1.070`$ | 3.66 | SAFE |
| Cand A2: $`2x(4bar,1,2) + (1,2,2)_R`$ | 36 | `(-10.00, -3.17, -1.83)` | $`2.95 \times 10^{13}`$ | $`1.43 \times 10^{15}`$ | 44.72 | $`1.42 \times 10^{32}`$ | $`6.11 \times 10^{32}`$ | $`7.45 \times 10^{12}`$ | $`-1.17`$ | 3.214 | $`-1.443`$ | 3.54 | SAFE |
| Cand A3: $`A1 + (15,1,1)_R`$ | 35 | `(-9.67, -3.17, -2.50)` | $`3.54 \times 10^{13}`$ | $`1.93 \times 10^{15}`$ | 44.87 | $`4.70 \times 10^{32}`$ | $`2.02 \times 10^{33}`$ | $`8.01 \times 10^{12}`$ | $`-1.22`$ | 2.966 | $`-1.385`$ | 3.55 | SAFE |
| Cand A4: $`A1 + (1,1,3)_R`$ | 23 | `(-10.33, -3.17, -2.17)` | $`3.31 \times 10^{13}`$ | $`1.25 \times 10^{15}`$ | 44.65 | $`8.17 \times 10^{31}`$ | $`3.52 \times 10^{32}`$ | $`1.08 \times 10^{13}`$ | $`-1.86`$ | 1.529 | $`-1.056`$ | 3.67 | SAFE |
| Cand A5: $`A2 + (1,1,3)_R`$ | 39 | `(-10.00, -3.17, -1.50)` | $`2.67 \times 10^{13}`$ | $`1.37 \times 10^{15}`$ | 44.70 | $`1.19 \times 10^{32}`$ | $`5.12 \times 10^{32}`$ | $`6.37 \times 10^{12}`$ | $`-1.01`$ | 4.270 | $`-1.696`$ | 3.51 | SAFE |
| Cand A6: $`A1 + (15,1,1)_R + (1,1,3)_R`$ | 38 | `(-9.67, -3.17, -2.17)` | $`3.21 \times 10^{13}`$ | $`1.85 \times 10^{15}`$ | 44.85 | $`3.99 \times 10^{32}`$ | $`1.72 \times 10^{33}`$ | $`6.81 \times 10^{12}`$ | $`-1.06`$ | 3.852 | $`-1.595`$ | 3.52 | SAFE |
| Cand A7: $`A1 + (15,1,1)_R + (1,1,3)_C`$ | 41 | `(-9.67, -3.17, -1.83)` | $`2.90 \times 10^{13}`$ | $`1.78 \times 10^{15}`$ | 44.82 | $`3.37 \times 10^{32}`$ | $`1.45 \times 10^{33}`$ | $`5.77 \times 10^{12}`$ | $`-0.90`$ | 5.425 | $`-1.976`$ | 3.50 | SAFE |
| Cand A8: $`A1 + (15,1,1)_R + 2x(1,1,3)_C`$ | 47 | `(-9.67, -3.17, -1.17)` | $`2.34 \times 10^{13}`$ | $`1.63 \times 10^{15}`$ | 44.78 | $`2.37 \times 10^{32}`$ | $`1.02 \times 10^{33}`$ | $`4.08 \times 10^{12}`$ | $`-0.58`$ | 19.745 | $`-5.452`$ | 3.61 | SAFE |
| Cand A9 (boundary): $`A2 + (15,1,1)_R`$ | 51 | `(-9.33, -3.17, -1.83)` | $`2.82 \times 10^{13}`$ | $`2.23 \times 10^{15}`$ | 44.94 | $`8.38 \times 10^{32}`$ | $`3.61 \times 10^{33}`$ | $`4.35 \times 10^{12}`$ | $`-0.37`$ | 16.638 | $`-0.128`$ | 0.74 | BOUNDARY ($`N_S > 50`$) |
| Cand A10 ($`G_{421}`$): $`A1 + (15,1,1)_R`$ | 35 | `(-9.67, -3.17, +4.83)` | $`1.88 \times 10^{12}`$ | $`5.80 \times 10^{14}`$ | 44.26 | $`3.73 \times 10^{30}`$ | $`1.61 \times 10^{31}`$ | $`6.88 \times 10^{10}`$ | $`-0.80`$ | 6.714 | $`-3.940`$ | 3.80 | SAFE ($`N_S < 42`$) |
| Cand A11: $`A1 + (20',1,1)_R`$ ($`54_H`$) | 40 | `(-9.00, -3.17, -2.50)` | $`3.45 \times 10^{13}`$ | $`3.32 \times 10^{15}`$ | 45.13 | $`4.16 \times 10^{33}`$ | $`1.79 \times 10^{34}`$ | $`4.40 \times 10^{12}`$ | $`-0.95`$ | 4.783 | $`-1.820`$ | 3.50 | SAFE |
| Cand A12: $`A1 + (20',1,1)_R + (6,1,1)_R`$ | 46 | `(-8.83, -3.17, -2.50)` | $`3.42 \times 10^{13}`$ | $`3.83 \times 10^{15}`$ | 45.21 | $`7.39 \times 10^{33}`$ | $`3.19 \times 10^{34}`$ | $`3.76 \times 10^{12}`$ | $`-0.64`$ | 14.196 | $`-4.110`$ | 3.56 | SAFE (JLQCD PASS) |
| Cand A13: Orbifold + $`(1,2,2)_R + (20',1,1)_R + (15,1,1)_R`$ | 39 | `(-8.67, -3.17, -3.17)` | $`4.30 \times 10^{13}`$ | $`4.86 \times 10^{15}`$ | 45.32 | $`1.92 \times 10^{34}`$ | $`8.30 \times 10^{34}`$ | $`4.71 \times 10^{12}`$ | $`-1.01`$ | 4.270 | $`-1.696`$ | 3.51 | SAFE (JLQCD PASS) |
| **Cand A14: Orbifold + $`(1,2,2)_R + 2x(20',1,1)_R`$** | **44** | **`(-8.00, -3.17, -3.17)`** | **$`4.30 \times 10^{13}`$** | **$`1.10 \times 10^{16}`$** | **45.73** | **$`5.12 \times 10^{35}`$** | **$`2.21 \times 10^{36}`$** | **$`2.08 \times 10^{12}`$** | **$`-0.74`$** | **8.811** | **$`-2.801`$** | **3.51** | **UNCONDITIONAL JOINT PASS** |

Key structural findings from Candidate A:

1. **Immediate FRG restoration and seesaw window:** Replacing complex `(10bar, 1, 3)` (60 real scalars) with fundamental `(4bar, 1, 2)` (16 real scalars) drops $`N_S`$ from 68 down to `20 - 47` ($`< N_S^{div} = 50`$), restoring $`B_1(0) < 0`$ and smooth perturbative IR -> UV flows across every variant. Every doublet candidate unifies to $`< 1 \times 10^{-4}`$ below $`M_{\mathrm{Pl}}`$, clears `K_L -> mu e` by more than 7 orders of magnitude, and produces dim-5 Type-I seesaw masses $`M_R = v_R^2 / M_{\mathrm{GUT}} = 4.1 \times 10^{12} - 1.35 \times 10^{13}\,\mathrm{GeV}`$ ($`m_{\mathrm{nu}} \sim 0.05\,\mathrm{eV}`$ for $`y_{\mathrm{nu}} \sim 0.3 y_t`$).
2. **Sharp proton-decay wall for $`H_R`$ + $`45_H`$ alone:** Fundamental doublets with or without $`45_H`$ submultiplets $`(15, 1, 1)_R`$ and $`(1, 1, 3)_{R/C}`$ leave $`b_{2L} - b_{4C} = 6.50 - 7.33`$, compressing $`M_{\mathrm{GUT}}`$ to `1.20e15 - 1.93e15 GeV` ($`tau_p(cons) = 6.9 \times 10^{31} - 4.7 \times 10^{32}\,\mathrm{yr}`$, $`tau_p(JLQCD) = 3.0 \times 10^{32} - 2.0 \times 10^{33}\,\mathrm{yr}`$), below Super-K `2.4e34 yr`.
3. **FRG-safe proton-decay breakthrough via $`54_H`$ $`(20', 1, 1)_R`$:** The real symmetric $`\mathrm{SU}(4)_C`$ representation $`(20', 1, 1)_R`$ from $`54_H`$ has high Dynkin-index-per-scalar efficiency ($`T(20') = 8`$ for 20 real scalars vs $`T(15) = 4`$ for 15). Adding $`(20', 1, 1)_R + (6, 1, 1)_R`$ to a single right-handed doublet (`Cand A12`, $`N_S = 46 < 50`$) lifts $`M_{\mathrm{GUT}}`$ to `3.83e15 GeV` ($`tau_p(JLQCD) = 3.19 \times 10^{34}\,\mathrm{yr} > 2.4 \times 10^{34}`$). Breaking `G_PS -> G_SM` via IR orbifold parity while retaining $`(1, 2, 2)_R + 2x(20', 1, 1)_R`$ (`Cand A14`, $`N_S = 44 < 50`$) achieves unconditional joint closure ($`M_{\mathrm{GUT}} = 1.10 \times 10^{16}\,\mathrm{GeV}`$, $`alpha_{\mathrm{GUT}}^{-1} = 45.73`$, $`tau_p(cons) = 5.12 \times 10^{35}\,\mathrm{yr}`$, $`tau_p(JLQCD) = 2.21 \times 10^{36}\,\mathrm{yr}`$, $`B_1(0) = -0.74`$, $`g_* = 8.811`$, $`theta_1 = 3.51`$).
4. **Honest discrete-depth tension:** While the FRG-violating baseline unified right near the discrete $`Delta D = 16`$ scale ($`1.33 \times 10^{11}`$ vs `1.87e11 GeV`, giving locked $`alpha_s(M_Z) = 0.1167`$, `-1.4 sigma`), every FRG-safe Candidate A requires a higher intermediate scale $`M_{\mathrm{PS}} = 2.3 \times 10^{13} - 4.3 \times 10^{13}\,\mathrm{GeV}`$ (corresponding to `Delta D ~ 10 - 11` rather than $`Delta D = 16`$). Locking `Cand A14` rigidly to $`Delta D = 5, 16`$ shifts predicted $`alpha_s(M_Z)`$ to 0.1222 (`+4.7 sigma`).

### 1.3 Candidate B: Pure 5D $`S^1/(Z_2 x Z_2')`$ Orbifold Breaking ($`N_S = 4`$ or 10)

Testing exact warped $`AdS_5`$ logarithmic KK differential running ($`Delta b_i^{gauge, 5D} = -(23/6) C_2(H_{\mathrm{UV}, i})`$) with zero heavy 4D breaking scalars across all 9 variants ($`Delta D = 5, 16`$, $`N_S = 4, 10`$, with and without $`Z/24`$ bulk fermion localization splits, direct $`G_{\mathrm{SM}}`$, L-R symmetric $`G_{\mathrm{PS}}`$, and asymmetric $`G_{421}`$) establishes a sharp negative obstruction:

| Candidate | $`N_S`$ | `Delta D` | $`b_i^{\mathrm{KK}}`$ | Free $`M_{\mathrm{PS}}`$ [GeV] | Free $`M_{\mathrm{GUT}}`$ [GeV] | Locked UV Miss | $`tau_p`$ (cons) [yr] | Verdict |
|---|---:|---:|---|---:|---:|---:|---:|---|
| B1a: Direct $`G_{\mathrm{SM}}`$ (UV Higgs) | 4 | 5 | `(4.10, -3.50, -7.50)` | $`4.57 \times 10^{15}`$ | $`5.63 \times 10^{17}`$ | 14.74 | $`1.45 \times 10^{34}`$ | WALL |
| B1b: Direct $`G_{\mathrm{SM}}`$ (2HDM) | 10 | 5 | `(4.20, -3.33, -7.50)` | $`4.57 \times 10^{15}`$ | $`5.63 \times 10^{17}`$ | 15.33 | $`1.41 \times 10^{34}`$ | WALL |
| B1c: Direct $`G_{\mathrm{SM}}`$ | 4 | 16 | `(4.10, -3.50, -7.50)` | $`1.15 \times 10^{11}`$ | $`5.63 \times 10^{17}`$ | 15.45 | $`6.01 \times 10^{15}`$ | WALL |
| B4a: Direct $`G_{\mathrm{SM}}`$ + $`Z/24`$ split | 4 | 5 | `(3.30, -4.83, -8.50)` | $`4.57 \times 10^{15}`$ | $`5.63 \times 10^{17}`$ | 14.89 | $`1.50 \times 10^{34}`$ | WALL |
| B4b: Direct $`G_{\mathrm{SM}}`$ + $`Z/24`$ split | 4 | 16 | `(3.30, -4.83, -8.50)` | $`1.15 \times 10^{11}`$ | $`5.63 \times 10^{17}`$ | 15.94 | $`6.72 \times 10^{15}`$ | WALL |
| B2a: Pure 5D L-R $`G_{\mathrm{PS}}`$ | 4 | 16 | `(-11.33, -3.50, -3.50)` | $`4.30 \times 10^{13}`$ | $`1.05 \times 10^{15}`$ | 12.74 | $`4.02 \times 10^{31}`$ | WALL |
| B2b: Pure 5D L-R $`G_{\mathrm{PS}}`$ (2HDM) | 10 | 16 | `(-11.33, -3.33, -3.33)` | $`4.31 \times 10^{13}`$ | $`5.56 \times 10^{14}`$ | 12.75 | $`3.06 \times 10^{30}`$ | WALL |
| B3a: Pure 5D asym $`G_{421}`$ | 4 | 16 | `(-11.33, -3.50, +4.17)` | $`4.64 \times 10^{12}`$ | $`3.33 \times 10^{14}`$ | 6.23 | $`4.02 \times 10^{29}`$ | WALL |
| B3b: Pure 5D asym $`G_{421}`$ (2HDM) | 10 | 16 | `(-11.33, -3.33, +4.33)` | $`7.14 \times 10^{12}`$ | $`2.25 \times 10^{14}`$ | 7.10 | $`8.05 \times 10^{28}`$ | WALL |

Pure 5D orbifold breaking without $`\mathrm{SU}(4)_C`$-slowing scalars cannot simultaneously match $`alpha_s(M_Z) = 0.1180 +- 0.0009`$ and survive Super-K proton decay.

---

## 2. Throat 2 $`\mathrm{SO}(5)/\mathrm{SO}(4)`$ Gauge-Higgs Unification ($`A_5`$ Higgs, $`N_S = 0`$)

### 2.1 Special-Function Verification and UV-Brane Unitarity Bound

All warped $`AdS_5`$ gauge and fermion form factors are evaluated from arbitrary-real-order modified Bessel functions and a 160-point composite Gauss-Legendre momentum grid (`32 + 64 + 64` nodes across `[1e-5, 14.0]`).

| Numerical Invariant | Verified Maximum Relative Error |
|---|---:|
| Modified Bessel Wronskian $`I_{\mathrm{nu}} K_{nu+1} + I_{nu+1} K_{\mathrm{nu}} = 1/x`$ | $`3.05 \times 10^{-15}`$ |
| Warped $`AdS_5`$ fermion transfer Wronskian $`F_{++} F_{--} - F_{+-} F_{-+}`$ | $`8.44 \times 10^{-14}`$ |
| 64-point Gauss-Legendre 4D Coleman-Weinberg analytic limit | $`9.37 \times 10^{-15}`$ |
| Exact $`\mathrm{SO}(5)`$ Goldstone shift symmetry ($`V_{\mathrm{top}} = 0`$ at $`M_1 = M_4`$) | $`< 1 \times 10^{-14}`$ |
| Gauge form factor zero-momentum limit $`Pi_1(0) = 1`$ | $`< 1 \times 10^{-8}`$ |
| IFT vs independent direct-bisection Barbieri-Giudice derivative on $`M_4`$ | $`< 1 \times 10^{-4}`$ |

Matching the 4D weak gauge coupling on the warped interval `k L` gives $`1 / g_2(M_{\mathrm{IR}})^2 = k L / g_*^2 + r_{\mathrm{UV}}`$ where $`g_* = g_5 sqrt(k)`$. Ghost-freedom ($`r_{\mathrm{UV}} \ge 0`$) imposes a strict perturbative lower bound on the bulk coupling:

- $`Delta D = 34`$ ($`k L = 32.7224`$): $`g_* \ge g_2(M_{\mathrm{IR}}) sqrt(k L) = 3.6155`$
- $`Delta D = 35`$ ($`k L = 33.6848`$): $`g_* \ge g_2(M_{\mathrm{IR}}) sqrt(k L) = 3.6683`$
- NDA strong-bulk ceiling ($`N_c = 3`$): $`g_* \le 4 pi / sqrt(3) = 7.2552`$

Values $`g_* in [1.0, 3.6)`$ require a negative-norm (ghost) UV brane kinetic term and are ruled out by unitarity.

### 2.2 Warped $`AdS_5`$ Decay Constant $`f = 2 M_{\mathrm{IR}} / (g_5 sqrt(k))`$ and Misalignment Sweep

Across the ghost-free window $`g_* in [g_{\mathrm{matched}}, 7.2552]`$, all three Throat 2 discrete anchors automatically pass LHC Higgs-coupling misalignment ($`xi = v^2 / f^2 < 0.08`$, $`f \ge 870\,\mathrm{GeV}`$) and oblique $`Delta S < 0.12`$:

| Throat Anchor ($`M_{\mathrm{IR}}`$) | $`g_*`$ | $`r_{\mathrm{UV}} \ge 0`$ | $`f`$ [GeV] | $`xi = v^2/f^2`$ | $`1/xi`$ | $`Delta S_{\mathrm{tot}}`$ | $`Delta T_{\mathrm{IR}-\log}`$ | LHC $`xi < 0.08`$ |
|---|---:|---|---:|---:|---:|---:|---:|---|
| $`Delta D = 34`$ ($`3.46\,\mathrm{TeV}`$) | 1.000 | false | 6918.9 | 0.00127 | 789.6 | 0.0242 | $`-0.0008`$ | true |
| $`Delta D = 34`$ ($`3.46\,\mathrm{TeV}`$) | 3.000 | false | 2306.3 | 0.01140 | 87.7 | 0.0264 | $`-0.0076`$ | true |
| $`Delta D = 34`$ ($`3.46\,\mathrm{TeV}`$) | **3.616** | **true** | **1913.7** | **0.01655** | **60.4** | **0.0276** | **$`-0.0111`$** | **true** |
| $`Delta D = 34`$ ($`3.46\,\mathrm{TeV}`$) | 4.000 | true | 1729.7 | 0.02026 | 49.4 | 0.0284 | $`-0.0135`$ | true |
| $`Delta D = 34`$ ($`3.46\,\mathrm{TeV}`$) | 5.500 | true | 1258.0 | 0.03831 | 26.1 | 0.0324 | $`-0.0256`$ | true |
| $`Delta D = 34`$ ($`3.46\,\mathrm{TeV}`$) | **7.255** | **true** | **953.7** | **0.06666** | **15.0** | **0.0387** | **$`-0.0445`$** | **true** |
| $`Delta D = 34`$ ($`5.59\,\mathrm{TeV}`$) | **3.616** | **true** | **3091.1** | **0.00634** | **157.6** | **0.0107** | **$`-0.0047`$** | **true** |
| $`Delta D = 34`$ ($`5.59\,\mathrm{TeV}`$) | 7.255 | true | 1540.4 | 0.02555 | 39.1 | 0.0155 | $`-0.0190`$ | true |
| $`Delta D = 35`$ ($`5.72\,\mathrm{TeV}`$) | **3.668** | **true** | **3118.8** | **0.00623** | **160.4** | **0.0103** | **$`-0.0047`$** | **true** |
| $`Delta D = 35`$ ($`5.72\,\mathrm{TeV}`$) | 4.000 | true | 2860.2 | 0.00741 | 134.9 | 0.0106 | $`-0.0055`$ | true |
| $`Delta D = 35`$ ($`5.72\,\mathrm{TeV}`$) | 5.500 | true | 2080.1 | 0.01401 | 71.4 | 0.0122 | $`-0.0105`$ | true |
| $`Delta D = 35`$ ($`5.72\,\mathrm{TeV}`$) | **7.255** | **true** | **1576.9** | **0.02438** | **41.0** | **0.0148** | **$`-0.0182`$** | **true** |

### 2.3 Exact Holographic $`MCHM_5`$ Coleman-Weinberg Vacuum and Barbieri-Giudice Fine-Tuning

Solving the exact non-expanded 1-loop holographic potential $`V(s) = V_{\mathrm{gauge}}(s) + V_{\mathrm{top}}(s)`$ ($`5_q + 5_u`$ top embedding) on the manifold $`V'(xi) = 0`$ reproduces exact $`v = 246.22\,\mathrm{GeV}`$, $`m_H = 125.25\,\mathrm{GeV}`$, and running $`m_t(M_{\mathrm{IR}})`$ across all 9 tested benchmarks. Exact Barbieri-Giudice tuning $`Delta_{\mathrm{BG}} = max_i |d \ln v^2 / d \ln x_i|`$ is evaluated via the implicit function theorem over $`\{c_q, c_u, M_1, M_4, g_*, M_{\mathrm{IR}}\}`$ and compared directly against elementary-Higgs tuning $`Delta_v = 2 (M_{\mathrm{IR}} / v)^2 = 395\text{–}1080`$:

| Benchmark | $`g_*`$ | $`f`$ [GeV] | $`c_u`$ | $`c_q`$ | $`M_1`$ | $`M_4`$ | $`m_{T'}`$ ($`X_{5/3}`$, $`T_1`$) [GeV] | `Delta S` | $`Delta T_{\mathrm{IR}}`$ | $`1/xi`$ | $`Delta_{\mathrm{BG}}`$ | $`Delta_v`$ (elem) | Ratio $`Delta_v / Delta_{\mathrm{BG}}`$ | LHC $`m_{T'} \ge 1.5\,\mathrm{TeV}`$ |
|---|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|---|
| $`D34_{K,\mathrm{MATCHED},\mathrm{Z24}}`$ ($`3.46\,\mathrm{TeV}`$) | 3.62 | 1914 | $`+0.25`$ | 0.467 | $`-1.570`$ | $`+1.607`$ | `3154` (3154, 3209) | 0.0276 | $`-0.0111`$ | 60.4 | 368.6 | 395 | `1.07x` | PASS |
| $`D34_{K,\mathrm{G40},\mathrm{Z24}}`$ ($`3.46\,\mathrm{TeV}`$) | 4.00 | 1730 | $`+0.25`$ | 0.487 | $`-2.019`$ | $`+2.081`$ | `2597` (2597, 2662) | 0.0284 | $`-0.0135`$ | 49.4 | 418.8 | 395 | `0.94x` | PASS |
| $`D34_{K,\mathrm{NDA},\mathrm{STRONG}}`$ ($`3.46\,\mathrm{TeV}`$) | 7.26 | 954 | $`+0.25`$ | 0.534 | $`-6.006`$ | $`+6.451`$ | **934** (934, 1001) | 0.0387 | $`-0.0445`$ | 15.0 | 367.3 | 395 | `1.07x` | **FAIL (LHC wall)** |
| $`D34_{\mathrm{SPECTRAL},\mathrm{MATCHED}}`$ ($`5.59\,\mathrm{TeV}`$) | 3.62 | 3091 | $`+0.25`$ | 0.471 | $`-1.612`$ | $`+1.653`$ | `4998` (4998, 5093) | 0.0107 | $`-0.0047`$ | 157.6 | 972.1 | 1030 | `1.06x` | PASS |
| $`D35_{\mathrm{MPL},\mathrm{MATCHED}}`$ ($`5.72\,\mathrm{TeV}`$) | 3.67 | 3119 | $`+0.25`$ | 0.474 | $`-1.675`$ | $`+1.720`$ | `4970` (4970, 5070) | 0.0103 | $`-0.0047`$ | 160.4 | 1040.6 | 1080 | `1.04x` | PASS |
| $`D35_{\mathrm{MPL},\mathrm{NDA},\mathrm{STRONG}}`$ ($`5.72\,\mathrm{TeV}`$) | 7.26 | 1577 | $`+0.25`$ | 0.535 | $`-6.146`$ | $`+6.617`$ | `1507` (1507, 1620) | 0.0148 | $`-0.0183`$ | 41.0 | 1014.0 | 1080 | `1.06x` | PASS (edge) |
| **$`D34_{K,\mathrm{MATCHED},\mathrm{COMP},\mathrm{TR}}`$ ($`3.46\,\mathrm{TeV}`$)** | **3.62** | **1914** | **$`-0.30`$** | **0.432** | **$`-0.559`$** | **$`+0.584`$** | **`2727`** (2727, 2759) | **0.0276** | **$`-0.0111`$** | **60.4** | **216.7** | **395** | **`1.82x`** | **PASS** |
| $`D34_{K,\mathrm{G55},\mathrm{COMP},\mathrm{TR}}`$ ($`3.46\,\mathrm{TeV}`$) | 5.50 | 1258 | $`-0.30`$ | 0.518 | $`-2.199`$ | $`+2.289`$ | **`1255`** (1255, 1298) | 0.0324 | $`-0.0256`$ | 26.1 | 533.9 | 395 | `0.74x` | **FAIL (LHC wall)** |
| $`D35_{\mathrm{MPL},\mathrm{MATCHED},\mathrm{COMP},\mathrm{TR}}`$ ($`5.72\,\mathrm{TeV}`$) | 3.67 | 3119 | $`-0.30`$ | 0.454 | $`-0.669`$ | $`+0.695`$ | `4279` (4279, 4336) | 0.0103 | $`-0.0047`$ | 160.4 | 755.3 | 1080 | `1.43x` | PASS |

Honest physical verdict on $`MCHM_5`$ fine-tuning:

1. **UV quadratic sensitivity eliminated:** Realizing the Higgs as $`A_5`$ removes all fundamental scalars ($`N_S = 0`$) and exponentially cuts off the 1-loop potential above $`M_{\mathrm{IR}}`$ ($`e^{-2 Q / M_{\mathrm{IR}}}`$), eliminating quadratic sensitivity to $`M_{\mathrm{Pl}}`$ completely.
2. **Exact $`MCHM_5`$ double-tuning wall exposed:** Because $`M_1^2 - M_4^2`$ controls `alpha_top` while $`M_1 - M_4`$ controls $`y_t`$ and `beta_top`, matching $`m_H = 125.25\,\mathrm{GeV}`$ with $`m_{T'} \ge 1.5\,\mathrm{TeV}`$ forces opposite-sign $`M_1 approx -M_4`$ cancellation (2.3% to 4.4%). At the fixed $`Z/24`$ localization $`c_u = +0.25`$, $`Delta_{\mathrm{BG}} = 368.6 - 1040.6`$ is practically indistinguishable (`1.04x - 1.07x`) from elementary-Higgs IR tuning $`Delta_v = 395 - 1080`$. Allowing a composite right-handed top ($`c_u = -0.30`$, small-$`|M|`$ branch) cuts $`Delta_{\mathrm{BG}}`$ to 216.7 at $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$ (`1.82x` milder than elementary, $`m_{T'} = 2.73\,\mathrm{TeV}`$) and 755.3 at $`M_{\mathrm{IR}} = 5.72\,\mathrm{TeV}`$ (`1.43x` milder, $`m_{T'} = 4.28\,\mathrm{TeV}`$).
3. **Strong-bulk LHC top-partner bound:** Attempting to lower $`1/xi`$ by pushing $`g_* = 5.50 - 7.255`$ at $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$ ($`f = 954 - 1258\,\mathrm{GeV}`$) drives the lightest custodial top partner $`X_{5/3}`$ down to `934 - 1255 GeV`, below the LHC $`1.5\,\mathrm{TeV}`$ limit. Lowering $`Delta_{\mathrm{BG}}`$ down to the irreducible `1/xi ~ 15 - 60` floor while preserving $`m_{T'} \ge 1.5\,\mathrm{TeV}`$ requires moving beyond minimal $`5_q + 5_u`$ to a symmetric 14-plet ($`MCHM_{14}`$) or neutral-naturalness top sector.
4. **Infrared `Delta T` logarithm:** The composite-Higgs IR log gives $`Delta T_{\mathrm{IR}-\log} = -0.0047`$ to $`-0.0445`$, which requires the standard modest positive custodial top-partner 1-loop $`Delta T_{top}`$ contribution to keep global `(S, T)` centered.

### 2.4 Exact $`N_S = 0`$ Type-II Litim 4D FRG Fixed Points Across All Regimes

With $`A_5`$ Gauge-Higgs Unification ($`N_S = 0`$, $`N_D = 24`$), every effective gauge regime from the Standard Model through $`\mathrm{Spin}(10)`$ sits deep inside the physical anti-screening window with smooth perturbative IR -> UV flows and $`g(k_{\mathrm{UV}}) < 0.009 g_*`$:

| Gauge Regime ($`N_S = 0, N_D = 24`$) | $`N_V`$ | $`B_1(0)`$ | Classification | $`g_*`$ | $`lambda_*`$ | $`theta_1`$ | $`theta_2`$ | $`g(k_{\mathrm{UV}})`$ | $`g(k_{\mathrm{UV}}) / g_*`$ | IR to UV |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---|
| Standard Model + $`3 nu_R`$ | 12 | $`-1.167`$ | `physical_uv_fixed_point` | 2.9534 | $`-4.6240`$ | 3.94 | 2.08 | $`2.12 \times 10^{-3}`$ | $`7.18 \times 10^{-4}`$ | true |
| $`\mathrm{SO}(5) x \mathrm{SU}(3) x U(1)_X`$ / $`G_{421}`$ | 19 | $`-2.653`$ | `physical_uv_fixed_point` | 0.9505 | $`-1.1727`$ | 3.82 | 1.96 | $`2.12 \times 10^{-3}`$ | $`2.23 \times 10^{-3}`$ | true |
| Pati-Salam $`G_{422}`$ | 21 | $`-3.077`$ | `physical_uv_fixed_point` | 0.7903 | $`-0.8999`$ | 3.79 | 1.94 | $`2.12 \times 10^{-3}`$ | $`2.68 \times 10^{-3}`$ | true |
| $`\mathrm{Spin}(10)`$ | 45 | $`-8.170`$ | `physical_uv_fixed_point` | 0.2436 | $`-0.0037`$ | 3.43 | 2.05 | $`2.10 \times 10^{-3}`$ | $`8.64 \times 10^{-3}`$ | true |

---

## 3. Verification and Reproducibility

Run the full deterministic verification suite from the repository root:

```bash
npx tsx --no-warnings=ExperimentalWarning test/experiment/frg-safe-patisalam-and-gauge-higgs-unification-lab.ts
```

Verified result: `PASSED: 32 | FAILED: 0` in ~2.4 s, and strict `tsc --noEmit` (`--strict --strictNullChecks --noUncheckedIndexedAccess --noImplicitAny --noUnusedLocals --noUnusedParameters`) returns zero errors across both TypeScript files.
