# Macro General Relativity and Observational Cosmology Frontiers

Extending discrete spacetime phenomenology beyond spherical Schwarzschild metrics and background Hubble expansion requires four concrete observational tests: rotating Kerr black-hole horizons and shadows, stochastic gravitational-wave backgrounds across space-based and pulsar-timing bands, late-time linear structure growth, and precision weak-field plus primordial consistency bounds. Each observable either passes current astrophysical constraints or exposes a sharp falsification threshold.

All exact algebraic and calculus theorems below are formalized in `code/proof/Vibe/MacroGRKerrAndCosmologyFrontiers.lean`. All numerical tables, RK4 integrations, LISA signal-to-noise calculations, and eight live perturbed-computation negative-control mutants are reproduced deterministically by `test/verify/macro-gr-kerr-and-cosmology-frontiers.ts`.

## Rotating Kerr Horizons and Spin-Dependent Echoes

In geometric units (`G = c = 1`), a Kerr black hole of mass `M` and angular momentum parameter `a = a_* M` (`0 ≤ a_* < 1`) has outer and inner horizons `r_± = M ± √(M² − a²)`, ergosphere `r_erg(θ) = M + √(M² − a² cos² θ)`, horizon angular velocity `Ω_H = a / (r_+² + a²) = a / (2 M r_+)`, and surface gravity

```text
κ_+ = (r_+ − r_-) / (2 (r_+² + a²)) = √(1 − a_*²) / (2 M (1 + √(1 − a_*²)))
```

The Hawking temperature is `T_H = ℏ c κ_+ / (2 π k_B)` in SI units, vanishing smoothly at extremality `a_* = 1`. Near the outer horizon along the polar axis (`θ = 0`, where `Σ(r_+, 0) = r_+² + a² = 2 M r_+`), the Rindler proper distance `ρ` relates to the Boyer-Lindquist radial offset by `δr = (1/2) κ_+ ρ²`. Placing a discrete horizon membrane at the saturated `D₃` unit-volume spacing `a_vol1 = 2 √(3 ln 3) ℓ_P = 3.630884 ℓ_P ≈ 5.8684 × 10⁻³⁵ m` (from [planck-length-mesh-ratio.md](planck-length-mesh-ratio.md)) yields the polar (`θ = 0`) Rindler leading-log round-trip tortoise cavity delay

```text
Δt_echo(M, a_*, a_vol1) = (1 / κ_+) ln(2 r_+ / (κ_+ a_vol1²))
```

At `a_* = 0`, `κ_+ = 1 / (4 M)` and `r_+ = 2 M`, so this expression reduces identically to the Schwarzschild delay `(8 G M / c³) ln(4 G M / (c² a_vol1))`. For every sub-extremal spin `0 < a < M`, both `1 / κ_+` and `2 r_+ / (κ_+ a_vol1²)` exceed their Schwarzschild values strictly, producing monotonic spin amplification (proved unconditionally in `thm_mgkc_kerr_horizon_surface_gravity_and_echo_amplification`). This formula captures the polar (`θ = 0`) Rindler leading-log cavity delay: shifting to the equatorial plane (`θ = π / 2`, where `Σ(r_+, π / 2) = r_+²`) changes `Δt_echo` by `< 0.4%`, outer photon-sphere cavity boundary corrections shift `Δt_echo` by `~1.5%` at `a_* = 0.99`, and the simpler coordinate-cutoff expression `(2 / κ_+) ln(r_+ / a_vol1)` agrees within `2.5%` across `0 ≤ a_* ≤ 0.99`.

Equatorial circular photon orbits obey `r (r − 3 M)² = 4 M a²`, giving prograde `r_{ph,-}` and retrograde `r_{ph,+}` radii `2 M (1 + cos((2/3) arccos(∓ a_*)))`. At the prograde photon orbit `r_0 = r_{ph,-}`, the impact parameter satisfies `ξ(r_0) = 3 √r_0 − a` and the radial potential curvature satisfies the exact spin-independent identity `R''(r_0) = 6 r_0²`. From the coordinate orbital frequency `Ω_c = 1 / (a + r_0^{3/2} / √M)` and coordinate-time Lyapunov exponent `λ_L = √(3) r_0 / T(r_0)`, the eikonal `l = m = 2` ringdown mode is `ω_{220} = 2 Ω_c − (i/2) λ_L`, the superradiant threshold is `ω < 2 Ω_H`, and the equatorial photon-ring Lyapunov exponent is `γ_L = π λ_L / Ω_c` (demagnifying subring `n` by `e^{-n γ_L}`).

| Spin `a_*` | `r_+ / M` | `κ_+ M` | `30 M_⊙` Echo `Δt` | Amplification | Eikonal `M ω_{220}` | `2 M Ω_H` | `e^{-γ_L}` | Edge-On `D_sh / M` | D-Shift |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.00` | `2.0000` | `0.2500` | `107.46 ms` | `1.000×` | `0.3849 − i 0.0962` | `0.0000` | `0.0432` | `10.392` | `0.000` |
| `0.50` | `1.8660` | `0.2321` | `115.78 ms` | `1.077×` | `0.4882 − i 0.0930` | `0.2679` | `0.0914` | `10.234` | `0.196` |
| `0.70` | `1.7141` | `0.2083` | `128.99 ms` | `1.200×` | `0.5623 − i 0.0869` | `0.4084` | `0.1433` | `10.047` | `0.282` |
| `0.90` | `1.4359` | `0.1518` | `177.16 ms` | `1.649×` | `0.7031 − i 0.0680` | `0.6268` | `0.2964` | `9.677` | `0.384` |
| `0.99` | `1.1411` | `0.0618` | `436.62 ms` | `4.063×` | `0.8882 − i 0.0298` | `0.8676` | `0.6557` | `9.235` | `0.455` |

For a GW150914-like remnant (`62 M_⊙`, `a_* = 0.68`), the cavity delay is `264.6 ms`, sitting cleanly in the Einstein Telescope and Cosmic Explorer high-SNR ringdown window. For a `10⁶ M_⊙` supermassive merger at `a_* = 0.90`, the delay scales to `~7.3 × 10³ s` in the LISA band. Evaluating the Bardeen shadow boundary `(α(r), β(r))` gives `39.69 μas` at `θ_0 = 17°` (`a_* = 0`) for M87* (`6.5 × 10⁹ M_⊙`, `16.8 Mpc`, consistent with the Event Horizon Telescope measurement `42 ± 3 μas` after bright-ring offset) and `52.05 μas` for Sgr A* (`4.15 × 10⁶ M_⊙`, `8.178 kpc`, consistent with EHT `51.8 ± 2.3 μas`).

## Stochastic Gravitational Waves in LISA and Pulsar Timing Arrays

Pulsar timing arrays detect an isotropic spin-2 gravitational-wave background through the Hellings-Downs angular correlation

```text
Γ_HD(θ) = 1/2 − (1/4) x + (3/2) x ln x,    x = (1 − cos θ) / 2
```

At small separation, `Γ_HD(0⁺) = 1/2`. At antipodal separation (`x = 1`, `θ = π`), `Γ_HD(π) = +1/4 > 0`, cleanly separated from both a constant monopolar clock error (`+1/2`) and an antisymmetric dipolar ephemeris error (`(1/2) cos θ = −1/2` at `θ = π`). Differentiating `Γ_HD` gives a unique strictly negative global minimum `Γ_HD(x_min) = 1/2 − (3/2) e^{-5/6} = −0.15190` at `x_min = e^{-5/6}` (`θ_min = 82.48°`), flanked by two zero crossings at `49.32°` and `121.79°`. Its sphere average `∫_0^1 Γ_HD(x) dx = 0` vanishes identically, confirming zero monopole projection (`thm_mgkc_hellings_downs_overlap_and_controls`).

In the `{3,4,3,4}` warped hierarchy (`k_* = 20`), the infrared brane scale is `Λ_IR = M_{Pl,red} (3 + 2 √2)^{-20} = 1,189.79 GeV`. A first-order confinement or radion phase transition near `T_* ~ Λ_IR` produces a sound-wave plus bubble-collision stochastic background peaking in the millihertz band of LISA, evaluated below against the Robson-Cornish-Liu analytical instrumental LISA noise curve over `3` effective operating years (`4` calendar years at `75%` duty cycle). Because that instrumental curve omits the galactic white-dwarf binary confusion noise `S_c(f)` peaking near `1` to `3 mHz`, the `T_* = 300 GeV` (`3.03 mHz`) SNR is an instrumental-only ceiling, whereas the canonical `Λ_IR = 1,189.8 GeV` benchmarks peak at `12` to `40 mHz` cleanly above the confusion bump.

| Transition Scale `T_*` | Strength `α_PT` | Rate `β / H_*` | Sound-Wave Peak `f_sw` | Peak `Ω_GW h²` | LISA 4-yr SNR | `Ω_GW(f_yr) h²` at PTA |
| --- | --- | --- | --- | --- | --- | --- |
| `1,189.8 GeV` | `0.3` | `100` | `24.06 mHz` | `1.09 × 10⁻¹¹` | `23.1` | `1.92 × 10⁻²⁸` |
| `1,189.8 GeV` | `0.5` | `100` | `24.06 mHz` | `3.25 × 10⁻¹¹` | `69.0` | `5.88 × 10⁻²⁸` |
| `1,189.8 GeV` | `1.0` | `50` | `12.03 mHz` | `3.89 × 10⁻¹⁰` | `3,639.2` | `5.81 × 10⁻²⁶` |
| `300.0 GeV` | `0.5` | `50` | `3.03 mHz` | `1.17 × 10⁻¹⁰` | `4,983.6` | `1.02 × 10⁻²⁴` |
| `2,000.0 GeV` | `0.5` | `100` | `40.44 mHz` | `3.25 × 10⁻¹¹` | `19.1` | `1.25 × 10⁻²⁸` |

This LISA signal is separated cleanly from the nanohertz pulsar-timing band. NANOGrav 15-year data measure `A_GWB ≈ 2.4 × 10⁻¹⁵` at `f_yr = 1 yr⁻¹ = 3.169 × 10⁻⁸ Hz`, corresponding to `Ω_GWB(f_yr) h² = 3.62 × 10⁻⁹`. The TeV warped-throat transition peaks `7.59 × 10⁵×` higher in frequency, and its `f³` causal infrared tail at `f_yr` sits `> 18` orders of magnitude below the NANOGrav amplitude. Nanohertz PTA backgrounds live instead in supermassive black-hole binaries or high-scale (`f_a ~ 10¹⁴` to `10¹⁵ GeV`) cosmic string networks, while `f_a = 10¹² GeV` QCD axion strings remain safely below PTA bounds.

## Late-Time Structure Growth and Gravitational Slip

Linear matter density perturbations on sub-horizon scales obey

```text
D''(a) + (3 / a + H'(a) / H(a)) D'(a) − (3 / 2) Ω_m(a) (G_eff(a) / G) D(a) / a² = 0
```

In a pure Einstein-de Sitter universe (`Ω_m = 1`, `Ω_Λ = 0`, `G_eff = G`), the equation reduces to `a² D'' + (3/2) a D' − (3/2) D = 0`, solved identically by the fundamental basis `D_+(a) = a` (`f_+ = 1`) and `D_-(a) = a^{-3/2}` (`f_- = −3/2`) with nonvanishing Wronskian `W(a) = −(5/2) / (a √a) < 0` (`thm_mgkc_eds_linear_growth_ode_basis`). Integrating the growth ODE by fourth-order Runge-Kutta from `a = 10⁻³` to `a = 1` reproduces `D(a) = a` to `5.1 × 10⁻¹³` across `z ∈ [0, 3]`.

Because the stabilized `k_* = 20` radion has mass `m_rad ≥ 169.3 GeV`, scalar fifth forces are Yukawa-screened on cosmological megaparsec scales, leaving `G_eff / G = 1` and exact zero gravitational slip `η = Φ / Ψ = 1`. To avoid the high-redshift phantom crossing of linear CPL, the warped-scalar background uses the strictly null-energy-condition (NEC) preserving thawing trajectory `w(a) = −1 + (1 + w_0) a^p` with `w_0 = −0.942182`, `p = (−w_a) / (1 + w_0) = 1.49253` (matching `w'(1) = −w_a = +0.086295`), exact dark-energy density scaling `ρ_DE(a) / ρ_DE(1) = exp(3 (1 + w_0) (1 − a^p) / p)`, and `w(a) ≥ −1` enforced at every RK4 step across `a ∈ [10⁻³, 1]`. Comparing flat `ΛCDM` (`Ω_m = 0.315`, `σ₈ = 0.811`), this thawing NEC trajectory, and an unscreened modified-gravity negative control (`G_eff / G = 1.25`, `η = 1.25`) against six published BOSS DR12 and eBOSS DR16 redshift-space distortion `f σ₈(z)` points gives:

| Model | `D(a = 1)` | `f(z = 0)` | `σ₈(z = 0)` | `S₈` | Slip `η = Φ / Ψ` | `χ²_RSD` (6 pts) |
| --- | --- | --- | --- | --- | --- | --- |
| Flat `ΛCDM` (Planck 2018) | `0.78781` | `0.5271` | `0.8110` | `0.8310` | `1.00` | `6.21` |
| Warped-scalar thawing NEC (fixed `Ω_m = 0.315`) | `0.78090` | `0.5263` | `0.8039` | `0.8237` | `1.00` | `6.56` |
| Warped-scalar thawing NEC (joint fit `Ω_m = 0.3103`) | `0.77811` | `0.5218` | `0.8010` | `0.8146` | `1.00` | `6.76` |
| Unscreened control (`G_eff / G = 1.25`) | `1.92861` | `0.6036` | `1.9854` | `2.0344` | `1.25` | `1,338.9` |

This comparison yields an honest cosmological boundary. A thawing canonical scalar obeying the null energy condition (`w(a) ≥ −1` at every step) lowers `S₈` by only `−0.0073` at fixed `Ω_m` (`−0.0164` at the joint-fit `Ω_m = 0.3103`), staying near `S₈ ≈ 0.815` to `0.824` rather than dropping to the KiDS-1000 (`0.759 ± 0.024`) or DES-Y3 (`0.776 ± 0.017`) central values. Meanwhile, any unscreened scalar modification of `G_eff` fails RSD by `Δχ² > 1,300` and fails Euclid and LSST lensing-versus-clustering slip sensitivity (`σ(η) ~ 0.02`) by `12.5 σ`.

## Weak-Field PPN and Primordial Consistency Bounds

A massive radion coupling to the stress-energy trace with strength `α_rad = 1/3` produces the exact Yukawa-screened Eddington PPN deviation

```text
|γ(r) − 1| = 2 α_rad (1 + m_rad r) exp(−m_rad r) / (1 + α_rad (1 + m_rad r) exp(−m_rad r))
```

For `m_rad ∈ [169.31, 1429.91] GeV` across the `k_* = 20` and `k = 19` benchmarks, the dimensionless range product at `r = 1 AU` is `m_rad · 1 AU ∈ [1.28 × 10²⁹, 1.08 × 10³⁰]`, driving `|γ(1 AU) − 1|` below `exp(−10²⁹)` and clearing the Cassini spacecraft bound `|γ − 1| < 2.3 × 10⁻⁵` by an astronomical margin (proved algebraically via `(1 + x) exp(−x) ≤ 6 / x²` in `thm_mgkc_yukawa_ppn_screening_and_maldacena_consistency`). For the Double Pulsar `PSR J0737-3039` (`P_b = 2.454 h`, `ℏ Ω_b = 4.68 × 10⁻¹⁹ eV`), the radion mass exceeds the orbital frequency by `3.6 × 10²⁹×`, kinematically forbidding dipolar scalar radiation and clearing `|Ṗ_b^{obs} / Ṗ_b^{GR} − 1| < 1.3 × 10⁻⁴`. By contrast, an unscreened massless (`m_rad = 0`) or light (`m_rad = 10⁻²⁰ eV`) scalar with `α_rad = 1/3` gives `|γ(1 AU) − 1| = 0.5000`, failing Cassini by `21,739×`.

Multi-messenger timing of `GW170817` and `GRB 170817A` (`D = 40 Mpc`, `f_GW ~ 100 Hz`, `E_GW = 4.14 × 10⁻²² GeV`) constrains `|Δt_GW − Δt_EM| < 1.7 s` and `|c_T / c − 1| < 10⁻¹⁵`. On a 4D `W(F₄)`-symmetric `D₄` substrate, quadratic dispersion vanishes on shell, leaving quartic suppression `(1/360) (E_GW / M_Pl)⁴ = 3.66 × 10⁻¹⁶⁵` (`149.4` decades of headroom, `40 Mpc` arrival delay `1.5 × 10⁻¹⁴⁹ s`). By contrast, a fixed-clock `O_h × ℤ_t` split-step QCA suffers one-loop radiative speed splitting `1.20 × 10⁻³`, producing a `40 Mpc` arrival delay of `4.94 × 10¹² s` and violating `GW170817` by `1.20 × 10¹²×`.

For single-field horosphere plateau inflation (`N = 58` e-folds, `n_s = 0.966745`), Maldacena's squeezed-limit consistency relation gives `f_NL^{local, Planck} = −(5/12)(n_s − 1) = +0.01386` in the Planck 2018 IX Bardeen-potential convention (`Φ = Φ_L + f_NL^{local, Planck} (Φ_L² − ⟨Φ_L²⟩)` with `Φ = −(3/5) ζ`), and `−0.01386` in the opposite metric sign convention (`Φ = +(3/5) ζ`). Any confirmed detection of `|f_NL^{local}| > 1` by SPHEREx or Euclid (`σ(f_NL) ~ 0.5`) falsifies single-field horosphere inflation directly.

Finally, an ultralight axion-like field (`m_ALP ~ H_0`, with zero QCD anomaly `N_QCD = 0` so no QCD mass is generated) carrying a Chern-Simons coupling `ℒ ⊃ −(1/4) g_{aγγ} a F_{μν} F̃^{μν}` with electromagnetic anomaly coefficient `c_{aγγ} = 8 / 3` (`g_{aγγ} = (α_EM / (2 π f_a)) c_{aγγ}`) rotates CMB linear polarization by `Δβ = (1/2) g_{aγγ} Δa = (α_EM / (4 π)) c_{aγγ} (Δa / f_a)`. A heavy `5.7 μeV` QCD axion oscillates rapidly since recombination and generates negligible net isotropic rotation. An ultralight `ℤ₁₈` axion-like field rolling between recombination and today produces `Δβ = 0.0310°` for one `ℤ₁₈` step (`Δa / f_a = 2 π / 18`), `0.1858°` for a `ℤ₃` step (`2 π / 3`, detectable at `> 3.7 σ` by Simons Observatory and LiteBIRD at `0.05°` sensitivity), `0.2787°` for a half-period (`π`, within `0.2 σ` of the Planck and ACT `0.30° ± 0.11°` hint), and `0.5574°` for a full period (`2 π`).

## Formal Theorems and Honest Open Boundaries

| Component | Tier | Verified Result or Open Boundary |
| --- | --- | --- |
| Kerr horizons, surface gravity and spin-amplified echoes | Tier A | `thm_mgkc_kerr_horizon_surface_gravity_and_echo_amplification` plus exact `a_* = 0` Schwarzschild match (polar `θ = 0` Rindler leading-log) |
| Hellings-Downs correlation, minimum and monopole null | Tier A | `thm_mgkc_hellings_downs_overlap_and_controls` (`Γ_HD(π) = +1/4` vs dipole `−1/2`, `min = −0.15190`) |
| Einstein-de Sitter growth ODE basis and RK4 solver | Tier A/B | `thm_mgkc_eds_linear_growth_ode_basis`, EdS `|D(1) − 1| = 5.1 × 10⁻¹³`, thawing NEC `S₈ = 0.8146` (`w(a) ≥ −1`) |
| Yukawa PPN screening, `GW170817` and Maldacena `f_NL` | Tier A/B | `thm_mgkc_yukawa_ppn_screening_and_maldacena_consistency`, exact `0.5000` massless PPN limit, `8/8` live perturbed mutants killed |
| Microscopic horizon reflectivity `R(ω)` | Tier C (open) | Echo amplitude depends on near-horizon absorption dynamics not derived from bare `U` |
| Warped-throat `α_PT` and `β / H_*` parameters | Tier C (open) | LISA SNR assumes a first-order confinement transition whose latent heat is an EFT input, and omits galactic confusion noise `S_c(f)` near `3 mHz` |
| Late-time `S₈` weak-lensing tension | Tier C (open) | Strictly NEC-preserving thawing scalar stays close to Planck `ΛCDM` (`ΔS₈ = −0.0073` at fixed `Ω_m`) |
| Ultralight `ℤ₁₈` ALP mass `m_ALP ~ H_0` | Tier C (open) | Distinct from the `5.7 μeV` QCD axion (`N_QCD = 0` required) and needs an additional ultralight pseudoscalar sector |
