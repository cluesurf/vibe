# Backreacting D₄ Horizon Evaporation with Level-3 Regge Refinement and Multi-Sheet Continuation

## Overview

This laboratory extends the discrete $`D_4`$ horizon entanglement and inhomogeneous 4D Regge Faddeev-Popov measure foundations across three coupled fronts:

1. **Dynamical backreacting $`D_4`$ horizon evaporation and bare $`D_4`$ logarithmic entropy** uniting an exact 10-qubit ($`\dim = 1024`$) unitary Page-curve circuit driven by exact $`W(F_4)`$ Hadamard matrix $`H_4`$, $`D_4`$ Householder reflections, and $`\mathbb{Z}[\zeta_9]`$ phases, Hayden-Preskill scrambling recovery `I(A : R, B)`, Planck-cell remnant echo-comb frequency-time duality, the exact 4D $`D_4`$ heat-kernel trace $`K_{D_4}(t)`$, spherical 3+1D entanglement entropy across $`R \in \{4, 6, 8, 10, 12\}`$, Sen 4D Schwarzschild 1-loop matrix-trace benchmarks, and bare 1-loop tadpole plus exact 4D 2-loop figure-eight and vacuum-sunset $`\Sigma_x [G(x; m)]^3`$ lattice integrals.
2. **Level-3 Bahr-Dittrich radial-dome refinement and curved off-center Faddeev-Popov Gribov horizon** solving conforming shape-regular 4D Kuhn-Freudenthal interior radial dome heights strictly on-shell ($`N_z = 0, 8, 40, 128`$ interior DOFs across $`m = 1\text{–}4`$, $`S = 16\text{–}4096`$ 4-simplices) with genuine Schur-complement elimination paired against a barycenter-only 1-5 Pachner pancake-collapse control, and sweeping curved off-center ($`\xi_*^{(1)} \neq 0`$) 4D harmonic gauge slices on $`S^4(K = 4\,\mathrm{s})`$ across the exact discrete Gribov horizon $`s_G`$ ($`K_G = 4 s_G`$) to resolve bifurcated Gribov copies and audit raw Gaussian-delta Faddeev-Popov gauge-orbit integrals inside versus across $`s_G`$.
3. **Zero-regulator multi-sheet Riemann continuation past $`A_h = 0`$ and $`V_4 = 0`$** verifying the exact 10-hinge Schlafli identity and aligned 10-hinge $`\mathbb{Z}_2`$ monodromy on the 2-sheeted covering surface $`R_2`$ of the curved 4D Lorentzian 16-cell causal diamond to compute the saddle-normalized oscillatory partition function $`Z(\Lambda) = \int \exp(I(z) - I(z_*)) dz`$ at $`\Lambda \in \{5, 15, 20, 30\}`$ with zero Gaussian localization regulator ($`\alpha = 0`$).

Source files in this repository:

- Laboratory implementation: [`code/physics/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts`](../code/physics/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts)
- Executable verifier: [`test/verify/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts`](../test/verify/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts)
- Lean 4 formalization: [`code/proof/Vibe/BackreactingD4HorizonAndLevel3ReggeGribov.lean`](../code/proof/Vibe/BackreactingD4HorizonAndLevel3ReggeGribov.lean)

Reproduction command from the repository root:

```sh
npx tsx --tsconfig tsconfig.json test/verify/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts
```

Verification result: $`ALL 18 ASSERTIONS PASSED (0 failures, runtime=7.82 s)`$ with strict `tsc --noEmit` exiting cleanly (0 errors), independent fresh-process runs matching bit for bit across all scientific outputs, and Lean 4.35.0 compilation (`-D linter.unusedVariables=true -D linter.unusedTactic=true`, 0 errors, 0 warnings, axioms strictly $`\subseteq \{propext, Classical.choice, Quot.sound\}`$, `check-lean-hygiene.ts --strict-portability` 0 findings).

## Executive Summary Table

| Experiment | Headline Metric | Verified Value | Dual-Method / Convergence Check | Paired Negative Control |
| --- | --- | --- | --- | --- |
| 1A Backreacting Page Curve | $`t_{\mathrm{Page}}(\gamma=1.0)`$ vs $`t_{\mathrm{Page}}(\gamma=0)`$ | 4.454367 vs 5.000000 (10.91% advance) | Jacobi vs direct SVD `S_rad` err $`7.55 \times 10^{-15}`$, $`S_2`$ err $`9.33 \times 10^{-15}`$ | Non-unitary thermal Hawking reaches 6.931472 nats vs unitary final $`0.00 \times 10^{+0}`$ |
| 1B Hayden-Preskill Recovery | `I(A : R, B)` after $`k_{\mathrm{late}} \in \{3, 4, 5\}`$ | 1.968175, 1.995809, 2.000000 bits | Dual entropy err $`\le 1.4 \times 10^{-14}`$ bits, 90% plateau at 3 layers | Unscrambled (0 layers, `k=3`) gives 0.000000 bits |
| 1C Remnant Echo Comb | $`(\Delta\omega \cdot T_{\mathrm{echo}}) / (2\pi)`$ at $`L_{\mathrm{cav}} \in \{12, 18\}`$ | 1.06401 (`L=12`), 1.01916 (`L=18`) | Frequency-domain LDOS vs time-domain wavepacket echo | Absorbing horizon drops echo peak by $`19.2\times`$ (`L=12`) and $`24.1\times`$ (`L=18`) |
| 1D Bare $`D_4`$ Heat Kernel & 4D Sunset | $`c_1^{(D_4)}`$, spherical $`c_{\mathrm{log}}`$, 4D sunset $`I_{\mathrm{sunset}}`$ | $`c_1 = 0.354282`$, $`c_{\mathrm{log}} = -0.010662`$, $`I_{\mathrm{sunset}}^{D_4}(L=16) = 0.00622203`$ | `L=4` sunset vs $`O(L^8)`$ sum err $`5.70 \times 10^{-15}`$, Green eq $`1.22 \times 10^{-16}`$, `16->20` $`9.48 \times 10^{-5}`$ | Area slope shifts 35% (0.295417 vs 0.191738) while $`c_{\mathrm{log}}`$ stays near $`-1/90 = -0.011111`$ |
| 2A Level-3 On-Shell Dome Refinement | Kuhn-Freudenthal $`m = 1\text{–}4`$ ($`N_z = 0\text{–}128`$, $`S = 16\text{–}4096`$) | $`12.134\times`$ on $`S^4(K)`$ ($`m^{-1.797}`$), $`13.398\times`$ Weyl (0.02) | On-shell $`\vert g_z\vert \le 3.38 \times 10^{-13}`$, genuine Schur vs FD err $`\le 1.89 \times 10^{-8}`$, 0 bad tets | Barycenter 1-5 recursion collapses at Level 3 (`3.728× -> 0.842×`) |
| 2B Off-Center Gribov Horizon on $`S^4(K = 4\,\mathrm{s})`$ | Discrete horizon $`s_G`$, $`K_G = 4 s_G`$, raw FP orbit | $`s_G = 1.2450396506`$ ($`K_G = 4.98015860`$), raw $`W_{\mathrm{signed}} = 1`$, $`W_{\mathrm{unsigned}} = 3`$ | Bunch-Kaufman $`LDL^T`$ vs Jacobi $`2.59 \times 10^{-16}`$ (0 skipped), inside FP err $`\le 3.71 \times 10^{-13}`$ | Omitting $`\vert \det \Delta_{\mathrm{FP}}\vert`$ fails inside $`\Omega`$ by 18.42%, 10.93%, 3.28% and crossing $`s_G`$ fails by 26.37% (single) and 3.66% (unsigned) |
| 3 Multi-Sheet Regge Continuation | Saddle-normalized $`Z(\Lambda)`$ at $`\Lambda \in \{5, 15, 20, 30\}`$ ($`\alpha = 0`$) | All 4 lift onto Sheet $`-1`$, 10-hinge Schlafli err $`2.08 \times 10^{-9}`$ | Deformed GL contour vs RK4 thimble dual err `4.97e-10 .. 1.48e-9`, $`R_2`$ Cauchy $`\le 3.49 \times 10^{-16}`$ | Aligned 10-hinge principal `sqrt` Cauchy fails ($`2.21 \times 10^{-3}`$, $`3.09 \times 10^{-2}`$) and $`Z(\Lambda)`$ fails by `11.83% .. 1183.53%` |

## Experiment 1 Dynamical Backreacting D₄ Horizon and Bare D₄ Logarithmic Entropy

### 1A Unitary Page Curve with Dynamic Area-Energy Backreaction

The finite-capacity horizon register starts with $`N_H(0) = 10`$ qubits ($`\dim = 1024`$, initial Planck-cell area $`A_0 = 10.0`$). At each emission step $`k = 1, \text{–}., 10`$, the remaining horizon register undergoes 5 deterministic layers of alternating brickwall and antipodal bridge two-qubit gates constructed exclusively from the exact $`W(F_4)`$ Hadamard matrix $`H_4`$, exact $`D_4`$ root Householder reflections $`H_v = I - v v^T`$ (`||v||² = 2`), and exact $`\mathbb{Z}[\zeta_9]`$ ninth-root-of-unity phase factors (zero `Math.random()`). Every two-qubit gate across every layer, including every bridge gate, is audited for unitarity, yielding maximum error `||U† U - I|| = 4.44e-16`.

Horizon area shrinks dynamically via discrete area-energy bookkeeping $`A(k) = A_0 - \gamma_{\mathrm{back}} \cdot E_{\mathrm{rad}}(k)`$ with $`E_{\mathrm{rad}}(k) = k`$ and negative-specific-heat Schwarzschild emission clock $`\Delta t_k = \sqrt{A(k-1) / A_0}`$. In this single shared 10-qubit unitary circuit ($`N_H(k) = N_0 - k`$, $`N_R(k) = k`$), the backreaction coupling $`\gamma_{\mathrm{back}}`$ modulates the coordinate-time clock $`t(k) = \Sigma_{j=0}^{k-1} \sqrt{1 - \gamma_{\mathrm{back}} \cdot j / N_0}`$ while preserving exact bipartite qubit conservation and the unitary state trajectory. Comparing $`\gamma_{\mathrm{back}} = 1.0`$, intermediate $`\gamma_{\mathrm{back}} = 0.5`$, and the static-capacity negative control $`\gamma_{\mathrm{back}} = 0`$:

- $`t_{\mathrm{Page}}(\gamma = 1.0) = 4.454367`$
- $`t_{\mathrm{Page}}(\gamma = 0.5) = 4.739744`$
- $`t_{\mathrm{Page}}(static \gamma = 0) = 5.000000`$ (relative Page-time advance 10.91%)

Both Von Neumann entanglement entropy $`S_{\mathrm{rad}}(k)`$ and Rényi-2 entropy $`S_2(k)`$ are computed via two independent numerical methods: explicit reduced density matrix $`\rho_R = Tr_H(|\Psi\rangle\langle\Psi|)`$ diagonalized by Hermitian Jacobi, and direct rectangular complex one-sided Jacobi SVD on the bipartite state matrix $`\Psi_{h,r}`$ without forming Gram matrices. Across all 11 steps, maximum dual-method discrepancy is $`7.55 \times 10^{-15}`$ nats for `S_rad`, $`9.33 \times 10^{-15}`$ nats for $`S_2`$, and $`6.33 \times 10^{-15}`$ for reduced-state trace normalization $`|\mathrm{Tr}(\rho_R) - 1|`$.

| $`k`$ | $`N_H`$ | $`A(k)`$ | `t_back` | `t_stat` | `S_rad` (nats) | Dual SVD Diff | $`S_2`$ (nats) | $`S_2`$ SVD Diff | Analytical Page (nats) | Thermal Hawking Control (nats) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 10 | 10.0 | 0.0000 | 0.0000 | 0.00000 | $`0.0 \times 10^{+0}`$ | 0.00000 | $`0.0 \times 10^{+0}`$ | 0.00000 | 0.00000 |
| 1 | 9 | 9.0 | 1.0000 | 1.0000 | 0.68795 | $`1.1 \times 10^{-16}`$ | 0.68283 | $`8.9 \times 10^{-16}`$ | 0.69168 | 0.69315 |
| 2 | 8 | 8.0 | 1.9487 | 2.0000 | 1.37616 | $`2.2 \times 10^{-16}`$ | 1.36638 | $`1.1 \times 10^{-15}`$ | 1.37897 | 1.38629 |
| 3 | 7 | 7.0 | 2.8431 | 3.0000 | 2.04601 | $`0.0 \times 10^{+0}`$ | 2.01568 | $`1.3 \times 10^{-15}`$ | 2.04868 | 2.07944 |
| 4 | 6 | 6.0 | 3.6798 | 4.0000 | 2.64146 | $`4.0 \times 10^{-15}`$ | 2.53441 | $`4.4 \times 10^{-15}`$ | 2.64810 | 2.77259 |
| 5 | 5 | 5.0 | 4.4544 | 5.0000 | 2.96642 | $`7.5 \times 10^{-15}`$ | 2.77581 | $`9.3 \times 10^{-15}`$ | 2.96631 | 3.46574 |
| 6 | 4 | 4.0 | 5.1615 | 6.0000 | 2.64589 | $`3.6 \times 10^{-15}`$ | 2.54682 | $`4.4 \times 10^{-15}`$ | 2.64810 | 4.15888 |
| 7 | 3 | 3.0 | 5.7939 | 7.0000 | 2.05641 | $`0.0 \times 10^{+0}`$ | 2.03490 | $`0.0 \times 10^{+0}`$ | 2.04868 | 4.85203 |
| 8 | 2 | 2.0 | 6.3417 | 8.0000 | 1.38314 | $`2.2 \times 10^{-16}`$ | 1.37998 | $`6.7 \times 10^{-16}`$ | 1.37897 | 5.54518 |
| 9 | 1 | 1.0 | 6.7889 | 9.0000 | 0.69237 | $`4.4 \times 10^{-16}`$ | 0.69159 | $`2.2 \times 10^{-15}`$ | 0.69168 | 6.23832 |
| 10 | 0 | 0.0 | 7.1051 | 10.0000 | 0.00000 | $`0.0 \times 10^{+0}`$ | 0.00000 | $`0.0 \times 10^{+0}`$ | 0.00000 | 6.93147 |

Peak unitary entropy reaches 2.966425 nats against the exact Page average 2.966305 nats before turning over cleanly to exact final unitarity $`S_{\mathrm{rad}}(t_{\mathrm{end}}) = 0.00 \times 10^{+0}`$ and $`S_2(t_{\mathrm{end}}) = 0.00 \times 10^{+0}`$, while the non-unitary thermal-trace Hawking control grows monotonically to $`10 \ln 2 = 6.931472`$ nats.

### 1B Hayden-Preskill Mutual Information Recovery and Scrambling Depth

An old black hole past Page time is prepared on 10 qubits with reference qubit $`A`$ (qubit 0) maximally entangled with an infalling diary qubit $`D`$ (qubit 9, deepest in the 5-qubit active horizon $`\{5, 6, 7, 8, 9\}`$), while early radiation $`B`$ ($`\{1, 2, 3, 4\}`$) is maximally entangled with horizon qubits $`\{5, 6, 7, 8\}`$. Late radiation releases qubits $`5, 6, 7, 8, 9`$ in sequence.

- **Unscrambled negative control (0 scrambling layers, $`k_{\mathrm{late}} = 3`$)**: $`I(A : R, B) = 0.000000`$ bits.
- **Scrambling depth curve at $`k_{\mathrm{late}} = 3`$ ($`L = 0\text{–}7`$)**: $`L0 = 0.0000`$, $`L1 = 0.0000`$, $`L2 = 0.5322`$, $`L3 = 1.8361`$, $`L4 = 1.9472`$, $`L5 = 1.9839`$, $`L6 = 1.9839`$, $`L7 = 1.9682`$ bits (3 layers to reach 90% of the scrambled plateau).

| `k_late` | $`N_H`$ | $`S(A)`$ (bits) | $`S(R, B)`$ (bits) | $`S(A, R, B)`$ (bits) | `I(A : R, B)` (bits) | Dual Entropy Diff (bits) |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 5 | 1.00000 | 4.00000 | 5.00000 | 0.000000 | $`6.4 \times 10^{-16}`$ |
| 1 | 4 | 1.00000 | 4.45887 | 4.00000 | 1.458874 | $`1.4 \times 10^{-14}`$ |
| 2 | 3 | 1.00000 | 3.87253 | 3.00000 | 1.872534 | $`3.8 \times 10^{-15}`$ |
| 3 | 2 | 1.00000 | 2.96817 | 2.00000 | 1.968175 | $`6.4 \times 10^{-16}`$ |
| 4 | 1 | 1.00000 | 1.99581 | 1.00000 | 1.995809 | $`3.2 \times 10^{-16}`$ |
| 5 | 0 | 1.00000 | 1.00000 | 0.00000 | 2.000000 | $`0.0 \times 10^{+0}`$ |

### 1C Planck-Cell D₄ Horizon Remnant Discrete Echo Comb

A 1D tortoise-coordinate cavity of length $`L_{\mathrm{cav}} \in \{12, 18\}`$ terminated by a reflective Planck-cell $`D_4`$ inner boundary and a partially reflecting angular-momentum barrier $`V_b = 1.45`$ coupled to an exterior bath ($`L_{\mathrm{ext}} = 110`$) produces discrete quasi-normal echo resonances whose frequency comb spacing $`\Delta\omega`$ (extracted from exact continued-fraction local density of states at $`\eta = 0.012`$) matches the unitary time-domain wavepacket echo arrival period `T_echo` via $`\Delta\omega \cdot T_{\mathrm{echo}} \approx 2\pi`$.

| Cavity Length `L_cav` | $`\Delta\omega`$ | `T_echo` | $`(\Delta\omega \cdot T_{\mathrm{echo}}) / (2\pi)`$ | Remnant Echo Peak | Absorbing-Horizon Control Peak | Contrast Ratio |
| --- | --- | --- | --- | --- | --- | --- |
| 12 | 0.236616 | 28.2540 | 1.06401 | 0.65565 | 0.03410 | $`19.2\times`$ |
| 18 | 0.158112 | 40.5000 | 1.01916 | 0.60760 | 0.02521 | $`24.1\times`$ |

### 1D Bare D₄ Heat Kernel and Logarithmic Entropy

Using exact $`B_4`$-symmetry-reduced 4D Brillouin-zone quadrature on unit-covolume $`D_4`$ ($`s = 2^{-1/4}`$) and hypercubic $`\mathbb{Z}^4`$ ($`a = 1`$) grids ($`M = 32`$ coarse vs $`M = 48`$ fine):

- **Real-space cross-check**: Exact real-space diagonalization of a 128-site periodic $`D_4`$ torus matches the momentum-space heat kernel at $`t = 1.0`$ to $`2.09 \times 10^{-15}`$.
- **Asymptotic $`D_4`$ first coefficient**: 3-point Richardson extrapolation on $`t \in \{4, 6, 8\}`$ extracts $`c_1^{(D_4)} = 0.354282`$ against the exact analytical value $`a_{D_4}^2 / 4 = \sqrt{2} / 4 = 0.353553`$ (difference $`7.29 \times 10^{-4}`$).

| Proper Time $`t`$ | $`K_{D_4}(t)`$ ($`M = 48`$) | Grid Conv (`32 -> 48`) | $`(4\pi t)^2 K_{D_4}(t)`$ | $`1 + c_1/t`$ | $`\mathbb{Z}^4`$ vs Analytic Bessel $`[e^{-2t} I_0(2t)]^4`$ Err |
| --- | --- | --- | --- | --- | --- |
| 1.0 | $`1.160246 \times 10^{-2}`$ | $`7.6 \times 10^{-15}`$ | 1.832187 | 1.353553 | $`1.91 \times 10^{-16}`$ |
| 2.0 | $`1.965885 \times 10^{-3}`$ | $`1.1 \times 10^{-15}`$ | 1.241760 | 1.176777 | $`3.90 \times 10^{-15}`$ |
| 4.0 | $`4.356789 \times 10^{-4}`$ | $`3.6 \times 10^{-15}`$ | 1.100794 | 1.088388 | $`2.89 \times 10^{-14}`$ |
| 6.0 | $`1.871799 \times 10^{-4}`$ | $`3.4 \times 10^{-11}`$ | 1.064098 | 1.058926 | $`1.45 \times 10^{-14}`$ |
| 8.0 | $`1.035988 \times 10^{-4}`$ | $`7.8 \times 10^{-9}`$ | 1.047019 | 1.044194 | $`1.25 \times 10^{-14}`$ |

Spherical 3+1D vacuum entanglement entropy $`S(R)`$ across $`R \in \{4, 6, 8, 10, 12\}`$ (with $`R_{\mathrm{eff}} = R + 0.5`$) is computed by exact covariance-matrix symplectic diagonalization summing discrete partial waves $`l \le 96`$ ($`N_{\mathrm{rad}} \in \{112, 147\}`$ for $`l \le 24`$ and $`N_{\mathrm{rad}} \in \{64, 84\}`$ for $`25 \le l \le 96`$) plus Gauss-Legendre Euler-Maclaurin quadrature in $`u = 1/l`$ up to $`l_{\mathrm{high}} \in \{1400, 2200\}`$ and the exact analytical $`l^{-3}(a \ln l + b)`$ asymptotic tail.

| Cut Radius $`R`$ | `R_eff` | $`S_{\mathrm{bare}}(R)`$ | Bare Resolution Shift | $`S_{D_4}(R)`$ | $`D_4`$ Resolution Shift |
| --- | --- | --- | --- | --- | --- |
| 4 | 4.5 | 5.930187 | $`3.1 \times 10^{-5}`$ | 3.830818 | $`4.7 \times 10^{-5}`$ |
| 6 | 6.5 | 12.425241 | $`3.1 \times 10^{-5}`$ | 8.044894 | $`4.7 \times 10^{-5}`$ |
| 8 | 8.5 | 21.284841 | $`3.1 \times 10^{-5}`$ | 13.794087 | $`4.8 \times 10^{-5}`$ |
| 10 | 10.5 | 32.508426 | $`3.1 \times 10^{-5}`$ | 21.077828 | $`4.8 \times 10^{-5}`$ |
| 12 | 12.5 | 46.095760 | $`3.2 \times 10^{-5}`$ | 29.895881 | $`4.9 \times 10^{-5}`$ |

4-point collocation ($`S(R) = \alpha_A R^2 + c_{\mathrm{log}} \ln R + c_0 + c_{-2} R^{-2}`$) across Windows `[4.5, 6.5, 8.5, 10.5]` and `[6.5, 8.5, 10.5, 12.5]`:

- **Bare radial dispersion**: $`\alpha_A = [0.295417, 0.295417]`$, $`c_{\mathrm{log}} = [-0.010449, -0.010602]`$ (target $`-1/90 = -0.011111`$).
- **$`D_4`$ quartic-softened dispersion**: $`\alpha_A = [0.191737, 0.191738]`$, $`c_{\mathrm{log}} = [-0.010437, -0.010662]`$.

The non-universal UV area coefficient $`\alpha_A`$ shifts by 35.1% (0.295417 vs 0.191738) when switching dispersion, while the universal logarithmic coefficient $`c_{\mathrm{log}}`$ remains UV-invariant to $`6.0 \times 10^{-5}`$ and converges monotonically toward the 4D flat-sphere conformal anomaly $`-1/90 = -0.011111`$.

Direct 4D Ricci-flat Schwarzschild curvature-tensor matrix traces reproduce Sen's continuum 1-loop logarithmic black-hole entropy coefficients to machine precision:

| Spin Sector | Exact Rational | Continuum Value | Matrix-Trace Value | Error |
| --- | --- | --- | --- | --- |
| Real scalar | `+1/90` | 0.011111 | 0.011111 | $`0.0 \times 10^{+0}`$ |
| Weyl fermion | `+7/360` | 0.019444 | 0.019444 | $`2.1 \times 10^{-17}`$ |
| Maxwell vector | `-13/90` | $`-0.144444`$ | $`-0.144444`$ | $`0.0 \times 10^{+0}`$ |
| Einstein graviton (local) | `+106/45` | 2.355556 | 2.355556 | $`8.9 \times 10^{-16}`$ |

Adding the Schwarzschild microcanonical rotational zero-mode shift $`-1.500`$ yields the microcanonical Schwarzschild graviton coefficient $`77/90 = 0.855556`$.

Exact bare finite-cutoff 1-loop and 2-loop 4D lattice integrals:

- **Bare 1-loop massless tadpole (`M = 32 -> 48` Richardson)**: $`I_{D_4} = 0.19548746`$, $`I_{\mathbb{Z}^4} = 0.15493333`$ (relative error vs exact Watson integral 0.15493339023 is $`3.92 \times 10^{-7}`$).
- **Bare 2-loop figure-eight ($`I^2 / 8`$)**: $`fig8_{D_4} = 0.00477692`$, $`fig8_{\mathbb{Z}^4} = 0.00300054`$.
- **Exact 4D 2-loop lattice vacuum sunset $`I_{\mathrm{sunset}}(m) = \Sigma_x [G(x; m)]^3`$ ($`m = 0.50`$, $`m^2 = 0.25`$, true mass dimension $`[M^{+2}] = a^{-2}`$ with 3 independent propagators and exact momentum conservation $`k_1 + k_2 + k_3 = 0`$)**:
  - $`D_4`$ periodic boxes $`L \in \{12, 16, 20\}`$: 0.00622775, 0.00622203, 0.00622144 (`L = 16 -> 20` finite-volume convergence $`9.48 \times 10^{-5}`$).
  - $`\mathbb{Z}^4`$ periodic boxes $`L \in \{12, 16, 20\}`$: 0.00322542, 0.00322413, 0.00322402 (`L = 16 -> 20` finite-volume convergence $`3.19 \times 10^{-5}`$).
  - Triple independent cross-checks: $`L = 4`$ separable 4D cosine DFT vs direct $`O(L^8)`$ double-momentum sum $`5.70 \times 10^{-15}`$ ($`D_4`$) and $`3.44 \times 10^{-16}`$ ($`\mathbb{Z}^4`$), $`D_4`$ odd-parity site cancellation residual $`3.30 \times 10^{-17}`$, $`L = 4`$ real-space discrete Green's function equation $`((\Delta + m^2) G)(x) = \delta_{x,0}`$ residual $`1.22 \times 10^{-16}`$, and $`G(0; m)`$ vs direct massive momentum tadpole error $`5.00 \times 10^{-16}`$.

## Experiment 2 Level-3 Bahr-Dittrich Dome Refinement and Curved Off-Center Gribov Horizon

### 2A Conforming 4D Kuhn-Freudenthal On-Shell Radial-Dome Refinement vs Barycenter 1-5 Pancake Control

To extend Bahr-Dittrich refinement cleanly to Level 3 without aspect-ratio collapse, each of the 16 top simplices of the curved 4D 16-cell star ($`K = 0.161745`$, target deficit $`\varepsilon_0 = 0.10`$ rad) is subdivided by conforming shape-regular 4D Kuhn-Freudenthal triangulation of order $`m \in \{1, 2, 3, 4\}`$ ($`S = 16 m^4 = 16, 256, 1296, 4096`$ 4-simplices, 0 non-manifold tetrahedra, $`V_{\mathrm{fine}} = 0, 32, 120, 312`$ total fine vertices). Boundary vertices are pinned to the coarse circumsphere of squared radius $`R_0^2`$ computed strictly from initial coarse edge lengths (no external target curvature $`K`$ baked into fine heights), while all $`N_z = 0, 8, 40, 128`$ strictly interior fine vertices carry free radial dome displacements $`\rho_v`$ initialized from a perturbed non-spherical guess ($`\rho_v = +0.001`$) and solved strictly on-shell ($`\partial S_{\mathrm{Regge}} / \partial\rho_v = 0`$, `||g_z|| ≤ 3.38e-13`) via damped Newton. The effective coarse ray Hessian is assembled via the genuine Schur complement $`H_{\mathrm{eff}} = H_{\mathrm{cc}} - H_{\mathrm{cz}} H_{zz}^{-1} H_{\mathrm{zc}}`$ and cross-checked against central finite differences of the re-solved on-shell coarse gradient ($`\le 1.89 \times 10^{-8}`$).

**Conforming 4D Kuhn-Freudenthal on-shell radial dome on $`S^4(K)`$ ($`\Lambda = 3K`$, $`weyl = 0`$):**

| Level | $`m`$ | $`S`$ | `E_fine` | $`N_z`$ (Interior) | `V_fine` (Total) | Bad Tets | $`\vert g_z\vert`$ | $`\vert g_c\vert`$ | Schur vs FD Err | $`\vert \lambda_{\mathrm{gauge}}\vert`$ | $`\vert \lambda_g\vert / \vert \lambda_{\mathrm{phys}}\vert`$ | Suppression vs Bare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `level-0-bare` | 1 | 16 | 0 | 0 | 0 | 0 | $`0.00 \times 10^{+0}`$ | $`3.12 \times 10^{-15}`$ | $`5.25 \times 10^{-10}`$ | $`1.9722 \times 10^{-3}`$ | $`9.837 \times 10^{-4}`$ | $`1.000\times`$ |
| `level-1-kuhn-m2` | 2 | 256 | 248 | 8 | 32 | 0 | $`3.87 \times 10^{-14}`$ | $`1.18 \times 10^{-14}`$ | $`1.16 \times 10^{-8}`$ | $`5.4902 \times 10^{-4}`$ | $`2.329 \times 10^{-4}`$ | $`3.592\times`$ |
| `level-2-kuhn-m3` | 3 | 1296 | 1128 | 40 | 120 | 0 | $`2.56 \times 10^{-13}`$ | $`1.29 \times 10^{-13}`$ | $`1.18 \times 10^{-8}`$ | $`2.7316 \times 10^{-4}`$ | $`2.604 \times 10^{-4}`$ | $`7.220\times`$ |
| `level-3-kuhn-m4` | 4 | 4096 | 3296 | 128 | 312 | 0 | $`2.60 \times 10^{-13}`$ | $`1.09 \times 10^{-13}`$ | $`1.28 \times 10^{-8}`$ | $`1.6254 \times 10^{-4}`$ | $`2.607 \times 10^{-3}`$ | $`12.134\times`$ |

The gauge-breaking quadratic mean eigenvalue decays monotonically across all 4 on-shell levels with log-log convergence slope $`-1.797`$ (approaching asymptotic $`O(m^{-2})`$).

**Conforming 4D Kuhn-Freudenthal on-shell radial dome on inhomogeneous Weyl star ($`\Lambda = 3K`$, $`weyl = 0.02`$):**

| Level | $`S`$ | $`N_z`$ (Interior) | `V_fine` (Total) | $`\vert g_z\vert`$ | $`\vert g_c\vert`$ | Schur vs FD Err | $`\vert \lambda_{\mathrm{gauge}}\vert`$ | $`\vert \lambda_g\vert / \vert \lambda_{\mathrm{phys}}\vert`$ | Suppression vs Bare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `level-0-bare` | 16 | 0 | 0 | $`0.00 \times 10^{+0}`$ | $`4.52 \times 10^{-15}`$ | $`2.80 \times 10^{-10}`$ | $`1.9405 \times 10^{-3}`$ | $`9.718 \times 10^{-4}`$ | $`1.000\times`$ |
| `level-1-kuhn-m2` | 256 | 8 | 32 | $`9.65 \times 10^{-14}`$ | $`1.83 \times 10^{-14}`$ | $`1.01 \times 10^{-8}`$ | $`5.2090 \times 10^{-4}`$ | $`2.203 \times 10^{-4}`$ | $`3.725\times`$ |
| `level-2-kuhn-m3` | 1296 | 40 | 120 | $`2.80 \times 10^{-13}`$ | $`5.04 \times 10^{-14}`$ | $`1.63 \times 10^{-8}`$ | $`2.5239 \times 10^{-4}`$ | $`2.408 \times 10^{-4}`$ | $`7.689\times`$ |
| `level-3-kuhn-m4` | 4096 | 128 | 312 | $`3.38 \times 10^{-13}`$ | $`2.75 \times 10^{-14}`$ | $`1.89 \times 10^{-8}`$ | $`1.4484 \times 10^{-4}`$ | $`3.265 \times 10^{-4}`$ | $`13.398\times`$ |

Suppression remains strictly monotone across all 4 on-shell levels (`1.000× -> 3.725× -> 7.689× -> 13.398×`), directly comparable on an apples-to-apples dynamical on-shell Schur basis against the 1-5 Pachner negative control.

**Paired negative control (barycenter-only recursive 1-5 Pachner dome, $`weyl = 0.08`$):**

| Level | $`S`$ | $`N_z`$ | $`\vert g_z\vert`$ | $`\vert \lambda_{\mathrm{gauge}}\vert`$ | $`\vert \lambda_g\vert / \vert \lambda_{\mathrm{phys}}\vert`$ | Suppression vs Bare |
| --- | --- | --- | --- | --- | --- | --- |
| `level-0-bare` | 16 | 0 | $`0.00 \times 10^{+0}`$ | $`7.4721 \times 10^{-3}`$ | $`4.232 \times 10^{-3}`$ | $`1.000\times`$ |
| `level-1-1-5-dome` | 80 | 16 | $`3.45 \times 10^{-15}`$ | $`2.6283 \times 10^{-3}`$ | $`1.490 \times 10^{-3}`$ | $`2.843\times`$ |
| `level-2-1-5-dome` | 400 | 96 | $`1.93 \times 10^{-14}`$ | $`2.0041 \times 10^{-3}`$ | $`1.137 \times 10^{-3}`$ | $`3.728\times`$ |
| `level-3-1-5-pancake` | 2000 | 496 | $`1.00 \times 10^{-13}`$ | $`8.8709 \times 10^{-3}`$ | $`5.070 \times 10^{-3}`$ | $`0.842\times`$ |

Barycenter-only 1-5 recursion leaves the coarse boundary faces un-subdivided, causing `1:125` pancake aspect-ratio collapse at Level 3 where gauge breaking worsens past the bare star ($`0.842\times`$), demonstrating why shape-regular conforming subdivision is mandatory beyond Level 2.

### 2B Curved Off-Center Discrete Faddeev-Popov Operator and Gribov Horizon on $`S^4(K = 4\,\mathrm{s})`$

On the curved 4-sphere $`S^4(K = 4\,\mathrm{s})`$ of radius $`R = 1 / (2 \sqrt{s})`$ (stereographic metric $`dx^2 / (1 + s |x|^2)^2`$, geodesic squared distance $`u_k(\xi; s) = \theta_k^2 / (4\,\mathrm{s})`$) with asymmetric boundary scales `[0.78, 1.04, 1.08, 1.12]` and unequal off-center weights `[1.0, 1.0, 1.04, 0.96, 1.03, 0.97, 1.02, 0.98]`, the purely geometric harmonic-map plus antipodal-pair quartic ($`\kappa_4 = 0.5`$) gauge functional is $`F(\xi; s) = (1/2) \Sigma_k w_k u_k(\xi; s) + (\kappa_4 / 4) \Sigma_{\mu=0}^3 (u_{2\mu} - u_{2\mu+1})^4`$. Because $`(u_{2\mu} - u_{2\mu+1})^4`$ vanishes to third order at $`\xi = 0`$, the discrete Gribov horizon $`s_G`$ is controlled by the exact $`S^4`$ Jacobi-field conjugate point while $`\kappa_4 > 0`$ yields a clean supercritical pitchfork bifurcation.

- **Analytical vs central finite-difference $`\Delta_{\mathrm{FP}}`$ error**: $`1.98 \times 10^{-10}`$.
- **Dual Bunch-Kaufman $`1\times1 + 2\times2`$ symmetric $`LDL^T`$ vs Jacobi determinant max error**: $`2.59 \times 10^{-16}`$ with 100% exact Sylvester inertia agreement and 0 skipped pivots across every sweep point.
- **Exact bisected discrete Gribov horizon**: $`s_G = 1.2450396506`$ (sectional curvature $`K_G = 4 s_G = 4.98015860`$), $`|\lambda_{\mathrm{min}}(s_G)| = 2.73 \times 10^{-14}`$, mean interior deficit 1.06880 rad.

| $`s`$ | Mean Deficit (rad) | `\|\|ξ_*\|\|` | `\|\|χ\|\|` | $`\lambda_{\mathrm{min}}`$ (Jacobi) | Min $`LDL^T`$ Pivot | $`\det \Delta_{\mathrm{FP}}`$ | Dual Det Err | Pos $`(Jacobi / LDL^T)`$ | Inside $`\Omega`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | 0.0000 | 0.01430 | $`4.0 \times 10^{-16}`$ | 8.00000 | 8.00000 | `4148.16939` | $`0.0 \times 10^{+0}`$ | 4 / 4 | true |
| 0.25 | 0.4847 | 0.01696 | $`2.8 \times 10^{-16}`$ | 5.89593 | 5.89593 | `1437.74711` | $`0.0 \times 10^{+0}`$ | 4 / 4 | true |
| 0.50 | 0.7487 | 0.02099 | $`1.0 \times 10^{-16}`$ | 4.13413 | 4.13413 | 438.11738 | $`2.6 \times 10^{-16}`$ | 4 / 4 | true |
| 0.80 | 0.9288 | 0.02967 | $`2.3 \times 10^{-16}`$ | 2.31710 | 2.31710 | 73.32105 | $`1.9 \times 10^{-16}`$ | 4 / 4 | true |
| 1.00 | 1.0046 | 0.04109 | $`6.5 \times 10^{-15}`$ | 1.23449 | 1.23449 | 13.93632 | $`0.0 \times 10^{+0}`$ | 4 / 4 | true |
| 1.15 | 1.0470 | 0.05747 | $`1.6 \times 10^{-16}`$ | 0.47144 | 0.47144 | 2.05641 | $`1.5 \times 10^{-16}`$ | 4 / 4 | true |
| 1.24 | 1.0677 | 0.07464 | $`4.7 \times 10^{-16}`$ | 0.02499 | 0.02499 | 0.05809 | $`1.3 \times 10^{-17}`$ | 4 / 4 | true |
| 1.32 | 1.0831 | 0.09952 | $`3.1 \times 10^{-16}`$ | $`-0.37708`$ | $`-0.37708`$ | $`-0.52292`$ | $`0.0 \times 10^{+0}`$ | 3 / 3 | false |
| 1.40 | 1.0933 | 0.14604 | $`1.0 \times 10^{-14}`$ | $`-0.82510`$ | $`-0.82510`$ | $`-0.88007`$ | $`5.9 \times 10^{-17}`$ | 3 / 3 | false |

At post-horizon curvature $`s = 1.3250 > s_G`$, all 3 Gribov copies solve $`\chi(\xi) = 0`$ to $`< 1 \times 10^{-15}`$ with exact Poincaré-Hopf index sum $`-1 + 1 + 1 = +1`$. Independently, direct raw Gaussian-delta gauge-orbit quadrature over $`t \in [-0.24, +0.24]`$ (zero root-finding inside the integral) yields signed weight $`W_{\mathrm{signed}} = 1.0000000000`$ versus unsigned weight $`W_{\mathrm{unsigned}} = 3.0000000000`$ (exact $`3\times`$ Gribov overcount):

| Copy Branch | `\|\|ξ\|\|` | `\|\|χ\|\|` | $`\det \Delta_{\mathrm{FP}}`$ | `sgn(det)` | $`\lambda_{\mathrm{min}}`$ |
| --- | --- | --- | --- | --- | --- |
| `primary_saddle_branch` | 0.10158 | $`5.0 \times 10^{-16}`$ | $`-0.54389`$ | $`-1`$ | $`-0.40314`$ |
| `bifurcated_copy_plus` | 0.18145 | $`6.5 \times 10^{-16}`$ | $`+0.71692`$ | $`+1`$ | $`+0.55536`$ |
| `bifurcated_copy_minus` | 0.18145 | $`6.5 \times 10^{-16}`$ | $`+0.71692`$ | $`+1`$ | $`+0.55536`$ |

Non-tautological Faddeev-Popov gauge-orbit invariance of physical observables ($`12 \times 12`$ Gauss-Legendre curvature-shear window comparing Gauge 1 vs strictly positive-definite Gauge 2, transporting all 9 vertices of the physical curved star on $`S^4(K = 4\,\mathrm{s})`$ to the actual solved off-center slice vertex $`\xi_*^{(a)}(s)`$ via exact $`\mathrm{SO}(5)`$ isometry and integrating the smoothed Gaussian-delta gauge orbit numerically):

- **Non-trivial slice geometry inside $`s = 0.55 \pm 0.35`$ ($`s \in [0.20, 0.90] < s_G`$)**: Gauge 1 and Gauge 2 solve to distinct off-center vertices separated by `||ξ_*^{(1)} - ξ_*^{(2)}|| ∈ [0.01342, 0.03044]`, with Faddeev-Popov determinant ratio varying by $`25.7\times`$ ($`|det_1 / det_2| \in [0.0195, 0.5004]`$) and $`\mathrm{SO}(5)`$ star edge-length isometry verified to $`2.00 \times 10^{-15}`$.
- **Inside first Gribov region WITH $`\det \Delta_{\mathrm{FP}}`$ (raw Gaussian-delta orbit quadrature)**: $`\langle V_4\rangle`$ relative error $`3.71 \times 10^{-13}`$, $`\langle A_h\rangle`$ relative error $`2.17 \times 10^{-13}`$, `Var(q)` relative error $`4.96 \times 10^{-14}`$.
- **Paired negative control inside first Gribov region WITHOUT $`|\det \Delta_{\mathrm{FP}}|`$**: omitting the Faddeev-Popov determinant breaks gauge invariance across all three observables by $`\langle V_4\rangle = 18.42\%`$, $`\langle A_h\rangle = 10.93\%`$, and $`Var(q) = 3.28\%`$.
- **Paired negative control across Gribov horizon ($`s = 1.22 \pm 0.11`$, crossing $`s_G`$)**: naive single-branch signed integration breaks gauge invariance by $`\langle V_4\rangle = 26.37\%`$, $`\langle A_h\rangle = 14.25\%`$, and $`Var(q) = 11.00\%`$, while naive unsigned multi-copy integration ($`|\det \Delta_{\mathrm{FP}}|`$) breaks gauge invariance by $`\langle V_4\rangle = 3.66\%`$, $`\langle A_h\rangle = 1.98\%`$, and $`Var(q) = 1.54\%`$.

## Experiment 3 Multi-Sheet Riemann Continuation Past A_h = 0 and V₄ = 0

For the complexified 1-modulus Lorentzian 16-cell causal diamond ($`L_0 = 1.08`$, $`L_b = 1.0`$, $`T_b = 0.45`$, orbit multiplicity 16) in complex timelike squared edge length $`z = s_{01} \in \mathbb{C}`$, the exact algebraic lightcone singularities on the real axis are:

- Slant triangle area branch point ($`A_{\mathrm{slant}}^2 = 0`$): $`z_{A1} = 0.0349583213`$
- Tetrahedron volume / dihedral branch point ($`V_3^2 = 0`$, $`b_{22} = 0`$): $`z_{tet1} = 0.0733855419`$
- 4-simplex volume branch point ($`V_4^2 = 0`$): $`z_{V1} = 0.1191694521`$

The closed-form 10-hinge Regge action summing all four $`S_3`$ hinge orbits (3 slant interior, 3 spatial interior, 3 slant boundary, and 1 equatorial boundary minus $`\Lambda V_4`$) matches the holomorphic Schlafli derivative `dI/dz` via central finite differences to relative error $`2.08 \times 10^{-9}`$. Both the multi-sheet $`R_2`$ continuation and the principal-branch `Math.sqrt` negative control evaluate this exact same 10-hinge Regge action functional around circles of radius $`r = 0.02`$ enclosing $`z_{A1}`$ and $`z_{V1}`$ individually:

| Branch Point | Location | $`2\pi`$ Winding | $`4\pi`$ Winding | $`2\pi`$ Sign-Flip Err | $`4\pi`$ Return Err | $`4\pi`$ Action Err | $`R_2`$ Cauchy ($`4\pi`$) | Principal `sqrt` Max Jump | Principal `sqrt` Cauchy Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`area_{\mathrm{zero},A,h}`$ | 0.034958 | $`2.000000\pi`$ | $`4.000000\pi`$ | $`1.22 \times 10^{-16}`$ | $`2.45 \times 10^{-16}`$ | $`2.70 \times 10^{-13}`$ | $`3.49 \times 10^{-16}`$ | 173.9735 | $`2.21 \times 10^{-3}`$ |
| $`volume_{\mathrm{zero},V,4}`$ | 0.119169 | $`2.000000\pi`$ | $`4.000000\pi`$ | $`1.22 \times 10^{-16}`$ | $`2.45 \times 10^{-16}`$ | $`1.26 \times 10^{-14}`$ | $`5.27 \times 10^{-17}`$ | 145.2647 | $`3.09 \times 10^{-2}`$ |

With **zero Gaussian localization regulator ($`\alpha = 0`$)**, the **saddle-normalized** oscillatory Lorentzian Regge partition function $`Z(\Lambda) = \int \exp(I(z) - I(z_*)) dz`$ is evaluated across $`\Lambda \in \{5, 15, 20, 30\}`$ by two independent methods in the exact same $`R_2`$ homotopy class (passing under $`z_{A1}`$ onto Sheet $`-1`$ of $`A_h`$ and crossing upward strictly between $`z_{A1}`$ and $`z_{tet1}`$):

1. **Method 1**: Branch-avoiding deformed multi-sheet complex Gauss-Legendre contour quadrature ($`N = 8`$ vs $`N = 16`$ per subsegment, 6-point Gauss-Legendre substeps).
2. **Method 2**: Holomorphically phase-projected steepest-descent Picard-Lefschetz thimble ODE flow ($`dz/ds = -conj(dI/dz) / |dI/dz|`$, $`h \in \{0.006, 0.003\}`$) with exact $`O(h^5)`$ cubic-Hermite tangent-Simpson quadrature descending to $`\mathrm{Re}(I - I_*) \le -34`$.

| $`\Lambda`$ | Real Saddle $`z_*`$ | $`\vert dI(z_*)\vert`$ | $`z_{A1} - z_*`$ | Right Sheet $`A`$ | Max $`\vert \mathrm{Im}(I)\vert`$ Drift | `Z_thimble` (Saddle-Normalized) | `Z_contour` (Saddle-Normalized) | Dual Err | RK4 Conv | GL Conv | Naive Principal `sqrt` Err |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | $`-0.2142854`$ | $`2.6 \times 10^{-13}`$ | 0.24924 | $`-1`$ | $`8.9 \times 10^{-11}`$ | `0.080857 - 0.611672i` | `0.080857 - 0.611672i` | $`1.15 \times 10^{-9}`$ | $`2.06 \times 10^{-9}`$ | $`4.50 \times 10^{-10}`$ | 11.83% |
| 15 | $`-0.0440199`$ | $`1.3 \times 10^{-13}`$ | 0.07898 | $`-1`$ | $`9.9 \times 10^{-15}`$ | `0.105056 - 0.163671i` | `0.105056 - 0.163671i` | $`7.45 \times 10^{-10}`$ | $`3.92 \times 10^{-9}`$ | $`2.02 \times 10^{-9}`$ | 437.32% |
| 20 | $`-0.0247857`$ | $`1.3 \times 10^{-13}`$ | 0.05974 | $`-1`$ | $`1.0 \times 10^{-14}`$ | `0.082259 - 0.118472i` | `0.082259 - 0.118472i` | $`4.97 \times 10^{-10}`$ | $`7.81 \times 10^{-9}`$ | $`2.73 \times 10^{-9}`$ | 691.19% |
| 30 | $`-0.0047599`$ | $`1.5 \times 10^{-14}`$ | 0.03972 | $`-1`$ | $`1.0 \times 10^{-14}`$ | `0.057316 - 0.076253i` | `0.057316 - 0.076253i` | $`1.48 \times 10^{-9}`$ | $`2.15 \times 10^{-8}`$ | $`4.23 \times 10^{-9}`$ | 1183.53% |

Every cosmological constant up to $`\Lambda = 30`$ (double the earlier localization wall) converges monotonically along its Lefschetz thimble with dual-method agreement between $`4.97 \times 10^{-10}`$ and $`1.48 \times 10^{-9}`$, while the principal-branch `Math.sqrt` negative control fails catastrophically once the contour lifts onto the second sheet (437.32% to 1183.53% error).

## Parameter and Regulator Disclosure

- **Fitted continuous parameters**: $`k_{\mathrm{continuous}} = 0`$
- **Fitted discrete choices**: $`k_{\mathrm{discrete}} = 3`$ (10-qubit evaporation circuit depth/architecture, Kuhn-Freudenthal subdivision order $`m \le 4`$ with $`\kappa_4 = 0.5`$ supercritical quartic gauge term, and 1-modulus causal diamond geometry)
- **Independent quantitative observables verified**: 30
- **Unit system**: Natural lattice units ($`\hbar = c = k_B = a_0 = 1`$) with entropies explicitly tagged in nats or bits
- **Metric signature**: Mostly-plus Lorentzian $`\eta = \mathrm{diag}(-1, +1, +1, +1)`$ for Experiment 3 and Euclidean `(+, +, +, +)` for the Regge star and 4D heat kernel
- **Regulators and tolerances**:
  - Experiment 1A/1B: Exact 10-qubit statevector ($`\dim = 1024`$), exact $`W(F_4)`$ Hadamard $`H_4`$ + $`D_4`$ Householder reflections + $`\mathbb{Z}[\zeta_9]`$ scrambling gates (every gate including bridge gates audited `||U†U - I|| < 1e-14`), $`\gamma_{\mathrm{back}} \in \{0, 0.5, 1.0\}`$ modulating coordinate-time clock `t(k)` on the shared circuit, dual Hermitian Jacobi + complex one-sided SVD tolerance $`< 1 \times 10^{-12}`$.
  - Experiment 1C: Radial remnant cavity $`L_{\mathrm{cav}} \in \{12, 18\}`$, exterior bath $`L_{\mathrm{ext}} = 110`$, barrier $`V_b = 1.45`$, LDOS broadening $`\eta = 0.012`$.
  - Experiment 1D: 4D $`B_4`$-reduced Brillouin-zone grids $`M \in \{32, 48\}`$, $`t \in \{1, 2, 4, 6, 8\}`$, exact 4D 2-loop lattice vacuum sunset $`\Sigma_x [G(x; m)]^3`$ at $`m = 0.50`$ ($`m^2 = 0.25`$) on periodic boxes $`L \in \{4, 12, 16, 20\}`$ (triple-checked at $`L = 4`$ against direct $`O(L^8)`$ double-momentum convolution and real-space Green's function equation), spherical partial waves $`l \le 24`$ ($`N_{\mathrm{rad}} \in \{112, 147\}`$), $`25 \le l \le 96`$ ($`N_{\mathrm{rad}} \in \{64, 84\}`$), Gauss-Legendre Euler-Maclaurin high-$`l`$ band to $`l_{\mathrm{high}} \in \{1400, 2200\}`$ plus exact $`l^{-3}(a \ln l + b)`$ tail.
  - Experiment 2A: Conforming shape-regular 4D Kuhn-Freudenthal radial-dome orders $`m \in \{1, 2, 3, 4\}`$ (`16 -> 4096` simplices, `0 -> 8 -> 40 -> 128` strictly interior radial dome DOFs solved on-shell `||∂S/∂ρ|| < 1e-11`, `0 -> 32 -> 120 -> 312` total fine vertices) with genuine Schur complement $`H_{\mathrm{eff}} = H_{\mathrm{cc}} - H_{\mathrm{cz}} H_{zz}^{-1} H_{\mathrm{zc}}`$ at $`K = 0.16174525`$ ($`\Lambda = 3K`$ constant curvature and $`\Lambda = 3K`$, $`weyl = 0.02`$ inhomogeneous star) paired with barycenter-only 1-5 Pachner control (`16 -> 2000` simplices, $`weyl = 0.08`$).
  - Experiment 2B: Curved $`S^4(K = 4\,\mathrm{s})`$ (radius $`R = 1 / (2 \sqrt{s})`$) harmonic-map + antipodal-pair quartic ($`\kappa_4 = 0.5`$) gauge functional with unequal off-center weights, Gribov horizon bisection tolerance $`1 \times 10^{-13}`$ ($`K_G = 4 s_G`$), Bunch-Kaufman $`1\times1 + 2\times2`$ symmetric $`LDL^T`$ (0 skipped pivots), $`\mathrm{SO}(5)`$-shifted star + raw Gaussian-delta Faddeev-Popov gauge-orbit quadrature over $`t \in [-0.24, +0.24]`$ (with/without $`|\det \Delta_{\mathrm{FP}}|`$ controls and post-horizon 3-copy signed vs unsigned audit).
  - Experiment 3: Zero Gaussian localization regulator ($`\alpha = 0`$), exact 10-hinge Regge action Schlafli cross-check + aligned 10-hinge monodromy audit around $`z_{A1} = 0.03495832`$ and $`z_{V1} = 0.11916945`$ (avoiding $`z_{tet1} = 0.07338554`$), saddle-normalized $`Z(\Lambda) = \int \exp(I(z) - I(z_*)) dz`$ via adaptive RK4 steps $`h \in \{0.006, 0.003\}`$ to $`\mathrm{Re}(I - I_*) \le -34`$ and 6-point Gauss-Legendre substeps on deformed contour $`N \in \{8, 16\}`$.

## Does Not Prove

- Does not prove a full non-perturbative continuum (`a -> 0`) 4D diffeomorphism-invariant quantum gravity path-integral measure across arbitrary fluctuating topologies.
- Does not derive full continuum dynamical Einstein-equation metric backreaction of an evaporating 4D Schwarzschild black hole from microscopic automaton rules (Experiment 1A uses an explicit finite-register area-energy bookkeeping law).
- Does not eliminate the finite-Weyl single-coupling residual floor at infinite refinement depth without adding higher-curvature or multi-edge perfect-action couplings (Experiment 2A demonstrates on-shell $`12.134\times`$ constant-curvature suppression and $`13.398\times`$ $`weyl = 0.02`$ inhomogeneous suppression through $`m = 4`$ while diagnosing 1-5 pancake collapse).
- Does not compute the full non-perturbative 2-loop quantum-gravity logarithmic entropy coefficient of a continuum black hole (Experiment 1D reports exact bare 4D lattice 1-loop tadpole and 2-loop figure-eight/vacuum-sunset $`\Sigma_x [G(x; m)]^3`$ finite-cutoff integrals alongside Sen 1-loop continuum coefficients).
- Does not solve the global multi-simplex Gribov copy problem across arbitrary many-vertex 4D simplicial complexes (Experiment 2B locates the exact discrete Gribov horizon and bifurcated copies for a single curved interior vertex star).
- Does not remove multi-dimensional Stokes-phenomenon crossings across arbitrary multi-modulus complexified Regge complexes (Experiment 3 demonstrates exact zero-regulator 2-sheeted continuation for the 1-modulus 16-cell Lorentzian causal diamond).
