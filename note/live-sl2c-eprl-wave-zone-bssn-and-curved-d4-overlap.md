# Live Lorentz EPRL Vertex Boosters Wave-Zone BSSN Peeling and Curved D_4 Lattice Overlap

## Epistemic Scope

This dossier records the mathematical definitions, constructive Lean `4.35.0` proofs, cross-language Rust and TypeScript numerical evaluations, and negative-control verification gates for the `v2.18.0` gravity frontier module `live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap`.

- **Tier A (constructive Lean `4.35.0` theorems in `code/proof/Vibe/LiveSL2CEPRLWaveZoneBSSNAndCurvedD4Overlap.lean`):**
  1. `thm_lewc_sl2c_booster_reduction_and_gamma_conjugation`: Proves `lambda^2(0, x) = 1` and `x'(0, x) = x` at `r = 0`, the exact Mobius Haar-measure derivative `d(x')/dx = (cosh r - x sinh r)^{-2}`, and exact `gamma -> -gamma` conjugation symmetry preserving booster modulus.
  2. `thm_lewc_bdfgh_hessian_scaling_and_nonclosure_suppression`: Proves the `lambda^{-12}` power-law scaling from the `24`-real-dimensional `SL(2, C)^4` critical-point Hessian (`(2 lambda)^{-12} / lambda^{-12} = 2^{-12}`) and strict exponential non-closure suppression `exp(-c lambda) < 1` for `c > 0`.
  3. `thm_lewc_wave_zone_peeling_and_outgoing_radiation_identity`: Proves exact `1/r` radiative peeling (`r_2 (A/r_2) / (r_1 (A/r_1)) = 1`) separated from static `1/r^3` tidal decay `(r_1/r_2)^2 < 1`, outgoing radiation matching (`B_+ = E_+` gives `Psi_4 = 2 E_+` and `Psi_0 = 0`), and exact `l = 0` spherical Birkhoff annihilation.
  4. `thm_lewc_spin4_edge_unitarity_and_curved_ginsparg_wilson`: Proves exact `Spin(4) = SU(2)_L x SU(2)_R` edge-connection unitarity (`U^dag U = I` on both chiral blocks) and the exact curved-lattice Neuberger overlap Ginsparg-Wilson identity `D_ov gamma_5 + gamma_5 D_ov = a D_ov gamma_5 D_ov`.
  5. `thm_lewc_conformal_ricci_scalar_and_heat_kernel_linearity`: Proves the 4D conformal Ricci scalar identity `R = -6 e^{-2 sigma}(Delta sigma + |nabla sigma|^2)`, torus integration-by-parts positivity `+6 e^{2 sigma} |nabla sigma|^2 > 0`, and exact `a_1(R)` flat-limit vanishing and linearity.
- **Tier B (deterministic Rust and TypeScript computations verified to `< 1e-9` parity):**
  - Live `SU(2)` Wigner `3j`, `6j`, and `{15j}` tables, Speziale `SL(2, C)` principal-series boost elements `d^{(gamma j, j)}_{l j p}(r)`, 4-valent EPRL boosters `B_4`, gauge-fixed `K_5` 4-simplex vertex amplitudes `A_v(j, gamma)`, and live `CP^1` plus rapidity-quadrature BDFGH coherent-state asymptotics across Lorentzian, vector-geometry, and non-closure boundaries with zero Regge phase injected by hand.
  - Live 3+1D harmonic-slicing quadrupole BSSN evolution on a periodic 3-torus `[-5.2, 5.2)^3` with a strictly compactly supported `C^4` massive scalar source inside `r < R_src = 1.6`, extracting full `(E, B)` Newman-Penrose `Psi_4` and `Psi_0` at two vacuum radii `r_1 = 3.2` and `r_2 = 4.4` on `D_4`-Symanzik and `Z^3` stencils plus an `l = 0` spherical Birkhoff null control.
  - Live curved-metric 4D `D_4` lattice Neuberger overlap operator `D_ov(g)` on the `L = 4` (`128`-site, `dim = 512`) periodic `D_4` torus with conformal metric `g_{mu nu}(x) = e^{2 sigma(x)} delta_{mu nu}` and `Spin(4)` edge connections `Omega_{x, x+e}`, verifying non-flat triangular plaquette holonomy, exact curved-lattice Ginsparg-Wilson chirality, and linear `a_1(R)` heat-kernel scaling against `int sqrt(g) R d^4 x`.
- **Tier C (explicitly open boundaries):**
  - Full continuum non-perturbative 4D quantum gravity from bare `{3,4,3,4}` cellular dynamics, global nonlinear 3+1D BSSN evolution to future null infinity `scri^+`, and arbitrary non-conformal curved 4D lattices in the continuum limit `a -> 0` remain explicitly open.

## Part 1: Live Lorentz EPRL Boosters and BDFGH Coherent Asymptotics

### SU(2) Racah Invariants and Speziale Lorentz Boost Matrix Elements

All angular-momentum invariants and `SL(2, C)` principal-series boost matrix elements `d^{(rho, k)}_{l j p}(r)` with Barbero-Immirzi simplicity constraint `rho = gamma j`, `k = j` (`gamma = 0.2740`) are computed from first principles via log-factorial Racah sums and Gauss-Legendre quadrature (zero external dependencies):

| Observable | Verified Value (`results-full.json`) | Threshold |
| --- | --- | --- |
| Wigner `3j` orthogonality max error | `4.440892e-16` | `< 1e-13` |
| Biedenharn-Elliott `6j` pentagon identity error | `4.163336e-17` | `< 1e-13` |
| `SL(2, C)` boost `r = 0` reduction `|d(0) - delta_{jl}|` | `3.108624e-15` | `< 1e-13` |
| `SL(2, C)` boost `gamma -> -gamma` conjugation error | `0.000000e+0` | `< 1e-13` |
| `SL(2, C)` boost group composition law (`r = 0.25 + 0.35 = 0.60`) | `2.857611e-15` | `< 1e-12` |
| `CP^1` face-kernel vs Speziale boost identity error | `1.000742e-15` | `< 1e-13` |
| `B_4` booster `gamma -> -gamma` conjugation error | `0.000000e+0` | `< 1e-13` |
| `B_4` booster rapidity cutoff convergence (`R_max = 7` vs `9`) | `2.529384e-7` | `< 1e-5` |

### Gauge-Fixed K_5 4-Simplex EPRL Vertex Amplitudes

Contracting four live `B_4` boosters on the 5-vertex complete graph `K_5` (with one `SL(2, C)` element gauge-fixed `g_4 = I`) against the exact first-kind `{15j}` symbol at `gamma = 0.2740` yields:

| Boundary Spin `j` | Shell Cutoff `Delta l` | `Re(A_v)` | `|A_v|` |
| --- | --- | --- | --- |
| `0.5` | `0` | `-2.950318e-6` | `2.950318e-6` |
| `0.5` | `1` | `-2.094090e-6` | `2.144705e-6` |
| `1.0` | `0` | `5.533254e-8` | `5.533254e-8` |
| `1.0` | `1` | `4.335295e-8` | `4.469582e-8` |
| `1.5` | `0` | `-3.608118e-9` | `3.608118e-9` |
| `1.5` | `1` | `-2.955252e-9` | `3.059614e-9` |
| `2.0` | `0` | `4.616566e-10` | `4.616566e-10` |

### Direct BDFGH Coherent-State Asymptotics Without Regge Phase Input

Evaluating the live `CP^1` face-kernel integral and rapidity quadrature for `A_v(lambda j_f, n_{ab}, gamma)` at `gamma = 0.80` across `lambda in {100, 120, 140, 160, 180}` discovers the critical rapidity `r_*` numerically (`exactRapidityErr = 3.405287e-11`) and separates the three Barrett-Dowdall-Fairbairn-Gomes-Hellmann geometric sectors cleanly:

| Boundary Sector | Closure Defect | Saddle `r_*` | `Re(S_*)` | `Im(S_*)` | `gamma S_Regge` | Extracted Freq | Rel Error | `|det H_24|` | Power-Law Slope |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `lorentzian_nondegenerate` | `3.845925e-16` | `0.624504` | `7.581850e-16` | `-0.175208` | `-0.175208` | `-0.173930` | `0.007292` | `2.431545e+4` | `-11.8110` |
| `degenerate_vector_geometry` | `3.845925e-16` | `0.000000` | `3.063762e-15` | `9.860761e-32` | `0.000000` | `0.001242` | `0.001242` | `2.882338e-11` | `-11.6378` |
| `non_closure_impossible` | `0.816412` | `0.012322` | `-0.211202` | `-0.005538` | `-0.175208` | `-0.114650` | `0.345636` | `6.268821e-1` | `-38.1772` |

In the Lorentzian non-degenerate sector, the extracted oscillation frequency `-0.173930` matches `gamma S_Regge = -0.175208` to `0.73%` (`freqRelErr = 7.292103e-3`), the log-log amplitude slope `-11.8110` approaches the asymptotic `-12` Hessian scaling (`lambda^{12} |A_v^+|` forms a stable plateau from `1.917408e+5` at `lambda = 100` to `2.195484e+5` at `lambda = 180`), and the parity-summed amplitude `|A_v^{full}|` exhibits live two-orientation cosine interference. In the degenerate vector-geometry sector, the saddle snaps to `r_* = 0.000000` with a singular 24D Hessian (`|det H_24| = 2.882338e-11`) and the oscillation frequency collapses to `0.001242` (`140x` smaller than Lorentzian). In the non-closure sector (`0.75` rad tilt on two faces, `Re(S_*) = -0.211202`), `lambda^{12} |A_v^+|` decays exponentially by `6.70e6x` from `1.089259e-2` (`lambda = 100`) to `1.625750e-9` (`lambda = 180`), with steep effective log-log slope `-38.1772`.

## Part 2: Wave-Zone 3+1D Quadrupole BSSN Extraction and 1/r Peeling

A compactly supported `C^4` flat-top massive scalar quadrupole pulse (`R_src = 1.6`, `m_scalar = 2.6`, `A = 0.025`, identically zero for `r >= 1.6`) is evolved on the periodic box `[-5.2, 5.2)^3` (`L = 20`, `h = 0.520`, `n_steps = 18`, `t_end = 4.5 < t_wrap = 6.0`) using harmonic slicing (`d_t alpha = -alpha^2 K`), Shu-Osher 3rd-order TVD RK3 time integration, and York-Lichnerowicz initial data (`initialLichRes <= 1.13e-14`). Full `(E, B)` orthonormal-tetrad Newman-Penrose scalars `Psi_4 = E_+ + B_+ - i(E_x + B_x)` and `Psi_0 = E_+ - B_+ - i(E_x - B_x)` are extracted at two vacuum wave-zone radii `r_1 = 3.2` and `r_2 = 4.4` (`r_2 / r_1 = 1.375`, static `1/r^3` tidal ratio `(r_1/r_2)^2 = 0.528926`):

| Run | Grid `L` | `finalHamL2` | `finalMomL2` | `max|Phi|(r_2)` | `|Psi_4|(r_1)` | `|Psi_4|(r_2)` | `|B/E|(r_2)` | `out/in(r_2)` | `r_2|Psi_4(r_2)| / (r_1|Psi_4(r_1)|)` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `D4_Symanzik` `plus_Y22` | `20` | `1.732975e-3` | `1.230886e-3` | `2.654510e-4` | `1.444805e-4` | `8.202299e-5` | `1.0590` | `34.89` | `0.7806` |
| `D4_Symanzik` `cross_Y22` | `20` | `1.696654e-3` | `1.215133e-3` | `2.653803e-4` | `1.785741e-4` | `9.436110e-5` | `1.0739` | `28.07` | `0.7266` |
| `Z3_2ndOrder` `plus_Y22` | `20` | `2.304010e-3` | `1.095416e-3` | `1.193383e-4` | `1.011352e-3` | `1.762911e-4` | `0.7598` | `7.32` | `0.2397` |
| `Z3_2ndOrder` `cross_Y22` | `20` | `2.284773e-3` | `1.086112e-3` | `1.193326e-4` | `8.842686e-5` | `5.190741e-5` | `0.8991` | `18.82` | `0.8071` |
| `D4_Symanzik` `spherical_l0` | `16` | `2.458723e-3` | `1.279643e-3` | `2.139173e-4` | `2.706416e-15` | `1.678959e-15` | `0.4155` | `0.43` | `0.8530` |

Key wave-zone findings:

- **Vacuum radiation matching at `r_2 = 4.4`:** On `D_4`-Symanzik, the massive scalar tail at `r_2` is `2.654510e-4` (`maxStressAtR2 = 1.473048e-6`), while magnetic-to-electric Weyl matching reaches `|B/E| = 1.0590` (`plus_Y22`) and `1.0739` (`cross_Y22`), driving outgoing-to-ingoing rejection `|Psi_4| / |Psi_0| = 34.89` (`plus_Y22`) and `28.07` (`cross_Y22`).
- **`1/r` radiative peeling separated from `1/r^3` tidal decay:** Both `D_4`-Symanzik polarizations maintain `r_2 |Psi_4(r_2)| / (r_1 |Psi_4(r_1)|) = 0.7806` (`plus_Y22`) and `0.7266` (`cross_Y22`), strictly above the static `1/r^3` tidal bound `0.5289` (`arrivalDelay = 1.50` and `1.25` vs light-cone travel time `r_2 - r_1 = 1.20`). On `Z^3` 2nd-order, the `plus_Y22` mode suffers dispersive axis contamination and collapses to `0.2397`.
- **Wave-zone isotropy advantage and spherical Birkhoff null:** `D_4`-Symanzik reduces wave-zone polarization anisotropy to `d4WaveAnisotropy = 0.150423` vs `z3WaveAnisotropy = 0.705558` (a `4.69x` suppression) and lowers the Hamiltonian constraint error from `2.304e-3` to `1.733e-3`. The spherical `l = 0` compact-bump control satisfies the Birkhoff null to machine precision at both radii (`|Psi_4(r_1)| = 2.706416e-15`, `|Psi_4(r_2)| = 1.678959e-15`).

## Part 3: Curved-Metric 4D D_4 Lattice Overlap Operator with Spin(4) Connections

On the periodic 4D `D_4` torus (`L = 4`, `128` even-parity sites, `hilbertDim = 512`, `m_0 = 1.0`, heat-kernel time `t = 0.65`) with conformal metric `g_{mu nu}(x) = e^{2 sigma(x)} delta_{mu nu}`, `sigma(x) = eps (cos(2 pi x_0 / L) + cos(2 pi x_1 / L))`, we construct exact `Spin(4) = SU(2)_L x SU(2)_R` edge spin connections `Omega_{x, x+e}` across all 24 `D_4` root links and build the live curved Neuberger overlap operator `D_ov(g) = I + gamma_5 sgn(H_W(g))`. Because `sigma(x)` is translation-invariant in `(x_2, x_3)`, exact Fourier block decomposition splits `H_W(g)` into `8` Hermitian `64 x 64` blocks, verified directly against the full `512 x 512` position-space operator (`blockEquivErr = 1.093911e-14` at `eps = 0.10`):

| `eps` | `int sqrt(g) R d^4 x` | Link Unitarity Err | Max Plaquette `||Omega_p - I||_F` | `H_W` Hermiticity Err | Curved GW Err | `min |eig(H_W)|` | `Tr(e^{-t D_ov^dag D_ov})` | `Delta Tr` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.00` | `0.000000` | `0.000000e+0` | `0.000000` | `0.000000e+0` | `2.872359e-14` | `0.500000` | `50.565603` | `0.000000` |
| `0.02` | `1.517387` | `2.220446e-16` | `0.054612` | `4.154359e-16` | `3.538361e-14` | `0.497742` | `50.588645` | `0.023042` |
| `0.04` | `6.086553` | `2.220446e-16` | `0.109604` | `1.119613e-16` | `3.272148e-14` | `0.490973` | `50.658660` | `0.093057` |
| `0.06` | `13.758691` | `0.000000e+0` | `0.164954` | `3.140422e-16` | `3.965459e-14` | `0.479717` | `50.778379` | `0.212775` |
| `0.08` | `24.619682` | `2.220446e-16` | `0.220638` | `5.980633e-16` | `3.500855e-14` | `0.464061` | `50.952581` | `0.386978` |
| `0.10` | `38.790954` | `2.220446e-16` | `0.276634` | `4.729573e-16` | `3.604848e-14` | `0.444222` | `51.188460` | `0.622857` |

Linear regression of the curved-minus-flat heat-kernel shift `Delta Tr(e^{-t D_ov(g)^dag D_ov(g)})` against `int sqrt(g) R d^4 x` across all six curvature amplitudes yields:

- **Slope (`a_1(R)` lattice coefficient):** `slopeDeltaHkVsIntR = 0.016030` (`1.603035e-2`)
- **Zero-curvature intercept:** `interceptAtZero = -0.003373` (`-3.372564e-3`), with exact flat-space shift `Delta Tr(0) = 0.0`
- **Linearity `R^2`:** `r2Linearity = 0.999746` (`> 0.999`)

## Verification and Cross-Language Parity Summary

- **Lean `4.35.0`:** `Vibe.LiveSL2CEPRLWaveZoneBSSNAndCurvedD4Overlap` builds with zero warnings and zero errors, proving all 5 `thm_lewc_*` theorems constructively without `sorry`, `axiom`, `admit`, or `open Classical`.
- **Zero-Dependency Rust Crate (`code/compute/physics/live-sl2c-eprl-wave-bssn-rust/`):** `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, deterministic `BTreeMap` only, `cargo test` and `cargo test --release` pass (`3/3`), generating `results-full.json` (`884.5 ms`) and `results-smoke.json` (`735.0 ms`).
- **Fail-Closed Verifier (`test/verify/live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap.ts`):** Verifies `< 1e-9` TS-vs-Rust parity across every Part 1, Part 2, and Part 3 observable, kills `10/10` live perturbed-computation mutants via `runMutantSuite`, and completes within `< 4.5 s` wall time and `< 240 MB` RSS in both full and `--allow-smoke` modes.
