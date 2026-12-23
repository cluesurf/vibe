# Live Lorentz EPRL Vertex Boosters Wave-Zone BSSN Peeling and Curved D_4 Lattice Overlap

## Epistemic Scope

This dossier records the mathematical definitions, constructive Lean `4.35.0` proofs, cross-language Rust and TypeScript numerical evaluations, and negative-control verification gates for the `v2.18.0` gravity frontier module `live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap`.

- **Tier A (constructive Lean `4.35.0` theorems in `code/proof/Vibe/LiveSL2CEPRLWaveZoneBSSNAndCurvedD4Overlap.lean`):**
  1. `thm_lewc_sl2c_booster_reduction_and_gamma_conjugation`: Proves $`lambda^2(0, x) = 1`$ and $`x'(0, x) = x`$ at $`r = 0`$, strict positivity `|x| <= 1 -> 0 < lewcBoostScaleSq r x`, the exact Mobius Haar-measure derivative $`d(x')/dx = (cosh r - x sinh r)^{-2}`$, and exact `gamma -> -gamma` conjugation symmetry preserving booster modulus.
  2. `thm_lewc_bdfgh_hessian_scaling_and_nonclosure_suppression`: Proves the $`lambda^{-12}`$ power-law scaling from the 24-real-dimensional $`\mathrm{SL}(2, C)^4`$ critical-point Hessian ($`(2 lambda)^{-12} / lambda^{-12} = 2^{-12}`$) and strict exponential non-closure suppression $`\exp(-c lambda) < 1`$ for $`c > 0`$.
  3. `thm_lewc_wave_zone_peeling_and_outgoing_radiation_identity`: Proves exact $`1/r`$ radiative peeling ($`r_2 (A/r_2) / (r_1 (A/r_1)) = 1`$) separated from static $`1/r^3`$ tidal decay $`(r_1/r_2)^2 < 1`$, outgoing radiation matching ($`B_+ = E_+`$ gives $`Psi_4 = 2 E_+`$ and $`Psi_0 = 0`$), and exact $`l = 0`$ spherical Birkhoff annihilation.
  4. `thm_lewc_spin4_edge_unitarity_and_curved_ginsparg_wilson`: Proves exact $`\mathrm{Spin}(4) = \mathrm{SU}(2)_L x \mathrm{SU}(2)_R`$ edge-connection unitarity ($`U^{dag} U = I`$ on both chiral blocks) and the exact curved-lattice Neuberger overlap Ginsparg-Wilson identity $`D_{\mathrm{ov}} gamma_5 + gamma_5 D_{\mathrm{ov}} = a D_{\mathrm{ov}} gamma_5 D_{\mathrm{ov}}`$.
  5. `thm_lewc_conformal_ricci_scalar_and_heat_kernel_linearity`: Proves the 4D conformal Ricci scalar identity $`R = -6 e^{-2 sigma}(Delta sigma + |nabla sigma|^2)`$, torus integration-by-parts positivity $`+6 e^{2 sigma} |nabla sigma|^2 > 0`$, and exact $`a_1(R)`$ flat-limit vanishing and linearity.
- **Tier B (deterministic Rust and TypeScript computations verified to $`< 1 \times 10^{-9}`$ parity):**
  - Live $`\mathrm{SU}(2)`$ Wigner `3j`, `6j`, and $`\{15j\}`$ tables, Speziale $`\mathrm{SL}(2, C)`$ principal-series boost elements $`d^{(gamma j, j)}_{l j p}(r)`$, 4-valent EPRL boosters $`B_4`$, gauge-fixed $`K_5`$ 4-simplex vertex amplitudes $`A_v(j, gamma)`$, and BDFGH coherent-state asymptotics pairing a live 1D rapidity quadrature over full $`CP^1`$ face kernels with the 23D transverse midpoint-spinor stationary-phase prefactor (omitted honestly whenever the 24D Hessian is singular).
  - Live 3+1D harmonic-slicing quadrupole BSSN evolution on a periodic 3-torus $`[-5.2, 5.2)^3`$ with a strictly compactly supported $`C^4`$ massive scalar source inside $`r < R_{\mathrm{src}} = 1.6`$, exact conformal-power York-Lichnerowicz initial data ($`psi^1`$ on $`|grad Phi|^2`$ and $`psi^5`$ on $`m^2 Phi^2`$), and full `(E, B)` Newman-Penrose $`Psi_4`$ and $`Psi_0`$ extraction at two vacuum radii $`r_1 = 3.2`$ and $`r_2 = 4.4`$ on $`D_4`$-Symanzik and $`Z^3`$ stencils plus an $`l = 0`$ spherical Birkhoff null control.
  - Live curved-metric 4D $`D_4`$ lattice Neuberger overlap operator $`D_{\mathrm{ov}}(g)`$ on the $`L = 4`$ (128-site, $`\dim = 512`$) periodic $`D_4`$ torus with conformal metric $`g_{mu nu}(x) = e^{2 sigma(x)} delta_{mu nu}`$ and $`\mathrm{Spin}(4)`$ edge connections $`Omega_{x, x+e}`$, verifying non-flat triangular plaquette holonomy, exact curved-lattice Ginsparg-Wilson chirality, and both total and isolated pure-$`\mathrm{Spin}(4)`$ curvature heat-kernel shifts against $`int sqrt(g) R d^4 x`$.
- **Tier C (explicitly open boundaries):**
  - Full continuum non-perturbative 4D quantum gravity from bare $`\{3,4,3,4\}`$ cellular dynamics, full 24-dimensional live Monte Carlo or Lefschetz-thimble quadrature of $`\mathrm{SL}(2, C)^4`$ without transverse Gaussian factorization, global nonlinear 3+1D BSSN evolution to future null infinity $`\mathrm{scri}^+`$, and arbitrary non-conformal curved 4D lattices in the continuum limit `a -> 0` remain explicitly open.

## Part 1: Live Lorentz EPRL Boosters and BDFGH Coherent Asymptotics

### SU(2) Racah Invariants and Speziale Lorentz Boost Matrix Elements

All angular-momentum invariants and $`\mathrm{SL}(2, C)`$ principal-series boost matrix elements $`d^{(rho, k)}_{l j p}(r)`$ with Barbero-Immirzi simplicity constraint $`rho = gamma j`$, $`k = j`$ ($`gamma = 0.2740`$) are computed from first principles via log-factorial Racah sums and Gauss-Legendre quadrature (zero external dependencies):

| Observable | Verified Value (`results-full.json`) | Threshold |
| --- | --- | --- |
| Wigner `3j` orthogonality max error | $`4.440892 \times 10^{-16}`$ | $`< 1 \times 10^{-13}`$ |
| Biedenharn-Elliott `6j` pentagon identity error | $`4.163336 \times 10^{-17}`$ | $`< 1 \times 10^{-13}`$ |
| $`\mathrm{SL}(2, C)`$ boost $`r = 0`$ reduction $`\vert d(0) - delta_{jl}\vert`$ | $`3.108624 \times 10^{-15}`$ | $`< 1 \times 10^{-13}`$ |
| $`\mathrm{SL}(2, C)`$ boost `gamma -> -gamma` conjugation error | $`0.000000 \times 10^{+0}`$ | $`< 1 \times 10^{-13}`$ |
| $`\mathrm{SL}(2, C)`$ boost group composition law ($`r = 0.25 + 0.35 = 0.60`$) | $`2.857611 \times 10^{-15}`$ | $`< 1 \times 10^{-12}`$ |
| $`CP^1`$ face-kernel vs Speziale boost identity error | $`1.000742 \times 10^{-15}`$ | $`< 1 \times 10^{-13}`$ |
| $`B_4`$ booster `gamma -> -gamma` conjugation error | $`0.000000 \times 10^{+0}`$ | $`< 1 \times 10^{-13}`$ |
| $`B_4`$ booster rapidity cutoff convergence ($`R_{\mathrm{max}} = 7`$ vs 9) | $`2.529384 \times 10^{-7}`$ | $`< 1 \times 10^{-5}`$ |

### Gauge-Fixed K_5 4-Simplex EPRL Vertex Amplitudes

Contracting four live $`B_4`$ boosters on the 5-vertex complete graph $`K_5`$ (with one $`\mathrm{SL}(2, C)`$ element gauge-fixed $`g_4 = I`$) against the exact first-kind $`\{15j\}`$ symbol at $`gamma = 0.2740`$ yields:

| Boundary Spin $`j`$ | Shell Cutoff `Delta l` | $`\mathrm{Re}(A_v)`$ | $`\vert A_v\vert`$ |
| --- | --- | --- | --- |
| 0.5 | 0 | `-2.950318e-6` | $`2.950318 \times 10^{-6}`$ |
| 0.5 | 1 | `-2.094090e-6` | $`2.144705 \times 10^{-6}`$ |
| 1.0 | 0 | $`5.533254 \times 10^{-8}`$ | $`5.533254 \times 10^{-8}`$ |
| 1.0 | 1 | $`4.335295 \times 10^{-8}`$ | $`4.469582 \times 10^{-8}`$ |
| 1.5 | 0 | `-3.608118e-9` | $`3.608118 \times 10^{-9}`$ |
| 1.5 | 1 | `-2.955252e-9` | $`3.059614 \times 10^{-9}`$ |
| 2.0 | 0 | $`4.616566 \times 10^{-10}`$ | $`4.616566 \times 10^{-10}`$ |

### Direct BDFGH Coherent-State Asymptotics Without Regge Phase Input

In `evalBdfghSector`, the vertex amplitude pairs a live 1D rapidity quadrature over `r in [0, 1.6]` ($`nGlCp1 = 16`$, $`nPhi = 12`$, $`nGlR = 24`$ in full mode, evaluating all 10 full $`CP^1`$ face kernels over $`S^2`$ directly with zero Regge phase injected) with the 23D transverse midpoint-spinor stationary-phase prefactor $`(2 pi / lambda)^{11.5} (|h_{rr}| / |\det H_{24}|)^{1/2}`$ whenever the 24D Hessian is non-singular ($`|\det H_{24}| > 1 \times 10^{-8}`$). We evaluate $`gamma = 0.80`$ across the strictly sub-Nyquist ladder `lambda in {130, 145, 160, 175, 190}` ($`dLam = 15 < pi / 0.175208 = 17.93`$, so $`|dArg| < pi`$ naturally with pure principal-branch phase unwrapping and zero guided unwrapping). The live search discovers $`r_*`$ numerically ($`exactRapidityErr = 3.405287 \times 10^{-11}`$) and cleanly separates all three Barrett-Dowdall-Fairbairn-Gomes-Hellmann geometric sectors:

| Boundary Sector | Closure Defect | Saddle $`r_*`$ | $`\mathrm{Re}(S_*)`$ | $`\mathrm{Im}(S_*)`$ | $`gamma S_{\mathrm{Regge}}`$ | Extracted Freq | Rel Error | $`\vert \det H_{24}\vert`$ | Singular | Live 1D Slope | Total Slope |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `lorentzian_nondegenerate` | $`3.845925 \times 10^{-16}`$ | 0.624504 | $`7.581850 \times 10^{-16}`$ | $`-0.175208`$ | $`-0.175208`$ | $`-0.176191`$ | 0.005611 | $`2.431545 \times 10^{+4}`$ | `false` | $`-0.5229`$ | $`-12.0229`$ |
| `degenerate_vector_geometry` | $`3.845925 \times 10^{-16}`$ | 0.000000 | $`3.063762 \times 10^{-15}`$ | $`9.860761 \times 10^{-32}`$ | 0.000000 | 0.001050 | 0.001050 | $`2.882338 \times 10^{-11}`$ | `true` | $`-0.1525`$ | $`-0.1525`$ |
| `non_closure_impossible` | 0.816412 | 0.012322 | $`-0.211202`$ | $`-0.005538`$ | $`-0.175208`$ | $`-0.120524`$ | 0.312105 | $`6.268821 \times 10^{-1}`$ | `false` | $`-27.7185`$ | $`-39.2185`$ |

In the Lorentzian non-degenerate sector, the extracted oscillation frequency $`-0.176191`$ matches $`gamma S_{\mathrm{Regge}} = -0.175208`$ to 0.56% ($`freqRelErr = 5.611445 \times 10^{-3}`$), the live 1D rapidity-integral slope $`powerLawSlope1D = -0.5229`$ converges tightly around the analytical $`-0.50`$ saddle scaling (giving total $`powerLawSlope = -12.0229`$, with $`lambda^{12} |A_v^+|`$ plateauing cleanly between $`1.985360 \times 10^{+5}`$ at $`lambda = 130`$ and $`1.997967 \times 10^{+5}`$ at $`lambda = 190`$), and the parity-summed amplitude $`|A_v^{full}|`$ exhibits live two-orientation cosine interference. In the degenerate vector-geometry sector, the saddle snaps to $`r_* = 0.000000`$ with a singular 24D Hessian ($`hessianSingular = true`$, $`|\det H_{24}| = 2.882338 \times 10^{-11}`$). Because the non-degenerate 23D Gaussian formula is invalid at a singular Hessian, no $`(2 pi / lambda)^{11.5}`$ factor is applied ($`lambda12ScaledAbs = 0`$), and we report the raw live 1D integral slope $`-0.1525`$ and collapsed frequency 0.001050 (`168x` smaller than Lorentzian) directly. In the non-closure sector (0.75 rad tilt on two faces, $`\mathrm{Re}(S_*) = -0.211202`$), the live 1D slope drops to $`-27.7185`$ (total $`-39.2185`$), and $`lambda^{12} |A_v^+|`$ decays exponentially by `4.53e+4x` from $`1.353434 \times 10^{-4}`$ ($`lambda = 130`$) to $`2.985273 \times 10^{-9}`$ ($`lambda = 190`$).

## Part 2: Wave-Zone 3+1D Quadrupole BSSN Extraction and 1/r Peeling

A compactly supported $`C^4`$ flat-top massive scalar quadrupole pulse ($`R_{\mathrm{src}} = 1.6`$, $`m_{\mathrm{scalar}} = 2.6`$, $`A = 0.025`$, identically zero for $`r \ge 1.6`$) is evolved on the periodic box $`[-5.2, 5.2)^3`$ (box period $`L_{\mathrm{box}} = 10.4`$, $`L = 20`$, $`h = 0.520`$, $`n_{\mathrm{steps}} = 18`$, $`t_{\mathrm{end}} = 4.5`$) using harmonic slicing ($`d_t alpha = -alpha^2 K`$) and Shu-Osher 3rd-order TVD RK3 time integration. Initial data solves the exact York-Lichnerowicz equation $`Lap(psi) = c_{\mathrm{pot}} psi^5 + c_{\mathrm{grad}} psi`$ via projected zero-mean Newton-CG with $`c_{\mathrm{grad}} = -(kappa / 8) |grad Phi|^2`$ multiplying $`psi^1`$ and $`c_{\mathrm{pot}} = (1/12) K_0^2 - (kappa / 8) m^2 Phi^2`$ multiplying $`psi^5`$, achieving $`initialLichRes \le 1.24 \times 10^{-14}`$ and live $`t = 0`$ BSSN Hamiltonian constraint $`initialHamL2 = 6.49 \times 10^{-7}`$ ($`D_4`$-Symanzik $`plus_{\mathrm{Y22}}`$) at the discrete $`O(h^4 |grad psi|^2)`$ finite-difference floor. At $`r_2 = 4.4`$, the nearest periodic image of the source center wraps at $`10.4 - 4.4 = 6.0`$ and the nearest periodic source edge wraps at $`10.4 - 4.4 - 1.6 = 4.4`$, so both $`D_4`$-Symanzik wave crests arrive strictly pre-wrap at $`tPeakR2 = 4.00 < 4.4`$. Full `(E, B)` orthonormal-tetrad Newman-Penrose scalars $`Psi_4 = E_+ + B_+ - i(E_x + B_x)`$ and $`Psi_0 = E_+ - B_+ - i(E_x - B_x)`$ are extracted at $`r_1 = 3.2`$ and $`r_2 = 4.4`$ ($`r_2 / r_1 = 1.375`$, static $`1/r^3`$ tidal ratio $`(r_1/r_2)^2 = 0.528926`$):

| Run | Grid $`L`$ | `initialHamL2` | `finalHamL2` | `finalMomL2` | $`\max\vert Phi\vert (r_2)`$ | $`\vert Psi_4\vert (r_1)`$ | $`\vert Psi_4\vert (r_2)`$ | $`\vert B/E\vert (r_2)`$ | $`out/in(r_2)`$ | $`r_2\vert Psi_4(r_2)\vert / (r_1\vert Psi_4(r_1)\vert )`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`D4_{\mathrm{Symanzik}}`$ $`plus_{\mathrm{Y22}}`$ | 20 | $`6.49 \times 10^{-7}`$ | $`1.786526 \times 10^{-3}`$ | $`1.231096 \times 10^{-3}`$ | $`2.651006 \times 10^{-4}`$ | $`1.446060 \times 10^{-4}`$ | $`8.208087 \times 10^{-5}`$ | 1.0591 | 34.84 | 0.7805 |
| $`D4_{\mathrm{Symanzik}}`$ $`cross_{\mathrm{Y22}}`$ | 20 | $`6.39 \times 10^{-7}`$ | $`1.750491 \times 10^{-3}`$ | $`1.215289 \times 10^{-3}`$ | $`2.650288 \times 10^{-4}`$ | $`1.786823 \times 10^{-4}`$ | $`9.445530 \times 10^{-5}`$ | 1.0742 | 27.97 | 0.7269 |
| $`Z3_{\mathrm{2ndOrder}}`$ $`plus_{\mathrm{Y22}}`$ | 20 | $`1.08 \times 10^{-6}`$ | $`2.351674 \times 10^{-3}`$ | $`1.094758 \times 10^{-3}`$ | $`1.192794 \times 10^{-4}`$ | $`1.010525 \times 10^{-3}`$ | $`1.753865 \times 10^{-4}`$ | 0.7597 | 7.32 | 0.2386 |
| $`Z3_{\mathrm{2ndOrder}}`$ $`cross_{\mathrm{Y22}}`$ | 20 | $`1.07 \times 10^{-6}`$ | $`2.332523 \times 10^{-3}`$ | $`1.085441 \times 10^{-3}`$ | $`1.192735 \times 10^{-4}`$ | $`8.849042 \times 10^{-5}`$ | $`5.193297 \times 10^{-5}`$ | 0.8990 | 18.79 | 0.8070 |
| $`D4_{\mathrm{Symanzik}}`$ $`spherical_{\mathrm{l0}}`$ | 16 | $`1.19 \times 10^{-6}`$ | $`2.507476 \times 10^{-3}`$ | $`1.278646 \times 10^{-3}`$ | $`2.137510 \times 10^{-4}`$ | $`6.292482 \times 10^{-15}`$ | $`6.032471 \times 10^{-15}`$ | 0.1300 | 0.76 | 1.3182 |

Key wave-zone findings:

- **Vacuum radiation matching at $`r_2 = 4.4`$:** On $`D_4`$-Symanzik, the massive scalar tail at $`r_2`$ is $`2.651006 \times 10^{-4}`$ ($`maxStressAtR2 = 1.446862 \times 10^{-6}`$), while magnetic-to-electric Weyl matching reaches $`|B/E| = 1.0591`$ ($`plus_{\mathrm{Y22}}`$) and 1.0742 ($`cross_{\mathrm{Y22}}`$), driving outgoing-to-ingoing rejection $`|Psi_4| / |Psi_0| = 34.84`$ ($`plus_{\mathrm{Y22}}`$) and 27.97 ($`cross_{\mathrm{Y22}}`$).
- **Intermediate-zone peeling between $`1/r^3`$ tidal and asymptotic $`1/r`$ radiation:** Both $`D_4`$-Symanzik polarizations yield $`r_2 |Psi_4(r_2)| / (r_1 |Psi_4(r_1)|) = 0.7805`$ ($`plus_{\mathrm{Y22}}`$) and 0.7269 ($`cross_{\mathrm{Y22}}`$), lying strictly above the static $`1/r^3`$ tidal ratio 0.5289 and below the asymptotic $`1/r`$ limit 1.00 because finite-radius $`1/r^2`$ intermediate-zone terms and $`dt = 0.25`$ peak sampling remain active at $`r_1 = 3.2`$ and $`r_2 = 4.4`$ ($`arrivalDelay = 1.50`$ and 1.25 vs light-cone travel time $`r_2 - r_1 = 1.20`$). On $`Z^3`$ 2nd-order, the $`plus_{\mathrm{Y22}}`$ mode suffers dispersive axis contamination and collapses to 0.2386.
- **Wave-zone isotropy advantage and spherical Birkhoff null:** $`D_4`$-Symanzik reduces wave-zone polarization anisotropy to $`d4WaveAnisotropy = 0.150759`$ vs $`z3WaveAnisotropy = 0.703894`$ (a `4.67x` suppression) and lowers both initial ($`6.49 \times 10^{-7}`$ vs $`1.08 \times 10^{-6}`$) and final ($`1.787 \times 10^{-3}`$ vs $`2.352 \times 10^{-3}`$) Hamiltonian constraint error. The spherical $`l = 0`$ compact-bump control satisfies the Birkhoff null to machine precision at both radii ($`|Psi_4(r_1)| = 6.292482 \times 10^{-15}`$, $`|Psi_4(r_2)| = 6.032471 \times 10^{-15}`$).

## Part 3: Curved-Metric 4D D_4 Lattice Overlap Operator with Spin(4) Connections

On the periodic 4D $`D_4`$ torus ($`L = 4`$, 128 even-parity sites, $`hilbertDim = 512`$, $`m_0 = 1.0`$, heat-kernel time $`t = 0.65`$) with conformal metric $`g_{mu nu}(x) = e^{2 sigma(x)} delta_{mu nu}`$, $`sigma(x) = eps (\cos(2 pi x_0 / L) + \cos(2 pi x_1 / L))`$, we construct exact $`\mathrm{Spin}(4) = \mathrm{SU}(2)_L x \mathrm{SU}(2)_R`$ edge spin connections $`Omega_{x, x+e}`$ across all 24 $`D_4`$ root links and build the live curved Neuberger overlap operator $`D_{\mathrm{ov}}(g) = I + gamma_5 \mathrm{sgn}(H_W(g))`$. Because `sigma(x)` is translation-invariant in $`(x_2, x_3)`$, exact Fourier block decomposition splits $`H_W(g)`$ into 8 Hermitian `64 x 64` blocks, verified directly against the full `512 x 512` position-space operator ($`blockEquivErr = 1.093911 \times 10^{-14}`$ at $`eps = 0.10`$). To separate the pure $`\mathrm{Spin}(4)`$ curvature contribution from the conformal hopping weight $`e^{-(sigma(x)+sigma(y))/2}`$, we evaluate both $`spinScale = 1`$ (full curved $`\mathrm{Spin}(4)`$ connections) and $`spinScale = 0`$ (identical conformal weights with flat plaquettes $`Omega = I`$) at every `eps`, defining $`Delta_{\mathrm{spin}} \mathrm{Tr}(eps) = \mathrm{Tr}(spin=1, eps) - \mathrm{Tr}(spin=0, eps)`$:

| `eps` | $`int sqrt(g) R d^4 x`$ | Link Unitarity Err | Max Plaquette `\|\|Omega_p - I\|\|_F` | $`H_W`$ Hermiticity Err | Curved GW Err | $`\min \vert eig(H_W)\vert`$ | $`\mathrm{Tr}(spin=1)`$ | $`\mathrm{Tr}(spin=0)`$ | Total `Delta Tr` | Pure $`Delta_{\mathrm{spin}} \mathrm{Tr}`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | 0.000000 | $`0.000000 \times 10^{+0}`$ | 0.000000 | $`0.000000 \times 10^{+0}`$ | $`2.872359 \times 10^{-14}`$ | 0.500000 | 50.565603 | 50.565603 | 0.000000 | 0.000000 |
| 0.02 | 1.517387 | $`2.220446 \times 10^{-16}`$ | 0.054612 | $`4.154359 \times 10^{-16}`$ | $`3.538361 \times 10^{-14}`$ | 0.497742 | 50.588645 | 50.584947 | 0.023042 | 0.003699 |
| 0.04 | 6.086553 | $`2.220446 \times 10^{-16}`$ | 0.109604 | $`1.119613 \times 10^{-16}`$ | $`3.272148 \times 10^{-14}`$ | 0.490973 | 50.658660 | 50.643764 | 0.093057 | 0.014896 |
| 0.06 | 13.758691 | $`0.000000 \times 10^{+0}`$ | 0.164954 | $`3.140422 \times 10^{-16}`$ | $`3.965459 \times 10^{-14}`$ | 0.479717 | 50.778379 | 50.744490 | 0.212775 | 0.033889 |
| 0.08 | 24.619682 | $`2.220446 \times 10^{-16}`$ | 0.220638 | $`5.980633 \times 10^{-16}`$ | $`3.500855 \times 10^{-14}`$ | 0.464061 | 50.952581 | 50.891425 | 0.386978 | 0.061156 |
| 0.10 | 38.790954 | $`2.220446 \times 10^{-16}`$ | 0.276634 | $`4.729573 \times 10^{-16}`$ | $`3.604848 \times 10^{-14}`$ | 0.444222 | 51.188460 | 51.091158 | 0.622857 | 0.097302 |

On this finite $`L = 4`$ torus at fixed $`t = 0.65`$, the total heat-kernel shift combines conformal hopping-weight renormalization (`~84%` of total slope) and the pure $`\mathrm{Spin}(4)`$ spin-connection curvature shift (`~16%` of total slope), and both scale linearly with $`int sqrt(g) R d^4 x`$:

- **Total shift (`Delta Tr` vs $`int sqrt(g) R d^4 x`$):** $`slopeDeltaHkVsIntR = 0.016030`$ ($`1.603035 \times 10^{-2}`$), $`interceptAtZero = -0.003373`$ (`-3.372564e-3`), $`r2Linearity = 0.999746`$ ($`> 0.999`$), with exact flat-space shift $`Delta \mathrm{Tr}(0) = 0.0`$.
- **Pure $`\mathrm{Spin}(4)`$ curvature shift ($`Delta_{\mathrm{spin}} \mathrm{Tr}`$ vs $`int sqrt(g) R d^4 x`$):** $`spinSlope = 0.002507`$ ($`2.506874 \times 10^{-3}`$), $`spinIntercept = -0.000262`$ (`-2.623300e-4`), $`spinR2 = 0.999943`$ ($`> 0.999`$), with $`Delta_{\mathrm{spin}} \mathrm{Tr}(0) = 0.0`$ identically at $`eps = 0`$ and identically 0.0 whenever $`spinScale = 0`$.

## Verification and Cross-Language Parity Summary

- **Lean `4.35.0`:** `Vibe.LiveSL2CEPRLWaveZoneBSSNAndCurvedD4Overlap` builds with zero warnings and zero errors, proving all 5 `thm_lewc_*` theorems constructively without `sorry`, `axiom`, `admit`, or `open Classical`.
- **Zero-Dependency Rust Crate (`code/compute/physics/live-sl2c-eprl-wave-bssn-rust/`):** `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, deterministic `BTreeMap` only, `cargo test` and `cargo test --release` pass (3/3), generating `results-full.json` ($`1101.9\,\mathrm{ms}`$) and `results-smoke.json` ($`857.0\,\mathrm{ms}`$).
- **Fail-Closed Verifier (`test/verify/live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap.ts`):** Verifies $`< 1 \times 10^{-9}`$ TS-vs-Rust parity across every Part 1, Part 2, and Part 3 observable (including `powerLawSlope1D`, `hessianSingular`, `initialHamL2`, `deltaSpinHkTrace`, `spinSlope`, and `spinR2`), kills 10/10 live perturbed-computation mutants via `runMutantSuite`, and completes within $`< 4.5 s`$ wall time and $`< 256 MB`$ RSS in both full and `--allow-smoke` modes.
