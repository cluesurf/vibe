# Husk Confinement and 4+1D Localization on the $`\{3,4,3,4\}`$ Horosphere

This note documents a deterministic unitary analysis and constructive Lean 4 formalization of three coupled problems on the 4D hyperbolic honeycomb $`\{3,4,3,4\}`$ and its flat 3D $`\{4,3,4\}`$ horosphere husk: frequency-selective $`24 = 6 + 18`$ matter confinement versus UV bulk drainage with live 3D+1D real-space continuity and post-wall-reflection branching-tree revival suppression, 4+1D domain-wall chiral fermion localization and genuine $`AdS_5`$ Randall-Sundrum warped graviton gravity ($`1/r^3`$ to $`1/r^2`$ crossover with $`c_{\mathrm{RS2}} = 1/2`$), and the explicit $`5 \times 5`$ matrix algebraic and dynamical separation between spatial $`O^+(4,1)`$ and physical 3+1D spacetime $`\mathrm{SO}^+(3,1)`$.

Every claim is verified deterministically across five artifacts:
- TypeScript physics engine: `code/physics/husk-confinement-and-4p1d-localization.ts`
- Zero-dependency Rust crate and saved JSON outputs: `code/compute/physics/husk-confinement-4p1d-rust/`
- Constructive Lean 4 proof module: `code/proof/Vibe/HuskConfinementAnd4p1DLocalization.lean`
- Fail-closed mutated verification suite: `test/verify/husk-confinement-and-4p1d-localization.ts`
- Technical dossier: `note/husk-confinement-and-4p1d-localization.md`

## Epistemic Scope Boundaries

Three epistemic tiers are separated explicitly.

1. **Tier A (Exact Algebraic and Discrete Spectral Identities):** The discrete evanescent bulk reflection bound below the radial propagation gap (`thm_hcl_evanescent_bulk_reflection_and_band_trichotomy`), the $`24 = 6 + 18`$ horosphere port split with unconditional $`N_D \ge 18^D`$ exterior shell growth, exact 3D periodic telescoping lateral flux cancellation on $`Z_L^3`$, exact $`L^2`$ norm conservation of a concrete $`2 \times 2`$ unitary husk-bulk beam-splitter step, and the selective band-gap confinement criterion (`thm_hcl_horosphere_port_split_and_selective_confinement`), exact $`\{3,4,3,4\}`$ warp normalizability $`\sum_{z \ge 0} \lambda_R^{-2z} = \lambda_R^2 / (\lambda_R^2 - 1)`$ contrasted against divergent flat extra dimensions plus exact discrete Jackiw-Rebbi chiral zero-mode annihilation (`thm_hcl_warped_zero_mode_and_jackiw_rebbi_normalizability`), the static Yukawa KK-tower $`1/r`$ and $`1/r^2`$ IR convergence brackets (`thm_hcl_yukawa_kk_tower_ir_newton_convergence`), and the explicit $`5 \times 5`$ matrix signature, determinant ($`\det R_5 = -1`$, $`\det \Lambda_5 = +1`$), and radial stabilizer ($`\Lambda_5 e_5 = e_5`$) separation between spatial $`O^+(4,1)`$ and spacetime $`\mathrm{SO}^+(3,1)`$ (`thm_hcl_o41_spatial_vs_so31_husk_lorentz_separation`) hold unconditionally.
2. **Tier B (Explicit Unitary 4+1D Hamiltonian and Genuine $`AdS_5`$ Graviton Simulations):** Exact unitary propagators ($`\lVert U^{\dagger}U - I \rVert_F < 10^{-14}`$, zero PRNGs) demonstrate simultaneous bound-matter trapping and UV continuum drainage on one $`24 = 6 + 18`$ Hamiltonian, catastrophic un-gapped IR matter leakage when $`m_{\mathrm{bulk}} = 0`$, live $`4 \times 4 \times 4 \times (D_{\mathrm{max}} + 1)`$ real-space evolution verifying local 3D+1D continuity at every site, post-wall-reflection unitary phased branching trees ($`b = 3, D = 5`$ and $`b = 18, D = 2`$) suppressing late revivals relative to equal-depth flat 1D chains, exponential finite-barrier tunneling, Rubakov-Shaposhnikov kink ($`\gamma_5 = +1`$) versus anti-kink chirality inversion ($`\gamma_5 = -1`$) versus constant-mass controls, genuine $`AdS_5`$ Randall-Sundrum RS1 Bessel $`J_1`$ redshift and RS2 $`1/r^3`$ to $`1/r^2`$ gravity crossover with $`1/(k r)^2`$ coefficient $`c_{\mathrm{RS2}} \to 1/2`$, honest $`50 \mu m`$ torsion-balance clearance from solved RS2 and RS1 spectra, and $`D_4`$-projected $`O(k^4)`$ versus $`\{4,3,4\}`$ $`O(k^2)`$ husk dispersion isotropy.
3. **Tier C (Open Dynamical Derivation):** Deriving the radial bulk propagation gap $`m_{\mathrm{bulk}} > 0`$, the domain-wall kink potential, the UV $`AdS_5`$ curvature scale $`k_{\mathrm{UV}}`$, or the effective `1:2` axial-to-FCC $`D_4`$ lateral hopping weight dynamically from the unmodified 0-link bare evolution operator $`U_0`$ remains open.

## Frequency-Selective $`24 = 6 + 18`$ Impedance Mismatch, 3D Real-Space Continuity, and Branching Trees

On a $`\{3,4,3,4\}`$ horosphere, every cell connects 6 flat lateral $`\{4,3,4\}`$ husk ports and 18 outward $`\{3,4,3,4\}`$ bulk ports whose exterior cusp shells grow as $`N_D = [1, 18, 330, 6034, 110298, \text{–}.]`$ ($`N_{D+1} \ge 18 N_D`$ for all $`D`$). On the coupled 3D-husk plus radial-bulk Hamiltonian with lateral hopping $`J_{\mathrm{lat}} = 0.55`$, radial hopping $`J_{\mathrm{eff}} = 0.50`$, base husk energy $`m_0 = 0.80`$, 18-port junction amplitude $`g_{\mathrm{coup}} = 0.20`$, cusp-weighted radial bulk hopping $`J_D = J_{\mathrm{eff}} \sqrt{b_D / \lambda_{3434}}`$, and bulk propagation gap $`m_{\mathrm{bulk}} = 6.0`$ (bulk continuum band $`[6.0, 8.0]`$), the unitary propagator $`U = \exp(-i H \Delta t)`$ ($`\Delta t = 0.5`$, $`T = 100`$ ticks, $`D_{\mathrm{max}} = 72`$) produces opposite fate for sub-gap bound matter and in-band UV radiation on the exact same Hamiltonian, while removing the gap ($`m_{\mathrm{bulk}} = 0.0`$) collapses the identical IR matter state ($`E_{\mathrm{husk}} = 0.80`$, genuinely distinct from the UV Hamiltonian at $`E_{\mathrm{husk}} = 7.40`$):

| Regime ($`D_{\mathrm{max}} = 72`$, $`T = 100`$) | `m_bulk` | `E_husk` | $`\lVert U^{\dagger}U - I \rVert_F`$ | $`\max \vert \lVert \psi \rVert^2 - 1\vert`$ | $`P_{\mathrm{husk}}(T)`$ | $`\min P_{\mathrm{husk}}`$ | Tail $`\kappa_{\mathrm{fit}}`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Low-energy bound matter ($`k = (0,0,0)`$) | 6.0 | 0.8 | $`8.83 \times 10^{-15}`$ | $`8.37 \times 10^{-14}`$ | 0.99789 | 0.99584 | 2.5121 (exact 2.5111) |
| UV continuum radiation ($`k = (\pi,\pi,\pi)`$) | 6.0 | 7.4 | $`8.97 \times 10^{-15}`$ | $`6.04 \times 10^{-14}`$ | 0.00048 | 0.00048 | continuum (pre-reflection drainage) |
| Un-gapped IR control ($`k = (0,0,0)`$) | 0.0 | 0.8 | $`8.63 \times 10^{-15}`$ | $`5.48 \times 10^{-14}`$ | 0.00025 | 0.00025 | leaks into $`[0, 2]`$ band |

The bound eigenstate's bulk tail decays strictly monotonically across shells $`D = 0\text{–}8`$ from 0.99894 down to $`5.61 \times 10^{-19}`$, matching $`|\psi(D)|^2 \propto e^{-2 \kappa D}`$ with exact discrete evanescent exponent $`\kappa = arccosh(6.2) = 2.51113`$. Because $`t = 50 < 2 D_{\mathrm{max}} / v_g = 144`$ on the 1D normalized radial chain, the UV row above measures pre-reflection drainage rather than late-time reflection physics.

To test genuine 3D+1D real-space dynamics directly without a 1D Bloch proxy, we evolve an explicit $`4 \times 4 \times 4 \times 11`$ (704-site) complex real-space lattice state vector with periodic 6-port $`\{4,3,4\}`$ lateral hopping on $`D = 0`$ and cusp-weighted radial bulk hopping on $`D = 0\text{–}10`$ using an exact order-20 Taylor unitary propagator ($`g_{\mathrm{coup}} = 0.28`$, $`\Delta t = 0.2`$, 60 steps, $`T = 12.0`$). An asymmetric localized sub-gap 3D wavepacket retains $`P_{\mathrm{husk}} = 0.99534`$ ($`\max |\lVert \psi \rVert^2 - 1| = 3.77 \times 10^{-15}`$) with active 3D lateral link currents ($`\max |J_{\mathrm{lat}}| = 0.01226`$), while a staggered UV wavepacket drains to $`P_{\mathrm{husk}} = 0.02610`$ ($`\max |\lVert \psi \rVert^2 - 1| = 7.11 \times 10^{-15}`$). Checking the local discrete 3D+1D continuity equation $`\partial_t \rho(x,D) + \nabla_3 \cdot J_{\mathrm{husk}}(x,D) + \Delta_D J_{\mathrm{radial}}(x,D) = 0`$ at every single one of the 704 sites yields instantaneous continuity error $`5.36 \times 10^{-17}`$ and 4-point Gauss-Legendre finite-step integrated continuity error $`5.62 \times 10^{-13}`$.

To test post-wall-reflection Poincaré revival suppression honestly beyond $`2 D_{\mathrm{max}} / v_g`$, we evolve genuine unitary phased branching trees up to $`T = 60.0`$ (far past wall reflection) and compare each tree against an equal-depth flat 1D chain ($`b = 1`$) carrying the exact same deterministic bounded quasicrystalline detuning ($`0.35 \cos(2 \pi frac(i \varphi_g))`$) and identical bulk hopping normalization ($`-J_{\mathrm{eff}} / \sqrt{b}`$). Symmetry-breaking branch phases are physically required because a permutation-symmetric unphased tree collapses onto a 1D symmetric Krylov chain, whereas non-uniform branch phases unlock all $`O(b^D)`$ orthogonal bulk states so reflected amplitudes dephase rather than recombining at $`D = 0`$:

| Geometry ($`T = 60.0`$, $`\Delta t = 0.2`$) | Sites | $`t_{\mathrm{refl}} = 2 D / v_g`$ | $`\max \vert \lVert \psi \rVert^2 - 1\vert`$ | Peak Post-Refl $`P_0`$ | Mean Post-Refl $`P_0`$ | Suppression (Peak / Mean) |
| --- | --- | --- | --- | --- | --- | --- |
| Phased branching tree ($`b = 3, D = 5`$) | 364 | 10.0 | $`2.78 \times 10^{-15}`$ | 0.05506 | 0.01504 | $`13.45\times`$ / $`23.71\times`$ |
| Equal-depth flat 1D chain ($`b = 1, D = 5`$) | 6 | 10.0 | $`4.00 \times 10^{-15}`$ | 0.74075 | 0.35670 | baseline |
| Phased $`\{3,4,3,4\}`$ tree ($`b = 18, D = 2`$) | 343 | 4.0 | $`2.44 \times 10^{-15}`$ | 0.24035 | 0.01588 | $`4.15\times`$ / $`32.66\times`$ |
| Equal-depth flat 1D chain ($`b = 1, D = 2`$) | 3 | 4.0 | $`6.00 \times 10^{-15}`$ | 0.99767 | 0.51874 | baseline |

Exact $`2 \times 2`$ transfer-matrix tunneling across finite $`\{3,4,3,4\}`$ radial barriers of depth $`D_b \in \{2, 4, 6, 8, 12\}`$ confirms clean exponential WKB suppression ($`\kappa_{\mathrm{fit}} = 2.51111`$ versus exact 2.51113, relative error $`7.02 \times 10^{-6}`$, scattering flux error $`|R + T - 1| \le 4.44 \times 10^{-16}`$):

| Barrier Depth $`D_b`$ | Transmission $`T_{\mathrm{tun}}(D_b)`$ | $`\ln T_{\mathrm{tun}}(D_b)`$ | Step $`\vert \prod \det T_d - 1\vert`$ | Flux $`\vert R + T - 1\vert`$ |
| --- | --- | --- | --- | --- |
| 2 | $`1.739 \times 10^{-4}`$ | $`-8.6569`$ | $`0.00 \times 10^{+0}`$ | $`0.00 \times 10^{+0}`$ |
| 4 | $`7.556 \times 10^{-9}`$ | $`-18.7009`$ | $`2.22 \times 10^{-16}`$ | $`2.22 \times 10^{-16}`$ |
| 6 | $`3.281 \times 10^{-13}`$ | $`-28.7454`$ | $`2.22 \times 10^{-16}`$ | $`4.44 \times 10^{-16}`$ |
| 8 | $`1.425 \times 10^{-17}`$ | $`-38.7900`$ | $`4.44 \times 10^{-16}`$ | $`2.22 \times 10^{-16}`$ |
| 12 | $`2.686 \times 10^{-26}`$ | $`-58.8790`$ | $`4.44 \times 10^{-16}`$ | $`2.22 \times 10^{-16}`$ |

Clearing the experimental proton-lifetime bound $`\tau_p > 2.4 \times 10^{34}\,\mathrm{yr}`$ ($`7.57 \times 10^{41} s`$) against a nuclear attempt rate ($`10^{23} s^{-1}`$) requires $`\kappa D_b \ge 74.70`$ ($`D_b \ge 30`$ shells at $`\kappa = 2.511`$), and against a Planck attempt rate ($`1.85 \times 10^{43} s^{-1}`$) requires $`\kappa D_b \ge 98.03`$ ($`D_b \ge 40`$ shells, or $`D_b = \infty`$ on an infinite cusp).

## Domain-Wall Chirality Inversion and Genuine $`AdS_5`$ Randall-Sundrum Graviton Localization

On the discrete two-sided radial grid $`z \in \{-24, \text{–}., +24\}`$ ($`97 \times 97`$ zero-diagonal interleaved chiral Dirac operator $`H_{\mathrm{Dirac}} = [[0, Q^T], [Q, 0]]`$, exact anticommutation $`\{H_{\mathrm{Dirac}}, \gamma_5\} = 0`$, zero fermion doublers), inspecting both chiral sectors directly verifies exact Jackiw-Rebbi chirality inversion between a kink (`+2 tanh z`) and a genuine anti-kink ($`-2 tanh z`$), while both constant negative mass ($`-2.0`$) and constant positive mass ($`+2.0`$) bind zero husk-localized modes:

| Fermion Radial Profile ($`D_{\mathrm{max}} = 24`$) | $`\vert E_0\vert`$ | $`\langle\gamma_5\rangle`$ | $`\gamma_5 = +1`$ Husk Norm | $`\gamma_5 = -1`$ Husk Norm | First KK Mass | Husk Bound Mode |
| --- | --- | --- | --- | --- | --- | --- |
| Rubakov-Shaposhnikov kink (`+2 tanh z`) | $`2.95 \times 10^{-15}`$ | $`+1.000000`$ | 0.999998 | 0.000000 | 1.5518 | Bound ($`\gamma_5 = +1`$) |
| Genuine anti-kink ($`-2 tanh z`$) | $`4.02 \times 10^{-11}`$ | $`-1.000000`$ | $`6.37 \times 10^{-25}`$ | 1.000000 | 2.0204 | Bound ($`\gamma_5 = -1`$ inverted) |
| Constant negative mass control ($`-2.0`$) | $`2.23 \times 10^{-15}`$ (wall) | $`+1.000000`$ | $`2.02 \times 10^{-32}`$ | 0.000000 | 2.3513 | None on husk |
| Constant positive mass control ($`+2.0`$, open) | wall mode | $`+1.000000`$ | $`2.86 \times 10^{-34}`$ | 0.000000 | 2.3513 | None on husk |
| Constant positive mass control ($`+2.0`$, periodic) | 2.3504 (exact `2 sinh 1`) | gapped | 0.000000 | 0.000000 | 2.3504 | No zero mode |

For 4+1D warped gravity, we solve the genuine $`AdS_5`$ Randall-Sundrum generalized graviton eigenproblem on $`[0, y_c]`$ with Neumann UV ($`y = 0`$) and IR ($`y = y_c`$) boundary conditions:

$`-d/dy (e^{-4 k y} du_n/dy) = m_n^2 e^{-2 k y} u_n`$ (equivalently $`-e^{4 k y} d/dy (e^{-4 k y} du_n/dy) = m_n^2 e^{2 k y} u_n`$)

with warp curvature $`k = \ln \lambda_R = \ln(3 + 2\sqrt{2}) = 1.76275`$. Discretizing by symmetric finite volumes ($`H_{\mathrm{kin}} u = m^2 M_{\mathrm{warp}} u`$, exact cell-integrated mass weights $`M_j = \int e^{-2 k y} dy`$, midpoint flux conductances $`G_j = e^{-4 k y_{j+1/2}} / dy`$) and transforming via $`v = M_{\mathrm{warp}}^{1/2} u`$ yields the exact symmetric standard eigenproblem $`B^T B v = m^2 v`$, solved directly via Jordan-Wielandt bidiagonal diagonalization.

In the **RS1 finite-throat regime** ($`k y_c \in \{2, 3, 4, 5\}`$, $`N = 160`$), the computed eigenvalues satisfy exact $`m_0 = 0`$, constant $`u_0(y)`$ ($`\mathrm{err} < 5 \times 10^{-13}`$), brane completeness $`|\sum_n (v_0^{(n)})^2 - 1| < 3 \times 10^{-15}`$, and exponential redshift $`m_n / (k e^{-k y_c}) \to j_{1,n}`$ converging directly to the exact Bessel $`J_1`$ zeros ($`j_{1,1} = 3.83171`$, $`j_{1,2} = 7.01559`$):

| RS1 Throat ($`N = 160`$) | $`m_0^2`$ | $`u_0`$ Uniformity Err | $`m_1`$ | $`m_1 / (k e^{-k y_c})`$ ($`J_1`$: 3.83171) | $`m_2 / (k e^{-k y_c})`$ ($`J_1`$: 7.01559) | Completeness Err |
| --- | --- | --- | --- | --- | --- | --- |
| $`k y_c = 2.0`$ | $`1.12 \times 10^{-27}`$ | $`1.41 \times 10^{-13}`$ | 0.96032 | 4.02544 | 7.54848 | $`4.44 \times 10^{-16}`$ |
| $`k y_c = 3.0`$ | $`1.16 \times 10^{-27}`$ | $`1.26 \times 10^{-13}`$ | 0.33874 | 3.85980 | 7.10205 | $`8.88 \times 10^{-16}`$ |
| $`k y_c = 4.0`$ | $`6.14 \times 10^{-28}`$ | $`4.47 \times 10^{-13}`$ | 0.12382 | 3.83515 | 7.02536 | $`2.22 \times 10^{-16}`$ |
| $`k y_c = 5.0`$ | $`2.44 \times 10^{-28}`$ | $`3.79 \times 10^{-13}`$ | 0.04551 | 3.83148 | 7.01265 | $`2.44 \times 10^{-15}`$ |

In the **RS2 large-throat limit** ($`k y_c = 6.0`$, $`N = 200`$, $`m_1 = 0.01674`$), the KK gap closes exponentially and summing the exact Green's function $`V(r) = -G_4 [1/r + \sum_{n \ge 1} (|u_n(0)|^2 / |u_0(0)|^2) e^{-m_n r} / r]`$ across $`k r \in [0.05, 30.0]`$ reproduces both short-distance 5D bulk $`1/r^3`$ gravity ($`d \ln |F| / d \ln r = -3.0052`$ at $`k r = 0.10`$) and long-distance 4D Newton $`1/r^2`$ gravity with the exact continuum RS2 power-law correction $`\delta V(r) = V_{\mathrm{KK}}(r) / V_0(r) \approx c_{\mathrm{RS2}} / (k r)^2`$ ($`c_{\mathrm{RS2}} \to 1/2 = 0.500`$ for the transverse-traceless scalar wave equation), contrasting sharply with the un-warped $`k = 0`$ 5D flat control:

| $`k \cdot r`$ | Potential Slope `d ln \|V\| / d ln r` | Force Slope `d ln \|F\| / d ln r` | RS2 $`\delta V(r)`$ | $`c_{\mathrm{RS2}} = \delta V \cdot (k r)^2`$ (exact 0.500) | Un-warped $`k = 0`$ $`\delta V(r)`$ |
| --- | --- | --- | --- | --- | --- |
| 0.05 | $`-1.9511`$ | $`-2.9016`$ | 6.7064 | 0.0168 | 82.155 |
| 0.10 | $`-1.8524`$ | $`-3.0052`$ | 3.0603 | 0.0306 | 38.305 |
| 0.20 | $`-1.6597`$ | $`-2.8243`$ | 1.4060 | 0.0562 | 18.230 |
| 1.00 | $`-1.2229`$ | $`-2.4019`$ | 0.1955 | 0.1955 | 2.9075 |
| 5.00 | $`-1.0276`$ | $`-2.0703`$ | 0.01602 | 0.4005 | 0.1574 |
| 10.0 | $`-1.0085`$ | $`-2.0236`$ | 0.00455 | 0.4550 | 0.01070 |
| 20.0 | $`-1.0024`$ | $`-2.0068`$ | 0.00120 | 0.4809 | $`5.66 \times 10^{-5}`$ |
| 30.0 | $`-1.0011`$ | $`-2.0032`$ | $`5.40 \times 10^{-4}`$ | 0.4859 | $`3.01 \times 10^{-7}`$ |

At the torsion-balance test scale $`r_{\mathrm{exp}} = 50 \mu m`$ ($`\hbar c = 197.327 meV \cdot \mu m`$):
- **RS2 curvature bound:** Clearing $`50 \mu m`$ directly requires $`k^{-1} < 50 \mu m`$ ($`k > 3.947 meV`$). Evaluating the solved RS2 Green's function directly at $`k^{-1} = 5 \mu m`$ ($`k = 39.465 meV`$, $`k r_{\mathrm{exp}} = 10.0`$) yields $`\delta V(50 \mu m) = 0.00455`$, well inside sub-millimeter torsion-balance limits.
- **RS1 $`N = 19`$ discrete throat:** Combining the PDE-solved dimensionless Bessel zero $`x_1(k y_c = 5) = 3.83148`$ with the explicitly specified UV curvature scale input $`k_{\mathrm{UV}} = M_{Pl,red} = 2.43536 \times 10^{18}\,\mathrm{GeV}`$ and warp factor $`\lambda_R^{-19}`$ ($`k_{\mathrm{UV}} \lambda_R^{-19} = 6.9356\,\mathrm{TeV}`$) gives $`m_{\mathrm{KK},1} = x_1 k_{\mathrm{UV}} \lambda_R^{-19} = 26.5738\,\mathrm{TeV}`$ ($`\gg 3.95 meV`$), yielding $`x_1 r_{\mathrm{exp}} = 6.733 \times 10^{15}`$, $`log10(\delta_{\mathrm{Yuk}}) = -2.924 \times 10^{15}`$, and $`\delta_{\mathrm{Yuk}}(50 \mu m) = 0.0`$ (strictly $`< 10^{-300}`$).
- **Un-warped $`k = 0`$ flat $`1\,\mathrm{mm}`$ control:** Evaluating the solved $`k = 0`$ operator at $`y_c = 1\,\mathrm{mm}`$ gives $`\delta V(50 \mu m) = 11.79`$, violating torsion-balance bounds by orders of magnitude.

## Spatial $`O^+(4,1)`$ Versus Spacetime $`\mathrm{SO}^+(3,1)`$ Separation and Husk Lattice Reconciliation

The spatial isometry group of the 4D hyperbolic honeycomb and the physical spacetime Lorentz group of trapped 3D husk matter act on different spaces with distinct metric signatures:
- Spatial $`O^+(4,1)`$ preserves $`\eta_{4,1} = \mathrm{diag}(+1, +1, +1, +1, -1)`$ ($`tr = 3`$, signature $`(4, 1)`$). The exact $`\{3,4,3,4\}`$ radial warp boost ($`cosh \xi = 3`$, $`sinh \xi = 2\sqrt{2}`$) satisfies $`\lVert B^T \eta_{4,1} B - \eta_{4,1} \rVert_F = 2.51 \times 10^{-15}`$ with positive sheet 3, spatial rotations preserve $`\eta_{4,1}`$ to 0, and explicit $`5 \times 5`$ reflection $`R_5 = \mathrm{diag}(-1, +1, +1, +1, +1)`$ preserves $`\eta_{4,1}`$ with $`\det R_5 = -1`$. Fixing radial $`x_4`$ and sheet $`x_5`$ restricts $`O^+(4,1)`$ strictly to Euclidean $`O(3)`$ on $`(x_1, x_2, x_3)`$.
- Physical 3+1D husk Lorentz $`\mathrm{SO}^+(3,1)`$ preserves $`\eta_{1,3} = \mathrm{diag}(-1, +1, +1, +1)`$ ($`tr = 2`$, signature $`(1, 3)`$) on $`(t, x_1, x_2, x_3)`$. Embedding $`\Lambda_{3,1}(\varphi)`$ directly as the explicit $`5 \times 5`$ block matrix $`\Lambda_5(\varphi) = \mathrm{diag}(\Lambda_{3,1}(\varphi), 1)`$ acting on $`(t, x_1, x_2, x_3, y)`$ with $`\eta_5 = \mathrm{diag}(-1, +1, +1, +1, +1)`$ yields live $`\lVert \Lambda_5^T \eta_5 \Lambda_5 - \eta_5 \rVert_F = 3.14 \times 10^{-16}`$, $`\det \Lambda_5 = +1`$, orthochronous $`\Lambda_{00} = 1.2188 \ge 1`$, light-cone preservation error $`3.33 \times 10^{-16}`$, massive KK mass-shell invariance error $`3.33 \times 10^{-16}`$, and live radial stabilizer error $`\lVert \Lambda_5 e_5 - e_5 \rVert_2 = 0`$. Conflating a spatial $`(x_4, x_5)`$ boost with a 3+1D Minkowski transformation fails $`\eta_{1,3}`$ isometry with Frobenius error 32.98.

**Reconciliation of Part 1 $`\{4,3,4\}`$ vs Part 3 $`D_4`$-Projected Husk Dispersion:** Part 1 models the bare 1-hop horosphere layer inside $`\{3,4,3,4\}`$, whose intra-layer nearest-neighbor graph is the 6-valent simple cubic honeycomb $`\{4,3,4\}`$ ($`O(k^2)`$ dispersion anisotropy) with 18 outward ports entering the bulk. Part 3 contrasts that bare 6-port $`\{4,3,4\}`$ cubic symbol directly against the effective 18-neighbor $`D_4`$-projected tangent symbol (12 face-diagonal FCC neighbors of weight $`1/6`$ plus 6 axial neighbors of weight $`1/3`$ arising from projecting the 24 $`D_4`$ roots $`(\pm1, \pm1, 0, 0)`$ onto $`\mathbb{R}^3`$, where 12 oblique roots $`(\pm1, 0, 0, \pm1)`$ represent effective 2-step bulk-mediated virtual excursions). Combining those 6 axial and 12 FCC neighbors cancels quartic anisotropy identically ($`K_{D4}(k) = |k|^2 - |k|^4 / 12 + O(k^6)`$), suppressing directional speed-of-light anisotropy to $`O(k^4)`$ (measured exponent 4.001) versus $`O(k^2)`$ (2.001) on the bare 6-port $`\{4,3,4\}`$ lattice, while the first massive RS1 KK branch ($`m_1 = 0.9603`$ at $`k y_c = 2`$) obeys the exact relativistic 3+1D mass shell ($`\mathrm{err} = 1.11 \times 10^{-16}`$) with strictly subluminal group velocity. Deriving the exact `1:2` axial-to-FCC weight dynamically from $`U_0`$ remains Tier C.

| $`\vert k\vert`$ | $`\omega_0([1,0,0])`$ | $`D_4`$ Rel Anisotropy | Cubic $`\{4,3,4\}`$ Rel Anisotropy | Suppression Ratio | $`\omega_1([1,0,0])`$ | $`v_g([1,0,0])`$ |
| --- | --- | --- | --- | --- | --- | --- |
| 0.05 | 0.049995 | $`1.93 \times 10^{-9}`$ | $`6.94 \times 10^{-5}`$ | $`35999\times`$ | 0.9616 | 0.05197 |
| 0.10 | 0.099958 | $`3.09 \times 10^{-8}`$ | $`2.78 \times 10^{-4}`$ | $`8999\times`$ | 0.9655 | 0.10340 |
| 0.20 | 0.199667 | $`4.95 \times 10^{-7}`$ | $`1.11 \times 10^{-3}`$ | $`2249\times`$ | 0.9809 | 0.20255 |
| 0.40 | 0.397339 | $`7.95 \times 10^{-6}`$ | $`4.46 \times 10^{-3}`$ | $`562\times`$ | 1.0393 | 0.37470 |

## Constructive Lean 4 Theorems and Verification Summary

All five public Grade-A headline theorems compile cleanly in `code/proof/Vibe/HuskConfinementAnd4p1DLocalization.lean` (`module` line 1, 0 warnings, 0 forbidden tokens, kernel axioms strictly `[propext, Classical.choice, Quot.sound]`):

1. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_evanescent_bulk_reflection_and_band_trichotomy`
2. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_horosphere_port_split_and_selective_confinement`
3. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_warped_zero_mode_and_jackiw_rebbi_normalizability`
4. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_yukawa_kk_tower_ir_newton_convergence`
5. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_o41_spatial_vs_so31_husk_lorentz_separation`

Running `test/verify/husk-confinement-and-4p1d-localization.ts` in both full mode and `--allow-smoke` executes all 7 fail-closed gates (482 checks in full mode, 476 in smoke mode): $`24 = 6 + 18`$ selective confinement with genuine $`4 \times 4 \times 4 \times 11`$ real-space continuity and post-wall-reflection branching-tree revival suppression, domain-wall kink/anti-kink chirality inversion and genuine $`AdS_5`$ RS1/RS2 gravitons, $`1/r^3`$ to $`1/r^2`$ static gravity crossover ($`c_{\mathrm{RS2}} \to 1/2`$) and honest $`50 \mu m`$ torsion-balance audit, live $`5 \times 5`$ $`O^+(4,1)`$ vs $`\mathrm{SO}^+(3,1)`$ separation and $`D_4`$ vs $`\{4,3,4\}`$ dispersion, zero-dependency Rust ($`1421.75\,\mathrm{ms}`$ full, $`552.39\,\mathrm{ms}`$ smoke, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, 3/3 unit tests in both debug and release) $`< 10^{-9}`$ cross-parity, Lean `4.35.0` static hygiene and open-source leak scan, and 10/10 live perturbed-computation negative-control mutants killed via `runMutantSuite`.
