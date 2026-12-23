# Fundamental Physics Walls and Nuisance-Projected Identifiability

This note documents the mathematical derivations, deterministic verification results, Lean 4.35.0 formal theorems, and explicit open boundaries across four unsolved physical frontiers alongside two empirical identifiability protocols and an automated manuscript dependency checker.

Every numerical value reported below is reproduced deterministically by `test/verify/physics-walls-and-identifiability.ts` (7/7 fail-closed gates, 6/6 negative-control mutants killed, 19.1 ms runtime, 131.0 MB RSS) and `task/check-paper-dag.ts`, paired with three public Grade-A headline theorems (plus three demoted private algebraic helpers) in `code/proof/Vibe/PhysicsWallsAndIdentifiability.lean`.

## Conceptual Dependency Graph

```text
[Version-Locked Constants & Artifact SHA-256 Digests]
   |-- CODATA-2022 (G_N, hbar, c, e, M_Pl, ell_P)
   |-- PDG-2024 (M_Z, alpha_EM^-1(M_Z), sin^2 theta_W, alpha_s, alpha_EM^-1(0))
   |-- Live Public JSON Bundles (Planck PR3, DESI DR2, Pantheon+, SH0ES, D_4 Rust JSONs)
   v
[Tooling & Empirical Identifiability]                [Four Fundamental Physics Walls]
   |-- Paper Backward-DAG Checker                       |-- Wall 2.1: 4D D_4 YM Crossover [beta_D, beta_UV]
   |     \input linearization -> Tarjan SCC             |     1-loop Lambda_{D_4}/Lambda_{Z^4} + Dobrushin + Balaban
   |     0 undefined refs, 0 cycles, Lean map           |-- Wall 2.2: Double-Horizon Warp lambda^{-2k}
   |-- Orthogonal Nuisance Projector P_perp             |     k = 80 -> 10^-122.49 + 4D unimodular decoupling
   |     P_perp = I - J_nu (J_nu^T J_nu)^+ J_nu^T       |-- Wall 2.4: Spin(10) RGE From M_heavy ~ 1.24e16 GeV
   |     |-- N = 84 2x2 TMS-EEG (rank 2 vs collapse)    |     1-loop slope obstruction + 2-loop PS split threshold
   |     |-- 4-Probe Cosmology (252 obs, Planck null)   |-- Wall 2.5: Non-Amenable Two-Sided Dispersion
   v                                                          N_D >= 18^D + T U T = U^-1 -> boundary isolation
[3 Public Lean 4.35.0 Headlines + 3 Private Helpers] + [6/6 Negative-Control Mutants Killed]
```

## Epistemic Scope and Boundary Summary

| Arena | Proven Algebra or Live Verification (Tier A / B) | Explicit Open Boundary (Tier C) |
| --- | --- | --- |
| Manuscript DAG (`0018`, `0019`, `0020`) | 287 labels, 356 references, 25 theorem/equation derivation edges, 0 cycles, 0 undefined targets | Prose forward previews (164 total) remain narrative signposts outside proofs |
| Human TMS-EEG ($`N = 84`$, $`2 \times 2`$) | Balanced $`rank(P_{\perp} J_\theta) = 2`$, $`\sigma_{\mathrm{min}} = 14.050`$, $`\kappa_F = 1.353`$, 100% nuisance-orthogonal vs confounded $`rank = 1`$ collapse | In-silico identifiability certification only, not human laboratory measurement |
| Four-Probe Cosmology (252 observables) | $`rank(P_{\perp} J_\theta) = 3`$, `A_log` retains 100.0% orthogonality yet yields Planck PR3 TT+TE+EE $`p = 0.850`$ (`Null`) | No primordial log-oscillation signal detected in Planck PR3 |
| Wall 2.1 ($`D_4`$ Yang-Mills) | Exact 1-loop $`\Lambda_{D_4}/\Lambda_{\mathbb{Z}^4}`$ (0.34371 $`\mathrm{SU}(2)`$, 0.29875 $`\mathrm{SU}(3)`$), Dobrushin $`\beta_D`$, Balaban $`\beta_{\mathrm{UV}}`$ window bounded | Analytic gap continuity across $`[\beta_D, \beta_{\mathrm{UV}}]`$ remains the open Clay Millennium problem |
| Wall 2.2 (Cosmological Constant $`\Lambda`$) | Exact $`(\lambda^{-1k})^2 = \lambda^{-1(2k)}`$ gives $`10^{-122}\cdot^{49}`$ at $`k = 80`$ (0.46 decades from $`\rho_\Lambda / M_{\mathrm{Pl}}^4`$) plus exact 4D unimodular shift decoupling | Deriving $`k = 80`$ dynamically and fixing the $`2.87\times`$ $`O(1)`$ prefactor from bare $`U`$ remain open |
| Wall 2.4 ($`\mathrm{Spin}(10)`$ RGE) | $`M_{\mathrm{heavy}} = 1.24`$ to $`1.30 \times 10^{16}\,\mathrm{GeV}`$ sits $`1.56\times`$ to $`1.64\times`$ ($`~1.60\times`$, $`+0.19`$ to $`+0.21`$ decades, corresponding to $`5.9\times`$ to $`7.2\times`$ or $`~6.6\times`$ uncertainty on $`\tau_p \propto M_X^4`$) above 2-loop gauge + $`(y_t, y_b, y_\tau)`$ Pati-Salam $`M_{\mathrm{GUT}} = 7.95 \times 10^{15}\,\mathrm{GeV}`$ | Pure single-scale non-SUSY SM misses unification by $`\Delta\alpha^{-1} = 8.13`$ ($`\sin^2 \theta_W = 0.20743`$), and heavy threshold splittings carry a $`~6.6\times`$ proton-lifetime uncertainty |
| Wall 2.5 (Past Hypothesis) | $`N_D \ge 18^D`$ eliminates finite-box Poincaré recurrence, and $`T U T = U^{-1}`$ proves exact two-sided dispersion symmetry | Initial low-entropy boundary smoothness at the waist remains an external boundary condition |

## Automated Paper Backward-DAG Audit

`task/check-paper-dag.ts` audits all 12 active LaTeX manuscripts (`text/0018-*` through `text/0029-*`, with the initial three-paper `0018..0020` snapshot tabulated below) in exact `\input{...}` document order, stripping LaTeX comments while preserving escaped percent signs. It extracts every `\label`, `\ref`, `\eqref`, `\pageref`, `\autoref`, and `\cref` token, constructs the directed dependency graph across theorem, lemma, proposition, corollary, definition, and equation nodes (combining direct proof/theorem references with paragraph-local derivation references), and runs Tarjan's strongly connected components algorithm to detect circular dependencies. It also inventories Lean `thm_*` and `<Module>.lean` citations against `code/proof/comparator.json` and `code/proof/Vibe/`.

| Manuscript | Files Scanned | Labels (`thm`/`eq` Nodes) | References | DAG Edges (`direct + para`) | Cycles | Undefined Targets | Lean Modules Cited |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Paper `0018` | 12 | 82 (35) | 150 | `0 + 3` | 0 | 0 | 10 (9 in comparator, 1 root `Vibe.lean`, 0 missing) |
| Paper `0019` | 9 | 75 (45) | 127 | `0 + 7` | 0 | 0 | 0 |
| Paper `0020` | 9 | 130 (90) | 79 | `10 + 5` | 0 | 0 | 0 |
| Total | 30 | 287 (170) | 356 | 25 (`10 + 15`) | 0 | 0 | 10 (0 missing) |

Across all three manuscripts, zero forward references occur inside any theorem, proof, or equation environment, zero duplicate labels exist, and zero circular dependencies occur.

## Nuisance-Projected Jacobian Conditioning

Statistical power alone cannot separate a target physical effect from conventional instrumental or astrophysical nuisances. Given a whitened forward observable map with target Jacobian $`J_\theta`$ and nuisance Jacobian $`J_\nu`$, the orthogonal projector onto the nuisance-free subspace is

```text
P_⊥ = I - J_ν (J_νᵀ J_ν)⁺ J_νᵀ
σ_min = min singular value of (P_⊥ J_θ)
κ_F = (σ_max / σ_min)²
```

Theorem `thm_pw_nuisance_projector_idempotent_and_orthogonal` proves unconditionally for arbitrary real finite-dimensional matrices that $`P_{\perp}^T = P_{\perp}`$, $`P_{\perp}^2 = P_{\perp}`$, $`P_{\perp} J_\nu = 0`$, $`P_{\perp} (J_\theta + J_\nu A) = P_{\perp} J_\theta`$, and $`v^T (P_{\perp} J_\theta)^T (P_{\perp} J_\theta) v \ge 0`$. The verifier `test/verify/physics-walls-and-identifiability.ts` computes $`P_{\perp}`$ via exact symmetric Jacobi eigendecomposition and applies it to both empirical protocols.

### Prospective Human TMS-EEG Protocol (`PW-1`)

For the prospective $`N = 84`$ $`2 \times 2`$ arousal-canceling factorial protocol over integration `I` and $`C`$-odd valence $`V`$, each of the four factorial cells $`(\pm I, \pm V)`$ feeds three whitened channels (`PCI`, frontal alpha asymmetry `FAA`, and late positive potential `LPP`), yielding a $`12 \times 2`$ target Jacobian $`J_\theta`$ projected against a $`12 \times 4`$ nuisance subspace spanning $`C`$-even arousal, baseline alpha offset, scalp EMG artifact, and uniform baseline drift.

| Design Configuration | $`rank(P_{\perp} J_\theta)`$ | $`\sigma_{\mathrm{min}}(P_{\perp} J_\theta)`$ | $`\sigma_{\mathrm{max}}(P_{\perp} J_\theta)`$ | $`\kappa_F`$ | Retention $`\lVert P_{\perp} j_k \rVert / \lVert j_k \rVert`$ | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Balanced $`2 \times 2`$ arousal-canceling | `2 / 2` | 14.0499 | 16.3438 | 1.3532 | 100.0%, 100.0% | Well-conditioned |
| Non-orthogonal arousal-confounded ($`V = a`$) | `1 / 2` | $`1.62 \times 10^{-13}`$ | 14.0499 | $`\infty`$ | Collapse | Unidentifiable |
| Rank-1 collapse control ($`V = f(I)`$) | `1 / 2` | 0.00 | 19.8696 | $`\infty`$ | Collapse | Rejected |

Theorem `thm_pw_balanced_2x2_valence_arousal_orthogonality` formalizes the exact $`4 \times 4`$ algebraic mechanism behind this separation. In the balanced factorial basis $`c_I = (+1, +1, -1, -1)`$ and $`c_V = (+1, -1, +1, -1)`$, both target columns sit strictly orthogonal to $`C`$-even arousal $`(1, 1, 1, 1)`$ with projected Gram determinant $`16 > 0`$, whereas any confounded valence vector in $`span(arousal, c_I)`$ collapses to exact determinant 0 after nuisance projection.

### Four-Probe Cosmology Likelihood (`PW-2`)

The four-probe cosmological verifier loads the locked public data bundles directly from disk and forms a 252-observable Cholesky-whitened forward map combining Planck 2018 PR3 binned TT (83 bins), TE (66 bins), and EE (66 bins) spectra, Planck compressed CMB distance priors $`(R, l_A, \omega_b)`$ (3 correlated observables), DESI DR2 2025 BAO (13 correlated observables), Pantheon+ 20-bin Hubble-flow Type Ia supernovae (20 correlated observables), and SH0ES 2022 $`H_0`$ (1 observable).

Projecting out the four conventional background and calibration nuisance parameters $`\nu = (H_0, \Omega_m, r_d, M_B)`$ against $`\theta = (A_{\mathrm{log}}, w_0, w_a)`$ at the exact $`\{3,4,3,4\}`$ Steinberg log-oscillation frequency $`\omega_{\mathrm{log}} = 2\pi / \ln(\lambda_{\mathrm{ball}}) = 2.162338`$ yields:

- Full rank $`rank(P_{\perp} J_\theta) = 3 / 3`$ with singular values `[678.40, 42.15, 4.48]` and Fisher condition number $`\kappa_F = 2.294 \times 10^4`$.
- Extending to both oscillation phases $`\theta = (A_{\mathrm{cos}}, A_{\mathrm{sin}}, w_0, w_a)`$ preserves full rank `4 / 4` ($`\sigma_{\mathrm{min}} = 4.479`$, $`\kappa_F = 2.513 \times 10^4`$).
- Per-parameter nuisance retention separates high-frequency CMB oscillations from smooth dark-energy evolution: `A_log` retains 100.00% of its norm after projecting out $`(H_0, \Omega_m, r_d, M_B)`$, whereas $`w_0`$ retains 12.23% and $`w_a`$ retains 13.17%.
- Evaluating the live Planck PR3 data directly at $`\omega_{\mathrm{log}} = 2.162338`$ confirms that `A_log` is both well-conditioned and empirically absent: TT-only (83 bins) gives $`\Delta\chi^2 = 0.1059`$ ($`p = 0.9484`$), and joint TT+TE+EE (215 bins) gives $`\hat{A} = 0.00101`$, $`\Delta\chi^2 = 0.3243`$, and $`p_{\mathrm{local}} = 0.8503`$ (mechanical verdict `Null`).

## Wall 2.1: Four-Dimensional $`D_4`$ Yang-Mills Crossover Window

The strong-coupling mass-gap regime and the weak-coupling ultraviolet regime on the flat $`D_4`$ triangular-plaquette lattice are both rigorously controlled, leaving an explicit finite intermediate crossover window $`[\beta_D, \beta_{\mathrm{UV}}]`$ where analytic gap continuity remains open.

Independent 4D Brillouin-zone Neville quadrature reproduces both exact unit-volume scalar tadpoles ($`I_0^{\mathbb{Z}^4} = 0.154933`$, $`I_0^{D_4, vol1} = 0.195487`$, matching Celmaster's shift $`\Delta F_0^{vol1} = 1.91834`$) and reconciles the 1-loop background-field matching $`\Lambda_{D_4}^{vol1} / \Lambda_{\mathbb{Z}^4} = \exp(-(c_{D_4} - c_{\mathbb{Z}^4}) / (2 b_0))`$ against `code/compute/physics/d4-perturbation-rust/results-full.json` and the certified integrated-arm $`B_9(U)`$ Dobrushin records in `code/compute/physics/d4-balaban-su3-scaling-rust/results-full.json`.

| Gauge Group | $`\Lambda_{MS} / \Lambda_{D_4}^{vol1}`$ | $`\Lambda_{D_4}^{vol1} / \Lambda_{\mathbb{Z}^4}`$ | Certified $`\beta_D`$ (Disjoint / Overlap) | Mapped MC Scaling Onset $`\beta_{\mathrm{MC}}`$ | Conservative Balaban $`\beta_{\mathrm{UV}}`$ | Open Window in Bare $`g_0^2 = N_c / \beta`$ |
| --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ | 57.6930 | 0.343706 | 0.296 / 0.311 | 1.448 | 18.563 | $`[0.108, 6.431]`$ |
| $`\mathrm{SU}(3)`$ | 96.4648 | 0.298746 | 0.581 / 0.589 | 3.405 | 49.500 | $`[0.061, 5.093]`$ |

Subsequent coupled $`B_{17}`$ certification in [certified-b17-yang-mills-and-witten-schrodinger.md](certified-b17-yang-mills-and-witten-schrodinger.md) (`Vibe.CertifiedB17YangMillsAndWittenSchrodinger`) upgrades the audited strong-coupling Dobrushin ceilings from the $`B_9`$ values above (0.311 / 0.589) to $`\mathrm{SU}(2)`$ $`\beta_D = 0.317`$ and $`\mathrm{SU}(3)`$ $`\beta_D = 0.601`$.

Here $`\beta_{\mathrm{UV}}`$ corresponds to requiring the exact weak-coupling $`D_4`$ triangular-plaquette fluctuation $`1 - \langle P\rangle_{D_4} = (11/64)(N_c^2 - 1) / \beta`$ (which is $`11/16`$ times the $`\mathbb{Z}^4`$ square-plaquette slope) to sit below the conservative small-field threshold $`1/36`$. Theorem `thm_pw_d4_ym_crossover_window_and_lambda_matching` proves the exact $`\Lambda`$-ratio contraction $`0 < \Lambda_{D_4} / \Lambda_{\mathbb{Z}^4} < 1`$, the $`11/16 < 1`$ plaquette slope reduction, and the coupling-inversion ordering $`0 < g_{\mathrm{UV}}^2 < g_D^2`$. Bridging $`[\beta_D, \beta_{\mathrm{UV}}]`$ unconditionally without Monte Carlo remains the open Clay Millennium Yang-Mills problem.

## Wall 2.2: Double-Horizon Exponential Scaling and Unimodular Decoupling

On the $`\{3,4,3,4\}`$ hyperbolic honeycomb, each cell-center step across a shared octahedral facet has exact hyperbolic distance $`\eta_0 = arccosh(3)`$ and exact horosphere warp factor $`\lambda = 3 + 2\sqrt{2} \approx 5.828427`$ ($`\lambda^{-1} = 3 - 2\sqrt{2}`$).

Comparing integer shell depth $`k = 80`$ against Planck 2018 cosmology ($`H_0 = 67.36 km/s/Mpc`$, $`\Omega_\Lambda = 0.6847`$) and CODATA-2022 $`\ell_P`$ yields two tightly coupled geometric ratios:

- Single-horizon ratio: $`\lambda^{-80}`$ gives $`log_{10}(\lambda^{-80}) = -61.2441`$, within 0.31 decades of the observed Planck-to-Hubble ratio $`log_{10}(\ell_P / R_H) = -60.9293`$.
- Double-horizon density ratio: squaring via $`(\lambda^{-1k})^2 = \lambda^{-1(2k)}`$ gives $`\lambda^{-160} = 3.249 \times 10^{-123}`$ ($`log_{10} = -122.4882`$), within 0.46 decades (a linear factor of $`2.87\times`$) of the observed vacuum energy density in full Planck units $`\rho_\Lambda / M_{\mathrm{Pl}}^4 = 3 \Omega_\Lambda (\ell_P / R_H)^2 / (8\pi) = 1.132 \times 10^{-123}`$ ($`log_{10} = -122.9461`$). In reduced Planck units $`\bar{M}_{\mathrm{Pl}} = M_{\mathrm{Pl}} / \sqrt{8\pi}`$, $`log_{10}(\rho_\Lambda / \bar{M}_{\mathrm{Pl}}^4) = -120.1457`$.

Theorem `thm_pw_double_horizon_warp_and_unimodular_decoupling` proves both the exact algebraic identity $`(\lambda^{-1k})^2 = \lambda^{-1(2k)}`$ with strict monotone decay in $`k`$ and exact four-dimensional trace-free unimodular decoupling: for any non-degenerate $`4 \times 4`$ metric satisfying $`\mathrm{Tr}(g^{-1} g) = 4`$, the trace-free stress-energy projection $`T_{\mathrm{tf}}(T) = T - (1/4) \mathrm{Tr}(g^{-1} T) g`$ satisfies $`T_{\mathrm{tf}}(T + c g) = T_{\mathrm{tf}}(T)`$ for every constant vacuum energy shift $`c`$ (verified numerically to $`2.19 \times 10^{-14}`$ at $`c = 100`$).

Two explicit open problems remain untouched by this match: unimodular decoupling removes radiative vacuum shifts from the local field equations without fixing the integration constant $`\Lambda_{\mathrm{int}}`$, and bare unitary dynamics $`U = P \circ C`$ does not yet derive $`k = 80`$ or the $`2.87\times`$ prefactor dynamically.

## Wall 2.4: $`\mathrm{Spin}(10)`$ Gauge Running From the Coarse-Graining Scale

Reconciling Bekenstein-Hawking horizon entropy with Sakharov induced gravity and an induced $`\mathrm{Spin}(10)`$ ultraviolet tower ($`48 \times 16`$ Dirac fermions) fixes a coarse-graining ratio $`b_{\mathrm{min}} = \sqrt{N_{\mathrm{eff}} / N_{\mathrm{crit}}}`$ of 9.191 (universal dispersion) or 8.746 ($`D_4`$ Wilson $`r_W = 1`$), placing the heavy unification threshold `M_heavy` at $`1.237 \times 10^{16}\,\mathrm{GeV}`$ (universal) to $`1.300 \times 10^{16}\,\mathrm{GeV}`$ (Wilson).

Gate `PW-5` runs coupled 1-loop and 2-loop RK4 Standard Model and Pati-Salam ($`\mathrm{SU}(4)_C \times \mathrm{SU}(2)_L \times \mathrm{SU}(2)_R`$) renormalization-group equations including top, bottom, and tau Yukawa feedback ($`y_t, y_b, y_\tau`$ via the Machacek-Vaughn two-loop matrix) together with non-circular perturbative `MS-bar` to on-shell QED running ($`\alpha_{\mathrm{EM}}^{-1}(M_Z) \to \alpha_{\mathrm{EM}}^{-1}(0)`$) to test both single-scale and split-threshold $`\mathrm{Spin}(10)`$ unification against PDG-2024 measurements ($`\alpha_{\mathrm{EM}}^{-1}(M_Z) = 127.951`$, $`\sin^2 \theta_W = 0.23122`$, $`\alpha_s(M_Z) = 0.1180`$, $`\alpha_{\mathrm{EM}}^{-1}(0) = 137.0360`$).

| Unification Branch | Scales | Unification Miss $`\Delta\alpha^{-1}`$ | Predicted $`\alpha_{\mathrm{EM}}^{-1}(M_Z)`$ | Predicted $`\sin^2 \theta_W(M_Z)`$ | Predicted $`\alpha_s(M_Z)`$ | Predicted $`\alpha_{\mathrm{EM}}^{-1}(0)`$ |
| --- | --- | --- | --- | --- | --- | --- |
| Single-scale non-SUSY SM at `M_heavy` | $`M_{\mathrm{GUT}} = 1.237 \times 10^{16}\,\mathrm{GeV}`$ | 8.20 (1L) / 8.13 (2L + Yuk) | 140.09 | 0.20743 | 0.1180 (anchor) | 149.94 |
| Exact split $`\mathrm{Spin}(10) \to PS \to \mathrm{SM}`$ | $`M_{\mathrm{PS}} = 1.436 \times 10^{11}\,\mathrm{GeV}`$, $`M_{\mathrm{GUT}} = 7.947 \times 10^{15}\,\mathrm{GeV}`$ | $`< 10^{-13}`$ (exact) | 127.951 | 0.23122 | 0.11800 | 137.0375 |
| Split PS pinned at $`M_{\mathrm{GUT}} = M_{\mathrm{heavy}}`$ | $`M_{\mathrm{PS}} = 8.846 \times 10^{10}\,\mathrm{GeV}`$, $`M_{\mathrm{GUT}} = 1.237 \times 10^{16}\,\mathrm{GeV}`$ | 0.344 | 127.747 | 0.23163 | 0.12308 ($`\Delta\alpha_s = +0.00508`$) | 136.820 |

Two complementary facts stand out cleanly without parameter fudging:

1. Pure single-scale non-SUSY Standard Model running fails exact unification at every scale. The 1-loop single-scale unification condition requires $`(\alpha_1^{-1} - \alpha_2^{-1}) / (\alpha_2^{-1} - \alpha_3^{-1}) = 218 / 115 = 1.8957`$, whereas PDG-2024 gives 1.3943, producing the $`\Delta\alpha^{-1} = 8.13`$ 2-loop (+Yukawa) miss and a 0.0238 shift in $`\sin^2 \theta_W`$.
2. Introducing the minimal Pati-Salam intermediate breaking scale yields a non-singular $`2 \times 2`$ linear threshold system ($`\det = -386 / 9 \neq 0`$) whose zero-threshold 2-loop (+Yukawa) unification scale $`7.947 \times 10^{15}\,\mathrm{GeV}`$ lies $`1.56\times`$ below $`M_{\mathrm{heavy}}^{univ} = 1.237 \times 10^{16}\,\mathrm{GeV}`$ and $`1.64\times`$ below $`M_{\mathrm{heavy}}^{Wilson} = 1.300 \times 10^{16}\,\mathrm{GeV}`$ (an average $`~1.60\times`$ scale uncertainty between `M_heavy` and $`M_{\mathrm{GUT}}`$). Because proton decay scales as $`\tau_p \propto M_X^4`$, this $`1.56\times`$ to $`1.64\times`$ ($`~1.60\times`$) scale gap translates into a $`5.9\times`$ to $`7.2\times`$ ($`~6.6\times`$) uncertainty on the predicted proton lifetime $`\tau_p`$. Pinning $`M_{\mathrm{GUT}} = M_{\mathrm{heavy}}`$ with zero GUT threshold splitting leaves a residual mismatch $`\Delta\alpha_{\mathrm{GUT}}^{-1} = 0.344`$ ($`\Delta\alpha_s = +0.00508`$), within standard $`O(1)`$ heavy-multiplet threshold splittings ($`45_H`$, $`120_H`$, $`126_H`$).

## Wall 2.5: Non-Amenable Two-Sided Dispersion and Boundary Isolation

On a finite periodic lattice, Poincaré recurrence returns any finite-dimensional unitary system arbitrarily close to its initial state. On the infinite $`\{3,4,3,4\}`$ cusp graph, shell counts obey the exact Steinberg recurrence $`N_0 = 1, N_1 = 18, N_2 = 330, N_3 = 6034, N_4 = 110298, \text{–}.`$ with $`N_D \ge 18^D`$ for every $`D \in \mathbb{N}`$ ($`N_{12} = 1.374 \times 10^{15}`$).

Theorem `thm_pw_nonamenable_twosided_dispersion_and_no_recurrence` proves two exact structural statements side by side:

1. **No finite-box recurrence:** Because $`18^D \le S(D)`$, both the accessible shell count $`S(D)`$ and the ternary state volume $`3^{S(D)}`$ strictly exceed every finite integer bound $`M`$, ruling out finite-box Poincaré recurrence on the infinite graph.
2. **Exact two-sided temporal dispersion symmetry:** For any dynamics $`U`$ with inverse $`U^{-1}`$ and time-reversal involution $`T`$ obeying $`T \circ U = U^{-1} \circ T`$, every $`n`$-step forward evolution conjugates exactly to $`n`$-step backward evolution ($`T(U^{[n]} x) = (U^{-1})^{[n]}(T x)`$). For every $`T`$-invariant radial observable $`R`$ ($`R(T x) = R(x)`$) and every $`T`$-symmetric minimum-support waist state $`x_0`$ ($`T x_0 = x_0`$), dispersion expands identically in both temporal directions: $`R((U^{-1})^{[n]} x_0) = R(U^{[n]} x_0)`$.

Gate `PW-6` verifies this behavior live on an exact orthogonal $`b = 18`$ radial Grover quantum walk ($`\lVert T U T - U^{-1} \rVert_F = 0.00`$), measuring $`\max |\langle r(+t)\rangle - \langle r(-t)\rangle| = 0.00`$ across $`t = 1\text{–}12`$ while $`\langle r(\pm t)\rangle`$ expands strictly outward from 0 to 8.0846. Hyperbolic non-amenability removes finite-box recurrence while leaving the choice of a low-entropy smooth waist (the Past Hypothesis) cleanly isolated as an initial boundary condition.

## Lean 4.35.0 Theorems and Negative-Control Mutant Audit

`code/proof/Vibe/PhysicsWallsAndIdentifiability.lean` contains three public Grade-A headline theorems (plus three demoted `private theorem` algebraic helpers: `thm_pw_d4_ym_crossover_window_and_lambda_matching`, `thm_pw_double_horizon_warp_and_unimodular_decoupling`, and `thm_pw_spin10_rge_unification_miss_and_threshold_shift`) with explicit `Scope:` and `Does not prove:` declarations within the first 60 lines, zero `sorry`, zero custom `axiom`, zero `native_decide`, and zero `open Classical`:

1. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_nuisance_projector_idempotent_and_orthogonal`
2. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_balanced_2x2_valence_arousal_orthogonality`
3. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_nonamenable_twosided_dispersion_and_no_recurrence`

Gate `PW-7` executes six deterministic per-equation negative-control mutants (`PW-M1` corrupted $`P_{\perp}`$ projector, `PW-M2` confounded TMS-EEG design, `PW-M3` 5% injected Planck log-oscillation signal, `PW-M4` inverted $`\Lambda_{\mathbb{Z}^4}/\Lambda_{D_4}`$ ratio, `PW-M5` perturbed $`k = 70`$ cosmological shell depth, and `PW-M6` unitary non-palindromic time-reversal break) and confirms 6/6 mutants killed with 0 survivors.
