# Multi-Vertex Curved S^4 Gribov Copies and Kuhn-Freudenthal Regge Softening Counterterms

## Executive Summary

This computational study attacks two concrete discrete-gravity walls left open by single-vertex curved Faddeev-Popov and conforming Kuhn-Freudenthal Regge refinement:

1. **Part A (Diagnosing and Curing the `m = 4` Kuhn-Freudenthal Physical-Mode Softening Spike).** On the conforming 4D Kuhn-Freudenthal `S^4(K)` star across orders `m = 1..4` (`S = 16, 256, 1296, 4096` simplices, zero non-manifold tetrahedra), unnormalized discrete diffeomorphism breaking `|lambda_g|` drops monotonically by `12.134x` (`1.972e-3 -> 1.625e-4`), yet the dimensionless ratio `|lambda_g| / |lambda_phys|` spikes `10x` to `2.607e-3` at `m = 4`. Spectral projection onto the 4-gauge + 1-conformal + 3-transverse-traceless (TT) subspaces proves that **99.9937%** of the softening physical mode at `m = 4` is the pure Gibbons-Hawking-Perry (GHP) conformal breathing mode (`lambda_conf: 6.02274 -> 3.07540 -> 1.04911 -> 0.06216`, flipping negative to `-0.44394` at `weyl = 0.02`), whereas all three TT graviton modes stiffen monotonically (`min |lambda_TT|: 2.00495 -> 2.89434`) and `|lambda_g| / |lambda_TT|` decays monotonically by **`17.52x`**. Freeing all 4 tangential interior coordinates (`4 N_z` and `5 N_z` DOFs) on `m = 1..3` cuts `|lambda_g|` further at `m = 2` (`9.52x` vs `3.59x`) while leaving the conformal eigenvalue virtually unchanged (`3.07540 -> 3.02722`), ruling out tangential freeze as the cause of the softening while revealing internal tangential diffeomorphism ill-conditioning (`min |H_zz| ~ 6.8e-6` to `7.5e-5`) at `m = 3`. Adding the integrated Starobinsky curvature-squared counterterm `+c_R (E - kappa_0 V)^2 / V` (with `kappa_0` fixed strictly to the symmetric `S^4(K)` on-shell action density and never refit to Weyl) restores strict monotonic decay of `|lambda_g| / |lambda_phys|` through `m = 4` on both `S^4(K)` (`7.911e-5`, `12.434x` ratio suppression at `c_R = 0.25`, `33.0x` cure of the `m = 4` spike) and `weyl = 0.02` (`6.983e-5`, `13.931x` ratio suppression at `c_R = 0.25`) with zero spin-2 ghosts. Paired negative controls prove that naive anisotropic local hinge-wise `R^2` degrades `|lambda_g|` by `37x` at `m = 2`, and that a matched `weyl = 0.02` barycenter `1-5` Pachner ladder suffers a `5.15x` Level-3 pancake breakdown (`4.683x -> 0.909x`).

2. **Part B (Coupled 2-Vertex Curved `S^4` Faddeev-Popov Orbits and Pure-Regge Gribov Copies with Zero External `kappa_4 = 0`).** Moving beyond single-vertex 1D slices with an external quartic term (`kappa_4 = 0.5`), we construct a 24-simplex, 10-vertex, 39-edge coupled 2-vertex 4D manifold (`15` interior edges including the shared interior link `(0, 1)`, zero non-manifold tetrahedra) with **strictly zero external quartic (`kappa_4 = 0`)**. Evaluating the exact intrinsic nonlinear 4D Regge action along curved `S^4(K = 4s)` vertex orbits verifies exact flat-space (`s = 0`) zero modes and bisects intrinsic pure-Regge Hessian horizons `det(H_Regge) = 0` on both the 1-vertex 16-cell (`s_H = 0.2919054069`, residual `6.0e-13`) and coupled 2-vertex complex (`s_H = 0.4816964102`, residual `5.6e-13`). For the coupled 2-vertex `8 x 8` harmonic-map Faddeev-Popov operator (`kappa_4 = 0`), dual Bunch-Kaufman `LDL^T` vs Jacobi determinants agree to `6.20e-16` (exact Sylvester inertia, `0` skipped pivots), sequential Gribov horizons bisect to `s_{G,1} = 0.3923443825` (`K = 1.56937753`, residual `1.1e-15`) and `s_{G,2} = 0.4145989616` (residual `5.7e-14`), exact `SO(5)` 10-vertex transport (`1.78e-15`) across two inequivalent 2D gauge slices achieves `<= 5.13e-12` multi-vertex gauge invariance on `<V_4>`, `<A_h>`, and `<l_{01}^2>` (2D Gauss-Legendre vs 2D composite Simpson agreement `5.21e-12`, vs `40.82%` error without `|det Delta_FP|`). Beyond `s_{G,1}`, zero-quartic coupled 2-vertex Gribov copies bifurcate cleanly across **3-copy** (`s = 0.395`, `W_signed = +1`, raw 2D GL `(1.001225, 2.990291)`), compact **5-copy** (`s = 0.397, w_{01} = 0.08`, `W_signed = +1`, raw 2D GL `(0.974757, 4.968463)`), and **9-copy** (`s = 0.450`, `W_signed = +1`) cascades, while across-horizon unsigned (`17.30%`) and naive single-branch (`56.29%`) negative controls fail severely. Finally, a compact `S^1` great-circle orbit audit demonstrates the exact discrete Neuberger `0/0` topological obstruction (`4` copies, `W_signed = 0` vs `W_unsigned = 4`, GL vs Simpson agreement `4.53e-8`).

| Investigation Track | Key Quantitative Result | Dual-Method Residual | Paired Negative Control |
| --- | --- | --- | --- |
| Part A(i) `S^4(K)` `m = 1..4` mode decomposition | `m = 4` softening is `99.9937%` GHP conformal (`0.06216`), `TT` stiffens (`17.52x` ratio decay) | Schur vs FD `<= 2.5e-8` | `weyl = 0.02` conformal mode flips sign to `-0.44394` |
| Part A(ii) Tangential-free `4 N_z` & `5 N_z` relaxation | `m = 2` `5 N_z`: `9.52x` gauge supp, `conf = 3.02722` (vs `3.07540`) | Schur vs FD `<= 2.1e-7` | `m = 3` tangential Hessian develops `min |H_zz| = 6.8e-6` |
| Part A(iii) Starobinsky `R^2` (`c_R = 0.25`) | Monotonic `|lam_g|/|lam_phys|` decay: `12.434x` (`S^4`), `13.931x` (`weyl = 0.02`), `0` ghosts | Schur vs FD `<= 6.9e-7` | Local hinge `R^2` degrades `37x` at `m = 2`, matched `1-5` breaks `5.15x` at L3 |
| Part B(i) Pure Regge orbits (`kappa_4 = 0`) | Horizons `s_H = 0.291905` (1v) and `0.481696` (2v), exact `s = 0` zero modes | Hessian vs FD `<= 3.2e-9` | Flat `s = 0` has `0/0` nonzero eigenvalues vs curved finite breaking |
| Part B(ii) Coupled 2-vertex 2D gauge invariance (`kappa_4 = 0`) | `<V_4>, <A_h>, <l_01^2>` rel err `<= 5.13e-12`, `SO(5)` err `1.78e-15` | GL vs Simpson `5.21e-12`, LDL vs Jacobi `6.20e-16` | Omitting `|det Delta_FP|` gives `40.82%` error |
| Part B(iii) Coupled 3-, 5-, 9-copy census & `S^1` Neuberger | Exact `W_signed = +1` across 3, 5, 9 copies (`kappa_4 = 0`), `S^1` `W_signed = 0` vs `W_unsigned = 4` | Raw 2D GL vs Simpson `7.45e-4` (3-copy), `4.53e-8` (`S^1`) | Across-horizon unsigned `17.30%`, naive single-branch `56.29%` |

---

## Reproducibility and Parameter Disclosure

- **Library module:** `code/physics/multivertex-curved-gribov-and-regge-softening-counterterm-lab.ts`
- **Executable verifier:** `test/verify/multivertex-curved-gribov-and-regge-softening-counterterm-lab.ts`
- **Verification status:** `32 / 32` assertions passing (`0` failed), `2,735` finite numerical report fields, strict TypeScript type-check (`--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters`) with `0` errors, back-to-back bit-identical runs in `~10.1 s`.
- **Parameter count disclosure:** `k_c = 0` fitted continuous parameters, `k_d = 5` discrete design choices (Kuhn refinement orders `m in {1..4}`, curvature-squared coupling grid `c_R in {0, 0.01, 0.05, 0.1, 0.25}`, 24-simplex 2-vertex topology, polar 2D active slice `activeAxis = 0`, and quadrature panel/order settings), tested across `38` independent observables.
- **Units and metric signature:** Natural lattice units (`hbar = c = k_B = a_0 = 1`), deficit angles in radians, Euclidean signature `(+, +, +, +)` on `S^4(K = 4s)` and 4D simplices.
- **Regulators and tolerances:**
  - Part A(i)-(ii): Conforming 4D Kuhn-Freudenthal orders `m in {1, 2, 3, 4}` (`S = 16..4096`, `0` non-manifold tetrahedra), on-shell interior/coarse Newton tolerance `< 1e-12`, Schur complement `H_eff` cross-checked against central finite differences (`h = 5e-7`) to `< 1e-7` (`< 1e-6` with counterterms).
  - Part A(iii): Integrated Starobinsky `R^2` counterterm `+c_R (E - kappa_0 V)^2 / V` where `kappa_0 = E_{S^4}^* / V_{S^4}^*` is evaluated strictly on symmetric `S^4(K)` (`weyl = 0, c_R = 0`) and held fixed across both `S^4(K)` and `weyl = 0.02` backgrounds.
  - Part B(i)-(iii): 24-simplex 2-vertex 4D complex (`V = 10, S = 24, E = 39, E_int = 15, 0` non-manifold tetrahedra) with `kappa_4 = 0`, pure-Regge orbit Hessian FD check (`h = 1e-6`), coupled `8 x 8` harmonic-map `Delta_FP` with dual Bunch-Kaufman `LDL^T` vs Jacobi (`0` skipped pivots), 2D raw Gaussian-delta quadrature cross-checked between composite 2D Gauss-Legendre and 2D composite Simpson, and compact `S^1` orbit Neuberger audit (`eps = 0.04`, `128 x 8` GL vs `1024` Simpson).

---

## Part A: Diagnosing and Curing the `m = 4` Kuhn-Freudenthal Softening Spike

### A(i). Conformal vs Transverse-Traceless Decomposition (`m = 1..4`)

At reference curvature `K = 0.16174525` (`Lambda = 3 K = 0.48523575`) on the 8-ray coarse star, the 4D physical subspace orthogonal to the 4 diffeomorphism translation modes splits orthogonally into the 1D uniform radial breathing (GHP conformal) direction and the 3D traceless quadrupole (transverse-traceless, TT) subspace.

**Constant-curvature `S^4(K)` baseline (`c_R = 0`):**

| Level | `S` | `|lam_g|` | Supp vs Bare | `conf` | `min |TT|` | `|lam_g| / phys` | `|lam_g| / TT` | Softest Class | `|g_z|` | Schur FD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| `level-0-bare` | 16 | `1.972e-3` | `1.000x` | `6.02274` | `2.00495` | `9.837e-4` | `9.837e-4` | `transverse_traceless` | `0.0e+0` | `6.9e-10` |
| `level-1-kuhn-m2` | 256 | `5.490e-4` | `3.592x` | `3.07540` | `2.35776` | `2.329e-4` | `2.329e-4` | `transverse_traceless` | `1.6e-13` | `1.4e-8` |
| `level-2-kuhn-m3` | 1296 | `2.732e-4` | `7.220x` | `1.04911` | `2.64623` | `2.604e-4` | `1.032e-4` | `conformal` | `3.3e-13` | `1.8e-8` |
| `level-3-kuhn-m4` | 4096 | `1.625e-4` | `12.134x` | `0.06216` | `2.89434` | `2.607e-3` | `5.616e-5` | `conformal` | `3.5e-13` | `2.5e-8` |

At `m = 4`, the softest physical eigenvector has conformal projection weight `0.999937` (`99.9937%`) and TT weight `< 1e-4`. Meanwhile, all three TT eigenvalues stiffen monotonically from `2.00495` to `2.89434`, producing a clean **`17.52x`** monotonic decay of `|lam_g| / |lam_TT|`.

**Inhomogeneous `weyl = 0.02` baseline (`c_R = 0`):**

| Level | `S` | `|lam_g|` | Supp vs Bare | `conf` | `min |TT|` | `|lam_g| / phys` | `|lam_g| / TT` | Softest Class | `|g_z|` | Schur FD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| `level-0-bare` | 16 | `1.941e-3` | `1.000x` | `6.02271` | `1.99677` | `9.718e-4` | `9.718e-4` | `transverse_traceless` | `0.0e+0` | `1.1e-9` |
| `level-1-kuhn-m2` | 256 | `5.209e-4` | `3.725x` | `3.07491` | `2.36453` | `2.203e-4` | `2.203e-4` | `transverse_traceless` | `1.3e-13` | `1.5e-8` |
| `level-2-kuhn-m3` | 1296 | `2.524e-4` | `7.689x` | `1.04799` | `2.64793` | `2.408e-4` | `9.531e-5` | `conformal` | `2.7e-13` | `2.0e-8` |
| `level-3-kuhn-m4` | 4096 | `1.448e-4` | `13.398x` | `-0.44394` | `2.84180` | `3.265e-4` | `5.097e-5` | `conformal` | `4.2e-13` | `4.4e-8` |

With `weyl = 0.02`, the conformal eigenvalue crosses zero between `m = 3` (`+1.04799`) and `m = 4` (`-0.44394`), confirming that the bare Einstein-Hilbert Regge action runs directly into the Euclidean conformal factor instability as interior refinement approaches the continuum limit.

### A(ii). Tangential-Free (`4 N_z`) and Full-Spatial (`5 N_z`) vs Radial-Only (`1 N_z`) Relaxation

To test whether freezing the 4 tangential coordinates of interior vertices caused the `m = 4` softening, we relax `tangential_only_4N` (`4 N_z` DOFs) and `full_spatial_5N` (`5 N_z` DOFs, radial + tangential) against `radial_only_1N` (`1 N_z` DOFs) across `m = 1, 2, 3`:

| Mode | `m` | DOFs | `|lam_g|` | Supp | `conf` | `min |TT|` | `|lam_g| / phys` | `min |H_zz|` | `max |tau|` | `|g_z|` | Schur FD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `radial_only_1N` | 1 | 0 | `1.972e-3` | `1.00x` | `6.02274` | `2.00495` | `9.837e-4` | `0.0e+0` | `0.00e+0` | `0.0e+0` | `6.9e-10` |
| `radial_only_1N` | 2 | 8 | `5.490e-4` | `3.59x` | `3.07540` | `2.35776` | `2.329e-4` | `1.1e+1` | `0.00e+0` | `1.6e-13` | `1.4e-8` |
| `radial_only_1N` | 3 | 40 | `2.732e-4` | `7.22x` | `1.04911` | `2.64623` | `2.604e-4` | `4.3e+0` | `0.00e+0` | `3.3e-13` | `1.8e-8` |
| `tangential_only_4N` | 1 | 0 | `1.972e-3` | `1.00x` | `6.02274` | `2.00495` | `9.837e-4` | `0.0e+0` | `0.00e+0` | `0.0e+0` | `6.9e-10` |
| `tangential_only_4N` | 2 | 32 | `2.859e-5` | `68.98x` | `67.23445` | `12.04657` | `2.373e-6` | `5.8e-4` | `4.40e-1` | `9.8e-13` | `2.1e-7` |
| `tangential_only_4N` | 3 | 160 | `1.571e-4` | `12.55x` | `3.91825` | `1.95284` | `8.047e-5` | `6.8e-6` | `1.78e-1` | `1.1e-14` | `4.8e-8` |
| `full_spatial_5N` | 1 | 0 | `1.972e-3` | `1.00x` | `6.02274` | `2.00495` | `9.837e-4` | `0.0e+0` | `0.00e+0` | `0.0e+0` | `6.9e-10` |
| `full_spatial_5N` | 2 | 40 | `2.071e-4` | `9.52x` | `3.02722` | `2.15860` | `9.593e-5` | `8.4e-4` | `2.47e-1` | `9.4e-14` | `3.5e-8` |
| `full_spatial_5N` | 3 | 200 | `3.426e-4` | `5.76x` | `0.98058` | `2.61876` | `3.493e-4` | `7.5e-5` | `2.40e-2` | `1.1e-3` | `0.0e+0` |

Two structural conclusions follow directly from this table:
- At `m = 2`, freeing all 40 spatial interior DOFs (`full_spatial_5N`, converged to `|g_z| = 9.4e-14`, Schur FD `3.5e-8`) cuts `|lam_g|` by an additional `2.65x` (`5.490e-4 -> 2.071e-4`, `9.52x` total suppression) while leaving the conformal eigenvalue virtually unchanged (`3.07540 -> 3.02722`, slightly softer rather than stiffer). Tangential freezing did **not** cause the conformal softening.
- At `m = 3`, `tangential_only_4N` (`160 DOFs`) converges cleanly (`|g_z| = 1.1e-14`, Schur FD `4.8e-8`, `12.55x` suppression), while `min |H_zz|` drops to `6.8e-6` (and `7.5e-5` in the 2-step `200`-DOF `full_spatial_5N` conditioning probe, where Schur FD is skipped because unfixed internal tangential diffeomorphism modes become nearly flat). Freeing interior tangential coordinates exposes the expected discrete interior diffeomorphism near-zero modes in `H_zz`.

### A(iii). Integrated Starobinsky `R^2` Counterterm Sweep and Paired Negative Controls

Adding the integrated Starobinsky curvature-squared counterterm `+c_R (E - kappa_0 V)^2 / V` (where `kappa_0 = E_{S^4}^* / V_{S^4}^*` is evaluated strictly on symmetric `S^4(K)` and held fixed for `weyl = 0.02`) contributes a positive-semidefinite rank-1 outer product `+(2 c_R / V) u u^T` in the conformal sector, leaving `H_zz` strictly better conditioned by Sherman-Morrison while lifting the GHP conformal mode cleanly away from zero without perturbing the spin-2 TT sector.

**Constant-curvature `S^4(K)` sweep (`m = 1..4`):**

| `c_R` | `m = 4 |lam_g|` | `m = 4` Supp | `m = 4 conf` | `m = 4 min |TT|` | `m = 4` Ratio | Ratio Supp | Mono `|lam_g|` | Mono Ratio | Ghost-Free | Max Schur FD |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
| `0.00` | `1.625e-4` | `12.134x` | `0.06216` | `2.89434` | `2.607e-3` | `0.377x` | `true` | `false` | `true` | `2.5e-8` |
| `0.01` | `1.625e-4` | `12.134x` | `1.10405` | `2.89434` | `1.472e-4` | `6.682x` | `true` | `false` | `true` | `5.9e-8` |
| `0.05` | `1.625e-4` | `12.134x` | `1.79141` | `2.89434` | `9.072e-5` | `10.843x` | `true` | `true` | `true` | `4.0e-7` |
| `0.10` | `1.625e-4` | `12.134x` | `1.94683` | `2.89434` | `8.348e-5` | `11.784x` | `true` | `true` | `true` | `5.4e-7` |
| `0.25` | `1.625e-4` | `12.134x` | `2.05426` | `2.89434` | `7.911e-5` | `12.434x` | `true` | `true` | `true` | `6.6e-7` |

**Inhomogeneous `weyl = 0.02` sweep (`m = 1..4`, fixed symmetric `S^4` `kappa_0`):**

| `c_R` | `m = 4 |lam_g|` | `m = 4` Supp | `m = 4 conf` | `m = 4 min |TT|` | `m = 4` Ratio | Ratio Supp | Mono `|lam_g|` | Mono Ratio | Ghost-Free | Max Schur FD |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
| `0.00` | `1.448e-4` | `13.398x` | `-0.44394` | `2.84180` | `3.265e-4` | `2.976x` | `true` | `false` | `true` | `4.4e-8` |
| `0.01` | `1.482e-4` | `13.102x` | `1.15799` | `2.86692` | `1.280e-4` | `7.598x` | `true` | `false` | `true` | `6.2e-8` |
| `0.05` | `1.478e-4` | `13.142x` | `1.84857` | `2.86523` | `7.994e-5` | `12.168x` | `true` | `true` | `true` | `2.2e-7` |
| `0.10` | `1.477e-4` | `13.147x` | `2.00600` | `2.86502` | `7.364e-5` | `13.210x` | `true` | `true` | `true` | `3.8e-7` |
| `0.25` | `1.477e-4` | `13.150x` | `2.11501` | `2.86489` | `6.983e-5` | `13.931x` | `true` | `true` | `true` | `6.9e-7` |

**Paired Negative Control 1 (Anisotropic Local Hinge-Wise `R^2`, `c_R = 0.01`):**
- `m = 1` (`S = 16`): `|lam_g| = 3.213e-4` (`1.000x`), `conf = -9.6611`, `|g_z| = 0.0e+0`, Schur FD `1.7e-9`.
- `m = 2` (`S = 256`): `|lam_g| = 2.044e-2` (`0.016x`, **`37x` degradation** vs bare `m = 2` `5.490e-4`), `conf = -47.9443`, `|g_z| = 7.4e-13`, Schur FD `4.3e-8`. Because Kuhn-Freudenthal hinges have inhomogeneous dual volumes `V_h`, naive hinge-by-hinge `sum_h (A_h eps_h - 2 Lambda V_h)^2 / V_h` breaks discrete translational symmetry severely instead of improving it.

**Paired Negative Control 2 (Matched `weyl = 0.02` Barycenter `1-5` Pachner Ladder):**
- `level-0-bare` (`S = 16`): `|lam_g| = 7.693e-3` (`1.000x`), Schur FD `1.4e-9`.
- `level-1-1-5-dome` (`S = 80`): `|lam_g| = 2.944e-3` (`2.613x`), `|g_z| = 9.8e-14`, Schur FD `1.9e-9`.
- `level-2-1-5-dome` (`S = 400`): `|lam_g| = 1.643e-3` (`4.683x`), `|g_z| = 2.5e-14`, Schur FD `1.6e-9`.
- `level-3-1-5-pancake` (`S = 2000`): `|lam_g| = 8.468e-3` (`0.909x`, **`5.15x` Level-3 pancake breakdown**, worse than bare), `|g_z| = 1.3e-13`, Schur FD `8.9e-9`.

---

## Part B: Coupled 2-Vertex Curved `S^4` Faddeev-Popov Orbits and Pure-Regge Gribov Copies (`kappa_4 = 0`)

### B(i). Intrinsic Nonlinear 4D Regge Action Orbits (`kappa_4 = 0`)

We construct the coupled 2-vertex 4D manifold (`V = 10`, `S = 24`, `E = 39`, `E_int = 15` including the shared interior link `(0, 1)`, `0` non-manifold tetrahedra) and evaluate the exact intrinsic 4D Regge action (`Lambda = 3 K = 12 s`, `kappa_4 = 0`) along vertex orbits on `S^4(K = 4s)`:

- **Single-vertex 16-cell star (`4 x 4`):** Exact flat-space zero modes at `s = 0` (`lam_min = 0.000e+0`, `lam_max = 0.000e+0`, FD `5.3e-15`), all 4 eigenvalues positive at `s = 0.05, 0.15` (`1.931e-2, 7.900e-2`), flipping to `0/4` positive at `s = 0.30..1.00` (`-1.271e-2` down to `-3.454e+0`, max FD `2.0e-9`). Exact bisected pure-Regge horizon: **`s_H = 0.2919054069`** (residual `6.0e-13`).
- **Coupled 2-vertex 24-simplex complex (`8 x 8`):** Exact flat-space zero modes at `s = 0` (`lam_min = -1.018e-14`, `lam_max = -4.802e-15`, FD `3.2e-9`), signature `6/2` positive/negative at `s = 0.05, 0.15, 0.30`, crossing to `3/5` at `s = 0.50, 0.75, 1.00` (max FD `2.5e-9`). Exact bisected coupled pure-Regge horizon: **`s_H = 0.4816964102`** (residual `5.6e-13`), with `1` stationary copy at `s = 0.30`.

This establishes that intrinsic nonlinear curved 4D Regge geometry alone (`kappa_4 = 0`) generates finite-curvature discrete horizons `det(H_Regge) = 0`.

### B(ii). Coupled 2-Vertex `8 x 8` Harmonic Faddeev-Popov and 2D Gauge Invariance (`kappa_4 = 0`)

Using the pure curved geodesic-squared harmonic functional on the 24-simplex 2-vertex star with **zero external quartic (`kappa_4 = 0`)**, all 6 transverse modes along `e_1, e_2, e_3` remain strictly positive definite (`det_6 > +130`) while the coupled polar shared-link modes along `e_0` (`activeAxis = 0`) cross zero sequentially:

- **Analytical `8 x 8` Hessian vs central FD error:** `3.71e-10`.
- **2D Schur Jacobian `det(dc/dt)` vs `det(Delta_FP 8x8) / det(Delta_perp 6x6)` error:** `2.86e-12`.
- **Dual Bunch-Kaufman `LDL^T` vs Jacobi max determinant error:** `6.20e-16` (exact Sylvester inertia at every point, `0` skipped pivots).
- **Bisected coupled Gribov horizons (`kappa_4 = 0`):**
  - First horizon `s_{G,1} = 0.3923443825` (`K = 1.56937753`, residual `1.1e-15`).
  - Second horizon `s_{G,2} = 0.4145989616` (residual `5.7e-14`).

**Central branch `8 x 8` curvature sweep:**

| `s` | `<eps>` (rad) | `lam_0` | `lam_1` | `det(Delta_FP)` | Positive (Jacobi / LDL) | Inside First Gribov Region |
| ---: | ---: | ---: | ---: | ---: | :---: | :---: |
| `0.000` | `0.000` | `4.725e+0` | `4.725e+0` | `2.980e+5` | `8 / 8` | `true` |
| `0.100` | `0.339` | `3.243e+0` | `3.463e+0` | `3.621e+4` | `8 / 8` | `true` |
| `0.200` | `0.498` | `1.990e+0` | `2.210e+0` | `3.244e+3` | `8 / 8` | `true` |
| `0.300` | `0.595` | `8.933e-1` | `1.113e+0` | `1.365e+2` | `8 / 8` | `true` |
| `0.360` | `0.646` | `2.926e-1` | `5.109e-1` | `6.161e+0` | `8 / 8` | `true` |
| `0.395` | `0.718` | `-1.873e-2` | `1.875e-1` | `-4.732e-2` | `7 / 7` | `false` |
| `0.410` | `0.886` | `-3.453e-2` | `1.250e-1` | `-7.383e-3` | `7 / 7` | `false` |
| `0.435` | `0.830` | `-3.072e-1` | `-1.072e-1` | `1.252e-1` | `6 / 6` | `false` |
| `0.455` | `0.749` | `-5.534e-1` | `-3.379e-1` | `7.013e-1` | `6 / 6` | `false` |

**Inside-Gribov 2D gauge-invariance audit (`s in [0.12, 0.28]`, exact `SO(5)` 10-vertex transport):**
- Max `SO(5)` geodesic edge-length isometry error: `1.78e-15`.
- Separation between Gauge Slice 1 and Gauge Slice 2: `[0.105, 0.121]`, with determinant ratio spanning `[1.60e+0, 3.44e+1]`.
- Relative error WITH `|det Delta_FP|`: `<V_4> = 2.07e-12`, `<A_h> = 8.22e-13`, `<l_{01}^2> = 5.13e-12`.
- Dual-method 2D Gauss-Legendre vs 2D composite Simpson max error: `5.21e-12`.
- Paired negative control (omitting `|det Delta_FP|`): `<V_4> = 32.18%`, `<A_h> = 14.46%`, `<l_{01}^2> = 40.82%`.

### B(iii). Multi-Vertex Gribov Copy Cascades (`3, 5, 9` Copies) and Compact `S^1` Neuberger `0/0` Obstruction

1. **Post-first-horizon 3-copy regime (`s = 0.395`, northern patch `[-1.25, 1.25]^2`, `kappa_4 = 0`):**
   - `morse0_(-0.94,-0.47)`: `det_8 = 1.246e-2` (`sgn = +1`), Morse index `0`, residual `2.5e-15`.
   - `morse1_(-0.29,0.29)`: `det_8 = -4.732e-2` (`sgn = -1`), Morse index `1`, residual `4.3e-15`.
   - `morse0_(0.47,0.94)`: `det_8 = 1.244e-2` (`sgn = +1`), Morse index `0`, residual `5.1e-16`.
   - Exact Poincare-Hopf signed degree: `W_signed = +1`.
   - Raw 2D Gaussian-delta quadrature (zero root-finding): 2D Gauss-Legendre gives `W_signed = 1.001225`, `W_unsigned = 2.990291`, and 2D composite Simpson gives `W_signed = 1.000480`, `W_unsigned = 2.990498` (dual difference `7.45e-4`).

2. **Compact 5-copy coupled saddle-node regime (`s = 0.397, w_{01} = 0.08`, `kappa_4 = 0`):**
   - Exact `5` copies inside `[-1.25, 1.25]^2` with Poincare-Hopf `W_signed = +1`.
   - Raw 2D Gauss-Legendre quadrature (zero root-finding): `W_signed = 0.974757`, `W_unsigned = 4.968463`.

3. **Post-second-horizon full 9-copy Morse cascade (`s = 0.450`, `kappa_4 = 0`):**
   - Exact `9` coupled copies (`1` index-2 maximum + `4` index-1 saddles + `3` index-0 minima + `1` index-6 swapped-cap minimum with `(-1)^6 = +1`, all residuals `<= 2.5e-14`), giving exact Poincare-Hopf degree `W_signed = 1 - 4 + 4 = +1`.

4. **Across-horizon negative controls (`s in [0.363, 0.401]` straddling `s_{G,1}`):**
   - Unsigned `|det Delta_FP|` (ignoring Faddeev-Popov sign across the horizon): `<V_4> = 17.30%`, `<A_h> = 8.64%`, `<l_{01}^2> = 9.41%`.
   - Naive single-branch continuation across `s_{G,1}`: `<V_4> = 56.29%`, `<A_h> = 29.20%`, `<l_{01}^2> = 31.62%`.

5. **Compact `S^1` great-circle Neuberger `0/0` audit (`s = 0.85`):**
   - Along the closed `S^1` great circle in `(x_0, x_4)` on `S^4` (`chi(S^1) = 0`), the smooth periodic harmonic gauge condition has `4` copies with alternating signs `[-1, +1, -1, +1]`, giving exact analytic `W_signed = 0` and `W_unsigned = 4`.
   - Raw 1D Gauss-Legendre: `W_signed = 4.50e-8`, `W_unsigned = 4.000000`.
   - Raw 1D composite Simpson: `W_signed = -3.19e-10`, `W_unsigned = 4.000000` (dual difference `4.53e-8` signed, `4.29e-8` unsigned).

---

## Open Boundaries (What This Study Does Not Prove)

1. **Continuum non-perturbative measure.** This study does not prove a continuum (`a -> 0`) non-perturbative 4D diffeomorphism-invariant quantum gravity path-integral measure across arbitrary fluctuating topologies.
2. **Anisotropic local hinge `R^2` failure.** The paired negative control explicitly proves that naive local hinge-by-hinge `R^2` degrades gauge suppression by `37x` at `m = 2` on anisotropic Kuhn-Freudenthal meshes. Restoring monotonic dimensionless ratio decay through `m = 4` required the integrated Starobinsky `R^2` counterterm `+c_R (E - kappa_0 V)^2 / V`.
3. **Asymptotic `m -> infinity` finite-Weyl residuals.** Showing monotonic ratio decay through `m = 4` (`S = 4096`) does not prove that a single integrated Starobinsky `R^2` coupling eliminates all finite-Weyl discretization residuals at arbitrary refinement depth (`m -> infinity`) without multi-edge perfect-action couplings.
4. **Internal tangential diffeomorphism conditioning.** At `m = 3` (`200` spatial interior DOFs), freeing both radial and tangential coordinates produces near-zero internal diffeomorphism eigenvalues in `H_zz` (`min |H_zz| ~ 7.5e-5`), requiring explicit interior gauge fixing before `m >= 3` full-spatial Schur elimination can be inverted without regularization.
5. **Macroscopic `N`-vertex and compact-group Neuberger obstructions.** Extending exact Faddeev-Popov copy censuses from 2 coupled vertices (`8` gauge DOFs) to macroscopic `N`-vertex 4D triangulations (`N -> infinity`) remains open, and the compact `S^1` audit explicitly confirms that global compact gauge orbits exhibit exact `W_signed = 0` Neuberger cancellation unless restricted to non-compact fundamental modular domains.
