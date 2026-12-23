# Asymptotic qLDPC Bounds and Non-Amenable Thermodynamics

This note presents a strictly deterministic computational study and constructive Lean 4 formalization covering three linked structural problems on the 4D hyperbolic honeycomb $`\{3,4,3,4\}`$ and its 3D $`\{4,3,4\}`$ horosphere husk: principal congruence-cover 4D qLDPC systolic distance bounds paired with finite-size single-shot threshold crossings, non-amenable Bethe/Cayley tree free-versus-wired KMS transitions for $`q = 2`$ Ising and $`q = 3`$ Potts spins against a flat $`D_4`$ finite-patch control, and exact $`24 = 6 + 18`$ husk-versus-bulk Landauer keeping budgets paired with canonical link-bearing $`U_*`$ rule-grown pointer records.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/asymptotic-qldpc-and-nonamenable-thermodynamics.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/asymptotic-qldpc-thermo-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/AsymptoticQLDPCAndNonamenableThermodynamics.lean`
- Fail-closed mutated verification suite: `test/verify/asymptotic-qldpc-and-nonamenable-thermodynamics.ts`
- Technical dossier: `note/asymptotic-qldpc-and-nonamenable-thermodynamics.md`

## Epistemic Scope Boundaries

Three epistemic tiers are kept strictly separate.

1. **Tier A (Unconditional Constructive Theorems in Lean 4):** Principal congruence matrix-trace lower bounds $`|tr(M)| \ge p^2 - 2`$ with constructive sharpness witnesses $`M_{\mathrm{sharp}}(p)`$ in $`\mathrm{SL}(2, \mathbb{Z})`$, exact $`5 \times 5`$ orthogonal Lorentz congruence trace identity $`2 tr(A) = -p tr(J A^T J A)`$ proving $`tr(I_5 + p A) = 5 + p^2 q`$ for every odd $`p`$ (verified on the explicit $`p = 7`$ witness $`M_7`$), and separated logarithmic group-order bounds $`\ln(p^2 - 2) \ge (1/2) \ln(|PSL(2, \mathbb{F}_p)|)`$ (2D spinor) and $`acosh((p^2 + 2)/2) \ge (1/6) \ln(|O(5, \mathbb{F}_p)|)`$ (4D vector representation) (`thm_aqnt_congruence_trace_systole_lower_bound`), strict Bethe-tree threshold ordering $`0 < \beta_u < \beta_{\mathrm{SG}}`$ for $`q = 2`$ and $`\beta_{\mathrm{lin}} < \beta_{\mathrm{SG}}`$ for $`q = 3`$ for all $`b \ge 2`$ plus collapse at $`b = 1`$ (`thm_aqnt_bethe_uniqueness_vs_reconstruction_ordering`), exact $`24 = 6 + 18`$ horosphere lateral-versus-bulk Landauer capacity bounds proving Euclidean $`O(1/R)`$ saturation above $`R_{\mathrm{max}} = 6 C / s`$ versus uniform $`O(1)`$ non-saturating keeping budgets for all $`R > 0`$ when $`0 < s \le 18 C`$ (`thm_aqnt_husk_bulk_landauer_keeping_budget`), Wilson binomial confidence-interval containment in $`[0, 1]`$ with $`O(1 / \sqrt{n + z^2})`$ half-width ceiling and disjoint-interval crossing certification (`thm_aqnt_wilson_interval_and_threshold_crossing`), and Strong-Subadditivity fragment mutual-information monotonicity with ring-generic matrix-level environment no-signaling (`thm_aqnt_pointer_fragment_cmi_monotonicity_and_no_signaling`) hold unconditionally.
2. **Tier B (Deterministic Finite-Size Simulations and Exact Tree Recursions):** Finite-size single-shot decoding under deterministic SplitMix64 80-Pauli two-qutrit depolarizing noise on $`L = 2, 3, 4`$ 4D $`D_4`$ $`\{3,3,4,3\}`$, $`L = 2, 3, 4`$ 4D $`\{4,3,3,4\}`$, and compact right-angled $`M_{\mathrm{RA}} = \Sigma_2 \times \Sigma_2`$ ($`n = 1{,}472, k = 18`$) versus degrading 2D toric controls ($`L = 2, 3, 4`$) evaluated under the identical ideal-readout follow-up criterion, exact $`< 10^{-13}`$ Bethe fixed-point solutions on $`b = 23`$ and $`b = 17`$ contrasted against a 256-site flat $`D_4`$ Metropolis patch control, exact $`R = 2\text{–}128`$ Landauer capacity budgets, and 729-dimensional strictly unitary $`U_*`$ versus bare $`U_0`$ pointer-record evolution ($`U^{\dagger}U = I`$ certified $`< 10^{-14}`$) are verified with $`< 10^{-9}`$ Rust and TypeScript cross-parity.
3. **Tier C (Explicitly Open Continuum and Asymptotic Problems):** Proving polynomial homological 2-systole distance scaling $`d = \Theta(n^\alpha)`$ ($`\alpha > 0`$, beyond logarithmic $`\Omega(\log n)`$) on compact 4D hyperbolic manifolds, constructing infinite-volume interacting many-body KMS equilibrium states and the exact loopy-lattice free-boundary critical temperature $`\beta_f(\{3,4,3,4\})`$ beyond Bethe trees and finite patches, autonomous selective cold-channel export by an unconstrained kept 4D QCA organism, and spontaneous rule-grown pointer emergence on unmodified 0-link bare $`U_0`$ remain explicitly OPEN.

## Principal Congruence Systolic Bounds and Single-Shot Thresholds

For each odd prime $`p \in \{3, 5, 7, 11, 13, 17, 19, 23\}`$, the 2D spinor and 4D vector-representation congruence systole lower bounds are tracked strictly separately:
- In 2D $`\mathrm{SL}(2, \mathbb{Z})`$ (spinor representation), every non-parabolic element $`M = I_2 + p A \in \Gamma(p)`$ satisfies $`|tr(M)| \ge p^2 - 2`$, achieved sharply by $`M_{\mathrm{sharp}}(p) = [[1 - p^2, -p], [p, 1]]`$ ($`\det = 1`$), giving $`\ell_{\mathrm{sys}}^{SL2}(p) = 2 acosh((p^2 - 2) / 2)`$ paired strictly with $`\ln|PSL(2, \mathbb{F}_p)|`$.
- In 4D $`O^+(4, 1, \mathbb{Z})`$ (vector representation), $`M = I_5 + p A`$ with $`M^T J M = J`$ ($`J = \mathrm{diag}(-1, 1, 1, 1, 1)`$) obeys $`2 tr(A) = -p tr(J A^T J A)`$, forcing $`tr(M) = 5 + p^2 q \equiv 5 (mod p^2)`$ for odd $`p`$. Every hyperbolic element has $`tr(M) \ge 5 + p^2`$ and hence $`2 cosh(\ell) \ge tr(M) - 3 \ge p^2 + 2`$, giving the genuine 4D vector-representation lower bound $`\ell_{\mathrm{sys}}^{O(4,1)}(p) = acosh((p^2 + 2) / 2)`$ (strictly half the spinor `2 acosh(...)` scaling), paired strictly with $`\ln|O(5, \mathbb{F}_p)|`$.
- Explicit $`p = 7`$ integer Lorentz witness $`M_7 = [[99, 70, 70], [70, 50, 49], [70, 49, 50]] \oplus I_2 \in \Gamma_4(7) \le \mathrm{SO}^+(4, 1, \mathbb{Z})`$ ($`M_7^T J M_7 = J`$, $`\det = 1`$, $`M_7 \equiv I_5 (mod 7)`$, $`tr(M_7) = 201 \equiv 5 (mod 49)`$) has translation length $`\ell(M_7) = acosh(99) = 5.2882`$, strictly exceeding $`\ell_{\mathrm{sys}}^{O(4,1)}(7) = acosh(51 / 2) = 3.9314`$ while falling below the 2D spinor bound $`\ell_{\mathrm{sys}}^{SL2}(7) = 7.6994`$, permanently guarding the factor-of-2 spinor-versus-vector distinction.

| Prime $`p`$ | $`\vert PSL(2, \mathbb{F}_p)\vert`$ | $`\vert O(5, \mathbb{F}_p)\vert`$ | $`\ell_{\mathrm{sys}}^{SL2}(p)`$ | $`\ell_{\mathrm{sys}}^{SL2} / \ln\vert PSL\vert`$ | $`\ell_{\mathrm{sys}}^{O(4,1)}(p)`$ | $`\ell_{\mathrm{sys}}^{O(4,1)} / \ln\vert O(5)\vert`$ |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | 12 | `103680` | 3.8497 | 1.5492 | 2.3895 | 0.2069 |
| 5 | 60 | `18720000` | 6.2672 | 1.5307 | 3.2945 | 0.1967 |
| 7 | 168 | `553190400` | 7.6994 | 1.5026 | 3.9314 | 0.1953 |
| 11 | 660 | `51442617600` | 9.5581 | 1.4722 | 4.8121 | 0.1951 |
| 13 | `1092` | `274075925760` | 10.2359 | 1.4632 | 5.1416 | 0.1952 |
| 17 | `2448` | `4017988177920` | 11.3189 | 1.4506 | 5.6733 | 0.1955 |
| 19 | `3420` | `12228071558400` | 11.7666 | 1.4460 | 5.8944 | 0.1956 |
| 23 | `6072` | `82696104944640` | 12.5344 | 1.4388 | 6.2748 | 0.1958 |

Across all eight primes, both systolic bounds grow strictly monotonically with uniform logarithmic ratios $`\min(\ell_{\mathrm{sys}}^{SL2} / \ln|PSL(2, \mathbb{F}_p)|) = 1.4388`$ and $`\min(\ell_{\mathrm{sys}}^{O(4,1)} / \ln|O(5, \mathbb{F}_p)|) = 0.1951`$ (converging toward $`2 / 10 = 0.20`$). Upgrading logarithmic $`\Omega(\log n)`$ systole growth to polynomial $`d = \Theta(n^\alpha)`$ ($`\alpha > 0`$) on compact 4D hyperbolic manifolds remains Tier C open.

Finite-size single-shot decoding is evaluated under deterministic SplitMix64 80-Pauli two-qutrit depolarizing data and measurement faults (120 trials per `(code, p)` point in full mode, 50 in smoke mode) across ten explicit $`\mathrm{GF}(3)`$ CSS complexes, each verified at 0 CSS ($`H_X H_Z^T`$), 0 meta-check ($`M_Z H_Z`$), and 0 logical-cocycle ($`H_Z L_X^T`$) orthogonality violations. Every complex (all seven 4D codes, all three 2D toric controls, and the disabled-meta negative control) is evaluated under the identical Bombín and Campbell ideal-readout follow-up criterion (`decode_hz_sparse(code, s_ideal, 8, true)`). On 2D toric ($`r_Z = 0`$), Stage 2 runs minimum-distance periodic torus defect pairing with direct-grid stray-to-origin routing when measurement faults break $`\sum s_{\mathrm{rep}} \equiv 0 (mod 3)`$ (verified explicitly to match exact 2D ideal decoding at $`m_{\mathrm{err}} = 0`$ and degrade only when $`m_{\mathrm{err}} \neq 0`$):
- 4D $`D_4`$ $`\{3,3,4,3\}`$ 16-cell honeycombs on $`D_4 / L D_4`$ for $`L = 2, 3, 4`$ ($`n = 512, 2592, 8192`$, $`k = 6`$, $`r_Z = 48, 243, 768`$ weight-16 meta-checks).
- 4D hypercubic $`\{4,3,3,4\}`$ codes for $`L = 2, 3, 4`$ ($`n = 96, 486, 1536`$, $`k = 6`$, $`d = 4, 9, 16`$, $`r_Z = 16, 81, 256`$ weight-8 meta-checks).
- Compact closed orientable right-angled 4D hypergraph-product manifold $`M_{\mathrm{RA}} = \Sigma_2 \times \Sigma_2`$ ($`n = 1472`$, $`k = 18`$, $`m_Z = 1024`$ weight-6 Z-checks, $`r_Z = 256`$ weight-8 Z-meta-checks, $`\chi = +4`$).
- 2D toric qutrit single-shot controls for $`L = 2, 3, 4`$ ($`n = 8, 18, 32`$, $`k = 2`$, $`r_Z = 0`$ local meta-checks).

| Code ($`n`$, $`k`$, $`r_Z`$) | $`p = 0.010`$ Fail (95% Wilson CI) | $`p = 0.020`$ Fail (95% Wilson CI) | $`p = 0.040`$ Fail (95% Wilson CI) | $`p = 0.070`$ Fail (95% Wilson CI) | $`p = 0.010`$ Res Meas |
| --- | --- | --- | --- | --- | --- |
| $`d4_{3343,\mathrm{L2}}`$ (512, 6, 48) | 0.00% (`[0.00, 3.10]%`) | 1.67% (`[0.46, 5.87]%`) | 8.33% (`[4.59, 14.66]%`) | 53.33% (`[44.44, 62.02]%`) | $`6.84 \times 10^{-3}`$ |
| $`d4_{3343,\mathrm{L3}}`$ (`2592`, 6, 243) | 0.83% (`[0.15, 4.57]%`) | 10.00% (`[5.81, 16.67]%`) | 35.83% (`[27.82, 44.73]%`) | 86.67% (`[79.44, 91.62]%`) | $`5.29 \times 10^{-3}`$ |
| $`d4_{3343,\mathrm{L4}}`$ (`8192`, 6, 768) | 2.50% (`[0.85, 7.09]%`) | 10.00% (`[5.81, 16.67]%`) | 60.83% (`[51.89, 69.10]%`) | 100.00% (`[96.90, 100.00]%`) | $`6.00 \times 10^{-3}`$ |
| $`toric4d_{\mathrm{L2}}`$ (96, 6, 16) | 0.83% (`[0.15, 4.57]%`) | 1.67% (`[0.46, 5.87]%`) | 8.33% (`[4.59, 14.66]%`) | 36.67% (`[28.58, 45.58]%`) | $`6.25 \times 10^{-3}`$ |
| $`toric4d_{\mathrm{L3}}`$ (486, 6, 81) | 0.00% (`[0.00, 3.10]%`) | 3.33% (`[1.30, 8.26]%`) | 10.00% (`[5.81, 16.67]%`) | 50.00% (`[41.19, 58.81]%`) | $`1.39 \times 10^{-3}`$ |
| $`toric4d_{\mathrm{L4}}`$ (`1536`, 6, 256) | 0.00% (`[0.00, 3.10]%`) | 1.67% (`[0.46, 5.87]%`) | 17.50% (`[11.74, 25.28]%`) | 83.33% (`[75.65, 88.94]%`) | $`1.86 \times 10^{-3}`$ |
| `mra_compact` (`1472`, 18, 256) | 0.00% (`[0.00, 3.10]%`) | 3.33% (`[1.30, 8.26]%`) | 25.83% (`[18.84, 34.33]%`) | 94.17% (`[88.45, 97.15]%`) | $`1.69 \times 10^{-3}`$ |
| $`toric2d_{\mathrm{L2}}`$ (8, 2, 0) | 2.50% (`[0.85, 7.09]%`) | 3.33% (`[1.30, 8.26]%`) | 17.50% (`[11.74, 25.28]%`) | 23.33% (`[16.67, 31.66]%`) | $`6.25 \times 10^{-3}`$ |
| $`toric2d_{\mathrm{L3}}`$ (18, 2, 0) | 0.00% (`[0.00, 3.10]%`) | 3.33% (`[1.30, 8.26]%`) | 12.50% (`[7.72, 19.60]%`) | 28.33% (`[21.04, 36.97]%`) | $`3.70 \times 10^{-3}`$ |
| $`toric2d_{\mathrm{L4}}`$ (32, 2, 0) | 11.67% (`[7.08, 18.63]%`) | 11.67% (`[7.08, 18.63]%`) | 16.67% (`[11.06, 24.35]%`) | 38.33% (`[30.12, 47.27]%`) | $`9.38 \times 10^{-3}`$ |

On the 4D hypercubic $`\{4,3,3,4\}`$ ladder ($`toric4d_{\mathrm{L2}}\text{–}L4`$), the finite-size point-estimate crossing bracket is $`toric4dCrossing = [0.020, 0.040]`$: $`L = 4`$ records 0/120 (0.00%) versus 1/120 (0.83%) for $`L = 2`$ at $`p = 0.010`$ (overlapping 95% Wilson CIs `[0.00, 3.10]%` versus `[0.15, 4.57]%` at 120 trials), matches $`L = 2`$ at $`p = 0.020`$ ($`2/120 = 1.67\%`$), and crosses strictly above $`L = 2`$ above threshold with Wilson-certified disjoint 95% CIs at $`p = 0.070`$ (`[75.65%, 88.94%]` versus `[28.58%, 45.58%]`). On 4D $`D_4`$ $`\{3,3,4,3\}`$, all three sizes record 0/120 (0.00%) at $`p = 0.002`$, while at $`p = 0.005`$ $`L = 2`$ and $`L = 3`$ record 0/120 (0.00%) and $`L = 4`$ records 1/120 (0.83%, CI `[0.15, 4.57]%`), separating with strictly disjoint Wilson 95% CIs above threshold at $`p = 0.070`$ ($`L = 2`$ `[44.44%, 62.02%]` versus $`L = 4`$ `[96.90%, 100.00%]`). Compact right-angled $`M_{\mathrm{RA}}`$ achieves 0/120 failures through $`p = 0.010`$ with $`3.99\times`$ residual measurement suppression ($`1.69 \times 10^{-3}`$ versus raw $`6.75 \times 10^{-3}`$). By contrast, even under the identical ideal-readout follow-up decoder, the 2D toric control ($`r_Z = 0`$) provides zero measurement-error suppression and degrades at $`L = 4`$ (11.67% at $`p = 0.010`$, CI `[7.08, 18.63]%`, strictly disjoint above both $`toric4d_{\mathrm{L4}}`$ and `mra_compact` at `[0.00, 3.10]%`, rising to 38.33% at $`p = 0.070`$ and 47.50% at $`p = 0.110`$ versus 23.33% and 39.17% for $`L = 2`$).

## Non-Amenable Bethe Tree Thermodynamics and Flat Control

Solving the exact tree-recursion Gibbs fixed-point equations to $`< 10^{-13}`$ residual on degree-24 ($`b = 23`$, full $`\{3,4,3,4\}`$ facet coordination) and degree-18 ($`b = 17`$, downward cusp branching) Bethe/Cayley trees separates three thermodynamic regimes for both $`q = 2`$ Ising and $`q = 3`$ Potts spins.

| Model ($`q`$, $`z`$, $`b`$) | $`\beta_u`$ (Uniqueness) | $`\beta_{\mathrm{coex}}`$ (Coexistence) | $`\beta_{\mathrm{lin}}`$ ($`b \theta = 1`$) | $`\beta_{\mathrm{SG}}`$ ($`b \theta^2 = 1`$) | Mid-Window `m_wired` | Mid-Window $`\theta^{12}`$ | Pure-Tree $`\beta_f`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ising ($`q = 2`$, $`z = 24`$, $`b = 23`$) | 0.0435056884948 | 0.0435056884948 | 0.0435056884948 | 0.2116177296054 | 0.995465 (`res 0.0`) | $`1.74 \times 10^{-11}`$ | $`+\infty`$ |
| Ising ($`q = 2`$, $`z = 18`$, $`b = 17`$) | 0.0588915178282 | 0.0588915178282 | 0.0588915178282 | 0.2474664615473 | 0.991441 (`res 0.0`) | $`1.52 \times 10^{-10}`$ | $`+\infty`$ |
| Potts ($`q = 3`$, $`z = 24`$, $`b = 23`$) | 0.1180137125641 | 0.1190666556103 | 0.1278333715099 | 0.5824059158625 | 0.999399 (`res 0.0`) | $`1.38 \times 10^{-11}`$ | $`+\infty`$ |
| Potts ($`q = 3`$, $`z = 18`$, $`b = 17`$) | 0.1590897539717 | 0.1604628980215 | 0.1718502569267 | 0.6732415234061 | 0.998484 (`res 0.0`) | $`1.21 \times 10^{-10}`$ | $`+\infty`$ |

Every non-amenable tree ($`b \ge 2`$) opens a wide intermediate coexistence phase $`\beta_u < \beta < \beta_{\mathrm{SG}}`$ where wired boundary conditions lock strong magnetization ($`m_{\mathrm{wired}} > 0.991`$, fixed-point residual 0.0) while free boundary conditions stay strictly disordered ($`m_{\mathrm{free}} = 0`$, two-point decay $`\theta^{12} \le 1.52 \times 10^{-10}`$) and extremal ($`b \theta^2 < 1`$). For $`q = 3`$ Potts, the first-order saddle-node bifurcation opens an additional sub-linear window $`\beta_u < \beta_{\mathrm{coex}} < \beta_{\mathrm{lin}} < \beta_{\mathrm{SG}}`$. On a loopless tree, free-boundary two-point correlations decay as $`\theta(\beta)^R \to 0`$ for every finite $`\beta`$, placing $`\beta_f^{tree} = +\infty`$, while determining the finite loopy-lattice value $`\beta_f(\{3,4,3,4\}) \in (\beta_{\mathrm{SG}}, \infty)`$ on the infinite $`\{3,4,3,4\}`$ honeycomb remains Tier C open.

Contrasted directly against a flat amenable $`D_4 / 4 D_4`$ finite-patch Ising control (256 sites, identical coordination $`z = 24`$, deterministic Metropolis sweeps from hot/free and cold/wired starts):
- At $`\beta = 0.030 < \beta_u(23)`$: both starts stay paramagnetic ($`hot <|m|> = 0.0806`$, $`cold <|m|> = 0.0927`$, antipode correlations 0.0165 and 0.0129).
- At $`\beta = 0.100 \in (\beta_u(23), \beta_{\mathrm{SG}}(23))`$: flat $`D_4`$ orders identically from BOTH hot/free and cold/wired starts ($`hot <|m|> = 0.9818`$, $`cold <|m|> = 0.9823`$, antipode correlations 0.9640 and 0.9648), whereas the $`b = 23`$ Bethe tree at $`\beta = 0.100`$ has $`m_{\mathrm{wired}} = 0.9819`$ alongside exponentially decaying free-boundary distance-4 correlation $`tanh(0.100)^4 = 9.87 \times 10^{-5}`$, confirming empirically that amenable lattices collapse $`\beta_u = \beta_f`$.
- At $`\beta = 0.250 > \beta_{\mathrm{SG}}(23)`$: flat $`D_4`$ saturates ($`<|m|> \ge 0.99996`$, antipode correlation $`\ge 0.99992`$), while the $`b = 23`$ Bethe tree enters the non-extremal free-state reconstruction phase with $`tanh(0.250)^4 = 3.60 \times 10^{-3}`$.

## Husk Versus Bulk Landauer Budgets and U_* Pointer Records

Comparing a pure 3D flat Euclidean $`\{4,3,4\}`$ cavity of side $`R`$ ($`V = R^3`$ blocks, $`A = 6 R^2`$ outward faces, single-qutrit port capacity $`C_{\mathrm{port}} = log_2(3) = 1.5849625`$ bits/beat, constant bulk entropy generation rate $`s_{\mathrm{dot}} = 0.25`$ bits/block/beat) against a 3D $`\{4,3,4\}`$ husk coupled to $`\{3,4,3,4\}`$'s exact $`24 = 6 + 18`$ port split (18 downward bulk ports per block, conservative infinite-honeycomb Cheeger edge-expansion lower bound $`h_{\mathrm{lower}} = 12.55`$ from `Vibe.DehnFillingSystoleAndSU3Margin` (backed by `Vibe.DistributedAssociativeMemory3434`) and `note/dehn-filling-systole-and-su3-margin.md` via $`12.55 < 24 - U_4 \le h_{\mathrm{edge}}(\{3,4,3,4\}) \le 18`$):

| Side $`R`$ | Volume $`R^3`$ | Euclid Headroom | Euclid Excess (bits/blk/beat) | Euclid $`t = 50`$ Accum | Husk 18-Port Headroom | Husk Cheeger Headroom | Husk Meltdown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 8 | $`19.0196\times`$ | 0.0000 | 0.0000 | $`133.1369\times`$ | $`98.5847\times`$ | `false` |
| 4 | 64 | $`9.5098\times`$ | 0.0000 | 0.0000 | $`123.6271\times`$ | $`89.0749\times`$ | `false` |
| 8 | 512 | $`4.7549\times`$ | 0.0000 | 0.0000 | $`118.8722\times`$ | $`84.3200\times`$ | `false` |
| 16 | `4096` | $`2.3774\times`$ | 0.0000 | 0.0000 | $`116.4947\times`$ | $`81.9426\times`$ | `false` |
| 32 | `32768` | $`1.1887\times`$ | 0.0000 | 0.0000 | $`115.3060\times`$ | $`80.7538\times`$ | `false` |
| 64 | `262144` | $`0.5944\times`$ | 0.1014 | 5.0705 | $`114.7117\times`$ | $`80.1595\times`$ | `false` |
| 128 | `2097152` | $`0.2972\times`$ | 0.1757 | 8.7852 | $`114.4145\times`$ | $`79.8623\times`$ | `false` |

The pure 3D Euclidean cavity saturates unavoidably above $`R_{\mathrm{max}} = 6 C_{\mathrm{port}} / s_{\mathrm{dot}} = 38.0391`$, accumulating 5.0705 bits/block over 50 beats at $`R = 64`$ and 8.7852 bits/block at $`R = 128`$. By contrast, the $`\{3,4,3,4\}`$ $`24 = 6 + 18`$ husk retains uniform $`O(1)`$ headroom $`> 114.11\times`$ (and $`> 79.56\times`$ even under the conservative 12.55 Cheeger bound) with 0.0 excess accumulation across all $`R = 2\text{–}128`$ and arbitrarily large $`R`$.

Autonomous rule-grown pointer records are evaluated on the full $`3^6 = 729`$-dimensional qutrit system-plus-environment space ($`S`$ initialized to $`\sqrt{0}.50 |0\rangle + \sqrt{0}.30 e^{i 0.5} |1\rangle + \sqrt{0}.20 e^{-i 0.9} |2\rangle`$, $`H(S) = 1.485475`$ bits, coupled to $`M = 5`$ outward environment fragments $`F_1\text{–}F_5`$) using exact pure-state Schmidt duality and self-certifying Hermitian Jacobi diagonalization (all residuals $`< 2 \times 10^{-15}`$). Note the explicit interaction-topology contrast between the two circuit classes: `u_star_exact` and `u_star_detuned` apply star-topology gauge-link couplings $`S \to F_m`$ ($`m = 1\text{–}5`$, with 0.14 rad/beat $`S`$-side detuning interleaved in `u_star_detuned`), whereas `u_zero_bare_control` runs a 5-beat closed-ring nearest-neighbor dispersive scrambling circuit `(0-1-2-3-4-5-0)` combining Grover $`C_3`$ coins, controlled phases, and alternating local mixers:

| Unitary Regime ($`\dim = 729`$) | $`H(S)`$ (bits) | Norm Drift | No-Signaling $`\rho_S`$ Err | $`I(S:F_1)/H(S)`$ | $`I(S:F_2)/H(S)`$ | $`I(S:F_3)/H(S)`$ | $`I(S:F_4)/H(S)`$ | $`I(S:F_5)/H(S)`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Canonical $`U_*`$ exact $`\mathbb{Z}_3`$ link (star $`S \to F_m`$) | 1.4855 | $`0.00 \times 10^{+0}`$ | $`3.44 \times 10^{-15}`$ | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 2.0000 |
| Canonical $`U_*`$ detuned (0.14 rad/beat, star $`S \to F_m`$) | 1.4966 | $`3.33 \times 10^{-16}`$ | $`1.22 \times 10^{-15}`$ | 0.8530 | 0.8932 | 0.9388 | 0.9982 | 2.0000 |
| Bare 0-link $`U_0`$ dispersion control (5-beat ring) | 1.5543 | $`7.55 \times 10^{-15}`$ | $`1.39 \times 10^{-15}`$ | 0.0665 | 0.4266 | 1.5208 | 1.9455 | 2.0000 |

Canonical link-bearing $`U_*`$ (star $`S \to F_m`$ couplings) imprints an exact classical plateau $`I(S : F_k) / H(S) = 1.0000`$ across $`k = 1\text{–}4`$ with the quantum jump 2.0000 isolated at $`k = 5`$, survives interleaved non-commuting perturbations ($`0.8530 \to 0.9982`$ monotonically non-decreasing), and preserves exact environment no-signaling ($`\le 3.44 \times 10^{-15}`$) and antisymmetric conservation $`I(S : F_k) + I(S : E \ F_k) = 2 H(S)`$ ($`\le 8.88 \times 10^{-16}`$), whereas 0-link bare $`U_0`$ 5-beat ring dispersion washes out small fragments ($`I(S : F_1) / H(S) = 0.0665`$, Page-like anti-redundant S-curve).

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems compile with zero warnings and zero forbidden tokens in `code/proof/Vibe/AsymptoticQLDPCAndNonamenableThermodynamics.lean`:

1. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_congruence_trace_systole_lower_bound`
2. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_bethe_uniqueness_vs_reconstruction_ordering`
3. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_husk_bulk_landauer_keeping_budget`
4. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_wilson_interval_and_threshold_crossing`
5. `Vibe.AsymptoticQLDPCAndNonamenableThermodynamics.thm_aqnt_pointer_fragment_cmi_monotonicity_and_no_signaling`

Running `test/verify/asymptotic-qldpc-and-nonamenable-thermodynamics.ts` in both full mode and `--allow-smoke` executes all 7 fail-closed gates: congruence systolic tower and finite-size single-shot threshold crossings, Bethe/Cayley free-versus-wired KMS transitions against flat $`D_4`$ controls, $`24 = 6 + 18`$ Landauer keeping budgets and $`U_*`$ versus $`U_0`$ pointer records, zero-dependency Rust crate hygiene and $`< 10^{-9}`$ TS-to-Rust parity, Lean 4.35.0 static hygiene and dossier/private-leak verification, and 10/10 live perturbed-computation negative-control mutants killed via `runMutantSuite`.
