# Parameter-Free Yukawa Bounds and Discrete Pell Shell Selection

This technical dossier documents the exact mathematical, numerical, and formally verified resolution of two open parameter-counting questions in Vibe Theory: whether Standard Model Yukawa couplings can arise with zero free parameters at $`\mathrm{SL}(2, \mathbb{Z})`$ orbifold fixed points, and whether the discrete $`\{3,4,3,4\}`$ hyperbolic electroweak shell $`k^*_{\mathrm{tot}} = 19`$ arises without continuous tuning.

The answer to both questions is split cleanly between exact no-go obstructions and discrete structural selections. Zero continuous parameters cannot reproduce three distinct nonzero fermion generations with $`J_{\mathrm{CP}} \neq 0`$ at any $`\mathrm{SL}(2, \mathbb{Z})`$ fixed point (`zero_free_param_sm_yukawas = false`), and bare $`\{3,4,3,4\}`$ geometry alone does not select $`k = 19`$ without a stabilizing bulk sector (`zero_free_param_k19_from_bare_geometry = false`). At the same time, the algebraic Koide relation $`Q = 2/3`$ holds to $`3.3 \times 10^{-6}`$ on PDG 2024 charged leptons, a single small modular departure $`|\tau - \omega| \approx 0.010`$ to 0.023 generates the $`1 : |u| : |u|^2`$ hierarchy and exact CKM CP violation inside genuinely $`A_4`$-covariant modular-weight-homogeneous superpotentials with purely real couplings and $`dof = 0`$, the $`\{3,4,3,4\}`$ Pell warp factor $`\lambda_R = 3 + 2\sqrt{2}`$ isolates $`k = 19`$ as the unique integer shell in the viable `[3 TeV, 15 TeV]` window, and small integer-quantized topological fluxes under a postulated $`m_\Phi^2 = m_{\mathrm{bulk},\mathrm{num}} / 24`$ quantization ansatz lock $`k^*_{\mathrm{tot}} = 19`$ with zero continuous tuning (`integer_flux_locks_k19_without_continuous_tuning = true`).

All numerical results below match [`results-full.json`](../code/compute/physics/parameter-free-yukawa-k19-rust/results-full.json) verbatim, are reproduced independently by the zero-dependency Rust crate [`src/main.rs`](../code/compute/physics/parameter-free-yukawa-k19-rust/src/main.rs) ($`7.83\,\mathrm{ms}`$ full release run, 7/7 debug and 7/7 release unit tests) and the strict TypeScript reference [`parameter-free-yukawa-and-k19-bounds.ts`](../code/physics/parameter-free-yukawa-and-k19-bounds.ts), are verified fail-closed to $`< 10^{-9}`$ parity with 10/10 live perturbed-computation mutants killed by [`test/verify/parameter-free-yukawa-and-k19-bounds.ts`](../test/verify/parameter-free-yukawa-and-k19-bounds.ts), and are backed by five constructive Lean 4.35.0 theorems in [`ParameterFreeYukawaAndK19Bounds.lean`](../code/proof/Vibe/ParameterFreeYukawaAndK19Bounds.lean).

## Executive Verdict

| Question | Candid Result | Epistemic Status |
| --- | --- | --- |
| Can zero-parameter $`\mathrm{SL}(2, \mathbb{Z})`$ fixed points ($`\tau = i`$, $`\omega`$, $`i\infty`$) produce three distinct nonzero fermion generations and $`J_{\mathrm{CP}} \neq 0`$? | **No** (`zero_free_param_sm_yukawas = false`). All **18 out of 18** audited fixed-point-specific zero-parameter $`A_4`$ (weights $`2, 4, 6`$) and $`S_4`$ (weight 2 doublet) textures (each verified rank-3 and non-degenerate at generic $`\tau_{\mathrm{gen}} = 0.23 + 1.17 i`$) suffer exact rank collapse ($`\det = 0`$) or exact spectral degeneracy, separated from 3 universally skew-symmetric $`S_4`$ triplet controls ($`\det = 0`$ everywhere). Generalized CP forces $`\det [H_1, H_2] = 0`$ and $`J_{\mathrm{CP}} = 0`$ at every fixed point. | Proven algebraically (Lean Theorems 1 and 2) and numerically ($`< 10^{-16}`$) |
| Where does a parameter-free algebraic mass relation hold versus fail? | Exact $`\mathbb{Z}_3`$ circulant Koide $`Q = 2/3`$ matches charged leptons to $`9.23 \times 10^{-6}`$ (baseline $`m_\tau = 1776.86\,\mathrm{MeV}`$, $`Q = 0.6666605`$) and $`3.30 \times 10^{-6}`$ (PDG 2024 $`m_\tau = 1776.93\,\mathrm{MeV}`$, $`Q = 0.6666645`$), but fails on up-type quarks ($`Q_u = 0.84894`$, 27.34% deviation) and down-type quarks ($`Q_d = 0.73143`$, 9.71% deviation). | Proven algebraically (Lean Theorem 3) and audited against PDG 2024 |
| What is the exact-count ($`dof = 0`$) $`A_4`$-covariant parameter structure for charged leptons and quark CKM plus CP violation? | Departing slightly from $`\tau = \omega`$ produces exact $`1 : \vert u\vert : \vert u\vert ^2`$ singular-value scaling inside genuinely $`A_4`$-covariant weight-homogeneous contractions ($`S`$ and $`T`$ covariance verified to $`\le 7.11 \times 10^{-14}`$ on $`M_e`$, $`M_u`$, $`M_d`$). Pure $`(\mathrm{Re} \tau, \mathrm{Im} \tau)`$ ($`n_{\mathrm{params}} = 2`$, $`n_{\mathrm{obs}} = 2`$, $`dof = 0`$, all couplings 1) gives 4.53% / 9.71% charged-lepton residuals. Fixing $`\mathrm{Re} \tau = -1/2`$ and varying $`(\mathrm{Im} \tau, \alpha_2)`$ ($`n_{\mathrm{params}} = 2`$, $`n_{\mathrm{obs}} = 2`$, $`dof = 0`$, $`\max/\min = 1.13`$) fits leptons to $`1.48 \times 10^{-8}`$. An 8-param ($`n_{\mathrm{obs}} = 8`$, $`dof = 0`$) gCP-conserving $`A_4`$ quark model ($`M_u`$ weight $`(2,4,6)`$, $`M_d`$ weight $`(6,6,4)`$, all 6 couplings real, CP purely from fundamental-domain $`\tau`$) fits all 8 quark observables to $`1.89 \times 10^{-8}`$ RMS (candidly requiring bare coupling ratios $`2.29 \times 10^3`$ in $`u`$, $`1.21 \times 10^3`$ in $`d`$, $`1.49 \times 10^5`$ combined). Sharing the exact same $`\tau`$ with charged leptons ($`n_{\mathrm{params}} = 10`$, $`n_{\mathrm{obs}} = 10`$, $`dof = 0`$, lepton $`\max/\min = 6.66`$) fits all 10 observables to $`1.83 \times 10^{-8}`$ RMS. | Proven scaling bounds (Lean Theorem 4), live $`S`$/$`T`$ covariance audit, and exact-count fits |
| Does bare $`\{3,4,3,4\}`$ geometry force $`k^*_{\mathrm{tot}} = 19`$ with zero parameters? | **No** (`zero_free_param_k19_from_bare_geometry = false`). However, the Pell warp factor $`\lambda_R = 3 + 2\sqrt{2}`$ makes $`k = 19`$ the unique integer shell in `(3 TeV, 15 TeV)` ($`\Lambda_{\mathrm{IR}}(19) = 6{,}935.54\,\mathrm{GeV}`$), and under the postulated quantization ansatz $`m_\Phi^2 = m_{\mathrm{bulk},\mathrm{num}} / 24`$ with fixed $`v_k = 1`$ in Planck units, small integer fluxes $`(n_{\mathrm{UV}}, n_{\mathrm{IR}}, m_{\mathrm{bulk},\mathrm{num}})`$ lock $`k^*_{\mathrm{tot}} = 19`$ with zero continuous tuning (`integer_flux_locks_k19_without_continuous_tuning = true`, 9/1,728 total hits, 5/540 coprime UV-gt-IR hits). | Proven Pell uniqueness (Lean Theorem 5) and exhaustive 1,728-triple BVP scan |

## Part 1: Exhaustive Fixed-Point Audit and Koide Contrast

### Live Modular Form Covariance

Using convergent Dedekind $`\eta(\tau)`$ and Jacobi theta $`q`$-series, we evaluate $`A_4`$ modular forms of weights $`k = 2, 4, 6`$ and $`S_4`$ modular forms of weight $`k = 2`$ at $`\tau = i`$, $`\tau = \omega = -1/2 + i\sqrt{3}/2`$, and the cusp approach $`\tau = 3 i`$ (with exact cusp textures evaluated at $`\tau = 20 i`$, where $`|q^{1/3}| = 6.4 \times 10^{-19}`$).

| Modulus | $`\tau`$ | $`\vert q\vert`$ | $`\eta`$ $`S`$ Err | $`A_4 Y^{(2)}`$ $`S`$ Err | $`A_4 Y^{(2)}`$ $`T`$ Err | $`A_4 Y^{(4)}`$ $`S`$ Err | $`A_4 Y^{(6)}`$ $`S`$ Err | $`S_4`$ Max Err | $`\vert Y^{(4)}_1\vert`$ | $`\vert Y^{(6)}_1\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`tau_i`$ | $`i`$ | $`1.867 \times 10^{-3}`$ | 0.0 | $`4.68 \times 10^{-16}`$ | $`1.78 \times 10^{-16}`$ | $`7.17 \times 10^{-16}`$ | $`4.94 \times 10^{-16}`$ | $`3.33 \times 10^{-16}`$ | 1.455763 | $`1.15 \times 10^{-15}`$ |
| `tau_omega` | $`-1/2 + i\sqrt{3}/2`$ | $`4.333 \times 10^{-3}`$ | $`1.39 \times 10^{-17}`$ | $`5.98 \times 10^{-16}`$ | $`4.58 \times 10^{-16}`$ | $`8.95 \times 10^{-16}`$ | $`1.57 \times 10^{-15}`$ | $`2.63 \times 10^{-16}`$ | $`4.44 \times 10^{-16}`$ | 2.881541 |
| `tau_near_cusp_3i` | `3 i` | $`6.512 \times 10^{-9}`$ | $`1.11 \times 10^{-16}`$ | $`9.20 \times 10^{-16}`$ | $`6.86 \times 10^{-18}`$ | $`7.45 \times 10^{-15}`$ | $`6.05 \times 10^{-14}`$ | $`1.78 \times 10^{-15}`$ | 1.000002 | 0.999997 |

### Zero-Parameter Fixed-Point Yukawa Obstruction Matrix

To prove that every counted obstruction is genuinely fixed-point-specific rather than an algebraic identity across moduli space, we first evaluate all seven textures at the generic interior control point $`\tau_{\mathrm{gen}} = 0.23 + 1.17 i`$. Exactly **6 out of 7** textures are full-rank and non-degenerate at $`\tau_{\mathrm{gen}}`$ ($`|\det M| \ge 1.0185`$, `min_gap_ratio ≥ 0.0419`), while the seventh (`S4_W2_triplet_bilinear`, the $`3' \times 3' \to 3'`$ antisymmetric bilinear) satisfies $`\det M = 0`$ identically for every $`\tau \in \mathbb{H}`$ ($`|\det M(\tau_{\mathrm{gen}})| = 6.94 \times 10^{-18}`$) and is therefore separated out as a universally skew-symmetric control.

Across all three $`\mathrm{SL}(2, \mathbb{Z})`$ fixed points ($`\tau = i`$, $`\tau = \omega`$, $`\tau = i\infty`$) and all six generically unobstructed textures ($`A_4`$ weight-2 circulant, weight-2 Weinberg, weight-4 circulant, weight-6 first and second triplet circulants, and $`S_4`$ weight-2 doublet bilinear), **18 out of 18** fixed-point-specific textures are obstructed, with maximum commutator determinant $`|\det [H_1, H_2]| \le 8.24 \times 10^{-44}`$ and maximum physical Jarlskog invariant $`|J_{\mathrm{CP}}| \le 1.80 \times 10^{-17}`$:

| Fixed Point | Texture | Group | Weight | Normalized Singular Values | $`\vert \det M\vert`$ | $`\vert \det [H_1, H_2]\vert`$ | Obstruction |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`tau_i`$ | `A4_W2_circulant` | $`A_4`$ | 2 | $`(2.37 \times 10^{-16}, 1, 1)`$ | $`9.58 \times 10^{-16}`$ | $`2.81 \times 10^{-45}`$ | Rank collapse and degeneracy |
| $`tau_i`$ | `A4_W2_weinberg` | $`A_4`$ | 2 | $`(1.78 \times 10^{-16}, 1, 1)`$ | $`1.83 \times 10^{-15}`$ | $`2.81 \times 10^{-45}`$ | Rank collapse and degeneracy |
| $`tau_i`$ | `A4_W4_circulant` | $`A_4`$ | 4 | $`(2.18 \times 10^{-16}, 3.00 \times 10^{-16}, 1)`$ | $`9.33 \times 10^{-17}`$ | $`6.01 \times 10^{-45}`$ | Rank collapse and degeneracy |
| $`tau_i`$ | `A4_W6_triplet1_circulant` | $`A_4`$ | 6 | $`(3.48 \times 10^{-16}, 1, 1)`$ | $`4.15 \times 10^{-15}`$ | $`3.69 \times 10^{-44}`$ | Rank collapse and degeneracy |
| $`tau_i`$ | `A4_W6_triplet2_circulant` | $`A_4`$ | 6 | $`(3.29 \times 10^{-16}, 1, 1)`$ | $`3.95 \times 10^{-15}`$ | $`8.24 \times 10^{-44}`$ | Rank collapse and degeneracy |
| $`tau_i`$ | `S4_W2_doublet_bilinear` | $`S_4`$ | 2 | $`(2.25 \times 10^{-16}, 1, 1)`$ | $`1.86 \times 10^{-15}`$ | 0.0 | Rank collapse and degeneracy |
| `tau_omega` | `A4_W2_circulant` | $`A_4`$ | 2 | $`(1, 1, 1)`$ | 2.881541 | $`7.63 \times 10^{-48}`$ | Triply degenerate spectrum |
| `tau_omega` | `A4_W2_weinberg` | $`A_4`$ | 2 | `(0.5, 0.5, 1)` | 5.763082 | $`7.63 \times 10^{-48}`$ | Doubly degenerate spectrum |
| `tau_omega` | `A4_W4_circulant` | $`A_4`$ | 4 | $`(1, 1, 1)`$ | 8.303279 | $`2.85 \times 10^{-45}`$ | Triply degenerate spectrum |
| `tau_omega` | `A4_W6_triplet1_circulant` | $`A_4`$ | 6 | $`(0, 0, 0)`$ | $`2.53 \times 10^{-46}`$ | $`1.59 \times 10^{-138}`$ | Identically zero (rank 0) |
| `tau_omega` | `A4_W6_triplet2_circulant` | $`A_4`$ | 6 | $`(1, 1, 1)`$ | 23.926240 | $`1.24 \times 10^{-60}`$ | Triply degenerate spectrum |
| `tau_omega` | `S4_W2_doublet_bilinear` | $`S_4`$ | 2 | $`(1, 1, 1)`$ | 5.763082 | $`5.05 \times 10^{-48}`$ | Triply degenerate spectrum |
| `tau_i_infty` | `A4_W2_circulant` | $`A_4`$ | 2 | $`(1, 1, 1)`$ | 1.0 | 0.0 | Triply degenerate spectrum |
| `tau_i_infty` | `A4_W2_weinberg` | $`A_4`$ | 2 | `(0.5, 0.5, 1)` | 2.0 | 0.0 | Doubly degenerate spectrum |
| `tau_i_infty` | `A4_W4_circulant` | $`A_4`$ | 4 | $`(1, 1, 1)`$ | 1.0 | 0.0 | Triply degenerate spectrum |
| `tau_i_infty` | `A4_W6_triplet1_circulant` | $`A_4`$ | 6 | $`(1, 1, 1)`$ | 1.0 | 0.0 | Triply degenerate spectrum |
| `tau_i_infty` | `A4_W6_triplet2_circulant` | $`A_4`$ | 6 | $`(0, 0, 0)`$ | 0.0 | 0.0 | Identically zero (rank 0) |
| `tau_i_infty` | `S4_W2_doublet_bilinear` | $`S_4`$ | 2 | `(0.5, 0.5, 1)` | 2.0 | 0.0 | Doubly degenerate spectrum |

The 3 universally skew-symmetric control rows (`S4_W2_triplet_bilinear` at $`tau_i`$, `tau_omega`, and `tau_i_infty`) all have $`|\det M| \le 3.10 \times 10^{-17}`$ and $`|J_{\mathrm{CP}}| = 0`$, matching their generic-point $`\det M(\tau_{\mathrm{gen}}) = 0`$ identity and excluded from the `18 out of 18` fixed-point-specific count.

The vanishing of CP violation at every fixed point follows from a universal algebraic identity proven in Lean Theorem 2 (`thm_pfyk_cp_fixed_point_jarlskog_vanishing`). Whenever a unitary generalized-CP matrix $`X`$ satisfies $`X^H H_1^T X = H_1`$ and $`X^H H_2^T X = H_2`$, the commutator $`C = [H_1, H_2]`$ obeys $`X^H C^T X = -C`$, forcing $`\det C = (-1)^3 \det C = -\det C`$ and hence $`\det [H_1, H_2] = 0`$. At $`\tau = i`$ and $`\tau = i\infty`$, $`X = I_3`$. At $`\tau = \omega`$, $`X = \rho_T = \mathrm{diag}(1, \omega, \omega^2)`$ is the universal unitary matrix satisfying $`\rho_T^H H^T \rho_T = H`$ simultaneously for every charged-fermion and Weinberg neutrino Hermitian squared mass matrix.

### Exact Koide Identity Versus PDG 2024 Fermion Triplets

For any mass scale $`M > 0`$ and phase $`\theta_0 \in \mathbb{R}`$ with nonnegative roots $`s_k(\theta_0) = 1 + \sqrt{2} \cos(\theta_0 + 2\pi k / 3)`$ ($`k = 0, 1, 2`$), Lean Theorem 3 (`thm_pfyk_koide_two_thirds_identity`) proves $`(m_0 + m_1 + m_2) / (\sqrt{m}_0 + \sqrt{m}_1 + \sqrt{m}_2)^2 = 2/3`$ identically, realized by the $`3 \times 3`$ $`\mathbb{Z}_3`$-circulant matrix $`K(M, \theta_0)`$ obeying $`tr(K^H K) / (tr K)^2 = 2/3`$ (numerical check max error $`5.55 \times 10^{-16}`$ across 12 phases).

| Fermion Triplet | Masses Used (MeV) | Koide $`Q`$ | Relative Deviation from $`2/3`$ | Verdict |
| --- | --- | --- | --- | --- |
| Charged leptons (baseline $`m_\tau`$) | `0.51099895, 105.6583755, 1776.86` | 0.66666051 | $`9.23 \times 10^{-6}`$ | Matches $`2/3`$ to $`9.2\,\mathrm{ppm}`$ (predicts $`m_\tau = 1776.9690\,\mathrm{MeV}`$, $`\theta_0 = 0.222230 rad`$) |
| Charged leptons (PDG 2024 $`m_\tau`$) | `0.51099895, 105.6583755, 1776.93` | 0.66666446 | $`3.30 \times 10^{-6}`$ | Matches $`2/3`$ to $`3.3\,\mathrm{ppm}`$ |
| Up-type quarks `(u, c, t)` | `2.16, 1270, 172570` | 0.84893671 | 27.34% | Fails $`Q = 2/3`$ |
| Down-type quarks `(d, s, b)` | `4.67, 93.4, 4180` | 0.73142765 | 9.71% | Fails $`Q = 2/3`$ |
| Heavy quarks `(c, b, t)` | $`1270, 4180, 172570`$ | 0.66936867 | 0.41% | Near $`2/3`$ empirically (not a single-charge triplet) |

Even on charged leptons, the $`\mathbb{Z}_3`$ circulant constraint supplies only one relation among three masses, leaving the overall scale $`M`$ and phase $`\theta_0`$ unpredicted by $`A_4`$ symmetry alone.

## Part 2: Minimal Modular Departure and Minimum Parameter Count

### Exact $`1 : |u| : |u|^2`$ Scaling Around $`\tau = \omega`$

In the unitary `ST`-eigenbasis $`U_{\mathrm{ST}}`$ diagonalizing $`\rho_{ST} = \rho_S \rho_T`$ to $`\mathrm{diag}(1, \omega, \omega^2)`$ and the Cayley departure coordinate $`u = (\tau - \omega) / (\tau - \omega^2)`$, the rescaled weight-2 modular triplet $`\hat{Y}(u) = (1 - u)^{-2} U_{\mathrm{ST}}^H Y^{(2)}(\tau)`$ obeys $`\hat{Y}(\omega^2 u) = \mathrm{diag}(\omega, \omega^2, 1) \hat{Y}(u)`$. By Lean Theorem 4 (`thm_pfyk_modular_departure_hierarchy_scaling`), this $`\mathbb{Z}_3^{ST}`$ harmonic charge rule forces $`(\hat{Y}_0, \hat{Y}_1, \hat{Y}_2) = (O(u^2), O(u), O(1))`$, and any $`\mathbb{Z}_3`$-graded Yukawa matrix $`M(u) = \mathrm{diag}(u^2, u, 1) G`$ obeys universal two-sided singular-value bounds $`s_3 = \Theta(1)`$, $`s_2 = \Theta(|u|)`$, $`s_1 = \Theta(|u|^2)`$.

Live Dedekind $`\eta`$ evaluation along $`\tau = \omega + \varepsilon e^{1.1 i}`$ confirms exact constant scaling coefficients across $`\varepsilon \in [0.005, 0.10]`$ ($`|\hat{Y}_1| / |u| = 3.67287`$ and $`|\hat{Y}_0| / |u|^2 = 4.73995`$), with all six rows satisfying every two-sided bound of Lean Theorem 4:

| $`\varepsilon = \vert \tau - \omega\vert`$ | $`\vert u\vert`$ | $`\vert \hat{Y}_0\vert`$ | $`\vert \hat{Y}_1\vert`$ | $`\vert \hat{Y}_2\vert`$ | $`\vert \hat{Y}_1\vert / \vert u\vert`$ | $`\vert \hat{Y}_0\vert / \vert u\vert ^2`$ | $`s_1 / s_3`$ | $`s_2 / s_3`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.005 | 0.002879 | $`3.930 \times 10^{-5}`$ | 0.010575 | 1.423011 | 3.672872 | 4.739945 | $`2.410 \times 10^{-5}`$ | 0.006285 |
| 0.010 | 0.005744 | $`1.564 \times 10^{-4}`$ | 0.021097 | 1.423011 | 3.672872 | 4.739945 | $`9.590 \times 10^{-5}`$ | 0.012538 |
| 0.020 | 0.011429 | $`6.192 \times 10^{-4}`$ | 0.041978 | 1.423013 | 3.672875 | 4.739945 | $`3.796 \times 10^{-4}`$ | 0.024943 |
| 0.030 | 0.017057 | $`1.379 \times 10^{-3}`$ | 0.062647 | 1.423018 | 3.672881 | 4.739945 | $`8.453 \times 10^{-4}`$ | 0.037215 |
| 0.050 | 0.028141 | $`3.754 \times 10^{-3}`$ | 0.103360 | 1.423047 | 3.672918 | 4.739945 | $`2.299 \times 10^{-3}`$ | 0.061347 |
| 0.100 | 0.054893 | $`1.428 \times 10^{-2}`$ | 0.201636 | 1.423323 | 3.673274 | 4.739945 | $`8.719 \times 10^{-3}`$ | 0.119211 |

### Exact $`A_4`$-Covariant Superpotential Contractions and Exact-Count Fits

Every Yukawa matrix in the nonlinear fits below is built from genuine $`A_4`$-covariant, modular-weight-homogeneous superpotential contractions with left-handed doublets in the $`A_4`$ triplet ($`L, Q_L \sim 3`$) and right-handed singlets in $`1 \oplus 1' \oplus 1''`$:

- **Charged leptons $`M_e(\tau)`$ and up quarks $`M_u(\tau)`$ ($`e^c, u^c \sim (1, 1', 1'')`$, row weights $`(2, 4, 6)`$):** Row 0 contracts $`Y^{(2)}_3`$ to 1, row 1 contracts $`Y^{(4)}_3`$ to `1''`, and row 2 contracts $`Y^{(6)}_{3,1}`$ to `1'`. Because all three rows share the same $`\mathbb{Z}_3^{ST}`$ harmonic charge $`(k_i / 2 - q_i) \equiv 1 (mod 3)`$, singular values scale automatically as $`1 : |u| : |u|^2`$ near $`\tau = \omega`$.
- **Down quarks $`M_d(\tau)`$ ($`d^c \sim (1, 1'', 1')`$, row weights $`(6, 6, 4)`$):** Row 0 contracts $`d_{0a} Y^{(6)}_{3,1} + d_{0b} Y^{(6)}_{3,2}`$ to 1, row 1 contracts $`d_{1a} Y^{(6)}_{3,1} + d_{1b} Y^{(6)}_{3,2}`$ to `1'`, and row 2 contracts $`Y^{(4)}_3`$ to `1''`.
- **Canonical Kähler normalization:** Physical mass matrices $`M_{\mathrm{phys}}(\tau) = \mathrm{diag}((2 \mathrm{Im} \tau)^{k_i/2}) M_{\mathrm{hol}}(\tau)`$ cancel $`|(-\tau)^{k_i}|`$ under $`S: \tau \mapsto -1/\tau`$, rendering all physical singular values and CKM observables strictly $`\mathrm{SL}(2, \mathbb{Z})`$-invariant.

Live $`S`$- and $`T`$-covariance matrix checks at the shared fundamental-domain modulus $`\tau = -0.488400 + 0.886352 i`$ ($`|\tau| = 1.012005 > 1`$) confirm exact modular covariance $`M_{\mathrm{hol}}(-1/\tau) = \mathrm{diag}((-\tau)^{k_i}) M_{\mathrm{hol}}(\tau) \rho_3(S)^T`$ and $`M_{\mathrm{hol}}(\tau + 1) = \rho_R(T)* M_{\mathrm{hol}}(\tau) \rho_3(T)^H`$:

| Matrix | Row Weights | Holomorphic $`S`$ Err | Holomorphic $`T`$ Err | Physical SV $`S`$ Inv Err | Physical SV $`T`$ Inv Err |
| --- | --- | --- | --- | --- | --- |
| $`M_e(\tau)`$ | $`(2, 4, 6)`$ | $`5.35 \times 10^{-15}`$ | $`4.53 \times 10^{-15}`$ | $`2.13 \times 10^{-14}`$ | $`2.84 \times 10^{-14}`$ |
| $`M_u(\tau)`$ | $`(2, 4, 6)`$ | $`5.98 \times 10^{-16}`$ | $`2.99 \times 10^{-16}`$ | $`1.21 \times 10^{-16}`$ | $`4.16 \times 10^{-17}`$ |
| $`M_d(\tau)`$ | $`(6, 6, 4)`$ | $`7.11 \times 10^{-14}`$ | $`5.73 \times 10^{-14}`$ | $`1.42 \times 10^{-13}`$ | $`1.42 \times 10^{-13}`$ |

Physical CKM $`\mathrm{SL}(2, \mathbb{Z})`$ invariance holds to $`1.14 \times 10^{-15}`$ under $`S`$ and $`7.91 \times 10^{-15}`$ under $`T`$, and snapping $`\mathrm{Re} \tau = -1/2`$ collapses $`|J_{\mathrm{CP}}|`$ to $`1.39 \times 10^{-18}`$ (exact gCP vanishing).

Deterministic Nelder-Mead optimization against PDG 2024 charged-lepton mass ratios ($`m_e / m_\tau = 2.87585 \times 10^{-4}`$, $`m_\mu / m_\tau = 5.94635 \times 10^{-2}`$) and quark CKM plus mass ratios ($`|V_{\mathrm{us}}| = 0.22501`$, $`|V_{\mathrm{cb}}| = 0.04183`$, $`|V_{\mathrm{ub}}| = 0.00373`$, $`J_{\mathrm{CP}} = 3.12 \times 10^{-5}`$, $`m_u / m_t`$, $`m_c / m_t`$, $`m_d / m_b`$, $`m_s / m_b`$) yields four exact-count ($`dof = 0`$, $`n_{\mathrm{params}} \le n_{\mathrm{obs}}`$) fits strictly inside the $`\mathrm{SL}(2, \mathbb{Z})`$ fundamental domain:

| Fit | `n_obs` | `n_params` | `dof` | Best Modulus $`\tau`$ | $`\vert \tau - \omega\vert`$ | Residual / RMS | Bare Coupling $`\max / \min`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Charged leptons pure-modulus ($`\alpha_1 = \alpha_2 = 1`$) | 2 | 2 | 0 | $`-0.499993 + 0.875552 i`$ | 0.009527 | 4.53% ($`m_e/m_\tau`$), 9.71% ($`m_\mu/m_\tau`$) | 1.00 (fixed) |
| Charged leptons CP-boundary ($`\mathrm{Re} \tau = -1/2`$, $`\alpha_1 = 1`$) | 2 | 2 | 0 | $`-0.500000 + 0.875792 i`$ | 0.009766 | $`1.48 \times 10^{-8}`$ ($`m_e/m_\tau`$), $`9.63 \times 10^{-9}`$ ($`m_\mu/m_\tau`$) | 1.13 ($`\alpha_2 = 0.886555`$, $`O(1)`$) |
| Quarks gCP $`A_4`$ ($`M_u`$ w$`(2,4,6)`$, $`M_d`$ w$`(6,6,4)`$) | 8 | 8 | 0 | $`-0.488400 + 0.886352 i`$ | 0.023404 | $`1.89 \times 10^{-8}`$ all-8 RMS ($`1.83 \times 10^{-8}`$ CKM) | $`u`$: $`2.29 \times 10^3`$, $`d`$: $`1.21 \times 10^3`$, combined: $`1.49 \times 10^5`$ |
| Joint leptons and quarks at shared $`\tau`$ | 10 | 10 | 0 | $`-0.488400 + 0.886352 i`$ | 0.023404 | $`1.83 \times 10^{-8}`$ all-10 RMS ($`4.66 \times 10^{-11}`$ / $`2.26 \times 10^{-8}`$ leptons) | leptons: 6.66 ($`[6.657, 2.330]`$, $`O(1)`$), quarks as above |

Candidly, `zero_free_param_sm_yukawas = false` remains mathematically unavoidable. Fixed points fail by Lean Theorems 1 and 2, breaking CP requires departing the gCP boundary via $`(\mathrm{Re} \tau, \mathrm{Im} \tau)`$, and while charged leptons achieve exact $`dof = 0`$ agreement with genuinely $`O(1)`$ couplings ($`\max/\min = 1.13`$ on $`\mathrm{Re} \tau = -1/2`$, or 6.66 at the shared quark modulus), the exact-count $`dof = 0`$ quark fit still requires non-$`O(1)`$ bare coupling hierarchies ($`2.29 \times 10^3`$ in the up sector, $`1.21 \times 10^3`$ in the down sector, and $`1.49 \times 10^5`$ across both sectors combined).

## Part 3: Pell Shell Selection and Integer-Flux Goldberger-Wise Scan

### Exact Hyperbolic Pell Recurrence and Unique Shell Window

The $`\{3,4,3,4\}`$ single-shell horosphere warp factor $`\lambda_R = 3 + 2\sqrt{2} = 5.828427124746190`$ ($`\eta_0 = \ln \lambda_R = 1.762747174039086`$) satisfies the exact Pell expansion $`\lambda_R^n = a_n + b_n \sqrt{2}`$ with $`a_n^2 - 2 b_n^2 = 1`$ (0 norm error verified across $`n = 0\text{–}25`$ in Rust and proven for all $`n : \mathbb{N}`$ in Lean Theorem 5):

- $`k = 18`$: $`a_{18} = 30{,}122{,}754{,}096{,}401`$, $`b_{18} = 21{,}300{,}003{,}689{,}580`$, $`\lambda_R^{18} = 6.024551 \times 10^{13}`$
- $`k = 19`$: $`a_{19} = 175{,}568{,}277{,}047{,}523`$, $`b_{19} = 124{,}145{,}519{,}261{,}542`$, $`\lambda_R^{19} = 3.511366 \times 10^{14}`$
- $`k = 20`$: $`a_{20} = 1{,}023{,}286{,}908{,}188{,}737`$, $`b_{20} = 723{,}573{,}111{,}879{,}672`$, $`\lambda_R^{20} = 2.046574 \times 10^{15}`$

For reduced Planck scale $`M_{\mathrm{Pl}} = 2.4353232 \times 10^{18}\,\mathrm{GeV}`$, every physical electroweak IR threshold lies strictly inside the Pell bracket $`\lambda_R^{19} < M_{\mathrm{Pl}} / \Lambda_{\mathrm{cut}} < \lambda_R^{20}`$:

- $`\ln(M_{\mathrm{Pl}} / 4{,}000\,\mathrm{GeV}) / \eta_0 = 19.3122`$ (LHC Run-2 KK-gluon floor)
- $`\ln(M_{\mathrm{Pl}} / 3{,}742\,\mathrm{GeV}) / \eta_0 = 19.3500`$ (reference electroweak IR threshold)
- $`\ln(M_{\mathrm{Pl}} / (4 \pi v_{\mathrm{EW}})) / \eta_0 = 19.4579`$ (NDA electroweak cutoff `3,094.09 GeV`)
- $`\ln(M_{\mathrm{Pl}} / 3{,}000\,\mathrm{GeV}) / \eta_0 = 19.4754`$ (PDG oblique `S, T` lower bound)

| Shell $`k`$ | $`\Lambda_{\mathrm{IR}}(k)`$ (GeV) | First KK Gluon $`2.45 \Lambda_{\mathrm{IR}}`$ (GeV) | Clears EWPT $`\ge 3\,\mathrm{TeV}`$ | Clears LHC KK $`\ge 4\,\mathrm{TeV}`$ | In Viable `(3, 15) TeV` Window | Tuning Proxy $`(\Lambda_{\mathrm{IR}} / v_{\mathrm{EW}})^2`$ |
| --- | --- | --- | --- | --- | --- | --- |
| 17 | 235,604.35 | 577,230.66 | `true` | `true` | `false` | 915,629.9 |
| 18 | 40,423.32 | 99,037.12 | `true` | `true` | `false` | 26,953.6 |
| 19 | 6,935.54 | 16,992.08 | `true` | `true` | `true` | 793.4 |
| 20 | 1,189.95 | 2,915.38 | `false` | `false` | `false` | 23.4 |
| 21 | 204.16 | 500.20 | `false` | `false` | `false` | 0.69 |

Lean Theorem 5 (`thm_pfyk_pell_lambda_r_k19_unique_bracket`) proves the exact bi-implication $`(3000 < M_{\mathrm{Pl}} / \lambda_R^k \land M_{\mathrm{Pl}} / \lambda_R^k < 15000) \leftrightarrow k = 19`$.

### Exhaustive Integer-Flux Goldberger-Wise Scan

Under a **postulated discrete quantization ansatz** $`m_\Phi^2 = m_{\mathrm{bulk},\mathrm{num}} / 24`$ ($`m_{\mathrm{bulk},\mathrm{num}} \in \{1\text{–}12\}`$, $`\varepsilon_\Phi = \sqrt{4 + m_\Phi^2} - 2`$, not a derived 24-cell scalar eigenvalue spectrum) and fixed IR boundary VEV $`v_k = 1`$ in dimensionless Planck units (with $`v_0 = (n_{\mathrm{UV}} / n_{\mathrm{IR}}) v_k`$ setting the classical-to-Casimir scale), we scan small integer-quantized topological fluxes $`n_{\mathrm{UV}} \in \{1\text{–}12\}`$, $`n_{\mathrm{IR}} \in \{1\text{–}12\}`$, and $`m_{\mathrm{bulk},\mathrm{num}} \in \{1\text{–}12\}`$ across all 1,728 triples (792 with $`n_{\mathrm{UV}} > n_{\mathrm{IR}}`$, 540 coprime with $`n_{\mathrm{UV}} > n_{\mathrm{IR}}`$) in the exact discrete Goldberger-Wise plus 1-loop Casimir potential $`V_{\mathrm{tot}}(k)`$ over $`k \in [1, 30]`$:

- Total triples audited: 1,728 (792 with $`n_{\mathrm{UV}} > n_{\mathrm{IR}}`$, 540 coprime with $`n_{\mathrm{UV}} > n_{\mathrm{IR}}`$)
- Exact $`k^*_{\mathrm{tot}} = 19`$ interior-minimum hits with $`V''_{\mathrm{tot}}(19) > 0`$: **`9 / 1,728`** (0.5208% of all triples, 1.1364% of $`n_{\mathrm{UV}} > n_{\mathrm{IR}}`$ triples), comprising **`5 / 540`** (0.9259%) distinct coprime flux branches:

| $`(n_{\mathrm{UV}}, n_{\mathrm{IR}}, m_{\mathrm{bulk},\mathrm{num}})`$ | $`v_0 / v_k`$ | $`m_\Phi^2`$ | $`\varepsilon_\Phi`$ | $`x*_{\mathrm{cont}}`$ | $`k^*_{\mathrm{GW}}`$ | $`k^*_{\mathrm{tot}}`$ | $`V''_{\mathrm{tot}}(19)`$ | $`\vert \partial \ln x*/\partial \ln \varepsilon_\Phi\vert`$ | $`\vert \partial \ln x*/\partial \ln R\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`(3, 1, 3)`$ | 3 | $`3 / 24 = 1/8`$ | 0.031010 | 18.700 | 19 | 19 | $`1.281 \times 10^{-57}`$ | 1.032 | 0.978 |
| $`(6, 1, 5)`$ | 6 | `5 / 24` | 0.051422 | 18.728 | 19 | 19 | $`2.929 \times 10^{-57}`$ | 1.022 | 0.589 |
| $`(8, 1, 6)`$ | 8 | $`6 / 24 = 1/4`$ | 0.061553 | 18.234 | 19 | 19 | $`6.888 \times 10^{-58}`$ | 1.020 | 0.505 |
| $`(11, 1, 7)`$ | 11 | `7 / 24` | 0.071634 | 18.142 | 19 | 19 | $`2.535 \times 10^{-58}`$ | 1.018 | 0.437 |
| $`(12, 1, 7)`$ | 12 | `7 / 24` | 0.071634 | 18.831 | 19 | 19 | $`6.234 \times 10^{-57}`$ | 1.017 | 0.421 |

Candid verdict: `zero_free_param_k19_from_bare_geometry = false` because discrete flux integers $`(n_{\mathrm{UV}}, n_{\mathrm{IR}}, m_{\mathrm{bulk},\mathrm{num}})`$ still select one branch among 1,728 quantized possibilities (hit fraction 0.52% overall, 0.93% coprime), while `integer_flux_locks_k19_without_continuous_tuning = true` because small integer fluxes such as $`(3, 1, 3)`$ and $`(6, 1, 5)`$ lock $`k^*_{\mathrm{tot}} = 19`$ with positive radion curvature and $`O(1)`$ logarithmic naturalness without any continuous parameter adjustment.

## Formal Lean 4.35.0 Verification Summary

All five constructive headline theorems in [`ParameterFreeYukawaAndK19Bounds.lean`](../code/proof/Vibe/ParameterFreeYukawaAndK19Bounds.lean) compile with zero warnings, zero `sorry`, zero `axiom`, zero `native_decide`, zero bare `import Mathlib`, and zero `open Classical`:

1. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_fixed_point_yukawa_rank_collapse_and_degeneracy`
2. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_cp_fixed_point_jarlskog_vanishing`
3. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_koide_two_thirds_identity`
4. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_modular_departure_hierarchy_scaling`
5. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_pell_lambda_r_k19_unique_bracket`
