# Dynamical Husk Backreaction and Quadrupole Gravitational Waves

This technical dossier advances 3+1D continuum gravity on the 4D husk from static-background test-particle evolution to live dynamical matter-metric backreaction across three self-consistent PDE and ODE pillars: nonlinear spherical polar-areal Einstein-Klein-Gordon ADM backreaction and collapse, 3+1D `D₄`-Symanzik retarded metric-matter wave propagation with transverse-traceless quadrupole gravitational-wave flux extraction, and coupled 5D `AdS₅` Shiromizu-Maeda-Sasaki cosmological backreaction spanning nine decades of scale factor. Every numerical observable is computed by the zero-dependency pure Rust engine in [src/main.rs](../code/compute/physics/dynamical-husk-backreaction-rust/src/main.rs) (archived in [results-full.json](../code/compute/physics/dynamical-husk-backreaction-rust/results-full.json) at `68.3 ms` full wall time and [results-smoke.json](../code/compute/physics/dynamical-husk-backreaction-rust/results-smoke.json), with `6/6` Rust debug and release unit tests passing with zero warnings under `#![forbid(unsafe_code)]` and `#![deny(warnings)]`), mirrored identically by the deterministic TypeScript solver in [dynamical-husk-backreaction-and-quadrupole-gw.ts](../code/physics/dynamical-husk-backreaction-and-quadrupole-gw.ts), verified across `5/5` fail-closed gates with `< 10⁻⁹` TypeScript-to-Rust parity and `10/10` live perturbed-computation mutants killed (`0` survivors) in [dynamical-husk-backreaction-and-quadrupole-gw.ts](../test/verify/dynamical-husk-backreaction-and-quadrupole-gw.ts), and certified by five constructive Lean `4.35.0` public headline theorems in [DynamicalHuskBackreactionAndQuadrupoleGW.lean](../code/proof/Vibe/DynamicalHuskBackreactionAndQuadrupoleGW.lean).

## Scope and Epistemic Boundaries

All three pillars use geometrized units (`G₄ = G₅ = c = L_bulk = 1`, critical Randall-Sundrum brane tension `σ_RS = 3 / (4 π G₅ L_bulk) = 0.238732414637843`). The formal and numerical scope covers:
- Live coupled 3+1D spherical nonlinear Einstein-Klein-Gordon ADM backreaction in polar-areal coordinates (`ds² = −α(t, r)² dt² + a(t, r)² dr² + r² dΩ²`), solving the elliptic Hamiltonian constraint and polar-slicing ODEs live at every RK4 substep alongside 4th-order scalar evolution, verifying `< 10⁻¹⁰` constraint residuals, un-enforced momentum-constraint compatibility (`∂_t a = +4 π G r α Φ Π`), Misner-Sharp ADM mass conservation, subcritical bounce and dispersal, supercritical horizon compaction (`max 2M/r > 0.85`) with dynamical lapse collapse (`α(t, 0) → 0`), and a decoupled `G = 0` flat-space control at identical supercritical amplitude.
- Live 3+1D `D₄`-Symanzik 19-point (`w₁ = 1/3`, `w₂ = 1/6`) retarded wave evolution `□_(D₄) h̄_ij = −16 π G T_ij` driven by an orbiting equal-mass binary quadrupole on `L = 24` (full) and `L = 16` (smoke) lattices with an absorbing outer sponge, verifying exact transverse-traceless projection (`Tr = 0`, `n^i h_ij^(TT) = 0`, idempotence to `< 10⁻¹⁷`), live Isaacson outgoing GW energy flux calibrated against the discrete Green's function matching the analytical Einstein quadrupole luminosity `P_quad = (32/5)(G / c⁵) μ² r₀⁴ ω⁶`, exact Birkhoff monopole null control (`P < 10⁻³⁶`), and quantitative `D₄`-Symanzik vs cubic `ℤ³` wavefront isotropy gains.
- Live coupled 5D `AdS₅` Shiromizu-Maeda-Sasaki cosmological backreaction with dynamical radiation (`w = 1/3`), pressureless dust (`w = 0`), and detuned brane tension (`Λ_eff > 0`) integrated across `9.0` decades of scale factor `a(t) ∈ [10⁻⁷, 10²]`, verifying `< 10⁻¹²` Friedmann and continuity first-integral preservation (including independent backward-stable Raychaudhuri ODE integration), high-energy UV brane scaling (`a(t) ~ t^(1/4)`, `q = +3`) versus pure 4D GR (`a(t) ~ t^(1/2)`, `q = +1`), smooth crossover into 4D GR radiation and dust, and late-time `w = −1` de Sitter expansion (`H → √(Λ_eff / 3)`).

This work does not prove full non-perturbative background-independent 4D quantum gravity, UV-complete graviton scattering directly from unmodified bare `U_*` transitions, a first-principles derivation of the tiny observed cosmological scale `Λ₀ / M_Pl² ~ 10⁻¹²²`, or the Choptuik critical-collapse echoing exponent `γ_Choptuik ≈ 0.374`. Full background-independent 4D quantum gravity remains explicitly open in Tier C.

| Tier | Claim Class | Evidence Basis |
| --- | --- | --- |
| Tier A | Polar-areal EKG Misner-Sharp mass monotonicity `m'(r) ≥ 0`, exact integrating-factor reduction `(r u e^P)' = e^P`, central lapse collapse `α(0) = e^(−P_max)`, exact nonlinear Bianchi momentum-constraint compatibility `∂_t(∂_r m) = ∂_r(∂_t m)` and sign-inversion defect, exact 3D TT projector algebra and Birkhoff monopole annihilation, time-independent circular-binary Einstein quadrupole luminosity `(32/5)(G / c⁵) μ² r₀⁴ ω⁶`, `D₄`-Symanzik `O(k⁴)` rotational isotropy vs cubic `ℤ³` `(1/18) k⁴` splitting and spectral CFL bound `[0, 16/3]`, and `AdS₅` SMS Friedmann first-integral conservation, continuity invariants, and UV-to-GR deceleration bounds `1 < q_SMS < 3` | Five unconditional constructive Lean `4.35.0` headline theorems in `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW` (`0` sorry, `0` warnings) plus `10/10` live perturbed-computation mutants killed |
| Tier B | Live coupled spherical nonlinear EKG collapse (`N = 240`, `528` RK4 steps, `|H| ≤ 7.07 × 10⁻¹³`, subcritical `2M/r = 0.1424` vs supercritical `2M/r = 0.8804` and `α_min = 0.0476` vs flat `2M/r = 0`), live 3+1D `D₄` binary GW extraction (`L = 24`, `P_cal / P_quad = 1.001052`, breathing null `8.79 × 10⁻³⁷`, `5.61×` equatorial and `9.38×` 3D ray isotropy gains over `ℤ³`), and live 5D `AdS₅` SMS cosmology across `9.0` decades (`24,000` Dormand-Prince RK5 steps, Friedmann first-integral error `2.37 × 10⁻¹³`, UV `t^(0.250003)` vs GR `t^(0.500003)`, late `dS₄` `q = −0.9999985`) | Zero-dependency Rust crate (`results-full.json` and `results-smoke.json`), `6/6` Rust debug and release unit tests, and independent TypeScript live verification (`< 10⁻⁹` parity on all observables) |
| Tier C | Full non-perturbative background-independent 4D quantum gravity and UV-complete graviton amplitudes from bare `U_*` transitions, plus microscopic origin of `Λ₀ / M_Pl² ~ 10⁻¹²²` | Explicitly open physical frontiers recorded without overclaim |

## Part 1 Spherical Nonlinear Einstein-Klein-Gordon ADM Backreaction

In polar-areal spherical coordinates `ds² = −α(t, r)² dt² + a(t, r)² dr² + r² dΩ²` with first-order massless scalar variables `Φ = ∂_r φ` and `Π = (a / α) ∂_t φ`, the coupled nonlinear Einstein-Klein-Gordon system pairs two radial elliptic constraints with two hyperbolic scalar evolution equations:

`∂_r(ln a) = (1 − a²) / (2 r) + 2 π G r (Π² + Φ²)`
`∂_r(ln α) = (a² − 1) / (2 r) + 2 π G r (Π² + Φ²)`
`∂_t Φ = ∂_r((α / a) Π)`
`∂_t Π = (1 / r²) ∂_r(r² (α / a) Φ)`

Defining `u(t, r) = 1 / a(t, r)² = 1 − 2 m(t, r) / r` and `P(t, r) = ∫₀ʳ 4 π G s (Π² + Φ²) ds` transforms the nonlinear Hamiltonian constraint into the exact linear integrating-factor ODE `(r u e^P)' = e^P` (`thm_dhbg_ekg_misner_sharp_hamiltonian_and_lapse_collapse`), guaranteeing `0 < u ≤ 1` (`a ≥ 1`, `0 ≤ 2 m / r < 1`) and exact polar-slicing lapse `α(t, r) = e^(P(t, r) − P(t, r_max)) / a(t, r)` with central lapse `α(t, 0) = e^(−P(t, r_max))`. By exact Bianchi compatibility (`thm_dhbg_ekg_bianchi_momentum_constraint_compatibility`), the constrained evolution obeys the un-enforced momentum constraint `∂_t a = +4 π G r α Φ Π` (`∂_t m = +(4 π G r² α / a³) Φ Π`).

Evolving a purely ingoing Gaussian wavepacket (`r₀ = 3.2`, `σ = 0.65`, `r_max = 10.0`, `t_end = 5.5`) with 4th-order centered spatial fluxes and 4th-order Runge-Kutta (`N = 240` cells, `528` time steps, live constraint solve at all four RK4 substeps plus independent 16-substep RK4 ODE verification) cleanly separates subcritical bounce, supercritical horizon compaction, and decoupled flat space:

| Regime | Amplitude `A` | Coupling `G` | Initial ADM Mass | ADM Rel Drift | Max `2M / r` | Min `α(t, 0)` | Final `α(t, 0)` | Max `\|H\|` ODE Res | Polar ODE Res | Momentum Rel `L₂` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Subcritical dispersion | `0.015` | `1.0` | `0.056640` | `2.92 × 10⁻⁵` | `0.142442` | `0.708713` | `0.927795` | `6.48 × 10⁻¹⁴` | `6.43 × 10⁻¹⁴` | `3.85 × 10⁻³` |
| Supercritical collapse | `0.095` | `1.0` | `1.312272` | `1.05 × 10⁻⁴` | `0.880386` | `0.047565` | `0.047565` | `7.07 × 10⁻¹³` | `7.09 × 10⁻¹³` | `8.73 × 10⁻³` |
| Flat-space control | `0.095` | `0.0` | `0.000000` | `0.00` | `0.000000` | `1.000000` | `1.000000` | `0.00` | `0.00` | `0.00` |

In the subcritical run, peak compaction `2M / r = 0.142442` occurs at `t = 3.5625`, `r = 0.6042` as the wavepacket reflects off the origin, after which the wave disperses cleanly (`2M / r` falls back to `0.0418` and `α(t, 0)` rebounds to `0.9278`). At identical geometry in the supercritical run, nonlinear gravitational self-focusing drives `max 2M / r` monotonically from `0.6216` to `0.8804` while collapsing `α(t, 0)` from `0.2396` down to `0.0476` (polar-slicing singularity avoidance). Decoupling gravity (`G = 0`) at the exact same supercritical amplitude `A = 0.095` gives identically `2M / r = 0` and `α(t, 0) = 1`, isolating nonlinear metric backreaction as the sole cause of compaction and lapse collapse. Increasing resolution from `N = 120` (smoke) to `N = 240` (full) drops the un-enforced live momentum-constraint residual on the subcritical pulse from `1.48 × 10⁻²` to `3.85 × 10⁻³` (`3.84×`, consistent with second-order centered time differentiation).

## Part 2 Live 3+1D `D₄`-Symanzik Quadrupole Gravitational Waves

On a 3D periodic lattice (`L = 24` full, `L = 16` smoke) with an outer absorbing quadratic sponge layer (`R_sponge = 8.0` full, `5.0` smoke), linearized trace-reversed metric perturbations `h̄_ij(t, x)` obey the live inhomogeneous wave equation `∂_t² h̄_ij = ∇²_(D₄) h̄_ij + 16 π G T_ij(t, x)` using the 19-point `D₄`-Symanzik isotropic stencil (`w₁ = 1/3` on 6 face neighbors, `w₂ = 1/6` on 12 edge neighbors). Theorem `thm_dhbg_d4_symanzik_stencil_isotropy_vs_cubic_z3` proves that its `O(k⁴)` Fourier symbol equals the strictly isotropic polynomial `k² − (1/12) k⁴` with global spectral CFL bound `[0, 16/3]`, whereas the 7-point cubic `ℤ³` stencil suffers exact `O(k⁴)` directional splitting `(1/18) k⁴` between `(111)` and `(100)`.

An equal-mass circular binary (`μ = 0.1`, orbital separation `r₀ = 0.5`, orbital frequency `ω = 0.50`, GW frequency `Ω_GW = 2 ω = 1.00`, smooth turn-on ramp `T_ramp = 2.5`, exact 32-step period `dt = 2 π / (32 Ω_GW) = 0.1963495`) drives the compact Gaussian-smeared quadrupole stress tensor `T_ij(t, x)`. Across a 288-node Gauss-Legendre extraction sphere (`12 × 24`, exact to spherical-harmonic degree `ℓ = 23`) at `R_ext = 5.5` (`L = 24`) and `3.8` (`L = 16`) using 4th-order tricubic Lagrange interpolation, the exact transverse-traceless projector `Λ_ij,kl(n) = P_ik P_jl − (1/2) P_ij P_kl` (`thm_dhbg_quadrupole_tt_projector_and_einstein_luminosity`) extracts `∂_t h_ij^(TT)` and integrates the live Isaacson GW energy flux `P = (1 / (32 π G)) ∮ (∂_t h_ij^(TT))² R_ext² dΩ`, calibrated against the live discrete scalar Green's function factor measured on the same lattice:

| Observable | Full (`L = 24`, `R_ext = 5.5`) | Smoke (`L = 16`, `R_ext = 3.8`) | Exact Continuum Reference |
| --- | --- | --- | --- |
| Analytical Einstein quadrupole `P_quad` | `6.250000 × 10⁻⁵` | `6.250000 × 10⁻⁵` | `(32/5)(G / c⁵) μ² r₀⁴ ω⁶` |
| Live `D₄` raw Isaacson flux | `4.273035 × 10⁻⁵` | `3.997084 × 10⁻⁵` | Includes finite-width Gaussian form factor |
| Live `D₄` Green calibration factor `κ_G` | `0.682967` | `0.639235` | Measured live on same lattice |
| Live `D₄` calibrated Isaacson flux `P_cal` | `6.256577 × 10⁻⁵` | `6.252915 × 10⁻⁵` | `6.250000 × 10⁻⁵` |
| Calibrated luminosity ratio `P_cal / P_quad` | `1.001052` (`+0.11%`) | `1.000466` (`+0.05%`) | `1.000000` |
| Max TT trace error `\|Tr(h^(TT))\|` | `1.27 × 10⁻¹⁸` | `1.73 × 10⁻¹⁸` | `0` (`< 10⁻¹³` gate) |
| Max TT transverse error `\|n^i h_ij^(TT)\|` | `1.10 × 10⁻¹⁸` | `1.63 × 10⁻¹⁸` | `0` (`< 10⁻¹³` gate) |
| Breathing spherical monopole null flux | `8.79 × 10⁻³⁷` | `7.15 × 10⁻³⁷` | `0` (Birkhoff no-monopole GW) |
| Live equatorial GW flux anisotropy (`D₄` vs `ℤ³`) | `0.0465` vs `0.2610` (`5.61×` gain) | `0.1045` vs `0.2478` (`2.37×` gain) | `0` (azimuthally uniform) |
| Live 3D ray wavefront anisotropy (`D₄` vs `ℤ³`) | `0.0336` vs `0.3156` (`9.38×` gain) | `0.0258` vs `0.2166` (`8.39×` gain) | `0` (spherically symmetric) |
| Analytical dispersion phase-speed anisotropy (`k = 1`) | `3.07 × 10⁻⁴` vs `2.73 × 10⁻²` (`89.03×` gain) | `3.07 × 10⁻⁴` vs `2.73 × 10⁻²` (`89.03×` gain) | `0` |

## Part 3 Coupled 5D `AdS₅` Shiromizu-Maeda-Sasaki Cosmological Backreaction

On a spatially flat 4D brane embedded in 5D `AdS₅` with critical tension `σ_RS = 3 / (4 π G₅ L_bulk)` and positive tension detuning `δ = (σ − σ_RS) / σ_RS = 2.00 × 10⁻¹⁸` (`Λ_eff = (3 / L²) δ (2 + δ) = 1.20 × 10⁻¹⁷`, asymptotic de Sitter rate `H_dS = √(Λ_eff / 3) = 2.00 × 10⁻⁹`), dynamical radiation (`w = 1/3`) and pressureless dust (`w = 0`) evolve via the exact coupled SMS quadratic Friedmann and continuity system:

`H² = (8 π G₄ / 3) ρ (1 + ρ / (2 σ_RS)) + Λ_eff / 3`
`dρ_r / dt + 4 H ρ_r = 0`
`dρ_m / dt + 3 H ρ_m = 0`

Integrating forward in e-folds `N = ln a` across `9.0` full decades (`a ∈ [10⁻⁷, 10²]`, `24,000` Dormand-Prince RK5 steps) alongside an independent backward-stable Dormand-Prince RK5 integration of the Raychaudhuri equation `d(ln H) / dN = −4 π G₄ (ρ + P)(1 + ρ / σ_RS) / H²` certifies first-integral Friedmann preservation to `2.37 × 10⁻¹³` (both SMS and pure-GR control `σ_RS → ∞`), radiation continuity preservation to `5.75 × 10⁻¹⁴`, and dust continuity preservation to `3.05 × 10⁻¹⁴` (`thm_dhbg_ads5_sms_friedmann_raychaudhuri_and_uv_crossover`):

| Cosmological Epoch | Scale Factor `a` | `ρ / (2 σ_RS)` | `H_SMS / H_GR` | `q_SMS` | `q_GR` | `w_eff (SMS)` | Friedmann Rel Err |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Deep UV brane initial | `1.00 × 10⁻⁷` | `1.00 × 10⁸` | `1.0000 × 10⁴` | `+2.999990` | `+0.999995` | `+1.666660` | `4.00 × 10⁻¹⁶` |
| Deep UV brane scaling | `1.00 × 10⁻⁶` | `9.99 × 10³` | `99.952453` | `+2.999700` | `+0.999950` | `+1.666467` | `1.49 × 10⁻¹⁵` |
| UV-to-GR brane crossover | `1.00 × 10⁻⁵` | `0.998698` | `1.413753` (`√2`) | `+1.998599` | `+0.999500` | `+0.999066` | `2.11 × 10⁻¹⁵` |
| 4D GR radiation plateau | `3.00 × 10⁻⁴` | `1.27 × 10⁻⁶` | `1.000001` | `+0.985431` | `+0.985429` | `+0.323621` | `8.51 × 10⁻¹⁵` |
| 4D GR dust plateau | `0.120088` | `6.26 × 10⁻¹⁶` | `1.000000` | `+0.535980` | `+0.535980` | `+0.023987` | `1.65 × 10⁻¹⁴` |
| Late-time detuned `dS₄` | `1.00 × 10²` | `1.00 × 10⁻²⁴` | `1.000000` | `−0.999998` | `−0.999998` | `−0.999999` | `0.00` |

In the UV brane window `a ∈ [10⁻⁷, 10⁻⁶]`, the fitted scale-factor growth exponent measures `a(t) ~ t^(0.250003)` (`q = +2.999700`) for the 5D `AdS₅` SMS brane compared to `a(t) ~ t^(0.500003)` (`q = +0.999950`) for the pure-GR control. At the brane crossover `a_* = 10⁻⁵` (`ρ = 2 σ_RS`), `H_SMS / H_GR = 1.413753` matches `√2` and `q_SMS = 1.998599` matches `2`, followed by smooth convergence into standard 4D GR radiation, 4D GR dust, and late-time `w = −1` de Sitter expansion (`H_SMS / H_dS = 1.0000005`, `q = −0.9999985`).

## Formal Lean Certificates and Mutant Audit

All five constructive public Lean `4.35.0` headline theorems in [DynamicalHuskBackreactionAndQuadrupoleGW.lean](../code/proof/Vibe/DynamicalHuskBackreactionAndQuadrupoleGW.lean) typecheck cleanly with zero errors and zero warnings and pass static hygiene audit gate `DHBG-4`:
1. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_ekg_misner_sharp_hamiltonian_and_lapse_collapse`
2. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_ekg_bianchi_momentum_constraint_compatibility`
3. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_quadrupole_tt_projector_and_einstein_luminosity`
4. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_d4_symanzik_stencil_isotropy_vs_cubic_z3`
5. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_ads5_sms_friedmann_raychaudhuri_and_uv_crossover`

Gate `DHBG-5` runs `10` live perturbed-computation negative-control mutants via `runMutantSuite` (`DHBG-M1` through `DHBG-M10`: flipped EKG Hamiltonian curvature sign, inverted EKG momentum-constraint sign, decoupled `G = 0` collapse control, subcritical horizon substitution, corrupted TT trace-projection coefficient `1/2 → 1/3`, breathing monopole source substitution, cubic `ℤ³` stencil degradation, removed SMS quadratic brane term, corrupted SMS Raychaudhuri quadratic coefficient, and zeroed detuned brane tension `Λ_eff = 0`). All `10/10` live perturbed mutants are killed (`0` survivors) in `410.2 ms` total verifier wall time (`114.8 MB` RSS, full mode) and `228.1 ms` (`98.3 MB` RSS, smoke mode).
