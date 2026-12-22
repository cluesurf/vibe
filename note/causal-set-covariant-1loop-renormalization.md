# Lorentz-Invariant 4D Causal-Set 1-Loop UV Renormalization

## 1. Scientific Problem and Resolution

Constructing a genuinely `SO^+(3,1)`-covariant 1-loop renormalized scattering amplitude on a discrete 4D causal set (`N` Poisson-sprinkled events in a 4D Alexandrov diamond `D_T`) faces three classic obstructions:

1. **Lorentzian lightcone UV divergence without Euclidean compactness.** Along the 4D null cone `tau -> 0` with `t > 0`, the subtraction factor `cos(omega t) - 1 = -2 sin^2(omega t / 2)` does not vanish. Consequently, naively subtracting `B(0)` from an unregulated single-mass bubble `B(s)` leaves both a Hasse-link `delta(sigma)` divergence and a `1 / tau^2` lightcone divergence that explode with `N`.
2. **Hasse-link near-lightcone hole in Johnston's massive resolvent.** Because Johnston's resolvent Pauli-Villars difference `K_m - K_{M_1} = ((M_1^2 - m^2)/rho) K_m K_{M_1}` annihilates `n = 0` Hasse links identically, and `E[n] = rho (pi/24) tau^4` places most pairs with `tau <= 2 rho^(-1/4)` into `n = 0`, the bare Johnston difference exhibits a `7x` bulk shortfall at moderate `N` (`Ks_J_PV1` RMS `5.83e-2` vs continuum mean `6.55e-2` at `N = 1,024`).
3. **Finite-diamond Sorkin-Johnston (SJ) IR/boundary mismatch.** On a finite 4D diamond `D_T`, the SJ state `W_SJ = (1/2)|i Delta| + (i/2) Delta` acts as a cavity vacuum with IR cutoff `~2 pi / T` and sharp-boundary non-Hadamard reflections (Fewster and Verch 2012). Even when built from exact continuum `Delta_m`, `A_1^{SJ}(m) - A_1^{SJ}(M_1)` falls `5.5x` below the infinite-volume Minkowski Hadamard difference at `m T = 0.8`.

We resolve all three obstructions cleanly by combining three exact ingredients:

1. **Epstein-Glaser timelike causal splitting.** Writing the Wightman function as `W(x) = A_1(x) + (i/2) Delta(x)` with `K_R(x) = theta(t) Delta(x)`, the 1-loop causal commutator is strictly supported inside the lightcone:
   `W(x)^2 - W(-x)^2 = 2 i A_1(x) Delta(x)`.
   For every future-timelike 4-momentum `p` (`p^0 > 0`, `p^2 = -s < 0` in signature `(-, +, +, +)`), the retarded 1-loop bubble reduces to a purely timelike integral with zero spacelike pairs and zero `i epsilon` prescription:
   `B_causal(p) = 2 \int_{t > 0, r < t} d^4 x e^{-i p . x} A_1^{PV}(tau) K_R^{PV}(tau)`,
   which converges as `T -> infinity` to exact Peskin-Schroeder `Re B_F(s) + i Im B_F(s)` with `Im B_F(s) = +(beta(s) / (16 pi)) theta(s - 4 m^2)` for all `0 <= s < (m + M_1)^2`.
2. **Factorized intrinsic single-particle causal-set propagators via the exact 4D lightcone Gamma posterior.** In 4D Minkowski space, the Alexandrov order-interval count `n = |I(j, i)|` is Poisson with mean `lambda = rho (pi / 24) tau^4`. Near the lightcone, the geometric measure `d^4 x ~ (r/2) dt d(tau^2) ~ lambda^(-1/2) dlambda` induces the exact conjugate posterior `lambda | n ~ Gamma(n + 1/2, 1)`. Averaging the two single-particle double-Pauli-Villars (`PV2`) propagators separately over `Gamma(n + 1/2, 1)` defines purely combinatorial single-particle propagators `A_1^{Bayes-1/2}(n)` and `K_R^{Bayes-1/2}(n)` depending solely on `n = |I(j, i)|` and `rho` (zero coordinates, exact `Aut(C)`-equivariance).
3. **Double Pauli-Villars (`PV2`) lightcone smoothing.** Imposing `1 + c_1 + c_2 = 0` and `m^2 + c_1 M_1^2 + c_2 M_2^2 = 0` cancels the Hasse-link `delta(sigma)`, the `1 / tau^2` lightcone pole, and the `ln(tau)` logarithmic tail simultaneously while leaving `Im B(s) = +beta(s) / (16 pi)` identically independent of `(M_1, M_2)` below `(m + M_1)^2` and decoupling `Re B_ren(s)` as `O(s / M_1^2)`.

## 2. Reproducible Artifacts

- **Production Rust engine + 12 unit tests:** `code/compute/physics/causal-set-covariant-1loop-renormalization-rust/src/main.rs`
- **Smoke and full JSON datasets:** `code/compute/physics/causal-set-covariant-1loop-renormalization-rust/data/results-smoke.json`, `code/compute/physics/causal-set-covariant-1loop-renormalization-rust/data/results-full.json`
- **Fail-closed TypeScript verifier (12/12 mutants killed):** `test/verify/causal-set-covariant-1loop-renormalization-lab.ts`
- **Lean 4.35.0 formalization (4 headline theorems, zero sorry, zero custom axioms):** `code/proof/Vibe/CausalSetCovariantOneLoopRenormalization.lean`

## 3. Verbatim Quantitative Results (`results-full.json`)

### 3.1 Continuum Dual-Method Oracle, IR Limit, and Regulator Decoupling

- Dual-method Bessel `(J_1, Y_1)` series/Hankel vs integral cross-check across `x in [0.25, 22.0]`: max error `5.959e-13`.
- Closed-form 4D timelike Alexandrov diamond overlap `V_ov / V_4 = (1 - u/T)^2 (1 - w/T)^2` vs 3D sphere-overlap quadrature: max relative error `7.863e-16`.
- Infinite-volume IR convergence (`m = 1.0, M_1 = 2.0, M_2 = 2.8, s_cut = 6.5`, exact infinite-volume `(-2.3055e-3, +1.2338e-2)`):
  - `T = 3`: rest error `1.223e-2`, boosted `eta = 0.5` error `1.231e-2`
  - `T = 6`: rest error `1.063e-2`, boosted `eta = 0.5` error `1.119e-2`
  - `T = 12`: rest error `6.979e-3`, boosted `eta = 0.5` error `7.824e-3`
  - `T = 24`: rest error `3.809e-3`, boosted `eta = 0.5` error `4.272e-3`
  - `T = 48`: rest error `1.974e-3`, boosted `eta = 0.5` error `2.222e-3`
  - `T = 96`: rest error `1.003e-3`, boosted `eta = 0.5` error `1.131e-3`, sub-threshold `Im(s = 2.0) = +9.18e-5 -> 0`.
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
- UV drift slope: `d Re_ren(3.2) / d ln(N) = -8.06e-7` (zero UV drift).
- Unregulated single-mass negative control diverges monotonically as `N^(+0.596)`.
- At `N = 16,384`, the exact 4D lightcone posterior (`alpha = 1/2`) beats the volume prior (`alpha = 1.0`) by `11.5x`, naive plug-in by `8.3x`, and single-PV (`PV1`) by `36.9x`.

### 3.3 Regime 2 High-`mT` Threshold-Cusp Scaling (`T = 6.0, m = 1.25, M_1 = 2.50, M_2 = 3.50, mT = 7.5`)

Across `N = 4,096 -> 8,192 -> 16,384 -> 32,768` (`4 m^2 = 6.25`, `s in {3.0, 6.8, 9.0, 12.5}`), the factorized `PV2` maximum error collapses monotonically as `5.98e-4 -> 3.64e-4 -> 2.16e-4 -> 9.40e-5` (`alpha = 0.876`), with `N = 32,768` matching `Im B(6.8) = +2.413e-3` vs `+2.407e-3` and `Im B(9.0) = +2.872e-3` vs `+2.858e-3`.

### 3.4 `SO^+(3,1)` Boost Covariance, Unitarity, and SJ Diagnostics

- **Active `SO^+(3,1)` boosts (`N = 8,192`, full causal-order & interval-count rebuild from scratch):** across `eta in {0.0, 0.5, 1.0, 1.5}` (`gamma in [1.00, 2.35]`), `causal_edge_diff = 0`, `interval_count_diff = 0`, max covariant error `2.763e-16`, whereas the fixed-clock negative control (`dt >= 1.0`) violates boost invariance by `6.868e-5` (`2.5e11 x` worse).
- **Boosted external momentum `p(eta)` inside an unboosted diamond (`N = 8,192`):** across `eta in {0.00, 0.25, 0.50, 0.75}`, the factorized causal-set bubble matches the exact continuum boosted-diamond integral `B_R(p(eta); T)` within `2.47e-5` at every rapidity.
- **Sub-threshold elastic unitarity (`g_R = 8.0`, `4 m^2 = 1.96 < s < (m + M_1)^2 = 4.41`):** exact infinite-volume optical theorem and `|S|^2 = 1` hold to `<= 4.44e-16`; free control `g_R = 0` gives `T = 0, |S|^2 = 1`; causal-set resummed `T_CS(s)` matches continuum diamond `T_dia(s)` within `5.87e-4`; wrong-sign `-i epsilon` (`B^*`) violates unitarity by `|S|^2 - 1 = 0.0344..0.1240` (`> 1e14 x` above exact unitarity).
- **Sorkin-Johnston and Johnston resolvent anatomy (`N = 1,024`, `T = 1.0, m = 0.8, M_1 = 2.0, M_2 = 3.2`):** Johnston `PV1` link annihilation is `0.00e0` bit-for-bit, `PV2` link and 2-chain annihilation are `<= 4.44e-16`, `Ks_MV_PV1` RMS is `5.90e-4` vs `Ks_J_PV1` RMS `5.83e-2` (`99x` improvement), and `A_1^{MV-SJ}` reproduces continuum `A_1^{Cont-SJ}` to `2.25e-4` RMS while both sit `5.5x` below infinite-volume `A_1^{Mink}` (`1.24e-2` vs `6.85e-2`), isolating the finite-diamond IR cavity pathology of naive SJ.

## 4. Scope Boundaries

This work establishes a strictly `SO^+(3,1)`-covariant 1-loop renormalized scalar `phi^4` scattering construction on fixed flat 4D Minkowski Poisson causal sets via intrinsic order-interval propagators and Epstein-Glaser causal splitting, backed by machine-checked Lean 4.35.0 algebraic and symmetry theorems. It does not construct multi-loop `L >= 2` overlapping-divergence BPHZ renormalization on causal sets, non-perturbative interacting 4D AQFT / Type `III_1` nets of local algebras, coordinate-free spacelike Wightman positivity without Minkowski embedding, or dynamical causal-set quantum gravity backreaction.
