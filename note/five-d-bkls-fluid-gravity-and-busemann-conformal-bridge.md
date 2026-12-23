# Five-Dimensional BKLS Fluid Gravity and Busemann Conformal Bridge

This technical audit builds and verifies three deterministic discrete-to-continuous 5D bridges connecting the $`\{3, 3, 3, 4, 3\}`$ hyperbolic honeycomb, its $`D_4`$ Euclidean horosphere, and continuous 5D Einstein geometry using zero external dependencies, zero PRNGs, and zero fitted parameters. Test 1 verifies the exact continuous 5D Poincaré $`AdS_5`$ Busemann conformal completion ($`\Xi \equiv 1`$, $`\theta_{\mathrm{horo}} = 4/L`$, $`\bar{\theta} = 0`$, flat completion $`\bar{g}_5 = \eta_{\mu\nu} dx^\mu dx^\nu + dz^2`$, and 5D current 4-form conformal invariance $`\sqrt{}|\bar{g}_5| \bar{K}^A = \sqrt{}|g_5| K^A`$) alongside exact discrete 5D unitary cochain conservation ($`\Delta\rho_{\mathrm{5D}} + div_{\mathrm{5D}} J = 0`$ and $`\Delta P_{\mathrm{brane}} + \mathcal{S}_{\mathrm{radial}} = 0`$ to $`< 10^{-15}`$) on genuine $`\mathrm{GL}(6, \mathbb{Z})`$ $`\{3, 3, 3, 4, 3\}`$ half-space graphs. Test 2 projects the 24 minimal roots of $`D_4`$ (`D4Q25`) onto `D3Q19`, runs a live deterministic 3D lattice Boltzmann gas across $`L \in \{12, 16, 24\}`$, and plugs the live discrete $`(v_i, P)`$ trajectory directly into the continuous 5D Bredberg-Keeler-Lysov-Strominger (BKLS) cutoff vacuum Einstein metric at $`r = r_c = \nu_{\mathrm{CE}}`$, measuring direct 5D Ricci and Gauss-Codazzi Einstein residuals head-to-head against two negative controls (cubic `D3Q7` missing $`D_4`$'s 12 diagonal links and linearly damped $`-\Theta v`$ friction). Test 3 verifies exact $`\pi = 1 + i`$ $`D_4`$ 4-to-1 orthogonal wavelet energy balance ($`\lVert \psi \rVert^2 = \lVert R_\pi \psi \rVert^2 + \lVert D_\pi \psi \rVert^2`$), multi-scale discrete cochain intertwining ($`Q_{1,\pi} d_0 = (1/\sqrt{2}) d_0^{(\pi)} Q_{0,\pi}`$) across $`D_4 \to \pi D_4 \to 2 D_4`$, the scale-neutral $`V^{-1/2} \leftrightarrow \alpha_c = 1/2 \ln b`$ correspondence, and exact harmonic boundary trace recoverability $`R_\partial = \sigma_{\mathrm{min},+}(M) / \sigma_{\mathrm{max}}(M)`$ on curved 5D $`\{3, 3, 3, 4, 3\}`$ balls versus flat Euclidean $`D_4`$ balls.

All calculations live in [code/physics/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts](../code/physics/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts) and execute with fail-closed assertions via [test/experiment/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts](../test/experiment/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts):

```sh
node --experimental-strip-types test/experiment/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts
```

The complete suite runs in $`2.58 s`$ and passes all fail-closed assertions (0 failures).

---

## Executive Verdict

| Bridge Audit | Headline Result | Exact Quantitative Verification | Honest Verdict and Remaining Boundary |
| :--- | :--- | :--- | :--- |
| **Test 1A. Continuous 5D Poincaré $`AdS_5`$ Busemann Conformal Completion ($`\Xi \equiv 1`$)** | The boundary-directed radial Busemann unit normal $`N = -\partial_y = -(z/L) \partial_z`$ has exact constant horosphere expansion $`\theta_{\mathrm{horo}} = 4/L`$. The expansion-killing conformal factor $`\Omega_\theta(y) = e^{y/L} = z/L`$ yields $`\bar{\theta} \equiv 0`$, flat completion $`\bar{g}_5 = \eta_{\mu\nu} dx^\mu dx^\nu + dz^2`$ with $`\Omega_\theta(0) = 0`$, $`L \lVert d\Omega_\theta \rVert_{\bar{g}} = 1`$, $`\Xi \equiv 1`$, and strict conformal invariance of the 5D current 4-form $`\mathbb{J} = \iota_K \varepsilon_{g_5}`$ under $`\bar{K}^A = \Omega^{-5} K^A`$ | Across 14 samples ($`L \in \{1.0, 2.5\}`$, $`z \in [0.1, 5.0]`$): 8th-order FD Christoffel err $`1.74 \times 10^{-13}`$, $`AdS_5`$ Ricci err $`7.90 \times 10^{-12}`$, $`\max \vert \theta - 4/L\vert = 2.18 \times 10^{-13}`$, $`\max \vert \bar{\theta}\vert = 8.70 \times 10^{-13}`$, flat completion err $`3.59 \times 10^{-13}`$, $`\max \vert \Xi - 1\vert = 2.22 \times 10^{-16}`$, 4-form density err $`7.77 \times 10^{-16}`$, conserved div err $`4.08 \times 10^{-12}`$, non-conserved div scaling err $`9.29 \times 10^{-14}`$ | **EXACT CONTINUUM IDENTITY** (Verifies exact 5D conformal completion on pure Poincaré $`AdS_5`$. Note the exact sign relation $`z = L e^{y/L}`$ implies $`\partial_y = +(z/L) \partial_z`$, so $`N = -\partial_y = -(z/L) \partial_z`$ points toward the $`z = 0`$ boundary with $`\theta = +4/L`$ while $`N_+ = +\partial_y = +(z/L) \partial_z`$ points inward with $`\theta = -4/L`$) |
| **Test 1B. Discrete $`\{3, 3, 3, 4, 3\}`$ 5D Cochain Conservation ($`d_4 \mathbb{J} = 0 \Longrightarrow d_3 \mathcal{J}_{\mathrm{brane}} = -\mathcal{S}_{\mathrm{radial}}`$, equivalently $`d_3 \mathcal{J}_{\mathrm{brane}} + \mathcal{S}_{\mathrm{radial}} = 0`$)** | Every unitary trajectory on genuine $`\mathrm{GL}(6, \mathbb{Z})`$ $`\{3, 3, 3, 4, 3\}`$ half-space graphs obeys exact local 5D cell continuity and exact brane-bulk reservoir balance over 20 beats. Super-critical chiral orbifold trapping suppresses $`\mathcal{S}_{\mathrm{radial}} \approx 0`$ (98.78% persistent brane charge) whereas bare Grover dumps 80% to 100% into the bulk on beat 1 while keeping global 5D norm at 1 | Bound triad orbifold (294 cells): $`MaxCont5D = 1.26 \times 10^{-18}`$, $`MaxBalBrn = 3.79 \times 10^{-18}`$, $`P = 0.9878`$ constant, $`\mathcal{S}_{\mathrm{rad}} = 0.0000`$. Raw delta triad orbifold: $`\max \vert J_{\mathrm{edge}}\vert = 7.57 \times 10^{-4}`$, $`MaxCont5D = 2.63 \times 10^{-16}`$, $`P(20) = 0.9881`$. Bare Grover triad (294 cells): $`\mathcal{S}_{\mathrm{rad}}(0) = 0.8000`$, internal brane cancellation err 0.00, $`MaxCont5D = 1.94 \times 10^{-16}`$. Bare Grover single-cell (119 cells): $`\mathcal{S}_{\mathrm{rad}}(0) = 1.0000`$, $`P(1) = 0.0000`$, $`MaxCont5D = 3.33 \times 10^{-16}`$ | **EXACT DISCRETE COCHAIN CLOSURE** (Proves exact microscopic conservation and radial-reservoir splitting on curved branching graphs. Dynamical backreaction of brane matter currents onto bulk graph geometry remains a separate layer) |
| **Test 2. Live Discrete $`D_4 (D4Q25 \to D3Q19)`$ Gas to Continuous 5D BKLS Vacuum Einstein Gravity** | Plugging the live deterministic $`D_4`$-projected `D3Q19` lattice gas directly into the continuous 5D BKLS metric at $`r = r_c = \nu_{\mathrm{CE}}`$ (0 fitted parameters) drives both Navier-Stokes residuals and direct 5D Gauss-Codazzi Einstein residuals toward 0 cleanly under diffusive scaling (0.20% at $`L = 24`$). Both negative controls fail sharply: cubic `D3Q7` locks at `~101%–107%` ($`O(1)`$ failure) and $`-\Theta v`$ damping locks at $`E_i = -\Theta v_i`$ with relative 5D Einstein violation growing as $`O(L^2)`$ | Analytic 3D Beltrami BKLS check: all 15 Ricci components scale as $`O(\varepsilon^4)`$ ($`p = 4.032, 4.008`$), forced constraint $`2 r_c^{3/2} G_{Ai} n^A = +\Theta v_i`$ rel err $`4.17 \times 10^{-4}`$. Live `D3Q19` diffusive scaling ($`L = 12, 16, 24`$, $`Ma = 0.04, 0.03, 0.02`$): $`NS/visc = 1.81\% \to 0.97\% \to 0.38\%`$, direct $`5D G_n/visc = 1.20\% \to 0.61\% \to 0.20\%`$, $`\max \vert R_{\mathrm{AB}}\vert = 1.31 \times 10^{-2} \to 4.76 \times 10^{-3} \to 8.92 \times 10^{-4}`$. Cubic `D3Q7`: $`5D G_n/visc = 1.01 \to 1.02 \to 1.07`$. Damped $`\Theta = 0.01`$: $`5D G_n/visc = 0.333 \to 0.619 \to 1.43`$, $`NS / \vert \Theta v\vert = 1.0319 \to 1.0081 \to 1.0020`$ | **STRONG LIVE DISCRETE-TO-CONTINUOUS BRIDGE** (Directly links discrete $`D_4`$ rank-4 isotropy and $`\Theta = 0`$ reversibility to continuous 5D vacuum Einstein closure in the hydrodynamic $`O(\varepsilon^3)`$ BKLS near-horizon regime. Full nonlinear 5D bulk Einstein dynamics outside the hydrodynamic scaling window and radiative 4D graviton modes remain separate) |
| **Test 3. Fractal $`\pi = 1 + i`$ $`D_4`$ Wavelet Balance, Cochain Intertwining, and Boundary Trace Conditioning $`R_\partial`$** | On the 128-site periodic $`L = 4`$ $`D_4`$ torus, $`\pi = 1 + i`$ defines an exact 4-to-1 orthogonal wavelet decimation ($`D_4 \supset \pi D_4 \supset 2 D_4`$) with exact Parseval defect balance and exact multi-scale cochain intertwining. On harmonic boundary-to-bulk Poisson maps $`M = L_{II}^{-1} (-L_{I,\partial})`$, curved 5D $`\{3, 3, 3, 4, 3\}`$ balls sustain 93%–95% boundary dominance, an $`O(1)`$ Dirichlet spectral gap, and $`4.4\times\text{–}8.4\times`$ stronger recoverability than flat $`D_4`$ balls | Wavelet Parseval err $`\le 4.26 \times 10^{-14}`$ (0 on exact rational states), idempotence err 0, $`R_\pi D_\pi`$ err $`1.11 \times 10^{-16}`$. Cochain intertwining (6 two-step paths per coarse edge): $`D_4 \to \pi D_4`$ err $`1.11 \times 10^{-15}`$, $`\pi D_4 \to 2 D_4`$ err $`4.44 \times 10^{-16}`$, two-step $`1/2`$ err $`5.55 \times 10^{-16}`$. Matched 625-cell balls (5D full ball $`D = 2`$ vs flat $`D_4`$ $`R = 3`$): $`\vert \partial B\vert /\vert B\vert = 94.72\%`$ vs 72.96%, $`\lambda_{\mathrm{min}}(L_{II}) = 23.32`$ vs 7.15 ($`3.26\times`$), $`R_\partial(+) = 0.370`$ vs 0.0710 ($`5.21\times`$), deep shell-1 $`R_\partial = 0.376`$ vs 0.0496 ($`7.58\times`$) | **EXACT ALGEBRAIC AND SPECTRAL SEPARATION** (Proves exact rank $`rank(M) = \vert S_{D-1}\vert`$ with $`\vert B_{D-2}\vert`$ exact zero singular values $`< 10^{-16}`$ from the discrete harmonic maximum principle, and quantifies the hyperbolic conditioning advantage on finite balls up to 1,736 cells) |

---

## Test 1 Continuous 5D Poincaré $`AdS_5`$ Busemann Completion and Discrete $`\{3, 3, 3, 4, 3\}`$ Cochain Conservation

### Continuous 5D $`AdS_5`$ Conformal Completion ($`\Xi \equiv 1`$)

On 5D Poincaré $`AdS_5`$ with metric

$$ds_5^2 = dy^2 + e^{-2y/L}\,\eta_{\mu\nu}\,dx^\mu dx^\nu = \left(\frac{L}{z}\right)^2\!\left(\eta_{\mu\nu}\,dx^\mu dx^\nu + dz^2\right)$$

the proper radial coordinate $`y`$ and Poincaré coordinate $`z`$ satisfy $`z = L e^{y/L}`$, so $`dy = (L/z) dz`$ and $`\partial_y = +(z/L) \partial_z`$. Consequently, the boundary-directed ($`z \to 0`$, increasing horosphere area $`\propto e^{-4y/L} = (L/z)^4`$) unit spacelike Busemann normal is

$$N = -\partial_y = -\frac{z}{L}\,\partial_z$$

with $`g_5(N, N) = 1`$. Using independent 8th-order centered finite differences across 14 test points ($`L \in \{1.0, 2.5\}`$, $`z \in \{0.1, 0.25, 0.5, 1.0, 2.0, 3.5, 5.0\}`$), the Christoffel symbols $`\Gamma^\mu_{\nu 4} = \Gamma^4_{44} = -1/z`$ and $`\Gamma^4_{\mu\nu} = \eta_{\mu\nu}/z`$ match analytic values to $`1.74 \times 10^{-13}`$, the 5D Ricci tensor satisfies $`R_{AB} = -(4/L^2) g_{AB}`$ to $`7.90 \times 10^{-12}`$, and the covariant expansion is constant at $`\theta_{\mathrm{horo}} = \nabla_A N^A = 4/L`$ to $`2.18 \times 10^{-13}`$.

Under the Weyl rescaling $`\bar{g}_5 = \Omega^2 g_5`$ in $`d = 5`$ dimensions, the unit normal transforms as $`\bar{N}^A = \Omega^{-1} N^A`$ and its divergence obeys

$$\bar{\theta} = \Omega^{-1}\big[\theta + 4\,N(\ln \Omega)\big]$$

Setting $`\Omega_\theta(y) = e^{y/L} = z/L`$ yields $`N(\ln \Omega_\theta) = -1/L`$, which cancels $`\theta = +4/L`$ identically ($`\max |\bar{\theta}| = 8.70 \times 10^{-13}`$), flattens the metric to $`\bar{g}_5 = \eta_{\mu\nu} dx^\mu dx^\nu + dz^2`$ ($`\max \mathrm{err} = 3.59 \times 10^{-13}`$), satisfies $`\Omega_\theta(0) = 0`$ with non-degenerate boundary 1-form $`d\Omega_\theta|_{z=0} = dz/L`$, and fixes both the defining-function ratio $`\Xi = \Omega_\theta / (z/L)`$ and boundary gradient norm $`L \lVert d\Omega_\theta \rVert_{\bar{g}}`$ to 1 ($`\max |\Xi - 1| = 2.22 \times 10^{-16}`$). Because $`\sqrt{}|\bar{g}_5| = \Omega^5 \sqrt{}|g_5|`$, rescaling any 5D current vector by $`\bar{K}^A = \Omega^{-5} K^A`$ leaves the 5D current 4-form $`\mathbb{J} = \iota_K \varepsilon_{g_5}`$ strictly invariant ($`\max |\sqrt{}|\bar{g}_5| \bar{K}^A - \sqrt{}|g_5| K^A| = 7.77 \times 10^{-16}`$), keeps divergence-free 5D currents identically conserved in both metrics ($`4.08 \times 10^{-12}`$), and scales general non-conserved divergences exactly as $`\bar{\nabla}_A \bar{K}^A = \Omega^{-5} \nabla_A K^A`$ ($`relative \mathrm{err} = 9.29 \times 10^{-14}`$).

### Discrete $`\{3, 3, 3, 4, 3\}`$ 5D Cochain Flux Balance ($`d_4 \mathbb{J} = 0 \Longrightarrow d_3 \mathcal{J}_{\mathrm{brane}} = -\mathcal{S}_{\mathrm{radial}}`$, equivalently $`d_3 \mathcal{J}_{\mathrm{brane}} + \mathcal{S}_{\mathrm{radial}} = 0`$)

Constructing exact $`\mathrm{GL}(6, \mathbb{Z})`$ half-space graphs transverse to the $`s_0`$-wall $`v_0^{\perp}`$ (294-cell 3-colored brane triad with shell counts $`[3, 21, 270]`$ and 1,164 edges, plus 119-cell single-brane-cell 2-shell graph with shell counts $`[1, 8, 110]`$), we define exact antisymmetric edge currents $`J_{u \to v}(t) = -J_{v \to u}(t)`$ on every undirected graph edge $`(u, v) \in E`$ for both the warped chiral orbifold walk ($`U_{\mathrm{orb}} = \exp(-i \Delta t H_{\mathrm{orb}})`$, integrating $`j_{u \to w}(s) = -2 \mathrm{Im}(\psi_L*(u, s) Q_{w, u} \psi_R(w, s))`$ by 12-point Gauss-Legendre quadrature) and the directed-arc Szegedy Grover walk ($`J_{u \to v}(t) = |\varphi(u \to v, t)|^2 - |\varphi(v \to u, t)|^2`$ after the local unitary coin $`C_u`$). Across 20 beats:

| Trajectory on $`\{3, 3, 3, 4, 3\}`$ | Cells | Max Norm Drift | $`\max \vert \Delta\rho_v + div_{\mathrm{5D}} J\vert`$ | $`\max \vert \Delta P_{\mathrm{brane}} + \mathcal{S}_{\mathrm{rad}}\vert`$ | $`P_{\mathrm{brane}}(0)`$ | $`P_{\mathrm{brane}}(1)`$ | $`P_{\mathrm{brane}}(20)`$ | $`\mathcal{S}_{\mathrm{rad}}(0)`$ | $`\sum \mathcal{S}_{\mathrm{rad}}`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Super-critical chiral bound mode ($`\alpha = 4.87`$) | 294 | $`1.35 \times 10^{-14}`$ | $`1.26 \times 10^{-18}`$ | $`3.79 \times 10^{-18}`$ | 0.9878 | 0.9878 | 0.9878 | 0.0000 | 0.0000 |
| Super-critical chiral raw brane delta ($`\alpha = 4.87`$) | 294 | $`7.99 \times 10^{-15}`$ | $`2.63 \times 10^{-16}`$ | $`8.41 \times 10^{-16}`$ | 1.0000 | 0.9939 | 0.9881 | 0.0061 | 0.0119 |
| Bare isotropic Grover (3-color triad) | 294 | $`1.03 \times 10^{-14}`$ | $`1.94 \times 10^{-16}`$ | $`3.89 \times 10^{-16}`$ | 1.0000 | 0.2000 | 0.2295 | 0.8000 | 0.7705 |
| Bare isotropic Grover (single brane cell) | 119 | $`3.33 \times 10^{-15}`$ | $`3.33 \times 10^{-16}`$ | $`3.33 \times 10^{-16}`$ | 1.0000 | 0.0000 | 0.1258 | 1.0000 | 0.8742 |

On the 3-color triad, internal brane-to-brane fluxes cancel to exact 0.00 by antisymmetry, isolating the radial boundary flux $`\mathcal{S}_{\mathrm{radial}}(t)`$ as the sole source of brane probability change while global 5D unitarity holds to $`< 1.4 \times 10^{-14}`$. The raw brane-localized orbifold excitation exercises genuine nonzero edge currents ($`\max |J_{\mathrm{edge}}| = 7.57 \times 10^{-4}`$) that still satisfy exact 5D continuity to $`2.63 \times 10^{-16}`$ while trapping 98.81% of probability on the brane at beat 20. By contrast, the bare isotropic Grover walk loses 100.00% of brane probability on beat 1 on the single-cell graph ($`\mathcal{S}_{\mathrm{rad}}(0) = +1.0000`$) and 80.00% on beat 1 on the triad (24 bulk arcs out of 30 outgoing brane arcs).

---

## Test 2 Live Discrete $`D_4`$ Lattice Gas to Continuous 5D BKLS Vacuum Einstein Gravity

### Exact $`D4Q25 \to D3Q19`$ Projection and Rank-4 Isotropy

Projecting the 24 minimal $`D_4`$ roots $`(\pm1, \pm1, 0, 0)`$ (each with weight $`1/36`$) plus the rest vector $`(0, 0, 0, 0)`$ (weight $`1/3`$) orthogonally onto 3D space $`(x_1, x_2, x_3)`$ collapses pairs of $`x_0 = \pm1`$ roots onto the 6 axial vectors with exact weight $`2/36 = 1/18`$ and preserves the 12 $`x_0 = 0`$ diagonal roots with weight $`1/36`$, reproducing `D3Q19` ($`c_s^2 = 1/3`$) identically:

- **`D3Q19` (`D4Q25` projection):** weight sum err $`2.22 \times 10^{-16}`$, rank-2 isotropy err $`1.11 \times 10^{-16}`$, rank-4 $`\mathrm{SO}(3)`$ isotropy max err $`1.11 \times 10^{-16}`$, full off-diagonal shear flux support (`true`).
- **Cubic `D3Q7` control ($`w_0 = 1/4, w_1 = 1/8, c_s^2 = 1/4`$, missing $`D_4`$'s 12 diagonal links):** rank-4 isotropy fails at $`O(1)`$ ($`\max \mathrm{err} = 6.25 \times 10^{-2}`$, Frobenius err 0.28641), and every velocity vector satisfies $`c_{ai} c_{aj} = 0`$ for $`i \neq j`$, forcing the off-diagonal momentum flux tensor $`\Pi_{ij}`$ to vanish identically.

### Exact Continuous 5D BKLS Metric and Analytic Scaling Verification

On $`(t, x^1, x^2, x^3, r)`$ with cutoff hypersurface $`r = r_c`$, we evaluate the 5D BKLS metric (`arXiv:1101.2451`, Eqs. 2.13–2.23) directly:

$$ds_5^2 = -r\,dt^2 + 2\,dt\,dr + dx_i^2 - 2\left(1 - \frac{r}{r_c}\right)\left(1 + \frac{v^2 + 2P}{r_c}\right)v_i\,dx^i dt - \frac{(r - r_c)^2}{r_c}(\nabla^2 v_i)\,dx^i dt$$

$$-\,\frac{2 v_i}{r_c}\left(1 + \frac{v^2 + 2P}{2 r_c}\right)dx^i dr + \left(1 - \frac{r}{r_c}\right)\left[(v^2 + 2P)\,dt^2 + \frac{v_i v_j}{r_c}\,dx^i dx^j\right] + \frac{v^2 + 2P}{r_c}\,dt\,dr$$

At $`r = r_c`$, the induced metric is strictly flat ($`\gamma_{\mu\nu} = \mathrm{diag}(-r_c, 1, 1, 1)`$, error 0.00), the $`-((r - r_c)^2 / r_c) \nabla^2 v_i dx^i dt`$ term vanishes along with its first $`r`$-derivative so it preserves both $`\gamma_{\mu\nu}`$ and the Brown-York stress tensor $`T_{\mu\nu}^{BY}`$ while cancelling $`R_{ri}^{(3)}`$ cleanly, and the 5D Gauss-Codazzi constraints obey

$$2\sqrt{r_c}\,G_{A t} n^A = \nabla \cdot v + O(\varepsilon^4), \qquad 2 r_c^{3/2}\,G_{A i} n^A = -\big(\partial_t v_i + (v \cdot \nabla) v_i + \partial_i P - r_c \nabla^2 v_i\big) + O(\varepsilon^5)$$

Direct 5D numerical Christoffel, Ricci $`R_{AB}`$, Einstein $`G_{AB}`$, and Brown-York $`T_{\mu\nu}^{BY}`$ evaluation on the exact analytic 3D ABC-Beltrami Navier-Stokes solution ($`v = U_0 e^{-\nu k^2 t} (\sin kz + \cos ky, \sin kx + \cos kz, \sin ky + \cos kx)`$, $`P = -1/2 (|v|^2 - \langle|v|^2\rangle)`$) with $`r_c = \nu = 0.25`$ confirms exact vacuum Einstein closure through $`O(\varepsilon^3)`$:

| $`\varepsilon`$ | Flat Induced Err | $`\max \vert R_{AB}\vert`$ (all 15) | $`\vert G_{Ai} n^A\vert`$ | $`\vert G_{At} n^A\vert`$ | $`\vert R_{rt}\vert`$ | $`\vert R_{ri}\vert`$ | $`\vert R_{ti}\vert`$ | Codazzi / BY |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.04 | 0.00 | $`3.31 \times 10^{-4}`$ | $`2.48 \times 10^{-6}`$ | $`1.65 \times 10^{-6}`$ | $`2.96 \times 10^{-4}`$ | $`6.11 \times 10^{-5}`$ | $`1.77 \times 10^{-5}`$ | $`4.97 \times 10^{-6}`$ |
| 0.02 | 0.00 | $`2.03 \times 10^{-5}`$ | $`7.57 \times 10^{-8}`$ | $`7.49 \times 10^{-8}`$ | $`1.82 \times 10^{-5}`$ | $`1.87 \times 10^{-6}`$ | $`5.38 \times 10^{-7}`$ | $`1.51 \times 10^{-7}`$ |
| 0.01 | 0.00 | $`1.26 \times 10^{-6}`$ | $`2.35 \times 10^{-9}`$ | $`4.25 \times 10^{-9}`$ | $`1.13 \times 10^{-6}`$ | $`5.82 \times 10^{-8}`$ | $`1.67 \times 10^{-8}`$ | $`4.71 \times 10^{-9}`$ |

All 15 components of $`R_{AB}`$ scale cleanly as $`O(\varepsilon^4)`$ ($`p = 4.032`$ from $`0.04 \to 0.02`$ and $`p = 4.008`$ from $`0.02 \to 0.01`$), $`|G_{Ai} n^A|`$ scales cleanly as $`O(\varepsilon^5)`$ ($`32\times`$ per halving), and injecting a known nonzero Navier-Stokes violation $`E_i = -\Theta v_i`$ reproduces $`2 r_c^{3/2} G_{Ai} n^A = +\Theta v_i`$ to relative error $`4.17 \times 10^{-4}`$.

### Live Discrete Lattice Gas Plugged Into the Continuous 5D BKLS Metric

Initializing pure equilibrium populations $`f_q(x, 0) = f_q^{eq}(\rho_0 + P_0/c_s^2, v_0)`$ (zero hand-injected viscous stress) on periodic 3D boxes $`L \in \{12, 16, 24\}`$ with matched Chapman-Enskog viscosity $`\nu_{\mathrm{CE}} = r_c = 0.10`$ ($`\tau = 0.8`$ for `D3Q19`, $`\tau = 0.9`$ for `D3Q7`), running live collision-streaming beats to constant physical viscous time $`\nu k^2 t \approx 0.18`$, and evaluating both full-box Navier-Stokes / Brown-York residuals and direct 5D numerical Christoffel-Ricci-Einstein tensors on 27 generic interior lattice points yields:

| Model | $`L`$ | `Ma` | $`\Theta`$ | Beat | $`\lVert \nabla\cdot v \rVert / \lVert \nabla v \rVert`$ | $`\lVert E_i \rVert / \lVert \nu \nabla^2v \rVert`$ | $`\lVert D^\nu T_{i\nu}^{BY} \rVert / visc`$ | Direct $`5D G_n / visc`$ | Direct $`5D \max \vert R_{AB}\vert`$ | $`\lVert E_i \rVert / \lVert \Theta v \rVert`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **$`D_4/D3Q19`$ diffusive (`Re` fixed)** | 12 | 0.04 | 0.000 | 8 | $`4.01 \times 10^{-3}`$ | $`1.81 \times 10^{-2}`$ | $`2.52 \times 10^{-2}`$ | $`1.20 \times 10^{-2}`$ | $`1.31 \times 10^{-2}`$ | `-` |
| **$`D_4/D3Q19`$ diffusive (`Re` fixed)** | 16 | 0.03 | 0.000 | 12 | $`2.07 \times 10^{-3}`$ | $`9.68 \times 10^{-3}`$ | $`1.27 \times 10^{-2}`$ | $`6.09 \times 10^{-3}`$ | $`4.76 \times 10^{-3}`$ | `-` |
| **$`D_4/D3Q19`$ diffusive (`Re` fixed)** | 24 | 0.02 | 0.000 | 26 | $`1.46 \times 10^{-4}`$ | $`3.83 \times 10^{-3}`$ | $`4.16 \times 10^{-3}`$ | **$`2.01 \times 10^{-3}`$** | **$`8.92 \times 10^{-4}`$** | `-` |
| $`D_4/D3Q19`$ fixed $`Ma = 0.04`$ | 12 | 0.04 | 0.000 | 8 | $`4.01 \times 10^{-3}`$ | $`1.81 \times 10^{-2}`$ | $`2.52 \times 10^{-2}`$ | $`1.20 \times 10^{-2}`$ | $`1.31 \times 10^{-2}`$ | `-` |
| $`D_4/D3Q19`$ fixed $`Ma = 0.04`$ | 16 | 0.04 | 0.000 | 12 | $`2.77 \times 10^{-3}`$ | $`1.05 \times 10^{-2}`$ | $`1.45 \times 10^{-2}`$ | $`1.24 \times 10^{-2}`$ | $`8.53 \times 10^{-3}`$ | `-` |
| $`D_4/D3Q19`$ fixed $`Ma = 0.04`$ | 24 | 0.04 | 0.000 | 26 | $`4.17 \times 10^{-4}`$ | $`4.45 \times 10^{-3}`$ | $`4.95 \times 10^{-3}`$ | $`1.67 \times 10^{-2}`$ | $`3.61 \times 10^{-3}`$ | `-` |
| $`D_4/D3Q19`$ fixed $`Ma = 0.02`$ | 12 | 0.02 | 0.000 | 8 | $`1.99 \times 10^{-3}`$ | $`1.64 \times 10^{-2}`$ | $`2.13 \times 10^{-2}`$ | $`7.31 \times 10^{-3}`$ | $`3.22 \times 10^{-3}`$ | `-` |
| $`D_4/D3Q19`$ fixed $`Ma = 0.02`$ | 16 | 0.02 | 0.000 | 12 | $`1.37 \times 10^{-3}`$ | $`9.08 \times 10^{-3}`$ | $`1.12 \times 10^{-2}`$ | $`4.07 \times 10^{-3}`$ | $`2.10 \times 10^{-3}`$ | `-` |
| $`D_4/D3Q19`$ fixed $`Ma = 0.02`$ | 24 | 0.02 | 0.000 | 26 | $`1.46 \times 10^{-4}`$ | $`3.83 \times 10^{-3}`$ | $`4.16 \times 10^{-3}`$ | $`2.01 \times 10^{-3}`$ | $`8.92 \times 10^{-4}`$ | `-` |
| **Neg Control 1: Cubic `D3Q7`** | 12 | 0.02 | 0.000 | 8 | $`2.72 \times 10^{-3}`$ | 1.02 | 1.01 | **1.01** | $`3.87 \times 10^{-3}`$ | `-` |
| **Neg Control 1: Cubic `D3Q7`** | 16 | 0.02 | 0.000 | 12 | $`3.27 \times 10^{-3}`$ | 1.03 | 1.03 | **1.02** | $`2.31 \times 10^{-3}`$ | `-` |
| **Neg Control 1: Cubic `D3Q7`** | 24 | 0.02 | 0.000 | 26 | $`1.66 \times 10^{-2}`$ | 1.07 | 1.09 | **1.07** | $`9.24 \times 10^{-4}`$ | `-` |
| **Neg Control 2: Damped $`-\Theta v`$** | 12 | 0.02 | 0.005 | 8 | $`2.30 \times 10^{-3}`$ | 0.196 | 0.200 | 0.165 | $`2.98 \times 10^{-3}`$ | 1.0739 |
| **Neg Control 2: Damped $`-\Theta v`$** | 12 | 0.02 | 0.010 | 8 | $`2.60 \times 10^{-3}`$ | 0.377 | 0.381 | 0.333 | $`2.75 \times 10^{-3}`$ | 1.0319 |
| **Neg Control 2: Damped $`-\Theta v`$** | 16 | 0.02 | 0.010 | 12 | $`2.08 \times 10^{-3}`$ | 0.654 | 0.656 | 0.619 | $`1.65 \times 10^{-3}`$ | 1.0081 |
| **Neg Control 2: Damped $`-\Theta v`$** | 24 | 0.02 | 0.010 | 26 | $`2.72 \times 10^{-4}`$ | 1.46 | 1.46 | **1.43** | $`5.29 \times 10^{-4}`$ | 1.0020 |
| **Neg Control 2: Damped $`-\Theta v`$** | 16 | 0.02 | 0.020 | 12 | $`2.70 \times 10^{-3}`$ | 1.30 | 1.30 | 1.23 | $`1.30 \times 10^{-3}`$ | 1.0046 |

Three decisive physical conclusions emerge directly from the live simulation data:

1. **Exact diffusive BKLS convergence on $`D_4`$ (`D3Q19`):** Under exact BKLS hydrodynamic scaling ($`Ma \propto L^{-1}`$, fixed Reynolds number), the Navier-Stokes residual drops $`4.73\times`$ ($`1.81\% \to 0.38\%`$), the direct 5D Gauss-Codazzi Einstein constraint drops $`5.97\times`$ ($`1.20\% \to 0.20\%`$), and the maximum of all 15 5D Ricci components drops $`14.7\times`$ ($`1.31 \times 10^{-2} \to 8.92 \times 10^{-4}`$, tracking $`O(L^{-4})`$). Holding $`Ma = 0.04`$ fixed while increasing $`L`$ honestly exposes the $`O(\varepsilon^5)`$ finite-boost relativistic cutoff term $`\propto v^2 / (r_c^2 k) \propto Ma^2 L`$ ($`5D G_n / visc \approx 1.67\%`$ at $`L = 24, Ma = 0.04`$), which immediately drops $`8.3\times`$ to 0.20% when `Ma` halves to 0.02.
2. **Failure of cubic `D3Q7`:** Removing $`D_4`$'s 12 diagonal roots destroys rank-4 isotropy and eliminates off-diagonal shear stress, freezing the 5D Einstein momentum constraint violation at 101%–107% of the viscous scale across all $`L`$.
3. **Obstruction of $`-\Theta v`$ linear friction:** Injecting wavelength-independent damping $`-\Theta v`$ forces a non-vanishing 5D bulk Einstein violation $`2 r_c^{3/2} G_{Ai} n^A = +\Theta v_i`$ ($`\lVert E_i \rVert / \lVert \Theta v \rVert = 1.0020`$ at $`L = 24`$). Because viscous forces decay as $`O(L^{-2})`$ while $`-\Theta v`$ remains $`O(1)`$, the normalized 5D Einstein violation grows monotonically as $`O(L^2)`$ ($`0.333 \to 0.619 \to 1.43`$ from $`L = 12 \to 16 \to 24`$), proving that vacuum 5D Einstein closure forces $`\Theta = 0`$.

---

## Test 3 Fractal $`\pi = 1 + i`$ $`D_4`$ Wavelet Balance and Harmonic Boundary Trace Conditioning

### Exact $`\pi = 1 + i`$ $`D_4`$ 4-to-1 Wavelet Decimation and Multi-Scale Cochain Intertwining

Representing $`D_4`$ via left multiplication by the Hurwitz prime $`\pi = 1 + i`$ defines the integer similitude $`M_\pi = \mathrm{diag}([[1, -1], [1, 1]], [[1, -1], [1, 1]])`$ satisfying $`M_\pi^T M_\pi = 2 I_4`$ ($`error = 0`$), $`\det(M_\pi) = 4`$, $`\pi D_4 = \{y \in D_4 : y_0 \equiv y_1 \equiv y_2 \equiv y_3 (mod 2)\}`$, and $`\pi^2 D_4 = 2 D_4`$. On the periodic $`L = 4`$ torus $`D_4 / 4 \mathbb{Z}^4`$, this yields an exact self-similar tower of $`128 \to 32 \to 8`$ sites partitioned into 4-point cosets $`D_4 / \pi D_4 \cong \mathbb{Z}_2 \times \mathbb{Z}_2`$.

Defining the isometric restriction $`(Q_{0,\pi} \psi)(Y) = 1/2 \sum_{c=0}^3 \psi(Y + r_c)`$, orthogonal projection $`R_\pi = Q_{0,\pi}^T Q_{0,\pi}`$, and detail operator $`D_\pi = I - R_\pi`$ gives exact idempotence (0.00), exact orthogonality ($`\max |R_\pi D_\pi \psi| = 1.11 \times 10^{-16}`$), and exact Parseval energy conservation $`\lVert \psi \rVert^2 = \lVert R_\pi \psi \rVert^2 + \lVert D_\pi \psi \rVert^2`$ (and 4-channel Walsh-Hadamard Parseval sum) to $`\le 4.26 \times 10^{-14}`$ across smooth, checkerboard UV, localized delta, and mixed test states.

Every minimal coarse vector $`\pi e`$ (24 vectors of length 2) decomposes into exactly 6 symmetric 2-step fine $`D_4`$ root paths $`a_m + b_m = \pi e`$. Defining the edge-cochain restriction $`Q_{1,\pi}`$ by averaging those 6 two-step path integrals over all 4 cosets with geometric scale factor `1 / (2√2)` satisfies exact telescoping cochain intertwining across both scales:

- Scale 1 ($`D_4 \to \pi D_4`$, $`3{,}072 \to 768`$ directed edges): $`\max |Q_{1,\pi} d_0 f - (1/\sqrt{2}) d_0^{(\pi)} Q_{0,\pi} f| = 1.11 \times 10^{-15}`$
- Scale 2 ($`\pi D_4 \to 2 D_4`$, $`768 \to 192`$ directed edges): $`\max |Q_{1,\pi}^{(2)} d_0^{(\pi)} F - (1/\sqrt{2}) d_0^{(2)} Q_{0,\pi}^{(2)} F| = 4.44 \times 10^{-16}`$
- Two-step composition ($`D_4 \to 2 D_4`$): $`\max |Q_{1,\pi}^{(2)} Q_{1,\pi} d_0 f - (1/2) d_0^{(2)} Q_{0,\pi}^{(2)} Q_{0,\pi} f| = 5.55 \times 10^{-16}`$

### Scale-Neutral $`V^{-1/2} \leftrightarrow \alpha_c = 1/2 \ln b`$ and Harmonic Boundary Trace Conditioning $`R_\partial`$

The $`L^2`$-unitary wavelet amplitude factor $`V^{-1/2} = 4^{-1/2} = 0.5000 = e^{-\alpha_c}`$ ($`\alpha_c = 1/2 \ln 4 = 0.6931`$) is the exact Euclidean fractal counterpart of the curved 5D $`\{3, 3, 3, 4, 3\}`$ hyperbolic branching neutrality threshold $`b^{-1/2} = 14.70^{-1/2} = 0.2608`$ ($`1/2 \ln b = 1.3439`$ per shell, or $`1/2 h_{\mathrm{eff}} = 2.2129`$ per proper hyperbolic unit length $`y`$).

Computing the exact discrete harmonic Poisson map $`M = L_{II}^{-1} (-L_{I,\partial}) : \mathbb{R}^{|\partial B|} \to \mathbb{R}^{|I|}`$ via Cholesky factorization and exact Jacobi diagonalization of $`M M^T`$ exposes an exact algebraic rank identity: because $`-L_{I,\partial}`$ couples only the penultimate shell $`S_{D-1}`$ to $`\partial B`$, every ball has exact harmonic-subspace rank $`rank(M) = |S_{D-1}|`$ while the remaining $`|I| - |S_{D-1}| = |B_{D-2}|`$ eigenvalues of $`M M^T`$ are exact zeros ($`\le 7.0 \times 10^{-17}`$, reflecting the discrete harmonic maximum principle on deep interior cells). Comparing the positive harmonic-subspace ratio $`R_\partial(+) = \sigma_{\mathrm{min},+}(M) / \sigma_{\mathrm{max}}(M)`$ and the full-row-rank deep shell-1 recoverability $`S1_{R,d} = \sigma_{\mathrm{min}}(M_{S_1 \leftarrow \partial B}) / \sigma_{\mathrm{max}}(M_{S_1 \leftarrow \partial B})`$ across all 8 balls yields:

| Ball Family | `D / R` | $`\vert B\vert`$ | $`\vert I\vert`$ | $`\vert \partial B\vert`$ | $`\vert \partial B\vert / \vert B\vert`$ | $`\lambda_{\mathrm{min}}(L_{II})`$ | `rank(M)` | $`\max Zero Ev`$ | $`\sigma_{\mathrm{max}}`$ | $`\sigma_{\mathrm{min},+}`$ | $`R_\partial(+)`$ | $`S1_{R,d}`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 5D $`\{3,3,3,4,3\}`$ half-space | 1 | 9 | 1 | 8 | 0.8889 | 8.0000 | 1 | 0.0 | 0.3536 | $`3.54 \times 10^{-1}`$ | 1.000 | 1.000 |
| 5D $`\{3,3,3,4,3\}`$ half-space | 2 | 119 | 9 | 110 | 0.9244 | 7.1849 | 8 | $`1.4 \times 10^{-17}`$ | 0.3315 | $`1.57 \times 10^{-1}`$ | 0.473 | 0.502 |
| 5D $`\{3,3,3,4,3\}`$ half-space | 3 | 1,736 | 119 | 1,617 | 0.9315 | 7.0457 | 110 | $`7.0 \times 10^{-17}`$ | 0.3286 | $`1.02 \times 10^{-1}`$ | **0.312** | **0.416** |
| 5D $`\{3,3,3,4,3\}`$ full ball | 1 | 33 | 1 | 32 | 0.9697 | 32.0000 | 1 | 0.0 | 0.1768 | $`1.77 \times 10^{-1}`$ | 1.000 | 1.000 |
| **5D $`\{3,3,3,4,3\}`$ full ball** | **2** | **625** | **33** | **592** | **0.9472** | **23.3153** | **32** | $`4.0 \times 10^{-17}`$ | 0.2923 | $`1.08 \times 10^{-1}`$ | **0.370** | **0.376** |
| Flat Euclidean $`D_4`$ ball | 1 | 25 | 1 | 24 | 0.9600 | 24.0000 | 1 | 0.0 | 0.2041 | $`2.04 \times 10^{-1}`$ | 1.000 | 1.000 |
| Flat Euclidean $`D_4`$ ball | 2 | 169 | 25 | 144 | 0.8521 | 13.6754 | 24 | $`3.3 \times 10^{-17}`$ | 0.4953 | $`7.99 \times 10^{-2}`$ | 0.161 | 0.165 |
| **Flat Euclidean $`D_4`$ ball** | **3** | **625** | **169** | **456** | **0.7296** | **7.1487** | **144** | $`3.4 \times 10^{-17}`$ | 0.7057 | $`5.01 \times 10^{-2}`$ | **0.0710** | **0.0496** |

At exact equal cell count (625 cells: full 5D hyperbolic $`D = 2`$ versus flat $`D_4`$ $`R = 3`$), hyperbolic exponential boundary dominance (94.72% vs 72.96%) sustains a $`3.26\times`$ higher Dirichlet Laplacian spectral gap (23.32 vs 7.15), a $`5.21\times`$ better harmonic-subspace boundary trace condition ratio $`R_\partial(+)`$ (0.370 vs 0.0710), and a $`7.58\times`$ better deep shell-1 recoverability (0.376 vs 0.0496). Even at $`2.78\times`$ larger total volume (1,736 cells in the 3-shell half-space ball), the curved 5D geometry retains an $`O(1)`$ spectral gap (7.05) and $`4.39\times`$ to $`8.39\times`$ stronger recoverability than the 625-cell flat Euclidean $`D_4`$ ball whose gap and recoverability decay monotonically with radius.
