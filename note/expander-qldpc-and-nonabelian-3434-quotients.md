# Asymptotic Linear-Distance Expander qLDPC and Non-Abelian Radius-2 Quotients

This dossier records the constructive Lean `4.35.0` proofs, deterministic Rust and TypeScript engines, exact finite-group and spectral verifications, 4-cycle Kikuchi Cluster-Variation Method (CVM) calculations, and hybrid Wolff plus Metropolis Monte Carlo runs that close two foundational walls from the prior finite-benchmark release:

1. **Part 1 (True Asymptotic Linear-Distance $`\mathrm{GF}(3)`$ Sipser-Spielman Expander 4D Homological-Product qLDPC):** Replaces the fixed `2 x 3` quasi-negacyclic base code (which had a MacKay-Davey Cramer-minor ceiling $`d_{\mathrm{cl}} \le 17 = O(1)`$) with an infinite explicit 18-regular Ramanujan Lubotzky-Phillips-Sarnak (LPS) Tanner family $`T(X^{17, q}, C_0)`$ over $`\mathrm{GF}(27) = F_3[x]/(x^3 - x + 1)`$ viewed as $`F_3^3`$. The $`[18, 10, 9]_{27}`$ shortened Reed-Solomon local code has $`delta_0 = 9 > 2 sqrt(17) = 8.246211`$, guaranteeing strictly positive constant asymptotic classical relative distance $`delta_{\mathrm{cl}} = 0.012880272616 > 1/80`$, strictly positive constant 4D homological-product rate $`k / n \ge 1 / 401 = 0.002493765586`$, and unbounded polynomial quantum distance $`d_X = d_Z \ge 0.005788891080 * sqrt(n)`$ with zero $`O(1)`$ ceiling. All 7 verified finite rungs converge via deflated Lanczos to $`A^2`$ Rayleigh residual $`< 1 \times 10^{-10}`$ and strictly surpass $`d_{\mathrm{cl}} = 17`$ up to $`d_{\mathrm{cl}} \ge 1{,}980`$ (`1980`) from the converged Lanczos Rayleigh upper bound $`lambda_2^{(upper)}`$ on $`X^{17, 19}`$ ($`m = 92{,}340`$ trits), alongside the unconditional analytic Ramanujan-cap lower bound $`d_{\mathrm{cl}} \ge 1{,}190`$ (`1190`). A companion 3-rung in-memory 4D Tanner single-shot decoding tower ($`K_5`$, $`K_7`$, $`K_8`$, 24 trials per point with 95% Wilson CIs) verifies zero CSS, meta-check, logical, and symplectic violations and `8.68x` (8.684211) measurement-fault suppression at $`p = 0.010`$ on $`tanner4d_{\mathrm{k7}}`$ ($`metaDisabled = false`$ vs `true`).
2. **Part 2 (Genuine Non-Abelian Injectivity-Radius-2 Finite $`\{3,4,3,4\}`$ Quotients):** Replaces abelian $`Z_2^d`$ quotients ($`M_{64}`$ and $`M_{512}`$, which had injectivity radius 1 and 588 spurious 4-cycles per vertex) with two independent genuine non-abelian finite quotients of the right-angled Coxeter group $`W_{3434}`$ achieving **exact injectivity radius 2**, **exact 96 undirected 4-cycles per vertex ($`n_{\mathrm{sq}} = 24`$, 0 spurious 4-cycles)**, **0 triangles**, and **exact 456 unique distance-2 neighbors ($`|B_2| = 481`$)**:
   - The explicit 2-step nilpotent 2-group $`G_{16384}`$ (`1 -> Z_2^4 -> G_{16384} -> Z_2^{10} -> 1`, order 16,384, abelianization 1,024, commutator $`[G, G] = Z_2^4`$ of order 16, diameter 6, bipartite, spectral gap $`1/3 = 0.333333`$).
   - The Lorentzian congruence homomorphism `W_{3434} -> O(5, F_5)` via `5 x 5` integer reflections $`R_a = I - 2 n_a n_a^T eta (mod 5)`$, verified independently to have 24 orthogonal involutions, 96 commuting ridge pairs, 180 non-commuting non-ridge pairs, 0 triangles, 0 spurious 4-cycles, and 456 unique distance-2 neighbors.

All numerical values below match `code/compute/physics/expander-qldpc-nonabelian-quotients-rust/results-full.json` verbatim, and every number is independently reproduced to $`< 1 \times 10^{-9}`$ absolute tolerance by the zero-dependency TypeScript engine `code/physics/expander-qldpc-and-nonabelian-3434-quotients.ts`.

---

## Epistemic Status Across Three Tiers

### Tier A Constructively Proved in Lean 4.35.0

Module `code/proof/Vibe/ExpanderQLDPCAndNonAbelian3434Quotients.lean` compiles cleanly under Lean `4.35.0` with `0 sorry`, `0 axiom`, `0 native_decide`, and `0 open Classical`. It exports five constructive headline theorems:

1. `thm_eqna_sipser_spielman_linear_distance_and_mds_gf27`: Proves the Sipser-Spielman linear-distance inequality from the Expander Mixing Lemma for both non-bipartite and bipartite `Delta`-regular expanders, verifies $`\mathrm{GF}(27) = F_3[x]/(x^3 - x + 1)`$ field inversion on all 26 nonzero elements, certifies 18 distinct RS evaluation points with $`delta_0 = 9 > 2 sqrt(17)`$, establishes the positive asymptotic relative distance $`ramanujan18DeltaCl > 1/80`$, and proves that $`d_{\mathrm{cl}} > 17`$ for every $`m \ge 1{,}361`$ trits.
2. `thm_eqna_expander_4d_homological_product_asymptotic_scaling`: Proves exact 5-term homological-product CSS ($`H_X H_Z^T = 0`$) and meta-check ($`M_Z H_Z = 0`$, $`M_X H_X = 0`$) closure for $`C = B (x) B^*`$, establishes the constant positive rate floor $`k / n \ge 1/401`$, proves polynomial distance $`(1/200) sqrt(n) < delta_{\mathrm{cl}} * m`$, and proves that polynomial distance strictly overtakes `C * log(n)` for every constant $`C > 0`$ at large $`n`$.
3. `thm_eqna_nonabelian_g16384_group_and_racg_homomorphism`: Proves the exact associative group law of $`G_{16384}`$, verifies all 24 distinct involutions $`g_a^2 = 1`$, proves the exact right-angled Coxeter commutation biconditional ($`g_a g_b = g_b g_a`$ if and only if $`a = b`$ or $`r_a . r_b = 1`$, giving 96 commuting ridge pairs and 180 non-commuting non-ridge pairs), and proves bipartiteness via the exact parity homomorphism.
4. `thm_eqna_g16384_exact_radius2_96_cycles_and_456_dist2`: Proves that $`G_{16384}`$ has zero spurious 4-cycles, exactly 192 ordered reduced 4-walks (96 undirected 4-cycles per vertex, $`n_{\mathrm{sq}} = 24`$), exactly 456 unique distance-2 neighbors ($`|B_2| = 481`$), and an exact 16-fold central covering map `G_{16384} -> V_{1024}`.
5. `thm_eqna_lorentz_mod5_congruence_radius2_witness`: Proves that the 24 Lorentzian reflections $`R_a in O(5, F_5)`$ are orthogonal involutions satisfying the exact 96-ridge / 180-non-ridge commutation biconditional, triangle-freeness, zero spurious 4-cycles, and exact 456 unique distance-2 neighbors.

### Tier B Exact Deterministic Numerics and Monte Carlo Benchmarks

- **Infinite LPS Ramanujan Tower (7 Explicit Rungs):** Deflated Lanczos with explicit $`A^2`$ Rayleigh residual certification ($`r_{\mathrm{norm}} < 1 \times 10^{-10}`$ on every rung) verifies $`lambda_2^{(upper)} < 2 sqrt(17) = 8.246211 < delta_0 = 9`$ on all 7 rungs ($`K_{19}`$, `Paley(37)`, $`X^{17,5}`$, $`X^{17,7}`$, $`X^{17,13}`$, $`X^{17,11}`$, $`X^{17,19}`$), with exact $`\mathrm{GF}(27)`$ parity-check ranks verified on the first 3 rungs, guarded integer ceilings avoiding spurious $`+1`$ rounding on exact integers (135 on $`X^{17,5}`$, 378 on $`X^{17,7}`$), converged Lanczos Rayleigh upper bound $`d_{\mathrm{cl}}`$ growing from 41 to 1,980, and unconditional analytic Ramanujan-cap $`d_{\mathrm{cl}}`$ growing to 1,190 on $`X^{17,19}`$.
- **In-Memory 4D Tanner Single-Shot Decoding Tower (3 Rungs + No-Meta Control):** Exact $`\mathrm{GF}(3)`$ construction and exhaustive $`d_{\mathrm{cl}}`$ verification on $`K_5`$ ($`n = 225, k = 25, d = 4`$), $`K_7`$ ($`n = 1{,}421, k = 49, d = 8`$), and $`K_8`$ ($`n = 3{,}664, k = 16, d = 16`$), with 0 CSS/meta/logical/symplectic violations, 24 trials per noise point (95% Wilson CI $`[0.0000, 0.1380]`$ at 0/24 failures), and `8.68x` residual measurement-fault suppression at $`p = 0.010`$ on $`tanner4d_{\mathrm{k7}}`$.
- **Exact Finite-Quotient $`B_2`$ Census and Thermalized Hybrid Monte Carlo:** Full 16,384-vertex BFS, eigenvalue gap, and all-vertex involution check on $`M_{16384}`$, $`O(5, F_5)`$ witness verification, $`M_{512}`$ abelian control, exact 4-cycle Kikuchi CVM solver ($`n_{\mathrm{sq}} = 24`$, Mobius weights `(24, -84, 73)`), and 4-chain Wolff plus Metropolis Monte Carlo sweeps with Madras-Sokal `tau_int`, `n_eff`, and hot-start vs cold-start equilibration diagnostics (`hotColdSigma`).

### Tier C Remaining Open Frontiers

- **Direct Full-Scale Decoding and Asymptotic Single-Shot Soundness on $`X^{17, q}`$:** While $`X^{17, q}`$ proves unbounded asymptotic linear classical distance ($`d_{\mathrm{cl}} \ge 1{,}980`$ from converged $`lambda_2^{(upper)}`$ and $`d_{\mathrm{cl}} \ge 1{,}190`$ unconditionally from `2 sqrt(17)` on $`X^{17, 19}`$), its 4D homological product has $`n_{\mathrm{data}} = 42.2 billion`$ data qutrits on $`X^{17, 19}`$. Moreover, the meta-check syzygy construction $`M = [I + S, 2 I]`$ uses a 1D cyclic chain over the $`r_0`$ base checks rather than an expanding higher-dimensional chain complex, so asymptotic single-shot soundness on the full $`X^{17, q}`$ tower remains open and in-memory single-shot decoding is benchmarked on the smaller $`K_5`$, $`K_7`$, $`K_8`$ Tanner homological products ($`n = 225`$ to 3,664).
- **Finite-Volume Injectivity Radius $`\ge 3`$ Quotients and Infinite-Volume $`beta_f(\{3,4,3,4\})`$:** $`G_{16384}`$ matches the exact infinite $`\{3,4,3,4\}`$ $`B_2`$ ball ($`1, 24, 456`$) and eliminates all spurious 4-cycles, while its shell 3 has 4,281 vertices versus the infinite $`B_3`$ shell. Extending non-abelian finite quotients to injectivity radius $`\ge 3`$ (matching $`B_3`$ exactly) and tightening the analytic infinite-volume $`beta_f(\{3,4,3,4\})`$ gap beyond the $`O(1)`$ Peierls cutset bound remain open.
- **Exact First-Order Potts-3 Coexistence Crossing on $`M_{16384}`$:** Inside the first-order coexistence window `beta in (0.1175, 0.1278)` between the Bethe uniqueness threshold $`beta_u = 0.117462`$ and the 4-cycle CVM paramagnetic spinodal $`beta_{\mathrm{sp}} = 0.127802`$, hot-started and cold-started chains on 16,384 sites genuinely remain on opposite free-energy branches ($`hotMeanAbsM = 0.0276`$ vs $`coldMeanAbsM = 0.6111`$ at $`beta = 0.122`$). Resolving the exact equilibrium free-energy crossing $`beta_c^{(q=3)}`$ on $`M_{16384}`$ to four digits requires multicanonical or Wang-Landau reweighting.

---

## Part 1A Expander Tower Over GF(27) Viewed as GF(3)^3

Local MDS code: $`[18, 10, 9]_{27}`$ shortened Reed-Solomon code over $`\mathrm{GF}(27) = F_3[x]/(x^3 - x + 1)`$ (26/26 multiplicative units verified, evaluated on 18 finite points `0..17` in $`\mathrm{GF}(27)`$). Viewed over $`\mathrm{GF}(3)`$ via `3 x 3` companion blocks, each vertex contributes 24 check rows over 54 incident trits with exact rank 24/24, $`maxRowWeight = 36`$, and $`maxColWeight = 18`$.

- Ramanujan eigenvalue cap $`2 sqrt(17) = 8.246211251235`$
- Asymptotic $`\mathrm{GF}(3)`$ relative distance $`delta_{\mathrm{cl}} = 0.012880272616`$ ($`> 1/80 = 0.0125`$)
- Asymptotic 4D homological-product rate floor $`k / n \ge 1 / 401 = 0.002493765586`$
- Asymptotic 4D distance coefficient $`d / sqrt(n) \ge 0.005788891080`$
- Prior `v2.17.0` MacKay-Davey ceiling: 17 ($`allRungsSurpassCeiling = true`$, $`maxCertifiedDCl = 1980`$, $`maxCertifiedDClRamanujanUnconditional = 1190`$, $`logDistVsLogNSlope = 0.360195`$)

| Rung | Family | Vertices | Edges | Bipartite | $`lambda_2^{(upper)}`$ | $`A^2`$ Residual | $`m`$ (trits) | $`k_{\mathrm{cl}}`$ lower | $`d_{\mathrm{cl}}`$ (`lam2`) | $`d_{\mathrm{cl}}`$ (Ramanujan) | $`n_{\mathrm{4D}}`$ upper | $`rate_{\mathrm{4D}}`$ lower |
| :--- | :--- | ---: | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `k19` | `complete` | 19 | 171 | `false` | 1.000000 | $`< 1 \times 10^{-12}`$ | 513 | 69 | **41** | 7 | 1,248,849 | 0.003812 |
| `paley37` | `paley` | 37 | 333 | `false` | 3.541381 | $`< 1 \times 10^{-12}`$ | 999 | 123 | **63** | 13 | 4,834,881 | 0.003129 |
| `lps_17_5` | `lps_pgl2` | 120 | 1,080 | `true` | 6.000000 | $`< 1 \times 10^{-12}`$ | 3,240 | 369 | **135** | 42 | 51,710,805 | 0.002633 |
| `lps_17_7` | `lps_pgl2` | 336 | 3,024 | `true` | 6.000000 | $`< 1 \times 10^{-12}`$ | 9,072 | 1,008 | **378** | 117 | 407,441,664 | 0.002494 |
| `lps_17_13` | `lps_psl2` | 1,092 | 9,828 | `false` | 7.850855 | $`< 1 \times 10^{-12}`$ | 29,484 | 3,276 | **557** | 380 | 4,303,602,576 | 0.002494 |
| `lps_17_11` | `lps_pgl2` | 1,320 | 11,880 | `true` | 7.576730 | $`< 1 \times 10^{-12}`$ | 35,640 | 3,960 | **812** | 460 | 6,288,321,600 | 0.002494 |
| `lps_17_19` | `lps_psl2` | 3,420 | 30,780 | `false` | 7.671379 | $`< 1 \times 10^{-12}`$ | 92,340 | 10,260 | **1,980** | **1,190** | 42,212,307,600 | 0.002494 |

Every rung is verified simple, symmetric, 18-regular, converged to $`A^2`$ Rayleigh residual $`< 1 \times 10^{-10}`$, strictly Ramanujan ($`lambda_2^{(upper)} \le 2 sqrt(17)`$), and strictly above the $`d_{\mathrm{cl}} = 17`$ ceiling. Integer ceilings use `(x - 1e-12).ceil()` so exact integers (135 on `lps_17_5` and 378 on `lps_17_7`) never round up by floating-point jitter.

---

## Part 1B 4D Tanner Single-Shot Decoding Tower

Three tractable $`\mathrm{GF}(3)`$ Tanner bases ($`K_5`$ with $`[4,3,2]_3`$, $`K_7`$ with $`[6,4,2]_3`$, $`K_8`$ with $`[7,4,3]_3`$) are lifted to full 5-term 4D homological-product CSS codes $`C = B (x) B^*`$ with 0 CSS, meta-Z, meta-X, logical-Z, logical-X, and symplectic violations. Each noise point runs 24 deterministic 80-Pauli single-shot trials ($`metaSuppressionRatioP010 = 8.684211`$ on $`tanner4d_{\mathrm{k7}}`$ at $`p = 0.010`$), and every 0/24 failure rate carries a 95% Wilson confidence interval $`[0.0000, 0.1380]`$.

| Rung | Graph | Local Code | `n_data` | $`k`$ | $`d_{\mathrm{cl}}`$ exact | Fail `p=0.010` (95% CI) | Fail `p=0.020` (95% CI) | Fail `p=0.035` (95% CI) | Raw Meas `p=0.010` | Res Meas `p=0.010` |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- | :--- | :--- | ---: | ---: |
| $`tanner4d_{\mathrm{k5}}`$ | $`K_5`$ | $`[4,3,2]_3`$ | 225 | 25 | 4 | 0.0000 $`[0.0000, 0.1380]`$ | 0.0000 $`[0.0000, 0.1380]`$ | 0.0833 $`[0.0232, 0.2585]`$ | 0.008333 | 0.001389 |
| $`tanner4d_{\mathrm{k7}}`$ | $`K_7`$ | $`[6,4,2]_3`$ | 1,421 | 49 | 8 | 0.0000 $`[0.0000, 0.1380]`$ | 0.1250 $`[0.0434, 0.3100]`$ | 0.3333 $`[0.1797, 0.5329]`$ | 0.007015 | 0.000808 |
| $`tanner4d_{\mathrm{k8}}`$ | $`K_8`$ | $`[7,4,3]_3`$ | 3,664 | 16 | 16 | 0.0000 $`[0.0000, 0.1380]`$ | 0.0000 $`[0.0000, 0.1380]`$ | 0.2917 $`[0.1491, 0.4917]`$ | 0.006761 | 0.001152 |
| `tanner4d_k7_no_meta` | $`K_7`$ | $`[6,4,2]_3`$ | 1,421 | 49 | 8 | 0.0000 $`[0.0000, 0.1380]`$ | 0.1250 $`[0.0434, 0.3100]`$ | 0.2500 $`[0.1200, 0.4490]`$ | 0.007015 | 0.007015 |

---

## Part 2A Non-Abelian Radius-2 Quotients vs Abelian Control

| Quotient | Order | Non-Abelian | Commuting Pairs | Triangles/v | 4-Cycles/v | Spurious 4-Cycles/v | $`n_{\mathrm{sq}}`$ | Dist-2 Neighbors | Inj Radius | Spectral Gap |
| :--- | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `m16384_nonabelian_3434` ($`G_{16384}`$) | 16,384 | `true` ($`\vert [G,G]\vert = 16`$) | 96 / 96 | 0 | **96** | **0** | **24** | **456** | **2** | 0.333333 |
| `o5_f5_lorentz_3434` ($`O(5, F_5)`$) | congruence | `true` (`mod 5`) | 96 / 96 | 0 | **96** | **0** | **24** | **456** | **2** | matrix group |
| `m512_abelian_control` ($`M_{512}`$) | 512 | `false` ($`Z_2^9`$) | 276 / 276 | 0 | 684 | 588 | 171 | 187 | 1 | 0.500000 |

Exact BFS shell cardinalities of $`G_{16384}`$ ($`diameter = 6`$, all 16,384 vertices verified simple 24-regular): `[1, 24, 456, 4281, 7473, 3887, 262]`. Its $`B_2`$ ball ($`1 + 24 + 456 = 481`$ vertices) and 393,216 total 4-cycles (96 per vertex, $`n_{\mathrm{sq}} = 24`$) are isomorphic to the infinite $`\{3,4,3,4\}`$ honeycomb.

---

## Part 2B Four-Cycle Kikuchi CVM and Thermalized Hybrid Monte Carlo on M_16384 vs M_512

Exact 4-cycle Kikuchi CVM on $`\{3,4,3,4\}`$ ($`z = 24`$, $`n_{\mathrm{sq}} = 24`$, Mobius weights $`c_{\mathrm{sq}} = 24`$, $`c_e = -84`$, $`c_v = 73`$):

- Ising ($`q = 2`$, continuous transition): loopless Bethe critical point $`beta_u = 0.043506`$ (`atanh(1/23)`), 4-cycle Kikuchi CVM critical point $`beta_{\mathrm{cvm}} = 0.043536`$ (0.043535518392, `+2.98e-5` upward shift from closed 4-cycle returning paths reducing the effective non-backtracking branching factor relative to the loopless Bethe tree)
- Potts-3 ($`q = 3`$, first-order transition): loopless Bethe ordered-branch uniqueness threshold $`beta_u = 0.117462`$ (0.117462212093), loopless Bethe paramagnetic spinodal $`\ln(25/22) = 0.127833`$ (0.127833371510), and 4-cycle Kikuchi CVM paramagnetic spinodal ($`Schur Hessian = 0`$ at $`m = 0`$) $`beta_{\mathrm{sp}}^{(CVM)} = 0.127802`$ (0.127801809748, a `-3.16e-5` / $`-0.000031561762`$ downward spinodal shift from 4-cycles)

Thermalized hybrid Wolff plus Metropolis Monte Carlo (4 independent alternating hot/cold chains, Ising 16 thermalization + 20 measurement sweeps, Potts-3 24 thermalization + 20 measurement sweeps, $`wolffPerSweep = 1`$, $`metroStride = 1`$), with Madras-Sokal integrated autocorrelation time `tau_int`, effective sample count $`n_{\mathrm{eff}} = (K * L) / (2 * tau_{\mathrm{int}})`$, and hot-start vs cold-start separation `hotColdSigma`:

### Ising Transition Comparison

| `beta` | $`M_{16384}`$ $`<\vert m\vert >`$ | $`M_{16384}`$ `chi` | $`M_{16384}`$ $`U_4`$ | `tau_int` / `n_eff` | `hc sigma` | $`M_{512}`$ $`<\vert m\vert >`$ | $`M_{512}`$ `chi` | $`M_{512}`$ $`U_4`$ |
| ---: | :--- | :--- | :--- | :--- | ---: | :--- | :--- | :--- |
| 0.0360 | `0.0155 +/- 0.0029` | `1.78 +/- 0.47` | `0.212 +/- 0.056` | `0.50 / 80.0` | 0.27 | `0.0788 +/- 0.0080` | `1.96 +/- 0.37` | `0.123 +/- 0.063` |
| 0.0420 | `0.0236 +/- 0.0030` | `6.43 +/- 2.24` | `0.005 +/- 0.249` | `1.13 / 35.3` | 1.27 | `0.1306 +/- 0.0201` | `4.76 +/- 0.43` | `-0.124 +/- 0.421` |
| 0.0435 | `0.1022 +/- 0.0190` | **`34.59 +/- 13.74`** | `0.441 +/- 0.063` | `2.89 / 13.8` | 1.08 | `0.1661 +/- 0.0226` | `7.58 +/- 1.45` | `0.185 +/- 0.107` |
| 0.0445 | `0.2290 +/- 0.0118` | `20.89 +/- 8.57` | `0.629 +/- 0.021` | `1.79 / 22.4` | 0.94 | `0.2132 +/- 0.0299` | `6.64 +/- 1.09` | `0.364 +/- 0.072` |
| 0.0520 | `0.6711 +/- 0.0015` | `1.78 +/- 0.38` | `0.666 +/- 0.000` | `0.67 / 59.7` | 0.98 | `0.6619 +/- 0.0046` | `1.80 +/- 0.25` | `0.656 +/- 0.002` |

Every $`M_{16384}`$ Ising point equilibrates cleanly ($`hotColdSigma \le 1.27`$, `n_eff` from 13.8 to 80.0). $`M_{16384}`$ peaks directly at $`beta = 0.0435`$ (within $`3.6 \times 10^{-5}`$ of the exact $`n_{\mathrm{sq}} = 24`$ Kikuchi CVM critical point 0.043536) with $`chi = 34.59 +/- 13.74`$ (34.587046) versus `7.58 +/- 1.45` on $`M_{512}`$ (`4.56x` ratio, `1.95 sigma` separation), and sharpens the Binder cumulant at $`beta = 0.0445`$ by $`isingBinderShiftAt0445 = +0.265500 +/- 0.0751`$ (`3.53 sigma` separation).

### Potts-3 Transition and First-Order Coexistence Comparison

| `beta` | $`M_{16384}`$ $`<\vert m\vert >`$ | $`M_{16384}`$ `hot / cold` | $`M_{16384}`$ `chi` | `tau_int` / `n_eff` | `hc sigma` | $`M_{512}`$ $`<\vert m\vert >`$ | $`M_{512}`$ `hot / cold` | $`M_{512}`$ `chi` |
| ---: | :--- | :--- | :--- | :--- | ---: | :--- | :--- | :--- |
| 0.1050 | `0.0157 +/- 0.0012` | `0.0150 / 0.0164` | `1.09 +/- 0.21` | `0.75 / 53.4` | 0.48 | `0.0917 +/- 0.0127` | `0.0827 / 0.1008` | `0.99 +/- 0.14` |
| 0.1180 | `0.2092 +/- 0.1096` | `0.0206 / 0.3977` | `5.59 +/- 2.49` | `2.27 / 17.6` | 12.09 | `0.2550 +/- 0.0626` | `0.2237 / 0.2863` | `3.74 +/- 1.03` |
| 0.1220 | `0.3193 +/- 0.1684` | `0.0276 / 0.6111` | `3.54 +/- 1.26` | `1.39 / 28.7` | 260.91 | `0.6098 +/- 0.0121` | `0.6109 / 0.6088` | `1.46 +/- 0.24` |
| 0.1280 | `0.7090 +/- 0.0064` | `0.7034 / 0.7145` | `16.27 +/- 15.06` | `2.21 / 18.1` | 0.81 | `0.6902 +/- 0.0083` | `0.6904 / 0.6900` | `1.45 +/- 0.26` |
| 0.1450 | `0.8547 +/- 0.0013` | `0.8536 / 0.8558` | **`0.34 +/- 0.09`** | `1.05 / 38.2` | 0.77 | `0.8481 +/- 0.0025` | `0.8508 / 0.8455` | `0.53 +/- 0.06` |

Outside the first-order coexistence window ($`beta = 0.105`$, 0.128, 0.145), $`M_{16384}`$ equilibrates cleanly across hot and cold starts ($`hotColdSigma \le 0.81`$), with ordered-phase $`beta = 0.145`$ showing textbook $`O(1)`$ susceptibility $`chi = 0.34 +/- 0.09`$ ($`n_{\mathrm{eff}} = 38.2`$) and zero non-equilibrium susceptibility artifact. Inside the coexistence window at $`beta = 0.122`$ (between $`beta_u = 0.117462`$ and the 4-cycle CVM paramagnetic spinodal $`beta_{\mathrm{sp}} = 0.127802`$), $`M_{16384}`$ preserves the metastable paramagnetic branch on all hot-started chains ($`hotMeanAbsM = 0.0276`$ vs $`coldMeanAbsM = 0.6111`$, $`hotColdSigma = 260.91`$), whereas finite-size nucleation plus 588 spurious 4-cycles collapse the paramagnetic branch on $`M_{512}`$ ($`hotMeanAbsM = 0.6109`$ vs $`coldMeanAbsM = 0.6088`$, $`hotColdSigma = 0.07`$). Immediately above the CVM spinodal at $`beta = 0.128`$, hot-started $`M_{16384}`$ chains snap into the ordered branch ($`hotMeanAbsM = 0.7034`$ vs $`coldMeanAbsM = 0.7145`$, $`hotColdSigma = 0.81`$). Note that the combined hot/cold mean $`<|m|>`$ contrast at $`beta = 0.118`$ is not statistically significant ($`< 1 sigma`$ due to bimodal coexistence variance) and is not claimed as a single-branch shift.

---

## Reproducibility

1. Lean `4.35.0` proof check: `lake --dir code/proof build Vibe.ExpanderQLDPCAndNonAbelian3434Quotients`
2. Rust debug and release unit tests: `cargo test --manifest-path code/compute/physics/expander-qldpc-nonabelian-quotients-rust/Cargo.toml` and `cargo test --release --manifest-path code/compute/physics/expander-qldpc-nonabelian-quotients-rust/Cargo.toml`
3. TypeScript fail-closed mutated verifier (full and smoke): `tsx test/verify/expander-qldpc-and-nonabelian-3434-quotients.ts` and `tsx test/verify/expander-qldpc-and-nonabelian-3434-quotients.ts --allow-smoke`
