# Hyperbolic Radion Stabilization and Modular Flavor Fixed Points

This technical dossier documents the exact mathematical, numerical, and formally verified audit of two open dynamical questions on the $`\{3,4,3,4\}`$ hyperbolic 24-cell cusp honeycomb and its finite modular symmetry group $`2T / A_4 / S_4`$:

1. **Part 1 (`FP-05`, `FP-06`):** Exact discrete 1-loop Casimir effective potential and Goldberger-Wise bulk-scalar radion stabilization across cusp shells $`k \in [1, 30]`$ with warp factor $`\lambda_R = 3 + 2\sqrt{2}`$ ($`\eta_0 = \ln \lambda_R = 1.7627471740390861`$), testing whether the electroweak hierarchy depth $`k_{\mathrm{EW}} = 19`$ ($`\Lambda_{\mathrm{IR}}(19) = 6{,}935.54\,\mathrm{GeV}`$) emerges with zero free parameters or requires choosing an $`O(1)`$ natural bulk-scalar parameter pair.
2. **Part 2 (`FP-08`, `FP-09`):** Exact convergent $`q`$-series evaluation of Dedekind $`\eta(\tau)`$, $`2T`$ weight-1 doublets, $`A_4`$ weight-2/4/6 triplets and singlets, and $`S_4`$ weight-2 doublets and triplets ($`< 10^{-12}`$ modular $`S/T`$ covariance across 6 moduli), paired with PMNS and CKM Yukawa texture audits at $`\tau = i`$, $`\tau = \omega`$, near-cusp $`\mathrm{Im}(\tau) \in \{1.5, 2.0, 2.5, 3.0\}`$, and controlled departures $`|\delta\tau| \in \{0.01, 0.03, 0.05, 0.10\}`$, with explicit $`(N_{\mathrm{params}}, N_{\mathrm{obs}}, N_{\mathrm{dof}})`$ counting and negative-control falsification.

All numerical results below are synced verbatim to [`results-full.json`](../code/compute/physics/hyperbolic-radion-flavor-rust/results-full.json), reproduced independently by the zero-dependency Rust crate [`src/main.rs`](../code/compute/physics/hyperbolic-radion-flavor-rust/src/main.rs) ($`0.69\,\mathrm{ms}`$ full release run, 6/6 unit tests) and the strict TypeScript reference [`hyperbolic-radion-and-modular-flavor.ts`](../code/physics/hyperbolic-radion-and-modular-flavor.ts), verified fail-closed to $`< 10^{-9}`$ parity with 10/10 live perturbed-computation mutants killed by [`test/verify/hyperbolic-radion-and-modular-flavor.ts`](../test/verify/hyperbolic-radion-and-modular-flavor.ts), and backed by 5 constructive Lean 4.35.0 theorems in [`HyperbolicRadionAndModularFlavor.lean`](../code/proof/Vibe/HyperbolicRadionAndModularFlavor.lean) (0 warnings, pure `[propext, Classical.choice, Quot.sound]`).

## Executive Verdict

| Frontier Question | Candid Result | Epistemic Tier |
| --- | --- | --- |
| Does pure 1-loop Casimir stabilize the $`\{3,4,3,4\}`$ cusp slab at an interior $`k^* \in (1, 30)`$? | **No.** Minimally coupled scalar and gauge vector collapse monotonically to $`k = 1`$, while Dirac fermion and the combined $`\{1 scalar + 1 Dirac + 1 vector\}`$ potential run away monotonically to $`k \to \infty`$ with zero interior minimum. | **Tier A** (Lean Theorem 1 + exact determinant audit) |
| Does $`k_{\mathrm{EW}} = 19`$ emerge with zero free parameters? | **No** (`zero_free_param_k19 = false`). Pure geometry does not select $`k = 19`$ without a bulk stabilizing sector. | **Tier A / B** (Candid negative result) |
| Does $`k_{\mathrm{EW}} = 19`$ emerge naturally without fine-tuning via discrete Goldberger-Wise stabilization? | **Yes.** Exact discrete Goldberger-Wise bulk-scalar stabilization yields a strict interior minimum $`k^*`$ with positive radion curvature $`V''(k^*) > 0`$ across $`26/30`$ un-tuned grid points and logarithmic $`O(1)`$ sensitivities ($`\vert \partial \ln x^* / \partial \ln \varepsilon_\Phi\vert \approx 1.02`$, $`\vert \partial \ln x^* / \partial \ln(v_0/v_k)\vert \approx 0.45`$ to 0.98) along the $`k^* = 19`$ locus. | **Tier A / B** (Lean Theorems 2, 3 + exact BVP audit) |
| Can exact unbroken $`A_4`$ fixed points $`\tau = i`$ or $`\tau = \omega`$ fit all nonzero fermion masses and mixing? | **No.** At $`\tau = i`$, $`\det M_f(i) = 0`$ forces a massless charged fermion and neutrino spectrum `(0, m, m)` with $`r_\nu = 1`$ (and singular seesaw $`\det M_R(i) = 0`$). At $`\tau = \omega`$, residual $`\mathbb{Z}_3^{ST}`$ symmetry forces $`[H_f, H_\nu] = 0`$, $`[H_u, H_d] = 0`$, $`m_1 = m_2 = m_3 / 2`$ ($`r_\nu = 0`$), $`\sin^2\theta_{13} = 0`$, and $`V_{\mathrm{CKM}} = I_3`$. | **Tier A** (Lean Theorems 4, 5 + exact SVD audit) |
| What is required for viable modular flavor textures? | Small controlled modulus departure $`\delta\tau \neq 0`$ away from $`\tau = i, \omega`$ (or higher-weight extensions) lifts the exact obstructions while keeping $`N_{\mathrm{dof}} = N_{\mathrm{obs}} - N_{\mathrm{params}} > 0`$. However, Kähler-potential normalization ambiguity shifts $`\sin^2\theta_{13}`$ by 0.1393 at $`c_K = 0.25`$ and remains open without a UV Kähler derivation. | **Tier B** (departures) / **Tier C open** (Kähler metric) |

## Constants and $`\{3,4,3,4\}`$ Cusp Geometry

The $`\{3,4,3,4\}`$ 4D hyperbolic honeycomb tiled by 24-cells has exact cusp horosphere warp factor and shell counts matching [`CuspGrowth.lean`](../code/proof/Vibe/CuspGrowth.lean) and [`WarpHierarchyModuliAndEFTClosure.lean`](../code/proof/Vibe/WarpHierarchyModuliAndEFTClosure.lean):

- Warp factor per cusp shell: $`\lambda_R = 3 + 2\sqrt{2} = 5.8284271247461898`$
- Proper radial shell spacing: $`\eta_0 = \ln \lambda_R = 1.7627471740390861`$
- Reduced Planck scale: $`M_{\mathrm{Pl}} = 2.4353232 \times 10^{18}\,\mathrm{GeV}`$
- Canonical electroweak shell depth $`k_{\mathrm{EW}} = 19`$: $`\Lambda_{\mathrm{IR}}(19) = M_{\mathrm{Pl}} \cdot \lambda_R^{-19} = 6{,}935.5445\,\mathrm{GeV}`$
- Exact cusp-shell vertex counts ($`N_{d+4} = 21 N_{d+3} - 51 N_{d+2} + 23 N_{d+1}`$): $`N_1 = 18`$, $`N_4 = 110{,}298`$, $`N_{19} = 9.370272 \times 10^{23}`$

## Part 1: Discrete Casimir and Goldberger-Wise Bulk-Radion Stabilization

### Exact Discrete 1-Loop Casimir Effective Potential

On a finite $`\{3,4,3,4\}`$ cusp slab of depth $`k \in [1, 30]`$, the radial Dirichlet bulk operator $`-\Delta_k + \nu^2`$ is the $`k \times k`$ symmetric positive-definite Toeplitz tridiagonal matrix with diagonal $`d = 2 b + \nu^2`$ and off-diagonal $`-b = -1 / \eta_0^2`$. Writing $`cosh \theta = 1 + (1/2) \eta_0^2 \nu^2`$ ($`u = e^\theta > 1`$), its determinant obeys the exact Chebyshev identity

```text
det(−Δ_k + ν²) = b^k (u^{k+1} − u^{-(k+1)}) / (u − u⁻¹)
```

yielding the exact Casimir decomposition

```text
(1/2) ln det(−Δ_k + ν²) = (k/2) ln(b u) − (1/2) ln(1 − u⁻²) + (1/2) ln(1 − u⁻²⁽ᵏ⁺¹⁾)
```

where the first two terms are bulk cosmological and brane tension counterterms and $`V_{\mathrm{ren}}(k) = (1/2) (-1)^F n_s \ln(1 - u^{-2(k+1)})`$ is the renormalized finite-slab Casimir energy. Multiplying by the warped 4D IR volume factor $`a(k)^4 = \lambda_R^{-4k}`$ and loop normalization $`1 / (16 \pi^2)`$ gives the Goldberger-Rothstein warped 4D Casimir potential $`V_{\mathrm{Cas}}^{4D}(k)`$.

| Species | Spin | $`\nu_{\mathrm{eff}}`$ | `dof` | Sign | Max Det Parity Err | $`V_{\mathrm{raw}}(1)`$ | $`V_{\mathrm{raw}}(19)`$ | $`V_{\mathrm{raw}}(30)`$ | $`V_{\mathrm{ren}}(1)`$ | $`V_{\mathrm{ren}}(19)`$ | $`V_{\mathrm{4D}}(1)`$ | $`V_{\mathrm{4D}}(19)`$ | Interior Min | Runaway Direction |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Minimally coupled scalar | 0 | 2.0 | 1 | $`+1`$ | $`2.13 \times 10^{-14}`$ | 0.76775 | 14.5437 | 22.9624 | $`-1.176 \times 10^{-5}`$ | $`-2.591 \times 10^{-47}`$ | $`-2.744 \times 10^{-7}`$ | $`-2.083 \times 10^{-62}`$ | `false` | `attractive_collapse_to_k_1` |
| Dirac fermion | $`1/2`$ | 0.5 | 4 | $`-1`$ | $`4.44 \times 10^{-15}`$ | 0.22488 | 10.1903 | 16.3208 | $`+6.650 \times 10^{-2}`$ | $`+2.797 \times 10^{-15}`$ | $`+4.755 \times 10^{-6}`$ | $`+3.332 \times 10^{-61}`$ | `false` | `repulsive_runaway_to_k_infty` |
| Gauge vector | 1 | 1.0 | 3 | $`+1`$ | $`1.78 \times 10^{-15}`$ | 0.74538 | 13.0645 | 20.5913 | $`-2.597 \times 10^{-3}`$ | $`-3.601 \times 10^{-28}`$ | $`-2.072 \times 10^{-6}`$ | $`-1.562 \times 10^{-61}`$ | `false` | `attractive_collapse_to_k_1` |
| Combined (`0 + 1/2 + 1`) | all | all | 8 | net 0 | $`\le 2.13 \times 10^{-14}`$ | n/a | n/a | n/a | n/a | n/a | $`+2.408 \times 10^{-6}`$ | $`+1.562 \times 10^{-61}`$ | `false` | `repulsive_runaway_to_k_infty` |

Combined warped 4D Casimir values are $`+2.408395 \times 10^{-6}`$ at $`k = 1`$, $`+1.562095 \times 10^{-61}`$ at $`k = 19`$, and $`+3.231819 \times 10^{-95}`$ at $`k = 30`$. Per-shell Casimir densities $`V_{\mathrm{raw}}(k) / k`$ are likewise strictly monotone across $`k \in [1, 30]`$ for all three species ($`0.76775 \to 0.76541`$ for scalar, $`0.22488 \to 0.54403`$ for Dirac fermion, $`0.74538 \to 0.68638`$ for gauge vector).

### Exact Discrete Goldberger-Wise Bulk-Scalar BVP and Action

Introducing a bulk scalar $`\Phi(z)`$ of mass squared $`m_\Phi^2 = \varepsilon_\Phi (4 + \varepsilon_\Phi)`$ ($`\nu = 2 + \varepsilon_\Phi`$) with UV and IR brane boundary values $`\Phi(0) = v_0`$ and $`\Phi(k) = v_k`$, we decompose the solution around the exact UV-decaying homogeneous mode

```text
Φ(z) = v_0 e^{−ε_Φ η_0 z} + δΦ(z),   δΦ(0) = 0,   δΦ(k) = Δ_k := v_k − v_0 e^{−ε_Φ η_0 k}
```

Rescaling $`\\hat{\psi}(z) = e^{2 \eta_0 (k - z)} \delta\Phi(z)`$ converts the discrete transfer-matched slab action into a well-conditioned symmetric positive-definite tridiagonal linear system $`M_{\mathrm{tilde}} \\hat{\psi} = rhs_{\mathrm{hat}}`$ with zero catastrophic cancellation even at $`k = 30`$ ($`\lambda_R^{-120} \approx 10^{-92}`$). Across the full 30-point scan ($`k \in [1, 30]`$), the Thomas solver achieves:

- Maximum linear BVP residual: $`2.2204 \times 10^{-16}`$
- Maximum relative error against the exact closed-form discrete Goldberger-Wise action: $`5.4539 \times 10^{-15}`$

The exact $`k`$-dependent stabilization potential (subtracting the $`k`$-independent UV brane constant $`(1/2) \varepsilon_\Phi v_0^2`$) is

```text
ΔV_GW(k) = (1/2) e^{−4 η_0 k} [ ((4 + 2 ε_Φ) / (1 − e^{−2 ν η_0 k})) (v_k − v_0 e^{−ε_Φ η_0 k})² − ε_Φ v_k² ]
```

#### Sub-Shell Finite-Volume Discretization Convergence at $`k = 19`$

A naive $`M = 1`$ shell-step finite-volume discretization suffers severe $`O(\eta_0^2)`$ exponential stiffness because $`e^{-4 \eta_0} = \lambda_R^{-4} \approx 8.67 \times 10^{-4}`$ changes by three orders of magnitude across a single shell. Refining each shell into $`M`$ trapezoidal finite-volume sub-steps converges quadratically at $`O(1 / M^2)`$ to the exact transfer-matched IR bracket at $`(k = 19, \varepsilon_\Phi = 0.05, v_0 / v_k = 5.85)`$:

| Discretization | IR Bracket $`V_{\mathrm{IR}}(19)`$ | Absolute Error vs Exact |
| --- | --- | --- |
| Naive coarse finite-volume ($`M = 1`$) | $`+95.767420`$ | 95.773456 |
| Sub-shell finite-volume ($`M = 4`$) | $`+0.237538`$ | 0.243574 |
| Sub-shell finite-volume ($`M = 16`$) | $`+1.620157 \times 10^{-4}`$ | $`6.198112 \times 10^{-3}`$ |
| Sub-shell finite-volume ($`M = 64`$) | $`-5.679518 \times 10^{-3}`$ | $`3.565786 \times 10^{-4}`$ |
| Exact transfer-matched discrete GW | $`-6.036097 \times 10^{-3}`$ | 0 |

### Un-Tuned 30-Point Natural-Parameter Grid Scan

Scanning $`\varepsilon_\Phi \in \{0.02, 0.05, 0.08, 0.10, 0.15, 0.20\}`$ crossed with $`v_0 / v_k \in \{2, 3, 4, 5, 10\}`$ across $`k \in [1, 30]`$ produces strict interior minima ($`k^* \in [2, 29]`$ with $`V''(k^*) = V(k^*+1) - 2 V(k^*) + V(k^*-1) > 0`$) at **26/30** grid points for both $`V_{\mathrm{GW}}`$ and $`V_{\mathrm{tot}} = V_{\mathrm{GW}} + V_{\mathrm{Cas}}^{4D}`$. The remaining 4 points ($`\varepsilon_\Phi = 0.02`$, $`v_0 / v_k \in \{3, 4, 5, 10\}`$) have continuous minima $`x^* \in [29.37, 63.52]`$ beyond the $`k = 30`$ window. Representative un-tuned grid rows:

| $`\varepsilon_\Phi`$ | $`m_\Phi`$ | $`v_0 / v_k`$ | $`x*_{\mathrm{cont}}`$ | $`k^*_{\mathrm{GW}}`$ | $`k^*_{\mathrm{tot}}`$ | $`V''_{\mathrm{tot}}(k^*)`$ | $`\vert \partial \ln x*/\partial \ln \varepsilon_\Phi\vert`$ | $`\vert \partial \ln x*/\partial \ln(v_0/v_k)\vert`$ | $`\Lambda_{\mathrm{IR}}(k^*_{\mathrm{GW}})`$ (GeV) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.02 | 0.2835 | 2 | 17.87 | 18 | 18 | $`1.044 \times 10^{-54}`$ | 1.044 | 1.587 | $`4.042 \times 10^4`$ |
| 0.05 | 0.4500 | 2 | 6.81 | 7 | 7 | $`1.811 \times 10^{-20}`$ | 1.062 | 1.667 | $`1.066 \times 10^{13}`$ |
| 0.05 | 0.4500 | 3 | 11.41 | 12 | 12 | $`3.380 \times 10^{-36}`$ | 1.037 | 0.995 | $`1.585 \times 10^9`$ |
| 0.05 | 0.4500 | 4 | 14.67 | 15 | 15 | $`4.434 \times 10^{-45}`$ | 1.029 | 0.773 | $`8.004 \times 10^6`$ |
| 0.05 | 0.4500 | 5 | 17.20 | 18 | 18 | $`5.010 \times 10^{-55}`$ | 1.025 | 0.659 | $`4.042 \times 10^4`$ |
| 0.05 | 0.4500 | 10 | 25.07 | 25 | 25 | $`2.068 \times 10^{-75}`$ | 1.017 | 0.453 | $`1.769 \times 10^{-1}`$ |
| 0.08 | 0.5713 | 5 | 10.62 | 11 | 11 | $`1.517 \times 10^{-32}`$ | 1.028 | 0.668 | $`9.236 \times 10^9`$ |
| 0.08 | 0.5713 | 10 | 15.54 | 16 | 16 | $`5.912 \times 10^{-48}`$ | 1.019 | 0.456 | $`1.373 \times 10^6`$ |
| 0.10 | 0.6403 | 5 | 8.44 | 9 | 9 | $`1.734 \times 10^{-26}`$ | 1.029 | 0.672 | $`3.138 \times 10^{11}`$ |
| 0.10 | 0.6403 | 10 | 12.38 | 13 | 13 | $`7.449 \times 10^{-39}`$ | 1.020 | 0.458 | $`2.719 \times 10^8`$ |
| 0.15 | 0.7890 | 10 | 8.18 | 9 | 9 | $`5.944 \times 10^{-27}`$ | 1.020 | 0.462 | $`3.138 \times 10^{11}`$ |
| 0.20 | 0.9165 | 10 | 6.10 | 6 | 6 | $`5.030 \times 10^{-16}`$ | 1.020 | 0.465 | $`6.212 \times 10^{13}`$ |

### Exact Natural Goldberger-Wise Locus Landing on $`k_{\mathrm{EW}} = 19`$

No single parameter-free mechanism fixes $`k^* = 19`$. Instead, $`k^* = 19`$ spans an explicit $`O(1)`$ natural band on the logarithmic locus $`x^* = (1 / (\varepsilon_\Phi \eta_0)) \ln((v_0 / v_k) / u_{\mathrm{min}}(\varepsilon_\Phi))`$, where $`u_{\mathrm{min}}(\varepsilon_\Phi) = (4 + \varepsilon_\Phi + \sqrt{\varepsilon_\Phi (4 + \varepsilon_\Phi)}) / (4 + 2 \varepsilon_\Phi)`$:

| Locus Slice | Fixed Parameter | Exact $`k^* = 19`$ Bracket | Midpoint | $`k^*_{\mathrm{GW}}`$ | $`k^*_{\mathrm{tot}}`$ | $`V''_{\mathrm{GW}}(19)`$ | $`V''_{\mathrm{tot}}(19)`$ | $`\vert \partial \ln x*/\partial \ln \varepsilon_\Phi\vert`$ | $`\vert \partial \ln x*/\partial \ln(v_0/v_k)\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fixed_eps_0.05` | $`\varepsilon_\Phi = 0.05`$ | $`v_0/v_k \in [5.4259, 5.9258]`$ | 5.6758 | 19 | 19 | $`2.165 \times 10^{-57}`$ | $`2.345 \times 10^{-57}`$ | 1.023 | 0.609 |
| `fixed_ratio_3` | $`v_0/v_k = 3`$ | $`\varepsilon_\Phi \in [0.03033, 0.03195]`$ | 0.03114 | 19 | 19 | $`9.289 \times 10^{-58}`$ | $`1.109 \times 10^{-57}`$ | 1.032 | 0.978 |
| `fixed_ratio_5` | $`v_0/v_k = 5`$ | $`\varepsilon_\Phi \in [0.04507, 0.04750]`$ | 0.04629 | 19 | 19 | $`1.793 \times 10^{-57}`$ | $`1.973 \times 10^{-57}`$ | 1.024 | 0.658 |
| `fixed_ratio_10` | $`v_0/v_k = 10`$ | $`\varepsilon_\Phi \in [0.06522, 0.06875]`$ | 0.06698 | 19 | 19 | $`3.361 \times 10^{-57}`$ | $`3.541 \times 10^{-57}`$ | 1.018 | 0.455 |

All four slices exhibit $`O(1)`$ naturalness sensitivities (no parametric fine-tuning) and strict positive discrete radion curvature at $`k^* = 19`$ both with and without the 1-loop Casimir term.

### Part 1 Negative Controls

1. **Massless bulk scalar ($`m_\Phi = 0`$, $`\varepsilon_\Phi = 0`$, $`v_0 / v_k = 5`$):** $`\Delta V_{\mathrm{GW}}(k)`$ is strictly positive and strictly decreasing from $`2.7754 \times 10^{-2}`$ at $`k = 1`$ through $`2.1050 \times 10^{-57}`$ at $`k = 19`$ to $`4.3550 \times 10^{-91}`$ at $`k = 30`$, yielding runaway to $`k \to \infty`$ with no interior minimum.
2. **Equal boundary values ($`v_k = v_0 = 1`$):** For $`m_\Phi = 0`$, $`\Phi(z) \equiv v_0`$ identically and $`max_k |\Delta V_{\mathrm{GW}}(k)| = 0.0`$. For massive $`\varepsilon_\Phi = 0.05`$, $`\Delta V_{\mathrm{GW}}(1) = -9.0110 \times 10^{-6}`$ and $`\Delta V_{\mathrm{GW}}(19) = +8.7403 \times 10^{-59}`$, collapsing to the UV boundary $`k^* = 1`$ with zero interior stabilization.
3. **Pure un-tuned 1-loop Casimir:** All three individual bulk species and the combined $`\{1 scalar + 1 Dirac + 1 vector\}`$ potential are strictly monotone with zero interior minimum.

## Part 2: Finite-Group $`2T / A_4 / S_4`$ Modular Flavor Fixed-Point Audit

### Exact Modular Forms and `S / T` Covariance Audit

Using convergent $`q`$-series ($`q = e^{2\pi i \tau}`$, truncated well beyond machine precision so truncation error is $`< 10^{-15}`$), we evaluate Dedekind $`\eta(\tau)`$, the $`2T`$ double-cover weight-1 doublet $`Y^{(1)}_2(\tau) = (u_1(\tau), u_2(\tau))`$, the $`\Gamma_3 \cong A_4`$ weight-2 triplet $`Y^{(2)}_3(\tau) = (Y_1, Y_2, Y_3)`$, weight-4 singlets and triplet $`Y^{(4)}_1, Y^{(4)}_3`$, weight-6 singlet and triplets $`Y^{(6)}_1, Y^{(6)}_{3,1}, Y^{(6)}_{3,2}`$, and $`S_4`$ level-4 weight-2 doublet $`Y^{(2)}_2`$ and triplet $`Y^{(2)}_{3'}`$.

Under the Altarelli-Feruglio $`A_4`$ triplet representation $`\rho_S = (1/3)[[-1, 2, 2], [2, -1, 2], [2, 2, -1]]`$ and $`\rho_T = \mathrm{diag}(1, \omega, \omega^2)`$, the weight-2 automorphy factor is $`(c \tau + d)^2 = \tau^2 = -(-i \tau)^2`$, so $`Y(S \tau) = \tau^2 \rho_S Y(\tau) = (-i \tau)^2 (-\rho_S) Y(\tau)`$ and $`Y(T \tau) = \rho_T Y(\tau)`$. The $`2T`$ weight-1 doublet squares into the $`A_4`$ weight-2 triplet via the exact Veronese map $`(Y_1, Y_2, Y_3) = (u_1^2, -\sqrt{2} u_1 u_2, -u_2^2)`$, automatically enforcing the level-3 constraint $`Y_2^2 + 2 Y_1 Y_3 = 0`$.

| Modulus Point | $`\tau`$ | $`\eta`$ Max Err | $`A_4 Y^{(2)}_3`$ $`S`$ Err | $`A_4 Y^{(2)}_3`$ $`T`$ Err | $`Y_2^2 + 2 Y_1 Y_3`$ Err | $`2T`$ Veronese Err | $`Y^{(4)}_3`$ Max Err | $`Y^{(6)}_3`$ Max Err | $`S_4`$ Max Err |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fixed_tau_i` | $`i`$ | 0.0 | $`4.68 \times 10^{-16}`$ | $`1.78 \times 10^{-16}`$ | $`2.77 \times 10^{-16}`$ | $`1.78 \times 10^{-16}`$ | $`7.17 \times 10^{-16}`$ | $`5.95 \times 10^{-16}`$ | $`3.33 \times 10^{-16}`$ |
| `fixed_tau_omega` | $`-1/2 + i\sqrt{3}/2`$ | $`1.39 \times 10^{-17}`$ | $`5.98 \times 10^{-16}`$ | $`4.58 \times 10^{-16}`$ | $`2.48 \times 10^{-16}`$ | $`1.11 \times 10^{-15}`$ | $`9.99 \times 10^{-16}`$ | $`1.57 \times 10^{-15}`$ | $`2.63 \times 10^{-16}`$ |
| `generic_tau_a` | `0.17 + 1.23 i` | $`1.14 \times 10^{-16}`$ | $`5.00 \times 10^{-16}`$ | $`5.55 \times 10^{-17}`$ | $`1.00 \times 10^{-16}`$ | $`1.85 \times 10^{-16}`$ | $`1.49 \times 10^{-15}`$ | $`2.91 \times 10^{-15}`$ | $`8.90 \times 10^{-16}`$ |
| `generic_tau_b` | $`-0.31 + 1.07 i`$ | $`1.12 \times 10^{-16}`$ | $`5.55 \times 10^{-16}`$ | $`3.55 \times 10^{-16}`$ | $`3.78 \times 10^{-16}`$ | $`6.67 \times 10^{-16}`$ | $`1.18 \times 10^{-15}`$ | $`2.22 \times 10^{-15}`$ | $`1.62 \times 10^{-16}`$ |
| `generic_tau_c` | `0.41 + 1.85 i` | $`1.13 \times 10^{-16}`$ | $`1.11 \times 10^{-15}`$ | $`2.83 \times 10^{-17}`$ | $`8.20 \times 10^{-17}`$ | $`8.88 \times 10^{-16}`$ | $`7.64 \times 10^{-15}`$ | $`2.58 \times 10^{-14}`$ | $`9.16 \times 10^{-16}`$ |
| `near_cusp_im2` | `2 i` | $`2.78 \times 10^{-17}`$ | $`2.24 \times 10^{-15}`$ | $`2.86 \times 10^{-17}`$ | $`4.11 \times 10^{-17}`$ | $`1.55 \times 10^{-15}`$ | $`1.95 \times 10^{-14}`$ | $`1.14 \times 10^{-13}`$ | $`1.33 \times 10^{-15}`$ |

Exact fixed-point values and symmetry zeros verified to machine precision:

- At $`\tau = i`$: $`Y(i) = (1.02253494, -0.74854753, -0.27398741) = Y_1(i) \cdot (1, 1 - \sqrt{3}, -2 + \sqrt{3})`$, with $`|Y^{(4)}_1(i)| = 1.455763`$ and $`|Y^{(6)}_1(i)| = 1.1454 \times 10^{-15}`$ ($`= 0`$ identically).
- At $`\tau = \omega`$: $`Y(\omega) = (0.94867403, -0.47433702 + 0.82157581 i, 0.23716851 + 0.41078791 i) = Y_1(\omega) \cdot (1, \omega, -\omega^2/2)`$, with $`|Y^{(4)}_1(\omega)| = 4.4418 \times 10^{-16}`$ ($`= 0`$ identically) and $`|Y^{(6)}_1(\omega)| = 2.881541`$.

### PMNS and CKM Texture Audits with Explicit Parameter Counting

Every audited texture carries explicit $`(N_{\mathrm{params}}, N_{\mathrm{obs}}, N_{\mathrm{dof}} = N_{\mathrm{obs}} - N_{\mathrm{params}})`$ counts. Fixed-modulus textures count Yukawa couplings only (4 for `L1` Weinberg, 6 for `L2` seesaw, 6 for minimal weight-2 `Q1` quarks). Departed or near-cusp textures add 2 real degrees of freedom for $`(\mathrm{Re} \tau, \mathrm{Im} \tau)`$. Observables are $`N_{\mathrm{obs}} = 9`$ in the lepton sector (3 charged lepton masses, 2 neutrino mass-squared differences, 3 PMNS angles, 1 Dirac CP phase) and $`N_{\mathrm{obs}} = 10`$ in the quark sector (6 quark masses, 3 CKM angles, 1 CKM CP phase).

#### Exact Fixed Points ($`\tau = i`$ and $`\tau = \omega`$)

| Texture | Regime | $`(N_p, N_o, N_{\mathrm{dof}})`$ | $`\vert \det M_f\vert`$ | $`m_\nu / m_3`$ | $`r_\nu = \Delta m^2_{21} / \Delta m^2_{31}`$ | $`\lVert [H_f, H_\nu/d] \rVert_F`$ | $`\sin^2\theta_{13}`$ / $`\vert V_{\mathrm{us}}\vert`$ | Structural Obstruction |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `L1` Weinberg | $`\tau = i`$ | `(4, 9, +5)` | $`1.69 \times 10^{-20}`$ | $`(0, 1, 1)`$ | 1.0000 | $`1.87 \times 10^{-2}`$ | $`s_{13}^2 = 0.759`$ | Exact $`m_e = 0`$ and `(0, m, m)` degeneracy |
| `L1` Weinberg | $`\tau = \omega`$ | `(4, 9, +5)` | $`5.19 \times 10^{-5}`$ | `(0.5, 0.5, 1)` | $`1.46 \times 10^{-16}`$ | $`1.85 \times 10^{-15}`$ | $`s_{13}^2 = 5.55 \times 10^{-32}`$ | Exact $`\mathbb{Z}_3^{ST}`$ commutation, $`\Delta m^2_{21} = 0`$, $`\theta_{13} = 0`$ |
| `L2` Seesaw | $`\tau = i`$ | `(6, 9, +3)` | $`1.69 \times 10^{-20}`$ | singular | 0 | 0 | singular $`M_R`$ | Exact $`\det M_R(i) = 0`$ singular seesaw |
| `L2` Seesaw | $`\tau = \omega`$ | `(6, 9, +3)` | $`5.19 \times 10^{-5}`$ | `(0.486, 0.486, 1)` | $`1.80 \times 10^{-16}`$ | $`4.04 \times 10^{-15}`$ | $`s_{13}^2 = 6.26 \times 10^{-32}`$ | Exact $`\mathbb{Z}_3^{ST}`$ commutation, $`\Delta m^2_{21} = 0`$, $`\theta_{13} = 0`$ |
| `Q1` Minimal W2 | $`\tau = i`$ | `(6, 10, +4)` | $`8.53 \times 10^{-23}`$ | $`m_u/m_t = 6.0 \times 10^{-21}`$ | n/a | $`7.41 \times 10^{-4}`$ | $`\vert V_{\mathrm{us}}\vert = 9.71 \times 10^{-17}`$ | Exact $`m_u = m_d = 0`$ ($`\det M_u = \det M_d = 0`$) |
| `Q1` Minimal W2 | $`\tau = \omega`$ | `(6, 10, +4)` | $`2.77 \times 10^{-7}`$ | $`m_u/m_t = 1.3 \times 10^{-5}`$ | n/a | $`3.66 \times 10^{-16}`$ | $`\vert V_{\mathrm{us}}\vert = 6.94 \times 10^{-17}`$ | Exact $`\mathbb{Z}_3^{ST}`$ commutation forcing $`V_{\mathrm{CKM}} = I_3`$ ($`\vert V_{\mathrm{cb}}\vert = 1.24 \times 10^{-16}`$, $`\vert V_{\mathrm{ub}}\vert = 1.69 \times 10^{-16}`$) |

#### Near-Cusp Regime ($`\tau = i \cdot \mathrm{Im}(\tau)`$) and Controlled Departures ($`\tau = \omega + \delta\tau`$, $`\tau = i + \delta\tau`$)

As $`\mathrm{Im}(\tau)`$ increases along the cusp (`1.5, 2.0, 2.5, 3.0`), $`|q| = e^{-2\pi \mathrm{Im}(\tau)}`$ drops exponentially from $`8.07 \times 10^{-5}`$ to $`6.51 \times 10^{-9}`$. In `Q1`, residual $`T`$ symmetry suppresses CKM off-diagonals like Froggatt-Nielsen powers of $`|q|^{1/3}`$ ($`|V_{\mathrm{us}}|`$ falls from $`8.45 \times 10^{-4}`$ at $`\mathrm{Im}(\tau) = 1.5`$ to $`2.85 \times 10^{-5}`$ at $`\mathrm{Im}(\tau) = 3.0`$), driving $`V_{\mathrm{CKM}} \to I_3`$ far below the observed Cabibbo angle $`|V_{\mathrm{us}}| \approx 0.2250`$.

Controlled modulus departures $`|\delta\tau| \in \{0.01, 0.03, 0.05, 0.10\}`$ cleanly lift every fixed-point degeneracy while preserving positive degrees of freedom ($`N_{\mathrm{dof}} = +3`$ for `L1`, $`+1`$ for `L2`, $`+2`$ for `Q1`):

| Texture | Regime | $`(N_p, N_o, N_{\mathrm{dof}})`$ | $`\vert \det M_f\vert`$ | $`r_\nu`$ | $`\lVert [H_f, H_\nu/d] \rVert_F`$ | $`\sin^2\theta_{13}`$ / $`\vert V_{\mathrm{us}}\vert`$ | $`J_{\mathrm{CP}}`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `L1` Weinberg | $`\omega + 0.01 e^{i\pi/3}`$ | `(6, 9, +3)` | $`5.03 \times 10^{-5}`$ | 0.01957 | 0.2326 | $`s_{13}^2 = 2.49 \times 10^{-5}`$ | $`-2.43 \times 10^{-5}`$ |
| `L1` Weinberg | $`\omega + 0.05 e^{i\pi/3}`$ | `(6, 9, +3)` | $`4.47 \times 10^{-5}`$ | 0.09223 | 0.9676 | $`s_{13}^2 = 8.71 \times 10^{-4}`$ | $`-5.70 \times 10^{-4}`$ |
| `L1` Weinberg | $`\omega + 0.10 e^{i\pi/3}`$ | `(6, 9, +3)` | $`3.87 \times 10^{-5}`$ | 0.17136 | 1.5293 | $`s_{13}^2 = 6.30 \times 10^{-3}`$ | $`-2.04 \times 10^{-3}`$ |
| `L2` Seesaw | $`\omega + 0.05 e^{i\pi/3}`$ | `(8, 9, +1)` | $`4.47 \times 10^{-5}`$ | 0.08573 | 1.0285 | $`s_{13}^2 = 1.71 \times 10^{-3}`$ | $`-4.17 \times 10^{-4}`$ |
| `L2` Seesaw | $`\omega + 0.10 e^{i\pi/3}`$ | `(8, 9, +1)` | $`3.87 \times 10^{-5}`$ | 0.15857 | 1.6655 | $`s_{13}^2 = 1.28 \times 10^{-2}`$ | $`-1.51 \times 10^{-3}`$ |
| `L1` Weinberg | `i + 0.05 (0.6 + 0.8i)` | `(6, 9, +3)` | $`5.22 \times 10^{-6}`$ | 0.89084 | 0.5867 | $`s_{13}^2 = 0.5147`$ | $`+1.40 \times 10^{-4}`$ |
| `Q1` Minimal W2 | $`\omega + 0.10 e^{i\pi/3}`$ | `(8, 10, +2)` | $`2.07 \times 10^{-7}`$ | n/a | $`2.38 \times 10^{-4}`$ | $`\vert V_{\mathrm{us}}\vert = 3.56 \times 10^{-4}`$ | $`-3.26 \times 10^{-15}`$ |
| `Q1` Minimal W2 | `i + 0.10 (0.6 + 0.8i)` | `(8, 10, +2)` | $`4.88 \times 10^{-8}`$ | n/a | $`5.44 \times 10^{-4}`$ | $`\vert V_{\mathrm{us}}\vert = 8.65 \times 10^{-4}`$ | $`+1.29 \times 10^{-15}`$ |

Notice the crisp physical takeaway from `Q1`: even at $`|\delta\tau| = 0.10`$, a purely minimal weight-2 $`A_4`$ circulant quark texture with $`N_{\mathrm{dof}} = +2`$ produces $`|V_{\mathrm{us}}| < 10^{-3}`$ because $`M_u`$ and $`M_d`$ share the exact same $`Y^{(2)}_3(\tau)`$ matrix structure. Generating realistic $`|V_{\mathrm{us}}| \approx 0.225`$ requires distinct modular weights or representations for up and down quarks, which must be policed strictly against over-parameterization.

### Part 2 Negative Controls and Tier C Kähler Ambiguity

1. **Scrambled wrong-representation triplet ($`(Y_1, -Y_3, Y_2)`$):** Breaks both modular generators loudly at generic $`\tau = 0.17 + 1.23 i`$, with $`S`$-covariance error 1.2238 and $`T`$-covariance error 0.7917 (`covariance_broken = true`).
2. **Over-parameterized quark texture `Q2` ($`Y^{(2)}_3 + Y^{(4)}_3`$):** Has $`N_{\mathrm{params}} = 12`$ against $`N_{\mathrm{obs}} = 10`$, yielding $`N_{\mathrm{dof}} = -2`$ and `predictive = false`. Even though it produces large mixing ($`|V_{\mathrm{us}}| = 0.6096`$, $`|V_{\mathrm{cb}}| = 0.3383`$, $`J_{\mathrm{CP}} = 0.0267`$), the verifier flags it explicitly as non-predictive (`negative_control_overparameterized_non_predictive_dof_le_0`).
3. **Chen-Ramos-Ratz Kähler-potential normalization ambiguity (Tier C open):** Adding a single modular-invariant non-minimal Kähler correction $`Z_i = 1 + c_K |Y_i(\tau)|^2`$ with $`c_K = 0.25`$ at $`\tau = i + 0.05 (0.6 + 0.8 i)`$ shifts PMNS mixing angles by $`\Delta \sin^2\theta_{12} = 0.01230`$, $`\Delta \sin^2\theta_{23} = 0.005426`$, and $`\Delta \sin^2\theta_{13} = 0.13932`$ (larger than the entire measured value $`\sin^2\theta_{13} \approx 0.02215`$). Without a UV derivation of the Kähler metric from the $`\{3,4,3,4\}`$ lattice dynamics, numerical modular-flavor fits remain **Tier C open**.

## Formally Verified Lean 4.35.0 Theorems

[`code/proof/Vibe/HyperbolicRadionAndModularFlavor.lean`](../code/proof/Vibe/HyperbolicRadionAndModularFlavor.lean) compiles cleanly under Lean 4.35.0 with 0 warnings, 0 `sorry`/`admit`/`axiom`/`opaque`/`native_decide`, and depends strictly on `[propext, Classical.choice, Quot.sound]`:

1. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_discrete_casimir_tridiagonal_monotone_runaway`: Proves the exact closed-form Chebyshev determinant for the finite-slab SPD tridiagonal operator $`-\Delta_k + \nu^2`$, exact logarithmic separation into linear bulk + brane + renormalized Casimir energy, strict monotonicity of the renormalized Casimir energy across all $`k \in \mathbb{N}`$, and absence of any interior minimum for any nonzero species sign $`s \neq 0`$.
2. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_discrete_gw_action_and_negative_controls`: Proves exact boundary matching ($`\Phi(0) = v_0`$, $`\Phi(k) = v_k`$) and interior discrete Euler-Lagrange satisfaction ($`\Phi(z+2) - (\rho_+ + \rho_-) \Phi(z+1) + r^{-1} \Phi(z) = 0`$) for the discrete warped Goldberger-Wise profile `hrmfGwPhi`, exact negative controls on `hrmfGwDeltaPot` for massless $`m_\Phi = 0`$ ($`\Delta V_{\mathrm{GW}}(k) > 0`$ and strictly decreasing whenever $`v_k \neq v_0`$) and equal boundaries $`v_k = v_0`$ ($`\Phi(z) = v_0`$ identically and $`\Delta V_{\mathrm{GW}}(k) = 0`$ identically for $`m_\Phi = 0`$), and the exact stabilization sign flip $`\Delta V_{\mathrm{GW}}(k) = -(\varepsilon_\Phi / 2) r^k v_k^2 < 0`$ at $`v_0 \rho_-^k = v_k`$. (Equivalence between the Thomas-solved discrete slab action and `hrmfGwDeltaPot` is verified numerically to $`\le 5.4539 \times 10^{-15}`$ in the companion Rust and TypeScript suites.)
3. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_gw_stabilization_optimum_and_naturalness`: Proves the exact $`\{3,4,3,4\}`$ warp identities $`\lambda_R (3 - 2\sqrt{2}) = 1`$, $`\lambda_R + (3 - 2\sqrt{2}) = 6`$, and $`7/4 < \eta_0 = \ln(3 + 2\sqrt{2}) < 9/5`$, strict negative IR well depth at $`u_{\mathrm{min}}(\varepsilon_\Phi) > 1`$, global `HasDerivAt` first and second derivatives of $`V_{\mathrm{GW}}(x)`$, stationarity ($`V'_{\mathrm{GW}}(x^*) = 0`$) and strict positive radion curvature ($`V''_{\mathrm{GW}}(x^*) > 0`$) at $`x^* = (1 / (\varepsilon_\Phi \eta_0)) \ln((v_0 / v_k) / u_{\mathrm{min}}(\varepsilon_\Phi)) > 0`$, and the exact `HasDerivAt` ratio sensitivity $`R (dx*/dR) / x^* = 1 / \ln(R / u_{\mathrm{min}}(\varepsilon_\Phi))`$ with $`R = v_0 / v_k`$. (The companion $`\varepsilon_\Phi`$ sensitivity $`|\partial \ln x^* / \partial \ln \varepsilon_\Phi|`$ is verified numerically to $`< 10^{-9}`$ parity in Rust and TypeScript.)
4. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_a4_fixed_point_tau_i_obstructions`: Proves the exact $`A_4`$ presentation ($`\rho_S^2 = 1`$, $`\rho_T^3 = 1`$, $`(\rho_S \rho_T)^3 = 1`$), exact $`\tau = i`$ triplet identities ($`\rho_S Y(i) = -Y(i)`$, $`Y_1 + Y_2 + Y_3 = 0`$, $`Y_2^2 + 2 Y_1 Y_3 = 0`$, $`Y^{(6)}_1(i) = 0`$), exact zero-mass obstruction $`M_f(a, c Y(i)) (1,1,1)^T = 0`$ and $`\det M_f = 0`$ for all $`a : Fin 3 \to \mathbb{R}`$, and exact neutrino anticommutation $`\rho_S M_\nu = -M_\nu \rho_S`$, $`\det M_\nu = 0`$, $`tr M_\nu = 0`$, and $`M_\nu^3 = 18(2 - \sqrt{3}) c^2 M_\nu`$ forcing `(0, m, m)`.
5. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_a4_fixed_point_tau_omega_and_dof_identifiability`: Proves exact $`\mathbb{Z}_3^{ST}`$ invariance $`\rho_{ST}^H H_f \rho_{ST} = H_f`$, $`\rho_{ST}^T M_\nu \rho_{ST} = \omega M_\nu`$, $`\rho_{ST}^H H_\nu \rho_{ST} = H_\nu`$, exact simultaneous commutation $`[H_f(a, \omega), H_\nu(\omega)] = 0`$ and $`[H_f(a, \omega), H_f(b, \omega)] = 0`$ for all $`a, b : Fin 3 \to \mathbb{R}`$, exact `(9/4, 9/4, 9)` minimal polynomial $`(H_0 - (9/4) I)(H_0 - 9 I) = 0`$ ($`tr H_0 = 27/2`$, $`\det H_0 = 729/16`$), reactor-angle orthogonality for 1 and $`\omega`$ eigenvectors of $`\rho_{ST}`$, exact $`\mathbb{Z}_3^{ST}`$ symmetry breaking by any non-universal diagonal Kähler metric ($`\rho_{ST}^H \mathrm{diag}(z_1, z_2, z_3) \rho_{ST} = \mathrm{diag}(z_1, z_2, z_3) \to z_1 = z_2 = z_3`$), unconstrained Kähler mass-ratio unidentifiability ($`\forall m_1, m_2, r > 0, \exists z_1, z_2 > 0`$ achieving $`(m_1^2 / z_1) / (m_2^2 / z_2) = r`$), and strict alteration of physical mass-squared ratios whenever $`z_1 \neq z_2 > 0`$.

## Verification Summary

- **Rust release suite:** `cargo test --release` passes 6/6 tests in $`0.00 s`$ (0 warnings, empty `[dependencies]`, `#![forbid(unsafe_code)]`), generating [`results-full.json`](../code/compute/physics/hyperbolic-radion-flavor-rust/results-full.json) ($`0.69\,\mathrm{ms}`$) and [`results-smoke.json`](../code/compute/physics/hyperbolic-radion-flavor-rust/results-smoke.json) ($`0.51\,\mathrm{ms}`$).
- **Strict TypeScript:** `tsc --noEmit --strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters` passes with 0 errors and strictly deterministic execution (zero pseudorandom number generation).
- **Fail-closed verifier:** [`test/verify/hyperbolic-radion-and-modular-flavor.ts`](../test/verify/hyperbolic-radion-and-modular-flavor.ts) passes 5/5 gates (`HRMF-1` through `HRMF-5`) in both full ($`< 10\,\mathrm{ms}`$, `~101 MB` RSS) and `--allow-smoke` ($`< 10\,\mathrm{ms}`$, `~77 MB` RSS) modes, achieving $`< 10^{-9}`$ TS-Rust parity and killing 10/10 live perturbed-computation mutants (0 survivors).
- **Constructive Lean 4.35.0:** `lake build Vibe.HyperbolicRadionAndModularFlavor` succeeds with 0 errors, 0 warnings, 5 public theorems, and pure `[propext, Classical.choice, Quot.sound]` axioms.
