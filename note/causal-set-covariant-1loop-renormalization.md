# Lorentz-Invariant 4D Causal-Set 1-Loop UV Renormalization

## 1. Scientific Problem and Resolution

Constructing an `SO^+(3,1)`-covariant 1-loop renormalized scalar `phi^4` scattering amplitude on a discrete 4D causal set (`N` uniformly sprinkled events in a 4D Alexandrov diamond `D_T` at density `rho = N / V_4(T)`) faces three classic obstructions:

1. **Lorentzian lightcone UV divergence without Euclidean compactness.** Along the 4D null cone `tau -> 0` with `t > 0`, the subtraction factor `cos(omega t) - 1 = -2 sin^2(omega t / 2)` does not vanish. Consequently, naively subtracting `B(0)` from an unregulated single-mass bubble `B(s)` leaves both a Hasse-link `delta(sigma)` divergence and a `1 / tau^2` lightcone divergence that explode with `N`.
2. **Hasse-link near-lightcone hole in Johnston's massive resolvent.** Because Johnston's resolvent Pauli-Villars difference `K_m - K_{M_1} = ((M_1^2 - m^2)/rho) K_{M_1} K_m` annihilates `n = 0` Hasse links identically, and `E[n] = rho (pi/24) tau^4` places most pairs with `tau <= 2 rho^(-1/4)` into `n = 0`, the bare Johnston half-retarded difference `K_s^J = (1/2) K_{PV1}^J` exhibits a `7.2x` bulk mean shortfall (`9.14e-3` vs continuum `K_s^{PV1} = (1/2) K_R^{PV1}` mean `6.55e-2`, RMS error `5.83e-2`) across `8,383` interior bulk pairs (`d_ord >= 0.45`, `0.05 <= tau/T <= 0.45`, including `4,091` `n = 0` links) at `N = 1,024`.
3. **Finite-diamond Sorkin-Johnston (SJ) IR/boundary mismatch.** On a finite 4D diamond `D_T`, the SJ state `W_SJ = (-i Delta)_+ = (1/2)|i Delta| - (i/2) Delta` (with `Delta = K_R - K_A`) acts as a cavity vacuum with IR cutoff `~2 pi / T` and sharp-boundary non-Hadamard reflections (Fewster and Verch 2012). Even when built from the exact-coordinate Bessel tail plus discrete link weight on `N = 1,024`, the positive `PV1` difference `A_1^{SJ}(m) - A_1^{SJ}(M_1)` falls `5.5x` below the infinite-volume Minkowski `PV1` Hadamard difference (`+6.85e-2`) at `m T = 0.8`.

We resolve the lightcone divergence and diagnose and bypass the latter two obstructions at 1-loop on flat 4D Minkowski diamonds by combining three ingredients in Minkowski signature `(-, +, +, +)` with Fourier convention `e^{-i p . x} = e^{+i p^0 t - i p . x}`:

1. **Epstein-Glaser timelike causal splitting.** Writing Johnston's retarded propagator as `K_R(x) = +(1/(2 pi)) theta(t) delta(tau^2) - (m/(4 pi tau)) theta(t - r) J_1(m tau)` and `Delta(x) = K_R(x) - K_A(x)` (`K_R(x) = theta(t) Delta(x)`), the positive-frequency Wightman function is `W(x) = A_1(x) - (i/2) Delta(x)` with `A_1(tau) = (m/(8 pi tau)) Y_1(m tau)`. The 1-loop causal commutator is strictly supported inside the lightcone:
   `W(x)^2 - W(-x)^2 = -2 i A_1(x) Delta(x)`.
   For every future-timelike 4-momentum `p` (`p^0 > 0`, `p^2 = -s < 0`), `int d^4 x e^{-i p . x} W(-x)^2 = 0`, so `B_F(p) = +i int d^4 x e^{-i p . x} D_F(x)^2` reduces (`i * (-2 i) = +2`) to a purely timelike integral with zero spacelike pairs and zero `i epsilon` prescription:
   `B_causal(p) = +2 \int_{t > 0, r < t} d^4 x e^{-i p . x} A_1^{PV}(tau) K_R^{PV}(tau)`,
   which converges in the ordered limit `T -> infinity`, `M_1, M_2 -> infinity` to exact Peskin-Schroeder `Re B_F(s) + i Im B_F(s)` with `Im B_F(s) = +(beta(s) / (16 pi)) theta(s - 4 m^2)` for all `0 <= s < (m + M_1)^2`.
2. **Factorized order-interval single-particle propagators via the asymptotic 4D lightcone Gamma posterior.** In 4D Minkowski space, the Alexandrov order-interval count `n = |I(j, i)|` has Poisson mean `lambda = rho (pi / 24) tau^4` (and `Binomial(N - 2, lambda / N)` under fixed-`N` sprinkling). Near the lightcone (`tau << t`), the angularly integrated 4D geometric measure `d^4 x = 2 pi r dt d(tau^2) ~ lambda^(-1/2) dlambda` induces the asymptotic conjugate posterior `lambda | n ~ Gamma(n + 1/2, 1)` (exact in the `tau / T -> 0, N -> infinity` scaling limit). Averaging the two flat-4D Minkowski single-particle double-Pauli-Villars (`PV2`) Bessel propagators separately over `Gamma(n + 1/2, 1)` defines continuum-calibrated order-interval internal propagators `A_1^{Bayes-1/2}(n)` and `K_R^{Bayes-1/2}(n)` depending solely on `(n, rho)` and `(m, M_1, M_2)` (zero coordinates on internal legs and `p = 0`, exact `Aut(C)`-equivariance at `p = 0`). For `p != 0`, external plane-wave phases `e^{-i p . (x_i - x_j)}` use the flat Minkowski embedding coordinates.
3. **Double Pauli-Villars (`PV2`) lightcone smoothing.** Imposing `1 + c_1 + c_2 = 0` and `m^2 + c_1 M_1^2 + c_2 M_2^2 = 0` (`c_1 < 0 < c_2`) cancels the Hasse-link `delta(sigma)`, the `1 / tau^2` lightcone pole, and the `ln(tau)` logarithmic tail simultaneously while leaving `Im B(s) = +beta(s) / (16 pi)` identically independent of `(M_1, M_2)` below the ghost threshold `(m + M_1)^2` and decoupling `Re B_ren(s)` as `O(s / M_1^2)`.

## 2. Reproducible Artifacts

- **Production Rust engine + 13 unit tests (including `T = 96` dual-order `384 vs 512` quadrature check):** `code/compute/physics/causal-set-covariant-1loop-renormalization-rust/src/main.rs`
- **Smoke and full JSON datasets:** `code/compute/physics/causal-set-covariant-1loop-renormalization-rust/data/results-smoke.json`, `code/compute/physics/causal-set-covariant-1loop-renormalization-rust/data/results-full.json`
- **Fail-closed TypeScript verifier (independent DLMF-integral Bessel, Feynman-parameter quadrature, textbook equal-mass Peskin-Schroeder, raw-array summary recomputation, and 12/12 `verifyPayload`-exercising mutants killed):** `test/verify/causal-set-covariant-1loop-renormalization-lab.ts`
- **Lean 4.35.0 formalization (4 headline theorems, zero sorry, zero custom axioms, 12/12 Refuto probes killed):** `code/proof/Vibe/CausalSetCovariantOneLoopRenormalization.lean`

## 3. Verbatim Quantitative Results (`results-full.json`)

### 3.1 Continuum Dual-Method Oracle, IR Limit, and Regulator Decoupling

- Dual-method Bessel `(J_1, Y_1)` series/Hankel vs integral cross-check across `x in [0.25, 22.0]`: max error `5.959e-13`.
- Closed-form 4D timelike Alexandrov diamond overlap `V_ov / V_4 = (1 - u/T)^2 (1 - w/T)^2` vs 3D sphere-overlap quadrature: max relative error `7.863e-16`.
- Infinite-volume IR convergence (`m = 1.0, M_1 = 2.0, M_2 = 2.8, s_cut = 6.5`, exact infinite-volume `(-2.3055e-3, +1.2338e-2)`, converged `384`-pt GL at `T = 96` verified `< 1e-12` vs `512`-pt GL):
  - `T = 3`: rest error `1.223e-2`, boosted `eta = 0.5` error `1.231e-2`
  - `T = 6`: rest error `1.063e-2`, boosted `eta = 0.5` error `1.119e-2`
  - `T = 12`: rest error `6.979e-3`, boosted `eta = 0.5` error `7.824e-3`
  - `T = 24`: rest error `3.809e-3`, boosted `eta = 0.5` error `4.272e-3`
  - `T = 48`: rest error `1.974e-3`, boosted `eta = 0.5` error `2.222e-3`
  - `T = 96`: rest error `1.003e-3`, boosted `eta = 0.5` error `1.130e-3`, sub-threshold `Im(s = 2.0) = +9.18e-5 -> 0`.
- Regulator decoupling at `s = 6.5` as `(M_1, M_2)` doubles from `(2.0, 2.8)` to `(16.0, 22.4)`: `|Re_PV2 - Re_PS|` drops monotonically `9.274e-3 -> 2.528e-3 -> 7.092e-4 -> 1.880e-4` (`O(1 / M_1^2)`), while `|Im_PV2 - Im_PS| = 0.000e0` bit-for-bit across all four regulator scales.

### 3.2 Regime 1 UV-Safe Continuum Scaling (`T = 6.0, m = 0.70, M_1 = 1.40, M_2 = 2.00, mT = 4.2`)

Exact 4D continuum diamond `PV2` values: `B_0 = +5.768e-4`, `s = 1.0: (-2.324e-4, +6.655e-4)`, `s = 2.4: (-8.969e-4, +8.542e-4)`, `s = 3.2: (-1.254e-3, +6.966e-4)`, `s = 4.0: (-1.501e-3, +4.086e-4)`.

| `N` | Ensembles | `Fact-PV2 (alpha=1/2)` max err | `Joint-PV2` max err | `Bayes-1.0` max err | `MV-Plug` max err | `Fact-PV1` max err | `Fact B_0` (zero-coord) | `Unreg B_0` (neg-ctrl) | `Unreg Re_ren(3.2)` |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 512 | 10 | `8.35e-5` | `3.29e-4` | `2.95e-4` | `3.60e-4` | `3.23e-3` | `+6.46e-4` | `-1.77e-2` | `+2.82e-2` |
| 1024 | 10 | `1.07e-4` | `1.24e-4` | `2.83e-4` | `4.70e-4` | `2.27e-3` | `+6.65e-4` | `-3.06e-2` | `+4.77e-2` |
| 2048 | 10 | `5.20e-5` | `6.65e-5` | `2.86e-4` | `3.17e-4` | `1.49e-3` | `+6.32e-4` | `-4.71e-2` | `+7.15e-2` |
| 4096 | 10 | `2.72e-5` | `3.52e-5` | `2.21e-4` | `1.99e-4` | `9.18e-4` | `+6.11e-4` | `-7.23e-2` | `+1.07e-1` |
| 8192 | 8 | `2.48e-5` | `2.78e-5` | `1.65e-4` | `1.29e-4` | `5.57e-4` | `+5.96e-4` | `-1.10e-1` | `+1.58e-1` |
| 16384 | 6 | `8.96e-6` | `1.10e-5` | `1.03e-4` | `7.43e-5` | `3.30e-4` | `+5.86e-4` | `-1.63e-1` | `+2.29e-1` |

- Convergence exponent: `max|err| ~ N^(-0.667)`.
- UV drift slope: `d Re_ren(3.2) / d ln(N) = -8.06e-7` (near-zero UV drift).
- Unregulated single-mass negative control diverges monotonically as `N^(+0.596)`.
- At `N = 16,384`, the asymptotic 4D lightcone posterior (`alpha = 1/2`) beats the volume-prior posterior (`alpha = 1.0`) by `11.5x`, naive `(n + 1/2)^{1/4}` plug-in by `8.3x`, and single-PV (`PV1`) by `36.9x`.

### 3.3 Regime 2 High-`mT` Threshold-Cusp Scaling (`T = 6.0, m = 1.25, M_1 = 2.50, M_2 = 3.50, mT = 7.5`)

Across `N = 4,096 -> 8,192 -> 16,384 -> 32,768` (`4 m^2 = 6.25`, `s in {3.0, 6.8, 9.0, 12.5}`), the factorized `PV2` maximum error collapses monotonically as `5.98e-4 -> 3.64e-4 -> 2.16e-4 -> 9.40e-5` (`alpha = 0.876`), with `N = 32,768` matching finite-diamond `Im B_dia(6.8) = +2.413e-3` vs `+2.407e-3`, `Im B_dia(9.0) = +2.872e-3` vs `+2.858e-3`, and `Im B_dia(12.5)` within `4.63e-5`.

### 3.4 `SO^+(3,1)` Boost Covariance, Elastic-Window Unitarity, and SJ Diagnostics

- **Active `x^1`-axis `SO^+(3,1)` boosts (single deterministic `N = 8,192` realization, full causal-order & interval-count rebuild from scratch):** across `eta in {0.0, 0.5, 1.0, 1.5}` (`gamma in [1.00, 2.35]`), `causal_edge_diff = 0`, `interval_count_diff = 0`, max covariant error `4.555e-17` (hardware-independent `n_chunks = 16`), whereas the fixed-clock negative control (`dt >= 1.0`) violates boost invariance by `6.868e-5` (`1.5e12 x` worse).
- **Boosted external momentum `p(eta)` inside an unboosted diamond (single deterministic `N = 8,192` realization):** across `eta in {0.00, 0.25, 0.50, 0.75}`, the factorized causal-set bubble matches the exact continuum boosted-diamond integral `B_R(p(eta); T)` within `2.48e-5` (`max = 2.471e-5`) at every rapidity.
- **Elastic-window `s`-channel unitarity (`4 m^2 = 1.96 < s < (m + M_1)^2 = 4.41`, identical-scalar `phi^4` normalization `g_R = lambda_R / 2 = 8.0`, `T = M_s / 2`):** elastic unitarity is established via the three-stage sequential limit (`N -> infinity` giving `T_CS -> T_dia`, `T -> infinity` giving `B_dia -> B_inf` with `Im B_dia -> rho_PS` at `O(1/T)` as verified in Section 3.1 up to `T = 96`, and `M_1, M_2 -> infinity` decoupling negative-norm PV ghosts). On the finite `T = 6.0` diamond alone, the overlap envelope and finite-`T` spectral width `2 pi / T` suppress `Im B_dia` below `rho_PS`, giving finite-diamond `|S_dia(3.2)|^2 - 1 = +0.0378` and `|S_dia(4.0)|^2 - 1 = +0.0514` (matched by `T_CS` to `<= 5.88e-4`, `max = 5.872e-4`), converging to `|S_inf|^2 = 1` as `T -> infinity` with `(m + M_1 - sqrt(s)) T >> 2 pi`. In the infinite-volume limit (evaluated directly on analytic `B_inf`), optical theorem and `|S_inf|^2 = 1` hold to `<= 4.44e-16`; free control `g_R = 0` evaluated through the shared `resummed_t_and_s` helper gives `T = 0, |S|^2 = 1`; wrong-sign `-i epsilon` (`B^*`) violates unitarity by `|S|^2 - 1 = 0.0344..0.1240`.
- **Sorkin-Johnston and Johnston resolvent anatomy (`N = 1,024`, `T = 1.0, m = 0.8, M_1 = 2.0, M_2 = 3.2`, `8,383` interior bulk pairs with `d_ord >= 0.45`, `0.05 <= tau/T <= 0.45`):** Johnston `PV1` link annihilation is `0.00e0` bit-for-bit, `PV2` link and height-2 chain annihilation are `<= 4.44e-16`, Myrheim-Volume `(n + 1/2)^{1/4}` plug-in half-retarded kernel `Ks_MV_PV1 = (1/2) K_R^{MV-PV1}` RMS error is `5.90e-4` vs `Ks_J_PV1` RMS error `5.83e-2` (`99x` cleaner; mean `6.52e-2` vs `9.14e-3` against continuum `K_s^{PV1}` `6.55e-2`), and `A_1^{MV-SJ}` reproduces exact-coordinate-tail `A_1^{Cont-SJ}` to `2.25e-4` RMS error (`1.8%`, means `1.24e-2` vs `1.25e-2`) while both sit `5.5x` below infinite-volume positive `PV1` difference `A_1^{Mink,PV1}` (`+6.85e-2`), isolating the finite-diamond IR cavity pathology of naive SJ.

## 4. Scope Boundaries

This study establishes a strictly `SO^+(3,1)`-covariant 1-loop renormalized `s`-channel scalar `phi^4` scattering construction on fixed flat 4D Minkowski causal sets via continuum-calibrated order-interval internal propagators and Epstein-Glaser causal splitting, backed by 4 machine-checked Lean 4.35.0 theorems. Explicitly outside scope:

- **External plane-wave coordinates (`p != 0`):** Only `B_0` (`p = 0`) and the internal single-particle propagators `A_1^{Bayes-1/2}(n)` and `K_R^{Bayes-1/2}(n)` are purely coordinate-free combinatorial invariants; finite-momentum bubbles attach flat Minkowski plane-wave phases `e^{-i p . (x_i - x_j)}` to the external vertices.
- **Sequential triple continuum limit & finite-cutoff artifacts:** Recovering exact Peskin-Schroeder scattering requires the ordered limit `N -> infinity`, `T -> infinity`, `M_1, M_2 -> infinity` (`T^{-1} << m << M_1 < M_2 << rho^{1/4}`), constrained in 4D by `(T / l_0)^4 = 24 N / pi`. At finite `(M_1, M_2)`, negative-norm Pauli-Villars ghosts (`c_1 < 0`) enter above `s >= (m + M_1)^2` and `Re B_ren` carries `O(s / M_1^2)` regulator artifacts; at finite `T`, fixed-diamond boundary effects break boost invariance by `O(1/T)`, smear `4 m^2`, and shift `|S_dia|^2` away from `1` by `O(1/T)`.
- **Flat-Minkowski background presupposition:** `A_1^{Bayes-1/2}(n)` and `K_R^{Bayes-1/2}(n)` bake in flat 4D Minkowski Bessel kernels `(Y_1, J_1)` and the flat Alexandrov volume law `V_4(tau) = (pi/24) tau^4` rather than deriving curved-spacetime propagators dynamically.
- **Beyond 1-loop `s`-channel scalar `phi^4`:** `t`- and `u`-channel crossing symmetry, `s >= 16 m^2` inelastic channels, multi-loop `L >= 2` overlapping-divergence BPHZ renormalization, non-perturbative interacting 4D AQFT / Type `III_1` nets, coordinate-free spacelike Wightman positivity, and dynamical causal-set quantum gravity remain open.
