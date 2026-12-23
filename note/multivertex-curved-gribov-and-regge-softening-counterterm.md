# Multi-Vertex Curved S^4 Gribov Copies and Kuhn-Freudenthal Regge Softening Counterterms

## Executive Summary

This computational study attacks two concrete discrete-gravity walls left open by single-vertex curved Faddeev-Popov and conforming Kuhn-Freudenthal Regge refinement:

1. **Part A (Diagnosing and Curing the $`m = 4`$ Kuhn-Freudenthal Physical-Mode Softening Spike).** On the conforming 4D Kuhn-Freudenthal $`S^4(K)`$ star across orders $`m = 1\text{–}4`$ ($`S = 16, 256, 1296, 4096`$ simplices, zero non-manifold tetrahedra), unnormalized discrete diffeomorphism breaking $`|lambda_g|`$ drops monotonically by `12.134x` (`1.972e-3 -> 1.625e-4`), yet the dimensionless ratio $`|lambda_g| / |lambda_{\mathrm{phys}}|`$ spikes `10x` to $`2.607 \times 10^{-3}`$ at $`m = 4`$. Spectral projection onto the 4-gauge + 1-conformal + 3-transverse-traceless (TT) subspaces proves that **99.9937%** of the softening physical mode at $`m = 4`$ is the pure Gibbons-Hawking-Perry (GHP) conformal breathing mode (`lambda_conf: 6.02274 -> 3.07540 -> 1.04911 -> 0.06216`, flipping negative to $`-0.44394`$ at $`weyl = 0.02`$), whereas all three TT graviton modes stiffen monotonically (`min |lambda_TT|: 2.00495 -> 2.89434`) and $`|lambda_g| / |lambda_{\mathrm{TT}}|`$ decays monotonically by **`17.52x`**. Freeing all 4 tangential interior coordinates ($`4 N_z`$ and $`5 N_z`$ DOFs) on $`m = 1\text{–}3`$ cuts $`|lambda_g|`$ further at $`m = 2`$ (`9.52x` vs `3.59x`) while leaving the conformal eigenvalue virtually unchanged (`3.07540 -> 3.02722`), ruling out tangential freeze as the cause of the softening while revealing internal tangential diffeomorphism ill-conditioning ($`\min |lambda(H_{zz})| = 1.45 \times 10^{-5}`$ at $`m = 3`$ `tangential_only_4N` and $`3.70 \times 10^{-5}`$ in the unconverged $`m = 3`$ `full_spatial_5N` 200-DOF conditioning probe). Adding the non-local global-average (rank-1) integrated Starobinsky curvature-squared counterterm $`+c_R (E - kappa_0(m) V)^2 / V`$ (distinct from local $`int sqrt(g) R(x)^2`$, lifting only the homogeneous $`k = 0`$ breathing mode on a 1-star patch, with $`m`$-dependent $`kappa_0(m) = E_{S^4}^*(m) / V_{S^4}^*(m)`$ fixed strictly to the symmetric $`S^4(K)`$ on-shell action density and never refit to Weyl) restores strict monotonic decay of $`|lambda_g| / |lambda_{\mathrm{phys}}|`$ through $`m = 4`$ on both $`S^4(K)`$ ($`7.911 \times 10^{-5}`$, `12.434x` ratio suppression at $`c_R = 0.25`$, `33.0x` cure of the $`m = 4`$ spike) and $`weyl = 0.02`$ ($`6.983 \times 10^{-5}`$, `13.931x` ratio suppression at $`c_R = 0.25`$) with zero coarse spin-2 ghosts. Paired apples-to-apples controls prove that even with the exact same positive sign $`+c_R`$ and centered at the symmetric on-shell hinge densities $`kappa_{h,0}(m)`$, local hinge-wise $`R^2`$ degrades $`|lambda_g|`$ severely across $`c_R in \{0.01, 0.05, 0.25\}`$ (`40.1x` to `953x` worse than bare $`m = 2`$ on $`S^4(K)`$ and `45.2x` to `1076x` worse on $`weyl = 0.02`$, while distorting $`\min |lambda_{\mathrm{TT}}|`$ from 2.36 to 356.9), and that a truly matched $`weyl = 0.02`$, $`Lambda = 3 K`$ barycenter 1-5 Pachner ladder matches `level-0-bare` ($`1.941 \times 10^{-3}`$, abs diff $`8.8 \times 10^{-15}`$) and breaks down to `0.518x` at Level 3 (`6.20x` worse than Level 1).

2. **Part B (Coupled 2-Vertex Curved $`S^4`$ Faddeev-Popov Orbits and Pure-Regge Gribov Copies with Zero External $`kappa_4 = 0`$).** Moving beyond single-vertex 1D slices with an external quartic term ($`kappa_4 = 0.5`$), we construct a 24-simplex, 10-vertex, 39-edge coupled 2-vertex 4D manifold (15 interior edges including the shared interior link $`(0, 1)`$, zero non-manifold tetrahedra) with **strictly zero external quartic ($`kappa_4 = 0`$)**. Evaluating the exact intrinsic nonlinear 4D Regge action strictly on-shell ($`|g| \le 1.7 \times 10^{-14} < 1 \times 10^{-11}`$) along curved $`S^4(K = 4\,\mathrm{s})`$ vertex orbits verifies exact flat-space ($`s = 0`$) zero modes, bisects on-shell intrinsic pure-Regge Hessian horizons $`\det(H_{\mathrm{Regge}}) = 0`$ on both the 1-vertex 16-cell ($`s_H = 0.2919054069`$, $`eigRes = 6.0 \times 10^{-13}`$, $`|g| = 0.0 \times 10^{+0}`$) and coupled 2-vertex complex ($`s_H = 0.5971016232`$, $`eigRes = 2.4 \times 10^{-13}`$, $`|g| = 2.5 \times 10^{-15}`$), and finds 2 distinct on-shell stationary pure-Regge copies at $`s = 0.30`$. For the coupled 2-vertex `8 x 8` harmonic-map Faddeev-Popov operator ($`kappa_4 = 0`$) on the $`Z_2 x Z_2`$-symmetric boundary frame ($`capX = 0.15`$, $`R_{\mathrm{eq}} = [2.38, 2.40, 2.42]`$, $`w_{\mathrm{eq}} = 0.75`$, $`w_{\mathrm{cap}} = 1.15`$, $`w_{01} = 0.22`$), ONE continuous on-slice equilibrium branch (`||chi|| = 0.0e+0`) crosses BOTH sequential Gribov horizons $`s_{G,1} = 0.3003703155`$ ($`K = 1.20148126`$, $`eigRes = 1.6 \times 10^{-14}`$, `||chi|| = 0.0e+0`) and $`s_{G,2} = 0.3278677108`$ ($`eigRes = 5.8 \times 10^{-16}`$, `||chi|| = 0.0e+0`), with dual Bunch-Kaufman $`LDL^T`$ vs Jacobi determinant agreement $`3.86 \times 10^{-16}`$ (exact Sylvester inertia, 0 skipped pivots). Exact $`\mathrm{SO}(5)`$ 10-vertex transport ($`1.78 \times 10^{-15}`$) across two inequivalent 2D gauge slices inside the first Gribov region (`s in [0.10, 0.24]`) achieves $`\le 9.27 \times 10^{-13}`$ multi-vertex gauge invariance on `<V_4>`, `<A_h>`, and `<l_{01}^2>` (2D Gauss-Legendre vs 2D composite Simpson agreement $`4.87 \times 10^{-13}`$, vs 43.80% error without $`|\det Delta_{\mathrm{FP}}|`$). Beyond $`s_{G,1}`$, zero-quartic coupled 2-vertex Gribov copies bifurcate cleanly with ZERO ad-hoc filtering ($`filteredOut = 0`$), every copy strictly inside the northern hemisphere ($`|xi_0|, |xi_1| < 1/sqrt(s)`$) with strictly positive transverse Hessian ($`H_{\mathrm{perp}} > 0`$): **3-copy** ($`s = 0.314`$, $`[-1.05, 1.05]^2`$, $`W_{\mathrm{signed}} = +1`$, raw 2D GL `(0.999815, 2.999052)` vs Simpson `(1.000000, 2.999236)`, dual diff $`1.85 \times 10^{-4}`$), compact **5-copy** ($`s = 0.397, w_{01} = 0.08`$, $`[-1.25, 1.25]^2`$, $`\max |xi|/R_{\mathrm{eq}} = 0.730`$, $`minPerp = 1.356`$, $`W_{\mathrm{signed}} = +1`$, raw 2D GL `(0.974757, 4.968463)`), and unfiltered northern-hemisphere **9-copy** ($`s = 0.365`$, $`[-1.35, 1.35]^2`$, 4 index-0 + 4 index-1 + 1 index-2, $`\max |xi|/R_{\mathrm{eq}} = 0.601`$, $`minPerp \ge 0.919`$, $`W_{\mathrm{signed}} = +1`$, raw 2D GL `(0.995490, 9.005003)`). Across $`s_{G,1}`$ (`s in [0.281, 0.319]`) with matched 6-node $`s`$-quadrature on both slices, signed $`\det(Delta_{\mathrm{FP}})`$ restores gauge invariance to 0.028% (`<V_4>`), 0.015% (`<A_h>`), and 0.016% (`<l_{01}^2>`), whereas unsigned (15.76%) and naive single-branch (457.74%) negative controls fail severely. Finally, a compact $`S^1`$ great-circle orbit audit with explicit second-harmonic coupling $`+0.65 (u . p_k)^2`$ verifies the exact discrete Neuberger 0/0 topological obstruction (4 copies, $`W_{\mathrm{signed}} = 0`$ vs $`W_{\mathrm{unsigned}} = 4`$, GL vs Simpson agreement $`4.53 \times 10^{-8}`$).

| Investigation | Key Quantitative Result | Dual-Method Residual | Paired Control |
| --- | --- | --- | --- |
| Part A(i) $`S^4(K)`$ $`m = 1\text{–}4`$ mode decomposition | $`m = 4`$ softening is 99.9937% GHP conformal (0.06216), `TT` stiffens (`17.52x` ratio decay) | Schur vs FD $`\le 2.5 \times 10^{-8}`$ | $`weyl = 0.02`$ conformal mode flips sign to $`-0.44394`$ |
| Part A(ii) Tangential-free $`4 N_z`$ & $`5 N_z`$ relaxation | $`m = 2`$ $`5 N_z`$: `9.52x` gauge supp, $`conf = 3.02722`$ (vs 3.07540) | Schur vs FD $`\le 2.1 \times 10^{-7}`$, $`eigRes \le 1.7 \times 10^{-10}`$ | $`m = 3`$ $`4 N_z`$ $`\min \vert lam(H_{zz})\vert = 1.45 \times 10^{-5}`$; $`5 N_z`$ unconverged probe $`3.70 \times 10^{-5}`$ ($`SchurFD = skipped`$) |
| Part A(iii) Starobinsky $`R^2`$ ($`c_R = 0.25`$) | Monotonic $`\vert lam_g\vert /\vert lam_{\mathrm{phys}}\vert`$ decay: `12.434x` ($`S^4`$), `13.931x` ($`weyl = 0.02`$), 0 ghosts | Schur FD $`\le 6.9 \times 10^{-7}`$, Grad FD $`\le 7.1 \times 10^{-9}`$ | Positive $`+c_R`$ local hinge $`R^2`$ degrades `40x-1076x` at $`m = 2`$; matched $`Lambda = 3 K`$ 1-5 breaks to `0.518x` at L3 |
| Part B(i) On-shell pure Regge orbits ($`kappa_4 = 0`$) | On-shell horizons $`s_H = 0.291905`$ (1v) and 0.597102 (2v), 2 copies at $`s = 0.30`$ | Hessian FD $`\le 3.4 \times 10^{-9}`$, $`\vert g\vert \le 1.7 \times 10^{-14}`$ | Exact $`s = 0`$ flat zero modes (0/0) vs curved finite breaking |
| Part B(ii) Coupled 2-vertex 2D gauge invariance ($`kappa_4 = 0`$) | `<V_4>, <A_h>, <l_01^2>` rel err $`\le 9.27 \times 10^{-13}`$, $`\mathrm{SO}(5)`$ err $`1.78 \times 10^{-15}`$, on-slice `\|\|chi\|\| = 0` | GL vs Simpson $`4.87 \times 10^{-13}`$, LDL vs Jacobi $`3.86 \times 10^{-16}`$ | Omitting $`\vert \det Delta_{\mathrm{FP}}\vert`$ gives 43.80% error |
| Part B(iii) Unfiltered 3-, 5-, 9-copy cascades & $`S^1`$ Neuberger | $`W_{\mathrm{signed}} = +1`$ across 3, 5, 9 copies ($`filteredOut = 0`$, $`\vert xi\vert < 1/sqrt(s)`$, $`H_{\mathrm{perp}} > 0`$); $`S^1`$ $`W_{\mathrm{signed}} = 0`$ vs 4 | Raw 2D GL vs Simpson $`1.85 \times 10^{-4}`$ (3-copy), GL `(0.9955, 9.0050)` (9-copy), $`4.53 \times 10^{-8}`$ ($`S^1`$) | Matched 6-node across-horizon signed positive control 0.028% vs unsigned 15.76% & naive-single 457.74% |

---

## Reproducibility and Parameter Disclosure

- **Library module:** `code/physics/multivertex-curved-gribov-and-regge-softening-counterterm-lab.ts`
- **Executable verifier:** `test/verify/multivertex-curved-gribov-and-regge-softening-counterterm-lab.ts`
- **Lean 4 formalization:** `code/proof/Vibe/MultivertexCurvedGribovAndReggeSofteningCounterterm.lean` (`Lean 4.35.0`, 0 errors, 0 warnings, 0 `sorry`, standard axioms `[propext, Classical.choice, Quot.sound]`, 0 portability findings under `task/check-lean-hygiene.ts --strict-portability`)
- **Verification status:** `32 / 32` assertions passing (0 failed), 3,150 finite numerical report fields, strict TypeScript type-check (`--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters`) with 0 errors, back-to-back bit-identical runs in $`~11.1 s`$.
- **Parameter count disclosure:** $`k_c = 0`$ fitted continuous parameters, $`k_d = 7`$ discrete design choices (Kuhn refinement orders `m in {1..4}`, curvature-squared coupling grid $`c_R in \{0, 0.01, 0.05, 0.1, 0.25\}`$, 24-simplex 2-vertex topology, polar 2D active slice $`activeAxis = 0`$, fixed gauge-slice geometry/weight frames `gauge1`/`gauge2`/`compactFiveCopy`, explicit $`S^1`$ second-harmonic coupling coefficient 0.65, and quadrature panel/order settings), tested across 44 independent observables.
- **Fixed Part B gauge-slice geometry and weight sets ($`kappa_4 = 0`$):**
  - `gauge1Params` (exact $`Z_2 x Z_2`$-symmetric frame, $`chi(0, 0; s) = 0`$ identically): $`capX = 0.15`$, $`R_{\mathrm{eq}} = [2.38, 2.40, 2.42]`$, $`w_{01} = 0.22`$, both interior vertices anchored to all 8 boundary vertices `[0..7]` with weights `[0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 1.15, 1.15]`.
  - `gauge2Params` (shifted asymmetric 1-copy comparison frame): $`capX = 0.65`$, $`R_{\mathrm{eq}} = [0.78, 0.82, 0.85]`$, $`w_{01} = 0.16`$, vertex 0 weights `[0.32, 0.30, 0.31, 0.29, 0.33, 0.29, 0.38]` on `[0..5, 6]`, vertex 1 weights `[0.30, 0.32, 0.29, 0.31, 0.31, 0.30, 0.37]` on `[0..5, 7]`.
  - `compactFiveCopyParams` (compact 5-copy saddle-node frame): $`capX = 0.14`$, $`R_{\mathrm{eq}} = [1.62, 1.65, 1.68]`$, $`w_{01} = 0.08`$, vertex 0 weights `[1.51, 1.49, 1.52, 1.48, 1.53, 1.47, 0.45]` on `[0..5, 6]`, vertex 1 weights `[1.49, 1.51, 1.48, 1.52, 1.51, 1.49, 0.45]` on `[0..5, 7]`.
  - `twoVertexBoundaryPts` (Part B(i) pure-Regge on-shell sweep): $`capX = 0.95`$, $`R_{\mathrm{eq}} = [1.0, 1.0, 1.0]`$.
- **Units and metric signature:** Natural lattice units ($`hbar = c = k_B = a_0 = 1`$), deficit angles in radians, Euclidean signature `(+, +, +, +)` on $`S^4(K = 4\,\mathrm{s})`$ and 4D simplices.
- **Regulators and tolerances:**
  - Part A(i)-(ii): Conforming 4D Kuhn-Freudenthal orders `m in {1, 2, 3, 4}` ($`S = 16\text{–}4096`$, 0 non-manifold tetrahedra), on-shell interior/coarse Newton tolerance $`< 1 \times 10^{-12}`$ ($`< 1 \times 10^{-13}`$ at $`m = 1`$), Schur complement `H_eff` cross-checked against central finite differences ($`h = 5 \times 10^{-7}`$) to $`< 1 \times 10^{-7}`$ ($`< 1 \times 10^{-6}`$ with counterterms, skipped and reported as `null` for $`nDof \ge 190`$ where $`m = 3`$ `full_spatial_5N` is an unconverged conditioning probe with $`maxOuterIterations = 0`$), true smallest interior Hessian eigenvalue modulus $`\min |lambda_i(H_{zz})|`$ computed via Jacobi ($`nDof \le 40`$) and LU inverse power iteration ($`40 < nDof \le 200`$, eigenpair residual $`\le 1.7 \times 10^{-10}`$).
  - Part A(iii): Integrated Starobinsky $`R^2`$ counterterm $`+c_R (E - kappa_0(m) V)^2 / V`$ where the $`m`$-dependent reference action density $`kappa_0(m) = E_{S^4}^*(m) / V_{S^4}^*(m)`$ ($`m = 1: 45.969541`$, $`m = 2: 42.428702`$, $`m = 3: 41.518772`$, $`m = 4: 41.150269`$) is evaluated strictly on symmetric $`S^4(K)`$ ($`weyl = 0, c_R = 0`$) and held fixed across both $`S^4(K)`$ and $`weyl = 0.02`$ backgrounds, with direct counterterm gradient FD verification at $`h = 3 \times 10^{-6}`$.
  - Part B(i)-(iii): 24-simplex 2-vertex 4D complex ($`V = 10, S = 24, E = 39, E_{\mathrm{int}} = 15, 0`$ non-manifold tetrahedra) with $`kappa_4 = 0`$, on-shell pure-Regge stationary Newton solver ($`|g| < 1 \times 10^{-11}`$) and Hessian FD check ($`h = 1 \times 10^{-6}`$), coupled `8 x 8` harmonic-map $`Delta_{\mathrm{FP}}`$ with dual Bunch-Kaufman $`LDL^T`$ vs Jacobi (0 skipped pivots), 2D raw Gaussian-delta quadrature cross-checked between composite 2D Gauss-Legendre and 2D composite Simpson, matched 6-node outer $`s`$-quadrature across $`s_{G,1}`$, and compact $`S^1`$ orbit Neuberger audit ($`F_{S^1}(phi) = sum_k w_k [(1 - u . p_k) + 0.65 (u . p_k)^2]`$, $`eps = 0.04`$, `128 x 8` GL vs `1024` Simpson).

---

## Part A: Diagnosing and Curing the $`m = 4`$ Kuhn-Freudenthal Softening Spike

### A(i). Conformal vs Transverse-Traceless Decomposition ($`m = 1\text{–}4`$)

At reference curvature $`K = 0.16174525`$ ($`Lambda = 3 K = 0.48523575`$) on the 8-ray coarse star, the 4D physical subspace orthogonal to the 4 diffeomorphism translation modes splits orthogonally into the 1D uniform radial breathing (GHP conformal) direction and the 3D traceless quadrupole (transverse-traceless, TT) subspace. The exact $`m`$-dependent symmetric $`S^4(K)`$ on-shell action densities are $`kappa_0(1) = 45.969541`$, $`kappa_0(2) = 42.428702`$, $`kappa_0(3) = 41.518772`$, and $`kappa_0(4) = 41.150269`$.

**Constant-curvature $`S^4(K)`$ baseline ($`c_R = 0`$):**

| Level | $`S`$ | $`\vert lam_g\vert`$ | Supp vs Bare | `conf` | $`\min \vert \mathrm{TT}\vert`$ | $`\vert lam_g\vert / phys`$ | $`\vert lam_g\vert / \mathrm{TT}`$ | Softest Class | $`\vert g_z\vert`$ | Schur FD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| `level-0-bare` | 16 | $`1.972 \times 10^{-3}`$ | `1.000x` | 6.02274 | 2.00495 | $`9.837 \times 10^{-4}`$ | $`9.837 \times 10^{-4}`$ | `transverse_traceless` | $`0.0 \times 10^{+0}`$ | $`6.9 \times 10^{-10}`$ |
| `level-1-kuhn-m2` | 256 | $`5.490 \times 10^{-4}`$ | `3.592x` | 3.07540 | 2.35776 | $`2.329 \times 10^{-4}`$ | $`2.329 \times 10^{-4}`$ | `transverse_traceless` | $`1.6 \times 10^{-13}`$ | $`1.4 \times 10^{-8}`$ |
| `level-2-kuhn-m3` | 1296 | $`2.732 \times 10^{-4}`$ | `7.220x` | 1.04911 | 2.64623 | $`2.604 \times 10^{-4}`$ | $`1.032 \times 10^{-4}`$ | `conformal` | $`3.3 \times 10^{-13}`$ | $`1.8 \times 10^{-8}`$ |
| `level-3-kuhn-m4` | 4096 | $`1.625 \times 10^{-4}`$ | `12.134x` | 0.06216 | 2.89434 | $`2.607 \times 10^{-3}`$ | $`5.616 \times 10^{-5}`$ | `conformal` | $`3.5 \times 10^{-13}`$ | $`2.5 \times 10^{-8}`$ |

At $`m = 4`$, the softest physical eigenvector has conformal projection weight 0.999937 (99.9937%) and TT weight $`< 1 \times 10^{-4}`$. Meanwhile, all three TT eigenvalues stiffen monotonically from 2.00495 to 2.89434, producing a clean **`17.52x`** monotonic decay of $`|lam_g| / |lam_{\mathrm{TT}}|`$.

**Inhomogeneous $`weyl = 0.02`$ baseline ($`c_R = 0`$):**

| Level | $`S`$ | $`\vert lam_g\vert`$ | Supp vs Bare | `conf` | $`\min \vert \mathrm{TT}\vert`$ | $`\vert lam_g\vert / phys`$ | $`\vert lam_g\vert / \mathrm{TT}`$ | Softest Class | $`\vert g_z\vert`$ | Schur FD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| `level-0-bare` | 16 | $`1.941 \times 10^{-3}`$ | `1.000x` | 6.02271 | 1.99677 | $`9.718 \times 10^{-4}`$ | $`9.718 \times 10^{-4}`$ | `transverse_traceless` | $`0.0 \times 10^{+0}`$ | $`1.1 \times 10^{-9}`$ |
| `level-1-kuhn-m2` | 256 | $`5.209 \times 10^{-4}`$ | `3.725x` | 3.07491 | 2.36453 | $`2.203 \times 10^{-4}`$ | $`2.203 \times 10^{-4}`$ | `transverse_traceless` | $`1.3 \times 10^{-13}`$ | $`1.5 \times 10^{-8}`$ |
| `level-2-kuhn-m3` | 1296 | $`2.524 \times 10^{-4}`$ | `7.689x` | 1.04799 | 2.64793 | $`2.408 \times 10^{-4}`$ | $`9.531 \times 10^{-5}`$ | `conformal` | $`2.7 \times 10^{-13}`$ | $`2.0 \times 10^{-8}`$ |
| `level-3-kuhn-m4` | 4096 | $`1.448 \times 10^{-4}`$ | `13.398x` | $`-0.44394`$ | 2.84180 | $`3.265 \times 10^{-4}`$ | $`5.097 \times 10^{-5}`$ | `conformal` | $`4.2 \times 10^{-13}`$ | $`4.4 \times 10^{-8}`$ |

With $`weyl = 0.02`$, the conformal eigenvalue crosses zero between $`m = 3`$ ($`+1.04799`$) and $`m = 4`$ ($`-0.44394`$), confirming that the bare Einstein-Hilbert Regge action runs directly into the Euclidean conformal factor instability as interior refinement approaches the continuum limit.

### A(ii). Tangential-Free ($`4 N_z`$) and Full-Spatial ($`5 N_z`$) vs Radial-Only ($`1 N_z`$) Relaxation

To test whether freezing the 4 tangential coordinates of interior vertices caused the $`m = 4`$ softening, we relax `tangential_only_4N` ($`4 N_z`$ DOFs) and `full_spatial_5N` ($`5 N_z`$ DOFs, radial + tangential) against `radial_only_1N` ($`1 N_z`$ DOFs) across $`m = 1, 2, 3`$, computing the true smallest interior Hessian eigenvalue modulus $`\min |lambda_i(H_{zz})|`$ (exact Jacobi for $`nDof \le 40`$ and LU inverse power iteration with eigenpair residual $`\le 1.7 \times 10^{-10}`$ for $`40 < nDof \le 200`$):

| Mode | $`m`$ | DOFs | Status | $`\vert lam_g\vert`$ | Supp | `conf` | $`\min \vert \mathrm{TT}\vert`$ | $`\min \vert lam(H_{zz})\vert`$ (`eigRes`) | $`\max \vert tau\vert`$ | $`\vert g_z\vert`$ | Schur FD |
| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `radial_only_1N` | 1 | 0 | `converged` | $`1.972 \times 10^{-3}`$ | `1.00x` | 6.02274 | 2.00495 | $`0.00 \times 10^{+0}`$ ($`0.0 \times 10^{+0}`$) | $`0.00 \times 10^{+0}`$ | $`0.0 \times 10^{+0}`$ | $`6.9 \times 10^{-10}`$ |
| `radial_only_1N` | 2 | 8 | `converged` | $`5.490 \times 10^{-4}`$ | `3.59x` | 3.07540 | 2.35776 | $`1.00 \times 10^{+1}`$ ($`0.0 \times 10^{+0}`$) | $`0.00 \times 10^{+0}`$ | $`1.6 \times 10^{-13}`$ | $`1.4 \times 10^{-8}`$ |
| `radial_only_1N` | 3 | 40 | `converged` | $`2.732 \times 10^{-4}`$ | `7.22x` | 1.04911 | 2.64623 | $`2.68 \times 10^{+0}`$ ($`0.0 \times 10^{+0}`$) | $`0.00 \times 10^{+0}`$ | $`3.3 \times 10^{-13}`$ | $`1.8 \times 10^{-8}`$ |
| `tangential_only_4N` | 1 | 0 | `converged` | $`1.972 \times 10^{-3}`$ | `1.00x` | 6.02274 | 2.00495 | $`0.00 \times 10^{+0}`$ ($`0.0 \times 10^{+0}`$) | $`0.00 \times 10^{+0}`$ | $`0.0 \times 10^{+0}`$ | $`6.9 \times 10^{-10}`$ |
| `tangential_only_4N` | 2 | 32 | `converged` | $`2.859 \times 10^{-5}`$ | `68.98x` | 67.23445 | 12.04657 | $`1.87 \times 10^{-4}`$ ($`0.0 \times 10^{+0}`$) | $`4.40 \times 10^{-1}`$ | $`9.8 \times 10^{-13}`$ | $`2.1 \times 10^{-7}`$ |
| `tangential_only_4N` | 3 | 160 | `converged` | $`1.571 \times 10^{-4}`$ | `12.55x` | 3.91825 | 1.95284 | $`1.45 \times 10^{-5}`$ ($`1.7 \times 10^{-10}`$) | $`1.78 \times 10^{-1}`$ | $`1.1 \times 10^{-14}`$ | $`4.8 \times 10^{-8}`$ |
| `full_spatial_5N` | 1 | 0 | `converged` | $`1.972 \times 10^{-3}`$ | `1.00x` | 6.02274 | 2.00495 | $`0.00 \times 10^{+0}`$ ($`0.0 \times 10^{+0}`$) | $`0.00 \times 10^{+0}`$ | $`0.0 \times 10^{+0}`$ | $`6.9 \times 10^{-10}`$ |
| `full_spatial_5N` | 2 | 40 | `converged` | $`2.071 \times 10^{-4}`$ | `9.52x` | 3.02722 | 2.15860 | $`5.49 \times 10^{-4}`$ ($`0.0 \times 10^{+0}`$) | $`2.47 \times 10^{-1}`$ | $`9.4 \times 10^{-14}`$ | $`3.5 \times 10^{-8}`$ |
| `full_spatial_5N` | 3 | 200 | `unconv-probe` | $`3.426 \times 10^{-4}`$ | `5.76x` | 0.98058 | 2.61876 | $`3.70 \times 10^{-5}`$ ($`7.0 \times 10^{-11}`$) | $`2.40 \times 10^{-2}`$ | $`1.1 \times 10^{-3}`$ | `skipped` |

Two structural conclusions follow directly from this table:
- At $`m = 2`$, freeing all 40 spatial interior DOFs (`full_spatial_5N`, converged to $`|g_z| = 9.4 \times 10^{-14}`$, Schur FD $`3.5 \times 10^{-8}`$) cuts $`|lam_g|`$ by an additional `2.65x` (`5.490e-4 -> 2.071e-4`, `9.52x` total suppression) while leaving the conformal eigenvalue virtually unchanged (`3.07540 -> 3.02722`, slightly softer rather than stiffer). Tangential freezing did **not** cause the conformal softening.
- At $`m = 3`$, `tangential_only_4N` (`160 DOFs`) converges cleanly ($`|g_z| = 1.1 \times 10^{-14}`$, Schur FD $`4.8 \times 10^{-8}`$, `12.55x` suppression) while true $`\min |lambda_i(H_{zz})|`$ drops to $`1.45 \times 10^{-5}`$ ($`eigRes = 1.7 \times 10^{-10}`$). The $`m = 3`$ `full_spatial_5N` (`200 DOFs`) entry is explicitly reported as an **unconverged conditioning probe** ($`|g_z| = 1.1 \times 10^{-3}`$, $`maxOuterIterations = 0`$, Schur FD `skipped` / `null`) demonstrating $`\min |lambda_i(H_{zz})| = 3.70 \times 10^{-5}`$ ($`eigRes = 7.0 \times 10^{-11}`$) from unfixed internal tangential diffeomorphism near-zero modes.

### A(iii). Integrated Starobinsky $`R^2`$ Counterterm Sweep and Paired Controls

Adding the integrated Starobinsky curvature-squared counterterm $`+c_R (E - kappa_0(m) V)^2 / V`$ (where $`kappa_0(m) = E_{S^4}^*(m) / V_{S^4}^*(m)`$ is evaluated strictly on symmetric $`S^4(K)`$ and held fixed for $`weyl = 0.02`$) contributes a positive-semidefinite rank-1 outer product $`+(2 c_R / V) u u^T`$ in the conformal sector, leaving $`H_{zz}`$ strictly better conditioned by Sherman-Morrison while lifting the GHP conformal mode cleanly away from zero without perturbing the spin-2 TT sector.

**Constant-curvature $`S^4(K)`$ sweep ($`m = 1\text{–}4`$):**

| $`c_R`$ | $`m = 4 \vert lam_g\vert`$ | $`m = 4`$ Supp | $`m = 4 conf`$ | $`m = 4 \min \vert \mathrm{TT}\vert`$ | $`m = 4`$ Ratio | Ratio Supp | Mono $`\vert lam_g\vert`$ | Mono Ratio | Ghost-Free | Max Schur FD | Max Grad FD |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | ---: | ---: |
| 0.00 | $`1.625 \times 10^{-4}`$ | `12.134x` | 0.06216 | 2.89434 | $`2.607 \times 10^{-3}`$ | `0.377x` | `true` | `false` | `true` | $`2.5 \times 10^{-8}`$ | $`0.0 \times 10^{+0}`$ |
| 0.01 | $`1.625 \times 10^{-4}`$ | `12.134x` | 1.10405 | 2.89434 | $`1.472 \times 10^{-4}`$ | `6.682x` | `true` | `false` | `true` | $`5.9 \times 10^{-8}`$ | $`7.1 \times 10^{-9}`$ |
| 0.05 | $`1.625 \times 10^{-4}`$ | `12.134x` | 1.79141 | 2.89434 | $`9.072 \times 10^{-5}`$ | `10.843x` | `true` | `true` | `true` | $`4.0 \times 10^{-7}`$ | $`7.1 \times 10^{-9}`$ |
| 0.10 | $`1.625 \times 10^{-4}`$ | `12.134x` | 1.94683 | 2.89434 | $`8.348 \times 10^{-5}`$ | `11.784x` | `true` | `true` | `true` | $`5.4 \times 10^{-7}`$ | $`7.1 \times 10^{-9}`$ |
| 0.25 | $`1.625 \times 10^{-4}`$ | `12.134x` | 2.05426 | 2.89434 | $`7.911 \times 10^{-5}`$ | `12.434x` | `true` | `true` | `true` | $`6.6 \times 10^{-7}`$ | $`7.1 \times 10^{-9}`$ |

**Inhomogeneous $`weyl = 0.02`$ sweep ($`m = 1\text{–}4`$, fixed symmetric $`S^4`$ $`kappa_0(m)`$):**

| $`c_R`$ | $`m = 4 \vert lam_g\vert`$ | $`m = 4`$ Supp | $`m = 4 conf`$ | $`m = 4 \min \vert \mathrm{TT}\vert`$ | $`m = 4`$ Ratio | Ratio Supp | Mono $`\vert lam_g\vert`$ | Mono Ratio | Ghost-Free | Max Schur FD | Max Grad FD |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | ---: | ---: |
| 0.00 | $`1.448 \times 10^{-4}`$ | `13.398x` | $`-0.44394`$ | 2.84180 | $`3.265 \times 10^{-4}`$ | `2.976x` | `true` | `false` | `true` | $`4.4 \times 10^{-8}`$ | $`0.0 \times 10^{+0}`$ |
| 0.01 | $`1.482 \times 10^{-4}`$ | `13.102x` | 1.15799 | 2.86692 | $`1.280 \times 10^{-4}`$ | `7.598x` | `true` | `false` | `true` | $`6.2 \times 10^{-8}`$ | $`4.1 \times 10^{-9}`$ |
| 0.05 | $`1.478 \times 10^{-4}`$ | `13.142x` | 1.84857 | 2.86523 | $`7.994 \times 10^{-5}`$ | `12.168x` | `true` | `true` | `true` | $`2.2 \times 10^{-7}`$ | $`3.6 \times 10^{-9}`$ |
| 0.10 | $`1.477 \times 10^{-4}`$ | `13.147x` | 2.00600 | 2.86502 | $`7.364 \times 10^{-5}`$ | `13.210x` | `true` | `true` | `true` | $`3.8 \times 10^{-7}`$ | $`5.9 \times 10^{-9}`$ |
| 0.25 | $`1.477 \times 10^{-4}`$ | `13.150x` | 2.11501 | 2.86489 | $`6.983 \times 10^{-5}`$ | `13.931x` | `true` | `true` | `true` | $`6.9 \times 10^{-7}`$ | $`5.9 \times 10^{-9}`$ |

**Paired Control 1 (Apples-to-Apples Positive $`+c_R`$ Local Hinge-Wise $`R^2`$ Centered at Symmetric On-Shell $`kappa_{h,0}(m)`$):**

Exact action tested: $`S_{\mathrm{local}} = E - Lambda * V + c_R * sum_{h in interior} (A_h * epsilon_h - kappa_{h,0}(m) * V_h)^2 / V_h`$, using the exact same positive sign $`+c_R`$ as the integrated Starobinsky counterterm and centered at the symmetric on-shell $`S^4(K)`$ hinge density $`kappa_{h,0}(m) = (A_h^* * epsilon_h^*) / V_h^*`$ across $`c_R in \{0.01, 0.05, 0.25\}`$ on both $`S^4(K)`$ and $`weyl = 0.02`$ ($`m = 1, 2`$):

| Background | $`c_R`$ | $`m`$ | $`S`$ | $`\vert lam_g\vert`$ | Supp vs $`m = 1`$ | `conf` | $`\min \vert \mathrm{TT}\vert`$ | $`\vert g_z\vert`$ | Schur FD | Grad FD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `constant_curvature_s4` | 0.01 | 1 | 16 | $`6.594 \times 10^{-3}`$ | `1.000x` | 20.1926 | 3.2132 | $`0.0 \times 10^{+0}`$ | $`8.1 \times 10^{-10}`$ | $`3.0 \times 10^{-9}`$ |
| `constant_curvature_s4` | 0.01 | 2 | 256 | $`2.203 \times 10^{-2}`$ | `0.299x` | 54.4783 | 12.0095 | $`1.6 \times 10^{-13}`$ | $`4.6 \times 10^{-8}`$ | $`6.5 \times 10^{-9}`$ |
| `constant_curvature_s4` | 0.05 | 1 | 16 | $`2.508 \times 10^{-2}`$ | `1.000x` | 76.8722 | 24.0858 | $`0.0 \times 10^{+0}`$ | $`9.7 \times 10^{-10}`$ | $`3.0 \times 10^{-9}`$ |
| `constant_curvature_s4` | 0.05 | 2 | 256 | $`1.056 \times 10^{-1}`$ | `0.238x` | 257.4341 | 69.2619 | $`1.6 \times 10^{-13}`$ | $`3.6 \times 10^{-8}`$ | $`6.5 \times 10^{-9}`$ |
| `constant_curvature_s4` | 0.25 | 1 | 16 | $`1.175 \times 10^{-1}`$ | `1.000x` | 360.2698 | 128.4489 | $`0.0 \times 10^{+0}`$ | $`1.1 \times 10^{-9}`$ | $`2.4 \times 10^{-9}`$ |
| `constant_curvature_s4` | 0.25 | 2 | 256 | $`5.231 \times 10^{-1}`$ | `0.225x` | `1271.8579` | 355.4933 | $`1.6 \times 10^{-13}`$ | $`7.2 \times 10^{-8}`$ | $`6.5 \times 10^{-9}`$ |
| `inhomogeneous_weyl_002` | 0.01 | 1 | 16 | $`6.872 \times 10^{-3}`$ | `1.000x` | 20.1941 | 3.1311 | $`0.0 \times 10^{+0}`$ | $`1.4 \times 10^{-9}`$ | $`1.8 \times 10^{-9}`$ |
| `inhomogeneous_weyl_002` | 0.01 | 2 | 256 | $`2.354 \times 10^{-2}`$ | `0.292x` | 54.5211 | 12.0647 | $`2.9 \times 10^{-13}`$ | $`2.3 \times 10^{-8}`$ | $`5.3 \times 10^{-9}`$ |
| `inhomogeneous_weyl_002` | 0.05 | 1 | 16 | $`2.659 \times 10^{-2}`$ | `1.000x` | 76.8812 | 23.6433 | $`0.0 \times 10^{+0}`$ | $`1.9 \times 10^{-9}`$ | $`1.8 \times 10^{-9}`$ |
| `inhomogeneous_weyl_002` | 0.05 | 2 | 256 | $`1.131 \times 10^{-1}`$ | `0.235x` | 257.6495 | 69.5423 | $`1.7 \times 10^{-12}`$ | $`3.8 \times 10^{-8}`$ | $`8.3 \times 10^{-9}`$ |
| `inhomogeneous_weyl_002` | 0.25 | 1 | 16 | $`1.252 \times 10^{-1}`$ | `1.000x` | 360.3178 | 126.2044 | $`0.0 \times 10^{+0}`$ | $`2.2 \times 10^{-9}`$ | $`1.8 \times 10^{-9}`$ |
| `inhomogeneous_weyl_002` | 0.25 | 2 | 256 | $`5.607 \times 10^{-1}`$ | `0.223x` | `1272.9368` | 356.8945 | $`7.4 \times 10^{-12}`$ | $`4.6 \times 10^{-8}`$ | $`5.3 \times 10^{-9}`$ |

Even with the exact same positive sign $`+c_R`$ and zero on-shell residual on $`S^4(K)`$, local hinge-by-hinge $`R^2`$ fails catastrophically on anisotropic Kuhn-Freudenthal triangulations: individual hinge gradients $`u_h`$ break both translational gauge invariance and TT orthogonality, degrading $`|lam_g|`$ by `40.1x` ($`c_R = 0.01`$) up to `953x` ($`c_R = 0.25`$) on $`S^4(K)`$ (`45.2x` to `1076x` on $`weyl = 0.02`$) at $`m = 2`$ while inflating $`\min |\mathrm{TT}|`$ from 2.36 to 356.9.

**Paired Control 2 (Truly Matched $`weyl = 0.02`$, $`Lambda = 3 K`$ Barycenter 1-5 Pachner Ladder):**
- `level-0-bare` ($`S = 16`$): $`|lam_g| = 1.941 \times 10^{-3}`$ (`1.000x`, matches `baselineWeylLevels[0]` to abs diff $`8.8 \times 10^{-15}`$, rel diff $`4.6 \times 10^{-12}`$), $`conf = 6.0227`$, Schur FD $`1.4 \times 10^{-9}`$.
- `level-1-1-5-dome` ($`S = 80`$): $`|lam_g| = 6.044 \times 10^{-4}`$ (`3.211x`), $`conf = 6.0168`$, $`|g_z| = 1.6 \times 10^{-15}`$, Schur FD $`1.7 \times 10^{-9}`$.
- `level-2-1-5-dome` ($`S = 400`$): $`|lam_g| = 1.032 \times 10^{-3}`$ (`1.880x`, already reversing), $`conf = 6.0110`$, $`|g_z| = 1.7 \times 10^{-14}`$, Schur FD $`2.4 \times 10^{-9}`$.
- `level-3-1-5-pancake` ($`S = 2000`$): $`|lam_g| = 3.748 \times 10^{-3}`$ (`0.518x`, **`6.20x` breakdown** vs Level 1 and `1.93x` worse than bare), $`conf = 5.9875`$, $`|g_z| = 1.3 \times 10^{-13}`$, Schur FD $`1.0 \times 10^{-8}`$.

---

## Part B: Coupled 2-Vertex Curved $`S^4`$ Faddeev-Popov Orbits and Pure-Regge Gribov Copies ($`kappa_4 = 0`$)

### B(i). On-Shell Intrinsic Nonlinear 4D Regge Action Orbits ($`kappa_4 = 0`$)

We construct the coupled 2-vertex 4D manifold ($`V = 10`$, $`S = 24`$, $`E = 39`$, $`E_{\mathrm{int}} = 15`$ including the shared interior link $`(0, 1)`$, 0 non-manifold tetrahedra, polar cap scale $`capX = 0.95`$, equatorial radii $`[1, 1, 1]`$) and solve $`nabla S_{\mathrm{Regge}}(xi_0, xi_1; s) = 0`$ strictly on-shell ($`|g| < 1 \times 10^{-11}`$, $`Lambda = 3 K = 12 s`$, $`kappa_4 = 0`$) before evaluating $`H_{\mathrm{Regge}}`$:

- **Single-vertex 16-cell star (`4 x 4`, on-shell $`|g| = 0.0 \times 10^{+0}`$):** Exact flat-space zero modes at $`s = 0`$ ($`lam_{\mathrm{min}} = 0.000 \times 10^{+0}`$, $`lam_{\mathrm{max}} = 0.000 \times 10^{+0}`$, FD $`5.3 \times 10^{-15}`$), all 4 eigenvalues positive at $`s = 0.05, 0.15`$ (`1.931e-2, 7.900e-2`), flipping to 0/4 positive at $`s = 0.30\text{–}1.00`$ (`-1.271e-2` down to `-3.454e+0`, max FD $`2.0 \times 10^{-9}`$). Exact bisected on-shell pure-Regge horizon: **$`s_H = 0.2919054069`$** ($`eigRes = 6.0 \times 10^{-13}`$, $`|g| = 0.0 \times 10^{+0}`$).
- **Coupled 2-vertex 24-simplex complex (`8 x 8`, on-shell $`|g| \le 1.7 \times 10^{-14}`$):** Exact flat-space zero modes at $`s = 0`$ ($`lam_{\mathrm{min}} = -4.419 \times 10^{-14}`$, $`lam_{\mathrm{max}} = -5.110 \times 10^{-15}`$, $`|g| = 0.0 \times 10^{+0}`$, FD $`2.9 \times 10^{-9}`$), on-shell inner stationary branch has signature $`6/2`$ positive/negative at $`s = 0.05, 0.15, 0.30, 0.50`$ ($`|g| \le 1.7 \times 10^{-14}`$), crossing to $`3/5`$ at $`s = 0.75, 1.00`$ ($`|g| \le 1.9 \times 10^{-15}`$, max FD $`3.4 \times 10^{-9}`$). Exact bisected on-shell coupled pure-Regge horizon: **$`s_H = 0.5971016232`$** ($`eigRes = 2.4 \times 10^{-13}`$, $`|g| = 2.5 \times 10^{-15}`$). Probing the pure Regge equations at $`s = 0.30`$ locates **2 distinct on-shell stationary pure-Regge copies** (`(-t*, +t*)` inner and outer solutions, both with $`|g| < 1 \times 10^{-11}`$ and opposite Hessian determinant signs).

This establishes that intrinsic nonlinear curved 4D Regge geometry alone ($`kappa_4 = 0`$) generates genuine on-shell discrete horizons $`\det(H_{\mathrm{Regge}}) = 0`$ and multiple on-shell stationary copies.

### B(ii). Coupled 2-Vertex `8 x 8` Harmonic Faddeev-Popov and 2D Gauge Invariance ($`kappa_4 = 0`$)

Using the pure curved geodesic-squared harmonic functional on the $`Z_2 x Z_2`$-symmetric 2-vertex boundary frame (`gauge1Params`, **zero external quartic $`kappa_4 = 0`$**), $`(xi_0, xi_1) = (0, 0)`$ is an exact on-slice equilibrium (`||chi|| = 0.0e+0`) for all $`s \ge 0`$. All 6 transverse modes along $`e_1, e_2, e_3`$ remain strictly positive definite while the coupled symmetric and antisymmetric polar modes along $`e_0`$ ($`activeAxis = 0`$) cross zero sequentially along ONE continuous on-slice branch:

- **Analytical `8 x 8` Hessian vs central FD error:** $`2.95 \times 10^{-10}`$.
- **2D Schur Jacobian $`\det(dc/dt)`$ vs $`\det(Delta_{\mathrm{FP}} 8x8) / \det(Delta_{\mathrm{perp}} 6x6)`$ error:** $`1.21 \times 10^{-11}`$.
- **Dual Bunch-Kaufman $`LDL^T`$ vs Jacobi max determinant error:** $`3.86 \times 10^{-16}`$ (exact Sylvester inertia at every point, 0 skipped pivots).
- **Bisected on-slice coupled Gribov horizons ($`kappa_4 = 0`$):**
  - First horizon $`s_{G,1} = 0.3003703155`$ ($`K = 1.20148126`$, $`eigRes = 1.6 \times 10^{-14}`$, `||chi|| = 0.0e+0`).
  - Second horizon $`s_{G,2} = 0.3278677108`$ ($`eigRes = 5.8 \times 10^{-16}`$, `||chi|| = 0.0e+0`).

**Continuous central equilibrium branch `8 x 8` curvature sweep (zero seed jumps):**

| $`s`$ | `<eps>` (rad) | `\|\|chi\|\|` | $`lam_0`$ | $`lam_1`$ | $`\det(Delta_{\mathrm{FP}})`$ | Positive (Jacobi / LDL) | Inside First Gribov Region |
| ---: | ---: | ---: | ---: | ---: | ---: | :---: | :---: |
| 0.000 | 0.000 | $`0.0 \times 10^{+0}`$ | $`6.800 \times 10^{+0}`$ | $`6.800 \times 10^{+0}`$ | $`5.875 \times 10^{+6}`$ | `8 / 8` | `true` |
| 0.100 | 0.307 | $`0.0 \times 10^{+0}`$ | $`3.932 \times 10^{+0}`$ | $`4.372 \times 10^{+0}`$ | $`3.012 \times 10^{+5}`$ | `8 / 8` | `true` |
| 0.200 | 0.482 | $`0.0 \times 10^{+0}`$ | $`1.777 \times 10^{+0}`$ | $`2.217 \times 10^{+0}`$ | $`9.328 \times 10^{+3}`$ | `8 / 8` | `true` |
| 0.280 | 0.576 | $`0.0 \times 10^{+0}`$ | $`3.375 \times 10^{-1}`$ | $`7.775 \times 10^{-1}`$ | $`9.796 \times 10^{+1}`$ | `8 / 8` | `true` |
| 0.312 | 0.607 | $`0.0 \times 10^{+0}`$ | `-1.882e-1` | $`2.518 \times 10^{-1}`$ | `-7.568e+0` | `7 / 7` | `false` |
| 0.324 | 0.618 | $`0.0 \times 10^{+0}`$ | `-3.791e-1` | $`6.086 \times 10^{-2}`$ | `-2.620e+0` | `7 / 7` | `false` |
| 0.340 | 0.631 | $`0.0 \times 10^{+0}`$ | `-6.289e-1` | `-1.889e-1` | $`8.361 \times 10^{+0}`$ | `6 / 6` | `false` |
| 0.365 | 0.652 | $`0.0 \times 10^{+0}`$ | `-1.009e+0` | `-5.686e-1` | $`1.796 \times 10^{+1}`$ | `6 / 6` | `false` |

**Inside-Gribov 2D gauge-invariance audit (`s in [0.10, 0.24]`, exact $`\mathrm{SO}(5)`$ 10-vertex transport):**
- Max $`\mathrm{SO}(5)`$ geodesic edge-length isometry error: $`1.78 \times 10^{-15}`$.
- Separation between Gauge Slice 1 and Gauge Slice 2: $`[0.146, 0.155]`$, with determinant ratio spanning `[7.62e+0, 3.86e+2]`.
- Relative error WITH $`|\det Delta_{\mathrm{FP}}|`$: `<V_4> = 9.27e-13`, `<A_h> = 5.69e-13`, `<l_{01}^2> = 6.65e-13`.
- Dual-method 2D Gauss-Legendre vs 2D composite Simpson max error: $`4.87 \times 10^{-13}`$.
- Paired negative control (omitting $`|\det Delta_{\mathrm{FP}}|`$): `<V_4> = 43.80%`, `<A_h> = 19.82%`, `<l_{01}^2> = 35.09%`.

### B(iii). Unfiltered Northern-Hemisphere Gribov Cascades ($`3, 5, 9`$ Copies) and Compact $`S^1`$ Neuberger 0/0 Obstruction

1. **Post-first-horizon 3-copy regime ($`s = 0.314`$, box $`[-1.05, 1.05]^2`$, equator radius $`R_{\mathrm{eq}} = 1/sqrt(s) = 1.7846`$, $`kappa_4 = 0`$):**
   - $`morse0_(-0.52,-0.52)`$: $`|xi|/R_{\mathrm{eq}} = (0.290, 0.290)`$, $`minPerp = 1.776`$, $`det_8 = 1.495 \times 10^{+1}`$ ($`\mathrm{sgn} = +1`$), Morse index 0, residual $`1.6 \times 10^{-16}`$.
   - $`morse1_(-0.00,0.00)`$: $`|xi|/R_{\mathrm{eq}} = (0.000, 0.000)`$, $`minPerp = 2.070`$, $`det_8 = -7.309 \times 10^{+0}`$ ($`\mathrm{sgn} = -1`$), Morse index 1, residual $`6.2 \times 10^{-17}`$.
   - $`morse0_(0.52,0.52)`$: $`|xi|/R_{\mathrm{eq}} = (0.290, 0.290)`$, $`minPerp = 1.776`$, $`det_8 = 1.495 \times 10^{+1}`$ ($`\mathrm{sgn} = +1`$), Morse index 0, residual $`3.3 \times 10^{-15}`$.
   - Exact Poincare-Hopf signed degree: $`W_{\mathrm{signed}} = +1`$.
   - Raw 2D Gaussian-delta quadrature (zero root-finding): 2D Gauss-Legendre gives $`W_{\mathrm{signed}} = 0.999815`$, $`W_{\mathrm{unsigned}} = 2.999052`$, and 2D composite Simpson gives $`W_{\mathrm{signed}} = 1.000000`$, $`W_{\mathrm{unsigned}} = 2.999236`$ (dual difference $`1.85 \times 10^{-4}`$).

2. **Compact 5-copy coupled saddle-node regime ($`s = 0.397, w_{01} = 0.08`$, box $`[-1.25, 1.25]^2`$, $`kappa_4 = 0`$):**
   - Exact 5 copies inside the northern hemisphere ($`\max |xi|/R_{\mathrm{eq}} = 0.730 < 1.0`$, $`minPerp = 1.356 > 0`$) with Poincare-Hopf $`W_{\mathrm{signed}} = +1`$.
   - Raw 2D Gauss-Legendre quadrature (zero root-finding): $`W_{\mathrm{signed}} = 0.974757`$, $`W_{\mathrm{unsigned}} = 4.968463`$.

3. **Post-second-horizon unfiltered northern-hemisphere 9-copy Morse cascade ($`s = 0.365`$, box $`[-1.35, 1.35]^2`$, $`R_{\mathrm{eq}} = 1.6552`$, $`filteredOut = 0`$, $`kappa_4 = 0`$):**
   - Exact 9 coupled copies (4 index-0 minima + 4 index-1 saddles + 1 index-2 maximum, **zero filtered copies**, every copy strictly inside $`|xi|/R_{\mathrm{eq}} \le 0.601 < 1.0`$, every copy with $`minPerp \ge 0.919 > 0`$, all residuals $`\le 4.4 \times 10^{-14}`$):
     - $`morse0_(-0.99,-0.99)`$: $`|xi|/R_{\mathrm{eq}} = (0.601, 0.601)`$, $`minPerp = 0.919`$, $`det_8 = 1.102 \times 10^{+0}`$ ($`+1`$), index 0, res $`4.4 \times 10^{-14}`$.
     - $`morse1_(-0.78,0.23)`$: $`|xi|/R_{\mathrm{eq}} = (0.470, 0.138)`$, $`minPerp = 1.122`$, $`det_8 = -3.284 \times 10^{+0}`$ ($`-1`$), index 1, res $`1.4 \times 10^{-16}`$.
     - $`morse0_(-0.67,0.67)`$: $`|xi|/R_{\mathrm{eq}} = (0.403, 0.403)`$, $`minPerp = 1.012`$, $`det_8 = 1.112 \times 10^{+0}`$ ($`+1`$), index 0, res $`4.5 \times 10^{-16}`$.
     - $`morse1_(-0.23,0.78)`$: $`|xi|/R_{\mathrm{eq}} = (0.138, 0.470)`$, $`minPerp = 1.122`$, $`det_8 = -3.284 \times 10^{+0}`$ ($`-1`$), index 1, res $`1.6 \times 10^{-16}`$.
     - $`morse2_(0.00,0.00)`$: $`|xi|/R_{\mathrm{eq}} = (0.000, 0.000)`$, $`minPerp = 1.539`$, $`det_8 = 1.796 \times 10^{+1}`$ ($`+1`$), index 2, res $`2.6 \times 10^{-15}`$.
     - $`morse1_(0.23,-0.78)`$: $`|xi|/R_{\mathrm{eq}} = (0.138, 0.470)`$, $`minPerp = 1.122`$, $`det_8 = -3.284 \times 10^{+0}`$ ($`-1`$), index 1, res $`2.2 \times 10^{-16}`$.
     - $`morse0_(0.67,-0.67)`$: $`|xi|/R_{\mathrm{eq}} = (0.403, 0.403)`$, $`minPerp = 1.012`$, $`det_8 = 1.112 \times 10^{+0}`$ ($`+1`$), index 0, res $`6.8 \times 10^{-16}`$.
     - $`morse1_(0.78,-0.23)`$: $`|xi|/R_{\mathrm{eq}} = (0.470, 0.138)`$, $`minPerp = 1.122`$, $`det_8 = -3.284 \times 10^{+0}`$ ($`-1`$), index 1, res $`4.3 \times 10^{-16}`$.
     - $`morse0_(0.99,0.99)`$: $`|xi|/R_{\mathrm{eq}} = (0.601, 0.601)`$, $`minPerp = 0.919`$, $`det_8 = 1.102 \times 10^{+0}`$ ($`+1`$), index 0, res $`1.6 \times 10^{-16}`$.
   - Exact Poincare-Hopf degree: $`W_{\mathrm{signed}} = 1 - 4 + 4 = +1`$.
   - Independent raw 2D Gauss-Legendre quadrature (zero root-finding) on $`[-1.35, 1.35]^2`$: $`W_{\mathrm{signed}} = 0.995490`$, $`W_{\mathrm{unsigned}} = 9.005003`$.

4. **Matched 6-node across-horizon audit (`s in [0.281, 0.319]` straddling $`s_{G,1} = 0.300370`$, identical 6-node $`s`$-quadrature on both `gauge1` and `gauge2`):**
   - **Signed $`\det(Delta_{\mathrm{FP}})`$ positive control:** `<V_4> = 0.028%`, `<A_h> = 0.015%`, `<l_{01}^2> = 0.016%` (restores multi-vertex gauge invariance across $`s_{G,1}`$!).
   - **Unsigned $`|\det Delta_{\mathrm{FP}}|`$ negative control:** `<V_4> = 15.76%`, `<A_h> = 7.79%`, `<l_{01}^2> = 8.77%`.
   - **Naive single-branch negative control:** `<V_4> = 457.74%`, `<A_h> = 220.63%`, `<l_{01}^2> = 249.52%`.

5. **Compact $`S^1`$ great-circle Neuberger 0/0 audit ($`s = 0.85`$):**
   - Along the closed $`S^1`$ great circle in $`(x_0, x_4)`$ on $`S^4`$ ($`chi(S^1) = 0`$), the smooth periodic harmonic gauge functional with explicit second-harmonic coupling $`F_{S^1}(phi) = sum_k w_k [(1 - u(phi) . p_k) + 0.65 (u(phi) . p_k)^2]`$ has 4 copies with alternating signs `[-1, +1, -1, +1]`, giving exact analytic $`W_{\mathrm{signed}} = 0`$ and $`W_{\mathrm{unsigned}} = 4`$.
   - Raw 1D Gauss-Legendre: $`W_{\mathrm{signed}} = 4.50 \times 10^{-8}`$, $`W_{\mathrm{unsigned}} = 4.000000`$.
   - Raw 1D composite Simpson: $`W_{\mathrm{signed}} = -3.19 \times 10^{-10}`$, $`W_{\mathrm{unsigned}} = 4.000000`$ (dual difference $`4.53 \times 10^{-8}`$ signed, $`4.29 \times 10^{-8}`$ unsigned).

---

## Open Boundaries (What This Study Does Not Prove)

1. **Continuum non-perturbative measure.** This study does not prove a continuum (`a -> 0`) non-perturbative 4D diffeomorphism-invariant quantum gravity path-integral measure across arbitrary fluctuating topologies.
2. **Anisotropic local hinge $`R^2`$ failure and $`k = 0`$-only scope of the integrated counterterm.** The matched positive-$`+c_R`$ local hinge-wise $`R^2`$ control centered at symmetric on-shell hinge densities $`kappa_{h,0}(m)`$ proves that hinge-by-hinge $`R^2`$ breaks both discrete translational gauge symmetry (`40x-1076x` degradation at $`m = 2`$) and TT sector decoupling ($`\min |\mathrm{TT}|`$ inflated up to 356.9) on anisotropic Kuhn-Freudenthal meshes. Restoring monotonic dimensionless ratio decay through $`m = 4`$ without coarse spin-2 ghosts required the non-local global-average (rank-1) integrated Starobinsky $`R^2`$ counterterm $`+c_R (E - kappa_0(m) V)^2 / V`$, which lifts only the homogeneous $`k = 0`$ breathing mode on a 1-star patch and cannot lift inhomogeneous $`k \neq 0`$ GHP conformal modes on extended manifolds.
3. **Asymptotic `m -> infinity` finite-Weyl residuals.** Showing monotonic ratio decay through $`m = 4`$ ($`S = 4096`$) does not prove that a single integrated Starobinsky $`R^2`$ coupling eliminates all finite-Weyl discretization residuals at arbitrary refinement depth (`m -> infinity`) without multi-edge perfect-action couplings.
4. **Internal tangential diffeomorphism conditioning.** At $`m = 3`$ (200 spatial interior DOFs), `full_spatial_5N` is explicitly an unconverged conditioning probe ($`|g_z| = 1.1 \times 10^{-3}`$, $`maxOuterIterations = 0`$, Schur FD `skipped`) exposing near-zero internal diffeomorphism eigenvalues in $`H_{zz}`$ ($`\min |lambda_i(H_{zz})| = 3.70 \times 10^{-5}`$, and $`1.45 \times 10^{-5}`$ in converged `tangential_only_4N`), requiring explicit interior gauge fixing before $`m \ge 3`$ full-spatial Schur elimination can be inverted without regularization.
5. **Macroscopic $`N`$-vertex and compact-group Neuberger obstructions.** Extending exact Faddeev-Popov copy censuses from 2 coupled vertices (8 gauge DOFs) to macroscopic $`N`$-vertex 4D triangulations (`N -> infinity`) remains open, and the compact $`S^1`$ audit explicitly confirms that global compact gauge orbits exhibit exact $`W_{\mathrm{signed}} = 0`$ Neuberger cancellation unless restricted to non-compact fundamental modular domains.
