# Discrete Pati-Salam Unification and Holographic MCHM14 with Order-3 Wilson Lines

This note documents the exact deterministic audit of three follow-up mechanisms built on top of the two-throat $`\{3,3,3,4,3\}`$ warped honeycomb and $`T^6 / Z_{12}-I`$ heterotic orbifold program. All computations execute with zero random number generators, zero fitted fudge factors, exact 2-loop renormalization group integration, 64-point Gauss-Legendre holographic Coleman-Weinberg quadrature, and exact `BigInt` / `BigRational` lattice and anomaly arithmetic.

- **Implementation:** `code/physics/mchm14-little-hierarchy-delta-d10-patisalam-and-wilson-line-lab.ts`
- **Verification suite:** `test/experiment/mchm14-little-hierarchy-delta-d10-patisalam-and-wilson-line-lab.ts` ($`PASSED=17 | FAILED=0`$)
- **Type check:** `tsc --noEmit --strict` exits with 0 errors

---

## Summary of Breakthroughs and Honest Walls

| Track | Breakthrough / Closed Result | Honest Wall / Exact Obstruction |
| --- | --- | --- |
| **9E.1: Throat 1 Discrete Depth Locking** | FRG-safe `CAND_A14` ($`N_S = 44 < 50`$, $`B_1(0) = -0.743`$) locks directly onto exact discrete $`\{3,3,3,4,3\}`$ depths $`(Delta D_{\mathrm{GUT}} = 4, Delta D_{\mathrm{PS}} = 10)`$ on $`k = 0.231 M_{Pl,red}`$ ($`M_{\mathrm{GUT}} = 1.20 \times 10^{16}\,\mathrm{GeV}`$, $`M_{\mathrm{PS}} = 3.72 \times 10^{13}\,\mathrm{GeV}`$), predicting $`alpha_s(M_Z) = 0.1192`$ (`+1.29 sigma`), $`d2R = +0.39`$, PDG spread 0.34 (0.74%), $`tau_p(cons) = 7.29 \times 10^{35}\,\mathrm{yr}`$ (30x Super-K), $`tau_p(JLQCD) = 3.14 \times 10^{36}\,\mathrm{yr}`$, and dim-5 seesaw $`M_R = 1.42 \times 10^{12}\,\mathrm{GeV}`$. | $`CAND_{\mathrm{A12}}`$ ($`N_S = 46`$) locks best at $`(5, 10)`$ on $`k = 0.231 M_{Pl,red}`$ ($`alpha_s = 0.1200`$, `+2.23 sigma`, PDG spread 0.34), clearing JLQCD (`6.50e34 yr`) but sitting below the conservative Super-K bound ($`1.51 \times 10^{34}\,\mathrm{yr} < 2.4 \times 10^{34}\,\mathrm{yr}`$). On the $`M_{Pl,red}`$ UV anchor, two-throat matching pushes $`k / M_5 = 1.260 > 1`$. |
| **9E.1: Two-Throat 4D Planck Matching** | Exact matching $`M_{Pl,red}^2 = (M_5^3 / k)(2 - e^{-2 k L_1} - e^{-2 k L_2})`$ shifts $`M_5 / k`$ by $`2^{-1/3} = 0.793701`$ at fixed $`k / M_{Pl,red}`$ and shifts $`k_{\mathrm{UV}} / M_{Pl,red}`$ by $`2^{-1/2} = 0.707107`$ at fixed $`k / M_5`$. Both $`k = 0.231 M_{Pl,red}`$ ($`k / M_5 = 0.4743`$, $`\vert R_5\vert /Lambda_5^2 = 0.0548`$) and $`Lambda_{\mathrm{spec}} = 0.3731 M_{Pl,red}`$ ($`k / M_5 = 0.6530`$, $`\vert R_5\vert /Lambda_5^2 = 0.1039`$) stay deeply perturbative. | Strict 5D curvature ceiling $`k / M_5 \le 1`$ drops from $`k_{\mathrm{UV}} / M_{Pl,red} \le 1.0000`$ (1-throat) to 0.7071 (2-throat), and the 5D NDA Ricci ceiling $`\vert R_5\vert /Lambda_5^2 \le 1`$ drops from 2.8844 to 2.0396. |
| **9E.2: Throat 2 Holographic $`MCHM_{14}`$ ($`N_S = 0`$)** | Exact 5x5 $`\mathrm{SO}(5)`$ verification of $`14 = 1 + 4 + 9`$ (including `b_L -> 9` mixing and $`P_{\mathrm{LR}}(b_L)`$ protection) holds to $`\le 3.33 \times 10^{-16}`$ with $`0.00 \times 10^{+0}`$ Goldstone shift residual. All 16 benchmarks reproduce exact $`v = 246.22\,\mathrm{GeV}`$, $`m_H = 125.25\,\mathrm{GeV}`$, and running $`m_t(M_{\mathrm{IR}})`$, with IFT vs direct finite-difference bisection matching to $`8.16 \times 10^{-8}`$. On canonical $`3.46\,\mathrm{TeV}`$, $`MCHM_{14}`$ clears LHC $`m_{T'} \ge 1.5\,\mathrm{TeV}`$ across all 3 partner multiplets $`(1, 4, 9)`$ on all 7 strong-bulk ($`g_* \ge 5.0`$) benchmarks where $`MCHM_5`$ failed, cuts $`Z/24`$ ($`c_u = +0.25`$) tuning from 368.6 to 223.6 ($`Delta_{4D EFT}(eps_q) = 51.5 < 1/xi = 60.4`$), and on the two-throat shifted $`2.45\,\mathrm{TeV}`$ branch slashes strict 5D $`Delta_{\mathrm{BG}}`$ to 156.4 (`1.39x` below $`MCHM_5 = 216.7`$, all partners $`\ge 1.60\,\mathrm{TeV}`$). | At canonical $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$ ($`m_{\mathrm{rho}} = 8.32\,\mathrm{TeV}`$), $`MCHM_{14}`$ does NOT slash strict 5D microscopic $`Delta_{\mathrm{BG}}`$ to `1/xi ~ 30 - 80`. First, the 5D $`AdS_5`$ gauge loop enforces an exact embedding-independent floor $`Delta(g_*) \ge 58.5`$ (`161.9 - 177.8` at `5.59 - 5.72 TeV`). Second, the uncancelled $`O(y_L^2)`$ quartic overshoots $`m_H = 125.25\,\mathrm{GeV}`$ at $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$, forcing $`(M_1, M_4, M_9)`$ balance ($`Delta(M_4) \ge 206.7`$) and UV-side $`c_q = 0.457 - 0.501`$ where the 5D warp Jacobian $`\vert d \ln eps_q / d \ln c_q\vert = 4.34 - 8.29`$ amplifies 4D EFT tuning (`51.5 - 56.7`) into strict 5D $`Delta_{\mathrm{BG}} = 223.6 - 487.7`$. |
| **9E.3: $`T^6 / Z_{12}-I`$ Order-3 Wilson Lines** | Exact integer Smith Normal Form of $`I_6 - Theta`$ gives $`[1, 1, 1, 1, 1, 3]`$ on both $`F_4 x A_2`$ and $`E_6`$ lattices, proving torsion is strictly $`Z_3`$ (zero order-2 Wilson lines). Zero-Wilson-line regression reproduces earlier $`F_4 x A_2`$ results bit-for-bit. All 10 models across all 5 Kac order-3 $`E_6`$ subgroups plus direct $`G_{\mathrm{SM}}`$ pass exact modular invariance, CPT conjugacy across all 3 $`A_2`$ fixed points $`n_3 in \{0, 1, 2\}`$, $`\mathrm{Tr}(T_{\mathrm{SU}(N)}^3) = 0`$, and 4D Green-Schwarz universality in `BigRational`, cutting chiral exotics by 10.5% to 50.3%. `WL7` ($`\mathrm{SU}(6) x U(1)`$) preserves exact `3 x 15bar + 6 x 6` (3 chiral $`\mathrm{SU}(6)`$ families, `-42.3%` states), while `WL2` ($`\mathrm{SU}(3)^3`$) reassembles 1 complete anomaly-free trinification generation with `-49.9%` states. | By Kac's classification, a single order-3 $`W_3`$ can break unbroken $`E_6`$ only to $`\mathrm{SO}(10) x U(1)`$ (40 roots), $`\mathrm{SU}(6) x U(1)`$ (30), $`\mathrm{SO}(8) x U(1)^2`$ (24), $`\mathrm{SU}(5) x \mathrm{SU}(2) x U(1)`$ (22), or $`\mathrm{SU}(3)^3`$ (18). Reaching $`G_{\mathrm{SM}}`$ (8 roots) or Pati-Salam $`G_{422}`$ (16 roots) from canonical $`E_6`$-preserving $`V`$ is impossible without breaking $`E_6`$ in $`V`$ itself (verified in `WL9`) or in 5D/4D. Furthermore, $`W_3`$ projects out $`2/3`$ of each untwisted 27, splitting `3 x 27` in $`\mathrm{SO}(10)`$ (`1 x 16 + 0 x 10`) and $`\mathrm{SU}(5) x \mathrm{SU}(2)`$ (`2 x 10bar + 3 x 5 + 1 x 5bar + 6 x 2`). |

---

## Experiment 9E.1: Throat 1 Discrete Depth Locking and Two-Throat Planck-Mass Matching

### Free-Scale Cross-Check

Exact 2-loop gauge + running top/bottom/tau Yukawa RGEs with 6-to-5-to-4-to-3 quark threshold decoupling reproduce the free-scale FRG-safe Pati-Salam baselines identically:

- `CAND_A14` ($`(1,2,2)_R + 2 x (20',1,1)_R`$, $`N_S = 44 < 50`$, $`B_1(0) = -0.743`$): $`M_{\mathrm{PS}} = 4.297 \times 10^{13}\,\mathrm{GeV}`$, $`M_{\mathrm{GUT}} = 1.098 \times 10^{16}\,\mathrm{GeV}`$, $`alpha_{\mathrm{GUT}}^{-1} = 45.73`$, $`tau_p(cons) = 5.12 \times 10^{35}\,\mathrm{yr}`$.
- $`CAND_{\mathrm{A12}}`$ ($`1 x (4bar,1,2) + (1,2,2)_R + (20',1,1)_R + (6,1,1)_R`$, $`N_S = 46 < 50`$, $`B_1(0) = -0.637`$): $`M_{\mathrm{PS}} = 3.421 \times 10^{13}\,\mathrm{GeV}`$, $`M_{\mathrm{GUT}} = 3.829 \times 10^{15}\,\mathrm{GeV}`$, $`alpha_{\mathrm{GUT}}^{-1} = 45.21`$, $`tau_p(cons) = 7.39 \times 10^{33}\,\mathrm{yr}`$, $`tau_p(JLQCD) = 3.19 \times 10^{34}\,\mathrm{yr}`$.

### Discrete Depth Locking on $`\{3,3,3,4,3\}`$

Locking $`(M_{\mathrm{GUT}}, M_{\mathrm{PS}}) = M_{\mathrm{UV}} * phi^{-2 (Delta D_{\mathrm{GUT}}, Delta D_{\mathrm{PS}})}`$ across all 48 canonical points (`2 candidates x 3 UV anchors x {4, 5} x {9, 10, 11, 12}`) plus 32 two-throat $`2^{-1/2}`$-shifted points identifies a unique unconditional conservative joint-closure point and tight runner-up locks:

| Candidate | UV Anchor | $`(Delta D_{\mathrm{GUT}}, Delta D_{\mathrm{PS}})`$ | $`M_{\mathrm{GUT}}`$ (GeV) | $`M_{\mathrm{PS}}`$ (GeV) | Predicted $`alpha_s(M_Z)`$ (pull) | `d2R` | PDG spread (%) | $`tau_p`$ cons (yr) | $`tau_p`$ JLQCD (yr) | Dim-5 $`M_R`$ (GeV) | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `CAND_A14` ($`N_S=44`$) | $`k = 0.231 M_{Pl,red}`$ | $`(4, 10)`$ | $`1.20 \times 10^{16}`$ | $`3.72 \times 10^{13}`$ | `0.1192 (+1.29 sigma)` | $`+0.39`$ | `0.34 (0.74%)` | $`7.29 \times 10^{35}`$ | $`3.14 \times 10^{36}`$ | $`1.42 \times 10^{12}`$ | **JOINT PASS (Cons + JLQCD + FRG)** |
| `CAND_A14` ($`N_S=44`$) | $`Lambda_{\mathrm{spec}} / sqrt(2)`$ | $`(4, 10)`$ | $`1.37 \times 10^{16}`$ | $`4.25 \times 10^{13}`$ | `0.1204 (+2.67 sigma)` | $`+0.14`$ | `0.16 (0.36%)` | $`1.24 \times 10^{36}`$ | $`5.35 \times 10^{36}`$ | $`1.63 \times 10^{12}`$ | Ultra-tight PDG spread (0.36%), $`alpha_s`$ at `+2.67 sigma` |
| `CAND_A14` ($`N_S=44`$) | `k / sqrt(2)` | $`(4, 10)`$ | $`8.47 \times 10^{15}`$ | $`2.63 \times 10^{13}`$ | `0.1160 (-2.17 sigma)` | $`+1.06`$ | `1.29 (2.80%)` | $`1.82 \times 10^{35}`$ | $`7.86 \times 10^{35}`$ | $`9.97 \times 10^{11}`$ | Super-K safe, `2.17 sigma` pull |
| `CAND_A14` ($`N_S=44`$) | `Lambda_spec` | $`(5, 10)`$ | $`7.39 \times 10^{15}`$ | $`6.01 \times 10^{13}`$ | `0.1134 (-5.07 sigma)` | $`-1.00`$ | `0.78 (1.74%)` | $`1.02 \times 10^{35}`$ | $`4.41 \times 10^{35}`$ | $`6.11 \times 10^{12}`$ | Super-K safe, $`alpha_s`$ tension |
| $`CAND_{\mathrm{A12}}`$ ($`N_S=46`$) | $`k = 0.231 M_{Pl,red}`$ | $`(5, 10)`$ | $`4.57 \times 10^{15}`$ | $`3.72 \times 10^{13}`$ | `0.1200 (+2.23 sigma)` | $`-0.11`$ | `0.34 (0.76%)` | $`1.51 \times 10^{34}`$ | $`6.50 \times 10^{34}`$ | $`3.73 \times 10^{12}`$ | JLQCD safe, conservative Super-K wall |
| $`CAND_{\mathrm{A12}}`$ ($`N_S=46`$) | $`Lambda_{\mathrm{spec}} / sqrt(2)`$ | $`(5, 10)`$ | $`5.22 \times 10^{15}`$ | $`4.25 \times 10^{13}`$ | `0.1213 (+3.62 sigma)` | $`-0.37`$ | `0.74 (1.63%)` | $`2.57 \times 10^{34}`$ | $`1.11 \times 10^{35}`$ | $`4.28 \times 10^{12}`$ | Super-K safe, $`alpha_s`$ tension |

At the unconditional canonical lock `CAND_A14` on $`k = 0.231 M_{Pl,red}`$ at $`(4, 10)`$, $`alpha_s(M_Z) = 0.1192`$ sits within `1.29 sigma` of PDG `0.1180 +- 0.0009`, the three Pati-Salam couplings meet at $`M_{\mathrm{GUT}} = 1.20 \times 10^{16}\,\mathrm{GeV}`$ to within 0.74% at PDG inputs (requiring zero large GUT thresholds), conservative proton lifetime `7.29e35 yr` sits 30x above Super-K (`2.4e34 yr`), $`B_1(0) = -0.743`$ stays strictly inside the FRG anti-screening window ($`N_S = 44 < 50`$), and dim-5 seesaw right-handed neutrino masses sit at $`M_R = v_R^2 / M_{\mathrm{GUT}} = 1.42 \times 10^{12}\,\mathrm{GeV}`$.

### Exact Two-Throat 4D Planck-Mass Matching

Integrating the 5D Einstein-Hilbert action across two joined $`AdS_5`$ throats sharing a common UV brane gives

```
M_{Pl,red}^2 = (M_5^3 / k) * [ (1 - e^{-2 k L_1}) + (1 - e^{-2 k L_2}) ] = (M_5^3 / k) * V_{1+2}.
```

Because `V_{1+2} -> 2` exponentially fast ($`V_{1+2} = 1.999547`$ at $`Delta D_1 = 4`$, and 2.000000 at $`Delta D_1 = 10`$ to 8 digits), the exact asymptotic normalization shifts are:

- At fixed $`k / M_{Pl,red}`$: $`(M_5 / k)_2 / (M_5 / k)_1 = 2^{-1/3} = 0.793701`$.
- At fixed bulk curvature ratio $`k / M_5`$: $`(k / M_{Pl,red})_2 / (k / M_{Pl,red})_1 = 2^{-1/2} = 0.707107`$.
- 5D NDA strong-coupling cutoff $`Lambda_5 = (24 pi^3)^{1/3} M_5 = 9.0616 M_5`$: strict curvature ceiling $`k / M_5 \le 1`$ drops $`k_{\mathrm{UV}} / M_{Pl,red}`$ from 1.0000 to 0.7071, and Ricci ceiling $`|R_5| / Lambda_5^2 = 20 (k / Lambda_5)^2 \le 1`$ drops from 2.8844 to 2.0396.

| UV Anchor | $`V_{1+2}`$ | $`(M_5/k)_1`$ | $`(M_5/k)_2`$ | $`(k/M_5)_2`$ | $`Lambda_5 / k`$ (2T) | $`\vert R_5\vert / Lambda_5^2`$ (2T) | Shifted $`k / M_{Pl,red}`$ | Shifted $`Delta D = 34`$ $`M_{\mathrm{IR}}`$ (GeV) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`k = 0.231 M_{Pl,red}`$ ($`Delta D_1=10`$) | 2.000000 | 2.6562 | 2.1082 | 0.4743 | 19.10 | 0.05480 | 0.16334 | `2446.2` |
| $`k = 0.231 M_{Pl,red}`$ ($`Delta D_1=4`$) | 1.999547 | 2.6566 | 2.1084 | 0.4743 | 19.11 | 0.05479 | 0.16332 | `2445.9` |
| $`Lambda_{\mathrm{spec}} = 0.3731 M_{Pl,red}`$ | 2.000000 | 1.9294 | 1.5314 | 0.6530 | 13.88 | 0.10385 | 0.26384 | `3951.3` |
| $`M_{Pl,red}`$ ($`Delta D_2=35`$) | 2.000000 | 1.0000 | 0.7937 | 1.2599 | 7.19 | 0.38661 | 0.70711 | `10589.7` |

Both physical UV anchors ($`k = 0.231 M_{Pl,red}`$ and $`Lambda_{\mathrm{spec}} = 0.3731 M_{Pl,red}`$) stay strictly below $`k / M_5 = 1`$ and deeply inside the perturbative 5D gravity regime ($`|R_5| / Lambda_5^2 \le 0.104`$). Only the naive $`k = M_{Pl,red}`$ anchor crosses $`k / M_5 = 1`$ (1.260). Crucially, holding $`k / M_5`$ fixed shifts Throat 2's $`Delta D = 34`$ scale from $`3459.4\,\mathrm{GeV}`$ down to $`2446.2\,\mathrm{GeV}`$, which directly unlocks Experiment 9E.2's lowest-tuning branch below.

---

## Experiment 9E.2: Throat 2 Symmetric 14-plet $`MCHM_{14}`$ ($`N_S = 0`$) vs $`MCHM_5`$

### Exact $`\mathrm{SO}(5)`$ $`14 = 1 + 4 + 9`$ Invariants and Goldstone Shift Symmetry

Direct 5x5 complex symmetric traceless matrix conjugation $`U(h) M U(h)^T`$ across 5 generic angles verifies every $`\mathrm{SO}(4)`$ projection weight and Yukawa overlap to machine precision:

- $`w_{t_L}^{(1)} = (5/4) s (1 - s)`$, $`w_{t_L}^{(4)} = 1 - (5/2) s + 2 s^2`$, $`w_{t_L}^{(9)} = (5/4) s - (3/4) s^2`$ (max error $`2.22 \times 10^{-16}`$).
- $`w_{b_L}^{(1)} = 0`$, $`w_{b_L}^{(4)} = 1 - s`$, $`w_{b_L}^{(9)} = s`$ (max error $`1.11 \times 10^{-16}`$), with exact custodial $`P_{\mathrm{LR}}`$ eigenvalue $`-1`$ preserved identically on rotated $`b_L`$ ($`delta g_{b_L} = 0`$ at tree level).
- $`w_{t_R}^{(1)} = (1 - (5/4) s)^2`$, $`w_{t_R}^{(4)} = (5/2) s (1 - s)`$, $`w_{t_R}^{(9)} = (15/16) s^2`$ (max error $`3.33 \times 10^{-16}`$).
- Yukawa overlaps sum to zero to $`1.11 \times 10^{-16}`$, and holographic form factors restore exact $`\mathrm{SO}(5)`$ Goldstone shift symmetry with residual $`0.00 \times 10^{+0}`$ ($`< 1 \times 10^{-14}`$).

### Full Holographic Benchmark Table ($`v = 246.22\,\mathrm{GeV}`$, $`m_H = 125.25\,\mathrm{GeV}`$, $`N_S = 0`$)

Every benchmark below matches $`v = 246.22\,\mathrm{GeV}`$, $`m_H = 125.25\,\mathrm{GeV}`$, and running $`m_t(M_{\mathrm{IR}})`$ simultaneously via exact 64-point Gauss-Legendre integration of the non-expanded Euclidean Coleman-Weinberg potential, with Barbieri-Giudice fine-tuning $`Delta_{\mathrm{BG}}`$ cross-checked between the implicit-function theorem and independent direct finite-difference bisection to maximum relative error $`8.16 \times 10^{-8}`$ ($`< 1 \times 10^{-4}`$).

| Benchmark | $`M_{\mathrm{IR}}`$ (TeV) | $`g_*`$ | $`f`$ (GeV) | $`c_u`$ | $`c_q`$ | $`T_1 / X_{5/3} / T_9`$ (GeV) | `Delta S` | $`Delta T_{\mathrm{IR}}`$ | `1 / xi` | $`Delta_{\mathrm{BG}}`$ (5D) | $`Delta_{\mathrm{4D}}(eps_q)`$ | $`Delta(g_*)`$ | Dominant | Viable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`COMP_{\mathrm{TR},\mathrm{D34},K,\mathrm{MATCHED}}`$ | 3.46 | 3.62 | `1914` | 0.00 | 0.076 | `6178 / 2438 / 2457` | 0.0276 | $`-0.0111`$ | 60.4 | 450.9 | 42.2 | 63.5 | $`M_4`$ | Yes |
| $`COMP_{\mathrm{TR},\mathrm{D34},K,\mathrm{G55}}`$ | 3.46 | 5.50 | `1258` | 0.00 | 0.490 | `11212 / 15575 / 15028` | 0.0324 | $`-0.0256`$ | 26.1 | 395.7 | 55.0 | 60.7 | $`c_q`$ | Yes |
| $`COMP_{\mathrm{TR},\mathrm{D34},K,\mathrm{NDA}}`$ | 3.46 | 7.26 | 954 | 0.00 | 0.501 | `9786 / 17755 / 17373` | 0.0387 | $`-0.0445`$ | 15.0 | 469.3 | 56.6 | 58.5 | $`c_q`$ | Yes |
| $`COMP_{\mathrm{TR},\mathrm{D34},\mathrm{SPEC},\mathrm{NDA}}`$ | 5.59 | 7.26 | `1540` | 0.00 | 0.478 | `14199 / 4564 / 4956` | 0.0155 | $`-0.0191`$ | 39.1 | `1309.2` | 156.1 | 161.9 | $`M_4`$ | Yes |
| $`COMP_{\mathrm{TR},\mathrm{D35},\mathrm{MPL},\mathrm{NDA}}`$ | 5.72 | 7.26 | `1577` | 0.00 | 0.477 | `14531 / 4672 / 5075` | 0.0148 | $`-0.0183`$ | 41.0 | `1371.3` | 163.8 | 169.9 | $`M_4`$ | Yes |
| $`14P1_{\mathrm{D34},K,\mathrm{MATCHED},\mathrm{Z24}}`$ | 3.46 | 3.62 | `1914` | $`+0.25`$ | 0.457 | `1519 / 1666 / 1525` | 0.0276 | $`-0.0111`$ | 60.4 | **223.6** | 51.5 | 63.5 | $`c_q`$ | Yes |
| $`14P1_{\mathrm{D34},K,\mathrm{G55},\mathrm{Z24}}`$ | 3.46 | 5.50 | `1258` | $`+0.25`$ | 0.490 | `2705 / 2328 / 2013` | 0.0324 | $`-0.0256`$ | 26.1 | 401.8 | 56.4 | 60.7 | $`c_q`$ | Yes |
| $`14P1_{\mathrm{D34},K,\mathrm{NDA},\mathrm{Z24}}`$ | 3.46 | 7.26 | 954 | $`+0.25`$ | 0.495 | `3609 / 3185 / 2929` | 0.0387 | $`-0.0445`$ | 15.0 | 487.7 | 56.7 | 58.5 | $`M_4`$ | Yes |
| $`14P1_{\mathrm{D34},K,\mathrm{MATCHED},\mathrm{COMP}}`$ | 3.46 | 3.62 | `1914` | $`-0.30`$ | 0.451 | `1547 / 1581 / 1518` | 0.0276 | $`-0.0111`$ | 60.4 | 344.7 | 52.5 | 63.5 | $`M_4`$ | Yes |
| $`14P1_{\mathrm{D35},\mathrm{MPL},\mathrm{MATCHED},\mathrm{COMP}}`$ | 5.72 | 3.67 | `3119` | $`-0.30`$ | 0.457 | `2512 / 2544 / 2409` | 0.0103 | $`-0.0047`$ | 160.4 | 875.4 | 146.2 | 177.8 | $`M_4`$ | Yes |
| $`14P14_{\mathrm{D34},K,\mathrm{MATCHED},\mathrm{Z24}}`$ | 3.46 | 3.62 | `1914` | $`+0.25`$ | 0.385 | `5436 / 5985 / 5227` | 0.0276 | $`-0.0111`$ | 60.4 | 511.6 | 305.9 | 63.5 | $`c_q`$ | Yes |
| $`14P14_{\mathrm{D34},K,\mathrm{MATCHED},\mathrm{COMP}}`$ | 3.46 | 3.62 | `1914` | $`-0.30`$ | 0.432 | `3010 / 3076 / 2903` | 0.0276 | $`-0.0111`$ | 60.4 | 466.0 | 154.2 | 63.5 | $`c_q`$ | Yes |
| $`14P14_{\mathrm{D34},K,\mathrm{NDA},\mathrm{COMP}}`$ | 3.46 | 7.26 | 954 | $`-0.30`$ | $`-0.329`$ | `2543 / 2862 / 2605` | 0.0387 | $`-0.0445`$ | 15.0 | 415.2 | `2091.8` | 58.5 | $`c_q`$ | Yes |
| $`14P1_{\mathrm{D34},\mathrm{2T},\mathrm{MATCHED},\mathrm{Z24}}`$ | 2.45 | 3.62 | `1353` | $`+0.25`$ | 0.450 | `1655 / 1677 / 1599` | 0.0545 | $`-0.0202`$ | 30.2 | **156.4** | 26.5 | 30.3 | $`M_4`$ | Yes |
| $`14P1_{\mathrm{D34},\mathrm{2T},\mathrm{G55},\mathrm{Z24}}`$ | 2.45 | 5.50 | 890 | $`+0.25`$ | 0.484 | `2065 / 1815 / 1625` | 0.0634 | $`-0.0468`$ | 13.1 | **177.7** | 27.1 | 28.2 | $`c_q`$ | Yes |
| $`14P1_{\mathrm{D34},\mathrm{2T},\mathrm{MATCHED},\mathrm{COMP}}`$ | 2.45 | 3.62 | `1353` | $`-0.30`$ | $`-0.117`$ | `2064 / 2058 / 2045` | 0.0545 | $`-0.0202`$ | 30.2 | 237.0 | 6.4 | 30.3 | $`M_4`$ | Yes |

### Scientific Verdict on $`MCHM_{14}`$ vs $`MCHM_5`$

1. **Where $`MCHM_{14}`$ genuinely wins:**
   - **Strong-bulk LHC clearance:** Whereas $`MCHM_5`$ failed LHC $`m_{T'} \ge 1.5\,\mathrm{TeV}`$ at strong bulk coupling $`g_* = 5.50 - 7.255`$ on $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$ ($`m_{T'} = 934 - 1255\,\mathrm{GeV}`$), $`MCHM_{14}`$ clears $`m_{T'} \ge 1.5\,\mathrm{TeV}`$ across all three partner multiplets $`(1, 4, 9)`$ on all 7 canonical strong-bulk benchmarks ($`m_{T'} = 2.01 - 17.8\,\mathrm{TeV}`$, $`xi < 0.08`$, $`Delta S < 0.04`$).
   - **Fixed $`Z/24`$ localization improvement:** At the exact $`Z/24`$ localization $`c_u = +0.25`$ on canonical $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$, $`MCHM_{14}`$ ($`14_q + 1_u`$) lowers strict 5D $`Delta_{\mathrm{BG}}`$ from 368.6 ($`MCHM_5`$ at $`c_u = +0.25`$) and 395 (elementary Higgs) down to 223.6 (`1.65x` better than $`MCHM_5`$ at $`c_u = +0.25`$, `1.77x` better than elementary Higgs), with all three partner multiplets at `1.52 - 1.67 TeV`.
   - **Two-throat $`M_{\mathrm{IR}} = 2.45\,\mathrm{TeV}`$ synergy:** Feeding Experiment 9E.1's exact $`2^{-1/2}`$ two-throat Planck-matching shift ($`M_{\mathrm{IR}} = 2.45\,\mathrm{TeV}`$ at $`Delta D = 34`$) into $`MCHM_{14}`$ ($`14_q + 1_u`$, $`Z/24`$ $`c_u = +0.25`$) drops the gauge floor to `28.2 - 30.3` and cuts strict 5D $`Delta_{\mathrm{BG}}`$ to **156.4** (`1.39x` below $`MCHM_5 = 216.7`$, `2.36x` below $`MCHM_5`$ at $`c_u = +0.25`$, with partners `1.60 - 1.68 TeV`, $`xi = 0.0331`$, $`Delta S = 0.0545`$).
2. **Exact honest 5D warped-throat wall at canonical $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$:**
   - $`MCHM_{14}`$ does **not** collapse strict 5D microscopic $`Delta_{\mathrm{BG}}`$ down to `1/xi ~ 30 - 80` at canonical $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$ ($`m_{\mathrm{rho}} = 8.32\,\mathrm{TeV}`$). Two exact mechanisms prevent this.
   - First, the 5D $`AdS_5`$ gauge loop gives $`alpha_{\mathrm{gauge}} / (2 beta_{\mathrm{req}} xi) = 30.25`$ independent of $`g_*`$, enforcing an irreducible top-embedding-independent lower bound $`Delta(g_*) \ge 58.5`$ at $`3.46\,\mathrm{TeV}`$ (`161.9 - 177.8` at `5.59 - 5.72 TeV`).
   - Second, because `beta_top` enters at leading $`O(y_L^2)`$ in $`MCHM_{14}`$, the uncancelled $`O(y_L^2)`$ quartic at $`M_{\mathrm{IR}} = 3.46\,\mathrm{TeV}`$ overshoots $`m_H = 125.25\,\mathrm{GeV}`$ (reaching `181 - 282 GeV` at $`M_4 = M_9 = 0`$ even at $`m_t = 50 - 90\,\mathrm{GeV}`$). Holding $`m_H = 125.25\,\mathrm{GeV}`$ at $`m_t = 140.31\,\mathrm{GeV}`$ requires partial $`(M_1, M_4, M_9)`$ balance ($`Delta(M_4) \ge 206.7`$) together with UV-side $`c_q = 0.457 - 0.501`$, where the 5D warp Jacobian $`|d \ln eps_q / d \ln c_q| = 4.34 - 8.29`$ amplifies 4D EFT tuning ($`Delta_{4D EFT}(eps_q) = 51.5 - 56.7`$, already near $`1/xi = 60.4`$) into strict 5D $`Delta_{\mathrm{BG}} = 223.6 - 487.7`$.

---

## Experiment 9E.3: Order-3 Discrete Wilson-Line Breaking on $`T^6 / Z_{12}-I`$ ($`F_4 x A_2`$)

### Exact Lattice Torsion and Kac Classification Theorems

1. **Exact $`\mathrm{GL}(6, Z)`$ Smith Normal Form:** Computing $`SNF(I_6 - Theta)`$ in exact `BigInt` arithmetic yields diagonal $`[1, 1, 1, 1, 1, 3]`$ on both the $`F_4 x A_2`$ lattice and the $`E_6`$ root lattice. Therefore the discrete Wilson-line torsion group $`Lambda / (I_6 - Theta) Lambda`$ is strictly $`Z_3`$: $`T^6 / Z_{12}-I`$ admits one independent order-3 Wilson line $`W_3`$ along the $`A_2`$ plane ($`v_2 = 4/12 = 1/3`$) and **zero** order-2 Wilson lines.
2. **Exact Kac Classification on all 72 $`E_6`$ roots:** Exhaustive verification against the 72 $`E_6`$ roots confirms that any single order-3 inner automorphism $`W_3`$ ($`3 W_3 in E_8`$) breaks unbroken $`E_6`$ exclusively to one of five proper rank-6 subgroups:
   - $`\mathrm{SO}(10) x U(1)`$ (40 roots), witness $`3 W_3 = (1, 1, 1, 1, 1, -1, 0, 0)`$
   - $`\mathrm{SU}(6) x U(1)`$ (30 roots), witness $`3 W_3 = (1, 1, 1, 1, 1, 1, 1, 1)`$
   - $`\mathrm{SO}(8) x U(1)^2`$ (24 roots), witness $`3 W_3 = (1, 1, 1, 1, 0, 0, 0, 0)`$
   - $`\mathrm{SU}(5) x \mathrm{SU}(2) x U(1)`$ (22 roots), witness $`3 W_3 = (1, 1, 1, 1, 0, 1, 1, 0)`$
   - $`\mathrm{SU}(3) x \mathrm{SU}(3) x \mathrm{SU}(3)`$ (18 roots), witness $`3 W_3 = (2, 1, 1, 0, 0, 0, 0, 0)`$
   - Consequently, breaking unbroken $`E_6`$ directly to $`G_{\mathrm{SM}}`$ (8 roots) or Pati-Salam $`G_{422}`$ (16 roots) via a single order-3 Wilson line on canonical $`E_6`$-preserving $`V = (0^5, 1/12, 4/12, 19/12)`$ is group-theoretically impossible.

### Exact `BigInt` / `BigRational` Wilson-Line Catalog on $`F_4 x A_2`$

Zero-Wilson-line regression reproduces the prior $`F_4 x A_2`$ spectra identically (standard embedding `29 x 27 + 5 x 27bar`, `1101` left chiral states, and Model B baseline `3 x 27 + 0 x 27bar`, 497 states with 416 singlets). Every model below passes exact modular invariance ($`12(V^2 + V'^2 - v^2) in 2Z`$, $`3(W^2 + W'^2) in 2Z`$, `3(V.W + V'.W') in 2Z`), exact CPT conjugacy across all 3 $`A_2`$ fixed points $`n_3 in \{0, 1, 2\}`$, exact integer multiplicities, exact vanishing pure non-Abelian cubic anomalies $`\mathrm{Tr}(T_{\mathrm{SU}(N)}^3) = 0`$, and exact `BigRational` 4D Green-Schwarz universality:

| Model ID | Observable Gauge | Hidden Gauge + $`U(1)`$s | $`C_{\mathrm{GS}}`$ | Total States (U / T) | Reduction vs $`W_3=0`$ | Observable Non-Singlet Matter |
| --- | --- | --- | --- | --- | --- | --- |
| $`BASELINE_{\mathrm{MODEL},B,\mathrm{W0}}`$ | $`E_6`$ | $`\mathrm{SU}(6)' x \mathrm{SU}(2)' x U(1)^4`$ | anomaly-free | 497 (135 / 362) | 0.0% | `3x(27)[U:3]` |
| $`WL1_{\mathrm{TRINIFICATION},\mathrm{PURE},\mathrm{E6},B}`$ | $`\mathrm{SU}(3)^3`$ | $`\mathrm{SU}(6)' x \mathrm{SU}(2)' x U(1)^4`$ | $`15/2`$ | 427 (81 / 346) | 14.1% | `3x(1,3,3)[U:3]` + twisted triplets |
| $`WL2_{\mathrm{TRINIFICATION},\mathrm{A2},\mathrm{SPLIT},B}`$ | $`\mathrm{SU}(3)^3`$ | $`\mathrm{SU}(4)' x U(1)^7`$ | $`183/8`$ | 249 (45 / 204) | **49.9%** | `1x(3bar,1,3bar) + 1x(3,3bar,1) + 1x(1,3,3)` (1 full gen) + vector-like twisted triplets |
| $`WL3_{\mathrm{TRINIFICATION},\mathrm{PURE},\mathrm{E6},C}`$ | $`\mathrm{SU}(3)^3`$ | $`\mathrm{SU}(5)' x \mathrm{SU}(3)' x U(1)^4`$ | $`15/2`$ | 445 (90 / 355) | 10.5% | `3x(1,3,3)[U:3]` + twisted triplets |
| $`WL4_{\mathrm{SO10},\mathrm{U1},\mathrm{SPIN10},B}`$ | $`\mathrm{SO}(10)`$ | $`\mathrm{SU}(3)' x \mathrm{SU}(2)' x U(1)^8`$ | 36 | 293 (37 / 256) | 41.0% | `1x(16)[U:1]` + 0 10-plets (exact color-triplet projection) |
| $`WL5_{\mathrm{SO10},\mathrm{U1},\mathrm{ROTATED},B}`$ | $`\mathrm{SO}(10)`$ | $`\mathrm{SU}(4)' x \mathrm{SU}(2)' x U(1)^7`$ | 36 | 299 (35 / 264) | 39.8% | `1x(16)[U:1]` + 0 10-plets |
| $`WL6_{\mathrm{SU5},\mathrm{SU2},\mathrm{U1},B}`$ | $`\mathrm{SU}(5) x \mathrm{SU}(2)`$ | $`\mathrm{SU}(3)' x \mathrm{SU}(2)' x U(1)^8`$ | $`195/8`$ | 247 (45 / 202) | **50.3%** | `2x(10bar,1)[U:2] + 3x(5,1)[T:3] + 1x(5bar,1)[U:1] + 6x(1,2)[U:1,T:5]` |
| $`WL7_{\mathrm{SU6},\mathrm{U1},B}`$ | $`\mathrm{SU}(6)`$ | $`\mathrm{SU}(4)' x U(1)^8`$ | $`15/2`$ | 287 (63 / 224) | 42.3% | **`3x(15bar)[U:3] + 6x(6)[T:6]`** (3 complete chiral $`\mathrm{SU}(6)`$ families) |
| $`WL8_{\mathrm{SO8},\mathrm{U1SQ},B}`$ | $`\mathrm{SO}(8)`$ | $`\mathrm{SU}(4)' x \mathrm{SU}(2)' x U(1)^8`$ | 36 | 331 (57 / 274) | 33.4% | `3x(8)[U:3]` |
| $`WL9_{\mathrm{DIRECT},\mathrm{GSM},\mathrm{NON},\mathrm{E6},\mathrm{SHIFT}}`$ | $`\mathrm{SU}(3) x \mathrm{SU}(2)`$ | $`\mathrm{SO}(12)' x U(1)^7`$ | $`23/2`$ | 395 (19 / 376) | 20.5% | `3x(3bar,2) + 1x(3,2)` (net 2 $`Q_L`$), `28x(3,1) + 24x(3bar,1) + 30x(1,2)` |

### Key Structural Lessons from Experiment 9E.3

1. **Untwisted generation splitting vs twisted completion:** Because $`W_3`$ imposes $`P . W_3 = 0 mod 1`$ on the untwisted sector ($`k = 0`$), any $`E_6`$-breaking order-3 $`W_3`$ projects out $`2/3`$ of each untwisted 27. In `WL4`/`WL5` ($`\mathrm{SO}(10) x U(1)`$), this completely eliminates all 10-plets (perfect doublet-triplet projection) while cutting `3 x 27` down to `1 x 16`. In `WL2` ($`\mathrm{SU}(3)^3`$), coupling $`W_3`$ to the $`A_2`$ flavor coordinates reassembles one complete anomaly-free trinification family `(3bar,1,3bar) + (3,3bar,1) + (1,3,3)` from the three untwisted sectors while slashing total states by 49.9%.
2. **$`\mathrm{SU}(6) x U(1)`$ three-generation chiral survival (`WL7`):** Strikingly, `WL7` keeps all 3 untwisted `15bar` representations of $`\mathrm{SU}(6)`$ and pairs them with 6 twisted 6 representations (`3 x (15bar + 2 x 6)`, exact $`\mathrm{SU}(6)^3 = -6 + 6 = 0`$), reducing total chiral multiplicity by 42.3% while decomposing under $`\mathrm{SU}(5)`$ into 3 complete chiral families `3 x (10bar + 5)` plus 3 vector-like `5 + 5bar` pairs.
3. **Constructive direct $`G_{\mathrm{SM}}`$ path (`WL9`):** Breaking $`E_6`$ already in the observable shift $`V`$ (while using $`W_3`$ along $`A_2`$ to project out the remaining spinor and coordinate-7 roots) immediately reaches exact $`\mathrm{SU}(3)_C x \mathrm{SU}(2)_L x U(1)^5`$ with exact Green-Schwarz universality and vanishing $`\mathrm{SU}(3)^3`$, proving that obtaining 3-generation $`G_{\mathrm{SM}}`$ directly on $`T^6 / Z_{12}-I`$ requires scanning non-$`E_6`$ observable shifts paired with the $`Z_3`$ Wilson line $`W_3`$, OR keeping $`E_6`$ / $`\mathrm{SO}(10)`$ / $`\mathrm{SU}(6)`$ intact from the orbifold and executing the `Spin(10) -> G_PS -> G_SM` breaking along Throat 1 (`CAND_A14` at $`(Delta D_{\mathrm{GUT}} = 4, Delta D_{\mathrm{PS}} = 10)`$).
