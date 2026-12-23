# Macro General Relativity and Observational Cosmology Frontiers

Extending discrete spacetime phenomenology beyond spherical Schwarzschild metrics and background Hubble expansion requires four concrete observational tests: rotating Kerr black-hole horizons and shadows, stochastic gravitational-wave backgrounds across space-based and pulsar-timing bands, late-time linear structure growth, and precision weak-field plus primordial consistency bounds. Each observable either passes current astrophysical constraints or exposes a sharp falsification threshold.

All exact algebraic and calculus theorems below are formalized in `code/proof/Vibe/MacroGRKerrAndCosmologyFrontiers.lean`. All numerical tables, RK4 integrations, LISA signal-to-noise calculations, and eight live perturbed-computation negative-control mutants are reproduced deterministically by `test/verify/macro-gr-kerr-and-cosmology-frontiers.ts`.

## Rotating Kerr Horizons and Spin-Dependent Echoes

In geometric units ($`G = c = 1`$), a Kerr black hole of mass $`M`$ and angular momentum parameter $`a = a_* M`$ ($`0 \le a_* < 1`$) has outer and inner horizons $`r_\pm = M \pm \sqrt{M^2 - a^2}`$, ergosphere $`r_{\mathrm{erg}}(\theta) = M + \sqrt{M^2 - a^2 \cos^2 \theta}`$, horizon angular velocity $`\Omega_H = a / (r_+^2 + a^2) = a / (2 M r_+)`$, and surface gravity

```text
κ_+ = (r_+ − r_-) / (2 (r_+² + a²)) = √(1 − a_*²) / (2 M (1 + √(1 − a_*²)))
```

The Hawking temperature is $`T_H = \hbar c \kappa_+ / (2 \pi k_B)`$ in SI units, vanishing smoothly at extremality $`a_* = 1`$. Near the outer horizon along the polar axis ($`\theta = 0`$, where $`\Sigma(r_+, 0) = r_+^2 + a^2 = 2 M r_+`$), the Rindler proper distance $`\rho`$ relates to the Boyer-Lindquist radial offset by $`\delta r = (1/2) \kappa_+ \rho^2`$. Placing a discrete horizon membrane at the saturated $`D_3`$ unit-volume spacing $`a_{\mathrm{vol1}} = 2 \sqrt{3 \ln 3} \ell_P = 3.630884 \ell_P \approx 5.8684 \times 10^{-35} m`$ (from [planck-length-mesh-ratio.md](planck-length-mesh-ratio.md)) yields the polar ($`\theta = 0`$) Rindler leading-log round-trip tortoise cavity delay

```text
Δt_echo(M, a_*, a_vol1) = (1 / κ_+) ln(2 r_+ / (κ_+ a_vol1²))
```

At $`a_* = 0`$, $`\kappa_+ = 1 / (4 M)`$ and $`r_+ = 2 M`$, so this expression reduces identically to the Schwarzschild delay $`(8 G M / c^3) \ln(4 G M / (c^2 a_{\mathrm{vol1}}))`$. For every sub-extremal spin $`0 < a < M`$, both $`1 / \kappa_+`$ and $`2 r_+ / (\kappa_+ a_{\mathrm{vol1}}^2)`$ exceed their Schwarzschild values strictly, producing monotonic spin amplification (proved unconditionally in `thm_mgkc_kerr_horizon_surface_gravity_and_echo_amplification`). This formula captures the polar ($`\theta = 0`$) Rindler leading-log cavity delay: shifting to the equatorial plane ($`\theta = \pi / 2`$, where $`\Sigma(r_+, \pi / 2) = r_+^2`$) changes $`\Delta t_{\mathrm{echo}}`$ by $`< 0.4\%`$, outer photon-sphere cavity boundary corrections shift $`\Delta t_{\mathrm{echo}}`$ by `~1.5%` at $`a_* = 0.99`$, and the simpler coordinate-cutoff expression $`(2 / \kappa_+) \ln(r_+ / a_{\mathrm{vol1}})`$ agrees within 2.5% across $`0 \le a_* \le 0.99`$.

Equatorial circular photon orbits obey $`r (r - 3 M)^2 = 4 M a^2`$, giving prograde $`r_{ph,-}`$ and retrograde $`r_{ph,+}`$ radii $`2 M (1 + \cos((2/3) arccos(\mp a_*)))`$. At the prograde photon orbit $`r_0 = r_{ph,-}`$, the impact parameter satisfies $`\xi(r_0) = 3 \sqrt{r}_0 - a`$ and the radial potential curvature satisfies the exact spin-independent identity $`R''(r_0) = 6 r_0^2`$. From the coordinate orbital frequency $`\Omega_c = 1 / (a + r_0^{3/2} / \sqrt{M})`$ and coordinate-time Lyapunov exponent $`\lambda_L = \sqrt{3} r_0 / T(r_0)`$, the eikonal $`l = m = 2`$ ringdown mode is $`\omega_{220} = 2 \Omega_c - (i/2) \lambda_L`$, the superradiant threshold is $`\omega < 2 \Omega_H`$, and the equatorial photon-ring Lyapunov exponent is $`\gamma_L = \pi \lambda_L / \Omega_c`$ (demagnifying subring $`n`$ by $`e^{-n \gamma_L}`$).

| Spin $`a_*`$ | $`r_+ / M`$ | $`\kappa_+ M`$ | $`30 M_\odot`$ Echo $`\Delta t`$ | Amplification | Eikonal $`M \omega_{220}`$ | $`2 M \Omega_H`$ | $`e^{-\gamma_L}`$ | Edge-On $`D_{\mathrm{sh}} / M`$ | D-Shift |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | 2.0000 | 0.2500 | $`107.46\,\mathrm{ms}`$ | $`1.000\times`$ | $`0.3849 - i 0.0962`$ | 0.0000 | 0.0432 | 10.392 | 0.000 |
| 0.50 | 1.8660 | 0.2321 | $`115.78\,\mathrm{ms}`$ | $`1.077\times`$ | $`0.4882 - i 0.0930`$ | 0.2679 | 0.0914 | 10.234 | 0.196 |
| 0.70 | 1.7141 | 0.2083 | $`128.99\,\mathrm{ms}`$ | $`1.200\times`$ | $`0.5623 - i 0.0869`$ | 0.4084 | 0.1433 | 10.047 | 0.282 |
| 0.90 | 1.4359 | 0.1518 | $`177.16\,\mathrm{ms}`$ | $`1.649\times`$ | $`0.7031 - i 0.0680`$ | 0.6268 | 0.2964 | 9.677 | 0.384 |
| 0.99 | 1.1411 | 0.0618 | $`436.62\,\mathrm{ms}`$ | $`4.063\times`$ | $`0.8882 - i 0.0298`$ | 0.8676 | 0.6557 | 9.235 | 0.455 |

For a GW150914-like remnant ($`62 M_\odot`$, $`a_* = 0.68`$), the cavity delay is $`264.6\,\mathrm{ms}`$, sitting cleanly in the Einstein Telescope and Cosmic Explorer high-SNR ringdown window. For a $`10^6 M_\odot`$ supermassive merger at $`a_* = 0.90`$, the delay scales to $`~7.3 \times 10^3 s`$ in the LISA band. Evaluating the Bardeen shadow boundary $`(\alpha(r), \beta(r))`$ gives $`39.69 \mu as`$ at $`\theta_0 = 17^{\circ}`$ ($`a_* = 0`$) for M87* ($`6.5 \times 10^9 M_\odot`$, `16.8 Mpc`, consistent with the Event Horizon Telescope measurement $`42 \pm 3 \mu as`$ after bright-ring offset) and $`52.05 \mu as`$ for Sgr A* ($`4.15 \times 10^6 M_\odot`$, `8.178 kpc`, consistent with EHT $`51.8 \pm 2.3 \mu as`$).

## Stochastic Gravitational Waves in LISA and Pulsar Timing Arrays

Pulsar timing arrays detect an isotropic spin-2 gravitational-wave background through the Hellings-Downs angular correlation

```text
Γ_HD(θ) = 1/2 − (1/4) x + (3/2) x ln x,    x = (1 − cos θ) / 2
```

At small separation, $`\Gamma_{\mathrm{HD}}(0^+) = 1/2`$. At antipodal separation ($`x = 1`$, $`\theta = \pi`$), $`\Gamma_{\mathrm{HD}}(\pi) = +1/4 > 0`$, cleanly separated from both a constant monopolar clock error (`+1/2`) and an antisymmetric dipolar ephemeris error ($`(1/2) \cos \theta = -1/2`$ at $`\theta = \pi`$). Differentiating $`\Gamma_{\mathrm{HD}}`$ gives a unique strictly negative global minimum $`\Gamma_{\mathrm{HD}}(x_{\mathrm{min}}) = 1/2 - (3/2) e^{-5/6} = -0.15190`$ at $`x_{\mathrm{min}} = e^{-5/6}`$ ($`\theta_{\mathrm{min}} = 82.48^{\circ}`$), flanked by two zero crossings at $`49.32^{\circ}`$ and $`121.79^{\circ}`$. Its sphere average $`\int_0^1 \Gamma_{\mathrm{HD}}(x) dx = 0`$ vanishes identically, confirming zero monopole projection (`thm_mgkc_hellings_downs_overlap_and_controls`).

In the $`\{3,4,3,4\}`$ warped hierarchy ($`k_* = 20`$), the infrared brane scale is $`\Lambda_{\mathrm{IR}} = M_{Pl,red} (3 + 2 \sqrt{2})^{-20} = 1{,}189.79\,\mathrm{GeV}`$. A first-order confinement or radion phase transition near $`T_* \sim \Lambda_{\mathrm{IR}}`$ produces a sound-wave plus bubble-collision stochastic background peaking in the millihertz band of LISA, evaluated below against the Robson-Cornish-Liu analytical instrumental LISA noise curve over 3 effective operating years (4 calendar years at 75% duty cycle). Because that instrumental curve omits the galactic white-dwarf binary confusion noise $`S_c(f)`$ peaking near 1 to `3 mHz`, the $`T_* = 300\,\mathrm{GeV}`$ (`3.03 mHz`) SNR is an instrumental-only ceiling, whereas the canonical $`\Lambda_{\mathrm{IR}} = 1{,}189.8\,\mathrm{GeV}`$ benchmarks peak at 12 to `40 mHz` cleanly above the confusion bump.

| Transition Scale $`T_*`$ | Strength $`\alpha_{\mathrm{PT}}`$ | Rate $`\beta / H_*`$ | Sound-Wave Peak $`f_{\mathrm{sw}}`$ | Peak $`\Omega_{\mathrm{GW}} h^2`$ | LISA 4-yr SNR | $`\Omega_{\mathrm{GW}}(f_{\mathrm{yr}}) h^2`$ at PTA |
| --- | --- | --- | --- | --- | --- | --- |
| `1,189.8 GeV` | 0.3 | 100 | `24.06 mHz` | $`1.09 \times 10^{-11}`$ | 23.1 | $`1.92 \times 10^{-28}`$ |
| `1,189.8 GeV` | 0.5 | 100 | `24.06 mHz` | $`3.25 \times 10^{-11}`$ | 69.0 | $`5.88 \times 10^{-28}`$ |
| `1,189.8 GeV` | 1.0 | 50 | `12.03 mHz` | $`3.89 \times 10^{-10}`$ | 3,639.2 | $`5.81 \times 10^{-26}`$ |
| $`300.0\,\mathrm{GeV}`$ | 0.5 | 50 | `3.03 mHz` | $`1.17 \times 10^{-10}`$ | 4,983.6 | $`1.02 \times 10^{-24}`$ |
| `2,000.0 GeV` | 0.5 | 100 | `40.44 mHz` | $`3.25 \times 10^{-11}`$ | 19.1 | $`1.25 \times 10^{-28}`$ |

This LISA signal is separated cleanly from the nanohertz pulsar-timing band. NANOGrav 15-year data measure $`A_{\mathrm{GWB}} \approx 2.4 \times 10^{-15}`$ at $`f_{\mathrm{yr}} = 1\,\mathrm{yr}^{-1} = 3.169 \times 10^{-8}\,\mathrm{Hz}`$, corresponding to $`\Omega_{\mathrm{GWB}}(f_{\mathrm{yr}}) h^2 = 3.62 \times 10^{-9}`$. The TeV warped-throat transition peaks $`7.59 \times 10^5\times`$ higher in frequency, and its $`f^3`$ causal infrared tail at $`f_{\mathrm{yr}}`$ sits $`> 18`$ orders of magnitude below the NANOGrav amplitude. Nanohertz PTA backgrounds live instead in supermassive black-hole binaries or high-scale ($`f_a \sim 10^{14}`$ to $`10^{15}\,\mathrm{GeV}`$) cosmic string networks, while $`f_a = 10^{12}\,\mathrm{GeV}`$ QCD axion strings remain safely below PTA bounds.

## Late-Time Structure Growth and Gravitational Slip

Linear matter density perturbations on sub-horizon scales obey

```text
D''(a) + (3 / a + H'(a) / H(a)) D'(a) − (3 / 2) Ω_m(a) (G_eff(a) / G) D(a) / a² = 0
```

In a pure Einstein-de Sitter universe ($`\Omega_m = 1`$, $`\Omega_\Lambda = 0`$, $`G_{\mathrm{eff}} = G`$), the equation reduces to $`a^2 D'' + (3/2) a D' - (3/2) D = 0`$, solved identically by the fundamental basis $`D_+(a) = a`$ ($`f_+ = 1`$) and $`D_-(a) = a^{-3/2}`$ ($`f_- = -3/2`$) with nonvanishing Wronskian $`W(a) = -(5/2) / (a \sqrt{a}) < 0`$ (`thm_mgkc_eds_linear_growth_ode_basis`). Integrating the growth ODE by fourth-order Runge-Kutta from $`a = 10^{-3}`$ to $`a = 1`$ reproduces $`D(a) = a`$ to $`5.1 \times 10^{-13}`$ across $`z \in [0, 3]`$.

Because the stabilized $`k_* = 20`$ radion has mass $`m_{\mathrm{rad}} \ge 169.3\,\mathrm{GeV}`$, scalar fifth forces are Yukawa-screened on cosmological megaparsec scales, leaving $`G_{\mathrm{eff}} / G = 1`$ and exact zero gravitational slip $`\eta = \Phi / \Psi = 1`$. To avoid the high-redshift phantom crossing of linear CPL, the warped-scalar background uses the strictly null-energy-condition (NEC) preserving thawing trajectory $`w(a) = -1 + (1 + w_0) a^p`$ with $`w_0 = -0.942182`$, $`p = (-w_a) / (1 + w_0) = 1.49253`$ (matching $`w'(1) = -w_a = +0.086295`$), exact dark-energy density scaling $`\rho_{\mathrm{DE}}(a) / \rho_{\mathrm{DE}}(1) = \exp(3 (1 + w_0) (1 - a^p) / p)`$, and $`w(a) \ge -1`$ enforced at every RK4 step across $`a \in [10^{-3}, 1]`$. Comparing flat $`\Lambda CDM`$ ($`\Omega_m = 0.315`$, $`\sigma_8 = 0.811`$), this thawing NEC trajectory, and an unscreened modified-gravity negative control ($`G_{\mathrm{eff}} / G = 1.25`$, $`\eta = 1.25`$) against six published BOSS DR12 and eBOSS DR16 redshift-space distortion $`f \sigma_8(z)`$ points gives:

| Model | $`D(a = 1)`$ | $`f(z = 0)`$ | $`\sigma_8(z = 0)`$ | $`S_8`$ | Slip $`\eta = \Phi / \Psi`$ | $`\chi^2_{\mathrm{RSD}}`$ (6 pts) |
| --- | --- | --- | --- | --- | --- | --- |
| Flat $`\Lambda CDM`$ (Planck 2018) | 0.78781 | 0.5271 | 0.8110 | 0.8310 | 1.00 | 6.21 |
| Warped-scalar thawing NEC (fixed $`\Omega_m = 0.315`$) | 0.78090 | 0.5263 | 0.8039 | 0.8237 | 1.00 | 6.56 |
| Warped-scalar thawing NEC (joint fit $`\Omega_m = 0.3103`$) | 0.77811 | 0.5218 | 0.8010 | 0.8146 | 1.00 | 6.76 |
| Unscreened control ($`G_{\mathrm{eff}} / G = 1.25`$) | 1.92861 | 0.6036 | 1.9854 | 2.0344 | 1.25 | 1,338.9 |

This comparison yields an honest cosmological boundary. A thawing canonical scalar obeying the null energy condition ($`w(a) \ge -1`$ at every step) lowers $`S_8`$ by only $`-0.0073`$ at fixed $`\Omega_m`$ ($`-0.0164`$ at the joint-fit $`\Omega_m = 0.3103`$), staying near $`S_8 \approx 0.815`$ to 0.824 rather than dropping to the KiDS-1000 ($`0.759 \pm 0.024`$) or DES-Y3 ($`0.776 \pm 0.017`$) central values. Meanwhile, any unscreened scalar modification of `G_eff` fails RSD by $`\Delta\chi^2 > 1{,}300`$ and fails Euclid and LSST lensing-versus-clustering slip sensitivity ($`\sigma(\eta) \sim 0.02`$) by $`12.5 \sigma`$.

## Weak-Field PPN and Primordial Consistency Bounds

A massive radion coupling to the stress-energy trace with strength $`\alpha_{\mathrm{rad}} = 1/3`$ produces the exact Yukawa-screened Eddington PPN deviation

```text
|γ(r) − 1| = 2 α_rad (1 + m_rad r) exp(−m_rad r) / (1 + α_rad (1 + m_rad r) exp(−m_rad r))
```

For $`m_{\mathrm{rad}} \in [169.31, 1429.91]\,\mathrm{GeV}`$ across the $`k_* = 20`$ and $`k = 19`$ benchmarks, the dimensionless range product at $`r = 1 AU`$ is $`m_{\mathrm{rad}} \cdot 1 AU \in [1.28 \times 10^{29}, 1.08 \times 10^{30}]`$, driving $`|\gamma(1 AU) - 1|`$ below $`\exp(-10^{29})`$ and clearing the Cassini spacecraft bound $`|\gamma - 1| < 2.3 \times 10^{-5}`$ by an astronomical margin (proved algebraically via $`(1 + x) \exp(-x) \le 6 / x^2`$ in `thm_mgkc_yukawa_ppn_screening_and_maldacena_consistency`). For the Double Pulsar `PSR J0737-3039` ($`P_b = 2.454 h`$, $`\hbar \Omega_b = 4.68 \times 10^{-19}\,\mathrm{eV}`$), the radion mass exceeds the orbital frequency by $`3.6 \times 10^{29}\times`$, kinematically forbidding dipolar scalar radiation and clearing $`|\dot{P}_b^{obs} / \dot{P}_b^{GR} - 1| < 1.3 \times 10^{-4}`$. By contrast, an unscreened massless ($`m_{\mathrm{rad}} = 0`$) or light ($`m_{\mathrm{rad}} = 10^{-20}\,\mathrm{eV}`$) scalar with $`\alpha_{\mathrm{rad}} = 1/3`$ gives $`|\gamma(1 AU) - 1| = 0.5000`$, failing Cassini by $`21{,}739\times`$.

Multi-messenger timing of `GW170817` and `GRB 170817A` ($`D = 40 Mpc`$, $`f_{\mathrm{GW}} \sim 100\,\mathrm{Hz}`$, $`E_{\mathrm{GW}} = 4.14 \times 10^{-22}\,\mathrm{GeV}`$) constrains $`|\Delta t_{\mathrm{GW}} - \Delta t_{\mathrm{EM}}| < 1.7 s`$ and $`|c_T / c - 1| < 10^{-15}`$. On a 4D $`W(F_4)`$-symmetric $`D_4`$ substrate, quadratic dispersion vanishes on shell, leaving quartic suppression $`(1/360) (E_{\mathrm{GW}} / M_{\mathrm{Pl}})^4 = 3.66 \times 10^{-165}`$ (149.4 decades of headroom, `40 Mpc` arrival delay $`1.5 \times 10^{-149} s`$). By contrast, a fixed-clock $`O_h \times \mathbb{Z}_t`$ split-step QCA suffers one-loop radiative speed splitting $`1.20 \times 10^{-3}`$, producing a `40 Mpc` arrival delay of $`4.94 \times 10^{12} s`$ and violating `GW170817` by $`1.20 \times 10^{12}\times`$.

For single-field horosphere plateau inflation ($`N = 58`$ e-folds, $`n_s = 0.966745`$), Maldacena's squeezed-limit consistency relation gives $`f_{\mathrm{NL}}^{local, Planck} = -(5/12)(n_s - 1) = +0.01386`$ in the Planck 2018 IX Bardeen-potential convention ($`\Phi = \Phi_L + f_{\mathrm{NL}}^{local, Planck} (\Phi_L^2 - \langle\Phi_L^2\rangle)`$ with $`\Phi = -(3/5) \zeta`$), and $`-0.01386`$ in the opposite metric sign convention ($`\Phi = +(3/5) \zeta`$). Any confirmed detection of $`|f_{\mathrm{NL}}^{local}| > 1`$ by SPHEREx or Euclid ($`\sigma(f_{\mathrm{NL}}) \sim 0.5`$) falsifies single-field horosphere inflation directly.

Finally, an ultralight axion-like field ($`m_{\mathrm{ALP}} \sim H_0`$, with zero QCD anomaly $`N_{\mathrm{QCD}} = 0`$ so no QCD mass is generated) carrying a Chern-Simons coupling $`\mathcal{L} \supset -(1/4) g_{a\gamma\gamma} a F_{\mu\nu} \tilde{F}^{\mu\nu}`$ with electromagnetic anomaly coefficient $`c_{a\gamma\gamma} = 8 / 3`$ ($`g_{a\gamma\gamma} = (\alpha_{\mathrm{EM}} / (2 \pi f_a)) c_{a\gamma\gamma}`$) rotates CMB linear polarization by $`\Delta\beta = (1/2) g_{a\gamma\gamma} \Delta a = (\alpha_{\mathrm{EM}} / (4 \pi)) c_{a\gamma\gamma} (\Delta a / f_a)`$. A heavy $`5.7 \mu\,\mathrm{eV}`$ QCD axion oscillates rapidly since recombination and generates negligible net isotropic rotation. An ultralight $`\mathbb{Z}_{18}`$ axion-like field rolling between recombination and today produces $`\Delta\beta = 0.0310^{\circ}`$ for one $`\mathbb{Z}_{18}`$ step ($`\Delta a / f_a = 2 \pi / 18`$), $`0.1858^{\circ}`$ for a $`\mathbb{Z}_3`$ step ($`2 \pi / 3`$, detectable at $`> 3.7 \sigma`$ by Simons Observatory and LiteBIRD at $`0.05^{\circ}`$ sensitivity), $`0.2787^{\circ}`$ for a half-period ($`\pi`$, within $`0.2 \sigma`$ of the Planck and ACT $`0.30^{\circ} \pm 0.11^{\circ}`$ hint), and $`0.5574^{\circ}`$ for a full period ($`2 \pi`$).

## Formal Theorems and Honest Open Boundaries

| Component | Tier | Verified Result or Open Boundary |
| --- | --- | --- |
| Kerr horizons, surface gravity and spin-amplified echoes | Tier A | `thm_mgkc_kerr_horizon_surface_gravity_and_echo_amplification` plus exact $`a_* = 0`$ Schwarzschild match (polar $`\theta = 0`$ Rindler leading-log) |
| Hellings-Downs correlation, minimum and monopole null | Tier A | `thm_mgkc_hellings_downs_overlap_and_controls` ($`\Gamma_{\mathrm{HD}}(\pi) = +1/4`$ vs dipole $`-1/2`$, $`\min = -0.15190`$) |
| Einstein-de Sitter growth ODE basis and RK4 solver | Tier A/B | `thm_mgkc_eds_linear_growth_ode_basis`, EdS $`\vert D(1) - 1\vert = 5.1 \times 10^{-13}`$, thawing NEC $`S_8 = 0.8146`$ ($`w(a) \ge -1`$) |
| Yukawa PPN screening, `GW170817` and Maldacena $`f_{\mathrm{NL}}`$ | Tier A/B | `thm_mgkc_yukawa_ppn_screening_and_maldacena_consistency`, exact 0.5000 massless PPN limit, 8/8 live perturbed mutants killed |
| Microscopic horizon reflectivity $`R(\omega)`$ | Tier C (open) | Echo amplitude depends on near-horizon absorption dynamics not derived from bare $`U`$ |
| Warped-throat $`\alpha_{\mathrm{PT}}`$ and $`\beta / H_*`$ parameters | Tier C (open) | LISA SNR assumes a first-order confinement transition whose latent heat is an EFT input, and omits galactic confusion noise $`S_c(f)`$ near `3 mHz` |
| Late-time $`S_8`$ weak-lensing tension | Tier C (open) | Strictly NEC-preserving thawing scalar stays close to Planck $`\Lambda CDM`$ ($`\Delta S_8 = -0.0073`$ at fixed $`\Omega_m`$) |
| Ultralight $`\mathbb{Z}_{18}`$ ALP mass $`m_{\mathrm{ALP}} \sim H_0`$ | Tier C (open) | Distinct from the $`5.7 \mu\,\mathrm{eV}`$ QCD axion ($`N_{\mathrm{QCD}} = 0`$ required) and needs an additional ultralight pseudoscalar sector |
