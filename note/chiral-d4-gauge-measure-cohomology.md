# Chiral Gauge Measure Cohomology and Non-Abelian Obstructions on the Four-Dimensional $D_4$ Lattice

## Scope and Executive Summary

This note records the analytical derivations, compiled pure-Rust numerical results (`code/compute/physics/chiral-d4-gauge-measure-cohomology-rust/`, full dataset `code/compute/physics/chiral-d4-gauge-measure-cohomology-rust/data/results-full.json` with `sha256 = 3da251256c91a0bf7a20e72029210b0ff80799d8fa326e2924bd7ede2bda3c36`, smoke dataset `code/compute/physics/chiral-d4-gauge-measure-cohomology-rust/data/results-smoke.json` with `sha256 = 287c02fd70e00e5f43c932c4dfda3795ce1324dd316115ca243e990c649421fd`), independent TypeScript verification (`test/verify/chiral-d4-gauge-measure-cohomology-lab.ts`, `3,353` deterministic assertions `indep=2706, smoke=302, full=302, cross=37, lean=6` plus `20/20` mutants killed), custom-axiom-free Lean `4.35.0` formalization (`code/proof/Vibe/ChiralD4GaugeMeasureCohomology.lean`), and companion monograph (`text/0060-chiral-d4-gauge-measure-cohomology/paper.pdf`) comparing explicit chiral fermion measure currents, nonlocal discrete torus Hodge projections, nonzero topological sectors, and non-Abelian obstructions on four-dimensional $D_4$ versus hypercubic $\mathbb{Z}^4$:

1. **Abelian Measure Current, Nonlocal Torus Hodge Projection, Admissible-to-Haar Sweep, and $W(F_4)$ Isotropy.** On strictly simple quotient tori at matched site count ($V = 81$ sites, ambient Dirac-metric four-volume $2V = 162$ on $D_4$ versus $V = 81$ on $\mathbb{Z}^4$ under continuum normalization since $\det(D_4) = 2$ and $\det(\mathbb{Z}^4) = 1$: $D_4 / (3 D_4)$ with $24$ distinct nearest neighbors and $2{,}592$ triangular plaquettes versus $\mathbb{Z}^4 / (3 \mathbb{Z}^4)$ with $8$ neighbors and $486$ square plaquettes) and two-dimensional $\mathbb{Z}^2$ ($4 \times 4$, $V = 16$), the overlap kernel $H_W = \gamma_5(D_W - m_0)$ passes all dual-method identity audits (Ginsparg--Wilson $\le 1.21 \times 10^{-13}$, projector idempotence $\le 2.96 \times 10^{-14}$, polar versus eigendecomposition sign $\le 1.16 \times 10^{-13}$, LU versus Householder QR phase $\le 1.07 \times 10^{-13}$, Daleckii--Krein versus central FD $\le 4.29 \times 10^{-10}$, $\mathrm{GL}_{12}$ versus $\mathrm{GL}_8$ $\le 1.39 \times 10^{-17}$, integrability $\le 2.01 \times 10^{-10}$, gauge-curvature identity $\le 1.36 \times 10^{-15}$). Solving the discrete torus graph Poisson equation $(L\phi)(x) = \bar{A}(x)$ defines the scalar counterterm $K(U) = \int_0^1 ds \sum_l A_l (d L^{-1} A(U_s))_l$ and $j_\eta^{\mathrm{coh}} = j_\eta^{\mathrm{hom}} + \delta_\eta K$, which preserves exact integrability ($d_{\mathcal{U}}(\delta K) = 0$) and cancels anomaly-free Abelian gauge-orbit variations (where $\delta_\alpha A(U_s) = 0$ collapses $\delta_{\delta_\alpha U} K$ to $\sum_l k_l (d\alpha)_l$) to $4.44 \times 10^{-16}$ (2D $3$--$4$--$5$--$0$), $1.78 \times 10^{-15}$ (4D $D_4$ SM $16_L$), and $4.44 \times 10^{-16}$ (4D $\mathbb{Z}^4$ SM $16_L$). Inverting the torus graph Laplacian $L^{-1}$ is globally nonlocal ($O(|x - y|^{-2})$ in 4D), distinct from L{\"u}scher's exponentially local lattice Poincar{\'e} lemma (open on $D_4$). Inside $Q = 0$, $\sum_x A_f(x; U_s) = -q_f Q_f = 0$ holds identically per species even for anomalous multiplets, so the refusal of anomalous $3$--$4$--$4$--$0$ ($Q = +1$ gate $-9$), SM $15_L$ ($+216$), and single-Weyl controls ($-216$) in Table 1 is enforced by the analytic $Q = +1$ global anomaly-cancellation gate ($\sum \chi_f q_f^2$ in 2D or $\sum \chi_f q_f^3$ in 4D), whereas the live numerical torus zero-mode obstruction activates directly inside $Q = +1$. Across the flux-matched admissible-to-rough-Haar sweep ($\varepsilon_{D_4} = (\sqrt{3}/2)\,\varepsilon_{\mathbb{Z}^4}$, $8$ ensembles per lattice, $0$ crossings at sampled $\mathrm{GL}_8$ nodes), $D_4$ suppresses Landau-gauge raw polar-frame determinant phase RMS $|\Phi_{\mathrm{raw}}(U)|_{\mathrm{RMS}}$ (independent of $\alpha$) by $14.7\times$ ($\varepsilon_{\mathbb{Z}^4} = 0.10$) and $28.4\times$--$53.6\times$ ($\varepsilon_{\mathbb{Z}^4} \in [0.30, 1.80]$), while raw polar-frame gauge-orbit variation $|\Delta_\alpha \Phi_{\mathrm{raw}}|_{\mathrm{RMS}}$ ($\propto |\alpha| \sim 0.05$) has $\mathbb{Z}^4 / D_4 = 0.54\times$ at $\varepsilon_{\mathbb{Z}^4} = 0.10$ ($D_4$ is $1.87\times$ larger), $1.53\times$--$3.25\times$ across $\varepsilon_{\mathbb{Z}^4} \in [0.30, 1.80]$, and $0.28\times$ on rough Haar. Throughout $\varepsilon_{\mathbb{Z}^4} \in [0.10, 1.80]$, $D_4$ maintains a wider spectral gap ($0.5494$ versus $0.3583$ at $\varepsilon_{\mathbb{Z}^4} = 1.80$), yielding a fixed-order $\mathrm{GL}_8$ radial-homotopy quadrature stability margin of $2.33 \times 10^{-14}$ versus $2.47 \times 10^{-9}$ ($106{,}058\times$, since the exact analytic orbit difference vanishes on every gapped configuration) before reversing on uncontrolled rough Haar links ($\min|H_W| = 0.2566$ versus $0.3962$, $\mathrm{GL}_8$ residual $1.39 \times 10^{-2}$ versus $2.84 \times 10^{-3}$). Exact $W(F_4)$ rank-$4$ tensor isotropy ($12 : 4 = 3 : 1$ versus $2 : 0$, diagonal-matched isotropic residual $0$ versus $2/3$) and threefold Wilson bandwidth compression ($8/3$ versus $8$, ninefold above the doubler floor $2$, on-site diagonal shift ratio $1/3$ at $r_W = m_0 = 1$) shift momentum-space dispersion anisotropy from $O(a^2)$ (slope $1.981$) to $O(a^4)$ (slope $3.957$), reaching $801.9\times$ suppression at $p = 0.15$ with exact axis-diagonal triality to $\le 6.67 \times 10^{-16}$ and $2.62\times$ real-space SM $16_L$ anomaly-density RMS suppression on $V = 81$.
2. **Nonzero Topological Sectors ($Q = +1, +2$ $\mathrm{U}(1)$ and $Q = \pm 1$ Quaternionic Hopf $\mathrm{SU}(2)$ Instantons).** In sector $Q = \tfrac{1}{2}\mathrm{Tr}(\mathrm{sgn}(H_W))$, chiral projector ranks split asymmetrically as $n/2 \pm Q$, requiring sector-pinned homotopy currents anchored at $U_0^{(Q)}$. Constant-flux $\mathrm{U}(1)$ sectors on $L = 2$-axis boxes at $m_0 = 1.0$ resolve both $Q = +1$ and $Q = +2$ on $D_4\,[4,2,4,2]$ ($V = 32$, $\min|H_W|_0 = 0.3504, 0.1139$, single-ray bisected per-link $\delta_{\max} = 0.7109, 0.4075$, integrability $\le 9.54 \times 10^{-13}$), whereas $\mathbb{Z}^4$ requires $V = 64$ for $Q = +1$ ($\min|H_W|_0 = 0.2736$, $1.28\times$ smaller gap, $\delta_{\max} = 0.4130$) and $V = 128$ ($4\times$ more sites) for $Q = +2$ ($\delta_{\max} = 0.3742$). On strictly simple quotient tori at matched site count ($V = 81$ sites, ambient Dirac-metric four-volume $162$ on $D_4$ versus $81$ on $\mathbb{Z}^4$), conformal quaternionic Hopf $\mathrm{SU}(2)$ instantons are scanned at $m_0 = 1.0$ over an explicit asymmetric grid ($8$ candidates over $2$ centers and $4$ $(\rho, r_{\mathrm{cut}})$ pairs on $D_4$ versus $5$ candidates at $1$ center and fixed $r_{\mathrm{cut}} = 1.45$ on $\mathbb{Z}^4$): across this tested stereographic Hopf-pullback grid, $D_4 / (3 D_4)$ resolves $Q = +1$ while $\mathbb{Z}^4 / (3 \mathbb{Z}^4)$ remains at $\max|Q| = 0$ (reflecting both the $2\times$ Dirac-metric four-volume and the upper Wilson band $[2, 8]$, without claiming $\mathbb{Z}^4$ cannot support $Q = +1$ under other constructions). At matched $m_0 = 1.5$, $D_4$ widens the coordinate-free instanton spectral gap by $1.64\times$ ($0.3683$ versus $0.2246$) and the perturbed homotopy path gap by $1.70\times$ ($0.3563$ versus $0.2092$), while the $2.39\times$ single-ray bisected per-link perturbation distance $\delta_{\max}$ ($1.0668$ versus $0.4463$) includes a $2\sqrt{2} \approx 2.83\times$ smaller per-site operator norm $\|\Delta H_W\|$ per unit link noise on $D_4$ ($\sqrt{24(1/12)^2(1+2)} = \sqrt{0.5}$ versus $\sqrt{8(1/2)^2(1+1)} = 2$ on $\mathbb{Z}^4$). Inside $Q = +1$, the live numerical torus zero-mode obstruction activates directly, and nonlocal sector-relative $\mathrm{U}(1)_Y$ Hodge projection reduces SM $16_L$ orbit variation to $6.66 \times 10^{-15}$ on $D_4$ ($8.88 \times 10^{-16}$ on $\mathbb{Z}^4$) against exact global anomaly $0.750000$ (inhomogeneous $1.22 \times 10^{-3}$) on anomalous $14$-Weyl and $2.54 \times 10^{-5}$ on SM $15_L$.
3. **Non-Abelian $\mathrm{SU}(2)_L \times \mathrm{U}(1)_Y$ Obstructions, Direct Spatial Locality, and Bare Parallel-Transport $\pi_4(\mathrm{SU}(2))$ Deformation.** Pure $\mathrm{SU}(2)_L$ ($\varepsilon = 0$) satisfies exact $W_8$ real structure ($\max|\mathrm{Im}| = 6.94 \times 10^{-18}$ on $D_4$, $0.0$ on $\mathbb{Z}^4$) with vanishing orbit defect ($\le 9.60 \times 10^{-16}$). Turning on hypercharge $\varepsilon A_Y$ in a single-configuration ($N = 1$), fixed-link-amplitude (not flux-area-matched) comparison at matched site count $V = 32$ on $L = 2$-axis tori containing two-cycle wraparounds ($D_4\,[4,2,4,2]$ versus $\mathbb{Z}^4\,[4,2,2,2]$) breaks $W_8$ real structure (integrability held to $\le 6.02 \times 10^{-14}$) and exposes a strictly nonzero finite-$a$ orbit defect scaling as $O(\varepsilon^3)$ on SM $16_L$ (slope $2.9995$ on $D_4$, $2.9974$ on $\mathbb{Z}^4$, single-background ratio $8.19\times$--$8.23\times$ smaller on $D_4$) contrasted against linear $O(\varepsilon^1)$ scaling on anomalous $14$-Weyl (slope $1.0000$ on $D_4$, $0.9998$ on $\mathbb{Z}^4$, $2.0\times$ larger on $D_4$ on the same background). Direct spatial locality profiles computed via the exact integrability shortcut (FD spot-checked to $\le 4.91 \times 10^{-6}$) measure $r$ on $D_4$ in unit nearest-neighbor bond lengths ($|e_i|/\sqrt{2} = 1$, $3$ shells $d \in \{0, 1, 2\}$) versus unit Dirac-operator coordinates on $\mathbb{Z}^4$ ($d_{\max} = 4$): in $\sqrt{2}$-rescaled Dirac-operator coordinates, $\xi_{\partial j/\partial U} = 2.107$ versus $3.456$ and $\xi_\Omega = 3.010$ versus $2.136$ on Abelian $V = 81$, and $\xi_{\partial j/\partial U} = 1.044$ versus $1.394$ and $\xi_\Omega = 1.000$ versus $0.976$ on electroweak $V = 32$, with $10.3\%$--$47.7\%$ far-shell tails on these small tori. On $D_4 / (3 D_4)$ alone ($V = 81$, $m_0 = 1.8$, $M = 10$ geodesic steps, $\min|H_W| = 0.0408$, no $\mathbb{Z}^4$ $\pi_4$ run), the bare Berry parallel-transport $\pi_4(\mathrm{SU}(2))$ holonomy $H_{\mathrm{PT}}(g_1; q_Y)$ without measure-current subtraction on $P_- = \tfrac{1}{2}(I - S)$ (complex conjugate of $P_+$ with identical $\mathbb{Z}_2$ parity and $|\mathrm{Im}(H_{\mathrm{PT}})|$) yields exact $H_{\mathrm{PT}} = -1$ at $g_1 = 0$ for a single doublet ($1.58 \times 10^{-11}$ error), $H_{\mathrm{PT}} = +1$ for SM $4$-doublet ($6.34 \times 10^{-11}$), and $H_{\mathrm{PT}} = +1$ for the Hopf-ablated control evaluated at $g_1 = 0$ ($2.79 \times 10^{-11}$). Turning on $g_1 \in \{0.05, 0.15, 0.30\}$ produces odd $g_1$-parity Berry phase expansion yielding linear $O(g_1^1)$ drift for a single doublet (slope $1.0000$, $4.359 \times 10^{-3}$ at $g_1 = 0.30$) versus uncompensated $O(g_1^3)$ Berry drift for SM $4$-doublet driven by $\sum_{\mathrm{dbl}} (6Y)^3 = 3(+1)^3 + (-3)^3 = -24 \neq 0$ (slope $3.0219$, $4.803 \times 10^{-7}$ at $g_1 = 0.30$, $9{,}076\times$ smaller than one doublet on $D_4$ alone, requiring a consistent non-Abelian measure current $j_\eta$ to cancel rather than being purely a finite-$a$ artifact).

**Explicit Open Scope Boundaries.** This work does **not** prove the existence or non-existence of an infinite-volume ($L \to \infty$) or continuum ($a \to 0^+$) local non-Abelian chiral lattice gauge measure across all rough gauge orbits, an analytic admissibility threshold $\varepsilon_c(D_4)$ guaranteeing strict positivity of $H_W^2$ on arbitrary rough ensembles, or nonperturbative exponential locality of the radial homotopy current or torus Laplacian inverse $L^{-1}$ in infinite volume. The globally nonlocal torus Hodge counterterm applies to finite-volume anomaly-free Abelian orbits (including $\mathrm{U}(1)_Y$ inside a fixed $Q = +1$ instanton), while non-Abelian $\mathrm{SU}(2)_L \times \mathrm{U}(1)_Y$ exhibits a genuine nonzero finite-$a$ $O(\varepsilon^3)$ orbit obstruction on both $D_4$ and $\mathbb{Z}^4$ and an uncompensated $O(g_1^3)$ bare parallel-transport Witten holonomy drift on $D_4$.

---

## Abelian Measure

### Exact Algebraic Identities and Bandwidth Compression

For $H_W(U) = \gamma_5(D_W(U) - m_0)$, $S = \mathrm{sgn}(H_W)$, $D_{\mathrm{ov}} = I + \gamma_5 S$, and $P = \tfrac{1}{2}(I + S)$, the Berry curvature $2$-form $\Omega(P; X, Y) = i\mathrm{Tr}(P(X Y - Y X))$ and gauge tangent $\delta_\alpha P = i(\alpha P - P\alpha)$ obey exact off-diagonal tangent sandwiches $P\, dP\, P = 0$, $(I - P)\, dP\, (I - P) = 0$, the gauge-curvature commutator identity $\Omega(P; \delta_\alpha P, dP) = \mathrm{Tr}(\alpha\, dP)$, exact Bianchi closedness $d\Omega = 0$, and the radial homotopy identity $A_\alpha(U) - j_{\delta_\alpha U}^{\mathrm{hom}}(U) = \int_0^1 ds\, A_\alpha(U_s)$. On $D_4$, the $24$ nearest-neighbor vectors $\pm \hat{e}_\mu \pm \hat{e}_\nu$ ($\mu < \nu$) satisfy exact rank-$2$ ($12\delta_{\mu\nu}$) and rank-$4$ ($4(\delta_{\mu\nu}\delta_{\rho\sigma} + \delta_{\mu\rho}\delta_{\nu\sigma} + \delta_{\mu\sigma}\delta_{\nu\rho})$, $12 : 4 = 3 : 1$, diagonal-matched isotropic tensor residual $0$ versus $2/3$ on $\mathbb{Z}^4$) isotropy, compress the Wilson Brillouin-zone bandwidth to $[0, 8/3]$ versus $[0, 8]$ on $\mathbb{Z}^4$ ($3\times$ total, $9\times$ above the doubler floor $2$), and set the on-site diagonal shift ratio of $H_W = \gamma_5(D_W - m_0)$ to $(2 r_W - m_0) / (4 r_W - m_0) = 1/3$ at $(r_W, m_0) = (1, 1)$.

#### Base Dual-Method Identity Audit (`mode = full`)

In $Q = 0$, $\sum_x A_f(x; U_s) = -q_f Q_f = 0$ holds identically per species even for anomalous multiplets, so the fail-closed refusal of anomalous `3-4-4-0`, SM `15_L`, and single-Weyl controls below is enforced by the analytic $Q = +1$ global anomaly-cancellation gate ($\sum \chi_f q_f^2$ in 2D or $\sum \chi_f q_f^3$ in 4D).

| Audit Quantity | 2D $\mathbb{Z}^2$ ($4 \times 4$, $\dim = 32$) | 4D $D_4/(3 D_4)$ ($V = 81$, $\dim = 324$) | 4D $\mathbb{Z}^4/(3 \mathbb{Z}^4)$ ($V = 81$, $\dim = 324$) |
| :--- | ---: | ---: | ---: |
| Ginsparg--Wilson error | `2.64e-14` | `1.20e-13` | `1.18e-13` |
| Projector idempotence / Hermiticity | `6.60e-15` / `2.46e-16` | `2.95e-14` / `1.54e-15` | `2.87e-14` / `1.36e-15` |
| Polar vs Eig $\mathrm{sgn}(H_W)$ | `1.50e-14` | `1.16e-13` | `6.84e-14` |
| LU vs QR log-det / phase | `3.55e-15` / `1.42e-14` | `1.42e-14` / `6.39e-14` | `2.84e-14` / `1.07e-13` |
| Daleckii--Krein vs central FD | `2.96e-10` | `4.20e-10` | `4.28e-10` |
| $\mathrm{GL}_{12}$ vs $\mathrm{GL}_8$ homotopy max diff | `1.39e-17` | `3.59e-18` | `1.37e-17` |
| Integrability curvature defect | `2.00e-10` | `6.01e-11` | `2.01e-10` |
| Projector gauge-curvature identity | `2.22e-16` | `8.61e-16` | `1.35e-15` |
| Anomaly-free raw / homotopy | `7.03e-6` / `1.20e-5` | `2.23e-7` / `7.94e-9` | `3.85e-8` / `5.12e-8` |
| Anomaly-free Hodge cohomology / Poisson residual | `4.44e-16` / `4.08e-16` | `1.78e-15` / `2.81e-16` | `4.44e-16` / `1.15e-15` |
| Anomalous control (`3-4-4-0` / SM `15_L`) hom / $Q=1$ gate | `2.68e-3` / `-9` (refused) | `9.83e-6` / `+216` (refused) | `1.79e-5` / `+216` (refused) |
| Single Weyl (`q=3`, `6Y=6`) hom / $Q=1$ gate | `2.68e-3` / `-9` (refused) | `9.82e-6` / `-216` (refused) | `1.79e-5` / `-216` (refused) |

#### Flux-Matched Admissible-to-Rough-Haar Sweep at Matched Site Count $V = 81$ ($8$ Samples / Lattice, $0$ Crossings at Sampled $\mathrm{GL}_8$ Nodes)

Phase columns report Landau-gauge polar-frame determinant phase RMS $|\Phi_{\mathrm{raw}}(U)|_{\mathrm{RMS}}$ (`raw_polar_sm16_rms`, independent of $\alpha$), Orbit columns report raw polar-frame gauge-orbit variation $|\Delta_\alpha \Phi_{\mathrm{raw}}|_{\mathrm{RMS}}$ (`raw_orbit_variation_rms`, $\propto |\alpha| \sim 0.05$), and $\mathrm{GL}_8$ columns report the fixed-order $\mathrm{GL}_8$ radial-homotopy quadrature stability margin under nonlocal torus Hodge projection (since the exact analytic orbit difference vanishes on every gapped configuration).

| Regime | $\varepsilon_{D_4}$ | $D_4$ Phase | $\mathbb{Z}^4$ Phase | Phase $\frac{\mathbb{Z}^4}{D_4}$ | $D_4$ Raw Orbit | $\mathbb{Z}^4$ Raw Orbit | Orbit $\frac{\mathbb{Z}^4}{D_4}$ | $D_4$ $\mathrm{GL}_8$ | $\mathbb{Z}^4$ $\mathrm{GL}_8$ | $\mathrm{GL}_8$ $\frac{\mathbb{Z}^4}{D_4}$ | $\min|H_W|_{D_4}$ | $\min|H_W|_{\mathbb{Z}^4}$ |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `adm_0.10` | `0.0866` | `3.435e-10` | `5.053e-9` | `14.71×` | `6.286e-8` | `3.365e-8` | `0.54×` | `3.400e-15` | `1.923e-15` | `0.57×` | `0.9910` | `0.9800` |
| `adm_0.30` | `0.2598` | `6.954e-8` | `2.011e-6` | `28.91×` | `2.555e-7` | `3.902e-7` | `1.53×` | `1.961e-15` | `2.329e-15` | `1.19×` | `0.9619` | `0.9536` |
| `adm_0.60` | `0.5196` | `1.335e-6` | `7.153e-5` | `53.57×` | `1.517e-6` | `4.934e-6` | `3.25×` | `3.144e-15` | `2.787e-15` | `0.89×` | `0.8987` | `0.8677` |
| `adm_0.80` | `0.6928` | `8.450e-6` | `3.748e-4` | `44.35×` | `6.067e-6` | `1.402e-5` | `2.31×` | `3.148e-15` | `3.271e-15` | `1.04×` | `0.8522` | `0.7956` |
| `near_crit_1.40` | `1.2124` | `1.779e-4` | `5.712e-3` | `32.11×` | `3.635e-5` | `1.101e-4` | `3.03×` | `9.679e-16` | `4.018e-13` | `415.2×` | `0.6835` | `0.6177` |
| `near_crit_1.80` | `1.5588` | `4.002e-4` | `1.135e-2` | `28.37×` | `1.362e-4` | `4.100e-4` | `3.01×` | `2.332e-14` | `2.473e-9` | `106,058×` | `0.5494` | `0.3583` |
| `rough_haar_inf` | `null` | `2.282e-2` | `1.350e-2` | `0.59×` | `3.618e-3` | `1.026e-3` | `0.28×` | `1.390e-2` | `2.839e-3` | `0.20×` | `0.2566` | `0.3962` |

#### $W(F_4)$ Momentum-Space Rotational Isotropy Scaling ($p = 0.15..0.60$)

Real-space flux-matched $V = 81$ SM $16_L$ local anomaly density RMS ($\varepsilon_{\mathbb{Z}^4} = 0.25$): `4.989e-7` on $D_4$ versus `1.306e-6` on $\mathbb{Z}^4$ (`2.618×` suppression). Diagonal-matched rank-$4$ isotropic tensor residuals: `0.0` on $D_4$, `2/3` (`0.6667`) on $\mathbb{Z}^4$.

| $p$ | $D_4$ Disp.\ (ax--face) | $\mathbb{Z}^4$ Disp.\ (ax--face) | Suppression $\mathbb{Z}^4 / D_4$ | $D_4$ Curv.\ (ax--face) | $\mathbb{Z}^4$ Curv.\ (ax--face) | $D_4$ Triality (ax--diag) | $\mathbb{Z}^4$ Disp.\ (ax--diag) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `0.15` | `3.501e-6` | `2.807e-3` | `801.9×` | `6.845e-6` | `1.263e-4` | `6.66e-16` | `4.215e-3` |
| `0.30` | `5.531e-5` | `1.117e-2` | `201.9×` | `1.007e-4` | `2.007e-3` | `4.44e-16` | `1.681e-2` |
| `0.45` | `2.742e-4` | `2.489e-2` | `90.8×` | `4.368e-4` | `1.001e-2` | `4.44e-16` | `3.765e-2` |
| `0.60` | `8.413e-4` | `4.367e-2` | `51.9×` | `1.070e-3` | `3.080e-2` | `2.22e-16` | `6.649e-2` |
| Slope | `3.957` | `1.981` | --- | `3.672` | `3.968` | `<= 6.67e-16` | --- |

---

## Nonzero Topological Sectors ($Q \neq 0$)

#### Constant-Flux $\mathrm{U}(1)$ Sectors ($m_0 = 1.0$, $L = 2$-Axis Boxes with Two-Cycle Wraparounds)

Per-link unit-RMS noise produces a $2\sqrt{2} \approx 2.83\times$ smaller per-site operator norm $\|\Delta H_W\|$ on $D_4$ ($\sqrt{24(1/12)^2(1+2)} = \sqrt{0.5}$) than on $\mathbb{Z}^4$ ($\sqrt{8(1/2)^2(1+1)} = 2$), separating the genuine $1.28\times$ spectral-gap widening at $Q = +1$ from the $1.72\times$ single-ray bisected per-link perturbation distance $\delta_{\max}$.

| Lattice | $V$ | Target / Meas.\ $Q$ | GW Error | $\min|H_W|_0$ | $\min|H_W|_{\mathrm{path}}$ | $\mathrm{GL}_{12}$--$\mathrm{GL}_8$ | Integrability | Ray $\delta_{\max}$ |
| :--- | ---: | :---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `D4 [4, 2, 4, 2]` | 32 | `+1` / `+1` | `5.73e-14` | `0.3504` | `0.3423` | `9.05e-19` | `9.53e-13` | `0.7109` |
| `D4 [4, 2, 4, 2]` | 32 | `+2` / `+2` | `6.20e-14` | `0.1139` | `0.1089` | `9.08e-19` | `8.63e-14` | `0.4075` |
| `Z4 [4, 2, 4, 2]` | 64 | `+1` / `+1` | `9.81e-14` | `0.2736` | `0.2656` | `4.12e-18` | `2.26e-12` | `0.4130` |
| `Z4 [4, 4, 4, 2]` | 128 | `+2` / `+2` | `1.69e-13` | `0.2736` | `0.2548` | `2.36e-18` | `4.94e-13` | `0.3742` |

#### Quaternionic Hopf $\mathrm{SU}(2)$ BPST Instantons at Matched Site Count $V = 81$ (Ambient Dirac-Metric Four-Volume $162$ on $D_4$ vs.\ $81$ on $\mathbb{Z}^4$)

Asymmetric stereographic pullback grid at $m_0 = 1.0$: `8` candidates on $D_4$ across $2$ centers (`[0.5,0.5,0.5,0.5]`, `[0.25,0.25,0.25,0.25]`) and $4$ $(\rho, r_{\mathrm{cut}}) \in \{(1.15,2.20), (1.35,2.45), (1.55,2.75), (1.80,3.00)\}$ pairs versus `5` candidates on $\mathbb{Z}^4$ at $1$ center (`[0.5,0.5,0.5,0.5]`) and fixed $r_{\mathrm{cut}} = 1.45$ with $\rho \in \{2.20, 3.00, 4.50, 7.00, 12.0\}$. At matched $m_0 = 1.5$, genuine spectral-gap widening is $1.64\times$ ($1.70\times$ path gap), whereas the $2.39\times$ single-ray per-link $\delta_{\max}$ includes the $2\sqrt{2} \approx 2.83\times$ per-site hopping normalization factor.

| Observable ($V = 81$, $\dim = 648$ / doublet) | `D4/(3 D4)` | `Z4/(3 Z4)` | Ratio $D_4 / \mathbb{Z}^4$ |
| :--- | ---: | ---: | ---: |
| Max resolved $|Q|$ at $m_0 = 1.0$ (tested pullback grid) | `1` | `0` | --- |
| Doublet index $Q$ / anti-instanton ($m_0 = 1.5$) | `+1` / `-1` | `+1` / `-1` | exact |
| GW error / sector integrability defect | `2.08e-13` / `1.87e-14` | `2.00e-13` / `1.14e-14` | --- |
| Background gap $\min|H_W|_0$ | `0.3683` | `0.2246` | `1.64×` |
| Perturbed homotopy path gap $\min|H_W|_{\mathrm{path}}$ | `0.3563` | `0.2092` | `1.70×` |
| Single-ray bisected per-link perturbation $\delta_{\max}$ | `1.0668` | `0.4463` | `2.39×` |
| SM $16_L$ global $Q=+1$ sum / const.\ $\alpha = 0.25$ defect | `2.06e-13` / `5.16e-14` | `1.33e-13` / `3.32e-14` | --- |
| Anomalous $14$-Weyl global $Q=+1$ sum / const.\ $\alpha$ defect | `-3.000000` / `0.750000` | `-3.000000` / `0.750000` | exact |
| SM $16_L$ inhom.\ homotopy / cohomology defect | `1.82e-6` / `6.66e-15` | `2.78e-6` / `8.88e-16` | --- |
| SM $16_L$ Hodge Poisson residual inside $Q = +1$ | `9.27e-16` | `9.62e-16` | --- |
| Anomalous SM $15_L$ / $14$-Weyl inhom.\ homotopy defect | `2.54e-5` / `1.22e-3` | `1.47e-5` / `2.68e-3` | --- |

---

## Non-Abelian Obstructions and Locality

#### Non-Abelian $\mathrm{SU}(2)_L \times \mathrm{U}(1)_Y$ Orbit Defect Sweep (Single-Configuration $N = 1$, Fixed-Link-Amplitude, $V = 32$, $L = 2$ Wraparound Axes, $\mathrm{GL}_{12}$)

Pure $\mathrm{SU}(2)_L$ $W_8$ real-structure imaginary error: `6.94e-18` ($D_4$), `0.0` ($\mathbb{Z}^4$). Non-Abelian integrability at $\varepsilon = 0.25$: `6.01e-14` ($D_4$), `5.71e-14` ($\mathbb{Z}^4$). Note that on this same single unmatched background, anomalous $14$-Weyl is `2.0×` larger on $D_4$ than on $\mathbb{Z}^4$, so the headline result is the exact $O(\varepsilon^3)$ versus $O(\varepsilon^1)$ scaling separation rather than the single-configuration $8.2\times$ prefactor ratio.

| $\varepsilon$ | $D_4$ SM $16_L$ | $\mathbb{Z}^4$ SM $16_L$ | $\mathbb{Z}^4 / D_4$ | $D_4$ Anom.\ $14_W$ | $\mathbb{Z}^4$ Anom.\ $14_W$ | $\min|H_W|_{D_4}$ | $\min|H_W|_{\mathbb{Z}^4}$ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `0.00` | `5.51e-16` | `9.60e-16` | `1.74×` | `4.13e-16` | `7.20e-16` | `0.8690` | `0.7600` |
| `0.05` | `1.27e-11` | `1.05e-10` | `8.23×` | `4.62e-6` | `2.32e-6` | `0.8690` | `0.7600` |
| `0.10` | `1.02e-10` | `8.38e-10` | `8.22×` | `9.24e-6` | `4.64e-6` | `0.8689` | `0.7599` |
| `0.20` | `8.15e-10` | `6.70e-9` | `8.22×` | `1.85e-5` | `9.27e-6` | `0.8684` | `0.7595` |
| `0.40` | `6.52e-9` | `5.34e-8` | `8.19×` | `3.70e-5` | `1.85e-5` | `0.8665` | `0.7580` |
| Slope | `2.9995` | `2.9974` | --- | `1.0000` | `0.9998` | --- | --- |

#### Direct Spatial Locality Profiles (`|d j^{hom} / d U_y|`)

Distance $r$ on $D_4$ is measured in unit nearest-neighbor bond lengths ($|e_i|/\sqrt{2} = 1$, $3$ graph shells $d \in \{0, 1, 2\}$) while $\mathbb{Z}^4$ uses unit Dirac-operator coordinates ($d_{\max} = 4$). Parentheses on $D_4$ rows report $\sqrt{2}$-rescaled Dirac-operator coordinates.

| Profile | Links | $d_{\max}$ | FD Rel.\ Err | $\xi_{\partial j/\partial U}$ (Dirac) | $\xi_\Omega$ (Dirac) | Far/Origin Max $\partial j$ | Far/Origin Max $\Omega$ |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Abelian SM $16_L$, `D4/(3 D4)` ($V = 81$) | 972 | 2 | `4.90e-6` | `1.490` (`2.107`) | `2.128` (`3.010`) | `31.6%` | `39.6%` |
| Abelian SM $16_L$, `Z4/(3 Z4)` ($V = 81$) | 324 | 4 | `7.80e-7` | `3.456` | `2.136` | `47.7%` | `39.1%` |
| Electroweak $3 q_L + l_L$, `D4 [4,2,4,2]` ($V = 32$) | 384 | 2 | `1.11e-7` | `0.738` (`1.044`) | `0.707` (`1.000`) | `10.3%` | `9.3%` |
| Electroweak $3 q_L + l_L$, `Z4 [4,2,2,2]` ($V = 32$) | 128 | 4 | `5.46e-9` | `1.394` | `0.976` | `15.1%` | `5.7%` |

#### Bare Berry Parallel-Transport $\pi_4(\mathrm{SU}(2))$ Witten Holonomy Complex-Phase Deformation on `D4/(3 D4)` Alone

Parameters: $V = 81$, $\dim = 648$ per doublet, $m_0 = 1.8$, $M = 10$ geodesic steps, $\min|H_W| = 0.0408$ along the full path, computed on $P_- = \tfrac{1}{2}(I - S)$ without measure-current subtraction (complex conjugate of $P_+$ with identical $\mathbb{Z}_2$ parity and $|\mathrm{Im}(H_{\mathrm{PT}})|$, no $\mathbb{Z}^4$ $\pi_4$ run). The Hopf-ablated control column is evaluated at $g_1 = 0$. The $O(g_1^3)$ SM $4$-doublet drift reflects the odd $g_1$-parity Berry phase expansion with $\sum_{\mathrm{dbl}} (6Y)^3 = 3(+1)^3 + (-3)^3 = -24 \neq 0$, an uncompensated path-dependent Berry phase requiring a consistent non-Abelian measure current $j_\eta$ to cancel.

| $g_1$ | $\mathrm{Re}(H_{q_L})$ | $|\mathrm{Im}(H_{q_L})|$ | $|\mathrm{Im}(H_{3 q_L})|$ | $\mathrm{Re}(H_{\mathrm{SM4}})$ | $|\mathrm{Im}(H_{\mathrm{SM4}})|$ | Ratio $q_L / \mathrm{SM4}$ | Hopf-Ablated Control ($g_1 = 0$) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `0.00` | `-1.0000000` | `1.58e-11` | `4.75e-11` | `+1.000000` | `6.34e-11` | --- | `-2.79e-11` ($+1$) |
| `0.05` | `-0.9999997` | `7.265e-4` | `2.180e-3` | `+1.000000` | `2.139e-9` | `339,702×` | --- |
| `0.15` | `-0.9999976` | `2.180e-3` | `6.539e-3` | `+1.000000` | `5.928e-8` | `36,766×` | --- |
| `0.30` | `-0.9999905` | `4.359e-3` | `1.308e-2` | `+1.000000` | `4.803e-7` | `9,076×` | --- |
| Slope | --- | `1.0000` | `1.0000` | --- | `3.0219` | --- | --- |

---

## Lean 4 Formalization and Verification Stack

- **Lean `4.35.0` Module:** `code/proof/Vibe/ChiralD4GaugeMeasureCohomology.lean` (`4` custom-axiom-free headline theorems: `thm_cd4gm_projector_curvature_gauge_identity_and_anomaly_cancellation`, `thm_cd4gm_wf4_isotropy_bandwidth_and_onsite_diagonal_shift`, `thm_cd4gm_nonzero_sector_rank_shift_and_nonabelian_obstruction`, `thm_cd4gm_constructive_nonvacuity_and_scope_boundary`), using only `propext`, `Classical.choice`, and `Quot.sound`, audited with `check:lean-refuto` (`45/45` live probes killed, `0` survivors, `0` static vacuity errors, `0` warnings) and `check:hygiene` (`0` portability findings).
- **Compiled Rust Suite:** `code/compute/physics/chiral-d4-gauge-measure-cohomology-rust/` (`20/20` unit tests passing, full converged dataset `code/compute/physics/chiral-d4-gauge-measure-cohomology-rust/data/results-full.json` with `sha256 = 3da25125...`, smoke dataset `code/compute/physics/chiral-d4-gauge-measure-cohomology-rust/data/results-smoke.json` with `sha256 = 287c02fd...`).
- **Independent TypeScript Verifier:** `test/verify/chiral-d4-gauge-measure-cohomology-lab.ts` (`3,353` deterministic assertions `indep=2706, smoke=302, full=302, cross=37, lean=6`, `20/20` strictly target-gate-guarded payload mutants `M01`--`M20` killed, independent tensor/bandwidth/$S^4$-curvature/slope/anomaly recomputations, smoke-vs-full cross-payload consistency, and Lean static vacuity/declaration audit).
- **Companion Monograph:** `text/0060-chiral-d4-gauge-measure-cohomology/paper.pdf` (16 pages, compiled via `pdflatex` and `bibtex` with zero warnings, zero overfull/underfull boxes, and verified page-by-page visually).
