# Discrete Flux CC Landscape Modular Rigidity and Clinical Meta Audit

This dossier documents the `discrete-flux-cc-landscape-modular-rigidity-and-clinical-meta-audit` module for `@cluesurf/vibe` `v2.20.0`. It resolves the mathematical, Diophantine, algebraic parameter-rigidity, and archival meta-analytic sub-walls around the final four Tier C boundaries using strictly deterministic pure-std Rust (`code/compute/physics/flux-cc-yukawa-clinical-rust/`), an independent strict TypeScript engine (`code/physics/discrete-flux-cc-landscape-modular-rigidity-and-clinical-meta-audit.ts`), a fail-closed verifier killing 10 live perturbed-computation negative-control mutants (`test/verify/discrete-flux-cc-landscape-modular-rigidity-and-clinical-meta-audit.ts`), and 5 constructive Lean `4.35.0` theorems (`code/proof/Vibe/DiscreteFluxCCLandscapeModularRigidityAndClinicalMetaAudit.lean`).

Full deterministic Rust execution completed in `1435.488125` ms (`results-full.json`), and smoke mode completed in 773.171000 ms (`results-smoke.json`), with exact machine-level agreement on every physical witness, unbiased discrete-weight grid verdict, $`\mathrm{SL}(2, Z)`$ covariance audit, Pell shell bound, archival human statistic, and O'Brien-Fleming sequential boundary.

## Part 1 Bousso Polchinski M640 Discrete Flux Landscape

The compactified $`\{3,4,3,4\}`$ 4-manifold $`M_{640}`$ carries $`b_2(M_{640}) = 953`$ proved $`F_3`$ 2-form flux cycles (`DehnFillingSystoleAndSU3Margin.lean`). On $`J \le 953`$ active quantized flux channels with incommensurate $`\{3,4,3,4\}`$ $`Z[sqrt 2, zeta_9]`$ periods $`q_i`$, the discrete vacuum energy density is

$`Lambda(n) = -|Lambda_0| + (1/2) sum_{i=1}^J q_i^2 n_i^2`$, with $`n in Z^J`$.

Because `Lambda(n)` depends only on $`n_i^2`$, every interior lattice point in $`Z^J`$ carries $`2^J`$ sign-flipped copies with identical vacuum energy. Counting signed $`Z^J`$ points without modding out $`2^J`$ overcounts distinct energy levels by $`2^J`$. We therefore report both the signed-lattice formulas (`Delta_signed`, `N_signed`) and the exact sign-degeneracy-corrected distinct non-negative-orthant energy-level density:

$`Delta_{\mathrm{distinct}}(J, q) = 2^J Delta_{\mathrm{signed}}(J, q) = [2^{J/2} \Gamma(J/2) / pi^{J/2}] * (prod_{i=1}^J q_i) / |Lambda_0|^{(J-2)/2}`$

with exact reciprocity $`N_{\mathrm{distinct}} * Delta_{\mathrm{distinct}} = 2 |Lambda_0| / J`$ and distinct-level Stirling critical charge $`q_{\mathrm{crit},\mathrm{distinct}}(J) = sqrt(pi e / J) = q_{\mathrm{crit},\mathrm{signed}}(J) / 2`$. For the unrescaled convention $`Lambda(n) = -|Lambda_0| + sum q_i^2 n_i^2`$ ($`R^2 = |Lambda_0|`$), $`dr = dLambda / (2 sqrt|Lambda_0|)`$ cancels the 2 in $`Omega_{J-1}`$, giving $`Delta_{\mathrm{signed},\mathrm{unrescaled}} = [\Gamma(J/2) / pi^{J/2}] (prod q_i) / |Lambda_0|^{(J-2)/2}`$ (verified exact `1 / pi` at $`J = 2`$).

Accounting for $`2^J`$ sign-flip degeneracy reveals an essential correction at $`J = 128`$ and $`q = 1/24`$: while signed $`Z^{128}`$ spacing sits at $`10^{-140.453314}`$, modding out $`2^{128}`$ reduces distinct energy-level spacing to $`10^{-101.921474}`$ ($`> 10^{-122}`$) with $`N_{\mathrm{distinct}} = 10^{100.115294}`$ ($`< 10^{122}`$). Even counting all boundary points with some $`n_i = 0`$, the rigorous Chernoff theta-function upper bound yields $`log10(N_{\mathrm{nonneg}}) \le 108.169555948743 < 122`$. Reaching $`< 10^{-122}`$ distinct levels at native 24-cell charge $`q \le 1/24`$ requires $`J = 256 < b_2(M_{640}) = 953`$ (or $`J = 128`$ at $`q \le 1/48`$):

| $`J`$ | $`q`$ | `q_crit_distinct` | $`log10(Delta_{\mathrm{signed}})`$ | $`log10(Delta_{\mathrm{distinct}})`$ | $`log10(N_{\mathrm{distinct}})`$ | Chernoff $`log10(N_{\mathrm{nonneg}})`$ UB |
| --- | --- | --- | --- | --- | --- | --- |
| 128 | $`1/2`$ | 0.258295709633 | $`-2.318114096556`$ | 36.213725348433 | $`-38.019905322417`$ | 12.997433613155 (sparse) |
| 128 | $`1/24`$ | 0.258295709633 | $`-140.453313590652`$ | $`-101.921474145663`$ | 100.115294171679 | 108.169555948743 ($`< 122`$, fails) |
| 128 | $`1/48`$ | 0.258295709633 | $`-178.985153035642`$ | $`-140.453313590652`$ | 138.647133616668 | 143.474808856875 (passes) |
| 256 | $`1/24`$ | 0.182642647833 | $`-242.022150904116`$ | $`-164.958472014137`$ | 162.851262044489 | 182.776853624032 (canonical pass) |
| 953 | $`1/24`$ | 0.094662011130 | $`-627.458232596581`$ | $`-340.576646728806`$ | 337.898583823832 | 460.517052661946 (passes) |

At the canonical $`J = 256 < b_2(M_{640}) = 953`$ benchmark ($`q \le 1/24`$), even the unrescaled distinct spacing clears $`10^{-122}`$ ($`log10(Delta_{\mathrm{distinct},\mathrm{unrescaled}}) = -126.426632569147`$).

We separate two constructive numerical tracks at $`J = 128`$:

1. **Track 1A (Unwarped uniform $`Z[sqrt 2, zeta_9]`$ spectrum, $`q_i in [1/48, 1/24]`$, 128 distinct charges):** Signed spacing is $`10^{-155.583001587163}`$ while sign-quotiented distinct spacing is $`10^{-117.051162142174}`$ ($`log10(N_{\mathrm{distinct}}) = 115.244982168190`$). A deterministic 6-level Wagner meet-in-the-middle search ($`list_{\mathrm{width}} = 512`$) reaches positive de Sitter $`log10(|Lambda|) = -16.464640204182`$ ($`max_n = 9`$), directly illustrating Denef-Douglas NP-hardness of polynomial-time search on uniform-charge spectra.
2. **Track 1B (Warped $`\{3,4,3,4\}`$ Pell-shell $`M_{640}`$ flux spectrum, $`J = 128`$, shells $`d = 0\text{–}81`$, 128 distinct charges $`\le 1/24`$):** Exact 513-bit integer arithmetic (verified bit-for-bit in both Rust `BigUint` and TypeScript `BigInt`) constructs an explicit discrete integer flux vector $`n_* in Z^{128}`$ (`max_n_star = 35`, $`l1_{\mathrm{norm},n,\mathrm{star}} = 1081`$) landing strictly inside $`(0, 10^{-122} M_{\mathrm{Pl}}^4]`$ with zero continuous real fine-tuning:

| Witness Observable | Exact Full Rust and TypeScript Value |
| --- | --- |
| $`b_2(M_{640})`$ | 953 |
| Canonical distinct benchmark $`J`$ ($`q \le 1/24`$) | 256 ($`Delta_{\mathrm{distinct}} = 10^{-164.958472}`$) |
| Track 1B witness channels and depth | 128 channels, shells $`d = 0\text{–}81`$, $`log10(q_{127}) = -63.398377430865`$ |
| Precision bits | 513 |
| Supplied target offset | $`2.846000000000 \times 10^{-123}`$ (explicitly supplied, not predicted) |
| Exact $`10^{-122}`$ integer ceiling | `0xd389b478798234794aff1d108d4` |
| Exact integer residual `delta_int` | `0x3c2a92bdbfc28e7c4627aa8cde1` |
| $`Lambda(n_*)`$ in $`M_{\mathrm{Pl}}^4`$ | $`2.844232581737 \times 10^{-123}`$ |
| $`log10(Lambda(n_*))`$ | $`-122.546034892881`$ |
| Single-quantum flips exiting $`(0, 10^{-122}]`$ | 124 of 128 |
| `zero_free_param_cc_tuning` | `false` |

Three explicit candid caveats apply to Track 1B and are encoded directly in `results-full.json`: first, $`2.846 \times 10^{-123} M_{\mathrm{Pl}}^4`$ is supplied to the solver as the target offset rather than predicted from first principles (`target_offset_is_supplied_not_predicted = true`). Second, descending `isqrt` tractability arises strictly from the geometric $`lambda_R^{-2 d}`$ warped hierarchy down to $`w_{127} \sim 10^{-126.797}`$ (a mixed-radix expansion) and does not solve Denef-Douglas NP-hard uniform subset-sum, as contrasted directly with Track 1A (`tractability_is_geometric_mixed_radix_not_uniform_np_solution = true`). Third, shells $`d = 0\text{–}81`$ assume hidden-throat warped cycles down to $`lambda_R^{-81} \sim 10^{-62}`$ distinct from the $`k = 19`$ electroweak throat (`assumes_hidden_throat_warped_cycles_beyond_k19 = true`). Because the landscape contains $`> 10^{162}`$ distinct vacua at $`J = 256`$, choosing $`n_*`$ replaces continuous fine-tuning with discrete vacuum selection, and `zero_free_param_cc_tuning` remains candidly `false`.

## Part 2 Modular Yukawa Rigidity and Pell Shell Lock

### Binary Tetrahedral 2T Algebraic Minimum vs Empirical PDG Scan

We extend the native 24-cell binary tetrahedral $`2T = \mathrm{SL}(2, 3)`$ modular form ring through weight 7 ($`\dim = 8 = 2 + 2 + 2' + 2''`$) and weight 8 ($`\dim = 9 = 1 + 1' + 1'' + 3 + 3`$), with live $`S`$ and $`T`$ covariance verified across all 9 weight-7 and weight-8 multiplets (18 live $`S`$ and $`T`$ checks) to `weight7_weight8_max_cov_err = 2.131214754360e-14`. Because the up-quark `2 + 1` product $`u_D^c x Q_D = 2' x 2 = 1'' (+) 3`$ carries $`T`$-eigenvalue $`w^2`$ (`1''`), the antisymmetric `2 x 2` singlet contraction in $`M_u`$ must multiply a `1'` ($`w`$) modular form: specifically $`Y_1'^{(4)}`$ at $`k_u = 4`$ (giving $`n_u(4) = 2`$, unlocking $`(4, 8)`$ as a $`dof = +1`$ candidate) and $`Y_1'^{(8)}`$ at $`k_u = 8`$ (never `1''` $`Y_1''^{(8)}`$). A fail-closed matrix-level $`S`$ and $`T`$ covariance audit on $`M_u(tau)`$ and $`M_d(tau)`$ across all 8 `(k, sector)` combinations (16 live `3 x 3` checks) verifies `sector_matrix_st_max_cov_err = 1.784542896900e-14`, and live physical $`\mathrm{SL}(2, Z)`$ invariance (`tau -> tau + 1` and `tau -> -1/tau`) across every winning pair verifies `winners_max_sl2z_dchi2 = 1.929953419300e-11` and `winners_max_sl2z_djcp = 2.428612866368e-17`.

At the frozen de Sitter modulus $`tau_{\mathrm{dS}} = 0.492358674059 + 0.875093916589 i`$ (0 free modulus parameters), we cleanly separate the **exact algebraic minimum** proved in Lean Theorem 2 from the **empirical PDG coupling count**:

1. **Exact algebraic minimum (`algebraic_min_dimless_couplings_combined_ud = 3` dimensionless ratios, 5 total couplings including $`m_t, m_b`$):**
   - $`\det(ubt3 A c g_3) = \det(A) g_3`$ enforces $`g_3 \neq 0`$ and $`\det(A) \neq 0`$ (at least 1 dimensionless ratio per sector).
   - A pure antisymmetric $`2T`$ singlet block forces $`A^H A = |y_1|^2 I_2`$ (`ablation_anti_only_md_over_ms = 1.000000000000`).
   - A single universal operator $`M_u = g_u B, M_d = g_d B`$ forces $`\det[H_u, H_d] = 0.0`$.
   - Removing both off-diagonal doublet columns ($`c_u = c_d = 0`$) forces $`V_{\mathrm{cb}} = 0.0`$, $`V_{\mathrm{ub}} = 0.0`$, $`J_{\mathrm{CP}} = 0.0`$, and $`\det[H_u, H_d] = 0.0`$. Thus at least 1 non-antisymmetric dimensionless ratio per sector plus at least 1 nonzero off-diagonal column across `(u, d)` gives the exact combined algebraic floor of 3 dimensionless ratios.
2. **Empirical PDG fit minimum (`empirical_pdg_min_dimless_couplings_combined_ud = 7` dimensionless ratios, 9 total couplings including $`m_t, m_b`$):**
   Running the exact same unbiased deterministic multi-start operator-norm-scaled Levenberg-Marquardt and Nelder-Mead optimizer (360 Halton starts spanning $`10^{-3}\text{–}10^{+3.5}`$, zero pair-specific seeds) across all 13 overconstrained ($`dof \ge 1`$) pairs in $`\{2, 4, 6, 8\}^2`$ reveals **two** $`\mathrm{SL}(2, Z)`$-covariant $`dof = +1`$ winners achieving $`chi^2 / dof < 2.0`$: symmetric **$`(6, 6)`$** and asymmetric weight-8 partner **$`(4, 8)`$**, whereas covariant **$`(8, 4)`$** (with $`Y_1'^{(8)}`$ and collinear `Y_2'^(7) || Y_2^(3)` columns) fails to reproduce $`J_{\mathrm{CP}}`$ ($`chi^2 = 1200.201544210975`$, $`J_{\mathrm{CP}} = 2.051640717257 \times 10^{-8}`$):

| $`(k_u, k_d)`$ | $`n_u`$ | $`n_d`$ | `n_tot` | `dof_quark` | $`chi^2`$ | $`chi^2 / dof`$ | $`J_{\mathrm{CP}}`$ | `max\|c\|` | $`\mathrm{SL}(2, Z) \vert Delta chi^2\vert`$ | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`(2, 2)`$ | 1 | 2 | 3 | 5 | `1304078.432490420528` | `260815.686498084106` | $`3.010784931435 \times 10^{-9}`$ | 3.21 | $`2.35 \times 10^{-4}`$ (rank-2 $`m_u=0`$) | Fail |
| $`(2, 8)`$ | 1 | 5 | 6 | 2 | 17.952349926291 | 8.976174963146 | $`3.109486816550 \times 10^{-5}`$ | 2.12 | $`1.66 \times 10^{-4}`$ (rank-2 $`m_u=0`$) | Best `dof=2` ($`> 2.0`$) |
| $`(4, 6)`$ | 2 | 4 | 6 | 2 | 36.084139844327 | 18.042069922164 | $`2.956952725191 \times 10^{-5}`$ | 100.94 | $`2.62 \times 10^{-9}`$ | Fail ($`> 2.0`$) |
| $`(4, 8)`$ | 2 | 5 | 7 | 1 | 0.024753978800 | 0.024753978800 | $`3.129380743207 \times 10^{-5}`$ | `9097.93` | $`3.453862196245 \times 10^{-12}`$ | Weight-8 asymmetric partner |
| $`(6, 4)`$ | 3 | 3 | 6 | 2 | `1344.032755414083` | 672.016377707042 | $`6.908024411355 \times 10^{-8}`$ | `149590.59` | $`1.01 \times 10^{-9}`$ | Fail |
| $`(6, 6)`$ | 3 | 4 | 7 | 1 | 0.036211336024 | 0.036211336024 | $`3.109390561678 \times 10^{-5}`$ | 438.29 | $`1.929953419300 \times 10^{-11}`$ | Unique at $`\max(k) \le 6`$ |
| $`(8, 4)`$ | 4 | 3 | 7 | 1 | `1200.201544210975` | `1200.201544210975` | $`2.051640717257 \times 10^{-8}`$ | 10.53 | $`5.78 \times 10^{-9}`$ | Fails $`J_{\mathrm{CP}}`$ under $`Y_1'^{(8)}`$ |
| $`(6, 8)`$ | 3 | 5 | 8 | 0 | `null` | $`N/A (dof \le 0, unoptimized)`$ | `null` | `null` | `null` | Disqualified ($`dof \le 0`$) |
| $`(8, 6)`$ | 4 | 4 | 8 | 0 | `null` | $`N/A (dof \le 0, unoptimized)`$ | `null` | `null` | `null` | Disqualified ($`dof \le 0`$) |
| $`(8, 8)`$ | 4 | 5 | 9 | $`-1`$ | `null` | $`N/A (dof \le 0, unoptimized)`$ | `null` | `null` | `null` | Disqualified ($`dof \le 0`$) |

All three $`dof = 1`$ candidates $`(4, 8)`$, $`(6, 6)`$, and $`(8, 4)`$ are exported with full parameter vectors (`opt_4_8_best_params`, `opt_6_6_best_params`, `opt_8_4_best_params`) and independently re-evaluated to $`< 1 \times 10^{-7}`$ with live $`\mathrm{SL}(2, Z)`$ invariance checks in TypeScript. Thus $`(6, 6)`$ is unique specifically at **minimal maximum weight $`\max(k_u, k_d) \le 6`$** (and symmetric $`k_u = k_d`$), while permitting weight 8 introduces the asymmetric $`dof = +1`$ partner $`(4, 8)`$ with $`O(9098)`$ couplings (`opt_6_6_max_abs_coupling = 438.289970701213`, `opt_4_8_max_abs_coupling = 9097.926560065742`). Because 7 continuous quark ratios remain fitted superpotential parameters, `zero_free_param_sm_yukawas` remains candidly `false`.

### Unique Integer k19 Warp Shell Lock and UV Anchor Sensitivity

Using the reduced Planck UV anchor $`Lambda_{\mathrm{IR}}(k) = M_{\mathrm{Pl},\mathrm{red}} * lambda_R^{-k}`$ with $`M_{\mathrm{Pl},\mathrm{red}} = 2.435323200000 \times 10^{18}`$ GeV and exact Pell warp factor $`lambda_R = 3 + 2 sqrt 2 = \exp(arccosh 3) = 5.828427124746`$, shells $`k = 16\text{–}22`$ cleanly separate **hard experimental exclusions** ($`k \ge 20`$, excluded by PDG EWPT `S, T` $`Lambda_{\mathrm{IR}} \ge 2575.6\,\mathrm{GeV}`$ and LHC KK-gluon $`Lambda_{\mathrm{IR}} \ge 1746.5\,\mathrm{GeV}`$, $`m_{\mathrm{KK}} \ge 4279\,\mathrm{GeV}`$) from the **empirical naturalness criterion** ($`k \le 18`$, not experimentally excluded, but paying a $`lambda_R^2 = 33.970562748477`$ fine-tuning jump per shell):

| Shell $`k`$ | $`Lambda_{\mathrm{IR}}`$ (GeV) | $`m_{\mathrm{KK}}`$ (GeV) | `S_tree` | $`Delta_{\mathrm{BG}}`$ | Classification under `M_Pl_red` |
| --- | --- | --- | --- | --- | --- |
| 18 | `40423.315746732587` | `99037.123579494844` | 0.000699332818 | `7782.706773542944` | Not excluded, naturalness-disfavored (`33.97x` jump) |
| 19 | `6935.544509959519` | `16992.084049400823` | 0.023756729382 | 229.101496821445 | Unique viable shell under `M_Pl_red` |
| 20 | `1189.951313024531` | `2915.380716910101` | 0.807029466158 | 6.744118386196 | Hard excluded by PDG EWPT `S, T` and LHC KK-gluon |

**UV-anchor sensitivity:** Replacing `M_Pl_red` with the unreduced Planck mass $`M_{\mathrm{Pl}} = sqrt(8 pi) M_{\mathrm{Pl},\mathrm{red}} = 1.220889998197 \times 10^{19}`$ GeV shifts $`Lambda_{\mathrm{IR}}(19)`$ to `34769.663937252670` GeV ($`> 15`$ TeV) and moves $`k = 20`$ to `5965.531213323145` GeV, shifting the unique viable integer shell from `[19]` to `[20]`. Coupled Goldberger-Wise, Chern-Simons, and 5D Casimir stabilization at coprime 24-cell triple $`(9, 4, 2)`$ locks $`r_{\mathrm{star}} = 19.015430870901`$ ($`k_{\mathrm{star},\mathrm{tot}} = 19`$, 5 coprime $`k = 19`$ locks across `1092` triples). Because both the UV anchor and the discrete topological triple $`(9, 4, 2)`$ are external inputs, `zero_free_param_k19_from_bare_geometry` remains candidly `false`.

## Part 3 Multi Cohort Human Meta Analysis and IRB Sequential Design

### Cryptographic Pin Verification and Exact Subject Deduplication

All 8 canonical live real-human JSON archives under `note/data/eeg/` are verified from disk by FIPS 180-4 SHA-256 in both Rust and TypeScript (`all_8_pins_verified = true`):

| Archive | Subjects | SHA-256 Pin |
| --- | --- | --- |
| `ds004370-intracranial-ecog.json` | 7 | `f15a6d5a9fee4d2565e328a6ac4a227bf8af1b766c76e518b3191ffad23bb89e` |
| `ds004370-intracranial-ccep.json` | 7 | `0c4d2ecbdeab2ae486cab4192f8312500947ee92c6e50e09250de89bb73741b0` |
| `ds005620-tms-pci.json` | 12 | `3b09cb19040c05de95458ac64f341fcb02b83ffe351d0dbddeaec62b9188d054` |
| `ds005620-propofol-full-cov.json` | 19 | `5403b93462c79359bac7f324c1d10bd421bf1638d852fbb958f14861f0e22111` |
| `ds004541-clinical-anesthesia.json` | 7 | `3823b598a7b34e9a83e40c52891c1ffe5bc4fa9118887a03dedf69bff9eb142e` |
| `sleep-edfx-within-subject.json` | 12 | `d8dc64283d93cba3f04ddbfc2c3e7d726e50479e021829c7c99f33425f54358f` |
| `ds002721-affective-full.json` | 31 | `9b7c4352ef0474d7bba74a42ae3e7f981df5e8a64d1e545c2d1374f65eb0387b` |
| `ds003751-dens-affective.json` | 18 | `126e7a48f225640894d9c3a45bcc1e5b9bee28cf879ac07b74ddb35d99b8b735` |

Programmatic subject-ID deduplication maps 113 raw records into 94 unique humans (45 unique consciousness, 49 unique affective) after removing exact within-dataset overlaps (7 shared patients across `ds004370` ECoG/CCEP, 12 shared subjects across `ds005620` resting/TMS). The two perturbation cohorts (`ds004370` CCEP $`N = 7`$ and `ds005620` TMS-EEG $`N = 12`$) have 0 overlap and form $`N_{\mathrm{indep}} = 19`$ independent humans.

### Disjoint Perturbation LOPO Cross Validation and Meta Analysis

Both independent perturbation cohorts exceed 0.91 out-of-sample Leave-One-Patient-Out (LOPO) ROC AUC and combine cleanly under Fisher, Stouffer, and exact midrank stratified joint sign-flip permutation ($`2^7 * 2^{12} = 524288`$ exact configurations, zero Monte Carlo):

| Cohort or Combined Test | $`N`$ | Awake vs Unconscious | Exact one-sided $`p`$ ($`awake > unconscious`$) | LOPO ROC AUC | LOPO Unpaired Acc (Youden) |
| --- | --- | --- | --- | --- | --- |
| `ds004370` CCEP $`16\,\mathrm{ms}`$ | 7 | 15.613391304348 vs 12.749200828157 (7/7) | 0.007812500000 | 0.816326530612 | 0.785714285714 |
| `ds004370` CCEP $`32\,\mathrm{ms}`$ | 7 | 13.556705627706 vs 10.453194805195 (7/7) | 0.007812500000 | 0.938775510204 | 0.857142857143 |
| `ds005620` TMS-EEG full | 12 | 23.858325681053 vs 9.347176308540 ($`11/12`$) | 0.000732421875 | 0.923611111111 | 0.958333333333 |
| `ds005620` TMS-EEG $`40\,\mathrm{ms}`$ | 12 | 19.429229797980 vs 7.750820707071 ($`11/12`$) | 0.000732421875 | 0.916666666667 | 0.958333333333 |
| `ds005620` TMS-EEG clean10 | 10 | 26.405036730946 vs 8.872355371901 (10/10) | 0.000976562500 | 1.000000000000 | 1.000000000000 |
| Fisher combined ($`\mathrm{df} = 4`$) | 19 | $`chi^2 = 24.142368283942`$ | $`7.479391560729 \times 10^{-5}`$ | Disjoint meta | $`N = 7 + 12`$ |
| Equal-weight Stouffer | 19 | $`Z = 3.959174748385`$ | $`3.760459664781 \times 10^{-5}`$ | Disjoint meta | $`w_1^2 + w_2^2 = 1`$ |
| $`N`$-weighted Stouffer | 19 | $`Z = 3.995849856045`$ | $`3.223129063945 \times 10^{-5}`$ | Disjoint meta | $`w_1 = 0.606977`$, $`w_2 = 0.794719`$ |
| Exact stratified perm (one-sided) | 19 | `4 / 524288` ($`T_{\mathrm{obs}} = 3.743057733509`$) | $`7.629394531250 \times 10^{-6}`$ | Two-sided `8 / 524288` | $`p_{\mathrm{two}} = 1.525878906250 \times 10^{-5}`$ |

Modality-separated resting consciousness and affective summaries remain strictly unpooled from perturbation cohorts: `ds004370` resting ECoG (same 7 patients: bipolar `U_whole` 0.160382452712 awake vs 0.0 propofol, $`p_{\mathrm{gt}} = 0.054687500000`$ bipolar, 0.023437500000 monopolar), `ds005620` resting scalp ($`N = 19`$, overlapping all 12 TMS subjects: 0/19 positive `U_whole`, raw margin $`p_{\mathrm{gt}} = 1.907348632812 \times 10^{-5}`$), `ds004541` anesthesia ($`N = 7`$: baseline-to-LOC $`p_{\mathrm{gt}} = 0.039062500000`$, LOPO AUC 0.775510204082, ROC not yet rebounded $`p_{\mathrm{gt}} = 0.812500000000`$), `sleep-edfx` ($`N = 12`$: $`p_{\mathrm{gt}} = 0.000244140625`$, LOPO AUC 1.000000000000), and independent affective scalp meta ($`N_{\mathrm{indep}} = 49`$: beta-gamma valence $`Stouffer Z = 3.400871190044`$, $`p_{\mathrm{gt}} = 0.000335857357`$, candid null FAA $`Z = 0.157311735959`$, $`p_{\mathrm{gt}} = 0.437499585730`$, null EMG control $`p_{\mathrm{two}} = 1.000000000000`$).

### IRB Ready 3 Stage O'Brien Fleming Design and Small Sample Qualification

Recursive 3-stage Brownian-motion Gauss-Legendre quadrature at information fractions `(1/3, 2/3, 1)` certifies exact **asymptotic known-variance Gaussian $`z`$-test** operating characteristics (`fwer_abs_err = 1.387778780781e-17`, 64-vs-128pt error $`9.714451465470 \times 10^{-17} << 10^{-6}`$), with BOTH `EXP-34` and `EXP-35` evaluated at their own protocol-specific drifts (both efficacy-only and with non-binding futility $`CP < 0.15`$):

| Sequential Design Parameter | Exact Value |
| --- | --- |
| Operating regime | `asymptotic_known_variance_gaussian_z_design` |
| O'Brien-Fleming constant $`C_{\mathrm{OBF}}`$ | 2.004035578614 |
| Efficacy bounds $`(z_1, z_2, z_3)`$ | `(3.471091442335, 2.454432296993, 2.004035578614)` |
| Incremental alpha $`(alpha_1, alpha_2, alpha_3)`$ | `(0.000518347451, 0.013801771438, 0.035679881110)` ($`sum = 0.050000000000`$) |
| Non-binding futility bounds ($`CP < 0.15`$) | `(-1.767636808268, 0.387609778384)` ($`FWER_{\mathrm{binding}} = 0.027915186728`$) |
| `EXP-34` ($`d = 0.65`$, $`N_{\mathrm{max}} = 27`$, looks $`9, 18, 27`$, $`delta = 3.377499074759`$) | Power 0.917911510413 (eff-only, $`E[N] = 20.843680718812`$), 0.917103558894 (with futility, $`E[N] = 20.762502597468`$) |
| `EXP-35` ($`d = 1.50`$, $`N_{\mathrm{max}} = 12/arm`$, looks $`4, 8, 12`$, $`delta = 3.674234614175`$) | Power 0.954191345894 (eff-only, $`E[N/arm] = 8.813984662855`$), 0.953630591884 (with futility, $`E[N/arm] = 8.795732919706`$) |
| `prospective_clinical_exp34_exp35_completed` | `false` |

**Small-sample Student-$`t`$ and exact Wilcoxon Stage-1 qualification:** Under exact nonparametric tests, Stage-1 efficacy rejection at $`alpha_1 = 0.000518347451`$ is mathematically impossible for both protocols because the minimum achievable two-sided exact Wilcoxon $`p`$-values are $`2 / 2^9 = 0.003906250000`$ for `EXP-34` ($`n_1 = 9`$) and $`2 / C(8, 4) = 2 / 70 = 0.028571428571`$ for `EXP-35` ($`n_1 = 4/arm`$). Stage 1 therefore serves strictly as a safety, futility, and parametric check, while exact Wilcoxon efficacy rejection becomes achievable at Stage 2 ($`7.629394531250 \times 10^{-6}`$ for `EXP-34` at $`n_2 = 18`$ and 0.000155400155 for `EXP-35` at $`n_2 = 8/arm`$, both $`<< alpha_2 = 0.013801771438`$). Under unknown-variance Student-$`t`$ sampling at the final OBF critical boundary, `EXP-35` retains 0.932961637621 power at $`n = 12/arm`$, whereas `EXP-34` dips slightly to 0.892627113707 at $`N_{\mathrm{max}} = 27`$ and requires $`N_{\mathrm{max}} = 30`$ (looks $`10, 20, 30`$) for $`\ge 90\%`$ unknown-variance Student-$`t`$ power.

## Lean 4.35.0 Formal Theorems

All five public headline theorems in `code/proof/Vibe/DiscreteFluxCCLandscapeModularRigidityAndClinicalMetaAudit.lean` (`@[expose] public section`) verify with zero `sorry`, zero custom axioms, and zero warnings:

1. `thm_fcy_bousso_polchinski_m640_flux_density_below_1e122` proves constructively for `piVal in (3.14, 3.15)` that $`256 < 953`$, exact $`J = 2`$ unrescaled spacing `1 / pi`, exact distinct-level reciprocity, $`Delta_{\mathrm{distinct}}(256, 1/24) < 10^{-156} < 10^{-125} < 10^{-122}`$ and $`N_{\mathrm{distinct}}(256, 1/24) > 10^{153} > 10^{122}`$ after $`2^{256}`$ quotienting, $`Delta_{\mathrm{distinct}}(128, 1/48) < 10^{-139}`$ and $`N_{\mathrm{distinct}}(128, 1/48) > 10^{135}`$, and the candid failure contrast $`Delta_{\mathrm{distinct}}(128, 1/24) > 10^{-103}`$ and $`N_{\mathrm{distinct}}(128, 1/24) < 10^{102}`$.
2. `thm_fcy_2t_modular_yukawa_min_continuous_parameter_rigidity` proves $`\det(ubt3 A c g_3) = \det(A) g_3`$, single-operator $`C_1 = 0`$, antisymmetric singlet $`A^H A = |y_1|^2 I_2`$, block-diagonal $`c_u = c_d = 0`$ row-2 vanishing and $`\det C_0 = 0`$, exact algebraic combined floor $`1 + 1 + 1 = 3`$, and discrete-weight `dof` counts ($`dof(4, 8) = dof(6, 6) = dof(8, 4) = 1`$ vs 0 and $`-1`$, with $`n_u(4) = 2`$ via $`Y_1'^{(4)}`$).
3. `thm_fcy_warp_shell_k19_unique_integer_diophantine_intersection` proves $`k = 19`$ is unique inside $`[2575.6, 15000]`$ and $`[1746.5, 15000]`$ under `M_Pl_red` ($`Lambda_{\mathrm{IR}}(18) > 40423`$, $`6935 < Lambda_{\mathrm{IR}}(19) < 6936`$, $`Lambda_{\mathrm{IR}}(20) < 1190`$, $`lambda_R^2 > 33`$), and proves the UV-anchor shift to $`k = 20`$ ($`5965 < Lambda_{\mathrm{IR},\mathrm{unred}}(20) < 5966`$, $`Lambda_{\mathrm{IR},\mathrm{unred}}(19) > 34769`$) under unreduced $`M_{\mathrm{Pl}}`$.
4. `thm_fcy_stouffer_and_obrien_fleming_familywise_error_control` proves Stouffer weight normalization $`w_1^2 + w_2^2 = 1`$, O'Brien-Fleming scaling $`z_1 > z_2 > z_3 > 0`$, binding-futility dominance $`b_1 + b_2 + b_3 \le a_1 + a_2 + a_3 \le 0.05`$ conditional on quadrature-certified stage alphas (certified numerically to $`9.71 \times 10^{-17}`$ by 64/128-pt Gauss-Legendre quadrature in Rust and TypeScript), and exact Stage-1 finite-sample Wilcoxon impossibility ($`2 / C(8, 4) = 1/35 > 0.00052`$ and $`2 / 2^9 = 1/256 > 0.00052`$).
5. `thm_fcy_cc_yukawa_k19_and_prospective_clinical_tier_c_honesty` proves constructively via explicit countermodels `fcyCountermodelA` and `fcyCountermodelB` sharing identical third-person invariants that no function of the third-person invariants alone can determine CC vacuum selection, continuous Yukawa couplings, UV-anchor shell choice, or prospective clinical enrollment.

## Candid Epistemic Boundary Ledger

| Boundary Flag | Status | Reason |
| --- | --- | --- |
| `discrete_bp_cc_window_realized` | `true` | Exact $`J = 256`$ distinct density $`10^{-164.96}`$ plus 513-bit warped witness $`2.844232581737 \times 10^{-123} M_{\mathrm{Pl}}^4`$ |
| `minimal_max_weight_6_2t_unique_overconstrained` | `true` | $`(6, 6)`$ is unique at $`\max(k_u, k_d) \le 6`$ ($`chi^2 = 0.0362`$), while weight 8 admits covariant $`(4, 8)`$ ($`chi^2 = 0.0248`$) and covariant $`(8, 4)`$ fails $`J_{\mathrm{CP}}`$ ($`chi^2 = 1200.20`$) |
| `warp_shell_k19_diophantine_unique_under_m_pl_red` | `true` | $`k = 19`$ is unique under `M_Pl_red` ($`k \ge 20`$ hard excluded, $`k \le 18`$ naturalness-disfavored, $`M_{\mathrm{Pl}}`$ shifts to $`k = 20`$) |
| `multicohort_human_meta_and_obf_irb_ready` | `true` | $`N_{\mathrm{indep}} = 19`$ disjoint perturbation meta ($`p_{\mathrm{one}} = 7.629 \times 10^{-6}`$, $`p_{\mathrm{two}} = 1.526 \times 10^{-5}`$) plus protocol-specific OBF IRB bounds |
| `zero_free_param_cc_tuning` | `false` | Discrete vacuum selection across $`> 10^{162}`$ distinct vacua replaces continuous tuning |
| `zero_free_param_sm_yukawas` | `false` | 7 continuous quark ratios remain fitted superpotential parameters at frozen $`tau_{\mathrm{dS}}`$ |
| `zero_free_param_k19_from_bare_geometry` | `false` | Depends on UV anchor (`M_Pl_red` vs $`M_{\mathrm{Pl}}`$) and discrete Chern-Simons flux triple $`(9, 4, 2)`$ |
| `prospective_clinical_exp34_exp35_completed` | `false` | Prospective human enrollment for `EXP-34` and `EXP-35` has not occurred |
