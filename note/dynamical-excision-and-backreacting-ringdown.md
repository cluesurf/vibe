# Dynamical Metric-Backreacting Hyperboloidal Excision and Post-Collapse Ringdown

**Scope.** This note unifies nonlinear spherical Einstein-Klein-Gordon (EKG) collapse on compactified constant-mean-curvature (CMC) hyperboloidal slices reaching future null infinity (`scri^+`) with dynamical moving apparent-horizon excision through a strictly deterministic pure-Rust computational suite (`code/compute/physics/dynamical-excision-backreacting-ringdown-rust/`), an independent strict TypeScript verifier (`test/verify/dynamical-excision-backreacting-ringdown-lab.ts`), and three custom-axiom-free Lean `4.35.0` public headline theorems (`code/proof/Vibe/DynamicalExcisionAndBackreactingRingdown.lean`):

1. **1+1D Nonlinear Spherical EKG Collapse with Dynamical Moving Apparent-Horizon Excision:** Evolves the coupled nonlinear radial EKG system (`psi`, `P_psi`, Misner-Sharp mass `m(tau, rho)`, compaction `2Gm/r`, extrinsic curvature integral `J_phys`, conformal metric factor `tilde_a`, boost `v_boost`, and elliptic CMC lapse `tilde_alpha`) on the compactified hyperboloidal coordinate `rho in [rho_exc(tau), 1]` reaching `scri^+` (`rho = 1`, `omega = 1 - rho^2 = 0`) using Strand 4-2 diagonal-norm summation-by-parts (SBP) spatial differences, negative-semidefinite fourth-order Kreiss-Oliger dissipation smoothly tapered at both `scri^+` and the excision cut, a split strong-field Volterra / weak-field log-regularized momentum constraint solver, and fourth-order compact-banded elliptic CMC lapse solves with zero silent lapse clamps. When a supercritical Gaussian scalar pulse (`A = 0.255`) collapses dynamically past `2Gm/r = 1` (`tau_AH = 1.497`), the solver tracks `r_AH(tau)` and excises strictly inside the trapped interior (`r_exc / r_AH = 0.867 < 1`, `2Gm/r > 1`) where both radial characteristic speeds are strictly negative (`lambda_in < 0`, `lambda_out < 0`), continuing smoothly past horizon formation through black-hole settling, dynamical horizon growth (`dM_AH/dtau >= 0`, second law), Bondi mass loss (`dM_B/du = -|N(u)|^2`), global ADM-horizon-radiation energy closure (`M_ADM = M_AH + E_ext + E_rad`), and the late-time `scri^+` scalar Price tail across `N in {128, 256, 512}` and dual time integrators (`RK4` vs `Carpenter-Kennedy-RK54`).
2. **Direct Comparison Against the Fixed-Schwarzschild Linear Hyperboloidal Limit:** Injects a late-time perturbing scalar pulse onto the settled excised black hole (`M_0 = M_AH(inf) = 0.087534`, `C_0 = 0.014281`) at both linear-regime (`eps = 1e-3`) and macroscopic-backreaction (`eps = 0.06`) amplitudes on the identical excised Strand 4-2 SBP grid, demonstrating exact agreement with the fixed-Schwarzschild linear wave equation as `eps -> 0` and genuine nonlinear metric backreaction (`629.1x` amplified waveform shift and `+0.00166` dynamical horizon mass growth) at `eps = 0.06`.
3. **Three Mandatory Paired Negative Controls:** Verifies (A) super-horizon excision (`r_exc = 1.443 r_AH > r_AH`, `lambda_out = +0.273 > 0`) breaks outflow-only causality, admits unphysical incoming boundary modes (`3.29x` spurious `E_rad`, `73.9%` exterior balance error, `73.7%` unphysical `m_exc` mass extraction, `159.3%` Dirichlet reflection distortion), (B) unexcised supercritical collapse suffers catastrophic central lapse collapse (`min_lapse = 1.38e-4`, `1650x` lower than excised `0.228`), `21.9%` Bondi energy conservation failure, and `-18.3%` second-law horizon mass breakdown (`M_AH` shrinks by `-0.0144`), proving excision is load-bearing, and (C) subcritical pulse (`A = 0.145`) and flat-space (`G = 0`) controls disperse `100%` to `scri^+` with `M_AH = 0` and `2.0e-6` Bondi conservation error.

**Does not prove.**

- Does **not** model `3+1D` non-spherical dynamical metric backreaction, `l >= 2` Weyl gravitational-wave radiation (`Psi_4`), or Kerr angular-momentum spin-down. By Birkhoff's theorem, `1+1D` spherical vacuum general relativity has zero dynamical gravitational-wave degrees of freedom (`dM_B/du = -|N|^2 = 0`), so all radiation here is `l = 0` minimally coupled scalar news coupled to dynamical spherical curvature.
- Does **not** prove continuum (`h -> 0`) global nonlinear PDE regularity, cosmic censorship, or Choptuik critical-collapse scaling universality.
- Does **not** derive microscopic quantum-gravity Hawking evaporation or Planck-scale backreaction from discrete unitary automaton beats.

**Parameter and Regulator Disclosure.**

- Free continuous fit parameters: `k_continuous = 0`.
- Free discrete fit parameters: `k_discrete = 0`.
- Randomness: none (`0` PRNGs, strictly deterministic finite differences, compact banded solves, and explicit `RK4` / `Carpenter-Kennedy-RK54` time stepping).
- Fixed physical and numerical parameters: natural geometric units (`G = c = 1`, `phi_geom = sqrt(4 pi) phi_canon`), Lorentzian signature `(-, +, +, +)`, CMC extrinsic curvature scale `r_0 = 1.0` (`K = -3/r_0`), initial pulse center `rho_c = 0.36`, width `w_p = 0.110`, supercritical amplitude `A_sup = 0.255`, subcritical amplitude `A_sub = 0.145`, KO4 dissipation `eps_ko = 0.08` (collapse) and `0.04` (linear-limit comparison), `zero_silent_clamps = true` (`lapse_clamps_triggered = 0` across every run).

## 1. Part 1: 3-Resolution Dynamical Excision Collapse and Dual Time Integrators

Every supercritical run evolves smoothly from regular `tau = 0` initial data (`M_ADM = 0.106517`) through dynamical apparent-horizon formation (`tau_AH = 1.497`), activates coarse-aligned trapped-interior excision (`rho_exc = 19/128 = 0.1484375`, `r_exc = 0.151782`, `r_exc / r_AH = 0.867 < 1`, `2Gm/r > 1`), maintains strictly negative radial characteristic speeds at every single time step (`outflow_only_verified_every_step = true`), and settles onto a static excised Schwarzschild CMC black hole (`C_final = 0.01418 > C_crit = (3 sqrt(3)/4) M_AH^2 = 0.00995`) with zero lapse clamps (`min_lapse_post_excision = 0.228`) and exact Hawking horizon monotonicity (`max_horizon_downward_glitch <= 1.75e-14`).

| Run (`tau_end = 5.5`) | `M_AH` Initial -> Final | `A_AH` Initial -> Final | Max `M_AH` Down Glitch | `E_rad` | `E_ext` Rem | Bondi Rel Err | `r_exc / r_AH` | `max(lambda_exc)` | `min(tilde_alpha)` Post-Exc | Price Tail `p` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `N = 128` (`RK4`) | `0.08012 -> 0.08753` | `0.3227 -> 0.3851` | `0.0` | `0.018987` | `3.34e-6` | `1.02e-4` | `0.8666` | `-6.91e-3` | `0.2278` | `1.522` |
| `N = 256` (`RK4`) | `0.07855 -> 0.08753` | `0.3102 -> 0.3851` | `0.0` | `0.018990` | `3.35e-6` | `1.10e-4` | `0.8667` | `-4.20e-3` | `0.2294` | `1.495` |
| `N = 256` (`CK-RK54`) | `0.07855 -> 0.08753` | `0.3102 -> 0.3851` | `0.0` | `0.018990` | `3.35e-6` | `1.10e-4` | `0.8667` | `-4.20e-3` | `0.2294` | `1.495` |
| `N = 512` (`RK4`) | `0.07913 -> 0.08752` | `0.3147 -> 0.3851` | `1.75e-14` | `0.018991` | `3.35e-6` | `1.91e-5` | `0.8671` | `-3.96e-3` | `0.2282` | `1.496` |

- **Convergence and SBP accuracy:** Strand 4-2 SBP identity residual is `1.11e-16` (independently verified in Rust and TypeScript). Three-resolution `scri^+` waveform convergence order across `N = 128 -> 256 -> 512` is `3.22`, and Bondi balance relative error drops by `5.78x` from `N = 256` (`1.10e-4`) to `N = 512` (`1.91e-5`, observed order `2.53`). Maximum Bondi upward glitch shrinks monotonically across resolutions (`8.75e-6 -> 2.28e-9 -> 3.31e-11`).
- **Dual time-integrator cross-check (`N = 256`, `RK4` vs `Carpenter-Kennedy-RK54`):** Final horizon mass `M_AH` agrees to `1.78e-12`, final Bondi mass `M_B` agrees to `1.78e-12`, and the full `scri^+` waveform agrees in `L^2` to `2.67e-10`.
- **Late-time `scri^+` Price tail:** Over the settled window `[tau_AH + 2.6, tau_AH + 4.0]`, the effective power-law exponent `p` shifted by `tau_AH` converges tightly across resolutions (`1.522` at `N = 128`, `1.4950` at `N = 256`, `1.4957` at `N = 512`), approaching the asymptotic `l = 0` `scri^+` Price law `p -> 2` as `tau / M -> infinity`.

## 2. Part 2: Direct Comparison Against the Fixed-Schwarzschild Linear Hyperboloidal Limit

Using the settled excised black-hole parameters (`M_0 = 0.087534`, `C_0 = 0.014281`, `r_exc / r_AH = 0.8195 < 1`, `N = 256`, `tau = 3.0`), we evolve the identical perturbing Gaussian pulse (`rho_c = 0.45`, `w_p = 0.085`) under both the full backreacting nonlinear EKG system and the fixed-Schwarzschild linear CMC wave equation on the exact same excised Strand 4-2 SBP grid:

| Perturbation Amplitude `eps` | Nonlinear `dM_AH` | Nonlinear `E_rad` | Linear `E_rad` | `E_rad` Rel Diff | `scri^+` Waveform `L^2` Rel Diff | Bondi Rel Err | Outflow Every Step | Lapse Clamps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `eps = 0.001` (linear limit) | `+4.61e-7` | `2.97749e-7` | `2.97752e-7` | `1.19e-5` | `2.50e-5` | `1.51e-8` | `true` | `0` |
| `eps = 0.060` (backreacting) | `+1.655e-3` | `1.05839e-3` | `1.07191e-3` | `1.26e-2` | `1.57e-2` | `6.87e-5` | `true` | `0` |

At `eps = 1e-3`, the full nonlinear metric-backreacting evolution matches the fixed-Schwarzschild linear hyperboloidal ringdown waveform to `2.50e-5` (`0.0025%`) and radiated energy to `1.19e-5`. Raising the amplitude to `eps = 0.06` produces a `629.1x` amplified nonlinear waveform shift (`1.57%`), a `1.26%` radiated-energy shift, and `+0.001655` (`+1.89%`) dynamical horizon mass growth, while keeping Bondi balance error at `6.87e-5`, zero lapse clamps, and strict outflow causality at every step.

## 3. Part 3: Mandatory Paired Negative Controls

| Control | Setup | Key Failure / Null Diagnostic | Verdict |
| --- | --- | --- | --- |
| **Control A (Super-horizon excision)** | `r_exc = 1.443 r_AH > r_AH` (`2Gm/r = 0.693 < 1`, `N = 256`) | `lambda_out = +0.2726 > 0`, incoming SAT drive gives `E_rad = 3.29x` true (`+229%`), `73.9%` exterior balance error, `73.7%` unphysical `m_exc` mass drop, Dirichlet mirror gives `2.59x` (`+159%`) `E_rad` distortion | Causality and conservation broken outside `r_AH` |
| **Control B (Unexcised supercritical collapse)** | `A = 0.255`, `excision_enabled = false`, `N = 256` | Central lapse collapses to `1.38e-4` (`1650x` below excised `0.228`), Bondi balance error blows up to `21.9%` (`11,400x` worse than excised `N = 512`), `M_AH` shrinks `-18.3%` (`-0.0144`, second-law violation) | Proves dynamical excision is load-bearing |
| **Control C1 (Subcritical dispersal)** | `A = 0.145`, `G = 1`, `N = 256` | `M_AH = 0`, `max(2Gm/r) = 0.253`, `M_B(end) = 2.83e-9`, `E_rad / M_ADM = 0.999998`, Bondi balance error `2.02e-6` | Clean `100%` dispersal to `scri^+` |
| **Control C2 (Flat `G = 0` linear limit)** | `A = 0.255`, `G = 0`, `N = 256` | `M_AH = 0`, `max(2Gm/r) = 0.0`, `M_B(end) = 1.97e-17`, Bondi balance error `2.07e-6` | Exact flat-space propagation |

## 4. Lean 4.35.0 Formalization

[`code/proof/Vibe/DynamicalExcisionAndBackreactingRingdown.lean`](../code/proof/Vibe/DynamicalExcisionAndBackreactingRingdown.lean) compiles cleanly under Lean `4.35.0` with `0` errors, `0` warnings, `0` `sorry`, `0` custom axioms, `0` `native_decide`, `0` findings under `task/check-lean-hygiene.ts --module Vibe.DynamicalExcisionAndBackreactingRingdown --strict-portability`, and `3/3` definition-perturbation probes killed under `task/check-lean-refuto.ts --modules=DynamicalExcisionAndBackreactingRingdown` (`0` survived, `0` malformed):

1. **`thm_debr_trapped_interior_outflow_and_sbp_energy_monotonicity`**: Proves that inside any regular trapped region (`c = 2Gm/r > 1`, `u^2 = omega^2(1 - c) + rk^2 > 0`, `rk > 0`), the boost satisfies `v > 1` and both radial characteristic speeds are strictly negative (`lambda_in < 0` and `lambda_out < 0`), gives a constructive witness, proves marginal trapping at `c = 1` (`lambda_out = 0`), proves `scri^+` outflow (`lambda_in = 0`, `lambda_out > 0`), proves the super-horizon negative control (`c < 1` admits `lambda_out > 0` and positive boundary energy injection), and connects directly to the exact Strand 4-2 `Fin 10` SBP outflow energy monotonicity identity.
2. **`thm_debr_misner_sharp_horizon_monotonicity_and_bondi_balance`**: Unifies the Misner-Sharp mass flux law `dM/dtau` so it specializes to non-negative horizon accretion (`dM_AH/dtau >= 0`) at the trapped horizon (`c = 1`) and non-positive Bondi mass loss (`dM_B/du = -|N|^2 <= 0`) at `scri^+`, proves integrated horizon mass and Hawking area monotonicity (`A_AH = 16 pi M_AH^2`) via the fundamental theorem of calculus, proves global ADM-horizon-radiation energy closure (`M_ADM = M_AH(inf) + E_rad`), and provides a constructive exponential settling witness.
3. **`thm_debr_spherical_birkhoff_and_3p1d_quantum_scope_boundary`**: Formally proves spherical vacuum Birkhoff zero-flux rigidity (`N = 0` whenever vacuum Bondi mass is constant), proves the exact CMC Schwarzschild throat regularity separation (`C = 0` yields `-1/3 < 0` at `r = 3M/2`, whereas `C = 2M^2 > (3 sqrt(3)/4) M^2` yields `+37/81 > 0`), and states explicitly that `3+1D` non-spherical Weyl radiation and quantum-gravity backreaction remain outside the spherical classical model.

## 5. Verbatim Verification Output

Running `test/verify/dynamical-excision-backreacting-ringdown-lab.ts` against `results-smoke.json`, `results-full.json`, `DynamicalExcisionAndBackreactingRingdown.lean`, and this note produces:

```text
=== dynamical-excision-backreacting-ringdown-lab verifier ===
[PASS] G01 Smoke & full JSON provenance and parameter disclosure: smoke(tau=4.2) + full(tau=5.5), k_continuous=0, k_discrete=0, zero_silent_clamps=true, 0 PRNGs
[PASS] G02 Independent TS Strand 4-2 SBP, trapped-interior outflow, and CMC throat audit: SBP42 err=1.11e-16, KO4<0 verified (untapered & left-tapered), trapped(v=1.637, l_out=-0.0913<0), AH(l_out=0), C_final=0.01418 > C_crit=0.00995
[PASS] G03 Part 1 dynamical excision collapse (3-res, dual integrators, second law, Bondi balance, Price tail): N=512 M_AH: 0.07913->0.08752 (0.0 glitch), bal=1.91e-5, wave_order=3.22, RK4-vs-CK54=1.78e-12, tail_p=1.50
[PASS] G04 Part 2 fixed-Schwarzschild linear limit match and macroscopic nonlinear backreaction: full(N=256): eps=1e-3 wave_diff=2.50e-5, e_rad_diff=1.19e-5; eps=0.06 wave_diff=1.57e-2 (629.1x shift), dM_AH=+0.00166
[PASS] G05 Part 3 paired negative controls (super-horizon, unexcised, subcritical, G=0): Ctrl A(l_out=+0.273, E_rad=3.29x), Ctrl B(lapse=1.38e-4, bal=21.9%, term=false), Ctrl C(sub & G=0 disperse 100%, M_AH=0)
[PASS] G06 Lean 4.35.0 module structural, scope-header, and 3-headline theorem audit: 3/3 thm_debr_* headlines, header closes line 54, 0 banned tokens
[PASS] G07 Live computation-perturbation negative mutant suite (12 mutants): 12/12 live mutants killed (0 survived)
[PASS] G08 Public-safety path leak, timeless naming, and zero em-dash scan: 4/4 owned files clean (0 private paths, 0 temporary prefixes, 0 em-dashes)
Summary: 8/8 gates passed (ALL GATES PASSED)
```
