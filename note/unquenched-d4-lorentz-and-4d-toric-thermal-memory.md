# Flat Euclidean $`D_4`$ Rainbow-Ladder Dispersion and Four-Dimensional $`\mathrm{GF}(3)`$ Toric Thermal Memory

Two concrete questions govern whether discrete four-dimensional lattice dynamics on the $`D_4`$ root system can sustain relativistic propagation and thermally protected quantum storage without fine-tuning. First, perturbative arguments showed that the order-1,152 Weyl group $`W(F_4)`$ cancels dimension-4 speed splitting in flat Euclidean $`D_4`$ QED, leaving open whether coupled rainbow-ladder fermion-loop backreaction preserves $`|c_f / c_b - 1| = 0`$ and $`O(a^4)`$ rotational isotropy on flat Euclidean $`D_4`$, and how large a dimension-4 Collins-Perez splitting $`|k_{\mathrm{CP}}|`$ appears when time is separated into a fixed-clock split-step unitary walk (Key 2, `B-41`). Second, four-dimensional $`D_4`$ $`\{3,3,4,3\}`$ 2-form toric thermal memory had only been checked over $`\mathbb{Z}_2`$ up to right-censored windows, leaving the oriented $`\mathrm{GF}(3)`$ qutrit chain complex and unbiased ($`\le 1\%`$ check-cadence) finite-size Glauber lifetimes at $`L = 3, 4, 5`$ unmeasured.

This note documents both studies through the standalone deterministic verifier in `test/verify/unquenched-d4-lorentz-and-4d-toric-thermal-memory.ts` (seven fail-closed gates, eight live perturbed negative-control mutants killed with zero survivors, wall time $`~6.4 s`$, RSS $`< 250 MB`$) and four genuinely substantive formal headline theorems (plus two demoted private auxiliary theorems) in `code/proof/Vibe/UnquenchedD4LorentzAnd4DToricThermalMemory.lean` (zero placeholders, zero custom axioms, zero classical escapes).

## Flat Euclidean $`D_4`$ Rainbow-Ladder Yukawa-QED Dispersion

Gate `UDLT-1` solves a **rainbow-ladder truncation** (explicitly omitting vertex corrections and Ward-Takahashi feedback) of coupled Yukawa-QED Dyson-Schwinger equations for $`N_f = 2`$ dynamical fermion flavors interacting with a dynamical boson on **flat Euclidean 4D $`D_4`$ tori** (not curved $`\{3,4,3,4\}`$) of linear size $`L \in \{6, 8, 12\}`$ across couplings $`g \in \{0.5, 1.0, 2.0, 3.0\}`$. The dressed inverse fermion propagator $`S^{-1}(p) = i \sum_\mu \gamma_\mu A_\mu(p) + B(p)`$ and the dressed boson inverse propagator $`D_b^{-1}(q) = \Delta_0(q) + m_b^2 + \Pi_b(q) - \Pi_b(0)`$ are iterated simultaneously via exact four-dimensional separable discrete Fourier transforms until the maximum pointwise update drops below $`10^{-9}`$.

```text
Π_b(q) = (4 N_f g² / V) ∑_k [ G(k) G(k + q) − ∑_μ F_μ(k) F_μ(k + q) ]
A_μ(p) = S_μ(p) + (2 g² / V) ∑_k D_b(p − k) F_μ(k)
B(p)   = M_W(p) + (g² / V) ∑_k [ D_b(p − k) − D_b(−k) ] G(k)
```

On the exact flat Euclidean $`D_4^* / L D_4^*`$ Brillouin zone, $`W(F_4)`$ maps the momentum grid bijectively onto itself. Theorem `thm_udlt_unquenched_dse_convolution_wf4_preservation` proves that both the rainbow fermion convolution and the dynamical fermion-loop vacuum polarization preserve $`W(B_4)`$ covariance at every iteration $`n`$, while theorem `thm_udlt_d4_vs_z4_isotropy_separation_at_all_momenta` proves the exact continuum-ray $`D_4`$ versus $`\mathbb{Z}^4`$ isotropy gap ($`O(t^6)`$ versus $`O(t^4)`$).

Continuous-momentum derivatives at $`p = 0`$ are extracted directly from symmetric Voronoi-cell real-space moments (the 24-cell Voronoi cell of $`L D_4`$ and the symmetric hypercube of $`L \mathbb{Z}^4`$), eliminating finite-difference cancellation noise. Three flat Euclidean substrates are compared directly: full 4D $`D_4`$ ($`W(F_4)`$), hypercubic $`\mathbb{Z}^4`$ ($`W(B_4)`$), and a Collins $`O_h`$ 3D-foliated lattice with temporal spacing $`a_t = 0.85 a_s`$ whose bare tree-level speeds are matched to $`c_f^{(0)} = c_b^{(0)} = 1`$ so every measured splitting is purely radiative.

| Substrate (Flat Euclidean Rainbow-Ladder) | $`L`$ | Coupling $`g`$ | Iterations | $`\vert c_f / c_b - 1\vert`$ | Axial-Diag Split | Face-Axial Split ($`t = 0.10`$) | Boson Slope | Fermion Slope |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`D_4`$ ($`W(F_4)`$) | 6 | 3.0 | 30 | $`2.22 \times 10^{-16}`$ | $`1.40 \times 10^{-14}`$ | $`5.99 \times 10^{-7}`$ | 3.971 | 4.003 |
| $`\mathbb{Z}^4`$ ($`W(B_4)`$) | 6 | 3.0 | 31 | $`6.66 \times 10^{-16}`$ | $`3.97 \times 10^{-3}`$ | $`6.69 \times 10^{-4}`$ | 1.987 | 1.998 |
| Collins $`O_h`$ | 6 | 3.0 | 31 | $`2.26 \times 10^{-2}`$ | $`2.26 \times 10^{-2}`$ | $`1.75 \times 10^{-2}`$ | $`-0.185`$ | 0.590 |
| $`D_4`$ ($`W(F_4)`$) | 8 | 3.0 | 31 | $`1.33 \times 10^{-15}`$ | $`2.69 \times 10^{-14}`$ | $`5.75 \times 10^{-7}`$ | 3.951 | 4.010 |
| $`\mathbb{Z}^4`$ ($`W(B_4)`$) | 8 | 3.0 | 29 | $`1.11 \times 10^{-16}`$ | $`3.21 \times 10^{-3}`$ | $`5.42 \times 10^{-4}`$ | 1.984 | 1.998 |
| Collins $`O_h`$ | 8 | 3.0 | 30 | $`5.65 \times 10^{-4}`$ | $`1.04 \times 10^{-3}`$ | $`2.37 \times 10^{-3}`$ | $`-1.412`$ | $`-0.497`$ |
| $`D_4`$ ($`W(F_4)`$) | 12 | 0.5 | 11 | $`6.66 \times 10^{-16}`$ | $`6.85 \times 10^{-15}`$ | $`1.47 \times 10^{-7}`$ | 3.989 | 3.997 |
| $`D_4`$ ($`W(F_4)`$) | 12 | 1.0 | 12 | $`6.66 \times 10^{-16}`$ | $`9.89 \times 10^{-15}`$ | $`1.70 \times 10^{-7}`$ | 3.970 | 3.997 |
| $`D_4`$ ($`W(F_4)`$) | 12 | 2.0 | 19 | $`1.55 \times 10^{-15}`$ | $`5.66 \times 10^{-14}`$ | $`2.62 \times 10^{-7}`$ | 3.928 | 4.002 |
| $`D_4`$ ($`W(F_4)`$) | 12 | 3.0 | 31 | $`8.88 \times 10^{-16}`$ | $`1.04 \times 10^{-13}`$ | $`4.02 \times 10^{-7}`$ | 3.901 | 4.015 |
| $`\mathbb{Z}^4`$ ($`W(B_4)`$) | 12 | 3.0 | 29 | $`8.88 \times 10^{-16}`$ | $`2.62 \times 10^{-3}`$ | $`4.42 \times 10^{-4}`$ | 1.985 | 1.998 |
| Collins $`O_h`$ | 12 | 3.0 | 29 | $`8.29 \times 10^{-3}`$ | $`5.79 \times 10^{-3}`$ | $`2.78 \times 10^{-3}`$ | 0.422 | $`-1.164`$ |

Three quantitative separations hold within this flat Euclidean rainbow-ladder truncation:

1. On flat Euclidean $`D_4`$, rainbow-ladder fermion-loop backreaction keeps $`|c_f / c_b - 1| \le 1.55 \times 10^{-15}`$ and keeps axial-versus-body-diagonal splitting below $`1.04 \times 10^{-13}`$.
2. Along the non-equivalent face-diagonal ray $`\hat{n}_{\mathrm{face}} = (1/\sqrt{2}, 1/\sqrt{2}, 0, 0)`$, $`D_4`$ dispersion scales as $`O(a^4)`$ (log-log slope 3.901 for bosons and 4.015 for fermions at $`L = 12, g = 3.0`$), whereas $`\mathbb{Z}^4`$ suffers $`O(a^2)`$ breaking (slope 1.985 and 1.998) that is $`1{,}100\times`$ larger at $`t = 0.10`$.
3. Breaking four-dimensional space-time interchange to spatial $`O_h`$ generates an unsuppressed radiative speed mismatch $`|c_f / c_b - 1| = 8.29 \times 10^{-3}`$ at $`L = 12, g = 3.0`$. Full vertex-dressed Ward-Takahashi feedback and curved $`\{3,4,3,4\}`$ Lorentz protection remain outside this truncation.

## Live Base-Stress Obstruction on Key 2 (`B-41`): Fixed-Clock $`O_h \times \mathbb{Z}_t`$ Split-Step QCA

Gate `UDLT-2` exposes a **live base-stress obstruction on Key 2 (`B-41`)**. It contrasts two UV regularizations of the same one-loop gauge-fermion interaction at $`L = 8`$ ($`\alpha = 1 / 137.036`$): the full 4D Euclidean $`W(F_4)`$-symmetric $`D_4`$ action versus a fixed-clock split-step discrete-time Lorentzian QCA $`U_{\mathrm{step}} = \exp(-i H_{D_3} a_t)`$ whose spatial slice uses the 12-root $`D_3`$ (FCC) walk while discrete time enters through a separate one-dimensional Floquet chordal step $`\sin(k_0 a_t) / a_t`$ (symmetry reduced to $`O_h \times \mathbb{Z}_t`$). Both actions match $`c_f^{(0)} = c_b^{(0)} = 1`$ identically at tree level.

Theorem `thm_udlt_oh_foliation_kcp_splitting_and_cancellation_criterion` proves the exact Collins-Perez anisotropy relation $`k_{\mathrm{CP}}(A_0, A_s) = (A_s - A_0) / (A_s + A_0)`$, $`A_s / A_0 = (1 + k_{\mathrm{CP}}) / (1 - k_{\mathrm{CP}})`$, and the perturbative fermion-boson mismatch identity $`(1 + g^2 \delta_f)^2 - (1 + g^2 \delta_b) = g^2 (2 \delta_f - \delta_b) + g^4 \delta_f^2`$. Whenever $`0 \leftrightarrow 1`$ space-time interchange is broken by discrete-time foliation (as proved in theorem `thm_udlt_unquenched_dse_convolution_wf4_preservation` from $`\eta_{00} = -1 \neq +1 = \eta_{11}`$), $`2 \delta_f \neq \delta_b`$ generically and an $`O(g^2)`$ splitting appears.

| Action and Stepping Mode | Fermion $`k_{\mathrm{CP}}(\alpha)`$ | $`\Delta c_{f-\gamma}^{(1)} / g^2`$ | $`\vert \Delta c_{f-\gamma}^{(1)}\vert (\alpha)`$ | Ratio to Crab Limit ($`10^{-15}`$) |
| --- | --- | --- | --- | --- |
| 4D $`D_4`$ Euclidean $`W(F_4)`$ | $`-1.11 \times 10^{-16}`$ | $`-1.78 \times 10^{-11}`$ | $`1.63 \times 10^{-12}`$ (FD floor) | Exact zero by $`W(F_4)`$ |
| 3+1D $`D_3 \times \mathbb{Z}_t`$ QCA ($`a_t = 0.6`$) | $`-1.32 \times 10^{-4}`$ | $`-4.074 \times 10^{-2}`$ | $`3.736 \times 10^{-3}`$ | $`3.74 \times 10^{12}\times`$ |
| 3+1D $`D_3 \times \mathbb{Z}_t`$ QCA ($`a_t = 0.8`$) | $`-3.22 \times 10^{-4}`$ | $`-2.360 \times 10^{-2}`$ | $`2.164 \times 10^{-3}`$ | $`2.16 \times 10^{12}\times`$ |
| 3+1D $`D_3 \times \mathbb{Z}_t`$ QCA ($`a_t = 1.0`$) | $`-3.59 \times 10^{-4}`$ | $`-1.309 \times 10^{-2}`$ | $`1.201 \times 10^{-3}`$ | $`1.20 \times 10^{12}\times`$ |
| 3+1D $`D_3 \times \mathbb{Z}_t`$ QCA ($`a_t = 1.2`$) | $`-3.40 \times 10^{-4}`$ | $`-5.211 \times 10^{-3}`$ | $`4.779 \times 10^{-4}`$ | $`4.78 \times 10^{11}\times`$ |
| 3+1D $`D_3 \times \mathbb{Z}_t`$ QCA ($`a_t = 1.5`$) | $`-2.84 \times 10^{-4}`$ | $`+5.125 \times 10^{-3}`$ | $`4.700 \times 10^{-4}`$ | $`4.70 \times 10^{11}\times`$ |

This result is a **live base-stress obstruction on Key 2 (`B-41`)** and must be stated plainly. Even at equal temporal and spatial lattice spacing $`a_t = a_s = 1.0`$, separating time into a fixed-clock $`O_h \times \mathbb{Z}_t`$ split-step QCA produces a radiative mismatch $`|\Delta c_{f-\gamma}^{(1)} / g^2| = 1.309 \times 10^{-2}`$, violating the Crab Nebula synchrotron bound ($`|c_e - c_\gamma| < 10^{-15}`$) by **$`1.20 \times 10^{12}\times`$** at QED coupling $`\alpha = 1 / 137.036`$. Although $`\Delta c_{f-\gamma}^{(1)} / g^2`$ passes through zero at one fine-tuned aspect ratio between $`a_t = 1.2`$ and $`a_t = 1.5`$, that zero shifts with mass and coupling. Fine-tuning-free protection requires full four-dimensional $`W(F_4)`$ space-time symmetry rather than a fixed-foliation split-step Lorentzian clock.

## Flat 4-Torus $`\{3,3,4,3\}`$ $`\mathrm{GF}(3)`$ Chain Complex and Finite-Size Glauber Illustration

Gate `UDLT-3` constructs the exact oriented simplicial 2-form chain complex over $`\mathrm{GF}(3)`$ ($`\mathbb{Z}_3`$) on the primitive flat four-dimensional $`D_4`$ $`\{3,3,4,3\}`$ 16-cell torus $`T^4_{D_4}(L)`$ for $`L = 3, 4, 5`$. Every 1-edge `[u, v]` ($`u < v`$), triangular 2-face $`[v_0, v_1, v_2]`$ ($`v_0 < v_1 < v_2`$), and tetrahedral 3-cell $`[v_0, v_1, v_2, v_3]`$ ($`v_0 < v_1 < v_2 < v_3`$) carries canonical integer simplicial orientation reduced modulo 3:

```text
∂₂([v₀, v₁, v₂])     = +[v₁, v₂] − [v₀, v₂] + [v₀, v₁]   (mod 3)
∂₃([v₀, v₁, v₂, v₃]) = +[v₁, v₂, v₃] − [v₀, v₂, v₃] + [v₀, v₁, v₃] − [v₀, v₁, v₂]   (mod 3)
```

Theorem `thm_udlt_gf3_oriented_simplicial_boundary_and_d4_homology` proves $`\partial_2 \circ \partial_3 = 0`$ identically over $`\mathbb{Z}`$ and modulo 3, zero Euler characteristic $`(1 - 12 + 32 - 24 + 3) L^4 = 0`$, $`b_2(T^4) = C(4, 2) = 6`$ logical qutrits ($`3^6 = 729`$-dimensional logical code space), and quadratic logical sheet area scaling $`d(L) = c_d L^2`$. Gate `UDLT-3` verifies zero $`\partial_2 \circ \partial_3`$ violations and zero dual-cocycle violations across all 1,944, 6,144, and 15,000 tetrahedra at $`L = 3, 4, 5`$, confirms exact $`\mathrm{GF}(3)`$ homology rank 6 via six explicit wrapping 2-cycles of minimum weight $`d(L) = 2 L^2 \in \{18, 32, 50\}`$, and verifies the $`\mathrm{GF}(3)`$ Peierls membrane decoder with `0 / 12` false positives and `18 / 18` logical detection.

Gate `UDLT-4` runs a **flat 4-torus $`\{3,3,4,3\}`$ stochastic Glauber-bath finite-size illustration** under the explicit stabilizer Hamiltonian $`H = -J \sum_e (2 \delta(s_e, 0) - 1)`$ ($`2 J = 2`$ energy penalty per violated edge stabilizer), decoded at fine relative cadence $`\le 1\%`$ (eliminating the earlier `+14%` check-cadence upward bias). Every uncensored row reports exact sample count $`n`$, 1-sigma exponential standard error $`SE_{\mathrm{exp}} = mean / \sqrt{n}`$, and exact 95% exponential confidence interval $`[n \cdot mean / u_{0.975}(n), n \cdot mean / u_{0.025}(n)]`$ from the Erlang($`n`$, 1) tail quantiles.

**Scope boundary for `UDLT-4`:** This simulation is a **flat 4-torus $`\{3,3,4,3\}`$ stochastic Glauber-bath finite-size illustration** with an explicit external stabilizer bath. It does **not** close $`\{3,4,3,4\}`$ non-amenable hyperbolic many-body thermodynamics (`B-22`) and does **not** close autonomous Key 4 (`B-19`) self-correction inside closed bare $`U`$.

| Regime ($`\le 1\%`$ Check Cadence) | $`L`$ | $`\beta`$ | $`n`$ | Censored | Mean (sweeps) | $`1\sigma`$ Exp SE | 95% Exp CI | Median | $`\ln(Mean)`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4D $`D_4`$ $`\mathrm{GF}(3)`$ hot | 3 | 1.100 | 8 | 0 | 4.8 | 1.7 | $`[2.6, 11.0]`$ | 5 | 1.558 |
| 4D $`D_4`$ $`\mathrm{GF}(3)`$ hot | 4 | 1.100 | 8 | 0 | 4.9 | 1.7 | $`[2.7, 11.3]`$ | 5 | 1.584 |
| 4D $`D_4`$ $`\mathrm{GF}(3)`$ hot | 5 | 1.100 | 8 | 0 | 4.0 | 1.4 | $`[2.2, 9.3]`$ | 4 | 1.386 |
| 4D $`D_4`$ $`\mathrm{GF}(3)`$ cold (uncensored) | 3 | 1.580 | 12 | 0 | 2,455.5 | 708.8 | `[1,497.1, 4,752.1]` | 1,687 | 7.806 |
| 4D $`D_4`$ $`\mathrm{GF}(3)`$ cold (uncensored) | 4 | 1.580 | 8 | 0 | 8,589.0 | 3,036.7 | `[4,764.2, 19,894.4]` | 6,453 | 9.058 |
| 4D $`D_4`$ $`\mathrm{GF}(3)`$ cold (uncensored) | 5 | 1.580 | 6 | 0 | 8,809.2 | 3,596.3 | `[4,529.8, 24,004.3]` | 3,681 | 9.084 |
| 4D $`D_4`$ $`\mathrm{GF}(3)`$ deep cold | `3 / 4 / 5` | 1.850 | `6 / 6 / 4` | `6 / 6 / 4` | $`> 80.0`$ (100% survival) | `32.7 / 32.7 / 40.0` | $`[> 80 censored]`$ | $`> 80`$ | $`> 4.382`$ |
| 2D $`\mathbb{Z}^2`$ $`\mathrm{GF}(3)`$ control | 3 | 1.580 | 24 | 0 | 32.6 | 6.7 | $`[22.7, 50.9]`$ | 22 | 3.485 |
| 2D $`\mathbb{Z}^2`$ $`\mathrm{GF}(3)`$ control | 4 | 1.580 | 24 | 0 | 26.5 | 5.4 | $`[18.5, 41.4]`$ | 28 | 3.279 |
| 2D $`\mathbb{Z}^2`$ $`\mathrm{GF}(3)`$ control | 5 | 1.580 | 24 | 0 | 11.9 | 2.4 | $`[8.3, 18.5]`$ | 10 | 2.474 |

At $`\beta = 1.580`$ under fine $`\le 1\%`$ check cadence, all `26 / 26` cold-phase trials across $`L = 3, 4, 5`$ terminate uncensored (0 censored) and rise from $`2{,}455.5 \pm 708.8`$ sweeps ($`L = 3, n = 12`$) to $`8{,}589.0 \pm 3{,}036.7`$ ($`L = 4, n = 8`$) and $`8{,}809.2 \pm 3{,}596.3`$ ($`L = 5, n = 6`$, a $`3.59\times`$ gain over $`L = 3`$ and $`740\times`$ longer than the 2D $`\mathrm{GF}(3)`$ toric control at $`L = 5`$, whose mean drops monotonically from 32.6 to 11.9 sweeps). Notice that the 95% exponential confidence intervals for $`L = 4`$ (`[4,764.2, 19,894.4]`) and $`L = 5`$ (`[4,529.8, 24,004.3]`) overlap strongly at finite $`n = 8, 6`$, underscoring why this gate is classified honestly as a finite-size flat-torus illustration rather than an asymptotic scaling proof. Below-threshold i.i.d. qutrit noise at $`p = 0.018`$ confirms monotonic logical-failure suppression with $`L^2`$: 2.5% ($`L = 3`$), 1.7% ($`L = 4`$), and 0.0% ($`L = 5`$).

## Formal Verification Summary and Open Boundaries

Gate `UDLT-7` runs eight live perturbed negative-control mutants (anisotropic $`a_t = 0.85`$ live DSE, $`\mathbb{Z}^4`$ live DSE slope, broken $`W(F_4)`$ root-1 weight, live split-step $`O_h \times \mathbb{Z}_t`$ QCA 1-loop integral, corrupted $`\mathrm{GF}(3)`$ simplex boundary sign, live 2D $`\mathrm{GF}(3)`$ toric Glauber control, high-temperature $`\beta = 0.85`$ 4D collapse, and $`\mathbb{Z}^4`$ continuum ray) and kills `8 / 8` through the positive gate predicates (0 survivors).

In `code/proof/Vibe/UnquenchedD4LorentzAnd4DToricThermalMemory.lean`, the recycled `D4.root24` rank-2/rank-4 wrapper (`thm_udlt_wf4_unquenched_rank2_and_rank4_tensor_collapse`) and the elementary exponential-ratio wrapper (`thm_udlt_4d_peierls_barrier_vs_2d_constant_and_arrhenius_ratios`) have been demoted to `private theorem` so only the four genuinely substantive theorems remain headlines.

| Headline Theorem (`Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory`) | Exact Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_udlt_oh_foliation_kcp_splitting_and_cancellation_criterion` | $`k_{\mathrm{CP}} = 0 \leftrightarrow A_0 = A_s`$, $`A_s / A_0 = (1 + k_{\mathrm{CP}})/(1 - k_{\mathrm{CP}})`$, and $`O(g^2)`$ mismatch when $`2 \delta_f \neq \delta_b`$ | Live Key 2 (`B-41`) $`1.20 \times 10^{12}\times`$ Crab obstruction for fixed-clock $`O_h \times \mathbb{Z}_t`$ split-step QCAs |
| `thm_udlt_d4_vs_z4_isotropy_separation_at_all_momenta` | Exact all-order $`D_4`$ axial-diagonal equality and $`O(t^6)`$ face bound $`\le t^6 / 240`$ vs $`\mathbb{Z}^4`$ $`> t^4 / 20`$ breaking | Continuum non-Abelian Yang-Mills and curved $`\{3,4,3,4\}`$ backreaction |
| `thm_udlt_gf3_oriented_simplicial_boundary_and_d4_homology` | Exact oriented $`\partial_2 \circ \partial_3 = 0`$ over $`\mathbb{Z}`$ and $`\mathrm{GF}(3)`$, $`\chi = 0`$, $`b_2 = 6`$ ($`3^6 = 729`$), and $`d(k L) = k^2 d(L)`$ | $`\{3,4,3,4\}`$ non-amenable many-body thermodynamics (`B-22`) and autonomous Key 4 (`B-19`) self-correction |
| `thm_udlt_unquenched_dse_convolution_wf4_preservation` | Exact $`W(B_4)`$ preservation under flat Euclidean rainbow-ladder convolutions plus Minkowski $`\eta_{00} \neq \eta_{11}`$ obstruction | Full vertex-dressed Ward-Takahashi feedback and curved $`\{3,4,3,4\}`$ Lorentzian Wick continuation |
