# Nonspherical BSSN Backreaction Matter-Coupled EPRL and Curved Heat-Kernel RG

This note presents a strictly deterministic computational study and constructive Lean 4 formalization advancing discrete gravitational dynamics beyond spherical 1+1D reductions across three coupled sectors: live nonspherical 3+1D quadrupole-deformed BSSN gravito-scalar backreaction on `D₄`-Symanzik versus `ℤ³` lattices, matter-coupled 4-simplex `SL(2, ℂ)` EPRL stationary-phase discrete Einstein-Regge equations, and curved-background `D₄` Neuberger overlap heat-kernel `a₁(R)` and `a₂(R², C², E₄)` extraction feeding 1-loop higher-derivative induced-gravity renormalization-group flow.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/nonspherical-bssn-eprl-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/NonsphericalBSSNEPRLAndHeatKernelRG.lean`
- Fail-closed mutated verification suite: `test/verify/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts`
- Technical dossier: `note/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.md`

## Epistemic Scope Boundaries

Three epistemic tiers are kept strictly separate.

1. **Tier A (Exact Algebraic and Calculus Identities):** Five machine-checked constructive Lean `4.35.0` headline theorems establish 3D conformal traceless projection, scalar-stress traceless reduction, spherical `l = 0` Birkhoff `Ψ₄⁺` annihilation, `45`-degree quadrupole polarization duality, and `D₄`-Symanzik `O(h²)` rotational isotropy versus `ℤ³` splitting (`thm_nbek_bssn_conformal_traceless_birkhoff_and_d4_isotropy`), `HasDerivAt` Schläfli reduction and coupled discrete Einstein-Regge equivalence with `4 π G` and `−8 π G` coupling-defect rejection (`thm_nbek_regge_schlafli_einstein_stationarity_and_coupling_sensitivity`), coherent-state Gaussian stationary-phase saddle dominance and `s = ±1` EPRL orientation-sector separation (`thm_nbek_eprl_coherent_stationary_phase_and_orientation_sectors`), bijective `3 × 3` curved-manifold `a₂` inversion on `(S⁴, S² × S², S² × T²)` with exact continuum Dirac and scalar anchors and curved-mode Neuberger overlap spectral bounds (`thm_nbek_curved_a2_manifold_inversion_and_overlap_ginsparg_wilson`), and `HasDerivAt` 1-loop higher-derivative Weyl asymptotic freedom, Sakharov-Einstein Newton running, and Starobinsky `R²` IR-growth monotonicity (`thm_nbek_higher_derivative_induced_gravity_rg_flow_invariants`).
2. **Tier B (Explicit Finite-Grid 3+1D BSSN, 8-Simplex Star EPRL Quadrature, and Spectral Heat-Kernel RG Evaluations):** All live 3+1D PDE evolutions (`L = 12 → 16` smoke, `L = 16 → 20` full), 8-simplex octahedral star `O₈` stationary-phase integrals (`λ ∈ {100, 400, 1600, 3600}`), curved-manifold `D₄` overlap heat-kernel fits (`a ∈ {0, 0.04, 0.08, 0.12}`), and 400-step RK4 1-loop RG flows are strictly deterministic (zero PRNGs) with `< 10⁻⁹` TypeScript-to-Rust numerical parity and `10/10` live perturbed-computation mutants killed.
3. **Tier C (Open Continuum Quantum Gravity):** Full non-perturbative background-independent 4D quantum gravity, continuum graviton scattering derived directly from bare microscopic `{3,4,3,4}` transitions, non-perturbative RG fixed points beyond 1-loop higher-derivative truncations, and UV-discretization-independent matching of bare curved-lattice overlap actions remain explicitly open.

## Live Nonspherical Quadrupole BSSN Backreaction

To move past spherical 1+1D polar-areal ADM reductions without circular field calibration, we evolve the full 20-field 3+1D BSSN system `(φ, γ̃_{ij}, K, Ã_{ij}, Γ̃ⁱ, α)` coupled to a live massless scalar wavepacket `(Φ, Π)` under `1 + log` slicing on a periodic 3-torus `T³ = [−4, 4)³` with `κ = 8 π G` (`G = 1`). Initial data solve the exact nonlinear 3D York-Lichnerowicz constant-mean-curvature Hamiltonian constraint `∇² ψ = (1/12) K₀² ψ⁵ − (κ/8) ψ |∇Φ|²` via symmetric Picard plus zero-mean Conjugate Gradient (`max residual ≤ 8.23 × 10⁻¹⁴`), while spatially uniform `K₀`, `Ã_{ij} = 0`, and `Π = 0` satisfy the 3D momentum constraint identically at `t = 0`.

Nonspherical `l = 2, m = 2` quadrupole wavepackets `Φ(0, x, y, z) = A₀ exp(−r² / (2 σ²)) (1 + η_q Q(x, y) / σ²)` (`A₀ = 0.06`, `σ = 1.05`, `η_q = 0.35`) are evolved in both `0`-degree plus (`Q = x² − y²`, extracting `Ψ₄⁺ = −(E_{xx} − E_{yy})/2`) and `45`-degree cross (`Q = 2 x y`, extracting `Ψ₄^× = −E_{xy}`) orientations alongside the strictly spherical `l = 0` (`η_q = 0`) Birkhoff negative control, comparing the 4th-order `D₄`-Symanzik isotropic stencil (`L_{D₄} − (h²/12) L_{D₄}²` plus 4th-order derivatives) against the 2nd-order 7-point `ℤ³` cubic stencil across `L = 16 → 20` (`h = 0.50 → 0.40`, `t_end = 0.36`, `6` RK4 steps, `results-full.json`).

| Run Configuration (`t_end = 0.36`) | Grid `L` | Initial Lich Res | Final `‖H‖₂` | Final `‖M‖₂` | Final `Ψ₄⁺` | Final `Ψ₄^×` | Shear RMS `‖Ã‖₂` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `D₄`-Symanzik `+` quadrupole | `16` | `6.32e-14` | `1.8720e-3` | `1.1806e-3` | `−1.1422e-3` | `−4.77e-18` | `5.2779e-3` |
| `D₄`-Symanzik `+` quadrupole | `20` | `5.67e-14` | `9.8384e-4` | `6.2316e-4` | `−1.1112e-3` | `+1.24e-18` | `5.3789e-3` |
| `D₄`-Symanzik `×` quadrupole | `16` | `5.54e-14` | `1.1689e-3` | `7.1376e-4` | `−6.57e-17` | `−1.0821e-3` | `5.3316e-3` |
| `D₄`-Symanzik `×` quadrupole | `20` | `8.23e-14` | `5.7860e-4` | `3.5195e-4` | `+2.84e-17` | `−1.0905e-3` | `5.4005e-3` |
| `ℤ³` 2nd-order `+` quadrupole | `16` | `2.88e-14` | `3.3271e-3` | `2.3041e-3` | `−1.0579e-3` | `−2.93e-20` | `4.5729e-3` |
| `ℤ³` 2nd-order `+` quadrupole | `20` | `3.41e-14` | `2.4289e-3` | `1.7047e-3` | `−1.0762e-3` | `+2.92e-20` | `4.8746e-3` |
| `ℤ³` 2nd-order `×` quadrupole | `16` | `3.21e-14` | `2.8523e-3` | `1.9107e-3` | `+1.83e-17` | `−9.9935e-4` | `4.6828e-3` |
| `ℤ³` 2nd-order `×` quadrupole | `20` | `4.29e-14` | `2.0211e-3` | `1.3659e-3` | `−9.35e-18` | `−1.0356e-3` | `4.9482e-3` |
| `D₄`-Symanzik spherical `l = 0` | `12` | `8.17e-15` | `1.7958e-3` | `1.2903e-3` | `+4.34e-17` | `−4.41e-19` | `4.5552e-3` |
| `ℤ³` 2nd-order spherical `l = 0` | `12` | `4.37e-15` | `3.2497e-3` | `2.3177e-3` | `−3.46e-17` | `−8.65e-20` | `3.7091e-3` |

Key convergence and rotational-isotropy diagnostics (`L = 16 → 20` full mode):
- Live Hamiltonian constraint convergence order: `2.88` on `D₄`-Symanzik versus `1.41` on `ℤ³` (`2.47x` lower `‖H‖₂` at `L = 20`)
- Live Momentum constraint convergence order: `2.86` on `D₄`-Symanzik versus `1.35` on `ℤ³` (`2.74x` lower `‖M‖₂` at `L = 20`)
- Live `0`-degree versus `45`-degree `Ψ₄` polarization anisotropy: drops from `5.263%` to `1.862%` on `D₄`-Symanzik (empirical order `4.66`) versus `5.535%` to `3.770%` on `ℤ³` (empirical order `1.72`), giving `2.025x` anisotropy suppression on `D₄`-Symanzik at `L = 20`
- Exact spherical `l = 0` Birkhoff negative control: `|Ψ₄⁺| = 4.34 × 10⁻¹⁷` on `D₄`-Symanzik and `3.46 × 10⁻¹⁷` on `ℤ³` (machine zero `< 10⁻¹⁴`)

## Matter-Coupled Four-Simplex EPRL Stationary-Phase Equations

We construct the 8-simplex octahedral 4-ball star `O₈` around one strictly interior dynamical edge `e₀ = {0, 1}` surrounded by 6 octahedral boundary vertices `{2..7}`, yielding 6 strictly interior hinges `h_v = {0, 1, v}` (each shared by 4 four-simplices) and 24 fixed boundary edges (`l_spoke = √1.5`, `l_oct = √2`). Every 4-simplex volume `V₄(l)` and all 10 interior dihedral angles `θ_{ij}(l)` are computed directly from the exact `4 × 4` Gram matrix inverse. At `l_flat = √2`, every interior hinge has exact dihedral angle `π / 2` and zero deficit (`|ε_h| = 1.78 × 10⁻¹⁵`), while the Regge action with Hartle-Sorkin boundary term satisfies the 4D Schläfli identity to `max residual = 2.60 × 10⁻¹²`.

Coupling a live simplicial scalar field `Φ_v = [1.4, −1.4, 0.2, −0.2, 0.1, −0.1, 0, 0]` (`m = 0.35`) with dual-volume kinetic and mass action `S_matter(l, Φ) = (1/2) ∑_e w_e(l) (Φ_{v₁} − Φ_{v₂})² + (1/2) ∑_σ V₄(σ, l) m² Φ̄_σ²` produces the exact coupled discrete Einstein-Regge stationary-phase condition `∑_h (dA_h / dl) ε_h(l) = −8 π G (dS_matter / dl)`.

| Coupling Case | `8 π G` Factor | Saddle `l_*` | Deficit `ε_h(l_*)` | Exact Eq Residual | Schläfli Residual | Residual in True `8 π G` Eq |
| --- | --- | --- | --- | --- | --- | --- |
| Vacuum `G = 0.000` | `0.0000` | `1.414214` | `−1.78e-15` | `2.66e-15` | `5.55e-13` | vacuum control |
| Weak `G = 0.010` | `0.2513` | `1.401156` | `+0.036100` | `7.48e-14` | `1.54e-12` | solved |
| Half `G = 0.025` (`4 π G_0`) | `0.6283` | `1.383261` | `+0.083001` | `1.35e-13` | `5.18e-13` | `1.3384e-1` (rejected) |
| Canonical `G = 0.050` (`8 π G_0`) | `1.2566` | `1.356678` | `+0.147688` | `2.32e-13` | `2.60e-12` | `2.32e-13` (exact) |
| Strong `G = 0.075` | `1.8850` | `1.332914` | `+0.200990` | `2.22e-16` | `4.07e-13` | solved |
| Wrong sign `−8 π G_0` | `−1.2566` | `1.514937` | `−0.346520` | `5.50e-13` | `8.10e-13` | `7.6148e-1` (rejected) |

Across the coupling scan `G ∈ [0, 0.075]`, deficit curvature grows linearly with matter stress-energy (`R² = 0.9916`, exact flat `ε_h = 0` at `G = 0`). Evaluating the oscillatory `SL(2, ℂ)` EPRL plus matter transition amplitude `A_{EPRL+matter}(λ) = ∫ dl W(l) exp(i λ (S_Regge(l) + 8 π G S_matter(l, Φ)))` via composite Simpson quadrature across `λ ∈ {100, 400, 1600, 3600}` (`results-full.json`) confirms exact stationary-phase concentration onto the coupled Einstein-Regge saddle `l_* = 1.356678`:

| Semiclassical Scale `λ` | Global `|A|` | Fresnel Ratio | Coherent `|A(l_*)|` | Flat Ratio `|A(l_flat)|/|A(l_*)|` | `4 π G` Ratio | `−8 π G` Ratio | Peak Error `|l_peak − l_*|` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `100` | `1.1165e-1` | `0.999816` | `0.789439` | `6.6658e-1` | `9.1709e-1` | `4.5953e-2` | `1.25e-6` |
| `400` | `5.5833e-2` | `0.999996` | `0.788736` | `1.9700e-1` | `7.0701e-1` | `4.4237e-6` | `2.02e-6` |
| `1600` | `2.7917e-2` | `1.000000` | `0.788562` | `1.5033e-3` | `2.4977e-1` | `3.5419e-11` | `7.72e-7` |
| `3600` | `1.8611e-2` | `1.000000` | `0.788530` | `4.4461e-7` | `4.4095e-2` | `2.1791e-11` | `4.77e-7` |

Candidly, summing both `s = ±1` EPRL orientation sectors (`cos(λ S_Regge) exp(i λ 8 π G S_matter)`) retains both the physical saddle `l_*` (`|A_cos(l_*)| = 0.3943` at `λ = 3600`) and the opposite-orientation mirror saddle `l_-` (`|A_cos(l_-)| = 0.4737`), confirming that selecting the single physical Plebanski orientation sector (`s = +1`) is essential to isolate the physical Einstein-Regge branch uniquely.

## Curved Overlap Heat-Kernel Coefficients and Induced-Gravity RG Flow

To extract `a₁(R)` and all three curvature-squared `a₂(R², C², E₄)` invariants `(c_R, c_W, c_E)` simultaneously in one consistent normalization, we evaluate the normalized heat kernel `K_M(t, R) = ((4 π t)² / Vol(M)) Tr(exp(−t Δ))` at `t = 0.25` across four small curvature nodes `t R ∈ {0.015, 0.030, 0.045, 0.060}` on three closed curved 4-manifolds: `S⁴` (`(R², C², E₄) = (1, 0, 1/6) R²`), `S² × S²` (`(1, 1/3, 1/2) R²`), and `S² × T²` (`(1, 1/3, 0) R²`). Exact `3 × 3` inversion yields `c_E = 2 (b₂(S² × S²) − b₂(S² × T²))`, `c_R = b₂(S⁴) − (1/6) c_E`, and `c_W = 3 (b₂(S² × T²) − c_R)` (`thm_nbek_curved_a2_manifold_inversion_and_overlap_ginsparg_wilson`).

For the dimensionful curved-background `D₄` Neuberger overlap operator `D_ov = (m₀ / a) (I + γ₅ sign(H_W(R, m₀, a)))` (`m₀ = 1.0`, exact `2 × 2` curved Ginsparg-Wilson residual `≤ 1.26 × 10⁻¹⁵`), scanning lattice spacing `a ∈ {0, 0.04, 0.08, 0.12}` alongside minimal (`ξ = 0`) and conformal (`ξ = 1/6`) scalar benchmarks produces (`results-full.json`):

| Operator on `(S⁴, S² × S², S² × T²)` | `a` | Max GW Err | `b₀` | `b₁` Mean | `c_R` (`R²`) | `c_W` (`C²`) | `c_E` (`E₄`) | Sakharov Weight |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Minimal real scalar (`ξ = 0`) | `0.00` | `0.0` | `1.000000` | `+0.166667` | `+0.013888` | `+0.008330` | `−0.002776` | `+1.000000` |
| Conformal real scalar (`ξ = 1/6`) | `0.00` | `0.0` | `1.000000` | `+4.51e-9` | `−1.59e-7` | `+0.008332` | `−0.002777` | `+2.70e-8` |
| Overlap Dirac continuum (`a = 0`) | `0.00` | `0.0` | `4.000000` | `−0.333333` | `+8.77e-7` | `−0.049994` | `+0.030550` | `+1.000000` |
| Curved `D₄` overlap (`a = 0.04`) | `0.04` | `5.50e-16` | `3.962677` | `−0.319725` | `−0.000513` | `−0.049994` | `+0.030550` | `+0.959176` |
| Curved `D₄` overlap (`a = 0.08`) | `0.08` | `6.28e-16` | `3.862346` | `−0.281685` | `−0.001841` | `−0.049995` | `+0.030551` | `+0.845055` |
| Curved `D₄` overlap (`a = 0.12`) | `0.12` | `1.26e-15` | `3.726775` | `−0.225712` | `−0.003493` | `−0.049995` | `+0.030551` | `+0.677135` |

Feeding these extracted `(w_Weyl, c_R, c_W)` coefficients directly into the coupled 1-loop higher-derivative Starobinsky induced-gravity RG flow `(G(μ), α_R(μ), α_W(μ))` integrated via 400-step RK4 from Planck UV (`μ = M_Pl`, `t = 0`, `G = 1.0`, `α_W = 2.0`, `α_R = 0.50`) down to IR (`μ = 10⁻⁴ M_Pl`, `t = −9.21034`) yields:

| Matter Sector and Overlap Cutoff | `N_eff` | `β_W` | `G_IR` | `α_W(IR)` | `α_W` Analytic Err | `λ_W(UV → IR)` | `α_R(IR)` | Scalaron `M_S²(IR)` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SM continuum overlap (`a = 0`) | `+1.0000` | `9.0082` | `+3.9686` | `1.4746` | `2.04e-14` | `0.2500 → 0.3391` | `0.5708` | `+1.4637e-3` |
| SM finite-`a` `D₄` overlap (`a = 0.08`) | `−5.9725` | `9.0082` | `−7.4911` | `1.4746` | `2.35e-14` | `0.2500 → 0.3391` | `0.5682` | `−7.7901e-4` |
| `Spin(10)` `220_H` continuum (`a = 0`) | `+88.0000` | `14.1825` | `+0.1974` | `1.1728` | `1.91e-14` | `0.2500 → 0.4263` | `0.7733` | `+2.1726e-2` |
| `Spin(10)` `220_H` `D₄` overlap (`a = 0.08`) | `+80.5626` | `14.1825` | `+0.2148` | `1.1728` | `3.73e-14` | `0.2500 → 0.4263` | `0.7704` | `+2.0036e-2` |

Candid UV-discretization assessment:
1. At `a = 0`, the curved-manifold overlap extractor recovers the exact continuum Dirac invariants `b₁ = −1/3`, `c_R = 0`, `c_W = −1/20`, and `c_E = +11/360` to `10⁻⁶..10⁻⁵`, while the 1-loop Weyl coupling exhibits strict UV asymptotic freedom (`λ_W(UV) = 0.25 < λ_W(IR) = 0.339..0.426`) and the Starobinsky scalaron coupling grows smoothly toward the IR (`α_R = 0.50 → 0.571..0.773`).
2. At finite lattice spacing `a > 0`, the curved `D₄` overlap kernel introduces explicit `O(a² / t)` UV discretization shifts: conformal breaking `c_R(a) = −5.13 × 10⁻⁴` to `−3.49 × 10⁻³` and `a₁` suppression `w_Weyl = 1.000 → 0.677`. On `Spin(10)` `220_H`, this shifts `G_IR` by `8.84%` (`0.1974 → 0.2148`) and `α_R(IR)` by `0.37%` while keeping attractive IR gravity intact. On the marginal Standard Model (`N_eff = +1` in continuum), the same finite-`a` shift pushes `N_eff` negative (`−5.97`) and drives `G_IR` across a sign pole (`−7.49`), flagging strong UV discretization sensitivity whenever `N_eff` sits near zero. Full non-perturbative background-independent 4D quantum gravity remains Tier C open.

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems compile cleanly in `code/proof/Vibe/NonsphericalBSSNEPRLAndHeatKernelRG.lean` (`module` line 1, `0` warnings, `0` forbidden tokens):

1. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_bssn_conformal_traceless_birkhoff_and_d4_isotropy`
2. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_regge_schlafli_einstein_stationarity_and_coupling_sensitivity`
3. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_eprl_coherent_stationary_phase_and_orientation_sectors`
4. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_curved_a2_manifold_inversion_and_overlap_ginsparg_wilson`
5. `Vibe.NonsphericalBSSNEPRLAndHeatKernelRG.thm_nbek_higher_derivative_induced_gravity_rg_flow_invariants`

Running `test/verify/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts` executes all `5` fail-closed gates across both standard full mode and `--allow-smoke`: live 3+1D quadrupole BSSN backreaction and Birkhoff control, matter-coupled 8-simplex `SL(2, ℂ)` EPRL stationary-phase Einstein-Regge equations, curved-manifold `D₄` overlap `a₁ + a₂` extraction and 1-loop RG flow, zero-dependency Rust (`1,321.9 ms` full, `640.4 ms` smoke, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, `3/3` debug and release unit tests) `< 10⁻⁹` TypeScript-to-Rust numerical parity, Lean `4.35.0` static hygiene and dossier sync audit, and `10/10` live perturbed-computation negative-control mutants killed via `runMutantSuite` (including the live `8 π G → 4 π G` coupling mutant `NBEK-M05`).
