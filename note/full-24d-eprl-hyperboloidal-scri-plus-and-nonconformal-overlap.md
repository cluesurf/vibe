# Full 24D Lorentz EPRL Hyperboloidal Scri^+ and Non-Conformal D_4 Overlap

## Epistemic Scope

This dossier records the mathematical definitions, constructive Lean `4.35.0` theorems, deterministic cross-language Rust and TypeScript computations, and negative-control verification gates for the `v2.20.0` gravity and geometry module `full-24d-eprl-hyperboloidal-scri-plus-and-nonconformal-overlap`.

- **Tier A (constructive Lean `4.35.0` theorems in `code/proof/Vibe/Full24DEPRLHyperboloidalScriPlusAndNonConformalOverlap.lean`):**
  1. `thm_f24s_sl2c_24d_thimble_jacobian_and_two_simplex_regge_action`: Proves the gauge-fixed `SL(2, C)^4` real dimension `24 = 4 * 6` and half-dimension exponent `12 = 24 / 2`, exact `lambda^{-12}` Cauchy-thimble scaling (`lam^12 * f24sThimbleEnvelope detJ lam = detJ * (2 pi)^12` and doubling ratio `1 / 4096`), and 2-simplex glued Regge action additivity with exact bulk deficit angle identity `aBulk * (theta1 + theta2) + aBulk * (2 pi - (theta1 + theta2)) = aBulk * (2 pi)`.
  2. `thm_f24s_hyperboloidal_scri_plus_characteristics_and_bondi_mass_loss`: Proves exact Zenginoğlu conformal vanishing `Omega(S) = 0` at `scri^+` (`Omega(rho) = 1 - (rho / S)^2 > 0` for `0 <= rho < S`), exact outgoing-only characteristics `c_in(S) = 0` and `c_out(S) = 4 > 0` with `-c_in(rho) * c_out(rho) = Omega(rho)^2`, non-increasing Bondi-Sachs mass rate `dM_B / du = -newsSq / (4 pi) <= 0`, strict mass decay for `E_rad > 0`, and exact energy conservation `(M_B(u_1) - M_B(u_0)) + E_rad = 0`.
  3. `thm_f24s_nonconformal_vierbein_spin4_unitarity_and_gw_identity`: Proves exact `Spin(4) = SU(2)_L x SU(2)_R` edge-connection unitarity (`det = 1` on both chiral blocks) on general anisotropic vierbeins, exact conformal reduction of the anisotropic `D_4` Wilson weight `(3/2) vNormSq - (1/2) trGInv`, `gamma_5`-Hermiticity compatibility, and the exact curved Ginsparg-Wilson identity `g5 * D_ov + D_ov * g5 = a * D_ov * g5 * D_ov` in any associative unital ring.
  4. `thm_f24s_pure_weyl_ricci_flat_separation_and_a2_scaling`: Proves the 4D Weyl-squared curvature decomposition `C^2 = K - 2 Ric^2 + (1 / 3) R^2`, exact transverse-traceless anisotropic shear reduction `C^2 = 4 (phi00 - phi11)^2 + 16 phi01^2 > 0` at `R = 0`, exact conformal-shear Ricci cancellation `6 |grad sigma|^2 - 2 |grad phi|^2 = 0`, and algebraic isolation of `(c_R, c_W)` across pure-Weyl and pure-Ricci backgrounds.
  5. `thm_f24s_quantum_gravity_uv_completion_tier_c_honesty`: Formalizes the exact boundary separating the four verified finite-system gravity closures from full infinite-triangulation background-independent 4D quantum gravity UV completion, global nonlinear 3+1D Einstein-PDE well-posedness to `scri^+`, and continuum `a -> 0` Seeley-DeWitt limits on arbitrary curved 4-manifolds.
- **Tier B (deterministic Rust and TypeScript computations verified to `< 1e-9` parity):**
  - Full 24-real-dimensional non-factorized `SL(2, C)^4` EPRL spin-foam integration (`g_5 = I` gauge-fixed, all 24 real Lie-algebra coordinates integrated simultaneously via 48D Cranley-Patterson-shifted Korobov quasi-Monte Carlo with 5-stratum Veach MIS and holomorphic Lefschetz-thimble contour deformation carrying the exact `24 x 24` complex Jacobian determinant `det(dz/dy)` at every sample point), plus live 2-simplex gluing (`Delta_4^{(1)} U_tau Delta_4^{(2)}`) over consecutive internal half-integer bulk spins `j_bulk`.
  - Live Zenginoğlu hyperboloidal compactification `r = rho / Omega(rho)` with `Omega(rho) = 1 - (rho / S)^2` reaching `scri^+` literally at `rho = S` (`Omega(S) = 0`), evolving quadrupole (`l = 2`) radiation with 4th-order `D_4`-Symanzik and 2nd-order `Z^3` schemes, verifying exact outgoing-only characteristics, zero back-reflection compared against finite-radius Dirichlet and Sommerfeld box controls, monotonic Bondi-Sachs mass loss, exact energy conservation, 3D `scri^+` angular isotropy, and `l = 0` Birkhoff annihilation.
  - Live arbitrary non-conformal curved 4D `D_4` lattice Neuberger overlap operator `D_ov(g)` on the `L = 4` (`128`-site, `dim = 512`) periodic `D_4` torus with anisotropic diagonal metric `g_{mu nu} = e^{2 sigma} diag(1, 1, e^{2 phi}, e^{-2 phi})` and exact non-Abelian `Spin(4)` edge links, establishing both the zero-Ricci pure-Weyl family (`R = 0`, `C^2 > 0`) and the mixed Ricci-plus-Weyl family (`R != 0`, `C^2 > 0`) with clean separation of `a_1(R)` and `a_2(C^2)`.
- **Tier C (explicitly open boundaries):**
  - Infinite-triangulation background-independent 4D quantum gravity UV completion (arbitrary triangulations with unbounded bulk face count and non-perturbative sum over complexes), global nonlinear 3+1D Einstein-PDE well-posedness and Bondi-mass positivity up to `scri^+`, and continuum `a -> 0` curved Seeley-DeWitt heat-kernel extraction across arbitrary non-analytic 4-manifolds remain explicitly open.

## Part 1: Full 24D Non-Factorized Lorentz EPRL Integral and 2-Simplex Gluing

All 24 real Lie-algebra coordinates `(u_1, v_1, ..., u_4, v_4)` of `(g_1, g_2, g_3, g_4) in SL(2, C)^4` (`g_5 = I` gauge-fixed) are integrated simultaneously with zero 1D+23D Gaussian factorization. Each of the 10 coherent-state `CP^1` face kernels is evaluated holomorphically by an exact Feynman-Schur 1D contour integral over `u = v - 2 i arctan(gamma)` (verified to `< 1e-11` against direct 2D `S^2` quadrature), while the 24D group integral is deformed onto an orientation-preserving (`det(T_re) > 0`) holomorphic Lefschetz thimble `z(y) = T_re y + i g_tet(v(y)) v(y)` inside a pole-free tube envelope with the exact complex `24 x 24` Jacobian determinant `det(dz/dy)` computed at every point. Sampling uses a deterministic 48D Cranley-Patterson-shifted Korobov lattice (`N = 5090` total points in full mode across 4 matched 24D Gaussian strata plus 1 isotropic 24D exponential tail stratum with exact Veach balance-heuristic MIS weights).

Across the geometric boundary (`gamma = 0.70`, `area_base = 2.75`, `area_side = 1.00`, `exactGammaRegge = -0.541212`, `saddleRapidity = 1.064278`, `exactRapidityErr = 1.425473e-10`, `hessianDetAbs = 2.959989`, `thimbleAvgPhase = 0.562592`, `meanAbsJacobianDet = 0.355085`) on `lambda in {4, 8, 12, 16}`:

| `lambda` | `|A_+(lambda)|` | `arg(A_+)` | `|A_-(lambda)|` | `Re(A_full)` | `lambda^{12} |A_+|` | Non-Closure `lambda^{12} |A_nc|` |
| --- | --- | --- | --- | --- | --- | --- |
| `4` | `9.149042e-3` | `2.856886` | `4.033292e-2` | `-3.295887e-3` | `1.534954e+5` | `1.989992e+6` |
| `8` | `2.074075e-6` | `0.967226` | `1.485269e-6` | `2.038063e-6` | `1.425293e+5` | `5.946794e+5` |
| `12` | `1.330024e-8` | `-1.280352` | `1.212809e-8` | `7.289831e-9` | `1.185863e+5` | `5.289851e+3` |
| `16` | `4.265844e-10` | `2.831734` | `3.996439e-10` | `-7.908065e-10` | `1.200728e+5` | `1.140017e+1` |

Key 24D EPRL and 2-simplex gluing observables from `results-full.json`:

| Observable | Verified Value (`results-full.json`) | Threshold |
| --- | --- | --- |
| Live 24D power-law slope (`lambda in {4, 8, 12, 16}`) | `-12.199480` | within `< 3%` of `-12.0` |
| Slope relative error from `-12.0` (`slopeRelErrFromNeg12`) | `0.016623` (`1.66%`) | `< 0.03` |
| Extracted Regge oscillation frequency (`freqExtracted`) | `-0.542775` | matches `-0.541212` |
| Regge frequency relative error (`freqRelErr`) | `0.002888` (`0.29%`) | `< 0.015` |
| Two-orientation cosine match error (`twoOrientationCosineRelErr`) | `0.035596` (`3.56%`) | `< 0.05` |
| Cauchy contour deformation invariance (`tau = 1.0` vs `0.85`) | `0.010086` (`1.01%`) | `< 0.02` |
| Non-closure defect (`tilt = 1.15` rad) / `Re(S_*)` | `1.793580` / `-1.483517` | `> 1.0` / `< -1.0` |
| Non-closure `lambda^{12}` decay factor (`lam = 4 -> 16`) | `1.745581e+5` (`174,558x`) | `> 100x` |
| 2-Simplex exact glued dihedral sum (`theta_1 + theta_2`) | `1.927259` (`0.837821 + 1.089438`) | Schlafli err `2.888703e-10` |
| 2-Simplex extracted stationary-phase peak (`extractedPeakThetaExt`) | `1.925503` | `peakThetaRelErr = 9.108035e-4` (`0.091%`) |
| 2-Simplex flat vs curved deficit (`0` vs `0.35` vs `0.60`) | `9.990423e-23` vs `7.494479e-23` vs `3.983809e-23` | suppression ratio `2.507756` |

In the 2-simplex gluing sector (`Delta_4^{(1)} U_tau Delta_4^{(2)}`), two distinct Lorentzian 4-simplices (`areaSide1 = 0.50`, `areaSide2 = 29/60 = 0.483333`) share a bulk tetrahedron `tau` whose bulk face spin `j_bulk` is summed over 7 consecutive half-integer spins centered at `jBulkCenter = 80.0` (`lam_glue = 60`). Each simplex amplitude `A_v^{(1)}(j_bulk)` and `A_v^{(2)}(j_bulk)` is computed live by full 24D holomorphic thimble integration. By Schlafli's identity (`schlafliIdentityErr = 2.888703e-10`), the summed amplitude peaks constructively at `extractedPeakThetaExt = 1.925503`, recovering the exact glued dihedral sum `1.927259` to `0.091%`, and drops monotonically by `2.51x` as non-zero bulk deficit curvature `epsilon_bulk = 0.35` and `0.60` introduces destructive Regge phase interference.

## Part 2: Asymptotic Scri^+ Zenginoğlu Hyperboloidal Conformal Compactification

Using Zenginoğlu hyperboloidal coordinates `(tau, rho)` with `r = rho / Omega(rho)`, `Omega(rho) = 1 - (rho / S)^2`, `S = 4.0`, and `t_end = 15.0`, the outer grid shell `rho = S` is literally future null infinity `scri^+` (`omegaAtScri = 0`, `cInAtScri = 0`, `cOutAtScri = 4.0`). Because the ingoing characteristic speed vanishes identically at `rho = S`, no artificial outer boundary condition is imposed and outgoing quadrupole (`l = 2`) radiation exits `scri^+` smoothly without spurious reflection. The literal Bondi news `N(u) = lim_{rho -> S} partial_tau Psi` drives exact Bondi-Sachs mass loss `dM_B / du = -(1 / 4 pi) |N(u)|^2 <= 0`:

| Scheme and Radial Grid `nRho` | `M_B(0)` | `M_B(t_end)` | `Delta M_B` | `E_rad(scri^+)` | Conservation Rel Err | Max Flux Law Err | Monotone | Back-Reflection Ratio | Peak News `|N|` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `D_4` 4th-order (`nRho = 80`) | `1.019678313` | `1.000000000` | `-1.967831e-2` | `1.968063e-2` | `1.175045e-4` | `6.747551e-4` | `true` | `1.015535e-13` | `1.080589` |
| `D_4` 4th-order (`nRho = 160`) | `1.019682136` | `1.000000000` | `-1.968214e-2` | `1.968228e-2` | `7.202213e-6` | `1.375278e-4` | `true` | `0.000000e+0` | `1.075315` |
| `D_4` 4th-order (`nRho = 320`) | `1.019682381` | `1.000000000` | `-1.968238e-2` | `1.968239e-2` | `4.446457e-7` | `3.286643e-5` | `true` | `0.000000e+0` | `1.074960` |
| `Z^3` 2nd-order (`nRho = 80`) | `1.019561787` | `1.000000004` | `-1.956178e-2` | `1.956178e-2` | `3.200018e-8` | `4.201276e-4` | `false` | `2.196046e-7` | `1.134220` |
| `Z^3` 2nd-order (`nRho = 160`) | `1.019651732` | `1.000000012` | `-1.965172e-2` | `1.965172e-2` | `5.456241e-9` | `1.197333e-4` | `true` | `6.305701e-7` | `1.093926` |
| `Z^3` 2nd-order (`nRho = 320`) | `1.019674698` | `1.000000003` | `-1.967470e-2` | `1.967470e-2` | `4.713924e-10` | `3.178398e-5` | `true` | `1.629087e-7` | `1.079852` |

Key hyperboloidal `scri^+` findings from `results-full.json`:

- **Exact zero back-reflection vs finite-radius box controls:** On the `D_4` 4th-order hyperboloidal grid (`nRho = 320`), the back-reflection energy ratio is identically `0` (`< 1e-12`), whereas a truncated finite-radius Dirichlet box reflects `dirichletBoxReflectionRatio = 1.003334` (`~100%`) and a finite-radius 1st-order Sommerfeld box still reflects `sommerfeldBoxReflectionRatio = 1.433776e-4`.
- **Bondi-Sachs mass-loss law and energy conservation:** On `d4Order4N256`, the Bondi mass decreases strictly monotonically from `1.019682381` to `1.000000000`, matching radiated `scri^+` energy `eRadScri = 1.968239e-2` with `energyConservationRelErr = 4.446457e-7` (`< 1e-6`) and pointwise flux-law error `3.286643e-5`.
- **4th-order convergence, 3D `scri^+` angular isotropy, and `l = 0` Birkhoff null:** `D_4`-Symanzik attains radial news convergence order `d4ConvergenceOrder = 3.984035` vs `z3ConvergenceOrder = 2.114990` for cubic `Z^3`. On the 3D compactified `scri^+` grid (`L = 21` in full mode), `D_4`-Symanzik reduces axis-vs-diagonal angular anisotropy to `d43dScriAnisotropy = 0.158322` vs `z33dScriAnisotropy = 0.308708` (`d4OverZ3IsotropyGain = 1.949871x`). The spherical `l = 0` Birkhoff control vanishes to machine precision (`birkhoffL0QuadrupoleNull = 5.009014e-17`).

## Part 3: Non-Conformal Curved 4D D_4 Lattice Neuberger Overlap

On the periodic 4D `D_4` torus (`L = 4`, `nSites = 128`, `hilbertDim = 512`, `m_0 = 1.0`, `t_hk = 0.65`), we generalize from conformal backgrounds to the genuinely non-conformal anisotropic diagonal metric `g_{mu nu}(x) = e^{2 sigma(x)} diag(1, 1, e^{2 phi(x)}, e^{-2 phi(x)})` with `sigma(x) = epsSigma (cos(k x_0) + cos(k x_1))` and `phi(x) = epsPhi (cos(k x_0) - cos(k x_1))` (`k = 2 pi / L`). Exact vierbeins `e_a^mu(x)`, anisotropic `D_4` Wilson weights `(3/2) ||e_a^mu d_mu||^2 - (1/2) Tr(g^{-1})`, and exact non-Abelian `Spin(4) = SU(2)_L x SU(2)_R` edge connections `Omega_{x, x+e}` are assembled into the `512 x 512` curved Wilson-Dirac operator `H_W(g)` (with exact Fourier block decomposition verified directly against the full position-space operator: `blockEquivErr = 1.130367e-14` on pure-Weyl and `1.244875e-14` on mixed Ricci+Weyl) and Neuberger overlap `D_ov(g) = I + gamma_5 sgn(H_W(g))`.

### Case A: Pure-Weyl Zero-Ricci Family

Solving `int sqrt(g) R d^4 x = 0` for `epsSigma(epsPhi)` at every shear amplitude `epsPhi` produces a strictly non-conformal zero-integrated-Ricci background with `pureWeylMaxAbsIntR = 2.542411e-14`, vanishing linear `O(h)` slope (`pureWeylLinearHSlope = -5.329071e-13`), nonzero non-Abelian `Spin(4)` plaquette commutator `[Omega_p1, Omega_p2]`, and clean quadratic `a_2(C^2)` scaling:

| `epsPhi` | `epsSigma` | `int sqrt(g) R` | `int sqrt(g) C^2` | Unitarity Err | Plaquette `||Omega_p - I||` | Non-Abelian Commutator | Curved GW Err | Total `Delta Tr` | Pure `Delta_spin Tr` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.00` | `0.000000` | `0.000000e+0` | `0.000000` | `0.000000e+0` | `0.000000` | `0.000000` | `2.872359e-14` | `0.000000` | `0.000000` |
| `0.02` | `0.011546` | `-1.332268e-14` | `2.495668` | `4.440892e-16` | `0.044481` | `0.001910` | `3.328104e-14` | `0.010699` | `0.003845` |
| `0.04` | `0.023086` | `-1.620926e-14` | `10.006610` | `4.440892e-16` | `0.089056` | `0.007623` | `3.720276e-14` | `0.042606` | `0.015216` |
| `0.06` | `0.034613` | `1.643130e-14` | `22.604645` | `4.440892e-16` | `0.133707` | `0.017101` | `3.446593e-14` | `0.095159` | `0.033631` |
| `0.08` | `0.046123` | `1.776357e-15` | `40.409468` | `4.440892e-16` | `0.178415` | `0.030299` | `3.341863e-14` | `0.167457` | `0.058307` |
| `0.10` | `0.057608` | `-2.542411e-14` | `63.588655` | `4.440892e-16` | `0.223165` | `0.047158` | `3.455622e-14` | `0.258305` | `0.088194` |

### Case B: Mixed Ricci and Weyl Separation (`R != 0` and `C^2 > 0`)

Across 7 independent mixed `(epsSigma, epsPhi)` backgrounds combined with the pure-Weyl family, two-invariant regression `Delta Tr = c_R int sqrt(g) R + c_W int sqrt(g) C^2` separates Einstein-Hilbert `a_1(R)` from Weyl-squared `a_2(C^2)` cleanly while maintaining exact curved Ginsparg-Wilson chirality (`maxGwErr <= 3.666862e-14`, `maxNonAbelianCommutator = 0.061312` at `epsSigma = 0.08, epsPhi = 0.08`):

- **Pure-Weyl total `a_2(C^2)` fit:** `pureWeylA2C2Slope = 0.004068` (`4.067870e-3`), `pureWeylA2C2R2 = 0.999761` (`> 0.999`), linear `O(h)` slope `-5.329071e-13`.
- **Pure-Weyl isolated `Spin(4)` curvature `a_2(C^2)` fit:** `pureWeylSpinA2C2Slope = 0.001391` (`1.390876e-3`), `pureWeylSpinA2C2R2 = 0.999047` (`> 0.999`).
- **Joint mixed Ricci-plus-Weyl regression:** `mixedJointCR = 0.015723` (`1.572298e-2`), `mixedJointCW = 0.004130` (`4.129941e-3`), `mixedJointR2 = 0.999807` (`> 0.999`), agreeing with the independent pure-Weyl `c_W` to `mixedVsPureWeylCWRelDiff = 0.015259` (`1.53%`).

## Verification and Cross-Language Parity Summary

- **Lean `4.35.0`:** `Vibe.Full24DEPRLHyperboloidalScriPlusAndNonConformalOverlap` checks with zero warnings and zero errors, proving all 5 `thm_f24s_*` headline theorems constructively without `sorry`, `axiom`, `admit`, `opaque`, `native_decide`, or `open Classical`.
- **Zero-Dependency Rust Crate (`code/compute/physics/full-24d-eprl-scri-overlap-rust/`):** `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, deterministic `BTreeMap` only, `cargo test` and `cargo test --release` pass (`4/4`), producing frozen `results-full.json` (`4369.3 ms`) and `results-smoke.json` (`3001.6 ms`).
- **Fail-Closed Verifier (`test/verify/full-24d-eprl-hyperboloidal-scri-plus-and-nonconformal-overlap.ts`):** Verifies `< 1e-9` TS-vs-Rust cross-language parity across every Part 1, Part 2, and Part 3 field, enforces Lean static hygiene, open-source leak scanning, and verbatim dossier synchronization, and kills `10/10` live perturbed-computation negative-control mutants via `runMutantSuite` in both full and `--allow-smoke` modes.
