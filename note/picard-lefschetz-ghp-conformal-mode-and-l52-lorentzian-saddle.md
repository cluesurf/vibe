# Picard-Lefschetz Conformal-Dilaton Thimbles and Lorentzian Saddle Selection on D_4

## Executive Summary

Three open questions govern the non-perturbative stability and signature selection of discrete $`D_4`$ / $`L_{5, 2}`$ Lorentzian gravity at a finite fundamental scale $`a_0 > 0`$. First, whether exact Lorentzian Picard-Lefschetz steepest-descent contour deformation cures the 31-mode Euclidean Gibbons-Hawking-Perry (GHP) conformal-factor unboundedness observed in the curved `64 x 64` $`D_4`$ conformal-dilaton Hessian without introducing Stelle $`C^2`$ ghosts, and whether that thimble convergence survives nonlinear cubic, quartic, and coupled $`u^2 s^2`$ interactions. Second, whether the finite discrete $`\{3, 3, 3, 4, 3\}`$ minimum cell volume $`a_{\mathrm{min}} > 0`$ cures the Feldbrugge-Lehners-Turok (FLT) inverse-Gaussian perturbation blowup on the real Lorentzian lapse integral $`int_{0^+}^{infty} dN`$, or where the exact stability boundary lies in $`(a_{\mathrm{min}}, l)`$. Third, whether continuous complexified lapse rotation $`g_{00}(theta) = lambda_0^2 e^{i theta}`$ inside $`L_{5, 2} = D_4 (+) U (+) <-2>`$ dynamically distinguishes $`(3, 1)`$ from $`(4, 0)`$ and $`(2, 2)`$ on curved 4D $`D_4`$ Regge triangulations.

All three questions are computed quantitatively in a deterministic, zero-PRNG TypeScript laboratory (`code/physics/picard-lefschetz-ghp-conformal-mode-and-l52-lorentzian-saddle-lab.ts`, runner `test/experiment/picard-lefschetz-ghp-conformal-mode-and-l52-lorentzian-saddle-lab.ts`, runtime $`0.83 s`$, 0 assertion failures). Every discrete Hessian is cross-checked against finite differences, every thimble integral is verified against independent rotated-contour or analytic references, and every complexified Regge action is checked against exact flat-torus deficit vanishing and continuum Einstein-Hilbert benchmarks.

The empirical verdict is sharp and non-evasive:

1. **Lorentzian Picard-Lefschetz steepest descent completely cures the quadratic curved $`D_4`$ GHP conformal instability across all 62/62 non-gauge modes and extends cleanly to nonlinear quartic and 2D coupled interactions with exact Stokes jumps.** On both curved $`N = 2`$ $`D_4`$ backgrounds (conformal warped Metric A and regularized isotropic Schwarzschild Metric C), all 32/32 Weyl compensator zero modes stay strictly flat ($`\max |h| = 0.00 \times 10^{+0}`$), all 31/31 physical scalar $`s`$ modes rotate to $`theta_+ = +pi / 4`$, and all 31/31 GHP conformal `(alpha + beta)` modes rotate to $`theta_- = -pi / 4`$, rendering all 62/62 non-gauge modes strictly Gaussian-damped on $`J_0`$ ($`\max h(r = 1) \le -0.4647`$, Fresnel agreement $`\le 6.466 \times 10^{-16}`$, closed-wedge Cauchy residual $`\le 1.548 \times 10^{-14}`$, Abel real-line Richardson agreement $`\le 8.240 \times 10^{-9}`$) alongside a ghost-free positive spin-2 transverse-traceless graviton ($`+37.4903`$ at $`N = 4`$ vs continuum $`+4 pi^2 = 39.4784`$, Fresnel error $`1.36 \times 10^{-16}`$). In the nonlinear 1D quartic potential $`S_L(u) = -(mu / 2) u^2 + g_3 u^3 + g_4 u^4`$, the thimble sum reproduces independent rotated-line references to $`\le 2.620 \times 10^{-15}`$ across both the 3-real-saddle regime ($`n = (1, 1, 1)`$) and the exact real-coupling Stokes ray $`t_* = (3 - sqrt(3)) / 4 = 0.3169872981`$ where $`n_-`$ jumps discontinuously by $`|Delta n_-| = 1`$ while $`Z(g_3)`$ remains continuous. In the 2D coupled `(s, u)` anharmonic system with $`u^2 s^2`$ curvature coupling, direct 2D holomorphic flow plus exact tangent-space Jacobian integration on $`J_0`$ matches the exact 1D-reduced analytic reference to $`1.076 \times 10^{-10}`$, with all 4 off-real saddles rigorously excluded ($`n_{\mathrm{sigma}} = 0`$).
2. **A sub-horizon discrete cutoff $`0 < a_{\mathrm{min}} < 1 / H`$ (including any Planckian cutoff $`H a_0 << 1`$) does NOT cure the FLT perturbation blowup on $`int_{0^+}^{infty} dN`$. Universal all-mode stability on $`(0^+, +infty)`$ occurs only at or above the de Sitter minimum radius $`Q_0 = H^2 a_{\mathrm{min}}^2 \ge 1`$ ($`a_{\mathrm{min}} \ge 1 / H`$), or via a Di Tucci-Lehners Robin/momentum no-boundary condition.** Under Dirichlet ($`phi_l(0) = 0`$) and Neumann ($`phi_l'(0) = 0`$) boundary conditions, $`\mathrm{Re}(i S_2(N_{+,+})) > 0`$ for every sub-horizon cutoff $`0 \le Q_0 < 1`$ and every $`l = 2\text{–}32`$, identically opposite the stable Hartle-Hawking lower-half-plane saddle. Under a discrete lattice Gaussian initial state $`Psi_0(phi_0) = \exp(-(1 / 2) a_{\mathrm{min}} sqrt(l (l + 2)) phi_0^2)`$, the sign-flip threshold $`Q_{0, crit}(l)`$ rises monotonically toward $`1^-`$ (0.666667 at $`l = 2`$ up to 0.989819 at $`l = 32`$), so high-$`l`$ UV modes above $`l_{\mathrm{crit}}(Q_0)`$ always blow up ($`\mathrm{Re}(I_{\mathrm{eff}}) > 0`$), and sub-horizon modes above $`Q_{0, crit}(l)`$ can also violate real-axis $`phi_0`$ integrability ($`phi0Margin = alpha_0 - \mathrm{Re}(i A_{00}) < 0`$). At the exact fold catastrophe $`Q_0 = 1`$ ($`a_{\mathrm{min}} = 1 / H`$), the complex saddle pair coalesces onto $`R_+`$ ($`\mathrm{Im} N = 0`$), turning every tensor and conformally coupled scalar mode strictly convergent ($`phi0Margin > 0`$ and $`\mathrm{Re}(I_{\mathrm{eff}}) < 0`$ for all $`l = 2\text{–}32`$ on both `N_short` and `N_long`). Alternatively, fixing the initial momentum $`p_q(0) = -3 i`$ selects the Hartle-Hawking saddle $`N_{+,-} = 1.7321 - 1.0000i`$ ($`h_{\mathrm{HH}} = 4 pi^2 = 39.4784`$) with $`\mathrm{Re}(i S_2) < 0`$ for all $`l = 2\text{–}32`$ even at $`a_{\mathrm{min}} = 0`$.
3. **Continuous complexified lapse rotation on curved 4D $`D_4`$ Regge calculus uniquely selects $`(3, 1)`$ among $`(4, 0)`$, $`(3, 1)`$, and $`(2, 2)`$ inside $`L_{5, 2}`$ on joint causal, thimble, Hadamard, and unitary criteria.** Along the single-lapse rotation $`g_{00}(theta) = lambda_0^2 e^{i theta}`$ ($`lambda_0 = 1.15`$, curved Metric A $`amplitude = 0.04`$, 768 4-simplices), flat complex deficit angles vanish to $`\le 7.47 \times 10^{-14}`$, every simplex satisfies the Sorkin causal sign $`\mathrm{Im}(V_4) \ge 0`$, and at $`theta = pi`$ the discrete action is purely imaginary $`I_{\mathrm{Regge}} = 0.00000 + 0.23191i`$ ($`+i S_L`$, within 5.68% of continuum `+0.24586i` on coarse $`N = 2`$). By contrast, the double-Wick rotation `(4, 0) -> (2, 2)` ($`lambda_0 = 1.15, lambda_1 = 1.27`$) ends at negative real volume $`V_4 = -1.4905`$ and purely real non-oscillatory action $`I_{\mathrm{Regge}} = -0.08331`$ (4.03% vs continuum $`-0.08681`$), fails Hadamard causality ($`growth = 2.29 \times 10^{+8}`$, indefinite energy $`-4.0`$), and has infinite causal diamonds (`(2, m, m, 0)` for all `m in Z`). Only $`(3, 1)`$ simultaneously achieves causal $`\mathrm{Im}(V_4) > 0`$, purely oscillatory $`+i S_L`$ with 0 GHP divergences on $`J_0`$, exact Hadamard unitarity ($`1.00 \times 10^{+0}`$), finite causal diamonds ($`8, 33, 120, 329`$ at $`T = 2, 4, 6, 8`$), 2 ghost-free spin-2 graviton polarizations, and an exact $`O_h`$-isotropic 6-port unitary transfer operator on $`D_{3, 1}`$ (`||U^dagger U - I||_max = 2.22e-16`, `||U|| = 1.000000000000`).

---

## Test 1: Lorentzian Picard-Lefschetz Thimble Cure of the Curved $`D_4`$ Conformal-Dilaton Sector

### 1A. Exact `64 x 64` Curved $`D_4`$ Conformal-Dilaton and `32 x 32` Physical Scalar Thimble $`J_0`$

On the periodic $`N = 2`$ $`D_4`$ triangulation of $`T^4`$ (32 vertices, 768 4-simplices), the composite-length Weyl-invariant conformal-dilaton action $`S_{\mathrm{comp}}(alpha, beta) = -S_{\mathrm{Regge}}(\exp(alpha + beta) l_0)`$ yields a `64 x 64` Hessian $`H_{64}`$ in $`(alpha_v, beta_v) = (\log Omega_v, \log phi_v)`$, paired with the `32 x 32` Hessian $`H_s`$ of the orthogonal physical matter scalar $`s_v`$. Both matrices are built from the exact discrete Regge derivatives and cross-checked directly against centered finite differences ($`3.061 \times 10^{-7}`$ on conformal warped Metric A at $`amplitude = 0.08`$ and $`1.554 \times 10^{-7}`$ on regularized isotropic Schwarzschild Metric C at $`mass = 0.09, r_0 = 0.36`$).

Diagonalizing the curved fluctuation spectrum cleanly separates three orthogonal sectors:
- 32 exact local Weyl gauge zero modes $`alpha_v - beta_v`$ with $`lambda_k = 0`$ ($`\max |h| = 0.00 \times 10^{+0}`$), which remain strictly flat and decoupled without gauge fixing distortion.
- 31 non-constant physical scalar modes $`s_k`$ with strictly positive eigenvalues $`+lambda_k > 0`$.
- 31 non-constant gauge-invariant Einstein-frame conformal modes $`(alpha + beta)_k`$ with strictly negative eigenvalues $`-mu_k < 0`$ (the Euclidean GHP conformal instability).

Under the Lorentzian oscillatory weight $`\exp(i S_L) = \exp((i / 2) [sum_k lambda_k s_k^2 - sum_k mu_k u_k^2])`$, the holomorphic Morse function $`h(z) = \mathrm{Re}(i S_L(z))`$ has opposite steepest-descent angles on the two physical/conformal sectors: $`theta_+ = +pi / 4`$ ($`z = e^{+i pi / 4} r`$) for $`+lambda_k > 0`$ and $`theta_- = -pi / 4`$ ($`z = e^{-i pi / 4} r`$) for $`-mu_k < 0`$. Along $`J_0`$, both sectors acquire strictly negative Gaussian damping $`h(r) = -(|c_k| / 2) r^2 < 0`$ while $`\mathrm{Im}(i S_L(z)) = 0`$ remains constant. We verify the Fresnel equivalence $`int_R e^{i c x^2 / 2} dx = int_{J_0} e^{i c z^2 / 2} dz`$ by three independent checks: Gauss-Hermite and Gauss-Legendre integration on $`J_0`$ against the analytic Fresnel integral, exact closed-wedge Cauchy contour closure $`int_0^R + int_{arc} - int_{J_0} = 0`$, explicit Jordan arc decay $`|int_{arc}(R)| \le pi / (2 |c| R)`$ for $`R = 2, 4, 8, 16`$, and 5-level Richardson extrapolation of the Abel-regulated real-line integral `lim_{delta -> 0^+} int_R e^{(i c / 2 - delta) x^2} dx`.

| Curved Background | FD Check | Weyl Zeros ($`\max \vert h\vert`$) | 31 Physical $`s`$ (`+pi/4`) | 31 GHP `alpha+beta` (`-pi/4`) | $`\max h(r=1)`$ | Fresnel `relErr` | Closed-Wedge Cauchy | Abel Real-Line `relErr` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Metric A ($`amp = 0.08`$) | $`3.061 \times 10^{-7}`$ | 32/32 ($`0.00 \times 10^{+0}`$) | $`[0.9295, 3.0388]`$ (const 0.01057) | $`[-20.9271, -9.9852]`$ (const $`-0.25363`$) | $`-0.4647`$ | $`6.433 \times 10^{-16}`$ | $`7.556 \times 10^{-15}`$ | $`8.240 \times 10^{-9}`$ |
| Metric C ($`m = 0.09, r_0 = 0.36`$) | $`1.554 \times 10^{-7}`$ | 32/32 ($`0.00 \times 10^{+0}`$) | $`[0.9390, 3.7062]`$ (const $`-0.00020`$) | $`[-21.3575, -10.1002]`$ (const 0.00478) | $`-0.4695`$ | $`6.466 \times 10^{-16}`$ | $`1.548 \times 10^{-14}`$ | $`7.783 \times 10^{-9}`$ |

On both curved backgrounds, all 62/62 non-gauge modes are strictly Gaussian-damped on $`J_0`$ ($`\max \mathrm{Im}(I)`$ drift $`\le 2.61 \times 10^{-14}`$), and the Jordan arc magnitude decays strictly as `1 / R` below the analytic upper bound ($`5.00 \times 10^{-2} \le 7.87 \times 10^{-2}`$ at $`R = 2`$ down to $`6.26 \times 10^{-3} \le 9.83 \times 10^{-3}`$ at $`R = 16`$ on Metric A, and `4.94e-2 -> 6.19e-3` on Metric C). On the $`N = 4`$ $`D_4`$ lattice, the spin-2 transverse-traceless graviton perturbation $`h_{xy}(z)`$ has eigenvalue $`+37.4903`$ (approaching continuum $`+4 pi^2 = 39.4784`$ with $`theta_+ = +pi / 4`$ and Fresnel $`relErr = 1.36 \times 10^{-16}`$), confirming that the conformal-dilaton sector achieves complete quadratic thimble damping with zero Stelle $`C^2`$ ghosts.

### 1B. Nonlinear 1D Quartic Conformal Potential and Exact Real-Coupling Stokes Jump

To test whether the steepest-descent contour survives nonlinear self-interactions of the conformal mode, we study the curved lowest GHP eigenvalue $`mu = 9.9852`$ (Metric A) with cubic and quartic terms:

$`S_L(u) = -(mu / 2) u^2 + g_3 u^3 + g_4 u^4`$, $`I(z) = i S_L(z)`$

We find all complex saddles $`I'(z_{\mathrm{sigma}}) = 0`$, integrate both downward (`J_sigma`) and upward (`K_sigma`) Lefschetz thimbles using arclength-parameterized holomorphic gradient flow $`dz / dtau = -d(I_{\mathrm{bar}}) / d(z_{\mathrm{bar}})`$ with RK4, determine the exact signed intersection numbers $`n_{\mathrm{sigma}} = <K_{\mathrm{sigma}}, R>`$ by counting real-axis crossings of `K_sigma`, and compare $`sum_{\mathrm{sigma}} n_{\mathrm{sigma}} int_{J_{\mathrm{sigma}}} e^{I(z)} dz`$ against an independent Cauchy-equivalent rotated-line reference integral.

For $`g_4 < 0`$ (same sign as the GHP quadratic term), define the dimensionless cubic parameter $`t = 9 g_3^2 / (16 mu |g_4|) in [0, 1)`$. Evaluating $`I(z_+/-)`$ at the two non-trivial complex saddles shows analytically that $`\mathrm{Im}(I(z_+/-))`$ crosses zero at an exact real-coupling Stokes ray:

$`t_* = (3 - sqrt(3)) / 4 = 0.3169872981`$

At $`t = t_*`$, the downward thimble $`J_0`$ from the perturbative origin $`z = 0`$ flows directly into the lower complex saddle $`z_-`$ ($`h(z_-) = -2.11244 < 0`$, $`\mathrm{Im}(I(z_-)) = 0`$). Crossing $`t_*`$ induces a discrete Stokes jump $`Delta n_- = +1`$ while the full partition function $`Z(g_3)`$ remains completely smooth.

| Regime ($`mu = 9.9852`$) | $`g_3`$ | $`g_4`$ | $`t`$ | Saddle $`z_-`$ | $`h(z_-)`$ | $`\mathrm{Im}(I(z_-))`$ | $`(n_0, n_+, n_-)`$ | `Z_thimbles` | Ref `relErr` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Real 3-saddle ($`g_4 > 0`$) | 0.8000 | $`+2.50`$ | $`n/a`$ | `-1.1264 + 0i` | 0.00000 | $`-3.45331`$ | $`(1, 1, 1)`$ | `0.39268124 - 1.31541422i` | $`1.295 \times 10^{-15}`$ |
| Symmetric $`t = 0.00`$ | 0.0000 | $`-2.50`$ | 0.000000 | `0.0000 - 0.9993i` | 0.00000 | $`+2.49259`$ | $`(1, 0, 0)`$ | `0.58388118 - 0.51419098i` | $`2.620 \times 10^{-15}`$ |
| Pre-Stokes $`t = 0.15`$ | 2.5801 | $`-2.50`$ | 0.150000 | `0.3870 - 0.9213i` | $`-2.01741`$ | $`+1.14659`$ | $`(1, 0, 0)`$ | `0.58761682 - 0.54007423i` | $`1.244 \times 10^{-15}`$ |
| $`t = t_* - 1 \times 10^{-3}`$ | 3.7447 | $`-2.50`$ | 0.315987 | `0.5617 - 0.8264i` | $`-2.11373`$ | $`+0.00576`$ | $`(1, 0, 0)`$ | `0.59112601 - 0.58012561i` | $`1.680 \times 10^{-15}`$ |
| Exact Stokes ray $`t = t_*`$ | 3.7507 | $`-2.50`$ | 0.316987 | `0.5626 - 0.8258i` | $`-2.11244`$ | $`-0.00000`$ | Stokes hit | $`Z_{\mathrm{ref}} = 0.59114598 - 0.58042070i`$ | exact hit |
| $`t = t_* + 1 \times 10^{-3}`$ | 3.7566 | $`-2.50`$ | 0.317987 | `0.5635 - 0.8252i` | $`-2.11112`$ | $`-0.00575`$ | $`(1, 0, 1)`$ | `0.59116595 - 0.58071660i` | $`2.470 \times 10^{-15}`$ |
| Post-Stokes $`t = 0.60`$ | 5.1601 | $`-2.50`$ | 0.600000 | `0.7740 - 0.6320i` | $`-1.30252`$ | $`-1.09674`$ | $`(1, 0, 1)`$ | `0.60539289 - 0.71675633i` | $`2.396 \times 10^{-15}`$ |
| Deep post-Stokes $`t = 0.85`$ | 6.1418 | $`-2.50`$ | 0.850000 | `0.9213 - 0.3870i` | $`-0.35601`$ | $`-1.17983`$ | $`(1, 0, 1)`$ | `0.77849524 - 1.01844778i` | $`1.010 \times 10^{-15}`$ |

Across all non-Stokes couplings, the phase conservation drift along every flowed thimble stays $`\le 3.77 \times 10^{-10}`$, terminal Morse height drops below $`-40`$, and the upper saddle $`z_+`$ ($`h(z_+) > 0`$) is strictly excluded ($`n_+ = 0`$) because its upward thimble $`K_+`$ flows entirely in $`h > 0`$ and can never intersect $`R`$ where $`h = 0`$.

### 1C. Coupled 2D `(s, u)` Anharmonic Curved Thimble $`J_0`$ in $`C^2`$

Next, we couple the lowest curved Metric A physical scalar eigenvalue $`lambda_1 = 0.9295`$ and lowest curved GHP conformal eigenvalue $`mu_1 = 9.9852`$ through an interactive curvature-mixing quartic vertex $`c_{\mathrm{cross}} = 1.20`$:

$`S_L(s, u) = (1 / 2) lambda_1 s^2 - (1 / 2) mu_1 u^2 + c_{\mathrm{cross}} u^2 s^2`$

We integrate the genuine curved 2D thimble $`J_0 subset C^2`$ directly from a polar coordinate mesh around $`(0, 0)`$ using preconditioned holomorphic gradient flow $`dz / dtau = -D grad_{\mathrm{bar}} I`$ (scaling out the `10.7x` eigenvalue stiffness between $`mu_1`$ and $`lambda_1`$ without altering `Im(I)` conservation or monotonic descent of $`h`$) together with exact complex tangent-space Jacobian propagation $`\det(d(z_s, z_u) / d(r, phi))`$.

- **Exact 2D thimble agreement:** $`Z_{J_0} = 1.97736989 + 0.20290638i`$ versus the exact 1D-reduced analytic integral (integrating out $`s`$ analytically first, then evaluating the resulting square-root integral in $`u`$ along a rotated ray) $`Z_{\mathrm{exact}} = 1.97736989 + 0.20290638i`$, relative error $`1.076 \times 10^{-10}`$.
- **Flow fidelity:** $`\max |\mathrm{Im}(I(z))|`$ drift $`5.998 \times 10^{-10}`$ across the entire 2D curved sheet, with strict monotonic descent $`dh / dtau < 0`$ along every ray.
- **Exact exclusion of all 4 non-trivial complex saddles:** The four off-real saddles $`(s, u) = (+/- i sqrt(lambda_1 / (2 c_{\mathrm{cross}})), +/- sqrt(mu_1 / (2 c_{\mathrm{cross}})))`$ all satisfy $`h(z_{\mathrm{sigma}}) = 0.00 \times 10^{+0}`$ and $`\mathrm{Im}(I(z_{\mathrm{sigma}})) = +1.9335`$. Because $`h`$ increases strictly along `K_sigma` away from an off-real saddle ($`h > 0`$ everywhere else on `K_sigma`) while $`h = 0`$ identically on $`R^2`$, $`K_{\mathrm{sigma}} cap R^2 = empty`$, rigorously proving $`n_{\mathrm{sigma}} = 0`$ for all 4 complex saddles.
- **Quartic-stabilized coupled check ($`+0.5 s^4 - 0.5 u^4`$):** Adding self-quartic couplings of opposite signs preserves $`\max |\mathrm{Im}(I)|`$ drift $`6.438 \times 10^{-9}`$ and drives the coupled 2D sheet smoothly down to terminal Morse height $`h = -35.02`$.

---

## Test 2: Feldbrugge-Lehners-Turok vs Hartle-Hawking Perturbation Stability Across Finite Cutoffs `a_min`

### 2A. Minisuperspace Background Thimbles and Mode Verification

In closed FLRW minisuperspace with metric $`ds^2 = -(N^2 / q(t)) dt^2 + q(t) dOmega_3^2`$ ($`q = a^2`$, $`H = 1`$, $`Lambda = 3 H^2 = 3`$, final scale factor $`Q_1 = H^2 a_1^2 = 4`$, initial discrete cutoff $`Q_0 = H^2 a_{\mathrm{min}}^2 in [0, 1.5]`$), the Lorentzian background action is:

$`S_0(N) = 2 pi^2 [ N^3 / 4 + 3 (1 - (Q_0 + Q_1) / 2) N - 3 (Q_1 - Q_0)^2 / (4 N) ]`$

Its four complex lapse saddles are $`N_{s_1, s_2} = s_1 sqrt(Q_1 - 1) + s_2 sqrt(Q_0 - 1)`$ ($`s_1, s_2 in \{+1, -1\}`$):
- For sub-horizon cutoffs $`0 \le Q_0 < 1`$ ($`a_{\mathrm{min}} < 1 / H`$), the four saddles split symmetrically into the four quadrants of the complex $`N`$-plane. The real Lorentzian lapse contour $`N in (0^+, +infty)`$ deforms exclusively onto the upper-right saddle $`N_{+,+} = sqrt(Q_1 - 1) + i sqrt(1 - Q_0)`$ ($`\mathrm{Im} N > 0`$, tunneling sign $`h < 0`$), while the Hartle-Hawking saddle sits in the lower-right quadrant $`N_{+,-} = sqrt(Q_1 - 1) - i sqrt(1 - Q_0)`$ ($`\mathrm{Im} N < 0`$, $`h > 0`$).
- At the exact de Sitter minimum radius $`Q_0 = 1`$ ($`a_{\mathrm{min}} = 1 / H`$), $`N_{+,+}`$ and $`N_{+,-}`$ collide on the real axis in a fold catastrophe at $`N = sqrt(3) = 1.7321`$.
- For super-bounce cutoffs $`Q_0 > 1`$ ($`a_{\mathrm{min}} > 1 / H`$), both saddles separate onto the positive real axis as classical Lorentzian bounce trajectories: $`N_{\mathrm{short}} = sqrt(Q_1 - 1) - sqrt(Q_0 - 1)`$ and $`N_{\mathrm{long}} = sqrt(Q_1 - 1) + sqrt(Q_0 - 1)`$.

Direct integration of the background lapse thimbles matches independent Cauchy-deformed reference contours to $`6.86 \times 10^{-15}`$ at $`Q_0 = 0`$, $`1.34 \times 10^{-13}`$ at $`Q_0 = 0.50`$, and $`6.70 \times 10^{-15}`$ at $`Q_0 = 1.25`$ (where both `N_short` and `N_long` contribute).

For quadratic tensor perturbations $`h_l(t)`$ and conformally coupled scalar perturbations $`s_l(t)`$ ($`l = 2, 4, 8, 16, 32`$) on the saddle background $`q_{\mathrm{bar}}(t) = N^2 t^2 - 2 s_2 N sqrt(Q_0 - 1) t + Q_0`$ (at $`H = 1`$), the mode equation has exact closed-form fundamental solutions $`y_1(t)`$ and $`y_2(t)`$. Every closed-form mode coefficient is cross-checked independently against complex exponentially graded RK4 shooting ($`stepCount = 600\text{–}2400`$) across every $`Q_0 > 0`$ and every $`l = 2\text{–}32`$, agreeing to $`\le 2.68 \times 10^{-7}`$ everywhere.

### 2B. Exact Stability Phase Diagram Across Boundary Conditions

We evaluate four distinct boundary prescriptions at the initial slice $`t = 0`$ ($`q = Q_0`$) on the active Lorentzian saddle $`N_{+,+}`$ (and on both `N_short` and `N_long` for $`Q_0 > 1`$):
1. **Dirichlet $`phi_l(0) = 0`$** (`DirL` vs Hartle-Hawking `DirHH`)
2. **Neumann $`phi_l'(0) = 0`$** (`NeuL`)
3. **Discrete lattice Gaussian initial state** $`Psi_0(phi_0) = \exp(-(1 / 2) alpha_0 phi_0^2)`$ with $`alpha_0 = a_{\mathrm{min}} sqrt(l (l + 2))`$, checking BOTH the initial-slice real-axis convergence margin $`phi0Margin = alpha_0 - \mathrm{Re}(i A_{00})`$ AND the effective final-slice Morse exponent $`GaussL = \mathrm{Re}(I_{\mathrm{eff}})`$ after integrating out $`phi_0`$ (plus `ConfS` for the conformally coupled scalar $`s_l`$ and `LongL` on `N_long`)
4. **Di Tucci-Lehners Robin/momentum no-boundary condition** fixing $`p_q(0) = -3 i`$

| $`Q_0`$ ($`a_{\mathrm{min}} H`$) | Regime | `N_active` | $`l`$ | `DirL` | `DirHH` | `NeuL` | `phi0Margin` | `GaussL` (`LongL`) | `ConfS` | `jointGauss` (5 modes) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 (0.000) | sub-horizon | `1.732 + 1.000i` | `2 / 8 / 32` | `+4.00 / +17.14 / +65.76` | `-4.00 / -17.14 / -65.76` | `+4.00 / +17.14 / +65.76` | `0 / 0 / 0` | `+4.00 / +17.14 / +65.76` | `+6.00 / +18.00 / +66.00` | 0/5 |
| 0.01 (0.100) | sub-horizon | `1.732 + 0.995i` | `2 / 8 / 32` | `+4.00 / +17.14 / +65.76` | `-4.00 / -17.14 / -65.76` | `+4.00 / +17.14 / +65.76` | `+0.24 / +0.79 / +2.96` | `+4.00 / +17.14 / +65.76` | `+6.00 / +18.00 / +66.00` | 0/5 |
| 0.25 (0.500) | sub-horizon | `1.732 + 0.866i` | `2 / 8 / 32` | `+4.00 / +17.14 / +65.76` | `-4.00 / -17.14 / -65.76` | `+4.00 / +17.14 / +65.76` | `+0.48 / +2.01 / +8.03` | `+4.01 / +17.14 / +65.76` | `+6.02 / +18.00 / +66.00` | 0/5 |
| 0.50 (0.707) | sub-horizon | `1.732 + 0.707i` | `2 / 8 / 32` | `+4.03 / +17.14 / +65.76` | `-4.03 / -17.14 / -65.76` | `+3.98 / +17.14 / +65.76` | `+0.24 / +1.50 / +6.48` | `+4.35 / +17.14 / +65.76` | `+6.79 / +18.00 / +66.00` | 0/5 |
| 0.75 (0.866) | sub-horizon | `1.732 + 0.500i` | `2 / 8 / 32` | `+4.20 / +17.14 / +65.76` | `-4.20 / -17.14 / -65.76` | `+3.85 / +17.14 / +65.76` | `-0.05 / +0.69 / +3.46` | `-4.60 / +17.18 / +65.76` | `-10.28 / +18.04 / +66.00` | 0/5 |
| 0.90 (0.949) | sub-horizon | `1.732 + 0.316i` | `2 / 8 / 32` | `+4.53 / +17.24 / +65.76` | `-4.53 / -17.24 / -65.76` | `+3.38 / +17.06 / +65.76` | `-0.32 / +0.15 / +1.33` | `-4.00 / +26.73 / +65.76` | `-5.77 / +28.81 / +66.00` | $`1/5`$ |
| 0.98 (0.990) | sub-horizon | `1.732 + 0.141i` | `2 / 8 / 32` | `+4.16 / +19.84 / +65.77` | `-4.16 / -19.84 / -65.77` | `+2.04 / +14.83 / +65.75` | `-0.05 / -1.37 / +0.20` | `-4.09 / -17.24 / +69.33` | `-6.22 / -18.10 / +69.58` | $`2/5`$ |
| 1.00 (1.000) | bounce fold | `1.732 + 0.000i` | `2 / 8 / 32` | `0.00 / 0.00 / 0.00` | `0.00 / 0.00 / 0.00` | `0.00 / 0.00 / 0.00` | `+2.83 / +8.94 / +32.98` | `-4.11 / -17.24 / -65.79` | `-6.32 / -18.11 / -66.03` | 5/5 |
| 1.05 (1.025) | super-bounce | `1.508 + 0.000i` | `2 / 8 / 32` | `0.00 / 0.00 / 0.00` | `0.00 / 0.00 / 0.00` | `0.00 / 0.00 / 0.00` | `+2.90 / +9.17 / +33.80` | `-4.11 (-4.20) / -16.87 (-17.25) / -66.88 (-66.60)` | `-6.49 / -17.87 / -67.01` | 5/5 |
| 1.25 (1.118) | super-bounce | `1.232 + 0.000i` | `2 / 8 / 32` | `0.00 / 0.00 / 0.00` | `0.00 / 0.00 / 0.00` | `0.00 / 0.00 / 0.00` | `+3.16 / +10.00 / +36.88` | `-3.76 (-4.72) / -19.20 (-18.13) / -59.80 (-60.63)` | `-6.41 / -19.89 / -60.29` | 5/5 |
| 1.50 (1.225) | super-bounce | `1.025 + 0.000i` | `2 / 8 / 32` | `0.00 / 0.00 / 0.00` | `0.00 / 0.00 / 0.00` | `0.00 / 0.00 / 0.00` | `+3.46 / +10.95 / +40.40` | `-3.22 (-5.07) / -14.66 (-16.73) / -80.57 (-80.01)` | `-5.40 / -15.90 / -80.79` | 5/5 |

The exact Gaussian-initial-state sign-flip boundary $`Q_{0, crit}(l)`$ rises monotonically toward the de Sitter minimum radius $`Q_0 = 1`$:

| Mode $`l`$ | $`Q_{0, crit}(l)`$ | $`a_{\min, crit} H`$ | `GaussL` at $`Q_0 = 1 \times 10^{-4}`$ | `GaussL` at $`Q_0 = 1.00`$ | `GaussL` at $`Q_0 = 1.25`$ |
| --- | --- | --- | --- | --- | --- |
| 2 | 0.666667 | 0.816497 | $`+4.0000`$ | $`-4.1141`$ | $`-3.7594`$ |
| 4 | 0.830393 | 0.911259 | $`+8.5714`$ | $`-8.4103`$ | $`-8.8457`$ |
| 8 | 0.926462 | 0.962529 | $`+17.1429`$ | $`-17.2420`$ | $`-19.1990`$ |
| 16 | 0.971567 | 0.985681 | $`+33.5342`$ | $`-33.4956`$ | $`-30.4028`$ |
| 32 | 0.989819 | 0.994896 | $`+65.7582`$ | $`-65.7883`$ | $`-59.8011`$ |

Two rigorous conclusions follow:
- **No sub-horizon finite cell cutoff $`0 < a_{\mathrm{min}} < 1 / H`$ cures FLT across the UV spectrum on $`int_{0^+}^{infty} dN`$.** Even though isolated low-$`l`$ modes can sit in narrow sub-horizon windows where both $`phi0Margin > 0`$ and $`GaussL < 0`$ (for example $`Q_0 = 0.90, l = 4`$, where $`1/5`$ modes pass jointly, and $`Q_0 = 0.98`$, where $`2/5`$ pass), all modes with $`l > l_{\mathrm{crit}}(Q_0)`$ diverge with inverse-Gaussian weight $`\mathrm{Re}(I_{\mathrm{eff}}) > 0`$, and sub-horizon low-$`l`$ modes above $`Q_{0, crit}(l)`$ can lose initial-slice Gaussian convergence ($`phi0Margin = -0.3202`$ at $`Q_0 = 0.90, l = 2`$ and $`-1.3667`$ at $`Q_0 = 0.98, l = 8`$).
- **Two exact cures exist.** First, a discrete bounce whose minimum radius satisfies $`a_{\mathrm{min}} \ge 1 / H`$ ($`Q_0 \ge 1`$) eliminates the imaginary part of the saddle lapse ($`\mathrm{Im} N = 0`$), turning all 5/5 tested modes ($`l = 2\text{–}32`$, tensor and conformally coupled scalar) jointly stable on both `N_short` and `N_long`. Second, imposing the Di Tucci-Lehners Robin/momentum no-boundary condition $`p_q(0) = -3 i`$ moves the contributing saddle to the Hartle-Hawking point $`N_{+,-} = 1.7321 - 1.0000i`$ ($`|q(0)| = 4.44 \times 10^{-16}`$, $`h_{\mathrm{HH}} = 39.4784 = 4 pi^2`$, real-axis Gaussian convergent on `(-infty, +infty)`) with strictly negative $`\mathrm{Re}(i S_2) = [-4.000, -8.571, -17.143, -33.534, -65.758]`$ for all $`l = 2\text{–}32`$ even at $`a_{\mathrm{min}} = 0`$.

---

## Test 3: Complexified 4D $`D_4`$ 16-Cell Regge Calculus and $`(3, 1)`$ Selection Inside $`L_{5, 2}`$

### 3A. Continuous Complexified Lapse Rotation `theta in [0, pi]` on Curved $`D_4`$

Using the $`N = 2`$ $`D_4`$ 16-cell triangulation of $`T^4`$ (768 4-simplices, 1,920 tetrahedra) with curved Metric A ($`amplitude = 0.04`$), we continuously deform the background metric along two signature trajectories via complexified squared edge lengths:
- **Lorentzian Wick rotation `(4, 0) -> (3, 1)`:** $`g_{00}(theta) = lambda_0^2 e^{i theta}`$ with non-critical stretch $`lambda_0 = 1.15`$ (avoiding all $`D_4`$ null hyperplane ratios).
- **Double-Wick rotation `(4, 0) -> (2, 2)`:** $`g_{00}(theta) = lambda_0^2 e^{i theta}`$ and $`g_{11}(theta) = lambda_1^2 e^{i theta}`$ with $`lambda_0 = 1.15, lambda_1 = 1.27`$.

Complexified 4-simplex volumes $`V_4(theta)`$, triangle areas $`A_t(theta)`$, dihedral angles $`Theta_{sigma, t}(theta)`$, and Regge deficit angles $`epsilon_t(theta) = 2 pi - sum_{sigma supset t} Theta_{sigma, t}(theta)`$ are evaluated with the Sorkin / Asante-Dittrich-Padua-Arguelles causal `i epsilon` branch prescription, yielding the complex Regge exponent $`I_{\mathrm{Regge}}(theta) = sum_t A_t(theta) epsilon_t(theta)`$ (which equals $`+S_E`$ at $`theta = 0`$ and $`+i S_L`$ at $`theta = pi`$ for $`(3, 1)`$).

| Angle `theta / pi` | `(4, 0) -> (3, 1)` $`V_4`$ | $`(3, 1)`$ $`\min \mathrm{Im}(V_4)`$ | $`(3, 1)`$ Flat $`\max \vert eps\vert`$ | $`(3, 1)`$ $`I_{\mathrm{Regge}}`$ vs $`I_{\mathrm{EH}}`$ (`diff`) | `(4, 0) -> (2, 2)` $`V_4`$ | $`(2, 2)`$ $`I_{\mathrm{Regge}}`$ vs $`I_{\mathrm{EH}}`$ (`diff`) |
| --- | --- | --- | --- | --- | --- | --- |
| 0.000 | `1.1571 + 0.0000i` | $`0.00 \times 10^{+0}`$ | $`2.60 \times 10^{-15}`$ | `0.26943 - 0.00000i` vs 0.41157 (34.54%) | `1.4691 + 0.0000i` | `0.30369 - 0.00000i` vs 0.46981 (35.36%) |
| 0.250 | `1.0708 + 0.4423i` | `+4.05e-4` | $`4.07 \times 10^{-15}`$ | `0.26693 + 0.05993i` vs `0.38024 + 0.09409i` (30.21%) | `1.0424 + 1.0390i` | `0.27774 + 0.12041i` vs `0.38830 + 0.19680i` (30.87%) |
| 0.500 | `0.8236 + 0.8202i` | `+7.50e-4` | $`6.89 \times 10^{-15}`$ | `0.22621 + 0.14370i` vs `0.29102 + 0.17385i` (21.09%) | `0.0038 + 1.4788i` | `0.16973 + 0.21289i` vs `0.19150 + 0.27831i` (20.41%) |
| 0.750 | `0.4487 + 1.0773i` | `+9.80e-4` | $`8.75 \times 10^{-15}`$ | `0.12616 + 0.21042i` vs `0.15750 + 0.22715i` (12.85%) | `-1.0492 + 1.0535i` | `0.00306 + 0.17974i` vs `-0.00530 + 0.19680i` (9.65%) |
| 1.000 | `0.0000 + 1.1692i` | `+1.05e-3` | $`7.47 \times 10^{-14}`$ | `0.00000 + 0.23191i` vs `0.00000 + 0.24586i` (5.68%) | `-1.4905 + 0.0000i` | `-0.08331 - 0.00000i` vs `-0.08681 + 0.00000i` (4.03%) |

Every flat complexified torus deficit vanishes to $`\le 7.47 \times 10^{-14}`$ across the entire rotation on both trajectories. At $`theta = pi`$, $`(3, 1)`$ sits cleanly on the positive-imaginary causal branch ($`\mathrm{Im}(V_4) > 0`$ for all 768 simplices, $`I_{\mathrm{Regge}} = +0.23191i`$ purely oscillatory), whereas $`(2, 2)`$ wraps all the way around to negative real volume $`V_4 = -1.4905`$ and purely real non-oscillatory action $`I_{\mathrm{Regge}} = -0.08331`$, destroying the oscillatory Fresnel mechanism that tamed the GHP conformal sector in Test 1.

### 3B. Joint Dynamical Signature Comparison Inside $`L_{5, 2}`$

All three 4D signatures $`(4, 0)`$, $`(3, 1)`$, and $`(2, 2)`$ embed primitively as even rank-4 sublattices of $`L_{5, 2} = D_4 (+) U (+) <-2>`$ (Gram determinants 4, $`-4`$, and 4). Combining the complexified Regge saddle structure with the 62-mode fluctuation Morse spectrum, discrete Hadamard Cauchy evolution, discrete causal-diamond finiteness, and exact 6-port unitary transfer on $`D_{3, 1}`$ produces a sharp separation:

| Criterion | $`(4, 0)`$ Euclidean | $`(3, 1)`$ Lorentzian | $`(2, 2)`$ Split Two-Time |
| --- | --- | --- | --- |
| Primitive even in $`L_{5, 2}`$ (Gram det) | Yes ($`+4`$) | Yes ($`-4`$) | Yes ($`+4`$) |
| Causal complex 4-volume ($`\mathrm{Im} V_4 > 0`$) | No ($`+1.1571`$) | Yes (`+1.1692i`, $`\min \mathrm{Im} = +1.05 \times 10^{-3}`$) | No ($`-1.4905`$) |
| Pure oscillatory Lorentzian action ($`+i S_L`$) | No ($`+0.26943`$ real) | Yes (`+0.23191i`) | No ($`-0.08331`$ real) |
| GHP divergent modes on natural contour | 31/31 | 0/31 (62/62 damped on $`J_0`$) | 31/31 (real action) |
| Hadamard 20-step growth ($`\min E`$) | $`4.06 \times 10^{+13}`$ (0.0) | $`1.00 \times 10^{+0}`$ (0.0, unitary) | $`2.29 \times 10^{+8}`$ ($`-4.0`$, indefinite) |
| Causal diamond at $`T = 4`$ | 0 (no lightcone) | 33 (finite: $`8, 33, 120, 329`$) | Infinite (`(2, m, m, 0)` for all `m in Z`) |
| Ghost-free spin-2 TT polarizations | 0 | 2 | 0 |
| Joint dynamical pass | Fail | **Unique Pass** | Fail |

On $`D_{3, 1}`$, the discrete causal diamonds between $`(0, 0, 0, 0)`$ and `(T, 0, 0, 0)` contain strictly finite vertex counts (8 at $`T = 2`$, 33 at $`T = 4`$, 120 at $`T = 6`$, 329 at $`T = 8`$), whereas on $`(2, 2)`$ the entire infinite family `(2, m, m, 0)` (2,001 integer witnesses explicitly verified for $`|m| \le 1000`$) lies inside the $`T = 4`$ diamond. Finally, the $`O_h`$-isotropic 6-port discrete unitary transfer operator $`U`$ on $`D_{3, 1}`$ is verified directly as a dense `48 x 48` matrix at $`L = 2`$ (`||U^dagger U - I||_max = 2.22e-16`, $`\max |sigma - 1| = 0.00 \times 10^{+0}`$, `||U|| = 1.000000000000`) and via $`L = 8, T = 3`$ time evolution ($`normErr = 1.11 \times 10^{-16}`$, $`outsideCone = 0.00 \times 10^{+0}`$, $`wrongParity = 0.00 \times 10^{+0}`$).

---

## Honest Structural Boundaries

1. **Quadratic and low-dimensional nonlinear thimble convergence does not automatically establish a unique non-perturbative 4D contour.** Test 1 proves exact Picard-Lefschetz damping of all 62/62 curved $`D_4`$ non-gauge modes, exact Stokes continuity in the 1D quartic conformal potential, and exact 2D curved thimble integration with $`u^2 s^2`$ coupling. In full interacting 4D discrete gravity with thousands of coupled simplices, determining the complete homology decomposition of the integration cycle across all complex saddles, branch cuts, and Stokes walls remains an open numerical problem.
2. **A finite Planckian cell cutoff does not evade the FLT sub-horizon perturbation obstruction on $`(0^+, +infty)`$.** Test 2 shows explicitly that shrinking the initial cutoff to any sub-horizon scale $`0 < a_{\mathrm{min}} < 1 / H`$ fails to stabilize high-$`l`$ perturbations on the real Lorentzian lapse integral and can even break initial-slice $`phi_0`$ Gaussian integrability at low $`l`$. Stabilizing perturbations on the discrete lattice requires either a super-bounce cutoff $`a_{\mathrm{min}} \ge 1 / H`$ (where the saddle lapse is purely real) or a Robin/momentum boundary condition (such as Di Tucci-Lehners $`p_q(0) = -3 i`$) that shifts the active thimble onto the Hartle-Hawking saddle.
3. **Complexified Regge saddle selection operates on a fixed triangulation and does not yet solve the non-perturbative sum over all 4D Lorentzian triangulations.** Test 3 demonstrates on a fixed curved $`N = 2`$ $`D_4`$ triangulation inside $`L_{5, 2}`$ that $`(3, 1)`$ is the unique signature combining causal $`\mathrm{Im}(V_4) > 0`$, purely oscillatory $`+i S_L`$ thimble convergence, Hadamard unitarity, finite causal diamonds, 2 spin-2 graviton polarizations, and `||U|| = 1` transfer positivity. Evaluating the full non-perturbative sum over all 4D causal triangulations, topology changes, and continuum renormalization-group fixed points remains open.
