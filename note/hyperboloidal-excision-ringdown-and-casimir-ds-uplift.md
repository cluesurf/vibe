# Hyperboloidal Trapped-Interior Excision Ringdown, Curved Multi-Vertex Regge Faddeev-Popov Thimbles, and Warped Casimir de Sitter Uplift

## Scope and Parameter Disclosure

This note documents three deterministic, dual-verified gravity and cosmology laboratories together with their companion Lean 4.35.0 formal proofs.

1. **Part 1 (Hyperboloidal Post-Horizon Trapped-Interior Excision Ringdown and Bondi News Tail):** Long-time post-horizon scalar evolution (`Delta tau = 180 M` for `ell = 0` and `Delta tau = 70 M` for `ell = 2`) on a minimal-gauge horizon-penetrating hyperboloidal slice (`sigma = 2 M / r in [0, 4/3]`, `scri^+` at `sigma = 0`, horizon at `sigma = 1`, trapped-interior excision at `sigma_exc = 4/3`, `r_exc = 1.5 M < 2 M`) with exact skew-symmetric Strand 4-2 diagonal-norm SBP spatial discretization, zero lapse clamps (`min tilde_alpha = 0.65465`), explicit step-by-step outflow-only characteristic verification (`lambda_in = -0.28571 < 0`, `lambda_out = -0.12500 < 0`), 3-resolution convergence across `N in {128, 256, 512}`, dual time-integrator cross-checks (RK4 versus Carpenter-Kennedy 5-stage 4th-order RK54), fundamental `ell = 2` quasinormal-mode extraction against Leaver's exact eigenvalue, late-time `ell = 0` `scri^+` Price-tail decay, and a paired super-horizon excision negative control (`sigma_exc = 0.75 < 1`).
2. **Part 2 (Curved Multi-Vertex 1-5 Multi-Sheet Lorentzian D_4 Regge Thimbles with Coupled Delta_FP):** Zero-regulator (`alpha = 0`) multi-sheet Picard-Lefschetz thimble integration across `Lambda in {5, 10, 15, 20, 30}` in both `d = 2` and `d = 3` on a curved 4D Lorentzian `D_4` Regge complex (`min |deficit| = 3.0719 rad > 0`) with a coupled 2-vertex, 4-parameter (`xi = (Delta t_0, Delta x_0, Delta t_5, Delta x_5)`) Lorentzian `1-5` vertex-translation Faddeev-Popov determinant `Delta_FP` inserted directly inside both Method 1 (adaptive curved multi-sheet thimble) and Method 2 (independent clearance-safe deformed multi-sheet Cauchy contour), audited for gauge-slice invariance with `Delta_FP` versus breakdown without `Delta_FP` and principal-branch failure.
3. **Part 3 (Two-Tiered Near-Cancellation, Negative 1-Loop Bulk Casimir Stabilization, and KK-Hessian Warp-Constraint Relaxation on Warped `{3,3,3,4,3}` Radion / de Sitter Uplift):** Deterministic 2-modulus `(phi_rad, sigma_warp)` effective 5D warped `{3,3,3,4,3}` radion potential scanned across discrete integer shell counts `L_5 in {20, 26, 30, 34, 40}` (`k = ln((1 + sqrt 5)/2)`), with dual-verified finite-mode KK tower Casimir energy versus exact Hurwitz/Riemann zeta (`N_B = 4`, `N_F = 16`, 4,000 modes), two-tiered near-cancellation to metastable `V_min > 0` de Sitter minima with positive-definite `2 x 2` Hessian under KK-Hessian warp-constraint relaxation (`delta_warp << delta_crit`, sub-ppm backreaction), and paired negative controls removing Casimir stabilization (global runaway) and violating the warp-factor constraint (tachyonic negative Hessian eigenvalue).

| Parameter | Disclosure |
| --- | --- |
| Continuous parameters `k_continuous` | `2` (effective 5D radion/shape couplings in Part 3) |
| Discrete architecture choices `k_discrete` | `7` |
| PRNG usage | None (100% deterministic SBP PDE evolution, Gauss-Legendre/Gauss-Hermite quadrature, and KK mode sums) |
| Unit system | Geometric units `G = c = hbar = 1` (Part 1: `M_0 = 1`, `tau = 2 M_0 T`, Part 3: dimensionless warped EFT units) |
| Metric signature | Lorentzian mostly-plus `(-, +, +, +)` |
| Rust source crate | `code/compute/physics/hyperboloidal-excision-ringdown-casimir-ds-rust/src/main.rs` |
| Verified JSON outputs | `results-smoke.json` (bit-identical across repeated runs) and `results-full.json` |
| TypeScript verify lab | `test/verify/hyperboloidal-excision-ringdown-and-casimir-ds-uplift-lab.ts` |
| Lean 4.35.0 proof module | `code/proof/Vibe/HyperboloidalExcisionRingdownAndCasimirDeSitterUplift.lean` |

---

## Part 1: Hyperboloidal Trapped-Interior Excision Ringdown and Bondi Tail

On the minimal-gauge horizon-penetrating hyperboloidal slice (`tau = v - 2 r - 4 M ln(r / (2 M))`, `det(g_AB) = -1` identically for all `r > 0`), the rescaled lapse `tilde_alpha(sigma) = (1 + sigma)^{-1/2}` stays bounded in `[0.65465, 1.00000]` with zero clamps. In outward-oriented coordinate `rho = 1 - sigma / sigma_exc`, the characteristic speeds are `lambda_out = (1 - sigma) / (2 sigma_exc)` and `lambda_in = -sigma^2 / (2 sigma_exc (1 + sigma))`. At `sigma_exc = 4/3` (`r_exc = 1.5 M < 2 M`), both speeds are strictly negative (`lambda_in = -0.285714`, `lambda_out = -0.125000`), verified at every time step as horizon mass grows monotonically (`M_BH(tau) >= M_0`). At `scri^+` (`sigma = 0`), `lambda_in = 0` and `lambda_out = +0.375 > 0`. The Strand 4-2 diagonal-norm SBP identity holds to `1.11e-16`.

| Run | `N` | Integrator | `ell` | `Delta tau / M` | `M_BH,f` | `M_Bondi,f` | `E_rad` | Bondi Balance Rel Err | Exterior Balance Rel Err | Monotone `M_B` | Tail `p` / QNM `omega M` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ell0_N128_RK4` | 128 | RK4 | 0 | `180.0` | `1.00456602` | `1.00456602` | `0.00141680` | `1.03e-6` | `1.74e-4` | Yes | `p = 2.197` |
| `ell0_N256_RK4` | 256 | RK4 | 0 | `180.0` | `1.00456697` | `1.00456697` | `0.00141687` | `3.24e-8` | `5.45e-6` | Yes | `p = 2.185` |
| `ell0_N256_CKRK54` | 256 | CK-RK54 | 0 | `180.0` | `1.00456697` | `1.00456697` | `0.00141687` | `3.24e-8` | `5.45e-6` | Yes | `p = 2.185` |
| `ell0_N512_RK4` | 512 | RK4 | 0 | `180.0` | `1.00456700` | `1.00456700` | `0.00141687` | `9.85e-10` | `1.65e-7` | Yes | `p = 2.184` |
| `ell2_N256_RK4_QNM` | 256 | RK4 | 2 | `70.0` | `1.00451896` | `1.00451900` | `0.00376592` | `3.20e-8` | `3.89e-6` | Yes | `0.47847 - 0.09617 i` |

Key findings from Part 1:
- **4th-order convergence and dual-integrator agreement:** Across `N in {128, 256, 512}`, the `scri^+` waveform converges at order **`3.970`**, and both the integrated Bondi mass-loss balance and exterior Killing energy balance converge at order **`4.995`** (`1.03e-6 -> 3.24e-8 -> 9.85e-10`). Independent RK4 versus Carpenter-Kennedy 5-stage 4th-order RK54 integration at `N = 256` agrees to `2.90e-10` in the `scri^+` waveform and `5.45e-13` in final Bondi mass.
- **Quasinormal ringdown and late-time Price tail:** The `ell = 2` ringdown extracts `omega M = 0.47847 - 0.09617 i` against Leaver's exact fundamental scalar eigenvalue `0.48364 - 0.09676 i` (`1.07%` real, `0.60%` imaginary). Over `tau in [126 M, 180 M]`, the `ell = 0` `scri^+` amplitude decays by `> 1000x` (`decay_ratio = 9.96e-4`) with power-law exponent `p = 2.184` approaching the asymptotic `u^{-2}` `scri^+` Price tail.
- **Super-horizon excision negative control:** Mis-placing the excision surface outside the horizon at `sigma_bad = 0.75` (`r_exc = 2.667 M > 2 M`) flips `lambda_out` positive (`+0.16667 > 0`), introducing an incoming characteristic from the cut, violating outflow-only causality, and causing `63.4%` Bondi/exterior balance failure with `100%` spurious boundary reflection when clamped.

---

## Part 2: Curved Multi-Vertex 1-5 Multi-Sheet Lorentzian D_4 Regge Thimbles with Coupled Delta_FP

Extending single-simplex multi-sheet thimbles to a curved 4D Lorentzian `D_4` Regge complex (`min |deficit| = 3.0719 rad`) with zero artificial regulator (`alpha = 0`) and a coupled 2-vertex, 4-parameter Lorentzian `1-5` vertex-translation diffeomorphism orbit (`X_0, X_5` linked through boundary vertices and shared interior edge `s_{05}`), the 4x4 Faddeev-Popov determinant `Delta_FP = |det(d chi / d xi)|` is inserted directly inside both Method 1 (adaptive curved multi-sheet steepest-descent thimble) and Method 2 (independent clearance-safe deformed multi-sheet Cauchy contour) via 4D Gauss-Hermite orbit quadrature.

| Dim | `Lambda` | Saddle `z_1` | Max `|eps_h|` (rad) | Crossed `s_A = -1, s_V = -1` | Dual-Method Rel Err (w/ `Delta_FP`) | `Delta_FP` Jac Span | With-FP Gauge Rel Err (`V_4`) | Without-FP Breakdown (`V_4`) | Principal-Branch Failure |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | `5.0` | `-1.55559` | `3.3312` | Yes / Yes | `1.58e-6` | `1.04e+7` | `9.36e-9` | `122.97%` | `5.60e+24` |
| 2 | `10.0` | `-0.06849` | `3.0719` | Yes / Yes | `1.65e-6` | `1.85e+7` | `1.57e-10` | `107.73%` | `1.72e+70` |
| 2 | `15.0` | `-0.04387` | `3.1032` | Yes / Yes | `2.04e-6` | `1.65e+7` | `5.32e-12` | `22.93%` | `3.22e+69` |
| 2 | `20.0` | `-0.02761` | `3.1207` | Yes / Yes | `1.47e-6` | `1.44e+6` | `9.62e-12` | `13.84%` | `1.34e+70` |
| 2 | `30.0` | `-0.00775` | `3.1412` | Yes / Yes | `1.48e-6` | `1.79e+4` | `3.96e-13` | `5.75%` | `8.88e+70` |
| 3 | `5.0` | `-1.55646` | `3.3415` | Yes / Yes | `1.11e-5` | `2.32e+8` | `1.30e-8` | `123.73%` | `1.51e+32` |
| 3 | `10.0` | `-0.06865` | `3.0795` | Yes / Yes | `1.04e-5` | `4.32e+8` | `2.24e-10` | `108.37%` | `1.86e+70` |
| 3 | `15.0` | `-0.04417` | `3.1126` | Yes / Yes | `1.09e-5` | `4.87e+8` | `1.26e-11` | `21.65%` | `3.71e+69` |
| 3 | `20.0` | `-0.02784` | `3.1312` | Yes / Yes | `1.08e-5` | `5.70e+7` | `6.36e-12` | `10.34%` | `6.39e+69` |
| 3 | `30.0` | `-0.00779` | `3.1531` | Yes / Yes | `1.13e-5` | `3.73e+5` | `2.41e-12` | `5.73%` | `1.30e+71` |

Every single row crosses both `A_h = 0` and `V_4 = 0` onto Sheet `-1`, matches between Method 1 and Method 2 to `<= 1.13e-5`, preserves gauge-slice invariance with `Delta_FP` to `3.96e-13 .. 1.30e-8`, suffers `5.73% .. 123.73%` (`19.6% .. 98.1%` in `<A_slant>`) gauge breakdown when `Delta_FP` is dropped, and exposes `5.60e+24 .. 1.30e+71` divergence in the principal-branch negative control.

---

## Part 3: Two-Tiered Near-Cancellation, Casimir Stabilization, and KK-Hessian Relaxation on Warped `{3,3,3,4,3}`

In the 2-modulus `(phi_rad, sigma_warp)` warped 5D `{3,3,3,4,3}` effective potential with golden-ratio warp scale `k = ln((1 + sqrt 5)/2) = 0.481212`, the 1-loop bulk Casimir coefficient for `N_B = 4` anti-periodic bosons and `N_F = 16` anti-periodic fermions computed via 8-level Neville extrapolation of the 4,000-mode KK tower sum (`0.0719658654225358`) matches the exact Hurwitz/Riemann zeta formula `(pi^2 / 1440) (7/8) (N_F - N_B) = 0.0719658654246099` to **`2.88e-11`**.

| `L_5` | `phi_min` | `e^{-phi}` | `V_min` (rescaled) | `V_min` (physical) | `||grad V||` | `lambda_min` (relaxed) | `kk_backreaction` (ppm) | No-Casimir Runaway | Warp-Violation `lambda_min` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | `9.62424` | `6.61e-5` | `4.902e-8` | `9.362e-25` | `1.67e-16` | `2.128e-5` | `0.00929` | Yes (`dV/dphi < 0`) | `-1.077e-5` (tachyon) |
| 26 | `12.51151` | `3.68e-6` | `1.998e-8` | `3.680e-30` | `1.71e-16` | `8.556e-6` | `0.00550` | Yes (`dV/dphi < 0`) | `-4.329e-6` (tachyon) |
| 30 | `14.43635` | `5.37e-7` | `1.198e-8` | `9.997e-34` | `1.01e-16` | `5.091e-6` | `0.00413` | Yes (`dV/dphi < 0`) | `-2.576e-6` (tachyon) |
| 34 | `16.36120` | `7.84e-8` | `7.588e-9` | `2.869e-37` | `1.91e-17` | `3.206e-6` | `0.00321` | Yes (`dV/dphi < 0`) | `-1.622e-6` (tachyon) |
| 40 | `19.24847` | `4.37e-9` | `4.153e-9` | `1.515e-42` | `1.75e-17` | `1.742e-6` | `0.00232` | Yes (`dV/dphi < 0`) | `-8.814e-7` (tachyon) |

Across every discrete shell count `L_5`, two-tiered near-cancellation combined with negative 1-loop bulk Casimir stabilization produces a strictly positive metastable de Sitter minimum (`V_min > 0`, barrier height `1.518e-7` at `L_5 = 34`) with a strictly positive-definite `2 x 2` Hessian after KK-Hessian warp-constraint relaxation (`delta_warp = 3.21e-8 << delta_crit = 0.9932`, backreaction `0.00321 ppm` at `L_5 = 34`). Removing Casimir stabilization (`c_Cas = 0`) eliminates the minimum across every shell (global runaway `dV/dphi < 0`), while violating the warp-factor constraint (`delta_warp = 1.5 delta_crit`) produces a strictly negative tachyonic eigenvalue on every shell.

---

## Formal Lean 4.35.0 Proofs

Compiled cleanly under `elan run leanprover/lean4:v4.35.0` with `-D linter.unusedVariables=true -D linter.unusedTactic=true` (0 errors, 0 warnings, 0 `sorry`, 0 custom axioms, 0 `native_decide`, and 0 `check-lean-hygiene.ts --strict-portability` findings):

1. `thm_hercd_outflow_excision_energy_monotonicity_and_bondi_balance`: Proves that for any trapped-interior excision surface `sigma_exc > 1`, both radial null characteristic speeds point strictly into the excised interior (`lambda_in < 0`, `lambda_out < 0`), `scri^+` has zero inflow and positive outflow, the two-boundary energy flux and Strand 4-2 SBP discrete advection energy rates are non-positive, super-horizon excision (`0 < sigma_bad < 1`) injects strictly positive boundary energy, and continuous Bondi mass satisfies exact monotonicity and integral flux balance.
2. `thm_hercd_curved_multivertex_regge_fp_invariance_and_multisheet_cover`: Proves exact Faddeev-Popov change-of-variables invariance for observable expectation ratios under smooth positive-Jacobian gauge-slice maps with an explicit curved simplex-star witness (`deficit = pi / 3 > 0`, non-constant Jacobian `1 + 3 t^2` contrasting `1 = 1` with `Delta_FP` against `3/4 != 1` without `Delta_FP`), paired with exact `2 pi` monodromy, `4 pi` return, and `4 pi` Cauchy cancellation versus nonzero principal-branch jump.
3. `thm_hercd_casimir_desitter_uplift_and_warp_constraint_stability`: Proves exact stationarity (`grad V = 0`) and metastable de Sitter uplift (`V_min > 0`) on the 2-modulus warped Casimir-radion potential, strict `2 x 2` Sylvester positive-definiteness preserved under every KK-Hessian warp-constraint relaxation `0 <= delta_warp < 1`, constructive negative controls proving global runaway on Casimir removal (`c_Cas = 0`) and a tachyonic direction on warp-constraint violation (`delta_warp > 1`), and an explicit scope-boundary witness proving that distinct Tier-2 UV residual values shift `V_min` freely while preserving local stability.

---

## Does Not Prove

- Part 1 evolves scalar perturbations and exact Killing/Bondi mass-energy balance on a horizon-penetrating excised hyperboloidal black-hole slice. Full 3+1D non-spherical dynamical metric backreaction remains open.
- Part 2 audits curved multi-vertex 1-5 Lorentzian `D_4` Regge thimbles with 4-parameter `Delta_FP` at finite simplicial resolution. Continuum `a -> 0` non-perturbative 4D quantum-gravity UV completion across arbitrary topologies remains open.
- Part 3 demonstrates a finite-cutoff effective 5D radion/Casimir de Sitter uplift mechanism with explicit KK-Hessian warp-constraint relaxation. It does NOT provide a zero-free-parameter derivation of the observed `10^{-122} M_Pl^4` cosmological constant, and metric backreaction beyond leading EFT power counting remains open.
