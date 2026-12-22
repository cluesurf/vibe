# Multi-Modulus Multi-Sheet Lorentzian D_4 Regge Thimble Flow and Nonlinear Hyperboloidal Scri^+ Collapse

## Scope and Parameter Disclosure

This note documents two deterministic, dual-verified gravity laboratories and their companion Lean 4.35.0 formal proofs.

1. **Part 1 (Multi-Modulus Multi-Sheet Lorentzian Regge Picard-Lefschetz Flow):** Coupled 2-modulus (`d = 2`) and 3-modulus (`d = 3`) zero-regulator (`alpha = 0`) Lorentzian 4D `D_4` 16-cell Regge action with exact Schlafli holomorphic gradients, continuous 4-sheet and 8-sheet Riemann-surface branch-cut continuation across real `A_h(z) = 0` and `V_4(z) = 0` loci, adaptive curved steepest-descent thimble flow versus independent deformed multi-sheet Gauss-Legendre contours across `Lambda in {5, 10, 15, 20, 30}`, a 2-modulus coupled cubic-fold normal-form Stokes audit computing `(n_dom, n_sub)` directly from upward dual-thimble `K_sigma` intersections, a genuine 4D Lorentzian 1-5 vertex-translation diffeomorphism Faddeev-Popov measure audit (`Delta_FP`) with full complex thimble weight, and an on-saddle `d = 3` branch-cut coalescence audit.
2. **Part 2 (Nonlinear Spherical Collapse to Hyperboloidal `scri^+` and Coupled `Z[zeta_9]` Page Register):** Nonlinear 1+1D spherical Einstein-Klein-Gordon self-gravitating scalar collapse on a Zenginoğlu compactified constant-mean-curvature hyperboloidal slice reaching future null infinity `scri^+` at `rho = 1` with Strand 4-2 diagonal-norm SBP operators, RK4 time integration, `omega_mid^2`-weighted negative-semidefinite SBP Kreiss-Oliger dissipation, and a zero-clamp hybrid Anderson + central-FD matrix-free Newton-GMRES (JFNK) constraint solver. The solver brackets the Choptuik collapse threshold between subcritical dispersion and supercritical dynamic future apparent-horizon formation (`2Gm/r -> 1`, `Theta_+ ~ 1 - v -> 0` with `v = tilde_a r_k -> +1`), validates `G = 0` flat Minkowski and `G < 0` repulsive negative controls, and couples the extracted apparent-horizon area externally via a discrete step-down schedule to a 10-qubit (`dim = 1024`) exact `Z[zeta_9][1/6]` unitary Page register.

| Parameter | Disclosure |
| --- | --- |
| Continuous fitted parameters `k_continuous` | `0` |
| Discrete architecture choices `k_discrete` | `6` |
| PRNG usage | None (100% deterministic quadrature, ODE flow, and algebraic `Z[zeta_9]` gates) |
| Unit system | Natural geometric units (`G = c = hbar = 1` with rescaled scalar field `phi_geom = sqrt(4 pi) phi_canon`, giving `r_AH = 2 M_H`, `A_H = 16 pi M_H^2`, `A_H / (4 G) = A_H / 4`, and Bondi flux `dM_B/du = -|N(u)|^2`) |
| Metric signature | Lorentzian mostly-plus `(-, +, +, +)` |
| Rust source crate | `code/compute/physics/multimodulus-regge-thimble-nonlinear-scri-rust/src/main.rs` |
| Verified JSON outputs | `results-smoke.json` (bit-identical across repeated runs) and `results-full.json` |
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

For every `Lambda in {5, 10, 15, 20, 30}` in both `d = 2` and `d = 3`, Newton-Raphson with backtracking locates the exact Lorentzian saddle (`||grad I(z_*)|| < 1e-13`). Method 1 traces the branch-following adaptive unit-speed steepest-descent Picard-Lefschetz thimble fiberwise across `A_h = 0`, `V_4 = 0`, and tetrahedral `V_3 = 0` loci (with Envelope-Theorem curved `z_2` steepest-descent integration in `d = 2` and Schur-complement fiberwise steepest-descent integration in `d = 3`), keeping `max_imag_phase_drift_on_thimble` tightly bounded (`<= 0.0090 rad` in `d = 2`, `<= 0.497 rad` in `d = 3`). Method 2 evaluates an independent deformed multi-sheet Cauchy contour (orthogonal bump in `z_1` inside branch clearance plus `0.04 rad` spatial rotation). Every row crosses both `A_h = 0` (`s_A = -1`) and `V_4 = 0` (`s_V = -1`) onto the second Riemann sheet, cures the real-axis sign problem, agrees between both methods to `9.58e-7 .. 1.37e-5` (all `< 1.4e-5`), converges under Gauss-Legendre refinement to `<= 2.45e-5`, and exposes catastrophic divergence (`10^{24} .. 10^{71}` relative error) in the principal-branch negative control.

| Dim | `Lambda` | Saddle `z_1` | `||grad I||` | Crossed `s_A = -1, s_V = -1` | Max `|Delta Im I|` (rad) | Real `|<e^{i phi}>|` | Thimble `|<e^{i phi}>|` | Dual-Method Rel Err | GL Quad Conv Err | Principal Control Rel Err |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | `5.0` | `-1.55559` | `4.73e-14` | Yes / Yes | `0.00899` | `0.4606` | `0.9842` | `7.85e-6` | `1.55e-5` | `2.28e+25` |
| 2 | `10.0` | `-0.06849` | `2.96e-14` | Yes / Yes | `0.00517` | `0.3969` | `0.8251` | `3.91e-6` | `1.72e-5` | `2.12e+70` |
| 2 | `15.0` | `-0.04387` | `5.14e-14` | Yes / Yes | `0.00495` | `0.3865` | `0.8588` | `3.28e-6` | `2.45e-5` | `3.82e+69` |
| 2 | `20.0` | `-0.02761` | `3.25e-14` | Yes / Yes | `0.00480` | `0.3618` | `0.8752` | `2.49e-6` | `1.97e-5` | `1.52e+69` |
| 2 | `30.0` | `-0.00775` | `6.67e-14` | Yes / Yes | `0.00459` | `0.2704` | `0.8924` | `1.37e-5` | `1.51e-5` | `1.06e+71` |
| 3 | `5.0` | `-1.55646` | `4.62e-14` | Yes / Yes | `0.49699` | `0.2192` | `0.9840` | `9.58e-7` | `6.69e-6` | `9.92e+24` |
| 3 | `10.0` | `-0.06865` | `7.87e-14` | Yes / Yes | `0.27509` | `0.2245` | `0.8249` | `1.35e-6` | `4.15e-6` | `1.67e+70` |
| 3 | `15.0` | `-0.04417` | `3.49e-14` | Yes / Yes | `0.26634` | `0.2106` | `0.8587` | `3.13e-6` | `5.38e-6` | `2.30e+69` |
| 3 | `20.0` | `-0.02784` | `8.16e-14` | Yes / Yes | `0.26037` | `0.1939` | `0.8750` | `6.74e-6` | `6.63e-6` | `1.62e+70` |
| 3 | `30.0` | `-0.00779` | `9.45e-14` | Yes / Yes | `0.25142` | `0.1500` | `0.8919` | `9.80e-6` | `6.54e-6` | `1.20e+71` |

### Coupled Cubic-Fold Stokes Audit, 4D Vertex-Translation Faddeev-Popov Measure, and On-Saddle `d = 3` Coalescence Audit

- **2-modulus coupled cubic-fold normal-form Stokes audit (`phi_S = 90` deg):** On the coupled 2-modulus cubic-fold normal form (`I(z_1, z_2; phi) = i e^{i phi} [z_1^3/3 - a_1 z_1 + (k_2/2)(z_2 - c_12 z_1^2)^2]`, distinct from the single-saddle 4D Regge slice above), signed intersection numbers `(n_dom, n_sub)` are computed directly from upward dual-thimble `K_sigma` flow intersections with the convergent integration cycle (zero fitting against `Z_exact`). Across `phi in {60, 75, 85, 95, 105, 120}` degrees, the dominant saddle stays active (`n_dom = 1` on all rows) while the subdominant saddle transitions cleanly from `n_sub = 1` (`phi < 90` deg, relative weight `0.4134 .. 0.4221`) to `n_sub = 0` (`phi > 90` deg, weight `0.0`), with maximum total sum residual `3.77e-6` against the exact deformed contour and `0.4221` (`42.21%`) discontinuity when the subdominant thimble is omitted.
- **4D Lorentzian vertex-translation diffeomorphism Faddeev-Popov measure (`Delta_FP`):** Shifting the interior vertex `X_0 -> X_0 + (Delta t, Delta x, 0, 0)` relative to the four boundary vertices `X_1 .. X_4` in a 4D Lorentzian simplex star nonlinearly transforms the four squared interior edge lengths `s_{01} .. s_{04}` while preserving diffeomorphism-invariant Regge geometry. Enforcing two inequivalent geometric gauge-fixing slices `chi^{(1)}(s(xi)) = 0` and `chi^{(2)}(s(xi)) = 0` (`slice_separation_max = 1.2640`, exact `|det(d chi / d xi)|` Jacobian ratio varying by `357.8x` across `[3.01e-4, 1.08e-1]`) on the full complex thimble weight `exp(I - I_*) det(V)` (zero phase quenching) yields exact gauge-slice invariance with `Delta_FP` (`<V_4>` error `1.44e-10`, `<A_slant>` error `1.28e-10`, `<z_2>` error `1.12e-11`), whereas omitting `Delta_FP` breaks gauge invariance by `193.91%` in `<V_4>`, `284.56%` in `<A_slant>`, and `6.59%` in `<z_2>`.
- **On-saddle `d = 3` branch-cut coalescence versus non-degenerate Hessian audit:** Solving the exact `d = 3` saddle `z_*(shear)` at each shear (`shear in {0.00, 0.04, 0.10, 0.18, 0.24}`) shows that at isotropic shear `0.00` (`z_2* = z_3*`), the two slant-area branch loci `A_{sl,2}^2 = 0` and `A_{sl,3}^2 = 0` coalesce into an exact codimension-2 branch-cut pinch (`branch_gap = 0.0`) while the Hessian itself remains strictly non-degenerate (`min_hessian_singular_value = 131.71 .. 186.83`, condition number `5.90 .. 4.20`, cleanly distinguishing branch-cut coalescence from Hessian caustic degeneracy). Comparing the exact 1-loop Gaussian integral directly against the fiberwise 3D multi-sheet contour integral yields `single_thimble_gaussian_rel_err` from `0.2432` to `1.4371` across `shear in [0.00, 0.24]`, demonstrating that explicit 8-sheet continuation is required beyond the quadratic approximation.

---

## Part 2: Nonlinear Spherical Collapse to Hyperboloidal `scri^+` and Coupled `Z[zeta_9]` Page Register

### Strand 4-2 Diagonal-Norm SBP Hyperboloidal `scri^+` Solver (`results-smoke.json` and `results-full.json`)

The 1+1D spherical Einstein-Klein-Gordon system is evolved in `1/Omega`-free canonical `(psi, P_psi)` variables on the compactified constant-mean-curvature slice `rho in [0, 1]` (`r = R_0 rho / (1 - rho^2)`, `R_0 = 1.0`, `scri^+` at `rho = 1`) with exact analytical `ln(Omega)` endpoint splitting, 4th-order right-endpoint extrapolation for `j_int_in[n]`, `omega_mid^2`-weighted negative-semidefinite SBP Kreiss-Oliger dissipation (`eps_ko = 0.08`), and a zero-clamp hybrid safeguarded Anderson + central-FD matrix-free Newton-GMRES (JFNK) constraint solver that fails closed if `inv_ta2 <= 0`, `lapse <= 0`, or residual exceeds `1e-8`. The Strand 4-2 diagonal-norm SBP identity `H D_1 + D_1^T H = diag(-1, 0, ..., 0, +1)` holds to `1.11e-16`.

| Run | `N_r` | `A` | `G` | Max `2Gm/r` | Min Lapse | Min `1 - v` | AH Formed | Max Constraint Res | Bondi Balance Rel Err | Upward Glitch | Instant Flux Rel Err | Late Residual | Monotone `M_B` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `subcritical_N101` | 101 | `0.145` | `+1.0` | `0.2526` | `0.3849` | `1.0092` | No | `1.33e-12` | `1.94e-4` | `2.29e-14` | `4.69e-4` | `1.78e-8` | Yes |
| `subcritical_N201` | 201 | `0.145` | `+1.0` | `0.2527` | `0.3847` | `1.0049` | No | `1.34e-12` | `5.58e-6` | `0.00e+0` | `6.93e-5` | `1.78e-8` | Yes |
| `subcritical_N401` | 401 | `0.145` | `+1.0` | `0.2527` | `0.3847` | `1.0025` | No | `1.33e-12` | `1.40e-7` | `6.48e-12` | `1.45e-5` | `1.78e-8` | Yes |
| `supercritical_N201` (`smoke`) | 201 | `0.255` | `+1.0` | `0.99986` | `0.01545` | `8.60e-4` | Yes (`tau = 1.4973`, `r_AH = 0.1588`) | `1.27e-11` | `3.89e-5` | `9.95e-10` | `3.34e-3` | `0.8326` (`M_H/M_B = 0.895`) | Yes |
| `supercritical_N301` (`full`) | 301 | `0.255` | `+1.0` | `0.99984` | `0.01564` | `9.94e-4` | Yes (`tau = 1.4963`, `r_AH = 0.1570`) | `1.24e-11` | `2.00e-6` | `2.44e-10` | `2.21e-3` | `0.8326` (`M_H/M_B = 0.885`) | Yes |
| `control_flat_G0` | 101 | `0.255` | `0.0` | `0.0000` | `1.0000` | `1.0100` | No | `2.22e-16` | `2.24e-4` | `0.00e+0` | `7.18e-4` | `7.99e-18` | Yes |
| `control_repulsive_G_neg` | 101 | `0.255` | `-0.35` | `0.0000` | `1.0000` | `1.0096` | No | `1.33e-12` | `3.88e-4` | `4.35e-8` | `1.16e-3` | `6.56e-10` | Yes |

Key findings from Part 2A:
- **4th-order hyperboloidal convergence:** Across `N_r in {101, 201, 401}`, the Bondi news waveform at `scri^+` converges at order **`4.273`**, the Bondi mass-loss balance converges at order **`5.312`** (`1.94e-4 -> 5.58e-6 -> 1.40e-7`), the instantaneous flux residual `|dM_B/du + |N|^2| / max(|N|^2)` drops from `4.69e-4` to `1.45e-5`, Bondi mass is strictly monotone on all three grids, and the residual energy remaining on the slice at `tau = 6.0` is `1.78e-8` (`7.99e-18` in the `G = 0` flat Minkowski control).
- **Subcritical vs supercritical Choptuik dichotomy with convergent future apparent horizon:** At identical scale `R_0 = 1.0` and pulse mass strictly below the Brill-Cavallo-Isenberg CMC limit (`M_0 = 0.1065 < R_0 / (3 sqrt 3) = 0.1925`), `A = 0.145` reaches strong curvature (`max 2Gm/r = 0.2527`, `min lapse = 0.3847`) and disperses cleanly through `scri^+`, whereas `A = 0.255` dynamically forms a future apparent horizon (`max 2Gm/r = 0.99984`, `1 - v = 9.94e-4` with `v = tilde_a r_k = +0.99901 -> +1`, distinguishing future trapped `Theta_+ = 0` from past trapped `v -> -1`) at `tau_AH = 1.4963`, `r_AH = 0.1570` (`N = 301`, agreeing with `tau_AH = 1.4973`, `r_AH = 0.1588` at `N = 201`). With zero lapse clamps (`min_central_lapse = 0.01564`), constraint residual stays at `1.24e-11` (`< 1e-8`), Bondi balance error drops by `19.4x` from `3.89e-5` (`N = 201`) to `2.00e-6` (`N = 301`), Bondi mass stays strictly monotone (`max_upward_glitch = 2.44e-10`), and the exact Penrose/Bondi bound holds: `M_H = 0.07850 <= M_B(0) - E_rad = 0.10652 - 0.01783 = 0.08869` (`16.7%` of initial Bondi mass radiated to `scri^+`).
- **Negative controls:** Setting `G = 0` reproduces exact flat Minkowski propagation (`compaction = 0`, `lapse = 1`, `late residual = 7.99e-18`). Setting wrong-sign repulsive gravity `G = -0.35` at identical supercritical amplitude `A = 0.255` fails to form an apparent horizon (`compaction = 0.0`, `lapse = 1.0`) and disperses cleanly to `scri^+`.
- **Explicit boundary for post-horizon ringdown:** The solver halts cleanly at future apparent horizon onset (`1 - v <= 0.001`) without interior horizon excision. Excising the trapped interior (`rho < rho_AH`) to evolve long-time post-horizon quasi-normal ringdown on hyperboloidal slices remains an explicit next engineering step.

### Coupled `Z[zeta_9][1/6]` Unitary 10-Qubit (`dim = 1024`) Page Register

Feeding the dynamically extracted initial apparent-horizon mass `M_BH = 0.078500` and area `A_H = 16 pi M_BH^2 = 0.309746` (`A_H / (4 G) = 0.077436` in `G = c = hbar = 1` units) into the deterministic 10-qubit (`dim = 1024`) `W(F_4)` + `D_4` Householder + `Z[zeta_9]` unitary scrambling register yields exact gate unitarity audited on every step including `k = 0` and antipodal bridge gates (`max ||U^dag U - I||_F = 1.11e-16`), dual-method Jacobi versus direct complex SVD entanglement entropy agreement (`max diff = 1.33e-15`), reduced trace normalization (`max |tr(rho) - 1| = 4.88e-15`), and exact Page-curve turnover (peaking at `3.00418` nats at step `k = 5` versus analytical Page `2.96631` nats and returning to `0.00000` nats at `k = 10`, compared to thermal Hawking control growth to `10 ln 2 = 6.93147` nats). The reported `A_H(k) / (4 G)` schedule is an external discrete 10-step step-down of the extracted initial apparent-horizon area `A_H` to the consistent remnant floor `0.05^2 A_H / 4 = 1.9359e-4` at `k = 10`, rather than a dynamical 3+1D backreacting evaporation simulation.

---

## Formal Lean 4.35.0 Proofs

Compiled cleanly under `elan run leanprover/lean4:v4.35.0` with `-D linter.unusedVariables=true -D linter.unusedTactic=true` (zero errors, zero warnings, zero `sorry`, zero custom axioms, and zero `check-lean-hygiene.ts --strict-portability` findings):

1. `thm_mmrt_multisheet_product_cover_monodromy_and_holomorphic_flow`: Proves exact `Z_2` sign-flip monodromy at `2 pi`, exact return at `4 pi`, exact `4 pi` multi-sheet Cauchy contour cancellation versus nonzero principal-branch jump discontinuity `2 i sqrt(r) != 0` on 2-sheet, 4-sheet, and 8-sheet product covers, and a genuine `HasDerivAt` + Fundamental Theorem of Calculus proof of `d`-modulus holomorphic Picard-Lefschetz steepest-descent monotonicity (`Re(I(z(tau_2))) <= Re(I(z(tau_1)))`, strict off saddles, and constant phase `Im(I(z(tau_2))) = Im(I(z(tau_1)))`).
2. `thm_mmrt_bondi_mass_monotonicity_and_strand_sbp_energy_identity`: Proves spherical Bondi mass-loss monotonicity (`dM_B/du = -N(u)^2 <= 0` implies `M_B(u_2) <= M_B(u_1)` and `0 <= M_H <= M_B(u)`) via `HasDerivAt` and FTC, paired with the exact 10-node Strand 4-2 diagonal-norm SBP identity (`H_i > 0`, `Q + Q^T = diag(-1, 0, ..., 0, +1)`, pure-outflow `scri^+` boundary dissipation `2 <u, -c D_1 u>_H = -c u(9)^2 <= 0`).
3. `thm_mmrt_finite_modulus_and_spherical_scri_scope_boundary`: Proves explicit constructive scope boundaries via a degenerate 2x2 pinch/caustic Hessian witness (`det(H(0)) = 0`), a finite-capacity unitary Page envelope turnover theorem (`min(k, N_0 - k)`), and a `SphericalVsFullState` witness showing identical macroscopic horizon area `16 pi M^2` for distinct 3+1D Weyl curvature configurations.

---

## Does Not Prove

- Does not prove a continuum (`a -> 0`) non-perturbative 4D quantum-gravity path integral or UV completion across arbitrary fluctuating simplicial topologies.
- Does not eliminate higher-codimension pinch or caustic branch-cut bifurcations in arbitrary multi-modulus Regge complexes without explicit sheet-branching.
- Does not include interior apparent-horizon excision for long-time post-horizon black-hole ringdown on CMC hyperboloidal slices.
- Does not derive full 3+1D non-spherical dynamical metric backreaction of an evaporating black hole directly from microscopic bare unitary automaton beats (Part 2B couples the classical 1+1D nonlinear apparent-horizon area externally via a discrete step-down schedule to a 10-qubit `Z[zeta_9][1/6]` unitary Page register).
