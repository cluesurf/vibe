# Bulk-to-Husk Navigation Patterns and Physical Reality Couplers

This dossier documents the five discrete navigation algorithms on the 4D $`\{3,4,3,4\}`$ hyperbolic honeycomb and the four physical couplers onto its 3D $`\{4,3,4\}`$ parabolic horosphere husk. Every calculation is deterministic, cross-checked between TypeScript and zero-dependency Rust, backed by five constructive Lean `4.35.0` theorems in `Vibe.BulkHuskNavigation`, and paired with an interactive zero-CDN browser playground in `view/bulk-husk-navigation-playground.html`.

## Epistemic Tier Boundaries

The results separate strictly across three epistemic tiers so exact discrete theorems are never conflated with effective continuum physics.

| Component | Tier | Certified Scope | Explicit Open Boundary |
| --- | --- | --- | --- |
| Zero-Table Cartier-Foata Autopilot | Tier A | Exact $`O(\vert w\vert )`$ local word reduction, stretch 1.000, 0 routing tables | Hardware routing latency on physical silicon |
| Continuum-$`H^4`$ DTS Scalar Arch and Focusing Budget | Tier A | Exact Pell stretch $`(3 + 2\sqrt{2})^D`$, $`O(\log R)`$ continuum-$`H^4`$ scalar arch hops (distinct from exact discrete same-cusp `2R`), $`\ge D log_2 18`$ focusing bits | Physical construction of macroscopic bulk waveguides |
| 60-Square Commuting Slipstream Router | Tier A | All 60 downward cross-bank squares, exact $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ endpoint and holonomy closure | Non-abelian gauge field backreaction |
| 18-Cone Wake Rudder and Reversible Lookahead | Tier A | Exact $`U^{\dagger} U = I`$, $`\Delta S_{\mathrm{global}} = 0`$, $`U^k / (U^{\dagger})^k`$ zero-drift rewind, $`Win(G_{\mathrm{viable}})`$ invariance | Thermal noise in physical actuators |
| $`[[24, 1, 8]]_3`$ Holographic Wedge Projector | Tier A | Rank 23, 0 isotropy defects, 7-of-24 erasure recovery, sharp $`d = 8`$ boundary | Interacting continuum $`AdS_4 / CFT_3`$ duality |
| Thermodynamic Wake-Sink Cooling Coupler | Tier A/B | Unitary husk oscillator plus 18-cone cold bath vs sealed box negative control | Microscopic derivation of biological metabolism from bare $`U`$ |
| Bulk Warp and Regge Gravitational Shadow | Tier B induced / Tier C open | Monotone Pell warp `w(D)`, discrete Regge deficits, RK4 null light-ray deflection | Full nonlinear 4D continuum Einstein equations from bare $`U`$ (Tier C open) |
| Phase Synchronizer and No-Signaling Auditor | Tier A | Exact 1-hop Lieb-Robinson commutator vanishing and linear-unitary partial-trace invariance | Empirical tests of gravitational collapse models |

## Five Bulk Navigation Algorithms

### Zero-Table Cartier-Foata Geodesic Autopilot

In the right-angled Coxeter group $`W(\Gamma_{24})`$ of $`\{3,4,3,4\}`$, every cell address reduces canonically in $`O(|w|)`$ time by cancelling adjacent identical facets ($`F_a^2 = I`$) and sorting commuting orthogonal blocks ($`r_a \cdot r_b = 1`$). Greedy left-descent extraction on the relative word $`u^{-1} v`$ produces an exact geodesic path between arbitrary $`\{4,3,4\}`$ husk docks and $`\{3,4,3,4\}`$ bulk docks with zero stored routing tables. Across all 32 full-suite test pairs (and 12 smoke pairs), both TypeScript and Rust achieve exact mean and maximum stretch 1.000000000000, 100% canonical word and `Vec5` hyperboloid coordinate agreement ($`2 B(v, v) = -2`$), and 0 routing table entries.

### Dive-Traverse-Surface Planner and Coherent Focusing Budgeter

Walking along the $`D = 0`$ horosphere husk $`\{4,3,4\}`$ via parabolic translations $`T_1 = F_0 F_1`$, $`T_2 = F_4 F_5`$, and $`T_3 = F_8 F_9`$ requires `2 R` Coxeter hops ($`O(R)`$). Diving $`D`$ steps into the 4D $`\{3,4,3,4\}`$ bulk contracts horospheric lateral scale by the exact Pell warp factor $`w(D) = (3 + 2\sqrt{2})^{(-D)} = p_D - q_D \sqrt{2}`$, where $`p_D^2 - 2 q_D^2 = 1`$. A continuum-$`H^4`$ Dive-Traverse-Surface (DTS) scalar arch model therefore gives an $`O(\log R)`$ arch cost $`2 D^* + ceil(2 R / (3 + 2\sqrt{2})^{(D^*)})`$ ($`4, 6, 8, 10`$ hops at $`R = 5, 33, 197, 1153`$).

This continuum-$`H^4`$ Pell-warp scalar arch cost must be distinguished strictly from exact discrete $`W(\Gamma_{24})`$ cell-graph paths between two docks on the same $`\{4,3,4\}`$ horosphere cusp. By `Vibe.SpectralAndContours.thm_sc_parabolic_word_convexity` (and `Vibe.ExperientialCodingAndWisdomTree.thm_ecwt_parabolic_cusp_no_shortcut_vs_scalar_arch`), the parabolic cusp subgroup $`W_{L_{\mathrm{cusp}}}`$ is isometrically convex inside $`W(\Gamma_{24})`$ under the 1-Lipschitz retraction `scRetractCusp`, so every ambient discrete $`W(\Gamma_{24})`$ cell-graph word connecting two same-cusp docks separated by $`R`$ parabolic translations has exact minimum length `2 R` ($`10, 66, 394, 2306`$ hops at $`R = 5, 33, 197, 1153`$). The $`O(\log R)`$ DTS figure therefore measures the continuum-$`H^4`$ hyperbolic-geodesic scalar warp budget (and cross-cusp / non-parabolic bulk-dock separation), never a discrete same-cusp shortcut in the cell graph of $`W(\Gamma_{24})`$.

That continuum-$`H^4`$ scalar arch carries a mandatory thermodynamic and information-theoretic price. Because `Vibe.CuspGrowth` proves unconditionally that the $`\{3,4,3,4\}`$ downward cusp shell satisfies $`N_D \ge 18^D`$ (`1, 18, 330, 6034, 110298, 2016114, ...`), an unguided bulk wavepacket suffers geometric dilution $`\le 1 / N_D \le 18^{(-D)}`$ and 24-port $`W(F_4)`$ unitary walk decay $`\rho^t`$ ($`\rho \approx 0.4768`$). Focusing coherent amplitude onto one depth-$`D`$ geodesic arch requires a minimum steering budget of $`log_2(N_D) \ge D log_2 18 \approx 4.169925 D`$ bits.

| Separation $`R`$ | Exact Same-Cusp `2R` | Optimal `D*` | Continuum-$`H^4`$ Scalar Arch | Continuum Ratio | Cusp Shell $`N_{D*}`$ | Focusing Budget (bits) | Unguided Dilution $`1/N_{D*}`$ | Steered Survival |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | 0 | 2 | $`1.0\times`$ | 1 | 0.000 | $`1.00 \times 10^{+0}`$ | 0.9841 |
| 4 | 8 | 1 | 4 | $`2.0\times`$ | 18 | 4.170 | $`5.56 \times 10^{-2}`$ | 0.9684 |
| 16 | 32 | 2 | 5 | $`6.4\times`$ | 330 | 8.366 | $`3.03 \times 10^{-3}`$ | 0.9606 |
| 64 | 128 | 3 | 7 | $`18.3\times`$ | 6,034 | 12.559 | $`1.66 \times 10^{-4}`$ | 0.9453 |
| 256 | 512 | 3 | 9 | $`56.9\times`$ | 6,034 | 12.559 | $`1.66 \times 10^{-4}`$ | 0.9303 |
| 1,024 | 2,048 | 4 | 10 | $`204.8\times`$ | 110,298 | 16.751 | $`9.07 \times 10^{-6}`$ | 0.9228 |
| 4,096 | 8,192 | 5 | 12 | $`682.7\times`$ | 2,016,114 | 20.943 | $`4.96 \times 10^{-7}`$ | 0.9081 |

On a live 24-port unitary walk over the exact 481-dock radius-2 $`\{3,4,3,4\}`$ Coxeter ball (`1 + 24 + 456` docks), measured at depth $`D = 2`$ (where the exact cusp shell is $`N_2 = 330`$ and the mandatory focusing budget is $`log_2 330 = 8.366`$ bits, distinct from the $`R = 4{,}096`$, $`D^* = 5`$, 20.943-bit analytical row in the table above), the steered phase-matched geodesic channel reaches target probability 0.9873 ($`maxNormErr = 5.81 \times 10^{-14}`$), whereas the unguided $`W(F_4)`$ branching coin disperses to $`4.34 \times 10^{-4}`$ ($`maxNormErr = 1.74 \times 10^{-13}`$), a measured $`2{,}274.7\times`$ coherent focusing gain.

### Commuting Slipstream Router Across 60 Downward Squares

The 18 downward cusp facets split cleanly into three disjoint inscribed 16-cell banks (`6 + 6 + 6`) with zero intra-bank commutation edges and exactly 60 unordered cross-bank commuting pairs $`(f_a, f_b)`$ satisfying $`r_a \cdot r_b = 1`$. Whenever an intermediate dock $`g F_a`$ is blocked by an obstacle or potential barrier, routing via $`g \to g F_b \to g F_b F_a`$ reaches the identical $`O^+(4,1; \mathbb{Z}[\sqrt{2}])`$ target dock $`g F_a F_b`$ in identical length 2 (0 extra hops), closes the 4-cycle holonomy $`(F_a F_b)^2 = I_5`$ with zero abelian defect, and accounts explicitly for any $`U(1)`$ Berry or magnetic flux $`\Phi`$ threading the plaquette ($`maxPhaseAccountingErr = 0.00 \times 10^{+0}`$). Across a 12-segment obstacle corridor, slipstream routing requires 24 hops compared to 48 hops for naive probe-and-backtrack routing.

### Wake Rudder and Negentropy Cooling Across 18 Cones

Routing computation wake into the 18 downward cusp cones avoids saturated or hot cones ($`\{0, 1, 6, 7, 12\}`$ in the standard benchmark, leaving 13 cold cones) while balancing load evenly across the three 16-cell banks ($`[8, 8, 8]`$ in the 24-tick smoke run and $`[12, 12, 12]`$ in the 36-tick full run). Every cooling step applies exact cyclic shell shifts and 2-mode Givens unitary swaps directly onto the live $`73 \times 73`$ joint $`(husk + 18 cones \times 4 shells)`$ operator `U_live` and density matrix $`\rho_{\mathrm{live}}`$ ($`maxUnitarityErr = 1.80 \times 10^{-15}`$, $`maxNormErr = 2.22 \times 10^{-16}`$, exact live $`globalEntropyDrift = 0.00 \times 10^{+0}`$), driving active husk coherence to 1.000 compared to 0.233 in the sealed reflecting box control.

### Reversible Bulk Lookahead and Viability Horizon Surfer

Before committing macroscopic motion on the $`D = 0`$ husk near a trapped surface where outgoing null expansion satisfies $`v_{\mathrm{out}}(r) = 1 - (r_{\mathrm{trap}} / r)^2 < 0`$, the viability surfer evaluates a deterministic classical depth-$`k = 3`$ viability graph search over $`Win_k(G_{\mathrm{viable}})`$ paired at every candidate action `(nx, ny)` with a live $`6 \times 6`$ unitary counterfactual-probe rewind check $`U_{\mathrm{probe}}^k / (U_{\mathrm{probe}}^{\dagger})^k`$ whose initial phase encodes the candidate's local outgoing expansion $`v_{\mathrm{out}}(nx, ny)`$. Across 16 ticks, rewind drift stays at $`5.88 \times 10^{-16}`$, the surfer stays 100% viable (0 trapped entries, $`minSurferVout = 0.118`$) and reaches the goal $`(8, 0)`$, whereas the lookahead-0 greedy negative control enters the trapped horizon 5 times.

## Four Physical Husk-Impact Couplers

### Holographic Scale-Zoom and Entanglement-Wedge Projector

Built directly from the full $`W(F_4)`$-covariant $`[[24, 1, 8]]_3`$ stabilizer check matrix of `Vibe.HolographicCode`, the $`23 \times 48`$ $`\mathrm{GF}(3)`$ check matrix verifies exact rank 23, 0 symplectic isotropy defects, and exact logical commutation $`\langle X_L, Z_L\rangle_\omega = 1 (mod 3)`$. Solving the $`\mathrm{GF}(3)`$ operator-cleaning linear system certifies `128 / 128` (100%) recovery of both $`X_L`$ and $`Z_L`$ across deterministic 7-of-24 boundary erasures, while erasing the exact weight-8 support $`\{0,1,2,3,4,5,6,7\}`$ of $`Z_L^{(8)}`$ strictly blocks recovery of $`X_L`$, confirming the sharp distance $`d = 8`$ boundary. Lifting a bulk operator from depth $`D`$ onto the $`D = 0`$ husk scales boundary wavelength and entanglement-wedge radius by $`(3 + 2\sqrt{2})^D`$.

### Thermodynamic Wake-Sink Cooling and Husk Work Coupler

Evolving a 2-level husk quantum battery ($`H_{\mathrm{husk}} = |1\rangle\langle1|`$) through a strictly unitary $`4 \times 4`$ collision model ($`\rho' = U_{\mathrm{swap}} (\rho_{\mathrm{husk}} \otimes \rho_{\mathrm{bath}}) U_{\mathrm{swap}}^{\dagger}`$) against maximally mixed waste-heat collisions ($`I_2 / 2`$) followed by fresh cold downward-cone collisions ($`\rho_{\mathrm{cone}} = \mathrm{diag}(0.985, 0.015)`$, zero bath-mode overwriting) sustains high Bloch coherence and exact quantum ergotropy $`W(\rho_{\mathrm{husk}}) = \mathrm{Tr}(H \rho_{\mathrm{husk}}) - \mathrm{Tr}(H \rho_{\mathrm{passive}})`$ across 48 work strokes ($`finalCoherenceOpen = 0.9227`$, $`cumulativeWorkOpen = 38.45`$), while a sealed 3-mode reflecting box with identical local unitary coupling equilibrates to trapped noise ($`finalCoherenceSealed = 0.0008`$, $`cumulativeWorkSealed = 5.94`$, a $`6.48\times`$ cumulative ergotropy advantage). Direct verification on the live $`4 \times 4`$ joint collision states certifies $`maxUnitarityErr = 3.14 \times 10^{-16}`$ and $`maxGlobalEntropyDrift = 4.44 \times 10^{-16}`$.

### Moving Bulk Warp and Regge Gravitational Shadow Coupler

A neutral persistent bulk excitation ($`q_{\mathrm{EM}} = 0`$, decoupled from husk electromagnetic fields as in `Vibe.PlebanskiDarkFlux`) at bulk depth $`D`$ induces an effective horosphere lift $`z_{\mathrm{eff}}(D) = z_0 (3 + 2\sqrt{2})^D`$ and weak-field warp potential $`\Phi(r, D) = -GM / \sqrt{r^2 + z_{\mathrm{eff}}(D)^2}`$. Surfacing toward $`D = 0`$ sharpens and deepens the husk gravitational shadow monotonically across every measured observable ($`GM = 0.04`$, $`z_0 = 0.6`$, impact parameter $`b = 2.0`$).

| Depth $`D`$ | Warp `w(D)` | Lift `z_eff` | Central $`\Phi`$ | Redshift `z_grav` | Regge Deficit $`\varepsilon`$ (rad) | RK4 Deflection (rad) | Born Linear Formula (rad) | Difference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.0 | 1.0000 | 0.600 | $`-0.06667`$ | 0.07417 | $`2.765 \times 10^{-2}`$ | 0.077543 | 0.073383 | $`4.16 \times 10^{-3}`$ |
| 0.5 | 0.4142 | 1.449 | $`-0.02761`$ | 0.02881 | $`2.536 \times 10^{-3}`$ | 0.053799 | 0.052463 | $`1.34 \times 10^{-3}`$ |
| 1.0 | 0.1716 | 3.497 | $`-0.01144`$ | 0.01164 | $`1.926 \times 10^{-4}`$ | 0.019634 | 0.019706 | $`7.19 \times 10^{-5}`$ |
| 1.5 | 0.0711 | 8.443 | $`-0.00474`$ | 0.00477 | $`1.395 \times 10^{-5}`$ | 0.004217 | 0.004240 | $`2.31 \times 10^{-5}`$ |
| 2.0 | 0.0294 | 20.382 | $`-0.00196`$ | 0.00197 | $`9.982 \times 10^{-7}`$ | 0.000750 | 0.000752 | $`1.77 \times 10^{-6}`$ |
| 3.0 | 0.0051 | 118.797 | $`-0.00034`$ | 0.00034 | $`5.059 \times 10^{-9}`$ | 0.000016 | 0.000016 | $`2.21 \times 10^{-9}`$ |

At $`D = 0`$, the nonlinear isotropic Fermat RK4 geodesic exceeds the first-order Born integral by $`4.16 \times 10^{-3}`$ rad due to the expected second-order $`O((GM / b)^2)`$ post-Newtonian deflection enhancement, converging to $`2.21 \times 10^{-9}`$ rad agreement in the weak-field regime at $`D = 3`$. All electromagnetic fields on the husk remain identically zero ($`E_{\mathrm{husk}} = 0`$, $`B_{\mathrm{husk}} = 0`$). Full nonlinear 4D continuum Einstein backreaction from bare $`U`$ remains explicitly Tier C open.

### Steered Geodesic-Arch Phase Synchronizer and No-Signaling Auditor

At $`R = 64`$, a steered phase-matched bulk arch maintains correlation fidelity 0.9453 compared to $`1.66 \times 10^{-4}`$ for unguided diffusion ($`5{,}704\times`$ gain), while remaining strictly inside the microscopic 4D $`\{3,4,3,4\}`$ causal light cone. Two independent fail-closed audits certify zero superluminal signaling:

1. On a 4-site partitioned 1-hop QCA chain ($`d(0, 3) = 3`$), the commutator $`\lVert [O_0(t), O_3(0)] \rVert_F`$ equals $`0.000000 \times 10^{+0}`$ identically for $`t = 1, 2`$ (outside the light cone) and rises to 3.6666 at $`t = 3`$ once the causal front arrives.
2. On a $`3 \times 3`$ entangled mixed qutrit state across five distinct local bulk unitaries (cyclic shift $`X_3`$, clock $`Z_3`$, Fourier $`F_3`$, non-Clifford cyclotomic $`T_3`$, and a Householder reflection), the distant reduced density matrix drift satisfies $`\max \lVert \rho_A(U_B) - \rho_A(I) \rVert_F = 1.45 \times 10^{-16}`$.
3. A Gisin-Polchinski nonlinear state-dependent negative control produces trace distance 0.5000, confirming that the auditor actively separates valid linear-unitary bulk couplings from FTL cheats.

## Constructive Lean 4.35.0 Formalization

The proof module `code/proof/Vibe/BulkHuskNavigation.lean` compiles cleanly under Lean `4.35.0` with 0 errors, 0 warnings, 0 `sorry`, 0 `axiom`, 0 `native_decide`, and five unconditional public headline theorems:

1. `thm_bhn_dive_traverse_surface_shortcut_and_focusing_cost`
2. `thm_bhn_commuting_square_slipstream_exact_bypass`
3. `thm_bhn_reversible_bulk_lookahead_and_wake_rudder_bijection`
4. `thm_bhn_bulk_depth_warp_shadow_monotone`
5. `thm_bhn_strict_one_hop_locality_and_partial_trace_no_signaling`

## Reproducibility

From the repository root, run the TypeScript verifier (which checks live TS computations, Rust `results-smoke.json` and `results-full.json` parity, HTML playground `<script>` validation, Lean static hygiene, open-source leak hygiene, and 10/10 perturbed-computation mutants), the Rust release tests, and the Lean kernel build:

```sh
npx tsx --no-warnings=ExperimentalWarning test/verify/bulk-husk-navigation.ts
cargo test --release --manifest-path code/compute/physics/bulk-husk-navigation-rust/Cargo.toml
elan run leanprover/lean4:v4.35.0 lake --dir code/proof build Vibe.BulkHuskNavigation
```
