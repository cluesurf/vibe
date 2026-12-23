# Curved Two-Time Conformal Dilaton and First-Order Cartan-Palatini Gravity on D_4

## Executive Summary

Three coupled geometric problems govern the low-energy consistency of a discrete $`D_4`$ / $`L_{5, 2}`$ gravitational theory at a finite fundamental scale $`a_0 > 0`$. First, how does the parent lattice $`L_{5, 2} = D_4 (+) U (+) <-2>`$ single out the physical $`(3, 1)`$ Lorentzian signature from all accessible sublattice signatures. Second, whether curved interacting $`\mathrm{Sp}(2, R)`$ two-time gravity realized on its physical shadow as Weyl-invariant conformal dilaton gravity eliminates the conformal ghost and Euclidean unboundedness on curved periodic 4D $`D_4`$ triangulations without introducing Stelle $`C^2`$ spin-2 ghosts. Third, whether passing from second-order metric Regge calculus to first-order discrete Cartan-Palatini and Holst variables $`(e_e^a, U_e)`$ preserves exact finite-$`a_0`$ local Lorentz gauge invariance, nonlinear non-Abelian Bianchi identities, and discrete translational diffeomorphism symmetry on strongly curved backgrounds.

This study evaluates all three questions quantitatively in a deterministic, zero-PRNG TypeScript laboratory (`code/physics/curved-2t-conformal-dilaton-and-cartan-bianchi-d4-lab.ts`, runner `test/experiment/curved-2t-conformal-dilaton-and-cartan-bianchi-d4-lab.ts`, runtime $`1.98 s`$, 0 assertion failures). Every sublattice embedding and `sp(2, R)` bracket identity is verified in exact `BigInt` arithmetic, every discrete Hessian and torsion derivative is cross-checked against finite differences, and every curvature residual is measured across multi-resolution lattices.

The empirical verdict is sharp and non-evasive:

1. **A four-test structural sieve uniquely selects $`(3, 1)`$ among all eight signatures accessible inside $`L_{5, 2}`$.** Every accessible signature $`(5, 2)`$, $`(5, 1)`$, $`(4, 2)`$, $`(4, 1)`$, $`(3, 2)`$, $`(4, 0)`$, $`(3, 1)`$, and $`(2, 2)`$ embeds primitively as an even sublattice of $`L_{5, 2}`$ with exact `sp(2, R)` Poisson closure ($`0.0 \times 10^{+0}`$). Only $`q = 2`$ parents admit non-collinear null 2-planes (`||L|| > 0`, constraint and induced-metric errors $`\le 2.22 \times 10^{-16}`$), mapping `(5, 2) -> (4, 1)` (whose horosphere boundary is $`(3, 1)`$) and `(4, 2) -> (3, 1)` directly, while every $`q \le 1`$ signature is obstructed by Cauchy-Schwarz collinearity (`||L|| = 0`). Over $`T = 20`$ discrete steps, $`(4, 0)`$ elliptic waves blow up by $`4.065 \times 10^{+13}`$ (100% unstable modes) and $`(2, 2)`$ ultrahyperbolic waves blow up by $`2.288 \times 10^{+8}`$ (17.0% unstable modes, indefinite Cauchy energy $`-4.000`$), whereas single-time Lorentzian signatures $`(3, 1)`$, $`(4, 1)`$, and $`(5, 1)`$ exhibit exact unitary propagation ($`\max |lambda| = 1.000000`$, $`|lambda|^20 = 1.000`$, 0% unstable). Combining sharp Huygens wavefront propagation ($`wake/front = 1.384 \times 10^{-5}`$ and exact Green's function wake $`0.000 \times 10^{+0}`$ in `3+1D`, versus persistent tails $`1.462 \times 10^{-1}`$ in `2+1D` and $`4.776 \times 10^{-2}`$ in `4+1D`) with Ehrenfest bound-orbit stability ($`V_{\mathrm{eff}}''(1) = +1`$, bounded drift 0.0526) and propagating spin-2 Weyl gravitons (2 polarizations) uniquely isolates $`(3, 1)`$.
2. **Discrete Weyl-invariant conformal dilaton gravity on curved $`D_4`$ cleanly decouples the wrong-sign compensator `phi` with zero Stelle spin-2 ghosts, while honestly retaining the Euclidean Gibbons-Hawking-Perry (GHP) sign in the gauge-invariant Einstein-frame sector.** On periodic curved $`N = 2, 3, 4, 5`$ $`D_4`$ triangulations of $`T^4`$ (conformal Metric A and regularized isotropic Schwarzschild Metric C), global constant Weyl scaling is exact to $`\le 7.33 \times 10^{-15}`$, local additive Weyl residuals decay toward $`O(a^2)`$ ($`N = 3\text{–}5`$ asymptotic slopes 1.822 on Metric A and 1.940 on Metric C for the dilaton action, 1.744 and 1.856 for the physical matter scalar), and the composite-length formulation $`S_{\mathrm{exact}}(l, phi) = -S_{\mathrm{Regge}}(sqrt(phi_i phi_j / 6) l)`$ is exactly locally Weyl invariant at finite $`a_0`$ ($`\le 2.84 \times 10^{-14}`$). The full `64 x 64` joint $`(\log Omega_v, \log phi_v)`$ Hessian at $`N = 2`$ (cross-checked against direct finite differences to $`\le 2.73 \times 10^{-7}`$) shows exact 32-mode Weyl zero decoupling in the composite action ($`\max |ev| = 0.00 \times 10^{+0}`$), a smooth Weyl gauge second derivative decaying toward 0 relative to the invariant sector (`5.517e-2 -> 8.728e-3` across $`N = 2\text{–}5`$), 31/31 strictly positive kinetic eigenvalues for the orthogonal physical matter scalar $`s`$, and a strictly positive spin-2 transverse-traceless graviton eigenvalue ($`+37.4903`$ at $`N = 4`$ against continuum $`+4 pi^2 = 39.4784`$, confirming zero Stelle $`C^2`$ ghosts). However, all 31/31 non-constant modes of the gauge-invariant Einstein-frame conformal factor $`(alpha + beta) = \ln(Omega phi / sqrt(6))`$ remain strictly negative in Euclidean signature.
3. **First-order discrete Cartan-Palatini and Holst gravity $`(e_e^a, U_e)`$ on $`D_4`$ maintains exact finite-$`a_0`$ local Lorentz gauge invariance and nonlinear non-Abelian Bianchi closure, while retaining an $`O(F^2 xi)`$ / $`O(F xi)`$ curved translational residual on flat simplices.** Using exact 5-vertex-symmetrized bivector area-holonomy cup products and collision-free simplex-edge incidence tables, local Lorentz gauge invariance holds to $`\le 6.66 \times 10^{-15}`$ for both $`\mathrm{SO}(4)`$ and $`\mathrm{SO}^+(3, 1)`$, and the non-Abelian Bianchi product $`Prod_{f in dB_3} U_f = I_4`$ holds to $`\le 7.57 \times 10^{-15}`$ for $`\mathrm{SO}(4)`$ (across all 1,920 $`N = 2`$ and 9,720 $`N = 3`$ curved $`T^4`$ tetrahedra, $`S^4`$ stars, and dual 24-cell octahedra) and $`\le 1.42 \times 10^{-14}`$ for strongly boosted non-compact $`\mathrm{SO}^+(3, 1)`$ (`max ||[U_f, U_{f'}]||_F = 5.456`). The analytical first-order torsion equation $`delta S_{\mathrm{Pal}} / delta U_e = 0`$ matches 4th-order Richardson finite differences to $`3.981 \times 10^{-13}`$ on strongly curved $`S^4(K = 0.25)`$ and vanishes to $`7.860 \times 10^{-17}`$ on flat $`T^4`$ in arbitrary $`O(1)`$ gauge. Discrete translational shifts $`delta e = D_U xi`$ are exact at $`F = 0`$ ($`7.052 \times 10^{-18}`$) and under arbitrary linearized closed curvature $`delta F = d(delta omega)`$ ($`6.939 \times 10^{-17}`$ on the star, $`1.969 \times 10^{-15}`$ on $`T^4`$), yet break with quadratic curvature scaling on genuinely curved backgrounds ($`p_K = 2.0307`$ on off-center $`S^4(K)`$ stars and $`p_{\mathrm{shear}} = 1.9858`$ on simple-graph $`N = 3`$ Weyl-curved $`T^4`$, versus $`3.327 \times 10^{-2}`$ under generic $`O(1)`$ $`\mathrm{SO}(4)`$ curvature). Exact curved vertex-relocation invariance on constant-curvature $`S^4`$ still requires Bahr-Dittrich curved simplices ($`\le 8.88 \times 10^{-14}`$ deficit at $`K = 0.05\text{–}0.50`$, compared to `0.0144..0.1364` for flat simplices).

---

## Test 1: Dynamical $`(3, 1)`$ Signature Selection Inside $`L_{5, 2}`$

### 1A. Primitive Sublattices of $`L_{5, 2}`$ and Exact $`\mathrm{Sp}(2, R)`$ Gauge Reduction

We embed all eight signatures `(p, q)` accessible inside $`L_{5, 2} = D_4 (+) U (+) <-2>`$ using explicit integer bases over `BigInt`, verifying even parity (`v . v in 2 Z`), primitive embedding (unit GCD of maximal minors via exact Smith/Hermite divisibility), and exact `sp(2, R)` symplectic Poisson closure ($`\{Q_1, Q_2\} = Q_3`$, $`\{Q_3, Q_1\} = -2 Q_1`$, $`\{Q_3, Q_2\} = 2 Q_2`$) for phase-space generators $`Q_1 = (1/2) X . X`$, $`Q_2 = (1/2) P . P`$, $`Q_3 = X . P`$.

A nontrivial $`\mathrm{Sp}(2, R)`$ physical shadow requires two non-collinear mutually orthogonal null vectors `(X, P)` with $`X . X = P . P = X . P = 0`$ and nonzero angular momentum bivector $`L_{AB} = X_A P_B - X_B P_A`$. In any signature with $`q \le 1`$, Cauchy-Schwarz on the spatial block forces any two orthogonal null vectors to be proportional (`||L|| = 0`), collapsing the shadow to a trivial 0-dimensional or Euclidean quotient. Only $`q = 2`$ parents admit non-collinear null 2-planes and implement the exact `(p, q) -> (p - 1, q - 1)` gauge elimination.

| Signature `(p, q)` | Rank | Gram Det | Primitive & Even | `sp(2, R)` Err | Null 2-Plane `\|\|L\|\|` | $`\mathrm{Sp}(2, R)`$ Shadow | Constraint Err |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`(5, 2)`$ $`L_{5, 2}`$ | 7 | 8 | Yes | $`0.0 \times 10^{+0}`$ | 4.210 | $`(4, 1)`$ ($`AdS_5`$, horosphere $`(3, 1)`$) | $`0.00 \times 10^{+0}`$ |
| $`(5, 1)`$ $`L_{5, 1}`$ | 6 | $`-4`$ | Yes | $`0.0 \times 10^{+0}`$ | 0.000 (obstructed) | $`(4, 0)`$ (no lightcone) | $`0.00 \times 10^{+0}`$ |
| $`(4, 2)`$ $`L_{4, 2}`$ | 6 | 4 | Yes | $`0.0 \times 10^{+0}`$ | 2.969 | $`(3, 1)`$ (direct Minkowski shadow) | $`2.22 \times 10^{-16}`$ |
| $`(4, 1)`$ $`L_{4, 1}`$ | 5 | $`-4`$ | Yes | $`0.0 \times 10^{+0}`$ | 0.000 (obstructed) | $`(3, 0)`$ | $`0.00 \times 10^{+0}`$ |
| $`(3, 2)`$ $`L_{3, 2}`$ | 5 | 8 | Yes | $`0.0 \times 10^{+0}`$ | 1.654 | $`(2, 1)`$ | $`1.11 \times 10^{-16}`$ |
| $`(4, 0)`$ $`D_4`$ | 4 | 4 | Yes | $`0.0 \times 10^{+0}`$ | 0.000 (obstructed) | none | $`n/a`$ |
| $`(3, 1)`$ $`D_{3, 1}`$ | 4 | $`-4`$ | Yes | $`0.0 \times 10^{+0}`$ | 0.000 (obstructed) | $`(2, 0)`$ | $`0.00 \times 10^{+0}`$ |
| $`(2, 2)`$ $`D_{1, 1} (+) U`$ | 4 | 4 | Yes | $`0.0 \times 10^{+0}`$ | 0.778 | $`(1, 1)`$ | $`0.00 \times 10^{+0}`$ |

### 1B. Quantitative Hadamard Cauchy Initial-Value Stability

For each signature `(p, q)`, we evolve a discrete second-order wave operator over a distinguished evolution coordinate using a CFL-safe leapfrog stencil across the full discrete Brillouin zone and measure the spectral amplification $`\max |lambda(k)|`$ over $`T = 20`$ steps together with the minimum discrete Cauchy energy eigenvalue.

| Signature `(p, q)` | Tested Modes | Unstable Modes | $`\max \vert lambda(k)\vert`$ | Growth $`\vert lambda\vert ^{20}`$ | Min Cauchy Energy | Unitary |
| --- | --- | --- | --- | --- | --- | --- |
| $`(5, 2)`$ | 4,096 | 13 (0.3%) | 2.000000 | $`1.049 \times 10^{+6}`$ | $`-4.000`$ | No |
| $`(5, 1)`$ | 1,024 | 0 (0.0%) | 1.000000 | $`1.000 \times 10^{+0}`$ | 0.000 | Yes |
| $`(4, 2)`$ | 1,024 | 11 (1.1%) | 2.130662 | $`3.718 \times 10^{+6}`$ | $`-4.000`$ | No |
| $`(4, 1)`$ | 256 | 0 (0.0%) | 1.000000 | $`1.000 \times 10^{+0}`$ | 0.000 | Yes |
| $`(3, 2)`$ | 256 | 9 (3.5%) | 2.318729 | $`2.018 \times 10^{+7}`$ | $`-4.000`$ | No |
| $`(4, 0)`$ elliptic | 512 | 511 (100.0%) | 4.791288 | $`4.065 \times 10^{+13}`$ | 0.000 | No |
| $`(3, 1)`$ Lorentzian | 512 | 0 (0.0%) | 1.000000 | $`1.000 \times 10^{+0}`$ | 0.000 | Yes |
| $`(2, 2)`$ ultrahyperbolic | 512 | 87 (17.0%) | 2.618034 | $`2.288 \times 10^{+8}`$ | $`-4.000`$ | No |

On the physical $`D_3`$ FCC spatial slice of $`D_4`$, the contrast is equally severe: $`(4, 0)`$ elliptic evolution yields $`\max |lambda| = 3.732051`$ ($`growth^20 = 2.748 \times 10^{+11}`$), while $`(3, 1)`$ Lorentzian evolution remains strictly unitary ($`\max |lambda| = 1.000000000000`$, $`growth^20 = 1.000000000000`$). Only $`q = 1`$ Lorentzian signatures satisfy Hadamard well-posedness and positive-semidefinite Cauchy energy.

### 1C. Huygens Sharp Wavefront Propagation

We evolve a smooth compactly supported radial initial pulse ($`R_0 = 0.25`$) to $`t = 1.0`$ in `2+1D`, `3+1D`, and `4+1D` using a 4th-order Runge-Kutta radial PDE solver and cross-check the wake inside the lightcone ($`r < 0.35`$) directly against the exact retarded Green's function (Poisson integral in `2+1D`, Kirchhoff spherical shell in `3+1D`, Hadamard fractional integral in `4+1D`).

| Spacetime $`(d_s, 1)`$ | Front Peak | Max Wake Amplitude | `Wake / Front` | Wake Energy Fraction | Numerical Origin | Exact Green Wake | Sharp Wavefront |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`(2, 1)`$ | 0.10619 | $`1.552 \times 10^{-2}`$ | $`1.462 \times 10^{-1}`$ | $`7.669 \times 10^{-4}`$ | `-6.350e-3` | `-6.350e-3` | No |
| $`(3, 1)`$ | 0.02842 | $`3.934 \times 10^{-7}`$ | $`1.384 \times 10^{-5}`$ | $`7.384 \times 10^{-10}`$ | $`3.934 \times 10^{-7}`$ | $`0.000 \times 10^{+0}`$ | Yes |
| $`(4, 1)`$ | 0.00987 | $`4.712 \times 10^{-4}`$ | $`4.776 \times 10^{-2}`$ | $`4.456 \times 10^{-5}`$ | $`1.105 \times 10^{-4}`$ | $`1.022 \times 10^{-4}`$ | No |

Only `3+1D` exhibits a clean Huygens shadow with zero retarded tail inside the lightcone ($`wake/front = 1.384 \times 10^{-5}`$, pure numerical discretization residual against exact 0), whereas `2+1D` and `4+1D` leave persistent wakes matching the exact Poisson and Hadamard integrals.

### 1D. Ehrenfest Orbit Stability, Spin-2 Weyl Polarizations, and Joint Sieve

Integrating a perturbed central-force circular orbit ($`r(0) = 1.0`$, radial velocity kick $`v_r(0) = 0.05`$) over 2,000 symplectic Velocity-Verlet steps in the harmonic Newton-Gauss potential $`V(r) \sim -r^{-(d_s - 2)}`$ (`+ln r` in `2+1D`, `+r` in `1+1D`) and counting propagating massless spin-2 Weyl polarizations $`d_s (d_s - 1) / 2 - 1`$:

| Spacetime $`(d_s, 1)`$ | Analytic $`V_{\mathrm{eff}}''(1)`$ | Max Radial Drift | Bounded Orbit | Spin-2 Polarizations | Passes Joint Test |
| --- | --- | --- | --- | --- | --- |
| $`(1, 1)`$ | 0.0 | 10.0000 (escapes) | No | 0 | No |
| $`(2, 1)`$ | $`+2.0`$ | 0.0364 | Yes | 0 (no Weyl tensor) | No |
| $`(3, 1)`$ | $`+1.0`$ | 0.0526 | Yes | 2 | **Yes** |
| $`(4, 1)`$ | 0.0 | 1.0000 (unbounded) | No | 5 | No |
| $`(5, 1)`$ | $`-1.0`$ | 10.0000 (escapes) | No | 9 | No |

Intersecting all four operational tests ($`\mathrm{Sp}(2, R)`$ shadow accessibility from $`L_{5, 2}`$, Hadamard Cauchy unitarity, Huygens sharp wavefront propagation, and Ehrenfest bound orbits plus propagating spin-2 gravitons) uniquely selects $`(3, 1)`$.

---

## Test 2: Curved Interacting Two-Time Conformal Dilaton Gravity on $`D_4`$

### 2A and 2B. Discrete Weyl-Invariant Conformal Dilaton Action and Multi-Resolution Convergence

In Bars' curved interacting $`\mathrm{Sp}(2, R)`$ two-time gravity, the $`(3, 1)`$ physical shadow is Weyl-invariant conformal dilaton gravity, whose Euclidean continuation reads:

$`S_E[g, phi, s] = int d^4x sqrt(g) [ -(1/12) (phi^2 - s^2) R - (1/2) (d phi)^2 + (1/2) (d s)^2 + V(phi, s) ]`$

Under a local Weyl transformation `g_{mu nu} -> Omega^2 g_{mu nu}`, `phi -> Omega^{-1} phi`, `s -> Omega^{-1} s`, the wrong-sign compensator `phi` tracks the metric conformal factor so that fixing $`phi = sqrt(6) M_{\mathrm{Pl}}`$ recovers standard Einstein-Hilbert gravity plus a healthy conformally coupled matter scalar $`s`$ with zero higher-derivative Stelle $`C^2`$ terms.

On periodic 4D $`D_4`$ 16-cell triangulations of $`T^4`$ at resolutions $`N = 2, 3, 4, 5`$ (Euler characteristic $`chi = 0`$, 0 non-manifold tetrahedra), we implement both:
- The additive discrete conformal Regge-dilaton action `S_add(l, phi) = -(1/6) sum_t phi_bar_t^2 A_t eps_t - (1/2) sum_e w_e(l) (phi_i - phi_j)^2`, where `phi_bar_t^2 = (phi_0^2 + phi_1^2 + phi_2^2) / 3` and $`w_e(l)`$ is the exact P1 finite-element cotangent/inverse-Gram kinetic weight accumulated from all incident 4-simplices ($`w_{ij} = -V_4 G^{-1}_{ij}`$ in barycentric coordinates).
- The exact finite-$`a_0`$ composite-length Weyl-invariant formulation $`S_{\mathrm{comp}}(l, phi) = -S_{\mathrm{Regge}}(sqrt(phi_i phi_j / 6) l)`$, where edge lengths depend solely on the Weyl-invariant combination $`l_{\mathrm{tilde},e} = sqrt((phi_i phi_j / 6)) l_e`$.

Global constant Weyl scaling ($`Omega = 1.37`$) at $`N = 2`$ is exact to $`5.329 \times 10^{-15}`$ on conformal Metric A ($`eps = 0.08`$) and $`7.327 \times 10^{-15}`$ on regularized isotropic Schwarzschild Metric C ($`m = 0.09`$, $`r_0 = 0.36`$). Under nontrivial spatially varying local Weyl transformations $`Omega(x) = \exp(0.12 \cos(2 pi x_1) + 0.09 \sin(2 pi x_2))`$:

| Metric & Resolution $`N`$ ($`a = 1/N`$) | `S_additive` | $`\vert Delta S_{\mathrm{add},\mathrm{Weyl}}\vert`$ | $`\vert Delta S_{\mathrm{comp},\mathrm{Weyl}}\vert`$ | $`\vert Delta S_{\mathrm{matter},\mathrm{Weyl}}\vert`$ | $`\vert S_{\mathrm{add}} - S_{\mathrm{comp}}\vert`$ |
| --- | --- | --- | --- | --- | --- |
| Metric A $`N = 2`$ (0.5000) | $`-2.746036`$ | $`3.668 \times 10^{-1}`$ | $`1.91 \times 10^{-14}`$ | $`5.421 \times 10^{-2}`$ | $`1.316 \times 10^{-1}`$ |
| Metric A $`N = 3`$ (0.3333) | $`-3.425640`$ | $`1.413 \times 10^{-1}`$ | $`8.88 \times 10^{-15}`$ | $`2.710 \times 10^{-2}`$ | $`1.007 \times 10^{-1}`$ |
| Metric A $`N = 4`$ (0.2500) | $`-3.666004`$ | $`8.240 \times 10^{-2}`$ | $`2.84 \times 10^{-14}`$ | $`1.641 \times 10^{-2}`$ | $`6.707 \times 10^{-2}`$ |
| Metric A $`N = 5`$ (0.2000) | $`-3.777571`$ | $`5.577 \times 10^{-2}`$ | $`1.91 \times 10^{-14}`$ | $`1.112 \times 10^{-2}`$ | $`4.471 \times 10^{-2}`$ |
| Metric C $`N = 2`$ (0.5000) | $`-0.977663`$ | $`3.829 \times 10^{-1}`$ | $`4.44 \times 10^{-16}`$ | $`5.906 \times 10^{-2}`$ | $`2.189 \times 10^{-1}`$ |
| Metric C $`N = 3`$ (0.3333) | $`-1.117851`$ | $`2.252 \times 10^{-1}`$ | $`7.77 \times 10^{-15}`$ | $`3.427 \times 10^{-2}`$ | $`7.677 \times 10^{-2}`$ |
| Metric C $`N = 4`$ (0.2500) | $`-1.202966`$ | $`1.237 \times 10^{-1}`$ | $`8.44 \times 10^{-15}`$ | $`1.954 \times 10^{-2}`$ | $`4.559 \times 10^{-2}`$ |
| Metric C $`N = 5`$ (0.2000) | $`-1.244761`$ | $`8.393 \times 10^{-2}`$ | $`9.99 \times 10^{-15}`$ | $`1.331 \times 10^{-2}`$ | $`2.966 \times 10^{-2}`$ |

Log-log convergence slopes against $`a = 1/N`$ confirm clean approach to $`O(a^2)`$:
- **Metric A**: additive Weyl slope 2.058 ($`N = 2\text{–}5`$) and 1.822 ($`N = 3\text{–}5`$), matter scalar Weyl slope 1.729 ($`N = 2\text{–}5`$) and 1.744 ($`N = 3\text{–}5`$).
- **Metric C**: additive Weyl slope 1.679 ($`N = 2\text{–}5`$) and 1.940 ($`N = 3\text{–}5`$), matter scalar Weyl slope 1.642 ($`N = 2\text{–}5`$) and 1.856 ($`N = 3\text{–}5`$).
- **Composite-length formulation**: exact local Weyl invariance $`\le 2.84 \times 10^{-14}`$ at every finite $`N`$ with $`|S_{\mathrm{add}} - S_{\mathrm{comp}}|`$ also converging steadily to 0 as `a -> 0`.

Evaluating the smooth continuum-$`L^2`$ Weyl gauge mode $`alpha = +q \cos(2 pi x_2)`$, $`beta = -q \cos(2 pi x_2)`$ against the gauge-invariant Einstein-frame mode $`alpha = +q \cos(2 pi x_2)`$, $`beta = +q \cos(2 pi x_2)`$ on Metric A shows rapid gauge-mode suppression as the continuum value `d^2 S_inv / dq^2 -> -48 pi^2 = -473.7410` is approached:

| Resolution $`N`$ | $`\vert d^2 S_{\mathrm{gauge}} / dq^2\vert`$ | $`d^2 S_{\mathrm{invariant}} / dq^2`$ | Ratio $`\vert Gauge / Invariant\vert`$ |
| --- | --- | --- | --- |
| 2 | 19.27 | $`-349.2343`$ | $`5.517 \times 10^{-2}`$ |
| 3 | 8.037 | $`-426.6727`$ | $`1.884 \times 10^{-2}`$ |
| 4 | 6.106 | $`-458.5356`$ | $`1.332 \times 10^{-2}`$ |
| 5 | 4.134 | $`-473.6748`$ | $`8.728 \times 10^{-3}`$ |

### 2C. Full `64 x 64` Joint $`(\log Omega_v, \log phi_v)`$ Hessian, Matter Scalar $`s`$, and Spin-2 Check

At $`N = 2`$ ($`V = 32`$ vertices, $`2V = 64`$ joint conformal and dilaton coordinates), we construct the complete `64 x 64` Hessians of both `S_comp` and `S_add` around $`Omega_v = 1`$, $`phi_v = sqrt(6)`$ (cross-checked against direct 2D finite differences to $`2.728 \times 10^{-7}`$ on Metric A and $`2.585 \times 10^{-7}`$ on Metric C), along with the `32 x 32` orthogonal physical matter scalar Hessian $`H_s`$ and the $`N = 4`$ spin-2 transverse-traceless graviton eigenvalue.

| Diagnostic Quantity | Metric A ($`eps = 0.08`$) | Metric C ($`m = 0.09, r_0 = 0.36`$) |
| --- | --- | --- |
| Direct FD Hessian cross-check max error | $`2.728 \times 10^{-7}`$ | $`2.585 \times 10^{-7}`$ |
| Bare Einstein frame ($`beta = 0`$) negative conformal modes | 31/31 in $`[-10.464, -4.993]`$ | 31/31 in $`[-10.679, -5.050]`$ |
| Composite `64 x 64` exact Weyl zero modes | 32 ($`\max \vert ev\vert = 0.00 \times 10^{+0}`$) | 32 ($`\max \vert ev\vert = 0.00 \times 10^{+0}`$) |
| Composite `64 x 64` invariant `(alpha + beta)` GHP modes | 31/31 negative in $`[-20.927, -9.985]`$ | 31/31 negative in $`[-21.358, -10.100]`$ |
| Additive `64 x 64` invariant `(alpha + beta)` GHP modes | 31/31 negative | 31/31 negative |
| Additive `64 x 64` full spectrum `(neg, zero, pos)` at coarse $`N = 2`$ | $`(51, 1, 12)`$ | $`(51, 1, 12)`$ |
| Orthogonal physical matter scalar $`s`$ (non-constant modes) | 31/31 positive in $`[0.9295, 3.0388]`$ | 31/31 positive in $`[0.9390, 3.7062]`$ |

At $`N = 4`$ ($`phi = sqrt(6)`$), a transverse-traceless spin-2 shear wave $`h_{00} = -h_{11} = q \cos(2 pi x_2)`$ produces a strictly positive graviton eigenvalue $`+37.4903`$, matching the continuum Einstein-Hilbert prediction $`+4 pi^2 = 39.4784`$ and proving the complete absence of Stelle $`C^2`$ spin-2 ghosts. At the same time, the `64 x 64` Hessian establishes an unambiguous structural distinction: local Weyl invariance removes the 32 compensator directions `(alpha - beta)` as pure gauge redundancy, while leaving all 31/31 non-constant modes of the gauge-invariant Einstein-frame conformal factor `(alpha + beta)` strictly negative in Euclidean signature.

---

## Test 3: First-Order Discrete Cartan-Palatini and Holst Gravity on $`D_4`$

### 3A and 3B. Exact Finite-$`a_0`$ Local Lorentz Gauge Invariance and Non-Abelian Bianchi Closure

To test whether first-order frame-connection variables $`(e_e^a, U_e)`$ alter the finite-$`a_0`$ curved gauge structure observed in second-order metric Regge calculus, we construct the 5-vertex-symmetrized discrete Cartan-Palatini and Holst action over oriented 4-simplices:

$`S_{\mathrm{Pal}}/Holst(e, U) = -(1 / 120) sum_{sigma} sum_{30 cup terms} \mathrm{sgn} * \mathrm{Tr}( [*(e_1 \wedge e_2) + (1 / gamma) (e_1 \wedge e_2)] * (U_t - U_t^{-1}) / 2 )`$

Each simplex stores exact oriented edge identifiers directly from unwrapped $`D_4`$ lattice coordinates, eliminating periodic antipodal multi-edge collisions at $`N = 2`$. Local Lorentz gauge transformations `U_{uv} -> g_u U_{uv} g_v^{-1}`, `e_{uv} -> g_u e_{uv}` and closed 2-sphere whiskered Bianchi products $`Prod_{f in dB_3} U_f = I_4`$ are audited across flat $`T^4`$, curved $`S^4(K)`$ 16-cell stars, Weyl-curved $`N = 2`$ (1,920 tetrahedra) and $`N = 3`$ (9,720 tetrahedra) $`T^4`$ complexes, dual 24-cell octahedra, and generic strong $`O(1)`$ non-commuting connections in both $`\mathrm{SO}(4)`$ and $`\mathrm{SO}^+(3, 1)`$:

| Configuration | Gauge Group | Local Lorentz Gauge Err | Non-Abelian Bianchi Err | Curvature Scale |
| --- | --- | --- | --- | --- |
| Flat $`T^4`$ in $`O(1)`$ nontrivial gauge (1,920 tets) | $`\mathrm{SO}(4)`$ | $`\le 9.71 \times 10^{-17}`$ | $`\le 7.57 \times 10^{-15}`$ | $`F = 0`$ (`\|\|T_e\|\|_F = 7.860e-17`) |
| Strong $`O(1)`$ generic curved $`N = 2`$ $`T^4`$ (1,920 tets) | $`\mathrm{SO}(4)`$ | $`9.714 \times 10^{-17}`$ | $`7.570 \times 10^{-15}`$ | $`O(1)`$ non-commuting |
| Strong $`O(1)`$ Lorentzian 16-cell star (Holst $`gamma = 1.2`$) | $`\mathrm{SO}^+(3, 1)`$ | $`3.469 \times 10^{-18}`$ | $`1.254 \times 10^{-14}`$ | `max \|\|[U_f, U_{f'}]\|\|_F = 5.456` |
| Dual 24-cell octahedron (8 faces, 12 edges) | $`\mathrm{SO}(4)`$ / $`\mathrm{SO}^+(3, 1)`$ | exact | $`7.746 \times 10^{-15}`$ / $`1.420 \times 10^{-14}`$ | $`O(1)`$ non-commuting |
| Curved $`S^4(K = 0.05\text{–}0.50)`$ $`D_4`$ 16-cell star | $`\mathrm{SO}(4)`$ | $`\le 5.55 \times 10^{-17}`$ | $`\le 2.17 \times 10^{-15}`$ | `\|\|U_f - I\|\|_F = 0.0153..0.1545` |
| Weyl-curved Metric B $`N = 2`$ $`T^4`$ (1,920 tets) | $`\mathrm{SO}(4)`$ | $`\le 4.88 \times 10^{-15}`$ | $`\le 2.62 \times 10^{-15}`$ | `\|\|U_f - I\|\|_F = 0.4095..1.5529` |
| Weyl-curved Metric B $`N = 3`$ $`T^4`$ (9,720 tets) | $`\mathrm{SO}(4)`$ | $`\le 6.66 \times 10^{-15}`$ | $`\le 3.73 \times 10^{-15}`$ | `\|\|U_f - I\|\|_F = 0.2424..1.0162` |

### 3C. First-Order Torsion Equation and Curved Translational Diffeomorphism Audit

Differentiating $`S_{\mathrm{Pal}}`$ analytically with respect to left-invariant variations $`delta U_e = X_e U_e`$ yields the exact discrete first-order torsion equation $`delta S_{\mathrm{Pal}} / delta U_e = 0`$, including reversed-frame transport contributions. On strongly curved gauged $`S^4(K = 0.25)`$, the analytical routine matches 4th-order Richardson finite differences to $`3.981 \times 10^{-13}`$, and on flat $`T^4`$ in arbitrary $`O(1)`$ $`\mathrm{SO}(4)`$ gauge it vanishes identically (`max ||T_e||_F = 7.860e-17`).

To test discrete translational diffeomorphism invariance `e_{uv} -> e_{uv} + (U_{uv} xi_v - xi_u)` without finite-difference step-size roundoff, we exploit the fact that $`S_{\mathrm{Pal}}(e + h D_U xi, U)`$ is an exact quadratic polynomial in $`h`$: the exact first variation is $`(S(e + D_U xi) - S(e - D_U xi)) / 2`$, and the exact second variation is $`S(e + D_U xi) - 2 S(e) + S(e - D_U xi)`$.

- **Exact flat and linearized closed-curvature invariance**: At $`F = 0`$ on gauged flat $`T^4`$, $`|Delta_{\mathrm{xi}} S_{\mathrm{Pal}}| = 7.052 \times 10^{-18}`$. Under arbitrary linearized closed curvature $`delta F = d(delta omega)`$, the exact first variation vanishes to $`6.939 \times 10^{-17}`$ on the 16-cell star and $`1.969 \times 10^{-15}`$ on periodic $`T^4`$.
- **Curved $`S^4(K)`$ $`D_4`$ 16-cell star ($`r = 0.5`$, off-center interior vertex `0.22 r` breaking North Pole inversion parity)**: Moving the interior vertex off-center exposes the true curved translational variation while preserving exact single-vertex $`xi \wedge xi = 0`$ quadratic cancellation ($`\le 9.99 \times 10^{-16}`$), and the centered Holst action ($`gamma = 1.2`$) equals $`S_{\mathrm{Pal}}`$ to six significant digits by the algebraic Bianchi identity:

| Curvature $`K`$ | $`S_{\mathrm{Pal}}`$ ($`ref = 4 K r^4`$) | $`S_{\mathrm{Holst}}`$ ($`gamma = 1.2`$) | Off-Center $`\vert d_{\mathrm{xi}} S_{\mathrm{Pal}}\vert`$ | $`BD S^4`$ Deficit | Flat-Simplex Deficit |
| --- | --- | --- | --- | --- | --- |
| 0.05 | 0.012573 (0.012500) | 0.012573 | $`7.353 \times 10^{-6}`$ | $`8.88 \times 10^{-14}`$ | 0.0144 |
| 0.10 | 0.025291 (0.025000) | 0.025291 | $`2.966 \times 10^{-5}`$ | $`6.31 \times 10^{-14}`$ | 0.0286 |
| 0.25 | 0.064315 (0.062500) | 0.064315 | $`1.900 \times 10^{-4}`$ | $`2.66 \times 10^{-15}`$ | 0.0702 |
| 0.50 | 0.132219 (0.125000) | 0.132219 | $`7.904 \times 10^{-4}`$ | $`2.66 \times 10^{-15}`$ | 0.1364 |

The off-center translational residual scales strictly quadratically with curvature ($`p_K = 2.0307`$), matching $`O(T \wedge F) = O(K^2)`$ discrete torsion-curvature coupling on flat simplices, whereas Bahr-Dittrich curved $`S^4`$ simplices restore exact zero deficit angles ($`\le 8.88 \times 10^{-14}`$, dropping to $`2.66 \times 10^{-15}`$ at $`K = 0.25`$ and 0.50).

- **Weyl-curved periodic $`T^4`$ (Metric B unimodular shear) and generic $`O(1)`$ curvature**: At $`N = 2`$, the Metric B cosine wave has accidental half-period antipodal edge parity cancellation ($`exact |d_{\mathrm{xi}} S_{\mathrm{Pal}}| \le 6.55 \times 10^{-15}`$), whereas a generic non-symmetric $`O(1)`$ $`\mathrm{SO}(4)`$ connection on the same $`N = 2`$ torus yields $`exact |d_{\mathrm{xi}} S_{\mathrm{Pal}}| = 3.327 \times 10^{-2}`$. On the simple-graph $`N = 3`$ torus (9,720 tetrahedra), Metric B exhibits clean, uncancelled quadratic shear scaling ($`p_{\mathrm{shear}} = 1.9858`$):

| $`N = 3`$ Shear Amplitude | $`S_{\mathrm{Pal}}`$ | Gauge Err | Bianchi Err | `\|\|U_f - I\|\|_F` | Exact $`\vert d_{\mathrm{xi}} S_{\mathrm{Pal}}\vert`$ | Relative Residual |
| --- | --- | --- | --- | --- | --- | --- |
| 0.05 | 0.181705 | $`1.67 \times 10^{-16}`$ | $`2.27 \times 10^{-15}`$ | 0.2424 | $`2.392 \times 10^{-3}`$ | $`1.32 \times 10^{-2}`$ |
| 0.10 | 0.724529 | $`1.22 \times 10^{-15}`$ | $`2.57 \times 10^{-15}`$ | 0.4940 | $`9.549 \times 10^{-3}`$ | $`1.32 \times 10^{-2}`$ |
| 0.20 | 2.858571 | $`6.66 \times 10^{-15}`$ | $`3.73 \times 10^{-15}`$ | 1.0162 | $`3.753 \times 10^{-2}`$ | $`1.31 \times 10^{-2}`$ |

---

## Honest Structural Boundaries

1. **The $`(3, 1)`$ signature sieve is structural and stability-based rather than a dynamical vacuum-selection potential.** $`\mathrm{Sp}(2, R)`$ elimination, Hadamard Cauchy well-posedness, sharp Huygens wavefronts, and Ehrenfest orbit stability with propagating spin-2 gravitons uniquely isolate $`(3, 1)`$ inside $`L_{5, 2}`$. These tests rule out every rival signature on operational consistency grounds, yet they do not constitute a non-perturbative dynamical symmetry-breaking potential explaining why a cosmological state chooses the `L_{4, 2} -> (3, 1)` horosphere shadow over the `(5, 2) -> (4, 1)` bulk shadow.
2. **Conformal dilaton Weyl symmetry removes the compensator ghost without curing Euclidean Einstein-frame unboundedness.** Introducing the Bars $`\mathrm{Sp}(2, R)`$ shadow compensator `phi` cleanly decouples 32 local Weyl gauge modes ($`< 1 \times 10^{-13}`$ exact at finite $`a_0`$ in the composite-length discretization, $`O(a^2)`$ in the additive Regge-dilaton discretization), preserves a healthy 31/31 positive physical matter scalar $`s`$, and maintains a positive ghost-free spin-2 graviton ($`+37.4903`$ vs $`+4 pi^2 = 39.4784`$, zero Stelle $`C^2`$ ghosts). However, gauge invariance only projects out `(alpha - beta)` and cannot flip the negative Euclidean Einstein-frame sign of the gauge-invariant conformal factor `(alpha + beta)` (31/31 negative modes on both Metric A and Metric C). Stabilizing the non-perturbative gravitational path integral still requires Lorentzian contour rotation or causal dynamical triangulation constraints.
3. **First-order Cartan-Palatini variables preserve exact finite-$`a_0`$ Lorentz and non-Abelian Bianchi structure without eliminating curved flat-simplex translational breaking.** Moving from metric Regge to $`(e_e^a, U_e)`$ guarantees exact finite-$`a_0`$ local Lorentz invariance, exact nonlinear Bianchi closure ($`Prod U_f = I_4`$), exact flat torsion-free equilibrium, and exact discrete translations at $`F = 0`$ and under linearized closed curvature $`delta F = d(delta omega)`$. Once finite non-Abelian curvature $`F \neq 0`$ is turned on, flat-simplex coframes cannot simultaneously satisfy exact discrete Leibniz transport and finite curvature, leaving a curvature-proportional $`O(F^2 xi)`$ / $`O(F xi)`$ residual ($`p_K = 2.0307`$ on off-center $`S^4`$, $`p_{\mathrm{shear}} = 1.9858`$ on $`N = 3`$ Weyl-curved $`T^4`$). Exact curved vertex-relocation invariance on constant-curvature backgrounds still requires Bahr-Dittrich curved simplices.
