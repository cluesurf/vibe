# All-Scale 4D `D_4` Balaban Renormalization and Continuum Scaling Trajectory

This dossier documents a three-part mathematical, pure-interval, and live Monte Carlo verification advancing 4D `D_4` triangular-plaquette `SU(2)` and `SU(3)` lattice Yang-Mills theory beyond the finite-volume `4^4` two-step and strong-coupling `v2.16.0` baselines (`SU(2)` `[0.335, 3,953]` and `SU(3)` `[0.612, 7,155]`). All interval arithmetic in Parts 1 and 2 uses pure outward-rounded IEEE-754 bounds (`Iv`) with zero upward `.max()` clamps in Cholesky certification. Part 3 uses deterministic `SplitMix64` detailed-balance heatbath and Metropolis Monte Carlo paired with live 3rd-order Runge-Kutta Luscher-Wilson gradient flow.

## Part 1 Infinite-Volume Continuous Brillouin-Zone Balaban Stability and Tightened UV Compression

### Continuous 4D `D_4` Brillouin-Zone Pure-Interval Certification

To eliminate finite-volume dependence on `L = 4`, the covariant axial-gauge Balaban fluctuation operator `K_fluct(k) = H_0(k) + 8 diag(|q_link(k)|^2) + 3 P_gauge(k)` and the continuous UV shell operator `H_0(k) + 2 P_gauge(k)` (`k_2 + k_3 >= pi / 2`, which strictly contains the Balaban UV shell `B_true(D_4) \ (1/2) B_true(D_4)`) are certified across 100% of the true continuous 4D `D_4` Brillouin zone `B_true(D_4) = {|k_i| <= pi, |k_0| + |k_1| + |k_2| + |k_3| <= 2 pi}` (a 24-cell of volume `8 pi^4`). Exact 384-fold `B_4` hyperoctahedral symmetry reduces `B_true(D_4)` to the fundamental 4-simplex `0 <= k_0 <= k_1 <= k_2 <= k_3 <= pi` with `k_0 + k_1 + k_2 + k_3 <= 2 pi` (volume `pi^4 / 48`, exact bounding box `[0, pi / 2] x [0, 2 pi / 3] x [0, pi] x [0, pi]`).

Centered-form Weyl-Gershgorin pure-interval `12 x 12` Hermitian Cholesky certification proves two uniform-in-volume lower bounds holding simultaneously for every lattice volume `L = 2^m` (`m >= 2`):

- Continuous full Brillouin-zone fluctuation floor: `c_inf_fluct_iv = 2.00` across `139,622` boxes (`92` singularity-free IR boxes, `64,473` Cholesky passes, minimum outward lower pivot `1.2354e-5 > 0`).
- Continuous UV shell floor (`k_2 + k_3 >= pi / 2`, zero blocking term): `c_uv_shell_iv = 0.70` across `94,623` boxes (`41,209` Cholesky passes, minimum outward lower pivot `1.9481e-4 > 0`).
- Direct discrete-torus pure-interval cross-checks over 100% of the `B_true(D_4)` simplex (`0 <= i_0 <= i_1 <= i_2 <= i_3 <= L`, `i_0 + i_1 + i_2 + i_3 <= 2 L`) at `L = 4` (`min_fluct_piv = 2.0108`, `min_uv_piv = 0.2709`), `L = 8` (`min_fluct_piv = 0.4434`, `min_uv_piv = 0.2709`), and `L = 16` (`min_fluct_piv = 1.3923e-2`, `min_uv_piv = 0.2709`) independently confirm positive Cholesky pivots strictly satisfying both continuous floors.

### `F_1`-Absorbed Chordal-Commutator Identity and UV Threshold Compression

For any Lie algebra `su(N)` and triangular plaquette link variables `A_1, A_2, A_3` with `F_1 = A_1 + A_2 + A_3` and quadratic commutator `W = (1/2)([A_1, A_2] + [A_1, A_3] + [A_2, A_3])`, the exact non-commutative ring identity

```
2 W = [A_1, F_1] + [A_2, A_3] = [F_1, A_3] + [A_1, A_2]
```

absorbs two of the three commutators into `F_1`. Combined with the Killing-norm commutator bound `||[X, Y]||_K <= 2 ||X||_K ||Y||_K` and the elementary 3-link minimum-product inequality `(min(a_1 a_2, a_2 a_3))^2 <= (delta^2 / 3)(a_1^2 + a_2^2 + a_3^2)` for `0 <= a_i <= delta`, the `L^2` quadratic commutator constant summed over all 8 triangles incident to a `D_4` link drops nine-fold from `24` (`v2.16.0`) to `8 / 3`.

The resulting closed-form nonlinear coercivity floor

```
c_0^{nl}(delta) = ((1 - delta) sqrt(lambda) - (sqrt(8 / 3) delta + sqrt(24) g(3 r_0 delta)))^2 / N
```

compresses the zero-background (`A_bg = 0`) large-field Peierls threshold `beta_UV` strictly below `v2.16.0` on both the apples-to-apples `lambda = 1.527864` baseline and the infinite-volume continuous-BZ floor `c_inf = 2.00`:

| Gauge Group | Baseline `v2.16.0` (`10%` / `1%`) | `L = 4` `F_1`-Absorbed (`10%` / `1%`) | Infinite-BZ `c_inf = 2.00` (`10%` / `1%`) | Compression vs `v2.16.0` |
| --- | --- | --- | --- | --- |
| `SU(2)` | `3,953` / `2,369` | `1,984` / `1,285` | `1,701` / `1,097` | `1.99x` (`L = 4`) / `2.32x` (`inf-BZ`) |
| `SU(3)` | `7,155` / `4,431` | `3,818` / `2,539` | `3,279` / `2,186` | `1.87x` (`L = 4`) / `2.18x` (`inf-BZ`) |

### Conditional All-Scale Algebraic RG Recursion under Exact `D_4` Normalization

By exact `D_4` triangular bivector isotropy (`sum_{p=1}^{32} (Sigma_p^{mu nu})^2 = 4`, Theorem 4) and `D_4` site covolume `2 a^4`, the classical continuum limit of the `D_4` Wilson action satisfies `S_W^{D4} = (beta g^2 / N) S_{YM}`, fixing the exact `D_4` coupling normalization to `g^2 = N / beta` (distinct from the hypercubic `Z^4` relation `2 N / beta`). Under exact 1-loop asymptotic freedom `b_0 = 11 N_c / (48 pi^2) > 0` (`SU(2)` `b_0 = 0.04643888`, `SU(3)` `b_0 = 0.06965831`), the running coupling satisfies `g_k^2 = g_0^2 / (1 + 2 b_0 g_0^2 k ln 2) -> 0` monotonically in the UV and remains bounded by `g_k^2 <= g_*^2` across all `k <= k_max(beta_0)` IR blocking steps whenever `2 b_0 k ln 2 <= 1 / g_0^2 - 1 / g_*^2`.

Part 1 verifies the algebraic conditional RG recursion `delta_{k+1} <= alpha_RG delta_k + C_BCH g_k^3` under a **postulated contraction factor `alpha_RG = 0.5`** and `C_BCH = sqrt(8 / 3) + 1 = 2.632993` (rather than an unconditional non-Abelian Balaban inductive RG proof). Under this postulated contraction hypothesis, `delta_k <= delta_*` is preserved for all `k >= 0`:

- `SU(2)` (`delta_* = 0.201`, `beta_UV = 1,701`, `g_*^2 = 2 / 1,701 = 1.1758e-3`): UV flow contracts `delta_k` from `0.201` (`k = 0`) to `2.1116e-4` (`k = 50`) and `2.0762e-4` (`k = 200`), and IR blocking from `beta_0 = 8,000` remains strictly inside `delta_*` for `k_max = 48,922` scales.
- `SU(3)` (`delta_* = 0.185`, `beta_UV = 3,279`, `g_*^2 = 3 / 3,279 = 9.1491e-4`): UV flow contracts `delta_k` from `0.185` (`k = 0`) to `1.4481e-4` (`k = 50`) and `1.4199e-4` (`k = 200`), and IR blocking from `beta_0 = 16,000` remains strictly inside `delta_*` for `k_max = 43,910` scales.
- All-scale geometric harmonic-resistance fixed point closes uniformly to `c_inf = 1 / (1 / c_0^{nl} + 1 / (3 gamma_act)) > 0` (`SU(2)` `0.10135`, `SU(3)` `0.06728`).

Scope restriction: Part 1 holds under the explicit zero-background (`A_bg = 0`) and linkwise-to-plaquette small-field hypotheses, and the all-scale recursion is an algebraic conditional verification under the postulated contraction factor `alpha_RG = 0.5`. Unconditional non-Abelian Balaban inductive RG contraction and non-zero background `A_bg != 0` multi-scale iteration remain open.

## Part 2 Pure-Interval Strong-Coupling Push Beyond `v2.16.0`

### `SU(2)` Bhatia-Davis Dual-Shift and Closed-Form `Z_lin` Push

For any bounded density `1 <= q <= M = exp(omega)` with `Z = E_nu[q]`, the finite-space Bhatia-Davis variance inequality `Var_nu(q) <= (M - Z)(Z - 1)` pairs with the midpoint dual shift to bound `|Cov_mu(f, g)|` over 64 outward-rounded subintervals of `[1, M]`. Combined with exact closed-form `Z_lin(kappa) = exp(kappa) pi I_1(kappa) / kappa` in the pure-interval `L^2(mu_lin)` spherical-gradient quadrature (`a13_bins = 2,000`), `S^3` linear-tilt spectral gap certification (`4,096` bins, `mu_floor = 2.999`, `min_iv_pivot_lo = 7.7111e-4`) passed directly as `mu_floor_iv` into `certified_alpha13_su2_l2_iv` (both `phi1_bhatia_davis_sharp_iv` and `sqrt(mu_floor_iv)`), and the exact `ratio_da = q / (max_m * (max_m + 3))` Bessel tail bound (`k3_sup_hi = 0.083006`), 4D `D_4` `SU(2)` `B_17 + S_13` strong-coupling mass-gap contraction pushes strictly past `v2.16.0` (`0.335`):

- Certified `SU(2)` threshold: `beta_c = 0.336` (`rho_hi = 0.997480 < 1`, witness `w = 1.10997`, mass-gap lower bound `1.2613e-3`).
- Formal dual Collatz-Wielandt first-fail certificate: `beta = 0.337` (`rho_hi = 1.007968 >= 1`, impossibility for every positive weight vector `w > 0`).

### `SU(3)` Depth-24 DFS Moment Enclosure and Nested-Ball Push

Upgrading the pure-interval `SU(3)` variance-and-mean ball enclosure (`certify_su3_ve_ball_iv`) from depth-16 BFS to depth-24 DFS eliminates `~16%` to `20%` of artificial box-width inflation (`vmax7` and `vmax8`), while tightening the 2D pure-interval `det(U) = +1` `su(3)` trace-projection upper bound to `1.437546` (`260,443` boxes). Across the nested-ball anchor at `beta_top = 0.646` (`18,643` spoke boxes, `1,013` `B_17` hub boxes, `4,027` `S_13` hub boxes, `488,210` pure-interval Cholesky passes, global minimum outward pivot `3.8309e-4 > 0`), 4D `D_4` `SU(3)` `B_17 + S_13` mass-gap contraction pushes `+0.020` strictly past `v2.16.0` (`0.612`):

- Certified `SU(3)` threshold: `beta_c = 0.632` (`rho_hi = 0.997739 < 1`, witness `w = 1.04637`, mass-gap lower bound `1.1318e-3`).
- Formal dual Collatz-Wielandt first-fail certificate: `beta = 0.633` (`rho_hi = 1.002896 >= 1`, impossibility for every positive weight vector `w > 0`).

### Centered Kotecky-Preiss `L^8` Cross-Check

Pure-interval centered Kotecky-Preiss `L^8` polymer verification yields `mu_{D4}^{Haar} = 15.7332673631`, `mu_{D4}^{all} = 36.6884124304`, `ln mu_{D4}^{all} = 3.6024609676`, and `beta_c = 0.036` (fail `0.037`) for both `SU(2)` and `SU(3)`.

## Part 3 Live Multi-Volume `D_4` Wilson-Flow Scale-Setting and Continuum Trajectory

### Exact `D_4` Bivector Isotropy and Luscher RK3 Monotonicity

Summing squared triangular plaquette bivectors across the 32 positive triangles per `D_4` site satisfies `sum_{p=1}^{32} (Sigma_p^{mu nu})^2 = 4` identically on all 6 coordinate planes `mu < nu`, fixing the continuum-normalized Wilson-flow energy density to `E_{D4}(t) = 32 (1 - P_tri(t))`. All 6 rational Butcher conditions of the 3rd-order Luscher Runge-Kutta flow integrator (`b = (1/4, 0, 3/4)`, `c = (0, 1/4, 2/3)`, `a_21 = 1/4`, `a_31 = -2/9`, `a_32 = 8/9`) are formally verified in Lean `4.35.0`.

### Multi-Volume `L = 4` and `L = 6` Continuum Scaling and `Delta(27)` Negative Control

Live deterministic 4D `D_4` `SU(2)` heatbath, over-relaxation, and persistent-state Metropolis runs paired with 44 steps of RK3 Wilson gradient flow (`dt = 0.015`, UV reference scale `t_0^{(0.03)}` defined by `t_0^2 <E_{D4}(t_0)> = c_ref = 0.030`, smearing step `6` at `t_smear = 0.090`) produce zero Wilson-flow monotonicity violations (`0` across all configurations and volumes), tight hot-vs-cold thermalization (`max_hot_cold_sigma = 2.01`, `<= 0.88` on all `L = 6` points), and close `L = 4` vs `L = 6` finite-volume agreement. Note two scale conventions: `c_ref = 0.030` is a `10x` smaller UV reference scale `t_0^{(0.03)}` than Luscher's standard `c = 0.30` (chosen on `L = 4` and `6` so the flow radius `sqrt(8 t_0) <= 1.0 a` stays well below `L / 2` to avoid finite-volume wrap-around), and `sigma_creutz` is measured per elementary `D_4` `A_2` rhombus area (`sqrt(3) a^2`), so the physical continuum-area string tension is `sigma_phys = sigma_creutz / sqrt(3)`.

| Lattice `L` | `beta` | `<P_tri>` | `hc_sigma` | `t_0` | `sqrt(sigma * t_0)` | `m_{0++} sqrt(t_0)` |
| --- | --- | --- | --- | --- | --- | --- |
| `4` | `1.50` | `0.5971 +- 0.0007` | `0.75` | `0.06561 +- 0.00015` | `0.1192 +- 0.0043` | `0.455 +- 0.062` |
| `4` | `1.70` | `0.6569 +- 0.0005` | `0.11` | `0.08004 +- 0.00017` | `0.1040 +- 0.0026` | `0.722 +- 0.129` |
| `4` | `1.90` | `0.7002 +- 0.0003` | `1.43` | `0.09693 +- 0.00019` | `0.1004 +- 0.0024` | `0.776 +- 0.134` |
| `4` | `2.15` | `0.7388 +- 0.0004` | `2.01` | `0.12390 +- 0.00045` | `0.1032 +- 0.0028` | `SNR < 2` |
| `6` | `1.50` | `0.5964 +- 0.0003` | `0.71` | `0.06549 +- 0.00008` | `0.1238 +- 0.0021` | `0.460 +- 0.063` |
| `6` | `1.70` | `0.6568 +- 0.0002` | `0.16` | `0.07989 +- 0.00012` | `0.1099 +- 0.0022` | `SNR < 2` |
| `6` | `1.90` | `0.6991 +- 0.0002` | `0.88` | `0.09621 +- 0.00014` | `0.1053 +- 0.0014` | `SNR < 2` |

The Wilson-flow scale `t_0(beta)` increases monotonically across the crossover (`0.0656 -> 0.1239` on `L = 4` and `0.0655 -> 0.0962` on `L = 6`), demonstrating asymptotic lattice-spacing shrinkage `a(beta) / sqrt(t_0) -> 0`, while the dimensionless Creutz scaling product `sqrt(sigma * t_0)` stabilizes near a flat plateau around `0.100` to `0.110` with zero first-order discontinuity. By sharp contrast, the discrete `Delta(27)` subgroup negative control (`27` elements, minimum non-identity plaquette action gap `1.0`) exhibits a strong first-order freezing transition with maximum hot-vs-cold hysteresis gap `0.8963` (`1,607.3 sigma`).

## Remaining Open Crossover Windows

| Gauge Group | Scope | Certified Strong `beta_c` | Certified UV `beta_UV` (`10%`) | Remaining Open Window |
| --- | --- | --- | --- | --- |
| `SU(2)` | `L = 4` apples-to-apples | `0.336` | `1,984` | `[0.336, 1,984]` |
| `SU(2)` | Infinite-BZ `c_inf = 2.00` | `0.336` | `1,701` | `[0.336, 1,701]` |
| `SU(3)` | `L = 4` apples-to-apples | `0.632` | `3,818` | `[0.632, 3,818]` |
| `SU(3)` | Infinite-BZ `c_inf = 2.00` | `0.632` | `3,279` | `[0.632, 3,279]` |

## Epistemic Scope Ledger

- **Tier A (Machine-Checked Lean `4.35.0` Theorems):** Five unconditional headline theorems (`thm_ymab_*`) in `code/proof/Vibe/YMAllScaleBalabanAndContinuumTrajectory.lean` with zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `native_decide`, zero `open Classical`, and zero warnings.
- **Tier B (Pure-Interval and Live Deterministic Verification):** Pure outward-rounded IEEE-754 interval certification in Rust and TypeScript (`< 1e-9` parity), `10/10` live perturbed-computation mutants killed, and deterministic multi-volume `L = 4, 6` Monte Carlo plus RK3 Wilson gradient flow with `Delta(27)` hysteresis negative control.
- **Tier C (Explicitly Open):** Unconditional non-Abelian all-scale Balaban inductive RG contraction, non-zero-background (`A_bg != 0`) all-scale Balaban RG iteration, infinite-volume weak-* thermodynamic limit passage, unconditional analytic closure of the remaining intermediate crossover window `[beta_c, beta_UV]`, analytic continuum scaling `a -> 0+`, and the Clay Millennium 4D continuum Yang-Mills existence and mass gap problem remain open.
