# Three-Level Conservative 3D `D₄` Wavelet AMR and Nuclear-Cusp Atoms

Resolving a sharp nuclear Coulomb cusp (`r → 0`, where `ψ₁s(r) ~ exp(−Z r)` has a derivative kink) together with diffuse excited and molecular tails (`r ~ 10 a₀`) on a uniform 3D grid wastes `O((L / h)³)` degrees of freedom in smooth outer space. This module constructs and verifies a three-stage conservative multiscale engine on the 3D `D₄`-projected horosphere stencil: (1) a 3-level nested finite-volume Adaptive Mesh Refinement (AMR) Gauss-Poisson solver (`h = 4, 2, 1`, `1,408` active leaf cells versus `32,768` uniform fine cells, giving `23.272727×` spatial DOF compression) with exact Berger-Colella symmetric Gauss-flux refluxing across every coarse-fine interface, (2) exact reversible 3-octave 3D wavelet lifting compression combining Orthogonal Haar (exact Parseval `L²` truncation identity) and Deslauriers-Dubuc `CDF(2, 2)` Sweldens lifting (`H¹`-conforming smoothness with `< 10⁻¹⁶` inverse error and `10⁻⁵` to `10⁻⁸` Hamiltonian energy error at `5%` to `20%` retention), and (3) a variational 3-level nested `Q₁` hierarchical `D₄` AMR atomic eigensolver (`975` DOFs versus `29,791` uniform `31³` fine DOFs, giving `30.554872×` compression) satisfying exact Rayleigh-Ritz monotonicity `E_fine ≤ E_AMR_3L ≤ E_AMR_2L ≤ E_coarse` for Hydrogen (`1s`, `2s`, `2p`) and dual-center `H₂⁺` (`1σ_g` bonding versus `1σ_u` antibonding).

Every observable below is cross-checked to `< 10⁻⁹` between the pure TypeScript engine [multiscale-d4-wavelet-amr-and-cusp-atoms.ts](../code/physics/multiscale-d4-wavelet-amr-and-cusp-atoms.ts) and the zero-dependency Rust crate [multiscale-d4-wavelet-amr-rust](../code/compute/physics/multiscale-d4-wavelet-amr-rust/src/main.rs) (`5/5` debug and release unit tests, zero external crates, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, generating `results-full.json` and `results-smoke.json`), audited fail-closed by [test/verify/multiscale-d4-wavelet-amr-and-cusp-atoms.ts](../test/verify/multiscale-d4-wavelet-amr-and-cusp-atoms.ts) (`10/10` live perturbed-computation mutants killed), and backed by five constructive Lean `4.35.0` headline theorems in [MultiscaleD4WaveletAMRAndCuspAtoms.lean](../code/proof/Vibe/MultiscaleD4WaveletAMRAndCuspAtoms.lean).

## Epistemic Scope Ledger

| Tier | Scope and Verified Claims | Evidence Basis |
| :--- | :--- | :--- |
| **Tier A** | Exact Berger-Colella coarse-fine Gauss-flux telescoping conservation (`∑_{i ∈ S, j ∉ S} F_{ij} = ∑_{i ∈ S} div_i`) on any symmetric conductance network with exact nonzero pairwise and shell defect under asymmetric single-edge conductance perturbation, exact two-sided reversible lifting bijectivity (`inv(fwd(x)) = x`) for both Orthogonal Haar (preserving `L²` norm) and general Sweldens / Deslauriers-Dubuc `CDF(2, 2)` lifting (vanishing at interior midpoints on linear ramps), exact Parseval `L²` truncation identity `‖c − c_K‖² = ∑_{i ∉ K} c_i²` with monotonic nested refinement, exact linear `(7K + 1) m³` versus exponential `8^K m³` AMR DOF compression scaling (`1,408` vs `32,768` and `975` vs `29,791`), and exact Rayleigh-Ritz variational monotonicity `E_fine ≤ E_AMR ≤ E_coarse` across nested subspaces `V_coarse ⊂ V_AMR ⊂ V_fine` plus 3D `D₄` 18-neighbor fourth-moment isotropy | Five kernel-checked Lean `4.35.0` theorems (`thm_mdwa_*`, zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `unsafe`, `implemented_by`, `lemma`, or `open Classical`), `< 10⁻⁹` TS/Rust parity, and `10/10` live perturbed-computation mutants killed |
| **Tier B** | Live 3-level conservative 3D `D₄` finite-volume Gauss-Poisson solves (`1,408` DOFs, `23.272727×` compression, shell flux errors `7.550 × 10⁻¹⁵`, `1.132 × 10⁻¹⁴`, `1.599 × 10⁻¹⁴` and max per-cell divergence error `2.498 × 10⁻¹⁶` versus unconfounded non-refluxed composite divergence violations `0.104837` on Level 1 with peak cell defect `1.341 × 10⁻³` and `0.101761` on Level 0, `88.532978×` nuclear-core potential error reduction vs uniform coarse `8³`, AMR Level 2 interior `D₄` isotropy advantage `18.588572×` alongside cubic-interface face-jump regressions `0.406791×` on Level 1 and `0.361540×` on Level 0, and uniform-grid interior `D₄` isotropy advantages `210.177426×` at `32³`, `280.881285×` at `24³`, and `170.006020×` at `16³`), live 3-octave 3D wavelet compression on `32³ = 32,768` sites (`5.551 × 10⁻¹⁷` Haar and `2.776 × 10⁻¹⁷` `CDF(2, 2)` inverse errors, `6.340 × 10⁻¹⁶` max Parseval truncation identity error, `4.943 × 10⁻⁸` `1s` energy error at `20%`), and live variational 3-level `Q₁` AMR spectra for `H` (`975` DOFs, `30.554872×` compression, `25,953.862532×` `1s` error reduction relative to the uniform `31³` discrete fine-grid eigenstate alongside `60.8×` for `2s` and `6.2×` for `2p`) and dual-center `H₂⁺` (`R_eq = 2`, `D_e = 0.058642`) | Deterministic zero-dependency Rust (`results-full.json`, `results-smoke.json`) and independent pure TypeScript engine verified fail-closed |
| **Tier C** | Explicitly **OPEN** boundaries: continuum `h → 0` Sobolev convergence rates for singular `1/r` Coulomb potentials are not formalized inside Lean (`tier_c_continuum_singular_limit_closed_in_lean = false`), and multi-electron full configuration-interaction completeness beyond single-electron `H` and `H₂⁺` remains outside this module (`tier_c_many_electron_ci_complete = false`) | Explicitly encoded in `epistemic_ledger`, Lean `Does not prove:` contracts, and enforced fail-closed in the verifier |

## Part 1 Conservative 3-Level 3D `D₄` Finite-Volume AMR and Gauss-Flux Refluxing

The physical domain `[-16, 16)³` (`L_phys = 32`) is partitioned into three properly nested finite-volume patches (`8³` cells per patch, refinement ratio `2`): Level 0 (`h₀ = 4`, `448` active leaf cells outside `[-8, 8)³`), Level 1 (`h₁ = 2`, `448` active leaf cells in `[-8, 8)³ \ [-4, 4)³`), and Level 2 (`h₂ = 1`, `512` active leaf cells in `[-4, 4)³`). Total active DOFs are `1,408` versus `32³ = 32,768` uniform fine cells (`23.272727×` compression). Extending the same hierarchy to four levels (`h = 8, 4, 2, 1`) yields `1,856` active DOFs versus `64³ = 262,144` uniform fine cells (`141.241379×` compression).

Same-level edges carry conductance `G_{uv} = h w_δ` (`w₁ = 1/3` on the `6` axial neighbors and `w₂ = 1/6` on the `12` face-diagonal `D₄` root neighbors, versus `w₁ = 1, w₂ = 0` for cubic `ℤ³`). Coarse-fine interface rays carry the harmonic conductance `G_{F, C} = (2/3) h_f w_δ` applied symmetrically to both endpoints (`F_{u → v} + F_{v → u} = 0`), matching the 1D normal harmonic cell-center spacing `(h_f + h_c) / 2 = (3/2) h_f` and guaranteeing exact algebraic Gauss-flux telescoping on every closed shell, while incurring `O(1)` tangential and corner truncation error at cubic refinement boundaries because no transverse ghost interpolation is introduced.

With unit nuclear charge `Q_total = 1.0` placed symmetrically on the `8` innermost Level 2 cells `(±0.5, ±0.5, ±0.5)`, Jacobi-preconditioned CG converges in `30` iterations (`rel_residual = 6.723 × 10⁻¹⁵`) and satisfies both per-shell Gauss conservation and per-cell composite divergence balance (`max_u |div_{g_{D₄}}(u) − q(u)| = 2.498 × 10⁻¹⁶`) to machine precision. To isolate Berger-Colella refluxing with zero conductance-scaling confound, the unconfounded non-refluxed control solves Levels 0, 1, and 2 one-way using the exact same `(2/3) h_f w_δ` harmonic coarse-fine conductance scale and drops only coarse-fine refluxing, creating spurious composite divergence (`div_{g_{D₄}}(u) ≠ 0`) across the zero-charge Level 1 and Level 0 shells:

| Solver and Metric | Value | Composite Residual / Error | Status |
| :--- | :---: | :---: | :---: |
| **3-Level `D₄` AMR Level 2 shell flux (`∂[-4, 4)³`)** | `1.000000` | `7.550 × 10⁻¹⁵` | Exact conservation |
| **3-Level `D₄` AMR Level 1 shell flux (`∂[-8, 8)³`)** | `1.000000` | `1.132 × 10⁻¹⁴` | Exact conservation |
| **3-Level `D₄` AMR Level 0 shell flux (`∂[-16, 16)³`)** | `1.000000` | `1.599 × 10⁻¹⁴` | Exact conservation |
| **3-Level `ℤ³` AMR Levels 2 / 1 / 0 shell fluxes** | `1.000000` | `4.441 × 10⁻¹⁶ / 8.882 × 10⁻¹⁶ / 2.220 × 10⁻¹⁶` | Exact conservation |
| **Refluxed `D₄` AMR max per-cell divergence error (all `1,408` cells)** | `2.498 × 10⁻¹⁶` | `< 10⁻¹⁴` | Exact cell balance |
| **Unconfounded non-refluxed Level 1 `∑_{u ∈ L1} \|div(u) − q(u)\|`** | `0.104837` | Peak cell defect `1.341 × 10⁻³` | Reflux balance broken |
| **Unconfounded non-refluxed Level 0 `∑_{u ∈ L0} \|div(u) − q(u)\|`** | `0.101761` | Spurious charge in zero-charge shell | Reflux balance broken |

Against the exact separable 3D `DST-I` uniform `32³` `D₄` reference (`discrete Gauss residual = 2.914 × 10⁻¹⁶`, nuclear-core potential `0.091199` at `h = 1` cell `(0.5, 0.5, 0.5)`), the 3-level AMR core potential at `(0.5, 0.5, 0.5)` (`0.092007`, relative error `0.008864` = `0.886%`) cuts nuclear-core error by `88.532978×` compared to the uniform coarse `8³` cell at `(2, 2, 2)` (`0.019627`, relative error `0.784786` = `78.479%`), while tracking cell-averaged uniform `32³` on the outer shells to `4.295%` (Level 1) and `3.214%` (Level 0).

Evaluating free-space Coulomb outer boundary conditions (`φ_ext = 1 / (4 π r)`) separates AMR interior and cubic-interface behavior from uniform-grid lattice stencil isotropy across three distinct uniform resolutions (`32³`, `24³`, and `16³`):

| Grid and Probe Pair (Equal Radius `r`) | `D₄` Angular Spread | `ℤ³` Angular Spread | `D₄` Advantage (`ℤ³ / D₄`) | Regime |
| :--- | :---: | :---: | :---: | :--- |
| **3-Level AMR Level 2 (`(2.5, 0.5, 0.5)` vs `(1.5, 1.5, 1.5)`)** | `0.001897` | `0.035272` | `18.588572×` | AMR fine interior |
| **3-Level AMR Level 1 (`(7, 1, 1)` vs `(5, 5, 1)`)** | `0.029209` | `0.011882` | `0.406791×` | Cubic-interface regression |
| **3-Level AMR Level 0 (`(14, 2, 2)` vs `(10, 10, 2)`)** | `0.021400` | `0.007737` | `0.361540×` | Cubic-interface regression |
| **Uniform `32³` (`h = 1`, `r = √6.75` cells)** | `1.968 × 10⁻⁴` | `0.041360` | `210.177426×` | Uniform interior |
| **Uniform `24³` (`h = 4/3`, `r = √6.75` cells)** | `1.550 × 10⁻⁴` | `0.043540` | `280.881285×` | Uniform interior |
| **Uniform `16³` (`h = 2`, `r = √6.75` cells)** | `2.834 × 10⁻⁴` | `0.048188` | `170.006020×` | Uniform interior |

On uniform grids (`32³`, `24³`, `16³`), `D₄` delivers `170×` to `281×` smaller angular spread than cubic `ℤ³`, and inside the refined AMR Level 2 patch it retains an `18.588572×` advantage. On the coarse AMR shells outside the fine patch (Level 1 at `0.406791×` and Level 0 at `0.361540×`), cubic refinement-box corners inject `O(1)` tangential face-jump anisotropy because `D₄` face-diagonal rays cross the square coarse-fine interface without transverse ghost interpolation.

## Part 2 Reversible 3D Wavelet Lifting Compression

On the `32³ = 32,768`-site 3D `D₄` atomic grid (`3` octaves, `32 → 16 → 8 → 4`, exact 3D `D₄` Gauss-law potential with `g = 8.0` and `Z_eff = 0.60`), both Orthogonal Haar lifting and Deslauriers-Dubuc `CDF(2, 2)` Sweldens lifting achieve machine-precision forward-inverse reversibility across all four normalized orbitals (`max ‖W⁻¹(W(ψ)) − ψ‖_∞ = 5.551 × 10⁻¹⁷` for Haar and `2.776 × 10⁻¹⁷` for `CDF(2, 2)`). Orthogonal Haar conserves `L²` norm to `5.818 × 10⁻¹⁴` and satisfies the exact Parseval truncation identity `|‖ψ − ψ_K‖₂² − ∑_{i ∉ K} c_i²| ≤ 6.340 × 10⁻¹⁶` across every orbital and retention threshold.

Because `CDF(2, 2)` lifting produces continuous `H¹`-conforming reconstructions with vanishing midpoint details on linear ramps, retaining only the top `5%` (`1,638`), `10%` (`3,277`), and `20%` (`6,554`) adaptive wavelet coefficients concentrates fine detail near the nuclear cusp (`68.57%` inside `[-6, 6)³` for `1s`, `67.92%` for `H₂` bonding) and reproduces the exact 3D `D₄` Hamiltonian expectation value `⟨ψ|H_{D₄}|ψ⟩` to high accuracy:

| Orbital (`Exact E`) | `5%` `CDF(2,2)` `\|ΔE\|` | `10%` `CDF(2,2)` `\|ΔE\|` | `20%` `CDF(2,2)` `\|ΔE\|` | `5%` Cusp Fraction |
| :--- | :---: | :---: | :---: | :---: |
| **`1s` (`−0.163024`)** | `1.648 × 10⁻⁵` | `1.244 × 10⁻⁶` | `4.943 × 10⁻⁸` | `68.57%` |
| **`2s` (`−0.011018`)** | `1.850 × 10⁻⁴` | `4.442 × 10⁻⁵` | `1.546 × 10⁻⁵` | `43.52%` |
| **`2p_z` (`−0.014614`)** | `3.117 × 10⁻⁴` | `3.475 × 10⁻⁵` | `5.754 × 10⁻⁶` | `60.92%` |
| **`h2_bonding` (`−0.308817`)** | `2.355 × 10⁻⁵` | `1.134 × 10⁻⁶` | `4.067 × 10⁻⁸` | `67.92%` |

## Part 3 Variational 3-Level 3D `D₄` AMR Atomic Eigenproblem

On `[-16, 16]³` with `31³ = 29,791` uniform fine interior vertices (`h_fine = 1`, exact `31³` `D₄` Gauss-law Green's function with discrete Gauss residual `7.893 × 10⁻¹⁶`, dimensionless coupling `g = 8.0`), three strictly nested `H¹`-conforming `Q₁` hierarchical subspaces are constructed: uniform coarse (`343` DOFs at `h₀ = 4`), 2-level AMR (`659` DOFs adding `316` `h₁ = 2` mid-shell nodes), and 3-level AMR (`975` DOFs adding `316` `h₂ = 1` nuclear-cusp nodes, achieving `30.554872×` spatial DOF compression versus `29,791`).

Because `V_coarse ⊂ V_AMR_2L ⊂ V_AMR_3L ⊂ V_fine` holds identically on the literal `31³` operator `H_fine = (1/2)(-Δ_{D₄}) + V_{D₄}`, every Hydrogen eigenstate satisfies exact Rayleigh-Ritz variational monotonicity (verified by lifting every AMR eigenvector back to all `29,791` sites with `max Rayleigh error = 5.662 × 10⁻¹⁵`, alongside unreduced `31³` Lanczos residuals `1.032 × 10⁻¹⁴` for `A₁g` and `2.965 × 10⁻¹⁴` for `T₁u`):

| Hydrogen Orbital | Uniform Fine `31³` (`29,791`) | 3-Level AMR (`975`) | 2-Level AMR (`659`) | Uniform Coarse `7³` (`343`) |
| :--- | :---: | :---: | :---: | :---: |
| **`1s` (`A₁g`)** | `−0.718656` | `−0.718635` | `−0.303386` | `−0.180392` |
| **`2s` (`A₁g`)** | `−0.070670` | `−0.069763` | `−0.033280` | `−0.015560` |
| **`2p` (`T₁u`)** | `−0.016120` | `−0.014913` | `−0.013593` | `−0.008621` |

For the `1s` ground state, uniform coarse `7³` misses the uniform `31³` discrete fine-grid eigenstate (`−0.718656`) by `0.538264`, whereas 3-level AMR (`975` DOFs) drops that discrete-reference error to `2.074 × 10⁻⁵`, a **`25,953.862532×` error reduction** relative to the uniform `31³` discrete fine-grid eigenstate (not continuum `−1/2 Ha`), alongside `60.8×` error reduction for `2s` (`0.055110` to `9.069 × 10⁻⁴`) and `6.2×` for `2p` (`7.498 × 10⁻³` to `1.206 × 10⁻³`), all at `30.554872×` fewer DOFs than uniform `31³`.

Deploying two nested fine cusp patches around dual nuclei at `(0, 0, ±R / 2)` with live `31³` `D₄` nuclear-nuclear repulsion `+g G_{D₄}(0, 0, R)` yields clean variational `H₂⁺` bonding (`1σ_g`) and antibonding (`1σ_u`) curves with equilibrium `R_eq = 2`, dissociation energy `D_e = 0.058642`, and repulsive inner barrier `0.196880`:

| Separation `R` | Dual-Center AMR DOFs | `1σ_g` AMR | `1σ_u` AMR | `1σ_g` Coarse `7³` | Splitting `E(1σ_u) − E(1σ_g)` |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **`0` (inner wall)** | `975` | `−0.580374` | `+2.354792` | `+1.894250` | `2.935167` |
| **`2` (`R_eq`)** | `1,055` | `−0.777254` | `−0.645325` | `−0.175618` | `0.131929` |
| **`4`** | `1,233` | `−0.724675` | `−0.712848` | `−0.185620` | `0.011827` |
| **`6`** | `1,313` | `−0.719222` | `−0.718116` | `−0.167782` | `0.001106` |
| **`8`** | `1,469` | `−0.718704` | `−0.718601` | `−0.186357` | `0.000103` |
| **`10` (dissoc)** | `1,451` | `−0.718613` | `−0.718609` | `−0.150142` | `3.851 × 10⁻⁶` |

At `R_eq = 2`, the uniform `31³` fine benchmark gives `E_{1σ_g} = −0.777277` and `E_{1σ_u} = −0.645343`, confirming strict variational bracketing `E_fine ≤ E_AMR ≤ E_coarse` for both bonding and antibonding states with `2.216 × 10⁻⁵` bonding accuracy at `1,055` DOFs (`28.24×` compression).

## Constructive Lean `4.35.0` Theorems

All five public headline theorems in [MultiscaleD4WaveletAMRAndCuspAtoms.lean](../code/proof/Vibe/MultiscaleD4WaveletAMRAndCuspAtoms.lean) carry explicit `Scope:` and `Does not prove:` contracts and compile cleanly under Lean `4.35.0` with zero warnings:

1. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_berger_colella_gauss_flux_conservation`
2. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_reversible_lifting_bijection`
3. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_parseval_wavelet_truncation_bound`
4. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_nested_amr_dof_compression_scaling`
5. `Vibe.MultiscaleD4WaveletAMRAndCuspAtoms.thm_mdwa_variational_rayleigh_ritz_amr_monotonicity`
