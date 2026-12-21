# Gauge-Fixed Full-Spatial Regge Schur Elimination, Local Star-Averaged Conformal Stabilization, and Coupled 3-Vertex Curved Gribov Cascades

## Executive Summary

This computational study attacks three concrete discrete-gravity walls left open by unfixed full-spatial Kuhn-Freudenthal Regge refinement, non-local global-average conformal counterterms, and 2-vertex curved `S^4` Faddeev-Popov copy censuses:

1. **Part A (Gauge-Fixed Full-Spatial `5 N_z` Kuhn-Freudenthal Regge Schur Elimination Across `m = 1, 2, 3`).** Earlier full-spatial `5 N_z` refinement exposed internal tangential diffeomorphism ill-conditioning at `m = 3` (`200` interior DOFs = `40` interior vertices x `5` DOFs), leaving an unconverged conditioning probe with skipped Schur finite-difference checks. Adding explicit interior tangential harmonic gauge fixing `S_gf = +(mu_gf / 2) sum_z ||tau_z||^2` (acting strictly on the `4` interior tangential displacement coordinates `tau_z in R^4` per interior vertex while leaving all radial coordinates `r_z` and all `8` coarse boundary rays untouched) shifts the bare curved equilibrium toward `tau_z = 0` and lifts the smallest interior Hessian eigenvalue `min |lambda_i(H_zz)|` strictly monotonically across `mu_gf in {1e-3, 1e-2, 1e-1, 1.0, 10.0}` from the unfixed `mu_gf = 0` control (`2.27e-5` on `S^4(K)` and `1.57e-5` on `weyl = 0.02`) up to `2.68e+0` (`S^4(K)`) and `2.64e+0` (`weyl = 0.02`). Every `mu_gf > 0` solve on `S^4(K)` (`m = 1, 2, 3` up to `200` DOFs) converges to `|g_z| <= 2.7e-13`, exact Householder-QL eigenpair residual `<= 2.42e-15`, and analytical Schur complement versus central finite-difference agreement `<= 3.99e-8`. On inhomogeneous `weyl = 0.02`, an unfixed tangential mode is slightly negative (`~ -1e-3`), so `mu_gf = 1e-3` hits the zero-crossing (`min |lambda(H_zz)| = 1.04e-5`, unconverged), whereas every `mu_gf >= 1e-2` solve converges cleanly (`|g_z| <= 3.0e-13`, Schur FD `<= 3.41e-8`, eigenpair residual `<= 2.29e-15`). Across the intermediate gauge-fixing plateau `mu_gf in [1e-2, 1e-1]` at `m = 3`, `min |TT|` stabilizes within `2.98%` (`S^4(K)`) and `2.88%` (`weyl = 0.02`) and `|lambda_g|` within `7.33%`, while `conf` retains an explicit `16.80%` (`S^4(K)`) and `18.05%` (`weyl = 0.02`) tangential-conformal drift. An independent Method 2 check evaluates `H_zz^(0) = H_zz(mu_gf) - mu_gf P_tau` at the gauge-fixed equilibrium `z*(1e-1)` (`max |tau| = 2.48e-3`) via exact Householder-QL spectral subspace projection (deflation residual `<= 5.37e-15`), proving that all `160 / 160` interior tangential modes at `m = 3` lie below `1e-2` (`90` below `1e-3`, `70` in `[1e-3, 1e-2]`, separated by a `> 250x` spectral gap from the `40` radial modes `>= 2.68`) and matching the `mu_gf = 1e-1` plateau within `0.47%` (`|lambda_g|`), `0.52%` (`conf`), and `0.05%` (`min |TT|`).

2. **Part B (Extended Dynamically Coupled 2-Star `S^4(K)` Patch Supporting `k = 0` and `k != 0` GHP Conformal Modes, and Local Star-Averaged `R_star^2` Stabilization).** To separate homogeneous `k = 0` conformal breathing from inhomogeneous `k != 0` conformal modes on a genuinely cross-seam coupled 2-star manifold, we construct an exact `O(5)`-isometric `Z_2`-reflected regular spherical 16-cell 2-star manifold (`V = 14` coarse vertices, `S = 32` coarse simplices, `E = 58` coarse edges, `0` non-manifold tetrahedra across `m = 1, 2, 3`, `S = 32, 512, 2592`) glued across the shared seam tetrahedron `[2, 3, 4, 5]` with axis-preserving Kuhn vertex ordering `[center, +-e_0, +-e_1, +-e_2, +-e_3]`. Unfreezing all shared seam vertices lying on `[2, 3, 4, 5]` (`seamDofs = [4, 10, 20]` across `m = 1, 2, 3`) as dynamical radial `S^4(K)` seam DOFs coupled via an exact linear Neumann Brown-York seam Legendre term `-sum_s pi_s^(0) z_s` (identically zero second derivative, so every entry of `H_zz`, `H_zc`, `H_cc`, and `H_eff` is pure unmodified Regge or counterterm Hessian) generates genuine nonzero bare cross-seam coupling `||H_12^{bare}||_F = [3.51e-1, 5.30e-2, 2.24e-2]` (`min = 2.240e-2 > 1e-2`) and genuine bare `k = 0` versus `k != 0` conformal splitting `[6.93e-1, 3.16e-2, 7.05e-3]` (`min = 7.050e-3 > 1e-3`) across `m = 1, 2, 3`. Its orthonormal `16`-mode coarse basis (orthonormality error `3.33e-16`, flat-space gauge zero-mode bound `1.00e-11`) splits into `8` exact translation gauge modes, `1` homogeneous `k = 0` breathing mode (`delta r_1 = +delta r_2`), `1` inhomogeneous `k != 0` antisymmetric breathing mode (`delta r_1 = -delta r_2`), and `6` traceless transverse-traceless (TT) modes (`< 1e-13` trace residual). Under bare Regge (`c_R = 0`), bare `|lambda_g|` decays strictly monotonically across `m = 1, 2, 3` (`1.972e-3 -> 5.482e-4 -> 2.730e-4`, a `7.22x` suppression with zero `m = 2` blow-up), BOTH `k = 0` (`5.3299 -> 3.0438 -> 1.0421`) and `k != 0` (`6.0227 -> 3.0754 -> 1.0491`) conformal modes soften monotonically, and `min |TT|` stiffens monotonically (`2.0049 -> 2.3578 -> 2.6462`). Head-to-head comparison at `c_R in {0, 0.05, 0.25}` on `S^4(K)` and `weyl = 0.02` (with fixed symmetric `S^4(K)` reference densities `kappa_0(m)` and fixed symmetric seam momentum `pi_s^(0)`, all Newton gradients `<= 5.96e-11`, gradient FD `<= 7.11e-8`, Schur FD `<= 1.27e-6`, Hartle-Sorkin additivity `E_1^HS + E_2^HS = E_tot` `< 1e-13`) proves three sharp facts:
   - **Non-local global rank-1 `R^2` negative control** (`+c_R (E_tot - kappa_0 V_tot)^2 / V_tot`) lifts `k = 0` while leaving the inhomogeneous `k != 0` conformal mode **strictly unlifted to machine precision** on `S^4(K)` (`max |Delta conf_{k!=0}| = 5.11e-15` across `m = 1, 2, 3`).
   - **Local star-averaged Hartle-Sorkin `R_star^2`** (`+c_R sum_{p in {1, 2}} (E_p^HS - kappa_0 V_p)^2 / V_p`) lifts **both** `k = 0` and `k != 0` conformal modes cleanly on the coupled `S^4(K)` manifold (`+42.0830 / +42.0417` and `+168.6510 / +210.2085` at `m = 1`, `+2.2027 / +2.2921` and `+2.6387 / +2.7940` at `m = 2`, `+1.8172 / +1.7682` at `m = 3`) and on inhomogeneous `weyl = 0.02` (`+2.2029 / +2.2922` and `+2.6390 / +2.7943` at `m = 2`), leaving `min |TT|` untouched on `S^4(K)` and shifted by `< 0.02%` on `weyl = 0.02`.
   - **Local hinge-wise `R_h^2` negative control** (`+c_R sum_h (A_h epsilon_h - kappa_{h,0} V_h)^2 / V_h`) suffers catastrophic anisotropic gauge breakdown (`12.715x` to `920.951x` worse `|lambda_g|`) and massive TT distortion (`2.36 -> 324.68`), whereas `local_star_r2` preserves `|lambda_g|` at `1.000x` on `S^4(K)` and `<= 1.003x` on `weyl = 0.02`, outperforming `local_hinge_r2` on gauge preservation by `12.7x` to `920.9x` (`916.8x` at `m = 2` `weyl = 0.02`) across every matched `(m, c_R)` pair.

3. **Part C (Coupled 3-Vertex `12 x 12` `Delta_FP` Curved `S^4` Harmonic Faddeev-Popov Gribov Cascade with `kappa_4 = 0`).** Extending coupled curved Faddeev-Popov audits from 2 vertices (`8 x 8`) to a coupled 3-vertex 4D manifold (`V = 11`, `S = 32`, `E = 46`, `E_int = 22` including the two interior chain links `(0, 1)` and `(1, 2)`, `0` non-manifold tetrahedra, `w_chain = 0.16`, strictly zero external quartic `kappa_4 = 0`), the analytical `12 x 12` Hessian matches central finite differences to `3.46e-10`, the 12D-to-3D Schur Jacobian identity matches to `5.77e-12`, and dual Bunch-Kaufman `LDL^T` versus Jacobi determinants agree to `5.67e-16` with exact Sylvester inertia and `0` skipped pivots. Along the single continuous on-slice equilibrium `(0, 0, 0)` (`||chi|| = 0.0e+0`), all three sequential Gribov horizons bisect to `< 1e-13`: `s_{G,1} = 0.3003703155`, `s_{G,2} = 0.3102453655`, and `s_{G,3} = 0.3304207896`, stepping positive eigenvalue counts cleanly `12 -> 11 -> 10 -> 9` while all `9` transverse modes stay strictly positive (`H_perp > 0`). Inside the first Gribov region (`s in [0.10, 0.20]`, exact `SO(5)` 11-vertex transport error `5.33e-15`), two inequivalent 3D gauge slices agree to `<= 2.41e-8` with `|det Delta_FP|` (dual GL panel error `8.23e-9`) versus `42.00%` error when omitting `|det Delta_FP|`. Beyond the horizons, unfiltered northern-hemisphere 3D copy censuses (`|xi_a| < 1 / sqrt(s)`, `H_perp > 0`, `filteredOut = 0`) confirm exact 3D Poincare-Hopf degree `W_signed = +1` across the **3-copy** (`s = 0.309`, `morse = [2, 1, 0, 0]`, raw 3D GL `(0.99677, 2.94509)` vs Simpson `(1.00331, 2.95165)`, dual diff `6.56e-3`), **5-copy** (`s = 0.322`, `morse = [2, 2, 1, 0]`, raw 3D GL `(0.95557, 5.06260)`), and **27-copy** (`s = 0.400`, `morse = [8, 12, 6, 1]`, `W_signed = 8 - 12 + 6 - 1 = +1`, `max |xi| / R_eq = 0.723`, `minPerp = 0.520`, residual `9.6e-16`, raw 3D GL `(0.99872, 26.93022)`) cascades. Across `s_{G,1}` (`s in [0.291, 0.309]`, matched 6-node `s`-quadrature), signed `det(Delta_FP)` restores 3D gauge invariance to `0.017%` (`<V_4>`), `0.008%` (`<A_h>`), and `0.009%` (`<l_links^2>`), whereas unsigned (`11.33%`) and naive single-branch (`716.07%`) negative controls fail severely.

| Investigation | Key Quantitative Result | Dual-Method Residual | Paired Negative Control |
| --- | --- | --- | --- |
| Part A `m = 1, 2, 3` (`200` DOFs) gauge-fixed `5 N_z` Schur | `|g_z| <= 3.0e-13`, `min |lam(H_zz)|` lifts `2.27e-5 -> 2.68e+0`, plateau `TT < 3%`, `|lam_g| < 8%` (`conf ~ 17%`) | Schur FD `<= 3.99e-8`, Householder-QL `eigRes <= 2.42e-15`, Method 2 `<= 0.52%` | Unfixed `mu_gf = 0` (`2.27e-5`) and `weyl = 0.02` `mu_gf = 1e-3` zero-crossing (`1.04e-5`) |
| Part B coupled 2-star `k = 0` and `k != 0` local `R_star^2` | Bare `||H_12||_F >= 2.24e-2`, `split >= 7.05e-3`, `|lam_g|` `1.972e-3 -> 5.482e-4 -> 2.730e-4`, `local_star_r2` lifts both (`+1.82/+1.77` at `m = 3`) and beats hinge `R_h^2` by `12.7x-920.9x` | Grad FD `<= 7.11e-8`, Schur FD `<= 1.27e-6`, Hartle-Sorkin additivity `< 1e-13` | Global rank-1 `R^2` leaves `k != 0` strictly unlifted (`5.11e-15`), hinge `R_h^2` breaks gauge `12.7x-921.0x` |
| Part C coupled 3-vertex (`12 x 12`) `S^4` Gribov cascade (`kappa_4 = 0`) | Horizons `(0.300370, 0.310245, 0.330421)` (`12->11->10->9`), inside-Gribov `<= 2.41e-8`, unfiltered `3, 5, 27` copies (`W_signed = +1`) | `12x12` FD `3.46e-10`, 3D Schur `5.77e-12`, LDL vs Jacobi `5.67e-16`, GL vs Simpson `6.56e-3`, dual GL `8.23e-9` | Inside NO-DET `42.00%`, across-`s_{G,1}` unsigned `11.33%` and naive-1 `716.07%` vs signed `0.017%` |

---

## Reproducibility and Parameter Disclosure

- **Library module:** `code/physics/gauge-fixed-spatial-regge-local-conformal-and-3vertex-gribov-lab.ts`
- **Executable verifier:** `test/verify/gauge-fixed-spatial-regge-local-conformal-and-3vertex-gribov-lab.ts`
- **Verification status:** `24 / 24` assertions passing (`0` failed), `3,284` finite numerical report fields, strict TypeScript typecheck (`--strict --noUncheckedIndexedAccess`) passing with `0` errors on both modules, two back-to-back verifier executions confirmed 100% bit-identical (`22.99 s` and `23.06 s` standalone wall-clock runtime).
- **Parameter count disclosure:** `k_continuous = 0` fitted continuous parameters, `k_discrete = 8` discrete design choices (Kuhn refinement orders `m in {1, 2, 3}`, tangential harmonic gauge-fixing ladder `mu_gf in {0, 1e-3, 1e-2, 1e-1, 1.0, 10.0}`, spectral cutoff values `{1e-3, 1e-2}`, `O(5)`-reflected 14-vertex 32-simplex 2-star topology with axis-preserving Kuhn order and `4 / 10 / 20` dynamical shared seam radial DOFs, curvature-squared coupling grid `c_R in {0, 0.05, 0.25}`, 11-vertex 32-simplex 3-vertex chain topology with `w_chain = 0.16`, fixed 3-vertex gauge-slice geometry/weight frames `gauge1`/`gauge2`, and 3D quadrature panel/order settings), tested across `52` independent observables.
- **Units and metric signature:** Natural lattice units (`hbar = c = k_B = a_0 = 1`), deficit angles in radians, Euclidean signature `(+, +, +, +)` on `S^4(K)` and 4D simplices.
- **Regulators and tolerances:**
  - Part A: Conforming 4D Kuhn-Freudenthal orders `m in {1, 2, 3}` (`0, 40, 200` full-spatial `5 N_z` DOFs), quadratic tangential gauge fixing `S_gf = +(mu_gf / 2) sum_z ||tau_z||^2`, interior Newton tolerance `< 1e-12`, analytical Schur complement `H_eff` verified against central FD (`h = 5e-7`) at all converged points including `m = 3` (`200` DOFs), smallest interior Hessian eigenvalue modulus via exact Householder tridiagonalization plus implicit shifted QL (eigenpair residual `<= 2.42e-15`), and independent Method 2 spectral subspace projection on unfixed `H_zz^(0) = H_zz(mu_gf) - mu_gf P_tau` evaluated at `z*(1e-1)`.
  - Part B: `O(5)`-isometric reflected regular spherical 16-cell 2-star curved manifold (`V = 14, S = 32, E = 58`, `0` non-manifold tetrahedra across `m = 1, 2, 3`, `S = 32, 512, 2592`, axis-preserving Kuhn vertex order `[center, +-e_0, +-e_1, +-e_2, +-e_3]`, `seamDofs = [4, 10, 20]` unfrozen shared seam radial DOFs coupled via exact linear Neumann Brown-York seam Legendre term with zero Hessian modification), fixed symmetric `S^4(K)` reference action densities `kappa_0(1) = 37.351376`, `kappa_0(2) = 34.475886`, `kappa_0(3) = 33.737119`, exact Hartle-Sorkin star decomposition `E_1^HS + E_2^HS = E_tot` (`< 1e-13`), Newton tolerance `< 1e-10`, central FD checks on gradients (`h = 2e-6`) and Schur Hessians (`h = 5e-7`).
  - Part C: Coupled 3-vertex 4D manifold (`V = 11, S = 32, E = 46, E_int = 22`, `0` non-manifold tetrahedra, `kappa_4 = 0`, `w_chain = 0.16`), analytical `12 x 12` Hessian FD (`h = 1e-6`), 3D Schur Jacobian FD (`h = 1e-6`), dual Bunch-Kaufman `LDL^T` vs Jacobi (`0` skipped pivots), inside-Gribov 3D gauge-invariance window `s in [0.10, 0.20]` (`[-0.85, 0.85]^3`, `eps = 0.18`, `10 x 8` vs `12 x 8` GL), unfiltered northern-hemisphere 3-, 5-, and 27-copy cascades verified by raw 3D Gaussian-delta quadrature (no root-finding), and matched 6-node across-`s_{G,1}` audit (`s in [0.291, 0.309]`).

---

## Part A: Gauge-Fixed `m = 1, 2, 3` Full-Spatial `5 N_z` Kuhn-Freudenthal Regge Schur Elimination

Reference curvature is `K = 0.16174525`, `Lambda = 3 K = 0.48523575`, and `weyl = 0.02`. Note that adding `S_gf = +(mu_gf / 2) sum_z ||tau_z||^2` shifts the bare curved equilibrium toward `tau_z = 0`, and Method 2 below evaluates the pure unfixed Hessian `H_zz^(0) = H_zz(mu_gf) - mu_gf P_tau` at the gauge-fixed equilibrium `z*(1e-1)` (where `max |tau| = 2.48e-3`).

### A(i). Radial-Only (`1 N_z`) Reference Baseline on `S^4(K)`

| `m` | DOF | `mu_gf` | Status | `|lam_g|` | Supp | `conf` | `min |TT|` | `min |lam(H_zz)|` (`eigRes`) | `max |tau|` | `|g_z|` | Schur FD |
| ---: | ---: | --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 1 | 0 | `inf(1N)` | `converged` | `1.972e-3` | `1.00x` | `6.02274` | `2.00495` | `0.00e+0` (`0.0e+0`) | `0.00e+0` | `0.0e+0` | `8.5e-10` |
| 2 | 8 | `inf(1N)` | `converged` | `5.490e-4` | `3.59x` | `3.07540` | `2.35776` | `1.00e+1` (`5.6e-16`) | `0.00e+0` | `5.4e-14` | `1.4e-8` |
| 3 | 40 | `inf(1N)` | `converged` | `2.732e-4` | `7.22x` | `1.04911` | `2.64623` | `2.68e+0` (`1.3e-15`) | `0.00e+0` | `3.1e-13` | `1.2e-8` |

### A(ii). Full-Spatial (`5 N_z`) Tangential Gauge-Fixing Sweep on Constant-Curvature `S^4(K)`

| `m` | DOF | `mu_gf` | Status | `|lam_g|` | Supp | `conf` | `min |TT|` | `min |lam(H_zz)|` (`eigRes`) | `max |tau|` | `|g_z|` | Schur FD |
| ---: | ---: | --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 1 | 0 | `0.000` | `converged` | `1.972e-3` | `1.00x` | `6.02274` | `2.00495` | `0.00e+0` (`0.0e+0`) | `0.00e+0` | `0.0e+0` | `8.5e-10` |
| 2 | 40 | `0.000` | `unconv-probe` | `1.681e-3` | `1.17x` | `3.04548` | `2.04496` | `8.49e-4` (`6.2e-16`) | `1.60e-1` | `5.7e-3` | `skipped` |
| 2 | 40 | `1e-3` | `converged` | `2.796e-4` | `7.05x` | `3.20933` | `2.01512` | `1.86e-3` (`4.0e-16`) | `1.96e-1` | `7.4e-14` | `2.0e-8` |
| 2 | 40 | `1e-2` | `converged` | `4.841e-4` | `4.07x` | `3.30110` | `2.10795` | `1.04e-2` (`8.0e-16`) | `8.71e-2` | `9.9e-14` | `1.6e-8` |
| 2 | 40 | `1e-1` | `converged` | `5.313e-4` | `3.71x` | `3.14230` | `2.30016` | `9.97e-2` (`1.2e-15`) | `1.67e-2` | `7.7e-14` | `1.6e-8` |
| 2 | 40 | `1e+0` | `converged` | `5.467e-4` | `3.61x` | `3.08339` | `2.35103` | `1.00e+0` (`5.8e-16`) | `1.90e-3` | `4.1e-14` | `1.7e-8` |
| 2 | 40 | `1e+1` | `converged` | `5.488e-4` | `3.59x` | `3.07622` | `2.35708` | `9.85e+0` (`2.6e-16`) | `1.92e-4` | `9.2e-14` | `2.0e-8` |
| 3 | 200 | `0.000` | `unconv-probe` | `1.720e-3` | `1.15x` | `1.08303` | `2.45828` | `2.27e-5` (`1.3e-15`) | `7.00e-2` | `1.0e-3` | `skipped` |
| 3 | 200 | `1e-3` | `converged` | `1.880e-4` | `10.49x` | `1.75458` | `2.34452` | `8.65e-4` (`2.4e-15`) | `9.91e-2` | `1.9e-13` | `2.7e-8` |
| 3 | 200 | `1e-2` | `converged` | `2.511e-4` | `7.85x` | `1.27597` | `2.55768` | `9.62e-3` (`2.2e-15`) | `2.12e-2` | `2.0e-13` | `2.7e-8` |
| 3 | 200 | `1e-1` | `converged` | `2.702e-4` | `7.30x` | `1.07824` | `2.63506` | `9.95e-2` (`2.0e-15`) | `2.48e-3` | `2.6e-13` | `4.0e-8` |
| 3 | 200 | `1e+0` | `converged` | `2.729e-4` | `7.23x` | `1.05211` | `2.64509` | `9.99e-1` (`1.2e-15`) | `2.53e-4` | `2.5e-13` | `2.4e-8` |
| 3 | 200 | `1e+1` | `converged` | `2.731e-4` | `7.22x` | `1.04941` | `2.64612` | `2.68e+0` (`2.0e-15`) | `2.54e-5` | `2.7e-13` | `2.9e-8` |

### A(iii). Full-Spatial (`5 N_z`) Tangential Gauge-Fixing Sweep on Inhomogeneous `weyl = 0.02`

| `m` | DOF | `mu_gf` | Status | `|lam_g|` | Supp | `conf` | `min |TT|` | `min |lam(H_zz)|` (`eigRes`) | `max |tau|` | `|g_z|` | Schur FD |
| ---: | ---: | --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 1 | 0 | `0.000` | `converged` | `1.941e-3` | `1.00x` | `6.02271` | `1.99677` | `0.00e+0` (`0.0e+0`) | `0.00e+0` | `0.0e+0` | `6.8e-10` |
| 2 | 40 | `0.000` | `unconv-probe` | `1.291e-3` | `1.50x` | `2.86064` | `2.19464` | `3.48e-4` (`1.3e-15`) | `1.60e-1` | `6.8e-3` | `skipped` |
| 2 | 40 | `1e-3` | `unconv-probe` | `3.026e-4` | `6.41x` | `0.02096` | `2.36418` | `3.72e-4` (`1.1e-15`) | `2.03e-1` | `6.1e-4` | `skipped` |
| 2 | 40 | `1e-2` | `converged` | `4.476e-4` | `4.34x` | `3.30583` | `2.11867` | `1.05e-2` (`7.5e-16`) | `8.29e-2` | `9.5e-14` | `1.4e-8` |
| 2 | 40 | `1e-1` | `converged` | `5.040e-4` | `3.85x` | `3.14203` | `2.30764` | `9.98e-2` (`9.6e-16`) | `1.61e-2` | `6.4e-14` | `2.0e-8` |
| 2 | 40 | `1e+0` | `converged` | `5.187e-4` | `3.74x` | `3.08289` | `2.35787` | `1.00e+0` (`3.6e-16`) | `1.83e-3` | `8.7e-14` | `2.7e-8` |
| 2 | 40 | `1e+1` | `converged` | `5.207e-4` | `3.73x` | `3.07572` | `2.36385` | `9.85e+0` (`6.2e-16`) | `1.85e-4` | `8.7e-14` | `1.6e-8` |
| 3 | 200 | `0.000` | `unconv-probe` | `1.482e-3` | `1.31x` | `2.48969` | `2.61379` | `1.57e-5` (`2.3e-15`) | `6.77e-2` | `1.3e-3` | `skipped` |
| 3 | 200 | `1e-3` | `unconv-probe` | `1.080e-4` | `17.97x` | `-0.10477` | `2.69322` | `1.04e-5` (`1.8e-15`) | `1.03e-1` | `4.9e-4` | `skipped` |
| 3 | 200 | `1e-2` | `converged` | `2.268e-4` | `8.56x` | `1.29266` | `2.56188` | `9.21e-3` (`1.4e-15`) | `2.11e-2` | `2.6e-13` | `2.8e-8` |
| 3 | 200 | `1e-1` | `converged` | `2.492e-4` | `7.79x` | `1.07870` | `2.63678` | `9.92e-2` (`1.2e-15`) | `2.52e-3` | `2.2e-13` | `2.7e-8` |
| 3 | 200 | `1e+0` | `converged` | `2.521e-4` | `7.70x` | `1.05115` | `2.64678` | `9.99e-1` (`1.2e-15`) | `2.58e-4` | `2.5e-13` | `3.4e-8` |
| 3 | 200 | `1e+1` | `converged` | `2.524e-4` | `7.69x` | `1.04831` | `2.64781` | `2.64e+0` (`2.3e-15`) | `2.59e-5` | `3.0e-13` | `2.2e-8` |

### A(iv). Method 2 Independent Verification: Spectral Subspace-Projected Schur on Unfixed `H_zz^(0)`

Subtracting `mu_gf P_tau` from the converged `mu_gf = 1e-1` Hessian at the gauge-fixed equilibrium `z*(1e-1)` (`max |tau| = 2.48e-3`) recovers the pure unfixed `H_zz^(0)`, whose exact Householder-QL spectrum reveals the entire `160`-mode tangential cluster separated from the `40` radial modes (`>= 2.68`):

| `m` | DOF | Cutoff | Projected Modes | `deflRes` | Unfixed `min |lam|` | `|lam_g|` (relDiff vs `1e-1`) | `conf` (relDiff vs `1e-1`) | `min |TT|` (relDiff vs `1e-1`) |
| ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| 2 | 40 | `1e-3` | `4` | `1.5e-15` | `3.03e-4` | `1.670e-4` (`68.56%`) | `2.98984` (`4.85%`) | `2.32846` (`1.23%`) |
| 3 | 200 | `1e-3` | `90` | `5.4e-15` | `5.63e-6` | `2.579e-4` (`4.58%`) | `0.90050` (`16.48%`) | `2.67716` (`1.60%`) |
| 3 | 200 | `1e-2` | `160` | `5.4e-15` | `5.63e-6` | `2.715e-4` (`0.47%`) | `1.08382` (`0.52%`) | `2.63372` (`0.05%`) |

Across the intermediate plateau `mu_gf in [1e-2, 1e-1]` at `m = 3`:
- `S^4(K)`: `min |TT|` spread is `2.98%`, `|lam_g|` spread is `7.33%`, and `conf` spread is `16.80%`.
- `weyl = 0.02`: `min |TT|` spread is `2.88%` and `conf` spread is `18.05%`.
- The `~17%` conformal drift between `mu_gf = 1e-2` and `mu_gf = 1e-1` is physically real: `70` of the `160` tangential modes sit in `[1e-3, 1e-2]` and retain mild conformal volume coupling until `mu_gf` clears `1e-2`.

---

## Part B: Extended Dynamically Coupled 2-Star Patch (`k = 0` and `k != 0` Conformal Modes) and Local `R_star^2` Stabilization

Coarse 2-star complex invariants: `V = 14`, `S = 32`, `E = 58`, `nonManifoldTets(m = 1, 2, 3) = [0, 0, 0]`, `seamDofs(m = 1, 2, 3) = [4, 10, 20]`, `flatGaugeMaxEig = 1.00e-11`, `basisOrthoErr = 3.33e-16`. Exact symmetric `S^4(K)` on-shell action densities are `kappa_0(1) = 37.351376`, `kappa_0(2) = 34.475886`, and `kappa_0(3) = 33.737119`. Star 1 is embedded as a `B_4`-regular spherical 16-cell centered at the North Pole `(0, 0, 0, 0, R)` of `S^4(K)`, and Star 2 is its exact `O(5)` reflection across the great 3-sphere passing through the shared seam tetrahedron `[2, 3, 4, 5]`. All shared seam vertices (`4` at `m = 1`, `10` at `m = 2`, `20` at `m = 3`) are unfrozen as dynamical radial `S^4(K)` DOFs anchored by the fixed symmetric linear Neumann Brown-York seam Legendre term `-sum_s pi_s^(0) z_s` (identically zero second derivative), producing genuine bare cross-seam coupling `||H_12||_F > 1e-2` and bare `k = 0` versus `k != 0` splitting `> 1e-3` across all `m = 1, 2, 3`.

### B(i). Bare Regge 2-Star Refinement Progression on `S^4(K)` (`m = 1, 2, 3`)

| Action | `c_R` | `m` (`S`) | `||H_12||_F` | `|lam_g|` (Ratio vs Bare) | `k = 0` (`Delta`) | `k != 0` (`Delta`) | `min |TT|` | `(|g_z|, |g_c|)` | Grad FD | Schur FD |
| --- | ---: | --- | ---: | --- | --- | --- | ---: | --- | ---: | ---: |
| `bare` | `0.00` | `m = 1` (`32`) | `3.51e-1` | `1.972e-3` (`1.000x`) | `5.3299` (`0.0000`) | `6.0227` (`0.0000`) | `2.0049` | `(0.0e+0, 1.1e-14)` | `7.1e-9` | `3.2e-9` |
| `bare` | `0.00` | `m = 2` (`512`) | `5.30e-2` | `5.482e-4` (`1.000x`) | `3.0438` (`0.0000`) | `3.0754` (`0.0000`) | `2.3578` | `(9.6e-14, 2.2e-14)` | `2.0e-8` | `2.7e-8` |
| `bare` | `0.00` | `m = 3` (`2592`) | `2.24e-2` | `2.730e-4` (`1.000x`) | `1.0421` (`0.0000`) | `1.0491` (`0.0000`) | `2.6462` | `(4.1e-13, 7.4e-14)` | `6.4e-8` | `3.0e-8` |

### B(ii). Head-to-Head Counterterm Comparison on Constant-Curvature `S^4(K)` (`m = 1, 2, 3`)

| Action | `c_R` | `m` (`S`) | `||H_12||_F` | `|lam_g|` (Ratio vs Bare) | `k = 0` (`Delta`) | `k != 0` (`Delta`) | `min |TT|` | `(|g_z|, |g_c|)` | Grad FD | Schur FD |
| --- | ---: | --- | ---: | --- | --- | --- | ---: | --- | ---: | ---: |
| `bare` | `0.00` | `m = 1` (`32`) | `3.51e-1` | `1.972e-3` (`1.000x`) | `5.3299` (`0.0000`) | `6.0227` (`0.0000`) | `2.0049` | `(0.0e+0, 1.1e-14)` | `7.1e-9` | `3.2e-9` |
| `global_rank1_r2` | `0.05` | `m = 1` (`32`) | `2.07e+1` | `1.972e-3` (`1.000x`) | `47.4130` (`42.0830`) | `6.0227` (`0.0000`) | `2.0049` | `(0.0e+0, 1.1e-14)` | `7.1e-9` | `8.3e-9` |
| `global_rank1_r2` | `0.25` | `m = 1` (`32`) | `8.40e+1` | `1.972e-3` (`1.000x`) | `173.9809` (`168.6510`) | `6.0227` (`0.0000`) | `2.0049` | `(0.0e+0, 1.1e-14)` | `7.1e-9` | `2.2e-8` |
| `local_star_r2` | `0.05` | `m = 1` (`32`) | `3.31e-1` | `1.972e-3` (`1.000x`) | `47.4130` (`42.0830`) | `48.0644` (`42.0417`) | `2.0049` | `(9.1e-15, 7.1e-14)` | `7.1e-9` | `3.5e-8` |
| `local_star_r2` | `0.25` | `m = 1` (`32`) | `2.11e+1` | `1.972e-3` (`1.000x`) | `173.9809` (`168.6510`) | `216.2312` (`210.2085`) | `2.0049` | `(4.3e-14, 3.3e-13)` | `7.1e-9` | `7.4e-8` |
| `local_hinge_r2` | `0.05` | `m = 1` (`32`) | `2.47e+1` | `2.508e-2` (`12.715x`) | `28.8971` (`23.5672`) | `76.8722` (`70.8494`) | `17.2498` | `(0.0e+0, 1.1e-14)` | `7.1e-9` | `5.7e-9` |
| `local_hinge_r2` | `0.25` | `m = 1` (`32`) | `1.77e+2` | `1.175e-1` (`59.569x`) | `41.0957` (`35.7658`) | `360.2698` (`354.2471`) | `41.2893` | `(0.0e+0, 1.1e-14)` | `7.1e-9` | `5.3e-9` |
| `bare` | `0.00` | `m = 2` (`512`) | `5.30e-2` | `5.482e-4` (`1.000x`) | `3.0438` (`0.0000`) | `3.0754` (`0.0000`) | `2.3578` | `(9.6e-14, 2.2e-14)` | `2.0e-8` | `2.7e-8` |
| `global_rank1_r2` | `0.05` | `m = 2` (`512`) | `1.09e+0` | `5.482e-4` (`1.000x`) | `5.2465` (`2.2027`) | `3.0754` (`0.0000`) | `2.3578` | `(9.6e-14, 2.2e-14)` | `2.0e-8` | `1.5e-7` |
| `global_rank1_r2` | `0.25` | `m = 2` (`512`) | `1.31e+0` | `5.482e-4` (`1.000x`) | `5.6825` (`2.6387`) | `3.0754` (`-0.0000`) | `2.3578` | `(9.6e-14, 2.2e-14)` | `2.0e-8` | `3.9e-7` |
| `local_star_r2` | `0.05` | `m = 2` (`512`) | `7.88e-2` | `5.482e-4` (`1.000x`) | `5.2465` (`2.2027`) | `5.3675` (`2.2921`) | `2.3578` | `(2.0e-13, 1.8e-13)` | `2.0e-8` | `2.0e-7` |
| `local_star_r2` | `0.25` | `m = 2` (`512`) | `1.06e-1` | `5.482e-4` (`1.000x`) | `5.6825` (`2.6387`) | `5.8695` (`2.7940`) | `2.3578` | `(8.0e-13, 8.1e-13)` | `2.0e-8` | `4.8e-7` |
| `local_hinge_r2` | `0.05` | `m = 2` (`512`) | `1.33e+1` | `1.053e-1` (`192.156x`) | `231.7023` (`228.6585`) | `257.4341` (`254.3587`) | `66.1726` | `(9.6e-14, 2.2e-14)` | `2.0e-8` | `1.0e-7` |
| `local_hinge_r2` | `0.25` | `m = 2` (`512`) | `9.66e+1` | `5.048e-1` (`920.951x`) | `1086.8057` (`1083.7619`) | `1271.8579` (`1268.7825`) | `324.6440` | `(9.6e-14, 2.2e-14)` | `2.0e-8` | `1.2e-7` |
| `global_rank1_r2` | `0.25` | `m = 3` (`2592`) | `9.08e-1` | `2.730e-4` (`1.000x`) | `2.8593` (`1.8172`) | `1.0491` (`-0.0000`) | `2.6462` | `(4.1e-13, 7.4e-14)` | `6.4e-8` | `1.0e-6` |
| `local_star_r2` | `0.25` | `m = 3` (`2592`) | `3.06e-2` | `2.730e-4` (`1.000x`) | `2.8593` (`1.8172`) | `2.8173` (`1.7682`) | `2.6462` | `(6.0e-13, 8.2e-13)` | `7.1e-8` | `1.3e-6` |

### B(iii). Head-to-Head Counterterm Comparison on Inhomogeneous `weyl = 0.02` (`m = 1, 2`, Fixed Symmetric `S^4` `kappa_0`)

| Action | `c_R` | `m` (`S`) | `||H_12||_F` | `|lam_g|` (Ratio vs Bare) | `k = 0` (`Delta`) | `k != 0` (`Delta`) | `min |TT|` | `(|g_z|, |g_c|)` | Grad FD | Schur FD |
| --- | ---: | --- | ---: | --- | --- | --- | ---: | --- | ---: | ---: |
| `bare` | `0.00` | `m = 1` (`32`) | `3.51e-1` | `1.972e-3` (`1.000x`) | `5.3300` (`0.0000`) | `6.0228` (`0.0000`) | `2.0022` | `(4.0e-15, 1.1e-14)` | `3.6e-9` | `2.9e-9` |
| `global_rank1_r2` | `0.05` | `m = 1` (`32`) | `2.07e+1` | `1.973e-3` (`1.001x`) | `47.4125` (`42.0826`) | `6.0227` (`-0.0001`) | `2.0021` | `(3.3e-13, 3.7e-13)` | `7.1e-9` | `6.4e-9` |
| `global_rank1_r2` | `0.25` | `m = 1` (`32`) | `8.40e+1` | `1.974e-3` (`1.001x`) | `173.9755` (`168.6455`) | `6.0228` (`-0.0000`) | `2.0021` | `(5.0e-13, 5.7e-13)` | `8.9e-9` | `2.2e-8` |
| `local_star_r2` | `0.05` | `m = 1` (`32`) | `3.31e-1` | `1.975e-3` (`1.001x`) | `47.4125` (`42.0825`) | `48.0641` (`42.0413`) | `2.0020` | `(8.9e-15, 7.1e-14)` | `7.1e-9` | `2.1e-8` |
| `local_star_r2` | `0.25` | `m = 1` (`32`) | `2.11e+1` | `1.978e-3` (`1.003x`) | `173.9754` (`168.6455`) | `216.2292` (`210.2064`) | `2.0019` | `(7.5e-14, 3.7e-13)` | `8.9e-9` | `3.6e-8` |
| `local_hinge_r2` | `0.05` | `m = 1` (`32`) | `2.47e+1` | `2.508e-2` (`12.717x`) | `28.8977` (`23.5677`) | `76.8735` (`70.8508`) | `17.2324` | `(1.5e-13, 1.6e-13)` | `7.1e-9` | `3.6e-9` |
| `local_hinge_r2` | `0.25` | `m = 1` (`32`) | `1.77e+2` | `1.175e-1` (`59.575x`) | `41.0967` (`35.7668`) | `360.2746` (`354.2518`) | `41.2021` | `(6.4e-13, 8.8e-13)` | `8.9e-9` | `5.1e-9` |
| `bare` | `0.00` | `m = 2` (`512`) | `5.30e-2` | `5.491e-4` (`1.000x`) | `3.0438` (`0.0000`) | `3.0754` (`0.0000`) | `2.3571` | `(3.0e-13, 2.4e-13)` | `2.5e-8` | `2.9e-8` |
| `global_rank1_r2` | `0.05` | `m = 2` (`512`) | `1.09e+0` | `5.496e-4` (`1.001x`) | `5.2467` (`2.2030`) | `3.0754` (`-0.0000`) | `2.3570` | `(2.5e-13, 2.1e-13)` | `2.5e-8` | `1.4e-7` |
| `global_rank1_r2` | `0.25` | `m = 2` (`512`) | `1.31e+0` | `5.497e-4` (`1.001x`) | `5.6828` (`2.6390`) | `3.0754` (`-0.0000`) | `2.3570` | `(4.0e-13, 4.4e-13)` | `2.1e-8` | `2.3e-7` |
| `local_star_r2` | `0.05` | `m = 2` (`512`) | `7.87e-2` | `5.505e-4` (`1.003x`) | `5.2467` (`2.2029`) | `5.3677` (`2.2922`) | `2.3570` | `(4.6e-13, 4.2e-13)` | `2.8e-8` | `1.9e-7` |
| `local_star_r2` | `0.25` | `m = 2` (`512`) | `1.06e-1` | `5.508e-4` (`1.003x`) | `5.6828` (`2.6390`) | `5.8697` (`2.7943`) | `2.3569` | `(6.9e-13, 6.8e-13)` | `2.7e-8` | `5.2e-7` |
| `local_hinge_r2` | `0.05` | `m = 2` (`512`) | `1.33e+1` | `1.053e-1` (`191.873x`) | `231.6937` (`228.6499`) | `257.4338` (`254.3584`) | `66.1799` | `(5.4e-12, 2.1e-12)` | `2.0e-8` | `1.2e-7` |
| `local_hinge_r2` | `0.25` | `m = 2` (`512`) | `9.66e+1` | `5.049e-1` (`919.566x`) | `1086.7515` (`1083.7078`) | `1271.8541` (`1268.7787`) | `324.6844` | `(6.0e-11, 8.5e-12)` | `2.8e-8` | `1.2e-7` |

Summary on `S^4(K)`: bare `min ||H_12||_F = 2.240e-2`, bare `min |k0 - k!=0| = 7.050e-3`, `global_rank1_r2` leaves `k != 0` strictly unlifted (`max |Delta conf_{k!=0}| = 5.11e-15`), whereas `local_star_r2` lifts `k != 0` by at least `+1.7682` across `m = 1, 2, 3` while keeping `|lam_g|` at `1.000x` of bare on `S^4(K)` and `<= 1.003x` on `weyl = 0.02` (versus `12.715x` to `920.951x` for `local_hinge_r2`, a `12.7x` to `920.9x` matched advantage).

---

## Part C: Coupled 3-Vertex (`12 x 12` `Delta_FP`) Curved `S^4` Harmonic Faddeev-Popov Gribov Cascade (`kappa_4 = 0`)

Complex invariants: `V = 11`, `S = 32`, `E = 46`, `E_int = 22` (including interior chain links `(0, 1)` and `(1, 2)`), `0` non-manifold tetrahedra, `w_chain = 0.16`, strictly zero external quartic `kappa_4 = 0`. Note on gauge-functional anchoring: `gauge1Params` anchors all 3 interior vertices (`0, 1, 2`) symmetrically to all 8 boundary vertices (`3..10`) on `S^4(K)` (including the 4 non-simplicial interior-boundary pairs `(0, 10)`, `(1, 9)`, `(1, 10)`, and `(2, 9)` outside the `E_int = 22` simplicial interior edges) to keep the reference harmonic gauge functional exactly `Z_3`-uniform along the 3-vertex chain.

### C(i). Differential Checks, Sylvester Inertia, and Sequential Gribov Horizons

- Analytical `12 x 12` Hessian vs central FD error: `3.46e-10`.
- Exact 12D-to-3D Schur Jacobian reduction error: `5.77e-12`.
- Dual Bunch-Kaufman `LDL^T` vs Jacobi max determinant error: `5.67e-16` (`Sylvester exact = true`, `0` skipped pivots).
- Bisected on-slice sequential Gribov horizons along `(0, 0, 0)` (`||chi|| = 0.0e+0`):
  - `s_{G,1} = 0.3003703155` (`eigRes = 3.6e-14`)
  - `s_{G,2} = 0.3102453655` (`eigRes = 8.0e-14`)
  - `s_{G,3} = 0.3304207896` (`eigRes = 7.2e-14`)

**Continuous central equilibrium branch `12 x 12` curvature sweep:**

| `s` | `<eps>` (rad) | `||chi||` | `lam_0, lam_1, lam_2` | `minPerp` | `det(Delta_FP)` | Positive (Jacobi / LDL) |
| ---: | ---: | ---: | --- | ---: | ---: | :---: |
| `0.000` | `-0.000` | `0.0e+0` | `(6.80e+0, 6.80e+0, 6.80e+0)` | `6.800` | `1.41e+10` | `12 / 12` |
| `0.100` | `0.284` | `0.0e+0` | `(3.93e+0, 4.09e+0, 4.41e+0)` | `4.868` | `1.63e+8` | `12 / 12` |
| `0.200` | `0.439` | `0.0e+0` | `(1.78e+0, 1.94e+0, 2.26e+0)` | `3.416` | `8.83e+5` | `12 / 12` |
| `0.280` | `0.522` | `0.0e+0` | `(3.38e-1, 4.98e-1, 8.18e-1)` | `2.446` | `9.74e+2` | `12 / 12` |
| `0.305` | `0.543` | `0.0e+0` | `(-7.53e-2, 8.47e-2, 4.05e-1)` | `2.168` | `-6.83e+0` | `11 / 11` |
| `0.320` | `0.555` | `0.0e+0` | `(-3.16e-1, -1.56e-1, 1.64e-1)` | `2.006` | `1.14e+1` | `10 / 10` |
| `0.340` | `0.570` | `0.0e+0` | `(-6.29e-1, -4.69e-1, -1.49e-1)` | `1.795` | `-2.54e+1` | `9 / 9` |
| `0.365` | `0.587` | `0.0e+0` | `(-1.01e+0, -8.49e-1, -5.29e-1)` | `1.539` | `-7.77e+1` | `9 / 9` |

### C(ii). Inside-Gribov 3D Gauge-Invariance Audit (`s in [0.10, 0.20]`, Exact `SO(5)` 11-Vertex Transport)

- Max `SO(5)` geodesic edge-length isometry error: `5.33e-15`.
- Gauge-slice separation in `[0.161, 0.169]`, determinant ratio in `[4.48e-2, 2.09e+0]`.
- Relative error **WITH `|det Delta_FP|`**: `<V_4> = 8.19e-10`, `<A_h> = 2.68e-10`, `<l_links^2> = 2.41e-8` (dual GL panel error `8.23e-9`).
- **Paired negative control (NO-DET)**: `<V_4> = 8.12%`, `<A_h> = 3.13%`, `<l_links^2> = 42.00%`.

### C(iii). Unfiltered Northern-Hemisphere 3D Gribov Copy Cascades (`filteredOut = 0`)

| Regime | `s` | Box (`R_eq`) | Copies | Morse `[0, 1, 2, 3]` | `W_signed` | `max |xi| / R_eq` | `minPerp` | Max Res | Raw 3D GL `(W_signed, W_unsigned)` | Raw 3D Simpson (`dualDiff`) |
| --- | ---: | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| `post_first_horizon_3copy` | `0.309` | `0.95` (`1.799`) | `3` | `[2, 1, 0, 0]` | `+1` | `0.232` | `1.921` | `1.9e-16` | `(0.99677, 2.94509)` | `(1.00331, 2.95165)` (`6.56e-3`) |
| `post_second_horizon_intermediate` | `0.322` | `1.10` (`1.762`) | `5` | `[2, 2, 1, 0]` | `+1` | `0.362` | `1.575` | `2.2e-14` | `(0.95557, 5.06260)` | `n/a` |
| `post_third_horizon_27copy` | `0.400` | `1.35` (`1.581`) | `27` | `[8, 12, 6, 1]` | `+1` | `0.723` | `0.520` | `9.6e-16` | `(0.99872, 26.93022)` | `n/a` |

### C(iv). Across-`s_{G,1}` Matched 6-Node 3D Audit (`s in [0.291, 0.309]`)

- **Signed `det(Delta_FP)` positive control:** `<V_4> = 0.017%`, `<A_h> = 0.008%`, `<l_links^2> = 0.009%`.
- **Unsigned `|det Delta_FP|` negative control:** `<V_4> = 11.33%`, `<A_h> = 5.72%`, `<l_links^2> = 6.10%`.
- **Naive single-branch negative control:** `<V_4> = 716.07%`, `<A_h> = 348.67%`, `<l_links^2> = 373.46%`.

---

## Open Boundaries (What This Study Does Not Prove)

1. **Continuum non-perturbative measure.** This study does not prove a continuum (`a -> 0`) non-perturbative 4D diffeomorphism-invariant quantum gravity path-integral measure across arbitrary fluctuating topologies.
2. **Part A tangential-conformal drift and Weyl gauge-fixing threshold.** Explicit quadratic tangential gauge fixing `S_gf = +(mu_gf / 2) sum_z ||tau_z||^2` is a lattice coordinate regulator whose `mu_gf -> infinity` limit freezes tangential relaxation back to `radial_only_1N` while `mu_gf -> 0` re-exposes internal diffeomorphism near-zero modes. On inhomogeneous `weyl = 0.02`, an unfixed tangential mode is slightly negative (`~ -1e-3`), requiring `mu_gf >= 1e-2` to clear the zero-crossing, and across the intermediate plateau `[1e-2, 1e-1]` the conformal eigenvalue retains a `16.80%` (`S^4(K)`) and `18.05%` (`weyl = 0.02`) drift from the `70` tangential modes in `[1e-3, 1e-2]`.
3. **Part B 2-star scope and `N`-star continuum boundary.** Local star-averaged Hartle-Sorkin `R_star^2` lifts both `k = 0` and `k != 0` conformal modes on the genuinely coupled `O(5)`-reflected 2-star patch (`||H_12||_F >= 2.24e-2`, `split >= 7.05e-3`, `seamDofs = [4, 10, 20]`) while preserving `|lambda_g|` at `1.000x` (`S^4(K)`) and `<= 1.003x` (`weyl = 0.02`) and beating anisotropic hinge-`R_h^2` gauge breakdown by `12.7x` to `920.9x`. Extending this construction to an arbitrary `N`-star periodic manifold without an external Neumann seam momentum and proving `m -> infinity` convergence of finite-Weyl discretization residuals remain open.
4. **Part C macroscopic `N -> infinity` and compact-orbit Neuberger boundaries.** Verifying exact zero-quartic 3-vertex (`12 x 12`) Gribov cascades up to `27` copies (`W_signed = +1`) on the non-compact northern hemisphere does not prove a macroscopic `N -> infinity` thermodynamic limit or overcome the Neuberger `0/0` topological obstruction on closed compact gauge orbits without restriction to fundamental modular domains.
