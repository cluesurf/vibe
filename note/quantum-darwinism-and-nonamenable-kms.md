# Rule-Grown Quantum Darwinism and Non-Amenable KMS Thermodynamics

This note presents a strictly deterministic unitary analysis and Lean 4 formalization of three coupled structures on the 4D hyperbolic honeycomb $`\{3,4,3,4\}`$ and its 3D $`\{4,3,4\}`$ horosphere husk: autonomous rule-grown Quantum Darwinism across disjoint outward bulk cones, exact discrete Kubo-Martin-Schwinger (KMS) and Jarzynski-Crooks fluctuation thermodynamics with suppressed Poincare recurrence, and dynamic 3D horosphere column-sum husk closure across the exact $`24 = 6 + 18`$ port split.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/quantum-darwinism-and-nonamenable-kms.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/quantum-darwinism-kms-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/QuantumDarwinismAndNonamenableKMS.lean`
- Fail-closed mutated verification suite: `test/verify/quantum-darwinism-and-nonamenable-kms.ts`
- Technical dossier: `note/quantum-darwinism-and-nonamenable-kms.md`

## Epistemic Scope Boundaries

Three epistemic tiers are kept strictly separate.

1. **Tier A (Exact Algebraic and Finite-Spectrum Unitary Identities):** Exact $`M`$-branch controlled-unitary reduced density matrix redundancy over any commutative star-ring (`thm_qdk_pointer_branching_reduced_density_redundancy`), finite-spectrum entropy bounds, bipartite/tripartite pure-state Schmidt-spectrum entropy equality $`H(S F) = H(E')`$ deriving $`I(S : F) + I(S : E') = 2 H(S)`$, and direct spectral-entropy plateau/jump proofs on `pointerRhoS`, `pointerRhoF`, and `pointerRhoSF` (`thm_qdk_pure_state_darwinism_conservation_and_plateau`), exact discrete spectral KMS ratio $`G_>(\omega) / G_<(\omega) = \exp(\beta \omega)`$, quantum FDT ratio $`S_{\mathrm{sym}} / \chi'' = coth(\beta \omega / 2)`$, Crooks detailed fluctuation relation, and Jarzynski equality (`thm_qdk_discrete_kms_ratio_and_jarzynski_crooks`), together with unconditional $`\{3,4,3,4\}`$ shell growth $`N_D \ge 18^D`$ and the discrete 1-hop causal wall-return lower bound $`t_{\mathrm{return}} \ge 2 D_{\mathrm{max}}`$ (`thm_qdk_nonamenable_shell_growth_and_wall_return_bound`), hold unconditionally.
2. **Tier B (Explicit Local Unitary Branching, Matrix-Exponential KMS, Rooted Branching Trees, and Effective Radial Horosphere Coupling):** Autonomous Quantum Darwinism plateaus ($`d_S = 2, M = 6`$ and $`d_S = 3, M = 4`$), imperfect-angle and inter-branch crosstalk degradation curves, deterministic global scrambled negative controls (`U_scram`), computational-basis complex matrix-exponential KMS continuation $`C_>(t - i \beta) = C_<(t)`$, equal-depth rooted non-amenable branching tree survival ($`b = 3, D_{\mathrm{max}} = 5`$, 364 sites, and $`b = 18, D_{\mathrm{max}} = 2`$, 343 sites) and exact Cartier-Foata $`\{3,4,3,4\}`$ shell-weighted radial adjacency compared against equal-depth 1D Euclidean lines and a 3D reflecting box, and live 3D $`\{4,3,4\}`$ horosphere column-sum closure with the 18 transverse bulk ports reduced to one effective symmetric radial bulk channel per 3D site (`thm_qdk_horosphere_port_split_and_unitary_flux_continuity`) are simulated under explicit strictly unitary local gates ($`U^{\dagger}U = I`$ certified $`< 10^{-13}`$, zero hand-inserted collapse, zero PRNGs).
3. **Tier C (Open Continuum Extensions):** Spontaneous emergence of pointer-basis selection without specified local branching couplings, infinite-volume interacting many-body KMS equilibrium states on loopy $`\{3,4,3,4\}`$ graphs beyond finite-spectrum exact identities and finite-depth tree/shell models, and general analytic non-Markovian error bounds for arbitrary interacting 18-channel 4D bulk Hamiltonians remain open.

## Autonomous Rule-Grown Quantum Darwinism

A persistent quantum pointer system $`S`$ interacts strictly unitarily with $`M`$ disjoint outward $`\{3,4,3,4\}`$ bulk branches $`F_1, \text{–}., F_M`$ with zero hand-inserted classical collapse. Two local pointer dimensions are verified live:
- Qubit pointer system ($`d_S = 2`$, $`M = 6`$, Hilbert dimension 128, initial state $`\sqrt{0}.65 |0\rangle + \sqrt{0}.35 e^{i 0.7} |1\rangle`$, $`H(S) = 0.934068`$ bits) coupled via local controlled-$`R_y(2\theta)`$ gates.
- Qutrit flux-loop pointer system ($`d_S = 3`$, $`M = 4`$, Hilbert dimension 243, initial state $`\sqrt{0}.50 |0\rangle + \sqrt{0}.30 e^{i 0.5} |1\rangle + \sqrt{0}.20 e^{-i 0.9} |2\rangle`$, $`H(S) = 1.485475`$ bits) coupled via exact local $`SUM_3`$ gates $`|s, b\rangle \to |s, (b + s) mod 3\rangle`$.

Exact reduced density matrices $`\rho_S`$, $`\rho_{F_k}`$, and $`\rho_{S F_k}`$ are diagonalized with a self-certifying complex Hermitian Jacobi eigensolver ($`\lVert H V - V \mathrm{diag}(E) \rVert_F < 10^{-14}`$), cross-checked directly against Schmidt-complement purity ($`|H(S F_1) - H(E')| < 10^{-15}`$) and pure-state antisymmetric conservation ($`\max |I(S : F_k) + I(S : E \ F_k) - 2 H(S)| < 10^{-15}`$). Classical accessible information $`\chi_{\mathrm{opt}}(S : F_k)`$ and quantum discord $`D_{\mathrm{opt}}(S : F_k) = I(S : F_k) - \chi_{\mathrm{opt}}(S : F_k)`$ are computed both in the pointer basis and over a deterministic Bloch-sphere projective scan ($`13 \times 16`$ full grid).

| Regime ($`d_S`$, $`M`$) | $`H(S)`$ (bits) | $`I(S : F_1)`$ | $`\langle I(S : F_1)\rangle`$ | $`D_{\mathrm{opt}}(S : F_1)`$ | $`D_{\mathrm{opt}}(S : F_{M-1})`$ | `I(S : E)` | $`R_{0.05}`$ | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Qubit ideal disjoint $`\{3,4,3,4\}`$ ($`\theta = \pi/2`$) | 0.9341 | 0.9341 | 0.9341 | $`2.2 \times 10^{-16}`$ | $`2.2 \times 10^{-16}`$ | 1.8681 | 6.0 | Exact classical plateau |
| Qutrit ideal $`SUM_3`$ ($`d_S = 3, M = 4`$) | 1.4855 | 1.4855 | 1.4855 | 0.0000 | 0.0000 | 2.9710 | 4.0 | Exact classical plateau |
| Imperfect branching ($`\theta = 0.35 \pi`$) | 0.9340 | 0.7895 | 0.7895 | 0.0002 | 0.1447 | 1.8680 | 3.0 | Degraded redundancy |
| Imperfect branching ($`\theta = 0.22 \pi`$) | 0.9042 | 0.4993 | 0.4993 | 0.0207 | 0.4256 | 1.8084 | 2.0 | Rising discord |
| Imperfect branching ($`\theta = 0.12 \pi`$) | 0.6278 | 0.2571 | 0.2571 | 0.0535 | 0.4242 | 1.2555 | 2.0 | Weak imprinting |
| Inter-branch crosstalk ($`g_{\mathrm{cross}} = 0.25`$) | 0.9341 | 0.6172 | 0.5034 | 0.0000 | 0.3169 | 1.8681 | 2.0 | Eroded plateau |
| Inter-branch crosstalk ($`g_{\mathrm{cross}} = 0.55`$) | 0.9341 | 0.1406 | 0.0655 | 0.0000 | 0.7935 | 1.8681 | 2.0 | Crosstalk kills $`k = 1`$ |
| Scrambled global control (`U_scram`, 0 PRNG) | 0.9901 | 0.0767 | 0.0487 | 0.0186 | 0.9649 | 1.9802 | 2.0 | Page-like anti-redundant S-curve |

Three physical boundaries emerge cleanly:
1. Under ideal disjoint branching, $`I(S : F_k) = H(S)`$ and $`D_{\mathrm{opt}}(S : F_k) = 0`$ hold across every proper subset $`1 \le k < M`$, with the quantum correlation jump $`H(S) \to 2 H(S)`$ confined strictly to $`k = M`$.
2. Partial-overlap branching ($`\theta < \pi/2`$) degrades single-branch mutual information smoothly ($`0.9341 \to 0.7895 \to 0.4993 \to 0.2571`$ bits) and raises quantum discord across proper subsets. Environment-only inter-branch crosstalk ($`g_{\mathrm{cross}} > 0`$) leaves $`H(S)`$ strictly invariant (no-signaling) while collapsing subset-averaged single-branch information ($`0.9341 \to 0.5034 \to 0.0655`$ bits) and driving $`k = 5`$ discord to 0.7935 bits.
3. Under the deterministic 6-layer global scrambling unitary `U_scram`, small fragments carry nearly zero information ($`\langle I(S : F_1)\rangle = 0.0487`$ bits, 4.9% of $`H(S)`$, and $`\langle I(S : F_2)\rangle = 0.2513`$ bits), reproducing a Page-like anti-redundant S-curve with midpoint $`\langle I(S : F_3)\rangle = H(S) = 0.9901`$ bits and zero classical plateau.

## Non-Amenable KMS Thermodynamics and Bath Relaxation

Exact spectral KMS, computational-basis complex matrix-exponential KMS continuation, quantum FDT, Crooks detailed fluctuation, and Jarzynski identities are evaluated on a 16-dimensional coupled 4-spin system-plus-bath Hamiltonian ($`H_A`$, Jacobi residual $`3.81 \times 10^{-15}`$) with Hermitian probe $`A = Z_0 + 0.5 X_0`$, an asymmetric finite-time unitary quench $`U_F = \exp(-i 0.55 H_{\mathrm{mid}}) \exp(-i 0.45 H_A)`$ ($`\lVert U_F^{\dagger} U_F - I \rVert_F = 1.53 \times 10^{-14}`$, microreversibility error $`4.44 \times 10^{-16}`$), and a symmetric spectrum-preserving spin-flip quench ($`Z_A = Z_B`$, $`\Delta F = 0`$).

In the computational basis, $`\rho_\beta = \exp(-\beta H_A) / \mathrm{Tr}(\exp(-\beta H_A))`$, $`U_{\mathrm{real}}(\pm t) = \exp(\pm i H_A t)`$, and $`U_{\mathrm{shift}}(\pm) = \exp(\pm(\beta + i t) H_A)`$ are computed directly via scaling-and-squaring complex matrix exponentials (order 18, independent of eigendecomposition). Both $`C_>(t - i \beta) = \mathrm{Tr}(\rho_\beta U_{\mathrm{shift}}(+) A U_{\mathrm{shift}}(-) A)`$ and $`C_<(t) = \mathrm{Tr}(\rho_\beta A U_{\mathrm{real}}(t) A U_{\mathrm{real}}(-t))`$ are evaluated by full $`16 \times 16`$ matrix multiplication and trace across $`t \in \{0.0, 0.5, \text{–}., 5.0\}`$, and spectral weights are extracted from $`V_A^{\dagger} \rho_\beta V_A`$. Perturbing $`\rho_\beta`$ to a non-Gibbs density matrix $`\rho' = 0.75 \rho_\beta + 0.25 |0\rangle\langle0|`$ breaks eigenbasis diagonality, spectral KMS, and matrix-exponential continuation immediately (verified live in Mutant `QDK-M05`).

| Inverse Temp $`\beta`$ | Transitions | $`Z`$ MatExp Diff | Spectral KMS Rel Err | Quantum FDT Rel Err | Matrix-Exp KMS Err | Asym Jarzynski Err | Asym Crooks Rel Err | Entropy Prod $`\Sigma`$ | Sym Crooks Rel Err |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.5 | 120 | $`4.95 \times 10^{-16}`$ | $`5.46 \times 10^{-15}`$ | $`8.63 \times 10^{-14}`$ | $`1.41 \times 10^{-14}`$ | $`3.77 \times 10^{-15}`$ | $`4.76 \times 10^{-13}`$ | 0.0507 | $`6.26 \times 10^{-15}`$ |
| 1.0 | 120 | $`1.83 \times 10^{-15}`$ | $`8.13 \times 10^{-15}`$ | $`8.20 \times 10^{-14}`$ | $`1.41 \times 10^{-14}`$ | $`4.00 \times 10^{-15}`$ | $`4.76 \times 10^{-13}`$ | 0.1567 | $`5.97 \times 10^{-15}`$ |
| 2.0 | 120 | $`4.56 \times 10^{-15}`$ | $`3.09 \times 10^{-14}`$ | $`7.69 \times 10^{-14}`$ | $`7.30 \times 10^{-14}`$ | $`7.99 \times 10^{-15}`$ | $`4.74 \times 10^{-13}`$ | 0.4436 | $`6.34 \times 10^{-15}`$ |

Real-time probe survival $`P_0(t)`$ over $`T = 60`$ discrete $`c = 1`$ staggered unitary beats ($`\theta_0 = 0.65`$, $`\theta_{\mathrm{bulk}} = 0.44 \pi`$) isolates genuine non-amenable branching dilution at **identical finite depth $`D_{\mathrm{max}}`$** far past wall reflection ($`t \in [24, 60] > 2 D_{\mathrm{max}}`$). Each parent node $`u`$ at depth $`d`$ couples unitarily to the normalized symmetric child mode $`|w_u\rangle = (1/\sqrt{b}) \sum_c |child(u, c)\rangle`$ while deterministic site phases $`\exp(i \varphi_x)`$ ($`\varphi_0 = 0`$, identical formula for $`b > 1`$ and $`b = 1`$) break $`s`$-wave recombination across the $`b - 1`$ transverse modes at every branching vertex. Separately, the exact Cartier-Foata $`\{3,4,3,4\}`$ cusp shell counts $`N = [1, 18, 330, 6034, 110298, 2016114, 36851978]`$ ($`N_{D+1} \ge 18 N_D`$) build the exact $`6 \times 6`$ radial adjacency $`H_{\mathrm{CF}}[d, d+1] = \sqrt{N_{d+1} / N_d}`$ (Jacobi residual $`9.17 \times 10^{-15}`$), whose spectral radius 7.70084 exceeds the equal-depth 1D Euclidean line 1.80194 by $`4.2736\times > \sqrt{18}`$.

| Bath Geometry (Identical-Depth Comparisons) | Sites | Norm Drift | Late Mean $`P_0`$ ($`t \in [24, 60]`$) | Late Peak $`P_0`$ ($`t \in [24, 60]`$) | Revival Suppression vs Equal-Depth 1D |
| --- | --- | --- | --- | --- | --- |
| Rooted non-amenable tree ($`b = 3, D_{\mathrm{max}} = 5`$, phased) | 364 | $`1.51 \times 10^{-14}`$ | 0.01554 | 0.04016 | $`21.26\times`$ peak, $`20.17\times`$ mean |
| Equal-depth 1D Euclidean line ($`b = 1, D_{\mathrm{max}} = 5`$, same phases) | 6 | $`6.66 \times 10^{-16}`$ | 0.31345 | 0.85383 | $`1.00\times`$ baseline (max step $`+0.4323`$) |
| Coherent $`s`$-wave $`b = 3`$ tree ($`D_{\mathrm{max}} = 5`$, $`phaseMix = 0`$) | 364 | $`1.98 \times 10^{-14}`$ | 0.31279 | 0.81790 | matches 1D coherent line to $`3.00 \times 10^{-15}`$ |
| Truncated $`b = 3`$ tree ($`D_{\mathrm{wall}} = 3`$ vs $`D_{\mathrm{max}} = 5`$, phased) | 40 | $`5.55 \times 10^{-15}`$ | wall echo | post-wall diff 0.1840 | 0.0 diff for $`t \le 6`$, first diff tick $`7 \ge 2 D_{\mathrm{wall}}`$ |
| Literal $`\{3,4,3,4\}`$ cusp tree ($`b = 18, D_{\mathrm{max}} = 2`$, phased) | 343 | $`1.49 \times 10^{-14}`$ | 0.00989 | 0.02930 | $`33.41\times`$ peak, $`54.16\times`$ mean |
| Equal-depth 1D Euclidean line ($`b = 1, D_{\mathrm{max}} = 2`$, same phases) | 3 | $`6.66 \times 10^{-16}`$ | 0.53542 | 0.97899 | $`1.00\times`$ baseline |
| Reflecting 3D Euclidean cubic box ($`5 \times 5 \times 5`$, $`\theta_0 = 0.35`$) | 125 | $`7.55 \times 10^{-15}`$ | oscillatory | 0.96937 | strong 3D finite-box revivals (step $`+0.2552`$) |

Two sharp physical boundaries emerge from these equal-depth tests:
1. At fixed depth $`D_{\mathrm{max}} = 5`$ ($`6\times`$ past wall reflection $`2 D_{\mathrm{max}} = 10`$) and $`D_{\mathrm{max}} = 2`$ ($`15\times`$ past $`2 D_{\mathrm{max}} = 4`$), non-amenable exponential branching suppresses late-time peak revivals by $`21.26\times`$ ($`b = 3`$) and $`33.41\times`$ ($`b = 18`$) relative to 1D Euclidean lines of the exact same depth and site-phase law.
2. Transverse phase mixing across the $`b - 1`$ branching modes is strictly necessary for post-wall suppression: setting $`phaseMix = 0`$ traps the 364-site $`b = 3`$ tree inside the 1D coherent $`s`$-wave subspace, matching the 1D chain to $`3.00 \times 10^{-15}`$ and restoring 0.8179 wall revivals, while truncating the phased $`b = 3`$ tree at $`D_{\mathrm{wall}} = 3`$ confirms exact causal agreement for $`t \le 2 D_{\mathrm{wall}} = 6`$ (0.0 diff) with first divergence at tick 7.

## Dynamic 3D Horosphere Column-Sum Husk Closure

A live 3D $`\{4,3,4\}`$ periodic horosphere slice ($`L = 6`$, 216 sites in full mode and $`L = 4`$, 64 sites in smoke mode, 6 lateral ports per site) is coupled to radial bulk shells ($`D = 0\text{–}24`$, $`T = 20`$ beats, $`\alpha = 0.35`$). In this effective channel model, the 18 transverse bulk ports per 3D horosphere site from the exact $`24 = 6 + 18`$ facet split are reduced to one effective symmetric radial bulk channel per 3D site. Each beat applies the exact unitary $`6 \times 6`$ lateral Grover coin $`C_6 = (1/3) J_6 - I_6`$, the 1-hop 3D $`\{4,3,4\}`$ shift, the on-site $`2 \times 2`$ unitary coupling between the 6-port symmetric mode and the effective radial bulk launch mode `b(x, 0)`, and a unitary radial bulk cascade at hopping angle $`\theta_{\mathrm{bulk}}`$. Comparing the live 4D unitary husk density $`O_{\mathrm{husk}}(x, t)`$ against the closed 3D memoryless Kraus/Lindblad surrogate ($`K_0 v = v + (\cos \alpha - 1) \langle u, v\rangle u`$) quantifies the exact non-Markovian memory kernel residual $`\lVert \Delta_{\mathrm{nonMarkov}} \rVert_{L1}`$:

| Bulk Regime ($`L = 6`$, 216 sites) | $`\theta_{\mathrm{bulk}}`$ | Norm Drift | Local Continuity Err | Final `N_husk` | Fitted $`\gamma_{\mathrm{eff}}`$ | $`\lVert \Delta_{\mathrm{nonMarkov}} \rVert_{L1}`$ | Max Backflow $`\Delta N_{\mathrm{husk}}`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Outward sink (Markov limit) | $`\pi/2`$ | $`1.11 \times 10^{-15}`$ | $`1.11 \times 10^{-16}`$ | 0.4890 | 0.03694 | $`4.59 \times 10^{-16}`$ | 0.00000 |
| Weak bulk backscatter | $`0.47 \pi`$ | $`1.33 \times 10^{-15}`$ | $`1.73 \times 10^{-16}`$ | 0.6054 | 0.02530 | 0.13124 | 0.00000 |
| Strong bulk-husk backflow | $`0.18 \pi`$ | $`1.67 \times 10^{-15}`$ | $`1.11 \times 10^{-16}`$ | 0.6883 | 0.01787 | 0.23397 | $`+0.00708`$ |

Global conservation $`N_{\mathrm{husk}}(t) + N_{\mathrm{bulk}}(t) = 1`$ and exact local 3D continuity $`\Delta_t O_{\mathrm{husk}}(x, t) + divJ_{\mathrm{lat}}(x, t) + J_{\mathrm{bulk}}(x, t) = 0`$ hold to $`< 2 \times 10^{-15}`$ in all three regimes. In the outward-sink limit ($`\theta_{\mathrm{bulk}} = \pi/2`$, $`T < D_{\mathrm{max}}`$), closed 3D Markovian Lindblad evolution matches the effective radial bulk-husk unitary evolution to $`4.59 \times 10^{-16}`$ ($`\gamma_{\mathrm{eff}} = \gamma_{\mathrm{Markov}} = 0.03694`$), whereas decreasing $`\theta_{\mathrm{bulk}}`$ introduces genuine bulk-to-husk memory backflow ($`\lVert \Delta_{\mathrm{nonMarkov}} \rVert_{L1} = 0.2340`$ and positive husk norm revivals $`+0.00708`$ at $`\theta_{\mathrm{bulk}} = 0.18 \pi`$), marking the exact domain where simple 3D Markovian husk closure breaks down.

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems (each carrying explicit `Scope:` and `Does not prove:` docstrings) compile cleanly in `code/proof/Vibe/QuantumDarwinismAndNonamenableKMS.lean` (`module` line 1, 0 warnings, 0 forbidden tokens):

1. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_pointer_branching_reduced_density_redundancy`
2. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_pure_state_darwinism_conservation_and_plateau`
3. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_discrete_kms_ratio_and_jarzynski_crooks`
4. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_nonamenable_shell_growth_and_wall_return_bound`
5. `Vibe.QuantumDarwinismAndNonamenableKMS.thm_qdk_horosphere_port_split_and_unitary_flux_continuity`

Running `test/verify/quantum-darwinism-and-nonamenable-kms.ts` (both standard full mode and `--allow-smoke`) executes all 7 fail-closed gates: autonomous Darwinism, computational-basis matrix-exponential KMS/FDT/Jarzynski-Crooks, equal-depth rooted branching tree and Cartier-Foata radial survival against 1D and 3D controls, dynamic 3D horosphere effective radial husk closure, zero-dependency Rust ($`40.11\,\mathrm{ms}`$ full, $`14.93\,\mathrm{ms}`$ smoke, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, 4/4 debug and release unit tests) $`< 10^{-10}`$ cross-parity, Lean 4.35.0 static hygiene and open-source leak check, and 10/10 live perturbed-computation negative-control mutants killed via `runMutantSuite`.
