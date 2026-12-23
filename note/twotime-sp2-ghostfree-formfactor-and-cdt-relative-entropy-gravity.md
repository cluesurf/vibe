# Ghost-Free and Reflection-Positive Discrete Quantum Gravity Pathways

## Executive Summary

Three structural obstacles bound continuum 3+1D quantum gravity on the $`D_4`$ and $`\{3, 3, 3, 4, 3\}`$ architecture: two-time ghosts inside the unified signature $`(4, 2)`$, $`(5, 2)`$, and $`(10, 2)`$ parent lattices, the Stelle $`C^2`$ spin-2 ghost tension against Euclidean conformal-factor stabilization and non-additive Fresnel path integrals, and the absence of a non-perturbative metric path-integral measure in 3+1D.

This note documents three deterministic, zero-PRNG mathematical and numerical pathways that push directly past those bottlenecks without approximations or Monte Carlo noise. All computations are verified in `code/physics/twotime-sp2-ghostfree-formfactor-and-cdt-relative-entropy-gravity-lab.ts` and `test/experiment/twotime-sp2-ghostfree-formfactor-and-cdt-relative-entropy-gravity-lab.ts` (full runtime $`0.67 s`$, 0 errors).

---

## 1. Eliminating Two-Time Ghosts inside the Unified Arithmetic Parents

### 1A. Bars $`\mathrm{Sp}(2, R)`$ First-Class Gauge Algebra and Dirac-Bracket Reduction

On an ambient signature `(d - 2, 2)` space with metric $`G_{AB}`$ and canonical phase-space coordinates $`(X^A, P_B)`$ satisfying $`\{X^A, P_B\} = delta^A_B`$, the three quadratic phase-space generators

```text
Q_1 = (1/2) X^T G X,    Q_2 = (1/2) P^T G^{-1} P,    Q_3 = X^T P = 2 T_{12}
```

close the exact first-class Chevalley $`sp(2, R) ~= sl(2, R)`$ Poisson algebra

```text
{Q_1, Q_2} = Q_3 = 2 T_{12},    {Q_3, Q_1} = -2 Q_1,    {Q_3, Q_2} = +2 Q_2
```

and commute identically with every $`\mathrm{SO}(d - 2, 2)`$ generator $`L_{AB} = X_A P_B - X_B P_A`$. Both exact `bigint` integer arithmetic (`0n` residual) and `Float64` phase-space audits confirm this algebra on three exact embeddings:

1. $`L_{4, 2} = D_{3, 1} (+) U`$ (`sig (4, 2)`, 12D initial phase space, 15 $`\mathrm{SO}(4, 2)`$ generators).
2. $`L_{5, 2} = D_4 (+) U (+) <-2>`$ in ambient coordinates (`sig (5, 2)`, 14D initial phase space, 21 $`\mathrm{SO}(5, 2)`$ generators).
3. $`L_{5, 2} = L_{4, 2} (+) Z v_+`$ with $`Q(v_+) = +2`$ in orthogonal direct-sum coordinates (`sig (5, 2)`, 14D initial phase space, 21 $`\mathrm{SO}(5, 2)`$ generators).

Imposing the two gauge constraints $`Q_1 = 0`$, $`Q_3 = 0`$ together with the two lightcone gauge-fixing conditions $`chi_1 = X^w - 1 = 0`$ and $`chi_2 = P_u = 0`$ on the hyperbolic plane $`U = span(X^u, X^w)`$ yields a globally invertible `4 x 4` second-class bracket matrix with $`\det(C) = +1.000000`$. Solving these four constraints removes four phase-space coordinates (1 space + 1 time = the entire hyperbolic plane $`U`$):

```text
X^w = 1,    P_u = 0,    X^u = -(1/2) x_red^T G_red x_red,    P_w = -x_red^T p_red
```

Remarkably, the gauge-fixed coordinate $`X^u = -(1/2) eta(x, x)`$ reproduces the exact real Borel/Cayley coordinate of the Forward Tube embedding $`Z(z) = (z, -(1/2) eta(z, z), 1)`$. The remaining Hamiltonian constraint $`Q_2 = (1/2) p_{\mathrm{red}}^T G_{\mathrm{red}}^{-1} p_{\mathrm{red}} = 0`$ stays strictly first-class ($`|\{Q_2, Phi_{\mathrm{alpha}}\}| \le 1.55 \times 10^{-15}`$), all canonical Dirac brackets satisfy $`\{x^{mu}, p_{\mathrm{nu}}\}_D = delta^{mu}_{\mathrm{nu}}`$ ($`\mathrm{err} = 0.00 \times 10^{+0}`$), all second-class constraints vanish identically under Dirac brackets ($`\mathrm{err} \le 4.44 \times 10^{-16}`$), and all 15 $`\mathrm{SO}(4, 2)`$ or 21 $`\mathrm{SO}(5, 2)`$ generators remain closed under Dirac brackets ($`\mathrm{err} \le 5.53 \times 10^{-15}`$).

| Lattice Decomposition | Ambient Sig | Reduced Sig | Phase Space Reduction | Exact `bigint` Closure | $`\{x, p\}_D`$ Err | Dirac `so(p, q)` Err | Negative-Norm Ghosts |
| --- | :---: | :---: | :---: | :---: | ---: | ---: | ---: |
| $`L_{4, 2} = D_{3, 1} (+) U`$ | $`(4, 2)`$ | $`(3, 1)`$ | `12 -> 8 -> 6` | exact (`0n`) | $`0.00 \times 10^{+0}`$ | $`3.02 \times 10^{-15}`$ | 0 |
| $`L_{5, 2} = D_4 (+) U (+) <-2>`$ | $`(5, 2)`$ | $`(4, 1)`$ | `14 -> 10 -> 8` | exact (`0n`) | $`0.00 \times 10^{+0}`$ | $`3.00 \times 10^{-15}`$ | 0 |
| $`L_{5, 2} = L_{4, 2} (+) Z v_+`$ | $`(5, 2)`$ | $`(4, 1)`$ | `14 -> 10 -> 8` | exact (`0n`) | $`0.00 \times 10^{+0}`$ | $`5.53 \times 10^{-15}`$ | 0 |

On $`L_{4, 2}`$, the reduced mass-shell $`p_0^2 = p_1^2 + p_2^2 + p_3^2 > 0`$ ($`g^{00} = -1`$) has strictly positive physical kinetic energy ($`\min p_0^2 = 2.210000`$ across the sample states) and zero two-time ghosts. On ambient $`L_{5, 2} = D_4 (+) U (+) <-2>`$, the reduced time inverse metric is $`g^{tt} = -1/2`$, so the mass shell $`(1/2) p_{\mathrm{time}}^2 = |p|^2`$ gives $`\min p_{\mathrm{time}}^2 = 5.400000`$ (with spatial kinetic norm $`-g^{tt} p_{\mathrm{time}}^2 = (1/2) p_{\mathrm{time}}^2 = 2.700000`$, distinct from the $`-(1/2) p_{\mathrm{time}}^2`$ canonical convention for $`g^{tt} = -1`$). On $`L_{5, 2} = L_{4, 2} (+) Z v_+`$ ($`g^{00} = -1`$), the momentum $`p_5`$ along $`v_+`$ ($`Q(v_+) = +2`$) enters with positive sign ($`p_0^2 = |p|^2 + (1/2) p_5^2 > 0`$, $`\min p_0^2 = 2.455000`$), generating massive 3+1D kinematics $`m = p_5 / sqrt(2)`$ with zero ghosts.

### 1B. F-Theory Elliptic-Fiber Split $`\mathrm{II}_{10, 2} = E_{10} (+) U_2`$

Constructing $`\mathrm{II}_{10, 2} = E_8 (+) U_1 (+) U_2`$ ($`\det = +1`$, even diagonal, signature $`(10, 2)`$) in exact `bigint` separates the 10D single-time Lorentzian sector $`E_{10} = E_8 (+) U_1`$ ($`\det = -1`$, signature $`(9, 1)`$) cleanly from the auxiliary elliptic-fiber lattice $`U_2`$ ($`\det = -1`$, signature $`(1, 1)`$). Lifting the modular generators $`S = [[0, -1], [1, 0]]`$ and $`T = [[1, 1], [0, 1]]`$ to $`\mathrm{GL}(12, Z)`$ acting on $`U_2`$ confirms:

1. $`\det(S) = +1`$, $`\det(T) = +1`$, $`S^2|_{U_2} = -I_2`$, $`(ST)^3|_{U_2} = -I_2`$, $`S^4 = I_{12}`$, and $`(ST)^6 = I_{12}`$ identically.
2. Both $`S`$ and $`T`$ fix all 10 basis vectors of $`E_{10}`$ pointwise.
3. Both $`S`$ and $`T`$ preserve the antisymmetric symplectic intersection pairing $`Omega_{U_2} = [[0, 1], [-1, 0]]`$ on $`H^1(T^2, Z)`$ while breaking the indefinite symmetric metric $`G_{U_2} = [[0, 1], [1, 0]]`$ ($`S^T G_{U_2} S = -G_{U_2}`$, $`T^T G_{U_2} T = [[0, 1], [1, 2]]`$).
4. Under fractional linear Mobius action on the upper half-plane $`\mathrm{Im}(tau) > 0`$ (`Im(gamma tau)` identity err $`1.11 \times 10^{-16}`$), the complex-structure torus metric $`M(tau) = (1 / \mathrm{Im} tau) [[|tau|^2, \mathrm{Re} tau], [\mathrm{Re} tau, 1]]`$ is strictly positive definite ($`minEig = 0.266348 > 0`$ across test moduli) and transforms covariantly under $`\mathrm{SL}(2, Z)`$ ($`\mathrm{err} = 3.55 \times 10^{-14}`$).

The extra $`(1, 1)`$ block $`U_2`$ therefore functions as a positive-definite modular elliptic fiber rather than a propagating second spacetime time.

**Honest boundary on Two-Time reduction.** Both $`\mathrm{Sp}(2, R)`$ gauge fixing and the $`U_2`$ elliptic fiber eliminate all free-particle, classical conformal, and non-dynamical fiber ghosts cleanly. Lifting exact first-class $`\mathrm{Sp}(2, R)`$ closure to fully nonlinear interacting quantum 2T-gravity with curved metric $`g_{AB}(X)`$ remains an open research problem.

---

## 2. Ghost-Free Entire-Function Gravity and Discrete Unitary $`D_{3, 1}`$ Evolution

In Mandelstam convention $`s = -p^2 = +Box`$ (so physical massive poles sit at $`s = +m^2 > 0`$ and Euclidean momenta sit at $`s = -k_E^2 < 0`$), the saturated graviton propagator decomposes in Barnes-Rivers projectors as $`Pi(s) = (1 / D_2(s)) P^{(2)} - (1 / (2 D_0(s))) P^{(0-s)}`$. Evaluating exact Cauchy argument-principle zero counts $`N_{\mathrm{zeros}}(R) = (1 / (2 pi i)) oint_{|s|=R} (D'(s) / D(s)) ds`$ and residue contours across four gravitational frameworks establishes a sharp quantitative comparison:

| Theory | Spin-2 Denominator $`D_2(s)`$ | Zeros in $`C`$ ($`R = 2\text{–}50`$) | Spin-2 Residues | Ghost Modes | Key UV and Causality Trade-Off |
| --- | --- | :---: | --- | ---: | --- |
| **A. Stelle** ($`alpha = 1/6, beta = 1/2`$) | `s (1 - beta s)` | 2 ($`s = 0, 2`$) | $`+1`$ at 0, $`-1.000000000000`$ at 2 | 1 | Ostrogradsky spin-2 ghost cancels $`1/r`$ via `-4/3` repulsive Yukawa term |
| **B. Starobinsky** ($`alpha = 1/6, beta = 0`$) | $`s`$ | 1 ($`s = 0`$) | $`+1.000000000000`$ at 0 | 0 | Healthy scalaron (`+1/2` proj, `+1/3` Yukawa), but SM+$`3 nu_R`$ loops regenerate $`C^2`$ ($`c_W = 0.015409`$) |
| **C1. $`D_4`$ Heat-Kernel IDG** ($`M = 1`$) | $`s \exp(-s / M^2)`$ | 1 ($`s = 0`$) | $`+1.000000000000`$ at 0 | 0 | UV-finite bubble $`M^4/8`$, finite $`V(0) = -G m M / sqrt(pi)`$, but blows up along timelike `s -> +infty` (900.34 at $`E = 3 M`$) |
| **C2. Tomboulis Quartic IDG** ($`M = 1`$) | $`s \exp(+s^2 / M^4)`$ | 1 ($`s = 0`$) | $`+1.000000000000`$ at 0 | 0 | Damped on BOTH real axes ($`7.38 \times 10^{-37}`$ at $`+/- 9 M^2`$), but Stokes-wedge blowup ($`1.673 \times 10^{+34}`$ at $`9 i M^2`$) and 55.59% $`L^1`$-norm smearing tail outside $`\vert t\vert \le 1/M`$ |
| **D. Unitary $`D_{3, 1}`$ QCA** | Bounded unitary $`U = S C`$ | Spectrum on $`\vert lambda\vert = 1`$ | `\|\|U\|\| = 1.000000000000` | 0 | Literally $`0.00 \times 10^{+0}`$ outside-lightcone probability, exact $`D_{3, 1}`$ parity, zero Fresnel measure needed |

Detailed verified checks across all four theories:

1. **Stelle $`C^2`$ ghost proof (Theory A):** Contour integration around $`|s| = 1.5`$ encloses 1 zero ($`s = 0`$, $`Res = +1.000000000000`$), while $`|s| = 2.5, 10, 50`$ enclose 2 zeros, with exact ghost residue $`Res_{s=2} = -1.000000000000 + 2.4 \times 10^{-17} i`$. Static source coupling yields Newtonian $`+1`$, spin-2 ghost `-4/3`, and spin-0 scalaron `+1/3`, summing to 0 (`-7.77e-16`).
2. **Pure Starobinsky and 1-loop $`C^2`$ regeneration (Theory B):** Spin-2 has 0 ghost zeros across $`R = 2, 10, 50`$ and spin-0 has a strictly positive-norm scalaron at $`s = 1`$ ($`projRes = +0.500000000000`$, static Yukawa ratio `+1/3`). However, matter loops from the $`\{3, 3, 3, 4, 3\}`$ Standard Model + $`3 nu_R`$ spectrum $`(N_S, N_D, N_V) = (4, 24, 12)`$ generate $`N_{\mathrm{eff}} = 4 + 144 + 144 = 292`$, giving exact 1-loop Weyl-squared coefficient $`c_W = 292 / (1920 pi^2) = 0.0154092633`$ (and $`N_{\mathrm{eff}} = 694`$, $`c_W = 0.0366233862`$ for minimal $`\mathrm{Spin}(10)`$ with $`(N_S, N_D, N_V) = (10, 24, 45)`$, counting a single real 10 Higgs representation). Pure finite-derivative $`R + alpha R^2`$ therefore cannot prevent $`C^2`$ regeneration at 1 loop.
3. **Entire-function $`D_4`$ heat-kernel and Tomboulis IDG (Theories C1 and C2):** Both $`s \exp(-s / M^2)`$ and $`s \exp(+s^2 / M^4)`$ have literally 1 simple zero at $`s = 0`$ ($`Res = +1.000000000000`$) and 0 ghost zeros anywhere in $`C`$ ($`R = 2, 10, 50`$, integer residual $`< 1 \times 10^{-12}`$, including direct $`D_2'/D_2`$ check against `c2D2` at $`R = 2`$). Both render the 1-loop 4D graviton bubble with two 2-derivative vertices exactly UV-finite ($`int_0^{infty} [k^4 / (k^2 e^{k^2/M^2})^2] k^3 dk = M^4 / 8 = 0.125000000000`$, relative error $`0.00 \times 10^{+0}`$), and C1 renders the massive scalar bubble at $`m = M / 2`$ ($`m^2 = 0.25 M^2`$) finite (0.1921829744). Direct numerical 3D Fourier quadrature of C1's static potential reproduces $`V(r) = -(G m / r) erf(M r / 2)`$ across `r in [0.25/M, 15/M]` to $`6.25 \times 10^{-16}`$, is singularity-free at the origin ($`V(0) = -0.564189583548 G m M = -G m M / sqrt(pi)`$), and agrees with Newtonian `-G m / r` to $`2.152 \times 10^{-17}`$ at $`r = 12 / M`$. Comparing C1 and C2 exposes the genuine nonlocal trade-off: C1 blows up on the timelike axis ($`|G_2(+9 M^2)| = 900.34`$), whereas C2 decays super-exponentially on both Euclidean ($`|G_2(-9 M^2)| = 7.377 \times 10^{-37}`$) and timelike ($`|G_2(+9 M^2)| = 7.377 \times 10^{-37}`$) axes at the price of exponential blowup in the 45 to 135 degree Stokes wedges ($`|G_2(9 i M^2)| = 1.673 \times 10^{+34}`$, radius-matched at $`|s| = 9 M^2`$, blocking naive Wick rotation) and a 55.59% $`L^1`$-norm tail fraction outside $`|t| \le 1 / M`$ of the zero-spatial-momentum inverse Fourier kernel $`K_t(t)`$ integrated to `8 / M`.
4. **Discrete unitary $`D_{3, 1}`$ causal operator (Theory D):** Constructing an $`O_h`$-isotropic 6-port unitary scattering operator $`U = S C(pi / 3)`$ shifting along the 6 exact $`c = 1`$ null rays of $`D_{3, 1}`$ verifies full dense unitarity on $`L = 2`$ (48D Hilbert space: `||U^dagger U - I||_max = 2.22e-16`, `||U|| = 1.000000000000`, singular-value deviation $`\max |sigma_k - 1| = 0.00 \times 10^{+0}`$ from $`U^{dagger} U`$, implying $`|lambda_k| = 1`$). Live 3+1D wavepacket evolution on $`L = 10`$ (6,000D Hilbert space) for $`T = 4`$ ticks yields literally $`0.00 \times 10^{+0}`$ probability outside the Euclidean lightcone $`r \le T`$, $`0.00 \times 10^{+0}`$ probability on wrong $`D_{3, 1}`$ parity sites, norm conservation to $`4.44 \times 10^{-16}`$, and strictly bounded inner-product transition amplitudes `<psi_f | U^T | psi_i>` requiring no infinite-dimensional Fresnel path-integral measure.

---

## 3. Reflection-Positive CDT Transfer Matrix and Holographic Relative-Entropy Gravity

### 3A. Strict Osterwalder-Schrader Reflection Positivity and Emergent $`\cos^3`$ de Sitter Spacetime

On discrete 3-volume states `V in {1, ..., 64}` ($`D_3`$ foliated spatial slices), we audit two real symmetric CDT transfer matrices in the droplet regime ($`c_1 = 0.06`$, $`c_2 = 2.2`$, $`lambda = 0.02`$, $`alpha = 0`$), plus a matched-coupling $`c_1 = 2.0`$ ($`c_2 = 2.2`$, $`lambda = 0.02`$, $`alpha = 0`$) apples-to-apples comparison between unclamped wrong-sign Euclidean GHP and AGJL CDT:

1. **AGJL Cauchy-Laplace CDT kernel:** $`T_{\mathrm{AGJL}}(V, V') = \exp(-(V - V')^2 / (c_1 (V + V')) - (c_2 / 2)(V^{1/3} + V'^{1/3}) - (lambda / 2)(V + V'))`$. Because $`-(V - V')^2 / (V + V') = -(V + V') + 4 V V' / (V + V')`$ and $`1 / (V + V') = int_0^{infty} e^{-u(V + V')} du`$ is strictly positive definite, Schur's product theorem proves $`T_{\mathrm{AGJL}}`$ is strictly positive definite.
2. **Bochner Gaussian-`sqrt(V)` CDT kernel:** $`T_{\mathrm{Bochner}}(V, V') = \exp(-(2 / c_1)(sqrt(V) - sqrt(V'))^2 - (c_2 / 2)(V^{1/3} + V'^{1/3}) - (lambda / 2)(V + V'))`$, which matches the AGJL kinetic expansion $`(sqrt(V) - sqrt(V'))^2 \sim (V - V')^2 / (2(V + V'))`$ and is strictly positive definite by Bochner's theorem.

Exact `64 x 64` Jacobi eigendecomposition, Cholesky factorization, Perron-Frobenius power iteration, and zero-Monte-Carlo forward-backward dynamic programming over $`N = 40`$ slices with no-boundary stalks $`V(0) = V(40) = 1`$ yield:

| Transfer Matrix | `negEigs` | Eigenvalue Range | Cholesky $`T = L L^T`$ Err | $`psi_0 > 0`$ | Quantum $`V_4 = 440`$ $`\cos^3`$ $`R^2`$ | Quantum $`V_4 = 660`$ $`\cos^3`$ $`R^2`$ | Stationary $`d_H`$ ($`N = 120`$) |
| --- | ---: | --- | ---: | :---: | ---: | ---: | ---: |
| $`T_{\mathrm{AGJL}}`$ ($`c_1 = 0.06`$) | `0 / 64` | `[2.307e-10, 1.086e-1]` | $`1.39 \times 10^{-17}`$ | true | 0.997335 ($`peak = 18.84`$) | 0.998356 ($`peak = 29.55`$) | 4.238 ($`R^2 = 0.999990`$, KKT $`\le 2.43 \times 10^{-14}`$) |
| $`T_{\mathrm{Bochner}}`$ ($`c_1 = 0.06`$) | `0 / 64` | `[2.264e-10, 1.086e-1]` | $`1.39 \times 10^{-17}`$ | true | 0.997410 ($`peak = 18.86`$) | 0.998464 ($`peak = 29.63`$) | 4.244 ($`R^2 = 0.999986`$, KKT $`\le 2.99 \times 10^{-14}`$) |
| Matched $`T_{\mathrm{AGJL}}`$ ($`c_1 = 2.0`$) | `0 / 64` ($`<-1 \times 10^{-12}`$) | `[-7.936e-19, 2.067e-1]` | n/a (Float64 floor) | n/a | matched control | matched control | $`<(V - V')^2> = 19.967`$ |
| Wrong-sign GHP ($`c_1 = 2.0`$, unclamped) | `32 / 64` | `[-5.063e+10, +5.063e+10]` | failed | n/a | n/a ($`2.45 \times 10^{+11}`$ vs matched) | n/a ($`4.66 \times 10^{+11}`$ vs droplet) | $`<(V - V')^2> = 3734.3`$ vs 19.967 (0.471 at $`c_1=0.06`$) |

Both droplet-regime ($`c_1 = 0.06`$) CDT kernels satisfy exact symmetry ($`0.00 \times 10^{+0}`$), exact Cholesky reflection positivity $`T = L L^T`$ ($`1.39 \times 10^{-17}`$), and strictly positive ground states. At fixed total 4-volume $`V_4`$, the exact quantum expectation value `<V(t)>_{V_4}` forms a smooth 4D Euclidean de Sitter droplet fitting the physical fixed-stalk profile $`1 + A \cos^3((t - 20) / R_{\mathrm{dS}})`$ to $`R^2 = 0.9973`$ to 0.9985 (with peak well below $`V_{\mathrm{max}} = 64`$), and the stationary discrete CDT instanton on $`N = 120`$ slices ($`V_4 = 500`$ vs `2000`, eliminating center-of-mass wandering, converged to KKT projected gradient $`\le 2.99 \times 10^{-14}`$) matches $`\cos^3`$ to $`R^2 = 0.999990`$ with scaling $`A \sim V_4^{0.7644}`$, $`R_{\mathrm{dS}} \sim V_4^{0.2359}`$ ($`d_H = 4.24`$, tracking the continuum $`d_H = 4`$ law $`A \sim V_4^{3/4}`$, $`R_{\mathrm{dS}} \sim V_4^{1/4}`$ with finite-volume lattice shift). For the apples-to-apples $`c_1 = 2.0`$ comparison (exact unclamped kinetic exponent $`\le 63^2 / 130 = 30.53`$, zero overflow in `Float64`), matched $`T_{\mathrm{AGJL}}(c_1 = 2.0)`$ stays reflection-positive (`0 / 64` negative eigenvalues below `-1e-12`, minimum raw Float64 entry $`-7.936 \times 10^{-19} = -3.84 \times 10^{-18} * maxEig`$ from the IEEE-754 condition-number floor), whereas flipping only the kinetic sign to bare Euclidean Einstein-Hilbert immediately creates `32 / 64` macroscopic negative eigenvalues down to `-5.063e+10`, blows up the top eigenvalue by $`2.45 \times 10^{+11}`$ relative to matched $`c_1 = 2.0`$ AGJL CDT ($`4.66 \times 10^{+11}`$ vs droplet $`c_1 = 0.06`$ CDT), and inflates single-step volume-jump variance $`<(V - V')^2>`$ by `187x` at matched $`c_1 = 2.0`$ (`3734.3` vs 19.967, and `7,928x` vs 0.471 at $`c_1 = 0.06`$).

### 3B. Second-Order Holographic Relative-Entropy Positivity and $`O(h^2)`$ Hollands-Wald Energy

On a non-commuting 8D complex Hermitian modular state space (`||[K_0, delta K]||_F = 5.0835`, `||[K_0, delta^2 K]||_F = 6.1429`) with $`sigma = \exp(-K_0) / Z_0`$ and $`rho(eps) = \exp(-(K_0 + eps delta K + (eps^2 / 2) delta^2 K)) / Z(eps)`$:

1. **Exact modular identity:** `S(rho || sigma) = Delta<K_0> - Delta S_EE` holds to $`8.04 \times 10^{-16}`$.
2. **Exact first-order modular first law (linearized Einstein equations):** $`|(d/d eps) S_{\mathrm{EE}}|_0 - (d/d eps) <K_0>|_0| = 0.00 \times 10^{+0}`$ analytically via Duhamel expansion and $`2.96 \times 10^{-13}`$ numerically via 4th-order central differences.
3. **Exact second-order relative-entropy positivity (Kubo-Mori-Bogoliubov Quantum Fisher metric):** Four independent evaluations of `g_KMB = (d^2 / d eps^2) S(rho(eps) || sigma)|_0 > 0` match to $`2.27 \times 10^{-12}`$:
   - Exact spectral logarithmic-mean sum $`sum_{a, b} L(p_a, p_b) |<a | delta K_{\mathrm{tilde}} | b>|^2`$: 1.223666914424.
   - Direct 64-node composite Gauss-Legendre quadrature of $`int_0^1 ds \mathrm{Tr}(sigma^{1-s} delta K_{\mathrm{tilde}} sigma^s delta K_{\mathrm{tilde}})`$: 1.223666914424.
   - 6th-order Richardson extrapolation of `S(rho(eps) || sigma)`: 1.223666914424.
   - 6th-order Richardson extrapolation of $`Delta<K_0> - Delta S_{\mathrm{EE}}`$: 1.223666914427.
   Turning the non-commuting second-order perturbation $`delta^2 K`$ on vs off leaves $`g_{\mathrm{KMB}}`$ invariant to $`1.74 \times 10^{-11}`$.
4. **Bipartite Data Processing Inequality ($`4 x 4 = 16`$ Hilbert space):** Partial trace preserves strict positivity and monotonicity (`S(rho_{AB} || sigma_{AB}) = 0.03459687 > S(rho_A || sigma_A) = 0.01267963 > 0`, and $`g_{\mathrm{KMB}}^{AB} = 2.09775278 > g_{\mathrm{KMB}}^A = 0.86451225 > 0`$).
5. **Bridge to $`O(h^2)`$ Hollands-Wald canonical gravitational energy on $`D_3`$:** Evaluating the discrete $`D_3`$ spatial-slice transverse-traceless canonical gravitational energy $`E_{D_3}(h, h) = (1 / (32 pi G_N)) sum_x V_x (h_{\mathrm{dot},\mathrm{TT}}^2 - h_{\mathrm{TT}} Delta_{D_3} h_{\mathrm{TT}})`$ with uniform continuum voxel weight $`V_x = 1 / siteCountD3`$ on $`[0, 1]^3`$ (whereas the companion Lean positivity proof uses unit site weight $`V_x = 1`$) for a multi-harmonic `+` and $`x`$ gravitational wave across $`N = 8, 12, 16, 20`$ (256 to 4,000 $`D_3`$ sites) verifies strict positivity at every resolution and clean $`O(a^2)`$ convergence ($`slope p = 1.9530`$, $`relErr = 0.2341\%`$ at $`N = 20`$) to the exact continuum canonical energy 6.02045868. Under the Lashkari-Lin-Ooguri-Stoica-Van Raamsdonk and Hollands-Wald dictionary $`delta^2<K_0> - delta^2 S_{\mathrm{EE}} = E(h, h) \ge 0`$, second-order nonlinear gravitational energy positivity follows directly from Hilbert-space relative entropy without ever constructing a Euclidean metric path-integral measure.

---

## 4. Honest Separation of Closed Advances vs Remaining Open Frontier

### Closed and Verified

1. **Algebraic and modular two-time ghost removal:** Exact $`\mathrm{Sp}(2, R)`$ first-class constraint reduction on $`L_{4, 2}`$ and $`L_{5, 2}`$ removes the hyperbolic plane $`U`$ completely ($`\det(C) = +1`$, exact Borel/Cayley gauge, exact canonical Dirac brackets, zero negative-norm ghosts, exact $`\mathrm{SO}(4, 2)`$ and $`\mathrm{SO}(5, 2)`$ Dirac closure), and $`\mathrm{II}_{10, 2} = E_{10} (+) U_2`$ isolates the single physical time in $`E_{10}`$ from the positive-definite $`\mathrm{SL}(2, Z)`$ elliptic-fiber torus $`U_2`$.
2. **Ghost-free continuum form factors and strictly causal discrete unitarity:** Entire-function $`D_4`$ heat-kernel and Tomboulis form factors eliminate the Stelle $`C^2`$ spin-2 ghost across the entire complex plane and yield UV-finite 1-loop bubbles ($`M^4 / 8`$) and singularity-free potentials, while the 3+1D $`D_{3, 1}`$ unitary 6-port QCA achieves exact unitarity (`||U|| = 1`), zero outside-lightcone propagation, and bounded inner-product amplitudes without Fresnel measures.
3. **Measure-free alternatives to naive Euclidean metric path integrals:** Both AGJL and Bochner 64-state CDT transfer matrices are provably strictly reflection positive ($`T = L L^T`$, 0/64 negative eigenvalues) and generate emergent $`\cos^3`$ 4D de Sitter spacetimes ($`R^2 > 0.997`$ quantum, 0.99999 stationary with $`d_H \sim 4.24`$), while non-commuting Hilbert-space relative-entropy positivity (`S(rho || sigma) >= 0`, $`g_{\mathrm{KMB}} > 0`$ verified to $`2.27 \times 10^{-12}`$) maps directly onto $`O(h^2)`$ Hollands-Wald canonical gravitational energy positivity on $`D_3`$ ($`slope p = 1.9530`$).

### Genuinely Remaining Open Frontier

1. **Nonlinear interacting curved 2T-gravity:** Lifting exact first-class $`\mathrm{Sp}(2, R)`$ constraint closure from free and conformal particle mechanics to fully dynamical curved metrics $`g_{AB}(X)`$ with interacting gravitons and matter remains open.
2. **Nonlocal IDG micro-acausality vs unitarity above $`M_{\mathrm{Pl}}`$:** Tomboulis entire form factors remove all complex-plane ghosts and damp both real axes, but require Anselmi/Tomboulis Stokes-wedge contour prescriptions (45 to 135 degree sectors) and carry nonlocal smearing at scale `1 / M` (whereas the discrete unitary $`D_{3, 1}`$ operator keeps strict $`c = 1`$ causality at the cost of lattice-scale discreteness).
3. **Full inhomogeneous non-minisuperspace 4D CDT continuum fixed point:** The reflection-positive transfer matrix closes the homogeneous 3-volume minisuperspace cleanly, but proving a rigorous non-perturbative continuum `a -> 0` UV fixed point over all inhomogeneous 3+1D metric fluctuations remains an unsolved universal problem in mathematical physics.
