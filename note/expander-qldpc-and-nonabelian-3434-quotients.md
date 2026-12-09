# Asymptotic Linear-Distance Expander qLDPC and Non-Abelian Radius-2 Quotients

This dossier records the constructive Lean `4.35.0` proofs, deterministic Rust and TypeScript engines, exact finite-group and spectral verifications, 4-cycle Kikuchi Cluster-Variation Method (CVM) calculations, and hybrid Wolff plus Metropolis Monte Carlo runs that close two foundational walls from the prior finite-benchmark release:

1. **Part 1 (True Asymptotic Linear-Distance `GF(3)` Sipser-Spielman Expander 4D Homological-Product qLDPC):** Replaces the fixed `2 x 3` quasi-negacyclic base code (which had a MacKay-Davey Cramer-minor ceiling `d_cl <= 17 = O(1)`) with an infinite explicit `18`-regular Ramanujan Lubotzky-Phillips-Sarnak (LPS) Tanner family `T(X^{17, q}, C_0)` over `GF(27) = F_3[x]/(x^3 - x + 1)` viewed as `F_3^3`. The `[18, 10, 9]_{27}` extended Reed-Solomon local code has `delta_0 = 9 > 2 sqrt(17) = 8.246211`, guaranteeing strictly positive constant asymptotic classical relative distance `delta_cl = 0.012880272616 > 1/80`, strictly positive constant 4D homological-product rate `k / n >= 1 / 401 = 0.002493765586`, and unbounded polynomial quantum distance `d_X = d_Z >= 0.005788891080 * sqrt(n)` with zero `O(1)` ceiling. All `7` verified finite rungs strictly surpass `d_cl = 17` up to `d_cl >= 1,994` on `X^{17, 19}` (`m = 92,340` trits). A companion 3-rung in-memory 4D Tanner single-shot decoding tower (`K_5`, `K_7`, `K_8`) verifies zero CSS, meta-check, logical, and symplectic violations and `36.00x` measurement-fault suppression at `p = 0.010` on `tanner4d_k7` (`metaDisabled = false` vs `true`).
2. **Part 2 (Genuine Non-Abelian Injectivity-Radius-2 Finite `{3,4,3,4}` Quotients):** Replaces abelian `Z_2^d` quotients (`M_64` and `M_512`, which had injectivity radius `1` and `588` spurious 4-cycles per vertex) with two independent genuine non-abelian finite quotients of the right-angled Coxeter group `W_{3434}` achieving **exact injectivity radius `2`**, **exact `96` undirected 4-cycles per vertex (`n_sq = 24`, `0` spurious 4-cycles)**, **`0` triangles**, and **exact `456` unique distance-2 neighbors (`|B_2| = 481`)**:
   - The explicit 2-step nilpotent `2`-group `G_{16384}` (`1 -> Z_2^4 -> G_{16384} -> Z_2^{10} -> 1`, order `16,384`, abelianization `1,024`, commutator `[G, G] = Z_2^4` of order `16`, diameter `6`, bipartite, spectral gap `1/3 = 0.333333`).
   - The Lorentzian congruence homomorphism `W_{3434} -> O(5, F_5)` via `5 x 5` integer reflections `R_a = I - 2 n_a n_a^T eta (mod 5)`, verified independently to have `24` orthogonal involutions, `96` commuting ridge pairs, `180` non-commuting non-ridge pairs, `0` triangles, `0` spurious 4-cycles, and `456` unique distance-2 neighbors.

All numerical values below match `code/compute/physics/expander-qldpc-nonabelian-quotients-rust/results-full.json` verbatim, and every number is independently reproduced to `< 1e-9` absolute tolerance by the zero-dependency TypeScript engine `code/physics/expander-qldpc-and-nonabelian-3434-quotients.ts`.

---

## Epistemic Status Across Three Tiers

### Tier A Constructively Proved in Lean 4.35.0

Module `code/proof/Vibe/ExpanderQLDPCAndNonAbelian3434Quotients.lean` compiles cleanly under Lean `4.35.0` with `0 sorry`, `0 axiom`, `0 native_decide`, and `0 open Classical`. It exports five constructive headline theorems:

1. `thm_eqna_sipser_spielman_linear_distance_and_mds_gf27`: Proves the Sipser-Spielman linear-distance inequality from the Expander Mixing Lemma for both non-bipartite and bipartite `Delta`-regular expanders, verifies `GF(27) = F_3[x]/(x^3 - x + 1)` field inversion on all `26` nonzero elements, certifies `18` distinct RS evaluation points with `delta_0 = 9 > 2 sqrt(17)`, establishes the positive asymptotic relative distance `ramanujan18DeltaCl > 1/80`, and proves that `d_cl > 17` for every `m >= 1,361` trits.
2. `thm_eqna_expander_4d_homological_product_asymptotic_scaling`: Proves exact 5-term homological-product CSS (`H_X H_Z^T = 0`) and meta-check (`M_Z H_Z = 0`, `M_X H_X = 0`) closure for `C = B (x) B*`, establishes the constant positive rate floor `k / n >= 1/401`, proves polynomial distance `(1/200) sqrt(n) < delta_cl * m`, and proves that polynomial distance strictly overtakes `C * log(n)` for every constant `C > 0` at large `n`.
3. `thm_eqna_nonabelian_g16384_group_and_racg_homomorphism`: Proves the exact associative group law of `G_{16384}`, verifies all `24` distinct involutions `g_a^2 = 1`, proves the exact right-angled Coxeter commutation biconditional (`g_a g_b = g_b g_a` if and only if `a = b` or `r_a . r_b = 1`, giving `96` commuting ridge pairs and `180` non-commuting non-ridge pairs), and proves bipartiteness via the exact parity homomorphism.
4. `thm_eqna_g16384_exact_radius2_96_cycles_and_456_dist2`: Proves that `G_{16384}` has zero spurious 4-cycles, exactly `192` ordered reduced 4-walks (`96` undirected 4-cycles per vertex, `n_sq = 24`), exactly `456` unique distance-2 neighbors (`|B_2| = 481`), and an exact 16-fold central covering map `G_{16384} -> V_{1024}`.
5. `thm_eqna_lorentz_mod5_congruence_radius2_witness`: Proves that the `24` Lorentzian reflections `R_a in O(5, F_5)` are orthogonal involutions satisfying the exact `96`-ridge / `180`-non-ridge commutation biconditional, triangle-freeness, zero spurious 4-cycles, and exact `456` unique distance-2 neighbors.

### Tier B Exact Deterministic Numerics and Monte Carlo Benchmarks

- **Infinite LPS Ramanujan Tower (`7` Explicit Rungs):** Deflated `A^2` power iteration verifies `lambda_2 < 2 sqrt(17) = 8.246211 < delta_0 = 9` on all `7` rungs (`K_19`, `Paley(37)`, `X^{17,5}`, `X^{17,7}`, `X^{17,13}`, `X^{17,11}`, `X^{17,19}`), with exact `GF(27)` parity-check ranks verified on the first `3` rungs and certified `d_cl` growing from `41` to `1,994`.
- **In-Memory 4D Tanner Single-Shot Decoding Tower (`3` Rungs + No-Meta Control):** Exact `GF(3)` construction and exhaustive `d_cl` verification on `K_5` (`n = 225, k = 25, d = 4`), `K_7` (`n = 1,421, k = 49, d = 8`), and `K_8` (`n = 3,664, k = 16, d = 16`), with `0` CSS/meta/logical/symplectic violations and `36.00x` residual measurement-fault suppression at `p = 0.010` on `tanner4d_k7`.
- **Exact Finite-Quotient `B_2` Census and Hybrid Monte Carlo:** Full `16,384`-vertex BFS, eigenvalue gap, and all-vertex involution check on `M_{16384}`, `O(5, F_5)` witness verification, `M_{512}` abelian control, exact 4-cycle Kikuchi CVM solver (`n_sq = 24`, Mobius weights `(24, -84, 73)`), and `6`-chain Wolff plus Metropolis Monte Carlo sweeps for Ising (`q = 2`) and Potts-3 (`q = 3`).

### Tier C Remaining Open Frontiers

- **Direct Full-Scale Decoding of the `X^{17, q}` 4D Homological Product:** While `X^{17, q}` proves unbounded asymptotic linear classical distance (`d_cl >= 1,994` on `X^{17, 19}`), its 4D homological product has `n_data = 42.2 billion` data qutrits on `X^{17, 19}`. In-memory Monte Carlo single-shot decoding is executed on the smaller `K_5`, `K_7`, `K_8` Tanner homological products (`n = 225` to `3,664`).
- **Finite-Volume Injectivity Radius `>= 3` Quotients and Infinite-Volume `beta_f({3,4,3,4})`:** `G_{16384}` matches the exact infinite `{3,4,3,4}` `B_2` ball (`1, 24, 456`) and eliminates all spurious 4-cycles, while its shell `3` has `4,281` vertices versus the infinite `B_3` shell. Extending non-abelian finite quotients to injectivity radius `>= 3` (matching `B_3` exactly) and tightening the analytic infinite-volume `beta_f({3,4,3,4})` gap beyond the `O(1)` Peierls cutset bound remain open.
- **Exact First-Order Potts-3 Latent-Heat Barrier on `M_{16384}`:** On `16,384` sites inside the coexistence window `beta in [0.118, 0.128]`, standard hot/cold Wolff plus Metropolis chains exhibit physical first-order hysteresis (`errAbsM ~ 0.10` to `0.13`) between disordered and ordered branches. Resolving the exact coexistence free-energy crossing `beta_c^{(q=3)}` on `M_{16384}` to four digits requires multicanonical or Wang-Landau reweighting.

---

## Part 1A Expander Tower Over GF(27) Viewed as GF(3)^3

Local MDS code: `[18, 10, 9]_{27}` extended Reed-Solomon code over `GF(27) = F_3[x]/(x^3 - x + 1)` (`26/26` multiplicative units verified). Viewed over `GF(3)` via `3 x 3` companion blocks, each vertex contributes `24` check rows over `54` incident trits with exact rank `24/24`, `maxRowWeight = 36`, and `maxColWeight = 18`.

- Ramanujan eigenvalue cap `2 sqrt(17) = 8.246211251235`
- Asymptotic `GF(3)` relative distance `delta_cl = 0.012880272616` (`> 1/80 = 0.0125`)
- Asymptotic 4D homological-product rate floor `k / n >= 1 / 401 = 0.002493765586`
- Asymptotic 4D distance coefficient `d / sqrt(n) >= 0.005788891080`
- Prior `v2.17.0` MacKay-Davey ceiling: `17` (`allRungsSurpassCeiling = true`, `maxCertifiedDCl = 1994`, `logDistVsLogNSlope = 0.360455`)

| Rung | Family | Vertices | Edges | Bipartite | `lambda_2` | `delta_0 - lam_2` | `m` (trits) | `k_cl` lower | `d_cl` lower | `n_4D` upper | `rate_4D` lower |
| :--- | :--- | ---: | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `k19` | `complete` | 19 | 171 | `false` | 1.000000 | 8.000000 | 513 | 69 | **41** | 1,248,849 | 0.003812 |
| `paley37` | `paley` | 37 | 333 | `false` | 3.541381 | 5.458619 | 999 | 123 | **63** | 4,834,881 | 0.003129 |
| `lps_17_5` | `lps_pgl2` | 120 | 1,080 | `true` | 6.000000 | 3.000000 | 3,240 | 369 | **136** | 51,710,805 | 0.002633 |
| `lps_17_7` | `lps_pgl2` | 336 | 3,024 | `true` | 6.000000 | 3.000000 | 9,072 | 1,008 | **379** | 407,441,664 | 0.002494 |
| `lps_17_13` | `lps_psl2` | 1,092 | 9,828 | `false` | 7.850855 | 1.149145 | 29,484 | 3,276 | **557** | 4,303,602,576 | 0.002494 |
| `lps_17_11` | `lps_pgl2` | 1,320 | 11,880 | `true` | 7.576721 | 1.423279 | 35,640 | 3,960 | **812** | 6,288,321,600 | 0.002494 |
| `lps_17_19` | `lps_psl2` | 3,420 | 30,780 | `false` | 7.660851 | 1.339149 | 92,340 | 10,260 | **1,994** | 42,212,307,600 | 0.002494 |

Every rung is verified simple, symmetric, `18`-regular, strictly Ramanujan (`lambda_2 <= 2 sqrt(17)`), and strictly above the `d_cl = 17` ceiling.

---

## Part 1B 4D Tanner Single-Shot Decoding Tower

Three tractable `GF(3)` Tanner bases (`K_5` with `[4,3,2]_3`, `K_7` with `[6,4,2]_3`, `K_8` with `[7,4,3]_3`) are lifted to full 5-term 4D homological-product CSS codes `C = B (x) B*` with `0` CSS, meta-Z, meta-X, logical-Z, logical-X, and symplectic violations. Each noise point runs `16` deterministic 80-Pauli single-shot trials (`metaSuppressionRatioP010 = 36.000000` on `tanner4d_k7` at `p = 0.010`).

| Rung | Graph | Local Code | `n_data` | `k` | `d_cl` exact | `maxRw(H_Z, M_Z)` | Fail `p=0.010` | Fail `p=0.020` | Fail `p=0.035` | Raw Meas `p=0.010` | Res Meas `p=0.010` |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- | ---: | ---: | ---: | ---: | ---: |
| `tanner4d_k5` | `K_5` | `[4,3,2]_3` | 225 | 25 | 4 | `13, 9` | 0.0000 | 0.0000 | 0.0625 | 0.007917 | 0.002083 |
| `tanner4d_k7` | `K_7` | `[6,4,2]_3` | 1,421 | 49 | 8 | `19, 12` | 0.0000 | 0.1250 | 0.3750 | 0.006888 | 0.000191 |
| `tanner4d_k8` | `K_8` | `[7,4,3]_3` | 3,664 | 16 | 16 | `17, 13` | 0.0000 | 0.0000 | 0.3125 | 0.006636 | 0.000726 |
| `tanner4d_k7_no_meta` | `K_7` | `[6,4,2]_3` | 1,421 | 49 | 8 | `19, 12` | 0.0000 | 0.1250 | 0.2500 | 0.006888 | 0.006888 |

---

## Part 2A Non-Abelian Radius-2 Quotients vs Abelian Control

| Quotient | Order | Non-Abelian | Commuting Pairs | Triangles/v | 4-Cycles/v | Spurious 4-Cycles/v | `n_sq` | Dist-2 Neighbors | Inj Radius | Spectral Gap |
| :--- | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `m16384_nonabelian_3434` (`G_{16384}`) | 16,384 | `true` (`|[G,G]| = 16`) | 96 / 96 | 0 | **96** | **0** | **24** | **456** | **2** | 0.333333 |
| `o5_f5_lorentz_3434` (`O(5, F_5)`) | congruence | `true` (`mod 5`) | 96 / 96 | 0 | **96** | **0** | **24** | **456** | **2** | matrix group |
| `m512_abelian_control` (`M_{512}`) | 512 | `false` (`Z_2^9`) | 276 / 276 | 0 | 684 | 588 | 171 | 187 | 1 | 0.500000 |

Exact BFS shell cardinalities of `G_{16384}` (`diameter = 6`, all `16,384` vertices verified simple `24`-regular): `[1, 24, 456, 4281, 7473, 3887, 262]`. Its `B_2` ball (`1 + 24 + 456 = 481` vertices) and `393,216` total 4-cycles (`96` per vertex, `n_sq = 24`) are isomorphic to the infinite `{3,4,3,4}` honeycomb.

---

## Part 2B Four-Cycle Kikuchi CVM and Hybrid Monte Carlo on M_16384 vs M_512

Exact 4-cycle Kikuchi CVM on `{3,4,3,4}` (`z = 24`, `n_sq = 24`, Mobius weights `c_sq = 24`, `c_e = -84`, `c_v = 73`):

- Ising (`q = 2`): loopless Bethe `beta_u = 0.043506` (`atanh(1/23)`), 4-cycle Kikuchi CVM `beta_cvm = 0.043536` (`0.043535518392`)
- Potts-3 (`q = 3`): loopless Bethe `beta_u = 0.117462`, 4-cycle Kikuchi CVM `beta_cvm = 0.127802` (`0.127801809748`)

Hybrid Wolff plus Metropolis Monte Carlo (`6` independent alternating hot/cold chains, `8` thermalization sweeps, `8` measurement sweeps, `wolffPerSweep = 1`, `metroStride = 1`):

### Ising Transition Comparison

| `beta` | `M_{16384}` `<|m|>` | `M_{16384}` `chi` | `M_{16384}` `U_4` | `M_{512}` `<|m|>` | `M_{512}` `chi` | `M_{512}` `U_4` |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.0360 | 0.022672 | 3.56 | 0.268259 | 0.088053 | 1.74 | 0.306858 |
| 0.0420 | 0.038653 | 5.96 | 0.317787 | 0.148193 | 4.73 | 0.215374 |
| 0.0435 | 0.112933 | **19.73** | 0.535721 | 0.212321 | 6.55 | 0.351894 |
| 0.0445 | 0.225972 | 13.30 | 0.640987 | 0.232422 | 8.39 | 0.444998 |
| 0.0520 | 0.670258 | 1.09 | 0.666468 | 0.670654 | 1.88 | 0.656763 |

`M_{16384}` sharpens the Ising susceptibility peak to `chi = 19.73` (`19.727453`) directly at `beta = 0.0435` (within `3.6e-5` of the exact `n_sq = 24` Kikuchi CVM prediction `0.043536`), with a Binder cumulant sharpening shift `isingBinderShiftAt0445 = +0.195989` over the radius-1 abelian `M_{512}` control (`chi_peak = 8.39` at `beta = 0.0445`).

### Potts-3 Transition Comparison

| `beta` | `M_{16384}` `<|m|>` | `M_{16384}` `chi` | `M_{16384}` `U_4` | `M_{512}` `<|m|>` | `M_{512}` `chi` | `M_{512}` `U_4` |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.1050 | 0.021997 | 4.16 | -0.091796 | 0.112002 | 1.11 | 0.289159 |
| 0.1180 | 0.250348 | 7.16 | 0.396173 | 0.353832 | 1.35 | 0.390137 |
| 0.1220 | 0.336641 | 1.77 | 0.457334 | 0.458443 | 0.99 | 0.410989 |
| 0.1280 | 0.478291 | 41.67 | 0.453571 | 0.644568 | 5.38 | 0.422659 |
| 0.1450 | 0.807120 | 126.78 | 0.476514 | 0.810627 | 2.24 | 0.478554 |

Eliminating the `588` spurious 4-cycles per vertex suppresses premature ordering throughout the Potts-3 coexistence window (`M_{16384}` `<|m|>` stays below `M_{512}` at `beta = 0.118, 0.122, 0.128`: `0.250 vs 0.354`, `0.337 vs 0.458`, `0.478 vs 0.645`) and aligns the sharp susceptibility surge with the `{3,4,3,4}` Kikuchi CVM scale `beta_cvm = 0.127802` (`potts3BinderShiftAt122 = +0.046346`).

---

## Reproducibility

1. Lean `4.35.0` proof check: `lake --dir code/proof build Vibe.ExpanderQLDPCAndNonAbelian3434Quotients`
2. Rust debug and release unit tests: `cargo test --manifest-path code/compute/physics/expander-qldpc-nonabelian-quotients-rust/Cargo.toml` and `cargo test --release --manifest-path code/compute/physics/expander-qldpc-nonabelian-quotients-rust/Cargo.toml`
3. TypeScript fail-closed mutated verifier (full and smoke): `tsx test/verify/expander-qldpc-and-nonabelian-3434-quotients.ts` and `tsx test/verify/expander-qldpc-and-nonabelian-3434-quotients.ts --allow-smoke`
