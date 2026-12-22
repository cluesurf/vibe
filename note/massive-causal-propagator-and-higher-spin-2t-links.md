# Exact Massive 4D Causal Propagator and Unitary `j <= 3/2` Binary-Tetrahedral Quantum Links

## Executive Summary

This study advances two concrete open questions in discrete four-dimensional causal scattering and unitary finite-subgroup lattice gauge theory:

1. **Exact massive 4D Johnston causal-set propagator (`K_m`) and continuum-kernel (`K_1 / H_1^(2)`) BPHZ scattering:** On 4D Poisson Alexandrov causal diamonds (`N in {128, 256, 512, 1024}`, `m = 8` deterministic realizations per `N`, fixed-seed SplitMix64), we construct the exact lower-triangular massive Johnston retarded resolvent `K_m = K_0 (I + (m^2 / rho) K_0)^(-1)` from the Hasse-link propagator `K_0 = (1/(2 pi)) sqrt(rho/6) L`, build the positive-frequency Sorkin-Johnston Feynman propagator `G_F = K_m + i W_m`, and compare it side-by-side against both the prior massless `K_0` baseline and the exact continuum 4D massive Feynman kernel (`K_1` spacelike plus `H_1^(2)` timelike, cross-checked against Gauss-Legendre integral quadrature to `6.58e-14`). Exact `SO^+(3,1)` boosts leave `C`, `L`, `K_m`, `G_F`, and all BPHZ scattering observables invariant to `<= 4.69e-13`, while the fixed-clock `D_{3,1}` control shifts `B_ren` by `75.99%` and `sigma_mat` by `44.90%`. **Candid scaling outcome:** replacing massless `K_0` by exact massive Johnston `K_m` on strictly timelike Hasse links does **not** cure the `N`-growth of the subtracted 4D bubble (`+563.6%`, power slope `+0.890`, compared to `+578.4%`, slope `+0.902` for `K_0`). Truncating the continuum kernel to timelike pairs alone also diverges with `N` (`+197.9%`, slope `+0.518`, matching the `N^(+1/2)` lightcone scaling). Including the spacelike `K_1` tail cancels that `N^(+1/2)` timelike growth in the ensemble mean (slope `-0.446`), while finite-diamond lightcone sampling noise (`~1e-3`) and infrared diamond truncation remain visible relative to the infinite-volume analytic limit `+0.009187`.
2. **Unitary `j <= 3/2` (`30`-dimensional) `2T` quantum links, Casimir scaling `8/3` and `5`, and unprojected `3`-link staggered Fock-space string breaking:** Extending the Peter-Weyl link register from `j <= 1` (`14`-dim) to `j <= 3/2` (`1^2 + 2^2 + 3^2 + 4^2 = 30` dim) with exact unitary `1/2 x 1 = 1/2 + 3/2` Clebsch-Gordan intertwiners satisfies full order-24 binary-tetrahedral `2T = <Q_8, H>` left and right Gauss covariance to `6.44e-16` and **restores the exact Peter-Weyl sum rule `sum (W^{alpha beta})^dagger W^{alpha beta} = 2 I` on `j = 1`** (curing the `j <= 1` ceiling drop `2 -> 2/3`), moving the truncation ceiling up to `j = 3/2` where the exact mathematical sum rule evaluates to `2j/(2j+1) = 3/4 = 0.7500` (missing the `j = 2` channel weight `5/4`). Sparse `27,000`-dim triangular plaquette and `24,300,000`-dim 3D two-plaquette hinge dynamics populate `j = 3/2` dynamically (`0.01155` and `0.02940`) with machine-precision unitarity and `2T` Gauss invariance. Dual-verified on an `810,000`-dim unprojected square plaquette (`err = 5.33e-15`), strong-coupling short-distance (`R = 1`) string tensions converge to exact Casimir ratios `V_1(1)/V_{1/2}(1) -> 8/3` (`2.666461`, `err = 2.06e-4`) and `V_{3/2}(1)/V_{1/2}(1) -> 5` (`4.999084`, `err = 9.16e-4`). On multi-plaquette `R = 1..3` ladders, `j = 3/2` undergoes genuine pure-gauge flux-tube splitting `3/2 -> 1 + 1/2` because `C_2(1) + C_2(1/2) = 11/4 < 15/4 = C_2(3/2)`, converging to `(C_2(1)+C_2(1/2))/C_2(1/2) = 11/3 = 3.6667` (`3.669266`, `err = 2.60e-3`). Finally, direct unprojected Gauss-invariant `j <= 1` (`14`-dim link) `3`-link / `4`-site staggered Kogut-Susskind Fock-space exact diagonalization (`N_F = 4`, `2T` Gauss err `0.0`) side-by-side against the reduced spin-channel chain reveals a physical staggered baryon-number selection rule at even `R = 2` (confining in full ED with `<Nq> = 0.135`, prematurely broken in the reduced chain with `<Nq> = 1.874`), followed by clean meson-pair string breaking at odd `R = 3` (`flux = 0.0073`, `<Nq> = 2.038`).

## Scope and Open Boundaries

- **Scope:** Strictly deterministic finite-`N` (`N <= 1024`) 4D Alexandrov causal-diamond scattering, finite-dimensional `j <= 3/2` (`30`-dim) and `j <= 1` (`14`-dim) Peter-Weyl `2T` quantum-link gauge models, direct unprojected `3`-link / `4`-site staggered Fock-space ED, and machine-checked Lean 4.35.0 algebraic proofs in `code/proof/Vibe/MassiveCausalPropagatorAndHigherSpin2TLinks.lean` (`3` public `thm_mcph_*` headlines, custom-axiom-free).
- **Does not prove:** Continuum `N -> infinity` convergence of the causal-set scattering bubble to infinite-volume 4D QFT, an infinite-dimensional `j -> infinity` continuum `SU(2)` limit or mass gap, full `3+1`D continuum Yang-Mills confinement, or exact `2T`-to-`SU(2)` indistinguishability at `j >= 2` (where the `2T` restriction of `D^(j)` becomes reducible).

## Parameter Disclosure

- **Part 1 (Causal-Set Massive Propagator and BPHZ Scattering):**
  - `k_continuous = 5`: `m = 1.5`, `s = 12.0`, `s_0 = 0.0`, `g_R = 40.0`, `c_eps = 0.35`.
  - `k_discrete = 2`: 4D Alexandrov diamond (`V_4 = pi / 24`, proper-time span `T = 1.0`), `N in {128, 256, 512, 1024}` with `m = 8` realizations per `N` in `full` mode (`N in {64, 128}`, `m = 2` in `smoke` mode).
  - Deterministic PRNG: SplitMix64 seeded explicitly per `(N, realization)` index. Zero unseeded randomness.
  - Exact `SO^+(3,1)` boosts tested at `N = 256`: `Lambda_x` (`gamma = 5/3`), `Lambda_111` (`gamma = 2`), `Lambda_{xy,Z}` (`gamma = 3`), `Lambda_{111,Z}` (`gamma = 7`).
- **Part 2 (`j <= 3/2` Unitary `2T` Links and Unprojected ED):**
  - `k_continuous = 6`: edge hopping `g_h = 0.65`, plaquette couplings `g_B = 0.45` (triangle) / `0.35` (hinge) / `0.25` (Casimir), electric coupling `g_E = 0.70` (hinge) and `g_E^2 in {1, 2, 4, 8}` (Casimir), staggered quark mass `M_q = 1.4` and string-breaking hopping `g_h = 0.30` at `g_E^2 = 2.0`.
  - `k_discrete = 4`: `|2T| = 24`, link Hilbert dimension `30` (`j <= 3/2`) vs `14` (`j <= 1`), `1..3`-plaquette ladders, and `3`-link / `4`-site staggered half-filling (`N_F = 4`) chain.

## Part 1 Results: Exact Massive 4D Johnston `K_m` vs `K_1 / H_1^(2)` vs `K_0`

### Bessel Verification and Exact `SO^+(3,1)` Boost Invariance

- Exact complex `K_1(z)` power-series / asymptotic split (`r = 10.5`) vs 96-node Gauss-Legendre integral representation `K_1(x) = x int_1^inf e^(-x t) sqrt(t^2 - 1) dt`: max error `6.581928e-14` (`< 1e-12`).
- Exact timelike analytic continuation `K_1(i x) = -(pi/2)(J_1(x) - i Y_1(x))`: max error `8.881784e-16`.
- Exact Minkowski metric preservation `||Lambda^T eta Lambda - eta||`: `4.440892e-16`. Free `g_R = 0` control: `|T| = 0.0`, `|S - 1| = 0.0`.
- Boost invariance across all 4 exact `SO^+(3,1)` transformations at `N = 256`: `dC = 0`, `dL = 0`, `|dB_ren(K_m)| <= 1.17e-16`, `|dT_ren| <= 1.70e-13`, `|dS_ren| <= 8.74e-15`, `|dsigma_mat| <= 4.69e-13`, `|dB_ren(K_1+H_1)| <= 2.42e-15`, boosted optical and unitarity residuals `<= 2.17e-13`.
- Fixed-clock `D_{3,1}` negative control (`Lambda_111`, `gamma = 2`, `N = 181 -> 181`): `B_ren` shifts by `75.99%` and `sigma_mat` shifts by `44.90%`.

### Density Scaling Comparison (`N = 128, 256, 512, 1024`, `m = 8` realizations per `N`)

| `N` | Massive Johnston `K_m` `B_ren` (RMS SE) | Massless `K_0` `B_ren` | Full Spacetime `K_1 + H_1^(2)` `B_ren` | Timelike-Only `H_1^(2)` `B_ren` | Single-Ch Opt Res | Multi-Ch Opt Res | Wrong-Sign `-i eps` Opt Violation |
|---:|---:|---:|---:|---:|---:|---:|---:|
| `128` | `-0.00009` (`+/-36.7%`) | `-0.00008` | `-0.00051` | `+0.01091` | `2.66e-15` | `8.92e-14` | `7.94` |
| `256` | `-0.00022` (`+/-18.7%`) | `-0.00020` | `+0.00014` | `+0.01657` | `3.55e-15` | `2.50e-13` | `15.31` |
| `512` | `-0.00036` (`+/-13.8%`) | `-0.00033` | `-0.00067` | `+0.02277` | `3.55e-15` | `5.99e-13` | `20.84` |
| `1024` | `-0.00061` (`+/-6.9%`) | `-0.00056` | `+0.00011` | `+0.03251` | `1.78e-15` | `1.33e-12` | `28.28` |
| **128->1024 Drift / Slope** | **`+563.6%` / `+0.890`** | **`+578.4%` / `+0.902`** | **`121.2%` / `-0.446`** | **`+197.9%` / `+0.518`** | `<= 3.55e-15` | `<= 1.33e-12` | `>= 7.94` |

Additional diagnostics across all `N`: `||K_m - K_0||_F / ||K_0||_F` lies in `0.93%..1.14%`, triangular resolvent solve residual `<= 2.01e-18`, Sorkin-Johnston Pauli-Jordan residual `||2 Im(W_m) - Delta_m|| <= 1.58e-13`, minimum bare spectral-matrix eigenvalue `>= -1.46e-16`, and wrong-sign `-i eps` unitarity violation grows from `0.080` (`N = 128`) to `1.233` (`N = 1024`).

**Physical interpretation:** The `N`-growth seen previously in massless Hasse-link `K_0` scattering is **not** a massless infrared artifact. Replacing `K_0` by the exact massive Johnston retarded resolvent `K_m` shifts `K` by only `~1%` at `m = 1.5` in a unit diamond and leaves the `~N^(+0.89)` subtracted-bubble drift intact. The continuum-kernel ablation identifies the mechanism directly: restricting the continuum massive Feynman kernel to timelike pairs alone (`H_1^(2)`) produces a sharp `N^(+0.52)` lightcone divergence (`+0.01091 -> +0.03251`), whereas restoring the spacelike `K_1` tail cancels that growth in the ensemble mean. Achieving continuum-stable 4D BPHZ convergence therefore requires proper causal-set handling of spacelike/near-lightcone cancellations (such as non-local or smeared BPHZ counterterms and larger infrared diamond volumes `m T >> 1`), not merely adding a mass term to strictly timelike Hasse links.

## Part 2 Results: Unitary `j <= 3/2` (`30`-Dim) `2T` Quantum Links and Unprojected ED

### Exact `30`-Dimensional Peter-Weyl Register and `2T` Algebra

- Order-24 binary-tetrahedral group `|2T| = 24` with faithful 4D spin-`3/2` unitary representation `|D^(3/2)(2T)| = 24` (splitting over `2T` as `2' + 2''`, unitarity `1.57e-16`, homomorphism `2.22e-16`).
- `30`-dimensional `j in {0, 1/2, 1, 3/2}` link algebra (`1 + 4 + 9 + 16 = 30`): `[L, R] = 0.0`, left/right `2T` Gauss covariance of `W^{alpha beta}` = `6.44e-16`, pseudoreality = `4.64e-16`.
- Exact Peter-Weyl sum rule `sum_{alpha,beta} (W^{alpha beta})^dagger W^{alpha beta}` on each spin sector:
  - `j = 0`: `2.0000` (exact `2`)
  - `j = 1/2`: `2.0000` (exact `2`)
  - `j = 1`: **`2.0000`** (exact `2`, restored from the `j <= 1` ceiling drop `2/3 = 0.6667`)
  - `j = 3/2` (new ceiling): **`0.7500`** (exact `2j / (2j + 1) = 3/4`, missing the truncated `j = 2` upward channel `(2j+2)/(2j+1) = 5/4`)
- Local `480`-dim matter-gauge-matter edge gate (`2 x 2 x 30 x 4`): unitarity `9.73e-14`, `2T` Gauss invariance `5.31e-14`, dynamical `j = 3/2` population `0.3663`. Paired broken-CG negative controls: asymmetric `j = 3/2` Clebsch-Gordan breaks unitarity by `1.4483`; corrupting `M = 0` breaks `W` covariance by `0.6124` and Gauss invariance by `2.2273`.
- Sparse multi-link dynamics: `27,000`-dim triangular plaquette (`unit = 0.0`, `2T = 1.09e-16`, `dyn_j3/2 = 0.01155`) and `24,300,000`-dim 3D two-plaquette orthogonal hinge (`unit = 0.0`, `2T = 2.10e-16`, `dyn_j3/2 = 0.02940`, non-commuting plaquette commutator `||[U_B0, U_B1]|| = 0.1737`, magnetic-electric commutator `||[U_B, U_E]|| = 1.0982`).

### Casimir Scaling (`8/3` and `5`) and Pure-Gauge `3/2 -> 1 + 1/2` Flux-Tube Splitting

Dual-verified against the `810,000`-dim unprojected square plaquette (`err = 5.33e-15`), with exact `g_B = 0` limit `(8/3, 5.0)`:

| `g_E^2` (`g_B = 0.25`) | `R = 1` `V_1/V_{1/2}` (err vs `8/3`) | `R = 1` `V_{3/2}/V_{1/2}` (err vs `5`) | `R = 1..3` Ladder `sigma_1/sigma_{1/2}` | `R = 1..3` Ladder `sigma_{3/2}/sigma_{1/2}` (err vs `11/3`) |
|---:|---:|---:|---:|---:|
| `1.0` | `2.657037` (`9.63e-3`) | `4.974811` (`2.52e-2`) | `2.578900` | `3.814874` (`1.48e-1`) |
| `2.0` | `2.663624` (`3.04e-3`) | `4.988179` (`1.18e-2`) | `2.630526` | `3.706791` (`4.01e-2`) |
| `4.0` | `2.665857` (`8.09e-4`) | `4.996495` (`3.51e-3`) | `2.648035` | `3.676982` (`1.03e-2`) |
| `8.0` | `2.666461` (`2.06e-4`) | `4.999084` (`9.16e-4`) | `2.656856` | `3.669266` (`2.60e-3`) |

Because `C_2(j) = j(j+1)` is strictly convex, `C_2(1) + C_2(1/2) = 11/4 < 15/4 = C_2(3/2)`. At `R = 1`, the single direct `j = 3/2` link dominates and reproduces the exact Casimir ratio `5.0`. For `R >= 2` on a two-rail ladder, the `j = 3/2` flux tube lowers its electric energy by splitting into a parallel `j = 1` rail and `j = 1/2` rail, shifting the asymptotic slope ratio to `(C_2(1) + C_2(1/2)) / C_2(1/2) = 11/3 = 3.6667`.

### Direct Unprojected `j <= 1` (`14`-Dim Link) `3`-Link / `4`-Site Staggered Fock-Space ED vs Reduced Chain

Parameters: `M_q = 1.4`, `g_E^2 = 2.0`, `g_h = 0.30`, half-filling `N_F = 4` (vacuum sector `dim = 20`, exact `2T` Gauss residual `0.0`):

| Separation `R` | Quenched `V(R)` | Unprojected `14`-Dim ED (`dim`, `mult`, `2T` err) | Unprojected `V(R)`, `flux`, `<Nq>` | Reduced Effective Chain (`dim`) | Reduced `V(R)`, `flux`, `<Nq>` |
|---:|---:|---|---:|---|---:|
| `1` | `1.5000` | `dim = 36`, `mult = 3`, `2T = 0.0` | `1.4833`, `0.7382`, `0.094` (`STRING`) | `dim = 15` | `1.4654`, `0.7340`, `0.063` (`STRING`) |
| `2` | `3.0000` | `dim = 34`, `mult = 2`, `2T = 0.0` | `2.9658`, `0.7375`, `0.135` (`STRING`) | `dim = 14` | `2.7301`, `0.0665`, `1.874` (`BROKEN`) |
| `3` | `4.5000` | `dim = 34`, `mult = 1`, `2T = 0.0` | `2.8412`, `0.0073`, `2.038` (`BROKEN`) | `dim = 17` | `2.7616`, `0.0021`, `2.005` (`BROKEN`) |

In the unprojected staggered Kogut-Susskind Hilbert space, sites alternate in staggered charge (`(-1)^x`). Placing static fundamental charges at `x = 0` and `x = 2` (both even) forbids screening by a single quark-antiquark pair (`2 M_q`), requiring a `4 M_q` excitation instead, so `R = 2` remains confining (`V = 2.9658`). At odd `R = 3` (`x = 0` even, `x = 3` odd), a single dynamical pair screens both static charges cleanly (`V = 2.8412`, `flux = 0.0073`, `<Nq> = 2.038`).

## Part 3: Lean 4.35.0 Formalization Summary

Module: `code/proof/Vibe/MassiveCausalPropagatorAndHigherSpin2TLinks.lean` (checked under Lean `4.35.0` with `0` errors and `0` warnings, zero `sorry`, zero custom axioms, zero `native_decide`, zero `open Classical`, `0` external-kernel portability findings under `check-lean-hygiene --strict-portability`, and `killed=3/3`, `survived=0`, `malformed=0`, `staticErr=0`, `advisories=0` under `check-lean-refuto --modules=MassiveCausalPropagatorAndHigherSpin2TLinks`).

1. **`thm_mcph_massive_johnston_order_invariance_bphz_and_optical_unitarity`:** Proves exact order-isomorphism invariance of the causal matrix `C`, Hasse link matrix `L`, massive Johnston retarded resolvent `K_m = K_0 (I + (m^2/rho) K_0)^(-1)`, and Sorkin-Johnston commutator `Delta_m = i (K_m - K_m^T)` under every causal-order-preserving permutation (including exact `SO^+(3,1)` boosts), plus exact BPHZ UV subtraction cancellation, exact optical theorem and S-matrix unitarity `|S(s)|^2 = 1`, exact wrong-sign `-i eps` optical violation, and exact free `g_R = 0` control.
2. **`thm_mcph_thirty_dim_2t_sum_rule_restoration_and_casimir_scaling`:** Proves the `30`-dim Peter-Weyl dimension identity `1^2 + 2^2 + 3^2 + 4^2 = 30`, unitary faithfulness of the spin-`3/2` representation `D^(3/2)` of `2T = <Q_8, H>`, exact unitarity and full `2T` intertwining of the `6 x 6` Clebsch-Gordan fusion matrix `1/2 x 1 = 1/2 + 3/2` (with paired broken-CG negative witness), exact Peter-Weyl sum-rule evaluation on `30`-dim links (`j = 0 -> 2`, `j = 1/2 -> 2`, `j = 1 -> 2` restored from the `14`-dim ceiling `2/3`, and `j = 3/2 -> 3/4`), and exact Casimir scaling ratios `8/3`, `5`, and ladder flux-tube splitting ratio `11/3`.
3. **`thm_mcph_finite_causal_set_and_truncated_spin_scope_boundary`:** Formalizes the exact finite-`N` causal-set, finite-matrix faithful tracial state, and `j <= 3/2` truncation scope boundaries (`14 < 30`, strict `j = 3/2` ceiling `3/4 < 2` vs `j = 1` restoration `= 2`).

## Verbatim Verification Output

Command: `/Users/lancepollard/base/crew/cluesurf/deck/vibe/node_modules/.bin/tsx test/verify/massive-causal-propagator-higher-spin-2t-lab.ts`

```text
=================================================================================
MASSIVE 4D JOHNSTON PROPAGATOR & UNITARY j<=3/2 (30-DIM) 2T QUANTUM LINKS
=================================================================================
Parameter disclosure: Part 1: k_continuous = 5 (m=1.5, s=12.0, s_0=0.0, g_R=40.0, c_eps=0.35), k_discrete = 2 (4D Alexandrov diamond V_4=pi/24, N in {128,256,512,1024}, m=8 realizations/N). Part 2: k_continuous = 6 (g_h=0.65 edge, g_B=0.45 tri / 0.35 hinge / 0.25 Casimir, g_E=0.70 hinge / g_E^2 in {1,2,4,8}, M_q=1.4, g_h_sb=0.30), k_discrete = 4 (|2T|=24, dim_link=30 for j<=3/2 vs 14 for j<=1, 1..3-plaquette ladders, 3-link/4-site staggered half-filling N_F=4 chain).

[PASS] GATE-1A: Part 1 Massive 4D Johnston K_m, K_1/H_1^(2), and K_0 Baseline (Smoke + Full)
  K_1 quad_err=6.581928e-14, timelike_cont_err=8.881784e-16, eta_err=4.440892e-16, free=(|T|=0.000000e+0, |S-1|=0.000000e+0)
  boost Lambda_x_gamma_5_3  : dC=0, dL=0, dKm=4.610091e-18, dT=1.432145e-14, dS=1.570092e-16, dMat=4.547474e-13, dK1H1=9.809658e-17
  boost Lambda_111_gamma_2  : dC=0, dL=0, dKm=5.220453e-17, dT=7.652779e-14, dS=3.973994e-15, dMat=1.278977e-13, dK1H1=1.598605e-16
  boost Lambda_xy_Z_gamma_3 : dC=0, dL=0, dKm=5.505570e-17, dT=7.983731e-14, dS=4.222133e-15, dMat=4.405365e-13, dK1H1=3.015547e-16
  boost Lambda_111_Z_gamma_7: dC=0, dL=0, dKm=1.171101e-16, dT=1.700206e-13, dS=8.741376e-15, dMat=4.689582e-13, dK1H1=2.419709e-15
  N= 128 (m=8): K_m B_ren=-0.00009 (+/-36.7%), K_0 B_ren=-0.00008, K_1+H_1=-0.00051, TL-only=0.01091, opt=2.664535e-15, mat_opt=8.921039e-14, bad_opt=7.94
  N= 256 (m=8): K_m B_ren=-0.00022 (+/-18.7%), K_0 B_ren=-0.00020, K_1+H_1=0.00014, TL-only=0.01657, opt=3.552714e-15, mat_opt=2.495831e-13, bad_opt=15.31
  N= 512 (m=8): K_m B_ren=-0.00036 (+/-13.8%), K_0 B_ren=-0.00033, K_1+H_1=-0.00067, TL-only=0.02277, opt=3.552714e-15, mat_opt=5.994924e-13, bad_opt=20.84
  N=1024 (m=8): K_m B_ren=-0.00061 (+/-6.9%), K_0 B_ren=-0.00056, K_1+H_1=0.00011, TL-only=0.03251, opt=1.776357e-15, mat_opt=1.332439e-12, bad_opt=28.28
  Scaling (128->1024): K_m=563.6% (slope 0.890, rms_slope -0.765), K_0=578.4% (slope 0.902), K_1+H_1=121.2% (slope -0.446), TL-only=197.9% (slope 0.518)
  Fixed-clock ctrl 4D_fixed_clock_D31_vs_Lambda_111_gamma_2: N=(181->181), B_ren shift=75.99%, sigma_mat shift=44.90%

[PASS] GATE-1B: Part 2 Unitary j<=3/2 (30-Dim) 2T Quantum Links, Casimir 8/3 & 5, and Unprojected ED
  |2T|=24, |D^(3/2)(2T)|=24, dim_link=30, [L,R]=0.000000e+0, W_cov=6.438699e-16, W_pseudo=4.644396e-16
  Sum rule (30-dim): j0=2.0000, j1/2=2.0000, j1=2.0000 (RESTORED from j<=1 0.6667), j3/2=0.7500
  Edge(480): unit=9.731241e-14, 2T=5.314002e-14, dyn_j3/2=0.3663 | broken_CG=(asym:1.4483, m0_W:0.6124, m0_G:2.2273)
  Tri(27000): unit=0.000000e+0, 2T=1.092738e-16, j3/2=0.01155 | Hinge(24300000): unit=0.000000e+0, 2T=2.104234e-16, j3/2=0.02940, ||[UB0,UB1]||=0.1737, ||[UB,UE]||=1.0982
  Casimir (dual_810k=5.329071e-15, gB0=(2.666667, 5.000000)):
    g_E^2=1.0: R=1 (1/1/2=2.657037 err=9.630107e-3, 3/2/1/2=4.974811 err=2.518907e-2) | ladder (1/1/2=2.578900, 3/2_split=3.814874 err_11/3=1.482074e-1)
    g_E^2=2.0: R=1 (1/1/2=2.663624 err=3.042327e-3, 3/2/1/2=4.988179 err=1.182125e-2) | ladder (1/1/2=2.630526, 3/2_split=3.706791 err_11/3=4.012480e-2)
    g_E^2=4.0: R=1 (1/1/2=2.665857 err=8.094235e-4, 3/2/1/2=4.996495 err=3.505171e-3) | ladder (1/1/2=2.648035, 3/2_split=3.676982 err_11/3=1.031581e-2)
    g_E^2=8.0: R=1 (1/1/2=2.666461 err=2.055863e-4, 3/2/1/2=4.999084 err=9.161775e-4) | ladder (1/1/2=2.656856, 3/2_split=3.669266 err_11/3=2.599388e-3)
    SB R=1: quenched V=1.5000 | unproj(dim=36,mult=3,2T=0.000000e+0) V=1.4833 flux=0.7382 <Nq>=0.094 [STRING] | reduced(dim=15) V=1.4654 flux=0.7340 <Nq>=0.063 [STRING]
    SB R=2: quenched V=3.0000 | unproj(dim=34,mult=2,2T=0.000000e+0) V=2.9658 flux=0.7375 <Nq>=0.135 [STRING] | reduced(dim=14) V=2.7301 flux=0.0665 <Nq>=1.874 [BROKEN]
    SB R=3: quenched V=4.5000 | unproj(dim=34,mult=1,2T=0.000000e+0) V=2.8412 flux=0.0073 <Nq>=2.038 [BROKEN] | reduced(dim=17) V=2.7616 flux=0.0021 <Nq>=2.005 [BROKEN]

[PASS] GATE-2: Independent Dual-Method TypeScript Cross-Checks
  TS Bessel: quad_err=8.005932e-16, cont_err=8.881784e-16 | TS 4D CS(N=20): dC=0, dL=0, dKm=6.363335e-19, dK1H1=7.459311e-17, min_eig=0.000000e+0
  TS 30-dim & CG6: cg6_u=0.000000e+0, cg6_2T=3.682193e-16, sum=(2.0000,2.0000,2.0000,0.7500), expi_u=1.104616e-14

[PASS] GATE-3: Lean 4.35.0 Static Hygiene (3/3 theorems, 0 banned tokens, 0 temp prefixes)

[PASS] GATE-4: Live Perturbed-Computation Mutant Suite (12/12 killed, 0 survived)
  [M1] wrong-sign-ieps-breaks-optical-and-unitarity: KILLED
  [M2] free-g0-control-has-zero-scattering: KILLED
  [M3] fixed-clock-d31-breaks-boost-invariance: KILLED
  [M4] timelike-only-truncation-diverges-without-spacelike-k1: KILLED
  [M5] j-le-1-truncation-drops-j1-sum-rule-to-2-3: KILLED
  [M6] broken-asymmetric-3-2-cg-breaks-unitarity: KILLED
  [M7] corrupted-m0-cg-breaks-cg6-and-2t-gauss-law: KILLED
  [M8] zeroing-j3-2-sector-collapses-sum-rule-ceiling: KILLED
  [M9] wrong-sign-timelike-hankel-continuation-fails: KILLED
  [M10] wrong-mass-sign-in-johnston-resolvent-shifts-bubble: KILLED
  [M11] quenched-3link-chain-lacks-string-breaking-at-r3: KILLED
  [M12] reduced-chain-violates-staggered-baryon-selection-at-r2: KILLED

ALL GATES PASSED (302 fail-closed assertions, 0 failures)
```
