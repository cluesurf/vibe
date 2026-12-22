# Multi-Modulus Multi-Sheet Lorentzian D_4 Regge Thimble Flow and Nonlinear Hyperboloidal Scri^+ Collapse

## Scope and Parameter Disclosure

This note documents two deterministic, dual-verified gravity laboratories and their companion Lean 4.35.0 formal proofs.

1. **Part 1 (Multi-Modulus Multi-Sheet Lorentzian Regge Picard-Lefschetz Flow):** Coupled 2-modulus (`d = 2`) and 3-modulus (`d = 3`) zero-regulator (`alpha = 0`) Lorentzian 4D `D_4` 16-cell Regge action with exact Schlafli holomorphic gradients, continuous 4-sheet and 8-sheet Riemann-surface branch-cut continuation across real `A_h(z) = 0` and `V_4(z) = 0` loci, exact multi-dimensional Cauchy contour invariance across `Lambda in {5, 10, 15, 20, 30}`, signed Stokes-phenomenon intersection numbers across a Stokes line at `90` degrees, explicit Faddeev-Popov diffeomorphism-measure inclusion `Delta_FP`, and a candid `d = 3` pinch and caustic audit.
2. **Part 2 (Nonlinear Spherical Collapse to Hyperboloidal `scri^+` and Coupled `Z[zeta_9]` Page Register):** Nonlinear 1+1D spherical Einstein-Klein-Gordon self-gravitating scalar collapse on a Zenginoğlu compactified constant-mean-curvature hyperboloidal slice reaching future null infinity `scri^+` at `rho = 1` with Strand 4-2 diagonal-norm SBP operators, RK4 time integration, and negative-semidefinite SBP Kreiss-Oliger dissipation. The solver brackets the Choptuik collapse threshold between subcritical dispersion and supercritical dynamic apparent-horizon formation, validates `G = 0` flat Minkowski and `G < 0` repulsive negative controls, and couples the extracted apparent-horizon area externally to a 10-qubit (`dim = 1024`) exact `Z[zeta_9][1/6]` unitary Page register.

| Parameter | Disclosure |
| --- | --- |
| Continuous fitted parameters `k_continuous` | `0` |
| Discrete architecture choices `k_discrete` | `6` |
| PRNG usage | None (100% deterministic quadrature, ODE flow, and algebraic `Z[zeta_9]` gates) |
| Unit system | Natural geometric units (`hbar = c = 4 pi G = 1`, Bondi flux `dM_B/du = -|N(u)|^2`) |
| Metric signature | Lorentzian mostly-plus `(-, +, +, +)` |
| Rust source crate | `code/compute/physics/multimodulus-regge-thimble-nonlinear-scri-rust/src/main.rs` |
| Verified JSON outputs | `results-smoke.json` and `results-full.json` |
| TypeScript verify lab | `test/verify/multimodulus-regge-multisheet-thimble-and-nonlinear-scri-plus-lab.ts` |
| Lean 4.35.0 proof module | `code/proof/Vibe/MultiModulusReggeMultiSheetThimbleAndNonlinearScriPlus.lean` |

---

## Part 1: Multi-Modulus Zero-Regulator Multi-Sheet Lorentzian D_4 Regge Thimbles

### Exact Schlafli Gradient and 4-Sheet / 8-Sheet Monodromy

On the Lorentzian 16-cell causal diamond (`s_eq = 2.0`, `s_sl = 0.7975`, `L_0^2 = 1.1664`, orbit multiplicity `16`) with purely real outer-shell spatial Regge confinement (`Re(I) = 0` identically on the real Lorentzian axis, `alpha = 0`), the exact Schlafli holomorphic gradient `dI/dz_k` agrees with complex central finite differences (`h = 1e-6`) to `5.27e-9` (`d = 2`) and `1.71e-9` (`d = 3`).

Encircling each real square-root branch locus (`A_h = 0` or `V_4 = 0`) over `4 pi` in `512` midpoint steps verifies exact `Z_2` sheet-flip monodromy at `2 pi`, exact return at `4 pi`, and exact `4 pi` Cauchy integral cancellation (`<= 5.17e-15`), in direct contrast to the principal-branch negative control which suffers `O(89 .. 261)` jump discontinuities and `O(0.86 .. 14.6)` Cauchy residuals.

| Branch Locus | Dim | `z_1` Branch Point | `2 pi` Sign Flip Err | `4 pi` Return Err | `4 pi` Action Err | Multi-Sheet `4 pi` Cauchy | Principal Max Jump | Principal Cauchy Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `d2_area_zero_A_slant` | 2 | `0.034958` | `1.22e-16` | `2.45e-16` | `1.05e-15` | `5.17e-15` | `145.24` | `11.81` |
| `d2_volume_zero_V4` | 2 | `0.119169` | `3.72e-16` | `4.28e-16` | `6.95e-16` | `3.19e-15` | `261.14` | `14.61` |
| `d3_aniso_area_zero_A_sl2` | 3 | `0.027315` | `1.22e-16` | `2.45e-16` | `2.03e-16` | `2.44e-15` | `88.97` | `0.86` |
| `d3_aniso_area_zero_A_sl3` | 3 | `0.048631` | `1.22e-16` | `2.45e-16` | `8.81e-16` | `1.22e-15` | `97.33` | `3.35` |

### Coupled `d = 2` and `d = 3` Multi-Dimensional Cauchy Contour Invariance (`results-full.json`)

For every `Lambda in {5, 10, 15, 20, 30}` in both `d = 2` and `d = 3`, Newton-Raphson with backtracking locates the exact Lorentzian saddle (`||grad I(z_*)|| < 1e-13`). Method 1 integrates the holomorphic Picard-Lefschetz flow `dz/dtau = -conj(grad I)` and variational Jacobian `dJ/dtau = -conj(H J)` with 4th-order RK4, while Method 2 evaluates the independent multi-sheet deformed Gauss-Legendre contour without ODE flow. Every row crosses both `A_h = 0` (`s_A = -1`) and `V_4 = 0` (`s_V = -1`) onto the second Riemann sheet, cures the real-axis sign problem, agrees between both methods to `1.1e-4 .. 1.5e-2`, and exposes catastrophic divergence (`10^{21} .. 10^{59}` relative error) in the principal-branch negative control.

| Dim | `Lambda` | Saddle `z_1` | `||grad I||` | Crossed `s_A = -1, s_V = -1` | Real `|<e^{i phi}>|` | Thimble `|<e^{i phi}>|` | Dual-Method Rel Err | GL Quad Conv Err | Principal Control Rel Err |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | `5.0` | `-1.55559` | `4.73e-14` | Yes / Yes | `0.4606` | `0.9985` | `1.12e-4` | `2.16e-11` | `6.60e+21` |
| 2 | `10.0` | `-0.06849` | `2.96e-14` | Yes / Yes | `0.3969` | `0.7986` | `4.00e-3` | `4.97e-9` | `2.09e+25` |
| 2 | `15.0` | `-0.04387` | `5.14e-14` | Yes / Yes | `0.3865` | `0.7879` | `8.82e-3` | `1.54e-8` | `2.74e+24` |
| 2 | `20.0` | `-0.02761` | `3.25e-14` | Yes / Yes | `0.3618` | `0.7872` | `1.47e-2` | `3.13e-8` | `4.70e+55` |
| 2 | `30.0` | `-0.00775` | `6.67e-14` | Yes / Yes | `0.2704` | `0.7875` | `1.48e-2` | `1.76e-7` | `1.31e+59` |
| 3 | `5.0` | `-1.55646` | `4.62e-14` | Yes / Yes | `0.2192` | `0.9983` | `2.74e-4` | `1.29e-4` | `8.23e+21` |
| 3 | `10.0` | `-0.06865` | `7.87e-14` | Yes / Yes | `0.2245` | `0.7984` | `2.33e-3` | `1.25e-4` | `7.04e+35` |
| 3 | `15.0` | `-0.04417` | `3.49e-14` | Yes / Yes | `0.2106` | `0.7845` | `4.98e-3` | `1.20e-4` | `2.19e+53` |
| 3 | `20.0` | `-0.02784` | `8.16e-14` | Yes / Yes | `0.1939` | `0.5914` | `6.51e-3` | `9.14e-5` | `1.56e+56` |
| 3 | `30.0` | `-0.00779` | `9.45e-14` | Yes / Yes | `0.1500` | `0.7936` | `1.39e-2` | `2.98e-4` | `1.54e+56` |

### Stokes Phenomenon, Faddeev-Popov Gauge Measure, and Candid `d = 3` Pinch Audit

- **Stokes sweep (`phi_S = 90` deg):** Across `phi in {60, 75, 85, 95, 105, 120}` degrees, the signed intersection pair `(n_primary, n_secondary)` transitions cleanly from `(1, 1)` for `phi < 90` deg to `(0, 1)` for `phi > 90` deg with maximum sum residual `3.77e-6` against the exact deformed contour, whereas omitting the secondary thimble creates a `1.0000` (`100%`) discontinuity.
- **Faddeev-Popov diffeomorphism measure (`Delta_FP`):** Comparing two curved gauge slices (`slice_separation_max = 0.5178`, Jacobian ratio `det_1 / det_2 in [0.01737, 12.1446]`) on the coupled 2-modulus thimble yields exact gauge-slice invariance with `Delta_FP` (`<|V_4|>` error `1.79e-9`, `<|A_slant|>` error `1.31e-9`, `<Re z_2>` error `2.79e-10`), whereas omitting `Delta_FP` introduces a `21.80%` error in `<|V_4|>`, `2.33%` in `<|A_slant|>`, and `0.71%` in `<Re z_2>`.
- **Candid `d = 3` pinch and caustic boundary:** At isotropic shear `0.00` (`z_2 = z_3`), the two slant-area branch loci `A_{sl,2}^2 = 0` and `A_{sl,3}^2 = 0` coalesce into a codimension-2 pinch (`gap = 0.0`). As anisotropic Weyl shear increases from `0.04` to `0.24`, the branch gap splits from `-0.0138` to `-0.0810`, elevating thimble curvature from `0.168` to `0.250` and single-thimble Gaussian skewness error from `0.367` to `0.562`, demonstrating that naive single-thimble Gaussian dominance fails without explicit 8-sheet branching.

---

## Part 2: Nonlinear Spherical Collapse to Hyperboloidal `scri^+` and Coupled `Z[zeta_9]` Page Register

### Strand 4-2 Diagonal-Norm SBP Hyperboloidal `scri^+` Solver (`results-full.json`)

The 1+1D spherical Einstein-Klein-Gordon system is evolved in `1/Omega`-free canonical `(psi, P_psi)` variables on the compactified constant-mean-curvature slice `rho in [0, 1]` (`r = R_0 rho / (1 - rho^2)`, `scri^+` at `rho = 1`) with exact analytical `ln(Omega)` endpoint splitting in the momentum constraint. The Strand 4-2 diagonal-norm SBP identity `H D_1 + D_1^T H = diag(-1, 0, ..., 0, +1)` holds to `1.11e-16`.

| Run | `N_r` | `A` | `G` | Max `2Gm/r` | Min Lapse | Min `Theta_+` | AH Formed | Bondi Balance Rel Err | Instant Flux Rel Err | Late Residual Energy | Monotone `M_B` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `subcritical_N101` | 101 | `0.44` | `+1.0` | `0.2294` | `0.4383` | `0.7706` | No | `1.98e-5` | `1.33e-3` | `2.97e-7` | No (`8.6e-8` O(`h^4`)) |
| `subcritical_N201` | 201 | `0.44` | `+1.0` | `0.2294` | `0.4380` | `0.7706` | No | `8.85e-6` | `2.03e-4` | `2.97e-7` | Yes (`3.0e-9`) |
| `subcritical_N401` | 401 | `0.44` | `+1.0` | `0.2294` | `0.4379` | `0.7706` | No | `3.52e-6` | `4.87e-5` | `2.97e-7` | Yes (`9.9e-11`) |
| `supercritical_collapse` | 301 | `0.75` | `+1.0` | `1.0162` | `1.00e-6` | `-0.0162` | Yes (`tau = 2.4033`, `r_AH = 0.2586`) | `7.07e-2` (at AH onset) | `821.1` (at throat) | `0.8551` (`M_H/M_B = 0.947`) | No (at AH onset) |
| `control_flat_G0` | 101 | `0.75` | `0.0` | `0.0000` | `1.0000` | `1.0000` | No | `7.97e-5` | `1.76e-3` | `2.07e-11` | Yes |
| `control_repulsive_G_neg` | 101 | `0.75` | `-0.35` | `9.91e-25` | `1.0000` | `1.0000` | No | `2.06e-4` | `2.70e-3` | `1.56e-8` | No (`2.8e-7`) |

Key findings from Part 2A:
- **4th-order hyperboloidal convergence:** Across `N_r in {101, 201, 401}`, the Bondi news waveform at `scri^+` converges at order **`4.185`**, the Bondi mass-loss balance improves from `1.98e-5` to `3.52e-6`, the instantaneous flux residual `|dM_B/du + |N|^2| / max(|N|^2)` drops at 4th order from `1.33e-3` to `4.87e-5`, and the residual energy remaining on the slice at `tau = 6.0` is `2.97e-7` (`2.07e-11` in the `G = 0` flat Minkowski control).
- **Subcritical vs supercritical Choptuik dichotomy:** At identical scale `R_0 = 1.0`, `A = 0.44` reaches strong curvature (`max 2Gm/r = 0.2294`, `min lapse = 0.4379`) and disperses cleanly through `scri^+`, whereas `A = 0.75` dynamically forms an apparent horizon (`max 2Gm/r = 1.0162`, `Theta_+ = -0.0162`) at `tau_AH = 2.4033`, `r_AH = 0.2586`, trapping `M_H = 0.12944` (`A_H = 0.84215`) inside `M_B(tau_AH) = 0.13666` after radiating `E_rad = 0.03444` (`21.6%` of initial Bondi mass `0.15981`) to `scri^+`.
- **Negative controls:** Setting `G = 0` reproduces exact flat Minkowski propagation (`compaction = 0`, `lapse = 1`, `late residual = 2.07e-11`). Setting wrong-sign repulsive gravity `G = -0.35` at identical supercritical amplitude `A = 0.75` fails to form an apparent horizon (`compaction = 9.91e-25`) and disperses cleanly to `scri^+`.
- **Honest numerical caveat at supercritical AH onset:** Without interior horizon excision, the CMC constraint Picard residual rises to `0.699` at `2Gm/r = 1.016` as the slice approaches the interior CMC limit surface (`inv_ta2 -> 0`), producing a `7.07%` Bondi balance drift right at the horizon-crossing stopping step. Excising the trapped interior (`rho < rho_AH`) to evolve long-time post-horizon quasi-normal ringdown on hyperboloidal slices remains an explicit next engineering step.

### Coupled `Z[zeta_9][1/6]` Unitary 10-Qubit (`dim = 1024`) Page Register

Feeding the dynamically extracted apparent-horizon mass `M_BH = 0.129437` and area `A_H = 0.842149` into the deterministic 10-qubit (`dim = 1024`) `W(F_4)` + `D_4` Householder + `Z[zeta_9]` unitary scrambling register yields exact gate unitarity (`max ||U^dag U - I||_F = 1.11e-16`), dual-method Jacobi vs direct complex SVD entanglement entropy agreement (`max diff = 1.33e-15`), reduced trace normalization (`max |tr(rho) - 1| = 4.88e-15`), and exact Page-curve turnover synchronized to `A_H(tau) / 4G -> 0` (peaking at `3.00418` nats at step `k = 5` vs analytical Page `2.96631` nats and returning to `0.00000` nats at `k = 10`, compared to thermal Hawking control growth to `10 ln 2 = 6.93147` nats).

---

## Formal Lean 4.35.0 Proofs

Compiled cleanly under `elan run leanprover/lean4:v4.35.0` with `-D linter.unusedVariables=true -D linter.unusedTactic=true` (zero errors, zero warnings, zero `sorry`, zero custom axioms):

1. `thm_mmrt_multisheet_product_cover_monodromy_and_holomorphic_flow`: Proves exact `Z_2` sign-flip monodromy at `2 pi`, exact return at `4 pi`, exact `4 pi` multi-sheet Cauchy contour cancellation versus nonzero principal-branch jump discontinuity `2 i sqrt(r) != 0` on 2-sheet, 4-sheet, and 8-sheet product covers, and exact `d`-modulus holomorphic Picard-Lefschetz steepest-descent monotonicity (`d(Re I)/dtau = -sum |grad I|^2 <= 0`, strict off saddles, `d(Im I)/dtau = 0`).
2. `thm_mmrt_bondi_mass_monotonicity_and_strand_sbp_energy_identity`: Proves spherical Bondi mass-loss monotonicity (`dM_B/du = -N(u)^2 <= 0` implies `M_B(u_2) <= M_B(u_1)` and `0 <= M_H <= M_B(u)`) paired with the exact 10-node Strand 4-2 diagonal-norm SBP identity (`H_i > 0`, `Q + Q^T = diag(-1, 0, ..., 0, +1)`, pure-outflow `scri^+` boundary dissipation `2 <u, -c D_1 u>_H = -c u(9)^2 <= 0`).
3. `thm_mmrt_finite_modulus_and_spherical_scri_scope_boundary`: Proves explicit constructive scope boundaries via a degenerate 2x2 pinch/caustic Hessian witness (`det(H(0)) = 0`), a finite-capacity unitary Page envelope turnover theorem (`min(k, N_0 - k)`), and a `SphericalVsFullState` witness showing identical macroscopic horizon area `16 pi M^2` for distinct 3+1D Weyl curvature configurations.

---

## Does Not Prove

- Does not prove a continuum (`a -> 0`) non-perturbative 4D quantum-gravity path integral or UV completion across arbitrary fluctuating simplicial topologies.
- Does not eliminate higher-codimension pinch or caustic branch-cut bifurcations in arbitrary multi-modulus Regge complexes without explicit sheet-branching.
- Does not include interior apparent-horizon excision for long-time post-horizon black-hole ringdown on CMC hyperboloidal slices.
- Does not derive full 3+1D non-spherical dynamical metric backreaction of an evaporating black hole directly from microscopic bare unitary automaton beats (Part 2B couples the classical 1+1D nonlinear apparent-horizon area externally to a 10-qubit `Z[zeta_9][1/6]` unitary Page register).
