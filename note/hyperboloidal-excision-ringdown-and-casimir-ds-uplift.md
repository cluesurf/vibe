# Hyperboloidal Excision Ringdown, Curved Multi-Vertex Regge Faddeev-Popov Thimbles, and 5D Casimir de Sitter Uplift

## Summary of Scope and Verified Results

This note records the exact numerical, executable-verification, and Lean 4.35.0 formalization outputs for three coupled gravity and cosmology studies:

1. **Part 1 (Fixed-Schwarzschild Hyperboloidal Trapped-Interior Excision Ringdown and Bondi News Tail):** Solves the linear massless scalar wave equation on a fixed Schwarzschild minimal-gauge horizon-penetrating hyperboloidal background ($`M_0 = 1`$) with trapped-interior outflow-only excision at $`\sigma_{\mathrm{exc}} = 4/3`$ ($`r_{\mathrm{exc}} = 1.5\,M_0 < 2\,M_0`$) and passive test-field Killing/Bondi flux accounting over $`\Delta\tau = 180\,M_0`$ ($`\ell = 0`$) and $`\Delta\tau = 70\,M_0`$ ($`\ell = 2`$) with zero lapse clamps (`min_lapse_rescaled = 0.654654`). Achieves Bondi-balance convergence order $`p = 4.995`$ (`1.03e-6 -> 3.24e-8 -> 9.85e-10` across $`N = 128, 256, 512`$), fourth-order $`\mathscr{I}^+`$ waveform convergence ($`p = 3.970`$), RK4 vs Carpenter-Kennedy RK54 waveform agreement $`2.90 \times 10^{-10}`$, $`\ell = 0`$ late-time $`\mathscr{I}^+`$ Price-tail slope $`p_{\mathrm{tail}} = 2.184`$, and $`\ell = 2`$ fundamental QNM frequency $`\omega M_0 = 0.47847 - 0.09617\,i`$ (1.07% Re, 0.60% Im vs Leaver's exact $`0.48364 - 0.09676\,i`$). A paired super-horizon excision negative control at $`\sigma_{\mathrm{bad}} = 0.75`$ ($`r_{\mathrm{exc}} = 2.667\,M_0 > 2\,M_0`$) exhibits $`\lambda_{\mathrm{out}} = +1/6 > 0`$, admits an incoming mode breaking pure energy balance by 688.3% ($`E_{\mathrm{final}} / E_{\mathrm{initial}} = 7.883`$), and under clamped Dirichlet reflection distorts the radiated fraction by $`+0.1209`$ (0.3577 vs true 0.2368, a `+51.1%` relative shift) with 63.57% pure energy-balance error.
2. **Part 2 (Curved 16-Cell Multi-Sheet Lorentzian $`D_4`$ Regge Thimbles with Coupled Auxiliary 4D $`\Delta_{\mathrm{FP}}`$):** Evaluates zero-regulator ($`\alpha = 0`$) coupled $`d = 2`$ and $`d = 3`$ curved 16-cell causal-diamond multi-sheet Lorentzian $`D_4`$ Regge integrals ($`\max|\varepsilon_h| \ge 3.0719\text{ rad}`$ at every saddle, crossing both $`A_h`$ and $`V_4`$ square-root branch cuts onto sheet $`-1`$) paired with a genuinely coupled 2-vertex ($`X_0, X_5`$), 4-parameter $`1\text{–}5`$ diffeomorphism-orbit Faddeev-Popov measure where cross-vertex edges and the shared interior edge $`s_{05}`$ enter directly inside the slice equations $`l_k = 0`$ (`min_fp_offdiag_block_norm = 0.3008`, `min_fp_blockdiag_det_shift = 28.20%` across every node). $`\Delta_{\mathrm{FP}}`$ is evaluated identically via 81-node 4D Gauss-Hermite orbit quadrature at every quadrature node of both Method 1 (multi-sheet steepest-descent thimble) and Method 2 (independent clearance-safe deformed Cauchy contour). Across all 10 $`(\Lambda, d)`$ points ($`\Lambda \in \{5, 10, 15, 20, 30\}`$, $`d \in \{2, 3\}`$), dual-method agreement is $`\le 1.13 \times 10^{-5}`$, gauge-slice invariance with $`\Delta_{\mathrm{FP}}`$ holds to $`\le 1.44 \times 10^{-5}`$ (and $`1.83 \times 10^{-10}`$ to $`2.90 \times 10^{-7}`$ for $`\Lambda \ge 10`$), whereas dropping $`\Delta_{\mathrm{FP}}`$ breaks invariance by 8.37% to 137.33% on $`\langle V_4 \rangle`$ and 31.32% to 260.98% on $`\langle A_{\mathrm{sl}} \rangle`$. Collapsing to the principal square-root branch fails by $`\ge 3.81 \times 10^{24}`$.
3. **Part 3 (5D $`\zeta(5)`$ Covering-Circle Bulk Casimir Stabilization, Einstein-Frame Barrier Peak, and Non-Circular KK-Hessian Relaxation on Warped $`\{3,3,3,4,3\}`$):** Implements the 5D (4+1D) periodic covering-circle ($`S^1`$, circumference $`2L`$) bulk Casimir energy density $`V_{\mathrm{Cas}}^{5\mathrm{D}}(L) = -(3\zeta(5)/(64\pi^2 L^4)) \cdot (15/16)(N_F - N_B)`$ (twice the single-real-scalar $`S^1/\mathbb{Z}_2`$ interval density $`-3\zeta(5)/(128\pi^2 L^4)`$ of Ponton & Poppitz 2001, equivalently counting two-real-component complex multiplets on $`S^1/\mathbb{Z}_2`$) with $`N_B = 4`$ anti-periodic bosons and $`N_F = 16`$ anti-periodic fermions ($`c_{\mathrm{Cas}}^{5D} = 0.05540418325338669`$, dual-verified via 2000-mode Euler-Maclaurin $`\zeta(5)`$ and alternating $`\eta(5)`$ sums to $`2.22 \times 10^{-16}`$), inside a semiclassical phenomenological Einstein-frame 2-modulus $`(\phi, \sigma)`$ warped $`\{3,3,3,4,3\}`$ effective potential where $`V(\phi, \sigma) \to 0^+`$ as $`\phi \to \infty`$. Across all 5 discrete golden-ratio warp shells $`L_5 \in \{20, 26, 30, 34, 40\}`$, Newton polishing verifies a stationary de Sitter minimum ($`V_{\min} > 0`$, $`\Vert \nabla V\Vert \le 1.74 \times 10^{-16}`$), a true local-maximum barrier peak $`\phi_{\mathrm{bar}} > \phi_{\min}`$ ($`|V'(\phi_{\mathrm{bar}})| \le 1.02 \times 10^{-20}`$, $`V''(\phi_{\mathrm{bar}}) < 0`$, $`V(\phi_{\mathrm{bar}}) > V(\phi_{\min}) > 0`$), and positive-definite relaxed Hessian $`H_{\mathrm{relaxed}} = H_{\mathrm{bare}} - g_{\mathrm{warp}}^2 \hat{S}_{\mathrm{KK}}`$ built from a strictly non-circular 64-mode physical KK Schur complement $`\hat{S}_{\mathrm{KK}} = \sum_{n=1}^{64} (C_n C_n^T)/M_{\mathrm{KK},n}^2`$ independent of $`H_{\mathrm{bare}}`$ ($`0.0298\,\mathrm{ppm}`$ backreaction at $`L_5 = 34`$). Paired negative controls confirm global runaway ($`V'(\phi) < 0`$ everywhere) when $`c_{\mathrm{Cas}} = 0`$ and a tachyonic eigenvalue ($`\lambda_{\min} < 0`$) whenever $`g_{\mathrm{warp}} = 1.5\,g_{\mathrm{crit}}`$.

### Parameter Disclosure

- **Fixed continuous model parameters:** $`k_{\mathrm{continuous},\mathrm{fixed}} = 7`$ (Part 3 fixed effective couplings $`\beta = 2.0`$, $`\varepsilon_{\mathrm{dS}} = 0.02`$, $`A_f = 0.25`$, $`A_c = 0.50`$, $`\alpha_w = 0.08`$, $`\gamma_c = 0.20`$, $`c_{\sigma} = 0.35`$, with $`A_b = A_c^2 / (4 A_f)`$ fixed by Tier-1 cancellation).
- **Per-shell tuned continuous parameters:** $`k_{\mathrm{continuous},\mathrm{per},\mathrm{shell},\mathrm{tuned}} = 2`$ ($`B_{\mathrm{GW}}(L_5)`$ and $`U_{\mathrm{up}}(L_5)`$ selected per discrete $`L_5`$ shell to anchor $`\phi_0 = k L_5`$ and $`\varepsilon_{\mathrm{dS}} = 0.02`$).
- **Part 1 and Part 2 continuous parameters:** 0 fitted continuous parameters (Part 1 uses a fixed geometric initial pulse $`A = 0.12`$, $`\sigma_c = 0.45`$, $`w_p = 0.085`$, excision $`\sigma_{\mathrm{exc}} = 4/3`$, $`\varepsilon_{\mathrm{KO}} = 0.025`$, and Part 2 uses $`\alpha = 0`$, fixed 16-cell boundary geometry $`s_{\mathrm{sl}} = 0.7975`$, $`s_{\mathrm{eq}} = 2.0`$, $`L_0^2 = 1.1664`$, $`K_{\mathrm{shell}} = 24`$, $`\mu_{\mathrm{shell}} = 1.20`$, and fixed coupled 4-parameter gauge-slice coefficients).
- **Discrete structural parameters:** $`k_{\mathrm{discrete}} = 7`$ ($`N_B = 4`$, $`N_F = 16`$, $`d \in \{2, 3\}`$, $`N_{\mathrm{KK,Cas}} = 2000`$, $`N_{\mathrm{KK,Schur}} = 64`$, $`2`$ interior gauge-orbit vertices, $`4`$ gauge parameters).
- **Randomness:** Zero PRNGs, zero wall-clock timestamps. All runs are bit-identical across repeats.

---

## Part 1: Fixed-Schwarzschild Hyperboloidal Excision Ringdown and Bondi News Tail

### Explicit Background Scope

Part 1 solves the linear massless scalar wave equation $`\Box_g \Phi = 0`$ on a **fixed Schwarzschild minimal-gauge horizon-penetrating hyperboloidal background** ($`M_0 = 1`$, compactified radial coordinate $`\sigma = 2 M_0 / r \in [0, \sigma_{\mathrm{exc}}]`$, outward grid coordinate $`\rho = 1 - \sigma / \sigma_{\mathrm{exc}} \in [0, 1]`$, rescaled time $`T = \tau / (2 M_0)`$) using fourth-order Strand 4-2 diagonal-norm SBP spatial differences (`strand_sbp42_identity_err = 1.11e-16`), smooth $`\sigma^2`$-weighted negative-semidefinite SBP Kreiss-Oliger dissipation ($`\varepsilon_{\mathrm{KO}} = 0.025`$), and passive test-field Killing/Bondi energy accounting.

In these coordinates the exact characteristic speeds $`\lambda = d\rho / dT`$ are

$$\lambda_{\mathrm{out}}(\sigma) = \frac{1 - \sigma}{2 \sigma_{\mathrm{exc}}}, \qquad \lambda_{\mathrm{in}}(\sigma) = -\frac{\sigma^2}{2 \sigma_{\mathrm{exc}} (1 + \sigma)}.$$

At future null infinity $`\mathscr{I}^+`$ ($`\sigma = 0`$, $`\rho = 1`$), $`\lambda_{\mathrm{in}} = 0`$ and $`\lambda_{\mathrm{out}} = +3/8 > 0`$ (pure outflow). At the fixed event horizon ($`\sigma = 1`$), $`\lambda_{\mathrm{out}} = 0`$ and $`\lambda_{\mathrm{in}} = -3/16 < 0`$. At the trapped-interior excision surface ($`\sigma_{\mathrm{exc}} = 4/3`$, $`r_{\mathrm{exc}} = 1.5\,M_0`$, $`\rho = 0`$), both speeds are strictly negative, $`\lambda_{\mathrm{in}} = -2/7 = -0.285714`$ and $`\lambda_{\mathrm{out}} = -1/8 = -0.125000`$, so zero incoming characteristics enter the exterior domain and zero boundary conditions are imposed at $`\rho = 0`$.

### Resolution Convergence, Dual-Integrator Check, and QNM/Price-Tail Table (`results-full.json`)

| Run | $`N`$ | Integrator | $`\Delta\tau / M_0`$ | Bondi Rel Err | Ext Energy Rel Err | $`M_{\mathrm{Bondi,final}}`$ (passive) | $`p_{\mathrm{tail}}`$ | QNM $`\omega M_0`$ |
| :--- | ---: | :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| $`ell0_{\mathrm{N128},\mathrm{RK4}}`$ | 128 | RK4 | 180 | $`1.034 \times 10^{-6}`$ | $`1.738 \times 10^{-4}`$ | 1.004566022 | 2.197 | n/a |
| $`ell0_{\mathrm{N256},\mathrm{RK4}}`$ | 256 | RK4 | 180 | $`3.243 \times 10^{-8}`$ | $`5.451 \times 10^{-6}`$ | 1.004566966 | 2.185 | n/a |
| $`ell0_{\mathrm{N512},\mathrm{RK4}}`$ | 512 | RK4 | 180 | $`9.847 \times 10^{-10}`$ | $`1.655 \times 10^{-7}`$ | 1.004566996 | 2.184 | n/a |
| $`ell0_{\mathrm{N256},\mathrm{CKRK54}}`$ | 256 | CK-RK54 | 180 | $`3.243 \times 10^{-8}`$ | $`5.451 \times 10^{-6}`$ | 1.004566966 | 2.185 | n/a |
| $`ell2_{\mathrm{N256},\mathrm{RK4},\mathrm{QNM}}`$ | 256 | RK4 | 70 | $`3.196 \times 10^{-8}`$ | $`3.890 \times 10^{-6}`$ | 1.004519001 | `null` | `0.47847 - 0.09617 i` |

- **Convergence orders:** Bondi balance $`p = 4.995`$, exterior Killing energy balance $`p = 4.995`$, $`\mathscr{I}^+`$ waveform $`L^2`$ convergence $`p = 3.970`$.
- **Dual-integrator cross-check (RK4 vs CK-RK54 at $`N = 256`$):** $`\mathscr{I}^+`$ waveform relative difference $`2.896 \times 10^{-10}`$, passive final Bondi mass relative difference $`5.446 \times 10^{-13}`$.
- **Monotonicity and lapse safety:** `lapse_clamps_triggered = 0`, `min_lapse_rescaled = 0.654654`, `monotone_bondi_mass = true`, `max_bondi_upward_glitch = 0.0` on all 5 runs.
- **$`\ell = 2`$ QNM benchmark vs Leaver ($`0.48364 - 0.09676\,i`$):** 1.07% real-part error, 0.60% imaginary-part error (`price_tail_exponent_measured = null`, no 0.0 sentinel).

### Paired Negative Control: Super-Horizon Excision ($`\sigma_{\mathrm{bad}} = 0.75`$, $`r_{\mathrm{exc}} = 2.667\,M_0 > 2\,M_0`$)

Placing the excision boundary outside the horizon gives $`\lambda_{\mathrm{in}} = -0.214286`$ and $`\lambda_{\mathrm{out}} = +0.166667 > 0`$ (`outflow_only_causality_violated = true`), admitting an incoming characteristic mode into the exterior domain:

1. **Incoming characteristic drive (SAT penalty injecting a smooth incoming pulse on $`\lambda_{\mathrm{out}} > 0`$):** pure energy-balance error 6.883 (688.3%), final-to-initial exterior energy ratio 7.883 (`incoming_mode_admitted_at_cut = true`).
2. **Clamped Dirichlet mirror at $`\sigma_{\mathrm{bad}} = 0.75`$:** pure energy-balance error 0.6357 (63.57%), radiated fraction 0.3577 vs true Schwarzschild 0.2368 (absolute shift 0.1209, `+51.1%` relative distortion), and spurious reflection ratio 1.000.

---

## Part 2: Curved 16-Cell Multi-Sheet Lorentzian $`D_4`$ Regge Thimbles with Coupled 4D $`\Delta_{\mathrm{FP}}`$

### Explicit Architecture Scope

Part 2 pairs the curved 16-cell causal-diamond multi-sheet Lorentzian $`D_4`$ Regge moduli $`(z_1, z_2[, z_3])`$ ($`\alpha = 0`$, nonzero deficit angles $`\max|\varepsilon_h| \ge 3.0719\text{ rad}`$ at every saddle) with a genuinely coupled auxiliary 2-vertex ($`X_0(\xi_0, \xi_1)`$, $`X_5(\xi_2, \xi_3)`$), 4-parameter $`1\text{–}5`$ diffeomorphism-orbit Faddeev-Popov measure. Both cross-vertex edge combinations and the shared interior Lorentzian edge $`s_{05}(\xi) = \eta(X_0 - X_5)`$ enter directly inside the slice equations $`l_k = 0`$ for both Gauge 1 and Gauge 2, guaranteeing full-rank nonzero off-diagonal $`2 \times 2`$ Jacobian blocks at every root $`\xi^*`$ (`min_fp_offdiag_block_norm >= 0.3008`, `min_fp_blockdiag_det_shift >= 28.20%`). The 81-node 4D Gauss-Hermite orbit integral for $`\Delta_{\mathrm{FP}}`$ is evaluated identically at every quadrature node of **both** Method 1 (steepest-descent multi-sheet thimble) and Method 2 (clearance-safe deformed Cauchy contour). As stated in the disclosure, this coupled auxiliary 4-parameter orbit measure is distinct from a full dynamical multi-simplex Regge action where $`X_0`$ and $`X_5`$ enter as independent dynamical action degrees of freedom.

### Complete Results Across $`d \in \{2, 3\}`$ and $`\Lambda \in \{5, 10, 15, 20, 30\}`$ (`results-full.json`)

| $`d`$ | $`\Lambda`$ | $`\max\vert \varepsilon_h\vert`$ (rad) | Min Offdiag $`\Vert J_{05}\Vert`$ | Min $`\det`$ Shift | Dual-Method Err | With $`\Delta_{\mathrm{FP}}`$ ($`\langle V_4 \rangle`$ / $`\langle A_{\mathrm{sl}} \rangle`$) | Without $`\Delta_{\mathrm{FP}}`$ ($`\langle V_4 \rangle`$ / $`\langle A_{\mathrm{sl}} \rangle`$) | Principal-Branch Err |
| :-: | ---: | ---: | ---: | ---: | ---: | :--- | :--- | ---: |
| 2 | 5 | 3.3312 | 0.5415 | 28.20% | $`1.58 \times 10^{-6}`$ | $`1.35 \times 10^{-5}`$ / $`1.06 \times 10^{-5}`$ | 122.04% / 86.15% | $`1.06 \times 10^{+25}`$ |
| 2 | 10 | 3.0719 | 0.5001 | 28.20% | $`1.65 \times 10^{-6}`$ | $`2.90 \times 10^{-7}`$ / $`2.67 \times 10^{-7}`$ | 105.32% / 93.45% | $`1.98 \times 10^{+70}`$ |
| 2 | 15 | 3.1032 | 0.4825 | 28.20% | $`1.49 \times 10^{-6}`$ | $`1.22 \times 10^{-9}`$ / $`1.55 \times 10^{-9}`$ | 132.85% / 260.98% | $`3.26 \times 10^{+69}`$ |
| 2 | 20 | 3.1207 | 0.6831 | 28.20% | $`1.47 \times 10^{-6}`$ | $`2.49 \times 10^{-10}`$ / $`5.95 \times 10^{-10}`$ | 15.42% / 47.18% | $`1.10 \times 10^{+70}`$ |
| 2 | 30 | 3.1412 | 1.0488 | 28.21% | $`1.49 \times 10^{-6}`$ | $`1.97 \times 10^{-10}`$ / $`6.12 \times 10^{-10}`$ | 8.56% / 32.40% | $`9.01 \times 10^{+70}`$ |
| 3 | 5 | 3.3415 | 0.3403 | 28.20% | $`1.11 \times 10^{-5}`$ | $`1.44 \times 10^{-5}`$ / $`1.13 \times 10^{-5}`$ | 121.66% / 86.05% | $`3.81 \times 10^{+24}`$ |
| 3 | 10 | 3.0795 | 0.3123 | 28.20% | $`1.04 \times 10^{-5}`$ | $`2.83 \times 10^{-7}`$ / $`2.61 \times 10^{-7}`$ | 105.67% / 93.88% | $`1.69 \times 10^{+70}`$ |
| 3 | 15 | 3.1126 | 0.3008 | 28.20% | $`1.09 \times 10^{-5}`$ | $`1.19 \times 10^{-9}`$ / $`1.52 \times 10^{-9}`$ | 137.33% / 242.37% | $`3.42 \times 10^{+69}`$ |
| 3 | 20 | 3.1312 | 0.3900 | 28.20% | $`1.08 \times 10^{-5}`$ | $`2.39 \times 10^{-10}`$ / $`5.67 \times 10^{-10}`$ | 15.34% / 46.19% | $`6.20 \times 10^{+69}`$ |
| 3 | 30 | 3.1531 | 0.6991 | 28.21% | $`1.13 \times 10^{-5}`$ | $`1.83 \times 10^{-10}`$ / $`5.64 \times 10^{-10}`$ | 8.37% / 31.32% | $`1.30 \times 10^{+71}`$ |

Every row crosses both $`A_h`$ and $`V_4`$ square-root branch cuts (`crossed_sheet_a_minus_one = true`, `crossed_sheet_v_minus_one = true`), evaluates $`Delta_{\mathrm{FP}}`$ at every node of both methods (`fp_evaluated_every_node_both_methods = true`), and shows $`> 76{,}000x`$ to $`> 4.5e8x`$ suppression of gauge-slice error when $`\Delta_{\mathrm{FP}}`$ is included.

---

## Part 3: 5D Bulk Casimir Stabilization, Einstein-Frame Barrier Peak, and Non-Circular KK-Hessian Relaxation

### Exact 5D (4+1D) Bulk Casimir Formula and Dual-Method Verification

On the periodic covering circle $`S^1`$ of circumference $`2L`$ for a 5D orbifold interval $`S^1/\mathbb{Z}_2`$ of length $`L`$ (twice the single-real-scalar $`S^1/\mathbb{Z}_2`$ interval density $`-3\zeta(5)/(128\pi^2 L^4)`$ of Ponton & Poppitz 2001, equivalently counting two-real-component complex multiplets on $`S^1/\mathbb{Z}_2`$), each periodic degree of freedom contributes $`V_{\mathrm{Cas}}^{5\mathrm{D}}(L) = -3\zeta(5)/(64\pi^2 L^4)`$, while an anti-periodic field acquires the factor $`-(1 - 2^{-4}) = -15/16`$ (with opposite overall signs for bosons vs fermions). With $`N_B = 4`$ anti-periodic bosons and $`N_F = 16`$ anti-periodic fermions, the net negative 5D bulk Casimir coefficient is

$$c_{\mathrm{Cas}}^{5\mathrm{D}} = \frac{3\zeta(5)}{64\pi^2} \cdot \frac{15}{16} (N_F - N_B) = 0.05540418325338669.$$

Evaluating $`\zeta(5) = \sum_{n=1}^{2000} n^{-5} + \text{Euler-Maclaurin tail} = 1.0369277551433698`$ and $`\eta(5) = \sum_{n=1}^{2000} (-1)^{n-1} n^{-5} + \frac{1}{2}(2001)^{-5} = 0.9721197704469093`$ matches the exact analytical coefficient and $`\eta(5)/\zeta(5) = 15/16`$ to relative error $`2.22 \times 10^{-16}`$.

### Einstein-Frame Potential, True Barrier Peak, and Non-Circular KK Schur Complement

The rescaled 2-modulus Einstein-frame effective potential ($`\tilde{V} = e^{4\phi_0} V`$) is

$$\tilde{V}(\phi, \sigma) = U_{\mathrm{up}}\,e^{-2(\phi - \phi_0)} + e^{-4(\phi - \phi_0)}\!\left[B_{\mathrm{GW}}\,e^{-\beta(\phi - \phi_0)} + \left(\frac{A_f}{\sigma^4} - \frac{A_c}{\sigma^2} + A_b\right) - \frac{c_{\mathrm{Cas}}^{5\mathrm{D}}}{\phi^4}\bigl(1 + \alpha_w(\sigma - 1) + \gamma_c(\sigma - 1)^2\bigr)\right],$$

which satisfies $`\tilde{V}(\phi, \sigma) \to 0^+`$ as $`\phi \to +\infty`$, producing a genuine metastable local de Sitter minimum $`\phi_{\min} \approx \phi_0 = k L_5`$ ($`k = \ln\frac{1+\sqrt{5}}\{2\} = 0.481212`$) separated from decompactification at $`\phi \to \infty`$ by a Newton-verified local maximum barrier peak $`\phi_{\mathrm{bar}} > \phi_{\min}`$ with $`|V'(\phi_{\mathrm{bar}})| \le 1.02 \times 10^{-20}`$ and $`V''(\phi_{\mathrm{bar}}) < 0`$.

The KK-Hessian warp-constraint relaxation subtracts a strictly non-circular 64-mode physical KK Schur complement built from $`M_{\mathrm{KK},n} = \pi n / L_5`$ and $`C_n = [(\sqrt{c_{\mathrm{Cas}}^{5\mathrm{D}}}/\phi_0^2)(-1)^{n-1}/\sqrt{n},\, 0.35/\sqrt{n}]^T`$ with zero dependence on $`H_{\mathrm{bare}}`$:

$$\hat{S}_{\mathrm{KK}} = \sum_{n=1}^{64} \frac{C_n C_n^T}{M_{\mathrm{KK},n}^2}, \qquad H_{\mathrm{relaxed}}(g_{\mathrm{warp}}) = H_{\mathrm{bare}} - g_{\mathrm{warp}}^2 \hat{S}_{\mathrm{KK}}.$$

### Discrete Golden-Ratio Shell Scan (`results-full.json`)

| $`L_5`$ | $`\phi_{\min}`$ | $`\tilde{V}_{\min}`$ | $`\phi_{\mathrm{bar}}`$ | $`\tilde{V}_{\mathrm{bar}}`$ | $`V''(\phi_{\mathrm{bar}})`$ | $`\lambda_{\min}(H_{\mathrm{rel}})`$ | $`g_{\mathrm{warp}} / g_{\mathrm{crit}}`$ | KK Backreaction | No-Casimir $`\max V'`$ | Violated ($`1.5 g_{\mathrm{crit}}`$) $`\lambda_{\min}`$ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- | ---: | ---: | ---: |
| 20 | 9.6242 | $`1.292 \times 10^{-7}`$ | 10.1129 | $`4.897 \times 10^{-7}`$ | `-3.023e-6` | $`2.289 \times 10^{-5}`$ | `1.00e-4 / 0.2534` | $`0.0298\,\mathrm{ppm}`$ | `-2.40e-14` | `-4.191e-5` |
| 26 | 12.5115 | $`4.522 \times 10^{-8}`$ | 13.0051 | $`1.769 \times 10^{-7}`$ | `-1.079e-6` | $`8.213 \times 10^{-6}`$ | `7.69e-5 / 0.1970` | $`0.0298\,\mathrm{ppm}`$ | `-2.76e-17` | `-1.523e-5` |
| 30 | 14.4364 | $`2.551 \times 10^{-8}`$ | 14.9321 | $`1.011 \times 10^{-7}`$ | `-6.131e-7` | $`4.674 \times 10^{-6}`$ | `6.67e-5 / 0.1714` | $`0.0298\,\mathrm{ppm}`$ | `-3.40e-19` | `-8.711e-6` |
| **34** | **16.3612** | **$`1.546 \times 10^{-8}`$** | **16.8587** | **$`6.182 \times 10^{-8}`$** | **`-3.733e-7`** | **$`2.849 \times 10^{-6}`$** | **`5.88e-5 / 0.1516`** | **$`0.0298\,\mathrm{ppm}`$** | **`-4.46e-21`** | **`-5.327e-6`** |
| 40 | 19.2485 | $`8.072 \times 10^{-9}`$ | 19.7478 | $`3.257 \times 10^{-8}`$ | `-1.957e-7` | $`1.496 \times 10^{-6}`$ | `5.00e-5 / 0.1292` | $`0.0298\,\mathrm{ppm}`$ | `-7.37e-24` | `-2.805e-6` |

At the $`L_5 = 34`$ benchmark, the non-circular Schur matrix entries are $`\hat{S}_{11} = 1.0885 \times 10^{-4}`$, $`\hat{S}_{12} = 3.2498 \times 10^{-2}`$, and $`\hat{S}_{22} = 17.2455`$, the physical warped minimum energy density is $`V_{\min,\mathrm{phys}} = 5.848 \times 10^{-37}`$, and $`\det(H_{\mathrm{relaxed}}) = 5.699 \times 10^{-6} > 0`$.

---

## Lean 4.35.0 Formalization Summary

Module: `code/proof/Vibe/HyperboloidalExcisionRingdownAndCasimirDeSitterUplift.lean` (0 errors, 0 warnings under `-D linter.unusedVariables=true -D linter.unusedTactic=true`, 0 `sorry`, 0 custom axioms, 0 `native_decide`, `check-lean-hygiene.ts --strict-portability` `CLEAN PASS`, `check-lean-refuto.ts` `3/3 KILLED, 0 survived, 0 malformed`).

1. **`thm_hercd_outflow_excision_energy_monotonicity_and_bondi_balance`:** Proves exact fixed-Schwarzschild minimal-gauge characteristic speed signs ($`\lambda_{\mathrm{in}}, \lambda_{\mathrm{out}} < 0`$ for $`\sigma > 1`$, $`\lambda_{\mathrm{in}} = 0`$ and $`\lambda_{\mathrm{out}} > 0`$ at $`\sigma = 0`$, and $`\lambda_{\mathrm{out}} > 0`$ for $`0 < \sigma < 1`$, while the horizon equality $`\lambda_{\mathrm{out}} = 0`$ at $`\sigma = 1`$ is verified directly in the Rust unit tests), exact Strand 4-2 diagonal-norm SBP boundary identity and constant-coefficient outflow advection energy monotonicity on `Fin 10`, and the abstract FTC Bondi mass-loss law $`M_B' = -N^2 \le 0`$.
2. **`thm_hercd_curved_multivertex_regge_fp_invariance_and_multisheet_cover`:** Proves multi-variable Jacobian transition law $`\det(J_2 J_1^{-1}) = \det(J_2)/\det(J_1)`$ and $`\det(J_2 J_1^{-1})\det(J_1) = \det(J_2)`$ for invertible $`n \times n`$ matrices, constructs a genuinely coupled 2-vertex witness `coupledTwoVertexJac a b c05` ($`c_{05} \neq 0`$) with strictly nonzero off-diagonal entries and $`\det J = ab + c_{05}^2 \neq ab`$, proves exact Faddeev-Popov change-of-variables expectation invariance with a curved-deficit-weighted observable ($`curvedDeficitObservable eps y = eps * y`$, yielding exact $`\varepsilon`$ with $`\Delta_{\mathrm{FP}}`$ vs $`(3/4)\varepsilon \neq \varepsilon`$ without $`\Delta_{\mathrm{FP}}`$), and proves 2-sheeted Riemann square-root $`\mathbb{Z}_2`$ monodromy, $`4\pi`$ sheet return, exact $`4\pi`$ Cauchy integral cancellation, and nonzero principal-branch jump $`2i\sqrt{r}`$.
3. **`thm_hercd_casimir_desitter_uplift_and_warp_constraint_stability`:** Proves strict de Sitter minimum $`V(16, 1) > 0`$, exact stationarity $`\partial_\phi V = 0`$ and $`\partial_\sigma V = 0`$, exact second-derivative `HasDerivAt` identities linking `benchmarkBareHessian` directly to `warpedCasimirPotential` for all three second partial derivatives ($`H_{11} = 5891 / 104857600`$, strictly nonzero mixed partial $`H_{12} = -1 / 262144 \neq 0`$, $`H_{22} = 2`$), non-diagonal Sylvester $`2 \times 2`$ positive definiteness of $`benchmarkRelaxedHessian delta := benchmarkBareHessian - delta \cdot benchmarkKkRelaxMatrix`$ for $`0 \le \delta \le 1`$, global runaway ($`V'(\phi) < 0`$ for all $`\phi \neq 0`$) when $`c_{\mathrm{Cas}} = 0`$, tachyonic instability for $`\delta \ge 2`$, and the explicit UV-residual scope boundary showing arbitrary constant shifts $`\Lambda_{\mathrm{uv}}`$ preserve stationarity while shifting $`V_{\min}`$.

---

## Candid Open Boundaries

- **Part 1** solves the linear scalar wave equation on a fixed Schwarzschild hyperboloidal background with passive flux accounting. **All dynamical metric backreaction** (both 1+1D nonlinear spherical Einstein-Klein-Gordon collapse with moving apparent-horizon excision and 3+1D non-spherical dynamical backreaction) remains open.
- **Part 2** pairs curved 16-cell multi-sheet moduli with a coupled auxiliary 2-vertex 4-parameter $`\Delta_{\mathrm{FP}}`$ orbit measure at finite simplicial resolution. A full dynamical multi-simplex Regge action with $`X_0, X_5`$ as independent action degrees of freedom and continuum $`a \to 0`$ non-perturbative 4D quantum-gravity UV completion across arbitrary topologies remain open.
- **Part 3** demonstrates a finite-cutoff effective 5D radion/Casimir de Sitter uplift mechanism with two per-shell tuned parameters ($`B_{\mathrm{GW}}(L_5), U_{\mathrm{up}}(L_5)`$). It does **not** provide a zero-free-parameter derivation of the observed $`10^{-122}\,M_{\mathrm{Pl}}^4`$ cosmological constant, and metric backreaction beyond leading EFT power counting remains open.

---

## Reproducibility Commands

- Rust unit tests (8/8 pass): `cargo test --release -p hyperboloidal-excision-ringdown-casimir-ds-rust`
- Rust smoke/full JSON generation: `cargo run --release -p hyperboloidal-excision-ringdown-casimir-ds-rust -- --mode full --output code/compute/physics/hyperboloidal-excision-ringdown-casimir-ds-rust/results-full.json`
- TypeScript verifier (11/11 live mutants killed, bit-identical stdout): `npx tsx test/verify/hyperboloidal-excision-ringdown-and-casimir-ds-uplift-lab.ts`
- Lean 4.35.0 build, hygiene, and Refuto audit: `lake --dir code/proof env lean -D linter.unusedVariables=true -D linter.unusedTactic=true code/proof/Vibe/HyperboloidalExcisionRingdownAndCasimirDeSitterUplift.lean`
