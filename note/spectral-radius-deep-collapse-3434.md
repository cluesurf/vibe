# Spectral Radius Deep Collapse and High-Degree Algebraic Exclusion on $`\{3,4,3,4\}`$

## Overview

This dossier documents the tightened certified spectral radius bracket, the exact product suffix automaton $`S_6 x CF_4`$, the Collatz-Wielandt geometric-window finite-support Rayleigh-Ritz certification, and the high-degree algebraic root-exclusion sweep for the 24-regular Cayley graph $`W(Gamma_{24})`$ of the 4D $`\{3,4,3,4\}`$ right-angled Coxeter honeycomb.

All computational certificates are generated deterministically by the zero-dependency Rust engine in [src/main.rs](../code/compute/physics/spectral-radius-depth8-rust/src/main.rs), archived in [results-full.json](../code/compute/physics/spectral-radius-depth8-rust/results-full.json), formalized in Lean 4.35.0 in [SpectralRadiusDeepCollapse3434.lean](../code/proof/Vibe/SpectralRadiusDeepCollapse3434.lean), and independently audited in exact arbitrary-precision `BigInt` arithmetic by [spectral-radius-deep-collapse-3434.ts](../test/verify/spectral-radius-deep-collapse-3434.ts).

## Certified Spectral Radius Bracket and Normalized Gap

The tightened certified rational bracket for the adjacency spectral radius $`rho = rho(A)`$ of $`W(Gamma_{24})`$ is:

- Tightened finite-support lower bound: $`L_{\mathrm{cert}} = 11443032033 / 1000000000`$ (11.443032033), strictly advancing past the prior certified lower bound $`L_{\mathrm{prev}} = 11443031576 / 1000000000`$ (11.443031576).
- Depth-7 uniform suffix upper reference: $`U_7 = 789343379044279 / 68979860000000`$ (11.443099174807).
- Self-contained product suffix upper bound ($`S_6 x CF_4`$): $`U_{S_6 x CF_4} = 2446924688181083 / 213833350000000`$ (11.443138725466).
- Depth-6 uniform suffix upper bound: $`U_6 = 120137809687783 / 10498605000000`$ (11.443216473787).
- Depth-5 uniform suffix upper bound: $`U_5 = 1132543899558311 / 98966620000000`$ (11.443695859860).

The strict rational ladder ordering $`913 / 80 < L_{\mathrm{prev}} < L_{\mathrm{cert}} < U_7 < U_{S_6 x CF_4} < U_6 < U_5`$ narrows the bracket width against $`U_7`$ to $`6.71418 \times 10^{-5}`$ (below `67142 / 1000000000`) and pins the normalized spectral gap $`lambda_{\mathrm{gap}} = 1 - rho / 24`$ strictly inside `(0.523204201, 0.523206999)`, proving $`5232042 / 10000000 < lambda_{\mathrm{gap}} < 523207 / 1000000`$.

## Exact Product Automaton $`S_6 x CF_4`$ and Upper-Bound Scaling

Right-to-left Cartier-Foata block-suffix truncation $`CF_m`$ (tracking the $`m`$ rightmost maximal cliques under right generator multiplication) forms a deterministic exact right congruence on $`W(Gamma_{24})`$ for every $`m \ge 1`$, verified directly against the exact Steinberg spherical shells $`r = 1\text{–}7`$ (1 through 935,634,552).

Taking the exact fiber product $`S_6 x CF_4`$ modulo the full $`W(F_4)`$ symmetry group (order 1,152) yields 1,082,773 states and 1,964,517 oriented flags (`1.83x` the state count of $`S_6`$ and $`1/10`$ the state count of $`S_7`$). Exact `u128` rational Nagnibeda-Schur certification converges in $`5.79 s`$ with primal-dual gap $`2.74 \times 10^{-7}`$ to $`U_{S_6 x CF_4} = 11.4431387255`$, closing 66.3% of the $`S_6`$ to $`U_7`$ excess gap and improving the asymptotic state-efficiency constant $`(U - rho) * sqrt(N_{\mathrm{states}})`$ by 31% relative to uniform word-length suffix automata (0.083 versus 0.121 to 0.130).

## High-Mass Split-Quint Lower Bound and Geometric-Window Certification

On the lower side, replacing unpreconditioned first-order updates with diagonally mass-preconditioned alternating Barzilai-Borwein optimization ($`d_{\mathrm{tr}} = g_{\mathrm{tr}} / (mass_{\mathrm{tr}} + eps)`$) resolves the $`10^6`$ stationary-mass conditioning spread across Cartier-Foata transitions:

- $`L_1 = 11.415198741`$, $`L_2 = 11.438403316`$, $`L_3 = 11.442195882`$.
- Top-60,000 Split-Quad 4-step (64,440 states, 7,548,518 transitions, 87.87% mass, exact subspace-lift parity error $`2.07 \times 10^{-9}`$): $`L_{\mathrm{4p}} = 11.442967848`$, beating the prior 80,000-state 4-step optimum (11.442951009) at three-quarters the state count.
- Top-145,000 Split-Quint 5-step (209,440 states, 22,725,314 transitions, 40.46% mass, exact subspace-lift parity error $`2.84 \times 10^{-14}`$): $`L_{\mathrm{5p}} = 11.443032133`$.

Rather than executing thousands of sequential outward-rounded matrix-vector products, a single IEEE-754 1-ULP outward-rounded Collatz-Wielandt pass certifies $`alpha_{\mathrm{lo}} * p_l \le p_l M \le alpha_{\mathrm{hi}} * p_l`$ componentwise with $`alpha_{\mathrm{lo}} = 0.999999999999849`$ and $`alpha_{\mathrm{hi}} = 1.000000000000153`$. By induction on $`t \ge 0`$, this certifies a $`K = 40{,}000`$ sine-windowed finite-support test vector ($`m \le 28`$ overlap cascade) in under $`0.1 s`$ with only $`9.9 \times 10^{-8}`$ window loss (`14x` smaller than prior $`K = 5{,}000`$ certification), yielding $`L_{\mathrm{cert}} = 11443032033 / 1000000000`$. Both negative controls behave as required: truncating to $`K = 40`$ collapses the certified lower bound to 11.413178, and zeroing the variational weights collapses it to 11.260486.

## High-Degree Algebraic Exclusion and Deterministic LLL Search

Using exact `BigInt` evaluation at the certified rational endpoints $`[L_{\mathrm{cert}}, U_7]`$ together with derivative-interval pruning on $`y = x - 11`$, the engine sweeps 3,763,088 primitive integer polynomials across degrees 1 through 6 in $`0.45 s`$:

- Degree 1, height $`\le 200`$: `48,925 / 48,926` eliminated (1 survivor, $`904 / 79 = 11.443037975`$).
- Degree 2, height $`\le 30`$: `91,089 / 91,090` eliminated (1 survivor, $`10 y^2 - 27 y + 10 = 0`$, root 11.443082143).
- Degree 3, height $`\le 18`$: `816,240 / 816,262` eliminated (22 survivors).
- Degree 4, height $`\le 10`$: `1,778,484 / 1,778,530` eliminated (46 survivors, with 0 survivors at height $`\le 5`$, confirming `17 / 17` elimination of the prior degree $`\le 4`$, height $`\le 5`$ list).
- Degree 5, height $`\le 5`$: 726,716 of 726,726 eliminated (10 survivors), newly eliminating $`2 y^5 + y^4 + 2 y^3 + 5 y^2 + 4 y - 3`$ (root 11.443023365) and $`2 y^5 + 4 y^4 - 5 y^3 - 5 y^2 - 4 y + 3`$ (root 11.443025137).
- Degree 6, height $`\le 3`$: `301,545 / 301,554` eliminated (9 survivors).
- Natural $`\{3,4,3,4\}`$ families (`12 / 12` eliminated): includes `2 sqrt(23)`, `sqrt(24)`, `sqrt(55)`, `1 + sqrt(109)`, the Steinberg denominator cubic $`x^3 - 24 x^2 + 96 x + 96`$ ($`mu = 18.2787`$), and the Steinberg cogrowth sextic $`x^6 - 96 x^4 + 1536 x^2 + 6144`$ ($`2 sqrt(mu) = 8.550725`$).

Deterministic LLL integer-relation search at $`10^6`$ precision across degrees 2 through 12 produces only generic Minkowski lattice vectors whose coefficient norms scale as expected from random 5-digit approximations ($`max_{\mathrm{coeff}} = 59`$ at degree 2, 15 at degree 3, 7 at degree 4, 4 at degree 6, 2 to 3 at degrees `7..12`). No verified low-height minimal polynomial for `rho` is found.

## Lean 4.35.0 Formalization and Verification Boundary

The module [SpectralRadiusDeepCollapse3434.lean](../code/proof/Vibe/SpectralRadiusDeepCollapse3434.lean) proves five `public` headline theorems (`thm_srdc_schur_and_geometric_window_framework`, `thm_srdc_tightened_spectral_bracket_and_gap`, `thm_srdc_real_root_elimination_deg2_to_deg4`, `thm_srdc_real_root_elimination_deg5_and_deg6`, and `thm_srdc_honest_spectral_closure_summary`) with zero `sorry`, `admit`, `axiom`, `native_decide`, `open Classical`, or `unsafe`. Every Taylor monotonicity real-root elimination obligation (`12 / 12`) is independently cross-verified in exact `BigInt` inside [spectral-radius-deep-collapse-3434.ts](../test/verify/spectral-radius-deep-collapse-3434.ts) alongside `10 / 10` live perturbed-computation mutants.

Scope boundary: Lean formally proves the general rational Schur reciprocal-weight upper theorem, the general Collatz-Wielandt lower and geometric-window induction theorems, the exact rational bracket and gap ordering, and universal real-number exclusion of twelve explicit degree `2..6` polynomials over $`[L_{\mathrm{cert}}, U_7]`$. Replay of the `1.08M`-state $`S_6 x CF_4`$ Schur certificate and the 209,440-state Split-Quint Rayleigh-Ritz optimization rests on the deterministic Rust verifier and its unit tests, and the exact algebraicity or transcendence of `rho({3,4,3,4})` remains open.
