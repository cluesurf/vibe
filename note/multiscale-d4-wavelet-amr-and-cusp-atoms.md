# Three-Level Conservative 3D $`D_4`$ Wavelet AMR and Nuclear-Cusp Atoms

Resolving a sharp nuclear Coulomb cusp ($`r \to 0`$, where $`\psi_{\mathrm{1s}}(r) \sim \exp(-Z r)`$ has a derivative kink) together with diffuse excited and molecular tails ($`r \sim 10 a_0`$) on a uniform 3D grid wastes $`O((L / h)^3)`$ degrees of freedom in smooth outer space. This module constructs and verifies a three-stage conservative multiscale engine on the 3D $`D_4`$-projected horosphere stencil: (1) a 3-level nested finite-volume Adaptive Mesh Refinement (AMR) Gauss-Poisson solver ($`h = 4, 2, 1`$, 1,408 active leaf cells versus 32,768 uniform fine cells, giving $`23.272727\times`$ spatial DOF compression) with exact Berger-Colella symmetric Gauss-flux refluxing across every coarse-fine interface, (2) exact reversible 3-octave 3D wavelet lifting compression combining Orthogonal Haar (exact Parseval $`L^2`$ truncation identity) and Deslauriers-Dubuc `CDF(2, 2)` Sweldens lifting ($`H^1`$-conforming smoothness with $`< 10^{-16}`$ inverse error and $`10^{-5}`$ to $`10^{-8}`$ Hamiltonian energy error at 5% to 20% retention), and (3) a variational 3-level nested $`Q_1`$ hierarchical $`D_4`$ AMR atomic eigensolver (975 DOFs versus 29,791 uniform $`31^3`$ fine DOFs, giving $`30.554872\times`$ compression) satisfying exact Rayleigh-Ritz monotonicity $`E_{\mathrm{fine}} \le E_{\mathrm{AMR},\mathrm{3L}} \le E_{\mathrm{AMR},\mathrm{2L}} \le E_{\mathrm{coarse}}`$ for Hydrogen ($`1\,\mathrm{s}`$, $`2\,\mathrm{s}`$, `2p`) and dual-center $`H_2^+`$ ($`1\sigma_g`$ bonding versus $`1\sigma_u`$ antibonding).

Every observable below is cross-checked to $`< 10^{-9}`$ between the pure TypeScript engine [multiscale-d4-wavelet-amr-and-cusp-atoms.ts](../code/physics/multiscale-d4-wavelet-amr-and-cusp-atoms.ts) and the zero-dependency Rust crate [multiscale-d4-wavelet-amr-rust](../code/compute/physics/multiscale-d4-wavelet-amr-rust/src/main.rs) (5/5 debug and release unit tests, zero external crates, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, generating `results-full.json` and `results-smoke.json`), audited fail-closed by [test/verify/multiscale-d4-wavelet-amr-and-cusp-atoms.ts](../test/verify/multiscale-d4-wavelet-amr-and-cusp-atoms.ts) (10/10 live perturbed-computation mutants killed), and backed by five constructive Lean `4.35.0` headline theorems in [MultiscaleD4WaveletAMRAndCuspAtoms.lean](../code/proof/Vibe/MultiscaleD4WaveletAMRAndCuspAtoms.lean).

## Epistemic Scope Ledger

| Tier | Scope and Verified Claims | Evidence Basis |
| :--- | :--- | :--- |
| **Tier A** | Exact Berger-Colella coarse-fine Gauss-flux telescoping conservation ($`\sum_{i \in S, j \notin S} F_{ij} = \sum_{i \in S} div_i`$) on any symmetric conductance network with exact nonzero pairwise and shell defect under asymmetric single-edge conductance perturbation, exact two-sided reversible lifting bijectivity ($`inv(fwd(x)) = x`$) for both Orthogonal Haar (preserving $`L^2`$ norm) and general Sweldens / Deslauriers-Dubuc `CDF(2, 2)` lifting (vanishing at interior midpoints on linear ramps), exact Parseval $`L^2`$ truncation identity $`\lVert c - c_K \rVert^2 = \sum_{i \notin K} c_i^2`$ with monotonic nested refinement, exact linear $`(7K + 1) m^3`$ versus exponential $`8^K m^3`$ AMR DOF compression scaling (1,408 vs 32,768 and 975 vs 29,791), and exact Rayleigh-Ritz variational monotonicity $`E_{\mathrm{fine}} \le E_{\mathrm{AMR}} \le E_{\mathrm{coarse}}`$ across nested subspaces $`V_{\mathrm{coarse}} \subset V_{\mathrm{AMR}} \subset V_{\mathrm{fine}}`$ plus 3D $`D_4`$ 18-neighbor fourth-moment isotropy | Five kernel-checked Lean `4.35.0` theorems (`thm_mdwa_*`, zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `unsafe`, $`implemented_{\mathrm{by}}`$, `lemma`, or `open Classical`), $`< 10^{-9}`$ TS/Rust parity, and 10/10 live perturbed-computation mutants killed |
| **Tier B** | Live 3-level conservative 3D $`D_4`$ finite-volume Gauss-Poisson solves (1,408 DOFs, $`23.272727\times`$ compression, shell flux errors $`7.550 \times 10^{-15}`$, $`1.132 \times 10^{-14}`$, $`1.599 \times 10^{-14}`$ and max per-cell divergence error $`2.498 \times 10^{-16}`$ versus unconfounded non-refluxed composite divergence violations 0.104837 on Level 1 with peak cell defect $`1.341 \times 10^{-3}`$ and 0.101761 on Level 0, $`88.532978\times`$ nuclear-core potential error reduction vs uniform coarse $`8^3`$, AMR Level 2 interior $`D_4`$ isotropy advantage $`18.588572\times`$ alongside cubic-interface face-jump regressions $`0.406791\times`$ on Level 1 and $`0.361540\times`$ on Level 0, and uniform-grid interior $`D_4`$ isotropy advantages $`210.177426\times`$ at $`32^3`$, $`280.881285\times`$ at $`24^3`$, and $`170.006020\times`$ at $`16^3`$), live 3-octave 3D wavelet compression on $`32^3 = 32{,}768`$ sites ($`5.551 \times 10^{-17}`$ Haar and $`2.776 \times 10^{-17}`$ `CDF(2, 2)` inverse errors, $`6.340 \times 10^{-16}`$ max Parseval truncation identity error, $`4.943 \times 10^{-8}`$ $`1\,\mathrm{s}`$ energy error at 20%), and live variational 3-level $`Q_1`$ AMR spectra for $`H`$ (975 DOFs, $`30.554872\times`$ compression, $`25{,}953.862532\times`$ $`1\,\mathrm{s}`$ error reduction relative to the uniform $`31^3`$ discrete fine-grid eigenstate alongside $`60.8\times`$ for $`2\,\mathrm{s}`$ and $`6.2\times`$ for `2p`) and dual-center $`H_2^+`$ ($`R_{\mathrm{eq}} = 2`$, $`D_e = 0.058642`$) | Deterministic zero-dependency Rust (`results-full.json`, `results-smoke.json`) and independent pure TypeScript engine verified fail-closed |
| **Tier C** | Explicitly **OPEN** boundaries: continuum $`h \to 0`$ Sobolev convergence rates for singular $`1/r`$ Coulomb potentials are not formalized inside Lean (`tier_c_continuum_singular_limit_closed_in_lean = false`), and multi-electron full configuration-interaction completeness beyond single-electron $`H`$ and $`H_2^+`$ remains outside this module (`tier_c_many_electron_ci_complete = false`) | Explicitly encoded in `epistemic_ledger`, Lean `Does not prove:` contracts, and enforced fail-closed in the verifier |

## Part 1 Conservative 3-Level 3D $`D_4`$ Finite-Volume AMR and Gauss-Flux Refluxing

The physical domain $`[-16, 16)^3`$ ($`L_{\mathrm{phys}} = 32`$) is partitioned into three properly nested finite-volume patches ($`8^3`$ cells per patch, refinement ratio 2): Level 0 ($`h_0 = 4`$, 448 active leaf cells outside $`[-8, 8)^3`$), Level 1 ($`h_1 = 2`$, 448 active leaf cells in $`[-8, 8)^3 \ [-4, 4)^3`$), and Level 2 ($`h_2 = 1`$, 512 active leaf cells in $`[-4, 4)^3`$). Total active DOFs are 1,408 versus $`32^3 = 32{,}768`$ uniform fine cells ($`23.272727\times`$ compression). Extending the same hierarchy to four levels ($`h = 8, 4, 2, 1`$) yields 1,856 active DOFs versus $`64^3 = 262{,}144`$ uniform fine cells ($`141.241379\times`$ compression).

Same-level edges carry conductance $`G_{uv} = h w_\delta`$ ($`w_1 = 1/3`$ on the 6 axial neighbors and $`w_2 = 1/6`$ on the 12 face-diagonal $`D_4`$ root neighbors, versus $`w_1 = 1, w_2 = 0`$ for cubic $`\mathbb{Z}^3`$). Coarse-fine interface rays carry the harmonic conductance $`G_{F, C} = (2/3) h_f w_\delta`$ applied symmetrically to both endpoints ($`F_{u \to v} + F_{v \to u} = 0`$), matching the 1D normal harmonic cell-center spacing $`(h_f + h_c) / 2 = (3/2) h_f`$ and guaranteeing exact algebraic Gauss-flux telescoping on every closed shell, while incurring $`O(1)`$ tangential and corner truncation error at cubic refinement boundaries because no transverse ghost interpolation is introduced.

With unit nuclear charge $`Q_{\mathrm{total}} = 1.0`$ placed symmetrically on the 8 innermost Level 2 cells $`(\pm0.5, \pm0.5, \pm0.5)`$, Jacobi-preconditioned CG converges in 30 iterations ($`rel_{\mathrm{residual}} = 6.723 \times 10^{-15}`$) and satisfies both per-shell Gauss conservation and per-cell composite divergence balance ($`max_u |div_{g_{D_4}}(u) - q(u)| = 2.498 \times 10^{-16}`$) to machine precision. To isolate Berger-Colella refluxing with zero conductance-scaling confound, the unconfounded non-refluxed control solves Levels 0, 1, and 2 one-way using the exact same $`(2/3) h_f w_\delta`$ harmonic coarse-fine conductance scale and drops only coarse-fine refluxing, creating spurious composite divergence ($`div_{g_{D_4}}(u) \neq 0`$) across the zero-charge Level 1 and Level 0 shells:

| Solver and Metric | Value | Composite Residual / Error | Status |
| :--- | :---: | :---: | :---: |
| **3-Level $`D_4`$ AMR Level 2 shell flux ($`\partial[-4, 4)^3`$)** | 1.000000 | $`7.550 \times 10^{-15}`$ | Exact conservation |
| **3-Level $`D_4`$ AMR Level 1 shell flux ($`\partial[-8, 8)^3`$)** | 1.000000 | $`1.132 \times 10^{-14}`$ | Exact conservation |
| **3-Level $`D_4`$ AMR Level 0 shell flux ($`\partial[-16, 16)^3`$)** | 1.000000 | $`1.599 \times 10^{-14}`$ | Exact conservation |
| **3-Level $`\mathbb{Z}^3`$ AMR Levels 2 / 1 / 0 shell fluxes** | 1.000000 | $`4.441 \times 10^{-16} / 8.882 \times 10^{-16} / 2.220 \times 10^{-16}`$ | Exact conservation |
| **Refluxed $`D_4`$ AMR max per-cell divergence error (all 1,408 cells)** | $`2.498 \times 10^{-16}`$ | $`< 10^{-14}`$ | Exact cell balance |
| **Unconfounded non-refluxed Level 1 $`\sum_{u \in L1} \Vert div(u) - q(u)\Vert`$** | 0.104837 | Peak cell defect $`1.341 \times 10^{-3}`$ | Reflux balance broken |
| **Unconfounded non-refluxed Level 0 $`\sum_{u \in L0} \Vert div(u) - q(u)\Vert`$** | 0.101761 | Spurious charge in zero-charge shell | Reflux balance broken |

Against the exact separable 3D `DST-I` uniform $`32^3`$ $`D_4`$ reference ($`discrete Gauss residual = 2.914 \times 10^{-16}`$, nuclear-core potential 0.091199 at $`h = 1`$ cell `(0.5, 0.5, 0.5)`), the 3-level AMR core potential at `(0.5, 0.5, 0.5)` (0.092007, relative error 0.008864 = 0.886%) cuts nuclear-core error by $`88.532978\times`$ compared to the uniform coarse $`8^3`$ cell at $`(2, 2, 2)`$ (0.019627, relative error 0.784786 = 78.479%), while tracking cell-averaged uniform $`32^3`$ on the outer shells to 4.295% (Level 1) and 3.214% (Level 0).

Evaluating free-space Coulomb outer boundary conditions ($`\varphi_{\mathrm{ext}} = 1 / (4 \pi r)`$) separates AMR interior and cubic-interface behavior from uniform-grid lattice stencil isotropy across three distinct uniform resolutions ($`32^3`$, $`24^3`$, and $`16^3`$):

| Grid and Probe Pair (Equal Radius $`r`$) | $`D_4`$ Angular Spread | $`\mathbb{Z}^3`$ Angular Spread | $`D_4`$ Advantage ($`\mathbb{Z}^3 / D_4`$) | Regime |
| :--- | :---: | :---: | :---: | :--- |
| **3-Level AMR Level 2 (`(2.5, 0.5, 0.5)` vs `(1.5, 1.5, 1.5)`)** | 0.001897 | 0.035272 | $`18.588572\times`$ | AMR fine interior |
| **3-Level AMR Level 1 ($`(7, 1, 1)`$ vs $`(5, 5, 1)`$)** | 0.029209 | 0.011882 | $`0.406791\times`$ | Cubic-interface regression |
| **3-Level AMR Level 0 ($`(14, 2, 2)`$ vs $`(10, 10, 2)`$)** | 0.021400 | 0.007737 | $`0.361540\times`$ | Cubic-interface regression |
| **Uniform $`32^3`$ ($`h = 1`$, $`r = \sqrt{6}.75`$ cells)** | $`1.968 \times 10^{-4}`$ | 0.041360 | $`210.177426\times`$ | Uniform interior |
| **Uniform $`24^3`$ ($`h = 4/3`$, $`r = \sqrt{6}.75`$ cells)** | $`1.550 \times 10^{-4}`$ | 0.043540 | $`280.881285\times`$ | Uniform interior |
| **Uniform $`16^3`$ ($`h = 2`$, $`r = \sqrt{6}.75`$ cells)** | $`2.834 \times 10^{-4}`$ | 0.048188 | $`170.006020\times`$ | Uniform interior |

On uniform grids ($`32^3`$, $`24^3`$, $`16^3`$), $`D_4`$ delivers $`170\times`$ to $`281\times`$ smaller angular spread than cubic $`\mathbb{Z}^3`$, and inside the refined AMR Level 2 patch it retains an $`18.588572\times`$ advantage. On the coarse AMR shells outside the fine patch (Level 1 at $`0.406791\times`$ and Level 0 at $`0.361540\times`$), cubic refinement-box corners inject $`O(1)`$ tangential face-jump anisotropy because $`D_4`$ face-diagonal rays cross the square coarse-fine interface without transverse ghost interpolation.

## Part 2 Reversible 3D Wavelet Lifting Compression

On the $`32^3 = 32{,}768`$-site 3D $`D_4`$ atomic grid (3 octaves, $`32 \to 16 \to 8 \to 4`$, exact 3D $`D_4`$ Gauss-law potential with $`g = 8.0`$ and $`Z_{\mathrm{eff}} = 0.60`$), both Orthogonal Haar lifting and Deslauriers-Dubuc `CDF(2, 2)` Sweldens lifting achieve machine-precision forward-inverse reversibility across all four normalized orbitals ($`\max \lVert W^{-1}(W(\psi)) - \psi \rVert_\infty = 5.551 \times 10^{-17}`$ for Haar and $`2.776 \times 10^{-17}`$ for `CDF(2, 2)`). Orthogonal Haar conserves $`L^2`$ norm to $`5.818 \times 10^{-14}`$ and satisfies the exact Parseval truncation identity $`|\lVert \psi - \psi_K \rVert_2^2 - \sum_{i \notin K} c_i^2| \le 6.340 \times 10^{-16}`$ across every orbital and retention threshold.

Because `CDF(2, 2)` lifting produces continuous $`H^1`$-conforming reconstructions with vanishing midpoint details on linear ramps, retaining only the top 5% (1,638), 10% (3,277), and 20% (6,554) adaptive wavelet coefficients concentrates fine detail near the nuclear cusp (68.57% inside $`[-6, 6)^3`$ for $`1\,\mathrm{s}`$, 67.92% for $`H_2`$ bonding) and reproduces the exact 3D $`D_4`$ Hamiltonian expectation value $`\langle\psi|H_{D_4}|\psi\rangle`$ to high accuracy:

| Orbital (`Exact E`) | 5% `CDF(2,2)` $`\Vert \Delta E\Vert`$ | 10% `CDF(2,2)` $`\Vert \Delta E\Vert`$ | 20% `CDF(2,2)` $`\Vert \Delta E\Vert`$ | 5% Cusp Fraction |
| :--- | :---: | :---: | :---: | :---: |
| **$`1\,\mathrm{s}`$ ($`-0.163024`$)** | $`1.648 \times 10^{-5}`$ | $`1.244 \times 10^{-6}`$ | $`4.943 \times 10^{-8}`$ | 68.57% |
| **$`2\,\mathrm{s}`$ ($`-0.011018`$)** | $`1.850 \times 10^{-4}`$ | $`4.442 \times 10^{-5}`$ | $`1.546 \times 10^{-5}`$ | 43.52% |
| **$`2p_z`$ ($`-0.014614`$)** | $`3.117 \times 10^{-4}`$ | $`3.475 \times 10^{-5}`$ | $`5.754 \times 10^{-6}`$ | 60.92% |
| **`h2_bonding` ($`-0.308817`$)** | $`2.355 \times 10^{-5}`$ | $`1.134 \times 10^{-6}`$ | $`4.067 \times 10^{-8}`$ | 67.92% |

## Part 3 Variational 3-Level 3D $`D_4`$ AMR Atomic Eigenproblem

On $`[-16, 16]^3`$ with $`31^3 = 29{,}791`$ uniform fine interior vertices ($`h_{\mathrm{fine}} = 1`$, exact $`31^3`$ $`D_4`$ Gauss-law Green's function with discrete Gauss residual $`7.893 \times 10^{-16}`$, dimensionless coupling $`g = 8.0`$), three strictly nested $`H^1`$-conforming $`Q_1`$ hierarchical subspaces are constructed: uniform coarse (343 DOFs at $`h_0 = 4`$), 2-level AMR (659 DOFs adding 316 $`h_1 = 2`$ mid-shell nodes), and 3-level AMR (975 DOFs adding 316 $`h_2 = 1`$ nuclear-cusp nodes, achieving $`30.554872\times`$ spatial DOF compression versus 29,791).

Because $`V_{\mathrm{coarse}} \subset V_{\mathrm{AMR},\mathrm{2L}} \subset V_{\mathrm{AMR},\mathrm{3L}} \subset V_{\mathrm{fine}}`$ holds identically on the literal $`31^3`$ operator $`H_{\mathrm{fine}} = (1/2)(-\Delta_{D_4}) + V_{D_4}`$, every Hydrogen eigenstate satisfies exact Rayleigh-Ritz variational monotonicity (verified by lifting every AMR eigenvector back to all 29,791 sites with $`\max Rayleigh error = 5.662 \times 10^{-15}`$, alongside unreduced $`31^3`$ Lanczos residuals $`1.032 \times 10^{-14}`$ for $`A_{\mathrm{1g}}`$ and $`2.965 \times 10^{-14}`$ for $`T_{\mathrm{1u}}`$):

| Hydrogen Orbital | Uniform Fine $`31^3`$ (29,791) | 3-Level AMR (975) | 2-Level AMR (659) | Uniform Coarse $`7^3`$ (343) |
| :--- | :---: | :---: | :---: | :---: |
| **$`1\,\mathrm{s}`$ ($`A_{\mathrm{1g}}`$)** | $`-0.718656`$ | $`-0.718635`$ | $`-0.303386`$ | $`-0.180392`$ |
| **$`2\,\mathrm{s}`$ ($`A_{\mathrm{1g}}`$)** | $`-0.070670`$ | $`-0.069763`$ | $`-0.033280`$ | $`-0.015560`$ |
| **`2p` ($`T_{\mathrm{1u}}`$)** | $`-0.016120`$ | $`-0.014913`$ | $`-0.013593`$ | $`-0.008621`$ |

For the $`1\,\mathrm{s}`$ ground state, uniform coarse $`7^3`$ misses the uniform $`31^3`$ discrete fine-grid eigenstate ($`-0.718656`$) by 0.538264, whereas 3-level AMR (975 DOFs) drops that discrete-reference error to $`2.074 \times 10^{-5}`$, a **$`25{,}953.862532\times`$ error reduction** relative to the uniform $`31^3`$ discrete fine-grid eigenstate (not continuum $`-1/2 Ha`$), alongside $`60.8\times`$ error reduction for $`2\,\mathrm{s}`$ (0.055110 to $`9.069 \times 10^{-4}`$) and $`6.2\times`$ for `2p` ($`7.498 \times 10^{-3}`$ to $`1.206 \times 10^{-3}`$), all at $`30.554872\times`$ fewer DOFs than uniform $`31^3`$.

Deploying two nested fine cusp patches around dual nuclei at $`(0, 0, \pm R / 2)`$ with live $`31^3`$ $`D_4`$ nuclear-nuclear repulsion $`+g G_{D_4}(0, 0, R)`$ yields clean variational $`H_2^+`$ bonding ($`1\sigma_g`$) and antibonding ($`1\sigma_u`$) curves with equilibrium $`R_{\mathrm{eq}} = 2`$, dissociation energy $`D_e = 0.058642`$, and repulsive inner barrier 0.196880:

| Separation $`R`$ | Dual-Center AMR DOFs | $`1\sigma_g`$ AMR | $`1\sigma_u`$ AMR | $`1\sigma_g`$ Coarse $`7^3`$ | Splitting $`E(1\sigma_u) - E(1\sigma_g)`$ |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **0 (inner wall)** | 975 | $`-0.580374`$ | $`+2.354792`$ | $`+1.894250`$ | 2.935167 |
| **2 ($`R_{\mathrm{eq}}`$)** | 1,055 | $`-0.777254`$ | $`-0.645325`$ | $`-0.175618`$ | 0.131929 |
| **4** | 1,233 | $`-0.724675`$ | $`-0.712848`$ | $`-0.185620`$ | 0.011827 |
| **6** | 1,313 | $`-0.719222`$ | $`-0.718116`$ | $`-0.167782`$ | 0.001106 |
| **8** | 1,469 | $`-0.718704`$ | $`-0.718601`$ | $`-0.186357`$ | 0.000103 |
| **10 (dissoc)** | 1,451 | $`-0.718613`$ | $`-0.718609`$ | $`-0.150142`$ | $`3.851 \times 10^{-6}`$ |

At $`R_{\mathrm{eq}} = 2`$, the uniform $`31^3`$ fine benchmark gives $`E_{1\sigma_g} = -0.777277`$ and $`E_{1\sigma_u} = -0.645343`$, confirming strict variational bracketing $`E_{\mathrm{fine}} \le E_{\mathrm{AMR}} \le E_{\mathrm{coarse}}`$ for both bonding and antibonding states with $`2.216 \times 10^{-5}`$ bonding accuracy at 1,055 DOFs ($`28.24\times`$ compression).

## Constructive Lean `4.35.0` Theorems

All five public headline theorems in [MultiscaleD4WaveletAMRAndCuspAtoms.lean](../code/proof/Vibe/MultiscaleD4WaveletAMRAndCuspAtoms.lean) carry explicit `Scope:` and `Does not prove:` contracts and compile cleanly under Lean `4.35.0` with zero warnings:

1. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_berger_colella_gauss_flux_conservation`
2. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_reversible_lifting_bijection`
3. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_parseval_wavelet_truncation_bound`
4. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_nested_amr_dof_compression_scaling`
5. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_variational_rayleigh_ritz_amr_monotonicity`
